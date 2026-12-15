# Australski govedar (Australia; serijal 4 Pasmine Imperija)

Hook: "One of these dogs lived to twenty-nine. And the breed carries wild dingo blood."
Easter egg: Australija (crvena zemlja, eukaliptusi, krave brahman, drveni tor, veranda s limenim krovom, okretni stalak za rublje u dvorištu). U glasu se kaže samo "Australia" (kontinent), a "Australian" je u imenu pasmine.
Projekt kopiran iz `wolfhound-europe/` (engine, alati).

## Izvori
- Thomas Hall, križanac dinga i collieja oko 1840., "brzina i tišina dinga": https://adb.anu.edu.au/biography/hall-thomas-simpson-3696
- Halls Heeler (uvezeni plavo pjegavi collieji × dingo): https://en.wikipedia.org/wiki/Halls_Heeler, https://www.Wikipedia.org/wiki/Thomas_Simpson_Hall
- Smithfield psi lajali i grizli stoku za nos, nisu odgovarali za australske uvjete: https://www.Wikipedia.org/wiki/Cattle_dog, https://inthevintagekitchen.com/tag/smithfield-dog/, https://www.inkl.com/news/the-real-origins-of-australia-s-famous-cattle-dog
- Bluey (Rochester, Victoria, 1910–1939), 29 godina i 5 mjeseci, gotovo 20 godina radio sa stokom: https://en.wikipedia.org/wiki/Bluey_(long-lived_dog)
- Rekord NIJE "do danas": Guinness je 2024. oduzeo Bobiju naslov i nije potvrdio novog nositelja, pa u tekstu stoji "one of the oldest dogs ever recorded": https://www.npr.org/2024/02/22/1233186931/bobi-guinness-world-records-oldest-dog-ever-title4, https://www.cbsnews.com/news/bobi-loses-worlds-oldest-ever-dog-title-after-guinness-investigation/, https://www.sbs.com.au/news/article/bobi-lost-his-oldest-dog-ever-title-that-gives-a-chance-to-bluey-an-australian-cattle-dog/doro254b0
- Treba posao svaki dan; grickanje za pete djece koja trče (nagon za goniteljstvom): https://www.akc.org/expert-advice/dog-breeds/australian-cattle-dog-right-for-you/, https://vcahospitals.com/know-your-pet/australian-cattle-dog, https://www.pdsa.org.uk/pet-help-and-advice/looking-after-your-pet/puppies-dogs/medium-dogs/australian-cattle-dog, https://iheartdogs.com/are-australian-cattle-dogs-aggressive/

## Slike
- Prave fotke pasmine (reference za ChatGPT): `ref/cattledog_real_1.jpg` (glava i oznake), `ref/cattledog_real_2.webp` (glavna: odrasli pas u trku), `ref/cattledog_real_3.jpg` (štene, nije korištena).
- `ref/img/01–10.jpg` (sve 9:16): 01 hook (tor, brahman krave), 02 pas pod eukaliptusom, 03 farmer na konju oko 1840. (s leđa), 04 stari čupavi pas goniča laje kravi u lice, 05 dingo, 06 govedar grize kravu za petu, 07 veranda (Bluey), 08 djeca u dvorištu, 09 stepenice, 10 trči po crvenom putu.
- Slika 08 je ZRCALNO OKRENUTA u `tools/dev/prep_images.py` (FLIP): pas je imao crnu mrlju na desnom oku, a na svim ostalim slikama ima je na lijevom.
- Slika 07: pas ne izgleda star (nema sijede njuške); korisniku rečeno, nije ponavljana (krediti).

## Glas
- `audio/vo_orig.mp3` = ElevenLabs Dean (WhatsApp datoteka, bez naziva s pvc/s50/sim75/v4), 43,31 s → tighten (NOISE −36, TEMPO 1.10) 37,45 s (15 segmenata). Video 41,67 s.
- Mjerenje glasa (`tools/dev/voice_id.py`, ista metoda za sve): F0 116 Hz / centroid 1129 Hz; hrt 113 / 1166, doberman 118 / 1123, basenji 117 / 1175 → isti Dean.
- Forced alignment: svih 126 riječi, ništa preskočeno. Početci fraza 0,04–0,08 s prije kraja tišine (silencedetect), pa FIX samo za hook (0,04).

## Verzija 1 (https://claude.ai/artifact/WXT2zZA3oH8n3SB3gNb8wM)
- Glazba: "Epic Opener Trailer" (Hot_Dope, Pixabay 125629; ista datoteka kao basenji v16). SONG_OFF 76,04: vrhunac pjesme 0,44 s nakon velikog udarca (75,6), melodija iznad 400 Hz svira cijelo vrijeme (−11 do −12 dB), jaki takt na 78,08 s pada na catch "And the breed carries wild dingo blood" (2,04 s); dio je pun do 114,0, logo pada na 113,43. BED_DB −27,6 (dio je −5,5 LUFS; −33,1 − LUFS). Bez duckinga ispod hooka (DUCK_A 2,04 → DUCK_B 3,5). LOGO_T 37,39.
- Boje: istaknute riječi ZLATNE; ZELENO samo DAILY WORK (rješenje za vlasnika), CRVENO samo NIP (upozorenje). Puni efekt: TWENTY-NINE (hook), DINGO BLOOD, DINGOES, BLUEY, OLDEST + zeleni DAILY WORK.
- Titl "ONE CATTLE DOG | NAMED BLUEY | HERDED CATTLE" je jedan titl jer Dean nakon "Bluey" odmah nastavlja; inače bi BLUEY bio na ekranu samo 0,3 s.
- Scene:
  1. Hook (tor, brahman krave): zlatni medaljon s brojačem (desno, iznad uha psa) broji od prvog kadra i stane na 29 na TWENTY-NINE; na catchu DINGO BLOOD postane zlatni dingo.
  2. Pas pod eukaliptusom: medaljon s glavom krave (lijevo, na deblu) na CATTLE, pop na DOG.
  3. Farmer 1840.: medaljon s Australijom (desno, iznad brda) se iscrta i ispuni na AUSTRALIA; zlatna pločica "1840" se ugravira na EIGHTEEN FORTY; svjetlo na farmeru na THOMAS HALL; medaljon postane "!" na PROBLEM.
  4. Čupavi pas laje kravi: medaljon sa zlatnim zvučnikom (desno, iznad drveća), lukovi zvuka na BARKED; mali sjaj s iskrama na nosu krave na BIT i NOSES (bez krugova, glava psa je odmah uz nos).
  5. Dingo: medaljon s colliejem (lijevo) na COLLIES, zlatni "+" na WITH, medaljon s dingom (desno) na DINGOES.
  6. Govedar i krava: medaljon (desno, nebo iznad jahača) sa zvučnikom koji se prekriži na SILENCE, pa sunce na BRUTAL HEAT; na NIPPED medaljon nestane, a mali sjaj s iskrama na peti krave (NIPPED, HEELS).
  7. Veranda (Bluey): zlatna pločica "BLUEY" se zanjiše na BLUEY; postane medaljon s brojačem do 20 na TWENTY YEARS, dalje do 29 na TWENTY-NINE; zatim svitak koji se sam ispiše i dobije pečat na RECORDED.
  8. Djeca u dvorištu: medaljon (lijevo, iznad stalka za rublje) s kravom na DRIVE, zviždaljka na DAILY WORK; na NIP sjaj na peti djevojčice (NIP, HEELS).
  9. Stepenice: medaljon s "?" na TRUST postane dingo na DINGO BLOOD; oblačić komentara na TELL ME IN THE COMMENTS.
  10. Kraj: FOLLOW → FOLLOWING (lijevo), "?" na BREED.
- QA: cijeli video, prijelazi samo rezovi od 3–4 kadra; jedini "skok" na 4,97 s je medaljon s kravom koji iskoči na CATTLE. Smooth: 0 smrznutih kadrova. errs: gl ok. Riječi nikad ne kasne (0,06–0,18 s ranije). Miks bez tišina osim kraja loga, −14,9 LUFS.
- Izvoz: `export/cattledog_v1.mp4`.

## Verzija 2 (isti link: https://claude.ai/artifact/WXT2zZA3oH8n3SB3gNb8wM)
- Korisnik: "ovo su priče o psima, tu ne triba zeleno crveno". Jedina promjena boja:
  - "IT MAY *NIP AT…": NIP iz crvene u ZLATNU.
  - "WITHOUT *DAILY *WORK,": DAILY WORK iz zelene u ZLATNU (zadržan puni efekt, FULL 16).
- Ništa drugo nije mijenjano (slike, grafike, tajming, miks isti). Cues 0 LATE.
- Izvoz: `export/cattledog_v2.mp4`.
