# builds the hero's outfit around the real surface of the body; every part gets a flat rectangle (in metres) to paint on
import bpy,numpy as np,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.ndimage import gaussian_filter1d as g1
from scipy.spatial import cKDTree
PARTS=[]
class Part: pass
def body():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath='/home/user/microsoft/microsoft-rocketbox/Assets/Avatars/Adults/Male_Adult_02/Export/Male_Adult_02_facial.fbx')
    o=[x for x in bpy.data.objects if x.type=='MESH'][0];a=bpy.data.objects['Bip01'];o.name='Body'
    return o,a
sm=lambda e0,e1,x:(lambda t:t*t*(3-2*t))(np.clip((x-e0)/(e1-e0),0,1))
def reshape(o):
    """soft office body -> trained fighter; bones stay where they are, so every movement still fits"""
    W=np.array(o.matrix_world);n=len(o.data.vertices);co=np.empty(n*3);o.data.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    V=co@W[:3,:3].T+W[:3,3];V0=V.copy();x,y,z=V.T
    tor=(np.abs(x)<.235)&(z>.86)&(z<1.47)
    k=np.where(tor,-.13*np.exp(-((z-1.08)/.1)**2)+.05*np.exp(-((z-1.33)/.09)**2),0);x*=1+k;y[:]=.0+(y-.0)*(1+k*np.where(y<0,1.25,.8))
    for s in(1,-1):
        for A,B,f in(((.21,.025,1.428),(.416,.019,1.23),.13),((.416,.019,1.23),(.588,-.081,1.046),-.1)):
            A=np.array(A)*[s,1,1];B=np.array(B)*[s,1,1];d=B-A;L=np.linalg.norm(d);d/=L;t=(V0-A)@d/L;r=V0-A-np.outer((V0-A)@d,d);ok=(t>.02)&(t<.93)&(np.linalg.norm(r,axis=1)<.13)&(V0[:,0]*s>.2)
            V+=r*(f*np.sin(np.pi*np.clip(t,0,1))*ok)[:,None]
        c=np.array([.112*s,-.002]);low=(V0[:,0]*s>0)&(V0[:,2]<.62)&(V0[:,2]>.075);f=-.2*sm(.62,.4,V0[:,2])*low;V[:,:2]+=(V0[:,:2]-c)*f[:,None]
    I=np.linalg.inv(W);co=V@I[:3,:3].T+I[:3,3];
    d=co-np.array([v.co for v in o.data.vertices])
    if o.data.shape_keys:
        for kb in o.data.shape_keys.key_blocks:
            b=np.empty(n*3);kb.data.foreach_get('co',b);kb.data.foreach_set('co',(b.reshape(-1,3)+d).ravel())
    o.data.vertices.foreach_set('co',co.ravel());o.data.update();return V
def tree(o,V,mats=(0,1)):
    return BVHTree.FromPolygons([tuple(v) for v in V],[tuple(p.vertices) for p in o.data.polygons if p.material_index in mats])
def add(name,P,paint,wh=None,w=None,mirror=False,ds=False,dens=1,flipn=False,**kw):
    """P: (rows, columns, 3) grid. wh: size of the paint rectangle in metres"""
    p=Part();p.name=name;p.P=np.asarray(P,float);p.paint=paint;m,n=p.P.shape[:2]
    if wh is None:
        wh=(np.linalg.norm(np.diff(p.P,axis=1),axis=2).sum(1).mean(),np.linalg.norm(np.diff(p.P,axis=0),axis=2).sum(0).mean())
    p.wh=wh;U,Vv=np.meshgrid(np.linspace(0,1,n),np.linspace(1,0,m));p.uv=np.stack([U,Vv],2);p.weights=w;p.mirror=mirror;p.dens=dens;p.flip=flipn;p.kw=kw;PARTS.append(p);return p
def ring(T,c,dirs,clamp,first=True):
    r=[]
    for d in dirs:
        h=T.ray_cast(Vector(c),Vector(d),clamp);r.append(h[3] if h[0] is not None else clamp)
    return np.array(r)
def torso(T,zs,th,off,cl=.215,cy=0,sg=(1.2,1.5)):
    R=np.array([ring(T,(0,cy,z),[(math.sin(t),-math.cos(t),0) for t in th],cl) for z in zs])
    R=np.minimum(R,cl);R=g1(g1(R,sg[1],axis=1,mode='wrap' if abs(th[-1]-th[0]-2*math.pi)<1e-3 else 'nearest'),sg[0],axis=0);R[:,-1]=R[:,0] if abs(th[-1]-th[0]-2*math.pi)<1e-3 else R[:,-1]
    return R+off
def tpos(R,zs,th,cy=0):
    zs=np.asarray(zs);z=zs if zs.ndim==2 else np.repeat(zs[:,None],len(th),1);return np.stack([R*np.sin(th),cy-R*np.cos(th),z],2)
def limb(T,A,B,ts,th,off,ref,cl=.13,sg=(1,1.4)):
    A,B=np.array(A,float),np.array(B,float);d=B-A;L=np.linalg.norm(d);d/=L;u=np.array(ref,float);u-=d*(u@d);u/=np.linalg.norm(u);v=np.cross(d,u)
    D=[np.cos(t)*u+np.sin(t)*v for t in th];full=abs(th[-1]-th[0]-2*math.pi)<1e-3
    R=np.array([ring(T,A+d*L*t,D,cl) for t in ts]);R=np.minimum(R,cl);R=g1(g1(R,sg[1],axis=1,mode='wrap' if full else 'nearest'),sg[0],axis=0)
    if full:R[:,-1]=R[:,0]
    off=np.asarray(off);R=R+(off if off.ndim==2 or off.ndim==0 else off[:,None])
    return np.array([[A+d*L*t+D[j]*R[i,j] for j in range(len(th))] for i,t in enumerate(ts)])
def lip(P,c,k=.012):
    """turn the lower edge inwards so plates look thick"""
    q=P[-1]+(c-P[-1])*0;d=c-P[-1];d=d/np.linalg.norm(d,axis=1,keepdims=True);return np.concatenate([P,(P[-1]+d*k)[None]])
