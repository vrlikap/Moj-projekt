#!/usr/bin/env python3
"""Forced alignment: espeak-ng synthesis of the script + DTW on MFCCs against the real voice.
Usage: FA_LANG=en-us python3 tools/dev/falign.py audio/vo.wav script.txt > audio/words.json
Each word gets start/end (s) and 'cost' (mean DTW distance; high cost = maybe not spoken).
Boundaries are snapped to the nearest energy dip (+-50 ms) of the real voice."""
import os, sys, re, json, subprocess, tempfile
import numpy as np
from scipy.fft import dct
from scipy.io import wavfile
from scipy.signal import get_window

LANG = os.environ.get('FA_LANG', 'en-us')
SR, HOP, WIN = 16000, 160, 400

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def melfb(n=40, nfft=512):
    hz = lambda m: 700 * (10 ** (m / 2595) - 1); mel = lambda h: 2595 * np.log10(1 + h / 700)
    pts = hz(np.linspace(mel(60), mel(7600), n + 2)); bins = np.floor((nfft + 1) * pts / SR).astype(int)
    fb = np.zeros((n, nfft // 2 + 1))
    for i in range(1, n + 1):
        a, b, c = bins[i - 1], bins[i], bins[i + 1]
        fb[i - 1, a:b] = (np.arange(a, b) - a) / max(1, b - a); fb[i - 1, b:c] = (c - np.arange(b, c)) / max(1, c - b)
    return fb
FB = melfb()

def feats(x):
    x = np.append(x[0], x[1:] - 0.97 * x[:-1])
    n = 1 + max(0, (len(x) - WIN) // HOP)
    fr = np.lib.stride_tricks.as_strided(x, (n, WIN), (x.strides[0] * HOP, x.strides[0])) * get_window('hamming', WIN)
    p = np.abs(np.fft.rfft(fr, 512)) ** 2
    lm = np.log(p @ FB.T + 1e-8)
    m = dct(lm, type=2, axis=1, norm='ortho')[:, 1:14]
    d = np.gradient(m, axis=0)
    f = np.hstack([m, d])
    f = (f - f.mean(0)) / (f.std(0) + 1e-6)
    en = np.log(p.sum(1) + 1e-8)
    return f, en

def synth(word, speed):
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as t: path = t.name
    subprocess.run(['espeak-ng', '-v', LANG, '-s', str(speed), '-w', path, word], check=True)
    sr, y = wavfile.read(path); os.remove(path)
    y = y.astype(np.float32) / 32768
    # trim espeak's own silence
    idx = np.where(np.abs(y) > 0.01)[0]
    if len(idx): y = y[max(0, idx[0] - 40):idx[-1] + 40]
    n = int(len(y) * SR / sr)
    return np.interp(np.linspace(0, len(y) - 1, n), np.arange(len(y)), y).astype(np.float32)

def dtw(A, B):
    """A: synth frames (n,d), B: real frames (m,d). returns path list of (i,j)."""
    An = A / np.linalg.norm(A, axis=1, keepdims=True); Bn = B / np.linalg.norm(B, axis=1, keepdims=True)
    C = 1 - An @ Bn.T
    n, m = C.shape
    D = np.full((n, m), np.inf); P = np.zeros((n, m), np.int8)
    S = np.cumsum(C[0]); D[0] = S
    for i in range(1, n):
        c = C[i]
        diag = np.full(m, np.inf); diag[1:] = D[i - 1, :-1]
        up = D[i - 1]
        A_ = c + np.minimum(diag, up)
        Sc = np.cumsum(c)
        E = np.minimum.accumulate(A_ - Sc)
        D[i] = E + Sc
    # backtrack
    i, j, path = n - 1, m - 1, []
    while i > 0 or j > 0:
        path.append((i, j))
        cands = []
        if i > 0 and j > 0: cands.append((D[i - 1, j - 1], i - 1, j - 1))
        if i > 0: cands.append((D[i - 1, j], i - 1, j))
        if j > 0: cands.append((D[i, j - 1], i, j - 1))
        _, i, j = min(cands)
    path.append((0, 0)); path.reverse()
    return path, C

def main():
    wav, txt = sys.argv[1], sys.argv[2]
    toks = re.findall(r"[A-Za-z0-9']+[.,:;?!]?", open(txt).read())
    words = [re.sub(r"[.,:;?!]$", '', t) for t in toks]
    real = load(wav)
    Fr, En = feats(real)
    dur_real = len(real) / SR
    speed = 175
    for _ in range(2):
        pieces, bounds, t = [], [], 0
        for w, tok in zip(words, toks):
            y = synth(w, speed)
            bounds.append((t, t + len(y))); pieces.append(y); t += len(y)
            gap = 0.16 if tok[-1] in '.?!:' else 0.07 if tok[-1] in ',;' else 0.0
            if gap: z = np.zeros(int(gap * SR), np.float32); pieces.append(z); t += len(z)
        syn = np.concatenate(pieces)
        ratio = (len(syn) / SR) / dur_real
        speed = int(speed * ratio)
    Fs, _ = feats(syn)
    path, C = dtw(Fs, Fr)
    s2r = {}
    for i, j in path: s2r.setdefault(i, []).append(j)
    def map_frame(i):
        i = min(max(i, 0), len(Fs) - 1); return int(np.median(s2r[i]))
    out = []
    for w, tok, (a, b) in zip(words, toks, bounds):
        fa, fb = a // HOP, max(a // HOP + 1, b // HOP)
        ra, rb = map_frame(fa), map_frame(fb)
        cost = float(np.mean([C[i, j] for i, j in path if fa <= i < fb])) if fb > fa else 1.0
        out.append({'w': w, 'tok': tok, 'fa': ra, 'fb': rb, 'cost': round(cost, 3)})
    # snap boundaries to energy dips +-5 frames
    def snap(f):
        lo, hi = max(0, f - 5), min(len(En) - 1, f + 5)
        return lo + int(np.argmin(En[lo:hi + 1]))
    for k, o in enumerate(out):
        o['start'] = round(snap(o['fa']) * HOP / SR, 3)
        o['end'] = round(snap(o['fb']) * HOP / SR, 3)
    for k in range(1, len(out)):
        if out[k]['start'] < out[k - 1]['end']: out[k]['start'] = out[k - 1]['end']
    for o in out: del o['fa'], o['fb']
    json.dump({'speed': speed, 'duration': round(dur_real, 3), 'words': out}, sys.stdout, indent=1)

main()
