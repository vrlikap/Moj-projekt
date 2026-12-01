// ===== scenes: Dog Imperium tears-of-joy video (Shiba Inu, Japan) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 32.58;                               // last word "safe." ends 32.56 (voice file 32.61)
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
  { key: 'hook',    img: 'drink',  g: 0,  cam: { s: [1.00, 1.12], p: [.42, .66] }, capY: 205 },
  { key: 'rat',     img: 'rat',    g: 2,  cam: { s: [1.02, 1.10], p: [.50, .60] } },
  { key: 'rain',    img: 'rain',   g: 3,  cam: { s: [1.02, 1.08], p: [.55, .60] } },
  { key: 'laps',    img: 'drink',  g: 4,  cam: { s: [1.30, 1.38], p: [.40, .65] }, capY: 205 },
  { key: 'paw',     img: 'paw',    g: 5,  cam: { s: [1.02, 1.09], p: [.48, .70] }, capY: 200, capSize: 66 },
  { key: 'organs',  img: 'tired',  g: 7,  cam: { s: [1.02, 1.08], p: [.45, .62] } },
  { key: 'people',  img: 'towel',  g: 8,  cam: { s: [1.02, 1.08], p: [.47, .48] }, capY: 1330 },
  { key: 'bowl',    img: 'bodiam', g: 9,  cam: { s: [1.00, 1.05], p: [.50, .62] }, capY: 200, capSize: 60 },
  { key: 'nodrink', img: 'walk',   g: 10, cam: { s: [1.02, 1.08], p: [.42, .80] }, capY: 200, capSize: 62 },
  { key: 'signs',   img: 'tired',  g: 11, cam: { s: [1.12, 1.18], p: [.48, .62] } },
  { key: 'vet',     img: 'vet',    g: 12, cam: { s: [1.02, 1.08], p: [.55, .45] }, capY: 1300, capSize: 64 },
  { key: 'question',img: 'happy',  g: 14, cam: { s: [1.02, 1.08], p: [.50, .55] } },
  { key: 'follow',  img: 'happy',  g: 16, cam: { s: [1.10, 1.16], p: [.50, .45] } },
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
const FULL = { 0: ['SICK'], 1: ['PUDDLE'], 6: ['LEPTOSPIROSIS'], 8: ['PEOPLE'] };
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
// tear meter: a tall gold-rimmed vial; gold "tear" liquid up to lvl (0..1); dashed ghost mark of an earlier level
// ---- puddle video: leptospira (spirochete) bacteria, lens, organs, symptom badges, vet ----
// a leptospira: a thin tightly coiled gold spiral with a hooked end, wriggling (black edge so it reads on any photo)
function lepto(ctx, x, y, len, ang, t, a = 1, ph = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang + 0.12 * Math.sin(t * 3 + ph));
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, xx = (u - 0.5) * len, amp = len * 0.07 * Math.sin(u * Math.PI) ** 0.4, yy = amp * Math.sin(u * 22 + t * 9 + ph); pts.push([xx, yy]); }
  const hk = len * 0.16; pts.push([len * 0.5 + hk * 0.2, -hk * 0.6], [len * 0.5 - hk * 0.3, -hk * 0.9]);   // hooked end
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, col] of [[Math.max(4, len * 0.07), INK], [Math.max(2, len * 0.035), gold(-len * 0.2, len * 0.2)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke(); }
  ctx.restore();
}
// round magnifier lens: black glass, gold rim, gold spirals swimming inside
function lens(ctx, x, y, r, a, t, n = 6, seed = 1, k = 1) {
  if (a <= 0 || k <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = 'rgba(10,8,5,0.9)'; ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 8, 0, TAU); ctx.clip();
  for (let i = 0; i < n; i++) { const h1 = hash(seed * 13 + i), h2 = hash(seed * 7 + i * 3), sp = 0.25 + 0.3 * hash(seed + i * 11);
    const px = Math.sin(t * sp + h1 * TAU) * r * 0.55, py = Math.cos(t * sp * 0.8 + h2 * TAU) * r * 0.5; lepto(ctx, px, py, r * (0.55 + 0.25 * hash(i * 5 + seed)), h1 * TAU + t * 0.3, t, 1, i * 1.7); }
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,250,225,0.10)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.35, r * 0.18, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = gold(-r, r); ctx.stroke();
  ctx.restore();
}
// spirals travelling along a path p(u) (u 0..1), appearing from t0, each a little later
function swarm(ctx, t, t0, dur, path, n, len, a = 1, seed = 3) {
  for (let i = 0; i < n; i++) { const st = t0 + i * 0.09, u = (t - st) / dur; if (u <= 0) continue; const uu = Math.min(1, eIO(clamp(u))), [x, y] = path(uu, i), [x2, y2] = path(Math.min(1, uu + 0.02), i);
    lepto(ctx, x + Math.sin(t * 2 + i) * 6, y, len, Math.atan2(y2 - y, x2 - x), t, a * eOut(clamp(u * 3)), i + seed); }
}
// open crosshair that searches and locks on an image point at a given word
function lockAt(ctx, t, sc, ix, iy, lockT, r = 92, from = [760, 1380], aMul = 1) {
  const [x, y] = camPoint(sc, t, ix, iy), u = clamp((t - sc.t0) / Math.max(0.25, lockT - sc.t0)), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  const cx = lerp(from[0], x, eIO(u)) + Math.sin(t * 6.5) * 50 * (1 - u), cy = lerp(from[1], y, eIO(u)) + Math.cos(t * 5.2) * 45 * (1 - u);
  const bt = t - lockT; let blink = 1; if (bt > 0 && bt < 0.6) blink = Math.sin(bt / 0.6 * 3 * TAU) > -0.2 ? 1 : 0.25;
  crosshair(ctx, cx, cy, r, eOut(clamp((t - lockT + 0.06) / 0.2)), t, eOut(clamp((t - sc.t0) / 0.2)) * fo * blink * aMul, false, true);   // ROUND crosshair: circles, centre dot and inner ring, no square corner brackets
  if (bt > 0) popRings(ctx, x, y, lockT, t, r * 0.9, 0.7 * fo * aMul, 90);
  return [x, y];
}
// ---- hook: crosshair searches from frame 0 and locks on the puddle at the tongue on "RAT"; on the catch a lens over the
// puddle shows the hidden leptospira swimming in it
FX.hook = (ctx, t, sc) => {
  const lockT = rv(ws(0, 'RAT')) + 0.04, cT = rv(GRP[1].s), cha = 1 - seg(t, cT + 0.1, cT + 0.4);
  const [px, py] = lockAt(ctx, t, sc, 0.40, 0.665, lockT, 92, [760, 1450], cha);
  const [lx, ly] = camPoint(sc, t, 0.66, 0.80), dT = rv(ws(1, 'DANGER')), pT = rv(ws(1, 'PUDDLE')), fo = 1 - seg(t, sc.t1 - 0.3, sc.t1 - 0.05);
  const la = eOut(clamp((t - dT) / 0.3)); if (la <= 0) return;
  ctx.save(); ctx.globalAlpha *= fo * la; ctx.setLineDash([14, 10]); ctx.lineCap = 'round';
  for (const [lw, col] of [[9, INK], [4.5, gold(py, ly)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(px + 30, py + 20); ctx.lineTo(lerp(px + 30, lx - 120, la), lerp(py + 20, ly - 70, la)); ctx.stroke(); }
  ctx.restore();
  lens(ctx, lx, ly, 150, fo, t, 6, 2, eBack(clamp((t - dT - 0.1) / 0.35)));
  if (t > pT) { popRings(ctx, lx, ly, pT, t, 150, fo, 90); sparks(ctx, lx, ly - 150, pT, t, 12, 4, 160, 0.6); }
};
// ---- rat: crosshair locks on the rat; spirals leave it and drift into the puddle; the puddle ripples on "URINE"
FX.rat = (ctx, t, sc) => {
  lockAt(ctx, t, sc, 0.535, 0.585, rv(ws(2, 'RATS')) + 0.04, 100, [300, 1300]);
  const bT = rv(ws(2, 'BACTERIA')), uT = rv(ws(2, 'URINE')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  const A = camPoint(sc, t, 0.56, 0.62), B = camPoint(sc, t, 0.24, 0.73);
  swarm(ctx, t, bT, 1.3, (u, i) => [lerp(A[0], B[0] + (i - 3) * 30, u), lerp(A[1], B[1] + ((i * 37) % 60) - 30, u) + Math.sin(u * Math.PI) * 60], 7, 58, fo, 5);
  if (t > uT) { ripples(ctx, B[0], B[1], uT, t, 0.9 * fo, 0.9, 0.38); }
};
// ---- rain: soft rain over the whole frame; on "PUDDLES" the spirals are washed down the lane into a puddle
function rainfall(ctx, t, a) {
  if (a <= 0) return; ctx.save(); ctx.lineCap = 'round';
  for (let L = 0; L < 2; L++) for (let i = 0; i < (L ? 40 : 90); i++) { const h1 = hash(L * 500 + i), h2 = hash(L * 900 + i * 3), sp = L ? 1900 : 1300, len = L ? 46 : 26;
    const y = ((h2 * 2100 + t * sp) % 2100) - 90, x = h1 * 1140 - 30 - (y * 0.12);
    ctx.strokeStyle = `rgba(235,240,245,${(L ? 0.30 : 0.18) * a})`; ctx.lineWidth = L ? 2.2 : 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * 0.12, y + len); ctx.stroke(); }
  ctx.restore();
}
FX.rain = (ctx, t, sc) => {
  const fo = 1 - seg(t, sc.t1 - 0.15, sc.t1); rainfall(ctx, t, fo);
  const wT = rv(ws(3, 'WASHES')), pT = rv(ws(3, 'PUDDLES')), A = camPoint(sc, t, 0.95, 0.50), M = camPoint(sc, t, 0.86, 0.70), B = camPoint(sc, t, 0.78, 0.90);
  const q = u => { const v = 1 - u; return [v * v * A[0] + 2 * v * u * M[0] + u * u * B[0], v * v * A[1] + 2 * v * u * M[1] + u * u * B[1]]; };
  const la = eIO(clamp((t - wT) / 0.8)); if (la > 0) { ctx.save(); ctx.globalAlpha *= fo; ctx.setLineDash([14, 10]); ctx.lineCap = 'round';
    for (const [lw, col] of [[9, INK], [4.5, gold(A[1], B[1])]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(...A); for (let i = 1; i <= 30; i++) ctx.lineTo(...q(i / 30 * la)); ctx.stroke(); } ctx.restore(); }
  swarm(ctx, t, wT + 0.1, 1.1, (u, i) => { const [x, y] = q(u); return [x + (i - 2) * 14, y + (i % 2) * 10]; }, 5, 46, fo, 9);
  if (t > pT) { ripples(ctx, B[0], B[1], pT, t, 0.9 * fo, 0.9, 0.38); burst(ctx, B[0], B[1], pT, t, 160, 0.4); }
};
// ---- laps: close on the tongue; the crosshair locks on it at "LAPS"; spirals swim to the tongue
FX.laps = (ctx, t, sc) => {
  const lT = rv(ws(4, 'LAPS')) + 0.04, [x, y] = lockAt(ctx, t, sc, 0.40, 0.66, lT, 88, [800, 1500]), fo = 1 - seg(t, sc.t1 - 0.15, sc.t1);
  swarm(ctx, t, lT - 0.1, 0.7, (u, i) => { const an = i / 5 * TAU; return [x + Math.cos(an) * 260 * (1 - u), y + 60 + Math.sin(an) * 110 * (1 - u)]; }, 5, 44, fo, 13);
};
// ---- paw: crosshair on the paw at "CUT"; spirals climb from the water into the paw on "CATCH"; lens on "LEPTOSPIROSIS"
FX.paw = (ctx, t, sc) => {
  const cT = rv(ws(5, 'CUT')) + 0.04, [px, py] = lockAt(ctx, t, sc, 0.465, 0.665, cT, 86, [800, 1500]);
  const fo = 1 - seg(t, sc.t1 - 0.2, sc.t1), kT = rv(ws(6, 'CATCH')), LT = rv(ws(6, 'LEPTOSPIROSIS'));
  if (t > cT) { const gt = t - cT - 0.1; if (gt > 0 && gt < 0.6) { const e = gt / 0.6; sparkle(ctx, px + 20, py - 30, 34 * Math.sin(e * Math.PI), Math.sin(e * Math.PI) * fo, e); } }
  const W0 = camPoint(sc, t, 0.62, 0.80);
  swarm(ctx, t, kT - 0.1, 0.9, (u, i) => [lerp(W0[0] + (i - 3) * 40, px + 10, u), lerp(W0[1] + (i % 3) * 25, py - 10, u)], 6, 46, fo, 17);
  const [lx, ly] = camPoint(sc, t, 0.73, 0.87); lens(ctx, lx, ly, 130, fo, t, 5, 7, eBack(clamp((t - LT) / 0.35)));
  if (t > LT) { popRings(ctx, lx, ly, LT, t, 130, fo, 80); sparks(ctx, lx, ly - 130, LT, t, 12, 19, 150, 0.6); }
};
// ---- organs: kidneys crack and dim on "KIDNEYS", a liver does the same on "LIVER"
function liverPath(ctx, s) {
  ctx.beginPath(); ctx.moveTo(-s * 1.1, -s * 0.25); ctx.bezierCurveTo(-s * 1.0, -s * 0.75, -s * 0.2, -s * 0.85, s * 0.45, -s * 0.7);
  ctx.bezierCurveTo(s * 0.95, -s * 0.6, s * 1.15, -s * 0.2, s * 0.9, s * 0.05); ctx.bezierCurveTo(s * 0.6, s * 0.35, s * 0.1, s * 0.75, -s * 0.35, s * 0.6);
  ctx.bezierCurveTo(-s * 0.8, s * 0.45, -s * 1.15, s * 0.15, -s * 1.1, -s * 0.25); ctx.closePath();
}
function organ(ctx, x, y, s, appear, dmg, t, a = 1) {
  if (a <= 0 || appear <= 0) return; const k = eBack(clamp(appear)); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; liverPath(ctx, s); ctx.fillStyle = 'rgba(15,11,6,0.86)'; ctx.fill(); ctx.restore();
  ctx.save(); liverPath(ctx, s * 0.86); ctx.clip(); const lvl = lerp(-s, s * 0.9, dmg); ctx.globalAlpha *= 0.85; ctx.fillStyle = gold(-s, s); ctx.fillRect(-s * 1.5, lvl, s * 3, s * 3); ctx.restore();
  liverPath(ctx, s); ctx.lineWidth = 7; ctx.strokeStyle = gold(-s, s); ctx.stroke();
  if (dmg > 0) { ctx.strokeStyle = 'rgba(15,11,6,0.95)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const c of [[-0.6, -0.5, -0.3, -0.1, -0.45, 0.25], [0.2, -0.6, 0.35, -0.2, 0.15, 0.15, 0.3, 0.4], [0.7, -0.3, 0.55, 0.0]]) { const n = c.length / 2, m = Math.max(1, Math.floor(n * clamp(dmg * 1.3)));
      ctx.beginPath(); ctx.moveTo(c[0] * s, c[1] * s); for (let i = 1; i < m; i++) ctx.lineTo(c[i * 2] * s, c[i * 2 + 1] * s); ctx.stroke(); } }
  ctx.restore();
}
FX.organs = (ctx, t, sc) => {
  const kT = rv(ws(7, 'KIDNEYS')), lT = rv(ws(7, 'LIVER')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  kidneys(ctx, 290, 760, 96, clamp((t - kT + 0.05) / 0.35), 0.15 + 0.75 * eIO(clamp((t - kT - 0.25) / 0.9)), t, fo);
  organ(ctx, 800, 770, 135, clamp((t - lT + 0.05) / 0.35), 0.15 + 0.75 * eIO(clamp((t - lT - 0.2) / 0.8)), t, fo);
  if (t > kT + 0.3) sparks(ctx, 290, 760, kT + 0.3, t, 10, 23, 150, 0.55); if (t > lT + 0.3) sparks(ctx, 800, 770, lT + 0.3, t, 10, 29, 140, 0.55);
};
// ---- people: the owner's bare hands hold the muddy paw; spirals jump from the paw to a gold person badge on "PEOPLE"
function personIcon(ctx, s) { ctx.beginPath(); ctx.arc(0, -s * 0.42, s * 0.3, 0, TAU); ctx.moveTo(-s * 0.62, s * 0.62); ctx.bezierCurveTo(-s * 0.6, s * 0.05, -s * 0.25, -s * 0.05, 0, -s * 0.05); ctx.bezierCurveTo(s * 0.25, -s * 0.05, s * 0.6, s * 0.05, s * 0.62, s * 0.62); ctx.closePath(); }
FX.people = (ctx, t, sc) => {
  const sT = rv(ws(8, 'SPREAD')), pT = rv(ws(8, 'PEOPLE')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1), H = camPoint(sc, t, 0.47, 0.50), Bx = 270, By = 430;
  const ga = eOut(clamp((t - sc.t0 - 0.1) / 0.3)) * fo; if (ga > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, H[0], H[1], 90 + 8 * Math.sin(t * 4), 0.3 * ga); ctx.restore();
    crosshair(ctx, H[0], H[1], 100, 1, t, ga * 0.9, false, true); }
  const q = u => [lerp(H[0], Bx, u), lerp(H[1], By, u) - Math.sin(u * Math.PI) * 140];
  const la = eIO(clamp((t - sT) / 0.6)); if (la > 0) { ctx.save(); ctx.globalAlpha *= fo; ctx.setLineDash([14, 10]); ctx.lineCap = 'round';
    for (const [lw, col] of [[9, INK], [4.5, gold(By, H[1])]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(...H); for (let i = 1; i <= 30; i++) ctx.lineTo(...q(i / 30 * la)); ctx.stroke(); } ctx.restore(); }
  swarm(ctx, t, sT, 0.9, (u, i) => { const [x, y] = q(u); return [x + (i - 2) * 12, y + (i % 2) * 14]; }, 4, 42, fo, 21);
  const k = eBack(clamp((t - pT) / 0.35)); if (k > 0) { ringBadge(ctx, Bx, By, 84, fo, k); ctx.save(); ctx.globalAlpha *= fo; ctx.translate(Bx, By + 6); ctx.scale(k, k);
    personIcon(ctx, 52); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.7)'; ctx.shadowBlur = 18; ctx.fillStyle = gold(-52, 52); ctx.fill(); ctx.restore(); ctx.restore();
    if (t > pT) { popRings(ctx, Bx, By, pT, t, 84, fo, 70); sparks(ctx, Bx, By, pT + 0.05, t, 12, 27, 160, 0.6); } }
};
// ---- bowl (Bodiam): a gold water-drop badge on "FRESH WATER"; the crosshair locks on the real bowl with a check on "BOWL"
FX.bowl = (ctx, t, sc) => {
  const fT = rv(ws(9, 'FRESH')), bT = rv(ws(9, 'BOWL')) + 0.04, fo = 1 - seg(t, sc.t1 - 0.2, sc.t1), B = camPoint(sc, t, 0.544, 0.781);
  const dk = eBack(clamp((t - fT) / 0.35)), DX = 880, DY = 930; /* over the moat, clear of the castle and the dog */ if (dk > 0) { ringBadge(ctx, DX, DY, 78, fo, dk); goldIcon(ctx, teardropPath, DX, DY + 8, 34, fo, dk); if (t > fT) sparks(ctx, DX, DY, fT + 0.1, t, 10, 31, 130, 0.55); }
  if (t > bT - 0.6) { lockAt(ctx, t, sc, 0.544, 0.781, bT, 78, [DX, DY]); checkCircle(ctx, B[0] - 120, B[1] + 95, 36, clamp((t - bT - 0.1) / 0.5), fo); if (t > bT + 0.35) sparks(ctx, B[0] - 120, B[1] + 95, bT + 0.35, t, 10, 33, 120, 0.55); }
};
// ---- no drinking: a gold "no" sign (ring + slash) over the puddle at the dog's feet on "PUDDLES"
FX.nodrink = (ctx, t, sc) => {
  const pT = rv(ws(10, 'PUDDLES')), fo = 1 - seg(t, sc.t1 - 0.2, sc.t1), [x, y] = camPoint(sc, t, 0.43, 0.875), k = eBack(clamp((t - pT) / 0.35)); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= fo; ctx.translate(x, y); ctx.scale(k, k); const R = 120;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 24; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = 'rgba(12,9,5,0.45)'; ctx.fill(); ctx.restore();
  goldIcon(ctx, teardropPath, 0, 8, 46, 1, 1, 0.6);
  for (const [lw, col] of [[30, INK], [20, gold(-R, R)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-R * 0.7, -R * 0.7); ctx.lineTo(R * 0.7, R * 0.7); ctx.stroke(); }
  ctx.restore(); if (t > pT) { popRings(ctx, x, y, pT, t, 120, fo, 80); sparks(ctx, x, y - 120, pT + 0.05, t, 12, 35, 150, 0.6); }
};
// ---- signs: three symptom badges pop at their words (TIRED: red battery level, the agreed exception)
function badge(ctx, x, y, kind, label, a, t) {
  if (a <= 0) return; const s = eBack(clamp(a)), r = 62; ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 22; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = 'rgba(12,9,5,0.94)'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = gold(-r, r); ctx.stroke();
  const g = gold(-30, 30); ctx.strokeStyle = g; ctx.fillStyle = g; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'battery') { rr(ctx, -30, -17, 54, 34, 6); ctx.stroke(); ctx.fillRect(26, -7, 7, 14); const lv = 0.5 + 0.5 * Math.sin(t * 6);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * lv; ctx.shadowColor = 'rgba(255,40,30,0.9)'; ctx.shadowBlur = 12 * lv; ctx.fillStyle = '#E8231A'; ctx.fillRect(-24, -11, 12, 22); ctx.restore(); }
  if (kind === 'vomit') { ctx.beginPath(); ctx.ellipse(0, -6, 26, 20, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(-5, -14); ctx.lineTo(4, -2); ctx.lineTo(14, -10); ctx.stroke();
    for (const [dx, dy, r2] of [[-10, 26, 5], [2, 34, 6], [13, 25, 4.5]]) { ctx.beginPath(); ctx.arc(dx, dy, r2, 0, TAU); ctx.fill(); } }
  if (kind === 'thirst') { ctx.save(); ctx.translate(-8, 4); teardropPath(ctx, 18); ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.moveTo(22, 18); ctx.lineTo(22, -18); ctx.moveTo(12, -8); ctx.lineTo(22, -20); ctx.lineTo(32, -8); ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.font = `900 30px ${FONT}`; try { ctx.letterSpacing = '1px'; } catch (e) { } ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeText(label, 0, r + 42); ctx.fillStyle = gold(r + 14, r + 44); ctx.fillText(label, 0, r + 42);
  ctx.restore();
}
FX.signs = (ctx, t, sc) => {
  badge(ctx, 220, 880, 'battery', 'TIRED', (t - rv(ws(11, 'TIRED'))) / 0.35, t);
  badge(ctx, 540, 830, 'vomit', 'VOMITING', (t - rv(ws(11, 'VOMITS'))) / 0.35, t);
  badge(ctx, 860, 880, 'thirst', 'DRINKS MORE', (t - rv(ws(11, 'MUCH'))) / 0.35, t);
};
// ---- vet: gold call button on "CALL YOUR VET"; then a gold syringe + shield check on "VACCINE"
function syringe(ctx, s) { ctx.save(); ctx.rotate(-0.75); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const body = () => { ctx.beginPath(); rr(ctx, -s * 0.22, -s * 0.55, s * 0.44, s * 0.95, s * 0.08); };
  body(); ctx.lineWidth = s * 0.16; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = gold(-s, s); ctx.fill();
  ctx.fillStyle = INK; for (let i = 0; i < 3; i++) ctx.fillRect(-s * 0.22, -s * 0.3 + i * s * 0.22, s * 0.2, s * 0.05);
  ctx.lineWidth = s * 0.12; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(0, -s * 0.9); ctx.moveTo(-s * 0.25, -s * 0.9); ctx.lineTo(s * 0.25, -s * 0.9); ctx.stroke();
  ctx.lineWidth = s * 0.06; ctx.strokeStyle = gold(-s, s); ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(0, -s * 0.9); ctx.moveTo(-s * 0.25, -s * 0.9); ctx.lineTo(s * 0.25, -s * 0.9); ctx.stroke();
  ctx.lineWidth = s * 0.1; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, s * 0.4); ctx.lineTo(0, s * 0.95); ctx.stroke(); ctx.lineWidth = s * 0.04; ctx.strokeStyle = gold(-s, s); ctx.stroke();
  ctx.restore(); }
FX.vet = (ctx, t, sc) => {
  const cT = rv(GRP[12].s) + 0.05, pv = rv(ws(12, 'VET')), vT = rv(ws(13, 'VACCINE')), x = 540, y = 330, R = 82, fo = 1 - seg(t, sc.t1 - 0.2, sc.t1);
  const pa = eOut(clamp((t - cT) / 0.3)) * (1 - eOut(clamp((t - vT + 0.25) / 0.25)));
  if (pa > 0) { ctx.save(); ctx.globalAlpha *= pa * fo; for (let i = 0; i < 3; i++) { const u = ((t - cT) * 1.1 + i / 3) % 1; ctx.strokeStyle = `rgba(250,200,58,${(1 - u) * 0.75})`; ctx.lineWidth = 6 * (1 - u) + 1; ctx.beginPath(); ctx.arc(x, y, R * (1 + u * 0.6), 0, TAU); ctx.stroke(); }
    const s = eBack(clamp((t - cT) / 0.35)) * (1 + (t > pv ? 0.05 * Math.max(0, Math.sin((t - pv) * 9)) : 0)); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = gold(-R, R); ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,248,220,0.85)'; ctx.beginPath(); ctx.arc(0, 0, R - 10, 0, TAU); ctx.stroke();
    ctx.rotate(t > pv ? 0.12 * Math.sin((t - pv) * 22) * Math.exp(-(t - pv) * 3) : 0); ctx.fillStyle = INK; ctx.scale(3.8, 3.8); ctx.translate(-12, -12);
    ctx.fill(new Path2D('M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z')); ctx.restore(); }
  const vk = eBack(clamp((t - vT + 0.1) / 0.35)); if (vk > 0) { ringBadge(ctx, x - 70, y, 78, fo, vk); ctx.save(); ctx.globalAlpha *= fo; ctx.translate(x - 70, y); ctx.scale(vk, vk); syringe(ctx, 52); ctx.restore();
    plusShield(ctx, x + 95, y, 60, clamp((t - vT) / 0.35), clamp((t - vT - 0.25) / 0.3), t, fo); if (t > vT + 0.4) sparks(ctx, x + 95, y, vT + 0.4, t, 12, 37, 160, 0.6); }
};
// ---- question: medallion with the puddle and a gold "?" on "PUDDLES"; then a comment bubble on "comments"
FX.question = (ctx, t, sc) => {
  const t0 = rv(GRP[14].s), tq = rv(GRP[15].s), a = eOut(clamp((t - t0) / 0.3)) * (1 - seg(t, tq - 0.15, tq + 0.05)), cx = 230, cy = 1180;
  if (a > 0) { const R = 104, s = lerp(0.85, 1, eBack(clamp((t - t0) / 0.4))) * (1 + 0.02 * Math.sin(t * 3)); ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.5)'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(0, 0, R + 12, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); thumbRing(ctx, 'puddle_thumb', 0, 0, R, 8);
    const qk = eBack(clamp((t - rv(ws(14, 'PUDDLES'))) / 0.35)); if (qk > 0) { ctx.save(); ctx.translate(R * 0.8, -R * 0.8); ctx.scale(qk, qk); ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = gold(-44, 44); ctx.stroke(); ctx.textAlign = 'center'; goldText(ctx, '?', 0, 22, 60, 0.6); ctx.restore(); }
    ctx.restore(); }
  const bk = clamp((t - tq) / 0.35); if (bk > 0) { bubble(ctx, cx, cy - 10, 280, 160, bk, t, 1);
    const ck = rv(ws(15, 'COMMENTS')); if (t > ck) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, cx, cy - 10, 200, 0.35 * Math.exp(-(t - ck) * 2.5)); ctx.restore(); } }
};
// ---- follow: gold FOLLOW pill turns into FOLLOWING; a gold shield with a check on "SAFE"
FX.follow = (ctx, t, sc) => {
  const tf = rv(ws(16, 'FOLLOW')), ts = rv(ws(16, 'SAFE')), k = clamp((t - tf + 0.05) / 0.3); if (k <= 0) return;
  const x = 330, y = 1470, w = 360, h = 104, pressed = clamp((t - tf - 0.35) / 0.2), s = eBack(k) * (1 - 0.06 * Math.sin(pressed * Math.PI));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 30; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = pressed >= 1 ? 'rgba(12,9,5,0.94)' : gold(-h / 2, h / 2); ctx.fill(); ctx.restore();
  rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 5; ctx.strokeStyle = gold(-h / 2, h / 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = `900 44px ${FONT}`; try { ctx.letterSpacing = '2px'; } catch (e) { }
  if (pressed < 1) { ctx.fillStyle = INK; ctx.fillText('FOLLOW', 0, 16); } else { goldText(ctx, 'FOLLOWING', 0, 16, 40); }
  ctx.restore();
  if (pressed > 0 && pressed < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 160, 0.4 * (1 - pressed)); ctx.restore(); }
  plusShield(ctx, 760, 1470, 66, clamp((t - ts + 0.3) / 0.35), clamp((t - ts) / 0.3), t, 1);
  if (t > ts + 0.15) sparks(ctx, 760, 1470, ts + 0.15, t, 12, 13, 170, 0.6);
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
