#!/usr/bin/env python3
"""Prepare every image for the Basenji video (Pasmine Imperija; Africa, Congo rainforest / Ituri easter egg) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading). 3:4 images (oldest, yodel, ringing, heat, fence, comments) are cropped with CROPX."""
import os
from PIL import Image, ImageFilter
SRC = {
    'hook':     'ref/img/01_hook.jpg',      # stands on the red-earth path, facing the camera, wooden bell on a braided cord
    'oldest':   'ref/img/02_oldest.jpg',    # sits on a huge mossy buttress root, profile (3:4)
    'peoples':  'ref/img/03_peoples.jpg',   # Mbuti hunter in bark cloth with bow, from behind, dog trots beside him
    'yodel':    'ref/img/04_yodel.jpg',     # head close-up, mouth open (3:4)
    'bell':     'ref/img/05_bell.jpg',      # hunter's hands tie the wooden bell around the dog's neck
    'ringing':  'ref/img/06_ringing.jpg',   # dog lunges through the undergrowth, blue duiker leaps away (3:4)
    'cat':      'ref/img/07_cat.jpg',       # lies in front of a leaf hut, licks its front paw
    'heat':     'ref/img/08_heat.jpg',      # forest camp at dusk, campfire (3:4)
    'today':    'ref/img/09_today.jpg',     # present-day hunter in a t-shirt with a bow, village huts
    'fence':    'ref/img/10_fence.jpg',     # jumps up at a tall stick fence, bird on top (3:4)
    'lead':     'ref/img/11_lead.jpg',      # walks toward the camera on a brown leather lead, a hand holds it
    'comments': 'ref/img/12_comments.jpg',  # portrait, head tilted, bell fixed to the wooden cowbell (3:4)
    'follow':   'ref/img/13_follow.jpg',    # ending: on the path, looks back over its shoulder
}
CROPX = {'oldest': 0.45, 'yodel': 0.5, 'ringing': 0.6, 'heat': 0.47, 'fence': 0.52, 'comments': 0.45}
os.makedirs('media/src', exist_ok=True); os.makedirs('media/out', exist_ok=True)
def fit(im, cx=0.5):
    W, H = 1080, 1920; s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l = min(max(round(im.width * cx - W / 2), 0), im.width - W); t = (im.height - H) // 2
    return im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(1.4, 45, 2))
for k, f in SRC.items():
    im = Image.open(f).convert('RGB'); im.save(f'media/src/{k}.jpg', quality=95)
    fit(im, CROPX.get(k, 0.5)).save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
print('done:', sorted(os.listdir('media/out')))
