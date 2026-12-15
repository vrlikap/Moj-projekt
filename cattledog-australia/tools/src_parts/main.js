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
    try { await dl.save({ filename: 'dog-imperium-australian-cattle-dog.mp4', data: blob }); status('Spremljeno: dog-imperium-australian-cattle-dog.mp4'); }
    catch (e) { status(e && e.code === 'declined' ? 'Spremanje otkazano.' : e && e.code === 'rate_limited' ? 'Pričekaj trenutak pa probaj ponovo.' : 'Spremanje nije uspjelo: ' + (e && (e.message || e.code))); }
  } catch (e) { status('Greška: ' + (e.message || e)); console.error(e); }
  finally { exporting = false; $('export').disabled = false; draw(tPlay); }
}
$('export').onclick = exportMp4;
boot().catch(e => { status('Greška pri učitavanju: ' + (e.message || e)); console.error(e); });
