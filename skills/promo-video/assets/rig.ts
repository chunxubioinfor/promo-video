// Virtual camera for Remotion films. A View is "which world point sits at the frame centre, at what zoom" (zoom = output
// px per artwork unit, e.g. per SVG viewBox unit). Shots are curves through keys in SECONDS (so a shot renders the same at 30 and 60 fps):
//  - each channel (focus x, focus y, ln zoom) is a monotone cubic Hermite curve (Fritsch–Carlson): position and
//    velocity are continuous at every key (C1) and a channel never overshoots or reverses between two keys;
//  - zoom is interpolated in log space, so a 2× zoom feels as fast at 1× as at 4×;
//  - the curve starts and ends at rest unless the shot gives vIn / vOut (used to carry motion through a cut).
export type P2 = [number, number];
export const FRAME = {W: 1080, H: 1350}; // set to your composition size (e.g. FRAME.W = 1080; FRAME.H = 1920)
export type View = {focus: P2; zoom: number};
export type Key = View & {t: number};
export type Vel = {focus: P2; lnZoom: number}; // world units / s and (ln zoom) / s
export type Shot = {from: number; to: number; keys: Key[]; vIn?: Vel; vOut?: Vel};

// a view that puts world point `subject` at screen point `at` (output px) with `zoom`
export const frame = (subject: P2, zoom: number, at: P2 = [FRAME.W / 2, FRAME.H / 2]): View => ({
  focus: [subject[0] + (FRAME.W / 2 - at[0]) / zoom, subject[1] + (FRAME.H / 2 - at[1]) / zoom], zoom,
});
// where a world point lands on screen in a view
export const onScreen = (v: View, p: P2): P2 => [FRAME.W / 2 + (p[0] - v.focus[0]) * v.zoom, FRAME.H / 2 + (p[1] - v.focus[1]) * v.zoom];

// ---------- monotone cubic Hermite through (t, value) keys ----------
const hermite = (ts: number[], ps: number[], m0: number, mN: number) => {
  const n = ts.length;
  const d = ts.slice(1).map((t, k) => (ps[k + 1] - ps[k]) / (t - ts[k]));
  const m = ps.map((_, k) => {
    if (k === 0) return m0;
    if (k === n - 1) return mN;
    const a = d[k - 1], b = d[k];
    if (a * b <= 0) return 0; // a turn (or a hold) in this channel: no overshoot past the key
    const h0 = ts[k] - ts[k - 1], h1 = ts[k + 1] - ts[k];
    const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / a + w2 / b);
  });
  return (t: number) => {
    if (t <= ts[0]) return ps[0] + m0 * (t - ts[0]);
    if (t >= ts[n - 1]) return ps[n - 1] + mN * (t - ts[n - 1]);
    let k = 0;
    while (t > ts[k + 1]) k++;
    const h = ts[k + 1] - ts[k], s = (t - ts[k]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * ps[k] + (s3 - 2 * s2 + s) * h * m[k] + (-2 * s3 + 3 * s2) * ps[k + 1] + (s3 - s2) * h * m[k + 1];
  };
};

const curves = new WeakMap<Shot, (t: number) => View>();
// evaluate a shot at time t (seconds, same clock as its keys)
export const shotView = (shot: Shot, t: number): View => {
  let c = curves.get(shot);
  if (!c) {
    const ts = shot.keys.map((k) => k.t);
    const vi = shot.vIn ?? {focus: [0, 0], lnZoom: 0}, vo = shot.vOut ?? {focus: [0, 0], lnZoom: 0};
    const fx = hermite(ts, shot.keys.map((k) => k.focus[0]), vi.focus[0], vo.focus[0]);
    const fy = hermite(ts, shot.keys.map((k) => k.focus[1]), vi.focus[1], vo.focus[1]);
    const lz = hermite(ts, shot.keys.map((k) => Math.log(k.zoom)), vi.lnZoom, vo.lnZoom);
    c = (tt: number) => ({focus: [fx(tt), fy(tt)], zoom: Math.exp(lz(tt))});
    curves.set(shot, c);
  }
  return c(t);
};

// velocity of a view function at t (world units/s, ln-zoom/s), by central difference
export const viewVelocity = (view: (t: number) => View, t: number, h = 1 / 240): Vel => {
  const a = view(t - h), b = view(t + h);
  return {focus: [(b.focus[0] - a.focus[0]) / (2 * h), (b.focus[1] - a.focus[1]) / (2 * h)], lnZoom: (Math.log(b.zoom) - Math.log(a.zoom)) / (2 * h)};
};
// on-screen speed of the world under the frame centre (px/s) — what the viewer actually perceives
export const screenSpeed = (view: (t: number) => View, t: number) => {
  const v = viewVelocity(view, t), z = view(t).zoom;
  return Math.hypot(v.focus[0] * z, v.focus[1] * z);
};
// motion-matched cut: the incoming shot (at zoom `zoomIn`) continues the outgoing shot's apparent screen motion
export const carryThroughCut = (outgoing: (t: number) => View, cutT: number, zoomIn: number): Vel => {
  const v = viewVelocity(outgoing, cutT - 1 / 240), z = outgoing(cutT - 1 / 240).zoom;
  return {focus: [(v.focus[0] * z) / zoomIn, (v.focus[1] * z) / zoomIn], lnZoom: v.lnZoom};
};

// ---------- following a moving subject ----------
// Critically damped follow of target(t), integrated from `from` in 1/240 s steps: a pure function of t, so every
// frame (and every motion-blur sub-sample) renders identically. omega: responsiveness in 1/s (2–4 feels like an operator).
// moving: start already tracking at the target's own velocity (a shot cut into mid-move), instead of from rest.
export const follow = (target: (t: number) => P2, from: number, omega = 2.6, moving = false) => {
  const step = 1 / 240;
  const trail: P2[] = [];
  const a0 = target(from), a1 = target(from + step);
  let x: P2 = a0, v: P2 = moving ? [(a1[0] - a0[0]) / step, (a1[1] - a0[1]) / step] : [0, 0];
  return (t: number): P2 => {
    const k = Math.max(0, (t - from) / step);
    while (trail.length <= Math.ceil(k)) {
      trail.push([x[0], x[1]]);
      const g = target(from + trail.length * step);
      const a: P2 = [omega * omega * (g[0] - x[0]) - 2 * omega * v[0], omega * omega * (g[1] - x[1]) - 2 * omega * v[1]];
      v = [v[0] + a[0] * step, v[1] + a[1] * step];
      x = [x[0] + v[0] * step, x[1] + v[1] * step];
    }
    const i = Math.floor(k), f = k - i, p = trail[i], q = trail[Math.min(trail.length - 1, i + 1)];
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  };
};

// C1 blend between two views (w should itself be smooth, e.g. smoother())
export const mixView = (a: View, b: View, w: number): View => ({
  focus: [a.focus[0] + (b.focus[0] - a.focus[0]) * w, a.focus[1] + (b.focus[1] - a.focus[1]) * w],
  zoom: a.zoom * (b.zoom / a.zoom) ** w,
});
// C2 smootherstep 0→1 over [a, b]
export const smoother = (a: number, b: number, x: number) => {
  const s = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return s * s * s * (s * (s * 6 - 15) + 10);
};

// deterministic per-item noise in [0, 1)
export const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// self-check (runs once at import): C1 at keys, no overshoot, rests at the ends
{
  const s: Shot = {from: 0, to: 3, keys: [{t: 0, focus: [0, 0], zoom: 1}, {t: 1, focus: [10, 5], zoom: 2}, {t: 3, focus: [40, 5], zoom: 2}]};
  const vel = (t: number) => viewVelocity((tt) => shotView(s, tt), t, 1e-5).focus[0];
  const ok = Math.abs(vel(1 - 1e-3) - vel(1 + 1e-3)) < 0.05 && Math.abs(vel(1e-3)) < 0.05 && Math.abs(vel(3 - 1e-3)) < 0.05 &&
    [...Array(30)].every((_, k) => shotView(s, 1 + (k / 29) * 2).focus[1] <= 5 + 1e-9);
  if (!ok) throw new Error('motion/rig self-check failed');
}
