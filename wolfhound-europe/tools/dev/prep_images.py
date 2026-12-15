#!/usr/bin/env python3
"""Prepare every image for the Irish Wolfhound video (Pasmine Imperija; Europe, Ireland easter egg) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading). Sources are 9:16 (756x1344) or 3:4 (864x1152); a 3:4 image is cover-fitted and XO picks
the horizontal position of the 9:16 window (0 = left edge, 0.5 = centre, 1 = right edge)."""
import os
from PIL import Image, ImageFilter
SRC = {
    'hook':   'ref/img/01.jpg',   # 3:4  Glendalough-style round tower, green valley, dog on a grassy rise
    'size':   'ref/img/02.jpg',   # 9:16 dog stands on its hind legs, taller than the man, white thatched cottage
    'king':   'ref/img/03.jpg',   # 3:4  stone hall: a servant brings two hounds to the king on his throne
    'cashel': 'ref/img/04.jpg',   # 9:16 Rock of Cashel on its hill, hunters, sheep, a wolf; the dog runs
    'last':   'ref/img/05.jpg',   # 3:4  1786: man in a tricorn hat with the dog, the last wolf on the ridge, heather at sunset
    'gone':   'ref/img/06.jpg',   # 9:16 the dog lies alone before an abandoned thatched cottage, grey day
    'graham': 'ref/img/07.jpg',   # 3:4  Captain Graham kneels with puppies in a stone stable yard, the dog beside him
    'home':   'ref/img/08.jpg',   # 9:16 cottage room: a little girl strokes the dog on the rug by the fireplace
    'chase':  'ref/img/09.jpg',   # 3:4  Cliffs of Moher: the dog chases a hare
    'fence':  'ref/img/10.jpg',   # 9:16 owner at the gate, the dog trots inside the fenced paddock
    'couch':  'ref/img/11.jpg',   # 3:4  the dog stretched over the whole couch, the owner laughs with a cup of tea
    'follow': 'ref/img/12.jpg',   # 9:16 ending: the dog on a lane, cottage and round tower behind
}
XO = {'last': 0.68}
# SKY: (s, d) -> the band 0..s px (in the 1080x1920 frame) is stretched to 0..s+d, so the picture moves d px down (room for the text above the dog's head); the bottom d px fall off
SKY = {'size': (360, 70)}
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
    im = Image.open(f).convert('RGB'); im.save(f'media/src/{k}.jpg', quality=95)
    o = fit(im, XO.get(k, 0.5))
    if k in SKY: o = sky(o, *SKY[k])
    o.save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
print('done:', sorted(os.listdir('media/out')))
