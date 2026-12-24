"""The hairstyles of HSTY in nikol-game.js: ribbons of hair grown over the skull. az 0 = forehead, pol 0 = crown, 1.57 = ear height.
Painted pale; the game gives them the chosen colour."""
import numpy as np,math
PI=math.pi;SG=7
def rib(k,P,W,rng,taper=.35,up=None):
    P=np.asarray(P,float);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;q=(P-(k.hc if up is None else up));q[:,2]*=.6;q/=np.linalg.norm(q,axis=1,keepdims=True)+1e-9;x=np.cross(d,q);x/=np.linalg.norm(x,axis=1,keepdims=True)+1e-9
    a=rng.normal(0,.35);x=x*math.cos(a)+q*math.sin(a);t=np.linspace(0,1,len(P))[:,None];w=W*(1-taper*t);c=rng.integers(0,4);row=np.empty((2*len(P),3));row[0::2]=P-x*w;row[1::2]=P+x*w
    k.fur_.append((row,np.array([[(c+e)/4,.66-.32*s/(len(P)-1)] for s in range(len(P)) for e in(0,1)]),'headn'))
def on(k,az,pol,off):return k.skull(np.asarray(az,float)[None],np.asarray(pol,float)[None],0,T=k.TS)[0]+0 if off is None else lift(k,az,pol,off)
def lift(k,az,pol,off):
    p=k.skull(np.asarray(az,float)[None],np.asarray(pol,float)[None],.0,T=k.TS)[0];q=p-k.hc;return p+q/np.linalg.norm(q,axis=1,keepdims=True)*np.asarray(off)[:,None]
def line(az):
    """how far down the hair grows at this side of the head"""
    a=abs((az+PI)%(2*PI)-PI);return float(np.interp(a,[0,.55,.95,1.25,1.7,2.3,PI],[.92,.95,1.18,1.50,1.72,1.98,2.02]))
def roots(rng,n,lo=.0,hi=1.):
    for _ in range(n):
        a=rng.uniform(-PI,PI);yield a,line(a)*math.sqrt(rng.uniform(lo*lo,hi*hi))
def scalp(k,down=1.03):
    """a closed layer right on the skin, so no scalp shows between the strands"""
    n=44;t=np.linspace(0,1,9)
    for lay in range(2):
        for i in range(n):
            a=-PI+2*PI*(i+.5*lay)/n;pe=line(a)*down*(1-.04*lay);P=lift(k,np.full(9,a),.015+(pe-.015)*t,np.full(9,.0035+.0012*lay)+.006*np.clip(1-t*3.5,0,1));q=P-k.hc;w=np.linalg.norm(q[:,:2],axis=1)*PI/n*1.75;x=np.array([math.cos(a),math.sin(a),0]);row=np.empty((18,3));row[0::2]=P+x*w[:,None];row[1::2]=P-x*w[:,None]
            c=(i*7+lay)%4;k.fur_.append((row,np.array([[(c+e)/4,.64-.20*s/8] for s in range(9) for e in(.06,.94)]),'headn'))
def cap(k,rng,n,L=.55,W=.012,off=.006,part=0.,wave=0.):
    """hair lying on the head, combed away from the crown"""
    for a,p in roots(rng,n,.02,.93):
        t=np.linspace(0,1,SG);pe=min(line(a)*1.04,p+L*rng.uniform(.7,1.2));az=a+part*np.sin(t*1.5)*(.25 if math.cos(a)>0 else .1)+wave*np.sin(t*9+a*3)*.05;rib(k,lift(k,az,p+(pe-p)*t,off+.006*np.sin(t*PI)+rng.uniform(0,.004)),W,rng)
def pull(k,rng,n,tie,side=0,W=.011):
    """hair combed tight towards a knot"""
    tie=np.array(tie);q=tie-k.hc;q/=np.linalg.norm(q)
    for a,p in roots(rng,n,.15,1.):
        s=math.copysign(1,math.sin(a))
        if side and s!=side:continue
        P0=lift(k,[a],[p],[.004])[0];v0=(P0-k.hc);l0=np.linalg.norm(v0);v0/=l0;t=np.linspace(0,1,9);w=math.acos(np.clip(v0@q,-1,1));V=(np.sin((1-t)*w)[:,None]*v0+np.sin(t*w)[:,None]*q)/max(math.sin(w),.05)
        V/=np.linalg.norm(V,axis=1,keepdims=True);az=np.arctan2(V[:,0],-V[:,1]);po=np.arccos(np.clip(V[:,2],-1,1));P=lift(k,az,po,np.full(9,.006)+.004*np.sin(t*PI));P[-1]=tie+rng.normal(0,.006,3);rib(k,P,W,rng,.15)
def tail(k,rng,n,a,L,back=.5,r=.028,wave=.012,sidev=0.):
    a=np.array(a)
    for i in range(n):
        o=rng.normal(0,1,3);o/=np.linalg.norm(o);l=L*rng.uniform(.75,1.05);t=np.linspace(0,1,10);b=r*np.sin(np.clip(t*1.1+.1,0,1)*PI)**.7*rng.uniform(.3,1);P=np.stack([a[0]+o[0]*b+sidev*t+wave*np.sin(t*6+i)*.3,a[1]+back*L*(t*.55-t*t*.42)+o[1]*b,a[2]-l*(t**1.35)+.02*np.sin(t*PI)+o[2]*b*.2],1);rib(k,P,.011,rng,.5,up=a+[0,-.05,-L*.4])
def bun(k,rng,c,r,n=90):
    c=np.array(c)
    for i in range(n):
        u=rng.normal(0,1,3);u/=np.linalg.norm(u);v=np.cross(u,rng.normal(0,1,3));v/=np.linalg.norm(v);t=np.linspace(0,2.1,8);R=r*rng.uniform(.82,1.02);rib(k,c+R*(np.cos(t)[:,None]*u+np.sin(t)[:,None]*v),.011,rng,.1,up=c)
def braid(k,rng,a,L,sx):
    a=np.array(a);n=26;t=np.linspace(0,1,n)
    for j in range(3):
        ph=j*2*PI/3+t*L*62;r=.017*(1-.45*t);c=np.stack([a[0]+sx*(.012*np.sin(t*PI*.5))+r*np.sin(ph),a[1]-.075*np.sin(np.clip(t*1.6,0,1)*PI/2)+.010*np.sin(ph*2),a[2]-L*t],1)
        for i in range(7):
            o=rng.normal(0,.0045,3);s0=0
            for s0 in range(0,n-1,6):rib(k,c[s0:min(n,s0+8)]+o,.0085*(1-.3*t[s0]),rng,.05,up=a-[0,0,L*t[s0]]+np.array([0,.03,0]))
    tail(k,rng,14,c.mean(0)*0+[a[0]+sx*.012,a[1]-.075,a[2]-L],.05,0,.010,0)
def knot(k,c,r=.016):k.disc('tie%d'%len(k.fur_),c,(0,1,.2),r,'strap','headn')
def hs_short(k):scalp(k);r=np.random.default_rng(11);cap(k,r,620,.42,.0115,part=1.);knot(k,k.hc,.004)
def hs_long(k):
    scalp(k);r=np.random.default_rng(12);cap(k,r,420,.6,.0125,part=.6);knot(k,k.hc,.004)
    for a,p in roots(r,560,.0,.55):
        s=math.copysign(1,math.sin(a));a1=s*max(abs(a),1.05)+r.normal(0,.10);t=np.linspace(0,1,6);P=lift(k,a+(a1-a)*t**.6,p+(1.62-p)*t,.008+.008*np.sin(t*PI)+0*t);e=P[-1];L=r.uniform(.20,.31);u=np.linspace(.12,1,7);d=np.array([e[0]*.10,.018,-1.]);Q=e+d*L*u[:,None]+np.stack([.010*np.sin(u*7+a*5),.008*np.cos(u*6+a*3)+.030*u*(e[1]>0),0*u],1);rib(k,np.concatenate([P,Q]),.0125,r,.45)
def hs_pony(k):scalp(k);r=np.random.default_rng(13);T=k.hc+[0,.128,.045];pull(k,r,520,T);tail(k,r,110,T+[0,.012,0],.30,.62,.034);knot(k,T,.020)
def hs_buns(k):
    scalp(k);r=np.random.default_rng(14)
    for s in(-1,1):T=k.hc+[s*.058,.036,.092];pull(k,r,420,T,s);bun(k,r,T+[s*.014,.004,.018],.036);knot(k,T,.018)
def hs_braids(k):
    scalp(k);r=np.random.default_rng(15)
    for s in(-1,1):T=k.hc+[s*.088,.040,-.062];pull(k,r,440,T,s);braid(k,r,T,.27,s);knot(k,T,.014)
def hs_curly(k):
    scalp(k);r=np.random.default_rng(16);cap(k,r,260,.3,.012);knot(k,k.hc,.004)
    for a,p in roots(r,640,.0,.98):
        c=lift(k,[a],[p],[.012])[0];n=c-k.hc;n/=np.linalg.norm(n);x=np.cross(n,r.normal(0,1,3));x/=np.linalg.norm(x);y=np.cross(n,x);t=np.linspace(0,1,9);R=r.uniform(.010,.016);h=r.uniform(.020,.045);rib(k,c+n*(h*t)[:,None]+R*(np.cos(t*8)[:,None]*x+np.sin(t*8)[:,None]*y),.0075,r,.2)
def spikes(k,r,n,H_,sel,W=.012):
    for a,p in roots(r,n,.0,.95):
        c=lift(k,[a],[p],[.002])[0]
        if not sel(c-k.hc):continue
        n_=c-k.hc;n_/=np.linalg.norm(n_);d=n_*.8+np.array([0,.25,.75]);d/=np.linalg.norm(d);t=np.linspace(0,1,6);h=H_*r.uniform(.65,1.1);rib(k,c+d*(h*t)[:,None]+np.array([0,.25,-.12])*(h*t*t)[:,None]+r.normal(0,.004,3),W,r,.85)
def hs_spiky(k):scalp(k);r=np.random.default_rng(17);cap(k,r,380,.25,.011);spikes(k,r,520,.062,lambda v:v[2]>.0);knot(k,k.hc,.004)
def hs_mohawk(k):scalp(k);r=np.random.default_rng(18);cap(k,r,420,.16,.009,off=.002);spikes(k,r,2600,.105,lambda v:abs(v[0])<.020 and v[2]>-.02,.013);knot(k,k.hc,.004)

def hs_one(k):
    """one long braid down the back: the girl of the story"""
    scalp(k);r=np.random.default_rng(21);T=k.hc+[0,.112,-.035];pull(k,r,640,T);braid(k,r,T,.46,0);knot(k,T,.014)
