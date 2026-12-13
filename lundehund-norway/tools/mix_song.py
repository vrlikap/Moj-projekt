#!/usr/bin/env python3
"""Mix for the Rhodesian Ridgeback video (Pasmine Imperija) -> audio/mix.mp3 (length = voice + 4.2 s logo tail).
- bed: audio/song.mp3 ('Breaking news suspense', Pixabay, delosound; the danger-series song) from its start, as in the tick, puddle and collar videos;
   ducked under the voice (sidechain); fades out in 0.35 s right after the last word ("safe").
- logo: audio/logo_sound_bark.wav (Dog Imperium sonic signature: 'Elegant piano logo' + ONE quiet bark near the end of the last note; the plain piano is audio/logo_sound.mp3),
  starts 0.08 s after the logo begins, ~3 dB below the voice section.
- final loudness -14 LUFS, true peak -1.5 dBTP."""
import json, subprocess, os
TAIL, FPS = 4.2, 30
VO = json.load(open('audio/cues.json'))['duration']
T_END = round((VO + TAIL) * FPS) / FPS
LOGO_T = float(os.environ.get("LOGO_T", "33.26"))   # last word "breed." ends 33.235 (v7: vet sentence replaced); must match scenes.js
BED_DB = float(os.environ.get("BED_DB", "-19.0"))   # "Nature Report" (The_Mountain, Pixabay) is 2.5 LU louder than Target Lock over the used part -> same felt level
SONG_OFF = float(os.environ.get("SONG_OFF", "19.33"))   # "Nature Report": the full beat enters at 21.88 s and lands on the catch "And (that's not a mistake)" at 2.55 s (Target Lock was 12.56, saved in audio/v2_targetlock/)
import os
LOGO_DB = float(os.environ.get('LOGO_DB', '-10.2'))   # 'Elegant piano logo' (Universfield, Pixabay): 3 notes on ring start / ring / logo reveal
LOGO_FILE = os.environ.get('LOGO_FILE', 'audio/logo_sound_bark.wav')
OUT = os.environ.get('OUT', 'audio/mix.mp3')
fc = (f"[1:a]atrim={SONG_OFF}:{SONG_OFF + LOGO_T},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,"
      f"volume={BED_DB}dB,afade=t=out:st={LOGO_T - 0.35:.2f}:d=0.35[bed];"
      f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={LOGO_DB}dB,"
      f"afade=t=in:d=0.01,adelay={int((LOGO_T + 0.08) * 1000)}|{int((LOGO_T + 0.08) * 1000)}[logo];"
      f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad,atrim=0:{T_END},asplit=2[vo][key];"
      f"[bed][key]sidechaincompress=threshold=0.04:ratio=5:attack=25:release=350[duck];"
      f"[vo][duck][logo]amix=inputs=3:normalize=0,atrim=0:{T_END},loudnorm=I=-14:TP=-1.5:LRA=11[out]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/vo.wav', '-i', 'audio/song.mp3', '-i', LOGO_FILE,
                '-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-b:a', '192k', OUT], check=True)
print(f'mix {T_END:.2f}s: voice + song bed (ducked) + logo sound @ {LOGO_T}s')
