"""Makes the anime heads: face, eyes, brows, mouth and skull in one mesh with one picture and the seven expressions of the game.
Source: the CC0 sample models of VRoid Project (see assets/anime/LICENSE.txt), as PMX files with their pictures.
Usage: python3 -I heads.py <folder with Base_Female, Base_Male, ...> <out folder> [name=Model ...]
Out: <name>.bin (small header, then positions, normals, uv, part, index, morphs) and <name>.webp"""
import sys, os, glob, json, struct, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pmx
SRC, OUT = sys.argv[1:3]
WHO = dict(a.split('=') for a in sys.argv[3:]) or {'f': 'Vita', 'g': 'Victoria_Rubin', 'm': 'Base_Male'}
U = .08                                    # one PMX unit in metres
# where each picture goes in the 1024 x 1024 sheet: x, y, w, h
CELL = {'Face': (0, 0, 512, 512), 'EyeIris': (512, 0, 512, 256), 'EyeHighlight': (512, 256, 512, 256), 'EyeWhite': (0, 512, 256, 256), 'FaceMouth': (256, 512, 256, 256),
        'FaceBrow': (512, 512, 256, 128), 'FaceEyeline': (512, 640, 256, 128), 'FaceEyelash': (768, 512, 256, 128), 'Skull': (768, 640, 128, 128)}
# what a part is: the game colours skin, iris and brows itself
PART = {'Face': 0, 'Skull': 0, 'HairBack': 5, 'FaceMouth': 1, 'EyeWhite': 1, 'FaceBrow': 2, 'FaceEyeline': 3, 'FaceEyelash': 3, 'EyeIris': 4, 'EyeHighlight': 6}
MORPH = {'worry': [('Fcl_BRW_Sorrow', 1), ('Fcl_MTH_Sorrow', .5), ('Fcl_EYE_Sorrow', .6)], 'blinkL': [('Fcl_EYE_Close_L', 1)], 'blinkR': [('Fcl_EYE_Close_R', 1)], 'open': [('Fcl_MTH_A', 1)],
         'angry': [('Fcl_BRW_Angry', 1), ('Fcl_EYE_Angry', .8), ('Fcl_MTH_Angry', .35)], 'grit': [('Fcl_MTH_I', 1)], 'smile': [('Fcl_MTH_Fun', .9), ('Fcl_BRW_Joy', .4), ('Fcl_EYE_Joy', .18)]}
def kind(n):
    for k in PART:
        if '_'+k+'_' in n: return k
for name, model in WHO.items():
    d = f'{SRC}/{model}'; m = pmx.load(glob.glob(d+'/*.pmx')[0]); bone = {b['e']: np.array(b['p']) for b in m['B']}; bi = {b['e']: i for i, b in enumerate(m['B'])}
    head, neck = bone['head'], bone['neck']; sheet = Image.new('RGBA', (1024, 1024)); F, V, UV, PT = [], [], [], []; new = {}; parts = []
    body = np.asarray(Image.open(f"{d}/{next(os.path.basename(a['t']) for a in m['M'] if '_Body_' in (a['t'] or ''))}").convert('RGB')); skin = np.median(body[::16, ::16].reshape(-1, 3), 0); order = ['Skull', 'HairBack', 'Face', 'FaceMouth', 'EyeWhite', 'EyeIris', 'EyeHighlight', 'FaceEyeline', 'FaceEyelash', 'FaceBrow']; tri = {}
    for a in m['M']:
        t = a['t'] or ''; k = kind(t); f = m['F'][a['f'][0]:a['f'][1]]
        if '_Body_' in t:
            k = 'Skull'; w = ((m['J'] == bi['head'])*m['W']).sum(1)+((m['J'] == bi['neck'])*m['W']).sum(1); f = f[(w[f] > .5).all(1)]
        if k is None: continue
        tri[k] = f
        if k == 'HairBack' : continue
        im = Image.open(f'{d}/{os.path.basename(t)}').convert('RGBA'); x, y, w, h = CELL[k]
        if k == 'Skull':
            uv = m['UV'][np.unique(f)]; q = np.asarray(im)[(uv[:, 1]*im.height).astype(int).clip(0, im.height-1), (uv[:, 0]*im.width).astype(int).clip(0, im.width-1)]; c = tuple(int(v) for v in skin)+(255,); im = Image.new('RGBA', (8, 8), c)
        # clear pixels keep the colour of their neighbours, so there is no dark edge
        A = np.asarray(im.resize((w, h), Image.LANCZOS)).copy(); al = A[..., 3:]/255.
        if al.min() < .9:
            c = (A[..., :3]*al).reshape(-1, 3).sum(0)/max(al.sum(), 1); A[..., :3] = np.where(al > .05, A[..., :3], c)
        if k == 'Face': A[..., :3] = np.clip(A[..., :3]*(skin/np.median(A[int(h*.28):int(h*.4), int(w*.4):int(w*.6), :3].reshape(-1, 3), 0)), 0, 255)       # the same skin colour as the neck
        sheet.paste(Image.fromarray(A), (x, y))
    for k in order:
        f = tri.get(k)
        if f is None: continue
        ids = np.unique(f); base = len(V)
        mp = {o: base+i for i, o in enumerate(ids)}; x, y, w, h = CELL.get(k, CELL['Skull'])
        for o in ids:
            u, v = m['UV'][o]
            if k in ('Skull', 'HairBack'): u = v = .5
            V.append(o); UV.append(((x+2+(u % 1.0001)*(w-4))/1024, (y+2+(v % 1.0001)*(h-4))/1024)); PT.append(PART[k])
        F.append(np.vectorize(mp.get)(f))
    V = np.array(V); F = np.concatenate(F)[:, ::-1]                       # PMX is left-handed: mirror z, turn the triangles
    P = (m['P'][V]-head)*U*[1, 1, -1]; N = m['N'][V]*[1, 1, -1]; S = {k.split('|')[-1]: v for k, v in m['S'].items()}
    # the back of the cap sits a little outside the skull
    PT = np.array(PT); P[PT == 5] += N[PT == 5]*.002
    pos = {o: i for i, o in enumerate(V)}; look = {}
    for i, o in enumerate(V): look.setdefault(o, []).append(i)
    M = []
    for k, l in MORPH.items():
        D = np.zeros_like(P)
        for s, w in l:
            if s not in S: print('no morph', s); continue
            for i, dd in zip(*S[s]):
                for j in look.get(int(i), ()): D[j] += np.array(dd)*U*w*[1, 1, -1]
        M.append(D)
    eye = ((bone['leftEye']+bone['rightEye'])/2-head)*U*[1, 1, -1]; iris = P[PT == 4]; chin = P[(PT == 0) & (P[:, 2] > .03)][:, 1].min(); nk = (neck-head)*U*[1, 1, -1]
    H = json.dumps({'skin': '#%02x%02x%02x' % tuple(int(v) for v in skin), 'n': len(P), 't': len(F), 'm': list(MORPH), 'eye': [0, float(iris[:, 1].mean()), float(iris[:, 2].max())], 'chin': float(chin), 'top': float(P[:, 1].max()), 'neck': nk.tolist(), 'q': .0001}).encode(); H += b' '*(-len(H) % 4)
    i16 = lambda a: np.round(np.asarray(a)/.0001).clip(-32767, 32767).astype('<i2').tobytes()
    b = struct.pack('<I', len(H))+H+i16(P)+(np.c_[N, np.zeros(len(N))]*127).round().astype('i1').tobytes()+np.round(np.array(UV)*65535).astype('<u2').tobytes()+PT.astype('u1').tobytes()
    b += b'\0'*(-len(b) % 4)+F.astype('<u2').tobytes(); b += b'\0'*(-len(b) % 4)+b''.join(i16(d) for d in M)
    os.makedirs(OUT, exist_ok=True); open(f'{OUT}/{name}.bin', 'wb').write(b); sheet.save(f'{OUT}/{name}.webp', quality=90, method=6, alpha_quality=95); sheet.save(f'/tmp/v/{name}.png')
    print(name, len(P), len(F), len(b), os.path.getsize(f'{OUT}/{name}.webp'), H.decode())
