"""Bakes the ice and the mountains of the icy bay (nikol-bay.js) into assets/bay/.

Every piece of ice is a solid made of simple shapes, broken by noise into layers, grooves and cliffs. Because the light of
the bay never moves, everything that is slow to compute is stored per point: how closed in it is (ao), how much light comes
through the ice from the far side (thru) and whether the light reaches it directly (sun).

  pip install numpy scipy scikit-image fast-simplification pillow
  python3 tools/bay/bake.py            all of it, about two minutes

File format of ice.bin and ice-lo.bin: uint32 length of the header, header as JSON, then for every mesh in the header
its points (int16 x,y,z,0), normals (int8 x,y,z,0), light (uint8 ao,thru,sun,0) and triangles (uint16 or uint32).
"""
from multiprocessing import Pool
import json, os, struct, sys
import numpy as np
from scipy import ndimage as nd
from skimage import measure
import fast_simplification as fs
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'bay')
LIGHT = np.array([.46, .34, -.82]); LIGHT /= np.linalg.norm(LIGHT)      # the same as LIGHT in nikol-bay.js

# ---------- noise ----------
def lattice(seed, n=32):
    return np.random.default_rng(seed).random((n, n, n)).astype(np.float32) * 2 - 1
def noise(p, seed, f):
    """smooth noise at points p (3 arrays), f = frequency per axis"""
    c = np.stack([(p[i] * f[i]) % 32 for i in range(3)]).astype(np.float32); return _smooth(lattice(seed), c)
def _smooth(g, c):
    i = np.floor(c).astype(np.int32); t = c - i; t = t * t * (3 - 2 * t); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for d in (0, 1):
                w = (t[0] if a else 1 - t[0]) * (t[1] if b else 1 - t[1]) * (t[2] if d else 1 - t[2])
                r = r + w * g[(i[0] + a) % 32, (i[1] + b) % 32, (i[2] + d) % 32]
    return r
def fbm(p, seed, f, o=4, ridge=False):
    r, a, s = 0, 1., 0.; f = np.array(f, float)
    for k in range(o):
        n = noise(p, seed + k * 7, f)
        if ridge: n = 1 - 2 * np.abs(n)
        r = r + a * n; s += a; a *= .5; f = f * 2.03
    return r / s
def cells(p, seed, size):
    """distance to flat faces between random blocks: gives broken cliffs"""
    q = [p[i] / size[i] for i in range(3)]; b = [np.floor(v).astype(np.int32) for v in q]
    d1 = np.full(q[0].shape, 9., np.float32); d2 = d1.copy(); off = np.zeros_like(d1)
    rnd = np.random.default_rng(seed).random((4, 16, 16, 16)).astype(np.float32)
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            for z in (-1, 0, 1):
                c = [b[0] + x, b[1] + y, b[2] + z]; k = tuple(v % 16 for v in c)
                d = sum((c[i] + rnd[(i,) + k] - q[i]) ** 2 for i in range(3)); n = d < d1
                d2 = np.where(n, d1, np.minimum(d2, d)); off = np.where(n, rnd[(3,) + k], off); d1 = np.where(n, d, d1)
    return np.sqrt(d1), np.sqrt(d2), off

# ---------- shapes (negative inside) ----------
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r):
    q = [(p[i] - c[i]) / r[i] for i in range(3)]; l = np.sqrt(sum(v * v for v in q)); return (l - 1) * min(r)
def rod(p, a, b, ra, rb, sq=1.):
    a, b = np.array(a, float), np.array(b, float); d = b - a
    t = np.clip(sum((p[i] - a[i]) * d[i] for i in range(3)) / (d @ d), 0, 1)
    v = [(p[i] - a[i] - d[i] * t) / (sq if i == 2 else 1) for i in range(3)]
    return np.sqrt(sum(x * x for x in v)) - (ra + (rb - ra) * t)

def arch(p):
    """two leaning towers and the bridge between them; the opening is where the boat goes through"""
    f = ell(p, (-27, 8, 0), (19, 42, 17))
    f = smin(f, ell(p, (-34, 30, -2), (11, 27, 11)), 6)
    f = smin(f, ell(p, (-47, 0, 5), (16, 17, 15)), 7)
    f = smin(f, ell(p, (39, 6, -3), (17, 36, 16)), 5)
    f = smin(f, ell(p, (52, 2, -7), (21, 23, 17)), 8)
    f = smin(f, ell(p, (49, 26, -6), (9, 21, 9)), 5)
    f = smin(f, rod(p, (-27, 39, -1), (4, 40, 0), 11.5, 8.8, 1.2), 7)
    f = smin(f, rod(p, (4, 40, 0), (40, 32, -3), 8.8, 12, 1.2), 7)
    # the opening, a leaning drop
    return smax(f, -door(p), 3)
def door(p):
    w = 1 + (np.abs(p[2]) / 24) ** 2 * .45; q = (4.5 + (p[0] - 4.5) / w, p[1] / (1 + (w - 1) * .8), p[2])      # it opens like a trumpet, to both sides
    return smin(ell(q, (4.5 + (q[1] - 10) * .1, 4, 0), (20.5, 27.5, 60)), ell(q, (9, 20, 0), (9, 12, 60)), 5)
def tower(p):
    f = ell(p, (0, 4, 0), (17, 29, 14)); f = smin(f, ell(p, (9, 12, 3), (8, 25, 8)), 4); f = smin(f, ell(p, (-14, 0, -4), (15, 12, 12)), 6)
    return smax(f, (p[0] * .5 + p[1] * .84 - 31), 1.5)
def table(p):
    b = np.maximum(np.maximum(np.abs(p[0]) - 27, np.abs(p[2]) - 17), np.abs(p[1]) - 11.5 - p[0] * .06)
    f = smax(b, ell(p, (0, 0, 0), (33, 30, 23)), 4); return smin(f, ell(p, (-20, 6, 4), (11, 15, 10)), 4)
def fin(p):
    f = ell(p, (0, 0, 0), (24, 13, 13)); f = smin(f, rod(p, (3, 0, 0), (-7, 27, -2), 11, 2.5, .8), 5); return smin(f, ell(p, (17, 2, 2), (9, 13, 8)), 4)
def chunk(p):
    f = ell(p, (0, 0, 0), (4.6, 2.6, 3.4)); f = smin(f, ell(p, (1.6, 1.2, .4), (1.9, 2.6, 1.7)), .8); return smax(f, p[1] * .9 + p[0] * .3 - 2.6, .4)

def broken(p, f, seed, k=1.):
    """k = size of the piece, 1 for the big ones"""
    q = [v / k for v in p]
    w = [fbm(q, seed + 20 * i, (.03,) * 3, 2) * 4 for i in range(3)]; u = [q[i] + w[i] for i in range(3)]
    tilt = u[1] + u[0] * .13 + u[2] * .07
    # big pieces have fallen off along flat faces, then smaller ones
    d1, d2, off = cells(u, seed + 3, (15, 21, 15)); f = f + ((off - .5) * 6.2 + np.clip(1 - (d2 - d1) * 8, 0, 1) * .8) * k
    d1, d2, off = cells(u, seed + 5, (6, 8.5, 6)); part = np.clip(noise(q, seed + 7, (.05,) * 3) * 2.4 + .5, 0, 1); f = f + ((off - .5) * 2.3 + np.clip(1 - (d2 - d1) * 7, 0, 1) * .4) * k * part
    f = f - fbm(q, seed + 60, (.045, .04, .045), 4, True) * 2.5 * k
    # layers of old snow: few, uneven, and in places not there at all
    lay = tilt * .19 + fbm(q, seed + 80, (.035, .02, .035), 2) * 1.5; s = lay - np.floor(lay); on = np.clip(noise(q, seed + 90, (.045, .03, .045)) * 2.2 + .35, 0, 1)
    f = f - (np.clip(s * 2.2, 0, 1) * np.clip((1 - s) * 7, 0, 1) - .5) * 1.15 * k * on; s = lay * 3.7; s = s - np.floor(s); f = f - np.clip(1 - np.abs(s - .5) * 7, 0, 1) * -.32 * k * on
    f = f + fbm(u, seed + 95, (.26, .022, .26), 3) * .85 * k * (1 - on * .6)            # melt water ran down here
    f = f - fbm(q, seed + 110, (.30, .36, .30), 3) * .30 * k
    return f + 1.5 * k * np.exp(-((q[1] - .7) / 1.1) ** 2)               # the sea eats a notch at the water line

PIECES = {
    # name: shape, box (x, y, z from-to), step, seed, size, triangles full / light
    'arch':  (arch,  ((-70, 80), (-7, 66), (-26, 24)), .46, 11, 1., 118000, 30000),
    'tower': (tower, ((-36, 26), (-6, 45), (-24, 22)), .46, 31, .9, 36000, 9000),
    'table': (table, ((-36, 36), (-6, 26), (-26, 26)), .50, 47, .9, 30000, 7000),
    'fin':   (fin,   ((-32, 34), (-6, 36), (-22, 22)), .46, 59, .8, 30000, 7000),
    'chunk': (chunk, ((-7, 7), (-3, 6), (-6, 6)), .13, 71, .2, 4200, 700),
}

def bake(name):
    shape, box, st, seed, k, full, light = PIECES[name]
    ax = [np.arange(a, b, st, dtype=np.float32) for a, b in box]; p = np.meshgrid(*ax, indexing='ij')
    f = broken(p, shape(p), seed, k)
    if name == 'arch': f = smax(f, -door(p) - 2.2 + 1.6 * noise(p, 5, (.12,) * 3), 2.5)      # nothing hangs down into the way of the ship
    f = nd.gaussian_filter(f.astype(np.float32), .65)
    lab, n = nd.label(f < 0); keep = np.argmax(np.bincount(lab.ravel())[1:]) + 1; f = np.where((f < 0) & (lab != keep), .3, f)
    if name != 'chunk': f[:, 0], f[:, -1] = 1, 1
    f[0], f[-1], f[:, :, 0], f[:, :, -1] = 1, 1, 1, 1
    v, t, _, _ = measure.marching_cubes(f, 0); org = np.array([a[0] for a in ax]); t = np.ascontiguousarray(t[:, ::-1])
    solid = np.clip(.5 - f / st, 0, 1).astype(np.float32); res = {}
    for q, target in (('hi', full), ('lo', light)):
        w, tri = np.ascontiguousarray(v, np.float32), np.ascontiguousarray(t, np.int32)
        for _ in range(6):
            if len(tri) > target * 1.1: w, tri = fs.simplify(w, tri, target_reduction=1 - target / len(tri), agg=7)
        # normals of the triangles, weighted by angle-free area; the sign is checked against the solid
        n = np.zeros_like(w); fn = np.cross(w[tri[:, 1]] - w[tri[:, 0]], w[tri[:, 2]] - w[tri[:, 0]])
        for j in range(3): np.add.at(n, tri[:, j], fn)
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        g = lambda u: nd.map_coordinates(solid, u.T, order=1, mode='nearest')
        if (g(w + n * 2) > g(w - n * 2)).mean() > .5: n, tri = -n, tri[:, ::-1]
        # smooth ground truth normals from the solid, mixed in, keep the light model from looking like plates
        gs = nd.gaussian_filter(solid, 1.1); gn = -np.stack([nd.map_coordinates(nd.sobel(gs, a), w.T, order=1) for a in range(3)], 1)
        gn /= np.linalg.norm(gn, axis=1, keepdims=True) + 1e-9; n = n * .55 + gn * .45; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        ao = 1
        for s, a in ((3, .3), (8, .38), (18, .42)):
            s = s * k; b = solid if s < 4 else nd.gaussian_filter(solid[::2, ::2, ::2], s / 4)
            u = w + n * s * .9; ao = ao * (1 - a * np.clip(nd.map_coordinates(b, (u if s < 4 else u / 2).T, order=1, mode='constant') * 1.5, 0, 1))
        rng = np.random.default_rng(5); sun = np.zeros(len(w)); thru = np.zeros(len(w)); D = 10
        half = nd.gaussian_filter(solid, 1)[::2, ::2, ::2]
        for _ in range(D):
            d = LIGHT + rng.normal(0, .07, 3); d /= np.linalg.norm(d); e = LIGHT + rng.normal(0, .42, 3); e /= np.linalg.norm(e)
            a = sum(nd.map_coordinates(half, ((w + n * 2 + d * i * 2.2) / 2).T, order=1, mode='constant') for i in range(1, 46)); sun += np.exp(-a * 1.6)
            a = sum(nd.map_coordinates(half, ((w - n * 1.2 + e * i * 1.6) / 2).T, order=1, mode='constant') for i in range(1, 52)); thru += np.exp(-a * 1.6 * st / (8.5 * k))
        pos = w * st + org; res[q] = (pos, n, np.stack([ao, thru / D, sun / D], 1), tri)
        print(name, q, len(w), len(tri), 'ao %.2f thru %.2f sun %.2f' % (np.mean(ao), np.mean(thru / D), np.mean(sun / D)), flush=True)
    return res

def write(path, meshes):
    head, body = [], b''
    for name, (pos, n, l, tri) in meshes.items():
        lo, hi = pos.min(0), pos.max(0); sc = float((np.abs(pos).max()) / 32700); big = len(pos) > 65535
        head.append(dict(n=name, v=len(pos), t=len(tri), s=sc, w=4 if big else 2, lo=[round(float(x), 2) for x in lo], hi=[round(float(x), 2) for x in hi]))
        z = lambda a, t: np.concatenate([a, np.zeros((len(a), 1))], 1).astype(t).tobytes()
        body += z(np.round(pos / sc), np.int16) + z(np.round(n * 127), np.int8) + z(np.round(np.clip(l, 0, 1) * 255), np.uint8)
        b = tri.astype(np.uint32 if big else np.uint16).tobytes(); body += b + b'\0' * (-len(b) % 4)
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
    open(path, 'wb').write(struct.pack('<I', len(h)) + h + body); print(path, os.path.getsize(path))

# ---------- fine relief of the ice and small waves, both repeat without a seam ----------
def spectrum(n, seed, fn):
    k = np.fft.fftfreq(n) * n; kx, ky = np.meshgrid(k, k); r = np.hypot(kx, ky); r[0, 0] = 1
    h = np.fft.ifft2(np.fft.fft2(np.random.default_rng(seed).normal(size=(n, n))) * fn(kx, ky, r)).real; h -= h.mean(); return h / h.std()
def relief(h, s): return -(np.roll(h, -1, 1) - np.roll(h, 1, 1)) * s, -(np.roll(h, -1, 0) - np.roll(h, 1, 0)) * s
def save(name, *ch, q=88):
    a = np.clip(np.stack([c * .5 + .5 for c in ch], -1) * 255, 0, 255).astype(np.uint8); Image.fromarray(a).save(os.path.join(OUT, name), quality=q, method=6); print(name, os.path.getsize(os.path.join(OUT, name)))
def shards(n, seed, count):
    """straight cracks: the borders between the nearest and the second nearest of scattered points, with bent space"""
    from scipy.spatial import cKDTree
    rnd = np.random.default_rng(seed); p = rnd.random((count, 2)); t = cKDTree(p, boxsize=1); y, x = np.mgrid[0:n, 0:n] / n
    b = lambda s: spectrum(n, s, lambda u, v, r: r ** -2.2 * (r < 60)) * .007
    d, i = t.query(np.stack([(x + b(seed + 1)) % 1, (y + b(seed + 2)) % 1], -1).reshape(-1, 2), k=2); return ((d[:, 1] - d[:, 0]) * np.sqrt(count)).reshape(n, n), rnd.random(count)[i[:, 0]].reshape(n, n)
def textures():
    n = 512; a = spectrum(n, 1, lambda x, y, r: r ** -1.55 * (r < 170)); e1, c1 = shards(n, 5, 26); e2, c2 = shards(n, 9, 150)
    k1 = np.exp(-e1 * 16) * (nd.gaussian_filter(c1, 9, mode='wrap') > .38); k2 = np.exp(-e2 * 9) * (nd.gaussian_filter(c2, 5, mode='wrap') > .55); crack = k1 + k2 * .5; dent = -np.abs(spectrum(n, 4, lambda x, y, r: np.exp(-(np.abs(r - 14) / 7) ** 2)))
    h = a * .8 + dent * .55 + (c1 - .5) * .9 * np.clip(e1 * 5, 0, 1) + (c2 - .5) * .45 * np.clip(e2 * 5, 0, 1) - crack * .9; x, y = relief(h, .85); save('ice.webp', x, y, np.clip(crack * .95 + a * .06 + .06, 0, 1) * 2 - 1)
    # waves come mostly from one side; two sizes that are laid over each other in the shader
    h = spectrum(n, 8, lambda x, y, r: r ** -2.05 * (r > 3) * (r < 120) * (.25 + np.abs(x * .8 + y * .6) / r) ** 1.5); h = h + .22 * h * np.abs(h); x, y = relief(h, 3.1); save('water.webp', x, y, np.clip(h / 3, -1, 1), q=86)

# ---------- mountains: worn down by thousands of drops of water, so that they get real valleys ----------
def mountains():
    n = 512; y, x = np.mgrid[0:n, 0:n] / n; s = n * .34
    def layer(p, seed): return noise([p[0], p[1], np.full_like(p[0], .37)], seed, (1, 1, 1))
    wx, wy = (sum(layer([x * 5 * 2 ** o + 3, y * 5 * 2 ** o], 200 + i + o * 5) * .5 ** o for o in range(4)) * .055 for i in range(2)); u, v = x + wx, y + wy
    top = np.zeros_like(x)
    for cx, cy, r, a, st in ((.22, .47, .21, .86, 1.2), (.34, .52, .15, .62, .9), (.50, .45, .25, 1.05, 1.0), (.66, .53, .16, .66, 1.1), (.77, .47, .21, .92, .9), (.90, .5, .11, .42, 1.), (.09, .52, .1, .34, 1.)):
        d = np.hypot((u - cx) * st, (v - cy) * 1.1) / r; an = np.arctan2(v - cy, u - cx); d = d * (1 + .16 * np.cos(an * 3 + cx * 40) + .10 * np.cos(an * 5 + cx * 90)); top = np.maximum(top, a * np.clip(1 - d, 0, 1) ** 1.12)
    # ridges get finer and finer, but stay small where the slope is already steep: this is what makes valleys and knife edges
    f, amp, h, gx, gy, w = 7., 1., 0, 0, 0, 1
    for o in range(7):
        q = [(u * .8 + v * .6) * f + o * 1.7, (v * .8 - u * .6) * f + o * 2.3]; r = np.clip(1 - np.abs(layer(q, 300 + o)) * 1.6, 0, 1) ** 1.6; h = h + r * amp * w; w = np.clip(.35 + r * .9, 0, 1); f *= 1.97; amp *= .56
    h = h / 1.75; edge = np.clip(np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y)) * 10, 0, 1); h = top * (.66 + .52 * h) + (h - .35) * .24 * np.clip(top * 5, 0, 1); h = np.clip(h * edge, 0, None) * s
    for i in range(8):   # loose snow slides off what is too steep
        st = np.hypot(*np.gradient(h)); h = np.where(st > 3.6, h * .7 + nd.uniform_filter(h, 3) * .3, h)
    h = h / h.max(); gy, gx = np.gradient(h * s); nn = 1 / np.sqrt(gx * gx + gy * gy + 1); ao = np.clip(.6 + (h - nd.gaussian_filter(h, 4)) * 9 + (h - nd.gaussian_filter(h, 14)) * 2.2, 0, 1)
    a = (np.stack([-gx * nn * .5 + .5, -gy * nn * .5 + .5, ao], -1) * 255).clip(0, 255).astype(np.uint8); a[h < .004] = (128, 128, 150); Image.fromarray(a).save(os.path.join(OUT, 'peaks.webp'), quality=84, method=6)
    m = 192; z = nd.zoom(h, m / n, order=1); (z.clip(0, 1) * 65535).astype(np.uint16).tofile(os.path.join(OUT, 'peaks.bin')); print('peaks', os.path.getsize(os.path.join(OUT, 'peaks.webp')))

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); what = sys.argv[1:] or ['tex', 'peaks', 'ice']
    if 'tex' in what: textures()
    if 'peaks' in what: mountains()
    if 'ice' in what:
        r = dict(zip(PIECES, Pool(4).map(bake, PIECES, 1))); write(os.path.join(OUT, 'ice.bin'), {k: v['hi'] for k, v in r.items()}); write(os.path.join(OUT, 'ice-lo.bin'), {k: v['lo'] for k, v in r.items()})
