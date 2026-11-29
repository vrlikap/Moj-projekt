#!/usr/bin/env python3
"""Contact sheet of QA frames: python3 tools/dev/bigsheet.py qa/out/dir [cols] [prefix] -> qa/out/dir/sheet*.jpg"""
import sys, glob, os, re
from PIL import Image, ImageDraw
d = sys.argv[1]; cols = int(sys.argv[2]) if len(sys.argv) > 2 else 6; pre = sys.argv[3] if len(sys.argv) > 3 else ''
fs = sorted(glob.glob(os.path.join(d, pre + '*.jpg'))); fs = [f for f in fs if 'sheet' not in f]
TW = 300 if pre != 'f_' else 180; TH = TW * 16 // 9; per = cols * (3 if TW == 300 else 4)
for si in range(0, len(fs), per):
    chunk = fs[si:si + per]; rows = (len(chunk) + cols - 1) // cols
    sh = Image.new('RGB', (cols * TW, rows * (TH + 24)), (20, 16, 10)); dr = ImageDraw.Draw(sh)
    for k, f in enumerate(chunk):
        im = Image.open(f).convert('RGB').resize((TW, TH)); x, y = (k % cols) * TW, (k // cols) * (TH + 24)
        sh.paste(im, (x, y + 24))
        lab = os.path.basename(f)[:-4]
        m = re.match(r'f_(\d+)', lab)
        if m: lab = f'{int(m.group(1)) / 30:.2f}s'
        elif lab.startswith('k_'): lab = lab[2:].lstrip('0') + 's'
        dr.text((x + 6, y + 6), lab, fill=(241, 199, 91))
    out = os.path.join(d, f'sheet{pre}{si // per:02d}.jpg'); sh.save(out, quality=85); print(out, sh.size)
