#!/usr/bin/env python3
"""Quick voice fingerprint: median F0 (autocorrelation, voiced frames) and median spectral centroid.
Usage: python3 tools/dev/voice_id.py a.wav [b.wav ...]"""
import sys, subprocess, numpy as np
SR = 16000
for f in sys.argv[1:]:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    N, H = 1024, 256
    f0s, cents = [], []
    win = np.hanning(N)
    for i in range(0, len(x) - N, H):
        fr = x[i:i + N] * win
        if np.sqrt((fr ** 2).mean()) < 0.02: continue
        ac = np.correlate(fr, fr, 'full')[N - 1:]
        lo, hi = SR // 300, SR // 70
        k = lo + np.argmax(ac[lo:hi])
        if ac[k] / ac[0] > 0.5: f0s.append(SR / k)
        sp = np.abs(np.fft.rfft(fr)); fq = np.fft.rfftfreq(N, 1 / SR)
        cents.append((sp * fq).sum() / sp.sum())
    print(f'{f}: F0 {np.median(f0s):.0f} Hz, centroid {np.median(cents):.0f} Hz, voiced frames {len(f0s)}')
