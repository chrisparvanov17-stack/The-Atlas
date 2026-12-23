/* The action between the questions: the hero runs in and strikes, the monster feels it, the camera and time follow.
   Nothing here decides damage. A right answer has already done that; this only shows it. */
(function(){
let T,X,S=null,OV=null,GE=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,out=k=>1-Math.pow(1-k,3),io=k=>k*k*(3-2*k);
const full=()=>!!S&&!X.calm();
const small=k=>{try{window.nkSound?.small(k)}catch(e){}},buzz=n=>{try{navigator.vibrate?.(n)}catch(e){}};

/* ---------- one fight ---------- */
function start(m,o={}){stop();const me=X.me(),mo=m.g.o,mats=[];mo.traverse(x=>{if(x.isMesh)[].concat(x.material).forEach(a=>{if(a?.emissive&&!mats.some(q=>q.a===a))mats.push({a,c:a.emissive.clone(),i:a.emissiveIntensity})})});
 S={m,solo:o.solo||(()=>true),num:o.num||(()=>true),acts:[],pend:[],mats,home:mo.position.clone(),kb:{x:0,v:0},sq:{x:0,v:0},lu:0,to:null,hopY:0,last:1,fl:0,slow:null,shot:null,w:0,cp:new T.Vector3(),cl:new T.Vector3(),wait:0,t:0,dead:0};
 if(m.lbL)m.lbL.visible=false;const R=X.root();OV=document.createElement('div');OV.className='skO';OV.innerHTML='<i class="a"></i><i class="b"></i><i class="sp"></i><p></p>';R.append(OV)}
/* back to how everything stood before the fight */
function stop(){if(!S)return;const mo=S.m.g.o;if(S.m.lbL)S.m.lbL.visible=true;S.acts.forEach(a=>a.free&&a.end?.());S.mats.forEach(q=>{q.a.emissive.copy(q.c);q.a.emissiveIntensity=q.i});if(!S.dead)mo.position.copy(S.home);mo.rotation.z=0;squash(mo,1);S=null;OV?.remove();OV=null;X.root()?.classList.remove('skA')}
function squash(mo,q){const l=S.last;mo.scale.set(mo.scale.x/(2-l)*(2-q),mo.scale.y/l*q,mo.scale.z/(2-l)*(2-q));S.last=q}
const act=(d,up,end,o={})=>{const a=Object.assign({t:0,d,up,end},o);S.acts.push(a);return a};
/* do the next thing once everybody is back in place, and not before ms have passed */
function then(fn,ms=0,cine=1){if(!S){setTimeout(fn,ms);return}S.pend.push({fn,t:ms/1000,cine})}
const slow=(k,d)=>{if(full())S.slow={k,t:d}};
const shot=(k,d,o={})=>{if(full()&&S.solo())S.shot=Object.assign({k,d,t:0},o)};

/* time for the whole world: returns how much of it passes in this frame */
function tick(d){if(!S)return d;if(!X.on()&&!S.pend.length&&S.w<.02&&!S.acts.length){stop();return d}
 let k=1;if(S.slow){S.slow.t-=d;k=S.slow.t>.16?S.slow.k:mix(1,S.slow.k,clamp(S.slow.t/.16,0,1));if(S.slow.t<=0)S.slow=null}
 const g=d*k,s=S;S.t+=d;
 if(!X.on()){if(S.acts.some(a=>!a.free)){S.acts=S.acts.filter(a=>a.free);X.lift(0)}S.pend.length=0;S.shot=null;S.wait=0}
 for(const a of [...s.acts]){a.t+=a.real?d:g;const u=Math.min(1,a.t/a.d);a.up?.(u);if(u>=1){const i=s.acts.indexOf(a);if(i>=0)s.acts.splice(i,1);a.end?.();if(S!==s)return g}}
 if(s.wait>0)s.wait-=d;if(s.shot){s.shot.t+=d;if(s.shot.t>s.shot.d)s.shot=null}
 pose(g,d);
 const busy=s.acts.some(a=>a.cine)||s.wait>0||s.pend.some(p=>p.cine);
 if(X.on())X.root().classList.toggle('skA',busy);else X.root().classList.remove('skA');
 for(const p of s.pend)p.t-=d;
 if(s.wait<=0&&!s.acts.some(a=>!a.free)){const i=s.pend.findIndex(p=>p.t<=0);if(i>=0){const p=s.pend.splice(i,1)[0];if(!s.pend.length)X.root().classList.remove('skA');p.fn()}}
 return g}

/* ---------- the monster's body ---------- */
function pose(g,d0){const m=S.m,mo=m.g.o,d=dir();
 for(const [q,k,c] of [[S.kb,90,11],[S.sq,260,13]]){const n=Math.max(1,Math.ceil(g/.012)),h=g/n;for(let i=0;i<n;i++){q.v+=(-k*q.x-c*q.v)*h;q.x+=q.v*h}}
 if(!S.dead||S.kb.x>.02||Math.abs(S.kb.v)>.2){const b=S.home,t=S.to||b,x=mix(b.x,t.x,S.lu)+d.x*S.kb.x,z=mix(b.z,t.z,S.lu)+d.z*S.kb.x;mo.position.set(x,mix(b.y,X.H(x,z),Math.max(S.lu,clamp(S.kb.x,0,1)))+S.hopY,z)}
 const low=!S.dead&&m.max&&m.hp>0&&m.hp/m.max<=.34;
 mo.rotation.z=(S.tz||0)+(low?Math.sin(S.t*2.6)*.07+.05:0);
 squash(mo,clamp(1+S.sq.x+(low?Math.sin(S.t*5)*.018-.02:0),.55,1.4));
 if(S.fl>0||S.flOn){S.fl=Math.max(0,S.fl-Math.max(g*7,d0*4));S.flOn=S.fl>0;S.mats.forEach(q=>{if(!S.flOn){q.a.emissive.copy(q.c);q.a.emissiveIntensity=q.i}else{q.a.emissive.setRGB(1,.9,.72);q.a.emissiveIntensity=S.fl*.32}})}}
/* from the hero's place to the monster's */
function dir(){const h=S.hh||X.me().position,x=S.home.x-h.x,z=S.home.z-h.z,l=Math.hypot(x,z)||1;return {x:x/l,z:z/l,l}}
const m0=()=>S.m,mid=()=>S.m.g.o.position.clone().add(new T.Vector3(0,Math.min(1.25*(S.m.s||1),1.75),0));
function hurt(p=1){if(!S)return;const c=X.calm()?.35:1;S.kb.v+=(4.5+p*2.6)*c;S.sq.v-=(3.6+p*1.6)*c;S.fl=1}

/* ---------- pictures of a hit ---------- */
function geo(){if(GE)return GE;const tri=(v)=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(v,3));return b},arc=[],st=[],N=22;
 for(let i=0;i<N;i++){const p=j=>{const u=j/N,a=-1.25+u*2.5,w=Math.sin(Math.PI*Math.pow(u,.7))*.34;return [Math.cos(a)*1.6,Math.sin(a)*1.6,0,Math.cos(a)*(1.6-w),Math.sin(a)*(1.6-w),0]},a=p(i),b=p(i+1);arc.push(...a.slice(0,3),...b.slice(0,3),...a.slice(3),...b.slice(0,3),...b.slice(3),...a.slice(3))}
 for(let i=0;i<17;i++){const a=i/17*6.283+Math.sin(i*7)*.16,r=.45+.55*Math.abs(Math.sin(i*2.3)),w=.045;st.push(Math.cos(a)*r,Math.sin(a)*r,0,Math.cos(a+w)*.16,Math.sin(a+w)*.16,0,Math.cos(a-w)*.16,Math.sin(a-w)*.16,0)}
 return GE={arc:tri(arc),star:tri(st),bit:new T.IcosahedronGeometry(.085,0)}}
const add=(c,o=1)=>new T.MeshBasicMaterial({color:new T.Color(c).convertSRGBToLinear(),transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
/* drawn towards the camera, gone in a moment */
function flat(g,c,at,size,roll,ms,up){const Sc=X.scene(),o=new T.Mesh(g,add(c));o.position.copy(at);o.frustumCulled=false;Sc.add(o);let t=0;act(ms/1000,k=>{o.quaternion.copy(X.cam().quaternion);o.rotateZ(roll+(up?up(k):0));o.scale.setScalar(size*(.7+out(k)*.6));o.material.opacity=1-k*k},()=>{Sc.remove(o);o.material.dispose()},{free:1})}
function slash(at,c,i,size=1){const s=i%2?-1:1,r=[-.5,2.5,.25][i%3];flat(geo().arc,c,at,1.15*size,r,240,k=>s*(out(k)*1.5-.7));flat(geo().arc,'#ffffff',at,.98*size,r,170,k=>s*(out(k)*1.5-.7))}
function star(at,c,size){flat(geo().star,c,at,size*1.5,Math.random()*6,230);flat(geo().star,'#ffffff',at,size,Math.random()*6,150)}
function bits(at,c,n,v){const Sc=X.scene(),o=new T.InstancedMesh(geo().bit,new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.6}),n),P=[],M=new T.Object3D(),y0=X.H(at.x,at.z)+.08;o.frustumCulled=false;const d=dir();
 for(let i=0;i<n;i++)P.push({p:at.clone(),v:new T.Vector3(d.x*v*.6+(Math.random()-.5)*v,2+Math.random()*v*.8,d.z*v*.6+(Math.random()-.5)*v),r:Math.random()*6,s:.6+Math.random()*1.3});
 Sc.add(o);let last=0;const D=1.1;act(D,k=>{const h=(k-last)*D;last=k;P.forEach((q,i)=>{q.v.y-=15*h;q.p.addScaledVector(q.v,h);if(q.p.y<y0){q.p.y=y0;q.v.y*=-.35;q.v.x*=.6;q.v.z*=.6}q.r+=h*9;M.position.copy(q.p);M.rotation.set(q.r,q.r*.7,0);M.scale.setScalar(q.s*(k>.7?(1-k)/.3:1)+.001);M.updateMatrix();o.setMatrixAt(i,M.matrix)});o.instanceMatrix.needsUpdate=true},()=>{Sc.remove(o);o.material.dispose()},{free:1})}
function impact(p,c,o={}){if(!S)return;const at=mid();hurt(p);if(!S.dead)X.flinch(m0());star(at,c,(1+p*.35)*Math.min(1.7,S.m.s||1));bits(at,c,Math.round(9+p*5),3+p);X.shake(.12+p*.1);buzz(12+p*12);small(p>=2.4?'heavy':'blow');if(p>=1.5)X.shock(S.m.g.o.position,c,.6+p*.2);slow(.05,o.stop||.06+p*.035)}

/* ---------- the hero runs in, strikes and jumps back ---------- */
function dash(m,o){const me=X.me(),h=me.position.clone(),n=clamp((o.q|0)+1,1,3);S.hh=h.clone();const d=dir(),r=Math.min(d.l*.6,1.2+.72*(m.s||1)),to=new T.Vector3(S.home.x-d.x*r,0,S.home.z-d.z*r);
 X.anim('run',{ts:1.7});small('whoosh');OV.classList.add('go');shot('dash',9);
 act(.36,k=>{const e=k*k*(1.6-.6*k);me.position.x=mix(h.x,to.x,e);me.position.z=mix(h.z,to.z,e)},()=>{OV?.classList.remove('go');hit(0)},{cine:1});
 const hit=i=>{const fin=i===n-1;X.anim('slash',{once:true,ts:fin?1.7:2.3,fade:.05});small('whoosh');
  act(fin?.2:.14,null,()=>{slash(mid(),o.c,i,1+(m.s||1)*.12);if(i===0||fin)shot('hit',9,{fin});
   if(fin){impact(1.1+n*.45,o.c);X.light(mid(),o.c);o.hit();act(.34,null,home,{cine:1})}
   else{impact(.7,o.c,{stop:.045});act(.13,null,()=>hit(i+1),{cine:1})}},{cine:1})};
 const home=()=>{if(S.dead){S.hh=null;return}const a=me.position.clone();S.shot=null;X.anim('jump',{once:true,ts:1.5});act(.4,k=>{me.position.x=mix(a.x,h.x,io(k));me.position.z=mix(a.z,h.z,io(k));X.lift(Math.sin(k*Math.PI)*1.1)},()=>{X.lift(0);S.hh=null;X.anim('idle')},{cine:1})}}

/* ---------- a friend strikes: seen from where you stand, without taking the camera or the time ---------- */
/* q: {of: where the shift of the friend's body is kept, o: the body, anim} */
const move=(q,x,z,y)=>{if(q.me){q.o.position.x=x;q.o.position.z=z;X.lift(y)}else q.of.of={x:x-q.h.x,y,z:z-q.h.z}},rest=q=>{if(q.me)X.lift(0);else q.of.of=null};
const stand=q=>{const o=q.of?.of;q.h={x:q.o.position.x-(o?.x||0),z:q.o.position.z-(o?.z||0)};return q};
const near=(q,a,r)=>{const x=q.h.x-S.home.x,z=q.h.z-S.home.z,l=Math.hypot(x,z)||1,b=Math.atan2(x,z)+a;return {x:S.home.x+Math.sin(b)*Math.min(l,r),z:S.home.z+Math.cos(b)*Math.min(l,r)}};
function ally(q,c,hit){if(!S||q.of.of){hit();return}stand(q);const t=near(q,0,1.4+.72*(S.m.s||1));q.anim('run',{ts:1.7});
 act(.36,k=>move(q,mix(q.h.x,t.x,k*k),mix(q.h.z,t.z,k*k),0),()=>{if(!S)return rest(q);q.anim('slash',{once:true,ts:2});act(.15,null,()=>{if(!S)return rest(q);slash(mid(),c,1,1+(S.m.s||1)*.12);star(mid(),c,1.2);small('blow');hit();
  act(.18,null,()=>{q.anim('jump',{once:true,ts:1.5});act(.4,k=>move(q,mix(t.x,q.h.x,io(k)),mix(t.z,q.h.z,io(k)),Math.sin(k*Math.PI)*1.1),()=>rest(q),{free:1})},{free:1})},{free:1})},{free:1})}
/* ---------- the team attack: everybody who answered runs in, strikes one after another, and then all at once ---------- */
function team(L,C,hit,done){if(!S||X.calm()||!L.length){hit();setTimeout(done,900);return}const s=S,z=S.m.s||1,n=L.length,D=dir(),a0=Math.atan2(-D.x,-D.z);S.hh={x:S.home.x-D.x*D.l,z:S.home.z-D.z*D.l};
 L.forEach((q,i)=>{if(!q.me&&q.of.of)q.of.of=null;stand(q);const b=a0+(i-(n-1)/2)*.85,r=1.45+.8*z;q.t={x:S.home.x+Math.sin(b)*r,z:S.home.z+Math.cos(b)*r};q.r0=q.o.rotation.y;q.anim('run',{ts:1.8})});small('whoosh');OV.classList.add('go');shot('team',9);
 const all=()=>{impact(3,C[0]);L.forEach((q,i)=>slash(mid(),C[i%C.length],i,1.5+z*.15));X.shock(S.m.g.o.position,C[0],1.9);X.flash('#fff2c8');X.light(mid(),C[0]);small('final');buzz([40,30,80]);slow(.12,.35);hit();act(.75,null,back,{cine:1})};
 const back=()=>{S.shot=null;if(S.dead){L.forEach(rest);S.hh=null;done();return}L.forEach(q=>q.anim('jump',{once:true,ts:1.4}));act(.45,k=>L.forEach(q=>move(q,mix(q.t.x,q.h.x,io(k)),mix(q.t.z,q.h.z,io(k)),Math.sin(k*Math.PI)*1.3)),()=>{L.forEach(rest);S.hh=null;if(L.some(q=>q.me))X.anim('idle');done()},{cine:1})};
 const one=i=>{if(S!==s)return;if(i>=n){act(.24,null,all,{cine:1});return}const q=L[i];q.anim('slash',{once:true,ts:2.2,fade:.05});small('whoosh');act(.13,null,()=>{slash(mid(),C[i%C.length],i,1.2);impact(.7,C[i%C.length],{stop:.04});one(i+1)},{cine:1})};
 act(.5,k=>{const e=k*k*(1.6-.6*k);L.forEach(q=>move(q,mix(q.h.x,q.t.x,e),mix(q.h.z,q.t.z,e),0))},()=>{OV?.classList.remove('go');one(0)},{cine:1})}

/* ---------- a spell from afar ---------- */
function cast(){if(!S)return;S.wait=6;shot('cast',9)}
function land(m,sp){if(!S||S.m!==m)return;S.wait=0;shot('hit',.55);impact(Math.min(3,1+sp.m*.55),sp.c)}

/* ---------- the monster attacks: it leaps at the hero; a dodge makes it miss and stumble ---------- */
function lunge(at,hit,cine){if(!S||X.calm()){setTimeout(()=>hit?.(),420);return}
 const me=X.me().position,b=S.home,x=at.x-b.x,z=at.z-b.z,l=Math.hypot(x,z)||1,r=hit?Math.min(l*.5,1.2+.5*(S.m.s||1)):0;S.to=new T.Vector3(b.x+x/l*(l-r),0,b.z+z/l*(l-r));if(cine)shot('foe',9);small('growl');
 act(.2,k=>{S.lu=-.07*out(k);S.sq.x=-.16*out(k)},()=>act(.22,k=>{S.lu=mix(-.07,1,k*k);S.hopY=Math.sin(k*Math.PI)*1.2},()=>{S.hopY=0;S.sq.v-=4;
  if(hit){hit();small('blow');buzz(60);slow(.06,.1);star(me.clone().add(new T.Vector3(0,1.2,0)),'#ff5a6a',1.5)}else{X.shake(.2);X.shock(S.to,'#d8c8a8',.8);small('blow');act(.5,k=>{S.tz=Math.sin(k*Math.PI)*.55},()=>{S.tz=0},{cine})}
  act(hit?.12:.5,null,()=>act(.34,k=>{S.lu=1-io(k);S.hopY=Math.sin(k*Math.PI)*.8},()=>{S.lu=0;S.hopY=0;S.to=null;S.shot=null},{cine}),{cine})},{cine}),{cine})}

/* ---------- the last blow ---------- */
function final(m,c){if(!S)return 500;S.dead=1;X.die(m);if(X.calm())return 500;S.kb.v+=7;star(mid(),'#ffe9a8',2.6);bits(mid(),c,18,6);X.shock(m.g.o.position,'#ffe9a8',1.8);X.flash('#fff2c8');X.shake(.45);small('final');buzz([40,40,90]);
 shot('final',1.5);S.slow={k:S.solo()?.16:.5,t:S.solo()?1.05:.3};return S.solo()?1500:600}

/* ---------- the camera ---------- */
const V=()=>new T.Vector3();let P,L,A;
function cam(c,tgt,d,H,view){if(!S)return;if(!P){P=V();L=V();A=V()}const s=S.shot||(full()&&S.solo()&&X.on()&&c.aspect>=.8?{k:'base',t:S.t}:null);S.w=clamp(S.w+(s?d*5:-d*2.6),0,1);if(S.w<=0)return;
 S.vo=clamp((S.vo||0)+(s&&s.k!=='base'?d*4:-d*3),0,1);if(s){const tall=c.aspect<.8,f=tall?1.45:1,m=S.m,z=Math.max(1,(m.s||1)*.8),D=dir(),hp=X.me().position,mp=m.g.o.position;
  /* stay on the side where the camera already is */
  if(!S.side||!S.on){const sx=c.position.x-tgt.x,sz=c.position.z-tgt.z;S.side=sx*D.z-sz*D.x>=0?1:-1}const px=D.z*S.side,pz=-D.x*S.side,u=s.t;
  if(s.k==='dash'){P.set(hp.x-D.x*3.4*f+px*2.4,hp.y+2.1,hp.z-D.z*3.4*f+pz*2.4);L.set(mix(hp.x,mp.x,.62),mp.y+1.2*z,mix(hp.z,mp.z,.62))}
  else if(s.k==='cast'){P.set(hp.x-D.x*4.6*f+px*(3-u*.3),hp.y+2.3,hp.z-D.z*4.6*f+pz*(3-u*.3));L.set(mix(hp.x,mp.x,.6),mp.y+1.5*z,mix(hp.z,mp.z,.6))}
  /* while you think: over the hero's shoulder, the monster in front of you */
  else if(s.k==='base'){const b=3.6+z*1.1,q=Math.sin(u*.35)*.35;P.set(hp.x-D.x*b+px*(2.5+q),hp.y+2.5+z*.2,hp.z-D.z*b+pz*(2.5+q));L.set(mix(hp.x,mp.x,.5),mix(hp.y,mp.y,.5)+(view?.7:m.boss?.5:-.15)*z,mix(hp.z,mp.z,.5))}
  else if(s.k==='foe'){P.set(hp.x-D.x*5.2*f+px*3.4,hp.y+1.7,hp.z-D.z*5.2*f+pz*3.4);L.set(mix(hp.x,mp.x,.5),hp.y+1.5,mix(hp.z,mp.z,.5))}
  /* behind the whole team, low, slowly closing in */
  else if(s.k==='team'){const r=(6.4+z*2.1-Math.min(1.2,u*.7))*(tall?1.45:1);P.set(mp.x-D.x*r+px*(3.4-u*.5),mp.y+1.7+z*.45,mp.z-D.z*r+pz*(3.4-u*.5));L.set(mp.x-D.x*.6,mp.y+1.1*z,mp.z-D.z*.6)}
  else{const e=s.k==='final',r=(e?5.4:4.9)*z*(tall?1.85:1),a=(e?-.35+u*.5:.1+u*.12),ca=Math.cos(a),sa=Math.sin(a);P.set(mp.x+(px*ca-D.x*sa)*r,mp.y+(e?1:1.5)*z,mp.z+(pz*ca-D.z*sa)*r);L.set(mp.x-D.x*.7*z,mp.y+1.15*z,mp.z-D.z*.7*z)}
  if(!S.on){S.cp.copy(P);S.cl.copy(L)}else{const k=1-Math.exp(-d*(s.k==='dash'?14:s.k==='base'?4.5:11));S.cp.lerp(P,k);S.cl.lerp(L,k)}}
 S.on=S.w>0&&!!s||S.on&&S.w>.02;const e=io(S.w);c.position.lerp(S.cp,e);const gy=H(c.position.x,c.position.z)+.55;if(c.position.y<gy)c.position.y=gy;A.copy(tgt).lerp(S.cl,e);
 /* a hill between the camera and the fight would hide both: look over it */
 {const mp=S.m.g.o.position,ty=mp.y+.7;let y=c.position.y;for(let i=2;i<8;i++){const k=i/8,h=H(mix(mp.x,c.position.x,k),mix(mp.z,c.position.z,k))+.35;y=Math.max(y,ty+(h-ty)/k)}y=Math.min(y,c.position.y+7)-c.position.y;S.up=mix(S.up||0,y,1-Math.exp(-d*14));c.position.y+=Math.max(S.up,0)*e}
 if(X.shaking()>0){c.position.x+=(Math.random()-.5)*X.shaking()*.4*e;c.position.y+=(Math.random()-.5)*X.shaking()*.4*e}c.lookAt(A);
 view?.(io(S.vo||0));if(!s&&S.w<.05)S.on=0}

/* what was right stays on the screen during the action, like a subtitle */
function say(h){const p=OV?.querySelector('p');if(p)p.innerHTML=h||''}

const CSS=`#nkG .skO{position:absolute;inset:0;z-index:11;pointer-events:none;overflow:hidden}#nkG .skO .a,#nkG .skO .b{position:absolute;left:0;right:0;height:7.5%;background:#07040c;transition:transform .28s cubic-bezier(.2,.8,.2,1)}#nkG .skO .a{top:0;transform:translateY(-101%)}#nkG .skO .b{bottom:0;transform:translateY(101%)}#nkG.skA .skO .a,#nkG.skA .skO .b{transform:none}
#nkG .skO .sp{position:absolute;inset:-20%;opacity:0;transition:opacity .15s;background:repeating-conic-gradient(from 3deg,#fff0 0 5deg,#ffffff80 5.6deg 6deg,#fff0 6.8deg 11deg);-webkit-mask:radial-gradient(circle,#0000 42%,#000 75%);mask:radial-gradient(circle,#0000 42%,#000 75%)}#nkG .skO.go .sp{opacity:.55}
#nkG .skO p{position:absolute;left:50%;bottom:calc(7.5% + 14px);transform:translate(-50%,12px);margin:0;width:max-content;max-width:min(680px,calc(100% - 28px));box-sizing:border-box;padding:9px 18px;border-radius:14px;background:#160c06d9;border:1.5px solid #d8a83c;color:#fff2d6;font:600 17px/1.35 system-ui;text-align:center;opacity:0;transition:opacity .2s,transform .2s}#nkG .skO p b{color:#9affb8}#nkG .skO p:empty{display:none}#nkG.skA .skO p{opacity:1;transform:translate(-50%,0)}
#nkG .gBat,#nkG .gHandF{transition:opacity .22s,translate .3s cubic-bezier(.3,.7,.2,1)}#nkG.skA .gBat,#nkG.skA .gHandF{translate:0 70px;opacity:0!important;pointer-events:none}#nkG .gUi{transition:opacity .25s}#nkG.skA .gUi{opacity:0;pointer-events:none}#nkG .gFoe{z-index:12}#nkG.skA .gFoe .gTrick,#nkG.skA .gFoe .ftI{visibility:hidden}
@media (max-width:700px){#nkG div.gHandF{scale:.88}#nkG .skO p{font-size:15px;padding:8px 13px}}@media (max-height:480px){#nkG .skO p{font-size:14px;padding:6px 12px;bottom:calc(7.5% + 6px)}}`;
window.nkStrike={init(t,x){T=t;X=x;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);return this},start,stop,tick,then,dash,ally,team,cast,land,hurt,impact,lunge,final,cam,say,on:()=>!!S,num:()=>!!S&&S.num(),_s:()=>S};
})();
