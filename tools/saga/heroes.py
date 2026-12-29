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
def graft_hair(k, d, other, drop=()):                            # hair of another free model, moved to this head, with its own springs
    name = lambda D: [b['e'] or b['n'] for b in D['B']]; A, O = name(d), name(other); h0, h1 = A.index('head'), O.index('head'); mv = np.array(d['B'][h0]['p'])-np.array(other['B'][h1]['p']); ids = {}
    def bone(i):
        if i == h1 or not O[i].startswith('Hair'): return h0
        if i not in ids: pa = bone(other['B'][i]['pa']); d['B'].append({**other['B'][i], 'p': (np.array(other['B'][i]['p'])+mv).tolist(), 'pa': pa}); ids[i] = len(d['B'])-1
        return ids[i]
    fl = np.array([1, 1, -1])
    for i, n in enumerate(O):
        if n.startswith('Hair'): bone(i)
    for m in other['M']:
        if not m['t'] or 'Hair' not in m['t'] or any(x in m['t'] for x in drop): continue
        F = other['F'][m['f'][0]:m['f'][1]]; u, inv = np.unique(F, return_inverse=True); J = np.array([[bone(j) if j >= 0 else h0 for j in r] for r in other['J'][u]])
        k.part('graft_'+m['t'], (other['P'][u]+mv)*fl*.08, other['UV'][u], inv.reshape(-1, 3)[:, ::-1], J, other['W'][u])

def star(dr, x, y, r, fill):
    dr.polygon([(x+math.sin(i*math.pi/4)*(r if i % 2 == 0 else r*.30), y-math.cos(i*math.pi/4)*(r if i % 2 == 0 else r*.30)) for i in range(8)], fill=fill)

def long_coat(im):                                               # black coat: the painted folds stay, cloth turns night blue, metal turns gold, embroidery is added
    a = np.asarray(im.convert('RGBA')).astype(float); H, W = a.shape[:2]; l = a[..., :3]@np.array([.3, .59, .11]); y, x = np.mgrid[0:H, 0:W]; f = W/900
    t = np.clip(l/62, 0, 1)**.85; stops = [0, .18, .45, .75, 1]; col = [(10, 13, 28), (20, 27, 54), (33, 45, 86), (52, 68, 118), (88, 108, 164)]; o = np.stack([np.interp(t, stops, [c[i] for c in col]) for i in range(3)], -1)
    bow = (((x > 82*f) & (x < 146*f)) | ((x > 756*f) & (x < 828*f))) & (y > 196*f) & (y < 354*f); l = np.where(bow, np.minimum(l, 34), l); m = np.clip((l-78)/50, 0, 1)[..., None]; g = np.clip(l/230, 0, 1); gold = np.stack([np.interp(g, [0, .5, 1], c) for c in ((96, 214, 255), (56, 158, 236), (28, 78, 170))], -1); jab = ((x > 372*f) & (x < 528*f) & (y > 236*f) & (y < 356*f))[..., None]; ivory = np.stack([np.interp(g, [0, .5, 1], c) for c in ((120, 214, 255), (104, 200, 248), (118, 190, 234))], -1)
    o = o*(1-m)+np.where(jab, ivory, gold)*m; vest = np.clip(1-np.abs(x/f-450)/38, 0, 1)*(y > 380*f)*(y < 575*f); vest = np.clip(vest*6, 0, 1)[..., None]*(l < 78)[..., None]; o = o*(1-vest)+np.stack([np.interp(np.clip(l/40, 0, 1), [0, 1], c) for c in ((44, 104), (16, 34), (24, 42))], -1)*vest
    out = Image.fromarray(np.dstack([np.clip(o, 0, 255), a[..., 3]]).astype('u1'), 'RGBA'); lay = Image.new('RGBA', out.size); dr = ImageDraw.Draw(lay); G, D = (236, 190, 92, 255), (150, 104, 44, 255); L = lambda p, w: (dr.line([(q[0]*f, q[1]*f+w*f*.55) for q in p], fill=D, width=int(w*f), joint='curve'), dr.line([(q[0]*f, q[1]*f) for q in p], fill=G, width=int(w*f), joint='curve'))
    al = a[..., 3] > 128
    for x0, x1 in ((2, 408), (492, 898)):
        edge = [(c, (np.where(al[:, int(min(W-1, c*f))])[0].max())/f) for c in range(x0, x1, 4)]; e = np.array(edge); e[:, 1] = np.convolve(np.pad(e[:, 1], 4, 'edge'), np.ones(9)/9, 'valid'); L([(p[0], p[1]-15) for p in e], 5); L([(p[0], p[1]-25) for p in e], 1.6)
        for i, p in enumerate(e[4::9]): star(dr, p[0]*f, (p[1]-44-(i % 2)*12)*f, (9 if i % 2 else 6)*f, G)
        L([(p[0], p[1]-50+6*math.sin(i*.35)) for i, p in enumerate(e)], .9)
    for c, s in ((399, -1), (501, 1)): L([(c, 484), (c+s*1, 640), (c+s*2, 832)], 4); L([(c+s*9, 484), (c+s*10, 640), (c+s*11, 828)], 1.3)
    for x0, x1 in ((4, 230), (672, 896)): L([(x0, 379), (x1, 379)], 4); L([(x0, 388), (x1, 388)], 1.3); L([(x0, 452), (x1, 452)], 5); [star(dr, (x0+14+i*28)*f, 420*f, (9 if i % 2 else 5)*f, G) for i in range(8)]
    lay.putalpha(Image.composite(lay.getchannel('A'), Image.new('L', lay.size), Image.fromarray((al*255).astype('u1')))); out.alpha_composite(lay); return out

def wanderer(d, load):
    """The traveller, about sixteen: long night-blue coat with gold embroidery, burgundy waistcoat, high boots, long dark hair."""
    import os, pmx, copy; here = os.environ.get('VROID', '/tmp/n/vr'); other = pmx.load(here+'/Sendagaya_Shino/Sendagaya_Shino.pmx'); bn = os.path.basename; T = {}; k = Kit(d)
    for m in d['M']:
        if m['t'] and 'Hair' in m['t']: m['t'] = ''
    graft_hair(k, d, other); k.done(); hair = [(0, (14, 10, 18)), (.45, (32, 21, 30)), (.75, (58, 36, 42)), (.92, (98, 62, 58)), (1, (196, 140, 112))]
    name = [b['e'] or b['n'] for b in d['B']]; hd = np.array(d['B'][name.index('head')]['p']); hp = np.array(d['B'][name.index('hips')]['p']); P = d['P']; J0 = d['J'][np.arange(len(P)), d['W'].argmax(1)]
    own = np.zeros(len(P), bool)                                  # human ears: the long tips are folded back to the head
    for m in d['M']:
        if m['t'] and ('_Face_' in m['t'] or 'Body' in m['t']): own[np.unique(d['F'][m['f'][0]:m['f'][1]])] = True
    e = own & (J0 == name.index('head')) & (np.abs(P[:, 0]) > .078/.08); w = .078/.08; P[e, 0] = np.sign(P[e, 0])*(w+(np.abs(P[e, 0])-w)*.10); P[e, 1] = P[e, 1]*.7+(hd[1]+.045/.08)*.3
    sk = np.array([i for i, n in enumerate(name) if 'Skirt' in n]); c = np.isin(J0, sk); top = P[c, 1].max(); nar = lambda y: 1-.36*np.clip((top-y)/(top-P[c, 1].min()), 0, 1)**.8      # a coat, not a ball dress
    c |= (J0 == name.index('hips')) & (P[:, 1] < top); tops = np.zeros(len(P), bool)
    for m in d['M']:
        if m['t'] and 'Tops' in m['t']: tops[np.unique(d['F'][m['f'][0]:m['f'][1]])] = True
    c &= tops; q = nar(P[c, 1]); P[c, 0] = hp[0]+(P[c, 0]-hp[0])*q; P[c, 2] = hp[2]+(P[c, 2]-hp[2])*q
    for i in sk: b = d['B'][i]; q = float(nar(b['p'][1])); b['p'] = [hp[0]+(b['p'][0]-hp[0])*q, b['p'][1], hp[2]+(b['p'][2]-hp[2])*q]
    for m in d['M']:
        t = m['t'] and bn(m['t'])
        if not t: continue
        if t.startswith('graft_'): T[t] = ramp(Image.open(here+'/Sendagaya_Shino/'+t[6:]).convert('RGBA'), hair)
        elif 'Tops' in t: T[t] = long_coat(load(m['t']))
        elif 'Brow' in t or 'Eyeline' in t or 'Eyelash' in t: T[t] = ramp(load(m['t']), [(0, (30, 18, 24)), (1, (90, 56, 50))])
        elif 'EyeIris' in t:
            a = np.asarray(load(m['t'])).astype(float); l = a[..., :3]@np.array([.3, .59, .11])/255; c = np.stack([np.interp(l, [0, .2, .42, .7, 1], q) for q in ((14, 24, 48, 120, 235), (30, 74, 168, 226, 255), (40, 78, 140, 176, 240))], -1); T[t] = Image.fromarray(np.dstack([c, a[..., 3]]).astype('u1'), 'RGBA')
        elif 'Body' in t:                                         # stockings become dark trousers and high leather boots with a gold band
            im = load(m['t']); a = np.asarray(im).astype(float); H, W = a.shape[:2]; y, x = np.mgrid[0:H, 0:W]; l = a[..., :3].max(-1); dark = (l < 70) & (y > .3*H); q = H/450; n = np.asarray(Image.fromarray((np.random.default_rng(4).random((64, 64))*255).astype('u1')).resize((W, H), Image.BICUBIC)).astype(float)/255
            side = (x < 108*q) | (x > 342*q); boot = dark & side & (y > 322*q); shade = np.abs(((x/q) % 108)/54-1); trous = np.array([34, 32, 46.])*(.75+.5*n[..., None]); lea = np.array([84, 50, 36.])*(.86+.2*n[..., None]+.30*(1-shade[..., None])**2); a[..., :3] = np.where(dark[..., None], np.where((boot | (dark & ~side))[..., None], np.where(side[..., None], lea, trous), trous), a[..., :3])
            for y0, h, c in ((322, 9, (226, 178, 84)), (333, 2, (70, 38, 26)), (372, 4, (70, 38, 26)), (412, 4, (70, 38, 26))): b = dark & side & (y > y0*q) & (y < (y0+h)*q); a[b, :3] = c
            T[t] = Image.fromarray(a.clip(0, 255).astype('u1'), 'RGBA')
        elif 'Shoes' in t: T[t] = ramp(load(m['t']), [(0, (44, 26, 21)), (.15, (66, 40, 30)), (.6, (96, 60, 42)), (.93, (128, 84, 56)), (1, (150, 100, 64))])
    return T
DRESS = {'girl': girl, 'wanderer': wanderer}
