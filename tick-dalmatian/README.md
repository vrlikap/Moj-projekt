# Dog Imperium: ticks when it gets cold (Dalmatian)

A vertical TikTok video (1080×1920, 30 fps, about 40.1 s: 35.9 s of voice plus a 4.2 s logo ending). It uses the same engine as `antifreeze-ad/`: Canvas2D + WebGL2 in one `preview.html` page, which also exports the MP4 in the browser.

```
NOISE=-36 TEMPO=1.20 python3 tools/tighten.py audio/vo_orig.mp3
FA_LANG=en-us python3 tools/dev/falign.py audio/vo.wav script.txt > audio/words.json
python3 tools/refine.py            # caption groups + FIX -> audio/cues.json + tools/src_parts/beats.js
python3 tools/dev/prep_images.py   # all images -> media/out (natural colours; blurred+darkened only behind cards)
python3 tools/mix_song.py          # voice (+ audio/song.mp3 if present)
python3 tools/assemble_src.py && node build.mjs
node qa/cues.mjs && KEY=0.0 node qa/qa.mjs full && node tools/dev/export_test.mjs
```

The approved scene mockups are in `ref/`.
