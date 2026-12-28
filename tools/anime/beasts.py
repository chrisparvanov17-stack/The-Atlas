"""Paints the monsters again in the anime style: flat clear colours, soft folds, smaller pictures. Shapes and joints stay as they are.
Usage: python3 -I beasts.py <in folder> <out folder> [names ...]     uses paint() of repaint.py next to it"""
import sys, os, io, json, struct, importlib.util, numpy as np, cv2
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
SRC, OUT = sys.argv[1:3]; NAMES = sys.argv[3:] or 'bat crab golem helm mush slime spider tangle tome treant weigher wisp'.split()
# grey stone, fur and shell get a colour of their own: hue 0-179, how strong, how much lighter
TINT = {'bat': (122, 95, 1.1), 'crab': (9, 150, 1.12), 'golem': (108, 62, 1.12), 'helm': (92, 95, 1.18), 'mush': (4, 150, 1.05), 'spider': (133, 95, 1.1), 'tangle': (14, 105, 1.12), 'tome': (140, 80, 1.1), 'treant': (13, 120, 1.15), 'weigher': (107, 90, 1.15)}
def paint():
    a = sys.argv; sys.argv = [a[0], '', '']; s = importlib.util.spec_from_file_location('repaint', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'repaint.py')); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = a; return m
def one(n):
    R = paint(); raw = open(f'{SRC}/{n}.glb', 'rb').read(); k = struct.unpack_from('<I', raw, 12)[0]; j = json.loads(raw[20:20+k]); d = raw[28+k:]; new = {}
    for im in j['images']:
        v = j['bufferViews'][im['bufferView']]; p = Image.open(io.BytesIO(d[v.get('byteOffset', 0):][:v['byteLength']])).convert('RGB'); half = (max(512, p.width//2),)*2
        if im['name'] == 'col':
            q = R.paint(p); h = cv2.cvtColor(np.asarray(q), cv2.COLOR_RGB2HSV).astype('f4'); h[..., 1] = np.clip(h[..., 1]*1.25, 0, 235); h[..., 2] = 255*np.clip(h[..., 2]/255, 0, 1)**.88
            if n in TINT:
                hue, sat, up = TINT[n]; g = np.clip((95-h[..., 1])/60, 0, 1)*np.clip(h[..., 2]/50, 0, 1); c = cv2.cvtColor(np.dstack([np.full_like(g, hue), np.full_like(g, sat), np.clip(h[..., 2]*up, 0, 250)]).astype('u1'), cv2.COLOR_HSV2RGB).astype('f4')
                a = cv2.cvtColor(h.astype('u1'), cv2.COLOR_HSV2RGB).astype('f4'); h = cv2.cvtColor((a+(c-a)*g[..., None]).clip(0, 255).astype('u1'), cv2.COLOR_RGB2HSV).astype('f4')
            b = R.webp(Image.fromarray(cv2.cvtColor(h.astype('u1'), cv2.COLOR_HSV2RGB)), 84)
        elif im['name'] == 'nor': b = R.webp(p.resize(half, Image.LANCZOS), 78)
        else:
            # red = hollows: only the deep ones stay, soft; blue (what takes the colour, what glows) is left alone
            a = np.asarray(p.resize(half, Image.LANCZOS)).copy(); r = cv2.GaussianBlur(a[..., 0].astype('f4'), (0, 0), half[0]/256); a[..., 0] = np.clip(90+r*.75, 0, 255); b = R.webp(Image.fromarray(a), 82)
        new[im['bufferView']] = b
    blob = bytearray()
    for i, v in enumerate(j['bufferViews']):
        while len(blob) % 4: blob.append(0)
        b = new.get(i) or d[v.get('byteOffset', 0):][:v['byteLength']]; v['byteOffset'] = len(blob); v['byteLength'] = len(b); blob += b
    while len(blob) % 4: blob.append(0)
    j['buffers'] = [{'byteLength': len(blob)}]; J = json.dumps(j, separators=(',', ':')).encode(); J += b' '*(-len(J) % 4)
    o = struct.pack('<III', 0x46546C67, 2, 28+len(J)+len(blob))+struct.pack('<II', len(J), 0x4E4F534A)+J+struct.pack('<II', len(blob), 0x004E4942)+blob
    open(f'{OUT}/{n}.glb', 'wb').write(o); return n, len(raw), len(o)
if __name__ == '__main__':
    cv2.setNumThreads(1)
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(one, NAMES): print(*r)
