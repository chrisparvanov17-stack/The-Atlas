import sys;sys.path.insert(0,'/home/user/hero3d')
import bpy
from lib import *
from PIL import Image
bpy.ops.wm.open_mainfile(filepath='/tmp/h/rigged.blend');a=bpy.data.objects['Bip01'];c=stage((250,340),4);sc=bpy.context.scene;sc.render.resolution_percentage=100
L=[('idle',.0),('walk',.0),('walk',.3),('walk',.6),('run',.0),('run',.3),('run',.6),('ready',.2),('slash',.0),('slash',.3),('slash',.5),('slash',.8),('hit',.4),('cast',.5),('die',.9),('cheer',.5),('talk',.4),('look',.5)]
o=Image.new('RGB',(250*9,680))
for i,(n,t) in enumerate(L):
    ac=bpy.data.actions[n];a.animation_data.action=ac;a.animation_data.action_slot=ac.slots[0];f=ac.frame_range;sc.frame_set(int(f[0]+(f[1]-f[0])*t));shot(c,(2.6,-3.9,1.3),(0,0,.95),62,'/tmp/h/p.jpg');o.paste(Image.open('/tmp/h/p.jpg'),(i%9*250,i//9*340))
o.save('/tmp/h/poses.jpg')
