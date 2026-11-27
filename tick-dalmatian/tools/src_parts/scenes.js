// ===== scenes: Dog Imperium tick video (Dalmatian) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 35.86;                               // voice ends 35.93 ("safe." ~35.8)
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
  { key: 'hook',     img: 'run',        g: 0,  cam: { s: [1.00, 1.14], p: [.505, .56] } },
  { key: 'season',   img: 'fog_blur', g: 1,  cam: { s: [1.03, 1.08], p: [.5, .5] } },
  { key: 'dontdie',  img: 'tick',       g: 3,  cam: { s: [1.02, 1.08], p: [.51, .52] } },
  { key: 'thermo',   img: 'snow',       g: 4,  cam: { s: [1.02, 1.07], p: [.5, .57] } },
  { key: 'graph',    img: 'run_blur',   g: 6,  cam: { s: [1.06, 1.10], p: [.5, .5] } },
  { key: 'park',     img: 'fog',        g: 7,  cam: { s: [1.02, 1.10], p: [.80, .64] } },
  { key: 'disease',  img: 'tick',       g: 8,  cam: { s: [1.08, 1.13], p: [.515, .52] } },
  { key: 'protect',  img: 'snow_blur',  g: 9,  cam: { s: [1.04, 1.08], p: [.5, .5] } },
  { key: 'yearround',img: 'vet',        g: 10, cam: { s: [1.02, 1.08], p: [.55, .45] } },
  { key: 'walk',     img: 'door',       g: 11, cam: { s: [1.02, 1.07], p: [.53, .62] } },
  { key: 'ear',      img: 'ear',        g: 12, cam: { s: [1.02, 1.08], p: [.42, .33] }, capY: 1250 },
  { key: 'toes',     img: 'toes',       g: 13, cam: { s: [1.02, 1.08], p: [.55, .48] } },
  { key: 'armpit',   img: 'armpit',     g: 14, cam: { s: [1.02, 1.08], p: [.31, .55] }, capY: 1250 },
  { key: 'collar',   img: 'collar',     g: 15, cam: { s: [1.02, 1.08], p: [.78, .47] }, capY: 1250 },
  { key: 'tired',    img: 'tired',      g: 16, cam: { s: [1.02, 1.07], p: [.55, .72] } },
  { key: 'callvet',  img: 'vet',        g: 17, cam: { s: [1.10, 1.16], p: [.58, .45] } },
  { key: 'question', img: 'park_blur',  g: 18, cam: { s: [1.04, 1.08], p: [.5, .5] } },
  { key: 'follow',   img: 'door',       g: 20, cam: { s: [1.06, 1.12], p: [.53, .60] } },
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
const SIZE0 = 74, MAXW = 980, CAPY = 250;
const capCache = {};
function capLayout(ctx, g) {
  if (capCache[g]) return capCache[g];
  const sc = SC.find(s => !s.logo && s.g <= g && (SC[s.k + 1].logo || SC[s.k + 1].g > g));
  const forced = 1 + GRP[g].words.filter(w => w.br).length;
  let size = SIZE0, lines, best = null;
  for (; size >= 60; size -= 2) {
    ctx.font = `900 ${size}px ${FONT}`; try { ctx.letterSpacing = '1px'; } catch (e) { }
    const sp = ctx.measureText(' ').width * 1.05; lines = []; let cur = [], w = 0;
    for (const wd of GRP[g].words) { const ww = ctx.measureText(wd.t).width;
      if (cur.length && (wd.br || w + sp + ww > MAXW)) { lines.push({ ws: cur, w }); cur = []; w = 0; }
      if (cur.length) w += sp; cur.push({ wd, x: w, ww }); w += ww; }
    if (cur.length) lines.push({ ws: cur, w });
    if (!best && lines.length <= 3) best = { size, lines };
    if (lines.length === forced) { best = { size, lines }; break; }
  }
  size = best.size; lines = best.lines;
  const y0 = sc && sc.capY ? sc.capY : CAPY;
  return (capCache[g] = { size, lines, y0, lh: size * 1.14 });
}
function capTimes(g) {
  const tIn = rv(GRP[g].s) - (g === 0 ? 0.12 : 0.03);
  const tOut = g + 1 < GRP.length ? rv(GRP[g + 1].s) - 0.02 : LOGO_T + 0.05;
  return { tIn, tOut };
}
function wordReveal(g, wd) { return rv(wd.s) - (g === 0 ? 0.12 : 0); }
function wordAnim(g, wd, t) {
  const r = wordReveal(g, wd), u = (t - r) / 0.16;
  return { a: eOut(clamp(u * 1.35)), dy: (1 - eOut(clamp(u))) * 22, k: wd.k ? 1 + (wd.k === 2 ? 0.10 : 0.05) * (1 - eOut(clamp((t - r) / 0.34))) * (t >= r ? 1 : 0) : 1, r };
}
function drawCaption(ctx, g, t) {
  const { tIn, tOut } = capTimes(g); if (t < tIn - 0.05 || t > tOut + 0.01) return;
  const aout = 1 - seg(t, tOut - 0.07, tOut); if (aout <= 0) return;
  const L = capLayout(ctx, g), size = L.size, fx = [];
  ctx.save(); ctx.font = `900 ${size}px ${FONT}`; try { ctx.letterSpacing = '1px'; } catch (e) { } ctx.lineJoin = 'round'; ctx.textAlign = 'left';
  L.lines.forEach((ln, li) => {
    const base = L.y0 + L.lh * li + size * 0.86, left = 540 - ln.w / 2;
    for (const o of ln.ws) {
      const wd = o.wd, m = wordAnim(g, wd, t); if (m.a <= 0) continue;
      const x = left + o.x, gg = gold(base - size * 0.82, base + size * 0.12);
      ctx.save(); ctx.globalAlpha = m.a * aout; ctx.translate(0, m.dy);
      if (wd.k) {
        ctx.translate(x + o.ww / 2, base - size * 0.36); ctx.scale(m.k, m.k); ctx.translate(-(x + o.ww / 2), -(base - size * 0.36));
        const pulse = 0.5 + 0.5 * Math.sin((t - m.r) * 2.6 - 1.57);
        for (const [bl, al] of [[30 + 12 * pulse, 0.28 + 0.2 * pulse], [12 + 5 * pulse, 0.42 + 0.2 * pulse]]) { ctx.save(); ctx.shadowColor = `rgba(255,205,70,${al})`; ctx.shadowBlur = bl; ctx.fillStyle = gg; ctx.fillText(wd.t, x, base); ctx.restore(); }
        ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.strokeText(wd.t, x, base); ctx.fillStyle = gg; ctx.fillText(wd.t, x, base);
        if (wd.k === 2) {
          const ph = ((t - m.r) * 0.62) % 1.25 - 0.12, sx = x - o.ww * 0.3 + ph * o.ww * 1.6;
          const sg = ctx.createLinearGradient(sx - 70, base - size, sx + 70, base + 10); sg.addColorStop(0, 'rgba(255,250,230,0)'); sg.addColorStop(0.5, 'rgba(255,252,238,0.9)'); sg.addColorStop(1, 'rgba(255,250,230,0)');
          ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = sg; ctx.fillText(wd.t, x, base); ctx.globalCompositeOperation = 'source-over';
          { const all = GRP[g].words, j = all.indexOf(wd); if (!(all[j + 1] && all[j + 1].k === 2)) fx.push([x, o.ww, base, wd.s]); }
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
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; rr(ctx, x, y, w, h, r); ctx.fillStyle = 'rgba(12,9,5,0.94)'; ctx.fill(); ctx.restore();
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

// ---- per-scene animations ----
const FX = {};
// hook: a small real tick sits on the dog's chest; the gold crosshair searches from frame 0 and locks on it at "MISTAKE";
// a gold-rimmed magnifier pops out beside it and shows the tick enlarged, linked to the crosshair by a thin gold line
const HOOK_TICK = [0.515, 0.553];
FX.hook = (ctx, t, sc) => {
  const c = camera(sc, t), [tx, ty] = camPoint(sc, t, HOOK_TICK[0], HOOK_TICK[1]), im = IMG.tick_cut;
  const fadeOut = 1 - seg(t, sc.t1 - 0.35, sc.t1 - 0.05);
  // the tick on the fur (small, like in reality)
  if (im) { const w = 30 * c.s, h = w * im.height / im.width; ctx.save(); ctx.translate(tx, ty); ctx.rotate(0.25); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2; ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
  const lockT = rv(ws(0, 'MISTAKE')) + 0.04, u = clamp(t / lockT);
  const cx = lerp(330, tx, eIO(u)) + Math.sin(t * 7) * 55 * (1 - u), cy = lerp(1330, ty, eIO(u)) + Math.cos(t * 5.3) * 60 * (1 - u);
  crosshair(ctx, cx, cy, 92, eOut(clamp((t - lockT + 0.06) / 0.2)), t, fadeOut);
  // keep the tick itself visible in the centre of the locked crosshair (drawn over the centre glow)
  if (im && t > lockT - 0.05) { const w = 30 * c.s, h = w * im.height / im.width; ctx.save(); ctx.globalAlpha *= clamp((t - lockT + 0.05) / 0.1); ctx.translate(tx, ty); ctx.rotate(0.25); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
  // magnifier
  const mk = clamp((t - lockT - 0.08) / 0.32); if (mk <= 0 || !im) return;
  const R = 118, mx = Math.min(tx + 285, 790), my = ty - 150, sc0 = eBack(mk), a = clamp(mk * 2) * fadeOut;
  ctx.save(); ctx.globalAlpha *= a;
  // connector line (black edge + gold)
  const ang = Math.atan2(my - ty, mx - tx), x0 = tx + Math.cos(ang) * 60, y0 = ty + Math.sin(ang) * 60, x1 = mx - Math.cos(ang) * R * sc0, y1 = my - Math.sin(ang) * R * sc0;
  const lp = eOut(clamp(mk * 1.6)); ctx.lineCap = 'round';
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, lp), lerp(y0, y1, lp)); ctx.stroke();
  ctx.lineWidth = 3.5; ctx.strokeStyle = gold(y1 - 10, y0 + 10); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, lp), lerp(y0, y1, lp)); ctx.stroke();
  ctx.translate(mx, my); ctx.scale(sc0, sc0);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
  // inside: the same patch of fur, enlarged x4, with the tick
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 6, 0, TAU); ctx.clip();
  const Z = 4, bg = IMG.run; if (bg) { const sw = (2 * R) / Z / W * bg.width, sh = (2 * R) / Z / H * bg.height; ctx.drawImage(bg, HOOK_TICK[0] * bg.width - sw / 2, HOOK_TICK[1] * bg.height - sh / 2, sw, sh, -R, -R, 2 * R, 2 * R); }
  const w = 30 * Z, h = w * im.height / im.width; ctx.save(); ctx.rotate(0.25); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
  ctx.restore();
  ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
  ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 14; ctx.lineWidth = 6; ctx.strokeStyle = gold(-R, R); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.restore();
  ctx.restore();
  if (t > lockT + 0.1) sparks(ctx, mx, my - R * 0.6, lockT + 0.12, t, 10, 77, 140, 0.55);
};
// season: tick-season card ON -> OVER at "over" -> back ON + "NOT OVER" at "isn't"
FX.season = (ctx, t, sc) => {
  const t0 = rv(GRP[1].s) - 0.05, a = cardIn(t, t0), oy = (1 - a) * 60; if (a <= 0) return;
  const tOver = rv(ws(1, 'OVER')), tIsnt = rv(ws(2, "ISN'T"));
  let p = 1 - eIO(clamp((t - tOver) / 0.28)); if (t >= tIsnt) p = eBack(clamp((t - tIsnt) / 0.3));
  const x = 90, y = 1215 + oy, w = 900, h = 240, cy = y + h / 2;
  ctx.save(); ctx.globalAlpha *= a;
  blackCard(ctx, x, y, w, h, 44); thumbRing(ctx, 'tick_thumb', x + 120, cy, 74);
  ctx.textAlign = 'left'; edgeText(ctx, 'TICK SEASON', x + 228, cy - 12, 58);
  const lab = t >= tIsnt ? 'NOT OVER' : (p > 0.5 ? 'ON' : 'OVER'), la = t >= tIsnt ? eOut(clamp((t - tIsnt) / 0.2)) : 1;
  ctx.save(); ctx.globalAlpha *= la; goldText(ctx, lab, x + 228, cy + 56, 54); ctx.restore();
  const flash = t >= tIsnt ? Math.exp(-(t - tIsnt) * 4) : (t >= tOver ? 0.5 * Math.exp(-(t - tOver) * 6) : 0);
  const kx = switchUI(ctx, x + w - 230, cy, p, flash);
  ctx.restore();
  if (t >= tIsnt) sparks(ctx, kx, cy, tIsnt, t, 12, 5, 180, 0.6);
};
// tick on the dry grass blade: slow push only (words do the work)
FX.dontdie = () => { };
// thermometer: red mercury rises to 4 on "four"; dashed line, golden tick lights up, 4°C card -> 40°F on "forty"
const TX = 170, TTOP = 820, TBOT = 1280, VR = v => TBOT - (v + 10) / 30 * (TBOT - TTOP);
function thermometer(ctx, v, a) {
  ctx.save(); ctx.globalAlpha *= a; const w = 70, bx = TX, by = TBOT + 70, br = 66;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 28; rr(ctx, bx - w / 2, TTOP - 40, w, TBOT - TTOP + 60, w / 2); ctx.fillStyle = 'rgba(12,9,5,0.92)'; ctx.fill(); ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill(); ctx.restore();
  const fy = VR(v), g = gold(TTOP, by + br), red = ctx.createLinearGradient(bx - 30, 0, bx + 30, 0); red.addColorStop(0, '#8E0F0F'); red.addColorStop(0.45, '#E2231A'); red.addColorStop(1, '#9C1212');
  ctx.fillStyle = red; rr(ctx, bx - 18, fy, 36, by - fy, 18); ctx.fill();
  const rb = ctx.createRadialGradient(bx - 16, by - 18, 6, bx, by, br - 16); rb.addColorStop(0, '#FF5A4A'); rb.addColorStop(0.6, '#D81E16'); rb.addColorStop(1, '#8E0F0F'); ctx.fillStyle = rb; ctx.beginPath(); ctx.arc(bx, by, br - 16, 0, TAU); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,246,214,0.35)'; rr(ctx, bx - 10, fy + 6, 7, Math.max(0, by - fy - 40), 4); ctx.fill(); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = g; rr(ctx, bx - w / 2, TTOP - 40, w, TBOT - TTOP + 60, w / 2); ctx.stroke(); ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(12,9,5,0.92)'; ctx.fillRect(bx - w / 2 + 3, TBOT + 8, w - 6, 24); ctx.fillStyle = red; ctx.fillRect(bx - 18, Math.max(fy, TBOT + 8), 36, 24);
  ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'right'; try { ctx.letterSpacing = '0px'; } catch (e) { }
  for (let s = -10; s <= 20; s += 2) { const y = VR(s), big = s % 10 === 0; ctx.strokeStyle = g; ctx.lineWidth = big ? 4 : 2; ctx.beginPath(); ctx.moveTo(bx - w / 2 - 8, y); ctx.lineTo(bx - w / 2 - (big ? 34 : 20), y); ctx.stroke();
    if (big) { ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeText(String(s), bx - w / 2 - 40, y + 11); ctx.fillStyle = g; ctx.fillText(String(s), bx - w / 2 - 40, y + 11); } }
  ctx.restore();
}
function tickIcon(ctx, x, y, s, a, lit, tw, t) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); const g = gold(-s, s);
  const layer = (col, al) => { ctx.save(); ctx.globalAlpha *= al; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = s * 0.12; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const wig = tw * 0.16 * Math.sin(t * 22 + i * 1.3 + sd);
      ctx.save(); ctx.translate(sd * s * 0.3, s * (-0.15 + i * 0.17)); ctx.rotate(sd * wig); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * s * 0.55, s * (-0.2 + i * 0.13), sd * s * (0.65 + 0.05 * i), s * (0.05 + i * 0.21)); ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(0, s * 0.15, s * 0.42, s * 0.55, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -s * 0.5, s * 0.2, s * 0.2, 0, 0, TAU); ctx.fill();
    ctx.lineWidth = s * 0.08; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(0, s * 0.15, s * 0.42, s * 0.55, 0, 0, TAU); ctx.stroke(); ctx.restore(); };
  layer('rgba(48,38,26,0.95)', 1 - lit); if (lit > 0) { ctx.save(); ctx.shadowColor = `rgba(255,205,70,${0.6 * lit})`; ctx.shadowBlur = 24; layer(g, lit); ctx.restore(); }
  ctx.restore();
}
function tempCard(ctx, x, y, w, h, txt, flip, a) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x + w / 2, y + h / 2); ctx.scale(1, Math.max(0.02, Math.abs(Math.cos(flip * Math.PI)))); ctx.translate(-(x + w / 2), -(y + h / 2));
  blackCard(ctx, x, y, w, h, 34); ctx.font = `900 104px ${FONT}`; ctx.textAlign = 'center'; try { ctx.letterSpacing = '2px'; } catch (e) { }
  const base = y + h / 2 + 37; ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.45)'; ctx.shadowBlur = 22; ctx.fillStyle = gold(base - 90, base + 10); ctx.fillText(txt, x + w / 2, base); ctx.restore(); ctx.restore();
}
function snowfall(ctx, t, a) {
  if (a <= 0) return; const layers = [[70, 2.2, 55, 0.75], [40, 4.5, 110, 0.6], [12, 10, 220, 0.35]]; ctx.save();
  layers.forEach(([n, sz, sp, al], L) => { for (let i = 0; i < n; i++) { const h1 = hash(L * 1000 + i), h2 = hash(L * 2000 + i * 3), h3 = hash(L * 3000 + i * 7); const s = sz * (0.7 + 0.6 * h3), v = sp * (0.8 + 0.4 * h2);
    const y = ((h2 * 2020 + (t + 3) * v) % 2020) - 50, x = ((h1 * 1080 + Math.sin(t * (0.6 + h3) + i) * 26 * (L + 1) + t * 14 * (L + 1)) % 1120) - 20, R = s * (L === 2 ? 2.2 : 1.4);
    const gr = ctx.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(255,255,255,${al * a})`); gr.addColorStop(L === 2 ? 0.25 : 0.55, `rgba(255,255,255,${al * a * 0.6})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); } });
  ctx.restore();
}
FX.thermo = (ctx, t, sc) => {
  const ta = eOut(clamp((t - sc.t0) / 0.3)), s4 = ws(4, '4'), r4 = rv(s4);
  thermometer(ctx, -10 + 14 * eIO(clamp((t - sc.t0 - 0.15) / (s4 - sc.t0 - 0.15))), ta);
  const la = eOut(clamp((t - (r4 - 0.06)) / 0.22)), ly = VR(4), lx0 = TX + 50, lx1 = lx0 + (440 - lx0) * la;
  if (la > 0) { ctx.save(); ctx.globalAlpha *= la; ctx.setLineDash([18, 12]); ctx.lineWidth = 5; ctx.strokeStyle = gold(ly - 3, ly + 3); ctx.beginPath(); ctx.moveTo(lx0, ly); ctx.lineTo(lx1, ly); ctx.stroke(); ctx.restore(); }
  const tA = r4 + 0.12;
  if (t >= tA) { const lit = eOut(clamp((t - tA) / 0.15)), tw = Math.exp(-(t - tA) * 2.2) + 0.15, tkx = 482, ap = eOut(clamp((t - tA) / 0.14)), pop = eBack(clamp((t - tA) / 0.3)) * (1 + 0.18 * Math.sin(clamp((t - tA) / 0.45) * Math.PI));
    ctx.save(); ctx.translate(tkx, ly); ctx.scale(pop, pop); ctx.translate(-tkx, -ly); tickIcon(ctx, tkx, ly, 40, ap, lit, tw, t); ctx.restore();
    const st = t - tA; if (st < 0.6) { const e = st / 0.6; sparkle(ctx, tkx + 30, ly - 38, 46 * Math.sin(e * Math.PI), Math.sin(e * Math.PI), e * 1.4); } sparks(ctx, tkx, ly, tA, t, 12, 7, 170, 0.6); }
  tempCard(ctx, 225, ly - 190, 330, 150, clamp((t - rv(ws(5, '40'))) / 0.28) < 0.5 ? '4°C' : '40°F', clamp((t - rv(ws(5, '40'))) / 0.28), eOut(clamp((t - r4 - 0.05) / 0.25)));
};
// tick activity graph
const act = m => 0.05 + 0.50 * Math.exp(-Math.pow((m - 4.0) / 1.05, 2)) + 0.88 * Math.exp(-Math.pow((m - 9.55) / 1.0, 2));
FX.graph = (ctx, t, sc) => {
  const CX = 80, CY = 880, CW = 840, CH = 630, PX0 = 135, PX1 = 865, PY0 = 1080, PY1 = 1395, mx = m => PX0 + (PX1 - PX0) * m / 11.5, my = v => PY1 - (PY1 - PY0) * v;
  const a = eOut(clamp((t - rv(GRP[6].s) + 0.1) / 0.3)); if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 60);
  blackCard(ctx, CX, CY, CW, CH, 40); const hx = CX + 70, hy = CY + 78; thumbRing(ctx, 'tick_thumb', hx, hy, 40, 5);
  ctx.textAlign = 'left'; try { ctx.letterSpacing = '2px'; } catch (e) { } edgeText(ctx, 'TICK ACTIVITY', hx + 62, hy + 16, 46, 6);
  const se = eOut(clamp((t - rv(ws(6, 'SEASON'))) / 0.35));
  if (se > 0) { ctx.save(); ctx.globalAlpha *= se * 0.22; rr(ctx, mx(8.0), PY0 - 70, mx(11.0) - mx(8.0), PY1 - PY0 + 70, 16); ctx.fillStyle = gold(PY0, PY1); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = 'rgba(250,200,58,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PX0 - 10, PY1 + 18); ctx.lineTo(PX1 + 10, PY1 + 18); ctx.stroke();
  const t0 = rv(GRP[6].s), p = clamp(eIO(clamp((t - t0) / (rv(ws(6, 'BUSIEST')) + 0.45 - t0)))), mEnd = 11.5 * p;
  if (se > 0) { ctx.save(); ctx.globalAlpha *= se; ctx.beginPath(); ctx.moveTo(mx(7.6), my(0)); for (let m = 7.6; m <= Math.min(mEnd, 11.5); m += 0.05) ctx.lineTo(mx(m), my(act(m))); ctx.lineTo(mx(Math.min(mEnd, 11.5)), my(0)); ctx.closePath();
    const fg = ctx.createLinearGradient(0, my(0.95), 0, my(0)); fg.addColorStop(0, 'rgba(250,200,58,0.85)'); fg.addColorStop(1, 'rgba(168,104,15,0.25)'); ctx.fillStyle = fg; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(255,205,70,0.7)'; ctx.shadowBlur = 18; ctx.strokeStyle = gold(PY0, PY1);
  ctx.beginPath(); for (let m = 0; m <= mEnd; m += 0.04) { const X = mx(m), Y = my(act(m)); m === 0 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); } ctx.stroke(); ctx.restore();
  if (p > 0 && p < 1) glowDot(ctx, mx(mEnd), my(act(mEnd)), 22, 1); if (p >= 1) { ctx.beginPath(); ctx.arc(mx(11.5), my(act(11.5)), 11, 0, TAU); ctx.fillStyle = '#FFF4CC'; ctx.fill(); }
  ctx.font = `800 32px ${FONT}`; try { ctx.letterSpacing = '0px'; } catch (e) { } ctx.textAlign = 'center';
  'JFMAMJJASOND'.split('').forEach((c, i) => { const hi = i >= 8 && i <= 10, x = mx(i * 11.5 / 11), y = PY1 + 70;
    if (hi && se > 0) { ctx.save(); ctx.shadowColor = `rgba(255,205,70,${0.6 * se})`; ctx.shadowBlur = 14; ctx.fillStyle = gold(y - 28, y + 4); ctx.fillText(c, x, y); ctx.restore(); } else { ctx.fillStyle = 'rgba(200,172,110,0.75)'; ctx.fillText(c, x, y); } });
  ctx.restore();
};
// park: a real tick hidden in the grass; gold crosshair searches from "in the park" and locks on it at "enough"
FX.park = (ctx, t, sc) => {
  const [sx, sy] = camPoint(sc, t, 0.835, 0.615), s = camera(sc, t).s, im = IMG.tick_cut;
  if (im) { const w = 54 * s, h = w * im.height / im.width; ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.35); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3; ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
  const ap = rv(ws(7, 'IN')), lk = rv(ws(7, 'ENOUGH')) + 0.04, ca = eOut(clamp((t - ap) / 0.2));
  if (ca > 0) { const u = clamp((t - ap) / (lk - ap)); const cx = lerp(300, sx, eIO(u)) + Math.sin(t * 6.5) * 60 * (1 - u), cy = lerp(1500, sy, eIO(u)) + Math.cos(t * 5.1) * 50 * (1 - u);
    crosshair(ctx, cx, cy, 78, eOut(clamp((t - lk + 0.04) / 0.2)), t, ca); if (t > lk) ripples(ctx, sx, sy, lk, t, 0.9, 0.55, 0.55);
    if (im) { const w = 54 * s, h = w * im.height / im.width; ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.35); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); } }
};
// disease: gold infection trail from the tick's mouthparts into a card with the sick dog; warning badge on "dog"
FX.disease = (ctx, t, sc) => {
  const CX = 370, CY = 1188, CW = 510, CH = 345, PI_X = CX + 15, PI_Y = CY + 15, PI_W = CW - 30, PI_H = CH - 30;
  const P0 = camPoint(sc, t, 0.515, 0.454), P1 = [800, 760], P2 = [930, 1080], P3 = [545, 1262];
  const bz = u => { const v = 1 - u; return [v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0], v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1]]; };
  const st = rv(ws(8, 'PASS')), en = rv(ws(8, 'DOG')) + 0.05, p = eIO(clamp((t - st) / (en - st)));
  const trail = () => { if (p <= 0) return; ctx.save(); for (let i = 0; i <= 46; i++) { const u = i / 46; if (u > p) break; const [x, y] = bz(u), fl = 0.5 + 0.5 * Math.sin(u * 28 - t * 9), r = 4.5 + 3.5 * fl;
      ctx.globalAlpha = 0.55 + 0.45 * fl; ctx.fillStyle = gold(y - r, y + r); ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } ctx.restore();
    const [hx, hy] = bz(Math.min(p, 1)); if (p < 1) glowDot(ctx, hx, hy, 26, 1); else glowDot(ctx, P3[0], P3[1], 24 + 8 * Math.sin((t - en) * 6), 0.9); glowDot(ctx, P0[0], P0[1], 22 + 6 * Math.sin(t * 6), 0.8); };
  trail();
  const ci = rv(ws(8, 'TO')), a = eOut(clamp((t - ci) / 0.22));
  if (a > 0) { const scl = lerp(0.82, 1, eBack(clamp((t - ci) / 0.32))); ctx.save(); ctx.globalAlpha *= a; ctx.translate(CX + CW / 2, CY + CH / 2); ctx.scale(scl, scl); ctx.translate(-(CX + CW / 2), -(CY + CH / 2));
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; rr(ctx, CX, CY, CW, CH, 30); ctx.fillStyle = 'rgba(12,9,5,0.96)'; ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, PI_X, PI_Y, PI_W, PI_H, 20); ctx.clip(); if (IMG.sick_inset) ctx.drawImage(IMG.sick_inset, PI_X, PI_Y, PI_W, PI_H); trail(); ctx.restore();
    const pulse = t > en ? 0.5 + 0.5 * Math.sin((t - en) * 5) : 0; ctx.save(); ctx.shadowColor = `rgba(255,205,70,${0.35 + 0.35 * pulse})`; ctx.shadowBlur = 18 + 14 * pulse; rr(ctx, CX, CY, CW, CH, 30); ctx.lineWidth = 6; ctx.strokeStyle = gold(CY, CY + CH); ctx.stroke(); ctx.restore();
    ctx.restore(); }
  const wk = clamp((t - rv(ws(8, 'DOG'))) / 0.35);
  if (wk > 0) { const s = eBack(wk), x = CX + CW - 18, y = CY + 6, R = 52; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -R); ctx.lineTo(R * 0.92, R * 0.62); ctx.lineTo(-R * 0.92, R * 0.62); ctx.closePath();
    ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.7)'; ctx.shadowBlur = 20; ctx.fillStyle = INK; ctx.fill(); ctx.restore(); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = gold(-R, R); ctx.stroke();
    ctx.fillStyle = gold(-R * 0.5, R * 0.5); rr(ctx, -6, -R * 0.42, 12, R * 0.62, 5); ctx.fill(); ctx.beginPath(); ctx.arc(0, R * 0.36, 7, 0, TAU); ctx.fill(); ctx.restore(); }
};
// protection: a gold hand tries to switch tick protection OFF on "stop"; a big red X blocks it, the switch stays ON
function goldHand(ctx, x, y, s, a, press) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.12);
  const g = gold(-90, 90); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -78 + press * 4); ctx.quadraticCurveTo(-14, -94, 0, -94); ctx.quadraticCurveTo(14, -94, 14, -78);   // index finger
  ctx.lineTo(14, -22); ctx.quadraticCurveTo(14, -34, 28, -34); ctx.quadraticCurveTo(42, -34, 42, -20);                 // middle
  ctx.lineTo(42, -12); ctx.quadraticCurveTo(42, -24, 56, -24); ctx.quadraticCurveTo(70, -24, 70, -10);                 // ring
  ctx.lineTo(70, -4); ctx.quadraticCurveTo(70, -14, 82, -14); ctx.quadraticCurveTo(95, -14, 95, 0);                      // little
  ctx.lineTo(95, 40); ctx.quadraticCurveTo(95, 92, 40, 96); ctx.lineTo(0, 96); ctx.quadraticCurveTo(-30, 94, -44, 66);  // palm
  ctx.lineTo(-70, 22); ctx.quadraticCurveTo(-78, 6, -64, 0); ctx.quadraticCurveTo(-52, -4, -40, 12); ctx.lineTo(-14, 40);  // thumb
  ctx.closePath();
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24; ctx.fillStyle = INK; ctx.fill(); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = g; ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(250,200,58,0.55)'; ctx.beginPath(); ctx.moveTo(14, -10); ctx.lineTo(14, 24); ctx.moveTo(42, -4); ctx.lineTo(42, 26); ctx.moveTo(70, 4); ctx.lineTo(70, 28); ctx.stroke();
  ctx.restore();
}
function redX(ctx, cx, cy, r, k) {
  if (k <= 0) return; const p1 = clamp(k * 2), p2 = clamp(k * 2 - 1);
  ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,40,30,0.8)'; ctx.shadowBlur = 26; ctx.lineWidth = 22; ctx.strokeStyle = '#E8231A';
  ctx.beginPath(); ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx - r + 2 * r * p1, cy - r + 2 * r * p1); ctx.stroke();
  if (p2 > 0) { ctx.beginPath(); ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx + r - 2 * r * p2, cy - r + 2 * r * p2); ctx.stroke(); }
  ctx.restore();
}
FX.protect = (ctx, t, sc) => {
  const t0 = rv(GRP[9].s) - 0.05, a = cardIn(t, t0); if (a <= 0) return; const oy = (1 - a) * 60;
  const tp = rv(ws(9, 'STOP')), tx = tp + 0.18, back = tp + 0.55;
  // hand comes in before "stop", pushes the knob a little on "stop", the red X slams on, the knob springs back
  let p = 1; if (t > tp && t < back) p = 1 - 0.38 * Math.sin(clamp((t - tp) / (back - tp)) * Math.PI);
  const x = 90, y = 1215 + oy, w = 900, h = 240, cy = y + h / 2, sx = x + w - 230; ctx.save(); ctx.globalAlpha *= a;
  blackCard(ctx, x, y, w, h, 44);
  ctx.save(); ctx.beginPath(); ctx.arc(x + 120, cy, 74, 0, TAU); ctx.fillStyle = 'rgba(30,22,12,1)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = gold(cy - 74, cy + 74); ctx.stroke();
  ctx.translate(x + 120, cy); shieldPath(ctx, 42); ctx.fillStyle = gold(-42, 42); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-15, 2); ctx.lineTo(-3, 15); ctx.lineTo(18, -12); ctx.stroke(); ctx.restore();
  ctx.textAlign = 'left'; edgeText(ctx, 'TICK', x + 228, cy - 12, 56); edgeText(ctx, 'PROTECTION', x + 228, cy + 52, 52);
  const kx = switchUI(ctx, sx, cy, p, t > back ? Math.exp(-(t - back) * 4) : 0);
  ctx.restore();
  // gold hand: slides in from below-right, its fingertip reaches the knob on "stop", then retreats after the X
  const hin = eOut(clamp((t - (tp - 0.45)) / 0.4)), hout = eIO(clamp((t - (back + 0.1)) / 0.35));
  const reach = hin * (1 - hout), press = t > tp && t < back ? Math.sin(clamp((t - tp) / (back - tp)) * Math.PI) : 0;
  const hx = kx - 0 + (1 - reach) * 160 - press * 30, hy = cy + 94 + (1 - reach) * 260;
  goldHand(ctx, hx, hy, 0.95, a * reach, press);
  // red X over the switch
  const xk = clamp((t - tx) / 0.22), xa = 1 - seg(t, sc.t1 - 0.25, sc.t1 - 0.05);
  ctx.save(); ctx.globalAlpha *= xa; const xs = lerp(1.25, 1, eOut(clamp((t - tx) / 0.25))); ctx.translate(sx + 95, cy); ctx.scale(xs, xs); redX(ctx, 0, 0, 92, xk); ctx.restore();
};
// year-round: 12 month segments fill around a shield; the shield fills with gold from below in the same rhythm;
// only at 12/12 the check draws itself, a burst of gold sparks and a short glow
FX.yearround = (ctx, t, sc) => {
  const tin = rv(GRP[10].s) + 0.15, cx = 300, cy = 1300, R = 135, t0 = tin + 0.2, t1 = rv(ws(10, 'PROTECTION')) - 0.05;
  const a = eOut(clamp((t - tin) / 0.3)); if (a <= 0) return; const f = eIO(clamp((t - t0) / (t1 - t0)));
  ctx.save(); ctx.globalAlpha *= a; const sc0 = lerp(0.8, 1, eBack(clamp((t - tin) / 0.35))); ctx.translate(cx, cy); ctx.scale(sc0, sc0);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(0, 0, R + 30, 0, TAU); ctx.fillStyle = 'rgba(12,9,5,0.92)'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, R + 30, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = gold(-R, R); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a0 = -Math.PI / 2 + i * TAU / 12 + 0.05, a1 = a0 + TAU / 12 - 0.1, on = clamp(f * 12 - i);
    ctx.lineWidth = 22; ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(250,200,58,0.16)'; ctx.beginPath(); ctx.arc(0, 0, R - 8, a0, a1); ctx.stroke();
    if (on > 0) { ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.7)'; ctx.shadowBlur = 14; ctx.strokeStyle = gold(-R, R); ctx.beginPath(); ctx.arc(0, 0, R - 8, a0, a0 + (a1 - a0) * on); ctx.stroke(); ctx.restore(); } }
  // month initials between the ring and the shield: dim gold, each lights up in full gold as its segment fills
  ctx.save(); ctx.font = `900 24px ${FONT}`; try { ctx.letterSpacing = '0px'; } catch (e) { } ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  'JFMAMJJASOND'.split('').forEach((ch, i) => { const an = -Math.PI / 2 + (i + 0.5) * TAU / 12, mx = Math.cos(an) * 93, my = Math.sin(an) * 93, on = clamp(f * 12 - i);
    ctx.fillStyle = 'rgba(250,200,58,0.32)'; ctx.fillText(ch, mx, my);
    if (on > 0) { ctx.save(); ctx.globalAlpha *= eOut(on); ctx.shadowColor = 'rgba(255,205,70,0.85)'; ctx.shadowBlur = 12; ctx.fillStyle = gold(my - 12, my + 12); ctx.fillText(ch, mx, my); ctx.restore(); } });
  ctx.restore();
  // shield: gold outline on black, gold rises from the bottom with f
  const S = 62; ctx.save(); shieldPath(ctx, S); ctx.fillStyle = INK; ctx.fill(); ctx.clip();
  const lvl = S - 2 * S * f; ctx.fillStyle = gold(-S, S); ctx.fillRect(-S * 1.2, lvl, S * 2.4, S * 2.4);
  if (f > 0 && f < 1) { ctx.fillStyle = 'rgba(255,246,214,0.55)'; ctx.fillRect(-S * 1.2, lvl - 2, S * 2.4, 4); }
  ctx.restore();
  ctx.save(); shieldPath(ctx, S); ctx.lineWidth = 6; ctx.strokeStyle = gold(-S, S); if (f >= 1) { ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 24; } ctx.stroke(); ctx.restore();
  // check draws itself only when full
  const ck = clamp((t - t1) / 0.3);
  if (ck > 0) { ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-22, 2);
    if (ck < 0.4) ctx.lineTo(-22 + 17 * ck / 0.4, 2 + 18 * ck / 0.4); else { ctx.lineTo(-5, 20); const q = (ck - 0.4) / 0.6; ctx.lineTo(-5 + 31 * q, 20 - 38 * q); } ctx.stroke(); }
  ctx.restore();
  if (t > t1) { const k = t - t1; if (k < 0.7) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, cx, cy, 210 * (0.6 + k), 0.55 * (1 - k / 0.7)); ctx.restore(); }
    sparks(ctx, cx, cy, t1, t, 18, 21, 230, 0.75); }
};
// checklist (after every walk): four gold circles, one fills on each body part
const CHECK_KEYS = ['ear', 'toes', 'armpit', 'collar'], CHECK_WORDS = [[12, 'EARS'], [13, 'TOES'], [14, 'ARMPITS'], [15, 'COLLAR']];
function checklist(ctx, t) {
  const t0 = SCN.walk.t0, t1 = SCN.tired.t0; if (t < t0 - 0.05 || t > t1 + 0.05) return;
  const a = eOut(clamp((t - rv(GRP[11].s) - 0.1) / 0.3)) * (1 - seg(t, t1 - 0.12, t1)); if (a <= 0) return;
  const y = 1490, gap = 150; ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 4; i++) { const x = 540 + (i - 1.5) * gap, r = 40, ci = clamp((t - rv(ws(...CHECK_WORDS[i]))) / 0.45);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgba(12,9,5,0.9)'; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = gold(y - r, y + r); ctx.stroke();
    if (ci > 0) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, (r - 6) * eBack(clamp(ci * 1.6)), 0, TAU); ctx.fillStyle = gold(y - r, y + r); ctx.shadowColor = 'rgba(255,205,70,0.7)'; ctx.shadowBlur = 16; ctx.fill(); ctx.restore();
      const q = clamp((ci - 0.3) / 0.7); if (q > 0) { ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - 15, y + 1);
        if (q < 0.4) ctx.lineTo(x - 15 + 11 * q / 0.4, y + 1 + 12 * q / 0.4); else { ctx.lineTo(x - 4, y + 13); ctx.lineTo(x - 4 + 21 * (q - 0.4) / 0.6, y + 13 - 27 * (q - 0.4) / 0.6); } ctx.stroke(); } }
    else { ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(250,200,58,0.6)'; ctx.fillText(String(i + 1), x, y + 11); } }
  ctx.restore();
  for (let i = 0; i < 4; i++) { const x = 540 + (i - 1.5) * gap, tc = rv(ws(...CHECK_WORDS[i])) + 0.12;
    if (i < 3) sparks(ctx, x, y, tc, t, 9, 41 + i, 110, 0.5);
    else { sparks(ctx, x, y, tc, t, 16, 47, 190, 0.7);
      const k = t - tc; if (k > 0 && k < 0.45) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const al = 0.5 * Math.sin(k / 0.45 * Math.PI) * a;
        const gg = ctx.createLinearGradient(540 - 2 * gap, 0, 540 + 2 * gap, 0); gg.addColorStop(0, 'rgba(255,205,70,0)'); gg.addColorStop(0.5, `rgba(255,220,120,${al})`); gg.addColorStop(1, 'rgba(255,205,70,0)');
        ctx.fillStyle = gg; rr(ctx, 540 - 2.1 * gap, y - 60, 4.2 * gap, 120, 60); ctx.fill(); ctx.restore(); } } }
}
function lockOn(ctx, t, sc, ix, iy, g, word) { const [x, y] = camPoint(sc, t, ix, iy), lk = rv(ws(g, word)), a = eOut(clamp((t - sc.t0 - 0.05) / 0.2)) * (1 - seg(t, sc.t1 - 0.1, sc.t1));
  const u = clamp((t - sc.t0) / Math.max(0.2, lk - sc.t0)); crosshair(ctx, x + Math.sin(t * 7) * 40 * (1 - u), y + Math.cos(t * 5.5) * 40 * (1 - u), 92, eOut(clamp((t - lk + 0.04) / 0.2)), t, a); if (t > lk) ripples(ctx, x, y, lk, t, 0.8 * a, 0.6, 0.6); }
FX.walk = () => { };
FX.ear = (ctx, t, sc) => lockOn(ctx, t, sc, 0.42, 0.33, 12, 'EARS');
FX.toes = (ctx, t, sc) => lockOn(ctx, t, sc, 0.555, 0.50, 13, 'TOES');
FX.armpit = (ctx, t, sc) => lockOn(ctx, t, sc, 0.31, 0.56, 14, 'ARMPITS');
FX.collar = (ctx, t, sc) => lockOn(ctx, t, sc, 0.80, 0.47, 15, 'COLLAR');
// tired: three gold symptom badges pop at their words
function badge(ctx, x, y, kind, label, a, t) {
  if (a <= 0) return; const s = eBack(clamp(a)), r = 56; ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 22; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = 'rgba(12,9,5,0.94)'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = gold(-r, r); ctx.stroke();
  const g = gold(-30, 30); ctx.strokeStyle = g; ctx.fillStyle = g; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'battery') { rr(ctx, -28, -16, 50, 32, 6); ctx.stroke(); ctx.fillRect(24, -7, 7, 14); const lv = 0.5 + 0.5 * Math.sin(t * 6);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * lv; ctx.shadowColor = 'rgba(255,40,30,0.9)'; ctx.shadowBlur = 12 * lv; ctx.fillStyle = '#E8231A'; ctx.fillRect(-22, -10, 11, 20); ctx.restore(); }
  if (kind === 'nofood') { ctx.beginPath(); ctx.moveTo(-28, -2); ctx.lineTo(28, -2); ctx.lineTo(20, 18); ctx.lineTo(-20, 18); ctx.closePath(); ctx.stroke(); for (const [px, py] of [[-12, -10], [0, -14], [12, -10]]) { ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fill(); }
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(30, 30); ctx.stroke(); }
  if (kind === 'paw') { ctx.beginPath(); ctx.ellipse(0, 10, 15, 12, 0, 0, TAU); ctx.fill(); for (const [px, py] of [[-18, -8], [-7, -18], [7, -18], [18, -8]]) { ctx.beginPath(); ctx.ellipse(px, py, 6, 8, 0, 0, TAU); ctx.fill(); } }
  ctx.textAlign = 'center'; ctx.font = `900 30px ${FONT}`; try { ctx.letterSpacing = '1px'; } catch (e) { } ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeText(label, 0, r + 40); ctx.fillStyle = gold(r + 12, r + 42); ctx.fillText(label, 0, r + 40);
  ctx.restore();
}
FX.tired = (ctx, t, sc) => {
  const [hx, hy] = camPoint(sc, t, 0.45, 0.62), [bx, by] = camPoint(sc, t, 0.74, 0.64), [px, py] = camPoint(sc, t, 0.19, 0.69);
  badge(ctx, hx, hy, 'battery', 'TIRED', (t - rv(ws(16, 'TIRED'))) / 0.35, t);
  badge(ctx, Math.min(bx, 820), by, 'nofood', 'NOT EATING', (t - rv(ws(16, 'STOPS'))) / 0.35, t);
  badge(ctx, px, py, 'paw', 'LIMPING', (t - rv(ws(16, 'LIMPING'))) / 0.35, t);
};
// call your vet: gold call button with a phone handset, pulsing
FX.callvet = (ctx, t, sc) => {
  const x = 300, y = 1320, R = 92, t0 = rv(GRP[17].s) + 0.05, k = clamp((t - t0) / 0.35); if (k <= 0) return; const pv = rv(ws(17, 'VET'));
  ctx.save(); for (let i = 0; i < 3; i++) { const u = ((t - t0) * 1.1 + i / 3) % 1; ctx.strokeStyle = `rgba(250,200,58,${(1 - u) * 0.75})`; ctx.lineWidth = 6 * (1 - u) + 1; ctx.beginPath(); ctx.arc(x, y, R * (1 + u * 0.7), 0, TAU); ctx.stroke(); }
  const s = eBack(k) * (1 + (t > pv ? 0.05 * Math.max(0, Math.sin((t - pv) * 9)) : 0)); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = gold(-R, R); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,248,220,0.85)'; ctx.beginPath(); ctx.arc(0, 0, R - 10, 0, TAU); ctx.stroke();
  ctx.rotate(-0.75 + (t > pv ? 0.12 * Math.sin((t - pv) * 22) * Math.exp(-(t - pv) * 3) : 0)); ctx.fillStyle = INK;
  ctx.rotate(0.75); ctx.scale(4.2, 4.2); ctx.translate(-12, -12);
  ctx.fill(new Path2D('M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z'));
  ctx.restore();
};
// question: tick medallion with a gold "?"; then a comment bubble on "tell me in the comments"
FX.question = (ctx, t, sc) => {
  const t0 = rv(GRP[18].s), tq = rv(GRP[19].s), a = eOut(clamp((t - t0) / 0.3)) * (1 - seg(t, tq - 0.15, tq + 0.05));
  if (a > 0) { const cx = 540, cy = 1100, R = 150, s = lerp(0.85, 1, eBack(clamp((t - t0) / 0.4))) * (1 + 0.02 * Math.sin(t * 3)); ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.5)'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(0, 0, R + 14, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); thumbRing(ctx, 'tick_thumb', 0, 0, R, 9);
    const qk = eBack(clamp((t - rv(ws(18, 'TICK'))) / 0.35)); if (qk > 0) { ctx.save(); ctx.translate(R * 0.78, -R * 0.78); ctx.scale(qk, qk); ctx.beginPath(); ctx.arc(0, 0, 48, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = gold(-48, 48); ctx.stroke(); ctx.textAlign = 'center'; goldText(ctx, '?', 0, 24, 66, 0.6); ctx.restore(); }
    ctx.restore(); }
  const bk = clamp((t - tq) / 0.35); if (bk > 0) { bubble(ctx, 540, 1110, 300, 170, bk, t, 1);
    const ck = rv(ws(19, 'COMMENTS')); if (t > ck) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, 540, 1110, 220, 0.35 * Math.exp(-(t - ck) * 2.5)); ctx.restore(); } }
};
// follow: gold FOLLOW pill turns into FOLLOWING; shield with a check on "safe"
FX.follow = (ctx, t, sc) => {
  const tf = rv(ws(20, 'FOLLOW')), ts = rv(ws(20, 'SAFE')), k = clamp((t - tf + 0.05) / 0.3); if (k <= 0) return;
  const x = 400, y = 1440, w = 360, h = 104, pressed = clamp((t - tf - 0.35) / 0.2), s = eBack(k) * (1 - 0.06 * Math.sin(pressed * Math.PI));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 30; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = pressed >= 1 ? 'rgba(12,9,5,0.94)' : gold(-h / 2, h / 2); ctx.fill(); ctx.restore();
  rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 5; ctx.strokeStyle = gold(-h / 2, h / 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = `900 44px ${FONT}`; try { ctx.letterSpacing = '2px'; } catch (e) { }
  if (pressed < 1) { ctx.fillStyle = INK; ctx.fillText('FOLLOW', 0, 16); } else { goldText(ctx, 'FOLLOWING', 0, 16, 40); }
  ctx.restore();
  if (pressed > 0 && pressed < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 160, 0.4 * (1 - pressed)); ctx.restore(); }
  plusShield(ctx, 780, 1440, 66, clamp((t - ts + 0.3) / 0.35), clamp((t - ts) / 0.3), t, 1);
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
    try { ctx.filter = `blur(${(1 - eOut(lp)) * 10}px)`; } catch (e) { }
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
  sparks(ctx, cx - 20, cy - 200, LOGO_T + 1.6, t, 16, 31, 200, 0.8);
  sparks(ctx, cx - 20, cy - 200, LOGO_T + 2.7, t, 12, 37, 160, 0.8);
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
    checklist(ctx, t);
    if (st.b >= 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, H * (1 - st.m * 1.4), 0, H * (1.3 - st.m * 1.4));
      g.addColorStop(0, 'rgba(241,199,91,0)'); g.addColorStop(0.5, `rgba(241,199,91,${0.18 * Math.sin(st.m * Math.PI)})`); g.addColorStop(1, 'rgba(241,199,91,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    for (let g = 0; g < GRP.length; g++) drawCaption(ctx, g, t);
  }
  drawLogo(ctx, t);
}
