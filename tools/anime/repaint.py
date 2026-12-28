"""Turns the realistic people into painted ones: clothes get flat, clear colours, folds stay soft, and what the anime heads replace is thrown away
(old faces, old hair, old skin pictures), so the files get smaller.
Usage: python3 -I repaint.py <in folder> <out folder> [names ...]     needs numpy, Pillow, opencv-python-headless"""
import sys, os, io, json, struct, glob, numpy as np, cv2
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
SRC, OUT = sys.argv[1:3]; ONLY = sys.argv[3:]
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def paint(im, cloth=True):
    "photo of cloth -> flat paint: stains and grime out, edges and patterns stay sharp, brighter and clearer colours"
    a = np.asarray(im.convert('RGB')); b = cv2.pyrMeanShiftFiltering(cv2.cvtColor(a, cv2.COLOR_RGB2BGR), 5, 20, maxLevel=1); b = cv2.medianBlur(b, 5)
    s = a.shape[0]/2048; L = cv2.cvtColor(b, cv2.COLOR_BGR2LAB).astype('f4'); l = L[..., 0]; ch = np.hypot(L[..., 1]-128, L[..., 2]-128)
    # what colour is it meant to be? In the dark the colour gets weak, so it is measured against the lightness
    g = np.clip(60/np.maximum(l, 26), .7, 1.9)[..., None]; Q = np.dstack([l*.22, (L[..., 1:]-128)*g])
    f = Q[::4, ::4].reshape(-1, 3); f = f[l[::4, ::4].ravel() > 14]; r = np.random.default_rng(1); cv2.setRNGSeed(3); K = 11
    _, _, C = cv2.kmeans(f[r.integers(0, len(f), 24000)], K, None, (3, 30, .2), 2, cv2.KMEANS_PP_CENTERS)
    D = np.stack([((Q-c)**2).sum(-1) for c in C], -1); W = np.exp(-(D-D.min(-1, keepdims=True))/40); W /= W.sum(-1, keepdims=True); lab = D.argmin(-1)[::4, ::4]; sl, sa = l[::4, ::4], L[::4, ::4, 1:]
    cl = []
    for k in range(K):
        m = lab == k; hi = np.percentile(sl[m], 62) if m.any() else 0; n = m & (sl > np.percentile(sl[m], 45)) if m.any() else m; cl.append([hi, *(np.median(sa[n], 0) if n.any() else (128, 128))])
    t = W@np.array(cl, 'f4'); lo = cv2.resize(l, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); wide = cv2.resize(cv2.GaussianBlur(lo, (0, 0), max(1.2, 3*s)), (l.shape[1], l.shape[0]))
    l2 = t[..., 0]+np.clip(l-wide, -40, 40)*.6+np.clip(wide-t[..., 0], -60, 40)*.07; x = np.clip(l2/255, 0, 1)
    l2 = 255*np.clip(x**.64*1.03, 0, .97); ab = (t[..., 1:]-128)*1.5+128; l2 = np.where(l < 14, l, l2)
    return Image.fromarray(cv2.cvtColor(np.dstack([l2, ab]).clip(0, 255).astype('u1'), cv2.COLOR_LAB2RGB))
def webp(im, q):
    f = io.BytesIO(); im.save(f, 'WEBP', quality=q, method=6); return f.getvalue()
def one(p):
    raw = open(p, 'rb').read(); n = struct.unpack_from('<I', raw, 12)[0]; j = json.loads(raw[20:20+n]); d = raw[28+n:]; name = os.path.basename(p)
    bv = lambda i: d[j['bufferViews'][i].get('byteOffset', 0):][:j['bufferViews'][i]['byteLength']]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); k = NC[a['type']]; st = v.get('byteStride') or t.itemsize*k; o = v.get('byteOffset', 0)+a.get('byteOffset', 0)
        return np.ndarray((a['count'], k), t, d, o, (st, t.itemsize)).copy()
    mats = [m.get('name') for m in j['materials']]; person = not name.startswith(('w_', 'moves', 'skeleton')); hs = name.startswith('w_hs_')
    if hs: return None
    A, B, blob = [], [], bytearray()
    def view(b, **k):
        while len(blob) % 4: blob.append(0)
        B.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(b), **k)); blob.extend(b); return len(B)-1
    def put(i, arr=None, tgt=None):
        a = dict(j['accessors'][i]); x = acc(i) if arr is None else arr; t, k = x.dtype, x.shape[1]; row = t.itemsize*k; pad = (-row) % 4 if tgt == 34962 else 0
        b = np.c_[x.view('u1').reshape(len(x), row), np.zeros((len(x), pad), 'u1')].tobytes() if pad else x.tobytes()
        kw = {} if tgt is None else {'target': tgt}
        if pad: kw['byteStride'] = row+pad
        a['bufferView'] = view(b, **kw); a.pop('byteOffset', 0); a['count'] = len(x)
        if 'min' in a: a['min'], a['max'] = x.min(0).tolist(), x.max(0).tolist()
        A.append(a); return len(A)-1
    gone = set(); skin = j['skins'][0]['joints'] if j.get('skins') else []; nm = [j['nodes'][i]['name'] for i in skin]; par = {c: i for i, q in enumerate(j['nodes']) for c in q.get('children', [])}
    def under(re):
        o = []
        for i in skin:
            q = i
            while q is not None and j['nodes'][q].get('name') not in re: q = par.get(q)
            o.append(q is not None)
        return np.array(o)
    for mi, m in enumerate(j['meshes']):
        for pr in list(m['primitives']):
            k = mats[pr['material']]; I = acc(pr['indices']).reshape(-1, 3); at = pr['attributes']; lim = None
            if person and k == 'Hair': gone.add(mi); continue
            if person and k == 'Skin': lim = (['Bip01 Head', 'Bip01 Neck'], .5); pr.pop('targets', 0); m.pop('extras', 0); m.pop('weights', 0)
            if person and k == 'Fur': lim = (['Bip01 Head'], .6)
            if lim:
                w = acc(at['WEIGHTS_0']).astype('f4'); w /= w.sum(1, keepdims=True); f = (w*under(lim[0])[acc(at['JOINTS_0'])]).sum(1); I = I[f[I].mean(1) < lim[1]]
                if not len(I): gone.add(mi); continue
            u, inv = np.unique(I, return_inverse=True); I = inv.reshape(-1, 1).astype(acc(pr['indices']).dtype)
            pr['attributes'] = {a: put(i, acc(i)[u], 34962) for a, i in at.items() if not a.startswith('COLOR') or k == 'Glow'}
            pr['indices'] = put(pr['indices'], I, 34963)
            if 'targets' in pr: pr['targets'] = [{a: put(i, acc(i)[u], 34962) for a, i in t.items()} for t in pr['targets']]
    for q in j['nodes']:
        if q.get('mesh') in gone: q.pop('mesh'); q.pop('skin', 0)
    keep = [i for i in range(len(j['meshes'])) if i not in gone]; mp = {a: b for b, a in enumerate(keep)}; j['meshes'] = [j['meshes'][i] for i in keep]
    for q in j['nodes']:
        if 'mesh' in q: q['mesh'] = mp[q['mesh']]
    for s in j.get('skins', []): s['inverseBindMatrices'] = put(s['inverseBindMatrices'])
    for a in j.get('animations', []):
        for s in a['samplers']: s['input'] = put(s['input']); s['output'] = put(s['output'])
    # pictures: only those that are still used
    used = {pr['material'] for m in j['meshes'] for pr in m['primitives']}; big = 0
    for i, m in enumerate(j['materials']):
        if i not in used: m.pop('normalTexture', 0); m['pbrMetallicRoughness'] = {}
        if m['name'] in ('Skin', 'Body') and person: m.pop('normalTexture', 0); m.get('pbrMetallicRoughness', {}).pop('baseColorTexture', 0) if m['name'] == 'Skin' else 0
    IM, TX, tm = [], [], {}
    def tex(ref, kind, mat):
        t = ref['index']
        if t not in tm:
            x = j['textures'][t]; si = x.get('source', x.get('extensions', {}).get('EXT_texture_webp', {}).get('source')); g = j['images'][si]; im = Image.open(io.BytesIO(bv(g['bufferView'])))
            if kind == 'col' and mat in ('Gear', 'Cloth', 'Satin'): b = webp(paint(im), 82)
            elif kind == 'col' and mat == 'Bones':  # clean ivory, blue in the hollows
                a = np.asarray(paint(im)).astype('f4')/255; l = np.clip(a.mean(-1, keepdims=True)*1.25, 0, 1); b = webp(Image.fromarray((255*(np.array([.36, .38, .58])*(1-l)+np.array([1., .965, .87])*l)).astype('u1')), 84)
            elif kind == 'nor': im = im.convert('RGB'); im = im.resize((max(256, im.width//2),)*2, Image.LANCZOS) if im.width > 256 else im; b = webp(im, 78)
            elif kind == 'orm': im = im.convert('RGB'); im = im.resize((max(256, im.width//2),)*2, Image.LANCZOS) if im.width > 256 else im; b = webp(im, 80)
            else: b = bv(g['bufferView'])
            IM.append({'bufferView': view(b), 'mimeType': 'image/webp', 'name': g.get('name', '')}); y = json.loads(json.dumps(x)); 
            if 'source' in y: y['source'] = len(IM)-1
            if 'extensions' in y: y['extensions']['EXT_texture_webp']['source'] = len(IM)-1
            TX.append(y); tm[t] = len(TX)-1
        ref['index'] = tm[t]
    for m in j['materials']:
        pb = m.get('pbrMetallicRoughness', {})
        if 'baseColorTexture' in pb: tex(pb['baseColorTexture'], 'col', m['name'])
        if 'normalTexture' in m: tex(m['normalTexture'], 'nor', m['name'])
        if 'metallicRoughnessTexture' in pb: tex(pb['metallicRoughnessTexture'], 'orm', m['name'])
        if 'emissiveTexture' in m: tex(m['emissiveTexture'], 'emi', m['name'])
    while len(blob) % 4: blob.append(0)
    j['accessors'], j['bufferViews'], j['images'], j['textures'] = A, B, IM, TX; j['buffers'] = [{'byteLength': len(blob)}]
    for k in ('images', 'textures'):
        if not j[k]: j.pop(k)
    J = json.dumps(j, separators=(',', ':')).encode(); J += b' '*(-len(J) % 4); o = struct.pack('<III', 0x46546C67, 2, 28+len(J)+len(blob))+struct.pack('<II', len(J), 0x4E4F534A)+J+struct.pack('<II', len(blob), 0x004E4942)+blob
    open(f'{OUT}/{name}', 'wb').write(o); return name, len(raw), len(o)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); L = [f'{SRC}/{n}.glb' for n in ONLY] or sorted(glob.glob(SRC+'/*.glb')); cv2.setNumThreads(1); a = b = 0
    L = [p for p in L if '/moves_' not in p]
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(one, L):
            if r: a += r[1]; b += r[2]; (len(L) < 20) and print(*r)
    print('before', a, 'after', b)
