/* Game 2: how moving feels. window.nkFeel, `FE` in nikol-game.js.
   Dust under fast feet, a soft landing, leaning into turns, air that rushes past in flight, a camera that opens up,
   and a jump that also counts when it is pressed a moment too early. It never changes a mission, a question or a reward.
   Players who ask their device for less motion get only the dust and the sound. */
(()=>{'use strict';
let T,X,dust=[],lines=[],tex=null,air=0,peak=null,sq=0,sqK=0,lean=0,lastY=null,dT=0,lT=0,buf=0,open=0,view=null,L0=null;
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lin=c=>new T.Color(c).convertSRGBToLinear();
const soft=()=>{if(tex)return tex;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.55,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return tex=new T.CanvasTexture(c)};
/* one small cloud from the ground; old ones are used again, so nothing piles up */
function puff(p,vx,vz,s,a){const G=X.view();let d=dust.find(q=>q.t<=0);if(!d){if(dust.length>=26)return;const o=new T.Sprite(new T.SpriteMaterial({map:soft(),transparent:true,depthWrite:false}));o.renderOrder=2;d={o,t:0};dust.push(d)}
 if(d.o.parent!==G.scene)G.scene.add(d.o);d.o.material.color.copy(lin(G.L.ld.g?.[0]||'#a89a80')).lerp(lin('#fff6e6'),.5);d.o.position.set(p.x,p.y+.15,p.z);d.o.visible=true;Object.assign(d,{t:1,vx,vz,s,a})}
/* the camera and the wing count as fast when the hero really is */
function rush(p,vx,vz,vy){const G=X.view(),l=Math.hypot(vx,vz,vy)||1;let d=lines.find(q=>q.t<=0);if(!d){if(lines.length>=12)return;const o=new T.Mesh(new T.PlaneGeometry(.035,3.4),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,fog:false}));d={o,t:0};lines.push(d)}
 if(d.o.parent!==G.scene)G.scene.add(d.o);const a=Math.random()*6.283,r=1.8+Math.random()*2.6,sx=vz/l,sz=-vx/l;d.o.position.set(p.x+vx/l*7+sx*Math.cos(a)*r,p.y+1.4+Math.sin(a)*r,p.z+vz/l*7+sz*Math.cos(a)*r);d.o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(vx/l,vy/l,vz/l));d.o.visible=true;d.t=1}
const WORDS={geo:'Оттук фарът е колкото свещичка. Кой ли я е запалил пръв?',nature:'Гората диша! Или някой в нея въздиша?',bel:'Виж, пътеките приличат на изречение. Какво ли пише?',math:'Броя кулите и все ми излиза една повече. Ти колко виждаш?',hist:'Толкова стъпки в пясъка. Защо едните свършват изведнъж?',eng:'Дъждът пада и нагоре ли? Не, това е отражение. Нали?'};
/* the first look from a high place in each land: the picture opens and Искрица wonders about something */
function vista(){const G=X.view(),g=X.g2(),id=G.L.id;g.sky.v=g.sky.v||{};if(g.sky.v[id]||!WORDS[id])return;g.sky.v[id]=1;X.save();view=calm()?null:{t:0};setTimeout(()=>window.nkTale?.say(WORDS[id],6000),900)}
function land(fall){const G=X.view(),p=G.me.o.position,k=cl(fall/7);if(!G.mountO){const n=3+Math.round(k*7);for(let i=0;i<n;i++){const a=i/n*6.283;puff({x:p.x+Math.sin(a)*.3,y:p.y,z:p.z+Math.cos(a)*.3},Math.sin(a)*(1.2+k*2),Math.cos(a)*(1.2+k*2),.5+k*.7,.5)}
  window.nkSound?.step?.(X.floor(),1,k>.5?1:0);if(!calm()){sq=1;sqK=.07+k*.15;if(k>.45)G.shake=Math.max(G.shake||0,.1+k*.1)}}
 if(buf>performance.now()){buf=0;X.jump()}}
/* a press just before the ground: remembered for a sixth of a second */
const early=()=>{buf=performance.now()+170};
function tick(L,dt){const G=X.view(),me=G.me.o,p=me.position,up=G.jy>0,W=window.nkWing,fly=W.gliding(),still=G.busy||G.battleCam||G.mountO||W.climbing();
 if(L!==L0){L0=L;peak=null;view=null;lastY=null;air=0;dust.forEach(d=>{d.t=0;d.o.visible=false});lines.forEach(d=>{d.t=0;d.o.visible=false})}
 if(up&&!W.climbing())peak=fly?p.y:Math.max(peak??p.y,p.y);else{if(peak!=null&&!W.climbing()&&peak-p.y>.35&&!window.nkWater?.on?.())land(peak-p.y);peak=null}
 /* feet */
 if(!up&&!still&&G.mvN===2&&(dT-=dt)<=0){dT=.15;const a=me.rotation.y;puff({x:p.x-Math.sin(a)*.35,y:p.y,z:p.z-Math.cos(a)*.35},-Math.sin(a)*.8,-Math.cos(a)*.8,.34,.34)}
 for(const d of dust)if(d.t>0){d.t-=dt*1.7;if(d.t<=0){d.o.visible=false;continue}const u=1-d.t;d.o.position.x+=d.vx*dt*d.t;d.o.position.z+=d.vz*dt*d.t;d.o.position.y+=dt*.55;d.o.scale.setScalar(d.s*(1+u*1.9));d.o.material.opacity=d.a*d.t}
 /* the body: gives way on landing, leans into the turn */
 if(sq>0){sq=Math.max(0,sq-dt*4.6);me.scale.y=me.scale.x*(1-sqK*Math.sin(sq*Math.PI))}
 let r=0;if(!still&&!calm()&&G.mvN>0&&lastY!=null&&dt>0){const d=Math.atan2(Math.sin(me.rotation.y-lastY),Math.cos(me.rotation.y-lastY))/dt;r=cl(-d*(fly?.12:.035),fly?-.5:-.16,fly?.5:.16)}lastY=me.rotation.y;
 if(Math.abs(lean)>.001||r){lean+=(r-lean)*Math.min(1,dt*(fly?3.5:7));if(Math.abs(lean)<.001)lean=0;me.rotation.z=G.mountO?0:lean}
 /* air */
 const vy=up?G.vy||0:0,sp=fly?1:up&&vy<-9?cl(-vy/22):0;air+=(sp-air)*Math.min(1,dt*(sp>air?2.2:5));if(air<.004&&!sp)air=0;if(air||lT){lT=air;window.nkSound?.air?.(air)}
 if(air>.35&&!calm()&&Math.random()<dt*13*air){const a=me.rotation.y;rush(p,Math.sin(a)*(fly?13:2),Math.cos(a)*(fly?13:2),vy)}
 for(const d of lines)if(d.t>0){d.t-=dt*2.4;if(d.t<=0){d.o.visible=false;continue}const q=new T.Vector3(0,-1,0).applyQuaternion(d.o.quaternion);d.o.position.addScaledVector(q,dt*9);d.o.material.opacity=.42*Math.sin(d.t*Math.PI)}
 open+=((fly?1:0)-open)*Math.min(1,dt*1.8);G.fovX=calm()?0:open*7}
/* what the camera adds: further away in flight, a long look from the first high place */
const K={d:1,p:0};
function cam(dt){const G=X.view();K.d=1;K.p=0;if(G.battleCam||calm())return K;K.d+=open*.22;if(view){view.t+=dt;const moved=G.keys.w||G.keys.a||G.keys.s||G.keys.d||G.joy.x||G.joy.y||G.jy>0||G.busy;if(moved&&view.t>.8&&view.t<3.8)view.t=3.8;const e=cl(view.t/1.6)*cl((5-view.t)/1.2),k=e*e*(3-2*e);K.d+=k*.9;K.p-=k*.1;if(view.t>5)view=null}return K}
window.nkFeel={init(t,x){T=t;X=x;return this},tick,cam,early,vista,_:{dust:()=>dust.filter(d=>d.t>0).length,lines:()=>lines.filter(d=>d.t>0).length,air:()=>air,lean:()=>lean}};
})();
