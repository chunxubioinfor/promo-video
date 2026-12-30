# promo-video

A [Claude Code](https://claude.com/claude-code) skill for making promo, launch and demo videos for your projects, plus the matching social-media images, rendered with [Remotion](https://www.remotion.dev) from your project's real artwork and data.

You say *"make a LinkedIn video for my project"*. Claude asks about your taste first, studies your assets, builds the shared pieces every version needs, proves the motion with a short study, renders two or three genuinely different concepts, checks every render frame by frame, and hands you a review package. When you give feedback, it keeps what you liked exactly as it was and changes only what you flagged.

It was distilled from the many review rounds behind the launch films of [commit-diorama](https://github.com/chunxubioinfor/commit-diorama), so it encodes what actually went wrong and what fixed it.

## What it does

| Stage | What happens |
|---|---|
| 1 Taste | Platform, audience, length, references or a choice between concrete directions; your likes and dislikes are written down and respected in every round. |
| 2 Assets | Your README, tools and artwork are studied; real data and real art only; every on-screen claim is checked against the repo. |
| 3 Groundwork | One Remotion project with bundled fonts, a deterministic asset component, a continuous camera rig, measured subjects and QA scripts, before any film. |
| 4 Motion study | A 5–7 s text-free study (one continuous shot, one edited sequence) at 30 and 60 fps to prove the motion feels alive. |
| 5 Concepts | Two or three versions that differ in story, pacing, typography and palette, each in its own composition; earlier versions are never modified. |
| 6 QA | Blank/freeze checks, contact sheets, frame strips around every cut, camera-velocity plots, determinism, phone-size readability, platform safe zones, and an honest critique. |
| 7 Review and iteration | A folder with the films, contact sheets, transition GIFs, thumbnails and notes; then targeted revisions that provably keep what you liked. |
| 8 Images and copy | Clean carousels (e.g. Xiaohongshu/Rednote at 3:4) that show your work whole with minimal text, and short post drafts. |

### What's inside

- `skills/promo-video/SKILL.md`: the workflow.
- `references/`: motion craft (cameras, cuts, animation, composition, frame rate, the "AI-generated" smells), rendering SVG art in Remotion, the QA checklist, platform specs and image-set lessons, and a case study.
- `scripts/`: QA tools (contact sheets, frame strips, blank/freeze check, camera velocity dump, web-page capture).
- `assets/`: Remotion templates: a C1-continuous camera rig and an SVG scene component driven by the frame clock.

## Install

In Claude Code:

```text
/plugin marketplace add chunxubioinfor/promo-video
/plugin install promo-video@promo-video
```

If the skill doesn't show up straight away, restart Claude Code. To update, run `/plugin marketplace update promo-video`, then restart.

You'll need Node.js (for Remotion) and Google Chrome or Chromium (for captures and contact sheets). Remotion is installed into your video project, not by this skill.

## Use

Just ask, for example:

- *"Make a 20-second LinkedIn video for my repo; it should feel like an indie game trailer, not a slideshow."*
- *"The transitions between scenes feel stiff. Can you make them smoother?"*
- *"Make some clean Xiaohongshu images showing the themes."*

## License

[MIT](LICENSE) © Chunxu Han
