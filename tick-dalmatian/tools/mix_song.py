#!/usr/bin/env python3
"""Mix for the tick video -> audio/mix.mp3 (length = voice + 4.2 s logo tail).
- bed: audio/song.mp3 from its start, ducked under the voice (sidechain), ~3 dB lower than test mix 5;
  fades out in 0.35 s right after the last word ("safe").
- logo: audio/logo_sound.mp3 (Dog Imperium sonic signature), first 4.3 s, starts with the logo,
  ~3 dB below the voice section, fades out over its last second.
- final loudness -14 LUFS, true peak -1.5 dBTP."""
import json, subprocess
TAIL, FPS = 4.2, 30
VO = json.load(open('audio/cues.json'))['duration']
T_END = round((VO + TAIL) * FPS) / FPS
LOGO_T = 35.86                                   # must match scenes.js
fc = (f"[1:a]atrim=0:{LOGO_T},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-20:TP=-3,"
      f"volume=-9dB,afade=t=out:st={LOGO_T - 0.35:.2f}:d=0.35[bed];"
      f"[2:a]atrim=0:4.3,asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=-14dB,"
      f"afade=t=in:d=0.02,afade=t=out:st=3.3:d=0.95,adelay={int((LOGO_T - 0.03) * 1000)}|{int((LOGO_T - 0.03) * 1000)}[logo];"
      f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad,atrim=0:{T_END},asplit=2[vo][key];"
      f"[bed][key]sidechaincompress=threshold=0.04:ratio=5:attack=25:release=350[duck];"
      f"[vo][duck][logo]amix=inputs=3:normalize=0,atrim=0:{T_END},loudnorm=I=-14:TP=-1.5:LRA=11[out]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/vo.wav', '-i', 'audio/song.mp3', '-i', 'audio/logo_sound.mp3',
                '-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-b:a', '192k', 'audio/mix.mp3'], check=True)
print(f'mix {T_END:.2f}s: voice + song bed (ducked) + logo sound @ {LOGO_T}s')
