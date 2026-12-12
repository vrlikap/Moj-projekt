# outline of an object against blue sky in media/out/<key>.jpg (pixel rect, 1080x1920): everything that is not sky-blue
# usage: python3 tools/dev/sky_mask.py <key> x0 y0 x1 y1 check.png
import cv2, numpy as np, sys
k = sys.argv[1]; x0, y0, x1, y1 = map(int, sys.argv[2:6])
im = cv2.imread(f'media/out/{k}.jpg'); H, W = im.shape[:2]
c = im[y0:y1, x0:x1].astype(int); b, g, r = c[..., 0], c[..., 1], c[..., 2]
sky = (b > r + 45) & (b > g + 8)
m = np.where(sky, 0, 255).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cc = max(cs, key=cv2.contourArea)
cc = cv2.approxPolyDP(cc, 2.0, True)[:, 0, :]
chk = im[y0:y1, x0:x1].copy(); cv2.polylines(chk, [cc.astype(np.int32)], True, (0, 0, 255), 2); cv2.imwrite(sys.argv[6], chk)
print(len(cc)); print(', '.join(f'[{(x + x0) / W:.4f}, {(y + y0) / H:.4f}]' for x, y in cc))
