# second half of satin.py: materials, soft shadows, bones, file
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
o.data.materials[0]=mat('Body','b_col','b_nor',.55);o.data.materials[1]=mat('Skin','h_col','h_nor',.48);o.data.materials[2]=bpy.data.materials.new('Hair')
un.data.materials.append(o.data.materials[0]);G=mat('Gear','g_col','g_nor',.6,0,'g_orm');g.data.materials.append(mat('Satin','g_col','g_nor',.6,0,'g_orm'));wd.data.materials.append(G);objs[2].data.materials.append(mat('Fur','fur',None,.55,1))
m=bpy.data.materials.new('Glow');m.use_nodes=True;t=m.node_tree;v=t.nodes.new('ShaderNodeVertexColor');v.layer_name='Color';b=t.nodes['Principled BSDF'];t.links.new(v.outputs[0],b.inputs['Base Color']);t.links.new(v.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=4;gl.data.materials.append(m)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.threads_mode='FIXED';sc.render.threads=4;sc.world=bpy.data.worlds.new('ao');sc.world.light_settings.distance=.10
def bake(x,res=1024):
    ai=bpy.data.images.new('ao'+x.name,res,res);ai.colorspace_settings.name='Non-Color'
    for i,m in enumerate(x.data.materials):t=m.node_tree or (setattr(m,'use_nodes',True) or m.node_tree);q=t.nodes.new('ShaderNodeTexImage');q.name='BK';q.image=ai if i==0 else bpy.data.images.new('dump',16,16);t.nodes.active=q
    bpy.context.view_layer.objects.active=x;[y.select_set(y is x) for y in bpy.data.objects];bpy.ops.object.bake(type='AO',margin=6,use_clear=True)
    for m in x.data.materials:m.node_tree.nodes.remove(m.node_tree.nodes['BK'])
    p=np.array(ai.pixels[:]).reshape(res,res,4)[::-1,:,0];return GF(p,1.2).repeat(2,0).repeat(2,1)
px=np.clip(np.maximum(bake(g),bake(wd))*1.3,0,1)[...,None];deep=np.array([.86,.60,.70]);pk=np.clip((C[...,0]-C[...,1]-.06)/.05,0,1)[...,None];deep=deep*pk+.55*(1-pk);sv('g_col',C*(deep+(1-deep)*px));sv('g_orm',np.stack([px[...,0],R,M],2))    # shade between folds stays warm pink, as in real satin
px=np.clip(bake(o)*1.25,0,1)[...,None];px[(yy>.06)&(yy<.26)&(xx>.37)&(xx<.63)]=1;px[(yy>.36)&(yy<.49)&(xx>.38)&(xx<.62)]=1;sv('b_col',skin.rd(OUT+'b_col.png')*(np.array([.62,.48,.44])+np.array([.38,.52,.56])*px))
[i.reload() for i in bpy.data.images if i.name.split('.')[0] in('g_col','g_orm','b_col')];tick('shadows')
D=bpy.data.objects;bpy.context.view_layer.objects.active=a;[x.select_set(x is a) for x in D];bpy.ops.object.mode_set(mode='EDIT');E=a.data.edit_bones;I=a.matrix_world.inverted()
for b in list(E):
    if b.name not in ix:E.remove(b)
for i in range(NS):q=i*2*PI/NS;b=E.new(f'sk{i}');b.head=I@Vector((.085*math.sin(q),-.085*math.cos(q),1.05));b.tail=I@Vector((.32*math.sin(q),-.32*math.cos(q),.72));b.parent=E['Bip01 Pelvis']
b=E.new('sword');c_,d_,n_=k.SW;b.head=I@Vector(c_);b.tail=I@Vector(c_+d_*.3);b.align_roll(I.to_3x3()@Vector(n_));b.parent=E['Bip01 R Hand'];bpy.ops.object.mode_set(mode='OBJECT')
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
    if x.type=='MESH' and x.data.materials and x.data.materials[0].name.split('.')[0] in('Body','Skin','Hair') and x not in objs:
        n=x.data.materials[0].name.split('.')[0]
        if n=='Hair':D.remove(x);continue
        x.name={'Body':'Limbs','Skin':'Head'}[n]
        while x.data.color_attributes:x.data.color_attributes.remove(x.data.color_attributes[0])      # else the game expects them on `Under` too and draws it black
        if n=='Body' and x.data.shape_keys:bpy.context.view_layer.objects.active=x;x.shape_key_clear()
a.animation_data_clear();tick('rigged')
if '--pic' in sys.argv:
    from lib import stage,shot;sc.world=None;cam=stage((640,1000),14);sc.view_settings.view_transform='Standard';sc.render.threads=4;L=((( -.9,-4.6,1.15),(0,0,.90),76),((.5,-1.7,1.52),(0,0,1.40),58),((1.8,4.2,1.4),(0,0,.90),72),((.75,-1.0,.30),(.05,0,.03),62))
    [shot(cam,ps,at,l,OUT+'%d.jpg'%q) for q,(ps,at,l) in enumerate(L)];w=Image.new('RGB',(2560,1000));[w.paste(Image.open(OUT+'%d.jpg'%q),(q*640,0)) for q in range(4)];w.save(f'/tmp/h/{NAME}.jpg');tick('pictures')
    for x in list(D):
        if x.type in('LIGHT','CAMERA'):D.remove(x)
fin={}
def pic(n,s,jpg=88):
    i=Image.open(OUT+n+'.png').resize((s,s),Image.LANCZOS);p=OUT+'w_'+n+('.jpg' if jpg else '.png')
    if jpg:i.convert('RGB').save(p,quality=jpg,subsampling=0 if 'nor' in n else 2)
    else:i.save(p)
    fin[n]=p
pic('g_col',2048,90);pic('g_nor',2048,86);pic('g_orm',1024,88);pic('b_col',1024,91);pic('b_nor',1024);pic('h_col',1024,92);pic('h_nor',1024);pic('fur',1024,0)
for i in bpy.data.images:
    n=i.name.split('.')[0]
    if n in fin:i.filepath=fin[n];i.reload()
bpy.ops.export_scene.gltf(filepath=OUT+NAME+'.glb',export_format='GLB',export_animations=False,export_image_format='AUTO',export_yup=True,export_morph_normal=False,export_skins=True,export_def_bones=False,export_apply=False,export_lights=False,export_cameras=False);tick('glb %.1f MB'%(os.path.getsize(OUT+NAME+'.glb')/1e6))
