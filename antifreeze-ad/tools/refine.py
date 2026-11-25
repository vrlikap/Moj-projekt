#!/usr/bin/env python3
"""Phrase cues from forced alignment (audio/words.json) + manual FIX -> audio/cues.json.
On-screen text == what the voice actually said. '*' marks a gold key word.
FIX: phrase-start times (s) confirmed on silencedetect + spectrogram (tools/dev/spec.py)."""
import json, re
PHRASES = [
    "Your dog can drink *antifreeze,",
    "seem fine *twelve *hours later,",
    "and still be *dying.",
    "That calm isn't *recovery.",
    "It's the poison destroying the *kidneys.",
    "Antifreeze tastes *sweet,",
    "so dogs lap it up,",
    "and just *a *few *teaspoons",
    "can *kill a small dog.",
    "First, your dog looks *drunk:",
    "*wobbling, *vomiting, *drinking a lot.",
    "Treatment works best",
    "in the *first *few *hours.",
    "So this *winter,",
    "watch for *bright *puddles",
    "under parked cars,",
    "keep your dog out of *garages,",
    "and *wipe *up every spill.",
    "If you even think",
    "your dog licked some,",
    "go to the *vet *now.",
    "*Don't *wait for symptoms.",
    "Did you know antifreeze",
    "tastes *sweet?",
    "Tell me in the *comments.",
    "And *follow for more tips",
    "that keep your dog *safe.",
]
# phrase index -> confirmed start of its first word (silence end before the onset)
FIX = {0: 0.09, 1: 1.67, 2: 3.33, 3: 4.55, 4: 6.18, 5: 8.12, 6: 9.64, 7: 10.86, 9: 13.35,
       11: 17.14, 13: 19.25, 14: 20.10, 16: 22.24, 17: 23.73, 18: 25.23, 20: 27.05, 21: 28.30,
       22: 29.48, 24: 31.29, 25: 32.25}
# word-level fixes inside phrases (global word index -> start), e.g. card lines
WFIX = {}
DISPLAY = {"twelve": "12"}

W = json.load(open('audio/words.json'))
words = W['words']
k, out = 0, []
for pi, ph in enumerate(PHRASES):
    toks = ph.split()
    pw = []
    for tok in toks:
        key = tok.startswith('*'); tok = tok.lstrip('*')
        bare = re.sub(r"[.,:;?!]", '', tok)
        aw = words[k]
        assert aw['w'].lower() == bare.lower(), (pi, bare, aw['w'])
        start = WFIX.get(k, aw['start'])
        disp = DISPLAY.get(bare.lower(), tok)
        pw.append({'t': disp.upper(), 'key': key, 's': round(start, 3), 'e': aw['end'], 'i': k})
        k += 1
    if pi in FIX: pw[0]['s'] = FIX[pi]
    for a, b in zip(pw, pw[1:]):            # monotonic
        if b['s'] < a['s']: b['s'] = a['s']
    out.append({'i': pi, 's': pw[0]['s'], 'e': pw[-1]['e'], 'words': pw})
assert k == len(words), (k, len(words))
for a, b in zip(out, out[1:]):
    a['next'] = b['s']
out[-1]['next'] = W['duration']
json.dump({'duration': W['duration'], 'phrases': out}, open('audio/cues.json', 'w'), indent=1)
for p in out: print(f"{p['s']:6.2f}-{p['e']:6.2f}  " + ' '.join(('*' if w['key'] else '') + w['t'] for w in p['words']))
