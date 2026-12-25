"""The horse, sculpted with the clay of tools/real-beasts: python horse.py [coat] -> /tmp/h/horse_<coat>/
coat: snow (dapple grey, silver mane) or amber (golden chestnut, pale mane, blaze and socks).
Real metres, 1.6 m at the withers, x right, y up, z forward. rig.py gives it bones and hair afterwards."""
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../real-beasts'))
from clay import *
S=(1,-1);_t=tube
def tube(pts,rad,n=0,**k):return _t(pts,rad,n or max(30,len(pts)*7),**k)
def fl(pts,rad,sx,n=0):
    """a tube that is narrower from side to side"""
    t=tube([(p[0]/sx,p[1],p[2]) for p in pts],rad,n);q=A(1/sx,1,1);m=(sx+1)/2
    def f(P):return t(P*q)*m
    a,b=t.b;f.b=(a*A(sx,1,1),b*A(sx,1,1));return f
def turned(f0,c,R):
    c=A(*c)
    def f(P):return f0((P-c)@R)
    r=max(np.abs(f0.b[0]).max(),np.abs(f0.b[1]).max())*1.5;f.b=(c-r,c+r);return f
POLL=A(0,2.03,1.16);MUZ=A(0,1.585,1.60);DIR=(MUZ-POLL)/np.linalg.norm(MUZ-POLL);HR=np.stack([A(1,0,0),np.cross(DIR,A(1,0,0)),DIR],1).astype(np.float32) # own axes of the head: side, forehead, towards the nose
if HR[1,1]<0:HR[:,1]*=-1;HR[:,0]*=-1
hp=lambda x,u,l:tuple(POLL+HR@A(x*(1 if HR[0,0]>0 else -1),u,l))               # a place on the head: side, up from the middle line, along to the nose (0 to .62)
def he(x,u,l,rx,ru,rl,tilt=0.):return ell(hp(x,u,l),(rx,ru,rl),(HR@rot(tilt,0,0)).astype(np.float32))
def head():
    p=Part('head');p.add(he(0,-.012,.095,.086,.082,.13),he(0,-.022,.17,.076,.118,.13),k=.05)
    p.add(tube([hp(0,.018,.12),hp(0,.014,.28),hp(0,.004,.42),hp(0,-.004,.54)],[.074,.060,.049,.052]),k=.05)
    p.add(tube([hp(0,-.075,.20),hp(0,-.062,.34),hp(0,-.05,.47),hp(0,-.055,.56)],[.055,.038,.034,.036]),k=.045)             # lower jaw
    for s in S:
        p.add(he(s*.058,-.055,.155,.032,.092,.095),k=.022)                                                                    # the round cheek
        p.add(tube([hp(s*.075,.035,.11),hp(s*.074,.012,.22),hp(s*.056,-.008,.34)],[.017,.016,.008]),k=.018)                   # cheek bone
        p.add(he(s*.078,.043,.175,.024,.022,.034),k=.018);p.add(he(s*.03,.012,.552,.034,.040,.048),k=.022)                     # brow, nostril wing
    p.add(he(0,-.028,.585,.052,.044,.042),k=.03);p.add(he(0,-.078,.548,.034,.026,.034),k=.02)                                  # lips, chin
    return p
HEAD=head()
def ear(s):
    c=A(*hp(s*.052,.085,.015));R=(rot(-.18,0,-s*.20)@rot(0,s*.5,0)).astype(np.float32)
    o=fl([(0,0,0),(0,.06,.004),(0,.12,.002),(0,.185,-.012)],[.026,.036,.029,.004],1.);return turned(o,c,R),turned(fl([(0,.03,.03),(0,.08,.036),(0,.135,.026)],[.014,.022,.008],.75),c,R)
LEG=dict(f=[(.155,1.13,.60),(.175,.94,.43),(.165,.50,.475),(.16,.195,.465),(.16,.075,.525)],h=[(.13,1.27,-.52),(.20,.97,-.37),(.155,.575,-.79),(.155,.205,-.755),(.155,.075,-.695)])
def hoof(x,z):
    def f(P):
        q=P-A(x,0,z);y=np.clip(q[:,1],0,.085);r=.069-.022*(y/.085);cz=.018-.030*(y/.085);d=np.hypot(q[:,0]*1.05,(q[:,2]-cz)*np.where(q[:,2]>cz,.90,1.12))-r;return smax(d*.95,np.abs(q[:,1]-.042)-.042,.008)
    f.b=(A(x-.1,-.01,z-.1),A(x+.1,.1,z+.12));return f
def trunk():
    p=Part('trunk')
    p.add(ell((0,1.165,.02),(.285,.350,.66)),ell((0,1.20,.40),(.225,.36,.36)),ell((0,1.26,-.50),(.270,.295,.385)),k=.09)
    p.add(tube([(0,1.50,.42),(0,1.455,.12),(0,1.475,-.18),(0,1.51,-.45),(0,1.44,-.72)],[.055,.05,.055,.06,.05]),k=.09)        # back line
    p.add(fl([(0,1.42,.50),(0,1.535,.36),(0,1.50,.20)],[.09,.055,.04],.7),k=.07)                                              # withers
    p.add(fl([(0,1.27,.46),(0,1.44,.70),(0,1.68,.91),(0,1.90,1.06),(0,1.985,1.15)],[.27,.225,.165,.125,.10],.58,22),k=.075)   # neck
    p.add(fl([(0,1.12,.74),(0,1.34,.86),(0,1.60,1.03),(0,1.83,1.155)],[.10,.085,.06,.055],.8),k=.06)                           # under side of the neck
    p.add(ell((0,1.04,.60),(.185,.18,.19)),k=.06)
    for s in S:
        a=lambda x,y,z,rx,ry,rz,R=None,k=.045:p.add(ell((s*x,y,z),(rx,ry,rz),R),k=k)
        a(.158,1.25,.50,.088,.26,.115,rot(.42,0,0),.042);a(.183,1.08,.40,.080,.15,.140,rot(-.3,0,0),.028);a(.092,1.075,.725,.085,.135,.075,rot(.15,0,0),.05)   # shoulder, triceps, breast
        a(.165,1.33,-.52,.115,.17,.25,rot(.25,0,0),.06);a(.188,1.10,-.43,.098,.24,.150,rot(-.35,0,0),.035);a(.135,1.13,-.745,.100,.27,.135,rot(-.12,0,0),.032) # croup, thigh, seat
        a(.19,1.36,-.33,.055,.05,.07,None,.06)                                                                                  # point of the hip
        F=LEG['f'];H=LEG['h'];m=lambda L:[(s*x,y,z) for x,y,z in L]
        p.add(tube(m([(.165,1.02,.44),(.172,.86,.445),(.168,.68,.465),(.165,.555,.473)]),[.098,.088,.062,.046]),k=.045)           # forearm
        p.add(ell((s*.165,.505,.478),(.047,.060,.050)),k=.022);p.add(tube(m([(.165,.49,.472),(.162,.34,.468),(.16,.215,.466)]),[.040,.031,.034]),k=.02)
        p.add(tube(m([(.163,.46,.440),(.161,.34,.436),(.16,.215,.435)]),[.019,.017,.022]),k=.014)                                # tendon
        p.add(ell((s*.16,.190,.458),(.041,.043,.046)),k=.018);p.add(tube(m([(.16,.185,.462),(.16,.125,.495),(.16,.075,.520)]),[.036,.032,.043]),k=.018)
        p.add(tube(m([(.185,1.02,-.45),(.185,.85,-.565),(.168,.70,-.70),(.157,.60,-.775)]),[.125,.104,.066,.047]),k=.05)            # gaskin
        p.add(tube(m([(.140,.95,-.80),(.150,.78,-.80),(.154,.63,-.838)]),[.060,.034,.021]),k=.035)                                # hamstring down to the hock
        p.add(ell((s*.155,.575,-.792),(.045,.072,.055),rot(-.2,0,0)),k=.022);p.add(ell((s*.155,.625,-.835),(.026,.042,.026)),k=.02)
        p.add(tube(m([(.155,.54,-.785),(.155,.37,-.770),(.155,.225,-.757)]),[.043,.034,.036]),k=.02);p.add(tube(m([(.155,.55,-.825),(.155,.37,-.806),(.155,.22,-.790)]),[.021,.018,.022]),k=.014)
        p.add(ell((s*.155,.198,-.765),(.042,.044,.047)),k=.018);p.add(tube(m([(.155,.19,-.760),(.155,.125,-.725),(.155,.075,-.700)]),[.037,.033,.043]),k=.018)
        p.add(hoof(s*.16,.525),hoof(s*.155,-.695),k=.004)
    p.add(tube([(0,1.43,-.80),(0,1.40,-.89),(0,1.32,-.94),(0,1.22,-.95)],[.05,.040,.028,.012]),k=.04)                          # dock of the tail
    return p
def body():
    b=Part('horse',res=.0072,tris=11500);t=trunk();b.F=t.F+HEAD.F
    for s in S:
        o,i=ear(s);b.add(o,k=.012);b.cut(i,.008)
        b.cut(he(s*.080,.018,.178,.018,.024,.034,.12),.006);b.add(he(s*.070,.018,.178,.0225,.0215,.0270),k=.0)                    # eye in its socket
        b.add(tube([hp(s*.079,.026,.145),hp(s*.087,.041,.172),hp(s*.080,.030,.208)],[.005,.0075,.004]),k=.008)                    # upper lid
        b.cut(he(s*.047,.020,.572,.017,.010,.021,.6),.007)                                                                       # nostril
    b.cut(box(hp(0,-.056,.585),(.07,.0022,.062),.002,HR),.007)                                                                    # mouth
    b.rough(lambda P:.010*(noise(P*np.array([1,.7,1],np.float32),7,3)-.5)+.0016*(noise(P,42,2)-.5));b.paint=PAINT[COAT];return b
def zones(c):
    P=c.P;q=(P-POLL)@HR;l=q[:,2];hd=st(l,-.02,.06)*st(P[:,2],1.05,1.18);n=(noise(P,9,3)-.5)
    eye=np.zeros(len(P),np.float32)
    for s in S:
        d=(P-A(*hp(s*.070,.018,.178)))@HR/A(.0225,.0215,.0270);eye=np.maximum(eye,(np.linalg.norm(d,axis=1)<1.10).astype(np.float32))
    y=P[:,1]+n*.05;hoofz=(P[:,1]<.082)&(np.abs(P[:,0])>.05);return P,q,l*hd,hd,eye,y,hoofz.astype(np.float32),n
def common(c,Z,skin,hf,hf2):
    P,q,l,hd,eye,y,hz,n=Z
    c.to(skin,st(l+n*.05,.50,.585)*.92,.55);ering=np.zeros(len(P),np.float32)
    for s in S:
        e=np.linalg.norm((P-A(*hp(s*.074,.018,.178)))/A(1,1,1),axis=1);ering=np.maximum(ering,1-st(e,.030,.052));no=np.linalg.norm((P-A(*hp(s*.047,.020,.572))),axis=1);c.to('#0b0808',(1-st(no,.012,.021))*st(-c.w,-.2,.4),.6)
        ea=(P-A(*hp(s*.052,.085,.015)));c.to(skin,st(-c.w,.5,1.2)*st(ea[:,1],.02,.05)*st(.2-np.linalg.norm(ea,axis=1),0,.05)*.55)
    c.to(skin,ering*.75,.5);c.to('#0a0604',eye,.06);c.to('#120c0a',(np.abs(q[:,1]+.056)<.0045)*st(l,.51,.53),.7)
    band=st(noise(P*A(1,14,1),6,2),.35,.7);c.to(hf,hz,.5);c.to(hf2,hz*band*.6,.5)
def fur(c,a):
    s=noise(c.P*A(26,7,14),5,2)-.5;c.C=np.clip(c.C*(1+a*s)[:,None],0,1)
def snow(c):
    Z=zones(c);P,q,l,hd,eye,y,hz,n=Z;c.base('#a9a6a3','#918f8f',2.2,3)
    d=cell(warp(P,9,.022,3),13.);ring=st(d,.22,.62);on=st(np.abs(P[:,0]),.05,.14)*st(y,.80,1.0)*(1-st(P[:,2],.55,.95))*st(noise(P,2.1,2,4),.28,.55)
    c.to('#5f5f64',ring*on*.55);c.to('#c9c6c1',(1-st(d,.05,.42))*on*.6);c.to('#c6c2bb',st(P[:,1],1.35,1.7)*.45);c.to('#5c5b60',st(-y,-.80,-.42)*.85);c.to('#323236',st(-y,-.40,-.17)*.6);c.to('#c4c0b9',hd*.6*(1-st(l,.42,.52)));c.to('#6a686b',st(-c.w,.1,1.2)*.6)
    c.R[:]=.62;fur(c,.10);common(c,Z,'#413a3a','#3a342e','#5b5146')
def amber(c):
    Z=zones(c);P,q,l,hd,eye,y,hz,n=Z;c.base('#7d421b','#642f12',2.0,3)
    c.to('#b0682c',st(P[:,1],1.05,1.45)*.35);c.to('#a05c28',(1-st(np.abs(P[:,1]-.98),.05,.3))*.3);c.to('#5a2c10',st(-c.w,.2,1.2)*.5);c.to('#4d2710',st(-y,-.75,-.45)*.55)
    c.to('#e9e2d6',st(-y,-.40,-.355)*(P[:,2]<0)+st(-y,-.27,-.235)*(P[:,2]>0),.65)
    w=.030-.012*st(l,.15,.40)+.006*n*6;c.to('#efe8dc',st(w-np.abs(q[:,0]),-.003,.005)*st(q[:,1],.0,.03)*st(l,.075,.10)*(1-st(l,.50,.55)))
    c.R[:]=.56;fur(c,.13);common(c,Z,'#4a352d','#57452f','#7c674a')
PAINT={'snow':snow,'amber':amber}
def slab(c,n,h):n=A(*n);n=n/np.linalg.norm(n);c=A(*c);return lambda P:np.abs((P-c)@n)-h
def shell(base,off,th,cuts,lo,hi,r=.004):
    """a strap or a cloth that lies on the body"""
    def f(P):
        d=np.abs(base(P)-off)-th
        for c in cuts:d=smax(d,c(P),r)
        return d
    f.b=(A(*lo),A(*hi));return f
def tack():
    b=Part('tack',res=.0062,tris=5200);b.pad=.03;t=trunk();B=lambda P:t.sdf(P,None);H=lambda P:HEAD.sdf(P,None)
    # woven cloth, saddle and girth
    def cloth(P):return np.maximum(np.abs(P[:,2]-.10-.10*(1.45-P[:,1]))-.31-.02*np.sin(P[:,1]*9),1.02-P[:,1]+.0*P[:,0])
    b.add(shell(B,.010,.0065,[cloth],(-.36,.98,-.35),(.36,1.62,.55),.008),k=0)
    b.add(shell(B,.016,.006,[slab((0,1.1,.235),(0,0,1),.042),lambda P:P[:,1]-1.30],(-.36,.70,.16),(.36,1.32,.32)),k=.004)            # girth
    seat=fl([(0,1.585,.335),(0,1.545,.24),(0,1.53,.12),(0,1.555,-.02),(0,1.61,-.115)],[.050,.050,.056,.062,.040],1.55);b.add(seat,k=.012)
    b.add(tube([(0,1.60,.34),(0,1.655,.365)],[.030,.022]),ell((0,1.672,.372),(.036,.024,.034)),k=.016)                                 # horn of the saddle
    b.add(tube([(.10,1.57,-.13),(.055,1.632,-.150),(0,1.652,-.155),(-.055,1.632,-.150),(-.10,1.57,-.13)],[.018,.024,.026,.024,.018]),k=.02)
    def flap(P):return np.linalg.norm((P[:,1:]-A(1.25,.155))/A(1.15,.62),axis=1)-.235
    b.add(shell(B,.028,.0085,[flap,lambda P:.06-np.abs(P[:,0])],(-.38,.95,-.05),(.38,1.60,.36),.01),k=.012)
    for s in S:
        b.add(tube([(s*.245,1.44,.17),(s*.325,1.20,.185),(s*.345,.93,.19)],[.011,.010,.009]),k=.004)                                    # stirrup leather and iron
        b.add(tube([(s*.345,.93,.19),(s*.345,.90,.125),(s*.35,.82,.115),(s*.35,.805,.19),(s*.35,.82,.265),(s*.345,.90,.255),(s*.345,.93,.19)],[.0085]*7),box((s*.35,.808,.19),(.030,.007,.070),.006),k=.006)
    # a rolled blanket behind the saddle
    b.add(tube([(-.27,1.50,-.235),(-.14,1.585,-.24),(0,1.605,-.24),(.14,1.585,-.24),(.27,1.50,-.235)],[.050,.055,.056,.055,.050]),k=.004)
    # breast strap
    b.add(shell(B,.010,.0055,[lambda P:np.abs(P[:,1]-(1.16+.30*(.80-P[:,2])*1.0))-.020,lambda P:.30-P[:,2]],(-.34,1.0,.28),(.34,1.5,1.0)),k=.004)
    # bridle: round the nose, the brow, behind the ears and down the cheeks
    hs=lambda l,w,d=(0,0,1):slab(hp(0,0,l),HR@A(*d),w);lo,hi=(-.16,1.5,.95),(.16,2.25,1.75)
    b.add(shell(H,.006,.0042,[hs(.355,.011)],lo,hi),shell(H,.006,.0042,[hs(.075,.010,(0,.35,1)),lambda P:-.0-((P-A(*hp(0,.0,.0)))@HR)[:,1]],lo,hi),shell(H,.007,.0042,[hs(.045,.012,(0,.55,1))],lo,hi),k=.002)
    for s in S:
        cheek=lambda P,s=s:(lambda q:np.maximum(np.abs(q[:,1]-(-.02-.075*(q[:,2]-.06)))-.0095,np.maximum(np.abs(q[:,2]-.27)-.215,.02-s*q[:,0]*np.sign(HR[0,0]))))((P-POLL)@HR)
        b.add(shell(H,.006,.0042,[cheek],lo,hi),k=.002)
        a=A(*hp(s*.060,-.045,.488));b.add(tube([tuple(a+HR@A(0,math.cos(t)*.030,math.sin(t)*.030)) for t in np.linspace(0,2*PI,9)],[.0055]*9),k=.002)
        b.add(tube([tuple(a),(s*.100,1.53,1.20),(s*.150,1.50,.86),(s*.115,1.64,.56),(s*.045,1.745,.40)],[.0062]*5,26),k=.002)            # reins, up to the rider's hands
    def paint(c):
        P=c.P;db=B(P);c.base('#4a2a17','#2f1a0e',7);c.R[:]=.5;c.wear('#8a5a34','#170c06',.55,.8)
        cl=st(.0205-db,0,.003)*(P[:,2]<.62)*(P[:,1]>1.0)*(np.abs(P[:,2]-.235)>.0);z=P[:,2]-.10-.10*(1.45-P[:,1]);ed=np.minimum(.31-np.abs(z),P[:,1]-1.02)
        cl=cl*(ed>-.02);c.to(CLOTH[COAT][0],cl,.95);zig=np.abs(((P[:,1]*14)%1)-.5)*.05;c.to(CLOTH[COAT][1],cl*st(.012-np.abs(ed-.045-zig),0,.004),.95);c.to(CLOTH[COAT][1],cl*st(.006-np.abs(ed-.016),0,.003),.95);c.C*=(1-cl*.22*(np.sin(P[:,1]*620)*np.sin(P[:,2]*620)*.5+.5))[:,None]
        r=(P[:,2]<-.18)*(P[:,1]>1.45)*(P[:,2]>-.31)*(db>.022);c.to(CLOTH[COAT][2],r,.95);c.to('#2f1a0e',r*st(.012-np.abs(np.abs(P[:,0])-.13),0,.003),.5)
        for s in S:
            m=(np.linalg.norm(P-A(s*.35,.85,.19),axis=1)<.115)&(P[:,1]<.925)|(np.linalg.norm(P-A(*hp(s*.060,-.045,.488)),axis=1)<.037);c.to('#8d8a84',m.astype(np.float32),.32)
    b.paint=paint;return b
CLOTH={'snow':('#2f4a63','#c9b27a','#6f6a60'),'amber':('#6b2430','#d8bd84','#5d5a44')}
COAT=sys.argv[1] if len(sys.argv)>1 and sys.argv[1] in PAINT else 'snow'
if __name__=='__main__':
    if len(sys.argv)>2:
        for p in(body(),tack()):
            t0=time.time();V,F=p.mesh();c=Coat(V,F);p.paint(c);np.savez('/tmp/h/pv_'+p.n,V=V,F=F,C=c.C);print(p.n,len(F),V.min(0).round(2),V.max(0).round(2),round(time.time()-t0,1),flush=True)
    else:bake('horse_'+COAT,[body(),tack()],2048)
