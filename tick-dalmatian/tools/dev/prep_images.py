#!/usr/bin/env python3
"""Prepare every image for the tick video -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading). Only the backgrounds behind cards get the agreed blur + darkening."""
import os
from PIL import Image, ImageFilter, ImageDraw
U = '/root/.claude/uploads/878178ae-729f-5ebc-98fa-c808c9a19d05/'
SRC = {  # key: (file, horizontal centre of the crop in source px or None = centre)
    'run':    ('4fcb263f-image.jpg', None),   # dalmatian running through dry grass (late autumn)
    'tick':   ('209e3fd0-image.jpg', None),   # tick on dry grass blade
    'snow':   ('523b4f6a-image.jpg', None),   # owner + dalmatian, Dalmatian village + stone bell tower, late autumn, NO snow
    'grass':  ('e51c4265-image.jpg', None),   # dalmatian in grass (purple collar)
    'fog':    ('4723072f-image.jpg', None),   # dalmatian in a Mediterranean pine park, warm late-autumn afternoon (park scene + blurred backgrounds)
    'vet':    ('9225087f-image.jpg', 460),    # vet + dalmatian (3:4)
    'door':   ('a99c4db8-image.jpg', None),   # dalmatian at the door with leash
    'ear':    ('53ae750c-image.jpg', None),
    'toes':   ('fbb6b1ee-image.jpg', 470),    # (3:4)
    'armpit': ('04a802e6-image.jpg', None),
    'collar': ('60b1372e-image.jpg', None),
    'tired':  ('97db77af-image.jpg', None),
}
os.makedirs('media/src', exist_ok=True); os.makedirs('media/out', exist_ok=True)
def fit(im, cx):
    W, H = 1080, 1920; s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    c = im.width / 2 if cx is None else cx * s
    l = int(min(max(c - W / 2, 0), im.width - W)); t = (im.height - H) // 2
    return im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(1.4, 45, 2))
def blur_dark(im):
    """agreed look for backgrounds behind cards: strong blur + 42 % darker + soft vignette"""
    import numpy as np
    b = im.resize((1200, 2133), Image.LANCZOS).filter(ImageFilter.GaussianBlur(30)).crop((60, 106, 1140, 2026))
    a = np.asarray(b).astype(np.float32) * 0.58
    yy, xx = np.mgrid[0:1920, 0:1080]
    r = np.sqrt(((xx - 540) / 540) ** 2 + ((yy - 960) / 960) ** 2) / 1.414
    v = 1 - 0.55 * np.clip((r - 0.25) / 0.75, 0, 1) ** 1.5
    return Image.fromarray(np.clip(a * v[..., None], 0, 255).astype(np.uint8))
for k, (f, cx) in SRC.items():
    im = Image.open(U + f).convert('RGB'); im.save(f'media/src/{k}.jpg', quality=95)
    out = fit(im, cx); out.save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
for k, base in [('fog_blur', 'fog'), ('grass_blur', 'grass'), ('run_blur', 'run'), ('snow_blur', 'snow'), ('park_blur', 'fog')]:
    blur_dark(Image.open(f'media/out/{base}.jpg')).save(f'media/out/{k}.jpg', quality=88)
# small assets
tk = Image.open('media/out/tick.jpg'); tk.crop((371, 815, 711, 1155)).resize((300, 300), Image.LANCZOS).save('media/out/tick_thumb.jpg', quality=92)
sick = Image.open('media/src/tired.jpg').crop((170, 780, 750, 1160)); sick.resize((sick.width * 2, sick.height * 2), Image.LANCZOS).save('media/out/sick_inset.jpg', quality=92)
print('done:', sorted(os.listdir('media/out')))
