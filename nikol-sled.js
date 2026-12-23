/* The snowy sled race in game 2. The way to be fast is to know the answer: a question shows on the screen, three signs stand over the run,
   and going under the right one gives a big push. A wrong one sinks the sled in soft snow and shows the right answer.
   Alone against three rivals, or with up to three friends online. The hill itself is in nikol-hill.js. While it runs, the game loop hands every frame to frame(). */
(()=>{
let T=null,X=null,K=null,R=null,LB=null,css0=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lin=c=>new T.Color(c).convertSRGBToLinear(),W8=ms=>new Promise(r=>setTimeout(r,ms)),fin=v=>Number.isFinite(+v)?+v:0,f1=(v,k=100)=>Math.round(v*k)/k;
const MAXP=4,PUSH=3.6,PAY=[12,8,5,3],DAILY=5;
const PAINT=['#d8362c','#2468d8','#e8a413','#1f9a56','#8a3fd0','#e8509a'];
const RIV=[{n:'Груди',rig:'rogue_hooded',col:'#1f9a56'},{n:'Митко',rig:'v6',col:'#e8a413'},{n:'Ива',rig:'v3',col:'#8a3fd0'}];
/* harder rivals know more and everyone slides faster, so there is less time to read; the questions stay the same */
const LV=[{n:'Спокойно',v:22,know:.4},{n:'Нормално',v:26,know:.6},{n:'Бързо',v:30,know:.78}];
const time=ms=>{ms=Math.max(0,Math.round(ms));const m=Math.floor(ms/60000),s=(ms%60000)/1000;return m+':'+(s<10?'0':'')+s.toFixed(2)},nm=n=>String(n||'Приятел').slice(0,16),touch=()=>matchMedia('(pointer:coarse)').matches;
const G2=()=>{const g=X.g2();return g.sled=Object.assign({w:0,n:0,best:{},lv:0,col:0,sub:''},g.sled)},send=d=>X.emit(d);
const css=`#nkG.sledding .gToastW,#nkG.sledding>.gToast{display:none!important}
#nkG .slH .tim{top:max(12px,env(safe-area-inset-top))!important}#nkG .slH .mid{top:56%}
#nkG .slQ{position:absolute;left:50%;top:calc(max(12px,env(safe-area-inset-top)) + 62px);transform:translateX(-50%);width:min(760px,94vw);background:#0e1a33e0;border:2px solid #a9d4ff;border-radius:18px;padding:10px 12px 12px;text-align:center;transition:opacity .25s;text-shadow:none}#nkG .slQ.off{opacity:0;pointer-events:none}#nkG .slQ.ok{border-color:#35d86a}#nkG .slQ.no{border-color:#ffb03a}
#nkG .slQ p{margin:0 0 9px;font-size:22px;line-height:1.22;font-weight:700}#nkG .slQ small{display:block;font:600 15px/1.35 system-ui,sans-serif;margin-top:4px;opacity:.95}
#nkG .slQ .o{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#nkG .slQ button{background:var(--p);border:3px solid #ffffff40;border-radius:12px;min-height:50px;padding:5px 6px;font-weight:700;font-size:18px;line-height:1.12;cursor:pointer;touch-action:manipulation;overflow-wrap:anywhere}#nkG .slQ button.on{border-color:#fff;box-shadow:0 0 0 3px #ffffff70}
#nkG .slH .t{width:92px;height:92px;font-size:32px}#nkG .slH .tr{left:auto;right:max(14px,env(safe-area-inset-right))}
@media (max-width:560px){#nkG .slC .c{width:36px;height:36px;min-height:36px}#nkG .slC>span{min-width:62px}#nkG .slQ p{font-size:18px}#nkG .slQ button{font-size:15px}}
@media (max-height:500px){#nkG .slQ{top:max(8px,env(safe-area-inset-top));width:min(560px,62vw);padding:7px 9px 9px}#nkG .slQ p{font-size:17px;margin-bottom:6px}#nkG .slQ button{font-size:15px;min-height:42px}#nkG .slQ small{font-size:13px}#nkG .slH .tim{left:max(18px,env(safe-area-inset-left));top:calc(max(12px,env(safe-area-inset-top)) + 62px)!important;transform:none;text-align:left;font-size:19px}}
#nkG .slM{display:grid;gap:8px;margin:10px 0}#nkG .slM>div{background:#fff1cf;border-left:5px solid #e39a12;border-radius:10px;padding:9px 12px;font-size:16px;line-height:1.35}#nkG .slM .gB{min-height:40px;margin-top:7px;font-size:15px}`;

/* ---------- the questions ---------- */
/* only questions short enough to read on the way; ideas that were hard before come first, then the rest of what she has learned */
function questions(first=[]){const g=G2(),short=q=>X.plain(q.q).length<=95&&q.a.length>2&&q.a.every(a=>X.plain(a).length<=34),pick=s=>{const l=X.pool(s,60).filter(short);return X.mix(l).filter(short)};let L=pick(g.sub);if(g.sub&&L.length<K.GATES.length)L=L.concat(pick(''));
 const seen=new Set(),out=[];for(const q of [...first,...L]){const k=q.k+X.plain(q.q);if(seen.has(k))continue;seen.add(k);const o=X.shuffle([{t:X.plain(q.a[q.c]),h:X.fr(q.a[q.c]),ok:1},...X.shuffle(q.a.map((a,i)=>i).filter(i=>i!==q.c)).slice(0,2).map(i=>({t:X.plain(q.a[i]),h:X.fr(q.a[i])}))]);out.push({q,o,c:o.findIndex(x=>x.ok)});if(out.length===K.GATES.length)break}return out}

/* an explanation that only repeats the answer is left out */
const more=q=>q.e&&X.plain(q.e).replace(/[.!]$/,'').toLowerCase()!==X.plain(q.a[q.c]).toLowerCase();

/* what stands in the village: a gate in the snow and two sleds */
function paddock(){const g=new T.Group(),M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.9,userData:{lin:1,nogr:1}},o)),add=(ge,m,x,y,z)=>{const q=new T.Mesh(ge,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;g.add(q);return q},w=M('#eaf1fb');add(new T.CylinderGeometry(6.6,7.4,.5,40),w,0,-.1,0);
 for(const [x,z,s] of[[-5.6,-1.4,1.5],[5.7,-1.2,1.7],[-4.6,-2.6,1.1],[4.4,-2.9,1.2]])add(new T.SphereGeometry(s,20,12),w,x,.1,z).scale.y=.65;
 const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.fillStyle='#2468a8';x.fillRect(0,0,512,96);x.fillStyle='#fff';x.font='800 50px Philosopher,Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('❄️ ШЕЙНИ ❄️',256,50);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;
 for(const s of[-1,1])add(new T.CylinderGeometry(.24,.3,5.8,12),M('#6b4327'),s*4.9,2.8,-1);add(new T.BoxGeometry(10.6,1.8,.35),M('#ffffff',{map:t}),0,5.2,-1);
 const a=K.sled(PAINT[0]),b=K.sled(PAINT[1]);a.position.set(2.6,.16,.2);a.rotation.y=-.5;b.position.set(3.5,1.5,-1.5);b.rotation.set(-1.25,.2,0);g.add(a,b);return g}

/* ---------- the menu ---------- */
function menu(){const G=X.G();if(!G||R||G.busy)return;const g=G2(),ov=document.createElement('div');ov.className='gOv';G.root.append(ov);X.snd('open');const fr=X.others().length,subs=X.subs();if(g.sub&&!subs.some(s=>s.k===g.sub))g.sub='';
 const shut=()=>{ov.remove();if(G.busy===bz)G.busy=null},go=()=>{X.save();shut();start({lv:g.lv,pl:[{k:'me',n:X.name()||'Ти',col:PAINT[g.col]}]})},bz=G.busy={key:k=>{if(k==='enter')go()},esc:shut};
 const draw=()=>{ov.innerHTML=`<div class="gCard rcM" style="--c:#2468a8"><div class="kk"><span>🛷 Снежно спускане</span><button class="gB s" type="button" data-x="1" aria-label="Затвори">✕</button></div><p style="font-size:17px;line-height:1.4;margin:10px 0">Мини под табелата с <b>верния отговор</b> и шейната полита напред!</p>
  ${subs.length>1?`<div class="rcO"><span>Въпроси</span>${[{k:'',n:'Всички'},...subs].map(s=>`<button type="button" data-s="${s.k}" class="${g.sub===s.k?'on':''}">${s.i||''} ${X.esc(s.n)}</button>`).join('')}</div>`:''}
  <div class="rcO"><span>Скорост</span>${LV.map((l,i)=>`<button type="button" data-l="${i}" class="${g.lv===i?'on':''}">${l.n}</button>`).join('')}</div>
  <div class="rcO slC"><span>Шейна</span>${PAINT.map((p,i)=>`<button type="button" class="c ${g.col===i?'on':''}" data-c="${i}" style="--p:${p}" aria-label="Цвят ${i+1}"></button>`).join('')}</div>
  <div class="rcG"><button type="button" class="gB" data-go="1">🛷 Старт</button><button type="button" class="gB s" data-on="1">👥 С приятели${fr?` (${fr} онлайн)`:''}</button></div>
  <p class="rcK">${touch()?'Стрелките завиват. Може и само да докоснеш отговора.':'<b>←</b> и <b>→</b> завиват. Може и с <b>1</b>, <b>2</b>, <b>3</b> или с мишката върху отговора.'}${g.best[g.lv]?`<br>🏆 Най-добро време: ${time(g.best[g.lv])}`:''}</p></div>`};draw();
 ov.onclick=e=>{e.stopPropagation();if(e.target===ov)return shut();const d=e.target.closest('button')?.dataset;if(!d)return;if(d.x)shut();else if(d.go)go();else if(d.on){X.save();shut();host()}else{if('s'in d)g.sub=d.s;if(d.l)g.lv=+d.l;if(d.c)g.col=+d.c;draw()}}}

/* ---------- with friends: the one who invites collects the players and gives the start; everyone gets questions from their own lessons ---------- */
const meP=()=>({n:nm(X.name()),col:PAINT[G2().col]}),okCol=c=>PAINT.includes(c)?c:PAINT[0],cleanPl=l=>(Array.isArray(l)?l:[]).slice(0,MAXP).map(p=>({k:String(p?.k),n:nm(p?.n),col:okCol(p?.col)}));
function host(){if(!X.myKey()){X.toast('Няма връзка с другите играчи. Опитай след малко.');return}LB={id:Math.random().toString(36).slice(2,10),host:1,hk:X.myKey(),lv:G2().lv,pl:[{k:X.myKey(),...meP()}]};lobby();shout()}
const shout=()=>LB?.host&&send({t:'ask',id:LB.id,n:nm(X.name())}),share=()=>LB?.host&&send({t:'lob',id:LB.id,lv:LB.lv,pl:LB.pl});
function lobby(){const G=X.G(),me=LB;G.root.querySelectorAll('.gOv,.gInv').forEach(o=>o.remove());const ov=document.createElement('div');ov.className='gOv';G.root.append(ov);
 me.shut=()=>{clearInterval(me.tm);ov.remove();if(G.busy===bz)G.busy=null;if(LB===me)LB=null};const quit=()=>{send(me.host?{t:'end',id:me.id}:{t:'out',id:me.id,to:me.hk});me.shut()},bz=G.busy={key:()=>{},esc:quit};
 me.draw=()=>{const one=me.pl.length<2;ov.innerHTML=`<div class="gCard" style="--c:#2468a8"><div class="kk"><span>👥 Спускане с приятели</span><button class="gB s" type="button" data-x="1" aria-label="Затвори">✕</button></div><h2>🛷 ${LV[me.lv].n}</h2><table class="rcR">${me.pl.map((p,i)=>`<tr class="${p.k===X.myKey()?'me':''}"><td>${i?'🛷':'👑'} ${X.esc(nm(p.n))}</td><td><span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:${p.col}"></span></td></tr>`).join('')}</table><p style="font-size:15px">${me.host?(one?'Поканата е изпратена до всички онлайн. Чакаме някой да приеме…':'Може да тръгвате! Всеки получава въпроси от своите уроци.'):'Чакаме домакина да даде старт…'}</p>${me.host?`<div class="rcG"><button type="button" class="gB" data-go="1" ${one?'disabled style="opacity:.5"':''}>🛷 Старт</button><button type="button" class="gB s" data-in="1">📨 Покани пак</button></div>`:''}</div>`};me.draw();
 ov.onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;if(b.dataset.x)quit();else if(b.dataset.in){shout();X.toast('📨 Поканата е изпратена пак.')}else if(b.dataset.go&&me.pl.length>1){send({t:'go',id:me.id,lv:me.lv,pl:me.pl});launch(me)}};
 me.seen=Date.now();me.tm=setInterval(()=>{if(me.host){const on=new Set(X.others().map(p=>p.peer)),n=me.pl.length;me.pl=me.pl.filter((p,i)=>!i||on.has(p.k));if(me.pl.length!==n)me.draw();share()}else if(Date.now()-me.seen>12000){me.shut();X.toast('Домакинът излезе от спускането.')}},2000)}
function launch(o){LB?.shut();start({id:o.id,lv:o.lv,pl:o.pl,net:1,hk:o.pl[0].k})}
function got(e){const d=e?.data,me=X.myKey(),G=X.G();if(!d||e.sameTab||!me||!G?.root)return;const lv=clamp(d.lv|0,0,2);
 if(d.t==='ask'){if(R||LB||G.battleCam||X.racing())return;G.root.querySelector('.gInv')?.remove();const el=document.createElement('div');el.className='gInv';el.innerHTML=`<b>🛷 ${X.esc(nm(d.n))} те кани на спускане с шейни!</b><div><button type="button" class="gB" data-iv="go">🛷 Идвам</button><button type="button" class="gB s" data-iv="no">Не сега</button></div>`;G.root.append(el);X.snd('open');setTimeout(()=>el.remove(),25000);
  el.onclick=ev=>{ev.stopPropagation();const b=ev.target.closest('[data-iv]');if(!b)return;el.remove();if(b.dataset.iv!=='go'||R||LB||G.battleCam||X.racing())return;try{G.busy?.esc?.()}catch(x){}if(G.busy){X.toast('Първо довърши това, което правиш.');return}LB={id:String(d.id),hk:e.peer,lv:0,pl:[{k:e.peer,n:nm(d.n),col:PAINT[0]}]};lobby();send({t:'in',id:d.id,to:e.peer,p:meP()})};return}
 if(LB&&d.id===LB.id){if(LB.host){if(d.to!==me)return;if(d.t==='in'){if(!LB.pl.some(p=>p.k===e.peer)){if(LB.pl.length>=MAXP){send({t:'full',id:LB.id,to:e.peer});return}LB.pl.push(cleanPl([{...d.p,k:e.peer}])[0]);X.snd('coin')}LB.draw();share()}else if(d.t==='out'){LB.pl=LB.pl.filter(p=>p.k!==e.peer);LB.draw();share()}return}
  if(e.peer!==LB.hk)return;LB.seen=Date.now();if(d.t==='lob'){LB.lv=lv;LB.pl=cleanPl(d.pl);if(LB.pl.length)LB.draw()}else if(d.t==='end'||d.t==='full'&&d.to===me){LB.shut();X.toast(d.t==='full'?'Местата вече са заети. Следващия път!':'Домакинът отмени спускането.')}
  else if(d.t==='go'){const pl=cleanPl(d.pl);if(pl.some(p=>p.k===me))launch({id:LB.id,lv,pl});else LB.shut()}return}
 if(!R?.net||d.id!==R.id)return;const c=R.sl.find(q=>q.k===e.peer);if(!c)return;c.seen=performance.now();
 if(d.t==='rdy')c.ready=1;else if(d.t==='grid'&&e.peer===R.hk){if(R.st==='load')count()}
 else if(d.t==='p'){net(c,d.p);if(e.peer===R.hk&&!R.lead&&Array.isArray(d.b))R.sl.filter(q=>q.bot).forEach((q,i)=>d.b[i]&&net(q,d.b[i]))}
 else if(d.t==='bye')c.left=1}
/* what travels: place, side, speed, side speed, push on, finish time, right answers */
const pack=c=>[f1(c.z),f1(c.lat),f1(c.v,10),f1(c.vl,10),c.push>0?1:0,Math.round(c.done||0),c.ok];
function net(c,p){if(!Array.isArray(p))return;c.nz=clamp(fin(p[0]),-20,K.FIN+240);c.nl=clamp(fin(p[1]),-16,16);c.nv=clamp(fin(p[2]),0,70);c.nvl=clamp(fin(p[3]),-20,20);c.push=p[4]?.4:0;if(p[5]>0&&!c.done)c.done=fin(p[5]);c.ok=clamp(p[6]|0,0,K.GATES.length);/* the gates behind it are done, for when the host leaves and this player drives the rivals on */c.gi=K.GATES.filter(z=>c.nz>=z).length;c.nt=performance.now();if(!c.got){c.got=1;c.z=c.nz;c.lat=c.nl}}

/* ---------- building a run ---------- */
async function start(o){const G=X.G();if(!G||R)return;const me=o.net?X.myKey():'me',r=R={...o,G,st:'load',sl:[],t:0,vis:0,shake:0,fov:62,inp:{l:0,r:0},gi:0,ok:0,miss:[],tch:touch()};G.move=null;G.busy={key:()=>{},esc:pause};Object.keys(G.keys).forEach(k=>G.keys[k]=0);
 G.root.querySelector('.gToastW')?.replaceChildren();G.root.classList.add('racing','sledding');hudMake(r);say('<div class="m">🛷 Качваме се на хълма…</div>');await W8(60);if(R!==r)return;
 try{r.qs=questions(o.first);if(!r.qs.length)throw new Error('no questions');r.w=K.make(r.qs,Math.max(G.q||0,r.tch?1:0))}catch(e){console.error(e);end();X.toast('Хълмът не се зареди. Опитай пак.');return}
 r.cam=new T.PerspectiveCamera(62,1,.3,3200);r.snow0=window.nkLook.U.snow.value;const list=o.pl.map(p=>({...p,me:p.k===me}));for(let i=0;list.length<MAXP;i++)list.push({...RIV[i],k:'bot'+i,bot:i+1});if(!list.some(p=>p.me)){end();return}
 r.sl=list.map((p,i)=>({...p,o:K.sled(p.col),z:0,lat:[-2.4,2.4,-7.2,7.2][i],v:0,vl:0,push:0,sink:0,ok:0,st:0,air:0,vy:0,y:0,gi:0,ph:i*1.9,seen:performance.now()}));
 for(const c of r.sl){c.y=c.gy=K.H(c.z,c.lat);r.w.S.add(c.o);if(!c.me&&!c.bot){const l=X.label('🛷 '+nm(c.n),null,'#ffe27a');l.position.set(0,3.5,0);l.scale.multiplyScalar(.7);c.o.add(l)}if(c.bot)c.ans=r.w.gates.map(()=>Math.random()<LV[r.lv].know)}
 r.me=r.sl.find(c=>c.me);r.bots=r.sl.filter(c=>c.bot);r.lead=!o.net||r.hk===me;fxMake(r);sound(r);bind(r);
 await Promise.race([Promise.all(r.sl.map(c=>seat(r,c))),W8(9000)]);if(R!==r)return;try{G.R.compile(r.w.S,r.cam)}catch(e){}
 if(!o.net){count();return}send({t:'rdy',id:r.id});say('<div class="m">⏳ Чакаме другите…</div>');const t0=Date.now(),w=setInterval(()=>{if(R!==r||r.st!=='load')return clearInterval(w);if(!r.lead){if(Date.now()-t0>17000)count();else send({t:'rdy',id:r.id});return}if(r.sl.every(c=>c.me||c.bot||c.ready||c.left)||Date.now()-t0>14000){clearInterval(w);send({t:'grid',id:r.id});count()}},r.lead?150:1500)}
async function seat(r,c){try{const g=c.bot?await X.rig(c.rig):await X.hero(c.me?null:c.k);if(R!==r)return;g.o.position.set(0,.5,-.35);c.o.add(g.o);c.g=g;X.play(g,g.acts?.sit?'sit':'idle',{fade:0});g.mx?.update?.(.05)}catch(e){console.error('sled rider',e)}}
function count(){if(!R||R.st!=='load')return;say('');R.st='count';R.t0=performance.now()+3600;R.t=-3.6;R.lit=-1}

/* ---------- snow dust and the marks of the runners ---------- */
function fxMake(r){const lo=(r.G.q||0)>1;r.dust=window.nkRace.pool(lo?120:260);r.star=window.nkRace.pool(90,1);r.w.S.add(r.dust.o,r.star.o);r.dc=lin('#f6f8ff');r.sc=lin('#ffd65a').multiplyScalar(2);const n=r.mkN=600,g=new T.BufferGeometry();r.mkP=new Float32Array(n*18);g.setAttribute('position',new T.BufferAttribute(r.mkP,3));const m=r.mk=new T.Mesh(g,new T.MeshBasicMaterial({color:lin('#7f97bd'),transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));m.frustumCulled=false;r.w.S.add(m);r.mkI=0}
function marks(r,c){for(const s of[-1,1]){const k='mk'+s;if(c.air){c[k]=null;continue}const l=c.lat+s*.5,x=K.X(c.z,l),y=K.H(c.z,l)+.1,L=c[k];if(L&&c.z-L[2]<1.1)continue;if(L&&c.z-L[2]<9){const w=.07;r.mkP.set([L[0]-w,L[1],L[2],L[0]+w,L[1],L[2],x-w,y,c.z,x-w,y,c.z,L[0]+w,L[1],L[2],x+w,y,c.z],r.mkI++%r.mkN*18);r.mk.geometry.attributes.position.needsUpdate=true}c[k]=[x,y,c.z]}}
function puff(r,c,n,big=1){for(let i=0;i<n;i++){const s=Math.random()>.5?.6:-.6;r.dust.add(K.X(c.z-1,c.lat+s),c.y+.2,c.z-1,(Math.random()-.5)*4-c.vl*.3,1.4+Math.random()*2.4*big,c.v*.35+(Math.random()-.5)*3,.5+Math.random()*.5,.5*big,2.6*big,r.dc,.55,4)}}
function burst(r,c){for(let i=0;i<26;i++)r.star.add(c.o.position.x+(Math.random()-.5)*3,c.y+1.5,c.z,(Math.random()-.5)*13,3+Math.random()*8,c.v+(Math.random()-.5)*10,.5+Math.random()*.5,.5,.1,r.sc,1,14)}

/* ---------- sound: runners on snow and wind ---------- */
function sound(r){let A=null;try{A=X.audio()}catch(e){}if(!A)return;const g=(v,to)=>{const n=A.createGain();n.gain.value=v;n.connect(to);return n},out=g(.9,A.destination),n=A.sampleRate,b=A.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const nz=(f,q)=>{const s=A.createBufferSource(),k=A.createBiquadFilter(),v=g(0,out);s.buffer=b;s.loop=true;k.type='bandpass';k.frequency.value=f;k.Q.value=q;s.connect(k);k.connect(v);s.start();return {s,k,v}};r.au={A,out,run:nz(1700,.8),wind:nz(520,.6)}}
function hear(r){const a=r.au,c=r.me;if(!a||a.A.state!=='running')return;const t=a.A.currentTime,on=r.st==='load'||r.pause?0:1,k=clamp(c.v/40,0,1.2);a.run.v.gain.setTargetAtTime(on*(c.air?0:k*.035+Math.abs(c.vl)*.003),t,.06);a.run.k.frequency.setTargetAtTime(1100+c.v*28,t,.1);a.wind.v.gain.setTargetAtTime(on*k*k*.06,t,.1)}
function blip(f,d=.16,to){const a=R?.au;if(!a||a.A.state!=='running')return;const t=a.A.currentTime,o=a.A.createOscillator(),g=a.A.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.out);o.start(t);o.stop(t+d+.02)}

/* ---------- keys and touch ---------- */
const KEY={arrowleft:'l',a:'l',arrowright:'r',d:'r'},CODE={KeyA:'a',KeyD:'d'};
function bind(r){const dn=(k,v)=>{if(v)r.me.aim=null;r.inp[k]=v},key=v=>e=>{if(R!==r||e.target.closest?.('input,textarea'))return;const k=CODE[e.code]||e.key.toLowerCase();if(KEY[k]){e.preventDefault();dn(KEY[k],v)}else if(v&&/^[123]$/.test(k)&&!r.res)go(r,+k-1)},kd=key(1),ku=key(0),bl=()=>{r.inp.l=r.inp.r=0;if(!r.net&&r.st==='run'&&!r.pause&&document.hidden)pause()};addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('blur',bl);document.addEventListener('visibilitychange',bl);r.un=()=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('blur',bl);document.removeEventListener('visibilitychange',bl)};
 r.h.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('[data-h]'))pause()});r.h.addEventListener('contextmenu',e=>e.preventDefault());r.h.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-o]');if(b){e.preventDefault();go(r,+b.dataset.o)}});
 r.h.querySelectorAll('[data-t]').forEach(b=>{const k=b.dataset.t,set=v=>{b.classList.toggle('on',!!v);dn(k,v)};b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}set(1)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>set(0))})}
/* choosing an answer with a tap or a number steers the sled to its lane */
function go(r,i){if(r.st!=='run'||!r.shown||r.pause)return;r.me.aim=(i-1)*K.LANE;r.pick=i}
function pause(){const r=R;if(!r||r.st==='load'||r.res||r.ov)return;r.pause=r.net?0:1;const ov=r.ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard" style="--c:#2468a8;max-width:380px"><h2 style="margin-top:0">${r.net?'Да излезеш ли?':'⏸️ Пауза'}</h2><div class="rcG"><button type="button" class="gB" data-a="go">▶ Продължи</button><button type="button" class="gB s" data-a="x">🚪 Излез</button></div></div>`;r.G.root.append(ov);const f=()=>{ov.remove();r.ov=null;r.pause=0;r.G.busy={key:()=>{},esc:pause}};r.G.busy={key:k=>{if(k==='enter')f()},esc:f};ov.onclick=e=>{e.stopPropagation();const a=e.target.closest('[data-a]')?.dataset.a;if(a==='go')f();else if(a==='x')end()}}

/* ---------- sliding ---------- */
/* st = steering from -1 (left) to 1 (right), k = how fast this one slides compared to the others */
function slide(r,c,st,dt,k=1){const z=c.z,past=z-K.FIN,off=Math.abs(c.lat)>K.W+.4&&!c.air;c.st+=(st-c.st)*Math.min(1,dt*9);c.push=Math.max(0,c.push-dt);c.sink=Math.max(0,c.sink-dt);
 let to=LV[r.lv].v*(.7+K.slope(z)*1.75)*k;if(past>0)to=22*clamp(1-past/170,0,1);else{if(c.push>0)to+=14;if(K.iced(z,c.lat)&&!c.air)to*=1.13;if(off)to*=.6;if(c.sink>0)to*=.5}
 c.v+=(to-c.v)*Math.min(1,dt*(c.push>0||past>0||c.sink>0?2.2:.75));const b=K.bend(z);if(!c.air){c.vl+=(c.st*11.5*clamp(c.v/14,0,1)-c.vl)*Math.min(1,dt*3)+b*c.v*c.v*.6*dt}
 c.z+=c.v*dt/Math.hypot(1,Math.tan(K.head(z)));c.lat+=c.vl*dt;const lim=K.W+3.4;if(Math.abs(c.lat)>lim){c.lat=Math.sign(c.lat)*lim;if(c.vl*c.lat>0){if(c.me&&Math.abs(c.vl)>4){r.shake=.35;puff(r,c,8,1.3)}c.vl*=-.35}}lift(r,c,dt)}
function lift(r,c,dt){const g=K.H(c.z,c.lat);if(c.air){c.vy-=16*dt;c.y+=c.vy*dt;c.airT+=dt;if(c.y<=g){c.y=g;c.air=0;if(c.airT>.3){puff(r,c,14,1.4);if(c.me){r.shake=Math.max(r.shake,.4);blip(95,.18,48)}}}}else if(g<c.y-.5){c.air=1;c.airT=0;c.vy=clamp(c.vy,-6,4)}else{c.vy=c.vy*.6+clamp((g-c.gy)/Math.max(dt,.001),-14,8)*.4;c.y=g}c.gy=g}
const steer=(c,to)=>clamp((to-c.lat)*.36-c.vl*.1,-1,1);
function mine(r,c,dt){const run=r.st==='run',man=(r.inp.r?1:0)-(r.inp.l?1:0);if(!run&&r.st!=='done')return;slide(r,c,run?(man||(c.aim==null?0:steer(c,c.aim))):steer(c,0),dt)}
function bot(r,c,dt){if(r.st!=='run'&&r.st!=='done')return;const g=r.w.gates[c.gi],lead=Math.max(...r.sl.filter(o=>!o.bot&&!o.gone).map(o=>o.z));let to=Math.sin(c.ph+r.t*.35)*6;
 if(g){if(c.lane===undefined)c.lane=Math.random()*3|0;/* next to you they leave your lane free */{const m=r.me;if(g.z-c.z<95&&Math.abs(m.z-c.z)<14&&clamp(Math.round(m.lat/K.LANE),-1,1)+1===c.lane)c.lane=(c.lane+1)%3}if(g.z-c.z<95)to=(c.lane-1)*K.LANE+Math.sin(c.ph)*1.5;if(c.z>=g.z){if(c.ans[c.gi]){c.push=PUSH;c.ok++}else c.sink=1.1;c.gi++;c.lane=undefined}}
 /* they wait a little for you and hurry a little when you are far ahead */
 slide(r,c,steer(c,to),dt,[1,.985,.97][c.bot-1]*(1+clamp((lead-c.z)/900,-.07,.06)))}
function far(r,c,dt){if(!c.got)return;const age=clamp((performance.now()-c.nt)/1000+.05,0,.5),z=c.nz+c.nv*age,l=c.nl+c.nvl*age*.6,k=Math.min(1,dt*8);c.v=c.nv;c.st+=(clamp((l-c.lat)*.5,-1,1)-c.st)*Math.min(1,dt*6);if(Math.abs(z-c.z)>30)c.z=z;else c.z+=c.v*dt+(z-c.z-c.v*dt)*k;c.lat+=(l-c.lat)*k;c.vl=c.nvl;lift(r,c,dt)}
const own=(r,c)=>c.me||c.bot&&(r.lead||r.hostGone);
/* sleds nudge each other to the side, never backwards; in front of a question gate they don't touch, so nobody is shoved into a wrong answer */
function bump(r){const L=r.sl.filter(c=>!c.gone);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],d=b.lat-a.lat,p=1.5-Math.abs(d);if(p<=0||Math.abs(a.z-b.z)>2.9||Math.abs(a.y-b.y)>1.4||a.z<6||K.GATES.some(g=>a.z>g-85&&a.z<g+4))continue;const s=Math.sign(d)||1,oa=own(r,a),ob=own(r,b),k=(oa&&ob?.5:1)*.12,hit=(a.vl-b.vl)*s;if(oa)a.lat-=s*p*k;if(ob)b.lat+=s*p*k;if(hit>0){const m=(a.vl+b.vl)/2;if(oa)a.vl=m-s;if(ob)b.vl=m+s;if(hit>2&&(a.me||b.me)&&r.t-(r.hitT||-1)>.5){r.hitT=r.t;r.shake=Math.max(r.shake,.2);blip(150,.14,60)}}}}
function tell(r){const n=performance.now();if(!r.net||n-(r.sent||0)<125)return;r.sent=n;const d={t:'p',id:r.id,p:pack(r.me)};if(r.lead)d.b=r.bots.map(pack);send(d)}

/* ---------- the questions on the way ---------- */
function ask(r){const c=r.me,i=r.gi,k=r.qs[i];if(k&&!r.shown&&r.t>(r.fbT||0)){r.shown=1;r.pick=null;c.aim=null;r.q.className='slQ';r.q.innerHTML=`<p>${X.fr(k.q.q)}</p><div class="o">${k.o.map((o,j)=>`<button type="button" data-o="${j}" style="--p:${K.COL[j]}">${o.h}</button>`).join('')}</div>`;X.say(k.q.q)}
 if(r.shown){const lane=clamp(Math.round(c.lat/K.LANE),-1,1)+1;if(lane!==r.ln){r.ln=lane}r.q.querySelectorAll('[data-o]').forEach((b,j)=>b.classList.toggle('on',j===(r.pick??lane)))}
 if(k&&c.z>=K.GATES[i]){const lane=clamp(Math.round(c.lat/K.LANE),-1,1)+1,ok=lane===k.c;r.gi++;r.shown=0;r.pick=null;c.aim=null;r.w.gates[i].show(k.c,lane);try{X.mark(k.q,ok)}catch(e){}X.hush();X.snd(ok?'coin':'no');
  if(ok){r.ok++;c.ok++;c.push=PUSH;r.shake=.3;burst(r,c);blip(330,.4,990);r.fbT=r.t+1.7;r.q.className='slQ ok';r.q.innerHTML='<p style="margin:0">✅ Вярно! Полетя напред!</p>'}
  else{r.miss.push(k.q);c.sink=1.1;r.shake=.25;puff(r,c,20,1.7);r.fbT=r.t+4;r.q.className='slQ no';r.q.innerHTML=`<p style="margin:0">Верният отговор е: ${X.fr(k.q.a[k.q.c])}</p>${more(k.q)?`<small>${X.fr(k.q.e)}</small>`:''}`}}
 if(!r.shown&&r.t>(r.fbT||0)&&!r.qs[r.gi])r.q.classList.add('off')}

/* ---------- one frame ---------- */
function frame(rdt){const r=R;if(!r)return;const G=r.G;if(!r.w||!r.me||!r.dust){G.R.clear();return}const dt=Math.min(.1,rdt);r.vis+=dt;
 if(!r.pause){const now=performance.now();if(r.net&&r.t0)r.t=(now-r.t0)/1000;else if(r.st!=='load')r.t+=dt;if(r.st==='count')lights(r);const n=Math.max(1,Math.ceil(dt/.0168)),h=dt/n;
  if(r.net&&r.st!=='load'){const hc=r.sl.find(c=>c.k===r.hk);if(!r.lead&&r.t>1&&hc&&(hc.left||now-hc.seen>6000))r.hostGone=1;for(const c of r.sl)if(!c.me&&!c.bot&&!c.gone&&!c.done&&(c.left||r.t>2&&now-c.seen>9000)){c.gone=1;c.o.visible=false;say(`<div class="s">👋 ${X.esc(nm(c.n))} излезе от спускането.</div>`,2500)}}
  for(let i=0;i<n;i++){for(const c of r.sl)if(!c.gone){if(c.me)mine(r,c,h);else if(own(r,c))bot(r,c,h);else far(r,c,h)}bump(r)}
  if(r.st==='run'||r.st==='done')judge(r);if(r.st!=='load')tell(r)}
 look(r,r.pause?0:dt);camera(r,dt);r.w.tick(r.pause?0:dt,r.vis,r.cam.position,r.me.o.position);hear(r);hud(r,dt);
 const U=window.nkLook.U;U.t.value=r.vis;if(U.cam.value)U.cam.value.copy(r.cam.position);U.cut.value=0;U.snow.value=1;X.draw(r.w.S,r.cam,r.w.sd,.92,1.08)}
function lights(r){const n=r.t<-3?0:r.t<-2?3:r.t<-1?2:r.t<0?1:-2;if(n===r.lit)return;r.lit=n;if(n===-2){r.st='run';say('<div class="big">ХОП!</div>',800);blip(1046,.5);for(const c of r.sl){c.v=9;puff(r,c,8)}}else if(n){say(`<div class="big">${n}</div>`);blip(523,.2)}}
function judge(r){const c=r.me,ms=r.t*1000;if(r.st==='run')ask(r);for(const q of r.sl)if(!q.done&&!q.gone&&q.z>=K.FIN&&own(r,q))q.done=ms;
 r.rank=[...r.sl].sort((a,b)=>(a.gone?1:0)-(b.gone?1:0)||(a.done||1e12)-(b.done||1e12)||b.z-a.z);
 if(c.done&&r.st==='run'){r.st='done';r.q.classList.add('off');const p=r.rank.indexOf(c)+1;say(`<div class="big">${['🏆','🥈','🥉'][p-1]||'🏁'}</div><div class="m">${p===1?'Победа!':p+'-о място'}</div>`);X.snd(p<4?'win':'open');if(c.g)X.play(c.g,'cheer',{once:true});prize(r,p);setTimeout(()=>{if(R===r)results(r)},2600)}}
/* the pay: most of it comes from right answers; five paid runs a day */
function prize(r,p){const g=G2(),t=X.today();if(g.d!==t){g.d=t;g.k=0}g.k=(g.k||0)+1;g.n++;if(p===1)g.w++;r.rec=!g.best[r.lv]||r.me.done<g.best[r.lv];if(r.rec)g.best[r.lv]=Math.round(r.me.done);r.coins=g.k<=DAILY?PAY[p-1]+r.ok*3:0;X.save();if(r.coins)X.gain(r.ok*3,r.coins,r.G.me.o.position)}
function look(r,dt){for(const c of r.sl){if(c.gone)continue;const o=c.o,h=K.head(c.z);o.position.set(K.X(c.z,c.lat),c.y,c.z);if(dt){const a=1.2,p=c.air?clamp(-c.vy*.05,-.25,.35):-Math.atan2(K.H(c.z+a,c.lat)-K.H(c.z-a,c.lat),a*2),l=c.air?0:Math.atan2(K.H(c.z,c.lat+.5)-K.H(c.z,c.lat-.5),1);c.pi=(c.pi||0)+(p-(c.pi||0))*Math.min(1,dt*(c.air?4:12));c.ro=(c.ro||0)+(l-c.st*.16-(c.ro||0))*Math.min(1,dt*8);c.g?.mx?.update?.(dt);marks(r,c);if(!c.air&&c.v>8&&Math.random()<dt*(12+Math.abs(c.vl)*3+(c.push>0?26:0)+(Math.abs(c.lat)>K.W?40:0)))puff(r,c,1,.8+(c.push>0?.4:0))}
  o.rotation.order='YXZ';o.rotation.set(c.pi||0,h-Math.atan2(c.vl,Math.max(9,c.v))*.8,c.ro||0);if(c.g)c.g.o.rotation.set(c.push>0?.16:0,0,c.st*.14)}
 r.dust.m.uniforms.h.value=r.star.m.uniforms.h.value=r.G.R.domElement.height*.8;if(dt){r.dust.tick(dt);r.star.tick(dt)}}
function camera(r,dt){const c=r.me,cam=r.cam,el=r.G.R.domElement,as=el.clientWidth/Math.max(1,el.clientHeight),up=as<1;const fv=(up?72:60)+clamp(c.v/40,0,1)*8+(c.push>0?9:0);r.fov+=(fv-r.fov)*Math.min(1,dt*3);if(Math.abs(cam.fov-r.fov)>.02||cam.aspect!==as){cam.fov=r.fov;cam.aspect=as;cam.updateProjectionMatrix()}r.shake=Math.max(0,r.shake-dt*1.3);const j=()=>(Math.random()-.5)*r.shake*.5;
 if(r.st==='load'||r.st==='count'&&r.t<-2.4){const k=r.st==='load'?0:clamp((r.t+3.6)/1.2,0,1),a=2.4-k*1.4,p=c.o.position;cam.position.set(p.x+Math.sin(a)*8,p.y+2.4,p.z+Math.cos(a)*8);cam.lookAt(p.x,p.y+1.2,p.z);return}
 if(r.st==='done'){const a=.6+(r.spin=(r.spin||0)+dt)*.25,p=c.o.position,x=p.x+Math.sin(a)*8,z=p.z+Math.cos(a)*8;cam.position.lerp(new T.Vector3(x,p.y+3.2,z),Math.min(1,dt*3));cam.lookAt(p.x,p.y+1.2,p.z);return}
 const d=(up?9.6:8)+clamp(c.v/40,0,1)*1.5,h=K.head(c.z),z=c.z-d*Math.cos(h);r.cl=(r.cl??c.lat)+(c.lat*.88-(r.cl??c.lat))*Math.min(1,dt*6);r.cy=(r.cy??c.y)+(c.y-(r.cy??c.y))*Math.min(1,dt*9);cam.position.set(K.X(z,r.cl)+j(),Math.max(r.cy+(up?5.2:4)+d*.05,K.H(z,r.cl)+2.4)+j(),z+j());const q=c.z+11;cam.lookAt(K.X(q,r.cl*.9),K.H(q,0)+(up?2.4:2.1),q);cam.rotateZ(c.st*-.018)}

/* ---------- the screen ---------- */
function hudMake(r){const h=r.h=document.createElement('div');h.className='rcH slH'+(r.tch?' tch':'');h.innerHTML=`<div class="pos"><b></b><i></i></div><div class="tim"><span></span><small></small></div><div class="slQ off"></div><div class="mid"></div><div class="x"><button type="button" data-h="x" aria-label="Пауза">⏸</button></div>${r.tch?'<button type="button" class="t tl" data-t="l" aria-label="Наляво">◀</button><button type="button" class="t tr" data-t="r" aria-label="Надясно">▶</button>':''}`;r.G.root.append(h);r.mid=h.querySelector('.mid');r.q=h.querySelector('.slQ')}
function say(t,ms){if(!R)return;R.mid.innerHTML=t;R.msgT=ms?R.vis+ms/1000:0}
function hud(r,dt){if(r.msgT&&r.vis>r.msgT){r.mid.innerHTML='';r.msgT=0}r.ht=(r.ht||0)-dt;if(r.ht>0)return;r.ht=.1;const q=s=>r.h.querySelector(s),rk=r.rank||r.sl;q('.pos b').textContent=rk.indexOf(r.me)+1;q('.pos i').textContent='/'+r.sl.filter(x=>!x.gone).length;q('.tim span').textContent=time(r.me.done||Math.max(0,r.t*1000));q('.tim small').textContent=`✅ ${r.ok} от ${r.qs.length}`}
function results(r){r.res=1;const G=r.G,ov=r.ov=document.createElement('div');ov.className='gOv';G.root.append(ov);r.h.style.opacity=0;const n=r.qs.length;
 ov.innerHTML=`<div class="gCard" style="--c:#2468a8"><h2 style="margin-top:0">${r.rank[0].me?'🏆 Победа!':'🏁 Финал!'} ${r.ok} от ${n} верни</h2><table class="rcR"></table><p style="font-size:16px;margin:6px 0">${r.rec?'⏱️ <b>Нов рекорд!</b><br>':''}${r.coins?`🪙 +${r.coins}`:`Монети има за първите ${DAILY} спускания на ден.`}</p>${r.miss.length?`<b style="font-size:17px">Запомни за следващия път:</b><div class="slM">${r.miss.map(q=>`<div>${X.fr(q.q)}<br>✅ <b>${X.fr(q.a[q.c])}</b>${more(q)?`<br><span style="opacity:.85">${X.fr(q.e)}</span>`:''}<div class="w"></div></div>`).join('')}</div>`:'<p style="font-size:17px">🧠 Всичко вярно! Знаеш го отлично.</p>'}<div class="rcG">${r.net?'':`<button type="button" class="gB" data-a="re">🛷 ${r.miss.length?'Пак, с въпросите за запомняне':'Пак, с нови въпроси'}</button>`}<button type="button" class="gB s" data-a="x">🚪 В селото</button></div></div>`;
 ov.querySelectorAll('.slM .w').forEach((w,i)=>X.teach(r.miss[i],w));const tb=ov.querySelector('table'),draw=()=>{tb.innerHTML=(r.rank||r.sl).map((c,i)=>`<tr class="${c.me?'me':''}"><td>${['🥇','🥈','🥉'][i]||i+1+'.'}</td><td>${X.esc(nm(c.n))}</td><td>✅ ${c.ok}</td><td>${c.gone?'излезе':c.done?time(c.done):'още се спуска…'}</td></tr>`).join('')};draw();r.rt=setInterval(draw,700);
 const act=a=>{const o={lv:r.lv,pl:r.pl,first:r.miss.map(q=>Object.assign({},q,{again:1}))};end();if(a==='re')start(o)};ov.onclick=e=>{e.stopPropagation();const a=e.target.closest('[data-a]')?.dataset.a;if(a)act(a)};G.busy={key:k=>{if(k==='enter')act(r.net?'x':'re')},esc:()=>act('x')}}
function end(){const r=R;if(!r)return;R=null;X.hush();if(r.net)send({t:'bye',id:r.id});clearInterval(r.rt);r.un?.();r.h?.remove();r.ov?.remove();const G=r.G;G.root.classList.remove('racing','sledding');G.busy=null;if(r.au){const a=r.au;try{a.out.gain.setTargetAtTime(0,a.A.currentTime,.05);setTimeout(()=>{a.run.s.stop();a.wind.s.stop();a.out.disconnect()},400)}catch(e){}}if(r.snow0!==undefined)window.nkLook.U.snow.value=r.snow0;try{r.w?.dispose()}catch(e){}G.last=performance.now();X.hud()}
window.nkSled={init(t,x){T=t;X=x;K=window.nkHill;if(!css0){css0=1;const s=document.createElement('style');s.textContent=css;document.head.append(s)}return this},menu,paddock,got,on:()=>!!R,frame,end,start,_r:()=>R,_lb:()=>LB};
})();
