// Build preview.html: one self-contained page (engine + fonts + images + mix + mp4 muxer inlined).
import fs from 'fs';
const b64 = (p, mime) => `data:${mime};base64,` + fs.readFileSync(p).toString('base64');
const app = fs.readFileSync('build/app.js', 'utf8');
const muxer = fs.readFileSync('node_modules/mp4-muxer/build/mp4-muxer.js', 'utf8');
const font = f => b64(`node_modules/@fontsource/${f}`, 'font/woff2');
const img = {};
for (const f of fs.readdirSync('media/out').filter(f => /\.(jpg|png)$/.test(f) && f !== 'logo.png').sort()) img[f.replace(/\.(jpg|png)$/, '')] = b64('media/out/' + f, f.endsWith('.png') ? 'image/png' : 'image/jpeg');
const depth = {};
for (const f of fs.readdirSync('media/out').filter(f => /^\d\d_d\.png$/.test(f)).sort()) depth[f.slice(0, 2)] = b64('media/out/' + f, 'image/png');
const logo = fs.existsSync('media/out/logo.png') ? b64('media/out/logo.png', 'image/png') : null;
const MEDIA = { img, depth, logo, mix: b64('audio/mix.mp3', 'audio/mpeg') };
const html = `<title>Pine caterpillar danger</title>
<meta name="claude:search" content="A vertical 9:16 documentary-style short video about the pine processionary caterpillar and why it is dangerous for dogs, with gold captions and animated gold icons. Press play to watch it or export it as an MP4 file. Looks like a black and gold video player with a single tall preview window.">
<meta name="claude:viewport-fit-sides" content="cover">
<style>
@font-face{font-family:Montserrat;font-weight:900;src:url(${font('montserrat/files/montserrat-latin-900-normal.woff2')}) format('woff2')}
@font-face{font-family:Montserrat;font-weight:700;src:url(${font('montserrat/files/montserrat-latin-700-normal.woff2')}) format('woff2')}
@font-face{font-family:Cinzel;font-weight:700;src:url(${font('cinzel/files/cinzel-latin-700-normal.woff2')}) format('woff2')}
@font-face{font-family:Cinzel;font-weight:900;src:url(${font('cinzel/files/cinzel-latin-900-normal.woff2')}) format('woff2')}
/* one deliberate look: warm black stage, gold controls (Dog Imperium) */
:root{--bg:#0d0a06;--panel:#17110a;--line:#3a2a14;--fg:#f8f0de;--muted:#b9a88a;--gold:#f1c75b;--gold2:#8e5b1f;
 --ui:Montserrat,system-ui,sans-serif;--display:Cinzel,Georgia,serif;color-scheme:dark}
body{background:var(--bg);color:var(--fg);font-family:var(--ui)}
.wrap{max-width:560px;margin:0 auto;padding-block:20px 40px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:14px}
header{display:flex;flex-direction:column;gap:4px}
.eyebrow{font:700 11px/1 var(--ui);letter-spacing:.22em;color:var(--gold);text-transform:uppercase}
h1{margin:0;font:900 28px/1.1 var(--display);letter-spacing:.04em;background:linear-gradient(180deg,#fff4cc,#f1c75b 45%,#8e5b1f);-webkit-background-clip:text;background-clip:text;color:transparent}
.meta{font:700 12px/1.4 var(--ui);color:var(--muted);font-variant-numeric:tabular-nums}
.stage{display:flex;justify-content:center}
canvas#view{height:min(70vh,820px);max-width:100%;aspect-ratio:9/16;border-radius:14px;border:1px solid var(--line);background:#000;display:block}
.row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
button{font:800 15px/1 var(--ui);border-radius:999px;padding:13px 20px;cursor:pointer;border:1px solid var(--gold2);background:var(--panel);color:var(--fg)}
button:focus-visible,input:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
button#export{background:linear-gradient(180deg,#fff0bf,#f1c75b 45%,#b07a2c);color:#140e06;border-color:#f1c75b}
button:disabled{opacity:.55;cursor:wait}
input[type=range]{flex:1;min-width:140px;accent-color:var(--gold)}
#time{font:700 12px var(--ui);color:var(--muted);font-variant-numeric:tabular-nums;min-width:110px}
.prog{height:6px;border-radius:6px;background:var(--line);overflow:hidden}#bar{height:100%;width:0;background:linear-gradient(90deg,#8e5b1f,#f1c75b,#fff4cc)}
#status{font:700 13px/1.4 var(--ui);color:var(--muted);min-height:1.4em}
@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
</style>
<div class="wrap">
<header><div class="eyebrow">Dog Imperium · TikTok</div><h1>Pine caterpillar danger</h1><div class="meta" id="meta"></div></header>
<div class="stage"><canvas id="view" width="1080" height="1920" aria-label="Video preview"></canvas></div>
<div class="row"><button id="play" type="button">▶ Pokreni</button><input id="scrub" type="range" min="0" max="1000" value="0" aria-label="Vrijeme"><span id="time"></span></div>
<div class="row"><button id="export" type="button">⬇ Izvezi MP4</button></div>
<div class="prog"><div id="bar"></div></div>
<div id="status" role="status"></div>
</div>
<script>${muxer}</script>
<script>const MEDIA=${JSON.stringify(MEDIA)};</script>
<script>${app}
document.getElementById('meta').textContent='1080×1920 · 30 fps · H.264 + AAC';</script>
`;
fs.writeFileSync('preview.html', html);
console.log('preview.html', (html.length / 1e6).toFixed(2), 'MB', logo ? '(logo.png)' : '(placeholder logo)');
