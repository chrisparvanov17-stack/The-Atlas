"""Paints the repeating surfaces of the old forest into assets/tree/: bark (deep furrows, moss on one side) and floor
(needles, moss, small roots and leaves). Same way of working as tools/rock/tiles.py.

  v/bin/python tools/tree/tiles.py          under a minute
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rock'))
import tiles as K
from tiles import N, X, Y, c, step, fbm, noise, shade, save, blur
K.OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'tree')

def bark():
    """long plates between furrows that split and join, higher than wide"""
    wx = X + fbm(1, (3, 2), 5) * .050 + fbm(2, (9, 5), 4) * .014; wy = Y + fbm(3, (4, 3), 4) * .05
    def plates(seed, nx, ny):
        r = np.random.default_rng(seed); jx, jy, tone = r.random((ny, nx)), r.random((ny, nx)), r.random((ny, nx)).astype(np.float32); u, v = wx * nx, wy * ny; i, j = np.floor(u).astype(int), np.floor(v).astype(int); a = np.full((N, N), 9., np.float32); b = a.copy(); t = np.zeros_like(a)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                q, p = (j + dy) % ny, (i + dx) % nx; d = np.hypot(i + dx + jx[q, p] - u, (j + dy + jy[q, p] - v) * .9); n = d < a; b = np.where(n, a, np.minimum(b, d)); t = np.where(n, tone[q, p], t); a = np.where(n, d, a)
        return b - a, t
    e, t = plates(5, 9, 3); e2, t2 = plates(6, 22, 9); grain = fbm(9, (60, 7), 5); chip = fbm(10, (18, 26), 5)
    h = step(0, .34, e) * (34 + t * 16) + step(0, .30, e2) * 9 * (.5 + t2) + grain * 13 + chip * 9; ao = shade(h, .62)
    C = c('#4b4037') + (c('#7a6c5e') - c('#4b4037')) * np.clip(t * .7 + chip * .7, 0, 1)[..., None]; C = C * (1 + grain * .8 + (t2 - .5) * .4)[..., None] * (.13 + .87 * ao)[..., None] * (1 + np.clip(h - blur(h, 3), -5, 5) * .08)[..., None]
    pale = step(.16, .42, fbm(20, 6, 5)); C += (c('#8d9683') * (.35 + .65 * ao)[..., None] - C) * (pale * .42)[..., None]; save('bark', C, h, .42)

def floor():
    r = np.random.default_rng(3); BL = fbm(1, 4, 6) * 22; h = BL + fbm(2, 30, 4) * 5; g = fbm(3, 40, 4); C = c('#33281d')[None, None] * (1 + g * .8 + fbm(4, 5, 5) * .5)[..., None]
    def line(x, y, a, L, w, z0, t, bend):
        n = max(4, int(L * 1.4)); s = np.linspace(0, L, n); an = a + bend * s; px = x + np.cumsum(np.cos(an)) * L / n; py = y + np.cumsum(np.sin(an)) * L / n
        for o in range(-int(w) - 1, int(w) + 2):
            f = 1 - (o / (w + .5)) ** 2
            if f <= 0: continue
            i, j = (px - np.sin(an) * o).astype(int) % N, (py + np.cos(an) * o).astype(int) % N; z = BL[j, i] + z0 + w * 1.5 * np.sqrt(f); m = z > h[j, i] - 1; h[j[m], i[m]] = z[m]; C[j[m], i[m]] = t * (.72 + .5 * f) * (1 + g[j[m], i[m]] * .4)[:, None]
    need = [c(k) for k in ('#6e4f31', '#84613a', '#553c28', '#9a7748', '#4a3826')]
    for _ in range(15000): line(r.uniform(0, N), r.uniform(0, N), r.uniform(0, 6.28), r.uniform(12, 30), .4, r.uniform(1, 6), need[r.integers(5)] * r.uniform(.55, 1.15), r.normal(0, .012))
    for _ in range(150): line(r.uniform(0, N), r.uniform(0, N), r.uniform(0, 6.28), r.uniform(50, 170), r.uniform(1.4, 3.6), 5, c('#5e4d3e') * r.uniform(.6, 1.2), r.normal(0, .006))
    # small leaves lying flat
    for _ in range(420):
        R, a, x, y = r.uniform(8, 17), r.uniform(0, 6.28), *r.integers(0, N, 2); k = int(R) + 2; v, u = np.mgrid[-k:k + 1, -k:k + 1]; p, s = u * np.cos(a) + v * np.sin(a), -u * np.sin(a) + v * np.cos(a); w = R * .42 * np.clip(1 - (p / R) ** 2, 0, 1) ** .8; m = np.abs(s) < w; j, i = (v + y) % N, (u + x) % N; z = BL[y, x] + 9 + np.abs(s) * .5 + p * .15; m &= z > h[j, i]; h[j[m], i[m]] = z[m]; t = [c(q) for q in ('#7d5a2c', '#5d4426', '#8d7238', '#55602f')][r.integers(4)] * r.uniform(.5, 1.05); C[j[m], i[m]] = t * (.75 + .25 * step(0, 2, np.abs(s))[m])[:, None]
    # cushions of moss, thick and soft
    q = fbm(11, 3, 6) + fbm(12, 11, 4) * .4; m = step(.02, .20, q); f = fbm(13, 90, 3); soft = np.abs(fbm(14, 26, 4)); h = h * (1 - m) + m * (BL + 14 + np.clip(q, 0, .5) * 44 + f * 9 - soft * 16)
    M = c('#39491f') + (c('#6a7a2f') - c('#39491f')) * np.clip(.45 + f * .9 - soft * .6, 0, 1)[..., None]; C = C * (1 - m)[..., None] + M * m[..., None]; ao = shade(h, .8); C = C * (.18 + .82 * ao)[..., None]; save('floor', C, h, .40)
if __name__ == '__main__': os.makedirs(K.OUT, exist_ok=True); bark(); floor()
