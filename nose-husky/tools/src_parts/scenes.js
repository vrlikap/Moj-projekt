// ===== scenes: Dog Imperium nose-print video (Siberian Husky, Chukotka) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 31.92;                               // last word "world." ends 31.90 (voice file 31.99)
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
  { key: 'hook',     img: 'nose',    g: 0,  cam: { s: [1.00, 1.12], p: [.47, .475] }, capY: 205 },
  { key: 'unique',   img: 'village', g: 2,  cam: { s: [1.02, 1.08], p: [.55, .55] } },
  { key: 'look',     img: 'profile', g: 3,  cam: { s: [1.04, 1.22], p: [.27, .52] } },
  { key: 'puppy',    img: 'puppy',   g: 5,  cam: { s: [1.10, 1.16], p: [.50, .05] }, capY: 200, capSize: 64 },
  { key: 'card',     img: 'card',    g: 7,  cam: { s: [1.06, 1.12], p: [.62, .05] } },
  { key: 'phone',    img: 'phone',   g: 8,  cam: { s: [1.02, 1.08], p: [.55, .49] } },
  { key: 'dab',      img: 'dab',     g: 10, cam: { s: [1.02, 1.08], p: [.57, .46] }, capY: 1180 },
  { key: 'print',    img: 'print',   g: 13, cam: { s: [1.02, 1.07], p: [.47, .48] }, capY: 1180 },
  { key: 'question', img: 'sunset',  g: 14, cam: { s: [1.02, 1.08], p: [.50, .55] } },
  { key: 'follow',   img: 'sunset',  g: 16, cam: { s: [1.10, 1.16], p: [.50, .50] } },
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
const FULL = { 0: ['FINGERPRINT'], 1: ['NOSE'], 4: ['UNIQUE'], 5: ['TWO', 'MONTHS'], 7: ['ID'], 13: ['KEEPSAKE'] };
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
// ===== nose-print video (Siberian Husky, Chukotka): fingerprint, nose lens, age ring, ID card, phone scan, DIY steps =====
// gold fingerprint icon: loops that open at the bottom; seed changes the pattern (two different prints)
function fingerprint(ctx, s, p = 1, seed = 0) {
  const n = 6, lines = [];
  for (let i = 0; i < n; i++) {
    const rx = s * (0.16 + 0.15 * i) * (1 + 0.1 * Math.sin(seed * 3.1 + i)), ry = s * (0.24 + 0.15 * i), cy = s * (0.12 - 0.02 * i);
    const g0 = 0.35 + 0.35 * hash(seed * 17 + i), a0 = Math.PI / 2 + g0, a1 = Math.PI / 2 + TAU - g0 * (0.6 + 0.8 * hash(seed * 5 + i * 3));
    lines.push([rx, ry, cy, a0, a1, (seed % 2 ? -1 : 1) * 0.12 * hash(seed + i)]);
  }
  for (const [lw, col] of [[Math.max(5, s * 0.11), INK], [Math.max(2.5, s * 0.05), gold(-s, s)]]) {
    ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round';
    lines.forEach(([rx, ry, cy, a0, a1, rot], i) => { const q = clamp(p * n * 1.15 - i); if (q <= 0) return; ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, rot, a0, a0 + (a1 - a0) * eOut(q)); ctx.stroke(); });
  }
}
// medallion: black disc + gold ring with a fingerprint drawing itself
function printBadge(ctx, x, y, r, appear, draw, seed, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k); fingerprint(ctx, r * 0.62, draw, seed); ctx.restore();
}
// round lens showing the macro nose texture (the dog's own nose, magnified)
function noseLens(ctx, x, y, r, a, k, t, sheen = -1) {
  if (a <= 0 || k <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  { const sp = shadowSprite(`nlens|${r}`, 2 * r, 2 * r, 34, 'rgba(0,0,0,0.6)', c => { c.beginPath(); c.arc(r, r, r, 0, TAU); }); ctx.drawImage(sp.c, -r - sp.pad, -r - sp.pad); }
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 6, 0, TAU); ctx.clip();
  const im = IMG.nose_thumb, z = 1 + 0.04 * Math.sin(t * 0.8); if (im) ctx.drawImage(im, -r * z, -r * z, 2 * r * z, 2 * r * z);
  if (sheen >= 0 && sheen <= 1) { const sx = -r * 1.4 + sheen * r * 2.8, g = ctx.createLinearGradient(sx - 90, -r, sx + 90, r); g.addColorStop(0, 'rgba(255,240,190,0)'); g.addColorStop(0.5, 'rgba(255,236,170,0.45)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); }
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = gold(-r, r); ctx.stroke();
  ctx.restore();
}
// ---- hook: crosshair searches from frame 0; a fingerprint badge draws itself on "FINGERPRINT", then flies into the nose
// and the crosshair locks on the nose on "NOSE" (the catch)
FX.hook = (ctx, t, sc) => {
  const fT = rv(ws(0, 'FINGERPRINT')), nT = rv(ws(1, 'NOSE')) + 0.04, fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  const [nx, ny] = lockAt(ctx, t, sc, 0.47, 0.475, nT, 130, [820, 1380], 1, -0.25);   /* visible and moving from frame 0 */
  const fly = eIO(clamp((t - (nT - 0.32)) / 0.32)), bx = lerp(220, nx, fly), by = lerp(1330, ny, fly);
  printBadge(ctx, bx, by, 104 * (1 - 0.5 * fly), (t - fT + 0.05) / 0.35, (t - fT) / 0.55, 1, fo * (1 - seg(t, nT - 0.06, nT + 0.04)));
  if (t > nT) { burst(ctx, nx, ny, nT, t, 260, 0.6); sparks(ctx, nx, ny, nT, t, 14, 3, 230, 0.7); }
};
// ---- no other dog on Earth: two different prints, a gold "≠" between them on "SAME"
// gold dog NOSE PRINT (like the blue print on the paper): nose outline, two bean nostrils, the groove in the middle, and
// gold threads inside (the cell pattern of the nose leather). seed -> a different pattern (every dog has its own)
function nosePath(c, s) {
  c.beginPath(); c.moveTo(0, -s * 0.74);
  c.bezierCurveTo(s * 0.45, -s * 0.84, s * 0.98, -s * 0.72, s * 1.0, -s * 0.22);
  c.bezierCurveTo(s * 1.02, s * 0.22, s * 0.72, s * 0.58, s * 0.32, s * 0.62);
  c.bezierCurveTo(s * 0.14, s * 0.63, s * 0.06, s * 0.6, 0, s * 0.58);
  c.bezierCurveTo(-s * 0.06, s * 0.6, -s * 0.14, s * 0.63, -s * 0.32, s * 0.62);
  c.bezierCurveTo(-s * 0.72, s * 0.58, -s * 1.02, s * 0.22, -s * 1.0, -s * 0.22);
  c.bezierCurveTo(-s * 0.98, -s * 0.72, -s * 0.45, -s * 0.84, 0, -s * 0.74); c.closePath();
}
function nostril(c, s, side) {   // comma-shaped nostril: round head inside, tail sweeping down and out
  c.beginPath(); c.moveTo(side * s * 0.2, s * 0.08);
  c.bezierCurveTo(side * s * 0.2, -s * 0.14, side * s * 0.62, -s * 0.2, side * s * 0.7, s * 0.02);
  c.bezierCurveTo(side * s * 0.74, s * 0.14, side * s * 0.72, s * 0.26, side * s * 0.68, s * 0.36);   // tail tip stays inside the nose outline (user)
  c.bezierCurveTo(side * s * 0.58, s * 0.36, side * s * 0.5, s * 0.3, side * s * 0.42, s * 0.26);
  c.bezierCurveTo(side * s * 0.28, s * 0.24, side * s * 0.2, s * 0.2, side * s * 0.2, s * 0.08); c.closePath();
}
const NCELLS = {};
function noseCells(s, seed, cell = 0.27) {   // Voronoi cells of jittered points (computed once per seed)
  const key = s + '|' + seed + '|' + cell; if (NCELLS[key]) return NCELLS[key];
  const P = [], st = s * cell;
  for (let y = -s * 0.85; y <= s * 0.7; y += st) for (let x = -s * 1.05; x <= s * 1.05; x += st) { const i = P.length;
    P.push([x + (hash(seed * 91 + i * 7) - 0.5) * st * 0.9, y + (hash(seed * 53 + i * 11) - 0.5) * st * 0.9]); }
  const cells = P.map(([px, py], i) => {
    let poly = [[-1.3 * s, -1.3 * s], [1.3 * s, -1.3 * s], [1.3 * s, 1.3 * s], [-1.3 * s, 1.3 * s]];
    P.forEach(([qx, qy], j) => { if (j === i || Math.hypot(qx - px, qy - py) > st * 3) return;
      const nx = qx - px, ny = qy - py, mx = (px + qx) / 2, my = (py + qy) / 2, f = ([x, y]) => (x - mx) * nx + (y - my) * ny, out = [];
      poly.forEach((A, k) => { const B = poly[(k + 1) % poly.length], fa = f(A), fb = f(B);
        if (fa <= 0) out.push(A); if ((fa <= 0) !== (fb <= 0)) { const u = fa / (fa - fb); out.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]); } });
      poly = out; });
    return { poly, d: Math.hypot(px, py * 1.3) };
  }).sort((a, b) => a.d - b.d);
  return (NCELLS[key] = cells);
}
function nosePrint(ctx, s, p, seed, cell = 0.27) {
  const cells = noseCells(s, seed, cell), n = Math.ceil(clamp(p) * cells.length * 1.05);
  ctx.save(); nosePath(ctx, s); ctx.clip(); ctx.lineJoin = 'round';
  for (const [lw, col] of [[Math.max(4, s * 0.07), INK], [Math.max(2, s * 0.035), gold(-s, s)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath();
    cells.slice(0, n).forEach(({ poly }) => { poly.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }); ctx.stroke(); }
  ctx.restore();
  const a = clamp(p * 2.5); if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, col] of [[Math.max(8, s * 0.13), INK], [Math.max(4, s * 0.065), gold(-s, s)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col;
    nosePath(ctx, s); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, s * 0.58); ctx.lineTo(0, s * 0.2); ctx.stroke(); }
  for (const side of [-1, 1]) { nostril(ctx, s, side); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = Math.max(3, s * 0.05); ctx.strokeStyle = gold(-s, s); ctx.stroke(); }
  ctx.restore();
}
function noseBadge(ctx, x, y, r, appear, draw, seed, a = 1, cell = 0.27) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + r * 0.04); ctx.scale(k, k); nosePrint(ctx, r * 0.66, draw, seed, cell); ctx.restore();
}
// ---- no other dog on Earth: two gold nose prints with clearly different patterns (no sign needed)
FX.unique = (ctx, t, sc) => {
  const aT = rv(ws(2, 'NO')), bT = rv(ws(2, 'OTHER')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1), X = 205, R = 142;   /* 2nd nose on OTHER, threads drawn in 0.4 s, +20 % size: both full prints visible together ~1.5 s */
  noseBadge(ctx, X, 920, R, (t - aT) / 0.3, (t - aT) / 0.4, 3, fo, 0.22);
  noseBadge(ctx, X, 1310, R, (t - bT) / 0.3, (t - bT) / 0.4, 8, fo, 0.36);
  if (t > aT) { popRings(ctx, X, 920, aT, t, R, fo * 0.8, 70); sparks(ctx, X, 920, aT + 0.05, t, 10, 7, 130, 0.55); }
  if (t > bT) { popRings(ctx, X, 1310, bT, t, R, fo * 0.8, 70); sparks(ctx, X, 1310, bT + 0.05, t, 10, 8, 130, 0.55); }
};
// ---- look closely: the camera pushes in on the nose; a gold lens shows the nose texture magnified on "CLOSELY";
// pulse on "BUMPS" / "GROOVES", gold sheen across the lens on "PATTERN", check + sparks on "UNIQUE"
FX.look = (ctx, t, sc) => {
  const cT = rv(ws(3, 'CLOSELY')), bT = rv(ws(4, 'BUMPS')), gT = rv(ws(4, 'GROOVES')), pT = rv(ws(4, 'PATTERN')), uT = rv(ws(4, 'UNIQUE')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  const X = 760, Y = 1390, R = 205, k = eBack(clamp((t - cT) / 0.4)) * (1 + 0.03 * Math.max(0, Math.sin((t - bT) * 9)) * (t > bT && t < bT + 0.35 ? 1 : 0) + 0.03 * Math.max(0, Math.sin((t - gT) * 9)) * (t > gT && t < gT + 0.35 ? 1 : 0));
  noseLens(ctx, X, Y, R, fo, k, t, (t - pT) / 0.8);
  if (t > bT) popRings(ctx, X, Y, bT, t, R, fo * 0.8, 70); if (t > gT) popRings(ctx, X, Y, gT, t, R, fo * 0.8, 70);
  if (t > uT - 0.1) { const cx = X + R * 0.72, cy = Y - R * 0.72; checkCircle(ctx, cx, cy, 48, clamp((t - uT + 0.1) / 0.5), fo); if (t > uT + 0.25) sparks(ctx, cx, cy, uT + 0.25, t, 12, 9, 150, 0.6); }
};
// ---- puppy: a 12-month ring fills two months on "TWO MONTHS" (gold "2" in the middle); a padlock shuts on "LIFE"
function monthRing(ctx, x, y, r, fill, a, k, hi) {
  if (a <= 0 || k <= 0) return; ringBadge(ctx, x, y, r, a, k); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'butt';
  for (let i = 0; i < 12; i++) { const a0 = -Math.PI / 2 + i * TAU / 12 + 0.06, a1 = a0 + TAU / 12 - 0.12, f = clamp(fill - i);
    ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(250,200,58,0.16)'; ctx.beginPath(); ctx.arc(0, 0, r - 30, a0, a1); ctx.stroke();
    if (f > 0) { ctx.strokeStyle = gold(-r, r); ctx.beginPath(); ctx.arc(0, 0, r - 30, a0, a0 + (a1 - a0) * f); ctx.stroke(); } }
  if (hi > 0) { ctx.textAlign = 'center'; ctx.globalAlpha *= clamp(hi); goldText(ctx, '2', 0, 34, 96, 0.6);
    ctx.font = `900 30px ${FONT}`; try { ctx.letterSpacing = '1px'; } catch (e) { } ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeText('MONTHS', 0, r + 46); ctx.fillStyle = gold(r + 18, r + 48); ctx.fillText('MONTHS', 0, r + 46); }
  ctx.restore();
}
FX.puppy = (ctx, t, sc) => {
  const sT = rv(GRP[5].s), tT = rv(ws(5, 'TWO')), mT = rv(ws(5, 'MONTHS')), cT = rv(ws(6, 'CHANGE')), lT = rv(ws(6, 'LIFE')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  const pT = rv(ws(5, 'PUPPY')), X = 215, Y = 1290, fill = 2 * eIO(clamp((t - pT - 0.2) / 0.6));   /* ring appears on PUPPY and fills to 2 right away (no empty black disc) */
  monthRing(ctx, X, Y, 125, fill, fo, eBack(clamp((t - pT) / 0.35)), (t - mT + 0.05) / 0.25);
  if (t > mT) { popRings(ctx, X, Y, mT, t, 125, fo, 70); sparks(ctx, X, Y - 125, mT + 0.05, t, 10, 11, 130, 0.55); }
  padlock(ctx, 865, 1290, 78, (t - cT) / 0.35, (t - lT + 0.05) / 0.25, fo);
  if (t > lT + 0.15) { popRings(ctx, 865, 1300, lT + 0.15, t, 90, fo, 70); sparks(ctx, 865, 1290, lT + 0.2, t, 12, 15, 150, 0.6); }
};
// ---- kennel clubs: the crosshair finds the nose print on the card on "NOSE PRINTS"; a gold ID card pops on "ID"
function idCard(ctx, x, y, w, h, appear, t, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  blackCard(ctx, -w / 2, -h / 2, w, h, 26);
  const px = -w / 2 + h / 2, R = h * 0.3; ctx.save(); ctx.translate(px, 0); ringBadge(ctx, 0, 0, R, 1, 1); ctx.translate(0, R * 0.04); nosePrint(ctx, R * 0.68, 1, 5, 0.3); ctx.restore();   /* nose print (not a finger print) on the ID card */
  ctx.lineCap = 'round'; for (const [yy, ww] of [[-h * 0.17, 0.42], [0, 0.34], [h * 0.17, 0.26]]) { ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(px + R + 30, yy); ctx.lineTo(px + R + 30 + w * ww, yy); ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = gold(yy - 6, yy + 6); ctx.stroke(); }
  ctx.textAlign = 'right'; goldText(ctx, 'ID', w / 2 - 26, -h / 2 + 62, 52, 0.6);
  ctx.restore();
}
FX.card = (ctx, t, sc) => {
  const pT = rv(ws(7, 'NOSE')) + 0.04, iT = rv(ws(7, 'ID')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  lockAt(ctx, t, sc, 0.44, 0.665, pT, 96, [300, 1500]);
  idCard(ctx, 265, 880, 380, 200, (t - iT) / 0.35, t, fo);
  if (t > iT) { popRings(ctx, 265, 880, iT, t, 120, fo * 0.8, 90); }
};
// ---- phone: a gold scan line sweeps the phone screen from "APPS"; the crosshair locks on the nose on the screen on
// "RECOGNIZE"; a short flash on "PHOTO"; a gold check next to the dog's head on the final "NOSE" (a match)
FX.phone = (ctx, t, sc) => {
  const aT = rv(ws(8, 'APPS')), rT = rv(ws(9, 'RECOGNIZE')) + 0.04, pT = rv(ws(9, 'PHOTO')), nT = rv(ws(9, 'NOSE')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  const [x0, y0] = camPoint(sc, t, 0.502, 0.447), [x1, y1] = camPoint(sc, t, 0.598, 0.543);
  const sa = eOut(clamp((t - aT) / 0.3)) * fo; if (sa > 0) { ctx.save(); ctx.globalAlpha *= sa; rr(ctx, x0, y0, x1 - x0, y1 - y0, 14); ctx.clip();
    const u = ((t - aT) * 0.9) % 1, yy = lerp(y0 - 20, y1 + 20, eIO(u)), g = ctx.createLinearGradient(0, yy - 40, 0, yy + 6); g.addColorStop(0, 'rgba(255,220,120,0)'); g.addColorStop(1, 'rgba(255,226,140,0.55)');
    ctx.fillStyle = g; ctx.fillRect(x0, yy - 40, x1 - x0, 46); ctx.fillStyle = 'rgba(255,236,170,0.95)'; ctx.fillRect(x0, yy, x1 - x0, 4); ctx.restore();
    rr(ctx, x0, y0, x1 - x0, y1 - y0, 14); ctx.save(); ctx.globalAlpha *= sa; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = gold(y0, y1); ctx.stroke(); ctx.restore(); }
  if (t > rT - 0.8) lockAt(ctx, t, sc, 0.55, 0.50, rT, 64, [540, 1250], 1, rT - 0.8);
  if (t > pT) burst(ctx, (x0 + x1) / 2, (y0 + y1) / 2, pT, t, 240, 0.7);
  if (t > nT - 0.1) { checkCircle(ctx, 905, 690, 56, clamp((t - nT + 0.1) / 0.5), fo); if (t > nT + 0.25) sparks(ctx, 905, 690, nT + 0.25, t, 12, 17, 150, 0.6); }
};
// ---- DIY print: three gold step badges on the right (1 food colouring, 2 paper, 3 keepsake) that fill on their words;
// the crosshair finds the nose on "NOSE"; on the keepsake image a gold frame draws itself round the print
function stepBadge(ctx, x, y, r, n, icon, on, a, t) {
  if (a <= 0) return; ringBadge(ctx, x, y, r, a, 1); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  if (on <= 0) { ctx.textAlign = 'center'; ctx.font = `900 50px ${FONT}`; ctx.fillStyle = 'rgba(250,200,58,0.45)'; ctx.fillText(String(n), 0, 18); }
  else { const k = eBack(clamp(on)); ctx.scale(k, k);
    if (icon === 'drop') goldIcon(ctx, teardropPath, 0, 6, 28, 1, 1, 0.7);
    if (icon === 'paper') { ctx.save(); ctx.rotate(-0.12); rr(ctx, -26, -32, 52, 64, 6); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = gold(-32, 32); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(-8, 2, 8, 6, 0, 0, TAU); ctx.ellipse(9, 2, 8, 6, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    if (icon === 'heart') goldIcon(ctx, heartPath, 0, 4, 30, 1, 1, 0.7);  }
  ctx.restore();
}
const STEPS = () => [[rv(ws(11, 'DAB')), 'drop'], [rv(ws(12, 'PRESS')), 'paper'], [rv(ws(13, 'KEEPSAKE')), 'heart']];
function drawSteps(ctx, t, a) {
  const sT = rv(GRP[10].s), X = 975, Y0 = 300, D = 150;
  STEPS().forEach(([on, icon], i) => { const ap = eOut(clamp((t - sT - i * 0.1) / 0.3)); if (ap <= 0) return;
    ctx.save(); ctx.translate((1 - ap) * 160, 0); stepBadge(ctx, X, Y0 + i * D, 60, i + 1, icon, (t - on) / 0.35, a * ap, t); ctx.restore();
    if (t > on && t < on + 0.8) { popRings(ctx, X, Y0 + i * D, on, t, 60, a, 50); sparks(ctx, X, Y0 + i * D, on + 0.05, t, 10, 21 + i, 120, 0.55); } });
}
FX.dab = (ctx, t, sc) => {
  const fo = 1 - seg(t, sc.t1 - 0.05, sc.t1); drawSteps(ctx, t, fo);
  const nT = rv(ws(11, 'NOSE')) + 0.04; if (t > nT - 0.7) lockAt(ctx, t, sc, 0.575, 0.455, nT, 80, [760, 1060], 1, nT - 0.7, rv(GRP[12].s) + 0.2);
};
FX.print = (ctx, t, sc) => {
  drawSteps(ctx, t, 1 - seg(t, sc.t1 - 0.2, sc.t1));
  const oT = rv(ws(13, 'ONE-OF-A-KIND')), kT = rv(ws(13, 'KEEPSAKE')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1), p = eIO(clamp((t - oT) / 0.7)); if (p <= 0) return;
  const P = [[0.343, 0.384], [0.585, 0.384], [0.585, 0.588], [0.343, 0.588]].map(([u, v]) => camPoint(sc, t, u, v));
  const per = P.map((q, i) => Math.hypot(P[(i + 1) % 4][0] - q[0], P[(i + 1) % 4][1] - q[1])), tot = per.reduce((s, v) => s + v, 0);
  const path = () => { ctx.beginPath(); let left = tot * p; ctx.moveTo(...P[0]); for (let i = 0; i < 4 && left > 0; i++) { const b = P[(i + 1) % 4], q = Math.min(1, left / per[i]); ctx.lineTo(lerp(P[i][0], b[0], q), lerp(P[i][1], b[1], q)); left -= per[i]; } };
  ctx.save(); ctx.globalAlpha *= fo; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; path(); ctx.lineWidth = 15; ctx.strokeStyle = INK; ctx.stroke(); path(); ctx.lineWidth = 8; ctx.strokeStyle = gold(P[0][1], P[2][1]); ctx.stroke(); ctx.restore();
  if (t > kT) { const cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2; burst(ctx, cx, cy, kT, t, 300, 0.5); sparks(ctx, P[1][0], P[1][1], kT, t, 14, 25, 170, 0.7); }
};
// ---- question: medallion with the nose texture and a gold "?" on "NOSE"; then a comment bubble on "COMMENTS"
FX.question = (ctx, t, sc) => {
  const t0 = rv(GRP[14].s), tq = rv(GRP[15].s), a = eOut(clamp((t - t0) / 0.3)) * (1 - seg(t, tq - 0.15, tq + 0.05)), cx = 230, cy = 1180;
  if (a > 0) { const R = 104, s = lerp(0.85, 1, eBack(clamp((t - t0) / 0.4))) * (1 + 0.02 * Math.sin(t * 3)); ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.5)'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(0, 0, R + 12, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); thumbRing(ctx, 'nose_thumb', 0, 0, R, 8);
    const qk = eBack(clamp((t - rv(ws(14, 'NOSE'))) / 0.35)); if (qk > 0) { ctx.save(); ctx.translate(R * 0.8, -R * 0.8); ctx.scale(qk, qk); ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = gold(-44, 44); ctx.stroke(); ctx.textAlign = 'center'; goldText(ctx, '?', 0, 22, 60, 0.6); ctx.restore(); }
    ctx.restore(); }
  const bk = clamp((t - tq) / 0.35); if (bk > 0) { bubble(ctx, cx, cy - 10, 280, 160, bk, t, 1);
    const ck = rv(ws(15, 'COMMENTS')); if (t > ck) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, cx, cy - 10, 200, 0.35 * Math.exp(-(t - ck) * 2.5)); ctx.restore(); } }
};
// ---- follow: gold FOLLOW pill turns into FOLLOWING; a gold padlock opens on "SECRETS"
FX.follow = (ctx, t, sc) => {
  const tf = rv(ws(16, 'FOLLOW')), ts = rv(ws(16, 'SECRETS')), k = clamp((t - tf + 0.05) / 0.3); if (k <= 0) return;
  const x = 330, y = 1470, w = 360, h = 104, pressed = clamp((t - tf - 0.35) / 0.2), s = eBack(k) * (1 - 0.06 * Math.sin(pressed * Math.PI));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 30; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = pressed >= 1 ? 'rgba(12,9,5,0.94)' : gold(-h / 2, h / 2); ctx.fill(); ctx.restore();
  rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 5; ctx.strokeStyle = gold(-h / 2, h / 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = `900 44px ${FONT}`; try { ctx.letterSpacing = '2px'; } catch (e) { }
  if (pressed < 1) { ctx.fillStyle = INK; ctx.fillText('FOLLOW', 0, 16); } else { goldText(ctx, 'FOLLOWING', 0, 16, 40); }
  ctx.restore();
  if (pressed > 0 && pressed < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 160, 0.4 * (1 - pressed)); ctx.restore(); }
  padlock(ctx, 870, 1430, 70, (t - ts + 0.3) / 0.35, 1 - clamp((t - ts) / 0.3), 1);
  if (t > ts + 0.1) { burst(ctx, 870, 1420, ts + 0.1, t, 220, 0.6); sparks(ctx, 870, 1410, ts + 0.1, t, 12, 13, 170, 0.6); }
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
