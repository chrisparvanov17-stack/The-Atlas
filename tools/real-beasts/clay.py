"""Clay for monsters: forms are added, melted together and roughened as distance fields, turned into a fine mesh,
painted by shape (edges worn, hollows dirty, tops mossy), then baked onto a light mesh for the game.
Coordinates are the game's own: x right, y up, z forward."""
import numpy as np,math,time,os,bpy
from scipy.ndimage import map_coordinates,zoom,gaussian_filter
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from PIL import Image
rg=np.random.default_rng(5);PI=math.pi
A=lambda *a:np.array(a,np.float32)
# ---------- noise: two small volumes that repeat, read at any scale ----------
def _vn():
    g=rg.random((16,16,16)).astype(np.float32);g=np.pad(g,2,mode='wrap');v=zoom(g,8,order=3,mode='nearest',grid_mode=True)[16:144,16:144,16:144];return v
def _vc():
    p=rg.random((64,3))*128;q=np.concatenate([p+128*np.array([i,j,k])for i in(-1,0,1)for j in(-1,0,1)for k in(-1,0,1)]);t=cKDTree(q);x=np.stack(np.meshgrid(*[np.arange(128)]*3,indexing='ij'),-1).reshape(-1,3);d,i=t.query(x,k=2,workers=-1);u=rg.random(64);
    return (d[:,0]/32).reshape(128,128,128).astype(np.float32),((d[:,1]-d[:,0])/32).reshape(128,128,128).astype(np.float32),u[i[:,0]%64].reshape(128,128,128).astype(np.float32)
VN=_vn();VF,VE,VI=_vc()
_s=lambda v,P,o=1:map_coordinates(v,P.T%128,order=o,mode='grid-wrap',prefilter=False)
def noise(P,f=1.,o=1,s=0.):
    r=0;a=1;t=0
    for i in range(o):r=r+a*_s(VN,(P*f+s+i*3.7)*8);t+=a;a*=.5;f*=2.03
    return r/t                                                            # 0..1, one lump per 1/f metres
cell=lambda P,f=1.,s=0.:_s(VF,(P*f+s)*32)                                  # distance to the nearest stone
edge=lambda P,f=1.,s=0.:_s(VE,(P*f+s)*32)                                  # 0 on the border between two stones
cid=lambda P,f=1.,s=0.:_s(VI,(P*f+s)*32,0)
def warp(P,f,a,s=0.):return P+a*np.stack([noise(P,f,2,s+k*11.3)-.5 for k in range(3)],1).astype(np.float32)*2
st=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def smin(a,b,k):
    if k<=0:return np.minimum(a,b)
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
smax=lambda a,b,k:-smin(-a,-b,k)
def rot(rx=0,ry=0,rz=0):
    c,s=math.cos,math.sin;X=np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]);Y=np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]);Z=np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]]);return (X@Y@Z).astype(np.float32)
def ell(c,r,R=None):
    c,r=A(*c),A(*r)
    def f(P):
        q=P-c
        if R is not None:q=q@R
        k=np.linalg.norm(q/r,axis=1);g=np.linalg.norm(q/(r*r),axis=1)+1e-9;return k*(k-1)/g
    f.b=(c-r.max(),c+r.max());return f
def box(c,h,r=.03,R=None):
    c,h=A(*c),A(*h)
    def f(P):
        q=P-c
        if R is not None:q=q@R
        q=np.abs(q)-h+r;return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
    m=np.linalg.norm(h);f.b=(c-m,c+m);return f
def spline(pts,n):
    p=np.array(pts,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    N=len(p)-3
    for t in np.linspace(0,N-1e-6,n):
        i=int(t);u=t-i;a,b,c,d=p[i:i+4];o.append(.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3))
    return np.array(o,np.float32)
def tube(pts,rad,n=0,flat=1.,k=0):
    """a limb along a smooth line, thickness given at even steps"""
    pts=[tuple(p)for p in pts];n=n or max(4,len(pts)*4);C=spline(pts,n) if len(pts)>2 else np.linspace(pts[0],pts[1],n).astype(np.float32);R=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(rad)),rad).astype(np.float32)
    def f(P):
        d=np.full(len(P),9.,np.float32)
        for i in range(n-1):
            a,b=C[i],C[i+1];v=b-a;t=np.clip(((P-a)@v)/(v@v+1e-12),0,1);d=np.minimum(d,np.linalg.norm(P-a-t[:,None]*v,axis=1)-(R[i]*(1-t)+R[i+1]*t))
        return d
    m=R.max();f.b=(C.min(0)-m,C.max(0)+m);f.C=C;f.R=R;return f
def rock(c,r,seed=0,cuts=9,R=None,rough=1.):
    """a boulder: a lump cut flat by random planes, chipped and cracked"""
    g=np.random.default_rng(seed);c=A(*c);r=A(*r);N=g.normal(size=(cuts,3));N/=np.linalg.norm(N,axis=1)[:,None];N=N.astype(np.float32);D=g.uniform(.66,.9,cuts).astype(np.float32);e=ell((0,0,0),r)
    def f(P):
        q=P-c
        if R is not None:q=q@R
        d=e(q)
        for n,h in zip(N,D):d=smax(d,q@n-h*np.linalg.norm(n*r),.02)
        return d
    f.b=(c-r.max(),c+r.max());return f
class Part:
    def __init__(s,name,at=(0,0,0),parent='',res=.012,tris=1500):s.n=name;s.at=at;s.p=parent;s.res=res;s.tris=tris;s.F=[];s.D=[];s.paint=None;s.sheet=None;s.O=[]
    def add(s,*fs,k=.05):
        for f in fs:s.F.append((f,k))
        return s
    def rough(s,f):s.D.append(f);return s                                 # f(P) -> how far the surface moves out
    def cut(s,f,k=.02):s.O.append((f,k));return s
    def sdf(s,P,skip=0.):
        d=None
        def ev(f,k):
            lo,hi=np.asarray(f.b[0],np.float32),np.asarray(f.b[1],np.float32);q=np.linalg.norm(np.maximum(np.maximum(lo-P,P-hi),0),axis=1);m=q<k+.02
            if m.all():return f(P)
            if m.any():q[m]=f(P[m])
            return q
        for f,k in s.F:
            e=ev(f,k);d=e if d is None else smin(d,e,k)
        for f,k in s.O:d=smax(d,-ev(f,k),k)
        if skip is None:return d
        for g in s.D:d=d-g(P)
        return d
    def mesh(s):
        if s.sheet:return s.sheet()
        pd=getattr(s,'pad',.09);lo=np.min([f.b[0]for f,_ in s.F],0)-pd;hi=np.max([f.b[1]for f,_ in s.F],0)+pd;h=s.res;q=4;n=np.ceil((hi-lo)/(h*q)).astype(int)+1
        ax=[lo[i]+np.arange(n[i])*h*q for i in range(3)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3).astype(np.float32);c=s.sdf(G,None).reshape(n)
        m=(n-1)*q+1;d=np.empty(m,np.float32);near=np.abs(c)<h*q*1.9+pd*.78;near=map_coordinates(near.astype(np.float32),np.stack(np.meshgrid(*[np.arange(k)/q for k in m],indexing='ij')).reshape(3,-1),order=1)>.01
        X=np.stack(np.meshgrid(*[np.arange(k) for k in m],indexing='ij'),-1).reshape(-1,3);d=map_coordinates(c,(X/q).T,order=1).astype(np.float32);I=np.flatnonzero(near)
        for a in range(0,len(I),1500000):
            j=I[a:a+1500000];d[j]=s.sdf((lo+X[j]*h).astype(np.float32))
        V,F,_,_=marching_cubes(d.reshape(m),0);V=(lo+V*h).astype(np.float32)
        # only the largest pieces: no floating crumbs
        from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
        nc,l=cc(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(len(V),)*2),directed=False);z=np.bincount(l);ok=z[l]>max(60,z.max()*.004);F=F[ok[F[:,0]]];u=np.unique(F);r=np.full(len(V),-1);r[u]=np.arange(len(u));return V[u],r[F]
def normals(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V)
    for i in range(3):
        for k in range(3):N[:,k]+=np.bincount(F[:,i],n[:,k],len(V))
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
def curv(V,F,N,it=6):
    """above 0 on worn edges, below 0 in hollows"""
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];w=np.bincount(e[:,0],minlength=len(V))+1.;S=V.astype(np.float64).copy()
    for _ in range(it):S=(S+np.stack([np.bincount(e[:,0],S[e[:,1],k],len(V))for k in range(3)],1))/w[:,None]
    c=((V-S)*N).sum(1);return np.clip(c/(np.percentile(np.abs(c),92)+1e-9),-1.5,1.5)
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def mix(a,b,t):return a*(1-t[:,None])+b*t[:,None]
class Coat:
    """what a painter works with: P places, N directions, c edges and hollows; C colour, R roughness, M 0..1 takes the creature's colour, G glow"""
    def __init__(s,V,F):s.P=V.astype(np.float32);s.N=normals(V,F);s.c=curv(V,F,s.N);s.w=curv(V,F,s.N,26);s.C=np.full((len(V),3),.5,np.float32);s.R=np.full(len(V),.85,np.float32);s.M=np.zeros(len(V),np.float32);s.G=np.zeros(len(V),np.float32)
    def base(s,a,b,f=3,o=4,seed=0):s.C=mix(hx(a),hx(b),st(noise(s.P,f,o,seed),.3,.7));return s
    def to(s,col,t,rough=None,tint=None):
        t=np.clip(t,0,1).astype(np.float32);s.C=mix(s.C,hx(col) if isinstance(col,str) else col,t)
        if rough is not None:s.R=s.R*(1-t)+rough*t
        if tint is not None:s.M=s.M*(1-t)+tint*t
        return s
    def wear(s,light,dark,a=.6,b=.8):s.to(light,st(s.c,.25,1.1)*a);s.to(dark,st(-s.c,.1,1.)*b);s.to(dark,st(-s.w,.3,1.3)*b*.6);return s
    def moss(s,cols=('#39431f','#59652c'),cut=.45,f=5,seed=3,thick=1.):
        t=st(s.N[:,1]*.9+(noise(s.P,f,4,seed)-.5)*1.7,cut,cut+.3)*thick;s.to(mix(hx(cols[0]),hx(cols[1]),noise(s.P,f*6,3)),t,.98,0);return t
    def glow(s,t):s.G=np.maximum(s.G,np.clip(t,0,1));return s
def flip(P):
    """the other side of a pair: the same clay seen in a mirror"""
    import copy;q=copy.copy(P);return q
def to_mesh(name,V,F,off):
    B=np.stack([V[:,0],-V[:,2],V[:,1]],1)+off;m=bpy.data.meshes.new(name);m.vertices.add(len(B));m.vertices.foreach_set('co',B.astype(np.float32).ravel());m.loops.add(len(F)*3);m.loops.foreach_set('vertex_index',F.astype(np.int32).ravel());m.polygons.add(len(F));m.polygons.foreach_set('loop_start',np.arange(len(F))*3);m.polygons.foreach_set('use_smooth',np.ones(len(F),bool));m.update(calc_edges=True);m.validate();o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o);return o
def attr(o,n,C):a=o.data.color_attributes.new(n,'FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype(np.float32).ravel())
def charts(l,small=.0012):
    """lays the skin of a light model out in few, large pieces: thousands of crumbs would leave no room for the picture.
    Faces that look the same way form a piece, crumbs join the neighbour they touch most, and each piece is seen straight from the front."""
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    me=l.data;nf=len(me.polygons);V=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',V);V=V.reshape(-1,3);F=np.empty(nf*3,np.int32);me.polygons.foreach_get('vertices',F);F=F.reshape(-1,3)
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);ar=np.linalg.norm(n,axis=1)/2+1e-12;n=n/(2*ar[:,None]);E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);f=np.tile(np.arange(nf),3);k=E[:,0].astype(np.int64)*len(V)+E[:,1];o=np.argsort(k,kind='stable');s=np.flatnonzero(k[o][1:]==k[o][:-1]);a,b=f[o][s],f[o][s+1];L=np.linalg.norm(V[E[o][s,0]]-V[E[o][s,1]],axis=1)
    m=n*ar[:,None]
    for _ in range(4):q=m.copy();np.add.at(q,a,m[b]*.5);np.add.at(q,b,m[a]*.5);m=q
    m/=np.linalg.norm(m,axis=1)[:,None]+1e-9;D=np.array([(x,y,z) for x in(-1,0,1) for y in(-1,0,1) for z in(-1,0,1) if abs(x)+abs(y)+abs(z)==1],np.float32);lab=np.argmax(m@D.T,1)
    comp=lambda ok:connected_components(coo_matrix((np.ones(ok.sum()),(a[ok],b[ok])),shape=(nf,nf)),directed=False)[1]
    def nrm(c):N=np.zeros((c.max()+1,3));np.add.at(N,c,n*ar[:,None]);return N/(np.linalg.norm(N,axis=1)[:,None]+1e-9)
    c=comp(lab[a]==lab[b]);tot=ar.sum()
    for lim in(.15,.15,.15,.05,.05,.05,.05,.05):
        A_=np.bincount(c,ar);N=nrm(c);cut=c[a]!=c[b];x,y,w=np.r_[c[a][cut],c[b][cut]],np.r_[c[b][cut],c[a][cut]],np.r_[L[cut],L[cut]];M=coo_matrix((w,(x,y)),shape=(len(A_),)*2).tocsr().tocoo();d=(N[M.row]*N[M.col]).sum(1);go=(A_[M.row]<small*tot)&(A_[M.col]>=A_[M.row])&(d>lim);r,cl,w=M.row[go],M.col[go],M.data[go]*(.3+d[go]);o=np.argsort(w);to=np.arange(len(A_));to[r[o]]=cl[o]
        for _ in range(6):to=to[to]
        c=np.unique(to[c],return_inverse=True)[1]
        bad=(n*nrm(c)[c]).sum(1)<.12;c=comp((c[a]==c[b])&(bad[a]==bad[b]))
    N=nrm(c);u=np.cross(N,np.where(np.abs(N[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]]));u/=np.linalg.norm(u,axis=1)[:,None]+1e-9;v=np.cross(N,u);P=V[F];U=np.stack([(P*u[c][:,None]).sum(2)+c[:,None]*50.,(P*v[c][:,None]).sum(2)],2)
    if not me.uv_layers:me.uv_layers.new(name='UVMap')
    me.uv_layers[0].data.foreach_set('uv',U.astype(np.float32).ravel());me.update();return c.max()+1
def bake(name,parts,size=1024,out='/tmp/h',cage=.03,gloss=None):
    """parts -> /tmp/h/<name>/<name>.glb: one node per part, one picture set for all"""
    t0=time.time();OUT=f'{out}/{name}/';os.makedirs(OUT,exist_ok=True);bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;hi=[];lo=[];off=[]
    for i,p in enumerate(parts):
        V,F=p.mesh();c=Coat(V,F);p.paint(c);f=np.array([i*9.,0,0]);off.append(f);h=to_mesh('hi_'+p.n,V,F,f);attr(h,'Col',np.clip(c.C,0,1));attr(h,'Orm',np.stack([np.zeros(len(V)),np.clip(c.R,.04,1),np.where(c.G>.05,.5+.5*c.G,.5*np.clip(c.M,0,.98))],1));hi.append(h)
        l=h.copy();l.data=h.data.copy();l.name=p.n;sc.collection.objects.link(l);lo.append(l)
        if p.sheet and p.low:bpy.data.objects.remove(l);v,g=p.low();l=to_mesh(p.n,v,g,f);lo[-1]=l
        else:
            m=l.modifiers.new('d','DECIMATE');m.ratio=min(1,p.tris/len(F));m.use_symmetry=False;bpy.context.view_layer.objects.active=l;bpy.ops.object.select_all(action='DESELECT');l.select_set(True);bpy.ops.object.modifier_apply(modifier='d')
        while l.data.color_attributes:l.data.color_attributes.remove(l.data.color_attributes[0])
    print('clay',round(time.time()-t0,1),[len(h.data.polygons)for h in hi],'light',sum(len(l.data.polygons)for l in lo))
    bpy.ops.object.select_all(action='DESELECT')
    print('pieces',[charts(l) for l in lo])
    for l in lo:l.select_set(True)
    bpy.context.view_layer.objects.active=lo[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.pack_islands(shape_method='CONCAVE',rotate=True,scale=True,margin_method='FRACTION',margin=1.6/size);bpy.ops.object.mode_set(mode='OBJECT')
    def used(l):q=np.empty(len(l.data.loops)*2,np.float32);l.data.uv_layers[0].data.foreach_get('uv',q);q=q.reshape(-1,3,2);e,g=q[:,1]-q[:,0],q[:,2]-q[:,0];return np.abs(e[:,0]*g[:,1]-e[:,1]*g[:,0]).sum()/2
    print('picture used',round(float(sum(used(l) for l in lo)),3),round(time.time()-t0,1),flush=True)
    if os.environ.get('UVONLY'):return
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=1;sc.render.threads_mode='FIXED';sc.render.threads=2
    hm=bpy.data.materials.new('hi');hm.use_nodes=True;t=hm.node_tree;at=t.nodes.new('ShaderNodeAttribute');em=t.nodes.new('ShaderNodeEmission');mo=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL');t.links.new(at.outputs['Color'],em.inputs['Color']);t.links.new(em.outputs[0],mo.inputs[0])
    for h in hi:h.data.materials.clear();h.data.materials.append(hm)
    lm=bpy.data.materials.new('lo');lm.use_nodes=True;tn=lm.node_tree.nodes.new('ShaderNodeTexImage');lm.node_tree.nodes.active=tn
    for l in lo:l.data.materials.clear();l.data.materials.append(lm)
    def run(kind,img,**k):
        tn.image=img
        for i,(h,l) in enumerate(zip(hi,lo)):
            bpy.ops.object.select_all(action='DESELECT');h.select_set(True);l.select_set(True);bpy.context.view_layer.objects.active=l;bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=cage*(parts[i].cage if hasattr(parts[i],'cage') else 1),max_ray_distance=0,margin=8,use_clear=(i==0),**k)
        a=np.empty(size*size*4,np.float32);img.pixels.foreach_get(a);return a.reshape(size,size,4)[::-1,:,:3]
    im=lambda n:(lambda i:(setattr(i.colorspace_settings,'name','Non-Color'),i)[1])(bpy.data.images.new(n,size,size,float_buffer=True))
    at.attribute_name='Col';col=run('EMIT',im('col'));at.attribute_name='Orm';orm=run('EMIT',im('orm'));nor=run('NORMAL',im('nor'),normal_space='TANGENT');sc.cycles.samples=12;ao=run('AO',im('ao'))[...,0]
    ao=gaussian_filter(ao,.8);orm=orm.copy();orm[...,0]=np.clip(ao*1.05,0,1)**1.15;col=np.clip(col*(.55+.45*orm[...,:1]),0,1)
    s8=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8));s8(col).save(OUT+'col.jpg',quality=88);s8(nor).save(OUT+'nor.jpg',quality=90);s8(orm).save(OUT+'orm.jpg',quality=88,subsampling=0)
    print('baked',round(time.time()-t0,1))
    # the finished creature
    for h in hi:bpy.data.objects.remove(h)
    m=bpy.data.materials.new('Beast');m.use_nodes=True;t=m.node_tree;b=t.nodes.get('Principled BSDF')
    def tx(f,cs):q=t.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(OUT+f);q.image.colorspace_settings.name=cs;return q
    t.links.new(tx('col.jpg','sRGB').outputs[0],b.inputs['Base Color']);nm=t.nodes.new('ShaderNodeNormalMap');t.links.new(tx('nor.jpg','Non-Color').outputs[0],nm.inputs['Color']);t.links.new(nm.outputs[0],b.inputs['Normal']);sp=t.nodes.new('ShaderNodeSeparateColor');t.links.new(tx('orm.jpg','Non-Color').outputs[0],sp.inputs[0]);t.links.new(sp.outputs[1],b.inputs['Roughness']);t.links.new(sp.outputs[2],b.inputs['Metallic'])
    for l,f in zip(lo,off):l.data.transform(__import__('mathutils').Matrix.Translation(-f));l.data.materials.clear();l.data.materials.append(m)
    bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=OUT+name+'.glb',export_format='GLB',export_image_format='AUTO',export_animations=False,export_tangents=False,use_selection=True,export_yup=True)
    print(name,'done',round(time.time()-t0,1),round(os.path.getsize(OUT+name+'.glb')/1e6,2),'MB')
