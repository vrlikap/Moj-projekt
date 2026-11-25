#!/usr/bin/env python3
"""Rough depth maps for 2.5D parallax (no AI model available): golden-fur colour segmentation
(largest component, holes filled, feathered) + a ground gradient. -> media/out/NN_d.png (540x960, grey).
Only for images where the dog separates cleanly from the background."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
CFG = {  # image: (ground horizon v, fur hue range deg, min sat, seed point inside the dog)
    '01': (0.50, (10, 50), 0.14, (0.50, 0.46)),
    '08': (0.60, (16, 46), 0.30, (0.50, 0.68)),
    '10': (0.68, (14, 48), 0.22, (0.50, 0.55)),
    '06': (0.70, (16, 44), 0.34, (0.80, 0.62)),
}
for k in (sys.argv[1:] or CFG):
    hz, (h0, h1), smin, seed = CFG[k]
    im = Image.open(f'media/out/{k}.jpg').convert('RGB').resize((540, 960), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255
    hsv = np.asarray(im.convert('HSV')).astype(np.float32) / 255
    hue = hsv[..., 0] * 360; sat = hsv[..., 1]; val = hsv[..., 2]
    m = (hue >= h0) & (hue <= h1) & (sat >= smin) & (val > 0.22)
    m = nd.binary_opening(m, iterations=2); m = nd.binary_closing(m, iterations=6)
    lab, n = nd.label(m); sizes = nd.sum(m, lab, range(1, n + 1))
    sy, sx = int(seed[1] * 960), int(seed[0] * 540)
    win = lab[sy - 20:sy + 20, sx - 20:sx + 20]; ids = [i for i in np.unique(win) if i]
    keep = np.isin(lab, ids)
    keep = nd.binary_fill_holes(nd.binary_closing(keep, iterations=10))
    fg = nd.gaussian_filter(keep.astype(np.float32), 5)
    v = np.linspace(0, 1, 960)[:, None] * np.ones((1, 540))
    ground = np.clip((v - hz) / (1 - hz), 0, 1) * 0.45
    d = np.maximum(ground, fg * 0.95)
    Image.fromarray((d * 255).astype(np.uint8)).save(f'media/out/{k}_d.png', optimize=True)
    print(k, 'fg pixels', int(keep.sum()), 'components', ids)
