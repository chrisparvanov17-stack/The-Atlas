# repaint cloth, boots, face stubble
def rd(n):return np.asarray(Image.open(S+n+'.png').convert('RGB')).astype('f4')/255
from scipy.ndimage import gaussian_filter as GF
c=rd('body_color');nz=rd('body_normal');lum=c.mean(2);H_,W_=lum.shape;yy,xx=np.mgrid[0:H_,0:W_]/H_
hsv=c.max(2)-c.min(2);skin=(yy>.83)&((xx<.245)|(xx>.755));legs=(yy<.455)&((xx<.31)|(xx>.7));shoe=((yy>.70)&(xx>.2)&(xx<.42)|(yy>.70)&(xx>.58)&(xx<.8))&~skin
sw=~skin&~legs&~shoe;nn=paint.noise(H_//4,W_//4,30,5).repeat(4,0).repeat(4,1)[...,None]
o2=c.copy();L=lum/ max(.01,np.median(lum[sw&(lum>.2)]));o2[sw]=(np.array(paint.hx('#4c4238'))*L[...,None]*(.6+.7*nn))[sw]
o2[legs]=(np.array(paint.hx('#3a322b'))*(.35+lum[...,None]*5)*(.6+.7*nn))[legs]
q=paint.K((W_/2000,H_/2000),2000);q.leather('#3a2418');o2[shoe]=(q.C*(.75+.6*nn))[shoe[:q.h,:q.w]] if q.C.shape[:2]==c.shape[:2] else np.array(paint.hx('#3a2418'))
sf=np.stack([GF(nz[...,i],9) for i in range(3)],2);nz[shoe]=sf[shoe]
dirt=GF((paint.noise(H_//4,W_//4,14,4)>.62).astype('f4'),1.5).repeat(4,0).repeat(4,1)[...,None]
o2[skin]=(c*[.80,.72,.66]*(1-.35*dirt))[skin];sv('b_col',o2);sv('b_nor',nz)
h=rd('head_color');yy,xx=np.mgrid[0:2048,0:2048]/2048.
k=2048;P=lambda cx,cy,rx,ry:np.exp(-(((xx-cx)/rx)**2+((yy-cy)/ry)**2)**1.6)
# stubble: thousands of short dark hairs where a beard grows
jaw=np.clip(P(.5,.47,.2,.075)+P(.5,.366,.066,.013)*.75+P(.33,.40,.045,.09)*.8+P(.67,.40,.045,.09)*.8,0,1);lips=np.exp(-(((xx-.5)/.062)**2+((yy-.402)/.022)**2)**3);jaw*=1-lips;jaw*=np.clip((yy-.352)/.012,0,1)
r2=np.random.default_rng(5);im=np.zeros((k,k),'f4');N_=52000;ry=r2.uniform(.33,.60,N_)*k;rx=r2.uniform(.24,.76,N_)*k;keep=r2.random(N_)<jaw[ry.astype(int),rx.astype(int)];ry,rx=ry[keep],rx[keep];an=r2.normal(0,.35,len(rx))+(rx/k-.5)*2.2;le=r2.uniform(6,15,len(rx))
for t in np.linspace(0,1,16):
    X=(rx+np.sin(an)*le*t).astype(int)%k;Y=(ry+np.cos(an)*le*t).astype(int)%k;im[Y,X]=np.maximum(im[Y,X],1-.5*t)
im=GF(im,.55)*1.35;sh=GF(jaw,20)*.34
h=h*np.array([.86,.79,.74]);h=h*(1-sh[...,None]*[.75,.8,.8]);h=h*(1-np.clip(im,0,1)[...,None]*.82)+np.array(paint.hx('#21150f'))*np.clip(im,0,1)[...,None]*.82
# tired, weathered skin: darker eye sockets, a little soot, an old scar over the brow and cheek
face=P(.5,.33,.2,.2);h*=1-(P(.44,.283,.05,.03)+P(.56,.283,.05,.03))[...,None]*[.14,.18,.18]
d=paint.noise(512,512,16,5).repeat(4,0).repeat(4,1);h*=1-(np.clip((d-.55)*3,0,1)*face*.13)[...,None]
t=np.clip((yy-.225)/.13,0,1);cx=.585+.014*t+.002*np.sin(t*9);s=np.exp(-((xx-cx)/.0021)**2)*(yy>.225)*(yy<.355)*(1-((yy>.262)&(yy<.297)));h=h*(1-s[...,None]*.6)+np.array([.62,.36,.31])*s[...,None]*.6

# thicker hairline: long strands swept back over the light strip above the forehead
hm=np.zeros((k,k),'f4');N_=5200;a=r2.uniform(-1,1,N_);x0=(.5+a*.15)*k;y0=(.112+.085*np.abs(a)**2.2+r2.normal(0,.010,N_))*k
for t in np.linspace(0,1,70):
    X=(x0+a*95*t+np.sin(t*3+a*9)*4).astype(int)%k;Y=(y0-100*t+18*t*t).astype(int);q=(Y>0);hm[Y[q],X[q]]=np.maximum(hm[Y[q],X[q]],1-abs(t-.45)*1.1)
hm=np.clip(GF(hm,.7)*1.5,0,1)[...,None];sh=np.clip(GF(hm[...,0],7)*1.1,0,.85)[...,None];h=h*(1-sh)+np.array(paint.hx('#1c130d'))*sh;h=h*(1-hm*.85)+np.array(paint.hx('#3a271a'))*(.5+.8*r2.random((k,k,1)))*hm*.85
sv('h_col',h);hs=np.asarray(Image.open(S+'opacity_color.png').convert('RGBA')).astype('f4')/255;hs[...,:3]=np.clip(hs[...,:3]*.8,0,1);sv('hair',hs)
