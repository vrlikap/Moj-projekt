#!/usr/bin/env python3
"""Prepare every image for the puddle / leptospirosis video (English Springer Spaniel, England) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading). The two photos with a wellington-boot brand label use the cleaned copies in ref/
(label removed by cloning the same boot's rubber from just below it)."""
import os
from PIL import Image, ImageFilter
U = '/root/.claude/uploads/878178ae-729f-5ebc-98fa-c808c9a19d05/'
SRC = {  # key: path
    'drink':  U + '17f707ac-image.jpg',   # hook: springer lapping from a puddle on a country lane (dry stone wall, hedges, fields)
    'rat':    U + 'b0a856f6-image.jpg',   # brown rat drinking at a puddle by a farm gate and a stone barn wall
    'rain':   U + 'c8084805-image.jpg',   # springer in the doorway of a Cotswolds stone cottage with roses, rain on the lane
    'paw':    U + '00eefa0f-image.jpg',   # paw splashing into a muddy puddle
    'tired':  U + '49125dc0-image.jpg',   # tired springer on a rug in a cottage kitchen, untouched food bowl
    'towel':  'ref/towel_clean.jpg',      # owner holding the muddy paw in bare hands (boot label removed)
    'bodiam': U + '75e19adf-image.jpg',   # dry gravel path to Bodiam Castle: owner pours fresh water from a bottle into a bowl, springer drinks (old photo with the bag in the mud: b08b3802)
    'walk':   'ref/walk_clean.jpg',       # owner walking the springer past a puddle in a Cotswolds village (boot label removed)
    'vet':    U + '7caaaa78-image.jpg',   # vet examining the springer, owner beside it
    'happy':  U + '899a0eb8-image.jpg',   # happy springer on a wet footpath, puddle, sheep, stone walls, sun breaking through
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
# small asset: the puddle under the happy dog, for the question medallion
# side of the puddle: water + muddy edge, not the dog's reflection
Image.open('media/out/happy.jpg').crop((700, 1525, 1080, 1905)).resize((300, 300), Image.LANCZOS).save('media/out/puddle_thumb.jpg', quality=92)
print('done:', sorted(os.listdir('media/out')))
