// ===== kit: gold graphics that explain each sentence =====
function glowDot(ctx, x, y, r, a = 1) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,244,204,${0.95 * a})`); g.addColorStop(0.25, `rgba(241,199,91,${0.55 * a})`);
  g.addColorStop(1, 'rgba(241,199,91,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
// golden radial flash (key-word punch)
function flash(ctx, x, y, t0, t, R = 420, k = 1) {
  const u = (t - t0) / 0.5; if (u < 0 || u > 1) return;
  const a = (u < 0.2 ? smooth(u / 0.2) : 1 - eOut((u - 0.2) / 0.8)) * 0.55 * k;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glowDot(ctx, x, y, R * (0.6 + 0.6 * eOut(u)), a);
  ctx.restore();
}
// spark burst: deterministic per seed
function sparks(ctx, x, y, t0, t, n = 14, seed = 1, spread = 260, dur = 0.75) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = hash(seed * 31 + i) * TAU, sp = spread * (0.45 + 0.55 * hash(seed * 17 + i * 3));
    const d = sp * eOut(u), px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d + 60 * u * u;
    const len = 18 * (1 - u) + 4;
    ctx.strokeStyle = `rgba(255,236,170,${(1 - u) * 0.95})`; ctx.lineWidth = 3 * (1 - u) + 1;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(ang) * len, py - Math.sin(ang) * len); ctx.stroke();
    glowDot(ctx, px, py, 10 * (1 - u) + 3, 1 - u);
  }
  ctx.restore();
}
function sparkle(ctx, x, y, s, a, rot = 0) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalCompositeOperation = 'lighter';
  glowDot(ctx, 0, 0, s * 1.4, a * 0.8);
  ctx.fillStyle = `rgba(255,246,214,${a})`;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.16 : s; const an = i * Math.PI / 4; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// searching crosshair. lock 0..1 tightens it on the target
function crosshair(ctx, x, y, r, lock, t, a = 1, open = false, round = false) {   // open: no centre dot / inner ring; round: no square corner brackets (only circles)
  // gold crosshair with a BLACK edge (like the captions) so it reads on yellow grass and on the white dog
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  const R = r * (1 + 0.55 * (1 - eOut(lock))), rot = t * 1.6 * (1 - lock * 0.85), b = R * 0.55, L = R * 0.22;
  const shape = (wArc, wBr, wTick) => {
    ctx.lineWidth = wArc; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, R, rot + i * TAU / 4 + 0.22, rot + (i + 1) * TAU / 4 - 0.22); ctx.stroke(); }
    if (!round) { ctx.lineWidth = wBr; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(sx * b, sy * (b - L)); ctx.lineTo(sx * b, sy * b); ctx.lineTo(sx * (b - L), sy * b); ctx.stroke(); } }
    ctx.lineWidth = wTick; for (const an of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { ctx.beginPath(); ctx.moveTo(Math.cos(an) * (R + 10), Math.sin(an) * (R + 10)); ctx.lineTo(Math.cos(an) * (R + 34), Math.sin(an) * (R + 34)); ctx.stroke(); }
  };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 8; ctx.strokeStyle = '#0B0805'; shape(11, 12, 10); ctx.restore();   // black edge
  ctx.strokeStyle = goldGrad(ctx, -R, -R, R, R); shape(5, 6, 4);                                                                         // gold
  if (!open) glowDot(ctx, 0, 0, 16 + 14 * lock, 0.9);
  if (lock > 0 && !open) { ctx.globalAlpha *= lock; ctx.lineWidth = 7; ctx.strokeStyle = '#0B0805'; ctx.beginPath(); ctx.arc(0, 0, R * 0.32, 0, TAU); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = goldGrad(ctx, -R, -R, R, R); ctx.beginPath(); ctx.arc(0, 0, R * 0.32, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
// clock: p = 0..1 maps 0 -> 12 hours
function clockW(ctx, x, y, r, p, a = 1, nums = null) {   // nums: {hi: 0..1, n} -> 12 / 3 / 6 / 9 instead of the major ticks, number n (default 6) lights up with hi
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30;
  ctx.fillStyle = 'rgba(15,11,6,0.84)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 6; ctx.strokeStyle = goldGrad(ctx, -r, -r, r, r); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  // progress arc
  ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(241,199,91,0.95)';
  if (p > 0.001) { ctx.beginPath(); ctx.arc(0, 0, r - 22, -Math.PI / 2, -Math.PI / 2 + TAU * p); ctx.stroke(); }
  if (nums) { ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${Math.round(r * 0.24)}px ${FONT}`; try { ctx.letterSpacing = '0px'; } catch (e) { }
    for (const [n, i] of [['12', 0], ['3', 3], ['6', 6], ['9', 9]]) { const an = i / 12 * TAU, rr2 = r - 62, nx = Math.sin(an) * rr2, ny = -Math.cos(an) * rr2 + r * 0.01;
      const h = n === (nums.n || '6') ? clamp(nums.hi) : 0;
      ctx.fillStyle = 'rgba(241,199,91,0.55)'; ctx.fillText(n, nx, ny);
      if (h > 0) { ctx.save(); ctx.globalAlpha *= h; ctx.shadowColor = 'rgba(255,205,70,0.95)'; ctx.shadowBlur = 22; ctx.fillStyle = goldGrad(ctx, nx, ny - r * 0.12, nx, ny + r * 0.12); ctx.fillText(n, nx, ny); ctx.restore(); } }
    ctx.restore(); }
  for (let i = 0; i < 12; i++) {
    if (nums && i % 3 === 0) continue;
    const an = i / 12 * TAU, r0 = r - 44, r1 = r - (i % 3 ? 54 : 64);
    ctx.lineWidth = i % 3 ? 3 : 6; ctx.strokeStyle = C.gold;
    ctx.beginPath(); ctx.moveTo(Math.sin(an) * r0, -Math.cos(an) * r0); ctx.lineTo(Math.sin(an) * r1, -Math.cos(an) * r1); ctx.stroke();
  }
  const ha = p * TAU, ma = p * 12 * TAU;
  ctx.lineCap = 'round'; ctx.strokeStyle = C.cream;
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ma) * (r - 70), -Math.cos(ma) * (r - 70)); ctx.stroke();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ha) * (r - 105), -Math.cos(ha) * (r - 105)); ctx.stroke();
  glowDot(ctx, 0, 0, 22, 1);
  ctx.restore();
}
// heartbeat line that flat-lines at tFlat
function ecg(ctx, x0, x1, y, t, tStart, tFlat, a = 1) {
  if (a <= 0) return;
  const span = x1 - x0, head = x0 + span * clamp((t - tStart) / 1.0);
  const beat = u => { const ph = u % 1; return ph < 0.06 ? -0.15 * Math.sin(ph / 0.06 * Math.PI) : ph < 0.1 ? 1.0 * Math.sin((ph - 0.06) / 0.04 * Math.PI) : ph < 0.14 ? -0.55 * Math.sin((ph - 0.1) / 0.04 * Math.PI) : ph < 0.3 ? 0.18 * Math.sin((ph - 0.14) / 0.16 * Math.PI) : 0; };
  ctx.save(); ctx.globalAlpha *= a;
  ctx.shadowColor = 'rgba(241,199,91,0.8)'; ctx.shadowBlur = 18;
  ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = C.gold; ctx.beginPath();
  const scroll = (t - tStart) * 1.6;
  for (let x = x0; x <= head; x += 4) {
    const u = (x - x0) / span * 2.2 + scroll;
    const tx = tStart + (x - x0) / span;                            // when this x was drawn
    const amp = 150 * (1 - seg(t - (head - x) / span * 0.0, tFlat, tFlat + 0.25)) * (x > x0 + span * 0.0 ? 1 : 0);
    const yy = y - beat(u) * amp;
    x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
  }
  ctx.stroke(); ctx.shadowBlur = 0;
  glowDot(ctx, head, y, 26, 1);
  ctx.restore();
}
// health curve card: real line drops after `split`, ghost line pretends recovery
function curveCard(ctx, x, y, w, h, p, split, a = 1) {
  if (a <= 0) return;
  card(ctx, x, y, w, h, a, 26);
  ctx.save(); ctx.globalAlpha *= a;
  const px = x + 50, py = y + 40, pw = w - 100, ph = h - 80;
  ctx.strokeStyle = 'rgba(248,240,222,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + ph); ctx.lineTo(px + pw, py + ph); ctx.stroke();
  const f = u => u < 0.25 ? lerp(0.15, 0.62, smooth(u / 0.25)) : u < 0.5 ? lerp(0.62, 0.3, smooth((u - 0.25) / 0.25)) : lerp(0.3, 0.97, eIn((u - 0.5) / 0.5));
  const ghost = u => u < 0.5 ? f(u) : lerp(0.3, 0.12, smooth((u - 0.5) / 0.5));
  const P = (u, v) => [px + u * pw, py + v * ph];
  // ghost (looks better) – dashed cream
  ctx.setLineDash([16, 14]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(248,240,222,0.75)';
  ctx.beginPath(); for (let u = 0.5; u <= Math.min(p, 1) + 1e-6; u += 0.01) { const [X, Y] = P(u, ghost(u)); u === 0.5 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); }
  if (p > 0.5) ctx.stroke(); ctx.setLineDash([]);
  // real line – gold
  ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(241,199,91,0.7)'; ctx.shadowBlur = 16;
  ctx.strokeStyle = goldGrad(ctx, px, py, px + pw, py + ph);
  ctx.beginPath(); let last = P(0, f(0)); ctx.moveTo(...last);
  const pr = p < 0.5 ? p : 0.5 + (p - 0.5) * split;
  for (let u = 0.01; u <= pr + 1e-6; u += 0.01) { last = P(u, f(u)); ctx.lineTo(...last); }
  ctx.stroke(); ctx.shadowBlur = 0;
  glowDot(ctx, last[0], last[1], 26, 1);
  ctx.restore();
}
// kidney pair; dmg 0..1 cracks + dims them
function kidneyPath(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.75, -s * 1.05, s * 0.9, s * 0.95, 0, s);
  ctx.bezierCurveTo(-s * 0.55, s * 1.0, -s * 0.5, s * 0.35, -s * 0.18, s * 0.12);
  ctx.bezierCurveTo(-s * 0.05, 0, -s * 0.05, -s * 0.05, -s * 0.18, -s * 0.15);
  ctx.bezierCurveTo(-s * 0.5, -s * 0.38, -s * 0.55, -s * 0.98, 0, -s); ctx.closePath();
}
function kidneys(ctx, cx, cy, s, appear, dmg, t, a = 1) {
  if (a <= 0 || appear <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(cx + side * s * 0.95, cy); ctx.scale(-side * eBack(clamp(appear)), eBack(clamp(appear)));
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30;
    kidneyPath(ctx, s); ctx.fillStyle = 'rgba(15,11,6,0.82)'; ctx.fill(); ctx.shadowBlur = 0;
    // gold fill drains as damage rises
    ctx.save(); kidneyPath(ctx, s * 0.84); ctx.clip();
    const lvl = lerp(-s, s * 1.1, dmg);
    const g = goldGrad(ctx, 0, -s, 0, s); ctx.fillStyle = g; ctx.globalAlpha *= 0.85;
    ctx.fillRect(-s * 1.5, lvl, s * 3, s * 3);
    ctx.restore();
    kidneyPath(ctx, s); ctx.lineWidth = 7; ctx.strokeStyle = goldGrad(ctx, -s, -s, s, s); ctx.stroke();
    // cracks
    if (dmg > 0) {
      ctx.strokeStyle = 'rgba(15,11,6,0.95)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const cr = [[0.1, -0.7, 0.35, -0.3, 0.2, 0.05, 0.45, 0.35], [0.4, 0.6, 0.15, 0.3, 0.3, 0.0], [-0.1, -0.85, 0.05, -0.5, -0.05, -0.3]];
      for (const c of cr) {
        const n = c.length / 2, m = Math.max(1, Math.floor(n * clamp(dmg * 1.3)));
        ctx.beginPath(); ctx.moveTo(c[0] * s, c[1] * s);
        for (let i = 1; i < m; i++) ctx.lineTo(c[i * 2] * s, c[i * 2 + 1] * s);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}
function ripples(ctx, x, y, t0, t, a = 1, sx = 1.0, sy = 0.38) {
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 3; i++) {
    const u = (t - t0 - i * 0.22) / 0.9; if (u < 0 || u > 1) continue;
    ctx.strokeStyle = `rgba(255,236,170,${(1 - u) * 0.9})`; ctx.lineWidth = 5 * (1 - u) + 1.5;
    ctx.beginPath(); ctx.ellipse(x, y, 40 + 220 * eOut(u) * sx, (40 + 220 * eOut(u)) * sy, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
function spoon(ctx, x, y, s, ang, a = 1) {           // teaspoon: oval bowl + long slim handle
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang);
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  ctx.fillStyle = goldGrad(ctx, -s * 0.3, -s, s * 0.3, s * 1.2);
  ctx.beginPath(); ctx.ellipse(0, -s * 0.62, s * 0.22, s * 0.34, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-s * 0.035, -s * 0.3); ctx.quadraticCurveTo(-s * 0.05, s * 0.4, -s * 0.085, s * 0.95);
  ctx.quadraticCurveTo(0, s * 1.08, s * 0.085, s * 0.95); ctx.quadraticCurveTo(s * 0.05, s * 0.4, s * 0.035, -s * 0.3); ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(94,58,16,0.55)'; ctx.beginPath(); ctx.ellipse(s * 0.03, -s * 0.6, s * 0.14, s * 0.25, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,230,0.7)'; ctx.beginPath(); ctx.ellipse(-s * 0.08, -s * 0.72, s * 0.04, s * 0.12, -0.2, 0, TAU); ctx.fill();
  ctx.restore();
}
// timeline bar with a closing golden window ("first few hours")
function timeline(ctx, x, y, w, appear, win, close, t, a = 1) {
  if (a <= 0) return;
  const h = 150; card(ctx, x, y, w, h, a * appear, 30);
  ctx.save(); ctx.globalAlpha *= a * appear;
  const bx = x + 130, bw = w - 180, by = y + h / 2;
  // hourglass
  const hx = x + 66, hy = by, hs = 34;
  ctx.strokeStyle = goldGrad(ctx, hx - hs, hy - hs, hx + hs, hy + hs); ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(hx - hs * 0.7, hy - hs); ctx.lineTo(hx + hs * 0.7, hy - hs); ctx.lineTo(hx - hs * 0.7, hy + hs); ctx.lineTo(hx + hs * 0.7, hy + hs); ctx.closePath(); ctx.stroke();
  const sand = clamp(close);
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.moveTo(hx - hs * 0.5 * (1 - sand), hy - hs * 0.75 * (1 - sand)); ctx.lineTo(hx + hs * 0.5 * (1 - sand), hy - hs * 0.75 * (1 - sand)); ctx.lineTo(hx, hy - 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx - hs * 0.55 * sand, hy + hs * 0.95); ctx.lineTo(hx + hs * 0.55 * sand, hy + hs * 0.95); ctx.lineTo(hx, hy + hs * (0.95 - 0.7 * sand)); ctx.fill();
  // track
  ctx.lineCap = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(248,240,222,0.18)';
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by); ctx.stroke();
  // golden window
  const ww = bw * 0.3 * (1 - eIO(clamp(close)));
  if (win > 0 && ww > 2) {
    ctx.save(); ctx.shadowColor = 'rgba(241,199,91,0.9)'; ctx.shadowBlur = 24 + 14 * Math.sin(t * 12) * win;
    ctx.lineWidth = 26; ctx.strokeStyle = goldGrad(ctx, bx, by - 13, bx + ww, by + 13);
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + ww * eOut(win), by); ctx.stroke(); ctx.restore();
  }
  // travelling marker
  const mx = bx + bw * clamp(0.04 + 0.9 * eIO(clamp(close)));
  glowDot(ctx, mx, by, 30, 1);
  ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(mx, by, 9, 0, TAU); ctx.fill();
  ctx.restore();
}
function padlock(ctx, x, y, s, appear, shut, a = 1) {
  if (a <= 0 || appear <= 0) return;
  const k = eBack(clamp(appear));
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 30;
  // shackle (lifts up when open)
  const lift = (1 - eOut(clamp(shut))) * s * 0.45;
  ctx.lineWidth = s * 0.17; ctx.strokeStyle = goldGrad(ctx, -s, -s * 1.4, s, 0); ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.05 - lift); ctx.lineTo(-s * 0.5, -s * 0.55 - lift); ctx.arc(0, -s * 0.55 - lift, s * 0.5, Math.PI, 0); ctx.lineTo(s * 0.5, -s * 0.05); ctx.stroke();
  // body
  rr(ctx, -s * 0.85, -s * 0.15, s * 1.7, s * 1.25, s * 0.18);
  ctx.fillStyle = goldGrad(ctx, 0, -s * 0.15, 0, s * 1.1); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, s * 0.35, s * 0.15, 0, TAU); ctx.fill(); ctx.fillRect(-s * 0.06, s * 0.35, s * 0.12, s * 0.35);
  ctx.restore();
}
function checkCircle(ctx, x, y, r, p, a = 1) {
  if (a <= 0 || p <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24;
  ctx.fillStyle = 'rgba(15,11,6,0.82)'; ctx.beginPath(); ctx.arc(0, 0, r * eOut(clamp(p * 2)), 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = goldGrad(ctx, -r, -r, r, r);
  ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * eOut(clamp(p * 1.6))); ctx.stroke();
  const q = clamp((p - 0.45) / 0.55);
  if (q > 0) {
    const pts = [[-r * 0.42, 0], [-r * 0.1, r * 0.32], [r * 0.45, -r * 0.3]];
    ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(...pts[0]);
    if (q < 0.4) { const k = q / 0.4; ctx.lineTo(lerp(pts[0][0], pts[1][0], k), lerp(pts[0][1], pts[1][1], k)); }
    else { const k = (q - 0.4) / 0.6; ctx.lineTo(...pts[1]); ctx.lineTo(lerp(pts[1][0], pts[2][0], k), lerp(pts[1][1], pts[2][1], k)); }
    ctx.stroke();
  }
  ctx.restore();
}
// gold vet button: circle with medical cross, pulses
function vetButton(ctx, x, y, r, appear, pulse, t, a = 1) {
  if (a <= 0 || appear <= 0) return;
  const k = eBack(clamp(appear));
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  for (let i = 0; i < 2; i++) {
    const u = ((t * 1.25 + i * 0.5) % 1);
    ctx.strokeStyle = `rgba(241,199,91,${(1 - u) * 0.7 * pulse})`; ctx.lineWidth = 6 * (1 - u) + 1;
    ctx.beginPath(); ctx.arc(0, 0, r * (1 + u * 0.6), 0, TAU); ctx.stroke();
  }
  const beat = 1 + 0.06 * pulse * Math.max(0, Math.sin(t * 7.85));
  ctx.scale(beat, beat);
  ctx.shadowColor = 'rgba(241,199,91,0.8)'; ctx.shadowBlur = 40 * pulse + 10;
  ctx.fillStyle = goldGrad(ctx, 0, -r, 0, r); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,248,220,0.85)'; ctx.beginPath(); ctx.arc(0, 0, r - 10, 0, TAU); ctx.stroke();
  ctx.fillStyle = C.ink; const c = r * 0.48, w = r * 0.18;
  ctx.fillRect(-w, -c, w * 2, c * 2); ctx.fillRect(-c, -w, c * 2, w * 2);
  ctx.restore();
}
function stopwatch(ctx, x, y, r, appear, t, speed, a = 1) {   // ALWAYS a real stopwatch (agreed for good): crown + stem on top, side button, 60/15/30/45, fine ticks, gold hand with a black edge
  if (a <= 0 || appear <= 0) return;
  const k = eBack(clamp(appear)), INKc = '#0B0805', G = (y0, y1) => goldGrad(ctx, 0, y0, 0, y1);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.lineJoin = 'round';
  rr(ctx, -r * 0.07, -r * 1.16, r * 0.14, r * 0.2, 3); ctx.fillStyle = G(-r * 1.16, -r * 0.96); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INKc; ctx.stroke();   // stem
  rr(ctx, -r * 0.2, -r * 1.34, r * 0.4, r * 0.2, 6); ctx.fillStyle = G(-r * 1.34, -r * 1.14); ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();                          // crown button
  { ctx.save(); ctx.rotate(Math.PI / 4); rr(ctx, -r * 0.08, -r * 1.14, r * 0.16, r * 0.2, 4); ctx.fillStyle = G(-r * 1.14, -r * 0.94); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INKc; ctx.stroke(); ctx.restore(); }   // side button
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 26; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = 'rgba(12,9,5,0.92)'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = INKc; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = goldGrad(ctx, -r, -r, r, r); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r - 11, 0, TAU); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(250,200,58,0.3)'; ctx.stroke();
  for (let i = 0; i < 60; i++) { if (i % 15 === 0) continue; const q = i / 60 * TAU, big = i % 5 === 0, r0 = r - 16, r1 = r - (big ? 29 : 22);
    ctx.lineWidth = big ? 3.2 : 1.5; ctx.strokeStyle = big ? 'rgba(250,200,58,0.8)' : 'rgba(250,200,58,0.45)'; ctx.beginPath(); ctx.moveTo(Math.sin(q) * r0, -Math.cos(q) * r0); ctx.lineTo(Math.sin(q) * r1, -Math.cos(q) * r1); ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${Math.round(r * 0.22)}px Montserrat, sans-serif`;
  for (const [n, i] of [['60', 0], ['15', 15], ['30', 30], ['45', 45]]) { const q = i / 60 * TAU, rn = r * 0.68; ctx.fillStyle = 'rgba(250,200,58,0.6)'; ctx.fillText(n, Math.sin(q) * rn, -Math.cos(q) * rn + r * 0.01); }
  const an = speed; ctx.lineCap = 'round';
  for (const [lw, col] of [[11, INKc], [6, goldGrad(ctx, -r, -r, r, r)]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(-Math.sin(an) * r * 0.14, Math.cos(an) * r * 0.14); ctx.lineTo(Math.sin(an) * r * 0.62, -Math.cos(an) * r * 0.62); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.08, 0, TAU); ctx.fillStyle = G(-10, 10); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INKc; ctx.stroke();
  ctx.restore();
}
function bubble(ctx, x, y, w, h, appear, t, a = 1) {
  if (a <= 0 || appear <= 0) return;
  const k = eBack(clamp(appear));
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30;
  rr(ctx, -w / 2, -h / 2, w, h, h * 0.42);
  ctx.fillStyle = 'rgba(15,11,6,0.86)'; ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 5; ctx.strokeStyle = goldGrad(ctx, -w / 2, -h / 2, w / 2, h / 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.18, h / 2 - 2); ctx.lineTo(w * 0.32, h / 2 + 38); ctx.lineTo(w * 0.02, h / 2 - 2); ctx.closePath();
  ctx.fillStyle = 'rgba(15,11,6,0.86)'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(15,11,6,1)'; ctx.fillRect(w * 0.02 + 4, h / 2 - 7, w * 0.16 - 2, 8);
  for (let i = 0; i < 3; i++) {
    const b = Math.max(0, Math.sin(t * 7 - i * 0.9));
    ctx.fillStyle = goldGrad(ctx, 0, -20, 0, 20);
    ctx.beginPath(); ctx.arc((i - 1) * w * 0.22, -b * 12, 14 + 4 * b, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function plusShield(ctx, x, y, r, appear, morph, t, a = 1) {
  if (a <= 0 || appear <= 0) return;
  const k = eBack(clamp(appear));
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(241,199,91,0.75)'; ctx.shadowBlur = 34;
  const m = eIO(clamp(morph));
  // body: circle -> shield
  ctx.beginPath();
  const top = -r, sideY = lerp(0, -r * 0.1, m);
  ctx.moveTo(0, top);
  ctx.bezierCurveTo(lerp(r * 0.55, r * 0.5, m), top, r, lerp(-r * 0.55, -r * 0.85, m), r, sideY);
  ctx.bezierCurveTo(r, lerp(r * 0.55, r * 0.55, m), lerp(r * 0.55, r * 0.35, m), lerp(r, r * 0.95, m), 0, lerp(r, r * 1.25, m));
  ctx.bezierCurveTo(lerp(-r * 0.55, -r * 0.35, m), lerp(r, r * 0.95, m), -r, lerp(r * 0.55, r * 0.55, m), -r, sideY);
  ctx.bezierCurveTo(-r, lerp(-r * 0.55, -r * 0.85, m), lerp(-r * 0.55, -r * 0.5, m), top, 0, top);
  ctx.fillStyle = goldGrad(ctx, 0, -r, 0, r * 1.2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // plus fades into a check
  ctx.globalAlpha *= 1;
  ctx.save(); ctx.globalAlpha *= 1 - m;
  ctx.beginPath(); ctx.moveTo(-r * 0.42, 0); ctx.lineTo(r * 0.42, 0); ctx.moveTo(0, -r * 0.42); ctx.lineTo(0, r * 0.42); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.globalAlpha *= m;
  ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.05); ctx.lineTo(-r * 0.08, r * 0.38); ctx.lineTo(r * 0.45, -r * 0.25); ctx.stroke(); ctx.restore();
  ctx.restore();
}
// falling gold snow / dust (deterministic)
function goldSnow(ctx, t, a, n = 40, seed = 3, area = [0, 0, W, H]) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const [ax, ay, aw, ah] = area;
  for (let i = 0; i < n; i++) {
    const sp = 60 + 90 * hash(seed + i * 7), sz = 2 + 5 * hash(seed + i * 13);
    const y = ay + ((hash(seed + i * 3) * ah + t * sp) % ah);
    const x = ax + hash(seed + i * 5) * aw + Math.sin(t * 0.9 + i) * 24;
    glowDot(ctx, x, y, sz * 3.2, a * (0.35 + 0.5 * hash(i + seed * 2)));
  }
  ctx.restore();
}
