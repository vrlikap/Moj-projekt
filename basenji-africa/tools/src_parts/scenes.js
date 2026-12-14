// ===== scenes: Dog Imperium breed video: Basenji (Pasmine Imperija; Africa, Congo rainforest / Ituri easter egg) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 35.68;                               // last word "breed." ends 35.66 (voice 35.74)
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
  { key: 'hook',     img: 'hook',     g: 0,  cam: { s: [1.00, 1.07], p: [.65, .42] }, capY: 200, capSize: 66 },    // text over the forest, above the ears
  { key: 'oldest',   img: 'oldest',   g: 2,  cutW: [2, 'BASENJI'], cam: { s: [1.02, 1.08], p: [.65, .36] }, capY: 190, capSize: 62 },
  { key: 'peoples',  img: 'peoples',  g: 4,  cam: { s: [1.00, 1.07], p: [.55, .55] }, capY: 200, capSize: 62 },
  { key: 'yodel',    img: 'yodel',    g: 6,  cam: { s: [1.00, 1.06], p: [.70, .50] }, capY: 1130, capSize: 62 },  // close-up: text over the chest, mouth and ears stay free
  { key: 'bell',     img: 'bell',     g: 9,  cam: { s: [1.00, 1.06], p: [.42, .45] }, capY: 1200, capSize: 60 },  // text over the chest under the bell
  { key: 'ringing',  img: 'ringing',  g: 10, cam: { s: [1.02, 1.08], p: [.55, .45] }, capY: 190, capSize: 60 },
  { key: 'cat',      img: 'cat',      g: 12, cam: { s: [1.00, 1.06], p: [.32, .65] }, capY: 190, capSize: 64 },
  { key: 'heat',     img: 'heat',     g: 13, cam: { s: [1.00, 1.06], p: [.62, .40] }, capY: 190, capSize: 60 },
  { key: 'today',    img: 'today',    g: 15, cam: { s: [1.00, 1.06], p: [.55, .55] }, capY: 170, capSize: 58 },  // text stays above the hunter's head
  { key: 'fence',    img: 'fence',    g: 16, cam: { s: [1.00, 1.06], p: [.55, .32] }, capY: 255, capSize: 62 },  // the bird on the fence stays above the text
  { key: 'lead',     img: 'lead',     g: 18, cam: { s: [1.00, 1.035], p: [.62, .40] }, capY: 200, capSize: 66, capX: 320 },   // text left of the lead strap
  { key: 'comments', img: 'comments', g: 19, cam: { s: [1.00, 1.05], p: [.60, .45] }, capY: 1260, capSize: 62 }, // portrait: text over the white neck
  { key: 'follow',   img: 'follow',   g: 21, cam: { s: [1.00, 1.03], p: [.50, .62] }, capY: 200, capSize: 62 },
  { key: 'logo', img: null, logo: true },
];
SC.forEach((s, i) => { s.k = i; s.t0 = s.logo ? LOGO_T : (i === 0 ? 0 : s.cutW ? rv(ws(...s.cutW)) - 0.06 : cutAt(s.g)); });   // cutW: cut on that word instead of the phrase start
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
const FULL = { 0: ['BARK'], 1: ['BELL'], 7: ['YODELS'], 9: ['WOODEN', 'BELLS'], 15: ['STILL'] };   // 6 full effects (+ green LEAD)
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
  size = best || size + 2;   // no fit found: keep the smallest size tried (was NaN = broken text)
  // coloured words are 1.5x; instead of shrinking them, a line that would leave the screen wraps onto an extra line
  let big = BIG, lines = wrap(size, big, 1040);
  while (big > 1.2 && Math.max(...lines.map(l => l.w)) > 1040) { big -= 0.05; lines = wrap(size, big, 1040); }   // only when a single word is wider than the screen
  const y0 = sc && sc.capY ? sc.capY : CAPY;
  let y = y0; for (const l of lines) { const hasBig = l.ws.some(o => o.wd.k); const fsz = hasBig ? size * big : size; l.top = y; l.base = y + fsz * 0.86; y += fsz * (hasBig ? 1.02 : 1.14); }
  return (capCache[g] = { size, big, lines, y0, bottom: y, cx: (sc && sc.capX) || 540 });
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
    const base = ln.base, left = L.cx - ln.w / 2;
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
// ===== breed-video helpers =====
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
// gold parchment scroll; lines of writing appear (w 0..1), a gold seal (seal 0..1)
function scrollIcon(ctx, s, w, seal) {
  fillIcon(ctx, () => { rr(ctx, -s * 0.55, -s * 0.72, s * 1.1, s * 1.44, s * 0.05); }, s);
  for (const y of [-0.78, 0.78]) fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(0, y * s, s * 0.68, s * 0.14, 0, 0, TAU); }, s);
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, s * 0.06);
  [-0.42, -0.2, 0.02, 0.24].forEach((y, i) => { const k = clamp(w * 4 - i); if (k <= 0) return; const L = i === 3 ? 0.5 : 0.8; ctx.beginPath(); ctx.moveTo(-s * 0.4, y * s); ctx.lineTo(-s * 0.4 + s * L * k, y * s); ctx.stroke(); });
  ctx.restore();
  if (seal > 0) { const k = eBack(clamp(seal)); ctx.save(); ctx.translate(s * 0.28, s * 0.46); ctx.scale(k, k); fillIcon(ctx, () => { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const an = i / 24 * TAU, r = s * (0.2 + 0.025 * Math.cos(an * 12)); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); }, s * 0.5); ctx.restore(); }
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
function qIcon(ctx, s) { ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${Math.round(s * 1.9)}px ${FONT}`; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText('?', 0, s * 0.08); ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 18; ctx.fillStyle = gold(-s, s); ctx.fillText('?', 0, s * 0.08); ctx.restore(); }
// small gold dog silhouette (side view, pointed ears, curled tail)
const DOG_SIL = [[-0.62, -0.12], [-0.74, -0.32], [-0.64, -0.52], [-0.46, -0.54], [-0.38, -0.4], [-0.5, -0.36], [-0.48, -0.2], [0.28, -0.2], [0.38, -0.44], [0.4, -0.74], [0.5, -0.57], [0.56, -0.54], [0.8, -0.42], [0.82, -0.33], [0.6, -0.27], [0.52, -0.08], [0.5, 0.14], [0.48, 0.64], [0.36, 0.64], [0.34, 0.22], [-0.36, 0.22], [-0.4, 0.64], [-0.52, 0.64], [-0.6, 0.16]];
function dogSil(ctx, s) { fillIcon(ctx, () => { ctx.beginPath(); DOG_SIL.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * s, y * s)); ctx.closePath(); }, s, 0.08); }
// a group of dogs; n = how many, alive[i] 0..1 (0 = gone: only a faint gold outline stays)
function dogsIcon(ctx, s, pos, alive) {
  pos.forEach(([x, y], i) => { const k = alive ? alive[i] : 1; ctx.save(); ctx.translate(x * s, y * s);
    if (k < 1) { ctx.beginPath(); DOG_SIL.forEach(([qx, qy], j) => ctx[j ? 'lineTo' : 'moveTo'](qx * s * 0.42, qy * s * 0.42)); ctx.closePath(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(250,200,58,0.35)'; ctx.stroke(); }
    if (k > 0) { ctx.globalAlpha *= k; dogSil(ctx, s * 0.42); }
    ctx.restore(); });
}
// gold height scale (image points, drawn upward 0..1): base bar, ticks, arrow head
function heightScale(ctx, x, yb, yt, p, a) {
  if (p <= 0 || a <= 0) return; const e = eIO(clamp(p)), y1 = lerp(yb, yt, e);
  strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 34, yb); ctx.lineTo(x + 34, yb); ctx.moveTo(x, yb); ctx.lineTo(x, y1); }, 10, yt, yb, a);
  for (let i = 1; ; i++) { const y = yb - i * 64; if (y < y1 + 30) break; const big = i % 3 === 0; strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (big ? 46 : 26), y); }, 6, yt, yb, a); }
  strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 30, y1 + 32); ctx.lineTo(x, y1); ctx.lineTo(x + 30, y1 + 32); }, 10, yt, yb, a);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y1, 60, 0.5 * a); ctx.restore();
}
// gold arrow pointing in direction d (+1 = right, -1 = left), tip at (x, y)
function sideArrow(ctx, x, y, d, a) {
  strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(x - d * 110, y); ctx.lineTo(x - d * 6, y); ctx.moveTo(x - d * 42, y - 36); ctx.lineTo(x, y); ctx.lineTo(x - d * 42, y + 36); }, 14, y - 40, y + 40, a);
}
const px = (x, y) => [x / W, y / H];   // pixel position in media/out/<key>.jpg -> normalised image point
const pop = (ctx, X, Y, R, T, t, a, seed = 9) => { if (t > T && t < T + 0.9) { popRings(ctx, X, Y, T, t, R, a, 70); sparks(ctx, X, Y, T + 0.05, t, 12, seed, 160, 0.6); } };

// gold number in a medallion (e.g. "1" for ONE JOB)
function numIcon(ctx, s, n) { ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${Math.round(s * 1.8)}px ${FONT}`; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText(n, 0, s * 0.1); ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 18; ctx.fillStyle = gold(-s, s); ctx.fillText(n, 0, s * 0.1); ctx.restore(); }
// small warm light on a real toe of the photo (image point), breathes after it appears; sparks when it appears
function toeLight(ctx, sc, t, ix, iy, t0, a, seed) {
  if (t < t0 || a <= 0) return; const [x, y] = camPoint(sc, t, ...px(ix, iy)), u = clamp((t - t0) / 0.25), br = 0.75 + 0.25 * Math.sin((t - t0) * 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 62 * eOut(u), 0.55 * br * a); ctx.restore();
  sparks(ctx, x, y, t0, t, 8, seed, 110, 0.6);
}
// ===== Basenji video (Pasmine Imperija; Africa, Congo rainforest / Ituri easter egg): icons =====
// gold sound waves: mode 0 = short sharp bark spikes, 1 = long smooth yodel wave (m blends); moving phase ph
function waveIcon(ctx, s, m, ph) {
  const path = () => { ctx.beginPath(); const n = 48;
    for (let i = 0; i <= n; i++) { const u = i / n, x = (u - 0.5) * 1.6 * s, env = Math.sin(u * Math.PI);
      const bark = (Math.abs(((u * 6 + ph * 0.5) % 1) - 0.5) < 0.12 ? (((u * 6) | 0) % 2 ? -1 : 1) * 0.55 : 0) * env;
      const yod = Math.sin(u * TAU * 1.6 - ph * 4) * 0.42 * env;
      const y = lerp(bark, yod, m) * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } };
  strokeGold(ctx, path, s * 0.13, -s, s);
}
// gold hourglass; p 0..1 = sand that has run down
function hourglassIcon(ctx, s, p, t) {
  const top = () => { ctx.beginPath(); ctx.moveTo(-0.46 * s, -0.7 * s); ctx.lineTo(0.46 * s, -0.7 * s); ctx.lineTo(0.06 * s, -0.02 * s); ctx.lineTo(-0.06 * s, -0.02 * s); ctx.closePath(); };
  const bot = () => { ctx.beginPath(); ctx.moveTo(-0.06 * s, 0.02 * s); ctx.lineTo(0.06 * s, 0.02 * s); ctx.lineTo(0.46 * s, 0.7 * s); ctx.lineTo(-0.46 * s, 0.7 * s); ctx.closePath(); };
  const q = clamp(p);
  for (const f of [top, bot]) { f(); ctx.fillStyle = 'rgba(11,8,5,0.9)'; ctx.fill(); }
  ctx.save(); top(); ctx.clip(); const ht = 0.62 * (1 - q); ctx.fillStyle = gold(-s, 0); ctx.fillRect(-s, -0.04 * s - ht * s, 2 * s, ht * s); ctx.restore();
  ctx.save(); bot(); ctx.clip(); const hb = 0.62 * q; ctx.fillStyle = gold(0, s); ctx.beginPath(); ctx.moveTo(-0.5 * s, 0.72 * s); ctx.lineTo(0.5 * s, 0.72 * s); ctx.lineTo(0.5 * s, (0.72 - hb * 0.7) * s); ctx.quadraticCurveTo(0, (0.72 - hb * 1.3) * s, -0.5 * s, (0.72 - hb * 0.7) * s); ctx.closePath(); ctx.fill(); ctx.restore();
  if (q > 0 && q < 1) { ctx.fillStyle = gold(-0.1 * s, 0.7 * s); ctx.fillRect(-0.025 * s, -0.04 * s, 0.05 * s, (0.7 - 0.62 * q * 0.9) * s); }
  for (const f of [top, bot]) { f(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, s * 0.09); ctx.strokeStyle = gold(-s, s); ctx.stroke(); }
  for (const y of [-0.78, 0.78]) fillIcon(ctx, () => { rr(ctx, -0.6 * s, y * s - 0.09 * s, 1.2 * s, 0.18 * s, 0.06 * s); }, s);
}
// Africa outline (lon/lat, simplified; no country marked), fitted to height ~2s
const AF_LL = [[-17, 14.7], [-16.5, 19.5], [-17, 21], [-13, 27.5], [-9.8, 29.5], [-6, 35.8], [-2, 35.1], [3, 36.8], [10, 37.3], [11, 35.2], [10.2, 33.8], [15, 32.3], [19.9, 30.9], [20.1, 32.4], [25, 32], [29, 30.9], [32.3, 31.3], [34.2, 28], [35.5, 23], [37.4, 18.6], [39, 15.8], [43.3, 12.6], [44.5, 10.4], [51.2, 11.8], [51, 10.5], [47.6, 4.4], [43.5, -0.5], [40, -3.5], [39.2, -6], [40, -10.5], [40.6, -15], [35, -19.5], [35.5, -24], [32.9, -26], [32.6, -28.6], [30, -31.3], [27.5, -33.5], [25, -34], [20, -34.8], [18.4, -34], [17.9, -31], [15, -27], [14.5, -23], [11.8, -17.2], [13.6, -12], [13, -8.5], [12, -5], [9.5, -1], [9.6, 3.8], [8.5, 4.5], [5.9, 4.3], [4, 6.4], [1, 5.9], [-2, 4.7], [-4, 5.2], [-7.5, 4.4], [-9.3, 7.5], [-13, 8.5], [-15, 11], [-16.7, 12.4]];
const MG_LL = [[49.3, -12], [50.5, -15.5], [49.5, -17], [47.1, -25], [45, -25.4], [43.6, -23], [44.3, -20], [44, -17], [46.3, -15.7], [48, -13.6]];
const AF_PROJ = (() => { const pr = ([lo, la]) => [lo, -la]; const all = [...AF_LL, ...MG_LL].map(pr), xs = all.map(q => q[0]), ys = all.map(q => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, k = 2 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const f = L => L.map(q => { const [x, y] = pr(q); return [(x - cx) * k, (y - cy) * k]; }); return [f(AF_LL), f(MG_LL)]; })();
function africaPath(ctx, s) { ctx.beginPath(); for (const L of AF_PROJ) { L.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * s, y * s)); ctx.closePath(); } }
function africaIcon(ctx, s, p, fill) {
  if (fill > 0) { ctx.save(); ctx.globalAlpha *= eOut(clamp(fill)); ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 24; africaPath(ctx, s); ctx.fillStyle = gold(-s, s); ctx.fill(); ctx.restore(); }
  ctx.save(); africaPath(ctx, s); ctx.setLineDash([s * 12 * clamp(p), s * 12]); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = gold(-s, s); ctx.stroke(); ctx.restore();
}
// gold wooden cowbell on its loop, swinging by angle a; short gold sound strokes on both sides (ring 0..1)
function bellIcon(ctx, s, a, ring = 0) {
  ctx.save(); ctx.translate(0, -0.62 * s); ctx.rotate(a);
  strokeGold(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, 0.13 * s, Math.PI, 0); }, s * 0.07, -s, s);   // loop
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-0.3 * s, 0.1 * s); ctx.lineTo(0.3 * s, 0.1 * s); ctx.lineTo(0.42 * s, 1.08 * s); ctx.lineTo(-0.42 * s, 1.08 * s); ctx.closePath(); }, s, 0.08);
  ctx.fillStyle = INK; ctx.fillRect(-0.36 * s, 0.98 * s, 0.72 * s, 0.05 * s);
  fillIcon(ctx, () => { rr(ctx, -0.07 * s, 1.05 * s, 0.14 * s, 0.24 * s, 0.05 * s); }, s, 0.08);   // clapper
  ctx.fillStyle = 'rgba(255,250,225,0.4)'; ctx.fillRect(-0.2 * s, 0.22 * s, 0.07 * s, 0.7 * s);
  ctx.restore();
  if (ring > 0) for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) strokeGold(ctx, () => { ctx.beginPath(); ctx.arc(0, 0.05 * s, (0.62 + i * 0.2) * s, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.5 : Math.PI + 0.5); }, s * 0.06, -s, s, ring * (1 - i * 0.35));
}
// gold sound arcs on both sides of a point, expanding outward from t0 every `every` s until t1 (never full rings around anything)
function soundArcs(ctx, x, y, t0, t1, t, a = 1, r0 = 50, grow = 120, every = 0.42) {
  if (t < t0 || a <= 0) return;
  for (let k = 0; t0 + k * every < Math.min(t, t1); k++) { const u = (t - t0 - k * every) / 0.75; if (u < 0 || u > 1) continue;
    const r = r0 + grow * eOut(u), al = a * Math.sin(u * Math.PI);
    for (const sd of [-1, 1]) strokeGold(ctx, () => { ctx.beginPath(); ctx.arc(x, y, r, sd > 0 ? -0.55 : Math.PI - 0.55, sd > 0 ? 0.55 : Math.PI + 0.55); }, 7, y - r, y + r, al); }
}
// gold eighth note
function noteIcon(ctx, s) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(-0.18 * s, 0.55 * s, 0.32 * s, 0.24 * s, -0.4, 0, TAU); }, s, 0.1);
  strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(0.1 * s, 0.5 * s); ctx.lineTo(0.1 * s, -0.75 * s); ctx.quadraticCurveTo(0.2 * s, -0.35 * s, 0.55 * s, -0.25 * s); }, s * 0.12, -s, s);
}
// gold map pin (tip at 0, +s)
function pinIcon(ctx, s) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(0, s); ctx.bezierCurveTo(-0.25 * s, 0.55 * s, -0.62 * s, 0.1 * s, -0.62 * s, -0.3 * s); ctx.arc(0, -0.3 * s, 0.62 * s, Math.PI, 0); ctx.bezierCurveTo(0.62 * s, 0.1 * s, 0.25 * s, 0.55 * s, 0, s); ctx.closePath(); }, s, 0.09);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -0.3 * s, 0.24 * s, 0, TAU); ctx.fill();
}
// gold cat head (ears, whiskers)
function catIcon(ctx, s) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-0.62 * s, -0.05 * s); ctx.lineTo(-0.58 * s, -0.8 * s); ctx.lineTo(-0.22 * s, -0.46 * s); ctx.quadraticCurveTo(0, -0.52 * s, 0.22 * s, -0.46 * s);
    ctx.lineTo(0.58 * s, -0.8 * s); ctx.lineTo(0.62 * s, -0.05 * s); ctx.bezierCurveTo(0.66 * s, 0.45 * s, 0.32 * s, 0.68 * s, 0, 0.68 * s); ctx.bezierCurveTo(-0.32 * s, 0.68 * s, -0.66 * s, 0.45 * s, -0.62 * s, -0.05 * s); ctx.closePath(); }, s, 0.09);
  ctx.fillStyle = INK; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 0.25 * s, -0.04 * s, 0.07 * s, 0.13 * s, 0, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-0.08 * s, 0.2 * s); ctx.lineTo(0.08 * s, 0.2 * s); ctx.lineTo(0, 0.3 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, s * 0.035); ctx.lineCap = 'round';
  for (const sd of [-1, 1]) for (const dy of [-0.06, 0.06]) { ctx.beginPath(); ctx.moveTo(sd * 0.16 * s, 0.32 * s); ctx.lineTo(sd * 0.56 * s, (0.3 + dy * 2) * s); ctx.stroke(); }
}
// gold-and-black calendar: gold header with two binder rings, 12 month cells (4 x 3); a gold light runs over the months
// (run 0..1, slowing down) and stops on ONE month (TARGET), which fills with gold and glows (lit 0..1); the other 11 dim
const CAL_TARGET = 6;
function calendarIcon(ctx, s, run, lit) {
  const w = 2.0 * s, h = 1.8 * s, x0 = -w / 2, y0 = -0.82 * s, k = clamp(lit);
  rr(ctx, x0, y0, w, h, 0.18 * s); ctx.fillStyle = 'rgba(11,8,5,0.92)'; ctx.fill();
  ctx.save(); rr(ctx, x0, y0, w, h, 0.18 * s); ctx.clip(); ctx.fillStyle = gold(y0, y0 + 0.42 * s); ctx.fillRect(x0, y0, w, 0.42 * s);
  ctx.fillStyle = INK; ctx.fillRect(x0, y0 + 0.42 * s, w, Math.max(2, 0.04 * s)); ctx.restore();
  rr(ctx, x0, y0, w, h, 0.18 * s); ctx.lineWidth = Math.max(3, 0.07 * s); ctx.strokeStyle = gold(y0, y0 + h); ctx.stroke();
  for (const sd of [-1, 1]) strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(sd * 0.5 * s, y0 - 0.2 * s); ctx.lineTo(sd * 0.5 * s, y0 + 0.16 * s); }, Math.max(4, 0.12 * s), y0 - 0.2 * s, y0 + 0.2 * s);
  let cur = -1; if (run > 0 && run < 1) { const N = 12 + CAL_TARGET; cur = Math.floor(N * (1 - Math.pow(1 - run, 2.2))) % 12; } else if (run >= 1) cur = CAL_TARGET;
  const cw = 0.41 * s, ch = 0.39 * s, gx = -2 * cw, gy = -0.3 * s, c = 0.29 * s;
  for (let i = 0; i < 12; i++) { const cx = gx + (i % 4 + 0.5) * cw, cy = gy + (Math.floor(i / 4) + 0.5) * ch, isT = i === CAL_TARGET && run >= 1;
    if (isT) continue;
    rr(ctx, cx - c / 2, cy - c / 2, c, c, 0.06 * s); ctx.lineWidth = Math.max(2, 0.045 * s);
    ctx.strokeStyle = `rgba(250,200,58,${0.6 * (1 - 0.6 * k)})`; ctx.stroke();
    if (i === cur) { ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.9)'; ctx.shadowBlur = 14; rr(ctx, cx - c / 2, cy - c / 2, c, c, 0.06 * s); ctx.fillStyle = gold(cy - c / 2, cy + c / 2); ctx.fill(); ctx.restore(); } }
  if (run >= 1) { const i = CAL_TARGET, cx = gx + (i % 4 + 0.5) * cw, cy = gy + (Math.floor(i / 4) + 0.5) * ch, sc2 = 1 + 0.35 * Math.sin(clamp(k * 1.4) * Math.PI) + 0.12 * k;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, cx, cy, 0.75 * s, 0.75 * k); ctx.restore();
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc2, sc2); ctx.shadowColor = 'rgba(255,205,70,0.95)'; ctx.shadowBlur = 18;
    rr(ctx, -c / 2, -c / 2, c, c, 0.06 * s); ctx.lineWidth = Math.max(3, 0.06 * s); ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = gold(-c / 2, c / 2); ctx.fill(); ctx.restore(); }
}
// gold howling wolf head (profile, muzzle up) with a small crescent moon
const WOLF = [[-0.30, -0.66], [-0.14, -0.22], [-0.053, -0.263], [0.134, -0.283], [0.483, -0.454], [0.587, -0.484], [0.652, -0.433], [0.613, -0.352], [0.468, -0.213], [0.357, -0.063], [0.577, -0.171], [0.598, -0.112], [0.44, 0.075], [0.272, 0.219], [0.02, 0.5], [-0.02, 0.62], [0.1, 0.72], [0.02, 0.84], [0.14, 1.25], [-0.62, 1.25], [-0.58, 0.6], [-0.46, 0.05], [-0.38, -0.2]];
function wolfIcon(ctx, s) {   // howling wolf head (muzzle up, open mouth, neck ruff) under a small crescent moon
  ctx.save(); ctx.translate(0.08 * s, -0.26 * s); ctx.scale(0.9, 0.9);
  fillIcon(ctx, () => { ctx.beginPath(); WOLF.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * s, y * s)); ctx.closePath(); }, s, 0.08);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0.065 * s, -0.177 * s, 0.05 * s, 0, TAU); ctx.fill(); ctx.restore();
  fillIcon(ctx, () => { ctx.beginPath(); ctx.arc(-0.62 * s, -0.5 * s, 0.17 * s, 0.9, 0.9 + 4.5); ctx.arc(-0.54 * s, -0.56 * s, 0.13 * s, 0.9 + 4.1, 1.1, true); ctx.closePath(); }, s * 0.7, 0.1);
}
// ---- hook: a sound-wave medallion (right, over the forest) from frame 0; a gold slash crosses the bark spikes on "BARK";
// on the catch it becomes a swinging bell; the crosshair flies out of it and locks on the real wooden bell on "BELL" (blinks 3x)
FX.hook = (ctx, t, sc) => {
  const bT = rv(ws(0, 'BARK')), g1 = rv(GRP[1].s), beT = rv(ws(1, 'BELL')), fo = scFo(sc, t), X = 950, Y = 880, R = 92;
  const sw = seg(t, g1 - 0.05, g1 + 0.2);
  if (sw < 1) { iconBadge(ctx, (c, s) => waveIcon(c, s, 0, t), X, Y, R, (t + 0.25) / 0.3, fo * (1 - sw)); slash(ctx, X, Y, R * 0.8, (t - bT + 0.05) / 0.3, fo * (1 - sw)); }
  if (sw > 0) iconBadge(ctx, (c, s) => bellIcon(c, s * 0.95, Math.sin((t - g1) * 7) * 0.35 * Math.exp(-Math.max(0, t - beT) * 1.5), clamp((t - beT) / 0.2)), X, Y, R, 0.6 + 0.4 * sw, fo * sw);
  pop(ctx, X, Y, R, bT + 0.15, t, fo * (1 - sw), 5);
  if (t > g1 - 0.1) { const [x, y] = lockAt(ctx, t, sc, ...px(690, 1118), beT + 0.05, 70, [X, Y], 1, g1 - 0.1, sc.t1); if (t > beT + 0.1 && t < beT + 0.9) sparks(ctx, x, y, beT + 0.1, t, 10, 3, 150, 0.55); }
};
// ---- oldest: an hourglass medallion (left, over the tree trunk); its sand runs while "one of the oldest breeds on Earth" is said; flare on "OLDEST"
FX.oldest = (ctx, t, sc) => {
  const g3 = rv(GRP[3].s), oT = rv(ws(3, 'OLDEST')), eT = rv(ws(3, 'EARTH')), fo = scFo(sc, t), X = 160, Y = 760, R = 100;
  iconBadge(ctx, (c, s) => hourglassIcon(c, s * 0.9, (t - sc.t0) / Math.max(1, eT + 0.4 - sc.t0), t), X, Y, R, (t - sc.t0 - 0.05) / 0.3, fo);
  pop(ctx, X, Y, R, oT + 0.05, t, fo, 5);
  if (t > g3 - 0.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, X, Y, 150, 0.25 * Math.exp(-Math.max(0, t - oT) * 2) * fo * seg(t, oT - 0.1, oT)); ctx.restore(); }
};
// ---- peoples: a scroll medallion writes itself on "THOUSANDS OF YEARS"; it becomes an Africa medallion that draws itself and fills on "AFRICA" (no country)
FX.peoples = (ctx, t, sc) => {
  const thT = rv(ws(4, 'THOUSANDS')), g5 = rv(GRP[5].s), aT = rv(ws(5, 'AFRICA')), fo = scFo(sc, t), X = 190, Y = 880, R = 110;
  const sw = seg(t, g5 - 0.05, g5 + 0.2);
  if (sw < 1) iconBadge(ctx, (c, s) => scrollIcon(c, s * 0.85, (t - thT) / 1.0, 0), X, Y, R, (t - thT + 0.15) / 0.3, fo * (1 - sw));
  pop(ctx, X, Y, R, thT + 0.1, t, fo * (1 - sw), 5);
  if (sw > 0) { const k = eBack(clamp(0.6 + 0.4 * sw)); ringBadge(ctx, X, Y, R, fo * sw, k); ctx.save(); ctx.globalAlpha *= fo * sw; ctx.translate(X, Y); ctx.scale(k, k); africaIcon(ctx, R * 0.7, (t - g5) / Math.max(0.5, aT - g5), (t - aT) / 0.35); ctx.restore(); }
  pop(ctx, X, Y, R, aT + 0.05, t, fo * sw, 7);
};
// ---- yodel: a wave medallion between the ears: sharp bark spikes, slashed on "BARKING"; on "YODELS" they become one long smooth wave;
// gold notes float up from the open mouth on "YODELS" and "BARROO"
FX.yodel = (ctx, t, sc) => {
  const bkT = rv(ws(6, 'BARKING')), yT = rv(ws(7, 'YODELS')), brT = rv(ws(8, 'BARROO')), fo = scFo(sc, t), X = 560, Y = 300, R = 95;
  const m = eIO(clamp((t - yT + 0.05) / 0.35));
  iconBadge(ctx, (c, s) => waveIcon(c, s, m, t), X, Y, R, (t - sc.t0 - 0.05) / 0.3, fo);
  slash(ctx, X, Y, R * 0.8, (t - bkT) / 0.3, fo * (1 - m));
  pop(ctx, X, Y, R, yT + 0.05, t, fo, 5); pop(ctx, X, Y, R, brT + 0.05, t, fo, 7);
  for (const [t0, n] of [[yT, 3], [brT, 3]]) for (let i = 0; i < n; i++) { const u = (t - t0 - i * 0.22) / 1.4; if (u < 0 || u > 1) continue;
    const x = lerp(935, 1005 + 20 * (i % 2), u) + Math.sin(u * 7 + i) * 22, y = lerp(1000, 560, eOut(u)), a = Math.min(1, 1.8 * Math.sin(u * Math.PI)) * fo, k = 1.05 + 0.15 * Math.sin(u * 9 + i);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(Math.sin(u * 5 + i) * 0.25); ctx.scale(k, k);
    { const sp = shadowSprite('note', 90, 90, 22, 'rgba(255,205,70,0.6)', c => { c.translate(45, 45); c.beginPath(); c.arc(0, 0, 38, 0, TAU); }); ctx.drawImage(sp.c, -45 - sp.pad, -45 - sp.pad); }
    noteIcon(ctx, 52); ctx.restore(); }
};
// ---- bell: a bell medallion (top left, over the forest) swings on "WOODEN BELLS"; warm light and sparks on the real wooden bell
FX.bell = (ctx, t, sc) => {
  const wT = rv(ws(9, 'WOODEN')), bT = rv(ws(9, 'BELLS')), fo = scFo(sc, t), X = 150, Y = 250, R = 88;
  iconBadge(ctx, (c, s) => bellIcon(c, s * 0.9, Math.sin((t - wT) * 7) * 0.35 * (t > wT ? Math.exp(-Math.max(0, t - bT - 0.6) * 1.2) : 0), clamp((t - bT) / 0.2) * (t > wT ? 1 : 0)), X, Y, R, (t - sc.t0 - 0.05) / 0.3, fo);
  pop(ctx, X, Y, R, bT + 0.05, t, fo, 5);
  toeLight(ctx, sc, t, 430, 1030, bT, fo, 21);
};
// ---- ringing: gold sound arcs ring out from the real bell on "RINGING"; the crosshair locks on the fleeing duiker on "ANIMALS";
// on "WHERE" a gold pin drops above the dog's back
FX.ringing = (ctx, t, sc) => {
  const rT = rv(ws(10, 'RINGING')), aT = rv(ws(10, 'ANIMALS')), g11 = rv(GRP[11].s), wT = rv(ws(11, 'WHERE')), fo = scFo(sc, t);
  const [bx, by] = camPoint(sc, t, ...px(500, 1120)); soundArcs(ctx, bx, by, rT, g11 + 0.2, t, fo, 46, 110);
  lockAt(ctx, t, sc, ...px(790, 590), aT + 0.1, 78, [bx, by], 1, rT + 0.1, g11 + 0.25);
  const [px0, py0] = camPoint(sc, t, ...px(300, 700)), d = clamp((t - wT + 0.1) / 0.35);
  if (d > 0) { const yy = py0 - 220 * (1 - eOut(d)) - 40, sq = t > wT + 0.25 ? 1 + 0.12 * Math.sin(clamp((t - wT - 0.25) / 0.25) * Math.PI) : 1;
    ctx.save(); ctx.globalAlpha *= fo * eOut(clamp(d * 2)); ctx.translate(px0, yy); ctx.scale(1 / sq, sq); { const sp = shadowSprite('pin', 80, 80, 22, 'rgba(255,205,70,0.6)', c => { c.translate(40, 40); c.beginPath(); c.arc(0, -8, 34, 0, TAU); }); ctx.drawImage(sp.c, -40 - sp.pad, -40 - sp.pad); } pinIcon(ctx, 56); ctx.restore();
    if (t > wT + 0.25) sparks(ctx, px0, py0 + 16, wT + 0.25, t, 10, 17, 120, 0.6); }
};
// ---- cat: shine sparkles on the paw it licks on "CLEANS"; a cat medallion (bottom left, over the ground) from "ITSELF", pop on "CAT"
FX.cat = (ctx, t, sc) => {
  const cT = rv(ws(12, 'CLEANS')), iT = rv(ws(12, 'ITSELF')), kT = rv(ws(12, 'CAT')), fo = scFo(sc, t), X = 160, Y = 1660, R = 88;
  const [x, y] = camPoint(sc, t, ...px(300, 1345));
  for (let i = 0; i < 3; i++) { const st = t - cT - i * 0.22; if (st > 0 && st < 0.7) { const e = st / 0.7; sparkle(ctx, x + [-40, 30, 70][i], y + [-30, 10, -50][i], 34 * Math.sin(e * Math.PI), Math.sin(e * Math.PI) * fo, e * 1.4); } }
  iconBadge(ctx, catIcon, X, Y, R, (t - iT + 0.05) / 0.3, fo);   // from "ITSELF" so it is seen for over a second
  pop(ctx, X, Y, R, kT + 0.1, t, fo, 5);
};
// ---- heat: a gold calendar medallion (left, over the dark forest); a gold light runs over the months from "COME INTO HEAT" and stops on ONE
// month on "ONCE" (it glows, sparks; the other 11 dim); it becomes a howling wolf on "LIKE WOLVES"
FX.heat = (ctx, t, sc) => {
  const cT = rv(ws(13, 'COME')), oT = rv(ws(13, 'ONCE')), yT = rv(ws(13, 'YEAR')), g14 = rv(GRP[14].s), wT = rv(ws(14, 'WOLVES')), fo = scFo(sc, t, 0.12), X = 160, Y = 700, R = 95;
  const sw = seg(t, g14 - 0.05, g14 + 0.2);   // the wolf comes on "LIKE" so it is seen long enough
  if (sw < 1) iconBadge(ctx, (c, s) => calendarIcon(c, s * 0.95, (t - cT) / Math.max(0.4, oT - cT), (t - oT) / 0.35), X, Y, R, (t - sc.t0 - 0.05) / 0.3, fo * (1 - sw));
  if (t > oT && t < oT + 0.8 && sw < 1) { const cs = R * 0.62 * 0.95, cx = X + (-2 * 0.41 + (CAL_TARGET % 4 + 0.5) * 0.41) * cs, cy = Y + R * 0.04 + (-0.3 + (Math.floor(CAL_TARGET / 4) + 0.5) * 0.39) * cs;
    sparks(ctx, cx, cy, oT, t, 10, 13, 120, 0.6); }
  pop(ctx, X, Y, R, yT + 0.05, t, fo * (1 - sw), 5);
  if (sw > 0) iconBadge(ctx, wolfIcon, X, Y, R, 0.6 + 0.4 * sw, fo * sw);
  pop(ctx, X, Y, R, wT + 0.1, t, fo * sw, 7);
};
// ---- today: the real bell rings again on "STILL" (gold sound arcs)
FX.today = (ctx, t, sc) => {
  const sT = rv(ws(15, 'STILL')), fo = scFo(sc, t), [x, y] = camPoint(sc, t, ...px(820, 1365));
  soundArcs(ctx, x, y, sT, sT + 0.9, t, fo, 36, 90);
  toeLight(ctx, sc, t, 820, 1365, sT, fo, 25);
};
// ---- fence: the bird on top of the fence is gilded along its edges from "MOVES" (no crosshair); the rim flares on "MOVES"
const BIRD = [[[0.7231, 0.1013], [0.7312, 0.0999], [0.7394, 0.1009], [0.7407, 0.1018], [0.7477, 0.1128], [0.7546, 0.1161], [0.7646, 0.1191], [0.7755, 0.1233], [0.7875, 0.1270], [0.7968, 0.1262], [0.8144, 0.1241], [0.8245, 0.1234], [0.8352, 0.1221], [0.8451, 0.1216], [0.8461, 0.1118], [0.8451, 0.1069], [0.8391, 0.1033], [0.8299, 0.0996], [0.8111, 0.0938], [0.7984, 0.0905], [0.7919, 0.0895], [0.7789, 0.0883], [0.7697, 0.0867], [0.7602, 0.0845], [0.7502, 0.0842], [0.7412, 0.0863], [0.7368, 0.0892], [0.7308, 0.0961]]];   // the bird's body in media/out/fence.jpg (normalised), traced by hand and pulled 2.5 px inside its edge (GrabCut failed on the stake); the bit of tail behind the stake is left out (a separate gold blob looked like a drop)
function goldEdge(ctx, sc, t, POLY, t0, flareT, fo) {   // gild an object along its edges (traces itself in 0.6 s, glows softly; flares and sparks on flareT)
  if (t < t0) return; const p = eIO(clamp((t - t0) / 0.6)), fl = t > flareT ? Math.exp(-(t - flareT) * 2.5) : 0, gl = Math.min(1.6, 0.6 + 0.4 * Math.sin((t - t0) * 4) + fl);
  for (const Q of POLY) { const P = Q.map(([ix, iy]) => camPoint(sc, t, ix, iy)), n = P.length, m = Math.max(2, Math.ceil(n * p));
    const path = () => { ctx.beginPath(); for (let i = 0; i <= m; i++) { const a0 = P[i % n], a1 = P[(i + 1) % n], mx = (a0[0] + a1[0]) / 2, my = (a0[1] + a1[1]) / 2; if (!i) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(a0[0], a0[1], mx, my); } };
    ctx.save(); ctx.globalAlpha *= fo; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    path(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(11,8,5,0.35)'; ctx.stroke();
    path(); ctx.shadowColor = `rgba(255,205,70,${0.95 * gl})`; ctx.shadowBlur = 18; ctx.lineWidth = 2.6; ctx.strokeStyle = gold(P[0][1] - 50, P[0][1] + 50); ctx.stroke(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter'; path(); ctx.lineWidth = 11; ctx.strokeStyle = `rgba(250,200,58,${0.28 * gl})`; ctx.stroke(); ctx.restore();
    if (t > flareT && t < flareT + 0.8) [0, 0.5].forEach((q, i) => { const pp = P[Math.floor(q * n)]; sparks(ctx, pp[0], pp[1], flareT, t, 6, 11 + i, 90, 0.6); }); }
}
FX.fence = (ctx, t, sc) => {
  const mT = rv(ws(16, 'MOVES')), fo = scFo(sc, t);
  goldEdge(ctx, sc, t, BIRD, mT - 0.15, mT + 0.45, fo);
};
// ---- lead: a gold check medallion (left) draws itself from "KEEP" and is complete on "LEAD"
FX.lead = (ctx, t, sc) => {
  const kT = rv(ws(18, 'KEEP')), lT = rv(ws(18, 'LEAD')), fo = scFo(sc, t, 0.12), X = 150, Y = 640, R = 84;
  checkCircle(ctx, X, Y, R, clamp((t - kT) / Math.max(0.4, lT - kT + 0.1)), fo);
  pop(ctx, X, Y, R, lT + 0.05, t, fo, 7);
};
// ---- comments: a gold "?" medallion (top left, over the forest) on the question; it becomes a comment bubble on "COMMENTS"
FX.comments = (ctx, t, sc) => {
  const g20 = rv(GRP[20].s), ck = rv(ws(20, 'COMMENTS')), fo = scFo(sc, t, 0.12), X = 200, Y = 290;
  const sw = seg(t, g20 - 0.05, g20 + 0.2);
  iconBadge(ctx, qIcon, X, Y, 84, (t - sc.t0 - 0.05) / 0.3, fo * (1 - sw));
  if (sw > 0) { bubble(ctx, X + 30, Y, 250, 140, 0.5 + 0.5 * sw, t, fo * sw);
    if (t > ck) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, X, Y, 190, 0.35 * Math.exp(-(t - ck) * 2.5) * fo); ctx.restore(); } }
};
// ---- follow (ending): the FOLLOW pill (right, over the forest) turns into FOLLOWING; a gold "?" pops above it on "BREED" (which breed is next?)
FX.follow = (ctx, t, sc) => {
  const tf = rv(ws(21, 'FOLLOW')), tb = rv(ws(21, 'BREED')), fo = scFo(sc, t, 0.12), x = 820, y = 780;
  const k = clamp((t - tf + 0.05) / 0.3);
  if (k > 0) { const w = 280, h = 88, pressed = clamp((t - tf - 0.35) / 0.2), s = eBack(k) * (1 - 0.06 * Math.sin(pressed * Math.PI));
    ctx.save(); ctx.globalAlpha *= fo; ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 30; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = pressed >= 1 ? 'rgba(12,9,5,0.94)' : gold(-h / 2, h / 2); ctx.fill(); ctx.restore();
    rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 5; ctx.strokeStyle = gold(-h / 2, h / 2); ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = `900 38px ${FONT}`; try { ctx.letterSpacing = '2px'; } catch (e) { }
    if (pressed < 1) { ctx.fillStyle = INK; ctx.fillText('FOLLOW', 0, 13); } else { goldText(ctx, 'FOLLOWING', 0, 13, 34); }
    ctx.restore();
    if (pressed > 0 && pressed < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 160, 0.4 * (1 - pressed)); ctx.restore(); } }
  iconBadge(ctx, qIcon, x, y - 122, 48, (t - tb + 0.05) / 0.3, fo);
  if (t > tb && t < tb + 0.8) sparks(ctx, x, y - 122, tb, t, 12, 13, 150, 0.6);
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
