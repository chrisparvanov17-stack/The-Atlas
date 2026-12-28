"""New game: one person from two. The first model gives the clothes, the second the head and hair; things worn on the head of the first are cut off.
Usage: python3 join.py <clothes.glb> <head.glb> <out.glb> [drop=height]   (drop: loose clothing above this height that hangs on the head bone goes away)"""
import sys, json, struct, numpy as np
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def read(f): b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20+n]), b[28+n:]
def raw(J, D, v, off, count, ct, k):
    v = J['bufferViews'][v]; t = np.dtype(CT[ct]); return np.ndarray((count, k), t, D, v.get('byteOffset', 0)+off, (v.get('byteStride') or t.itemsize*k, t.itemsize)).copy()
def get(J, D, i):                                # face expressions are sparse: only the points that move are stored
    a = J['accessors'][i]; k = NC[a['type']]; x = raw(J, D, a['bufferView'], a.get('byteOffset', 0), a['count'], a['componentType'], k) if 'bufferView' in a else np.zeros((a['count'], k), CT[a['componentType']])
    if 'sparse' in a: s = a['sparse']; n = s['count']; x[raw(J, D, s['indices']['bufferView'], s['indices'].get('byteOffset', 0), n, s['indices']['componentType'], 1)[:, 0]] = raw(J, D, s['values']['bufferView'], s['values'].get('byteOffset', 0), n, a['componentType'], k)
    return x
clothes, head, dst = sys.argv[1:4]; A, a = read(clothes); B, b = read(head); out = bytearray(); V = []; C = []; I = []; M = []; mats = []
def view(d):
    out.extend(b'\0'*(-len(out) % 4)); V.append(dict(buffer=0, byteOffset=len(out), byteLength=len(d))); out.extend(d); return len(V)-1
def put(x, src, **k): C.append({**{q: src[q] for q in ('componentType', 'type', 'normalized') if q in src}, 'bufferView': view(x.tobytes()), 'count': len(x), **k}); return len(C)-1
names = lambda J: [J['nodes'][i]['name'] for i in J['skins'][0]['joints']]; ja, jb = names(A), names(B); par = {c: n['name'] for n in B['nodes'] for c in n.get('children', [])}; par = {B['nodes'][c]['name']: p for c, p in par.items()}
def to(n):
    while n not in ja: n = par[n]
    return ja.index(n)
remap = np.array([to(n) for n in jb])
def material(J, D, i, seen={}):
    k = (id(J), i)
    if k in seen: return seen[k]
    m = json.loads(json.dumps(J['materials'][i]))
    def tex(t):
        q = J['textures'][t['index']]; im = q.get('source', q.get('extensions', {}).get('EXT_texture_webp', {}).get('source')); g = J['images'][im]; v = J['bufferViews'][g['bufferView']]; d = D[v.get('byteOffset', 0):v.get('byteOffset', 0)+v['byteLength']]
        n = next((x for x, y in enumerate(I) if y['_k'] == (id(J), im)), None)
        if n is None: I.append(dict(bufferView=view(d), mimeType=g['mimeType'], name=g['name'], _k=(id(J), im))); n = len(I)-1
        t['index'] = n
    p = m.get('pbrMetallicRoughness', {}); p.pop('metallicRoughnessTexture', None); m.pop('occlusionTexture', None)
    for t in (p.get('baseColorTexture'), m.get('normalTexture'), m.get('emissiveTexture')):
        if t: tex(t)
    mats.append(m); seen[k] = len(mats)-1; return seen[k]
nodes = []
def take(J, D, want, cut):
    for n in J['nodes']:
        if 'mesh' not in n or n['name'] not in want: continue
        m = J['meshes'][n['mesh']]; p = m['primitives'][0]; acc = J['accessors']; at = {}; x = {k: get(J, D, i) for k, i in p['attributes'].items() if k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')}; idx = get(J, D, p['indices']).reshape(-1, 3)
        if J is B: x['JOINTS_0'] = remap[x['JOINTS_0']].astype(x['JOINTS_0'].dtype)
        if cut:
            h = ja.index('Bip01 Head'); w = (x['WEIGHTS_0'].astype(float)*(x['JOINTS_0'] == h)).sum(1)/np.maximum(x['WEIGHTS_0'].astype(float).sum(1), 1e-6); worn = (w > .6)&(x['POSITION'][:, 1] > cut); idx = idx[~worn[idx].any(1)]
        keep = np.unique(idx); new = np.zeros(len(x['POSITION']), int); new[keep] = np.arange(len(keep)); idx = new[idx].reshape(-1, 1).astype(np.uint16 if len(keep) < 65536 else np.uint32)
        for k, v in x.items():
            v = v[keep]; e = dict(min=v.min(0).tolist(), max=v.max(0).tolist()) if k == 'POSITION' else {}; at[k] = put(v, acc[p['attributes'][k]], **e)
        q = dict(attributes=at, indices=put(idx, dict(componentType=5123 if idx.dtype == np.uint16 else 5125, type='SCALAR')), material=material(J, D, p['material']))
        if p.get('targets'): q['targets'] = [{k: put(get(J, D, i)[keep], acc[i], **(dict(min=get(J, D, i)[keep].min(0).tolist(), max=get(J, D, i)[keep].max(0).tolist()) if k == 'POSITION' else {})) for k, i in t.items() if k in ('POSITION', 'NORMAL')} for t in p['targets']]
        M.append({**{k: m[k] for k in ('extras', 'weights') if k in m}, 'name': n['name'], 'primitives': [q]}); nodes.append((n['name'], len(M)-1))
opt = dict(s.split('=') for s in sys.argv[4:]); take(A, a, ('Cloth', 'Gear'), float(opt.get('drop', 1.5))); take(B, b, ('Head', 'Hair'), 0)
ns = [{k: v for k, v in n.items() if k not in ('mesh', 'skin')} for n in A['nodes']]; slot = [i for i, n in enumerate(A['nodes']) if 'mesh' in n]
for i, (n, m) in zip(slot, nodes): ns[i].update(name=n, mesh=m, skin=0)
sk = dict(A['skins'][0]); ib = get(A, a, sk['inverseBindMatrices']); sk['inverseBindMatrices'] = put(ib, A['accessors'][A['skins'][0]['inverseBindMatrices']])
for i in I: i.pop('_k')
J = dict(asset=A['asset'], scene=A.get('scene', 0), scenes=A['scenes'], nodes=ns, meshes=M, skins=[sk], materials=mats, images=I, textures=[dict(source=i) if im['mimeType'] != 'image/webp' else dict(extensions=dict(EXT_texture_webp=dict(source=i))) for i, im in enumerate(I)], accessors=C, bufferViews=V, buffers=[dict(byteLength=len(out)+(-len(out) % 4))], extensionsUsed=sorted(set(A.get('extensionsUsed', []))|{'EXT_texture_webp'}))
out += b'\0'*(-len(out) % 4); t = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); t += b' '*(-len(t) % 4)
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28+len(t)+len(out))+struct.pack('<II', len(t), 0x4E4F534A)+t+struct.pack('<II', len(out), 0x004E4942)+bytes(out)); print(dst, len(out)//1024, 'KB', [n for n, _ in nodes])
