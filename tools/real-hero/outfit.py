import numpy as np,math
from geo import *
PI=math.pi
def outfit(o,V):
    T=tree(o,V);TB=tree(o,V,(0,));th=np.linspace(-PI,PI,49)
    # wool tunic skirt, with folds
    zs=np.linspace(1.03,.56,13);t=(1.03-zs)/.47
    R0=torso(T,[1.0]*13,th,.014);f=t[:,None]
    R=R0*(1+.42*f**1.1)+f*(.016*np.sin(th*11+.6)+.012*np.sin(th*7))*(.3+f);z=np.repeat(zs[:,None],49,1)+f*.02*np.sin(th*3+1)
    R[:,-1]=R[:,0];z[:,-1]=z[:,0];add('skirt',tpos(R,z,th),'wool_trim',w='skirt',ds=True)
    # lamellar cuirass: high at chest and back, cut out under the arms
    n=20;u=np.linspace(0,1,n);top=1.455-.175*np.exp(-((np.abs(th)-PI/2)/.52)**4);z=(top[None]*(1-u[:,None])+.985*u[:,None])
    RR=torso(T,np.linspace(1.47,.96,30),th,.02,cl=.205);zz=np.linspace(1.47,.96,30)
    R=np.stack([np.interp(-z[:,j],-zz,RR[:,j]) for j in range(49)],1);R+=.012*np.exp(-((z-1.31)/.09)**2)*(np.cos(th)>0);R[-3:]+=np.array([.004,.01,.016])[:,None]
    P=tpos(R,z,th);P=np.concatenate([P,(P[-1]*[.95,.95,1])[None]]);add('cuirass',P,'lamellar',wh=(1.12,.47))
    # cowl around the neck
    zs=np.linspace(1.565,1.425,9);tt=np.linspace(0,1,9)[:,None]
    R=np.array([ring(T,(0,.012,zz_),[(math.sin(a),-math.cos(a),0) for a in th],.16) for zz_ in zs]);R=g1(np.minimum(R,.092+.018*tt),2,axis=1,mode='wrap')+.012+.006*np.sin(tt*PI*5+np.sin(th*2)*1.2)+.02*np.sin(tt*PI);R[:,-1]=R[:,0];z=np.repeat(zs[:,None],49,1)-.03*np.cos(th)*(1-tt)-.02
    add('cowl',tpos(R,z,th,.012),'wool_dark',ds=True)
    # belts
    def band(name,z0,z1,off,paint,tilt=0,amp=0):
        b=np.linspace(0,1,5);R=torso(T,[1.0]*5,th,off)+np.array([-.006,0,.001,0,-.006])[:,None];z=(z0*(1-b)+z1*b)[:,None]+tilt*np.sin(th)[None]+amp*np.cos(th)[None];R[:,-1]=R[:,0];z[:,-1]=z[:,0];return add(name,tpos(R,z,th),paint)
    band('belt',1.045,.965,.05,'belt');band('belt2',.985,.948,.062,'strap',tilt=.028,amp=-.012)
    # hanging leather straps with studs
    b=np.linspace(0,1,7)
    for k,a in enumerate(np.linspace(-PI,PI,15)[:-1]+.224):
        if abs(abs(a))<.05:continue
        w=np.linspace(-.115,.115,3);R0=torso(T,[1.0],a+w,.05,sg=(.01,.01))[0].mean();rr=R0*(1+.30*b)+.012+.006*(k%2)
        add('st%d'%k,np.array([[[rr[i]*math.sin(a+q),-rr[i]*math.cos(a+q)-(.0),.975-.235*b[i]-(.022*(1-abs(q)/.115) if i==6 else 0)] for q in w] for i in range(7)]),'studs',wh=(.062,.25),w='skirt',ds=True,share='studs')
    S,E,H=(.21,.025,1.428),(.416,.019,1.23),(.588,-.081,1.046)
    ang=np.linspace(-PI,PI,25)
    # mail sleeve, bracer with steel splints
    add('mail',limb(TB,S,E,np.linspace(.12,.86,9),ang,.008+np.linspace(0,1,9)**2*.012,(.69,0,.72),cl=.095),'mail',mirror=True,ds=True)
    add('bracer',limb(TB,E,H,np.linspace(.16,.96,9),ang,.007+np.array([.007,.003,0,0,0,0,0,.003,.006]),(.69,0,.72),cl=.075),'leather_lace',mirror=True)
    for k,a in enumerate(np.linspace(-1.35,1.35,5)):
        add('spl%d'%k,limb(TB,E,H,np.linspace(.22,.9,6),a+np.linspace(-.2,.2,4),np.array([.012,.017,.018,.018,.017,.012])[:,None]+np.array([-.005,.001,.001,-.005])[None],(.69,0,.72),cl=.075,sg=(1,.01)),'splint',wh=(.035,.16),mirror=True,share='splint')
    # shoulder: four plates over each other
    a=np.array(E)-np.array(S);a/=np.linalg.norm(a);up=np.array((.62,0,.78));up-=a*(a@up);up/=np.linalg.norm(up);w=np.cross(a,up);C=np.array(S)+[0,-.004,0]
    for k in range(4):
        s=np.linspace(0,1,7);ph=np.linspace(-1,1,17)*(2.0-.12*k)
        s0,s1=(-.095,.03) if k==0 else (-.012+.04*(k-1),.052+.04*(k-1));al=s0+(s1-s0)*s
        r=(.103*np.sqrt(np.clip(1-((s-1)*.86)**2,0,1))+.004) if k==0 else (.094+.013*s-.004*k)
        P=np.array([[C+a*(al[i]-.012*(ph[j]/2)**2)+r[i]*(np.cos(ph[j])*up*1.02+np.sin(ph[j])*w*.98) for j in range(17)] for i in range(7)]);P=lip(P,C+a*al[-1],.012)
        add('pau%d'%k,P,'plate_rose' if k==0 else 'plate',w=('Clav',[.75,.4,.15,.0][k]),mirror=True,wh=(.33,.15) if k==0 else (.36,.075))
    # boots: shaft, fur edge, steel shin plate, straps
    K,F=(.109,-.012,.47),(.117,.018,.06)
    add('shaft',limb(TB,K,F,np.linspace(.0,1,11),ang,.009+.006*np.sin(np.linspace(0,1,11)*PI*9)*.4,(0,-1,0),cl=.1),'leather_wrap',mirror=True)
    add('shin',lip(limb(TB,K,F,np.linspace(-.05,.8,10),np.linspace(-1.15,1.15,11),.022+.012*np.cos(np.linspace(-1.15,1.15,11)*1.3)[None]+np.array([.012,.004]+[0]*7+[.004])[:,None],(0,-1,0),cl=.1),np.array([.11,0,.12]),.01),'plate',mirror=True)
    # cloak
    m,n=15,33;v=np.linspace(0,1,m);uu=np.linspace(-1,1,n);P=np.zeros((m,n,3))
    for i,t in enumerate(v):
        e=t**.75;wd=.20+.17*e;fold=.030*(t**.8)
        x=uu*wd;y=.150+.075*sm(0,.2,t)+.07*sm(.2,.42,t)+.05*t-(.125*np.abs(uu)**2.4)*(1-.5*t)+fold*np.cos(uu*PI*5.0)*(1-.3*np.abs(uu))+fold*.4*np.cos(uu*PI*9+1)
        P[i]=np.stack([x+fold*.5*np.sin(uu*PI*5),y,1.50-.02*np.abs(uu)**2-1.25*t+.02*np.cos(uu*PI*5)*t],1)
    add('cloak',P,'cloak',w='cloak',ds=True,dens=.62)
    # fur mantle: a soft roll, plus tufts (see fur())
    s=np.linspace(-1,1,41);a=s*(PI-.42)+PI;c=np.stack([.182*np.sin(a),.02-.118*np.cos(a),1.468-.012*np.cos(a)*0+.016*np.cos(2*a)],1)
    tt=np.linspace(-PI,PI,11);tan=np.gradient(c,axis=0);tan/=np.linalg.norm(tan,axis=1,keepdims=True);out=np.cross(tan,[0,0,1]);out/=np.linalg.norm(out,axis=1,keepdims=True);upv=np.cross(out,tan)
    if (out[20]@np.array([0,1,0]))<0:out=-out
    rad=.050*(1-np.abs(s)**8*.55);P=c[None]+rad[None,:,None]*(np.cos(tt)[:,None,None]*out*1.35+np.sin(tt)[:,None,None]*upv*.8)-np.array([0,0,1])*(np.cos(tt)[:,None,None]*rad[None,:,None]*.5)
    add('fur',P[::-1],'fur',dens=.7)
    global FUR;FUR=(c,out,upv,rad)
    # clasps and chain
    def disc(name,c,nrm,r,paint,**k):
        c=np.array(c,float);nrm=np.array(nrm,float);nrm/=np.linalg.norm(nrm);x=np.cross([0,0,1.],nrm);x/=np.linalg.norm(x);y=np.cross(nrm,x);g=np.linspace(-1,1,9);Q=[]
        for b in g[::-1]:
            row=[]
            for a in g:
                q=max(abs(a),abs(b));h=math.hypot(a,b) or 1;s=q/h;row.append(c+x*a*s*r+y*b*s*r+nrm*(.35*r*(1-q**3)))
            Q.append(row)
        return add(name,Q,paint,wh=(2*r,2*r),disc=1,**k)
    disc('clasp',(.088,-.128,1.44),(.35,-1,.25),.03,'rosette',mirror=True);disc('buckle',(0,-.225,1.005),(0,-1,0),.046,'rosette')
    # chain between the clasps
    q=np.linspace(-1,1,17);c=np.stack([q*.075,-.152-.012*(1-q*q),1.437-.035*(1-q*q)],1);tt=np.linspace(-PI,PI,6);add('chain',np.array([[c[j]+.0055*np.array([0,math.cos(a),math.sin(a)]) for j in range(17)] for a in tt]),'chain',wh=(.17,.03))
    # pouch
    b=np.linspace(-1,1,9);g=np.linspace(0,1,7);A=-1.0;Rr=.245
    P=np.array([[[ (Rr+.045*(1-abs(q)**4)*math.sin(PI*min(1,.12+t*.88))**.5)*math.sin(A+q*.17),-(Rr+.045*(1-abs(q)**4)*math.sin(PI*min(1,.12+t*.88))**.5)*math.cos(A+q*.17),.965-.115*t] for q in b] for t in g]);add('pouch',P,'pouch',w='pelvis')
    # strap across the chest
    n=30;s=np.linspace(0,1,n);aa=.62-1.35*s;zc=1.44-.42*s;Rm=torso(T,np.linspace(1.47,.96,30),np.linspace(-PI,PI,49),.034,cl=.21);g=[]
    for dz in(-.021,-.007,.007,.021):
        z=zc-dz;R=np.array([Rm[int(round((1.47-z_)/.51*29))][int(round((a_+PI)/(2*PI)*48))] for z_,a_ in zip(z,aa)]);R=g1(R,1.5)+(.0 if abs(dz)>.01 else .003);g.append(np.stack([R*np.sin(aa),-R*np.cos(aa),z],1))
    add('baldric',np.array(g),'strap',wh=(.62,.045))
    sword()
    return PARTS
def sword():
    A=bpy.data.objects['Bip01'];J=lambda n:np.array(A.matrix_world@A.data.bones['Bip01 '+n].head_local)
    k1,k4,h,t1=J('R Finger1'),J('R Finger4'),J('R Hand'),J('R Finger2');d=k1-k4;d/=np.linalg.norm(d);f=t1-h;f/=np.linalg.norm(f);n=np.cross(d,f);n/=np.linalg.norm(n)
    if n@np.array([1,0,-.6])<0:n=-n      # palm side
    d=d-f*.18;d/=np.linalg.norm(d);f=np.cross(n,d);C=(k1+k4)/2*.80+h*.20+n*.030;global SW;SW=(C,d,n)
    E_=lambda q,x,y:C+d*q+f*x+n*y;W_='hand'
    # blade: flat hexagon with a groove, tapering to a point
    L=np.array([.075,.10,.25,.45,.65,.78,.84,.875]);w=np.array([.026,.026,.0245,.0225,.0205,.0175,.0105,.0006]);th=np.array([.0036,.0036,.0034,.003,.0026,.0022,.0016,.0004])
    sec=[(1,0),(.62,1),(.28,.9),(0,.5),(-.28,.9),(-.62,1),(-1,0),(-.62,-1),(-.28,-.9),(0,-.5),(.28,-.9),(.62,-1),(1,0)]
    add('sw_blade',np.array([[E_(l,a*b,e*c) for a,e in sec] for l,b,c in zip(L,w,th)])[::-1],'blade',wh=(.11,.80),w=W_)
    a=np.linspace(-PI,PI,13);q=np.linspace(-1,1,11)
    add('sw_guard',np.array([[E_(.067+.016*x*x+.0085*math.cos(b)*(1-.25*abs(x)),x*.088,.0105*math.sin(b)*(1-.3*abs(x))) for x in q] for b in a]),'bronze',wh=(.18,.055),w=W_)
    z=np.linspace(.062,-.075,9);add('sw_grip',np.array([[E_(y,(.0145+.0018*math.cos(i*1.6))*math.cos(b),(.0115+.0018*math.cos(i*1.6))*math.sin(b)) for b in a] for i,y in enumerate(z)]),'grip',wh=(.085,.14),w=W_)
    p=np.linspace(0,PI,9);add('sw_pommel',np.array([[E_(-.095+.022*math.cos(g),.024*math.sin(g)*math.cos(b),.015*math.sin(g)*math.sin(b)) for b in a] for g in p]),'bronze2',wh=(.12,.06),w=W_)
def fur(rng,n=520):
    """tufts of fur as small cards along the mantle"""
    c,out,upv,rad=FUR;P=[];U=[]
    for i in range(n):
        f=rng.uniform(0,40);j=int(min(39,f));k=f-j;m=lambda A:A[j]*(1-k)+A[j+1]*k;a=rng.uniform(-1.1,2.6);r=m(rad);o_,u_=m(out),m(upv);N=np.cos(a)*o_*1.35+np.sin(a)*u_*.8;p=m(c)+N*r*.86-np.array([0,0,np.cos(a)*r*.5]);N/=np.linalg.norm(N)
        d=N*.55+np.array([0,0,-.75])+o_*.35+rng.normal(0,.22,3);d/=np.linalg.norm(d);x=np.cross(d,N)+rng.normal(0,.25,3);x/=np.linalg.norm(x);L=rng.uniform(.05,.085);w=rng.uniform(.02,.034);q=rng.integers(0,4)
        P.append([p-x*w,p+x*w,p-x*w*1.1+d*L+N*.008,p+x*w*1.1+d*L+N*.008]);U.append([[q/4,1],[(q+1)/4,1],[q/4,0],[(q+1)/4,0]])
    return np.array(P),np.array(U)
