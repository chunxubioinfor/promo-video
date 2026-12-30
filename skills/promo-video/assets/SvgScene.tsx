// An animated SVG (with native SMIL animation) shown through a camera in a Remotion film, rendered deterministically.
//
//   <SvgScene src="art/city.svg" viewBox={[900, 480]} time={frame / fps} view={shotView(shot, frame / fps)} />
//
// - The SVG text is loaded once and injected once (re-injecting every frame resets its animation state).
// - Every id and CSS class is prefixed per instance, so two scenes on screen during a cut never share gradients,
//   clip paths or (minified) class names.
// - Each frame: pauseAnimations() + setCurrentTime(time), so any frame rendered alone matches the full render.
// - delayRender is released only after the SVG is in the DOM with its clock set (a frame is never captured empty or at
//   the SVG's own t=0). Single-frame stills are the most exposed to that race.
// - The SVG is laid out at its final pixel size (not CSS-scaled), so it stays crisp at any zoom.
// - Give the component a `key` that changes per scene when you hard-cut between assets, or React keeps the old DOM for
//   a frame (a stale frame at the cut).
import React, {useEffect, useId, useLayoutEffect, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile, useVideoConfig} from 'remotion';
import type {View} from './rig';

// prefix ids (and every url(#…)/href="#…" reference) and class names (attributes and <style> rules)
export const scopeSvg = (text: string, p: string): string => {
  let out = text;
  for (const id of new Set([...text.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))) {
    out = out.split(`id="${id}"`).join(`id="${p}-${id}"`).split(`url(#${id})`).join(`url(#${p}-${id})`).split(`href="#${id}"`).join(`href="#${p}-${id}"`);
  }
  const classes = new Set([...out.matchAll(/\bclass="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean));
  out = out.replace(/\bclass="([^"]+)"/g, (_, c: string) => `class="${c.split(/\s+/).filter(Boolean).map((x) => `${p}-${x}`).join(' ')}"`);
  out = out.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (_, a: string, css: string) =>
    `<style${a}>${css.replace(/\.(-?[_a-zA-Z][\w-]*)/g, (m: string, c: string) => (classes.has(c) ? `.${p}-${c}` : m))}</style>`);
  // self-check: every reference still resolves after scoping
  const ids = new Set([...out.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of out.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) if (!ids.has(m[1])) throw new Error(`SvgScene: dangling reference #${m[1]}`);
  return out;
};

const cache = new Map<string, Promise<string>>();
const load = (src: string) => {
  if (!cache.has(src)) cache.set(src, fetch(staticFile(src)).then((r) => { if (!r.ok) throw new Error(`SvgScene: ${src} → HTTP ${r.status}`); return r.text(); }));
  return cache.get(src)!;
};

export const SvgScene: React.FC<{
  src: string;                    // path under public/
  viewBox: [number, number];      // the SVG's viewBox width and height (artwork units)
  time: number;                   // SVG animation time in seconds
  view: View;                     // camera: world point at the frame centre + zoom (px per artwork unit)
  style?: React.CSSProperties;
}> = ({src, viewBox, time, view, style}) => {
  const {width: W, height: H} = useVideoConfig();
  const ref = useRef<HTMLDivElement>(null);
  const [handle] = useState(() => delayRender(`SvgScene ${src}`));
  const [text, setText] = useState<string | null>(null);
  const released = useRef(false);
  const prefix = `s${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  useEffect(() => {
    load(src).then((t) => setText(scopeSvg(t, prefix)), (e) => cancelRender(e));
  }, [src, prefix]);

  useLayoutEffect(() => {
    const host = ref.current;
    if (!host || !text) return;
    if (!host.firstElementChild) host.innerHTML = text.replace('<svg ', '<svg style="width:100%;height:100%;display:block;overflow:visible" ');
    const svg = host.querySelector('svg');
    if (!svg) return;
    svg.pauseAnimations();
    svg.setCurrentTime(Math.max(0, time));
    if (!released.current) { released.current = true; continueRender(handle); }
  });

  const [vw, vh] = viewBox;
  const left = W / 2 - view.focus[0] * view.zoom, top = H / 2 - view.focus[1] * view.zoom;
  return <div ref={ref} style={{position: 'absolute', left, top, width: vw * view.zoom, height: vh * view.zoom, ...style}} />;
};
