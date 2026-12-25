import numpy as np,math
from scipy.ndimage import gaussian_filter as G,zoom,distance_transform_edt as edt,map_coordinates
rng=np.random.default_rng(7);PI=math.pi
_h=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)])
# colours by meaning: a hero's palette swaps a whole family, lighter and darker shades keep their distance
FAM=dict(steel='#8f9496 #7d8386 #74777a #858b8e #80868a #a9b0b4',gold='#a58248 #caa35a #b08a4a #c29a52 #d9b670 #e0bd78 #b98f48 #a8803c #9c7c46 #b08a48 #a5824e #9a7638 #c9a35c',leather='#46291a #2e1f16 #5a3420 #4a2b1a #3b2417 #3d2618 #5f3a22 #38241a #6b4a30 #54351f #3a2015',main='#571c19',trim='#d9cdb0 #1d1513',dark='#3a3532',cloak='#4e1816 #6a2c22 #2a1512',lace='#6b2a1c',fur='#3a2d23 #6d5a49 #4a3b30 #8b7763 #2e241d #a39078 #1f1814 #4b3c30',hair='#3b281a #2c1d13 #1e130c #4d3521 #5c4129',wood='#4a3424 #2a1c12 #6d5038',gem='#7a1f1a',rust='#4a2a1a',dirt='#2b231b')
WHO={h:(k,v.split()[0]) for k,v in FAM.items() for h in v.split()}
PAL={}
def hx(s):
    c=_h(s);w=WHO.get(s)
    if w and PAL.get(w[0]):
        t=_h(PAL[w[0]]);a,b=c.mean(),_h(w[1]).mean();return np.clip(t*(a/b)**.8,0,1)
    return c
def noise(h,w,cell,o=3):
    out=np.zeros((h,w));a=1;t=0
    for k in range(o):
        n=(max(2,int(h/cell)+3),max(2,int(w/cell)+3));g=rng.random(n);yy,xx=np.mgrid[0:h,0:w];out+=a*map_coordinates(g,[yy/cell,xx/cell],order=1,mode='wrap') if cell<3 else a*map_coordinates(g,[yy/cell,xx/cell],order=3,mode='wrap');t+=a;a*=.5;cell=max(1.01,cell/2)
    return np.clip(out/t,0,1)
def st(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t):
    t=np.clip(t,0,1)[...,None];return a*(1-t)+b*t
def voro(h,w,cell):
    n=int(h*w/cell**2)+4;p=np.ones((h,w),bool);p[rng.integers(0,h,n),rng.integers(0,w,n)]=0;return edt(p)/cell
class K:
    """one paint job: u across, v down, both in metres"""
    def __init__(s,wh,ppm):
        s.w,s.h=max(8,int(wh[0]*ppm)),max(8,int(wh[1]*ppm));s.p=ppm;s.v,s.u=np.mgrid[0:s.h,0:s.w]/ppm;s.W,s.Hh=wh;s.H=np.zeros((s.h,s.w));s.C=np.zeros((s.h,s.w,3));s.R=np.full((s.h,s.w),.8);s.M=np.zeros((s.h,s.w))
        s.ed=np.minimum.reduce([s.u,s.W-s.u,s.v,s.Hh-s.v])
    def n(s,m,o=3):return noise(s.h,s.w,max(1.01,m*s.p),o)
    def leather(s,c,wear=1):
        g=voro(s.h,s.w,.0035*s.p);big=s.n(.05);cr=np.abs(s.n(.03,4)-.5)*2;s.H+=.35*np.clip(g,0,1)+1.2*big;s.H-=.7*(1-st(cr,0,.07))
        c=hx(c);s.C=mix(c*.55,c*1.25,.25+.75*s.n(.04,4));s.C=mix(s.C,c*.35,(1-st(cr,0,.08))*.7);s.C=mix(s.C,hx('#a5805a'),st(s.n(.02,4),.6,.85)*.45*wear);s.R=.52+.3*s.n(.02)
    def wool(s,c,tw=.0022):
        a=np.sin((s.u+s.v)*2*PI/tw/1.6)*np.sin(s.v*2*PI/tw);s.H+=.22*a+.5*s.n(.004,2);c=hx(c);s.C=mix(c*.6,c*1.2,.2+.6*s.n(.05,4)+.12*a);s.R=.94-.06*s.n(.02)
    def steel(s,c='#8f9496',rust=1,dent=1):
        d=G(s.n(.018,2),1);s.H+=2.2*dent*d;sc=np.zeros((s.h,s.w))
        for _ in range(int(s.W*s.Hh*4200)):
            x,y=rng.integers(0,s.w),rng.integers(0,s.h);a=rng.normal(.5,.9);L=rng.integers(8,60)
            i=np.arange(L);X=(x+i*np.cos(a)).astype(int);Y=(y+i*np.sin(a)).astype(int);k=(X>=0)&(X<s.w)&(Y>=0)&(Y<s.h);sc[Y[k],X[k]]=rng.uniform(.3,1)
        s.H-=.5*sc;c=hx(c);s.C=mix(c*.62,c*1.05,s.n(.06,4));s.C=mix(s.C,c*1.35,sc*.6);s.R=.34+.26*s.n(.03,4)-.08*sc;s.M[:]=1
        r=st(s.n(.035,5),.62,.8)*rust;s.C=mix(s.C,hx('#4a2a1a'),r*.75);s.R=np.maximum(s.R,.85*r);s.M*=1-.8*r
    def grime(s,k=.5,below=0):
        g=st(s.n(.09,5),.42,.8)*k
        if below:g=np.maximum(g,st(s.v,s.Hh*(1-below),s.Hh)*(.4+.6*s.n(.02,4))*.85)
        s.C=mix(s.C,hx('#2b231b'),g);s.R=np.clip(s.R+.25*g,0,1)
    def stitch(s,d,c='#b79a6a'):
        """a seam d metres from the edges"""
        L=s.u+s.v;m=(np.abs(s.ed-d)<.0011)&((L%.009)<.006);s.H-=1.2*np.exp(-((s.ed-d)/.002)**2);s.H+=1.6*m;s.C=mix(s.C,hx(c),m*.8)
    def rim(s,w,c,h=3,gold=1):
        k=1-st(s.ed,w*.8,w);b=np.sin(np.clip(s.ed/w,0,1)*PI);s.H+=h*b*k+0;q=K((s.W,s.Hh),s.p);q.steel(c,rust=.4,dent=.4);s.C=mix(s.C,q.C,k);s.R=s.R*(1-k)+q.R*k;s.M=s.M*(1-k)+q.M*k;s.C=mix(s.C,hx('#15100c'),np.exp(-((s.ed-w*1.05)/.0022)**2)*.8)
    def rivets(s,pts,r=.0045,c='#b08a4a'):
        for x,y in pts:
            d=np.hypot(s.u-x,s.v-y);k=1-st(d,r*.85,r);s.H+=2.6*np.sqrt(np.clip(1-(d/r)**2,0,1));s.C=mix(s.C,hx(c)*1.0,k);s.M=np.maximum(s.M,k);s.R=s.R*(1-k)+.36*k;s.C=mix(s.C,hx('#120d0a'),np.exp(-((d-r*1.15)/.0014)**2)*.7)
def rosette(k,x,y,r,depth=1.6,c='#caa35a'):
    """six-petal rosette, an old wood carving pattern"""
    dx,dy=k.u-x,k.v-y;d=np.hypot(dx,dy)/r;f=np.full(d.shape,9.)
    for i in range(6):
        a=i*PI/3;cx,cy=np.cos(a),np.sin(a);A=np.hypot(dx/r-np.cos(a+PI/6)*.5,dy/r-np.sin(a+PI/6)*.5)*0
        p1=np.hypot(dx/r-np.cos(a+PI/3),dy/r-np.sin(a+PI/3));p2=np.hypot(dx/r-np.cos(a-PI/3),dy/r-np.sin(a-PI/3));f=np.minimum(f,np.maximum(p1,p2)-1)
    pet=1-st(f,-.03,.01);rg=np.exp(-((d-1.0)/.045)**2)+np.exp(-((d-1.13)/.025)**2)*.6;k.H-=depth*pet*st(-f,0,.12);k.H+=depth*.8*rg;ln=np.exp(-(f/.03)**2)*(d<1.02);k.C=mix(k.C,hx(c),np.clip(rg+ln*.8,0,1)*.85);k.C=mix(k.C,k.C*.45,pet*.6)
def P_lamellar(k):
    k.leather('#2e1f16');q=K((k.W,k.Hh),k.p);q.steel('#7d8386',rust=1.1)
    rh,pw=.05,.031;row=np.floor((k.v+.004)/rh);fv=((k.v+.004)%rh)/rh;fu=((k.u+row%2*pw/2)%pw)/pw;col=np.floor((k.u+row%2*pw/2)/pw)
    x=np.abs(fu-.5)*pw;y=fv*rh;L=.0142;tp=np.clip((L-y),0,L);ins=np.minimum(L-np.sqrt(np.where(y>rh-L,(y-(rh-L))**2,0)+x**2),y-.0006);m=st(ins,.0002,.0012)
    var=rng.random((40,80))[row.astype(int)%40,col.astype(int)%80];bev=st(ins,0,.004)
    k.H+=m*(1.5+2.0*bev+2.6*fv+1.2*np.cos((fu-.5)*PI))+q.H*m*.5
    c=q.C*(.72+.5*var[...,None]);c=mix(c,hx('#d8d6cc'),(1-st(ins,.0004,.0024))*.55*m);k.C=mix(k.C,c,m);k.M=q.M*m;k.R=k.R*(1-m)+(q.R+.08*(var-.5))*m
    # leather lacing through every plate
    lac=(np.abs(y-.010)<.0024)*(np.abs(x)<.0095)+(np.abs(x-.0095)<.0016)*(y<.012);lac=G(np.clip(lac,0,1).astype(float),.7);k.H+=2.8*lac;k.C=mix(k.C,hx('#6b2a1c')*(.6+.7*k.n(.006)[...,None]),lac);k.M*=1-lac;k.R=k.R*(1-lac)+.75*lac
    k.C=mix(k.C,hx('#120d0a'),(1-m)*.6*(1-lac));k.C*=(.62+.38*st(fv,0,.35))[...,None]
    e=np.minimum(k.v,k.Hh-k.v);b=1-st(e,.017,.019);q=K((k.W,k.Hh),k.p);q.leather('#5a3420');k.C=mix(k.C,q.C,b);k.R=k.R*(1-b)+q.R*b;k.M*=1-b;k.H=k.H*(1-b)+b*(5+q.H);
    s=(np.abs(e-.0145)<.0011)&((k.u%.009)<.006);k.C=mix(k.C,hx('#b79a6a'),s*.8);k.H+=1.3*s;k.grime(.4)
def P_wool_trim(k):
    k.wool('#571c19');k.grime(.5);a=k.Hh-k.v
    PT=["#..#..#",".#.#.#.","..###..","###.###","..###..",".#.#.#.","#..#..#"]
    def band(y0,cell,n,c1,c2):
        i=((k.u/cell)%14).astype(int);i=np.where(i>6,13-i,i);j=((a-y0)/cell);jj=np.clip(j,0,n-1).astype(int);on=(j>=0)&(j<n);J=np.abs(jj-n//2)
        dia=((np.abs(i-3)+J)%4==0)|((i==J)&(J<4));cr=(i+J<2);g=on&dia;k.C=mix(k.C,hx('#1d1513')*(.8+.4*k.n(.004)[...,None]),on*.9);k.C=mix(k.C,hx(c1),g*.9);k.C=mix(k.C,hx(c2),(on&cr)*.9);th=.5+.5*np.sin(k.u*2*PI/.0016);k.H+=on*(.8+.9*g*th)
    band(.012,.0042,13,'#b98f48','#d9cdb0')
    for y in(.008,.071):k.C=mix(k.C,hx('#a8803c'),np.exp(-((a-y)/.0022)**2)*.9);k.H+=1.6*np.exp(-((a-y)/.0025)**2)
    k.grime(.25,.3)
def P_wool_dark(k):k.wool('#3a3532',.003);k.grime(.4)
def P_cloak(k):
    k.wool('#4e1816',.004);k.C=mix(k.C,hx('#6a2c22')*np.ones(3),.35*k.n(.09,4))
    # sun-faded shoulders, dusty worn hem
    hem=st(k.v if k.v.mean()>0 else k.v,k.Hh*.72,k.Hh*1.0);k.C=mix(k.C,hx('#4a3a2c')*(.6+.8*k.n(.03,4)[...,None]),hem*.62)
    # stitched six-petal sign on the back, thread by thread
    x=k.u-k.W/2;y=k.v-k.Hh*.36;r=np.hypot(x,y);a=np.arctan2(y,x);R=.15;pet=np.zeros_like(r)
    for n in range(6):
        t=n*PI/3+PI/6;cx,cy=np.cos(t)*R*.5,np.sin(t)*R*.5;px,py=x-cx,y-cy;al=px*np.cos(t)+py*np.sin(t);ac=-px*np.sin(t)+py*np.cos(t);w=.019*np.clip(1-(al/(R*.5))**2,0,1);pet=np.maximum(pet,1-st(np.abs(ac)-w,-.002,.0015))*1.
    ring=np.exp(-((r-R*1.12)/.0045)**2)+np.exp(-((r-R*1.27)/.003)**2);dots=np.exp(-((r-R*1.195)/.004)**2)*(np.cos(a*24)>.35)
    g=np.clip(pet*(r<R)+ring+dots,0,1);th=.62+.38*np.sin((x+y)*2*PI/.0032);worn=st(k.n(.02,4),.12,.5);k.C=mix(k.C,hx('#a5824e')*th[...,None],g*.8*(.45+.55*worn));k.H+=1.3*g*th
    w=np.minimum(k.u,k.W-k.u);b=(1-st(w,.034,.036));k.C=mix(k.C,hx('#2a1512')*(.7+.5*k.n(.01)[...,None]),b);g=np.exp(-((w-.036)/.0028)**2)+np.exp(-((w-.012)/.002)**2)*.7;k.C=mix(k.C,hx('#b08a48'),np.clip(g,0,1));k.H+=1.5*g;k.grime(.3,.3)
def P_mail(k):
    p=.0095;H=np.zeros_like(k.H)
    for o in(0,1):
        y=(k.v+o*p*.42)/(p*.84);r=np.floor(y);x=(k.u+(o*.5)*p)/p;fx=(x%1-.5)*p;fy=(y%1-.5)*p*.84;d=np.hypot(fx,fy*1.05);t=np.clip(1-((d-p*.4)/(p*.17))**2,0,1);H=np.maximum(H,np.sqrt(t)*(1+.35*np.sin(np.arctan2(fy,fx)+o*PI)))
    q=K((k.W,k.Hh),k.p);q.steel('#80868a',rust=1.2,dent=.1);m=st(H,.1,.5);k.H=3*H;k.C=mix(hx('#0f0c0b')*np.ones(3),q.C*(.5+.6*np.clip(H,0,1.2)[...,None]),m);k.R=.9*(1-m)+q.R*m;k.M=m*q.M;e=k.Hh-k.v;b=1-st(e,.012,.013);k.C=mix(k.C,hx('#9a7638'),b*.6);k.grime(.3)
def P_belt(k):
    k.leather('#4a2b1a');e=np.minimum(k.v,k.Hh-k.v);k.ed=e;k.H+=2*np.sin(np.clip(e/.006,0,1)*PI/2);k.stitch(.009)
    for x in np.arange(.03,k.W,.062):rosette(k,x,k.Hh/2,.019,1.8,'#b98f48');k.rivets([(x+.031,k.Hh/2-.016),(x+.031,k.Hh/2+.016)],.0042)
    k.grime(.3)
def P_strap(k):
    k.leather('#3b2417');k.ed=np.minimum(k.v,k.Hh-k.v);k.H+=2*np.sin(np.clip(k.ed/.005,0,1)*PI/2);k.stitch(.007);k.rivets([(x,k.Hh/2) for x in np.arange(.02,k.W,.05)],.0038);k.grime(.3)
def P_studs(k):
    k.leather('#46291a');k.stitch(.007);k.rivets([(k.W/2,y) for y in np.arange(.04,k.Hh-.06,.034)],.0052);k.grime(.3,.2)
    y=k.Hh-.034;q=K((k.W,k.Hh),k.p);q.steel('#a58248',rust=.5);b=st(k.v,k.Hh-.052,k.Hh-.05);k.C=mix(k.C,q.C,b);k.M=np.maximum(k.M,b*q.M);k.R=k.R*(1-b)+q.R*b;k.H+=3*b;rosette(k,k.W/2,k.Hh-.026,.017,1.6,'#d9b670')
def P_leather_lace(k):
    k.leather('#3d2618');k.ed=np.minimum(k.v,k.Hh-k.v);k.H+=2*np.sin(np.clip(k.ed/.006,0,1)*PI/2);k.stitch(.009);c=np.abs(k.u-.02)
    for y in(.045,k.Hh-.045):
        b=1-st(np.abs(k.v-y),.009,.011);k.H+=3*b;k.C=mix(k.C,hx('#5f3a22')*(.7+.6*k.n(.01)[...,None]),b);k.C=mix(k.C,hx('#120b07'),np.exp(-((np.abs(k.v-y)-.011)/.002)**2)*.8)
    k.grime(.4)
def P_splint(k):k.steel('#858b8e');k.rim(.004,'#a58248',1.5);k.rivets([(k.W/2,.012),(k.W/2,k.Hh-.012)],.004);k.H+=2*np.cos((k.u/k.W-.5)*PI)
def P_plate(k):
    k.steel('#74777a',rust=.6);k.rim(.008,'#a58248',2.6);k.rivets([(x,k.Hh-.018) for x in np.linspace(.03,k.W-.03,7)],.004);e=np.exp(-((k.ed-.0145)/.0014)**2);k.H-=1.4*e;k.C=mix(k.C,hx('#1d1712'),e*.7);k.grime(.35)
def P_plate_rose(k):P_plate(k);rosette(k,k.W/2,k.Hh*.56,.036,2,'#c29a52')
def P_rosette(k):
    k.steel('#a58248',rust=.4,dent=.4);rosette(k,k.W/2,k.Hh/2,min(k.W,k.Hh)*.36,2,'#e0bd78');k.rivets([(k.W/2,k.Hh/2)],.005,'#7a1f1a');k.C*=1.0
def P_leather_wrap(k):
    k.leather('#38241a');y=(k.v+.11*k.u*np.sign(np.sin(k.u*2*PI/k.W+.3))*0+.012*np.sin(k.u*2*PI/k.W));f=(y%.062)/.062;b=st(np.abs(f-.5),.36,.33);k.H+=3.2*b;k.C=mix(k.C,hx('#6b4a30')*(.65+.6*k.n(.012,4)[...,None]),b);k.C=mix(k.C,hx('#0f0906'),np.exp(-((np.abs(f-.5)-.36)/.03)**2)*.85);k.grime(.4,.3)
def P_chain(k):
    k.steel('#a58248',rust=.5,dent=.2);f=(k.u%.012)/.012;g=np.abs(np.sin(f*PI));k.H+=4*g;k.C*=(.25+.75*g)[...,None]
def P_pouch(k):
    k.leather('#54351f');k.stitch(.008);b=k.v<k.Hh*.45;e=np.exp(-((k.v-k.Hh*.45-.012*np.cos((k.u/k.W-.5)*PI))/.002)**2);k.H-=3*e;k.C=mix(k.C,hx('#140c07'),e*.9);k.rivets([(k.W/2,k.Hh*.42)],.008);k.grime(.4,.25)
def P_blade(k):
    k.steel('#a9b0b4',rust=.12,dent=.12);k.R=k.R*.75;x=k.u/k.W;f=np.minimum(np.abs(x-.25),np.abs(x-.75));g=(f<.075)&(k.v>.12);k.C=mix(k.C,k.C*.55,g*.8);e=np.minimum(np.minimum(x,1-x),np.abs(x-.5));b=1-st(e,.03,.05);k.C=mix(k.C,hx('#e8ecec'),b*.6)
    y=k.Hh-k.v;s=np.abs(np.sin(y*2*PI/.045))*.055;ln=(np.minimum(np.abs(f-s),np.abs(f-.055+s))<.010)&(y>.03)&(y<.33);k.C=mix(k.C,hx('#c9a35c'),ln*.85);k.H-=.8*ln;k.grime(.12)
def P_bronze(k):k.steel('#9c7c46',rust=.35,dent=.5);k.H+=1.2*np.sin(k.u*2*PI/.012)*(np.abs(k.v-k.Hh/2)<.008);k.grime(.35)
def P_bronze2(k):k.steel('#9c7c46',rust=.35,dent=.4);rosette(k,k.W*.25,k.Hh/2,.019,1.6,'#e0bd78');rosette(k,k.W*.75,k.Hh/2,.019,1.6,'#e0bd78');k.grime(.3)
def P_grip(k):
    k.leather('#3a2015');f=((k.v+k.u*.12)%.014)/.014;k.H+=2.4*np.sin(f*PI);k.C*=(.35+.65*np.sin(f*PI))[...,None]
def P_fur(k):
    k.H=2*k.n(.008,3);k.C=mix(hx('#1f1814'),hx('#4b3c30'),k.n(.012,4));k.R[:]=.95
def weave(k,cell,c,amt=.55,sheen=.5):
    """damask: the six-petal sign and small leaves woven into the cloth"""
    u=k.u/cell;v=k.v/cell;r=np.floor(v);fu=(u+(r%2)*.5)%1-.5;fv=v%1-.5;d=np.hypot(fu,fv);a=np.arctan2(fv,fu);pet=(d<.10+.24*np.abs(np.cos(3*a))**.8)&(d>.05);rg=np.abs(d-.42)<.018;q=(((u+.5*(r%2)+.5)%1-.5)**2+((v+.5)%1-.5)**2)<.006
    m=G((pet|rg|q).astype(float),max(.6,.0006*k.p));th=.7+.3*np.sin((k.u-k.v)*2*PI/.0022);k.C=mix(k.C,hx(c)*th[...,None],m*amt);k.H+=.7*m*th;k.R=k.R*(1-m*sheen)+.42*m*sheen
def bands(k,rows,c1='#b98f48'):
    a=k.Hh-k.v
    for y,w in rows:
        b=st(a,y,y+.002)*(1-st(a,y+w-.002,y+w));k.C=mix(k.C,hx('#1d1513')*(.8+.4*k.n(.004)[...,None]),b*.85);x=(k.u%(w*1.1))/(w*1.1)-.5;yy=(a-y)/w-.5;d=np.hypot(x*1.1,yy);an=np.arctan2(yy,x);p=(d<.13+.27*np.abs(np.cos(2*an)))&(d>.07);p=G(p.astype(float),.7)*b;th=.6+.4*np.sin((k.u+k.v)*2*PI/.0018);k.C=mix(k.C,hx(c1)*th[...,None],p*.95);k.H+=1.4*p*th
        for e in(y,y+w):g=np.exp(-((a-e)/.0022)**2);k.C=mix(k.C,hx(c1),g*.9);k.H+=1.6*g
def P_gown(k):
    k.wool('#571c19',.0016);k.R[:]=.66;weave(k,.095,'#b98f48',.34);bands(k,[(.012,.05),(.074,.014)]);k.C*=(.8+.35*k.n(.12,4))[...,None];k.grime(.16,.10)
def P_silk(k):
    k.wool('#d9cdb0',.0014);k.R[:]=.7;bands(k,[(.008,.026)]);k.C*=(.8+.3*k.n(.1,4))[...,None];k.grime(.16,.08)
def P_linen(k):
    k.wool('#d9cdb0',.0026);k.C*=(.62+.24*k.n(.05,4))[...,None];k.grime(.22)
def P_plain(k):k.wool('#571c19',.0024);k.C*=(.75+.4*k.n(.08,4))[...,None];k.stitch(.012);k.grime(.35,.2)
def P_bodice(k):
    k.wool('#571c19',.0014);k.R[:]=.6;weave(k,.062,'#b98f48',.5);x=k.u-k.W/2
    for s in(.05,.115,.2,.3):
        for q in(-1,1):e=x-q*(s+.03*np.cos((k.v/k.Hh)*PI)*(1 if s<.15 else .4));k.H-=1.6*np.exp(-(e/.003)**2);k.H+=1.2*np.exp(-((np.abs(e)-.006)/.003)**2);k.C*=(1-.45*np.exp(-(e/.003)**2))[...,None]
    # laced front
    f=np.abs(x)<.03;k.C=mix(k.C,hx('#d9cdb0')*(.55+.35*k.n(.01)[...,None]),f*.9);z=(k.v%.032)/.032;l=np.minimum(np.abs(np.abs(x)/.03-z),np.abs(np.abs(x)/.03-(1-z)))<.07;l=G((l&f).astype(float),.8);k.C=mix(k.C,hx('#caa35a'),l*.9);k.H+=2.4*l;k.rivets([(k.W/2+q*.034,y) for q in(-1,1) for y in np.arange(.032,k.Hh-.01,.032)],.0036)
    k.rim(.010,'#a58248',1.6);k.grime(.2)
def P_scale(k):
    k.leather('#2e1f16');q=K((k.W,k.Hh),k.p);q.steel('#7d8386',rust=.7);p=.034;best=np.zeros_like(k.H);rowv=np.zeros_like(k.H)
    n=int(k.Hh/(p*.52))+3
    for r in range(n,-2,-1):
        y=(k.v-(r-.4)*p*.52)/p;x=((k.u/p+(r%2)*.5)%1)-.5;ins=.49-np.sqrt(np.clip(np.abs(x),0,1)**2.4+np.where(y>.42,(y-.42)**2,0));ins=np.where((y>-.35)&(y<.92),np.minimum(ins,.92-y),-1);m=ins>0
        h=1.2+2.2*np.clip(ins/.12,0,1)+2.4*y+1.6*np.exp(-(x/.05)**2);k.H=np.where(m,h,k.H);best=np.where(m,ins,best);rowv=np.where(m,y,rowv);id_=(np.floor(k.u/p+(r%2)*.5)*7+r*13)%40;var=rng.random(40)[id_.astype(int)];q.C=np.where(m[...,None],q.C*(1-(.18*var)[...,None]),q.C)
    m=st(best,.0,.03);c=q.C*(.42+.75*np.clip(rowv,0,1))[...,None];c=mix(c,hx('#b98f48'),(1-st(best,.03,.075))*m*.8);k.C=mix(k.C*.4,c,m);k.M=q.M*m;k.R=.8*(1-m)+q.R*m;e=k.ed;b=1-st(e,.013,.015);q=K((k.W,k.Hh),k.p);q.leather('#5a3420');k.C=mix(k.C,q.C,b);k.M*=1-b;k.R=k.R*(1-b)+q.R*b;k.H=k.H*(1-b)+b*(4+q.H);k.grime(.3)
def P_hide(k):
    """boiled leather with a pressed pattern"""
    k.leather('#4a2b1a');x=np.abs(k.u-k.W/2);y=k.v
    for s,a in((.0,.06),(.075,.045),(.15,.03)):e=np.abs(x-(s+a*np.sin(y/k.Hh*PI)+.012));k.H-=2.2*np.exp(-(e/.0028)**2);k.C*=(1-.6*np.exp(-(e/.003)**2))[...,None];k.H+=1.2*np.exp(-((e-.006)/.003)**2)
    for q in(-1,1):rosette(k,k.W/2+q*.115,k.Hh*.36,.045,2.4,'#6b4a30');rosette(k,k.W/2+q*.40,k.Hh*.45,.05,2.2,'#6b4a30')
    b=1-st(np.abs(k.v-k.Hh*.74),.018,.02);k.H+=3*b;k.C=mix(k.C,hx('#38241a')*(.7+.6*k.n(.01)[...,None]),b);k.rivets([(u,k.Hh*.74) for u in np.arange(.02,k.W,.04)],.0045);k.ed=np.minimum(k.v,k.Hh-k.v);k.stitch(.010);k.rim(.007,'#5a3420',2);k.M*=(k.M>.5)*1.;k.grime(.35)
def P_harness(k):
    """smooth dark plate with engraved lines"""
    k.steel('#74777a',rust=.35,dent=.7);x=k.u-k.W/2;ax=np.abs(x);y=k.v/k.Hh
    k.H+=5*np.exp(-(x/.006)**2)*(ax<.05)
    for i,s in enumerate((.05,.10,.16)):e=ax-s*(1+.5*np.sin(y*PI));g=np.exp(-(e/.0022)**2);k.H-=1.8*g;k.C=mix(k.C,hx('#b98f48'),g*.8)
    for s in(.45,.62,.80):e=np.abs(y-s-.05*np.cos(k.u/k.W*4*PI));b=np.exp(-(e*k.Hh/.003)**2);k.H-=3.2*b;k.C*=(1-.7*b)[...,None];k.H+=2.4*np.exp(-((e*k.Hh-.008)/.004)**2)
    rosette(k,k.W/2,k.Hh*.24,.038,2.4,'#caa35a');k.rim(.010,'#a58248',2.6);k.rivets([(u,k.Hh*.93) for u in np.arange(.03,k.W,.05)],.004);k.grime(.3)
def P_leaf(k):
    """overlapping leaves"""
    k.C[:]=hx('#571c19')*.4;p=.05;n=int(k.Hh/(p*.5))+3
    for r in range(n,-2,-1):
        y=(k.v-(r-.5)*p*.5)/p;x=((k.u/(p*.72)+(r%2)*.5)%1)-.5;w=.5*np.clip(np.sin(np.clip((y+.45)/1.5,0,1)**.8*PI),0,1)**.8;ins=w-np.abs(x);m=(ins>0)&(y>-.45)&(y<1.05);vein=np.exp(-(x/.035)**2)+.6*np.exp(-((((np.abs(x)*1.1-y*.9)%.22)-.11)/.02)**2);id_=(np.floor(k.u/(p*.72)+(r%2)*.5)*7+r*13)%40;var=rng.random(40)[id_.astype(int)]
        c=mix(hx('#571c19')*np.ones(3),hx('#d9cdb0'),np.clip(.15+.45*var+.25*y,0,1))*(.45+.7*np.clip(y,0,1))[...,None];c*=(1-.3*np.clip(vein,0,1))[...,None];c=mix(c,hx('#b98f48'),(1-st(ins,0,.07))*.55);k.C=np.where(m[...,None],c,k.C);k.H=np.where(m,1+2*np.clip(ins/.15,0,1)+2.5*y-1.1*vein,k.H)
    k.R[:]=.55;k.grime(.2)
def P_felt(k):
    k.wool('#571c19',.0035);k.C*=(.65+.5*k.n(.06,4))[...,None];k.H+=2*k.n(.03,3);k.stitch(.01);k.grime(.35)
def P_wood(k):
    g=noise(k.h,k.w,max(1.5,.012*k.p),4);s=np.sin((k.u*1.0+.03*g)*2*PI/.006+g*9);k.H+=1.4*s*.5+3*k.n(.03,3);k.C=mix(hx('#2a1c12')*np.ones(3),hx('#6d5038')*np.ones(3),np.clip(.5+.35*s+.5*(g-.5),0,1));k.R[:]=.7;k.grime(.35)
def P_wrap(k):
    k.leather('#3b2417');f=((k.v+k.u*.25)%.022)/.022;k.H+=3*np.sin(f*PI);k.C*=(.35+.65*np.sin(f*PI)**.7)[...,None]
def P_shield(k):
    """planks, a painted sign, iron rim and boss. u,v = flat disc"""
    x,y=k.u-k.W/2,k.v-k.Hh/2;r=np.hypot(x,y)/(k.W/2);g=noise(k.h,k.w,max(1.5,.02*k.p),4);pl=np.floor(k.u/.075);fu=(k.u%.075)/.075;gr=np.sin((k.u+.01*g)*2*PI/.007+g*8);k.C=mix(hx('#2a1c12')*np.ones(3),hx('#6d5038')*np.ones(3),np.clip(.45+.3*gr+.4*(g-.5),0,1));k.H+=.8*gr;s=np.exp(-((fu-.0)/.03)**2)+np.exp(-((fu-1)/.03)**2);k.H-=4*s;k.C*=(1-.7*np.clip(s,0,1))[...,None]
    a=np.arctan2(y,x);f=((np.floor((a+PI)/(PI/3))%2)==0);worn=st(k.n(.03,4),.2,.5);k.C=mix(k.C,hx('#571c19')*(.7+.5*k.n(.02)[...,None]),(f&(r<.9))*.85*worn);k.C=mix(k.C,hx('#d9cdb0')*(.6+.3*k.n(.02)[...,None]),((~f)&(r<.9))*.5*worn);rosette(k,k.W/2,k.Hh/2,k.W*.30,1.2,'#caa35a')
    q=K((k.W,k.Hh),k.p);q.steel('#74777a',rust=1);m=st(r,.885,.895)+(1-st(r,.23,.24));m=np.clip(m,0,1);k.C=mix(k.C,q.C,m);k.M=m*q.M;k.R=.7*(1-m)+q.R*m;k.H=k.H+m*(6+q.H);k.rivets([(k.W/2+k.W/2*.94*np.cos(t),k.Hh/2+k.W/2*.94*np.sin(t)) for t in np.arange(0,2*PI,PI/9)],.006);k.grime(.35)
def P_steel(k):k.steel('#74777a',rust=.5);k.grime(.25)
def P_gold(k):k.steel('#a58248',rust=.25,dent=.4);k.rivets([(x,k.Hh*.5) for x in np.arange(.02,k.W,.045)],.005,'#7a1f1a');k.H+=1.4*np.exp(-((k.ed-.004)/.002)**2);k.grime(.15)
def P_helm(k):
    k.steel('#74777a',rust=.45,dent=.8);k.rim(.008,'#a58248',2.6);k.rivets([(x,k.Hh-.02) for x in np.linspace(.02,k.W-.02,11)],.004);k.grime(.3)
def P_axe(k):
    k.steel('#a9b0b4',rust=.35,dent=.6);e=k.u/k.W;b=1-st(e,.10,.13);k.C=mix(k.C,hx('#e8ecec'),b*.45);k.R=k.R*(1-.3*b);rosette(k,k.W*.62,k.Hh/2,.028,2,'#c9a35c')
    for s in(-1,1):g=np.exp(-((np.abs(k.v-k.Hh/2)-(.02+.05*(1-e)))/.0025)**2)*(e>.16);k.H-=1.6*g;k.C=mix(k.C,hx('#c9a35c'),g*.6)
    k.grime(.25)
def P_stars(k):
    k.wool('#571c19',.0014);k.R[:]=.5
    for i in range(int(k.W*k.Hh*900)):
        x,y=rng.uniform(0,k.W),k.Hh*rng.random()**.6;r=rng.uniform(.0012,.0042);x0,x1=int(max(0,(x-.02)*k.p)),int((x+.02)*k.p)+1;y0,y1=int(max(0,(y-.02)*k.p)),int((y+.02)*k.p)+1;dx,dy=k.u[y0:y1,x0:x1]-x,k.v[y0:y1,x0:x1]-y;d=np.hypot(dx,dy);an=np.arctan2(dy,dx);m=np.clip(1-d/(r*(1+1.6*np.abs(np.cos(2*an))**6)),0,1)**.6;k.C[y0:y1,x0:x1]=mix(k.C[y0:y1,x0:x1],hx('#caa35a'),m);k.H[y0:y1,x0:x1]+=1.5*m
    bands(k,[(.012,.04)]);k.grime(.1)
def P_hidep(k):k.leather('#46291a',.6);k.C*=(.7+.5*k.n(.09,4))[...,None];k.stitch(.012);k.grime(.3,.2)
def P_basket(k):
    p=.016;a=np.floor(k.u/p);b=np.floor(k.v/p);w=((a+b)%2==0);f=np.where(w,np.sin((k.v%p)/p*PI),np.sin((k.u%p)/p*PI));k.H+=5*f;k.C=(hx('#8f7044')*np.ones(3))*(.28+.85*f*(.6+.5*k.n(.012,3)))[...,None];k.R[:]=.8;k.grime(.35)
def P_page(k):
    k.C[:]=np.array(_h('#cdbd98'))*(.72+.4*k.n(.05,4))[...,None];e=1-st(k.ed,0,.012);k.C=mix(k.C,hx('#6e5430'),e*.6);y=(k.v%.0095)/.0095;ln=(np.abs(y-.5)<.13)&(k.ed>.02)&(noise(k.h,k.w,max(1.5,.006*k.p),2)>.36);k.C=mix(k.C,hx('#2a1e14'),ln*.75);k.R[:]=.85
def P_straw(k):
    a=np.sin((k.u*1.+k.v*2)*2*PI/.012)*np.sin((k.u-k.v*2)*2*PI/.012);r=np.sin(k.v*2*PI/.010);k.H+=1.6*a+1.6*r;k.C=(hx('#a98a52')*np.ones(3))*(.55+.35*k.n(.03,4)+.16*a+.12*r)[...,None];k.R[:]=.85;k.grime(.35)
def P_stripes(k):
    P_linen(k);b=G(((k.v%.05)<.022).astype(float),.8);k.C=mix(k.C,hx('#571c19')*(.7+.4*k.n(.02))[...,None],b*.85)
def P_check(k):
    P_linen(k);a=G(((k.v%.06)<.030).astype(float),.8);b=G(((k.u%.06)<.030).astype(float),.8);k.C=mix(k.C,hx('#571c19')*(.7+.4*k.n(.02))[...,None],(a+b)*.42)
def atlas(parts,size=2048,pad=6):
    """shelf-pack the rectangles, paint them, return maps and one box per part"""
    J={}
    for p in parts:J.setdefault(p.kw.get('share',p.name),p)
    items=sorted(J.items(),key=lambda q:-q[1].wh[1]*q[1].dens)
    lo,hi=200,3000
    def lay(ppm):
        x=y=pad;sh=0;B={}
        for n,p in items:
            w,h=int(p.wh[0]*ppm*p.dens),int(p.wh[1]*ppm*p.dens)
            if w+2*pad>size:return None
            if x+w+pad>size:x=pad;y+=sh+2*pad;sh=0
            if y+h+pad>size:return None
            B[n]=(x,y,w,h);x+=w+2*pad;sh=max(sh,h)
        return B
    for _ in range(20):
        mid=(lo+hi)/2
        if lay(mid):lo=mid
        else:hi=mid
    B=lay(lo);print('px per metre',round(lo));H=np.zeros((size,size));C=np.zeros((size,size,3));C[:]=.1;R=np.ones((size,size))*.9;M=np.zeros((size,size));N=np.zeros((size,size,3));N[:]=(0,0,1)
    for n,p in items:
        x,y,w,h=B[n];k=K((p.wh[0],p.wh[1]),lo*p.dens);pn,pl=(p.paint,{}) if isinstance(p.paint,str) else p.paint;old=dict(PAL);PAL.update(pl);globals()['P_'+pn](k);PAL.clear();PAL.update(old);w2,h2=k.w,k.h
        hh=G(k.H,.6)/1000*k.p;gy,gx=np.gradient(hh);cav=np.clip((G(k.H,3)-G(k.H,.8))*.35,0,.6);edge=np.clip((G(k.H,.8)-G(k.H,3))*.28,0,.5)
        c=np.clip(k.C*(1-cav[...,None])*(1+edge[...,None]*(1+k.M[...,None])),0,1);nn=np.stack([-gx,gy,np.ones_like(gx)],2);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
        def put(A,a):
            q=np.pad(a[:h,:w],[(pad,pad+max(0,h-h2)),(pad,pad+max(0,w-w2))]+[(0,0)]*(a.ndim-2),mode='edge')[:h+2*pad,:w+2*pad];A[y-pad:y+h+pad,x-pad:x+w+pad]=q[:A[y-pad:y+h+pad,x-pad:x+w+pad].shape[0],:A[y-pad:y+h+pad,x-pad:x+w+pad].shape[1]]
        put(C,c);put(R,np.clip(k.R,.05,1));put(M,np.clip(k.M,0,1));put(N,nn)
    return B,C,R,M,N
# ---- the pink satin dress (satin.py). v = 0 where a piece is sewn on, k.Hh at its loose edge
def _satin(k,c='#e088ab',hi='#f8c6d9'):
    """smooth shiny cloth: almost no weave, slow changes of tone"""
    c=np.array(_h(c));k.C=mix(c*.94*np.ones(3),c*1.05,k.n(.06,3));k.C=mix(k.C,np.array(_h(hi))*np.ones(3),.22*st(k.n(.045,3),.52,.8));k.H+=.05*np.sin((k.u-k.v)*2*PI/.0016);k.R[:]=.30;k.M[:]=0
def _edge(k,y,w,c,a):
    g=np.exp(-((k.v-y)/w)**2)[...,None]*a;k.C=k.C*(1-g)+np.array(_h(c))*g
def P_satin(k):_satin(k)
def P_satinskirt(k):
    _satin(k);_edge(k,k.Hh-.004,.0026,'#fff0f6',.75);k.C*=(1-.10*np.exp(-((k.v)/.03)**2))[...,None];k.H+=.8*np.exp(-((k.v-k.Hh+.009)/.0016)**2)
def P_organza(k):
    """thinner and paler, with a bright rolled edge"""
    _satin(k,'#e89dbb','#fcdce7');t=k.v/k.Hh;k.C=mix(k.C,np.array(_h('#f6c6d8'))*np.ones(3),.45*st(t,.45,1.));k.C*=(1-.16*(1-st(t,0,.35)))[...,None];_edge(k,k.Hh-.0012,.0022,'#ffffff',.9);k.R[:]=.36
def P_corset(k):
    _satin(k,'#de86a9');x=k.u-k.W/2;t=k.v/k.Hh
    for q in(0,.034,.072,.118,.180,.255,.335):
        for s in((-1,1) if q else(1,)):
            e=x-s*q*(1.22-.62*t+.16*t*t);b=np.exp(-(np.abs(e)/.0034)**4);k.H+=1.7*b;k.C=mix(k.C,np.array(_h('#f6c0d4'))*np.ones(3),b*.42)
            for d in(-.0042,.0042):g=np.exp(-((e-d)/.0010)**2);k.H-=1.0*g;k.C*=(1-.10*g)[...,None]
    g=np.exp(-((k.v-k.Hh+.005)/.003)**2);k.H+=1.6*g;k.C=mix(k.C,np.array(_h('#f6c0d4'))*np.ones(3),g*.5)
def P_whiteleather(k):k.C[:]=np.array(_h('#ded9e2'));k.C*=(.94+.10*k.n(.02))[...,None];k.R[:]=.34
def P_silver(k):k.C[:]=np.array(_h('#d9d8de'));k.R[:]=.24;k.M[:]=1
def P_butterfly(k):
    k.C[:]=np.array(_h('#cfcdd4'));k.R[:]=.30;k.M[:]=1;t=k.v/k.Hh;v=np.abs(((k.u/k.W*5)%1)-.5);g=np.exp(-(v/.09)**2)*(t>.12)+np.exp(-((t-.95)/.05)**2);k.H+=1.6*g;k.C*=(.80+.25*np.clip(g,0,1))[...,None]
def P_crystal(k):
    k.C[:]=np.array(_h('#f4f2fa'));q=((np.floor(k.u/k.W*8)+np.floor(k.v/k.Hh*5))%3)/2;k.C*=(.62+.45*q)[...,None];k.R[:]=.12;k.M[:]=.55
def P_pearl(k):k.C[:]=np.array(_h('#f6ece8'));k.R[:]=.18
def P_hairtie(k):k.C[:]=np.array(_h('#2a1b15'));y=np.sin((k.u*.4+k.v)*2*PI/.004);k.H+=1.2*y;k.C*=(.85+.35*y)[...,None];k.R[:]=.45
