// Makes the loading drawing, the share picture and the assembly animation from the 3D model.  node pictures.mjs   Same needs as build.mjs, plus gifenc.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { pathToFileURL } from 'url';
const here = import.meta.dirname, root = path.resolve(here, '../..'), img = path.join(root, 'docs/img'), req = createRequire(path.resolve(process.env.MODULES || here, 'x.js')), pp = (await import(pathToFileURL(req.resolve('puppeteer-core')))).default, { GIFEncoder, quantize, applyPalette } = req('gifenc');
const mt = { js: 'text/javascript', woff2: 'font/woff2' }, page = `<!doctype html><style>@font-face{font-family:Archivo;src:url(/docs/vendor/archivo.woff2);font-weight:100 900;font-stretch:62% 125%}body{margin:0;font-family:Archivo;color:#15181c}canvas{width:100%;height:100%;display:block}#h{position:absolute;width:800px;height:600px}</style><div id="h"></div>`;
const srv = http.createServer((q, r) => { const f = path.join(root, q.url); if (q.url === '/r') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(page); } if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mt[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1'); await new Promise(r => srv.on('listening', r));
const b = await pp.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 60000, args: ['--ignore-gpu-blocklist', '--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
const open = async (w, h, dpr) => { const p = await b.newPage(); p.on('pageerror', e => console.log('page:', e.message)); await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr }); await p.goto(`http://127.0.0.1:${srv.address().port}/r`); await p.evaluate(async () => { const [{ Rack, load }, S] = await Promise.all([import('/docs/rack3d.js'), import('/docs/steps.js')]); await document.fonts.load('850 40px Archivo'); window.S = S; window.R = new Rack(document.querySelector('#h'), await load('/docs/duorack.glb'), { keep: true, ratio: 3 }); window.box = (w, h) => { Object.assign(R.host.style, { width: w + 'px', height: h + 'px' }); R.size(); }; }); return p; };
const HERO = { dir: [-.5, .27, .84], at: [0, 95, 150], r: 208 }, save = (n, d) => fs.writeFileSync(path.join(img, n), Buffer.from(d.split(',')[1], 'base64'));

// The same drawing the 3D view starts with, so nothing jumps when it takes over
const p = await open(900, 900, 1.6);
save('drawing.webp', await p.evaluate(cam => { box(900, 900); R.look(cam); R.print(0); R.render(); return R.r.domElement.toDataURL('image/webp', .86); }, HERO)); await p.close();

const s = await open(1200, 630, 1);
await s.evaluate(cam => { document.body.style.background = '#ff5a1f'; box(1200, 630); R.sx = .24; R.look({ ...cam, r: 200 }); R.print(1); R.render(); document.body.insertAdjacentHTML('beforeend', '<div style="position:absolute;left:64px;top:0;height:630px;width:600px;display:grid;align-content:center;gap:22px"><b style="font:850 104px/1 Archivo;font-stretch:122%;letter-spacing:-.04em">DuoRack</b><span style="font:600 38px/1.2 Archivo;max-width:13em">A printed desk rack for three Lenovo Tiny PCs</span></div>'); }, HERO);
await s.screenshot({ path: path.join(img, 'share.jpg'), type: 'jpeg', quality: 90 }); await s.close();

// ---------- the animation ----------
const W = 800, H = 600, g = await open(W, H, 1), gif = GIFEncoder(), pal = [];
await g.evaluate((W, H) => { box(W, H); R.r.setPixelRatio(2); R.size(); const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; const all = Object.keys(R.parts);
  window.frame = (n, k, cam) => { R.sx = .06; if (n < 0) { R.only(all); R.tint([]); for (const q of all) R.put(q, S.REST); R.print(1); R.look(cam); } else { const st = S.STEPS[n], e = v => v < .5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2; R.only([...st.show, ...Object.keys(st.move)]); R.tint(Object.keys(st.move)); for (const q of all) R.put(q, S.REST); for (const q in st.move) { const m = st.move[q]; R.put(q, S.along(m.path, e(Math.min(1, Math.max(0, (k - m.at[0]) / (m.at[1] - m.at[0])))))); } R.print(0); R.look({ ...st.cam, r: st.cam.r * 1.08 }); } R.render();
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(R.r.domElement, 0, 0, W, H); if (n >= 0) { x.fillStyle = '#15181c'; x.font = '850 92px Archivo'; x.fillText(n + 1, 30, 104); } const d = x.getImageData(0, 0, W, H).data; let s = ''; for (let i = 0; i < d.length; i += 32768) s += String.fromCharCode(...d.subarray(i, i + 32768)); return btoa(s); }; }, W, H);
let old = null; const add = async (n, k, delay) => {
  const d = new Uint8Array(Buffer.from(await g.evaluate((n, k, c) => frame(n, k, c), n, k, HERO), 'base64')), real = n < 0, colors = real ? quantize(d, 160) : (pal[0] ??= [...quantize(d, 23), [255, 255, 255], [21, 24, 28], [255, 90, 31]]), ix = applyPalette(d, colors), px = new Uint32Array(d.buffer), clear = colors.length;
  // Pixels that did not change stay see-through, which keeps the file small
  const see = old && !real; if (see) for (let i = 0; i < ix.length; i++) if (px[i] === old[i]) ix[i] = clear;
  gif.writeFrame(ix, W, H, { palette: [...colors, [255, 255, 255]], delay, transparent: !!see, transparentIndex: clear, dispose: 1 }); old = px;
};
await add(-1, 0, 1800); for (let n = 0; n < 10; n++) for (let i = 0; i <= 11; i++) await add(n, i / 11, i === 0 ? 260 : i === 11 ? 620 : 70); await add(-1, 0, 900);
gif.finish(); fs.writeFileSync(path.join(img, 'assembly.gif'), gif.bytes()); await b.close(); srv.close();
for (const n of ['drawing.webp', 'share.jpg', 'assembly.gif']) console.log(n, (fs.statSync(path.join(img, n)).size / 1024).toFixed(0), 'kB');
