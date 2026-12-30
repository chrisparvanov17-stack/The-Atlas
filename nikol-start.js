/* Game 2: the beginning. Loading screen, title screen (Play, Play with friends), the choice of a journey and the co-op lobby. window.nkStart
   A journey (the campaign, nikol-camp.js) has a save slot of its own in g2.cs: solo and coop, so everybody can start the story from the
   first evening and nobody loses anything. window.nkSlot(g2) gives the slot while a journey is played, otherwise g2 itself:
   the story, the adventures and the talks read their state through it.
   A slot: tale and trail as in g2, r = {lesson: 1} runes of this journey, k = {adventure: 1} finds, op = the opening was seen, land, t = last played.
   The lobby: a code of six signs is the id of the party (nikol-party.js). Everybody in it says so in presence (pid, pj, lob),
   and votes travel on the party's own channel (topic g2camp). */
(()=>{'use strict';
let MODE=null,EL=null,VIEW='',LOB=null,RM=null,ready=false,shown=false,T0=performance.now(),note='';
const MAX=4,ABC='abcdefghjkmnpqrstuvwxyz23456789',okId=v=>typeof v==='string'&&/^[a-z0-9]{6}$/.test(v);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const api=()=>window.nkApi,g2=()=>{const s=api().S();return s.g2||(s.g2={})},pick=()=>document.getElementById('nkPick');
const fresh=()=>({tale:{old:0,p:{}},trail:{d:{}},r:{},k:{},op:0,t:Date.now()});
const copy=o=>JSON.parse(JSON.stringify(o));
window.nkSlot=g=>MODE&&g.cs?.[MODE]||g;

/* ---------- where a journey stands, for the buttons ---------- */
const NAMES=['Първата светлина','Светлината на брега','Дървото без име','Истината','Изгубената дума','Осмото парче','Хълмът на фенерите'];
const chap=s=>{const c=+s?.tale?.ch||0;return c<3?c:c===3?(s.tale.m?.f?4:3):Math.min(6,c+1)};
const chapName=i=>i===3?'Истината':`Глава ${i>3?i:i+1}: ${NAMES[i]}`;
const began=s=>!!s&&(s.op||s.tale?.wave||s.tale?.ch>0),over=s=>!!s?.tale?.fin;
const how=s=>Object.keys(s?.r||{}).length+Object.keys(s?.trail?.d||{}).length+chap(s)*3;
const save=()=>{try{api().save()}catch(e){}};
/* the journey that was there is kept once, so a wrong tap loses nothing */
function put(m,s){const g=g2(),c=g.cs||(g.cs={});if(began(c[m]))c[m+'0']=c[m];c[m]=s;save()}

/* ---------- the look ---------- */
const css=`@font-face{font-family:Philosopher;font-weight:700;font-display:swap;src:url(assets/fonts/ph-c.woff2) format('woff2');unicode-range:U+0400-04FF,U+2116}@font-face{font-family:Philosopher;font-weight:700;font-display:swap;src:url(assets/fonts/ph-l.woff2) format('woff2');unicode-range:U+0000-00FF,U+2010-2027}
#nkS{position:fixed;inset:0;z-index:70;overflow:hidden;color:#fff2d6;font:600 17px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif;background:#141b33;user-select:none;-webkit-user-select:none}
#nkS[hidden]{display:none}#nkS *{box-sizing:border-box}#nkS .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:38% 50%}#nkS .bg[hidden]{display:none}#nkS canvas{position:absolute;inset:0;width:100%;height:100%}
#nkS .sh{position:absolute;inset:0;background:linear-gradient(90deg,#0d1430e6 0,#0d143099 34%,#0d143000 62%),linear-gradient(0deg,#0d1430b0,#0d143000 34%)}
#nkS .in{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:max(20px,env(safe-area-inset-top)) max(6vw,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(6vw,env(safe-area-inset-left));overflow:auto}
#nkS .in>*{flex:none}#nkS h1{margin:0;font:700 clamp(46px,8.4vw,104px)/.95 Philosopher,Georgia,serif;color:#fff6df;letter-spacing:.01em;text-shadow:0 3px 26px #0b1230}
#nkS .sub{margin:8px 0 30px;font:700 clamp(17px,2.1vw,24px)/1.3 Philosopher,Georgia,serif;color:#ffe3a0;text-shadow:0 2px 12px #0b1230;max-width:22em}
#nkS .col{display:flex;flex-direction:column;gap:12px;width:min(370px,100%)}
#nkS button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}#nkS button:focus-visible,#nkS input:focus-visible{outline:3px solid #fff;outline-offset:3px}
#nkS .b{min-height:58px;padding:10px 22px;border-radius:30px;border:1.5px solid #d3b06a;background:linear-gradient(#46526f,#2c3550);font:700 21px/1.2 Philosopher,Georgia,serif;text-align:left;box-shadow:0 6px 20px #0006;transition:transform .15s}
#nkS .b small{display:block;margin-top:2px;font:600 14px/1.3 system-ui,sans-serif;color:#e4dcc8}#nkS .b.go{background:linear-gradient(#ffe9ae,#e9be62);border-color:#fff3cf;color:#1e273d}#nkS .b.go small{color:#4a3f22}
#nkS .b:disabled{opacity:.5;cursor:default}@media(hover:hover){#nkS .b:not(:disabled):hover{transform:translateX(5px)}}
#nkS .lk{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:20px;max-width:640px}#nkS .lk button{border:0;background:none;padding:11px 0;min-height:44px;font-size:16px;color:#f3e8cf;text-shadow:0 1px 8px #0b1230}#nkS .lk button:hover{text-decoration:underline}
#nkS .me{position:absolute;right:max(18px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));padding:8px 14px;border-radius:20px;background:#1a2340cc;font-size:15px}
#nkS h2{margin:0 0 6px;font:700 clamp(28px,4vw,42px)/1.1 Philosopher,Georgia,serif;color:#ffe3a0}#nkS .p{margin:0 0 18px;max-width:34em;text-shadow:0 1px 8px #0b1230}
#nkS .bar{width:min(420px,70vw);height:6px;border-radius:4px;background:#ffffff2e;overflow:hidden;margin-top:26px}#nkS .bar i{display:block;height:100%;width:6%;border-radius:4px;background:linear-gradient(90deg,#e9be62,#fff0c4);transition:width .5s}
#nkS .cd{font:700 clamp(40px,8vw,62px)/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.16em;color:#fff6df;margin:2px 0 12px;user-select:text;-webkit-user-select:text}
#nkS .row{display:flex;flex-wrap:wrap;gap:10px}#nkS .row .b{min-height:48px;font-size:18px;padding:8px 20px;text-align:center}
#nkS .pl{list-style:none;margin:18px 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;width:min(560px,100%)}#nkS .pl li{display:flex;align-items:center;gap:12px;min-height:58px;padding:8px 14px;border-radius:14px;background:#1a2340d9;border:1.5px solid #ffffff26}
#nkS .pl li.v{border-color:#ffd65a}#nkS .pl li.e{border-style:dashed;background:#1a234080;color:#c6cbdb}#nkS .pl i{font-style:normal;font-size:26px}#nkS .pl small{display:block;font-size:14px;color:#d8d3c4}
#nkS input{width:100%;height:60px;border-radius:14px;border:1.5px solid #d3b06a;background:#f7f1e3;color:#212a42;font:700 28px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.2em;text-align:center;text-transform:uppercase}
#nkS .msg{min-height:24px;margin:10px 0 0;color:#ffd9a0}#nkS .vt .b.on{border-color:#ffd65a;box-shadow:0 0 0 3px #ffd65a66}
#nkSb{position:fixed;left:14px;bottom:14px;z-index:61;min-height:44px;padding:8px 18px;border-radius:24px;border:1.5px solid #d3b06a;background:linear-gradient(#46526f,#2c3550);color:#fff2d6;font:700 16px/1.2 system-ui,sans-serif;cursor:pointer}#nkSb[hidden]{display:none}
@media(max-height:520px){#nkS h1{font-size:46px}#nkS .sub{margin:4px 0 14px}#nkS .in{justify-content:safe center}#nkS .b{min-height:48px;padding:6px 20px;font-size:18px}#nkS .lk{margin-top:8px}#nkS .pl{margin:10px 0}#nkS .cd{font-size:36px;margin-bottom:8px}#nkS .t2{flex-direction:row;width:min(640px,100%)}#nkS .t2 .b{flex:1}}
@media(max-width:640px) and (orientation:portrait){#nkS .sh{background:linear-gradient(0deg,#0d1430f2 0,#0d1430c0 46%,#0d143022 78%)}#nkS .in{justify-content:flex-end;padding-bottom:max(26px,env(safe-area-inset-bottom))}#nkS .col{width:100%}#nkS .sub{margin-bottom:20px}}
@media(prefers-reduced-motion:reduce){#nkS .b{transition:none}}`;

/* small lights that rise over the picture; they stand still for whoever asked for less motion */
let raf=0;function lights(c){cancelAnimationFrame(raf);const x=c.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,N=26,P=Array.from({length:N},()=>({x:Math.random(),y:Math.random(),s:.5+Math.random(),p:Math.random()*7}));let last=0;
 const draw=t=>{if(!c.isConnected||EL.hidden)return;raf=calm?0:requestAnimationFrame(draw);if(t-last<33&&last)return;const dt=Math.min(.1,(t-last)/1000);last=t;const W=c.width=innerWidth,H=c.height=innerHeight;x.globalCompositeOperation='lighter';
  for(const p of P){p.y-=dt*.018*p.s;if(p.y<-.05){p.y=1.05;p.x=Math.random()}const X=(p.x+Math.sin(t/2600+p.p)*.012)*W,Y=p.y*H,r=(5+7*p.s)*(W<700?.8:1),g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(255,226,150,${.75*(.7+.3*Math.sin(t/700+p.p))})`);g.addColorStop(.25,'rgba(255,190,90,.3)');g.addColorStop(1,'rgba(255,170,70,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,r*2,r*2)}};draw(performance.now())}

/* ---------- the screens ---------- */
function make(){if(EL)return;const s=document.createElement('style');s.textContent=css;document.head.append(s);
 EL=document.createElement('div');EL.id='nkS';EL.hidden=true;EL.innerHTML='<img class="bg" src="assets/ui/title.webp?v=1" alt="" onerror="this.hidden=true"><canvas aria-hidden="true"></canvas><div class="sh"></div><div class="in"></div>';document.body.append(EL);
 EL.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b&&!b.disabled)act(b.dataset.s)});
 EL.addEventListener('submit',e=>{e.preventDefault();join(e.target.code.value)});
 const k=document.createElement('button');k.id='nkSb';k.type='button';k.hidden=true;k.textContent='‹ Начало';k.onclick=()=>show('title');document.body.append(k)}
const B=(id,t,s='',c='',o='')=>`<button type="button" class="b ${c}" data-s="${id}" ${o}>${t}${s?`<small>${s}</small>`:''}</button>`;
function draw(){if(!EL||EL.hidden)return;const box=EL.querySelector('.in'),me=window.atlasMe;let h='';
 if(VIEW==='load')h='<h1>The Atlas</h1><p class="sub">Името, което всички забравиха</p><div class="bar"><i></i></div>';
 else if(VIEW==='title')h=`${me?`<div class="me">${esc(me.i)} ${esc(me.n)}</div>`:''}<h1>The Atlas</h1><p class="sub">Името, което всички забравиха</p><div class="col t2">${B('play','Играй','Историята, глава по глава','go')}${B('rg','Руноград','Нова игра: строй, лови риба, пази града')}${B('coop','Играй с приятели','До четирима, с код')}${B('minds','Арена на ума','Дуели по теми, за всяка възраст')}</div>
  <div class="lk"><button type="button" data-s="free">Свободна игра</button><button type="button" data-s="g3">The million</button><button type="button" data-s="g4">One topic</button><button type="button" data-s="prof">Профил и уроци</button><button type="button" data-s="out">Изход</button></div><p class="msg" role="status">${esc(note)}</p>`;
 else if(VIEW==='solo'){const g=g2(),s=g.cs?.solo,p=g.cs?.solo0,old=!began(s)&&g.tale?.ch>=1&&!g.tale.fin;
  h=`<h2>Твоята история</h2><p class="p">Мисия след мисия, в шест глави. Всичко се запазва само.</p><div class="col">${began(s)&&!over(s)?B('s-cont','Продължи',esc(chapName(chap(s))),'go'):''}${old?B('s-here','Продължи оттам, където си',esc(chapName(chap(g))),'go'):''}${B('s-new',began(s)?'Започни отначало':'От началото',began(s)&&!over(s)?'Сегашната ти история се пази':'Нощта на фенерите',began(s)&&!over(s)||old?'':'go')}${began(p)&&!over(p)?B('s-back','Върни предишната история',esc(chapName(chap(p)))):''}${B('title','‹ Назад')}</div>`}
 else if(VIEW==='coop')h=`<h2>Играй с приятели</h2><p class="p">Един от вас прави код и го праща на другите. После гласувате и тръгвате заедно.</p><div class="col">${B('c-make','Направи код','Ти събираш групата','go')}<form><input name="code" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Код от приятел" placeholder="КОД"><button type="submit" class="b" style="width:100%;margin-top:10px">Влез с код</button></form>${B('title','‹ Назад')}</div><p class="msg" role="status">${esc(note)}</p>`;
 else if(VIEW==='lobby')h=lobbyHtml();
 else if(VIEW==='go')h='<h2>Тръгваме!</h2><p class="p">Порталът се отваря…</p>';
 if(box._h!==h){const f=document.activeElement?.dataset?.s;box._h=h;box.innerHTML=h;if(f)box.querySelector(`[data-s="${f}"]`)?.focus({preventScroll:true})}}
function show(v){make();VIEW=v;if(v!=='lobby'&&v!=='coop'&&v!=='title')note='';const was=EL.hidden;EL.hidden=false;document.getElementById('nkSb').hidden=true;document.body.style.overflow='hidden';if(was)lights(EL.querySelector('canvas'));draw()}
function hide(back){if(EL)EL.hidden=true;cancelAnimationFrame(raf);if(EL)document.getElementById('nkSb').hidden=!back}

/* the profile of the signed-in player has to be open before anything is read or saved */
function mine(){const w=window.atlasMe?.w;if(!w)return false;if(api().who()===w&&!document.getElementById('nkApp').hidden)return true;pick()?.querySelector(`[data-nkwho="${CSS.escape(w)}"]`)?.click();
 if(pick()&&!pick().hidden){note='Този профил играе на друго устройство. Затвори играта там и опитай пак.';show('title');return false}return true}
function act(a){note='';
 if(a==='title'){if(LOB)leave();show('title')}
 else if(a==='play'){if(!mine())return;const g=g2();if(!began(g.cs?.solo)&&!(g.tale?.ch>=1&&!g.tale.fin)&&!began(g.cs?.solo0)){put('solo',fresh());play('solo')}else show('solo')}
 else if(a==='coop'){if(mine())show('coop')}
 else if(a==='free'){if(mine())play(null)}
 /* the board of nikol-minds.js opens by itself in the first calm moment */
 else if(a==='minds'){if(mine()){window.nkWant='minds';play(null)}}
 else if(a==='g3'||a==='g4'){hide(1);pick()?.querySelector(`[data-ag="${a[1]}"]`)?.click()}
 /* a game with a page of its own: runograd/ */
 else if(a==='rg')location.href='runograd/';
 else if(a==='prof'){hide(1)}
 else if(a==='out')window.atlasSignOut?.();
 else if(a==='s-cont')play('solo');
 else if(a==='s-new'){put('solo',fresh());play('solo')}
 else if(a==='s-back'){const c=g2().cs,x=c.solo;c.solo=c.solo0;c.solo0=x;save();play('solo')}
 else if(a==='s-here'){const g=g2(),s=fresh();s.tale=copy(g.tale);s.trail=copy(g.trail||{d:{}});s.op=1;for(const [k,L] of Object.entries(window.atlasLessons||{})){const b=api().S().log?.[k];if(b&&L.qz?.length&&b.best/L.qz.length>=.75)s.r[k]=1}put('solo',s);play('solo')}
 else if(a==='c-make')enter(Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>ABC[b%ABC.length]).join(''),1);
 else if(a==='l-copy'||a==='l-send')send(a==='l-send');
 else if(a==='v-new'||a==='v-cont'){LOB.v=LOB.v===a.slice(2)?null:a.slice(2);say();draw()}
 else if(a==='l-go'){if(leads())start()}
 else if(a==='l-in'){/* the group sends its journey as soon as I am there */const f=fresh();f.op=1;put('coop',f);play('coop',LOB)}}
/* m: solo, coop or null (the free game). The game reads the mode through nkStart.mode() */
function play(m,lob){MODE=m;try{if(lob)sessionStorage.setItem('nkG.party',JSON.stringify({id:lob.id,pj:lob.pj,who:api().who(),t:Date.now()}));else if(m==='solo')sessionStorage.removeItem('nkG.party')}catch(e){}
 if(lob){GOING={id:lob.id,pj:lob.pj,t:Date.now()};clearInterval(lob.iv);LOB=null}show('go');setTimeout(()=>{hide();window.nkGame.open()},60)}

/* ---------- the lobby ---------- */
let GOING=null;
const at=p=>p?.presence?.atlas,mates=id=>(RM?.peers()||[]).filter(p=>!p.sameTab&&at(p)?.pid===id);
const room=async()=>{if(RM)return RM;RM=await window.claude?.use?.('room');RM?.on('g2camp',got);RM?.onPeers?.(()=>{if(LOB)tick()});return RM};
const myKey=()=>RM?.peers().find(p=>p.sameTab)?.peer||'';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function enter(id,pj){await room();if(!RM){note='Няма връзка. Опитай пак след малко.';return draw()}const g=g2(),s=g.cs?.coop;
 LOB={id,pj,v:null,st:new Map(),t:Date.now(),me:{c:began(s)&&!over(s)?chap(s):-1,h:began(s)&&!over(s)?how(s):0}};LOB.iv=setInterval(tick,1000);show('lobby');say()}
async function join(raw){const id=String(raw||'').toLowerCase().replace(/[^a-z0-9]/g,'');note='';if(!okId(id)){note='Кодът има шест знака. Провери го пак.';return draw()}
 note='Търсим групата…';draw();await room();let m=[];for(let i=0;i<12&&!(m=mates(id)).length;i++)await wait(500);if(VIEW!=='coop')return;
 if(!m.length){note='Няма група с този код. Приятелят ти трябва да чака на екрана с кода.';return draw()}
 if(m.length>=MAX){note='Групата е пълна: най-много четирима.';return draw()}
 note='';enter(id,Math.max(...m.map(p=>+at(p).pj||1))+1)}
function leave(){if(!LOB)return;clearInterval(LOB.iv);LOB=null}
const order=()=>[{k:myKey(),pj:LOB.pj,me:1},...mates(LOB.id).map(p=>({k:p.peer,pj:+at(p).pj||99,p}))].sort((a,b)=>a.pj-b.pj||(a.k<b.k?-1:1));
const leads=()=>!!LOB&&!!order()[0]?.me;
const emit=d=>{try{RM?.emit('g2camp',d)?.catch?.(()=>{})}catch(e){}};
const say=()=>{if(LOB){LOB.said=Date.now();emit({t:'st',v:LOB.v,c:LOB.me.c,h:LOB.me.h})}};
const inGame=()=>mates(LOB.id).some(p=>at(p).land&&!at(p).lob);
/* whose journey is the furthest: that one is continued */
function best(){let b={k:myKey(),c:LOB.me.c,h:LOB.me.h,me:1};for(const o of order()){const s=!o.me&&LOB.st.get(o.k);if(s&&s.h>b.h)b={k:o.k,c:s.c,h:s.h}}return b.c>=0?b:null}
function votes(){const o=order(),v=o.map(x=>x.me?LOB.v:LOB.st.get(x.k)?.v||null);return {n:o.length,in:v.filter(Boolean).length,new:v.filter(x=>x==='new').length,cont:v.filter(x=>x==='cont').length,first:v[0]}}
function lobbyHtml(){const o=order(),b=best(),v=votes(),inn=inGame(),ld=leads(),who=x=>x.me?window.atlasMe||{}:{n:at(x.p).n,i:at(x.p).i},vt=k=>v[k]?` · ${v[k]} ${v[k]===1?'глас':'гласа'}`:'';
 return `<h2>Кодът на групата</h2><div class="cd">${esc(LOB.id.toUpperCase())}</div><div class="row">${navigator.share?B('l-send','Изпрати на приятел'):''}${B('l-copy','Копирай линк')}</div>
 <ul class="pl">${o.map((x,i)=>{const w=who(x),s=x.me?LOB.v:LOB.st.get(x.k)?.v;return `<li class="${s?'v':''}"><i>${esc(String(w.i||'🧙').slice(0,8))}</i><span>${esc(String(w.n||'Приятел').slice(0,20))}${x.me?' (ти)':''}<small>${x.p&&at(x.p).land&&!at(x.p).lob?'вече играе':s?'гласува':i?'избира…':'води групата'}</small></span></li>`}).join('')}${o.length<MAX?'<li class="e"><i>＋</i><span>Чакаме приятел</span></li>':''}</ul>
 ${inn?`<div class="col">${B('l-in','Влез при тях','Групата вече играе','go')}</div>`:LOB.cd?`<p class="p" role="status">Тръгвате след ${LOB.cd}…</p>`:o.length<2?'<p class="p">Щом влезе поне още един, гласувате откъде да започнете.</p>':`<div class="col vt">${b?B('v-cont','Продължи',esc(chapName(b.c))+vt('cont'),LOB.v==='cont'?'on':''):''}${B('v-new','От началото','Нощта на фенерите'+vt('new'),LOB.v==='new'?'on':'')}${ld&&v.in*2>=v.n&&v.in<v.n?B('l-go','Тръгваме','Без да чакаме останалите','go'):''}</div>`}
 <div class="lk"><button type="button" data-s="title">‹ Излез от групата</button></div><p class="msg" role="status">${esc(note)}</p>`}
async function send(share){const url=location.origin+location.pathname+'#k='+LOB.id.toUpperCase(),text='Ела да играем The Atlas заедно! Код: '+LOB.id.toUpperCase();
 try{if(share)await navigator.share({title:'The Atlas',text,url});else{await navigator.clipboard.writeText(url);note='Линкът е копиран. Изпрати го на приятел.'}}catch(e){if(!share)note='Кажи на приятеля си кода: '+LOB.id.toUpperCase()}draw()}
function tick(){if(!LOB)return;if(order().findIndex(o=>o.me)>=MAX){leave();note='Групата е пълна: най-много четирима.';return show('coop')}
 for(const k of LOB.st.keys())if(!mates(LOB.id).some(p=>p.peer===k))LOB.st.delete(k);
 const n=order().length;if(Date.now()-LOB.said>4000||n!==LOB.n){LOB.n=n;if(n>1)say()}
 if(leads()&&!LOB.cd&&!inGame()){const v=votes();if(v.n>1&&v.in===v.n)start()}draw()}
/* the leader counts to three and says how the group starts */
async function start(){const L=LOB;if(!L||L.cd)return;for(L.cd=3;L.cd>0;L.cd--){emit({t:'cd',n:L.cd});draw();await wait(1000);if(LOB!==L)return}
 const v=votes(),b=best(),how=b&&(v.cont>v.new||v.cont===v.new&&v.first==='cont')?'cont':'new',own=how==='cont'?b.k:myKey();if(how==='new')put('coop',fresh());
 emit({t:'go',how,own,run:how==='new'?g2().cs.coop.t:0});go(how,own,how==='new'?g2().cs.coop.t:0)}
function go(how,own,run){const L=LOB;if(!L||L.gone)return;L.gone=1;const me=own===myKey();
 if(how==='new'){const s=g2().cs?.coop;if(!s||s.t!==run){const f=fresh();f.t=+run||f.t;put('coop',f)}return play('coop',L)}
 if(me){emit({t:'slot',s:g2().cs.coop});return setTimeout(()=>play('coop',L),400)}
 L.cd=1;setTimeout(()=>{if(LOB===L)play('coop',L)},7000)}
function got(e){const d=e?.data;if(!LOB||!d||e.sameTab||!mates(LOB.id).some(p=>p.peer===e.peer))return;
 if(d.t==='st'){LOB.st.set(e.peer,{v:d.v==='new'||d.v==='cont'?d.v:null,c:Math.min(6,+d.c)>=0?Math.min(6,Math.floor(+d.c)):-1,h:Math.max(0,Math.min(999,+d.h||0))});tick()}
 else if(e.peer!==order()[0]?.k&&d.t!=='slot')return;
 else if(d.t==='cd'){LOB.cd=Math.max(1,Math.min(3,+d.n||1));clearTimeout(LOB.ct);LOB.ct=setTimeout(()=>{if(LOB&&!LOB.gone){LOB.cd=0;draw()}},3500);draw()}
 else if(d.t==='go'){clearTimeout(LOB.ct);go(d.how==='cont'?'cont':'new',String(d.own||''),+d.run||0)}
 else if(d.t==='slot'&&LOB.gone){const s=clean(d.s);if(s){const f=Object.assign(fresh(),s);put('coop',f)}play('coop',LOB)}}
/* a journey that came from a friend: only small plain values are taken */
function clean(o,n=0){if(!o||typeof o!=='object'||Array.isArray(o)||n>5)return null;const r={};let c=0;for(const k in o){if(!/^[\w:-]{1,24}$/.test(k)||k==='__proto__'||k==='constructor'||++c>90)continue;const v=o[k];if(typeof v==='number'&&Number.isFinite(v))r[k]=v;else if(typeof v==='string'){if(/^[\w:. -]{0,32}$/.test(v))r[k]=v}else if(v===true)r[k]=1;else if(v&&typeof v==='object'){const x=clean(v,n+1);if(x)r[k]=x}}return r}
/* what my presence says while I wait in a lobby, or while the game is still loading */
const wire=()=>LOB?{pid:LOB.id,pj:LOB.pj,lob:1}:GOING&&!window.nkGame?.live?.()?.pid&&Date.now()-GOING.t<90000?{pid:GOING.id,pj:GOING.pj,lob:1}:null;

/* ---------- the first moments ---------- */
function bar(p){const i=EL?.querySelector('.bar i');if(i)i.style.width=Math.max(parseFloat(i.style.width)||6,p)+'%'}
async function boot(){if(shown||!window.atlasMe||location.hash==='#million'||location.hash==='#one')return;shown=true;show('load');bar(35);
 const img=EL.querySelector('.bg'),pic=img.complete?Promise.resolve():new Promise(r=>{img.onload=img.onerror=r});pic.then(()=>bar(65));document.fonts?.load?.('700 60px Philosopher','Играй').catch(()=>{});
 try{window.nkGame?.warm?.()}catch(e){}await Promise.race([pic,wait(5000)]);await wait(Math.max(0,1300-(performance.now()-T0)));bar(100);await wait(420);ready=true;
 const k=/^#k=([a-z0-9]{6})$/i.exec(location.hash);if(k){history.replaceState(null,'',location.pathname+location.search);if(mine()){show('coop');join(k[1])}}else show('title')}
addEventListener('atlas:me',boot);if(window.atlasMe)boot();
window.nkStart={mode:()=>MODE,slot:()=>MODE?g2().cs?.[MODE]||null:null,wire,clean,room,
 /* the game was closed: back to the title */
 back(){MODE=null;GOING=null;if(window.atlasMe&&shown)show('title')},_:{act,show,lob:()=>LOB,view:()=>VIEW,fresh,put,chap}};
})();
