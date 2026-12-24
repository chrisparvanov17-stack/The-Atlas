import sys;sys.path.insert(0,'/home/user/hero3d')
import bpy,numpy as np,pickle,time,math
from mathutils import Matrix,Quaternion,Vector
from scipy.spatial import cKDTree
t0=time.time();bpy.ops.wm.open_mainfile(filepath='/tmp/h/hero.blend');D=bpy.data.objects;sc=bpy.context.scene;sc.render.fps=30
o,g,f,a=D['Body'],D['Gear'],D['Fur'],D['Bip01'];own=pickle.load(open('/tmp/h/own.pkl','rb'))
FACE=lambda n:any(k in n for k in('Eye','Lip','lip','Mouth','brow','Cheek','Canin','Mass','Tong','Nose','Jaw'))
# --- weights of the body, face bones folded into the head (expressions use shapes instead)
gn=[x.name for x in o.vertex_groups];KEEP=[b.name for b in a.data.bones if not FACE(b.name) or b.name in('Bip01 REye','Bip01 LEye')];ix={n:i for i,n in enumerate(KEEP)}
W=np.zeros((len(o.data.vertices),len(KEEP)))
for v in o.data.vertices:
    for q in v.groups:
        n=gn[q.group];W[v.index,ix.get(n,ix['Bip01 Head'])]+=q.weight
W/=W.sum(1,keepdims=True)+1e-9
MW=o.matrix_world;BV=np.array([MW@v.co for v in o.data.vertices]);cloth=np.zeros(len(BV),bool)
for p in o.data.polygons:
    if p.material_index==0:
        for v in p.vertices:cloth[v]=True
CW,CV=W[cloth],BV[cloth];KD=cKDTree(CV)
def near(P,ban=(),k=8):
    w=CW.copy()
    for n in KEEP:
        if any(b in n for b in ban):w[:,ix[n]]=0
    d,i=KD.query(P,k=k);q=1/(d+.01)**2;r=(w[i]*q[...,None]).sum(1);s=r.sum(1,keepdims=True);r=np.where(s>1e-6,r/np.maximum(s,1e-9),0);r[s[:,0]<=1e-6,ix['Bip01 Spine2']]=1;return r
CL=[f'cl{c}{r}' for c in range(3) for r in range(4)];ALL=KEEP+CL+['sword']
def gear():
    V=own['V'];O=own['own'];G=np.zeros((len(V),len(ALL)));nm=np.array([x[0] for x in O]);sd=np.array([x[2] for x in O]);n0=len(KEEP);F='Finger','Hand'
    for n in dict.fromkeys(nm.tolist()):
        for s in(1,-1):
            q=(nm==n)&(sd==s)
            if not q.any():continue
            P=V[q];wt=O[np.nonzero(q)[0][0]][1];S='L' if s>0 else 'R';r=np.zeros((len(P),len(ALL)))
            if wt=='skirt':
                t=np.clip((1.02-P[:,2])/.44,0,1);l=1/(1+np.exp(-P[:,0]/.035));k=.72*t**.8;r[:,ix['Bip01 Pelvis']]=1-k;r[:,ix['Bip01 L Thigh']]=k*l;r[:,ix['Bip01 R Thigh']]=k*(1-l)
            elif wt=='cloak':
                t=np.clip((1.40-P[:,2])/1.10,0,1)*3.999;x=np.clip(P[:,0]/.26,-1,1)+1;top=np.clip((P[:,2]-1.38)/.08,0,1)
                for c in range(3):
                    wc=np.clip(1-np.abs(x-c),0,1)
                    for j in range(4):r[:,n0+c*4+j]+=wc*np.clip(1-np.abs(np.maximum(t-.5,0)-j),0,1)*(1-top)
                r[:,ix['Bip01 Spine2']]+=top;r/=r.sum(1,keepdims=True)
            elif wt=='hand':r[:,-1]=1
            elif wt=='pelvis':r[:,ix['Bip01 Pelvis']]=1
            elif isinstance(wt,tuple):r[:,ix[f'Bip01 {S} Clavicle']]=wt[1];r[:,ix[f'Bip01 {S} UpperArm']]=1-wt[1]
            elif n in('clasp','chain'):r[:,ix['Bip01 Spine2']]=1
            elif n in('bracer',) or n[:3]=='spl':r[:,ix[f'Bip01 {S} Forearm']]=1
            elif n=='mail':r[:,ix[f'Bip01 {S} UpperArm']]=1
            elif n in('shaft','shin'):r[:,ix[f'Bip01 {S} Calf']]=1
            elif n in('belt','belt2','buckle'):r[:,ix['Bip01 Pelvis']]=.6;r[:,ix['Bip01 Spine']]=.4
            elif n=='cowl':r[:,:n0]=near(P,('UpperArm','Forearm')+F)
            elif n=='fur':
                r[:,:n0]=near(P,('Forearm','Head')+F,20)
            else:r[:,:n0]=near(P,('UpperArm','Forearm','Neck','Clav','Thigh')+F,16)
            G[q]=r
    return G,V
GW,GV=gear()
fv=np.array([v.co for v in f.data.vertices]);nf=own['NFUR'];root=np.repeat(fv[:nf].reshape(-1,4,3)[:,:2].mean(1),4,0);FW=np.zeros((len(fv),len(ALL)));FW[:nf,:len(KEEP)]=near(root,('Forearm','Head','Finger','Hand'),20);FW[nf:,ALL.index('Bip01 Head')]=1
# --- cloak bones
bpy.context.view_layer.objects.active=a;[x.select_set(x is a) for x in D];bpy.ops.object.mode_set(mode='EDIT');E=a.data.edit_bones;I=a.matrix_world.inverted()
for b in list(E):
    if b.name not in ix:E.remove(b)
Z=[1.40,1.12,.84,.56,.28]
for c in range(3):
    for r in range(4):
        b=E.new(f'cl{c}{r}');x=(c-1)*.26;y=lambda z:.235+.03*(1.4-z)-(.06 if c!=1 else 0);b.head=I@Vector((x*(.8+.05*r),y(Z[r]),Z[r]));b.tail=I@Vector((x*(.85+.05*r),y(Z[r+1]),Z[r+1]));b.parent=E[f'cl{c}{r-1}'] if r else E['Bip01 Spine2']
b=E.new('sword');C_,d_,n_=own['SW'];b.head=I@Vector(C_);b.tail=I@Vector(C_+d_*.3);b.align_roll(I.to_3x3()@Vector(n_));b.parent=E['Bip01 R Hand']
bpy.ops.object.mode_set(mode='OBJECT')
def setw(ob,w):
    ob.vertex_groups.clear();i4=np.argsort(-w,1)[:,:4];gs=[ob.vertex_groups.new(name=n) for n in(ALL if w.shape[1]==len(ALL) else KEEP)]
    for v in range(len(w)):
        s=w[v,i4[v]];s=s/s.sum()
        for k,q in zip(i4[v],s):
            if q>.004:gs[k].add([v],float(q),'REPLACE')
# shapes: keep the few the game plays
KS=dict(AK_09_EyeBlinkLeft='blinkL',AK_10_EyeBlinkRight='blinkR',AU_04_BrowLowerer='angry',HB_07_MouthSmile='smile',AK_25_JawOpen='open',AU_20_LipStretcher='grit',AK_03_BrowInnerUp='worry')
for k in list(o.data.shape_keys.key_blocks)[1:]:
    if k.name in KS:k.name=KS[k.name]
    else:o.shape_key_remove(k)
setw(o,W)
for ob,w in((g,GW),(f,FW)):
    setw(ob,w)
    if ob is g:
        import bmesh
        sw=np.array([x[0][:3]=='sw_' for x in own['own']]);s2=g.copy();s2.data=g.data.copy();s2.name='Sword';sc.collection.objects.link(s2)
        for q,kp in((g,~sw),(s2,sw)):
            bm=bmesh.new();bm.from_mesh(q.data);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[bm.verts[i] for i in np.nonzero(~kp)[0]],context='VERTS');bm.to_mesh(q.data);bm.free()
        m=s2.modifiers.new('Armature','ARMATURE');m.object=a;mw=s2.matrix_world.copy();s2.parent=a;s2.matrix_world=mw
    m=ob.modifiers.new('Armature','ARMATURE');m.object=a;mw=ob.matrix_world.copy();ob.parent=a;ob.matrix_world=mw
# body in three pieces, so only the face carries shapes
bpy.context.view_layer.objects.active=o;[x.select_set(x is o) for x in D];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
for ob in list(D):
    if ob.type=='MESH' and ob.name.startswith('Body'):
        ob.name={'Cloth':'Cloth','Skin':'Head','Hair':'Hair'}[ob.data.materials[0].name.split('.')[0]]
        if ob.name!='Head':
            bpy.context.view_layer.objects.active=ob
            if ob.data.shape_keys:ob.shape_key_clear()
k=D['Cloth'];mw=k.matrix_world;mi=mw.inverted()
for v in k.data.vertices:
    p=mw@v.co
    if p.z>1.36 and abs(p.x)<.2:p.z-=.05*min(1,(p.z-1.36)/.05);p.y*=.88;v.co=mi@p
print('rigged',time.time()-t0)
# --- movements
a.animation_data_clear()
for x in list(bpy.data.actions):bpy.data.actions.remove(x)
RK='/home/user/microsoft/microsoft-rocketbox/Assets/Animations/all_animations_max_motextr_';AT='/home/user/The-Atlas/assets/people/'
B=[b.name for b in a.data.bones if b.name.startswith('Bip01') and 'Eye' not in b.name];rest={b:a.data.bones[b].matrix_local.copy() for b in B};par={b:(a.data.bones[b].parent.name if a.data.bones[b].parent else None) for b in B}
AM=a.matrix_world.copy();AR=AM.to_quaternion()
def write(name,frames,step):
    """frames: list of ({bone: rotation in the armature's space}, hip position)"""
    act=bpy.data.actions.new(name);a.animation_data_create();a.animation_data.action=act;prev={}
    for k,(R,hip) in enumerate(frames):
        t=1+k*step
        for b in B:
            p=par[b];rl=rest[b].to_quaternion();pr=rest[p].to_quaternion() if p else Quaternion();l=(pr.inverted()@rl).inverted()@((R[p] if p else Quaternion()).inverted()@R[b]);pb=a.pose.bones[b];pb.rotation_mode='QUATERNION'
            if b in prev and prev[b].dot(l)<0:l.negate()
            prev[b]=l.copy();pb.rotation_quaternion=l;pb.keyframe_insert('rotation_quaternion',frame=t)
            if not p:pb.location=rl.inverted()@(hip-rest[b].translation);pb.keyframe_insert('location',frame=t)
    act.use_fake_user=True;print(name,len(frames),'keys')
def purge(before):
    for x in list(D):
        if x.name not in before:bpy.data.objects.remove(x)
def curl(R,s,am,th=.35):
    """close the hand round the grip: finger rotations relative to the hand, each joint bent"""
    H=f'Bip01 {s} Hand';hr=R[H]@rest[H].to_quaternion().inverted()
    for fi in range(5):
        prv=hr
        for j,n in enumerate([f'Bip01 {s} Finger{fi}',f'Bip01 {s} Finger{fi}1',f'Bip01 {s} Finger{fi}2']):
            if n not in rest:continue
            q=rest[n].to_quaternion();ax=(q@Vector((0,0,1)));an=(am[j] if fi else th*[.5,.7,.9][j]);prv=prv@Quaternion(ax,an);R[n]=prv@q
SRC={}
def rocket(name,file,loop=None,step=2,inplace=False,hold=True,lift=None):
    before=set(x.name for x in D);import os
    p=RK+file+'.max.fbx'
    bpy.ops.import_scene.fbx(filepath=p);s=[x for x in D if x.name not in before and x.type=='ARMATURE'][0];ac=s.animation_data.action;f0,f1=[int(round(v)) for v in ac.frame_range];Q=[]
    for t in range(f0,f1+1):
        sc.frame_set(t);M=s.matrix_world;mr=M.to_quaternion();Rr={};
        for b in B:
            pb=s.pose.bones.get(b)
            if pb:Rr[b]=AR.inverted()@(mr@pb.matrix.to_quaternion())
        Q.append((Rr,AM.inverted()@(M@s.pose.bones['Bip01 Pelvis'].matrix.translation)))
    for b in B:
        if b not in Q[0][0]:
            for R,h in Q:R[b]=(R[par[b]]@rest[par[b]].to_quaternion().inverted()@rest[b].to_quaternion()) if par[b] in R else rest[b].to_quaternion()
    purge(before);n=len(Q)
    if loop=='gait':
        # find one full stride: the pose that comes back closest to where it started
        key=[np.concatenate([np.array(q[0][b]@Vector((1,0,0))) for b in('Bip01 L Thigh','Bip01 R Thigh','Bip01 L Calf','Bip01 R Calf','Bip01 L UpperArm','Bip01 R UpperArm')]) for q in Q];best=(9e9,0,0)
        for i in range(0,n-14):
            for j in range(i+14,min(n,i+45)):
                d=np.linalg.norm(key[i]-key[j])+(np.linalg.norm(key[i+1]-key[j+1]) if j+1<n else .3)
                if d<best[0]-1e-3:best=(d,i,j)
        print(name,'stride',best,n);Q=Q[best[1]:best[2]+1]
    if loop=='cut':Q=Q[:lift];loop=None
    if loop=='long':Q=Q[:min(n,lift or 200)]
    N=len(Q);h0,h1=Q[0][1],Q[-1][1]
    if inplace:
        v=(h1-h0)/(N-1);rx=rest['Bip01 Pelvis'].translation;m=sum((q[1]-v*i for i,q in enumerate(Q)),Vector())/N;Z_=AM.inverted().to_quaternion()@Vector((0,0,1))
        Q=[(R,h-v*i-(m-rx)+Z_*((m-rx).dot(Z_))) for i,(R,h) in enumerate(Q)];print('  speed m/s',(AM.to_quaternion()@Vector([x*.01 for x in v])).length*30 if AM.to_scale()[0]<.1 else v.length*30)
    if loop:
        # let the last frames flow into the first
        bl=min(N//3,8 if loop=='gait' else 20)
        for k in range(bl):
            w=(k+1)/bl;w=w*w*(3-2*w);i=N-bl+k;R,h=Q[i];R2,h2=Q[0]
            if loop=='gait':
                R2,h2=Q[0];w=((k+1)/bl)**2
            Q[i]=({b:R[b].slerp(R2[b],w) for b in B},h.lerp(h2,w))
    F=Q[::step]+([Q[-1]] if (N-1)%step else [])
    for R,h in F:
        if hold:curl(R,'R',(1.25,1.5,.9),.9)
        curl(R,'L',(.35,.5,.35),.25)
    SRC[name]=F;write(name,F,step)
def sw(name,src,**k):SRC[name]=SRC[src]
if 1:
    rocket('idle','static/m_idle_breathe_01','long',3,lift=160)
    rocket('walk','xy/m_walk_neutral','gait',1,True);rocket('run','xy/m_run_neutral','gait',1,True)
    rocket('look','static/m_idle_look_around_01','long',3,lift=170)
    rocket('talk','static/m_gestic_talk_neutral_01','long',3,hold=False,lift=150);rocket('cheer','static/m_cheer_01','cut',2,lift=100);rocket('wave','static/m_wave_01',None,2,hold=False)
# movements the library lacks (strike, hit, fall ...) come from the game's own set, moved bone by bone onto this skeleton
import json,struct
def glb(fn):
    b=open(fn,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);bin_=b[28+l:]
    def acc(i):
        A=j['accessors'][i];v=j['bufferViews'][A['bufferView']];n={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[A['type']];ty={5126:'<f4',5122:'<i2',5120:'i1',5123:'<u2',5121:'u1'}[A['componentType']];o_=v.get('byteOffset',0)+A.get('byteOffset',0);sz=np.dtype(ty).itemsize*n;st_=v.get('byteStride',sz)
        r=np.stack([np.frombuffer(bin_,ty,n,o_+k*st_) for k in range(A['count'])]).astype(float)
        return r/({5122:32767.,5120:127.}.get(A['componentType'],1) if A.get('normalized') else 1)
    return j,acc
bj,_=glb(AT+'body_m.glb');mj,macc=glb(AT+'moves.glb');NN=bj['nodes'];nid={n.get('name'):i for i,n in enumerate(NN)};NP={c:i for i,n in enumerate(NN) for c in n.get('children',[])}
Y=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
def trs(n):return Vector(n.get('translation',(0,0,0))),Quaternion((lambda r:(r[3],r[0],r[1],r[2]))(n.get('rotation',(0,0,0,1)))),n.get('scale',(1,1,1))
def fk(T):
    M={}
    def g(i):
        if i in M:return M[i]
        t,r,c=T.get(i) or trs(NN[i]);m=Matrix.LocRotScale(t,r,Vector(c));M[i]=(g(NP[i])@m) if i in NP else m;return M[i]
    return {n:Y@g(nid[n]) for n in USED}
USED=['pelvis','spine_01','spine_02','spine_03','neck_01','Head']+[f'{q}_{l}' for l in 'lr' for q in('clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball','middle_01','index_01','pinky_01')]
sr=fk({});print('rest hip',[round(v,2) for v in sr['pelvis'].translation])
MAP={'Bip01 Pelvis':('pelvis','spine_01'),'Bip01 Spine':('spine_01','spine_02'),'Bip01 Spine1':('spine_02','spine_03'),'Bip01 Spine2':('spine_03','neck_01'),'Bip01 Neck':('neck_01','Head'),'Bip01 Head':('Head',None)}
TC={'Bip01 Pelvis':'Bip01 Spine','Bip01 Spine':'Bip01 Spine1','Bip01 Spine1':'Bip01 Spine2','Bip01 Spine2':'Bip01 Neck','Bip01 Neck':'Bip01 Head'}
for S,l in(('L','l'),('R','r')):
    for t,q,tc,qc in(('Clavicle','clavicle','UpperArm','upperarm'),('UpperArm','upperarm','Forearm','lowerarm'),('Forearm','lowerarm','Hand','hand'),('Hand','hand','Finger2','middle_01'),('Thigh','thigh','Calf','calf'),('Calf','calf','Foot','foot'),('Foot','foot','Toe0','ball'),('Toe0','ball',None,None)):
        MAP[f'Bip01 {S} {t}']=(f'{q}_{l}',qc and f'{qc}_{l}');TC[f'Bip01 {S} {t}']=tc and f'Bip01 {S} {tc}'
AL={}
for b,(q,qc) in MAP.items():
    c=TC.get(b)
    if qc and c:
        dt=(AM@rest[c].translation-AM@rest[b].translation).normalized();ds=(sr[qc].translation-sr[q].translation).normalized();AL[b]=dt.rotation_difference(ds)
        if 'Hand' in b:
            S=b[6];i=lambda M,x,y:(M(x)-M(y));ft=lambda n:AM@rest[n].translation
            t2=(ft(f'Bip01 {S} Finger1')-ft(f'Bip01 {S} Finger4'));s2=(sr['index_01_'+S.lower()].translation-sr['pinky_01_'+S.lower()].translation)
            fr=lambda d,e:(lambda z,y:Matrix((d,y,z)).transposed().to_quaternion())((d.cross(e)).normalized(),((d.cross(e)).normalized()).cross(d));AL[b]=fr(ds,s2)@fr(dt,t2).inverted()
    else:AL[b]=AL.get({'Bip01 Head':'Bip01 Neck'}.get(b,b.replace('Toe0','Foot')),Quaternion())
AL['Bip01 Pelvis']=Quaternion();AL['Bip01 Head']=Quaternion()
ratio=(AM@rest['Bip01 Pelvis'].translation).z/sr['pelvis'].translation.z
def ported(name,an,fps,hold=True):
    ch=[(nid.get(mj['nodes'][c['target']['node']].get('name')),c['target']['path'],macc(an['samplers'][c['sampler']]['input'])[:,0],macc(an['samplers'][c['sampler']]['output'])) for c in an['channels']];T1=max(c[2][-1] for c in ch);n=max(2,int(round(T1*fps))+1);F=[]
    for k in range(n):
        t=T1*k/(n-1);T={}
        for i,pt,ti,v in ch:
            if i is None:continue
            q=T.setdefault(i,list(trs(NN[i])));e=int(np.clip(np.searchsorted(ti,t)-1,0,len(ti)-2)) if len(ti)>1 else 0
            if len(ti)>1:
                w=float(np.clip((t-ti[e])/(ti[e+1]-ti[e]),0,1));A,B_=v[e],v[e+1]
            else:w=0;A=B_=v[0]
            if pt=='rotation':q[1]=Quaternion((A[3],*A[:3])).slerp(Quaternion((B_[3],*B_[:3])),w)
            elif pt=='translation':q[0]=Vector(A*(1-w)+B_*w)
        P=fk(T);R={}
        for b,(q,qc) in MAP.items():R[b]=AR.inverted()@(P[q].to_quaternion()@sr[q].to_quaternion().inverted()@AL[b]@(AR@rest[b].to_quaternion()))
        for b in B:
            if b not in R:R[b]=R[par[b]]@rest[par[b]].to_quaternion().inverted()@rest[b].to_quaternion()
        d=(P['pelvis'].translation-sr['pelvis'].translation)*ratio
        if hold:curl(R,'R',(1.25,1.5,.9),.9)
        curl(R,'L',(.35,.5,.35) if name not in('ready','slash') else (.7,.9,.5),.3);F.append((R,AM.inverted()@(AM@rest['Bip01 Pelvis'].translation+d)))
    write(name,F,30*T1/(n-1))
for an in mj['animations']:
    n=an['name']
    if n in('cast','jump','hit','die','use','sit','ready','slash','yes','arms'):ported(n,an,30 if n in('slash','hit','cast') else 15,n not in('sit','yes','arms'))
a.animation_data.action=None
for pb in a.pose.bones:pb.matrix_basis=Matrix()
a.animation_data.action=bpy.data.actions['idle'];sc.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath='/tmp/h/rigged.blend')
for x in list(bpy.data.actions):
    if 'Take' in x.name or x.name=='arms':bpy.data.actions.remove(x)
exec(open('/home/user/hero3d/export.py').read());print('all',time.time()-t0)
