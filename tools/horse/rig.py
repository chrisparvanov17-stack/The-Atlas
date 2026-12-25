"""Bones, mane, tail and small files for the horse, after horse.py has baked both coats:
python rig.py -> assets/beasts/horse.glb, horse_snow.webp, horse_amber.webp
All bones point the same way as the horse, so nikol-horse.js can turn them in the horse's own directions."""
import sys;sys.argv=sys.argv[:1]
from horse import *
import json,struct,io
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/beasts/')
J=[('root',None,(0,0,0)),('body','root',(0,1.25,0)),('hips','body',(0,1.30,-.34)),('chest','body',(0,1.30,.40)),('neck1','chest',(0,1.30,.56)),('neck2','neck1',(0,1.60,.86)),('head','neck2',(0,1.95,1.11)),
   ('tail0','hips',(0,1.43,-.82)),('tail1','tail0',(0,1.34,-.935)),('tail2','tail1',(0,1.12,-.975)),('tail3','tail2',(0,.88,-.985)),('tail4','tail3',(0,.64,-.98))]
CH={}
for n,s in(('l',1),('r',-1)):
    J.append(('ear_'+n,'head',hp(s*.052,.085,.015)))
    F=[(.14,1.30,.47),(.17,.95,.42),(.165,.505,.474),(.16,.195,.463),(.16,.090,.515)];H=[(.13,1.27,-.55),(.185,.97,-.42),(.155,.585,-.797),(.155,.205,-.760),(.155,.090,-.700)]
    for k,L in(('f',F),('h',H)):
        p='chest' if k=='f' else 'hips'
        for i,q in enumerate(L):J.append((f'{k}{i}_{n}',p,(s*q[0],q[1],q[2])));p=f'{k}{i}_{n}'
        CH[k+n]=[A(s*q[0],q[1],q[2]) for q in L]
ID={j[0]:i for i,j in enumerate(J)};POS={j[0]:A(*j[2]) for j in J}
seg=lambda P,a,b:(lambda v,t:np.linalg.norm(P-a-t[:,None]*v,axis=1))(b-a,np.clip((P-a)@(b-a)/((b-a)@(b-a)),0,1))
def weights(P,legs=1.):
    n=len(P);W=np.zeros((n,len(J)),np.float32);y,z=P[:,1],P[:,2]
    ch=st(z,.32,.58);hi=st(-z,.24,.48);W[:,ID['chest']]=ch;W[:,ID['hips']]=hi;W[:,ID['body']]=1-ch-hi
    def put(name,w):
        W[:]=W*(1-w)[:,None];W[:,ID[name]]+=w
    u=(y-1.28)*.74+(z-.50)*.67;put('neck1',st(u,.02,.24));put('neck2',st(u,.30,.50));put('head',st((y-1.95)*.28+(z-1.10)*.96,-.05,.05))
    tl=(np.abs(P[:,0])<.07)*(y>1.1);put('tail0',st(-z,.80,.88)*tl);put('tail1',st(-z,.885,.93)*tl*st(-y,-1.39,-1.30))
    for s,m in((1,'l'),(-1,'r')):
        side=st(s*P[:,0],.0,.09);e=hp(s*.052,.085,.015);q=P-A(*e);put('ear_'+m,(st((q@HR)[:,1],-.005,.025)*(np.linalg.norm(q,axis=1)<.22)*(s*P[:,0]>.0)).astype(np.float32))
        for k in'fh':
            C=CH[k+m];up=[A(s*.14,1.25,.47),C[1]] if k=='f' else [A(s*.14,1.24,-.56),A(s*.17,.97,-.52)]
            d=np.minimum(seg(P,*up),np.min([seg(P,a,b) for a,b in zip([up[1]]+C[2:],C[2:]+[A(C[4][0],0,C[4][2]+.03)])],0));t=st(y,.85,1.12)
            r0,r1=(.105+.02*t,.165+.09*t) if k=='f' else (.13+.05*t,.19+.13*t);w=side*(1-st(d,r0,r1));w=np.where((y<.74)&(s*P[:,0]>0)&((z>-.1)==(k=='f')),1.,w)*((z>-.1)==(k=='f'))*legs
            w=w.astype(np.float32);put(f'{k}0_{m}',w);ends=C+[C[4]*A(1,0,1)+A(0,0,.03)]
            for i,b in((1,.075),(2,.045),(3,.028),(4,.010)):
                a0=ends[i]-ends[i-1];a1=ends[i+1]-ends[i];N=a0/np.linalg.norm(a0)+a1/np.linalg.norm(a1);N/=np.linalg.norm(N);put(f'{k}{i}_{m}',w*st((P-ends[i])@N,-b,b)*(y<1.15))
    return W
def tackw(P,db):
    W=weights(P,(st(P[:,2],.30,.38)*(db<.024)).astype(np.float32));ax=weights(P*A(0,1,1)+A(0,0,0),0.);r=(db>.024)&(P[:,2]<.45);W[r]=0;W[r,ID['body']]=1
    q=(P-POLL)@HR;ring=[np.linalg.norm(P-A(*hp(s*.060,-.045,.488)),axis=1)<.04 for s in S];rein=(db>.03)&(P[:,2]>.36)&(P[:,1]>1.45)&(np.abs(P[:,0])>.035)&~(ring[0]|ring[1])&(HEAD.sdf(P,None)>.022)
    k=['body','neck1','neck2','head'];x=np.interp(P[:,2],[.42,.72,.98,1.22],[0,1,2,3])
    for i,n in enumerate(k):W[rein,ID[n]]=0
    W[rein]=0
    for i,n in enumerate(k):W[rein,ID[n]]=np.clip(1-np.abs(x[rein]-i),0,1)
    hd=(ring[0]|ring[1]|(HEAD.sdf(P,None)<.022)&(P[:,2]>1.0));W[hd]=0;W[hd,ID['head']]=1;return W
# ---------- hair: ribbons with painted strands ----------
g=np.random.default_rng(11);BT=trunk();SD=lambda P:np.minimum(BT.sdf(P,None),HEAD.sdf(P,None))
def push(P,off):
    """keeps a strand outside the skin"""
    for _ in range(3):
        d=SD(P.astype(np.float32));e=.004;N=np.stack([SD((P+A(*(e if i==k else 0 for i in range(3)))).astype(np.float32))-d for k in range(3)],1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;P=P+N*np.maximum(off-d,0)[:,None]
    return P
class Hair:
    def __init__(s):s.P=[];s.U=[];s.F=[];s.T=[];s.N=[];s.n=0
    def rib(s,C,w,side,tip=.55,lift=0.):
        C=np.asarray(C,np.float64);m=len(C);t=np.linspace(0,1,m);d=np.gradient(C,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;x=side-(d@side)[:,None]*d if side.ndim==1 else side-(d*side).sum(1)[:,None]*d;x/=np.linalg.norm(x,axis=1)[:,None]+1e-9;nn=np.cross(x,d);ww=(w*(1-(1-tip)*t**2))[:,None];c=g.integers(0,4)/4
        s.P.append(np.stack([C-x*ww,C+x*ww],1).reshape(-1,3));s.U.append(np.stack([np.stack([np.full(m,c+.01),t*.98+.01],1),np.stack([np.full(m,c+.24),t*.98+.01],1)],1).reshape(-1,2));s.T.append(np.repeat(t+lift,2));s.N.append(np.repeat(nn,2,0));i=s.n+np.arange(m-1)*2;s.F.append(np.stack([i,i+1,i+2,i+1,i+3,i+2],1).reshape(-1,3));s.n+=2*m
def mane(h):
    ln=spline([(0,1.62,.44),(0,1.72,.62),(0,1.86,.80),(0,2.02,.97),(0,2.13,1.10)],60);cr=ln.copy()                                      # above the crest, then down onto it
    up=np.array([0,.72,-.69],np.float32)
    for _ in range(14):cr=cr-up*SD(cr)[:,None]*.8
    for lay in range(3):
        for i in range(34):
            k=int(np.clip((i+g.uniform(0,1))/34*59,0,59));b=cr[k];sg=1 if g.random()<.86 else -1;L=(g.uniform(.24,.36)+.06*math.sin(k/59*PI))*(.75 if k<8 else 1);n=8;t=np.linspace(0,1,n);out=.030+.012*lay+.02*g.random()
            a=g.uniform(-.10,.10);C=np.stack([sg*(out*np.sin(np.minimum(t*2.2,PI/2))+.10*t),b[1]+.012*(1-t)+.015*np.sin(np.minimum(t*4,PI))*(1-t)-L*t**1.25,b[2]+(.10+a)*t*L*2.0+.012*np.sin(t*7+i)],1).astype(np.float32);C[0]=b-up*.012
            C[1:]=push(C[1:],np.full(n-1,.012+.010*lay,np.float32));h.rib(C,g.uniform(.026,.040),np.array([0,.25,1.]))
    top=A(0,2.115,1.17)
    for i in range(13):                                                                                                           # forelock
        x=g.uniform(-.022,.022);L=g.uniform(.20,.31);t=np.linspace(0,1,7);C=np.stack([np.array(hp(x+g.uniform(-.045,.045)*q,.10-.03*q,-.01+L*q)) for q in t]).astype(np.float32);h.rib(push(C,np.full(7,.010+.012*g.random(),np.float32)),g.uniform(.018,.028),np.array([1.,0,0]))
def tail(h):
    for i in range(84):
        a=g.uniform(-PI,PI);r=math.sqrt(g.random());k=g.random()**1.3;b=spline([(0,1.44,-.82),(0,1.41,-.905),(0,1.33,-.955),(0,1.22,-.965)],20)[int(k*19)];L=g.uniform(.72,1.02)-.12*k;n=11;t=np.linspace(0,1,n);w=.030+.085*np.sin(np.minimum(t*1.5,1)*PI*.62)-.03*t
        x=b[0]+math.sin(a)*r*w*1.0;z=b[2]-.045*np.sin(np.minimum(t*3,PI/2))-.02*t+math.cos(a)*r*w*.8;C=np.stack([x+.012*np.sin(t*5+i),b[1]-L*t**1.12+.02*(1-t),z],1);C[0]=b;h.rib(push(C.astype(np.float32),np.full(n,.006,np.float32)),g.uniform(.024,.042),np.array([math.cos(a),0,-math.sin(a)]),.35,1.)
def strands():
    """four bundles of hair side by side: grey picture with see-through gaps"""
    W_,H_=512,1024;a=np.zeros((H_,W_),np.float32);c=np.full((H_,W_),.62,np.float32);y=np.arange(H_);ty=y/H_
    for b in range(4):
        for i in range(150):
            x0=g.normal(0,.30);x0=np.clip(x0,-.88,.88);e=g.uniform(.80,1.06) if abs(x0)<.6 else g.uniform(.5,.95);wv=g.uniform(-.10,.10);x=(b+.5+.46*(x0*(1-.30*ty)+wv*np.sin(ty*g.uniform(2,6)+g.uniform(0,6))))*W_/4;r=g.uniform(1.1,2.6)*np.sqrt(np.clip(1-ty/e,0,1));v=g.uniform(.38,1.)
            for o in range(-4,5):
                q=np.round(x).astype(int)+o;cov=np.clip(r+.5-np.abs(q-x),0,1);ok=(q>b*128+1)&(q<b*128+126)&(cov>0);yy=y[ok];qq=q[ok];k=cov[ok];sh=v*(1-.35*np.abs(o/ np.maximum(r[ok],1))**2);c[yy,qq]=c[yy,qq]*(1-k)+sh*k;a[yy,qq]=np.maximum(a[yy,qq],k)
    a[:26]=np.maximum(a[:26],.0);return Image.fromarray((np.dstack([c,c,c,a])*255).clip(0,255).astype(np.uint8),'RGBA')
# ---------- the file ----------
def read(f):
    b=open(f,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);B=b[28+l:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];return np.frombuffer(B,t,a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
    o={}
    for n in j['nodes']:
        if 'mesh' in n:
            p=j['meshes'][n['mesh']]['primitives'][0];q=p['attributes'];o['tack' if 'tack' in n['name'] else 'horse']=[acc(q['POSITION']),acc(q['NORMAL']),acc(q['TEXCOORD_0']),acc(p['indices']).ravel()]
    return o
def webp(im,q,**k):o=io.BytesIO();im.save(o,'WEBP',quality=q,method=6,**k);return o.getvalue()
def main():
    M=read('/tmp/h/horse_amber/horse_amber.glb');h=Hair();mane(h);tail(h);P=np.concatenate(h.P).astype(np.float32);T=np.concatenate(h.T).astype(np.float32);N=np.concatenate(h.N).astype(np.float32);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    # light falls on hair as on one round form: mix in the direction away from the middle of the body
    cn=P-np.where((P[:,2]<-.5)[:,None],A(0,0,-.93)+P*A(0,1,0),A(0,1.55,.85));cn/=np.linalg.norm(cn,axis=1)[:,None]+1e-9;cn[:,1]+=.6;N=N*np.sign((N*cn).sum(1))[:,None]*.35+cn*.8;N/=np.linalg.norm(N,axis=1)[:,None]
    W=weights(P,0.);tl=T>=1
    # strands of the mane go with the neck where they grow; the tail hangs from its bones
    roots=np.concatenate([np.repeat(p[:1],len(p),0) for p in h.P]).astype(np.float32);W=weights(roots,0.);x=np.interp(-P[tl,1],[-1.40,-1.22,-1.0,-.76,-.5],[0,1,2,3,4]);W[tl]=0
    for i in range(5):W[tl,ID[f'tail{i}']]=np.clip(1-np.abs(x-i),0,1)
    M['hair']=[P,N,np.concatenate(h.U).astype(np.float32),np.concatenate(h.F).ravel().astype(np.uint32)];wt={'hair':W,'horse':weights(M['horse'][0]),'tack':tackw(M['tack'][0],BT.sdf(M['tack'][0],None))}
    bin_=bytearray();bv=[];ac=[]
    def view(b,t=None):
        while len(bin_)%4:bin_.append(0)
        bv.append(dict(buffer=0,byteOffset=len(bin_),byteLength=len(b),**({'target':t} if t else {})));bin_.extend(b);return len(bv)-1
    def acc(a,ct,ty,t=34962,**k):ac.append(dict(bufferView=view(a.tobytes(),t),componentType=ct,count=len(a),type=ty,**k));return len(ac)-1
    S_=np.stack([np.r_[np.eye(3,4).T.ravel(),0,0,0,0][:0] for _ in range(0)]) if 0 else None
    mesh=[];nodes=[]
    for n,p,q in J:
        d=A(*q)-(A(*POS[p]) if p else 0);nodes.append(dict(name=n,translation=[round(float(v),5) for v in d]))
    for i,(n,p,q) in enumerate(J):
        if p:nodes[ID[p]].setdefault('children',[]).append(i)
    ib=np.zeros((len(J),4,4),'<f4')
    for i,(n,p,q) in enumerate(J):ib[i]=np.eye(4);ib[i,3,:3]=-np.array(q)
    ibm=acc(ib.reshape(-1,16),5126,'MAT4',None)
    for k,(n,mt) in enumerate((('horse',0),('tack',0),('hair',1))):
        V,No,U,I=M[n];w=wt[n];o=np.argsort(-w,1)[:,:4];v=np.take_along_axis(w,o,1);v/=v.sum(1)[:,None];Q=np.floor(v*255);Q[:,0]+=255-Q.sum(1);at=dict(POSITION=acc(V.astype('<f4'),5126,'VEC3',min=[float(x) for x in V.min(0)],max=[float(x) for x in V.max(0)]),NORMAL=acc(np.c_[(No*127).round(),np.zeros(len(No))].astype('i1'),5120,'VEC3',normalized=True),TEXCOORD_0=acc((U.clip(0,1)*65535).round().astype('<u2'),5123,'VEC2',normalized=True),JOINTS_0=acc(o.astype('u1'),5121,'VEC4'),WEIGHTS_0=acc(Q.astype('u1'),5121,'VEC4',normalized=True))
        if n=='hair':at['_TIP']=acc((T%1.0001).astype('<f4'),5126,'SCALAR')
        else:bv[ac[at['NORMAL']]['bufferView']]['byteStride']=4
        bv[ac[at['NORMAL']]['bufferView']]['byteStride']=4
        mesh.append(dict(name=n,primitives=[dict(attributes=at,indices=acc(I.astype('<u2'),5123,'SCALAR',34963),material=mt)]));nodes.append(dict(name=n,mesh=k,skin=0));print(n,len(V),'points',len(I)//3,'triangles')
    im=[webp(Image.open('/tmp/h/horse_amber/nor.jpg').resize((1536,1536),3),84),webp(Image.open('/tmp/h/horse_amber/orm.jpg').resize((1024,1024),3),78),webp(strands(),80,alpha_quality=80)];img=[dict(bufferView=view(b),mimeType='image/webp') for b in im]
    tx=[dict(sampler=0,extensions={'EXT_texture_webp':{'source':i}}) for i in range(3)]
    G=dict(asset=dict(version='2.0',generator='The Atlas horse'),scene=0,scenes=[dict(nodes=[0]+[len(J)+i for i in range(3)])],nodes=nodes,meshes=mesh,skins=[dict(joints=list(range(len(J))),inverseBindMatrices=ibm,skeleton=0)],
      materials=[dict(name='Coat',normalTexture=dict(index=0),pbrMetallicRoughness=dict(metallicFactor=0,metallicRoughnessTexture=dict(index=1))),dict(name='Mane',doubleSided=True,alphaMode='MASK',alphaCutoff=.4,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.6,baseColorTexture=dict(index=2)))],
      textures=tx,images=img,samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=0)],extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp'])
    while len(bin_)%4:bin_.append(0)
    G['buffers'][0]['byteLength']=len(bin_);js=json.dumps(G,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    open(OUT+'horse.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(bin_))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bin_),b'BIN\0')+bytes(bin_))
    for c in('snow','amber'):open(OUT+f'horse_{c}.webp','wb').write(webp(Image.open(f'/tmp/h/horse_{c}/col.jpg'),84))
    for f in('horse.glb','horse_snow.webp','horse_amber.webp'):print(f,os.path.getsize(OUT+f)//1000,'KB')
main()
