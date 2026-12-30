// Load locally bundled fonts (files under public/fonts/, with their licence files) before any frame renders.
// A font that fails to load cancels the render with its name, instead of hanging every composition until Remotion's
// timeout. Import this module once (e.g. in Root.tsx) and use FONT.* in styles.
//
// Latin-subset fonts have no CJK glyphs: for Chinese/Japanese text use a system font (e.g. "PingFang SC") or bundle a
// CJK font, and check a still to confirm the glyphs render.
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';

const FACES: {family: string; file: string; weight?: string}[] = [
  // examples (OFL fonts): replace with the files you actually put in public/fonts/ (check the exact file names)
  {family: 'Manrope', file: 'fonts/Manrope-Variable.woff2', weight: '200 800'},
  {family: 'IBM Plex Mono', file: 'fonts/IBMPlexMono-Regular.woff2', weight: '400'},
];

export const FONT = {sans: "'Manrope', system-ui, sans-serif", mono: "'IBM Plex Mono', ui-monospace, monospace"};

// Outside a browser (e.g. when scripts/camera_dump.mjs bundles a film for Node) there is no document: skip loading.
if (typeof document !== 'undefined') {
const handle = delayRender('fonts');
Promise.all(FACES.map(async ({family, file, weight}) => {
  const face = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {weight: weight ?? '400'});
  try {
    (document.fonts as unknown as {add: (f: FontFace) => void}).add(await face.load()); // cast: older DOM typings lack add()
  } catch (e) {
    throw new Error(`font ${family} (public/${file}) failed to load: ${(e as Error).message}`);
  }
})).then(() => continueRender(handle), (e) => cancelRender(e));
}
