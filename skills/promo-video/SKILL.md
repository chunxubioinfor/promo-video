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
- Pin the delivery format in your plan, so nothing gets designed for the wrong frame. State it in your first reply, even one that mostly asks questions. Defaults when they don't say: LinkedIn feed → 4:5 at 1080×1350, H.264, silent-first, a 60 fps master plus 30 fps; Xiaohongshu → 3:4 at 1080×1440 images; Reels/Shorts → 9:16 at 1080×1920 (`references/platforms.md`). Ask about length rather than assuming short. In one project, 20-second cuts felt rushed and one-minute cuts a little slow; ~40–45 s with headlines up ~3 s, a calm camera (≤ ~8 px/frame) and more of the product shown was the middle. Lengthen by adding beats, never by stretching the same ones.

## 2. Study the real assets

Read the project's README, run its tools, open its artwork. Use the person's real data and the real art everywhere; generic stand-in visuals read as fake instantly. Inventory what can move on its own (vehicles, particles, construction, seasonal changes) and where interesting subjects sit — those become camera targets. Verify every claim you plan to put on screen against the repo (e.g. say "open source" only if there is a LICENSE file, and don't say "free" when running it needs paid APIs or services).

Real data can leak: scrub API keys, tokens, credential IDs and email addresses from anything that reaches the screen (keep raw exports out of git, and make your data build fail if such strings slip through). When the product shows other people's content (job posts, users, companies), use clearly fictional but plausible samples rather than real names with invented details. Draw generic icons instead of third-party logos and trademarks; naming a tool the project is built with in plain text is fine.

## 3. Build shared groundwork first

Before any film, build the pieces every concept will need, in one place, with tests:

- A Remotion project (reuse an existing one's setup and `node_modules` if the person has one).
- Locally bundled, licensed fonts with failure handling (`assets/fonts.ts`, `references/remotion-svg.md`).
- An asset component that renders the real artwork deterministically, driven by Remotion's frame clock (`assets/SvgScene.tsx`).
- A continuous camera rig (`assets/rig.ts`) and a catalogue of real subjects with coordinates measured from the art.
- Geometry that links data to pictures when the project has it (e.g. "this data point is this building"), which unlocks the best transformations and match cuts.
- The QA scripts (`scripts/`): contact sheets, consecutive-frame strips, blank/freeze checks, camera-velocity plots.

Project layout that scales to several films and parallel workers: shared components in `src/shared/` (read-only for film work), one folder per concept (`src/A/`, `src/B/` …) with its own `meta.ts` (duration in seconds), and every composition — including a `-60` twin per film — registered once in `Root.tsx` during groundwork, so concept work never edits a shared file. Each film exports its camera as `__cams`/`__meta` for `scripts/camera_dump.mjs` (format in `references/qa-checklist.md`). Never modify a previous version — the person will want to compare.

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

Carousels often outperform video on image-first platforms, and people judge them in a glance, so restraint wins. A recipe that reviewers accepted after rejecting several busier sets:

- **Cover**: explain by juxtaposition, with no headline needed — the familiar input next to what it becomes (e.g. a contribution graph above the whole city it turns into), aligned so the link is obvious. No arrows, flying pieces or stamps.
- **Then 3–5 pages, each showing one or two subjects whole and large** — the complete artwork or screen, never a partial crop that hides what makes it special. Wide subjects fit two per tall page. Each subject sits on its own background colour extended to the page edge.
- **Text**: at most one short title per image or a small label in one consistent corner. No feature lists, step diagrams, captions under every element, or small print; the post text explains.
- **Only one artwork?** Make a shorter set (cover + 2–3 pages) from real variants: run the project's tool on other data, seasons or themes, or show the same piece at a different moment of its animation. Don't pad the set with how-to, install-command or feature pages, or with zoomed crops of the one image. A wide strip spans the full page width (≥ ~85%), not a small card in a big margin.
- **Render the real assets crisply** (vector or full-resolution captures, never upscaled screenshots), and check every page at phone size (~400 px wide) before delivering.
- **Work in one pass**: one HTML/SVG template for all pages, one script that renders them all, one grid image to review the whole set at once. Fixing pages one render at a time burns the session.
- **Pages as SVG first**: write each page as a standalone 1080×1440 SVG that inlines the real artwork at its full viewBox. That file is already a deliverable (it opens in any browser) and converts to PNG with headless Chrome when one is available (`scripts/capture_page.mjs`). Don't spend turns hunting for converters; if none exists, deliver the SVGs and say how to export them.
- No links or URLs in images on platforms that discourage them (Xiaohongshu).

More detail and the full list of rejected patterns are in `references/platforms.md`.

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
