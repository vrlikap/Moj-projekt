# Doberman (Europa; serijal 4 Pasmine Imperija)

Hook: "This dog was created to protect a tax collector. And it still carries his name."
Easter egg: Tiringija u Njemačkoj (Apolda, stari grad, kaldrma, kuće s gredama). U glasu samo "Europe"; grad i zemlja se ne spominju.

## Glas
- `audio/vo_orig.mp3` = ElevenLabs Dean (pvc, s50, sim75, v4), 38,27 s.
- Nakon tighten (NOISE=-36, TEMPO=1.10): `audio/vo.wav`, 33,07 s. Video oko 37,3 s.
- Forced alignment (`audio/words.json`): svih 121 riječi izgovoreno. "of" u "Marines of hidden" je stopljen s "Marines" (spektrogram), nije preskočen.

## Izvori
- Dobermann: porezni službenik, noćni čuvar, gradski azil za pse, opasni krajevi ("bandit-infested"), ime nakon smrti: https://en.wikipedia.org/wiki/Karl_Friedrich_Louis_Dobermann, https://www.akc.org/expert-advice/dog-breeds/doberman-pinscher-history/
- Alert, fearless, loyal: AKC https://www.akc.org/expert-advice/dog-breeds/doberman-pinscher-right-for-you/, Hill's https://www.hillspet.com/dog-breeds/doberman-pinscher
- Kurt (Guam, 1944): upozorio vod na skrivene vojnike, ranjen u napadu i umro: https://www.nps.gov/articles/000/war-dogs-battle-of-guam.htm, https://en.wikipedia.org/wiki/National_War_Dog_Cemetery
- Kretanje, trening, ne sam cijeli dan: VCA https://vcahospitals.com/know-your-pet/doberman-pinscher, Orvis https://www.orvis.com/doberman-pinscher.html
- Izbačeno: pasmine od kojih je nastao (nedokazano), "spasio 250 marinaca" (procjena), nadimak "Tax Collector's Dog" (novinarski).

## Status
- Motor kopiran iz `basenji-africa/` (v16: miks bez duckinga u hooku, DUCK_A/DUCK_B).
- Referenca (korisnik): `ref/doberman_real_side.jpg` (profil, cijelo tijelo) i `ref/doberman_real_front.jpg` (sprijeda, lice i prsa). Oba crno-hrđasta, REZANE uspravne uši i kratko kupiran rep; povijesno točno za 1880-e i Drugi svjetski rat, pa u svim promptovima rezane uši i kupiran rep.
- Hook slika: `ref/img/01_hook.jpg` (pravi doberman, obje rezane uši, oznake točne, smeđa kožna ogrlica; tijelo malo teže i duže od reference, pa ostali promptovi traže "lean elegant square body, not bulky"). Tiringija: kuće s gredama, kaldrma, plinska svjetiljka.
- Prava fotka Louisa Dobermanna ne postoji (Wikipedia slika je pas iz 1909.), pa je čovjek isti kao na hooku.
- Dani promptovi 2–14 (ime, šumska cesta, noćni čuvar, azil, brdo, vijećnica, Kurt u džungli, spomenik na Guamu (stvarni: brončani doberman sjedi), šetnja, trening, obitelj, komentari, follow).

## Slike (12 scena; 9 spomenik i 11 trening izbačeni)
Primljene: 02 ime, 04 stražar, 05 šintergaj, 06 brdo, 07 vijećnica, 08 Guam, 10 šetnja, 12 obitelj, 13 noćna šetnja, 14 stepenice (`ref/img/`).
Spomenik i trening su poslani, ali se NE koriste (dogovor). 03 šumska cesta primljena naknadno (tragovi guma dolje lijevo: blagi zum ih reže).
Napomene: 07 ima grafit na oluku lijevo (izrezati zumom); 08 marinac bez oznaka, OK.

## Verzija 1 (prva montaža)
Artifact: https://claude.ai/artifact/DA4jxjjikEKAZMwW6FYn1N · izvoz `export/doberman_v1.mp4` (git-ignored).
- Glazba: "Target Lock" (BreakzStudios; ista datoteka kao ridžbek i bernardinac), SONG_OFF 12.53 (bas-drop 15.11 s pada na catch "And" 2.58 s),
  BED_DB −20.6 (dio pjesme −12.5 LUFS; ista razina kao odobreni basenji), bez duckinga pod hookom (DUCK_A 2.58, DUCK_B 4.0).
  Melodija od prvog kadra provjerena highpass 400 Hz profilom (−20…−26 dB, bez rupe). Miks −14.8 LUFS. Korisnik je rekao "ubaci neku".
- Glas: words.json "of" (Marines of hidden) start 21.48 → 21.38 (na spektrogramu stopljen s "Marines", nije preskočen).
- Slike: 07 vijećnica: grafit na oluku uklonjen (`tools/dev/clean_hall.py`, kopija čistog oluka odozgo → `07_townhall_clean.jpg`);
  03 cesta: tragovi guma dolje lijevo pokriveni medaljonom Europe/novčići/"!".
- Scene (12 slika + logo): hook (štit-medaljon, nišan se zaključa na torbu za novac na COLLECTOR) · ime (zlatna pločica na ogrlici, "DOBERMANN"
  se ugravira od STILL do NAME) · cesta (Europa se iscrta i ispuni na EUROPE → novčići na TAXES → "!" na DANGEROUS) · stražar (mjesec na NIGHTS,
  pravi fenjer zasvijetli na WATCHMAN) · štenara (tri zlatna psa na DOG POUND, svjetlo bira srednjeg na CHOOSE) · brdo (medaljon gore desno:
  pas-čuvar → oko ALERT → štit FEARLESS → srce LOYAL) · vijećnica (svitak se piše, pečat na NAMED) · Guam (medalja WORLD WAR TWO, vojna pločica
  "KURT", nišan na džunglu na HIDDEN bez ičega na meti, rubovi potamne na HE DIDN'T SURVIVE) · šetnja (štoperica → šapa na WALKS → zviždaljka
  na TRAINING; rez na obitelj tek na FAMILY da se TRAINING vidi) · obitelj (kuća sa srcem) · noć (štit sa šapom na SAFE → oblačić na COMMENTS)
  · stepenice (FOLLOW → FOLLOWING, "?" na BREED) · logo.
- Istaknute riječi sve ZLATNE (video o pasmini, nema prave opasnosti/rješenja); puni efekt: TAX COLLECTOR, NAME, LOYAL, NAMED, KURT.
- QA: cues bez kašnjenja (0.058–0.183 s ranije); cijeli video samo rezovi 3–4 kadra; smooth bez skokova; errs čist.

## Verzija 2 (novi Dean)
Korisnik: "Jel tebi ovo zvuci ka od deana glas". Mjerenje: v1 glas F0 107 Hz / boja 1074 Hz (najdublji i najtamniji do sada; ostali videi 110–120 Hz / 1093–1187 Hz).
Korisnik je generirao novi glas (isti tekst, Dean pvc s50 sim75 v4): F0 115 Hz / boja 1122 Hz = kao basenji. Stari glas i miks u `audio/v1_voice/`.
- tighten: 41,09 s → 34,97 s; FA: svih 121 riječi; "the" (town's), "a" (Doberman), "in" (the comments) stopljene sa susjednom riječi (spektrogram), ništa preskočeno.
- LOGO_T 34.90 (breed završava 34.87), video 39,17 s. Glazba: SONG_OFF 12.44 (drop na "And" 2.67 s), DUCK_A 2.67 / DUCK_B 4.1, BED_DB −20.6 (dio pjesme −12.6 LUFS); miks −14.8 LUFS.
- Potamnjenje na "He didn't survive" odvojeno od FX-fadea (rez Guam → šetnja bio 5 kadrova, sad 4).
- QA: cues bez kašnjenja; cijeli video samo rezovi 3–4 kadra. Izvoz `export/doberman_v2.mp4`.

## Verzija 3 (nove jesenske slike 3, 4, 5)
Korisnik: "Covik stoji isto na svakoj slici u istoj pozi ko luđak". Nove slike (jesen, čovjek u radnji, nitko ne gleda u kameru); stare u `ref/img/old_v2/`.
- 03 cesta: čovjek s leđa odlazi blatnom cestom kroz smrekovu šumu, torba u desnoj ruci, pas uz njega gleda u šumu. Medaljon Europa/novčići/"!" premješten gore lijevo (130, 600), R 100 (dolje je prekrivao noge); kamera p [.36, .66] (prema torbi).
- 04 stražar: jesenski sumrak na trgu, lipa, fontana; čovjek diže fenjer prema vratima, pas zuri u vrata. Mjesec (905, 560); sjaj fenjera na px(678, 775).
- 05 štenara: čovjek čuči i pruža ruku mješancima, doberman mirno stoji. Medaljon s tri psa premješten gore lijevo (160, 640) iznad krova štenare (dolje je prekrivao šape mješanaca).
- QA: cijeli video samo rezovi 3–4 kadra; smooth bez skokova; cues bez kašnjenja. Glas i miks nepromijenjeni. Izvoz `export/doberman_v3.mp4`.

## Verzija 4 (KURT, srca, kvačica, štoperica)
Korisnik: "Kurt ti nije na sredini i titra ti srce smo rekli crveno opet me jebes stit nema kvacicu i štoperica ne radi".
- KURT: tekst točno na sredini pločice (bio pomaknut udesno zbog rupe), pločica 360 široka, rupa ostaje lijevo.
- Srca CRVENA (crni rub, crveni sjaj): LOYAL na brdu i srce u kući (FAMILY). Srce na brdu dolazi na "AND" umjesto na "LOYAL" (prije se vidjelo samo 0,4 s pred rez pa je bljesnulo).
- Štit s crnom kvačicom: hook (kvačica se iscrta na PROTECT) i brdo (FEARLESS). Štit sa šapom (SAFE) ostaje sa šapom.
- Štoperica u šetnji: kazaljka se vrti (prije je stajala jer je kut bio fiksan).
- QA: cijeli video samo rezovi 3–4 kadra, smooth bez skokova. Izvoz `export/doberman_v4.mp4`.

## Verzija 5 (Njemačka se jasno vidi: Wartburg i Köln)
Korisnik: "Triba jedna jaka slika iz njemacke sa likon i jedna di su ovi suvremeni ljudi". Stare slike u `ref/img/old_v4/`.
- 06 brdo → Wartburg na šumovitom grebenu (jesen, magla); doberman na kamenu, Dobermann sjedi na kamenom zidu i piše bilježnicu.
  Prazno nebo (0–360 px) razvučeno za 180 px (`SKY` u `prep_images.py`, bez filtera) da tekst stane iznad dvorca; tekst na sredini (bez capX), capSize 58;
  medaljon pas → oko → štit → srce premješten lijevo (140, 660); kamera s [1, 1.05] p [.45, .60].
- 10 šetnja → Köln s obale Deutza: šetnica vodoravno uz Rajnu, preko rijeke katedrala i Hohenzollernov most (prva verzija imala šetnicu prema katedrali,
  što je geografski nemoguće; korisnik uočio). Štoperica premještena lijevo iznad rijeke (160, 1125) da ne dira katedralu.
- QA: cijeli video samo rezovi 3–4 kadra, smooth bez skokova. Izvoz `export/doberman_v5.mp4`.
