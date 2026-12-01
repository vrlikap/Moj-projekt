// ===== scenes: Dog Imperium tears-of-joy video (Shiba Inu, Japan) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 33.58;                               // last word "feels." ends 33.55 (voice file 33.71)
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
  { key: 'hook',     img: 'hook',        g: 0,  cam: { s: [1.00, 1.10], p: [.49, .40] }, capY: 205 },
  { key: 'measure',  img: 'tatami',      g: 2,  cam: { s: [1.02, 1.08], p: [.25, .70] }, capY: 200 },
  { key: 'left',     img: 'wait',        g: 3,  cam: { s: [1.02, 1.08], p: [.68, .55] }, capY: 200 },
  { key: 'back',     img: 'reunion',     g: 4,  cam: { s: [1.02, 1.09], p: [.65, .47] } },
  { key: 'only',     img: 'neighbor',    g: 6,  cam: { s: [1.02, 1.07], p: [.48, .55] } },
  { key: 'reason',   img: 'gaze',        g: 8,  cam: { s: [1.02, 1.09], p: [.52, .37] }, capY: 200 },
  { key: 'drops',    img: 'eyes',        g: 10, cam: { s: [1.12, 1.19], p: [.333, .495] }, capY: 200 },
  { key: 'twist',    img: 'tatami_blur', g: 11, cam: { s: [1.03, 1.08], p: [.5, .5] } },
  { key: 'closer',   img: 'closer',      g: 14, cam: { s: [1.04, 1.12], p: [.50, .27] }, capY: 200 },
  { key: 'question', img: 'dusk',        g: 15, cam: { s: [1.02, 1.08], p: [.55, .60] } },
  { key: 'follow',   img: 'wet2',        g: 17, cam: { s: [1.02, 1.09], p: [.5, .25] } },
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
const FULL = { 0: ['TEAR', 'UP'], 1: ['NOT', 'SADNESS'], 9: ['OXYTOCIN'], 11: ['TWIST'] };
const isFull = (g, wd) => wd.k === 4 || (wd.k === 1 && (FULL[g] || []).includes(wd.t.replace(/[.,:;?!]/g, '')));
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
// tear meter: a tall gold-rimmed vial; gold "tear" liquid up to lvl (0..1); dashed ghost mark of an earlier level
function tearMeter(ctx, x, top, bot, lvl, a, t, ghost = -1, ghostA = 0, sc = 1) {
  if (a <= 0) return; const w = 76, h = bot - top; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, (top + bot) / 2); ctx.scale(sc, sc); ctx.translate(-x, -(top + bot) / 2);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; rr(ctx, x - w / 2, top, w, h, w / 2); ctx.fillStyle = 'rgba(12,9,5,0.9)'; ctx.fill(); ctx.restore();
  // liquid with a gently moving surface
  const ly = bot - 12 - (h - 24) * clamp(lvl);
  if (lvl > 0.002) { ctx.save(); rr(ctx, x - w / 2 + 9, top + 9, w - 18, h - 18, (w - 18) / 2); ctx.clip();
    ctx.beginPath(); ctx.moveTo(x - w / 2, bot); for (let i = 0; i <= 12; i++) { const xx = x - w / 2 + i * w / 12; ctx.lineTo(xx, ly + Math.sin(t * 3.2 + i * 0.9) * 3.5); } ctx.lineTo(x + w / 2, bot); ctx.closePath();
    ctx.shadowColor = 'rgba(255,205,70,0.7)'; ctx.shadowBlur = 18; ctx.fillStyle = gold(ly, bot); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,250,225,0.35)'; ctx.fillRect(x - w / 2 + 16, ly + 8, 8, Math.max(0, bot - ly - 30)); ctx.restore(); }
  // rim + scale ticks on the left
  rr(ctx, x - w / 2, top, w, h, w / 2); ctx.lineWidth = 6; ctx.strokeStyle = gold(top, bot); ctx.stroke();
  for (let i = 1; i <= 4; i++) { const yy = bot - 12 - (h - 24) * i / 5; ctx.strokeStyle = gold(yy - 2, yy + 2); ctx.lineWidth = i % 2 ? 2.5 : 4; ctx.beginPath(); ctx.moveTo(x - w / 2 - 8, yy); ctx.lineTo(x - w / 2 - (i % 2 ? 22 : 34), yy); ctx.stroke(); }
  // ghost (earlier level): dashed gold line across the vial
  if (ghost >= 0 && ghostA > 0) { const gy = bot - 12 - (h - 24) * ghost; ctx.save(); ctx.globalAlpha *= ghostA; ctx.setLineDash([12, 9]); ctx.lineWidth = 4; ctx.strokeStyle = '#FFF4CC';
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 14, gy); ctx.lineTo(x + w / 2 + 14, gy); ctx.stroke(); ctx.restore(); }
  // teardrop emblem on top
  goldIcon(ctx, teardropPath, x, top - 46, 22, 1, 1, 0.8);
  ctx.restore();
  return ly;
}
// ---- hook: the gold crosshair searches from frame 0 and locks on the eye at "TEAR"; a dashed gold line runs from the
// real tear to a badge; the gold teardrop in the badge turns into a heart on "SADNESS" (it's joy, not sadness)
const EYE = [0.333, 0.495];                           // eye of the close-up used in the eye-drops scene
// hook photo (owner's point of view): both eyes and the tears on them
const H_EYE = [0.583, 0.403], H_TEARS = [[0.413, 0.412], [0.578, 0.411]];
FX.hook = (ctx, t, sc) => {
  const [ex, ey] = camPoint(sc, t, ...H_EYE), T = H_TEARS.map(p => camPoint(sc, t, ...p)), [tx, ty] = T[1], fadeOut = 1 - seg(t, sc.t1 - 0.3, sc.t1 - 0.05);
  const lockT = rv(ws(0, 'TEAR')) + 0.04, u = clamp(t / lockT);
  const cx = lerp(760, ex, eIO(u)) + Math.sin(t * 6.4) * 60 * (1 - u), cy = lerp(1380, ey, eIO(u)) + Math.cos(t * 5.1) * 55 * (1 - u);
  const bt = t - lockT; let blink = 1; if (bt > 0 && bt < 0.6) blink = Math.sin(bt / 0.6 * 3 * TAU) > -0.2 ? 1 : 0.25;
  const catchT = rv(GRP[1].s), cha = 1 - seg(t, catchT + 0.1, catchT + 0.45);   // crosshair steps back for the catch
  // OPEN crosshair on ONE eye (the right one, with its tear): no centre dot, so the eye and the tear stay visible
  crosshair(ctx, cx, cy, 96, eOut(clamp((t - lockT + 0.06) / 0.2)), t, fadeOut * blink * cha, true);
  if (bt > 0) { popRings(ctx, ex, ey, lockT, t, 105, 0.7 * fadeOut * cha);   // rings go OUTWARD from the crosshair, never over the eyes
    // the real tears glint, one after the other
    T.forEach(([sx, sy], i) => { const gt = t - (lockT + 0.12 + i * 0.12); if (gt > 0 && gt < 0.7) { const e = gt / 0.7; sparkle(ctx, sx, sy + 4, 34 * Math.sin(e * Math.PI), Math.sin(e * Math.PI) * fadeOut, e * 1.4); } }); }
  // catch: dashed line from the tear to a badge; teardrop -> heart on "SADNESS"
  const BX = 935, BY = 1300, la = eOut(clamp((t - catchT + 0.05) / 0.3));
  if (la > 0) { ctx.save(); ctx.globalAlpha *= fadeOut; ctx.setLineDash([16, 11]); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.strokeStyle = INK;
    const x1 = lerp(tx, BX - 70, la), y1 = lerp(ty + 20, BY - 60, la);
    ctx.beginPath(); ctx.moveTo(tx, ty + 20); ctx.lineTo(x1, y1); ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = gold(ty, BY); ctx.stroke(); ctx.restore(); }
  const bk = clamp((t - catchT - 0.15) / 0.3), sadT = rv(ws(1, 'SADNESS')), m = clamp((t - sadT) / 0.32);
  if (bk > 0) { ringBadge(ctx, BX, BY, 92, fadeOut, eBack(bk));
    const pulse = t > sadT + 0.32 ? 1 + 0.05 * Math.sin((t - sadT) * 6) : 1;
    goldIcon(ctx, teardropPath, BX, BY + 6, 40, fadeOut * (1 - eOut(m)), eBack(bk) * (1 - 0.5 * m));
    goldIcon(ctx, heartPath, BX, BY + 4, 50, fadeOut, eBack(m) * pulse, 1, true);   // RED heart (agreed)
    if (t > sadT) { popRings(ctx, BX, BY, sadT + 0.1, t, 70, fadeOut); sparks(ctx, BX, BY, sadT + 0.1, t, 14, 3, 200, 0.7); burst(ctx, BX, BY, sadT + 0.05, t, 220, 0.5); } }
};
// ---- measure: a tear meter appears; at "TEARS" the gold liquid fills to the normal level ("at home")
FX.measure = (ctx, t, sc) => {
  const t0 = rv(GRP[2].s) + 0.1, a = eOut(clamp((t - t0) / 0.3)), tT = rv(ws(2, 'TEARS')), lv = 0.32 * eIO(clamp((t - tT) / 0.7));
  const ly = tearMeter(ctx, 190, 690, 1090, lv, a, t, -1, 0, lerp(0.85, 1, eBack(clamp((t - t0) / 0.35))));
  // "home" marker: small gold house icon on the level
  const hk = eBack(clamp((t - rv(ws(2, 'HOME'))) / 0.3)); if (hk > 0 && ly) { ctx.save(); ctx.translate(290, ly); ctx.scale(hk, hk); ringBadge(ctx, 0, 0, 40, 1);
    ctx.fillStyle = gold(-20, 20); ctx.beginPath(); ctx.moveTo(-20, -2); ctx.lineTo(0, -20); ctx.lineTo(20, -2); ctx.lineTo(14, -2); ctx.lineTo(14, 18); ctx.lineTo(-14, 18); ctx.lineTo(-14, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = INK; ctx.fillRect(-5, 6, 10, 12); ctx.restore(); }
};
// ---- left: the clock runs 5 to 6 hours while the dog waits at the door
FX.left = (ctx, t, sc) => {
  const t0 = rv(GRP[3].s) + 0.05, a = eOut(clamp((t - t0) / 0.3)) * (1 - seg(t, sc.t1 - 0.12, sc.t1)); if (a <= 0) return;
  const tL = rv(ws(3, 'LEFT')), tH = rv(ws(3, 'HOURS')) - 0.05, p = 0.5 * eIO(clamp((t - tL) / (tH - tL)));
  const k = lerp(0.8, 1, eBack(clamp((t - t0) / 0.4))), x = 205, y = 880;   // over the left window, clear of the dog and the pagoda
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); clockW(ctx, 0, 0, 150, p, a, { hi: eOut(clamp((t - tH) / 0.3)) }); ctx.restore();   // 12 3 6 9; the 6 lights up when the hand gets there
  if (t > tH) { sparks(ctx, x, y + 88 * k, tH, t, 10, 9, 120, 0.6); popRings(ctx, x, y, tH, t, 150, a * 0.7); }   // spark on the 6
};
// ---- back: the same meter, ghost of the "home" level; at "MORE TEARS" the liquid rises well above it
FX.back = (ctx, t, sc) => {
  const t0 = sc.t0 + 0.05, a = eOut(clamp((t - t0) / 0.3)) * (1 - seg(t, sc.t1 - 0.12, sc.t1)), tM = rv(ws(5, 'MORE'));
  const lv = 0.32 + 0.5 * eIO(clamp((t - tM) / 0.8));
  tearMeter(ctx, 110, 600, 960, lv, a, t, 0.32, eOut(clamp((t - tM) / 0.3)), 1);
  if (t > tM + 0.55) { const tp = tM + 0.55; sparks(ctx, 110, 960 - 12 - 336 * 0.82, tp, t, 12, 15, 170, 0.6); }
  // up arrow next to the vial
  const ak = eBack(clamp((t - tM - 0.25) / 0.3)); if (ak > 0) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(205, 700); ctx.scale(ak, ak);
    ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(30, 0); ctx.lineTo(12, 0); ctx.lineTo(12, 34); ctx.lineTo(-12, 34); ctx.lineTo(-12, 0); ctx.lineTo(-30, 0); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.7)'; ctx.shadowBlur = 18; ctx.fillStyle = gold(-38, 34); ctx.fill(); ctx.restore(); ctx.restore(); }
};
// ---- only: two cards. OWNER: the tear bar rises. OTHERS: the bar stays flat ("nothing changed")
function barCard(ctx, x, y, w, h, label, lvl, a, t, hi) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; blackCard(ctx, x, y, w, h, 34);
  ctx.textAlign = 'left'; edgeText(ctx, label, x + 34, y + 66, 44, 6);
  const bx = x + 34, by = y + 98, bw = w - 68, bh = 30;
  rr(ctx, bx, by, bw, bh, bh / 2); ctx.fillStyle = 'rgba(48,38,26,1)'; ctx.fill();
  if (lvl > 0.01) { ctx.save(); rr(ctx, bx, by, bw * lvl, bh, bh / 2); ctx.shadowColor = `rgba(255,205,70,${0.5 + 0.4 * hi})`; ctx.shadowBlur = 16 + 14 * hi; ctx.fillStyle = gold(by, by + bh); ctx.fill(); ctx.restore(); }
  rr(ctx, bx, by, bw, bh, bh / 2); ctx.lineWidth = 3; ctx.strokeStyle = gold(by, by + bh); ctx.stroke();
  goldIcon(ctx, teardropPath, x + w - 50, y + 50, 18, 1, 1, 0.6);
  ctx.restore();
}
FX.only = (ctx, t, sc) => {
  const tO = rv(ws(6, 'OWNER')), tP = rv(ws(7, 'OTHER')), tN = rv(ws(7, 'NOTHING'));
  const a1 = eOut(clamp((t - sc.t0 - 0.1) / 0.3)), a2 = eOut(clamp((t - tP + 0.05) / 0.3));
  const l1 = 0.3 + 0.7 * eIO(clamp((t - tO) / 0.6)), up = clamp((t - tO) / 0.6);
  const CY = 1425;   // cards on the empty stone path, below the dog's paws
  barCard(ctx, 70, CY, 455, 165, 'OWNER', l1, a1, t, up);
  if (t > tO + 0.6) sparks(ctx, 70 + 34 + (455 - 68) * 0.97, CY + 113, tO + 0.6, t, 10, 19, 140, 0.55);
  barCard(ctx, 555, CY, 455, 165, 'OTHERS', 0.3, a2, t, 0);
  // (no "=" stamp: removed at the user's request; the flat bar says "nothing changed" on its own)
};
// ---- reason: the oxytocin molecule draws itself (9 gold beads: a ring of 6 and a tail of 3); on "LOVE HORMONE"
// gold particles flow from it into a heart between the dog and the owner
const MOL = (() => { const p = []; for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + i * TAU / 6; p.push([Math.cos(an) * 74, Math.sin(an) * 74]); }
  p.push([74 * Math.cos(Math.PI / 6) + 62, 74 * Math.sin(Math.PI / 6) + 36], [74 * Math.cos(Math.PI / 6) + 62, 74 * Math.sin(Math.PI / 6) + 108], [74 * Math.cos(Math.PI / 6) + 124, 74 * Math.sin(Math.PI / 6) + 144]); return p; })();
FX.reason = (ctx, t, sc) => {
  const tX = rv(ws(9, 'OXYTOCIN')), tL = rv(ws(9, 'LOVE')), fo = 1 - seg(t, sc.t1 - 0.15, sc.t1), MX = 205, MY = 760;
  const p = eIO(clamp((t - tX + 0.05) / 0.75)); if (p <= 0) return;
  ctx.save(); ctx.globalAlpha *= fo; ctx.translate(MX, MY);
  const ring = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], tail = [[1, 6], [6, 7], [7, 8]], bonds = ring.concat(tail);
  const draw = (lw, col) => { ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.strokeStyle = col; bonds.forEach(([i, j], k) => { const q = clamp(p * bonds.length - k); if (q <= 0) return;
    ctx.beginPath(); ctx.moveTo(...MOL[i]); ctx.lineTo(lerp(MOL[i][0], MOL[j][0], q), lerp(MOL[i][1], MOL[j][1], q)); ctx.stroke(); }); };
  draw(13, INK); draw(6, gold(-80, 150));
  MOL.forEach(([x, y], i) => { const q = clamp(p * 9 - i); if (q <= 0) return; const r = 15 * eBack(q); ctx.beginPath(); ctx.arc(x, y, r + 3, 0, TAU); ctx.fillStyle = INK; ctx.fill();
    ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = gold(y - r, y + r); ctx.fill(); ctx.restore(); });
  ctx.restore();
  if (t > tX + 0.75) sparks(ctx, MX, MY, tX + 0.75, t, 10, 23, 150, 0.55);
  // particles flow molecule -> heart, heart pops on "LOVE"
  const hx = 505, hy = 606;   // above the dog's head, under the caption
  for (let i = 0; i < 14; i++) { const u = ((t - tL + 0.35) * 0.9 + i / 14) % 1; if (t < tL - 0.35) break; const ph = clamp((t - tL + 0.35) / 0.4);
    const x = lerp(MX + 60, hx, eIO(u)) + Math.sin(u * 6 + i) * 30 * (1 - u), y = lerp(MY - 20, hy, eIO(u)) - Math.sin(u * Math.PI) * 120;
    glowDot(ctx, x, y, 12 * (1 - u) + 4, ph * fo * 0.9 * Math.sin(u * Math.PI)); }
  const hk = eBack(clamp((t - tL) / 0.35)), beat = t > tL + 0.35 ? 1 + 0.07 * Math.max(0, Math.sin((t - tL) * 7.5)) : 1;
  goldIcon(ctx, heartPath, hx, hy, 52, fo, hk * beat, 1, true); if (t > tL) { popRings(ctx, hx, hy, tL + 0.05, t, 55, fo); burst(ctx, hx, hy, tL, t, 200, 0.45); }
};
// ---- drops: a gold eye dropper lets one drop fall into the eye on "DROPS"; the tear meter rises on "INCREASED"
function dropper(ctx, x, y, s, a) {   // tip at (x, y). Black rubber bulb + black collar (gold edges), dark glass tube with gold edge: the GOLD drop stands out
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(0.14); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const tube = () => { ctx.beginPath(); ctx.moveTo(-s * 0.17, -s * 1.2); ctx.lineTo(s * 0.17, -s * 1.2); ctx.lineTo(s * 0.06, -s * 0.04); ctx.lineTo(-s * 0.06, -s * 0.04); ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24; tube(); ctx.fillStyle = 'rgba(14,10,5,0.78)'; ctx.fill(); ctx.restore();
  ctx.save(); tube(); ctx.clip(); ctx.fillStyle = gold(-s * 0.3, 0); ctx.fillRect(-s, -s * 0.3, s * 2, s); ctx.restore();       // a little gold liquid at the tip
  tube(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 3.5; ctx.strokeStyle = gold(-s * 1.2, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,225,0.35)'; ctx.fillRect(-s * 0.09, -s * 1.1, s * 0.04, s * 0.55);                                // glass reflection
  rr(ctx, -s * 0.28, -s * 1.38, s * 0.56, s * 0.2, s * 0.06); ctx.fillStyle = '#17110A'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = gold(-s * 1.38, -s * 1.18); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -s * 1.78, s * 0.3, s * 0.42, 0, 0, TAU);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; const bg = ctx.createRadialGradient(-s * 0.1, -s * 1.95, s * 0.04, 0, -s * 1.78, s * 0.45); bg.addColorStop(0, '#3A2E22'); bg.addColorStop(0.55, '#14100B'); bg.addColorStop(1, '#070503'); ctx.fillStyle = bg; ctx.fill(); ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = gold(-s * 2.2, -s * 1.38); ctx.stroke();                                                    // black rubber bulb, thin gold edge
  ctx.fillStyle = 'rgba(255,245,220,0.22)'; ctx.beginPath(); ctx.ellipse(-s * 0.11, -s * 1.92, s * 0.06, s * 0.14, -0.3, 0, TAU); ctx.fill();
  ctx.restore();
}
FX.drops = (ctx, t, sc) => {
  const [ex, ey] = camPoint(sc, t, ...EYE), tG = rv(ws(10, 'GOT')), tD = rv(ws(10, 'DROPS')), tI = rv(ws(10, 'INCREASED')), fo = 1 - seg(t, sc.t1 - 0.15, sc.t1);
  const din = eOut(clamp((t - tG) / 0.4)) * (1 - eIO(clamp((t - tD - 0.7) / 0.35)));
  const dx = ex + 18, dy = ey - 150 - (1 - din) * 140; dropper(ctx, dx, dy, 100, din * fo);
  // the drop: forms at the tip, falls into the eye
  const fu = (t - tD) / 0.32; if (fu > -0.4 && fu < 1) { const yy = fu < 0 ? dy + 8 : lerp(dy + 8, ey - 18, eIn(clamp(fu))), k = fu < 0 ? (fu + 0.4) / 0.4 : 1;
    goldIcon(ctx, teardropPath, dx + 2, yy, 15 * k, fo, 1, 0.9); }
  if (t > tD + 0.32) { ripples(ctx, ex, ey, tD + 0.32, t, 0.9 * fo, 0.6, 0.6); sparks(ctx, ex, ey, tD + 0.32, t, 10, 27, 150, 0.55); }
  // meter on the dark floor at the right: rises on "INCREASED"
  const ma = eOut(clamp((t - tD - 0.2) / 0.3)) * fo, lv = 0.32 + 0.5 * eIO(clamp((t - tI) / 0.7));
  tearMeter(ctx, 960, 1140, 1500, lv, ma, t, 0.32, eOut(clamp((t - tI) / 0.3)), 1);
  if (t > tI + 0.7) sparks(ctx, 960, 1500 - 12 - 336 * 0.82, tI + 0.7, t, 12, 29, 160, 0.6);
};
// ---- twist: two photos of the same dog, dry eyes vs teary eyes; people want to care for the teary one (gold heart)
function photoCard(ctx, key, x, y, w, h, a, k, hi, dim, t) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
  { const sh = shadowSprite(`pc|${w}|${h}`, w, h, 40, 'rgba(0,0,0,0.6)', c => rr(c, 0, 0, w, h, 26)); if (hi < 1) { ctx.save(); ctx.globalAlpha *= 1 - hi; ctx.drawImage(sh.c, x - sh.pad, y - sh.pad); ctx.restore(); }
    if (hi > 0) { const gl = shadowSprite(`pcg|${w}|${h}`, w, h, 60, 'rgba(255,205,70,0.7)', c => rr(c, 0, 0, w, h, 26)); ctx.save(); ctx.globalAlpha *= hi; ctx.drawImage(gl.c, x - gl.pad, y - gl.pad); ctx.restore(); } }
  rr(ctx, x, y, w, h, 26); ctx.fillStyle = 'rgba(12,9,5,0.96)'; ctx.fill();
  ctx.save(); rr(ctx, x + 12, y + 12, w - 24, h - 24, 16); ctx.clip(); const im = IMG[key];
  if (im) { const s = Math.max((w - 24) / im.width, (h - 24) / im.height) * 1.5, iw = im.width * s, ih = im.height * s; ctx.drawImage(im, x + w / 2 - iw / 2, y + 12 + (h - 24) * 0.42 - ih * 0.40, iw, ih); /* whole head incl. ears */ }
  if (dim > 0) { ctx.fillStyle = `rgba(8,6,3,${0.55 * dim})`; ctx.fillRect(x, y, w, h); }
  ctx.restore();
  rr(ctx, x, y, w, h, 26); ctx.lineWidth = 6 + 3 * hi; ctx.strokeStyle = gold(y, y + h); ctx.stroke();
  ctx.restore();
}
FX.twist = (ctx, t, sc) => {
  const tT = rv(ws(11, 'TWIST')), tP = rv(ws(12, 'PHOTOS')), tE = rv(ws(12, 'TEARY')), tC = rv(ws(13, 'CARE')), tM = rv(ws(13, 'MORE'));
  const Y = 690, PW = 420, PH = 640, L = 90, R = 570;
  const flipIn = (t0) => clamp((t - t0) / 0.4);
  const f1 = flipIn(tT - 0.05), f2 = flipIn(tT + 0.12);
  const hi = eOut(clamp((t - tE) / 0.35)), dim = hi;
  // flip in (scale x), then the teary one grows a little
  for (const [key, x, f, isWet] of [['dry2', L, f1, false], ['wet2', R, f2, true]]) { if (f <= 0) continue;
    ctx.save(); ctx.translate(x + PW / 2, Y + PH / 2); ctx.scale(Math.max(0.02, eOut(f)), 1); ctx.translate(-(x + PW / 2), -(Y + PH / 2));
    photoCard(ctx, key, x, Y, PW, PH, eOut(clamp(f * 2)), isWet ? 1 + 0.05 * hi : 1 - 0.04 * hi, isWet ? hi : 0, isWet ? 0 : dim * 0.8, t); ctx.restore();
    // small tags under the photos
    const ta = eOut(clamp((t - tP) / 0.3)); if (ta > 0) { ctx.save(); ctx.globalAlpha *= ta * (isWet ? 1 : 1 - 0.45 * dim); ctx.textAlign = 'center';
      if (isWet) goldText(ctx, 'TEARY EYES', x + PW / 2, Y + PH + 70 + 14 * hi, 40, 0.5 + 0.3 * hi); else edgeText(ctx, 'DRY EYES', x + PW / 2, Y + PH + 70, 40, 6); ctx.restore(); } }
  if (t > tE) { const [gx, gy] = [R + PW / 2, Y + 215]; sparkle(ctx, gx - 57, gy, 30 * Math.sin(clamp((t - tE) / 0.6) * Math.PI), Math.sin(clamp((t - tE) / 0.6) * Math.PI), t); sparkle(ctx, gx + 66, gy, 30 * Math.sin(clamp((t - tE - 0.1) / 0.6) * Math.PI), Math.sin(clamp((t - tE - 0.1) / 0.6) * Math.PI), t); }
  // gold heart badge on the teary photo at "CARE", then little hearts rise on "MORE"
  const hk = eBack(clamp((t - tC) / 0.35)), HX = R + PW - 55, HY = Y + 12;   // pinned on the photo's corner, inside the screen: badge and its rings fully visible
  if (hk > 0) { ringBadge(ctx, HX, HY, 64, 1, hk); goldIcon(ctx, heartPath, HX, HY + 2, 34, 1, hk * (1 + 0.06 * Math.max(0, Math.sin((t - tC) * 7.5))), 1, true); if (t > tC) { sparks(ctx, HX, HY, tC + 0.1, t, 12, 31, 110, 0.6); popRings(ctx, HX, HY, tC + 0.05, t, 64, 1, 50); } }
  for (let i = 0; i < 6; i++) { const u = (t - tM - i * 0.09) / 1.1; if (u < 0 || u > 1) continue; const x = R + 60 + hash(i * 7.3) * (PW - 120) + Math.sin(u * 5 + i) * 14, y = Y + PH * 0.75 - u * PH * 0.7;
    goldIcon(ctx, heartPath, x, y, 14 + 6 * hash(i), Math.sin(u * Math.PI), 1, 0.6, true); }
};
// ---- closer: a gold glow on the dog's eye and on the owner's face; a thin gold line joins them; heart on "CLOSER"
FX.closer = (ctx, t, sc) => {
  const tT = rv(ws(14, 'TEARS')), tB = rv(ws(14, 'BRING')), tC = rv(ws(14, 'CLOSER')), fo = 1 - seg(t, sc.t1 - 0.15, sc.t1);
  const D = camPoint(sc, t, 0.556, 0.445), O = camPoint(sc, t, 0.468, 0.366), Hh = camPoint(sc, t, 0.611, 0.323);   // dog's eye, owner's smiling face, heart above and between them (new 'closer' photo)
  const ga = eOut(clamp((t - tT) / 0.3)) * fo; if (ga <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, D[0], D[1], 34 + 5 * Math.sin(t * 4), 0.32 * ga); glowDot(ctx, O[0], O[1], 34 + 5 * Math.sin(t * 4 + 1), 0.32 * ga); ctx.restore();
  const lp = eIO(clamp((t - tB) / 0.6)); if (lp > 0) { ctx.save(); ctx.globalAlpha *= fo; ctx.lineCap = 'round'; ctx.setLineDash([14, 10]);
    const P = [D, Hh, O], seg2 = (u) => { const k = u * 2, i = Math.min(1, Math.floor(k)), f = k - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; };
    for (const [lw, col] of [[9, INK], [4.5, gold(Hh[1], D[1])]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(...D); for (let i = 1; i <= 40; i++) ctx.lineTo(...seg2(i / 40 * lp)); ctx.stroke(); }
    ctx.restore(); }
  const hk = eBack(clamp((t - tC) / 0.35)), beat = t > tC + 0.35 ? 1 + 0.07 * Math.max(0, Math.sin((t - tC) * 7.5)) : 1;
  if (hk > 0) { ringBadge(ctx, Hh[0], Hh[1], 70, fo, hk); goldIcon(ctx, heartPath, Hh[0], Hh[1] + 2, 38, fo, hk * beat, 1, true); }
  if (t > tC) { popRings(ctx, Hh[0], Hh[1], tC + 0.05, t, 70, fo); sparks(ctx, Hh[0], Hh[1], tC + 0.1, t, 14, 33, 190, 0.7); burst(ctx, Hh[0], Hh[1], tC, t, 220, 0.45); }
};
// ---- question: medallion with the teary eye and a gold "?" (on "WET"); then a comment bubble on "comments"
FX.question = (ctx, t, sc) => {
  const t0 = rv(GRP[15].s), tq = rv(GRP[16].s), a = eOut(clamp((t - t0) / 0.3)) * (1 - seg(t, tq - 0.15, tq + 0.05)), cx = 555, cy = 1245;
  if (a > 0) { const R = 112, s = lerp(0.85, 1, eBack(clamp((t - t0) / 0.4))) * (1 + 0.02 * Math.sin(t * 3)); ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.5)'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(0, 0, R + 12, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); thumbRing(ctx, 'eye_thumb', 0, 0, R, 8);
    const qk = eBack(clamp((t - rv(ws(15, 'WET'))) / 0.35)); if (qk > 0) { ctx.save(); ctx.translate(R * 0.8, -R * 0.8); ctx.scale(qk, qk); ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = gold(-44, 44); ctx.stroke(); ctx.textAlign = 'center'; goldText(ctx, '?', 0, 22, 60, 0.6); ctx.restore(); }
    ctx.restore(); }
  const bk = clamp((t - tq) / 0.35); if (bk > 0) { bubble(ctx, cx, cy - 10, 300, 170, bk, t, 1);
    const ck = rv(ws(16, 'COMMENTS')); if (t > ck) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, cx, cy - 10, 220, 0.35 * Math.exp(-(t - ck) * 2.5)); ctx.restore(); } }
};
// ---- follow: gold FOLLOW pill turns into FOLLOWING; a gold heart on "FEELS"
FX.follow = (ctx, t, sc) => {
  const tf = rv(ws(17, 'FOLLOW')), ts = rv(ws(17, 'FEELS')), k = clamp((t - tf + 0.05) / 0.3); if (k <= 0) return;
  const x = 400, y = 1440, w = 360, h = 104, pressed = clamp((t - tf - 0.35) / 0.2), s = eBack(k) * (1 - 0.06 * Math.sin(pressed * Math.PI));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 30; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = pressed >= 1 ? 'rgba(12,9,5,0.94)' : gold(-h / 2, h / 2); ctx.fill(); ctx.restore();
  rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 5; ctx.strokeStyle = gold(-h / 2, h / 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = `900 44px ${FONT}`; try { ctx.letterSpacing = '2px'; } catch (e) { }
  if (pressed < 1) { ctx.fillStyle = INK; ctx.fillText('FOLLOW', 0, 16); } else { goldText(ctx, 'FOLLOWING', 0, 16, 40); }
  ctx.restore();
  if (pressed > 0 && pressed < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 160, 0.4 * (1 - pressed)); ctx.restore(); }
  const hk = eBack(clamp((t - ts + 0.1) / 0.35)); if (hk > 0) { ringBadge(ctx, 780, 1440, 66, 1, hk); goldIcon(ctx, heartPath, 780, 1442, 34, 1, hk * (1 + 0.06 * Math.max(0, Math.sin((t - ts) * 7.5))), 1, true); }
  if (t > ts + 0.15) sparks(ctx, 780, 1440, ts + 0.15, t, 12, 13, 170, 0.6);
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
