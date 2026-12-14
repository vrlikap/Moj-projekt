#!/usr/bin/env python3
"""Remove the modern white graffiti on the drainpipe (left) of ref/img/07_townhall.jpg -> ref/img/07_townhall_clean.jpg.
The pipe is vertical and clean above the graffiti, so the clean pipe strip above is copied down over it (soft top/bottom edges)."""
import numpy as np
from PIL import Image
im = np.asarray(Image.open('ref/img/07_townhall.jpg').convert('RGB')).astype(float); out = im.copy()
x0, x1, y0, y1, dy = 121, 140, 668, 812, 150
src = im[y0 - dy:y1 - dy, x0:x1]
a = np.ones((y1 - y0, 1, 1)); f = 10; a[:f, 0, 0] = np.linspace(0, 1, f); a[-f:, 0, 0] = np.linspace(1, 0, f)
ax = np.ones((1, x1 - x0, 1)); ax[0, :2, 0] = [0.35, 0.7]; ax[0, -2:, 0] = [0.7, 0.35]
w = a * ax; out[y0:y1, x0:x1] = w * src + (1 - w) * im[y0:y1, x0:x1]
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save('ref/img/07_townhall_clean.jpg', quality=96); print('ok')
