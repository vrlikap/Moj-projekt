// ===== scenes: Dog Imperium breed video: Saint Bernard (Pasmine Imperija; Europe, Switzerland easter egg) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 38.74;                               // last word "breed." ends 38.72 (voice file 38.85, TEMPO 1.10)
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
  { key: 'hook',     img: 'hook',     g: 0,  cam: { s: [1.00, 1.07], p: [.60, .50] }, capY: 200, capSize: 66 },
  { key: 'studio',   img: 'studio',   g: 2,  cam: { s: [1.02, 1.08], p: [.30, .27] }, capY: 190, capSize: 62 },
  { key: 'hospice',  img: 'hospice',  g: 4,  cam: { s: [1.00, 1.08], p: [.45, .26] }, capY: 190, capSize: 62 },
  { key: 'blizzard', img: 'blizzard', g: 8,  cam: { s: [1.02, 1.10], p: [.50, .30] }, capY: 200, capSize: 64 },
  { key: 'museum',   img: 'museum',   g: 11, cam: { s: [1.00, 1.08], p: [.50, .40] }, capY: 190, capSize: 60 },
  { key: 'heli',     img: 'heli',     g: 14, cam: { s: [1.00, 1.06], p: [.60, .40] }, capY: 650, capSize: 62 },   // text between the helicopter and the dog
  { key: 'summer',   img: 'summer',   g: 15, cam: { s: [1.02, 1.08], p: [.35, .65] }, capY: 190, capSize: 60 },
  { key: 'sunset',   img: 'sunset',   g: 17, cam: { s: [1.02, 1.08], p: [.47, .32] }, capY: 200, capSize: 64 },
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
const FULL = { 0: ['BARREL'], 1: ['EXISTED'], 4: ['REAL', 'STORY'], 8: ['NEVER'], 12: ['RESHAPED'] };   // 6 full effects with the green COOL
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
// ===== shared helpers (black-gold badges, gold strokes with a black edge) =====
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
// ===== Saint Bernard video (Pasmine Imperija): helpers =====
// gild an object along its edges (agreed: objects are never circled): thin ink line + gold line with glow, drawn on by length (p 0..1)
function gildPts(ctx, P, p, gl, a, smoothQ = true) {
  if (a <= 0 || p <= 0) return; const n = P.length;
  const path = () => { ctx.beginPath();
    if (smoothQ) { for (let i = 0; i <= n; i++) { const a0 = P[i % n], a1 = P[(i + 1) % n], mx = (a0[0] + a1[0]) / 2, my = (a0[1] + a1[1]) / 2; if (!i) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(a0[0], a0[1], mx, my); } }
    else { ctx.moveTo(...P[0]); for (let i = 1; i <= n; i++) ctx.lineTo(...P[i % n]); } };
  let L = 0; for (let i = 0; i < n; i++) { const a0 = P[i], a1 = P[(i + 1) % n]; L += Math.hypot(a1[0] - a0[0], a1[1] - a0[1]); }
  const ys = P.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), pe = clamp(p);
  ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; if (pe < 1) ctx.setLineDash([L * 1.06 * pe, L * 1.2]);
  path(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(11,8,5,0.35)'; ctx.stroke();
  path(); ctx.shadowColor = `rgba(255,205,70,${Math.min(1, 0.95 * gl)})`; ctx.shadowBlur = 18; ctx.lineWidth = 2.8; ctx.strokeStyle = gold(y0, y1); ctx.stroke(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter'; path(); ctx.lineWidth = 11; ctx.strokeStyle = `rgba(250,200,58,${0.28 * gl})`; ctx.stroke();
  ctx.restore();
}
// gilded object in a scene: outline (normalised image points) draws on from t0, breathes, flares on each time in flares[] with sparks
function gildObj(ctx, sc, t, N, t0, flares, a, smoothQ = true, dur = 0.6) {
  if (t < t0 - 0.1 || a <= 0) return; const P = N.map(([ix, iy]) => camPoint(sc, t, ix, iy)), n = P.length;
  let fl = 0; for (const f of flares) if (t > f) fl = Math.max(fl, Math.exp(-(t - f) * 2.5));
  const gl = Math.min(1.6, 0.6 + 0.4 * Math.sin((t - t0) * 4) + fl);
  gildPts(ctx, P, eIO(clamp((t - t0 + 0.1) / dur)), gl, a, smoothQ);
  for (const f of flares) if (t > f && t < f + 0.8) [0, 0.33, 0.66].forEach((q, i) => { const pp = P[Math.floor(q * n)]; sparks(ctx, pp[0], pp[1], f, t, 7, 11 + i, 110, 0.6); });
}
// gold barrel: bulging staves, two black hoops
function barrelIcon(ctx, s) {
  const body = () => { ctx.beginPath(); ctx.moveTo(-s * 0.62, -s * 0.5); ctx.quadraticCurveTo(-s * 0.85, 0, -s * 0.62, s * 0.5); ctx.lineTo(s * 0.62, s * 0.5); ctx.quadraticCurveTo(s * 0.85, 0, s * 0.62, -s * 0.5); ctx.closePath(); };
  fillIcon(ctx, body, s);
  ctx.save(); body(); ctx.clip(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(11,8,5,0.45)'; ctx.lineWidth = Math.max(2, s * 0.035);
  for (const y of [-0.3, -0.1, 0.1, 0.3]) { ctx.beginPath(); ctx.moveTo(-s, y * s); ctx.quadraticCurveTo(0, y * s * 1.15, s, y * s); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(4, s * 0.09);
  for (const x of [-0.38, 0.38]) { ctx.beginPath(); ctx.moveTo(x * s, -s * 0.6); ctx.quadraticCurveTo(x * s * 1.18, 0, x * s, s * 0.6); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,250,225,0.35)'; ctx.beginPath(); ctx.ellipse(0, -s * 0.28, s * 0.5, s * 0.06, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// gold globe; meridians turn with time (spin 0..)
function globeIcon(ctx, s, spin) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, s * 0.82, 0, TAU); }, s);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, s * 0.82, 0, TAU); ctx.clip(); ctx.strokeStyle = 'rgba(11,8,5,0.7)'; ctx.lineWidth = Math.max(2.5, s * 0.045);
  for (const y of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.ellipse(0, y * s, s * 0.82 * Math.sqrt(1 - y * y), s * 0.08, 0, 0, TAU); ctx.stroke(); }
  for (let i = 0; i < 4; i++) { const ph = ((spin + i / 4) % 1), rx = Math.abs(Math.cos(ph * Math.PI)) * s * 0.82; ctx.beginPath(); ctx.ellipse(0, 0, Math.max(1, rx), s * 0.82, 0, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,250,225,0.35)'; ctx.beginPath(); ctx.ellipse(-s * 0.36, -s * 0.36, s * 0.14, s * 0.26, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
// gold parchment scroll; lines of writing appear (w 0..1), a gold seal (seal 0..1)
function scrollIcon(ctx, s, w, seal) {
  fillIcon(ctx, () => { rr(ctx, -s * 0.55, -s * 0.72, s * 1.1, s * 1.44, s * 0.05); }, s);
  for (const y of [-0.78, 0.78]) fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(0, y * s, s * 0.68, s * 0.14, 0, 0, TAU); }, s);
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, s * 0.06);
  [-0.42, -0.2, 0.02, 0.24].forEach((y, i) => { const k = clamp(w * 4 - i); if (k <= 0) return; const L = i === 3 ? 0.5 : 0.8; ctx.beginPath(); ctx.moveTo(-s * 0.4, y * s); ctx.lineTo(-s * 0.4 + s * L * k, y * s); ctx.stroke(); });
  ctx.restore();
  if (seal > 0) { const k = eBack(clamp(seal)); ctx.save(); ctx.translate(s * 0.28, s * 0.46); ctx.scale(k, k); fillIcon(ctx, () => { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const an = i / 24 * TAU, r = s * (0.2 + 0.025 * Math.cos(an * 12)); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); }, s * 0.5); ctx.restore(); }
}
// gold compass rose; the needle points at angle ang
function compassIcon(ctx, s, ang) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, s * 0.82, 0, TAU); }, s);
  ctx.save(); ctx.fillStyle = 'rgba(11,8,5,0.92)'; ctx.beginPath(); ctx.arc(0, 0, s * 0.66, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(241,199,91,0.55)';
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -s * 0.6); ctx.lineTo(s * 0.08, -s * 0.08); ctx.lineTo(-s * 0.08, -s * 0.08); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, -s * 0.56); ctx.lineTo(s * 0.12, 0); ctx.lineTo(0, s * 0.56); ctx.lineTo(-s * 0.12, 0); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = gold(-s * 0.56, s * 0.56); ctx.beginPath(); ctx.moveTo(0, -s * 0.56); ctx.lineTo(s * 0.12, 0); ctx.lineTo(-s * 0.12, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(241,199,91,0.35)'; ctx.beginPath(); ctx.moveTo(0, s * 0.56); ctx.lineTo(s * 0.12, 0); ctx.lineTo(-s * 0.12, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = gold(-s * 0.1, s * 0.1); ctx.beginPath(); ctx.arc(0, 0, s * 0.08, 0, TAU); ctx.fill();
  ctx.restore();
}
// gold dog head in profile (facing right); m 0 = the lighter head with a long muzzle (Barry's time), 1 = the heavy head: high dome, steep stop, short deep muzzle, heavy flews (1923)
const HEAD_OLD = [[-0.55, 0.95], [-0.6, 0.4], [-0.5, -0.15], [-0.25, -0.42], [0.05, -0.42], [0.22, -0.3], [0.75, -0.22], [0.92, -0.15], [0.9, 0.0], [0.78, 0.06], [0.45, 0.12], [0.4, 0.2], [0.1, 0.3], [0.0, 0.95]];
const HEAD_NEW = [[-0.6, 0.95], [-0.72, 0.35], [-0.66, -0.3], [-0.4, -0.72], [0.0, -0.8], [0.28, -0.64], [0.38, -0.36], [0.7, -0.3], [0.86, -0.22], [0.86, -0.04], [0.8, 0.24], [0.5, 0.36], [0.15, 0.42], [0.02, 0.95]];
function crPath(ctx, P) {   // smooth closed Catmull-Rom curve through the points (keeps corners where they are)
  const n = P.length; ctx.beginPath(); ctx.moveTo(...P[0]);
  for (let i = 0; i < n; i++) { const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n], k = 1 / 6 * 0.9;
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]); }
  ctx.closePath();
}
function headIcon(ctx, s, m) {
  const pts = mm => HEAD_OLD.map((q, i) => [lerp(q[0], HEAD_NEW[i][0], mm) * s, lerp(q[1], HEAD_NEW[i][1], mm) * s]);
  ctx.save(); ctx.translate(-s * 0.08, -s * 0.02);
  if (m > 0) { ctx.save(); ctx.globalAlpha *= 0.55 * clamp(m * 2); crPath(ctx, pts(0)); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(250,200,58,0.9)'; ctx.stroke(); ctx.restore(); }   // the old head stays as a thin gold line behind
  const P = pts(m), L = (a, b) => lerp(a, b, m);
  fillIcon(ctx, () => crPath(ctx, P), s, 0.08);
  ctx.save(); crPath(ctx, P); ctx.clip();
  ctx.fillStyle = 'rgba(11,8,5,0.5)'; ctx.save(); ctx.translate(L(-0.24, -0.3) * s, L(-0.12, -0.2) * s); ctx.rotate(0.25);   // hanging ear
  ctx.beginPath(); ctx.moveTo(0, -s * 0.16); ctx.quadraticCurveTo(s * 0.2, s * 0.05, s * 0.1, L(0.32, 0.42) * s); ctx.quadraticCurveTo(-s * 0.08, L(0.36, 0.46) * s, -s * 0.14, s * 0.1); ctx.quadraticCurveTo(-s * 0.12, -s * 0.12, 0, -s * 0.16); ctx.fill(); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2.5, s * 0.04);
  ctx.beginPath(); ctx.moveTo(L(0.86, 0.82) * s, L(0.02, 0.02) * s); ctx.quadraticCurveTo(L(0.7, 0.72) * s, L(0.08, 0.2) * s, L(0.46, 0.52) * s, L(0.12, 0.3) * s); ctx.stroke();   // mouth / flews line
  ctx.restore();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(L(0.14, 0.2) * s, L(-0.27, -0.46) * s, s * 0.055, s * 0.045, 0, 0, TAU); ctx.fill();   // eye
  ctx.beginPath(); ctx.ellipse(L(0.88, 0.83) * s, L(-0.12, -0.15) * s, s * 0.075, s * 0.065, 0, 0, TAU); ctx.fill();   // nose
  ctx.restore();
}
// Europe outline (lon/lat, simplified; no country marked), projected and fitted to height ~2s
const EU_LL = [[-9, 43.5], [-9.3, 39], [-8.8, 37], [-6, 36.5], [-2, 36.7], [0, 38.7], [3.2, 42], [4.5, 43.4], [7.5, 43.7], [8.8, 44.4], [10.5, 43], [12.5, 41.5], [15.6, 40], [16, 38], [17, 39], [18.5, 40.2], [16, 41.5], [13.5, 43.6], [12.3, 45.3], [13.7, 45.7], [15, 44.5], [17, 43], [19.5, 41.8], [19.4, 40.3], [21, 38], [22.5, 36.5], [23, 38], [24, 40], [26, 40.8], [29, 41.2], [28, 43], [29.7, 45.3], [31, 46.6], [33.5, 44.5], [36.5, 45.3], [38, 47], [42, 47], [42, 66.3], [38, 68], [33, 69.4], [28, 71], [23, 70.7], [18, 69.8], [14, 68], [12, 65.5], [10, 63.5], [5.3, 62], [5, 60], [5.8, 58.2], [7, 58], [8.5, 58.2], [10.5, 59.3], [11.5, 58.4], [12.6, 56], [14, 55.5], [16, 56.2], [18, 59], [17.5, 62.5], [21.5, 65], [25, 65.7], [22, 63], [21.3, 61], [22.5, 60], [25, 60.3], [29, 60.5], [28, 59.5], [24, 59.4], [23.5, 58.3], [21.5, 57], [21, 55.5], [19.5, 54.5], [14.5, 54], [11, 54], [10, 55.5], [8.6, 57], [8.2, 55], [8.6, 53.5], [7, 53.4], [4.5, 52], [3, 51.3], [1.6, 50.9], [1.5, 50], [-1.5, 49.7], [-1.9, 48.7], [-4.7, 48.4], [-2.3, 47.1], [-1.2, 46], [-1.5, 44], [-1.8, 43.4], [-4, 43.5], [-8, 43.7]];
const GB_LL = [[-5.7, 50], [1.4, 51.2], [1.7, 52.7], [0, 53.5], [-1.6, 55.6], [-2, 57.6], [-3.4, 58.6], [-5, 58.6], [-6.2, 57.5], [-5.6, 56], [-4.8, 54.8], [-3.2, 54.2], [-3, 53.3], [-4.6, 53.3], [-4.1, 52.3], [-5.2, 51.8], [-3, 51.4], [-4, 51.2]];
const IE_LL = [[-6, 52.2], [-6, 54], [-7.3, 55.3], [-8.3, 55], [-10, 53.5], [-10.2, 52], [-8.5, 51.6]];
const EU_PROJ = (() => { const pr = ([lo, la]) => [(lo - 16) * 0.62, -(la - 53.5)]; const all = [...EU_LL, ...GB_LL, ...IE_LL].map(pr), xs = all.map(q => q[0]), ys = all.map(q => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, k = 2 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const f = L => L.map(q => { const [x, y] = pr(q); return [(x - cx) * k, (y - cy) * k]; }); return [f(EU_LL), f(GB_LL), f(IE_LL)]; })();
function europePath(ctx, s) { ctx.beginPath(); for (const L of EU_PROJ) { L.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * s, y * s)); ctx.closePath(); } }
function europeBadge(ctx, x, y, r, appear, p, fill, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k); const s = r * 0.68;
  if (fill > 0) { ctx.save(); ctx.globalAlpha *= eOut(clamp(fill)); ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 24; europePath(ctx, s); ctx.fillStyle = gold(-s, s); ctx.fill(); ctx.restore(); }
  ctx.save(); europePath(ctx, s); ctx.setLineDash([s * 14 * clamp(p), s * 14]); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = gold(-s, s); ctx.stroke(); ctx.restore();
  ctx.restore();
}
// falling snow (natural white flakes, never on the dog's shape: just particles in the air); k = density 0..1
function snowfall(ctx, t, k, seed = 5, wind = 140) {
  if (k <= 0) return; ctx.save();
  for (let i = 0; i < 150; i++) { if (hash(i * 9.1 + seed) > k) continue;
    const z = 0.35 + 0.65 * hash(i * 2.7 + seed), vy = 160 + 380 * z, vx = wind * z;
    const x = ((hash(i * 1.9 + seed) * (W + 300) + t * vx + Math.sin(t * 1.3 + i) * 25) % (W + 300)) - 150, y = ((hash(i * 4.3 + seed) * (H + 100) + t * vy) % (H + 100)) - 50, r = 1.5 + 4.5 * z;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.6); g.addColorStop(0, `rgba(255,255,255,${0.85 * z})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2); }
  ctx.restore();
}
// thermometer badge: gold tube and ticks, black inside, RED mercury (agreed exception) at level p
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
// gold snowflake (6 arms with side twigs)
function flakeIcon(ctx, s) {
  ctx.save(); ctx.lineCap = 'round';
  const arms = () => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU, c = Math.cos(an), sn = Math.sin(an);
    ctx.moveTo(0, 0); ctx.lineTo(c * s, sn * s);
    for (const d of [0.45, 0.7]) { const bx = c * s * d, by = sn * s * d, L = s * 0.25; ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(an + 0.8) * L, by + Math.sin(an + 0.8) * L); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(an - 0.8) * L, by + Math.sin(an - 0.8) * L); } } };
  arms(); ctx.lineWidth = s * 0.2; ctx.strokeStyle = INK; ctx.stroke(); arms(); ctx.lineWidth = s * 0.1; ctx.strokeStyle = gold(-s, s); ctx.stroke(); ctx.restore();
}
function qIcon(ctx, s) { ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${Math.round(s * 1.9)}px ${FONT}`; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText('?', 0, s * 0.08); ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 18; ctx.fillStyle = gold(-s, s); ctx.fillText('?', 0, s * 0.08); ctx.restore(); }
const px = (x, y) => [x / W, y / H];   // pixel position in media/out/<key>.jpg -> normalised image point

// ---- hook: the crosshair searches from frame 0 and locks on the barrel on "BARREL" (blinks 3x);
// on "NEVER" the crosshair bursts into sparks and the barrel dissolves in gold dust (crossfade to the same photo without it, image 2)
const BARREL = [0.643, 0.617];
const HOOK_SWAP = () => rv(ws(1, 'NEVER')) + 0.55;          // from here the photo layer shows image 2 (no barrel)
FX.hook = (ctx, t, sc) => {
  const bT = rv(ws(0, 'BARREL')) + 0.22, nT = rv(ws(1, 'NEVER')), fo = scFo(sc, t), ca = 1 - seg(t, nT, nT + 0.12);
  const va = eIO(clamp((t - nT - 0.05) / 0.45));
  if (va > 0 && t < HOOK_SWAP() && IMG.nobarrel) { const c = camera(sc, t); ctx.save(); ctx.globalAlpha = va; ctx.translate(W / 2, H / 2); ctx.scale(c.s, c.s); ctx.translate(-c.fx * W, -c.fy * H); ctx.drawImage(IMG.nobarrel, 0, 0, W, H); ctx.restore(); }
  const [x, y] = ca > 0 ? lockAt(ctx, t, sc, BARREL[0], BARREL[1], bT, 112, [560, 820], ca, -0.25) : camPoint(sc, t, ...BARREL);
  if (t > bT && t < bT + 0.8) sparks(ctx, x, y, bT, t, 10, 3, 170, 0.55);
  if (t > nT) { burst(ctx, x, y, nT, t, 260, 0.7); sparks(ctx, x, y, nT, t, 26, 17, 260, 0.9);
    [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([dx, dy], i) => sparks(ctx, x + dx * 112, y + dy * 112, nT, t, 6, 30 + i, 120, 0.6));
    // gold dust drifting up from where the barrel was
    const u = t - nT; if (u < 1.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const ax = x + (hash(i * 3.3) - 0.5) * 220, ay = y + (hash(i * 5.1) - 0.5) * 150 - u * (60 + 120 * hash(i)); glowDot(ctx, ax, ay, 4 + 7 * hash(i * 1.7), 0.8 * Math.sin(clamp(u / 1.2) * Math.PI) * fo); } ctx.restore(); } }
};
// ---- studio: on "PAINTER" the canvas is gilded along its edges; on "ADDED" the painted barrel is gilded; the canvas flares on "1820";
// on "WORLD" a gold globe medallion, on "BELIEVED" it spins and pops
const PAINTING = [px(2, 255), px(510, 312), px(545, 1045), px(18, 1068)];
const PBARREL = [px(312, 738), px(352, 728), px(398, 730), px(410, 762), px(400, 796), px(356, 802), px(316, 798), px(306, 768)];
FX.studio = (ctx, t, sc) => {
  const pT = rv(ws(2, 'PAINTER')), aT = rv(ws(2, 'ADDED')), yT = rv(ws(2, '1820')), wT = rv(ws(3, 'WORLD')), bT = rv(ws(3, 'BELIEVED')), fo = scFo(sc, t);
  gildObj(ctx, sc, t, PAINTING, pT, [yT], fo * (1 - 0.5 * seg(t, wT - 0.1, wT + 0.3)), false, 0.7);
  gildObj(ctx, sc, t, PBARREL, aT, [yT], fo, true, 0.4);
  const X = 860, Y = 640, R = 110, spin = t * 0.25 + Math.max(0, t - bT) * 0.9;
  iconBadge(ctx, (c, s) => globeIcon(c, s, spin), X, Y, R, (t - wT + 0.15) / 0.3, fo);
  if (t > bT && t < bT + 0.9) { popRings(ctx, X, Y, bT, t, R, fo, 70); sparks(ctx, X, Y, bT + 0.05, t, 12, 9, 160, 0.6); }
};
// ---- hospice: crosshair locks on the real dog on "REAL"; a Europe medallion draws itself and fills on "EUROPE" (no country);
// the monk is gilded on "MONKS", the hospice on "HOSPICE"; a scroll medallion writes itself on "WRITTEN" and gets a seal on "1707"
const HOSPICE = [px(17, 625), px(174, 459), px(350, 497), px(425, 525), px(550, 562), px(660, 602), px(762, 680), px(750, 690), px(750, 918), px(350, 925), px(0, 915), px(0, 652)];
const MONK = [[0.6486, 0.4521], [0.6454, 0.4521], [0.6245, 0.4727], [0.6116, 0.4930], [0.6106, 0.5052], [0.6019, 0.5086], [0.5981, 0.5135], [0.5537, 0.5284], [0.5500, 0.5310], [0.5500, 0.5359], [0.5412, 0.5456], [0.5185, 0.5880], [0.5130, 0.5924], [0.5157, 0.6078], [0.5190, 0.6120], [0.5537, 0.6380], [0.5477, 0.6609], [0.5005, 0.6570], [0.5005, 0.6599], [0.5056, 0.6625], [0.5056, 0.6654], [0.5116, 0.6698], [0.5171, 0.6784], [0.5190, 0.6891], [0.5097, 0.7036], [0.5014, 0.7094], [0.5000, 0.7315], [0.5065, 0.7391], [0.5361, 0.7393], [0.5306, 0.8031], [0.5394, 0.8078], [0.5579, 0.8104], [0.5505, 0.8424], [0.5588, 0.8396], [0.5662, 0.8130], [0.5778, 0.8130], [0.5903, 0.8172], [0.5949, 0.8292], [0.6097, 0.8339], [0.6208, 0.8349], [0.6213, 0.8438], [0.6301, 0.8487], [0.6310, 0.8536], [0.6389, 0.8589], [0.6417, 0.8589], [0.6421, 0.8565], [0.6569, 0.8557], [0.6639, 0.8531], [0.6657, 0.8464], [0.6769, 0.8458], [0.6704, 0.8383], [0.6676, 0.8380], [0.6681, 0.8331], [0.6736, 0.8292], [0.6819, 0.8289], [0.7014, 0.8359], [0.7176, 0.8354], [0.7176, 0.8339], [0.7097, 0.8336], [0.7093, 0.8214], [0.7185, 0.8211], [0.7176, 0.8182], [0.7111, 0.8143], [0.7111, 0.8102], [0.7181, 0.8073], [0.7185, 0.8026], [0.7292, 0.8021], [0.7343, 0.7935], [0.7431, 0.7919], [0.7556, 0.7448], [0.7505, 0.7005], [0.7528, 0.6909], [0.7495, 0.6870], [0.7481, 0.6773], [0.7579, 0.6771], [0.7713, 0.6724], [0.7759, 0.6633], [0.7745, 0.6547], [0.7819, 0.6531], [0.7731, 0.6268], [0.7542, 0.5906], [0.7426, 0.5560], [0.7310, 0.5370], [0.7310, 0.5289], [0.7278, 0.5263], [0.7032, 0.5177], [0.7130, 0.4979], [0.7111, 0.4839], [0.6824, 0.4648]];   // tools/dev/outline_mask.py hospice 540 860 850 1650 (GrabCut)
FX.hospice = (ctx, t, sc) => {
  const rT = rv(ws(4, 'REAL')) + 0.1, hT = rv(GRP[5].s), eT = rv(ws(5, 'EUROPE')), mT = rv(ws(6, 'MONKS')), hoT = rv(ws(6, 'HOSPICE')), g7 = rv(GRP[7].s), wT = rv(ws(7, 'WRITTEN')), yT = rv(ws(7, '1707')), fo = scFo(sc, t);
  lockAt(ctx, t, sc, 0.50, 0.695, rT, 96, [700, 1300], 1, sc.t0, hT + 0.15);
  if (t > rT && t < rT + 0.8) { const [x, y] = camPoint(sc, t, 0.50, 0.695); sparks(ctx, x, y, rT, t, 10, 3, 150, 0.55); }
  const X = 185, Y = 1085, R = 118, ea = fo * (1 - seg(t, mT - 0.1, mT + 0.15));
  europeBadge(ctx, X, Y, R, (t - hT + 0.05) / 0.3, (t - hT) / Math.max(0.4, eT - hT), (t - eT) / 0.35, ea);
  if (t > eT && t < eT + 0.9) { popRings(ctx, X, Y, eT, t, R, ea, 70); sparks(ctx, X, Y, eT + 0.05, t, 12, 9, 160, 0.6); }
  const ga = fo * (1 - 0.65 * seg(t, g7 - 0.1, g7 + 0.3));
  if (MONK.length) gildObj(ctx, sc, t, MONK, mT, [], ga, true, 0.6);
  gildObj(ctx, sc, t, HOSPICE, hoT, [], ga, false, 0.7);
  iconBadge(ctx, (c, s) => scrollIcon(c, s, (t - wT) / 0.8, (t - yT) / 0.3), X, Y, R, (t - g7 + 0.1) / 0.3, fo);
  if (t > yT && t < yT + 0.9) { popRings(ctx, X, Y, yT, t, R, fo, 70); sparks(ctx, X, Y, yT + 0.05, t, 12, 5, 160, 0.6); }
};
// ---- blizzard: snow falls (thicker from "BLIZZARDS"); a barrel medallion is slashed on "NEVER"; on "WAY BACK" a gold trail draws itself
// from the dog to the hospice, which glows on "HOSPICE"; the monk's lantern glows on "MONKS"; a compass medallion, the needle settles on "TRAVELERS"
const TRAIL = [px(300, 1760), px(130, 1560), px(80, 1260), px(120, 960), px(250, 770), px(360, 700)], HOSP2 = px(380, 640), LANTERN = px(742, 822);
FX.blizzard = (ctx, t, sc) => {
  const nT = rv(ws(8, 'NEVER')), brT = rv(ws(8, 'BRANDY')), g9 = rv(GRP[9].s), bzT = rv(ws(9, 'BLIZZARDS')), wT = rv(ws(9, 'WAY')), hoT = rv(ws(9, 'HOSPICE')), g10 = rv(GRP[10].s), mT = rv(ws(10, 'MONKS')), lT = rv(ws(10, 'LOST')), trT = rv(ws(10, 'TRAVELERS')), fo = scFo(sc, t);
  snowfall(ctx, t, 0.45 + 0.5 * seg(t, bzT - 0.2, bzT + 0.4), 5, 170);
  const X = 175, Y = 1430, R = 108, ba = fo * (1 - seg(t, g9 - 0.1, g9 + 0.15));
  iconBadge(ctx, barrelIcon, X, Y, R, (t - sc.t0 - 0.05) / 0.3, ba); slash(ctx, X, Y, R, (t - nT) / 0.3, ba);
  if (t > brT && t < brT + 0.8) popRings(ctx, X, Y, brT, t, R, ba, 60);
  const ta = fo * (1 - seg(t, g10 - 0.1, g10 + 0.2));
  if (t > wT - 0.05 && ta > 0) { const P = TRAIL.map(q => camPoint(sc, t, ...q)), p = eIO(clamp((t - wT + 0.05) / Math.max(0.5, hoT - wT))), n = P.length - 1, m = p * n;
    let hx = P[0][0], hy = P[0][1];
    strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(...P[0]); for (let i = 1; i <= Math.ceil(m); i++) { const f = Math.min(1, m - (i - 1)); hx = lerp(P[i - 1][0], P[i][0], f); hy = lerp(P[i - 1][1], P[i][1], f); ctx.lineTo(hx, hy); } }, 6, 700, 1760, ta);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, hx, hy, 26, 0.9 * ta); ctx.restore(); }
  if (t > hoT - 0.05) { const [x, y] = camPoint(sc, t, ...HOSP2); burst(ctx, x, y, hoT, t, 220, 0.7 * ta); if (t < hoT + 0.8) sparks(ctx, x, y, hoT, t, 12, 21, 150, 0.6);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 90, 0.35 * ta * eOut(clamp((t - hoT) / 0.3))); ctx.restore(); }
  if (t > mT - 0.1) { const [x, y] = camPoint(sc, t, ...LANTERN), k = eOut(clamp((t - mT + 0.1) / 0.3)) * fo, pl = 0.75 + 0.25 * Math.sin((t - mT) * 6);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 120 * pl, 0.55 * k); glowDot(ctx, x, y, 40, 0.8 * k); ctx.restore(); }
  const swing = t < trT ? Math.sin((t - g10) * 7) * 1.1 * (1 - 0.3 * seg(t, lT, trT)) : Math.sin((t - g10) * 7) * 1.1 * 0.7 * Math.exp(-(t - trT) * 5);
  iconBadge(ctx, (c, s) => compassIcon(c, s, -0.6 + swing), X, Y, R, (t - g10 + 0.05) / 0.3, fo);
  if (t > trT && t < trT + 0.9) { popRings(ctx, X, Y, trT, t, R, fo, 60); sparks(ctx, X, Y, trT + 0.05, t, 12, 7, 150, 0.6); }
};
// ---- museum: Barry is gilded along his edges on "BARRY" and flares on "LEGEND"; a head medallion appears on "BODY" (the old, lighter head)
// and is reshaped on "RESHAPED" into the heavy head; the rim flares again on "SAINT BERNARDS"
const BARRY = [[0.3324, 0.4487], [0.3301, 0.4521], [0.3199, 0.4576], [0.3157, 0.4682], [0.3208, 0.4701], [0.3213, 0.4927], [0.3282, 0.4935], [0.3338, 0.5047], [0.3384, 0.5049], [0.3394, 0.5151], [0.3329, 0.5154], [0.3319, 0.5182], [0.3403, 0.5315], [0.3370, 0.5534], [0.3412, 0.5560], [0.3412, 0.5607], [0.3449, 0.5648], [0.3449, 0.5776], [0.3532, 0.5984], [0.3759, 0.6273], [0.3773, 0.6448], [0.3847, 0.6669], [0.3852, 0.6828], [0.3880, 0.6828], [0.3903, 0.6802], [0.4176, 0.6779], [0.4213, 0.6578], [0.4259, 0.6508], [0.4264, 0.6380], [0.4292, 0.6375], [0.4310, 0.6315], [0.4444, 0.6318], [0.4468, 0.6370], [0.4764, 0.6372], [0.4764, 0.7143], [0.4440, 0.7148], [0.4370, 0.7185], [0.4245, 0.7208], [0.4250, 0.7258], [0.4366, 0.7276], [0.4759, 0.7271], [0.4764, 0.7513], [0.5023, 0.7484], [0.5046, 0.7409], [0.5093, 0.7398], [0.5056, 0.7362], [0.5060, 0.7307], [0.5213, 0.7305], [0.5264, 0.7273], [0.5375, 0.7268], [0.5380, 0.7172], [0.5282, 0.7156], [0.5282, 0.7115], [0.5454, 0.7042], [0.5750, 0.7042], [0.5778, 0.7013], [0.5921, 0.7026], [0.5931, 0.7068], [0.5884, 0.7107], [0.5894, 0.7161], [0.5981, 0.7161], [0.6139, 0.7073], [0.6824, 0.7073], [0.6829, 0.7104], [0.7032, 0.7096], [0.7097, 0.6997], [0.7102, 0.6836], [0.7255, 0.6818], [0.7324, 0.6781], [0.7324, 0.6604], [0.7231, 0.6513], [0.7222, 0.6458], [0.7477, 0.6443], [0.7718, 0.6359], [0.7782, 0.6354], [0.7833, 0.6294], [0.7810, 0.6232], [0.7694, 0.6167], [0.7486, 0.6159], [0.7370, 0.6078], [0.7315, 0.5927], [0.7259, 0.5865], [0.7287, 0.5784], [0.7241, 0.5536], [0.7181, 0.5437], [0.6991, 0.5237], [0.6829, 0.5148], [0.6352, 0.5148], [0.6347, 0.5055], [0.5778, 0.5049], [0.5310, 0.5099], [0.5069, 0.5081], [0.4833, 0.5039], [0.4806, 0.5003], [0.4713, 0.4984], [0.4713, 0.4943], [0.4880, 0.4802], [0.4898, 0.4721], [0.4731, 0.4625], [0.4727, 0.4490], [0.4306, 0.4497], [0.4176, 0.4464], [0.3995, 0.4448], [0.3625, 0.4461], [0.3505, 0.4497]];   // tools/dev/outline_mask.py museum 305 835 860 1450 chk 4.0 686-737,483-514@790-862,483-514@1205-1460 (GrabCut; runs across the gold posts of the case)
FX.museum = (ctx, t, sc) => {
  const bT = rv(ws(11, 'BARRY')), lT = rv(ws(11, 'LEGEND')), boT = rv(ws(12, 'BODY')), rT = rv(ws(12, 'RESHAPED')), yT = rv(ws(12, '1923')), sbT = rv(ws(13, 'SAINT')), fo = scFo(sc, t);
  if (BARRY.length) gildObj(ctx, sc, t, BARRY, bT, [lT, sbT], fo * (1 - 0.45 * seg(t, boT - 0.1, boT + 0.3) + 0.45 * seg(t, sbT - 0.2, sbT)), true, 0.7);
  const X = 165, Y = 1180, R = 112;
  iconBadge(ctx, (c, s) => headIcon(c, s, eIO(clamp((t - rT) / 0.7))), X, Y, R, (t - boT + 0.1) / 0.3, fo);
  if (t > rT + 0.7 && t < rT + 1.5) { popRings(ctx, X, Y, rT + 0.7, t, R, fo, 70); sparks(ctx, X, Y, rT + 0.7, t, 12, 9, 160, 0.6); }
  void yT;
};
// ---- heli: the helicopter is gilded along its edges on "HELICOPTERS" and flares on "RESCUING"
const HELI = [[0.9120, 0.0818], [0.8972, 0.0786], [0.8861, 0.0802], [0.7250, 0.1615], [0.7111, 0.1651], [0.6917, 0.1651], [0.6852, 0.1667], [0.6778, 0.1729], [0.6574, 0.1714], [0.6481, 0.1729], [0.6176, 0.1724], [0.6231, 0.1745], [0.6500, 0.1760], [0.6537, 0.1781], [0.6824, 0.1786], [0.6944, 0.1823], [0.6944, 0.1875], [0.6898, 0.1896], [0.6880, 0.1979], [0.6556, 0.2042], [0.6370, 0.2104], [0.6278, 0.2276], [0.6139, 0.2302], [0.6056, 0.2339], [0.6083, 0.2396], [0.6185, 0.2406], [0.6185, 0.2448], [0.6120, 0.2479], [0.5981, 0.2505], [0.5556, 0.2641], [0.5019, 0.2781], [0.4769, 0.2802], [0.4694, 0.2719], [0.4704, 0.2646], [0.4769, 0.2604], [0.4731, 0.2536], [0.4694, 0.2547], [0.4685, 0.2599], [0.4611, 0.2599], [0.4491, 0.2443], [0.4426, 0.2453], [0.4370, 0.2505], [0.4491, 0.2755], [0.4491, 0.2807], [0.4343, 0.3016], [0.4296, 0.3047], [0.4296, 0.3094], [0.4361, 0.3120], [0.4380, 0.3057], [0.4435, 0.3005], [0.4593, 0.3021], [0.4602, 0.3297], [0.4546, 0.3344], [0.4583, 0.3349], [0.4731, 0.3260], [0.4870, 0.3260], [0.4750, 0.3240], [0.4750, 0.3161], [0.4833, 0.2990], [0.5056, 0.2958], [0.5204, 0.2964], [0.5259, 0.2938], [0.5426, 0.2922], [0.5843, 0.2943], [0.5926, 0.2922], [0.5926, 0.2870], [0.5954, 0.2859], [0.6241, 0.2849], [0.6222, 0.2911], [0.6130, 0.2938], [0.6194, 0.2979], [0.6194, 0.3036], [0.6157, 0.3083], [0.6028, 0.3135], [0.6028, 0.3156], [0.6361, 0.3120], [0.6481, 0.3073], [0.7019, 0.2974], [0.7296, 0.2974], [0.7352, 0.3078], [0.7352, 0.3135], [0.7259, 0.3161], [0.7204, 0.3203], [0.7444, 0.3187], [0.7602, 0.3161], [0.7694, 0.3120], [0.8333, 0.3016], [0.8435, 0.2974], [0.8657, 0.2844], [0.8694, 0.2797], [0.8685, 0.2771], [0.8056, 0.2875], [0.7972, 0.2875], [0.7889, 0.2833], [0.7889, 0.2901], [0.7537, 0.2969], [0.7463, 0.2969], [0.7296, 0.2932], [0.7287, 0.2870], [0.7361, 0.2839], [0.7556, 0.2828], [0.7648, 0.2807], [0.7880, 0.2823], [0.7889, 0.2766], [0.8093, 0.2766], [0.8130, 0.2724], [0.8389, 0.2656], [0.8519, 0.2661], [0.8519, 0.2615], [0.8731, 0.2531], [0.8806, 0.2474], [0.8861, 0.2370], [0.8824, 0.2297], [0.8713, 0.2245], [0.8639, 0.2245], [0.8611, 0.2167], [0.8519, 0.2161], [0.8176, 0.1990], [0.8185, 0.1943], [0.9111, 0.2047], [0.9241, 0.2036], [0.9269, 0.2016], [0.8194, 0.1875], [0.8157, 0.1839], [0.8120, 0.1854], [0.8000, 0.1854], [0.7500, 0.1792], [0.7398, 0.1760], [0.7278, 0.1750], [0.7269, 0.1703], [0.7287, 0.1667], [0.7361, 0.1620], [0.7685, 0.1557], [0.7991, 0.1411], [0.8454, 0.1161], [0.8778, 0.1016], [0.9000, 0.0880], [0.9120, 0.0833]];   // tools/dev/sky_mask.py heli 360 140 1010 660
FX.heli = (ctx, t, sc) => {
  const hT = rv(ws(14, 'HELICOPTERS')), rT = rv(ws(14, 'RESCUING')), fo = scFo(sc, t);
  if (HELI.length) gildObj(ctx, sc, t, HELI, hT, [rT], fo, true, 0.55);
};
// ---- summer: a thermometer medallion on "SNOW" (low red level); the level climbs on "STRUGGLES" up to "HEAT"; on "COOL" it drops back down
FX.summer = (ctx, t, sc) => {
  const sT = rv(ws(15, 'SNOW')), stT = rv(ws(15, 'STRUGGLES')), hT = rv(ws(15, 'HEAT')), cT = rv(ws(16, 'COOL')), fo = scFo(sc, t), X = 795, Y = 900, R = 118;
  const lv = 0.12 + 0.83 * eIO(clamp((t - stT) / Math.max(0.4, hT - stT + 0.1))) - 0.6 * eIO(clamp((t - cT) / 0.5));
  thermoBadge(ctx, X, Y, R, lv, (t - sT + 0.1) / 0.3, fo);
  if (t > sT - 0.1) { const k = eBack(clamp((t - sT + 0.1) / 0.3)) * (1 - seg(t, stT - 0.1, stT + 0.2)); if (k > 0) { ctx.save(); ctx.globalAlpha *= fo; ctx.translate(X - R * 0.95, Y - R * 0.6); ctx.scale(k, k); ctx.rotate(t * 0.6); flakeIcon(ctx, 34); ctx.restore(); } }
  if (t > hT && t < hT + 0.8) { const [x, y] = [X, Y - R * 0.5]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.restore(); burst(ctx, x, y, hT, t, 200, 0.5 * fo); }
  if (t > cT) { const k = eBack(clamp((t - cT) / 0.3)); ctx.save(); ctx.globalAlpha *= fo; ctx.translate(X - R * 0.95, Y - R * 0.6); ctx.scale(k, k); ctx.rotate(t * 0.6); flakeIcon(ctx, 34); ctx.restore();
    if (t < cT + 0.9) { popRings(ctx, X, Y, cT, t, R, fo, 70); sparks(ctx, X, Y, cT + 0.1, t, 12, 9, 150, 0.6); } }
};
// ---- sunset: a barrel medallion with a gold "?" on "BARREL"; a comment bubble on "COMMENTS"; the FOLLOW pill turns into FOLLOWING
FX.sunset = (ctx, t, sc) => {
  const bT = rv(ws(17, 'BARREL')), g18 = rv(GRP[18].s), ck = rv(ws(18, 'COMMENTS')), g19 = rv(GRP[19].s), tf = rv(ws(19, 'FOLLOW')), tb = rv(ws(19, 'BREED')), fo = scFo(sc, t, 0.12);
  const X = 790, Y = 1000, R = 100, ba = 1 - seg(t, g18 - 0.1, g18 + 0.15);
  iconBadge(ctx, barrelIcon, X, Y, R, (t - sc.t0 - 0.05) / 0.3, fo * ba);
  iconBadge(ctx, qIcon, X + R * 0.78, Y - R * 0.78, 46, (t - bT) / 0.3, fo * ba);
  if (t > bT && t < bT + 0.8) sparks(ctx, X + R * 0.78, Y - R * 0.78, bT, t, 10, 13, 130, 0.6);
  const bk = clamp((t - g18 + 0.05) / 0.35) * (1 - seg(t, g19 - 0.1, g19 + 0.12)); if (bk > 0) { bubble(ctx, 770, 1000, 270, 150, bk, t, fo);
    if (t > ck) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, 770, 1000, 200, 0.35 * Math.exp(-(t - ck) * 2.5)); ctx.restore(); } }
  const k = clamp((t - tf + 0.05) / 0.3);
  if (k > 0) { const x = 760, y = 1000, w = 300, h = 92, pressed = clamp((t - tf - 0.35) / 0.2), s = eBack(k) * (1 - 0.06 * Math.sin(pressed * Math.PI));
    ctx.save(); ctx.globalAlpha *= fo; ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 30; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = pressed >= 1 ? 'rgba(12,9,5,0.94)' : gold(-h / 2, h / 2); ctx.fill(); ctx.restore();
    rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 5; ctx.strokeStyle = gold(-h / 2, h / 2); ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = `900 40px ${FONT}`; try { ctx.letterSpacing = '2px'; } catch (e) { }
    if (pressed < 1) { ctx.fillStyle = INK; ctx.fillText('FOLLOW', 0, 14); } else { goldText(ctx, 'FOLLOWING', 0, 14, 36); }
    ctx.restore();
    if (pressed > 0 && pressed < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 160, 0.4 * (1 - pressed)); ctx.restore(); }
    if (t > tb && t < tb + 0.8) sparks(ctx, x, y, tb, t, 12, 13, 170, 0.6); }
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
  SC[0].img = t >= HOOK_SWAP() ? 'nobarrel' : 'hook';   // after the barrel has dissolved the hook shows image 2 (same frame, no barrel)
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
