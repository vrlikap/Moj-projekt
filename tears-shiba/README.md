# Dog Imperium: tears of joy (Shiba Inu, Japan)

A vertical TikTok video: 1080×1920 at 30 fps, about 37.9 s long. That is 33.7 s of voice plus a 4.2 s logo ending.

The video uses the same engine as `tick-dalmatian/`: Canvas2D and WebGL2 in a single `preview.html` page, which also exports the MP4 in the browser.

Source study: Murata, Kikusui et al., *Current Biology*, 2022. Dogs' tear volume rose when they were reunited with their owner, but not with familiar non-owners. Oxytocin eye drops also raised tear volume. In a separate test, people rated photos of dogs with artificial tears more positively.

To rebuild and check the video, run these commands in order:

```
NOISE=-36 TEMPO=1.20 python3 tools/tighten.py audio/vo_orig.mp3
FA_LANG=en-us python3 tools/dev/falign.py audio/vo.wav script.txt > audio/words.json
python3 tools/refine.py            # caption groups + FIX -> audio/cues.json + tools/src_parts/beats.js
python3 tools/dev/prep_images.py   # all images -> media/out (natural colours; blurred+darkened only behind the photo cards)
python3 tools/mix_song.py          # voice + song ('Infinity Love' from 2.0 s: its hit lands on the catch) + logo sound
python3 tools/assemble_src.py && node build.mjs
node qa/cues.mjs && KEY=0.0 node qa/qa.mjs full && node tools/dev/export_test.mjs
```
