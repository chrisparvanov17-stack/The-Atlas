/* Live play over Supabase Realtime, made for a whole class on the free plan.
   The plan allows about 100 messages a second for everybody together, and one message to 30 players counts as 31. So:
   - the hall (everyone online) carries only who is here, where they are, and invitations;
   - movement goes to a small circle: up to about 6 players of the same land who see each other (`zo` in presence);
     with more players a land simply has more circles, and a friend, a party or a fight brings you into theirs;
   - movement is recorded and sent as a short piece of path every 0.3 to 4 seconds, the more players the longer;
     the others play the path back, so the walk stays smooth and only arrives a little later;
   - a race, a quiz or a duel talks on a channel of its own, for its players only;
   - who is alone sends nothing. */
window.atlasRoom=(sb,uid)=>{
const tab=Math.random().toString(36).slice(2,10),key=uid+':'+tab,now=()=>Date.now();
const FILL=6,FULL=8,TOP=12;            /* a circle is filled to FILL, split above FULL, friends may come in up to TOP */
const MOVES=60,FAST=40;                /* messages a second for all walking, for all racing */
const MOVE=['x','z','y','r','mv','em','ride'];
const SESS={g2race:1,g2sled:1,g2quiz:1,g2duel:1},NEAR={g2hit:1,g2flex:1,g2help:1,g2bld:1,g2f:1,kt:1,cb:1},PLAY={g2hit:1,g2flex:1},GROUP={g2camp:1};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),num=v=>Number.isFinite(+v)?+v:0;
const topicOk=s=>/^[\w:-]{1,60}$/.test(s);
let mine={},peers=Object.freeze([]),connected=false;
const subs=new Set(),conSubs=new Set(),onTopic=new Map(),live=new Map(),stats={sent:0};

/* ---------- one channel: joins, joins again after a break, and keeps early messages until it is open ---------- */
function open(name,{presence,get,up,down}){
 let ch=null,ok=false,dead=false,retry=null,tries=0;const wait=[];
 function join(){clearTimeout(retry);if(dead)return;if(ch){const old=ch;ch=null;try{sb.removeChannel(old)}catch(_){}}
  const c=ch=sb.channel(name,{config:{...(presence?{presence:{key}}:{}),broadcast:{self:false},private:true}});presence?.(c);
  c.on('broadcast',{event:'*'},({event,payload})=>{if(c===ch&&payload&&payload.k!==key)get(event,payload)})
   .subscribe(st=>{if(c!==ch||dead)return;
    if(st==='SUBSCRIBED'){ok=true;tries=0;up?.();const t=now();wait.splice(0).forEach(m=>t-m.t<8000&&send(m.e,m.d))}
    else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'||st==='CLOSED'){ok=false;down?.();/* a full server must not be stormed by everybody at once */
     clearTimeout(retry);retry=setTimeout(join,Math.min(30000,2500*2**tries++)*(.7+Math.random()*.8))}})}
 function send(event,d){if(dead)return;if(!ok){if(event!=='mv'&&wait.length<20)wait.push({e:event,d,t:now()});return}stats.sent++;
  return ch.send({type:'broadcast',event,payload:{k:key,...d}}).catch(()=>{})}
 join();
 return {name,send,track:p=>ch?.track(p).catch(()=>{}),state:()=>ch?ch.presenceState():{},ok:()=>ok,close(){dead=true;clearTimeout(retry);const c=ch;ch=null;if(c)try{sb.removeChannel(c)}catch(_){}}}}

/* ---------- telling the game ---------- */
const at=p=>p?.presence?.atlas;
function build(){const st=hall?hall.state():{},out=[];
 for(const [k,metas] of Object.entries(st)){const by=k.split(':')[0],me=k===key,base=(me?mine:metas[metas.length-1]?.p)||{},a=base.atlas,z=a?.zo,near=me||!!z&&z===zone,lv=!me&&near&&live.get(k)?.now;
  out.push(Object.freeze({peer:k,by,isMe:by===uid,sameTab:me,kind:'viewer',guest:false,near,presence:Object.freeze(lv?{...base,atlas:{...a,...lv}}:{...base}),updatedAt:now()}))}
 return Object.freeze(out)}
function fire(joined=[],left=[]){const old=new Set(peers.map(p=>p.peer));peers=build();const updated=peers.filter(p=>old.has(p.peer));subs.forEach(f=>{try{f({peers,joined,left,updated})}catch(e){console.error(e)}})}
const setConn=c=>{if(connected===c)return;connected=c;conSubs.forEach(f=>{try{f(c)}catch(e){}})};
function hand(topic,payload){(onTopic.get(topic)||[]).forEach(f=>{try{f({topic,data:payload.d,peer:payload.k,by:String(payload.k).split(':')[0],isMe:String(payload.k).split(':')[0]===uid,sameTab:false,kind:'viewer',guest:false})}catch(e){console.error(e)}})}

/* ---------- the hall: who is here. Supabase cuts a client that updates presence more than 5 times in 30 seconds ---------- */
let tracked='',trackT=null,synced=0;const tracks=[];
const stable=()=>{const a=mine.atlas;if(!a)return JSON.stringify(mine);const c={...a};MOVE.forEach(k=>delete c[k]);return JSON.stringify({...mine,atlas:c})};
function doTrack(){clearTimeout(trackT);trackT=null;if(!connected||!synced)return;const st=stable();if(st===tracked)return;
 const t=now();while(tracks.length&&t-tracks[0]>31000)tracks.shift();
 const w=tracks.length>=4?31000-(t-tracks[0]):tracks.length?700-(t-tracks[tracks.length-1]):0;
 if(w>0){trackT=setTimeout(doTrack,w+20);return}tracks.push(t);tracked=st;hall.track({p:mine})}
let hall=null;
hall=open('atlas-hall',{
 presence:c=>c.on('presence',{event:'sync'},()=>{if(!hall)return;synced=1;fire();settle();doTrack()})
  .on('presence',{event:'join'},({key:k})=>{if(!hall)return;const isNew=!peers.some(p=>p.peer===k);fire(isNew?build().filter(p=>p.peer===k):[])})
  /* an update of presence looks like leaving and coming back: only who is really gone has left */
  .on('presence',{event:'leave'},({key:k})=>{if(!hall||hall.state()[k])return;live.delete(k);fire([],[{peer:k}])}),
 /* first see who is here, then choose a circle and say it once */
 up(){tracked='';synced=0;setTimeout(()=>{if(connected&&!synced){synced=1;fire();settle();doTrack()}},2500);setConn(true)},down(){setConn(false)},
 get(topic,m){if(topic==='mv')return;const d=m.d;
  /* a game my party starts: listen along, also when I am still busy */
  if(SESS[topic]&&d?.t==='ask'&&d.pt&&d.pt===mine.atlas?.pid)session(topic,d.id);
  hand(topic,m)}});
const online=()=>Math.max(1,peers.length);

/* ---------- circles: the few players of a land who see each other ---------- */
let zone='',ring=null,want=null,moveT=0,crowdT=0;const met=new Set();
const place=a=>!a?'':a.tb?.in?'tb':a.land?'g-'+a.land:a.reg?'r-'+a.reg:'';
const inZone=z=>peers.filter(p=>!p.sameTab&&at(p)?.zo===z),where=z=>z.slice(0,z.lastIndexOf(':'));
function choose(pl){if(pl==='tb')return 'tb:0';/* one table for all */
 const n=new Map();for(const p of peers){const z=at(p)?.zo;if(!p.sameTab&&z&&where(z)===pl)n.set(z,(n.get(z)||0)+1)}
 const f=friendZone(pl);if(f)return f;
 let best='',bn=0;for(const [z,c] of n)if(c<FILL&&(c>bn||c===bn&&z<best)){best=z;bn=c}
 if(best)return best;for(let i=0;;i++)if(!n.has(pl+':'+i))return pl+':'+i}
/* somebody I go to, or the first of my party, decides where I belong */
function friendZone(pl){const z0=k=>{const z=at(peers.find(p=>p.peer===k))?.zo;return z&&where(z)===pl&&(z===zone||inZone(z).length<TOP)?z:''};
 if(want){if(now()>want.till)want=null;else{const z=z0(want.k);if(z)return z}}
 const id=mine.atlas?.pid;if(!id)return '';const my=[+mine.atlas.pj||0,key];
 const first=peers.filter(p=>!p.sameTab&&at(p)?.pid===id&&place(at(p))===pl).map(p=>[+at(p).pj||0,p.peer]).sort((a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:1))[0];
 return first&&(first[0]<my[0]||first[0]===my[0]&&first[1]<key)?z0(first[1]):''}
function enter(z){if(z===zone)return;ring?.close();ring=null;zone=z;live.clear();met.clear();rec.length=0;last=null;moveT=now();crowdT=now()+4000+Math.random()*3000;
 if(mine.atlas)mine.atlas={...mine.atlas,zo:z};
 if(z&&topicOk(z)){const r=open('atlas-z-'+z,{up:()=>{if(r===ring||!ring)hello()},get:(e,m)=>{if(z!==zone)return;if(e==='mv')return path(m);hand(e,m)}});ring=r}
 fire();doTrack()}
function settle(){if(!synced)return;const pl=place(mine.atlas);if(!pl){if(zone)enter('');return}
 if(!zone||where(zone)!==pl){enter(choose(pl));return}
 if(pl==='tb')return;
 const f=friendZone(pl);if(f&&f!==zone){enter(f);return}
 const all=inZone(zone),t=now();
 /* many came at the same moment: everybody counts the same way, and those over the limit open the next circles */
 if(all.length+1>FULL&&t>crowdT&&!f&&!want){const id=(k,a)=>(a?.pid||k)+'|'+k,l=[id(key,mine.atlas),...all.map(p=>id(p.peer,at(p)))].sort(),i=l.indexOf(id(key,mine.atlas));
  if(i>=FILL){const used=new Set(peers.map(p=>at(p)?.zo));let n=Math.floor((i-FILL)/FILL),k=0;for(;;k++)if(!used.has(pl+':'+k)&&n--===0)break;enter(pl+':'+k);return}crowdT=t+4000}
 for(const p of all)if(!met.has(p.peer)){met.add(p.peer);hello()}}
/* go to a player: my circle becomes theirs as soon as we are in one land. Resolves when their place is known */
async function near(k){if(!k||k===key)return;want={k,till:now()+30000};const t=now();settle();
 while(now()-t<2500){const p=peers.find(p=>p.peer===k);if(!p||place(at(p))!==place(mine.atlas))return;if(at(p)?.zo===zone&&live.get(k)?.now)return;await new Promise(r=>setTimeout(r,80));settle()}}

/* ---------- movement: recorded, sent as a piece of path, played back ---------- */
const rec=[];let last=null,helloT=null,emSent=0;
const snap=a=>[+num(a.x).toFixed(2),+num(a.z).toFixed(2),+num(a.y).toFixed(2),+num(a.r).toFixed(2),a.mv??0,a.ride?1:0];
const moved=(a,b)=>!b||Math.abs(a[0]-b[0])>.03||Math.abs(a[1]-b[1])>.03||Math.abs(a[2]-b[2])>.05||Math.abs(a[3]-b[3])>.06||a[4]!==b[4]||a[5]!==b[5];
function record(){const a=mine.atlas;if(!a||!zone)return;const s=snap(a),l=rec[rec.length-1];if(!moved(s,last))return;if(l&&now()-l.t<180&&l.s[4]===s[4]){return}last=s;rec.push({t:now(),s});if(rec.length>40)rec.splice(0,rec.length-40)}
function gap(){const all=inZone(zone),me=mine.atlas,far=me&&!all.some(p=>Math.hypot(num(at(p).x)-num(me.x),num(at(p).z)-num(me.z))<70);
 return clamp(online()*(all.length+1)*1000/MOVES,300,4000)*(far?2:1)}
function hello(){if(helloT)return;helloT=setTimeout(()=>{helloT=null;if(!mine.atlas||!zone||!inZone(zone).length)return;flush(1)},150+Math.random()*600)}
function flush(all){const a=mine.atlas,t=now();moveT=t;const s=rec.splice(0),em=a.em&&a.em.t!==emSent?a.em:null;if(em)emSent=em.t;
 if(!s.length){if(!all&&!em)return;s.push({t,s:last=snap(a)})}
 ring?.send('mv',{s:s.map(o=>[Math.min(9000,t-o.t),...o.s]),...(em?{em}:{})})}
function path(m){if(!Array.isArray(m.s)||!m.s.length)return;const t=now(),o=live.get(m.k)||{q:[],now:null,end:0};live.set(m.k,o);
 const span=num(m.s[0][0]);/* the whole piece is played after the one before it; what piled up is played faster */
 const from=Math.max(t+120,Math.min(o.end||0,t+600)),k=o.end>t+600?.6:1;if(k<1)o.q.forEach(q=>q.at=Math.min(q.at,from));
 m.s.slice(0,40).forEach(s=>o.q.push({at:from+(span-num(s[0]))*k,s}));o.end=from+span*k;if(m.em)o.em=m.em;if(!o.now){o.q=o.q.slice(-1);o.q[0].at=t;o.end=t}play()}
function play(){const t=now();let ch=0;for(const o of live.values()){let s=null;while(o.q.length&&o.q[0].at<=t)s=o.q.shift().s;const em=o.em;if(!s&&!em)continue;o.em=null;ch=1;
  o.now={...(o.now||{}),...(s?{x:num(s[1]),z:num(s[2]),y:num(s[3]),r:num(s[4]),mv:s[5],ride:!!s[6]}:{}),...(em?{em}:{})}}if(ch)fire()}

/* ---------- a race, a quiz, a duel: a channel for its players ---------- */
const rooms=new Map(),base=id=>String(id??'').split('-')[0];
function session(topic,id){id=topic+'-'+base(id);if(!topicOk(id))return null;let r=rooms.get(id);if(!r){r={t:now(),ch:open('atlas-s-'+id,{get:(e,m)=>{r.t=now();hand(e,m)}})};rooms.set(id,r)}r.t=now();return r}
/* how long to wait between two messages of a race with n players: all races online share the same allowance */
let fastT=0;
function pace(n,least=125){fastT=now();const f=Math.max(n,peers.filter(p=>at(p)?.f).length+(mine.atlas?.f?0:1));return clamp(f*n*1000/FAST,least,2000)}

const lastPlay={};
function emit(topic,d){if(!connected)return;
 if(SESS[topic]){const open=rooms.has(topic+'-'+base(d?.lb||d?.id));
  if(d?.t==='ask'){session(topic,d.id);return hall.send(topic,{d})}
  /* goodbye to nobody */
  if(!open&&(d?.t==='bye'||d?.t==='out'||d?.t==='end'))return;
  return session(topic,d?.lb||d?.id)?.ch.send(topic,{d})}
 /* the lobby and the journey of a group: only its members hear them */
 if(GROUP[topic])return party()?.send(topic,{d});
 if(topic==='g2f'&&d?.t==='call')return hall.send(topic,{d});
 if(NEAR[topic]){if(PLAY[topic]){const t=now();if(t-(lastPlay[topic]||0)<clamp(gap()/2,150,1500))return;lastPlay[topic]=t}
  /* friends of my party who are somewhere else hear about my fight too */
  if(topic==='g2f'&&mine.atlas?.pid&&peers.some(p=>!p.sameTab&&!p.near&&at(p)?.pid===mine.atlas.pid))party()?.send(topic,{d,z:zone});
  if(ring&&inZone(zone).length)return ring.send(topic,{d});return}
 return hall.send(topic,{d})}
let pch=null,pid='';
function party(){const id=mine.atlas?.pid||'';if(id!==pid){pch?.close();pch=null;pid=id;if(id&&topicOk(id))pch=open('atlas-p-'+id,{get:(e,m)=>{if(m.z&&m.z===zone)return;hand(e,m)}})}return pch}

setInterval(()=>{if(!connected)return;play();if(!mine.atlas||!zone||document.hidden)return;record();
 if(!inZone(zone).length){rec.length=0;return}
 const em=mine.atlas.em&&mine.atlas.em.t!==emSent;if((rec.length||em)&&now()-moveT>=(em?Math.min(600,gap()):gap()))flush()},80);
setInterval(()=>{if(!connected)return;settle();party();const f=now()-fastT<10000?1:0;if(mine.atlas&&!!mine.atlas.f!==!!f){patch({atlas:mine.atlas})}
 for(const [id,r] of rooms)if(now()-r.t>120000){r.ch.close();rooms.delete(id)}},1000);
function patch(p){Object.entries(p||{}).forEach(([k,v])=>{if(v===null)delete mine[k];else mine[k]=v});
 if(mine.atlas){const a={...mine.atlas};delete a.zo;delete a.f;if(zone)a.zo=zone;if(now()-fastT<10000)a.f=1;mine.atlas=a}
 if(!connected)return;if(where(zone)!==place(mine.atlas))settle();record();doTrack()}
return Object.freeze({
 presence:async p=>patch(p),
 peers:()=>peers,onPeers:fn=>{subs.add(fn);setTimeout(()=>fn({peers,joined:peers,left:[],updated:[]}),0);return()=>subs.delete(fn)},
 emit:async(topic,data)=>emit(topic,data),near,pace,_zone:()=>zone,_stats:stats,
 on:(topic,fn)=>{onTopic.set(topic,[...(onTopic.get(topic)||[]),fn]);return()=>onTopic.set(topic,(onTopic.get(topic)||[]).filter(x=>x!==fn))},
 connected:()=>connected,onConnection:fn=>{conSubs.add(fn);setTimeout(()=>fn(connected),0);return()=>conSubs.delete(fn)},
 canSendToClaudeSession:async()=>'off',sendToClaudeSession:async()=>{throw {code:'claude_unavailable'}}})};
