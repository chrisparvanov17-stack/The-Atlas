"""The monsters: python beasts.py mush golem ... -> /tmp/h/b_<name>/b_<name>.glb
Each part is one joint of the old creature (same names and places), so all its movements still work.
Parts made for the side s=1 are mirrored in the game."""
import sys
from clay import *
def roots(n,a0,r0,y0,out,seed,rad=.05,drop=.5,wob=.12):
    """roots that run down and out from a trunk"""
    g=np.random.default_rng(seed);o=[]
    for i in range(n):
        a=a0+i/n*2*PI+g.uniform(-.2,.2);R=out*g.uniform(.8,1.15);p=[]
        for t in np.linspace(0,1,5):p.append((math.sin(a+wob*math.sin(t*5+i))*(r0+(R-r0)*t**1.6),y0-drop*t+g.uniform(-.02,.02),math.cos(a+wob*math.sin(t*5+i))*(r0+(R-r0)*t**1.6)))
        o.append(tube(p,[rad,rad*.9,rad*.7,rad*.45,rad*.12]))
    return o
bark=lambda P,a=.03:a*(np.abs(noise(warp(P*np.array([1,.28,1],np.float32),4,.08),9,2)-.5)*-2.4+.55)+.008*(noise(P,38,2)-.5)
# ---------- the mushroom: an old stump creature under a heavy, rotting cap ----------
def mush():
    b=Part('body',res=.011,tris=3600);b.add(tube([(0,.2,0),(.02,.6,.0),(-.02,1.0,-.02),(0,1.42,0)],[.44,.36,.31,.27]),k=0)
    g=np.random.default_rng(2)
    for i in range(11):                                                   # strands twisted round the trunk
        a=i/11*2*PI;tw=.9*(1 if i%3 else -1);p=[(math.sin(a+tw*t)*(.42-.15*t+.03*math.sin(i*2+t*6)),.12+1.3*t,math.cos(a+tw*t)*(.41-.15*t)) for t in np.linspace(0,1,6)]
        b.add(tube(p,[.085,.06,.07,.05,.06,.03]),k=.035)
    for f in roots(9,.2,.33,.42,.72,4,.085,.37):b.add(f,k=.06)
    b.cut(ell((-.135,1.03,.40),(.1,.075,.16),rot(0,-.2,-.35)),.03);b.cut(ell((.135,1.03,.40),(.1,.075,.16),rot(0,.2,.35)),.03)       # deep eye holes
    b.add(tube([(-.3,1.2,.27),(-.15,1.13,.385),(-.02,1.07,.375)],[.03,.055,.03]),tube([(.3,1.2,.27),(.15,1.13,.385),(.02,1.07,.375)],[.03,.055,.03]),k=.03)
    b.cut(ell((0,.74,.42),(.2,.085,.2)),.02)                             # a torn mouth with splinters for teeth
    for i,x in enumerate([-.15,-.09,-.03,.035,.1,.15]):
        b.add(tube([(x,.83,.33),(x*.95,.735-(i%2)*.02,.36)],[.026,.004]),k=.008);b.add(tube([(x*.9+.02,.655,.35),(x*.9+.02,.735,.365)],[.022,.004]),k=.008)
    for a,y,r in[(1.9,.62,.2),(2.1,.8,.15),(-1.8,.95,.17),(-2.0,.72,.12),(1.6,.98,.1)]:                                            # shelf fungi
        c=(math.sin(a)*.36,y,math.cos(a)*.36);b.add(ell(c,(r,.035,r)),k=.015)
    b.rough(lambda P:bark(P,.035))
    def pb(c):
        c.base('#5b4a34','#2f2519',5);c.to('#8f7a55',st(noise(c.P*np.array([1,.3,1],np.float32),14,3),.5,.8)*.55);c.wear('#a89168','#120d09',.7,.9);y=c.P[:,1];hol=((np.abs(np.abs(c.P[:,0])-.135)<.11)&(np.abs(y-1.03)<.09)&(c.P[:,2]>.15));c.to('#060403',hol*st(-c.w,.0,.5))
        m=(np.abs(c.P[:,0])<.21)&(np.abs(y-.74)<.1)&(c.P[:,2]>.12);c.to('#0a0605',m*st(-c.w,-.1,.4));c.to('#b8a67a',m*st(c.c,.1,.7)*.8,.55)
        r=np.hypot(c.P[:,0],c.P[:,2]);sh=np.zeros(len(r))
        for a,yy,q in[(1.9,.62,.2),(2.1,.8,.15),(-1.8,.95,.17),(-2.0,.72,.12),(1.6,.98,.1)]:sh=np.maximum(sh,st(-np.linalg.norm((c.P-A(math.sin(a)*.36,yy,math.cos(a)*.36))/A(q,.05,q),axis=1),-1.15,-.95)*st(r,.36,.42))
        c.to('#b79a66',sh*.8);c.to('#6b4a2a',sh*st(np.sin(r*90),.2,.9)*.5);c.moss(cut=.42,f=4);c.R=c.R*.95
    b.paint=pb
    cap=Part('cap',res=.013,tris=3200);rr=np.random.default_rng(8);holes=[(a,1.02+rr.uniform(-.06,.05),rr.uniform(.05,.13)) for a in rr.uniform(-PI,PI,9)]
    def dome(P):
        q=warp(P,1.6,.05,2);r=np.hypot(q[:,0],q[:,2]);a=np.arctan2(q[:,0],q[:,2]);R=1.0+.06*np.sin(a*3+1)+.04*np.sin(a*7)
        top=.62*np.sqrt(np.clip(1-(r/R)**2*.96,0.001,None))-.12*st(r,.8,1.05)-.04+.06*np.exp(-(r/.25)**2);bot=.10-.17*st(r,.35,1.0)+.012*np.where((r>.3),np.abs(np.sin(a*46))*st(r,.3,.5),0)
        return np.maximum(np.maximum((q[:,1]-top)*.7,(bot-q[:,1])*.8),(r-R)*.9)
    dome.b=(A(-1.1,-.3,-1.1),A(1.1,.7,1.1));cap.add(dome,k=0)
    for a,r,h in holes:cap.cut(ell((math.sin(a)*r,-.12,math.cos(a)*r),(h,.13,h)),.02)
    kids=[(2.2,.62,.2,.17),(2.5,.45,.27,.12),(1.95,.78,.13,.1),(-2.4,.7,.2,.13),(-.9,.8,.12,.08)]
    for a,r,h,q in kids:
        x,z=math.sin(a)*r,math.cos(a)*r;y=.62*math.sqrt(1-r*r*.96)-.08;cap.add(tube([(x,y,z),(x*1.05,y+h*.6,z*1.05),(x*1.08,y+h,z*1.08)],[q*.3,q*.22,q*.25]),k=.03);cap.add(ell((x*1.08,y+h,z*1.08),(q,q*.55,q),rot(.2*math.cos(a),0,-.25*math.sin(a))),k=.01)
    for i in range(16):                                                   # threads that hang from the rim
        a=rr.uniform(-PI,PI)
        if abs(a)<.55:continue
        r=rr.uniform(.6,.97);x,z=math.sin(a)*r,math.cos(a)*r;l=rr.uniform(.12,.34);cap.add(tube([(x,-.03,z),(x*1.02,-.05-l*.5,z*1.02),(x,-.06-l,z)],[.018,.011,.003]),k=.02)
    cap.rough(lambda P:np.where(P[:,1]>-.02,1,0)*(.03*st(cell(P,3.2),.5,.15)+.012*(noise(P,16,3)-.5))+.004*(noise(P,40,2)-.5))
    def pc(c):
        r=np.hypot(c.P[:,0],c.P[:,2]);top=st(c.N[:,1],-.05,.3);c.base('#8f857a','#3f3833',2.4,5,3);c.M[:]=1;c.R[:]=.5;w=st(cell(c.P,3.2),.42,.2);c.to('#a8987a',w*top*.85,.9,.12);c.to('#1b120e',st(r,.75,1.02)*.55*top,.6,.5);c.wear('#e8dcc8','#0d0806',.25,.75)
        c.to('#8f7752',(1-top)*.95,.95,0);c.to('#2a1d12',(1-top)*st(-c.c,-.1,.8)*.9,.95,0);c.to('#241a11',(1-top)*st(-r,-.5,-.2)*.7);c.moss(cut=.78,f=2.2,thick=.9)
    cap.paint=pc
    h=Part('h',res=.008,tris=900);h.add(tube([(-.04,.02,-.02),(.16,-.08,.03),(.27,-.33,.08),(.33,-.62,.2)],[.085,.06,.055,.05]),tube([(-.03,-.02,.03),(.2,-.02,.07),(.3,-.3,.02),(.31,-.6,.18)],[.05,.035,.04,.03]),k=.03)
    for x,z,l in[(-.07,.05,.2),(0,.1,.24),(.08,.07,.21),(.07,-.04,.15)]:h.add(tube([(.33,-.6,.2),(.33+x,-.7,.22+z),(.33+x*1.3,-.62-l,.25+z*1.5),(.33+x*.9,-.66-l*1.2,.3+z*1.5)],[.036,.026,.018,.003]),k=.02)
    h.rough(lambda P:bark(P,.02));h.paint=lambda c:(c.base('#5b4a34','#2f2519',5),c.to('#8f7a55',st(noise(c.P*np.array([1,.3,1],np.float32),14,3),.5,.8)*.5),c.wear('#a89168','#120d09',.7,.9),c.to('#17110c',st(-c.P[:,1],.72,.85)*.8,.5),c.moss(cut=.5,f=5))
    f=Part('f',res=.009,tris=700);f.add(ell((0,.0,.02),(.17,.13,.2)),k=0)
    for k in(-1.2,-.45,.3,1.05):f.add(tube([(0,.02,.05),(math.sin(k)*.2,-.03,.05+math.cos(k)*.2),(math.sin(k)*.34,-.13,.05+math.cos(k)*.33)],[.075,.055,.01]),k=.04)
    f.rough(lambda P:bark(P,.025));f.paint=lambda c:(c.base('#4b3c2a','#271e14',5),c.wear('#98825c','#0f0b08',.7,.9),c.moss(cut=.35,f=5))
    return [b,cap,h,f]
# ---------- the golem: fallen temple stones held together by something old ----------
def stone(P):
    q=warp(P,2,.12);w=warp(P,5,.03);return .05*(cid(q,1.5)-.5)*st(edge(q,1.5),.0,.06)+.03*(cid(w,4.2)-.5)*st(edge(w,4.2),0,.12)-.03*st(-edge(q,1.5),-.05,0)+.02*(noise(P,13,3)-.5)+.008*(noise(P,46,2)-.5)
def rockpaint(c,deep='#26282a',seed=0):
    c.base('#77756e','#3f3e3b',1.6,5,seed);c.M[:]=.45;c.to('#201f1d',st(noise(c.P,34,2),.55,.8)*.45);c.to('#8f8878',st(noise(c.P,7,4,5),.52,.75)*.5);c.wear('#a9a394',deep,.6,.9);k=st(-edge(warp(c.P,2,.12),1.5),-.05,0);c.to('#151413',k*.8);c.to('#8a8f6a',st(noise(c.P,9,3,9),.62,.72)*.55*st(c.N[:,1],-.4,.4),.95,0);c.R[:]=.93
def ring(P,c,y,r,h,w):
    q=P-A(*c);return np.maximum(np.abs(q[:,1]-y)-h,np.abs(np.hypot(q[:,0],q[:,2])-r)-w)
def golem():
    t=Part('tor',res=.016,tris=2600);t.add(rock((0,.14,0),(.95,.78,.66),2,12),rock((-.66,.52,-.05),(.56,.46,.5),5,9),rock((.66,.54,-.05),(.56,.46,.5),9,9),rock((0,-.5,0),(.5,.42,.42),13,9),rock((.25,.6,-.42),(.36,.34,.34),17,8),rock((-.3,.35,-.5),(.34,.32,.3),21,8),k=.015)
    t.add(tube([(-.75,.75,.3),(-.3,.62,.64),(.1,.3,.72),(.5,-.1,.6),(.55,-.55,.42)],[.05,.045,.05,.035,.012]),tube([(.8,.8,.1),(.5,.72,.5),(.32,.42,.66),(.42,.05,.62)],[.04,.035,.03,.008]),k=.02)
    t.rough(stone);hol=lambda P:st(-np.linalg.norm((P-A(.05,.15,.6))/A(.6,.75,.6),axis=1),-1.0,-.35)
    def pt(c):
        rockpaint(c);q=warp(c.P,2,.12);h=hol(c.P)*st(-edge(q,1.5),-.045,-.012)*st(noise(c.P,3,2),.35,.5);c.to('#ff9a4a',h);c.glow(h)
        rt=np.minimum(t.F[-1][0](c.P),t.F[-2][0](c.P));k=st(-rt,-.03,.0);c.to('#4a3a28',k,.95,0);c.to('#2a2017',k*st(noise(c.P,22,2),.5,.7)*.7);c.moss(('#3a4524','#5f6d33'),.62,3)
    t.paint=pt
    h=Part('hd',res=.011,tris=1500);h.add(rock((0,.13,0),(.4,.4,.39),31,11),rock((0,.33,.2),(.44,.13,.27),35,7),rock((0,-.15,.18),(.3,.17,.25),37,8),k=.015);h.cut(box((0,.14,.42),(.27,.055,.16),.02),.02)
    h.cut(box((0,-.02,.42),(.15,.012,.1),.004),.008);h.rough(stone);h.paint=lambda c:(rockpaint(c,seed=3),c.to('#070605',st(-np.abs(c.P[:,1]-.14),-.075,-.045)*(c.P[:,2]>.2)*(np.abs(c.P[:,0])<.28)),c.moss(('#3a4524','#5f6d33'),.5,3.4))
    a=Part('a',res=.013,tris=2400);a.add(rock((.06,-.34,0),(.33,.45,.33),42,9),rock((.08,-.8,.03),(.24,.24,.24),45,8),rock((.1,-1.24,.08),(.41,.5,.4),48,10),rock((-.13,-1.72,.24),(.15,.24,.18),52,7),rock((.1,-1.78,.27),(.16,.25,.18),54,7),rock((.31,-1.72,.2),(.15,.22,.17),56,7),rock((-.2,-1.5,.3),(.12,.18,.13),58,6),k=.012)
    a.rough(lambda P:stone(P)-.02*(np.abs(P[:,1]+1.02)<.022)*st(noise(P,2.5,2),.3,.4));a.paint=lambda c:(rockpaint(c,seed=5),c.moss(('#3a4524','#5f6d33'),.62,3))
    l=Part('l',res=.013,tris=1400);l.add(rock((0,-.26,0),(.33,.42,.33),62,9),rock((.03,-.82,.07),(.41,.34,.48),65,10),k=.012);l.rough(stone);l.paint=lambda c:(rockpaint(c,seed=7),c.to('#2c241a',st(-c.P[:,1],.7,1.1)*.7),c.moss(('#3a4524','#5f6d33'),.6,3))
    return [t,h,a,l]
# ---------- the spider: a cave hunter in worn plates ----------
def chitin(c,seed=0,m=.5):
    c.base('#5d534a','#241f1c',3,4,seed);c.M[:]=m;c.R[:]=.36;c.to('#a08a6c',st(noise(c.P*np.array([1,.5,.5],np.float32),40,2),.62,.8)*.5);c.wear('#a8967c','#080605',.45,.9);c.R=np.clip(c.R+.35*st(noise(c.P,6,3),.5,.75),0,1)
bris=lambda P,a=.006:a*(noise(P,34,2)-.5)+a*2*(noise(P,7,3)-.5)
def hairs(p,line,rad,n,seed,l=.09,back=(0,0,0)):
    """stiff hairs that stand out from a limb"""
    g=np.random.default_rng(seed);C=spline(line,40)
    for i in range(n):
        t=g.uniform(.05,.95);k=int(t*39);c=C[k];v=g.normal(size=3);d=C[min(39,k+1)]-C[max(0,k-1)];d=d/np.linalg.norm(d);v=v-d*(v@d);v/=np.linalg.norm(v);r=np.interp(t,np.linspace(0,1,len(rad)),rad);q=l*g.uniform(.5,1.2);p.add(tube([tuple(c+v*r*.8),tuple(c+v*(r+q)+d*q*.7+np.array(back)*q)],[.011,.002],2),k=.006)
def spider():
    b=Part('body',res=.011,tris=4200);b.add(ell((0,.96,-.78),(.62,.52,.76),rot(.12)),k=0);b.add(ell((0,.78,.2),(.4,.27,.46)),k=.02);b.add(ell((0,.82,-.16),(.13,.12,.18)),k=.03)
    b.add(tube([(-.3,.98,.5),(-.12,.98,.6),(0,.9,.6)],[.04,.05,.03]),tube([(.3,.98,.5),(.12,.98,.6),(0,.9,.6)],[.04,.05,.03]),k=.03)
    for s in(-1,1):
        b.add(tube([(s*.13,.72,.56),(s*.16,.62,.76),(s*.13,.44,.8)],[.105,.115,.07]),k=.02);b.add(tube([(s*.125,.46,.8),(s*.1,.32,.84),(s*.04,.2,.78)],[.045,.032,.004]),k=.01)
        b.add(tube([(s*.27,.72,.5),(s*.38,.78,.78),(s*.36,.58,1.0),(s*.3,.44,1.06)],[.055,.05,.045,.015]),k=.015)
        for i,(x,y,z,r) in enumerate([(.24,.93,.49,.05),(.13,1.03,.47,.036),(.3,.98,.36,.03)]):b.add(ell((s*x,y,z),(r,r,r)),k=.006)
    for i in range(7):b.add(tube([(0,1.38-i*.02-(.0 if i<4 else .07*(i-3)),-.32-i*.17),(0,1.5-i*.035-(.0 if i<4 else .1*(i-3)),-.42-i*.18)],[.05,.004]),k=.03)
    hairs(b,[(0,1.0,-.2),(0,1.02,-.7),(0,.95,-1.4)],[.4,.52,.2],90,3,.13,(0,.1,-.8))
    b.rough(lambda P:np.where(P[:,2]<-.12,.028*np.clip(np.sin(P[:,2]*19+3*noise(P,2,2)),-.2,1)*st(P[:,1],.7,1.1),0)+bris(P))
    def pb(c):
        chitin(c);z=c.P[:,2];ab=st(-z,.14,.24);mk=ab*st(c.N[:,1],.2,.6)*st(-np.abs(c.P[:,0])-.06*np.sin(z*19),-.2,-.12)*st(noise(c.P,6,3),.3,.5);c.to('#9a3d22',mk*.8,.5,.15);c.to('#1a1412',ab*st(-c.N[:,1],.1,.7)*.7)
        e=np.zeros(len(z))
        for s in(-1,1):
            for x,y,q,r in[(.24,.93,.49,.05),(.13,1.03,.47,.036),(.3,.98,.36,.03)]:e=np.maximum(e,(np.linalg.norm(c.P-A(s*x,y,q),axis=1)<r*1.12)*1.)
        c.to('#0a0505',e,.06,0);f=(c.P[:,1]<.47)&(z>.6)&(np.abs(c.P[:,0])<.2);c.to('#140a08',f*1.,.15,0)
    b.paint=pb
    g=Part('g',res=.008,tris=700);g.add(tube([(0,0,0),(.12,.17,0),(.32,.44,0),(.62,.62,0)],[.075,.055,.08,.048]),k=0);g.add(ell((.62,.62,0),(.062,.056,.056)),k=.01)
    for t in(.25,.45,.65,.85):g.add(tube([(.62*t,.7*t+.06,0),(.62*t-.03,.7*t+.2,.0)],[.02,.002]),k=.012)
    hairs(g,[(0,0,0),(.12,.17,0),(.32,.44,0),(.62,.62,0)],[.075,.055,.08,.048],34,1);g.rough(lambda P:bris(P)+.007*np.sin(P[:,0]*60));g.paint=lambda c:chitin(c,2)
    k=Part('k',res=.008,tris=800);k.add(tube([(0,0,0),(.36,-.34,0),(.5,-.84,0),(.62,-1.38,0)],[.048,.055,.035,.004]),k=0);k.add(ell((.43,-.5,0),(.048,.048,.045)),k=.02)
    for t in(.2,.32,.44,.56,.68):k.add(tube([(.36*min(1,t*2.6)+.05+t*.2,-.9*t-.02,0),(.36*min(1,t*2.6)+.16+t*.2,-.9*t+.03,0)],[.017,.002]),k=.01)
    hairs(k,[(0,0,0),(.36,-.34,0),(.5,-.84,0),(.62,-1.38,0)],[.048,.055,.035,.004],40,2,.08);k.rough(lambda P:bris(P)+.005*np.sin(P[:,1]*70));k.paint=lambda c:(chitin(c,4),c.to('#7a5a3c',st(np.sin(c.P[:,1]*14),.5,.8)*.45),c.to('#0d0908',st(-c.P[:,1],1.0,1.25)*.9,.3))
    return [b,g,k]
# ---------- the slime: a lump of living bog ----------
def slime():
    b=Part('body',res=.014,tris=4200)
    def lump(P):
        q=warp(P,1.4,.1,4);r=np.hypot(q[:,0],q[:,2]);a=np.arctan2(q[:,0],q[:,2]);y=q[:,1];R=np.interp(y,[-.05,.03,.12,.35,.7,1.05,1.3,1.42],[1.36,1.3,1.14,1.02,.93,.7,.4,.02])*(1+.05*np.sin(a*5+y*2)+.04*np.sin(a*9-y*5));d=np.maximum((r-R)*.62,y-1.42);return np.maximum(d,-y-.03)
    lump.b=(A(-1.5,-.1,-1.5),A(1.5,1.5,1.5));b.add(lump,k=0);g=np.random.default_rng(6)
    for i in range(34):                                                   # thick drips that run down
        a=i/34*2*PI+g.uniform(-.1,.1)
        if abs((a+PI)%(2*PI)-PI)<.42:continue
        y0=g.uniform(.6,1.25);r0=np.interp(y0,[.6,1.25],[.93,.45]);r1=np.interp(y0*.35,[.1,.45],[1.12,1.0]);b.add(tube([(math.sin(a)*r0,y0,math.cos(a)*r0),(math.sin(a)*(r0+r1)*.53,y0*.65,math.cos(a)*(r0+r1)*.53),(math.sin(a)*r1,y0*.3,math.cos(a)*r1)],[.02,.032,.055]),k=.045)
    mo=ell((0,.5,1.0),(.46,.2,.42),rot(-.1));tm=lambda P:mo(warp(P,5,.05))+.03*np.sin(P[:,0]*31);tm.b=mo.b;b.cut(tm,.04)
    for i,x in enumerate(np.linspace(-.36,.36,10)):b.add(tube([(x,.72-abs(x)*.25,.84-x*x*.6),(x*1.02,.5-(i%2)*.06,.86-x*x*.6),(x,.34,.92-x*x*.6)],[.035,.012+.006*(i%3),.03]),k=.04)          # strings across the mouth
    for s in(-1,1):b.cut(ell((s*.27,.95,.8),(.1,.075,.2),rot(0,0,s*.5)),.05)
    st1=[rock((-.5,.95,.35),(.17,.14,.16),3,8),rock((.62,.62,.52),(.14,.11,.13),5,7),rock((.1,1.33,-.1),(.2,.13,.18),7,8),rock((-.75,.35,-.3),(.2,.16,.2),8,8),rock((.7,.5,-.5),(.18,.15,.17),9,8)];br=[tube([(.3,.9,-.35),(.5,1.35,-.5),(.55,1.62,-.42),(.7,1.86,-.5)],[.06,.045,.035,.006]),tube([(.53,1.5,-.46),(.42,1.7,-.62),(.44,1.83,-.7)],[.03,.02,.004]),tube([(-.4,.9,-.3),(-.62,1.3,-.42),(-.6,1.55,-.55)],[.05,.035,.006])]
    for f in st1:b.add(f,k=.03)
    for f in br:b.add(f,k=.04)
    b.rough(lambda P:.035*(noise(P,4.5,2)-.5)+.02*st(cell(P,5),.36,.1)+.004*(noise(P,30,2)-.5))
    def pb(c):
        c.base('#6d6f5e','#22251b',2.2,5,2);c.M[:]=.6;c.R[:]=.2+.35*st(noise(c.P,3,3,2),.4,.7);c.to('#2a2618',st(noise(c.P,5,4,6),.5,.75)*.6);c.wear('#99a07f','#060704',.35,.9);c.to('#23261c',st(-c.P[:,1],-.35,.05)*.7);ds=np.min([f(c.P) for f in st1],0);k=st(-ds,-.05,-.01);c.to('#7b776d',k,.6,0);c.wear('#aaa595','#100e0c',.2,.2);db=np.min([f(c.P) for f in br],0);k=st(-db,-.045,-.01);c.to('#4a3b2a',k,.8,0)
        m=st(-np.linalg.norm((c.P-A(0,.5,.86))/A(.44,.2,.46),axis=1),-1.05,-.85);c.to('#0a0b07',m*.88)
        for s in(-1,1):c.to('#050604',st(-np.linalg.norm((c.P-A(s*.27,.95,.76))/A(.12,.09,.22),axis=1),-1.0,-.8))
        c.moss(('#2f3a1c','#4c5a28'),.72,3,thick=.9)
    b.paint=pb;return [b]
# ---------- the bat ----------
def inpoly(x,y,pts):
    d=np.full(len(x),9.,np.float32);ins=np.zeros(len(x),bool);n=len(pts)
    for i in range(n):
        ax,ay=pts[i];bx,by=pts[(i+1)%n];vx,vy=bx-ax,by-ay;t=np.clip(((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy+1e-9),0,1);d=np.minimum(d,np.hypot(x-ax-t*vx,y-ay-t*vy));c=((ay>y)!=(by>y))&(x<(bx-ax)*(y-ay)/(by-ay+1e-12)+ax);ins^=c
    return np.where(ins,-d,d)
fur=lambda P,a=.03:a*(noise(warp(P*np.array([1,.3,1],np.float32),5,.03),26,2)-.45)+a*.9*(noise(P*np.array([1,.4,1],np.float32),9,2)-.5)
def bat():
    b=Part('body',res=.008,tris=3400);b.add(ell((0,0,0),(.4,.46,.38)),ell((0,.2,.06),(.4,.26,.34)),ell((0,.46,.2),(.29,.26,.28)),k=.07);b.add(tube([(0,.44,.36),(0,.38,.5),(0,.35,.56)],[.17,.12,.075]),k=.05)
    b.add(tube([(-.08,.43,.55),(-.04,.47,.62),(0,.41,.6)],[.02,.03,.03]),tube([(.08,.43,.55),(.04,.47,.62),(0,.41,.6)],[.02,.03,.03]),k=.02)
    for s in(-1,1):
        b.add(tube([(s*.15,.62,.14),(s*.27,.9,.1),(s*.33,1.16,-.02)],[.14,.13,.008]),k=.03);b.cut(tube([(s*.17,.68,.27),(s*.27,.9,.2),(s*.32,1.08,.05)],[.085,.085,.01]),.02);b.cut(ell((s*.135,.5,.46),(.075,.05,.08),rot(0,0,s*.4)),.02);b.add(tube([(s*.25,.6,.34),(s*.13,.57,.45),(s*.03,.5,.48)],[.02,.036,.02]),k=.02)
        b.add(tube([(s*.13,-.36,.04),(s*.16,-.55,.08),(s*.15,-.62,.14)],[.07,.04,.03]),k=.04)
        for q in(-1,0,1):b.add(tube([(s*.15,-.61,.13),(s*.15+q*.05,-.68,.19),(s*.15+q*.06,-.75,.17)],[.022,.018,.003]),k=.01)
    b.cut(ell((0,.285,.54),(.1,.05,.13)),.015)
    for s in(-1,1):b.add(tube([(s*.05,.315,.575),(s*.045,.21,.59)],[.022,.002]),tube([(s*.035,.24,.56),(s*.032,.3,.575)],[.014,.002]),k=.006)
    body=lambda P:st(P[:,1],.62,.42)*st(-np.linalg.norm(P-A(0,.38,.52),axis=1),-.26,-.14)*-1+st(P[:,1],.75,.5)
    b.rough(lambda P:fur(P,.05)*np.clip(1-st(-np.linalg.norm(P-A(0,.38,.55),axis=1),-.27,-.16)-st(P[:,1],.6,.72)-st(-P[:,1],.45,.55),0.12,1))
    def pb(c):
        c.base('#8a8078','#332c2b',7,3);c.M[:]=.6;c.R[:]=.9;c.wear('#c4b6a4','#0a0807',.6,.85);k=st(-np.linalg.norm(c.P-A(0,.38,.55),axis=1),-.27,-.17);c.to('#5a4038',k*.85,.55,.1);e=st(c.P[:,1],.62,.72)*st(c.N[:,2],.1,.5);c.to('#6e463d',e*.8,.6,.05);c.to('#c0a184',st(-np.linalg.norm((c.P-A(0,-.02,.34))/A(.28,.3,.2),axis=1),-1.1,-.6)*.4,.9,.1)
        for s in(-1,1):c.to('#050303',st(-np.linalg.norm((c.P-A(s*.135,.5,.44))/A(.08,.055,.09),axis=1),-1.05,-.85))
        c.to('#080404',st(-np.linalg.norm((c.P-A(0,.285,.52))/A(.105,.055,.12),axis=1),-1.05,-.85)*.95);t=(np.abs(np.abs(c.P[:,0])-.045)<.03)&(c.P[:,1]<.31)&(c.P[:,1]>.2)&(c.P[:,2]>.545);c.to('#d9cba6',t*st(c.c,-.1,.4),.35,0);c.to('#15100e',st(-c.P[:,1],.6,.66),.4,0)
    b.paint=pb
    W=(.72,.38);T=[(.72,-.62),(1.3,-.5),(1.72,.06),(1.5,.5)];rt=(.0,.02);bk=(.05,-.42)
    w=Part('w',res=.0095,tris=1500);out=[rt,W]+[T[3]]
    def scal(a,b,ctr,k=.22):return [(lambda p:(p[0]+(ctr[0]-p[0])*k*math.sin(t*PI),p[1]+(ctr[1]-p[1])*k*math.sin(t*PI)))((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)) for t in np.linspace(0,1,7)[1:-1]]
    poly=[rt,W,T[3]]+scal(T[3],T[2],W)+[T[2]]+scal(T[2],T[1],W)+[T[1]]+scal(T[1],T[0],W)+[T[0]]+scal(T[0],bk,rt,.3)+[bk]
    zs=lambda x,y:-.10*st(np.hypot(x-.72,y-.38),.1,1.0)+.03*np.sin(x*7+y*3)-.02
    def web(P):
        x,y=P[:,0],P[:,1];d=inpoly(x,y+.03*(noise(P*np.array([1,1,0],np.float32),5,2)-.5),poly);return np.maximum(np.abs(P[:,2]-zs(x,y))-.0085,d)
    web.b=(A(-.05,-.7,-.2),A(1.8,.6,.1));w.add(web,k=0);z3=lambda p:(p[0],p[1],float(zs(np.array([p[0]]),np.array([p[1]]))[0]))
    w.add(tube([(-.05,.0,0),(.35,.27,.03),z3(W)],[.075,.05,.042]),k=.015)
    for t in T:m=((W[0]+t[0])/2,(W[1]+t[1])/2+.05);w.add(tube([z3(W),z3(m),z3(t)],[.03,.02,.005]),k=.012)
    w.add(tube([(.72,.38,0),(.75,.5,.03),(.73,.58,.09)],[.03,.02,.002]),k=.01);w.rough(lambda P:.0035*(noise(P,24,2)-.5)+.004*st(-np.abs(np.sin(np.arctan2(P[:,0]-.72,P[:,1]-.38)*16+noise(P,3,2)*4)),-.3,0))
    w.paint=lambda c:(c.base('#7a5a50','#3a2826',4,4),c.M.__setitem__(slice(None),.25),c.R.__setitem__(slice(None),.62),c.to('#a8705e',st(noise(c.P,5,3,4),.5,.75)*.5),c.to('#1a1110',st(-web(c.P)*0-inpoly(c.P[:,0],c.P[:,1],poly)*-1,-.12,.0)*.6),c.wear('#b59a84','#120b0a',.6,.5))
    w.cage=.5;return [b,w]
# ---------- the wisp: a drowned traveller's cloak with nobody in it ----------
def cloth(c,seed=0):
    c.base('#6a6d6b','#2c2f31',2.4,5,seed);c.M[:]=.35;c.R[:]=.95;w=np.sin(c.P[:,1]*320)*np.sin(np.arctan2(c.P[:,0],c.P[:,2])*160);c.to('#2a2c2e',st(w,.0,.9)*.18);c.wear('#8f928c','#060708',.55,.95);c.to('#3d3a2e',st(noise(c.P,2,3,4),.5,.75)*.5)
def wisp():
    k=Part('ck',res=.011,tris=4600)
    def sh(P,o,R):
        x,y,z=P[:,0],P[:,1],P[:,2]-.10*st(y:=P[:,1],1.55,2.1);a=np.arctan2(x,z);r=np.hypot(x,z*1.05);q=R(y);lo=st(-y,-1.6,-.9);f=a*7+1.6*np.sin(y*1.7+o)+2.2*noise(np.c_[np.sin(a),y*.5,np.cos(a)].astype(np.float32),1.4,2,o);q=q+lo*(.085*(1-2*np.abs(np.sin(f*.5+o)))+.035*np.sin(a*13+o+y*2));q=q+.045*(noise(P,2.6,2,o)-.5)-(1-lo)*.02*np.abs(np.sin(a*3+y*7+o));return (r-q)*.55
    main=lambda P:np.abs(sh(P,0,lambda y:np.interp(y,[.1,.35,.8,1.2,1.45,1.58,1.7,1.85,2.02,2.16,2.26,2.33],[.74,.66,.52,.44,.42,.36,.29,.275,.265,.21,.12,.01]))+.011)-.012
    main.b=(A(-.95,.0,-.95),A(.95,2.4,.95));k.add(main,k=0)
    def mant(P):a=np.arctan2(P[:,0],P[:,2]);d=np.abs(sh(P,3,lambda y:np.interp(y,[.7,1.1,1.42,1.56,1.68,1.8],[.60,.53,.475,.40,.30,.24]))+.01)-.012;lo=1.02+.16*np.sin(a*5+1)+.3*(noise(np.c_[np.sin(a)*3,np.cos(a)*3,a*0].astype(np.float32),2.5,2)-.5);return np.maximum(np.maximum(d,(lo-P[:,1])*.6),(P[:,1]-1.72)*.6)
    mant.b=(A(-.75,.7,-.75),A(.75,1.8,.75));k.add(mant,k=.012);k.cut(ell((0,1.86,.42),(.165,.235,.34),rot(.12)),.012)
    def rag(P):a=np.arctan2(P[:,0],P[:,2]);e=.25+.42*np.abs(np.sin(a*4.5+1))**1.5+.35*(noise(np.c_[np.sin(a)*3,np.cos(a)*3,a*0].astype(np.float32),3,2)-.5);return (P[:,1]-e)*.6
    rag.b=(A(-2,-2,-2),A(2,3,2));k.cut(rag,.0);g=np.random.default_rng(4)
    for i in range(9):a=g.uniform(-PI,PI);y=g.uniform(.55,1.0);k.cut(ell((math.sin(a)*.5,y,math.cos(a)*.5),(.05,.16,.05),rot(0,0,g.uniform(-.3,.3))) if abs(a)>.3 else ell((9,9,9),(.01,.01,.01)),.01)
    k.rough(lambda P:.016*(noise(P*np.array([1,.45,1],np.float32),9,2)-.5)+.003*(noise(P,40,1)-.5));k.paint=lambda c:(cloth(c),c.to('#030304',st(-np.linalg.norm((c.P-A(0,1.87,.12))/A(.24,.27,.3),axis=1),-1.15,-.95)),c.to('#1b2024',st(-c.P[:,1],-.8,-.35)*.6))
    k.cage=.35
    h=Part('h',res=.008,tris=1100);h.add(tube([(-.24,.2,-.2),(-.08,.08,-.06),(.04,-.08,.1)],[.17,.15,.13]),k=0);h.cut(tube([(0,-.0,.04),(.1,-.2,.24)],[.09,.14]),.01)
    h.add(ell((.045,-.1,.13),(.062,.07,.04),rot(-.7)),tube([(-.02,.04,-.02),(.04,-.08,.1)],[.04,.035]),k=.012)
    for q,l in[(-.06,.25),(-.02,.3),(.025,.29),(.065,.23)]:h.add(tube([(.03,-.05,.07),(.05+q*.9,-.16,.18),(.05+q*1.3,-.16-l*.45,.27),(.04+q*1.3,-.16-l,.25)],[.028,.021,.017,.004]),k=.008)
    h.add(tube([(.02,-.04,.06),(-.04,-.14,.2),(-.03,-.22,.26)],[.024,.018,.004]),k=.008);h.rough(lambda P:.012*(noise(P*np.array([1,.5,1],np.float32),10,2)-.5))
    def ph(c):cloth(c,2);k2=st(-c.P[:,1],.11,.15)*st(c.P[:,2],.1,.14);c.to('#b9b39c',k2,.7,.12);c.to('#3a352b',k2*st(-c.c,.0,.7)*.8)
    h.paint=ph
    l=Part('lt',res=.0065,tris=900);l.add(ell((0,.17,0),(.14,.05,.14)),ell((0,-.17,0),(.14,.035,.14)),k=.005);l.add(tube([(0,.2,0),(0,.26,0)],[.05,.02]),k=.01)
    for i in range(6):a=i/6*2*PI;l.add(tube([(math.cos(a)*.115,-.17,math.sin(a)*.115),(math.cos(a)*.13,0,math.sin(a)*.13),(math.cos(a)*.115,.17,math.sin(a)*.115)],[.011]*3),k=.004)
    l.add(tube([(math.cos(a)*.07,.3+math.sin(a)*.06,0) for a in np.linspace(0,2*PI,9)],[.01,.01]),ell((0,-.02,0),(.062,.1,.062)),k=.004);l.rough(lambda P:.003*(noise(P,30,2)-.5))
    def pl(c):c.base('#4d3f2e','#231c15',14);c.R[:]=.55;c.wear('#a58a5a','#0c0906',.8,.8);f=st(-np.linalg.norm((c.P-A(0,-.02,0))/A(.068,.107,.068),axis=1),-1.05,-.95);c.to('#ffc070',f);c.glow(f)
    l.paint=pl;return [k,h,l]
# ---------- the crab: a walking reef ----------
def crab():
    b=Part('body',res=.013,tris=3600)
    def sh(P):
        q=P-A(0,.8,0);u=np.where(q[:,1]>0,.52,.26);k=np.sqrt((q[:,0]/1.14)**2+(q[:,1]/u)**2+(q[:,2]/.84)**2);return (k-1)*np.where(q[:,1]>0,.45,.26)
    sh.b=(A(-1.3,.4,-1),A(1.3,1.6,1));b.add(sh,k=0)
    for i in range(13):a=-1.6+i*.267;b.add(tube([(math.sin(a)*1.04,.83,math.cos(a)*.74),(math.sin(a)*1.33,.9+.05*(i%2),math.cos(a)*.97)],[.085,.005]),k=.04)
    for x,y,z,r in[(.38,1.24,-.2,.13),(-.34,1.25,-.3,.15),(.05,1.32,.08,.12),(.66,1.1,.1,.12),(-.68,1.09,.05,.13),(-.02,1.3,-.45,.12)]:b.add(rock((x,y,z),(r,r*.8,r),int(x*100)+90,7),k=.05)
    for x,z,r in[(-.5,-.1,.09),(-.36,-.02,.07),(-.6,-.24,.065),(.5,-.42,.08),(.62,-.3,.06),(.2,.34,.06)]:
        y=.8+.52*math.sqrt(1-(x/1.14)**2-(z/.84)**2);b.add(tube([(x,y-.03,z),(x*1.03,y+r,z)],[r,r*.62]),k=.01);b.cut(tube([(x*1.03,y+r*.6,z),(x*1.03,y+r*2.2,z)],[r*.34,r*.5]),.006)
    for s in(-1,1):b.add(tube([(s*.24,.92,.66),(s*.3,1.08,.8),(s*.3,1.22,.82)],[.075,.055,.07]),k=.02);b.add(tube([(s*.42,1.12,.62),(s*.3,1.32,.78),(s*.2,1.27,.86)],[.03,.045,.015]),k=.02)
    b.cut(ell((0,.74,.86),(.26,.07,.2)),.02)
    for i,x in enumerate([-.2,-.12,-.04,.04,.12,.2]):b.add(tube([(x,.84,.77),(x*.9,.7,.83-(i%2)*.02),(x*.8,.6,.76)],[.035,.028,.008]),k=.01)
    shr=lambda P:.02*st(cell(P,5),.5,.12)+.02*(noise(P,4,3)-.5)+.005*(noise(P,40,2)-.5);b.rough(shr)
    def pc(c,se=0):c.base('#75695e','#2f2723',2.6,5,se);c.M[:]=.6;c.R[:]=.42+.3*st(noise(c.P,5,3),.4,.7);c.to('#1a1512',st(noise(c.P,30,2),.55,.8)*.5);c.wear('#a89a84','#0a0706',.55,.9);c.to('#94876f',st(-c.N[:,1],.35,.8)*.45,.6,.2)
    def pb(c):
        pc(c)
        for x,z,r in[(-.5,-.1,.09),(-.36,-.02,.07),(-.6,-.24,.065),(.5,-.42,.08),(.62,-.3,.06),(.2,.34,.06)]:y=.8+.52*math.sqrt(1-(x/1.14)**2-(z/.84)**2);k=st(-np.linalg.norm(c.P-A(x,y+r*.5,z),axis=1),-r*1.5,-r*1.1);c.to('#b7ae9c',k*.9,.95,0);c.to('#1a1613',k*st(-c.c,.1,.8))
        c.to('#0b0706',st(-np.linalg.norm((c.P-A(0,.72,.84))/A(.28,.1,.2),axis=1),-1.1,-.8)*st(-c.c,-.2,.4)*.9);c.moss(('#2b3a26','#56643a'),.7,3,thick=.85)
    b.paint=pb
    a=Part('c',res=.011,tris=1500);a.add(tube([(0,0,0),(.32,.12,.2),(.38,.06,.48)],[.13,.15,.12]),k=0);a.add(ell((.36,.08,.8),(.29,.27,.42)),k=.03);a.add(tube([(.44,.02,1.0),(.48,-.03,1.34),(.27,.02,1.62)],[.19,.13,.01]),k=.05)
    for z in(1.12,1.24,1.36):a.add(tube([(.4,.03,z),(.3,.05,z+.02)],[.05,.012]),k=.02)
    for p in[(.55,.28,.65),(.6,.2,.9),(.3,.34,.75),(.33,.33,.95)]:a.add(tube([p,(p[0]*1.12,p[1]+.09,p[2]+.02)],[.06,.004]),k=.03)
    a.rough(shr);a.paint=lambda c:(pc(c,3),c.to('#1c1412',st(c.P[:,2],1.25,1.5)*.85,.3))
    p=Part('p',res=.009,tris=600);p.add(tube([(0,-.04,-.05),(-.08,.1,.28),(.0,.02,.6)],[.12,.1,.008]),k=0)
    for z in(.14,.27,.4):p.add(tube([(-.05,.03,z),(-.03,-.06,z+.02)],[.045,.01]),k=.02)
    p.rough(shr);p.paint=lambda c:(pc(c,5),c.to('#1c1412',st(c.P[:,2],.25,.5)*.85,.3))
    g=Part('g',res=.009,tris=700);g.add(tube([(0,0,0),(.2,.18,0),(.44,.27,0)],[.09,.1,.07]),k=0);g.add(tube([(.42,.27,0),(.62,.12,0),(.76,-.12,0)],[.08,.085,.05]),k=.015);g.add(tube([(.75,-.1,0),(.86,-.36,0),(.9,-.68,0)],[.062,.05,.004]),k=.012)
    for t in[(.2,.27),(.38,.34),(.6,.22)]:g.add(tube([(t[0],t[1]-.03,0),(t[0]+.02,t[1]+.08,0)],[.035,.003]),k=.02)
    g.rough(shr);g.paint=lambda c:(pc(c,7),c.to('#1c1412',st(-c.P[:,1],.35,.6)*.85,.3));return [b,a,p,g]
# ---------- the forest boss: an ancient tree that holds the crystal between its ribs ----------
def strands(n,line,rad,out,seed,r=(.07,.05,.06,.04),tw=1.1,span=(0,1),k=7):
    """roots wound round a limb"""
    g=np.random.default_rng(seed);C=spline(line,24);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];o=[]
    for i in range(n):
        a0=i/n*2*PI+g.uniform(-.2,.2);w=tw*g.uniform(.5,1.2)*(1 if i%3 else -1);p=[];q0,q1=span[0]+g.uniform(0,.12),span[1]-g.uniform(0,.14)
        for t in np.linspace(q0,q1,k):
            j=min(23,int(t*23.99));u=T[j];x=np.cross(u,(0,.1,1));x/=np.linalg.norm(x);y=np.cross(u,x);R=np.interp(t,np.linspace(0,1,len(rad)),rad)*out*g.uniform(.94,1.05);a=a0+w*t*2;p.append(C[j]+R*(math.cos(a)*x+math.sin(a)*y))
        q=g.uniform(.75,1.25);o.append(tube(p,[v*q for v in r]))
    return o
def drape(g,at,n,spread,L,r=.016):
    """moss that hangs"""
    o=[]
    for i in range(n):
        x,y,z=at[0]+g.uniform(-1,1)*spread[0],at[1]+g.uniform(-.3,.3)*spread[1],at[2]+g.uniform(-1,1)*spread[2];l=L*g.uniform(.45,1.1);w=g.uniform(-.03,.03);o.append(tube([(x,y+.03,z),(x+w,y-l*.35,z+w*.5),(x-w,y-l*.7,z),(x+w*.6,y-l,z+w)],[r*1.5,r*1.2,r*.8,r*.15]))
    return o
def far(fs,P):
    d=np.full(len(P),9.,np.float32)
    for f in fs:
        lo,hi=np.asarray(f.b[0])-.05,np.asarray(f.b[1])+.05;m=((P>lo)&(P<hi)).all(1)
        if m.any():d[m]=np.minimum(d[m],f(P[m]))
    return d
def oldwood(moss=(),heart=None,reach=.8,seed=0,holes=(),cut=.62):
    def paint(c):
        P=c.P;c.base('#241b14','#4a392b',4,4,seed);c.to('#6b5a4a',st(noise(P*np.array([1,.25,1],np.float32),7,3,seed+2),.55,.8)*.45);c.wear('#8d7a64','#0b0705',.7,.95);c.R[:]=.86
        c.moss(('#2b3519','#4c5626'),cut,5,seed+3,.85)
        c.to('#8b9070',st(noise(P,16,3,seed+9),.66,.74)*st(noise(P,2.2,2,seed+4),.45,.65)*.7,.95)                      # pale lichen
        for h in holes:c.to('#050303',st(-(h(P)),-.05,.03),1.)
        if len(moss):c.to(mix(hx('#39431f'),hx('#6a7238'),noise(P,30,2)),st(-far(moss,P),-.016,-.002),.98,1.)
        if heart is not None:
            d=np.linalg.norm((P-A(*heart))*A(1,.8,1),axis=1);e=edge(warp(P*A(1,.45,1),5,.05,seed),2.1,seed);c.glow(st(.055-e,0,.045)*st(reach-d,0,reach*.6)*st(noise(P,3,2,seed+5),.35,.55))
    return paint
def treant():
    g=np.random.default_rng(12)
    # ---- a leg: one thick root that opens into five
    l=Part('leg',res=.013,tris=1900);l.add(tube([(-.06,.86,-.02),(.02,.60,.0),(.06,.34,.02),(.08,.12,.03)],[.25,.24,.20,.16]),k=0)
    for i in range(6):
        a=-.35+i*.66;R=.92+g.uniform(-.15,.4);l.add(tube([(math.sin(a)*.05,.74,math.cos(a)*.05),(math.sin(a)*R*.36,.44,math.cos(a)*R*.36),(math.sin(a+.1)*R*.72,.14,math.cos(a+.1)*R*.72),(math.sin(a+.28)*R*1.05,.02,math.cos(a+.28)*R*1.05),(math.sin(a+.4)*R*1.4,-.08,math.cos(a+.4)*R*1.4)],[.17,.145,.10,.06,.015]),k=.07)
        b=a+.35;l.add(tube([(math.sin(a+.1)*R*.7,.15,math.cos(a+.1)*R*.7),(math.sin(b)*R*1.0,.05,math.cos(b)*R*1.0),(math.sin(b+.25)*R*1.2,-.05,math.cos(b+.25)*R*1.2)],[.06,.035,.008]),k=.03)
    for f in strands(6,[(-.05,.84,0),(.03,.55,0),(.07,.2,.02)],[.25,.23,.18],1.,3,(.05,.055,.045,.02),.8):l.add(f,k=.03)
    l.rough(lambda P:bark(P,.045));l.paint=oldwood(seed=1,cut=.5)
    # ---- the trunk
    u=Part('trunk',res=.0125,tris=5200);L=[(0,-.16,-.05),(.05,.30,-.12),(-.04,.78,-.15),(.02,1.28,-.09),(0,1.70,0)];Rd=[.40,.33,.40,.46,.20];u.add(tube(L,Rd),k=0)
    for f in strands(15,L,Rd,1.0,5,(.085,.06,.075,.06,.07,.035),.75,k=9):u.add(f,k=.035)
    u.add(tube([(-.56,1.36,-.08),(-.26,1.50,-.06),(0,1.53,-.03),(.26,1.50,-.06),(.56,1.36,-.08)],[.19,.23,.25,.23,.19]),k=.08)
    hole=ell((0,.78,.27),(.25,.44,.30));u.cut(hole,.05)
    for s in(-1,1):                                                          # ribs of root round the hollow
        for i in range(5):
            y=.42+i*.185;u.add(tube([(s*.38,y+.06,-.02),(s*(.43-.01*i),y+.09,.19),(s*.30,y+.05,.38),(s*(.10+.03*(i%2)),y-.02+.03*(i%3),.43)],[.075,.062,.045,.010]),k=.025)
        u.add(tube([(s*.30,1.30,.24),(s*.20,1.12,.40),(s*.24,.86,.44),(s*.17,.60,.43),(s*.22,.30,.30)],[.05,.035,.028,.03,.05]),k=.02)
    for x,y,z,X,Y,Z,r in[(-.44,1.44,-.14,-.62,1.98,-.34,.075),(-.18,1.55,-.16,-.22,2.05,-.42,.06),(.24,1.54,-.16,.34,1.88,-.44,.085),(.47,1.42,-.12,.70,1.86,-.26,.065),(.05,1.05,-.42,.12,1.25,-.80,.06),(-.2,.6,-.42,-.38,.78,-.70,.05)]:     # snapped branches on the back
        m=((x+X)/2+.03,(y+Y)/2,(z+Z)/2+.02);u.add(tube([(x,y,z),m,(X,Y,Z)],[r*1.35,r,r*.55]),k=.05);u.add(tube([m,(m[0]+(X-x)*.6+.08,m[1]+.18,m[2]-.05)],[r*.55,r*.12]),k=.02)
    for a,y,r in[(2.3,.55,.20),(2.55,.78,.15),(-2.2,1.0,.18),(-2.45,.72,.12)]:u.add(ell((math.sin(a)*.44,y,math.cos(a)*.44-.12),(r,.035,r)),k=.015)
    ms=drape(g,(-.50,1.34,-.05),9,(.17,.05,.17),.55)+drape(g,(.50,1.34,-.05),9,(.17,.05,.17),.55)+drape(g,(0,1.36,.20),6,(.28,.05,.05),.26,.012)
    u.add(*ms,k=.012);u.rough(lambda P:bark(P,.045)*st(far(ms,P),-.01,.02));u.paint=oldwood(ms,(0,.78,.1),.95,2,(hole,))
    # ---- the head: a cracked mask of bark
    h=Part('mask',res=.0085,tris=4600);h.add(ell((0,.26,-.02),(.27,.46,.23)),k=0);h.add(tube([(0,-.1,-.08),(0,.1,-.05)],[.17,.2]),k=.06)
    g2=np.random.default_rng(7)
    for i in range(13):                                                      # long plates that run up over the brow into the crown
        a=-1.5+i*.25;x=math.sin(a);z=math.cos(a);t=.62+.3*abs(math.sin(i*2.1));h.add(tube([(x*.20,-.04+.05*abs(x),z*.19),(x*.285,.2,z*.235),(x*.27,.46,z*.20),(x*.23,t+.05,z*.10-.03),(x*.27,t+.24*g2.uniform(.5,1.2),-.08)],[.030,.048,.052,.036,.006]),k=.020)
    for s in(-1,1):
        h.add(tube([(s*.30,.50,.08),(s*.19,.415,.235),(s*.05,.30,.27)],[.05,.075,.035]),k=.025)                                       # brows
        h.add(tube([(s*.27,.16,.10),(s*.19,.08,.215),(s*.10,-.02,.225)],[.045,.062,.03]),k=.03)                                         # cheekbones
        h.add(tube([(s*.23,.05,.10),(s*.25,-.16,.12),(s*.19,-.42,.10)],[.05,.035,.006]),k=.03)
    h.add(tube([(0,.36,.23),(.012,.19,.305),(0,.05,.255)],[.04,.055,.035]),k=.03)
    eh=[ell((s*.135,.235,.255),(.085,.052,.12),rot(0,s*.25,s*.38)) for s in(-1,1)]
    for e in eh:h.cut(e,.018)
    mo=ell((0,-.075,.20),(.13,.055,.17));h.cut(mo,.018)
    for i,x in enumerate([-.10,-.055,-.01,.04,.085]):h.add(tube([(x,-.005,.20),(x*.95,-.085-(i%2)*.025,.215)],[.022,.003]),k=.008)
    for s in(-1,1):                                                          # a broken crown of dead branches, not the same on both sides
        q=1. if s>0 else .82;h.add(tube([(s*.13,.55,-.05),(s*.30,.82*q+.05,-.14),(s*.38,1.10*q,-.16),(s*.62,1.38*q,-.20)],[.085,.062,.045,.008]),k=.05)
        for p,r in[([(s*.33,.86*q,-.15),(s*.56,.98*q,-.08),(s*.80,1.22*q,-.12)],.036),([(s*.38,1.08*q,-.16),(s*.28,1.30*q,-.24),(s*.33,1.56*q,-.26)],.032),([(s*.52,.97*q,-.09),(s*.66,.95*q,.02),(s*.84,1.02*q,.05)],.022),([(s*.48,1.22*q,-.18),(s*.60,1.24*q,-.32),(s*.70,1.40*q,-.40)],.02),([(s*.24,.72,-.12),(s*.28,.90,-.34),(s*.42,1.10,-.46)],.035)]:h.add(tube(p,[r*1.3,r*.8,r*.12]),k=.02)
    h.add(tube([(0,.62,-.10),(.04,.95,-.22),(-.05,1.25,-.24),(.02,1.48,-.32)],[.075,.05,.03,.006]),k=.05)
    hm=drape(g2,(.40,1.02,-.15),5,(.16,.05,.03),.34,.011)+drape(g2,(-.36,.84,-.15),5,(.14,.05,.03),.30,.011);h.add(*hm,k=.01)
    h.rough(lambda P:bark(P,.028)*st(far(hm,P),-.01,.02));h.paint=oldwood(hm,(0,.24,.2),.36,4,(*eh,mo),.7)
    # ---- the jaw with a beard of roots
    j=Part('chin',res=.0085,tris=1500);j.add(ell((0,-.10,.07),(.145,.085,.14)),k=0);j.cut(ell((0,-.02,.10),(.105,.05,.12)),.015)
    for i,x in enumerate([-.08,-.03,.02,.07]):j.add(tube([(x,-.05,.185),(x*.95,.02+(i%2)*.02,.18)],[.018,.003]),k=.008)
    for i in range(12):x=-.13+i*.024;l_=.34+.30*g2.uniform(.3,1)*(1-abs(x)*3);j.add(tube([(x,-.12,.15-abs(x)*.5),(x*1.15,-.12-l_*.4,.17-abs(x)*.4),(x*1.0+g2.uniform(-.03,.03),-.12-l_*.75,.12),(x*1.2,-.12-l_,.10)],[.034,.028,.018,.003]),k=.018)
    j.rough(lambda P:bark(P,.02));j.paint=oldwood(seed=5,cut=.8)
    # ---- arms
    a=Part('arm',res=.011,tris=1700);AL=[(-.05,.03,0),(.13,-.02,.02),(.26,-.22,.04),(.34,-.62,.05)];a.add(tube(AL,[.17,.17,.125,.10]),k=0)
    for f in strands(8,AL,[.17,.165,.12,.10],1.,8,(.045,.05,.04,.03),1.2):a.add(f,k=.025)
    a.add(tube([(.08,.10,-.03),(.16,.34,-.10),(.13,.52,-.16)],[.07,.045,.02]),tube([(.20,.02,.0),(.38,.22,-.05),(.46,.42,-.02)],[.055,.03,.005]),k=.04)
    am=drape(g,(.16,-.06,.04),11,(.18,.07,.10),.50);a.add(*am,k=.012);a.rough(lambda P:bark(P,.035)*st(far(am,P),-.01,.02));a.paint=oldwood(am,(-.3,-.4,.1),.75,6)
    f=Part('hand',res=.010,tris=2300);FL=[(0,.04,0),(.05,-.30,.06),(.02,-.68,.13)];f.add(tube(FL,[.095,.115,.125]),k=0)
    for q in strands(9,FL,[.095,.11,.12],1.,9,(.035,.05,.045,.035),1.4):f.add(q,k=.022)
    for i in range(4):x=(i-1.5)*.075;e=(i-1.5)*.05;f.add(tube([(.02+x,-.66,.14),(.02+x*1.5,-.86,.22),(.02+x*1.8+e,-1.05,.21),(.02+x*1.7+e,-1.25,.12)],[.056,.046,.036,.005]),ell((.02+x*1.5,-.86,.22),(.05,.045,.05)),k=.022)
    f.add(tube([(-.06,-.60,.18),(-.16,-.78,.30),(-.14,-.98,.32)],[.05,.04,.005]),k=.03)
    f.rough(lambda P:bark(P,.026));f.paint=oldwood((),(0,0,0),.7,7)
    return[l,u,h,j,a,f]
# ---------- the boss of the lighthouse land: what the sea made of a lost ship ----------
def hull(c,r,h,ya,yb,gap,seed,th=.02,lap=.028,back=9.):
    """planks nailed over each other round a body, broken off at the front; gap = how far open each row is"""
    c,r=A(*c),A(*r);n=int((yb-ya)/h)+3;g=np.random.default_rng(seed);G=np.interp(np.arange(n),np.linspace(0,n-1,len(gap)),gap)[:,None]+g.uniform(-.16,.2,(n,2));out=g.uniform(-.012,.02,n).astype(np.float32);G=G.astype(np.float32)
    def f(P):
        q=P-c;k=np.linalg.norm(q/r,axis=1);e=k*(k-1)/(np.linalg.norm(q/(r*r),axis=1)+1e-9);a=np.arctan2(q[:,0],q[:,2]);v=(q[:,1]-ya+.10*np.cos(a)*r[2])/h;i=np.clip(np.floor(v).astype(int),0,n-1);u=v-np.floor(v)
        d=np.abs(e-out[i]+lap*(u-.5))-th;d=np.maximum(d,(np.abs(u-.5)-.465)*h);w=G[i,(a>0).astype(int)];d=np.maximum(d,(w-np.abs(a))*np.hypot(q[:,0],q[:,2])*.8);d=np.maximum(d,(np.abs(a)-back)*.4)
        return np.maximum(d*.8,np.maximum(ya-q[:,1],q[:,1]-yb))
    f.b=(c-r*1.1-.05,c+r*1.1+.05);return f
def beam(a,b,w,t,rl=0.):
    """a squared timber from a to b"""
    a,b=A(*a),A(*b);v=b-a;L=np.linalg.norm(v);v/=L;x=np.cross(v,A(.01,.02,1.));x/=np.linalg.norm(x);z=np.cross(x,v);x,z=x*math.cos(rl)+z*math.sin(rl),z*math.cos(rl)-x*math.sin(rl);return box((a+b)/2,(w,L/2,t),min(w,t)*.3,np.stack([x,v,z],1).astype(np.float32))
def loop(c,rx,rz,r,tl=(0,0),n=14,turn=1.,rise=0.):
    p=[];m=int(n*turn)+1
    for i in range(m):t=i/n*2*PI;x,z=math.cos(t)*rx,math.sin(t)*rz;p.append((c[0]+x,c[1]+x*tl[0]+z*tl[1]+rise*i/n,c[2]+z))
    return tube(p,[r,r],n=m*2)
def shells(at,seed,r=(.018,.04)):
    """a colony of barnacles: at = places with outward directions"""
    g=np.random.default_rng(seed);o=[];h=[]
    for p,d in at:
        p,d=np.array(p,float),np.array(d,float);d/=np.linalg.norm(d);q=g.uniform(*r);o.append(tube([p-d*.01,p+d*q*1.1],[q,q*.55]));h.append(tube([p+d*q*.5,p+d*q*1.8],[q*.28,q*.34]))
    return o,h
grain=lambda P,a=.018,ax=1:a*(np.abs(noise(warp(P*np.array([1,.10,1] if ax==1 else [.10,1,1],np.float32),9,.03),7,2)-.5)*-2.+.4)+.005*(noise(P,46,2)-.5)
def driftwood(iron=(),rope=(),weed=(),shell=(),hollow=None,seed=0,wet=.4,slime=.62):
    def paint(c):
        P=c.P;c.base('#1d1814','#4a3f35',3.2,4,seed);g=noise(P*A(1,.12,1),12,3,seed+2);c.to('#7d6f5d',st(g,.52,.78)*.55);c.to('#120d0a',st(-g,-.44,-.26)*.7);c.wear('#9c8d76','#060403',.7,.95);c.R[:]=.62+.3*st(noise(P,4,3,seed),.35,.65)
        c.to('#0f0d0b',st(-noise(P,2.1,3,seed+4),-.45,-.3)*wet,.38);c.to('#c9c4b4',st(noise(P*A(1,.3,1),6,4,seed+7),.62,.78)*st(noise(P,1.6,2,seed+8),.45,.62)*.55,.95)      # wet and dark, or white with salt
        c.moss(('#1a231d','#394334'),slime,4.5,seed+3,.85)
        if len(iron):
            k=st(-far(iron,P),-.012,.002);r=noise(P,9,4,seed+5);c.to(mix(hx('#171617'),hx('#4d2a19'),st(r,.40,.66)),k,None,0);c.R[:]=c.R*(1-k)+k*(.42+.45*st(r,.4,.6));c.to('#80472a',k*st(r,.64,.76)*.7);c.to('#6f6b68',k*st(c.c,.5,1.2)*.7,.35)
        if len(rope):
            k=st(-far(rope,P),-.012,.002);t=np.sin((P[:,0]+P[:,2])*95+P[:,1]*150);c.to(mix(hx('#231c14'),hx('#6b5b43'),st(t,-.6,.7)),k,.95,0);c.to('#17110b',k*st(-c.w,.2,1.)*.8)
        if len(weed):c.to(mix(hx('#10170f'),hx('#39422a'),noise(P,22,2)),st(-far(weed,P),-.014,-.001),.35,1.)
        if len(shell):k=st(-far(shell[0],P),-.008,.002);c.to(mix(hx('#8f8878'),hx('#d8d2c0'),noise(P,40,2)),k,.9,0);c.to('#0d0b0a',st(-far(shell[1],P),-.012,.0)*k)
        if hollow is not None:c.to('#040404',st(-np.linalg.norm((P-A(*hollow[0]))/A(*hollow[1]),axis=1),-1.05,-.6)*.75)
    return paint
def helm():
    g=np.random.default_rng(21)
    # ---- a leg: ship timbers lashed together, a block of keel for a foot
    l=Part('h_leg',res=.0125,tris=2300);B=[((-.12,1.14,.05),(-.05,.10,.10),.080,.085,.25),((.12,1.18,.03),(.10,.08,.03),.090,.070,-.2),((0,1.12,-.12),(.02,.12,-.12),.085,.08,.12),((.03,.98,.15),(.06,.46,.19),.075,.045,.05),((-.10,.62,.17),(-.02,.06,.20),.045,.05,.3),((.21,.86,-.04),(.20,.34,-.10),.035,.06,.1)]
    for a,b,w,t,r in B:l.add(beam(a,b,w,t,r),k=.012)
    l.add(box((.03,.06,.03),(.15,.07,.22),.03,rot(.05,.15,.04)),k=.012);l.add(beam((-.09,.08,.10),(-.17,.05,.52),.055,.045,.2),beam((.02,.09,.12),(.02,.05,.60),.060,.045,-.1),beam((.13,.08,.08),(.24,.05,.47),.055,.045,.3),beam((.02,.08,-.10),(.04,.05,-.36),.07,.045),k=.012)
    rp=[loop((.03,.30+i*.044,.03),.165,.215,.026,(.20,-.10)) for i in range(3)]+[loop((.01,.84+i*.045,.01),.225,.215,.027,(-.16,.12)) for i in range(4)]+[tube([(.17,.34,.12),(.23,.2,.16),(.21,.06,.2)],[.025,.02,.008])]
    ir=[loop((.03,.58,.03),.215,.225,.026,(.08,.10))];l.add(*rp,k=.006);l.add(*ir,k=.004);sh=shells([((g.uniform(-.12,.16),.13,g.uniform(-.12,.22)),(g.uniform(-.3,.3),1,g.uniform(-.2,.3))) for _ in range(12)],3);l.add(*sh[0],k=.006)
    for q in sh[1]:l.cut(q,.004)
    l.rough(lambda P:grain(P)*st(far(rp+ir,P),-.004,.01));l.paint=driftwood(ir,rp,(),sh,None,1,.6)
    # ---- the trunk: a mast for a spine, bent ribs, and what is left of the planks
    u=Part('h_trunk',res=.0128,tris=6800);u.add(tube([(0,-.12,-.16),(0,.5,-.24),(0,1.1,-.24),(0,1.62,-.10)],[.17,.15,.16,.17]),k=0);u.add(ell((0,-.02,0),(.44,.17,.30)),k=.06);u.add(ell((0,1.38,-.14),(.46,.20,.24)),k=.08)
    H1=hull((0,.78,-.06),(.60,.98,.46),.135,-.80,.72,[.95,1.05,1.15,1.0,.62],4);u.add(H1,k=.006)
    for i in range(6):
        y=.14+i*.225;w=.60*math.sqrt(max(.05,1-((y-.78)/.98)**2))
        for s in(-1,1):
            e=.13+.05*((i*7+s)%3) if i<5 else .30;u.add(tube([(s*.06,y+.10,-.36),(s*w*.72,y+.10,-.30),(s*w*.98,y+.05,-.02),(s*w*.80,y,.28),(s*(e+.06),y-.03,.42),(s*e,y-.06,.44)],[.06,.058,.054,.05,.042,.018],n=26),k=.012)
    yoke=beam((-1.02,1.40,-.20),(1.00,1.52,-.16),.085,.095);u.add(yoke,k=.015);u.add(beam((-.70,1.60,-.12),(.66,1.38,-.02),.05,.06,.3),k=.01)
    H2=hull((.76,1.40,-.08),(.36,.34,.40),.105,-.06,.34,[.0,.0],7,.02,.03);H3=hull((-.76,1.40,-.08),(.40,.40,.42),.115,-.10,.40,[.0,.0],8,.022,.03);u.add(H2,H3,k=.006)
    for a,b,w,t in[((.72,1.60,-.06),(1.16,2.02,-.20),.055,.03),((.60,1.66,-.14),(.84,2.20,-.32),.06,.03),((-.76,1.70,-.10),(-1.22,1.96,-.06),.06,.03),((-.66,1.72,-.18),(-.98,2.30,-.36),.065,.032),((-.90,1.62,.06),(-1.20,1.70,.22),.05,.03),((.24,.30,-.40),(.40,.06,-.78),.05,.03),((-.28,.80,-.42),(-.50,.98,-.80),.055,.03)]:u.add(beam(a,b,w,t,.4),k=.01)      # planks that stick out where it broke
    mast=[tube([(.16,.9,-.32),(.30,1.6,-.44),(.46,2.32,-.60)],[.085,.08,.07]),beam((.05,2.02,-.60),(.86,2.18,-.50),.035,.035)];u.add(*mast,k=.02);u.cut(ell((.50,2.42,-.62),(.10,.10,.10)),.01)
    rp=[loop((0,.02+i*.055,-.03),.46-.004*i*i,.36,.032,(.10,.03)) for i in range(4)]+[loop((s*.60,1.47+s*.02,-.18),.05,.16,.027,(9*0+.1*i,0)) for s in(-1,1) for i in(0,)]+[tube([(-.62,1.62,.08),(-.30,1.22,.40),(.10,.72,.50),(.42,.22,.36)],[.03,.03,.03,.03],n=22),tube([(-.70,1.56,.10),(-.38,1.14,.41),(.02,.64,.50),(.36,.14,.38)],[.028]*2,n=22)]
    ir=[loop((0,1.16,-.05),.60,.40,.03,(0,.02)),loop((.36,1.62,-.44),.12,.12,.03),loop((.42,2.02,-.53),.11,.11,.026)]+[beam((-.17,.52,.30),(-.17,1.08,.32),.018,.018),beam((.17,.52,.30),(.17,1.08,.32),.018,.018),loop((0,1.10,.22),.20,.16,.026),loop((0,.50,.21),.20,.16,.026),tube([(0,1.12,.22),(0,1.30,.12)],[.03,.03])]
    u.add(*rp,k=.006);u.add(*ir,k=.004)
    wd=drape(g,(-.80,1.40,.12),8,(.20,.04,.18),.62,.017)+drape(g,(.78,1.36,.10),7,(.18,.04,.16),.50,.016)+drape(g,(0,1.30,.30),5,(.32,.05,.05),.30,.012)+drape(g,(0,-.02,.24),9,(.36,.03,.08),.50,.018)+drape(g,(.45,2.14,-.55),5,(.30,.02,.02),.55,.012);u.add(*wd,k=.010)
    at=[]
    for _ in range(34):
        a=g.uniform(-2.8,2.8);y=g.uniform(-.55,.55);s=1 if a>0 else -1;q=math.sqrt(1-(y/.98)**2)
        if abs(a)>1.25:at.append(((math.sin(a)*.615*q,.78+y,-.06+math.cos(a)*.47*q),(math.sin(a),y*.4,math.cos(a))))
    for _ in range(22):s=-1 if g.random()<.6 else 1;a=g.uniform(0,2*PI);e=g.uniform(.25,1.2);R=.39 if s<0 else .355;at.append(((s*.76+math.cos(a)*math.cos(e)*R,1.40+math.sin(e)*R*.97,-.08+math.sin(a)*math.cos(e)*R),(math.cos(a)*math.cos(e),math.sin(e),math.sin(a)*math.cos(e))))
    sh=shells(at,5,(.017,.042));u.add(*sh[0],k=.006)
    for q in sh[1]:u.cut(q,.004)
    u.rough(lambda P:grain(P,.016,0)*st(far(rp+ir+wd,P),-.004,.012));u.paint=driftwood(ir,rp,wd,sh,((0,.80,.02),(.44,.52,.40)),2,.45)
    # ---- the wheel that stands behind the head
    w=Part('h_wheel',res=.0092,tris=2300);R=.80;arc=[tube([(math.sin(t)*R,math.cos(t)*R,0) for t in np.linspace(a,b,18)],[.052,.052],n=36) for a,b in[(-2.35,1.10),(1.42,3.30)]];w.add(*arc,k=0);w.add(ell((0,0,0),(.17,.17,.09)),k=.02)
    for i in range(8):
        t=i*PI/4+.06;L=[1.12,1.10,.62,1.13,1.10,1.12,.40,1.11][i];d=np.array([math.sin(t),math.cos(t),0]);w.add(tube([d*.10,d*.30,d*.46,d*.64,d*min(L,.80)],[.034,.030,.046,.030,.036],n=16),k=.008)
        if L>1:w.add(tube([d*.84,d*.92,d*1.02,d*L],[.024,.040,.046,.026],n=12),k=.006)
    ir=[tube([(math.sin(t)*R,math.cos(t)*R,.045) for t in np.linspace(a,b,18)],[.020,.020],n=36) for a,b in[(-2.30,1.05),(1.46,3.25)]]+[loop((0,0,0),.001,.001,.001)][:0]+[ell((0,0,.07),(.10,.10,.05))];w.add(*ir,k=.004)
    wd=drape(g,(-.46,-.62,.0),6,(.22,.05,.03),.40,.013)+drape(g,(.30,.70,.0),5,(.24,.04,.03),.26,.011);w.add(*wd,k=.008);at=[((math.sin(t)*R*g.uniform(.95,1.06),math.cos(t)*R*g.uniform(.95,1.06),.045),(0,0,1)) for t in g.uniform(-2.2,.2,15)];sh=shells(at,9,(.013,.028));w.add(*sh[0],k=.005)
    for q in sh[1]:w.cut(q,.003)
    w.rough(lambda P:grain(P,.010));w.paint=driftwood(ir,(),wd,sh,None,3,.35)
    # ---- the head: a carved figurehead, split by the sea, under a hood of old sail
    h=Part('h_mask',res=.0078,tris=5000);h.add(ell((0,.22,-.02),(.225,.36,.22)),k=0);h.add(tube([(0,-.14,-.10),(0,.06,-.06)],[.15,.17]),k=.05);h.add(ell((0,.40,.06),(.20,.15,.17)),k=.05)
    for s in(-1,1):
        h.add(tube([(s*.215,.345,.09),(s*.13,.335,.195),(s*.03,.275,.225)],[.030,.050,.034]),k=.022);h.add(ell((s*.125,.13,.125),(.075,.055,.075),rot(0,s*.4,-s*.35)),k=.03);h.add(tube([(s*.05,.10,.215),(s*.10,.02,.19),(s*.105,-.06,.15)],[.018,.022,.014]),k=.018)
        h.add(tube([(s*.02,.02,.215),(s*.09,.0,.205),(s*.16,-.07,.15),(s*.18,-.24,.12)],[.030,.042,.034,.008]),k=.014)           # moustache of carved locks
    h.add(tube([(0,.31,.205),(.004,.20,.275),(0,.105,.275)],[.032,.036,.042]),k=.02);h.add(ell((.030,.10,.25),(.026,.02,.024)),ell((-.030,.10,.25),(.026,.02,.024)),k=.012)
    eh=[ell((s*.092,.225,.225),(.056,.032,.085),rot(0,s*.22,s*.20)) for s in(-1,1)]
    for e in eh:h.cut(e,.012)
    mo=ell((0,-.045,.19),(.092,.040,.13));h.cut(mo,.012);ck=[tube([(.05,.62,.12),(.075,.45,.21),(.05,.36,.235),(.10,.20,.20),(.09,.08,.21)],[.012,.010,.008,.010,.004],n=20),tube([(-.18,.30,.12),(-.13,.12,.19),(-.16,.0,.16)],[.007,.008,.003],n=12)]
    for e in ck:h.cut(e,.006)
    def hood(P):
        q=P-A(0,.25,-.06);a=np.arctan2(q[:,0],q[:,2]);b=np.clip(-q[:,1],0,1);r=np.array([.285,.44,.30],np.float32)*1.;k=np.linalg.norm(q/r,axis=1);e=k*(k-1)/(np.linalg.norm(q/(r*r),axis=1)+1e-9);e=np.where(q[:,1]<0,np.hypot(q[:,0]/1.,q[:,2]/1.05)-.285-b*.42,e);f=.020*np.sin(a*9+q[:,1]*6)*st(b,-.05,.25)+.030*(noise(P,4,2,3)-.5)
        d=np.abs(e+f)-.011;op=(np.abs(q[:,0])/(.225+.03*np.sin(q[:,1]*14)))**2+((q[:,1]+.12)/.47)**2;d=np.maximum(d,np.where(q[:,2]>-.02,(1-np.sqrt(op))*.2,-1));lo=-.42+.12*np.sin(a*4+1)+.16*(noise(np.c_[np.sin(a)*3,np.cos(a)*3,a*0].astype(np.float32),3,2)-.5);return np.maximum(d*.7,(lo-q[:,1])*.6)
    hood.b=(A(-.55,-.35,-.55),A(.55,.75,.50));h.add(hood,k=.004);rp=[loop((0,-.20,-.05),.39,.38,.022,(.05,-.30))];h.add(*rp,k=.005);sh=shells([((-.13+g.uniform(-.045,.04),.12+g.uniform(-.045,.05),.185+g.uniform(-.01,.01)),(-.5,.1,.8)) for _ in range(8)],12,(.009,.020));h.add(*sh[0],k=.005)
    for q in sh[1]:h.cut(q,.003)
    h.rough(lambda P:grain(P,.010)*st(np.abs(hood(P)),.004,.016)+.004*(noise(P,60,1)-.5));dw=driftwood((),rp,(),sh,None,4,.35,.9)
    def ph(c):
        dw(c);k=st(-hood(c.P),-.010,.002);c.to(mix(hx('#3d3a33'),hx('#746b58'),noise(c.P,5,4)),k,.95,0);c.to('#121110',k*st(-c.w,.1,1.1)*.85);c.to('#2a3326',k*st(noise(c.P,3,3,4),.52,.7)*.7)
        P2=c.P;x,y=c.P[:,0],c.P[:,1]-.465;an=np.arctan2(x,y);r=np.hypot(x,y);sr=.030+.055*np.abs(np.cos(an*2))**6+.022*np.abs(np.cos(an*2+PI/2))**10;m=(c.P[:,2]>.08)*(1-k);c.to('#5a4526',m*st(sr-r,-.004,.004)*.8*st(noise(P2,26,3),.36,.5),.45);c.to('#0a0705',m*st(-np.abs(r-sr),-.005,0)*.8)      # a gilded compass rose on the brow
        for e in(*eh,mo):c.to('#030303',st(-e(c.P),-.03,.012))
        for e in ck:c.to('#050403',st(-e(c.P),-.010,.002))
    h.paint=ph
    # ---- the jaw, with a beard of rope and weed
    j=Part('h_chin',res=.0078,tris=1900);j.add(ell((0,-.085,.045),(.120,.070,.115)),k=0);j.cut(ell((0,-.0,.10),(.09,.055,.11)),.012);bd=[]
    for i in range(13):x=-.13+i*.0217;L=.30+.42*g.uniform(.4,1)*(1-abs(x)*2.6);y=g.uniform(-.02,.02);bd.append(tube([(x*.95,-.035,.135-abs(x)*.7),(x*1.05,-.12,.175-abs(x)*.6),(x*1.3+y,-.10-L*.35,.19-abs(x)*.5),(x*1.1-y,-.10-L*.7,.15),(x*1.35+y,-.10-L,.13)],[.022,.030,.027,.021,.010],n=16))
    j.add(*bd,k=.007);wd=drape(g,(0,-.14,.12),7,(.12,.02,.05),.60,.011);j.add(*wd,k=.006);j.rough(lambda P:.004*np.sin(P[:,1]*170+P[:,0]*90)*st(-P[:,1],.10,.14)+.004*(noise(P,40,2)-.5));j.paint=driftwood((),bd,wd,(),None,5,.4,.9)
    # ---- the arms
    a=Part('h_arm',res=.0115,tris=1700);a.add(beam((.02,.06,-.05),(.32,-.60,.02),.075,.07,.2),beam((.12,.08,.07),(.40,-.56,.10),.065,.06,-.3),beam((.0,-.05,.06),(.26,-.62,.12),.05,.055,.1),k=.012);a.add(ell((.08,.0,.0),(.16,.15,.15)),k=.03)
    rp=[loop((.17+i*.02,-.20-i*.05,.03),.155,.135,.026,(-.45,0)) for i in range(4)];ir=[loop((.31,-.50,.06),.145,.125,.034,(-.45,0))];a.add(*rp,k=.006);a.add(*ir,k=.004);wd=drape(g,(.16,-.08,.06),8,(.13,.05,.10),.42,.014);a.add(*wd,k=.009);a.rough(lambda P:grain(P)*st(far(rp+ir+wd,P),-.004,.01));a.paint=driftwood(ir,rp,wd,(),None,6)
    f=Part('h_hand',res=.0105,tris=2500);f.add(beam((-.05,.05,-.03),(-.02,-.62,.06),.07,.075,.2),beam((.08,.04,.05),(.09,-.60,.14),.065,.06,-.2),beam((.01,.02,.09),(.02,-.44,.18),.05,.045),k=.012);f.add(ell((.02,-.70,.13),(.145,.125,.085)),k=.03)
    for i in range(4):x=(i-1.5)*.072;f.add(beam((.02+x,-.74,.15),(.02+x*1.5,-.93,.23),.031,.031,.2),beam((.02+x*1.5,-.92,.23),(.02+x*1.6,-1.10,.19),.026,.027,.1),tube([(.02+x*1.6,-1.09,.19),(.02+x*1.5,-1.22,.10)],[.026,.004]),ell((.02+x*1.5,-.925,.23),(.036,.034,.036)),k=.008)
    f.add(beam((-.09,-.66,.18),(-.19,-.82,.29),.031,.03),tube([(-.19,-.82,.29),(-.16,-1.0,.30)],[.03,.004]),k=.01);rp=[loop((.02,-.10-i*.05,.05),.155,.135,.026,(.1,.12)) for i in range(5)]+[loop((.02,-.54-i*.045,.11),.135,.125,.023,(-.1,.1)) for i in range(2)];f.add(*rp,k=.006);sh=shells([((.09+g.uniform(-.05,.06),g.uniform(-.5,-.35),.19),(.2,.1,1)) for _ in range(6)],14,(.013,.026));f.add(*sh[0],k=.005)
    for q in sh[1]:f.cut(q,.003)
    f.rough(lambda P:grain(P,.014)*st(far(rp,P),-.004,.01));f.paint=driftwood((),rp,(),sh,None,7)
    # ---- the other hand grew round the shaft of an anchor
    q=Part('h_fist',res=.0105,tris=2500);q.F=list(f.F[:3]);q.add(ell((.02,-.68,.10),(.15,.14,.11)),k=.03)
    for i in range(4):
        x=(i-1.5)*.074;q.add(tube([(.02+x,-.70,.02),(.02+x,-.86,.02),(.02+x*.95,-.93,.12),(.02+x*.95,-.86,.24),(.02+x*.9,-.72,.25)],[.046,.044,.044,.040,.022],n=16),k=.008)
    q.add(tube([(-.10,-.60,.14),(-.16,-.68,.24),(-.08,-.74,.30),(.03,-.75,.29)],[.05,.046,.040,.022]),k=.01);q.add(*rp,k=.006);wq=drape(g,(.02,-.50,.10),7,(.13,.05,.08),.40,.013);q.add(*wq,k=.008);q.rough(lambda P:grain(P,.014)*st(far(rp+wq,P),-.004,.01));q.paint=driftwood((),rp,wq,(),None,9)
    ch=[tube([(math.cos(t)*(.012 if i%2 else .052),-.80-i*.135+math.sin(t)*.092,math.cos(t)*(.052 if i%2 else .012)) for t in np.linspace(0,2*PI,13)],[.023,.023],n=26) for i in range(5)]
    n=Part('h_anchor',res=.0125,tris=3000);ch2=tube([(math.cos(t)*.10,-.64+math.sin(t)*.10,0) for t in np.linspace(0,2*PI,13)],[.032,.032],n=26);sf=[ch2,beam((0,-.56,0),(0,1.30,0),.062,.05),beam((0,-.36,-.44),(0,-.36,.44),.046,.046),ell((0,-.36,-.46),(.072,.072,.072)),ell((0,-.36,.46),(.072,.072,.072))]
    for s in(-1,1):sf+=[tube([(0,1.36,0),(s*.27,1.31,0),(s*.52,1.10,0),(s*.68,.78,0)],[.105,.090,.068,.032],n=16),box((s*.59,.93,.0),(.032,.18,.15),.02,rot(0,0,s*.42)),tube([(s*.65,.86,0),(s*.76,.58,0)],[.058,.006])]
    n.add(*sf,k=.018);n.add(tube([(0,1.30,0),(0,1.52,0)],[.10,.02]),k=.03);wd=drape(g,(0,1.26,0),9,(.42,.05,.05),.55,.015)+drape(g,(.55,.98,0),4,(.08,.04,.05),.40,.013)+drape(g,(-.55,.98,0),4,(.08,.04,.05),.5,.013);n.add(*wd,k=.008);sh=shells([((g.uniform(-.30,.30),1.30+g.uniform(-.04,.05),.085),(0,.2,1)) for _ in range(11)]+[((g.uniform(-.03,.03),g.uniform(.3,1.1),.05),(0,0,1)) for _ in range(10)],15,(.016,.036));n.add(*sh[0],k=.006)
    for e in sh[1]:n.cut(e,.004)
    n.rough(lambda P:.010*(noise(P,14,3)-.5)-.010*st(noise(P,7,3,4),.60,.72));n.paint=driftwood(sf+[tube([(0,1.30,0),(0,1.52,0)],[.10,.02])],(),wd,sh,None,8)
    y=Part('h_chain',res=.010,tris=700);y.add(*ch,k=.002);y.rough(lambda P:.006*(noise(P,18,3)-.5));y.paint=driftwood(ch,(),(),(),None,10)
    # ---- the sail on its back: an old sea chart nobody can read any more
    c=Part('h_sail',res=.0125,tris=2600);c.cage=.5
    def top(a):return np.interp(np.abs(a),[1.2,1.7,2.3,PI],[-.02,.0,-.03,-.10])
    def sail(P):
        x,y,z=P[:,0],P[:,1],P[:,2]+.10;a=np.arctan2(x,z);r=np.hypot(x,z*1.25);t=np.clip(-y/2.1,0,1);R=np.interp(t,[0,.12,.5,1],[.74,.70,.80,.98])+(.02+.085*t)*np.sin(a*11+2.2*noise(np.c_[np.sin(a),y*.5,np.cos(a)].astype(np.float32),1.5,2)+y*1.1)+.05*(noise(P,1.8,2,3)-.5)
        d=np.abs(r-R)-.0115;A3=np.c_[np.sin(a)*3,np.cos(a)*3,a*0].astype(np.float32);lo=-1.92+.55*np.abs(np.sin(a*3.2+.6))**1.4+.5*(noise(A3,2.6,2)-.5);d=np.maximum(d*.72,(lo-y)*.6);d=np.maximum(d,(y-top(a))*.7);return np.maximum(d,((1.32+.18*np.sin(y*5+np.sign(a)))-np.abs(a))*r*.7)
    sail.b=(A(-1.2,-2.2,-1.1),A(1.2,.06,.6));c.add(sail,k=0)
    def apron(P):
        x,y,z=P[:,0],P[:,1]+1.50,P[:,2];zf=.40+.07*np.sin(x*17+y*2.5+1)*np.clip(-y*2,0,1)-.55*x*x-.10*y+.05*(noise(P,3,2)-.5);d=np.abs(z-zf)*.75-.010;lo=-.66+.30*np.abs(np.sin(x*9+.5))+.34*(noise(np.c_[x*4,x*0,x*0].astype(np.float32),2.4,2)-.5);d=np.maximum(d,(lo-y)*.6);d=np.maximum(d,y-.02);return np.maximum(d,(np.abs(x+.04*np.sin(y*8))-.33)*.7)
    apron.b=(A(-.42,-2.4,.12),A(.42,-1.44,.62));c.add(apron,k=0)
    def torn(P):return (.655-noise(warp(P*A(1.,.5,1.),2,.08),3.1,3,8))*.32
    torn.b=(A(-1.3,-2.4,-1.2),A(1.3,-.35,.8));c.cut(torn,.004)
    c.rough(lambda P:.008*(noise(P*A(1,.4,1),10,2)-.5))
    def pc(c):
        P=c.P;a=np.arctan2(P[:,0],P[:,2]+.10);Q=np.c_[a*.8,P[:,1],a*0].astype(np.float32);c.base('#6e624b','#40372a',2.2,5,4);c.R[:]=.96;c.M[:]=0
        q=noise(warp(Q,2,.10),1.15,5,6);co=np.abs(q-.52);ink='#1f1811';c.to(ink,st(-co,-.011,-.004)*.85);c.to(ink,st(-np.abs(np.abs(q-.52)-.026),-.004,0)*(q<.52)*.5);c.to('#74623f',st(q,.525,.54)*.5);w=np.abs(((P[:,1]*3.2)%1)-.5)*2;v=np.abs(((a*3.4)%1)-.5)*2;c.to(ink,np.maximum(st(w,.985,1.),st(v,.985,1.))*.45)      # coasts and the lines of a chart
        rt=P[:,1]+.95+.26*np.sin(a*3.1+.6);c.to('#7a1f16',st(-np.abs(rt),-.017,-.007)*(np.sin(a*46)>-.15)*.95)      # a red route that leads nowhere
        x,y=(np.abs(a)-2.62)*.62,P[:,1]+.42;an=np.arctan2(x,y);r=np.hypot(x,y);sr=.07+.15*np.abs(np.cos(an*2))**7+.05*np.abs(np.sin(an*2))**12;m=(a>0);c.to(ink,m*st(sr-r,-.005,.004)*.8);c.to(ink,m*st(-np.abs(r-.17),-.008,-.002)*.7)
        c.to('#3a3226',st(noise(P,1.7,4,9),.50,.72)*.75);c.wear('#a89878','#0d0a07',.35,.8);c.to('#1b2218',st(-P[:,1],1.05,1.9)*.8,.6);c.to('#221c14',st(noise(P,24,2),.62,.8)*.35)
    c.paint=pc
    return[l,u,w,h,j,a,f,q,n,y,c]
# ---------- the library boss: the keeper of a chained library, in a coat of loose pages, with a broken window for a crown ----------
def tome_(c,w,h,t,R,cl=1,col=None):
    """one old book: x = from the spine to the open side, y = height, z = thickness. Gives covers, pages, iron"""
    c=A(*c);p=lambda *v:tuple(c+R@np.array(v,np.float32));cv=[box(p(0,0,t),(w,h,.017),.008,R),box(p(0,0,-t),(w,h,.017),.008,R),box(p(-w,0,0),(.020,h,t+.012),.012,R)];pg=[box(p(-.006,0,0),(w-.020,h-.022,t-.004),.006,R)];ir=[]
    if cl:
        for k in(-.55,.55):ir.append(box(p(w*.30,h*k,0),(w*.74,.020,t+.027),.008,R));cv.append(box(p(-w-.012,h*k*1.05,0),(.018,.020,t+.006),.012,R))
        for a in(-1,1):
            for b in(-1,1):
                for z in(-1,1):ir.append(box(p(w*.84,h*.86*a,z*(t+.012)),(w*.17,h*.13,.012),.006,R)) if b>0 else 0
    q=col or ('#35150f','#2a1e14','#1a2320','#3d2a17','#23191a','#2e2a1c')[int(abs(c[0]*37+c[1]*91+c[2]*53)*10)%6]
    for f in cv:f.col=q
    return cv,pg,ir
def near_(fs,P):
    d=np.full(len(P),9.,np.float32);C=np.zeros((len(P),3),np.float32)
    for f in fs:
        lo,hi=np.asarray(f.b[0])-.05,np.asarray(f.b[1])+.05;m=np.flatnonzero(((P>lo)&(P<hi)).all(1))
        if len(m):e=f(P[m]);w=m[e<d[m]];d[m]=np.minimum(d[m],e);C[w]=hx(f.col)
    return C
def leaves(RR,y0,rows,dy,L,n,seed,a0=-1.,a1=4.,flare=.09,pull=0.,b=1.3,ax=0.):
    """rows of loose pages that overlap like feathers, on a round body RR(y,a); only where a0<|angle|<a1"""
    g=np.random.default_rng(seed);ln=g.uniform(.55,1.,(rows,n)).astype(np.float32);tw=g.uniform(-1,1,(rows,n)).astype(np.float32);ou=g.uniform(.3,1.2,(rows,n)).astype(np.float32);tl=g.uniform(-.22,.22,(rows,n)).astype(np.float32)
    def f(P):
        a=np.arctan2(P[:,0],P[:,2]-ax);r=np.hypot(P[:,0],P[:,2]-ax);y=P[:,1];o=np.full(len(P),9.,np.float32);e=noise(P,9,2,seed)-.5
        for i in range(rows):
            u=(y0-i*dy-y)/L;m=(u>-.15)&(u<1.15)
            if not m.any():continue
            um=u[m];q=(a[m]/(2*PI)+.5)*n+.5*(i%2)+um*tl[i,0]*0;k0=np.floor(q).astype(int)%n;q=q+um*tl[i,k0]*.6;k=k0;fr=q-np.floor((a[m]/(2*PI)+.5)*n+.5*(i%2))-.5;w=2*PI*np.maximum(r[m],.2)/n
            rt=RR(y[m],a[m])+.012+flare*ou[i,k]*np.clip(um,0,1)**1.6+fr*tw[i,k]*.09*np.clip(um,0,1)+pull*um
            d=np.abs(r[m]-rt)*.72-.0105;d=np.maximum(d,(np.abs(fr)-.47+.10*e[m])*w*.8);d=np.maximum(d,np.maximum((um-ln[i,k]-.16*e[m]+.10*fr*tw[i,k])*L,-um*L)*.8);d=np.maximum(d,np.maximum(a0-np.abs(a[m]),np.abs(a[m])-a1)*r[m]*.8);o[m]=np.minimum(o[m],d)
        return o
    f.b=(A(-b,y0-rows*dy-L,-b),A(b,y0+.05,b));return f
def writing(c,k,seed=0,f=58.,ink='#1c1612',fade=.5):
    """lines of old writing; in places somebody has wiped them out"""
    P=c.P;a=np.arctan2(P[:,0],P[:,2]);y=P[:,1]+.012*np.sin(a*7+seed);ln=np.abs(((y*f/(2*PI))%1)-.5)*2;row=np.floor(y*f/(2*PI));wd=noise(np.c_[a*9+row*3.7,row*1.9,row*0].astype(np.float32),3.,2,seed);sc=noise(np.c_[a*60,y*120,a*0].astype(np.float32),1.,2,seed+3);gone=st(noise(P,1.9,3,seed+7),fade-.05,fade+.12)
    c.to(ink,k*st(ln,.62,.86)*st(wd,.36,.44)*st(sc,.32,.5)*(1-gone)*.82)
def keeper(cv=(),pg=(),ir=(),wd=(),sto=(),pap=(),seed=0,cloth='#2b201b',cloth2='#4a3529',ink=0.,txt=1):
    """leather cloth, book covers, page edges, iron, shelf wood, stone and loose pages on one body; ink = from which height down it has soaked up ink"""
    def paint(c):
        P=c.P;c.base(cloth,cloth2,3.4,4,seed);c.R[:]=.72+.2*st(noise(P,4,3,seed),.35,.65);c.to('#120c09',st(noise(P*A(1,.4,1),9,3,seed+2),.56,.8)*.5);c.wear('#6d5440','#050403',.4,.95)
        m=lambda fs,e=.012:st(-far(fs,P),-e,.002)
        if len(wd):k=m(wd);g=noise(P*A(1,.12,1),13,3,seed+4);c.to(mix(hx('#21170f'),hx('#5d4129'),st(g,.3,.7)),k,.7,0);c.to('#a07c50',k*st(c.c,.4,1.2)*.6);c.to('#0a0705',k*st(-c.w,.2,1.1)*.85)
        if len(cv):
            k=m(cv);col=near_(cv,P);c.to(col*(.75+.5*noise(P,18,3,seed+5))[:,None],k,.52,0);c.to('#8a6a44',k*st(c.c,.4,1.2)*.45,.6);c.to('#0c0806',k*st(-c.c,.2,1.)*.8);c.to('#17100b',k*st(noise(P,6,3,seed+8),.55,.75)*.6)
        if len(pg):k=m(pg,.008);t=np.sin((P[:,0]*.8+P[:,1]*.45+P[:,2]*.9)*260);c.to(mix(hx('#3f3422'),hx('#83734f'),st(t,-.5,.8)),k,.95,0);c.to('#2a2016',k*st(-c.w,.1,1.)*.75)
        if len(pap):
            k=m(pap,.010);c.to(mix(hx('#5a4c37'),hx('#a08e6a'),st(noise(P,3.2,4,seed+6),.3,.7)),k,.94,0);c.to('#c2b188',k*st(c.c,.3,1.2)*.45);c.to('#2c2117',k*st(noise(P,3.6,4,seed+9),.46,.70)*.75);c.to('#1a130d',k*st(-c.w,.15,1.1)*.8)
            if txt:writing(c,k,seed)
        if len(sto):k=m(sto,.014);c.to(mix(hx('#47443f'),hx('#8b8579'),st(noise(P,3.2,4,seed+3),.28,.72)),k,.93,0);c.to('#b3ab98',k*st(c.c,.35,1.2)*.55);c.to('#171614',k*st(-c.c,.15,.9)*.85);c.to('#3a4230',k*st(noise(P,5,3,seed+7),.55,.72)*st(c.N[:,1],-.2,.6)*.7)
        if len(ir):k=m(ir);r=noise(P,9,4,seed+5);c.to(mix(hx('#151517'),hx('#43291c'),st(r,.44,.70)),k,None,0);c.R[:]=c.R*(1-k)+k*(.36+.4*st(r,.4,.6));c.to('#7d7a78',k*st(c.c,.4,1.2)*.75,.3)
        if ink:k=st(ink-P[:,1]+.35*(noise(P*A(1,.35,1),6,3,seed+1)-.5)*2,-.10,.22);c.to('#050609',k*.93,.16,0)
    return paint
def links(a,b,n,r=.05,w=.018,sag=0.):
    """a chain from a to b"""
    a,b=A(*a),A(*b);o=[];C=[a+(b-a)*t-A(0,1,0)*sag*4*t*(1-t) for t in np.linspace(0,1,n+1)]
    for i in range(n):
        v=C[i+1]-C[i];L=np.linalg.norm(v);v=v/L;x=np.cross(v,A(.13,.21,1.));x/=np.linalg.norm(x);z=np.cross(x,v);x=x if i%2 else z;m=(C[i]+C[i+1])/2;o.append(tube([m+v*math.sin(t)*L*.66+x*math.cos(t)*r for t in np.linspace(0,2*PI,11)],[w,w],n=20))
    return o
def tome():
    g=np.random.default_rng(33);Rr=lambda *a:rot(*a)
    # ---- the gown: heavy leather, open in front, with rows of pages under it
    l=Part('t_robe',res=.0125,tris=4600);l.cage=.5
    RI=lambda y,a:np.interp(-y,[-.15,0,.35,.8,1.15],[.30,.34,.44,.56,.70])
    def gown(P):
        x,y,z=P[:,0],P[:,1],P[:,2];a=np.arctan2(x,z);r=np.hypot(x,z);t=np.clip((.12-y)/1.25,0,1);f=2.4*noise(np.c_[np.sin(a),y*.5,np.cos(a)].astype(np.float32),1.5,2,3);R=np.interp(t,[0,.25,.65,1],[.42,.50,.68,.94])+(.015+.075*t)*np.sin(a*10+f)+.04*(noise(P,2,2)-.5);d=np.abs(r-R)*.68-.014;lo=-1.05+.30*np.abs(np.sin(a*4.3+1))**2+.22*(noise(np.c_[np.sin(a)*3,np.cos(a)*3,a*0].astype(np.float32),3,2)-.5);d=np.maximum(d,(lo-y)*.7);d=np.maximum(d,(y-.12)*.8);return np.maximum(d,(.36+.42*t+.05*np.sin(y*9+np.sign(a))-np.abs(a))*r*.75)
    gown.b=(A(-1.2,-1.15,-1.2),A(1.2,.15,1.2));PG=leaves(RI,.02,5,.21,.36,17,5,flare=.10,b=1.05);l.add(PG,k=0);l.add(gown,k=.004)
    bt=[loop((0,.05-i*.052,0),.455-.002*i,.42,.030,(.06,.03)) for i in range(2)];l.add(*bt,k=.006);cv,pg,ir=[],[],[]
    for x,z,yy,w,h,t,ry,rz in[(-.36,.34,-.42,.115,.155,.050,-.6,.12),(.40,.30,-.56,.10,.14,.060,.7,-.10),(-.56,-.02,-.60,.12,.16,.045,-1.5,.06),(.13,.50,-.38,.07,.10,.035,.1,-.2)]:
        q=tome_((x*1.12,yy,z*1.12),w,h,t,Rr(-.10,ry,rz));cv+=q[0];pg+=q[1];ir+=q[2]+links((x,.03,z),(x*1.10,yy+h+.02,z*1.10),max(2,int((-yy-h)/.085)),.030,.011)
    l.add(*cv,k=.004);l.add(*pg,k=.003);l.add(*ir,k=.003);l.rough(lambda P:.010*(noise(P*A(1,.35,1),11,3)-.5)*st(far(cv+pg+ir+[PG],P),0,.02)+.003*(noise(P,40,2)-.5));l.paint=keeper(cv,pg,ir+bt,(),(),[PG],1,'#2a1d18','#4d3528',ink=-.80)
    # ---- the trunk: a shelf with the books still in it; the crystal sits where one book is missing
    u=Part('t_trunk',res=.0128,tris=7400);u.add(tube([(0,-.10,-.12),(0,.5,-.16),(0,1.1,-.16),(0,1.62,-.06)],[.26,.27,.30,.15]),k=0);u.add(ell((0,1.36,-.08),(.52,.20,.27)),k=.08);w=[];cv,pg,ir=[],[],[]
    for s in(-1,1):w+=[beam((s*.40,.02,.20),(s*.50,1.24,.26),.048,.060),beam((s*.38,.02,-.32),(s*.47,1.24,-.34),.048,.055),beam((s*.175,.42,.36),(s*.185,1.05,.38),.026,.030)]
    for y,x in[(.04,.44),(.40,.47),(.78,.50),(1.20,.56)]:w+=[beam((-x,y+.01,.27),(x,y-.012,.27),.030,.105),beam((-x,y,-.30),(x,y,-.30),.032,.06)]
    w+=[beam((-.60,1.27,.24),(.60,1.23,.24),.036,.13)]
    def row(x0,x1,y,z,H,ry=0,dep=.13):
        x=x0
        while x<x1-.03:
            t=g.uniform(.026,.052);h=H*g.uniform(.70,.96);tl=g.uniform(-.05,.05) if g.random()>.25 else g.uniform(.12,.26)*(1 if g.random()>.5 else -1);R=Rr(0,ry,tl)@np.array([[0,0,1],[0,1,0],[-1,0,0]],np.float32)          # the spine looks out
            q=tome_((x+t,y+h,z+g.uniform(-.03,.02)),dep,h,t,R,0);cv.extend(q[0]);pg.extend(q[1]);x+=2*t+.022
    row(-.38,.36,.075,.22,.155);row(-.42,-.21,.435,.24,.165);row(.21,.42,.435,.24,.165);row(-.45,-.21,.815,.25,.175);row(.21,.45,.815,.25,.175);row(-.36,.34,.07,-.32,.15);row(-.40,.38,.43,-.32,.16);row(-.43,.41,.81,-.32,.18)
    for s,bk in((-1,[(0,.0,.30,.23,.070,.3),(.02,.155,.27,.21,.062,-.25),(-.03,.30,.235,.18,.055,.7),(.02,.41,.17,.14,.035,.1)]),(1,[(0,.0,.29,.22,.075,-.4),(-.02,.16,.25,.20,.058,.35)])):      # great books piled on the shoulders
        for dx,dy,ww,hh,t,ry in bk:
            R=Rr(0,ry+(PI if s<0 else 0),0)@Rr(0,0,-s*.10*(1 if s>0 else -1))@Rr(PI/2,0,0);q=tome_((s*.74+dx,1.46+dy-abs(dx),-.10+dx*.6),ww,hh,t,R,1);cv+=q[0];pg+=q[1];ir+=q[2]
    ir+=links((-.52,1.52,.24),(.44,.52,.44),13,.046,.017,.10)+links((.60,1.50,.22),(-.40,.30,.42),15,.046,.017,.12)+[loop((0,-.02,-.02),.46,.40,.034,(.05,.02))]
    for y in(.46,.73,1.0):ir.append(tube([(-.175,y,.40),(0,y+.0,.435),(.175,y,.40)],[.016,.018,.016]))
    u.cut(ell((0,.74,.36),(.165,.30,.26)),.02);u.F=u.F;u.add(*w,k=.006);u.add(*cv,k=.004);u.add(*pg,k=.003);u.add(*ir[:-3],k=.003);PP=[]
    for x,y,z,rx,ry,rz in[(-.30,.40,.40,.5,-.2,.2),(.33,.36,.41,.4,.3,-.3),(.10,.03,.40,.35,.1,.1),(-.22,.02,.41,.5,-.3,-.2),(.44,1.18,.40,.4,.4,.2),(-.52,1.18,.36,.45,-.5,-.1)]:R=Rr(rx,ry,rz);PP.append(box(tuple(A(x,y,z)+R@A(0,-.13,0)),(.085,.13,.0105),.006,R))
    PP+=drape(g,(-.70,1.40,.18),5,(.16,.03,.10),.42,.016)+drape(g,(.70,1.40,.18),5,(.16,.03,.10),.36,.016);u.add(*PP,k=.004)
    al=cv+pg+ir;u.rough(lambda P:grain(P,.010,0)*st(-far(w,P),-.012,.0)+.012*(noise(P*A(1,.5,1),9,3)-.5)*st(far(al+w+PP,P),0,.03));kp=keeper(cv,pg,ir,w,(),PP,2)
    def pu(c):kp(c);c.to('#040404',st(-np.linalg.norm((c.P-A(0,.74,.30))/A(.20,.36,.30),axis=1),-1.0,-.6)*.8*(1-st(-far(ir[-3:]+w,c.P),-.012,.002)))
    for f in ir[-3:]:pass
    u.paint=pu
    # ---- the window of the library behind its head, broken on one side
    q=Part('t_arch',res=.0125,tris=3600);W=.72;ys=.10;S=[];OY=.52
    def arc(cx,sg,r,a0,a1,n,tw,dz,seed):
        o=[]
        for i in range(n):
            t0,t1=a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n;tm=(t0+t1)/2;R=np.array([[math.sin(tm)*sg,math.cos(tm)*sg,0],[math.cos(tm),-math.sin(tm),0],[0,0,1]],np.float32);p=(cx-sg*math.cos(tm)*r*-1*-1,ys+math.sin(tm)*r,0);j=g.uniform(-.012,.012);o.append(box((p[0]+j,p[1],j),((abs(t1-t0)*r)/2+.002,tw,dz),.012,R))
        return o
    # left curve: centre on the right foot; right curve: the other way round, but it broke off half way
    S+=arc(W,1,2*W,0,PI/3,8,.085,.090,1)+arc(-W,-1,2*W,0,PI/3*.66,5,.085,.090,2);S+=arc(W,1,2*W-.17,.02,PI/3*.86,7,.035,.055,3)+arc(-W,-1,2*W-.17,.02,PI/3*.55,4,.035,.055,4)
    for s in(-1,1):
        for i in range(6 if s<0 else 5):S.append(box((s*W+g.uniform(-.012,.012),ys-.11-i*.215,g.uniform(-.012,.012)),(.090,.104,.095),.014,Rr(0,0,g.uniform(-.03,.03))))
        S.append(box((s*W,ys+.005,0),(.125,.035,.12),.012))
    S+=[tube([(math.cos(t)*.335,OY+math.sin(t)*.335,0) for t in np.linspace(.75,2*PI-.12,16)],[.044,.044],n=34)]
    for k in range(4):
        t=k*PI/2+PI/4
        if k!=0:S.append(tube([(math.cos(t+d)*(.335-.16*math.cos(d*2.2)),OY+math.sin(t+d)*(.335-.16*math.cos(d*2.2)),0) for d in np.linspace(-.72,.72,7)],[.026,.026],n=14))
    S+=[beam((-.24,.28,0),(-.24,-1.02,0),.034,.045),beam((.22,.26,0),(.22,-.42,0),.034,.045),beam((-.62,-.55,0),(-.22,-.55,0),.028,.04)];q.add(*S,k=.004);cr=[rock((.56,.62,0),(.12,.09,.10),4,8),rock((.66,.98,.0),(.11,.09,.11),9,8)];q.add(cr[1],k=.01);vi=drape(g,(-.45,.55,.05),7,(.20,.10,.04),.50,.013)+drape(g,(.50,.20,.05),4,(.12,.05,.04),.42,.012);q.add(*vi,k=.006)
    q.rough(lambda P:.022*(noise(P,7,3)-.5)-.030*st(noise(P,3.2,3,5),.62,.74)+.006*(noise(P,34,2)-.5));q.paint=keeper(sto=[ell((0,0,0),(3,3,3))],seed=3)
    # ---- the head: a plaster face without a mouth, bound in strips of writing, deep in a cowl
    h=Part('t_mask',res=.0078,tris=5200);fc=ell((0,.20,-.0),(.195,.335,.205));h.add(fc,k=0);h.add(tube([(0,-.16,-.10),(0,.06,-.06)],[.13,.15]),k=.05)
    for s in(-1,1):h.add(tube([(s*.185,.315,.085),(s*.11,.325,.185),(s*.03,.285,.205)],[.024,.034,.026]),k=.03);h.add(ell((s*.105,.115,.135),(.060,.045,.055),rot(0,s*.4,-s*.35)),k=.03)
    h.add(tube([(0,.29,.195),(.002,.19,.250),(0,.115,.245)],[.024,.027,.030]),k=.025);eh=[ell((s*.083,.225,.215),(.050,.034,.090),rot(0,s*.22,-s*.10)) for s in(-1,1)]
    for e in eh:h.cut(e,.014)
    ck=[tube([(-.03,.52,.12),(-.055,.38,.19),(-.10,.27,.19),(-.12,.12,.17),(-.09,-.02,.17)],[.009,.009,.007,.009,.004],n=20),tube([(.11,.42,.13),(.14,.30,.15),(.17,.16,.12)],[.006,.007,.003],n=12)]
    for e in ck:h.cut(e,.005)
    def band(n,o,w,s0):
        n=A(*n);n/=np.linalg.norm(n)
        def f(P):q=P-A(0,.20,0);v=q@n-o+.010*np.sin(q[:,0]*20+s0);return np.maximum(np.abs(fc(P)-.014)*.8-.0085,(np.abs(v)-w+.012*(noise(P,14,2,s0)-.5))*.8)
        f.b=(A(-.26,-.2,-.26),A(.26,.6,.27));return f
    BD=[band((.12,1,.10),-.185,.040,1),band((-.20,1,.0),-.262,.034,2),band((.30,1,.1),.165,.036,3),band((-.42,1,.1),.215,.030,4),band((.75,.8,.0),-.115,.026,5)];h.add(*BD,k=.004)
    for e in eh:h.cut(e,.008)
    def cowl(P):
        q=P-A(0,.24,-.07);a=np.arctan2(q[:,0],q[:,2]);b=np.clip(-q[:,1],0,1);r=np.array([.275,.50,.31],np.float32);q2=q-np.c_[q[:,0]*0,q[:,1]*0,-.16*st(q[:,1],.15,.6)].astype(np.float32);k=np.linalg.norm(q2/r,axis=1);e=k*(k-1)/(np.linalg.norm(q2/(r*r),axis=1)+1e-9);e=np.where(q[:,1]<0,np.hypot(q[:,0],q[:,2]/1.08)-.275-b*.62,e);f=.022*np.sin(a*8+q[:,1]*5)*st(b,-.05,.25)+.030*(noise(P,4,2,3)-.5)
        d=np.abs(e+f)-.0135;op=(np.abs(q[:,0])/(.212+.02*np.sin(q[:,1]*12)))**2+((q[:,1]+.10)/.46)**2;d=np.maximum(d,np.where(q[:,2]>-.02,(1-np.sqrt(op))*.2,-1));lo=-.46+.10*np.sin(a*4+1)+.14*(noise(np.c_[np.sin(a)*3,np.cos(a)*3,a*0].astype(np.float32),3,2)-.5);return np.maximum(d*.66,(lo-q[:,1])*.6)
    cowl.b=(A(-.66,-.40,-.66),A(.66,.82,.60));h.add(cowl,k=.004);kc=links((-.40,-.10,.20),(.40,-.10,.20),9,.036,.013,.10);h.add(*kc,k=.003)
    h.rough(lambda P:.010*(noise(P*A(1,.4,1),12,3)-.5)*st(np.abs(cowl(P)),.03,.0)+.004*(noise(P,50,2)-.5));kh=keeper((),(),kc,(),(),(),4,'#271a16','#493026')
    def ph(c):
        kh(c);P=c.P;fk=st(-fc(P),-.085,-.050)*(1-st(-np.abs(cowl(P)),-.016,.0));c.to(mix(hx('#6a6253'),hx('#a0967f'),st(noise(P,5,4),.3,.7)),fk,.85,0);c.to('#4a4032',fk*st(noise(P,11,3,4),.55,.75)*.6);bk=st(-far(BD,P),-.008,.001);c.to(mix(hx('#51442f'),hx('#93815d'),st(noise(P,6,3,5),.3,.7)),bk,.95,0);c.to('#1a130d',(bk+fk)*st(-c.w,.15,1.)*.85);writing(c,bk,6,120.,fade=.62)
        for e in eh:c.to('#030303',st(-e(P),-.03,.012))
        for s in(-1,1):t=st(-np.abs(P[:,0]-s*(.083+.018*np.sin(P[:,1]*24+s))),-.017,-.006)*(P[:,1]<.21)*st(P[:,1],-.16+.10*s,.02+.1*s)*(P[:,2]>.08);c.to('#050609',t*np.maximum(fk,bk)*.92,.2)                                                                                # ink that ran from the eyes
        for e in ck:c.to('#050403',st(-e(P),-.010,.002))
    h.paint=ph
    # ---- the jaw: strips that tear apart when it roars, and a beard of torn pages
    j=Part('t_chin',res=.0078,tris=1700);j.add(ell((0,-.075,.040),(.108,.066,.110)),k=0);j.cut(ell((0,.0,.09),(.08,.050,.10)),.012);bd=[]
    for i in range(9):x=-.115+i*.029;L=(.26+.30*g.random())*(1-abs(x)*2.2);R=Rr(-.12+g.uniform(-.1,.1),x*3,g.uniform(-.2,.2)-x);bd.append(box(tuple(A(x,-.09,.125-abs(x)*.6)+R@A(0,-L/2,0)),(.024,L/2,.0085),.005,R))
    j.add(*bd,k=.004);j.rough(lambda P:.004*(noise(P,40,2)-.5));j.paint=keeper(pap=[ell((0,0,0),(2,2,2))],seed=5,ink=-.42)
    # ---- the arms, bound in strips
    def wrap(line,rad,n,seed):
        C=spline(line,24);o=[]
        for i in range(n):t=(i+.5)/n;k=int(t*23);v=C[min(23,k+1)]-C[max(0,k-1)];v/=np.linalg.norm(v);x=np.cross(v,A(0,.1,1));x/=np.linalg.norm(x);z=np.cross(x,v);r=np.interp(t,np.linspace(0,1,len(rad)),rad)+.012;tl=.55*math.sin(i*2.1+seed);o.append(tube([C[k]+x*math.cos(b)*r+z*math.sin(b)*r+v*(math.sin(b)*tl*r) for b in np.linspace(0,2*PI,11)],[.0145,.0145],n=20))
        return o
    a=Part('t_arm',res=.0115,tris=1900);L1=[(0,.02,0),(.16,-.18,.0),(.33,-.60,.06)];a.add(tube(L1,[.155,.105,.085]),k=0);wa=wrap(L1[1:],[.096,.077],15,1);a.add(*wa,k=.008)
    def slv(P):q=P-A(.07,.0,0);v=A(.42,-.90,.05);v=v/np.linalg.norm(v);t=q@v;r=np.linalg.norm(q-t[:,None]*v,axis=1);an=np.arctan2(q[:,2],q[:,0]);d=np.abs(r-(.150+.16*np.clip(t,0,1)+.014*np.sin(an*7+t*9)))*.75-.013;return np.maximum(d,np.maximum(-.10-t,t-(.36+.09*np.sin(an*3+1)+.14*(noise(P,4,2)-.5)))*.8)
    slv.b=(A(-.3,-.7,-.4),A(.6,.3,.4));a.add(slv,k=.01);a.rough(lambda P:.010*(noise(P*A(1,.5,1),11,3)-.5));a.paint=keeper(pap=wa,seed=6)
    f=Part('t_hand',res=.0105,tris=2600);L2=[(0,.04,0),(.03,-.30,.05),(.02,-.64,.11)];f.add(tube(L2,[.092,.078,.058]),k=0);wb=wrap(L2,[.084,.070,.050],19,3);f.add(*wb,k=.008);f.add(ell((.02,-.71,.13),(.105,.115,.055)),k=.03)
    for i in range(4):x=(i-1.5)*.056;f.add(tube([(.02+x,-.77,.14),(.02+x*1.7,-.96,.23),(.02+x*1.9,-1.16,.21),(.02+x*1.7,-1.38,.10)],[.034,.027,.024,.004],n=18),ell((.02+x*1.7,-.96,.23),(.031,.031,.031)),ell((.02+x*1.9,-1.16,.21),(.027,.027,.027)),k=.008)
    f.add(tube([(-.05,-.68,.16),(-.16,-.82,.28),(-.16,-1.02,.30)],[.034,.027,.004]),k=.01);f.rough(lambda P:.007*(noise(P*A(1,.4,1),14,3)-.5));f.paint=keeper(pap=wb,seed=7,cloth='#4b4034',cloth2='#7b6b55',ink=-.80)
    k=Part('t_fist',res=.0105,tris=2400);k.add(tube(L2,[.098,.085,.066]),k=0);k.add(*wb,k=.008);k.add(ell((.02,-.70,.10),(.125,.115,.095)),k=.03)
    for i in range(4):x=(i-1.5)*.062;k.add(tube([(.02+x,-.72,.02),(.02+x,-.85,.03),(.02+x*.95,-.90,.12),(.02+x*.95,-.83,.22),(.02+x*.9,-.71,.22)],[.038,.036,.036,.033,.018],n=16),k=.008)
    kr=[loop((.02,-.80,.12),.085,.085,.022,(0,0)),loop((.02,-.52-.0,.09),.115,.105,.022,(.1,.1))]+links((.02,-.42,.17),(.10,-.78,.22),5,.036,.013);k.add(tube([(-.08,-.62,.13),(-.13,-.70,.22),(-.05,-.76,.27),(.05,-.76,.26)],[.042,.038,.033,.018]),k=.01);k.add(*kr,k=.004);k.rough(lambda P:.007*(noise(P*A(1,.4,1),14,3)-.5));k.paint=keeper(ir=kr,pap=wb,seed=8,cloth='#4b4034',cloth2='#7b6b55',ink=-.86)
    # ---- the book it swings: origin where the chain ends, the book hangs below
    n=Part('t_book',res=.0125,tris=2600);q3=tome_((0,-.62,0),.36,.47,.135,Rr(0,0,0),1,'#33120d');bi=q3[2]+[beam((-.02,-.17,.150),(-.02,-1.06,.150),.030,.014),beam((-.02,-.17,-.150),(-.02,-1.06,-.150),.030,.014),beam((-.36,-.62,.150),(.34,-.62,.150),.030,.014),beam((-.36,-.62,-.150),(.34,-.62,-.150),.030,.014)]
    for z in(-1,1):bi+=[ell((-.02,-.62,z*.158),(.105,.105,.045)),ell((-.02,-.62,z*.20),(.045,.045,.05))]+[ell((x,y,z*.158),(.034,.034,.034)) for x in(-.27,.24) for y in(-.26,-.98)]
    bi+=[loop((0,-.075,0),.0,.0,.0)][:0]+[tube([(math.cos(t)*.075,-.075+math.sin(t)*.080,0) for t in np.linspace(0,2*PI,12)],[.026,.026],n=24)];n.add(*q3[0],k=.005);n.add(*q3[1],k=.003);n.add(*bi,k=.004);n.rough(lambda P:.008*(noise(P,12,3)-.5));n.paint=keeper(q3[0],q3[1],bi,seed=9,ink=-1.02)
    y=Part('t_chain',res=.010,tris=1000);ch=links((0,.04,0),(0,-.86,0),7,.052,.022);y.add(*ch,k=.002);y.rough(lambda P:.005*(noise(P,18,3)-.5));y.paint=keeper(ir=ch,seed=10)
    # ---- the coat of pages down its back
    c=Part('t_coat',res=.0125,tris=5200);c.cage=.5;CC=leaves(lambda y,a:np.interp(-y,[-.1,.3,1.2,2.4],[.56,.60,.74,1.02])+.03*np.sin(a*5+y*2),.06,8,.27,.50,19,12,a0=1.02,flare=.15,b=1.5,ax=.02);bs=lambda P:np.maximum(np.maximum(np.abs(np.hypot(P[:,0],P[:,2]-.02)-np.interp(-P[:,1],[-.1,.3,1.2,2.4],[.53,.57,.71,.98]))*.8-.012,np.maximum(P[:,1]-.05,-2.10-P[:,1]+.35*(noise(P,3,2)-.5))*.8),(1.10-np.abs(np.arctan2(P[:,0],P[:,2]-.02)))*.45)
    bs.b=(A(-1.2,-2.4,-1.2),A(1.2,.1,.7));c.add(bs,k=0);c.add(CC,k=.003);c.rough(lambda P:.004*(noise(P,20,2)-.5));c.paint=keeper(pap=[CC],seed=11,ink=-1.55)
    return[l,u,q,h,j,a,f,k,n,y,c]
# ---------- the maths land: a giant of cut stone that carries a pair of scales across its shoulders ----------
def disc(c,R,h,rd=.01,ax=1):
    """a flat round slab"""
    c=A(*c)
    def f(P):
        q=P-c;y=q[:,ax];r=np.sqrt(np.maximum((q**2).sum(1)-y*y,0));a=r-R+rd;b=np.abs(y)-h+rd;return np.minimum(np.maximum(a,b),0)+np.hypot(np.maximum(a,0),np.maximum(b,0))-rd
    e=np.full(3,R+.02,np.float32);e[ax]=h+.02;f.b=(c-e,c+e);return f
def mason(br=(),cl=(),dk=(),seed=0,marks=(),a='#1f2328',b='#585f65'):
    """cut stone with lichen and old marks, green bronze, torn cloth"""
    def paint(c):
        P=c.P;n=noise(P,2.6,4,seed);c.base(a,b,3.0,5,seed);c.R[:]=.86+.1*st(n,.3,.7);c.to('#1d2023',st(noise(P*A(1,.35,1),6,4,seed+2),.54,.76)*.6);c.wear('#8f9595','#060708',.45,1.05);c.to('#4d5638',st(c.N[:,1]*.45+noise(P,7,4,seed+4),.78,1.0)*.75);c.to('#8a7f58',st(noise(P,17,3,seed+6),.66,.74)*.45);c.to('#0c0d0e',st(-c.c,.25,1.1)*.75)
        for f in marks:c.to('#07080a',st(-f(P),-.012,.004)*.9)
        if len(cl):
            k=st(-far(cl,P),-.012,.002);g=noise(P*A(1,.22,1),12,3,seed+3);c.to(mix(hx('#14161d'),hx('#39394a'),st(g,.3,.7)),k,.95,0);w=np.maximum(np.abs(np.sin(P[:,0]*230)),np.abs(np.sin(P[:,1]*230)));c.to('#5b596a',k*st(c.c,.4,1.2)*.6);c.to('#08090c',k*(st(-c.c,.2,1.)*.8+.15*(w<.5)));c.to('#4a4030',k*st(noise(P,5,3,seed+8),.58,.74)*.5)
        if len(br):
            k=st(-far(br,P),-.012,.002);r=noise(P,8,4,seed+5);c.to(mix(hx('#21180f'),hx('#59411f'),st(r,.35,.70)),k,None,0);c.R[:]=c.R*(1-k)+k*(.34+.4*st(r,.4,.65));c.to('#3e6a5c',k*st(noise(P,6,4,seed+9)-.25*c.c,.50,.70)*.8,.9);c.to('#a37f45',k*st(c.c,.5,1.3)*.6,.3);c.to('#0b0805',k*st(-c.c,.2,1.)*.85)
        if len(dk):c.to('#030303',st(-far(dk,P),-.02,.01))
    return paint
def weigher():
    g=np.random.default_rng(51);Rr=lambda *a:rot(*a);chip=lambda P,k=1.:k*(.034*(noise(P,5,4)-.5)-.075*st(noise(P,2.9,3,5),.60,.74)-.030*st(-edge(warp(P,7,.03),3.1),-.035,0))+.007*(noise(P,34,3)-.5)
    def block(c,h,r=.022,t=.02):t=t*2.2+.012;return box(c,h,r,Rr(*g.uniform(-t,t,3)))
    # ---- legs: stairs cut out of one stone
    l=Part('w_leg',res=.0125,tris=2300);S=[block((.03,.10,.06),(.27,.10,.35)),block((.02,.28,.02),(.225,.085,.26)),block((0,.48,-.01),(.185,.115,.20)),block((-.01,.70,-.01),(.215,.10,.225)),block((-.03,.92,-.02),(.18,.13,.19))];l.add(*S,k=.006)
    kn=[box((0,.70,.215),(.115,.115,.035),.012,Rr(0,0,PI/4))];ab=[loop((.0,.385,.0),.225,.245,.019,(.04,.02)),loop((-.02,.80,-.01),.235,.245,.016,(-.03,.04))];l.add(*kn,*ab,k=.004)
    for i in range(3):l.add(block((-.13+i*.16,.055,.40),(.066,.055,.10),.02),k=.004)
    l.rough(lambda P:chip(P));l.paint=mason(kn+ab,seed=1)
    # ---- the trunk: slabs that grow wider upwards, a pyramid on its head; a dial round the hollow of the crystal
    u=Part('w_trunk',res=.0128,tris=7200);S=[]
    for y,h,w,d in[(.02,.11,.40,.27),(.21,.075,.31,.23),(.37,.08,.40,.28),(.55,.095,.50,.325),(.76,.11,.60,.355),(.99,.115,.69,.375),(1.21,.10,.76,.365)]:S.append(block((g.uniform(-.012,.012),y,-.03),(w,h,d),.022,.014))
    S+=[block((s*.78,1.36,-.05),(.25,.13,.29),.025,.05) for s in(-1,1)]+[block((s*.74,1.52,-.07),(.18,.06,.22),.02,.05) for s in(-1,1)]+[tube([(0,1.2,-.05),(0,1.62,.02)],[.24,.17])];u.add(*S,k=.006)
    u.cut(ell((0,.76,.36),(.200,.235,.27)),.012);mk=[]
    for s in(-1,1):                                                  # tally marks: somebody counted for a very long time
        for i in range(5):
            x=s*(.36+.047*i);mk.append(box((x,1.0,.365),(.0075,.060,.030),.003,Rr(0,0,.04*math.sin(i*3))))
        mk.append(box((s*.455,1.0,.365),(.125,.0075,.030),.003,Rr(0,0,s*.42)))
        for i in range(4):mk.append(box((s*(.62+.05*i),1.36,.262),(.008,.062,.030),.003,Rr(0,0,.05*math.sin(i*2+s))))
    for m in mk:u.cut(m,.003)
    dl=[loop((0,.76,.345),.0,.0,.0)][:0]+[tube([(math.cos(t)*.262,.76+math.sin(t)*.262,.335) for t in np.linspace(0,2*PI,25)],[.030,.030],n=44),tube([(math.cos(t)*.335,.76+math.sin(t)*.335,.318) for t in np.linspace(.35,2*PI-.55,22)],[.017,.017],n=40)]
    for i in range(12):t=i*PI/6;dl.append(beam((math.cos(t)*.275,.76+math.sin(t)*.275,.345),(math.cos(t)*(.345 if i%3 else .39),.76+math.sin(t)*(.345 if i%3 else .39),.330),.012 if i%3 else .020,.016))
    bl=[loop((0,.115,-.03),.40,.29,.026,(.03,.02)),loop((0,.30,-.03),.36,.27,.024,(-.02,-.03))]+links((-.62,1.44,.235),(.20,1.09,.37),10,.045,.017,.03)+links((.62,1.46,.235),(-.16,1.12,.375),10,.045,.017,.05);u.add(*dl,k=.003);u.add(*bl,k=.003)
    u.rough(lambda P:chip(P)*st(far(dl+bl,P),0,.03));u.paint=mason(dl+bl,(),[ell((0,.76,.30),(.17,.20,.20))],2,mk)
    # ---- the beam of the scales, bent by its load, with the pointer behind the head
    q=Part('w_beam',res=.0115,tris=3600);B_=[tube([(x,.10*(1-(x/1.75)**2)+.05*abs(x/1.75)**6,0) for x in np.linspace(-1.75,1.75,13)],[.038,.052,.066,.080,.092,.080,.066,.052,.038],n=60)]
    B_+=[disc((0,.12,0),.175,.085,.02,2),disc((0,.12,0),.095,.125,.02,2)]+[tube([(s*1.70,.06,0),(s*1.84,.10,0),(s*1.90,.0,0),(s*1.82,-.085,0),(s*1.755,-.045,0)],[.036,.036,.032,.030,.016],n=18) for s in(-1,1)]
    B_+=[loop((s*x,.10*(1-(x/1.75)**2),0),.0,.0,.0) for s in() for x in()]+[disc((s*x,.10*(1-(x/1.75)**2),0),r,.022,.008,0) for s in(-1,1) for x,r in((.42,.118),(.80,.105),(1.18,.090),(1.52,.074))]
    B_+=[tube([(0,.2,0),(0,.62,-.01),(0,1.02,-.02)],[.052,.036,.010],n=20),tube([(math.cos(t)*.52,.30+math.sin(t)*.52,-.02) for t in np.linspace(.42,PI-.95,15)],[.032,.030],n=30)]+[beam((math.cos(t)*.50,.30+math.sin(t)*.50,-.02),(math.cos(t)*(.62 if i%2 else .68),.30+math.sin(t)*(.62 if i%2 else .68),-.02),.014,.016) for i,t in enumerate(np.linspace(.5,PI-1.0,7))]
    B_+=[beam((math.cos(t)*.12,.12+math.sin(t)*.12,-.02),(math.cos(t)*.52,.30+math.sin(t)*.52,-.02),.020,.018) for t in(.45,PI-.98)];q.add(*B_,k=.005);rg=drape(g,(-.55,.02,.03),6,(.40,.03,.03),.40,.015)+drape(g,(.70,.02,.03),5,(.34,.03,.03),.34,.014);q.add(*rg,k=.004);q.rough(lambda P:.008*(noise(P,9,3)-.5)+.003*(noise(P,40,2)-.5));q.paint=mason(B_,rg,seed=3)
    # ---- one pan: three chains, a beaten dish, stone weights in it; hangs from the hook
    n=Part('w_pan',res=.0120,tris=3000);yb=-1.02;ch=[]
    for i in range(3):t=i*2*PI/3+.5;ch+=links((math.cos(t)*.03,-.06,math.sin(t)*.03),(math.cos(t)*.40,yb+.06,math.sin(t)*.40),10,.040,.0165)
    rn=[tube([(math.cos(t)*.062,-.025+math.sin(t)*.066,0) for t in np.linspace(0,2*PI,12)],[.022,.022],n=22)]
    def dish(P):
        q=P-A(0,yb+.60,0);d=np.abs(np.linalg.norm(q,axis=1)-.74)-.017;return np.maximum(d,q[:,1]+.60-.02+.012*np.sin(np.arctan2(q[:,2],q[:,0])*5))
    dish.b=(A(-.55,yb-.2,-.55),A(.55,yb+.10,.55));rm=[tube([(math.cos(t)*.44,yb+.015,math.sin(t)*.44) for t in np.linspace(0,2*PI,25)],[.026,.026],n=44),ell((0,yb-.15,0),(.07,.07,.07))]
    W=[block((-.13,yb+.05,.05),(.145,.165,.14),.02,.12),block((.17,yb+.0,-.09),(.11,.12,.115),.02,.3),block((.10,yb-.02,.20),(.085,.085,.08),.015,.4),block((-.10,yb+.29,.03),(.095,.075,.095),.015,.25)];wr=[tube([(-.13+math.cos(t)*.055,yb+.375+math.sin(t)*.055,.03) for t in np.linspace(-.3,PI+.3,8)],[.018,.018],n=14)]
    n.add(dish,k=0);n.add(*rm,*rn,*ch,*wr,k=.004);n.add(*W,k=.003);BR=[dish]+rm+rn+ch+wr;n.rough(lambda P:.012*(noise(P,8,3)-.5)*st(far(ch+rn,P),0,.03));n.paint=mason(BR,seed=4)
    # ---- the head: the face of a statue, worn smooth, a bronze band over the eyes that has cracked open
    h=Part('w_mask',res=.0080,tris=5200);fc=ell((0,.19,.0),(.205,.33,.215));h.add(fc,box((0,.02,.04),(.150,.13,.15),.05),k=.05);h.add(tube([(0,-.20,-.06),(0,.08,-.05)],[.17,.17]),k=.04)
    h.add(tube([(0,.30,.205),(0,.19,.262),(0,.105,.258)],[.026,.032,.036]),k=.018);h.add(ell((0,.045,.205),(.080,.018,.040)),k=.014)
    for s in(-1,1):h.add(tube([(s*.185,.34,.08),(s*.11,.355,.19),(s*.03,.325,.222)],[.028,.040,.028]),k=.02);h.add(ell((s*.115,.12,.150),(.062,.055,.055),rot(0,s*.4,-s*.3)),k=.03)
    cw=[block((0,.47,-.02),(.265,.062,.255),.014,.01),block((0,.585,-.03),(.215,.055,.205),.014,.02),block((.01,.69,-.03),(.160,.052,.155),.014,.03)];h.add(*cw,k=.004);h.cut(rock((.25,.74,.06),(.24,.25,.26),6,3),.01);sd=[block((s*.235,.20-.0*s,-.06),(.052,.235,.14),.014,.02) for s in(-1,1)]+[block((s*.245,-.10,-.07),(.050,.085,.12),.014,.05) for s in(-1,1)];h.add(*sd,k=.005)
    def bnd(P):
        q=P-A(0,.225,0);r=np.sqrt((q[:,0]/.222)**2+(q[:,2]/.242)**2);return np.maximum(np.abs((r-1)*.22)-.017,np.abs(q[:,1]+.02*q[:,0])-.066+.010*(noise(P,14,2,4)-.5))
    bnd.b=(A(-.26,.12,-.27),A(.26,.34,.29));eh=[ell((s*.088,.225,.245),(.050,.024,.075),rot(0,s*.3,-s*.14)) for s in(-1,1)];ck=[tube([(.10,.30,.23),(.075,.235,.25),(.115,.15,.225),(.10,.03,.20),(.125,-.08,.18)],[.008,.012,.010,.007,.004],n=20),tube([(-.02,.52,.245),(-.05,.42,.24),(-.035,.33,.25)],[.010,.008,.005],n=12)]
    rv=[ell((s*x,.225,z),(.014,.014,.014)) for s in(-1,1) for x,z in((.165,.185),(.205,.105))];h.add(bnd,k=.003);h.add(*rv,k=.003)
    for e in eh:h.cut(e,.008)
    for e in ck:h.cut(e,.004)
    h.rough(lambda P:.45*chip(P)*st(np.abs(bnd(P)),0,.03));kh=mason([bnd]+rv,seed=5,b='#6f7679')
    def ph(c):
        kh(c);P=c.P
        for e in eh:c.to('#020202',st(-e(P),-.018,.008))
        for e in ck:c.to('#050505',st(-e(P),-.010,.002))
        for s in(-1,1):t=st(-np.abs(P[:,0]-s*(.088+.012*np.sin(P[:,1]*22+s))),-.018,-.006)*(P[:,1]<.165)*st(P[:,1],-.12,.05)*(P[:,2]>.10);c.to('#33594d',t*.75)      # green tears of the bronze
    h.paint=ph
    j=Part('w_chin',res=.0080,tris=1000);jb=[block((0,-.095,.05),(.115,.075,.125),.030,.0),block((0,-.215,.09),(.070,.060,.060),.014,.02),block((0,-.320,.09),(.050,.055,.045),.012,.03)];j.add(*jb,k=.004);jr=[loop((0,-.265,.09),.062,.056,.013)];j.add(*jr,k=.003);j.rough(lambda P:.5*chip(P));j.paint=mason(jr,seed=6,b='#6f7679')
    # ---- arms of stacked stone
    a=Part('w_arm',res=.0120,tris=1700);AS=[block((.05,-.05,0),(.185,.150,.185),.03,.06),block((.15,-.27,.01),(.120,.110,.125),.022,.08),block((.24,-.45,.03),(.130,.085,.130),.022,.08)];a.add(tube([(0,0,0),(.33,-.60,.06)],[.10,.09]),*AS,k=.006);ar=[loop((.195,-.365,.02),.145,.145,.017,(.0,-.35))];a.add(*ar,k=.004);a.rough(lambda P:chip(P));a.paint=mason(ar,seed=7)
    f=Part('w_hand',res=.0110,tris=2500);fs=[block((.02,-.10,.03),(.115,.125,.115),.024,.05),block((.03,-.33,.06),(.135,.105,.130),.024,.06),block((.02,-.52,.09),(.150,.090,.140),.024,.06),block((.02,-.70,.12),(.150,.105,.085),.026,.04)]
    for i in range(4):x=.02+(i-1.5)*.078;fs+=[block((x,-.875,.145),(.034,.080,.040),.012,.05),block((x*1.02,-1.03,.150),(.031,.075,.036),.012,.07),block((x*1.04,-1.165,.125),(.027,.060,.031),.012,.08)]
    fs+=[block((-.150,-.76,.20),(.036,.080,.040),.012,.25),block((-.165,-.90,.235),(.031,.070,.034),.012,.2)];f.add(tube([(0,.04,0),(.02,-.75,.12)],[.08,.075]),*fs,k=.005);fr=[loop((.025,-.425,.075),.160,.155,.018,(.12,0)),loop((.025,-.215,.045),.135,.135,.015,(.1,0))];f.add(*fr,k=.004);f.rough(lambda P:.38*chip(P));f.paint=mason(fr,seed=8)
    # ---- a torn mantle down its back
    m=Part('w_cloth',res=.0125,tris=2600)
    def man(P):
        x,y,z=P[:,0],P[:,1],P[:,2];t=np.clip(-y/2.2,0,1);w=.66+.34*t;zs=-.30-.30*t-.10*np.cos(x*1.4)*0+(.02+.07*t)*np.sin(x*11+2.2*noise(np.c_[x,y*.6,x*0].astype(np.float32),1.6,2,3))+.16*(x/.8)**2*(1-t*.4);n_=noise(np.c_[x*4.5,x*0,x*0].astype(np.float32),1.,3,5);lo=-2.28+.85*n_+.10*np.sin(x*23);d=np.abs(z-zs)*.72-.0125;d=np.maximum(d,(np.abs(x)-w+.05*np.sin(y*8))*.8);d=np.maximum(d,np.maximum(y-.04,(lo-y)*.6));return np.maximum(d,(.70-noise(np.c_[x,y,x*0].astype(np.float32),4.2,3,9))*-.22+.0*x)
    man.b=(A(-1.05,-2.3,-.85),A(1.05,.08,.12));m.add(man,k=0);m.rough(lambda P:.004*(noise(P,24,2)-.5));m.paint=mason((),[man],seed=9)
    # ---- and a strip of the same cloth in front, under strands that hang from the belt
    v=Part('w_skirt',res=.0120,tris=1500)
    def skt(P):
        x,y,z=P[:,0],P[:,1],P[:,2];t=np.clip(-y/1.1,0,1);zs=.285+.12*t+(.012+.035*t)*np.sin(x*17+2*noise(np.c_[x,y,x*0].astype(np.float32),2,2,7))-.35*x*x;lo=-1.02+.60*noise(np.c_[x*6,x*0,x*0].astype(np.float32),1.,3,12);d=np.abs(z-zs)*.75-.0125;return np.maximum(np.maximum(d,(np.abs(x)-.27-.05*t+.03*np.sin(y*13))*.8),np.maximum(y-.12,(lo-y)*.6))
    skt.b=(A(-.45,-1.1,.05),A(.45,.18,.60));vs=drape(g,(-.36,.06,.16),6,(.09,.02,.10),.62,.015)+drape(g,(.37,.06,.16),6,(.09,.02,.10),.52,.015);v.add(skt,k=0);v.add(*vs,k=.004);v.rough(lambda P:.004*(noise(P,24,2)-.5));v.paint=mason((),[skt]+vs,seed=10)
    return[l,u,q,n,h,j,a,f,m,v]
# ---------- real bones, one piece per joint of the men's skeleton; make.py dresses them like any hero ----------
def bones():
    import json;J=json.load(open('/tmp/h/bones_m.json'));o=[];B=lambda n:(lambda p:np.array([p[0],p[2],-p[1]]))(J['Bip01 '+n][0])
    rg_=lambda P:.0035*(noise(P,22,3)-.5)+.0022*(noise(P*np.array([1,.35,1],np.float32),70,2)-.5)-.003*st(noise(P,60,1),.72,.85)
    def pnt(c):c.base('#94835f','#54432c',9,4);c.to('#4a3824',st(noise(c.P,16,3,4),.5,.72)*.65);c.wear('#d8cba8','#150e08',.6,.95);c.R[:]=.72;c.to('#4d5230',st(c.N[:,1]*.5+noise(c.P,14,3),.85,1.1)*.4)
    def part(n,t,res=.0042):p=Part('Bip01 '+n,res=res,tris=t);p.pad=.02;p.cage=.35;p.rough(rg_);p.paint=pnt;o.append(p);return p
    def long(p,a,b,r,k=.012,bow=(0,0,0)):
        d=b-a;w=np.array(bow);p.add(tube([a+d*t+w*math.sin(t*PI) for t in(0,.08,.25,.5,.75,.92,1)],[r*1.5,r*1.25,r*.8,r*.72,r*.8,r*1.3,r*1.55]),k=k)
    for s,S_ in((1,'L'),(-1,'R')):
        q=lambda n:B(S_+' '+n);X=np.array([s,0,0])
        p=part(S_+' UpperArm',300);long(p,q('UpperArm'),q('Forearm'),.0165);p.add(ell(q('UpperArm')-X*.004,(.026,.026,.026)),k=.012)
        p=part(S_+' Forearm',420);a,b=q('Forearm'),q('Hand');long(p,a+[0,0,.012],b+[0,0,.013],.0105,bow=(s*.006,0,.012));long(p,a+[0,.006,-.012],b+[0,0,-.01],.0105,bow=(0,0,-.01));p.add(ell(a+[0,.012,-.022],(.014,.02,.014)),k=.01)
        p=part(S_+' Hand',360,.0036);h=q('Hand');p.add(ell(h+(q('Finger2')-h)*.12,(.017,.017,.024)),k=.01)
        for f in range(5):
            m=q('Finger%d'%f);long(p,h+(m-h)*(.2 if f else .1),m-(m-h)*.03,.0062,.004)
        for f in range(5):
            e=[q('Finger%d'%f),q('Finger%d1'%f),q('Finger%d2'%f)];e.append(e[2]+(e[2]-e[1])*.85)
            for i in range(3):p=part(S_+' Finger%d%s'%(f,('','1','2')[i]),44,.003);p.pad=.012;long(p,e[i]+(e[i+1]-e[i])*.06,e[i+1]-(e[i+1]-e[i])*.03,.0056-.0006*i,.003)
        p=part(S_+' Clavicle',420);c,u=q('Clavicle'),q('UpperArm');long(p,np.array([s*.018,c[1]+.012,.055]),u+[-s*.02,.03,.0],.0095,bow=(0,.004,.016))
        p.add(ell(u+[-s*.055,-.06,-.078],(.044,.074,.0065),rot(.12,s*.42,s*.2)),k=.006);p.add(tube([u+[-s*.105,.012,-.09],u+[-s*.045,.026,-.075],u+[-s*.0,.03,-.02]],[.006,.009,.012]),k=.008);p.add(ell(u+[-s*.03,-.005,-.01],(.012,.02,.016)),k=.012)
        p=part(S_+' Thigh',420);t,c=q('Thigh'),q('Calf');long(p,t+[s*.022,-.03,0],c+[0,.012,0],.022,bow=(s*.008,0,.012));p.add(tube([t+[-s*.012,.012,0],t+[s*.022,-.02,0]],[.024,.017]),k=.012);p.add(ell(c+[s*.018,.012,-.004],(.02,.024,.028)),ell(c+[-s*.018,.012,-.004],(.02,.024,.028)),k=.012);p.add(ell(c+[0,.012,.036],(.021,.024,.013)),k=.006)
        p=part(S_+' Calf',420);f=q('Foot');long(p,c-[0,.02,0],f+[-s*.008,.012,0],.0185,bow=(0,0,.008));p.add(ell(c-[0,.022,0],(.034,.017,.026)),k=.014);long(p,c+[s*.034,-.04,-.01],f+[s*.026,.0,-.006],.0085)
        p=part(S_+' Foot',420);T0=q('Toe0');p.add(ell(f+[0,-.025,.004],(.021,.022,.032)),ell(f+[0,-.055,-.035],(.02,.026,.034)),ell(f+[0,-.04,.04],(.026,.02,.028)),k=.014)
        for i in range(5):x=(i-2)*.0165;long(p,f+[x*.8,-.045,.055],np.array([T0[0]+x*1.25,.022,T0[2]-.004-abs(i-1.6)*.006]),.0085,.005)
        p=part(S_+' Toe0',300,.0036)
        for i in range(5):x=(i-2)*.0165*1.25;z=T0[2]-abs(i-1.6)*.006;long(p,np.array([T0[0]+x,.021,z]),np.array([T0[0]+x*1.05,.013,z+.05-.004*i]),.0075,.004)
    # hips
    p=part('Pelvis',900);c=B('Pelvis')
    for s in(-1,1):
        p.add(ell(c+[s*.082,.055,-.02],(.068,.072,.0095),rot(.2,s*.75,-s*.3)),k=.01);p.add(tube([c+[s*.035,.10,-.075],c+[s*.09,.128,-.045],c+[s*.128,.098,.012],c+[s*.125,.055,.036]],[.011,.013,.013,.009]),k=.01);p.add(ell(c+[s*.095,-.002,.0],(.026,.028,.026)),k=.014);p.add(tube([c+[s*.09,.0,.02],c+[s*.05,-.02,.052],c+[s*.006,-.03,.058]],[.014,.0105,.014]),tube([c+[s*.088,-.01,-.01],c+[s*.058,-.075,-.012],c+[s*.03,-.06,.03],c+[s*.012,-.036,.054]],[.014,.014,.010,.010]),k=.01)
    p.add(tube([c+[0,.10,-.062],c+[0,.05,-.085],c+[0,-.01,-.088],c+[0,-.045,-.072]],[.036,.03,.018,.006]),k=.014)
    # spine: vertebrae hang on the nearest joint
    line=spline([c+[0,.09,-.05],B('Spine1')+[0,0,-.045],B('Spine2')+[0,0,-.065],B('Neck')+[0,0,-.05],B('Head')+[0,.02,-.022]],240);y0=[('Spine',B('Spine')[1]-.05),('Spine1',B('Spine1')[1]),('Spine2',B('Spine2')[1]-.02),('Neck',B('Neck')[1]-.02),('Head',9)];P={}
    for n,t in(('Spine',420),('Spine1',700),('Spine2',2400),('Neck',300)):P[n]=part(n,t)
    for i in range(23):
        v=line[int(i/22.5*239)];n=[a for a,y in y0 if y<=v[1]+.001] or ['Spine'];z=1-i*.02;P[n[-1]].add(ell(v,(.024*z,.0105,.021*z)),k=.005);P[n[-1]].add(tube([v+[0,0,-.015],v+[0,-.012,-.05*z]],[.008,.0035]),tube([v+[-.036*z,.002,-.02],v+[.036*z,.002,-.02]],[.0055,.0055]),k=.005)
    top=B('Neck')[1]-.045
    for i in range(10):
        w=.138*math.sin(min(1,(i+1.7)/5.4)*PI/2)*(1-.06*max(0,i-6));y=top-i*.0325;d=.098*min(1,.55+i*.115);n='Spine2' if y>B('Spine2')[1]-.03 else 'Spine1'
        for s in(-1,1):
            e=[(s*.016,y+.012,-.082),(s*w*.55,y+.018,-.112),(s*w*.97,y-.012,-.05),(s*w,y-.05,.02)]
            if i<7:e+=[(s*w*.74,y-.075,d*.78),(s*.022,top-.045-i*.021,d*.98)]
            elif i<9:e+=[(s*w*.72,y-.07,d*.72),(s*w*.42,y-.052,d*.92)]
            P[n].add(tube(e,[.0066,.0082,.0082,.0078,.007,.006][:len(e)],26),k=.004)
    P['Spine2'].add(tube([(0,top-.02,.05),(0,top-.08,.088),(0,top-.19,.098)],[.017,.015,.009]),k=.008)
    for j,(x,y,z) in enumerate([(.10,top-.16,.05)]):P['Spine2'].cut(ell((x,y,z),(.03,.022,.05)),.004)       # a gap where a rib is broken
    # the skull
    p=part('Head',2600,.0028);p.D=[lambda P:.4*rg_(P)-.0022*st(-edge(warp(P,14,.012),9),-.03,0)*st(P[:,1],1.72,1.76)];E=lambda x,y,z,*r:ell((x,y,z),r)
    p.add(E(0,1.735,-.012,.071,.079,.092),E(0,1.705,.03,.060,.058,.062),k=.03);p.add(E(0,1.655,.062,.036,.035,.036),k=.02)
    for s in(-1,1):
        p.cut(E(s*.074,1.708,.055,.017,.03,.032),.014);p.add(tube([(s*.012,1.712,.099),(s*.034,1.722,.094),(s*.057,1.706,.068)],[.0045,.0062,.005]),tube([(s*.022,1.655,.092),(s*.05,1.664,.075),(s*.066,1.672,.03),(s*.067,1.68,-.005)],[.007,.009,.0055,.005]),k=.012)
        p.cut(ell((s*.031,1.691,.094),(.0195,.0172,.036),rot(0,-s*.2,-s*.18)),.005);p.cut(E(s*.006,1.654,.10,.006,.0135,.02),.004)
        p.add(tube([(s*.056,1.680,-.004),(s*.051,1.628,.004)],[.007,.0085]),ell((s*.050,1.632,.012),(.0052,.034,.019),rot(-.25,0,0)),tube([(s*.050,1.612,.006),(s*.041,1.589,.058),(s*.015,1.582,.088),(0,1.581,.091)],[.0085,.0095,.0105,.012]),k=.007);p.add(tube([(s*.034,1.6,.068),(s*.014,1.597,.09),(0,1.597,.092)],[.006,.007,.007]),k=.006)
    for i in range(12):
        t=(i-5.5)*.24;x=math.sin(t)*.031;z=.066+math.cos(t)*.0315;p.add(tube([(x*.94,1.636,z-.004),(x,1.621,z+.001)],[.0042,.0031]),k=.002)
        if i not in(3,9):p.add(tube([(x*.94,1.59,z-.006),(x*.97,1.6055,z-.002)],[.0042,.0028]),k=.002)
    def ph(c):
        pnt(c);y,z=c.P[:,1],c.P[:,2];k=np.zeros(len(y))
        for s in(-1,1):k=np.maximum(k,st(-np.linalg.norm((c.P-A(s*.031,1.691,.088))/A(.021,.019,.034),axis=1),-1.08,-.8));k=np.maximum(k,st(-np.linalg.norm((c.P-A(s*.006,1.654,.095))/A(.008,.015,.018),axis=1),-1.1,-.8))
        c.to('#050302',k*.96);t=(np.abs(y-1.612)<.024)&(z>.078);c.to('#a48f5e',t*st(c.c,.0,.6)*.7,.45);c.to('#080403',t*st(-c.w,.2,1.)*.9)
    p.paint=ph;return o
if __name__=='__main__':
    for n in sys.argv[1:]:bake('b_'+n,globals()[n](),size=1536 if n in('treant','helm','tome','weigher') else 1024)
