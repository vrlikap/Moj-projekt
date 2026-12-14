// Hook smoothness: node tools/dev/smooth.mjs 0 1.4  -> per-frame motion between A and B seconds
// flags frozen frames (no motion) and spikes (> 3x median) that read as stutter
import { chromium, LAUNCH } from '../../qa/pw.mjs';
import path from 'path';
const A = +(process.argv[2] || 0), B = +(process.argv[3] || 1.4);
const b = await chromium.launch(LAUNCH); const p = await b.newPage();
await p.goto('file://' + path.resolve('preview.html'));
await p.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
const d = await p.evaluate(([A, B]) => {
  const v = document.getElementById('view'), c = document.createElement('canvas'); c.width = 180; c.height = 320;
  const x = c.getContext('2d', { willReadFrequently: true }); let prev = null; const out = [];
  for (let i = Math.round(A * 30); i <= Math.round(B * 30); i++) { window.renderAt(i / 30); x.drawImage(v, 0, 0, 180, 320);
    const px = x.getImageData(0, 0, 180, 320).data; if (prev) { let s = 0; for (let k = 0; k < px.length; k += 4) s += Math.abs(px[k] - prev[k]) + Math.abs(px[k + 1] - prev[k + 1]) + Math.abs(px[k + 2] - prev[k + 2]); out.push(s / (180 * 320 * 3)); } prev = px; }
  return out; }, [A, B]);
const med = [...d].sort((a, b) => a - b)[d.length >> 1];
const frozen = d.filter(x => x < 0.05).length, spikes = d.map((x, i) => [x, i]).filter(([x]) => x > med * 3);
console.log(`frames ${d.length}  motion min ${Math.min(...d).toFixed(2)} median ${med.toFixed(2)} max ${Math.max(...d).toFixed(2)}`);
console.log(`frozen frames: ${frozen}`);
console.log(spikes.length ? 'spikes: ' + spikes.map(([x, i]) => `${((Math.round(A * 30) + i + 1) / 30).toFixed(2)}s(${x.toFixed(1)})`).join(' ') : 'no spikes');
console.log('per frame:', d.map(x => x.toFixed(1)).join(' '));
await b.close();
