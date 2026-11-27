#!/usr/bin/env python3
"""Mix voice + song -> audio/mix.mp3 (length = voice + TAIL).
Song drop lands on the catch ("That calm isn't recovery"); song ducks under the voice but stays audible,
comes back up for the logo, fades at the end. Without audio/song.mp3 the mix is voice only.
Env: SONG_DROP=<sec in song> (else auto-detected as the biggest energy jump), SONG_DB (bed level, default -15)."""
import os, json, subprocess, re
import numpy as np
TAIL = 4.2
cues = json.load(open('audio/cues.json'))
VO = cues['duration']; T_END = round((VO + TAIL) * 30) / 30
CATCH = cues['phrases'][3]['s'] - 0.09 - 0.06            # cut to the catch scene
song = 'audio/song.mp3'
def run(a): subprocess.run(a, check=True)
if not os.path.exists(song):
    run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/vo.wav', '-af', f'apad,atrim=0:{T_END},loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-b:a', '192k', 'audio/mix.mp3'])
    print(f'NO SONG (audio/song.mp3 missing) -> voice-only mix, {T_END:.2f}s'); raise SystemExit
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', song, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32)
if 'SONG_DROP' in os.environ: drop = float(os.environ['SONG_DROP'])
else:
    win = 4000; e = np.array([np.sqrt(np.mean(x[i:i + win] ** 2) + 1e-9) for i in range(0, len(x) - win, win // 4)])
    db = 20 * np.log10(e); jump = db[8:] - np.array([db[i - 8:i].mean() for i in range(8, len(db))])
    lim = min(len(jump), int(60 * 8000 / (win // 4)))
    drop = (np.argmax(jump[:lim]) + 8) * (win // 4) / 8000
off = drop - CATCH                                         # seconds of song to skip (negative = delay)
SDB = float(os.environ.get('SONG_DB', '-15'))
pre = f"atrim=start={off}," if off > 0 else f"adelay={int(-off * 1000)}|{int(-off * 1000)},"
up = VO + 0.1
fc = (f"[1:a]{pre}asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume={SDB}dB,"
      f"volume='if(gt(t,{up}),{10 ** (6 / 20):.3f},1)':eval=frame,afade=t=out:st={T_END - 1.3}:d=1.3[song];"
      f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad,atrim=0:{T_END},asplit=2[vo][key];"
      f"[song][key]sidechaincompress=threshold=0.04:ratio=5:attack=25:release=350:makeup=1[duck];"
      f"[vo][duck]amix=inputs=2:normalize=0,atrim=0:{T_END},loudnorm=I=-14:TP=-1.5:LRA=11[out]")
run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/vo.wav', '-i', song, '-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-b:a', '192k', 'audio/mix.mp3'])
print(f'song drop @ {drop:.2f}s in song -> lands at {CATCH:.2f}s in video; mix {T_END:.2f}s')
