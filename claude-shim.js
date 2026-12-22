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
const listeners=new Set();let rt=null;
function realtime(){if(rt)return;rt=sb.channel('docs').on('postgres_changes',{event:'*',schema:'public',table:'docs'},pl=>{const row=pl.new&&pl.new.path?pl.new:null,path=row?row.path:pl.old?.path;listeners.forEach(l=>{try{l(path,pl.eventType==='DELETE'?null:row)}catch(e){console.error(e)}})}).subscribe()}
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
const DB=Object.freeze({doc,collection});

/* ---------- user ---------- */
const COLORS=['#d9485f','#2f6fd6','#2f8f5b','#7b4cc9','#a0662a','#1b8a9a'];
const USER=Object.freeze({id:async()=>(await ready).user.id,me:async()=>{const s=await ready,e=s.user.email||'';return {id:s.user.id,name:e.split('@')[0],color:COLORS[[...s.user.id].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length]}},
 profiles:async ids=>ids.map(id=>({id,name:''})),canEdit:async()=>true,email:async()=>(await ready).user.email});

/* ---------- room: live play over Supabase Realtime ----------
   Presence (who is here) is sent rarely: Supabase cuts clients that update presence often.
   Movement goes over broadcast, which is made for frequent small messages. */
let ROOM=null;
function room(s){if(ROOM)return ROOM;const tab=Math.random().toString(36).slice(2,10),uid=s.user.id,key=uid+':'+tab;
 let ch=null,mine={},peers=Object.freeze([]),subs=new Set(),onTopic=new Map(),connected=false,conSubs=new Set(),pend=null,lastSend=0,lastTrack=0,tracked='',trackT=null,retry=null;const live={};
 const MOVE=['x','z','y','r','mv','em','ride'];
 const stable=()=>{const a=mine.atlas;if(!a)return JSON.stringify(mine);const c={...a};MOVE.forEach(k=>delete c[k]);return JSON.stringify({...mine,atlas:c})};
 const build=()=>{const st=ch?ch.presenceState():{},out=[];Object.entries(st).forEach(([k,metas])=>{const m=metas[metas.length-1]||{};const by=k.split(':')[0];const base=(k===key?mine:m.p)||{};const lv=k!==key&&live[k];const pr=lv?{...base,...lv,atlas:{...(base.atlas||{}),...(lv.atlas||{})}}:base;out.push(Object.freeze({peer:k,by,isMe:by===uid,sameTab:k===key,kind:'viewer',guest:false,presence:Object.freeze({...pr}),updatedAt:Date.now()}))});return Object.freeze(out)};
 const fire=(joined=[],left=[])=>{const old=new Map(peers.map(p=>[p.peer,p]));peers=build();const updated=peers.filter(p=>old.has(p.peer));subs.forEach(f=>{try{f({peers,joined,left,updated})}catch(e){console.error(e)}})};
 const setConn=c=>{if(connected===c)return;connected=c;conSubs.forEach(f=>{try{f(c)}catch(e){}})};
 const doTrack=()=>{clearTimeout(trackT);trackT=null;if(!connected)return;const st=stable(),now=Date.now();if(st===tracked)return;if(now-lastTrack<8000){trackT=setTimeout(doTrack,8000-(now-lastTrack));return}lastTrack=now;tracked=st;ch.track({p:mine}).catch(()=>{})};
 function join(){clearTimeout(retry);if(ch){try{sb.removeChannel(ch)}catch(_){}}tracked='';
  const c=sb.channel('atlas-live',{config:{presence:{key},broadcast:{self:false},private:true}});ch=c;
  c.on('presence',{event:'sync'},()=>fire()).on('presence',{event:'join'},({key:k})=>fire(build().filter(p=>p.peer===k))).on('presence',{event:'leave'},({key:k})=>{delete live[k];fire([],[{peer:k}])})
   .on('broadcast',{event:'*'},({event,payload})=>{if(event==='__pos'){if(payload&&payload.k!==key){live[payload.k]=payload.p||{};fire()}return}(onTopic.get(event)||[]).forEach(f=>{try{f({topic:event,data:payload?.d,peer:payload?.k,by:payload?.k?.split(':')[0],isMe:payload?.k?.split(':')[0]===uid,sameTab:payload?.k===key,kind:'viewer',guest:false})}catch(e){console.error(e)}})})
   .subscribe(st=>{if(c!==ch)return;if(st==='SUBSCRIBED'){setConn(true);doTrack();send()}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'||st==='CLOSED'){setConn(false);retry=setTimeout(join,5000)}})}
 const send=()=>{if(!connected)return;const now=Date.now();if(now-lastSend<150){clearTimeout(pend);pend=setTimeout(send,150-(now-lastSend));return}lastSend=now;ch.send({type:'broadcast',event:'__pos',payload:{k:key,p:mine}}).catch(()=>{});doTrack()};
 setInterval(()=>{if(connected)ch.send({type:'broadcast',event:'__pos',payload:{k:key,p:mine}}).catch(()=>{})},4000);
 join();
 ROOM=Object.freeze({
  presence:async patch=>{Object.entries(patch||{}).forEach(([k,v])=>{if(v===null)delete mine[k];else mine[k]=v});send()},
  peers:()=>peers,onPeers:(fn)=>{subs.add(fn);setTimeout(()=>fn({peers,joined:peers,left:[],updated:[]}),0);return()=>subs.delete(fn)},
  emit:async(topic,data)=>{if(connected)await ch.send({type:'broadcast',event:topic,payload:{k:key,d:data}})},
  on:(topic,fn)=>{const a=onTopic.get(topic)||[];a.push(fn);onTopic.set(topic,a);return()=>{const b=onTopic.get(topic)||[];onTopic.set(topic,b.filter(x=>x!==fn))}},
  connected:()=>connected,onConnection:fn=>{conSubs.add(fn);setTimeout(()=>fn(connected),0);return()=>conSubs.delete(fn)},
  canSendToClaudeSession:async()=>'off',sendToClaudeSession:async()=>{throw {code:'claude_unavailable'}}});
 return ROOM}

window.claude={use:async name=>{const s=await ready;if(name==='db')return DB;if(name==='user')return USER;if(name==='room')return room(s);return null}};
})();
