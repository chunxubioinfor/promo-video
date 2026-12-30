---
name: promo-video
description: Make a promo, launch or demo video (and the matching social-media images) for a software project, tool or visual piece of work, rendered programmatically with Remotion from the project's real assets and data, then refined over review rounds. Covers capturing the person's taste, building shared groundwork first, motion studies, 2–3 distinct concepts, cinematography (continuous cameras, match cuts, natural motion), rigorous frame-level QA, a review package, and iteration that never throws away what the person liked. Also covers carousel images for LinkedIn, X or Xiaohongshu/Rednote and brief post copy. Use it whenever someone wants a video, teaser, trailer, showcase, animated explainer or social post for their repo, app, library, visualisation or research tool, says "make a LinkedIn video", "promo for my GitHub project", "Rednote/小红书 images", "animate my SVGs", or gives feedback on such a video ("the transition feels stiff", "it looks AI-generated"), even if they don't mention Remotion.
---

# Promo video

Programmatic promo films fail in predictable ways: they look like animated slide decks, the camera lurches, transitions are effects instead of relationships between shots, and each revision round quietly discards the moments the person loved. This skill is the workflow that avoids those failures. It was distilled from many review rounds of real launch films; the detail lives in `references/`, the reusable tooling in `scripts/` and `assets/`.

The guiding idea: the project's own artwork and data are the star. You are a cinematographer and editor showing a real thing, not a slide designer decorating it.

## 1. Capture taste before making anything

Taste mismatches waste whole rounds. Before writing code:

- Find the brief: platform(s), audience, length, the one feeling viewers should leave with ("that's such a cute idea, I want one").
- Look for saved preferences from earlier projects (memory files, notes in a previous video project) and reuse them instead of re-asking.
- Ask for references or a quick choice between concrete directions (cozy indie trailer / editorial design film / developer-first launch …). Offer visual options, not abstract adjectives.
- Write down what they explicitly like and dislike as you go. This list is sacred across rounds (see §7).

## 2. Study the real assets

Read the project's README, run its tools, open its artwork. Use the person's real data and the real art everywhere; generic stand-in visuals read as fake instantly. Inventory what can move on its own (vehicles, particles, construction, seasonal changes) and where interesting subjects sit — those become camera targets. Verify every claim you plan to put on screen against the repo.

## 3. Build shared groundwork first

Before any film, build the pieces every concept will need, in one place, with tests:

- A Remotion project (reuse an existing one's setup and `node_modules` if the person has one).
- Locally bundled, licensed fonts with failure handling (`assets/fonts.ts`, `references/remotion-svg.md`).
- An asset component that renders the real artwork deterministically, driven by Remotion's frame clock (`assets/SvgScene.tsx`).
- A continuous camera rig (`assets/rig.ts`) and a catalogue of real subjects with coordinates measured from the art.
- Geometry that links data to pictures when the project has it (e.g. "this data point is this building"), which unlocks the best transformations and match cuts.
- The QA scripts (`scripts/`): contact sheets, consecutive-frame strips, blank/freeze checks, camera-velocity plots.

Keep each concept in its own folder and composition, register compositions centrally so parallel workers never edit the same files, and never modify a previous version — the person will want to compare.

## 4. Prove the motion with a short study

Before full films, render a 5–7 s text-free motion study from one scene: one continuous shot and one 2–3 shot edited sequence. If it still feels like a flat picture being slid around, fix the motion system now; full films inherit whatever the study gets wrong. Rendering the study at 30 and 60 fps tells you whether stutter is a frame-rate problem (usually it isn't — see `references/motion-craft.md`).

## 5. Make 2–3 genuinely different concepts

Differ in storytelling, composition, pacing, typography and palette — not just colours. Let the person pick; expect them to combine parts. Typical spread: an emotional/atmospheric cut, a design-led cut, a clear developer-first cut. One memorable signature transformation per film beats ten demonstrations. Read `references/motion-craft.md` before choreographing.

## 6. QA every render honestly

A successful render is not a finished film. For every version, run the checklist in `references/qa-checklist.md`: blank/freeze check, contact sheet, consecutive frames around every cut, camera velocity (no stops, reversals or spikes), native animations visible in the MP4, text readable at phone size and clear of platform overlays, determinism. Then critique it as a viewer: does the first second hook? Does it still look AI-generated? Revise the weak sequence before showing it.

You cannot watch real-time playback. Say so plainly, and compensate with velocity plots, frame strips and GIF previews of key moments.

## 7. Deliver for review, then iterate without losing what works

Deliver a folder the person can upload elsewhere for review: the MP4s (plus the previous version for comparison), contact sheets, transition GIFs, thumbnails and a short README (concept, decisions, known weaknesses, exact re-render commands, an honest score). Don't call weak work excellent.

When feedback arrives:

- Carry forward everything they said they liked unchanged, and prove it (byte-identical stills at sample frames, side-by-side strips). Outside critique (including from another AI) targets general weaknesses; the person's own taste decides what is precious. Rebuilding a liked moment from scratch "to improve the motion" is the most expensive mistake in this workflow.
- Change only what they flagged. For parts they disliked, offer two variants rather than a third guess.
- Turn repeated corrections into saved preferences for the next project.

## 8. Social images

Carousels often outperform video on image-first platforms. Keep them simple: show the real work whole and large, minimal text, a calm consistent layout, one or two subjects per image. Platform specifics and what reviewers reliably reject (partial crops, gimmicky "flying pieces", dense infographics) are in `references/platforms.md`.

## 9. Post copy

Short and human: what it is, one line on why it's delightful, how to get it. Platform tips (links in comments on LinkedIn, no links on Xiaohongshu) are in `references/platforms.md`. Offer drafts; the person posts.

## Reference map

| Read when | File |
|---|---|
| choreographing cameras, cuts, building animation | `references/motion-craft.md` |
| rendering SVG/vector art in Remotion, fonts, fps, determinism | `references/remotion-svg.md` |
| checking a render | `references/qa-checklist.md` |
| sizing, safe zones and conventions per platform; image sets; copy | `references/platforms.md` |
| how the rounds of a real project went, and why | `references/case-study.md` |
| camera rig / SVG scene / QA scripts | `assets/`, `scripts/` (usage in each file's header) |
