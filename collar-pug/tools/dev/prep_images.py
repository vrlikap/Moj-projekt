#!/usr/bin/env python3
"""Prepare every image for the collar / leash-tug video (pug, Beijing) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading)."""
import os
from PIL import Image, ImageFilter
U = '/root/.claude/uploads/878178ae-729f-5ebc-98fa-c808c9a19d05/'
SRC = {
    'hook':    U + 'f9115c37-image.jpg',   # leash yanked up in a hutong lane, pug's head pulled back, eyes wide
    'eyes':    U + '09b51bc4-image.jpg',   # close portrait, leash tight above, big eyes, collar with gold buckle
    'pull':    U + '7cf42b55-image.jpg',   # side view, pug pulls forward on the collar, bicycle on the grey brick wall
    'jerk':    U + 'e503efe0-image.jpg',   # owner jerks the leash, pug's front paws lift, red lanterns
    'harness': U + 'a310d80d-image.jpg',   # Y-harness, leash clipped on the back, park with ginkgo, willows and a pavilion
    'tag':     U + 'afe9db42-image.jpg',   # sitting in a siheyuan courtyard, collar with a blank gold tag + harness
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
