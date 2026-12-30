/* Website-only extras: every login owns one game profile (members table).
   A new login creates its own profile and character here, the other players'
   profiles show in the lobby but stay locked, and a sign-out line sits on the picker. */
(function(){
const sb=window.atlasSB;if(!sb)return;
let MINE=null,EMAIL='';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const api=()=>window.nkApi;
const FIXED=['kris','nikol','krisg'];

async function load(){const {data:{session}}=await sb.auth.getSession();if(!session){window.atlasReadyDone?.();return}EMAIL=session.user.email||'';
 const {data}=await sb.from('members').select('profile').maybeSingle();MINE=data?.profile||null;
 if(MINE){let row=null;try{const {data:pl}=await sb.rpc('list_players');addProfiles(pl||[]);row=(pl||[]).find(x=>x.profile===MINE)}catch(_){}
  /* who is signed in, for the games in Kris's Atlas (nkApi only knows the last game profile opened) */
  const pr=api()?.PROF?.[MINE];window.atlasMe={w:MINE,n:String(row?.name||pr?.n||'Player').slice(0,24),i:String(row?.icon||pr?.i||'🧑‍🎓').slice(0,8)};dispatchEvent(new Event('atlas:me'))}
 window.atlasReadyDone?.();mark();
 /* while the player chooses, the game's own files are already on the way */if(MINE&&!navigator.connection?.saveData)setTimeout(()=>window.nkGame?.warm?.(),1200);
 if(!MINE)setTimeout(create,200)}

/* every other player becomes a profile button in the lobby */
function addProfiles(list){const A=api();if(!A)return;const P=document.getElementById('nkPick'),box=P?.querySelector('.nkWho');
 list.forEach(r=>{if(!r?.profile||FIXED.includes(r.profile))return;const nm=String(r.name||'Играч').slice(0,24),ic=String(r.icon||'🧑‍🎓').slice(0,8);
  A.PROF[r.profile]={key:'atlas.'+r.profile,n:nm,t:'Атласът на '+nm,i:ic};
  if(box&&!box.querySelector(`[data-nkwho="${CSS.escape(r.profile)}"]`)){const b=document.createElement('button');b.type='button';b.className='n';b.dataset.nkwho=r.profile;b.innerHTML=`<i>${esc(ic)}</i><b>${esc(nm)}</b><small>играч в Академията</small>`;box.append(b)}})}

/* Kris's Atlas is open to every player: its progress is saved per login (data/users/<id>), so nobody touches anybody else's */
const allowed=w=>MINE&&(w===MINE||w==='kris');
function mark(){const P=document.getElementById('nkPick');if(!P||!EMAIL)return;gamesRow(P);
 P.querySelectorAll('[data-nkwho]').forEach(b=>{const w=b.dataset.nkwho,ok=allowed(w);if(b.classList.contains('nkLocked')===!ok&&b.querySelector('.nkLk'))return;b.classList.toggle('nkLocked',!ok);b.querySelector('.nkLk')?.remove();
  b.insertAdjacentHTML('beforeend',ok?'<span class="nkLk mine">'+(w==='kris'?'✓ отворено за всички':'✓ твоят профил')+'</span>':'<span class="nkLk">🔒 профил на друг играч</span>')});
 if(!P.querySelector('.atlasOut')){const d=document.createElement('p');d.className='atlasOut';const s=document.createElement('span');s.textContent=(MINE?'Влязъл си като ':'Този имейл още няма профил: ')+EMAIL+' · ';
  if(!MINE){const c=document.createElement('button');c.type='button';c.textContent='Създай профил';c.onclick=create;d.append(s,c,document.createTextNode(' · '))}else d.append(s);
  const b=document.createElement('button');b.type='button';b.textContent='Изход';b.onclick=()=>window.atlasSignOut();d.append(b);(P.querySelector('.nkWho')||P.firstElementChild)?.after(d)}}

/* ---------- the games, on the first screen for every player (game 1, the old Academy, is paused: atlasGame1 in index.html) ---------- */
const GAMES=[
 {id:2,i:'🧙‍♀️',n:'Приключението на знанието',d:'Герои, битки и светове',c:'#6b3fd1'},
 {id:5,i:'🎭',n:'Руноград',d:'Строй, лови риба, пази града',c:'#7a2c4c'},
 {id:3,i:'💰',n:'The million',d:'15 въпроса до милиона · на английски',c:'#12154a'},
 {id:4,i:'🌍',n:'One topic',d:'Избери тема · на английски',c:'#1d5a45'}];
function gamesRow(P){if(!MINE||P.querySelector('.atlasGames'))return;const d=document.createElement('div');d.className='atlasGames';
 d.innerHTML='<h2>Избери игра · Choose a game</h2><div>'+GAMES.map(g=>`<button type="button" data-ag="${g.id}" style="--c:${g.c}"><em>${g.id===5?'Ново · тест':'Игра '+g.id}</em><i aria-hidden="true">${g.i}</i><b>${g.n}</b><small>${g.d}</small></button>`).join('')+'</div><h2>Или отвори профил · Or open a profile</h2>';
 P.querySelector('.nkWho')?.before(d);d.addEventListener('click',e=>{const b=e.target.closest('[data-ag]');if(b)play(+b.dataset.ag)})}
function play(g){if(g===5){location.href='runograd/';return}const P=document.getElementById('nkPick'),open=w=>P.querySelector(`[data-nkwho="${CSS.escape(w)}"]`)?.click();
 if(g>2){open('kris');location.hash=g===3?'million':'one';return}
 open(MINE);if(!P.hidden)return; /* this profile is playing on another device */
 setTimeout(()=>window.nkGame?.open(),250)}

/* ---------- a new player: name, girl or boy, and a hero ---------- */
const ICONS={f:['🦄','🌸','🦋','⭐','🐱','🌈'],m:['🦁','🚀','🐉','⚡','🐺','🏆']};
function create(){if(MINE||document.getElementById('atlasNew'))return;
 const heroes=window.nkGame?.heroes||[{id:'mage',n:'Магьосница',i:'🧙‍♀️'},{id:'knight',n:'Рицар',i:'🛡️'}];
 const st={name:'',sex:'f',hero:'princess',icon:'🦄'};
 const o=document.createElement('div');o.id='atlasNew';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','atlasNewT');document.body.append(o);
 const draw=()=>{o.innerHTML=`<form><div class="lg">✨🧙✨</div><h1 id="atlasNewT">Създай своя герой</h1><p>Добре дошъл в Академията на знанието! · Create your hero</p>
  <label>Как се казваш? · Your name<input name="nm" maxlength="24" autocomplete="nickname" required value="${esc(st.name)}" placeholder="напр. Филип"></label>
  <fieldset><legend>Ти си · You are</legend><div class="row">${[['f','👧 Момиче'],['m','👦 Момче']].map(([k,t])=>`<button type="button" data-sx="${k}" class="${st.sex===k?'on':''}" aria-pressed="${st.sex===k}">${t}</button>`).join('')}</div></fieldset>
  <fieldset><legend>Знак за профила · Profile badge</legend><div class="row">${ICONS[st.sex].map(i=>`<button type="button" data-ic="${i}" class="ic ${st.icon===i?'on':''}" aria-pressed="${st.icon===i}" aria-label="${i}">${i}</button>`).join('')}</div></fieldset>
  <fieldset><legend>Твоят герой · Your hero</legend><div class="grid">${heroes.map(h=>`<button type="button" data-hr="${esc(h.id)}" class="${st.hero===h.id?'on':''}" aria-pressed="${st.hero===h.id}"><i>${h.i}</i><span>${esc(h.n)}</span></button>`).join('')}</div><small>Можеш да го смениш по-късно в играта.</small></fieldset>
  <p class="msg" aria-live="polite"></p><button type="submit" class="go">Влез в портала ›</button></form>`;
  const f=o.querySelector('form');f.nm.addEventListener('input',()=>st.name=f.nm.value);
  o.querySelectorAll('[data-sx]').forEach(b=>b.onclick=()=>{st.sex=b.dataset.sx;st.icon=ICONS[st.sex][0];if(st.sex==='m'&&['princess','fairy','icequeen'].includes(st.hero))st.hero='knight';if(st.sex==='f'&&st.hero==='knight')st.hero='princess';draw()});
  o.querySelectorAll('[data-ic]').forEach(b=>b.onclick=()=>{st.icon=b.dataset.ic;draw()});
  o.querySelectorAll('[data-hr]').forEach(b=>b.onclick=()=>{st.hero=b.dataset.hr;draw()});
  f.addEventListener('submit',async e=>{e.preventDefault();const msg=o.querySelector('.msg'),nm=f.nm.value.trim().slice(0,24);if(!nm){msg.textContent='Напиши името си.';f.nm.focus();return}
   msg.textContent='Създаваме профила…';const go=o.querySelector('.go');go.disabled=true;
   const {data,error}=await sb.rpc('join_atlas',{p_name:nm,p_icon:st.icon});
   if(error||!data){go.disabled=false;msg.textContent='Не успяхме да създадем профила. Опитай пак след малко.';return}
   const p=String(data);try{localStorage.setItem('atlas.'+p,JSON.stringify({log:{},days:[],g2:{hero:st.hero,picked:1,sex:st.sex},sex:st.sex,upd:Date.now()}));localStorage.setItem('atlas.user',p)}catch(_){}
   msg.textContent='Готово! Отваряме портала…';setTimeout(()=>{location.hash='';location.reload()},600)})};
 draw();setTimeout(()=>o.querySelector('input')?.focus(),50)}

document.addEventListener('click',e=>{const b=e.target.closest('#nkPick [data-nkwho]');if(!b||!b.classList.contains('nkLocked'))return;e.preventDefault();e.stopImmediatePropagation()},true);
new MutationObserver(()=>mark()).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['hidden']});
sb.auth.onAuthStateChange((ev,s)=>{if(s)setTimeout(load,300)});
sb.auth.getSession().then(({data})=>{if(!data.session)window.atlasReadyDone?.()});
})();
