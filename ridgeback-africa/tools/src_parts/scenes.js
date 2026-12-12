// ===== scenes: Dog Imperium breed video: Rhodesian Ridgeback (Pasmine Imperija; Africa, Zimbabwe easter egg) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 31.82;                               // last word "breed." ends 31.80 (voice file 31.88, TEMPO 1.10)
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
  { key: 'hook',     img: 'hook',     g: 0,  cam: { s: [1.02, 1.08], p: [.45, .25] }, capY: 200, capSize: 60 },   // text above the lioness
  { key: 'pack',     img: 'pack',     g: 1,  cam: { s: [1.00, 1.08], p: [.55, .45] } },
  { key: 'ridge',    img: 'ridge',    g: 4,  cam: { s: [1.06, 1.30], p: [.43, .56] } },   // the camera moves in on the ridge
  { key: 'rocks',    img: 'rocks',    g: 7,  cam: { s: [1.02, 1.08], p: [.40, .50] } },
  { key: 'portrait', img: 'portrait', g: 8,  cam: { s: [1.00, 1.06], p: [.55, .45] } },
  { key: 'puppy',    img: 'puppy',    g: 10, cam: { s: [1.02, 1.10], p: [.60, .62] } },
  { key: 'run',      img: 'run',      g: 11, cam: { s: [1.00, 1.08], p: [.50, .55] } },
  { key: 'baobab',   img: 'baobab',   g: 13, cam: { s: [1.02, 1.08], p: [.45, .65] } },
  { key: 'sunset',   img: 'sunset',   g: 15, cam: { s: [1.02, 1.08], p: [.40, .50] } },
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
const FULL = { 0: ['LIONS'], 1: ['NEVER'], 3: ['BAY'], 5: ['WRONG'], 9: ['ASIA'], 10: ['WITHOUT'] };   // 6 full effects (no green words in a breed video)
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
// ===== Rhodesian Ridgeback video (Pasmine Imperija): helpers =====
// gold outline of Africa (no country marked: the exact place stays a mystery), height ~2s
const AFRICA = [[-0.55,-0.95],[-0.2,-1.0],[0.15,-0.94],[0.38,-0.9],[0.46,-0.64],[0.62,-0.36],[0.95,-0.22],[0.72,0.02],[0.56,0.3],[0.5,0.56],[0.3,0.84],[0.08,0.98],[-0.06,0.9],[-0.15,0.6],[-0.2,0.3],[-0.14,0.05],[-0.26,-0.1],[-0.55,-0.12],[-0.84,-0.26],[-0.98,-0.46],[-0.86,-0.76]];
function africaPath(ctx, s) {
  const P = AFRICA.map(([x, y]) => [x * s, y * s]), n = P.length; ctx.beginPath();
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) ctx.moveTo(m[0], m[1]); else ctx.quadraticCurveTo(a[0], a[1], m[0], m[1]); }
  const a = P[0], b = P[1]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.closePath();
  ctx.moveTo(s * 0.8, s * 0.5); ctx.ellipse(s * 0.74, s * 0.6, s * 0.06, s * 0.15, 0.35, 0, TAU);   // Madagascar
}
// Africa medallion: outline draws itself (p), then fills with gold (fill)
function africaBadge(ctx, x, y, r, appear, p, fill, t, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + r * 0.02); ctx.scale(k, k); const s = r * 0.6;
  if (fill > 0) { ctx.save(); ctx.globalAlpha *= eOut(clamp(fill)); ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 24; africaPath(ctx, s); ctx.fillStyle = gold(-s, s); ctx.fill(); ctx.restore(); }
  ctx.save(); africaPath(ctx, s); ctx.setLineDash([s * 9 * clamp(p), s * 9]); ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = gold(-s, s); ctx.stroke(); ctx.restore();
  ctx.restore();
}
// gold fangs (catch: "never meant to KILL them" -> slash)
function fangIcon(ctx, s) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-s * 0.85, -s * 0.55); ctx.quadraticCurveTo(0, -s * 0.85, s * 0.85, -s * 0.55); ctx.lineTo(s * 0.85, -s * 0.3); ctx.quadraticCurveTo(0, -s * 0.55, -s * 0.85, -s * 0.3); ctx.closePath(); }, s, 0.08);
  for (const sx of [-1, 1]) fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(sx * s * 0.62, -s * 0.38); ctx.quadraticCurveTo(sx * s * 0.6, s * 0.3, sx * s * 0.36, s * 0.78); ctx.quadraticCurveTo(sx * s * 0.34, s * 0.1, sx * s * 0.2, -s * 0.44); ctx.closePath(); }, s, 0.08);
}
// gold lion head seen from the front: lobed mane, rounded ears, lighter face with ink eyes, nose and muzzle
function lionIcon(ctx, s) {
  ctx.save(); ctx.translate(0, -s * 0.02);
  const mane = () => { ctx.beginPath(); for (let i = 0; i <= 120; i++) { const an = i / 120 * TAU, r = s * (0.77 + 0.17 * Math.pow(0.5 + 0.5 * Math.cos(an * 11), 0.8)) * (1 + 0.1 * Math.max(0, Math.sin(an))); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); };
  fillIcon(ctx, mane, s, 0.08);
  ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, s * 0.035); ctx.strokeStyle = 'rgba(11,8,5,0.55)';
  for (let i = 0; i < 11; i++) { const an = (i + 0.5) / 11 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(an) * s * 0.6, Math.sin(an) * s * 0.6); ctx.lineTo(Math.cos(an) * s * 0.78, Math.sin(an) * s * 0.78); ctx.stroke(); }
  for (const sx of [-1, 1]) fillIcon(ctx, () => { ctx.beginPath(); ctx.arc(sx * s * 0.31, -s * 0.42, s * 0.1, 0, TAU); }, s, 0.07);
  const face = () => { ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.bezierCurveTo(s * 0.36, -s * 0.5, s * 0.5, -s * 0.22, s * 0.44, s * 0.08); ctx.bezierCurveTo(s * 0.38, s * 0.36, s * 0.18, s * 0.52, 0, s * 0.54);
    ctx.bezierCurveTo(-s * 0.18, s * 0.52, -s * 0.38, s * 0.36, -s * 0.44, s * 0.08); ctx.bezierCurveTo(-s * 0.5, -s * 0.22, -s * 0.36, -s * 0.5, 0, -s * 0.5); ctx.closePath(); };
  fillIcon(ctx, face, s, 0.07); face(); ctx.fillStyle = 'rgba(255,244,200,0.32)'; ctx.fill();
  ctx.fillStyle = INK;
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * s * 0.17, -s * 0.08); ctx.rotate(sx * 0.42); ctx.beginPath(); ctx.ellipse(0, 0, s * 0.085, s * 0.045, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.lineWidth = Math.max(2, s * 0.03); ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(sx * s * 0.06, -s * 0.13); ctx.quadraticCurveTo(sx * s * 0.17, -s * 0.24, sx * s * 0.3, -s * 0.22); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-s * 0.12, s * 0.12); ctx.quadraticCurveTo(0, s * 0.08, s * 0.12, s * 0.12); ctx.quadraticCurveTo(s * 0.06, s * 0.24, 0, s * 0.26); ctx.quadraticCurveTo(-s * 0.06, s * 0.24, -s * 0.12, s * 0.12); ctx.closePath(); ctx.fill();
  ctx.lineWidth = Math.max(2.5, s * 0.035); ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, s * 0.26); ctx.lineTo(0, s * 0.33);
  ctx.moveTo(-s * 0.15, s * 0.36); ctx.quadraticCurveTo(-s * 0.07, s * 0.42, 0, s * 0.33); ctx.quadraticCurveTo(s * 0.07, s * 0.42, s * 0.15, s * 0.36); ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,225,0.4)'; ctx.beginPath(); ctx.ellipse(-s * 0.5, -s * 0.35, s * 0.06, s * 0.18, 0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
// gold ridge symbol seen from above: tapered strip with two whorls (same shape as the traced ridge); off 0..1 fades it to an empty outline
function ridgeIcon(ctx, s, off = 0) {
  const path = () => { ctx.beginPath(); ctx.moveTo(-s * 0.42, -s * 0.78); ctx.bezierCurveTo(-s * 0.5, -s * 0.2, -s * 0.18, s * 0.5, 0, s * 0.95); ctx.bezierCurveTo(s * 0.18, s * 0.5, s * 0.5, -s * 0.2, s * 0.42, -s * 0.78); ctx.quadraticCurveTo(0, -s * 0.95, -s * 0.42, -s * 0.78); ctx.closePath(); };
  ctx.save(); path(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, s * 0.1); ctx.strokeStyle = INK; ctx.stroke();
  ctx.globalAlpha *= 1 - 0.85 * clamp(off); ctx.fillStyle = gold(-s, s); ctx.fill(); ctx.restore();
  if (off > 0) { ctx.save(); path(); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(250,200,58,${0.8 * clamp(off)})`; ctx.stroke(); ctx.restore(); }
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * s * 0.2, -s * 0.55); ctx.globalAlpha *= 1 - 0.8 * clamp(off); ctx.lineWidth = Math.max(2.5, s * 0.05); ctx.strokeStyle = INK; ctx.beginPath();
    for (let i = 0; i <= 26; i++) { const an = sx * i / 26 * TAU * 1.6, rr2 = s * 0.15 * i / 26; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * rr2, Math.sin(an) * rr2); } ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = 'rgba(255,250,225,0.35)'; ctx.globalAlpha *= 1 - clamp(off); ctx.beginPath(); ctx.ellipse(-s * 0.2, -s * 0.1, s * 0.06, s * 0.3, 0.2, 0, TAU); ctx.fill();
}
// gold DNA double helix in a black-gold ring; hi = highlighted band (0..1), dup = the band duplicates (a copy slides down next to it)
function dnaBadge(ctx, x, y, r, appear, hi, dup, t, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, r - 14, 0, TAU); ctx.clip(); ctx.rotate(-0.35);
  const H2 = r * 0.95, A = r * 0.34, ph = t * 2.2, N = 9, band = [3, 4], d = eOut(clamp(dup));
  const sx = (yy, side) => Math.sin(yy / H2 * Math.PI * 2.2 + ph + side * Math.PI) * A;
  for (let i = 0; i < N; i++) { const yy = -H2 + (i + 0.5) * 2 * H2 / N, inBand = band.includes(i);
    const x0 = sx(yy, 0), x1 = sx(yy, 1), lit = inBand ? clamp(hi) : 0;
    ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = lit > 0 ? `rgba(255,240,190,${0.55 + 0.45 * lit})` : 'rgba(250,200,58,0.6)'; ctx.stroke();
    if (lit > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, (x0 + x1) / 2, yy, 26, 0.35 * lit); ctx.restore(); } }
  if (d > 0) { const dy = 2 * H2 / N * 2 * d; for (const i of band) { const yy = -H2 + (i + 0.5) * 2 * H2 / N + dy;   // the duplicated copy
      ctx.save(); ctx.globalAlpha *= d; const x0 = sx(yy, 0), x1 = sx(yy, 1); ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,240,190,1)'; ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, (x0 + x1) / 2, yy, 26, 0.35); ctx.restore(); } }
  for (const side of [0, 1]) strokeGold(ctx, () => { ctx.beginPath(); for (let j = 0; j <= 60; j++) { const yy = -H2 + j / 60 * 2 * H2; ctx[j ? 'lineTo' : 'moveTo'](sx(yy, side), yy); } }, 6, -H2, H2);
  ctx.restore();
}
// ring of the 7 days (M T W T F S S, dim) that light up one by one; gold paw in the centre
function dayRing(ctx, x, y, r, appear, p, t, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(241,199,91,0.95)';
  if (p > 0.001) { ctx.beginPath(); ctx.arc(0, 0, r - 24, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(p)); ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${Math.round(r * 0.2)}px ${FONT}`; try { ctx.letterSpacing = '0px'; } catch (e) { }
  'MTWTFSS'.split('').forEach((L, i) => { const an = (i + 0.5) / 7 * TAU, rr2 = r - 54, lx = Math.sin(an) * rr2, ly = -Math.cos(an) * rr2, on = clamp((p * 7 - i - 0.5) * 3);
    ctx.fillStyle = 'rgba(241,199,91,0.4)'; ctx.fillText(L, lx, ly);
    if (on > 0) { ctx.save(); ctx.globalAlpha *= on; ctx.shadowColor = 'rgba(255,205,70,0.95)'; ctx.shadowBlur = 16; ctx.fillStyle = gold(ly - 14, ly + 14); ctx.fillText(L, lx, ly); ctx.restore(); } });
  ctx.save(); ctx.scale(0.42, 0.42); ctx.translate(0, r * 0.08); pawIcon(ctx, r * 0.62); ctx.restore();
  ctx.restore();
}
// gold chevron arrow (points up when dir = -1, down when dir = 1)
function chevron(ctx, x, y, s, dir, a) {
  if (a <= 0) return; strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(x - s, y - dir * s * 0.55); ctx.lineTo(x, y + dir * s * 0.45); ctx.lineTo(x + s, y - dir * s * 0.55); }, Math.max(4, s * 0.32), y - s, y + s, a);
}
function qIcon(ctx, s) { ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${Math.round(s * 1.9)}px ${FONT}`; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText('?', 0, s * 0.08); ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 18; ctx.fillStyle = gold(-s, s); ctx.fillText('?', 0, s * 0.08); ctx.restore(); }

// ---- hook: the crosshair searches from frame 0 and locks on the lioness in the grass on "LIONS" (blinks 3x)
FX.hook = (ctx, t, sc) => {
  const lT = rv(ws(0, 'LIONS')) + 0.04;
  const [x, y] = lockAt(ctx, t, sc, 0.62, 0.278, lT, 78, [760, 1250], 1, -0.25);
  if (t > lT && t < lT + 0.8) sparks(ctx, x, y, lT, t, 10, 3, 150, 0.55);
};
// ---- pack: catch -> gold fangs, slashed on "KILL"; on "PACKS" a gold ring pops on each dog; on "BAY" a gold ring closes around the lioness;
// on "UNTIL" a stopwatch runs (until the hunter arrived)
const LIONESS = [[0.7243, 0.3707], [0.7176, 0.3671], [0.7042, 0.3680], [0.7035, 0.3669], [0.6965, 0.3664], [0.6933, 0.3650], [0.6831, 0.3654], [0.6718, 0.3674], [0.6604, 0.3674], [0.6600, 0.3665], [0.6569, 0.3659], [0.6481, 0.3654], [0.6431, 0.3680], [0.6361, 0.3691], [0.6194, 0.3676], [0.6171, 0.3690], [0.6171, 0.3707], [0.6190, 0.3743], [0.6218, 0.3753], [0.6225, 0.3803], [0.6208, 0.3814], [0.6208, 0.3829], [0.6317, 0.3913], [0.6317, 0.3924], [0.6331, 0.3931], [0.6329, 0.3958], [0.6201, 0.3954], [0.6162, 0.3982], [0.6146, 0.4012], [0.6097, 0.4039], [0.6023, 0.4051], [0.6014, 0.4081], [0.6051, 0.4087], [0.6053, 0.4095], [0.6081, 0.4104], [0.6183, 0.4104], [0.6185, 0.4076], [0.6326, 0.4064], [0.6336, 0.4059], [0.6382, 0.4059], [0.6461, 0.4083], [0.6500, 0.4105], [0.6697, 0.4100], [0.6706, 0.4081], [0.6738, 0.4060], [0.6870, 0.4038], [0.6900, 0.4013], [0.6903, 0.3996], [0.6942, 0.3991], [0.7104, 0.3995], [0.7106, 0.3990], [0.7134, 0.3990], [0.7181, 0.3970], [0.7192, 0.3923], [0.7271, 0.3914], [0.7282, 0.3904], [0.7308, 0.3900], [0.7299, 0.3786], [0.7282, 0.3777], [0.7280, 0.3759], [0.7259, 0.3741], [0.7259, 0.3728], [0.7243, 0.3719]];   // outline of the crouching lioness in media/out/pack.jpg (normalised), from tools/dev/lioness_mask.py (GrabCut)
FX.pack = (ctx, t, sc) => {
  const nT = rv(ws(1, 'NEVER')), kT = rv(ws(1, 'KILL')), g2 = rv(GRP[2].s), pT = rv(ws(2, 'PACKS')), bT = rv(ws(3, 'BAY')), g4 = rv(ws(3, 'UNTIL')), hT = rv(ws(3, 'HUNTER')), fo = scFo(sc, t);
  const X = 165, Y = 900, R = 105, fa = 1 - seg(t, g2 - 0.05, g2 + 0.2);
  iconBadge(ctx, lionIcon, X, Y, R, (t - nT + 0.1) / 0.3, fo * fa);
  // the lion was never the target: a gold crosshair settles over it on "NEVER" and bursts into sparks on "KILL"; the lion stays untouched
  if (t > nT && t < kT + 0.3) { const ap = eOut(clamp((t - nT) / 0.3)), bu = clamp((t - kT) / 0.25);
    crosshair(ctx, X, Y, R * 0.78 * (1.25 - 0.25 * ap) * (1 + 0.45 * eOut(bu)), clamp((t - nT) / 0.4), t, fo * fa * ap * (1 - bu), true, true); }
  if (t > kT && t < kT + 0.9) { [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy], i) => sparks(ctx, X + dx * R * 0.95, Y + dy * R * 0.95, kT, t, 6, 3 + i, 130, 0.6)); popRings(ctx, X, Y, kT, t, R, fo * fa, 60); }
  if (t > pT - 0.1) [[0.30, 0.56], [0.50, 0.63], [0.71, 0.56]].forEach(([ix, iy], i) => { const t0 = pT - 0.1 + i * 0.12; if (t < t0) return; const [x, y] = camPoint(sc, t, ix, iy);
    const k = eBack(clamp((t - t0) / 0.3)), a = fo * (1 - seg(t, bT + 0.6, bT + 1.0)); ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(x, y, 34 * k, 0, TAU); ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = gold(y - 34, y + 34); ctx.stroke(); glowDot(ctx, x, y, 10 * k, 0.9); ctx.restore();
    if (t - t0 < 0.8) popRings(ctx, x, y, t0, t, 34, a * 0.7, 50); });
  if (t > bT - 0.1) {   // the lioness is gilded along her edges: a gold rim traces her outline on "BAY", then glows softly (no ring)
    const P = LIONESS.map(([ix, iy]) => camPoint(sc, t, ix, iy)), p = eIO(clamp((t - bT + 0.1) / 0.55)), n = P.length, m = Math.max(2, Math.ceil(n * p));
    const path = () => { ctx.beginPath(); for (let i = 0; i <= m; i++) { const a0 = P[i % n], a1 = P[(i + 1) % n], mx = (a0[0] + a1[0]) / 2, my = (a0[1] + a1[1]) / 2; if (!i) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(a0[0], a0[1], mx, my); } };
    const gl = 0.6 + 0.4 * Math.sin((t - bT) * 4);
    ctx.save(); ctx.globalAlpha *= fo; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    path(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(11,8,5,0.35)'; ctx.stroke();
    path(); ctx.shadowColor = `rgba(255,205,70,${0.95 * gl})`; ctx.shadowBlur = 18; ctx.lineWidth = 2.6; ctx.strokeStyle = gold(P[0][1] - 50, P[0][1] + 50); ctx.stroke(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter'; path(); ctx.lineWidth = 11; ctx.strokeStyle = `rgba(250,200,58,${0.28 * gl})`; ctx.stroke();
    ctx.restore();
    if (t > bT + 0.45 && t < bT + 1.2) sparks(ctx, P[0][0], P[0][1], bT + 0.45, t, 10, 11, 120, 0.6); }
  if (t > g4 - 0.15) { stopwatch(ctx, X, Y, 92, (t - g4 + 0.15) / 0.3, t, (t - g4) * 4.5, fo); if (t > hT && t < hT + 0.8) sparks(ctx, X, Y, hT, t, 10, 7, 130, 0.5); }
};
// ---- ridge: the camera moves in on the back; crosshair on the whorls on "BACK"; on "WRONG WAY" the strip is traced in gold and
// gold arrows show the hair inside pointing UP (toward the head) and outside pointing DOWN; on "TWO WHORLS" two gold spirals light up on the whorls
const RIDGE_L = [[0.353, 0.446], [0.370, 0.511], [0.406, 0.590], [0.440, 0.660], [0.472, 0.719]], RIDGE_R = [[0.507, 0.437], [0.503, 0.511], [0.499, 0.590], [0.489, 0.660], [0.480, 0.719]], RIDGE_TIP = [0.476, 0.729], WHORLS = [[0.384, 0.443], [0.475, 0.4375]];
FX.ridge = (ctx, t, sc) => {
  const bT = rv(ws(4, 'BACK')) + 0.04, wT = rv(ws(5, 'WRONG')), twT = rv(ws(6, 'TWO')), whT = rv(ws(6, 'WHORLS')), fo = scFo(sc, t);
  const cp = ([ix, iy]) => camPoint(sc, t, ix, iy), ca = 1 - seg(t, wT - 0.2, wT + 0.1);
  lockAt(ctx, t, sc, 0.43, 0.44, bT, 80, [540, 1300], ca);
  if (t > wT - 0.05) { const p = eIO(clamp((t - wT + 0.05) / 0.6));   // trace both edges from the whorls down to the tip
    for (const E of [RIDGE_L, RIDGE_R]) { const pts = [...E, RIDGE_TIP].map(cp), n = pts.length - 1;
      strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(...pts[0]); const m = p * n; for (let i = 1; i <= Math.ceil(m); i++) { const f = Math.min(1, m - (i - 1)); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); } }, 5, 700, 1500, fo); }
    const aa = fo * eOut(clamp((t - wT - 0.3) / 0.3)) * (1 - 0.6 * seg(t, twT - 0.2, twT + 0.2));
    for (const v of [0.18, 0.42, 0.66]) { const L = cp([lerp(RIDGE_L[0][0], RIDGE_TIP[0], v), lerp(RIDGE_L[0][1], RIDGE_TIP[1], v)]), Rr = cp([lerp(RIDGE_R[0][0], RIDGE_TIP[0], v), lerp(RIDGE_R[0][1], RIDGE_TIP[1], v)]);
      const mx = (L[0] + Rr[0]) / 2, my = (L[1] + Rr[1]) / 2, bob = Math.sin(t * 4 + v * 6) * 5;
      chevron(ctx, mx, my - bob, 17, -1, aa);   // inside the ridge: hair grows UP
      chevron(ctx, L[0] - 70, L[1] + bob, 15, 1, aa * 0.85); chevron(ctx, Rr[0] + 70, Rr[1] + bob, 15, 1, aa * 0.85); } }   // the rest of the coat: DOWN
  WHORLS.forEach((w, i) => { const t0 = (i ? whT : twT); if (t < t0 - 0.05) return; const [x, y] = cp(w), k = eBack(clamp((t - t0 + 0.05) / 0.3));
    ctx.save(); ctx.translate(x, y); ctx.rotate((i ? -1 : 1) * t * 1.2); ctx.scale(k, k); ctx.lineCap = 'round';
    const sp = () => { ctx.beginPath(); for (let j = 0; j <= 40; j++) { const an = (i ? -1 : 1) * j / 40 * TAU * 2, rr2 = 30 * j / 40; ctx[j ? 'lineTo' : 'moveTo'](Math.cos(an) * rr2, Math.sin(an) * rr2); } };
    sp(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.globalAlpha *= fo; ctx.stroke(); sp(); ctx.lineWidth = 5; ctx.strokeStyle = gold(-30, 30); ctx.stroke(); ctx.restore();
    if (t - t0 < 0.8) popRings(ctx, x, y, t0, t, 32, fo, 45); });
};
// ---- rocks: an Africa medallion draws its outline from "CAME FROM" and fills with gold on "AFRICA" (no country marked)
FX.rocks = (ctx, t, sc) => {
  const kT = rv(ws(7, 'KHOIKHOI')), aT = rv(ws(7, 'AFRICA')), fo = scFo(sc, t), X = 205, Y = 1360, R = 128;
  africaBadge(ctx, X, Y, R, (t - sc.t0 - 0.1) / 0.3, (t - sc.t0) / (aT - sc.t0), (t - aT) / 0.35, t, fo);
  if (t > aT && t < aT + 0.9) { popRings(ctx, X, Y, aT, t, R, fo, 70); sparks(ctx, X, Y, aT + 0.05, t, 12, 9, 160, 0.6); }
  void kT;
};
// ---- portrait: a DNA badge on "TINY"; on "DUPLICATED" a gold band of the helix copies itself; on "SAME MUTATION" a second, identical
// DNA badge appears below (the breed in Asia) and both bands glow together on "ASIA"
FX.portrait = (ctx, t, sc) => {
  const tT = rv(ws(8, 'TINY')), dT = rv(ws(8, 'DUPLICATED')), dnaT = rv(ws(8, 'DNA')), sT = rv(ws(9, 'SAME')), asT = rv(ws(9, 'ASIA')), fo = scFo(sc, t);
  const X = 135, Y1 = 1430, Y2 = 1690, R = 96;
  dnaBadge(ctx, X, Y1, R, (t - tT + 0.1) / 0.3, (t - dT + 0.1) / 0.25, (t - dT - 0.15) / 0.5, t, fo);
  if (t > dnaT && t < dnaT + 0.8) popRings(ctx, X, Y1, dnaT, t, R, fo, 60);
  if (t > sT - 0.1) { const lk = eIO(clamp((t - sT + 0.1) / 0.35)); strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(X, Y1 + R); ctx.lineTo(X, Y1 + R + (Y2 - Y1 - 2 * R) * lk); }, 5, Y1, Y2, fo);
    dnaBadge(ctx, X, Y2, R, (t - sT - 0.15) / 0.3, 1, 1, t, fo); }
  if (t > asT && t < asT + 0.9) { for (const y of [Y1, Y2]) { popRings(ctx, X, y, asT, t, R, fo, 60); } sparks(ctx, X, Y2, asT + 0.05, t, 12, 5, 150, 0.6); }
};
// ---- puppy: a gold ridge symbol (same shape as the traced ridge); on "WITHOUT" it empties to an outline and is slashed
FX.puppy = (ctx, t, sc) => {
  const wT = rv(ws(10, 'WITHOUT')), rT = rv(ws(10, 'RIDGE')), fo = scFo(sc, t), X = 205, Y = 1170, R = 112;
  iconBadge(ctx, (c, s) => ridgeIcon(c, s, (t - wT) / 0.35), X, Y, R, (t - sc.t0 - 0.1) / 0.3, fo);
  slash(ctx, X, Y, R, (t - wT - 0.2) / 0.35, fo);
  if (t > rT && t < rT + 0.8) popRings(ctx, X, Y, rT, t, R, fo, 60);
};
// ---- run: a gold clock with 12 / 3 / 6 / 9 on "HOURS" (the hand moves 12 -> 3, the 3 lights up); on "DAILY" it turns into a ring of the
// 7 days that light up one by one around a gold paw
FX.run = (ctx, t, sc) => {
  const hT = rv(ws(11, 'HOURS')), dT = rv(ws(11, 'DAILY')), fo = scFo(sc, t), X = 835, Y = 930, R = 118, D = 1.0;
  const ca = 1 - seg(t, dT - 0.15, dT + 0.1), aT = hT + 0.05 + D;
  if (t > hT - 0.1 && ca > 0) { const ap = eBack(clamp((t - hT + 0.1) / 0.3)); ctx.save(); ctx.translate(X, Y); ctx.scale(ap, ap); clockW(ctx, 0, 0, R, 0.25 * eIO(clamp((t - hT - 0.05) / D)), fo * ca, { n: '3', hi: clamp((t - aT + 0.1) / 0.25) }); ctx.restore(); }
  if (t > dT - 0.05) { dayRing(ctx, X, Y, R, (t - dT + 0.05) / 0.3, eIO(clamp((t - dT) / 1.6)), t, fo); const full = dT + 1.6; if (t > full && t < full + 0.8) { popRings(ctx, X, Y, full, t, R, fo, 60); sparks(ctx, X, Y, full, t, 12, 4, 150, 0.6); } }
};
// ---- baobab: a gold ring pulse on the dog on "RIDGEBACK"; a comment bubble on "COMMENTS"
FX.baobab = (ctx, t, sc) => {
  const rT = rv(ws(13, 'RIDGEBACK')), tq = rv(GRP[14].s), ck = rv(ws(14, 'COMMENTS')), fo = scFo(sc, t);
  if (t > rT && t < rT + 1.0) { const [x, y] = camPoint(sc, t, 0.5, 0.7); popRings(ctx, x, y, rT, t, 120, fo * 0.8, 120); }
  const bk = clamp((t - tq) / 0.35); if (bk > 0) { bubble(ctx, 215, 1020, 280, 160, bk, t, fo);
    if (t > ck) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, 215, 1020, 200, 0.35 * Math.exp(-(t - ck) * 2.5)); ctx.restore(); } }
};
// ---- sunset: gold FOLLOW pill turns into FOLLOWING; a gold "?" medallion (the next breed) on "BREED"
FX.sunset = (ctx, t, sc) => {
  const tf = rv(ws(15, 'FOLLOW')), tb = rv(ws(15, 'BREED')), fo = scFo(sc, t, 0.12);
  const k = clamp((t - tf + 0.05) / 0.3);
  if (k > 0) { const x = 300, y = 760, w = 340, h = 100, pressed = clamp((t - tf - 0.35) / 0.2), s = eBack(k) * (1 - 0.06 * Math.sin(pressed * Math.PI));
    ctx.save(); ctx.globalAlpha *= fo; ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 30; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = pressed >= 1 ? 'rgba(12,9,5,0.94)' : gold(-h / 2, h / 2); ctx.fill(); ctx.restore();
    rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 5; ctx.strokeStyle = gold(-h / 2, h / 2); ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = `900 42px ${FONT}`; try { ctx.letterSpacing = '2px'; } catch (e) { }
    if (pressed < 1) { ctx.fillStyle = INK; ctx.fillText('FOLLOW', 0, 15); } else { goldText(ctx, 'FOLLOWING', 0, 15, 38); }
    ctx.restore();
    if (pressed > 0 && pressed < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 160, 0.4 * (1 - pressed)); ctx.restore(); } }
  iconBadge(ctx, qIcon, 790, 760, 82, (t - tb + 0.25) / 0.3, fo);
  if (t > tb && t < tb + 0.8) sparks(ctx, 790, 760, tb, t, 12, 13, 160, 0.6);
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
