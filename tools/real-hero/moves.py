"""python moves.py m|f: every movement for one body, written once and shared by all characters with it"""
import sys;sys.path.insert(0,'/home/user/hero3d/mk');sys.path.append('/home/user/hero3d');SX=sys.argv[1]
import bpy,numpy as np,math,time,os
from mathutils import Matrix,Quaternion,Vector
import fit;t0=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);o,a=fit.load(fit.BASE[SX],0);a.name='Bip01';D=bpy.data.objects;sc=bpy.context.scene;sc.render.fps=30
for x in list(bpy.data.actions):bpy.data.actions.remove(x)
FACE=('Eye','Lip','lip','Mouth','brow','Cheek','Canin','Mass','Tong','Nose','Jaw')
bpy.context.view_layer.objects.active=a;[x.select_set(x is a) for x in D];bpy.ops.object.mode_set(mode='EDIT')
for b in list(a.data.edit_bones):
    if any(q in b.name for q in FACE):a.data.edit_bones.remove(b)
bpy.ops.object.mode_set(mode='OBJECT');bpy.data.objects.remove(o)
# --- movements
a.animation_data_clear()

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
    rocket('idle','static/'+SX+'_idle_breathe_01','long',3,lift=160)
    rocket('walk','xy/'+SX+'_walk_neutral','gait',1,True);rocket('run','xy/'+SX+'_run_neutral','gait',1,True)
    rocket('look','static/'+SX+'_idle_look_around_01','long',3,lift=170)
    rocket('talk','static/'+SX+'_gestic_talk_neutral_01','long',3,hold=False,lift=150);rocket('cheer','static/'+SX+'_cheer_01','cut',2,lift=100);rocket('wave','static/'+SX+'_wave_01',None,2,hold=False)
# movements the library lacks (strike, hit, fall ...) come from the game's own set, moved bone by bone onto this skeleton
import json,struct
def glb(fn):
    b=open(fn,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);bin_=b[28+l:]
    def acc(i):
        A=j['accessors'][i];v=j['bufferViews'][A['bufferView']];n={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[A['type']];ty={5126:'<f4',5122:'<i2',5120:'i1',5123:'<u2',5121:'u1'}[A['componentType']];o_=v.get('byteOffset',0)+A.get('byteOffset',0);sz=np.dtype(ty).itemsize*n;st_=v.get('byteStride',sz)
        r=np.stack([np.frombuffer(bin_,ty,n,o_+k*st_) for k in range(A['count'])]).astype(float)
        return r/({5122:32767.,5120:127.}.get(A['componentType'],1) if A.get('normalized') else 1)
    return j,acc
bj,_=glb(AT+'body_'+SX+'.glb');mj,macc=glb(AT+'moves.glb');NN=bj['nodes'];nid={n.get('name'):i for i,n in enumerate(NN)};NP={c:i for i,n in enumerate(NN) for c in n.get('children',[])}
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
for x in list(bpy.data.actions):
    if 'Take' in x.name or x.name=='arms':bpy.data.actions.remove(x)
a.animation_data.action=bpy.data.actions['idle'];sc.frame_set(1)
bpy.ops.export_scene.gltf(filepath=f'/tmp/h/moves_{SX}.glb',export_format='GLB',export_animation_mode='ACTIONS',export_yup=True,export_skins=True,export_def_bones=False,export_optimize_animation_size=True,export_optimize_animation_keep_anim_armature=False,export_force_sampling=True,export_frame_step=1)
print('moves',os.path.getsize(f'/tmp/h/moves_{SX}.glb')/1e6,time.time()-t0)
