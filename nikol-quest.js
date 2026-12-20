/* Missions, spellbook, item book, players board, regions map, and clickable top-bar pills.
   Story missions are led by guide characters in the 3D world (see nikol-world.js). */
{
const A=document.getElementById('nkApp'),api=()=>window.nkApi;
if(A&&window.nkApi){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const XP=n=>{try{window.nkAddXP?.(n)}catch(_){}},DING=n=>{try{window.nkDing?.(n)}catch(_){}},POP=t=>{try{window.nkPop?.(t)}catch(_){}};
const confetti=()=>{try{window.nkWorld?.lib?.confetti()}catch(_){}};
const lvl=xp=>Math.floor((xp||0)/100)+1;
const today=()=>api().today();
const ST=()=>{const s=api().S();s.cnt=s.cnt||{};s.qc=s.qc||{};s.qn=s.qn||{};if(!s.dc||s.dc.d!==today())s.dc={d:today(),c:{},got:{}};if(s.tok==null){s.tok=50;s.tokAll=50;s.tokXp=s.xp||0}return s};
const save=()=>api().save();
const tok=(n)=>{const s=ST();s.tok+=n;s.tokAll=(s.tokAll||0)+n;save();const p=A.querySelector('.nkTokP');if(p)p.textContent='🪙 '+s.tok};
const nm=()=>api().prof().n;

/* ---------- spells: unlocked by level, used in the Duel Arena ---------- */
const SPELLS=[
 {id:'spark',lore:'Първата искра на всеки магьосник. Малка, но никога не угасва!',i:'✨',n:'Искра',d:'10 щета',dmg:10,pip:0,lv:1,col:'#ffe066'},
 {id:'fire',lore:'Пламъкът, който пламва, щом знаеш отговора. Горещо!',i:'🔥',n:'Огнена топка',d:'25 щета',dmg:25,pip:2,lv:1,col:'#ff7a2a'},
 {id:'heal',lore:'Топла зелена светлина. Всеки верен отговор лекува и сърцето.',i:'💚',n:'Лечение',d:'+30 живот',heal:30,pip:3,lv:3,col:'#5be08a'},
 {id:'storm',lore:'Небето се разтърсва! Само ученици на ниво 5 смеят да го призоват.',i:'⚡',n:'Мълния',d:'40 щета',dmg:40,pip:4,lv:5,col:'#7fe0ff'},
 {id:'ward',lore:'Щит, изкован от всичко, което помниш. Нищо не минава през него.',i:'🛡️',n:'Щит на мъдростта',d:'спира следващата атака',ward:1,pip:2,lv:6,col:'#a8d8ff'},
 {id:'ice',lore:'Студено като трудна задача. Замразява врага на място!',i:'❄️',n:'Ледена стрела',d:'30 щета · замразява',dmg:30,freeze:1,pip:3,lv:8,col:'#bfefff'},
 {id:'stars',lore:'Хиляди падащи звезди. Казват, че само отличниците го виждат.',i:'🌠',n:'Звезден дъжд',d:'60 щета',dmg:60,pip:5,lv:10,col:'#ffd84a'},
 {id:'dragon',lore:'Древният дъх на Драконa на знанието. Легендата на Академията!',i:'🐲',n:'Драконов дъх',d:'80 щета',dmg:80,pip:5,lv:12,col:'#ff4a6a'}];
const spells=()=>SPELLS.filter(s=>s.lv<=lvl(api().S().xp));

/* ---------- regions ---------- */
const REG=()=>[{id:'academy',n:'Академията',i:'🏰',d:'Кулите на всички предмети, арената, магазинът и пещерата.'},...api().SUBS.map(s=>{const R=window.nkWorld?.realmOf?.(s.id)||{n:s.n},n=api().LES.filter(l=>l.s===s.id).length;return {id:s.id,n:R.n,i:s.i,cnt:n,d:n?`${s.n} · ${n} ${n===1?'урок':'урока'} · водач: ${R.gn||''}`:`${s.n} · скоро`}})];
const open=r=>r.id==='academy'||r.cnt>0;
/* ---------- realm mastery: stars in a realm give it a rank and a reward ---------- */
const RANK=[['🌱','Новак',0,0],['🥉','Бронзов пазител',34,25],['🥈','Сребърен пазител',67,50],['🥇','Златен пазител',100,100]];
const mastery=sid=>{const les=api().LES.filter(l=>l.s===sid),max=les.length*3,got=les.reduce((a,l)=>a+api().stars(l),0),pc=max?Math.round(got/max*100):0;let r=0;RANK.forEach((x,i)=>{if(pc>=x[2])r=i});return {got,max,pc,r,rank:RANK[r],next:RANK[r+1]}};
function checkRanks(){const s=ST();s.rm=s.rm||{};api().SUBS.forEach(sb=>{const m=mastery(sb.id);if(!m.max)return;const had=s.rm[sb.id]||0;if(m.r>had){s.rm[sb.id]=m.r;save();let g=0;for(let i=had+1;i<=m.r;i++)g+=RANK[i][3];tok(g);XP(10*(m.r-had));DING(4);toast(`${m.rank[0]} ${m.rank[1]} на „${window.nkWorld?.realmOf?.(sb.id)?.n||sb.n}“! +${g} 🪙`)}})}
const vis=s=>Object.keys(s.cnt||{}).filter(k=>k.startsWith('v_')).length;

/* ---------- story missions, led by the guides ---------- */
const Q=[
 {id:'q1',n:'Запознай се с Мъдрата сова',d:'Намери совата Мира на площада в Академията и я заговори.',g:'owl',t:{t:'npc',id:'owl'},ok:s=>s.cnt.talk>=1,rw:10,say:'Добре дошла в Академията! Аз съм Мира. Тук всяко знание е магия. Ще те водя от мисия към мисия.'},
 {id:'q2',n:'Първият урок',d:'Влез в една кула и мини урок докрай.',g:'owl',t:{t:'sub'},ok:s=>(s.cnt.lessons||0)>=1||Object.keys(s.log||{}).length>=1,rw:20,say:'Всяка кула е предмет. Влез в една и мини урок. Знанието е първата ти магия!'},
 {id:'q3',n:'Събирачка на монети',d:'Събери 5 златни монети в света.',g:'owl',t:null,ok:s=>(s.cnt.coins||0)>=5,rw:15,say:'Из Академията блестят монети. Събери 5. С тях пазаруваш в магазина.'},
 {id:'q4',n:'Първият дуел',d:'Победи Желатинко в Дуелната арена.',g:'bot',t:{t:'arena'},ok:s=>(s.cnt.duelR||0)>=1,rw:25,say:'Бип-буп! В арената вярният отговор изстрелва заклинание. Победи Желатинко!'},
 {id:'q5',n:'Дървото на паметта',d:'Направи един преговор при Дървото на паметта.',g:'owl',t:{t:'tree'},ok:s=>(s.cnt.rev||0)>=1,rw:20,say:'Мозъкът забравя, ако не повтаря. Дървото на паметта ще ти върне въпросите точно навреме.'},
 {id:'q6',n:'Нов облик',d:'Купи нещо от магазина.',g:'bot',t:{t:'shop'},ok:s=>(s.cnt.buy||0)>=1,rw:15,say:'Бип! Всеки магьосник заслужава стил. Купи нещо от магазина.'},
 {id:'q7',n:'Какво помня?',d:'Спомни си цял урок с „🧠 Какво помня?“ на някой урок.',g:'owl',t:{t:'sub'},ok:s=>(s.cnt.rc||0)>=1,rw:20,say:'Най-силната магия е да си спомниш без да гледаш. Опитай „Какво помня?“ в някой урок.'},
 {id:'q8',n:'Шампион на арената',d:'Победи и тримата противници в арената.',g:'bot',t:{t:'arena'},ok:s=>(s.cnt.duelWin||0)>=1||(s.bt?.wins||0)>=1,rw:50,say:'Ти си готова за истинско предизвикателство. Победи и тримата!'},
 {id:'q9',n:'Първото царство',d:'Влез в кулата на един предмет и разгледай неговото царство.',g:'owl',t:{t:'sub'},ok:s=>vis(s)>=1,rw:40,say:'Всяка кула е портал към цяло царство! Географията има планини и вулкан, природата има планети, а езикът е град от букви. Влез в една кула!'},
 {id:'q10',n:'Светещите олтари',d:'В царствата всеки урок е светещ олтар. Отвори 3 урока от олтарите.',g:'owl',t:{t:'sub'},ok:s=>(s.cnt.stone||0)>=3,rw:40,say:'Във всяко царство уроците стоят на светещи олтари. Застани до олтар и учи. Отвори три!'},
 {id:'q11',n:'Пътешественичка',d:'Посети 3 различни царства.',g:'bot',t:{t:'sub'},ok:s=>vis(s)>=3,rw:60,say:'Бип-бип! Царствата чакат. Посети три различни. С ездитно стигаш по-бързо!'},
 {id:'q12',n:'Пазителка на кристалите',d:'Събери 8 кристала.',g:'owl',t:{t:'cave'},ok:s=>Object.keys(s.cr||{}).length>=8,rw:100,say:'Всеки кристал е спомен за нещо велико, което си направила. Събери 8!'}];
const cur=()=>{const s=ST();return Q.find(q=>!s.qc[q.id])||null};
const done=q=>q&&q.ok(ST());
function claim(q){const s=ST();if(!q||s.qc[q.id]||!q.ok(s))return;s.qc[q.id]=today();save();tok(q.rw);XP(15);DING(4);confetti();POP(`📜 +${q.rw} 🪙`)}

/* ---------- daily missions ---------- */
const DPOOL=[
 {id:'xp',i:'⭐',n:'Спечели 50 XP',goal:50,v:s=>s.dxp?.[today()]||0},
 {id:'rev',i:'🧠',n:'Направи 1 преговор',goal:1},
 {id:'duelR',i:'⚔️',n:'Победи 2 противника в арената',goal:2},
 {id:'coins',i:'🪙',n:'Събери 5 монети в света',goal:5},
 {id:'rc',i:'💭',n:'Спомни си 1 урок („Какво помня?“)',goal:1},
 {id:'lessons',i:'📚',n:'Мини 1 урок',goal:1},
 {id:'right',i:'✅',n:'Отговори вярно на 10 въпроса',goal:10},
 {id:'wild',i:'👾',n:'Победи 2 чудовища в световете',goal:2},
 {id:'chest',i:'🧭',n:'Намери 1 съкровище',goal:1}];
const daily=()=>{const s=ST(),h=[...today()+api().who()].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7),pool=DPOOL.slice(),out=[];let x=h;while(out.length<3&&pool.length){x=(x*9301+49297)%233280;out.push(pool.splice(x%pool.length,1)[0])}return out.map(m=>({...m,have:m.v?m.v(s):(s.dc.c[m.id]||0)}))};
function bump(k,n=1){const s=ST();s.cnt[k]=(s.cnt[k]||0)+n;s.dc.c[k]=(s.dc.c[k]||0)+n;save();notify()}
function notify(){const s=ST(),q=cur();if(q&&q.ok(s)&&!s.qn[q.id]){s.qn[q.id]=1;save();toast(`📜 Мисията „${q.n}“ е изпълнена! Вземи наградата.`)}
 daily().forEach(m=>{if(m.have>=m.goal&&!s.dc.got['n'+m.id]){s.dc.got['n'+m.id]=1;save();toast(`${m.i} Дневна мисия: ${m.n} ✓`)}})}
function toast(t){const e=document.createElement('button');e.type='button';e.className='nkToast';e.textContent=t;e.onclick=()=>{e.remove();menu('quests')};document.body.append(e);DING(3);setTimeout(()=>e.remove(),4500)}
/* count lessons finished and right answers */
const oL=window.atlasOnLesson;window.atlasOnLesson=(k,sc,n)=>{oL?.(k,sc,n);if(!A.hidden){bump('lessons');if(sc)bump('right',sc)}};

/* ---------- the guides' words ---------- */
const NPC={owl:{n:'Мъдрата сова Мира',i:'🦉'},bot:{n:'Роботчето Звездичко',i:'🤖'}};
const TIPS=['Учи по малко всеки ден. 10 минути днес са по-добре от час веднъж седмично.','Затвори учебника и си кажи урока на глас. Така мозъкът запомня най-добре.','Смесвай предметите. Мозъкът става по-силен, когато превключва.','Сънят пази спомените. Повтори урока вечер преди лягане.','Обясни урока на някой вкъщи. Ако можеш да го обясниш, значи го знаеш.','Грешката е подарък: показва ти какво да научиш. Поправи я в „🩹 Поправи грешките“.'];
function talk(id){const s=ST(),q=cur(),g=NPC[id];bump('talk');
 if(q&&q.g===id&&q.ok(s))return {g,txt:`Браво, ${nm()}! Мисията „${q.n}“ е изпълнена. Ето наградата ти: ${q.rw} 🪙!`,btns:[['claim','Вземи наградата 🎁']]};
 if(q&&q.g===id)return {g,txt:q.say,btns:[['go','Покажи ми пътя ✨'],['menu','Всички мисии 📜']]};
 if(q)return {g,txt:`${TIPS[Math.floor(Math.random()*TIPS.length)]} А сега: ${NPC[q.g].n} има мисия за теб.`,btns:[['go','Покажи ми пътя ✨']]};
 return {g,txt:`Изпълни всички мисии, ${nm()}! Ти си истинска магьосница. ${TIPS[Math.floor(Math.random()*TIPS.length)]}`,btns:[['menu','Дневни мисии 📜']]}}
const target=()=>{const q=cur();if(!q)return null;if(q.ok(ST()))return {t:'npc',id:q.g};if(q.t?.t==='npc')return {t:'npc',id:q.g};return q.t?(q.t.t==='sub'?{t:'sub',id:nextSub()}:q.t):{t:'npc',id:q.g}};
const nextSub=()=>{const s=api().S(),l=api().LES.find(l=>!s.log?.[l.k])||api().LES[0];return l?.s};

/* ---------- the game menu ---------- */
let TAB='quests';
function menu(tab){TAB=tab||TAB;const s=ST(),lv=lvl(s.xp),box=document.querySelector('.nkMenu')||document.body.appendChild(Object.assign(document.createElement('div'),{className:'nkMenu'}));box.setAttribute('role','dialog');box.setAttribute('aria-label','Меню на играта');
 const tabs=[['quests','📜','Мисии'],['spells','✨','Заклинания'],['book','📖','Книга'],['players','👥','Играчи'],['map','🗺️','Карта'],['how','❓','Как се играе']];
 box.innerHTML=`<div class="w"><div class="hd"><span class="av">${esc(api().prof().i)}</span><span class="who"><b>${esc(nm())}</b><small>Ниво ${lv} · ${s.xp||0} XP · 🪙 ${s.tok}</small></span><button type="button" class="x" data-mx="1">✕</button></div>
 <div class="tabs" role="tablist">${tabs.map(([k,i,n])=>`<button type="button" role="tab" aria-selected="${k===TAB}" data-mt="${k}">${i} ${n}</button>`).join('')}</div><div class="bd">${body(TAB,s,lv)}</div></div>`;
 box.querySelector(`[data-mt="${TAB}"]`)?.focus()}
function body(t,s,lv){
 if(t==='quests'){const q=cur(),ds=daily(),all=ds.every(m=>m.have>=m.goal&&s.dc.got[m.id]);
  return `<h3>Голямата мисия</h3>${q?`<div class="mq${q.ok(s)?' ok':''}"><i>${NPC[q.g].i}</i><span><small>${esc(NPC[q.g].n)} · мисия ${Q.indexOf(q)+1} от ${Q.length}</small><b>${esc(q.n)}</b><p>${esc(q.d)}</p><em>Награда: ${q.rw} 🪙 + 15 XP</em></span><div>${q.ok(s)?`<button type="button" data-mclaim="1">Вземи наградата 🎁</button>`:`<button type="button" data-mgo="1">Покажи пътя ✨</button>`}</div></div>`:'<p class="mut">Всички големи мисии са изпълнени! 👑</p>'}
  <div class="qline">${Q.map(x=>`<i class="${s.qc[x.id]?'d':x===q?'c':''}" title="${esc(x.n)}">${s.qc[x.id]?'✓':Q.indexOf(x)+1}</i>`).join('')}</div>
  <h3>Дневни мисии <small>· нови всеки ден</small></h3>${ds.map(m=>{const ok=m.have>=m.goal,got=s.dc.got[m.id];return `<div class="md${ok?' ok':''}"><i>${m.i}</i><span><b>${esc(m.n)}</b><u><s style="width:${Math.min(100,m.have/m.goal*100)}%"></s></u><small>${Math.min(m.have,m.goal)} / ${m.goal}</small></span>${got?'<em>✓ 15 🪙</em>':ok?`<button type="button" data-mday="${m.id}">Вземи 15 🪙</button>`:''}</div>`}).join('')}
  <div class="chest${all&&!s.dc.got.chest?' on':''}"><i>${s.dc.got.chest?'🎉':'🎁'}</i><span><b>Сандък на деня</b><small>${s.dc.got.chest?'Отворен днес. Ела утре за нов!':'Изпълни трите дневни мисии и вземи наградите, за да го отвориш: 40 🪙'}</small></span>${all&&!s.dc.got.chest?'<button type="button" data-mchest="1">Отвори! 🗝️</button>':''}</div>`}
 if(t==='spells'){const S=api().S(),L=S.loot||{},nL=Object.values(L).reduce((a,b)=>a+b,0),RN={common:['Обикновени','#9aa0b0'],rare:['Редки','#3a8ad8'],epic:['Епични','#9a4ad8'],legend:['Легендарни','#e8a23a']},rc={};Object.entries(L).forEach(([k,n])=>{const r=k.split(':')[2];rc[r]=(rc[r]||0)+n});const nx=SPELLS.find(x=>x.lv>lv);
 return `<div class="spHero"><b>📖 Книгата на заклинанията</b><span>${spells().length} от ${SPELLS.length} заклинания са твои${nx?` · следващото идва на ниво ${nx.lv}: ${nx.i} ${esc(nx.n)}!`:' · Всички са твои! Ти си Архимаг! 🧙'}</span></div>
 <h3 class="spH">⚔️ В света (бий се в движение)</h3><div class="sg sgW"><div class="sc spW" style="--c:#9a7aff"><i>⚡</i><b>Мълния</b><small>Удари най-близкото чудовище. Всяко попадение зарежда 🔮.</small><em>клавиш F</em></div><div class="sc spW" style="--c:#ffd34e"><i>🌟</i><b>Заклинание на знанието</b><small>При пълна 🔮: отговори вярно и взриви всичко наоколо + лекува!</small><em>клавиш Q</em></div><div class="sc spW" style="--c:#cfd8ff"><i>💨</i><b>Вихрен скок</b><small>Отскочи напред и избегни удара.</small><em>клавиш R</em></div></div>
 <h3 class="spH">🃏 Карти за Дуелната арена</h3><div class="sg">${SPELLS.map((x,i)=>{const on=x.lv<=lv;return `<div class="sc${on?' on':' off'}" style="--c:${x.col};--d:${i*.08}s"><i>${on?x.i:'🔒'}</i><b>${esc(x.n)}</b><small>${esc(x.d)}</small><p class="lore">${on?esc(x.lore||''):'Още е запечатано… Учи и вдигай ниво, за да го отключиш!'}</p><em>${on?(x.pip?x.pip+' 🔮':'безплатна'):'🔓 Ниво '+x.lv}</em></div>`}).join('')}</div>
 <h3 class="spH">🎴 Колекция от карти на чудовища · ${nL}</h3><p class="mut">${nL?'Победените чудовища понякога пускат карта. Колкото по-рядка, толкова по-силно блести!':'Още нямаш карти. Победи чудовище в света и може да ти падне една!'}</p><div class="spR">${Object.entries(RN).map(([k,[n,c]])=>`<span style="--c:${c}"><b>${rc[k]||0}</b>${n}</span>`).join('')}</div>`}
 if(t==='book'){const W=window.nkWorld?.items?.()||[],own=W.filter(x=>s.inv?.[x.id]&&x.p),by=c=>own.filter(x=>x.c===c),les=api().LES;
  const sec=(h,arr,empty)=>`<h3>${h}</h3>${arr.length?`<div class="ib">${arr.map(x=>`<span class="${s.eq?.[x.c]===x.id?'on':''}">${x.v?`<i class="sw" style="background:${x.v}"></i>`:`<i>${x.i}</i>`}${esc(x.n)}</span>`).join('')}</div>`:`<p class="mut">${empty}</p>`}`;
  return `<h3>Изучени уроци</h3><div class="bl">${les.map(l=>{const g=s.log?.[l.k],st=g?(g.best/l.q>=1?3:g.best/l.q>=.75?2:1):0;return `<div class="${g?'':'off'}"><i>${esc(l.ico)}</i><span><b>${esc(l.n)}</b><small>${g?`${'★'.repeat(st)}${'☆'.repeat(3-st)} · най-добре ${g.best}/${l.q} · ${g.times} пъти`:'Още не е отворен'}</small></span><button type="button" data-mles="${esc(l.k)}">${g?'Пак':'Започни'}</button></div>`}).join('')}</div>
  ${sec('🐎 Ездитни',by('mount'),'Още нямаш ездитно. Купи метла или крилат кон в магазина, за да летиш по-бързо!')}${sec('🐾 Любимци',by('pet'),'Още нямаш любимец. Има ги в магазина.')}${sec('👘 Екипировка',['robe','hat','hair'].flatMap(by),'Носиш началните си дрехи. Новите са в магазина.')}${sec('🏡 Украса',by('decor'),'Украсата за Академията е в магазина.')}
  <h3>💎 Кристали</h3><p class="mut">${Object.keys(s.cr||{}).length} кристала. <button type="button" class="lnk" data-mcave="1">Към пещерата ›</button></p>`}
 if(t==='players'){const P=(window.nkPlayers?.()||[]).sort((a,b)=>(b.S.xp||0)-(a.S.xp||0));
  return `<p class="mut">Тук виждаш всички герои в Академията. Героите се срещат и в 3D света.</p><div class="pl">${P.map((p,i)=>{const S=p.S;return `<div class="${p.me?'me':''}"><em>${i+1}</em><i>${esc(p.p.i)}</i><span><b>${esc(p.p.n)}${p.me?' · ти':''}</b><small>Ниво ${lvl(S.xp)} · ${S.xp||0} XP · 💎 ${Object.keys(S.cr||{}).length} · 📜 ${Object.keys(S.qc||{}).length} · ⚔️ ${S.bt?.wins||0} победи</small></span></div>`}).join('')}</div>${P.length<2?'<p class="mut">Другият играч още не е влизал или не е поканен като редактор. Щом влезе, ще го видиш тук.</p>':''}`}
 if(t==='how')return HOW(s,lv);
 if(t==='map')return `<div class="rg">${REG().map(r=>{const o=open(r),m=r.id==='academy'?null:mastery(r.id);return `<div class="${o?'':'off'}"><i>${r.i}</i><span><b>${esc(r.n)}</b><small>${esc(r.d)}</small>${m&&m.max?`<u class="mb"><s style="width:${m.pc}%"></s></u><small>${m.rank[0]} ${esc(m.rank[1])} · ⭐ ${m.got}/${m.max}${m.next?` · до ${m.next[0]}: ${m.next[2]}% (+${m.next[3]} 🪙)`:' · майстор!'}</small>`:''}${o?'':`<em>🔒 Скоро ще има уроци тук</em>`}</span>${o?`<button type="button" data-mreg="${r.id}">Пътувай ›</button>`:''}</div>`}).join('')}</div><p class="mut">Всяко царство е посветено на един предмет и има свой водач. Ездитните те носят по-бързо.</p>`;
 return ''}
document.addEventListener('click',e=>{const b=e.target.closest('.nkMenu button');if(!b)return;const d=b.dataset;
 const close=()=>document.querySelector('.nkMenu')?.remove();
 if(d.mx){close();return}if(d.mt){menu(d.mt);return}
 if(d.mclaim){claim(cur());menu();return}
 if(d.mgo){close();const w=window.nkWorld;if(!document.getElementById('nkW'))w?.open('academy');else w?.beacon?.();return}
 if(d.mday){const s=ST();if(!s.dc.got[d.mday]){s.dc.got[d.mday]=1;save();tok(15);XP(10);DING(3)}menu();return}
 if(d.mchest){const s=ST();if(!s.dc.got.chest){s.dc.got.chest=1;save();tok(40);XP(20);confetti();POP('🎁 +40 🪙')}menu();return}
 if(d.mles){close();window.nkWorld?.close?.();window.nkWorld?.openLes?.(d.mles);return}
 if(d.mcave){close();window.nkWorld?.close?.();window.nkWorld?.cave();return}
 if(d.mreg){close();window.nkWorld?.close?.();window.nkWorld?.open(d.mreg);return}
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.nkMenu')){e.stopPropagation();document.querySelector('.nkMenu').remove()}},true);

/* ---------- how the game fits together ---------- */
function HOW(s,lv){const nx=SPELLS.find(x=>x.lv>lv);return `<p class="mut">Всичко в играта идва от ученето. Ето как се свързва.</p>
 <div class="how"><div><i>📖</i><b>1. Учиш</b><p>Всеки урок, преговор, „Какво помня?“ и дуел дава ⭐ XP. Верните отговори дават повече.</p></div>
 <div><i>🏅</i><b>2. Вдигаш ниво</b><p>На всеки 100 XP ново ниво. Сега си ниво ${lv}.${nx?` На ниво ${nx.lv} идва ${nx.i} ${esc(nx.n)}.`:''}</p></div>
 <div><i>✨</i><b>3. Нови заклинания</b><p>По-високото ниво отключва по-силни заклинания за Дуелната арена. Там вярната дума е магия.</p></div>
 <div><i>🪙</i><b>4. Печелиш жетони</b><p>1 🪙 на всеки 2 XP, 3 🪙 за всяка монета в световете, 15 🪙 за дневна мисия, 40 🪙 за сандъка, до 100 🪙 за голяма мисия и за нов кристал.</p></div>
 <div><i>🛍️</i><b>5. Пазаруваш</b><p>С жетоните купуваш мантии, шапки, любимци и ездитни. Ездитните те носят по-бързо из царствата.</p></div>
 <div><i>🏰</i><b>6. Владееш царства</b><p>Всеки предмет е царство. Звездите в уроците му те правят 🥉 Бронзов (34%), 🥈 Сребърен (67%) и 🥇 Златен (100%) пазител. Всеки ранг дава 25, 50 и 100 🪙.</p></div>
 <div><i>💎</i><b>7. Кристали</b><p>Големите успехи носят кристали: обикновени 20 🪙, редки 40 🪙, епични 70 🪙, легендарни 100 🪙.</p></div>
 <div><i>🧠</i><b>8. Паметта</b><p>Дървото на паметта ти връща въпросите след 1, 2, 4, 7, 14 и 30 дни. Така знанието остава завинаги.</p></div></div>
 <p class="mut">Съвет: една мисия, един урок и един преговор всеки ден пазят серията 🔥 и носят най-много награди.</p>`}

/* ---------- the top bar: every pill opens something ---------- */
const TITLES=['Новак','Ученичка','Откривателка','Отличничка','Звезда на класа','Гений','Легенда'];
function sheet(h){const b=document.querySelector('.nkSheet')||document.body.appendChild(Object.assign(document.createElement('div'),{className:'nkSheet'}));b.innerHTML=`<div class="w">${h}<button type="button" class="x" data-shx="1">Готово</button></div>`;b.onclick=e=>{if(e.target===b||e.target.closest('[data-shx]'))b.remove();const g=e.target.closest('[data-shgo]');if(g){b.remove();const v=g.dataset.shgo;if(v==='shop')window.nkWorld?.shop();else if(v==='world')window.nkWorld?.open('academy');else menu(v)}};b.querySelector('.x').focus()}
function pillClick(p){const s=ST(),lv=lvl(s.xp),t=p.textContent;
 if(p.classList.contains('nkTokP'))sheet(`<h2>🪙 ${s.tok} жетона</h2><p>Общо спечелени: ${s.tokAll||s.tok}</p><ul><li>1 🪙 за всеки 2 XP от уроци и игри</li><li>3 🪙 за всяка монета в Академията</li><li>15 🪙 за всяка дневна мисия, 40 🪙 за сандъка</li><li>10–100 🪙 за големите мисии</li><li>20–100 🪙 за всеки нов кристал</li></ul><div class="row"><button type="button" data-shgo="shop">🛍️ Магазин</button><button type="button" data-shgo="quests">📜 Мисии</button></div>`);
 else if(p.classList.contains('nkLvP')){const nx=SPELLS.find(x=>x.lv>lv);sheet(`<h2>🏅 Ниво ${lv} · ${esc(TITLES[Math.min(lv-1,6)])}</h2><div class="xpb"><u style="width:${(s.xp||0)%100}%"></u></div><p>${(s.xp||0)%100} / 100 XP до ниво ${lv+1}</p><div class="lad">${Array.from({length:12},(_,i)=>`<span class="${i+1<lv?'d':i+1===lv?'c':''}">${i+1}</span>`).join('')}</div>${nx?`<p>✨ На ниво ${nx.lv} отключваш заклинание <b>${nx.i} ${esc(nx.n)}</b>.</p>`:''}<div class="row"><button type="button" data-shgo="spells">✨ Заклинания</button><button type="button" data-shgo="map">🗺️ Карта</button></div>`)}
 else if(/🔥/.test(t)){const days=new Set(s.days||[]),dn=Math.floor(Date.parse(today())/864e5);sheet(`<h2>🔥 Серия: ${api().streak()} ${api().streak()===1?'ден':'дни'}</h2><p>Последните 14 дни. Всеки ден с урок или игра пали огънче.</p><div class="cal">${Array.from({length:14},(_,i)=>{const d=new Date((dn-13+i)*864e5).toISOString().slice(0,10);return `<span class="${days.has(d)?'on':''}${d===today()?' t':''}"><b>${days.has(d)?'🔥':'·'}</b><small>${+d.slice(8)}</small></span>`}).join('')}</div><p>${days.has(today())?'Днес вече учи. Браво! 🎉':'Днес още не си учила. Един урок пази серията!'}</p>`)}
 else if(/⭐/.test(t)){const les=api().LES;sheet(`<h2>⭐ ${les.reduce((a,l)=>a+api().stars(l),0)} от ${les.length*3} звезди</h2><div class="stl">${les.map(l=>`<div><span>${esc(l.ico)} ${esc(l.n)}</span><b>${'★'.repeat(api().stars(l))}${'☆'.repeat(3-api().stars(l))}</b></div>`).join('')}</div><p>3 звезди = всички въпроси верни в урока.</p>`)}
 else if(p.classList.contains('nkMenuP'))menu('quests')}
A.addEventListener('click',e=>{const p=e.target.closest('.nkTop .nkPill');if(!p)return;e.stopPropagation();pillClick(p)},true);
A.addEventListener('keydown',e=>{const p=e.target.closest?.('.nkTop .nkPill');if(p&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pillClick(p)}});
function deco(){const tp=A.querySelector('.nkTop');if(!tp)return;tp.querySelectorAll('.nkPill').forEach(p=>{if(!p.hasAttribute('tabindex')){p.tabIndex=0;p.setAttribute('role','button')}});
 if(!tp.querySelector('.nkMenuP')){const q=cur(),s=ST(),ready=(q&&q.ok(s))||daily().some(m=>m.have>=m.goal&&!s.dc.got[m.id]);tp.querySelector('.nkPill')?.insertAdjacentHTML('beforebegin',`<span class="nkPill nkMenuP${ready?' ready':''}" tabindex="0" role="button">📜 Меню</span>`)}
 const hi=A.querySelector('.nkHi');if(hi&&!A.querySelector('.nkQuestCard')){const q=cur(),s=ST();if(q)A.querySelector('.nkAcRow')?.insertAdjacentHTML('afterend',`<button type="button" class="nkQuestCard${q.ok(s)?' ok':''}" data-nkq="1"><i>${NPC[q.g].i}</i><span><small>Мисия ${Q.indexOf(q)+1} · ${esc(NPC[q.g].n)}</small><b>${esc(q.n)}</b><small>${q.ok(s)?'Изпълнена! Вземи наградата 🎁':esc(q.d)}</small></span><em>›</em></button>`)}}
A.addEventListener('click',e=>{if(e.target.closest('[data-nkq]')){e.stopPropagation();menu('quests')}},true);
const prev=window.nkAfter;window.nkAfter=()=>{try{prev?.()}catch(_){}try{deco()}catch(e){console.error(e)}setTimeout(()=>{try{if(!A.hidden)checkRanks()}catch(e){console.error(e)}},400)};
new MutationObserver(()=>{try{deco()}catch(_){}}).observe(A,{childList:true});
window.nkQuest={bump,cur,claim,talk,target,spells,SPELLS,REG,open,menu,NPC,lvl,mastery,RANK,checkRanks};
if(!A.hidden)try{deco()}catch(_){}
}
}
