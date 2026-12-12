#!/usr/bin/env python3
"""Prepare every image for the Rhodesian Ridgeback video (Pasmine Imperija; Zimbabwe easter egg) -> media/out/<key>.jpg (1080x1920).
Natural colours (no grading)."""
import os
from PIL import Image, ImageFilter
SRC = {   # originals kept in ref/img/ (ChatGPT images, 9:16); old versions in ref/img/old/
    'hook':     'ref/img/1_hook.jpg',      # dog in savanna grass at dawn, looks back over its shoulder, lioness lying far behind (side-on version: old/1_hook_v1_sideon.jpg)
    'pack':     'ref/img/2_pack.jpg',      # three Ridgebacks from behind hold a crouching lioness at bay (main dog with collar in the middle)
    'ridge':    'ref/img/3_ridge.jpg',     # top-down: dog lies on red earth, ridge with two whorls behind the shoulders
    'rocks':    'ref/img/4_rocks.jpg',     # dog on granite balancing rocks (Matobo) at golden hour
    'portrait': 'ref/img/5_portrait.jpg',  # close portrait, savanna and acacias behind
    'puppy':    'ref/img/6_puppy.jpg',     # puppy by the roots of a baobab
    'run':      'ref/img/7_run.jpg',       # woman jogs with the dog on a red trail, Victoria Falls mist in the distance
    'baobab':   'ref/img/8_baobab.jpg',    # dog lies under a huge baobab at golden hour
    'sunset':   'ref/img/9_sunset.jpg',    # dog sits on a rock, savanna sunset, acacia silhouettes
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
