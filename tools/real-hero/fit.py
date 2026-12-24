"""One body for all men, one for all women, and any head on top. Outfits are drawn once in the men's proportions;
for women the space is bent from joint to joint, so every plate and seam lands where it belongs."""
import sys;sys.path.append('/home/user/hero3d')
import bpy,numpy as np,io,contextlib,glob
from scipy.interpolate import RBFInterpolator
import geo
RB='/home/user/microsoft/microsoft-rocketbox/Assets/Avatars/';BASE=dict(m='Adults/Male_Adult_02',f='Professions/Sports_Female_02')
KS=dict(AK_09_EyeBlinkLeft='blinkL',AK_10_EyeBlinkRight='blinkR',AU_04_BrowLowerer='angry',HB_07_MouthSmile='smile',AK_25_JawOpen='open',AU_20_LipStretcher='grit',AK_03_BrowInnerUp='worry')
def tex(av,k):
    g=glob.glob(RB+av+'/Textures/*_'+k+'.tga');return g[0] if g else None
def load(av,keep):
    """keep: 0 = the clothed body, 1 = head and hair"""
    old=set(bpy.data.objects)
    with contextlib.redirect_stdout(io.StringIO()):bpy.ops.import_scene.fbx(filepath=RB+av+'/Export/'+av.split('/')[1]+'_facial.fbx')
    new=[x for x in bpy.data.objects if x not in old];o=[x for x in new if x.type=='MESH'][0];a=[x for x in new if x.type=='ARMATURE'][0]
    for k in list(o.data.shape_keys.key_blocks)[1:]:
        if k.name in KS:k.name=KS[k.name]
        else:o.shape_key_remove(k)
    import bmesh;bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if not((f.material_index==0) if keep==0 else (f.material_index in(1,2)))],context='FACES');bm.to_mesh(o.data);bm.free()
    idx=np.empty(len(o.data.polygons),int);o.data.polygons.foreach_get('material_index',idx);o.data.materials.clear()
    for n in('Cloth','Skin','Hair'):o.data.materials.append(bpy.data.materials.get(n+'_') or bpy.data.materials.new(n+'_'))
    o.data.polygons.foreach_set('material_index',idx);o.data.update();return o,a
HIP=None
def CHILD(a):return .923/(a.matrix_world@a.data.bones['Bip01 Pelvis'].head_local)[2]
def person(sex,head):
    child=head.startswith('Children')      # a child has a body of its own; it is made as tall in the hips as the women, so the same movements fit, and the game makes it small again
    bpy.ops.wm.read_factory_settings(use_empty=True);o,a=load(head if child else BASE[sex],0);h,a2=load(head,1)
    if child:
        import mathutils;q=mathutils.Matrix.Scale(CHILD(a),4)
        for x in(a,a2):x.animation_data_clear();x.matrix_world=q@x.matrix_world
        bpy.context.view_layer.update()
    # each piece keeps its own material number
    for m in list(h.modifiers):h.modifiers.remove(m)
    mw=h.matrix_world.copy();h.parent=None;h.matrix_world=mw
    bpy.context.view_layer.objects.active=o;[x.select_set(x in(o,h)) for x in bpy.data.objects];bpy.ops.object.join()
    bpy.data.objects.remove(a2);a.name='Bip01';o.name='Body';return o,a
J=['Pelvis','Spine1','Spine2','Neck','Head']+[f'{s} {n}' for s in 'LR' for n in('Clavicle','UpperArm','Forearm','Hand','Finger2','Thigh','Calf','Foot','Toe0')]
def joints(a):return np.array([np.array(a.matrix_world@a.data.bones['Bip01 '+n].head_local) for n in J])
import os
def warp(sex,a):
    """returns (to_body, to_design)"""
    f='/home/user/hero3d/mk/joints_m.npy';j=joints(a)
    if sex=='m':
        if not os.path.exists(f):np.save(f,j)
        return (lambda P:P),(lambda P:P)
    m=np.load(f);ex=[(x,y,z) for x in(-.35,.35) for y in(-.3,.3) for z in(0,)];top=np.array([[0,-.03,1.86]]);A=np.concatenate([m,ex,top]);d=j[J.index('Head')]-m[J.index('Head')];B=np.concatenate([j,ex,top+d])
    # the points in front of and behind the trunk move with it, so a chest keeps its depth
    for n in('Pelvis','Spine2','Neck','Head'):
        i=J.index(n)
        for q in(-.16,.16):A=np.concatenate([A,[m[i]+[0,q,0]]]);B=np.concatenate([B,[j[i]+[0,q*.97,0]]])
    F=RBFInterpolator(A,B-A,kernel='thin_plate_spline',smoothing=1e-5)
    fw=lambda P:(lambda q:q+F(q))(np.asarray(P,float).reshape(-1,3)).reshape(np.shape(P))
    def inv(P):
        y=np.asarray(P,float).reshape(-1,3);x=y.copy()
        for _ in range(12):x=x+(y-fw(x))
        return x.reshape(np.shape(P))
    return fw,inv
def verts(o):
    W=np.array(o.matrix_world);n=len(o.data.vertices);c=np.empty(n*3);o.data.vertices.foreach_get('co',c);return c.reshape(-1,3)@W[:3,:3].T+W[:3,3]
