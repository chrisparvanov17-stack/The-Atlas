# painted figure on green -> cut-out; finds the lantern (brightest warm spot) so the light in the game sits exactly there
import numpy as np,cv2,os,json
O='/home/user/The-Atlas/tale/art/'
def key(src,out,h):
    if not os.path.exists(src):return print('no',src)
    im=cv2.imread(src).astype(np.float32)
    if out=='g_stand':im=im[:,::-1].copy()
    bg=np.median(np.concatenate([im[:14].reshape(-1,3),im[:,:14].reshape(-1,3),im[:,-14:].reshape(-1,3)]),axis=0)
    d=np.linalg.norm(im-bg,axis=2);k0=105 if out=='g_mother' else 55;a=np.clip((d-k0)/60,0,1);B0,G0,R0=im[...,0],im[...,1],im[...,2];sh=((G0>R0*1.3)&(G0>B0*1.3)) if bg[1]>bg[2] else ((R0>G0*1.7)&(B0>G0*1.7));low=np.zeros_like(sh);low[int(sh.shape[0]*.86):]=1;sh=sh&low;m=((a<.6)|sh).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(m);e=set(l[0])|set(l[:,0])|set(l[:,-1])|set(l[-1])
    # holes that are pure background (between arm and body) go too
    for k in range(1,n):
        if st[k,4]>90 and np.median(d[l==k])<28:e.add(k)
    e.discard(0);B=np.isin(l,list(e)).astype(np.uint8);a=np.where(cv2.dilate(B,np.ones((5,5)))>0,np.where(sh&(B>0),0,a),1);a=cv2.GaussianBlur(a,(3,3),0)
    # keep the big figure only
    n,l,st,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8));big=st[1:,4].max();
    for k in range(1,n):
        if st[k,4]<big*.004:a[l==k]=0
    b,g,r=cv2.split(im);ed=cv2.dilate(B,np.ones((9,9)))>0
    if bg[1]>bg[2]: g=np.where(ed,np.minimum(g,np.maximum(r,b)),g)
    else: lim=g+25;r=np.where(ed&(r>g)&(b>g*1.02),np.minimum(r,lim),r);b=np.where(ed&(b>g)&(r>=g),np.minimum(b,lim),b)
    g=np.where(g>np.maximum(r,b)*1.12,np.maximum(r,b),g)
    e2=cv2.GaussianBlur((cv2.dilate(B,np.ones((23,23)))>0).astype(np.float32),(0,0),4)*(b>r*1.25);lim=np.maximum(r*1.35,58);b=b*(1-e2)+np.minimum(b,lim)*e2;g=g*(1-e2)+np.minimum(g,lim*.92)*e2
    o=cv2.merge([b.astype(np.float32),g.astype(np.float32),r.astype(np.float32),(a*255).astype(np.float32)]).clip(0,255).astype(np.uint8);ys,xs=np.where(a>.3);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1];w=round(o.shape[1]*h/o.shape[0]);cv2.imwrite(O+out+'.webp',cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,86]);print(out,w,h)

J={}
for n in ['g_stand','g_walk1','g_strike','g_pup','g_mother','g_shade']:
    key('/tmp/art/out/'+(n+'2' if os.path.exists('/tmp/art/out/'+n+'2.png') else n)+'.png',n,900 if n!='g_pup' else 420)
    if not os.path.exists(O+n+'.webp'):continue
    im=cv2.imread(O+n+'.webp',-1).astype(np.float32);v=cv2.GaussianBlur(np.minimum(im[...,2],im[...,1]*1.25)*(im[...,3]/255)-im[...,0]*.3,(0,0),9);y,x=np.unravel_index(v.argmax(),v.shape);h,w=v.shape;J[n]=dict(w=w,h=h,lx=round(float(x/w),3),ly=round(float(y/h),3))
json.dump(J,open(O+'figs.json','w'));print(J)
