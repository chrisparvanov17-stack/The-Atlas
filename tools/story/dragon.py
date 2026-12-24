"""Искрица as she once was: a grown dragon for the opening scene, made with Blender. Our own shape, no model from outside.

  v/bin/python tools/story/dragon.py OUT_DIR [--quick]     builds the shapes, the pictures and assets/story/dragon.bin

The body is grown from rounded pieces along its bones, covered with scales, and a light version carries the scales in two
pictures: dragon.webp (colour; alpha: where embers glow) and dragon-n.webp (which way the surface faces).
File format of dragon.bin: uint32 length of the header, header as JSON {bones: [[name, parent, x, y, z]], v, i}, then points
(float32 x,y,z), normals (int8 x,y,z,0), picture places (uint16 u,v), bone numbers (uint8 x4), weights (uint8 x4),
triangles (uint16). y is up and it looks to z.
"""
import json, math, os, struct, sys, time
import bpy
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rock'))
from kit import noise, fbm, cells, step

OUT = sys.argv[1]; QUICK = '--quick' in sys.argv; os.makedirs(OUT, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__)); DST = os.path.join(HERE, '..', '..', 'assets', 'story'); SIZE = 1024 if QUICK else 2048
A = lambda *v: np.array(v, float)
# ---------- bones ----------
B = [('hips', '', 0, 1.80, -.90), ('spine', 'hips', 0, 1.92, -.10), ('chest', 'spine', 0, 1.95, .70), ('n1', 'chest', 0, 2.20, 1.25), ('n2', 'n1', 0, 2.72, 1.66), ('n3', 'n2', 0, 3.26, 1.92), ('head', 'n3', 0, 3.66, 2.26), ('jaw', 'head', 0, 3.54, 2.36),
     ('t1', 'hips', 0, 1.68, -1.55), ('t2', 't1', 0, 1.42, -2.45), ('t3', 't2', 0, 1.14, -3.35), ('t4', 't3', 0, .96, -4.25)]
for s, x in (('l', 1), ('r', -1)):
    B += [(s + 'w1', 'chest', x * .40, 2.30, .72), (s + 'w2', s + 'w1', x * 1.75, 3.05, .30), (s + 'w3', s + 'w2', x * 3.25, 3.62, .98), (s + 'f1', s + 'w3', x * 3.27, 3.62, .96), (s + 'f2', s + 'w3', x * 3.25, 3.60, .94), (s + 'f3', s + 'w3', x * 3.22, 3.58, .92),
          (s + 'a1', 'chest', x * .52, 1.72, .82), (s + 'a2', s + 'a1', x * .74, 1.02, .46), (s + 'a3', s + 'a2', x * .74, .34, .76), (s + 'h1', 'hips', x * .50, 1.66, -.98), (s + 'h2', s + 'h1', x * .78, 1.02, -.50), (s + 'h3', s + 'h2', x * .76, .50, -1.28)]
ID = {b[0]: i for i, b in enumerate(B)}; AT = {b[0]: A(*b[2:]) for b in B}
TIP = {'head': A(0, 3.36, 3.22), 'jaw': A(0, 3.30, 3.05), 't4': A(0, .92, -5.35), 'lf1': A(6.1, 3.95, -.35), 'lf2': A(5.3, 3.15, -2.35), 'lf3': A(3.7, 2.72, -3.05), 'la3': A(.76, .06, 1.02), 'lh3': A(.78, .06, -1.02)}
for k in list(TIP):
    if k[0] == 'l': TIP['r' + k[1:]] = TIP[k] * [-1, 1, 1]
# ---------- helpers ----------
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
toB = lambda P: np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1); toG = lambda P: np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1)
def only(*o):
    bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in o]; bpy.context.view_layer.objects.active = o[-1]
def obj(P, F, name='o'):
    m = bpy.data.meshes.new(name); m.from_pydata(toB(np.asarray(P, float)).tolist(), [], [tuple(map(int, f)) for f in F]); m.update(); o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); return o
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); q = bpy.context.object; SV = np.array([v.co for v in q.data.vertices]); SF = np.array([p.vertices for p in q.data.polygons]); bpy.data.objects.remove(q)
def grow(balls, vox, smooth=3, name='o'):
    """rounded pieces melted into one skin; a ball is (centre, radius or (rx,ry,rz))"""
    P, F = [], []
    for i, (c, r) in enumerate(balls): P.append(SV * r + c); F.append(SF + i * len(SV))
    o = obj(np.concatenate(P), np.concatenate(F), name); only(o); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox * (1.6 if QUICK else 1); bpy.ops.object.modifier_apply(modifier='r')
    m = o.modifiers.new('s', 'SMOOTH'); m.iterations = smooth; m.factor = .5; bpy.ops.object.modifier_apply(modifier='s'); return o
def tube(pts, rad, n=14):
    """balls along a smooth line through the points; a radius may be (rx, ry, rz)"""
    p = np.array(pts, float); r = np.array([(q if hasattr(q, '__len__') else (q, q, q)) for q in rad], float); out = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for t in np.linspace(0, 1, n, endpoint=i == len(p) - 2): out.append((.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3), r[i] + (r[i + 1] - r[i]) * t))
    return out
def horn(pts, r0, seg=10, n=12, name='horn', flat=1.):
    """a pointed horn, claw or tooth along a line"""
    q = np.array([b[0] for b in tube(pts, [1] * len(pts), max(3, n // (len(pts) - 1)))]); P, F = [], []; m = len(q); up = A(.13, .97, .2)
    for i in range(m):
        d = q[min(m - 1, i + 1)] - q[max(0, i - 1)]; d /= np.linalg.norm(d); a = np.cross(d, up); a /= np.linalg.norm(a); b = np.cross(d, a); k = r0 * (1 - i / (m - 1)) ** .75 + .002
        for j in range(seg): t = j / seg * 2 * math.pi; P.append(q[i] + a * math.cos(t) * k * flat + b * math.sin(t) * k)
    for i in range(m - 1):
        for j in range(seg): F.append((i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j))
    return obj(P, F, name)
both = lambda p: [np.array(p, float), np.array(p, float) * [-1, 1, 1]]
PART = []           # (object, kind, bones that may move it, triangles)
t0 = time.time()
# ---------- body, neck, tail, legs ----------
b = tube([A(0, 1.74, -1.7), A(0, 1.80, -.9), A(0, 1.80, -.1), A(0, 1.78, .55), A(0, 1.92, 1.02)], [(.27, .30, .3), (.42, .44, .4), (.43, .50, .4), (.52, .64, .45), (.36, .48, .3)], 9)
b += tube([A(0, 1.98, .95), A(0, 2.28, 1.36), A(0, 2.76, 1.68), A(0, 3.26, 1.95), A(0, 3.62, 2.26)], [(.36, .42, .36), (.29, .34, .30), (.225, .25, .25), (.19, .20, .22), (.18, .18, .2)], 11)
b += tube([A(0, 1.74, -1.6), A(0, 1.44, -2.45), A(0, 1.16, -3.35), A(0, .97, -4.25), A(0, .93, -5.3)], [.28, .20, .135, .085, .03], 14)
for x in (1, -1):
    f = lambda *p: A(p[0] * x, p[1], p[2])
    b += [(f(.40, 1.95, .72), A(.27, .46, .40)), (f(.36, 2.18, .55), A(.22, .22, .42)), (f(.40, 1.62, -.95), A(.27, .46, .46)), (f(.17, 1.58, .86), A(.26, .34, .36))]
    b += tube([f(.52, 1.78, .84), f(.74, 1.04, .46), f(.74, .40, .74), f(.75, .14, .86)], [(.20, .22, .24), (.135, .14, .15), (.095, .1, .1), (.12, .09, .13)], 12)
    b += tube([f(.50, 1.66, -.94), f(.78, 1.05, -.52), f(.76, .52, -1.24), f(.77, .14, -1.10)], [(.23, .30, .33), (.16, .19, .19), (.095, .1, .11), (.12, .09, .14)], 12)
    for z0, fr in ((.90, 1), (-1.06, 1)):
        for k in (-.11, 0, .11): b += tube([f(.75 + k * .5, .13, z0), f(.75 + k * 1.2, .10, z0 + .16), f(.75 + k * 1.5, .05, z0 + .27)], [.065, .055, .04], 5)
        for k in (-.11, 0, .11):
            PART.append((horn([f(.75 + k * 1.45, .075, z0 + .25), f(.75 + k * 1.6, .085, z0 + .36), f(.75 + k * 1.7, .0, z0 + .47)], .036, 7, 6), 'horn', [('l' if x > 0 else 'r') + ('a3' if z0 > 0 else 'h3')], 0))
limbs = [s + k for s in 'lr' for k in ('a1', 'a2', 'a3', 'h1', 'h2', 'h3')]
PART.append((grow(b, .024, 5, 'body'), 'skin', ['hips', 'spine', 'chest', 'n1', 'n2', 'n3', 'head', 't1', 't2', 't3', 't4'] + limbs, 9500))
# ---------- head and jaw ----------
h = tube([A(0, 3.60, 2.18), A(0, 3.70, 2.42), A(0, 3.61, 2.72), A(0, 3.51, 3.00), A(0, 3.45, 3.20)], [(.19, .19, .2), (.215, .165, .18), (.155, .115, .15), (.115, .085, .1), (.088, .066, .06)], 10)
j = tube([A(0, 3.50, 2.34), A(0, 3.44, 2.62), A(0, 3.39, 2.92), A(0, 3.375, 3.14)], [(.15, .075, .12), (.125, .05, .1), (.085, .04, .08), (.055, .032, .05)], 9)
for x in (1, -1):
    f = lambda *p: A(p[0] * x, p[1], p[2]); h += tube([f(.15, 3.84, 2.30), f(.165, 3.815, 2.50), f(.12, 3.72, 2.74), f(.06, 3.60, 3.02)], [.055, .058, .040, .024], 7)
    h += [(f(.155, 3.60, 2.42), A(.07, .10, .15)), (f(.055, 3.515, 3.17), A(.035, .035, .05))]; h += tube([f(.17, 3.60, 2.38), f(.14, 3.52, 2.70), f(.09, 3.44, 3.02), f(.05, 3.41, 3.19)], [.04, .036, .03, .026], 7)
    PART.append((horn([f(.13, 3.80, 2.34), f(.24, 3.98, 2.02), f(.34, 4.02, 1.62), f(.37, 4.20, 1.22)], .066, 12, 21), 'horn', ['head'], 0)); PART.append((horn([f(.20, 3.62, 2.28), f(.33, 3.62, 2.04), f(.41, 3.70, 1.80)], .042, 9, 10), 'horn', ['head'], 0)); PART.append((horn([f(.16, 3.45, 2.40), f(.26, 3.38, 2.22), f(.33, 3.38, 2.04)], .032, 8, 8), 'horn', ['jaw'], 0))
    for i in range(7):
        z = 2.66 + i * .080; w = .125 - .013 * i; l = .075 + (.05 if i in (5, 3) else 0); PART.append((horn([f(w, 3.485 - i * .008, z), f(w + .004, 3.44 - i * .008, z + .008), f(w - .002, 3.485 - i * .008 - l, z + .004)], .016, 6, 4), 'tooth', ['head'], 0))
        if i < 6: PART.append((horn([f(w - .022, 3.415 - i * .006, z + .035), f(w - .02, 3.44, z + .04), f(w - .016, 3.415 - i * .006 + l * .85, z + .04)], .014, 6, 4), 'tooth', ['jaw'], 0))
PART.append((grow(h, .0105, 2, 'skull'), 'skin', ['head'], 3000)); PART.append((grow(j, .0105, 2, 'jaw'), 'skin', ['jaw'], 1000))
# ---------- spikes from the head to the tail ----------
line = tube([A(0, 3.84, 2.12), A(0, 3.46, 1.76), A(0, 2.98, 1.42), A(0, 2.60, .98), A(0, 2.42, .3), A(0, 2.32, -.5), A(0, 2.12, -1.3), A(0, 1.72, -2.3), A(0, 1.30, -3.3), A(0, 1.06, -4.2), A(0, .98, -5.0)], [1] * 11, 4); pts = [q[0] for q in line]
for i in range(len(pts) - 1):
    d = pts[i + 1] - pts[i]; d /= np.linalg.norm(d); n = np.cross(d, A(1, 0, 0)); n *= np.sign(n[1] + 1e-9) or 1; k = (.15 + .15 * math.sin(min(1, i / 16) * math.pi)) * (1 - .45 * i / len(pts)) * (1 if i % 2 else .74); z = pts[i]
    near = sorted(['head', 'n3', 'n2', 'n1', 'chest', 'spine', 'hips', 't1', 't2', 't3', 't4'], key=lambda b: np.linalg.norm(AT[b] - z))[:2]; PART.append((horn([z - n * .07, z + n * k * .55 + d * k * .25, z + n * k + d * k * .95], k * .30, 8, 6, flat=.42), 'horn', near, 0))
# ---------- wings: arms, fingers and thin skin between them ----------
for s, x in (('l', 1), ('r', -1)):
    p = {k: AT[s + k] for k in ('w1', 'w2', 'w3')}; f = [TIP[s + 'f%d' % k] for k in (1, 2, 3)]; w3 = p['w3']; bend = lambda t, up: (w3 + t) / 2 + A(0, up, .10)
    a = tube([p['w1'] - A(x * .12, .05, 0), (p['w1'] + p['w2']) / 2 + A(0, .05, -.05), p['w2']], [(.17, .18, .20), (.125, .13, .14), .088], 11) + tube([p['w2'], (p['w2'] + w3) / 2 + A(0, .05, 0), w3], [.088, .07, .062], 11)
    for t, u, r in zip(f, (.24, .20, .12), (.046, .042, .040)): a += tube([w3, bend(t, u), t], [r, r * .72, .012], 20)
    PART.append((grow(a, .021, 2, s + 'arm'), 'skin', [s + k for k in ('w1', 'w2', 'w3', 'f1', 'f2', 'f3')] + ['chest'], 2600)); PART.append((horn([w3, w3 + A(x * .06, .14, .12), w3 + A(x * .02, .24, .34)], .046, 8, 8), 'horn', [s + 'w3'], 0))
    c = lambda q, t: (1 - t) ** 2 * q[0] + 2 * t * (1 - t) * (2 * q[1] - (q[0] + q[2]) / 2) + t * t * q[2]
    rays = [(w3, bend(f[0], .24), f[0]), (w3, bend(f[1], .20), f[1]), (w3, bend(f[2], .12), f[2]), (p['w2'], A(x * 1.62, 2.66, -1.0), A(x * 1.75, 2.36, -2.35)), (p['w1'], A(x * .42, 2.16, -.30), A(x * .34, 1.98, -1.25))]
    P, F = [], []; NU, NV = (10, 18) if QUICK else (16, 28)
    for g in range(4):
        base = len(P)
        for i in range(NU + 1):
            u = i / NU; sag = math.sin(u * math.pi)
            for k in range(NV + 1): v = k / NV; vv = v * (1 - .20 * sag * (1 if g < 3 else .7)); q = c(rays[g], vv) * (1 - u) + c(rays[g + 1], vv) * u; q = q + A(0, -.13 * sag * math.sin(vv * math.pi * .9), 0) + A(0, .012 * math.sin(vv * 40 + g * 3 + u * 5), 0) * sag; P.append(q)
        for i in range(NU):
            for k in range(NV): q = base + i * (NV + 1) + k; F.append((q, q + 1, q + NV + 2, q + NV + 1))
    PART.append((obj(P, F, s + 'web'), 'web', [s + k for k in ('w1', 'w2', 'w3', 'f1', 'f2', 'f3')] + ['chest', 'spine', 'hips'], 1300))
print('shapes', round(time.time() - t0), flush=True)
# ---------- the detailed skin and its colours ----------
lin = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.) ** 2.2
mixc = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[:, None]
def arr(o):
    m = o.data; n = len(m.vertices); P = np.empty(n * 3, np.float32); m.vertices.foreach_get('co', P); N = np.empty(n * 3, np.float32); m.vertices.foreach_get('normal', N); return toG(P.reshape(-1, 3)), toG(N.reshape(-1, 3))
def detail(o, kind):
    """moves the points of the detailed shape and colours them; the 4th number says where embers glow"""
    P, N = arr(o); n = len(P)
    if kind == 'skin':
        fine = np.clip((P[:, 2] - 2.1) / .4, 0, 1) * np.clip((P[:, 1] - 3.2) / .2, 0, 1); belly = step(.15, .75, -N[:, 1] + np.clip(N[:, 2], 0, 1) * .8 * step(3.6, 2.6, P[:, 1])) * step(.42, .16, np.abs(P[:, 0])) * step(-3.8, -2.2, P[:, 2]); W = np.stack([fbm(P, 11 + i, 3., 3) for i in range(3)], 1) * .05
        o1, c1 = cells(P + W, 5, (13., 11., 13.)); o2, c2 = cells(P + W, 6, (30., 28., 30.)); big, cb = cells(P + W * 2, 7, (5.5, 5., 5.5)); d1, d2 = step(0, .34, c1), step(0, .34, c2); row = (P[:, 1] * .9 + P[:, 2] * .7) * 7.5; pl = np.abs(row - np.round(row)) * 2; plate = step(1., .72, pl)
        sc1 = d1 * (1 - fine) + d2 * fine; hgt = ((sc1 - 1) * (.020 - .012 * fine) + (o1 - .5) * .012 * (1 - fine) + (step(0, .2, cb) - 1) * .012 * (1 - fine)) * (1 - belly) + ((plate - 1) * .030) * belly + fbm(P, 9, 9., 4) * .010
        crack = (1 - sc1) * (1 - belly) + (1 - plate) * belly; heat = step(.0, .5, fbm(P, 21, 1.1, 3) + .16) * step(.42, .95, crack) * (step(1.0, 2.0, P[:, 2]) * step(3.9, 3.1, P[:, 1]) * .9 + .25 * step(-2, .4, P[:, 2])) * (.45 + belly)
        C = mixc(lin('#2a1d1c'), lin('#5a2c1e'), .45 + fbm(P, 31, 1.7, 4) * 1.5); C = mixc(C, lin('#14100f'), step(.1, .9, N[:, 1]) * .75); C = mixc(C, lin('#8d5b3a'), belly * .7); C = mixc(C, lin('#9c4a22'), (o1 > .86) * .5 * (1 - belly)); C = C * (.42 + .75 * (1 - crack))[:, None] * (1 + fbm(P, 33, 22., 3) * .5)[:, None]
    elif kind == 'web':
        v = fbm(P, 41, (3.4, 3.4, 3.4), 5); vein = step(.10, .0, np.abs(fbm(P, 43, 2.0, 4))); vein2 = step(.07, .0, np.abs(fbm(P, 47, 5.5, 3))); hgt = vein * .012 + vein2 * .005 + v * .008; C = mixc(lin('#4a1a12'), lin('#7c3318'), .5 + v * 1.4); C = mixc(C, lin('#200d0c'), vein * .75 + vein2 * .35); heat = np.zeros(n)
    else:
        a = fbm(P, 51, (16, 5, 16), 5); ring = np.sin((P[:, 2] + P[:, 1]) * 95 + a * 9); hgt = a * .006 + ring * .0012; C = mixc(lin('#1b1614'), lin('#6e5c47'), .5 + a * 1.6 + ring * .1) if kind == 'horn' else mixc(lin('#8f7c5c'), lin('#d9c9a4'), .5 + a); heat = np.zeros(n)
    P2 = P + N * hgt[:, None] * (1 if kind != 'tooth' else .3); o.data.vertices.foreach_set('co', toB(P2).astype(np.float32).ravel()); o.data.update()
    o.data.color_attributes.new('c', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.concatenate([np.clip(C, .003, 1), heat[:, None]], 1).astype(np.float32).ravel())
high, low = [], []
for o, kind, bones, tris in PART:
    only(o); bpy.ops.object.shade_smooth(); l = o.copy(); l.data = o.data.copy(); sc.collection.objects.link(l); l['kind'] = kind; l['bones'] = ','.join(bones); n = sum(len(f.vertices) - 2 for f in l.data.polygons)
    if tris and n > tris: only(l); m = l.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
    m = o.modifiers.new('u', 'SUBSURF'); m.levels = (1 if kind == 'skin' else 2) - (1 if QUICK and kind != 'skin' else 0); only(o); bpy.ops.object.modifier_apply(modifier='u'); detail(o, kind); high.append(o); low.append(l)
print('skin', sum(len(o.data.vertices) for o in high), round(time.time() - t0), flush=True)
# ---------- weights: every point follows the bones it is nearest to ----------
KID = {}; [KID.setdefault(b[1], []).append(b[0]) for b in B]
def dist(P, k):
    ends = [TIP[k]] if k in TIP else [AT[c] for c in KID.get(k, []) if not (k == 'chest' and c != 'n1') and not (k == 'hips' and c not in ('spine', 't1')) and c != 'jaw'] or [AT[k] + A(0, .01, 0)]; d = np.full(len(P), 9.)
    for e in ends: v = e - AT[k]; t = np.clip(((P - AT[k]) @ v) / (v @ v), 0, 1); d = np.minimum(d, np.linalg.norm(P - AT[k] - t[:, None] * v, axis=1))
    return d
data = []
for l in low:
    P, N = arr(l); names = l['bones'].split(','); D = np.stack([dist(P, k) for k in names], 1)
    if 'la1' in names:
        for i, k in enumerate(names):
            if k in limbs: D[:, i] += np.where(P[:, 0] * (1 if k[0] == 'l' else -1) < .22, 2, 0) + (.10 if k[1:] in ('a1', 'h1') else 0)
    W = 1 / (D + .02) ** (5 if l['kind'] != 'web' else 3.2); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1)[:, None]; b4 = np.array([ID[k] for k in names], np.uint8)[o]
    if b4.shape[1] < 4: b4 = np.pad(b4, ((0, 0), (0, 4 - b4.shape[1]))); w = np.pad(w, ((0, 0), (0, 4 - w.shape[1])))
    l.data.attributes.new('bi', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', b4.astype(np.float32).ravel()); l.data.attributes.new('bw', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', w.astype(np.float32).ravel())
only(*low); bpy.ops.object.join(); lo = bpy.context.object; only(*high); bpy.ops.object.join(); hi = bpy.context.object
only(lo); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.002, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); print('places', round(time.time() - t0), flush=True)
# ---------- the pictures ----------
bpy.ops.preferences.addon_enable(module='cycles'); sc.render.engine = 'CYCLES'; sc.cycles.use_denoising = False; k = sc.render.bake; k.use_selected_to_active = True; k.margin = 6; k.cage_extrusion = .05; k.max_ray_distance = .12
hm = bpy.data.materials.new('h'); hm.use_nodes = True; t = hm.node_tree; t.nodes.clear(); a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'c'; e = t.nodes.new('ShaderNodeEmission'); u = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(a.outputs['Color'], e.inputs['Color']); t.links.new(e.outputs[0], u.inputs['Surface'])
lm = bpy.data.materials.new('l'); lm.use_nodes = True; nd = lm.node_tree.nodes.new('ShaderNodeTexImage'); lm.node_tree.nodes.active = nd; hi.data.materials.clear(); hi.data.materials.append(hm); lo.data.materials.clear(); lo.data.materials.append(lm); sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = .35
def bake(kind, n):
    im = bpy.data.images.new('b', SIZE, SIZE, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; nd.image = im; sc.cycles.samples = n; only(hi, lo); bpy.ops.object.bake(type=kind); p = np.empty(SIZE * SIZE * 4, np.float32); im.pixels.foreach_get(p); return p.reshape(SIZE, SIZE, 4)[::-1, :, :3]
col = bake('EMIT', 2); print('colour', round(time.time() - t0), flush=True); t.links.new(a.outputs['Alpha'], e.inputs['Color']); heat = bake('EMIT', 2)[..., :1]; nor = bake('NORMAL', 2); print('faces', round(time.time() - t0), flush=True); ao = bake('AO', 6 if QUICK else 12)[..., :1]
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055); im = np.concatenate([srgb(np.clip(col * (.25 + .75 * ao), 0, 1)), np.clip(1 - heat, 0, 1)], 2)
os.makedirs(DST, exist_ok=True); Image.fromarray((im * 255).round().astype(np.uint8), 'RGBA').save(os.path.join(DST, 'dragon.webp'), quality=84, method=4, exact=True); Image.fromarray((np.clip(nor, 0, 1) * 255).round().astype(np.uint8)).save(os.path.join(DST, 'dragon-n.webp'), quality=86, method=4)
# ---------- the file ----------
m = lo.data; m.calc_loop_triangles(); n = len(m.loops); vi = np.empty(n, np.int32); m.loops.foreach_get('vertex_index', vi); U = np.empty(n * 2, np.float32); m.uv_layers[0].uv.foreach_get('vector', U); U = np.round(np.clip(U.reshape(-1, 2), 0, 1) * 65535).astype(np.uint16); I = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('loops', I)
P, N = arr(lo); g = lambda k: (lambda q: (m.attributes[k].data.foreach_get('color', q), q.reshape(-1, 4))[1])(np.empty(len(P) * 4, np.float32)); bi, bw = g('bi').astype(np.uint8), np.round(g('bw') * 255).astype(np.uint8)
_, first, back = np.unique(np.stack([vi, U[:, 0], U[:, 1]], 1), axis=0, return_index=True, return_inverse=True); v = vi[first]; I = back.reshape(-1)[I]; print('points', len(v), 'triangles', len(I) // 3); assert len(v) < 65536
h = json.dumps({'bones': [[b[0], b[1]] + [round(float(q), 3) for q in b[2:]] for b in B], 'v': len(v), 'i': len(I)}).encode(); h += b' ' * (-len(h) % 4)
open(os.path.join(DST, 'dragon.bin'), 'wb').write(struct.pack('<I', len(h)) + h + P[v].astype('<f4').tobytes() + np.concatenate([np.round(N[v] * 127), np.zeros((len(v), 1))], 1).astype(np.int8).tobytes() + U[first].astype('<u2').tobytes() + bi[v].tobytes() + bw[v].tobytes() + I.astype('<u2').tobytes()); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'dragon.blend')); print('done', round(time.time() - t0))
