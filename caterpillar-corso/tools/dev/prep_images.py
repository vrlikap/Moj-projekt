#!/usr/bin/env python3
"""Prepare every image for the pine processionary caterpillar video (serijal 1; cane corso, Italy) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading). Sources are 9:16 (756x1344) or 3:4 (864x1152); a 3:4 image is cover-fitted and XO picks
the horizontal position of the 9:16 window (0 = left edge, 0.5 = centre, 1 = right edge)."""
import os
from PIL import Image, ImageFilter
SRC = {
    'hook':  'ref/img/01_hook.jpg',    # the corso sniffs the caterpillar line on a sandy path under stone pines
    'lick':  'ref/img/02_lick.jpg',    # (3:4) the corso lies and licks its front paw
    'nest':  'ref/img/03_nest.jpg',    # the corso looks up at a white silky nest in a stone pine
    'line':  'ref/img/04_line.jpg',    # (3:4) the caterpillar line crosses the path, the corso walks toward it
    'macro': 'ref/img/05_macro.jpg',   # (3:4) the corso's nose over one caterpillar
    'mouth': 'ref/img/06_mouth.jpg',   # the owner kneels and checks the dog's mouth
    'lead':  'ref/img/07_lead.jpg',    # the owner walks the corso on a lead, Colosseum and stone pines behind (Rome)
    'rinse': 'ref/img/08_rinse.jpg',   # the owner in blue gloves rinses the dog's mouth with a bottle, stone farmhouse
    'vet':   'ref/img/09_vet.jpg',     # (3:4) vet examines the mouth; window: Florence Cathedral dome and Giotto's bell tower
    'pisa':  'ref/img/10_sit.jpg',     # the corso sits in front of the Leaning Tower of Pisa
    'sea':   'ref/img/11_sea.jpg',     # (3:4) owner and dog walk away under stone pines toward the sea
}
FLIP = set()
XO = {'line': 0.4, 'sea': 0.46}
# SKY: (s, d) -> the band 0..s px (in the 1080x1920 frame) is stretched to 0..s+d, so the picture moves d px down (room for the text above the dog's head); the bottom d px fall off
SKY = {}
os.makedirs('media/src', exist_ok=True); os.makedirs('media/out', exist_ok=True)
def fit(im, xo=0.5):
    W, H = 1080, 1920
    s = max(W / im.width, H / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l = round((im.width - W) * xo); t = (im.height - H) // 2
    return im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(1.4, 45, 2))
def sky(im, s, d):
    out = Image.new('RGB', im.size); out.paste(im.crop((0, 0, im.width, s)).resize((im.width, s + d), Image.LANCZOS), (0, 0))
    out.paste(im.crop((0, s, im.width, im.height - d)), (0, s + d)); return out
for k, f in SRC.items():
    im = Image.open(f).convert('RGB')
    if k in FLIP: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im.save(f'media/src/{k}.jpg', quality=95)
    o = fit(im, XO.get(k, 0.5))
    if k in SKY: o = sky(o, *SKY[k])
    o.save(f'media/out/{k}.jpg', quality=90, optimize=True, progressive=True)
print('done:', sorted(os.listdir('media/out')))
