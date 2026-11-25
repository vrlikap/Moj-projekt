# Dog Imperium: antifreeze video

A vertical TikTok video (1080×1920, 30 fps, about 38.9 s). The engine is Canvas2D for the text and graphics and WebGL2 for the photos, all in one `preview.html` page. That page also exports the MP4 in the browser (WebCodecs + mp4-muxer).

## Pipeline (run from this folder)

```
NOISE=-36 TEMPO=1.20 python3 tools/tighten.py audio/vo_orig.mp3   # shorten pauses, speed up the voice
python3 tools/dev/fit_all.py                                       # media/src/NN.jpg -> media/out 1080x1920, natural colours
FA_LANG=en-us python3 tools/dev/falign.py audio/vo.wav script.txt > audio/words.json   # espeak-ng + DTW
python3 tools/dev/spec.py audio/vo.wav audio/words.json 8 14 spec.png                 # check boundaries on a spectrogram
python3 tools/refine.py        # FIX phrase starts -> audio/cues.json (on-screen text = what was spoken)
python3 tools/assemble.py      # cues -> tools/src_parts/beats.js
python3 tools/mix_song.py      # voice + audio/song.mp3 (drop on the catch, ducked) -> audio/mix.mp3
python3 tools/assemble_src.py && node build.mjs                   # -> preview.html
```

## QA

```
node qa/cues.mjs                                   # no word may be late (LEAD 0.09)
ONLY_KEY=1 KEY=0,4.75,12.6 node qa/qa.mjs key && python3 tools/dev/bigsheet.py qa/out/key 6 k_
KEY=0.0 node qa/qa.mjs full                        # whole video, per-frame jump analysis
node tools/dev/smooth.mjs 0 1.4                    # hook smoothness
node tools/dev/errs.mjs                            # page errors
```

## Sources (facts in the script)

- MSD Veterinary Manual: ethylene glycol (antifreeze) poisoning, for pet owners and for vets
- Merck Veterinary Manual: ethylene glycol toxicity overview
