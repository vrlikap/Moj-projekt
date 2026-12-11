// ===== scenes: Dog Imperium sniffing video (Chihuahua, Mexico) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 36.24;                               // last word "safe." ends 36.22 (voice file 36.34, TEMPO 1.10)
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
  { key: 'hook',     img: 'hook',    g: 0,  cam: { s: [1.02, 1.10], p: [.47, .65] } },   // feet stay in frame so the dog reads Chihuahua-sized
  { key: 'pots',     img: 'pots',    g: 2,  cam: { s: [1.02, 1.10], p: [.55, .68] } },
  { key: 'heel',     img: 'heel',    g: 5,  cam: { s: [1.02, 1.08], p: [.42, .58] } },
  { key: 'bowl',     img: 'bowl',    g: 6,  cam: { s: [1.00, 1.06], p: [.62, .62] } },
  { key: 'trot',     img: 'trot',    g: 8,  cam: { s: [1.02, 1.10], p: [.40, .60] } },
  { key: 'jac',      img: 'jac',     g: 10, cam: { s: [1.02, 1.08], p: [.48, .68] } },
  { key: 'agave',    img: 'agave',   g: 12, cam: { s: [1.02, 1.08], p: [.70, .60] } },
  { key: 'blanket',  img: 'blanket', g: 14, cam: { s: [1.02, 1.10], p: [.45, .70] } },
  { key: 'question', img: 'roof',    g: 15, cam: { s: [1.02, 1.08], p: [.60, .55] } },
  { key: 'follow',   img: 'roof',    g: 17, cam: { s: [1.10, 1.16], p: [.60, .55] } },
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
const FULL = { 0: ['SNIFF'], 1: ['CHANGE'], 3: ['WEEKS'], 11: ['SNIFF'] };   // + the green words OPTIMISTIC, SAFE = 6 full effects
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
// ===== sniffing video (Chihuahua, Mexico): nose lock, scent waves, 2-week ring, heel, "?" over the bowl, quicker + mood gauge, 3 tips =====
const IP = (sc, t, pts) => pts.map(([u, v]) => camPoint(sc, t, u, v));
function strokeGold(ctx, path, lw, y0, y1, a = 1) {   // black edge + gold line, like the gold letters
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(); ctx.lineWidth = lw + 7; ctx.strokeStyle = INK; ctx.stroke(); path(); ctx.lineWidth = lw; ctx.strokeStyle = gold(y0, y1); ctx.stroke(); ctx.restore();
}
function iconBadge(ctx, icon, x, y, r, appear, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + r * 0.04); ctx.scale(k, k); icon(ctx, r * 0.62); ctx.restore();
}
function fillIcon(ctx, path, s, lw = 0.11) { path(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, s * lw); ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = gold(-s, s); ctx.fill(); }
// gold dog nose: wide rounded top, comma nostrils, a line down the middle
function noseIcon(ctx, s) {
  ctx.save();
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-s * 0.92, -s * 0.2); ctx.bezierCurveTo(-s * 0.95, -s * 0.72, -s * 0.42, -s * 0.8, 0, -s * 0.7); ctx.bezierCurveTo(s * 0.42, -s * 0.8, s * 0.95, -s * 0.72, s * 0.92, -s * 0.2);
    ctx.bezierCurveTo(s * 0.9, s * 0.28, s * 0.38, s * 0.66, 0, s * 0.7); ctx.bezierCurveTo(-s * 0.38, s * 0.66, -s * 0.9, s * 0.28, -s * 0.92, -s * 0.2); ctx.closePath(); }, s);
  ctx.fillStyle = INK; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * s * 0.4, -s * 0.06, s * 0.2, s * 0.12, d * 0.55, 0, TAU); ctx.fill(); }
  ctx.lineWidth = s * 0.07; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, s * 0.18); ctx.lineTo(0, s * 0.62); ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,225,0.45)'; ctx.beginPath(); ctx.ellipse(-s * 0.38, -s * 0.48, s * 0.22, s * 0.08, -0.2, 0, TAU); ctx.fill();
  ctx.restore();
}
// gold paw print (walking group)
function pawIcon(ctx, s) {
  ctx.save();
  fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(0, s * 0.36, s * 0.5, s * 0.4, 0, 0, TAU); }, s);
  for (const [x, y, r] of [[-0.62, -0.18, 0.2], [-0.24, -0.6, 0.22], [0.24, -0.6, 0.22], [0.62, -0.18, 0.2]]) fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(x * s, y * s, r * s, r * s * 1.25, x * 0.5, 0, TAU); }, s);
  ctx.restore();
}
// gold tree: three stacked pine tiers on a short trunk (not three round blobs, that reads as a card suit)
function treeIcon(ctx, s) {
  ctx.save();
  fillIcon(ctx, () => { rr(ctx, -s * 0.12, s * 0.55, s * 0.24, s * 0.38, s * 0.04); }, s);
  for (const [y, w, h] of [[s * 0.62, 0.82, 0.55], [s * 0.2, 0.64, 0.52], [-s * 0.2, 0.44, 0.5]])
    fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-w * s, y); ctx.quadraticCurveTo(0, y + s * 0.08, w * s, y); ctx.lineTo(0, y - h * s * 1.45); ctx.closePath(); }, s);
  ctx.restore();
}
// gold bone treat
function boneIcon(ctx, s) {
  ctx.save(); ctx.rotate(-0.5);
  const path = () => { ctx.beginPath(); rr(ctx, -s * 0.62, -s * 0.17, s * 1.24, s * 0.34, s * 0.05);
    for (const [x, y] of [[-0.66, -0.2], [-0.66, 0.2], [0.66, -0.2], [0.66, 0.2]]) { ctx.moveTo(x * s + s * 0.22, y * s); ctx.arc(x * s, y * s, s * 0.22, 0, TAU); } };
  path(); ctx.lineWidth = Math.max(4, s * 0.2); ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = gold(-s, s); path(); ctx.fill();
  ctx.restore();
}
// gold route: one path that forks into two new ways (drawn progressively, p 0..1)
function routeIcon(ctx, s, p = 1) {
  const P0 = [0, s * 0.85], P1 = [0, s * 0.05], A = [-s * 0.68, -s * 0.72], B = [s * 0.68, -s * 0.72];
  const st = clamp(p / 0.4), br = clamp((p - 0.4) / 0.6), gg = [-s, s];
  strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(...P0); ctx.lineTo(P0[0], lerp(P0[1], P1[1], st)); }, s * 0.16, ...gg);
  if (br <= 0) return;
  for (const E of [A, B]) {
    const ex = lerp(P1[0], E[0], br), ey = lerp(P1[1], E[1], br);
    strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(...P1); ctx.quadraticCurveTo(0, lerp(P1[1], E[1], 0.45 * br), ex, ey); }, s * 0.16, ...gg);
    if (br > 0.6) { const k = clamp((br - 0.6) / 0.4), cy0 = lerp(P1[1], E[1], 0.45 * br);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(Math.atan2(ey - cy0, ex)); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(s * 0.3, 0); ctx.lineTo(-s * 0.08, -s * 0.22); ctx.lineTo(-s * 0.08, s * 0.22); ctx.closePath();
        ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.09; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = gold(-s * 0.3, s * 0.3); ctx.fill(); ctx.restore(); }
  }
}
// gold scent waves: arcs that leave the nose again and again in one direction
function scentWaves(ctx, x, y, t0, t, ang, a = 1, R = 200) {
  if (t < t0 || a <= 0) return; const ap = eOut(clamp((t - t0) / 0.3)) * a;
  for (let i = 0; i < 3; i++) { const u = (((t - t0) * 0.9 + i / 3) % 1); if (t - t0 < i / 3 / 0.9) continue; const r = 40 + R * u;
    strokeGold(ctx, () => { ctx.beginPath(); ctx.arc(x, y, r, ang - 0.5, ang + 0.5); }, 10 * (1 - 0.45 * u), y - r, y + r, ap * Math.min(1, 1.6 * Math.sin(Math.min(1, u * 1.1) * Math.PI))); }
}
// numbered tip badge: dim number until its word, then the icon pops in; small gold number tab on top
function tipBadge(ctx, x, y, r, n, on, icon, t, appear, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k); ctx.textAlign = 'center';
  if (t < on) { ctx.font = `900 ${Math.round(r * 0.8)}px ${FONT}`; ctx.fillStyle = 'rgba(250,200,58,0.45)'; ctx.fillText(String(n), 0, r * 0.28); }
  else { const q = eBack(clamp((t - on) / 0.35)); ctx.save(); ctx.translate(0, r * 0.04); ctx.scale(q, q); icon(ctx, r * 0.6); ctx.restore();
    ctx.beginPath(); ctx.arc(0, -r, r * 0.26, 0, TAU); ctx.fillStyle = gold(-r * 1.26, -r * 0.74); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.font = `900 ${Math.round(r * 0.3)}px ${FONT}`; ctx.fillStyle = INK; ctx.fillText(String(n), 0, -r + r * 0.11); }
  ctx.restore();
  if (t > on && t < on + 0.8) { popRings(ctx, x, y, on, t, r, a, 60); sparks(ctx, x, y, on + 0.05, t, 10, 20 + n, 130, 0.55); }
}
// mood gauge: half dial, "-" left and "+" right; the gold needle swings to "+" (optimistic)
function moodGauge(ctx, x, y, r, p, appear, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + r * 0.18); ctx.scale(k, k);
  const R = r * 0.66, A0 = Math.PI * 1.08, A1 = Math.PI * 1.92, an = lerp(A0, A1, clamp(p));
  ctx.lineCap = 'butt'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(250,200,58,0.18)'; ctx.beginPath(); ctx.arc(0, 0, R, A0, A1); ctx.stroke();
  ctx.strokeStyle = gold(-R, 0); ctx.beginPath(); ctx.arc(0, 0, R, A0, an); ctx.stroke();
  for (let i = 0; i <= 4; i++) { const q = lerp(A0, A1, i / 4); ctx.lineWidth = i % 2 ? 3 : 5; ctx.strokeStyle = 'rgba(250,200,58,0.7)'; ctx.beginPath(); ctx.moveTo(Math.cos(q) * (R - 18), Math.sin(q) * (R - 18)); ctx.lineTo(Math.cos(q) * (R - 30), Math.sin(q) * (R - 30)); ctx.stroke(); }
  const plusOn = clamp((p - 0.85) / 0.12), sy = r * 0.12, sz = r * 0.13;   /* "-" dim, "+" lights up in full gold when the needle reaches it */
  ctx.lineCap = 'round'; ctx.lineWidth = r * 0.07; ctx.strokeStyle = 'rgba(250,200,58,0.45)'; ctx.beginPath(); ctx.moveTo(-R - sz, sy); ctx.lineTo(-R + sz, sy); ctx.stroke();
  for (const [lw, col] of [[r * 0.11, INK], [r * 0.07, plusOn > 0 ? gold(sy - sz, sy + sz) : 'rgba(250,200,58,0.45)']]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(R - sz, sy); ctx.lineTo(R + sz, sy); ctx.moveTo(R, sy - sz); ctx.lineTo(R, sy + sz); ctx.stroke(); }
  if (plusOn > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, R, sy, 60, 0.6 * plusOn); ctx.restore(); }
  for (const [lw, col] of [[13, INK], [7, gold(-R, R)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(-Math.cos(an) * 12, -Math.sin(an) * 12); ctx.lineTo(Math.cos(an) * (R - 14), Math.sin(an) * (R - 14)); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fillStyle = gold(-13, 13); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}
// big gold "?" with a black edge and a breathing glow
function goldQuestion(ctx, x, y, size, a, k = 1) {
  if (a <= 0 || k <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k); ctx.textAlign = 'left';
  const sp = textGlowSprite('?', size, '255,205,70', 30), w = sp.c.width - 2 * sp.pad; ctx.save(); ctx.globalAlpha *= 0.7; ctx.drawImage(sp.c, -w / 2 - sp.pad, -sp.base + size * 0.36); ctx.restore();
  ctx.font = `900 ${size}px ${FONT}`; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeText('?', -w / 2 + 2, size * 0.36); ctx.fillStyle = gold(-size * 0.5, size * 0.4); ctx.fillText('?', -w / 2 + 2, size * 0.36);
  ctx.restore();
}
const scFo = (sc, t, d = 0.2) => 1 - seg(t, sc.t1 - d, sc.t1);
// ---- hook: the crosshair searches from frame 0 and locks on the nose on "SNIFF";
// on "CHANGE" (the catch) gold scent waves start to flow from the nose; the nose pulses on "WORLD"
const HOOK_NOSE = [0.465, 0.685];
FX.hook = (ctx, t, sc) => {
  const sT = rv(ws(0, 'SNIFF')) + 0.04, cT = rv(ws(1, 'CHANGE')), wT = rv(ws(1, 'WORLD')), fo = scFo(sc, t);
  const [x, y] = lockAt(ctx, t, sc, ...HOOK_NOSE, sT, 84, [760, 1450], 1, -0.25);
  if (t > sT && t < sT + 0.8) sparks(ctx, x, y, sT, t, 10, 3, 170, 0.55);
  if (t > cT) { burst(ctx, x, y, cT, t, 240, 0.55); scentWaves(ctx, x + 30, y + 10, cT, t, Math.PI * 0.08, fo, 230); }
  if (t > wT) popRings(ctx, x, y, wT, t, 60, 0.9 * fo, 160);
};
// ---- sniffing games: a nose medallion on "STUDY"; on "2 WEEKS" a ring of 14 days fills round it;
// the crosshair locks on the nose in the pot on "NOSE"
FX.pots = (ctx, t, sc) => {
  const sT = rv(ws(2, 'STUDY')), wT = rv(ws(3, 'TWO')), gE = rv(GRP[3].words.at(-1).e), nT = rv(ws(4, 'NOSE')) + 0.04, fo = scFo(sc, t);
  const X = 880, Y = 780, R = 112;   // over the fountain, clear of the tail and the ears
  iconBadge(ctx, noseIcon, X, Y, R, (t - sT) / 0.35, fo);
  if (t > sT && t < sT + 0.8) popRings(ctx, X, Y, sT, t, R, fo, 60);
  const p = eIO(clamp((t - wT) / Math.max(0.6, gE - wT)));
  if (t > wT - 0.1) { ctx.save(); ctx.globalAlpha *= fo * eOut(clamp((t - wT + 0.1) / 0.2));
    for (let i = 0; i < 14; i++) { const a0 = -Math.PI / 2 + i / 14 * TAU + 0.05, a1 = a0 + TAU / 14 - 0.1, on = p * 14 > i;
      ctx.lineCap = 'round'; ctx.lineWidth = on ? 13 : 9; ctx.strokeStyle = on ? INK : 'rgba(0,0,0,0)'; if (on) { ctx.beginPath(); ctx.arc(X, Y, R + 24, a0, a1); ctx.stroke(); }
      ctx.lineWidth = on ? 8 : 6; ctx.strokeStyle = on ? gold(Y - R - 30, Y + R + 30) : 'rgba(250,200,58,0.28)'; ctx.beginPath(); ctx.arc(X, Y, R + 24, a0, a1); ctx.stroke(); }
    ctx.restore();
    if (p >= 1) { const d = t - (wT + Math.max(0.6, gE - wT)); if (d < 0.8) { popRings(ctx, X, Y, wT + Math.max(0.6, gE - wT), t, R + 24, fo, 60); sparks(ctx, X, Y - R, wT + Math.max(0.6, gE - wT), t, 10, 7, 140, 0.55); } } }
  if (t > rv(GRP[4].s) - 0.1) { const [x, y] = lockAt(ctx, t, sc, 0.606, 0.682, nT, 80, [300, 1500], 1, rv(GRP[4].s) - 0.1); if (t > nT) burst(ctx, x, y, nT, t, 200, 0.5); }
};
// ---- heel: a paw medallion on "ANOTHER"; the crosshair locks on the dog walking at the owner's side on "HEEL"
FX.heel = (ctx, t, sc) => {
  const aT = rv(ws(5, 'ANOTHER')), hT = rv(ws(5, 'HEEL')) + 0.04, fo = scFo(sc, t);
  iconBadge(ctx, pawIcon, 175, 760, 112, (t - aT) / 0.35, fo);
  if (t > aT && t < aT + 0.8) popRings(ctx, 175, 760, aT, t, 112, fo, 60);
  lockAt(ctx, t, sc, 0.39, 0.70, hT, 80, [300, 1500]);
};
// ---- the test: the crosshair locks on the bowl on "BOWL"; a gold "?" rises over the bowl on "UNCLEAR",
// it pulses on "FOOD" and on "NOT"
FX.bowl = (ctx, t, sc) => {
  const bT = rv(ws(6, 'BOWL')) + 0.04, uT = rv(ws(6, 'UNCLEAR')), fT = rv(ws(7, 'FOOD')), nT = rv(ws(7, 'NOT')), fo = scFo(sc, t);
  const [bx, by] = lockAt(ctx, t, sc, 0.815, 0.75, bT, 100, [500, 1500], 1, sc.t0, uT + 0.2);
  if (t > bT && t < uT) burst(ctx, bx, by, bT, t, 220, 0.45);
  const k = clamp((t - uT) / 0.4); if (k <= 0) return;
  const [qx, qy] = camPoint(sc, t, 0.815, 0.585), bob = Math.sin((t - uT) * 3.2) * 10;
  let pulse = 1; for (const w of [fT, nT]) { const d = t - w; if (d > 0 && d < 0.45) pulse += 0.16 * Math.sin(d / 0.45 * Math.PI); }
  goldQuestion(ctx, qx, qy + bob - 40 * (1 - eOut(k)), 190, fo * eOut(k), eBack(k) * pulse);
  for (const w of [fT, nT]) if (t > w) popRings(ctx, qx, qy, w, t, 80, 0.8 * fo, 90);
};
// ---- quicker: a gold stopwatch with a fast hand on "QUICKER"; then a mood gauge whose needle swings to "+" on "OPTIMISTIC"
FX.trot = (ctx, t, sc) => {
  const qT = rv(ws(8, 'QUICKER')), g9 = rv(GRP[9].s), oT = rv(ws(9, 'OPTIMISTIC')), fo = scFo(sc, t), X = 790, Y = 1540;   // on the empty floor below the dog's front paws, clear of the dog and the bowl
  const swA = clamp((t - qT) / 0.35) * (1 - seg(t, g9 - 0.1, g9 + 0.15));
  if (swA > 0) { stopwatch(ctx, X, Y, 105, (t - qT) / 0.35, t, (t - qT) * 9, fo * (1 - seg(t, g9 - 0.1, g9 + 0.15))); if (t < qT + 0.8) sparks(ctx, X, Y, qT, t, 10, 5, 140, 0.5); }
  const p = lerp(0.18, 1, eIO(clamp((t - (oT - 0.35)) / 0.75)));
  moodGauge(ctx, X, Y, 130, p, (t - g9 - 0.05) / 0.35, fo);
  if (t > oT + 0.4) { popRings(ctx, X, Y, oT + 0.4, t, 130, fo, 80); sparks(ctx, X + 86, Y + 23, oT + 0.4, t, 12, 9, 150, 0.6); }
};
// ---- tip 1 (slow down): the whole badge is a gold stopwatch (15 / 30 / 45 / 60 in dim gold, side button, gold "1" tab on top);
// the hand runs fast from the start of the scene, slows down from "SLOW" and stops exactly on 60 on "DOWN", the 60 lights up in full gold;
// the crosshair locks on the nose on "SNIFF"
function stopwatchDial(ctx, x, y, r, ang, lit, appear, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  { const bx = Math.cos(-Math.PI / 4) * r, by = Math.sin(-Math.PI / 4) * r; ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.PI / 4);   // side button
    rr(ctx, -r * 0.09, -r * 0.2, r * 0.18, r * 0.2, 4); ctx.fillStyle = gold(-r * 0.2, 0); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 26; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = 'rgba(12,9,5,0.92)'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = gold(-r, r); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r - 11, 0, TAU); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(250,200,58,0.3)'; ctx.stroke();
  for (let i = 0; i < 60; i++) { if (i % 15 === 0) continue; const q = i / 60 * TAU, big = i % 5 === 0, r0 = r - 16, r1 = r - (big ? 30 : 23);
    ctx.lineWidth = big ? 3.5 : 1.6; ctx.strokeStyle = big ? 'rgba(250,200,58,0.8)' : 'rgba(250,200,58,0.45)'; ctx.beginPath(); ctx.moveTo(Math.sin(q) * r0, -Math.cos(q) * r0); ctx.lineTo(Math.sin(q) * r1, -Math.cos(q) * r1); ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${Math.round(r * 0.22)}px ${FONT}`; try { ctx.letterSpacing = '0px'; } catch (e) { }
  for (const [n, i] of [['60', 0], ['15', 15], ['30', 30], ['45', 45]]) { const q = i / 60 * TAU, rn = r * 0.68, nx = Math.sin(q) * rn, ny = -Math.cos(q) * rn + r * 0.01;
    ctx.fillStyle = 'rgba(250,200,58,0.45)'; ctx.fillText(n, nx, ny);
    if (n === '60' && lit > 0) { ctx.save(); ctx.globalAlpha *= clamp(lit); ctx.shadowColor = 'rgba(255,205,70,0.95)'; ctx.shadowBlur = 22; ctx.fillStyle = gold(ny - r * 0.12, ny + r * 0.12); ctx.fillText(n, nx, ny); ctx.restore(); } }
  ctx.lineCap = 'round'; for (const [lw, col] of [[11, INK], [6, gold(-r, r)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(-Math.sin(ang) * r * 0.14, Math.cos(ang) * r * 0.14); ctx.lineTo(Math.sin(ang) * r * 0.5, -Math.cos(ang) * r * 0.5); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.08, 0, TAU); ctx.fillStyle = gold(-10, 10); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -r, r * 0.22, 0, TAU); ctx.fillStyle = gold(-r * 1.22, -r * 0.78); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();   // "1" tab
  ctx.font = `900 ${Math.round(r * 0.28)}px ${FONT}`; ctx.fillStyle = INK; ctx.fillText('1', 0, -r + r * 0.02);
  ctx.restore();
}
FX.jac = (ctx, t, sc) => {
  const sT = rv(ws(10, 'SLOW')), dT = rv(ws(10, 'DOWN')) + 0.05, nT = rv(ws(11, 'SNIFF')) + 0.04, fo = scFo(sc, t), X = 175, Y = 760, R = 118;
  const w0 = 2 * TAU, D = Math.max(0.3, dT - sT);   // 2 turns a second, then a smooth stop on 60 (angle 0) exactly on "DOWN"
  const ang = t >= dT ? 0 : t >= sT ? -w0 * (dT - t) * (dT - t) / (2 * D) : -w0 * D / 2 - w0 * (sT - t);
  stopwatchDial(ctx, X, Y, R, ang, clamp((t - dT) / 0.25), (t - sc.t0 - 0.1) / 0.3, fo);
  if (t > dT && t < dT + 0.9) { popRings(ctx, X, Y, dT, t, R, fo, 60); sparks(ctx, X, Y - R * 0.68, dT, t, 10, 21, 130, 0.55); }
  lockAt(ctx, t, sc, 0.515, 0.725, nT, 78, [300, 1500], 1, rv(GRP[11].s) - 0.1);
};
// ---- tip 2 (change your route): badge 2 with a path that forks on "ROUTE"; scent waves from the nose on "SMELL"
FX.agave = (ctx, t, sc) => {
  const rT = rv(ws(12, 'ROUTE')), nwT = rv(ws(13, 'NEW')), smT = rv(ws(13, 'SMELL')), fo = scFo(sc, t), X = 175, Y = 760;
  tipBadge(ctx, X, Y, 108, 2, rT, (c, s) => routeIcon(c, s, clamp((t - rT) / 0.6)), t, (t - sc.t0 - 0.1) / 0.3, fo);
  if (t > nwT) { burst(ctx, X, Y, nwT, t, 190, 0.5); const e = clamp((t - nwT) / 0.6); if (e < 1) sparkle(ctx, X + 70, Y - 70, 40 * Math.sin(e * Math.PI), Math.sin(e * Math.PI) * fo, e * 1.4); }
  const [fx, fy] = camPoint(sc, t, 0.93, 0.50);   // scent rises from the geraniums the dog is sniffing, up over the open stairs
  scentWaves(ctx, fx, fy, rv(GRP[13].s), t, -Math.PI * 0.72, fo, 260);
};
// ---- tip 3 (hide treats at home): badge 3 with a gold bone on "TREATS"; the crosshair locks on the nose in the blanket on "NOSE"
FX.blanket = (ctx, t, sc) => {
  const tT = rv(ws(14, 'TREATS')), nT = rv(ws(14, 'NOSE')) + 0.04, fo = scFo(sc, t);
  tipBadge(ctx, 900, 880, 108, 3, tT, boneIcon, t, (t - sc.t0 - 0.1) / 0.3, fo);
  const [x, y] = lockAt(ctx, t, sc, 0.437, 0.76, nT, 84, [800, 1500], 1, tT - 0.2);
  if (t > nT) burst(ctx, x, y, nT, t, 200, 0.5);
};
// ---- question: a tree medallion on "TREE"; then a comment bubble on "COMMENTS"
FX.question = (ctx, t, sc) => {
  const trT = rv(ws(15, 'TREE')), tq = rv(GRP[16].s), a = 1 - seg(t, tq - 0.15, tq + 0.05);
  iconBadge(ctx, treeIcon, 190, 1180, 112, (t - trT) / 0.35, a);
  if (t > trT && t < tq) popRings(ctx, 190, 1180, trT, t, 112, a * 0.8, 70);
  const bk = clamp((t - tq) / 0.35); if (bk > 0) { bubble(ctx, 230, 1180, 280, 160, bk, t, 1);
    const ck = rv(ws(16, 'COMMENTS')); if (t > ck) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, 230, 1180, 200, 0.35 * Math.exp(-(t - ck) * 2.5)); ctx.restore(); } }
};
// ---- follow: gold FOLLOW pill turns into FOLLOWING; a gold shield turns its plus into a check on "SAFE"
FX.follow = (ctx, t, sc) => {
  const tf = rv(ws(17, 'FOLLOW')), ts = rv(ws(17, 'SAFE')), k = clamp((t - tf + 0.05) / 0.3); if (k <= 0) return;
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
