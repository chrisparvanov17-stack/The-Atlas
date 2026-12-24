/* The recorded score of game 2: a small orchestra for every land, the fights and the story, and real wind, sea, rain, birds and footsteps.
   The files are in assets/score, made by tools/score. nikol-sound.js decides what should sound; this file loads it, loops it and blends it.
   If a file can't be loaded, has() says so and nikol-sound.js plays its old tune instead. */
(()=>{
const DIR='assets/score/',VER=(document.currentScript?.src||'').match(/\?.*$/)?.[0]||'',PRE=.15;
/* phones keep less music in memory */
const SMALL=!!(window.matchMedia?.('(pointer:coarse)').matches||navigator.deviceMemory<=4),ROOM=(SMALL?70:130)*1e6,RATE=SMALL?24000:32000;
let A=null,OUT=null,WIND=null,FXB=null,ECHO=null,LIST=null,FX=null,ask=0,dec=null,clickAt=0;
const now=()=>A.currentTime,ramp=(g,v,s)=>g.gain.setTargetAtTime(v,now(),Math.max(.01,s/3));

/* ---------- files: kept as sound while they fit, the longest unused leave first ---------- */
const BUF=new Map();
const get=async u=>{const r=await fetch(DIR+u+VER);if(!r.ok)throw new Error(u);return r};
const decode=ab=>new Promise((ok,no)=>{if(!dec){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;try{dec=new O(2,1,RATE)}catch(e){dec=A}}const p=dec.decodeAudioData(ab,ok,no);p?.catch?.(()=>{})});
const size=b=>b.length*b.numberOfChannels*4;
function tidy(){let n=0;for(const e of BUF.values())if(e.buf)n+=size(e.buf);if(n<=ROOM)return;
 for(const [k,e] of [...BUF].filter(([k,e])=>e.buf&&!e.use&&k!=='fx').sort((a,b)=>a[1].at-b[1].at)){if(performance.now()-e.at<8000)continue;n-=size(e.buf);BUF.delete(k);if(n<=ROOM)return}}
function load(f){let e=BUF.get(f);if(e){e.at=performance.now();return e}e={at:performance.now(),use:0,buf:null,bad:0};BUF.set(f,e);
 e.p=(async()=>{try{e.buf=await decode(await (await get(f+'.mp3')).arrayBuffer());e.at=performance.now();tidy()}catch(x){e.bad=1;/* try once more later, the connection may be back */setTimeout(()=>{if(BUF.get(f)===e)BUF.delete(f)},30000)}})();return e}
function begin(){if(ask)return;ask=1;Promise.all([get('list.json').then(r=>r.json()),get('fx.json').then(r=>r.json())]).then(([l,f])=>{LIST=l;FX=f;const e=load('fx');e.use=1;e.p.then(()=>{if(!e.buf)return;const d=e.buf.getChannelData(0);let m=0;while(m<d.length&&Math.abs(d[m])<.45&&m<RATE*.5)m++;clickAt=m<RATE*.5?m/e.buf.sampleRate:.1})}).catch(()=>{ask=2;setTimeout(()=>{ask=0},30000)})}

/* ---------- a piece of music: its parts start together and are blended by loudness ---------- */
const POS={};
class Track{
 constructor(key,o={}){const i=LIST[key];this.key=key;this.i=i;this.out=A.createGain();this.out.gain.value=0;this.out.connect(OUT);this.parts=[];this.t0=now()+.06;
  const at=i.o?0:(POS[key]||0)%i.l;this.t0-=at;
  i.s.forEach((s,k)=>{const e=BUF.get(key+'-'+s),src=A.createBufferSource(),g=A.createGain();e.use++;src.buffer=e.buf;g.gain.value=k&&!o.all?0:i.g?.[k]??1;
   if(!i.o){src.loop=true;src.loopStart=PRE;src.loopEnd=PRE+i.l;src.start(now()+.06,PRE+at)}else{if(i.le){src.loop=true;src.loopStart=i.i;src.loopEnd=i.le}src.start(now()+.06)}
   src.connect(g);g.connect(this.out);this.parts.push({src,g,e,v:-1})})}
 mix(k,v,s=2){const p=this.parts[k];if(!p||Math.abs(p.v-v)<.01)return;p.v=v;ramp(p.g,v*(this.i.g?.[k]??1),s)}
 vol(v,s=1){if(this.v===v)return;this.v=v;ramp(this.out,v,s)}
 loop(){return Math.max(0,(now()-this.t0)/this.i.l)}
 end(s=2){if(this.dead)return;this.dead=1;if(!this.i.o)POS[this.key]=Math.max(0,now()-this.t0);this.out.gain.cancelScheduledValues(now());ramp(this.out,0,s);const off=()=>{this.parts.forEach(p=>{try{p.src.stop()}catch(e){}p.src.disconnect();p.e.use--;p.e.at=performance.now()});this.out.disconnect()};setTimeout(off,s*1000+400)}}
const files=key=>LIST[key].s.map(s=>key+'-'+s);
/* yes: ready now; no: missing or broken; null: still on its way */
function has(key){if(!LIST){begin();return ask===2?false:null}if(!LIST[key])return false;const e=files(key).map(load);return e.some(x=>x.bad)?false:e.every(x=>x.buf)?true:null}
let cur=null,tense=null,duck=0;
/* key: the piece; o.heat 0..1: how hard the fight is; o.near 0..1: a monster is close; o.fade seconds */
function play(key,o={}){
 if(cur?.key!==key){if(has(key)!==true)return has(key);cur?.end(o.fade??2.4);cur=new Track(key,{});cur.vol(1,o.rise??1.6)}
 const n=cur.parts.length,t=cur;
 if(n===2){/* a land breathes: the melody comes, leaves, and once in a while the music steps back and only the place is heard */
  const l=t.loop(),q=Math.floor(l)%3,f=l%1;t.mix(1,o.quiet?0:q===1?0:q===2&&f>.55?0:1,5);t.mix(0,q===1&&f>.45?.42:1,7)}
 else if(n===3){const h=o.heat||0;t.mix(1,h>.2?1:.25,1.6);t.mix(2,h>.55?1:0,2.2)}
 if(o.near>0&&n===2){if(!tense&&has('tense')===true)(tense=new Track('tense')).vol(0,.1);tense?.vol(Math.min(1,o.near)*.95,1.8);t.mix(1,0,2)}
 else if(tense){tense.end(2.5);tense=null}
 const d=now()<duck?.22:1;t.vol(d,d<1?.5:2.5);return true}
function stop(s=1){cur?.end(s);tense?.end(s);cur=tense=null}
/* a short piece over the music: the music makes room for it */
const LATER={};
function moment(key,o={}){if(has(key)!==true){if(!LIST||!LIST[key])return false;const t=performance.now(),e=files(key).map(load);LATER[key]=t;Promise.all(e.map(x=>x.p)).then(()=>{if(performance.now()-t<900&&LATER[key]===t)moment(key,o)});return false}
 const t=new Track(key,{all:1});t.v=1;t.out.gain.value=o.v??1;duck=now()+Math.max(.6,t.i.l-(o.back??1.6));if(cur)cur.vol(.22,.4);setTimeout(()=>t.end(.3),(t.i.l+1)*1000);return true}
const warm=k=>{if(LIST&&LIST[k])files(k).forEach(load)};

/* ---------- the place: loops of wind, sea, rain, birds ---------- */
const BED={};
function bed(name,v,s=2){let b=BED[name];if(v<=.001){if(b){ramp(b.g,0,s);if(!b.off)b.off=performance.now()+s*1500+4000;else if(performance.now()>b.off){try{b.src.stop()}catch(e){}b.src.disconnect();b.g.disconnect();b.e.use--;delete BED[name]}}return}
 if(!FX?.air[name])return;const e=load('air-'+name);if(!e.buf)return;
 if(!b){const src=A.createBufferSource(),g=A.createGain(),l=FX.air[name];src.buffer=e.buf;src.loop=true;src.loopStart=PRE;src.loopEnd=PRE+l;g.gain.value=0;src.connect(g);g.connect(WIND);src.start(now(),PRE+Math.random()*l);e.use++;b=BED[name]={src,g,e}}
 b.off=0;ramp(b.g,v,s)}
const beds=(w,s)=>{for(const k of new Set([...Object.keys(BED),...Object.keys(w)]))bed(k,w[k]||0,s)};

/* ---------- one short real sound; never the same one twice in a row ---------- */
const last={};
function clip(name,v=.5,o={}){const q=FX?.fx[name],e=BUF.get('fx');if(!q||!e?.buf||!clickAt)return false;let k=o.k??Math.floor(Math.random()*q.length);if(o.k==null&&q.length>1&&k===last[name])k=(k+1)%q.length;last[name]=k;
 const [a,d]=q[k],s=A.createBufferSource(),g=A.createGain(),r=(o.r||1)*(1+(Math.random()-.5)*(o.wob??.08));s.buffer=e.buf;s.playbackRate.value=r;g.gain.value=v;let to=s;if(o.lp){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f);to=f}to.connect(g);let p=g;
 if(o.pan&&A.createStereoPanner){p=A.createStereoPanner();p.pan.value=o.pan;g.connect(p)}p.connect(o.air?WIND:FXB);if(o.echo)g.connect(ECHO);s.start(Math.max(now(),o.t||0),clickAt+a,d);s.onended=()=>{g.disconnect();if(p!==g)p.disconnect()};return true}

window.nkScore={/* the desk of nikol-sound.js: music, place, effects and the echo */
 desk(ctx,o){A=ctx;OUT=o.mus;WIND=o.air;FXB=o.fx;ECHO=o.echo;begin();return this},has,play,stop,moment,warm,beds,clip,
 key:()=>cur?.key,ready:()=>!!LIST,_:{BUF,BED,cur:()=>cur,tense:()=>tense,list:()=>LIST,fx:()=>FX,mem:()=>[...BUF.values()].reduce((n,e)=>n+(e.buf?size(e.buf):0),0),ROOM}};
})();
