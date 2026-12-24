# smaller pictures for the web, then one GLB
from PIL import Image
S='/home/user/hero3d/src/';import os;os.makedirs('/tmp/h/w',exist_ok=True)
def pic(n,sz,jpg=88):
    i=Image.open(S+n+'.png');i=i.resize(sz if isinstance(sz,tuple) else (sz,sz),Image.LANCZOS)
    if jpg:p=f'/tmp/h/w/{n}.jpg';i.convert('RGB').save(p,quality=jpg,subsampling=0 if 'nor' in n else 2)
    else:p=f'/tmp/h/w/{n}.png';i.save(p)
    return p
W_={'g_col':pic('g_col',2048,86),'g_nor':pic('g_nor',2048,84),'g_orm':pic('g_orm',1024,86),'b_col':pic('b_col',1024),'b_nor':pic('b_nor',1024),'h_col':pic('h_col',1024,92),'head_normal':pic('head_normal',1024,90),'hair':pic('hair',1024,0),'fur':pic('fur',(1024,512),0)}
for i in list(bpy.data.images):
    n=i.name.split('.')[0]
    if n in W_:i.filepath=W_[n];i.reload()
for m in bpy.data.materials:
    if not m.use_nodes:continue
    for q in list(m.node_tree.nodes):
        if q.type=='TEX_IMAGE' and not any(k.is_linked for k in q.outputs):m.node_tree.nodes.remove(q)
bpy.ops.export_scene.gltf(filepath='/tmp/h/hero_m.glb',export_format='GLB',export_animation_mode='ACTIONS',export_image_format='AUTO',export_yup=True,export_morph_normal=False,export_skins=True,export_def_bones=False,export_apply=False,export_optimize_animation_size=True,export_optimize_animation_keep_anim_armature=False,export_force_sampling=True,export_frame_step=1,export_lights=False,export_cameras=False)
print('glb',os.path.getsize('/tmp/h/hero_m.glb')/1e6,'MB',{k:os.path.getsize(v)//1000 for k,v in W_.items()})
