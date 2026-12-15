# GrabCut outline of an object in media/out/<key>.jpg inside a pixel rectangle (1080x1920 coords);
# prints the outline as normalised image points for scenes.js and saves a check image.
# usage: python3 tools/dev/outline_mask.py <key> x0 y0 x1 y1 [check.png] [eps] [bridge]
# bridge: columns of an occluding post 'a-b,c-d' (px), optionally only in rows 'a-b@y0-y1': inside them a pixel belongs to the object only if the object is on BOTH sides (outline runs across the post)
import cv2, numpy as np, sys
k = sys.argv[1]; x0, y0, x1, y1 = map(int, sys.argv[2:6]); chkp = sys.argv[6] if len(sys.argv) > 6 else '/tmp/chk.png'; eps = float(sys.argv[7]) if len(sys.argv) > 7 else 4.0
im = cv2.imread(f'media/out/{k}.jpg'); H, W = im.shape[:2]
pad = 40; X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)
crop = im[Y0:Y1, X0:X1].copy(); S = 2
big = cv2.resize(crop, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
mask = np.zeros(big.shape[:2], np.uint8); rect = ((x0 - X0) * S, (y0 - Y0) * S, (x1 - x0) * S, (y1 - y0) * S)
bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(big, mask, rect, bg, fg, 8, cv2.GC_INIT_WITH_RECT)
m = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
if len(sys.argv) > 8:
    for r in sys.argv[8].split(','):
        cols, _, rows = r.partition('@'); a, b = [int((int(v) - X0) * S) for v in cols.split('-')]; a = max(a, 1); b = min(b, m.shape[1] - 2)
        r0, r1 = ([max(0, int((int(v) - Y0) * S)) for v in rows.split('-')] if rows else (0, m.shape[0]))   # optional row range 'a-b@y0-y1'
        both = (m[r0:r1, a - 1] > 0) & (m[r0:r1, b + 1] > 0); m[r0:r1, a:b + 1] = np.where(both[:, None], 255, 0).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
c = cv2.approxPolyDP(c, eps, True)[:, 0, :]
chk = big.copy(); cv2.polylines(chk, [c.astype(np.int32)], True, (0, 0, 255), 3); cv2.imwrite(chkp, chk)
out = [[(x / S + X0) / W, (y / S + Y0) / H] for x, y in c]
print(len(out)); print(', '.join(f'[{x:.4f}, {y:.4f}]' for x, y in out))
