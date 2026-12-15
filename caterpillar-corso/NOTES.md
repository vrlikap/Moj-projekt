# Borov četnjak (cane corso, Italija; serijal 1)

Hook: "If your dog sniffs this caterpillar, it can lose part of its tongue. And it doesn't even have to bite it."
Glazba: "Breaking news suspense" (iz `algae-lab/audio/song.mp3`). Glas: Dean. Tekst: `audio/script.txt` (105 riječi, video mora biti ispod 40 s).

## Izvori
- ANSES: https://www.anses.fr/en/content/beware-stinging-hairs-processionary-caterpillars
- PubMed (odumiranje jezika kod pasa): https://pubmed.ncbi.nlm.nih.gov/15733565/
- Connexion France: https://www.connexionfrance.com/news/be-aware-of-caterpillars-when-walking-your-dog-in-france/637424
- The Local Spain (sezona): https://www.thelocal.es/20200214/beware-toxic-caterpillar-plague-comes-with-spring-across-spain
- UK Forest Research (rasprostranjenost, Hrvatska/Italija na popisu): https://cdn.forestresearch.gov.uk/2022/02/pest_alert_-_ppm.pdf

## Slike (`ref/img`)
- Referenca pasmine: `ref/corso_real_1.jpg` (prava fotka). U promptima prirodne, nekupirane uši.
- 01 hook, 02 liže šapu, 03 gnijezdo, 04 kolona, 05 nos izbliza, 06 vlasnik gleda u usta, 08 ispiranje (toskanska kamena kuća), 11 prema moru.
- Zamjena (korisnik: "ne vidi se da je Italija"): 07 povodac (stara slika: pas s kupiranim ušima), 09 veterinar (američka ordinacija), 10 pas sjedi (ista staza kao hook). Korisnik: zemlja se mora PREPOZNATI (nešto što svi znaju). Konačne nove slike: 07 Kolosej s pinjevima (šetnja na povocu), 09 ordinacija u Firenci, kroz prozor katedrala i Giottov zvonik, 10 pas sjedi ispred kosog tornja u Pisi.
- Slike 02, 04, 05, 09 i 11 su 3:4 (864×1152), pa se režu na 9:16. Kod Pise tekst ne smije prekriti toranj (toranj zauzima cijelu sredinu gore).

## Glas
- Prvi glas (`audio/vo_part1_incomplete.mp3`, 23,6 s) je nepotpun: završava nakon "Near pines, keep your dog on a lead." (+ ~0,8 s fragmenta).
- Cijeli glas: `audio/vo_orig.mp3` (32,29 s), Dean potvrđen (F0 114 Hz, centroid 1146 Hz). Nakon tighten (TEMPO 1.10): 27,78 s. Forced alignment: sve riječi pogođene.

## Verzija 1
Artifact: https://claude.ai/artifact/L5mzeoEZSPRAygf9zzdWkQ. Trajanje 31,99 s (ispod 40 s). Izvoz: `export/caterpillar_v1.mp4`.
- Glazba: "Breaking news suspense" od 16,5 s pjesme (SONG_OFF 16.50), jaki udarac (pjesma 19,73 s) pada na catch "And" (3,23 s). BED_DB −19,9 (dio pjesme −13,2 LUFS), ducking od catcha (DUCK_A 3.23, DUCK_B 4.6). Melodija iznad 400 Hz od prvog kadra (−22 dB RMS u prve 4 s). Logo `logo_sound_bark.wav`, LOGO_DB −10,2, LOGO_T 27,69.
- FIX (refine.py): 2 → 3,23; 6 → 8,41; 10 → 15,24; 12 → 19,42; 13 → 20,42; 14 → 21,87 ("and" iza "water", energija); 15 → 23,21; 16 → 24,50. cues: sve riječi na vrijeme.
- Boje (serijal 1): crveno LOSE, TONGUE, DOESN'T, TOXIN, SWELL, DIE; zeleno LEAD, RINSE, VET, SAFE; ostalo zlato. Puni efekt: CATERPILLAR, TONGUE + 4 zelene.
- Scene:
  1. hook (0–3,1): zlatni okrugli nišan luta po tlu od prvog kadra, na "CATERPILLAR" se zaključa na kolonu gusjenica (3× trepne), ponovno bljesne na "TONGUE".
  2. lick (catch, 3,1–4,4): medaljon lijevo (borovi kraj uha) sa zlatnim zubom; na "BITE" ga prekriži kosa crta (ne treba ugriz).
  3. pisa (4,4–5,4, "In southern Europe"): kosi toranj; tekst na travi lijevo dolje (manji, jer toranj zauzima sredinu i ne smije se prekriti); medaljon Europe desno u nebu se iscrta i ispuni na "EUROPE".
  4. nest (5,4–8,2): tekst između gnijezda i psa (capY 640); nišan traži krošnju i zaključa se na bijelo gnijezdo na "NEST", bljesne na "TREES".
  5. line (8,2–11,9): medaljon desno: pahulja na "LATE WINTER", cvijet na "SPRING"; zatim se kolona gusjenica pozlati uz rubove na "CRAWL" i bljesne na "LONG LINES".
  6. macro (11,9–15,1): crno-zlatna leća dolje desno uvećava dlačice gusjenice od "HAIRS", 3× trepne na "TOXIN", bljesne na "SNIFF" i "LICK".
  7. mouth (15,1–17,2): medaljon desno sa zlatnim jezikom ispod usana: na "SWELL" natekne, na "DIE" pocrni.
  8. lead (Kolosej, 17,2–19,2): tekst iznad Koloseja (capSize 54); štit s crnom kvačicom dolje lijevo na "LEAD".
  9. rinse (19,2–21,7): medaljon desno: zlatni "!" na "TOUCHES", kap vode s kvačicom na "RINSE", bljesak na "COLD WATER".
  10. vet (Firenca, 21,7–23,0): tekst ispod kupole, lijevo od vlasnikove glave; prava štoperica (kazaljka se vrti) na zidu lijevo, bljesne na "FAST".
  11. sea (23,0–kraj): medaljon "?" lijevo na "SEEN", oblačić na "COMMENTS", FOLLOW → FOLLOWING na "FOLLOW". Zatim logo.
- Pisa je pomaknuta s 15–16 na "In southern Europe" jer "CATERPILLARS?" nigdje ne stane bez prekrivanja tornja ili psa; pitanje i FOLLOW idu na sliku s morem.

## Verzija 2
Korisnik: "Makni onaj zub i stit jedva da se vidi kako brzo prođe".
- lick (catch): medaljon sa zubom maknut, scena je bez grafike.
- lead (Kolosej): štit je veći (R 100) i dolazi odmah s rezom. Kvačica se crta na "KEEP" (prije na "LEAD", pa se vidjela ~0,1 s), a na "LEAD" bljesne još jednom. Vidi se ~1,8 s.
- Izvoz: `export/caterpillar_v2.mp4`.

## Verzija 3
Korisnik: "Makni sliku u pisi i namisti video jer je pre kratka i previse je italije".
- Scena Pisa izbačena (slika maknuta iz `media/`, original ostaje u `ref/img/10_sit.jpg`). "IN SOUTHERN | EUROPE," sad ide na sliku gnijezda (scena nest počinje na grupi 3, 4,4 s), tekst u 2 retka kao i ostale grupe na toj slici (capY 640).
- Medaljon Europe premješten u gnijezdo: gore desno (930, 300), iscrta se i ispuni na "EUROPE", nestane na "PINE PROCESSIONARY"; zatim nišan traži i zaključa se na gnijezdo kao prije.
- Italija ostaje na Koloseju (povodac) i Firenci (veterinar).
- Izvoz: `export/caterpillar_v3.mp4`.
