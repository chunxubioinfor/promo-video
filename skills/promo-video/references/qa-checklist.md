# QA checklist

Run on every rendered version before showing it. Contact sheets show composition; only sequential frames, velocity plots and previews show motion.

## Mechanical checks (scripts)

| Check | Tool | Pass when |
|---|---|---|
| blank / near-uniform frames, frozen runs | `scripts/blank_check.sh <mp4>` | no blank frames; no freeze longer than intended holds |
| composition over time | `scripts/contact_sheet.sh <mp4> <out.png> [step_s]` | every sampled frame has a clear subject; nothing clipped |
| motion around cuts | `scripts/strip.sh <mp4> <out.png> [cols] -f <frames…>` (or `-- <seconds…>`) | no flash frames, no stale previous scene, no ghosting, exits complete |
| camera continuity | `node scripts/camera_dump.mjs <film module exporting __cams/__meta>` | no restarts from rest inside shots, no reversals, no speed/zoom-rate seams; peak centre speed within budget |
| determinism | render one frame alone twice and inside a full render; compare hashes | identical |
| native animation present | frames from the MP4 at moments where vehicles/particles should move | they appear and move |
| fps-specific | rerun the above on 60 fps masters | same results at doubled frame numbers |

## Viewer checks (judgement)

- **First 1–2 seconds**: would someone stop scrolling? Is the subject large and the idea readable by ~2 s?
- **Phone size**: view frames at ~400 px wide. Is every line of text readable? Is it clear of platform overlays?
- **Comprehension**: would someone who has never heard of the project understand what it does?
- **Rhythm**: a mix of holds, reveals, quick cuts and slower exploration — not one tempo.
- **AI smell**: compare against `motion-craft.md` §9. Two smells → rethink the sequence.
- **Claims**: every on-screen claim is true in the repo (versions, counts, "free", "daily").
- **Ending**: name and call to action readable ≥2 s on a frame worth pausing on.

## Preserving liked parts

When a revision must keep earlier sections, prove it: render stills of the old and new composition at several sample frames inside the kept range and compare bytes; add side-by-side strips and GIFs to the delivery.

## Honesty

State what was not checked: real-time playback (you can't watch it), the platform app itself, audio. Score each version against the agreed criteria and name the weakest sequence. Never describe every candidate as excellent.
