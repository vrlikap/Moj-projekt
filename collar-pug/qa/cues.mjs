// Words must never be late: at the moment a word is spoken (s) it must be on screen (alpha >= 0.6),
// it may not pop more than 0.25 s early (except the hook's first words), and it must stay until its phrase ends.
import { chromium, LAUNCH } from './pw.mjs';
import path from 'path';
const b = await chromium.launch(LAUNCH); const p = await b.newPage();
p.on('pageerror', e => console.log('PAGEERROR', e.message));
await p.goto('file://' + path.resolve('preview.html'));
await p.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
const res = await p.evaluate(() => {
  const at = (t, i) => window.__words(t).find(w => w.i === i).a;
  const all = window.__words(0), bad = [], lead = [];
  for (const w of all) {
    const aS = at(w.s, w.i), aEarly = at(w.s - 0.25, w.i), tm = Math.max(w.s + 0.1, Math.min(w.s + 0.25, w.e - 0.1)), aMid = at(tm, w.i);
    let firstVis = null; for (let t = w.s - 0.4; t <= w.s + 0.2; t += 1 / 120) if (at(t, w.i) >= 0.5) { firstVis = t; break; }
    lead.push(firstVis === null ? null : +(w.s - firstVis).toFixed(3));
    if (aS < 0.6) bad.push(`LATE  ${w.t} @${w.s}s alpha ${aS.toFixed(2)}`);
    if (aMid < 0.95) bad.push(`GONE  ${w.t} @${tm.toFixed(2)}s alpha ${aMid.toFixed(2)}`);
    if (aEarly >= 0.5 && w.i > 1) bad.push(`EARLY ${w.t} @${w.s}s visible 0.25s before`);
  }
  const L = lead.filter(x => x !== null);
  return { n: all.length, bad, minLead: Math.min(...L), maxLead: Math.max(...L) };
});
console.log(`${res.n} words checked; visible (alpha>=0.5) ${res.minLead}–${res.maxLead}s before spoken`);
console.log(res.bad.length ? res.bad.join('\n') : 'ALL WORDS ON TIME (none late, none too early)');
await b.close();
