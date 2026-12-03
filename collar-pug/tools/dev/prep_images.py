#!/usr/bin/env python3
"""Prepare every image for the nose-print video (Siberian Husky, Chukotka, Siberia) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading)."""
import os
from PIL import Image, ImageFilter
U = '/root/.claude/uploads/878178ae-729f-5ebc-98fa-c808c9a19d05/'
SRC = {
    'nose':    U + 'a6542b2e-image.jpg',   # hook: macro of the nose with snowflakes, ice-blue eyes above
    'village': U + '5e16f692-image.jpg',   # husky standing in snow above a Chukotka village, frozen sea
    'profile': U + 'e3f3cbd6-image.jpg',   # three-quarter profile, nose texture, tundra
    'puppy':   U + '1c5b56ff-image.jpg',   # two-month-old puppy on a reindeer skin in a log house
    'card':    'ref/card_eyefix.jpg',      # (left eye was brown, right one almost white -> both recoloured the same light blue as in the other scenes; original ref/card_orig_browneye.jpg) vintage card with a nose print, oil lamp, fountain pen, husky behind
    'phone':   U + '9807d789-image.jpg',   # owner photographs the nose with a phone, colourful village houses
    'dab':     U + '28941f3b-image.jpg',   # owner presses paper to the nose (blue food colouring)
    'print':   U + '92f33c15-image.jpg',   # the blue nose print held next to the happy husky
    'sunset':  U + 'e8f49fda-image.jpg',   # husky on a snowy hill above the village and frozen sea at pink sunset
}
os.makedirs('media/src', exist_ok=True); os.makedirs('media/out', exist_ok=True)
def fit(im):
    W, H = 1080, 1920; s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l = (im.width - W) // 2; t = (im.height - H) // 2
    return im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(1.4, 45, 2))
for k, f in SRC.items():
    im = Image.open(f).convert('RGB'); im.save(f'media/src/{k}.jpg', quality=95)
    fit(im).save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
# small asset: the nose texture for the magnifier and the question medallion
Image.open('media/out/nose.jpg').crop((300, 760, 760, 1220)).resize((400, 400), Image.LANCZOS).save('media/out/nose_thumb.jpg', quality=92)
print('done:', sorted(os.listdir('media/out')))
