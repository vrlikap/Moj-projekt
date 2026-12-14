#!/usr/bin/env python3
"""Prepare every image for the Doberman video (Pasmine Imperija; Europe, Thuringia / Apolda easter egg) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading). All sources are 9:16 (756x1344). CROP (l, t, w as fractions) trims anachronisms before scaling."""
import os
from PIL import Image, ImageFilter
SRC = {
    'hook':     'ref/img/01_hook.jpg',      # 1880s street at dusk: man with leather satchel, Doberman beside him
    'name':     'ref/img/02_name.jpg',      # close portrait on the same street
    'road':     'ref/img/03_road.jpg',      # autumn: man walks away down a muddy spruce-forest road with the satchel, dog beside him
    'watch':    'ref/img/04_watchman.jpg',  # autumn dusk square: man raises the lantern at a doorway, dog stares at it
    'pound':    'ref/img/05_pound.jpg',     # autumn dog pound: man crouches to mixed-breed dogs, Doberman stands beside
    'hill':     'ref/img/06_hill.jpg',      # hill above the town at sunrise, man small behind
    'hall':     'ref/img/07_townhall_clean.jpg', # dog sits before the old town hall, low angle
    'guam':     'ref/img/08_guam.jpg',      # 1944 jungle, Marine kneels with the leash
    'walk':     'ref/img/10_walk.jpg',      # modern forest-trail walk on the leash
    'family':   'ref/img/12_family.jpg',    # family living room, dog on the sofa
    'night':    'ref/img/13_night.jpg',     # woman walks home at night, dog on a short leash
    'follow':   'ref/img/14_steps.jpg',     # ending: dog on stone steps, golden hour
}
CROP = {}
os.makedirs('media/src', exist_ok=True); os.makedirs('media/out', exist_ok=True)
def fit(im, crop=None):
    W, H = 1080, 1920
    if crop: l, t, w = crop; im = im.crop((round(l * im.width), round(t * im.height), round((l + w) * im.width), round((t + w) * im.height)))
    s = max(W / im.width, H / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l = (im.width - W) // 2; t = (im.height - H) // 2
    return im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(1.4, 45, 2))
for k, f in SRC.items():
    im = Image.open(f).convert('RGB'); im.save(f'media/src/{k}.jpg', quality=95)
    fit(im, CROP.get(k)).save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
print('done:', sorted(os.listdir('media/out')))
