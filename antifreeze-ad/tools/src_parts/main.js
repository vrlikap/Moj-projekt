// ===== main: WebGL2 photo layer, player, in-browser MP4 export =====
class PhotoGL {
  constructor(imgs) {
    this.canvas = document.createElement('canvas'); this.canvas.width = W; this.canvas.height = H;
    const gl = this.canvas.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false });
    this.gl = gl; this.tex = {};
    if (!gl) { this.ctx = this.canvas.getContext('2d'); this.imgs = imgs; return; }
    const vs = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0., 1.); }`;
    const fs = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D ta, tb; uniform vec4 ca, cb; uniform float mixv, blur, hasB;
vec2 tuv(vec2 uv, vec4 c){ vec2 px = (uv - 0.5) * vec2(${W}., ${H}.); float cs = cos(-c.w), sn = sin(-c.w);
  px = vec2(cs * px.x - sn * px.y, sn * px.x + cs * px.y); px /= c.x; return px / vec2(${W}., ${H}.) + c.yz; }
vec3 samp(sampler2D t, vec2 uv, vec4 c){ vec2 q = tuv(uv, c); if (blur < 0.002) return texture(t, q).rgb;
  vec3 acc = vec3(0.); for (int i = 0; i < 14; i++){ float k = float(i) / 13.; acc += texture(t, mix(q, c.yz, k * blur)).rgb; } return acc / 14.; }
void main(){ vec2 uv = vec2(v.x, 1. - v.y); vec3 a = samp(ta, uv, ca); vec3 col = a;
  if (hasB > 0.5) { vec3 b = samp(tb, uv, cb); col = mix(a, b, mixv); }
  o = vec4(col, 1.); }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {}; for (const n of ['ta', 'tb', 'ca', 'cb', 'mixv', 'blur', 'hasB']) this.u[n] = gl.getUniformLocation(pr, n);
    gl.uniform1i(this.u.ta, 0); gl.uniform1i(this.u.tb, 1);
    for (const k in imgs) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgs[k]);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.tex[k] = t;
    }
    gl.viewport(0, 0, W, H);
  }
  draw(a, ca, b, cb, m, blur) {
    const gl = this.gl;
    if (!gl) {                                    // Canvas2D fallback
      const c = this.ctx; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      const one = (k, cam, alpha) => { if (!k) return; c.save(); c.globalAlpha = alpha; c.translate(W / 2, H / 2); c.rotate(cam.rot); c.scale(cam.s, cam.s); c.translate(-cam.fx * W, -cam.fy * H); c.drawImage(this.imgs[k], 0, 0, W, H); c.restore(); };
      one(a, ca, 1); if (b) one(b, cb, m); return;
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[a]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tex[b || a]);
    gl.uniform4f(this.u.ca, ca.s, ca.fx, ca.fy, ca.rot);
    const c2 = cb || ca; gl.uniform4f(this.u.cb, c2.s, c2.fx, c2.fy, c2.rot);
    gl.uniform1f(this.u.mixv, m); gl.uniform1f(this.u.blur, blur); gl.uniform1f(this.u.hasB, b ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

const $ = id => document.getElementById(id);
const view = $('view'), vctx = view.getContext('2d');
let photo = null, audioBuf = null, playing = false, t0wall = 0, tPlay = 0, exporting = false;
const audio = new Audio(MEDIA.mix); audio.preload = 'auto';

async function boot() {
  const load = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  const imgs = {}; for (const k in MEDIA.img) imgs[k] = await load(MEDIA.img[k]);
  if (MEDIA.logo) LOGO_IMG = await load(MEDIA.logo);
  try { await Promise.all([document.fonts.load(`900 84px Montserrat`), document.fonts.load(`700 74px Cinzel`), document.fonts.load(`900 74px Cinzel`)]); } catch (e) { }
  photo = new PhotoGL(imgs);
  view.width = W; view.height = H;
  draw(0); setUI();
  window.__ready = true;
}
function draw(t) { renderFrame(vctx, photo, t); updateScrub(t); }
function curTime() { return playing ? Math.min(T_END, audio.currentTime || (performance.now() - t0wall) / 1000) : tPlay; }
function loop() { if (!playing) return; const t = curTime(); draw(t); if (t >= T_END - 0.01 || audio.ended) { playing = false; tPlay = 0; setUI(); return; } requestAnimationFrame(loop); }
function play() { if (exporting) return; playing = true; if (tPlay >= T_END - 0.05) tPlay = 0; audio.currentTime = tPlay; t0wall = performance.now() - tPlay * 1000; audio.play().catch(() => { }); setUI(); requestAnimationFrame(loop); }
function pause() { tPlay = curTime(); playing = false; audio.pause(); setUI(); }
function setUI() { $('play').textContent = playing ? '❚❚ Pauza' : '▶ Pokreni'; }
function updateScrub(t) { $('scrub').value = Math.round(t / T_END * 1000); $('time').textContent = t.toFixed(2) + ' / ' + T_END.toFixed(2) + ' s'; }
$('play').onclick = () => playing ? pause() : play();
$('scrub').oninput = e => { const t = e.target.value / 1000 * T_END; tPlay = t; if (playing) { audio.currentTime = t; t0wall = performance.now() - t * 1000; } else draw(t); };
window.renderAt = t => { draw(t); return true; };
window.__words = t => wordStates(t);
window.__T_END = () => T_END;
window.__scenes = () => SC.map(s => ({ img: s.img, t0: s.t0, t1: s.t1 }));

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
    try { await dl.save({ filename: 'dog-imperium-antifreeze.mp4', data: blob }); status('Spremljeno: dog-imperium-antifreeze.mp4'); }
    catch (e) { status(e && e.code === 'declined' ? 'Spremanje otkazano.' : e && e.code === 'rate_limited' ? 'Pričekaj trenutak pa probaj ponovo.' : 'Spremanje nije uspjelo: ' + (e && (e.message || e.code))); }
  } catch (e) { status('Greška: ' + (e.message || e)); console.error(e); }
  finally { exporting = false; $('export').disabled = false; draw(tPlay); }
}
$('export').onclick = exportMp4;
boot().catch(e => { status('Greška pri učitavanju: ' + (e.message || e)); console.error(e); });
