"""Nature, footsteps and impacts, cut from real recordings.

All sources are clips of FSD50K that their authors gave away under CC0 (see assets/score/README.md).
  python3 -I tools/score/sfx.py [folder with <id>.wav]     (default /home/user/samples/fsd/w, or env FSD)
writes assets/score/air-<name>.mp3 (loops) and assets/score/fx.mp3 + fx.json (all the short sounds in one file).

fx.mp3 begins with a click; the player looks for it, so the delay a decoder adds does not move the cuts.
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../assets/score')
SRC = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('FSD', '/home/user/samples/fsd/w'); SR = 32000
used = set()

def load(i, mono=True):
    used.add(str(i)); x, r = sf.read(f'{SRC}/{i}.wav', dtype='float32', always_2d=True)
    if mono: x = x.mean(1, keepdims=True)
    if r != SR: g = np.gcd(r, SR); x = resample_poly(x, SR // g, r // g, axis=0).astype('float32')
    return x
def flt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x, axis=0).astype('float32')
def hp(x, f): return flt(x, f, 'high')
def lp(x, f): return flt(x, f, 'low')
def rate(x, k): n = int(len(x) / k); t = np.linspace(0, len(x) - 1, n); return np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1).astype('float32')
def env(x, ms=10): f = SR * ms // 1000; k = len(x) // f; return np.sqrt((x[:k * f].reshape(k, -1) ** 2).mean(1) + 1e-12), f
def fade(x, a=.004, b=.06):
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x) // 2, int(b * SR))); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-m:] *= (np.linspace(1, 0, m) ** 2)[:, None]; return x
def peak(x, v=.8): return x * (v / (np.abs(x).max() + 1e-9))

def hits(x, n, d, gap=.28, pre=.015):
    """the n most typical separate hits of a recording: strong, but not the odd loudest one"""
    e, f = env(x); g = int(gap * SR / f); q = []
    for i in np.argsort(-e):
        if all(abs(i - j) > g for j in q) and i > 2 and (i + 4) * f < len(x): q.append(i)
        if len(q) > n + 1: break
    q = q[1:n + 1] if len(q) > n else q[:n]; r = []
    for i in sorted(q):
        j = i
        while j > 1 and e[j - 1] > e[i] * .12 and i - j < 12: j -= 1
        a = max(0, int(j * f - pre * SR)); r.append(peak(fade(x[a:a + int(d * SR)])))
    return r
def best(x, d, pre=.03):
    """the loudest stretch of d seconds, from where it begins"""
    e, f = env(x); w = int(d * SR / f)
    if len(e) <= w: return peak(fade(x, b=.2))
    c = np.convolve(e, np.ones(w), 'valid'); i = int(c.argmax()); a = max(0, int(i * f - pre * SR)); return peak(fade(x[a:a + int(d * SR)], .02, min(.5, d * .4)))
def cut(x, a, d, i=.01, o=.3): return peak(fade(x[int(a * SR):int((a + d) * SR)], i, o))
def add(*q):
    n = max(len(x) for x in q); y = np.zeros((n, 1), 'float32')
    for x in q: y[:len(x)] += x
    return peak(y)
def front(x, pre=.03):
    """drop the quiet before the sound begins"""
    e, f = env(x, 5); i = int(np.argmax(e > e.max() * .06)); return x[max(0, int(i * f - pre * SR)):]

def mp3(p, x, kb): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-map_metadata', '-1', p], input=x.astype('<f4').tobytes(), check=True)

def air(name, i, a, d, want, hz=60, top=None):
    """a loop: the end is laid over the beginning, both at equal power; one mono take gives left and right from different places"""
    x = load(i); x = hp(x, hz); x = lp(x, top) if top else x; f = int(1.6 * SR); x = x[int(a * SR):]; n = min(int(d * SR), len(x) - f)
    # even out the slow swells a little, so that no gust sticks out each time round
    e, k = env(x, 200); m = np.convolve(np.pad(e, 6, 'edge'), np.ones(13) / 13, 'valid'); x = x * np.interp(np.arange(len(x)), np.arange(len(m)) * k, (np.median(m) / m) ** .6)[:, None]
    t = np.linspace(0, np.pi / 2, f)[:, None]; y = x[:n].copy(); y[:f] = x[:f] * np.sin(t) + x[n:n + f] * np.cos(t)
    y = np.concatenate([y, np.roll(y, n * 5 // 11, 0)], 1); y = np.stack([y[:, 0] * .85 + y[:, 1] * .3, y[:, 1] * .85 + y[:, 0] * .3], 1)
    y *= 10 ** (want / 20) / y.std(); y = np.tanh(y / .7) * .7; p = int(.15 * SR); mp3(f'{OUT}/air-{name}.mp3', np.concatenate([y[-p:], y, y[:p]]), 64); return round(n / SR, 4)

def main():
    L = {n: air(n, *a) for n, a in dict(
        wind=(371719, .5, 11, -24, 90), gale=(45642, .3, 9, -24, 90), sea=(82103, 1, 23, -22, 50), calm=(372020, 1, 24, -24, 60), stream=(98454, .5, 18, -25, 120), rain=(387225, 1, 20, -25, 120),
        night=(129678, .5, 13, -27, 700), birds=(427085, 1, 21, -26, 700), fire=(264312, .5, 13, -23, 70)).items()}
    F = {}
    F['grass'] = hits(hp(load(379175), 180), 5, .34); F['snow'] = hits(hp(load(262699), 90), 5, .4); F['stone'] = hits(hp(load(388504), 60), 5, .17); F['sand'] = [peak(lp(best(hp(load(i), 150), .42), 2600)) for i in (422743, 422747, 422758)]; F['wood'] = hits(hp(load(273421), 50), 5, .28)
    F['armour'] = hits(hp(load(336563), 900), 4, .3)
    thud = [hits(load(i), 1, .5, pre=.005)[0] for i in (164583, 13865, 389665)]; bark = hits(load(183453), 2, .4, pre=.004)
    F['hit'] = [add(thud[0], bark[0] * .4), add(thud[1], bark[1] * .4), add(thud[2], bark[0] * .3)]
    boom = cut(load(255111), 0, 4.2, .005, 2); quake = best(hp(load(366090), 30), 3.6); ice = [hits(load(i), 1, .9, pre=.004)[0] for i in (263905, 263931)]
    F['heavy'] = [add(rate(thud[0], .7), cut(load(186949), 0, 1.6, .002, .9) * .8), add(rate(thud[2], .75), cut(load(186951), 0, 1.5, .002, .8) * .8)]
    F['boom'] = [add(boom, cut(load(186952), 0, 1.6, .002, 1) * .55)]; F['quake'] = [quake]; F['ice'] = ice; F['crack'] = bark
    F['whoosh'] = [peak(fade(front(load(i), .05), .01, .08), .7) for i in (60001, 60002, 60003, 395264, 395265)]
    F['swoop'] = [peak(fade(front(rate(load(395266), .3), .15), .05, .5))]
    F['roar'] = [best(load(185069), 3.2), rate(best(load(185069), 2.8), .8)]; F['growl'] = [best(rate(load(270383), .72), 1.3)]
    F['coin'] = [peak(fade(front(load(i), .004), .002, .2), .6) for i in (349274, 349275, 349276)]
    F['drip'] = [peak(fade(front(load(i), .01), .002, .2), .7) for i in (166315, 166316, 166318)]
    F['bell'] = [peak(fade(load(219047), .003, 1.5))]; F['chime'] = [best(load(423491), 4)]
    F['gull'] = [best(hp(load(174903), 500), 2.4)]; F['owl'] = [best(lp(hp(load(159727), 200), 900), 3)]; F['raven'] = [peak(fade(hp(hp(load(346318), 700), 500), .01, .3))]
    F['thunder'] = [best(load(346275), 7), best(load(238689), 6)]; F['creak'] = [cut(hp(front(load(337153)), 150), 0, 1.15, .05, .3), peak(fade(rate(cut(hp(front(load(337153)), 150), 0, 1.15, .05, .3), .7), .05, .4))]
    x = np.zeros((int(.2 * SR), 1), 'float32'); x[int(.1 * SR):int(.1 * SR) + 24] = .95; J = {}
    for k, q in F.items():
        J[k] = []
        for y in q: J[k].append([round(len(x) / SR - .1, 4), round(len(y) / SR, 3)]); x = np.concatenate([x, y, np.zeros((int(.09 * SR), 1), 'float32')])
    mp3(f'{OUT}/fx.mp3', x, 72); json.dump({'air': L, 'fx': J}, open(f'{OUT}/fx.json', 'w'), separators=(',', ':')); print(len(x) / SR, 's', L); print(sorted(used)); json.dump(sorted(used), open('/tmp/used.json', 'w'))
main()
