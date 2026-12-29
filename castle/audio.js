/* Sounds are made here (no files); the music is one recorded track of the old game (assets/score, see its README). */
let C,M,N,mus,on=localStorage.getItem('castle.mute')!=='1';
export const isOn=()=>on;
export function wake(){if(C){C.resume();return}C=new (window.AudioContext||window.webkitAudioContext)();M=C.createGain();M.gain.value=on?.5:0;const k=C.createDynamicsCompressor();M.connect(k);k.connect(C.destination);
 N=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=N.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
export function toggle(){on=!on;localStorage.setItem('castle.mute',on?'0':'1');if(M)M.gain.value=on?.5:0;if(mus)mus.muted=!on;return on}
export function music(name,v=.22){if(mus?.n===name)return;mus?.pause();mus=null;if(!name)return;mus=new Audio('../assets/score/'+name+'.mp3');mus.n=name;mus.loop=true;mus.volume=v;mus.muted=!on;mus.play().catch(()=>{})}
export const duck=v=>{if(mus)mus.volume=v};
const tone=(f,t,len,v=.3,type='triangle',to)=>{if(!C)return;const o=C.createOscillator(),g=C.createGain(),s=C.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+len);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.001,s+len);o.connect(g);g.connect(M);o.start(s);o.stop(s+len+.05)};
const hiss=(t,len,v,f,q=1,to)=>{if(!C)return;const b=C.createBufferSource(),g=C.createGain(),h=C.createBiquadFilter(),s=C.currentTime+t;b.buffer=N;b.loop=true;h.type='bandpass';h.frequency.setValueAtTime(f,s);if(to)h.frequency.exponentialRampToValueAtTime(to,s+len);h.Q.value=q;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+len);b.connect(h);h.connect(g);g.connect(M);b.start(s);b.stop(s+len+.05)};
const SC=[0,2,4,7,9,12,14,16,19,21,24];
export const fx={
 tap(){tone(520,0,.07,.16)},
 pick(){tone(330,0,.1,.2);tone(495,.05,.14,.2)},
 /* a right answer: a thump below, a run of bells above; every answer in a row starts higher */
 right(c){tone(130,0,.22,.55,'sine',48);hiss(0,.12,.35,2400,.7);const b=523*2**(SC[Math.min(c-1,10)]/12);[0,4,7,12].forEach((n,i)=>tone(b*2**(n/12),.04+i*.055,.38,.24));if(c>=3){tone(b*4,.28,.5,.12,'sine');hiss(.26,.4,.12,7000,2)}},
 wrong(){tone(220,0,.25,.22,'triangle',165);tone(165,.16,.35,.2,'triangle',130)},
 gain(i){tone(880+i*70,0,.06,.09,'sine')},
 clash(){hiss(0,.18,.5,3200,1.5,900);tone(95,0,.3,.6,'sine',40)},
 town(mine){(mine?[392,494,587,784]:[392,349,294]).forEach((f,i)=>tone(f,i*.08,.5,.2,'sawtooth'));hiss(.05,.5,.1,1200,.6)},
 castle(mine){tone(70,0,.9,.8,'sine',28);hiss(0,.9,.6,500,.5,120);(mine?[523,659,784,1047]:[330,294,247]).forEach((f,i)=>tone(f,.25+i*.11,.8,.22,'sawtooth'))},
 dragon(){hiss(0,1.3,.6,260,1.2,700);tone(90,0,1.2,.5,'sawtooth',55);tone(140,.1,1,.3,'sawtooth',80)},
 power(){[659,880,1175,1568].forEach((f,i)=>tone(f,i*.05,.4,.18,'sine'))},
 win(){[523,523,523,659,784,1047].forEach((f,i)=>{const t=[0,.14,.28,.42,.66,.9][i];tone(f,t,.7,.25,'sawtooth');tone(f/2,t,.7,.25)})},
 lose(){[392,349,311,262].forEach((f,i)=>tone(f,i*.22,.7,.2))}
};
