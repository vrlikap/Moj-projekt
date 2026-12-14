# GrabCut segmentation of the bird on the fence in media/out/fence.jpg, seeded with a hand-traced polygon (image px);
# prints the outline(s) (normalised image coords) for BIRD in scenes.js and saves a check image (argv[1])
import cv2, numpy as np, sys
SEED = [(815, 160), (790, 172), (777, 196), (795, 193), (802, 220), (830, 237), (850, 243), (880, 236), (910, 225), (918, 205),
        (942, 242), (965, 270), (958, 276), (935, 255), (915, 230), (880, 205), (850, 175), (830, 162)]
im = cv2.imread('media/out/fence.jpg'); H, W = im.shape[:2]
x0, y0, x1, y1 = 750, 130, 1000, 300
crop = im[y0:y1, x0:x1].copy(); S = 4
big = cv2.resize(crop, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
poly = np.array([[(x - x0) * S, (y - y0) * S] for x, y in SEED], np.int32)
mask = np.full(big.shape[:2], cv2.GC_BGD, np.uint8)
cv2.fillPoly(mask, [poly], cv2.GC_PR_FGD)
er = np.zeros_like(mask); cv2.fillPoly(er, [poly], 1); er = cv2.erode(er, np.ones((21, 21), np.uint8)); mask[er == 1] = cv2.GC_FGD
dl = np.zeros_like(mask); cv2.fillPoly(dl, [poly], 1); dl = cv2.dilate(dl, np.ones((41, 41), np.uint8)); mask[(dl == 1) & (mask == cv2.GC_BGD)] = cv2.GC_PR_BGD
bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(big, mask, None, bg, fg, 8, cv2.GC_INIT_WITH_MASK)
m = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8))
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cs = sorted([c for c in cs if cv2.contourArea(c) > 400 * S], key=cv2.contourArea, reverse=True)
chk = big.copy()
for c in cs:
    c = cv2.approxPolyDP(c, 2.5, True)[:, 0, :]; cv2.polylines(chk, [c.astype(np.int32)], True, (0, 0, 255), 2)
    out = [[(x / S + x0) / W, (y / S + y0) / H] for x, y in c]
    print(len(out)); print('[' + ', '.join(f'[{x:.4f}, {y:.4f}]' for x, y in out) + ']')
cv2.imwrite(sys.argv[1] if len(sys.argv) > 1 else '/tmp/chk.png', chk)
