// Sound: our own recorded music and noises (assets/score). One piece at a time, pieces melt into each other. Starts at the first tap.
let A=null,out,mus,fx,air,FX=null,buf=null,LIST=null,cur=null,wind=null;const D='../assets/score/',store={};
const get=n=>store[n]??=fetch(D+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>A.decodeAudioData(b)).catch(()=>null);
export const SND={
  async start(){if(A)return A.resume();const X=window.AudioContext||window.webkitAudioContext;if(!X)return;A=new X();out=A.createDynamicsCompressor();out.connect(A.destination);const g=v=>{const n=A.createGain();n.gain.value=v;n.connect(out);return n};mus=g(.55);fx=g(.8);air=g(.35);document.addEventListener('visibilitychange',()=>document.hidden?A.suspend():A.resume());this.mute(this.off);
    [LIST,FX]=await Promise.all(['list','fx'].map(n=>fetch(D+n+'.json').then(r=>r.json())));buf=await get('fx');if(this.want){const w=this.want;this.want=null;this.music(w)}this.wind('wind')},
  mute(on){this.off=on;if(out)for(const[n,v]of[[mus,.55],[fx,.8],[air,.35]])n.gain.value=on?0:v},
  async music(n,sec=2.5){if(!A||!LIST){this.want=n;return}if(this.now===n)return;this.now=n;const old=cur;cur=null;const t=A.currentTime;if(old){old.g.gain.cancelScheduledValues(t);old.g.gain.setValueAtTime(old.g.gain.value,t);old.g.gain.linearRampToValueAtTime(0,t+sec);old.s.stop(t+sec+.1)}if(!n)return;const b=await get(n+'-a');if(!b||this.now!==n)return;const L=LIST[n],s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.loop=!n.startsWith('m_');s.loopStart=L.i||0;s.loopEnd=L.le||L.l;g.gain.value=0;g.gain.linearRampToValueAtTime(L.g?.[0]||1,A.currentTime+(old?sec*.7:.6));s.connect(g).connect(mus);s.start();cur={s,g}},
  async wind(n){if(!A)return;const b=await get('air-'+n);if(!b)return;wind?.stop();const s=wind=A.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=FX.air[n];s.connect(air);s.start()},
  play(n,v=1,rate=1){if(!A||!buf||this.off)return;const L=FX.fx[n];if(!L)return;const[a,d]=L[Math.random()*L.length|0],s=A.createBufferSource(),g=A.createGain();s.buffer=buf;s.playbackRate.value=rate*(.96+Math.random()*.08);g.gain.value=v;s.connect(g).connect(fx);s.start(0,a,d)}
};
