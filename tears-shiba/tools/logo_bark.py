#!/usr/bin/env python3
"""Dog Imperium logo sound with a dog bark (3 variants for listening).
Bark: 'Free dog bark' (Pixabay, Dragon Studio): two barks, the first is ~A4, the logo is in A major.
Timeline of the logo outro (s after the logo starts): ring draws 0.10-1.05, logo emerges 0.85-1.55, sheen/sparks 1.55-2.7.
  A  piano logo (temporary signature) + ONE bark tuned to A4 on the 3rd note, when the logo emerges
  D  piano logo exactly as it is, then ONE bark (A4) at 1.70 s, near the end of the last note
  B  'singing bark': warm A-major pad, a deep bark (E4) as the ring starts, the main bark (A4) + soft sub hit when the
     logo emerges, gold chimes A-C#-E on the sheen and sparks
  C  cinematic: rising shimmer while the ring draws, then sub boom + deep bark (F#4 down) + bells, long reverb tail
Output: audio/logo_bark_{A,B,C}.wav (48 kHz stereo) and audio/logo_bark_{A,B,C}_preview.mp3 (end of the video + logo)."""
import subprocess, numpy as np
from scipy.signal import fftconvolve, resample_poly
SR = 48000
U = '/root/.claude/uploads/878178ae-729f-5ebc-98fa-c808c9a19d05/'
def load(p, ch=1):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, ch).copy()
bark = load('audio/bark_src.mp3')[:, 0]   # 'Free dog bark' (Pixabay, Dragon Studio)
B1 = bark[int(0.12 * SR):int(0.44 * SR)].copy(); B2 = bark[int(0.45 * SR):int(0.82 * SR)].copy()
for b in (B1, B2):
    f = int(0.006 * SR); b[:f] *= np.linspace(0, 1, f); b[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
def shift(x, st):   # pitch shift by resampling (lower = deeper and a little longer, like a bigger dog)
    r = 2 ** (st / 12); up, down = 1000, int(round(1000 * r)); return resample_poly(x, up, down).astype(np.float32)
A4_FIX = 12 * np.log2(440 / 446)   # bark 1 measured at 446 Hz
rng = np.random.default_rng(7)
def reverb(x, secs=1.8, wet=0.28, damp=6000):
    n = int(secs * SR); t = np.arange(n) / SR
    out = []
    for c in range(2):
        ir = rng.standard_normal(n) * np.exp(-t * 6.9 / secs)
        a = np.exp(-2 * np.pi * damp / SR); y = np.zeros(n); acc = 0.0
        for i in range(n): acc = (1 - a) * ir[i] + a * acc; y[i] = acc
        y /= np.sqrt((y ** 2).sum()); out.append(fftconvolve(x, y)[:len(x) + n])
    L = max(len(o) for o in out); res = np.zeros((L, 2))
    for c in range(2): res[:len(out[c]), c] = out[c] * wet
    res[:len(x), 0] += x; res[:len(x), 1] += x
    return res
def place(buf, x, t, gain=1.0, pan=0.0):
    i = int(t * SR); x = np.atleast_2d(x.T).T
    if x.shape[1] == 1: x = np.repeat(x, 2, 1) * np.array([1 - max(0, pan), 1 + min(0, pan)])
    n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * gain
def env_adsr(n, a, r):
    e = np.ones(n); ai = int(a * SR); ri = int(r * SR); e[:ai] = np.linspace(0, 1, ai); e[-ri:] *= np.linspace(1, 0, ri) ** 2; return e
def pad(dur, freqs, a=0.5, r=1.2):
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for k, f in enumerate(freqs):
        for c, det in enumerate((-0.12, 0.12)):
            ff = f * 2 ** (det / 12 / 10); v = sum((0.6 ** h) * np.sin(2 * np.pi * ff * (h + 1) * t + k + c) for h in range(4))
            out[:, c] += v
    out *= env_adsr(n, a, r)[:, None] / (len(freqs) * 2.5); return out
def bell(f, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR
    v = sum(amp * np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) for m, amp, d in [(1, 1, 2.6), (2.76, 0.35, 5), (5.4, 0.15, 9), (2, 0.25, 4)])
    v[:int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR)); return (v * 0.22).astype(np.float32)
def sub_boom(dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR; f = 50 + 45 * np.exp(-t * 9); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 3.2) * 0.9).astype(np.float32)
def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR; w = rng.standard_normal(n)
    y = np.zeros(n); acc = 0.0
    for i in range(n): a = np.exp(-2 * np.pi * (800 + 7000 * (t[i] / dur) ** 2) / SR); acc = (1 - a) * w[i] + a * acc; y[i] = acc
    return (y - np.convolve(y, np.ones(40) / 40, 'same')) * (t / dur) ** 2.2 * 0.5
def lufs_norm(x, target=-16.0):
    tmp = '/tmp/_lb.wav'; write(tmp, x)
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(log.split('Summary:')[1].split('I:')[1].split('LUFS')[0]); g = 10 ** ((target - I) / 20)
    return x * min(g, 0.89 / (np.abs(x).max() + 1e-9))   # never clip: peak <= -1 dBFS
def write(p, x):
    x = np.clip(x, -1, 1).astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=x.tobytes(), check=True)
piano = load('audio/logo_sound.mp3', 2)
TARGET = -16.0   # all variants at the same loudness as each other
out = {}
# A: piano + one bark on the 3rd note (logo emerges)
a = np.zeros((int(3.4 * SR), 2)); place(a, piano, 0.0, 1.0)
bk = reverb(shift(B1, A4_FIX), 1.4, 0.22); place(a, bk, 1.06, 0.85)
out['A'] = a
# B: singing bark
b = np.zeros((int(3.6 * SR), 2)); place(b, pad(3.2, [110, 220, 277.18, 329.63], 0.7, 1.4), 0.0, 0.9)
place(b, reverb(shift(B1, A4_FIX - 5), 1.6, 0.3), 0.12, 0.55, -0.15)          # E4: a deeper "woof" as the ring starts
place(b, sub_boom(1.0), 1.06, 0.45)
place(b, reverb(shift(B1, A4_FIX), 1.8, 0.3), 1.06, 0.95)                      # A4: the main bark when the logo emerges
for k, (f, tt) in enumerate([(880, 1.58), (1108.73, 1.70), (1318.51, 1.82), (1760, 2.70)]): place(b, bell(f), tt, 0.55 if k < 3 else 0.4, (-0.3, 0.0, 0.3, 0.0)[k])
out['B'] = b
# C: cinematic
c = np.zeros((int(3.8 * SR), 2)); r = riser(1.0); place(c, np.stack([r, r[::-1] * 0 + r], 1), 0.06, 0.55)
place(c, sub_boom(1.4), 1.06, 0.8)
place(c, reverb(shift(B1, A4_FIX - 3), 2.2, 0.38), 1.06, 1.0)                  # F#4: deep, big dog
for f in (440, 554.37, 659.25): place(c, bell(f, 2.2), 1.08, 0.35)
place(c, pad(2.6, [220, 277.18, 329.63, 440], 0.05, 1.8), 1.06, 0.5)
for k, (f, tt) in enumerate([(1760, 1.6), (2217.46, 2.7)]): place(c, bell(f), tt, 0.3, (-0.3, 0.3)[k])
out['C'] = c
# D: the piano logo as it is, then ONE bark (tuned to A4, the logo's key) after the piano has died away
d = np.zeros((int(3.9 * SR), 2)); place(d, piano, 0.0, 1.0)
place(d, reverb(shift(B1, A4_FIX), 1.4, 0.22), 1.70, 0.34)   # (quieter, about -8 dB vs the first version) near the end of the 3rd note, while it still rings
out['D'] = d
for k, x in out.items():
    x = lufs_norm(x, TARGET); fade = int(0.25 * SR); x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    write(f'audio/logo_bark_{k}.wav', x)
print('ok', {k: round(len(v) / SR, 2) for k, v in out.items()})
