/* Play together: games 3 (The million) and 4 (One topic) of Kris's Atlas, online.
   Everybody gets the same question at the same moment on their own screen, with live scores.
   Presence key 'kg' says who is online and which game they are in; topic 'kg' carries the game.
   The player who creates a game hosts it: only the host's page knows the answers until the reveal. */
(()=>{
'use strict';
const LAD=[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000];
const KIND={mil:{n:'The million',i:'💰',qs:15,ms:45000},one:{n:'One topic',i:'🌍',qs:8,ms:30000}};
const SHOW=7000,MAX=8,BEAT=2000,GONE=9000;
const HELPS=[['half','✂️ 50:50'],['crowd','🗳️ Ask the audience'],['friend','👀 Look at a friend’s answer']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const num=(v,d=0)=>Number.isFinite(+v)?+v:d,str=(v,n)=>String(v??'').slice(0,n);
const eur=n=>'€'+num(n).toLocaleString('en'),safe=k=>k>=10?10:k>=5?5:0;
const me=()=>({w:'',n:'Player',i:'🧑‍🎓',...(window.atlasMe||{})});
const setH=(el,h)=>{if(el&&el._h!==h){const id=el.contains(document.activeElement)&&document.activeElement.id;el._h=h;el.innerHTML=h;if(id)document.getElementById(id)?.focus({preventScroll:true})}};

let room=null,on=false,peer='';
let C=null; /* the game I am in: {gid,host,V,pick,...} */
let H=null; /* the same game when I host it, with questions and answers */

/* ---------- who is online ---------- */
const kg=p=>{const k=p.presence?.kg;return k&&typeof k==='object'?k:null};
const peers=()=>(room?.peers()||[]).filter(p=>!p.sameTab&&kg(p));
function online(){const m=new Map();peers().forEach(p=>{const k=kg(p);if(p.isMe||k.w&&k.w===me().w)return;const id=k.w||p.by,o=m.get(id)||{ids:[],n:str(k.n,24)||'Player',i:str(k.i,8),g:''};o.ids.push(p.peer);if(k.g)o.g=str(k.g,12);m.set(id,o)});return [...m.values()]}
const openGames=()=>peers().filter(p=>kg(p).o&&KIND[kg(p).o.k]).map(p=>{const k=kg(p);return {host:p.peer,gid:str(k.g,12),k:k.o.k,t:str(k.o.t,30),c:num(k.o.c,1),p:!!k.o.p,n:str(k.n,24)||'Player',i:str(k.i,8)}});
let lastKg='';
function tell(){if(!room)return;const m=me(),o={w:m.w,n:m.n,i:m.i};if(C)o.g=C.gid;if(H&&H.ph!=='end')o.o={k:H.kind,t:H.topic,c:active().length,p:H.ph!=='lobby'?1:0};const s=JSON.stringify(o);if(s===lastKg)return;lastKg=s;room.presence({kg:o}).catch(()=>{lastKg=''})}
const emit=d=>room?.emit('kg',d).catch(()=>{});

/* ---------- questions ---------- */
/* text questions with four answers; "which year" becomes four years to pick from */
function plain(q){if(!q||!q.id||!q.q)return null;const base={id:q.id,q:q.q,f:q.f||'',c:q.cat||'',lv:q.lv||1};
 if(q.k==='year'){const st=Math.max(q.tol*2+1,5),t=new Date().getFullYear(),s=new Set([q.v]);for(let n=0;s.size<4&&n<60;n++){const y=q.v+(Math.floor(Math.random()*7)-3)*st;if(y>=q.mn&&y<=Math.min(q.mx,t))s.add(y)}return s.size<4?null:{...base,a:String(q.v),o:[...s].sort((a,b)=>a-b).map(String)}}
 if(q.k||!Array.isArray(q.o)||q.o.length<4||!q.o.includes(q.a))return null;
 return {...base,a:String(q.a),o:q.o.slice(0,4).map(String),svg:typeof q.svg==='string'&&q.svg.length<20000?'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(q.a==='Switzerland'?'25 0 100 100':'0 0 150 100')+'">'+q.svg+'</svg>':''}}
function gather(topic,n){const m=new Map();for(let t=0;t<8&&m.size<n*2;t++){let l=[];try{l=climbQs(topic)}catch(_){}l.forEach(q=>{const x=!m.has(q.id)&&plain(q);if(x&&x.o.includes(x.a))m.set(x.id,x)})}
 const all=shuffle([...m.values()]),out=[];for(let i=0;i<n&&all.length;i++){const want=1+i/n*5;let b=0;all.forEach((q,j)=>{if(Math.abs(q.lv-want)<Math.abs(all[b].lv-want))b=j});out.push(all.splice(b,1)[0])}return out.sort((a,b)=>a.lv-b.lv)}
/* these two are played on a picture, so they stay single player */
const topicList=()=>{try{return (window.atlasTopics?.()||[]).filter(t=>!['World map','Pictures','My lessons'].includes(t))}catch(_){return []}};

/* ---------- the host ---------- */
const active=()=>[...H.pl.values()].filter(p=>!p.gone);
const newP=(id,k)=>({p:id,n:str(k.n,24)||'Player',i:str(k.i,8)||'🧑‍🎓',sc:0,st:0,ok:0,t:0,used:{},pick:null,ms:0,hide:null,crowd:null,fr:null,last:0,res:null,gone:0,from:0,seen:Date.now()});
function create(kind,topic){if(!room||!peer){toast('Connecting to your friends… try again in a moment.');return}if(C)leave();
 const m=me();H={gid:Math.random().toString(36).slice(2,10),kind,topic:topic||'',ph:'lobby',i:0,qs:[],pl:new Map([[peer,newP(peer,m)]]),t0:0,why:'',beat:0};
 C={gid:H.gid,host:peer,V:null,pick:null,inv:new Set()};openBox();tell();cast();clearInterval(H.iv);H.iv=setInterval(tick,250)}
function startGame(){if(!H||!['lobby','end'].includes(H.ph))return;const K=KIND[H.kind],qs=gather(H.kind==='one'?H.topic:'',K.qs);
 if(qs.length<4){toast('Not enough questions in this topic yet. Pick another one.');return}
 H.qs=qs;H.i=0;H.why='';H.pl.forEach((p,id)=>{if(p.gone)H.pl.delete(id);else Object.assign(p,{sc:0,st:0,ok:0,t:0,used:{},from:0})});ask()}
function ask(){H.ph='ask';H.t0=Date.now();H.pl.forEach(p=>Object.assign(p,{pick:null,ms:0,hide:null,crowd:null,fr:null,last:0,res:null}));cast();tell()}
function reveal(){const q=H.qs[H.i];H.ph='rev';H.t0=Date.now();const dur=KIND[H.kind].ms;
 H.pl.forEach(p=>{if(p.gone||p.from>H.i)return;const ok=p.pick!=null&&q.o[p.pick]===q.a,was=p.sc;p.res=ok?1:0;if(ok){p.ok++;p.t+=p.ms}
  if(H.kind==='mil'){p.st=ok?p.st+1:safe(p.st);p.sc=p.st?LAD[p.st-1]:0}else if(ok)p.sc+=100+Math.round(50*Math.max(0,1-p.ms/dur));p.last=p.sc-was});cast()}
function finish(why){H.ph='end';H.why=why||'';cast();tell()}
function tick(){if(!H)return;const now=Date.now(),here=new Map(peers().map(p=>[p.peer,kg(p)]));
 let ch=false;
 here.forEach((k,id)=>{if(k.g!==H.gid)return;let p=H.pl.get(id);if(!p){if(active().length>=MAX)return;p=newP(id,k);if(H.ph==='ask')p.from=H.i+1;H.pl.set(id,p);ch=true}if(p.gone){p.gone=0;ch=true}p.seen=now});
 H.pl.forEach((p,id)=>{if(id===peer||p.gone)return;const k=here.get(id),left=k&&k.g!==H.gid;if(left?now-p.seen>1500:now-p.seen>GONE){ch=true;if(H.ph==='lobby')H.pl.delete(id);else p.gone=1}});
 if(ch)tell();
 const K=KIND[H.kind];
 if(H.ph==='ask'){const w=active().filter(p=>p.from<=H.i);if(now-H.t0>=K.ms||w.length&&w.every(p=>p.pick!=null)){reveal();return}}
 else if(H.ph==='rev'&&now-H.t0>=SHOW){H.i++;if(H.i>=H.qs.length){H.i--;finish()}else ask();return}
 if(ch||now-H.beat>BEAT)cast()}
/* what everyone may see: no answer before the reveal, and each pick only after it */
function view(){const q=H.qs[H.i],rev=H.ph==='rev',dur=H.ph==='ask'?KIND[H.kind].ms:SHOW;
 return {t:'s',gid:H.gid,host:peer,kind:H.kind,topic:H.topic,ph:H.ph,i:H.i,c:H.qs.length,why:H.why,left:Math.max(0,dur-(Date.now()-H.t0)),
  q:q&&(rev||H.ph==='ask')?{id:rev?q.id:'',q:q.q,o:q.o,cat:q.c,svg:q.svg||'',a:rev?q.o.indexOf(q.a):-1,f:rev?q.f:''}:null,
  pl:[...H.pl.values()].map(p=>({p:p.p,n:p.n,i:p.i,sc:p.sc,st:p.st,ok:p.ok,t:p.t,used:p.used,d:p.pick!=null?1:0,pick:rev?p.pick:null,res:p.res,last:p.last,gone:p.gone,wait:p.from>H.i?1:0,hide:p.hide,crowd:p.crowd,fr:p.fr}))}}
function cast(){H.beat=Date.now();const v=view();emit(v);apply(v)}
function hear(d,from){const p=H?.pl.get(from);if(!p||p.gone||d.gid!==H.gid||H.ph!=='ask'||d.i!==H.i||p.from>H.i)return;const q=H.qs[H.i];
 if(d.t==='a'){const k=d.pick|0;if(p.pick!=null||k<0||k>=q.o.length)return;p.pick=k;p.ms=Math.min(Date.now()-H.t0,Math.max(0,num(d.ms,KIND[H.kind].ms)));cast();return}
 if(d.t==='h'&&H.kind==='mil'&&p.pick==null&&!p.used[d.h]){const r=q.o.indexOf(q.a),vis=q.o.map((_,j)=>j).filter(j=>!p.hide?.includes(j));
  if(d.h==='half')p.hide=shuffle(q.o.map((_,j)=>j).filter(j=>j!==r)).slice(0,2);
  else if(d.h==='crowd'){const w=q.o.map((_,j)=>!vis.includes(j)?0:j===r?[6,3.6,2.4,1.6,1.15][Math.min(q.lv,5)-1]*(.75+Math.random()*.5):.35+Math.random()*.95),s=w.reduce((a,b)=>a+b,0);p.crowd=w.map(x=>Math.round(x/s*100))}
  else if(d.h==='friend'){const f=shuffle(active().filter(x=>x!==p&&x.pick!=null))[0];if(!f)return;p.fr={n:f.n,k:f.pick}}
  else return;p.used={...p.used,[d.h]:1};cast()}}

/* ---------- every player ---------- */
function join(gid,host){if(!room||!peer){toast('Connecting to your friends… try again in a moment.');return}if(C){if(C.gid===gid)return;leave()}C={gid,host,V:null,pick:null,since:performance.now(),inv:new Set()};openBox();tell()}
function leave(){if(H){if(H.ph!=='end'&&H.pl.size>1)finish('The player who made the game left.');clearInterval(H.iv);H=null}
 C=null;closeBox();tell()}
function apply(v){if(!C||v.gid!==C.gid||v.host!==C.host)return;const o=C.V,fresh=!o||o.ph!==v.ph||o.i!==v.i;
 if(o&&v.host!==peer&&(o.ph==='rev'&&v.ph==='ask'&&v.i===o.i&&v.i>0))return; /* late packet */
 C.V=v;C.heard=performance.now();C.end=C.heard+num(v.left);
 if(fresh){if(v.ph==='ask'){C.pick=null;C.mark=0;beep(520,.08)}
  const m=mine();
  if(v.ph==='rev'&&m&&!m.wait){if(m.res){beep(660,.12);beep(990,.22,.12)}else beep(190,.35);
   /* my own answers count in my own Atlas, like in a normal round */
   if(m.pick!=null&&!C.mark&&v.q?.id&&v.q.cat!=='My lessons'){C.mark=1;try{window.atlasMark?.(v.q.id,!!m.res,C.helped===v.i)}catch(_){}}}
  if(v.ph==='end')beep(784,.3)}
 /* my answer did not arrive: send it again */
 const m=mine();if(v.ph==='ask'&&C.pick!=null&&m&&!m.d&&!m.wait&&v.host!==peer)emit({t:'a',gid:C.gid,i:v.i,pick:C.pick,ms:C.ms,to:C.host});
 draw()}
const mine=()=>C?.V?.pl.find(p=>p.p===peer);
function answer(k){const v=C?.V,m=mine();if(!v||v.ph!=='ask'||C.pick!=null||!m||m.wait||m.hide?.includes(k))return;C.pick=k;C.ms=Math.max(0,KIND[v.kind].ms-(C.end-performance.now()));send({t:'a',gid:C.gid,i:v.i,pick:k,ms:C.ms});draw()}
function help(h){const v=C?.V;if(!v||C.pick!=null)return;C.helped=v.i;send({t:'h',gid:C.gid,i:v.i,h})}
const send=d=>{if(H)hear(d,peer);else emit({...d,to:C.host})};

/* ---------- invitations ---------- */
function invite(ids){if(!C||!H)return;ids.forEach(id=>{C.inv.add(id);emit({t:'inv',to:id,gid:H.gid,k:H.kind,tp:H.topic,n:me().n,i:me().i})});draw()}
function invited(d,from){if(d.to!==peer||C||!KIND[d.k])return;document.getElementById('kgI')?.remove();css();const el=document.createElement('div');el.id='kgI';el.setAttribute('role','alertdialog');el.setAttribute('aria-label','Invitation to a game');
 el.innerHTML='<i>'+esc(str(d.i,8))+'</i><p><b>'+esc(str(d.n,24)||'A friend')+' те кани на игра!</b><small>Invites you to play '+KIND[d.k].i+' '+KIND[d.k].n+(d.tp?' · '+esc(str(d.tp,30)):'')+'</small></p><button type="button" class="y">Играй · Play</button><button type="button" class="n" aria-label="Не сега · Not now">✕</button>';
 document.body.append(el);beep(660,.12);beep(880,.2,.12);const off=()=>el.remove();el.querySelector('.n').onclick=off;el.querySelector('.y').onclick=()=>{off();join(str(d.gid,12),from)};setTimeout(off,40000)}

/* ---------- sound ---------- */
let AC=null;function beep(f,d,at=0){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(_){}}

/* ---------- the screen ---------- */
const CSS=`.kgP{margin:0 0 16px;padding:18px;border-radius:20px;background:var(--ox);color:var(--ivory)}
.kgP h2{font:700 26px/1.1 var(--serif);margin:0 0 6px;color:inherit}.kgP p{margin:0 0 12px;font-size:16px;line-height:1.45}
.kgP .r{display:flex;flex-wrap:wrap;gap:10px}#app .kgP button{min-height:48px;padding:0 20px;border:0;border-radius:999px;background:#f2c14e;color:#2a1408;font-weight:800;font-size:16px}
.kgP .g{display:flex;align-items:center;gap:12px;margin:0 0 10px;padding:10px 10px 10px 16px;border-radius:16px;background:#ffffff1c}.kgP .g span{flex:1;min-width:0}.kgP .g b,.kgP .g small{display:block}
#kgI{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:10080;display:flex;align-items:center;gap:12px;width:min(520px,calc(100vw - 20px));box-sizing:border-box;padding:12px 14px;border-radius:20px;background:#5a0f1c;color:#f4ede2;border:2px solid #f2c14e;box-shadow:0 14px 40px #000a;font:15px/1.3 Inter,system-ui,sans-serif}
#kgI i{font-style:normal;font-size:34px}#kgI p{flex:1;margin:0;min-width:0}#kgI b,#kgI small{display:block}#kgI small{opacity:.85;margin-top:2px}#kgI button{flex:none;min-height:46px;border:0;border-radius:999px;font:800 15px Inter,system-ui,sans-serif;cursor:pointer}#kgI .y{padding:0 18px;background:#f2c14e;color:#2a1408}#kgI .n{width:46px;background:#ffffff26;color:#fff}
#kgB{position:fixed;inset:0;z-index:10060;overflow:auto;background:radial-gradient(120% 80% at 50% 0,#2a2f8f,#0c0d33 70%);color:#f7f2e4;font:17px/1.45 Inter,system-ui,sans-serif}
#kgB *{box-sizing:border-box}#kgB button,#kgB select{font:inherit}#kgB button{cursor:pointer}#kgB button:disabled{cursor:default}
#kgB :focus-visible{outline:3px solid #f2c14e;outline-offset:2px}
#kgB .t{display:flex;align-items:center;gap:12px;padding:12px max(16px,4vw)}#kgB .t b{flex:1;font:700 24px/1.1 var(--serif)}#kgB .t small{display:block;font:500 14px Inter,system-ui,sans-serif;opacity:.8;margin-top:3px}#kgB .t button{min-height:46px;padding:0 18px;border:0;border-radius:999px;background:#ffffff22;color:inherit;font-weight:700}
#kgB .m{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:22px;max-width:1080px;margin:0 auto;padding:8px max(16px,3vw) 40px}#kgB .m.l{grid-template-columns:minmax(0,640px);justify-content:center}
#kgB h1{font:700 clamp(32px,5vw,48px)/1.05 var(--serif);margin:10px 0 8px}#kgB h2{font:700 22px/1.2 var(--serif);margin:22px 0 10px}#kgB p{margin:0 0 12px}
#kgB .pl{list-style:none;margin:0;padding:0;display:grid;gap:8px}#kgB .pl li{display:flex;align-items:center;gap:10px;min-height:54px;padding:8px 14px;border-radius:16px;background:#ffffff14}#kgB .pl li.me{box-shadow:inset 0 0 0 2px #f2c14e}#kgB .pl li.off{opacity:.5}#kgB .pl i{font-style:normal;font-size:24px}#kgB .pl span{flex:1;min-width:0;overflow-wrap:anywhere}#kgB .pl small{display:block;font-size:13px;opacity:.85}#kgB .pl b{font-variant-numeric:tabular-nums;white-space:nowrap}
#kgB .pl button{min-height:44px;padding:0 16px;border:0;border-radius:999px;background:#f2c14e;color:#2a1408;font-weight:800}#kgB .pl button:disabled{background:#ffffff26;color:inherit}
#kgB select{width:100%;min-height:50px;padding:0 14px;border-radius:14px;border:2px solid #8b92e0;background:#1a1c55;color:inherit;font-weight:700}
#kgB .go{display:block;width:100%;min-height:58px;margin-top:20px;border:0;border-radius:16px;background:linear-gradient(#f6dc95,#d3a53a);color:#1b1437;font-weight:800;font-size:19px}#kgB .go.g{background:none;box-shadow:inset 0 0 0 2px #8b92e0;color:inherit;margin-top:10px}
#kgB .bar{height:10px;border-radius:9px;background:#ffffff22;overflow:hidden;margin:6px 0 14px}#kgB .bar u{display:block;height:100%;background:#f2c14e;transition:width .25s linear}
#kgB .hd{display:flex;justify-content:space-between;gap:10px;font-weight:700;color:#f6dc95}
#kgB .q{font:700 clamp(25px,3.6vw,36px)/1.15 var(--serif);margin:12px 0 18px;outline:0;text-wrap:balance}#kgB .fl{display:block;height:120px;margin:0 0 18px;border-radius:8px}
#kgB .an{display:grid;grid-template-columns:1fr 1fr;gap:12px}#kgB .an button{display:flex;align-items:center;gap:12px;min-height:66px;padding:12px 16px;border:2px solid #8b92e0;border-radius:18px;background:#1a1c55;color:inherit;text-align:left;font-weight:600}#kgB .an button>b{flex:none;color:#f6dc95}#kgB .an button>span{flex:1;overflow-wrap:anywhere}#kgB .an button>em{font-style:normal;font-size:20px;text-align:right}
#kgB .an .pk{background:#d3a53a;border-color:#f6dc95;color:#1b1437}#kgB .an .pk>b{color:inherit}#kgB .an .r{background:#1f7a4a;border-color:#7fe0ac;color:#fff}#kgB .an .w{background:#8f2638;border-color:#ff9aa8;color:#fff}#kgB .an .no{opacity:.25}
#kgB .hp{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}#kgB .hp button{min-height:46px;padding:0 16px;border:0;border-radius:999px;background:#ffffff22;color:inherit;font-weight:700}#kgB .hp button:disabled{opacity:.4}
#kgB .kgx{margin-top:16px;padding:14px 18px;border-radius:16px;background:#ffffff18}#kgB .kgx b{display:block}#kgB .kgx p{margin:4px 0 0}
#kgB .up{color:#9ff0c0}#kgB .dn{color:#ffb3bd}
#kgT{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10090;padding:12px 20px;border-radius:16px;background:#1b1437;color:#fff;border:1px solid #8b92e0;font:600 16px Inter,system-ui,sans-serif;max-width:calc(100vw - 24px)}
@media(max-width:820px){#kgB .m{grid-template-columns:minmax(0,1fr);gap:8px}#kgB .an{grid-template-columns:1fr;gap:9px}#kgB .an button{min-height:54px;padding:8px 14px}#kgB .q{margin:8px 0 12px}#kgB .fl{height:84px;margin-bottom:12px}}`;
function css(){if(document.getElementById('kgCss'))return;const s=document.createElement('style');s.id='kgCss';s.textContent=CSS;document.head.append(s)}
function toast(t){css();document.getElementById('kgT')?.remove();const d=document.createElement('div');d.id='kgT';d.setAttribute('role','status');d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),3200)}
let ov='',back=null;
function openBox(){css();if(document.getElementById('kgB'))return;document.getElementById('kgI')?.remove();back=document.activeElement;const b=document.createElement('div');b.id='kgB';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');b.setAttribute('aria-label','Play together');b.innerHTML='<div class="t"></div><div class="m l"></div>';ov=document.body.style.overflow;document.body.style.overflow='hidden';document.body.append(b);
 b.addEventListener('click',onClick);b.addEventListener('change',e=>{if(e.target.id==='kgTp'&&H){H.topic=e.target.value;tell();cast()}});draw();b.querySelector('button')?.focus()}
function closeBox(){const b=document.getElementById('kgB');if(!b)return;b.remove();document.body.style.overflow=ov;back?.focus?.({preventScroll:true})}
function onClick(e){const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.kx){leave();return}if(d.ks){startGame();return}if(d.kl&&H){H.ph='lobby';H.i=0;H.qs=[];cast();tell();return}
 if(d.ki){invite(d.ki.split(' '));return}if(d.ka!=null){answer(+d.ka);return}if(d.kh)help(d.kh)}
const rank=v=>v.pl.slice().sort((a,b)=>b.sc-a.sc||b.ok-a.ok||a.t-b.t);
const score=(v,p)=>v.kind==='mil'?eur(p.sc):num(p.sc)+' pts';
function draw(){const B=document.getElementById('kgB');if(!B||!C)return;const v=C.V,T=B.querySelector('.t'),M=B.querySelector('.m');
 const host=C.host===peer,k=v&&KIND[v.kind];
 setH(T,'<b>'+(k?k.i+' '+k.n:'Play together')+'<small>'+(v?(v.kind==='one'?(v.topic?esc(v.topic):'A bit of everything')+' · ':'')+v.pl.filter(p=>!p.gone).length+' playing':'Joining…')+'</small></b><button type="button" data-kx="1">'+(v&&(v.ph==='ask'||v.ph==='rev')?'Leave the game':'Close')+'</button>');
 const lob=!v||v.ph==='lobby'||v.ph==='end';M.classList.toggle('l',lob);
 if(!v){setH(M,'<div><h1>Joining the game…</h1><p>'+(performance.now()-C.since>9000?'No answer from this game. It may be over. Close this and start your own.':'One moment.')+'</p></div>');return}
 if(v.ph==='lobby'){const inn=new Set(v.pl.map(p=>p.p)),fr=online().filter(o=>!o.ids.some(id=>inn.has(id)));
  setH(M,'<div><h1>'+(host?'Who is playing?':'You’re in!')+'</h1><p>'+(v.kind==='mil'?'Fifteen questions, the same for everyone, 45 seconds each. A right answer takes you one step up. A wrong one drops you to your last safe step. The highest one wins.':'Eight questions, the same for everyone, 30 seconds each. A right answer gives 100 points, and up to 50 more if you are fast.')+'</p>'
   +'<ul class="pl">'+v.pl.map(p=>'<li class="'+(p.p===peer?'me':'')+'"><i>'+esc(p.i)+'</i><span><b>'+esc(p.n)+'</b><small>'+(p.p===v.host?'made this game':'ready')+(p.p===peer?' · you':'')+'</small></span><b>✓</b></li>').join('')+'</ul>'
   +(host?(v.kind==='one'?'<h2><label for="kgTp">Topic</label></h2><select id="kgTp">'+['',...topicList()].map(t=>'<option value="'+esc(t)+'"'+(t===v.topic?' selected':'')+'>'+(t?esc(t):'A bit of everything')+'</option>').join('')+'</select>':'')
     +'<h2>Friends online</h2>'+(fr.length?'<ul class="pl">'+fr.map((o,j)=>'<li><i>'+esc(o.i)+'</i><span><b>'+esc(o.n)+'</b><small>'+(o.g?'in another game':'online now')+'</small></span><button type="button" id="kgF'+j+'" data-ki="'+esc(o.ids.join(' '))+'"'+(o.g||o.ids.every(id=>C.inv.has(id))?' disabled':'')+'>'+(o.ids.every(id=>C.inv.has(id))?'Invited ✓':'Invite')+'</button></li>').join('')+'</ul>':'<p>'+(v.pl.length>1?'Everyone who is online is here.':'Nobody else is online right now. Ask a friend to open the Atlas and sign in. They will show up here by themselves.')+'</p>')
     +'<button type="button" class="go" id="kgS" data-ks="1">'+(v.pl.length>1?'Start with '+v.pl.length+' players':'Start alone')+'</button>'
    :'<p style="margin-top:20px">Waiting for '+esc(v.pl.find(p=>p.p===v.host)?.n||'the host')+' to start…</p>')+'</div>');return}
 const R=rank(v),m=mine();
 if(v.ph==='end'&&!num(v.c)){setH(M,'<div><h1>The game was closed</h1><p>'+esc(v.why)+'</p></div>');return}
 if(v.ph==='end'){const w=R[0];
  setH(M,'<div><h1>'+(!w?.sc?'The game is over':w.p===peer?'You win! 🏆':esc(w.n)+' wins! 🏆')+'</h1>'+(v.why?'<p>'+esc(v.why)+'</p>':'')+'<ol class="pl">'+R.map((p,j)=>'<li class="'+(p.p===peer?'me':'')+(p.gone?' off':'')+'"><i>'+(['🥇','🥈','🥉'][j]||esc(p.i))+'</i><span><b>'+esc(p.n)+'</b><small>'+num(p.ok)+' of '+num(v.c)+' right'+(p.gone?' · left':'')+'</small></span><b>'+score(v,p)+'</b></li>').join('')+'</ol>'
   +(host?'<button type="button" class="go" data-ks="1">Play again</button><button type="button" class="go g" data-kl="1">Back to the lobby</button>':v.why?'':'<p style="margin-top:20px">Stay here to play again when '+esc(v.pl.find(p=>p.p===v.host)?.n||'the host')+' starts.</p>')+'</div>');return}
 const q=v.q,rev=v.ph==='rev',wait=!m||m.wait,pick=rev?m?.pick:C.pick,done=C.pick!=null||rev||wait;if(!q)return;
 const others=v.pl.some(p=>p.p!==peer&&p.d&&!p.gone);
 const wh=j=>v.pl.filter(p=>p.pick===j).map(p=>esc(p.i)).join('');
 setH(M,'<div><div class="hd"><span>Question '+(v.i+1)+' of '+num(v.c)+(q.cat?' · '+esc(q.cat==='Eras'?'History of everything':q.cat):'')+'</span><span id="kgC"></span></div><div class="bar"><u id="kgU"></u></div>'
  +'<p class="q" aria-live="polite">'+esc(q.q)+'</p>'+(q.svg?'<img class="fl" alt="Flag to guess" src="data:image/svg+xml,'+encodeURIComponent(q.svg).replace(/'/g,'%27')+'">':'')
  +'<div class="an">'+q.o.map((o,j)=>{const no=m?.hide?.includes(j);return '<button type="button" id="kgA'+j+'" data-ka="'+j+'" class="'+(rev?(j===q.a?'r':j===pick?'w':''):j===pick?'pk':no?'no':'')+'"'+(done||no?' disabled':'')+'><b>'+'ABCD'[j]+'</b><span>'+esc(o)+(m?.crowd&&!rev?' · '+num(m.crowd[j])+'%':'')+'</span>'+(rev?'<em>'+wh(j)+'</em>':'')+'</button>'}).join('')+'</div>'
  +(m?.fr&&!rev?'<div class="kgx"><b>👀 '+esc(m.fr.n)+' picked '+'ABCD'[m.fr.k|0]+'</b><p>Friends can be wrong too.</p></div>':'')
  +(rev?'<div class="kgx" role="status"><b>'+(wait?'':m.res?'Right! ':pick==null?'Time is up. ':'Not this time. ')+'The answer is '+esc(q.o[q.a])+'.</b><p>'+esc(q.f)+'</p></div>':wait?'<div class="kgx"><b>You joined in the middle of a question.</b><p>You play from the next one.</p></div>':C.pick!=null?'<div class="kgx" role="status"><b>Answer locked in.</b><p>Waiting for the others…</p></div>':'')
  +(!done&&v.kind==='mil'?'<div class="hp">'+HELPS.map(([id,n])=>'<button type="button" id="kgH'+id+'" data-kh="'+id+'"'+(m.used?.[id]||id==='friend'&&!others?' disabled':'')+'>'+n+'</button>').join('')+'</div>':'')+'</div>'
  +'<div><h2 style="margin-top:0">Scores</h2><ol class="pl">'+R.map(p=>'<li class="'+(p.p===peer?'me':'')+(p.gone?' off':'')+'"><i>'+esc(p.i)+'</i><span><b>'+esc(p.n)+'</b><small>'+(p.gone?'left':rev?(p.wait?'joins next':p.last>0?'<span class="up">+'+(v.kind==='mil'?'1 step':num(p.last))+'</span>':p.last<0?'<span class="dn">back to '+eur(p.sc)+'</span>':p.res?'right':'<span class="dn">wrong</span>'):p.wait?'joins next':p.d?'✓ answered':'thinking…')+'</small></span><b>'+score(v,p)+'</b></li>').join('')+'</ol></div>');
 clock()}
function clock(){const v=C?.V,el=document.getElementById('kgC'),u=document.getElementById('kgU');if(!v||!el||!u)return;const left=Math.max(0,C.end-performance.now()),ask=v.ph==='ask';const s=ask?Math.ceil(left/1000)+' s':'Next in '+Math.ceil(left/1000);if(el.textContent!==s)el.textContent=s;u.style.width=(left/(ask?KIND[v.kind].ms:SHOW)*100).toFixed(1)+'%'}
setInterval(()=>{if(!C)return;clock();
 /* the host's page closed or lost its connection */
 const v=C.V,now=performance.now();if(C.host===peer)return;if(!v){if(now-C.since>9000)draw();return}
 if(v.ph!=='end'&&now-C.heard>12000){C.V={...v,ph:'end',why:'The connection to the player who made the game was lost.'};draw()}},250);

/* my keys must not move the hero of game 2 behind this screen */
addEventListener('keydown',e=>{if(!C||!document.getElementById('kgB'))return;e.stopImmediatePropagation();if(e.target.tagName==='SELECT')return;const v=C.V;
 if(e.key==='Escape'&&(!v||v.ph==='lobby'||v.ph==='end')){leave();return}
 if(/^[1-4]$/.test(e.key)&&v?.ph==='ask')answer(+e.key-1);
 if(e.key==='Tab'){const f=[...document.querySelectorAll('#kgB button:not(:disabled),#kgB select')];if(!f.length)return;const i=f.indexOf(document.activeElement);if(i<0||!e.shiftKey&&i===f.length-1||e.shiftKey&&i===0){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}},true);

/* ---------- the panel on the Games pages ---------- */
function panel(){const el=document.getElementById('game');if(!el)return;const one=el.querySelector('.pds'),mil=el.querySelector('.mqh'),hub=el.querySelector('.gpts');let P=el.querySelector('.kgP');
 if(!one&&!mil&&!hub){P?.remove();return}css();if(!P){P=document.createElement('div');P.className='kgP';P.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.kn)create(b.dataset.kn,'');else if(b.dataset.kj){const g=openGames().find(x=>x.gid===b.dataset.kj);if(g)join(g.gid,g.host)}})
  ;const at=mil||one||hub;at.parentNode.insertBefore(P,at.parentNode===el?el.firstChild:at)}
 const fr=online(),g=openGames(),kinds=mil?['mil']:one?['one']:['mil','one'];
 setH(P,'<h2>👥 Play with friends</h2>'+g.map(x=>'<div class="g"><span><b>'+esc(x.i)+' '+esc(x.n)+'’s game</b><small>'+KIND[x.k].i+' '+KIND[x.k].n+(x.t?' · '+esc(x.t):'')+' · '+x.c+(x.c===1?' player':' players')+(x.p?' · already started':'')+'</small></span><button type="button" data-kj="'+esc(x.gid)+'">Join</button></div>').join('')
  +'<p>'+(!on?'Connecting…':fr.length?'🟢 Online now: '+fr.map(o=>esc(o.i)+' '+esc(o.n)).join(', ')+'. The same questions for everyone, at the same time.':'The same questions for everyone, at the same time, each on your own screen. Nobody else is online yet.')+'</p><div class="r">'+kinds.map(k=>'<button type="button" data-kn="'+k+'"'+(on?'':' disabled')+'>'+KIND[k].i+' Play '+(k==='mil'?'The million':'One topic')+' together</button>').join('')+'</div>')}
const boot=()=>{const el=document.getElementById('game');if(el)new MutationObserver(panel).observe(el,{childList:true});panel()};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else boot();

(async()=>{try{room=await window.claude?.use?.('room')}catch(_){}if(!room)return;
 if(window.atlasSB&&!window.atlasMe)await new Promise(r=>{addEventListener('atlas:me',r,{once:true});setTimeout(r,9000)});
 addEventListener('atlas:me',()=>tell());
 const upd=()=>{const p=room.peers().find(x=>x.sameTab);if(p)peer=p.peer;panel();if(C?.V?.ph==='lobby')draw()};
 room.onConnection?.(c=>{on=c;upd()});if(!room.onConnection)on=true;
 let t=0;room.onPeers(()=>{if(!t)t=setTimeout(()=>{t=0;upd()},200)});
 room.on('kg',({data:d,peer:from,sameTab})=>{if(sameTab||!d||typeof d!=='object')return;
  if(d.t==='s'){if(from===d.host&&C&&!H&&Array.isArray(d.pl)&&KIND[d.kind]&&(!d.q||Array.isArray(d.q.o)))apply(d)}
  else if(d.t==='inv')invited(d,from);
  else if(H&&d.to===peer)hear(d,from)});
 tell()})();
window.kgTogether={create,join,leave,_:()=>({C,H,peer,room})};
})();
