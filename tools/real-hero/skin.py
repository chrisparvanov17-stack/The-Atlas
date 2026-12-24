"""Skin, cloth under the armour, hair, beards. All heads share one picture layout, so masks are drawn once."""
import numpy as np,paint,bpy,math
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as GF
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import fit
PI=np.pi;N=2048
def rd(p,sz=N,mode='RGB'):return np.asarray(Image.open(p).convert(mode).resize((sz,sz),Image.LANCZOS)).astype('f4')/255
yy,xx=(np.mgrid[0:N,0:N]/N).astype('f4')
P=lambda cx,cy,rx,ry:np.exp(-(((xx-cx)/rx)**2+((yy-cy)/ry)**2)**1.6)
def jaw():
    j=np.clip(P(.5,.47,.2,.075)+P(.5,.366,.066,.013)*.75+P(.33,.40,.045,.09)*.8+P(.67,.40,.045,.09)*.8,0,1);l=np.exp(-(((xx-.5)/.062)**2+((yy-.402)/.022)**2)**3);return j*(1-l)*np.clip((yy-.352)/.012,0,1)
def strands(m,n,len_,seed,spread=.35):
    r=np.random.default_rng(seed);im=np.zeros((N,N),'f4');ry=r.uniform(.33,.60,n)*N;rx=r.uniform(.24,.76,n)*N;k=r.random(n)<m[ry.astype(int),rx.astype(int)];ry,rx=ry[k],rx[k];a=r.normal(0,spread,len(rx))+(rx/N-.5)*2.2;l=r.uniform(*len_,len(rx))
    for t in np.linspace(0,1,16):X=(rx+np.sin(a)*l*t).astype(int)%N;Y=(ry+np.cos(a)*l*t).astype(int)%N;im[Y,X]=np.maximum(im[Y,X],1-.5*t)
    return GF(im,.55)*1.35
def wrinkles(k,seed=4):
    """lines of an old face as a height picture, 0 to 1: forehead, crow's feet, bags under the eyes, folds beside nose and mouth"""
    r=np.random.default_rng(seed);im=Image.new('F',(N,N),0);D=ImageDraw.Draw(im)
    def ln(pts,w,a):D.line([(x*N,y*N) for x,y in pts],fill=float(a),width=max(1,int(w*N/2048)),joint='curve')
    t=np.linspace(0,1,30)
    for i in range(5):
        y=.196+i*.0125+r.normal(0,.001);x0,x1=.425+r.uniform(-.012,.012),.575+r.uniform(-.012,.012);ph=r.uniform(0,6);ln([(x0+(x1-x0)*q,y-.006*np.sin(q*PI)*(1-i*.3)+.0016*np.sin(q*11+ph)) for q in t],5,.75)
    for s in(-1,1):
        X=lambda d:.5+s*d
        for i in range(5):a=-.55+i*.28+r.normal(0,.04);L=r.uniform(.026,.040);ln([(X(.094+L*q*np.cos(a)),.284+L*q*np.sin(a)+.004*q*q) for q in t],4,.8*(1-abs(i-2)*.12))
        for i in range(3):ln([(X(.034+.054*q),.300+i*.0055+.0085*np.sin(q*PI)) for q in t],4,.6-.12*i)
        ln([(X(.026+.034*q**1.3),.348+.058*q) for q in t],9,1.)
        ln([(X(.052+.006*np.sin(q*2)),.414+.030*q) for q in t],6,.7)
        ln([(X(.009+.002*q),.236+.024*q) for q in t],5,.8)
        for i in range(3):ln([(X(.082+.012*i+.006*np.sin(q*3)),.345+.045*q+.006*i) for q in t],4,.4)
    for i in range(7):x=.476+i*.008;ln([(x+r.normal(0,.0006),.382+.009*q) for q in t],3,.45)
    a=np.asarray(im);return np.clip(GF(a,2.2)*1.7+GF(a,9)*1.1,0,1)*k
def head(H,out):
    """H: the hero's sheet"""
    h=rd(fit.tex(H['head'],'head_color'));g=np.array(H.get('tone',(.93,.88,.85) if H['sex']=='f' else (.86,.79,.74)));src=h.copy();face=P(.5,.33,.2,.2);skin_t=np.median(h[int(.40*N):int(.44*N),int(.40*N):int(.44*N)].reshape(-1,3),0)
    if H.get('hairline'):
        # fair hair is too close to the skin to be told apart by colour: its edge is drawn by hand on the picture, in 900ths
        from PIL import ImageDraw as ID
        im=Image.new('L',(N,N));q=ID.Draw(im);f=N/900;q.polygon([(x*f,y*f) for x,y in H['hairline']],fill=255);q.polygon([(x*f,y*f) for x,y in((500,900),(500,740),(552,668),(640,608),(745,602),(765,585),(850,556),(900,556),(900,900))],fill=255);m=GF(np.asarray(im)/255.,5*f/1.14);l=h.mean(2);fine=np.clip((GF(l,14)-l)*4+.5,0,1);m=np.clip(m*1.5-.25+(fine-.5)*.9*(m>.02)*(m<.98),0,1)[...,None]
        band=np.clip((h[...,2]-h[...,1]+.02)/.03,0,1)*(((xx<.06)|(xx>.93))&(yy>.16)&(yy<.25)|(yy>.62)&(xx>.52));band=GF(band.astype('f4'),2)[...,None];c=np.array(paint._h(H['hairc']));L=np.clip(l/np.median(l[m[...,0]>.9]),0,2.2)[...,None]
        h=h*(1-m)+np.clip(c*(.15+.85*L**1.3),0,1)*m*(1-band)+np.clip(np.array(paint._h(H.get('ribbon','#5f82b8')))*(l/.72)[...,None],0,1)*m*band
        w=np.exp(-(((np.abs(xx-.5)-.065)/.050)**2+((yy-.250-.10*np.abs(np.abs(xx-.5)-.06))/.010)**2)**2)[...,None];h=h*(1-w*.18)
    elif H.get('hairc'):
        # hair = whatever is far from the skin's own colour, outside the face
        c=np.array(paint._h(H['hairc']));l=h.mean(2);d=np.abs(h/np.maximum(l[...,None],.02)-skin_t/skin_t.mean()).sum(2)+np.clip(np.abs(l-skin_t.mean())-.12,0,1)*3;m=np.clip((GF(d,3)-H.get('hairk',.22))/.15,0,1);inner=np.exp(-(((xx-.5)/.175)**2+((yy-.33)/.20)**2)**4);neck=np.clip((yy-.50)/.03,0,1)*(yy<.72)*(np.abs(xx-.5)<.42);m=m*(1-inner)*(1-neck*(1-H.get('hairneck',0)));eye=(yy>.60)&(xx<.36);m[eye]=0
        med=np.median(l[m>.8]) if (m>.8).any() else .3;L=np.clip(l/med,0,2.2)[...,None];h=h*(1-m[...,None])+np.clip(c*(.25+.75*L),0,1)*m[...,None];H['_hairmed']=1
    h=h*g;j=jaw();s=H.get('stubble',0)
    if s:
        im=strands(j,int(52000*s),(6,15),5);sh=GF(j,20)*.34*s;h=h*(1-sh[...,None]*[.75,.8,.8]);h=h*(1-np.clip(im,0,1)[...,None]*.82)+paint.hx(H.get('beardh','#2c1d13'))*np.clip(im,0,1)[...,None]*.82
    if H.get('beard'):sh=np.clip(GF(j,8)*1.2,0,.9)[...,None];h=h*(1-sh)+paint.hx('#2c1d13')*sh
    h*=1-(P(.44,.283,.05,.03)+P(.56,.283,.05,.03))[...,None]*np.array([.14,.18,.18])*H.get('tired',.8)
    d=paint.noise(512,512,16,5).repeat(4,0).repeat(4,1);h*=1-(np.clip((d-.55)*3,0,1)*face*.13*H.get('soot',.8))[...,None]
    for x0,y0,x1,y1 in H.get('scars',()):
        t=np.clip(((xx-x0)*(x1-x0)+(yy-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2),0,1);q=np.hypot(xx-x0-(x1-x0)*t-.002*np.sin(t*9),yy-y0-(y1-y0)*t);s_=np.exp(-(q/.0021)**2)*(1-((yy>.262)&(yy<.297)));h=h*(1-s_[...,None]*.6)+np.array([.62,.36,.31])*s_[...,None]*.6
    for (cx,cy,rx,ry,rot,col,a) in H.get('warpaint',()):
        u=(xx-cx)*np.cos(rot)+(yy-cy)*np.sin(rot);v=-(xx-cx)*np.sin(rot)+(yy-cy)*np.cos(rot);m=1-paint.st(np.maximum(np.abs(u)/rx,np.abs(v)/ry),.85,1.05);m=m*(.35+.65*paint.st(paint.noise(512,512,7,4).repeat(4,0).repeat(4,1),.32,.55))*a;h=h*(1-m[...,None])+np.array(paint._h(col))*m[...,None]
    if H['sex']=='f' and H.get('lips'):m=np.exp(-(((xx-.5)/.050)**2+((yy-.402)/.017)**2)**2)[...,None]*.38;h=h*(1-m)+h.mean(2,keepdims=True)*1.9*np.array(paint._h(H['lips']))*m
    if H.get('locks'):
        r2=np.random.default_rng(5);hm=np.zeros((N,N),'f4');n=5200;a=r2.uniform(-1,1,n);x0=(.5+a*.15)*N;y0=(.112+.085*np.abs(a)**2.2+r2.normal(0,.010,n))*N
        for t in np.linspace(0,1,70):X=(x0+a*95*t+np.sin(t*3+a*9)*4).astype(int)%N;Y=(y0-100*t+18*t*t).astype(int);q=Y>0;hm[Y[q],X[q]]=np.maximum(hm[Y[q],X[q]],1-abs(t-.45)*1.1)
        hm=np.clip(GF(hm,.7)*1.5,0,1)[...,None];sh=np.clip(GF(hm[...,0],7)*1.1,0,.85)[...,None];h=h*(1-sh)+paint.hx('#1e130c')*sh;h=h*(1-hm*.85)+paint.hx('#3b281a')*(.5+.8*r2.random((N,N,1)))*hm*.85
    nor=rd(fit.tex(H['head'],'head_normal'))
    if H.get('age'):
        w=wrinkles(H['age']);sp=np.clip((paint.noise(512,512,34,3).repeat(4,0).repeat(4,1)-.60)*5,0,1)*face*.16*H['age'];gy=(h.mean(2,keepdims=True))
        h=h*(1-face[...,None]*.18*H['age'])+gy*[1.06,.99,.93]*face[...,None]*.18*H['age'];h=h*(1-w[...,None]*[.36,.46,.48])*(1-sp[...,None]*[.6,.9,1.])
        dy,dx=np.gradient(-w*7.);v=nor*2-1;v[...,0]-=dx;v[...,1]+=dy;v/=np.linalg.norm(v,axis=2,keepdims=True)+1e-6;nor=v*.5+.5
    sv(out+'h_col',h);sv(out+'h_nor',nor);f=fit.tex(H['head'],'opacity_color')
    q=rd(f,N,'RGBA') if f else np.zeros((N,N,4),'f4')
    if f and H.get('hairc'):l=q[...,:3].mean(2);k=(q[...,3]>.5)&(l>.03);med=np.median(l[k]);t=(np.clip(paint._h(H['hairc'])*(.25+.75*np.clip(l/med,0,2.2))[...,None],0,1));lash=(yy>.60)&(xx>H.get('lashx',2));t[lash]=q[...,:3][lash];q[...,:3]=t
    q[...,:3]*=.86;sv(out+'hair',q);return skin_t*g
def sv(p,x):Image.fromarray((np.clip(x,0,1)*255+.5).astype('uint8')).save(p+'.png',compress_level=1)
def body(o,sex,tone,out,cols):
    """hands stay skin, feet become boots, everything else dark cloth"""
    c=rd(fit.tex(fit.BASE[sex],'body_color'));nz=rd(fit.tex(fit.BASE[sex],'body_normal'));gn=[g.name for g in o.vertex_groups];K=np.zeros(len(o.data.vertices),int)
    for v in o.data.vertices:
        s={}
        for g in v.groups:n=gn[g.group];k=1 if('Hand' in n or 'Finger' in n) else 2 if('Foot' in n or 'Toe' in n) else 3 if('Thigh' in n or 'Calf' in n or 'Pelvis' in n) else 0;s[k]=s.get(k,0)+g.weight
        K[v.index]=max(s,key=s.get) if s else 0
    im=[Image.new('L',(N,N)) for _ in range(4)];D=[ImageDraw.Draw(i) for i in im];uv=o.data.uv_layers.active.data
    for p in o.data.polygons:
        if p.material_index:continue
        k=[K[v] for v in p.vertices];k=max(set(k),key=k.count);D[k].polygon([(uv[i].uv[0]%1*N,(1-uv[i].uv[1]%1)*N) for i in p.loop_indices],fill=255,outline=255)
    M=[GF(np.asarray(i).astype('f4')/255,1.2) for i in im];M=[np.clip(GF(np.maximum(m,0),2)*2.2,0,1) for m in M];l=c.mean(2);loc=np.maximum(GF(l,40),.03);L=np.clip(l/loc,.3,1.8)[...,None];nn=paint.noise(N//4,N//4,30,5).repeat(4,0).repeat(4,1)[...,None]
    up=np.array(paint._h(cols[0]))*L*(.6+.7*nn);lo=np.array(paint._h(cols[1]))*L*(.6+.7*nn);o2=up*(1-M[3][...,None])+lo*M[3][...,None]
    q=paint.K((1.,1.),512);q.leather('#3a2418');bo=q.C.repeat(4,0).repeat(4,1)*(.75+.6*nn);o2=o2*(1-M[2][...,None])+bo*M[2][...,None];sf=np.stack([GF(nz[...,i],9) for i in range(3)],2);nz=nz*(1-M[2][...,None])+sf*M[2][...,None]
    h=M[1]>.5;med=np.median(c[h],0);dirt=GF((paint.noise(N//4,N//4,14,4)>.62).astype('f4'),1.5).repeat(4,0).repeat(4,1)[...,None];sk=c*np.clip(tone/med,.5,1.5)*(1-.25*dirt);m=M[1][...,None];o2=o2*(1-m)+sk*m;sv(out+'b_col',o2);sv(out+'b_nor',nz)
def _bvh(kit,mats):
    o=kit.o;return BVHTree.FromPolygons([Vector(v) for v in kit.V],[tuple(p.vertices) for p in o.data.polygons if p.material_index in mats])
def beard(kit,L,n,seed,braid=0):
    o=kit.o;j=jaw();rng=np.random.default_rng(seed);uv=o.data.uv_layers.active.data;F=[p for p in o.data.polygons if p.material_index==1];A=np.array([p.area for p in F]);A/=A.sum();out=[];SG=5;ch=None;tries=0
    while len(out)<n and tries<n*60:
        tries+=1;p=F[rng.choice(len(F),p=A)];li=list(p.loop_indices)[:3];w=rng.dirichlet((1,1,1));u=sum(w[i]*np.array(uv[li[i]].uv) for i in range(3));X,Y=int(u[0]%1*N),int((1-u[1]%1)*N)
        if not(0<=X<N and 0<=Y<N) or rng.random()>j[Y,X]**1.5:continue
        q=sum(w[i]*kit.V[o.data.loops[li[i]].vertex_index] for i in range(3));a,b,c=[kit.V[o.data.loops[i].vertex_index] for i in li];nr=np.cross(b-a,c-a);nr/=np.linalg.norm(nr)+1e-9
        if nr@(q-kit.hc)<0:nr=-nr
        mid=np.exp(-(q[0]/.045)**2);l=L*(.35+.75*mid)*rng.uniform(.6,1.15);up=u[1]>1-.385
        if up:l=min(l,.05)
        d=nr*.55+np.array([-q[0]*1.5 if not up else math.copysign(.9,q[0]),0,-1.0]);d/=np.linalg.norm(d);x=np.cross(d,nr);x/=np.linalg.norm(x)+1e-9;W=rng.uniform(.006,.0105);col=rng.integers(0,4);pt=q-nr*.001;row=[];uvs=[]
        for s in range(SG+1):
            t=s/SG;row+=[pt-x*W*(1-.35*t),pt+x*W*(1-.35*t)];uvs+=[[col/4,.66-.32*t],[(col+1)/4,.66-.32*t]];d=d+np.array([-pt[0]*1.8,.04,-.42])+rng.normal(0,.05,3);d/=np.linalg.norm(d);pt=pt+d*l/SG
        out.append((np.array(row),np.array(uvs),'head'))
    return out
def locks(kit,n=430,L=1.,back=1.,seed=3):
    """locks of hair laid over the skull, swept back from the forehead"""
    o=kit.o;BV=_bvh(kit,(1,2));rng=np.random.default_rng(seed);hp=[p for p in o.data.polygons if p.material_index==2];hc=np.array([kit.V[list(p.vertices)].mean(0) for p in hp]) if hp else None;hi=kit.top;out=[];mid=np.array([0,kit.hc[1]+.012,hi-.105]);SG=5
    for i in range(n):
        for _ in range(40):
            t=rng.uniform(0,2*PI);z=rng.uniform(-.55,1);r=np.sqrt(max(0,1-z*z));q=np.array([r*np.cos(t),r*np.sin(t),z]);hit=BV.ray_cast(Vector(mid+q*.4),Vector(-q))
            if hit[0] is None:continue
            p=np.array(hit[0]);ok=(hc is None or np.linalg.norm(hc-p,axis=1).min()<.022)
            if ok and not(p[1]<mid[1]-.045 and p[2]<hi-.052) and not(abs(p[0])>.055 and p[2]<hi-.115 and p[1]<mid[1]+.02):break
        else:continue
        l=rng.uniform(.075,.12)*(1 if p[2]>mid[2] else .75)*(L if p[1]>mid[1]-.02 else min(L,1.3));w=rng.uniform(.010,.017);sd=rng.normal(0,.16);lift=rng.uniform(.002,.007);col=rng.integers(0,4);row=[]
        for s in range(SG+1):
            q=p-mid;q/=np.linalg.norm(q);u=max(0,q[2]);fr=np.clip((mid[1]+.045-p[1])/.07,0,1);D=np.array([sd*.7+q[0]*.1,.25+1.1*u+1.5*fr*back,(-(1-u)*1.25-.12)*(1-fr)+.55*fr*(u<.75)]);D-=q*(D@q);D/=np.linalg.norm(D);X=np.cross(D,q);t=s/SG;h=lift*(.55+.9*np.sin(t*2.6))+.002;W=w*(1-.35*t);row+=[p+q*h-X*W-q*.0015,p+q*h+X*W-q*.0015];p=p+D*l/SG;c=BV.find_nearest(Vector(p))
            if c[0] is not None and c[3]<.03 and p[2]>kit.hc[2]-.07:p=np.array(c[0])
        out.append((np.array(row),np.array([[(col+e)/4,.66-.32*s/SG] for s in range(SG+1) for e in(0,1)]),'headn'))
    return out
def sheet(out,wing=None):
    rng=np.random.default_rng(3);R=341;T=np.zeros((1024,1024,4),'f4')
    for r,(cs,n,ln) in enumerate(((['#6d5a49','#4a3b30','#8b7763','#2e241d','#a39078'],300,(.45,.99)),(['#2c1d13','#3b281a','#1e130c','#4d3521','#5c4129'],330,(.38,1.)))):
        F=np.zeros((R,1024,4),'f4')
        for q in range(4):
            for i in range(n):
                x=q*256+rng.uniform(26,230);L=rng.uniform(*ln)*(R-4);b=rng.normal(0,26 if r==0 else 14)-(0 if r==0 else (x-q*256-128)*.35);c=paint.hx(rng.choice(cs))*rng.uniform(.65,1.15);t=np.linspace(0,1,560);X=x+b*t**2+6*np.sin(t*3.5+i);Y=t*L;wd=(1.7 if r==0 else 1.9)*(1-t)**.55
                for d in(-1,0,1):xi=np.clip(X+d,q*256+1,q*256+254).astype(int);yi=np.clip(Y,0,R-1).astype(int);k=wd>=abs(d)*.9;F[yi[k],xi[k],:3]=c*(.42+.7*t[k])[:,None];F[yi[k],xi[k],3]=1
        T[r*R:(r+1)*R]=F
    if wing:
        v,u=np.mgrid[0:R,0:512]/np.array([R,512]).reshape(2,1,1);y=v-.5;ed=.46*np.sin(np.clip(u,0,1)**.62*PI)**.55;m=(np.abs(y)<ed)&(u>.01)&(u<.985);ve=np.zeros_like(u)
        for s in(-.8,-.5,-.22,0,.22,.5,.8):ve=np.maximum(ve,np.exp(-((y-s*ed*(.25+.9*u))/(.012*(1.25-u)))**2))
        cell=paint.voro(R,512,34);net=np.exp(-((cell-np.clip(paint.G(cell,3),0,9)*1.25)/.05)**2)*0;g=paint.noise(R,512,26,4)[...,None];a,b=paint._h(wing[0]),paint._h(wing[1]);col=(a*(1-u[...,None])+b*u[...,None])*(.6+.6*g);col=col*(1-.55*ve[...,None]);e=np.exp(-((ed-np.abs(y))/.02)**2)[...,None];col=col*(1-e*.6);hole=np.zeros((R,512),bool);hole[:8]=hole[-8:]=True;hole[:,:4]=hole[:,-8:]=True;T[2*R:3*R,:512,:3]=col;T[2*R:3*R,:512,3]=(m&~hole);T[2*R:3*R,512:]=T[2*R:3*R,:512][::-1]
    k=T[...,3]<.5;T[k,:3]=.12;sv(out+'fur',T)
