"""Забравата for the opening scene, made with Blender: a giant empty cloak. Real cloth falls over a hidden body, so the
folds are real. Four pieces: robe, mantle (with the hood), sleeve and hand. z is up, it looks to -y, 3.1 units tall.

  python3 -m venv v && v/bin/pip install bpy pillow
  v/bin/python tools/story/shade.py OUT_DIR robe|mantle|sleeve|hand      each piece in its own run
  v/bin/python tools/story/shade.py OUT_DIR look                         draws all pieces together
  v/bin/python tools/story/shade.py OUT_DIR pack                         writes assets/story/shade.bin

File format of shade.bin: uint32 length of the header, header as JSON {piece: [start, points, indices]}, then for every
piece its points (float32 x,y,z), normals (int8 x,y,z and the shade of the closed-in places 0..127) and triangles
(uint16). y is up and it looks to z.
"""
import math, os, sys
import bpy
import numpy as np

OUT, PART = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); PI = math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
V = lambda *a: np.array(a, float)

def mesh(name, P, F):
    m = bpy.data.meshes.new(name); m.from_pydata([tuple(map(float, p)) for p in P], [], F); m.update()
    o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); only(o); bpy.ops.object.shade_smooth(); return o
def only(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def ball(at, size, seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=at); o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(location=False, scale=True); o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .02; o.collision.cloth_friction = 10; return o
def limb(a, b, r, n=6): return [ball(tuple(V(*a) + (V(*b) - V(*a)) * t), (r, r, r), 14) for t in np.linspace(0, 1, n)]
def grid(f, nu, nv, closed=True):
    """a sheet from a function of (u 0..1 around, v 0..1 down)"""
    P = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu if closed else nu + 1)]; w = nu if closed else nu + 1
    return P, [(j * w + i, j * w + (i + 1) % w, (j + 1) * w + (i + 1) % w, (j + 1) * w + i) for j in range(nv) for i in range(nu)], w
def tear(F, w, nv, depth, seed, share):
    """long slits and missing ends, so that the hem hangs in rags"""
    r = np.random.default_rng(seed); cut = {}
    i = 0
    while i < w:
        n = int(r.integers(3, 9)); end = 1 - depth * r.random() ** 1.6; slit = 1 - share * r.uniform(.4, 1)
        for k in range(n): cut[(i + k) % w] = (end - .05 * depth * abs(k - n / 2) + .02 * r.random(), slit if k == n - 1 else 2)
        i += n
    return [f for f in F if not ((f[0] // w + .5) / nv > cut[f[0] % w][0] or ((f[0] // w + .5) / nv > cut[f[0] % w][1]))]
def drop(o, pin, frames, wind=(0, 0), stiff=14, bend=.25, selfhit=True, grav=1.):
    """lets the cloth fall; pin(i) says how strongly a point is held"""
    bpy.context.view_layer.objects.active = o; g = o.vertex_groups.new(name='pin')
    for i in range(len(o.data.vertices)):
        k = pin(i)
        if k > 0: g.add([i], k, 'REPLACE')
    c = o.modifiers.new('cloth', 'CLOTH'); s = c.settings; s.vertex_group_mass = 'pin'; s.quality = 6; s.mass = .35; s.tension_stiffness = s.compression_stiffness = stiff; s.shear_stiffness = 6; s.bending_stiffness = bend; s.air_damping = 1.3; s.effector_weights.gravity = grav
    k = c.collision_settings; k.collision_quality = 2; k.distance_min = .012; k.use_self_collision = selfhit; k.self_distance_min = .01
    if wind[0]:
        bpy.ops.object.effector_add(type='WIND', location=(0, -4, 1), rotation=(math.radians(-90 + wind[1]), 0, 0)); f = bpy.context.object.field; f.strength = wind[0]; f.noise = 4; f.seed = 3
    sc.frame_start, sc.frame_end = 1, frames; c.point_cache.frame_end = frames
    for f in range(1, frames + 1): sc.frame_set(f)
    only(o); bpy.ops.object.modifier_apply(modifier='cloth')
def save(o):
    only(o); P = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', P); F = np.array([(list(p.vertices) + [-1])[:4] for p in o.data.polygons], np.int32)
    np.savez(os.path.join(OUT, o.name + '.npz'), p=P.reshape(-1, 3), f=F); P = P.reshape(-1, 3); print(o.name, len(P), P.min(0).round(2), P.max(0).round(2), flush=True)
def bez(a, b, c, d, t): return a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3
SHOULDER = lambda: [ball((0, .10, 2.12), (.74, .27, .20)), ball((0, .16, 1.5), (.42, .27, .75)), ball((0, -.10, 2.52), (.25, .30, .33)), ball((.62, .06, 2.02), (.2, .2, .2)), ball((-.62, .06, 2.02), (.2, .2, .2))]

if PART == 'robe':
    SHOULDER()
    def f(u, v):
        a = u * 2 * PI; k = v ** .8; pl = 1 + (.10 * math.sin(a * 13) + .06 * math.sin(a * 23 + 1)) * min(1, v * 5)
        return V(math.sin(a) * (.62 + .62 * k) * pl, .10 - math.cos(a) * (.27 + .62 * k) * pl + .5 * v * v, 2.12 - 4.1 * v)
    P, F, w = grid(f, 190, 110); o = mesh('robe', P, tear(F, w, 110, .42, 5, .5)); drop(o, lambda i: 1 if i // w < 3 else 0, 40, (34, 10)); save(o)
elif PART == 'mantle':
    SHOULDER()
    top = [V(0, -.60, 2.90), V(0, -.10, 3.34), V(0, .62, 2.80), V(0, .92, 1.45)]; low = [V(0, -.36, 2.10), V(0, -.42, 2.02), V(0, -.56, 1.86), V(0, -.66, 1.30)]; side = [V(.27, -.44, 2.46), V(.50, -.16, 2.72), V(.96, .06, 2.34), V(1.22, .08, 1.45)]
    def f(u, v):
        a = u * 2 * PI; c, s = math.cos(a), math.sin(a); q = [(t if c > 0 else l) * abs(c) ** 1.5 + d * V(math.copysign(1, s), 1, 1) * abs(s) ** 1.5 for t, l, d in zip(top, low, side)]; n = abs(c) ** 1.5 + abs(s) ** 1.5; p = bez(*[x / n for x in q], v)
        return p + V(s, 0, 0) * (.05 * math.sin(a * 15) + .035 * math.sin(a * 27 + 2)) * v * v + V(0, 1, 0) * (.05 * math.sin(a * 15 + 1)) * v * v * -c
    P, F, w = grid(f, 200, 78); o = mesh('mantle', P, tear(F, w, 78, .30, 11, .34)); drop(o, lambda i: 1 if i // w < 3 else .55 if i // w < 9 else 0, 34, (10, 0), 16, .5); save(o)
elif PART == 'sleeve':
    # hangs from an arm that points forward (-y); its shoulder is at 0,0,0
    limb((0, 0, 0), (0, -.72, -.02), .11, 7); limb((0, -.72, -.02), (0, -1.45, .04), .07, 7)
    def f(u, v):
        a = u * 2 * PI; r = .17 + .30 * v ** 1.4; return V(math.sin(a) * r * (1 + .08 * math.sin(a * 9)), .06 - 1.42 * v, math.cos(a) * r - .22 * v * v * (1 - math.cos(a)) * .9)
    P, F, w = grid(f, 110, 90); o = mesh('sleeve', P, tear(F, w, 90, .20, 4, .25)); drop(o, lambda i: 1 if i // w < 3 else 0, 38, (4, 0), 12, .2); save(o)
elif PART == 'hand':
    # long thin fingers wrapped in cloth; the wrist is at 0,0,0 and the hand points to -y
    m = bpy.data.metaballs.new('h'); m.resolution = .022; b = bpy.data.objects.new('h', m); sc.collection.objects.link(b)
    def bone(a, c, r0, r1, n):
        for t in np.linspace(0, 1, n):
            e = m.elements.new(); e.co = tuple(V(*a) + (V(*c) - V(*a)) * t); e.radius = (r0 + (r1 - r0) * t) * 1.9
    bone((0, .25, 0), (0, -.06, 0), .058, .055, 7); bone((-.05, -.10, 0), (.06, -.16, .01), .055, .055, 4)
    for x, l, z, sp in ((-.085, .30, 0, -.09), (-.03, .38, .025, -.03), (.03, .36, .02, .035), (.085, .29, 0, .10)):
        a, k1, k2, t = (x, -.17, .01), (x + sp * .5, -.17 - l * .42, .06 + z), (x + sp * .85, -.17 - l * .78, .03 + z), (x + sp, -.17 - l, -.07 + z); bone(a, k1, .034, .032, 6); bone(k1, k2, .031, .026, 6); bone(k2, t, .025, .013, 6)
    bone((-.07, -.04, 0), (-.17, -.14, -.03), .036, .031, 5); bone((-.17, -.14, -.03), (-.20, -.27, -.08), .029, .014, 6)
    only(b); bpy.ops.object.convert(target='MESH'); o = bpy.context.object; o.name = 'hand'; save(o)
elif PART == 'pack':
    import json, struct
    from mathutils.kdtree import KDTree
    bpy.ops.preferences.addon_enable(module='cycles'); sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = .5; sc.render.bake.target = 'VERTEX_COLORS'
    head, body, at = {}, [], 0
    for name, tris in (('robe', 7000), ('mantle', 7000), ('sleeve', 4200), ('hand', 1500)):
        z = np.load(os.path.join(OUT, name + '.npz')); o = mesh(name, z['p'], [tuple(int(i) for i in f if i >= 0) for f in z['f']]); m = o.data; n = len(m.vertices)
        m.materials.append(bpy.data.materials.new('m')); m.materials[0].use_nodes = True; m.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); m.color_attributes.active_color_index = 0; bpy.ops.object.bake(type='AO')
        ao = np.empty(n * 4, np.float32); m.color_attributes[0].data.foreach_get('color', ao); ao = ao.reshape(-1, 4)[:, 0]; N = np.empty(n * 3, np.float32); m.vertices.foreach_get('normal', N); N = N.reshape(-1, 3)
        t = KDTree(n); [t.insert(v.co, v.index) for v in m.vertices]; t.balance()
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris / sum(len(f.vertices) - 2 for f in m.polygons)); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
        P = np.array([v.co for v in m.vertices], np.float32); I = np.array([list(f.vertices) for f in m.polygons], '<u2'); k = np.array([t.find(v.co)[1] for v in m.vertices]); q = N[k]
        A = np.clip(np.round(np.concatenate([q[:, [0]], q[:, [2]], -q[:, [1]], ao[k][:, None]], 1) * 127), -127, 127).astype(np.int8); raw = np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1).astype('<f4').tobytes() + A.tobytes() + I.tobytes(); raw += b'\0' * (-len(raw) % 4)
        head[name] = [at, len(P), I.size]; body.append(raw); at += len(raw); print(name, len(P), len(I), 'shade', ao.min().round(2), ao.mean().round(2), flush=True)
    h = json.dumps(head).encode(); h += b' ' * (-len(h) % 4); out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'story', 'shade.bin'); open(out, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(body))
else:
    m = bpy.data.materials.new('k'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.10, .11, .14, 1); b.inputs['Roughness'].default_value = .9
    def put(n, at=(0, 0, 0), rot=(0, 0, 0), flip=1):
        z = np.load(os.path.join(OUT, n + '.npz')); o = mesh(n, z['p'] * [flip, 1, 1], [tuple(int(i) for i in f if i >= 0) for f in z['f']]); o.location = at; o.rotation_euler = rot; o.data.materials.append(m); return o
    put('robe'); put('mantle'); put('sleeve', (.66, 0, 2.02), (math.radians(-12), 0, .1)); put('hand', (.80, -1.42, 1.76), (math.radians(-8), 0, .1)); put('sleeve', (-.66, 0, 2.0), (math.radians(52), 0, -.25), -1)
    d = bpy.data.materials.new('d'); d.use_nodes = True; d.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.001, .001, .002, 1); h = ball((0, -.12, 2.5), (.25, .24, .36)); h.data.materials.append(d)
    bpy.ops.preferences.addon_enable(module='cycles'); sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.render.resolution_x, sc.render.resolution_y = 460, 620
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.05, .08, .16, 1); e = bpy.data.objects.new('e', None); e.location = (0, 0, .75); sc.collection.objects.link(e)
    for at, en, col in (((3, -4, 4), 330, (1, .7, .4)), ((-4, 3, 4), 900, (.5, .7, 1))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = en; l.color = col; l.size = 2; q = bpy.data.objects.new('l', l); q.location = at; sc.collection.objects.link(q); t = q.constraints.new('TRACK_TO'); t.target = e; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; t = cam.constraints.new('TRACK_TO'); t.target = e; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'; cam.data.lens = 42
    for n, at in (('front', (.6, -7.5, -.6)), ('side', (-6, -4.5, .6))): cam.location = at; sc.render.filepath = os.path.join(OUT, n + '.png'); bpy.ops.render.render(write_still=True)
