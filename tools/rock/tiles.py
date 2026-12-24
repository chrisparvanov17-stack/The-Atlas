"""Paints the repeating surfaces of the lands into assets/rock/: wall (rough blocks of stone) and soil (earth, pebbles, dead grass).

Each one is built as a real height first, so light, dirt and moss sit where they would. name.webp is the colour, name-n.webp
holds the direction of the surface in red and green and its height in blue.

  v/bin/python tools/rock/tiles.py          about a minute
"""
import os
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'rock'); N = 1024
c = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.) ** 2.2
Y, X = np.mgrid[0:N, 0:N].astype(np.float32) / N
def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def noise(u, v, seed, f):
    """smooth noise from -1 to 1 that repeats at the edges; f is a whole number"""
    f = np.atleast_1d(f); fx, fy = int(f[0]), int(f[-1]); g = np.random.default_rng(seed).random((fy, fx)).astype(np.float32) * 2 - 1
    a, b = u * fx, v * fy; i, j = np.floor(a).astype(int), np.floor(b).astype(int); s, t = a - i, b - j; s = s * s * (3 - 2 * s); t = t * t * (3 - 2 * t); q = lambda y, x: g[y % fy, x % fx]
    return (q(j, i) * (1 - s) + q(j, i + 1) * s) * (1 - t) + (q(j + 1, i) * (1 - s) + q(j + 1, i + 1) * s) * t
def fbm(seed, f, o=6, u=X, v=Y):
    r, a, s, f = 0, 1., 0., np.atleast_1d(f)
    for k in range(o): r = r + a * noise(u, v, seed + k * 13, f); s += a; a *= .55; f = f * 2
    return r / s
def blur(a, r):
    k = np.fft.rfftfreq(N)[None], np.fft.fftfreq(N)[:, None]; return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * r) ** 2 * (k[0] ** 2 + k[1] ** 2)), (N, N)).astype(np.float32)
def shade(h, px):
    """how open each place is, from 0 (deep in a joint) to 1; h in pixels"""
    return np.clip(1 - sum(np.clip(blur(h, r) - h, 0, None) / (r * w) for r, w in ((2, 2.2), (6, 2.0), (18, 2.4), (48, 3.))) * px, .12, 1)
def save(name, col, h, power):
    dx, dy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * power, (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * .5 * power; l = np.sqrt(dx * dx + dy * dy + 1); z = (h - h.min()) / np.ptp(h)
    n = np.stack([-dx / l * .5 + .5, -dy / l * .5 + .5, z], 2); col = np.clip(col, 0, 1) ** (1 / 2.2)
    for k, a, q in ((name, col, 82), (name + '-n', n, 86)):
        im = Image.fromarray((a * 255 + .5).astype(np.uint8)); im.save(os.path.join(OUT, k + '.webp'), quality=q, method=6); im.resize((N // 2, N // 2), Image.LANCZOS).save(os.path.join(OUT, k + '-lo.webp'), quality=q, method=6)

def wall():
    r = np.random.default_rng(5); rows = 10; H = N / rows; wx, wy = X * N + fbm(1, 5, 5) * 9 + fbm(41, 26, 5) * 11, Y * N + fbm(2, 5, 5) * 9 + fbm(42, 26, 5) * 11
    h = np.zeros((N, N), np.float32); C = np.zeros((N, N, 3), np.float32); C[:] = c('#4c463e'); grain = fbm(9, 13, 7) - np.abs(fbm(10, 8, 7)) * .9 + .2; chisel = fbm(12, (14, 40), 5); pit = np.minimum(0, fbm(15, 40, 4) + .18); tone = [c(k) for k in ('#6e6b65', '#64615b', '#75706a', '#5b5b5d', '#736a5f', '#696864')]
    top = np.cumsum([0] + list(r.uniform(.8, 1.2, rows))); top = top / top[-1] * N
    for j in range(rows):
        cut = np.cumsum([0] + list(r.uniform(1.0, 2.1, 6))); cut = cut / cut[-1] * N + r.uniform(0, N)
        for i in range(6):
            w, hh = cut[i + 1] - cut[i], top[j + 1] - top[j]; x = np.mod(wx - cut[i] - w / 2 + N / 2, N) - N / 2; y = np.mod(wy - top[j] - hh / 2 + N / 2, N) - N / 2
            rad = r.uniform(3, 9); qx, qy = np.abs(x) - w / 2 + rad + 3.5, np.abs(y) - hh / 2 + rad + 3.5; d = -(np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rad)
            m = d > 0
            if not m.any(): continue
            e = 1 - np.exp(-np.clip(d, 0, None) / r.uniform(3, 7)); a = e * (15 + r.uniform(-5, 5)) + e * (x / w * r.uniform(-6, 6) + y / hh * r.uniform(-5, 5) + grain * 26 + chisel * 9 + pit * 16)
            h[m] = np.maximum(h, a)[m]; t = tone[r.integers(6)] * r.uniform(.72, 1.18); C[m] = (t[None, None] * np.clip(1 + grain * 1.1 + chisel * .5 + pit * .9, .3, 2)[..., None])[m]
    h += fbm(20, 60, 4) * 3.2; ao = shade(h, 1.); C *= (.25 + .75 * ao)[..., None] * (1 + np.clip(h - blur(h, 3), -4, 4) * .13)[..., None]
    streak = step(.05, .5, fbm(30, (30, 3), 4)) * .35; C *= (1 - streak)[..., None]; moss = step(.08, .40, fbm(33, 4, 5) + (.9 - ao) * .55); C += (c('#3c4526')[None, None] * (1 + grain * .8)[..., None] * (.4 + .6 * ao)[..., None] - C) * (moss * .62)[..., None]
    salt = step(.25, .55, fbm(37, 7, 5)); C += (c('#a09c90') * (.4 + .6 * ao)[..., None] - C) * (salt * .35)[..., None]; save('wall', C, h, .55)

def soil():
    r = np.random.default_rng(8); base = fbm(1, 4, 7) * 16 + fbm(2, 24, 4) * 4; h = base.copy(); C = c('#4b3d2e') * (1 + fbm(3, 6, 6)[..., None] * .7); C += (c('#6a5438') - C) * step(.0, .5, fbm(4, 5, 5))[..., None] * .5; C = np.repeat(C[..., :1], 3, 2) if C.shape[2] == 1 else C
    cols = [c(k) for k in ('#6d675e', '#57544f', '#7e7262', '#4a4a4d', '#8a7f6e', '#6b5644')]
    def put(cx, cy, R, f):
        k = int(R) + 2; jj, ii = np.mgrid[-k:k + 1, -k:k + 1]; y, x = (jj + int(cy)) % N, (ii + int(cx)) % N; f(y, x, ii.astype(np.float32), jj.astype(np.float32))
    for lo, hi, n in ((3, 6, 2600), (6, 13, 620), (14, 30, 62)):          # stones, half sunk
        for _ in range(n):
            R, a, q = r.uniform(lo, hi), r.uniform(0, 6.28), r.uniform(.6, .95); cx, cy = r.uniform(0, N, 2); t = cols[r.integers(6)] * r.uniform(.7, 1.25); ph = r.uniform(0, 6.28, 2)
            if fbm_at(cx, cy) < -.1 and hi < 14: continue
            def f(y, x, u, v):
                p, s = u * np.cos(a) + v * np.sin(a), (-u * np.sin(a) + v * np.cos(a)) / q; an = np.arctan2(s, p); d = np.hypot(p, s) / (R * (.86 + .08 * np.sin(an * 3 + ph[0]) + .06 * np.sin(an * 5 + ph[1]))); z = base[int(cy) % N, int(cx) % N] + R * (.62 * np.sqrt(np.clip(1 - d ** 2.6, 0, 1)) - .16); m = (d < 1) & (z > h[y, x]); h[y[m], x[m]] = z[m]; C[y[m], x[m]] = t * (1 + GR[y[m], x[m]] * .5)[:, None]
            put(cx, cy, R, f)
    grass = [c(k) for k in ('#7c6a42', '#94814f', '#5d5232', '#6b6a3c', '#a08c5c')]
    for _ in range(5200):                                                  # dead grass, pressed flat
        x, y, a, L = r.uniform(0, N), r.uniform(0, N), r.normal(.5, .9), r.uniform(24, 74)
        if fbm_at(x, y) > .16: continue
        t = grass[r.integers(5)] * r.uniform(.55, 1.15); b = r.normal(0, .022); n = int(L * 1.4); s = np.linspace(0, L, n); an = a + b * s; px = x + np.cumsum(np.cos(an)) * L / n; py = y + np.cumsum(np.sin(an)) * L / n; w = 1.5 * np.sin(np.linspace(.25, 3.0, n)) + .5; z0 = r.uniform(2, 7)
        for o in (-1, 0, 1):
            k = np.abs(o) <= w; i, j = (px - np.sin(an) * o)[k].astype(int) % N, (py + np.cos(an) * o)[k].astype(int) % N; z = BL[j, i] + z0 + 2.2 - abs(o); m = z > h[j, i] - 2; h[j[m], i[m]] = z[m]; C[j[m], i[m]] = t * (1.1 if o == 0 else .8)
    ao = shade(h, .9); C = C * (.22 + .78 * ao)[..., None]; save('soil', C, h, .42)
GR = fbm(70, 40, 4); PT = fbm(71, 3, 4); BL = fbm(1, 4, 7) * 16
fbm_at = lambda x, y: PT[int(y) % N, int(x) % N]
if __name__ == '__main__': os.makedirs(OUT, exist_ok=True); wall(); soil()
