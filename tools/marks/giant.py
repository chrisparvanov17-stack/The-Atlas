"""Makes the stone giants of the ancient hills in Blender: a hooded figure in a long robe, head bowed, both hands on a staff.
Own design. Writes assets/marks/giant.bin in the same layout as assets/rock/kit.bin.

  v/bin/python tools/marks/giant.py [preview.png]      under a minute
"""
import os, sys, json, struct, math
import numpy as np, bpy, bmesh
from mathutils import noise, Vector
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'marks')
mix = lambda a, b, t: a + (b - a) * t
def sm(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

def wipe():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def add(verts, faces):
    m = bpy.data.meshes.new('m'); m.from_pydata(verts, [], faces); o = bpy.data.objects.new('m', m); bpy.context.scene.collection.objects.link(o); return o
def tube(rows, S=160):
    """rows: a function (angle, t) -> x, y, z; closed at both ends"""
    N = 150; P, F = [], []
    for i in range(N + 1):
        for j in range(S): P.append(rows(j / S * 2 * math.pi, i / N))
    for i in range(N):
        for j in range(S): a, b = i * S + j, i * S + (j + 1) % S; F.append((a, b, b + S, a + S))
    F.append(tuple(range(S))[::-1]); F.append(tuple(N * S + j for j in range(S))); return add(P, F)
def ball(c, r, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, location=c, rotation=rot); o = bpy.context.object; o.scale = r; return o
def rod(a, b, r0, r1, bend=(0, 0, 0)):
    a, b, q = Vector(a), Vector(b), Vector(bend); d = (b - a).normalized(); u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); v = d.cross(u)
    def f(an, t): p = a.lerp(b, t) + q * math.sin(math.pi * t); r = mix(r0, r1, t) * (1 + .10 * math.sin(an * 5 + t * 9) * sm(0, .3, t)); return tuple(p + (u * math.cos(an) + v * math.sin(an)) * r)
    return tube(f, 40)

def giant():
    """one unit = one metre at the size of the game, 30 m tall; it looks towards -y"""
    def robe(a, t):
        z = t * 24.5; w = mix(5.2, 3.0, sm(0, .5, t)); w = mix(w, 4.2, sm(.55, .86, t)); w = mix(w, 1.7, sm(.90, 1, t) ** 1.4); d = mix(4.6, 2.5, sm(0, .5, t)); d = mix(d, 2.8, sm(.6, .82, t)); d = mix(d, 1.7, sm(.9, 1, t))
        deep = mix(.34, .06, sm(.35, .85, t)) + .08 * sm(.3, 0, t); n = noise.noise((a * 1.3, z * .06, 2.)); fold = (abs(math.sin(a * 6.5 + n * 2.2 + z * .03)) ** .7 - .6) * deep + .35 * deep * math.sin(a * 17 + n * 5 + z * .05)
        flare = .5 * sm(.10, 0, t); return ((w + fold + flare) * math.cos(a), (d + fold + flare) * math.sin(a) - 1.2 * sm(.7, 1, t) + .3, z)
    tube(robe)
    # the hood: outer shell, then the face is cut out as a deep shadow
    def hood(a, t):
        z = 22.8 + t * 7.4; r = 2.35 * math.sin(math.pi * min(1, .30 + t * .70)) ** .62; n = .10 * math.sin(a * 7 + t * 5); return ((r * .92 + n) * math.cos(a), (r * 1.12 + n) * math.sin(a) - 1.5 - 1.1 * t, z - .5 * max(0, -math.sin(a)) * t)
    h = tube(hood, 96)
    cut = ball((0, -4.15, 26.0), (1.28, 1.9, 2.05), (.25, 0, 0)); face = ball((0, -2.75, 25.75), (1.05, 1.05, 1.55), (.32, 0, 0)); nose = rod((0, -3.7, 26.3), (0, -4.02, 25.45), .16, .30); brow = rod((-.8, -3.55, 26.5), (.8, -3.55, 26.5), .22, .22, (0, -.25, .08)); beard = ball((0, -3.35, 24.35), (.85, .75, 1.5), (.2, 0, 0))
    bpy.context.view_layer.objects.active = h; m = h.modifiers.new('b', 'BOOLEAN'); m.object = cut; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(cut)
    # wide sleeves that meet at the staff
    for s in (-1, 1):
        rod((s * 3.7, -.6, 20.9), (s * 3.9, -2.6, 15.8), 1.75, 1.7, (s * .5, .2, 0)); rod((s * 3.9, -2.5, 15.9), (s * .75, -5.0, 15.4 + s * .7), 1.65, 1.35, (s * .2, -.3, -.5))
        def drape(a, t, s=s): return (s * mix(3.6, 1.6, t) + math.cos(a) * .95 * (1 - .2 * t), mix(-2.9, -4.4, t) + math.sin(a) * .55, 15.6 - 4.6 * (.5 + .5 * math.cos(a)) * .0 - (a / (2 * math.pi)) * 0 - 3.2 * math.sin(math.pi * mix(.15, .85, t)) * (.5 - .5 * math.sin(a + 1.6)))
        ball((s * 2.4, -3.9, 13.9), (1.25, .75, 2.3), (0, s * .30, 0)); ball((s * .28, -5.35, 15.4 + s * .75), (.62, .62, .72)); 
        for k in range(4): rod((s * .5, -5.75, 15.0 + s * .75 + k * .27), (-s * .35, -5.95, 15.0 + s * .75 + k * .27), .15, .13, (0, -.2, 0))
    rod((0, -5.4, 0), (0, -5.35, 23.2), .42, .36); ball((0, -5.35, 23.6), (.8, .8, .8))
    # the block it stands on
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -.9, -1.2)); bpy.context.object.scale = (13.5, 13.5, 3.4)
    for o in bpy.data.objects: o.select_set(True)
    bpy.context.view_layer.objects.active = bpy.data.objects[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); o = bpy.context.object
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .13; bpy.ops.object.modifier_apply(modifier='r')
    # rain and wind: worn edges, cracks and lost pieces
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); bm.normal_update()
    for v in bm.verts:
        p = v.co; a = noise.fractal(p * .55, 1., 2., 4) * .10; k = abs(noise.noise(p * .33 + Vector((9, 2, 4)))); crack = -.22 * (1 - sm(0, .035, k)); chip = -.55 * sm(.42, .62, noise.noise(p * .42 + Vector((3, 7, 1)))); v.co = p + v.normal * (a + crack + chip)
    bm.to_mesh(me); bm.free(); m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 1; bpy.ops.object.modifier_apply(modifier='s'); return o

def low(o, tris, name, head, body, at):
    q = o.copy(); q.data = o.data.copy(); bpy.context.scene.collection.objects.link(q); bpy.context.view_layer.objects.active = q; m = q.modifiers.new('d', 'DECIMATE'); n = sum(len(f.vertices) - 2 for f in q.data.polygons); m.ratio = tris / n; dg = bpy.context.evaluated_depsgraph_get(); me = q.evaluated_get(dg).to_mesh(); me.calc_loop_triangles()
    N = np.array([v.normal[:] for v in me.vertices]); P = np.array([v.co[:] for v in me.vertices]); F = np.array([t.vertices[:] for t in me.loop_triangles])
    # the picture wraps round like cloth round a pillar; the seam is at the back
    a = np.arctan2(P[:, 0], -P[:, 1]) / (2 * np.pi); U = np.stack([a * 7, P[:, 2] / 4.5], 1); PP, NN, UU, FF, seen = [], [], [], [], {}
    for f in F:
        u = U[f].copy(); u[:, 0] = np.where(u[:, 0] - u[:, 0].max() < -3.5, u[:, 0] + 7, u[:, 0]); r = []
        for i, w in zip(f, u):
            k = (int(i), w[0] > 3.5 and U[i][0] < 0)
            if k not in seen: seen[k] = len(PP); PP.append(P[i]); NN.append(N[i]); UU.append(w)
            r.append(seen[k])
        FF.append(r)
    P, N, U, F = np.array(PP), np.array(NN), np.array(UU), np.array(FF); conv = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); assert len(P) < 65536
    raw = b''; U = U - U.min(0); scale = float(U.max()); parts = [conv(P).astype('<f4').tobytes(), np.concatenate([np.round(conv(N) * 127), np.zeros((len(N), 1))], 1).astype(np.int8).tobytes(), np.round(U / scale * 65535).astype('<u2').tobytes(), F.astype('<u2').ravel().tobytes()]
    raw = b''.join(b + b'\0' * (-len(b) % 4) for b in parts); head[name] = [at, len(P), F.size, round(scale, 4)]; body.append(raw); print(name, len(P), len(F), flush=True); bpy.data.objects.remove(q); return at + len(raw)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); wipe(); o = giant(); print('high', len(o.data.polygons), flush=True); head, body, at = {}, [], 0
    at = low(o, 16000, 'giant', head, body, at); at = low(o, 3000, 'giant_', head, body, at); h = json.dumps(head).encode(); h += b' ' * (-len(h) % 4); open(os.path.join(OUT, 'giant.bin'), 'wb').write(struct.pack('<I', len(h)) + h + b''.join(body)); print('bytes', os.path.getsize(os.path.join(OUT, 'giant.bin')))
    if len(sys.argv) > 1:
        sc = bpy.context.scene; bpy.ops.object.light_add(type='SUN', rotation=(.9, .3, .9)); bpy.context.object.data.energy = 4; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.25, .3, .38, 1)
        bpy.ops.object.camera_add(location=(-22, -52, 9), rotation=(1.60, 0, -.40)); sc.camera = bpy.context.object; sc.camera.data.lens = 42; bpy.ops.preferences.addon_enable(module='cycles'); sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.render.resolution_x = 700; sc.render.resolution_y = 900; sc.render.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)
