# Changelog

## 0.2.0 — 2026-12-30

Tuned from the first behaviour-eval run (3 cases × 3 runs, with vs without the skill) and a second real project (a 4:5 LinkedIn film for an n8n workflow).

- Eval baseline for 0.1.0: overall 0.84 with the skill vs 0.47 without. Revision that keeps liked parts 1.00 vs 0.67; LinkedIn kickoff 0.93 vs 0.20; Rednote images 0.60 vs 0.53.
- Eval for 0.2.0: Rednote images 1.00 with the skill vs 0.60 without (runs now finish in 12–19 turns instead of hitting the limit); LinkedIn kickoff 0.93, unchanged. The Rednote case now allows 40 turns, and its "artwork shown whole" grader checks the page files the agent writes, since the judge reads the trace and can't see rendered images.
- Social images: write pages as standalone SVGs that inline the real art first; convert to PNG only if a browser is available.
- Social images: what to do when there's only one artwork (a shorter set built from real variants). No how-to, install-command or feature pages, and no zoomed crops used as padding. Wide strips span the page. Build and review all pages in one pass; the Rednote runs ran out of turns fixing pages one at a time.
- Taste capture: state the delivery format in the first reply.
- Real data: scrub secrets, use fictional samples for other people's content, no third-party logos. Check the LICENSE before saying "open source".
- Project layout for several films and parallel workers (`src/shared`, one folder per concept, `-60` twins registered once).
- `fonts.ts` skips loading outside a browser, so `camera_dump.mjs` can bundle films. Its example font files are flagged as examples.
- `blank_check.sh` takes allowed time ranges for intended holds and plain frames.
- `qa-checklist.md` documents the `__cams`/`__meta` export with an example.
- Motion craft: flip text colour quickly when its background crosses mid-grey, and reveal (don't crossfade) an object that changes look in place.
- Remotion's bundled ffmpeg: which filters are missing, and how to render GIF previews with Remotion itself.
- Motion craft: a looser speed budget for flat diagrams, a rule for deliberately frantic motion (step under half the spacing of repeating elements), and filling the empty half of a 4:5 frame around a wide subject with a second storytelling element.
- QA: determinism compares still against still (or a PNG sequence), never H.264 frames; any moving layer (a scroll) can be exported to `camera_dump.mjs`; `camera_dump.mjs` no longer reports motion starting just after a cut.
- Claims: an MIT licence doesn't make a tool free to run when it needs paid APIs.
- Rendering many stills: bundle once and render from the bundle.

## 0.2.1 — 2026-12-30

From the review of the three DailyJobMatch films.

- Big text only: designed text at ≥ ~56 px on a 1080-wide frame; no small corner tags, licence or stack lines, sublines or counters; list every text element before delivering.
- Pacing: ask about length instead of assuming 15–25 s; headlines ≥ 3 s, end card ≥ 4 s, calm camera; lengthen by showing more of the product, not by stretching.
- From the one-minute rebuilds: lengthening a liked film beat by beat, live holds, turning without stopping, headline bands over busy art, data panels zoomed rather than shrunk, a text inventory in QA, the exact bundle-once command, and helper-script portability (zsh, synced folders).

## 0.1.0 — 2026-12-30

First release: the promo-video workflow (taste capture, groundwork, motion studies, concepts, QA, review package, iteration), references on motion craft, Remotion + SVG rendering, QA and platforms, a case study, QA scripts and Remotion templates (camera rig, SVG scene).
