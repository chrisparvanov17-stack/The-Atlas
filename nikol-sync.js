/* Game progress in the artifact's database, per profile (kids/nikol, kids/krisg), so it follows each
   player between devices, Kris can see Nikol's progress, and each player sees the other in the game.
   The kids collection is readable and writable by the owner and Editors only.
   Newest change wins: a device stamps `upd` only after the player taps or types in the game. */
{
const A=document.getElementById('nkApp'),P=document.getElementById('nkPick'),api=()=>window.nkApi;
if(A&&P&&window.nkApi){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let WHOS=Object.keys(api().PROF);
let DB=null,act=0,sent='',busy=false;const REM={};
['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>{if(!A.hidden)act=Date.now()},true));
const key=()=>api().prof().key,path=w=>'kids/'+w;
const raw=()=>{try{return localStorage.getItem(key())||''}catch(_){return ''}};
const adopt=d=>{let x;try{x=JSON.parse(d.s)}catch(_){return}const S=api().S();Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,x);api().save();sent=raw();if(!A.hidden&&!document.querySelector('#nkApp .gmW')&&!document.getElementById('nkW')&&!document.getElementById('nkD'))api().draw()};
async function push(){if(!DB||busy)return;const S=api().S(),w=api().who();busy=true;try{await DB.doc(path(w)).set({s:JSON.stringify(S),upd:S.upd||Date.now(),xp:S.xp||0});sent=raw()}catch(_){}busy=false}
setInterval(()=>{const r=raw();if(!DB||r===sent)return;if(Date.now()-act<15000){const S=api().S();S.upd=Date.now();api().save();push()}else sent=r},3000);
/* when the profile changes, or on first load: take the newer of this device and the database */
function settle(){const w=api().who(),d=REM[w],S=api().S();if(d){if(!S.upd||d.upd>S.upd)adopt(d);else if(S.upd>d.upd)push()}else if(DB&&REM._loaded&&Object.keys(S.log||{}).length){S.upd=S.upd||Date.now();api().save();push()}sent=raw()}
addEventListener('nk:profile',()=>{sent=raw();settle()});
(async()=>{try{
 if(!window.claude?.use)return;await (window.atlasReady||0);WHOS=Object.keys(api().PROF);const db=await claude.use('db');if(!db)return;DB=db;
 await Promise.all(WHOS.map(async w=>{const sn=await db.doc(path(w)).get().catch(()=>null);if(sn?.exists)REM[w]=sn.data()}));REM._loaded=1;
 settle();addBtn();
 WHOS.forEach(w=>db.doc(path(w)).onSnapshot(sn=>{if(!sn.exists)return;REM[w]=sn.data();if(api().who()===w&&REM[w].upd>(api().S().upd||0))adopt(REM[w]);addBtn();if(document.querySelector('.nkRep'))report()},()=>{}));
}catch(_){}})();
/* every player, for the game: name, level, look, crystals */
window.nkPlayers=()=>WHOS.map(w=>{const me=w===api().who();let S=null;if(me)S=api().S();else if(REM[w]){try{S=JSON.parse(REM[w].s)}catch(_){}}else{try{S=JSON.parse(localStorage.getItem(api().PROF[w].key)||'null')}catch(_){}}return {w,me,p:api().PROF[w],S,upd:me?Date.now():REM[w]?.upd||0}}).filter(x=>x.S&&(x.me||Object.keys(x.S.log||{}).length||x.S.xp));
/* ---------- Kris's view: Nikol's progress ---------- */
function addBtn(){if(!REM.nikol||P.querySelector('.nkRepB'))return;const b=document.createElement('button');b.type='button';b.className='nkRepB';b.innerHTML='📊 Прогресът на Никол · Nikol’s progress';b.addEventListener('click',report);P.querySelector('.nkWho')?.after(b)}
const TITLES=['Новак','Ученичка','Откривателка','Отличничка','Звезда на класа','Гений','Легенда'];
const dayN=d=>Math.floor(Date.parse(d)/864e5);
function report(){const R=REM.nikol;if(!R)return;let S;try{S=JSON.parse(R.s)}catch(_){return}
 const les=api().LES,lv=Math.min(100,Math.floor((S.xp||0)/100)+1),today=api().today(),days=new Set(S.days||[]);
 let st=0,t=dayN(today);if(!days.has(today))t--;while(days.has(new Date(t*864e5).toISOString().slice(0,10))){st++;t--}
 const sr=Object.entries(S.sr||{}),mem=sr.filter(([,c])=>c.b>=3).length,miss=Object.values(S.miss||{});
 const row=l=>{const g=S.log?.[l.k],q=l.q||8,m=miss.filter(x=>x[0]===l.k).length,cards=sr.filter(([id])=>id.startsWith(l.k+':')),rem=cards.filter(([,c])=>c.b>=3).length,rc=S.rc?.[l.k];return {l,g,q,m,rem,n:cards.length,rc,score:g?g.best/q:0}};
 const rows=les.map(row),weak=rows.filter(r=>r.g&&(r.score<.75||r.m>1||(r.rc&&r.rc.p<60))).sort((a,b)=>a.score-b.score),notYet=rows.filter(r=>!r.g);
 const last=R.upd?new Date(R.upd).toLocaleString('bg-BG',{dateStyle:'medium',timeStyle:'short'}):'—';
 const box=document.querySelector('.nkRep')||document.body.appendChild(Object.assign(document.createElement('div'),{className:'nkRep'}));box.setAttribute('role','dialog');box.setAttribute('aria-label','Прогресът на Никол');
 box.innerHTML=`<div class="w"><div class="hd"><h2>📊 Прогресът на Никол</h2><button type="button" class="x">✕ Затвори</button></div><p class="sm">Последно учи: ${esc(last)} · обновява се на живо</p>
 <div class="kp"><div><b>Ниво ${lv}</b><small>${esc(TITLES[Math.min(lv-1,6)])} · ${S.xp||0} XP</small></div><div><b>🔥 ${st}</b><small>дни поред</small></div><div><b>🧠 ${mem}/${sr.length}</b><small>въпроса запомнени</small></div><div><b>📚 ${rows.filter(r=>r.g).length}/${les.length}</b><small>урока минати</small></div><div><b>🩹 ${miss.length}</b><small>грешки за поправяне</small></div><div><b>⚔️ ${S.bt?.best??'—'}${S.bt?.best!=null?'%':''}</b><small>рекорд в арената · ${S.bt?.wins||0} победи</small></div><div><b>🪙 ${S.tok??0}</b><small>жетона</small></div><div><b>💎 ${Object.keys(S.cr||{}).length}</b><small>кристала</small></div><div><b>📜 ${Object.keys(S.qc||{}).length}</b><small>мисии изпълнени</small></div></div>
 ${weak.length?`<h3>Нужда от помощ</h3><ul class="wk">${weak.map(r=>`<li><b>${esc(r.l.ico)} ${esc(r.l.n)}</b> · най-добре ${r.g.best}/${r.q}${r.m?` · ${r.m} грешки`:''}${r.rc?` · спомня си ${r.rc.p}%`:''}</li>`).join('')}</ul>`:''}
 <h3>Всички уроци</h3><div class="tb"><table><thead><tr><th>Урок</th><th>Най-добре</th><th>Пъти</th><th>Последно</th><th>Запомнени</th></tr></thead><tbody>${rows.map(r=>`<tr class="${r.g?'':'no'}"><td>${esc(r.l.ico)} ${esc(r.l.n)}</td><td>${r.g?r.g.best+'/'+r.q:'—'}</td><td>${r.g?.times||0}</td><td>${esc(r.g?.last||'—')}</td><td>${r.n?r.rem+'/'+r.n:'—'}</td></tr>`).join('')}</tbody></table></div>
 ${notYet.length?`<p class="sm">Още не е започнала: ${notYet.map(r=>esc(r.l.n)).join(', ')}.</p>`:''}</div>`;
 box.querySelector('.x').onclick=()=>box.remove();box.querySelector('.x').focus()}
addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.nkRep')?.remove()});
}
}
