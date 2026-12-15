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
    'hill':     'ref/img/06_hill.jpg',      # Wartburg on its wooded hill (autumn mist); dog on a mossy rock, the man sits on a stone wall writing notes
    'hall':     'ref/img/07_townhall_clean.jpg', # dog sits before the old town hall, low angle
    'guam':     'ref/img/08_guam.jpg',      # 1944 jungle, Marine kneels with the leash
    'walk':     'ref/img/10_walk.jpg',      # Cologne, Deutz riverbank: the man walks the dog on the leash, cathedral and Hohenzollern bridge across the Rhine
    'family':   'ref/img/12_family.jpg',    # family living room, dog on the sofa
    'night':    'ref/img/13_night.jpg',     # woman walks home at night, dog on a short leash
    'follow':   'ref/img/14_steps.jpg',     # ending: dog on stone steps, golden hour
}
CROP = {}
# SKY: (s, d) -> the empty sky band 0..s px (in the 1080x1920 frame) is stretched to 0..s+d, so the picture moves d px down (room for the text above the Wartburg); the bottom d px fall off
SKY = {'hill': (360, 180)}
os.makedirs('media/src', exist_ok=True); os.makedirs('media/out', exist_ok=True)
def fit(im, crop=None):
    W, H = 1080, 1920
    if crop: l, t, w = crop; im = im.crop((round(l * im.width), round(t * im.height), round((l + w) * im.width), round((t + w) * im.height)))
    s = max(W / im.width, H / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l = (im.width - W) // 2; t = (im.height - H) // 2
    return im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(1.4, 45, 2))
def sky(im, s, d):
    out = Image.new('RGB', im.size); out.paste(im.crop((0, 0, im.width, s)).resize((im.width, s + d), Image.LANCZOS), (0, 0))
    out.paste(im.crop((0, s, im.width, im.height - d)), (0, s + d)); return out
for k, f in SRC.items():
    im = Image.open(f).convert('RGB'); im.save(f'media/src/{k}.jpg', quality=95)
    o = fit(im, CROP.get(k))
    if k in SKY: o = sky(o, *SKY[k])
    o.save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
print('done:', sorted(os.listdir('media/out')))
