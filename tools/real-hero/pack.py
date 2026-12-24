"""Makes the finished files smaller for the download: pictures as WebP, bone weights and picture positions in fewer bytes.
python pack.py <from folder with name/name.glb, or a folder of .glb> <to folder> [names]"""
import sys,os,io,json,struct,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
def pack(a):
    src,dst=a;b=open(src,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);B=b[28+l:];bv=j['bufferViews'];A=j['accessors'];data=[bytearray(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]) for v in bv]
    if 'meshes' not in j or 'EXT_texture_webp' in j.get('extensionsUsed',[]):open(dst,'wb').write(b);return os.path.basename(dst),len(b),len(b)
    for im in j.get('images',[]):
        i=im['bufferView'];n=im.get('name','');p=Image.open(io.BytesIO(bytes(data[i])));o=io.BytesIO();nor='nor' in n
        p=p.convert('RGBA' if p.mode in('RGBA','LA','P') else 'RGB');p.save(o,'WEBP',quality=88 if nor else 82,method=6,alpha_quality=90)
        if o.tell()<len(data[i]):data[i]=bytearray(o.getvalue());im['mimeType']='image/webp'
    for t in j.get('textures',[]):
        if j['images'][t['source']]['mimeType']=='image/webp':t['extensions']={'EXT_texture_webp':{'source':t.pop('source')}}
    seen=set()
    for m in j['meshes']:
        for p in m['primitives']:
            for k,i in p['attributes'].items():
                a=A[i]
                if i in seen or a['componentType']!=5126:continue
                w=bv[a['bufferView']]
                if a.get('byteOffset') or w.get('byteStride') or sum(x.get('bufferView')==a['bufferView'] for x in A)>1:continue
                F=np.frombuffer(bytes(data[a['bufferView']]),'<f4').reshape(a['count'],-1)
                if k=='WEIGHTS_0':
                    F=F/np.maximum(F.sum(1,keepdims=True),1e-9)*255;Q=np.floor(F);r=(255-Q.sum(1)).round().astype(int);o=np.argsort(Q-F,1)
                    for c in range(4):Q[np.arange(len(Q)),o[:,c]]+=(r>c)
                    data[a['bufferView']]=bytearray(Q.clip(0,255).astype('u1').tobytes());a.update(componentType=5121,normalized=True)
                elif k.startswith('TEXCOORD') and F.min()>=0 and F.max()<=1:data[a['bufferView']]=bytearray((F*65535).round().astype('<u2').tobytes());a.update(componentType=5123,normalized=True)
                else:continue
                for q in('min','max'):a.pop(q,None)
                seen.add(i)
    j['extensionsUsed']=sorted(set(j.get('extensionsUsed',[])+['EXT_texture_webp','KHR_mesh_quantization']));out=bytearray()
    for v,d in zip(bv,data):
        while len(out)%4:out.append(0)
        v['byteOffset']=len(out);v['byteLength']=len(d);out+=d
    while len(out)%4:out.append(0)
    j['buffers'][0]['byteLength']=len(out);J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4);open(dst,'wb').write(b'glTF'+struct.pack('<II',2,28+len(J)+len(out))+struct.pack('<I',len(J))+b'JSON'+J+struct.pack('<I',len(out))+b'BIN\0'+bytes(out));return os.path.basename(dst),len(b),os.path.getsize(dst)
if __name__=='__main__':
    s,d=sys.argv[1:3];os.makedirs(d,exist_ok=True);N=sys.argv[3:] or [f[:-4] for f in sorted(os.listdir(s)) if f.endswith('.glb')];P=[(f'{s}/{n}/{n}.glb' if os.path.exists(f'{s}/{n}/{n}.glb') else f'{s}/{n}.glb',f'{d}/{n}.glb') for n in N]
    with ProcessPoolExecutor(2) as x:R=list(x.map(pack,P))
    for r in R:print('%s %d %d'%(r[0],r[1]//1024,r[2]//1024))
    print('TOTAL MB %.1f %.1f'%(sum(r[1] for r in R)/2**20,sum(r[2] for r in R)/2**20))
