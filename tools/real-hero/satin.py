"""python satin.py [--pic]: the pink satin dress with ruffles (hero `satin`), written to /tmp/h/satin/satin.glb.
Unlike the others it is drawn straight on the women's body, because arms, shoulders and legs are bare and the skirt is real
cloth: Blender lets it fall over a bell shape. Closed shorts are part of the dress, so nothing shows when the hero runs or falls.
Prints LIFT, how far the heels raise the hero: it belongs in FILES of nikol-real.js."""
import sys,os,time,math;sys.path.insert(0,'/home/user/hero3d/mk');sys.path.append('/home/user/hero3d')
import numpy as np,bpy,bmesh;t0=time.time()
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as GF,gaussian_filter1d as g1
from mathutils import Vector,Matrix
import geo,fit,paint,skin,hair;from kit import Kit;from geo import sm,torso,tpos,limb,add;from PIL import Image
PI=math.pi;NAME='satin';OUT=f'/tmp/h/{NAME}/';os.makedirs(OUT,exist_ok=True);SZ=2048;tick=lambda s:print(f'{time.time()-t0:5.1f}',s,flush=True)
HD='Professions/Sports_Female_01';fit.BASE['f']=HD
H=dict(sex='f',head=HD,lips='#b8525e',tone=(.93,.80,.735),hairc='#1f1410',tired=.35,soot=0,hairline=[(0,372),(80,380),(150,352),(182,290),(212,276),(246,284),(276,240),(300,186),(338,146),(392,118),(450,108),(512,118),(560,146),(596,188),(622,240),(650,284),(690,277),(716,290),(748,350),(820,380),(900,372),(900,0),(0,0)])
paint.PAL.update(hair='#261914',gem='#e88ab0',steel='#e4e2e6',gold='#e4e2e6')
o,a=fit.person('f',HD);V=fit.verts(o);gn=[g.name for g in o.vertex_groups]
def wof(*q):
    w=np.zeros(len(V))
    for v in o.data.vertices:
        for g in v.groups:
            if any(x in gn[g.group] for x in q):w[v.index]+=g.weight
    return w
def move(D):
    """moves the body and every face shape by D"""
    global V
    D=D@np.linalg.inv(np.array(o.matrix_world))[:3,:3].T
    for c in [kb.data for kb in o.data.shape_keys.key_blocks]+[o.data.vertices]:b=np.empty(len(D)*3);c.foreach_get('co',b);c.foreach_set('co',(b.reshape(-1,3)+D).ravel())
    o.data.update();V=fit.verts(o)
def cut(bad,ctx='FACES'):
    bm=bmesh.new();bm.from_mesh(o.data);lay=bm.loops.layers.uv.active;f=[q for q in bm.faces if bad(q,lay)];bmesh.ops.delete(bm,geom=f,context='FACES_ONLY');bm.to_mesh(o.data);bm.free();return len(f)
# the swimsuit this body comes with is taken off; where its straps ran the skin has gaps, closed by `under` below
uvd=o.data.uv_layers.active.data;tx=skin.rd(fit.tex(HD,'body_color'),1024)
def suit(p):
    """anything on the upper body that has no skin colour in the picture"""
    if p.material_index or np.mean([V[v][2] for v in p.vertices])<1.1:return False
    q=[tx[int(np.clip((1-uvd[i].uv[1])*1023,0,1023)),int(np.clip(uvd[i].uv[0]*1023,0,1023))] for i in p.loop_indices];q.append(tx[int(np.clip((1-np.mean([uvd[i].uv[1] for i in p.loop_indices]))*1023,0,1023)),int(np.clip(np.mean([uvd[i].uv[0] for i in p.loop_indices])*1023,0,1023))]);return any(c[0]<.35 or c[1]<c[2]+.02 or c[1]<.5*c[0] for c in q)
T0=geo.tree(o,V);SPS={p.index for p in o.data.polygons if suit(p)}      # T0 keeps the full figure, for the shape of the corset
print('swimsuit faces off',cut(lambda f,l:f.index in SPS));SKIN=geo.tree(o,V,(0,1))
# ---- the head's bun is pressed back to a plain skull
hc=np.array([0,-.01,V[V[:,2]>1.6][:,2].max()-.115]);hw=np.zeros(len(V),bool)
for p in o.data.polygons:
    if p.material_index==1:hw[list(p.vertices)]=1
d=V-hc;m=np.clip((d[:,1]-.03)/.03,0,1)*np.clip((d[:,2]+.045)/.03,0,1)*hw;r=np.sqrt((d[:,0]/.082)**2+(d[:,1]/.112)**2+(np.maximum(d[:,2],0)/.114)**2);move(d*(-(1-1/np.maximum(r,1))*m)[:,None])
# ---- feet in heels: turned down at the ankle, toes flat
AL=math.radians(25)
def rotx(P,c,q):
    y,z=P[:,1]-c[1],P[:,2]-c[2];return np.stack([P[:,0],c[1]+y*np.cos(q)-z*np.sin(q),c[2]+y*np.sin(q)+z*np.cos(q)],1)
D=np.zeros_like(V)
for s in(-1,1):
    m=(V[:,0]*s>0)&(V[:,2]<.2);Q=V[m];an=np.array([.118*s,.063,.100]);k=sm(.150,.075,Q[:,2]);ball=np.array([[0,-.052,.012]]);tq=sm(-.040,-.066,Q[:,1]);P=rotx(Q,ball[0],-AL*tq);D[m]=rotx(P,an,AL*k)-Q
move(D);ft=V[V[:,2]<.09];SOLE=.0075;LIFT=-V[:,2].min()+SOLE;print('LIFT %.4f'%LIFT)
k=Kit(o,V,a,lambda P:P,'f');T=geo.tree(o,V);J=dict(zip(fit.J,fit.joints(a)));PP=geo.PARTS;PP.clear();tick('body')
th=np.linspace(-PI,PI,73);N=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9);rng=np.random.default_rng(5)
def piece(n,P,p,w,**q):x=add(n,P,p,w=w,**q);return x
# ---- corset: straight across at the top, a point at the waist
zlow=lambda t:1.082-.062*np.clip(1-np.abs(t)/.62,0,1)**1.15;ztop=lambda t:1.335+.004*np.cos(t)
zz=np.linspace(1.36,.99,34);RR=torso(T0,zz,th,0,cl=.152,sg=(1.6,2.2));RR=np.where(zz[:,None]>1.24,g1(np.maximum(RR,.0),2.,axis=0),RR)
def rad(z,t):
    """how far the body reaches at this height, all the way round"""
    from scipy.ndimage import map_coordinates as mc
    return mc(RR,[np.clip((zz[0]-np.asarray(z))/(zz[0]-zz[-1])*33,0,33),(np.asarray(t)+PI)/(2*PI)*72],order=1)
u=np.linspace(0,1,20)[:,None];Z=ztop(th)[None]*(1-u)+zlow(th)[None]*u;R=rad(Z,np.repeat(th[None],20,0));sn=1-.055*np.exp(-((Z-1.12)/.05)**2);R=R*sn+.0085;R[-1]+=.002;P=tpos(R,Z,th);P[:,-1]=P[:,0];P=np.concatenate([P,(P[-1]*[.95,.95,1]+[0,0,.004])[None]]);piece('corset',P,'corset','trunk',wh=(.80,.27),dens=1.15)
# ---- skirt: broad soft folds that open from the waist, the edge rolling in and out
def folds(n,loops,seed,var=.5):
    """the way round the hem: no two folds are equally wide or deep"""
    r=np.random.default_rng(seed);w=1+var*r.uniform(-1,1,loops);w/=w.sum();e=np.concatenate([[0],np.cumsum(w)]);x=np.linspace(0,1,n);i=np.clip(np.searchsorted(e,x,'right')-1,0,loops-1);d=1+.45*r.uniform(-1,1,loops);d=g1(np.interp(x,np.concatenate([(e[:-1]+e[1:])/2-1,(e[:-1]+e[1:])/2,(e[:-1]+e[1:])/2+1]),np.tile(d,3)),2,mode='wrap');return 2*PI*(i+(x-e[i])/w[i]),d
def skirt(L,loops,seed,n,m,flare,amp,s0=0.,inside=0.):
    t=np.linspace(-PI,PI,n);s=np.linspace(s0,1,m)[:,None];ph,dp=folds(n,loops,seed);ph=ph[None]+.35*np.sin(3*t+seed)[None]*s*np.sin(t)[None]**2;ph2,d2=folds(n,loops*2+3,seed+5,.6);z0=zlow(t)[None]+.012;r0=rad(z0[0],t)[None]*.930+.003
    pr=1.12*s**.70-.12*s**2.2;A=amp*dp[None]*np.clip(s/.92,0,1)**.95;w=np.sin(ph)+.14*np.sin(2*ph+1);R=r0+flare*pr*(1+.05*np.sin(2*t+.6))+A*w+.0045*np.sin(ph2)[None]*d2[None]*np.exp(-((s-.22)/.22)**2)+.010*np.sin(ph*.5+4*s+seed)*s*(1-s)*2-inside
    a_=t[None]+.34*A*np.sin(2*ph+.4)/np.maximum(R,.1);y=z0-L*s*(1-.10*np.clip(1-s,0,1))-.010*s**2*np.cos(ph+.5)+.012*s**2*np.sin(3*t+1);P=np.stack([R*np.sin(a_),-R*np.cos(a_),y],2);P[:,-1]=P[:,0];return P
piece('skirt',skirt(.385,10,3,235,20,.335,.047),'satinskirt','skirt',wh=(1.9,.42),dens=.62)
piece('lining',skirt(.402,10,3,157,6,.330,.045,s0=.62,inside=.010),'organza','skirt',wh=(1.2,.18),dens=.5)
tick('cloth')
# ---- ruffles
def meander(n,loops,seed):
    r=np.random.default_rng(seed);f=np.clip(1+.38*g1(r.normal(size=n),n/loops*.6,mode='wrap')*math.sqrt(n/loops),.45,1.6);p=np.cumsum(f);return (p-p[0])/(p[-1]-p[0])*2*PI*loops,1+.30*np.sin(np.linspace(0,2*PI,n)*3+seed)
def ruffle(name,B,Nn,Dn,W,A,loops,seed,out=.5,curl=.50,rows=7,rise=0.,paint_='organza',w='trunk',mirror=False,ends=0):
    """a gathered strip: sewn on along B, loose edge swinging in and out"""
    n=len(B);ph,va=meander(n,loops,seed);Tn=N(np.gradient(B,axis=0));t=np.linspace(0,1,rows);e=np.ones(n) if not ends else np.clip(np.minimum(np.linspace(0,ends,n),np.linspace(ends,0,n)),.15,1);P=[]
    for q in t:
        k_=q**.85;x=(A*va*e)[:,None];P.append(B+Nn*((out*W*np.sin(q*1.9)/1.0)*e)[:,None]+Dn*((W*(q**1.15)*(1+.12*np.sin(ph*.5+seed))-rise*math.sin(min(1,q*1.6)*PI))*e)[:,None]+Nn*x*k_*np.sin(ph)[:,None]+Tn*x*curl*k_*np.sin(2*ph)[:,None]-Dn*x*.70*k_*np.sin(ph+.35)[:,None])
    return piece(name,np.array(P),paint_,w,mirror=mirror,dens=.62,wh=(n*.0062,W*1.25))
tc=np.linspace(-PI,PI,265);dn=np.array([0,0,-1.])
def ringat(z,off):
    zc=z+.004*np.cos(tc);r=rad(zc,tc)+off;B=np.stack([r*np.sin(tc),-r*np.cos(tc),zc],1);B=g1(B,1.5,axis=0,mode='wrap') if 0 else B;return B,np.stack([np.sin(tc),-np.cos(tc),0*tc],1),np.repeat(dn[None],len(tc),0)
ruffle('ruf0',*ringat(1.332,.008),.056,.0185,12,1,out=.90,rise=.016);ruffle('ruf1',*ringat(1.308,.010),.062,.0200,12,2,out=.92);ruffle('ruf2',*ringat(1.278,.010),.058,.0195,13,3,out=.80)
# round the upper arm, just under the shoulder
A_,B_=J['L UpperArm'],J['L Forearm'];ax=N(B_-A_);up=N(np.array([.7,0,.7])-ax*(np.array([.7,0,.7])@ax));sd=np.cross(ax,up);TB=geo.tree(o,V,(0,))
def armring(t,off,n=121):
    q=np.linspace(-PI,PI,n);c=A_+ax*np.linalg.norm(B_-A_)*t;di=np.cos(q)[:,None]*up+np.sin(q)[:,None]*sd;r=np.minimum(geo.ring(TB,c,di,.075),.075);r=g1(r,4,mode='wrap')+off;r[-1]=r[0];return c+di*r[:,None],di,np.repeat(ax[None],n,0)
for i,(t,W,A,l,s) in enumerate(((.12,.064,.0200,6,4),(.24,.064,.0210,7,5),(.36,.058,.0195,7,6))):ruffle('arm%d'%i,*armring(t,.007),W,A,l,s,out=1.0-.1*i,rise=.012 if i==0 else 0,w='uparm',mirror=True)
# the band below them, so no gap shows between arm and dress
q=np.linspace(-PI,PI,33);piece('armband',np.array([armring(t,.0045+.002*math.sin(j*1.5),33)[0] for j,t in enumerate((.10,.18,.28,.38,.46))]),'satin','uparm',mirror=True,wh=(.34,.10),dens=.6)
def rosette(name,c,n,r,turns,seed,w,mirror=False,h=.026,sq=1.):
    """a ruffle rolled up into a rose"""
    c=np.array(c,float);n=N(np.array(n,float));x=N(np.cross([0,0,1.],n));y=np.cross(n,x);m_=int(turns*26);q=np.linspace(0,1,m_);an=q*turns*2*PI+seed;rr=.004+(r-.004)*q**.85;P=[]
    for t in np.linspace(0,1,5):
        fl=rr+t*(.012+.014*q)+.0065*t*np.sin(an*1.6+seed);hh=h*(1-.45*q)*t-.004*(1-t)+.004*t*np.sin(an*2.1);P.append(c+x*(fl*np.cos(an))[:,None]+y*(fl*np.sin(an)*sq)[:,None]+n*hh[:,None])
    piece(name,np.array(P),'organza',w,mirror=mirror,dens=.62,wh=(m_*.0055,.032))
def onchest(t,z,o_=.016):r=float(rad([z],[t])[0])+o_;return (r*math.sin(t),-r*math.cos(t),z),(math.sin(t),-math.cos(t),.12)
for i,(t,z,r) in enumerate(((0.02,1.296,.033),(.36,1.313,.030),(-.33,1.306,.034),(.66,1.290,.034),(-.70,1.312,.031),(1.02,1.312,.033),(-1.04,1.290,.034),(2.2,1.300,.032),(-2.2,1.300,.032),(2.75,1.304,.033),(-2.8,1.298,.034))):rosette('ros%d'%i,*onchest(t,z,.020),r,1.75+.25*(i%3),i*1.3,'trunk',h=.024,sq=.86)
def onarm(t,q,off=.016):c=A_+ax*np.linalg.norm(B_-A_)*t;di=math.cos(q)*up+math.sin(q)*sd;return c+di*(.052+off),di+ax*.25
for i,(t,q,r) in enumerate(((.20,.95,.034),(.30,.10,.034),(.22,-.80,.033),(.36,-1.6,.031),(.36,1.8,.032))):rosette('rar%d'%i,*onarm(t,q,.020),r,1.75+.25*(i%2),i*2.1,'uparm',mirror=True,h=.024,sq=.9)
tick('ruffles')
# ---- shoes: thin soles, a slim heel, straps and butterflies
FT=[geo.tree(o,V,(0,))];LF=V[(V[:,0]>0)&(V[:,2]<.10)];ys=np.linspace(LF[:,1].min()-.004,LF[:,1].max()+.002,24);mn=[];x0=[];x1=[]
for y in ys:
    q=LF[np.abs(LF[:,1]-y)<.010];q=q if len(q) else LF[np.argsort(np.abs(LF[:,1]-y))[:6]];lo=q[:,2].min();b=q[q[:,2]<lo+.022];mn.append(lo);x0.append(b[:,0].min());x1.append(b[:,0].max())
mn,x0,x1=[g1(np.array(q),1.2,mode='nearest') for q in(mn,x0,x1)];e=np.sqrt(np.clip(1-np.abs(np.linspace(-1,1,24))**5,0,1))*.9+.1;xm=(x0+x1)/2;hw=((x1-x0)/2+.0025)*e;ground=-LIFT
sec=[(-1,.15),(-1.0,.65),(-.93,1),(0,1),(.93,1),(1.0,.65),(1,.15),(.93,0),(0,0),(-.93,0),(-1,.15)];bot=np.maximum(mn-SOLE,ground);P=np.array([[[xm[i]+hw[i]*c,ys[i],bot[i]+(mn[i]+.0012-bot[i])*(h)] for c,h in sec] for i in range(24)]);cp=lambda i,dy:(P[i].mean(0)+[0,dy,0])[None]+(P[i]-P[i].mean(0))*.02;P=np.concatenate([cp(0,-.002)[None],P,cp(-1,.002)[None]]);piece('sole',P,'whiteleather','foot',mirror=True,wh=(.10,.26),dens=.6)
hy=ys[-1]-.030;hi=int(np.argmin(np.abs(ys-hy)));s=np.linspace(0,1,9);hr=np.interp(s,[0,.12,.45,.85,1],[.020,.0145,.0065,.0055,.0068]);q=np.linspace(-PI,PI,13);P=np.array([[[xm[hi]+hr[i]*math.sin(x),hy+.006*math.sin(s[i]*PI)*0+.012*(1-s[i])*0-.004*s[i]+hr[i]*1.05*math.cos(x),bot[hi]+.003+(ground-bot[hi]-.003)*s[i]] for x in q] for i in range(9)]);P=np.concatenate([P,(P[-1]*[0,0,1]+[xm[hi],hy-.004,0])[None]]);piece('heel',P,'whiteleather','foot',mirror=True,wh=(.06,.07),dens=.6)
def strap(name,c,nr,wd=.0052,arc=(-PI,PI),n=27,front=(0,-1,0)):
    c=np.array(c,float);nr=N(np.array(nr,float));f=np.array(front,float);f=N(f-nr*(f@nr));s_=np.cross(nr,f);q=np.linspace(*arc,n);di=np.cos(q)[:,None]*f+np.sin(q)[:,None]*s_;r=np.minimum(geo.ring(FT[0],c,di,.075),.075);r=np.maximum(r,g1(r,1.2,mode='wrap' if arc==(-PI,PI) else 'nearest'));P=np.array([c+nr*wd*b+di*(r+h)[:,None] for b,h in((-.55,-.0004),(-.3,.0036),(.3,.0036),(.55,-.0004))]);
    if arc==(-PI,PI):P[:,-1]=P[:,0]
    piece(name,P,'whiteleather','foot',mirror=True,wh=(.22,.010),share='strap');return lambda z:(c+(math.cos(z)*f+math.sin(z)*s_)*(np.interp(z,q,r)+.003),math.cos(z)*f+math.sin(z)*s_)
fz=lambda x,y:max(v for v in[(lambda h:h[0].z if h[0] is not None else -9)(FT[0].ray_cast(Vector((x,y,.3)),Vector((0,0,-1)),.6))])
iy=lambda y:int(np.argmin(np.abs(ys-y)));an=J['L Foot'];s1=strap('sankle',(an[0]-.001,an[1]+.004,.128),(0,-.10,1));ytoe=ys[0]+.052;i1=iy(ytoe);zt=mn[i1]+.012;s2=strap('stoe1',(xm[i1],ytoe,zt),(.30,-1,.25),arc=(-1.75,1.75),front=(0,0,1));s3=strap('stoe2',(xm[i1],ytoe+.006,zt),(-.38,-1,.15),arc=(-1.75,1.75),front=(0,0,1));ym=ys[0]+.118;i2=iy(ym);s4=strap('smid',(xm[i2],ym,mn[i2]+.018),(.20,-.85,-.60),arc=(-2.0,2.0),front=(0,0,1))
# the thin line that joins the straps along the outside and round the heel
hb=(xm[-1],ys[-1]-.006,mn[-2]+.052);s5=strap('sheel',(an[0],an[1]-.004,.055),(0,-.62,1),arc=(1.2,2*PI-1.2))
def butterfly(name,c,n,size,roll,open_=.55):
    c=np.array(c,float);n=N(np.array(n,float));x=N(np.cross([.12,.2,1.],n));y=np.cross(n,x);x,y=x*math.cos(roll)+y*math.sin(roll),-x*math.sin(roll)+y*math.cos(roll)
    for g_,(a0,a1,L) in enumerate(((.15,1.35,1.),(-1.15,.05,.78))):
        for sd_ in(-1,1):
            an_=np.linspace(a0,a1,9);r=np.linspace(0,1,5);e=L*size*(.55+.45*np.sin((an_-a0)/(a1-a0)*PI)**.7)*(1+.06*np.cos((an_-a0)*14));P=[]
            for q in r:v=q*e;hx=v*np.cos(an_);P.append(c+n*(.0015+hx*math.sin(open_)+.0012*np.sin(q*3))[:,None]+x*(sd_*hx*math.cos(open_))[:,None]+y*(v*np.sin(an_))[:,None])
            piece(f'{name}{g_}{sd_}',np.array(P),'butterfly','foot',mirror=True,wh=(.03,.03),share='butterfly')
    t=np.linspace(0,1,6);b=np.linspace(-PI,PI,7);piece(name+'b',np.array([[c+y*size*(z-.45)*1.0+n*.003+(x*math.cos(w)+n*math.sin(w))*.0014*math.sin(PI*(z*.9+.05)) for w in b] for z in t]),'silver','foot',mirror=True,wh=(.02,.02),share='silverbit')
for i,(f,z,sz,ro,op) in enumerate(((s2,-.62,.0165,.5,.7),(s3,.42,.0185,-.4,.6),(s4,.85,.0180,.2,.5),(s5,2.05,.0200,.3,.35))):butterfly('bf%d'%i,*f(z),sz,ro,op)
tick('shoes')
# ---- earrings: a square of crystals, five rods and a pearl; hanging from the lobe
HV=V[(V[:,0]>.060)&(V[:,2]>hc[2]-.085)&(V[:,2]<hc[2]-.02)];ear=HV[HV[:,0]>HV[:,0].max()-.016];lob=ear[np.argmin(ear[:,2])];print('ear lobe',lob.round(3),'head',hc.round(3));E0=lob+[.004,-.004,.004]
def ball(name,c,r,p,w,mirror=True,sq=(1,1,1),n=9,**q):
    a_=np.linspace(0,PI,6);b=np.linspace(-PI,PI,n);piece(name,np.array([[np.array(c)+r*np.array([math.sin(i)*math.cos(j)*sq[0],math.sin(i)*math.sin(j)*sq[1],math.cos(i)*sq[2]]) for j in b] for i in a_]),p,w,mirror=mirror,wh=(.03,.02),**q)
ball('ear0',E0+[0,0,.002],.0052,'crystal','head',share='crystal')
for i in(-1,1):ball('ear1%d'%i,E0+[.003+i*.0050,-i*.0050,-.0075],.0052,'crystal','head',sq=(.7,1,.85),n=5,share='crystal')
for i in range(5):
    y=(i-2)*.0046;Lr=.046+.005*(2-abs(i-2));q=np.linspace(-PI,PI,6);piece('rod%d'%i,np.array([[E0+[.003+y*.72*(1+.2*z)+.0013*math.cos(x),-y*.72*(1+.2*z)+.0013*math.sin(x),-.0105-Lr*z] for x in q] for z in(0,.5,1)]),'silver','head',mirror=True,wh=(.02,.02),share='silverbit');ball('rb%d'%i,E0+[.003+y*.86,-y*.86,-.0115-Lr],.0027,'crystal','head',n=5,share='crystal')
ball('pearl',E0+[.003,0,-.0740],.0052,'pearl','head');ball('pearl2',E0+[.003,0,-.0670],.0025,'crystal','head',n=5,share='crystal')
f0,f1=[np.array(a.matrix_world@a.data.bones['Bip01 L Finger'+q].head_local) for q in('2','21')];fd=N(f1-f0);u1=N(np.cross(fd,[0,1,0]));u2=np.cross(fd,u1);q=np.linspace(-PI,PI,15);piece('ringf',np.array([[f0+(f1-f0)*.62+fd*h+(u1*math.cos(x)+u2*math.sin(x))*(.0098+rr) for x in q] for h,rr in((-.0022,0),(-.001,.0012),(.001,.0012),(.0022,0))]),'silver','ring',wh=(.02,.02),share='silverbit')
# ---- hair: smooth to a high ponytail
k.hc=hc;r=np.random.default_rng(13);TIE=hc+[0,.076,.102]
def line(az):a_=abs((az+PI)%(2*PI)-PI);return float(np.interp(a_,[0,.55,.95,1.25,1.7,2.3,PI],[.74,.80,1.02,1.34,1.60,1.95,2.0]))
def comb(n):
    """thin strands lying flat, so the painted hair below gets depth but stays smooth"""
    q=N(TIE-hc)
    for _ in range(n):
        az=r.uniform(-PI,PI);p=line(az)*math.sqrt(r.uniform(.2,.66));P0=hair.lift(k,[az],[p],[.0])[0];v=N(P0-hc);w=math.acos(np.clip(v@q,-1,1));t=np.linspace(0,1,9);U=N((np.sin((1-t)*w)[:,None]*v+np.sin(t*w)[:,None]*q)/max(math.sin(w),.05));P=hair.lift(k,np.arctan2(U[:,0],-U[:,1]),np.arccos(np.clip(U[:,2],-1,1)),.0012+.0055*np.sin(np.clip(t,0,1)*PI*.55)*np.clip(w,0,1));P[-1]=TIE+r.normal(0,.007,3);hair.rib(k,P[::-1],.0048,r,.15)
comb(540)
def pony(n,L):
    for i in range(n):
        o_=N(r.normal(0,1,3));l=L*r.uniform(.80,1.04);t=np.linspace(0,1,12);b=(.013+.030*np.sin(np.clip(t*1.05,0,1)*PI)**.8)*r.uniform(.35,1)*(1-.35*t**3);y=.062*np.sin(np.clip(t*2.2,0,1)*PI/2)+.004*np.sin(t*5);z=.026*np.exp(-((t-.12)/.09)**2)-l*np.clip(t-.06,0,1)**1.18;P=TIE+np.stack([o_[0]*b*1.05+.010*np.sin(t*3),y+o_[1]*b*.75+.030*np.sin(t*PI)*.5,z+o_[2]*b*.35],1);hair.rib(k,P,.0115,r,.30,up=TIE+[0,.02,-L*.4])
pony(150,.40);q=np.linspace(-PI,PI,17);tn=N(np.array([0,.80,.62]));t1=np.array([1.,0,0]);t2=np.cross(tn,t1);piece('tie',np.array([[TIE+tn*(h)+(t1*math.cos(x)+t2*math.sin(x))*(rr+.0012*math.sin(x*3+j*2)) for x in q] for j,(h,rr) in enumerate(((-.012,.014),(-.007,.0185),(.0,.0195),(.007,.0185),(.012,.014)))]),'hairtie','head',wh=(.11,.03),dens=.6)
k.sceptre('#ff9ccf',paint='silver',q1=.24)
# ---- skin under the gaps the straps left: the shoulders once more, a hair deeper, with the gaps filled in smoothly
az,po=np.meshgrid(np.linspace(-PI,PI,121),np.linspace(.30,1.55,50));C0=np.array([0,.045,1.30]);di=np.stack([np.sin(po)*np.sin(az),-np.sin(po)*np.cos(az),np.cos(po)],2);RU=np.full(az.shape,np.nan)
for q in np.ndindex(az.shape):
    h=SKIN.ray_cast(Vector(C0+di[q]*.02),Vector(di[q]),.19)
    if h[0] is not None:RU[q]=.02+h[3]
bad=np.isnan(RU);F0=np.where(bad,np.nanmean(RU),RU)
for _ in range(900):G0=np.pad(F0,((1,1),(0,0)),'edge');nb_=(G0[:-2]+G0[2:]+np.roll(F0[:,:-1],1,1)[:,list(range(120))+[0]]+np.concatenate([F0[:,1:],F0[:,1:2]],1))/4;F0=np.where(bad,nb_,F0)
F0[:,-1]=F0[:,0];UP=C0+di*(F0-np.where(bad,.0002,.0010))[...,None];from_=__import__('scipy.ndimage',fromlist=['x']).binary_dilation(bad,iterations=1)&(np.abs(UP[...,0])<.125)&(UP[...,2]>1.27)&(UP[...,2]<1.475);UF=[(i*121+j,i*121+j+1,(i+1)*121+j+1,(i+1)*121+j) for i in range(49) for j in range(120) if from_[i:i+2,j:j+2].any()];UU=np.stack([.5+UP[...,0]*.45,1-(.17-(UP[...,2]-1.36)*.35)],2).reshape(-1,2);UP=UP.reshape(-1,3)
# ---- shorts: the body itself from the waist to the leg, a little wider, closed all round
SH=(.655,1.060);bm=bmesh.new();bm.from_mesh(o.data);nv=np.empty(len(V)*3);o.data.vertices.foreach_get('normal',nv);nv=nv.reshape(-1,3)@np.array(o.matrix_world.inverted().transposed())[:3,:3].T;nv=N(nv);arm=wof('UpperArm','Forearm','Hand','Finger');SF=[list(p.vertices) for p in o.data.polygons if p.material_index==0 and all(SH[0]<V[v][2]<SH[1] and arm[v]<.3 for v in p.vertices)];bm.free()
piece('shorts',np.zeros((2,2,3)),'satin','none',wh=(.5,.25),dens=.5)
# ---- pictures
paint.rng=np.random.default_rng(7);B,C,R,M,NN=paint.atlas(PP,SZ);tick('paint');sv=lambda n,x:skin.sv(OUT+n,x);sv('g_col',C);sv('g_nor',NN*.5+.5);sv('g_orm',np.stack([np.ones_like(R),R,M],2))
tone=skin.head(H,OUT);h=skin.rd(OUT+'h_col.png');yy,xx=skin.yy,skin.xx
w=sum(np.exp(-(((xx-cx)/.052)**2+((yy-.252-.10*np.abs(xx-cx)*0)/.016)**2)**2) for cx in(.432,.565));l=h.mean(2);dk=np.clip((GF(l,22)-l)*7,0,1)*w;h*=1-(dk*.55)[...,None]        # darker brows to match the hair
eye=np.exp(-(((xx-.263)/.028)**2+((yy-.931)/.028)**2)**6)[...,None];g=h.mean(2,keepdims=True);h=h*(1-eye)+np.clip(g*np.array([1.0,.74,.52]),0,1)*eye;fl=h[:,::-1];m=GF(((yy>.58)&(yy<.80)&(xx>.52)&(fl[...,0]>.45)&(h[...,0]<fl[...,0]*.85)&(yy<1.22-.62*xx+.1)).astype(float),2)[...,None];h=h*(1-m)+fl*m;sv('h_col',h)      # the bun's shade on one shoulder: taken from the other side
c=skin.rd(fit.tex(HD,'body_color'));sv('b_nor',skin.rd(fit.tex(HD,'body_normal')));med=np.median(c[int(.36*2048):int(.42*2048),int(.2*2048):int(.8*2048)].reshape(-1,3),0);hd=(yy<.27)|((yy>.66)&((xx<.30)|(xx>.70)));c=c*np.array(H['tone']);lum=c.mean(2,keepdims=True);tg=med*np.array(H['tone']);red=GF(np.clip((c[...,0]/np.maximum(c[...,1],.05))/(tg[0]/tg[1])-1,0,.5),30)[...,None];c=c*(1-np.clip(red*1.0,0,.45))+lum/tg.mean()*tg*np.clip(red*1.0,0,.45);sv('b_col',c);sv('fur',np.zeros((8,8,4)));skin.sheet(OUT);tick('skin')
# ---- weights
KEEP=[b.name for b in a.data.bones if not any(q in b.name for q in('Eye','Lip','lip','Mouth','brow','Cheek','Canin','Mass','Tong','Nose','Jaw')) or b.name in('Bip01 REye','Bip01 LEye')];ix={n:i for i,n in enumerate(KEEP)};NS=10;ALL=KEEP+[f'sk{i}' for i in range(NS)]+['sword'];n0=len(KEEP);W=np.zeros((len(V),len(ALL)))
for v in o.data.vertices:
    for q in v.groups:W[v.index,ix.get(gn[q.group],ix['Bip01 Head'])]+=q.weight
W/=W.sum(1,keepdims=True)+1e-9;used=np.zeros(len(V),bool)
for p in o.data.polygons:
    if p.material_index==0:used[list(p.vertices)]=1
KD=cKDTree(V[used]);CW=W[used]
def near(P,ban,kk=12):
    w=CW.copy()
    for n in KEEP:
        if any(b in n for b in ban):w[:,ix[n]]=0
    d,i=KD.query(P,k=kk);q=1/(d+.01)**2;r=(w[i]*q[...,None]).sum(1);s=r.sum(1,keepdims=True);r=np.where(s>1e-6,r/np.maximum(s,1e-9),0);r[s[:,0]<=1e-6,ix['Bip01 Spine2']]=1;return r
def weigh(w,D,S):
    r=np.zeros((len(D),len(ALL)));I=lambda n:ix['Bip01 '+n];z=D[:,2]
    if w=='skirt':
        q=sm(1.075,.93,z);az=(np.arctan2(D[:,0],-D[:,1])%(2*PI))/(2*PI)*NS;i0=np.floor(az).astype(int)%NS;f=az-np.floor(az);f=f*f*(3-2*f);n=np.arange(len(D));r[:,I('Pelvis')]=1-q;r[n,n0+i0]+=q*(1-f);r[n,n0+(i0+1)%NS]+=q*f;s=sm(1.05,1.09,z)*.5;r*=1-s[:,None];r[:,I('Spine')]+=s
    elif w=='trunk':r=near(D,('UpperArm','Forearm','Neck','Clav','Thigh','Finger','Hand'))
    elif w=='uparm':ax_=ax*[1 if S=='L' else -1,1,1];t=((D-A_*[1 if S=='L' else -1,1,1])@ax_)/.25;u=np.clip(.42-t*1.5,0,.42);r[:,I(S+' UpperArm')]=1-u;r[:,I(S+' Clavicle')]=u
    elif w=='foot':t=sm(.035,.062,-(D[:,1]))*(z<.03);c_=np.clip((z-.095)/.05,0,1)*.6;r[:,I(S+' Toe0')]=t;r[:,I(S+' Calf')]=c_*(1-t);r[:,I(S+' Foot')]=(1-t)*(1-c_)
    elif w=='head':r[:,I('Head')]=1
    elif w=='headn':q=np.clip((hc[2]-.10-z)/.14,0,1);r[:,I('Head')]=1-q;r[:,I('Neck')]=q*.5;r[:,I('Spine2')]=q*.5
    elif w=='ring':r[:,I('L Finger2')]=1
    elif w=='hand':r[:,-1]=1
    else:raise Exception(w)
    return r
def normals(P,flip):
    d0=np.gradient(P,axis=0);d1=np.gradient(P,axis=1)
    if np.abs(P[:,0]-P[:,-1]).max()<1e-6:q=P[:,1]-P[:,-2];d1[:,0]=q;d1[:,-1]=q
    n=N(np.cross(d1,d0));return -n if flip else n
def build(sel):
    vs=[];fs=[];uv=[];ws=[];ns=[];off=0
    for p in PP:
        if p.name=='shorts' or not sel(p):continue
        x,y,w,h=B[p.kw.get('share',p.name)];m,n=p.P.shape[:2];P0=p.P;nn=normals(P0,0);cen=P0.mean((0,1));ref=P0*[1,1,0] if p.weights in('trunk','skirt') else P0-P0.mean(1,keepdims=True) if p.weights=='uparm' or p.name in('sole','heel','sankle','tie') else P0-cen
        if p.name.startswith(('st','sm','sh','ear','pe','r')) and p.weights in('foot','head','ring'):ref=P0-cen
        if p.name.startswith(('ruf','arm')):ref=np.repeat((P0[:1]-(P0[:1].mean(1,keepdims=True)))*1.,m,0)
        fl=bool((nn*ref).sum()<0)
        for sd in((1,-1) if p.mirror else(1,)):
            D=P0.reshape(-1,3)*[sd,1,1];i=np.arange(m*n).reshape(m,n)+off;q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],2).reshape(-1,4);u=p.uv.reshape(-1,2);uv.append(np.stack([(x+.5+u[:,0]*(w-1))/SZ,1-(y+.5+(1-u[:,1])*(h-1))/SZ],1))
            nw=(nn*(-1 if fl else 1)).reshape(-1,3)*[sd,1,1];a0,b0,c0=D[q[0][0]-off],D[q[0][1]-off],D[q[0][2]-off];fn=np.cross(D[q[:,1]-off]-D[q[:,0]-off],D[q[:,3]-off]-D[q[:,0]-off])
            if (fn*nw[q[:,0]-off]).sum()<0:q=q[:,::-1]
            vs.append(D);fs.append(q);ns.append(nw);ws.append(weigh(p.weights,D,'L' if sd>0 else 'R'));off+=m*n
    return vs,fs,uv,ws,ns,off
WT={}
def mesh(n,Vv,F,U,Wt,Nr=None):
    me=bpy.data.meshes.new(n);me.from_pydata(Vv.tolist(),[],[list(map(int,f)) for f in F])
    if U is not None:l=me.uv_layers.new(name='UVMap');li=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',li);l.data.foreach_set('uv',U[li].ravel())
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));me.update()
    if Nr is not None:me.normals_split_custom_set_from_vertices(Nr.tolist())
    x=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(x);WT[n]=Wt;return x
vs,fs,uv,ws,ns,off=build(lambda p:not p.name.startswith('sw_'))
ids=sorted({v for f in SF for v in f});mp={v:i+off for i,v in enumerate(ids)};x,y,w,h=B['shorts'];S=V[ids];sw=W[ids];thg=np.stack([(np.arctan2(S[:,0],-S[:,1])+PI)/(2*PI),(SH[1]-S[:,2])/(SH[1]-SH[0])],1);vs.append(S+nv[ids]*(.0045+.004*sm(.72,.655,S[:,2]))[:,None]);ns.append(nv[ids]);ws.append(sw);uv.append(np.stack([(x+2+thg[:,0]*(w-4))/SZ,1-(y+2+thg[:,1]*(h-4))/SZ],1));sf=[[mp[v] for v in f] for f in SF]
g=mesh('Gear',np.concatenate(vs),[list(f) for q in fs for f in q]+sf,np.concatenate(uv),np.concatenate(ws),np.concatenate(ns));vs,fs,uv,ws,ns,_=build(lambda p:p.name.startswith('sw_'));wd=mesh('Sword',np.concatenate(vs),np.concatenate(fs),np.concatenate(uv),np.concatenate(ws),np.concatenate(ns));objs=[g,wd]
Vf=[];F=[];U=[];b=0
for P,u,_ in k.fur_:Vf.append(P);U.append(u);n=len(P)//2-1;F+=[[b+2*i,b+2*i+1,b+2*i+3,b+2*i+2] for i in range(n)];b+=len(P)
Vf=np.concatenate(Vf);vn=N((Vf-np.where((Vf[:,1]>TIE[1]+.01)[:,None],np.stack([0*Vf[:,0],0*Vf[:,0]+TIE[1]+.040,np.minimum(Vf[:,2],TIE[2]+.01)],1),hc-[0,0,.02])));objs.append(mesh('Fur',Vf,F,np.concatenate(U),weigh('headn',Vf,'L'),vn))
Vg=[];F=[];Q=[];CO=[];b=0
for P,fa,col,w_ in k.glow:Vg.append(P);Q.append(weigh(w_,P,'L'));F+=[[b+i for i in q] for q in fa];CO.append(np.repeat([list(paint._h(col)**2.2)+[1]],len(P),0));b+=len(P)
gl=mesh('SwordGlow',np.concatenate(Vg),F,None,np.concatenate(Q));gl.data.polygons.foreach_set('use_smooth',np.zeros(len(F),bool));ca=gl.data.color_attributes.new('Color','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.concatenate(CO).ravel().astype('f4'));gl.data.color_attributes.active_color=ca;objs.append(gl)
un=mesh('Under',UP,UF,UU,near(UP,('Finger','Hand','Forearm'),8));objs.append(un)
print('tris gear',sum(len(p.vertices)-2 for p in g.data.polygons),'wand',len(wd.data.polygons)*2,'hair',sum(len(p[0])-2 for p in k.fur_))
# what the dress covers is left out of the body
def hid(f,l):
    if f.material_index:return False
    P=[V[v.index] for v in f.verts];return all((p[2]>SH[0]+.02 and p[2]<1.075 and arm[v.index]<.3) or (1.05<=p[2]<1.288 and abs(p[0])<.150 and arm[v.index]<.5) for p,v in zip(P,f.verts))
print('covered faces off',cut(hid));tick('meshes')
exec(open('/home/user/hero3d/mk/satin_out.py').read())
