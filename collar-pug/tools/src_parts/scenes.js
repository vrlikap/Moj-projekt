// ===== scenes: Dog Imperium collar / leash-tug video (pug, Beijing) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 29.54;                               // last word "safe." ends 29.52 (voice file 29.63)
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
  { key: 'hook',     img: 'hook',    g: 0,  cam: { s: [1.00, 1.05], p: [.52, .60] }, capY: 205 },
  { key: 'eyes',     img: 'eyes',    g: 1,  cam: { s: [1.02, 1.14], p: [.45, .50] }, capY: 205 },
  { key: 'pull',     img: 'pull',    g: 4,  cam: { s: [1.02, 1.08], p: [.40, .62] } },
  { key: 'jerk',     img: 'jerk',    g: 7,  cam: { s: [1.00, 1.05], p: [.46, .52] } },
  { key: 'harness',  img: 'harness', g: 8,  cam: { s: [1.02, 1.12], p: [.56, .58] } },
  { key: 'tag',      img: 'tag',     g: 11, cam: { s: [1.04, 1.10], p: [.43, .60] } },
  { key: 'loose',    img: 'loose',   g: 12, cam: { s: [1.02, 1.07], p: [.60, .62] } },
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
const FULL = { 1: ['EYES'], 3: ['FIFTY', 'PERCENT'], 6: ['INJURY'] };   // + the green words HARNESS, LOOSE, SAFE = 6 full effects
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
// ===== collar / leash-tug video (pug, Beijing): eye-pressure gauge, 7 collars, pull vs jerk, neck -> chest, loose leash =====
const IP = (sc, t, pts) => pts.map(([u, v]) => camPoint(sc, t, u, v));
function strokeGold(ctx, path, lw, y0, y1, a = 1) {   // black edge + gold line, like the gold letters
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(); ctx.lineWidth = lw + 7; ctx.strokeStyle = INK; ctx.stroke(); path(); ctx.lineWidth = lw; ctx.strokeStyle = gold(y0, y1); ctx.stroke(); ctx.restore();
}
function partialPath(ctx, P, p) {   // polyline drawn up to fraction p of its length
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let left = tot * clamp(p); ctx.beginPath(); ctx.moveTo(...P[0]); let end = P[0];
  for (let i = 1; i < P.length && left > 0; i++) { const q = Math.min(1, left / L[i - 1]); end = [lerp(P[i - 1][0], P[i][0], q), lerp(P[i - 1][1], P[i][1], q)]; ctx.lineTo(...end); left -= L[i - 1]; }
  return end;
}
function traceEllipse(ctx, x, y, rx, ry, rot, p, a = 1) {   // gold ellipse that draws itself round an object
  if (p <= 0 || a <= 0) return; const path = () => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, -Math.PI * 0.6, -Math.PI * 0.6 + TAU * eIO(clamp(p))); };
  strokeGold(ctx, path, 7, y - ry, y + ry, a);
}
// gold collar icon: a ring seen at an angle, buckle in front, a round tag below
function collarIcon(ctx, s) {
  ctx.save(); ctx.lineCap = 'round';
  for (const [lw, col] of [[s * 0.34, INK], [s * 0.22, gold(-s, s)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.ellipse(0, -s * 0.1, s * 0.82, s * 0.42, 0, 0, TAU); ctx.stroke(); }
  ctx.lineWidth = s * 0.08; ctx.strokeStyle = INK; rr(ctx, s * 0.12, s * 0.12, s * 0.34, s * 0.3, 4); ctx.fillStyle = gold(0, s * 0.5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-s * 0.15, s * 0.62, s * 0.2, 0, TAU); ctx.fillStyle = gold(s * 0.4, s * 0.8); ctx.fill(); ctx.lineWidth = s * 0.07; ctx.stroke();
  ctx.restore();
}
// gold harness icon: neck loop and chest loop joined by the back strap, D-ring for the leash on top
function harnessIcon(ctx, s) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const path = () => { ctx.beginPath(); ctx.ellipse(0, -s * 0.48, s * 0.46, s * 0.2, 0, 0, TAU); ctx.moveTo(s * 0.8, s * 0.32); ctx.ellipse(0, s * 0.32, s * 0.8, s * 0.32, 0, 0, TAU);
    ctx.moveTo(0, -s * 0.68); ctx.lineTo(0, s * 0.0); };
  for (const [lw, col] of [[s * 0.3, INK], [s * 0.18, gold(-s, s)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; path(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 0.15, 0, TAU); ctx.lineWidth = s * 0.16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * 0.08; ctx.strokeStyle = gold(-s * 0.4, 0); ctx.stroke();
  ctx.restore();
}
function iconBadge(ctx, icon, x, y, r, appear, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + r * 0.06); ctx.scale(k, k); icon(ctx, r * 0.66); ctx.restore();
}
// pressure gauge: black disc, gold dial; the gold needle rises to +50 %
function gauge(ctx, x, y, r, p, appear, label, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  const A0 = Math.PI * 0.86, A1 = Math.PI * 2.14, R = r * 0.6, an = lerp(A0, A1, clamp(p) * 0.5 / 0.6);   // dial 0 .. +60 %, needle stops at +50 %
  ctx.lineCap = 'butt'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(250,200,58,0.18)'; ctx.beginPath(); ctx.arc(0, 0, R, A0, A1); ctx.stroke();
  ctx.strokeStyle = gold(-r, r); ctx.beginPath(); ctx.arc(0, 0, R, A0, an); ctx.stroke();
  for (let i = 0; i <= 6; i++) { const q = lerp(A0, A1, i / 6); ctx.lineWidth = i % 3 ? 3 : 5; ctx.strokeStyle = 'rgba(250,200,58,0.7)'; ctx.beginPath(); ctx.moveTo(Math.cos(q) * (R - 22), Math.sin(q) * (R - 22)); ctx.lineTo(Math.cos(q) * (R - 34), Math.sin(q) * (R - 34)); ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.font = `900 ${Math.round(r * 0.15)}px ${FONT}`;   /* numbers round the dial (0 % .. 60 %), dim gold, full gold once the needle passes them */
  for (let i = 0; i <= 3; i++) { const q = lerp(A0, A1, i / 3), on = clamp(p) * 50 >= i * 20 - 0.5, rr0 = r * 0.84;
    ctx.save(); ctx.translate(Math.cos(q) * rr0, Math.sin(q) * rr0 + r * 0.05); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText(i * 20 + '%', 0, 0);
    ctx.fillStyle = on ? gold(-r * 0.12, r * 0.04) : 'rgba(250,200,58,0.42)'; ctx.fillText(i * 20 + '%', 0, 0); ctx.restore(); }
  ctx.lineCap = 'round'; for (const [lw, col] of [[13, INK], [7, gold(-r, r)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(-Math.cos(an) * 14, -Math.sin(an) * 14); ctx.lineTo(Math.cos(an) * (R - 16), Math.sin(an) * (R - 16)); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fillStyle = gold(-13, 13); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  if (label > 0) { ctx.globalAlpha *= clamp(label); ctx.textAlign = 'center'; goldText(ctx, '+50%', 0, r * 0.82, r * 0.27, 0.6); }
  ctx.restore();
}
// ---- hook: the crosshair searches from frame 0 and locks on the collar on "TUG"; a short gold shock at the collar
FX.hook = (ctx, t, sc) => {
  const tT = rv(ws(0, 'TUG')) + 0.04, [x, y] = lockAt(ctx, t, sc, 0.536, 0.632, tT, 96, [780, 1500], 1, -0.25);
  if (t > tT) { burst(ctx, x, y, tT, t, 230, 0.55); sparks(ctx, x, y, tT, t, 12, 3, 200, 0.6); }
};
// ---- eyes: the crosshair locks on the eye on "EYES" (the catch), then slides down and locks on the collar on "COLLAR";
// a pressure gauge pops on "PRESSURE" and its needle reaches +50 % exactly on "FIFTY"; the eye pulses
FX.eyes = (ctx, t, sc) => {
  const eT = rv(ws(1, 'EYES')) + 0.04, cT = rv(ws(2, 'COLLAR')), pT = rv(ws(3, 'PRESSURE')), fT = rv(ws(3, 'FIFTY')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  const [ex, ey] = lockAt(ctx, t, sc, 0.37, 0.503, eT, 88, [760, 1400], 1, sc.t0, cT);
  if (t > eT) burst(ctx, ex, ey, eT, t, 220, 0.5);
  // on "COLLAR" the crosshair slides down from the eye and locks on the collar (no gold ellipse)
  if (t > cT - 0.32) lockAt(ctx, t, sc, 0.49, 0.70, cT + 0.04, 96, [ex, ey], 1, cT - 0.32);
  const GX = 185, GY = 690, p = eIO(clamp((t - (fT - 0.75)) / 0.75));
  gauge(ctx, GX, GY, 142, p, (t - pT) / 0.35, (t - fT) / 0.2, fo);
  if (t > fT) { popRings(ctx, GX, GY, fT, t, 142, fo, 80); sparks(ctx, GX, GY - 60, fT + 0.03, t, 12, 5, 160, 0.6);
    const [x2, y2] = camPoint(sc, t, 0.37, 0.503); popRings(ctx, x2, y2, fT + 0.1, t, 50, 0.8 * fo, 110); }
};
// ---- neck: the crosshair locks on the neck on "NECK";
// medallion: gold collar on "7"; one gold slash on "NONE"; the neck lock pulses on "INJURY"
FX.pull = (ctx, t, sc) => {
  const nT = rv(ws(4, 'NECK')) + 0.04, sT = rv(ws(5, 'SEVEN')), oT = rv(ws(6, 'NONE')), iT = rv(ws(6, 'INJURY')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  lockAt(ctx, t, sc, 0.405, 0.595, nT, 92, [700, 1500]);
  // one black-gold medallion (no 7-collar strip): a gold collar pops on "7"; on "NONE" ONE gold slash crosses it; on "INJURY" the neck lock pulses
  const MX = 596, MY = 730, MR = 116, k = clamp((t - sT) / 0.35); if (k <= 0) return;
  ringBadge(ctx, MX, MY, MR, fo, eBack(k));
  ctx.save(); ctx.globalAlpha *= fo; ctx.translate(MX, MY); ctx.scale(eBack(k), eBack(k)); ctx.textAlign = 'center';
  const sl = clamp((t - oT) / 0.25); ctx.globalAlpha *= 1 - 0.35 * sl;
  ctx.save(); ctx.translate(0, MR * 0.04); collarIcon(ctx, MR * 0.62); ctx.restore();   // only the collar, no "7" (voice and caption already say it)
  ctx.restore();
  if (sl > 0) { ctx.save(); ctx.globalAlpha *= fo; ctx.translate(MX, MY); const d = MR * 0.62, e = eOut(sl);
    for (const [lw, col] of [[22, INK], [12, gold(-d, d)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-d, -d); ctx.lineTo(lerp(-d, d, e), lerp(-d, d, e)); ctx.stroke(); }
    ctx.restore(); if (t > oT + 0.25) popRings(ctx, MX, MY, oT + 0.25, t, MR, 0.8 * fo, 90); }
  if (t > iT) { const [nx, ny] = camPoint(sc, t, 0.405, 0.595); popRings(ctx, nx, ny, iT, t, 60, 0.9 * fo, 130); }
};
// ---- sudden jerk: a gold shock at the collar on "JERK"; card PULL vs JERK: the JERK bar shoots to about twice the PULL bar
FX.jerk = (ctx, t, sc) => {
  const jT = rv(ws(7, 'JERK')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1), t0 = rv(GRP[7].s);
  const [x, y] = camPoint(sc, t, 0.4625, 0.534);
  if (t > jT) { flash(ctx, x, y, jT, t, 300, 0.6); popRings(ctx, x, y, jT, t, 50, 0.9 * fo, 150); sparks(ctx, x, y, jT, t, 14, 7, 220, 0.6); }
  const k = eBack(clamp((t - t0) / 0.3)); if (k <= 0) return;
  const X = 50, Y = 1560, Wc = 440, Hc = 250;
  ctx.save(); ctx.globalAlpha *= fo; ctx.translate(X + Wc / 2, Y + Hc / 2); ctx.scale(k, k); ctx.translate(-(X + Wc / 2), -(Y + Hc / 2));
  blackCard(ctx, X, Y, Wc, Hc, 30);
  const bx = X + 170, bw = Wc - 205, rows = [['PULL', 0.48 * eOut(clamp((t - t0 - 0.15) / 0.4))], ['JERK', eOut(clamp((t - jT) / 0.3))]];
  rows.forEach(([lab, p], i) => { const yy = Y + 82 + i * 95; ctx.textAlign = 'left'; edgeText(ctx, lab, X + 34, yy + 16, 44, 6);
    rr(ctx, bx, yy - 20, bw, 40, 20); ctx.fillStyle = 'rgba(250,200,58,0.14)'; ctx.fill();
    if (p > 0.01) { rr(ctx, bx, yy - 20, Math.max(40, bw * p), 40, 20); ctx.fillStyle = gold(yy - 20, yy + 20); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); } });
  ctx.restore();
  if (t > jT + 0.25) sparks(ctx, X + 170 + Wc - 205, Y + 177, jT + 0.25, t, 10, 9, 120, 0.5);
};
// ---- harness: the crosshair searches and locks on the harness on "HARNESS"; then the pressure moves:
// a pulsing gold point on the neck on "PRESSURE", a gold arrow draws from the neck to the chest on "ONTO", the chest glows on "CHEST"
FX.harness = (ctx, t, sc) => {
  const hT = rv(ws(9, 'HARNESS')) + 0.04, g10 = rv(GRP[10].s), pT = rv(ws(10, 'PRESSURE')), nT = rv(ws(10, 'NECK')), oT = rv(ws(10, 'ONTO')), cT = rv(ws(10, 'CHEST')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  const [hx, hy] = lockAt(ctx, t, sc, 0.44, 0.655, hT, 128, [800, 1450], 1, sc.t0, g10);   /* v9: new photo, the owner holds the leash */
  if (t > hT && t < g10) { burst(ctx, hx, hy, hT, t, 260, 0.55); sparks(ctx, hx, hy, hT, t, 14, 11, 220, 0.6); }
  if (t < pT - 0.1) return;
  const [nx, ny] = camPoint(sc, t, 0.515, 0.612), [qx, qy] = camPoint(sc, t, 0.47, 0.69);
  const na = eOut(clamp((t - pT) / 0.25)) * (1 - 0.75 * eIO(clamp((t - oT) / 0.5))) * fo;   // neck point fades as the pressure leaves it
  if (na > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, nx, ny, 70 + 12 * Math.sin(t * 9), 0.8 * na); ctx.restore();
    ctx.save(); ctx.globalAlpha *= na; ctx.beginPath(); ctx.arc(nx, ny, 26, 0, TAU); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = gold(ny - 26, ny + 26); ctx.stroke(); ctx.restore();
    if (t > nT && t < oT) popRings(ctx, nx, ny, nT, t, 30, na, 70); }
  const ap = eIO(clamp((t - oT) / 0.45)); if (ap > 0) {
    const P = []; for (let i = 0; i <= 20; i++) { const u = i / 20; P.push([lerp(nx, qx, u) + Math.sin(u * Math.PI) * 120, lerp(ny, qy, u)]); }
    let end; strokeGold(ctx, () => { end = partialPath(ctx, P, ap * 0.92); }, 9, ny, qy, fo);
    const j = Math.max(1, Math.round(ap * 0.92 * 20)), [x1, y1] = P[j], [x0, y0] = P[j - 1], an = Math.atan2(y1 - y0, x1 - x0);
    ctx.save(); ctx.globalAlpha *= fo; ctx.translate(end[0], end[1]); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-14, -17); ctx.lineTo(-14, 17); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = gold(-17, 17); ctx.fill(); ctx.restore(); }
  if (t > cT) { const ca = eOut(clamp((t - cT) / 0.3)) * fo; ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, qx, qy, 150, 0.55 * ca); ctx.restore();
    const s = camera(sc, t).s; traceEllipse(ctx, qx, qy, 120 * s, 75 * s, -0.15, (t - cT) / 0.4, fo); popRings(ctx, qx, qy, cT, t, 90, 0.7 * fo, 120); }
};
// ---- name tag: a gold ellipse draws round the collar on "COLLAR"; the tag flashes with a sparkle on "TAG"
FX.tag = (ctx, t, sc) => {
  const cT = rv(ws(11, 'COLLAR')), tT = rv(ws(11, 'TAG')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1), s = camera(sc, t).s;
  const [cx, cy] = camPoint(sc, t, 0.432, 0.58), [tx, ty] = camPoint(sc, t, 0.378, 0.636);
  lockAt(ctx, t, sc, 0.432, 0.58, cT + 0.04, 80, [760, 1450], 1, sc.t0, tT + 0.1);   // crosshair locks on the collar on "COLLAR" (no gold ellipse), hands over to the tag glow on "TAG"
  if (t > tT) { burst(ctx, tx, ty, tT, t, 200, 0.6); popRings(ctx, tx, ty, tT, t, 40, 0.9 * fo, 100); const e = clamp((t - tT) / 0.6); if (e < 1) sparkle(ctx, tx + 30, ty - 30, 44 * Math.sin(e * Math.PI), Math.sin(e * Math.PI) * fo, e * 1.4); sparks(ctx, tx, ty, tT, t, 12, 13, 170, 0.6); }
};
// ---- loose leash: two step badges on the left fill on "STOP" (pause) and "WAIT" (hourglass);
// a gold check pops by the slack leash from "GOES" (no gold line along the leash)
function pauseIcon(ctx, s) { for (const x of [-s * 0.32, s * 0.32]) { rr(ctx, x - s * 0.17, -s * 0.55, s * 0.34, s * 1.1, s * 0.08); ctx.fillStyle = gold(-s, s); ctx.fill(); ctx.lineWidth = s * 0.1; ctx.strokeStyle = INK; ctx.stroke(); } }
// realistic gold hourglass: top and bottom caps, two side posts, glass bulbs; the sand runs from the top bulb into the bottom one (u: 0..1)
function hourglassIcon(ctx, s0, u = 0) {
  const s = s0 * 1.3, glass = c => { c.beginPath(); c.moveTo(-s * 0.44, -s * 0.8);
    c.bezierCurveTo(-s * 0.46, -s * 0.3, -s * 0.1, -s * 0.16, -s * 0.07, 0); c.bezierCurveTo(-s * 0.1, s * 0.16, -s * 0.46, s * 0.3, -s * 0.44, s * 0.8);
    c.lineTo(s * 0.44, s * 0.8); c.bezierCurveTo(s * 0.46, s * 0.3, s * 0.1, s * 0.16, s * 0.07, 0); c.bezierCurveTo(s * 0.1, -s * 0.16, s * 0.46, -s * 0.3, s * 0.44, -s * 0.8); c.closePath(); };
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  glass(ctx); ctx.fillStyle = 'rgba(255,236,190,0.10)'; ctx.fill();
  const lv = 1 - clamp(u), gg = gold(-s, s);
  ctx.save(); glass(ctx); ctx.clip(); ctx.fillStyle = gg;
  if (lv > 0.02) { const ys = -s * 0.62 * lv; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s, ys); ctx.quadraticCurveTo(0, ys + s * 0.1 * lv, s, ys); ctx.lineTo(s, 0); ctx.closePath(); ctx.fill(); }   // top sand, dips in the middle
  const hb = s * (0.12 + 0.46 * clamp(u)); ctx.beginPath(); ctx.moveTo(-s, s * 0.8); ctx.lineTo(-s, s * 0.8 - hb * 0.35); ctx.quadraticCurveTo(0, s * 0.8 - hb * 1.5, s, s * 0.8 - hb * 0.35); ctx.lineTo(s, s * 0.8); ctx.closePath(); ctx.fill();   // bottom mound grows
  if (lv > 0.02) { ctx.fillRect(-s * 0.025, 0, s * 0.05, s * 0.8 - hb * 0.9); }   // thin falling stream
  ctx.restore();
  glass(ctx); ctx.lineWidth = s * 0.11; ctx.strokeStyle = INK; ctx.stroke(); glass(ctx); ctx.lineWidth = s * 0.05; ctx.strokeStyle = 'rgba(255,236,180,0.85)'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.66); ctx.quadraticCurveTo(-s * 0.32, -s * 0.36, -s * 0.16, -s * 0.2); ctx.lineWidth = s * 0.05; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke();   // glass highlight
  for (const x of [-s * 0.6, s * 0.6]) { ctx.beginPath(); ctx.moveTo(x, -s * 0.82); ctx.lineTo(x, s * 0.82); ctx.lineWidth = s * 0.16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * 0.08; ctx.strokeStyle = gg; ctx.stroke(); }   // side posts
  for (const y of [-s * 0.92, s * 0.92]) { rr(ctx, -s * 0.74, y - s * 0.1, s * 1.48, s * 0.2, s * 0.08); ctx.fillStyle = gg; ctx.fill(); ctx.lineWidth = s * 0.07; ctx.strokeStyle = INK; ctx.stroke(); }   // caps
  ctx.restore();
}
FX.loose = (ctx, t, sc) => {
  const fo = 1 - seg(t, sc.t1 - 0.1, sc.t1), t0 = rv(GRP[12].s) + 0.25, lT = rv(ws(13, 'LOOSE')), uT = rv(ws(13, 'UNTIL'));   /* badges from the start of the scene; leash traced from UNTIL, check on LOOSE */
  [[rv(ws(13, 'STOP')), pauseIcon, 1], [rv(ws(13, 'WAIT')), (c, sz) => hourglassIcon(c, sz, (t - rv(ws(13, 'WAIT'))) / 1.3), 2]].forEach(([on, icon, n], i) => {
    const x = 130, y = 760 + i * 165, ap = eOut(clamp((t - t0 + 0.25 - i * 0.08) / 0.3)); if (ap <= 0) return;
    ctx.save(); ctx.translate(-(1 - ap) * 160, 0); ringBadge(ctx, x, y, 66, fo * ap, 1); ctx.save(); ctx.globalAlpha *= fo * ap; ctx.translate(x, y);
    if (t < on) { ctx.textAlign = 'center'; ctx.font = `900 52px ${FONT}`; ctx.fillStyle = 'rgba(250,200,58,0.45)'; ctx.fillText(String(n), 0, 19); }
    else { const k = eBack(clamp((t - on) / 0.35)); ctx.scale(k, k); icon(ctx, 34); }
    ctx.restore(); ctx.restore();
    if (t > on && t < on + 0.8) { popRings(ctx, x, y, on, t, 66, fo, 50); sparks(ctx, x, y, on + 0.05, t, 10, 21 + i, 120, 0.55); } });
  const gT = rv(ws(13, 'GOES')); if (t > gT) { const [x, y] = camPoint(sc, t, 0.585, 0.745); checkCircle(ctx, x, y, 50, clamp((t - gT) / 0.35), fo); if (t > lT) sparks(ctx, x, y, lT, t, 12, 17, 150, 0.6); }   /* check from GOES, sparks on LOOSE */
};
// ---- question: a collar medallion on "COLLAR", a harness medallion on "HARNESS"; then a comment bubble on "COMMENTS"
FX.question = (ctx, t, sc) => {
  const cT = rv(ws(14, 'COLLAR')), hT = rv(ws(14, 'HARNESS')), tq = rv(GRP[15].s), a = 1 - seg(t, tq - 0.15, tq + 0.05);
  iconBadge(ctx, collarIcon, 190, 1150, 108, (t - cT) / 0.35, a); iconBadge(ctx, harnessIcon, 890, 1150, 108, (t - hT) / 0.35, a);
  if (t > cT && t < tq) popRings(ctx, 190, 1150, cT, t, 108, a * 0.8, 70); if (t > hT && t < tq) popRings(ctx, 890, 1150, hT, t, 108, a * 0.8, 70);
  const bk = clamp((t - tq) / 0.35); if (bk > 0) { bubble(ctx, 230, 1160, 280, 160, bk, t, 1);
    const ck = rv(ws(15, 'COMMENTS')); if (t > ck) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, 230, 1160, 200, 0.35 * Math.exp(-(t - ck) * 2.5)); ctx.restore(); } }
};
// ---- follow: gold FOLLOW pill turns into FOLLOWING; a gold shield turns its plus into a check on "SAFE"
FX.follow = (ctx, t, sc) => {
  const tf = rv(ws(16, 'FOLLOW')), ts = rv(ws(16, 'SAFE')), k = clamp((t - tf + 0.05) / 0.3); if (k <= 0) return;
  const x = 205, y = 1250, w = 340, h = 100, pressed = clamp((t - tf - 0.35) / 0.2), s = eBack(k) * (1 - 0.06 * Math.sin(pressed * Math.PI));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 30; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = pressed >= 1 ? 'rgba(12,9,5,0.94)' : gold(-h / 2, h / 2); ctx.fill(); ctx.restore();
  rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 5; ctx.strokeStyle = gold(-h / 2, h / 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = `900 42px ${FONT}`; try { ctx.letterSpacing = '2px'; } catch (e) { }
  if (pressed < 1) { ctx.fillStyle = INK; ctx.fillText('FOLLOW', 0, 15); } else { goldText(ctx, 'FOLLOWING', 0, 15, 38); }
  ctx.restore();
  if (pressed > 0 && pressed < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 160, 0.4 * (1 - pressed)); ctx.restore(); }
  plusShield(ctx, 890, 1250, 66, clamp((t - ts + 0.3) / 0.35), clamp((t - ts) / 0.3), t, 1);
  if (t > ts + 0.15) sparks(ctx, 890, 1250, ts + 0.15, t, 12, 13, 170, 0.6);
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
