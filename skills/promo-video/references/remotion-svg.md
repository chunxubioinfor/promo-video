# Rendering real artwork in Remotion

Practical gotchas met while rendering animated SVG artwork (with native SMIL animation) in Remotion, and their fixes. Most apply to any vector or DOM-based asset.

## Inline the SVG, scoped per instance

- Load the SVG text (`staticFile` + `fetch` inside `delayRender`) and inline it; an `<img>` can't be time-controlled.
- **Prefix every `id` and every CSS class per instance** (`id="x"` → `id="s3-x"`, and every `url(#x)`, `href="#x"`, `xlink:href="#x"` reference; `.a` → `.s3-a` in `<style>` and `class` attributes). Without this, two scenes on screen during a cut or crossfade share gradients, clip paths and compacted class names, and one silently restyles the other. Self-check after prefixing that every reference still resolves.
- **Inject once.** Re-setting `innerHTML` (or `dangerouslySetInnerHTML` with a new string) on every frame re-parses the whole SVG and resets its animation state. Inject on mount, then only drive time.

## Drive native animation from the frame clock

- On every frame call `svg.pauseAnimations()` and `svg.setCurrentTime(t)` (seconds). This makes SMIL deterministic: any frame rendered alone matches the same frame in a full render.
- **Release `delayRender` only after the SVG is committed and the time is set** — in a `useLayoutEffect` after `setCurrentTime`, not right after `setState`. Releasing earlier lets Remotion screenshot an empty frame or the asset at its own t=0. Single-frame stills are most exposed to this race.
- Don't warp the asset's clock to fit the edit (running it backwards or at 3× looks wrong). Exception: deliberately reversing a build as a transformation, used once.
- CSS animations inside the asset are not controlled by `setCurrentTime`; convert them to SMIL, or drive them yourself.

## Remounts and stale frames

- If a component keeps its DOM when only its `name`/source prop changes, a hard cut shows one stale frame of the previous asset. Give each scene's asset component a `key` that changes with the scene so React remounts it.
- Conversely, don't remount something mid-shot (buildings would rebuild).

## Fonts

- Bundle licensed fonts locally (OFL fonts such as Manrope, Geist, IBM Plex Mono) with their licence files, load them with `FontFace` inside `delayRender`, and verify in a still that the real font rendered, not the fallback.
- Handle load failure: log which font failed and still release the render (or `cancelRender` with a clear message). An unhandled rejection hangs every composition until Remotion's timeout with no hint why.
- Latin-subset fonts have no CJK glyphs. For Chinese/Japanese text rely on a system font (PingFang SC on macOS) or bundle a CJK font, and check the glyphs actually render.

## Frame rates

- Express all timing in seconds (`frame / fps`), never in frames, so a 60 fps composition is the same film as the 30 fps one. Register both, or render with `--fps 60 --duration <2×frames>`.
- QA scripts must read the real fps (`ffprobe r_frame_rate`) instead of assuming 30, and freeze thresholds should be in seconds.

## Stills and parallel renders

- For many stills (thumbnails, contact frames, image sets), bundle once (`npx remotion bundle`) and pass the bundle folder in place of the entry file (`npx remotion bundle src/index.ts --out-dir build && npx remotion still build <id> out/f.png --frame=120`), or write one script that renders them all. Launching many `remotion still` commands in parallel re-bundles each time and fills the log with webpack cache warnings.

## Performance

- Unmount assets that are off screen; large inline SVGs (hundreds of KB) are costly per render tab.
- Motion blur by sample copies multiplies DOM size; mount only as many copies as the current frame needs.
- Parallel renders sharing one project can print webpack cache warnings; they are harmless but noisy. Run concept renders from separate compositions, never by editing a shared one.

## Capturing a real web page (e.g. a GitHub profile)

- Capture with headless Chrome at device scale 2, light or dark (`--dark` via `prefers-color-scheme` emulation); `scripts/capture_page.mjs`.
- Record the rectangle of the region you'll animate inside the page, then overlay the live animated asset exactly there so the page looks real and alive.
- A static capture's own numbers go stale; cover them with the live overlay, or recapture before the final render.
- Don't fake product UI. Crop away navigation chrome you don't need instead of redrawing it.

## Helper scripts

- Run the QA scripts from the Remotion project root (or set `PROJECT=`), so `scripts/env.sh` can find Remotion's bundled ffmpeg. Keep helpers plain bash and Python stdlib: on macOS the default shell is zsh, where `set -- $var` does not split words, and PIL is often missing.
- On a synced folder (iCloud Desktop), recreating output folders can leave "name 2" duplicates; write QA output to stable paths and overwrite.

## Encoding

- H.264, `yuv420p`, CRF ~16–18 for masters, muted unless audio is intentional.
- Remotion bundles a stripped-down ffmpeg; it can extract frames but lacks filters such as `fps`, `tile` and `palettegen`, and needs its own library path (`scripts/env.sh` sets it up). Build contact sheets with the scripts here. For GIF previews let Remotion render them: `npx remotion render src/index.ts <id> out/clip.gif --codec=gif --frames=120-240 --every-nth-frame=2 --scale=0.4`.
