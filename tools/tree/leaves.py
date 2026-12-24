"""Grows the leaves of the old forest in Blender and photographs them from above into assets/tree/leaves.webp.

The picture has four parts side by side, each 512 x 1024 with the stem at the bottom: two spruce boughs, a bare broken
twig with hanging lichen, and a fern leaf. Colour and own shade are in the picture, the empty places are see-through.

  python3 -m venv v && v/bin/pip install bpy pillow
  v/bin/python tools/tree/leaves.py          about a minute (or name one picture: leaves, broad)

broad.webp has the same four parts for broad-leaved trees, in pale colours that the game tints.
"""
import os, sys, tempfile
import numpy as np, bpy
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'tree'); W, H = 512, 1024
c = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.) ** 2.2
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)

class Plant:
    """collects flat blades and thin round stems"""
    def __init__(self, seed): self.r = np.random.default_rng(seed); self.P, self.F, self.C, self.n = [], [], [], 0
    def put(self, P, F, C): self.P.append(P); self.F.append(F + self.n); self.C.append(C); self.n += len(P)
    def blades(self, a, d, up, l, w, col):
        """one pointed blade for each row: from a in the direction d, with the flat side towards up"""
        s = unit(np.cross(d, up)) * w[:, None]; n = len(a); m = a + d * (l * .45)[:, None]; P = np.stack([a - s * .5, a + s * .5, m + s, a + d * l[:, None], m - s], 1).reshape(-1, 3)
        k = np.arange(n)[:, None] * 5; F = np.concatenate([k + [0, 1, 2], k + [0, 2, 4], k + [4, 2, 3]]); self.put(P, F, np.repeat(col, 5, 0))
    def stem(self, pts, r0, r1, col, sides=5):
        n = len(pts); t = unit(np.gradient(pts, axis=0)); u = unit(np.cross(t, [0, 0, 1.])); v = np.cross(u, t); R = np.linspace(r0, r1, n); a = np.arange(sides) / sides * 2 * np.pi
        P = (pts[:, None] + (np.cos(a)[None, :, None] * u[:, None] + np.sin(a)[None, :, None] * v[:, None]) * R[:, None, None]).reshape(-1, 3); F = []
        for i in range(n - 1):
            for j in range(sides): q, k = i * sides + j, i * sides + (j + 1) % sides; F += [[q, k, k + sides], [q, k + sides, q + sides]]
        self.put(P, np.array(F), np.repeat(col[None] * self.r.uniform(.7, 1.2, (len(P), 1)), 1, 0))
    def curve(self, p, d, l, n, wob, drop=0.):
        out = [p]; d = unit(np.array(d, float))
        for _ in range(n - 1): d = unit(d + self.r.normal(0, wob, 3) + np.array([0, 0, -drop])); out.append(out[-1] + d * l / (n - 1))
        return np.array(out)
    def needles(self, pts, dens, l, tone, tip):
        """needles all round a twig; the last ones are younger and lighter"""
        r = self.r; seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)]); n = int(cum[-1] * dens); s = np.sort(r.uniform(0, cum[-1], n)); a = np.stack([np.interp(s, cum, pts[:, k]) for k in range(3)], 1); t = unit(np.stack([np.interp(s, cum, np.gradient(pts, axis=0)[:, k]) for k in range(3)], 1))
        q = r.normal(size=(n, 3)) * [1, 1, .55] + [0, 0, .25]; q = unit(q - (q * t).sum(1)[:, None] * t); f = s / cum[-1]; d = unit(t * r.uniform(.5, .95, n)[:, None] + q); L = l * r.uniform(.7, 1.2, n) * (1 - .35 * f ** 4)
        g = np.clip((f - .72) / .28, 0, 1)[:, None] * tip; C = c(tone) * (1 - g) + c('#7f9a55') * g; C = C * r.uniform(.6, 1.35, (n, 1)); dead = r.random(n) < .05; C[dead] = c('#7a5a36') * .8
        self.blades(a, d, unit(q + [0, 0, .6]), L, np.full(n, .0021), C)

def bough(seed):
    p = Plant(seed); r = p.r; wood = c('#4a382b'); main = p.curve(np.array([0, .01, 0]), [r.normal(0, .05), 1, .02], .95, 26, .035); main[:, 0] *= .35; p.stem(main, .011, .002, wood)
    for i in range(3, 25):
        f = i / 25
        for s in (-1, 1):
            if r.random() < .16: continue
            L = .235 * np.sin(np.pi * min(1, .16 + f * .84)) ** .8 * r.uniform(.72, 1.15); a = r.uniform(.72, 1.0); d = [s * np.sin(a), np.cos(a), r.uniform(-.1, .14)]; t = p.curve(main[i], d, L, 10, .07, .03); p.stem(t, .0042, .001, wood); p.needles(t, 950, .019, '#33492f', .75)
            for j in range(2, 9):
                for q in (-1, 1):
                    if r.random() < .3: continue
                    l = L * .46 * (1 - j / 10.5) * r.uniform(.6, 1.2)
                    if l < .014: continue
                    b = r.uniform(.6, .95) * q; e = unit(t[j] - t[j - 1]); d2 = [e[0] * np.cos(b) - e[1] * np.sin(b), e[0] * np.sin(b) + e[1] * np.cos(b), r.uniform(-.25, .2)]; k = p.curve(t[j], d2, l, 6, .08, .05); p.stem(k, .002, .0008, wood, 4); p.needles(k, 1050, .0165, ('#2f452e', '#3a5233', '#2a3f30')[r.integers(3)], .9)
    p.needles(main[4:], 800, .019, '#33492f', .8); return p
def twig(seed):
    p = Plant(seed); r = p.r; wood = c('#6a5a4c'); main = p.curve(np.array([0, .01, 0]), [.05, 1, 0], .93, 24, .10); main[:, 0] *= .3; p.stem(main, .013, .002, wood)
    def grow(pts, L, lev):
        for i in range(3, len(pts) - 1):
            if r.random() < .30: continue
            s = r.choice([-1, 1]); e = unit(pts[i] - pts[i - 1]); a = s * r.uniform(.6, 1.15); l = L * r.uniform(.4, 1.1) * (1 - .55 * i / len(pts)); k = p.curve(pts[i], [e[0] * np.cos(a) - e[1] * np.sin(a), e[0] * np.sin(a) + e[1] * np.cos(a), r.uniform(-.2, .2)], l, 9, .17); p.stem(k, .0052 * .5 ** lev, .0008, wood, 4)
            if lev < 2: grow(k, l * .5, lev + 1)
            n = 34 if lev < 2 else 10; j = r.integers(0, len(k), n); d = unit(r.normal(size=(n, 3)) * [1, .8, .5] + [0, -.7, 0]); p.blades(k[j], d, r.normal(size=(n, 3)), r.uniform(.012, .045, n), np.full(n, .0013), c('#8f9c80') * r.uniform(.5, 1.1, (n, 1)))
    grow(main, .27, 0); return p
def fern(seed):
    p = Plant(seed); r = p.r; main = p.curve(np.array([0, .01, 0]), [0, 1, 0], .95, 40, .012); p.stem(main, .006, .0015, c('#5b4a2a'))
    for i in range(5, 40):
        f = i / 39; L = .225 * np.sin(np.pi * min(1, .20 + f * .80)) ** .85
        for s in (-1, 1):
            a = 1.18 - f * .35 + r.normal(0, .05); t = p.curve(main[i], [s * np.sin(a), np.cos(a), r.uniform(-.1, .12)], max(.012, L * r.uniform(.88, 1.06)), 12, .03, .02); p.stem(t, .0018, .0006, c('#55602f'), 4)
            n = max(4, int(L / .0062)); q = np.linspace(.04, 1, n); at = np.stack([np.interp(q * 11, np.arange(12), t[:, k]) for k in range(3)], 1); e = unit(t[-1] - t[0])
            for w in (-1, 1):
                b = w * 1.12; d = np.array([e[0] * np.cos(b) - e[1] * np.sin(b), e[0] * np.sin(b) + e[1] * np.cos(b), .0]); d = unit(d[None] + r.normal(0, .10, (n, 3))); l = (.030 * np.sin(np.pi * np.clip(.22 + q * .78, 0, 1)) ** .7 + .004) * (.45 + .55 * L / .225); C = c('#4a6a33') * r.uniform(.7, 1.3, (n, 1)) * (1 - .25 * (1 - q[:, None])); C[r.random(n) < .035] = c('#8a6a34'); p.blades(at, d, np.tile([0, 0, 1.], (n, 1)) + r.normal(0, .25, (n, 3)), l, np.full(n, .0046), C)
    return p

def broad(seed, size=.044):
    """a bough of a broad-leaved tree: pale leaves, so that the game can tint them green, gold or rust"""
    p = Plant(seed); r = p.r; wood = c('#4a3a2e'); main = p.curve(np.array([0, .01, 0]), [r.normal(0, .05), 1, .02], .9, 24, .06); main[:, 0] *= .5; p.stem(main, .012, .002, wood)
    def leaf(at, d, k):
        n = len(at); q = unit(d + r.normal(0, .35, (n, 3)) * [1, 1, .7]); up = unit(r.normal(0, .55, (n, 3)) + [0, 0, 1.]); l = size * r.uniform(.6, 1.25, n) * k; s = unit(np.cross(q, up)); C = c('#d8d0b4') * r.uniform(.55, 1.15, (n, 1)); C *= 1 + r.normal(0, .09, (n, 3)); brown = r.random(n) < .08; C[brown] = c('#a08a68')
        # each leaf is a pointed oval with a fold along its middle vein
        T = np.array([[0, 0], [.30, .30], [.62, .27], [1, 0], [.62, -.27], [.30, -.30], [.45, 0]]); P = (at[:, None] + q[:, None] * (T[None, :, :1] * l[:, None, None]) + s[:, None] * (T[None, :, 1:] * l[:, None, None]) + up[:, None] * (np.abs(T[None, :, 1:]) * l[:, None, None] * .35)).reshape(-1, 3); k7 = np.arange(n)[:, None] * 7
        p.put(P, np.concatenate([k7 + f for f in ([0, 5, 6], [0, 6, 1], [6, 2, 1], [6, 3, 2], [6, 4, 3], [6, 5, 4])]), np.repeat(C, 7, 0) * np.tile([.75, 1.02, 1.05, 1.1, .92, .9, .8], n)[:, None])
    def twig(a, d, l, lev):
        t = p.curve(a, d, l, 9, .10, .03); p.stem(t, .0048 * .6 ** lev, .0010, wood, 4); n = max(3, int(l * (150 if lev else 90))); q = r.uniform(.15, 1, n) * 8; at = np.stack([np.interp(q, np.arange(9), t[:, k]) for k in range(3)], 1); e = unit(t[-1] - t[0]); w = r.choice([-1, 1], n) * r.uniform(.3, 1.25, n); leaf(at, np.stack([e[0] * np.cos(w) - e[1] * np.sin(w), e[0] * np.sin(w) + e[1] * np.cos(w), r.uniform(-.4, .2, n)], 1), 1.)
        if lev < 1:
            for j in range(2, 8):
                b = (1 if j % 2 else -1) * r.uniform(.5, 1.); e = unit(t[j] - t[j - 1]); twig(t[j], [e[0] * np.cos(b) - e[1] * np.sin(b), e[0] * np.sin(b) + e[1] * np.cos(b), r.uniform(-.2, .2)], l * r.uniform(.3, .55), lev + 1)
    for i in range(3, 24):
        f = i / 24; s = 1 if i % 2 else -1
        if r.random() < .08: continue
        a = r.uniform(.6, 1.05); twig(main[i], [s * np.sin(a), np.cos(a), r.uniform(-.15, .15)], .185 * np.sin(np.pi * min(1, .18 + f * .8)) ** .7 * r.uniform(.75, 1.15), 0)
    return p

def photograph(p, path):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    P, F, C = np.concatenate(p.P).astype(np.float32), np.concatenate(p.F).astype(np.int32), np.concatenate(p.C).astype(np.float32); P[:, 0] -= 0; m = bpy.data.meshes.new('p'); m.from_pydata(P, [], F.tolist()); m.color_attributes.new('c', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1), np.float32)], 1).ravel()); o = bpy.data.objects.new('p', m); sc = bpy.context.scene; sc.collection.objects.link(o)
    a = bpy.data.materials.new('m'); a.use_nodes = True; t = a.node_tree; t.nodes.clear(); L = t.links.new; v = t.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'c'; ao = t.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .05; ao.samples = 4; r = t.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = .16; r.inputs['To Max'].default_value = 1.25; x = t.nodes.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; e = t.nodes.new('ShaderNodeEmission'); u = t.nodes.new('ShaderNodeOutputMaterial')
    L(ao.outputs['AO'], r.inputs['Value']); L(v.outputs['Color'], x.inputs[0]); L(r.outputs['Result'], x.inputs['Scale']); L(x.outputs[0], e.inputs['Color']); L(e.outputs[0], u.inputs['Surface']); m.materials.append(a)
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 1.; q = bpy.data.objects.new('c', cam); q.location = (0, .5, 2); sc.collection.objects.link(q); sc.camera = q
    bpy.ops.preferences.addon_enable(module='cycles'); sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = path; bpy.ops.render.render(write_still=True)

def atlas(name, plants):
    full = Image.new('RGBA', (W * 4, H))
    with tempfile.TemporaryDirectory() as tmp:
        for i, p in enumerate(plants):
            f = os.path.join(tmp, f'{i}.png'); photograph(p, f); im = np.array(Image.open(f).convert('RGBA')).astype(np.float32); a = im[..., 3:] / 255
            # the colour runs on under the empty places, so no dark or light rim shows from far away
            col = im[..., :3]; k = a.copy(); s = col * a
            for r in (1, 2, 4, 8, 16, 32, 64):
                b = lambda z: sum(np.roll(z, (y * r, x * r), (0, 1)) for y in (-1, 0, 1) for x in (-1, 0, 1)) / 9
                s2, k2 = b(s), b(k); m = k < .02; s = np.where(m, s2, s); k = np.where(m, k2, k)
            col = np.where(a > .02, col, s / np.maximum(k, 1e-4)); full.paste(Image.fromarray(np.concatenate([col, im[..., 3:]], 2).clip(0, 255).astype(np.uint8), 'RGBA'), (i * W, 0)); print(name, i, p.n, flush=True)
    full.save(os.path.join(OUT, name + '.webp'), quality=84, method=6, exact=True); full.resize((W * 2, H // 2), Image.LANCZOS).save(os.path.join(OUT, name + '-lo.webp'), quality=84, method=6, exact=True)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); want = sys.argv[1:] or ['leaves', 'broad']
    if 'leaves' in want: atlas('leaves', (bough(3), bough(8), twig(4), fern(6)))
    if 'broad' in want: atlas('broad', (broad(3), broad(11), twig(9), fern(12)))
