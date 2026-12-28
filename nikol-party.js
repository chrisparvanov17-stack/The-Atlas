/* The party of game 2: up to four friends who stay together. When one of them starts a fight, a race, a sled race or a quiz,
   the others are taken along after a short countdown that they can stop; when the leader goes to another land, they follow.
   Nobody keeps a list: every player says in their own presence which party they are in (pid) and in what order they came (pj),
   so a lost connection or a reload cannot leave a broken party behind. The one who came first leads; if they leave, the next does.
   In a lobby, on a results card and on the friends' screen the party also chooses its next game.
   Only invitations, the choice of a game and "come to me" are messages of their own. */
(()=>{
let X=null,ME=null,G0=null,INV=null,HERE=null,TV=null,CARD=null,GAME=null,ASKED=new Map(),QUIET=new Map(),SEEN=new Set(),NO=new Set(),acted=0,rest=0;
const M=new Map(),FW=new Map();/* members by connection; their fights */
const MAX=4,AWAY=20000,ALONE=60000,IDLE=60000,KEEP=30*60000,KEY='nkG.party';
const css=`#nkG .gInv .pyN{display:block;font-size:13px;font-weight:700;color:#ffe08a;min-height:17px}#nkG .gInv.gPy{border-color:#ffcf4a}
#nkG .gOnl .py{background:#c9891c;color:#fff;border:0;border-radius:10px;padding:6px 9px;font:800 12px/1.2 inherit;font-family:inherit;cursor:pointer;min-height:32px}#nkG .gOnl .r.in b{color:#ffe08a}
#nkG .pyB{background:#fff3cf;border:2px solid #d8a83c;border-radius:14px;padding:10px 12px;margin:0 0 12px;color:#2a2340}#nkG .pyB h4{margin:0 0 6px}#nkG .pyB p{margin:4px 0;font-size:15px;line-height:1.35}
#nkG .pyB .m{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px solid #e6cf95;font-weight:700}#nkG .pyB .m small{display:block;font-weight:600;opacity:.75}#nkG .pyB .gB{min-height:38px;padding:5px 12px;font-size:14px}#nkG .pyB .bs{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
#nkG .pyS{margin:10px 0 0}#nkG .pyS b{display:block;font-size:15px;margin:0 0 6px}#nkG .pyS p{margin:6px 0 0;font-size:14px;line-height:1.35}#nkG .pyG{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:7px}#nkG .pyG button{border:2px solid #d9c08a;background:#fff6df;color:#2a2340;border-radius:12px;min-height:44px;padding:5px 6px;font:700 14px/1.2 system-ui,sans-serif;cursor:pointer}#nkG .pyG button small{display:block;font-weight:600;font-size:12px;color:#8a3a1c}#nkG .pyG button.w{border-color:#c9891c;background:#ffe9ae}`;
const now=()=>Date.now(),nm=n=>String(n||'Приятел').slice(0,18),G=()=>X.G(),at=p=>p.presence.atlas,okId=v=>typeof v==='string'&&/^[a-z0-9]{6,12}$/.test(v);
const live=(id=ME?.id)=>id?X.others().filter(p=>at(p).pid===id):[],has=k=>!!ME&&M.has(k),size=()=>M.size+1;
const send=d=>X.emit('g2party',d);
/* a player may be taken along only when nothing else is open */
const free=()=>{const g=G();return !!g?.L&&!g.busy&&!g.battleCam&&!g.coop&&!g.root.matches('.bdOn,.inHome')&&!g.root.querySelector('.gOv,.gTalk')};
const awake=()=>now()-acted<IDLE&&!document.hidden;

/* ---------- who is in the party ---------- */
const keep=()=>{try{ME?sessionStorage.setItem(KEY,JSON.stringify({id:ME.id,pj:ME.pj,who:X.who(),t:now()})):sessionStorage.removeItem(KEY)}catch(e){}};
function restore(){try{const s=JSON.parse(sessionStorage.getItem(KEY)||'null');if(s&&okId(s.id)&&s.who===X.who()&&now()-s.t<KEEP)enter(s.id,+s.pj||1)}catch(e){}}
function enter(id,pj){ME={id,pj,had:0,t:now(),ll:null,lk:null};M.clear();FW.clear();TV=HERE=null;keep()}
function drop(){ME=null;JOB=null;WANT.clear();M.clear();FW.clear();TV=HERE=null;shutCard();keep();X.redraw()}
function leave(){if(!ME)return;drop();X.toast('🚪 Излезе от отбора.')}
/* [connection, order, live?], the leader first */
const order=()=>[{k:X.myKey(),pj:ME.pj,me:1},...[...M].map(([k,m])=>({k,pj:m.pj,m}))].sort((a,b)=>a.pj-b.pj||(a.k<b.k?-1:1));
const lead=()=>ME?order()[0]:null;
function members(){const on=live(),here=new Set(on.map(p=>p.peer));
 for(const p of on){const a=at(p),was=M.get(p.peer),m={n:nm(a.n),i:String(a.i||'').slice(0,4),lv:+a.lv||1,who:a.who,land:a.land,pj:Number.isFinite(+a.pj)?+a.pj:99,t:now()};
  if(!was){let back=0;for(const [k,o] of M)if(!here.has(k)&&o.who&&o.who===m.who){M.delete(k);back=1}if(!back&&ME.had!==0||!back&&ME.pj===1){X.toast(`🤝 ${X.esc(m.n)} е в отбора!`,2600);X.snd('ok')}}
  M.set(p.peer,m)}
 if(on.length)ME.had=1;
 const all=new Map(X.others().map(p=>[p.peer,p]));
 for(const [k,m] of M){if(here.has(k))continue;const p=all.get(k),left=p&&at(p).pid!==ME.id;if(left||now()-m.t>AWAY){M.delete(k);X.toast(left?`🚪 ${X.esc(m.n)} излезе от отбора.`:`📴 ${X.esc(m.n)} загуби връзка с отбора.`,2600)}}
 if(M.size)ME.t=now();
 /* two friends can accept the last place at the same moment */
 if(order().findIndex(o=>o.me)>=MAX){drop();X.toast('Отборът вече е пълен: най-много 4 приятели.',3000);return}
 if(!M.size&&!X.camp?.()&&(ME.had&&!ME.back||now()-ME.t>ALONE)){const h=ME.had;drop();if(h)X.toast('Отборът се разпусна.')}}

/* ---------- inviting ---------- */
function invite(k){const p=X.others().find(p=>p.peer===k);if(!p)return;const n=X.esc(nm(at(p).n));if(at(p).pid===undefined){X.toast(`${n} играе със стара версия. Нека опресни страницата.`,3600);return}
 if(ME&&size()>=MAX){X.toast('Отборът е пълен: най-много 4 приятели.');return}if(now()-(ASKED.get(k)||0)<10000)return;
 if(!ME)enter(Math.random().toString(36).slice(2,10).padEnd(8,'0'),1);ME.t=now();ASKED.set(k,now());send({t:'ask',to:k,id:ME.id,n:nm(X.name())});X.toast(`🤝 Покани ${n} в отбора.`)}
function accept(){const v=INV;INV=null;if(!v)return;const on=live(v.id);if(!on.length){X.toast('Този отбор вече го няма.');return}if(on.length>=MAX){X.toast('Отборът вече е пълен: най-много 4 приятели.');return}
 enter(v.id,Math.max(...on.map(p=>+at(p).pj||1))+1);members();X.snd('win');X.toast('🤝 Вече сте отбор! Битките и игрите започват заедно.',3600);X.redraw()}
function got(e){const d=e?.data,me=X.myKey();if(!d||e.sameTab||!me||!G()?.root)return;
 if(d.t==='ask'){if(d.to!==me||!okId(d.id)||d.id===ME?.id||now()<(QUIET.get(e.peer)||0))return;QUIET.set(e.peer,now()+8000);INV={id:d.id,k:e.peer,n:nm(d.n),t:now()};tick()}
 else if(d.t==='no'){if(d.to===me&&d.id===ME?.id&&ASKED.has(e.peer)){ASKED.delete(e.peer);X.toast(`${X.esc(nm(X.others().find(p=>p.peer===e.peer)?.presence.atlas.n))} не може сега.`)}}
 else if(d.t==='next')next(e.peer,d);
 else if(d.t==='want'&&GAMES[d.g]&&near(e.peer)){WANT.set(e.peer,d.g);X.toast(`${GAMES[d.g][0]} ${X.esc(nm(X.others().find(p=>p.peer===e.peer)?.presence.atlas.n))} предлага: ${GAMES[d.g][1]}`,2600);fill()}
 else if(d.t==='here'&&d.id===ME?.id&&has(e.peer)){HERE={k:e.peer,t:now()};tick()}}
function gather(){if(!ME||!M.size)return;if(now()-rest<8000){X.toast('Отборът вече е повикан.');return}rest=now();send({t:'here',id:ME.id});X.toast('📣 Повика отбора при теб.')}

/* ---------- the next game, chosen together ---------- */
const GAMES={race:['🏁','Състезание'],sled:['🛷','Шейни'],quiz:['🎤','Куиз'],fight:['⚔️','Битка']};
let LOB=null,NEXT=null,JOB=null;const WANT=new Map();
/* somebody I am with now, or was with a moment ago: in the party, or in the same lobby or results card */
const near=k=>has(k)||!!LOB&&(LOB.el.isConnected||now()-LOB.t<60000)&&LOB.api.players.some(p=>p.k===k);
const grid=(att,skip)=>`<div class="pyG">${Object.entries(GAMES).filter(([k])=>k!==skip).map(([k,[i,n]])=>{const w=[...WANT].filter(([p,g])=>g===k&&(p==='me'||near(p))).map(([p])=>p==='me'?'ти':nm(X.others().find(o=>o.peer===p)?.presence.atlas.n));return `<button type="button" ${att}="${k}" class="${w.length?'w':''}">${i} ${n}${w.length?`<small>✋ ${X.esc(w.join(', '))}</small>`:''}</button>`}).join('')}</div>`;
/* a lobby or a results card gives an empty box. api: game, host, players [{k,n}], close() (the host's closes the lobby for everybody) */
function lobby(el,api){if(!el||!api||!X)return;const pl=(api.players||[]).filter(p=>p.k===X.myKey()||X.others().some(o=>o.peer===p.k));LOB={el,api:{game:'race',...api,players:pl},t:now()};el.classList.add('pyS');el.onclick=ev=>{ev.stopPropagation();const d=ev.target.closest('button')?.dataset;if(!d||LOB?.el!==el)return;if(d.pj){LOB.api.close?.()}else if(GAMES[d.pn]){if(LOB.api.host)pick(d.pn,LOB.api);else{WANT.set('me',d.pn);send({t:'want',g:d.pn});fill();X.toast('✋ Предложи следващата игра.')}}};fill()}
function fill(){if(!LOB?.el.isConnected)return;LOB.t=now();const {el,api}=LOB,nx=NEXT&&now()-NEXT.t<60000&&NEXT.el===el?NEXT:null;let h='';
 if(nx)h=`<b>${GAMES[nx.g][0]} ${X.esc(nx.n)} започна: ${GAMES[nx.g][1]}</b><button type="button" class="gB" data-pj="1">Идвам ›</button>`;
 else if(api.players.length>1)h=`<b>${api.host?'Или изберете друга игра:':'Предложи следващата игра:'}</b>${grid('data-pn',api.game)}`;
 if(el._h!==h){el._h=h;el.innerHTML=h}}
/* everyone who is here becomes one party, then the chosen game opens for all */
function pick(g,api){if(!GAMES[g]||JOB)return;if(X.nb()){X.toast('Първо вземи първата си руна, после играйте заедно.');return}const me=X.myKey();if(!ME)enter(Math.random().toString(36).slice(2,10).padEnd(8,'0'),1);
 const ks=(api?.players||[]).map(p=>p.k).filter(k=>k!==me&&!M.has(k)).slice(0,MAX-size()),all=[...M.keys(),...ks];ME.t=now();WANT.clear();NEXT=null;send({t:'next',id:ME.id,g,n:nm(X.name()),ks,pj:Math.max(...order().map(o=>o.pj))+1});JOB={g,all,t:now()};api?.close?.()}
function next(k,d){if(!GAMES[d.g]||!okId(d.id)||!near(k))return;const me=X.myKey(),i=Array.isArray(d.ks)?d.ks.indexOf(me):-1;
 if(ME?.id!==d.id){if(i<0||i>=MAX)return;enter(d.id,clamp(+d.pj||2,2,1e6)+i);ME.had=0;members();X.toast('🤝 Вече сте отбор! Битките и игрите започват заедно.',3000)}
 WANT.clear();NEXT={k,g:d.g,n:nm(d.n),t:now()};if(LOB?.el.isConnected&&LOB.api.close&&!LOB.api.host){NEXT.el=LOB.el;fill()}else X.toast(`${GAMES[d.g][0]} ${X.esc(NEXT.n)} започва: ${GAMES[d.g][1]}!`,2600)}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* start when every friend's game says that it is in the party, or after a few seconds without the missing ones */
function job(){const j=JOB,n=now();if(!j)return;if(n-j.t>12000){JOB=null;return}if(!free()||n-j.t<900||n-j.t<4500&&!j.all.every(k=>M.has(k)))return;JOB=null;X.start(j.g)}

/* ---------- the card with the countdown ---------- */
const shutCard=()=>{CARD?.el.remove();CARD=null};
function card(o){shutCard();const el=document.createElement('div');el.className='gInv gPy';el.setAttribute('role','status');el.innerHTML=`<b>${o.h}</b><span>${o.p}</span><small class="pyN"></small><div><button type="button" class="gB" data-py="go">${o.go}</button><button type="button" class="gB s" data-py="no">${o.stop||'Не сега'}</button></div>`;G().root.append(el);X.snd('open');
 const c=CARD={...o,el,left:o.auto||0,t:now()};el.onclick=ev=>{ev.stopPropagation();const b=ev.target.closest('[data-py]');if(!b||CARD!==c)return;if(b.dataset.py==='no'){shutCard();o.no?.()}else if(o.any||free()){shutCard();o.yes()}else X.toast('Първо довърши това, което правиш.')};count(c,c.el,0)}
/* counts only while the player is free and awake; otherwise the button still works */
function count(c,el,dt){const n=el.querySelector('.pyN');if(!c.auto||!awake()){n.textContent='';c.left=c.auto||0;return false}if(!free()){c.left=c.auto;n.textContent='Ще тръгнеш, щом свършиш.';return false}c.left-=dt;n.textContent=`Тръгваш след ${Math.max(1,Math.ceil(c.left))}…`;return c.left<=0}
/* what the party is doing now, the most important first */
function wish(){const g=G(),L=g.L.id,n=now();
 if(INV){if(n-INV.t>45000)INV=null;else return {key:'inv'+INV.id,any:1,h:`🤝 ${X.esc(INV.n)} те кани в отбор!`,p:ME&&M.size?'Ще излезеш от сегашния си отбор.':'Битките и игрите започват заедно.',go:'🤝 Приемам',yes:accept,no(){const v=INV;INV=null;if(v){QUIET.set(v.k,now()+60000);send({t:'no',to:v.k,id:v.id})}}}}
 if(!ME)return null;
 for(const [fid,f] of FW){if(n-f.t>12000||!has(f.k)){FW.delete(fid);continue}if(NO.has(fid)||f.full)continue;const same=f.land===L,follow=TV?.land===f.land||NEXT?.k===f.k&&n-NEXT.t<60000,ld=X.land(f.land);if(!ld)continue;
  return {key:'f'+fid,h:`⚔️ ${X.esc(M.get(f.k).n)} се бие с ${X.esc(f.nm)}!`,p:same?'Отборът влиза в битката.':`Битката е в ${ld.i} ${X.esc(ld.n)}.`,auto:same||follow?4:0,go:'⚔️ Влизам',ok:()=>FW.has(fid)&&!FW.get(fid).full,yes(){NO.add(fid);if(follow)TV=null;X.joinFight(fid)},no(){NO.add(fid);X.noPull(fid)}}}
 if(HERE){const m=M.get(HERE.k),k=HERE.k,t=HERE.t,done=()=>{if(HERE?.t===t)HERE=null};if(!m||n-t>40000)HERE=null;else return {key:'h'+t,h:`📣 ${X.esc(m.n)} събира отбора!`,p:'Ела при своя приятел.',auto:5,go:'🌀 Отивам',ok:()=>!!HERE,yes(){done();TV=null;X.goPeer(k)},no:done}}
 if(TV){const ld=X.land(TV.land),m=M.get(TV.k),v=TV,done=()=>{if(TV===v)TV=null};if(!ld||!m||TV.land===L)TV=null;else if(X.locked(ld)){TV=null;X.toast(`🔒 Отборът влезе в ${X.esc(ld.n)}. Мястото се отваря, щом научиш 1 урок от тази земя с ★★.`,4200)}
  else return {key:'t'+TV.land,h:`🌀 Отборът отива: ${ld.i} ${X.esc(ld.n)}`,p:`${X.esc(m.n)} води.`,auto:6,go:'🌀 С тях съм',stop:'Оставам тук',ok:()=>TV===v,yes(){done();X.travel(v.land)},no:done}}
 return null}
/* the leader went to another land */
function follow(){/* in the journey the group is asked by nikol-camp.js */if(X.camp?.())return;const l=lead();if(!l||l.me){ME.ll=null;ME.lk=null;TV=null;return}const m=l.m;if(now()-m.t>1500||!m.land)return;
 if(ME.lk!==l.k){const first=!ME.lk;ME.lk=l.k;ME.ll=m.land;if(!first)return;if(m.land!==G().L.id)TV={land:m.land,k:l.k};return}
 if(m.land!==ME.ll){ME.ll=m.land;TV=m.land!==G().L.id?{land:m.land,k:l.k}:null}}
let last=0;
function tick(){const g=G();if(!g?.L||!X.myKey())return;const n=now(),dt=Math.min(1.2,(n-last)/1000);last=n;
 if(G0!==g){G0=g;if(CARD)CARD=null;GAME=null;if(!ME)restore();if(ME){ME.t=n;ME.back=1;setTimeout(()=>{if(ME)ME.back=0},AWAY)}}
 if(ME){members();if(ME){follow();if(n-(ME.kt||0)>10000){ME.kt=n;keep()}}}
 job();fill();
 if(GAME){const a=GAME;if(!a.el.isConnected)GAME=null;else if(count(a,a.el,dt)){GAME=null;a.el.querySelector('[data-iv="go"]')?.click()}}
 if(CARD&&!CARD.el.isConnected)CARD=null;
 if(g.battleCam||g.root.matches('.racing,.quizzing,.sledding')){if(CARD)shutCard();return}
 const w=wish();if(CARD&&(!w||w.key!==CARD.key)){if(w||CARD.key[0]!=='i')shutCard()}
 if(!w)return;if(CARD){if(count(CARD,CARD.el,dt)){const c=CARD;shutCard();c.yes()}return}
 if(!g.root.querySelector('.gInv,.gCallIn')&&(w.any||free()))card(w)}

/* ---------- fights: called for every message about a fight. True when it is the party's, so no other notice is shown ---------- */
function fight(d,k){if(!has(k)||typeof d.fid!=='string')return false;const p=Array.isArray(d.party)?d.party:[];if(p.some(q=>q?.k===X.myKey()))return true;FW.set(d.fid,{k,land:d.land,nm:String(d.nm||'чудовище').slice(0,30),full:p.length>=MAX,t:now()});return true}
const over=fid=>FW.delete(fid);

/* ---------- races, sleds and quizzes: the game's own invitation, for the party only, accepted by itself ---------- */
const out=d=>d?.t==='ask'&&ME&&M.size?{...d,pt:ME.id}:d;
let P=null;
function hook(){const el=G()?.root.querySelector('.gInv:not(.gPy)'),p=P;if(!el||el.py||!p||!el.querySelector('[data-iv="go"]'))return;el.py=1;const s=document.createElement('small');s.className='pyN';el.insertBefore(s,el.lastElementChild);
 el.addEventListener('click',e=>{const b=e.target.closest('[data-iv]');if(b)setTimeout(()=>{if(b.dataset.iv==='no'||!el.isConnected)SEEN.add(p.key)},0)},true);shutCard();GAME={el,auto:SEEN.has(p.key)?0:4,left:4};count(GAME,el,0)}
function game(topic,e,pass){const d=e?.data;if(!d||e.sameTab||!pass)return pass?.(e);if(d.t==='ask'&&d.pt&&d.pt!==ME?.id)return;if(!has(e.peer))return pass(e);
 if(d.t==='ask'){P={key:topic+':'+d.id,id:d.id,k:e.peer,e};/* a new invitation takes the place of the party's own card */shutCard();pass(e);hook();return}
 if(P&&P.k===e.peer&&P.key===topic+':'+d.id){if(d.t==='lob'){/* I was busy when the invitation came: the lobby is still open */if(!SEEN.has(P.key)&&free()&&!G().root.querySelector('.gInv:not(.gPy)')){pass(P.e);hook()}}
  else if(d.t==='end'||d.t==='go'){P=null;if(GAME){GAME.el.remove();GAME=null}}}
 pass(e)}

/* ---------- what is shown ---------- */
const where=(m,L)=>{const ld=X.land(m.land);return m.land===L?'до теб':ld?`${ld.i} ${X.esc(ld.n)}`:'в менюто'};
/* the box on top of the friends' screen */
function box(){const L=G()?.L?.id;if(!ME||!M.size)return `<div class="pyB"><h4>🤝 Играйте в отбор</h4><p>${X.others().length?'Покани до трима приятели. После битките, състезанията и куизовете започват за всички заедно.':'Щом приятел влезе в играта, ще можеш да го поканиш тук.'}</p>${X.others().map(p=>`<div class="m"><span>🟢 ${X.esc(nm(at(p).n))}<small>ниво ${+at(p).lv||1}</small></span>${btn(p.peer)}</div>`).join('')}</div>`;
 const o=order();return `<div class="pyB"><h4>🤝 Твоят отбор (${size()} от ${MAX})</h4>${o.map((q,i)=>`<div class="m"><span>${i?'🤝':'👑'} ${q.me?'Ти':X.esc(q.m.n)}<small>${i?'':'води отбора'}${q.me?'':`${i?'':' · '}${where(q.m,L)}`}</small></span>${q.me?'':`<button type="button" class="gB s" data-pg="${X.esc(q.k)}">🌀 Иди при</button>`}</div>`).join('')}<div class="pyS"><b>Какво играем заедно?</b>${grid('data-ps')}</div>${size()<MAX?X.others().filter(p=>!M.has(p.peer)).map(p=>`<div class="m"><span>🟢 ${X.esc(nm(at(p).n))}</span>${btn(p.peer)}</div>`).join(''):''}<div class="bs"><button type="button" class="gB" data-ph1="1">📣 Събери отбора</button><button type="button" class="gB s" data-pl="1">🚪 Излез от отбора</button></div></div>`}
const btn=k=>now()-(ASKED.get(k)||0)<10000?'<small>⏳ поканен</small>':`<button type="button" class="gB" data-pi="${X.esc(k)}">🤝 Покани</button>`;
/* a press inside that box. Returns 'close' when the screen should close */
function press(d){if(d.pi){invite(d.pi);return 'draw'}if(GAMES[d.ps]){pick(d.ps);return 'close'}if(d.pl){leave();return 'draw'}if(d.ph1){gather();return 'close'}if(d.pg){setTimeout(()=>X.goPeer(d.pg),60);return 'close'}}
const line=()=>ME&&M.size?`🤝 Отбор: ${size()} от ${MAX}`:'🤝 Направи отбор';
const badge=k=>!has(k)?'':lead()?.k===k?'👑 ':'🤝 ';
window.nkParty={init(x){X=x;const s=document.createElement('style');s.textContent=css;document.head.append(s);acted=now();for(const t of['pointerdown','keydown','touchstart'])addEventListener(t,e=>{if(e.isTrusted||window.__pyT)acted=now()},true);setInterval(()=>{try{tick()}catch(e){console.error(e)}},500);return this},
 count:()=>ME?size():1,got,game,out,lobby,pick,fight,over,has,box,press,line,badge,invite,leave,wire:()=>({pid:ME?.id||'',pj:ME?.pj||0}),_s:()=>({ME,M,FW,TV,HERE,INV,CARD,GAME,P,LOB,NEXT,JOB,WANT,lead:lead()})};
})();
