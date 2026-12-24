import sys;sys.path.insert(0,'/home/user/hero3d')
import bpy
from lib import *
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath='/home/user/microsoft/microsoft-rocketbox/Assets/Avatars/Adults/Male_Adult_02/Export/Male_Adult_02_facial.fbx')
o=[x for x in bpy.data.objects if x.type=='MESH'][0]
o.data.materials[0]=mat('b','body_color','body_normal',.8);o.data.materials[1]=mat('h','head_color','head_normal',.5);o.data.materials[2]=mat('a','opacity_color',None,.6,0,True)
c=stage()
shot(c,(0,-5,1.2),(0,0,.95),75,'/tmp/h/a.jpg')
shot(c,(.5,-1.3,1.72),(0,0,1.62),75,'/tmp/h/b.jpg')
