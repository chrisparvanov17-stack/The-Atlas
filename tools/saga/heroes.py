"""New game: dresses a base body as one of our heroes: night-blue coat with gold trim, ivory sleeves, brown trousers, laced boots, short cloak with hood, satchel, long braid.
Used by people.py with outfit=girl. All new parts are made here; the picture sheets are recoloured or painted here."""
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
BLUE, GOLD, IVORY, BROWN = (44, 62, 122), (232, 184, 84), (250, 240, 220), (122, 86, 60)

def ramp(im, stops):                                             # brightness of the old picture chooses the new colour
    a = np.asarray(im.convert('RGBA')).astype(float); l = a[..., :3]@np.array([.3, .59, .11])/255; x = [s[0] for s in stops]; o = a.copy()
    for c in range(3): o[..., c] = np.interp(l, x, [s[1][c] for s in stops])
    return Image.fromarray(o.astype('u1'), 'RGBA')

def coat(im):                                                    # greens turn night blue, warm trim turns gold, creams stay
    a = np.asarray(im.convert('RGBA')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; l = (r*.3+g*.59+b*.11)/255
    k = np.clip((g-np.maximum(r, b)-6)/22, 0, 1)[..., None]; dark = np.array([26, 36, 82.]); mid = np.array([52, 74, 146.]); lit = np.array([96, 126, 200.])
    t = np.clip(l*1.15, 0, 1)[..., None]; blue = np.where(t < .6, dark+(mid-dark)*t/.6, mid+(lit-mid)*(t-.6)/.4); a[..., :3] = a[..., :3]*(1-k)+blue*k; return Image.fromarray(a.astype('u1'), 'RGBA')

def cloth(size, base, dark, folds=14, trim=None, seed=1):        # painted cloth: big soft folds, a few brush marks, optional gold hem
    rnd = np.random.default_rng(seed); w, h = size; im = Image.new('RGB', size, base); d = ImageDraw.Draw(im)
    for i in range(folds):
        x = rnd.uniform(0, w); y = rnd.uniform(-.1, .5)*h; e = rnd.uniform(.4, .9)*h; q = rnd.uniform(.02, .05)*w
        for o in (-w, 0, w): d.polygon([(x+o, y), (x+o+q, y+e*.5), (x+o+q*.3, y+e), (x+o-q*.6, y+e*.6)], fill=dark)
    im = im.filter(ImageFilter.GaussianBlur(w/170)); d = ImageDraw.Draw(im)
    if trim: d.rectangle([0, h*.925, w, h*.97], fill=trim); d.rectangle([0, h*.89, w, h*.90], fill=trim)
    return im.convert('RGBA')

class Kit:
    def __init__(s, d): s.d = d; s.P, s.N, s.UV, s.F, s.J, s.W = [list() for _ in range(6)]; s.n = len(d['P']); s.M = []; s.f = 0
    def bone(s, name, pos, parent):                              # pos in metres, y up, face +z
        q = np.array(pos)/.08*np.array([1, 1, -1]); s.d['B'].append({'n': name, 'e': name, 'p': q.tolist(), 'pa': parent}); return len(s.d['B'])-1
    def part(s, tex, P, uv, F, J, W):
        P = np.asarray(P, 'f8'); F = np.asarray(F, int); g = np.cross(P[F[:, 1]]-P[F[:, 0]], P[F[:, 2]]-P[F[:, 0]]); N = np.zeros_like(P)
        for k in range(3): np.add.at(N, F[:, k], g)
        key = np.round(P, 5); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.reshape(-1); S = np.zeros((inv.max()+1, 3)); np.add.at(S, inv, N); N = S[inv]; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        s.P.append(P); s.N.append(N); s.UV.append(np.asarray(uv, 'f8')); s.F.append(F+s.n); s.J.append(np.asarray(J, int)); s.W.append(np.asarray(W, 'f8')); s.n += len(P); s.M.append((tex, len(F)))
    def done(s):
        d = s.d; fl = np.array([1, 1, -1]); base = len(d['F']); d['P'] = np.concatenate([d['P']]+[p/.08*fl for p in s.P]).astype('f4'); d['N'] = np.concatenate([d['N']]+[n*fl for n in s.N]).astype('f4')
        d['UV'] = np.concatenate([d['UV']]+s.UV).astype('f4'); d['J'] = np.concatenate([d['J']]+s.J).astype(d['J'].dtype); d['W'] = np.concatenate([d['W']]+s.W).astype('f4'); d['F'] = np.concatenate([d['F']]+[f[:, ::-1] for f in s.F]).astype(d['F'].dtype)
        for t, n in s.M: d['M'].append({'n': t, 't': t, 'f': (base, base+n)}); base += n

def grid(nu, nv): return [t for j in range(nv) for i in range(nu) for t in ((j*(nu+1)+i, (j+1)*(nu+1)+i, j*(nu+1)+i+1), (j*(nu+1)+i+1, (j+1)*(nu+1)+i, (j+1)*(nu+1)+i+1))]

def girl(d, load):
    P = d['P']*np.array([1, 1, -1])*.08; N = d['N']*np.array([1, 1, -1]); name = [b['e'] or b['n'] for b in d['B']]; B = {n: i for i, n in enumerate(name)}; bp = {n: np.array(d['B'][i]['p'])*np.array([1, 1, -1])*.08 for n, i in B.items()}
    k = Kit(d); T = {}; new = []; body = next(m for m in d['M'] if 'Body' in (m['t'] or '')); tex = lambda s: [m['t'] for m in d['M'] if m['t'] and s in m['t']]
    import os; bn = os.path.basename
    # --- trousers: the legs of the body, moved outwards, gathered above the boots; the skin below them is taken away
    F = d['F'][body['f'][0]:body['f'][1]]; y = P[:, 1]; fy = y[F]; hand = np.abs(P[F][:, :, 0]).max(1) > .2; LO, HI = .305, .80
    leg = (fy.min(1) > LO) & (fy.max(1) < HI) & ~hand; hide = (fy.min(1) > LO+.045) & (fy.max(1) < HI-.03) & ~hand
    f = F[leg]; ids, inv = np.unique(f, return_inverse=True); f = inv.reshape(-1, 3); q = P[ids].copy(); n = N[ids]; yy = q[:, 1]
    off = np.interp(yy, [LO, LO+.02, LO+.055, LO+.12, .5, .66, .74, HI], [.006, .020, .034, .028, .021, .017, .011, .003]); off = off*(1+.16*np.sin(yy*95+np.arctan2(n[:, 0], n[:, 2])*2)*(yy < .47)); q += n*np.array([1, .25, 1])*off[:, None]; q[:, 1] -= np.interp(yy, [LO, LO+.05, LO+.1], [0, .012, 0])
    cx = np.where(q[:, 0] > 0, 1, -1)*abs(bp['leftUpperLeg'][0]); u = np.arctan2(q[:, 0]-cx, q[:, 2])/(2*np.pi)+.5
    g = np.cross(q[f[:, 1]]-q[f[:, 0]], q[f[:, 2]]-q[f[:, 0]]); f = f if (g*n[f].sum(1)).sum(1).mean() > 0 else f[:, ::-1]
    k.part('own_trousers.png', q, np.stack([u, 1-(yy-LO)/(HI-LO)], 1), f, d['J'][ids], d['W'][ids]); T['own_trousers.png'] = cloth((256, 256), BROWN, (104, 72, 50), 9, seed=3)
    a = np.array(F[~hide]); s0, s1 = body['f']; d['F'][s0:s0+len(a)] = a; d['F'][s0+len(a):s1] = a[0][0]          # hidden triangles become points
    # --- short cloak: laid over shoulders and chest, eight springs carry its lower half
    pick = np.zeros(len(P), bool)
    for m in d['M']:
        if m['t'] and any(x in m['t'] for x in ('Body', 'Onepiece')): pick[np.unique(d['F'][m['f'][0]:m['f'][1]])] = True
    J0 = d['J'][np.arange(len(P)), d['W'].argmax(1)]; bad = [B[x] for x in B if any(z in x for z in ('LowerArm', 'Hand', 'Thumb', 'Index', 'Middle', 'Ring', 'Little', 'Sleeve', 'head', 'Skirt'))]; pick &= ~np.isin(J0, bad) & (y > .7) & (y < 1.2); C = P[pick]; CJ, CW = d['J'][pick], d['W'][pick]
    neck = bp['neck']; c0 = np.array([0, neck[2]-.005]); A = np.arctan2(C[:, 0]-c0[0], C[:, 2]-c0[1]); R = np.hypot(C[:, 0]-c0[0], C[:, 2]-c0[1]); NU, NV = 40, 11; top, bot = neck[1]+.012, neck[1]-.255; prof = np.zeros((NV+1, NU+1)); ys = np.zeros((NV+1, NU+1))
    for j in range(NV+1):
        for i in range(NU+1):
            t = -np.pi+2*np.pi*i/NU; yj = top+(bot-top)*(j/NV)**1.0; ys[j, i] = yj; near = (np.abs((A-t+np.pi) % (2*np.pi)-np.pi) < .22) & (np.abs(C[:, 1]-yj) < .022); prof[j, i] = np.quantile(R[near], .97) if near.any() else 0
    for j in range(NV+1): prof[j] = np.maximum(prof[j], prof[j-1]+.004 if j else .052)
    prof = np.minimum(prof, .062+.17*np.linspace(0, 1, NV+1)[:, None]**.62+.02)
    for _ in range(5): prof[:, :-1] = (np.roll(prof[:, :-1], 1, 1)+np.roll(prof[:, :-1], -1, 1)+2*prof[:, :-1])/4; prof[:, -1] = prof[:, 0]
    th = np.linspace(-np.pi, np.pi, NU+1); wave = np.cos(th*9)*np.linspace(0, .011, NV+1)[:, None]; prof += .014+wave; ys[-1] += 0
    ys = ys-np.cos(th)[None]*-.0*1; front = np.exp(-(th/.42)**2); ys += front*np.linspace(0, .06, NV+1)[:, None]                                  # open in front
    X = np.stack([c0[0]+np.sin(th)*prof, ys, c0[1]+np.cos(th)*prof], -1).reshape(-1, 3); uv = np.stack(np.meshgrid(np.linspace(0, 1, NU+1), np.linspace(0, 1, NV+1)), -1).reshape(-1, 2)
    spr = []; ch = B['upperChest']
    for a_ in range(8):
        t = -np.pi+2*np.pi*a_/8; r = .125; b0 = k.bone(f'J_Sec_Cape{a_}', [math.sin(t)*r, neck[1]-.075, c0[1]+math.cos(t)*r], ch); k.bone(f'J_Sec_Cape{a_}_end', [math.sin(t)*r*1.35, bot, c0[1]+math.cos(t)*r*1.35], b0); spr.append(b0)
    CJn, CWn = np.zeros((len(X), 4), int), np.zeros((len(X), 4)); row = np.repeat(np.arange(NV+1)/NV, NU+1); ang = np.tile(th, NV+1)
    for i in range(len(X)):
        s = np.clip((row[i]-.3)/.7, 0, 1)**1.2*.85; z = (ang[i]+np.pi)/(2*np.pi)*8; a0 = int(z) % 8; fr = z-int(z); m = C[np.argmin(((C-X[i])**2).sum(1))]; q0 = np.argmin(((C-X[i])**2).sum(1)); arm = sum(CW[q0][q] for q in range(4) if 'UpperArm' in name[CJ[q0][q]]); an = B['leftUpperArm'] if X[i][0]*bp['leftUpperArm'][0] > 0 else B['rightUpperArm']; arm = min(.4, arm*.5)*(1-s)
        CJn[i] = [ch, an, spr[a0], spr[(a0+1) % 8]]; CWn[i] = [(1-s)-arm, arm, s*(1-fr), s*fr]
    k.part('own_cloak.png', X, uv, [t[::-1] for t in grid(NU, NV)], CJn, CWn); T['own_cloak.png'] = cloth((512, 256), BLUE, (30, 42, 92), 26, GOLD, seed=5)
    # --- hood lying on the back, and a star clasp in front
    HU, HV = 28, 10; H = []; hu = []
    for j in range(HV+1):
        for i in range(HU+1):
            t = -np.pi+2*np.pi*i/HU; v = 2*np.pi*j/HV; bk = .5-.5*math.cos(t); r0 = .064+.012*bk; a_, b_ = .012+.030*bk**1.5, .014+.022*bk; rr = r0+a_*(1+math.cos(v)); H.append([math.sin(t)*rr*1.12, neck[1]+.004-.020*(1-bk)-.018*bk+b_*math.sin(v)-.03*bk*(1+math.cos(v))*.5, c0[1]+math.cos(t)*rr]); hu.append([i/HU*3 % 1.0001, .1+.7*j/HV])
    k.part('own_cloak.png', H, hu, [t for t in grid(HU, HV)], [[ch, 0, 0, 0]]*len(H), [[1, 0, 0, 0]]*len(H))
    st = [[0, 0, .012]]+[[math.sin(i*math.pi/5)*(.026 if i % 2 == 0 else .011), math.cos(i*math.pi/5)*(.026 if i % 2 == 0 else .011), 0] for i in range(10)]; zf = c0[1]+prof[1, NU//2]+.016; st = np.array(st)+[0, neck[1]-.034, zf]
    k.part('own_gold.png', st, [[.5, .5]]*11, [[0, 1+(i+1) % 10, 1+i] for i in range(10)], [[ch, 0, 0, 0]]*11, [[1, 0, 0, 0]]*11); g = Image.new('RGBA', (32, 32), GOLD+(255,)); T['own_gold.png'] = g
    # --- satchel on the left hip
    hp = B['hips']; hx = bp['leftUpperLeg'][0]; sg = np.sign(hx); bx = []; bu = []; n_ = 12
    for j in range(n_+1):
        for i in range(n_*2+1):
            v = -np.pi/2+np.pi*j/n_; t = 2*np.pi*i/(n_*2); s = lambda c, e: np.sign(c)*abs(c)**e; bx.append([sg*(.182+.030*s(math.cos(v), .35)*s(math.cos(t), .35)), .655+.066*s(math.sin(v), .35), -.01+.075*s(math.cos(v), .35)*s(math.sin(t), .35)]); bu.append([i/(n_*2), 1-j/n_])
    k.part('own_bag.png', bx, bu, [t[::int(-sg)] for t in grid(n_*2, n_)], [[hp, 0, 0, 0]]*len(bx), [[1, 0, 0, 0]]*len(bx)); im = cloth((128, 128), (150, 96, 58), (118, 72, 44), 6, seed=2); dr = ImageDraw.Draw(im); dr.rectangle([0, 52, 128, 57], fill=(96, 58, 36)); [dr.rectangle([x, 44, x+7, 66], fill=GOLD) for x in (12, 44, 76, 108)]; T['own_bag.png'] = im
    # --- long braid with six springs
    hd = B['head']; pts = []; m_ = 46; L = [np.array([0, bp['head'][1]+.055-.0*i, bp['head'][2]-.098]) for i in range(1)]
    path = lambda t: np.array([0, bp['head'][1]+.05-.50*t, bp['head'][2]-.094-.055*math.sin(min(1, t*2.2)*math.pi/2)-.012*t]); bones = []; par = hd
    for i in range(7): par = k.bone(f'HairJoint-Braid{i}' if i < 6 else 'HairJoint-Braid_end', path(i/6), par); bones.append(par)
    S = 14; X = []; U = []; JJ = []; WW = []
    for j in range(m_+1):
        t = j/m_; c = path(t); r = (.031-.011*t)*(.80+.26*abs(math.sin(t*math.pi*8.5))); r = r*.55 if t > .93 else r; r *= 1-max(0, t-.965)*22 if t > .965 else 1; sw = math.sin(t*math.pi*8.5)*.006; z = min(5.999, t*6); a_ = int(z); fr = z-a_; lo = max(0, a_-1)
        for i in range(S+1):
            v = 2*np.pi*i/S; X.append(c+np.array([math.cos(v)*r*1.15+sw, 0, math.sin(v)*r*.85])); U.append([i/S, t]); JJ.append([bones[a_], bones[lo] if a_ else hd, 0, 0]); w = min(1, .5+fr); WW.append([w, 1-w, 0, 0])
    k.part('own_braid.png', X, U, [t for t in grid(S, m_)], JJ, WW); im = Image.new('RGB', (128, 512), (98, 60, 42)); dr = ImageDraw.Draw(im)
    for j in range(18):
        y0 = j*30; s = 1 if j % 2 else -1
        for x in range(-128, 256, 64): dr.line([(x, y0), (x+64, y0+s*26+14)], fill=(62, 36, 28), width=7); dr.line([(x+22, y0+6), (x+58, y0+s*18+18)], fill=(142, 92, 62), width=4)
    im = im.filter(ImageFilter.GaussianBlur(1.6)); dr = ImageDraw.Draw(im); dr.rectangle([0, 470, 128, 484], fill=GOLD); T['own_braid.png'] = im.convert('RGBA')
    k.done(); hair = [(0, (44, 24, 22)), (.45, (58, 33, 28)), (.75, (86, 51, 38)), (.92, (118, 74, 52)), (1, (182, 126, 88))]
    for t in tex('Hair'): T[bn(t)] = ramp(load(t), hair)
    for t in tex('Brow')+tex('Eyeline'): T[bn(t)] = ramp(load(t), [(0, (52, 28, 26)), (1, (110, 66, 48))])
    for t in tex('Onepiece'): T[bn(t)] = coat(load(t))
    return T
DRESS = {'girl': girl}
