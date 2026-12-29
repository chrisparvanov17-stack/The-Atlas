// The camera: one unbroken shot. It follows, breathes with the speed, and slides into scenes and back without a cut.
import * as T from './lib/three.js';const V=()=>new T.Vector3();
export class Eye{
  constructor(C,floor){this.C=C;this.floor=floor;this.yaw=0;this.pitch=.12;this.dist=5.2;this.at=V();this.pos=V();this.fov=48;this.shot=null;this.k=0;this.shake=0;this.quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;this.A=V();this.B=V();this.free=9}
  turn(x,y){this.yaw-=x;this.pitch=Math.max(-.55,Math.min(1.15,this.pitch+y));this.free=0}
  snap(h){this.yaw=h.yaw;this.at.copy(h.p).y+=1.35;this.first=true}
  hit(n){this.shake=Math.max(this.shake,this.quiet?n*.15:n)}
  // o: {pos:()=>vec, at:()=>vec, fov, in: seconds to slide in}
  show(o){this.shot=o;this.from=[this.C.position.clone(),this.last?.clone()||this.at.clone(),this.C.fov];this.k=0;this.sin=o.in??1.4;if(!this.sin)this.k=1}
  back(sec=1.4){if(!this.shot)return;this.show({pos:null,in:sec})}
  tick(dt,h){this.free+=dt;const sp=Math.hypot(h.v.x,h.v.z),air=h.st==='glide';if(this.free>1.6&&sp>2&&h.st!=='climb'){let d=h.yaw-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<2.4)this.yaw+=d*(1-Math.exp(-dt*(air?1.5:.75)));this.pitch+=((air?.26:.12)-this.pitch)*(1-Math.exp(-dt*.7))}
    const e=1-Math.exp(-dt*12),ey=1-Math.exp(-dt*(h.st==='run'?9:14));const tx=h.p.x,ty=h.p.y+1.32,tz=h.p.z;if(this.first){this.at.set(tx,ty,tz)}else{this.at.x+=(tx-this.at.x)*e;this.at.z+=(tz-this.at.z)*e;this.at.y+=(ty-this.at.y)*ey}
    const want=(air?7.4:h.st==='climb'?5.6:4.7+Math.max(0,sp-5)*.22)*(this.zoom||1);this.dist+=(want-this.dist)*(1-Math.exp(-dt*2.6));let r=this.dist;const cp=Math.cos(this.pitch),dx=-Math.sin(this.yaw)*cp,dy=Math.sin(this.pitch),dz=-Math.cos(this.yaw)*cp;
    for(let i=1;i<=9;i++){const q=i/9*this.dist;if(this.floor(this.at.x+dx*q,this.at.z+dz*q)+.35>this.at.y+dy*q){r=Math.max(1.1,q-.5);break}}this.r=this.r===undefined||this.first?r:this.r+(r-this.r)*(1-Math.exp(-dt*(r<this.r?22:3)));this.first=false;
    const P=this.A.set(this.at.x+dx*this.r,this.at.y+dy*this.r,this.at.z+dz*this.r);this.walls?.(P);P.y=Math.max(P.y,this.floor(P.x,P.z)+.3);const L=this.B.copy(this.at);L.x+=Math.cos(this.yaw)*-.28;L.z+=Math.sin(this.yaw)*.28;L.y+=.12;let f=48+Math.max(0,sp-5)*1.6+(air?5:0);
    if(this.shot){const s=this.shot;this.k=Math.min(1,this.k+dt/Math.max(.01,this.sin));const q=this.k*this.k*this.k*(this.k*(6*this.k-15)+10),a=s.pos?s.pos():P,b=s.pos?s.at():L,ff=s.pos?(s.fov||40):f;P.lerpVectors(this.from[0],a,q);L.lerpVectors(this.from[1],b,q);f=this.from[2]+(ff-this.from[2])*q;if(!s.pos&&this.k>=1)this.shot=null;if(s.pos&&q<1)P.y=Math.max(P.y,this.floor(P.x,P.z)+.25)}
    if(this.shake>.001){const t=performance.now()*.03,a=this.shake;P.x+=Math.sin(t*1.3)*a*.12;P.y+=Math.sin(t*1.7+2)*a*.12;L.x+=Math.sin(t*2.1)*a*.08;this.shake*=Math.exp(-dt*5)}
    if(this.C.aspect<1)f+=12;this.C.position.copy(P);this.C.lookAt(L);(this.last||=V()).copy(L);if(Math.abs(this.C.fov-f)>.02){this.C.fov+=(f-this.C.fov)*(this.shot?1:1-Math.exp(-dt*5));this.C.updateProjectionMatrix()}}
}
