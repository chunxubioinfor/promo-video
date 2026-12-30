# Motion craft: cinematography for programmatic films

Contents: 1 Why programmatic films feel mechanical · 2 The camera · 3 Shots and subjects · 4 Cuts and transitions · 5 Animating the world · 6 Typography in motion · 7 Composition in vertical formats · 8 Frame rate and motion blur · 9 Smells that read as "AI-generated"

## 1. Why programmatic films feel mechanical

Measure before you tweak easing. In real projects the "stiff" feeling came from a handful of concrete, measurable causes:

- **The camera stops dead at every keyframe.** Each segment eased on its own (`ease-in-out` per segment) means velocity returns to zero at every key. Viewers feel each stop as a jolt. This was the single biggest cause.
- **Snap starts and oversized moves.** `ease-out` starts at full speed; a move that jumps from 0 to 100+ px/frame in one frame reads as a glitch. Moves of 25–150 px/frame at 30 fps strobe no matter the easing.
- **One easing preset for everything**, so every move has the same shape.
- **The artwork is treated as one flat image** that is scaled and translated, and every element rises in the same mathematical sweep.
- **The world's own clock is warped** (sped up, slowed, reversed) to fit an edit, which makes native animation look wrong.
- **Mask wipes and short crossfades** that slice objects in half or ghost two scenes together.

Dump the camera per frame (`scripts/camera_dump.mjs`) and plot speed and zoom rate. Seams, restarts from rest and reversals are visible immediately.

## 2. The camera

Treat the camera as a physical object with position, zoom and velocity, not as a list of poses.

- **Continuity within a shot**: interpolate position with C1-continuous curves (cubic Hermite / Catmull-Rom without overshoot) so velocity is continuous across keys. `assets/rig.ts` does this.
- **Zoom in log space**: equal steps of `log(zoom)` feel uniform; linear zoom feels like it accelerates.
- **Start and end mid-move** when a shot is cut out of a longer motion (`vIn`/`vOut` in the rig). Not every shot begins from rest.
- **Speed budget**: keep the frame centre under ~12 px/frame at 30 fps (≈6 at 60 fps) unless a fast move is a deliberate punch. Detailed artwork (windows, tiny props) strobes first; flat diagrams with large shapes tolerate somewhat more (~15). Plan big distances as a pull-back, travel at a wide zoom, then push in — instead of panning at high zoom.
- **Deliberately frantic motion** (an endless scroll, a whip pan): keep the per-frame step under half the spacing of repeating elements (cards, rows, windows), or the eye reads them as running backwards; check with a frame strip at the peak speed. A short temporal-blur sample at the fastest frames tells you whether it reads as speed or as strobing.
- **Motivation**: the camera moves because it follows something (a boat, a growing building, a lot that matters) or reveals something. If you can't say why it moves, hold.
- **Stillness is contrast**: brief holds make the moves read. Don't animate every second. Keep long holds alive with a very slow push-in or a blinking caret, so they read as calm rather than frozen.
- **Turning back** (down a list, then up again): keep the zoom moving through the turn so the camera never stops dead.
- **Lengthening a liked film**: don't time-stretch it and don't pad it with new scenes. Change the shape of each beat (single flicks before a fast fling, a slow reading pass over the payoff), show more of the real product (a second example that explains by contrast, each item read in turn), and give each headline a long hold. Long films stay under the speed budget by cutting between stage shots rather than travelling far.

## 3. Shots and subjects

- Every shot has one clear subject. Measure real subject coordinates from the artwork (a tower, a vehicle's path, a landmark, a seasonal grove) and frame them; never aim at arbitrary normalised coordinates.
- Alternate establishing, medium and detail shots. Detail shots sell craftsmanship; wides sell scale.
- Moving subjects: read their path from the asset (e.g. an SVG `animateMotion` path) and follow deterministically, looking slightly ahead of the subject.
- Give one or two delightful details time to be noticed (1.5–3 s); a parade of everything at 1.6 s each reads as a catalogue. Keep every headline on screen ≥ ~3 s and hold the end card ≥ ~4 s; what feels calm while you build it usually plays fast to a first-time viewer.

## 4. Cuts and transitions

A transition is a relationship between two shots, not an effect. A beautiful hard cut usually beats an elaborate morph.

What worked, roughly in order of payoff:

1. **Geometry-aligned match cut**: two scenes share a layout (e.g. the same data point sits at the same pixel in both worlds), so the subject changes while attention stays anchored. Hold the camera move across the cut.
2. **Motion-matched cut**: the outgoing camera's screen-space direction and speed continue in the next shot (match measured px/frame, not raw coordinates).
3. **A signature object-level transformation**, used once: data cells arcing one by one onto their places as the scene grows behind them; a city sinking into tiles that hop onto another world. Per-element timing with a staggered, slightly noisy order; each element lands just before its building rises.
4. **Soft traveling wave** between related scenes: a feathered front (several cells wide, never a hard line) sweeping along a natural axis, with incoming elements growing behind it and outgoing ones pressed down ahead of it — so it reads as one world growing out of another, not an image wipe. Vary direction and timing between uses.
5. **Splits and joins along natural seams** (an island separating into its months), with slight per-piece timing variation and a seamless handover to the real asset once settled.

What to avoid: fades through an empty background, mask wipes that reveal a flat image, crossfades longer than a few frames between dissimilar scenes (ghosting), whole-scene bending or stretching, identical transitions between every scene, cloud/curtain walls covering the frame, beats shorter than ~8 frames that flash.

## 5. Animating the world

- Expose meaningful groups in the asset (buildings, trees, vehicles, landmarks, particles) via stable IDs/data attributes so they can be animated individually — often an optional "annotate" mode in the generator, leaving its normal output untouched.
- Growth: a short squash/stub (anticipation), a spring whose speed depends on size, a small overshoot and settle (follow-through); trees and small props pop just after their building (overlapping action). Different elements should not share one curve.
- Keep the world alive after the main action: native animation (boats, cranes, particles, flags) runs at its true speed from the frame clock. Never freeze the world for a title.
- Stagger with controlled variation: order by data (week, then weekday) plus deterministic noise, not a perfectly uniform sweep.

## 6. Typography in motion

- Very little text, and all of it big. The art tells the story; copy names the idea in a few words. Designed text (headlines, key numbers, the name) at ≥ ~56 px on a 1080-wide frame; no small corner tags ("BEFORE", "NEW"), licence or tech-stack lines, sublines under headlines, captions or small counters. Reviewers find them distracting and ask for them to be removed every round; licence, stack and links belong in the post text. Product UI shown on screen (cards, emails, graphs) is imagery: zoom in when its text matters. Before delivering, list every text element with its on-screen size.
- Vary entrances to suit each moment (settled from frame 0, cut in with the scene, set down word by word, typed with a caret). One identical clip-up reveal for every line is a template smell.
- Exits must complete before the next shot: a clipped line leaving a sliver of glyphs for a frame or two looks like a glitch in stills. Fade while clipping.
- Never let outgoing and incoming headlines overlap.
- Text over a background that changes brightness (night → day): flip its colour in ~0.1 s at the moment the background passes mid-grey. A slow colour mix crosses the background's own value and goes grey-on-grey for half a second.
- An object that turns into a different-looking one in place (a white card becoming a dark card) should be revealed: the new one is there at once and the old one fades off it in ~0.2 s. A slow two-way crossfade reads as grey mush.
- Headlines over busy art: put a band of the background's own colour behind the type (solid, with a short feathered edge). A long gradient turns into a murky stripe over dark content.
- Data panels (score bars, tables) obey the big-text rule by zooming in on the panel, not by shrinking its labels.
- Text stays out of platform overlay zones (see `platforms.md`); art may extend there.

## 7. Composition in vertical formats

Wide artwork in a 4:5 or 3:4 frame is the recurring composition problem.

- Don't park a thin strip in the middle with empty bands above and below. Crop in on the busy part, run the strip corner to corner, or let it bleed off an edge, and give the type the upper third.
- When a wide horizontal subject (a workflow, a timeline) must be seen whole, use the empty half for a second storytelling element that belongs to the same moment: a live log, the data card currently travelling, a score panel. Empty dark bands read as unfinished.
- Alternate immersive crops with one or two wides; wides should still fill the frame.
- The first frame doubles as autoplay frame and thumbnail: make it compelling on its own (large subject, hook visible within a few frames, motion already started).
- The last frame should be something a viewer would happily pause on: large, alive, with the name readable for at least 2–3 s.

## 8. Frame rate and motion blur

- 60 fps halves per-frame displacement and is slightly smoother on the fastest moves, but it does not fix a badly planned camera. Shot planning and continuity did the real work in every case measured. Keep all timing in seconds so 30 and 60 fps renders are the same film; offer 60 fps masters when the platform keeps them.
- Motion blur by temporal sampling: apply only to the world layer, only above a speed threshold (~8 px/frame), scaled by speed, never to text. Samples must be about ≤1 px apart or the blur reads as a double exposure. It costs one asset copy per sample; mount copies only when needed.

## 9. Smells that read as "AI-generated"

Centered title card → fade → full image → fade → next full image; every scene the same length; identical entrances; constant-speed zooms in and out; floating UI cards and rounded rectangles everywhere; random particles; whooshes; bright screenshots slamming onto a dark film; marketing copy ("revolutionize", "unlock"). If you spot two of these, rethink the sequence instead of polishing it.
