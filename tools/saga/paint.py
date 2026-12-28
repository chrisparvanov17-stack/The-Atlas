"""New game: turns one of our realistic people into a painted one. Every picture of the model is painted again: brush strokes that follow
the shapes, a few clear steps of light, warm light and cool shadow, and on the face the planes, lids, lips and cheeks a painter would add.
Usage: python3 paint.py <in.glb> <out.glb> [hair=#rrggbb] [cloth=#rrggbb,amount] [gear=#rrggbb,amount]
The models are ours on Microsoft Rocketbox bodies (MIT, assets/real/LICENSE.txt in the first realistic version, commit 5226f5f)."""
import sys, io, json, struct, numpy as np, cv2
from PIL import Image
src, dst = sys.argv[1:3]; opt = dict(a.split('=', 1) for a in sys.argv[3:])
lum = lambda c: c@np.array([.3, .59, .11], np.float32)
sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
def kuwahara(c, r):                              # the calmest of four neighbouring patches: noise melts, edges stay
    k = r+1; best = None; low = None
    for ax in (0, r):
        for ay in (0, r):
            m = cv2.blur(c, (k, k), anchor=(ax, ay)); v = np.abs(cv2.blur(c*c, (k, k), anchor=(ax, ay))-m*m).sum(-1)
            if best is None: best, low = m, v
            else: w = v < low; best = np.where(w[..., None], m, best); low = np.minimum(low, v)
    return best
def strokes(c, seed=3, n=14):                    # noise pulled along the shapes, like bristles
    h, w = c.shape[:2]; g = cv2.GaussianBlur(lum(c), (0, 0), 5); gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1); f = cv2.GaussianBlur(np.dstack([gx*gx-gy*gy, 2*gx*gy]), (0, 0), 9)
    a = .5*np.arctan2(f[..., 1], f[..., 0]+1e-9)+np.pi/2+cv2.resize(np.random.default_rng(seed).normal(0, .35, (9, 9)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    dx, dy = np.cos(a).astype(np.float32), np.sin(a).astype(np.float32); q = cv2.GaussianBlur(np.random.default_rng(seed+1).normal(0, 1, (h, w)).astype(np.float32), (0, 0), 1.6); X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); s = np.zeros((h, w), np.float32)
    for i in range(-n, n+1): s += cv2.remap(q, X+dx*i*1.3, Y+dy*i*1.3, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return s/s.std()
def paint(c, amount=1., steps=6, sat=1.12, keep=.35):
    c = kuwahara(c, 5)*(1-keep)+c*keep; s = strokes(c); l = lum(c)[..., None]
    t = np.clip(l+s[..., None]*.010*amount, 0, 1); p = (np.floor(t*steps)+sm(.35, .65, t*steps-np.floor(t*steps)))/steps; c = c*np.clip((l*.6+p*.4)/np.maximum(l, .02), .45, 1.9)
    c = lum(c)[..., None]+(c-lum(c)[..., None])*sat; c = c*(1+s[..., None]*.045*amount); l = lum(c)[..., None]
    return np.clip(c*(np.array([.80, .97, 1.20], np.float32)*(1-sm(.05, .5, l))+np.array([1.08, 1.0, .90], np.float32)*sm(.05, .5, l)), 0, 1)
hexc = lambda h: np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)], np.float32)
def dye(c, h, k, mask=1):
    l = lum(c)[..., None]; q = hexc(h); d = np.clip(q*(l/max(.05, float(lum(q))))**.9, 0, 1); m = k*mask if np.isscalar(mask) else k*mask[..., None]; return c*(1-m)+d*m
def face(c):                                     # all grown-up heads share one layout; numbers are shares of the picture
    h, w = c.shape[:2]; X, Y = np.meshgrid(np.arange(w)/w, np.arange(h)/h); hsv = cv2.cvtColor(c.astype(np.float32), cv2.COLOR_RGB2HSV); skin = cv2.GaussianBlur((sm(.32, .5, lum(c))*(hsv[..., 0] < 48)).astype(np.float32), (0, 0), 3)
    def blob(x, y, rx, ry, rot, col, k, hard=.35):
        nonlocal c
        for s in (-1, 1):
            a = rot*s; dx, dy = X-(.5+s*x), Y-y; u, v = dx*np.cos(a)+dy*np.sin(a), -dx*np.sin(a)+dy*np.cos(a); m = (1-sm(hard, 1, np.hypot(u/rx, v/ry)))*k*skin; c = c*(1-m[..., None])+c*np.array(col, np.float32)*m[..., None] if max(col) <= 1.01 else c*(1-m[..., None])+np.clip(c*np.array(col, np.float32), 0, 1)*m[..., None]
            if x == 0: break
    blob(.062, .268, .042, .026, .1, (.62, .50, .60), .8); blob(.118, .345, .060, .024, -.55, (.80, .74, .80), .8); blob(.155, .42, .06, .03, -.7, (.74, .70, .78), .7)
    blob(.075, .345, .040, .022, -.2, (1.0, .84, .80), .6); blob(0, .352, .026, .016, 0, (1.02, .86, .82), .6); blob(.0, .30, .0075, .05, 0, (1.35, 1.28, 1.2), .8, .5); blob(.026, .33, .010, .035, -.15, (.72, .58, .60), .7)
    blob(.072, .318, .030, .010, .25, (1.28, 1.2, 1.12), .7, .5); blob(0, .418, .032, .009, 0, (.60, .48, .58), .75); blob(0, .396, .022, .006, 0, (1.3, 1.1, 1.05), .6); blob(0, .452, .03, .012, 0, (1.2, 1.15, 1.08), .5)
    l = c.copy()
    for s in (-1, 1):                            # one dark painted line along the upper lid
        p = np.array([[.5+s*x, y] for x, y in ((.030, .284), (.045, .268), (.062, .262), (.080, .268), (.094, .282))])*[w, h]; cv2.polylines(l, [p.astype(np.int32)], False, (.10, .06, .09), max(2, w//250), cv2.LINE_AA)
    return np.clip(c*.25+l*.75, 0, 1)
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20+n]); D = b[28+n:]; V = J['bufferViews']; new = {}
get = lambda v: D[v.get('byteOffset', 0):v.get('byteOffset', 0)+v['byteLength']]
for im in J.get('images', []):
    v = im['bufferView']; q = Image.open(io.BytesIO(get(V[v]))); k = im['name']; o = io.BytesIO()
    if k.endswith('_nor'): a = np.asarray(q.convert('RGB'), np.float32); a = kuwahara(a, 4); a = 127.5+(a-127.5)*np.array([.8, .8, 1]); Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(o, 'WEBP', quality=82)
    elif k.endswith('_orm'): continue
    else:
        al = q.getchannel('A') if q.mode == 'RGBA' else None; z = 2 if q.width <= 512 else 1; c = np.asarray(q.convert('RGB').resize((q.width*z, q.height*z), Image.LANCZOS), np.float32)/255
        if k == 'w_hair' and al is not None: pass
        c = paint(c, 1.5 if 'hair' in k or 'fur' in k else .8, sat=.80 if k == 'w_h_col' else 1.12)
        if k == 'w_h_col': hsv = cv2.cvtColor(c.astype(np.float32), cv2.COLOR_RGB2HSV); hair = 1-sm(.16, .36, lum(c)); hair[int(c.shape[0]*.60):, :int(c.shape[1]*.44)] = 0; c = dye(c, opt['hair'], .85, hair.astype(np.float32)) if 'hair' in opt else c; c = face(c)
        if k == 'w_hair' and 'hair' in opt: c = dye(c, opt['hair'], .85)
        for a, name in (('cloth', 'w_b_col'), ('gear', 'w_g_col')):
            if a in opt and k == name: h, m = opt[a].split(','); hsv = cv2.cvtColor(c.astype(np.float32), cv2.COLOR_RGB2HSV); c = dye(c, h, float(m), (1-sm(.30, .5, hsv[..., 1])).astype(np.float32))
        r = Image.fromarray((c*255).astype(np.uint8))
        if al is not None: r.putalpha(al.resize(r.size, Image.LANCZOS))
        r.save(o, 'WEBP', quality=84)
    new[v] = o.getvalue(); im['mimeType'] = 'image/webp'
out = bytearray()
for i, v in enumerate(V):
    d = new.get(i) or get(v); out += b'\0'*(-len(out) % 4); v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d
out += b'\0'*(-len(out) % 4); J['buffers'] = [{'byteLength': len(out)}]; t = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); t += b' '*(-len(t) % 4)
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28+len(t)+len(out))+struct.pack('<II', len(t), 0x4E4F534A)+t+struct.pack('<II', len(out), 0x004E4942)+bytes(out)); print(dst, len(out)//1024, 'KB')
