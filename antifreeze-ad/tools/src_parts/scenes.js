// ===== scenes: timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 34.68;
const TR = 0.14;                                    // cut transition (~4 frames)
const rv = s => s - LEAD;                           // reveal time of a spoken word
const ph = i => PHR[i];
function ws(pi, txt) {                              // spoken start of word txt in phrase pi
  const w = PHR[pi].words.find(w => w.t.replace(/[.,:;?!]/g, '') === txt);
  if (!w) throw new Error('missing word ' + pi + ' ' + txt); return w.s;
}
const cutAt = pi => rv(PHR[pi].s) - 0.06;

// ---- scenes (images are media/out/NN.jpg, natural colours) ----
const SC = [
  { img: '01', t0: 0, para: { push: 0.03, lat: [0.003, 0] }, fx: [{ type: 'liquid', c: [.53, .59], r: [.21, .04], amp: .0016, k: .10 }], snow: 0.5, cam: { s: [1.10, 1.27], f: [[.52, .52], [.53, .585]] }, cap: { y: 230 } },
  { img: '02', t0: cutAt(1), fx: [{ type: 'liquid', c: [.55, .625], r: [.46, .095], amp: .0018, k: .12 }], cam: { s: [1.06, 1.17], f: [[.50, .50], [.53, .53]] }, cap: { y: 230 } },
  { img: '05', t0: cutAt(3), fx: [{ type: 'breath', c: [.50, .60], r: [.30, .085], amp: .022, k: .3 }], cam: { s: [1.05, 1.15], f: [[.50, .52], [.53, .55]] }, cap: { y: 230 } },
  { img: '03', t0: cutAt(5), fx: [{ type: 'liquid', c: [.60, .555], r: [.39, .09], amp: .0017, k: .10 }, { type: 'liquid', c: [.50, .44], r: [.05, .05], amp: .002, k: .06 }], cam: { s: [1.05, 1.14], f: [[.50, .48], [.52, .50]] }, cap: { y: 1262, cx: 486, maxW: 880 } },
  { img: '04', t0: cutAt(9), cam: { s: [1.10, 1.14], f: [[.50, .42], [.50, .43]] }, cap: { y: 220 },
    rot: t => { const k = seg(t, rv(ws(9, 'DRUNK')) - 0.2, rv(ws(9, 'DRUNK')) + 0.6); return (0.006 + 0.016 * smooth(k)) * Math.sin(t * 2.7); },
    pan: t => { const k = seg(t, rv(ws(9, 'DRUNK')) - 0.2, rv(ws(9, 'DRUNK')) + 0.6); return [(0.004 + 0.01 * smooth(k)) * Math.sin(t * 1.9 + 1), 0]; } },
  { img: '06', t0: cutAt(11), para: { push: 0.035, lat: [0.004, 0] }, cam: { s: [1.04, 1.12], f: [[.50, .50], [.50, .47]] }, cap: { y: 220 } },
  { img: '07', t0: cutAt(13), snow: 1, cam: { s: [1.06, 1.12], f: [[.51, .51], [.535, .53]] }, cap: { y: 230 } },
  { img: '08', t0: cutAt(16), para: { push: 0.045, lat: [-0.004, 0] }, snow: 0.8, cam: { s: [1.06, 1.09], f: [[.475, .485], [.465, .475]] }, cap: { y: 220 } },
  { img: '09', t0: cutAt(17), fx: [{ type: 'liquid', c: [.72, .725], r: [.17, .042], amp: .0015, k: .08 }], cam: { s: [1.04, 1.10], f: [[.50, .50], [.52, .53]] }, cap: { y: 690, cx: 486, maxW: 800 } },
  { img: '02', t0: cutAt(18), fx: [{ type: 'liquid', c: [.55, .625], r: [.46, .095], amp: .0018, k: .12 }], cam: { s: [1.20, 1.32], f: [[.54, .55], [.53, .58]] }, cap: { y: 230 } },
  { img: '06', t0: cutAt(20), para: { push: 0.035, lat: [-0.004, 0] }, cam: { s: [1.18, 1.27], f: [[.54, .46], [.55, .44]] }, cap: { y: 220 } },
  { img: '10', t0: cutAt(22), para: { push: 0.05, lat: [0.005, 0] }, snow: 0.9, cam: { s: [1.04, 1.12], f: [[.50, .50], [.50, .52]] }, cap: { y: 230 } },
  { img: null, t0: LOGO_T, logo: true },
];
SC.forEach((s, i) => { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : T_END; s.k = i; });
const STRONG_W = PHR.flatMap(p => p.words.filter(w => w.strong));
function sceneAt(t) { let k = 0; for (let i = 0; i < SC.length; i++) if (t >= SC[i].t0) k = i; return k; }

// ---- camera: slow push + tiny push on strong words (no shake) ----
function camera(sc, t) {
  const u = clamp((t - sc.t0) / (sc.t1 - sc.t0), 0, 1.08);
  const e = 0.5 * u + 0.5 * eIO(clamp(u));
  let bump = 0;
  for (const w of STRONG_W) { const d = t - rv(w.s); if (w.s >= sc.t0 && w.s < sc.t1 + 0.3 && d > 0) bump += 0.026 * (1 - Math.exp(-d * 22)) * Math.exp(-d * 3.0); }
  const s = lerp(sc.cam.s[0], sc.cam.s[1], e) * (1 + bump);
  let fx = lerp(sc.cam.f[0][0], sc.cam.f[1][0], e), fy = lerp(sc.cam.f[0][1], sc.cam.f[1][1], e);
  const rot = sc.rot ? sc.rot(t) : 0;
  if (sc.pan) { const p = sc.pan(t); fx += p[0]; fy += p[1]; }
  const m = Math.abs(rot) * 1.1;
  fx = clamp(fx, 0.5 / s + m, 1 - 0.5 / s - m); fy = clamp(fy, 0.5 / s + m * 0.56, 1 - 0.5 / s - m * 0.56);
  return { s, fx, fy, rot, e };
}
// image point (0..1) -> screen px under the scene camera
function camPoint(sc, t, ix, iy) {
  const c = camera(sc, t);
  let x = (ix - c.fx) * W * c.s, y = (iy - c.fy) * H * c.s;
  const cs = Math.cos(c.rot), sn = Math.sin(c.rot);
  return [W / 2 + x * cs - y * sn, H / 2 + x * sn + y * cs];
}

// ---- captions: left-aligned in a warm-black card that grows with the spoken words ----
const CAP_SIZE = 76, PADX = 44, PADY = 30, SAFE_BOTTOM = 1536;
const layoutCache = {};
function groupTimes(g) {
  const first = PHR[GROUPS[g][0]];
  const tIn = rv(first.s) - (g === 0 ? 0.4 : 0.03);
  const tOut = g + 1 < GROUPS.length ? rv(PHR[GROUPS[g + 1][0]].s) - 0.02 : LOGO_T + 0.08;
  return { tIn, tOut };
}
function wordReveal(g, w) { return rv(w.s) - (g === 0 ? 0.12 : 0); }
function capCfg(g) { const sc = SC[sceneAt(rv(PHR[GROUPS[g][0]].s) + 0.001)]; return Object.assign({ y: 230, cx: 540, maxW: 960, size: CAP_SIZE }, sc.cap || {}); }
function setFont(ctx, size) { ctx.font = `900 ${size}px ${FONT}`; try { ctx.letterSpacing = '1px'; } catch (e) { } }
function wrapWords(items, sp, maxw) {               // greedy wrap of [{ww}] at width maxw
  const lines = []; let cur = [], w = 0;
  for (const it of items) { const add = (cur.length ? sp : 0) + it.ww; if (cur.length && w + add > maxw) { lines.push(cur); cur = []; w = 0; } w += (cur.length ? sp : 0) + it.ww; cur.push(it); }
  if (cur.length) lines.push(cur); return lines;
}
function layoutGroup(ctx, g) {
  if (layoutCache[g]) return layoutCache[g];
  const cfg = capCfg(g); setFont(ctx, cfg.size);
  const sp = ctx.measureText(' ').width * 1.05, avail = cfg.maxW - PADX * 2, lines = [];
  for (const pi of GROUPS[g]) {
    const items = PHR[pi].words.map(w => ({ w, ww: ctx.measureText(w.t).width }));
    const n = wrapWords(items, sp, avail).length;          // balanced: narrowest width giving the same line count
    let lo = Math.max(...items.map(i => i.ww)), hi = avail;
    for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2; if (wrapWords(items, sp, mid).length <= n) hi = mid; else lo = mid; }
    for (const ln of wrapWords(items, sp, hi)) { let x = 0; const words = ln.map((it, j) => { if (j) x += sp; const o = { w: it.w, x, ww: it.ww }; x += it.ww; return o; }); lines.push({ words, w: x }); }
  }
  const lh = cfg.size * 1.14, bw = Math.max(...lines.map(l => l.w)) + PADX * 2, bh = lines.length * lh + PADY * 2;
  let y = Math.min(cfg.y, SAFE_BOTTOM - bh), cx = cfg.cx;
  if (y + bh > 760 && cx + bw / 2 > 892) cx = 892 - bw / 2;      // keep bottom-right free for TikTok UI
  const left = cx - bw / 2;
  lines.forEach((l, li) => { l.base = y + PADY + lh * li + cfg.size * 0.86; l.words.forEach(o => { o.ax = left + PADX + o.x; }); });
  return (layoutCache[g] = { cfg, lines, lh, bw, bh, cx, y, left });
}
function wordAnim(g, w, t) {
  const r = wordReveal(g, w), u = (t - r) / 0.16;
  const a = eOut(clamp(u * 1.35));
  const dy = (1 - eOut(clamp(u))) * 22;
  const k = w.key ? 1 + (w.strong ? 0.24 : 0.12) * (1 - eOut(clamp((t - r) / 0.34))) * (t >= r ? 1 : 0) : 1;
  return { a, dy, k };
}
function drawGroup(ctx, g, t) {
  const { tIn, tOut } = groupTimes(g);
  if (t < tIn - 0.06 || t > tOut + 0.01) return;
  if (GROUPS[g].length === 1 && PHR[GROUPS[g][0]].i === 10) return drawList(ctx, g, t, eOut(seg(t, tIn - 0.05, tIn + 0.1)) * (1 - seg(t, tOut - 0.07, tOut)));
  const L = layoutGroup(ctx, g), cfg = L.cfg;
  const ain = eOut(seg(t, tIn - 0.05, tIn + 0.1)), aout = 1 - seg(t, tOut - 0.07, tOut);
  const a = ain * aout; if (a <= 0) return;
  // card hugs what has been said so far (smoothly), never smaller than the first word
  let rw = 0, rh = 0;
  L.lines.forEach((l, li) => {
    let lw = 0; l.words.forEach(o => { const p = eOut(clamp((t - wordReveal(g, o.w) + 0.06) / 0.2)); if (p > 0) lw = Math.max(lw, o.x + o.ww * (0.35 + 0.65 * p)); });
    if (li === 0) lw = Math.max(lw, l.words[0].ww);
    rw = Math.max(rw, lw);
    const p0 = li === 0 ? 1 : eOut(clamp((t - wordReveal(g, l.words[0].w) + 0.06) / 0.18));
    rh += L.lh * p0;
  });
  const bw = rw + PADX * 2, bh = rh + PADY * 2;
  const sc = lerp(0.95, 1, eBack(seg(t, tIn - 0.05, tIn + 0.16))) * lerp(1, 0.97, 1 - aout);
  ctx.save(); ctx.translate(L.left, L.y); ctx.scale(sc, sc); ctx.translate(-L.left, -L.y);
  card(ctx, L.left, L.y, bw, bh, a, 28);
  setFont(ctx, cfg.size); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (const l of L.lines) for (const o of l.words) {
    const m = wordAnim(g, o.w, t); if (m.a <= 0) continue;
    const cx = o.ax + o.ww / 2;
    ctx.save(); ctx.globalAlpha *= a * m.a; ctx.translate(cx, l.base - cfg.size * 0.36 + m.dy); ctx.scale(m.k, m.k);
    if (o.w.key) {
      ctx.shadowColor = 'rgba(241,199,91,0.55)'; ctx.shadowBlur = 24;
      ctx.fillStyle = C.gold; ctx.fillText(o.w.t, 0, cfg.size * 0.36);
      ctx.shadowBlur = 0; goldFill(ctx, o.w.t, 0, cfg.size * 0.36, cfg.size, t, o.w.i * 0.37);
    } else { ctx.fillStyle = C.cream; ctx.fillText(o.w.t, 0, cfg.size * 0.36); }
    ctx.restore();
  }
  ctx.restore();
}
// "wobbling, vomiting, drinking a lot." as three gold-edged cards with check dots
function drawList(ctx, g, t, a) {
  const words = PHR[GROUPS[g][0]].words, items = [[words[0]], [words[1]], words.slice(2)];
  const size = 70; setFont(ctx, size);
  const y0 = capCfg(g).y;
  items.forEach((it, i) => {
    const r = rv(it[0].s) - 0.03, u = seg(t, r - 0.04, r + 0.24);
    if (u <= 0) return;
    const sp = ctx.measureText(' ').width, txt = it.map(w => w.t), tw = txt.reduce((s, x) => s + ctx.measureText(x).width, 0) + sp * (txt.length - 1);
    const x = 70 + (1 - eOut(u)) * -70, y = y0 + i * 118, h = 102, w = tw + 168;
    ctx.save(); ctx.globalAlpha *= a * eOut(u);
    card(ctx, x, y, w, h, 1, 24);
    checkCircle(ctx, x + 62, y + h / 2, 30, seg(t, r, r + 0.4), 1);
    let cx = x + 120;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    it.forEach((w, j) => {
      const m = wordAnim(g, w, t), ww = ctx.measureText(w.t).width;
      if (m.a > 0) {
        ctx.save(); ctx.globalAlpha *= m.a; ctx.translate(0, m.dy);
        if (w.key) { ctx.shadowColor = 'rgba(241,199,91,0.5)'; ctx.shadowBlur = 22; ctx.fillStyle = C.gold; ctx.fillText(w.t, cx, y + 76); ctx.shadowBlur = 0; ctx.save(); ctx.translate(cx + ww / 2, 0); ctx.textAlign = 'center'; goldFill(ctx, w.t, 0, y + 76, size, t, i * .5); ctx.restore(); }
        else { ctx.fillStyle = C.cream; ctx.fillText(w.t, cx, y + 76); }
        ctx.restore();
      }
      cx += ww + sp;
    });
    ctx.restore();
  });
}
// centre of a word on screen (for flashes / sparks)
function wordCenter(ctx, w) {
  for (let g = 0; g < GROUPS.length; g++) {
    if (!GROUPS[g].some(pi => PHR[pi].words.includes(w))) continue;
    if (GROUPS[g].length === 1 && PHR[GROUPS[g][0]].i === 10) return [300, capCfg(g).y + 60];
    const L = layoutGroup(ctx, g);
    for (const l of L.lines) for (const o of l.words) if (o.w === w) return [o.ax + o.ww / 2, l.base - L.cfg.size * 0.36];
  }
  return [W / 2, H / 2];
}
// debug for qa/cues.mjs: alpha of every word at time t
function wordStates(t) {
  const out = [];
  GROUPS.forEach((grp, g) => grp.forEach(pi => PHR[pi].words.forEach(w => {
    const { tIn, tOut } = groupTimes(g), m = wordAnim(g, w, t);
    const card = eOut(seg(t, tIn - 0.05, tIn + 0.1)) * (1 - seg(t, tOut - 0.07, tOut));
    out.push({ i: w.i, t: w.t, s: w.s, e: w.e, a: (t < tIn - 0.06 || t > tOut + 0.01) ? 0 : m.a * card });
  })));
  return out;
}

// ---- per-sentence animations ----
function fadeSc(sc, t) { return (sc.k === 0 ? 1 : eOut(seg(t, sc.t0, sc.t0 + 0.12))) * (1 - seg(t, sc.t1 - 0.08, sc.t1 + 0.02)); }
const FX = [];
// 0 hook: crosshair already searching on frame 0, locks on the green puddle at "antifreeze"
FX[0] = (ctx, t, sc) => {
  const lockT = rv(ws(0, 'ANTIFREEZE'));
  const target = camPoint(sc, t, 0.535, 0.595);
  const u = clamp(t / lockT);
  const sx = lerp(250, target[0], eIO(u)) + Math.sin(t * 7) * 60 * (1 - u), sy = lerp(760, target[1], eIO(u)) + Math.cos(t * 5.3) * 70 * (1 - u);
  const lock = seg(t, lockT - 0.08, lockT + 0.16);
  crosshair(ctx, sx, sy, 105, lock, t, 1);
  goldSnow(ctx, t, 0.55, 26, 11, [0, 0, W, 1100]);
  if (t > lockT) ripples(ctx, target[0], target[1] + 10, lockT, t, 0.9, 1.0, 0.32);
};
// 1 "seem fine 12 hours later" clock -> "and still be dying" heartbeat flat-lines
FX[1] = (ctx, t, sc) => {
  const g1 = rv(PHR[1].s), g2 = rv(PHR[2].s);
  const ca = eOut(seg(t, g1 - 0.05, g1 + 0.25)) * (1 - seg(t, g2 - 0.12, g2));
  const p = eIO(seg(t, rv(ws(1, '12')), rv(ws(1, 'LATER')) + 0.35));
  clockW(ctx, 250, 1420, 150 * lerp(0.85, 1, eBack(seg(t, g1 - 0.05, g1 + 0.3))), p, ca);
  if (t > rv(ws(1, 'HOURS'))) sparks(ctx, 250, 1420, rv(ws(1, 'LATER')) + 0.35, t, 10, 4, 200, 0.6);
  const ea = eOut(seg(t, g2 - 0.08, g2 + 0.15));
  if (ea > 0) ecg(ctx, 80, 880, 1470, t, g2 - 0.08, rv(ws(2, 'DYING')) + 0.05, ea);
};
// 2 catch: "that calm isn't recovery" fake-recovery curve -> kidneys crack
FX[2] = (ctx, t, sc) => {
  const g3 = rv(PHR[3].s), g4 = rv(PHR[4].s), rec = rv(ws(3, 'RECOVERY'));
  const ca = eOut(seg(t, g3, g3 + 0.2)) * (1 - seg(t, g4 - 0.1, g4 + 0.05));
  const p = seg(t, g3, rec + 0.05) * 0.5 + 0.5 * eOut(seg(t, rec + 0.05, rec + 0.55));
  curveCard(ctx, 120, 560, 840, 330, p, 1, ca);
  const ka = eOut(seg(t, g4 - 0.05, g4 + 0.2));
  const dmg = eIO(seg(t, rv(ws(4, 'POISON')), rv(ws(4, 'KIDNEYS')) + 0.4));
  kidneys(ctx, 540, 720, 118, seg(t, g4 - 0.05, g4 + 0.35), dmg, t, ka);
};
// 3 "tastes sweet" sparkles, "lap it up" ripples, "a few teaspoons" spoons, "kill" pulse
FX[3] = (ctx, t, sc) => {
  const sw = rv(ws(5, 'SWEET'));
  const pts = [[.34, .55], [.52, .52], [.66, .58], [.45, .6], [.6, .5], [.28, .6]];
  pts.forEach((pp, i) => {
    const [x, y] = camPoint(sc, t, pp[0], pp[1]); const u = t - sw - i * 0.07;
    if (u > 0) sparkle(ctx, x, y, 30 + 12 * Math.sin(t * 6 + i), clamp(u / 0.15) * (1 - seg(t, rv(PHR[7].s) - 0.2, rv(PHR[7].s))) * (0.6 + 0.4 * Math.sin(t * 9 + i * 2)), t * 1.5 + i);
  });
  const lap = rv(ws(6, 'LAP'));
  const c = camPoint(sc, t, 0.62, 0.57);
  if (t > lap) ripples(ctx, c[0], c[1], lap, t, 1 - seg(t, rv(PHR[7].s), rv(PHR[7].s) + 0.2), 1.1, 0.34);
  if (t > lap + 0.5) ripples(ctx, c[0], c[1], lap + 0.5, t, 1 - seg(t, rv(PHR[7].s), rv(PHR[7].s) + 0.2), 1.1, 0.34);
  const sp = [rv(ws(7, 'A')), rv(ws(7, 'FEW')) + 0.1, rv(ws(7, 'TEASPOONS')) + 0.1];
  const kill = rv(ws(8, 'KILL'));
  sp.forEach((s0, i) => {
    const u = seg(t, s0, s0 + 0.32); if (u <= 0) return;
    const x = 330 + i * 190, y = 930 - (1 - eOut(u)) * 140;
    const glow = t > kill ? Math.exp(-(t - kill) * 2.5) : 0;
    if (glow > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y - 30, 150, glow * 0.8); ctx.restore(); }
    spoon(ctx, x, y, 130, -0.35 + i * 0.35 + (1 - eOut(u)) * 0.5, eOut(u) * (1 - seg(t, sc.t1 - 0.1, sc.t1)));
  });
};
// 4 drunk: camera sways (see SC[4].rot), list cards handle the symptoms
FX[4] = (ctx, t, sc) => { };
// 5 treatment window
FX[5] = (ctx, t, sc) => {
  const g = rv(PHR[11].s), ff = rv(ws(12, 'FIRST'));
  timeline(ctx, 80, 1400, 820, eOut(seg(t, g - 0.05, g + 0.25)), eOut(seg(t, ff - 0.05, ff + 0.3)), seg(t, rv(ws(12, 'HOURS')) + 0.2, sc.t1 + 0.4), t, 1);
};
// 6 winter + scan the parked cars for bright puddles
FX[6] = (ctx, t, sc) => {
  goldSnow(ctx, t, 0.9 * eOut(seg(t, rv(ws(13, 'WINTER')) - 0.1, rv(ws(13, 'WINTER')) + 0.3)), 46, 21);
  const s0 = rv(ws(14, 'WATCH')), lockT = rv(ws(15, 'UNDER'));
  const a = eOut(seg(t, s0 - 0.05, s0 + 0.2));
  if (a <= 0) return;
  const path = [[.66, .64], [.78, .62], [.70, .66], [.84, .655]];
  const u = clamp((t - s0) / (lockT - s0)) * (path.length - 1);
  const i = Math.min(path.length - 2, Math.floor(u)), f = eIO(u - i);
  const ip = [lerp(path[i][0], path[i + 1][0], f), lerp(path[i][1], path[i + 1][1], f)];
  const [x, y] = camPoint(sc, t, ip[0], ip[1]);
  const lock = seg(t, lockT, lockT + 0.2);
  crosshair(ctx, x, y, 80, lock, t, a);
  if (t > lockT + 0.1) ripples(ctx, x, y + 20, lockT + 0.1, t, 0.9, 0.8, 0.3);
};
// 7 garage padlock shuts on "garages"
FX[7] = (ctx, t, sc) => {
  const g = rv(PHR[16].s), gar = rv(ws(16, 'GARAGES'));
  const [x, y] = camPoint(sc, t, 0.38, 0.35);
  padlock(ctx, x, y, 104, seg(t, g + 0.1, g + 0.45), seg(t, gar, gar + 0.18), 1);
  if (t > gar + 0.12) sparks(ctx, x, y - 60, gar + 0.12, t, 12, 7, 180, 0.6);
};
// 8 wipe + check
FX[8] = (ctx, t, sc) => {
  const wp = rv(ws(17, 'WIPE')), sp = rv(ws(17, 'SPILL'));
  const [x, y] = camPoint(sc, t, 0.62, 0.73);
  const u = seg(t, wp, wp + 0.6);
  if (u > 0 && u < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(255,236,170,${0.8 * Math.sin(u * Math.PI)})`; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(x, y + 140, 260, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 0.7 * eOut(u)); ctx.stroke(); ctx.restore(); }
  checkCircle(ctx, 885, 1210, 66, seg(t, sp - 0.05, sp + 0.45), 1);
  if (t > sp + 0.2) sparks(ctx, 885, 1210, sp + 0.2, t, 12, 9, 180, 0.6);
};
// 9 "if you even think your dog licked some" – reticle on the tongue
FX[9] = (ctx, t, sc) => {
  const lk = rv(ws(19, 'LICKED')), s0 = rv(PHR[18].s);
  const [x, y] = camPoint(sc, t, 0.52, 0.58);
  crosshair(ctx, x + Math.sin(t * 3) * 30 * (1 - seg(t, lk - 0.3, lk)), y, 120, seg(t, lk - 0.05, lk + 0.15), t, eOut(seg(t, s0, s0 + 0.2)));
};
// 10 vet button -> stopwatch
FX[10] = (ctx, t, sc) => {
  const g = rv(PHR[20].s), now = rv(ws(20, 'NOW')), dw = rv(PHR[21].s);
  const ba = 1 - seg(t, dw - 0.1, dw + 0.05);
  vetButton(ctx, 540, 1330, 118, seg(t, g + 0.05, g + 0.4), seg(t, now - 0.05, now + 0.2), t, ba);
  const sa = eOut(seg(t, dw - 0.02, dw + 0.25));
  stopwatch(ctx, 540, 1330, 130, seg(t, dw - 0.02, dw + 0.32), t, (t - dw) * 9, sa * (1 - seg(t, sc.t1 - 0.1, sc.t1)));
};
// 11 comments bubble + follow -> shield on "safe"
FX[11] = (ctx, t, sc) => {
  const sw = rv(ws(23, 'SWEET'));
  [[150, 560], [930, 520], [880, 900], [170, 900]].forEach((p, i) => {
    const u = t - sw - i * 0.06; if (u > 0) sparkle(ctx, p[0], p[1], 34, clamp(u / 0.12) * (1 - seg(t, rv(PHR[24].s) - 0.2, rv(PHR[24].s))), t + i);
  });
  const cm = rv(ws(24, 'COMMENTS')), tl = rv(PHR[24].s), fo = rv(ws(25, 'FOLLOW')), sf = rv(ws(26, 'SAFE'));
  bubble(ctx, 200, 1130, 260, 150, seg(t, tl + 0.05, cm + 0.2), t, 1 - seg(t, fo - 0.2, fo));
  plusShield(ctx, 210, 1150, 66, seg(t, fo - 0.05, fo + 0.3), seg(t, sf - 0.05, sf + 0.3), t, 1);
  if (t > sf + 0.15) sparks(ctx, 210, 1150, sf + 0.15, t, 12, 13, 170, 0.6);
};

// ---- cinemagraph overlays: real snowfall (3 depth layers) and breath vapour in the cold ----
function whiteSnow(ctx, t, a, seed) {
  if (a <= 0) return;
  const layers = [[70, 2.2, 55, 0.75], [38, 4.5, 110, 0.6], [12, 11, 230, 0.35]];   // count, size, speed px/s, alpha
  ctx.save();
  layers.forEach(([n, sz, sp, al], L) => {
    for (let i = 0; i < n; i++) {
      const h1 = hash(seed * 97 + L * 1000 + i), h2 = hash(seed * 31 + L * 2000 + i * 3), h3 = hash(L * 3000 + i * 7);
      const s = sz * (0.7 + 0.6 * h3), v = sp * (0.8 + 0.4 * h2);
      const y = ((h2 * (H + 100) + t * v) % (H + 100)) - 50;
      const x = ((h1 * W + Math.sin(t * (0.6 + h3) + i) * 26 * (L + 1) + t * 14 * (L + 1)) % (W + 40)) - 20;
      const g = ctx.createRadialGradient(x, y, 0, x, y, s * (L === 2 ? 2.2 : 1.4));
      g.addColorStop(0, `rgba(255,255,255,${al * a})`); g.addColorStop(L === 2 ? 0.25 : 0.55, `rgba(255,255,255,${al * a * 0.6})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * (L === 2 ? 2.2 : 1.4), 0, TAU); ctx.fill();
    }
  });
  ctx.restore();
}
function breathVapor(ctx, sc, t, a) {
  if (a <= 0) return;
  const [nx, ny] = camPoint(sc, t, sc.breathAt[0], sc.breathAt[1]);
  const period = 2.4;
  ctx.save();
  for (let j = 0; j < 3; j++) {
    const tt = t - j * 0.8; if (tt < 0) continue;
    const u = (tt / period) % 1, cyc = Math.floor(tt / period) * 3 + j;
    const life = clamp(u / 0.9);
    const al = Math.sin(Math.pow(life, 0.6) * Math.PI) * 0.34 * a;
    for (let k = 0; k < 6; k++) {
      const hk = hash(cyc * 13 + k), hk2 = hash(cyc * 7 + k * 3);
      const x = nx + (hk - 0.5) * 24 + life * (70 + 60 * hk2), y = ny + 6 - life * (40 + 70 * hk);
      const r = 14 + life * (70 + 50 * hk);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(248,248,248,${al})`); g.addColorStop(0.5, `rgba(248,248,248,${al * 0.45})`); g.addColorStop(1, 'rgba(248,248,248,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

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
  const lt = t - LOGO_T; if (lt < -0.08) return;
  const cx = 540, cy = 860, R = 340;
  const bgA = eOut(seg(lt, -0.08, 0.14));
  ctx.save(); ctx.globalAlpha = bgA;
  const bg = ctx.createRadialGradient(cx, cy, 50, cx, cy, 1300);
  bg.addColorStop(0, '#2A1D0D'); bg.addColorStop(0.45, '#130E07'); bg.addColorStop(1, '#070503');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (lt < 0) return;
  // rays
  const ra = eOut(seg(lt, 0.8, 1.6));
  if (ra > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(cx, cy); ctx.rotate(lt * 0.12);
    for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; const g = ctx.createLinearGradient(0, 0, Math.cos(an) * 1100, Math.sin(an) * 1100);
      g.addColorStop(0, `rgba(241,199,91,${0.16 * ra})`); g.addColorStop(1, 'rgba(241,199,91,0)'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1100, an - 0.05, an + 0.05); ctx.closePath(); ctx.fill(); }
    ctx.restore(); }
  // dust rising
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 60; i++) { const sp = 30 + 70 * hash(i * 3.1); const y = H - ((hash(i * 7.7) * H + lt * sp * 3) % H); const x = hash(i * 1.3) * W + Math.sin(lt + i) * 20;
    glowDot(ctx, x, y, 3 + 9 * hash(i * 5.5), 0.5 * eOut(seg(lt, 0.2, 1.0)) * (0.4 + 0.6 * hash(i))); }
  ctx.restore();
  // gold line opens into a self-drawing ring
  const lineP = eOut(seg(lt, 0.05, 0.42)), ringP = eIO(seg(lt, 0.4, 1.15));
  ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(241,199,91,0.9)'; ctx.shadowBlur = 26;
  ctx.strokeStyle = goldGrad(ctx, cx - R, cy - R, cx + R, cy + R); ctx.lineWidth = 10;
  const la = 1 - ringP;
  if (lineP > 0 && la > 0.01) { ctx.globalAlpha = la; ctx.beginPath(); ctx.moveTo(cx - R * lineP, cy); ctx.lineTo(cx + R * lineP, cy); ctx.stroke(); ctx.globalAlpha = 1; }
  if (ringP > 0) {
    const h = ringP * Math.PI / 2;
    ctx.beginPath(); ctx.arc(cx, cy, R, -h, h); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI - h, Math.PI + h); ctx.stroke();
    ctx.lineWidth = 3; ctx.globalAlpha = eOut(seg(lt, 0.9, 1.4)); ctx.beginPath(); ctx.arc(cx, cy, R - 26, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, R + 22, 0, TAU); ctx.stroke();
  }
  ctx.restore();
  if (ringP > 0 && ringP < 1) { for (const an of [ringP * Math.PI / 2, Math.PI + ringP * Math.PI / 2, -ringP * Math.PI / 2, Math.PI - ringP * Math.PI / 2]) glowDot(ctx, cx + Math.cos(an) * R, cy + Math.sin(an) * R, 34, 1); }
  // logo emerges from centre
  const lp = seg(lt, 0.85, 1.55);
  if (lp > 0) {
    ctx.save(); ctx.globalAlpha = eOut(lp); const k = lerp(0.5, 1, eBack(lp));
    ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
    try { ctx.filter = `blur(${(1 - eOut(lp)) * 14}px)`; } catch (e) { }
    drawLogoMark(ctx, cx, cy, R - 36, t);
    ctx.filter = 'none';
    // sheen
    const sp = seg(lt, 1.55, 2.25);
    if (sp > 0 && sp < 1) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 36, 0, TAU); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
      const sx = cx - R + sp * R * 2.4; const g = ctx.createLinearGradient(sx - 120, cy - R, sx + 120, cy + R);
      g.addColorStop(0, 'rgba(255,244,204,0)'); g.addColorStop(0.5, 'rgba(255,244,204,0.45)'); g.addColorStop(1, 'rgba(255,244,204,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); ctx.restore(); }
    ctx.restore();
  }
  sparks(ctx, cx - 20, cy - 200, LOGO_T + 1.6, t, 16, 31, 200, 0.8);
  sparks(ctx, cx - 20, cy - 200, LOGO_T + 2.7, t, 12, 37, 160, 0.8);
  flash(ctx, cx, cy, LOGO_T + 1.0, t, 520, 0.8);
  // FOLLOW FOR MORE DOG TIPS
  const fp = seg(lt, 1.35, 1.95);
  if (fp > 0) {
    ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = eOut(fp);
    const ls = lerp(22, 7, eOut(fp));
    ctx.font = `700 74px ${SERIF}`; try { ctx.letterSpacing = ls + 'px'; } catch (e) { }
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 20;
    goldFill(ctx, 'FOLLOW FOR MORE', cx, 1330, 74, t, 0.1);
    goldFill(ctx, 'DOG TIPS', cx, 1430, 74, t, 0.5);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = eOut(seg(lt, 1.7, 2.2)); ctx.strokeStyle = goldGrad(ctx, cx - 200, 0, cx + 200, 0); ctx.lineWidth = 3;
    const lw = 230 * eOut(seg(lt, 1.7, 2.3));
    ctx.beginPath(); ctx.moveTo(cx - lw, 1480); ctx.lineTo(cx + lw, 1480); ctx.stroke();
    ctx.restore();
  }
}

// ---- frame composition ----
function transitionState(t) {
  const k = sceneAt(t);
  for (const b of [k, k + 1]) {
    if (b <= 0 || b >= SC.length || SC[b].logo) continue;
    const bt = SC[b].t0;
    if (t >= bt - TR / 2 && t < bt + TR / 2) { const m = (t - (bt - TR / 2)) / TR; return { a: b - 1, b, m: smooth(m), blur: Math.sin(m * Math.PI) * 0.075 }; }
  }
  return { a: k, b: -1, m: 0, blur: 0 };
}
function renderFrame(ctx, photo, t) {
  t = clamp(t, 0, T_END - 1e-4);
  const st = transitionState(t);
  const A = SC[st.a].logo ? SC[st.a - 1] : SC[st.a];
  const lt = t - LOGO_T, logoBlur = lt > -0.12 ? Math.sin(clamp((lt + 0.12) / 0.3) * Math.PI / 2) * 0.09 : 0;
  photo.draw(A, camera(A, t), st.b >= 0 ? SC[st.b] : null, st.b >= 0 ? camera(SC[st.b], t) : null, st.m, Math.max(st.blur, logoBlur), t);
  ctx.drawImage(photo.canvas, 0, 0, W, H);
  if (t < LOGO_T + 0.2) { const sc = SC[sceneAt(t)]; if (!sc.logo) { const a = fadeSc(sc, t); if (sc.breathAt) breathVapor(ctx, sc, t, a); if (sc.snow) whiteSnow(ctx, t, sc.snow * a, sc.k); } }
  if (t < LOGO_T + 0.2) {
    const k = sceneAt(t), sc = SC[k];
    if (!sc.logo && FX[k]) { ctx.save(); ctx.globalAlpha = fadeSc(sc, t); FX[k](ctx, t, sc); ctx.restore(); }
    if (st.b >= 0 && st.b !== k && FX[st.b]) { }       // incoming scene fx start with its own fade
    // gold light sweep on cuts
    if (st.b >= 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, H * (1 - st.m * 1.4), 0, H * (1.3 - st.m * 1.4));
      g.addColorStop(0, 'rgba(241,199,91,0)'); g.addColorStop(0.5, `rgba(241,199,91,${0.22 * Math.sin(st.m * Math.PI)})`); g.addColorStop(1, 'rgba(241,199,91,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    for (const w of STRONG_W) { if (Math.abs(t - rv(w.s) - 0.2) < 0.4) { const [x, y] = wordCenter(ctx, w); flash(ctx, x, y, rv(w.s), t, 380, 0.9); } }
    for (let g = 0; g < GROUPS.length; g++) drawGroup(ctx, g, t);
    for (const w of STRONG_W) { if (Math.abs(t - rv(w.s) - 0.35) < 0.45) { const [x, y] = wordCenter(ctx, w); sparks(ctx, x, y, rv(w.s) + 0.02, t, 14, w.i, 230, 0.7); } }
  }
  drawLogo(ctx, t);
}
