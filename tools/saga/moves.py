"""New game: moves the CC0 KayKit animations onto the bones of our people (which rest without any rotation) and writes one small file.
Usage: python3 -I moves.py <folder with rig-medium-*.glb> <person.glb> <out.json>
Each clip: length, looping, and for every bone a list of turns (quaternions as int16), plus how the hips move, in shares of the leg length."""
import sys, os, json, struct, base64, glob, numpy as np
SRC, PERSON, OUT = sys.argv[1:4]; FPS = 24
MAP = {'hips': 'hips', 'spine': 'spine', 'chest': 'upperChest', 'head': 'head', 'upperarm.l': 'leftUpperArm', 'lowerarm.l': 'leftLowerArm', 'hand.l': 'leftHand', 'upperarm.r': 'rightUpperArm', 'lowerarm.r': 'rightLowerArm', 'hand.r': 'rightHand',
       'upperleg.l': 'leftUpperLeg', 'lowerleg.l': 'leftLowerLeg', 'foot.l': 'leftFoot', 'upperleg.r': 'rightUpperLeg', 'lowerleg.r': 'rightLowerLeg', 'foot.r': 'rightFoot'}
NEXT = {'upperarm.l': 'lowerarm.l', 'lowerarm.l': 'wrist.l', 'upperarm.r': 'lowerarm.r', 'lowerarm.r': 'wrist.r', 'upperleg.l': 'lowerleg.l', 'lowerleg.l': 'foot.l', 'upperleg.r': 'lowerleg.r', 'lowerleg.r': 'foot.r'}
TNEXT = {'leftUpperArm': 'leftLowerArm', 'leftLowerArm': 'leftHand', 'rightUpperArm': 'rightLowerArm', 'rightLowerArm': 'rightHand', 'leftUpperLeg': 'leftLowerLeg', 'leftLowerLeg': 'leftFoot', 'rightUpperLeg': 'rightLowerLeg', 'rightLowerLeg': 'rightFoot'}
WANT = {'idle': ('Idle_A', 1), 'idle2': ('Idle_B', 1), 'walk': ('Walking_A', 1), 'run': ('Running_A', 1), 'sprint': ('Running_B', 1), 'back': ('Walking_Backwards', 1), 'sneak': ('Sneaking', 1), 'crawl': ('Crawling', 1), 'jump': ('Jump_Start', 0), 'air': ('Jump_Idle', 1), 'land': ('Jump_Land', 0),
        'dodge': ('Dodge_Forward', 0), 'dodgeB': ('Dodge_Backward', 0), 'ready': ('Melee_2H_Idle', 1), 'hit1': ('Melee_2H_Attack_Slice', 0), 'hit2': ('Melee_2H_Attack_Chop', 0), 'hit3': ('Melee_2H_Attack_Spin', 0), 'stab': ('Melee_2H_Attack_Stab', 0), 'leap': ('Melee_1H_Attack_Jump_Chop', 0), 'spin': ('Melee_2H_Attack_Spinning', 1),
        'hurt': ('Hit_A', 0), 'hurt2': ('Hit_B', 0), 'fall': ('Death_A', 0), 'raise': ('Ranged_Magic_Raise', 0), 'cast': ('Ranged_Magic_Shoot', 0), 'chant': ('Ranged_Magic_Spellcasting_Long', 1), 'summon': ('Ranged_Magic_Summon', 0), 'pick': ('PickUp', 0), 'use': ('Interact', 0), 'throw': ('Throw', 0),
        'cheer': ('Cheering', 1), 'wave': ('Waving', 1), 'sitdown': ('Sit_Floor_Down', 0), 'sit': ('Sit_Floor_Idle', 1), 'standup': ('Sit_Floor_StandUp', 0), 'chair': ('Sit_Chair_Idle', 1), 'lie': ('Lie_Idle', 1), 'rise': ('Lie_StandUp', 0), 'push': ('Holding_B', 1), 'work': ('Working_A', 1), 'row': ('Working_B', 1), 'block': ('Melee_Blocking', 1)}
def glb(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); D = b[28+n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]; t = {5126: '<f4', 5123: '<u2', 5121: 'u1', 5122: '<i2', 5125: '<u4'}[a['componentType']]
        return np.frombuffer(D, t, a['count']*c, v.get('byteOffset', 0)+a.get('byteOffset', 0)).reshape(a['count'], c).astype(float) if c > 1 else np.frombuffer(D, t, a['count'], v.get('byteOffset', 0)+a.get('byteOffset', 0)).astype(float)
    return j, acc
def qm(a, b):
    ax, ay, az, aw = np.moveaxis(a, -1, 0); bx, by, bz, bw = np.moveaxis(b, -1, 0)
    return np.stack([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz], -1)
def qi(a): return a*np.array([-1, -1, -1, 1.])
def rot(q, v): p = np.concatenate([np.broadcast_to(v, q.shape[:-1]+(3,)), np.zeros(q.shape[:-1]+(1,))], -1); return qm(qm(q, p), qi(q))[..., :3]
def arc(a, b): a = a/np.linalg.norm(a); b = b/np.linalg.norm(b); q = np.append(np.cross(a, b), 1+a@b); return q/np.linalg.norm(q)
def sample(t, k, at):
    i = np.clip(np.searchsorted(t, at, 'right')-1, 0, len(t)-1); n = np.minimum(i+1, len(t)-1); d = np.where(t[n] > t[i], t[n]-t[i], 1); f = np.clip((at-t[i])/d, 0, 1)[:, None]; a, b = k[i], k[n].copy()
    if k.shape[1] == 4: b[(a*b).sum(1) < 0] *= -1; r = a*(1-f)+b*f; return r/np.linalg.norm(r, axis=1, keepdims=True)
    return a*(1-f)+b*f
tj, _ = glb(PERSON); TN = tj['nodes']; tid = {n['name']: i for i, n in enumerate(TN)}; tpar = {c: i for i, n in enumerate(TN) for c in n.get('children', [])}
def tpos(i): p = np.zeros(3); 
def world(i):
    p = np.zeros(3)
    while i is not None: p = p+np.array(TN[i]['translation']) if 'translation' in TN[i] else p; i = tpar.get(i)
    return p
order = [b for b in ('hips', 'spine', 'upperChest', 'head', 'leftUpperArm', 'leftLowerArm', 'leftHand', 'rightUpperArm', 'rightLowerArm', 'rightHand', 'leftUpperLeg', 'leftLowerLeg', 'leftFoot', 'rightUpperLeg', 'rightLowerLeg', 'rightFoot')]
def tup(b):
    i = tpar.get(tid[b])
    while i is not None and TN[i]['name'] not in order: i = tpar.get(i)
    return TN[i]['name'] if i is not None else None
UP = {b: tup(b) for b in order}; UP['spine'] = None   # spine and hips are brothers here
clips = {}; found = {}
for f in sorted(glob.glob(SRC+'/rig-medium-*.glb')):
    j, acc = glb(f)
    for a in j['animations']: found.setdefault(a['name'], (j, acc, a))
rj, _, _ = found['T-Pose']; RN = rj['nodes']
def fk(N, par, over, n):
    W, X = {}, {}
    def go(i):
        if i in W: return
        q = over.get((i, 'rotation'), np.tile(np.array(N[i].get('rotation', [0, 0, 0, 1.])), (n, 1))); t = over.get((i, 'translation'), np.tile(np.array(N[i].get('translation', [0, 0, 0.])), (n, 1))); p = par.get(i)
        if p is None: W[i], X[i] = q, t
        else: go(p); W[i] = qm(W[p], q); X[i] = X[p]+rot(W[p], t)
    for i in range(len(N)): go(i)
    return W, X
leg = world(tid['leftUpperLeg'])[1]-world(tid['leftFoot'])[1]
for name, (src, loop) in WANT.items():
    if src not in found: print('missing', src); continue
    j, acc, a = found[src]; N = j['nodes']; par = {c: i for i, n in enumerate(N) for c in n.get('children', [])}; nid = {n['name']: i for i, n in enumerate(N)}; ch = [(c['target'], a['samplers'][c['sampler']]) for c in a['channels']]
    end = max(acc(s['input'])[-1] for _, s in ch); n = max(2, int(round(end*FPS))+1); at = np.linspace(0, end, n); over = {(t['node'], t['path']): sample(acc(s['input']), acc(s['output']), at) for t, s in ch if t['path'] in ('rotation', 'translation')}
    W, X = fk(N, par, over, n); R, RX = fk(N, par, {}, 1); sleg = RX[nid['upperleg.l']][0][1]-RX[nid['foot.l']][0][1]; G = {}
    for s, t in MAP.items():
        i = nid[s]; q = qm(W[i], qi(R[i][:1]))
        if s in NEXT: q = qm(q, np.tile(arc(world(tid[TNEXT[t]])-world(tid[t]), RX[nid[NEXT[s]]][0]-RX[i][0]), (n, 1)))
        elif 'hand' in s: q = qm(q, np.tile(arc(world(tid[t.replace('Hand', 'MiddleProximal')])-world(tid[t]), np.array([1. if '.l' in s else -1, 0, 0])), (n, 1)))
        G[t] = q
    out = {}
    for t in order:
        q = G[t] if UP[t] is None else qm(qi(G[UP[t]]), G[t]); s = np.sign((q[1:]*q[:-1]).sum(1)); q[1:] *= np.cumprod(np.where(s == 0, 1, s))[:, None]; out[t] = base64.b64encode(np.round(q*32767).astype('<i2').tobytes()).decode()
    h = (X[nid['hips']]-RX[nid['hips']])/sleg; clips[name] = {'t': round(float(end), 3), 'n': n, 'loop': loop, 'q': [out[t] for t in order], 'h': np.round(h, 4).reshape(-1).tolist()}
json.dump({'bones': order, 'clips': clips}, open(OUT, 'w'), separators=(',', ':')); print(len(clips), 'clips', os.path.getsize(OUT)//1024, 'KB; leg', round(leg, 3))
