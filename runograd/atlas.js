/* Руноград inside The Atlas: the login, the saved game and the lessons. game.js waits for window.RG_BOOT.
   - Login: the session of The Atlas (same site, same Supabase client). Nobody signed in, or no profile yet: back to The Atlas.
   - Saved game: one private document per login, data/users/<id>/runograd. The progress of the other game (kids/<profile>) is never read or written.
   - Lessons: ../nikol-lessons.js is the source. A lesson added there appears here by itself, after the ones already known. */
(()=>{'use strict';
const wait=t=>{const w=document.getElementById('wait');if(w){w.hidden=false;w.textContent=t}};
const home=()=>{location.replace('../');return new Promise(()=>{})};

/* ---------- lessons ---------- */
const TO={math:'math',bel:'bg',hist:'hist',nature:'sci',geo:'geo',eng:'eng'};
/* lessons with a shorter text of their own in lessons.js, by place in its list */
const OWN={b8:0,b9:1,b10:2,b11:3,n17:0,n19:1,n20:2,n21:3,g14:0,g15:1,g16:2,g20:3};
/* lesson 59 lives inside ../index.html, not in nikol-lessons.js, so its questions are repeated here */
const FR59={name:'Действия с обикновени дроби',text:['Реципрочната дроб получаваме, като обърнем дробта: на 7/9 е 9/7. Произведението им винаги е 1.','Да разделиш на дроб е същото като да умножиш по реципрочната ѝ.','Ред: първо скобите, после умножение и деление, накрая събиране и изваждане.'],items:[
['Коя е реципрочната дроб на 7/9?','9/7','7/9','1/9'],['(1/3 · 6) : 1/2 = ?','4','1','2/3'],['Кой знак е верен? 17/18 ? 0 = 0','·','+','−',':'],['2 1/3 − 3/14 · 7/9 = ?','2 1/6','1 1/2','13/42'],['(3/8 + 3/7) · 56/57 = ?','15/19','1','6/57'],['(7/8 + 14/15) : 7/40 = ?','10 1/3','7 1/2','1/3'],['17/35 : 4/7 + 3/35 : 4/7 = ?','1','4/7','20/35'],['3 3/7 : z = 5/14 − 1/7. Колко е z?','16','8','1/16']]};
const tx=v=>String(v&&typeof v==='object'?v.bg||v.en||'':v??'').replace(/<[^>]+>/g,'').replace(/\{(\d+)\|([^{}/]+)\/([^{}]+)\}/g,'$1 $2/$3').replace(/\{([^{}/]+)\/([^{}]+)\}/g,'$1/$2').replace(/[\p{Extended_Pictographic}\uFE0F]/gu,'').replace(/ {2,}/g,' ').trim();
const items=qz=>(qz||[]).map(q=>{const o=(q[1]||[]).map(tx),r=o[q[2]];return r==null?null:[tx(q[0]),r,...o.filter((_,i)=>i!==q[2])]}).filter(i=>i&&i[0]&&i.length>=3&&i.length<=6&&i.every(Boolean)&&new Set(i.slice(1)).size===i.length-1);
const lessons=()=>{const add={};
 for(const l of window.nkApi.LES){const s=TO[l.s],A=window.atlasLessons?.[l.k];if(!s||!A)continue;const it=items(A.qz);if(it.length<4)continue;
  const base=window.LESSONS[s],kept=OWN[l.k]!=null&&base.list?.[OWN[l.k]];
  (add[s]=add[s]||[]).push({key:l.k,name:kept?kept.name:l.n,text:kept?kept.text:(A.steps||[]).slice(0,4).map(x=>[tx(x.p),tx(x.r)].filter(Boolean).join(' ')).filter(Boolean),items:it})}
 (add.math=add.math||[]).unshift({key:'fr59',...FR59});
 for(const s in add){const b=window.LESSONS[s],first=['bg','sci','geo'].includes(s)?[]:b.list||[{...b}],mk=(l,i)=>({sub:b.sub,pow:b.pow,gives:b.gives,ex:'',kind:'ask',name:l.name,text:l.text,key:l.key,fresh:l.items.length,items:add[s].slice(0,i+1).flatMap(x=>x.items)});
  b.list=[...first.slice(0,1),...add[s].map(mk),...first.slice(1)]}};

/* ---------- playing with a friend ----------
   A code is a private Supabase channel of its own: only signed-in members get in. Everything goes by broadcast, about 5 times a second
   or less (game.js slows down with more players), because the free plan shares 100 messages a second between all games. */
window.RG_NET=async code=>{const {data:{session}}=await sb.auth.getSession();if(!session)return null;await sb.realtime.setAuth(session.access_token);
 const id=Math.random().toString(36).slice(2,11),seen=new Map();let me={},cb=()=>{},ok=false,gone=false;
 const ch=sb.channel('runograd-'+code,{config:{private:true,broadcast:{self:false}}}),tell=()=>cb([...seen].map(([k,v])=>[k,v[0]]));
 ch.on('broadcast',{event:'p'},({payload:m})=>{if(!m||typeof m.k!=='string'||m.k===id||m.k.length>12)return;if(m.bye)seen.delete(m.k);else if(m.p&&typeof m.p==='object'&&(seen.has(m.k)||seen.size<3))seen.set(m.k,[m.p,Date.now()]);tell()});
 const open=await new Promise(y=>{const t=setTimeout(()=>y(false),12000);ch.subscribe(st=>{ok=st==='SUBSCRIBED';if(ok){clearTimeout(t);y(true)}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){clearTimeout(t);y(false)}})});
 if(!open){sb.removeChannel(ch);return null}
 const iv=setInterval(()=>{let n=0;for(const[k,v]of seen)if(Date.now()-v[1]>8000){seen.delete(k);n=1}if(n)tell()},1000);
 return{set(p){me={...me,...p};if(ok&&!gone)Promise.resolve(ch.send({type:'broadcast',event:'p',payload:{k:id,p:me}})).catch(()=>{})},on(f){cb=f},leave(){gone=true;clearInterval(iv);Promise.resolve(ch.send({type:'broadcast',event:'p',payload:{k:id,bye:1}})).catch(()=>{}).then(()=>sb.removeChannel(ch))}}};

/* ---------- saved game ---------- */
let sb,path,KEY,known=0,dirty=false,busy=false,ready=false,stop=false,sentT=0;
const local=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(_){return null}};
const read=async()=>{const {data,error}=await sb.from('docs').select('data').eq('path',path).maybeSingle();if(error)throw error;return data?.data||null};
const stamp=async()=>{const {data,error}=await sb.from('docs').select('upd:data->upd').eq('path',path).maybeSingle();if(error)throw error;return data?+data.upd||0:0};
/* another device saved after this one: stop here, so that neither game writes over the other */
function other(){if(stop)return;stop=true;window.RG_STOP=1;const w=document.createElement('div');w.id='rgOther';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.innerHTML='<h2>Руноград е отворен на друго устройство</h2><p>Там има по-нов напредък. Продължи с него тук или се върни в The Atlas.</p><div class="row"><button class="go" type="button">Продължи тук</button><button type="button">Към The Atlas</button></div>';
 const [a,b]=w.querySelectorAll('button');a.onclick=()=>{try{localStorage.removeItem(KEY)}catch(_){}location.reload()};b.onclick=()=>{location.href='../'};document.body.append(w);a.focus()}
async function push(){if(!ready||busy||stop||!dirty)return;busy=true;sentT=Date.now();
 try{const u=await stamp();if(u>known){other();return}
  const s=local();if(!s)return;dirty=false;const upd=Math.max(Date.now(),known+1);const {error}=await sb.from('docs').upsert({path,data:{s:JSON.stringify(s),upd,v:1},updated_at:new Date().toISOString()},{onConflict:'path'});if(error)throw error;known=upd;try{localStorage.setItem(KEY+'.upd',upd)}catch(_){}
 }catch(_){dirty=true}finally{busy=false}}
/* called by game.js after every save on this device */
window.RG_SAVED=()=>{dirty=true};
window.RG_WIPE=async()=>{while(busy)await new Promise(r=>setTimeout(r,60));stop=true;const {error}=await sb.from('docs').delete().eq('path',path);if(error){stop=false;throw error}try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'.upd')}catch(_){}};
setInterval(()=>{if(Date.now()-sentT>20000)push()},3000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)push();else if(ready&&!stop&&!busy)stamp().then(u=>{if(u>known&&!busy)other()}).catch(()=>{})});
/* the newer of the two is kept. `.upd` is the date of the online save this device last saw, so a game played without internet is not lost:
   it goes up when nobody else has saved since, and otherwise the online one wins and this one stays aside under `.old` */
async function settle(){const d=await read(),mine=local();let seen=0;try{seen=+localStorage.getItem(KEY+'.upd')||0}catch(_){}
 known=d?+d.upd||0:0;
 if(d&&(!mine||known>seen)){try{if(mine)localStorage.setItem(KEY+'.old',JSON.stringify(mine));localStorage.setItem(KEY,d.s);localStorage.setItem(KEY+'.upd',known)}catch(_){}}
 else if(mine)dirty=true;
 ready=true}

window.RG_BOOT=(async()=>{
 lessons();window.RG_ATLAS=1;
 const C=window.ATLAS_CONFIG;sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
 const {data:{session}}=await sb.auth.getSession();if(!session)return home();
 const id=session.user.id;path='data/users/'+id+'/runograd';KEY=window.RG_KEY='runograd-v1@'+id;
 sb.auth.onAuthStateChange((e,s)=>{if(e==='SIGNED_OUT'||s&&s.user.id!==id)home()});
 const late=new Promise((_,no)=>setTimeout(()=>no(Error('late')),12000));
 try{const m=await Promise.race([sb.from('members').select('profile').maybeSingle(),late]);if(m.error)throw m.error;if(!m.data)return home();await Promise.race([settle(),late])}
 catch(e){/* no connection: play from this device if it has a game, and try to join the online one later */
  if(!local()){wait('Няма връзка с The Atlas. Провери интернета и опитай пак.');const b=document.createElement('button');b.className='go';b.textContent='Опитай пак';b.onclick=()=>location.reload();document.getElementById('wait').append(b);return new Promise(()=>{})}
  const again=async()=>{if(ready||stop)return;try{const u=await stamp(),seen=+localStorage.getItem(KEY+'.upd')||0;if(u>seen){other();return}known=u;ready=true;dirty=true}catch(_){setTimeout(again,15000)}};setTimeout(again,15000)}
})();
})();
