/* Public chat for every signed-in player, on top of all screens.
   The rules live in the database (chat.sql): ready-made phrases for everyone, free typing for approved
   players, word filter, breaks, the parents' switch. This file only shows them.
   If chat.sql has not been run, chat_me() fails and the chat stays hidden. */
(function(){
const sb=window.atlasSB;if(!sb)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(_){return null}};
const rpc=async(f,a)=>{const {data,error}=await sb.rpc(f,a);if(error)throw error;return data};
const css=`
#acB,#acP,#acN{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;box-sizing:border-box}#acP *{box-sizing:border-box}
#acB{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));z-index:10060;width:54px;height:54px;border-radius:50%;border:3px solid #d8a83c;background:radial-gradient(circle at 38% 28%,#a9713e,#5f3a1c 72%);color:#fff2cf;box-shadow:inset 0 2px 1px #ffffff50,0 0 0 2px #3a220f,0 6px 12px #0007;display:grid;place-items:center;padding:0;cursor:pointer}
#acB svg{width:58%;height:58%;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}
#acB em{position:absolute;right:-6px;top:-6px;min-width:22px;height:22px;padding:0 5px;border-radius:11px;background:#c8323c;color:#fff;font:800 12px/22px system-ui;text-align:center}
#acB[hidden],#acP[hidden],#acN[hidden],#acB em[hidden]{display:none}
#acN{position:fixed;left:calc(max(14px,env(safe-area-inset-left)) + 66px);bottom:calc(max(16px,env(safe-area-inset-bottom)) + 8px);z-index:10060;max-width:min(300px,calc(100vw - 190px));padding:8px 14px;border-radius:14px;background:#38220ff2;border:2px solid #d8a83c;color:#fff2cf;font-size:14px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none}
#acP{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));z-index:10061;width:min(380px,calc(100vw - 28px));height:min(560px,calc(100dvh - 32px));display:flex;flex-direction:column;background:#f8edcf;color:#33210f;border:5px solid #6b4423;outline:2px solid #d8a83c;outline-offset:-1px;border-radius:18px;box-shadow:0 20px 50px #000a;overflow:hidden;font-size:15px;line-height:1.35;user-select:text;-webkit-user-select:text}
#acP header{display:flex;align-items:center;gap:6px;padding:8px 8px 8px 14px;background:linear-gradient(#8a5a30,#5f3a1c);color:#ffe9b8;border-bottom:2px solid #d8a83c}
#acP header b{flex:1;font:700 19px Philosopher,Georgia,serif}
#acP button{font:inherit;cursor:pointer;color:inherit}
#acP header button{height:40px;min-width:40px;padding:0 10px;border-radius:10px;border:1px solid #d8a83c;background:#3a220f;color:#ffe9b8;font-weight:700;font-size:14px}
#acP .ls{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:12px;display:flex;flex-direction:column;gap:8px}
#acP .ls>.em{margin:auto;text-align:center;max-width:260px;color:#6b4a28}
#acP .m{max-width:86%;align-self:flex-start;text-align:left;border:1px solid #d9bf86;background:#fffaea;border-radius:4px 14px 14px 14px;padding:6px 11px;overflow-wrap:anywhere}
#acP .m.me{align-self:flex-end;background:#dcefd6;border-color:#9cc492;border-radius:14px 4px 14px 14px}
#acP .m small{display:block;color:#7a5530;font-size:12px;font-weight:700}#acP .m small i{font-style:normal;font-weight:400;opacity:.85}
#acP .m.big span{font-size:30px;line-height:1.2}
#acP .act{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}
#acP .pl{min-height:40px;padding:4px 12px;border-radius:10px;border:1px solid #b98a4a;background:#ecdab0;color:#4a2a10;font-weight:700;font-size:14px}
#acP .pl.go{background:#2f7d4f;border-color:#1f5a38;color:#fff}#acP .pl.no{background:#a3363a;border-color:#7a2226;color:#fff}
#acP footer{border-top:2px solid #d8b878;background:#f0dcac;padding:8px 10px 10px}
#acP .ms{min-height:20px;font-size:13px;font-weight:700;color:#8a2a20}#acP .ms:empty{display:none}
#acP .ej{display:flex;gap:2px;overflow-x:auto}#acP .ej button{flex:1 0 40px;height:42px;border:0;background:none;font-size:23px;padding:0}
#acP .ph{display:flex;flex-wrap:wrap;gap:6px;max-height:136px;overflow-y:auto;overscroll-behavior:contain;padding:2px 0}
#acP .ph button{min-height:40px;padding:4px 12px;border-radius:20px;border:1px solid #b98a4a;background:#fffaea;color:#4a2a10;font-size:14px}
#acP form{display:flex;gap:6px;margin:6px 0 0}#acP .ms{margin:0}#acP input{flex:1;min-width:0;height:44px;border-radius:12px;border:2px solid #b98a4a;background:#fff;color:#33210f;padding:0 12px;font:16px system-ui}
#acP form .pl{min-height:44px}#acP .hint{margin:8px 0 0;font-size:13px;color:#6b4a28}
#acP .set{flex:1;overflow-y:auto;padding:14px}#acP .set h3{margin:16px 0 6px;font:700 18px Philosopher,Georgia,serif;color:#4a2a10}#acP .set h3:first-child{margin-top:0}#acP .set p{margin:0 0 8px}
#acP .pr{padding:8px 0;border-bottom:1px solid #d9bf86}#acP .pr div{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#acP .pr small{color:#7a5530}
#acP :focus-visible,#acB:focus-visible{outline:3px solid #2f6fd6;outline-offset:2px}
@media (pointer:coarse),(max-width:700px){#acB{width:46px;height:46px}}
#acB.inG,#acN.inG{bottom:auto;top:calc(50% - 60px)}
@media (pointer:coarse){#acB.inG{left:max(10px,env(safe-area-inset-left))}}
@media (max-height:500px){#acP .ph{max-height:46px;flex-wrap:nowrap;overflow-x:auto}#acP .ph button{white-space:nowrap}}`;
const ERR={slow:'Малко по-бавно 🙂 Изчакай няколко секунди.',bad:'Това не може да се изпрати. Без обидни думи, линкове, имейли и телефони.',muted:'В момента си в почивка от чата. Можеш да четеш.',paused:'Чатът е на пауза.',off:'Чатът е изключен от родител.',not_allowed:'Още не можеш да пишеш свободно. Използвай готовите фрази.',empty:'Напиши нещо.',no_profile:'Първо си създай профил.'};
let me=null,msgs=[],open=false,view='chat',sel=0,msg='',adm=null,ch=null,B,P,N,nT=0,wait=false,loading=false;
const uid=()=>me?.profile||'',hid=()=>ls('atlas.chat.hide.'+uid())||[],seen=()=>+ls('atlas.chat.seen.'+uid())||0;
const shown=()=>{const h=hid();return msgs.filter(m=>!h.includes(m.profile))};
const time=t=>{const d=new Date(t),n=new Date();return (d.toDateString()===n.toDateString()?'':d.toLocaleDateString('bg-BG',{day:'numeric',month:'short'})+' ')+d.toLocaleTimeString('bg-BG',{hour:'2-digit',minute:'2-digit'})};

function build(){if(B)return;const s=document.createElement('style');s.textContent=css;document.head.append(s);
 B=document.createElement('button');B.id='acB';B.type='button';B.hidden=true;B.setAttribute('aria-label','Чат');B.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5"/></svg><em hidden></em>';
 N=document.createElement('div');N.id='acN';N.hidden=true;
 P=document.createElement('section');P.id='acP';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-label','Общ чат');
 document.body.append(B,N,P);B.onclick=()=>toggle(true);P.addEventListener('click',click);P.addEventListener('submit',submit);
 /* typing here must not walk the hero or open the game's menus */
 ['keydown','keyup','keypress'].forEach(t=>P.addEventListener(t,e=>{if(t==='keydown'&&e.key==='Escape')toggle(false);e.stopPropagation()}))}

/* the button steps aside during fights, lessons and dialogs */
function place(){if(!B)return;const G=window.nkGame?._g?.(),table=window.ktTable?._k?.();
 const stop=!me||document.getElementById('atlasGate')||document.getElementById('atlasNew')||table||(G&&(!G.L||G.busy||G.root?.matches('.inBat,.inHome,.bdOn')));
 B.classList.toggle('inG',!!G);N.classList.toggle('inG',!!G);B.hidden=!!stop||open;if(stop&&!open)N.hidden=true;if(stop&&open&&(!me||G?.root?.matches('.inBat')))toggle(false)}
function badge(){if(!B)return;const s=seen(),n=shown().filter(m=>m.id>s&&m.profile!==uid()).length,e=B.querySelector('em');e.hidden=!n;e.textContent=n>9?'9+':n;B.setAttribute('aria-label',n?`Чат, нови съобщения: ${n}`:'Чат')}
function toggle(o){open=o;P.hidden=!o;sel=0;msg='';view='chat';if(o){N.hidden=true;refresh();draw(true);P.querySelector('header [data-c=x]').focus({preventScroll:true})}else{badge()}place();if(!o&&!B.hidden)B.focus({preventScroll:true})}
function read(){const l=msgs[msgs.length-1];if(l&&open&&view==='chat'&&l.id>seen())ls('atlas.chat.seen.'+uid(),l.id)}

async function load(){if(!me||me.off||loading)return;loading=true;try{const {data,error}=await sb.from('chat_msgs').select('id,profile,name,icon,kind,body,created_at').order('id',{ascending:false}).limit(60);if(!error){msgs=(data||[]).reverse();if(open&&view==='chat')list()}badge()}finally{loading=false}}
/* redraw only when something changed, so a message being typed is not lost */
async function refresh(){const was=JSON.stringify(me);let m;try{m=await rpc('chat_me')}catch(_){return}if(!m)return;me=m;if(me.off)msgs=[];await load();if(open&&view==='chat'&&JSON.stringify(me)!==was){const v=P.querySelector('input[name=t]'),t=v?.value,f=v&&document.activeElement===v;draw();const n=P.querySelector('input[name=t]');if(n&&t)n.value=t;if(n&&f)n.focus()}}
function live(){if(ch)return;ch=sb.channel('atlas-chat')
 .on('postgres_changes',{event:'INSERT',schema:'public',table:'chat_msgs'},({new:m})=>{if(!m?.id||!me||me.off||msgs.some(x=>x.id===m.id))return;msgs.push(m);msgs.sort((a,b)=>a.id-b.id);if(msgs.length>60)msgs.shift();if(open&&view==='chat')list();else{badge();note(m)}})
 .on('postgres_changes',{event:'DELETE',schema:'public',table:'chat_msgs'},({old:m})=>{const n=msgs.length;msgs=msgs.filter(x=>x.id!==m?.id);if(msgs.length!==n){if(open&&view==='chat')list();badge()}})
 .subscribe(s=>{if(s==='SUBSCRIBED')load()})}
function note(m){if(m.profile===uid()||hid().includes(m.profile)||B.hidden)return;N.textContent=`${m.icon} ${m.name}: ${m.body}`;N.hidden=false;clearTimeout(nT);nT=setTimeout(()=>N.hidden=true,4500)}

/* ---------- drawing ---------- */
function draw(end){const a=me.admin;
 P.innerHTML=`<header><b>${view==='chat'?'💬 Общ чат':view==='adm'?'Играчи в чата':'За родителя'}</b>${view==='chat'?(a?'<button type="button" data-c="adm">Играчи</button>':'')+'<button type="button" data-c="par">За родителя</button>':'<button type="button" data-c="back">‹ Назад</button>'}<button type="button" data-c="x" aria-label="Затвори">✕</button></header>`+
 (view==='chat'?me.off?'<div class="ls"><p class="em">Чатът е изключен от родител. Може да се включи с ПИН от „За родителя“.</p></div>':`<div class="ls" role="log" aria-live="polite"></div><footer><p class="ms" role="status">${esc(msg)}</p>${foot()}</footer>`:`<div class="set">${view==='adm'?admin():parent()}</div>`);
 if(view==='chat'&&!me.off)list(end!==false)}
function foot(){const p=me.phrases||[];if(me.muted_until&&new Date(me.muted_until)>Date.now())return `<p class="hint">Почивка от чата до ${esc(time(me.muted_until))}. Можеш да четеш.</p>`;if(me.paused&&!me.admin)return '<p class="hint">Чатът е на пауза.</p>';
 return `<div class="ej">${p.filter(x=>x.e).map(x=>`<button type="button" data-q="${+x.id}">${esc(x.b)}</button>`).join('')}</div><div class="ph">${p.filter(x=>!x.e).map(x=>`<button type="button" data-q="${+x.id}">${esc(x.b)}</button>`).join('')}</div>`+
 (me.can_type?'<form data-f="t"><input name="t" maxlength="160" autocomplete="off" enterkeyhint="send" placeholder="Напиши съобщение…" aria-label="Съобщение"><button class="pl go">Прати</button></form>':me.asked?'<p class="hint">Помолихме да ти разрешат да пишеш. Дотогава ползвай фразите.</p>':'<form data-f="ask"><button class="pl" style="flex:1">✏️ Искам да пиша свободно</button></form>')}
function list(end){const L=P.querySelector('.ls');if(!L)return;const low=end||L.scrollHeight-L.scrollTop-L.clientHeight<60,top=L.scrollTop,l=shown();
 L.innerHTML=l.length?l.map(m=>{const mine=m.profile===uid(),big=m.kind==='q'&&(me.phrases||[]).some(p=>p.e&&p.b===m.body),tag=mine&&!me.admin?'div':'button';
  return `<${tag} class="m${mine?' me':''}${big?' big':''}" ${tag==='button'?`type="button" data-m="${+m.id}" aria-expanded="${sel===m.id}"`:''}><small>${esc(m.icon)} ${esc(m.name)} <i>${esc(time(m.created_at))}</i></small><span>${esc(m.body)}</span></${tag}>`+(sel===m.id?acts(m,mine):'')}).join(''):'<p class="em">Още няма съобщения. Кажи „Здравейте!“ на всички.</p>';
 L.scrollTop=low&&!sel?L.scrollHeight:top;read()}
function acts(m,mine){return `<div class="act">${mine?'':`<button type="button" class="pl" data-a="hide">Скрий играча</button><button type="button" class="pl" data-a="rep">Докладвай</button>`}${me.admin?`<button type="button" class="pl no" data-a="del">Изтрий</button>${mine?'':'<button type="button" class="pl" data-a="m60">Почивка 1 час</button><button type="button" class="pl" data-a="m1440">Почивка 1 ден</button>'}`:''}</div>`}
function parent(){const h=hid();return `<h3>${me.off?'Чатът е изключен':'Изключване на чата'}</h3><p>${me.off?'Въведи ПИН кода, за да включиш чата отново.':'Изключва чата за този профил на всички устройства. '+(me.has_pin?'Въведи своя ПИН.':'Измисли ПИН от 4 до 8 цифри. Със същия ПИН чатът се включва отново, затова го запази.')}</p>
 <form data-f="pin"><input name="p" inputmode="numeric" type="password" autocomplete="off" maxlength="8" aria-label="ПИН код" placeholder="ПИН"><button class="pl ${me.off?'go':'no'}">${me.off?'Включи':'Изключи'}</button></form><p class="ms" role="status">${esc(msg)}</p>
 <h3>Правила на чата</h3><p>Новите играчи пращат само готови фрази и емоджи. Свободно пишат само одобрени играчи. Обидни думи, линкове, имейли и телефони не се изпращат. Съобщенията се трият след 14 дни.</p>
 ${h.length?`<h3>Скрити играчи</h3><p>Скрити: ${h.length}</p><button type="button" class="pl" data-c="unhide">Покажи всички отново</button>`:''}`}
function admin(){if(!adm)return '<p>Зареждане…</p>';return `<p class="ms" role="status">${esc(msg)}</p><button type="button" class="pl ${adm.paused?'go':'no'}" data-d="pause" data-n="${adm.paused?0:1}">${adm.paused?'Пусни чата за всички':'Спри чата за всички'}</button>
 ${adm.reports.length?'<h3>Докладвани съобщения</h3>'+adm.reports.map(r=>`<div class="pr"><b>${esc(r.n)}</b>: ${esc(r.b)} <small>(доклади: ${+r.c})</small><div><button type="button" class="pl no" data-d="delete" data-n="${+r.id}">Изтрий</button><button type="button" class="pl" data-d="keep" data-n="${+r.id}">Остави</button><button type="button" class="pl" data-d="mute" data-p="${esc(r.p)}" data-n="1440">Почивка 1 ден</button></div></div>`).join(''):''}
 <h3>Играчи</h3>${adm.people.map(p=>`<div class="pr"><b>${esc(p.i)} ${esc(p.n)}</b> <small>${[p.admin?'администратор':p.can?'пише свободно':'само фрази',p.asked?'✏️ иска да пише':'',p.off?'изключен от родител':'',p.muted?'в почивка до '+time(p.muted):''].filter(Boolean).map(esc).join(' · ')}</small>${p.admin?'':`<div>${p.can?`<button type="button" class="pl" data-d="type_off" data-p="${esc(p.p)}">Само фрази</button>`:`<button type="button" class="pl go" data-d="type_on" data-p="${esc(p.p)}">Разреши писане</button>`}${p.muted?`<button type="button" class="pl" data-d="unmute" data-p="${esc(p.p)}">Край на почивката</button>`:`<button type="button" class="pl" data-d="mute" data-n="1440" data-p="${esc(p.p)}">Почивка 1 ден</button>`}${p.pin?`<button type="button" class="pl" data-d="pin_reset" data-p="${esc(p.p)}">Забравен ПИН</button>`:''}</div>`}</div>`).join('')}`}

/* ---------- actions ---------- */
const say=t=>{msg=t||'';const m=P.querySelector('.ms');if(m)m.textContent=msg};
const fail=()=>say('Няма връзка. Опитай пак.');
async function send(a,inp){if(wait)return;wait=true;say('');try{const r=await rpc('chat_send',a);if(r==='ok'){if(inp)inp.value='';await load();const L=P.querySelector('.ls');if(L)L.scrollTop=L.scrollHeight}else{if(['muted','paused','off','not_allowed'].includes(r)){me=await rpc('chat_me');msg=ERR[r];draw()}else say(ERR[r]||ERR.empty)}}catch(_){fail()}finally{wait=false}}
async function admLoad(){adm=await rpc('chat_admin_list');if(open&&view==='adm'){const y=P.querySelector('.set')?.scrollTop||0;draw();P.querySelector('.set').scrollTop=y}}
async function click(e){/* other screens listen for data-... buttons on the document */e.stopPropagation();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 try{
 if(d.c==='x')toggle(false);
 else if(d.c==='back'){view='chat';msg='';await refresh();draw(true)}
 else if(d.c==='par'){view='par';msg='';draw()}
 else if(d.c==='adm'){view='adm';msg='';draw();await admLoad()}
 else if(d.c==='unhide'){ls('atlas.chat.hide.'+uid(),[]);draw()}
 else if(d.q)await send({p_phrase:+d.q});
 else if(d.m){sel=sel===+d.m?0:+d.m;list();P.querySelector('.act')?.scrollIntoView({block:'nearest'})}
 else if(d.a){const m=msgs.find(x=>x.id===sel);if(!m)return;sel=0;
  if(d.a==='hide'){ls('atlas.chat.hide.'+uid(),[...new Set([...hid(),m.profile])]);say(`${m.name} е скрит за теб.`)}
  if(d.a==='rep'){await rpc('chat_report',{p_id:m.id});say('Благодарим. Съобщението ще бъде прегледано.')}
  if(d.a==='del'){await rpc('chat_admin',{p_do:'delete',p_num:m.id});msgs=msgs.filter(x=>x!==m)}
  if(d.a[0]==='m'){await rpc('chat_admin',{p_do:'mute',p_profile:m.profile,p_num:+d.a.slice(1)});say(`${m.name} е в почивка.`)}
  list()}
 else if(d.d){b.disabled=true;msg='';await rpc('chat_admin',{p_do:d.d,p_profile:d.p||null,p_num:+d.n||0});await admLoad()}
 }catch(_){b.disabled=false;fail()}}
async function submit(e){e.preventDefault();e.stopPropagation();const f=e.target,k=f.dataset.f;
 if(k==='t'){const v=f.t.value.trim();if(v)await send({p_text:v},f.t);return}
 try{if(k==='ask'){await rpc('chat_ask');me.asked=true;draw()}
 if(k==='pin'){const r=await rpc('chat_parent',{p_off:!me.off,p_pin:f.p.value.trim()});if(r==='ok'){me=await rpc('chat_me');msg=me.off?'Чатът е изключен.':'Чатът е включен.';msgs=[];await load();badge();draw()}else say({pin:'ПИН кодът е от 4 до 8 цифри.',wrong:'Грешен ПИН.',wait:'Твърде много опити. Опитай след час.'}[r]||'Опитай пак.')}}catch(_){fail()}}

async function start(){if(me)return;try{me=await rpc('chat_me')}catch(_){return}if(!me)return;build();await load();live();place();setInterval(place,300);
 /* the live channel can sleep on phones: catch up when the page comes back, and once a minute */
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
 setInterval(async()=>{if(document.hidden)return;try{const m=await rpc('chat_me');if(!m)return;const ch=['can_type','off','paused','muted_until'].some(k=>m[k]!==me[k]);me=m;if(me.off)msgs=[];await load();if(open&&view==='chat'&&ch&&!P.querySelector('input')?.value)draw(false)}catch(_){}},60000)}
if(window.atlasMe)start();else addEventListener('atlas:me',start);
})();
