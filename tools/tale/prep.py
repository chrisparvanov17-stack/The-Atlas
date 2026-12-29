# painting + depth -> game place. inverse depth is linear along flat ground, so the floor rows calibrate it to metres
import sys,numpy as np,cv2,json
n,hor=sys.argv[1],float(sys.argv[2]);I='/tmp/art/out/';O='/home/user/The-Atlas/tale/art/'
im=cv2.imread(I+n+'.png');d=cv2.imread('/tmp/w/dp/'+n+'_d.png',0).astype(np.float32)/255;H,W=d.shape;F=45;h=1.3
f=(H/2)/np.tan(np.radians(F/2));ys=np.arange(int(H*(hor+(1-hor)*.35)),H-4);inv=(ys-H*hor)/f/h
dm=np.median(d[ys][:,int(W*.42):int(W*.58)],axis=1);A=np.stack([np.ones_like(dm),dm],1);(a,b),*_=np.linalg.lstsq(A,inv,rcond=None)
iz=np.clip(a+b*d,1/90,2);err=np.abs(A@[a,b]-inv).mean()/inv.mean()
# true flat floor where the picture is floor: snap to the plane
yy=(np.arange(H)[:,None]-H*hor)/f/h;fl=np.clip(1-np.abs(iz-yy)/np.maximum(yy,.02)/.22,0,1)*(yy>.03);fl=cv2.GaussianBlur(fl.astype(np.float32),(0,0),3);iz=iz*(1-fl)+np.maximum(yy,1/90)*fl
K=lambda n:np.ones((n,n),np.uint8)
er,di=cv2.erode(iz,K(9)),cv2.dilate(iz,K(9));flr=fl>.5;jump=(di/er>1.3)&~flr;iz=np.where(jump,np.where(iz-er<di-iz,er,di),iz)   # crisp edges between near and far
far=cv2.erode(iz,K(171));edge=((cv2.dilate(iz,K(3))/cv2.erode(iz,K(3))>1.16)&~flr).astype(np.uint8);near=(iz>far*1.14)&~flr
m=((cv2.dilate(edge,K(131))>0)&near).astype(np.uint8);m=((cv2.dilate(m,K(13))>0)&~flr).astype(np.uint8)
keep=cv2.dilate(edge,K(11))>0   # the cut line itself keeps its own paint, so a still picture looks untouched
def enc(q,o):
    v=np.clip(np.sqrt(q/2)*65535,0,65535).astype(np.uint16);v=cv2.resize(v,(480,270),interpolation=cv2.INTER_NEAREST);cv2.imwrite(o,np.dstack([np.zeros_like(v,np.uint8),(v&255).astype(np.uint8),(v>>8).astype(np.uint8)]))
enc(iz,O+n+'_d.png')
# second layer: what stands behind the near things, so that nothing smears when the camera moves
ok=(~near&(cv2.dilate(near.astype(np.uint8),K(9))==0)).astype(np.float32);F3=im.astype(np.float32);bg=np.zeros_like(F3);bi=np.zeros_like(iz);w=np.zeros_like(iz)
for sg in (240,120,60,30,14,6):   # only what is really behind feeds the fill, from broad to fine
    a=cv2.GaussianBlur(ok,(0,0),sg);k=np.clip(a/.2,0,1);c=cv2.GaussianBlur(F3*ok[...,None],(0,0),sg)/(a[...,None]+1e-5);z=cv2.GaussianBlur(iz*ok,(0,0),sg)/(a+1e-5)
    k=np.where(w>0,k,1);bg=bg*(1-k[...,None])+c*k[...,None];bi=bi*(1-k)+z*k;w+=1
gr=im.astype(np.float32)-cv2.GaussianBlur(im.astype(np.float32),(0,0),6);bg=(bg*.86+np.roll(gr,97,1)*.35).clip(0,255)
up=lambda a:cv2.resize(a,(W,H),interpolation=cv2.INTER_LINEAR);bim=np.where(((m>0)&~keep)[...,None],bg,im);bd=np.where(m>0,np.minimum(bi,iz),iz)*.985
cv2.imwrite(O+n+'_b.webp',bim,[cv2.IMWRITE_WEBP_QUALITY,84]);enc(bd,O+n+'_bd.png')
g=cv2.resize(im,(2048,1152),interpolation=cv2.INTER_LANCZOS4).astype(np.float32);g+=(g-cv2.GaussianBlur(g,(0,0),2.2))*.7
cv2.imwrite(O+n+'.webp',g.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88]);print(n,'floor error',round(float(err),3),'hidden',round(float(m.mean()),2))
