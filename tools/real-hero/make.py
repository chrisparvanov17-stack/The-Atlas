"""python make.py <name> [--pic]: builds one character from its sheet in cast.py and writes /tmp/h/<name>/<name>.glb"""
import sys,os,time,math;sys.path.insert(0,'/home/user/hero3d/mk');sys.path.append('/home/user/hero3d')
import numpy as np,bpy;t0=time.time()
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as GF
from mathutils import Vector
import geo,fit,paint,skin,cast,ward;from kit import Kit;from PIL import Image
name=sys.argv[1];H=dict({**cast.CAST,**ward.WARD}[name]);OUT=f'/tmp/h/{name}/';os.makedirs(OUT,exist_ok=True);SZ=H.get('size',2048);tick=lambda s:print(f'{time.time()-t0:5.1f}',s,flush=True)
o,a=fit.person(H['sex'],H['head'])
if H['head'].startswith('Children'):fit.BASE['f']=H['head']
if H['sex']=='m':geo.reshape(o)
VB=fit.verts(o);fw,inv=fit.warp(H['sex'],a);VD=inv(VB);paint.PAL.update({k:v for k,v in H.get('pal',{}).items()});paint.PAL.setdefault('hair',H.get('hairs'))
def dome():
    """the head these women come from has a small bun moulded into it: press it back to a plain skull"""
    global VB,VD
    hv=np.array(sorted({v for p in o.data.polygons if p.material_index==1 for v in p.vertices}));c=Kit(o,VD,a,inv,H['sex']).hc;d=VD[hv]-c;m=np.clip((d[:,1]-.005)/.03,0,1)*np.clip((d[:,2]+.045)/.03,0,1);r=np.sqrt((d[:,0]/.082)**2+(d[:,1]/.104)**2+(np.maximum(d[:,2],0)/.112)**2);f=1-(1-1/np.maximum(r,1))*m;D=np.zeros_like(VB);D[hv]=fw(c+d*f[:,None])-fw(VD[hv]);tick('dome moved %d, most %.3f'%((f<1).sum(),np.abs(D).max()));D=D@np.linalg.inv(np.array(o.matrix_world))[:3,:3].T
    for kb in o.data.shape_keys.key_blocks:b=np.empty(len(D)*3);kb.data.foreach_get('co',b);kb.data.foreach_set('co',(b.reshape(-1,3)+D).ravel())
    b=np.empty(len(D)*3);o.data.vertices.foreach_get('co',b);o.data.vertices.foreach_set('co',(b.reshape(-1,3)+D).ravel());o.data.update();VB=fit.verts(o);VD=inv(VB)
if H.get('dome'):dome()
k=Kit(o,VD,a,inv,H['sex']);H['wear'](k)
if H.get('soft') and not any(p.name in('cowl','hood','collar') for p in geo.PARTS):k.cowl(next(p.paint for p in geo.PARTS if p.name=='mail'),thick=.4,z1=1.472)
if H.get('locks'):k.fur_+=skin.locks(k,*H['locks'])
PP=geo.PARTS;tick('parts %d'%len(PP))
# hair that would come through a hat, a hood or a helmet is tucked in
def tuck():
    t=H.get('tuck');hv=np.array(sorted({v for p in o.data.polygons if p.material_index in(1,2) for v in p.vertices}));Q=VD[hv].copy();c=k.hc;d=Q-c
    if t=='hat':
        m=d[:,2]>.050;r=np.hypot(d[:,0]/.092,d[:,1]/.110);f=np.where(m&(r>1),1/np.maximum(r,1),1);Q[:,0]=c[0]+d[:,0]*f;Q[:,1]=c[1]+d[:,1]*f;Q[:,2]=np.where(m,c[2]+.05+(d[:,2]-.05)*.8,Q[:,2])
    else:
        bk=np.clip((d[:,1]+.02)/.04,0,1);lx,ly=(.086,.112);r=np.hypot(d[:,0]/lx,np.maximum(d[:,1],0)/ly);f=np.where(r>1,1/np.maximum(r,1),1);f=1-(1-f)*bk;Q[:,0]=c[0]+d[:,0]*f;Q[:,1]=c[1]+d[:,1]*np.where(d[:,1]>0,f,1);Q[:,2]=np.minimum(Q[:,2],c[2]+.118)
    D=np.zeros_like(VB);D[hv]=fw(Q)-fw(VD[hv]);mi=np.linalg.inv(np.array(o.matrix_world))[:3,:3];D=D@mi.T
    for kb in o.data.shape_keys.key_blocks:b=np.empty(len(D)*3);kb.data.foreach_get('co',b);kb.data.foreach_set('co',(b.reshape(-1,3)+D).ravel())
    b=np.empty(len(D)*3);o.data.vertices.foreach_get('co',b);o.data.vertices.foreach_set('co',(b.reshape(-1,3)+D).ravel());o.data.update()
    if t!='hat':
        import bmesh;bm=bmesh.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table();lay=bm.loops.layers.uv.active;mw=np.array(o.matrix_world);bad=[]
        for f in bm.faces:
            if f.material_index==2:
                u=[l[lay].uv for l in f.loops];z=np.mean([VD[v.index] for v in f.verts],0);front=z[1]<c[1]-.085 and abs(z[0])<.06 and abs(z[2]-c[2])<.045
                if not front:bad.append(f)   # eyelashes stay
        bmesh.ops.delete(bm,geom=bad,context='FACES');bm.to_mesh(o.data);bm.free()
if H.get('tuck'):tuck();VB=fit.verts(o)
# some heads come with bare shoulders: under a shirt only the neck itself stays
def neck():
    import bmesh;bm=bmesh.new();bm.from_mesh(o.data);bad=[]
    for f in bm.faces:
        if f.material_index==1:
            z=np.mean([VD[v.index] for v in f.verts],0)
            r=math.hypot(z[0]/.070,(z[1]-.010)/.078)
            if (z[2]<1.452 and r>1) or (z[2]<1.505 and r>1.22):bad.append(f)
    print('neck faces off',len(bad),'head centre',k.hc);bmesh.ops.delete(bm,geom=bad,context='FACES_ONLY');bm.to_mesh(o.data);bm.free()
if H.get('soft') and not any(p.name=='collar' for p in geo.PARTS):neck()
def tuck():
    """what is left of the shoulders is drawn in under the collar"""
    v=np.zeros(len(VD),bool)
    for f in o.data.polygons:
        if f.material_index==1:v[list(f.vertices)]=1
    q=VD-[0,.010,0];r=np.hypot(q[:,0]/.066,q[:,1]/.074);m=v&(VD[:,2]<1.53)&(r>1);D=np.zeros_like(VD);w=np.clip((1.53-VD[:,2])/.035,0,1);D[m]=(-(1-1/r)*w)[m,None]*(q*[1,1,0])[m];D=D@np.linalg.inv(np.array(o.matrix_world))[:3,:3].T
    for kb in o.data.shape_keys.key_blocks:b=np.empty(len(D)*3);kb.data.foreach_get('co',b);kb.data.foreach_set('co',(b.reshape(-1,3)+D).ravel())
    b=np.empty(len(D)*3);o.data.vertices.foreach_get('co',b);o.data.vertices.foreach_set('co',(b.reshape(-1,3)+D).ravel());o.data.update()
if H.get('soft') and H['sex']=='f' and not any(p.name=='collar' for p in geo.PARTS):tuck()
def slim():
    # what is fully covered moves inwards a little, so it never shows through the outfit
    c=np.zeros(len(VD));z=VD[:,2];x=np.abs(VD[:,0]);m=(z>.93)&(z<1.405)&(x<.19);c[m]=.012;c[(z>=1.405)&(z<1.43)&(x<.15)]=.004;
    if H['wear'].__name__=='base':c[(z>.14)&(z<=.93)]=.0
    d=-VD*[1,1,0];d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;D0=d*c[:,None]
    if H['wear'].__name__=='base':lg=(z>.10)&(z<=.95)&(x<.30);ax=np.stack([np.sign(VD[:,0])*np.interp(z,[.1,.5,.93],[.117,.110,.100]),np.interp(z,[.1,.5,.93],[.02,.0,.0]),z],1);e=(ax-VD)*[1,1,0];D0[lg]=(e*np.clip(.24*np.minimum((z-.10)/.08,1),0,.24)[:,None])[lg]
    D=D0@np.linalg.inv(np.array(o.matrix_world))[:3,:3].T
    for kb in o.data.shape_keys.key_blocks:b=np.empty(len(D)*3);kb.data.foreach_get('co',b);kb.data.foreach_set('co',(b.reshape(-1,3)+D).ravel())
    b=np.empty(len(D)*3);o.data.vertices.foreach_get('co',b);o.data.vertices.foreach_set('co',(b.reshape(-1,3)+D).ravel());o.data.update()
# ---- pictures
paint.rng=np.random.default_rng(7);B,C,R,M,N=paint.atlas(PP,SZ);tick('paint')
sv=lambda n,x:skin.sv(OUT+n,x)
sv('g_col',C);sv('g_nor',N*.5+.5);sv('g_orm',np.stack([np.ones_like(R),R,M],2))
ONE=H.get('piece')   # one piece of clothing by itself: no head, no body
if not ONE:tone=skin.head(H,OUT);tick('head')
slim()
if any(p.name=='gown' for p in PP):
    # thighs that nobody can see under a long skirt are left out
    import bmesh;bm=bmesh.new();bm.from_mesh(o.data);lim=.50 if H.get('closed') else .70
    bad=[f for f in bm.faces if f.material_index==0 and all(lim<VD[v.index][2]<.93 and abs(VD[v.index][0])<.30 for v in f.verts)];KEEPV=np.ones(len(VD),bool);bmesh.ops.delete(bm,geom=bad,context='FACES_ONLY');bm.to_mesh(o.data);bm.free()
# ---- weights
KEEP=[b.name for b in a.data.bones if not any(q in b.name for q in('Eye','Lip','lip','Mouth','brow','Cheek','Canin','Mass','Tong','Nose','Jaw')) or b.name in('Bip01 REye','Bip01 LEye')];ix={n:i for i,n in enumerate(KEEP)};CL=[f'cl{c}{r}' for c in range(3) for r in range(4)] if hasattr(k,'has_cloak') else [];ALL=KEEP+CL+(['propl'] if hasattr(k,'LP') else [])+['sword'];n0=len(KEEP);gn=[g.name for g in o.vertex_groups]
W=np.zeros((len(o.data.vertices),len(ALL)))
for v in o.data.vertices:
    for q in v.groups:W[v.index,ix.get(gn[q.group],ix['Bip01 Head'])]+=q.weight
W/=W.sum(1,keepdims=True)+1e-9;cl=np.zeros(len(VB),bool)
for p in o.data.polygons:
    if p.material_index==0:cl[list(p.vertices)]=True
if H.get('soft') and not H.get('under') and not H.get('piece'):
    f=lambda n,d:next((q.paint[1].get('trim' if q.paint[0] in('linen','stripes','check') else 'main',d) for q in PP if q.name==n and isinstance(q.paint,tuple)),d);u=f('mail','#4a4034');d=lambda c,q:'#%02x%02x%02x'%tuple(int(v*255*q) for v in paint._h(c));H['under']=(d(u,.62),d(f('leg','#2c2620'),.8))
if not ONE:skin.body(o,H['sex'],tone,OUT,H.get('under',('#4c4238','#3a322b')));tick('body')
CW=W[cl][:,:n0];KD=cKDTree(VB[cl]);FI=('Finger','Hand')
def near(P,ban,kk=16):
    w=CW.copy()
    for n in KEEP:
        if any(b in n for b in ban):w[:,ix[n]]=0
    d,i=KD.query(P,k=kk);q=1/(d+.01)**2;r=(w[i]*q[...,None]).sum(1);s=r.sum(1,keepdims=True);r=np.where(s>1e-6,r/np.maximum(s,1e-9),0);r[s[:,0]<=1e-6,ix['Bip01 Spine2']]=1;return r
def weigh(w,D,Bd,S):
    """D: place in the design space, Bd: on the body, S: side"""
    r=np.zeros((len(D),len(ALL)));I=lambda n:ix['Bip01 '+n];z=D[:,2]
    if w=='skirt':t=np.clip((1.02-z)/.44,0,1);l=1/(1+np.exp(-D[:,0]/.035));q=(.72+.16*np.clip(-D[:,1]/.12,0,1))*t**.7;r[:,I('Pelvis')]=1-q;r[:,I('L Thigh')]=q*l;r[:,I('R Thigh')]=q*(1-l)
    elif w=='gown':
        t=np.clip((1.0-z)/.42,0,1);l=1/(1+np.exp(-D[:,0]/.045));q=np.where(D[:,1]<0,.66+.30*np.clip(-D[:,1]/.10,0,1),.66*(1-.45*np.clip(D[:,1]/.25,0,1)))*np.clip(t*1.6,0,1)**.8;c=.30*np.clip((.52-z)/.42,0,1)*q*np.clip(.15+D[:,1]/.12,0,1)
        r[:,I('Pelvis')]=1-q
        for s,m in(('L',l),('R',1-l)):r[:,I(s+' Thigh')]=(q-c)*m;r[:,I(s+' Calf')]=c*m
    elif w=='cloak':
        t=np.clip((1.40-z)/1.10,0,1)*3.999;x=np.clip(D[:,0]/.26,-1,1)+1;top=np.clip((z-1.38)/.08,0,1)
        for c in range(3):
            wc=np.clip(1-np.abs(x-c),0,1)
            for j in range(4):r[:,n0+c*4+j]+=wc*np.clip(1-np.abs(np.maximum(t-.5,0)-j),0,1)*(1-top)
        r[:,I('Spine2')]+=top;r/=r.sum(1,keepdims=True)
    elif w=='hand':r[:,-1]=1
    elif w=='lhand':r[:,-2]=1
    elif w=='thigh':t=np.clip((.93-z)/.10,0,1);r[:,I(S+' Thigh')]=t;r[:,I('Pelvis')]=1-t;c=np.clip((.54-z)/.10,0,1);r[:,I(S+' Thigh')]*=1-c;r[:,I(S+' Calf')]=c*t
    elif w=='pelvis':r[:,I('Pelvis')]=1
    elif isinstance(w,tuple):r[:,I(S+' Clavicle')]=w[1];r[:,I(S+' UpperArm')]=1-w[1]
    elif w=='chest':r[:,I('Spine2')]=1
    elif w=='fore':r[:,I(S+' Forearm')]=1
    elif w=='lfore':r[:,I('L Forearm')]=1
    elif w=='uparm':r[:,I(S+' UpperArm')]=1
    elif w=='arm':A,B_=np.array([.21,.025,1.428]),np.array([.416,.019,1.23]);q=D*[1 if S=='L' else -1,1,1];d=(B_-A)/np.linalg.norm(B_-A);t=((q-B_)@d)/.11+.5;t=np.clip(t,0,1);t=t*t*(3-2*t);u=np.clip(.35-((q-A)@d)/.16,0,.6);r[:,I(S+' Forearm')]=t;r[:,I(S+' UpperArm')]=(1-t)*(1-u);r[:,I(S+' Clavicle')]=(1-t)*u
    elif w=='calf':r[:,I(S+' Calf')]=1
    elif w=='rcalf':r[:,I('R Calf')]=1
    elif w=='belt':r[:,I('Pelvis')]=.6;r[:,I('Spine')]=.4
    elif w in('head','headn'):
        q=np.clip((k.hc[2]-.10-z)/.14,0,1)*(1 if w=='headn' else 0);r[:,I('Head')]=1-q;r[:,I('Neck')]=q*.5;r[:,I('Spine2')]=q*.5
    elif w in('hood','hoodlow'):q=np.clip((k.hc[2]-.075-z)/.09,0,1);r[:,I('Head')]=1-q;r[:,I('Neck')]=q*.45;r[:,I('Spine2')]=q*.55
    elif w=='cowl':r[:,:n0]=near(Bd,('UpperArm','Forearm')+FI,8)
    elif w=='furw':r[:,:n0]=near(Bd,('Forearm','Head')+FI,20)
    elif w=='yoke':r[:,:n0]=near(Bd,('Forearm','Head')+FI,24)
    elif w=='trunk':r[:,:n0]=near(Bd,('UpperArm','Forearm','Neck','Clav','Thigh')+FI)
    else:raise Exception(w)
    return r
# ---- one mesh for all the gear
def facing(p):
    P=p.P;n=np.cross(P[1:,:-1]-P[:-1,:-1],P[:-1,1:]-P[:-1,:-1]);c=(P[1:,:-1]+P[:-1,1:])/2;f=p.fc
    if f=='own0':d=c-P.mean(0)[None,:-1]
    elif f=='own1':d=c-P.mean(1)[:-1,None]
    elif f=='axis0':d=(c-P.mean((0,1)))*[1,1,0]
    elif f=='head':d=c-k.hc
    elif f=='limb':
        best=None
        for A,B_ in(((.12,.025,1.45),(.21,.025,1.40)),((.21,.025,1.40),(.416,.019,1.23)),((.416,.019,1.23),(.588,-.081,1.046)),((.11,-.01,.53),(.117,.018,.05))):
            A,B_=np.array(A),np.array(B_);t=np.clip(((c-A)@(B_-A))/((B_-A)@(B_-A)),0,1);v=c-(A+t[...,None]*(B_-A));l=np.linalg.norm(v,axis=-1);best=v if best is None else np.where((l<np.linalg.norm(best,axis=-1))[...,None],v,best)
        d=best
    elif f=='axis':d=c*[1,1,0]
    else:d=np.broadcast_to(np.array(f,float),c.shape)
    return bool((n*d).sum()<0)
vs=[];fs=[];uv=[];ws=[];off=0
for p in PP:
    x,y,w,h=B[p.kw.get('share',p.name)];m,n=p.P.shape[:2];p.flip=facing(p);p.w_=p.weights
    for sd in((1,-1) if p.mirror else (1,)):
        D=p.P.reshape(-1,3)*[sd,1,1];Bd=D if p.w_ in('hand','lhand') else fw(D);i=np.arange(m*n).reshape(m,n)+off;q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],2).reshape(-1,4);u=p.uv.reshape(-1,2);uv.append(np.stack([(x+.5+u[:,0]*(w-1))/SZ,1-(y+.5+(1-u[:,1])*(h-1))/SZ],1))
        if (sd<0)!=p.flip:q=q[:,::-1]
        vs.append(Bd);fs.append(q);ws.append(weigh(p.w_,D,Bd,'L' if sd>0 else 'R'));off+=m*n
VV,FF,UU,GW=map(np.concatenate,(vs,fs,uv,ws))
def mesh(n,V,F,U,Wt):
    me=bpy.data.meshes.new(n);me.from_pydata(V.tolist(),[],[list(map(int,f)) for f in F])
    if U is not None:l=me.uv_layers.new(name='UVMap');li=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',li);l.data.foreach_set('uv',U[li].ravel())
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));me.update();x=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(x);x['W']=1;WT[n]=Wt;return x
WT={};g=mesh('Gear',VV,FF,UU,GW);objs=[g]
if k.fur_:
    V=[];F=[];U=[];Q=[];b=0
    for P,u,w in k.fur_:
        Bd=fw(P);V.append(Bd);U.append(u);n=len(P)//2-1;F+=[[b+2*i,b+2*i+1,b+2*i+3,b+2*i+2] for i in range(n)];b+=len(P)
        if w=='furw':rt=np.repeat(P[:2].mean(0)[None],len(P),0);Q.append((w,rt,fw(rt)))
        else:Q.append((w,P,Bd))
    FW=np.zeros((b,len(ALL)));pos=np.cumsum([0]+[len(q[1]) for q in Q])
    for w in {q[0] for q in Q}:
        i=[j for j,q in enumerate(Q) if q[0]==w];r=weigh(w,np.concatenate([Q[j][1] for j in i]),np.concatenate([Q[j][2] for j in i]),'L');FW[np.concatenate([np.arange(pos[j],pos[j+1]) for j in i])]=r
    V=np.concatenate(V);f=mesh('Fur',V,F,np.concatenate(U),FW);vn=np.empty(len(V)*3);f.data.vertices.foreach_get('normal',vn);vn=vn.reshape(-1,3);hh=np.concatenate([np.full(len(q[1]),q[0] in('head','headn')) for q in Q]);c=fw(k.hc[None])[0]-[0,0,.02];d=V[hh]-c;vn[hh]=d/np.linalg.norm(d,axis=1,keepdims=True);f.data.normals_split_custom_set_from_vertices(vn.tolist());objs.append(f);skin.sheet(OUT,H.get('wing'))
if k.glow:
    V=[];F=[];Q=[];CO=[];b=0
    for P,fa,col,w in k.glow:
        V.append(P if w in('hand','lhand') else fw(P));Q.append(weigh(w,P,V[-1],'L'));F+=[[b+i for i in q] for q in fa];CO.append(np.repeat([list(paint._h(col)**2.2)+[1]],len(P),0));b+=len(P)
    gl=mesh('Glow',np.concatenate(V),F,None,np.concatenate(Q));gl.data.polygons.foreach_set('use_smooth',np.zeros(len(F),bool));ca=gl.data.color_attributes.new('Color','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.concatenate(CO).ravel().astype('f4'));gl.data.color_attributes.active_color=ca;objs.append(gl)
tick('meshes, gear tris %d fur %d'%(len(FF)*2,sum(len(p[0])-2 for p in k.fur_)))
# ---- materials
def img(p,data=0):
    i=bpy.data.images.load(p,check_existing=True)
    if data:i.colorspace_settings.name='Non-Color'
    return i
def mat(n,col,nor=None,rough=.6,alpha=0,orm=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;m.use_backface_culling=False;t=m.node_tree;b=t.nodes['Principled BSDF'];q=t.nodes.new('ShaderNodeTexImage');q.image=img(OUT+col+'.png');t.links.new(q.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough
    if alpha:t.links.new(q.outputs[1],b.inputs['Alpha'])
    if nor:q=t.nodes.new('ShaderNodeTexImage');q.image=img(OUT+nor+'.png',1);x=t.nodes.new('ShaderNodeNormalMap');t.links.new(q.outputs[0],x.inputs[1]);t.links.new(x.outputs[0],b.inputs['Normal'])
    if orm:q=t.nodes.new('ShaderNodeTexImage');q.image=img(OUT+orm+'.png',1);x=t.nodes.new('ShaderNodeSeparateColor');t.links.new(q.outputs[0],x.inputs[0]);t.links.new(x.outputs[1],b.inputs['Roughness']);t.links.new(x.outputs[2],b.inputs['Metallic'])
    return m
if ONE:
    for i in range(3):o.data.materials[i]=bpy.data.materials.new(('Cloth','Skin','Hair')[i]);o.data.materials[i].use_nodes=True
else:o.data.materials[0]=mat('Cloth','b_col','b_nor',.9);o.data.materials[1]=mat('Skin','h_col','h_nor',.48);o.data.materials[2]=mat('Hair','hair',None,.8,1);
g.data.materials.append(mat('Gear','g_col','g_nor',.6,0,'g_orm'))
for x in objs[1:]:
    if x.name=='Fur':x.data.materials.append(mat('Fur','fur',None,.9,1))
    else:
        m=bpy.data.materials.new('Glow');m.use_nodes=True;t=m.node_tree;v=t.nodes.new('ShaderNodeVertexColor');v.layer_name='Color';b=t.nodes['Principled BSDF'];t.links.new(v.outputs[0],b.inputs['Base Color']);t.links.new(v.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=4;x.data.materials.append(m)
# ---- soft shadows where things touch
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=False;sc.render.threads_mode='FIXED';sc.render.threads=H.get('threads',2);sc.world=bpy.data.worlds.new('ao');sc.world.light_settings.distance=.22
def bake(x,res=1024):
    ai=bpy.data.images.new('ao'+x.name,res,res);ai.colorspace_settings.name='Non-Color'
    for i,m in enumerate(x.data.materials):t=m.node_tree;q=t.nodes.new('ShaderNodeTexImage');q.name='BK';q.image=ai if i==0 else bpy.data.images.new('dump',16,16);t.nodes.active=q
    bpy.context.view_layer.objects.active=x;[y.select_set(y is x) for y in bpy.data.objects];bpy.ops.object.bake(type='AO',margin=6,use_clear=True)
    for m in x.data.materials:m.node_tree.nodes.remove(m.node_tree.nodes['BK'])
    p=np.array(ai.pixels[:]).reshape(res,res,4)[::-1,:,0];r=SZ//res if x is g else 2;return GF(p,1.4).repeat(r,0).repeat(r,1)
px=bake(g);sv('g_col',C*((.68 if H.get('soft') else .30)+(.32 if H.get('soft') else .70)*np.clip(px*1.25,0,1))[...,None]);sv('g_orm',np.stack([np.clip(px*1.15,0,1),R,M],2));
if not ONE:px=bake(o);sv('b_col',skin.rd(OUT+'b_col.png')*(.3+.7*np.clip(px*1.2,0,1))[...,None]);
[i.reload() for i in bpy.data.images if i.name.split('.')[0] in('g_col','g_orm','b_col')];tick('shadows')
# ---- bones
D=bpy.data.objects;bpy.context.view_layer.objects.active=a;[x.select_set(x is a) for x in D];bpy.ops.object.mode_set(mode='EDIT');E=a.data.edit_bones;I=a.matrix_world.inverted()
for b in list(E):
    if b.name not in ix:E.remove(b)
if CL:
    Z=[1.40,1.12,.84,.56,.28];pt=lambda c,r:I@Vector(fw(np.array([[(c-1)*.26*(.8+.05*r),.235+.03*(1.4-Z[r])-(.06 if c!=1 else 0),Z[r]]]))[0])
    for c in range(3):
        for r in range(4):b=E.new(f'cl{c}{r}');b.head=pt(c,r);b.tail=pt(c,r+1);b.parent=E[f'cl{c}{r-1}'] if r else E['Bip01 Spine2']
if not hasattr(k,'SW'):k.grip()
b=E.new('sword');c_,d_,n_=k.SW;b.head=I@Vector(c_);b.tail=I@Vector(c_+d_*.3);b.align_roll(I.to_3x3()@Vector(n_));b.parent=E['Bip01 R Hand']
if hasattr(k,'LP'):b=E.new('propl');b.head=I@Vector(k.LP);b.tail=I@Vector(k.LP+np.array([0,0,.2]));b.parent=E['Bip01 L Hand']
bpy.ops.object.mode_set(mode='OBJECT')
def setw(x,w):
    x.vertex_groups.clear();i4=np.argsort(-w,1)[:,:4];gs=[x.vertex_groups.new(name=n) for n in ALL]
    for v in range(len(w)):
        s=w[v,i4[v]];s=s/s.sum()
        for j,q in zip(i4[v],s):
            if q>.004:gs[j].add([v],float(q),'REPLACE')
setw(o,W)
for x in objs:setw(x,WT[x.name]);m=x.modifiers.new('Armature','ARMATURE');m.object=a;mw=x.matrix_world.copy();x.parent=a;x.matrix_world=mw
bpy.context.view_layer.objects.active=o;[x.select_set(x is o) for x in D];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
for x in list(D):
    if x.type=='MESH' and x.name.startswith('Body'):
        x.name={'Cloth':'Cloth','Skin':'Head','Hair':'Hair'}[x.data.materials[0].name.split('.')[0]]
        if x.name!='Head' and x.data.shape_keys:bpy.context.view_layer.objects.active=x;x.shape_key_clear()
c=D['Cloth'];mw=c.matrix_world;mi=mw.inverted();zz=fw(np.array([[0,0,1.36]]))[0][2]
for v in c.data.vertices:
    p=mw@v.co
    if p.z>zz and abs(p.x)<.2:p.z-=.05*min(1,(p.z-zz)/.05);p.y*=.88 if H['sex']=='m' else .94;v.co=mi@p
if H.get('bones'):
    # no body: the bones from bk/beasts.py, each piece held by its own joint
    for n in('Cloth','Head','Hair'):
        if n in D:D.remove(D[n])
    old=set(D);bpy.ops.import_scene.gltf(filepath='/tmp/h/b_bones/b_bones.glb');new=[x for x in D if x not in old]
    bs=[x for x in new if x.type=='MESH']
    for x in bs:mw=x.matrix_world.copy();x.parent=None;x.matrix_world=mw;x.vertex_groups.clear();x.vertex_groups.new(name=x.name.split('.')[0]).add(range(len(x.data.vertices)),1.,'REPLACE')
    bpy.ops.object.select_all(action='DESELECT');[x.select_set(True) for x in bs];bpy.context.view_layer.objects.active=bs[0];bpy.ops.object.join();b=bs[0];b.name='Bones';b.data.materials[0].name='Bones';q=b.modifiers.new('Armature','ARMATURE');q.object=a;mw=b.matrix_world.copy();b.parent=a;b.matrix_world=mw
    for x in list(D):
        if x in new and x.type=='EMPTY':D.remove(x)
a.animation_data_clear();tick('rigged')
if '--pic' in sys.argv or os.environ.get('PIC'):
    from lib import stage,shot;sc.world=None;cam=stage((520,820),10);sc.render.threads=2;z=k.hc[2] if H['sex']=='m' else fw(k.hc[None])[0][2]
    for q,(ps,at,l) in enumerate((((-1.1,-4.6,1.25),(0,0,.94),72),((.42,-1.5,z+.06),(0,0,z-.10),62),((1.8,4.4,1.5),(0,0,.94),72))):shot(cam,ps,at,l,OUT+'%d.jpg'%q)
    w=Image.new('RGB',(1560,820));[w.paste(Image.open(OUT+'%d.jpg'%q),(q*520,0)) for q in range(3)];w.save(f'/tmp/h/{name}.jpg');tick('pictures')
    for x in list(D):
        if x.type in('LIGHT','CAMERA'):D.remove(x)
if ONE:
    for x in list(D):
        if x.type=='MESH' and x not in objs:D.remove(x)
# ---- smaller pictures for the web
q=H.get('web',(2048,1024,1024));fin={}
def pic(n,s,jpg=88):
    i=Image.open(OUT+n+'.png').resize((s,s),Image.LANCZOS);p=OUT+'w_'+n+('.jpg' if jpg else '.png')
    if jpg:i.convert('RGB').save(p,quality=jpg,subsampling=0 if 'nor' in n else 2)
    else:i.save(p)
    fin[n]=p
pic('g_col',q[0],86);pic('g_nor',q[0],84);pic('g_orm',q[1],86);
if not ONE:pic('b_col',q[1]);pic('b_nor',q[1]//2);pic('h_col',q[2],91);pic('h_nor',q[2],88);pic('hair',q[2],0)
if k.fur_:pic('fur',min(1024,q[2]),0)
for i in bpy.data.images:
    n=i.name.split('.')[0]
    if n in fin:i.filepath=fin[n];i.reload()
bpy.ops.export_scene.gltf(filepath=OUT+name+'.glb',export_format='GLB',export_animations=False,export_image_format='AUTO',export_yup=True,export_morph_normal=False,export_skins=True,export_def_bones=False,export_apply=False,export_lights=False,export_cameras=False)
tick('glb %.1f MB'%(os.path.getsize(OUT+name+'.glb')/1e6))
if '--blend' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=OUT+name+'.blend')
