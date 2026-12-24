/* Game 2: what makes heroes and monsters feel alive. Faces that blink, look and feel something, bodies that breathe,
   lean and turn their heads, cloth and hair that follow the movement, and light that behaves differently on skin,
   cloth and metal. Everything here is only for show: it never changes a fight, a question or a reward. */
(()=>{'use strict';
let T=null;const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ez=(k,dt)=>1-Math.exp(-k*dt),bell=(d,w)=>Math.exp(-(d*d)/(w*w));
const calm=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ---------- light on skin, cloth, hair and metal ---------- */
const NOISE=`varying vec3 vAl;
float alH(vec3 p){p=fract(p*.3183099+vec3(.1,.23,.37));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float alN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(alH(i),alH(i+vec3(1,0,0)),f.x),mix(alH(i+vec3(0,1,0)),alH(i+vec3(1,1,0)),f.x),f.y),mix(mix(alH(i+vec3(0,0,1)),alH(i+vec3(1,0,1)),f.x),mix(alH(i+vec3(0,1,1)),alH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const LIT=`#include <lights_fragment_end>
{vec3 aN=geometry.normal,aV=geometry.viewDir,aS=vec3(.5),aG=vec3(.25);
#if NUM_HEMI_LIGHTS>0
aS=hemisphereLights[0].skyColor;aG=hemisphereLights[0].groundColor;
#endif
float aF=pow(1.-saturate(dot(aN,aV)),3.);`;
const KIND={
 /* blood under the skin: the edge of the shadow turns warm */
 skin:{pos:1,uni:m=>{const F=m.userData.face,h=m.userData.head?1:0;return{uFa:{value:new T.Vector4(F.x+.0015,F.y,F.z,F.r*1.4)},uFb:{value:new T.Vector4(F.m,F.mx,m.userData.fem,h)}}},col:`{vec3 aP=vAl;float aL=dot(diffuseColor.rgb,vec3(.33))/max(.001,dot(diffuse,vec3(.33)));vec3 aB=diffuse*vec3(.80,.50,.335);diffuseColor.rgb=mix(diffuseColor.rgb,aB*clamp(.56+aL*.95,uFb.w>.5?.5:.8,1.12),uFb.w>.5?.74:.88);
if(uFb.w>.5){float aX=abs(aP.x),aF=smoothstep(.0,.05,aP.z);vec2 aC=(vec2(aX,aP.y)-vec2(.05,uFb.x+.027))/vec2(.021,.016);float aK=exp(-dot(aC,aC))*aF;vec2 aQ=vec2(aP.x,aP.y-(uFb.x+.03))/vec2(.013,.011);aK=max(aK,exp(-dot(aQ,aQ))*smoothstep(.09,.1,aP.z)*.8);aK=max(aK,smoothstep(.079,.092,aX)*.7*step(uFb.x,aP.y));diffuseColor.rgb*=mix(vec3(1.),vec3(1.02,.66,.6),aK*.75);
vec2 aM=vec2(aP.x/(uFb.y*1.05),(aP.y-uFb.x)/(.0072-.0025*abs(aP.x)/uFb.y));float aO=smoothstep(1.15,.7,length(aM))*smoothstep(.06,.075,aP.z);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.93,.62,.56),vec3(.95,.42,.42),uFb.z),aO);
vec3 aE=vec3(aX,aP.yz)-uFa.xyz;float aD=length(aE)/uFa.w;float aY=smoothstep(-.35,.35,aE.y/uFa.w);diffuseColor.rgb*=1.-.86*smoothstep(1.22,1.05,aD)*mix(.35,1.,aY);diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.68,.64),smoothstep(1.75,1.2,aD)*.6);}}`,lit:`reflectedLight.directDiffuse+=diffuseColor.rgb*aS*aF*.4;
#if NUM_DIR_LIGHTS>0
float aD=(dot(aN,directionalLights[0].direction)-.04)/.26;reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.85,.2,.1)*directionalLights[0].color*.17*exp(-aD*aD);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.86,.78)*directionalLights[0].color*.085;
#endif
`},
 lid:{lit:`reflectedLight.directDiffuse+=diffuseColor.rgb*aS*aF*.4;
#if NUM_DIR_LIGHTS>0
float aD=(dot(aN,directionalLights[0].direction)-.04)/.26;reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.85,.2,.1)*directionalLights[0].color*.17*exp(-aD*aD);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.86,.78)*directionalLights[0].color*.085;
#endif
`},
 /* fine wear and a soft edge, like felt and velvet */
 cloth:{noise:1,col:`float aW=alN(vAl*22.)*.6+alN(vAl*70.)*.4;diffuseColor.rgb*=.84+.32*aW;`,lit:`reflectedLight.directDiffuse+=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33))),.25)*aS*aF*.75;`},
 /* painted cloth: a fine weave close up, cool and deep near the ground, warm and light at the shoulders */
 dyed:{noise:1,col:`{vec3 aP=vAl;float aW=alN(aP*26.)*.6+alN(aP*64.)*.4;vec2 aT=vec2(aP.x+aP.z,aP.y)*620.;float aZ=1.-smoothstep(.25,1.1,fwidth(aT.y)+fwidth(aT.x)*.5);diffuseColor.rgb*=(.88+.24*aW)*(1.+.07*sin(aT.x)*sin(aT.y)*aZ)*mix(vec3(.66,.66,.8),vec3(1.1,1.07,1.02),smoothstep(-.1,1.35,aP.y));}`,lit:`reflectedLight.directDiffuse+=diffuseColor.rgb*aS*aF*.6;`},
 hair:{noise:1,col:`{vec3 aP=vAl;float aA=atan(aP.x,aP.z+.02);float aW=alN(vec3(aA*24.,aP.y*7.,1.))*.6+alN(vec3(aA*60.,aP.y*10.,4.))*.4;diffuseColor.rgb*=.62+.76*aW;}`,lit:`float aH=1.-abs(dot(aN,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz))-.38);reflectedLight.directSpecular+=(diffuseColor.rgb*.8+.03)*aS*pow(saturate(aH),14.)*.7;reflectedLight.directDiffuse+=diffuseColor.rgb*aS*aF*.7;`},
 /* sky above, ground below and a bright line between them; brushed and worn */
 metal:{noise:1,col:`float aW=alN(vAl*vec3(120.,30.,120.)),aW2=alN(vAl*13.);diffuseColor.rgb*=.5+.08*aW+.2*aW2;`,rgh:`roughnessFactor=clamp(roughnessFactor+(aW-.5)*.12+(aW2-.5)*.25,.1,1.);`,lit:`float aU=dot(reflect(-aV,aN),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));vec3 aR=mix(aG*.55,aS*1.25,smoothstep(-.2,.75,aU))+aS*.9*exp(-(aU-.12)*(aU-.12)*60.);reflectedLight.indirectSpecular+=aR*mix(diffuseColor.rgb,vec3(1.),aF*.6)*metalnessFactor*(1.05-roughnessFactor*.6);`},
 beast:{lit:`reflectedLight.directDiffuse+=(diffuseColor.rgb*.8+.05)*aS*aF*.8;`},
 /* jelly: thin edges glow, the middle stays deep */
 jelly:{lit:`reflectedLight.directDiffuse+=(diffuseColor.rgb+.1)*aS*aF*1.1;diffuseColor.a=mix(diffuseColor.a,1.,aF);
#if NUM_DIR_LIGHTS>0
reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*.3*pow(saturate(dot(aV,-normalize(directionalLights[0].direction+aN*.5))*.5+.5),3.);
#endif
`},
 ghost:{lit:`diffuseColor.a*=mix(.55,1.5,saturate(aF*1.6));reflectedLight.directDiffuse+=diffuseColor.rgb*aS*aF*1.2;`}};
function surf(m,kind){const K=KIND[kind];if(!K||m.userData.al)return m;m.userData.al=kind;const pv=own(m,'onBeforeCompile')?m.onBeforeCompile:null,pk=own(m,'customProgramCacheKey')?m.customProgramCacheKey():'';
 m.onBeforeCompile=function(s,R){pv?.call(m,s,R);if(K.uni){const u=K.uni(m);Object.assign(s.uniforms,u)}if(K.noise||K.pos)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAl=position;');
  let f=s.fragmentShader;if(K.noise)f=f.replace('#include <common>','#include <common>\n'+NOISE);if(K.pos)f=f.replace('#include <common>','#include <common>\nvarying vec3 vAl;uniform vec4 uFa,uFb;');if(K.col)f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+K.col);if(K.rgh)f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+K.rgh);
  s.fragmentShader=f.replace('#include <lights_fragment_end>',LIT+K.lit+'}')};
 m.customProgramCacheKey=()=>'al'+kind+pk;return m}
/* the pieces built in the workshop: shiny things are metal, dull things are cloth */
const piece=m=>m.emissive.getHex()||m.transparent?m:m.metalness>=.4?surf(m,'metal'):m.roughness>=.65?surf(m,'cloth'):m;

/* ---------- shapes that move: extra positions that the mesh can slide toward ---------- */
function shapes(mesh,list){const g=mesh.geometry;if(!g.morphAttributes.position){const p=g.attributes.position,n=p.count;g.morphTargetsRelative=true;g.morphAttributes.position=list.map(f=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++){const d=f(p.getX(i),p.getY(i),p.getZ(i));if(d){a[i*3]=d[0];a[i*3+1]=d[1];a[i*3+2]=d[2]}}return new T.BufferAttribute(a,3)})}
 mesh.updateMorphTargets();const k='_mt';let m=mesh.material;if(!m.morphTargets){if(!m.userData[k]){const c=m.clone();if(own(m,'onBeforeCompile'))c.onBeforeCompile=m.onBeforeCompile;if(own(m,'customProgramCacheKey'))c.customProgramCacheKey=m.customProgramCacheKey;c.userData=Object.assign({},m.userData);c.morphTargets=true;Object.defineProperty(m.userData,k,{value:c,enumerable:false})}mesh.material=m.userData[k]}
 return mesh.morphTargetInfluences}

/* ---------- cloth and hair: back, side and a wave that runs down ---------- */
function wave(S,mesh,kind,top,len){if(!mesh)return mesh;const d=y=>clamp((top-y)/len,0,1.2);
 const f=kind==='cape'?[(x,y)=>{const t=d(y);return[0,t*t*.2,-t*t*.6]},(x,y)=>{const t=d(y);return[t*t*.32,0,0]},(x,y)=>{const t=d(y);return[0,0,-t*.06*(1+Math.sin(t*8+x*5))]},(x,y)=>{const t=d(y);return[t*.02*Math.cos(t*6),0,-t*.06*(1+Math.cos(t*8+x*5))]}]
  :kind==='hair'?[(x,y,z)=>{const t=d(y);return[0,t*t*.02,-t*t*.07]},(x,y)=>{const t=d(y);return[t*t*.06,0,0]}]
  :[(x,y)=>{const t=d(y);return[0,t*t*.03,-t*t*.2]},(x,y)=>{const t=d(y);return[t*t*.16,0,0]},(x,y,z)=>{const t=d(y),a=Math.atan2(x,z),w=t*t*.035*Math.sin(a*3+t*3);return[Math.sin(a)*w,0,Math.cos(a)*w]},(x,y,z)=>{const t=d(y),a=Math.atan2(x,z),w=t*t*.035*Math.cos(a*3+t*3);return[Math.sin(a)*w,0,Math.cos(a)*w]}];
 (S.flow=S.flow||[]).push({k:kind,w:shapes(mesh,f)});return mesh}

/* ---------- faces ---------- */
/* rounder light on the face: every point looks along the average of the faces around it, and then of its neighbours */
function smooth(g,low){if(g._sm)return;g._sm=1;const p=g.attributes.position,o=g.attributes.normal,q8=o.array.BYTES_PER_ELEMENT,sc=o.normalized?(q8===1?127:32767):1,n=new T.BufferAttribute(new Float32Array(p.count*3),3),ix=g.index.array,id=new Int32Array(p.count),M=new Map(),v=[AX(),AX(),AX()],e=AX(),f=AX();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(q=>Math.round(q*2e4)).join();if(!M.has(k))M.set(k,M.size);id[i]=M.get(k)}
 let N=Array.from({length:M.size},AX);const nb=N.map(()=>new Set());for(let i=0;i<ix.length;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,ix[i+k]);f.crossVectors(e.subVectors(v[1],v[0]).clone(),AX().subVectors(v[2],v[0])).normalize();for(let k=0;k<3;k++){const a=v[k],b=AX().subVectors(v[(k+1)%3],a),c=AX().subVectors(v[(k+2)%3],a),w=b.lengthSq()&&c.lengthSq()?b.angleTo(c):0;N[id[ix[i+k]]].addScaledVector(f,w);nb[id[ix[i+k]]].add(id[ix[i+(k+1)%3]]).add(id[ix[i+(k+2)%3]])}}
 N.forEach(q=>q.normalize());N=N.map((q,i)=>{const r=q.clone();nb[i].forEach(j=>{if(N[j].dot(q)>.5)r.addScaledVector(N[j],.3)});return r.normalize()});for(let i=0;i<p.count;i++)if(p.getY(i)>low)n.setXYZ(i,...N[id[i]].toArray());else n.setXYZ(i,o.getX(i)/sc,o.getY(i)/sc,o.getZ(i)/sc);g.setAttribute('normal',n)}
const MOUTH={m:{y:1.6247,x:.0245},f:{y:1.583,x:.0225}};/* the same points as in nikol-style.js */
function face(root,b,S){const get=n=>root.getObjectByName(n),hd=get('Skin_Head'),ey=get('Eyes'),br=get('Brows');if(!hd||!ey)return null;const M=MOUTH[b],F={};
 /* the small dents in the skin picture look like dirt on a face, so they are softer there */
 hd.material=hd.material.userData._mt||hd.material;
 ey.geometry.computeBoundingBox();const q=ey.geometry.boundingBox,r=(q.max.y-q.min.y)/2,cx=q.max.x-r,cy=(q.max.y+q.min.y)/2,cz=(q.max.z+q.min.z)/2;
 const at=(x,y,z,X,Y,w,h)=>z<.02?0:bell(Math.abs(x)-X,w)*bell(y-Y,h);
 F.head=shapes(hd,[
  /* smile: the corners go out and up, the cheeks follow */
  (x,y,z)=>{const c=at(x,y,z,M.x,M.y,.013,.011),k=at(x,y,z,.04,M.y+.024,.017,.015),s=Math.sign(x);return[s*(c*.0045+k*.001),c*.0062+k*.003,-c*.0015+k*.0028]},
  /* open: the lower lip and the chin go down */
  (x,y,z)=>{if(z<.02)return null;const w=bell(x,.036),lo=y<M.y?w*(y>M.y-.05?1:Math.max(0,1-(M.y-.05-y)/.03)):0;return[0,lo?-lo*.0095:w*.002*bell(y-M.y,.012),lo?-lo*.003:0]},
  /* squint: the cheeks push up under the eyes */
  (x,y,z)=>{const k=at(x,y,z,cx,cy-.014,.02,.009);return[0,k*.0055,k*.002]}]);
 hd.material.normalScale.set(.3,.3);
 smooth(hd.geometry,M.y-.07);
 F.eye=shapes(ey,[(x,y,z)=>[z-cz,0,-(x-Math.sign(x)*cx)],(x,y,z)=>[0,z-cz,-(y-cy)]]);
 if(br)br.castShadow=false;if(br){const lash=(x,y,z)=>y-cy<.0128;F.brow=shapes(br,[(x,y,z)=>lash(x,y,z)?null:[0,.0075,.0004],(x,y,z)=>{if(lash(x,y,z))return null;const t=clamp(1-(Math.abs(x)-.008)/.05,0,1);return[-Math.sign(x)*t*.003,-t*.0085+(1-t)*.003,t*.0012]}]);}
 /* the eyelids: two thin half shells that turn over the eyes together */
 const key='_lid';let g=hd.geometry[key];if(!g){const P=[],N=[],U=[],C=[],I=[],R=r*1.07,p=hd.geometry.attributes.position,uv=hd.geometry.attributes.uv;let bi=0,bd=9;for(let i=0;i<p.count;i++){const d=Math.hypot(p.getX(i)-.02,p.getY(i)-(cy+.034),p.getZ(i)-.09);if(d<bd){bd=d;bi=i}}const u=uv.getX(bi),v=uv.getY(bi);
  for(const s of[-1,1]){const o=P.length/3,A=18,H=7;for(let j=0;j<=H;j++)for(let i=0;i<=A;i++){const t=j/H*Math.PI/2,a=i/A*Math.PI*2,x=Math.sin(t)*Math.sin(a),y=Math.cos(t),z=Math.sin(t)*Math.cos(a);P.push(s*cx+x*R,y*R,z*R);N.push(x,y,z);U.push(u,v);const e=j===H?.16:1;C.push(e,e*.92,e*.9)}for(let j=0;j<H;j++)for(let i=0;i<A;i++){const k=o+j*(A+1)+i;I.push(k,k+A+1,k+1,k+1,k+A+1,k+A+2)}}
  g=hd.geometry[key]=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I)}
 const sm=hd.material;let lm=sm.userData._lm;if(!lm){lm=surf(new T.MeshStandardMaterial({color:sm.color.clone().multiply(new T.Color(.80,.47,.315)).multiplyScalar(1.12),roughness:.6,vertexColors:true,side:T.DoubleSide}),'lid');Object.defineProperty(sm.userData,'_lm',{value:lm,enumerable:false})}
 const lid=new T.Mesh(g,lm);lid.name='Lids';lid.position.set(0,cy,cz);root.add(lid);lid.updateMatrixWorld(true);S.B.Head.attach(lid);F.lid=lid;F.lq=lid.quaternion.clone();return F}
const LOOKS={/* smile, mouth open, squint, brows up, brows angry, lids 0 open..1 closed */
 idle:[.22,0,0,0,0,0],happy:[1,.55,.5,.5,0,.1],brave:[.1,0,.25,-.15,.75,.12],strike:[-.35,.85,.5,-.1,1,.1],hurt:[-.8,.7,1,.2,.9,.75],talk:[.35,.3,.1,.25,0,0],tired:[-.1,.45,.1,.2,-.4,.25],sleep:[0,.05,0,0,0,1],wow:[.1,.9,0,1,-.3,-.25],sad:[-.8,.05,.1,.25,-.8,.3]};
const BYACT={cheer:'happy',cast:'strike',slash:'strike',hit:'hurt',die:'sleep',talk:'talk',jump:'wow'};
const AX=()=>new T.Vector3();
let q1,q2,q3,v1,v2,e1;
/* turn a bone around the body's own axes, on top of what the animation says */
function bend(root,b,x,y,z){if(!b)return;b.userData.q0=(b.userData.q0||new T.Quaternion()).copy(b.quaternion);b.userData.bent=1;q1.identity();for(let p=b.parent;p&&p!==root;p=p.parent)q1.premultiply(p.quaternion);q2.setFromEuler(e1.set(x,y,z,'YXZ'));q3.copy(q1).invert().multiply(q2).multiply(q1);b.quaternion.premultiply(q3)}
function person(r,root,S,b){const B=S.B,F=S.B.Head?face(root,b,S):null,mx=r.mx,run=mx.update.bind(mx),W=S.flow||[],turn=['pelvis','spine_02','spine_03','neck_01','Head'].map(n=>B[n]).filter(Boolean);
 const s=r.alive={t:Math.random()*9,bl:1+Math.random()*3,gl:1,gy:0,gp:0,hy:0,hp:0,ey:0,ep:0,eff:0,ln:0,pt:0,back:0,side:0,vb:0,vs:0,sp:0,p:null,ry:0,L:LOOKS.idle.slice(),F};
 const put=()=>{if(!F)return;const L=s.L,h=F.head;h[0]=L[0];h[1]=L[1];h[2]=L[2]+s.b*.3;if(F.brow){F.brow[0]=L[3];F.brow[1]=L[4]}F.eye[0]=Math.tan(s.ey);F.eye[1]=Math.tan(s.ep);const c=clamp(L[5]+s.b*(1-L[5])-s.ep*.25,-.3,1);F.lid.quaternion.copy(F.lq);q2.setFromEuler(e1.set(-.98+c*1.58,0,0));F.lid.quaternion.multiply(q2)};
 s.b=0;r.face={pose(n){s.L=(LOOKS[n]||LOOKS[BYACT[n]]||LOOKS.idle).slice();s.b=0;put()}};
 mx.update=dt=>{for(const n of turn)if(n.userData.bent){n.quaternion.copy(n.userData.q0);n.userData.bent=0}
  const out=run(dt);if(!(dt>0))return out;const o=r.o,p=o.position,k=o.scale.x||1;s.t+=dt;
  /* how the body moves through the world */
  if(!s.p){s.p=p.clone();s.ry=o.rotation.y}const dx=p.x-s.p.x,dz=p.z-s.p.z;let dr=o.rotation.y-s.ry;dr=Math.atan2(Math.sin(dr),Math.cos(dr));s.p.copy(p);s.ry=o.rotation.y;const jump=Math.hypot(dx,dz)>2.5,c=Math.cos(s.ry),n=Math.sin(s.ry),vf=jump?0:clamp((dx*n+dz*c)/dt,-12,12),vs=jump?0:clamp((dx*c-dz*n)/dt,-8,8),w=clamp(dr/dt,-6,6),slow=calm()?.35:1,acc=clamp((vf-s.sp)/Math.max(dt,.016),-30,30);s.sp+=(vf-s.sp)*ez(9,dt);
  const act=r.name,still=act==='idle'||!act,fast=act==='run';s.eff=clamp(s.eff+dt*(fast?.12:-.16),0,1);
  const dead=act==='die'||act==='sit';s.ln+=((dead?0:clamp(-w*Math.abs(s.sp)*.011,-.2,.2))-s.ln)*ez(7,dt);s.pt+=((dead?0:clamp(acc*.009,-.12,.14))-s.pt)*ez(6,dt);
  /* where to look: at something interesting, or a short glance around */
  let ty=0,tp=0;const at=r.look;if(at&&!dead){B.Head.getWorldPosition(v1);v2.copy(at).sub(v1);const a=Math.atan2(v2.x*c-v2.z*n,v2.x*n+v2.z*c);if(Math.abs(a)<1.9){ty=clamp(a,-1.15,1.15);tp=clamp(Math.atan2(v2.y,Math.hypot(v2.x,v2.z)),-.6,.6)}}
  else if(!dead){s.gl-=dt;if(s.gl<0){const on=Math.abs(s.gy)<.05&&still;s.gy=on?(Math.random()-.5)*1.3:0;s.gp=on?(Math.random()-.4)*.3:0;s.gl=on?.7+Math.random()*1.4:1.4+Math.random()*3.4}ty=still?s.gy:clamp(w*.09,-.5,.5);tp=still?s.gp:0}
  s.hy+=(ty*.72-s.hy)*ez(5,dt);s.hp+=(tp*.6-s.hp)*ez(5,dt);s.ey+=(clamp(ty-s.hy,-.5,.5)-s.ey)*ez(22,dt);s.ep+=(clamp(tp-s.hp,-.35,.35)-s.ep)*ez(22,dt);
  if(!dead){const br=Math.sin(s.t*(1.7+s.eff*3.6)),ba=(.012+s.eff*.032)*slow*(fast?.4:1);bend(root,B.pelvis,s.pt*.5,0,s.ln*.55);bend(root,B.spine_02,s.pt*.6+br*ba*.6,s.hy*.1,s.ln*.5+(still?Math.sin(s.t*.55)*.012:0));bend(root,B.spine_03,-br*ba,s.hy*.12,0);bend(root,B.neck_01,-s.hp*.35-s.pt*.4,s.hy*.33,-s.ln*.35);bend(root,B.Head,-s.hp*.6-s.pt*.5+br*ba*.4,s.hy*.45,-s.ln*.45+s.hy*.05)}
  /* cloth and hair: pulled by the movement, with a little spring */
  if(W.length){const wb=clamp(vf*.085,-.12,.95)*slow,ws=clamp(-vs*.06-w*.11,-.8,.8)*slow;s.vb+=((wb-s.back)*52-s.vb*8.5)*dt;s.vs+=((ws-s.side)*52-s.vs*8.5)*dt;s.back=clamp(s.back+s.vb*dt,-.25,1.2);s.side=clamp(s.side+s.vs*dt,-1,1);const f=s.t*(2+Math.abs(s.sp)*1.1),g=(.18+Math.min(.8,Math.abs(s.sp)*.11))*slow;
   for(const q of W){q.w[0]=s.back;q.w[1]=s.side;if(q.w.length>2){q.w[2]=Math.sin(f)*g;q.w[3]=Math.cos(f)*g}}}
  /* the face */
  if(F){s.bl-=dt;if(s.bl<-.17)s.bl=Math.random()<.16?.12:2+Math.random()*3.6;s.b=s.bl<0?Math.sin(clamp(-s.bl/.17,0,1)*Math.PI):0;const nm=BYACT[act]||r.mood||(s.eff>.75&&!fast?'tired':'idle'),L=LOOKS[nm]||LOOKS.idle,e=ez(nm==='idle'?5:14,dt);for(let i=0;i<6;i++){let v=L[i];if(i===1&&nm==='talk')v=.1+.55*Math.abs(Math.sin(s.t*9)*Math.sin(s.t*3.7));if(i===1&&fast)v=Math.max(v,.12+s.eff*.35);s.L[i]+=(v-s.L[i])*e}put()}
  return out};
 put()}

/* ---------- monsters: eyes that follow, lids that frown, weight in every jump and small habits ---------- */
const TAU=Math.PI*2,QUIRK={
 cr_slime:(n,g,u,e)=>{g.position.y+=Math.abs(Math.sin(u*TAU))*.4;g.rotation.y=Math.sin(u*TAU)*.5},
 cr_bat:(n,g,u,e)=>{g.rotation.z=Math.sin(u*TAU)*.5;g.position.y+=e*.3},
 cr_golem:(n,g,u,e)=>{n.hd.rotation.y+=Math.sin(u*TAU)*.8;n.a1.rotation.x-=e*1.1;n.a1.rotation.z=e*.25},
 cr_mush:(n,g,u,e)=>{n.cap.rotation.x+=Math.sin(u*TAU)*.2;g.rotation.z=Math.sin(u*TAU*2)*.1},
 cr_spider:(n,g,u,e)=>{for(const s of[-1,1])n['g'+s+0].rotation.z+=s*e*(.45+Math.sin(u*40+s)*.12);g.rotation.x=-e*.12},
 cr_wisp:(n,g,u,e)=>{g.rotation.y=u*u*(3-2*u)*TAU;n.lt.position.y+=e*.55},
 cr_tangle:(n,g,u,e)=>{n.hd.rotation.z+=e*.5;n.hd.rotation.y+=Math.sin(u*TAU)*.5;n.a1.rotation.x-=e*.9;n.h1.rotation.x-=e*.5},
 cr_crab:(n,g,u,e)=>{for(const d of[-1,1]){n['p'+d].rotation.x-=Math.abs(Math.sin(u*TAU*1.5+d))*.6;n['c'+d].rotation.z+=d*e*.5}g.position.x=Math.sin(u*TAU)*.25},
 cr_dragon:(n,g,u,e)=>{n.nk.rotation.x-=e*.35;n.jw.rotation.x+=e*.55;for(const s of[-1,1])n['w'+s].rotation.z+=s*e*.35}};
/* the attack: gather, then throw the whole body into it */
const HITS={
 cr_tangle:(n,a,h)=>{for(const s of[-1,1]){n['a'+s].rotation.x=-2.3*a-1.1*h;n['a'+s].rotation.z=s*(.5*a-.25*h);n['h'+s].rotation.x=-.5*a}n.hd.rotation.x+=-a*.4+h*.4},
 cr_golem:(n,a,h)=>{for(const s of[-1,1]){n['a'+s].rotation.x=-2.5*a+h*.9;n['a'+s].rotation.z=-s*.3*a}},cr_crab:(n,a,h)=>{for(const d of[-1,1]){n['c'+d].rotation.y=-d*a*.5;n['p'+d].rotation.x=-.9*a}},
 cr_spider:(n,a,h)=>{for(const s of[-1,1])for(const i of[0,1])n['g'+s+i].rotation.z+=s*a*.9},cr_dragon:(n,a,h)=>{n.nk.rotation.x-=a*.5-h*.5;n.jw.rotation.x+=.75*Math.max(a,h);for(const s of[-1,1])n['w'+s].rotation.z+=s*a*.7},
 cr_bat:(n,a,h)=>{for(const s of[-1,1])n['w'+s].rotation.z=s*(a*1.1-h*.5)},cr_mush:(n,a,h)=>{n.cap.rotation.x+=-a*.2+h*.3},cr_wisp:(n,a,h)=>{for(const s of[-1,1])n['h'+s].position.y+=a*.6;n.ck.scale.multiplyScalar(1+a*.12)}};
const FEEL={/* upper lid, lower lid, frown, mouth */idle:[.12,0,.12,.12],angry:[.28,.15,.62,.3],strike:[.05,.1,.8,1],hurt:[.8,.75,-.35,.75],happy:[.05,.55,-.2,.7],tired:[.52,.1,-.3,.35],sleep:[1,.4,0,.1]};
function beast(r,b){const n=b.userData.n;if(!n)return r;const g=new T.Group(),o=r.o;o.remove(b);g.add(b);o.add(g);o.children.unshift(o.children.pop());const up=r.mx.update.bind(r.mx),E=[-1,1].map(s=>({s,n:n['ey'+s],b:n['eb'+s],u:n['lu'+s],l:n['ll'+s],g:n['ge'+s]})),Q=QUIRK[r.cre],H=HITS[r.cre],s=r.alive={bl:Math.random()*4,q:3+Math.random()*7,qu:-1,y:0,p:0,gl:1,gy:0,gp:0,L:FEEL.idle.slice(),br:Math.random()*9};
 r.expr=m=>{s.L=(FEEL[m]||FEEL[{cast:'strike',hit:'hurt',cheer:'happy',die:'sleep'}[m]]||FEEL.idle).slice();s.b=0;eyes()};s.b=0;
 function eyes(){const L=s.L,c=clamp(Math.max(L[0],s.b),0,1),lo=Math.max(L[1],s.b*.35);for(const e of E){if(e.b)e.b.rotation.set(-s.p,s.y,0,'YXZ');if(e.u){e.u.rotation.set(-1.05+c*1.35,0,e.s*L[2]*.6,'ZYX')}if(e.l)e.l.rotation.set(1.05-lo*.9,0,0);if(e.g){e.g.scale.y=Math.max(.06,1-c*.85);e.g.rotation.z=e.s*L[2]*.7}}if(n.mo)n.mo.scale.y=.12+.88*L[3]}
 r.mx.update=dt=>{up(dt);const a=r.act,u=r.at,slow=calm()?.4:1;s.br+=dt;
  let sy=1+Math.sin(s.br*2.1)*.012,sz=1;
  if(a!=='die'){g.position.set(0,0,0);g.rotation.set(0,0,0)}/* the big cap leans back so the face can be seen from above */if(n.cap){s.cap=(s.cap??-.12)+((r.mood?-.36:-.12)-(s.cap??-.12))*ez(5,dt);n.cap.rotation.x=s.cap}if(n.a1&&n['a-1'])n.a1.rotation.z=n['a-1'].rotation.z=0;
  if(a==='cast'){const wd=clamp(u/.13,0,1)*(1-clamp((u-.13)/.1,0,1)),h=clamp((u-.13)/.1,0,1)*(1-clamp((u-.3)/.28,0,1));sy*=1-wd*.2*slow+h*.12*slow;sz*=1+h*.18*slow;H?.(n,wd,h)}
  else if(a==='hit'){const d=Math.exp(-u*7);sy*=1-Math.cos(u*24)*.24*d*slow;g.rotation.z=Math.sin(u*26)*.12*d*slow}
  /* a small habit now and then, only when nothing is happening */
  if(!a&&!r.mv&&!r.mood){s.q-=dt;if(s.q<0){s.qu=0;s.q=6+Math.random()*9}}else if(a||r.mv)s.qu=-1;
  if(s.qu>=0){s.qu+=dt/1.5;if(s.qu>=1)s.qu=-1;else Q?.(n,g,s.qu,Math.sin(s.qu*Math.PI))}
  if(a!=='die')g.scale.set(1/Math.sqrt(sy),sy,sz/Math.sqrt(sy));
  /* eyes */
  let ty=0,tp=0;const e0=E[0].n||E[0].g;if(r.look&&e0){e0.parent.worldToLocal(v1.copy(r.look)).sub(e0.position);const y=Math.atan2(v1.x,v1.z);if(Math.abs(y)<2){ty=clamp(y,-.55,.55);tp=clamp(Math.atan2(v1.y,Math.hypot(v1.x,v1.z)),-.4,.4)}}else{s.gl-=dt;if(s.gl<0){s.gl=.8+Math.random()*2.4;s.gy=(Math.random()-.5)*.9;s.gp=(Math.random()-.5)*.3}ty=s.gy;tp=s.gp}
  s.y+=(ty-s.y)*ez(16,dt);s.p+=(tp-s.p)*ez(16,dt);s.bl-=dt;if(s.bl<-.18)s.bl=1.8+Math.random()*3.8;s.b=s.bl<0?Math.sin(clamp(-s.bl/.18,0,1)*Math.PI):0;
  const m={cast:'strike',hit:'hurt',cheer:'happy',die:'sleep'}[a]||r.mood||'idle',L=FEEL[m]||FEEL.idle,e=ez(13,dt);for(let i=0;i<4;i++)s.L[i]+=(L[i]-s.L[i])*e;eyes()};
 eyes();return r}

/* ---------- dust under running feet: one small cloud of points ---------- */
let DU=null;const ND=22;
function dustMake(){const g=new T.BufferGeometry(),P=new Float32Array(ND*3),A=new Float32Array(ND).fill(2);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('age',new T.BufferAttribute(A,1));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(.5,.45,.36)},h:{value:700}},vertexShader:'attribute float age;uniform float h;varying float a;void main(){a=age;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=age<1.?projectionMatrix*p:vec4(2.,2.,2.,1.);gl_PointSize=min(90.,h*(.16+.42*sqrt(age))/-p.z);}',fragmentShader:'uniform vec3 c;varying float a;void main(){vec2 q=gl_PointCoord*2.-1.;float d=1.-dot(q,q);if(d<0.)discard;gl_FragColor=vec4(c,d*d*.34*(1.-a)*min(1.,a*9.));}'});const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=2;return DU={o,P,A,V:new Float32Array(ND*3),i:0,f:{}}}
function dust(G,dt){const D=DU||dustMake();if(D.o.parent!==G.scene)G.scene.add(D.o);let live=0;for(let i=0;i<ND;i++)if(D.A[i]<1){D.A[i]+=dt*1.7;live=1;for(let k=0;k<3;k++)D.P[i*3+k]+=D.V[i*3+k]*dt}
 const me=G.me,B=me.alive&&me.body;if(B&&me.name==='run'&&!G.mountO&&!(G.jy>0)&&!calm()){for(const L of['foot_l','foot_r']){const f=D.f[L]=D.f[L]||{};if(f.r!==B){f.r=B;f.b=B.getObjectByName(L);f.y=0;f.d=0}if(!f.b)continue;const e=f.b.matrixWorld.elements,y=e[13]-me.o.position.y,d=y-f.y;if(f.d<0&&d>=0&&y<.45)for(let q=0;q<2;q++){const i=D.i=(D.i+1)%ND,a=Math.random()*TAU;D.P[i*3]=e[12];D.P[i*3+1]=me.o.position.y+.08;D.P[i*3+2]=e[14];D.V[i*3]=Math.cos(a)*.5;D.V[i*3+1]=.35+Math.random()*.3;D.V[i*3+2]=Math.sin(a)*.5;D.A[i]=0;live=1}f.y=y;f.d=d}}
 D.o.visible=!!live;if(live){const l=G.hemi?G.hemi.intensity:.7;D.o.material.uniforms.c.value.setRGB(.62*l+.08,.55*l+.07,.43*l+.06);D.o.material.uniforms.h.value=G.R.domElement.height;D.o.geometry.attributes.position.needsUpdate=D.o.geometry.attributes.age.needsUpdate=true}}

/* ---------- once per frame: who looks at whom, and how everyone feels ---------- */
const eyeAt=(r,h)=>{const p=r.o.position;return(r.lookV=r.lookV||new T.Vector3()).set(p.x,p.y+h*(r.o.scale.y||1),p.z)};
function step(G,dt){const L=G.L,me=G.me;if(!L||!me)return;const p=me.o.position,mine=eyeAt(me,2.2);let near=null,nd=81,foe=null;
 for(const m of L.mons){const g=m.g;if(!g||m.st==='dead'){if(g)g.look=null;continue}const q=g.o.position,d=(q.x-p.x)**2+(q.z-p.z)**2,f=m.st==='battle';if(f){foe=m;g.mood=m.hp!=null&&m.max&&m.hp/m.max<=.34?'tired':'angry'}else g.mood=d<81&&!(m.calm>performance.now())?'angry':null;g.look=f||d<196?mine:null;if(!f&&d<nd){nd=d;near=g}}
 for(const n of L.npcs){const g=n.g;if(!g?.o||g.o.visible===false)continue;const q=g.o.position,d=(q.x-p.x)**2+(q.z-p.z)**2;g.look=d<64?mine:null;if(d<nd){nd=d;near=g}}
 if(foe){me.look=eyeAt(foe.g,1.5);me.mood='brave'}else{me.look=near?eyeAt(near,near.people?2.2:1.3):null;me.mood=null}dust(G,dt)}
/* a copied material loses its light; give it back */
const again=m=>{const k=m.userData.al;if(!k||own(m,'onBeforeCompile'))return m;m.userData.al=0;return surf(m,k)};
window.nkAlive={init(t){T=t;q1=new T.Quaternion();q2=new T.Quaternion();q3=new T.Quaternion();v1=AX();v2=AX();e1=new T.Euler();return this},surf,piece,again,wave,person,beast,step};
})();
