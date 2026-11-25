#!/usr/bin/env python3
"""Aux maps per image: R = rough depth for 2.5D parallax, G = motion mask (fur / tongue) for masked warps.
Rough depth maps for 2.5D parallax (no AI model available): golden-fur colour segmentation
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
MOTION = {  # image: (hue ranges, min sat, min val, seed, dilate) -> G channel
        '02': ([(285, 360), (0, 12)], 0.15, 0.25, (0.60, 0.52), (0.0, 1.0, 0.0, 0.62)),
    '05': ([(14, 44)], 0.38, 0.18, (0.58, 0.60), (0.0, 0.80, 0.47, 1.0)),
}
def segment(a_hsv, hues, smin, vmin, seed):
    hue = a_hsv[..., 0] * 360; sat = a_hsv[..., 1]; val = a_hsv[..., 2]
    m = np.zeros(hue.shape, bool)
    for h0, h1 in hues: m |= (hue >= h0) & (hue <= h1)
    m &= (sat >= smin) & (val > vmin)
    m = nd.binary_opening(m, iterations=2); m = nd.binary_closing(m, iterations=6)
    lab, n = nd.label(m)
    sy, sx = int(seed[1] * 960), int(seed[0] * 540)
    ids = [i for i in np.unique(lab[sy - 20:sy + 20, sx - 20:sx + 20]) if i]
    return nd.binary_fill_holes(nd.binary_closing(np.isin(lab, ids), iterations=10)), ids
for k in sorted(set(sys.argv[1:] or list(CFG) + list(MOTION))):
    im = Image.open(f'media/out/{k}.jpg').convert('RGB').resize((540, 960), Image.LANCZOS)
    hsv = np.asarray(im.convert('HSV')).astype(np.float32) / 255
    R = np.zeros((960, 540), np.float32); G = np.zeros((960, 540), np.float32)
    if k in CFG:
        hz, hr, smin, seed = CFG[k]
        keep, ids = segment(hsv, [hr], smin, 0.22, seed)
        fg = nd.gaussian_filter(keep.astype(np.float32), 5)
        v = np.linspace(0, 1, 960)[:, None] * np.ones((1, 540))
        R = np.maximum(np.clip((v - hz) / (1 - hz), 0, 1) * 0.45, fg * 0.95)
    if k in MOTION:
        hues, smin, vmin, seed, box = MOTION[k]
        keep, ids = segment(hsv, hues, smin, vmin, seed)
        yy, xx = np.mgrid[0:960, 0:540] / np.array([960., 540.])[:, None, None]
        keep &= (xx >= box[0]) & (xx <= box[1]) & (yy >= box[2]) & (yy <= box[3])   # clip to the body part
        G = nd.gaussian_filter(keep.astype(np.float32), 7)
    out = np.stack([R, G, np.zeros_like(R)], -1)
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(f'media/out/{k}_d.png', optimize=True)
    print(k, 'depth' if k in CFG else '', 'motion px', int((G > 0.5).sum()) if k in MOTION else 0)
