#!/usr/bin/env python3
"""Prepare every image for the Norwegian Lundehund video (Pasmine Imperija; Norway / Lofoten easter egg) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading)."""
import os
from PIL import Image, ImageFilter
SRC = {   # originals kept in ref/img/ (ChatGPT images, 9:16 756x1344); old versions in ref/img/old/; real breed photo for ChatGPT in ref/
    'hook':    'ref/img/1_hook.jpg',      # dog on a mossy rock at the cliff edge, puffins, Lofoten peaks
    'cliff':   'ref/img/2_cliff.jpg',     # wide: tiny dog on a ledge of a huge sea cliff, seabirds
    'crack':   'ref/img/3_crack.jpg',     # dog noses into a crack between wet rocks, puffins
    'paws':    'ref/img/4_paws.jpg',      # front paws on wet stone, collar at the top
    'flat':    'ref/img/5_flat.jpg',      # dog lies flat on a granite slab, front legs spread
    'ears':    'ref/img/6_ears.jpg',      # head portrait, windy coast
    'hamlet':  'ref/img/7_hamlet.jpg',    # red turf-roof boathouses, stockfish racks, snowy peak
    'nets':    'ref/img/8_nets.jpg',      # dog alone on a rocky shore by a net rack, dusk
    'vet':     'ref/img/9_vet.jpg',       # vet examines the dog, red rorbu on stilts through the window
    'puffins': 'ref/img/10_puffins.jpg',  # dog sits among puffins, golden Arctic night
    'sunset':  'ref/img/11_sunset.jpg',   # dog from behind on a cliff, midnight sun
}
CROPX = {}
os.makedirs('media/src', exist_ok=True); os.makedirs('media/out', exist_ok=True)
def fit(im, cx=0.5):
    W, H = 1080, 1920; s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l = min(max(round(im.width * cx - W / 2), 0), im.width - W); t = (im.height - H) // 2
    return im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(1.4, 45, 2))
for k, f in SRC.items():
    if not os.path.exists(f): print('MISSING', f, '-> placeholder from hook'); f = SRC['hook']
    im = Image.open(f).convert('RGB'); im.save(f'media/src/{k}.jpg', quality=95)
    out = fit(im, CROPX.get(k, 0.5))
    out.save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
print('done:', sorted(os.listdir('media/out')))
