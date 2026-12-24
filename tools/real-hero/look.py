import bpy,sys,os
B='/home/user/microsoft/microsoft-rocketbox/Assets/Avatars/Adults/Male_Adult_02/'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=B+'Export/Male_Adult_02_facial.fbx')
for o in bpy.data.objects:
    print(o.name,o.type,o.parent and o.parent.name,tuple(round(x,3) for x in o.dimensions),tuple(round(x,3) for x in o.scale), len(o.data.polygons) if o.type=='MESH' else '', [m.name for m in o.data.materials] if o.type=='MESH' else '', len(o.data.shape_keys.key_blocks) if o.type=='MESH' and o.data.shape_keys else '')
    if o.type=='ARMATURE': print([ (b.name,b.parent and b.parent.name) for b in o.data.bones])
print([a.name for a in bpy.data.actions])
