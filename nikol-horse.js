/* Game 2: horses to ride. Each belongs to one player only (HORSEOF in nikol-game.js). The body, the saddle and the hair are our own
   work, made with tools/horse (Blender); there are no recorded movements: the legs are placed step by step here, so the hooves
   stay on the ground in every gait, and the rider's feet and hands follow the stirrups and the reins.
   A horse is only for getting around: it never changes a fight, a question or a reward. */
(()=>{'use strict';
let T=null,get=null,SRC=null,WAIT=null;const TEX={};
const HORSES={h_snow:{n:'Снежинка',i:'🐎',coat:'snow',hair:'#eef1fb',d:'Твоят сребърен кон на бели петна. Галопира през големите земи.'},h_amber:{n:'Златка',i:'🐎',coat:'amber',hair:'#ffe0a0',d:'Твоят златист кон със светла грива и бяла звезда. Галопира през големите земи.'}};
const Z=1.42,SEAT=[0,1.665,.09],clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,st=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},ez=(k,dt)=>1-Math.exp(-k*dt),PI2=Math.PI*2;
const calm=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const tex=(u,s)=>TEX[u]||(TEX[u]=new Promise((ok,no)=>new T.TextureLoader().load(u,t=>{t.flipY=false;if(s)t.encoding=T.sRGBEncoding;t.anisotropy=4;ok(t)},undefined,no)));
function load(){return WAIT||(WAIT=(async()=>{const buf=await get('assets/beasts/horse.glb');SRC=await new Promise((ok,no)=>new T.GLTFLoader().parse(buf,'',ok,no));return SRC})().catch(e=>{WAIT=null;throw e}))}
/* the coat: soft light from the sky on the upper edge, and never a black shape against a low sun */
const LIGHT=`#include <lights_fragment_end>
{float rm=pow(1.-saturate(dot(geometry.normal,geometry.viewDir)),3.);vec3 rS=vec3(.4);
#if NUM_HEMI_LIGHTS>0
rS=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,saturate(dot(geometry.normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz))*.5+.5));
#endif
reflectedLight.indirectDiffuse+=diffuseColor.rgb*rS*(.22+.3*rm);reflectedLight.directDiffuse+=rS*(diffuseColor.rgb*.8+.03)*rm*.4;}`;
function coat(src,map){const m=new T.MeshStandardMaterial({map,normalMap:src.normalMap,roughnessMap:src.roughnessMap,roughness:1,metalness:0,skinning:true});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',LIGHT)};m.customProgramCacheKey=()=>'horse';return m}
function hairMat(src,c,U){const m=new T.MeshStandardMaterial({map:src.map,color:new T.Color(c).convertSRGBToLinear().multiplyScalar(1.5),roughness:.62,metalness:0,side:T.DoubleSide,alphaTest:.30,skinning:true});src.map.encoding=T.sRGBEncoding;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float _tip;uniform float uT,uW;varying float vTip;').replace('#include <begin_vertex>',`#include <begin_vertex>
vTip=fract(_tip);{float k=vTip*vTip,q=uT*2.1+position.z*5.+position.y*2.;transformed+=k*vec3(sin(q)*.022+sin(q*2.3)*.012*uW,uW*.12*(.6+.4*sin(q*2.7)),-uW*.30+sin(q*1.7+1.)*(.012+.03*uW));}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vTip;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(.55,1.12,smoothstep(0.,.6,vTip));').replace('#include <lights_fragment_end>',LIGHT)};m.customProgramCacheKey=()=>'horsehair';return m}

/* ---------- the walk of a horse. f: when each leg lands (left hind, right hind, left fore, right fore), st: part of the stride on the ground,
   L: length of a stride in metres, up: how high the hooves come, a: how far a leg reaches at most ---------- */
const GAIT=[{f:[0,.5,.25,.75],st:.62,L:1.75,up:[.10,.11],a:[.42,.42]},{f:[0,.5,.5,0],st:.42,L:2.9,up:[.17,.20],a:[.48,.46]},{f:[.13,0,.48,.32],st:.31,L:4.0,up:[.28,.26],a:[.52,.48]},{f:[.10,0,.55,.43],st:.23,L:6.4,up:[.38,.36],a:[.60,.56]}],EDGE=[[1.9,2.7],[4.4,5.6],[9.5,12.5]];
const ang=(y,z)=>Math.atan2(z,-y),LEGS=[['h','l',0],['h','r',1],['f','l',2],['f','r',3]];
function build(id){const h=HORSES[id],o=new T.Group();if(!h)return o;const H=o.userData.horse={id,ready:false,v:0,t:Math.random()*20,ph:0,turn:0,air:0,w:[1,0,0,0],slope:0,roll:0};
 Promise.all([load(),tex('assets/beasts/horse_'+h.coat+'.webp'+(api.ver||''),1)]).then(([src,map])=>{if(H.gone)return;const root=T.SkeletonUtils.clone(src.scene),B=H.B={};H.U={uT:{value:0},uW:{value:0}};root.traverse(q=>{if(q.isBone||/^(root|body|hips|chest|neck|head|tail|ear|[fh]\d_)/.test(q.name)&&!q.isMesh)B[q.name]=q;if(q.isMesh){q.material=q.name==='hair'?hairMat(q.material,h.hair,H.U):(H.M=H.M||coat(q.material,map));q.castShadow=true;q.receiveShadow=q.name!=='hair';q.frustumCulled=false}});
  /* a thin line round the body, like the people have */
  if(window.nkAnime?.lineMat){const L=[];root.traverse(q=>{if(q.isSkinnedMesh&&q.name!=='hair')L.push(q)});for(const q of L){const k=new T.SkinnedMesh(q.geometry,nkAnime.lineMat(h.coat==='snow'?'#3a4262':'#4a2414',0));k.name='ink';k.bind(q.skeleton,q.bindMatrix);k.frustumCulled=false;k.position.copy(q.position);k.quaternion.copy(q.quaternion);k.scale.copy(q.scale);q.parent.add(k)}}
  H.P={};for(const n in B)H.P[n]=B[n].position.clone();
  /* rest places of the leg joints, seen from the side */
  const at=n=>{const v=new T.Vector3();for(let q=B[n];q&&q!==root;q=q.parent)v.add(H.P[q.name]||q.position);return v};H.R={};for(const n in B)H.R[n]=at(n);
  /* how far above its own feet the hero has to be lifted */H.lift=SEAT[1]*Z-1.33;H.L=LEGS.map(([k,s,i])=>{const J=[0,1,2,3,4].map(j=>H.R[k+j+'_'+s]),d=(a,b)=>[b.y-a.y,b.z-a.z],q=[0,1,2,3].map(j=>d(J[j],J[j+1]));return {k,s,i,J,b:[0,1,2,3,4].map(j=>B[k+j+'_'+s]),len:q.map(a=>Math.hypot(...a)),a0:q.map(a=>ang(...a)),z0:J[4].z,y0:J[4].y,down:true}});
  root.scale.setScalar(Z);o.add(root);H.root=root;H.ready=true;o.userData.onReady?.()}).catch(e=>console.warn('horse',e));return o}
/* where one hoof is in one gait: forward, up, and how far the hoof is folded back */
function hoof(g,leg,ph,run){const p=((ph-g.f[leg.i])%1+1)%1,fore=leg.k==='f'?0:1,a=Math.min(g.a[fore],g.L*g.st/2);if(p<g.st){const q=p/g.st;return [a*(1-2*q),.05*st(q,.72,1),-.55*st(q,.7,1)+.0,1]}
 const q=(p-g.st)/(1-g.st),s=st(q,.02,.92);return [mix(-a,a,s)-Math.sin(q*Math.PI)*.05,.05*(1-st(q,0,.3))+g.up[fore]*Math.pow(Math.sin(Math.PI*Math.pow(q,fore?.85:.75)),1.3),-1.25*Math.sin(Math.PI*Math.pow(q,.62))-.55*(1-st(q,0,.25)),0]}
/* v: metres a second, turn: how fast it turns, jy: how high above the ground, vy: up or down, step(leg): a hoof lands */
function tick(o,dt,{v=0,turn=0,jy=0,vy=0,slope=0,roll=0,step}={}){const H=o.userData.horse;if(!H?.ready||!(dt>0))return;dt=Math.min(dt,.1);v/=Z;const B=H.B,R=H.R;H.t+=dt;const t=H.t;H.v+=(v-H.v)*ez(v>H.v?7:9,dt);const V=H.v<.05?0:H.v;H.turn+=(clamp(turn,-3,3)-H.turn)*ez(5,dt);H.air+=((jy>.12?1:0)-H.air)*ez(jy>.12?14:18,dt);H.slope+=(slope-H.slope)*ez(8,dt);H.roll+=(roll-H.roll)*ez(8,dt);H.vy=(H.vy||0)+(vy-(H.vy||0))*ez(12,dt);
 const e=EDGE.map(([a,b])=>st(V,a,b)),W=[1-e[0],e[0]*(1-e[1]),e[1]*(1-e[2]),e[2]],go=st(V,.05,.9);let L=0,S=0;GAIT.forEach((g,i)=>{L+=g.L*W[i];S+=g.st*W[i]});if(V)H.ph=(H.ph+Math.max(V,.5)/L*dt)%1;const ph=H.ph,w=ph*PI2,air=H.air,gal=W[2]+W[3],can=gal*go,idle=1-go;
 /* the body: it rocks in a gallop, bounces in a trot, breathes when it stands */
 const br=Math.sin(t*1.5)*.004*idle,by=-.012*go-.035*W[3]*go+W[1]*go*.030*Math.cos(w*2+.9)+can*.045*Math.sin(w+2.4)+W[0]*go*.010*Math.cos(w*2)+br,pit=can*(.055+.035*W[3])*Math.sin(w+.6)-air*clamp(H.vy*.045,-.30,.34),flex=can*(.07+.09*W[3])*Math.sin(w-.5)+air*.10;
 const lean=-H.turn*.05*go*(.5+gal);
 H.root.rotation.set(H.slope,0,H.roll*.6);B.body.position.set(0,R.body.y+by,0);B.body.rotation.set(pit,0,lean+W[0]*go*.02*Math.sin(w));B.hips.rotation.set(-flex,-H.turn*.05,W[0]*go*.03*Math.sin(w));B.chest.rotation.set(flex*.45,H.turn*.05,0);
 /* the neck: nods with the steps, stretches forward in a gallop, looks into the turn, and drops now and then when nothing happens */
 const gz=idle*Math.max(0,Math.sin(t*.23+1))**6*.8,nod=W[0]*go*.05*Math.sin(w*2+1)-can*(.06+.07*W[3])*Math.sin(w+.9),nk=.06*W[1]*go+.16*W[2]*go+.42*W[3]*go;
 B.neck1.rotation.set(nk*.6+nod+gz*.45-pit*.5,H.turn*.10,0);B.neck2.rotation.set(nk*.35+nod*.5+gz*.45+Math.sin(t*.8)*.012*idle,H.turn*.12+Math.sin(t*.31)*.10*idle,0);B.head.rotation.set(-nk*.75-nod*.8-gz*.25+Math.sin(t*.9+1)*.02*idle-pit*.3,H.turn*.12+Math.sin(t*.31-.5)*.14*idle,0);
 for(const [n,s]of[['l',1],['r',-1]]){const f=Math.max(0,Math.sin(t*(1.1+s*.13)+s*2))**24;B['ear_'+n].rotation.set(-.55*st(V,9,14)-.12*go*Math.sin(w)-f*.25,s*(f*.7+Math.sin(t*.47+s)*.15*idle),0)}
 const sw=Math.sin(t*1.3)*.10*idle+Math.max(0,Math.sin(t*.61))**12*Math.sin(t*5.2)*.45*idle;for(let i=0;i<5;i++)B['tail'+i].rotation.set((i<1?.34:.13-.045*i)*st(V,2,14)*1.15+(i>1?can*.10*Math.sin(w-i*.7):0)+air*.12-H.slope*(i===1?.6:0),0,(sw*(i?.55:.3)*Math.cos(i*.5)+go*.05*Math.sin(w-i*.8)-H.turn*.05));
 H.U.uT.value=t;H.U.uW.value+=((st(V,1.5,14)+air*.4)-H.U.uW.value)*ez(5,dt);
 /* legs: the hoof has its place, the bones follow from it */
 const cb=Math.cos(pit),sb=Math.sin(pit);
 for(const l of H.L){let z=0,y=0,f=0,gr=0;if(go>0)GAIT.forEach((g,i)=>{if(W[i]<.001)return;const q=hoof(g,l,ph);z+=q[0]*W[i];y+=q[1]*W[i];f+=q[2]*W[i];gr+=q[3]*W[i]});const fore=l.k==='f';z*=go;y*=go;f*=go;
  /* one hind hoof rests on its tip while it stands */if(idle&&l.i===((t/11|0)%2)){const q=idle*st(Math.sin((t%11)/11*Math.PI),.1,.35);y+=.035*q;f-=.55*q;z+=.05*q}
  if(air>.01){const up=H.vy>0;z=mix(z,fore?(up?.16:.34):(up?-.42:-.12),air);y=mix(y,fore?.46:up?.20:.34,air);f=mix(f,fore?-1.2:-.7,air)}
  if(step&&go>.5&&jy<.1){const dn=gr>.5;if(dn&&!l.down)step(l,V);l.down=dn}
  const par=fore?B.chest:B.hips,rp=fore?R.chest:R.hips,pr=pit+(fore?flex*.45:-flex),c=Math.cos(pr),s=Math.sin(pr);
  /* the joint at the top, moved by the body; turning by x: y'=y c - z s, z'=y s + z c */
  const ry=rp.y-R.body.y,rz=rp.z,oy=R.body.y+by+ry*cb-rz*sb,oz=ry*sb+rz*cb,ky=l.J[0].y-rp.y,kz=l.J[0].z-rp.z,sy=oy+ky*c-kz*s,sz=oz+ky*s+kz*c;
  const hy=l.y0+y,hz=l.z0+z,pa=l.a0[3]+f*.75,fy=hy+Math.cos(pa)*l.len[3],fz=hz-Math.sin(pa)*l.len[3];
  const all=ang(fy-sy,fz-sz),rest=ang(l.J[3].y-l.J[0].y,l.J[3].z-l.J[0].z),A0=l.a0[0]+(all-rest)*(fore?.75:.62)+(fore?-.35:.75)*Math.max(0,y-.05)*1.1;
  const ey=sy-Math.cos(A0)*l.len[0],ez_=sz+Math.sin(A0)*l.len[0],dy=fy-ey,dz=fz-ez_,a=l.len[1],b=l.len[2],d=clamp(Math.hypot(dy,dz),Math.abs(a-b)+.02,(a+b)*.9995),m=ang(dy,dz),q=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),A1=m+(fore?q:-q);
  const y1=ey-Math.cos(A1)*a,z1=ez_+Math.sin(A1)*a,y2=ey-Math.cos(m)*d,z2=ez_+Math.sin(m)*d,A2=ang(y2-y1,z2-z1),AA=[A0,A1,A2,pa];let up=pr;for(let j=0;j<4;j++){const r=-(AA[j]-l.a0[j]);l.b[j].rotation.x=r-up;up=r}l.b[4].rotation.x=-f*.9-up}
 H.gait=W}

/* ---------- the rider ---------- */
let v1,v2,v3,v4,q1,q2,q3,m1;const tmp=()=>{if(!v1){v1=new T.Vector3();v2=new T.Vector3();v3=new T.Vector3();v4=new T.Vector3();q1=new T.Quaternion();q2=new T.Quaternion();q3=new T.Quaternion();m1=new T.Vector3()}};
/* turns a bone in the world so that the next joint points along dir */
function aim(b,c,dir){b.updateWorldMatrix(true,false);c.updateWorldMatrix(false,false);v3.setFromMatrixPosition(b.matrixWorld);v4.setFromMatrixPosition(c.matrixWorld).sub(v3).normalize();q1.setFromUnitVectors(v4,dir);b.getWorldQuaternion(q2);b.parent.getWorldQuaternion(q3).invert();b.quaternion.copy(q3.multiply(q1.multiply(q2)));b.updateWorldMatrix(false,true)}
function reach(a,b,c,to,pole){a.updateWorldMatrix(true,true);const A=new T.Vector3().setFromMatrixPosition(a.matrixWorld),Bp=new T.Vector3().setFromMatrixPosition(b.matrixWorld),C=new T.Vector3().setFromMatrixPosition(c.matrixWorld),l1=A.distanceTo(Bp),l2=Bp.distanceTo(C),d=to.clone().sub(A),D=clamp(d.length(),.05,(l1+l2)*.995);d.normalize();const p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),x=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),k=A.clone().addScaledVector(d,x*l1).addScaledVector(p,Math.sqrt(1-x*x)*l1);
 aim(a,b,k.clone().sub(A).normalize());aim(b,c,A.addScaledVector(d,D).sub(k).normalize())}
const RB=['pelvis','spine_01','spine_02','thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r','upperarm_l','lowerarm_l','upperarm_r','lowerarm_r'];
/* how high the hero stands so that the hips are in the saddle */
function lift(o){const H=o?.userData.horse;return H?.ready?H.lift??.86:0}
/* the weapon is put away while riding */
function weapon(r,on){r.bn.sword?.scale.setScalar(on?1:.0001)}
/* after the hero's own movement of this frame: sit, feet in the stirrups, hands on the reins */
function sit(r,o){const H=o?.userData.horse,B=r?.bn;if(!H?.ready||!B?.pelvis||!B.thigh_l||!B.calf_l||!B.foot_l)return false;tmp();const S=r.ride=r.ride||{};if(!S.on){S.on=1;S.q={};for(const n of RB)if(B[n])S.q[n]=B[n].quaternion.clone();S.p=B.pelvis.position.clone();weapon(r,false)}
 o.updateMatrixWorld(true);r.o.updateMatrixWorld(true);const body=H.B.body,wq=body.getWorldQuaternion(new T.Quaternion()),pt=(x,y,z)=>body.localToWorld(new T.Vector3(x,y-H.R.body.y,z)),dir=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(wq).normalize();
 const go=st(H.v,2,5),fast=st(H.v,9.5,13),post=Math.abs(Math.sin(H.ph*PI2))*.035*(H.gait?.[1]||0)*st(H.v,2,3)+fast*.085,seat=pt(SEAT[0],SEAT[1]+post,SEAT[2]-.02*go+fast*.02);
 /* hips into the saddle, the back a little forward when it goes fast */
 r.o.getWorldQuaternion(q1);const up=q1.clone().invert().multiply(wq),k=new T.Quaternion().slerp(up,.55);B.pelvis.getWorldQuaternion(q2);if(!S.pq){B.pelvis.quaternion.copy(S.q.pelvis);B.pelvis.updateWorldMatrix(true,false);B.pelvis.getWorldQuaternion(q2);S.pq=q1.clone().invert().multiply(q2)}
 q2.copy(q1).multiply(k).multiply(q3.setFromAxisAngle(m1.set(1,0,0),.05+.10*go+.38*fast)).multiply(S.pq);B.pelvis.parent.updateWorldMatrix(true,false);B.pelvis.parent.getWorldQuaternion(q3).invert();B.pelvis.quaternion.copy(q3.multiply(q2));B.pelvis.position.copy(B.pelvis.parent.worldToLocal(seat));B.pelvis.updateWorldMatrix(false,true);
 for(const [n,s]of[['l',1],['r',-1]]){reach(B['thigh_'+n],B['calf_'+n],B['foot_'+n],pt(s*.335,.925,.13),dir(s*.55,.25,1));const toe=B['ball_'+n];if(toe)aim(B['foot_'+n],toe,dir(s*.18,-.22,1));
  if(B['hand_'+n]&&!/^(slash|cast|cheer|talk|yes|hit)$/.test(r.name))reach(B['upperarm_'+n],B['lowerarm_'+n],B['hand_'+n],pt(s*.055,1.80,.345+fast*.05),dir(s*.75,-.8,-.55))}
 /* leaning forward, the rider still looks ahead */
 const nk=B.neck_01;if(nk){if(S.nq&&nk.quaternion.equals(S.nq))nk.quaternion.copy(S.nr);S.nr=nk.quaternion.clone();nk.updateWorldMatrix(true,false);nk.getWorldQuaternion(q2);nk.parent.getWorldQuaternion(q3).invert();m1.set(1,0,0).applyQuaternion(wq);nk.quaternion.copy(q3.multiply(q1.setFromAxisAngle(m1,-(.08*go+.34*fast))).multiply(q2));S.nq=nk.quaternion.clone()}
 return true}
function off(r){const S=r?.ride;if(!S?.on)return;S.on=0;const B=r.bn;for(const n in S.q)B[n]?.quaternion.copy(S.q[n]);if(S.nq&&B.neck_01.quaternion.equals(S.nq))B.neck_01.quaternion.copy(S.nr);S.nq=null;B.pelvis.position.copy(S.p);S.pq=null;weapon(r,true)}
/* puts a horse under its rider, on the slope of the ground. X: H(x,z) height of the land; returns nothing */
function place(o,p,ry,Hf,dt,x={}){const s=Math.sin(ry),c=Math.cos(ry),q=1.0,a=Hf(p.x+s*q,p.z+c*q),b=Hf(p.x-s*q,p.z-c*q),l=Hf(p.x+c*.4,p.z-s*.4),r=Hf(p.x-c*.4,p.z+s*.4),H=o.userData.horse,D=H.last||(H.last={x:p.x,z:p.z,r:ry}),d=((p.x-D.x)*s+(p.z-D.z)*c)/Math.max(.001,dt);let t=ry-D.r;t=Math.atan2(Math.sin(t),Math.cos(t))/Math.max(.001,dt);D.x=p.x;D.z=p.z;D.r=ry;
 o.position.set(p.x,p.y-(x.lift||0)+(x.jy>.1?0:clamp((a+b)/2-Hf(p.x,p.z),-.25,.25)),p.z);o.rotation.y=ry;const far=Math.abs(d)>45;tick(o,dt,Object.assign({v:far?0:Math.max(0,d),turn:clamp(t,-4,4),slope:x.jy>.1?0:clamp(-Math.atan2(a-b,q*2),-.6,.6),roll:clamp(Math.atan2(l-r,.8),-.4,.4)},x))}
function drop(o){if(o?.userData.horse){o.userData.horse.gone=1;o.traverse(q=>{if(q.isMesh)q.material.dispose()})}}
const api=window.nkHorse={init(t,g){T=t;get=g;return this},HORSES,has:id=>!!HORSES[id],build,tick,place,sit,off,lift,drop,load,calm};
})();
