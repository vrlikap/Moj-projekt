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
