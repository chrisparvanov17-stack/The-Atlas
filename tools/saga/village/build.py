"""The last village with lights, built in Blender: every beam, tile and stone is a real piece, and the light is worked out by Cycles.
  python build.py look OUT.png [samples] [view]   one picture made by Blender, to judge the scene
  python build.py bake OUT.bin [samples]          the pieces with the finished light in every point, for the game
Lengths in metres, x right, y into the street, z up. The street climbs away from the river to a square; an old viaduct stands over everything.
"""
import bpy,sys,math,json,struct,os
import numpy as np
R=np.random.default_rng(5);TEX=os.environ.get('TEX','/tmp/art/out');pi=math.pi;LITE=bool(os.environ.get('LITE')) # LITE=1: the version for phones, with sharp edges and larger tiles
def rot(a,ax):
    c,s=math.cos(a),math.sin(a)
    return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax],float)
class Part:
    def __init__(s):s.p=[];s.n=[];s.u=[];s.c=[];s.t=[];s.k=0
    def add(s,p,n,u,c,t):
        p=np.asarray(p,float);s.p.append(p);s.n.append(np.asarray(n,float));s.u.append(np.asarray(u,float));s.c.append(np.broadcast_to(np.asarray(c,float),(len(p),3)));s.t.append(np.asarray(t,int)+s.k);s.k+=len(p)
M={}
def part(m):return M.setdefault(m,Part())
SC=dict(plaster=2.6,planks=1.7,beam=1.5,cobble=3.0,stone=2.2,clay=1.1,rock=14,earth=3.4,cloth=1.1,iron=1,glow=1,leaf=1)
# ---- a box with soft edges: 24 points; the points keep the normal of their big face, so the edge catches light like a worn one
_S=[(x,y,z) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
def _tmpl():
    V=[(s,a) for a in range(3) for s in _S];ix={v:i for i,v in enumerate(V)};F=[]
    def tri(a):
        n=np.zeros(3)
        for i in a:n+=np.array(V[i][0],float)
        P=[np.array([V[i][0][k]*(1 if V[i][1]==k else .8) for k in range(3)]) for i in a]
        for j in range(1,len(a)-1):
            q=np.cross(P[j]-P[0],P[j+1]-P[0]);F.append((a[0],a[j],a[j+1]) if q@n>0 else (a[0],a[j+1],a[j]))
    for a in range(3):
        b,c=[k for k in range(3) if k!=a]
        for s in(-1,1):
            q=[]
            for u,v in((-1,-1),(1,-1),(1,1),(-1,1)):
                t=[0]*3;t[a]=s;t[b]=u;t[c]=v;q.append(ix[(tuple(t),a)])
            tri(q)
        for u in(-1,1) if not LITE else ():
            for v in(-1,1):
                t=[0]*3;t[b]=u;t[c]=v;l=t[:];h=t[:];l[a]=-1;h[a]=1;tri([ix[(tuple(l),b)],ix[(tuple(h),b)],ix[(tuple(h),c)],ix[(tuple(l),c)]])
    for s in _S if not LITE else ():tri([ix[(s,0)],ix[(s,1)],ix[(s,2)]])
    return np.array([v[0] for v in V],float),np.array([v[1] for v in V]),np.array(F)
BS,BA,BF=_tmpl()
class Fr: # a place to build in: origin and turn
    def __init__(s,o=(0,0,0),r=None):s.o=np.array(o,float);s.r=np.eye(3) if r is None else r
    def at(s,o,r=None):return Fr(s.o+s.r@np.array(o,float),s.r if r is None else s.r@r)
W0=Fr()
def tone(v=.12,base=(1,1,1)):k=1+(R.random()-.5)*2*v;return np.array(base)*k*(1+(R.random(3)-.5)*v*.5)
_c={}
def _long(g,k):
    if (g,k) in _c:return _c[g,k]
    span=lambda t:all(BA[i]!=g for i in t) and len({BS[i][g] for i in t})==2
    cap=[tuple(t) for t in BF if not span(t)];lo=[i for i in range(24) if BA[i]!=g and BS[i][g]<0];hi={i:next(j for j in range(24) if BA[j]==BA[i] and BS[j][g]>0 and all(BS[j][a]==BS[i][a] for a in range(3) if a!=g)) for i in lo}
    base=[];mixv=[];num={}
    for r in range(1,k):
        for i in lo:num[i,r]=24+len(base);base.append(i);mixv.append(r/k)
    for i in lo:num[i,0]=i;num[i,k]=hi[i]
    inv={v:q for q,v in hi.items()};F=list(cap)
    for t in BF:
        if not span(t):continue
        L=[inv.get(i,i) for i in t];S_=[i in inv for i in t];u=list(dict.fromkeys(L))
        # each side was two triangles; use the one with two low points to know the turning
        if sum(S_)!=1:continue
        a,b=[(L[j],L[(j+1)%3]) for j in range(3) if not S_[j] and not S_[(j+1)%3]][0]
        for r in range(k):F+=[(num[a,r],num[b,r],num[b,r+1]),(num[a,r],num[b,r+1],num[a,r+1])]
    _c[g,k]=(np.array(base,int),np.array([hi[i] for i in base],int),np.array(mixv)[:,None],np.array(F));return _c[g,k]
def box(m,f,c,s,r=None,b=.025,tint=None,wob=.0,var=.14):
    h=np.array(s,float)/2;b=0 if LITE else min(b,h.min()*.45);P=BS*h
    for a in range(3):P[BA!=a,a]-=BS[BA!=a,a]*b
    if wob:P+=np.repeat((R.random((8,3))-.5)*wob,1,0)[np.tile(np.arange(8),3)]
    g=int(np.argmax(h));o=R.random(2)*7;U=np.zeros((24,2))
    for a in range(3):
        k=[i for i in range(3) if i!=a];k.sort(key=lambda i:-h[i]) if m in('beam',) else None
        if m=='planks' and a!=2:k=[i for i in k if i!=2]+[2]
        U[BA==a]=P[BA==a][:,k]/SC[m]+o
    N=np.zeros((24,3));N[np.arange(24),BA]=BS[np.arange(24),BA]
    F=BF;k=int(np.ceil(h[g]*2/(1. if LITE else .5)))
    if k>1:i,j,t,F=_long(g,k);P=np.concatenate([P,P[i]*(1-t)+P[j]*t]);U=np.concatenate([U,U[i]*(1-t)+U[j]*t]);N=np.concatenate([N,N[i]])
    f=f.at(c,r);part(m).add(P@f.r.T+f.o,N@f.r.T,U,tone(var) if tint is None else tone(var,tint),F)
def grid(m,fn,nu,nv,tint=None,flip=False,uv=None):
    """fn(u,v) for arrays 0..1 gives points"""
    u,v=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1),indexing='ij');P=np.stack(fn(u,v),-1)
    a=np.gradient(P,axis=0);b=np.gradient(P,axis=1);N=np.cross(a,b);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
    i=np.arange((nu+1)*(nv+1)).reshape(nu+1,nv+1);A,B,C,D=i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel();F=np.concatenate([np.stack([A,B,C],1),np.stack([A,C,D],1)])
    if flip:N=-N;F=F[:,::-1]
    U=(uv(P,u,v) if uv else np.stack([P[...,0],P[...,1]],-1)/SC[m]).reshape(-1,2);part(m).add(P.reshape(-1,3),N.reshape(-1,3),U,tint if tint is not None else (1,1,1),F)
def wall(m,f,w,h,y,tint,step=.45 if LITE else .3,bump=.03,holes=()):
    """a big flat side with small waves, so that light can change along it. Facing -y of the frame"""
    s=R.random()*50
    def fn(u,v):
        x=(u-.5)*w;z=v*h;d=bump*(noise(x*1.1+s,z*1.1)+.5*noise(x*3+s,z*3));P=np.stack([x,y+d,z],-1)@f.r.T+f.o;return P[...,0],P[...,1],P[...,2]
    grid(m,fn,max(2,int(w/step)),max(2,int(h/step)),tint,uv=lambda P,u,v:np.stack([u*w/SC[m]+s,v*h/SC[m]],-1))
_L=np.random.default_rng(3).random((64,64))*2-1
def noise(x,y):
    x=np.asarray(x,float);y=np.asarray(y,float);i=np.floor(x).astype(int);j=np.floor(y).astype(int);u=x-i;v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);g=lambda a,b:_L[a%64,b%64]
    return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
def fbm(x,y,o=5):return sum(noise(x*2.03**k+k*9,y*2.03**k)*.5**k for k in range(o))
def turned(m,f,prof,n=10,tint=None,var=.1):
    """a turned shape: barrel, pot. prof = [(radius,z)]"""
    p=np.array(prof,float);a=np.linspace(0,2*pi,n+1);P=np.stack([np.outer(p[:,0],np.cos(a)),np.outer(p[:,0],np.sin(a)),np.repeat(p[:,1:],n+1,1)],-1);d=np.gradient(p,axis=0);nr=np.stack([np.outer(d[:,1],np.cos(a)),np.outer(d[:,1],np.sin(a)),np.repeat(-d[:,:1],n+1,1)],-1);nr/=np.linalg.norm(nr,axis=-1,keepdims=True)+1e-9
    L=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))]);U=np.stack(np.meshgrid(L,a*p[:,0].max(),indexing='ij'),-1)[...,::(1 if m=='beam' else -1)]/SC[m]+R.random();i=np.arange(len(p)*(n+1)).reshape(len(p),n+1);A,B,C,D=i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel()
    part(m).add(P.reshape(-1,3)@f.r.T+f.o,nr.reshape(-1,3)@f.r.T,U.reshape(-1,2),tone(var,tint if tint is not None else (1,1,1)),np.concatenate([np.stack([A,C,B],1),np.stack([A,D,C],1)]))
def rope(a,b,sag,r=.012,m='iron',n=10,tint=(.5,.4,.3)):
    a=np.array(a,float);b=np.array(b,float);P=[a+(b-a)*t-np.array([0,0,sag*4*t*(1-t)]) for t in np.linspace(0,1,n+1)]
    for p,q in zip(P,P[1:]):
        d=q-p;l=np.linalg.norm(d);x=d/l;y=np.cross([0,0,1],x);y/=np.linalg.norm(y)+1e-9;box(m,Fr((p+q)/2,np.stack([x,y,np.cross(x,y)],1)),(0,0,0),(l*1.02,r*2,r*2),tint=tint,b=.004)
    return P
PW=2.6
LAMPS=[] # position, power, colour, size
WARM=(1,.52,.18)
def lantern(f,p=(0,0,0),power=45,s=1.):
    f=f.at(p);box('glow',f,(0,0,0),(.15*s,.15*s,.22*s),tint=(1,.62,.24),var=.02)
    for x in(-1,1):
        for y in(-1,1):box('iron',f,(x*.088*s,y*.088*s,0),(.018*s,.018*s,.27*s),b=.003)
    box('iron',f,(0,0,-.145*s),(.23*s,.23*s,.03*s),b=.006)
    for i,k in enumerate((.25,.17,.08)):box('iron',f,(0,0,(.15+i*.04)*s),(k*s,k*s,.045*s),b=.012)
    LAMPS.append((f.o.copy(),power,WARM,.11))
def leafs(P,N,size=.085,tint=(.22,.34,.12)):
    if LITE:P=P[::3];N=N[::3];size=size*1.55
    n=len(P);a=R.random(n)*2*pi;N=N+(R.random((n,3))-.5)*1.1;N/=np.linalg.norm(N,axis=1,keepdims=True);t=np.cross(N,np.stack([np.cos(a),np.sin(a),np.sin(a*3)],1));t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9;b=np.cross(N,t);s=(size*(.6+R.random(n)*.8))[:,None]
    Q=np.stack([P-t*s,P+b*s*.55+N*s*.12,P+t*s*1.1,P-b*s*.55+N*s*.12],1).reshape(-1,3);i=np.arange(n)[:,None]*4;F=np.concatenate([i+[0,2,1],i+[0,3,2]]);c=np.array(tint)*(.6+R.random((n,1))*.9)*np.stack([1+R.random(n)*.5,np.ones(n),1-R.random(n)*.3],1);part('leaf').add(Q,np.repeat(N,4,0),np.zeros((n*4,2)),np.repeat(c,4,0),F)
def vine(f,x0,z0,w,h,y,n=260,tint=(.20,.32,.12)):
    """ivy that hangs down a wall"""
    x=R.normal(0,.42,n);t=R.random(n)**.8;P=np.stack([x0+x*w*(1-.55*t)+.15*np.sin(t*9+x0),np.full(n,y)-.03-R.random(n)*.10,z0-t*h*(1-.35*np.abs(x))],1);leafs(P@f.r.T+f.o,np.repeat((f.r@np.array([0,-1,.35]))[None],n,0),tint=tint)
# ---- the ground
cx=lambda y:1.9*np.sin(y*.075)+.5*np.sin(y*.19)
def gz(y):return np.where(y<0,y*.07,np.minimum(y,30)*.115)+np.clip(y-34,0,99)*.02
def ground(x,y):
    d=np.abs(x-cx(y));return gz(y)+.05*fbm(x*.5,y*.5,3)-.10*np.exp(-(d/.5)**2)+.05*np.clip(d-2.2,0,1.5)
SP=[]
def window(f,x,z,y,w=.72,h=1.12,lit=1.,shut=True,box_=False):
    g=f.at((x,y,z));c=np.array((1.,.55,.20))*lit+np.array((.05,.09,.17))*(1-min(lit,1))
    box('glow',g,(0,.07,0),(w,.02,h),tint=c,var=.03)
    for s in(-1,1):box('beam',g,(s*(w/2+.05),-.03,0),(.11,.16,h+.16),wob=.012)
    box('beam',g,(0,-.03,h/2+.07),(w+.34,.18,.13),wob=.015);box('beam',g,(0,-.07,-h/2-.06),(w+.36,.26,.09),wob=.015)
    box('beam',g,(0,.03,0),(.045,.06,h));
    for k in(-.17,.17):box('beam',g,(0,.035,k*h*1.1),(w,.05,.035))
    if shut:
        for s in(-1,1):
            a=s*(2.3+R.random()*.7);q=g.at((s*(w/2+.10),-.10,0),rot(-a if s>0 else -a,'z'));tq=[(.30,.52,.50),(.52,.30,.22),(.34,.42,.55)][int(SP[-1])%3]
            e=-s*0+1
            for i in range(4):box('planks',q,(-s*(.06+i*w*.125),0,0),(w*.12,.035,h+.02),tint=tq,wob=.01)
            for k in(-.32,.32):box('planks',q,(-s*w*.25,-.03,k*h),(w*.5,.03,.08),tint=tq)
    if box_:
        box('planks',g,(0,-.27,-h/2-.02),(w+.2,.22,.2),wob=.01);n=90;P=np.stack([(R.random(n)-.5)*(w+.25),-.27-R.random(n)*.16,-h/2+.10+R.random(n)*.2],1)@g.r.T+g.o;U=np.repeat([[0,0,1.]],n,0);leafs(P[:60],U[:60],.075);leafs(P[60:]+[0,0,.05],U[60:],.055,(.62,.10,.10))
    if lit>.5:LAMPS.append((g.at((0,-.32,0)).o,9*lit,(1,.55,.22),.3))
def roof(f,w,d,z,over=.95,rise=1.9,tl=.36,tw=.21):
    """four sides of round clay tiles, each a piece of its own, on boards you can see from the street"""
    if LITE:tl,tw=.55,.34
    L,D=w/2+over,d/2+over;rd=min(L,D);sag=lambda t:-.16*math.sin(t*pi)
    for sx,sy,H,B in((0,-1,L,D),(0,1,L,D),(-1,0,D,L),(1,0,D,L)):
        a=math.atan2(sx,-sy);q=f.at((0,0,z),rot(a,'z'));sl=math.hypot(rd,rise);an=math.atan2(rise,rd);n=int(sl/tl*1.18)
        # boards below
        def under(u,v,q=q,H=H,B=B):
            t=v;x=(u*2-1)*(H-rd*t);P=np.stack([x,-B+rd*t,rise*t-.16*np.sin(t*pi)-.06],-1)@q.r.T+q.o;return P[...,0],P[...,1],P[...,2]
        grid('planks',under,12,6,(.5,.42,.36),flip=True,uv=lambda P,u,v,H=H:np.stack([u*H*2/1.7,v*2],-1))
        for i in range(int(H*2/.62)+1):
            x=-H+.12+i*.62
            if abs(x)<H-.1:box('beam',q,(x,-B+.42,-.13+.42*rise/rd),(.10,1.0,.13),rot(an,'x'),wob=.01)
        box('beam',q,(0,-B+.02,-.05),(H*2,.05,.16),wob=.02)
        for i in range(n):
            t=i/n;hw=H-rd*t-.02;k=max(1,int(hw*2/tw));y=-B+rd*t-.04;zz=rise*t+sag(t)
            for j in range(k):
                x=(j+.5-k/2)*tw+(R.random()-.5)*.03
                if R.random()<.012:continue
                g=q.at((x,y+(R.random()-.5)*.04,zz+.045+R.random()*.02),rot(an+.07+(R.random()-.5)*.05,'x')@rot((R.random()-.5)*.09,'z'))
                aa=np.linspace(-1.35,1.35,5);r=tw*.55;X=np.sin(aa)*r;Z=np.cos(aa)*r*.8-.05;P=[];N=[];U=[]
                for e,(yy,sc) in enumerate(((0,1.06),(tl*1.12,.9))):
                    for m in range(5):P.append((X[m]*sc,yy,Z[m]*sc));N.append((np.sin(aa[m]),0,np.cos(aa[m])));U.append((aa[m]*.09,yy))
                for m in range(5):P.append((X[m]*.86*1.06,.0,Z[m]*1.06-.035));N.append((0,-1,.2));U.append((aa[m]*.09,-.04))
                F=[]
                for m in range(4):F+=[(m,m+1,m+6),(m,m+6,m+5),(m,m+11,m+1),(m,m+10,m+11)]
                c=tone(.24,(1,.92,.88));c=c*(.55,.6,.68) if R.random()<.08 else c;c=c*(.75,.85,.6) if R.random()<.07 else c
                part('clay').add(np.array(P)@g.r.T+g.o,np.array(N,float)@g.r.T,np.array(U)/SC['clay']+R.random(2)*5,c,F)
    # ridges
    e=abs(L-D);hx=L>D
    for s1 in(-1,1):
        for s2 in(-1,1):
            a=np.array([s1*L,s2*D,z+.05]);b=np.array([s1*(L-rd),s2*(D-rd),z+rise+.05]);k=int(np.linalg.norm(b-a)/.34)
            for i in range(k):
                t=(i+.5)/k;p=a+(b-a)*t+[0,0,sag(t)+.05];x=(b-a)/np.linalg.norm(b-a);y=np.cross([0,0,1],x);y/=np.linalg.norm(y);box('clay',f.at(p,np.stack([x,y,np.cross(x,y)],1)),(0,0,0),(.38,.24,.10),rot((R.random()-.5)*.1,'z'),b=.045,var=.25,tint=(.95,.85,.8))
    if e>.1:
        k=int(2*e/.34)
        for i in range(k):
            t=-e+(i+.5)*2*e/k;box('clay',f,((t,0,z+rise+.06) if hx else (0,t,z+rise+.06)),((.38,.26,.13) if hx else (.26,.38,.13)),b=.05,var=.25)
def house(side,y,w,d,col,seed,h1=2.7,h2=2.55,over=.75,floors=2,lit=1.,gap=0,bay=False):
    """stone below, white or coloured rooms above that lean out over the street on dark curved props"""
    SP.append(seed);a=side*pi/2+(R.random()-.5)*.07;x=float(cx(np.array(y*1.)))+side*(3.05+gap+d/2);f=Fr((x,y,float(gz(np.array(y*1.)))-.15),rot(-a,'z')) # front is -y of the house, turned to the street
    k=lambda p:np.array(p)
    # ground floor
    for i,(ww,dd,r) in enumerate(((w,d,0),(d,w,pi/2),(w,d,pi),(d,w,-pi/2))):
        q=f.at((0,0,0),rot(r,'z'));wall('stone',q,ww,h1,-dd/2,(.95,.93,.92),bump=.05)
        for s in(-1,1):
            z=0
            while z<h1-.1:
                hh=.24+R.random()*.16;l=.3+R.random()*.35;box('stone',q,(s*(ww/2-l/2+.05),-dd/2+.03,z+hh/2),(l,.22,hh-.02),wob=.05,b=.045,var=.25,tint=(1.1,1.05,1));z+=hh
        for j in range(int(ww*2.2)):box('stone',q,((R.random()-.5)*(ww-1),-dd/2+.02,.2+R.random()*(h1-.5)),(.25+R.random()*.3,.16,.16+R.random()*.14),wob=.07,b=.05,var=.3)
    F=-d/2;z=h1
    # door in an arch of stones
    dx=(R.random()-.5)*w*.3;box('glow',f,(dx,F-.02,1.0),(1.0,.04,2.),tint=(.04,.05,.07));
    for i in range(6):box('planks',f,(dx-.45+i*.18,F-.06,1.0),(.165,.06,2.0),wob=.012,tint=[(.42,.66,.62),(.75,.42,.3),(.5,.55,.7)][seed%3])
    for zz in(.4,1.55):box('iron',f,(dx,F-.10,zz),(.95,.02,.06),b=.005)
    turned('iron',f.at((dx+.32,F-.12,1.05),rot(pi/2,'x')),[(0,0),(.05,0),(.05,.03),(0,.04)],8)
    for i in range(7):
        t=pi*(i+.5)/7;box('stone',f,(dx+math.cos(t)*.68,F-.06,1.98+math.sin(t)*.42),(.27,.28,.24),rot(-(t-pi/2),'y'),wob=.04,b=.04,var=.2)
    for s in(-1,1):
        for i in range(6):box('stone',f,(dx+s*.66,F-.06,.17+i*.33),(.26+.1*(i%2),.28,.31),wob=.04,b=.04,var=.2)
    box('stone',f,(dx,F-.38,.10),(1.6,.7,.24),wob=.05,b=.05);lantern(f,(dx+(.98 if seed%2 else -.98),F-.34,2.15),60);box('iron',f,(dx+(.98 if seed%2 else -.98),F-.19,2.42),(.03,.40,.03),b=.005)
    wx=-1 if dx>0 else 1;window(f,wx*w*.3,1.55,F+.0,.6,.7,lit*.9,False)
    D=d
    for fl in range(1,floors):
        pw,pd,pf=(w,D,F);D=d+over*fl*1.0;W=w+.25*fl;F=-d/2-over*fl;q0=f.at((0,(-over*fl)/2+0,0))
        # beams that carry the room
        for i in range(int(W/.55)+1):box('beam',f,(-W/2+.15+i*(W-.3)/int(W/.55),F+.55,z+.08),(.15,1.5,.17),wob=.02)
        for i in range(max(2,int(w/1.5))+1):
            bxx=-w/2+.12+i*(w-.24)/max(2,int(w/1.5))
            for s in range(5):
                t0=s/5*pi/2;t1=(s+1)/5*pi/2;rr=over*.98;p=k((bxx,pf-.05-rr*(1-math.cos(t0)),z-rr*1.15+rr*1.15*math.sin(t0)));q=k((bxx,pf-.05-rr*(1-math.cos(t1)),z-rr*1.15+rr*1.15*math.sin(t1)));dd=q-p;box('beam',f,(p+q)/2,(.13,np.linalg.norm(dd)*1.2,.15),rot(math.atan2(dd[2],-dd[1])*-1,'x'),wob=.01)
        z+=.17;box('beam',q0,(0,0,z+.06),(W+.16,D+.16,.17),wob=.02)
        for ww,dd,r in((W,D,0),(D,W,pi/2),(W,D,pi),(D,W,-pi/2)):
            q=q0.at((0,0,z),rot(r,'z'));wall('plaster',q,ww,h2,-dd/2,col,bump=.035)
            for s in(-1,1):box('beam',q,(s*(ww/2-.09),-dd/2,h2/2),(.2,.12,h2),wob=.03)
            box('beam',q,(0,-dd/2-.01,h2-.08),(ww+.1,.14,.2),wob=.03);box('beam',q,(0,-dd/2-.01,.42),(ww,.10,.13),wob=.02)
        q=q0.at((0,0,z));n=max(2,int(W/1.45));sp=W/n
        for i in range(n):
            xx=(i+.5-n/2)*sp;L=lit*(1 if R.random()<.8 else .0);window(q,xx,1.38,-D/2,.70,1.15,L,True,R.random()<.55)
            if i:
                box('beam',q,(xx-sp/2,-D/2-.01,h2/2),(.13,.11,h2),wob=.02)
        for r,ww,dd in((pi/2,D,W),(-pi/2,D,W)):
            q2=q.at((0,0,0),rot(r,'z'));window(q2,(R.random()-.5)*.8-.3*0,1.38,-dd/2,.65,1.05,lit*(R.random()<.7),True)
            for s in(-1,1):
                an=s*.85;box('beam',q2,(s*ww*.30,-dd/2-.005,h2*.5),(.12,.10,h2*1.1),rot(an*.55,'y'),wob=.02)
        z+=h2
    roof(q0,W,D,z,rise=1.7+R.random()*.5)
    c=q0.at((W*.22,D*.12,z+.7));
    for i in range(7):
        for r in range(4):box('stone',c.at((0,0,i*.24),rot(r*pi/2+(i%2)*.05,'z')),(.12*(1 if i%2 else -1),-.28,0),(.44,.2,.225),wob=.03,b=.03,var=.25,tint=(1,.82,.74))
    box('stone',c,(0,0,1.72),(.95,.95,.10),wob=.04);
    for s in(-1,1):box('stone',c,(s*.3,0,1.9),(.14,.6,.3),wob=.03)
    box('clay',c,(0,0,2.08),(.9,.9,.08),wob=.05)
    if seed%2==0:vine(q0,W*.38*(1 if seed%4 else -1),z-.1,1.5,3.6,-D/2-.05,700)
    if seed%3==1: # strings of red peppers under the eaves
        for i in range(9):
            xx=-W/2+.4+i*.17
            for j in range(9):box('leaf',q0,(xx+(R.random()-.5)*.05,-D/2-.34+(R.random()-.5)*.05,z-.28-j*.085),(.05,.05,.12),rot((R.random()-.5)*.9,'x'),tint=(.50,.04,.025),b=.018,var=.35)
    return f,F,dx,q0,W,D,z
def barrel(p,s=1.,r=None):
    f=Fr(p,r);pr=[(0,0),(.27,0),(.33,.2),(.36,.42),(.33,.64),(.27,.84),(.25,.84),(.24,.79),(0,.79)];turned('planks',f,[(a*s,b*s) for a,b in pr],14,(.85,.7,.6))
    for a,b in((.305,.09),(.352,.29),(.352,.55),(.305,.74)):turned('iron',f,[(a*s,b*s-.02),(a*s+.012,b*s-.02),(a*s+.012,b*s+.02),(a*s,b*s+.02)],14)
def crate(p,s=.6,a=0,fill=None):
    f=Fr(p,rot(a,'z'))
    for r in range(4):
        q=f.at((0,0,0),rot(r*pi/2,'z'))
        for i in range(4):box('planks',q,(0,-s/2,(.12+i*.25)*s),(s,.03,s*.21),wob=.012,var=.25)
        box('beam',q,(-s/2+.03,-s/2+.0,s/2),(.06,.06,s),wob=.01)
    if fill:
        for i in range(26):x,y=(R.random(2)-.5)*s*.8;turned('leaf',f.at((x,y,s*.86+R.random()*.08)),[(0,-.05),(.045,-.03),(.055,.0),(.045,.03),(0,.045)],6,fill,.3)
def pot(p,s=1.,plant=None):
    f=Fr(p);turned('clay',f,[(0,0),(.13*s,0),(.21*s,.16*s),(.22*s,.28*s),(.17*s,.40*s),(.20*s,.44*s),(.17*s,.44*s),(.15*s,.36*s),(0,.36*s)],12,(1.05,.85,.75))
    if plant:
        n=80;d=R.normal(0,1,(n,3));d/=np.linalg.norm(d,axis=1,keepdims=True);d[:,2]=np.abs(d[:,2]);P=np.array(p)+[0,0,.42*s]+d*(.12+R.random((n,1))*.24)*s;leafs(P,d,.09);leafs(P[:18]+d[:18]*.05,d[:18],.06,plant)
def strung(a,b,n,sag,power=30):
    P=rope(a,b,sag,n=n*2)
    for i in range(1,n*2,2):lantern(Fr(P[i]-[0,0,.22]),(0,0,0),power,.9)
def cliffs():
    for y0,x0,x1,h,sd,t in((84,-95,95,58,3,(.62,.72,.9)),(60,-80,-24,40,9,(.7,.75,.85)),(52,26,84,34,21,(.7,.75,.85))):
        def fn(u,v):
            x=x0+(x1-x0)*u;top=h*(.62+.38*fbm(x*.03+sd,x*0+sd,4)+.25*noise(x*.11,x*0+sd));led=np.floor(v*9+noise(x*.07,v*3+sd))/9;z=-3+(top+3)*v;y=y0+18*v-7*led*1.6+7*fbm(x*.06+sd,v*2.2,5)+1.8*np.abs(noise(x*.5,v*2.5+sd))
            return x,y,z
        grid('rock',fn,*((70,22) if LITE else (150,48)),t,uv=lambda P,u,v:np.stack([P[...,0],P[...,2]*1.05],-1)/14)
def viaduct():
    """an old road in the sky, older than anybody remembers: four huge arches, one of them broken"""
    f=Fr((2,64,0),rot(-.16,'z'));H=33;sp=15;t=(.92,.95,1.05)
    for i in range(-3,4):
        x=i*sp+sp/2
        for s,(w,d) in enumerate(((4.6,7.2),(3.9,6.2),(3.3,5.4))):
            z=s*8-2
            while z<(s+1)*8-2:
                hh=.8+R.random()*.35
                for r,(a,b) in enumerate(((w,d),(d,w),(w,d),(d,w))):
                    q=f.at((x,0,z),rot(r*pi/2,'z'));k=int(a/1.25)
                    for j in range(k):box('stone',q,((j+.5-k/2)*a/k,-b/2+.3,hh/2),(a/k-.05,.7,hh-.05),wob=.10,b=.09,var=.2,tint=t)
                z+=hh
            box('stone',f,(x,0,z+.2),(w+.7,d+.7,.5),wob=.15,b=.12,tint=t)
    for i in range(-3,3):
        if i==0-1:rg=[j for j in range(17) if j<6]
        else:rg=range(17)
        for j in rg:
            a=pi*(j+.5)/17;r=5.8
            for d in(-1.6,0,1.6):box('stone',f,((i+1)*sp+math.cos(a)*r,d,22.5+math.sin(a)*r),(1.25,1.65,1.15),rot(-(a-pi/2),'y'),wob=.1,b=.09,var=.2,tint=t)
        for zz in range(8):
            for j in range(12):
                x=(i+.5)*sp+(j+.5)*sp/12+0;z=23+zz*1.05;dx=x-(i+1)*sp
                if math.hypot(dx,max(0,z-22.5))<6.5 or (i==-1 and dx<2.2-(zz-5)*.5+R.random()*1.2):continue
                for d in(-2.1,2.1):box('stone',f,(x,d,z),(1.2,.8,1.0),wob=.12,b=.08,var=.22,tint=t)
        if i!=-1:box('stone',f,((i+1)*sp,0,31.6),(sp,5.6,.6),wob=.2,b=.12,tint=t)
def tree(p):
    """the old plane tree of the square"""
    P=[]
    def br(a,d,l,r,n):
        a=np.array(a,float);d=d/np.linalg.norm(d);k=4;q=a
        for i in range(k):
            e=q+d*l/k;d=d+(R.random(3)-.5)*.35+[0,0,.06];d/=np.linalg.norm(d);x=e-q;L=np.linalg.norm(x);x/=L;y=np.cross([.3,.1,1],x);y/=np.linalg.norm(y);rr=r*(1-.45*i/k);turned('beam',Fr(q,np.stack([y,np.cross(x,y),x],1)),[(rr*1.05,-.05),(rr*.93,L*1.05)],9 if n>2 else 6,(.75,.72,.66),.03);q=e
        if n==0 or r<.05:
            P.append(q);return
        for i in range(3):br(q,d+(R.random(3)-.5)*[1.7,1.7,.9],l*.74,r*.55,n-1)
    f=np.array(p,float)
    for i in range(6):a=i*1.05;br(f+[math.cos(a)*.35,math.sin(a)*.35,.55],np.array([math.cos(a),math.sin(a),-.42]),1.5,.22,0)
    P.clear();br(f,np.array([.05,0,1.]),3.6,.62,4);P=np.array(P);n=26;Q=np.repeat(P,n,0)+R.normal(0,.48,(len(P)*n,3));c=P.mean(0);N=Q-c;N/=np.linalg.norm(N,axis=1,keepdims=True);leafs(Q,N,.19,(.42,.22,.05));return P
FLIP=True
def scene():
    def st(u,v):
        y=-14+v*58;x=cx(y)+(u-.5)*30;return x,y,ground(x,y)
    grid('earth',st,*((46,90) if LITE else (100,190)),(.8,.8,.82),uv=lambda P,u,v:np.stack([P[...,0],P[...,1]],-1)/3.4)
    def co(u,v):
        y=-13+v*44;w=2.55+.25*noise(y*.8,y*0);x=cx(y)+(u-.5)*2*w;return x,y,ground(x,y)+.05*(1-(np.abs(u-.5)*2)**8)-.01
    grid('cobble',co,*((12,90) if LITE else (22,170)),(1,1,1.02),uv=lambda P,u,v:np.stack([P[...,0],P[...,1]],-1)/3.)
    def sq(u,v):
        a=u*2*pi;r=v*9.5;x=1.2-np.sin(a)*r;y=33.5+np.cos(a)*r*.8;return x,y,ground(x,y)+.035
    grid('cobble',sq,60,26,(1,1,1.02),flip=FLIP,uv=lambda P,u,v:np.stack([P[...,0],P[...,1]],-1)/3.)
    # kerb stones and single cobbles that stick out
    for y in np.arange(-13,31,.42):
        for s in(-1,1):
            yy=y+R.random()*.1;x=float(cx(yy))+s*(2.6+.1*R.random());box('stone',Fr((x,yy,float(ground(np.array(x),np.array(yy)))+.02),rot((R.random()-.5)*.3,'z')),(0,0,0),(.24,.38,.24),wob=.07,b=.06,var=.25)
    for i in range(90 if LITE else 420):
        y=-11+R.random()*30;x=float(cx(y))+(R.random()-.5)*4.6;s=.10+R.random()*.10;turned('stone',Fr((x,y,float(ground(np.array(x),np.array(y)))-.0),rot(R.random()*6,'z')),[(s*1.1,-.02),(s,.045),(s*.6,.07),(0,.08)],7,(.8,.84,.95),.25)
    H=[house(-1,1.5,6.2,5.,(1.,.96,.86),0,floors=2),house(1,.2,5.4,5.,(.66,.80,.98),1,floors=3,h2=2.45,over=.5),house(-1,8.9,5.6,5.,(1.,.66,.34),3,floors=3,h2=2.4,over=.48),house(1,7.6,6.4,5.2,(1.,.95,.85),2,floors=2),
       house(-1,16.2,6.2,5,(.80,.90,.98),4,floors=2,gap=.15),house(1,15.3,6.0,5,(.95,.48,.34),7,floors=3,over=.45,h2=2.4),house(-1,23.6,6.2,5,(1,.93,.8),5,floors=3,over=.4,gap=.6),house(1,23.2,6.4,5.2,(1,.76,.42),6,floors=2,gap=.7),house(1,33,7,5.2,(.8,.9,1),8,floors=2,gap=5.2),house(-1,33,7,5.2,(1,.7,.5),9,floors=2,gap=5.6)]
    g=lambda x,y:(x+float(cx(y)),y,float(ground(np.array(x+float(cx(y))),np.array(y*1.)))+.02)
    # life of the street
    barrel(g(2.45,-1.9));barrel(g(2.5,-2.7),.9);crate(g(2.35,-3.6),.55,.3,(.55,.10,.03));crate(g(-2.35,-1.6),.6,-.2,(.62,.34,.05));crate((lambda p:(p[0],p[1],p[2]+.58))(g(2.5,-3.55)),.42,.8);pot(g(-2.5,-.5),1.2,(.7,.12,.2));pot(g(-2.4,.35),.85,(.75,.5,.1));pot(g(-2.55,3.9),1.3,(.7,.12,.2));barrel(g(-2.4,6.1));crate(g(-2.3,7.0),.6,.4,(.35,.45,.1));pot(g(2.45,4.6),1.2,(.75,.5,.1));pot(g(2.5,10.6),1.1,(.7,.12,.2));barrel(g(2.4,11.4));barrel(g(-2.45,13.4),1.05);pot(g(-2.4,19.),1.2,(.7,.12,.2))
    for r in range(5): # firewood
        for i in range(9-r%2):p=g(2.62,4.95+0);turned('beam',Fr((p[0]+.05,p[1]-3.4+i*.17+(r%2)*.08,p[2]+.09+r*.15),rot(pi/2,'y')@rot(R.random()*6,'z')),[(0,-.28),(.08,-.28),(.08,.25),(0,.25)],7,(.95,.85,.7),.3)
    for y,z in((2.6,5.2),(12.6,6.2),(20.5,6.5)):
        x=float(cx(y));strung((x-2.6,y,z+gz(y)*1.),(x+2.9,y+.8,z+gz(y)*1.),4,.7,34)
    # washing and rugs on a line
    y=5.6;x=float(cx(y));z=5.7+float(gz(y));L=rope((x-2.5,y,z),(x+2.6,y+.3,z+.1),.35,n=12)
    for i,(m,w,h,t) in enumerate((('cloth',.95,1.35,(1,1,1)),('plaster',.6,.8,(.9,.93,1)),('cloth',.7,1.0,(.8,.75,1.1)))):
        o=L[2+i*3];s=R.random()*9
        def fl(u,v,o=o,w=w,h=h,s=s):return o[0]+u*w,o[1]+.05*np.sin(u*9+s)*v+.10*v*v,o[2]-v*h+.02*np.cos(u*7)
        grid(m,fl,8,8,t,uv=lambda P,u,v,w=w,h=h:np.stack([u*w,v*h],-1)/1.1);grid(m,fl,8,8,t,True,uv=lambda P,u,v,w=w,h=h:np.stack([u*w,v*h],-1)/1.1)
    # the fountain with a stone back, and the tree
    c=Fr((1.4,34.5,float(ground(np.array(1.4),np.array(34.5)))));
    for i in range(12):a=i*pi/6;box('stone',c.at((0,0,0),rot(a,'z')),(0,-1.7,.3),(.92,.3,.62),wob=.05,b=.06,var=.2)
    turned('stone',c,[(.5,0),(.42,.5),(.3,1.2),(.42,1.5),(.75,1.6),(.75,1.7),(0,1.72)],12,(1,1,1.05))
    T=tree((-4.2,37.5,float(ground(np.array(-4.2),np.array(37.5)))))
    for i in range(0,len(T),13):
        if T[i][2]>3:rope(T[i],T[i]-[0,0,1.1],0,.008,n=1);lantern(Fr(T[i]-[0,0,1.25]),(0,0,0),50,1.3)
    # the far side of the square: a low wall with lamps, and roofs that climb the slope behind it
    for i in range(40):
        a=-1.25+2.5*i/39;x=1.2+math.sin(a)*9.6;y=33.5+math.cos(a)*8.6
        for k in range(2):box('stone',Fr((x,y,float(ground(np.array(x),np.array(y)))+.2+k*.4),rot(-a,'z')),(0,0,0),(.66,.5,.41),wob=.07,b=.06,var=.25)
        if i%7==3:lantern(Fr((x,y,float(ground(np.array(x),np.array(y)))+1.35)),(0,0,0),55,1.5)
    H.append(house(-1,45,6.4,5,(.9,.92,1),10,floors=3,over=.4,gap=1.4));H.append(house(1,46,6,5,(1,.7,.45),11,floors=2,gap=3.4));H.append(house(-1,52,6,5,(1,.9,.8),12,floors=2,gap=5.5));H.append(house(1,53.5,6.4,5,(.85,.9,1),13,floors=3,gap=6.5,over=.4))
    cliffs();viaduct()
    global _H;_H=H
    # near things that frame the picture: a stone arch over the start of the street
    for s in(-1,1):
        for i in range(11):box('stone',Fr((float(cx(-7.))+s*3.25,-7.,float(gz(np.array(-7.)))+.2+i*.42)),(0,0,0),(1.1+.2*(i%2),1.1,.41),wob=.08,b=.06,var=.22)
    for i in range(15):
        a=pi*(i+.5)/15;box('stone',Fr((float(cx(-7.))+math.cos(a)*3.0,-7.,float(gz(np.array(-7.)))+4.75+math.sin(a)*1.9)),(0,0,0),(.68,1.15,.66),rot(-(a-pi/2),'y'),wob=.07,b=.06,var=.22)
    vine(Fr((float(cx(-7.)),-7.,0)),-2.6,6.2,2.2,3.4,-.6,520);vine(Fr((float(cx(-7.)),-7.,0)),2.2,6.4,1.6,1.7,-.6,260)
# ---- into Blender
def material(m):
    M_=bpy.data.materials.new(m);M_.use_nodes=True;n=M_.node_tree.nodes;l=M_.node_tree.links;b=next(x for x in n if x.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.85;a=n.new('ShaderNodeVertexColor');a.layer_name='tint'
    if m=='glow':
        e=n.new('ShaderNodeEmission');e.inputs['Strength'].default_value=4;l.new(a.outputs[0],e.inputs[0]);l.new(e.outputs[0],next(x for x in n if x.type=='OUTPUT_MATERIAL').inputs[0]);return M_
    f=f'{TEX}/t_{m}.png'
    if m=='iron':b.inputs['Base Color'].default_value=(.03,.03,.035,1);b.inputs['Roughness'].default_value=.5;return M_
    if m=='leaf' or not os.path.exists(f):
        if m!='leaf':
            x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[7].default_value=dict(plaster=(.6,.55,.45,1),planks=(.22,.14,.08,1),beam=(.14,.08,.045,1),cobble=(.2,.2,.21,1),stone=(.3,.28,.26,1),clay=(.42,.15,.07,1),rock=(.16,.18,.22,1),earth=(.13,.10,.07,1),cloth=(.4,.06,.05,1))[m];l.new(a.outputs[0],x.inputs[6]);l.new(x.outputs[2],b.inputs['Base Color'])
        else:l.new(a.outputs[0],b.inputs['Base Color'])
        return M_
    t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f);x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;l.new(t.outputs[0],x.inputs[6]);l.new(a.outputs[0],x.inputs[7]);l.new(x.outputs[2],b.inputs['Base Color'])
    u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=.55;u.inputs['Distance'].default_value=.04;l.new(t.outputs[0],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal']);return M_
def to_blender():
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;O={}
    for m,q in M.items():
        P,N,U,C,F=(np.concatenate(v) for v in(q.p,q.n,q.u,q.c,q.t));e=bpy.data.meshes.new(m);e.vertices.add(len(P));e.vertices.foreach_set('co',P.ravel());e.loops.add(F.size);e.loops.foreach_set('vertex_index',F.ravel());e.polygons.add(len(F));e.polygons.foreach_set('loop_start',np.arange(len(F))*3);e.update();e.uv_layers.new(name='uv').data.foreach_set('uv',U[F.ravel()].ravel())
        a=e.color_attributes.new('tint','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).ravel());e.shade_smooth();e.normals_split_custom_set_from_vertices(N.astype(np.float32));e.materials.append(material(m));o=bpy.data.objects.new(m,e);S.collection.objects.link(o);O[m]=(o,P,N,U,C,F)
    return S,O
def lights(S):
    for i,(p,w,c,r) in enumerate(LAMPS):
        l=bpy.data.lights.new('l','POINT');l.energy=w*PW;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=p;S.collection.objects.link(o)
    from mathutils import Vector
    l=bpy.data.lights.new('moon','SUN');l.energy=3.4;l.color=(.42,.62,1);l.angle=.03;o=bpy.data.objects.new('moon',l);o.rotation_euler=Vector((.10,-.90,-.52)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');b.inputs[0].default_value=(.045,.105,.24,1);b.inputs[1].default_value=.55
    S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.max_bounces=4;S.cycles.use_denoising=True
VIEW=dict(street=((.2,-9.2,1.75),(1.1,10,4.9),21),mid=((-.6,-3.,2.2),(1.6,16,5.4),24),door=((1.0,3.6,2.0),(-2.4,9.6,3.0),28),square=((2.6,22,4.8),(-1.5,42,9.5),22))
if __name__=='__main__':
    scene();print({k:(sum(len(x) for x in q.p),sum(len(x) for x in q.t)) for k,q in M.items()},'triangles',sum(sum(len(x) for x in q.t) for q in M.values()),'lamps',len(LAMPS),flush=True)
    S,O=to_blender();lights(S)
    if sys.argv[1]=='look':
        S.cycles.samples=int(sys.argv[3]) if len(sys.argv)>3 else 24;p,a,f=VIEW[sys.argv[4] if len(sys.argv)>4 else 'street'];from mathutils import Vector
        c=bpy.data.cameras.new('c');c.lens=f;o=bpy.data.objects.new('c',c);z=float(gz(np.array(p[1]*1.)));o.location=(p[0]+float(cx(p[1])),p[1],p[2]+(z if p[1]<20 else 0));o.rotation_euler=(Vector(a)+Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o);S.camera=o;S.render.resolution_x=960;S.render.resolution_y=540;S.view_settings.view_transform='AgX';S.view_settings.exposure=.6;S.render.filepath=sys.argv[2];bpy.ops.render.render(write_still=True)

    else:
        # 1: what can be seen from where people walk: a small light at every place an eye can be; a point that gets nothing is thrown away. 2: the real light
        import time;t0=time.time();n=int(sys.argv[3]) if len(sys.argv)>3 else 96;S.cycles.use_denoising=False;real=[o for o in S.collection.objects if o.type=='LIGHT'];bg=next(x for x in S.world.node_tree.nodes if x.type=='BACKGROUND')
        # every point becomes one tiny triangle that fills one pixel of a picture, so all points are lit in one go
        names=[m for m in O if m!='glow'];P=np.concatenate([O[m][1] for m in names]);N=np.concatenate([O[m][2] for m in names]);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;cut=np.cumsum([0]+[len(O[m][1]) for m in names]);k=len(P);w=1024;hh=int(np.ceil(k/w))
        t=np.cross(N,np.where(np.abs(N[:,2:])<.9,[[0,0,1.]],[[1.,0,0]]));t/=np.linalg.norm(t,axis=1,keepdims=True);bt=np.cross(N,t);c=P+N*.006;e=.002;Q=np.stack([c-t*e-bt*e,c+t*e*3-bt*e,c-t*e+bt*e*3],1).reshape(-1,3);i=np.arange(k);px=np.stack([i%w,i//w],1);uv=(np.stack([px+[0.02,.02],px+[1.95,.02],px+[.02,1.95]],1)).reshape(-1,2)/[w,hh]
        me=bpy.data.meshes.new('points');me.vertices.add(k*3);me.vertices.foreach_set('co',Q.ravel());me.loops.add(k*3);me.loops.foreach_set('vertex_index',np.arange(k*3));me.polygons.add(k);me.polygons.foreach_set('loop_start',i*3);me.update();me.uv_layers.new(name='uv').data.foreach_set('uv',uv.ravel());mt=bpy.data.materials.new('points');mt.use_nodes=True;im=bpy.data.images.new('light',w,hh,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color';tn=mt.node_tree.nodes.new('ShaderNodeTexImage');tn.image=im;mt.node_tree.nodes.active=tn;me.materials.append(mt);po=bpy.data.objects.new('points',me);S.collection.objects.link(po)
        for v_ in('visible_diffuse','visible_glossy','visible_shadow','visible_camera'):setattr(po,v_,False)
        S.render.bake.margin=0
        def bake(samples,flt):
            S.cycles.samples=samples
            for q in S.collection.objects:q.select_set(False)
            po.select_set(True);bpy.context.view_layer.objects.active=po;bpy.ops.object.bake(type='DIFFUSE',pass_filter=flt);v=np.empty(w*hh*4,np.float32);im.pixels.foreach_get(v);v=v.reshape(-1,4)[:k,:3];print('baked',round(time.time()-t0),flush=True);d={m:v[cut[j]:cut[j+1]].copy() for j,m in enumerate(names)};d['glow']=np.ones((len(O['glow'][1]),3));return d
        L=bake(n,{'DIRECT','INDIRECT'})
        for o in real:o.hide_render=True
        bg.inputs[1].default_value=0
        for y in np.arange(-12,40,2.2):
            for x in(-1.9,0,1.9):
                for z in(1.0,3.0):
                    l=bpy.data.lights.new('e','POINT');l.energy=9000;l.shadow_soft_size=.3;o=bpy.data.objects.new('e',l);o.location=(float(cx(y))+x,y,float(gz(np.array(y*1.)))+z);S.collection.objects.link(o)
        E_=bake(20,{'DIRECT'});head={'order':[]};blob=b'';tot=0
        for m,(o,P,N,U,C,F) in O.items():
            see=E_[m].max(1)>1e-5;F=F[see[F].any(1)] if m not in('glow','earth','cobble') else F;use=np.unique(F);new=np.full(len(P),-1);new[use]=np.arange(len(use));F=new[F];P,N,U,C,l=P[use],N[use],U[use],C[use],L[m][use]
            P=np.stack([P[:,0],P[:,2],-P[:,1]],1);N=np.stack([N[:,0],N[:,2],-N[:,1]],1);a,b=P.min(0),P.max(0);U=U-np.floor(U.min(0));um=float(max(1,np.abs(U).max()))
            if m=='leaf':col=l*C
            elif m=='glow':col=C*2.2
            else:col=l*C
            col=np.sqrt(np.clip(col/4,0,1)) # light up to 4, finer in the dark
            d=[np.round((P-a)/(b-a)*65535).astype('<u2'),np.concatenate([np.round(N*127),np.zeros((len(N),1))],1).astype('i1'),np.round(U/um*65535).astype('<u2'),np.concatenate([np.round(col*255),np.full((len(col),1),255)],1).astype('u1'),F.astype('<u4')]
            d[0]=np.concatenate([d[0],np.zeros((len(P),1),'<u2')],1);head[m]=dict(at=len(blob),v=len(P),i=int(F.size),min=a.tolist(),max=b.tolist(),um=um);tot+=len(F)
            for x in d:blob+=x.tobytes()
            print(m,len(P),len(F),'light',np.round(np.percentile(l,[10,50,95]),3))
        head['lamps']=[[*np.round([p[0],p[2],-p[1]],2).tolist(),w] for p,w,c,r in LAMPS];h=json.dumps(head).encode();h+=b' '*(-len(h)%4);open(sys.argv[2],'wb').write(struct.pack('<I',len(h))+h+blob);print('triangles left',tot,'MB',round(len(blob)/1e6,1),'s',round(time.time()-t0))
