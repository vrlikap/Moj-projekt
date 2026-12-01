# Dog Imperium: puddles and leptospirosis (English Springer Spaniel, England)

A vertical TikTok video: 1080×1920 at 30 fps, about 36.8 s long. That is 32.6 s of voice plus a 4.2 s logo ending.

The video uses the same engine as `tears-shiba/`: Canvas2D and WebGL2 in a single `preview.html` page, which also exports the MP4 in the browser.

Facts come from three sources:
- AVMA: leptospirosis, with its client brochure;
- Cornell Riney Canine Health Center: canine leptospirosis;
- PDSA: leptospirosis in dogs.

What they establish:
- Rats and other wild animals carry the bacteria in their urine.
- Dogs catch it from contaminated still water, by drinking or through cuts.
- It attacks the kidneys and the liver, and it is zoonotic.
- A vaccine exists. Ask your vet.

The two photos with a boot brand label use cleaned copies from `ref/`. In each, the label was removed by cloning the same boot's rubber from just below it.

To rebuild and check the video, run these commands in order:

```
NOISE=-36 TEMPO=1.20 python3 tools/tighten.py audio/vo_orig.mp3
FA_LANG=en-us python3 tools/dev/falign.py audio/vo.wav script.txt > audio/words.json
python3 tools/refine.py
python3 tools/dev/prep_images.py
python3 tools/mix_song.py          # 'Breaking news suspense' (danger series) + logo sound
python3 tools/assemble_src.py && node build.mjs
node qa/cues.mjs && KEY=0.0 node qa/qa.mjs full && node tools/dev/export_test.mjs
```
