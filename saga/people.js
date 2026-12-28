// People: one loader for heroes and everybody they meet. Moves are turns of 16 bones; hair and skirts swing by themselves.
import * as T from './lib/three.js';import {toon,ink} from './look.js';
const GL=new T.GLTFLoader(),V=()=>new T.Vector3(),Q=()=>new T.Quaternion();let MV=null;const store={};
export async function loadMoves(u){const j=await(await fetch(u)).json();for(const k in j.clips){const c=j.clips[k];c.q=c.q.map(s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);const v=new Int16Array(a.buffer),f=new Float32Array(v.length);for(let i=0;i<v.length;i++)f[i]=v[i]/32767;return f})}return MV=j}
export const loadPerson=u=>store[u]??=GL.loadAsync(u);
const qa=Q(),qb=Q(),v1=V(),v2=V(),v3=V(),q1=Q(),q2=Q();
export class Person{
  // o: {scale, moves speed, line: outline width}
  constructor(g,o={}){const s=this.root=new T.Group(),b=this.body=T.cloneSkinned(g.scene);s.add(b);this.size=o.scale||1;b.scale.setScalar(this.size);this.bone={};this.skins=[];b.traverse(x=>{if(x.isBone)this.bone[x.name]=x;if(x.isSkinnedMesh)this.skins.push(x)});
    for(const m of this.skins){const soft=m.material.transparent,map=m.material.map;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;m.material=toon({map,two:true,soft,cut:soft?0:.45,rim:.32,ramp:'skin'});m.frustumCulled=false;m.castShadow=!soft;m.receiveShadow=false;if(soft)m.renderOrder=2;else if(o.line!==0)this.ink=ink(m,o.line||.0021)}
    this.B=MV.bones.map(n=>this.bone[n]);this.rest=this.B.map(x=>x.quaternion.clone());this.hip=this.bone.hips;this.hip0=this.hip.position.clone();this.center=this.bone.center;this.cen0=this.center.position.clone();this.leg=this.hip0.length()?1:1;
    this.leg=(()=>{const a=V(),c=V();b.updateMatrixWorld(true);this.bone.leftUpperLeg.getWorldPosition(a);this.bone.leftFoot.getWorldPosition(c);return(a.y-c.y)/this.size})();
    this.cur=null;this.old=null;this.mix=1;this.t=0;this.ot=0;this.speed=1;this.once=null;this.face={};this.want={};this.blink=2;this.look=null;this.lx=this.ly=0;this.top=null;this.springs();this.play('idle')}
  springs(){this.sp=[];const done=new Set;for(const n in this.bone){const b=this.bone[n];if(!/^(HairJoint|J_Sec)/.test(n)||done.has(b))continue;const kid=b.children.find(x=>x.isBone);if(!kid||kid.position.length()<.002)continue;done.add(b);const hair=/^Hair/.test(n);this.sp.push({b,ax:kid.position.clone().normalize(),len:kid.position.length()*this.size,tip:null,last:V(),stiff:hair?.24:.2,drop:hair?.012:.008,rest:b.quaternion.clone(),keep:hair?.72:.76})}}
  play(n,o={}){if(!MV.clips[n])return;if(this.cur===n&&!o.again)return;this.old=this.cur;this.ot=this.t;this.cur=n;this.t=o.from||0;this.mix=this.old?0:1;this.fade=o.fade||.16;this.speed=o.speed||1;this.once=o.then||null}
  act(n,o={}){this.play(n,{again:true,...o});return MV.clips[n].t/(o.speed||1)}
  // upper: a second move for spine, arms and head only (carrying the lantern while running)
  upper(n,w=1){this.top=n?{n,w,t:0}:null}
  mood(n,w=1){this.want={[n]:w}}
  say(sec){this.talk=sec}
  sampleTo(n,t,i,out){const c=MV.clips[n],f=c.loop?(t%c.t)/c.t*(c.n-1):Math.min(t/c.t,1)*(c.n-1),a=Math.floor(f),b=Math.min(a+1,c.n-1),q=c.q[i];out.fromArray(q,a*4);qb.fromArray(q,b*4);return out.slerp(qb,f-a)}
  hipAt(n,t,o){const c=MV.clips[n],f=c.loop?(t%c.t)/c.t*(c.n-1):Math.min(t/c.t,1)*(c.n-1),a=Math.floor(f),b=Math.min(a+1,c.n-1),k=f-a;return o.set(0,c.h[a*3+1]*(1-k)+c.h[b*3+1]*k,0)}
  tick(dt){const c=MV.clips[this.cur];this.t+=dt*this.speed;this.ot+=dt;if(!c.loop&&this.once&&this.t>=c.t-.02){const n=this.once;this.once=null;this.play(n,{fade:.2})}
    this.mix=Math.min(1,this.mix+dt/(this.fade||.16));const m=this.mix*this.mix*(3-2*this.mix);if(this.top)this.top.t+=dt;
    for(let i=0;i<this.B.length;i++){const b=this.B[i];if(!b)continue;this.sampleTo(this.cur,this.t,i,q1);if(this.old&&m<1){this.sampleTo(this.old,this.ot,i,q2);q1.copy(q2.slerp(q1,m))}if(this.top&&i>0&&i<10){this.sampleTo(this.top.n,this.top.t,i,q2);q1.slerp(q2,this.top.w)}b.quaternion.copy(q1)}
    this.hipAt(this.cur,this.t,v1);if(this.old&&m<1){this.hipAt(this.old,this.ot,v2);v1.lerpVectors(v2,v1,m)}this.center.position.copy(this.cen0).addScaledVector(v1,this.leg);
    if(this.lean){this.body.rotation.x=this.lean.x||0;this.body.rotation.z=this.lean.z||0}
    this.heads(dt);this.mug(dt);if(dt>0)this.swing(Math.min(dt,.04))}
  heads(dt){let x=0,y=0;const h=this.bone.head;if(this.look){h.getWorldPosition(v1);v2.copy(this.look).sub(v1);this.root.worldToLocal(v3.copy(this.look)).sub(this.root.worldToLocal(v1));const d=Math.hypot(v3.x,v3.z);x=Math.max(-1,Math.min(1,Math.atan2(v3.x,v3.z)));y=Math.max(-.5,Math.min(.5,Math.atan2(v3.y,d)));if(Math.abs(Math.atan2(v3.x,v3.z))>2)x=0}
    const k=1-Math.exp(-dt*6);this.lx+=(x-this.lx)*k;this.ly+=(y-this.ly)*k;if(Math.abs(this.lx)+Math.abs(this.ly)>.001){h.quaternion.multiply(qa.setFromEuler(new T.Euler(-this.ly*.7,this.lx*.7,0,'YXZ')))}
    for(const e of[this.bone.leftEye,this.bone.rightEye])if(e)e.rotation.set(-this.ly*.12,this.lx*.16,0)}
  mug(dt){this.blink-=dt;const w={...this.want};if(this.blink<.12)w.blink=Math.max(w.blink||0,1-Math.abs(this.blink-.06)/.06);if(this.blink<0)this.blink=1.6+Math.random()*3.6;if(this.talk>0){this.talk-=dt;w.open=.25+.45*Math.abs(Math.sin(performance.now()*.013+this.talk*9))}
    for(const m of this.skins){const d=m.morphTargetDictionary;if(!d)continue;for(const n in d){const i=d[n],to=w[n]||0,k=n==='blink'||n==='open'?1-Math.exp(-dt*38):1-Math.exp(-dt*9);m.morphTargetInfluences[i]+=(to-m.morphTargetInfluences[i])*k}}}
  swing(dt){this.root.updateMatrixWorld(true);const n=Math.max(1,Math.round(dt*60)),g=1;for(const s of this.sp){const b=s.b,p=b.parent;b.quaternion.copy(s.rest);p.updateWorldMatrix(false,false);b.updateWorldMatrix(false,false);b.getWorldPosition(v1);b.getWorldQuaternion(qa);const goal=v2.copy(s.ax).applyQuaternion(qa).multiplyScalar(s.len).add(v1);if(!s.tip||s.tip.distanceTo(goal)>1.2){s.tip=goal.clone();s.last.copy(goal)}
      v3.copy(s.tip).sub(s.last).multiplyScalar(s.keep);s.last.copy(s.tip);s.tip.add(v3).addScaledVector(v3.copy(goal).sub(s.tip),1-Math.pow(1-s.stiff,n));s.tip.y-=s.drop*n*g*s.len*6;if(this.gust){s.tip.addScaledVector(this.gust,s.len*dt)}
      s.tip.sub(v1).setLength(s.len);q2.setFromUnitVectors(v3.copy(s.ax).applyQuaternion(qa),goal.copy(s.tip).normalize());s.tip.add(v1);p.getWorldQuaternion(q1);b.quaternion.copy(q1.invert().multiply(q2.multiply(qa)));b.updateWorldMatrix(false,false)}}
  at(n,o){return this.bone[n].getWorldPosition(o||V())}
}
