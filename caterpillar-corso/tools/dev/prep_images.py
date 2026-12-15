#!/usr/bin/env python3
"""Prepare every image for the Australian Cattle Dog video (Pasmine Imperija; Australia) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading). Sources are 9:16 (756x1344) or 3:4 (864x1152); a 3:4 image is cover-fitted and XO picks
the horizontal position of the 9:16 window (0 = left edge, 0.5 = centre, 1 = right edge)."""
import os
from PIL import Image, ImageFilter
SRC = {
    'hook':   'ref/img/01.jpg',   # the dog stands alert on red earth, Brahman cattle in dust behind, stockyard rails, gum trees
    'breed':  'ref/img/02.jpg',   # the dog sits under a big pale-barked gum tree
    'hall':   'ref/img/03.jpg',   # ~1840: a farmer on his horse (seen from behind) looks over green hills, slab homestead, cattle
    'smith':  'ref/img/04.jpg',   # ~1840: a shaggy old-type droving dog barks in a cow's face, cattle and rider behind
    'dingo':  'ref/img/05.jpg',   # a wild dingo in the red bush
    'heel':   'ref/img/06.jpg',   # ~1840: the dog nips a cow's heel in red dust, rider behind
    'bluey':  'ref/img/07.jpg',   # the dog lies on a farmhouse veranda (corrugated roof), cattle and gum trees behind
    'kids':   'ref/img/08.jpg',   # backyard: two children run, the dog herds them; rotary washing line (FLIPPED: the mask must be on the dog's left eye as everywhere else)
    'trust':  'ref/img/09.jpg',   # the dog sits on the veranda steps and looks into the camera, sunset
    'follow': 'ref/img/10.jpg',   # the dog runs toward the camera on a red dirt track at sunset
}
FLIP = {'kids'}
XO = {}
# SKY: (s, d) -> the band 0..s px (in the 1080x1920 frame) is stretched to 0..s+d, so the picture moves d px down (room for the text above the dog's head); the bottom d px fall off
SKY = {}
os.makedirs('media/src', exist_ok=True); os.makedirs('media/out', exist_ok=True)
def fit(im, xo=0.5):
    W, H = 1080, 1920
    s = max(W / im.width, H / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l = round((im.width - W) * xo); t = (im.height - H) // 2
    return im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(1.4, 45, 2))
def sky(im, s, d):
    out = Image.new('RGB', im.size); out.paste(im.crop((0, 0, im.width, s)).resize((im.width, s + d), Image.LANCZOS), (0, 0))
    out.paste(im.crop((0, s, im.width, im.height - d)), (0, s + d)); return out
for k, f in SRC.items():
    im = Image.open(f).convert('RGB')
    if k in FLIP: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im.save(f'media/src/{k}.jpg', quality=95)
    o = fit(im, XO.get(k, 0.5))
    if k in SKY: o = sky(o, *SKY[k])
    o.save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
print('done:', sorted(os.listdir('media/out')))
