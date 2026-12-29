// People: painted bodies with one skeleton (Bip01) and one set of moves for women and one for men.
import * as T from './lib/three.js';import {toon} from './look.js';
const GL=new T.GLTFLoader(),V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),store={},MV={};
export const loadBody=u=>store[u]??=GL.loadAsync(u);
export async function loadMoves(dir='./art/'){await Promise.all(['f','m'].map(async k=>{const g=await GL.loadAsync(dir+'moves_'+k+'.glb');MV[k]=Object.fromEntries(g.animations.map(a=>[a.name,a]))}))}
// moves that are a piece of another one: [clip, from, hold still, looped]
const PART={air:['jump',1.02,1],land:['jump',1.45,0],sprint:['run',0,0],climb:['idle',0,1],ride:['sit',1.6,1]};
const LOOP=/^(idle|walk|run|sprint|ready|talk|sit|look)$/,v1=V(),v2=V(),v3=V(),q1=Q(),q2=Q(),E=new T.Euler();
export class Body{
  constructor(g,sex='f',opt={}){this.root=new T.Group();const b=this.body=T.cloneSkinned(g.scene);this.root.add(b);this.bone={};this.faces=[];const skins=[];
    b.traverse(x=>{if(x.isBone)this.bone[x.name.replace(/^Bip01_?/,'')||'base']=x;if(x.isMesh)skins.push(x)});this.bone.rightHand=this.bone.R_Hand;this.bone.head=this.bone.Head;
    for(const o of skins){const m=o.material,hair=/Hair|Fur/.test(m.name);o.frustumCulled=false;o.castShadow=true;o.material=m.name==='Glow'?new T.MeshBasicMaterial({color:new T.Color(2.2,1.5,.6)}):toon({map:m.map,nmap:m.normalMap,two:true,cut:hair?.4:0,tint:m.name==='Skin'?'{float l=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,.74);}':opt.tint,rim:.7,ramp:m.name==='Skin'?'skin':'world'});if(o.morphTargetDictionary)this.faces.push(o)}
    this.mx=new T.AnimationMixer(b);this.clips=MV[sex];this.acts={};this.want={};this.blink=2;this.talk=0;this.look=null;this.lx=this.ly=0;this.speed=1;this.hold=0;this.play('idle')}
  play(n,o={}){const p=PART[n]||[n,0,0],c=this.clips[p[0]];if(!c||this.cur===n&&!o.again)return;const a=this.acts[n]??=this.mx.clipAction(c.clone()),old=this.act0;a.reset().setLoop(LOOP.test(n)?T.LoopRepeat:T.LoopOnce,LOOP.test(n)?1e9:1);a.clampWhenFinished=true;a.time=o.from??p[1];a.setEffectiveWeight(1).play();if(old&&old!==a)a.crossFadeFrom(old,o.fade??.18,false);this.act0=a;this.cur=n;this.speed=o.speed||1;this.still=p[2];this.once=o.then||null;this.left=(c.duration-a.time)/this.speed}
  // one move, then back to standing; gives its length in seconds
  act(n,o={}){this.play(n,{again:true,then:'idle',...o});return this.left}
  mood(n,w=1){this.want=n?{[n]:w}:{}}
  say(sec){this.talk=sec}
  // turn a bone so that it points where we want (its long side is x)
  aim(n,x,y,z,k=1){const b=this.bone[n];b.updateWorldMatrix(true,false);b.getWorldQuaternion(q1);v1.set(1,0,0).applyQuaternion(q1);v2.set(x,y,z).applyQuaternion(this.root.quaternion).normalize();q2.setFromUnitVectors(v1,v2).multiply(q1);b.parent.getWorldQuaternion(q1);b.quaternion.slerp(q1.invert().multiply(q2),k)}
  tick(dt){this.act0.setEffectiveTimeScale(this.still?0:this.speed);this.mx.update(dt);if(this.once){this.left-=dt;if(this.left<=.2){const n=this.once;this.once=null;this.play(n,{fade:.22})}}
    if(this.lean)this.body.rotation.set(this.lean.x||0,0,this.lean.z||0);if(this.cur==='climb'){const s=Math.sin(this.cl*5);for(const[d,k]of[['L',s],['R',-s]]){const e=d==='L'?1:-1;this.aim(d+'_UpperArm',e*.35,.72+k*.42,.6);this.aim(d+'_Forearm',e*-.10,1,.25);this.aim(d+'_Thigh',e*.42,-.55-k*.4,.75);this.aim(d+'_Calf',e*.05,-1,-.12)}}
    this.heads(dt);this.mug(dt)}
  heads(dt){let x=0,y=0;const h=this.bone.head;if(this.look){this.root.updateWorldMatrix(true,false);h.getWorldPosition(v1);this.root.worldToLocal(v1);v2.copy(this.look);this.root.worldToLocal(v2).sub(v1);const a=Math.atan2(v2.x,v2.z);if(Math.abs(a)<2){x=Math.max(-1,Math.min(1,a));y=Math.max(-.45,Math.min(.6,Math.atan2(v2.y,Math.hypot(v2.x,v2.z))))}}const k=1-Math.exp(-dt*5);this.lx+=(x-this.lx)*k;this.ly+=(y-this.ly)*k;
    if(Math.abs(this.lx)+Math.abs(this.ly)<.002)return;this.root.getWorldQuaternion(q1);q2.copy(q1).multiply(new T.Quaternion().setFromEuler(E.set(-this.ly*.7,this.lx*.75,0,'YXZ'))).multiply(q1.invert());h.getWorldQuaternion(q1);q2.multiply(q1);h.parent.getWorldQuaternion(q1);h.quaternion.copy(q1.invert().multiply(q2))}
  mug(dt){this.blink-=dt;const w={...this.want};let b=0;if(this.blink<.13)b=1-Math.abs(this.blink-.065)/.065;if(this.blink<0)this.blink=1.6+Math.random()*3.4;w.blinkL=w.blinkR=Math.max(b,w.shut||0);if(this.talk>0){this.talk-=dt;w.open=.18+.42*Math.abs(Math.sin(this.talk*12))}
    for(const m of this.faces)for(const n in m.morphTargetDictionary){const i=m.morphTargetDictionary[n],k=1-Math.exp(-dt*(/blink|open/.test(n)?36:8));m.morphTargetInfluences[i]+=((w[n]||0)-m.morphTargetInfluences[i])*k}}
  at(n,o){return this.bone[n].getWorldPosition(o||V())}
}
