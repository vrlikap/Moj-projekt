# Irski vučji hrt (Europa; serijal 4 Pasmine Imperija)

Hook: "This dog was so good at hunting wolves, it put itself out of a job."
Easter egg: Irska (zelena brda, suhozidi, okrugli kameni toranj); u glasu samo "Europe" i "the land", "Irish" je u imenu pasmine.
Projekt kopiran iz `doberman-europe/` (engine, alati).

## Izvori
- AKC povijest: https://www.akc.org/expert-advice/dog-breeds/irish-wolfhound-history/
- AKC (najviša AKC pasmina, život s njim): https://www.akc.org/expert-advice/lifestyle/living-large-raising-an-irish-wolfhound-puppy/
- IWCA obnova (Graham 1862/63): https://www.iwclubofamerica.org/revival
- IWCA FAQ (ograda, nagon za lovom): https://www.iwclubofamerica.org/iw-faq
- Zadnji vuk 1786.: https://en.wikipedia.org/wiki/Wolves_in_Ireland, https://www.irishtimes.com/news/environment/how-our-wolves-were-ushered-into-wildlife-history-1.8029
- Darovi kraljevima: https://en.wikipedia.org/wiki/Irish_Wolfhound
- Samo ograđeni prostor bez povodca: https://www.webmd.com/pets/dogs/what-to-know-about-irish-wolfhounds

## Glas
- `audio/vo_orig.mp3` = ElevenLabs Dean (pvc, s50, sim75, v4), 38,53 s → tighten (NOISE −36, TEMPO 1.10) 33,75 s (12 segmenata). Video oko 38 s.
- Forced alignment: svih 127 riječi, ništa preskočeno. Fraze: hook 0,00–3,66; Irish Wolfhound 3,73; Europe 7,01; 1786 12,20; disappeared 15,45; Graham 17,79; gentle giant 21,67; chase 23,41; couch 28,64; follow 31,60–33,30.
  Početci fraza 5–10 su u alignmentu 0,4–0,8 s RANIJE od kraja tišine (silencedetect): granice treba potvrditi spektrogramom i upisati u FIX kad krene montaža.
- Mjerenje glasa: F0 109 Hz / boja 1288 Hz (doberman v2 116 / 1248, basenji 116 / 1301, ista metoda) → isti Dean, malo dublji, boja ista.

## Verzija 1 (https://claude.ai/artifact/AcUVaQmUcas43bdRgH2JyE)
- Slike: `ref/img/01–12.jpg` (ljeto, Irska). Šest slika je stiglo u 3:4 (1, 3, 5, 7, 9, 11) i izrezano je na 9:16 (`tools/dev/prep_images.py`, XO: slika 5 pomaknuta udesno da stane rep). Slika 2: nebo rastegnuto 70 px (SKY), da tekst stane iznad glave psa.
- Glazba: "Nature Report" (kao lundehund). Korisnik je tražio novu pjesmu, ali Pixabay je iza Cloudflare zaštite i ne da se skinuti iz okruženja. SONG_OFF 19,76: puni ritam (21,88 u pjesmi) pada na catch "It put itself out of a job" (2,12 s). Melodija iznad 400 Hz čuje se od prvog kadra (−23 do −25 dB), bez ducking-a ispod hooka (DUCK_A 2,12 / DUCK_B 3,6). BED_DB −23,0. LOGO_T 33,67.
- Boje: sve istaknute riječi ZLATNE; ZELENO samo FENCED SPACE (rješenje za vlasnika). Puni efekt: JOB, TALLEST, LAST WOLF, GRAHAM, GIANT + FENCED SPACE.
- Scene:
  1. Hook (Glendalough): medaljon s vukom (lijevo, ispod teksta). Pop na WOLVES; na OUT OF A JOB vuk se rastopi u obris. Tekst lijevo od tornja.
  2. Pas na zadnjim nogama: zlatna mjerna skala lijevo raste do visine glave psa na TALLEST, a zlatna crta ide od skale do glave.
  3. Kralj: medaljon s Europom (iscrta se, ispuni na EUROPE) → kruna na KINGS → poklon na GIFTS.
  4. Rock of Cashel: tekst je NA BRDU ISPOD Cashela (dvorac ostaje slobodan). Nišan se zaključa na pravog vuka na WOLVES; na HERDS lagano svjetlo na ovcama.
  5. 1786: zlatna pločica "1786" se ugravira; nišan s pločice se zaključa na zadnjeg vuka na grebenu na WOLF. Tekst desno od čovjeka, ispod vuka.
  6. Napuštena kuća: medaljon desno. Vuk nestane na LEFT, zatim tri psa: dva nestanu na ALMOST, a treći potamni na DISAPPEARED.
  7. Graham: isti medaljon s obrisima tri psa, koji se pozlate jedan po jedan na BROUGHT IT BACK.
  8. Djevojčica: medaljon s kućom i crvenim srcem na HOME, sjaj na GENTLE.
  9. Cliffs of Moher: medaljon sa zlatnom strelicom (smjer lova) lijevo na travi na CHASE; na MOVES svjetlo i iskre na zecu. Litice i more ostaju slobodni.
  10. Ograda: štit s crnom kvačicom na FENCED SPACE.
  11. Kauč: zlatna mjera s dvije strelice duž psa od DOG THIS BIG; oblačić komentara na TELL ME IN THE COMMENTS.
  12. Kraj: FOLLOW → FOLLOWING, "?" na BREED. Tekst lijevo, toranj desno ostaje slobodan.
- QA: cijeli video prolazi, prijelazi su samo rezovi scena od 3 do 4 kadra. Jedini "skok" na 27,97 s je sjaj zelenih riječi FENCED SPACE. Smooth: 0 smrznutih kadrova. errs: gl ok. Riječi nikad ne kasne (0,06–0,18 s ranije). Miks nema tišina osim kraja loga.

## Verzija 2
- Korisnik: "makni strelicu, stavi nišan na zeca" → medaljon sa strelicom izbačen. Nišan traži po travi lijevo od psa (nikad preko glave) i zaključa se na pravog zeca na CHASE (trepne 3 puta). Na MOVES opet bljesne (zlatni krugovi i iskre).
- Korisnik: kod Grahama "ne stoje tri prazna psa, nego se pale jedan po jedan odmah, s riječima" → nema praznih obrisa. Medaljon izroni sa srednjim psom na EIGHTEEN, lijevi pas se upali na GRAHAM, a desni na BACK (svaki s kratkim sjajem i iskrama).

- Korisnik je odobrio verziju 2 ("Dobro je za hrta"), s glazbom "Nature Report" (ostaje). Cover 1,9 s (cijeli hook na ekranu, toranj).

## Verzija 3
- Korisnik: "vuk odma stoji u krugu kod velikog psa i ostane do kraja slike, to triba stavit kad dean kaze vuk" → hook (scena 1): medaljon s vukom više nije u kadru od početka. Pojavi se ODMAH (bez skaliranja) na WOLVES (reveal 1,53 s) s vukom već u krugu; zlatni krugovi i iskre na riječi ostaju. Vuk više ne blijedi u obris na OUT OF A JOB (maknuti obris i iskre na JOB); ostaje do kraja scene (3,58 s), gasi se samo uobičajenim fade-outom scene.
- Promijenjeno samo `FX.hook` u `tools/src_parts/scenes.js`. node_modules u ovom folderu je symlink na `../barrel-stbernard/node_modules` koji nije u repou (nema mp4-muxer ni fontova), pa `node build.mjs` ne radi bez njih: `build/app.js` je složen s `assemble_src.py`, a novi kod je ubačen u postojeći `preview.html` zamjenom starog `build/app.js` (točno jedno podudaranje).
- QA: kadrovi 1,30 / 1,52 (nema medaljona), 1,60 (vuk u krugu), 1,75 (krugovi i iskre), 2,30 / 3,20 (stoji), 3,50 (fade scene). Cijeli video: skokovi samo na rezovima scena (3–4 kadra), isti jedini "skok" na 28,00 s (sjaj zelenih FENCED SPACE) kao u v1/v2.
