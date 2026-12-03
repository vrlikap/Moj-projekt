// QA renders.  ONLY_KEY=1 KEY=0,0.5,4.6 node qa/qa.mjs dir   -> full-res JPGs of those times in qa/out/dir
//              KEY=0.0 node qa/qa.mjs dir                    -> whole video from KEY: per-frame jump analysis
//              (+ a thumbnail every STEP frames for the contact sheet)
import { chromium, LAUNCH } from './pw.mjs';
import fs from 'fs'; import path from 'path';
const dir = path.join('qa/out', process.argv[2] || 'run'); fs.mkdirSync(dir, { recursive: true });
const keys = (process.env.KEY || '0').split(',').map(Number);
const b = await chromium.launch(LAUNCH);
const p = await b.newPage({ viewport: { width: 600, height: 1000 } });
p.on('pageerror', e => console.log('PAGEERROR', e.message));
await p.goto('file://' + path.resolve('preview.html'));
await p.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
if (process.env.CAM_T) await p.evaluate(v => { window.__qaCamT = v; }, +process.env.CAM_T);
if (process.env.PHOTO_ONLY) await p.evaluate(() => { window.__photoOnly = true; });
const save = async (t, name, q = 0.9, w = 1080) => {
  const d = await p.evaluate(([t, q, w]) => { window.__camT = (window.__qaCamT ?? null); window.renderAt(t); const v = document.getElementById('view');
    if (w === 1080) return v.toDataURL('image/jpeg', q);
    const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * 16 / 9); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); }, [t, q, w]);
  fs.writeFileSync(path.join(dir, name), Buffer.from(d.split(',')[1], 'base64'));
};
if (process.env.ONLY_KEY) {
  for (const t of keys) await save(t, `k_${t.toFixed(2).padStart(6, '0')}.jpg`);
  console.log('saved', keys.length, 'key frames to', dir);
} else {
  const T = await p.evaluate(() => window.__T_END()), FPS = 30, STEP = +(process.env.STEP || 6);
  const N = Math.round(T * FPS), start = Math.round(keys[0] * FPS);
  const diffs = await p.evaluate(([start, N]) => {
    const v = document.getElementById('view'), c = document.createElement('canvas'); c.width = 90; c.height = 160;
    const x = c.getContext('2d', { willReadFrequently: true }); let prev = null; const out = [];
    for (let i = start; i < N; i++) { window.renderAt(i / 30); x.drawImage(v, 0, 0, 90, 160);
      const d = x.getImageData(0, 0, 90, 160).data; let s = 0;
      if (prev) for (let k = 0; k < d.length; k += 4) s += Math.abs(d[k] - prev[k]) + Math.abs(d[k + 1] - prev[k + 1]) + Math.abs(d[k + 2] - prev[k + 2]);
      out.push(prev ? s / (90 * 160 * 3) : 0); prev = d; }
    return out; }, [start, N]);
  for (let i = start; i < N; i += STEP) await save(i / FPS, `f_${String(i).padStart(4, '0')}.jpg`, 0.8, 270);
  const med = [...diffs].sort((a, b) => a - b)[Math.floor(diffs.length / 2)];
  const thr = Math.max(6, med * 4);
  const runs = []; let cur = null;
  diffs.forEach((d, k) => { const i = start + k; if (d > thr) { if (cur && i - cur.end <= 1) { cur.end = i; cur.max = Math.max(cur.max, d); } else { cur = { start: i, end: i, max: d }; runs.push(cur); } } });
  let still = 0, stillRuns = [];
  diffs.forEach((d, k) => { if (d < 0.05) still++; else { if (still >= 15) stillRuns.push([(start + k - still) / FPS, (start + k) / FPS]); still = 0; } });
  const scenes = await p.evaluate(() => window.__scenes());
  console.log(`frames ${N - start}, median diff ${med.toFixed(2)}, jump threshold ${thr.toFixed(1)}`);
  for (const r of runs) {
    const len = r.end - r.start + 1, t = r.start / FPS, cut = scenes.some(s => Math.abs(s.t0 - t) < 0.15);
    console.log(`${len <= 4 ? 'ok ' : 'BAD'} jump ${t.toFixed(2)}s  ${len} frame(s)  max ${r.max.toFixed(1)}  ${cut ? '(scene cut)' : '(NOT a cut)'}`);
  }
  console.log(stillRuns.length ? 'STATIC runs: ' + stillRuns.map(r => r.map(x => x.toFixed(2)).join('-')).join(', ') : 'no static runs >= 0.5s');
  fs.writeFileSync(path.join(dir, 'diffs.json'), JSON.stringify(diffs));
}
await b.close();
