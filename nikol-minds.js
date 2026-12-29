/* The Arena of minds: duels by topic against eight opponents or a friend, and a knowledge rating for every topic. window.nkMinds, `MI` in nikol-game.js.
   The duel itself is nikol-arena.js; this file only chooses the questions, the opponent and what is written down after it.
   A rating is an Elo number that moves with every answered question, by how hard the question was. It says how much somebody knows about a topic; it is not an IQ.
   A reached title is never taken back. Saved in g2.mn = {r:{topic:rating}, b:{topic:best title}, f:{topic:opponents beaten}, s:{topic:[last questions]}, a:{topic:answered}}. */
(()=>{'use strict';
let X=null;const Q=()=>window.nkMindQ||{},START=1000,DIFF=[0,900,1150,1400],R=8;
const TOP={geo:['🧭','Светът','Градове, реки, граници'],hist:['🏛️','Историята','Царе, битки, открития'],sci:['🔭','Природа и космос','От атома до звездите'],word:['🪶','Думи и книги','Език, автори, герои'],art:['🎻','Изкуството','Картини, музика, сгради'],log:['♟️','Логика','Редици, загадки, числа'],les:['🔮','Моите руни','Само научените уроци']};
const RK=[[0,'Новак'],[1040,'Търсач'],[1100,'Познавач'],[1180,'Майстор'],[1270,'Мъдрец'],[1370,'Легенда']];
/* h: the body in the arena (a hero of the game); s: how much the opponent knows, on the same scale as the players */
const FOES=[
{n:'Тодор, пазачът',h:'classic',s:850,a:'Двайсет години пазя тази врата. Знаеш ли колко хора съм чул да казват „ще се върна“?',w:'Влизай. И направи нещо, което аз не посмях: иди докрай.',l:'Още е рано. Вратата няма да избяга, и аз също.'},
{n:'Рада, картографката',h:'rogue_hooded',s:950,a:'На моята карта има едно празно място. Който ме победи, ще разбере защо го оставих празно.',w:'Там беше домът ми. Нарисувай нещо на негово място, когато го намериш.',l:'Обърка посоката. Случва се и на мен, всеки ден.'},
{n:'Вълко Белега',h:'barbarian',s:1040,a:'Всички питат за белега. Никой не пита кой ме измъкна.',w:'Брат ми ме измъкна. Аз се върнах сам. Сега знаеш повече от повечето.',l:'Биеш се честно. Това се учи най-трудно, другото ще дойде.'},
{n:'Ирина, алхимичката',h:'witch',s:1130,a:'Сварих лек срещу спомени. Действа. Това е най-лошото, което съм правила.',w:'Изпих го веднъж. Не знам какво загубих. Само че вечер слагам две чаши на масата.',l:'Грешката е само опит с неудобен резултат. Пак.'},
{n:'Асен Монетата',h:'ninja',s:1210,a:'Залагам, че ще сбъркаш на третия въпрос. Ако спечеля, ми дължиш една истина.',w:'Добре, моята истина: монетата има две еднакви страни. И досега губех нарочно.',l:'Е? Каква е твоята истина? Не бързай. Ще почакам.'},
{n:'Теодора от архива',h:'mage',s:1290,a:'В моя архив има страница, изрязана с нож. Познавам почерка на ножа.',w:'Изрязах я аз. Понякога пазиш някого, като мълчиш. Понякога само така си мислиш.',l:'Последния ред не го чете никой. А отговорът винаги е там.'},
{n:'Безименният вестител',h:'rogue_hooded',s:1370,a:'Нося писмо, което закъсня с една нощ. Нека видя дали си човекът, на когото да го дам.',w:'Писмото е празно. Който го прати, вече не помнеше какво иска да каже. Затова тичам толкова бързо.',l:'Не си ти. Или още не си.'},
{n:'Съдията',h:'shadowknight',s:1470,a:'Тук няма победени. Има хора, които знаят къде свършва знанието им. Покажи ми твоя край.',w:'Стигна по-далеч от мен. Не го казвам за утеха. Аз не утешавам.',l:'Това е границата ти днес. Днес, казах.'}];
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=n=>Math.floor(Math.random()*n),mix=a=>{a=[...a];for(let i=a.length;i-->1;){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const S=()=>{const g=X.g2(),s=g.mn||(g.mn={});for(const k of 'rbfsa')s[k]=s[k]||{};return s};
const rate=t=>Math.round(+S().r[t]||START),ti=r=>RK.reduce((a,x,i)=>r>=x[0]?i:a,0),title=t=>S().a[t]?RK[Math.max(ti(rate(t)),S().b[t]|0)][1]:'';
const chance=(r,d)=>1/(1+10**((d-r)/400)),/* four answers: a quarter comes from guessing */know=(r,d)=>.25+.75*chance(r,d);

/* ---------- logic: made anew every time ---------- */
const opts=(v,near)=>{const o=[v];for(const x of mix(near))if(o.length<4&&x!==v&&!o.includes(x)&&x>=0)o.push(x);for(let i=1;o.length<4;i++)if(!o.includes(v+i*3))o.push(v+i*3);return o.map(String)};
const row=(a,why,near)=>{const v=a.pop();return [`Кое число следва?  ${a.join(',  ')},  …`,opts(v,near||[v+1,v-1,v+2,v-2,v+10]),why]};
const LOG=[null,[
 ()=>{const a=2+rnd(9),d=3+rnd(7);return row([0,1,2,3,4].map(i=>a+i*d),`Всеки път прибавяме ${d}.`)},
 ()=>{const a=2+rnd(4);return row([0,1,2,3,4].map(i=>a*2**i),'Всяко число е два пъти по-голямо от предишното.',[a*14,a*12,a*18,a*15])},
 ()=>{const a=60+rnd(30),d=4+rnd(6);return row([0,1,2,3,4].map(i=>a-i*d),`Всеки път вадим ${d}.`)},
 ()=>{const n=3+rnd(6);return [`Всички ${n} врати в коридора имат по две брави. ${n-1} врати са напълно заключени, а на последната е заключена само едната брава. Колко брави са заключени?`,opts(2*(n-1)+1,[2*n,2*n-2,n+1,n]),`${n-1} по 2 и още 1.`]}],[
 ()=>{const a=1+rnd(6),d=1+rnd(3);const o=[a];for(let i=0;i<4;i++)o.push(o[i]+d+i*d);return row(o,'Разликата между съседните числа расте с еднаква стъпка.')},
 ()=>{const a=1+rnd(4),b=a+1+rnd(4),o=[a,b];while(o.length<6)o.push(o.at(-1)+o.at(-2));return row(o,'Всяко число е сбор от предишните две.')},
 ()=>{const k=2+rnd(4);return row([0,1,2,3,4].map(i=>(k+i)**2),'Това са квадратите на поредни числа.')},
 ()=>{const n=4+rnd(5);return [`${n} души се срещат и всеки се ръкува с всеки друг по веднъж. Колко ръкувания има?`,opts(n*(n-1)/2,[n*(n-1),n*n,n*(n-1)/2+n,n*2]),`${n} по ${n-1}, разделено на 2, защото едно ръкуване е за двама.`]},
 ()=>{const p=[10,20,30][rnd(3)],a=p+100;return [`Меч и ножница струват общо ${a} монети. Мечът е със 100 монети по-скъп от ножницата. Колко струва ножницата?`,opts(p/2,[p,p+2,p*2,p/2+5].map(x=>x)),`Ножница ${p/2}, меч ${100+p/2}. Заедно ${a}.`]}],[
 ()=>{const a=1+rnd(3),o=[a];for(let i=0;i<4;i++)o.push(o[i]*2+1);return row(o,'Удвояваме и прибавяме 1.',[o[4]-1,o[4]+1,o[4]-3,o[4]*2])},
 ()=>{const a=2+rnd(5),b=20+rnd(9),d=2+rnd(3),e=1+rnd(3);return row([a,b,a+d,b-e,a+2*d,b-2*e,a+3*d],`Две редици са преплетени: едната расте с ${d}, другата намалява с ${e}.`,[b-3*e,a+4*d,a+3*d+1,a+3*d-1])},
 ()=>{const k=1+rnd(3);return row([0,1,2,3,4].map(i=>(k+i)*(k+i+1)),'Всяко число е произведение на две съседни числа.')},
 ()=>{const m=3+rnd(4);return [`${m} ковачи правят ${m} меча за ${m} дни. За колко дни ${m*4} ковачи правят ${m*4} меча?`,opts(m,[m*4,1,m*2,m+4]),`Един ковач прави един меч за ${m} дни, колкото и да са ковачите.`]},
 ()=>['Трима пазачи. Единият винаги казва истината. Първият казва: „Вторият лъже“. Вторият казва: „Третият лъже“. Третият казва: „И двамата лъжат“. Само един говори истината. Кой е той?',['Вторият','Първият','Третият','Не може да се разбере'],'Ако говори истината вторият, другите двама наистина лъжат. При другите два случая има противоречие.'],
 ()=>{const d=8+rnd(20);return [`Лилиите в езеро се удвояват всеки ден и на ден ${d} го покриват цялото. На кой ден е било покрито наполовина?`,opts(d-1,[Math.floor(d/2),d-2,d-3,Math.floor(d/2)+1]),'Щом се удвоява всеки ден, половината е било точно ден по-рано.']}]];
function logic(d){const l=LOG[d],q=l[rnd(l.length)]();return {q:q[0],a:q[1],c:0,e:q[2],d,mi:'log'}}

/* the questions of one duel: hard enough for the player, the unseen ones first */
function pool(t,n=R+4){if(t==='les')return X.lessons().map(q=>({...q,mi:'les',d:2}));
 const r=rate(t),want=()=>{const x=r+(Math.random()-.45)*420;return x<1010?1:x<1250?2:3};
 if(t==='log'){const o=[],seen=new Set();for(let i=0;o.length<n&&i<200;i++){const q=logic(want());if(!seen.has(q.q)){seen.add(q.q);o.push(q)}}return o}
 const all=(Q()[t]||[]).map((q,i)=>({q:q[1],a:q[2],c:0,e:q[3],d:q[0],mi:t,id:i})),old=S().s[t]||[],left=mix(all).sort((a,b)=>old.indexOf(a.id)-old.indexOf(b.id)),o=[];
 while(o.length<n&&left.length){const d=want(),head=left.filter(q=>old.indexOf(q.id)<0),from=head.length?head:left.slice(0,6);let i=left.indexOf(from.find(q=>q.d===d)||from.sort((a,b)=>Math.abs(a.d-d)-Math.abs(b.d-d))[0]);o.push(left.splice(i,1)[0])}return o}
/* one answered question */
function mark(q,ok){const t=q.mi,s=S();if(!t)return;s.a[t]=(s.a[t]|0)+1;if(t==='les')return;const old=s.s[t]=s.s[t]||[],again=q.id!=null&&old.includes(q.id);
 const k=(s.a[t]<=16?44:26)*(again?.4:1),r=rate(t),e=know(r,DIFF[q.d]);s.r[t]=cl(Math.round(r+k*((ok?1:0)-e)),600,1900);
 if(q.id!=null){const i=old.indexOf(q.id);if(i>=0)old.splice(i,1);old.push(q.id);while(old.length>14)old.shift()}}
const smart=(i,q)=>Math.random()<know(FOES[i].s,DIFF[q?.d||2]);
/* after the last round; what: 1 won, 0 drew, -1 lost */
function done(t,i,what,r0){const s=S(),was=s.b[t]|0,now=ti(rate(t)),up=t!=='les'&&now>was;if(up)s.b[t]=now;let first=false;if(i!=null&&what>0&&(s.f[t]|0)===i){s.f[t]=i+1;first=true}X.save();
 return {d:rate(t)-r0,r:rate(t),n:title(t),up,first,line:i==null?'':what>0?FOES[i].w:FOES[i].l,coins:first?20+i*10:0}}

/* ---------- the board ---------- */
const face=i=>`assets/ui/mind_${i}.webp${X.V}`;
function open(t0,friend){const G=X.G();if(!G||G.busy)return;let t=t0||'';const ov=document.createElement('div');ov.className='gOv miO';G.root.append(ov);X.snd('open');
 const fin=()=>{ov.remove();if(G.busy===me)G.busy=null};
 const draw=()=>{const s=S(),h=x=>`<div class="miH">${t&&!friend?'<button type="button" class="gB s" data-mt="">‹ Теми</button>':'<span></span>'}<h2>${x}</h2><button type="button" class="gB s" data-mx="1" aria-label="Затвори">✕</button></div>`;
  if(!t||friend){ov.innerHTML=`<div class="miB" role="dialog" aria-label="Арена на ума">${h('Арена на ума')}<p>${friend?'Избери тема за дуела с '+X.esc(friend.n)+'.':'Избери тема. Всеки отговор мести рейтинга ти в нея, а достигнатата титла остава завинаги.'}</p><div class="miG">${Object.entries(TOP).filter(([k])=>k!=='les'||X.lessons().length).map(([k,v])=>`<button type="button" data-mt="${k}"><i>${v[0]}</i><span><b>${v[1]}</b><small>${v[2]}</small><em>${k==='les'?(s.a.les?`${s.a.les} отговора`:'Преговор'):s.a[k]?`${title(k)} · ${rate(k)}`:'Още без оценка'}</em></span></button>`).join('')}</div></div>`}
  else{const f=s.f[t]|0,i=Math.min(f,FOES.length-1),o=FOES[i],r=rate(t),n=RK[Math.min(RK.length-1,ti(r)+1)],p=RK[ti(r)],fr=X.others();
   ov.innerHTML=`<div class="miB" role="dialog" aria-label="${TOP[t][1]}">${h(TOP[t][0]+' '+TOP[t][1])}
   ${t==='les'?'':`<div class="miR"><b>${s.a[t]?r:'–'}</b><span><strong>${s.a[t]?title(t):'Първият дуел ще даде оценка'}</strong>${s.a[t]?`<u><i style="width:${n===p?100:cl((r-p[0]&&p[0]?(r-p[0])/(n[0]-p[0]):(r-900)/(n[0]-900))*100,3,100)}%"></i></u>`:''}<small>${n===p?'Най-високата титла':`${n[1]} от ${n[0]}`}</small></span></div>`}
   <div class="miF"><img src="${face(i)}" alt=""><div><small>${f>=FOES.length?'Всички са победени. Реванш':`Противник ${i+1} от ${FOES.length}`} · компютърен герой</small><h3>${o.n}</h3><p>„${o.a}“</p><button type="button" class="gB" data-mg="${i}">⚔️ Излез срещу ${i===0||i===2||i===4||i>5?'него':'нея'}</button></div></div>
   <div class="miL" aria-label="Стълбицата">${FOES.map((x,j)=>j<f?`<button type="button" data-mg="${j}" title="Реванш: ${x.n}"><img src="${face(j)}" alt="Реванш: ${x.n}"></button>`:`<span class="${j===f?'on':''}"><img src="${face(j)}" alt="${j===f?x.n:'Още неизвестен противник'}"></span>`).join('')}</div>
   ${fr.map(p=>`<button type="button" class="gB s miP" data-mf="${X.esc(p.peer)}">⚔️ Покани ${X.esc(String(p.presence.atlas.n||'Приятел').slice(0,18))}</button>`).join('')}</div>`}};
 ov.addEventListener('click',e=>{if(e.target===ov)return fin();const b=e.target.closest('button');if(!b)return;e.stopPropagation();const d=b.dataset;if(d.mx)fin();else if(d.mg!=null&&d.mg!==''){fin();X.duel({id:'bot',bot:1,side:0,n:FOES[+d.mg].n,mind:{t,i:+d.mg}})}else if(d.mf){fin();X.ask(d.mf,t)}else if(d.mt!=null){if(friend){fin();X.ask(friend.k,d.mt);return}t=d.mt;X.snd('open');draw();ov.scrollTop=0;ov.querySelector('[data-mg],[data-mt]')?.focus()}});
 const me=G.busy={key:()=>{},esc:()=>{if(t&&!friend){t='';draw()}else fin()}};X.prompt(null);draw();ov.querySelector('.miG button,[data-mg]')?.focus()}
const css=`#nkG .miO{display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto}#nkG .miB{width:min(780px,100%);box-sizing:border-box;margin:auto;padding:18px 22px 22px;border-radius:14px;border:1.5px solid #a98a55;background:linear-gradient(#1b2030f8,#0e1119f8);color:#f3e8d2;box-shadow:0 16px 60px #000d}#nkG .miH{display:grid;grid-template-columns:minmax(48px,auto) 1fr auto;align-items:center;gap:10px}#nkG .miH h2{margin:0;text-align:center;color:#f0d9a6;font:700 28px/1.15 Philosopher,Georgia,serif}#nkG .miH .gB{min-height:44px;min-width:44px}#nkG .miB p{margin:8px 0 14px;font-size:16.5px;line-height:1.45;text-align:center;text-wrap:balance}
#nkG .miG{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}#nkG .miG button{display:flex;gap:12px;align-items:center;min-height:84px;padding:12px;border-radius:10px;border:1.5px solid #4a4a55;background:#232a3b;color:inherit;font:inherit;text-align:left;cursor:pointer;touch-action:manipulation}#nkG .miG button:hover{border-color:#d3b06a}#nkG .miG i{font-style:normal;font-size:30px}#nkG .miG b{display:block;font:700 19px/1.2 Philosopher,Georgia,serif;color:#f0d9a6}#nkG .miG small{display:block;font-size:14px;opacity:.85}#nkG .miG em{display:block;margin-top:3px;font-style:normal;font-weight:700;font-size:14.5px;color:#9fd0ff}#nkG .miO button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#nkG .miR{display:flex;align-items:center;gap:16px;margin:12px 0}#nkG .miR>b{font:700 42px/1 Philosopher,Georgia,serif;color:#9fd0ff;min-width:92px;text-align:center}#nkG .miR>span{flex:1}#nkG .miR strong{display:block;font-size:17px}#nkG .miR u{display:block;height:8px;margin:6px 0 4px;border-radius:5px;background:#000a;overflow:hidden}#nkG .miR u i{display:block;height:100%;background:linear-gradient(90deg,#5aa0e0,#bfe2ff)}#nkG .miR small{font-size:14px;opacity:.85}
#nkG .miF{display:grid;grid-template-columns:200px 1fr;gap:18px;align-items:center;border-radius:12px;background:#0a0d14;overflow:hidden}#nkG .miF>img{width:200px;height:220px;object-fit:cover;display:block}#nkG .miF>div{padding:12px 16px 14px 0}#nkG .miF small{font-size:14px;opacity:.8}#nkG .miF h3{margin:2px 0 4px;font:700 24px/1.2 Philosopher,Georgia,serif;color:#f0d9a6}#nkG .miF p{margin:0 0 12px;text-align:left;font-style:italic;font-size:17px}#nkG .miF .gB{min-height:48px}
#nkG .miL{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin:12px 0 0}#nkG .miL>*{padding:0;border-radius:8px;overflow:hidden;border:2px solid #3a3f4e;background:none;aspect-ratio:1}#nkG .miL button{cursor:pointer;border-color:#7fc98f}#nkG .miL .on{border-color:#e0b04a}#nkG .miL img{width:100%;height:100%;object-fit:cover;display:block}#nkG .miL span:not(.on) img{filter:brightness(.16)}#nkG .miP{width:100%;margin-top:8px;min-height:48px}
#nkG .miE{display:flex;gap:14px;align-items:center;text-align:left;margin:8px 0 12px}#nkG .miE img{width:92px;height:92px;object-fit:cover;border-radius:10px;flex:none}#nkG .miE p{margin:0;font-style:italic;font-size:17px;line-height:1.4}
@media(max-width:560px){#nkG .miB{padding:12px 12px 16px}#nkG .miH h2{font-size:23px}#nkG .miG{grid-template-columns:1fr;gap:7px}#nkG .miG button{min-height:66px;padding:8px 12px}#nkG .miF{grid-template-columns:1fr;gap:0}#nkG .miF>img{width:100%;height:170px;object-position:50% 22%}#nkG .miF>div{padding:12px 14px 14px}#nkG .miL{grid-template-columns:repeat(4,1fr);gap:6px}#nkG .miL>*{aspect-ratio:1.5}#nkG .miL img{object-position:50% 25%}}`;
window.nkMinds={init(x){if(!X){const s=document.createElement('style');s.textContent=css;document.head.append(s);setInterval(()=>{const G=X.G();if(window.nkWant!=='minds'||!G?.L||G.busy||G.battleCam||X.away())return;window.nkWant='';open()},500)}X=x;return this},open,pool,mark,smart,done,rate,R,face,foe:i=>FOES[i],topic:t=>TOP[t]?.[1]||'',ok:t=>!!TOP[t],_:{S,FOES,TOP,RK,LOG,know,DIFF,ti}};
})();
