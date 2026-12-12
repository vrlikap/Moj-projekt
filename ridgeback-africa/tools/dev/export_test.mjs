// Runs the page's own MP4 export in headless Chromium and saves qa/out/export_test.mp4
import { chromium, LAUNCH } from '../../qa/pw.mjs';
import fs from 'fs'; import path from 'path';
const b = await chromium.launch(LAUNCH); const p = await b.newPage();
p.on('pageerror', e => console.log('PAGEERROR', e.message));
await p.goto('file://' + path.resolve('preview.html'));
await p.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
const t0 = Date.now();
const r = await p.evaluate(() => window.__buildMp4());
fs.mkdirSync('qa/out', { recursive: true });
fs.writeFileSync('qa/out/export_test.mp4', Buffer.from(r.b64, 'base64'));
console.log('export ok', r.video, r.audio, ((Date.now() - t0) / 1000).toFixed(0) + 's', (fs.statSync('qa/out/export_test.mp4').size / 1e6).toFixed(1) + ' MB');
await b.close();
