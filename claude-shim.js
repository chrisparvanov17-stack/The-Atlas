/* The Atlas on its own website.
   The app was written for Claude's artifact runtime (window.claude.use('db'|'room'|'user'...)).
   This file gives it the same small API backed by Supabase: email login, saved documents
   (table public.docs) and a live channel for playing together. */
(function(){
const CFG=window.ATLAS_CONFIG||{};
const sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true},realtime:{params:{eventsPerSecond:20}}});
window.atlasSB=sb;
/* web.js resolves this once the player list is known, so saved data follows every profile */
{let r;window.atlasReady=new Promise(x=>r=x);window.atlasReadyDone=r;setTimeout(r,9000)}
let session=null,readyRes;const ready=new Promise(r=>readyRes=r);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- login screen ---------- */
function gate(){let g=document.getElementById('atlasGate');if(g)return g;g=document.createElement('div');g.id='atlasGate';g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');
 g.innerHTML=`<form><div class="lg">🗺️🦄🧙</div><h1>The Atlas</h1><p>Влез със своя имейл · Sign in with your email</p>
 <label>Имейл · Email<input type="email" name="e" autocomplete="email" required></label>
 <label>Парола · Password<input type="password" name="p" autocomplete="current-password" minlength="6" required></label>
 <p class="msg" aria-live="polite"></p>
 <button type="submit" name="in">Влез · Sign in</button>
 <button type="button" class="alt" data-up="1">Нов профил · Create account</button></form>`;
 document.body.append(g);const f=g.querySelector('form'),msg=g.querySelector('.msg');
 const go=async up=>{const e=f.e.value.trim().toLowerCase(),p=f.p.value;if(!e||p.length<6){msg.textContent='Въведи имейл и парола (поне 6 знака).';return}msg.textContent='…';
  const r=up?await sb.auth.signUp({email:e,password:p}):await sb.auth.signInWithPassword({email:e,password:p});
  if(r.error){msg.textContent=r.error.message==='Invalid login credentials'?'Грешен имейл или парола.':r.error.message;return}
  if(up&&!r.data.session){msg.textContent='Провери пощата си и натисни линка за потвърждение, после влез.';return}msg.textContent=''};
 f.addEventListener('submit',e=>{e.preventDefault();go(false)});g.querySelector('[data-up]').addEventListener('click',()=>go(true));return g}
/* Kris's Atlas also keeps its progress in this browser. When another player signs in on the same
   device, put the last player's copy aside and bring back this player's own, before anything syncs. */
const LOCAL=['rebuild-v1','atlas-v1'],OWN='atlas.owner';
async function ownCopy(s){try{const uid=s.user.id,get=k=>localStorage.getItem(k),own=get(OWN);if(own===uid)return true;
  const {data,error}=await sb.from('members').select('profile').maybeSingle(),kris=data?.profile==='krisg';
  if(!own&&error)return true;
  if(!own&&kris){localStorage.setItem(OWN,uid);return true}
  const from=own||'kris'; /* progress saved before this check existed belongs to Kris */
  let had=false;LOCAL.forEach(k=>{const cur=get(k),mine=get(k+'@'+uid)??(kris?get(k+'@kris'):null);
   if(cur!=null){localStorage.setItem(k+'@'+from,cur);localStorage.removeItem(k);had=true}
   if(mine!=null){localStorage.setItem(k,mine);localStorage.removeItem(k+'@'+uid);if(kris)localStorage.removeItem(k+'@kris');had=true}});
  localStorage.setItem(OWN,uid);if(had){location.reload();return false}}catch(_){}return true}
sb.auth.onAuthStateChange((ev,s)=>{session=s;const g=document.getElementById('atlasGate');
 if(s){g?.remove();setTimeout(()=>ownCopy(s).then(ok=>ok&&readyRes(s)),0);if(ev==='SIGNED_IN'&&window.__atlasSignedOut)location.reload()}else{window.__atlasSignedOut=1;if(document.body)gate();else addEventListener('DOMContentLoaded',gate)}});
sb.auth.getSession().then(({data})=>{if(!data.session){if(document.body)gate();else addEventListener('DOMContentLoaded',gate)}});
window.atlasSignOut=async()=>{await sb.auth.signOut();location.reload()};

/* ---------- db: documents by path ---------- */
const segs=p=>String(p).split('/').filter(Boolean);
const snapOf=(path,row,fromCache=false)=>({id:segs(path).slice(-1)[0],ref:{path},exists:!!row,data:()=>row?Object.freeze({...row.data}):undefined,metadata:{fromCache}});
/* Live news about saved data covers only the player's own private documents (data/users/...). Game progress (kids/...) is left out:
   every save would send the whole progress of one player to everybody online. nikol-sync.js asks for it now and then instead. */
const listeners=new Set();let rt=null;
function realtime(){if(rt)return;rt=sb.channel('docs').on('postgres_changes',{event:'*',schema:'public',table:'docs',filter:'path=lt.kids'},pl=>{const row=pl.new&&pl.new.path?pl.new:null,path=row?row.path:pl.old?.path;listeners.forEach(l=>{try{l(path,pl.eventType==='DELETE'?null:row)}catch(e){console.error(e)}})}).subscribe()}
function doc(path){path=segs(path).join('/');return {path,id:segs(path).slice(-1)[0],
 async get(){const {data,error}=await sb.from('docs').select('path,data,updated_at').eq('path',path).maybeSingle();if(error)throw error;return snapOf(path,data)},
 async set(obj){const {error}=await sb.from('docs').upsert({path,data:obj,updated_at:new Date().toISOString()},{onConflict:'path'});if(error)throw error},
 async update(patch){const cur=await this.get();await this.set({...(cur.exists?cur.data():{}),...patch})},
 async delete(){const {error}=await sb.from('docs').delete().eq('path',path);if(error)throw error},
 onSnapshot(fn,onErr){realtime();let alive=true;this.get().then(s=>alive&&fn(s)).catch(e=>onErr&&onErr({code:'upstream_error',message:String(e.message||e)}));
  const l=(p,row)=>{if(p===path&&alive)fn(snapOf(path,row))};listeners.add(l);return ()=>{alive=false;listeners.delete(l)}}}}
function collection(path){path=segs(path).join('/');const depth=segs(path).length+1;
 const inCol=p=>p.startsWith(path+'/')&&segs(p).length===depth;
 const q={path,doc:id=>doc(path+'/'+(id||Math.random().toString(36).slice(2,12))),
  async get(){const {data,error}=await sb.from('docs').select('path,data,updated_at').like('path',path.replace(/[%_]/g,'\\$&')+'/%');if(error)throw error;const docs=(data||[]).filter(r=>inCol(r.path)).map(r=>snapOf(r.path,r));return {docs,size:docs.length,empty:!docs.length,forEach:f=>docs.forEach(f),metadata:{fromCache:false}}},
  async add(obj){const d=q.doc();await d.set(obj);return d},
  where(){return q},orderBy(){return q},limit(){return q},
  onSnapshot(fn,onErr){realtime();let alive=true;const load=()=>q.get().then(s=>alive&&fn(s)).catch(e=>onErr&&onErr({code:'upstream_error',message:String(e.message||e)}));load();let t=null;
   const l=p=>{if(alive&&p&&inCol(p)){clearTimeout(t);t=setTimeout(load,150)}};listeners.add(l);return ()=>{alive=false;listeners.delete(l)}}};return q}
/* the small public part of everybody's game progress: first only the dates, then what changed since `had` ({profile: date}) */
async function kids(had={}){const L=await sb.from('docs').select('path,upd:data->upd').like('path','kids/%');if(L.error)throw L.error;
 const ch=(L.data||[]).filter(r=>+r.upd!==had[r.path.slice(5)]).map(r=>r.path),out={};if(!ch.length)return out;
 const R=await sb.from('docs').select('path,upd:data->upd,pub:data->pub').in('path',ch);if(R.error)throw R.error;
 const old=R.data.filter(r=>!r.pub).map(r=>r.path);/* saved before the public part existed */
 R.data.forEach(r=>{if(r.pub)out[r.path.slice(5)]={upd:+r.upd,s:JSON.stringify(r.pub)}});
 if(old.length){const O=await sb.from('docs').select('path,data').in('path',old);if(O.error)throw O.error;O.data.forEach(r=>{out[r.path.slice(5)]={upd:+r.data.upd,s:r.data.s}})}
 return out}
/* only the date of one document */
async function stamp(path){const {data,error}=await sb.from('docs').select('upd:data->upd').eq('path',path).maybeSingle();if(error)throw error;return data?+data.upd:0}
const DB=Object.freeze({doc,collection,kids,stamp});

/* ---------- user ---------- */
const COLORS=['#d9485f','#2f6fd6','#2f8f5b','#7b4cc9','#a0662a','#1b8a9a'];
const USER=Object.freeze({id:async()=>(await ready).user.id,me:async()=>{const s=await ready,e=s.user.email||'';return {id:s.user.id,name:e.split('@')[0],color:COLORS[[...s.user.id].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length]}},
 profiles:async ids=>ids.map(id=>({id,name:''})),canEdit:async()=>true,email:async()=>(await ready).user.email});

/* ---------- room: live play, in live-room.js ---------- */
let ROOM=null;const room=s=>ROOM||(ROOM=window.atlasRoom(sb,s.user.id));

window.claude={use:async name=>{const s=await ready;if(name==='db')return DB;if(name==='user')return USER;if(name==='room')return room(s);return null}};
})();
