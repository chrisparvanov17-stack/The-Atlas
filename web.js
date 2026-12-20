/* Website-only extras: each login owns one game profile (set in the members table),
   the other profiles are locked, and a sign-out line sits on the picker. */
(function(){
const sb=window.atlasSB;if(!sb)return;
let MINE=null,EMAIL='';
async function load(){const {data:{session}}=await sb.auth.getSession();if(!session)return;EMAIL=session.user.email||'';
 const {data}=await sb.from('members').select('profile').maybeSingle();MINE=data?.profile||null;mark()}
const allowed=w=>MINE&&(w===MINE||(w==='kris'&&MINE==='krisg'));
function mark(){const P=document.getElementById('nkPick');if(!P||!EMAIL)return;
 P.querySelectorAll('[data-nkwho]').forEach(b=>{const w=b.dataset.nkwho,ok=allowed(w);if(b.classList.contains('nkLocked')===!ok&&b.querySelector('.nkLk'))return;b.classList.toggle('nkLocked',!ok);b.querySelector('.nkLk')?.remove();
  b.insertAdjacentHTML('beforeend',ok?'<span class="nkLk mine">✓ твоят профил</span>':'<span class="nkLk">🔒 профил на друг играч</span>')});
 if(!P.querySelector('.atlasOut')){const d=document.createElement('p');d.className='atlasOut';const s=document.createElement('span');s.textContent=(MINE?'Влязъл си като ':'Този имейл още няма профил: ')+EMAIL+' · ';const b=document.createElement('button');b.type='button';b.textContent='Изход';b.onclick=()=>window.atlasSignOut();d.append(s,b);(P.querySelector('.nkWho')||P.firstElementChild)?.after(d)}}
document.addEventListener('click',e=>{const b=e.target.closest('#nkPick [data-nkwho]');if(!b||!b.classList.contains('nkLocked'))return;e.preventDefault();e.stopImmediatePropagation()},true);
new MutationObserver(()=>mark()).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['hidden']});
sb.auth.onAuthStateChange((ev,s)=>{if(s)setTimeout(load,300)});
})();
