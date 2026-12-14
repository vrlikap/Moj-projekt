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
