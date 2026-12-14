// Page errors / console errors of preview.html (headless Chromium)
import { chromium, LAUNCH } from '../../qa/pw.mjs';
import path from 'path';
const b = await chromium.launch(LAUNCH);
const p = await b.newPage({ viewport: { width: 600, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push('pageerror: ' + e.message));
p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
await p.goto('file://' + path.resolve('preview.html'));
await p.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
const info = await p.evaluate(async () => {
  const gl = !!document.createElement('canvas').getContext('webgl2');
  let venc = 'no'; try { venc = (await VideoEncoder.isConfigSupported({ codec: 'avc1.640028', width: 1080, height: 1920, bitrate: 1e7, framerate: 30 })).supported; } catch (e) { venc = 'err ' + e.message; }
  let aenc = 'no'; try { aenc = (await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 })).supported; } catch (e) { aenc = 'err'; }
  let opus = 'no'; try { opus = (await AudioEncoder.isConfigSupported({ codec: 'opus', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 })).supported; } catch (e) { }
  for (let t = 0; t < window.__T_END(); t += 0.25) window.renderAt(t);
  return { gl, venc, aenc, opus, T: window.__T_END() };
});
console.log(JSON.stringify(info));
console.log(errs.length ? errs.join('\n') : 'NO PAGE ERRORS');
await b.close();
