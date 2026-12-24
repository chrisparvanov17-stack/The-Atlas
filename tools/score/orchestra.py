"""A small orchestra: plays notes with the recorded instruments of VSCO 2 Community Edition (Versilian Studios, CC0 1.0,
https://github.com/sgossner/VSCO-2-CE). Used by score.py; needs numpy, scipy and soundfile, and VSCO=path to the clone."""
import os, re, glob, pickle, hashlib
import numpy as np, soundfile as sf
from scipy.signal import oaconvolve, butter, sosfilt, sosfiltfilt

SR = 44100
ROOT = os.environ.get('VSCO', '/home/user/samples/vsco')
PC = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
DYN = {'pp': 1, 'mp': 2, 'mf': 2, 'f': 3, 'ff': 3}
# name: folder, sustained?, place left(-1) to right(1), depth in the hall 0..1, natural attack in seconds
INS = {
    'violins': ('Strings/Violin Section/susVib', 1, -.45, .30, .12), 'violinsT': ('Strings/Violin Section/Trem', 1, -.45, .35, .05),
    'violinsS': ('Strings/Violin Section/Spic', 0, -.45, .25, 0), 'violinsP': ('Strings/Violin Section/Pizz', 0, -.45, .3, 0),
    'violas': ('Strings/Viola Section/susvib', 1, .15, .32, .12), 'violasT': ('Strings/Viola Section/trem', 1, .15, .35, .05),
    'violasS': ('Strings/Viola Section/spic', 0, .15, .28, 0), 'violasP': ('Strings/Viola Section/pizz', 0, .15, .3, 0),
    'cellos': ('Strings/Cello Section/susvib', 1, .4, .28, .1), 'cellosT': ('Strings/Cello Section/trem', 1, .4, .32, .05),
    'cellosS': ('Strings/Cello Section/spic', 0, .4, .22, 0), 'cellosP': ('Strings/Cello Section/pizzT', 0, .4, .28, 0),
    'basses': ('Strings/Solo Contrabass/SusVib', 1, .55, .3, .08), 'bassesS': ('Strings/Solo Contrabass/Spic', 0, .55, .25, 0),
    'bassesP': ('Strings/Solo Contrabass/Pizz', 0, .5, .25, 0),
    'violin': ('Strings/Solo Violin/Arco Vib', 1, -.18, .30, .07), 'harp': ('Strings/Harp', 0, -.6, .34, 0),
    'horns': ('Brass/F Horn/sus', 1, -.3, .5, .04), 'hornsS': ('Brass/F Horn/stac', 0, -.3, .45, 0),
    'trombones': ('Brass/Tenor Trombone/sus', 1, .45, .48, .04), 'trombonesS': ('Brass/Tenor Trombone/stac', 0, .45, .42, 0),
    'tuba': ('Brass/Tuba/sus', 1, .5, .45, .04), 'tubaS': ('Brass/Tuba/stac', 0, .5, .4, 0), 'trumpets': ('Brass/Trumpet/sus', 1, .3, .5, .03),
    'flute': ('Woodwinds/Flute/susvib', 1, -.1, .4, .05), 'fluteX': ('Woodwinds/Flute/expvib', 1, -.1, .42, .05),
    'oboe': ('Woodwinds/Oboe/Vib', 1, .08, .38, .04), 'clarinet': ('Woodwinds/Clarinet/susLong', 1, -.12, .42, .05),
    'bassoon': ('Woodwinds/Bassoon/vib', 1, .15, .42, .04), 'piano': ('Keys/Upright Nr1', 0, 0, .36, 0),
    'glock': ('Percussion/Glock', 0, .35, .5, 0), 'marimba': ('Percussion/Marimba', 0, .3, .35, 0),
}
CACHE = '/tmp/orch'; os.makedirs(CACHE, exist_ok=True)

def hp(x, f, o=2): return sosfilt(butter(o, f, 'hp', fs=SR, output='sos'), x, axis=0)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'lp', fs=SR, output='sos'), x, axis=0)
def load(p):
    x, sr = sf.read(p, dtype='float32', always_2d=True)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    x = x[:, :2]
    if sr != SR:
        n = int(len(x) * SR / sr); t = np.arange(n) * sr / SR
        x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1).astype('float32')
    m = np.abs(x).max(1); k = np.argmax(m > m.max() * .02)
    return x[max(0, k - 60):]

def pitch(x, guess):
    """the real pitch of a recording, as a fractional MIDI number: the best octave near the name in the file, then fine tuning"""
    m = x.mean(1); a = min(len(m) // 4, int(.25 * SR)); w = m[a:a + int(1.2 * SR)]
    if len(w) < 4096: w = m[:8192]
    n = 1 << 18; S = np.abs(np.fft.rfft(w * np.hanning(len(w)), n)); f = lambda hz: int(round(hz * n / SR))
    S = S / S.max(); best = (-1, guess)
    for o in (-12, 0, 12, 24):
        for c in np.arange(-.7, .71, .05):
            q = guess + o + c; h0 = 440 * 2 ** ((q - 69) / 12)
            if h0 < 24 or h0 > 5000: continue
            s = 0
            for h in range(1, 9):
                if h0 * h > 9000: break
                k = f(h0 * h); r = max(1, int(k * .002)); s += S[k - r:k + r + 1].max() ** .5 / h ** .4
                k2 = f(h0 * (h - .5)); s -= .75 * S[max(0, k2 - r):k2 + r + 1].max() ** .5 / h ** .4
            if s > best[0]: best = (s, q)
    return best[1]

class Ins:
    def __init__(s, name):
        s.name = name; d, s.sus, s.pan, s.deep, s.att = INS[name]; s.z = []; fs = sorted(glob.glob(f'{ROOT}/{d}/*.wav'))
        key = f'{CACHE}/{name}.pkl'
        if os.path.exists(key): s.z = pickle.load(open(key, 'rb')); return
        off = []
        for p in fs:
            b = os.path.basename(p); m = re.search(r'_([A-G]#?)(-?\d)(?=[_.])', b)
            if not m: continue
            v = re.search(r'_v(\d)', b); dy = re.search(r'_(pp|mp|mf|ff|f|loud|med)[_.\d]', b)
            vel = int(v[1]) if v else DYN.get(dy[1], 2) if dy else 2
            g = PC[m[1]] + 12 * (int(m[2]) + 1); x = load(p); q = pitch(x, g); off.append((q - g))
            s.z.append([q, vel, x])
        # the octave names differ between instruments: trust the majority, keep each recording's own fine tuning
        o = 12 * round(np.median(off) / 12); 
        for z, e in zip(s.z, off):
            fine = (e + 6) % 12 - 6; g = z[0] - e; z[0] = g + o + (fine if abs(fine) < .65 else 0)
        for z in s.z:
            x = z[2]; k = int(SR * .15) if s.sus else 0; seg = x[k:k + int(SR * (2 if s.sus else .5))]
            z.append(float(np.sqrt((seg ** 2).mean()) + 1e-6))
        ref = np.median([z[3] for z in s.z])
        for z in s.z: z[2] = z[2] * (.05 / z[3]) # every recording equally loud; loudness is written in the score
        vs = sorted({z[1] for z in s.z}); 
        for z in s.z: z[1] = vs.index(z[1]) / max(1, len(vs) - 1)
        pickle.dump(s.z, open(key, 'wb'))
        print(name, len(s.z), 'octave', o, 'range', round(min(z[0] for z in s.z)), round(max(z[0] for z in s.z)), flush=True)
    def pick(s, m, v, rng):
        d = sorted(s.z, key=lambda z: abs(z[0] - m) + 5 * abs(z[1] - v)); c = [z for z in d if abs(z[0] - d[0][0]) < .8 and z[1] == d[0][1]]
        return c[rng.integers(len(c))]

ORCH = {}
def ins(n):
    if n not in ORCH: ORCH[n] = Ins(n)
    return ORCH[n]

def note(name, midi, dur, vel, rng, a=None, r=None, swell=None):
    """one note as a stereo array. swell=(start, peak position 0..1, end) shapes long notes"""
    I = ins(name); z = I.pick(midi, vel, rng); x = z[2]; rate = 2 ** ((midi + rng.normal(0, .02) - z[0]) / 12)
    r = r if r is not None else (.35 if I.sus else .5); n = int((dur + r) * SR); t = np.arange(n) * rate; N = len(x) - 2
    if I.sus and t[-1] > N:   # longer than the recording: a new bow, faded in under the old one
        out = np.zeros((n, 2), 'float32'); xf = int(.5 * SR); hop = int(N / rate) - xf; p = 0; st = 0
        while p < n:
            q = np.arange(min(n - p, int((N - st) / rate))) * rate + st; k = q.astype(int); fr = (q - k)[:, None]; y = x[k] * (1 - fr) + x[k + 1] * fr
            e = np.ones(len(y)); 
            if p: w = min(xf, len(y)); e[:w] = np.sin(np.linspace(0, np.pi / 2, w))
            if p + len(y) < n: e[-xf:] *= np.cos(np.linspace(0, np.pi / 2, xf))
            out[p:p + len(y)] += y * e[:, None]; p += len(y) - xf; st = int(.45 * SR * 1)
            if len(y) <= xf: break
    else:
        t = t[t < N]; k = t.astype(int); fr = (t - k)[:, None]; out = (x[k] * (1 - fr) + x[k + 1] * fr).astype('float32')
    n = len(out); e = np.ones(n, 'float32'); a = a if a is not None else (.03 if I.sus else 0)
    if a: w = min(n, int(a * SR)); e[:w] = np.linspace(0, 1, w) ** 1.5
    ro = int(r * SR); k0 = min(n, int(dur * SR))
    if n > k0: e[k0:] *= np.linspace(1, 0, n - k0) ** 2
    if swell:
        s0, pk, s1 = swell; m = max(2, k0); u = np.linspace(0, n / m, n); e *= np.interp(u, [0, pk, 1, 9], [s0, 1, s1, s1]).astype('float32')
    return out * (e * vel ** 1.4)[:, None]

def drum(path, gain=1, rate=1., start=0, dur=None):
    k = f'{path}'; 
    if k not in ORCH: x = load(f'{ROOT}/{path}'); ORCH[k] = x / (np.abs(x).max() + 1e-9) * .5
    x = ORCH[k]
    if rate != 1: t = np.arange(int((len(x) - 2) / rate)) * rate; i = t.astype(int); f = (t - i)[:, None]; x = x[i] * (1 - f) + x[i + 1] * f
    x = x[int(start * SR):]
    if dur: x = x[:int(dur * SR)].copy(); w = min(len(x), int(.08 * SR)); x[-w:] *= np.linspace(1, 0, w)[:, None]
    return x * gain

def hall(sec=3.4, seed=5, bright=5200, pre=.028):
    """the echo of a large stone hall, made from noise: low notes ring longest"""
    rng = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR; y = np.zeros((n, 2))
    for lo, hi, rt in ((60, 250, sec * 1.0), (250, 1000, sec * .85), (1000, 3000, sec * .6), (3000, bright, sec * .34), (bright, 11000, sec * .16)):
        w = rng.normal(size=(n, 2)); w = sosfilt(butter(2, (lo, hi), 'bp', fs=SR, output='sos'), w, axis=0); y += w * np.exp(-6.9 * t / rt)[:, None] * (1 if hi < 3500 else .6)
    y *= np.minimum(1, t / .05)[:, None]
    for i in range(14):
        k = int((.008 + .075 * rng.random()) * SR); y[k, rng.integers(2)] += 5 * rng.choice((-1, 1)) * (1 - i / 20)
    y = np.concatenate([np.zeros((int(pre * SR), 2)), y]); return y / np.sqrt((y ** 2).sum(0))
