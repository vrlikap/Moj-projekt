#!/usr/bin/env python3
"""Prepare every image for the blue-green algae video (chocolate Labrador, Newfoundland) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading)."""
import os
from PIL import Image, ImageFilter
SRC = {   # originals kept in ref/img/ (ChatGPT images, 9:16); old versions in ref/img/old/
    'hook':   'ref/img/1_hook.jpg',     # dog wades into a Newfoundland lake, green algae in front, small moose on the far shore (no-moose version: old/1_hook_v1_nomoose.jpg)
    'lick':   'ref/img/2_lick.jpg',     # wet dog on pink granite licks its front leg, green algae flecks on the fur
    'cove':   'ref/img/3_cove.jpg',     # warm still cove, green algae swirls in front, dog on the granite behind
    'look':   'ref/img/4_look.jpg',     # dog looks down into clear-looking water, its reflection, small loon on the far lake (no-loon version: old/4_look_v1_noloon.jpg)
    'dock':   'ref/img/5_dock.jpg',     # owner leans over the water on an old dock, dog beside him, red cedar canoe (no-canoe version: old/5_dock_v1_nocanoe.jpg)
    'paint':  'ref/img/6_paint.jpg',    # owner's hand holds the dog back by the collar, algae like spilled green paint, foam
    'rinse':  'ref/img/7_rinse.jpg',    # v5: owner kneels and rinses the dog's back with a garden hose by a red clapboard cabin
    'vet':    'ref/img/8_vet.jpg',      # vet examines the dog, St. John's jellybean row houses through the window
    'swim':   'ref/img/9_swim.jpg',     # happy dog swims in the clear fjord of Gros Morne (Western Brook Pond)
    'follow': 'ref/img/10_follow.jpg',  # dog sits on coastal rocks at sunset, white lighthouse with a red top  # v6: icebergs on the horizon (Iceberg Alley, Newfoundland)
}
CROPX = {}   # horizontal centre of the 9:16 crop for 3:4 sources (default: middle)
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
