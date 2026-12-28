/* Live play: everyone who has the app open at the same moment sees the
   other wizards walk in the same world, and can wave, cheer and send hearts.
   Uses only presence (nothing is stored), so it never changes saved progress. */
{
const A=document.getElementById('nkApp'),api=()=>window.nkApi;
if(A&&window.nkApi&&window.claude?.use){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMO=['👋','🎉','❤️','⭐','😂','👍'];
let room=null,last='',myEm=null,G=new Map(),curW=null,seen=new Map(),follow=null;
const WL=()=>window.nkWorld,LIB=()=>WL()?.lib;
const num=(v,d=0)=>{v=+v;return Number.isFinite(v)?Math.max(-200,Math.min(200,v)):d};
const str=(v,n=40)=>typeof v==='string'?v.slice(0,n):'';
/* what I tell the others */
function mine(){const a=api(),S=a.S(),W=WL()?._w?.(),eq=S.eq||{},p=a.prof?.()||{};
 const o={g:1,who:a.who(),n:str(p.n,24),i:str(p.i,8),lv:Math.floor((S.xp||0)/100)+1,eq:{skin:eq.skin||null,robe:eq.robe||null,hair:eq.hair||null,hat:eq.hat||null,pet:eq.pet||null,mount:eq.mount||null,costume:eq.costume||null},reg:null,on:!A.hidden};
 if(W){o.reg=W.reg;o.x=+W.me.position.x.toFixed(2);o.z=+W.me.position.z.toFixed(2);o.y=+W.py.toFixed(2);o.r=+W.me.rotation.y.toFixed(2);o.ride=!!(W.ride&&W.mt);o.mv=Math.hypot(W.keys.w||W.keys.s||W.keys.a||W.keys.d||W.keys.arrowup||W.keys.arrowdown||W.keys.arrowleft||W.keys.arrowright?1:0,W.joy.x,W.joy.y)>0?1:0}
 try{const ext=window.nkGame?.live?.();if(ext)Object.assign(o,ext);const lob=window.nkStart?.wire?.();if(lob)Object.assign(o,lob)}catch(_){}
 /* in Kris's Atlas no game profile is open: say who is really signed in */
 const m=window.atlasMe;if(A.hidden&&m){o.who=m.w;o.n=str(m.n,24);o.i=str(m.i,8)}
 if(myEm)o.em=myEm;return o}
let known2=!window.atlasReady;window.atlasReady?.then(()=>known2=true);
function push(){if(!room||!known2)return;const o=mine(),s=JSON.stringify(o);if(s===last)return;last=s;room.presence({atlas:o}).catch(()=>{})}
/* the others, in my world */
const others=()=>(room?.peers()||[]).filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence?.atlas?.g===1);
function ghost(T,W,peer){const a=peer.presence.atlas,L=LIB();const eq={...L.DEF,...(a.eq||{})};Object.keys(eq).forEach(k=>{if(eq[k]&&!L.item(eq[k]))eq[k]=L.DEF[k]});
 const root=new T.Group(),av=L.avatar(T,L.look(eq));root.add(av);
 const lb=L.label(T,(a.n||'Герой')+' '+(a.i||''),'Ниво '+(+a.lv||1)+' · на живо 🟢','#2f6fd6');lb.scale.multiplyScalar(.7);lb.position.y=3.7;root.add(lb);
 let mt=null;if(eq.mount&&L.MOUNT[eq.mount]){mt=L.mountMesh(T,eq.mount);W.scene.add(mt);mt.visible=false}
 let pet=null;const pi=L.item(eq.pet);if(pi){pet=L.sprite(T,pi.i,1.2);W.scene.add(pet)}
 const ring=new T.Mesh(new T.RingGeometry(.9,1.15,32),new T.MeshBasicMaterial({color:'#7fd0ff',transparent:true,opacity:.7,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;root.add(ring);
 root.position.set(num(a.x),0,num(a.z));W.scene.add(root);
 return {root,av,mt,pet,lb,key:JSON.stringify([a.eq,a.n,a.lv]),x:num(a.x),z:num(a.z),y:0,r:num(a.r),t:0,em:null,emS:null,emT:0,who:a.who}}
function drop(g,W){try{W.scene.remove(g.root);g.mt&&W.scene.remove(g.mt);g.pet&&W.scene.remove(g.pet);g.emS&&W.scene.remove(g.emS)}catch(_){}}
function sync(){const W=WL()?._w?.();if(W!==curW){if(curW)G.forEach(g=>drop(g,curW));G.clear();curW=W;follow=null}
 if(!W)return;const T=W.T,here=new Set();
 others().forEach(p=>{const a=p.presence.atlas;if(a.reg!==W.reg||p.near===false)return;here.add(p.peer);let g=G.get(p.peer);const key=JSON.stringify([a.eq,a.n,a.lv]);if(g&&g.key!==key){drop(g,W);g=null}if(!g){g=ghost(T,W,p);G.set(p.peer,g);hello(a,'тук')}
  g.tx=num(a.x);g.tz=num(a.z);g.ty=num(a.y);g.tr=num(a.r);g.ride=!!a.ride;g.mv=!!a.mv;g.n=str(a.n,24);
  if(a.em&&typeof a.em.e==='string'&&EMO.includes(a.em.e)&&a.em.t!==g.em){g.em=a.em.t;if(Date.now()-Number(a.em.t)<8000||!g.seen)showEm(W,g,a.em.e)}g.seen=1});
 G.forEach((g,k)=>{if(!here.has(k)){drop(g,W);G.delete(k)}});
 /* a friend standing still in the Academy is hidden while the real one is here */
 W.P.forEach(p=>{if(p.t==='friend'&&p.g)p.g.visible=![...G.values()].some(g=>g.who===p.who)});
 chip(W)}
function showEm(W,g,e){const L=LIB();if(g.emS)W.scene.remove(g.emS);g.emS=L.sprite(W.T,e,1.8);W.scene.add(g.emS);g.emT=2.4;try{window.nkPop?.(`${g.n||'Приятел'}: ${e}`)}catch(_){}}
function hello(a,where){const k=a.who+':'+where;if(seen.get(a.who)===where)return;seen.set(a.who,where)}
/* every frame: glide the others to where they are */
let lastT=performance.now();
function frame(now){requestAnimationFrame(frame);const W=curW;const dt=Math.min(.05,(now-lastT)/1000);lastT=now;if(!W||!G.size)return;
 G.forEach(g=>{const k=Math.min(1,dt*10);g.x+=(g.tx-g.x)*k;g.z+=(g.tz-g.z)*k;g.y+=((g.ty||0)-g.y)*k;let da=g.tr-g.av.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.av.rotation.y+=da*k;g.t+=dt;
  const ry=g.ride&&g.mt?1.2:0;g.root.position.set(g.x,0,g.z);g.av.position.y=g.y+ry;g.lb.position.y=3.7+g.y+ry;
  const u=g.av.userData,sw=g.mv&&!g.ride&&!calm()?Math.sin(g.t*11)*.7:0;if(u.legL){u.legL.rotation.x=g.ride?-.9:sw;u.legR.rotation.x=g.ride?-.9:-sw;u.armL.rotation.x=-sw*.8;u.armR.rotation.x=sw*.8}
  if(g.mt){g.mt.visible=g.ride;if(g.ride){g.mt.position.set(g.x,g.y,g.z);g.mt.rotation.y=g.av.rotation.y}}
  if(g.pet){g.pet.position.set(g.x-Math.sin(g.av.rotation.y)*1.4+.9,1.3+Math.sin(g.t*4)*.15,g.z-Math.cos(g.av.rotation.y)*1.4)}
  if(g.emS){g.emT-=dt;g.emS.position.set(g.x,5.2+g.y+ry+(2.4-g.emT)*.4,g.z);g.emS.material.opacity=Math.min(1,g.emT);if(g.emT<=0){W.scene.remove(g.emS);g.emS=null}}});
 if(follow){const g=G.get(follow);if(g&&W.tg&&W.tg.live){W.tg.x=g.x;W.tg.z=g.z;W.bc.position.x=g.x;W.bc.position.z=g.z}}}
requestAnimationFrame(frame);
/* my own emote over my head */
function myEmote(e){const W=WL()?._w?.();myEm={e,t:Date.now()};push();if(!W)return;const L=LIB(),s=L.sprite(W.T,e,1.8);W.scene.add(s);let t=2.4;const tick=()=>{if(!WL()?._w?.()||t<=0){W.scene.remove(s);return}t-=.016;s.position.set(W.me.position.x,5.2+W.me.position.y+(2.4-t)*.4,W.me.position.z);s.material.opacity=Math.min(1,t);requestAnimationFrame(tick)};tick();try{window.nkDing?.(1)}catch(_){}}
/* the live bar in the 3D world */
function chip(W){const box=W.box;let bar=box.querySelector('.wLive');
 if(!bar){bar=document.createElement('div');bar.className='wLive';bar.innerHTML=`<div class="em">${EMO.map(e=>`<button type="button" data-lem="${e}" aria-label="Изпрати ${e}">${e}</button>`).join('')}</div><div class="ppl"></div>`;box.append(bar);
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.lem){myEmote(b.dataset.lem);return}if(b.dataset.lgo){goTo(b.dataset.lgo)}})}
 const list=others(),ppl=bar.querySelector('.ppl');const html=list.length?list.map(p=>{const a=p.presence.atlas,same=W&&a.reg===W.reg,where=!a.reg?(a.on?'в менюто':'извън играта'):same?'до теб':(a.reg==='academy'?'в Академията':(WL()?.realmOf?.(a.reg)?.n||'в друго царство'));return `<div class="p"><span>🟢 <b>${esc(a.i)} ${esc(a.n)}</b> · ниво ${+a.lv||1} · ${esc(where)}</span>${a.reg?`<button type="button" data-lgo="${esc(p.peer)}">${same?'✨ Намери':'🌀 Иди при'}</button>`:''}</div>`}).join(''):'<div class="p"><span>Никой друг не е в играта сега. Когато някой влезе, ще го видиш тук.</span></div>';
 if(ppl.dataset.h!==html){ppl.dataset.h=html;ppl.innerHTML=html}}
function goTo(peer){const p=others().find(x=>x.peer===peer);if(!p)return;const a=p.presence.atlas,W=WL()?._w?.();
 if(W&&a.reg===W.reg){const g=G.get(peer);follow=peer;W.tg={live:1,x:g?g.x:num(a.x),z:g?g.z:num(a.z),n:str(a.n,24)||'Приятел'};W.bc.visible=true;W.bc.position.x=W.tg.x;W.bc.position.z=W.tg.z;const ar=W.box.querySelector('.wArr');ar.hidden=false;ar.querySelector('span').textContent='👥 '+W.tg.n;try{window.nkPop?.('✨ Следвай светлината до '+W.tg.n)}catch(_){}return}
 if(a.reg){WL().close();WL().open(a.reg==='academy'?undefined:a.reg)}}
/* outside the world: a small "who is online" line on the home screen */
function home(){if(A.hidden)return;const list=others().filter(p=>p.presence.atlas.on||p.presence.atlas.reg);let el=A.querySelector('.nkOnline');const hi=A.querySelector('.nkHi');if(!hi){el?.remove();return}
 if(!list.length){el?.remove();return}
 const html=`<span>🟢 ${list.map(p=>`${esc(p.presence.atlas.i)} ${esc(p.presence.atlas.n)}`).join(', ')} ${list.length===1?'е':'са'} в играта сега</span><button type="button" data-nkon="1">Влез в играта ›</button>`;
 if(!el){el=document.createElement('div');el.className='nkOnline';hi.insertAdjacentElement('afterend',el)}if(el.dataset.h!==html){el.dataset.h=html;el.innerHTML=html}}
A.addEventListener('click',e=>{if(!e.target.closest('[data-nkon]'))return;e.stopPropagation();const p=others().find(x=>x.presence.atlas.reg);WL()?.open(p&&p.presence.atlas.reg!=='academy'?p.presence.atlas.reg:undefined)},true);
/* the profile picker: a profile someone is using right now is gray and locked */
const busy=who=>others().find(p=>{const a=p.presence.atlas;return a.who===who&&(a.on||a.reg)});
function pick(){const P=document.getElementById('nkPick');if(!P||P.hidden)return;P.querySelectorAll('[data-nkwho]').forEach(b=>{const p=busy(b.dataset.nkwho),was=b.classList.contains('nkBusy');if(!!p===was)return;b.classList.toggle('nkBusy',!!p);b.setAttribute('aria-disabled',p?'true':'false');b.querySelector('.nkBz')?.remove();if(p)b.insertAdjacentHTML('beforeend','<span class="nkBz">🟢 Играе сега</span>')})}
document.addEventListener('click',e=>{const b=e.target.closest('#nkPick [data-nkwho]');if(!b||!busy(b.dataset.nkwho))return;e.preventDefault();e.stopImmediatePropagation();try{window.nkPop?.('🟢 Този профил играе в момента на друго устройство. Избери своя профил.')}catch(_){}},true);
/* join tracking: a toast when someone comes in */
const known=new Set();
function joins(ch){(ch.joined||[]).forEach(p=>{if(p.sameTab||p.kind!=='viewer')return;const a=p.presence?.atlas;if(a?.g===1&&!known.has(p.peer)){known.add(p.peer);try{window.nkPop?.(`🟢 ${str(a.n,24)||'Приятел'} влезе в играта!`)}catch(_){}}})}
(async()=>{try{room=await window.claude.use('room')}catch(_){room=null}if(!room)return;
 room.onPeers(ch=>{(ch.updated||[]).forEach(p=>{const a=p.presence?.atlas;if(a?.g===1&&!known.has(p.peer)&&!p.sameTab){known.add(p.peer);try{window.nkPop?.(`🟢 ${str(a.n,24)||'Приятел'} влезе в играта!`)}catch(_){}}});joins(ch);(ch.left||[]).forEach(p=>known.delete(p.peer));try{sync();home()}catch(e){console.error(e)}},()=>{room=null});
 setInterval(()=>{try{push();sync();home();pick()}catch(e){console.error(e)}},120);
 addEventListener('nk:profile',()=>{last='';push()})})();
}
}
