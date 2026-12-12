// ===== scenes: Dog Imperium blue-green algae video (chocolate Labrador, Newfoundland) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 32.00;                               // last word "safe." ends 31.98 (voice file 32.10, TEMPO 1.10)
const TR = 0.10;                                    // cut transition (<= 4 frames)
let IMG = {};                                       // filled by main.js (all loaded images by key)
const rv = s => s - LEAD;                           // reveal time of a spoken word (never late)
function ws(g, txt) { const w = GRP[g].words.find(w => w.t.replace(/[.,:;?!]/g, '') === txt); if (!w) throw new Error('no word ' + g + ' ' + txt); return w.s; }
const cutAt = g => rv(GRP[g].s) - 0.06;
function gold(y0, y1) { const g = ctx2().createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#FFEB9C'); g.addColorStop(0.35, '#FAC83A'); g.addColorStop(0.62, '#E3A21A'); g.addColorStop(0.86, '#A8680F'); g.addColorStop(1, '#C98A1E'); return g; }
let _ctx = null; const ctx2 = () => _ctx;
const INK = '#0B0805';

// ---- scenes ----  cam: s = zoom from->to, p = pivot (image point that stays put while zooming)
const SC = [
  { key: 'hook',     img: 'hook',   g: 0,  cam: { s: [1.02, 1.12], p: [.50, .55] } },   // moose on the far shore stays in frame
  { key: 'lick',     img: 'lick',   g: 2,  cam: { s: [1.02, 1.10], p: [.70, .70] } },
  { key: 'cove',     img: 'cove',   g: 3,  cam: { s: [1.00, 1.06], p: [.50, .30] }, capY: 655, capSize: 64 },   // text over the water, below the dog
  { key: 'look',     img: 'look',   g: 4,  cam: { s: [1.02, 1.08], p: [.45, .45] } },
  { key: 'dock',     img: 'dock',   g: 7,  cam: { s: [1.00, 1.06], p: [.60, .55] }, capY: 205, capSize: 60 },   // text above the owner's head
  { key: 'paint',    img: 'paint',  g: 8,  cam: { s: [1.02, 1.10], p: [.62, .62] } },
  { key: 'rinse',    img: 'rinse',  g: 10, cam: { s: [1.00, 1.06], p: [.55, .65] }, capY: 205, capSize: 60 },
  { key: 'vet',      img: 'vet',    g: 11, cam: { s: [1.02, 1.08], p: [.40, .50] } },
  { key: 'question', img: 'swim',   g: 13, cam: { s: [1.02, 1.10], p: [.52, .60] } },
  { key: 'follow',   img: 'follow', g: 15, cam: { s: [1.02, 1.08], p: [.60, .40] }, capY: 452, capSize: 60 },   // text between the lighthouse and the dog's head
  { key: 'logo', img: null, logo: true },
];
SC.forEach((s, i) => { s.k = i; s.t0 = s.logo ? LOGO_T : (i === 0 ? 0 : cutAt(s.g)); });
SC.forEach((s, i) => { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : T_END; });
const SCN = Object.fromEntries(SC.map(s => [s.key, s]));
function sceneAt(t) { let k = 0; for (let i = 0; i < SC.length; i++) if (t >= SC[i].t0) k = i; return k; }
function camera(sc, t) {
  if (typeof window !== 'undefined' && window.__camT != null) t = window.__camT;
  const u = clamp((t - sc.t0) / Math.max(0.5, sc.t1 - sc.t0), 0, 1.05), e = 0.4 * u + 0.6 * eIO(clamp(u));
  const s = lerp(sc.cam.s[0], sc.cam.s[1], e), [px, py] = sc.cam.p;
  let fx = px + (0.5 - px) / s, fy = py + (0.5 - py) / s;
  fx = clamp(fx, 0.5 / s, 1 - 0.5 / s); fy = clamp(fy, 0.5 / s, 1 - 0.5 / s);
  return { s, fx, fy, rot: 0, e };
}
function camPoint(sc, t, ix, iy) { const c = camera(sc, t); return [W / 2 + (ix - c.fx) * W * c.s, H / 2 + (iy - c.fy) * H * c.s]; }

// ---- captions: black letters with gold edge, key words solid gold (glow / full effect) ----
const SIZE0 = 74, MAXW = 980, CAPY = 250, BIG = 1.5;   // coloured words (red / green / gold) are 1.5x bigger
// FULL effect (sheen + one sparkle with gold sparks + glow): green words always, plus these very important gold words
const FULL = { 0: ['KILL'] };   // + the green words CHECK, OUT, RINSE, VET, SAFE = 6 full effects
const isFull = (g, wd) => wd.k === 4 || ((wd.k === 1 || wd.k === 3) && (FULL[g] || []).includes(wd.t.replace(/[.,:;?!]/g, '')));
const capCache = {};
function capLayout(ctx, g) {
  // 1) base size from ordinary-size words only (so ordinary words never shrink because of the bigger coloured ones)
  // 2) coloured words are BIG x bigger; if a line would leave the screen, their factor is reduced just enough (max line 1040 px)
  if (capCache[g]) return capCache[g];
  const sc = SC.find(s => !s.logo && s.g <= g && (SC[s.k + 1].logo || SC[s.k + 1].g > g));
  const forced = 1 + GRP[g].words.filter(w => w.br).length;
  const wrap = (size, big, maxw) => {
    ctx.font = `900 ${size}px ${FONT}`; try { ctx.letterSpacing = '1px'; } catch (e) { }
    const sp = ctx.measureText(' ').width * 1.05, lines = []; let cur = [], w = 0;
    for (const wd of GRP[g].words) { ctx.font = `900 ${wd.k ? size * big : size}px ${FONT}`; const ww = ctx.measureText(wd.t).width; ctx.font = `900 ${size}px ${FONT}`;
      if (cur.length && (wd.br || w + sp + ww > maxw)) { lines.push({ ws: cur, w }); cur = []; w = 0; }
      if (cur.length) w += sp; cur.push({ wd, x: w, ww }); w += ww; }
    if (cur.length) lines.push({ ws: cur, w });
    return lines;
  };
  let size = (sc && sc.capSize) || SIZE0, best = null;
  for (; size >= 60; size -= 2) { const ls = wrap(size, 1, MAXW); if (!best && ls.length <= 3) best = size; if (ls.length === forced) { best = size; break; } }
  size = best;
  // coloured words are 1.5x; instead of shrinking them, a line that would leave the screen wraps onto an extra line
  let big = BIG, lines = wrap(size, big, 1040);
  while (big > 1.2 && Math.max(...lines.map(l => l.w)) > 1040) { big -= 0.05; lines = wrap(size, big, 1040); }   // only when a single word is wider than the screen
  const y0 = sc && sc.capY ? sc.capY : CAPY;
  let y = y0; for (const l of lines) { const hasBig = l.ws.some(o => o.wd.k); const fsz = hasBig ? size * big : size; l.top = y; l.base = y + fsz * 0.86; y += fsz * (hasBig ? 1.02 : 1.14); }
  return (capCache[g] = { size, big, lines, y0, bottom: y });
}
function capTimes(g) {
  const tIn = rv(GRP[g].s) - (g === 0 ? 0.12 : 0.03);
  const tOut = g + 1 < GRP.length ? rv(GRP[g + 1].s) - 0.02 : LOGO_T + 0.05;
  return { tIn, tOut };
}
function wordReveal(g, wd) { return rv(wd.s) - (g === 0 ? 0.12 : 0); }
function wordAnim(g, wd, t) {
  const r = wordReveal(g, wd), u = (t - r) / 0.16;
  return { a: eOut(clamp(u * 1.35)), dy: (1 - eOut(clamp(u))) * 22, k: wd.k ? 1 + 0.08 * (1 - eOut(clamp((t - r) / 0.34))) * (t >= r ? 1 : 0) : 1, r };
}
// ---- shadow/glow sprites: a blurred shadow is rendered ONCE into an offscreen canvas and then drawn as an image.
// Same look as drawing the shadow live, but no blur has to be computed while the video plays (no stutter when effects appear).
const SPR = {};
function shadowSprite(key, w, h, blur, color, path, offY = 0) {
  if (SPR[key]) return SPR[key];
  const pad = Math.ceil(blur * 2) + 6 + Math.abs(offY), c = document.createElement('canvas'); c.width = Math.ceil(w + 2 * pad); c.height = Math.ceil(h + 2 * pad);
  const x = c.getContext('2d'); x.shadowColor = color; x.shadowBlur = blur; x.shadowOffsetX = 20000; x.shadowOffsetY = offY;
  x.translate(pad - 20000, pad); path(x); x.fillStyle = '#000'; x.fill();
  return (SPR[key] = { c, pad });
}
function textGlowSprite(txt, fs, rgb, blur) {
  const key = 'T|' + txt + '|' + fs + '|' + rgb + '|' + blur; if (SPR[key]) return SPR[key];
  const m = document.createElement('canvas').getContext('2d'); m.font = `900 ${fs}px ${FONT}`; try { m.letterSpacing = '1px'; } catch (e) { }
  const w = Math.ceil(m.measureText(txt).width) + 4, pad = Math.ceil(blur * 2) + 8, c = document.createElement('canvas'); c.width = w + 2 * pad; c.height = Math.ceil(fs * 1.25) + 2 * pad;
  const x = c.getContext('2d'); x.font = `900 ${fs}px ${FONT}`; try { x.letterSpacing = '1px'; } catch (e) { }
  x.shadowColor = `rgba(${rgb},1)`; x.shadowBlur = blur; x.shadowOffsetX = 20000; x.fillStyle = '#000'; x.fillText(txt, pad - 20000, pad + fs * 0.95);
  return (SPR[key] = { c, pad, base: pad + fs * 0.95 });
}
function drawCaption(ctx, g, t) {
  const { tIn, tOut } = capTimes(g); if (t < tIn - 0.05 || t > tOut + 0.01) return;
  const aout = 1 - seg(t, tOut - 0.07, tOut); if (aout <= 0) return;
  const L = capLayout(ctx, g), size = L.size, fx = [];
  ctx.save(); ctx.font = `900 ${size}px ${FONT}`; try { ctx.letterSpacing = '1px'; } catch (e) { } ctx.lineJoin = 'round'; ctx.textAlign = 'left';
  L.lines.forEach((ln, li) => {
    const base = ln.base, left = 540 - ln.w / 2;
    for (const o of ln.ws) {
      const wd = o.wd, m = wordAnim(g, wd, t); if (m.a <= 0) continue;
      const x = left + o.x, fs = wd.k ? size * L.big : size, gg = gold(base - fs * 0.82, base + fs * 0.12);
      ctx.font = `900 ${fs}px ${FONT}`;
      ctx.save(); ctx.globalAlpha = m.a * aout; ctx.translate(0, m.dy);
      if (wd.k) {   // RED (3) warning / GREEN (4) good / GOLD (1): coloured fill, black edge, breathing glow
        ctx.translate(x + o.ww / 2, base - fs * 0.36); ctx.scale(m.k, m.k); ctx.translate(-(x + o.ww / 2), -(base - fs * 0.36));
        let fill = gg, glow = '255,205,70';
        if (wd.k === 3) { fill = ctx.createLinearGradient(0, base - fs * 0.82, 0, base + fs * 0.12); fill.addColorStop(0, '#FF7A6E'); fill.addColorStop(0.4, '#F0281E'); fill.addColorStop(0.8, '#B5110E'); fill.addColorStop(1, '#D21A14'); glow = '255,40,30'; }
        if (wd.k === 4) { fill = ctx.createLinearGradient(0, base - fs * 0.82, 0, base + fs * 0.12); fill.addColorStop(0, '#9DFFB8'); fill.addColorStop(0.4, '#2FD46A'); fill.addColorStop(0.8, '#0E8F3E'); fill.addColorStop(1, '#1FB454'); glow = '40,220,110'; }
        const pulse = 0.5 + 0.5 * Math.sin((t - m.r) * 2.6 - 1.57);
        for (const [bl, al] of [[34, 0.28 + 0.2 * pulse], [12, 0.42 + 0.2 * pulse]]) { const sp = textGlowSprite(wd.t, fs, glow, bl); ctx.save(); ctx.globalAlpha *= al; ctx.drawImage(sp.c, x - sp.pad, base - sp.base); ctx.restore(); }
        ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.strokeText(wd.t, x, base); ctx.fillStyle = fill; ctx.fillText(wd.t, x, base);
        if (isFull(g, wd)) {   // full effect: sheen + one sparkle at the end of the run
          const ph = ((t - m.r) * 0.62) % 1.25 - 0.12, sx = x - o.ww * 0.3 + ph * o.ww * 1.6;
          const sg = ctx.createLinearGradient(sx - 70, base - fs, sx + 70, base + 10); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, wd.k === 4 ? 'rgba(240,255,245,0.85)' : 'rgba(255,252,236,0.85)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = sg; ctx.fillText(wd.t, x, base); ctx.globalCompositeOperation = 'source-over';
          { const all = GRP[g].words, j = all.indexOf(wd); if (!(all[j + 1] && isFull(g, all[j + 1]) && all[j + 1].k === wd.k)) fx.push([x, o.ww, base, wd.s]); }
        }
      } else {
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3; ctx.lineWidth = 9; ctx.strokeStyle = gg; ctx.strokeText(wd.t, x, base); ctx.restore();
        ctx.fillStyle = INK; ctx.fillText(wd.t, x, base);
      }
      ctx.restore();
    }
  });
  ctx.restore();
  for (const [x, ww, base, s0] of fx) { const st = t - s0; if (st > 0 && st < 0.6) { const e = st / 0.6; sparkle(ctx, x + ww * 0.86, base - size * 0.78, 46 * Math.sin(e * Math.PI), Math.sin(e * Math.PI) * aout, e * 1.4); } sparks(ctx, x + ww / 2, base - size * 0.4, s0, t, 10, Math.round(s0 * 13), 170, 0.6); }
}
function wordStates(t) {
  const out = [];
  GRP.forEach((G, g) => { const { tIn, tOut } = capTimes(g); G.words.forEach(wd => {
    const vis = !(t < tIn - 0.05 || t > tOut + 0.01); const a = vis ? wordAnim(g, wd, t).a * (1 - seg(t, tOut - 0.07, tOut)) : 0;
    out.push({ i: wd.i, t: wd.t, s: wd.s, e: wd.e, a }); }); });
  return out;
}

// ---- shared graphics ----
function blackCard(ctx, x, y, w, h, r = 40) {
  { const sp = shadowSprite(`card|${w}|${h}|${r}`, w, h, 40, 'rgba(0,0,0,0.6)', c => rr(c, 0, 0, w, h, r), 12); ctx.drawImage(sp.c, x - sp.pad, y - sp.pad); }
  rr(ctx, x, y, w, h, r); ctx.fillStyle = 'rgba(12,9,5,0.94)'; ctx.fill();
  rr(ctx, x, y, w, h, r); ctx.lineWidth = 5; ctx.strokeStyle = gold(y, y + h); ctx.stroke();
  rr(ctx, x + 12, y + 12, w - 24, h - 24, Math.max(6, r - 10)); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(250,200,58,0.3)'; ctx.stroke();
}
function edgeText(ctx, txt, x, y, size, lw = 7) { ctx.font = `900 ${size}px ${FONT}`; try { ctx.letterSpacing = '1px'; } catch (e) { } ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = gold(y - size * 0.8, y); ctx.strokeText(txt, x, y); ctx.fillStyle = INK; ctx.fillText(txt, x, y); }
function goldText(ctx, txt, x, y, size, glow = 0.45) { ctx.font = `900 ${size}px ${FONT}`; ctx.save(); ctx.shadowColor = `rgba(255,205,70,${glow})`; ctx.shadowBlur = 16; ctx.fillStyle = gold(y - size * 0.8, y + 4); ctx.fillText(txt, x, y); ctx.restore(); }
function thumbRing(ctx, key, cx, cy, r, lw = 7) { const im = IMG[key]; ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); if (im) ctx.drawImage(im, cx - r, cy - r, 2 * r, 2 * r); ctx.restore(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.lineWidth = lw; ctx.strokeStyle = gold(cy - r, cy + r); ctx.stroke(); }
function shieldPath(ctx, s) { ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.55, -s * 0.78, s * 0.85, -s * 0.8, s * 0.85, -s * 0.8); ctx.lineTo(s * 0.85, -s * 0.05); ctx.bezierCurveTo(s * 0.85, s * 0.55, s * 0.4, s * 0.85, 0, s); ctx.bezierCurveTo(-s * 0.4, s * 0.85, -s * 0.85, s * 0.55, -s * 0.85, -s * 0.05); ctx.lineTo(-s * 0.85, -s * 0.8); ctx.bezierCurveTo(-s * 0.85, -s * 0.8, -s * 0.55, -s * 0.78, 0, -s); ctx.closePath(); }
function switchUI(ctx, sx, cy, p, glowK = 0) {   // p: 1 = on, 0 = off
  const sw = 190, sh = 88, sy = cy - sh / 2;
  rr(ctx, sx, sy, sw, sh, 44); ctx.fillStyle = 'rgba(40,32,22,1)'; ctx.fill();
  if (p > 0.001) { ctx.save(); ctx.globalAlpha *= clamp(p); rr(ctx, sx, sy, sw, sh, 44); ctx.fillStyle = gold(sy, sy + sh); ctx.fill(); ctx.restore(); }
  rr(ctx, sx, sy, sw, sh, 44); ctx.lineWidth = 4; ctx.strokeStyle = gold(sy, sy + sh); ctx.stroke();
  const kx = sx + 44 + (sw - 88) * clamp(p);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(kx, cy, 34, 0, TAU);
  const kg = ctx.createRadialGradient(kx - 10, cy - 12, 4, kx, cy, 36); kg.addColorStop(0, '#FFF6D0'); kg.addColorStop(0.5, '#F1C75B'); kg.addColorStop(1, '#8E5B1F'); ctx.fillStyle = kg; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(kx, cy, 34, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(11,8,5,${0.4 + 0.6 * clamp(p)})`; ctx.stroke();
  if (glowK > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, kx, cy, 90, 0.7 * glowK); ctx.restore(); }
  return kx;
}
function cardIn(t, t0) { return eOut(clamp((t - t0) / 0.25)); }

// ---- per-scene animations (luxury black & gold, one per sentence) ----
const FX = {};
function teardropPath(ctx, s) {   // tip up, round bottom
  ctx.beginPath(); ctx.moveTo(0, -s * 1.35); ctx.bezierCurveTo(s * 0.3, -s * 0.8, s, -s * 0.3, s, s * 0.15);
  ctx.arc(0, s * 0.15, s, 0, Math.PI); ctx.bezierCurveTo(-s, -s * 0.3, -s * 0.3, -s * 0.8, 0, -s * 1.35); ctx.closePath();
}
function heartPath(ctx, s) {
  ctx.beginPath(); ctx.moveTo(0, s * 0.92);
  ctx.bezierCurveTo(-s * 0.18, s * 0.74, -s * 1.12, s * 0.16, -s * 1.02, -s * 0.36);
  ctx.bezierCurveTo(-s * 0.93, -s * 0.88, -s * 0.24, -s * 1.02, 0, -s * 0.5);
  ctx.bezierCurveTo(s * 0.24, -s * 1.02, s * 0.93, -s * 0.88, s * 1.02, -s * 0.36);
  ctx.bezierCurveTo(s * 1.12, s * 0.16, s * 0.18, s * 0.74, 0, s * 0.92); ctx.closePath();
}
// solid gold icon with a black edge and a breathing glow (like the gold key words)
function goldIcon(ctx, path, x, y, s, a, k = 1, glow = 1, red = false) {   // red: only for the hook heart (agreed exception)
  if (a <= 0 || k <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  { const sp = shadowSprite(`icon|${path.name}|${s}|${red}`, 2.4 * s, 2.4 * s, 30, red ? 'rgba(255,40,30,0.65)' : 'rgba(255,205,70,0.65)', c => { c.translate(1.2 * s, 1.2 * s); path(c, s); }); ctx.save(); ctx.globalAlpha *= glow; ctx.drawImage(sp.c, -1.2 * s - sp.pad, -1.2 * s - sp.pad); ctx.restore(); }
  let fill = gold(-s, s); if (red) { fill = ctx.createLinearGradient(0, -s, 0, s); fill.addColorStop(0, '#FF7A6E'); fill.addColorStop(0.4, '#F0281E'); fill.addColorStop(0.8, '#B5110E'); fill.addColorStop(1, '#D21A14'); }
  path(ctx, s); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(5, s * 0.13); ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = fill; ctx.fill();
  ctx.save(); path(ctx, s); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,250,225,0.35)';
  ctx.beginPath(); ctx.ellipse(-s * 0.35, -s * 0.35, s * 0.18, s * 0.34, -0.5, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
}
function ringBadge(ctx, x, y, r, a, k = 1) {   // black disc, gold ring
  if (a <= 0 || k <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 26; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = 'rgba(12,9,5,0.92)'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = gold(-r, r); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r - 11, 0, TAU); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(250,200,58,0.3)'; ctx.stroke();
  ctx.restore();
}
function popRings(ctx, x, y, t0, t, r0 = 60, a = 1, grow = 150) {   // gold rings that expand once
  ctx.save(); for (let i = 0; i < 3; i++) { const u = (t - t0 - i * 0.12) / 0.8; if (u < 0 || u > 1) continue;
    ctx.strokeStyle = `rgba(255,220,120,${(1 - u) * 0.85 * a})`; ctx.lineWidth = 6 * (1 - u) + 1.5; ctx.beginPath(); ctx.arc(x, y, r0 + grow * eOut(u), 0, TAU); ctx.stroke(); }
  ctx.restore();
}
function burst(ctx, x, y, t0, t, R = 200, k = 0.55) {   // short warm glow
  const u = (t - t0) / 0.6; if (u < 0 || u > 1) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, R * (0.6 + 0.6 * u), k * Math.sin(u * Math.PI)); ctx.restore();
}
function blink3(t, t0) { const bt = t - t0; return bt > 0.25 && bt < 0.95 ? (Math.sin((bt - 0.25) / 0.7 * 3 * TAU) > -0.2 ? 1 : 0.3) : 1; }
// open crosshair that searches and locks on an image point at a given word
function lockAt(ctx, t, sc, ix, iy, lockT, r = 92, from = [760, 1380], aMul = 1, T0 = sc.t0, T1 = sc.t1) {   /* T0/T1: when this crosshair starts / ends (default: the scene) */
  const [x, y] = camPoint(sc, t, ix, iy), u = clamp((t - T0) / Math.max(0.25, lockT - T0)), fo = 1 - seg(t, T1 - 0.2, T1);
  const cx = lerp(from[0], x, eIO(u)) + Math.sin(t * 6.5) * 50 * (1 - u), cy = lerp(from[1], y, eIO(u)) + Math.cos(t * 5.2) * 45 * (1 - u);
  const bt = t - lockT; let blink = 1; if (bt > 0 && bt < 0.6) blink = Math.sin(bt / 0.6 * 3 * TAU) > -0.2 ? 1 : 0.25;
  crosshair(ctx, cx, cy, r, eOut(clamp((t - lockT + 0.06) / 0.2)), t, eOut(clamp((t - T0) / 0.2)) * fo * blink * aMul, false, true);   // ROUND crosshair: circles, centre dot and inner ring, no square corner brackets
  if (bt > 0) popRings(ctx, x, y, lockT, t, r * 0.9, 0.7 * fo * aMul, 90);
  return [x, y];
}
// ===== blue-green algae video (chocolate Labrador, Newfoundland): crosshair on the algae, clock, gold lenses with algae that blink 3x,
// thermometer (red mercury: agreed exception), still-water waves, eye, antidote vial with a slash, numbered warning badges, vet button =====
const scFo = (sc, t, d = 0.2) => 1 - seg(t, sc.t1 - d, sc.t1);
function strokeGold(ctx, path, lw, y0, y1, a = 1) {   // black edge + gold line, like the gold letters
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(); ctx.lineWidth = lw + 7; ctx.strokeStyle = INK; ctx.stroke(); path(); ctx.lineWidth = lw; ctx.strokeStyle = gold(y0, y1); ctx.stroke(); ctx.restore();
}
function iconBadge(ctx, icon, x, y, r, appear, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + r * 0.04); ctx.scale(k, k); icon(ctx, r * 0.62); ctx.restore();
}
function fillIcon(ctx, path, s, lw = 0.11) { path(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, s * lw); ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = gold(-s, s); ctx.fill(); }
// gold drop (water), optional check mark drawn inside (ck 0..1)
function dropIcon(ctx, s, ck = 0) {
  ctx.save(); ctx.translate(0, s * 0.12);
  fillIcon(ctx, () => teardropPath(ctx, s * 0.62), s);
  ctx.fillStyle = 'rgba(255,250,225,0.45)'; ctx.beginPath(); ctx.ellipse(-s * 0.26, -s * 0.05, s * 0.09, s * 0.22, 0.3, 0, TAU); ctx.fill();
  if (ck > 0) { const P = [[-s * 0.3, s * 0.12], [-s * 0.06, s * 0.36], [s * 0.34, -s * 0.12]]; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.13; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(...P[0]); if (ck < 0.4) { const k = ck / 0.4; ctx.lineTo(lerp(P[0][0], P[1][0], k), lerp(P[0][1], P[1][1], k)); } else { const k = (ck - 0.4) / 0.6; ctx.lineTo(...P[1]); ctx.lineTo(lerp(P[1][0], P[2][0], k), lerp(P[1][1], P[2][1], k)); } ctx.stroke(); }
  ctx.restore();
}
// gold paw print
function pawIcon(ctx, s) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(0, s * 0.36, s * 0.5, s * 0.4, 0, 0, TAU); }, s);
  for (const [x, y, r] of [[-0.62, -0.18, 0.2], [-0.24, -0.6, 0.22], [0.24, -0.6, 0.22], [0.62, -0.18, 0.2]]) fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(x * s, y * s, r * s, r * s * 1.25, x * 0.5, 0, TAU); }, s);
}
// gold eye; lid 0 = open, 1 = closed
function eyeIcon(ctx, s, lid = 0) {
  const h = s * 0.55 * (1 - 0.92 * clamp(lid));
  const path = () => { ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -h * 1.9, s, 0); ctx.quadraticCurveTo(0, h * 1.9, -s, 0); ctx.closePath(); };
  fillIcon(ctx, path, s, 0.1);
  ctx.save(); path(); ctx.clip(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, s * 0.36, 0, TAU); ctx.fill();
  ctx.fillStyle = gold(-s * 0.2, s * 0.2); ctx.beginPath(); ctx.arc(0, 0, s * 0.16, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,225,0.9)'; ctx.beginPath(); ctx.arc(s * 0.12, -s * 0.12, s * 0.07, 0, TAU); ctx.fill(); ctx.restore();
}
// gold antidote vial: cap, neck, rounded bottle with a black cross
function vialIcon(ctx, s) {
  fillIcon(ctx, () => { rr(ctx, -s * 0.24, -s * 0.98, s * 0.48, s * 0.26, s * 0.06); }, s);
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-s * 0.16, -s * 0.72); ctx.lineTo(s * 0.16, -s * 0.72); ctx.lineTo(s * 0.16, -s * 0.5); ctx.quadraticCurveTo(s * 0.58, -s * 0.42, s * 0.58, -s * 0.02);
    ctx.lineTo(s * 0.58, s * 0.78); ctx.quadraticCurveTo(s * 0.58, s * 0.96, s * 0.4, s * 0.96); ctx.lineTo(-s * 0.4, s * 0.96); ctx.quadraticCurveTo(-s * 0.58, s * 0.96, -s * 0.58, s * 0.78);
    ctx.lineTo(-s * 0.58, -s * 0.02); ctx.quadraticCurveTo(-s * 0.58, -s * 0.42, -s * 0.16, -s * 0.5); ctx.closePath(); }, s);
  ctx.fillStyle = INK; const c = s * 0.26, w = s * 0.09; ctx.fillRect(-w, s * 0.3 - c, 2 * w, 2 * c); ctx.fillRect(-c, s * 0.3 - w, 2 * c, 2 * w);
  ctx.fillStyle = 'rgba(255,250,225,0.45)'; ctx.beginPath(); ctx.ellipse(-s * 0.36, s * 0.2, s * 0.07, s * 0.3, 0, 0, TAU); ctx.fill();
}
// gold "!" for the warning signs
function bangIcon(ctx, s) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.85); ctx.lineTo(s * 0.2, -s * 0.85); ctx.lineTo(s * 0.12, s * 0.3); ctx.lineTo(-s * 0.12, s * 0.3); ctx.closePath(); }, s);
  fillIcon(ctx, () => { ctx.beginPath(); ctx.arc(0, s * 0.66, s * 0.19, 0, TAU); }, s);
}
// one gold diagonal slash with a black edge that draws itself (p 0..1)
function slash(ctx, x, y, r, p, a = 1) {
  if (p <= 0 || a <= 0) return; const e = eOut(clamp(p)), x0 = x - r * 0.62, y0 = y + r * 0.62, x1 = lerp(x0, x + r * 0.62, e), y1 = lerp(y0, y - r * 0.62, e);
  strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); }, r * 0.12, y - r, y + r, a);
}
// numbered badge: dim number until its word, then the icon pops in; small gold number tab on top
// gold dog head in profile (facing right), black edge; open = mouth open; spiral = dizzy spiral instead of the eye
function dogHead(ctx, s, open = false, spiral = 0) {
  const P = (x, y) => [x * s, y * s];
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(...P(-0.62, 0.55)); ctx.lineTo(...P(-0.62, -0.2));
    ctx.quadraticCurveTo(...P(-0.6, -0.74), ...P(-0.1, -0.72)); ctx.quadraticCurveTo(...P(0.12, -0.7), ...P(0.22, -0.46));
    ctx.lineTo(...P(0.62, -0.37)); ctx.quadraticCurveTo(...P(0.82, -0.33), ...P(0.77, -0.14));
    if (open) { ctx.lineTo(...P(0.3, -0.06)); ctx.lineTo(...P(0.64, 0.16)); ctx.quadraticCurveTo(...P(0.5, 0.32), ...P(0.18, 0.24)); }
    else { ctx.quadraticCurveTo(...P(0.7, 0.02), ...P(0.45, 0.04)); ctx.quadraticCurveTo(...P(0.3, 0.17), ...P(0.15, 0.17)); }
    ctx.quadraticCurveTo(...P(0.0, 0.22), ...P(-0.05, 0.55)); ctx.closePath(); }, s, 0.09);
  // drooping ear
  ctx.save(); ctx.beginPath(); ctx.moveTo(...P(-0.08, -0.62)); ctx.bezierCurveTo(...P(0.06, -0.4), ...P(0.08, 0.1), ...P(-0.2, 0.14));
  ctx.bezierCurveTo(...P(-0.44, 0.17), ...P(-0.5, -0.2), ...P(-0.4, -0.6)); ctx.quadraticCurveTo(...P(-0.24, -0.7), ...P(-0.08, -0.62)); ctx.closePath(); ctx.fillStyle = '#C98A1C'; ctx.fill(); ctx.lineWidth = Math.max(3, s * 0.06); ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(...P(0.72, -0.27), s * 0.08, 0, TAU); ctx.fill();   // nose
  if (open) { ctx.beginPath(); ctx.moveTo(...P(0.74, -0.12)); ctx.lineTo(...P(0.32, -0.04)); ctx.lineTo(...P(0.6, 0.13)); ctx.closePath(); ctx.fill(); }
  if (!spiral) { ctx.beginPath(); ctx.arc(...P(0.12, -0.44), s * 0.075, 0, TAU); ctx.fill(); }
  else { ctx.save(); ctx.translate(...P(0.12, -0.44)); ctx.rotate(spiral); ctx.lineWidth = Math.max(2.5, s * 0.04); ctx.strokeStyle = INK; ctx.beginPath();
    for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU * 2, rr = s * 0.13 * i / 30; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } ctx.stroke(); ctx.restore(); }
}
function starPath(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); }
// VOMITING: head with open mouth, a gold stream pours out into a puddle
function vomitIcon(ctx, s, t) {
  ctx.save(); ctx.translate(-s * 0.28, -s * 0.2); dogHead(ctx, s * 0.82, true); ctx.restore();
  const p = u => [lerp(s * 0.2, s * 0.58, u) + Math.sin(u * Math.PI) * s * 0.2, lerp(-s * 0.08, s * 0.62, u * u)];
  fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(s * 0.55, s * 0.72, s * 0.36, s * 0.11, 0, 0, TAU); }, s, 0.07);
  strokeGold(ctx, () => { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const [x, y] = p(i / 16); ctx[i ? 'lineTo' : 'moveTo'](x, y); } }, s * 0.13, -s * 0.1, s * 0.7);
  for (let k = 0; k < 3; k++) { const u = (t * 1.4 + k / 3) % 1, [x, y] = p(u); ctx.beginPath(); ctx.arc(x, y, s * 0.075, 0, TAU); ctx.fillStyle = 'rgba(255,245,205,0.85)'; ctx.fill(); }
}
// DROOLING: head with closed mouth, two strands of drool stretch and a drop falls
function droolIcon(ctx, s, t) {
  ctx.save(); ctx.translate(-s * 0.2, -s * 0.22); dogHead(ctx, s * 0.85, false);
  for (const [x0, ph, L] of [[0.3, 0, 0.62], [0.48, 0.45, 0.48]]) { const u = (t * 0.9 + ph) % 1, len = s * L * (0.55 + 0.45 * eIO(clamp(u / 0.7))), x = s * 0.85 * x0, y0 = s * 0.85 * 0.12;
    strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + s * 0.04, y0 + len * 0.5, x, y0 + len); }, s * 0.06, y0, y0 + len);
    const fall = u > 0.7 ? (u - 0.7) / 0.3 : 0, dy = y0 + len + fall * fall * s * 0.5;
    ctx.save(); ctx.globalAlpha *= 1 - fall; ctx.translate(x, dy + s * 0.08); fillIcon(ctx, () => teardropPath(ctx, s * 0.13), s * 0.5, 0.12); ctx.restore(); }
  ctx.restore();
}
// STUMBLING: the head wobbles, dizzy spiral eye, gold stars circle above it
function dizzyIcon(ctx, s, t) {
  ctx.save(); ctx.translate(-s * 0.1, s * 0.12); ctx.rotate(Math.sin(t * 3.2) * 0.14); dogHead(ctx, s * 0.82, false, t * 5); ctx.restore();
  const cx = -s * 0.1, cy = -s * 0.62;
  for (let k = 0; k < 3; k++) { const a = t * 2.6 + k * TAU / 3, x = cx + Math.cos(a) * s * 0.55, y = cy + Math.sin(a) * s * 0.16, sc = 0.75 + 0.25 * Math.sin(a);
    fillIcon(ctx, () => starPath(ctx, x, y, s * 0.17 * sc), s * 0.6, 0.1); }
}
function tipBadge(ctx, x, y, r, n, on, icon, t, appear, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k); ctx.textAlign = 'center';
  if (t < on) { ctx.font = `900 ${Math.round(r * 0.8)}px ${FONT}`; ctx.fillStyle = 'rgba(250,200,58,0.45)'; ctx.fillText(String(n), 0, r * 0.28); }
  else { const q = eBack(clamp((t - on) / 0.3)); ctx.save(); ctx.translate(0, r * 0.04); ctx.scale(q, q); icon(ctx, r * 0.6); ctx.restore();
    ctx.beginPath(); ctx.arc(0, -r, r * 0.26, 0, TAU); ctx.fillStyle = gold(-r * 1.26, -r * 0.74); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.font = `900 ${Math.round(r * 0.3)}px ${FONT}`; ctx.fillStyle = INK; ctx.fillText(String(n), 0, -r + r * 0.11); }
  ctx.restore();
  if (t > on && t < on + 0.8) { popRings(ctx, x, y, on, t, r, a, 60); sparks(ctx, x, y, on + 0.05, t, 10, 20 + n, 130, 0.55); }
}
// gold lens (black disc, gold ring) with gold algae inside: beaded filaments and small colonies; the content blinks 3x from blinkT
function algaeCell(ctx, x, y, cr, het = false) {   // one shaded gold cell (sphere with a highlight); het = bigger heterocyst with a light core
  ctx.beginPath(); ctx.arc(x, y, cr + 2, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  const g = ctx.createRadialGradient(x - cr * 0.35, y - cr * 0.4, cr * 0.1, x, y, cr);
  g.addColorStop(0, '#FFF3C4'); g.addColorStop(0.35, '#FFEB9C'); g.addColorStop(0.7, '#FAC83A'); g.addColorStop(1, '#A8680F');
  ctx.beginPath(); ctx.arc(x, y, cr, 0, TAU); ctx.fillStyle = g; ctx.fill();
  if (het) { ctx.beginPath(); ctx.arc(x, y, cr * 0.45, 0, TAU); ctx.fillStyle = 'rgba(255,248,215,0.85)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(168,104,15,0.9)'; ctx.stroke(); }
}
function algaeChain(ctx, f, cr, hetAt = -1) {   // touching cells along the curve f(u) -> [x, y], like a string of pearls
  const P = []; for (let i = 0; i <= 200; i++) P.push(f(i / 200));
  const cells = []; let acc = 0, need = 0;
  for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); acc += d;
    if (acc >= need) { cells.push(P[i]); need = acc + cr * 1.72; } }
  cells.forEach((c, i) => algaeCell(ctx, c[0], c[1], i === hetAt ? cr * 1.3 : cr * (0.92 + 0.08 * Math.sin(i * 2.1)), i === hetAt));
}
// microscope view of blue-green algae in a black-gold lens: beaded filaments (one wavy, one coiled) and a colony of tiny cells in gold slime
function algaeLens(ctx, x, y, r, appear, blinkT, t, a = 1, seed = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a * blink3(t, blinkT); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, r - 14, 0, TAU); ctx.clip();
  ctx.rotate(Math.sin(t * 0.6 + seed) * 0.06);
  const ph = hash(seed * 7) * TAU, w = Math.sin(t * 1.1 + seed) * 0.05;
  // colony: tiny cells inside a soft gold gel
  const cx = 0.36 * r, cy = 0.34 * r, gr = 0.3 * r;
  const gel = ctx.createRadialGradient(cx, cy, 0, cx, cy, gr * 1.25); gel.addColorStop(0, 'rgba(250,200,58,0.28)'); gel.addColorStop(1, 'rgba(250,200,58,0)');
  ctx.fillStyle = gel; ctx.beginPath(); ctx.arc(cx, cy, gr * 1.25, 0, TAU); ctx.fill();
  for (let i = 0; i < 34; i++) { const an = i * 2.39996 + seed, rr = gr * Math.sqrt((i + 0.5) / 34) * 0.95;
    algaeCell(ctx, cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, r * 0.04); }
  // wavy filament across the top
  algaeChain(ctx, u => [(-0.95 + 1.75 * u) * r, -0.36 * r + Math.sin(u * TAU * 1.05 + ph + w * 6) * 0.17 * r], r * 0.075, 6);
  // coiled filament bottom-left
  algaeChain(ctx, u => { const an = u * TAU * 1.35 + 0.6 + w * 3, rr = (0.1 + 0.2 * u) * r; return [-0.34 * r + Math.cos(an) * rr, 0.34 * r + Math.sin(an) * rr]; }, r * 0.065, 8);
  ctx.restore();
}
// thermometer badge: gold tube and ticks, black inside, RED mercury (agreed exception) rising to p
function thermoBadge(ctx, x, y, r, p, appear, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  const tw = r * 0.2, top = -r * 0.62, bot = r * 0.32, br = r * 0.2, by = r * 0.48;
  const tube = () => { ctx.beginPath(); ctx.moveTo(-tw / 2, bot); ctx.lineTo(-tw / 2, top); ctx.arc(0, top, tw / 2, Math.PI, 0); ctx.lineTo(tw / 2, bot); ctx.arc(0, by, br, -Math.PI / 2 + 0.6, Math.PI * 1.5 - 0.6); ctx.closePath(); };
  tube(); ctx.fillStyle = 'rgba(12,9,5,1)'; ctx.fill();
  const red = ctx.createLinearGradient(0, top, 0, by + br); red.addColorStop(0, '#FF7A6E'); red.addColorStop(0.5, '#F0281E'); red.addColorStop(1, '#B5110E');
  ctx.fillStyle = red; ctx.beginPath(); ctx.arc(0, by, br * 0.7, 0, TAU); ctx.fill();
  const lv = lerp(bot, top + tw * 0.2, clamp(p)); ctx.fillRect(-tw * 0.28, lv, tw * 0.56, by - lv);
  tube(); ctx.lineWidth = 5; ctx.strokeStyle = gold(top, by + br); ctx.stroke();
  for (let i = 0; i <= 5; i++) { const ty = lerp(bot - 6, top + 8, i / 5); ctx.lineWidth = i % 5 === 0 ? 4 : 2.5; ctx.strokeStyle = 'rgba(250,200,58,0.85)'; ctx.beginPath(); ctx.moveTo(tw * 0.75, ty); ctx.lineTo(tw * (i % 5 === 0 ? 1.9 : 1.4), ty); ctx.stroke(); }
  ctx.restore();
}
// still-water badge: three gold waves that calm down to flat lines (calm 0..1)
function waveBadge(ctx, x, y, r, calm, appear, t, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  const A = r * 0.13 * (1 - eIO(clamp(calm)));
  for (let i = 0; i < 3; i++) { const yy = (i - 1) * r * 0.32;
    strokeGold(ctx, () => { ctx.beginPath(); for (let j = 0; j <= 24; j++) { const u = j / 24, xx = (-0.58 + 1.16 * u) * r; ctx[j ? 'lineTo' : 'moveTo'](xx, yy + Math.sin(u * TAU * 1.5 + t * 3 + i) * A); } }, r * 0.08, yy - r * 0.2, yy + r * 0.2); }
  ctx.restore();
}

// ---- hook: the crosshair searches from frame 0 and locks on the green algae in front of the dog on "KILL" (blinks 3x);
// a gold clock with 12 / 3 / 6 / 9 on "HOURS"; the hand slowly moves from 12 to 3 and the 3 lights up (stays until the scene ends)
FX.hook = (ctx, t, sc) => {
  const kT = rv(ws(0, 'KILL')) + 0.04, hT = rv(ws(0, 'HOURS')), fo = scFo(sc, t);
  const [x, y] = lockAt(ctx, t, sc, 0.74, 0.81, kT, 92, [700, 1350], 1, -0.25, hT + 0.15);   /* v9: the crosshair fades out as the clock pops in (user) */
  if (t > kT && t < kT + 0.8) sparks(ctx, x, y, kT, t, 10, 3, 170, 0.55);
  const X = 855, Y = 1170, R = 135, D = 2.0;   /* v8: lowered onto the water right of the dog, so both ears stay visible */
  if (t > hT - 0.05) { const ap = eBack(clamp((t - hT + 0.05) / 0.3)), aT = hT + 0.1 + D;
    ctx.save(); ctx.translate(X, Y); ctx.scale(ap, ap); clockW(ctx, 0, 0, R, 0.25 * eIO(clamp((t - hT - 0.1) / D)), fo, { n: '3', hi: clamp((t - aT + 0.1) / 0.25) }); ctx.restore();
    if (t > aT) sparks(ctx, X + (R - 62), Y, aT, t, 8, 3, 120, 0.5); }
};
// ---- lick: no crosshair (the licking is obvious); a gold lens with algae next to the paw blinks 3x
FX.lick = (ctx, t, sc) => {
  const lT = rv(ws(2, 'LICKS')) + 0.04, fT = rv(ws(2, 'FUR')), fo = scFo(sc, t);
  algaeLens(ctx, 300, 1640, 118, (t - sc.t0 - 0.05) / 0.3, lT, t, fo, 2);
  if (t > fT && t < fT + 0.8) popRings(ctx, 300, 1640, fT, t, 118, fo, 60);
};
// ---- cove: the crosshair locks on the algae swirls on "ALGAE"; a thermometer badge rises on "WARM"; on "STILL" the waves calm down to flat lines
FX.cove = (ctx, t, sc) => {
  const aT = rv(ws(3, 'ALGAE')) + 0.04, wT = rv(ws(3, 'WARM')), sT = rv(ws(3, 'STILL')), fo = scFo(sc, t);
  const [x, y] = lockAt(ctx, t, sc, 0.66, 0.86, aT, 88, [300, 1600], 1, sc.t0);
  if (t > aT) burst(ctx, x, y, aT, t, 200, 0.45);
  thermoBadge(ctx, 175, 1330, 100, lerp(0.15, 0.82, eIO(clamp((t - wT) / 0.7))), (t - wT + 0.1) / 0.3, fo);
  if (t > wT + 0.6 && t < wT + 1.4) popRings(ctx, 175, 1330, wT + 0.6, t, 100, fo, 60);
  waveBadge(ctx, 175, 1580, 100, (t - sT - 0.1) / 0.7, (t - sT + 0.1) / 0.3, t, fo);
};
// ---- look: on "TOXINS" a gold lens over the water shows the algae and blinks 3x (no eye on "LOOKING", removed in v4);
// on "NO ANTIDOTE" the lens turns into a gold antidote vial and one gold slash crosses it
FX.look = (ctx, t, sc) => {
  const tT = rv(ws(4, 'TOXINS')), g6 = rv(GRP[6].s), anT = rv(ws(6, 'ANTIDOTE')), fo = scFo(sc, t);
  const X = 860, Y = 1330, R = 132, la = 1 - seg(t, g6 - 0.1, g6 + 0.15);
  algaeLens(ctx, X, Y, R, (t - tT + 0.05) / 0.3, tT, t, fo * la, 4);
  if (t > tT && t < tT + 0.8) popRings(ctx, X, Y, tT, t, R, fo, 60);
  if (t > g6 - 0.05) { iconBadge(ctx, vialIcon, X, Y, R, (t - g6 + 0.05) / 0.35, fo); slash(ctx, X, Y, R, (t - anT) / 0.35, fo); if (t > anT + 0.3 && t < anT + 1.1) popRings(ctx, X, Y, anT + 0.3, t, R, fo, 60); }
};
// ---- dock: the crosshair locks on the water the owner is looking at on "CHECK"; gold ripples spread from it on "WATER"
FX.dock = (ctx, t, sc) => {
  const cT = rv(ws(7, 'CHECK')) + 0.04, wT = rv(ws(7, 'WATER')), fo = scFo(sc, t);
  const [x, y] = lockAt(ctx, t, sc, 0.82, 0.285, cT, 80, [300, 1400], 1, sc.t0);   // open water ahead of the canoe, clear of the owner
  if (t > wT) ripples(ctx, x, y + 20, wT, t, fo, 0.8, 0.32);
};
// ---- paint: the crosshair hops scum -> foam -> paint, one lock per word; on "KEEP...OUT" a paw badge gets one gold slash
FX.paint = (ctx, t, sc) => {
  const sT = rv(ws(8, 'SCUM')), fT = rv(ws(8, 'FOAM')), pT = rv(ws(8, 'PAINT')), g9 = rv(GRP[9].s), oT = rv(ws(9, 'OUT')), fo = scFo(sc, t);
  const P = [[0.60, 0.44], [0.66, 0.78], [0.88, 0.60]], T = [sT, fT, pT];
  let i = 0; for (let j = 0; j < 3; j++) if (t > T[j] - 0.25) i = j;
  const ca = 1 - seg(t, g9 - 0.1, g9 + 0.15);
  if (ca > 0) {
    const prev = i === 0 ? [0.40, 0.70] : P[i - 1], u = eIO(clamp((t - (T[i] - 0.25)) / 0.25));
    const [ax, ay] = camPoint(sc, t, ...prev), [bx, by] = camPoint(sc, t, ...P[i]);
    const lock = eOut(clamp((t - T[i]) / 0.15)), bt = t - T[i];
    let blink = 1; if (bt > 0 && bt < 0.6) blink = Math.sin(bt / 0.6 * 3 * TAU) > -0.2 ? 1 : 0.25;
    crosshair(ctx, lerp(ax, bx, u), lerp(ay, by, u), 84, lock * u, t, eOut(clamp((t - sc.t0) / 0.2)) * fo * ca * blink, false, true);
    for (let j = 0; j <= i; j++) if (t > T[j]) { const [px, py] = camPoint(sc, t, ...P[j]); popRings(ctx, px, py, T[j], t, 76, 0.7 * fo * ca, 90); }
  }
  if (t > g9 - 0.1) { const X = 860, Y = 1210, R = 105; iconBadge(ctx, pawIcon, X, Y, R, (t - g9 + 0.1) / 0.3, fo); slash(ctx, X, Y, R, (t - oT) / 0.3, fo); if (t > oT + 0.25 && t < oT + 1) popRings(ctx, X, Y, oT + 0.25, t, R, fo, 60); }
};
// ---- rinse: a sparkle runs down the stream of clean water on "RINSE"; a gold drop badge gets a check on "CLEAN"
FX.rinse = (ctx, t, sc) => {
  const rT = rv(ws(10, 'RINSE')), cT = rv(ws(10, 'CLEAN')), fo = scFo(sc, t), X = 860, Y = 690, R = 100;   // v5: in the sky right of the owner, clear of the text, tap and hose
  iconBadge(ctx, (c, s) => dropIcon(c, s, clamp((t - cT) / 0.4)), X, Y, R, (t - rT + 0.1) / 0.3, fo);
  if (t > cT + 0.35 && t < cT + 1.1) { popRings(ctx, X, Y, cT + 0.35, t, R, fo, 60); sparks(ctx, X, Y, cT + 0.35, t, 10, 11, 130, 0.55); }
  if (t > rT) { const u = ((t - rT) * 0.9) % 1, [sx, sy] = camPoint(sc, t, lerp(0.452, 0.51, u), lerp(0.535, 0.585, u));   /* hose nozzle -> dog's back */ sparkle(ctx, sx, sy, 34, Math.sin(u * Math.PI) * fo, u * 2); }
};
// ---- vet: three numbered badges (dim 1 2 3); a gold dog-head icon pops on VOMITING (stream out of the mouth) / DROOLING (drool drops) / STUMBLING (dizzy, stars);
// on "VET" they give way to the pulsing gold vet button
FX.vet = (ctx, t, sc) => {
  const T = ['VOMITING', 'DROOLING', 'STUMBLING'].map(w => rv(ws(11, w))), g12 = rv(GRP[12].s), vT = rv(ws(12, 'VET')), iT = rv(ws(12, 'IMMEDIATELY')), fo = scFo(sc, t);
  const ba = 1 - seg(t, g12 - 0.1, g12 + 0.15), Y = 1560;
  const IC = [vomitIcon, droolIcon, dizzyIcon];   /* v5: real symptom icons instead of three '!' */
  [575, 745, 915].forEach((x, i) => tipBadge(ctx, x, Y, 82,   /* v7: shifted right, clear of the dog's front paws */ i + 1, T[i], (c, sz) => { c.save(); c.scale(1.15, 1.15); IC[i](c, sz, t); c.restore(); }, t, (t - sc.t0 - 0.05 - i * 0.08) / 0.3, fo * ba));
  if (t > vT - 0.1) { vetButton(ctx, 720, Y, 105, (t - vT + 0.1) / 0.3, clamp((t - iT) / 0.3), t, fo); if (t > vT && t < vT + 0.8) sparks(ctx, 720, Y, vT, t, 12, 17, 160, 0.6); }
};
// ---- question: gold ripples spread around the swimming dog on "SWIMMING"; a comment bubble on "COMMENTS"
FX.question = (ctx, t, sc) => {
  const sT = rv(ws(13, 'SWIMMING')), tq = rv(GRP[14].s), fo = scFo(sc, t);
  if (t > sT) { const [x, y] = camPoint(sc, t, 0.52, 0.66); ripples(ctx, x, y, sT, t, fo * (1 - seg(t, tq, tq + 0.3)), 1.2, 0.3); ripples(ctx, x, y, sT + 0.9, t, fo * (1 - seg(t, tq, tq + 0.3)), 1.2, 0.3); }
  const bk = clamp((t - tq) / 0.35); if (bk > 0) { bubble(ctx, 200, 1280, 280, 160, bk, t, fo);
    const ck = rv(ws(14, 'COMMENTS')); if (t > ck) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, 200, 1280, 200, 0.35 * Math.exp(-(t - ck) * 2.5)); ctx.restore(); } }
};
// ---- follow: gold FOLLOW pill turns into FOLLOWING; a gold shield turns its plus into a check on "SAFE"
FX.follow = (ctx, t, sc) => {
  const tf = rv(ws(15, 'FOLLOW')), ts = rv(ws(15, 'SAFE')), k = clamp((t - tf + 0.05) / 0.3); if (k <= 0) return;
  const x = 215, y = 820, w = 340, h = 100, pressed = clamp((t - tf - 0.35) / 0.2), s = eBack(k) * (1 - 0.06 * Math.sin(pressed * Math.PI));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 30; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = pressed >= 1 ? 'rgba(12,9,5,0.94)' : gold(-h / 2, h / 2); ctx.fill(); ctx.restore();
  rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 5; ctx.strokeStyle = gold(-h / 2, h / 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = `900 42px ${FONT}`; try { ctx.letterSpacing = '2px'; } catch (e) { }
  if (pressed < 1) { ctx.fillStyle = INK; ctx.fillText('FOLLOW', 0, 15); } else { goldText(ctx, 'FOLLOWING', 0, 15, 38); }
  ctx.restore();
  if (pressed > 0 && pressed < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 160, 0.4 * (1 - pressed)); ctx.restore(); }
  plusShield(ctx, 890, 860, 66, clamp((t - ts + 0.3) / 0.35), clamp((t - ts) / 0.3), t, 1);
  if (t > ts + 0.15) sparks(ctx, 890, 860, ts + 0.15, t, 12, 13, 170, 0.6);
};
// ---- logo outro ----
let LOGO_IMG = null;
function drawLogoMark(ctx, cx, cy, r, t) {
  if (LOGO_IMG) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
    const s = (r * 2) / Math.min(LOGO_IMG.width, LOGO_IMG.height);
    ctx.drawImage(LOGO_IMG, cx - LOGO_IMG.width * s / 2, cy - LOGO_IMG.height * s / 2, LOGO_IMG.width * s, LOGO_IMG.height * s);
    ctx.restore(); return;
  }
  // placeholder mark until media/out/logo.png exists: crown + DOG IMPERIUM
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(15,11,6,0.96)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  const cw = r * 0.95, ch = r * 0.5, cyc = -r * 0.42;
  ctx.fillStyle = goldGrad(ctx, 0, cyc - ch / 2, 0, cyc + ch / 2);
  ctx.beginPath(); ctx.moveTo(-cw / 2, cyc + ch / 2); ctx.lineTo(-cw / 2, cyc - ch * 0.15); ctx.lineTo(-cw * 0.25, cyc + ch * 0.12);
  ctx.lineTo(0, cyc - ch / 2); ctx.lineTo(cw * 0.25, cyc + ch * 0.12); ctx.lineTo(cw / 2, cyc - ch * 0.15); ctx.lineTo(cw / 2, cyc + ch / 2); ctx.closePath(); ctx.fill();
  for (const px of [-cw / 2, 0, cw / 2]) { ctx.beginPath(); ctx.arc(px, px === 0 ? cyc - ch / 2 - 10 : cyc - ch * 0.15 - 10, 12, 0, TAU); ctx.fill(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = `900 ${r * 0.5}px ${SERIF}`; try { ctx.letterSpacing = '4px'; } catch (e) { }
  goldFill(ctx, 'DOG', 0, r * 0.28, r * 0.5, t, 0.2);
  ctx.font = `700 ${r * 0.2}px ${SERIF}`; try { ctx.letterSpacing = '9px'; } catch (e) { }
  goldFill(ctx, 'IMPERIUM', 0, r * 0.6, r * 0.2, t, 0.6);
  ctx.restore();
}
function drawLogo(ctx, t) {
  const lt = t - LOGO_T; if (lt < -0.06) return;
  const cx = 540, cy = 860, R = 340;
  const bgA = eOut(seg(lt, -0.06, 0.07));
  ctx.save(); ctx.globalAlpha = bgA;
  const bg = ctx.createRadialGradient(cx, cy, 50, cx, cy, 1300);
  bg.addColorStop(0, '#2A1D0D'); bg.addColorStop(0.45, '#130E07'); bg.addColorStop(1, '#070503');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (lt < 0) return;
  // dust rising
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 60; i++) { const sp = 30 + 70 * hash(i * 3.1); const y = H - ((hash(i * 7.7) * H + lt * sp * 3) % H); const x = hash(i * 1.3) * W + Math.sin(lt + i) * 20;
    glowDot(ctx, x, y, 3 + 9 * hash(i * 5.5), 0.5 * eOut(seg(lt, 0.2, 1.0)) * (0.4 + 0.6 * hash(i))); }
  ctx.restore();
  // one thin gold ring that draws itself exactly on the logo's own gold rim (0.97 of the logo radius) -> only ONE circle
  const LR = R - 36, RR = LR * 0.968, ringP = eIO(seg(lt, 0.10, 1.05));
  if (ringP > 0) {
    ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(241,199,91,0.7)'; ctx.shadowBlur = 16;
    ctx.strokeStyle = goldGrad(ctx, cx - RR, cy - RR, cx + RR, cy + RR); ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx, cy, RR, -Math.PI / 2, -Math.PI / 2 + TAU * ringP); ctx.stroke(); ctx.restore();
    if (ringP < 1) { const an = -Math.PI / 2 + TAU * ringP; glowDot(ctx, cx + Math.cos(an) * RR, cy + Math.sin(an) * RR, 24, 0.9); }
  }
  // logo emerges from the centre at full size (a growing circular reveal), so its rim lands exactly on the drawn ring
  const lp = seg(lt, 0.85, 1.55);
  if (lp > 0) {
    ctx.save(); ctx.globalAlpha = eOut(lp);
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(1, LR * eOut(lp)), 0, TAU); ctx.clip();
    try { ctx.filter = `blur(${(1 - eOut(lp)) * 10 * ((typeof window !== 'undefined' && window.__RES) || 1)}px)`; } catch (e) { }
    drawLogoMark(ctx, cx, cy, LR, t);
    ctx.filter = 'none';
    const sp = seg(lt, 1.55, 2.25);
    if (sp > 0 && sp < 1) { ctx.globalCompositeOperation = 'lighter';
      const sx = cx - R + sp * R * 2.4; const g = ctx.createLinearGradient(sx - 120, cy - R, sx + 120, cy + R);
      g.addColorStop(0, 'rgba(255,244,204,0)'); g.addColorStop(0.5, 'rgba(255,244,204,0.45)'); g.addColorStop(1, 'rgba(255,244,204,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); }
    ctx.restore();
    if (ringP >= 1) { ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = goldGrad(ctx, cx - RR, cy - RR, cx + RR, cy + RR); ctx.globalAlpha = 1 - eOut(clamp((lt - 1.4) / 0.4)); ctx.beginPath(); ctx.arc(cx, cy, RR, 0, TAU); ctx.stroke(); ctx.restore(); }
  }
  // FOLLOW FOR MORE DOG TIPS
  const fp = seg(lt, 1.35, 1.95);
  if (fp > 0) {
    ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = eOut(fp);
    const ls = lerp(22, 7, eOut(fp));
    ctx.font = `700 74px ${SERIF}`; try { ctx.letterSpacing = ls + 'px'; } catch (e) { }
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 20;
    goldFill(ctx, 'FOLLOW FOR MORE', cx, 1330, 74, t, 0.1);
    goldFill(ctx, 'DOG TIPS', cx, 1430, 74, t, 0.5);
    ctx.restore();
  }
}


// ---- frame composition ----
function fadeSc(sc, t) { return (sc.k === 0 ? 1 : eOut(seg(t, sc.t0, sc.t0 + 0.12))) * (1 - seg(t, sc.t1 - 0.08, sc.t1 + 0.02)); }
function transitionState(t) {
  const k = sceneAt(t);
  for (const b of [k, k + 1]) { if (b <= 0 || b >= SC.length || SC[b].logo) continue; const bt = SC[b].t0;
    if (t >= bt - TR / 2 && t < bt + TR / 2) { const m = (t - (bt - TR / 2)) / TR; return { a: b - 1, b, m: smooth(m), blur: Math.sin(m * Math.PI) * 0.06 }; } }
  return { a: k, b: -1, m: 0, blur: 0 };
}
function renderFrame(ctx, photo, t) {
  _ctx = ctx; t = clamp(t, 0, T_END - 1e-4);
  const st = transitionState(t), A = SC[st.a].logo ? SC[st.a - 1] : SC[st.a];
  const lt = t - LOGO_T, logoBlur = lt > -0.07 ? Math.sin(clamp((lt + 0.07) / 0.14) * Math.PI / 2) * 0.09 : 0;
  photo.draw(A, camera(A, t), st.b >= 0 ? SC[st.b] : null, st.b >= 0 ? camera(SC[st.b], t) : null, st.m, Math.max(st.blur, logoBlur), t);
  ctx.drawImage(photo.canvas, 0, 0, W, H);
  if (typeof window !== 'undefined' && window.__photoOnly) return;
  if (t < LOGO_T + 0.2) {
    const k = sceneAt(t), sc = SC[k];
    if (!sc.logo && FX[sc.key]) { ctx.save(); ctx.globalAlpha = fadeSc(sc, t); FX[sc.key](ctx, t, sc); ctx.restore(); }
    if (st.b >= 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, H * (1 - st.m * 1.4), 0, H * (1.3 - st.m * 1.4));
      g.addColorStop(0, 'rgba(241,199,91,0)'); g.addColorStop(0.5, `rgba(241,199,91,${0.18 * Math.sin(st.m * Math.PI)})`); g.addColorStop(1, 'rgba(241,199,91,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    for (let g = 0; g < GRP.length; g++) drawCaption(ctx, g, t);
  }
  drawLogo(ctx, t);
}
