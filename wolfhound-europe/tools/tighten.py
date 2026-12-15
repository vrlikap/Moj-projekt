#!/usr/bin/env python3
"""Tighten a voice-over: shorten long pauses, then speed up.
Usage: NOISE=-36 TEMPO=1.20 KEEP=0.22 python3 tools/tighten.py audio/vo_orig.mp3
Writes audio/vo.wav, audio/vo.mp3 and audio/tighten_map.json (orig->new time map)."""
import os, sys, json, subprocess, re
import numpy as np

src = sys.argv[1]
NOISE = float(os.environ.get('NOISE', '-36'))
TEMPO = float(os.environ.get('TEMPO', '1.20'))
KEEP = float(os.environ.get('KEEP', '0.22'))     # max pause kept (orig seconds)
MIND = float(os.environ.get('MIND', '0.12'))
SR = 44100
outdir = os.path.dirname(src) or '.'

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                     capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).copy()
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', f'silencedetect=noise={NOISE}dB:d={MIND}', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
starts = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]
dur = len(x) / SR
if len(ends) < len(starts):
    ends.append(dur)

# build keep-segments
segs, cur = [], 0.0
for s, e in zip(starts, ends):
    if s < 0.02:                          # leading silence -> keep 0.05
        cur = max(0.0, e - 0.05); continue
    if e >= dur - 0.02:                   # trailing silence -> keep 0.25
        segs.append((cur, min(dur, s + 0.25))); cur = None; break
    if e - s > KEEP:
        segs.append((cur, s + KEEP / 2)); cur = e - KEEP / 2
if cur is not None:
    segs.append((cur, dur))

fade = int(0.006 * SR)
parts, tmap, t_new = [], [], 0.0
for a, b in segs:
    seg = x[int(a * SR):int(b * SR)].copy()
    if len(seg) > 2 * fade:
        seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    parts.append(seg)
    tmap.append([round(a, 4), round(b, 4), round(t_new / TEMPO, 4)])
    t_new += (b - a)
y = np.concatenate(parts)
tmp = os.path.join(outdir, '_tight.f32')
y.astype(np.float32).tofile(tmp)
wav = os.path.join(outdir, 'vo.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', tmp,
                '-af', f'atempo={TEMPO}', '-ar', str(SR), wav], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-b:a', '192k', os.path.join(outdir, 'vo.mp3')], check=True)
os.remove(tmp)
json.dump({'tempo': TEMPO, 'segments': tmap}, open(os.path.join(outdir, 'tighten_map.json'), 'w'), indent=1)
print(f'orig {dur:.2f}s -> tightened {t_new:.2f}s -> tempo {t_new / TEMPO:.2f}s ({len(segs)} segments)')
