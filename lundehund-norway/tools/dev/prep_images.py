#!/usr/bin/env python3
"""Prepare every image for the Norwegian Lundehund video (Pasmine Imperija; Norway / Lofoten easter egg) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading)."""
import os
from PIL import Image, ImageFilter
SRC = {   # v4 (real-looking orange Lundehund, six toes): ChatGPT images in ref/img/v4/ (cliff and ears are 3:4 -> CROPX); paw close-ups stay from v2
    'hook':    'ref/img/v4/1_hook_b.jpg',   # stands facing the camera on a wet rock, six toes on both front paws
    'cliff':   'ref/img/v4/2_cliff.jpg',    # side view on a grassy cliff edge, two puffins lower right (3:4)
    'paws2':   'ref/img/v2/3a_paws.jpg',    # both front paws close-up on wet rock (six toes each)
    'paw':     'ref/img/v2/3_paw.jpg',      # one front paw, extreme close-up (six toes)
    'flat':    'ref/img/v4/4_flat.jpg',     # lies flat, front legs out to the sides, fjord behind
    'ears':    'ref/img/v4/5_ears.jpg',     # head close-up, red rorbu behind (3:4)
    'neck':    'ref/img/v4/6_neck.jpg',     # sits, head bent far back, looking up at gulls
    'nets':    'ref/img/v4/7_nets.jpg',     # stands on a wooden pier by a pile of nets and a boat, rorbu behind
    'kin':     'ref/img/v4/10_follow_stand_spare.jpg',  # v7 (replaces the vet image with bad toes): stands facing the camera on a rock, pier with nets, rorbu, mountain
    'puffins': 'ref/img/v4/9_puffins.jpg',  # lies on a flat rock, paws in front, three puffins, golden light 
    'follow':  'ref/img/v4/10_follow.jpg', # ending: trots toward the camera on a gravel path, red rorbu, fjord and mountains behind
}
CROPX = {'cliff': 0.58, 'ears': 0.58}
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
