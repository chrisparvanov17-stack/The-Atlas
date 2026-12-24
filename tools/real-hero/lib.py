import bpy,math
from mathutils import Vector
S='/home/user/hero3d/src/'
def img(n,data=False):
    i=bpy.data.images.load(S+n+'.png' if '/' not in n else n,check_existing=True)
    if data:i.colorspace_settings.name='Non-Color'
    return i
def stage(res=(700,1100),samples=24):
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=samples;sc.cycles.use_denoising=True;sc.cycles.device='CPU'
    sc.render.resolution_x,sc.render.resolution_y=res;sc.view_settings.view_transform='AgX'
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.13,.18,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
    def L(p,e,s,c):
        d=bpy.data.lights.new('l','AREA');d.energy=e;d.size=s;d.color=c;o=bpy.data.objects.new('l',d);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector((0,0,1.2))-Vector(p)).to_track_quat('-Z','Y').to_euler()
    L((-2,-2.6,2.8),160,1.2,(1,.86,.7));L((2.6,1.8,2.6),260,1,(.55,.72,1));L((2.4,-2,1),25,2,(.6,.75,1))
    c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(c);sc.camera=c;return c
def shot(c,pos,at,lens,f):
    c.location=pos;c.data.lens=lens;c.rotation_euler=(Vector(at)-Vector(pos)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.render.filepath=f;bpy.context.scene.render.image_settings.file_format='JPEG';bpy.ops.render.render(write_still=True)
def mat(name,col,nor=None,rough=.6,metal=0,alpha=False,spec=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];t=n.nodes.new('ShaderNodeTexImage');t.image=img(col);n.links.new(t.outputs[0],b.inputs['Base Color'])
    if alpha:n.links.new(t.outputs[1],b.inputs['Alpha'])
    if nor:
        q=n.nodes.new('ShaderNodeTexImage');q.image=img(nor,True);k=n.nodes.new('ShaderNodeNormalMap');n.links.new(q.outputs[0],k.inputs[1]);n.links.new(k.outputs[0],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;return m
