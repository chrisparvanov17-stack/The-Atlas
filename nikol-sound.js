/* The sound of game 2: music, the air around you, footsteps, spells and hits.
   The recorded score and the real sounds come from nikol-score.js (SC). The tunes and sounds made in code here stay as the
   second layer, and play alone when the recordings can't be loaded.
   Everything runs through one quiet mix, so nothing gets louder than the voice that reads the questions. */
(()=>{
/* the player of the recordings comes with this file, in the same version */
let SC=window.nkScore||null,scBad=false;if(!SC){const src=document.currentScript?.src||'',q=document.createElement('script');q.src=src.replace(/nikol-sound\.js.*$/,'')+'nikol-score.js'+(src.match(/\?.*$/)?.[0]||'');q.onload=()=>{SC=window.nkScore||null;if(A)SC?.desk(A,{mus,air,fx,echo})};q.onerror=()=>{scBad=true};document.head.append(q)}
const C=(n,v,o)=>!!SC?.clip(n,v,o);
let X=null,A=null,dip=null,mix=null,mus=null,fx=null,air=null,rev=null,echo=null,door=null,sfx=true,noise=null,cur=null,tm=0,seed=7;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647,mf=m=>440*Math.pow(2,(m-69)/12);
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],DOR=[0,2,3,5,7,9,10],LYD=[0,2,4,6,7,9,11],HIJ=[0,1,4,5,7,8,10];
/* tunes: eighth notes as steps of the scale, two bars in each phrase; a dot is a rest. The order of the phrases is f */
const TUNES={
 hub:{b:88,r:60,s:MAJ,ch:[0,5,3,4],f:'AABA',A:'4.21 .2.4 5.42 1...',B:'7.65 .4.5 6.54 2...',lead:'harp',pad:1,bass:1},
 geo:{b:104,r:62,s:DOR,ch:[0,6,3,0],f:'AABB',A:'4.45 6.54 3.34 5...',B:'7.76 5.45 6.53 4...',lead:'reed',pad:1,bass:1,perc:'soft'},
 nature:{b:72,r:64,s:MAJ,ch:[0,3,5,4],f:'A.BA',A:'4... 6.54 2... ....',B:'7..6 5... 4..2 1...',lead:'flute',arp:1,pad:1},
 bel:{b:84,r:57,s:MIN,ch:[0,3,6,4],f:'AABA',A:'7.98 7.5. 6.76 5...',B:'9.75 8.64 7.53 4...',lead:'box',arp:1,pad:1},
 math:{b:96,r:59,s:LYD,ch:[0,1,5,4],f:'ABAC',A:'0246 7642 1357 8...',B:'2468 9864 3579 7...',C:'7531 0246 8642 0...',lead:'glass',pad:1},
 hist:{b:92,r:62,s:HIJ,ch:[0,0,3,1],f:'AABA',A:'4.54 3210 2.32 1...',B:'7.87 5434 5.43 2101',lead:'lute',bass:1,perc:'hand'},
 eng:{b:112,r:65,s:MAJ,ch:[0,4,5,3],f:'AABA',A:'4.24 5.4. 7.54 2...',B:'9.79 8.65 7.42 4...',lead:'wood',pad:0,bass:1,perc:'soft'},
 cave:{b:58,r:50,s:MIN,ch:[0,5,0,6],f:'A..B',A:'7... ..8. .... 4...',B:'9... ..7. .... 5...',lead:'glass',drone:1},
 pagoda:{b:76,r:62,s:[0,2,4,7,9],ch:[0,1,0,2],f:'A.BA',A:'4.32 1... 2.34 ....',B:'5.43 4... 3.21 0...',lead:'harp',drone:1},
 fight:{b:126,r:57,s:MIN,ch:[0,0,5,6],f:'AABA',A:'7.7. 8.75 4.45 7...',B:'9.9. 8.76 7.65 4...',lead:'reed',bass:2,perc:'war',pad:1},
 /* the guardian of the forest: a hush, then three parts that grow; the last one turns from dark to bright */
 forest0:{b:50,r:50,s:MIN,ch:[0,0,5,0],f:'.',lead:'glass',drone:1},
 forest1:{b:112,r:50,s:MIN,ch:[0,0,5,4],f:'AABA',A:'7... 9.87 4... 5.7.',B:'8..7 5... 4.54 2...',lead:'horn',bass:2,perc:'war',pad:1},
 forest2:{b:126,r:50,s:HIJ,ch:[0,1,0,4],f:'ABAC',A:'7.77 8.7. 5.4. 7...',B:'9.98 7.5. 8.75 4...',C:'7.8. 9.8. 7.5. 8.9.',lead:'horn',bass:2,perc:'war',pad:1,arp:1},
 forest3:{b:132,r:55,s:MAJ,ch:[0,4,5,3],f:'AABA',A:'4.5. 7... 8.75 4...',B:'9..8 7.8. 9... 7...',lead:'horn',bass:2,perc:'war',pad:1,arp:1},
 coast0:{b:66,r:46,s:MIN,ch:[0,0,5,0],f:'A.A.',A:'1... .... 2..1 ....',lead:'horn',pad:1},
 coast1:{b:104,r:48,s:DOR,ch:[0,0,6,3],f:'AABA',A:'1..5 4... 3..2 1...',B:'7..6 5... 4.32 1...',lead:'horn',bass:2,perc:'war',pad:1},
 coast2:{b:132,r:48,s:MIN,ch:[0,6,5,4],f:'ABAC',A:'1.15 .4.3 2.24 1...',B:'8.75 .7.5 4.54 2...',C:'5.67 8... 9.87 5...',lead:'horn',bass:2,perc:'war',pad:1,arp:1},
 coast3:{b:126,r:50,s:DOR,ch:[0,3,6,3],f:'AABA',A:'5..4 3.45 6... 5...',B:'8..7 6.56 7... 8...',lead:'horn',bass:2,perc:'war',pad:1,arp:1},
 scale0:{b:50,r:43,s:HIJ,ch:[0,0,5,0],f:'.A..',A:'1... .... 5... 4...',lead:'box',drone:1},
 scale1:{b:88,r:43,s:HIJ,ch:[0,5,3,0],f:'AABA',A:'1.1. 5... 4.3. 1...',B:'8... 7.5. 4... 5...',lead:'horn',bass:2,perc:'war',pad:1},
 scale2:{b:132,r:43,s:HIJ,ch:[0,1,5,4],f:'ABAC',A:'1.15 .5.4 3.31 .1.2',B:'8.87 .7.5 4.43 .2.1',C:'5.5. 4.4. 3.3. 2.2.',lead:'horn',bass:2,perc:'war',pad:1,arp:1},
 scale3:{b:116,r:50,s:MAJ,ch:[0,4,3,0],f:'AABA',A:'1..3 5... 6.5. 5...',B:'8..7 5.3. 4... 5...',lead:'horn',bass:2,perc:'war',pad:1,arp:1},
 page0:{b:54,r:45,s:HIJ,ch:[0,0,1,0],f:'.A..',A:'4... .... 3... 1...',lead:'box',drone:1},
 page1:{b:96,r:45,s:HIJ,ch:[0,3,1,0],f:'AABA',A:'4... 5.43 1... 3.2.',B:'7..6 5... 4.32 1...',lead:'reed',bass:2,perc:'war',pad:1},
 page2:{b:138,r:45,s:HIJ,ch:[0,1,0,4],f:'ABAC',A:'4.45 .4.3 1.13 .2.1',B:'7.78 .7.5 4.45 .3.1',C:'8.7. 5.4. 3.4. 1.3.',lead:'reed',bass:2,perc:'war',pad:1,arp:1},
 page3:{b:120,r:52,s:MAJ,ch:[0,3,5,4],f:'AABA',A:'4..5 7... 5.42 4...',B:'9..8 7.5. 8... 7...',lead:'horn',bass:2,perc:'war',pad:1,arp:1},
 /* the story: lantern night, silence, the grey, and the lantern tune again when it is only a memory */
 lantern:{b:80,r:62,s:MAJ,ch:[0,5,3,4],f:'ABAC',A:'4..2 1... 2.34 2...',B:'5..4 2... 3.42 1...',C:'7..5 4... 3.21 0...',lead:'box',pad:1,arp:1},
 still:{b:50,r:50,s:MIN,ch:[0,0,0,0],f:'.',lead:'glass'},
 grey:{b:46,r:50,s:MIN,ch:[0,0,5,0],f:'A..B',A:'7... .... 8... ....',B:'9... .... 7... ....',lead:'glass',drone:1},
 lost:{b:58,r:57,s:MIN,ch:[0,5,3,4],f:'AB',A:'4..2 1... 2.34 2...',B:'5..4 2... 3.42 1...',lead:'glass',pad:1},
 dread:{b:46,r:46,s:MIN,ch:[0,0,5,0],f:'.',lead:'glass',drone:1},
 chase:{b:140,r:50,s:MIN,ch:[0,5,3,6],f:'AABA',A:'7.77 .8.7 5.55 .4.5',B:'9.99 .8.7 7.77 .5.4',lead:'horn',bass:2,perc:'war',pad:1},
 stand:{b:126,r:52,s:MIN,ch:[0,5,3,4],f:'AABA',A:'4..2 1... 2.34 2...',B:'5..4 2... 3.42 1...',lead:'horn',bass:2,perc:'war',pad:1,arp:1},
 race:{b:140,r:52,s:MIN,ch:[0,5,3,6],f:'AABA',A:'7.77 .8.7 5.55 .4.5',B:'9.99 .8.7 7.77 .5.4',lead:'reed',bass:2,perc:'war',pad:1,arp:1},
 quiz:{b:104,r:60,s:[0,2,4,5,7,9,11],ch:[0,3,1,4],f:'AABA',A:'4.5. 7.5. 4.2. 3...',B:'5.6. 8.6. 5.4. 2...',lead:'wood',bass:1,perc:'hand',arp:1},
 boss:{b:132,r:52,s:HIJ,ch:[0,0,1,0],f:'AABC',A:'7..7 8..7 5.45 4...',B:'9..8 7..5 8.75 4...',C:'7777 8.8. 9.87 8...',lead:'horn',bass:2,perc:'war',pad:1}};
Object.values(TUNES).forEach(t=>'ABC'.split('').forEach(k=>{if(t[k])t[k]=t[k].replace(/ /g,'').split('').map(c=>c==='.'?null:+c)}));

/* ---------- the switch for the sound effects ----------
   Every sound the game sends to ctx.destination goes through this door: cars, races, rain and whatever is added later.
   Only the desk below knows the way around it, so the music plays on when the effects are off. */
function gate(ctx){if(X)sfx=X.g2().sfx!==0;const real=ctx.destination,d=ctx.createGain();d.gain.value=sfx?1:0;d.connect(real);Object.defineProperty(ctx,'destination',{value:d,configurable:true});door={d,real,ctx};return ctx}
function effects(on){on=!!on;if(on===sfx)return;sfx=on;const set=(n,v)=>n&&n.gain.setTargetAtTime(on?v:0,n.context.currentTime,.02);set(door?.d,1);set(fx,FX);set(echo,ECHO);set(air,1)}

/* ---------- the desk: music, effects and air, a small room echo, a limiter ---------- */
const FX=2.3,ECHO=.35;
function desk(ctx){A=ctx;const g=(v,to)=>{const n=A.createGain();n.gain.value=v;n.connect(to);return n},lim=A.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;lim.attack.value=.004;lim.release.value=.2;const top=A.createWaveShaper(),cv0=new Float32Array(2049);/* a soft ceiling: the loudest blows round off instead of crackling */for(let i=0;i<2049;i++){const v=i/1024-1,q=Math.abs(v);cv0[i]=Math.sign(v)*(q<.7?q:.7+.25*Math.tanh((q-.7)/.25))}top.curve=cv0;lim.connect(top);top.connect(door?.ctx===A?door.real:A.destination);
 mix=g(.9,lim);dip=g(1,mix);mus=g(1,dip);fx=g(sfx?FX:0,mix);air=g(sfx?1:0,mix);
 const n=A.sampleRate*2;noise=A.createBuffer(1,n,A.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const il=A.sampleRate*1.7|0,im=A.createBuffer(2,il,A.sampleRate);for(let c=0;c<2;c++){const q=im.getChannelData(c);for(let i=0;i<il;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/il,3.2)}
 const cv=A.createConvolver();cv.buffer=im;rev=g(ECHO,cv);echo=g(sfx?ECHO:0,cv);cv.connect(mix);SC?.desk(A,{mus,air,fx,echo})}
const ready=()=>{if(!A){if(!X)return false;const c=X.audio();if(!c)return false;desk(gate(c))}return A.state==='running'||A.constructor.name.startsWith('Offline')};
/* one note: a wave, a shape in time, an optional filter */
function note(to,t,f,d,v,o={}){const os=A.createOscillator(),g=A.createGain(),a=o.a??.005;os.type=o.w||'sine';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+d);if(o.det)os.detune.value=o.det;
 let q=os;if(o.lp){const l=A.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(o.lp,t);if(o.lt)l.frequency.exponentialRampToValueAtTime(o.lt,t+d*.7);l.Q.value=o.q||.7;os.connect(l);q=l}
 if(o.vib){const lf=A.createOscillator(),lg=A.createGain();lf.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*o.vib,t+d*.6);lf.connect(lg);lg.connect(os.frequency);lf.start(t);lf.stop(t+d+.1)}
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);if(o.hold)g.gain.setValueAtTime(v,t+Math.max(a,d-o.hold));g.gain.exponentialRampToValueAtTime(.0001,t+d);q.connect(g);g.connect(to);os.start(t);os.stop(t+d+.05);return g}
function hiss(to,t,d,v,o={}){const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;s.loop=true;b.type=o.k||'bandpass';b.Q.value=o.q||1;b.frequency.setValueAtTime(o.f||1000,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.a??.004));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(to);s.start(t,Math.random()*1.5);s.stop(t+d+.05);return g}

/* ---------- instruments ---------- */
const INS={
 harp(b,t,f,d,v){note(b,t,f,1.5,v,{w:'triangle',lp:3200,lt:700});note(b,t,f*2,.7,v*.22)},
 lute(b,t,f,d,v){note(b,t,f,.75,v*.6,{w:'sawtooth',lp:2600,lt:420,q:2});note(b,t,f,.9,v*.6,{w:'triangle'})},
 box(b,t,f,d,v){note(b,t,f*2,1.3,v*.62);note(b,t,f*6.01,.32,v*.13)},
 glass(b,t,f,d,v){note(b,t,f*2,1.9,v*.5,{a:.01});note(b,t,f*5.4,.6,v*.1);note(b,t,f*2.006,1.9,v*.28,{a:.02})},
 wood(b,t,f,d,v){note(b,t,f,.42,v*1.1);note(b,t,f*3.93,.09,v*.35);hiss(b,t,.02,v*.25,{f:2200})},
 flute(b,t,f,d,v){const l=Math.max(.35,d*1.05);note(b,t,f*2,l,v*.62,{a:.07,hold:.14,vib:.006});note(b,t,f*4,l*.9,v*.09,{a:.08,hold:.14});hiss(b,t,l*.6,v*.07,{f:f*4,q:4,a:.05})},
 reed(b,t,f,d,v){const l=Math.max(.28,d);note(b,t,f,l,v*.36,{w:'sawtooth',a:.03,hold:.09,lp:1500,det:-6});note(b,t,f,l,v*.36,{w:'sawtooth',a:.03,hold:.09,lp:1500,det:7})},
 horn(b,t,f,d,v){const l=Math.max(.3,d);note(b,t,f,l,v*.55,{w:'sawtooth',a:.05,hold:.1,lp:900});note(b,t,f/2,l,v*.4,{w:'triangle',a:.05,hold:.1})}};
const DR={kick(b,t,v){note(b,t,120,.26,v,{to:42})},tom(b,t,v){note(b,t,190,.24,v,{to:88})},shk(b,t,v){hiss(b,t,.05,v,{f:6500,q:.8})},snr(b,t,v){hiss(b,t,.14,v,{f:1900,q:.6});note(b,t,180,.09,v*.6,{to:120})},rim(b,t,v){note(b,t,820,.05,v,{w:'triangle',to:500})},jing(b,t,v){hiss(b,t,.12,v,{f:8800,q:3});hiss(b,t,.12,v*.7,{f:6900,q:4})}};
/* on the strong beats the tune leans on the chord under it */
const lean=(T,ch,n)=>{const L=T.s.length;let b=n,bd=9;for(let q=-1;q<4;q++)for(const c of[0,2,4]){const v=ch+c+q*L-L;if(Math.abs(v-n)<bd){bd=Math.abs(v-n);b=v}}return b};
const deg=(T,n)=>T.r+T.s[((n%T.s.length)+T.s.length)%T.s.length]+12*Math.floor(n/T.s.length);

/* one eighth note of a tune */
function step(c,t){const T=c.T,b=c.bus,i=c.i++,e8=30/T.b,k=i%8,bar=Math.floor(i/8),ch=T.ch[bar%4],part=T.f[Math.floor(bar/2)%T.f.length],P=T[part],fight=T.perc==='war';
 if(P){const n=P[i%16];if(n!=null){let l=1;while(l<6&&P[(i%16+l)%16]==null&&i%16+l<16)l++;INS[T.lead](c.wet,t+rnd()*.008,mf(deg(T,k%4===0?lean(T,ch,n):n)),l*e8,.1*(k%4===0?1.1:.9))}}
 if(k===0&&T.pad)for(const q of[0,2,4])note(c.wet,t,mf(deg(T,ch+q)-(fight?12:0)),e8*8.6,fight?.016:.02,{w:fight?'sawtooth':'triangle',a:fight?.08:.7,hold:.8,lp:fight?700:1300,det:q*2-4});
 if(T.drone&&k===0&&bar%2===0){note(b,t,mf(T.r-12),e8*17,.055,{a:1.4,hold:1.6});note(b,t,mf(T.r-5),e8*17,.02,{w:'triangle',a:2,hold:1.6,lp:500})}
 if(T.arp&&k%2===1)note(c.wet,t,mf(deg(T,ch+[0,2,4,7][(i>>1)%4])),.9,.026,{w:'triangle',lp:1800});
 if(T.bass===1&&(k===0||k===5||k===4&&rnd()<.4))note(b,t,mf(deg(T,ch)-24),.5,.1,{w:'triangle',lp:600});
 if(T.bass===2){const o=k%2?12:0;note(b,t,mf(deg(T,ch)-24+(k%4===3?o:0)),e8*.9,.085,{w:'sawtooth',lp:420,q:2})}
 if(T.perc==='soft'){if(k===0||k===4)DR.kick(b,t,.09);if(k%2)DR.shk(b,t,.014);if(k===6)DR.rim(b,t,.03)}
 if(T.perc==='hand'){if(k===0||k===5)DR.tom(b,t,.11);if(k===2||k===6||k===7&&rnd()<.5)DR.rim(b,t,.05);if(k%2)DR.shk(b,t,.01)}
 if(fight){if(k===0||k===3||k===6)DR.kick(b,t,.17);if(k===4)DR.snr(b,t,.075);if(k===2||k===7)DR.tom(b,t,.075);DR.shk(b,t,k%2?.012:.02)}
 if(c.xm&&k%2===0)DR.jing(b,t,k%4?.012:.02);
 return e8}
function begin(key,xm){const T=TUNES[key]||TUNES.hub,bus=A.createGain(),wet=A.createGain(),t=A.currentTime;bus.gain.setValueAtTime(.0001,t);bus.gain.linearRampToValueAtTime(1,t+(T.perc==='war'?.25:1.6));bus.connect(mus);wet.connect(bus);wet.connect(rev);cur={key,T,bus,wet,i:0,t:t+.12,xm}}
function end(q=1){if(!cur)return;const c=cur,t=A.currentTime;cur=null;c.bus.gain.cancelScheduledValues(t);c.bus.gain.setTargetAtTime(0,t,q*.3);setTimeout(()=>{try{c.wet.disconnect();c.bus.disconnect()}catch(e){}},q*2400)}
/* called a few times each second: keeps the tune half a second ahead */
function play(key,o={}){if(!ready())return;if(key==null){end();return}const k=key+(o.xm?'x':'');if(!cur||cur.key+(cur.xm?'x':'')!==k){end(TUNES[key]?.perc==='war'?.4:1);begin(key,o.xm)}
 const now=A.currentTime;if(cur.t<now-.2)cur.t=now+.05;while(cur.t<now+(o.ahead||.7))cur.t+=step(cur,cur.t);
 mus.gain.setTargetAtTime(o.vol??1,now,.25)}

/* air that rushes past the ears in flight: 0 still, 1 fast */
let gust=null;function rush(v){if(!A||!noise||!ready())return;if(!gust){if(!v)return;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;s.loop=true;f.type='bandpass';f.Q.value=.7;g.gain.value=0;s.connect(f);f.connect(g);g.connect(fx);s.start();gust={f,g}}
 gust.g.gain.setTargetAtTime(v*.13*(.8+.2*Math.sin(A.currentTime*1.7)),A.currentTime,.12);gust.f.frequency.setTargetAtTime(260+v*620,A.currentTime,.2)}
/* ---------- the air: wind, sea, birds, crickets, drops ---------- */
let W=null,nx=0;
function bed(){if(W)return W;const mk=(k,f,q)=>{const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;s.loop=true;b.type=k;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b);b.connect(g);g.connect(air);s.start();return {b,g}};return W={wind:mk('bandpass',420,.7),sea:mk('lowpass',650,.3)}}
const AIR={quiz:{},race:{},hub:{wind:.012,birds:1},geo:{wind:.012,sea:.05,gull:1},nature:{wind:.014,birds:2},bel:{wind:.024,birds:.4},math:{wind:.008,chime:1},hist:{wind:.03},eng:{sea:.04,wind:.01,birds:1},cave:{wind:.008,drip:1},pagoda:{wind:.012,chime:.6}};
const CALL={bird(t){const f=2300+rnd()*1700,n=2+rnd()*3|0;for(let i=0;i<n;i++)note(air,t+i*.13,f*(1+rnd()*.12),.09,.012,{to:f*(1.15+rnd()*.25),a:.015})},
 gull(t){for(let i=0;i<2;i++)note(air,t+i*.34,1250,.28,.011,{w:'triangle',to:800,a:.05})},cricket(t){for(let i=0;i<9;i++)note(air,t+i*.055,4300,.03,.007,{a:.008})},
 owl(t){note(air,t,410,.28,.02,{a:.06,to:380});note(air,t+.42,410,.55,.02,{a:.08,to:350})},drip(t){const f=900+rnd()*900;send(note(air,t,f,.12,.035,{to:f*1.7}))},chime(t){const f=mf(83+[0,2,4,7,9][rnd()*5|0]);send(note(air,t,f,1.6,.012))}};
/* the real place: loops of wind, water and animals, and now and then one single sound from far away */
const PLACE={hub:{wind:.5,birds:.55,night:.3},geo:{sea:.75,gale:.22,night:.12,far:[['gull',.1,.5,1]]},nature:{wind:.75,birds:.6,stream:.3,night:.4,far:[['owl',.09,.5,2],['creak',.05,.25]]},bel:{gale:.35,wind:.6,birds:.15,far:[['raven',.07,.3],['creak',.05,.2]]},
 math:{gale:.3,night:.2,far:[['chime',.07,.6]]},hist:{gale:.65,wind:.2,far:[['raven',.06,.35],['quake',.04,.12]]},eng:{rain:.75,wind:.25,far:[['thunder',.3,.3],['bell',.06,.25]]},bay:{calm:.45,gale:.5,far:[['ice',.09,.45],['quake',.05,.15]]},
 cave:{gale:.16,far:[['drip',.12,1.6],['quake',.05,.12]]},pagoda:{wind:.4,stream:.25,far:[['chime',.08,.5]]},race:{gale:.2},quiz:{}};
let far=0;
/* objects in the land that make a sound of their own: userData.hum='fire'|'sea'|'stream'|'lamp'|'tree'; it grows as you come near */
const HUM={fire:['fire',1,16],lamp:['fire',.3,7],stream:['stream',.9,24],sea:['sea',1,60],tree:['wind',.9,22]};let hums=null,humL=null,humT=0;
function near(w){const G=X.view?.(),L=G?.L,me=G?.me?.o;if(!L?.group||!me)return;const t=performance.now();if(humL!==L||t>humT){humL=L;humT=t+6000;hums=[];L.group.traverse(o=>{if(HUM[o.userData.hum])hums.push(o)})}
 for(const o of hums){const [f,v,r]=HUM[o.userData.hum],e=o.matrixWorld.elements,d=Math.hypot(e[12]-me.position.x,e[14]-me.position.z);if(d<r&&o.visible)w[f]=Math.max(w[f]||0,v*Math.pow(1-d/r,1.6))}}
function place(o,k){if(!SC?.ready())return false;const a=PLACE[o.key]||PLACE.hub,n=o.night||0,w={},t=A.currentTime,sw=.75+.25*Math.sin(t*.21)*Math.sin(t*.083+1);
 for(const b of['wind','gale','sea','calm','stream','rain'])if(a[b])w[b]=a[b]*(b==='wind'||b==='gale'?sw:1);if(o.snow){w.gale=(w.gale||0)+.22;w.wind=(w.wind||0)*.5}else{w.birds=(a.birds||0)*(1-n);w.night=(a.night||0)*n}
 if(k>0)try{near(w)}catch(e){}for(const b in w)w[b]*=k;SC.beds(w,1.8);
 if(k>.5&&t>far){far=t+5+rnd()*9;for(const [c,v,p,only] of a.far||[])if(rnd()<p&&!(only===1&&n>.6)&&!(only===2&&n<.4)){C(c,v,{air:1,pan:rnd()*1.6-.8,r:.88+rnd()*.24,echo:c==='drip'||c==='chime'});break}}return true}
function around(key,night,mute){if(!ready())return;const a=AIR[key]||AIR.hub,w=bed(),t=A.currentTime,v=mute?0:1,sw=.6+.4*Math.sin(t*.37)*Math.sin(t*.13+1);w.wind.g.gain.setTargetAtTime((a.wind||0)*sw*v,t,.8);w.wind.b.frequency.setTargetAtTime(330+260*sw,t,.8);w.sea.g.gain.setTargetAtTime((a.sea||0)*(.35+.65*Math.pow(.5+.5*Math.sin(t*.7),2))*v,t,.35);
 if(mute||t<nx)return;nx=t+1.2+rnd()*3.4;const r=rnd();if(a.drip)CALL.drip(t);else if(a.chime&&r<a.chime*.5)CALL.chime(t);else if(night>.5){if(a.birds)r<.12?CALL.owl(t):CALL.cricket(t)}else if(a.gull&&r<.3)CALL.gull(t);else if(a.birds&&r<.4*a.birds+.15)CALL.bird(t)}

/* ---------- footsteps ---------- */
let foot=0,told=-9e9;
const GROUND={grass:[[900,.03,.09,.7]],snow:[[2600,.03,.11,.9],[700,.025,.08,.8]],stone:[[1700,.028,.035,1.6]],sand:[[1300,.026,.12,.5]],wood:[[420,.05,.05,2]]};
const TREAD={grass:.085,snow:.2,stone:.17,sand:.26,wood:.28};
/* one step, told by the hero's own feet: g the ground, run, armour 0 to 1. While a hero does this, the step timer of the game stays quiet */
function tread(g,run,armour){if(!ready())return;told=performance.now();pace(g,run,armour)}
function walk(g,run){if(!ready()||performance.now()-told<1500)return;pace(g,run,0)}
function pace(g,run,armour){const t=A.currentTime,v=run?1.25:.9;foot^=1;if(armour>0)C('armour',.07*armour*v,{wob:.2});
 const k=TREAD[g]?g:'grass';if(C(k,TREAD[k]*v*(.85+rnd()*.3),{r:foot?1:.94,pan:foot?.12:-.12,wob:.12})){note(fx,t,g==='stone'||g==='wood'?120:85,.07,.03*v,{to:45});return}
 for(const [f,a,d,q] of GROUND[g]||GROUND.grass)hiss(fx,t,d,a*v*.55,{f:f*(foot?1:.88)*(1+rnd()*.12),q});note(fx,t,g==='stone'||g==='wood'?150:95,.05,.018*v,{to:55})}

/* ---------- spells: every shape of magic has a voice of its own; p is its strength, 1 to 4 ---------- */
const V={
 zap(t,p){for(let i=0;i<2+p;i++){const s=t+i*.045;note(fx,s,1800-i*160,.09,.05,{w:'sawtooth',to:240,lp:5000});hiss(fx,s,.05,.07,{f:4200,q:.6})}hiss(fx,t+.12,.5+.1*p,.06*Math.min(2,p),{f:500,to:90,q:.4})},
 fire(t,p){hiss(fx,t,.75,.12+.02*p,{f:350,to:1500,q:.5,a:.16});hiss(fx,t+.34,.7,.13,{f:900,to:140,q:.5});for(let i=0;i<7;i++)hiss(fx,t+.1+rnd()*.7,.02,.06,{f:2500+rnd()*2500})},
 ice(t,p){[0,4,7,11,14].forEach((n,i)=>send(note(fx,t+i*.05,mf(86+n),.7,.035)));hiss(fx,t+.26,.22,.08,{f:6000,to:2500,q:1.2})},
 wind(t,p){hiss(fx,t,1.1,.16,{f:300,to:1700,q:1.6,a:.4});hiss(fx,t+.45,.8,.1,{f:1500,to:260,q:1.4,a:.15})},
 earth(t,p){note(fx,t,85,.9,.2,{to:32});hiss(fx,t,.9,.16,{k:'lowpass',f:420,to:80});for(let i=0;i<4+p;i++)note(fx,t+.12+i*.09,120+rnd()*70,.12,.08,{to:50})},
 leaf(t,p){[0,4,7,9,12,16].forEach((n,i)=>send(note(fx,t+i*.07,mf(72+n),.5,.045,{w:'triangle'})));hiss(fx,t,.6,.03,{f:5200,q:.7,a:.2})},
 star(t,p){for(let i=0;i<7;i++)send(note(fx,t+i*.075,mf(96-[0,2,4,7,9,12,14][i]),.5,.04));note(fx,t+.55,140,.5,.13,{to:50})},
 beast(t,p){note(fx,t,150,.85,.12,{w:'sawtooth',to:62,lp:900,a:.09,vib:.09});note(fx,t+.02,98,.85,.1,{w:'sawtooth',to:46,lp:600,a:.09});hiss(fx,t,.75,.07,{f:700,to:260,q:.8,a:.12})},
 dark(t,p){note(fx,t,220,.9,.07,{w:'sawtooth',to:92,lp:700,a:.1});note(fx,t,233,.9,.06,{w:'triangle',to:97,a:.1});hiss(fx,t+.2,.6,.05,{f:400,to:1200,q:3,a:.2})},
 blade(t,p){hiss(fx,t,.17,.15,{f:1400,to:5200,q:1.3,a:.05});send(note(fx,t+.12,2350,.45,.03));note(fx,t+.12,3170,.3,.018)},
 orb(t,p){for(let i=0;i<8;i++)send(note(fx,t+i*.06,mf(74+[0,3,7,10][i%4]+(i>3?12:0)),.22,.04,{w:'triangle'}))},
 guard(t,p){[0,7,12].forEach((n,i)=>send(note(fx,t+i*.03,mf(60+n),1,.06,{w:'triangle',a:.05})));note(fx,t,300,.5,.05,{to:620})},
 bell(t,p){[1,2.01,2.98,4.2].forEach((m,i)=>send(note(fx,t,392*m,1.8/(i*.6+1),.08/(i+1))))}};
const send=g=>{g.connect(echo);return g};
const VOICE={zig:'zap',embers:'fire',column:'earth',spikes:'ice',tornado:'wind',feathers:'wind',dust:'earth',rocks:'earth',vines:'leaf',leaves:'leaf',rainbow:'star',rain:'star',crowns:'star',beast:'beast',roar:'beast',ink:'dark',wall:'guard',dome:'guard',blade:'blade',orbit:'orb',inf:'orb',bell:'bell'};
/* names: the effects of the spell, in the order they are drawn */
function spell(names,p=1){if(!ready())return;const t=A.currentTime+.01,s=[...new Set(names.map(n=>VOICE[n]).filter(Boolean))].slice(0,2);if(!s.length)s.push('orb');s.forEach((k,i)=>V[k](t+i*.22,Math.min(4,Math.max(1,p|0))));REAL[s[0]]?.(Math.min(4,Math.max(1,p|0)))}
/* what the magic does to the real world around it */
const REAL={zap:p=>{C('crack',.2);C('thunder',.12*p,{r:1.5})},fire:p=>{C('swoop',.26,{r:.8});C('heavy',.1*p,{r:.8,lp:1200})},ice:p=>{C('ice',.24,{r:1.15,echo:1})},wind:p=>{C('swoop',.35,{r:.7,echo:1})},earth:p=>{C('quake',.2+.05*p);C('crack',.14,{r:.7})},leaf:()=>C('grass',.16,{r:.8}),beast:p=>C('growl',.2+.05*p),dark:()=>C('swoop',.22,{r:.45,echo:1}),blade:()=>C('whoosh',.32),bell:()=>C('bell',.25,{echo:1}),guard:()=>C('swoop',.15,{r:1.2,echo:1})};
function charge(ms){if(!ready())return;const t=A.currentTime,d=ms/1000;note(fx,t,130,d,.05,{w:'sawtooth',to:780,lp:500,lt:4000,a:d*.8});hiss(fx,t,d,.07,{f:300,to:4200,q:1.5,a:d*.85});for(let i=0;i<6;i++)send(note(fx,t+d*i/6,mf(67+i*3),.18,.018+.004*i))}

/* ---------- the small sounds of the game ---------- */
const S={
 cast(t){note(fx,t,520,.2,.07,{w:'triangle',to:1040});hiss(fx,t,.2,.03,{f:1800,to:5000})},
 hit(t){note(fx,t,170,.16,.2,{to:52});hiss(fx,t,.1,.13,{f:1300,to:400,q:.6})},
 hurt(t){note(fx,t,210,.24,.11,{w:'sawtooth',to:95,lp:1100});hiss(fx,t,.12,.09,{f:700,q:.6})},
 whoosh(t){hiss(fx,t,.2,.11,{f:600,to:3400,q:1.1,a:.07})},
 blow(t){note(fx,t,150,.2,.26,{to:44});hiss(fx,t,.07,.2,{f:2600,to:700,q:.5});hiss(fx,t+.03,.16,.09,{k:'lowpass',f:900,to:160})},
 heavy(t){S.blow(t);note(fx,t,82,.6,.26,{to:30});hiss(fx,t+.02,.5,.13,{k:'lowpass',f:1500,to:110});note(fx,t,1900,.35,.018)},
 final(t){S.heavy(t);note(fx,t+.05,55,1.5,.22,{to:27});[0,7,12,16].forEach((n,i)=>send(note(fx,t+.12+i*.05,mf(60+n),1.5,.05,{w:'triangle'})));hiss(fx,t+.1,1.3,.07,{f:3000,to:300,q:.6})},
 growl(t){note(fx,t,120,.42,.1,{w:'sawtooth',to:58,lp:700,a:.05,vib:.07});hiss(fx,t,.36,.06,{f:520,to:240,q:.8,a:.06})},
 coin(t){note(fx,t,988,.1,.06,{w:'triangle'});send(note(fx,t+.07,1319,.34,.07,{w:'triangle'}))},
 win(t){[[0,60],[.11,64],[.22,67],[.33,72]].forEach(([d,n],i)=>{send(note(fx,t+d,mf(n+12),i===3?.9:.3,.09,{w:'triangle'}));note(fx,t+d,mf(n),i===3?.8:.25,.05,{w:'sawtooth',lp:1200,a:.02})})},
 step(){walk('grass',0)},
 heart(t){for(const [d,v] of[[0,.2],[.26,.13]]){note(fx,t+d,62,.24,v,{to:36});note(fx,t+d,110,.09,v*.35,{to:60})}},
 creak(t){for(let i=0;i<5;i++)note(fx,t+i*.13+rnd()*.06,150+rnd()*90,.17,.05,{w:'sawtooth',to:85+rnd()*50,lp:760,q:7,a:.03});hiss(fx,t,.8,.03,{f:500,to:240,q:2,a:.2})},
 eyes(t){note(fx,t,92,1.1,.08,{w:'sawtooth',to:88,lp:300,lt:1500,a:.02});send(note(fx,t,1480,.9,.02,{to:1320}))},
 rumble(t){note(fx,t,48,1.5,.2,{to:30,a:.25});hiss(fx,t,1.5,.16,{k:'lowpass',f:260,to:70,a:.3});for(let i=0;i<6;i++)note(fx,t+.2+i*.17+rnd()*.08,90+rnd()*50,.13,.07,{to:40})},
 roar(t){note(fx,t,132,1.5,.15,{w:'sawtooth',to:50,lp:1100,lt:300,a:.09,vib:.12});note(fx,t+.02,88,1.6,.14,{w:'sawtooth',to:38,lp:620,a:.09,vib:.07});hiss(fx,t,1.4,.12,{f:900,to:200,q:.7,a:.1});send(note(fx,t+.05,196,1.1,.04,{w:'triangle',to:74,a:.1}))},
 free(t){[0,4,7,12,16,19].forEach((n,i)=>send(note(fx,t+i*.09,mf(64+n),1.3,.05,{w:'triangle'})));hiss(fx,t,1.2,.03,{f:5200,to:8000,q:.8,a:.5})},
 open(t){hiss(fx,t,.13,.05,{f:1500,to:3800,q:.7,a:.03});note(fx,t+.03,520,.16,.045,{w:'triangle',to:700})},
 no(t){note(fx,t,247,.16,.08,{w:'triangle'});note(fx,t+.13,196,.26,.08,{w:'triangle'})},
 rocket(t){hiss(fx,t,.95,.07,{f:500,to:3600,q:2.4,a:.12});note(fx,t+.05,420,.9,.022,{to:1500,a:.2})},
 boom(t){note(fx,t,120,.7,.2,{to:36});hiss(fx,t,.6,.13,{k:'lowpass',f:1400,to:120});for(let i=0;i<9;i++)hiss(fx,t+.35+rnd()*.9,.03,.035,{f:3200+rnd()*2600})},
 boomfar(t){note(fx,t,90,.6,.05,{to:36});hiss(fx,t,.6,.03,{k:'lowpass',f:600,to:90})},
 /* the story: a small dragon's chatter, a whisper without a face, a lantern going out, the wind that stops */
 chirp(t){const f=620+rnd()*420;note(fx,t,f,.1,.028,{w:'triangle',to:f*(.8+rnd()*.7),a:.012});note(fx,t,f*2.01,.07,.008,{a:.01})},
 hum(t){const f=205+rnd()*70;note(fx,t,f,.12,.03,{w:'triangle',to:f*(.88+rnd()*.24),a:.02,lp:900})},
 whisper(t){hiss(echo,t,.24,.12,{f:1500+rnd()*2200,q:2.2,a:.09});hiss(fx,t,.2,.022,{f:2600+rnd()*1800,q:1.6,a:.08})},
 puff(t){hiss(fx,t,.22,.022,{f:1500,to:300,q:.8,a:.02});send(note(fx,t,520+rnd()*160,.35,.012,{w:'triangle',to:240}))},
 lull(t){hiss(fx,t,2.6,.06,{f:900,to:120,q:.7,a:.25});note(fx,t+.6,98,2.6,.045,{to:49,a:.5})},
 wash(t){hiss(echo,t,2.4,.18,{f:2600,to:240,q:.9,a:.5});[12,7,3,0,-5].forEach((n,i)=>send(note(fx,t+i*.28,mf(69+n),1.2,.03,{w:'triangle',a:.05})))},
 name(t){[0,7,12].forEach((n,i)=>send(note(fx,t+i*.12,mf(50+n),3.2,.07,{w:'triangle',a:.05})));note(fx,t,mf(26),2.6,.14,{a:.05})},
 tick(t){note(fx,t,880,.09,.07,{w:'triangle'})},
 chime(t){for(let i=0;i<4;i++)[1,2.01,2.98].forEach((m,j)=>send(note(fx,t+i*.9,262*m,1.9/(j*.6+1),.09/(j+1))))},
 ok(t){note(fx,t,660,.12,.07,{w:'triangle'});send(note(fx,t+.09,990,.3,.07,{w:'triangle'}))}};
/* the same sounds with something real in them; each says if it was enough on its own */
const LIVE={hit(){C('hit',.3)},hurt(){C('hit',.22,{r:.8})},whoosh(){return C('whoosh',.3)},blow(){C('hit',.4,{r:.9});C('whoosh',.12)},heavy(){C('heavy',.34)},final(){C('heavy',.36,{r:.85});C('boom',.34)},
 growl(){return C('growl',.3,{r:.95,wob:.2})},roar(){return C('roar',.42,{echo:1})},coin(){C('coin',.1)},creak(){return C('creak',.3)},rumble(){C('quake',.42)},boom(){C('boom',.36)},lull(){return C('swoop',.3,{r:.36,lp:900,echo:1})},
 chime(t){let r=false;for(let i=0;i<4;i++)r=C('bell',.3,{t:t+i*1.9,wob:0,echo:1});return r},puff(){C('swoop',.05,{r:1.5})},wash(){C('swoop',.3,{r:.5,echo:1})},open(){C('whoosh',.05,{r:.8})},step(){return true},win(){return performance.now()-mom<2500}};
/* a great wing or a fall through the air */
S.swoop=t=>{hiss(fx,t,.7,.13,{f:260,to:1500,q:.8,a:.28});hiss(fx,t+.4,.8,.1,{f:1300,to:160,q:.8,a:.1})};LIVE.swoop=()=>C('swoop',.55,{echo:1});
/* the music bows for a moment under the greatest blows */
/* a ship far out in the fog calls once, and the thunder after a far flash */
S.horn=t=>{for(const [f,v] of[[65,.17],[97.5,.10],[130.6,.05]])send(note(fx,t+.1,f,2.6,v,{w:'sawtooth',to:f*.93,lp:260,lt:620,a:.3,hold:.9}));hiss(fx,t+.1,2.4,.03,{f:420,to:200,q:.8,a:.4})};
S.thunder=t=>{hiss(fx,t,2.6,.2,{k:'lowpass',f:420,to:60,a:.05});for(let i=0;i<5;i++)note(fx,t+i*.28+rnd()*.2,58+rnd()*20,.7,.09,{to:30,a:.04})};LIVE.thunder=()=>C('thunder',.42,{echo:1});
/* hundreds of pages that turn at once, and the bell of a school nobody goes to */
S.pages=t=>{for(let i=0;i<16;i++)hiss(fx,t+i*.055+rnd()*.05,.07+rnd()*.06,.05*(1-i/22),{f:1700+rnd()*2600,q:.9,a:.012});hiss(fx,t,1.1,.035,{f:900,to:300,q:.7,a:.3})};
S.chain=t=>{for(let i=0;i<9;i++){const f=900+rnd()*1700;send(note(fx,t+i*.075+rnd()*.05,f,.10+rnd()*.10,.022*(1-i/14),{w:'triangle',a:.002}));hiss(fx,t+i*.075,.05,.02,{f:3200+rnd()*2400,q:2,a:.002})}};
S.toll=t=>{for(const [m,v,d] of[[1,.16,4],[2.02,.07,2.8],[2.76,.05,2],[5.4,.018,1.1]])send(note(fx,t+.05,98*m,d,v,{w:'sine',a:.006}))};LIVE.toll=()=>C('bell',.4,{r:.5,echo:1});
/* an oar in the water, a step into a boat, a heavy door */
S.oar=t=>{hiss(fx,t,.5,.035,{f:700,to:320,q:.8,a:.12});hiss(fx,t+.42,.25,.014,{f:1900,to:900,q:1.2,a:.03})};
S.splash=t=>{hiss(fx,t,.7,.09,{f:1500,to:260,q:.7,a:.03});note(fx,t+.03,150,.3,.06,{to:60})};
S.door=t=>{note(fx,t,92,.26,.12,{to:44});hiss(fx,t,.2,.05,{k:'lowpass',f:700,to:140})};LIVE.door=()=>{C('creak',.22,{r:.8})};
S.page=t=>{for(let i=0;i<4;i++)hiss(fx,t+i*.06,.09,.04,{f:1900+rnd()*1800,q:.9,a:.012})};
const BOW={heavy:.45,final:.3,boom:.4,roar:.4,rumble:.6};
function small(k){if(!S[k]||!ready())return false;const t=A.currentTime+.002;if(BOW[k]){dip.gain.cancelScheduledValues(t);dip.gain.setTargetAtTime(BOW[k],t,.02);dip.gain.setTargetAtTime(1,t+.3,.4)}if(LIVE[k]?.(t)!==true)S[k](t);return true}

/* phones allow sound only after a touch, and pause it when the page is hidden */
function wake(){try{if(X?.alive()&&A&&A.state!=='running'&&!document.hidden)A.resume()}catch(e){}}
/* what plays now, chosen from where the player is and what is happening.
   o: key the land, tune a story piece, fight, boss, heat 0..1 how hard the fight is, near 0..1 a monster is close, quiet a window is open, night 0..1, snow, mute */
const AS={forest0:['tense',0],forest1:['boss',.3],forest2:['boss',1],forest3:['light',0],coast0:['dread',0],coast1:['stand',.5],coast2:['chase',1],coast3:['light',.4],page0:['lost',0],page1:['boss',.4],page2:['chase',.9],page3:['light',.5],scale0:['dread',0],scale1:['stand',.6],scale2:['boss',1],scale3:['light',.45]},NEXT={still:['lantern','dread'],lantern:['still','grey'],dread:['chase','stand','grey'],chase:['dread'],stand:['dread'],grey:['lost'],lost:['lantern'],tense:['boss','light']};
const HOME={hub:1,geo:1,nature:1,bel:1,math:1,hist:1,eng:1,bay:1,cave:1,pagoda:1};let was={},late=0,calmT=0;
function music(o){const k=o.tune||(o.fight?(o.boss?'boss':'fight'):o.key),[key,heat]=AS[k]||[k,o.heat||0],t=performance.now();
 if(!SC)return !scBad;const r=SC.play(key,{heat,near:o.tune||o.fight?0:o.near||0,quiet:o.quiet,fade:o.fight?.7:o.tune?1.2:2.6,rise:o.fight?.5:o.tune?.9:3.5});
 if(r===true){late=0;(NEXT[key]||[]).forEach(SC.warm);
  if(!o.tune&&!o.fight){if(!calmT)calmT=t+4000;else if(t>calmT&&(calmT=Infinity))['m_fight','m_boss','m_win','m_great','m_down','m_land','tense','fight'].forEach(SC.warm)}else calmT=0;return true}
 if(r===false)return false;if(!late)late=t;return t-late<9000}
/* the great moments: a new land opens, a fight begins */
function turns(o){const w=was;was={key:o.key,fight:o.fight,tune:o.tune};if(!SC||o.tune||!o.key)return;if(o.fight&&!w.fight)SC.moment(o.boss?'m_boss':'m_fight',{v:1.35});else if(!o.fight&&!w.fight&&w.key&&o.key!==w.key&&HOME[o.key]&&o.key!=='hub')SC.moment('m_land',{v:1.4})}
/* k: win, great, down, find */
let mom=-9e9;
function moment(k){if(!X||!ready()||X.g2().mute)return false;const y=!!SC?.moment('m_'+k,{v:1.45});if(y)mom=performance.now();return y}
/* sleigh bells on the beat of the village tune, at Christmas */
let jing=0;function sleigh(on){const c=SC?._.cur();if(!on||c?.key!=='hub'){jing=0;return}const b=c.i.l/72,n=A.currentTime;if(jing<n)jing=c.t0+Math.ceil((n-c.t0)/b)*b;while(jing<n+.6){const k=Math.round((jing-c.t0)/b)%3;DR.jing(mus,jing,k?.006:.012);jing+=b}}
function tick(o){if(!X)return;effects(X.g2().sfx!==0);if(!ready())return;const hid=document.hidden,off=o.mute||hid||o.key==null,talk=!!(window.nkVoice?.speaking()||window.speechSynthesis?.speaking);
 if(off){end();SC?.stop(hid?.25:.8);was={key:o.key,fight:o.fight}}
 else{turns(o);const real=music(o),vol=(talk?.3:1)*(o.tune?.8:o.fight?.6:o.quiet?.36:.54);if(real){end();mus.gain.setTargetAtTime(vol,A.currentTime,.3);sleigh(o.xm&&!o.fight&&!o.tune)}
  else play(o.tune||(o.fight?(o.boss?'boss':'fight'):o.key),{xm:o.xm&&!o.fight&&!o.tune,vol:(talk?.3:1)*(o.tune?.8:o.fight?.62:o.quiet?.55:.8)})}
 const quiet=hid||o.key==null;if(place(o,quiet?0:o.tune?(o.tune==='still'?.5:.2):o.fight?.35:talk?.5:1))around(o.key,0,true);else around(o.key,o.night||0,quiet||o.fight||!!o.tune)}
function stop(){clearInterval(tm);tm=0;if(!A)return;end(.3);SC?.stop(.4);SC?.beds({},.4);was={};if(W)for(const k in W)W[k].g.gain.setTargetAtTime(0,A.currentTime,.1)}
window.nkSound={init(x){X=x;['pointerdown','keydown','touchend'].forEach(e=>addEventListener(e,wake,{passive:true}));document.addEventListener('visibilitychange',()=>{if(document.hidden){if(cur)end(.2);SC?.stop(.25);SC?.beds({},.2)}else wake()});return this},
 air:rush,start(get){clearInterval(tm);tm=setInterval(()=>{try{tick(get())}catch(e){}},200)},running:()=>!!tm,stop,tick,effects,small,walk,step:tread,moment,spell,charge,
 _test:{desk,TUNES,V,S,VOICE,step,begin:(k,xm)=>{begin(k,xm);return cur},cur:()=>cur}};
})();
