"""Paints the sky of the anime look: heaps of summer clouds all round the horizon, worked out as real volumes with one sun.
   Out: assets/anime/clouds.webp, 2048 x 512, azimuth by height (0 to 72 degrees).
   red = how much sun a point gets, green = light from the open sky, blue = thin silver edge, alpha = the cloud itself.
   Usage: python3 clouds.py OUT.webp [scale]"""
import sys, numpy as np
from PIL import Image
out = sys.argv[1]; SC = float(sys.argv[2]) if len(sys.argv) > 2 else 1
W, H = int(1536*SC), int(384*SC); TOP = np.radians(72)
rs = np.random.RandomState(12)
N = 64; G = rs.rand(N, N, N).astype(np.float32)
def noise(x, y, z):
    xi, yi, zi = np.floor(x).astype(np.int32), np.floor(y).astype(np.int32), np.floor(z).astype(np.int32)
    fx, fy, fz = x-xi, y-yi, z-zi
    fx, fy, fz = fx*fx*(3-2*fx), fy*fy*(3-2*fy), fz*fz*(3-2*fz)
    a, b, c = xi & 63, yi & 63, zi & 63; a1, b1, c1 = (a+1) & 63, (b+1) & 63, (c+1) & 63
    l = lambda p, q, t: p+(q-p)*t
    return l(l(l(G[a,b,c],G[a1,b,c],fx),l(G[a,b1,c],G[a1,b1,c],fx),fy),l(l(G[a,b,c1],G[a1,b,c1],fx),l(G[a,b1,c1],G[a1,b1,c1],fx),fy),fz)
def billow(x, y, z, n):
    s = 0; w = .5; t = 0
    for i in range(n):
        s = s+w*(1-np.abs(noise(x, y, z)*2-1)*1.0); t += w; x, y, z = x*2.1+3.7, y*2.1+1.3, z*2.1+8.1; w *= .5
    return s/t
# heaps: each cloud is a flat-bottomed pile of balls, in a ring round the viewer (metres, 100 = far)
balls = []
def heap(az, dist, base, w, h, n):
    c, s = np.cos(az), np.sin(az)
    for i in range(n):
        u = rs.uniform(-1, 1); v = rs.uniform(-.5, .5); top = (1-abs(u)**1.6)
        r = h*(.20+.26*top*rs.uniform(.6, 1.1)); y = base+r*.55+rs.uniform(0, 1)*max(0, h*top-r*1.2)
        balls.append((c*dist-s*u*w+c*v*w*.4, y, s*dist+c*u*w+s*v*w*.4, r))
for k in range(9):   # the great ones, low
    heap(k/9*2*np.pi+rs.uniform(-.2, .2), rs.uniform(105, 135), rs.uniform(4, 9), rs.uniform(30, 58), rs.uniform(20, 46), 30)
for k in range(9):   # smaller ones, higher
    heap(k/9*2*np.pi+rs.uniform(-.3, .3), rs.uniform(80, 110), rs.uniform(48, 85), rs.uniform(12, 24), rs.uniform(9, 16), 13)
B = np.array(balls, np.float32)
def dens(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    d = np.full(x.shape, 1e3, np.float32)
    for bx, by, bz, r in B:
        m = (np.abs(x-bx) < r*1.7) & (np.abs(y-by) < r*1.7) & (np.abs(z-bz) < r*1.7)
        if not m.any(): continue
        q = np.sqrt((x[m]-bx)**2+(y[m]-by)**2+(z[m]-bz)**2)/r-1
        d[m] = np.minimum(d[m], q*min(1, r/12)*12)
    o = np.zeros_like(d); m = d < 4.5
    if m.any():
        X, Y, Z = x[m], y[m], z[m]; b = billow(X*.105, Y*.105, Z*.105, 4)
        o[m] = np.clip((-(d[m])+(b-.62)*13)*.55, 0, 1)
    return o
sun = np.array([.80, .52, .30]); sun = (sun/np.linalg.norm(sun)).astype(np.float32)   # azimuth of the sun in the picture: atan2(z,x)
img = np.zeros((H, W, 4), np.uint8)
STEP, NS = 1.9, 74
for x0 in range(0, W, 64):
    az = (np.arange(x0, min(W, x0+64))+.5)/W*2*np.pi; el = (H-.5-np.arange(H))/H*TOP
    A, E = np.meshgrid(az, el); D = np.stack([np.cos(A)*np.cos(E), np.sin(E), np.sin(A)*np.cos(E)], -1).astype(np.float32)
    T = np.ones(A.shape, np.float32); L = np.zeros_like(T); S = np.zeros_like(T); jit = rs.rand(*A.shape).astype(np.float32)
    ce = np.maximum(np.cos(E), .32)
    for i in range(NS):
        t = (48+(i+jit)*STEP)/ce; act = T > .02
        if not act.any(): break
        p = D[act]*t[act][:, None]; r = dens(p); m = r > .01
        if not m.any(): continue
        q = p[m]; sh = np.zeros(len(q), np.float32)
        for k in (1.5, 4, 8.5, 16): sh += dens(q+sun*k)*(1.4 if k < 3 else 3.2 if k < 6 else 5 if k < 12 else 7)
        li = np.exp(-sh*.30); sk = np.clip((q[:, 1]-4)/46, 0, 1)
        a = 1-np.exp(-r[m]*STEP*.62); idx = np.argwhere(act)[m]; j = (idx[:, 0], idx[:, 1])
        w = T[j]*a; L[j] += w*li; S[j] += w*sk; T[j] *= 1-a
    al = 1-T; e = np.maximum(al, 1e-3)
    img[:, x0:x0+64] = np.stack([np.clip(L/e, 0, 1)*255, np.clip(S/e, 0, 1)*255, np.clip(4*al*(1-al), 0, 1)*255, al*255], -1)
    print(x0, end=' ', flush=True)
im = Image.fromarray(img)
if SC == 1: im = im.resize((2048, 512), Image.LANCZOS)
im.save(out, quality=82, method=6, exact=True)
