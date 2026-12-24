import sys;sys.path.insert(0,'/home/user/hero3d')
import time;t0=time.time()
from geo import *;import outfit as OF;from outfit import *;import paint;from lib import *;from PIL import Image
o,a=body();V=reshape(o);PP=outfit(o,V);print('parts',len(PP),time.time()-t0)
import os
SZ=2048;B,C,R,M,N=paint.atlas(PP,SZ);print('paint',time.time()-t0)
sv=lambda n,x:Image.fromarray((np.clip(x,0,1)*255+.5).astype('uint8')).save(S+n+'.png',compress_level=1)
sv('g_col',C);sv('g_nor',N*.5+.5);sv('g_orm',np.stack([np.ones_like(R),R,M],2));np.save('/tmp/h/C.npy',C.astype('f4'))
# one mesh for all the gear
SEG=[((0,.0,.3),(0,.0,1.6))]+[(np.array(x)*[q,1,1],np.array(y)*[q,1,1]) for q in(1,-1) for x,y in(((.12,.025,1.45),(.21,.025,1.40)),((.21,.025,1.40),(.416,.019,1.23)),((.416,.019,1.23),(.588,-.081,1.046)),((.11,-.01,.53),(.117,.018,.05)))]
def facing(p):
    P=p.P;n=np.cross(P[1:,:-1]-P[:-1,:-1],P[:-1,1:]-P[:-1,:-1]);c=(P[1:,:-1]+P[:-1,1:])/2
    if p.name in('chain','fur','sw_guard'):d=c-P.mean(0)[None,:-1]
    elif p.name[:3]=='sw_':d=c-P.mean(1)[:-1,None]
    else:
        body=p.name in('skirt','cuirass','cowl','belt','belt2','baldric','cloak','pouch','clasp','buckle') or p.name[:2]=='st';best=None
        for A,B in(SEG[:1] if body else SEG[1:5]):
            A,B=np.array(A,float),np.array(B,float);t=np.clip(((c-A)@(B-A))/((B-A)@(B-A)),0,1);v=c-(A+t[...,None]*(B-A));l=np.linalg.norm(v,axis=-1)
            best=v if best is None else np.where((l<np.linalg.norm(best,axis=-1))[...,None],v,best)
        d=best
    return bool((n*d).sum()<0)
vs=[];fs=[];uv=[];own=[];off=0
for p in PP:
    x,y,w,h=B[p.kw.get('share',p.name)]
    m,n=p.P.shape[:2]
    for sd in ((1,-1) if p.mirror else (1,)):
        Q=p.P.reshape(-1,3)*[sd,1,1];idx=np.arange(m*n).reshape(m,n)+off
        q=np.stack([idx[:-1,:-1],idx[1:,:-1],idx[1:,1:],idx[:-1,1:]],2).reshape(-1,4)
        # face outwards: compare with the direction away from the piece's own centre line
        vs.append(Q);u=p.uv.reshape(-1,2);uv.append(np.stack([(x+.5+u[:,0]*(w-1))/SZ,1-(y+.5+(1-u[:,1])*(h-1))/SZ],1));
        if sd>0:p.flip=facing(p)
        if (sd<0)!=p.flip:q=q[:,::-1]
        fs.append(q);own+=[(p,sd)]*(m*n);off+=m*n
VV=np.concatenate(vs);FF=np.concatenate(fs);UU=np.concatenate(uv)
me=bpy.data.meshes.new('Gear');me.from_pydata(VV.tolist(),[],FF.tolist());l=me.uv_layers.new(name='UVMap');li=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',li);l.data.foreach_set('uv',UU[li].ravel());g=bpy.data.objects.new('Gear',me);bpy.context.scene.collection.objects.link(g)
me.polygons.foreach_set('use_smooth',np.ones(len(FF),bool));me.update()
# check the facing per part
nrm=np.empty(len(VV)*3);me.vertices.foreach_get('normal',nrm);nrm=nrm.reshape(-1,3)
import json;pos=0;bad=[]
for p in PP:
    k=p.P.shape[0]*p.P.shape[1]*(2 if p.mirror else 1);pos+=k
print('gear tris',len(FF)*2,time.time()-t0)
rng=np.random.default_rng(3);FP,FU=OF.fur(rng,560);n=len(FP);FU[...,1]=.5+.5*FU[...,1]
fv=[FP.reshape(-1,3)];fu=[FU.reshape(-1,2)];ff=[[i*4,i*4+1,i*4+3,i*4+2] for i in range(n)]
# locks of hair: strips laid over the skull, swept back from the forehead and down to the neck
from mathutils import Vector
from mathutils.bvhtree import BVHTree
om=o.matrix_world;oN=om.to_3x3().inverted().transposed();hp=[p for p in o.data.polygons if p.material_index==2]
hv=np.array([om@v.co for v in o.data.vertices]);hf=[list(p.vertices) for p in o.data.polygons if p.material_index in(1,2)];BV=BVHTree.FromPolygons([Vector(v) for v in hv],hf)
hc=np.array([hv[list(p.vertices)].mean(0) for p in hp]);lo,hi=hc.min(0),hc.max(0);print('hair box',lo.round(3),hi.round(3));mid=(lo+hi)/2;mid[2]=hi[2]-.105;nb=4*n;NL_=430;SG=4
for i in range(NL_):
    for _ in range(40):
        th=rng.uniform(0,2*np.pi);z=rng.uniform(-.55,1);r=np.sqrt(max(0,1-z*z));q=np.array([r*np.cos(th),r*np.sin(th),z]);hit=BV.ray_cast(Vector(mid+q*.4),Vector(-q))
        if hit[0] is None:continue
        p=np.array(hit[0]);k=np.linalg.norm(hc-p,axis=1).min()
        if k<.022 and not(p[1]<mid[1]-.045 and p[2]<hi[2]-.052):break
    else:continue
    L=rng.uniform(.075,.12)*(1 if p[2]>mid[2] else .75);w=rng.uniform(.010,.017);side=rng.normal(0,.16);lift=rng.uniform(.002,.007);base=nb+0;col=rng.integers(0,4);row=[]
    for s_ in range(SG+1):
        c=mid+np.array([0,.0,-.0]);N=(p-c);N/=np.linalg.norm(N);u=max(0,N[2]);fr=np.clip((mid[1]+.045-p[1])/.07,0,1);D=np.array([side*.7+N[0]*.1,.25+1.1*u+1.5*fr,(-(1-u)*1.25-.12)*(1-fr)+.55*fr*(u<.75)]);D-=N*(D@N);D/=np.linalg.norm(D);X=np.cross(D,N);t=s_/SG
        o_=lift*(.55+.9*np.sin(t*2.6))+.002;W=w*(1-.35*t);row+= [p+N*o_-X*W+N*-.0015,p+N*o_+X*W-N*.0015]
        p=p+D*L/SG;h_=BV.find_nearest(Vector(p))
        if h_[0] is not None and h_[3]<.03 and p[2]>lo[2]+.012:p=np.array(h_[0])
    fv.append(np.array(row));fu.append(np.array([[ (col+e)/4,.5-.5*s_/SG] for s_ in range(SG+1) for e in(0,1)]))
    ff+=[[nb+2*k,nb+2*k+1,nb+2*k+3,nb+2*k+2] for k in range(SG)];nb+=2*(SG+1)
FP=np.concatenate(fv);FU=np.concatenate(fu);fm=bpy.data.meshes.new('Fur');fm.from_pydata(FP.tolist(),[],ff);l=fm.uv_layers.new(name='UVMap');li=np.empty(len(fm.loops),int);fm.loops.foreach_get('vertex_index',li);l.data.foreach_set('uv',FU[li].ravel());fo=bpy.data.objects.new('Fur',fm);bpy.context.scene.collection.objects.link(fo);NFUR=4*n
vn=np.empty(len(FP)*3);fm.vertices.foreach_get('normal',vn);vn=vn.reshape(-1,3);hN=FP[NFUR:]-(mid-np.array([0,0,.02]));vn[NFUR:]=hN/np.linalg.norm(hN,axis=1,keepdims=True);fm.normals_split_custom_set_from_vertices(vn.tolist())
# fur strands
F=np.zeros((256,1024,4),'f4')
for q in range(4):
    for i in range(300):
        x=q*256+rng.uniform(30,226);L=rng.uniform(.45,.99)*250;b=rng.normal(0,26);c=np.array(paint.hx(rng.choice(['#6d5a49','#4a3b30','#8b7763','#2e241d','#a39078'])))*rng.uniform(.6,1.1)
        t=np.linspace(0,1,500);X=x+(b*t**2+8*np.sin(t*3+i));Y=t*L;wd=np.maximum(0,1.6*(1-t)**.6)
        for d in(-1,0,1):
            xi=np.clip(X+d,q*256+1,q*256+254).astype(int);yi=np.clip(Y,0,255).astype(int);k=wd>=abs(d)*.9;F[yi[k],xi[k],:3]=c*(.35+.75*t[k])[:,None];F[yi[k],xi[k],3]=1
HR=np.zeros((256,1024,4),'f4')
for q in range(4):
    for i in range(420):
        x=q*256+rng.uniform(22,234);L=rng.uniform(.7,1.)*254;b=rng.normal(0,14)-(x-q*256-128)*.35;c=np.array(paint.hx(rng.choice(['#2c1d13','#3b281a','#1e130c','#4d3521','#5c4129'])))*rng.uniform(.75,1.2);t=np.linspace(0,1,520);X=x+b*t**2+5*np.sin(t*4+i);Y=t*L;wd=2.0*(1-t)**.5
        for d in(-1,0,1):
            xi=np.clip(X+d,q*256+1,q*256+254).astype(int);yi=np.clip(Y,0,255).astype(int);k=wd>=abs(d)*.9;HR[yi[k],xi[k],:3]=c*(.55+.6*t[k])[:,None];HR[yi[k],xi[k],3]=1
F=np.concatenate([F,HR]);k=F[...,3]<.5;F[k,:3]=.12;Image.fromarray((np.clip(F,0,1)*255).astype('uint8')).save(S+'fur.png')
exec(open('/home/user/hero3d/skinpaint.py').read())
o.data.materials[0]=mat('Cloth','b_col','b_nor',.9);o.data.materials[1]=mat('Skin','h_col','head_normal',.48);o.data.materials[2]=mat('Hair','hair',None,.8,0,True)
gm=mat('Gear','g_col','g_nor');nt=gm.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=img('g_orm',True);s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(t.outputs[0],s.inputs[0]);b=nt.nodes['Principled BSDF'];nt.links.new(s.outputs[1],b.inputs['Roughness']);nt.links.new(s.outputs[2],b.inputs['Metallic']);g.data.materials.append(gm);fo.data.materials.append(mat('Fur','fur',None,.9,0,True))

sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=24;sc.world=bpy.data.worlds.new('ao');sc.world.light_settings.distance=.22
ai=bpy.data.images.new('ao',1024,1024);ai.colorspace_settings.name='Non-Color';q=nt.nodes.new('ShaderNodeTexImage');q.image=ai;nt.nodes.active=q
bpy.context.view_layer.objects.active=g;[x.select_set(x is g) for x in bpy.data.objects];bpy.ops.object.bake(type='AO',margin=6,use_clear=True)
px=np.array(ai.pixels[:]).reshape(1024,1024,4)[::-1,:,0];px=GF(px,1.2).repeat(2,0).repeat(2,1);print('ao',px.mean(),time.time()-t0)
sv('g_col',C*(.30+.70*np.clip(px*1.25,0,1))[...,None]);sv('g_orm',np.stack([np.clip(px*1.15,0,1),R,M],2));nt.nodes.remove(q)
for n_ in('g_col.png','g_orm.png'):bpy.data.images[n_].reload()
ab=bpy.data.images.new('ab',1024,1024);ab.colorspace_settings.name='Non-Color'
for m_ in o.data.materials:
    q=m_.node_tree.nodes.new('ShaderNodeTexImage');q.image=ab if m_.name=='Cloth' else bpy.data.images.new('dump',64,64);m_.node_tree.nodes.active=q
bpy.context.view_layer.objects.active=o;[x.select_set(x is o) for x in bpy.data.objects];bpy.ops.object.bake(type='AO',margin=6,use_clear=True)
px=np.array(ab.pixels[:]).reshape(1024,1024,4)[::-1,:,0];px=GF(px,1.5).repeat(2,0).repeat(2,1);sv('b_col',rd('b_col')*(.3+.7*np.clip(px*1.2,0,1))[...,None]);bpy.data.images['b_col.png'].reload()
bpy.ops.wm.save_as_mainfile(filepath='/tmp/h/hero.blend')
import pickle;pickle.dump(dict(own=[(p.name,p.weights,s) for p,s in own],V=VV,B=B,SW=OF.SW,NFUR=NFUR),open('/tmp/h/own.pkl','wb'))
if '--pic' in sys.argv:
    c=stage((640,1000),16)
    shot(c,(-1.1,-4.6,1.25),(0,0,.92),75,'/tmp/h/a.jpg');shot(c,(.55,-1.75,1.6),(0,0,1.42),62,'/tmp/h/b.jpg');shot(c,(1.6,4.4,1.5),(0,0,.92),75,'/tmp/h/c.jpg')
    w=Image.new('RGB',(1920,1000));[w.paste(Image.open('/tmp/h/%s.jpg'%q),(i*640,0)) for i,q in enumerate('abc')];w.save('/tmp/h/abc.jpg')
print('done',time.time()-t0)
