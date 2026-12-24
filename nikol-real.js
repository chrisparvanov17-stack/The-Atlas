/* Game 2: the realistic heroes. A real person's proportions, a face with small expressions, an outfit made in Blender
   (steel plates, mail, leather, wool, fur) and movements recorded from real people. The cloak hangs from its own bones
   and swings with every step. Only for show: it never changes a fight, a question or a reward.
   Body, face and recorded movements: Microsoft Rocketbox, MIT licence (assets/real/LICENSE.txt). The outfit is our own. */
(()=>{'use strict';
let T=null,get=null,P=null,SRC=null;
const FILES={knight:'assets/real/knight.glb'},TALL=1.4,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ez=(k,dt)=>1-Math.exp(-k*dt);
const calm=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
/* the other game files know the bones by these names */
const NAME={Bip01_Pelvis:'pelvis',Bip01_Spine:'spine_01',Bip01_Spine1:'spine_02',Bip01_Spine2:'spine_03',Bip01_Neck:'neck_01',Bip01_Head:'Head',Bip01_REye:'eye_r',Bip01_LEye:'eye_l'};
for(const [S,s]of[['L','l'],['R','r']]){for(const [a,b]of[['Clavicle','clavicle'],['UpperArm','upperarm'],['Forearm','lowerarm'],['Hand','hand'],['Thigh','thigh'],['Calf','calf'],['Foot','foot'],['Toe0','ball']])NAME['Bip01_'+S+'_'+a]=b+'_'+s;['thumb','index','middle','ring','pinky'].forEach((f,i)=>['','1','2'].forEach((j,k)=>NAME['Bip01_'+S+'_Finger'+i+j]=f+'_0'+(k+1)+'_'+s))}

/* ---------- light: sky and ground in the metal, warm blood under the skin, a soft edge on wool and fur ---------- */
const HEAD=`#include <lights_fragment_end>
{vec3 rN=geometry.normal,rV=geometry.viewDir,rS=vec3(.5),rG=vec3(.2);
#if NUM_HEMI_LIGHTS>0
rS=hemisphereLights[0].skyColor;rG=hemisphereLights[0].groundColor;
#endif
float rF=pow(1.-saturate(dot(rN,rV)),4.);vec3 rUp=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
/* the hero stays readable in the shade: light from where the viewer stands, and a cool edge */
reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-metalnessFactor)*(rS*.5+rG*.4)*(.35+.65*saturate(dot(rN,rV)));reflectedLight.directDiffuse+=rS*(diffuseColor.rgb*.8+.03)*pow(1.-saturate(dot(rN,rV)),3.)*saturate(dot(rN,rUp)*.6+.5)*.6;`;
const LIT={
 gear:`float rU=dot(reflect(-rV,rN),rUp),rA=1.;
#ifdef USE_AOMAP
rA=texture2D(aoMap,vUv).r;
#endif
vec3 rE=mix(rG*.35,rS*1.05,smoothstep(-.15,.7,rU))+rS*.8*exp(-(rU-.1)*(rU-.1)*34.);reflectedLight.indirectSpecular+=rE*mix(diffuseColor.rgb*1.15,vec3(1.),rF*.5)*metalnessFactor*(1.1-roughnessFactor*.8)*rA;reflectedLight.directDiffuse+=(diffuseColor.rgb+.02)*rS*rF*(1.-metalnessFactor)*.7;}`,
 skin:`reflectedLight.directDiffuse+=diffuseColor.rgb*rS*rF*.45;
#if NUM_DIR_LIGHTS>0
float rD=dot(rN,directionalLights[0].direction),rW=(rD-.02)/.24;reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.75,.2,.1)*directionalLights[0].color*.13*exp(-rW*rW);
#endif
}`,
 soft:`reflectedLight.directDiffuse+=(diffuseColor.rgb+.015)*rS*rF*.8;}`};
function light(m,k){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',HEAD+LIT[k])};m.customProgramCacheKey=()=>'real'+k;return m}

function load(n){P=P||{};return P[n]||(P[n]=(async()=>{const b=await get(FILES[n]),g=await new Promise((ok,no)=>new T.GLTFLoader().parse(b,'',ok,no));
 const root=g.scene;root.traverse(o=>{if(o.isMesh){const m=o.material,k=m.name;o.name='real_'+k+(o.name.startsWith('Sword')?'_sword':'');o.castShadow=k!=='Fur';o.receiveShadow=true;o.frustumCulled=false;
   for(const q of['map','normalMap','roughnessMap'])if(m[q])m[q].anisotropy=4;
   if(k==='Gear'){m.aoMap=m.roughnessMap;m.aoMapIntensity=.9;m.normalScale.set(1,-1).multiplyScalar(1);if(!o.geometry.attributes.uv2)o.geometry.setAttribute('uv2',o.geometry.attributes.uv);light(m,'gear')}
   else if(k==='Skin'){m.roughness=.52;m.metalness=0;light(m,'skin')}
   else{m.metalness=0;light(m,'soft')}
   if(k==='Hair'||k==='Fur'){m.transparent=false;m.alphaTest=k==='Fur'?.4:.32;m.depthWrite=true;m.side=T.DoubleSide;m.roughness=k==='Fur'?.95:.62}
  }else if(NAME[o.name])o.name=NAME[o.name]});
 for(const c of g.animations)for(const t of c.tracks){const i=t.name.lastIndexOf('.'),a=t.name.slice(0,i);if(NAME[a])t.name=NAME[a]+t.name.slice(i)}
 return{root,clips:g.animations}})())}

/* ---------- the cloak: twelve bones in three rows, pulled by weight, wind and the steps, kept off the legs ---------- */
function cloak(root,B){const C=[0,1,2].map(c=>[0,1,2,3].map(r=>B['cl'+c+r]));if(!C[0][0])return null;const q0=C.map(c=>c.map(b=>b.quaternion.clone())),V=()=>new T.Vector3(),UP=new T.Vector3(0,1,0);
 let len=null,X=null,O=null,left=0,time=Math.random()*9;const a=V(),b=V(),d=V(),fw=V(),sd=V(),pw=new T.Quaternion(),rw=new T.Quaternion(),sw=new T.Quaternion(),sc=V(),tm=V(),LG=['thigh','calf'].flatMap(n=>['l','r'].map(s=>[B[n+'_'+s],B[(n==='thigh'?'calf':'foot')+'_'+s]])),p0=V(),p1=V(),leg=LG.map(()=>[V(),V()]);
 const anchor=(c,v)=>v.setFromMatrixPosition(C[c][0].matrixWorld);
 function reset(){X=C.map((c,i)=>{const o=[anchor(i,V())];for(let r=0;r<4;r++)o.push(o[r].clone().addScaledVector(UP,-len[i][r]).addScaledVector(fw,-.03*sc.y));return o});O=X.map(c=>c.map(v=>v.clone()))}
 /* a push moves the point and its past together, so touching the back never throws the cloth away */
 const shove=(c,r,v,m)=>{X[c][r].addScaledVector(v,m);O[c][r].addScaledVector(v,m)};
 function step(h,k){time+=h;const g=-11*sc.y*h*h,w=calm()?0:1,top=9*sc.y*h;
  for(let c=0;c<3;c++){anchor(c,a);/* part of the hero's own speed goes straight into the cloth */d.copy(a).sub(X[c][0]);const own=clamp(.45+(d.length()/(h*sc.y)-3)*.12,.45,.94);for(let r=1;r<5;r++){X[c][r].addScaledVector(d,own);O[c][r].addScaledVector(d,own)}X[c][0].copy(a);for(let r=1;r<5;r++){const x=X[c][r],o=O[c][r];d.copy(x).sub(o).multiplyScalar(.93);if(d.length()>top)d.setLength(top);o.copy(x);x.add(d);x.y+=g;const u=(Math.sin(time*1.3+c*.5+r*.7)+.6*Math.sin(time*2.9+c*.9-r))*.5*w*h*h*sc.y*r;x.addScaledVector(fw,-Math.abs(u)*1.2).addScaledVector(sd,u*.6)}}
  for(let it=0;it<4;it++)for(const c of[1,0,2])for(let r=1;r<5;r++){const x=X[c][r],p=X[c][r-1];
   /* neighbours stay about as far apart as the cloth is wide, and in the same order */
   if(c!==1){const m=X[1][r],wd=(.225+.022*r)*sc.y*(c-1);d.copy(x).sub(m);const q=d.dot(sd),z=d.dot(fw);shove(c,r,sd,(wd-q)*.35);shove(c,r,fw,((.05*sc.y)-z)*.18);const y=d.y;x.y-=y*.12;m.y+=y*.06}
   /* never through the back or the legs */
   d.copy(x).sub(p0);const back=-d.dot(fw),lim=(r===1?.215:r===2?.25:.17)*sc.y-(c!==1?.05*sc.y:0);if(back<lim)shove(c,r,fw,-(lim-back)*(r<3?.8:.3));
   for(const [u,v]of leg){tm.copy(v).sub(u);const t=clamp(d.copy(x).sub(u).dot(tm)/tm.lengthSq(),0,1);d.copy(x).sub(tm.multiplyScalar(t).add(u));const q=d.length(),R=.15*sc.y;if(q<R)shove(c,r,fw,-(R-q)*.8)}
   if(x.y<k+.03*sc.y)x.y=k+.03*sc.y;
   d.copy(x).sub(p);x.copy(p).addScaledVector(d,len[c][r-1]/(d.length()||1))}}
 return dt=>{root.updateWorldMatrix(true,true);root.getWorldScale(sc);const e=root.matrixWorld.elements;fw.set(e[8],e[9],e[10]).normalize();sd.set(e[0],e[1],e[2]).normalize();p0.setFromMatrixPosition(B.pelvis.matrixWorld);LG.forEach(([u,v],i)=>{leg[i][0].setFromMatrixPosition(u.matrixWorld);leg[i][1].setFromMatrixPosition(v.matrixWorld)});
  if(!len)len=C.map(c=>c.map((b,i)=>(c[i+1]?c[i+1].position.length():b.position.length())));
  if(!X||reset.s!==sc.y){if(!X||1){const L0=len;if(reset.s!==sc.y){len=C.map(c=>c.map((b,i)=>(c[i+1]||c[i]).position.length()*b.matrixWorld.getMaxScaleOnAxis()));reset.s=sc.y}reset();for(let i=0;i<50;i++)step(1/60,e[13])}}
  else if(anchor(1,a).distanceTo(X[1][0])>1.2*sc.y){const m=a.sub(X[1][0]).clone();for(const q of[X,O])for(const c of q)for(const v of c)v.add(m)}
  left=Math.min(left+dt,.07);while(left>=1/60){step(1/60,e[13]);left-=1/60}
  for(let c=0;c<3;c++){pw.setFromRotationMatrix(tmM(C[c][0].parent));for(let r=0;r<4;r++){rw.copy(pw).multiply(q0[c][r]);a.copy(UP).applyQuaternion(rw);b.copy(X[c][r+1]).sub(X[c][r]).normalize();sw.setFromUnitVectors(a,b);rw.premultiply(sw);C[c][r].quaternion.copy(pw).invert().multiply(rw);pw.copy(rw)}}};
 function tmM(o){return new T.Matrix4().extractRotation(o.matrixWorld)}}

/* ---------- the face ---------- */
const MOOD={idle:{angry:.18,shut:.12},brave:{angry:.55},run:{angry:.35,open:.1},ready:{angry:.75},slash:{angry:1,grit:.7,open:.22},cast:{angry:.8,open:.15},hit:{worry:.4,grit:1,open:.25,shut:.6},die:{shut:1,open:.18},cheer:{smile:.75,open:.25},wave:{smile:.6},talk:{},yes:{smile:.35},tired:{open:.16,worry:.4}};
const TILT={'':.8,idle:.8,walk:.8,run:.6,talk:.8,look:.8,yes:.8,use:.8,sit:.8,cheer:.1};
async function rig(name){const A=await load(name),root=T.SkeletonUtils.clone(A.root),B={},r={o:new T.Group(),acts:{},cur:null,name:'',lock:0,people:1,real:1,def:{b:'m'},body:root,bn:B,dress:'',setLook(){}};
 root.traverse(o=>{if(o.isBone)B[o.name]=o});const face=root.getObjectByName('real_Skin'),D=face.morphTargetDictionary||{},I=face.morphTargetInfluences||[];
 root.scale.setScalar(TALL);r.o.add(root);const mx=r.mx=new T.AnimationMixer(root);for(const c of A.clips)r.acts[c.name]=mx.clipAction(c);r.acts.arms=r.acts.idle;
 r.M={yes:'yes',ready:'ready',idle:'idle',walk:'walk',run:'run',cast:'cast',jump:'jump',hit:'hit',die:'die',cheer:'cheer',use:'use',talk:'talk',slash:'slash',sit:'sit',arms:'idle'};
 window.nkAlive?.person?.(r,root,{B,flow:null},'m');
 const sq=B.sword?.quaternion.clone(),AXZ=new T.Vector3(0,0,1),flow=cloak(root,B),run=mx.update.bind(mx),s={bl:1+Math.random()*3,t:Math.random()*9,v:{}},eq={l:B.eye_l?.quaternion.clone(),r:B.eye_r?.quaternion.clone()},E=new T.Euler(),Q=new T.Quaternion(),Q2=new T.Quaternion(),Q3=new T.Quaternion();
 const set=(n,v)=>{if(D[n]!=null)I[D[n]]=v},put=b=>{for(const n of['angry','smile','open','grit','worry'])set(n,s.v[n]||0);const c=clamp(b+(s.v.shut||0)*(1-b),0,1);set('blinkL',c);set('blinkR',c)};
 r.face={pose(n){s.v=Object.assign({},MOOD[n]||{});put(0)}};
 mx.update=dt=>{const out=run(dt);if(!(dt>0))return out;s.t+=dt;s.bl-=dt;if(s.bl<-.16)s.bl=Math.random()<.18?.12:2+Math.random()*3.8;const b=s.bl<0?Math.sin(clamp(-s.bl/.16,0,1)*Math.PI):0,al=r.alive,k=MOOD[r.name]&&r.name!=='idle'?r.name:r.mood||(al?.eff>.75?'tired':'idle'),m=MOOD[k]||MOOD.idle,e=ez(k==='idle'?4:13,dt);
  for(const n of['angry','smile','open','grit','worry','shut']){let v=m[n]||0;if(n==='open'&&k==='talk')v=.05+.4*Math.abs(Math.sin(s.t*8.7)*Math.sin(s.t*3.6));s.v[n]=(s.v[n]||0)+(v-(s.v[n]||0))*e}put(b);
  /* the eyes move before the head does */
  if(al&&eq.l)for(const n of['l','r']){const o=B['eye_'+n];o.quaternion.copy(eq[n]);o.updateWorldMatrix(true,false);root.getWorldQuaternion(Q);o.getWorldQuaternion(Q2);Q3.setFromEuler(E.set(-al.ep*.8,al.ey*.8,0,'YXZ'));Q3.premultiply(Q).multiply(Q.invert());Q2.premultiply(Q3);o.parent.getWorldQuaternion(Q);o.quaternion.copy(Q.invert().multiply(Q2))}
  /* the sword points down while nothing happens and comes up for a fight */
  if(B.sword){const v=TILT[r.name]??0;s.tilt=(s.tilt??v)+(v-(s.tilt??v))*ez(9,dt);B.sword.quaternion.copy(sq).multiply(Q.setFromAxisAngle(AXZ,s.tilt))}
  flow?.(dt);return out};
 return r}
window.nkReal={init(t,g){T=t;get=g;return this},FILES,has:n=>!!FILES[n],rig,load};
})();
