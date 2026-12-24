"""The music of The Atlas, written as a score and played by orchestra.py. Our own compositions.
   python3 tools/score/score.py [names...]   writes assets/score/*.mp3 and the list in assets/score/list.json
One four-note tune runs through everything: the notes of the forgotten name (steps 5 3 2 3 of the scale). Every land
hears it in its own way, and nobody hears all of it until the end of the story."""
import sys, os, json, subprocess, tempfile
import numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
import orchestra as O
from orchestra import SR, note, drum
from scipy.signal import oaconvolve

OUT = os.path.join(os.path.dirname(__file__), '../../assets/score')
MAJ = [0, 2, 4, 5, 7, 9, 11]; MIN = [0, 2, 3, 5, 7, 8, 10]; DOR = [0, 2, 3, 5, 7, 9, 10]; LYD = [0, 2, 4, 6, 7, 9, 11]
PHR = [0, 1, 3, 5, 7, 8, 10]; HIJ = [0, 1, 4, 5, 7, 8, 10]; PEN = [0, 2, 4, 7, 9]; HAR = [0, 2, 3, 5, 7, 8, 11]
P = 'Percussion/'; V1 = 'VSCO 1 Percussion/drums/'
BD = [P + f'BDrumNewhit_v{v}_rr1_Sum.wav' for v in range(1, 8)]
TIMP = {i: P + f'Timpani/Timpani{i}_Hit_v3_rr1_Sum.wav' for i in range(1, 6)}
TIMPQ = {i: P + f'Timpani/Timpani{i}_Hit_v1_rr1_Sum.wav' for i in range(1, 6)}


class Piece:
    """bars and beats in, sound out. Parts (stems) share the same clock, so the game can fade them in and out."""
    def __init__(s, name, bpm, beats, bars, root, scale, loop=True, seed=1, hall=3.4, wet=.5, lead=0):
        s.name, s.bpm, s.beats, s.bars, s.root, s.scale, s.loop = name, bpm, beats, bars, root, scale, loop
        s.b = 60 / bpm; s.len = bars * beats * s.b; s.rng = np.random.default_rng(seed); s.hall, s.wet = hall, wet
        s.n = int(round(s.len * SR)); s.tail = int((hall + 5) * SR); s.st = {}; s.stem = 'a'; s.lead = lead

    def bus(s):
        if s.stem not in s.st: s.st[s.stem] = [np.zeros((s.n + s.tail, 2), 'float32'), np.zeros((s.n + s.tail, 2), 'float32')]
        return s.st[s.stem]

    def put(s, x, beat, pan=0, deep=.3, gain=1.):
        k = int(round(beat * s.b * SR)); dry, wet = s.bus()
        if k < 0: x = x[-k:]; k = 0
        x = x[:len(dry) - k]; 
        if not len(x): return
        L, R = np.sqrt((1 - pan * .8) / 1.), np.sqrt((1 + pan * .8) / 1.)
        y = x * (gain * np.array([L, R], 'float32')); m = k + len(y); dry[k:m] += y * (1 - deep * .55); wet[k:m] += y * deep

    def deg(s, d): n = len(s.scale); return s.root + s.scale[d % n] + 12 * (d // n)

    def play(s, who, beat, d, beats, vel=.5, late=None, oct=0, chrom=None, **k):
        """one note: step d of the scale, for some beats"""
        m = (chrom if chrom is not None else s.deg(d)) + 12 * oct; _, sus, pan, deep, att = O.INS[who]
        h = s.rng.normal(0, .012 if sus else .006) / s.b
        s.put(note(who, m, beats * s.b, vel * (1 + s.rng.normal(0, .04)), s.rng, **k), beat + h - att * .6 / s.b, pan + s.rng.normal(0, .03), deep)

    def tune(s, who, start, text, step=1., vel=.5, oct=0, hold=1.06, **k):
        """a melody in letters: a number is a step of the scale, '-' holds, '.' rests, ' / ' only for reading. (12) for two digits"""
        import re
        t = re.findall(r'\((-?\d+)\)|(\d)|([-.])', text.replace(' ', '').replace('/', '')); i = 0
        while i < len(t):
            a, b, c = t[i]
            if c: i += 1; continue
            j = i + 1
            while j < len(t) and t[j][2] == '-': j += 1
            s.play(who, start + i * step, int(a or b), (j - i) * step * hold, vel * (1.08 if i % 4 == 0 else .96), oct=oct, **k); i = j

    def chord(s, beat, ds, beats, vel, who=None, swell=(.35, .5, .35), oct=0, over=.6):
        """strings from low to high; every note breathes in and out"""
        for i, d in enumerate(ds):
            m = s.deg(d) + 12 * oct; w = who or ('basses' if m < 40 else 'cellos' if m < 55 else 'violas' if m < 65 else 'violins')
            s.play(w, beat, d, beats + over, vel * (.9 if i else 1.05), oct=oct, a=.5, r=1.2, swell=swell)

    def hit(s, path, beat, gain=1., rate=1., pan=0, deep=.45, **k): s.put(drum(path, 1, rate, **k), beat + s.rng.normal(0, .004) / s.b, pan, deep, gain)
    def boom(s, beat, v=.7, rate=.8):
        """a great drum: the deep one, and a skin above it that small phone speakers can play too"""
        s.hit(BD[min(6, int(v * 6.99))], beat, v * .72, rate * (1 + s.rng.normal(0, .01)), 0, .4)
        s.hit(P + f'Tumba-HitN_v{1 + int(v * 2.99)}_rr{1 + int(s.rng.integers(2))}_Sum.wav', beat, v * .34, rate * .8, .05, .5)

    def render(s, want=-18, loop_from=None):
        ir = O.hall(s.hall, 5); out = {}
        for k, (dry, wet) in s.st.items():
            w = np.stack([oaconvolve(wet[:, c], ir[:, c])[:len(wet)] for c in (0, 1)], 1); w = O.hp(w, 90)
            x = O.hp(dry + w * s.wet * 1.0, 28)
            out[k] = x.astype('float32')
        tot = sum(out.values()); g = 1.
        if s.loop:
            for k in out:
                x = out[k]; y = x[:s.n].copy(); t = x[s.n:]
                while len(t): m = min(len(t), s.n); y[:m] += t[:m]; t = t[m:]
                out[k] = y
            tot = sum(out.values())
        # one loudness for the whole piece, then a gentle ceiling; the parts keep their balance
        w = O.hp(tot, 120); f = SR * 3; m = np.array([np.sqrt((w[i:i + f] ** 2).mean()) for i in range(0, max(1, len(w) - f), f // 2)]) + 1e-9
        g = 10 ** (want / 20) / np.percentile(m, 85)
        info = {'l': round(s.len, 4)}
        for k in out:
            x = out[k] * g; x = np.where(np.abs(x) > .5, np.sign(x) * (.5 + .42 * np.tanh((np.abs(x) - .5) / .42)), x)
            if s.loop: pre = int(.15 * SR); x = np.concatenate([x[-pre:], x, x[:pre]])
            else:
                e = np.abs(x).max(1); q = np.nonzero(e > .0008)[0]; x = x[:q[-1] + 1]; w = int(.3 * SR); x[-w:] *= np.linspace(1, 0, w)[:, None]
            out[k] = x
        info['s'] = sorted(out); info['o'] = 0 if s.loop else 1
        if s.lead: info['i'] = s.lead; info['le'] = round(s.len, 4)
        return out, info


def save(name, out, info, kb=80):
    os.makedirs(OUT, exist_ok=True)
    for k, x in out.items():
        p = f'{OUT}/{name}-{k}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-joint_stereo', '1', '-map_metadata', '-1', p], input=x.astype('<f4').tobytes(), check=True)
    return name, info

W = {}
def piece(f): W[f.__name__.rstrip('_')] = f; return f

# ------------------------------------------------------------------ the lands: part a is always there, part b comes and goes
@piece
def hub():
    """the village: warm and small, and one step is always missing at the end of the line"""
    p = Piece('hub', 66, 3, 24, 50, MAJ, seed=11, wet=.55); CH = [[0, 5, 0, 2, 0, 4, 3, 4], [0, 5, 0, 2, 3, 0, 2, 4], [0, 5, 0, 2, 3, 0, 2, 4]]
    for r in range(3):
        for i, c in enumerate(CH[r]):
            b = (r * 8 + i) * 3; hi = c + 7; p.chord(b, [c, c + 4, hi + 2], 3, .34 + .05 * (r == 2)); 
            for k, d in enumerate([0, 4, 7, 9, 11, 9] if r else [0, None, 7, None, 9, None]):
                if d is not None and not (i == 7 and k > 3): p.play('harp', b + k * .5, c + d, 1.6, .34 + .06 * (k == 0))
    p.stem = 'b'
    p.tune('flute', 0, '(11)--/9-8/9-(10)/(11)-9/ (11)--/9-8/7--/8--', 1, .38, oct=0)
    p.tune('violin', 24, '(11)--/9-8/9-(10)/(11)-9/ (12)-(11)/9-(10)/(11)-9/8--', 1, .42)
    p.tune('cellos', 48, '4--/2-1/2-3/4-2/ 5-4/2-3/4-2/1--', 1, .42, oct=1); p.tune('flute', 60, '(14)-(12)/(11)-9/(11)-9/8--', 1, .34)
    return p.render(-20)

@piece
def geo():
    """the lighthouse land: long waves in the low strings, a horn that calls and gets no answer until the very end"""
    p = Piece('geo', 54, 4, 14, 38, DOR, seed=12, hall=4.2, wet=.7); ch = [0, 4, 6, 3, 0, 4, 0, 2, 0, 4, 5, 2, 0, 0]
    for i, c in enumerate(ch):
        b = i * 4; p.chord(b, [c, c + 4, c + 7, c + 11], 4, .44, swell=(.18, .55, .2)); p.play('bassesP', b, c, 2, .28)
        if i % 2: p.play('violinsT', b, c + 18, 4, .17, a=1.2, r=1.5, swell=(.1, .5, .05))
    p.stem = 'b'
    for b, t, v in ((2, '4-2-1---', .5), (18, '4-2-1-2-/4---', .55), (34, '4-2-1---', .5)): p.tune('horns', b, t, .5, v, oct=2)
    p.tune('violin', 24, '(14)-(13)(12)/(11)--(9)/(11)---/', 1, .34); p.tune('violin', 44, '(11)-(9)(8)/(9)-(10)(11)/(11)----', 1, .38)
    p.tune('horns', 48, '4-2-1-2-', .5, .3, oct=2); p.hit(P + 'susCymb1-cresc-Long_v1.wav', 26, .12); p.hit(P + 'susCymb1-cresc-Median_v1.wav', 41, .12)
    for b in (0, 16, 32): p.boom(b, .22, .7)
    return p.render(-20)

@piece
def nature():
    """the forest: tender; the bassoon is the old tree, the flute the girl who once played under it"""
    p = Piece('nature', 58, 4, 14, 53, LYD, seed=13, hall=3.8, wet=.65); ch = [0, 1, 0, 4, 5, 2, 0, 0, 5, 4, 0, 2, 4, 0]
    for i, c in enumerate(ch):
        b = i * 4; p.chord(b, [c - 7, c, c + 4, c + 9], 4, .33, swell=(.3, .5, .3))
        for k, d in ((0, 0), (1.5, 7), (2.5, 9)): p.play('harp', b + k, c + d, 2, .27)
    for i in range(0, 14, 2): p.play('violins', i * 4, ch[i] + 18, 4, .14, a=1.5, r=2)
    p.stem = 'b'
    p.tune('flute', 1, '(11)-9-8--9/(11)-------', 1, .36); p.tune('bassoon', 14, '4-2-1-2-4---', 1, .4)
    p.tune('flute', 27, '(12)(11)9-8-9-/(11)-(13)-(11)---', 1, .36); p.tune('bassoon', 42, '5-4-2-1---', 1, .4); p.tune('clarinet', 42, '9-8-6-4---', 1, .24)
    return p.render(-21)

@piece
def bel():
    """the autumn valley: a violin and the cellos, two friends who never speak at the same time"""
    p = Piece('bel', 60, 4, 16, 45, MIN, seed=14, hall=3.6, wet=.6); ch = [0, 4, 2, 6, 5, 6, 3, 4, 3, 5, 0, 4, 3, 4, 5, 6]
    for i, c in enumerate(ch):
        b = i * 4; p.chord(b, [c, c + 4, c + 9], 4, .32); 
        for k in range(8):
            if k in (0, 2, 3, 5, 6): p.play('harp', b + k * .5, c + [0, 4, 7, 9, 11, 9, 7, 4][k], 1.4, .24)
    p.stem = 'b'
    p.tune('violin', 0, '(11)-9-/8-9(10)/(11)--9/8---', 1, .42); p.tune('cellos', 16, '7-(9)-/8-7(6)/5--6/4---', 1, .42)
    p.tune('violin', 32, '(14)-(12)(11)/(12)-(9)-/(11)-(9)8/6---', 1, .46); p.tune('cellos', 48, '7-5-/6-5(4)/5-(2)-/1---', 1, .44)
    return p.render(-20)

@piece
def math_():
    """the city of numbers: patterns of eight, and the eighth note is always missing, like the empty chair"""
    p = Piece('math', 63, 4, 16, 47, LYD, seed=15, hall=4, wet=.65); ch = [0, 0, 1, 1, 5, 5, 4, 4] * 2
    for i, c in enumerate(ch):
        b = i * 4; pat = [0, 4, 7, 8, 11, 8, 7]
        for k, d in enumerate(pat): p.play('piano', b + k * .5, c + d, 1.2, .26 + .05 * (k == 0), oct=0)
        if i % 2 == 0: p.chord(b, [c - 7, c, c + 4], 8, .3, swell=(.2, .5, .2))
    p.stem = 'b'
    for i, c in enumerate(ch):
        if i % 2 == 1: p.play('glock', i * 4 + 3, c + 18 if p.deg(c + 18) + 0 >= 74 else c + 25, 3, .12)
    p.tune('clarinet', 8, '(11)--9/8--9/(11)---/----', 1, .32); p.tune('violins', 32, '(11)--9/8-9(10)/(11)--(13)/(12)---/(11)--9/8---', 1, .3)
    p.tune('cellos', 32, '7---/5---/6---/8---/7---/5---', 1, .32)
    return p.render(-21)

@piece
def hist():
    """the old hills: a drone under the ground, an oboe that remembers, hand drums far away"""
    p = Piece('hist', 56, 4, 14, 38, HIJ, seed=16, hall=4.4, wet=.75)
    for i in range(7): p.play('basses', i * 8, 0, 8.6, .4, a=1.2, r=2); p.play('cellos', i * 8, 4, 8.6, .26, a=1.5, r=2); p.play('cellos', i * 8 + 4, 7, 6, .22, a=1.5, r=2, swell=(.2, .5, .1))
    for i in range(14):
        b = i * 4
        if i % 7 != 6:
            for k, v in ((0, .5), (1.5, .24), (2.5, .34), (3, .2)): p.hit(V1 + 'bass/bdrum2_pp_1.wav' if 0 else P + 'Tumba-HitN_v1_rr1_Sum.wav', b + k, v * .32, .72, .2, .6)
    p.hit(P + 'gongHit_p.wav', 0, .3); p.hit(P + 'gongscrape_pp.wav', 28, .25); p.hit(P + 'bassdrum_rub1_v1.wav', 20, .1)
    p.stem = 'b'
    p.tune('oboe', 2, '(11).(12)(11)/(10)(9)(8)-/(9)---', .75, .42, oct=1); p.tune('oboe', 18, '(11)(12)(14)-/(12)(11)(10)(9)/(8)---/(7)-----', .75, .44, oct=1)
    p.tune('violas', 32, '7--8/9-8-/7---/----', 1, .36, oct=1); p.tune('oboe', 44, '(11)-9-/8-9-/8---', 1, .38, oct=1)
    return p.render(-20)

@piece
def eng():
    """the island in the rain: a clock in the plucked strings, a piano that writes the same letter again and again"""
    p = Piece('eng', 72, 4, 16, 53, MAJ, seed=17, hall=3.2, wet=.55); ch = [0, 2, 1, 4, 3, 0, 5, 3] * 2
    for i, c in enumerate(ch):
        b = i * 4; p.chord(b, [c - 7, c + 2, c + 4], 4, .27)
        for k in range(4): p.play('violasP' if k % 2 else 'cellosP', b + k, c + (4 if k % 2 else 0), .6, .2)
    p.stem = 'b'
    for r in (0, 1): p.tune('piano', r * 32, '(11).9.8.9./(11)..(12)(11).9./(10).8.7.8./(8)......./(12).(11).9.8./(9)..(11)(9).8./(10)..9(8).7./8.......', .5, .4 + .03 * r, hold=1.6)
    p.tune('clarinet', 32, '9---/6---/5---/6---/7---/9---/7---/5---', 1, .27); p.tune('violins', 48, '(14)---/(11)---/(12)---/(12)---', 1, .22)
    return p.render(-20)

@piece
def bay():
    """the icy bay: only lights, stars and still water, before a hard truth"""
    p = Piece('bay', 48, 4, 12, 45, LYD, seed=18, hall=5.5, wet=1.); 
    for i, c in enumerate([0, 1, 5, 0, 4, 1]): p.chord(i * 8, [c + 7, c + 11, c + 15], 8, .22, swell=(.15, .5, .12)); p.play('basses', i * 8, c - 0, 8, .22, a=2, r=3, swell=(.2, .5, .1))
    for b, n in ((1, 1), (17, 2), (33, 3)): p.hit(P + f'susCymb1-bow-{n}.wav', b, .1, .8, -.3, .9)
    p.stem = 'b'
    for b, t in ((2, '(18)-(16)-(15)---'), (20, '(18)-(16)-(15)-(16)-'), (36, '(19)-(18)---')): p.tune('glock', b, t, 1, .13, oct=0, hold=2)
    p.tune('violin', 10, '(11)--9/8---', 1.5, .2); p.tune('piano', 28, '4.2.1.2.', 1, .28, oct=1, hold=2.5)
    return p.render(-23)

@piece
def cave():
    """under the ground: something very large, far away, breathing"""
    p = Piece('cave', 46, 4, 10, 36, PHR, seed=19, hall=5.5, wet=1.)
    for i, c in enumerate([0, 0, 1, 0, 0]): p.play('basses', i * 8, c, 8.5, .45, a=2, r=3, swell=(.3, .5, .2)); p.play('cellosT', i * 8 + 2, c + 7, 5, .16, a=2, r=2.5, swell=(.1, .6, .05))
    for b, n, g in ((0, 1, .13), (13, 3, .11), (26, 2, .13)): p.hit(P + f'bassdrum_rub{n}_v1.wav', b, g, .7)
    p.hit(P + 'susCymb1-bow-4.wav', 8, .12, .6, .4, .9); p.hit(P + 'gongscrape_mf.wav', 22, .16, .7); p.hit(P + 'susCymb1-scrape1_v1.wav', 33, .1, .7, -.4, .9)
    p.stem = 'b'
    p.tune('piano', 4, '4...2...1-------', 1, .3, oct=1, hold=3); p.tune('piano', 24, '4..2..1..2......', 1, .3, oct=1, hold=3); p.play('horns', 32, 0, 5, .3, oct=1, a=1, r=2, swell=(.2, .6, .1))
    return p.render(-21)

@piece
def pagoda():
    """the high pagoda: thin air, a harp, a gong, and wind"""
    p = Piece('pagoda', 60, 4, 14, 50, PEN, seed=20, hall=4.6, wet=.8); ln = ['0 5 7 9', '2 6 8 .', '1 5 9 8', '0 4 7 .']
    for i in range(14):
        b = i * 4
        for k, d in enumerate(ln[i % 4].split()):
            if d != '.': p.play('harp', b + k * 1. + (.5 if k == 3 else 0), int(d), 3, .3)
        if i % 2 == 0: p.chord(b, [(0, 2, 1, 0)[i // 2 % 4], (3, 4, 3, 3)[i // 2 % 4]], 8, .28, swell=(.2, .5, .15))
    p.hit(P + 'gongHit_p.wav', 0, .22); p.hit(P + 'gongHit_p.wav', 32, .16, .8)
    p.stem = 'b'; p.tune('flute', 5, '(9)-8-7-8-/(9)-(10)-8---', 1, .36); p.tune('flute', 29, '(12)-(10)-9-8-/7-8-7-----', 1, .36); p.tune('violin', 46, '(9)-8-7---', 1, .26)
    return p.render(-21)

# ------------------------------------------------------------------ danger and fights: part a is the pulse, b the weight, c the brass
def war(p, bars, a=1., every=((0, .9), (1.5, .5), (2, .62), (3, .75), (3.5, .45))):
    for i in range(*bars):
        for k, v in every: p.boom(i * p.beats + k, v * a, .78 if k == 0 else .95)
        if i % 4 == 3:
            for k in range(4): p.hit(TIMP[2 + k % 3], i * p.beats + 3 + k * .25, .2 * a + .06 * k, 1, .1, .5)

@piece
def tense():
    """something is near: no tune, only a heartbeat in the drums and low strings that lean closer. Fits under every land"""
    p = Piece('tense', 60, 4, 6, 38, PHR, seed=21, hall=3.2, wet=.6)
    for i in range(6): p.boom(i * 4, .5, .62); p.boom(i * 4 + .45, .3, .62); p.boom(i * 4 + 2, .42, .62); p.boom(i * 4 + 2.45, .26, .62)
    for i in range(3): p.play('bassesS', i * 8 + 1, 0, .4, .3); p.play('cellosT', i * 8, 0, 7.4, .3, a=1.5, r=1.5, swell=(.2, .8, .2)); p.play('basses', i * 8, 0, 8, .35, a=1.5, r=2, swell=(.3, .8, .3))
    p.play('violinsT', 12, 7, 10, .16, a=3, r=2, swell=(.1, .8, .1)); p.hit(P + 'bassdrum_rub2_v1.wav', 9, .1, .8)
    return p.render(-22)

@piece
def fight():
    p = Piece('fight', 104, 4, 16, 38, MIN, seed=22, hall=2.6, wet=.42); ch = [0, 6, 2, 4, 0, 6, 3, 4, 5, 2, 3, 6, 5, 2, 3, 4]
    ost = [0, 0, 7, 0, 0, 7, 0, 8]
    for i, c in enumerate(ch):
        for k, d in enumerate(ost):
            v = .5 if k in (0, 3, 6) else .34; p.play('cellosS', i * 4 + k * .5, c + d, .3, v); p.play('violasS', i * 4 + k * .5, c + d + 7, .3, v * .8)
        p.play('bassesS', i * 4, c, .5, .6); p.play('bassesS', i * 4 + 1.5, c, .4, .45); p.play('bassesS', i * 4 + 3, c, .4, .5)
    war(p, (0, 16), .62); p.stem = 'b'
    for i, c in enumerate(ch):
        p.play('trombonesS', i * 4, c + 7, .6, .5); p.play('tubaS', i * 4, c, .6, .5); p.play('trombonesS', i * 4 + 1.5, c + 7, .4, .4)
        for k in range(16): p.play('violinsS', i * 4 + k * .25, c + 14 + (0, 2, 4, 2)[k % 4], .2, .34 if k % 4 else .46)
    war(p, (0, 16), .85, ((0, 1), (.75, .4), (1.5, .6), (2.5, .5), (3, .8), (3.5, .5)))
    p.stem = 'c'
    p.tune('horns', 0, '4---2---/1---2---/4-------/6---5---/ 4---2---/1---2---/3---5---/4-------', .5, .74, oct=1); p.tune('horns', 32, '7---5---/4---5---/7-------/8---9---/ 7---5---/4---5---/3---5---/4-------', .5, .8, oct=1)
    for i, c in enumerate(ch): p.chord(i * 4, [c + 7, c + 11, c + 14], 4, .42, swell=(.6, .5, .7))
    for b in (0, 32): p.hit(P + 'cymbal-crash1_mf_rr1.wav', b, .3); p.hit(P + 'susCymb1-cresc-Short_v1.wav', b + 28, .3)
    return p.render(-17)

@piece
def boss():
    p = Piece('boss', 88, 4, 16, 36, HAR, seed=23, hall=3.4, wet=.5); ch = [0, 4, 0, 5, 0, 4, 3, 4] * 2
    for i, c in enumerate(ch):
        for k in range(12): d = (0, 0, 2, 0, 1, 0, 0, 0, 2, 0, 1, -1)[k]; p.play('cellosS', i * 4 + k / 3, c + d + 7, .25, .5 if k % 3 == 0 else .32); 
        p.play('bassesS', i * 4, c, .6, .7); p.play('basses', i * 4, c, 4, .4, swell=(.4, .7, .6)); p.play('tubaS', i * 4, c, .8, .5)
    war(p, (0, 16), .7, ((0, 1), (.667, .5), (2, .8), (2.667, .45), (3.333, .5))); p.stem = 'b'
    for i, c in enumerate(ch):
        for d, v in ((0, .7), (4, .55)): p.play('trombones', i * 4, c + d + 7, 3.4, v * .8, swell=(.9, .1, .45))
        for k in range(12): p.play('violinsS', i * 4 + k / 3, c + 14 + (0, 2, 4, 5, 4, 2)[k % 6], .2, .4 if k % 3 == 0 else .28)
        p.hit(P + 'Anvil_Hit1_v1_Sum.wav', i * 4 + 2, .1, .7) if i % 2 else 0
    war(p, (0, 16), .9, ((0, 1), (1, .6), (1.667, .5), (2, .9), (3, .7), (3.333, .5), (3.667, .6)))
    p.stem = 'c'
    for r, o in ((0, 1), (32, 1)):
        p.tune('horns', r, '4--2/1--2/4---/5-4-/ 4--2/1--3/5-7-/6---', 1, .85, oct=o); p.tune('trumpets', r + 16, '4--2/1--3/5-7-/6---', 1, .5, oct=2)
    for i, c in enumerate(ch): p.chord(i * 4, [c + 14, c + 16, c + 18], 4, .42, who='violins', swell=(.6, .4, .8))
    for b in (0, 16, 32, 48): p.hit(P + 'cymbal-crash1_ff_rr1.wav', b, .3); p.hit(P + 'gongHit_mf.wav', b, .3)
    return p.render(-16.5)

@piece
def light():
    """the guardian is nearly free: the same fight, turned from dark to bright"""
    p = Piece('light', 104, 4, 16, 38, MAJ, seed=24, hall=3.2, wet=.5); ch = [0, 5, 2, 4, 3, 5, 0, 4, 5, 0, 5, 3, 5, 2, 1, 4]
    for i, c in enumerate(ch):
        for k in range(8): p.play('violasS', i * 4 + k * .5, c + (7, 9, 11, 9)[k % 4], .3, .42 if k % 4 == 0 else .3); p.play('violinsS', i * 4 + k * .5, c + (14, 16, 18, 16)[k % 4], .3, .3)
        p.play('basses', i * 4, c, 4, .5); p.chord(i * 4, [c + 4, c + 7, c + 9, c + 14], 4, .4, swell=(.6, .5, .7)); p.play('harp', i * 4, c + 7, 2, .4)
    p.tune('horns', 0, '4---2-1-/2---3---/4---2---/1-------/ 5---4-2-/2---3---/4---5---/6-------', .5, .7, oct=2); p.tune('horns', 32, '7---5-4-/4---5---/7---9---/7-------/ 7---8---/6---7---/8---7---/8-------', .5, .74, oct=1)
    p.tune('violins', 32, '(14)---(12)-(11)-/(11)---(12)---/(14)---(16)---/(14)-------/ (14)---(15)---/(13)---(14)---/(15)---(14)---/(15)-------', .5, .5)
    war(p, (0, 16), .7)
    for b in (0, 32): p.hit(P + 'cymbal-crash1_mf_rr2.wav', b, .3)
    return p.render(-17)

@piece
def race():
    p = Piece('race', 138, 4, 24, 40, MIN, seed=25, hall=2.2, wet=.32); ch = [0, 2, 0, 6, 5, 3, 6, 4] * 2 + [5, 0, 6, 2, 5, 3, 6, 0]
    for i, c in enumerate(ch):
        for k in range(8): p.play('cellosS', i * 4 + k * .5, c + (0, 7, 0, 0, 7, 0, 4, 7)[k], .25, .52 if k % 3 == 0 else .36)
        p.play('bassesS', i * 4, c, .5, .6); p.play('bassesS', i * 4 + 2.5, c, .5, .5)
        for k in range(8): p.hit(V1 + '../varWood/x' if 0 else P + 'Tamb1-Hit_v1_rr1_Sum.wav', i * 4 + k * .5, .09 if k % 2 else .05, 1, .4, .2)
        if i >= 8:
            for k in range(16): p.play('violinsS', i * 4 + k * .25, c + 14 + (0, 2, 4, 7, 4, 2, 4, 2)[k % 8], .2, .3)
    war(p, (0, 24), .8, ((0, 1), (1, .55), (1.5, .5), (2.5, .7), (3, .6)))
    p.tune('horns', 32, '4-2-1-2-/4---5---/4-2-1-2-/6-------/ 7-5-4-5-/7---8---/6---5---/4-------', .5, .7, oct=1); p.tune('horns', 64, '7-5-4-5-/7---9---/8-6-5-6-/9-------/ 7-5-4-5-/7---8---/6---8---/9-------', .5, .74, oct=1); p.tune('trumpets', 64, '7-5-4-5-/7---9---/8-6-5-6-/9-------', .5, .42, oct=1)
    for b in (0, 32, 64): p.hit(P + 'cymbal-crash1_mf_rr1.wav', b, .3)
    return p.render(-17)

@piece
def quiz():
    p = Piece('quiz', 96, 4, 16, 48, DOR, seed=26, hall=2., wet=.3); ch = [0, 3, 6, 4] * 4
    for i, c in enumerate(ch):
        for k, d in ((0, 0), (1, 4), (1.5, 7), (2.5, 4), (3, 2)): p.play('cellosP', i * 4 + k, c + d, .5, .4)
        p.play('bassesP', i * 4, c - 7, 1, .45); p.play('violinsP', i * 4 + 2, c + 11, .4, .28); p.play('violinsP', i * 4 + 3.5, c + 9, .4, .22)
        for k in range(8): p.hit(P + 'Claves1_Hit_v1_rr1_Sum.wav', i * 4 + k * .5, .05 if k % 2 == 0 else .025, .8, -.3, .3)
    p.tune('clarinet', 16, '7.8.9-7./8-6-4---', .5, .34, oct=1); p.tune('bassoon', 32, '4.2.1.2./4---5---/4.2.1.2./1---', .5, .36, oct=1); p.tune('flute', 48, '4.2.1.2./4---5---/6.5.4.2./4---', .5, .32, oct=2)
    return p.render(-20)

# ------------------------------------------------------------------ the story
@piece
def still():
    """almost silence: one very high, very quiet string note and air"""
    p = Piece('still', 60, 4, 6, 50, MIN, seed=31, hall=5, wet=1.); p.play('violins', 0, 18, 13, .12, a=4, r=4); p.play('violins', 12, 18, 13, .12, a=4, r=4); p.play('basses', 4, -7, 12, .1, a=4, r=4)
    return p.render(-33)

@piece
def lantern():
    """the lantern evening: the whole tune, on harp and glockenspiel like a music box, with warm strings under it"""
    p = Piece('lantern', 72, 4, 16, 50, MAJ, seed=32, hall=3.6, wet=.6); ch = [0, 4, 5, 0, 3, 5, 3, 4, 5, 2, 3, 5, 0, 4, 4, 0]; T = '4--2/1---/2-34/2---/5--4/2---/3-42/1---/ 7--5/4---/3-21/0---/4--2/1---/2-31/0---'
    for i, c in enumerate(ch):
        p.chord(i * 4, [c - 7 if c else 0, c + 4, c + 7, c + 9], 4, .27 + .06 * (i > 7))
        for k, d in enumerate((0, 4, 7, 9)): p.play('harp', i * 4 + k + .5, c + d, 1.5, .18)
    p.tune('harp', 0, T, 1, .44, oct=1, hold=1.5); p.tune('glock', 0, T, 1, .085, oct=2, hold=2); p.tune('violin', 32, '7--5/4---/3-21/0---/4--2/1---/2-31/0---', 1, .3, oct=1)
    return p.render(-21)

@piece
def grey():
    """the forgetting: the lantern tune with its middle taken out; one long held note stays when everything else is gone"""
    p = Piece('grey', 50, 4, 10, 38, MIN, seed=33, hall=6, wet=1.1)
    p.play('violins', 0, 18, 21, .26, a=2.5, r=3); p.play('violins', 20, 18, 21, .26, a=2.5, r=3)
    for i, c in enumerate([0, 0, 5, 1, 0]): p.play('basses', i * 8, c, 8, .3, a=2.5, r=3, swell=(.3, .5, .2)); p.play('violasT', i * 8, c + 9, 7, .13, a=2, r=2.5, swell=(.1, .6, .05))
    p.tune('piano', 5, '4.....2.........', 1, .26, oct=2, hold=4); p.tune('piano', 25, '4.....1.........', 1, .24, oct=2, hold=4); p.hit(P + 'susCymb1-bow-2.wav', 14, .12, .7, 0, .9)
    return p.render(-24)

@piece
def lost():
    """she wakes and does not know you: ten seconds of one held note, then the lantern tune in minor on a piano, very alone"""
    p = Piece('lost', 58, 4, 38, 57, MIN, loop=False, seed=34, hall=4, wet=.7); p.lead = round((12 + 48 + 0) * p.b, 4); ch = [0, 4, 5, 0, 3, 5, 3, 4, 0, 4, 3, 4]
    p.play('violins', 0, 11, 13, .3, a=1.2, r=3); T = '4--2/1---/2-34/2---/5--4/2---/3-42/1---'
    for r in range(2):
        o = 12 + r * 48; p.tune('piano', o, T, 1, .34, oct=1, hold=1.7); p.tune('violin', o + 32, '4--2/1---/3-42/1---', 1, .28, oct=1)
        for i in range(12):
            c = ch[i]; b = o + i * 4; p.play('piano', b, c - 7, 4, .23); p.play('piano', b + 1.5, c, 2.4, .16)
            if i % 4 >= 2 or i > 7: p.chord(b, [c - 7, c, c + 4], 4, .25, swell=(.1, .6, .15))
    o, i = p.render(-23); i['l'] = round(48 * p.b, 4); i['i'] = round(60 * p.b, 4); i['le'] = round(108 * p.b, 4); return o, i

@piece
def dread():
    """the mountain turns round: 13 seconds from nothing to the first great hit at 6.5 s; then it breathes on"""
    p = Piece('dread', 60, 1, 26, 33, PHR, loop=False, seed=35, hall=4.6, wet=.8); 
    p.play('basses', .3, 0, 7, .5, a=3, r=2, swell=(.05, .95, 1)); p.play('basses', 1.5, 1, 6, .4, a=3, r=2, swell=(.05, .95, 1)); p.play('cellosT', 2.5, 7, 4.2, .4, a=2, r=.3, swell=(.05, 1, 1)); p.play('violinsT', 3.5, 22, 3.1, .3, a=2, r=.2, swell=(.05, 1, 1)); p.play('violinsT', 3.5, 21, 3.1, .3, a=2, r=.2, swell=(.05, 1, 1))
    p.hit(P + 'bassdrum_rub3_v1.wav', 1, .2, .6); p.hit(P + 'susCymb1-cresc-Median_v1.wav', 6.5 - 4.3, .0)
    def great(t, v):
        p.boom(t, 1. * v, .55); p.boom(t + .03, .9 * v, .8); p.hit(P + 'gongHit_f.wav', t, .55 * v, .7)
        for w, d in (('trombones', 0), ('trombones', 7), ('trombones', 8), ('tuba', 0), ('horns', 11), ('horns', 12)): p.play(w, t, d, 3.2, .8 * v, oct=0 if w != 'trombones' or d else 1, swell=(1, .05, .3), r=1.2)
        p.play('basses', t, 0, 5, .7 * v, swell=(1, .1, .3), r=1.5)
    great(6.5, 1); great(10.5, .8)
    for k in (8.5, 9, 12.5, 13): p.boom(k, .4, .6)
    for t in range(14, 26, 4): great(t, .62) if t == 14 else None; p.boom(t + 2, .4, .6); p.boom(t + 2.45, .28, .6); p.play('basses', t, 0, 4.4, .5, a=1, r=1.5, swell=(.4, .5, .4)); p.play('cellosT', t, 8, 4, .25, a=1, r=1.5, swell=(.2, .6, .2))
    p.lead = 14.; o, i = p.render(-17); i['le'] = 22.; return o, i

@piece
def chase():
    """the flight through the gorge, 26 s in three steps: low drums alone, then strings, then brass; after that it goes round"""
    p = Piece('chase', 148, 4, 24, 38, MIN, loop=False, seed=36, hall=2.8, wet=.42, ); bars = 24; ch = [0, 6, 2, 4, 5, 2, 3, 4]
    p.lead = round(16 * 4 * p.b, 4)
    for i in range(bars):
        c = ch[i % 8]; b = i * 4; g = min(1, .45 + i * .04)
        for k, v in ((0, 1), (.75, .45), (1.5, .6), (2.5, .5), (3, .8), (3.5, .4)): p.boom(b + k, v * g, .72 if k == 0 else .92)
        if i >= 2:
            for k in range(8): p.play('cellosS', b + k * .5, c + (0, 0, 7, 0, 0, 8, 7, 0)[k], .22, (.56 if k in (0, 2, 5) else .36) * min(1, .6 + i * .05)); p.play('bassesS', b + k * .5, c, .22, .4) if k in (0, 3, 6) else 0
        if i >= 5:
            for k in range(16): p.play('violinsS', b + k * .25, c + 14 + (0, 1, 2, 4, 2, 1, 2, 1)[k % 8], .16, .3 + .012 * min(12, i)); 
            for k in range(8): p.play('violasS', b + k * .5, c + 7 + (0, 4, 2, 4)[k % 4], .2, .4)
        if i >= 8: p.play('trombonesS', b, c + 7, .5, .7); p.play('tubaS', b, c, .5, .7); p.play('trombonesS', b + 1.5, c + 7, .4, .55); p.play('trombonesS', b + 3, c + 8, .4, .55)
    for s in (8, 16): p.tune('horns', s * 4, '4---2---/1---2---/4-------/6---5---/ 7---5---/4---5---/3---5---/4-------', .5, .85, oct=1); p.hit(P + 'cymbal-crash1_ff_rr1.wav', s * 4, .32)
    p.hit(P + 'susCymb1-cresc-Median_v1.wav', 25, .3); p.hit(P + 'cymbal-crash1_mf_rr1.wav', 20, .25)
    return p.render(-16.5)

@piece
def stand():
    """the last stand: the four notes of the name against the dark, higher every time"""
    p = Piece('stand', 76, 4, 24, 38, MIN, loop=False, seed=37, hall=3.8, wet=.55); p.lead = round(16 * 4 * p.b, 4); ch = [0, 6, 2, 3, 5, 0, 4, 6]
    for i in range(24):
        c = ch[i % 8]; b = i * 4; g = min(1, .7 + i * .15); p.chord(b, [c, c + 4, c + 7, c + 9], 4, .5 * g, swell=(.6, .6, .8)); 
        for k, v in ((0, 1), (1.5, .4), (2, .6), (3, .5), (3.5, .6)): p.boom(b + k, v * g * .9, .7 if k == 0 else .9)
        if i >= 2:
            for k in range(16): p.play('violasS' if k % 2 else 'cellosS', b + k * .25, c + 7 + (0, 2, 4, 2)[k % 4], .18, (.42 if k % 4 == 0 else .28) * g)
        if i >= 4: p.play('trombones', b, c + 7, 3.8, .55 * g, swell=(.8, .4, .8)); p.play('tuba', b, c, 3.8, .5 * g)
    for s in (0, 8, 16): 
        w = .78 if s == 0 else .85; p.tune('horns', s * 4, '4--2/1--2/4---/5-4-/ 7--5/4--5/6---/8---', 1, w, oct=1)
        if s: p.tune('violins', s * 4, '4--2/1--2/4---/5-4-/ 7--5/4--5/6---/8---', 1, .6, oct=2); p.tune('trumpets', s * 4 + 16, '7--5/4--5/6---/8---', 1, .5, oct=1); p.hit(P + 'cymbal-crash1_ff_rr2.wav', s * 4, .32)
    return p.render(-16.5)

# ------------------------------------------------------------------ short moments: played once over everything
@piece
def m_win():
    p = Piece('m_win', 96, 4, 2, 50, MAJ, loop=False, seed=41, hall=3, wet=.5); p.tune('horns', 0, '4.21/4---', .5, .6, oct=1); p.chord(2, [0, 4, 7, 9, 14], 3.5, .5, swell=(.8, .2, .3)); p.boom(2, .6); p.play('harp', 0, 7, 1, .4)
    for k in range(6): p.play('harp', 2 + k * .12, (7, 9, 11, 14, 16, 18)[k], 2, .36)
    return p.render(-19)

@piece
def m_great():
    """a guardian is freed, a rune is lit: the name's four notes, whole and bright"""
    p = Piece('m_great', 76, 4, 4, 50, MAJ, loop=False, seed=42, hall=4, wet=.6); p.hit(P + 'susCymb1-cresc-Short_v1.wav', 0, .3)
    p.tune('horns', 1, '4-2-1-2-/4-------', .5, .75, oct=1); p.tune('violins', 1, '4-2-1-2-/4-------', .5, .5, oct=2); p.chord(1, [0, 4, 7, 9], 4, .5, swell=(.6, .5, .7)); p.chord(5, [4, 8, 11, 13], 2, .5); p.chord(7, [0, 4, 7, 9, 14], 5, .55, swell=(.9, .1, .3)); 
    for b, v in ((1, .8), (5, .7), (7, .9)): p.boom(b, v, .75)
    for k in range(10): p.play('harp', 7 + k * .1, 7 + (0, 2, 4, 7, 9, 11, 14, 16, 18, 21)[k], 3, .36)
    return p.render(-17)

@piece
def m_land():
    """a new land opens in front of you: strings rise, one far horn"""
    p = Piece('m_land', 60, 4, 3, 50, MAJ, loop=False, seed=43, hall=5, wet=.9); p.chord(0, [0, 4, 7, 11, 15], 7, .42, swell=(.05, .6, .1), over=1.5); p.tune('horns', 3, '4-2-1---', .5, .42, oct=1); p.hit(P + 'susCymb1-cresc-Median_v1.wav', 0, .16); p.boom(3, .4, .6)
    return p.render(-20)

@piece
def m_boss():
    p = Piece('m_boss', 60, 4, 2, 36, HAR, loop=False, seed=44, hall=4.6, wet=.7); p.boom(0, 1, .55); p.boom(.02, .9, .8); p.hit(P + 'gongHit_f.wav', 0, .5, .75)
    for w, d in (('trombones', 7), ('trombones', 11), ('tuba', 0), ('horns', 14), ('horns', 13), ('basses', 0)): p.play(w, 0, d, 3, .85, swell=(1, .05, .3), r=1.5)
    return p.render(-15)

@piece
def m_fight():
    p = Piece('m_fight', 104, 4, 1, 38, MIN, loop=False, seed=45, hall=2.6, wet=.5); p.boom(0, .95, .65); p.hit(P + 'Timpani/Timpani2_Hit_v4_rr1_Sum.wav', 0, .4); p.play('cellosS', 0, 0, .4, .8); p.play('bassesS', 0, 0, .4, .8); p.play('hornsS', 0, 7, .5, .7); p.play('trombonesS', 0, 0, .5, .7, oct=1)
    return p.render(-17)

@piece
def m_down():
    p = Piece('m_down', 60, 4, 2, 45, MIN, loop=False, seed=46, hall=4.6, wet=.8); p.tune('cellos', 0, '4-2-1---', .75, .42, oct=1); p.chord(0, [0, 4], 5, .3, swell=(.4, .4, .1)); p.boom(0, .5, .55)
    return p.render(-21)

@piece
def m_find():
    p = Piece('m_find', 80, 4, 1, 62, LYD, loop=False, seed=47, hall=3.6, wet=.7)
    for k, d in enumerate((4, 2, 1, 2, 4)): p.play('harp', k * .28, d + 0, 2, .4); p.play('glock', k * .28, d + 14, 2, .1)
    p.chord(0, [0, 4, 9], 2.5, .22, swell=(.1, .6, .1)); return p.render(-22)


def go(n):
    o, i = W[n](); return save(n, o, i, 72 if n in ('still', 'cave', 'tense') else 88)

if __name__ == '__main__':
    names = sys.argv[1:] or list(W); L = f'{OUT}/list.json'
    J = json.load(open(L)) if os.path.exists(L) else {}
    with ProcessPoolExecutor(4) as ex:
        for n, i in ex.map(go, names): J[n] = i; print(n, i, flush=True)
    os.makedirs(OUT, exist_ok=True); json.dump(J, open(L, 'w'), separators=(',', ':'))
