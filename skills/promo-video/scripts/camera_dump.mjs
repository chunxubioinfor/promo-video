// Evaluate a film's real camera code frame by frame and measure what the viewer sees: how far the world under the
// frame centre moves on screen per frame (px), how fast the zoom changes, and where velocity jumps (seams), drops to
// zero and starts again (restarts), snaps from rest, or reverses. Writes <out>/<name>.csv and a velocity plot <name>.svg.
//
// Usage (from your Remotion project root, which provides esbuild):
//   node path/to/camera_dump.mjs src/MyFilm/index.tsx [--out out/diag] [--name myfilm]
//
// The module must export:
//   __cams(frame)  → {seg: 'shot-name', c: {x, y, scale, at?: [ax, ay], rotate?: degrees}}
//                    the camera that renders `frame`: world point (x, y) shown at screen anchor `at` (default centre)
//   __meta         → {frames, cuts?: [frame numbers where a new shot starts], fps?: 30, width?: 1080, height?: 1350}
// Export the same functions the film itself uses to place its camera, so the numbers come from the rendering code.
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (flag, dflt) => { const k = args.indexOf(flag); return k >= 0 ? args.splice(k, 2)[1] : dflt; };
const OUT = path.resolve(opt('--out', 'out/diag'));
const NAME = opt('--name', null);
const entry = args[0];
if (!entry || !existsSync(entry)) { console.error('usage: node camera_dump.mjs <module exporting __cams and __meta> [--out dir] [--name n]'); process.exit(2); }
const esbuild = path.resolve('node_modules/.bin/esbuild');
if (!existsSync(esbuild)) { console.error('esbuild not found in ./node_modules/.bin (run from your Remotion project root)'); process.exit(2); }
mkdirSync(OUT, {recursive: true});

const name = NAME ?? path.basename(path.dirname(path.resolve(entry)));
const tmp = path.join(OUT, `.${name.replace(/[^a-zA-Z0-9-]/g, '_')}.cjs`);
execFileSync(esbuild, [entry, '--bundle', '--platform=node', '--format=cjs', '--jsx=automatic', '--loader:.json=json', `--outfile=${tmp}`, '--log-level=error']);
const m = createRequire(import.meta.url)(tmp);
rmSync(tmp, {force: true});
if (typeof m.__cams !== 'function' || !m.__meta) { console.error(`${entry} must export __cams(frame) and __meta`); process.exit(2); }
const {frames, cuts = [], fps: FPS = 30, width: W = 1080, height: H = 1350} = m.__meta;

const screen = (c, [x, y]) => {
  const [ax, ay] = c.at ?? [0.5, 0.5], r = ((c.rotate ?? 0) * Math.PI) / 180;
  const dx = (x - c.x) * c.scale, dy = (y - c.y) * c.scale;
  return [W * ax + dx * Math.cos(r) - dy * Math.sin(r), H * ay + dx * Math.sin(r) + dy * Math.cos(r)];
};
const world = (c, [sx, sy]) => {
  const [ax, ay] = c.at ?? [0.5, 0.5], r = (-(c.rotate ?? 0) * Math.PI) / 180;
  const dx = sx - W * ax, dy = sy - H * ay;
  return [c.x + (dx * Math.cos(r) - dy * Math.sin(r)) / c.scale, c.y + (dx * Math.sin(r) + dy * Math.cos(r)) / c.scale];
};

// per frame: where camera f+1 puts the world point that camera f showed at the frame centre
const rows = [];
for (let f = 0; f < frames - 1; f++) {
  const a = m.__cams(f), b = m.__cams(f + 1), centre = [W / 2, H / 2];
  const q = screen(b.c, world(a.c, centre)), vx = q[0] - centre[0], vy = q[1] - centre[1];
  rows.push({f, seg: a.seg, cut: a.seg !== b.seg || cuts.includes(f + 1), v: Math.hypot(vx, vy), vx, vy, zoom: Math.log(b.c.scale / a.c.scale) * 100});
}

// anomalies inside continuous stretches (never across a cut, where a jump is the point)
const issues = [], moving = (r) => r.v > 0.05 || Math.abs(r.zoom) > 0.01;
for (let k = 2; k < rows.length - 2; k++) {
  const pp = rows[k - 2], p = rows[k - 1], r = rows[k], n = rows[k + 1];
  if (pp.cut || p.cut || r.cut) continue;
  const dv = Math.abs(r.v - p.v), dvB = Math.abs(p.v - pp.v), dvA = Math.abs(n.v - r.v);
  if (dv > 2 && dv > 0.35 * Math.max(p.v, r.v) && dv > 2.5 * Math.max(dvB, dvA, 0.2)) issues.push([r.f, `speed seam ${p.v.toFixed(1)} → ${r.v.toFixed(1)} px/frame`]);
  const dz = Math.abs(r.zoom - p.zoom), dzB = Math.abs(p.zoom - pp.zoom), dzA = Math.abs(n.zoom - r.zoom);
  if (dz > 0.4 && dz > 2.5 * Math.max(dzB, dzA, 0.05)) issues.push([r.f, `zoom-rate seam ${p.zoom.toFixed(2)} → ${r.zoom.toFixed(2)} %/frame`]);
  if (!moving(p) && moving(r) && moving(pp)) issues.push([r.f, 'stops dead for a frame between two moves']);
  if (p.v < 0.5 && r.v > 8) issues.push([r.f, `snap start: 0 → ${r.v.toFixed(1)} px/frame in one frame`]);
  if (p.v > 0.8 && r.v > 0.8 && p.vx * r.vx + p.vy * r.vy < 0) issues.push([r.f, 'direction reversal']);
}
// motion beginning from rest inside a shot (not in the first frames after a cut, where starting from rest is a choice)
const sinceCut = (k) => { let n = 0; while (k - 1 - n >= 0 && !rows[k - 1 - n].cut) n++; return k - 1 - n >= 0 ? n : Infinity; };
const restarts = rows.filter((r, k) => k > 1 && sinceCut(k) > 3 && !moving(rows[k - 1]) && moving(r)).map((r) => r.f);
const peaks = {};
for (const r of rows) if (!r.cut && (!peaks[r.seg] || r.v > peaks[r.seg].v)) peaks[r.seg] = r;

writeFileSync(path.join(OUT, `${name}.csv`), 'frame,segment,cut_after,speed_px,vx,vy,zoom_pct\n' +
  rows.map((r) => [r.f, r.seg, r.cut ? 1 : 0, r.v.toFixed(3), r.vx.toFixed(3), r.vy.toFixed(3), r.zoom.toFixed(4)].join(',')).join('\n'));
const PW = 1400, PH = 360, vmax = Math.max(8, ...rows.map((r) => r.v)) * 1.05, X = (f) => 50 + (f / frames) * (PW - 70), Y = (v) => PH - 40 - (v / vmax) * (PH - 70);
const line = (fn) => rows.map((r) => `${X(r.f).toFixed(1)},${Y(fn(r)).toFixed(1)}`).join(' ');
const cutLines = rows.filter((r) => r.cut).map((r) => `<line x1="${X(r.f + 1)}" x2="${X(r.f + 1)}" y1="20" y2="${PH - 40}" stroke="#bbb" stroke-dasharray="4 3"/>`).join('');
const marks = issues.map(([f]) => `<circle cx="${X(f)}" cy="${PH - 30}" r="3" fill="#d33"/>`).join('');
const ticks = Array.from({length: Math.floor(frames / FPS) + 1}, (_, s) => `<text x="${X(s * FPS)}" y="${PH - 12}" font-size="11" text-anchor="middle" fill="#666">${s}s</text>`).join('');
writeFileSync(path.join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" font-family="monospace">
<rect width="${PW}" height="${PH}" fill="#fff"/>${cutLines}${ticks}
<polyline points="${line((r) => Math.abs(r.zoom) * 10)}" fill="none" stroke="#e08a2b" stroke-width="1.5"/><polyline points="${line((r) => r.v)}" fill="none" stroke="#2b6cb0" stroke-width="1.8"/>${marks}
<text x="50" y="16" font-size="12" fill="#2b6cb0">${name}: on-screen speed of the world under the frame centre (px/frame, max ${vmax.toFixed(1)})</text>
<text x="760" y="16" font-size="12" fill="#e08a2b">|zoom rate| ×10 (%/frame)</text><text x="1080" y="16" font-size="12" fill="#d33">● anomaly</text><text x="1220" y="16" font-size="12" fill="#999">┊ cut</text></svg>`);

const shown = path.relative(process.cwd(), OUT);
console.log(`== ${name}: ${frames} frames at ${FPS} fps → ${shown.startsWith('..') ? OUT : shown}/${name}.{csv,svg}`);
console.log('   peak speed per shot: ' + Object.entries(peaks).map(([s, p]) => `${s} ${p.v.toFixed(1)} px/f @f${p.f}`).join(' · '));
console.log(`   motion starting from rest at frames: ${restarts.join(', ') || 'none'}`);
for (const [f, msg] of issues) console.log(`   f${f} (${(f / FPS).toFixed(2)} s): ${msg}`);
if (!issues.length) console.log('   no seams, dead stops, snap starts or reversals inside shots');
