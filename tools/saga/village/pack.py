import os,numpy as np
from PIL import Image,ImageFilter
D=dict(plaster=(200,190,168),planks=(120,96,70),beam=(96,72,52),cobble=(118,120,124),stone=(140,134,126),clay=(172,100,70),rock=(104,112,126),earth=(92,80,64),cloth=(150,50,44))
for k,c in D.items():
    f=f'/tmp/art/out/t_{k}.png';o=f'/home/user/The-Atlas/saga/art/vil/{k}.webp'
    if os.path.exists(f):
        a=np.asarray(Image.open(f).convert('RGB')).astype(float);n=a.shape[0];w=n//8
        # make it repeat: the edges melt into the picture moved by half
        for ax in(0,1):
            b=np.roll(a,n//2,ax);t=np.minimum(np.arange(n),n-1-np.arange(n))/w;t=np.clip(t,0,1);t=t*t*(3-2*t);t=t[:,None,None] if ax==0 else t[None,:,None];a=a*t+b*(1-t)
        im=Image.fromarray(a.clip(0,255).astype('uint8'))
    else:
        r=np.random.default_rng(1);z=sum(np.asarray(Image.fromarray((r.random((s,s))*255).astype('uint8')).resize((512,512),3)).astype(float)/255*w for s,w in((8,.4),(32,.35),(128,.25)));im=Image.fromarray((np.array(c)*(.55+.9*z[...,None])).clip(0,255).astype('uint8'));print('stand-in',k)
    im.save(o,quality=86)
