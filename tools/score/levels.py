"""Measures every piece in assets/score and writes into list.json how loud each part should play (g), so that the parts of the game sit together."""
import json, os
import numpy as np, soundfile as sf
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/score/')
WANT = dict(fight=(-21.5, -21, -21), boss=(-21, -20, -20), tense=(-25,), light=(-18,), race=(-20,), quiz=(-22,), still=(-34,), lantern=(-21,), grey=(-22,), lost=(-23,), dread=(-18,), chase=(-18,), stand=(-17,), m_boss=(-15,), m_fight=(-17,), m_great=(-17,), m_win=(-19,), m_land=(-20,), m_down=(-20,), m_find=(-21,))
J = json.load(open(O + 'list.json'))
for n, i in J.items():
    i['g'] = []
    for k, s in enumerate(i['s']):
        x, r = sf.read(f'{O}{n}-{s}.mp3', dtype='float32'); f = r * 2
        # what a phone speaker can play counts, so the lowest tones are left out of the measure
        S = np.fft.rfft(x.mean(1)); S[:int(len(x) * 110 / r)] = 0; y = np.fft.irfft(S, len(x))
        m = np.array([np.sqrt((y[a:a + f] ** 2).mean()) for a in range(0, max(1, len(y) - f), f // 2)]); lv = 20 * np.log10(np.percentile(m, 80) + 1e-9)
        w = WANT.get(n, (-24, -24.5))[k]; i['g'].append(round(float(min(10 ** ((w - lv) / 20), 1.1 / np.abs(x).max() * (1 if n != 'still' else .5))), 3))
    print(n, i['g'])
json.dump(J, open(O + 'list.json', 'w'), separators=(',', ':'))
