"""Makes the anime hairstyles light enough for a phone: one mesh per style, relative to the head bone, no picture (the game paints the hair).
Source: the CC0 sample hair of VRoid Project (see assets/anime/LICENSE.txt).
Usage: python3 hair.py <hairstyles folder> <out folder> style=Name:head bone height:triangles ...   needs bpy"""
import sys, os, json, struct, numpy as np, bpy
SRC, OUT = sys.argv[1:3]
CT = {5123: '<u2', 5125: '<u4', 5126: '<f4', 5121: 'u1'}
def read(p):
    b = open(p, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20+n]); d = b[28+n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
        return np.frombuffer(d, CT[a['componentType']], a['count']*k, v.get('byteOffset', 0)+a.get('byteOffset', 0)).reshape(-1, k)
    q = j['meshes'][0]['primitives']; P = acc(q[0]['attributes']['POSITION']).copy()
    # the painted cap is already part of the head; small pieces are pins, ribbons and ears
    F = np.concatenate([acc(x['indices']).reshape(-1, 3).astype(int) for x in q if j['accessors'][x['indices']]['count']//3 > (1337 if 'Victoria' in p or 'Vita' in p else 420)])
    return P, F
def loose(P, F):
    "groups of faces that hang together"
    _, k = np.unique(np.round(P/.0002).astype(int), axis=0, return_inverse=True); k = k.ravel(); g = np.arange(k.max()+1); E = k[F]
    while True:
        lo = g[E].min(1); h = g.copy(); np.minimum.at(h, E.ravel(), np.repeat(lo, 3)); h = h[h]
        if (h == g).all(): return g[E[:, 0]]
        g = h
for a in sys.argv[3:]:
    name, r = a.split('='); src, hy, want = r.split(':')[:3]; P, F = read(f'{SRC}/{src}/hairstyle.glb'); P = P-[0, float(hy), 0]
    if 'Female' in src:                                                     # cat ears off
        g = loose(P, F); F = np.concatenate([F[g == c] for c in np.unique(g) if not (P[F[g == c]].reshape(-1, 3)[:, 1].min() > .13 and abs(P[F[g == c]][..., 0].mean()) > .045 and P[F[g == c]][..., 1].max() > .2)])
    bpy.ops.wm.read_factory_settings(use_empty=True); m = bpy.data.meshes.new('h'); m.from_pydata(P.tolist(), [], F.tolist()); o = bpy.data.objects.new('h', m); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    w = o.modifiers.new('w', 'WELD'); w.merge_threshold = .0004
    x = o.modifiers.new('d', 'DECIMATE'); x.ratio = min(1, int(want)/len(F)); g = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(g).to_mesh(); e.calc_loop_triangles()
    e.shade_smooth() if hasattr(e, 'shade_smooth') else None
    V = np.array([v.co[:] for v in e.vertices]); N = np.array([v.normal[:] for v in e.vertices]); T = np.array([t.vertices[:] for t in e.loop_triangles]); u, inv = np.unique(T, return_inverse=True); V, N, T = V[u], N[u], inv.reshape(-1, 3)
    H = json.dumps({'n': len(V), 't': len(T), 'q': .0001, 'lo': V.min(0).round(4).tolist(), 'hi': V.max(0).round(4).tolist()}).encode(); H += b' '*(-len(H) % 4)
    b = struct.pack('<I', len(H))+H+np.round(V/.0001).clip(-32767, 32767).astype('<i2').tobytes()+(np.c_[N, np.zeros(len(N))]*127).round().astype('i1').tobytes(); b += b'\0'*(-len(b) % 4)+T.astype('<u2').tobytes()
    os.makedirs(OUT, exist_ok=True); open(f'{OUT}/h_{name}.bin', 'wb').write(b); print(name, H.decode(), len(b))
