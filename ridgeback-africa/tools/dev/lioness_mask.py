# GrabCut segmentation of the lioness in media/out/pack.jpg, seeded with the hand-traced polygon;
# prints a smoothed outline (normalised image coords) for LIONESS in scenes.js and saves a check image
import cv2, numpy as np, re, sys
s = open('tools/src_parts/scenes.js').read()
pts = [tuple(map(float, m)) for m in re.findall(r'\[([0-9.]+), ([0-9.]+)\]', s[s.index('const LIONESS'):s.index('FX.pack')])]
im = cv2.imread('media/out/pack.jpg'); H, W = im.shape[:2]
x0, y0, x1, y1 = 610, 670, 820, 820
crop = im[y0:y1, x0:x1].copy(); S = 4
big = cv2.resize(crop, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
poly = np.array([[(x * W - x0) * S, (y * H - y0) * S] for x, y in pts], np.int32)
mask = np.full(big.shape[:2], cv2.GC_BGD, np.uint8)
cv2.fillPoly(mask, [poly], cv2.GC_PR_FGD)
er = np.zeros_like(mask); cv2.fillPoly(er, [poly], 1); er = cv2.erode(er, np.ones((25, 25), np.uint8)); mask[er == 1] = cv2.GC_FGD
dl = np.zeros_like(mask); cv2.fillPoly(dl, [poly], 1); dl = cv2.dilate(dl, np.ones((41, 41), np.uint8)); mask[(dl == 1) & (mask == cv2.GC_BGD)] = cv2.GC_PR_BGD
bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(big, mask, None, bg, fg, 8, cv2.GC_INIT_WITH_MASK)
m = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
c = cv2.approxPolyDP(c, 3.0, True)[:, 0, :]
chk = big.copy(); cv2.polylines(chk, [c.astype(np.int32)], True, (0, 0, 255), 2); cv2.imwrite(sys.argv[1] if len(sys.argv) > 1 else '/tmp/chk.png', chk)
out = [[(x / S + x0) / W, (y / S + y0) / H] for x, y in c]
print(len(out)); print(', '.join(f'[{x:.4f}, {y:.4f}]' for x, y in out))
