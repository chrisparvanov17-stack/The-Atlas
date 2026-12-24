/* Рашков, the Boss of the village; the view through the hero's eyes; the playful strike between players. */
(()=>{
let T=null,X=null,W=null;
/* ---------- Рашков ---------- */
const NM='Рашков, Босът',ICO='👑',AT={x:-5.4,z:15};
async function spawn(L){W=null;if(L.id!=='hub')return;const g=await X.rig('rashkov');if(!X.live(L))return;const {x,z}=AT,y=L.H(x,z);
 const gold=new T.MeshStandardMaterial({color:new T.Color('#e0ae3c').convertSRGBToLinear(),roughness:.3,metalness:.6}),st=new T.MeshStandardMaterial({color:new T.Color(window.nkWood?.on?'#8a8274':'#cfc4ae').convertSRGBToLinear(),roughness:.9}),D=new T.Group();
 const m=(ge,mt,yy,rx)=>{const o=new T.Mesh(ge,mt);o.position.y=yy;if(rx)o.rotation.x=rx;o.receiveShadow=o.castShadow=true;D.add(o);return o};
 m(new T.CylinderGeometry(2.5,2.75,.5,40),st,.05);m(new T.CylinderGeometry(2,2.15,.3,40),st,.4);m(new T.TorusGeometry(2.42,.07,8,48),gold,.3,Math.PI/2);m(new T.TorusGeometry(1.95,.055,8,48),gold,.55,Math.PI/2);
 const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),gr=q.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,236,170,.75)');gr.addColorStop(.45,'rgba(255,214,110,.26)');gr.addColorStop(1,'rgba(255,200,80,0)');q.fillStyle=gr;q.fillRect(0,0,128,128);
 const au=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.3}));au.scale.set(6.5,6.5,1);au.position.y=3;D.add(au);
 D.position.set(x,y,z);L.group.add(D);g.o.position.set(x,y+.55,z);g.o.rotation.y=Math.atan2(L.spawn.x-x,L.spawn.z-z);g.o.scale.setScalar(1.28);L.group.add(g.o);X.play(g,'idle');
 const lb=X.label(ICO+' '+NM,'Ниво 100','#ffe27a');lb.position.set(0,3.35,0);lb.scale.multiplyScalar(.62);g.o.add(lb);L.npcs.push({g,x,z,nm:NM,ico:ICO,act:'rashkov',lb});L.col.push({x,z,r:2.2});W={L,g,au,t:0,said:0}}
const HI=['Ето те и теб! Крилете ми усетиха, че идваш.','Добре дошъл в моето Звездно селце!','Пак на работа? Така се стига до върха!'],HIF=['Ето те и теб! Крилете ми усетиха, че идваш.','Добре дошла в моето Звездно селце!','Пак на работа? Така се стига до върха!'];
/* k: 0 = wings folded, 1 = wide open */
function flap(w,t,op){w.children.forEach((k,i)=>{const s=i?-1:1;k.rotation.y=s*(.62-.5*op+Math.sin(t*1.7)*.07);k.rotation.z=s*(-.1+op*.14+Math.sin(t*1.7+.4)*.035)})}
function tick(L,dt){fpTick(dt);if(!W||W.L!==L)return;W.t+=dt;const p=X.me().position,d=Math.hypot(p.x-AT.x,p.z-AT.z),w=W.g.o.userData.wings,near=d<13;W.op=(W.op||0)+((near?1:0)-(W.op||0))*Math.min(1,dt*3);
 if(w)flap(w,W.t,W.op);
 W.au.material.opacity=.16+.1*W.op+Math.sin(W.t*2)*.03;
 if(near&&!X.busy()){const a=Math.atan2(p.x-AT.x,p.z-AT.z);let q=a-W.g.o.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));W.g.o.rotation.y+=q*Math.min(1,dt*3);
  if(!W.said&&!X.nb()){W.said=1;X.play(W.g,'cheer',{once:true});const l=X.boy()?HI:HIF,t=l[Math.random()*l.length|0];X.toast(`👑 <b>Рашков:</b> ${t}`,4200);X.say(t,NM)}}
 if(d>30)W.said=0}
function talk(){const s=X.g2(),lv=X.lvl(),b=X.boy(),first=!s.rash;s.rash=1;X.save();const max=lv>=100,left=100-lv;
 const L=first?[`Аз съм Рашков. Тук ме наричат Боса. Ниво 100, крал на Звездното селце и пазител на небето над него.`,`Не съм се ${'родил'} с тази корона. Спечелих я урок по урок, руна по руна.`,max?`А ти вече стоиш до мен, на самия връх. Това го могат малцина!`:`Ти си на ниво ${lv}. Още ${left} и ще летим един до друг.`]
  :max?[`${b?'Братко':'Легендо'}, ти също си ниво 100! Върхът е по-хубав, когато има с кого да го делиш.`]:[`Ниво ${lv}! Остават ти ${left} до моето. Продължавай така!`,['Който греши и опитва пак, става крал. Който се отказва, остава при портите.','Всеки верен отговор е перо в твоите криле.','Силният помага на приятелите си. Влез в битката им и ги подкрепи!'][Math.random()*3|0]];
 const st=window.nkTale?.sky();if(st)L.splice(0,L.length,st);X.talk(ICO,NM,L,null,[['⚡ Покажи силата си!',show],['Накъде да тръгна?',()=>X.goal()],['Довиждане, Бос!']])}
function show(){if(!W)return;const p=W.g.o.position.clone();X.play(W.g,'slash',{once:true});X.snd('cast');X.shake(.25);[0,260,520].forEach((t,i)=>setTimeout(()=>{if(!X.live(W?.L))return;const q=p.clone();q.y+=1.6+i;X.shock(p,['#ffe27a','#fff6d0','#ffb03a'][i],1.6+i*.6);X.boom(q,['#ffe27a','#ffffff','#ffb03a'][i],1.5);X.spark(q,'#ffe9a0',22,8);if(i===2){X.shake(.6);X.snd('win')}},t+250))}

/* ---------- the view through the hero's eyes ---------- */
let K=null,sw=0,am=0,ph=0,tm=0,DT=0,ly=null,oy=0;
const on=()=>!!X.g2().fp&&!X.battle()&&!X.room();
/* a gauntlet and a sword that you see in front of you */
function kit(){if(K)return K;const mt=(c,r,m)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r,metalness:m,fog:false}),st=mt('#cdd6dc',.28,.6),go=mt('#d9a93a',.35,.6),le=mt('#5a3820',.85,0),cl=mt('#7a4c2a',.9,0);K=new T.Group();const a=(g,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);K.add(o);return o};
 const bl=a(new T.CylinderGeometry(.012,.062,1.25,4,1),st,0,.78,0,0,Math.PI/4);bl.scale.z=.45;a(new T.BoxGeometry(.34,.05,.07),go,0,.14,0);a(new T.CylinderGeometry(.026,.028,.26,10),le,0,0,0);a(new T.SphereGeometry(.042,12,10),go,0,-.15,0);
 for(let i=0;i<4;i++)a(new T.SphereGeometry(.036,10,8),le,.0,.055-i*.042,.036).scale.set(1.5,.75,1);a(new T.SphereGeometry(.07,14,10),le,.02,-.005,-.02);{const d=new T.Vector3(.34,-.62,.72).normalize(),fa=a(new T.CylinderGeometry(.058,.095,.62,14),cl,d.x*.36,d.y*.36,d.z*.36),cu=a(new T.TorusGeometry(.07,.015,8,20),go,d.x*.09,d.y*.09,d.z*.09);fa.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d);cu.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d)}
 K.traverse(o=>{o.frustumCulled=false;o.castShadow=false});K.visible=false;X.cam().add(K);X.scene().add(X.cam());return K}
function drop(){K=null}
function fpTick(dt){DT=dt;const f=on(),me=X.me();if(!f){ly=null;oy=0;if(K)K.visible=false;if(me.userData.fpH){me.userData.fpH=0;me.visible=true}return}
 if(K&&K.parent!==X.cam())K=null;kit().visible=!X.busy()&&!X.car();me.visible=false;me.userData.fpH=1;sw=Math.max(0,sw-dt*2.9);const s=sw>0?Math.sin((1-sw)*Math.PI):0,b=X.moving(),t=tm+=dt,w=Math.sin(ph+=dt*(b>1?13:9))*(am+=((b?1:0)-am)*Math.min(1,dt*8)),n=X.cam().aspect<.8?.3:.52;
 K.position.set(n-s*.55,-.46+Math.abs(w)*.022+Math.sin(t*1.6)*.006+s*.16,-1.02-s*.18);K.rotation.set(-.42-s*1.05,-.25+w*.02,.2+s*1.15)}
/* returns the place of the eyes, or null when the camera is behind the hero */
function eyes(p,yaw,pitch,out,look){if(!on())return false;if(X.car()){const h=yaw+Math.PI,s=Math.sin(h),c=Math.cos(h);out.set(p.x+s*.02+c*.5,p.y+1.62,p.z+c*.02-s*.5);{const a=h+(window.nkFps?.carLook()||0);look.set(out.x+Math.sin(a)*4,out.y+Math.sin(pitch)*4-.25,out.z+Math.cos(a)*4)}return true}const e=p.y+1.98+(X.mount()?.5:0),q=pitch,cx=Math.cos(q);
 /* a stair or a doorstep lifts the eyes softly; slopes and jumps are followed exactly */
 const d=ly===null?0:e-ly;ly=e;oy*=Math.exp(-DT*12);if(Math.abs(d)>14*DT+.02&&Math.abs(d)<1.3)oy-=d;const y=e+oy;out.set(p.x,y,p.z);look.set(p.x-Math.sin(yaw)*cx,y+Math.sin(q),p.z-Math.cos(yaw)*cx);return true}

/* ---------- a strike for fun: it only pushes other players, it never hurts anyone ---------- */
let last=0,row=0,wt=0,bt=0;
function arc(o,a,y){const g=new T.RingGeometry(1.3,2.5,28,1,-1.1,2.2),m=new T.MeshBasicMaterial({color:'#fff2b8',transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),r=new T.Mesh(g,m);r.rotation.set(-Math.PI/2,0,a-Math.PI/2);const h=new T.Group();h.add(r);h.position.set(o.x,o.y+y,o.z);h.rotation.x=.12;X.scene().add(h);const t0=performance.now(),f=()=>{const k=(performance.now()-t0)/260;if(k>=1||!X.alive()){X.scene()?.remove(h);g.dispose();m.dispose();return}m.opacity=.75*(1-k);r.scale.setScalar(.75+k*.4);requestAnimationFrame(f)};f()}
function swing(){if(!X.alive()||X.busy())return;const now=performance.now();if(now-last<520)return;row=now-last<1600?row+1:1;last=now;sw=1;const me=X.me(),a=X.g2().fp?X.yaw()+Math.PI:me.rotation.y;me.rotation.y=a;X.act('slash');X.snd('cast');setTimeout(()=>X.alive()&&!X.g2().fp&&arc(me.position,a,1.5),120);
 const hits=[];for(const o of X.others()){if(!o.r||!o.r.o.visible)continue;const p=o.r.o.position,dx=p.x-me.position.x,dz=p.z-me.position.z,d=Math.hypot(dx,dz);if(d>4.2)continue;let q=Math.atan2(dx,dz)-a;q=Math.atan2(Math.sin(q),Math.cos(q));if(d>1.3&&Math.abs(q)>1.15)continue;hits.push(o)}
 const big=row%3===0;setTimeout(()=>{if(!X.alive())return;hits.forEach(o=>struck(o.r,big));if(big&&!hits.length)X.flex()},190);
 if(!hits.length&&now-wt>25000&&X.mons().some(m=>m.st!=='dead'&&Math.hypot(m.g.o.position.x-me.position.x,m.g.o.position.z-me.position.z)<6)){wt=now;X.toast('🛡️ Ударът е само за игра с приятели. Чудовищата се побеждават с верни отговори!',3600)}
 X.emit({land:X.land(),hit:hits.map(o=>o.k).slice(0,4),a:+a.toFixed(2),big:big?1:0})}
const POW=['БАМ!','ТРЯС!','ПЛЯС!','БУМ!','ХОП!'];
function struck(r,big){const p=r.o.position.clone().add(new T.Vector3(0,1.7,0));X.play(r,'hit',{once:true});X.spark(p,big?'#ffb03a':'#ffe27a',big?18:9,big?7:4.5);X.float(p.clone().add(new T.Vector3(0,.9,0)),POW[Math.random()*POW.length|0],big?'#ffb03a':'#ffe27a',big?'huge':'big');X.snd('hit')}
/* somebody else has struck: show it, and hop back if it was you */
function got(from,d,mine,name){if(from){X.play(from,'slash',{once:true});arc(from.o.position,+d.a||0,1.5)}setTimeout(()=>{if(!X.alive())return;for(const o of X.others())if((d.hit||[]).includes(o.k)&&o.r)struck(o.r,d.big);if(!(d.hit||[]).includes(mine)||X.busy())return;struck({o:X.me(),__me:1,...X.meR()},d.big);X.shake(d.big?.35:.18);X.push(+d.a||0,d.big?2.6:1.2);const n=performance.now();if(n-bt>9000){bt=n;X.toast(`😄 ${name} те удари на шега! Натисни ⚔️ и отвърни. Никой не губи сърца.`,3200)}},190)}
window.nkPlay={init(t,x){T=t;X=x;return this},spawn,flap,tick,talk,eyes,on,drop,swing,got};
})();
