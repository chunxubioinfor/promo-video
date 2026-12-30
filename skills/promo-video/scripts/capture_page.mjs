// Screenshot a real web page (e.g. a GitHub profile or README) at 2x and record where one element sits in it, so a
// film can overlay the live animated asset exactly there and the page looks real and alive.
//
// Usage: node capture_page.mjs <url> <out-prefix> [--select "<css selector>"] [--dark] [--width 1280] [--wait 8000]
//   → <out-prefix>.png (page through the bottom of the selected element's container) and <out-prefix>.json with
//     {source, scale, image, element: {x, y, w, h} in screenshot pixels, darkMode, elementLoaded}
// --select defaults to the first <img> inside article.markdown-body (a README's first image). Needs Node ≥ 22
// (built-in WebSocket) and Chrome/Chromium (set CHROME to override the path).
import {spawn} from 'node:child_process';
import {existsSync, writeFileSync} from 'node:fs';

const args = process.argv.slice(2);
const flag = (f) => { const k = args.indexOf(f); return k >= 0 ? (args.splice(k, 1), true) : false; };
const opt = (f, d) => { const k = args.indexOf(f); return k >= 0 ? args.splice(k, 2)[1] : d; };
const DARK = flag('--dark'), WIDTH = +opt('--width', 1280), WAIT = +opt('--wait', 8000);
const SELECT = opt('--select', 'article.markdown-body img');
const [URL, OUT] = args;
if (!URL || !OUT) { console.error('usage: node capture_page.mjs <url> <out-prefix> [--select css] [--dark] [--width px] [--wait ms]'); process.exit(2); }
const CHROME = process.env.CHROME ?? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome',
  '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(existsSync);
if (!CHROME) { console.error('Chrome/Chromium not found; set CHROME'); process.exit(2); }
const PORT = 9333, DSF = 2, sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, '--hide-scrollbars', `--window-size=${WIDTH},1000`,
  `--user-data-dir=${process.env.TMPDIR || '/tmp'}/capture-page-${process.pid}`, 'about:blank'], {stdio: 'ignore'});
try {
  let target;
  for (let k = 0; k < 50 && !target; k++) {
    await sleep(200);
    target = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).then((t) => t.find((x) => x.type === 'page')).catch(() => null);
  }
  if (!target) throw new Error('Chrome did not start');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (pending.has(m.id)) { const [res, rej] = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
  });
  const send = (method, params = {}) => new Promise((res, rej) => { pending.set(++id, [res, rej]); ws.send(JSON.stringify({id, method, params})); });
  await send('Emulation.setDeviceMetricsOverride', {width: WIDTH, height: 1000, deviceScaleFactor: DSF, mobile: false});
  await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-color-scheme', value: DARK ? 'dark' : 'light'}]});
  await send('Page.enable');
  await send('Page.navigate', {url: URL});
  await sleep(WAIT); // let the page and its proxied images settle
  const {result} = await send('Runtime.evaluate', {returnByValue: true, expression: `(() => {
    const el = document.querySelector(${JSON.stringify(SELECT)});
    const box = (e) => { const r = e.getBoundingClientRect(); return {x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height}; };
    const container = el && (el.closest('article, main') || document.body);
    return {el: el && box(el), container: container && box(container), dark: matchMedia('(prefers-color-scheme: dark)').matches,
            loaded: !!el && (!('complete' in el) || (el.complete && el.naturalWidth > 0))};
  })()`});
  const info = result.value;
  if (!info.el) throw new Error(`no element matches ${SELECT}`);
  const height = Math.ceil(info.container.y + info.container.h + 40);
  const shot = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: 0, y: 0, width: WIDTH, height, scale: 1}});
  writeFileSync(`${OUT}.png`, Buffer.from(shot.data, 'base64'));
  const px = (b) => ({x: Math.round(b.x * DSF), y: Math.round(b.y * DSF), w: Math.round(b.w * DSF), h: Math.round(b.h * DSF)});
  const out = {source: URL, scale: DSF, image: {w: WIDTH * DSF, h: height * DSF}, element: px(info.el), darkMode: info.dark, elementLoaded: info.loaded};
  writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out));
  ws.close();
} finally {
  chrome.kill();
}
