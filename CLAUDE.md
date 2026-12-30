# promo-video

A Claude Code plugin (with its own marketplace) that guides making promo/launch videos and social images for a project with Remotion. Published at github.com/chunxubioinfor/promo-video.

This is a tool repo, not a research project: no `project-log/` here.

## Layout

- `skills/promo-video/SKILL.md`: the workflow Claude follows; detail lives in `references/` (motion-craft, remotion-svg, qa-checklist, platforms, case-study).
- `skills/promo-video/scripts/`: QA tools. Shell scripts need ffprobe/ffmpeg (Remotion's bundled binaries are found automatically when run inside a Remotion project) and headless Chrome; the camera dump needs Node.
- `skills/promo-video/assets/`: Remotion templates (`rig.ts`, `SvgScene.tsx`). Keep them dependency-free beyond `remotion` and React.
- `.claude-plugin/`: `plugin.json`, `marketplace.json`, `icon.png`. Same layout as the author's other skill repos; keep it that way.
- `evals/`: behaviour cases (`case.yaml`, `prompt.md`, `graders/`); two reuse a tiny mock project in `files/`.

## Working on it

- Check the plugin: `claude plugin validate .`
- Run the evals (real model runs, costs tokens; ask first): `claude plugin eval . --allow-tools Write,Edit,Bash --scaffold`
- Keep the skill general: no personal paths, private repo names or one person's data. Lessons are phrased as guidance; the case study names only public projects.

## Releasing

1. Bump `version` in `.claude-plugin/plugin.json`.
2. Add an entry to `CHANGELOG.md`.
3. Run `claude plugin validate .`
4. Commit and push to `main`. Ask the user before pushing.
