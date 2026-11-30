#!/usr/bin/env python3
"""Prepare every image for the tears-of-joy video (Shiba Inu, Japan) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading). Only the background behind the photo cards gets the agreed blur + darkening."""
import os
from PIL import Image, ImageFilter
U = '/root/.claude/uploads/878178ae-729f-5ebc-98fa-c808c9a19d05/'
SRC = {  # key: (file, horizontal centre of the crop in source px or None = centre)
    'hook':     ('d4e02bff-image.jpg', None),   # 1 NEW hook: owner's point of view in the doorway, happy dog with tears of joy, green collar
    'eyes':     ('afcea09f-image.jpg', None),   # close-up, eyes glossy, genkan lattice behind (eye-drops scene)
    'tatami':   ('a6ec6a01-image.jpg', None),   # 2 dog lying on tatami next to the owner reading
    'wait':     ('e4b66e03-image.jpg', None),   # 3 dog lying at an open window, chin on the sill, looking down a Kyoto lane to the Yasaka pagoda (old genkan photo: 4ec4ee41)
    'reunion':  ('eccfada1-image.jpg', None),   # 4 owner kneeling in the genkan, dog greeting her
    'neighbor': ('0d4dcd23-image.jpg', None),   # 5 calm dog with an older neighbour under the vermilion torii gates of a Kyoto shrine (old moss-garden photo: edcb5873)
    'gaze':     ('492dc4af-image.jpg', None),   # 6 dog and owner looking at each other on the engawa
    'dry':      ('285c841c-image.jpg', None),   # 7 portrait, dry eyes
    'wet':      ('046a944a-image.jpg', None),   # 8 same portrait, teary eyes
    'dry2':     ('1a469443-image.jpg', None),   # twist: HAPPY portrait (open mouth, ears up), dry eyes
    'wet2':     ('5fe08018-image.jpg', None),   # twist: the SAME photo, only the eyes wet with tears
    'dusk':     ('8ba7b6c7-image.jpg', None),   # 9 owner walking home at dusk, dog watching from the lattice window
    'closer':   ('1ab52cc9-image.jpg', None),   # 10 "even closer": owner sitting on a cushion on the veranda, arm around the dog, they look at each other (new, so it differs from 'reunion')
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
    # the upload folder only exists in the session that received the photos; later sessions rebuild from media/src
    im = Image.open(U + f).convert('RGB') if os.path.exists(U + f) else Image.open(f'media/src/{k}.jpg').convert('RGB')
    if os.path.exists(U + f): im.save(f'media/src/{k}.jpg', quality=95)
    out = fit(im, cx); out.save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
for k, base in [('tatami_blur', 'tatami')]:
    blur_dark(Image.open(f'media/out/{base}.jpg')).save(f'media/out/{k}.jpg', quality=88)
# small asset: the teary left eye of the hook photo for the question medallion
Image.open('media/out/eyes.jpg').crop((215, 805, 535, 1125)).resize((300, 300), Image.LANCZOS).save('media/out/eye_thumb.jpg', quality=92)
print('done:', sorted(os.listdir('media/out')))
