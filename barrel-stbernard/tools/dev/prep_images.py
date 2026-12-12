#!/usr/bin/env python3
"""Prepare every image for the Saint Bernard video (Pasmine Imperija; Switzerland easter egg) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading)."""
import os
from PIL import Image, ImageFilter
SRC = {   # originals kept in ref/img/ (ChatGPT images); old versions in ref/img/old/
    'hook':     'ref/img/1_hook.jpg',      # St Bernard with a small barrel on its collar, snowy Swiss peaks (9:16)
    'nobarrel': 'ref/img/2_nobarrel.jpg',  # the same frame without the barrel and ring (9:16)
    'studio':   'ref/img/3_studio.jpg',    # painter's studio: canvas of the dog with a barrel, the real dog sits beside it (3:4)
    'hospice':  'ref/img/4_hospice.jpg',   # monk and dog walk in snow before the stone hospice by a frozen lake (9:16)
    'blizzard': 'ref/img/5_blizzard.jpg',  # dog leads through a blizzard, monk with a lantern behind, hospice in the mist (3:4)
    'museum':   'ref/img/6_museum.jpg',    # the dog mounted in an old glass case in a natural-history museum (9:16)
    'heli':     'ref/img/7_heli.jpg',      # dog sits in snow and watches a rescue helicopter (3:4, no markings)
    'summer':   'ref/img/8_summer.jpg',    # dog lies by a stream next to a chalet with geraniums, cows on the alp (9:16)
    'sunset':   'ref/img/9_sunset.jpg',    # dog sits on a snowy ridge, Matterhorn at sunset (3:4)
}
CROPX = {'studio': 0.55, 'blizzard': 0.49, 'heli': 0.30, 'sunset': 0.55}   # horizontal centre of the 9:16 crop for 3:4 sources
os.makedirs('media/src', exist_ok=True); os.makedirs('media/out', exist_ok=True)
def fit(im, cx=0.5):
    W, H = 1080, 1920; s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l = min(max(round(im.width * cx - W / 2), 0), im.width - W); t = (im.height - H) // 2
    return im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(1.4, 45, 2))
from PIL import ImageDraw
for k, f in SRC.items():
    if not os.path.exists(f): print('MISSING', f, '-> placeholder from hook'); f = SRC['hook']
    im = Image.open(f).convert('RGB'); im.save(f'media/src/{k}.jpg', quality=95)
    out = fit(im, CROPX.get(k, 0.5))
    if k == 'nobarrel':   # only the barrel area comes from image 2 (soft mask), the rest is exactly image 1 -> nothing else moves when the barrel vanishes
        hook = fit(Image.open(SRC['hook']).convert('RGB'))
        m = Image.new('L', (1080, 1920), 0); ImageDraw.Draw(m).ellipse((500, 950, 890, 1330), fill=255); m = m.filter(ImageFilter.GaussianBlur(28))
        out = Image.composite(out, hook, m)
    out.save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
print('done:', sorted(os.listdir('media/out')))
