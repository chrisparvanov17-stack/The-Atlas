/* How many live messages does a class send? Players without a screen, on a clock that runs faster than real time and a pretend
   Supabase that counts like the real one: every message sent is 1, and 1 more for every player it reaches.
   node tools/live/class.mjs [players] [lesson|village|race] [minutes] [old: git revision of claude-shim.js to compare with] */
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'),[N=30,MODE='lesson',MIN=6,OLD='']=process.argv.slice(2),n=+N;
let T=1.7e12,seq=0;const Q=[];/* the clock: a heap of things to do */
const up=i=>{while(i){const p=i-1>>1;if(less(Q[i],Q[p])){[Q[i],Q[p]]=[Q[p],Q[i]];i=p}else break}},less=(a,b)=>a.t<b.t||a.t===b.t&&a.i<b.i;
const add=(t,f)=>{const o={t,i:seq++,f};Q.push(o);up(Q.length-1);return o};
const pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=Q.length)break;if(c+1<Q.length&&less(Q[c+1],Q[c]))c++;if(less(Q[c],Q[i])){[Q[i],Q[c]]=[Q[c],Q[i]];i=c}else break}}return r};
const setT=(f,ms=0)=>add(T+Math.max(1,ms),f),clr=o=>{if(o){o.f=null;o.off=1}},setI=(f,ms)=>{const h={};const go=()=>{if(h.off)return;f();h.o=add(T+ms,go)};h.o=add(T+ms,go);return h};
class FDate extends Date{static now(){return T}}
let s0=20260101;const rnd=()=>(s0=(s0*1103515245+12345)&0x7fffffff)/0x7fffffff;const M={};for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=rnd;
/* the pretend server */
const CH=new Map(),per=new Map(),kinds={};const count=(kind,c,bytes)=>{const s=Math.floor((T-T0)/1000);per.set(s,(per.get(s)||0)+c);const k=kinds[kind]=kinds[kind]||[0,0];k[0]+=c;k[1]+=c*bytes};
function client(){return {channel(name,o){const key=o.config.presence?.key,h=[];const c={name,key,on(t,f,cb){h.push([t,f.event,cb]);return c},st:{},
  subscribe(cb){c.cb=cb;setT(()=>{if(c.off)return;const S=CH.get(name)||CH.set(name,{m:new Set(),p:{}}).get(name);S.m.add(c);c.st=JSON.parse(JSON.stringify(S.p));cb('SUBSCRIBED');c.fire('presence','sync',{});count('here',1,300)},120);return c},
  fire(t,e,x){for(const [a,b,f] of h)if(a===t&&(b==='*'||b===e))f(x)},
  async track(p){const S=CH.get(name);if(!S?.m.has(c))return;const v=JSON.parse(JSON.stringify([p])),was=S.p[key];S.p[key]=v;count('here',1+S.m.size,JSON.stringify(p).length);for(const m of S.m)setT(()=>{if(m.off)return;m.st[key]=v;m.fire('presence','join',{key});if(was)m.fire('presence','leave',{key});m.fire('presence','sync',{})},60)},
  async send({event,payload}){const S=CH.get(name);if(!S?.m.has(c))return;const s=JSON.stringify(payload);count(event==='__pos'||event==='mv'?'walk':event,S.m.size,s.length);for(const m of S.m)if(m!==c)setT(()=>{if(!m.off)m.fire('broadcast',event,{event,payload:JSON.parse(s)})},60)},
  presenceState:()=>c.st};return c},
 removeChannel(c){c.off=1;CH.get(c.name)?.m.delete(c)}}}
const code=OLD?(()=>{const s=execFileSync('git',['show',OLD+':claude-shim.js'],{cwd:dir,encoding:'utf8'}),i=s.indexOf('let ROOM=null'),j=s.indexOf('window.claude={use:');return s.slice(i,j)+';window.atlasRoom=(b,u)=>{sb=b;return room({user:{id:u}})};'})():fs.readFileSync(path.join(dir,'live-room.js'),'utf8');
const make=()=>{const w={};new Function('window','setTimeout','clearTimeout','setInterval','Date','Math','document','console','var sb;'+code)(w,setT,clr,setI,FDate,M,{hidden:false},console);return w.atlasRoom};
const T0=T,LAND=['hub','forest','bay','coast','caves','hill'],P=[];
for(let i=0;i<n;i++)setT(()=>{const R=make()(client(),'u'+i),p={R,i,land:'hub',x:rnd()*60-30,z:rnd()*60-30,r:0,go:0,mv:'idle',till:T+5000,lag:[]};P.push(p);p.seen=new Map();
 R.onPeers(()=>{});let last='';
 setI(()=>{/* the game: 120 ms like nikol-live.js */
  if(T>p.till){if(p.go){p.go=0;p.mv='idle';p.till=T+(MODE==='village'?1500+rnd()*2500:20000+rnd()*25000)}else{p.go=1;p.mv='run';p.r=rnd()*6.28;p.till=T+7000+rnd()*11000;if(MODE!=='village'&&rnd()<.2){p.land=LAND[Math.floor(rnd()*6)];p.x=rnd()*20;p.z=rnd()*20}}}
  if(p.go&&!p.race){if(rnd()<.06)p.r+=rnd()*2-1;p.x+=Math.sin(p.r)*.8;p.z+=Math.cos(p.r)*.8;if(Math.hypot(p.x,p.z)>60)p.r+=3.1}
  const o={g:1,who:'p'+i,n:'Player '+i,i:'🦁',lv:7,eq:{skin:null,robe:null,hair:null,hat:null,pet:null,mount:null,costume:null},on:true,v2:1,pid:'',pj:0,ar:1,land:p.land,hero:'knight',lk:{hs:'def',hc:'#4a2a1a',b:'m',wt:1,at:1},wr:{},pt:'',mt:'',x:+p.x.toFixed(2),z:+p.z.toFixed(2),y:0,r:+p.r.toFixed(2),mv:p.mv},s=JSON.stringify(o);if(s!==last){last=s;R.presence({atlas:o})}},120);
 if(MODE==='lesson')setI(()=>{if(!p.go)R.emit('g2f',{t:'st',fid:'f'+i,hp:5,max:9,land:p.land,n:'Player '+i,x:1,z:1,type:'cr_slime',s:1,ax:0,nm:'Monster',v:2,party:[{k:'x',n:'Player',h:5,mx:9}],ev:[]})},5000);
 if(MODE==='race'){const g=Math.floor(i/4),id='race'+g;setT(()=>{p.race=1;p.go=0;let sent=0;R.emit('g2race',{t:i%4?'in':'ask',id});setT(()=>setI(()=>{const t=T;if(t-sent<(R.pace?R.pace(4,110):110))return;sent=t;R.emit('g2race',{t:'p',id,x:1.11,z:2.22,vx:33.1,vz:12.2,h:1.234,pr:1234.5,s:123.4,l:2.2,f:0,e:0,...(i%4?{}:{b:[]})})},16),2500)},70000-i*1500)}
},i*2000);
const end=T0+MIN*60000;let max=0,k=0;while(Q.length&&Q[0].t<=end){const e=pop();T=e.t;if(e.f)e.f();if(++k%20===0)await null}
const S=[...Array(MIN*60)].map((_,i)=>per.get(i)||0),from=n*2+15,avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);let worst=0;for(let i=0;i+60<=S.length;i++)worst=Math.max(worst,avg(S.slice(i,i+60)));
console.log(`${OLD?'OLD '+OLD:'NEW'} · ${n} players · ${MODE}: ${avg(S.slice(from)).toFixed(1)} messages/s once all are in, busiest minute ${worst.toFixed(1)}/s (free plan: 100/s)`);
const tot=Object.values(kinds).reduce((a,b)=>a+b[1],0)/(MIN*60);console.log('  by kind /s:',Object.entries(kinds).map(([a,b])=>a+' '+(b[0]/(MIN*60)).toFixed(1)).join(', '),`· ${(tot/1024).toFixed(1)} KB/s · 2 million messages last ${(2e6/avg(S.slice(from))/3600).toFixed(1)} hours`);
if(!OLD){const z=new Map();P.forEach(p=>{const k=p.R._zone();z.set(k,(z.get(k)||0)+1)});console.log('  circles:',[...z].map(([a,b])=>a+'='+b).join(' '));
 let err=[],miss=0;for(const p of P)for(const q of P){if(p===q||p.R._zone()!==q.R._zone())continue;const o=p.R.peers().find(x=>x.by==='u'+q.i);if(!o){miss++;continue}err.push(Math.hypot(o.presence.atlas.x-q.x,o.presence.atlas.z-q.z))}err.sort((a,b)=>a-b);console.log(`  friends seen in the circle: ${err.length}, missing ${miss}, how far behind (middle/worst): ${(err[err.length>>1]||0).toFixed(1)} / ${(err[err.length-1]||0).toFixed(1)} m`)}
process.exit(0);
