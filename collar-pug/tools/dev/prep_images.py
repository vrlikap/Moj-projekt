#!/usr/bin/env python3
"""Prepare every image for the collar / leash-tug video (pug, Beijing) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading)."""
import os
from PIL import Image, ImageFilter
U = '/root/.claude/uploads/878178ae-729f-5ebc-98fa-c808c9a19d05/'
SRC = {
    'hook':    U + '6f5ac95c-image.jpg',   # low, close shot on a Great Wall walkway: battlements beside the pug, one watchtower behind (subtle easter egg), leash up to the owner
    'eyes':    U + '92658234-image.jpg',   # close portrait, leash tight above, big eyes, collar with gold buckle, red lantern bokeh in a hutong
    'pull':    U + '68c78a6b-image.jpg',   # side view, pug pulls forward on the collar along the palace moat, willows, red lanterns, corner tower
    'jerk':    U + '30741fcb-image.jpg',   # owner jerks the leash by the red palace wall with yellow tiles, ginkgo leaves
    'harness': U + 'a310d80d-image.jpg',   # Y-harness, leash clipped on the back, park with ginkgo, willows and a pavilion
    'tag':     U + 'baf8ffcd-image.jpg',   # siheyuan: red pillars, lanterns, persimmon tree, moon gate; collar with a blank gold tag + harness
    'loose':   U + '25c8b743-image.jpg',   # owner stands still, leash hangs in a loose U, pug looks up
    'sunset':  U + '7959b1f8-image.jpg',   # happy pug in the harness by the Forbidden City moat, corner tower at sunset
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
print('done:', sorted(os.listdir('media/out')))
