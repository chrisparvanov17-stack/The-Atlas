"""The wardrobe of the player's own hero: a base body for each sex, and every piece of clothing by itself on the same bones.
Names: base_f, base_m, w_<kind>_<id>_<f|m>. The kinds and ids are those of WEAR in nikol-game.js."""
import sys;sys.path.append('/home/user/hero3d')
from folk import *
import numpy as np
from mathutils import Vector
A='Adults/'
C=lambda p,c,t=None:(p,dict(main=c,**({'trim':t} if t else {})))
f_=lambda k:k.sex=='f'
def base(k):k.cowl(L('#b8a888'),thick=.3,z1=1.462);k.belts();k.sword(.62,1.05)
def top_def(k):
    k.cuirass('hide',off=.016,bulge=0,high=1.40,cut=.10);k.cowl('wool_dark',thick=1.75);k.yoke('felt',z1=1.36);arms(k,L('#b8a888'));k.forearm('leather_lace');k.baldric()
def top_tee(k):k.cuirass(L('#cfc6b0'),off=.015,bulge=0,high=1.475,cut=.045);arms(k,L('#cfc6b0'),t1=.42);k.yoke(L('#cfc6b0'),z1=1.405,off=.022);k.tunic(L('#cfc6b0'),z1=.78,flare=.22,fold=.5)
def top_hoodie(k):
    c=C('felt','#4a4a6a');k.cuirass(c,off=.022,bulge=0,high=1.475,cut=.045);arms(k,c,off=.018,puff=.014);k.yoke(c,z1=1.40,off=.026);k.tunic(c,z1=.80,flare=.16,fold=.4);k.cowl(c,thick=1.9,z1=1.40)
    t=np.linspace(0,1,9)[:,None];a=np.linspace(-1.5,1.5,17)[None];P=np.stack([(.115+.03*np.sin(t*PI))*np.sin(a),.03+(.10+.085*np.sin(t*PI*.8))*np.cos(a),1.535-.21*t-.03*np.cos(a*1.2)+0*a],2);k.add('hooddown',P,c,'cowl',(0,1,.3),ds=True)
    for s in(-1,1):bar(k,'cord%d'%s,(s*.030,-.175,1.43),(s*.034,-.188,1.26),.0035,'wrap','chest',n=6,share='cord')
def top_stripes(k):P=('stripes',dict(main='#7a2a28',trim='#cfc6b2'));k.cuirass(P,off=.016,bulge=0,high=1.475,cut=.045);arms(k,P,off=.014);k.yoke(P,z1=1.405,off=.023);k.tunic(P,z1=.84,flare=.14,fold=.3);k.cowl(P,thick=1.8)
def top_jacket(k):
    c=HD('#5a3420');k.cuirass(c,off=.024,bulge=0,high=1.45,cut=.10);arms(k,c,off=.017);k.collar(c,h=.085,flare=.04);k.tunic(c,z1=.86,flare=.12,fold=.2);k.shoulders(top=c,paint=c,n=1,k0=.84);k.forearm('leather_lace',t0=.55);k.clasps()
def top_armor(k):k.cuirass('lamellar',off=.024);k.cowl('wool_dark',thick=1.75);k.sleeve('mail');k.forearm('leather_lace');k.splints();k.shoulders(n=3);k.tassets('plate',L=.20);k.baldric()
def bot_def(k):
    if f_(k):k.gown('plain',flare=.8,z1=.22,folds=11);k.tassets('linen',L=.42,az=(0,),name='apron')
    else:k.tunic('plain',z1=.60,flare=.4);legs(k,C('plain','#3a3226'))
def legs(k,paint,end=1.,off=.012,fold=.010):
    off+=.007
    from kit import limb,ang
    n=11;k.add('leg',limb(k.TB,(.105,0,.93),(.110,-.012,.42),np.linspace(.08,end,n),ang,off+fold*np.sin(np.linspace(0,1,n)*13)*.5,(0,-1,0),cl=.14),paint,'thigh','limb',mirror=True,ds=True);k.band('waist',1.05,.93,.020,paint)
def bot_jeans(k):legs(k,C('plain','#2e4258'));k.pouch(1.2,name='pouch2')
def bot_shorts(k):legs(k,C('plain','#6a5a3e'),end=.72,off=.022,fold=.012)
def bot_skirt(k):k.gown(C('gown','#7a2c3c'),z1=.52,flare=.85,folds=13);legs(k,C('plain','#2a2624'),off=.006,fold=.002)
def bot_leggings(k):legs(k,C('stars','#1c2146'),off=.007,fold=.003);k.tunic(C('stars','#1c2146'),z1=.88,flare=.10,fold=.3)
def bot_knight(k):legs(k,'mail',off=.010,fold=.002);k.tassets('plate',L=.27);k.boots('leather_wrap','plate')
def shoe_sneak(k):k.boots(C('hidep','#8a6a44') if 0 else HD('#8a6a44'),None,off=.014)
def shoe_boots(k):k.boots('leather_wrap','leather_wrap')
def shoe_gold(k):k.boots('leather_wrap','gold')
def shoe_magic(k):
    k.boots(HD('#2a3444'),'plate')
    for s in(-1,1):
        for i in range(3):k.gem(np.array([s*.117,-.075,.40-.085*i]),(0,-1,.1),.013,'#4ac8ff','calf' if s>0 else 'rcalf')
def head_flowers(k):flowers(k,['#c86a84','#d8c0a8','#c8883a','#8a7ab0'])
def ears(k,H_,w,c,tilt,inner):
    for s in(-1,1):
        p=k.skull(np.array([[s*.55 if H_<.1 else s*.32]]),np.array([[.42]]),.004)[0,0]-k.hc;p=k.hc+p;d=np.array([s*tilt,.02,1.]);d/=np.linalg.norm(d);x=np.array([1.,0,-d[0]/d[2]]);x/=np.linalg.norm(x);t=np.linspace(0,1,10);b=np.linspace(-PI,PI,13)
        W=w*(np.sin(np.clip(t*.86+.14,0,1)*PI)**.6 if H_>.1 else (1-t)**.75);P=np.array([[p-d*.02+d*H_*q+x*W[i]*np.sin(a)+np.array([0,-1,0])*.012*np.cos(a)*(W[i]/w)*(1 if np.cos(a)<0 else -.45) for a in b] for i,q in enumerate(t)]);k.add('ear%d'%s,P,c,'head','own1',ds=True,share='ear')
def arch(k):
    q=np.linspace(-1.5,1.5,25);az=np.where(q<0,-PI/2,PI/2);c=k.skull(az[None],np.abs(q)[None],.017,smooth=.1)[0];o=c-k.hc;o/=np.linalg.norm(o,axis=1,keepdims=True);k.add('arch',np.array([c+[0,y,0]+o*h for y,h in((-.007,-.006),(-.006,.0),(.006,.0),(.007,-.006))]),'strap','head','axis0',ds=True,wh=(.4,.02))
def head_cat(k):arch(k);ears(k,.095,.042,C('felt','#3a302a'),.34,None)
def head_bunny(k):arch(k);ears(k,.21,.028,C('felt','#b8ada0'),.16,None)
def head_santa(k):
    """a soft cap: a roll of fur round the head, a full bag of felt and a tip that falls to one side"""
    n=41;az=np.linspace(-PI,PI,n);rim=k.skull(az[None],(1.10-.20*np.cos(az))[None],.020,smooth=2.5)[0];c=rim.mean(0);o=rim-c;o/=np.linalg.norm(o,axis=1,keepdims=True)
    t=np.linspace(0,1,20);R=[];p=np.array([(0,0,.0),(0,.004,.055),(.004,.014,.100),(.030,.030,.138),(.080,.045,.140),(.125,.050,.105),(.150,.050,.050)]);
    for q in t:
        x=q*6;a=min(5,int(x));m=p[a]*(1-(x-a))+p[a+1]*(x-a);d=p[a+1]-p[a];d/=np.linalg.norm(d);r=np.interp(q,[0,.17,.34,.5,.67,.84,1],[1.03,1.03,.84,.52,.33,.20,.09]);e=np.array([d[2],0,-d[0]]);e/=np.linalg.norm(e)+1e-9;v=rim-c;f=np.clip(q*4,0,1)
        R.append(c+m+(1-f)*v*[1,1,1]*r+f*(e*(v[:,0:1]*r)+np.array([0,1,0])*(v[:,1:2]*r))+o*(.006*np.sin(az*3+q*17)*min(1,q*5)*(1-q))[:,None])
    k.add('cone',np.array(R)[::-1],C('felt','#7a141a'),'head','own1',ds=True)
    b=np.linspace(-PI,PI,11);fz=1+.10*np.sin(az*13)*np.cos(az*7);u=np.array([0,0,1.]);k.add('hband',np.array([rim+o*((.004+.017*np.cos(x))*fz)[:,None]+u*((.024*np.sin(x)+.004)*fz)[:,None] for x in b]),C('felt','#cfc8ba'),'head','axis0',ds=True)
    e=c+p[-1]+[.004,0,-.022];A,B=np.meshgrid(np.linspace(-PI,PI,17),np.linspace(.01,PI-.01,10));k.add('bobble',e+.027*np.stack([np.sin(B)*np.sin(A),-np.sin(B)*np.cos(A),np.cos(B)],2),C('felt','#cfc8ba'),'head','head',ds=True)
def head_witch(k):k.hat(C('felt','#241c30'))
def head_crown(k):k.crown(h=.06,gem='#d8443a')
def head_icecrown(k):k.crown(paint='steel',h=.078,spikes=11,gem='#9fe4ff')
def head_halo(k):
    a=np.linspace(-PI,PI,41);b=np.linspace(-PI,PI,9);c=k.hc+[0,.045,.185];k.add('halo',np.array([[c+[(.105+.006*np.cos(q))*np.sin(x),(.105+.006*np.cos(q))*-np.cos(x),.006*np.sin(q)+.030*np.cos(x)*-1] for x in a] for q in b]),'gold','head','axis0',wh=(.03,.6),ds=True)
    for x in a[:-1:4]:k.gem(c+[.105*np.sin(x),-.105*np.cos(x),-.030*np.cos(x)],(0,0,1),.006,'#ffd890','head')
def cape_on(k):k.cloak(('cloak',dict(cloak='#5a1c1a')),L=1.22);k.clasps()
def wings_on(k):k.feathers(C('plain','#d2cabb'),C('plain','#b9b2a4'),size=.86);k.disc('knot',(0,.150,1.30),(0,1,0),.036,'rosette','chest')
def pearls_on(k):
    # lies on top of the collar and the shoulder cape, whatever is worn
    a=np.linspace(-1.35,1.35,23);z=1.478-.046*np.maximum(np.cos(a),0)**1.5
    for t,q in zip(a,z):
        u=((1.492-q)/.092)**(1/1.7);e=np.array([math.sin(t),-math.cos(t),0]);y=math.hypot((.10+.145*u**.8)*e[0],(.095+.075*u)*e[1]);h=k.T.ray_cast(Vector((0,.012,q))+Vector(e)*.4,-Vector(e));b=min(.4-h[3] if h[0] is not None else .10,.17)+.036;k.gem(np.array([0,.02*(1-u),q-.02*math.cos(t)*(1-u)])+e*(max(y,b)+.010),e+[0,0,.4],.0105,'#e8e0d0','cowl')
    k.disc('drop',(0,.012-r_(k,1.405)-.052,1.405),(0,-1,.1),.018,'bronze2','chest')
def r_(k,q):h=k.T.ray_cast(Vector((0,.012,q))+Vector((0,-.4,0)),Vector((0,1,0)));return .4-h[3] if h[0] is not None else .13
from hair import hs_short,hs_long,hs_pony,hs_buns,hs_braids,hs_curly,hs_spiky,hs_mohawk
SIDE=dict(f=dict(sex='f',head=A+'Female_Adult_04',dome=1,hairc='#3a2418',lips='#b8645e'),m=dict(sex='m',head=A+'Male_Adult_08',stubble=.35))
PAL=dict(main='#5c4632',cloak='#4a3a4a',trim='#a89a7c',dark='#5a3a34',gold='#96753e')
WARD={}
for s,o in SIDE.items():
    WARD['base_'+s]=dict(o,wear=base,soft=1,web=(1024,1024,1024),pal=PAL,under=('#a89a7c','#3f3529'))
    for n,f in list(globals().items()):
        if n.split('_')[0] in('hs','top','bot','shoe','head','cape','wings','pearls') and callable(f):WARD['w_%s_%s'%(n,s)]=dict(o,wear=f,piece=1,web=(512,256,256),size=1024,pal=dict(PAL,hair='#b8b0a4') if n[:2]=='hs' else PAL,**({'wing':('#5f8a4a','#d8c878')} if n=='wings_on' else {}))
if __name__=='__main__':print(' '.join(WARD))
