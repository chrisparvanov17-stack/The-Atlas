"""The people of the lands: work clothes, hats and the things they carry. Things in the left hand hang from their own
bone, `propl`, which the game keeps upright; things in the right hand sit in the grip like a sword."""
import numpy as np,math
from geo import *
PI=math.pi;th=np.linspace(-PI,PI,49)
C=lambda p,c,t=None:(p,dict(main=c,**({'trim':t} if t else {})))
L=lambda c:('linen',dict(trim=c))
HD=lambda c:('hidep',dict(leather=c))
def sq(a,e):return np.sign(np.sin(a))*np.abs(np.sin(a))**e,np.sign(np.cos(a))*np.abs(np.cos(a))**e
def turn(k,name,at,prof,paint,w,sx=1.,sy=1.,e=1.,n=21,rot=(0,0,0),ds=True,**kw):
    """a turned shape: prof = (radius, height) from top to bottom; e below 1 makes it square"""
    a=np.linspace(-PI,PI,n);x,y=sq(a,e);P=np.array([[(r*sx*x[j],-r*sy*y[j],z) for j in range(n)] for r,z in prof]);cx,cy,cz=[math.cos(q) for q in rot];s1,s2,s3=[math.sin(q) for q in rot]
    R=np.array([[cz,-s3,0],[s3,cz,0],[0,0,1]])@np.array([[cy,0,s2],[0,1,0],[-s2,0,cy]])@np.array([[1,0,0],[0,cx,-s1],[0,s1,cx]]);k.add(name,P@R.T+np.array(at),paint,w,'own1',ds=ds,**kw)
def bar(k,name,a,b,r,paint,w,n=9,m=4,bend=None,**kw):
    a,b=np.array(a,float),np.array(b,float);t=np.linspace(0,1,m);c=a+(b-a)*t[:,None]
    if bend is not None:c=c+np.array(bend)*np.sin(t*PI)[:,None]
    d=np.gradient(c,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);u=np.cross(d,[.31,.2,.93]);u/=np.linalg.norm(u,axis=1,keepdims=True);v=np.cross(d,u);q=np.linspace(-PI,PI,n);k.add(name,np.array([[c[i]+r*(math.cos(x)*u[i]+math.sin(x)*v[i]) for x in q] for i in range(m)]),paint,w,'own1',ds=True,**kw)
ball=lambda r,h=1.,n=7:[(max(.0005,r*math.sin(q)),r*h*math.cos(q)) for q in np.linspace(0,PI,n)]
# ---- hats: everything is measured from the crown of the head
def hat(k,paint,h=.10,brim=.06,top=.9,band=None,droop=.02,wave=.006,dome=1.,tilt=.05,front=None,z=.050):
    c=k.hc+[0,.012,z];a=np.linspace(-PI,PI,41);rx,ry=.100,.121;rows=[];b=brim if front is None else np.where(np.cos(a)>.25,front*np.clip((np.cos(a)-.25)/.5,0,1)**.5,.002)
    for t in np.linspace(1,0,5):rows.append(np.stack([c[0]+(rx+b*t)*np.sin(a),c[1]-(ry+b*t)*np.cos(a),c[2]-droop*t**1.4+wave*t*np.sin(a*3+.6)-(.012*t if front else 0)],1))
    k.add('brim',np.array(rows)[::-1],paint,'head',(0,0,1),ds=True);rows=[]
    for t in np.linspace(0,1,10):r=(1-(1-top)*min(1,t/.8))*(1-max(0,(t-.45*dome)/(1-.45*dome))**2.6)**.5 if t<1 else .004;rows.append(np.stack([c[0]+rx*1.01*r*np.sin(a),c[1]-ry*1.01*r*np.cos(a),c[2]+h*t+tilt*t*np.cos(a)*.3],1))
    k.add('cone',np.array(rows)[::-1],paint,'head','own1',ds=True)
    if band:b=np.linspace(0,1,4);k.add('hband',np.array([np.stack([c[0]+rx*(1.035-.03*t)*np.sin(a),c[1]-ry*(1.035-.03*t)*np.cos(a),c[2]+.002+.026*t+0*a],1) for t in b[::-1]]),band,'head','axis0',ds=True)
def beret(k,paint,puff=.045,side=.03):
    c=k.hc+[0,.012,.060];a=np.linspace(-PI,PI,37);rows=[]
    for t in np.linspace(0,1,10):r=(1+puff*9*math.sin(min(1,t*1.6)*PI/2)*(1-t)**.35) if t<1 else .004;r*=(1-t**5)**.5 if t<1 else 1;rows.append(np.stack([c[0]+.099*r*np.sin(a)+side*t*(1-.4*t),c[1]-.119*r*np.cos(a)+.02*t,c[2]+.075*t**.8*(1-.18*t)+.010*np.sin(a*2+1)*t],1))
    k.add('cone',np.array(rows)[::-1],paint,'head','own1',ds=True)
def scarf(k,paint):k.hood(paint,deep=-.018,peak=-.004);k.cowl(paint,thick=1.1)
def headband(k,paint):
    az=np.linspace(-PI,PI,49)[None];B=np.linspace(1.18,.86,5)[:,None];k.add('kerch',k.skull(np.repeat(az,5,0),B-.14*np.cos(az),.010,smooth=2.),paint,'head','head',ds=True);turn(k,'knot',k.hc+[.0,.118,.02],ball(.018),paint,'head')
def specs(k):
    b=k.o.matrix_world;z=1.690
    for s in(-1,1):q=np.linspace(-PI,PI,17);u=np.linspace(-PI,PI,6);k.add('lens%d'%s,np.array([[(s*.0315+(.0205+.0022*math.cos(v))*math.cos(x),-.106-.003*math.cos(x*1.)+.0022*math.sin(v)+.004*abs(math.cos(x)),z-.004+(.0175+.0022*math.cos(v))*math.sin(x)) for x in q] for v in u]),'bronze2','head','own0',ds=True,share='lens',wh=(.12,.014));bar(k,'arm%d'%s,(s*.052,-.100,z),(s*.076,.005,z+.006),.0017,'bronze2','head',n=6,m=3,share='sarm',wh=(.11,.012))
    bar(k,'bridge',(-.012,-.109,z),(.012,-.109,z),.0018,'bronze2','head',n=6,m=5,bend=(0,-.002,.005),wh=(.03,.012))
def goggles(k):
    az=np.linspace(-PI,PI,49)[None];B=np.linspace(1.02,.90,3)[:,None];k.add('gstrap',k.skull(np.repeat(az,3,0),B-.14*np.cos(az),.026,smooth=2.),'strap','head','head',ds=True)
    for s in(-1,1):p=k.skull(np.array([[s*.34]]),np.array([[.80]]),.028)[0,0];k.disc('gog%d'%s,p,(s*.25,-1,.75),.027,'bronze','head',bulge=.5,share='gog');k.gem(p+np.array([s*.003,-.010,.008]),(s*.25,-1,.75),.012,'#2e6a70','head')
# ---- clothes
def apron(k,paint,L=.62,bib=1,over=.0,wide=.95):
    a=np.linspace(-wide,wide,25);R0=torso(k.T,[1.0],a,.02,sg=(.01,1.))[0];rows=[]
    if bib:
        for z in np.linspace(1.33,1.07,6):r=torso(k.T,[z],a*(.52+.48*(1.33-z)/.26),.040,sg=(.01,1.))[0];q=a*(.52+.48*(1.33-z)/.26);rows.append(np.stack([r*np.sin(q),-r*np.cos(q),0*q+z],1))
    for t in np.linspace(0,1,12):v=.02+t*L/.965;r=R0*(1-.12*max(0,1-v*10))+(.16+over)*v**.85+.07*over*4*v+.030+.010*t*np.sin(a*9);rows.append(np.stack([r*np.sin(a),-r*np.cos(a),1.03-L*t+0*a],1))
    k.add('apron',np.array(rows),paint,'gown',ds=True,dens=.9)
    if bib:k.band('astring',1.035,1.012,.046,paint)
def vest(k,paint):k.cuirass(paint,off=.020,bulge=.0,high=1.44,cut=.16)
def trousers(k,paint,boots='leather_wrap'):
    from kit import K_,F_,ang
    k.add('leg',limb(k.TB,(.105,0,.93),(.110,-.012,.42),np.linspace(.08,1,11),ang,.012+.010*np.sin(np.linspace(0,1,11)*13)*.5,(0,-1,0),cl=.14),paint,'thigh','limb',mirror=True,ds=True);k.boots(boots,None)
def longcoat(k,paint,z1=.42,open_=.28,flare=.62):k.gown(paint,z1=z1,open_=open_,flare=flare,off=.024,folds=7);k.cuirass(paint,off=.022,bulge=0,high=1.45,cut=.15);arms(k,paint,off=.014)
def arms(k,paint,off=.012,t1=.97,puff=.010):
    """one sleeve from shoulder to wrist, so nothing opens at the elbow"""
    from kit import S,E,H,UP,ang
    a=limb(k.TB,S,E,np.linspace(0,.90,9),ang,off,UP,cl=.095);b=limb(k.TB,E,H,np.linspace(.12,t1,9),ang,off,UP,cl=.075) if t1>0 else a[:0];P=np.concatenate([a,b]);c=P.mean(1,keepdims=True);n=len(P);q=np.linspace(0,1,n)[:,None,None];r=1+ (puff*8*np.sin(q*PI)**.7 if t1>0 else puff*12*q**2);r=r+.030*np.sin(q*34+np.sin(ang)[None,:,None]*1.5)*np.sin(q*PI)**.5
    if t1>0:r[-1]*=.93
    P=c+(P-c)*r;d=np.array(E)-np.array(S);d/=np.linalg.norm(d);m=P[0].mean(0);P=np.concatenate([np.array([m+(P[0]-m)*u-d*v for v,u in((.100,.0),(.096,.40),(.080,.76),(.048,.97))]),P]);k.add('mail',P,paint,'arm','limb',mirror=True,ds=True)
def shirt(k,c,cuff=1):arms(k,L(c));k.cuirass(L(c),off=.010,bulge=0,high=1.475,cut=.045)
def rolled(k,c):arms(k,L(c),t1=.42);k.cuirass(L(c),off=.010,bulge=0,high=1.475,cut=.045)
def dress(k,c,p='plain',flare=.8,z1=.10,sl=None):k.gown((p,dict(main=c)),flare=flare,z1=z1,folds=11);k.cuirass((p,dict(main=c)),off=.013,bulge=0,high=1.465,cut=.055);arms(k,sl or (p,dict(main=c)))
def collarshirt(k,c):k.collar(L(c),h=.055,flare=.03)
def satchel(k,c='#54351f'):
    k.baldric();A=1.35;b=np.linspace(-1,1,11);g=np.linspace(0,1,8);R=.225;f=lambda q,t:R+.075*(1-abs(q)**5)*math.sin(PI*min(1,.10+t*.9))**.45;k.add('bag',np.array([[[f(q,t)*math.sin(A+q*.44),-f(q,t)*math.cos(A+q*.44),.99-.24*t] for q in b] for t in g]),('pouch',dict(leather=c)),'pelvis')
def pack(k,c='#4e3a26',roll='#3e4c50'):
    turn(k,'pack',(0,.255,1.26),[(.002,.19),(.10,.185),(.135,.14),(.15,0),(.145,-.14),(.11,-.185),(.002,-.19)],('pouch',dict(leather=c)),'chest',sx=1.05,sy=.62,e=.62);bar(k,'roll',(-.19,.245,1.485),(.19,.245,1.485),.055,C('felt',roll),'chest',n=13,m=6)
    for s in(-1,1):bar(k,'rs%d'%s,(s*.09,.245,1.545),(s*.09,.245,1.425),.012,'strap','chest',share='rs',m=3)
def flowers(k,cols):
    r=np.random.default_rng(4)
    for i in range(9):
        a=-1.5+i*.375;p=k.skull(np.array([[a]]),np.array([[.80-.14*math.cos(a)]]),.018)[0,0];c=cols[i%len(cols)];k.disc('fl%d'%i,p,p-k.hc+[0,0,.02],.017+.004*r.random(),('leaf',dict(main=c,trim=c,gold='#d8b860')),'head',bulge=.5,share='fl%d'%(i%len(cols)))
# ---- the right hand
def hammer(k,head='steel',L=.30,h=.062,r=.021):G=k.grip();k.rod('sw_shaft',G,-.12,L,.0125,'wood',n=8,wh=(.08,L));a=np.linspace(-PI,PI,13);k.add('sw_hh',np.array([[G(L-.02+r*math.cos(b)*e,q,r*math.sin(b)*e) for b in a] for q,e in((-h,.02),(-h,1),(-h*.6,1.06),(0,.95),(h*.6,.75),(h,.35),(h,.01))]),head,'hand','own1',ds=True)
def wrench(k):
    G=k.grip();k.rod('sw_shaft',G,-.12,.20,.009,'steel',n=6,sq=.6,wh=(.06,.3));q=np.linspace(-2.45,2.45,17);u=np.linspace(-PI,PI,7);k.add('sw_jaw',np.array([[G(.235-(.030+.009*math.cos(v))*math.cos(x),(.030+.009*math.cos(v))*math.sin(x),.007*math.sin(v)) for x in q] for v in u]),'steel','hand','own0',ds=True,wh=(.15,.05))
def rodline(k):G=k.grip();k.rod('sw_shaft',G,-.28,1.55,lambda t:.0125*(1-t[::1])*0+np.linspace(.0025,.0135,len(t)),'wood',.004,n=22,wh=(.08,1.8));k.rod('sw_wrap',G,-.10,.08,.0165,'wrap',0,6,wh=(.1,.18));k.rod('sw_reel',G,-.17,-.12,.034,'bronze',0,5,wh=(.2,.05));p=G(1.55,0,0);k.shard(p+np.array([0,-.02,-.02]),(0,0,-1),.03,.006,'#b03a2a','hand')
def stick(k,L=.80,crook=1):
    G=k.grip();k.rod('sw_shaft',G,-L,.10,lambda t:.0125+.0015*np.sin(t*40),'wood',.006,n=26,wh=(.08,L))
    if crook:t=np.linspace(0,1,14);a=np.linspace(-PI,PI,9);k.add('sw_crook',np.array([[G(.10+.055*math.sin(q*3.6)+.013*math.sin(x)*math.sin(q*3.6),.055*(1-math.cos(q*3.6))-.013*math.cos(x)*1.*math.cos(q*3.6)*1.,.013*math.sin(x)) for x in a] for q in t]),'wood','hand','own1',ds=True,wh=(.08,.2))
def pick(k):
    hammer(k,'steel',.36,.02,.022);G=k.grip();a=np.linspace(-PI,PI,9);t=np.linspace(-1,1,17);k.add('sw_pick',np.array([[G(.34-.055*q*q+.013*(1-abs(q)**1.5)*math.cos(b),q*.17,.010*(1-abs(q)**1.5)*math.sin(b)) for b in a] for q in t]),'steel','hand','own1',ds=True,wh=(.08,.36))
def saw(k):
    G=k.grip();x=np.linspace(0,1,34);T=np.array([[G(.06+.44*q,-.045*(1-.5*q)*v+(.006*(i%2) if v>.9 else 0)-.01,.0012*s) for q,i in zip(x,range(34))] for v,s in((-1,1),(0,1),(1,1),(1,-1),(0,-1),(-1,-1),(-1,1))]);k.add('sw_blade',T,'steel','hand','own0',ds=True,wh=(.44,.2));k.rod('sw_grip',G,-.07,.08,.016,'wood',0,7,wh=(.1,.15),sq=.8)
def brush(k,L=.10,head='#b79a6a'):G=k.grip();k.rod('sw_shaft',G,-.08,L,.008,'wood',n=6,wh=(.05,.18));k.rod('sw_fer',G,L,L+.03,.013,'bronze',0,4,wh=(.08,.03));k.rod('sw_hair',G,L+.03,L+.085,lambda t:.012+.008*np.sin((1-t)*2.6),('wool_dark',dict(dark=head)),0,6,wh=(.1,.06))
def quill(k,c='#cfd6da'):
    G=k.grip();k.rod('sw_shaft',G,-.09,.20,.0022,('linen',dict(trim=c)),n=6,wh=(.02,.3));t=np.linspace(0,1,12);k.add('sw_vane',np.array([[G(-.0+.24*q,u*.020*math.sin(PI*q**.7)**.6+.03*q*q,.004*u*u) for u in(-1,-.5,0,.5,1)] for q in t]),('leaf',dict(main=c,trim=c,gold=c)),'hand',tuple(k.SW[2]),ds=True)
def broom(k):G=k.grip();k.rod('sw_shaft',G,-.95,.42,.0125,'wood',.004,n=16,wh=(.08,1.3));k.rod('sw_hair',G,-1.22,-.90,lambda t:.022+.058*np.sin(np.clip(t,0,1)[::1]*1.7)**1.2,('wool_dark',dict(dark='#8a6d3e')),0,9,wh=(.3,.32));k.rod('sw_tie',G,-.95,-.92,.030,'strap',0,4,wh=(.18,.03))
def spyglass(k):
    G=k.grip()
    for n,a,b,r,p in(('a',-.10,.05,.024,'leather_wrap'),('b',.05,.16,.019,'bronze'),('c',.16,.25,.0155,'bronze2'),('d',-.115,-.095,.028,'bronze'),('e',.245,.258,.019,'bronze')):k.rod('sw_'+n,G,a,b,r,p,0,4,wh=(6.3*r,b-a))
# ---- the left hand: at the origin, x to the side, y backwards, z up; the game keeps it upright
def left(k,f):
    """moves what f draws to the left hand"""
    k.grip();o=k.SW[0]*[-1,1,1];n=len(PARTS);g=len(k.glow);f();k.LP=o
    for p in PARTS[n:]:p.P=p.P+o
    k.glow[g:]=[(P+o,a,b,c) for P,a,b,c in k.glow[g:]]
def basket(k,what):
    def f():
        w=('wool_dark',dict(dark='#7a5c34'));z=-.22;turn(k,'bk',(0,0,z),[(.135,.075),(.138,.068),(.130,.0),(.112,-.065),(.10,-.075),(.002,-.075)],('basket',{}),'lhand',sx=1.15,sy=.85,n=25)
        t=np.linspace(0,1,15);a=np.linspace(-PI,PI,7);k.add('bh',np.array([[((.146+.007*math.cos(x))*math.cos(PI*q),.007*math.sin(x),z+.065+(.150+.007*math.cos(x))*math.sin(PI*q)) for x in a] for q in t]),'wood','lhand','own1',ds=True,wh=(.05,.5));r=np.random.default_rng(6)
        if what=='bread':
            for i,(x,y,q) in enumerate(((-.06,-.02,.3),(.05,.03,-.2),(.0,-.045,.9))):turn(k,'fd%d'%i,(x,y,z+.085+.012*i),ball(.045,.75),C('felt','#a8703a'),'lhand',sx=1.9,sy=.9,rot=(0,0,q),share='fd')
        elif what=='apple':
            for i in range(9):turn(k,'fd%d'%i,(.075*math.sin(i*2.4)*(i%3+.4)/1.6,.055*math.cos(i*2.4)*(i%3+.4)/1.6,z+.080+.018*(i%3==0)),ball(.032),C('felt',('#8a2a20','#93742a')[i%2]),'lhand',n=11,share='fd%d'%(i%2))
        else:
            cs=['#4a6a34','#5f7a3c','#7a5a8a'] if what=='herb' else ['#b8506a','#c98a3a','#d8d0c0']
            for i in range(13):
                a0=i*2.4;q=.35+.65*(i%5)/4;p=np.array([.10*q*math.sin(a0),.075*q*math.cos(a0),z+.075]);d=np.array([.5*q*math.sin(a0),.5*q*math.cos(a0),1.]);d/=np.linalg.norm(d);H=.09+.05*r.random();bar(k,'sm%d'%i,p-d*.03,p+d*H,.003,C('leaf','#4a6a34','#5f7a3c'),'lhand',n=5,m=3,share='sm',wh=(.02,.1));c=cs[i%3];k.disc('fd%d'%i,p+d*H,d+[0,-.4,0],.022,('leaf',dict(main=c,trim=c,gold='#c8b070')),'lhand',bulge=.55,n=7,share='fd%d'%(i%3))
    left(k,f)
def book(k,c):
    def f():
        for s in(-1,1):
            x=np.linspace(0,1,8);q=lambda u:(s*.125*u,-.10+.0,0);P=np.array([[(s*.13*u,-.12-v*.075+.0,.045+.018*math.sin(u*PI*.9)+v*.075) for u in x] for v in(1,.5,0,-.5,-1)]);k.add('pg%d'%s,P,('page',{}),'lhand',(0,-.7,.7),ds=True,share='pg');P2=P*1.;P2[...,0]*=1.06;P2[...,1]+=.010;P2[...,2]-=.012;k.add('cv%d'%s,P2,C('hide',c)if 0 else ('leather_lace',dict(leather=c)),'lhand',(0,.7,-.7),ds=True,share='cv')
    left(k,f)
def sheet(k):
    left(k,lambda:(k.add('pg',np.array([[(.105*u,-.13-v*.10+.012*u*u,.05+v*.10-.012*math.sin(u*2)) for u in np.linspace(-1,1,9)] for v in np.linspace(1,-1,9)]),('page',{}),'lhand',(0,-.7,.7),ds=True),turn(k,'bd',(0,-.122,.040),[(.001,.006),(.16,.006),(.16,-.006),(.001,-.006)],'wood','lhand',sx=.74,sy=.92,e=.12,rot=(PI/4,0,0))))
def scroll(k,c='#8a2a20'):
    def f():
        k.add('pg',np.array([[(.11*u,-.12-v*.085+.014*u*u,.05+v*.10) for u in np.linspace(-1,1,9)] for v in np.linspace(1,-1,9)]),('page',{}),'lhand',(0,-.7,.7),ds=True)
        for i,v in enumerate((1,-1)):bar(k,'rl%d'%i,(-.135,-.12-v*.09,.05+v*.105),(.135,-.12-v*.09,.05+v*.105),.014,('page',{}),'lhand',n=11,m=3,share='rl');[turn(k,'kn%d%d'%(i,s),(s*.142,-.12-v*.09,.05+v*.105),ball(.014),'bronze2','lhand',n=9,share='kn') for s in(-1,1)]
    left(k,f)
def lantern(k,col='#ffb04a'):
    def f():
        z=-.17;turn(k,'lt',(0,0,z),[(.002,.115),(.020,.110),(.058,.082),(.062,.070),(.002,.068)],'bronze','lhand',n=13);turn(k,'lb',(0,0,z),[(.002,-.060),(.060,-.062),(.064,-.080),(.002,-.082)],'bronze','lhand',n=13);t=np.linspace(0,1,9);a=np.linspace(-PI,PI,6);k.add('lh',np.array([[((.045+.004*math.cos(x))*math.cos(PI*q),.004*math.sin(x),z+.105+(.065+.004*math.cos(x))*math.sin(PI*q)) for x in a] for q in t]),'bronze2','lhand','own1',ds=True,wh=(.03,.2))
        for i in range(6):a0=i*PI/3;bar(k,'lp%d'%i,(.055*math.sin(a0),.055*math.cos(a0),z-.065),(.055*math.sin(a0),.055*math.cos(a0),z+.075),.0035,'bronze2','lhand',n=6,m=2,share='lp',wh=(.02,.14))
        k.shard((0,0,z-.02),(0,0,1),.085,.024,col,'lhand')
    left(k,f)
def can(k):
    def f():
        z=-.20;turn(k,'cn',(0,0,z),[(.055,.10),(.085,.095),(.088,.0),(.092,-.085),(.002,-.087)],'bronze','lhand',sx=1.,sy=1.,n=17);bar(k,'sp',(0,-.08,z-.05),(0,-.25,z+.10),.013,'bronze2','lhand',m=5);turn(k,'rs',(0,-.262,z+.11),[(.002,.012),(.034,.010),(.014,-.012)],'bronze','lhand',n=13,rot=(-.9,0,0));t=np.linspace(0,1,11);a=np.linspace(-PI,PI,7);k.add('ch',np.array([[(.006*math.sin(x),(.075+.006*math.cos(x))*math.cos(PI*q),z+.09+(.115+.006*math.cos(x))*math.sin(PI*q)) for x in a] for q in t]),'bronze2','lhand','own1',ds=True,wh=(.04,.3))
    left(k,f)
def suitcase(k,c='#6a4326'):
    def f():
        z=-.20;turn(k,'sc',(0,0,z),[(.002,.125),(.19,.123),(.2,.11),(.2,-.11),(.19,-.123),(.002,-.125)],('hide',dict(leather=c)),'lhand',sx=.42,sy=1.05,e=.22,n=25);t=np.linspace(0,1,9);a=np.linspace(-PI,PI,7);k.add('ch',np.array([[(.009*math.sin(x),(.05+.009*math.cos(x))*math.cos(PI*q),z+.115+(.075+.009*math.cos(x))*math.sin(PI*q)) for x in a] for q in t]),'leather_wrap','lhand','own1',ds=True,wh=(.05,.2))
    left(k,f)
def abacus(k):
    def f():
        T=lambda x,v:(x,-.13-v*.7*.7,.05+v*.7*.7)
        for i,(a,b) in enumerate((((-.13,-.12),(-.13,.12)),((.13,-.12),(.13,.12)),((-.14,.12),(.14,.12)),((-.14,-.12),(.14,-.12)))):bar(k,'af%d'%i,T(*a),T(*b),.010,'wood','lhand',n=6,m=2,share='af',wh=(.05,.26))
        for j,v in enumerate((-.08,-.04,0,.04,.08)):
            bar(k,'aw%d'%j,T(-.13,v),T(.13,v),.002,'bronze2','lhand',n=5,m=2,share='aw',wh=(.02,.26))
            for i in range(7):turn(k,'ab%d%d'%(j,i),T(-.11+.019*i+(.075 if i>=(j*3)%7 else 0),v),ball(.0105,.8,5),C('felt',('#8a2f24','#a8803a','#2f5566')[j%3]),'lhand',n=8,rot=(0,PI/2,0),share='ab%d'%(j%3))
    left(k,f)
def lute(k):
    def f():
        # across the body, neck to the player's left
        d=np.array([.80,-.05,.42]);d/=np.linalg.norm(d);n=np.array([0,-1.,0]);n-=d*(n@d);n/=np.linalg.norm(n);s=np.cross(d,n);c=np.array([-.30,-.03,-.13]);a=np.linspace(-PI,PI,25);R=lambda x:(.105+.028*math.cos(x))
        O=lambda r,h:np.array([c+d*(r*R(x)*1.35*math.cos(x))+s*(r*R(x)*math.sin(x))+n*h for x in a]);k.add('lf',np.array([O(.01,.021),O(.35,.021),O(.97,.021),O(1.,.016),O(.96,-.02),O(.75,-.06),O(.4,-.085),O(.01,-.092)]),'wood','lhand','own1',ds=True,wh=(.55,.3));bar(k,'ln',c+d*.13+n*.018,c+d*.46+n*.018,.015,('leather_wrap',dict(leather='#2a1a12')),'lhand',m=5);bar(k,'lk',c+d*.45+n*.015,c+d*.53-n*.03,.017,'wood','lhand',m=3);k.disc('lr',c+d*.045+n*.022,tuple(n),.030,'rosette','lhand',bulge=.03)
        for i in range(4):bar(k,'ls%d'%i,c-d*.09+n*.030+s*(.012*(i-1.5)),c+d*.46+n*.036+s*(.006*(i-1.5)),.0010,'bronze2','lhand',n=4,m=2,share='ls',wh=(.01,.5))
    left(k,f)
def goods(k,c='#6a2f3a'):k.pouch(1.2,name='pouch2');k.pouch(.9,name='pouch3')
