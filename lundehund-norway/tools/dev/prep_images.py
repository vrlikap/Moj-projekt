#!/usr/bin/env python3
"""Prepare every image for the Norwegian Lundehund video (Pasmine Imperija; Norway / Lofoten easter egg) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading)."""
import os
from PIL import Image, ImageFilter
SRC = {   # v2 (close-up concept): ChatGPT images 9:16 756x1344 in ref/img/v2/; v1 images stay in ref/img/; real paw photo (reference only) in ref/
    'hook':    'ref/img/v2/1_hook.jpg',     # dog stands facing the camera on a rock, front paws with six toes
    'cliff':   'ref/img/v2/2_cliff.jpg',    # side view on the cliff edge, two puffins, sea far below
    'paws2':   'ref/img/v2/3a_paws.jpg',    # both front paws close-up on wet rock (six toes each)
    'paw':     'ref/img/v2/3_paw.jpg',      # one front paw, extreme close-up (six toes)
    'flat':    'ref/img/v2/4_flat.jpg',     # lies flat, front legs out to the sides, fjord behind
    'ears':    'ref/img/v2/5_ears.jpg',     # head close-up, ears
    'neck':    'ref/img/v2/6_neck.jpg',     # sits, head tilted far back, looking up at gulls
    'nets':    'ref/img/v2/7_nets.jpg',     # sits next to a rack with drying fishing nets
    'vet':     'ref/img/v2/8_vet.jpg',      # vet feels the belly, red rorbu through the window
    'puffins': 'ref/img/v2/9_puffins.jpg',  # lies among puffins, golden evening light
    'sunset':  'ref/img/v2/10_sunset.jpg',  # from behind on a cliff edge, low sun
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
