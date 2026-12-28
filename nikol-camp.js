/* Game 2: the journey (campaign). The story, the runes and the adventures become one numbered row of missions, chapter by chapter,
   for one player or for up to four friends. window.nkCamp, `CP` in nikol-game.js. The title screen and the save slots are in nikol-start.js.
   It owns no story of its own: nikol-tale.js knows the step, nikol-trail.js the adventures. This file puts them in order, counts them,
   shows chapter cards, gives a small find for every adventure and keeps the journeys of friends the same.
   Friends: every change of the slot is sent to the group (topic g2camp) and joined by "the further one wins", so nobody can fall behind. */
(()=>{'use strict';
let X=null,G0=null,seen=-1,tm=0,CARD=null,far=0,remote=0,sent='',heard='',held=0,WAITS=[],ask=null,need=0,went=0,lastL='';
const ST=()=>window.nkStart,on=()=>!!ST()?.mode()&&!!X?.view(),coop=()=>on()&&ST().mode()==='coop',S=()=>ST().slot(),t=()=>S().tale;

/* ---------- the chapters: [name, the land, what the card says] ---------- */
const CH=[['Първата светлина','hub','Селото е сиво, а Искрица не помни името ти. Някъде тук свети една руна.'],
['Светлината на брега','geo','Някой пали лампата на фара всяка вечер. Сам не знае за кого.'],
['Дървото без име','nature','Всяко дърво в гората си има табелка. Без най-старото.'],
['Истината','hist','Вятърът е отвил нещо от пясъка. Майстор Боян не иска да го види.'],
['Изгубената дума','bel','Двама приятели не си говорят. Липсва им една дума.'],
['Осмото парче','math','Масата е наредена за осем. Седнали са седем.'],
['Хълмът на фенерите','hub','Всички парчета са у вас. Остава тя да ги чуе.']];
const idx=()=>{const c=+t()?.ch||0;return c<3?c:c===3?(t().m?.f?4:3):Math.min(6,c+1)};
const word=i=>i===3?'По средата':`Глава ${i>3?i:i+1}`;
/* every mission of a chapter with its "done" */
function row(i){const s=t(),r=S().r||{},d=S().trail?.d||{},o=[],land=id=>{const q=X.trails(id);for(const l of X.lessons(id)){o.push(!!r[l]);for(const a of q)if(a.after===l)o.push(!!d[a.id])}};
 if(i===0){const p=s.p||{},f=X.lessons('geo')[0];o.push(!!r[f],!!s.wave,!!p.shop,!!p.arena,!!p.forge,s.ch>=1)}
 else if(i===1){const c=s.c2||{},f=X.lessons('geo')[0];o.push(!!c.v,!!c.l);land('geo');o.splice(2,1);/* the first rune belonged to chapter 1 */o.push(!!c.a,!!c.sh,!!c.b)}
 else if(i===2){const c=s.c3||{};o.push(!!c.b);land('nature');o.push(!!c.t,!!c.a,!!c.sh,!!c.f)}
 else if(i===3)o.push(!!s.m?.s,!!s.m?.f);
 else if(i===4){const c=s.c4||{};o.push(!!c.v);land('bel');o.push(!!c.a,!!c.sh,!!c.f)}
 else if(i===5){const c=s.c5||{};o.push(!!c.v);land('math');o.push(!!c.a,!!c.f)}
 else o.push(!!s.fin);return o}
const at=()=>{const i=idx(),o=row(i),n=o.filter(Boolean).length;return {i,n:Math.min(o.length,n+1),of:o.length}};

/* ---------- the one mission ---------- */
function goal(){const L=X.view().L;if(!X.g2().intro)return {txt:'Говори с Майстор Боян на площада',land:'hub',kind:'npc',key:'boyan',why:'Той видя всичко'};
 if(t().fin)return {txt:'Първата книга свърши. Разходи се из селото!',land:'hub',kind:'free',why:'Край на първата книга'};
 if(!coop()){const q=X.test();if(q)return q}
 const run=X.trail(null);if(run)return run;
 let g=X.tale();if(!g){const f=X.lessons('geo')[0];g={txt:`Вземи руна ${X.no(f)}: „${X.lesson(f)}“`,why:'За да те познае Искрица',land:'geo',kind:'shrine',key:f}}
 if(g.kind==='shrine'||g.kind==='cave'){const q=idx()>0&&X.trail(g.land);if(q)g=q}
 const a=at();g.no=`${word(a.i)} · ${a.of>1?`мисия ${a.n} от ${a.of}`:'последна мисия'}`;return g}

/* ---------- finds: one small thing from every adventure, [picture, name, what is written about it] ---------- */
const FIND={g1:['🧦','Мокър чорап','Капитан Вълчо твърди, че е морски флаг.'],g2:['📄','Празен лист от карта','Лора написа на гърба: „Тук няма нищо. Засега.“'],g3:['🔔','Звънче на козле','Звъни само когато никой не го пита.'],
g4:['🧭','Компас с характер','Сочи север. Освен ако е обиден.'],g5:['🪵','Почти изгорено дърво','Последното от петте огъня. Още мирише на нощ.'],g6:['🕯️','Восък от сива свещ','Топъл е, а никой не я е палил.'],
g7:['🔨','Крив пирон','От лодката на Димо. „Излишен“, каза той и пребледня.'],g8:['🎗️','Лента за второ място','Козлето я изяде наполовина.'],g9:['🍾','Бутилка без писмо','Вътре има само морски въздух. Димо я държи до леглото си.'],
n1:['🫙','Буркан за светулки','Празен. Понякога все пак светва.'],n2:['🔑','Ключ от фенер','Петър има шест такива, а фенерите са пет.'],n3:['🪨','Камък със сянка','Сянката му е малко по-голяма, отколкото трябва.'],
n4:['🌠','Парче от звезда','Ема му даде номер: 4814.'],n5:['🪐','Пръстен на планета','Става за показалец. На Сатурн ще му липсва.'],n6:['🍂','Листо с малка стъпка','Еленчето се подписа.'],
n7:['🪜','Последното стъпало','Остана в повече. Кулата засега не се сърди.'],n8:['🦊','Кичур от лисица','Тя казва, че те е оставила да спечелиш.'],n9:['🍎','Ябълка с характер','Падна последна и право на главата ти.'],
w1:['💬','Думата „обаче“','Захари има други три. Тази може да остане.'],w2:['🌶️','Топла дума','„Ела.“ Свети, щом я прошепнеш.'],w3:['🐇','Заешка запетая','Тича пред всяко „но“.'],
w4:['🌗','Две половинки','Едната е „ден“, другата е „нощ“. Държат се за ръце.'],w5:['🤫','Кутия с тишина','Отвори я внимателно. Не, още по-внимателно.'],w6:['🏮','Фенер с един стих','Последният ред липсва. Стихо твърди, че така е по-добре.'],
w7:['📚','Разделител за книги','Стои на страница 60. Никой не помни кой го е сложил.'],w8:['🐈','Котешки подпис','Прилича на „мяу“, но с правописна грешка.'],w9:['🔠','Буквата Ъ','Падна отгоре. Обидена е, че никой не започва с нея.'],
m1:['🍕','Осмото парче пица','Изстинало е. Никой не смее да го изяде.'],m2:['✨','Една осма светлина','Седем приятелки я чакат някъде.'],m3:['🌬️','Перо от мелница','Върти се и без вятър. Вяра каза да не питаш.']};
const have=()=>Object.keys(FIND).filter(k=>S()?.k?.[k]||S()?.trail?.d?.[k]);
function album(){const h=new Set(have()),G=X.view();if(!G||G.busy)return;const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard cpA" role="dialog" aria-label="Находки"><div class="kk"><span>Находки · ${h.size} от ${Object.keys(FIND).length}</span><button class="gB s" type="button" data-hx="1" aria-label="Затвори">✕</button></div><div class="g">${Object.entries(FIND).map(([k,[i,n,x]])=>h.has(k)?`<div><i>${i}</i><b>${X.esc(n)}</b><small>${X.esc(x)}</small></div>`:'<div class="no"><i>?</i><b>Още не е намерено</b></div>').join('')}</div></div>`;G.root.append(ov);X.snd('open');
 const fin=()=>{ov.remove();G.busy=null};ov.onclick=e=>{e.stopPropagation();if(e.target===ov||e.target.closest('[data-hx]'))fin()};G.busy={key:()=>{},esc:fin}}

/* ---------- cards: a new chapter, a finished adventure. They wait until nothing else is open ---------- */
const free=()=>{const G=X.view();return !!G?.L&&!G.busy&&!G.battleCam&&!X.scene()&&!X.away()&&!G.root.querySelector('.gOv,.gTalk,.gLoad')};
function show(h,yes,lbl='Напред ›'){const G=X.view(),ov=document.createElement('div');ov.className='gOv cpO';ov.innerHTML=`<div class="gCard cpC" role="dialog">${h}<div class="oB"><button class="gB" type="button" data-y="1">${lbl}</button><button class="gB s" type="button" data-n="1">Ще повървя</button></div></div>`;G.root.append(ov);CARD=ov;
 const fin=()=>{ov.remove();if(CARD===ov)CARD=null;G.busy=null};ov.onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;fin();if(b.dataset.y)yes()};G.busy={key:k=>{if(k==='e'||k==='enter'){fin();yes()}},esc:fin}}
function chapter(i){const c=CH[i],a=at();X.snd('win');show(`<small class="cpW">${word(i)}</small><h2>${X.esc(c[0])}</h2><p>${X.esc(X.bg(c[2]))}</p>${i>0?'<p class="cpR">Всичко е запазено. Това е добро място и за почивка.</p>':''}`,forward)}
function done(id){const s=S(),f=FIND[id];if(!s||!f)return;const isNew=!s.k[id];s.k[id]=1;X.save();const q=X.adventure(id),h=X.hook(id);WAITS.push(()=>show(`<small class="cpW">${X.esc(q?.n||'Приключение')}</small><div class="cpF"><i>${f[0]}</i><div><b>${X.esc(f[1])}</b><span>${X.esc(f[2])}</span></div></div>${isNew?'':''}<p class="cpH">${h?`„${X.esc(X.bg(h[1]))}“<small>${X.esc(h[0])}</small>`:''}</p>`,forward));X.goal()}

/* ---------- "Напред": straight to the next mission ---------- */
/* a cave is walked on foot until its guardian has fallen and the chest is open; then the way out is short */
const inCave=L=>!!L.ld.cave&&(L.gates?.some(g=>!g.open)||!!L.boss||!!L.dchest&&!L.dchest.done||!!X.g2().dchestP);
async function forward(quiet,to){const G=X.view();if(!G||G.busy||G.battleCam||!to&&inCave(G.L))return;X.goal();const L=G.L,land=to||(L.ld.cave?L.ld.of:G.goal?.land);if(!land)return;went=Date.now();
 if(coop()&&quiet!==true)emit({t:'fwd',land});
 if(land!==L.id){await X.travel(land);if(X.view()!==G||G.L.id!==land)return;went=Date.now();X.goal();await new Promise(r=>setTimeout(r,500));if(X.view()!==G||G.busy)return}
 if(G.L.ld.cave||G.goal?.land!==land)return;
 const p=G.goalP,m=X.me().position;if(p&&!p.via&&Math.hypot(p.x-m.x,p.z-m.z)>16)X.tp({x:p.x,z:p.z,off:G.goal.kind==='boss'?17:G.goal.kind==='cave'?10:G.goal.kind==='dig'?14:5})}
function button(){const G=X.view(),p=G.goalP,m=X.me().position,w=free()&&!X.running()&&!inCave(G.L)&&G.goal&&p&&(p.via||Math.hypot(p.x-m.x,p.z-m.z)>45);let b=G.root.querySelector('.cpN');if(!w){b?.remove();return}
 if(b)return;b=document.createElement('button');b.type='button';b.className='cpN';b.textContent='Напред ›';b.title='Право при следващата мисия';b.onclick=e=>{e.stopPropagation();b.remove();forward()};G.ui.append(b)}

/* ---------- what stays out of the way during a journey ---------- */
const KINDS={shrine:1,npc:1,mon:1,gate:1,dchest:1,door:1,boat:1},SIDE={race:1,sled:1,quiz:1,bay:1};
const may=x=>!on()||!!KINDS[x.kind]&&!(x.kind==='npc'&&SIDE[x.n?.act])&&!(x.kind==='mon'&&(x.m?.review||x.m?.giant||x.m?.final||x.m?.knots));
/* a portal leads home, out of a cave, or where the mission is */
function way(to){const G=X.view(),g=G.goal;return to==='hub'||G.L.ld.cave||g?.land===to||g?.kind==='cave'&&g.key===to}
/* a rune is open when the one before it was taken on this journey, or when it is the mission */
const locked=s=>!!s.prev&&!S().r[s.prev.k]&&X.view().goal?.key!==s.k;

/* ---------- a lesson: the guardian asks five questions of it and one older ---------- */
function questions(k,all,old){const a=all.slice(0,5),o=old.find(q=>q.k!==k);return o?a.concat(o):all.slice(0,6)}
function rune(k){const s=S();if(!s||s.r[k])return;s.r[k]=1;X.save();X.goal()}

/* ---------- friends ---------- */
const mates=()=>{const id=X.party()?.pid;return id?X.others().filter(p=>p.presence.atlas.pid===id):[]},mate=k=>mates().some(p=>p.peer===k);
const emit=d=>X.emit('g2camp',d);
const wire=()=>{const s=S();return {tale:s.tale,trail:s.trail,r:s.r,k:s.k,op:s.op,t:s.t}};
/* b into a: the further one wins; d0 and old belong to each player alone */
function join(a,b,p=''){let n=0;for(const k in b){if(k==='d0'||k==='old'||k==='t'||k==='ask')continue;const v=b[k],w=a[k];if(v&&typeof v==='object'){if(!w||typeof w!=='object')a[k]={};n+=join(a[k],v,p+k+'.')}
  else if(typeof v==='number'){if(p==='tale.'&&(k==='ch'||k==='fin')&&v>(+w||0)&&hold())continue;if(v>(+w||0)){a[k]=v;n++}}else if(w==null){a[k]=v;n++}}return n}
/* my own film of the chapter's end plays before the next chapter begins */
function hold(){if(X.scene())return true;const g=X.tale(),G=X.view();const end=g&&/^Върни се/.test(g.txt)&&g.kind==='boss'&&G.L.id===g.land||G.L.id==='hub'&&idx()===6;if(!end)return false;if(!held)held=Date.now();return Date.now()-held<45000}
let pend=null;
function take(){if(!pend||!X.view()?.L)return;if(X.view().battleCam&&!pend.f)return;const b=pend.s,s=S(),i0=idx(),r=X.running();pend=null;const ch0=+b.tale?.ch||0;
 if(join(s,b)){const n=X.g2().dngAll||{};for(const [c,l] of [['c2','geo'],['c3','nature'],['c4','bel'],['c5','math']]){const o=s.tale[c];if(o&&o.d0==null&&(o.v||o.b))o.d0=n['d_'+l]||0}
  if(i0!==idx())held=0;X.save();if(r&&s.trail.d[r.id])X.win();const G=X.view(),L=G.L,g=X.tale();if(L.boss&&!L.ld.cave&&!G.battleCam&&(g?.land!==L.id||/^Върни се/.test(g.txt))){X.remove(L.boss);L.boss=null}X.goal()}
 if(ch0>(+s.tale.ch||0))pend={s:b};/* what was held back is tried again */}
function got(e){const d=e?.data;if(!coop()||!d||e.sameTab||!mate(e.peer)&&d.t!=='need')return;const G=X.view(),L=G?.L;if(!L)return;const nm=X.esc(String(X.others().find(p=>p.peer===e.peer)?.presence.atlas.n||'Приятел').slice(0,18));
 if(d.t==='slot'){const s=ST().clean(d.s);if(s){heard=JSON.stringify(d.s);pend={s}}}
 else if(d.t==='need'){sent=heard=''}
 else if(d.t==='talk'&&d.land===L.id){if(!free()||X.running())return;const n=L.npcs.find(n=>d.act==='boyan'?n.act==='boyan':n.nm===d.nm);if(!n)return;remote=1;try{d.act==='boyan'?X.boyan():X.person(n)}finally{remote=0}}
 else if(d.t==='adv'&&d.land===L.id){if(!free()||X.running())return;const q=X.adventure(d.id),n=q&&L.npcs.find(n=>n.nm===q.by);if(!n||S().trail.d[q.id])return;remote=1;try{X.start(q,n)}finally{remote=0}X.toast(`${q.ico} ${nm} започна: ${X.esc(q.n)}. Помагайте си!`,2600)}
 else if(d.t==='rune'&&d.land===L.id){if(!free()||X.running())return;const s=L.shrines.find(s=>s.k===d.k);if(!s||S().r[d.k])return;remote=1;try{X.read(s)}finally{remote=0}X.toast(`📜 ${nm} отвори руната. Прочетете я заедно.`,2600)}
 else if(d.t==='fwd'){const to=X.land(d.land)?d.land:null;if(to)ask={nm,to,t:Date.now(),n:6}}}
/* told by the game when I begin something; what a friend began is not told again */
const tell=d=>{if(coop()&&!remote&&mates().length)emit({...d,land:X.view().L.id})};
function together(dt){const js=JSON.stringify(wire());if(js!==sent&&js!==heard&&mates().length){sent=js;emit({t:'slot',s:wire()})}else if(js===heard)sent=js;
 const n=mates().length;if(n>need)emit({t:'need'});need=n;take();
 /* a friend goes on: come along, or stay */
 const G=X.view();let c=G.root.querySelector('.cpG');if(!ask){c?.remove();return}/* already there */if(ask.to===G.L.id&&(G.L.ld.cave||!G.goalP||Math.hypot(G.goalP.x-X.me().position.x,G.goalP.z-X.me().position.z)<40)){ask=null;c?.remove();return}/* a busy friend is not left behind: the wait starts when they are free */if(!free()&&Date.now()-(ask.t0=ask.t0||ask.t)<300000)ask.t=Date.now();if(Date.now()-ask.t>40000){ask=null;return}if(G.battleCam||X.scene())return;
 if(!c){c=document.createElement('div');c.className='gInv gPy cpG';c.setAttribute('role','status');c.innerHTML=`<b>${ask.nm} тръгва напред!</b><small class="pyN"></small><div><button type="button" class="gB" data-y="1">Идвам</button><button type="button" class="gB s">Оставам</button></div>`;c.onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;if(b.dataset.y&&!free())return X.toast('Първо довърши това, което правиш.');const to=ask?.to;ask=null;c.remove();if(b.dataset.y)forward(true,to)};G.root.append(c);X.snd('ok')}
 if(free()&&!X.running()){ask.n-=dt;c.querySelector('.pyN').textContent=`Тръгваш след ${Math.max(1,Math.ceil(ask.n))}…`;if(ask.n<=0){const to=ask.to;ask=null;c.remove();forward(true,to)}}else c.querySelector('.pyN').textContent='Ще тръгнеш, щом свършиш.'}

/* ---------- every half second ---------- */
function tick(dt){if(!on())return;const G=X.view();if(!G.L||!S())return;if(G0!==G){G0=G;seen=-1;CARD=null;WAITS=[];sent=heard='';held=0;pend=null;ask=null;need=0;far=0;lastL=G.L.id;G.root.classList.add('camp');if(coop())G.root.classList.add('campC')}
 tm+=dt;if(tm<.5)return;const d=tm;tm=0;const s=S();if(G.L.id!==s.land&&!G.L.ld.cave){s.land=G.L.id;s.t0=1}
 if(lastL!==G.L.id){lastL=G.L.id;/* whoever walks through a portal takes the others along */if(coop()&&Date.now()-went>9000)emit({t:'fwd',land:lastL})}
 if(coop())together(d);
 if(!X.g2().intro||!s.op)return;button();
 if(!free()||X.running()){far=0;return}far+=d;if(far<1.1)return;
 if(WAITS.length){far=0;WAITS.shift()();return}
 const i=idx();if(seen!==i&&far>2){const first=seen<0;seen=i;if(s.card!==i&&!s.tale.fin){s.card=i;X.save();far=0;if(!(first&&i===0&&s.tale.wave))chapter(i)}}}

const css=`#nkG.camp .gCar,#nkG.camp .gAtk,#nkG.camp .gFr,#nkG.camp .gOnl{display:none!important}
#nkG .cpN{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(150px,calc(env(safe-area-inset-bottom) + 150px));z-index:6;min-height:50px;padding:8px 24px;border-radius:26px;border:1.5px solid #fff3cf;background:linear-gradient(#ffe9ae,#e9be62);color:#1e273d;font:700 19px/1.2 Philosopher,Georgia,serif;box-shadow:0 5px 18px #0007;cursor:pointer;pointer-events:auto}
#nkG .cpC{max-width:480px;text-align:center}#nkG .cpC h2{margin:4px 0 10px;font-size:32px}#nkG .cpC p{font-size:18px;line-height:1.45;margin:0 0 12px}#nkG .cpW{font-weight:700;font-size:15px;color:#8a5a14}#nkG .cpR{font-size:15px!important;opacity:.75}#nkG .cpC .oB{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px}
#nkG .cpF{display:flex;gap:14px;align-items:center;text-align:left;margin:12px 0;padding:12px 14px;border-radius:14px;background:#0000000f}#nkG .cpF i{font-style:normal;font-size:44px;line-height:1}#nkG .cpF b{display:block;font-size:20px}#nkG .cpF span{font-size:16px;line-height:1.35}#nkG .cpH small{display:block;margin-top:4px;font-size:14px;opacity:.75}
#nkG .cpA .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:10px}#nkG .cpA .g div{padding:12px;border-radius:14px;background:#0000000f;text-align:center}#nkG .cpA .g i{font-style:normal;font-size:34px;display:block}#nkG .cpA .g b{display:block;font-size:16px}#nkG .cpA .g small{font-size:14px;line-height:1.3;display:block;margin-top:3px}#nkG .cpA .no{opacity:.45}#nkG .cpA .no b{font-size:14px}`;
window.nkCamp={init(x){if(!X){const s=document.createElement('style');s.textContent=css;document.head.append(s)}X=x;return this},on,coop,goal,may,way,locked,questions,rune,done,tick,got,tell,mate,album,forward,at,CH,
 runes:()=>S()?.r||{},land:()=>S()?.land||'hub',opened:()=>{const s=S();if(s&&!s.op){s.op=1;X.save()}},unopened:()=>!!S()&&!S().op,_:{row,idx,join,wire,FIND,hold,free,waits:()=>WAITS,take}};
})();
