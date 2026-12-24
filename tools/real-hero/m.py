import sys;sys.path.insert(0,'/home/user/hero3d')
import bpy
from lib import *
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath='/home/user/microsoft/microsoft-rocketbox/Assets/Avatars/Adults/Male_Adult_02/Export/Male_Adult_02_facial.fbx')
o=[x for x in bpy.data.objects if x.type=='MESH'][0];a=bpy.data.objects['Bip01']
for b in a.data.bones:
    if any(k in b.name for k in ['Finger','Lip','lip','Mouth','brow','Cheek','Canin','Mass','Blink','Tong','Nose']):continue
    print(b.name,[round(v,3) for v in a.matrix_world@b.head_local],[round(v,3) for v in a.matrix_world@b.tail_local])
import numpy as np
V=np.array([o.matrix_world@v.co for v in o.data.vertices]);print(V.min(0),V.max(0),len(V))
M=np.zeros(len(V),int)
for p in o.data.polygons:
    for v in p.vertices:M[v]=p.material_index
B=V[M==0]
for z in np.arange(.05,1.6,.08):
    s=B[(abs(B[:,2]-z)<.04)&(abs(B[:,0])<.26)]
    if len(s):print(round(z,2),len(s),'x',s[:,0].min().round(3),s[:,0].max().round(3),'y',s[:,1].min().round(3),s[:,1].max().round(3))
print(o.matrix_world,a.matrix_world, bpy.context.scene.render.fps)
