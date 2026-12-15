#!/usr/bin/env python3
"""Spectrogram strip with word boundaries for visual QA.
Usage: python3 tools/dev/spec.py audio/vo.wav audio/words.json T0 T1 out.png"""
import sys, json, subprocess
import numpy as np
from PIL import Image, ImageDraw
wav, wj, t0, t1, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
SR, HOP = 16000, 80
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-to', str(t1), '-i', wav, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
n = (len(x) - 512) // HOP
fr = np.lib.stride_tricks.as_strided(x, (n, 512), (4 * HOP, 4))
S = np.log(np.abs(np.fft.rfft(fr * np.hanning(512), axis=1))[:, :200] ** 2 + 1e-9)
S = (S - S.min()) / (S.max() - S.min()); S = np.clip((S - 0.35) / 0.65, 0, 1)
img = Image.fromarray((S.T[::-1] * 255).astype(np.uint8)).convert('RGB').resize((n * 2, 300))
d = ImageDraw.Draw(img)
pps = img.width / (t1 - t0)
for w in json.load(open(wj))['words']:
    if t0 <= w['start'] <= t1:
        x0 = (w['start'] - t0) * pps
        d.line([(x0, 0), (x0, 300)], fill=(255, 200, 0), width=1)
        d.text((x0 + 2, 4), w['w'], fill=(255, 255, 255))
img.save(out); print(out, img.size)
