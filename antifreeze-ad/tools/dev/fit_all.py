#!/usr/bin/env python3
"""Fit every media/src/NN.jpg to 1080x1920 (cover crop, Lanczos, light unsharp) -> media/out/NN.jpg.
Natural colours: no grading, only resampling + mild sharpening to offset the upscale."""
import glob, os
from PIL import Image, ImageFilter
W, H = 1080, 1920
os.makedirs('media/out', exist_ok=True)
for f in sorted(glob.glob('media/src/[0-9][0-9].jpg')):
    im = Image.open(f).convert('RGB')
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    im = im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
    out = 'media/out/' + os.path.basename(f)
    im.save(out, quality=90, optimize=True, progressive=True)
    print(out, im.size, os.path.getsize(out) // 1024, 'KB')
