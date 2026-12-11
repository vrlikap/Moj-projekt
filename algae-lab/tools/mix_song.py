#!/usr/bin/env python3
"""Mix for the sniffing video (Chihuahua) -> audio/mix.mp3 (length = voice + 4.2 s logo tail).
- bed: audio/song.mp3 ('Motivational Inspiring Piano', Pixabay, Good_B_Music) from 31.11 s, so its full-band entry (33.94 s)
   lands on the catch "It can change..." (2.57 s); the quiet break before it sits under the hook;
   ducked under the voice (sidechain), ~3 dB lower than test mix 5;
  fades out in 0.35 s right after the last word ("safe").
- logo: audio/logo_sound_bark.wav (Dog Imperium sonic signature: 'Elegant piano logo' + ONE quiet bark near the end of the last note; the plain piano is audio/logo_sound.mp3),
  starts 0.08 s after the logo begins, ~3 dB below the voice section.
- final loudness -14 LUFS, true peak -1.5 dBTP."""
import json, subprocess, os
TAIL, FPS = 4.2, 30
VO = json.load(open('audio/cues.json'))['duration']
T_END = round((VO + TAIL) * FPS) / FPS
LOGO_T = float(os.environ.get("LOGO_T", "36.24"))   # last word "safe." ends 36.22 (TEMPO 1.10)
BED_DB = float(os.environ.get("BED_DB", "-25.0"))   # used part -9.0 LUFS -> -20 LUFS, -9 dB, then -6 dB more, then +1 dB "za zub" (user-tuned level)
SONG_OFF = float(os.environ.get("SONG_OFF", "31.11"))   # full-band entry 33.94 s -> catch "It" at 2.83 s (TEMPO 1.10)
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
