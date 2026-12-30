# QA checklist

Run on every rendered version before showing it. Contact sheets show composition; only sequential frames, velocity plots and previews show motion.

## Mechanical checks (scripts)

| Check | Tool | Pass when |
|---|---|---|
| blank / near-uniform frames, frozen runs | `scripts/blank_check.sh <mp4> [max_freeze_s] ["t0-t1,…" allowed]` | no blank frames outside intended ranges; no freeze longer than intended holds |
| composition over time | `scripts/contact_sheet.sh <mp4> <out.png> [step_s]` | every sampled frame has a clear subject; nothing clipped |
| motion around cuts | `scripts/strip.sh <mp4> <out.png> [cols] -f <frames…>` (or `-- <seconds…>`) | no flash frames, no stale previous scene, no ghosting, exits complete |
| camera continuity | `node scripts/camera_dump.mjs <film module exporting __cams/__meta>` | no restarts from rest inside shots, no reversals, no speed/zoom-rate seams; peak centre speed within budget |
| determinism | render the same frame as a still twice (separate processes) and compare PNG hashes; for whole-film checks compare against a PNG-sequence render, not frames decoded from H.264 (lossy) | identical |
| native animation present | frames from the MP4 at moments where vehicles/particles should move | they appear and move |
| fps-specific | rerun the above on 60 fps masters | same results at doubled frame numbers |

### Exporting a film's camera for `camera_dump.mjs`

Export, from the same module that renders the film, the functions it uses to place its camera, so the analysis measures the real code:

```ts
// in src/A/index.tsx, next to the film component
export const __meta = {frames: Math.round(DURATION_S * 30), fps: 30, width: 1080, height: 1350, cuts: [150, 282]};
export const __cams = (frame: number) => {
  const t = frame / 30;
  const shot = t < 5 ? 'opening' : t < 9.4 ? 'venice' : 'cities';             // name each continuous shot
  const v = shotView(SHOTS[shot], t);                                          // the same rig call the film uses
  return {seg: shot, c: {x: v.focus[0], y: v.focus[1], scale: v.zoom}};        // world point at frame centre + zoom
};
```

`cuts` lists frames where a new shot starts (jumps there are intended and not flagged; a shot that starts from rest just after a cut is fine too). Any moving layer can be exported this way — a scrolling feed or a sliding panel as a "camera" — to measure its on-screen speed. Use `at: [ax, ay]` in `c` if your camera anchors the focus somewhere other than the frame centre. Run `node scripts/camera_dump.mjs src/A/index.tsx` from the project root; modules that load fonts or assets must tolerate Node (no `document`), as `assets/fonts.ts` does.

## Viewer checks (judgement)

- **First 1–2 seconds**: would someone stop scrolling? Is the subject large and the idea readable by ~2 s?
- **Phone size**: view frames at ~400 px wide. Is every line of text readable? Is it clear of platform overlays? Any designed text under ~56 px (on 1080 wide) should be enlarged or deleted.
- **Pace**: is each headline up ≥ 3 s and does the camera stay calm (≤ ~6 px/frame at 30 fps for most moves)? If a stage feels rushed, give it a hold or show more of the product, don't speed the rest.
- **Comprehension**: would someone who has never heard of the project understand what it does?
- **Rhythm**: a mix of holds, reveals, quick cuts and slower exploration — not one tempo.
- **AI smell**: compare against `motion-craft.md` §9. Two smells → rethink the sequence.
- **Claims**: every on-screen claim is true in the repo (versions, counts, "free", "daily").
- **Text inventory**: a table of every text element with its on-screen size and time on screen, in the film's notes. It makes small text and rushed headlines obvious.
- **Ending**: name and call to action readable ≥2 s on a frame worth pausing on.

## Preserving liked parts

When a revision must keep earlier sections, prove it: render stills of the old and new composition at several sample frames inside the kept range and compare bytes; add side-by-side strips and GIFs to the delivery.

## Honesty

State what was not checked: real-time playback (you can't watch it), the platform app itself, audio. Score each version against the agreed criteria and name the weakest sequence. Never describe every candidate as excellent.
