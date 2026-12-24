"""The wardrobe. Every piece is a grid of points (rows, columns) drawn in the men's proportions; `w` says which bones carry it,
`fc` which way is outside, `paint` is a name or (name, colours)."""
import numpy as np,math,bpy
from geo import *
import geo
PI=math.pi;S,E,H=(.21,.025,1.428),(.416,.019,1.23),(.588,-.081,1.046);K_,F_=(.109,-.012,.47),(.117,.018,.06);UP=(.69,0,.72);ang=np.linspace(-PI,PI,25);th=np.linspace(-PI,PI,49)
class Kit:
    def __init__(s,o,V,arm,inv,sex='m'):
        s.sex=sex
        s.o=o;s.a=arm;s.inv=inv;s.V=V;s.T=tree(o,V);s.TB=tree(o,V,(0,));s.TH=tree(o,V,(1,2));s.TS=tree(o,V,(1,));s.fur_=[];s.glow=[]
        hv=np.array(sorted({v for p in o.data.polygons if p.material_index==1 for v in p.vertices}));h=V[hv];s.top=h[h[:,2]>1.6][:,2].max();s.hc=np.array([0,-.01,s.top-.115])
    def add(s,n,P,paint,w,fc='axis',**k):
        p=add(n,P,paint,w=w,**k);p.fc=fc;return p
    # ---- lower body
    def tunic(s,paint,z1=.56,flare=.42,fold=1,name='skirt'):
        zs=np.linspace(1.03,z1,13);t=(1.03-zs)/.47;R0=torso(s.T,[1.0]*13,th,.014);f=t[:,None];R=R0*(1+flare*f**1.1)+fold*f*(.016*np.sin(th*11+.6)+.012*np.sin(th*7))*(.3+f);z=np.repeat(zs[:,None],49,1)+f*.02*np.sin(th*3+1);R[:,-1]=R[:,0];z[:,-1]=z[:,0];s.add(name,tpos(R,z,th),paint,'skirt',ds=True)
    def gown(s,paint,z1=.07,flare=1.0,open_=.0,off=.02,name='gown',folds=9,dens=.62,ragged=0):
        """long skirt; open_ = half width of the slit at the front, in radians, growing towards the hem"""
        m,n=17,73;v=np.linspace(0,1,m);u=np.linspace(-1,1,n);R0=torso(s.T,[1.0],th,off)[0];P=np.zeros((m,n,3))
        for i,t in enumerate(v):
            gap=open_*sm(.05,.75,t)+(.02 if open_ else 0);a=u*(PI-gap)+PI;a0=(a+PI)%(2*PI)-PI;r=np.interp(a0,th,R0);z=1.035-(1.035-z1)*t;k=t**.85
            f=k*(.030*np.cos(u*PI*folds)+.014*np.cos(u*PI*folds*1.7+1))*(1-.4*np.exp(-((np.abs(u)-1)/.05)**2) if open_ else 1);r=r*(1-.12*sm(.1,.0,t))+.16*flare*k+.07*flare*k*(-np.cos(a0))*-1*(np.cos(a0)<0)+f
            P[i]=np.stack([r*np.sin(a0)*1.02,-r*np.cos(a0),z+.02*k*np.cos(u*PI*folds)*.6+ragged*t**6*.05*np.sin(u*37)+0*a0],1)
        if not open_:P[:,-1]=P[:,0]
        s.add(name,P,paint,'gown',ds=True,dens=dens)
    # ---- trunk
    def cuirass(s,paint,off=.02,bulge=.012,low=.985,high=1.455,cut=.175):
        n=20;u=np.linspace(0,1,n);top=high-cut*np.exp(-((np.abs(th)-PI/2)/.52)**4);z=(top[None]*(1-u[:,None])+low*u[:,None]);zz=np.linspace(1.47,.96,30);RR=torso(s.T,zz,th,off,cl=.205)
        R=np.stack([np.interp(-z[:,j],-zz,RR[:,j]) for j in range(49)],1);R+=bulge*np.exp(-((z-1.31)/.09)**2)*(np.cos(th)>0);R[-3:]+=np.array([.004,.01,.016])[:,None];P=tpos(R,z,th);P=np.concatenate([P,(P[-1]*[.95,.95,1])[None]]);s.add('cuirass',P,paint,'trunk',wh=(1.12,.47))
    def cowl(s,paint,z0=1.565,z1=1.425,thick=1,r=.092):
        zs=np.linspace(z0,z1,9);tt=np.linspace(0,1,9)[:,None];R=np.array([ring(s.T,(0,.012,q),[(math.sin(a),-math.cos(a),0) for a in th],.16) for q in zs]);R=g1(np.minimum(R,r+.018*tt),2,axis=1,mode='wrap')+.012+thick*(.006*np.sin(tt*PI*5+np.sin(th*2)*1.2)+.02*np.sin(tt*PI));R[:,-1]=R[:,0];z=np.repeat(zs[:,None],49,1)-.03*np.cos(th)*(1-tt)-.02;s.add('cowl',tpos(R,z,th,.012),paint,'cowl',ds=True)
    def collar(s,paint,h=.09,flare=.05):
        """standing collar, open at the throat"""
        t=np.linspace(0,1,7)[:,None];a=np.linspace(-PI+.0,PI,41);a=np.linspace(.75,2*PI-.75,41);R=np.array([ring(s.T,(0,.012,q),[(math.sin(x),-math.cos(x),0) for x in a],.13) for q in np.linspace(1.44,1.50,7)]);R=g1(np.minimum(R,.115),2,axis=1)+.014+flare*t**1.5*(1-.4*np.abs(np.linspace(-1,1,41)));z=1.445+(h*(1-.45*np.abs(np.linspace(-1,1,41))**3))*t+.02*(1-np.cos(a))*.5;P=np.stack([R*np.sin(a),.012-R*np.cos(a),z],2)[::-1];s.add('collar',P,paint,'cowl',ds=True)
    def yoke(s,paint,z1=1.33,off=.03):
        """short shoulder cape"""
        n=9;t=np.linspace(0,1,n);a=th;P=[]
        for q in t:
            z=1.49-(1.49-z1)*q**1.7;r=.10+.145*q**.8;ry=.095+.075*q;e=np.hypot(r*np.sin(a)*1.02,ry*np.cos(a));b=torso(s.T,[min(z,1.45)],a,off,cl=.235,sg=(.01,1.5))[0];e=np.maximum(e,b*sm(0,.25,q));P.append(np.stack([e*np.sin(a),.02*(1-q)-e*np.cos(a),z-.02*np.cos(a)*(1-q)+.008*q*np.sin(a*11)],1))
        s.add('yoke',np.array(P),paint,'yoke',ds=True)
    def band(s,name,z0,z1,off,paint,tilt=0,amp=0):
        b=np.linspace(0,1,5);R=torso(s.T,[1.0]*5,th,off)+np.array([-.006,0,.001,0,-.006])[:,None];z=(z0*(1-b)+z1*b)[:,None]+tilt*np.sin(th)[None]+amp*np.cos(th)[None];R[:,-1]=R[:,0];z[:,-1]=z[:,0];s.add(name,tpos(R,z,th),paint,'belt')
    def belts(s,main='belt',second='strap',buckle='rosette',off=None):
        off=off or(.050 if s.sex=='m' else .038)
        s.band('belt',1.045,.965,off,main)
        if second:s.band('belt2',.985,.948,off+.012,second,tilt=.028,amp=-.012)
        if buckle:s.disc('buckle',(0,-.225 if s.sex=='m' else -torso(s.T,[1.0],th,off)[0][24]-.004,1.005),(0,-1,0),.046,buckle,'belt')
    def straps(s,paint='studs',L=.235,skip=()):
        b=np.linspace(0,1,7)
        for k,a in enumerate(np.linspace(-PI,PI,15)[:-1]+.224):
            if k in skip:continue
            w=np.linspace(-.115,.115,3);r0=torso(s.T,[1.0],a+w,.05,sg=(.01,.01))[0].mean();rr=r0*(1+.30*b)+.012+.006*(k%2);s.add('st%d'%k,np.array([[[rr[i]*math.sin(a+q),-rr[i]*math.cos(a+q),.975-L*b[i]-(.022*(1-abs(q)/.115) if i==6 else 0)] for q in w] for i in range(7)]),paint,'skirt',wh=(.062,L+.015),ds=True,share='studs')
    def tassets(s,paint,L=.26,az=(.75,1.5,-.75,-1.5),name='tas'):
        """plates or leaves hanging over the hips"""
        b=np.linspace(0,1,8)
        for k,a in enumerate(az):
            w=np.linspace(-1,1,7);r0=torso(s.T,[1.0],a+w*.3,.05,sg=(.01,.01))[0].mean();P=[]
            for i,t in enumerate(b):
                wd=.27*math.sin(PI*(.35+.62*t))**.7+.01;rr=r0*(1+.27*t)+.022;P.append([[ (rr+.014*(1-q*q))*math.sin(a+q*wd),-(rr+.014*(1-q*q))*math.cos(a+q*wd),.985-L*t-.02*(1-abs(q))*t] for q in w])
            s.add(f'{name}{k}',np.array(P),paint,'skirt',wh=(.15,L),ds=True,share=name)
    # ---- arms
    def sleeve(s,paint,t0=.0,t1=.9,off=.008,grow=.012,name='mail',cl=.095):
        P=limb(s.TB,S,E,np.linspace(t0,t1,9),ang,off+np.linspace(0,1,9)**2*grow,UP,cl=cl);a=np.array(E)-np.array(S);a/=np.linalg.norm(a);c=P[0].mean(0)
        # a rounded shoulder, so the sleeve never ends in an open tube
        P=np.concatenate([np.array([c+(P[0]-c)*q-a*d for d,q in((.108,.0),(.103,.42),(.085,.78),(.050,.98))]),P]);s.add(name,P,paint,'uparm','limb',mirror=True,ds=True)
    def forearm(s,paint,name='bracer',t0=.16,t1=.96,off=.007,w='fore'):s.add(name,limb(s.TB,E,H,np.linspace(t0,t1,9),ang,off+np.array([.007,.003,0,0,0,0,0,.003,.006]),UP,cl=.075),paint,w,'limb',mirror=True)
    def bell(s,paint,L=.24,t0=.05):
        """wide sleeve that hangs from the wrist"""
        ts=np.linspace(t0,1.02,10);P=limb(s.TB,E,H,ts,ang,.008+.004*ts,UP,cl=.075);q=np.linspace(0,1,10)[:,None]**2.0;c=P.mean(1,keepdims=True);low=np.clip(-(P[...,2]-c[...,2])/.05,0,1);P=c+(P-c)*(1+.55*q[...,None]);P[...,2]-=q*L*low;P[...,0]-=q*L*.35*low;s.add('bell',P,paint,'fore','limb',mirror=True,ds=True)
    def splints(s,paint='splint'):
        for k,a in enumerate(np.linspace(-1.35,1.35,5)):s.add('spl%d'%k,limb(s.TB,E,H,np.linspace(.22,.9,6),a+np.linspace(-.2,.2,4),np.array([.012,.017,.018,.018,.017,.012])[:,None]+np.array([-.005,.001,.001,-.005])[None],UP,cl=.075,sg=(1,.01)),paint,'fore','limb',wh=(.035,.16),mirror=True,share='splint')
    def shoulders(s,top='plate_rose',paint='plate',n=4,k0=1.,spike=0):
        a=np.array(E)-np.array(S);a/=np.linalg.norm(a);up=np.array((.62,0,.78));up-=a*(a@up);up/=np.linalg.norm(up);w=np.cross(a,up);C=np.array(S)+[0,-.004,0]
        for k in range(n):
            q=np.linspace(0,1,7);ph=np.linspace(-1,1,17)*(2.0-.12*k);s0,s1=(-.095,.03) if k==0 else (-.012+.04*(k-1),.052+.04*(k-1));al=s0+(s1-s0)*q;r=((.103*np.sqrt(np.clip(1-((q-1)*.86)**2,0,1))+.004) if k==0 else (.094+.013*q-.004*k))*k0
            P=np.array([[C+a*(al[i]-.012*(ph[j]/2)**2)+(r[i]+spike*q[i]**2*math.exp(-(ph[j]/.22)**2))*(np.cos(ph[j])*up*1.02+np.sin(ph[j])*w*.98) for j in range(17)] for i in range(7)]);P=lip(P,C+a*al[-1],.012);s.add('pau%d'%k,P,top if k==0 else paint,('Clav',[.75,.4,.15,.0][k]),'limb',mirror=True,wh=(.33,.15) if k==0 else (.36,.075),share='pau' if k else 'pau0')
    # ---- legs
    def boots(s,paint='leather_wrap',shin='plate',off=.009):
        s.add('shaft',limb(s.TB,K_,F_,np.linspace(0,1,11),ang,off+.006*np.sin(np.linspace(0,1,11)*PI*9)*.4,(0,-1,0),cl=.1),paint,'calf','limb',mirror=True)
        if shin:s.add('shin',lip(limb(s.TB,K_,F_,np.linspace(-.05,.8,10),np.linspace(-1.15,1.15,11),.022+.012*np.cos(np.linspace(-1.15,1.15,11)*1.3)[None]+np.array([.012,.004]+[0]*7+[.004])[:,None],(0,-1,0),cl=.1),np.array([.11,0,.12]),.01),shin,'calf','limb',mirror=True)
    # ---- back
    def cloak(s,paint='cloak',L=1.25,wide=1.,ragged=0,top=1.50):
        m,n=15,33;uu=np.linspace(-1,1,n);P=np.zeros((m,n,3))
        for i,t in enumerate(np.linspace(0,1,m)):
            e=t**.75;wd=.20+.17*e*wide;f=.030*(t**.8);x=uu*wd;y=.150+.075*sm(0,.2,t)+.07*sm(.2,.42,t)+.05*t-(.125*np.abs(uu)**2.4)*(1-.5*t)+f*np.cos(uu*PI*5.0)*(1-.3*np.abs(uu))+f*.4*np.cos(uu*PI*9+1);P[i]=np.stack([x+f*.5*np.sin(uu*PI*5),y,top-.02*np.abs(uu)**2-L*t+.02*np.cos(uu*PI*5)*t+ragged*t**8*.06*np.sin(uu*29)],1)
        s.add('cloak',P,paint,'cloak',ds=True,dens=.62);s.has_cloak=1
    def mantle(s,n=520,rad=.05,L=1.):
        q=np.linspace(-1,1,41);a=q*(PI-.42)+PI;c=np.stack([.182*np.sin(a),.02-.118*np.cos(a),1.468+.016*np.cos(2*a)],1);tt=np.linspace(-PI,PI,11);tan=np.gradient(c,axis=0);tan/=np.linalg.norm(tan,axis=1,keepdims=True);out=np.cross(tan,[0,0,1]);out/=np.linalg.norm(out,axis=1,keepdims=True);upv=np.cross(out,tan)
        if out[20]@np.array([0,1,0])<0:out=-out
        r=rad*(1-np.abs(q)**8*.55);P=c[None]+r[None,:,None]*(np.cos(tt)[:,None,None]*out*1.35+np.sin(tt)[:,None,None]*upv*.8)-np.array([0,0,1])*(np.cos(tt)[:,None,None]*r[None,:,None]*.5);s.add('fur',P[::-1],'fur','furw','own0',dens=.7);rng=np.random.default_rng(3);A=lambda X,j,k:X[j]*(1-k)+X[j+1]*k
        for i in range(n):
            f=rng.uniform(0,40);j=int(min(39,f));k=f-j;b=rng.uniform(-1.1,2.6);r_=A(r,j,k);o_,u_=A(out,j,k),A(upv,j,k);N=np.cos(b)*o_*1.35+np.sin(b)*u_*.8;p=A(c,j,k)+N*r_*.86-np.array([0,0,np.cos(b)*r_*.5]);N/=np.linalg.norm(N);d=N*.55+np.array([0,0,-.75])+o_*.35+rng.normal(0,.22,3);d/=np.linalg.norm(d);x=np.cross(d,N)+rng.normal(0,.25,3);x/=np.linalg.norm(x);l=rng.uniform(.05,.085)*L;w=rng.uniform(.02,.034);g=rng.integers(0,4)
            s.fur_.append((np.array([p-x*w,p+x*w,p-x*w*1.1+d*l+N*.008,p+x*w*1.1+d*l+N*.008]),np.array([[g/4,1],[(g+1)/4,1],[g/4,.67],[(g+1)/4,.67]]),'furw'))
    # ---- small things
    def disc(s,name,c,nrm,r,paint,w,bulge=.35,mirror=False,n=9,wh=None,**kw):
        c=np.array(c,float);nrm=np.array(nrm,float);nrm/=np.linalg.norm(nrm);x=np.cross([0,0,1.],nrm);x/=np.linalg.norm(x);y=np.cross(nrm,x);g=np.linspace(-1,1,n);Q=[]
        for b in g[::-1]:
            row=[]
            for a in g:q=max(abs(a),abs(b));h=math.hypot(a,b) or 1;k=q/h;row.append(c+x*a*k*r+y*b*k*r+nrm*(bulge*r*(1-q**3)))
            Q.append(row)
        s.add(name,Q,paint,w,tuple(nrm),wh=wh or(2*r,2*r),mirror=mirror,**kw)
    def clasps(s,paint='rosette',chain='chain'):
        s.disc('clasp',(.088,-.128,1.44),(.35,-1,.25),.03,paint,'chest',mirror=True)
        if chain:q=np.linspace(-1,1,17);c=np.stack([q*.075,-.152-.012*(1-q*q),1.437-.035*(1-q*q)],1);tt=np.linspace(-PI,PI,6);s.add('chain',np.array([[c[j]+.0055*np.array([0,math.cos(a),math.sin(a)]) for j in range(17)] for a in tt]),chain,'chest','own0',wh=(.17,.03))
    def pouch(s,A=-1.0,paint='pouch',name='pouch'):
        b=np.linspace(-1,1,9);g=np.linspace(0,1,7);R=.245;f=lambda q,t:R+.045*(1-abs(q)**4)*math.sin(PI*min(1,.12+t*.88))**.5;s.add(name,np.array([[[f(q,t)*math.sin(A+q*.17),-f(q,t)*math.cos(A+q*.17),.965-.115*t] for q in b] for t in g]),paint,'pelvis',share='pouch')
    def baldric(s,paint='strap'):
        n=30;q=np.linspace(0,1,n);aa=.62-1.35*q;zc=1.44-.42*q;Rm=torso(s.T,np.linspace(1.47,.96,30),th,.034,cl=.21);g=[]
        for dz in(-.021,-.007,.007,.021):z=zc-dz;R=np.array([Rm[int(round((1.47-z_)/.51*29))][int(round((a_+PI)/(2*PI)*48))] for z_,a_ in zip(z,aa)]);R=g1(R,1.5)+(0 if abs(dz)>.01 else .003);g.append(np.stack([R*np.sin(aa),-R*np.cos(aa),z],1))
        s.add('baldric',np.array(g),paint,'trunk',wh=(.62,.045))
    def sash(s,paint):
        """long cloth ends hanging from the belt"""
        for k,(a,L) in enumerate(((.42,.46),(.62,.38))):t=np.linspace(0,1,10);r0=torso(s.T,[1.0],np.array([a,a+.01]),.06,sg=(.01,.01))[0].mean();s.add('sash%d'%k,np.array([[[(r0+.05*q+.008*math.sin(q*9+x*2))*math.sin(a+x*(.10+.05*q)),-(r0+.05*q+.008*math.sin(q*9+x*2))*math.cos(a+x*(.10+.05*q)),1.0-L*q] for x in np.linspace(-1,1,5)] for q in t]),paint,'skirt',ds=True,share='sash')
    # ---- head
    def skull(s,az,pol,off,T=None,cl=.2,smooth=1.,over=0):
        """distance rings round the head: az 0 = face, pol 0 = crown"""
        T=T or s.TH;az,pol=np.broadcast_arrays(az,pol);R=np.zeros(az.shape)
        for i in np.ndindex(az.shape):
            d=Vector((math.sin(pol[i])*math.sin(az[i]),-math.sin(pol[i])*math.cos(az[i]),math.cos(pol[i])));h=T.ray_cast(Vector(s.hc)+d*.4,-d);R[i]=.4-h[3] if h[0] is not None else .1
        R=np.clip(R,.07,cl);R0=R;R=g1(g1(R,smooth,axis=0,mode='nearest'),smooth,axis=1,mode='nearest');R=(g1(g1(np.maximum(R,R0),.6,axis=0,mode='nearest'),.6,axis=1,mode='nearest') if over else R)+off;return s.hc+np.stack([np.sin(pol)*np.sin(az),-np.sin(pol)*np.cos(az),np.cos(pol)],2)*R[...,None]
    def crown(s,paint='gold',h=.055,spikes=9,pol=1.02,tilt=.16,gem=None,off=.006):
        n=spikes*8+1;az=np.linspace(-PI,PI,n)[None];p=(pol+tilt*np.cos(az+PI)*-.0+.10*(1-np.cos(az))*.5*0+np.zeros((2,1)));base=s.skull(np.repeat(az,2,0),np.repeat(pol-.12*np.cos(az),2,0),off,smooth=2.)[0];f=np.abs(((np.linspace(0,spikes,n)+.5)%1)-.5)*2;f=f**1.6*(1+.55*np.cos(az[0])*(np.cos(az[0])>0));out=base-s.hc;out[:,2]=0;out/=np.linalg.norm(out,axis=1,keepdims=True)
        P=np.array([base+np.outer(-.012+.030*t+(h*f+.006)*max(0,t-.4)/.6,[0,0,1.])+out*(.0+.010*t) for t in(0,.4,.7,1)])[::-1];s.add('crown',P,paint,'head','axis0',ds=True,wh=(.62,.075))
        if gem:
            c=base[n//2]+[0,-.006,.012];s.gem(c,(0,-1,.1),.011,gem,'head')
    def circlet(s,paint='gold',gem=None,pol=1.08):
        az=np.linspace(-PI,PI,49)[None];b=s.skull(np.repeat(az,2,0),np.repeat(pol-.16*np.cos(az),2,0),.004,smooth=2.)[0];o_=b-s.hc;o_/=np.linalg.norm(o_,axis=1,keepdims=True);s.add('circlet',np.array([b+[0,0,.007],b+o_*.004+[0,0,.003],b+o_*.004-[0,0,.003],b-[0,0,.007]]),paint,'head','axis0',wh=(.6,.03),ds=True)
        if gem:s.gem(b[24]+[0,-.005,-.004],(0,-1,.1),.012,gem,'head')
    def gem(s,c,n,r,col,w):
        """a lit crystal: its own glowing piece"""
        c=np.array(c,float);n=np.array(n,float);n/=np.linalg.norm(n);x=np.cross(n,[.3,.2,.9]);x/=np.linalg.norm(x);y=np.cross(n,x);a=np.linspace(0,2*PI,7)[:-1];R=[c+n*r*.9]+[c+(x*math.cos(q)+y*math.sin(q))*r+n*r*.2 for q in a]+[c-n*r*.6];f=[[0,1+i,1+(i+1)%6] for i in range(6)]+[[7,1+(i+1)%6,1+i] for i in range(6)];s.glow.append((np.array(R),f,col,w))
    def shard(s,c,d,L,r,col,w):
        c=np.array(c,float);d=np.array(d,float);d/=np.linalg.norm(d);x=np.cross(d,[.31,.7,.2]);x/=np.linalg.norm(x);y=np.cross(d,x);a=np.linspace(0,2*PI,7)[:-1];R=[c-d*L*.35]+[c+(x*math.cos(q)+y*math.sin(q))*r*(1+.15*math.sin(q*3)) for q in a]+[c+d*L*.35+(x*math.cos(q+.3)+y*math.sin(q+.3))*r*.75 for q in a]+[c+d*L*.75];f=[[0,1+(i+1)%6,1+i] for i in range(6)]+[[1+i,1+(i+1)%6,7+(i+1)%6] for i in range(6)]+[[1+i,7+(i+1)%6,7+i] for i in range(6)]+[[13,7+i,7+(i+1)%6] for i in range(6)];s.glow.append((np.array(R),f,col,w))
    def hood(s,paint,deep=.03,peak=.03):
        """deep: how far it reaches past the forehead"""
        n=33;m=13;ar=np.linspace(-1,1,n);P=np.zeros((m,n,3));hc=s.hc
        for i,t in enumerate(np.linspace(0,1,m)):
            y=hc[1]-.108-deep+t*(.255+deep);c=math.sqrt(max(0,1-max(0,(t-.45)/.62)**2.3));wx=(.103+.018*math.sin(t*PI))*max(.25,c);wz=(.142+peak*(1-t)**2)*max(.2,c)
            for j,a in enumerate(ar):
                q=a*2.45;x=wx*math.sin(q);z=hc[2]-.012+wz*math.cos(q);dn=max(0,abs(a)-.62)/.38;
                if dn>0:z-=.115*dn**1.0*(1-.25*t);x=math.copysign(max(abs(x),.082+.03*dn),x)
                x*=1-t**6
                P[i,j]=[x,y-.022*dn*(1-t)*0+.025*dn*(1-t)+.010*math.sin(a*9+t*5)*t,z+.004*math.sin(a*14)]
        P=np.concatenate([(P[0]+[0,.014,-.0]-np.stack([ar*0,ar*0,np.cos(ar*2.45)*.012],1)-np.stack([np.sin(ar*2.45)*.010,ar*0,ar*0],1))[None],P]);s.add('hood',P,paint,'hood','head',ds=True)
    def mask(s,paint):
        az=np.linspace(-1.75,1.75,33);pol=np.linspace(1.72,2.62,14);A,B=np.meshgrid(az,pol);B=B-.07*np.exp(-(A/.3)**2)*(1-(B-1.72)/.9);s.add('mask',s.skull(A,B,.009,T=s.TS,cl=.17,smooth=1.1,over=1),paint,'head','head',ds=True)
    def hat(s,paint,band='strap',h=.36,brim=.17,bend=1.):
        c=s.hc+[0,.012,.052];a=np.linspace(-PI,PI,37);rx,ry=.098,.118;rows=[]
        for t in np.linspace(1,0,6):k=1+brim/.10*t;rows.append(np.stack([c[0]+rx*k*np.sin(a),c[1]-ry*k*np.cos(a),c[2]-.055*t**1.5+.028*t*np.sin(a*2+.6)+.014*t*np.sin(a*5)],1))
        s.add('brim',np.array(rows)[::-1],paint,'head',(0,0,1),ds=True);rows=[];c2=c.copy()
        for t in np.linspace(0,1,14):
            r=(1-t)**.82;q=np.array([.03*math.sin(t*5)*bend*t+.05*bend*max(0,t-.45)**1.5*2,.15*bend*max(0,t-.3)**1.4*1.9,h*t*(1-.22*max(0,t-.5)*bend)]);cr=1+.045*np.sin(t*38);rows.append(np.stack([c[0]+q[0]+rx*1.02*r*cr*np.sin(a),c[1]+q[1]-ry*1.02*r*cr*np.cos(a),c[2]+q[2]+.012*np.sin(a*2+t*7)*t],1))
        s.add('cone',np.array(rows)[::-1],paint,'head','own1',ds=True)
        b=np.linspace(0,1,4);s.add('hband',np.array([np.stack([c[0]+rx*(1.05-.10*t)*np.sin(a),c[1]-ry*(1.05-.10*t)*np.cos(a),c[2]+.004+.034*t+0*a],1) for t in b[::-1]]),band,'head','axis0',ds=True)
    def helm(s,paint='helm',crest=None,horn=None,mail='mail'):
        """closed at the sides, open for the eyes and mouth"""
        A,B=np.meshgrid(np.linspace(-PI,PI,41),np.linspace(.02,1.30,12));B=B*(1-.0*A);f=s.skull(A,B*(1+.10*(1-np.cos(A))*.5),.020,T=s.TS,cl=.15,smooth=1.4);f[:,-1]=f[:,0];s.add('dome',f,paint,'head','head',ds=True,wh=(.62,.2))
        A,B=np.meshgrid(np.linspace(.62,2*PI-.62,33),np.linspace(1.22,2.25,9));fr=np.exp(-((A-PI)/2.0)**8);s.add('cheeks',s.skull(A,B,.026,T=s.TS,cl=.15,smooth=1.4),paint,'head','head',ds=True,wh=(.55,.16))
        A,B=np.meshgrid(np.linspace(-.10,.10,5),np.linspace(1.18,1.80,8));P=s.skull(A,B,.018,T=s.TS,cl=.17,smooth=.6);P[...,1]-=.010*np.cos(np.linspace(-1,1,5)*PI/2)[None];s.add('nasal',P,paint,'head','head',ds=True,wh=(.04,.10))
        A,B=np.meshgrid(np.linspace(-1.15,1.15,25),np.linspace(1.12,1.30,5));P=s.skull(A,B,.027,T=s.TS,cl=.16,smooth=1.2);s.add('brow',P,'bronze','head','head',ds=True,wh=(.3,.05))
        if horn:
            for q in(1,):
                t=np.linspace(0,1,13);p0=s.hc+[.085,-.01,.075];c=np.stack([p0[0]+.10*np.sin(t*1.5),p0[1]+.05*t+.06*t**2,p0[2]+.02*t+.17*t**1.8],1);tan=np.gradient(c,axis=0);tan/=np.linalg.norm(tan,axis=1,keepdims=True);u=np.cross(tan,[0,1,0]);u/=np.linalg.norm(u,axis=1,keepdims=True);v=np.cross(tan,u);r=.020*(1-t)**.75+.001;a=np.linspace(-PI,PI,11);s.add('horn',np.array([[c[i]+r[i]*(math.cos(x)*u[i]+math.sin(x)*v[i]) for x in a] for i in range(13)])[::-1],horn,'head','own1',mirror=True)
        if mail:A,B=np.meshgrid(np.linspace(.75,2*PI-.75,33),np.linspace(0,1,7));a=A;r=.098+.05*B**1.4;s.add('aven',np.stack([r*np.sin(a)*1.02,.012-r*np.cos(a)*1.05,s.hc[2]-.075-.135*B],2),mail,'hoodlow','axis',ds=True)
    # ---- weapons, held in the right hand
    def grip(s):
        J=lambda n:np.array(s.a.matrix_world@s.a.data.bones['Bip01 '+n].head_local);k1,k4,h,t1=J('R Finger1'),J('R Finger4'),J('R Hand'),J('R Finger2');d=k1-k4;d/=np.linalg.norm(d);f=t1-h;f/=np.linalg.norm(f);n=np.cross(d,f);n/=np.linalg.norm(n)
        if n@np.array([1,0,-.6])<0:n=-n
        d=d-f*.18;d/=np.linalg.norm(d);f=np.cross(n,d);C=(k1+k4)/2*.80+h*.20+n*.030;s.SW=(C,d,n);return lambda q,x,y:C+d*q+f*x+n*y
    def rod(s,name,G,q0,q1,r,paint,wig=0,n=26,wh=None,sq=1.):
        a=np.linspace(-PI,PI,11);t=np.linspace(0,1,n);R=r(t) if callable(r) else np.full(n,r);s.add(name,np.array([[G(q1+(q0-q1)*k,wig*math.sin(k*11)*(1-math.exp(-((q1+(q0-q1)*k)/.10)**2))+R[i]*math.cos(b),wig*.7*math.cos(k*8+1)*(1-math.exp(-((q1+(q0-q1)*k)/.10)**2))+R[i]*sq*math.sin(b)) for b in a] for i,k in enumerate(t)]),paint,'hand','own1',wh=wh)
    def sword(s,L=.80,wide=1.,blade='blade',guard='bronze',G=None,pre='sw',w='hand'):
        G=G or s.grip();l=.075+(np.array([.075,.10,.25,.45,.65,.78,.84,.875])-.075)*L/.80;wd=np.array([.026,.026,.0245,.0225,.0205,.0175,.0105,.0006])*wide;t=np.array([.0036,.0036,.0034,.003,.0026,.0022,.0016,.0004]);sec=[(1,0),(.62,1),(.28,.9),(0,.5),(-.28,.9),(-.62,1),(-1,0),(-.62,-1),(-.28,-.9),(0,-.5),(.28,-.9),(.62,-1),(1,0)]
        s.add(pre+'_blade',np.array([[G(k,a*b,e*c) for a,e in sec] for k,b,c in zip(l,wd,t)])[::-1],blade,w,'own1',wh=(.11,L),share='sw_blade');a=np.linspace(-PI,PI,13);q=np.linspace(-1,1,11)
        s.add(pre+'_guard',np.array([[G(.067+.016*x*x+.0085*math.cos(b)*(1-.25*abs(x)),x*.088*min(1,L/.6),.0105*math.sin(b)*(1-.3*abs(x))) for x in q] for b in a]),guard,w,'own0',wh=(.18,.055),share='sw_guard');z=np.linspace(.062,-.075,9);s.add(pre+'_grip',np.array([[G(y,(.0145+.0018*math.cos(i*1.6))*math.cos(b),(.0115+.0018*math.cos(i*1.6))*math.sin(b)) for b in a] for i,y in enumerate(z)]),'grip',w,'own1',wh=(.085,.14),share='sw_grip')
        p=np.linspace(0,PI,9);s.add(pre+'_pommel',np.array([[G(-.095+.022*math.cos(g),.024*math.sin(g)*math.cos(b),.015*math.sin(g)*math.sin(b)) for b in a] for g in p]),'bronze2',w,'own1',wh=(.12,.06),share='sw_pommel')
    def staff(s,gem,q0=-.80,q1=.80,wig=.012,claw=4,paint='wood',size=1.):
        G=s.grip();s.rod('sw_shaft',G,q0,q1,lambda t:.0135+.004*(1-t)+.0014*np.sin(t*40),paint,wig,n=40,wh=(.09,q1-q0));s.rod('sw_wrap',G,-.07,.08,.0185,'wrap',0,8,wh=(.11,.15));e=q1+.03
        ph=lambda k:wig*math.sin(0);bx,by=wig*0,wig*.7*math.cos(1)
        for k in range(claw):
            a0=k*2*PI/claw;t=np.linspace(0,1,11);o_=.012+.058*size*np.sin(t*2.35)**1.;l=q1-.03+.19*size*t;r=.0085*(1-t)**.6+.0015;b=np.linspace(-PI,PI,8);tw=a0+t*1.1;s.add('sw_claw%d'%k,np.array([[G(l[i]+r[i]*math.sin(x)*.4,bx+(o_[i]+r[i]*math.cos(x))*math.cos(tw[i])-r[i]*math.sin(x)*math.sin(tw[i]),by+(o_[i]+r[i]*math.cos(x))*math.sin(tw[i])+r[i]*math.sin(x)*math.cos(tw[i])) for x in b] for i in range(11)])[::-1],paint,'hand','own1',share='sw_claw',wh=(.05,.2))
        c=G(q1+.075*size,bx,by);d=s.SW[1];s.shard(c,d,.10*size,.021*size,gem,'hand')
    def sceptre(s,gem,paint='bronze',q1=.30):s.staff(gem,-.16,q1,.0,5,paint,.62)
    def axe(s,L=.62):
        G=s.grip();s.rod('sw_shaft',G,-.20,L,lambda t:.0135+.004*np.cos(t*5)**2,'wood',.003,n=26,wh=(.09,L+.2),sq=.75);s.rod('sw_wrap',G,-.09,.10,.0185,'wrap',0,8,wh=(.11,.19));x=np.linspace(0,1,12)
        for sd in(1,-1):
            P=np.array([[G(L-.055+v*(.030+.080*k**1.7)+.018*k-.012*(1-v*v)*0,-(.012+.165*k)+.020*v*v*k*1.0,sd*(.013*(1-k)**1.1+.0006)*(1-.25*v*v)) for k in x[::-1]] for v in np.linspace(1,-1,9)]);s.add('sw_head%d'%(sd>0),P,'axe','hand',tuple(s.SW[2]*sd),wh=(.17,.18),share='sw_head')
        s.rod('sw_eye',G,L-.095,L-.015,.022,'steel',0,5,wh=(.13,.08))
    def shield(s,paint='shield',r=.31):
        """carried on the left forearm"""
        A,B=np.array(E),np.array(H);c=(A*.42+B*.58);d=(B-A)/np.linalg.norm(B-A);n=np.array((.72,-.12,.68));n-=d*(n@d);n/=np.linalg.norm(n);s.disc('shield',c+n*.062,n,r,paint,'lfore',bulge=.13,n=17,wh=(.6,.6));s.disc('sback',c+n*.058,n,r*.985,'wood','lfore',bulge=.10,n=9,wh=(.3,.3));s.disc('boss',c+n*(.062+r*.11),n,.066,'steel','lfore',bulge=.62,n=9)
    def back_sword(s,L=.62):
        d=np.array((-.52,0,.85));d/=np.linalg.norm(d);n=np.array((0,1.,0));f=np.cross(n,d);C=np.array((-.17,.205,1.50));s.sword(L,.9,G=lambda q,x,y:C-d*(q-.0)*1+f*x+n*y,pre='bk',w='chest')
    # ---- loose strands: beard, tufts, wings
    def beard(s,L=.12,n=360,braid=False,seed=5):
        import skin;s.fur_+=skin.beard(s,L,n,seed)
    def feathers(s,paint='feather',cover='feather2',size=1.):
        """half open bird's wings: an arm, long flight feathers and three rows of short ones over them"""
        J=np.array([(.050,.150,1.30),(.24,.27,1.56),(.52,.36,1.74),(.70,.36,1.70),(.82,.34,1.58)])*[1,1,1];J=J[0]+(J-J[0])*size
        def arm(t):t=np.clip(t,0,1)*4;i=min(3,int(t));u=t-i;return J[i]*(1-u)+J[i+1]*u
        def feather(n,p,d,L,W,lift,paint,share):
            d=np.array(d,float);d/=np.linalg.norm(d);x=np.cross(d,(0,1,0));x/=np.linalg.norm(x);y=np.cross(x,d);y*=math.copysign(1,y[1]);t=np.linspace(0,1,8);v=np.linspace(-1,1,5);w=W*np.interp(t,[0,.12,.6,.86,1],[.25,.85,1,.80,.10]);P=np.array([[p+d*L*a+x*w[i]*b+y*(lift*(1-a)+.10*L*a*a-.16*w[i]*b*b) for b in v] for i,a in enumerate(t)]);s.add(n,P,paint,'chest','limb',mirror=True,ds=True,share=share,wh=(.05,.26))
        for i in range(17):
            t=i/16;a=-2.05+1.75*t**1.25;q=arm(.18+.82*t);L=(.44+.50*math.sin(min(1,t*1.15)*1.45)**2)*size;feather('fea%d'%i,q+[0,.004*i,0],(math.cos(a),.10,math.sin(a)),L,.048*size,.0,paint,'fea')
        for r,(n,Lr,W,lf) in enumerate([(15,.34,.045,-.016),(14,.21,.040,-.030),(12,.12,.034,-.042)]):
            for i in range(n):t=(i+.5*(r%2))/n;a=-2.0+1.55*t**1.2;feather('cov%d_%d'%(r,i),arm(.08+.90*t)+[0,0,.012*r],(math.cos(a),.05,math.sin(a)),Lr*size*(1+.25*t),W*size,lf,cover,'cov')
        a=np.linspace(-PI,PI,9);tt=np.linspace(0,1,13);s.add('wingarm',np.array([[arm(t)+(.034*(1-.55*t))*np.array([0,math.cos(b),math.sin(b)]) for b in a] for t in tt]),cover,'chest','limb',mirror=True,wh=(.10,.30))
    def wings(s):
        for sd in(1,-1):
            for a,L,w,y in((.95,.62,.20,0),(.15,.46,.15,1)):
                c=np.array((sd*.045,.150,1.30-.07*y));d=np.array((sd*math.cos(a),.42,math.sin(a)-.25*y));d/=np.linalg.norm(d);x=np.cross(d,[0,1,0]);x-=d*(x@d);x/=np.linalg.norm(x);b=np.linspace(0,1,7);nrm=np.cross(d,x);nrm*=math.copysign(1,nrm[1]);u0=y*.5
                for i in range(6):
                    q=[];uv=[]
                    for t in(b[i],b[i+1]):
                        for v in(-1,1):q.append(c+d*L*t+x*v*w+nrm*.10*L*(t*t-.4*t));uv.append([u0+.5*t,.335-.335*(v+1)/2])
                    s.fur_.append((np.array([q[0],q[1],q[2],q[3]]),np.array([uv[0],uv[1],uv[2],uv[3]]),'chest'))
