"""Paints the two horses again in the anime style: clean coat, clear cloth. Usage: python3 -I horses.py <in folder> <out folder>"""
import sys, os, importlib.util, numpy as np, cv2
from PIL import Image
SRC, OUT = sys.argv[1:3]; sys.argv = [sys.argv[0], '', '']
s = importlib.util.spec_from_file_location('repaint', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'repaint.py')); R = importlib.util.module_from_spec(s); s.loader.exec_module(R)
for n in ('snow', 'amber'):
    h = cv2.cvtColor(np.asarray(R.paint(Image.open(f'{SRC}/horse_{n}.webp').convert('RGB'))), cv2.COLOR_RGB2HSV).astype('f4')
    h[..., 1] = np.clip(h[..., 1]*(1.15 if n == 'snow' else .92), 0, 230); h[..., 2] = 255*(h[..., 2]/255)**(.62 if n == 'snow' else .68)
    if n == 'snow': grey = h[..., 1] < 45; h[..., 0][grey] = 112; h[..., 1][grey] = np.clip((250-h[..., 2][grey])*.75, 6, 80)
    open(f'{OUT}/horse_{n}.webp', 'wb').write(R.webp(Image.fromarray(cv2.cvtColor(h.astype('u1'), cv2.COLOR_HSV2RGB)), 86))
