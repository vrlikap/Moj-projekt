#!/usr/bin/env python3
"""Mix for the Basenji video (Pasmine Imperija) -> audio/mix.mp3 (length = voice + 4.2 s logo tail).
- bed: audio/song.mp3 (v15 = v13: 'Epic Opener Trailer', Hot_Dope, Pixabay 125629; PaulYudin 'Epic Cinematic Trailer' (v2-v11, v14) is in audio/v2_paulyudin/, v1 'Nature Report' in audio/v1_naturereport/) from SONG_OFF;
   ducked under the voice (sidechain); fades out in 0.35 s right after the last word ("safe").
- logo: audio/logo_sound_bark.wav (Dog Imperium sonic signature: 'Elegant piano logo' + ONE quiet bark near the end of the last note; the plain piano is audio/logo_sound.mp3),
  starts 0.08 s after the logo begins, ~3 dB below the voice section.
- final loudness -14 LUFS, true peak -1.5 dBTP."""
import json, subprocess, os
TAIL, FPS = 4.2, 30
VO = json.load(open('audio/cues.json'))['duration']
T_END = round((VO + TAIL) * FPS) / FPS
LOGO_T = float(os.environ.get("LOGO_T", "35.68"))   # last word "breed." ends 35.66; must match scenes.js
BED_DB = float(os.environ.get("BED_DB", "-27.6"))   # v16: climax section is -5.5 LUFS (4.6 dB louder than PaulYudin -10.1), so -23.0 - 4.6 keeps the level the user set in v7
SONG_OFF = float(os.environ.get("SONG_OFF", "76.63"))   # v16 Hot_Dope: user "Triba nac zvuk di je odma ton": at 21.45 (v12-v15) the melody drops out for the first 1.3 s (only low drums, a phone plays nothing); now the climax section after the big slam at 75.6 s: melody (>400 Hz) present the whole time, the downbeat at 78.08 s lands on the catch "So" at 1.45 s, continuous to the logo (song 112.3 s, section lasts to 114.3 s)
# v8: user: "Muzika krene sekundu posli" -> under the ducked bed that quiet stretch was inaudible, so the music seemed to start only at the slam.
# Fix: the bed opens with the full-energy bars just before the quiet stretch (song 44.47-45.85) and cuts straight to 46.97,
# so music plays from the first frame and the slam (47.04) still lands at 1.45 s, on the catch. HEAD=0 restores v2-v7.
HEAD = os.environ.get("HEAD", "0")   # v11+: no cut (user on v10: "izgleda ko da je kidano"); the v8/v10 cut was for the PaulYudin track only
# v9: user: "Ne odma sa zvukon" -> the music must NOT start together with the voice: silent for the first second,
# fades in from IN_T over 0.15 s, the slam still lands on the catch "So" (1.45 s). IN_T=0 = music from frame 0 (v2-v7).
IN_T = float(os.environ.get("IN_T", "0"))
# v10: user: "Pa nisi napravija nista" -> v7/v8/v9 sounded the same at the start: under the dense voice the ducked bed at -23 dB was buried,
# so the music was heard only from the slam. The head (0 .. a1-a0) is lifted by HEAD_DB so the music is heard from the first frame.
HEAD_DB = float(os.environ.get("HEAD_DB", "6.0"))   # only used when HEAD is on
# v11: no cut: the song plays on from SONG_OFF untouched, and its quiet stretch before the slam is lifted with a smooth gain curve
# (0 dB for the first 0.3 s, rising to +LIFT_DB by 0.8 s, held, back to 0 dB in the 30 ms before the slam at 1.47 s), so the music
# is heard from the first frame and flows into the slam on "So". LIFT_DB=0 = v7/v9 start.
LIFT_DB = float(os.environ.get("LIFT_DB", "0"))   # v14: 0 (the un-ducked start makes the lift unnecessary; v11 used 10)
# v13: user: "Opet na pocetku nema zvuka daj da krene uz govor" -> the hook voice runs without a pause until "bark." (1.3 s), so the
# sidechain held the music down the whole time and it was only heard on the catch (that is why v7-v12 all "started late").
# Fix: no ducking at the start: the un-ducked bed plays until DUCK_A, then crossfades into the ducked bed by DUCK_B.
DUCK_A = float(os.environ.get("DUCK_A", "1.45"))   # the catch "So"
DUCK_B = float(os.environ.get("DUCK_B", "3.0"))
START_DB = float(os.environ.get("START_DB", "0"))   # level of the un-ducked start relative to the bed
import os
LOGO_DB = float(os.environ.get('LOGO_DB', '-10.2'))   # 'Elegant piano logo' (Universfield, Pixabay): 3 notes on ring start / ring / logo reveal
LOGO_FILE = os.environ.get('LOGO_FILE', 'audio/logo_sound_bark.wav')
OUT = os.environ.get('OUT', 'audio/mix.mp3')
if HEAD != "0":
    a0, a1, b0 = map(float, HEAD.split(':'))
    src = (f"[1:a]asplit=2[s1][s2];[s1]atrim={a0}:{a1},asetpts=PTS-STARTPTS,volume={HEAD_DB}dB,afade=t=out:st={a1 - a0 - 0.012:.3f}:d=0.012[h1];"
           f"[s2]atrim={b0}:{b0 + LOGO_T - (a1 - a0)},asetpts=PTS-STARTPTS,afade=t=in:d=0.012[h2];[h1][h2]concat=n=2:v=0:a=1,")
else:
    g = 10 ** (LIFT_DB / 20)
    lift = (f"volume='if(lt(t,0.3),1,if(lt(t,0.8),pow(10,{LIFT_DB}*(t-0.3)/0.5/20),if(lt(t,1.44),{g:.4f},"
            f"if(lt(t,1.47),{g:.4f}-{g - 1:.4f}*(t-1.44)/0.03,1))))':eval=frame," if LIFT_DB else "")
    src = f"[1:a]atrim={SONG_OFF}:{SONG_OFF + LOGO_T},asetpts=PTS-STARTPTS,{lift}"
fc = (f"{src}aformat=sample_rates=48000:channel_layouts=stereo,"
      f"volume={BED_DB}dB,{f'afade=t=in:st={IN_T}:d=0.15,' if IN_T > 0 else ''}afade=t=out:st={LOGO_T - 0.35:.2f}:d=0.35[bed];"
      f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={LOGO_DB}dB,"
      f"afade=t=in:d=0.01,adelay={int((LOGO_T + 0.08) * 1000)}|{int((LOGO_T + 0.08) * 1000)}[logo];"
      f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad,atrim=0:{T_END},asplit=2[vo][key];"
      + (f"[bed]asplit=2[bd][bu];[bd][key]sidechaincompress=threshold=0.04:ratio=5:attack=25:release=350,"
         f"volume='if(lt(t,{DUCK_A}),0,if(lt(t,{DUCK_B}),(t-{DUCK_A})/{DUCK_B - DUCK_A:.3f},1))':eval=frame[bd2];"
         f"[bu]volume='{10 ** (START_DB / 20):.4f}*if(lt(t,{DUCK_A}),1,if(lt(t,{DUCK_B}),1-(t-{DUCK_A})/{DUCK_B - DUCK_A:.3f},0))':eval=frame[bu2];"
         f"[bd2][bu2]amix=inputs=2:normalize=0[duck];" if DUCK_A > 0 else
         f"[bed][key]sidechaincompress=threshold=0.04:ratio=5:attack=25:release=350[duck];") +
      f"[vo][duck][logo]amix=inputs=3:normalize=0,atrim=0:{T_END},loudnorm=I=-14:TP=-1.5:LRA=11[out]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/vo.wav', '-i', 'audio/song.mp3', '-i', LOGO_FILE,
                '-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-b:a', '192k', OUT], check=True)
print(f'mix {T_END:.2f}s: voice + song bed (ducked) + logo sound @ {LOGO_T}s')
