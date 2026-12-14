# Basenji (Afrika; serijal 4 Pasmine Imperija)

Hook: "This dog can't bark. So its hunters gave it a bell."
Easter egg: kišna šuma Ituri u Kongu (u glasu samo "Africa"; narod Mbuti smije).

## Glas
- `audio/vo_orig.mp3` = ElevenLabs Dean (pvc, s50, sim75, v4), 41,95 s.
- Nakon tighten (NOISE=-36, TEMPO=1.10): `audio/vo.wav`, 35,74 s. Video oko 39,9 s.
- Forced alignment (`audio/words.json`): svih 125 riječi izgovoreno, ništa preskočeno.

## Izvori
- AKC povijest: https://www.akc.org/expert-advice/dog-breeds/basenji-history/
- AKC Kongo: https://www.akc.org/expert-advice/dog-breeds/basenji-history-barkless-dog-congo/
- AKC barroo: https://www.akc.org/expert-advice/lifestyle/7-things-you-didnt-know-about-the-basenji/
- Basenji Club of America (lovačko zvono): https://basenji.org/african/Congo.htm
- Mbuti, drvena zvona na psima: https://repository.kulib.kyoto-u.ac.jp/dspace/bitstream/2433/67990/1/ASM_3_71.pdf
- Čisti se kao mačka: https://www.petmd.com/dog/breeds/basenji
- Tjeranje jednom godišnje: https://www.vetstreet.com/dogs/basenji, https://www.hillspet.com/dog-care/dog-breeds/basenji
- Lovački nagon, bijeg, povodac: Royal Canin, https://www.lemonade.com/pet/dog-breeds/basenji/
- Izbačeno: "1895" (slab izvor), grkljan kao razlog (nedokazano), lov mrežama (zvona potvrđena samo kod lova lukom).

## Status (stari)
- Referenca za ChatGPT: `ref/basenji_real.jpg` (prava fotka). Odbijena AI slika sa savanom i baobabom.
- Hook slika potvrđena: `ref/img/01_hook.jpg` (pravi basenji, zvono, kišna šuma, crvena zemlja).

## Verzija 1
- Artifact: https://claude.ai/artifact/SxjacNi6RwAQt3FTLCZ3Xr (preview.html, downloads). Izvoz: `export/basenji_v1.mp4` (39,93 s, 1080×1920).
- Motor kopiran iz `lundehund-norway/`. LOGO_T 35,68 (zadnja riječ "breed" završava 35,66); video 39,93 s.
- Glazba "Nature Report" (kao lundehund; korisnik ju je izabrao umjesto Target Locka), SONG_OFF 20,40: puni ritam (21,88 u pjesmi) pada na catch "So its hunters gave it a bell" (1,48 s). BED_DB −19,0. Zvuk loga `logo_sound_bark.wav`, LOGO_DB −10,2.
- Boje riječi: sve zlatne, ZELENO samo LEAD (rješenje). Puni efekt: BARK, BELL, YODELS, WOODEN BELLS, STILL (+ zeleni LEAD).
- Rez s hooka na drugu sliku pada na riječ "BASENJI" (cutW), da nišan na zvonu stigne triput trepnuti.
- Slike 3:4 (oldest, yodel, ringing, heat, fence, comments) izrezane na 9:16 (CROPX u `tools/dev/prep_images.py`).

### Scene
| # | Glas | Slika | Animacija |
|---|---|---|---|
| 1 | This dog can't bark. So its hunters gave it a bell. | hook: pas na crvenoj stazi, drveno zvono | medaljon sa zvučnim valovima (od kadra 0), zlatna kosa crta preko laveža na BARK; na catch postane zvono koje se njiše; nišan izleti i zaključa se na pravo zvono na BELL (3× trepne) |
| 2 | It's the Basenji, one of the oldest breeds on Earth. | sjedi na korijenu | pješčani sat (pijesak curi), bljesak na OLDEST |
| 3 | For thousands of years, it hunted with the forest peoples of Africa. | lovac Mbuti s lukom, pas pored | svitak se ispisuje na THOUSANDS → obris Afrike se iscrta i ispuni na AFRICA (bez zemlje) |
| 4 | Instead of barking, it yodels. It's called the barroo. | krupni kadar, usta otvorena | medaljon između ušiju: oštri lavež prekrižen na BARKING → glatki val na YODELS; zlatne note izlaze iz usta na YODELS i BARROO |
| 5 | Mbuti hunters hung wooden bells on their dogs. | ruke vežu zvono | medaljon sa zvonom koje se njiše na WOODEN BELLS; toplo svjetlo i iskre na pravom zvonu |
| 6 | The ringing drove animals out, and told the hunters where the dogs were. | pas juri, bježi plava dujker antilopa | zlatni zvučni lukovi iz pravog zvona; nišan na antilopi na ANIMALS; zlatna pribadača padne iznad psa na WHERE |
| 7 | It cleans itself like a cat. | liže šapu ispred kolibe od lišća | iskrice na šapi; medaljon mačke na CAT |
| 8 | And most females come into heat only once a year, like wolves. | logor s vatrom u sumrak | 12 točaka (mjeseci), samo jedna zasvijetli na ONCE A YEAR; postane vuk koji zavija s mjesecom na LIKE WOLVES |
| 9 | Some hunters still take it into the forest today. | današnji lovac u majici, selo | pravo zvono opet zazvoni (lukovi) na STILL |
| 10 | So it chases anything that moves, and escapes almost any fence. | skače na ogradu, ptica gore | nišan na ptici na MOVES; medaljon: zlatni pas preskoči ogradu na ESCAPES … FENCE |
| 11 | Keep it on a lead. | povodac, ruka drži | zlatna kvačica se iscrta od KEEP do LEAD; tekst lijevo da ne pokriva povodac |
| 12 | Would you want a dog that yodels? Tell me in the comments. | portret, nagnuta glava | "?" → oblačić na COMMENTS |
| 13 | And follow to meet the next breed. | odlazi stazom, gleda unatrag | FOLLOW → FOLLOWING, "?" na BREED |
| 14 | logo | | |

### QA
- cues: 125 riječi, vidljive 0,058–0,183 s prije izgovora, nijedna ne kasni.
- errs: samo GL upozorenja. smooth 0–1,4: 0 zamrznutih, bez skokova.
- Cijeli video: samo rezovi od 2–4 kadra; usporen zoom na kratkim scenama (lead 1,035, follow 1,03) jer je brzi zoom preko gustog lišća davao velike razlike među kadrovima.
- Tišina u miksu samo u repu loga (38,27–39,93). Glasnoća −14,7 LUFS.

## Verzija 2 (14. 12. 2026.)
- Samo glazba promijenjena (korisnik izabrao): "Epic Cinematic Trailer" (PaulYudin, Pixabay, https://pixabay.com/music/main-title-epic-cinematic-trailer-162447/), sada `audio/song.mp3`. Nature Report spremljen u `audio/v1_naturereport/song_naturereport.mp3` (+ stari miks `mix_v1.mp3`).
- SONG_OFF 45,57: glazba se utiša 45,9–47,0 s pjesme (pod "This dog can't bark."), udarac na 47,05 s pada na catch "So its hunters gave it a bell" (1,48 s). Drugo kratko utišavanje pjesme (77,5–78,0) pada na ~32 s videa ("Would you want a dog that yodels?").
- BED_DB −19,0 ostaje: korišteni dio pjesme −10,1 LUFS, isto kao Nature Report (−10,0).
- Miks: 39,93 s, −14,7 LUFS, tišina samo u repu loga (38,27–39,93). Scene, tekst i slike isti kao v1.
- Artifact isti link: https://claude.ai/artifact/SxjacNi6RwAQt3FTLCZ3Xr (verzija 2). Izvoz: `export/basenji_v2.mp4`.

## Verzija 3 (14. 12. 2026.)
Korisnik: mačka premalo vidljiva, "once a year" preprosto, ikona preskakanja ograde nepotrebna, ptičica u zlatne rubove.
- **cat:** medaljon s mačkom izlazi od "ITSELF" (prije tek na "CAT", vidio se ~0,5 s), sada >1 s; pop na "CAT" ostaje.
- **heat:** krug s 12 točkica zamijenjen crno-zlatnim KALENDAROM (`calendarIcon`: zlatno zaglavlje, dvije spirale, 12 mjeseci 4×3). Od "COME" zlatno svjetlo trči preko mjeseci i usporava (rulet), na "ONCE" stane na jednom (CAL_TARGET 6), koji se napuni zlatom, zasvijetli i iskri; ostalih 11 potamni. Na "LIKE" postaje vuk kao prije.
- **fence:** izbačen medaljon s psom koji preskače ogradu (i `fenceJumpIcon`). Nišan na ptici zamijenjen ZLATNIM OBRUBOM uz rubove ptice (`goldEdge`, isti stil kao lavica kod ridžbeka): iscrta se od "MOVES" (−0,15 s), bljesne i iskri 0,45 s kasnije, ostaje do kraja scene. Obris ručno (GrabCut nije uspio zbog kolca, `tools/dev/bird_mask.py`), uvučen 2,5 px u rub; komadić repa iza kolca izostavljen (izgledao kao kapljica).
- QA: riječi na vrijeme; cijeli video samo rezovi 2–4 kadra (+ stari 2-kadrovni na 19,63); smooth 0–1,4 bez skokova.
- Artifact isti link (verzija 3). Izvoz: `export/basenji_v3.mp4`.

## Verzija 4 (14. 12. 2026.)
- Samo glazba tiša "za dva zuba": BED_DB −19,0 → −21,0 (−2 dB). Slika ista kao v3 (izvoz = v3 video + novi miks).
- Miks −14,7 LUFS, tišina samo u repu loga. Artifact isti link (verzija 4). Izvoz: `export/basenji_v4.mp4`.

## Verzija 5 (14. 12. 2026.)
- Korisnik: "Bolje nišan na pticu" → na ptici opet NIŠAN kao u v1/v2 (lockAt na px(862,196), zaključa se na "MOVES" i ostaje do ESCAPES +0,2 s); zlatni obrub ptice (`goldEdge`, BIRD) izbačen. Medaljon s ogradom ostaje izbačen. Sve ostalo kao v4 (kalendar, mačka od ITSELF, glazba −21 dB).
- Artifact isti link (verzija 5). Izvoz: `export/basenji_v5.mp4`.

## Verzija 6 (14. 12. 2026.)
- Korisnik: "Smanji za zub" → glazba još 1 dB tiša: BED_DB −21 → −22 (miks −14,8 LUFS). Slika ista kao v5 (izvoz = v5 video + novi miks). Izvoz: `export/basenji_v6.mp4`.

## Verzija 7 (14. 12. 2026.)
- Korisnik: "Jos za zub" → glazba još 1 dB tiša: BED_DB −22 → −23. Slika ista kao v5 (izvoz = v5 video + novi miks). Izvoz: `export/basenji_v7.mp4`.

## Verzija 8 (14. 12. 2026.)
- Korisnik: "Muzika krene sekundu posli" → pjesma je od 45,9 do 47,0 s tiha, a ispod stišanog i "duckanog" beda to se nije čulo, pa je glazba počinjala tek s udarcem na 1,45 s. Sad bed počinje punim taktovima prije tihog dijela (pjesma 44,47–45,85 s) i reže ravno na 46,97 s (`HEAD` u `tools/mix_song.py`, HEAD=0 vraća staro): glazba svira od prvog kadra, udarac (47,04 s u pjesmi) i dalje pada na catch "So" (1,45 s). BED_DB −23 ostaje. Slika ista kao v5. Izvoz: `export/basenji_v8.mp4`.

## Verzija 9 (14. 12. 2026.)
- Korisnik: "Ne odma sa zvukon" (glazba ne smije krenuti zajedno s glasom; v8 je krivo shvatio "krene sekundu posli" kao žalbu) → v8 rez (`HEAD`) vraćen na 0 (pjesma opet od SONG_OFF 45,57). Prva sekunda bez glazbe, od 1,0 s glazba se pojavi (fade-in 0,15 s, `IN_T` u `tools/mix_song.py`), udarac i dalje na "So" (1,45 s). BED_DB −23 ostaje. Slika ista kao v5. Izvoz: `export/basenji_v9.mp4`.

## Verzija 10 (14. 12. 2026.)
- Korisnik: "Pa nisi napravija nista" → v7, v8 i v9 su na početku zvučali isto: ispod gustog glasa stišana glazba (−23 dB + ducking) se nije čula, pa je "krenula" tek s udarcem na "So". Na pitanje je korisnik izabrao "Od prvog kadra": vraćen rez iz v8 (`HEAD` 44,47:45,85:46,97, puni taktovi umjesto tihog dijela), `IN_T` = 0, a taj početak (0–1,38 s) je pojačan za +6 dB (`HEAD_DB`), da se glazba stvarno čuje od prvog kadra. Udarac i dalje na "So" (1,45 s). Ostatak glazbe ostaje na −23 dB. Slika ista kao v5. Izvoz: `export/basenji_v10.mp4`.

## Verzija 11 (14. 12. 2026.)
- Korisnik na v10: "Ne sviđa mi se ovo izgleda ko da je kidano" → rez iz v8/v10 izbačen (HEAD=0): pjesma opet teče bez reza od SONG_OFF 45,57. Umjesto reza tihi dio pjesme prije udarca je glatko pojačan krivuljom (`LIFT_DB` +10: 0 dB do 0,3 s, raste do +10 dB do 0,8 s, drži, vraća se na 0 dB u 30 ms prije udarca na 1,47 s). Izmjereno (glazba ispod glasa): početak je sad iste glasnoće kao ostatak glazbe u videu (v10 je bio oko 6 dB glasniji pa je nakon udarca "pao"). Udarac i dalje na "So". Slika ista kao v5. Izvoz: `export/basenji_v11.mp4`.

## Verzija 12 (14. 12. 2026.)
- Korisnik: "Drugu cemo muziku nemozes ovo napravit" (PaulYudin ima tihu rupu točno prije udarca), pa je između kandidata s Pixabaya izabrao br. 6: **"Epic Opener Trailer" (Hot_Dope, Pixabay 125629)**, https://pixabay.com/music/main-title-epic-opener-trailer-125629/ (152 s). Stara pjesma i miks v11 su u `audio/v2_paulyudin/`.
- Struktura pjesme: uvod s udarcima svake 2,4 s (0–20,4 s), puni bend od 20,47 s do 61,3 s, tiši dio 61,3–75,6, veliki udarac 75,6, puni dio do 114,5.
- SONG_OFF 21,45: glazba počinje UNUTAR punog dijela, pa svira punom snagom od prvog kadra (izmjereno ispod glasa: početak iste glasnoće kao ostatak), bez reza i bez pojačavanja; jaki takt na 22,90 s pjesme pada na catch "So" (1,45 s). Do loga (pjesma 57,1 s) sve je u punom dijelu.
- BED_DB −24,4: korišteni dio je −8,7 LUFS (1,4 dB glasniji od PaulYudina), pa je glazba jednako glasna kao što je korisnik namjestio u v7. HEAD/LIFT_DB/IN_T ugašeni (bili su samo za PaulYudina).
- Slika ista kao v5. Izvoz: `export/basenji_v12.mp4`.

## Verzija 13 (14. 12. 2026.)
- Korisnik: "Opet na pocetku nema zvuka daj da krene uz govor" → pravi uzrok svih žalbi od v7 do v12: hook glas ide bez pauze do "bark." (1,3 s), a sidechain (ducking) je cijelo to vrijeme gušio glazbu, pa se čula tek na catchu. Izmjereno: pod glasom je glazba bila 17–20 dB ispod glasa.
- Popravak (`DUCK_A`/`DUCK_B` u `tools/mix_song.py`): na početku glazba NIJE stišana ispod glasa (oko 11 dB ispod glasa, kao u pauzama kasnije), a od catcha "So" (1,45 s) do 3,0 s glatko prelazi u normalno stišavanje ispod glasa. Pjesma, SONG_OFF 21,45 i BED_DB −24,4 ostaju kao u v12.
- Slika ista kao v5. Izvoz: `export/basenji_v13.mp4`.

## Verzija 14 (14. 12. 2026.), za usporedbu s v13
- Korisnik: "Da sa prvon muzikon" → vraćen PaulYudin "Epic Cinematic Trailer" (`audio/song.mp3`; Hot_Dope je u `audio/v12_hotdope/` s miksom v13) uz popravak iz v13 (bez duckinga u hooku, DUCK_A 1,45 → DUCK_B 3,0). SONG_OFF 45,57 i BED_DB −23 kao u v7. Bez reza i bez lifta.
- Izmjereno (glazba ispod glasa, 0,25 s): 0–0,75 s jednako glasno kao kod Hot_Dopea, 0,75–1,25 s pjesma tiša za ~10 dB (njeno tiho uzdizanje prije udarca), udarac na "So". Ostatak videa isti kao v7.
- Slika ista kao v5. Izvoz: `export/basenji_v14.mp4`. Za vratiti Hot_Dope (v13): song_hotdope.mp3 → audio/song.mp3, SONG_OFF 21,45, BED_DB −24,4.

## Verzija 15 (14. 12. 2026.) = v13
- Korisnik na v14 (PaulYudin s popravkom): "A jebote opet nevalja" → PaulYudin konačno izbačen (tiho uzdizanje prije udarca se čuje kao rupa). Vraćeno točno stanje v13: Hot_Dope "Epic Opener Trailer" (`audio/song.mp3`), SONG_OFF 21,45, BED_DB −24,4, bez duckinga u hooku (DUCK_A 1,45 → DUCK_B 3,0). Miks je identičan v13. PaulYudin i miks v14 su u `audio/v2_paulyudin/`. Izvoz: `export/basenji_v15.mp4` (= v13).

## Verzija 16 (14. 12. 2026.)
- Korisnik na v15: "Opet isto nevalja", "Triba nac zvuk di je odma ton" → PRAVI uzrok: u dijelu Hot_Dopea od 21,45 s melodija (sve iznad ~400 Hz) nestane do 22,75 s; ostaju samo duboki bubnjevi i bas koje zvučnik mobitela ne svira. Izmjereno iznad 400 Hz: glazba na početku −62 do −65 dB (nečujno na mobitelu), poslije −45.
- SONG_OFF 76,63: vrhunac pjesme nakon velikog udarca na 75,6 s; melodija svira cijelo vrijeme (iznad 400 Hz na početku −39/−40, 23 dB više nego prije), jaki takt na 78,08 s pada na catch "So" (1,45 s), bez rupa do loga (pjesma 112,3 s, dio traje do 114,3).
- BED_DB −27,6 (taj dio je −5,5 LUFS), pa je ukupna glasnoća glazbe ista kao u v7. Na mobitelu se glazba ipak čuje ~2–3 dB više nego prije jer ima više melodije. Bez duckinga u hooku ostaje (DUCK_A/DUCK_B).
- Slika ista kao v5. Izvoz: `export/basenji_v16.mp4`.
