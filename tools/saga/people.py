"""New game: turns a CC0 VRoid sample (PMX) into one small GLB with bones, faces and one picture.
Usage: python3 -I people.py <Model.pmx> <out.glb> [atlas size] [drop=Material,Material] [outfit=girl]
Source and licence of the models: see saga/CREDITS.txt. The PMX rest pose has no bone rotations, so every bone rests at identity."""
import sys, os, json, struct, io, numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'anime'))
import pmx
SRC, OUT = sys.argv[1:3]
SIZE = int(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3].isdigit() else 2048
DROP = next((a[5:].split(',') for a in sys.argv if a.startswith('drop=')), [])
K = .08
FACES = {'blink': [('Fcl_EYE_Close', 1)], 'joy': [('Fcl_MTH_Fun', .9), ('Fcl_BRW_Joy', .5), ('Fcl_EYE_Joy', .2)], 'sad': [('Fcl_BRW_Sorrow', 1), ('Fcl_MTH_Sorrow', .6), ('Fcl_EYE_Sorrow', .7)],
         'angry': [('Fcl_BRW_Angry', 1), ('Fcl_EYE_Angry', .8), ('Fcl_MTH_Angry', .4)], 'wow': [('Fcl_BRW_Surprised', 1), ('Fcl_EYE_Surprised', .7), ('Fcl_MTH_Surprised', .5)], 'open': [('Fcl_MTH_A', 1)]}
SOFT = ('EyeHighlight', 'EyeExtra', 'FaceEyeline', 'FaceEyelash', 'FaceBrow', 'EyeIris')   # drawn after the face, with soft edges

d = pmx.load(SRC); root = os.path.dirname(SRC); EXTRA = {}
WEAR = next((a[7:] for a in sys.argv if a.startswith('outfit=')), None)
if WEAR:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import heroes; EXTRA = heroes.DRESS[WEAR](d, lambda t: Image.open(os.path.join(root, t)).convert('RGBA'))
flip = np.array([1, 1, -1], 'f4'); P = d['P']*flip*K; N = d['N']*flip
mats = [m for m in d['M'] if m['t'] and not any(x in m['t'] for x in DROP)]
# one picture: big cells for body and clothes, small ones for the face parts, in shelves
pics = {}
for m in mats:
    t = os.path.basename(m['t'])
    if t not in pics:
        im = EXTRA.get(t) or Image.open(os.path.join(root, t)).convert('RGBA'); big = any(x in t for x in ('Body', 'Tops', 'Onepiece', '_Face_00', 'Bottoms')); s = SIZE//2 if big and 'Bottoms' not in t else SIZE//4
        f = min(1, s/max(im.size)); pics[t] = im.resize((max(8, int(im.width*f)), max(8, int(im.height*f))), Image.LANCZOS)
while True:
    x = y = h = 0; at = {}; ok = True
    for t, im in sorted(pics.items(), key=lambda a: -a[1].height):
        if x+im.width > SIZE: x, y, h = 0, y+h, 0
        if y+im.height > SIZE: ok = False; break
        at[t] = (x, y); x += im.width; h = max(h, im.height)
    if ok: break
    pics = {t: im.resize((max(8, im.width*7//8), max(8, im.height*7//8)), Image.LANCZOS) for t, im in pics.items()}
sheet = Image.new('RGBA', (SIZE, SIZE))
for t, im in pics.items(): sheet.paste(im, at[t])

V, UV, src, prim = [], [], [], {0: [], 1: []}; n = 0
for m in mats:
    t = os.path.basename(m['t']); f = d['F'][m['f'][0]:m['f'][1]]; ids = np.unique(f); back = np.zeros(len(P), int); back[ids] = np.arange(len(ids))+n
    im = pics[t]; ox, oy = at[t]; uv = np.mod(d['UV'][ids], 1.00001)
    UV.append(np.stack([(ox+.5+uv[:, 0]*(im.width-1))/SIZE, (oy+.5+uv[:, 1]*(im.height-1))/SIZE], 1)); src.append(ids); n += len(ids)
    prim[1 if any(k in t for k in SOFT) else 0].append(back[f])
src = np.concatenate(src); UV = np.concatenate(UV).astype('f4'); p, nn = P[src], N[src]; nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-6)
for k in prim:
    f = np.concatenate(prim[k]) if prim[k] else np.zeros((0, 3), int); g = np.cross(p[f[:, 1]]-p[f[:, 0]], p[f[:, 2]]-p[f[:, 0]])
    prim[k] = f if (g*nn[f].sum(1)).sum(1).mean() > 0 else f[:, ::-1]
J, W = d['J'][src].copy(), d['W'][src].copy(); J[J < 0] = 0; W /= np.maximum(W.sum(1, keepdims=True), 1e-6)

buf, views, acc = bytearray(), [], []
def add(a, typ, comp, target=None, mm=False):
    while len(buf) % 4: buf.append(0)
    b = a.tobytes(); views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(b), **({'target': target} if target else {})}); buf.extend(b)
    acc.append({'bufferView': len(views)-1, 'componentType': comp, 'count': len(a), 'type': typ, **({'min': a.min(0).tolist(), 'max': a.max(0).tolist()} if mm else {})}); return len(acc)-1
A = {'POSITION': add(p.astype('f4'), 'VEC3', 5126, 34962, True), 'NORMAL': add(nn.astype('f4'), 'VEC3', 5126, 34962), 'TEXCOORD_0': add(UV, 'VEC2', 5126, 34962),
     'JOINTS_0': add(J.astype('u2'), 'VEC4', 5123, 34962), 'WEIGHTS_0': add(W.astype('f4'), 'VEC4', 5126, 34962)}
S = {k.split('|')[-1].replace('Face.M_F00_000_00_', '').replace('Face.M_M00_000_00_', ''): v for k, v in d['S'].items()}; S.update({k.split('|')[0]: v for k, v in d['S'].items()})
T, names = [], []
for k, parts in FACES.items():
    D = np.zeros((len(P), 3), 'f4'); hit = 0
    for q, a in parts:
        r = next((S[s] for s in S if s.endswith(q)), None)
        if r is None: continue
        D[r[0]] += r[1]*flip*K*a; hit = 1
    if hit: T.append({'POSITION': add(D[src], 'VEC3', 5126, None, True)}); names.append(k)
B = d['B']; nodes = []; pos = np.array([b['p'] for b in B], 'f4')*flip*K
for i, b in enumerate(B):
    q = pos[i]-(pos[b['pa']] if b['pa'] >= 0 else 0); nodes.append({'name': b['e'] or b['n'], 'translation': q.astype(float).round(6).tolist()})
for i, b in enumerate(B):
    if b['pa'] >= 0: nodes[b['pa']].setdefault('children', []).append(i)
inv = np.tile(np.eye(4, dtype='f4'), (len(B), 1, 1)); inv[:, 3, :3] = -pos
prims = [{'attributes': A, 'indices': add(prim[k].reshape(-1).astype('u4'), 'SCALAR', 5125, 34963), 'material': k, **({'targets': T} if T else {})} for k in (0, 1) if len(prim[k])]
nodes.append({'name': 'person', 'mesh': 0, 'skin': 0})
o = io.BytesIO(); sheet.save(o, 'WEBP', quality=88, method=4); 
while len(buf) % 4: buf.append(0)
views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(o.getvalue())}); buf.extend(o.getvalue())
tex = {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 1}
G = {'asset': {'version': '2.0', 'generator': 'the atlas, tools/saga/people.py'}, 'scene': 0, 'scenes': [{'nodes': [0, len(B)]}], 'nodes': nodes, 'skins': [{'joints': list(range(len(B))), 'inverseBindMatrices': add(inv.reshape(-1, 16), 'MAT4', 5126)}],
     'meshes': [{'primitives': prims, 'weights': [0]*len(T), 'extras': {'targetNames': names}}], 'materials': [{'name': 'solid', 'alphaMode': 'MASK', 'alphaCutoff': .5, 'doubleSided': True, 'pbrMetallicRoughness': tex}, {'name': 'soft', 'alphaMode': 'BLEND', 'doubleSided': True, 'pbrMetallicRoughness': tex}],
     'textures': [{'source': 0, 'extensions': {'EXT_texture_webp': {'source': 0}}}], 'images': [{'mimeType': 'image/webp', 'bufferView': len(views)-1 if False else None}], 'extensionsUsed': ['EXT_texture_webp'], 'bufferViews': views, 'accessors': acc}
G['images'][0]['bufferView'] = next(i for i, v in enumerate(views) if v['byteLength'] == len(o.getvalue()))
while len(buf) % 4: buf.append(0)
G['buffers'] = [{'byteLength': len(buf)}]; js = json.dumps(G, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28+len(js)+len(buf))+struct.pack('<II', len(js), 0x4E4F534A)+js+struct.pack('<II', len(buf), 0x004E4942)+bytes(buf))
print(os.path.basename(OUT), len(p), 'points', len(B), 'bones', names, os.path.getsize(OUT)//1024, 'KB', {t: im.size for t, im in pics.items()})
