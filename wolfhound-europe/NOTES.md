# Irski vučji hrt (Europa; serijal 4 Pasmine Imperija)

Hook: "This dog was so good at hunting wolves, it put itself out of a job."
Easter egg: Irska (zelena brda, suhozidi, okrugli kameni toranj); u glasu samo "Europe" i "the land", "Irish" je u imenu pasmine.
Projekt kopiran iz `doberman-europe/` (engine, alati); slike, miks i scene se tek rade.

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
