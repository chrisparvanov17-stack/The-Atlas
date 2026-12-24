"""Builds the realistic stones of the lands (nikol-rock.js) with Blender into assets/rock/.

Every stone is a detailed shape of about 650,000 points: a block cut by flat faces, broken into layers and cracks. Blender
makes a light version of it and bakes the detail into two pictures: kit.webp (colour, with the closed-in places darker)
and kit-n.webp (which way the surface faces).

  python3.13 -m venv v && v/bin/pip install bpy pillow
  v/bin/python tools/rock/kit.py            all of it
  v/bin/python tools/rock/kit.py --quick    rough, to look at the shapes

File format of kit.bin: uint32 length of the header, header as JSON, then for every mesh its points (float32 x,y,z),
normals (int8 x,y,z,0), picture places (uint16 u,v) and triangles (uint16). y is up.
"""
import json, os, struct, subprocess, sys, tempfile, time
import bpy
import numpy as np
from PIL import Image

QUICK = '--quick' in sys.argv
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'rock')
TILE, COLS, ROWS = (256 if QUICK else 512), 4, 3
#        name     kind       seed triangles  far
KIT = [('cliff0', 'cliff', 3, 1500, 420), ('cliff1', 'cliff', 8, 1500, 420), ('stack0', 'stack', 5, 1300, 420), ('stack1', 'stack', 12, 1300, 420),
       ('rock0', 'rock', 21, 700, 200), ('rock1', 'rock', 34, 700, 200), ('rock2', 'rock', 47, 700, 200), ('rock3', 'rock', 58, 700, 200),
       ('slab0', 'slab', 61, 260, 90), ('slab1', 'slab', 72, 260, 90), ('slab2', 'slab', 83, 260, 90), ('slab3', 'slab', 94, 260, 90)]

# ---------- noise ----------
def noise(p, seed, f):
    """smooth noise from -1 to 1 at the points p (n,3)"""
    g = np.random.default_rng(seed).random((32, 32, 32)).astype(np.float32) * 2 - 1
    c = p * np.array(f, np.float32); i = np.floor(c).astype(np.int32); t = c - i; t = t * t * (3 - 2 * t); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for d in (0, 1):
                w = (t[:, 0] if a else 1 - t[:, 0]) * (t[:, 1] if b else 1 - t[:, 1]) * (t[:, 2] if d else 1 - t[:, 2])
                r = r + w * g[(i[:, 0] + a) % 32, (i[:, 1] + b) % 32, (i[:, 2] + d) % 32]
    return r
def fbm(p, seed, f, o=5):
    r, a, s, f = 0, 1., 0., np.array(f, np.float32) * np.ones(3, np.float32)
    for k in range(o):
        r = r + a * noise(p + k * 3.7, seed + k * 7, f); s += a; a *= .5; f = f * 2.03
    return r / s
def cells(p, seed, f):
    """blocks: how deep each one sits, and how near its edge is"""
    q = p * np.array(f, np.float32); b = np.floor(q).astype(np.int32); R = np.random.default_rng(seed).random((4, 16, 16, 16)).astype(np.float32)
    d1 = np.full(len(q), 9., np.float32); d2 = d1.copy(); off = np.zeros_like(d1)
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            for z in (-1, 0, 1):
                c = b + np.array([x, y, z]); k = (c[:, 0] % 16, c[:, 1] % 16, c[:, 2] % 16)
                d = sum((c[:, i] + R[i][k] - q[:, i]) ** 2 for i in range(3)); n = d < d1
                d2 = np.where(n, d1, np.minimum(d2, d)); off = np.where(n, R[3][k], off); d1 = np.where(n, d, d1)
    return off, np.sqrt(d2) - np.sqrt(d1)
def some(p, seed, f, lo, hi):
    """where cracks are open: only here and there"""
    return step(lo, hi, fbm(p, seed, f, 3))
def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ---------- the shapes ----------
def cut(d, seed, n, lo, hi, flat=None):
    """a block cut by n flat faces; how far it reaches in the direction d"""
    r = np.random.default_rng(seed); N = r.normal(size=(n, 3)); N /= np.linalg.norm(N, axis=1)[:, None]; K = r.uniform(lo, hi, n)
    if flat is not None: N = np.vstack([N, flat[0]]); K = np.append(K, flat[1])
    k = 26.; v = np.clip(d @ N.T.astype(np.float32), 0, None) / K.astype(np.float32)
    return 1 / (np.log(np.exp(k * v).sum(1)) / k)
def layers(y, warp, seed, n):
    """beds of stone: each one stands out a little more or less than the next"""
    q = y * n + warp; i = np.floor(q).astype(int); f = q - i; R = np.random.default_rng(seed).random(64)
    a, b = R[i % 64], R[(i + 1) % 64]; return a + (b - a) * step(.80, 1., f), step(.0, .10, f) * step(1., .86, f), a
def shape(d, kind, seed):
    """points of the stone and what is needed to colour it: crack (0 deep .. 1 open), bed, layer line"""
    s = seed * 101
    if kind == 'slab':
        a = np.arctan2(d[:, 2], d[:, 0]); r = np.random.default_rng(s); n = r.integers(6, 9); A = (np.arange(n) + r.uniform(-.28, .28, n)) / n * 2 * np.pi; K = r.uniform(.82, 1.02, n)
        v = np.clip(np.cos(a[:, None] - A[None]), 0, None) / K; R = 1 / (np.log(np.exp(18 * v).sum(1)) / 18)
        h = np.hypot(d[:, 0], d[:, 2]); t = np.clip(h / np.maximum(np.abs(d[:, 1]), 1e-4) / 3.2, 0, 1); side = np.clip(np.abs(d[:, 1]) / np.maximum(h, 1e-4) * 3.2, 0, 1)
        e = step(1., .86, t); rad = R * np.where(t < 1, t, 1.) ; y = np.sign(d[:, 1]) * .16 * np.where(t < 1, 1 - .30 * (1 - e) ** 2, side * .70)
        p = np.stack([np.cos(a) * rad, y, np.sin(a) * rad], 1).astype(np.float32); top = step(-.02, .08, p[:, 1])
        o, c = cells(p * [1, .2, 1] + np.stack([fbm(p, s + 1 + i, 1.7, 5) for i in range(3)], 1) * .34, s + 2, (.80, 1., .80)); cr = 1 - (1 - step(.0, .035, c)) * some(p, s + 7, 1.3, -.12, .10)
        edge = step(.72, 1.02, rad / R); chip, _ = cells(p, s + 3, 4.2)
        q = p.copy(); q[:, 1] += top * ((o - .5) * .030 + (cr - 1) * .030 + fbm(p, s + 4, 2.1, 6) * .035 + np.minimum(0, fbm(p, s + 9, 7., 4) + .1) * .03 - edge * chip * .05)
        k = 1 - edge * chip * .07 + fbm(p, s + 5, 3.6, 5) * .05; q[:, 0] *= k; q[:, 2] *= k
        return q, cr * (1 - .3 * edge * chip), o, np.ones(len(p))
    if kind == 'rock':
        R = cut(d, s, 20, .62, 1.); p = d * R[:, None] * np.array([1.05, .74, .9], np.float32); w = fbm(p, s + 1, 1.4, 4)
        W = np.stack([fbm(p, s + 11 + i, 2.3, 5) for i in range(3)], 1); o, c = cells(p + W * .30, s + 2, (1.5, 2.2, 1.5)); o2, c2 = cells(p + W * .20, s + 3, (3.4, 6., 3.4)); cr = 1 - (1 - step(0, .06, c)) * some(p, s + 7, 1.5, -.05, .2); cr2 = 1 - (1 - step(0, .09, c2)) * some(p, s + 8, 2.6, .05, .3)
        y, line, bed = layers(p[:, 1] + p[:, 0] * .22, w * .8, s, 5.)
        m = 1 + (o - .5) * .17 + (cr - 1) * .05 + (o2 - .5) * .055 + (cr2 - 1) * .012 + (y - .5) * .05 + fbm(p, s + 5, 2.6, 8) * .11 - np.abs(fbm(p, s + 15, 3.1, 6)) * .07 + fbm(p, s + 6, 17., 5) * .016
        return p * m[:, None], cr * (.5 + .5 * cr2), bed, .6 + .4 * line
    tall = kind == 'stack'; S = np.array([1., 2.6, .92] if tall else [1.45, 1.75, .85], np.float32)
    R = cut(d * np.array([1, .72, 1], np.float32), s, 22 if tall else 26, .66, 1.); p = d * R[:, None] * S; w = fbm(p, s + 1, .9, 4)
    if tall:                                          # a pillar: eaten by the sea at the foot, wider ledges above
        t = p[:, 1] / S[1]; k = 1 + .20 * step(-.25, -.8, t) - .10 * np.exp(-((t + .42) / .16) ** 2) + .05 * np.sin(t * 7 + s); p[:, 0] *= k; p[:, 2] *= k
    W = np.stack([fbm(p, s + 11 + i, 1.7, 5) for i in range(3)], 1) * [1, .5, 1]; o, c = cells(p + W * .34, s + 2, (1.4, .42, 1.4)); o2, c2 = cells(p + W * .24, s + 3, (3.1, 1.2, 3.1)); o3, c3 = cells(p + W * .14, s + 4, (7, 4.4, 7))
    cr = 1 - (1 - step(0, .06, c)) * some(p, s + 7, .9, -.15, .1); cr2 = 1 - (1 - step(0, .08, c2)) * some(p, s + 8, 1.5, 0, .22); cr3 = 1 - (1 - step(0, .12, c3)) * some(p, s + 10, 2.2, .1, .3); y, line, bed = layers(p[:, 1] + p[:, 0] * .10 + p[:, 2] * .05, w * .9, s, 3.1); y2, line2, _ = layers(p[:, 1] + p[:, 0] * .10, w * 1.4, s + 9, 11.)
    m = (o - .5) * .42 + (cr - 1) * .14 + (o2 - .5) * .17 + (cr2 - 1) * .05 + (o3 - .5) * .045 + (cr3 - 1) * .012 + (y - .5) * .20 + (y2 - .5) * .05 + (line - 1) * .02 + fbm(p, s + 5, 2.2, 8) * .15 - np.abs(fbm(p, s + 15, (3.4, 1.3, 3.4), 6)) * .12 + fbm(p, s + 6, 15., 5) * .022
    h = np.stack([d[:, 0], d[:, 1] * .25, d[:, 2]], 1); h /= np.linalg.norm(h, axis=1)[:, None] + 1e-6
    return p + h * (m * .62)[:, None], cr * (.55 + .45 * cr2) * (.75 + .25 * cr3), bed, (.72 + .28 * line) * (.88 + .12 * line2)

def colour(p, N, kind, seed, crack, bed, line):
    """linear colour without light: grey stone, warm and cold beds, rust below cracks, pale lichen and dark moss on top"""
    s = seed * 57; k = 1. if kind != 'slab' else 1.35; c = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.) ** 2.2
    mix = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[:, None]
    a, b = fbm(p, s, 1.3 * k, 5), fbm(p, s + 40, 5. * k, 5); f = fbm(p, s + 80, 26. * k, 3)
    C = mix(c('#4f5055'), c('#77746f'), .5 + a * 1.1); C = mix(C, c('#43474f'), (bed - .55) * 1.6); C = mix(C, c('#77624c'), step(.58, .95, bed) * .45 + step(.15, .5, b) * .30)
    C = C * (1 + b * .42 + f * .34)[:, None] * (.50 + .50 * line)[:, None] * (.42 + .58 * crack)[:, None]
    up = N[:, 1]; l = step(.10, .26, fbm(p, s + 120, 3.4 * k, 5) + .10 * up) * step(-.1, .5, up + b); C = mix(C, c('#96968a') * (1 + f * .5)[:, None], l * .55)
    g = step(.25, .85, up + b * .8) * step(-.05, .22, fbm(p, s + 160, 2.1 * k, 5)); C = mix(C, c('#3d4629') * (1 + f * .9 + b * .5)[:, None], g * (.75 if kind != 'slab' else .38))
    return np.clip(C, .004, 1)

# ---------- Blender ----------
def wipe():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
def only(*obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[-1]
def thin(o, n):
    only(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(o.data.polygons)); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
def setup():
    sc = bpy.context.scene; bpy.ops.preferences.addon_enable(module='cycles'); sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
    b = sc.render.bake; b.use_selected_to_active = True; b.margin = 10; b.use_clear = True
    m = bpy.data.materials.new('high'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'c'; g = t.nodes.new('ShaderNodeNewGeometry'); r = t.nodes.new('ShaderNodeMapRange')
    r.inputs['From Min'].default_value = .40; r.inputs['From Max'].default_value = .60; r.inputs['To Min'].default_value = .45; r.inputs['To Max'].default_value = 1.6
    x = t.nodes.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; e = t.nodes.new('ShaderNodeEmission'); u = t.nodes.new('ShaderNodeOutputMaterial'); L = t.links.new
    L(g.outputs['Pointiness'], r.inputs['Value']); L(a.outputs['Color'], x.inputs[0]); L(r.outputs['Result'], x.inputs['Scale']); L(x.outputs[0], e.inputs['Color']); L(e.outputs[0], u.inputs['Surface'])
    w = bpy.data.materials.new('low'); w.use_nodes = True; n = w.node_tree.nodes.new('ShaderNodeTexImage'); w.node_tree.nodes.active = n
    return m, w, n
def bake(node, kind, samples, float_=True):
    im = bpy.data.images.new('b', TILE, TILE, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; node.image = im; bpy.context.scene.cycles.samples = samples
    bpy.ops.object.bake(type=kind); a = np.empty(TILE * TILE * 4, np.float32); im.pixels.foreach_get(a); node.image = None; bpy.data.images.remove(im); return a.reshape(TILE, TILE, 4)[::-1, :, :3]
def arrays(o, tile):
    """points, normals, picture places and triangles; the place is moved into the stone's own part of the big picture"""
    m = o.data; m.calc_loop_triangles(); n = len(m.loops); P = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', P); N = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('normal', N)
    V = np.empty(n, np.int32); m.loops.foreach_get('vertex_index', V); U = np.empty(n * 2, np.float32); m.uv_layers[0].uv.foreach_get('vector', U); I = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('loops', I)
    P, N, U = P.reshape(-1, 3), N.reshape(-1, 3), np.clip(U.reshape(-1, 2), 0, 1); c, r = tile % COLS, tile // COLS; U = np.stack([(U[:, 0] + c) / COLS, 1 - (1 - U[:, 1] + r) / ROWS], 1); U = np.round(U * 65535).astype(np.uint16)
    k, first, back = np.unique(np.stack([V, U[:, 0], U[:, 1]], 1), axis=0, return_index=True, return_inverse=True); v = V[first]
    return P[v].astype('<f4'), np.concatenate([np.round(N[v] * 127), np.zeros((len(v), 1))], 1).astype(np.int8), U[first].astype('<u2'), back.reshape(-1)[I].astype('<u2')

def stone(i, tmp):
    """one stone, in its own process: its part of the two pictures and its meshes"""
    name, kind, seed, tris, far = KIT[i]; wipe(); high, low, node = setup()
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7 if QUICK else 9, radius=1); hi = bpy.context.object; m = hi.data; n = len(m.vertices); d = np.empty(n * 3, np.float32); m.vertices.foreach_get('co', d); d = d.reshape(-1, 3); d /= np.linalg.norm(d, axis=1)[:, None]
    p, crack, bed, line = shape(d, kind, seed); p = p.astype(np.float32); m.vertices.foreach_set('co', p.ravel()); m.update(); N = np.empty(n * 3, np.float32); m.vertices.foreach_get('normal', N); N = N.reshape(-1, 3)
    c = np.concatenate([colour(p, N, kind, seed, crack, bed, line), np.ones((n, 1))], 1).astype(np.float32); m.color_attributes.new('c', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel()); m.materials.append(high); only(hi); bpy.ops.object.shade_smooth()
    lo = hi.copy(); lo.data = m.copy(); bpy.context.collection.objects.link(lo); lo.data.materials.clear(); lo.data.materials.append(low); thin(lo, tris); only(lo); bpy.ops.object.shade_smooth()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=.012, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    sc = bpy.context.scene; sc.render.threads_mode = 'FIXED'; sc.render.threads = 1; size = float(np.ptp(p, 0).max()); sc.render.bake.cage_extrusion = size * .05; sc.render.bake.max_ray_distance = size * .12
    sc.world = sc.world or bpy.data.worlds.new('w'); sc.world.light_settings.distance = size * .28; only(hi, lo)
    C = bake(node, 'EMIT', 4); A = bake(node, 'AO', 16 if QUICK else 64)[..., :1]; Q = bake(node, 'NORMAL', 4 if QUICK else 8)
    fa = lo.copy(); fa.data = lo.data.copy(); bpy.context.collection.objects.link(fa); thin(fa, far)
    out = {'col': C * (.22 + .78 * A ** 1.25), 'nor': Q}
    for t, o in (('', lo), ('_', fa)): out.update({k + t: a for k, a in zip('pnui', arrays(o, i))})
    np.savez(os.path.join(tmp, name + '.npz'), **out); print(name, len(out['p']), len(out['i']) // 3, 'size', np.ptp(p, 0).round(2), flush=True)

def main():
    os.makedirs(OUT, exist_ok=True); W, H = COLS * TILE, ROWS * TILE; col = np.zeros((H, W, 3), np.float32); nor = np.zeros((H, W, 3), np.float32); nor[:] = (.5, .5, 1); head, body, at = {}, [], 0
    with tempfile.TemporaryDirectory() as tmp:
        todo, run = list(range(len(KIT))), []
        while todo or run:
            while todo and len(run) < (os.cpu_count() or 2): run.append(subprocess.Popen([sys.executable, os.path.abspath(__file__), '--stone', str(todo.pop(0)), tmp] + ['--quick'] * QUICK))
            time.sleep(.3)
            for q in [q for q in run if q.poll() is not None]:
                run.remove(q)
                if q.returncode: sys.exit('a stone failed')
        for i, (name, *_) in enumerate(KIT):
            z = np.load(os.path.join(tmp, name + '.npz')); x, y = i % COLS * TILE, i // COLS * TILE; col[y:y + TILE, x:x + TILE] = z['col']; nor[y:y + TILE, x:x + TILE] = z['nor']
            for t in ('', '_'):
                q = [z[k + t].tobytes() for k in 'pnui']; raw = b''.join(a + b'\0' * (-len(a) % 4) for a in q); head[name + t] = [at, len(z['p' + t]), len(z['i' + t])]; body.append(raw); at += len(raw)
    j = json.dumps(head).encode(); j += b' ' * (-len(j) % 4)
    with open(os.path.join(OUT, 'kit.bin'), 'wb') as f: f.write(struct.pack('<I', len(j)) + j + b''.join(body))
    srgb = np.where(col <= .0031308, col * 12.92, 1.055 * np.clip(col, 1e-6, None) ** (1 / 2.4) - .055)
    for nm, a, q in (('kit', srgb, 84), ('kit-n', nor, 88)):
        im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im.save(os.path.join(OUT, nm + '.webp'), quality=q, method=6); im.resize((W // 2, H // 2), Image.LANCZOS).save(os.path.join(OUT, nm + '-lo.webp'), quality=q, method=6)
if __name__ == '__main__':
    if '--stone' in sys.argv: k = sys.argv.index('--stone'); stone(int(sys.argv[k + 1]), sys.argv[k + 2])
    else: main()
