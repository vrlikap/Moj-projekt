#!/usr/bin/env python3
"""Mix for the Basenji video (Pasmine Imperija) -> audio/mix.mp3 (length = voice + 4.2 s logo tail).
- bed: audio/song.mp3 (v2: 'Epic Cinematic Trailer', PaulYudin, Pixabay 162447; v1 'Nature Report' is in audio/v1_naturereport/) from SONG_OFF;
   ducked under the voice (sidechain); fades out in 0.35 s right after the last word ("safe").
- logo: audio/logo_sound_bark.wav (Dog Imperium sonic signature: 'Elegant piano logo' + ONE quiet bark near the end of the last note; the plain piano is audio/logo_sound.mp3),
  starts 0.08 s after the logo begins, ~3 dB below the voice section.
- final loudness -14 LUFS, true peak -1.5 dBTP."""
import json, subprocess, os
TAIL, FPS = 4.2, 30
VO = json.load(open('audio/cues.json'))['duration']
T_END = round((VO + TAIL) * FPS) / FPS
LOGO_T = float(os.environ.get("LOGO_T", "35.68"))   # last word "breed." ends 35.66; must match scenes.js
BED_DB = float(os.environ.get("BED_DB", "-23.0"))   # v7: user asked one more notch lower (-1 dB) than v6 (-22.0); v4/v5 -21.0, v2/v3 -19.0; "Epic Cinematic Trailer" used part -10.1 LUFS
SONG_OFF = float(os.environ.get("SONG_OFF", "45.57"))   # v2 "Epic Cinematic Trailer": music drops out 45.9-47.0 s (under "can't bark"), the slam at 47.05 s lands on the catch "So (its hunters gave it a bell)" at 1.48 s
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
