#!/usr/bin/env python3
"""Prepare every image for the sniffing video (Chihuahua, Mexico) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading)."""
import os
from PIL import Image, ImageFilter
SRC = {   # originals kept in ref/img/ (ChatGPT images, 9:16)
    'hook':    'ref/img/1_hook.jpg',       # Chihuahua-scale dog sniffing the curb (3:4, crop shifted right to keep both shoes; old: ref/img/old/1_hook_v1_big.jpg, 1_hook_v2_9x16.jpg), owner's linen trousers and sandals, bougainvillea, yellow and turquoise walls
    'pots':    'ref/img/2_pots.png',       # nose game, Chihuahua-scale dog: pots bigger than its head, tipped one over with the nose; Talavera fountain, cobalt wall, nopal, bougainvillea (old: ref/img/old/2_pots_v1_courtyard.jpg, 2_pots_v2_big.jpg)
    'heel':    'ref/img/3_heel.jpg',       # small dog walking beside the owner on a red leash (old: ref/img/old/3_heel_v1_big.jpg), plaza with fountain, arcades, jacarandas
    'bowl':    'ref/img/4_bowl.jpg',       # hacienda arcade, small dog stands away from the flower-pattern Talavera bowl (same bowl as the trot scene; old swirl bowl: ref/img/old/4_bowl_v1_swirl.jpg)
    'trot':    'ref/img/5_trot.jpg',       # low and close, nose in a SMALLER flower-pattern Talavera bowl (same size relative to the dog as in the test scene), tail up (big-bowl version: ref/img/old/5_trot_v2_bigbowl.jpg; same-framing shot: ref/img/old/5_trot_v1_samekadar.png)
    'jac':     'ref/img/6_jacaranda.jpg',  # owner stands still, loose red leash, dog sniffs the roots of a blooming jacaranda; ochre and coral houses (3:4 source, centre-cropped; old: ref/img/old/6_jacaranda_v1_wall.jpg, 6_jacaranda_v2_big.jpg)
    'agave':   'ref/img/7_alley.png',      # new route: steep stone stairway alley in Guanajuato, colourful houses, the dog sniffs geraniums in a terracotta pot (old agave path with a big dog: ref/img/old/7_agave_v1_big.jpg)
    'blanket': 'ref/img/8_blanket.jpg',    # at home: treat hidden behind a woven palm basket, the nose finds it; porch with Talavera plates, carved bench, arch with bougainvillea (old: ref/img/old/8_blanket_v1.jpg)
    'roof':    'ref/img/9_rooftop.jpg',    # rooftop at sunset, the dog sits and looks at the camera, domes and spires behind
}
CROPX = {'hook': 465/864}   # horizontal centre of the 9:16 crop for 3:4 sources (default: middle)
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
