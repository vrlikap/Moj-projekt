(() => {
"use strict";
// ===== head: constants, palette, easing, text helpers (Dog Imperium black & gold) =====
const W = 1080, H = 1920, FPS = 30;
const LEAD = 0.09;          // words appear this much BEFORE they are spoken. Never later.
const GOLD_GRADE = 0;       // photos stay in natural colours: no grade, no darkening
const TAIL = 4.2;           // logo outro after the voice
// palette (logo colours)
const C = {
  goldHi: '#FFF4CC', gold: '#F1C75B', goldMid: '#D9A23F', bronze: '#8E5B1F', goldDeep: '#5E3A10',
  cream: '#F8F0DE', ink: '#0F0B06', ink2: '#1B140B', inkA: 'rgba(15,11,6,0.80)',
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eOut = t => 1 - Math.pow(1 - t, 3);
const eIn = t => t * t * t;
const eIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
const eBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const smooth = t => t * t * (3 - 2 * t);
const TAU = Math.PI * 2;
// deterministic noise / random (renders must be identical in preview & export)
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), smooth(f)); }

const FONT = 'Montserrat, "Arial Black", Arial, sans-serif';
const SERIF = 'Cinzel, "Times New Roman", serif';

// metallic gold gradient for a box: light gold -> gold -> bronze
function goldGrad(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, C.goldHi); g.addColorStop(0.38, C.gold); g.addColorStop(0.62, C.goldMid);
  g.addColorStop(0.86, C.bronze); g.addColorStop(1, '#B07A2C');
  return g;
}
// goldFill: draws text in metallic gold with a travelling sheen
function goldFill(ctx, text, x, y, size, t, sheenPhase = 0) {
  ctx.fillStyle = goldGrad(ctx, 0, y - size * 0.82, 0, y + size * 0.12);
  ctx.fillText(text, x, y);
  const w = ctx.measureText(text).width;
  const p = ((t * 0.55 + sheenPhase) % 1.6) - 0.3;           // sheen position 0..1 across word
  const sx = x - w / 2 + p * w * 1.4;
  const g = ctx.createLinearGradient(sx - size, y - size, sx + size, y);
  g.addColorStop(0, 'rgba(255,250,230,0)'); g.addColorStop(0.5, 'rgba(255,252,236,0.75)'); g.addColorStop(1, 'rgba(255,250,230,0)');
  ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = g; ctx.fillText(text, x, y); ctx.restore();
}
function goldStroke(ctx, x0, y0, x1, y1) { return goldGrad(ctx, x0, y0, x1, y1); }
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// warm-black card with gold edge (+ corner ticks)
function card(ctx, x, y, w, h, a = 1, r = 28) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 10;
  rr(ctx, x, y, w, h, r);
  const bg = ctx.createLinearGradient(0, y, 0, y + h);
  bg.addColorStop(0, 'rgba(30,22,12,0.86)'); bg.addColorStop(1, 'rgba(12,9,5,0.86)');
  ctx.fillStyle = bg; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3; ctx.strokeStyle = goldGrad(ctx, x, y, x + w, y + h); ctx.stroke();
  rr(ctx, x + 9, y + 9, w - 18, h - 18, Math.max(4, r - 9));
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(241,199,91,0.28)'; ctx.stroke();
  ctx.restore();
}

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

// ===== beats: GENERATED by tools/refine.py from audio/words.json (forced alignment) =====
const VO_DUR = 27.783;
const GRP = [{"s": 0.0, "e": 1.7, "words": [{"t": "IF", "k": 0, "br": false, "s": 0.0, "e": 0.11, "i": 0}, {"t": "YOUR", "k": 0, "br": false, "s": 0.11, "e": 0.3, "i": 1}, {"t": "DOG", "k": 0, "br": false, "s": 0.3, "e": 0.52, "i": 2}, {"t": "SNIFFS", "k": 1, "br": true, "s": 0.52, "e": 0.94, "i": 3}, {"t": "THIS", "k": 0, "br": false, "s": 0.94, "e": 1.11, "i": 4}, {"t": "CATERPILLAR,", "k": 1, "br": true, "s": 1.11, "e": 1.7, "i": 5}]}, {"s": 1.77, "e": 2.87, "words": [{"t": "IT", "k": 0, "br": false, "s": 1.77, "e": 1.88, "i": 6}, {"t": "CAN", "k": 0, "br": false, "s": 1.88, "e": 2.1, "i": 7}, {"t": "LOSE", "k": 3, "br": false, "s": 2.1, "e": 2.36, "i": 8}, {"t": "PART", "k": 0, "br": true, "s": 2.36, "e": 2.52, "i": 9}, {"t": "OF", "k": 0, "br": false, "s": 2.52, "e": 2.65, "i": 10}, {"t": "ITS", "k": 0, "br": false, "s": 2.65, "e": 2.77, "i": 11}, {"t": "TONGUE.", "k": 3, "br": true, "s": 2.77, "e": 2.87, "i": 12}]}, {"s": 3.23, "e": 4.52, "words": [{"t": "AND", "k": 0, "br": false, "s": 3.23, "e": 3.25, "i": 13}, {"t": "IT", "k": 0, "br": false, "s": 3.25, "e": 3.42, "i": 14}, {"t": "DOESN'T", "k": 3, "br": false, "s": 3.42, "e": 3.69, "i": 15}, {"t": "EVEN", "k": 0, "br": true, "s": 3.69, "e": 3.76, "i": 16}, {"t": "HAVE", "k": 0, "br": false, "s": 3.76, "e": 3.93, "i": 17}, {"t": "TO", "k": 0, "br": false, "s": 3.93, "e": 4.07, "i": 18}, {"t": "BITE", "k": 1, "br": true, "s": 4.07, "e": 4.27, "i": 19}, {"t": "IT.", "k": 0, "br": false, "s": 4.27, "e": 4.52, "i": 20}]}, {"s": 4.6, "e": 5.5, "words": [{"t": "IN", "k": 0, "br": false, "s": 4.6, "e": 4.73, "i": 21}, {"t": "SOUTHERN", "k": 1, "br": true, "s": 4.73, "e": 5.05, "i": 22}, {"t": "EUROPE,", "k": 1, "br": true, "s": 5.05, "e": 5.5, "i": 23}]}, {"s": 5.53, "e": 7.08, "words": [{"t": "PINE", "k": 0, "br": false, "s": 5.53, "e": 5.86, "i": 24}, {"t": "PROCESSIONARY", "k": 1, "br": true, "s": 5.86, "e": 6.47, "i": 25}, {"t": "CATERPILLARS", "k": 1, "br": true, "s": 6.47, "e": 7.08, "i": 26}]}, {"s": 7.08, "e": 8.29, "words": [{"t": "NEST", "k": 0, "br": false, "s": 7.08, "e": 7.41, "i": 27}, {"t": "IN", "k": 0, "br": false, "s": 7.41, "e": 7.58, "i": 28}, {"t": "PINE", "k": 1, "br": true, "s": 7.58, "e": 7.86, "i": 29}, {"t": "TREES.", "k": 1, "br": false, "s": 7.86, "e": 8.29, "i": 30}]}, {"s": 8.41, "e": 9.63, "words": [{"t": "FROM", "k": 0, "br": false, "s": 8.41, "e": 8.57, "i": 31}, {"t": "LATE", "k": 1, "br": false, "s": 8.57, "e": 8.81, "i": 32}, {"t": "WINTER", "k": 1, "br": false, "s": 8.81, "e": 9.05, "i": 33}, {"t": "TO", "k": 0, "br": true, "s": 9.05, "e": 9.13, "i": 34}, {"t": "SPRING,", "k": 1, "br": false, "s": 9.13, "e": 9.63, "i": 35}]}, {"s": 9.68, "e": 12.02, "words": [{"t": "THEY", "k": 0, "br": false, "s": 9.68, "e": 9.85, "i": 36}, {"t": "CRAWL", "k": 1, "br": false, "s": 9.85, "e": 10.29, "i": 37}, {"t": "ACROSS", "k": 0, "br": false, "s": 10.29, "e": 10.65, "i": 38}, {"t": "THE", "k": 0, "br": true, "s": 10.65, "e": 10.7, "i": 39}, {"t": "GROUND", "k": 0, "br": false, "s": 10.7, "e": 11.0, "i": 40}, {"t": "IN", "k": 0, "br": false, "s": 11.0, "e": 11.11, "i": 41}, {"t": "LONG", "k": 1, "br": true, "s": 11.11, "e": 11.5, "i": 42}, {"t": "LINES.", "k": 1, "br": false, "s": 11.5, "e": 12.02, "i": 43}]}, {"s": 12.11, "e": 13.61, "words": [{"t": "THEIR", "k": 0, "br": false, "s": 12.11, "e": 12.39, "i": 44}, {"t": "HAIRS", "k": 1, "br": false, "s": 12.39, "e": 12.72, "i": 45}, {"t": "CARRY", "k": 0, "br": true, "s": 12.72, "e": 12.99, "i": 46}, {"t": "A", "k": 0, "br": false, "s": 12.99, "e": 13.04, "i": 47}, {"t": "TOXIN.", "k": 3, "br": false, "s": 13.04, "e": 13.61, "i": 48}]}, {"s": 13.68, "e": 15.14, "words": [{"t": "ONE", "k": 0, "br": false, "s": 13.68, "e": 13.9, "i": 49}, {"t": "SNIFF,", "k": 1, "br": false, "s": 13.9, "e": 14.46, "i": 50}, {"t": "ONE", "k": 0, "br": true, "s": 14.49, "e": 14.82, "i": 51}, {"t": "LICK,", "k": 1, "br": false, "s": 14.82, "e": 15.14, "i": 52}]}, {"s": 15.24, "e": 17.36, "words": [{"t": "AND", "k": 0, "br": false, "s": 15.24, "e": 15.46, "i": 53}, {"t": "THE", "k": 0, "br": false, "s": 15.46, "e": 15.58, "i": 54}, {"t": "TONGUE", "k": 1, "br": false, "s": 15.58, "e": 15.74, "i": 55}, {"t": "CAN", "k": 0, "br": true, "s": 15.74, "e": 15.9, "i": 56}, {"t": "SWELL", "k": 3, "br": false, "s": 15.9, "e": 16.41, "i": 57}, {"t": "AND", "k": 0, "br": false, "s": 16.41, "e": 16.52, "i": 58}, {"t": "START", "k": 0, "br": true, "s": 16.52, "e": 16.76, "i": 59}, {"t": "TO", "k": 0, "br": false, "s": 16.76, "e": 16.91, "i": 60}, {"t": "DIE.", "k": 3, "br": false, "s": 16.91, "e": 17.36, "i": 61}]}, {"s": 17.41, "e": 19.34, "words": [{"t": "NEAR", "k": 0, "br": false, "s": 17.41, "e": 17.62, "i": 62}, {"t": "PINES,", "k": 1, "br": false, "s": 17.62, "e": 18.18, "i": 63}, {"t": "KEEP", "k": 0, "br": true, "s": 18.23, "e": 18.55, "i": 64}, {"t": "YOUR", "k": 0, "br": false, "s": 18.55, "e": 18.76, "i": 65}, {"t": "DOG", "k": 0, "br": false, "s": 18.76, "e": 18.93, "i": 66}, {"t": "ON", "k": 0, "br": true, "s": 18.93, "e": 18.99, "i": 67}, {"t": "A", "k": 0, "br": false, "s": 18.99, "e": 19.11, "i": 68}, {"t": "LEAD.", "k": 4, "br": false, "s": 19.11, "e": 19.34, "i": 69}]}, {"s": 19.42, "e": 20.38, "words": [{"t": "IF", "k": 0, "br": false, "s": 19.42, "e": 19.59, "i": 70}, {"t": "IT", "k": 0, "br": false, "s": 19.59, "e": 19.62, "i": 71}, {"t": "TOUCHES", "k": 1, "br": false, "s": 19.62, "e": 19.98, "i": 72}, {"t": "ONE,", "k": 0, "br": true, "s": 19.98, "e": 20.38, "i": 73}]}, {"s": 20.42, "e": 21.78, "words": [{"t": "RINSE", "k": 4, "br": false, "s": 20.42, "e": 20.59, "i": 74}, {"t": "ITS", "k": 0, "br": false, "s": 20.59, "e": 20.8, "i": 75}, {"t": "MOUTH", "k": 0, "br": false, "s": 20.8, "e": 21.07, "i": 76}, {"t": "WITH", "k": 0, "br": true, "s": 21.07, "e": 21.17, "i": 77}, {"t": "COLD", "k": 1, "br": false, "s": 21.17, "e": 21.46, "i": 78}, {"t": "WATER", "k": 1, "br": false, "s": 21.46, "e": 21.78, "i": 79}]}, {"s": 21.87, "e": 22.9, "words": [{"t": "AND", "k": 0, "br": false, "s": 21.87, "e": 21.99, "i": 80}, {"t": "SEE", "k": 0, "br": false, "s": 21.99, "e": 22.25, "i": 81}, {"t": "A", "k": 0, "br": false, "s": 22.25, "e": 22.28, "i": 82}, {"t": "VET", "k": 4, "br": true, "s": 22.28, "e": 22.52, "i": 83}, {"t": "FAST.", "k": 1, "br": false, "s": 22.52, "e": 22.9, "i": 84}]}, {"s": 23.21, "e": 24.41, "words": [{"t": "HAVE", "k": 0, "br": false, "s": 23.21, "e": 23.19, "i": 85}, {"t": "YOU", "k": 0, "br": false, "s": 23.21, "e": 23.41, "i": 86}, {"t": "SEEN", "k": 0, "br": false, "s": 23.41, "e": 23.61, "i": 87}, {"t": "THESE", "k": 0, "br": true, "s": 23.61, "e": 23.77, "i": 88}, {"t": "CATERPILLARS?", "k": 1, "br": false, "s": 23.77, "e": 24.41, "i": 89}]}, {"s": 24.5, "e": 25.46, "words": [{"t": "TELL", "k": 0, "br": false, "s": 24.5, "e": 24.68, "i": 90}, {"t": "ME", "k": 0, "br": false, "s": 24.68, "e": 24.82, "i": 91}, {"t": "IN", "k": 0, "br": false, "s": 24.82, "e": 24.92, "i": 92}, {"t": "THE", "k": 0, "br": false, "s": 24.92, "e": 24.99, "i": 93}, {"t": "COMMENTS.", "k": 1, "br": true, "s": 24.99, "e": 25.46, "i": 94}]}, {"s": 25.57, "e": 27.66, "words": [{"t": "AND", "k": 0, "br": false, "s": 25.57, "e": 25.67, "i": 95}, {"t": "FOLLOW", "k": 1, "br": false, "s": 25.67, "e": 25.88, "i": 96}, {"t": "FOR", "k": 0, "br": false, "s": 25.88, "e": 26.04, "i": 97}, {"t": "MORE", "k": 0, "br": true, "s": 26.04, "e": 26.29, "i": 98}, {"t": "TIPS", "k": 0, "br": false, "s": 26.29, "e": 26.62, "i": 99}, {"t": "THAT", "k": 0, "br": false, "s": 26.62, "e": 26.7, "i": 100}, {"t": "KEEP", "k": 0, "br": true, "s": 26.7, "e": 26.87, "i": 101}, {"t": "YOUR", "k": 0, "br": false, "s": 26.87, "e": 27.16, "i": 102}, {"t": "DOG", "k": 0, "br": false, "s": 27.16, "e": 27.23, "i": 103}, {"t": "SAFE.", "k": 4, "br": false, "s": 27.23, "e": 27.66, "i": 104}]}];

// ===== scenes: Dog Imperium video: pine processionary caterpillar (serijal 1; cane corso, Italy) – timeline, camera, captions, per-sentence animations =====
const T_END = Math.round((VO_DUR + TAIL) * FPS) / FPS;
const LOGO_T = 27.69;                               // last word "safe." ends 27.66 (voice 27.78)
const TR = 0.10;                                    // cut transition (<= 4 frames)
let IMG = {};                                       // filled by main.js (all loaded images by key)
const rv = s => s - LEAD;                           // reveal time of a spoken word (never late)
function ws(g, txt) { const w = GRP[g].words.find(w => w.t.replace(/[.,:;?!]/g, '') === txt); if (!w) throw new Error('no word ' + g + ' ' + txt); return w.s; }
const cutAt = g => rv(GRP[g].s) - 0.06;
function gold(y0, y1) { const g = ctx2().createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#FFEB9C'); g.addColorStop(0.35, '#FAC83A'); g.addColorStop(0.62, '#E3A21A'); g.addColorStop(0.86, '#A8680F'); g.addColorStop(1, '#C98A1E'); return g; }
let _ctx = null; const ctx2 = () => _ctx;
const INK = '#0B0805';

// ---- scenes ----  cam: s = zoom from->to, p = pivot (image point that stays put while zooming); neighbours move differently (no jump cuts)
const SC = [
  { key: 'hook',  img: 'hook',  g: 0,  cam: { s: [1.00, 1.06], p: [.50, .78] }, capY: 200, capSize: 66 },   // text over the pines above the dog's back
  { key: 'lick',  img: 'lick',  g: 2,  cam: { s: [1.06, 1.00], p: [.40, .60] }, capY: 200, capSize: 58 },   // catch; head top ~460
  { key: 'pisa',  img: 'pisa',  g: 3,  cam: { s: [1.00, 1.04], p: [.50, .30] }, capY: 1165, capX: 245, maxW: 430, capSize: 52, minSize: 44 },   // text on the grass left of the dog: the tower fills the middle and must stay clear
  { key: 'nest',  img: 'nest',  g: 4,  cam: { s: [1.06, 1.00], p: [.62, .25] }, capY: 640, capSize: 62 },   // text between the nest (~y 440) and the dog's head (~y 1130)
  { key: 'line',  img: 'line',  g: 6,  cam: { s: [1.00, 1.06], p: [.35, .70] }, capY: 200, capSize: 62 },
  { key: 'macro', img: 'macro', g: 8,  cam: { s: [1.05, 1.00], p: [.45, .75] }, capY: 200, capSize: 60 },   // eyes ~y 460
  { key: 'mouth', img: 'mouth', g: 10, cam: { s: [1.00, 1.06], p: [.55, .40] }, capY: 200, capSize: 56 },   // man's head top ~520
  { key: 'lead',  img: 'lead',  g: 11, cam: { s: [1.00, 1.06], p: [.50, .28] }, capY: 200, capSize: 54 },   // Colosseum top ~490: text stays above it
  { key: 'rinse', img: 'rinse', g: 12, cam: { s: [1.06, 1.00], p: [.50, .45] }, capY: 200, capSize: 60 },
  { key: 'vet',   img: 'vet',   g: 14, cam: { s: [1.00, 1.05], p: [.40, .35] }, capY: 800, capX: 330, maxW: 560, capSize: 58 },   // under the dome, left of the man's head, above the vet's head
  { key: 'sea',   img: 'sea',   g: 15, cam: { s: [1.06, 1.00], p: [.50, .55] }, capY: 200, capSize: 60 },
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
const FULL = { 0: ['CATERPILLAR'], 1: ['TONGUE'] };   // + 4 green (LEAD, RINSE, VET, SAFE) = 6 full effects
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
  const MW = (sc && sc.maxW) || MAXW, MW2 = (sc && sc.maxW) ? sc.maxW + 40 : 1040, MIN = (sc && sc.minSize) || 60;
  let size = (sc && sc.capSize) || SIZE0, best = null;
  for (; size >= MIN; size -= 2) { const ls = wrap(size, 1, MW); if (!best && ls.length <= 3) best = size; if (ls.length === forced) { best = size; break; } }
  size = best || size + 2;   // no fit found: keep the smallest size tried (was NaN = broken text)
  // coloured words are 1.5x; instead of shrinking them, a line that would leave the screen wraps onto an extra line
  let big = BIG, lines = wrap(size, big, MW2);
  while (big > 1.2 && Math.max(...lines.map(l => l.w)) > MW2) { big -= 0.05; lines = wrap(size, big, MW2); }   // only when a single word is wider than the screen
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
// ===== breed-video icons (from the Doberman video) =====
// gold sound arcs on both sides of a point, expanding outward from t0 every `every` s until t1 (never full rings around anything)
function soundArcs(ctx, x, y, t0, t1, t, a = 1, r0 = 50, grow = 120, every = 0.42) {
  if (t < t0 || a <= 0) return;
  for (let k = 0; t0 + k * every < Math.min(t, t1); k++) { const u = (t - t0 - k * every) / 0.75; if (u < 0 || u > 1) continue;
    const r = r0 + grow * eOut(u), al = a * Math.sin(u * Math.PI);
    for (const sd of [-1, 1]) strokeGold(ctx, () => { ctx.beginPath(); ctx.arc(x, y, r, sd > 0 ? -0.55 : Math.PI - 0.55, sd > 0 ? 0.55 : Math.PI + 0.55); }, 7, y - r, y + r, al); }
}
// stack of three gold coins (taxes)
function coinsIcon(ctx, s) {
  for (let i = 0; i < 3; i++) { const y = (0.42 - i * 0.3) * s, x = (i === 1 ? 0.06 : -0.04) * s;
    fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(x, y + 0.16 * s, 0.62 * s, 0.2 * s, 0, 0, Math.PI); ctx.lineTo(x - 0.62 * s, y); ctx.ellipse(x, y, 0.62 * s, 0.2 * s, 0, Math.PI, TAU); ctx.closePath(); }, s, 0.08);
    fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(x, y, 0.62 * s, 0.2 * s, 0, 0, TAU); }, s, 0.08);
    ctx.beginPath(); ctx.ellipse(x, y, 0.42 * s, 0.12 * s, 0, 0, TAU); ctx.lineWidth = Math.max(2, s * 0.04); ctx.strokeStyle = 'rgba(11,8,5,0.55)'; ctx.stroke(); }
}
// gold crescent moon with one small star (nights)
function moonIcon(ctx, s) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.arc(0.08 * s, 0, 0.74 * s, -Math.PI / 2, Math.PI / 2, true); ctx.bezierCurveTo(-0.36 * s, 0.5 * s, -0.36 * s, -0.5 * s, 0.08 * s, -0.74 * s); ctx.closePath(); }, s, 0.09);
  fillIcon(ctx, () => starPath(ctx, 0.42 * s, -0.28 * s, 0.22 * s), s, 0.07);
}
function starPath(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(an) * rr2, y + Math.sin(an) * rr2); } ctx.closePath(); }
// gold medal on a ribbon with a black star (World War Two)
function medalIcon(ctx, s) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-0.42 * s, -0.95 * s); ctx.lineTo(-0.1 * s, -0.95 * s); ctx.lineTo(0.12 * s, -0.2 * s); ctx.lineTo(-0.16 * s, -0.2 * s); ctx.closePath(); }, s, 0.08);
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(0.42 * s, -0.95 * s); ctx.lineTo(0.1 * s, -0.95 * s); ctx.lineTo(-0.12 * s, -0.2 * s); ctx.lineTo(0.16 * s, -0.2 * s); ctx.closePath(); }, s, 0.08);
  fillIcon(ctx, () => { ctx.beginPath(); ctx.arc(0, 0.32 * s, 0.56 * s, 0, TAU); }, s, 0.08);
  starPath(ctx, 0, 0.34 * s, 0.34 * s); ctx.fillStyle = INK; ctx.fill();
}
// gold shield (fearless)
function shieldIcon(ctx, s, ck = 0) { fillIcon(ctx, () => shieldPath(ctx, s * 0.92), s, 0.09); ctx.fillStyle = 'rgba(255,250,225,0.35)'; ctx.beginPath(); ctx.ellipse(-s * 0.4, -s * 0.3, s * 0.09, s * 0.3, 0, 0, TAU); ctx.fill();
  ck = clamp(ck); if (ck > 0) { const P = [[-s * 0.36, s * 0.02], [-s * 0.08, s * 0.32], [s * 0.42, -s * 0.3]]; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.15; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(...P[0]); if (ck < 0.4) { const k = ck / 0.4; ctx.lineTo(lerp(P[0][0], P[1][0], k), lerp(P[0][1], P[1][1], k)); } else { const k = (ck - 0.4) / 0.6; ctx.lineTo(...P[1]); ctx.lineTo(lerp(P[1][0], P[2][0], k), lerp(P[1][1], P[2][1], k)); } ctx.stroke(); } }
// gold heart (loyal)
function redFill(ctx, s) { const f = ctx.createLinearGradient(0, -s, 0, s); f.addColorStop(0, '#FF7A6E'); f.addColorStop(0.4, '#F0281E'); f.addColorStop(0.8, '#B5110E'); f.addColorStop(1, '#D21A14'); return f; }
function heartIcon(ctx, s) { const sp = shadowSprite(`rheart|${Math.round(s)}`, 2.2 * s, 2.2 * s, 26, 'rgba(255,40,30,0.55)', c => heartPath((c.translate(1.1 * s, 1.1 * s), c), s * 0.95)); ctx.drawImage(sp.c, -1.1 * s - sp.pad, -1.1 * s - sp.pad);
  heartPath(ctx, s * 0.95); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, s * 0.09); ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = redFill(ctx, s); ctx.fill();
  ctx.save(); heartPath(ctx, s * 0.95); ctx.clip(); ctx.fillStyle = 'rgba(255,235,225,0.35)'; ctx.beginPath(); ctx.ellipse(-s * 0.4, -s * 0.32, s * 0.14, s * 0.26, -0.5, 0, TAU); ctx.fill(); ctx.restore(); }
// gold shield with a black paw (feel safe)
function shieldPawIcon(ctx, s) {
  shieldIcon(ctx, s); ctx.fillStyle = INK;
  ctx.beginPath(); ctx.ellipse(0, s * 0.22, s * 0.25, s * 0.2, 0, 0, TAU); ctx.fill();
  for (const [x, y] of [[-0.3, -0.05], [-0.11, -0.27], [0.11, -0.27], [0.3, -0.05]]) { ctx.beginPath(); ctx.ellipse(x * s, y * s, 0.1 * s, 0.12 * s, x, 0, TAU); ctx.fill(); }
}
// gold whistle with a ring (training)
function whistleIcon(ctx, s) {   // side view: flat mouthpiece on the left, round barrel on the right, ring on top
  ctx.save(); ctx.rotate(-0.18); ctx.translate(0.08 * s, 0);
  strokeGold(ctx, () => { ctx.beginPath(); ctx.arc(0.42 * s, -0.58 * s, 0.15 * s, 0, TAU); }, s * 0.08, -s, s);
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-1.0 * s, -0.4 * s); ctx.lineTo(0.2 * s, -0.4 * s); ctx.arc(0.2 * s, 0.1 * s, 0.5 * s, -Math.PI / 2, Math.PI, false);
    ctx.lineTo(-0.3 * s, -0.08 * s); ctx.lineTo(-1.0 * s, -0.08 * s); ctx.closePath(); }, s, 0.08);
  ctx.fillStyle = INK; ctx.fillRect(-0.2 * s, -0.4 * s, 0.2 * s, 0.13 * s);
  ctx.beginPath(); ctx.arc(0.2 * s, 0.1 * s, 0.17 * s, 0, TAU); ctx.lineWidth = Math.max(2, s * 0.05); ctx.strokeStyle = 'rgba(11,8,5,0.6)'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,225,0.45)'; ctx.fillRect(-0.9 * s, -0.33 * s, 0.6 * s, 0.07 * s);
  ctx.restore();
}
// gold house with a black heart (family)
function homeIcon(ctx, s) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(0, -0.9 * s); ctx.lineTo(0.92 * s, -0.05 * s); ctx.lineTo(0.68 * s, -0.05 * s); ctx.lineTo(0.68 * s, 0.82 * s); ctx.lineTo(-0.68 * s, 0.82 * s); ctx.lineTo(-0.68 * s, -0.05 * s); ctx.lineTo(-0.92 * s, -0.05 * s); ctx.closePath(); }, s, 0.08);
  ctx.save(); ctx.translate(0, 0.3 * s); heartPath(ctx, 0.36 * s); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, s * 0.08); ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = redFill(ctx, 0.36 * s); ctx.fill(); ctx.restore();
}
// gold engraved tag (w x h) hanging from a point above it; text engraves letter by letter (rev 0..1); rot = swing
function goldTag(ctx, x, y, w, h, text, rev, a, rot, fs, chain = 'ring') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  if (chain === 'ring') strokeGold(ctx, () => { ctx.beginPath(); ctx.arc(0, -h / 2 - 20, 20, 0, TAU); }, 7, -h, 0);
  { const sp = shadowSprite(`tag|${w}|${h}`, w, h, 30, 'rgba(255,205,70,0.6)', c => rr(c, 0, 0, w, h, h * 0.42)); ctx.drawImage(sp.c, -w / 2 - sp.pad, -h / 2 - sp.pad); }
  rr(ctx, -w / 2, -h / 2, w, h, h * 0.42); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = gold(-h / 2, h / 2); ctx.fill();
  rr(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, h * 0.34); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(94,58,16,0.55)'; ctx.stroke();
  if (chain !== 'ring') { ctx.beginPath(); ctx.arc(-w / 2 + h * 0.24, 0, h * 0.08, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  ctx.fillStyle = 'rgba(255,250,225,0.35)'; ctx.beginPath(); ctx.ellipse(-w * 0.28, -h * 0.22, w * 0.18, h * 0.08, -0.15, 0, TAU); ctx.fill();
  const n = Math.floor(clamp(rev) * text.length + 1e-6);
  if (n > 0) { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${fs}px ${SERIF}`; try { ctx.letterSpacing = '3px'; } catch (e) { }
    const full = ctx.measureText(text).width, part = text.slice(0, n), x0 = -full / 2;
    ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,245,210,0.55)'; ctx.fillText(part, x0 + 1.5, 3.5); ctx.fillStyle = INK; ctx.fillText(part, x0, 2); }
  ctx.restore();
}
// ===== Australian Cattle Dog video (Pasmine Imperija; Australia): icons =====
// gold wild-dog silhouette (side view, facing right: pointed ears, long muzzle, bushy tail) -> used for the DINGO
const WOLF_SIL = [[-0.86, 0.2], [-0.72, -0.04], [-0.58, -0.16], [-0.4, -0.2], [0.2, -0.24], [0.36, -0.36], [0.42, -0.62], [0.5, -0.74], [0.55, -0.52], [0.62, -0.48], [0.86, -0.36], [0.9, -0.28], [0.68, -0.18], [0.52, -0.08], [0.47, 0.12],
  [0.46, 0.64], [0.35, 0.64], [0.33, 0.24], [-0.3, 0.22], [-0.34, 0.64], [-0.46, 0.64], [-0.5, 0.24], [-0.56, 0.1], [-0.68, 0.16], [-0.8, 0.32]];
function wolfPath(ctx, s) { ctx.beginPath(); WOLF_SIL.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * s, y * s)); ctx.closePath(); }
function dingoIcon(ctx, s) { fillIcon(ctx, () => wolfPath(ctx, s), s, 0.08); }
// gold cow head, front view: horns, ears, face, black eyes and nostrils (cattle)
function cowIcon(ctx, s) {
  for (const d of [-1, 1]) {
    fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(d * 0.28 * s, -0.4 * s); ctx.quadraticCurveTo(d * 0.78 * s, -0.42 * s, d * 0.86 * s, -0.92 * s); ctx.quadraticCurveTo(d * 0.6 * s, -0.62 * s, d * 0.26 * s, -0.6 * s); ctx.closePath(); }, s, 0.08);
    fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(d * 0.64 * s, -0.24 * s, 0.24 * s, 0.11 * s, d * 0.35, 0, TAU); }, s, 0.08);
  }
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-0.42 * s, -0.5 * s); ctx.lineTo(0.42 * s, -0.5 * s); ctx.lineTo(0.32 * s, 0.4 * s); ctx.quadraticCurveTo(0, 0.86 * s, -0.32 * s, 0.4 * s); ctx.closePath(); }, s, 0.08);
  ctx.fillStyle = INK; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 0.19 * s, -0.12 * s, 0.07 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(d * 0.12 * s, 0.46 * s, 0.06 * s, 0.08 * s, 0, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, 0.44 * s, 0.27 * s, 0.17 * s, 0, 0, TAU); ctx.lineWidth = Math.max(2, s * 0.05); ctx.strokeStyle = 'rgba(11,8,5,0.6)'; ctx.stroke();
}
// gold loudspeaker with two sound arcs; a gold slash draws itself across it (sl 0..1) = silence
function speakerIcon(ctx, s, sl = 0) {
  ctx.save(); ctx.translate(-0.18 * s, 0);
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-0.62 * s, -0.24 * s); ctx.lineTo(-0.28 * s, -0.24 * s); ctx.lineTo(0.12 * s, -0.62 * s); ctx.lineTo(0.12 * s, 0.62 * s); ctx.lineTo(-0.28 * s, 0.24 * s); ctx.lineTo(-0.62 * s, 0.24 * s); ctx.closePath(); }, s, 0.08);
  for (const r of [0.38, 0.66]) strokeGold(ctx, () => { ctx.beginPath(); ctx.arc(0.12 * s, 0, r * s, -0.7, 0.7); }, s * 0.1, -s, s, 1 - 0.6 * clamp(sl));
  ctx.restore();
  slash(ctx, 0, 0, s * 1.25, sl, 1);
}
// gold sun with rays that turn slowly (heat)
function sunIcon(ctx, s, t) {
  ctx.save(); ctx.rotate(t * 0.5);
  fillIcon(ctx, () => { ctx.beginPath(); for (let i = 0; i < 12; i++) { const a0 = i / 12 * TAU, a1 = a0 + TAU / 24; ctx.moveTo(Math.cos(a0 - 0.1) * 0.56 * s, Math.sin(a0 - 0.1) * 0.56 * s); ctx.lineTo(Math.cos(a0) * 0.98 * s, Math.sin(a0) * 0.98 * s); ctx.lineTo(Math.cos(a0 + 0.1) * 0.56 * s, Math.sin(a0 + 0.1) * 0.56 * s); ctx.closePath(); void a1; } }, s, 0.06);
  ctx.restore();
  fillIcon(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, 0.5 * s, 0, TAU); }, s, 0.08);
  ctx.fillStyle = 'rgba(255,250,225,0.4)'; ctx.beginPath(); ctx.ellipse(-0.18 * s, -0.18 * s, 0.1 * s, 0.2 * s, -0.6, 0, TAU); ctx.fill();
}
// gold plus sign (crossed: collie + dingo)
function plusIcon(ctx, s) { fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-0.18 * s, -0.7 * s); ctx.lineTo(0.18 * s, -0.7 * s); ctx.lineTo(0.18 * s, -0.18 * s); ctx.lineTo(0.7 * s, -0.18 * s); ctx.lineTo(0.7 * s, 0.18 * s); ctx.lineTo(0.18 * s, 0.18 * s); ctx.lineTo(0.18 * s, 0.7 * s); ctx.lineTo(-0.18 * s, 0.7 * s); ctx.lineTo(-0.18 * s, 0.18 * s); ctx.lineTo(-0.7 * s, 0.18 * s); ctx.lineTo(-0.7 * s, -0.18 * s); ctx.lineTo(-0.18 * s, -0.18 * s); ctx.closePath(); }, s, 0.09); }
// Australia outline (lon/lat, simplified, with Tasmania; no state marked), fitted to height ~2s
const AU_LL = [[113.5, -22], [114, -26], [115, -34], [118, -35], [123, -34], [126, -32.3], [131, -31.5], [135, -34.8], [137.5, -33], [138, -35.5], [140, -38], [144, -38.3], [146.5, -39], [150, -37.5], [151, -34], [153, -31], [153.5, -28], [153, -25], [150.5, -22.5], [149, -20.5], [146, -18], [145.5, -15], [143.5, -14], [142.5, -10.7], [141.5, -13], [141.5, -17], [140, -17.7], [137.5, -16], [136, -15], [136.8, -12.2], [133, -11.2], [131, -12], [129.5, -14.8], [127, -14], [125, -15], [123, -16.5], [122, -18], [119, -20], [116, -21], [114, -21.8]];
const TAS_LL = [[144.6, -40.7], [148.3, -40.9], [148, -43.2], [146, -43.6], [145.2, -42]];
const AU_PROJ = (() => { const pr = ([lo, la]) => [lo * 0.9, -la]; const all = [...AU_LL, ...TAS_LL].map(pr), xs = all.map(q => q[0]), ys = all.map(q => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, k = 2 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const f = L => L.map(q => { const [x, y] = pr(q); return [(x - cx) * k, (y - cy) * k]; }); return [f(AU_LL), f(TAS_LL)]; })();
function ausPath(ctx, s) { ctx.beginPath(); for (const L of AU_PROJ) { L.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * s, y * s)); ctx.closePath(); } }
function ausBadge(ctx, x, y, r, appear, p, fill, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, x, y, r, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k); const s = r * 0.66;
  if (fill > 0) { ctx.save(); ctx.globalAlpha *= eOut(clamp(fill)); ctx.shadowColor = 'rgba(255,205,70,0.8)'; ctx.shadowBlur = 24; ausPath(ctx, s); ctx.fillStyle = gold(-s, s); ctx.fill(); ctx.restore(); }
  ctx.save(); ausPath(ctx, s); ctx.setLineDash([s * 9 * clamp(p), s * 9]); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = gold(-s, s); ctx.stroke(); ctx.restore();
  ctx.restore();
}
// one medallion whose icon changes: icons = [[fromTime, drawFn(ctx, s)], ...]; each new icon pops in (scale back-out) while the old one fades
function swapBadge(ctx, t, X, Y, R, appear, icons, a) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0) return; ringBadge(ctx, X, Y, R, a, k);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(X, Y + R * 0.04); ctx.scale(k, k);
  icons.forEach(([t0, draw], i) => { if (t < t0 - 0.12) return; const nx = icons[i + 1]; const out = nx ? seg(t, nx[0] - 0.12, nx[0] + 0.05) : 0; if (out >= 1) return;
    const inn = i === 0 ? 1 : clamp((t - t0 + 0.12) / 0.25), g = i === 0 ? 1 : eBack(inn);
    ctx.save(); ctx.globalAlpha *= eOut(inn) * (1 - out); ctx.scale(g, g); draw(ctx, R * 0.62); ctx.restore(); });
  ctx.restore();
}
// small warm light with sparks on an image point (e.g. a cow's heel), flaring at each time in fl[]
function spotLight(ctx, sc, t, ix, iy, fl, a = 1, R = 90, rings = true) {   // rings=false: only glow + sparks (when the point is right next to a dog's head)
  const [x, y] = camPoint(sc, t, ...px(ix, iy)); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const f of fl) if (t > f && t < f + 1.2) { const u = clamp((t - f) / 0.25); glowDot(ctx, x, y, R * eOut(u), 0.55 * Math.exp(-(t - f) * 2.2) * a); }
  ctx.restore(); fl.forEach((f, i) => { if (t > f && t < f + 0.8) { if (rings) popRings(ctx, x, y, f, t, R * 0.5, 0.65 * a, 70); sparks(ctx, x, y, f, t, 9, 5 + i * 4, rings ? 120 : 80, 0.6); } });
  return [x, y];
}
const countN = (t, t0, t1, n0, n1) => Math.round(lerp(n0, n1, eIO(clamp((t - t0) / Math.max(0.1, t1 - t0)))));

// ===== caterpillar-video helpers =====
// gold molar tooth (bite); a gold slash draws across it (sl 0..1) = no bite needed
function toothIcon(ctx, s, sl = 0) {
  fillIcon(ctx, () => { ctx.beginPath(); ctx.moveTo(-0.62 * s, -0.35 * s);
    ctx.bezierCurveTo(-0.66 * s, -0.85 * s, -0.2 * s, -0.86 * s, 0, -0.68 * s); ctx.bezierCurveTo(0.2 * s, -0.86 * s, 0.66 * s, -0.85 * s, 0.62 * s, -0.35 * s);
    ctx.bezierCurveTo(0.6 * s, 0, 0.45 * s, 0.2 * s, 0.4 * s, 0.5 * s); ctx.quadraticCurveTo(0.34 * s, 0.86 * s, 0.2 * s, 0.84 * s); ctx.quadraticCurveTo(0.1 * s, 0.8 * s, 0.06 * s, 0.3 * s);
    ctx.quadraticCurveTo(0, 0.18 * s, -0.06 * s, 0.3 * s); ctx.quadraticCurveTo(-0.1 * s, 0.8 * s, -0.2 * s, 0.84 * s); ctx.quadraticCurveTo(-0.34 * s, 0.86 * s, -0.4 * s, 0.5 * s);
    ctx.bezierCurveTo(-0.45 * s, 0.2 * s, -0.6 * s, 0, -0.62 * s, -0.35 * s); ctx.closePath(); }, s, 0.09);
  ctx.fillStyle = 'rgba(255,250,225,0.45)'; ctx.beginPath(); ctx.ellipse(-0.32 * s, -0.42 * s, 0.08 * s, 0.18 * s, -0.4, 0, TAU); ctx.fill();
  slash(ctx, 0, 0, s * 1.25, sl, 1);
}
// gold tongue hanging from a lip line (like the tongue emoji); sw 0..1 = swells, dead 0..1 = turns black (dying tissue) inside its gold edge
function tongueIcon(ctx, s, sw = 0, dead = 0) {
  const e = eOut(clamp(sw));
  strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(-0.85 * s, -0.62 * s); ctx.quadraticCurveTo(0, -0.28 * s, 0.85 * s, -0.62 * s); }, s * 0.12, -s, 0);   // lips
  ctx.save(); ctx.translate(0, -0.46 * s); ctx.scale(1 + 0.28 * e, 1 + 0.22 * e);
  const path = () => { ctx.beginPath(); ctx.moveTo(-0.46 * s, 0); ctx.quadraticCurveTo(0, 0.12 * s, 0.46 * s, 0); ctx.bezierCurveTo(0.6 * s, 0.4 * s, 0.62 * s, 0.85 * s, 0.32 * s, 1.08 * s);
    ctx.bezierCurveTo(0.12 * s, 1.22 * s, -0.12 * s, 1.22 * s, -0.32 * s, 1.08 * s); ctx.bezierCurveTo(-0.62 * s, 0.85 * s, -0.6 * s, 0.4 * s, -0.46 * s, 0); ctx.closePath(); };
  fillIcon(ctx, path, s, 0.1);
  if (dead > 0) { ctx.save(); path(); ctx.clip(); ctx.fillStyle = `rgba(11,8,5,${0.88 * eOut(clamp(dead))})`; ctx.beginPath(); ctx.arc(0, 1.1 * s, s * 1.3 * eOut(clamp(dead)), 0, TAU); ctx.fill(); ctx.restore();
    path(); ctx.lineWidth = s * 0.07; ctx.strokeStyle = gold(0, s); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = s * 0.08; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0.22 * s); ctx.lineTo(0, 0.72 * s); ctx.stroke();
  if (dead < 1) { ctx.fillStyle = `rgba(255,250,225,${0.4 * (1 - clamp(dead))})`; ctx.beginPath(); ctx.ellipse(-0.3 * s, 0.45 * s, 0.07 * s, 0.2 * s, 0.1, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// gold snowflake (winter)
function snowIcon(ctx, s) {
  for (let i = 0; i < 3; i++) { const q = i * Math.PI / 3;
    strokeGold(ctx, () => { ctx.beginPath(); const c = Math.cos(q), d = Math.sin(q); ctx.moveTo(-c * 0.9 * s, -d * 0.9 * s); ctx.lineTo(c * 0.9 * s, d * 0.9 * s);
      for (const sg of [-1, 1]) for (const r of [0.55]) { const bx = sg * c * r * s, by = sg * d * r * s; for (const w of [-1, 1]) { const qq = q + w * 0.7 + (sg < 0 ? Math.PI : 0); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(qq) * 0.3 * s, by + Math.sin(qq) * 0.3 * s); } } }, s * 0.13, -s, s); }
}
// gold five-petal flower (spring)
function flowerIcon(ctx, s) {
  for (let i = 0; i < 5; i++) { const q = -Math.PI / 2 + i * TAU / 5; fillIcon(ctx, () => { ctx.beginPath(); ctx.ellipse(Math.cos(q) * 0.5 * s, Math.sin(q) * 0.5 * s, 0.34 * s, 0.24 * s, q, 0, TAU); }, s, 0.08); }
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 0.26 * s, 0, TAU); ctx.fill();
  fillIcon(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, 0.19 * s, 0, TAU); }, s * 0.6, 0.08);
}
// black-gold lens: a magnified piece of the scene image (around image pixel sx, sy) in a gold ring
function lens(ctx, x, y, r, im, sx, sy, zoom, appear, a = 1) {
  const k = eBack(clamp(appear)); if (k <= 0 || a <= 0 || !im) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = 'rgba(12,9,5,0.95)'; ctx.fill(); ctx.restore();
  const sr = r / zoom, fx = im.width / W, fy = im.height / H;
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 4, 0, TAU); ctx.clip(); ctx.drawImage(im, (sx - sr) * fx, (sy - sr) * fy, 2 * sr * fx, 2 * sr * fy, -r, -r, 2 * r, 2 * r);
  const gl = ctx.createRadialGradient(-r * 0.4, -r * 0.45, 0, -r * 0.4, -r * 0.45, r * 0.9); gl.addColorStop(0, 'rgba(255,250,225,0.22)'); gl.addColorStop(1, 'rgba(255,250,225,0)'); ctx.fillStyle = gl; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = gold(-r, r); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r - 12, 0, TAU); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(250,200,58,0.45)'; ctx.stroke();
  ctx.restore();
}
// closed outline around a line of points (the caterpillar procession), half width w, as normalised image points for gildObj
function bandPts(C, w) {
  const L = [], R = [];
  C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n * w, ny = dx / n * w;
    L.push([p[0] + nx, p[1] + ny]); R.push([p[0] - nx, p[1] - ny]); });
  const e0 = C[0], e1 = C[C.length - 1], d0 = [C[0][0] - C[1][0], C[0][1] - C[1][1]], d1 = [e1[0] - C[C.length - 2][0], e1[1] - C[C.length - 2][1]], n0 = Math.hypot(...d0), n1 = Math.hypot(...d1);
  return [...L, [e1[0] + d1[0] / n1 * w, e1[1] + d1[1] / n1 * w], ...R.reverse(), [e0[0] + d0[0] / n0 * w, e0[1] + d0[1] / n0 * w]].map(([x, y]) => px(x, y));
}
const LINE_C = [[100, 1305], [130, 1350], [180, 1365], [215, 1380], [240, 1420], [270, 1460], [320, 1480], [380, 1495], [440, 1515], [500, 1535], [545, 1560], [590, 1600], [630, 1655], [680, 1680], [740, 1705], [790, 1745]];   // caterpillar line in media/out/line.jpg
const LINE_N = bandPts(LINE_C, 17);

// ---- hook: a round gold crosshair wanders over the ground from frame 0 and locks onto the caterpillar procession on "CATERPILLAR" (blinks 3x);
// it flares again on "TONGUE"
FX.hook = (ctx, t, sc) => {
  const cT = rv(ws(0, 'CATERPILLAR')), tT = rv(ws(1, 'TONGUE'));
  const [x, y] = lockAt(ctx, t, sc, ...px(550, 1505), cT, 92, [840, 1330], 1, -0.2);
  pop(ctx, x, y, 92, cT + 0.05, t, 1, 5); pop(ctx, x, y, 92, tT + 0.05, t, scFo(sc, t), 7);
};
// ---- lick (catch): a medallion (left, over the pines beside the dog's ear) with a gold tooth; a slash draws across it on "BITE" (no bite needed)
FX.lick = (ctx, t, sc) => {
  const dT = rv(ws(2, 'DOESN\'T')), bT = rv(ws(2, 'BITE')), fo = scFo(sc, t, 0.12), X = 112, Y = 640, R = 70;
  iconBadge(ctx, (c, s) => toothIcon(c, s * 0.95, (t - bT) / 0.3), X, Y, R, (t - dT + 0.1) / 0.3, fo);
  pop(ctx, X, Y, R, dT + 0.08, t, fo, 5); pop(ctx, X, Y, R, bT + 0.1, t, fo, 7);
};
// ---- pisa: a Europe medallion (right, in the sky beside the tower) draws itself and fills on "EUROPE" (no country marked)
FX.pisa = (ctx, t, sc) => {
  const eT = rv(ws(3, 'EUROPE')), sT = rv(ws(3, 'SOUTHERN')), fo = scFo(sc, t, 0.12), X = 905, Y = 330, R = 84;
  europeBadge(ctx, X, Y, R, (t - sc.t0 + 0.05) / 0.25, (t - sc.t0) / Math.max(0.4, eT + 0.2 - sc.t0), (t - eT - 0.05) / 0.3, fo);
  pop(ctx, X, Y, R, sT + 0.1, t, fo, 5); pop(ctx, X, Y, R, eT + 0.25, t, fo, 7);
};
// ---- nest: a round crosshair searches the pine crown from "PINE PROCESSIONARY" and locks onto the white silk nest on "NEST" (blinks 3x); flares on "TREES"
FX.nest = (ctx, t, sc) => {
  const nT = rv(ws(5, 'NEST')), tT = rv(ws(5, 'TREES'));
  const [x, y] = lockAt(ctx, t, sc, ...px(712, 445), nT, 96, [930, 250], 1, sc.t0 + 0.05);
  pop(ctx, x, y, 96, nT + 0.05, t, scFo(sc, t), 5); pop(ctx, x, y, 96, tT + 0.05, t, scFo(sc, t), 7);
};
// ---- line: a medallion (right, beside the dog) shows a snowflake on "LATE WINTER", turns into a flower on "SPRING";
// then the procession is gilded along its edges on "CRAWL" and flares on "LONG LINES"
FX.line = (ctx, t, sc) => {
  const lT = rv(ws(6, 'LATE')), wT = rv(ws(6, 'WINTER')), sT = rv(ws(6, 'SPRING')), g7 = rv(GRP[7].s), cT = rv(ws(7, 'CRAWL')), oT = rv(ws(7, 'LONG')), iT = rv(ws(7, 'LINES')), fo = scFo(sc, t, 0.12), X = 952, Y = 610, R = 74;
  const bo = 1 - seg(t, g7 + 0.1, g7 + 0.35);
  swapBadge(ctx, t, X, Y, R, (t - lT + 0.12) / 0.3, [[-1, snowIcon], [sT, flowerIcon]], fo * bo);
  pop(ctx, X, Y, R, wT + 0.08, t, fo * bo, 5); pop(ctx, X, Y, R, sT + 0.1, t, fo * bo, 7);
  gildObj(ctx, sc, t, LINE_N, cT - 0.05, [oT + 0.05, iT + 0.05], fo * 0.85, true, 0.9);
};
// ---- macro: a black-gold lens (bottom right, on the ground) magnifies the caterpillar's hairs from "HAIRS"; it blinks 3x on "TOXIN" and flares on "SNIFF" / "LICK"
FX.macro = (ctx, t, sc) => {
  const hT = rv(ws(8, 'HAIRS')), xT = rv(ws(8, 'TOXIN')), sT = rv(ws(9, 'SNIFF')), lT = rv(ws(9, 'LICK')), fo = scFo(sc, t, 0.12), X = 862, Y = 1748, R = 120;
  const ap = (t - hT + 0.1) / 0.3, bl = blink3(t, xT - 0.25);
  if (ap > 0) { const [cx, cy] = camPoint(sc, t, ...px(705, 1585)), an = Math.atan2(cy - Y, cx - X), ex = X + Math.cos(an) * R, ey = Y + Math.sin(an) * R;
    strokeGold(ctx, () => { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(lerp(ex, cx, eOut(clamp(ap))), lerp(ey, cy, eOut(clamp(ap)))); }, 3, ey, cy, fo * bl); }
  lens(ctx, X, Y, R, IMG.macro, 420, 1515, 2.1, ap, fo * bl);
  pop(ctx, X, Y, R, xT + 0.08, t, fo, 5); pop(ctx, X, Y, R, sT + 0.08, t, fo, 7); pop(ctx, X, Y, R, lT + 0.08, t, fo, 9);
};
// ---- mouth: a medallion (right, over the pines) with a gold tongue from "TONGUE"; it swells on "SWELL" and turns black on "DIE"
FX.mouth = (ctx, t, sc) => {
  const tT = rv(ws(10, 'TONGUE')), sT = rv(ws(10, 'SWELL')), dT = rv(ws(10, 'DIE')), fo = scFo(sc, t, 0.12), X = 942, Y = 640, R = 76;
  iconBadge(ctx, (c, s) => tongueIcon(c, s * 0.85, (t - sT) / 0.45, (t - dT) / 0.5), X, Y, R, (t - tT + 0.12) / 0.3, fo);
  pop(ctx, X, Y, R, sT + 0.08, t, fo, 5); pop(ctx, X, Y, R, dT + 0.08, t, fo, 7);
};
// ---- lead (Colosseum): a shield medallion (bottom left, on the path) with a black check mark on "LEAD"
FX.lead = (ctx, t, sc) => {
  const lT = rv(ws(11, 'LEAD')), kT = rv(ws(11, 'KEEP')), fo = scFo(sc, t, 0.12), X = 185, Y = 1600, R = 80;
  iconBadge(ctx, (c, s) => shieldIcon(c, s, (t - lT - 0.05) / 0.35), X, Y, R, (t - kT + 0.1) / 0.3, fo);
  pop(ctx, X, Y, R, lT + 0.08, t, fo, 5);
};
// ---- rinse: a medallion (right, on the farmhouse wall) shows a gold "!" on "TOUCHES", turns into a water drop on "RINSE" (black check draws in), flares on "COLD WATER"
FX.rinse = (ctx, t, sc) => {
  const tT = rv(ws(12, 'TOUCHES')), rT = rv(ws(13, 'RINSE')), cT = rv(ws(13, 'COLD')), wT = rv(ws(13, 'WATER')), fo = scFo(sc, t, 0.12), X = 945, Y = 640, R = 76;
  swapBadge(ctx, t, X, Y, R, (t - tT + 0.12) / 0.3, [[-1, bangIcon], [rT, (c, s) => dropIcon(c, s * 1.05, clamp((t - rT - 0.15) / 0.4))]], fo);
  pop(ctx, X, Y, R, tT + 0.08, t, fo, 5); pop(ctx, X, Y, R, rT + 0.1, t, fo, 7); pop(ctx, X, Y, R, cT + 0.08, t, fo, 9);
  if (t > wT) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, X, Y, 160, 0.32 * Math.exp(-(t - wT) * 2.4) * fo); ctx.restore(); }
};
// ---- vet (Florence): a real gold stopwatch (left, on the wall beside the window) runs from the cut; pops on "FAST"
FX.vet = (ctx, t, sc) => {
  const fT = rv(ws(14, 'FAST')), fo = scFo(sc, t, 0.12), X = 104, Y = 640, R = 62;
  stopwatch(ctx, X, Y, R, (t - sc.t0 + 0.02) / 0.3, t, (t - sc.t0) * 4.5, fo);
  pop(ctx, X, Y, R, fT + 0.08, t, fo, 5);
};
// ---- sea (ending): a medallion (left, over the pines) with a gold "?" on "SEEN"; a comment bubble takes its place on "TELL ME IN THE COMMENTS";
// the FOLLOW pill turns into FOLLOWING on "FOLLOW"
FX.sea = (ctx, t, sc) => {
  const sT = rv(ws(15, 'SEEN')), g16 = rv(GRP[16].s), cT = rv(ws(16, 'COMMENTS')), g17 = rv(GRP[17].s), tf = rv(ws(17, 'FOLLOW')), fo = scFo(sc, t, 0.12), X = 235, Y = 800, R = 80;
  const qo = 1 - seg(t, g16 - 0.12, g16 + 0.1);
  iconBadge(ctx, qIcon, X, Y, R, (t - sT + 0.12) / 0.3, fo * qo);
  pop(ctx, X, Y, R, sT + 0.08, t, fo * qo, 5);
  const sw = clamp((t - g16 + 0.05) / 0.3), bo = 1 - seg(t, g17 - 0.1, g17 + 0.12);
  if (sw > 0 && bo > 0) { bubble(ctx, X, Y, 250, 140, sw, t, fo * bo); if (t > cT) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, X, Y, 190, 0.35 * Math.exp(-(t - cT) * 2.5) * fo * bo); ctx.restore(); } }
  const k = clamp((t - tf + 0.05) / 0.3), x = X, y = Y;
  if (k > 0) { const w = 280, h = 88, pressed = clamp((t - tf - 0.35) / 0.2), s = eBack(k) * (1 - 0.06 * Math.sin(pressed * Math.PI));
    ctx.save(); ctx.globalAlpha *= fo; ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(255,205,70,0.6)'; ctx.shadowBlur = 30; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = pressed >= 1 ? 'rgba(12,9,5,0.94)' : gold(-h / 2, h / 2); ctx.fill(); ctx.restore();
    rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 5; ctx.strokeStyle = gold(-h / 2, h / 2); ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = `900 38px ${FONT}`; try { ctx.letterSpacing = '2px'; } catch (e) { }
    if (pressed < 1) { ctx.fillStyle = INK; ctx.fillText('FOLLOW', 0, 13); } else { goldText(ctx, 'FOLLOWING', 0, 13, 34); }
    ctx.restore();
    if (pressed > 0 && pressed < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, x, y, 160, 0.4 * (1 - pressed)); ctx.restore(); } }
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

// ===== main: WebGL2 photo layer, player, in-browser MP4 export =====
class PhotoGL {
  // photo layer: camera, 2.5D parallax from a depth map, cinemagraph liquid ripple (neon-green pixels only), cut blur. Dogs are never warped.
  constructor(imgs, depths) {
    this.canvas = document.createElement('canvas'); this.canvas.width = W; this.canvas.height = H;
    const gl = this.canvas.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false });
    this.gl = gl; this.tex = {}; this.dep = {};
    if (!gl) { this.ctx = this.canvas.getContext('2d'); this.imgs = imgs; return; }
    const vs = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0., 1.); }`;
    const fs = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D ta, tb, da, db; uniform vec4 ca, cb, pa, pb; uniform float mixv, blur, hasB, time;
uniform vec4 ra[4], ea[4], rb[4], eb[4];
vec2 tuv(vec2 uv, vec4 c){ vec2 px = (uv - 0.5) * vec2(${W}., ${H}.); float cs = cos(-c.w), sn = sin(-c.w);
  px = vec2(cs * px.x - sn * px.y, sn * px.x + cs * px.y); px /= c.x; return px / vec2(${W}., ${H}.) + c.yz; }
vec3 samp(sampler2D t, sampler2D d, vec2 uv, vec4 c, vec4 P, vec4 R[4], vec4 E[4]){
  vec2 q = tuv(uv, c);
  vec4 aux = texture(d, q);
  if (P.x != 0. || P.y != 0. || P.z != 0.) { float dep = aux.r - 0.25; q = c.yz + (q - c.yz) / (1. + P.x * dep) - P.yz * dep; }
  float glint = 0.;
  for (int i = 0; i < 4; i++) {
    float ty = E[i].x; if (ty < 0.5) continue;
    vec2 e = (q - R[i].xy) / R[i].zw; float l = length(e);
    if (ty < 1.5) {                       // liquid: only neon-green pixels move, and only onto neon-green pixels
      vec3 c0 = textureLod(t, q, 2.5).rgb, c1 = texture(t, q).rgb;
      float g0 = smoothstep(0.10, 0.22, c0.g - max(c0.r, c0.b) * 0.95), g1 = smoothstep(0.10, 0.22, c1.g - max(c1.r, c1.b) * 0.95);
      float m = smoothstep(1.0, 0.45, l) * min(g0, g1); float A = E[i].y;
      vec2 q2 = q + m * A * vec2(sin(q.y * 95. + time * 2.6) + 0.5 * sin(q.x * 41. - time * 1.7 + q.y * 30.), 0.56 * (cos(q.x * 73. - time * 2.2) + 0.5 * cos(q.y * 57. + time * 1.4)));
      vec3 c2 = texture(t, q2).rgb; float g2 = smoothstep(0.10, 0.22, c2.g - max(c2.r, c2.b) * 0.95);
      q = mix(q, q2, g2);
      vec2 gq = q * vec2(38., 68.) + vec2(time * 0.35, -time * 0.22);
      float n = sin(gq.x) * sin(gq.y * 1.3 + sin(gq.x * 0.7)) * sin(gq.x * 0.37 + gq.y * 0.53 + time * 0.9);
      glint += m * smoothstep(0.62, 0.95, n) * E[i].z;
    }
  }
  vec3 col;
  if (blur < 0.002) col = texture(t, q).rgb;
  else { vec3 acc = vec3(0.); for (int i = 0; i < 8; i++){ float k = float(i) / 7.; acc += texture(t, mix(q, c.yz, k * blur)).rgb; } col = acc / 8.; }
  return col + glint * vec3(1.0, 0.98, 0.9);
}
void main(){ vec2 uv = vec2(v.x, 1. - v.y); vec3 col = samp(ta, da, uv, ca, pa, ra, ea);
  if (hasB > 0.5) col = mix(col, samp(tb, db, uv, cb, pb, rb, eb), mixv);
  o = vec4(col, 1.); }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {}; for (const n of ['ta', 'tb', 'da', 'db', 'ca', 'cb', 'pa', 'pb', 'mixv', 'blur', 'hasB', 'time', 'ra', 'ea', 'rb', 'eb']) this.u[n] = gl.getUniformLocation(pr, n);
    gl.uniform1i(this.u.ta, 0); gl.uniform1i(this.u.tb, 1); gl.uniform1i(this.u.da, 2); gl.uniform1i(this.u.db, 3);
    const mk = (src, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    for (const k in imgs) this.tex[k] = mk(imgs[k], true);
    for (const k in depths) this.dep[k] = mk(depths[k], false);
    const z = document.createElement('canvas'); z.width = z.height = 1; z.getContext('2d').fillRect(0, 0, 1, 1); this.zero = mk(z, false);
    gl.viewport(0, 0, W, H);
  }
  resize(k) { const w = Math.round(W * k), h = Math.round(H * k); if (this.canvas.width === w) return; this.canvas.width = w; this.canvas.height = h; if (this.gl) this.gl.viewport(0, 0, w, h); }
  sceneUniforms(sc, cam, which) {
    const gl = this.gl, R = new Float32Array(16), E = new Float32Array(16);
    (sc.fx || []).slice(0, 4).forEach((f, i) => { R.set([f.c[0], f.c[1], f.r[0], f.r[1]], i * 4); E.set([1, f.amp, f.k || 0, 0], i * 4); });
    gl.uniform4fv(this.u['r' + which], R); gl.uniform4fv(this.u['e' + which], E);
    const P = sc.para && this.dep[sc.img] ? sc.para : null, k = (cam.e - 0.5) * 2;
    gl.uniform4f(this.u['p' + which], P ? P.push * k : 0, P ? (P.lat[0] || 0) * k : 0, P ? (P.lat[1] || 0) * k : 0, 0);
  }
  draw(A, ca, B, cb, m, blur, t) {
    const gl = this.gl;
    if (!gl) {                                    // Canvas2D fallback (no effects)
      const c = this.ctx; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      const one = (sc, cam, alpha) => { if (!sc) return; c.save(); c.globalAlpha = alpha; c.translate(W / 2, H / 2); c.rotate(cam.rot); c.scale(cam.s, cam.s); c.translate(-cam.fx * W, -cam.fy * H); c.drawImage(this.imgs[sc.img], 0, 0, W, H); c.restore(); };
      one(A, ca, 1); if (B) one(B, cb, m); return;
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[A.img]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tex[(B || A).img]);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.dep[A.img] || this.zero);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.dep[(B || A).img] || this.zero);
    gl.uniform4f(this.u.ca, ca.s, ca.fx, ca.fy, ca.rot);
    const c2 = cb || ca; gl.uniform4f(this.u.cb, c2.s, c2.fx, c2.fy, c2.rot);
    this.sceneUniforms(A, ca, 'a'); this.sceneUniforms(B || A, c2, 'b');
    gl.uniform1f(this.u.mixv, m); gl.uniform1f(this.u.blur, blur); gl.uniform1f(this.u.hasB, B ? 1 : 0); gl.uniform1f(this.u.time, t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

const $ = id => document.getElementById(id);
const view = $('view'), vctx = view.getContext('2d');
let photo = null, audioBuf = null, playing = false, t0wall = 0, tPlay = 0, exporting = false;
const audio = new Audio(MEDIA.mix); audio.preload = 'auto';

async function boot() {
  const load = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  // decode every image up front into GPU-ready bitmaps, so nothing decodes lazily the first time a scene or an effect shows it
  const bmp = async im => { try { await im.decode(); } catch (e) { } try { return await createImageBitmap(im); } catch (e) { return im; } };
  const imgs = {}; for (const k in MEDIA.img) imgs[k] = await bmp(await load(MEDIA.img[k]));
  const depths = {}; for (const k in (MEDIA.depth || {})) depths[k] = await load(MEDIA.depth[k]);
  if (MEDIA.logo) LOGO_IMG = await bmp(await load(MEDIA.logo));
  try { await Promise.all([document.fonts.load(`900 84px Montserrat`), document.fonts.load(`700 74px Cinzel`), document.fonts.load(`900 74px Cinzel`)]); } catch (e) { }
  IMG = imgs; photo = new PhotoGL(imgs, depths);
  view.width = W; view.height = H;
  // warm-up: caption layouts, every texture, the cut blend and every scene's graphics are touched once before playback,
  // so the first time something appears during playback it costs no more than any other frame
  GRP.forEach((G, g) => capLayout(vctx, g));
  const warm = []; SC.forEach(sc => { warm.push(sc.t0 + 0.02, sc.t0 + 0.6, (sc.t0 + sc.t1) / 2, sc.t1 - 0.3); }); GRP.forEach(G => G.words.forEach(w => warm.push(w.s + 0.1)));
  for (const t of warm) renderFrame(vctx, photo, Math.max(0, Math.min(T_END - 0.01, t)));
  draw(0); setUI();
  window.__ready = true;
}
// Playback renders at half resolution (4x fewer pixels: smooth on phones while effects run); a still frame, scrubbing and
// the MP4 export always render at full 1080x1920. Shadow sizes are scaled with it so the look is the same.
let RES = 1;
(() => { const P = CanvasRenderingContext2D.prototype;
  for (const k of ['shadowBlur', 'shadowOffsetX', 'shadowOffsetY']) { const d = Object.getOwnPropertyDescriptor(P, k);
    Object.defineProperty(vctx, k, { get() { return d.get.call(this) / RES; }, set(v) { d.set.call(this, v * RES); } }); } })();
function setRes(k) { if (RES === k) return; RES = k; window.__RES = k; view.width = Math.round(W * k); view.height = Math.round(H * k); if (photo) photo.resize(k); }
function draw(t) { vctx.setTransform(RES, 0, 0, RES, 0, 0); renderFrame(vctx, photo, t); vctx.setTransform(1, 0, 0, 1, 0, 0); updateScrub(t); }
function curTime() { return playing ? Math.min(T_END, audio.currentTime || (performance.now() - t0wall) / 1000) : tPlay; }
function loop() { if (!playing) return; const t = curTime(); draw(t); if (t >= T_END - 0.01 || audio.ended) { playing = false; tPlay = 0; setRes(1); draw(0); setUI(); return; } requestAnimationFrame(loop); }
function play() { if (exporting) return; setRes(0.5); playing = true; if (tPlay >= T_END - 0.05) tPlay = 0; audio.currentTime = tPlay; t0wall = performance.now() - tPlay * 1000; audio.play().catch(() => { }); setUI(); requestAnimationFrame(loop); }
function pause() { tPlay = curTime(); playing = false; audio.pause(); setRes(1); draw(tPlay); setUI(); }
function setUI() { $('play').textContent = playing ? '❚❚ Pauza' : '▶ Pokreni'; }
function updateScrub(t) { $('scrub').value = Math.round(t / T_END * 1000); $('time').textContent = t.toFixed(2) + ' / ' + T_END.toFixed(2) + ' s'; }
$('play').onclick = () => playing ? pause() : play();
$('scrub').oninput = e => { const t = e.target.value / 1000 * T_END; tPlay = t; if (playing) { audio.currentTime = t; t0wall = performance.now() - t * 1000; } else draw(t); };
window.renderAt = t => { draw(t); return true; };
window.__words = t => wordStates(t);
window.__T_END = () => T_END;
window.__scenes = () => SC.map(s => ({ img: s.img, t0: s.t0, t1: s.t1 }));
window.__capSizes = () => GRP.map((G, g) => { const L = capLayout(vctx, g); return [g, L.size, L.lines.length, Math.round(Math.max(...L.lines.map(l => l.w))), Math.round(L.bottom)]; });

// ---------- export ----------
const status = m => { $('status').textContent = m; };
async function getAudioBuffer(sr) {
  const bytes = Uint8Array.from(atob(MEDIA.mix.split(',')[1]), c => c.charCodeAt(0)).buffer;
  const ac = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, Math.ceil(T_END * sr), sr);
  const buf = await ac.decodeAudioData(bytes);
  const src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.start(0);
  return await ac.startRendering();
}
async function pickVideoCfg() {
  for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.42001f']) {
    const cfg = { codec, width: W, height: H, bitrate: 14_000_000, framerate: FPS, avc: { format: 'avc' } };
    try { const s = await VideoEncoder.isConfigSupported(cfg); if (s.supported) return cfg; } catch (e) { }
  }
  return null;
}
async function pickAudioCfg() {
  for (const [codec, mux] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) {
    const cfg = { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 };
    try { const s = await AudioEncoder.isConfigSupported(cfg); if (s.supported) return { cfg, mux }; } catch (e) { }
  }
  return null;
}
async function buildMp4(progress) {
  if (!('VideoEncoder' in window) || !('AudioEncoder' in window)) throw new Error('Ovaj preglednik nema WebCodecs. Otvori u Chromeu (računalo ili Android).');
  const vcfg = await pickVideoCfg(), acfg = await pickAudioCfg();
  if (!vcfg) throw new Error('Preglednik ne može kodirati H.264.');
  if (!acfg) throw new Error('Preglednik ne može kodirati zvuk (AAC/Opus).');
  setRes(1); vctx.setTransform(1, 0, 0, 1, 0, 0);
  progress('Pripremam zvuk…', 0);
  const ab = await getAudioBuffer(48000);
  const muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), fastStart: 'in-memory', firstTimestampBehavior: 'offset',
    video: { codec: 'avc', width: W, height: H, frameRate: FPS }, audio: { codec: acfg.mux, sampleRate: 48000, numberOfChannels: 2 } });
  let err = null;
  const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => err = e }); ve.configure(vcfg);
  const ae = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => err = e }); ae.configure(acfg.cfg);
  const N = Math.round(T_END * FPS);
  for (let i = 0; i < N; i++) {
    if (err) throw err;
    renderFrame(vctx, photo, i / FPS);
    const vf = new VideoFrame(view, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
    ve.encode(vf, { keyFrame: i % (FPS * 2) === 0 }); vf.close();
    while (ve.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 4));
    if (i % 10 === 0) { progress(`Renderiram ${Math.round(i / N * 100)} %`, i / N); await new Promise(r => setTimeout(r, 0)); }
  }
  progress('Kodiram zvuk…', 1);
  const L = ab.getChannelData(0), R = ab.getChannelData(1), CH = 1024;
  for (let s = 0; s < ab.length; s += CH) {
    const n = Math.min(CH, ab.length - s), data = new Float32Array(n * 2);
    data.set(L.subarray(s, s + n), 0); data.set(R.subarray(s, s + n), n);
    const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(s / 48000 * 1e6), data });
    ae.encode(ad); ad.close();
  }
  await ve.flush(); await ae.flush(); if (err) throw err;
  muxer.finalize();
  return { blob: new Blob([muxer.target.buffer], { type: 'video/mp4' }), video: vcfg.codec, audio: acfg.cfg.codec };
}
window.__buildMp4 = async () => { const r = await buildMp4(() => { }); const u8 = new Uint8Array(await r.blob.arrayBuffer()); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return { b64: btoa(s), video: r.video, audio: r.audio }; };
async function exportMp4() {
  if (exporting) return; pause(); exporting = true; $('export').disabled = true;
  try {
    const { blob } = await buildMp4((m, p) => { status(m); $('bar').style.width = (p * 100) + '%'; });
    $('bar').style.width = '100%';
    status(`Gotovo: ${(blob.size / 1e6).toFixed(1)} MB. Spremam…`);
    const dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
    if (!dl) { status('Spremanje nije dostupno u ovom prikazu. Otvori artifact na claude.ai.'); return; }
    try { await dl.save({ filename: 'dog-imperium-pine-caterpillar.mp4', data: blob }); status('Spremljeno: dog-imperium-pine-caterpillar.mp4'); }
    catch (e) { status(e && e.code === 'declined' ? 'Spremanje otkazano.' : e && e.code === 'rate_limited' ? 'Pričekaj trenutak pa probaj ponovo.' : 'Spremanje nije uspjelo: ' + (e && (e.message || e.code))); }
  } catch (e) { status('Greška: ' + (e.message || e)); console.error(e); }
  finally { exporting = false; $('export').disabled = false; draw(tPlay); }
}
$('export').onclick = exportMp4;
boot().catch(e => { status('Greška pri učitavanju: ' + (e.message || e)); console.error(e); });

})();
