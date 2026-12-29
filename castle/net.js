/* A room for friends: a code of five signs is a live channel of its own on Supabase. The channel is private: only signed-in
   members of the site get in, with the login they already have. The one who made the room runs the match (host.js). */
const ABC='abcdefghjkmnpqrstuvwxyz23456789',fake=location.hostname==='localhost'&&new URLSearchParams(location.search).has('fake');
export const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>ABC[b%ABC.length]).join('');
export const clean=t=>{const c=String(t||'').toLowerCase().replace(/.*#k=/,'').replace(/[^a-z0-9]/g,'');return c.length===5?c:null};
export const ID=Math.random().toString(36).slice(2,11);
const script=u=>new Promise((y,n)=>{const s=document.createElement('script');s.src=u;s.onload=y;s.onerror=n;document.head.append(s)});
let sb;async function client(){if(!sb){if(!window.supabase)await script('../vendor/supabase.js');if(!window.ATLAS_CONFIG)await script('../config.js');const C=window.ATLAS_CONFIG;sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true}})}return sb}
/** get(message), gone(id) when somebody left. Throws 'login' without a login, 'net' without a connection. */
export async function room(c,get,gone){
 if(fake){const b=new BroadcastChannel('castle-'+c),seen=new Map;b.onmessage=e=>{const m=JSON.parse(e.data);seen.set(m.k,Date.now());m.t!=='ping'&&get(m)};const say=m=>b.postMessage(JSON.stringify({...m,k:ID}));const t=setInterval(()=>{say({t:'ping'});seen.forEach((v,k)=>{if(Date.now()-v>3000){seen.delete(k);gone(k)}})},500);return {send:say,close(){clearInterval(t);b.close()}}}
 const s=await client(),{data}=await s.auth.getSession();if(!data?.session)throw Error('login');await s.realtime.setAuth(data.session.access_token);
 const ch=s.channel('castle-'+c,{config:{private:true,presence:{key:ID},broadcast:{self:false}}}),left=new Map;
 ch.on('broadcast',{event:'m'},({payload:p})=>p&&p.k!==ID&&get(p)).on('presence',{event:'join'},({key})=>{clearTimeout(left.get(key));left.delete(key)})
  .on('presence',{event:'leave'},({key})=>{clearTimeout(left.get(key));left.set(key,setTimeout(()=>gone(key),9000))}); /* a phone may lose the line for a moment */
 await new Promise((y,n)=>{const t=setTimeout(()=>n(Error('net')),12000);ch.subscribe(st=>{if(st==='SUBSCRIBED'){clearTimeout(t);ch.track({on:1});y()}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){clearTimeout(t);n(Error('net'))}})});
 return {send:m=>ch.send({type:'broadcast',event:'m',payload:{...m,k:ID}}),close(){left.forEach(clearTimeout);s.removeChannel(ch)}}}
