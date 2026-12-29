// The story is plain async code, cut into beats. setup() puts the world right when we start there, run() plays it. A restart cancels everything that still waits.
export class Story{
  constructor(){this.waits=[];this.epoch=0;this.each=new Set;this.skip=false}
  until(f){const e=this.epoch;return new Promise(r=>this.waits.push({f,r,e}))}
  wait(s){let t=0;return this.until(dt=>(t+=dt*(this.skip?12:1))>=s)}
  // run f(k) from 0 to 1 in s seconds
  slide(s,f){let t=0;return this.until(dt=>{t=Math.min(1,t+dt*(this.skip?12:1)/s);f(t*t*(3-2*t),t);return t>=1})}
  always(f){this.each.add(f);return()=>this.each.delete(f)}
  tick(dt){for(const f of[...this.each])f(dt);for(const w of[...this.waits]){let v;try{v=w.f(dt)}catch(e){console.error(e);v=true}if(v){const i=this.waits.indexOf(w);if(i>=0){this.waits.splice(i,1);w.r(v)}}}}
  drop(){this.waits.length=0;this.each.clear();this.epoch++;this.skip=false}
  async play(beats,from=0,onbeat){this.drop();const e=this.epoch;for(let i=from;i<beats.length;i++){onbeat?.(i);this.beat=beats[i].id;if(i===from)await beats[i].setup?.(this);if(e!==this.epoch)return;await beats[i].run(this);if(e!==this.epoch)return;this.skip=false}this.done=true}
}
