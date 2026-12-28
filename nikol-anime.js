/* Game 2: the anime people. Every hero and villager keeps the body, the outfit and the movements of nikol-real.js, and gets
   a drawn face with big eyes, thick painted hair and a thin dark outline. All of them share two heads and eight hairstyles,
   so a new person costs nothing to download. Faces and hair start from the free (CC0) samples of VRoid Project, made small by
   tools/anime (assets/anime/LICENSE.txt); long hair, buns, braids and beards are built here. window.nkAnime */
(()=>{'use strict';
let T=null,get=null;const C={},PI=Math.PI,once=(k,f)=>C[k]||(C[k]=f()),lin=c=>new T.Color(c).convertSRGBToLinear(),V3=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const K=1.12,/* how much bigger than life a head is */HATK=1.2,V='?v=1';
/* hs hair, hc its colour, e eyes, sk skin, hat: the hair lies flat under it, b beard (1 short, 2 long) */
const P=(hs,hc,e,sk='#ffe0cc',o)=>Object.assign({hs,hc,e,sk},o),HAT={hat:1};
const CAST={base_f:P('pony','#7a4a2c','#4a86c8'),base_m:P('short','#4a3226','#4a78b0'),knight:P('spiky','#5b3a2a','#3f86c9'),rashkov:P('short','#3a2a26','#c98a2e','#f6cfae'),v10:P('short','#dfe3ea','#6a93b8','#fbd9c4',{b:2,hat:1}),shadowknight:P('spiky','#4a3f78','#8f6be0','#f3d6d0',HAT),barbarian:P('spiky','#b5552b','#4c9a6a','#f7cba8',{b:1}),rogue_hooded:P('short','#6b4a2c','#5aa04a','#fbd8bd',HAT),ninja:P('short','#2c2f42','#c04a4a','#fbdcc6',HAT),
 princess:P('long','#8a5230','#5a9ad8'),icequeen:P('long','#cfe6fa','#58aee8','#ffeae2'),rosequeen:P('wavy+long','#7a2430','#d0485c'),fairy:P('long','#e0703a','#54b060'),mage:P('side+long','#6a4a9a','#8f62d8'),witch:P('side+long','#3f2c5e','#a45ad6','#fbdcd0',HAT),classic:P('pony','#7a4a2c','#4a86c8'),ballstar:P('buns','#f0c878','#e07aa8'),newyear:P('wavy+buns','#4a3040','#d8a83a'),satin:P('tail','#3a2a34','#7a5ac8'),
 nezab:P('braids','#d8a860','#5a8ae0','#ffe6d8'),teacherf:P('bob','#a8683a','#3a8a94'),teacherm:P('short','#e6e8ec','#5a8a78','#fbd8c2',{b:2}),santa:P('short','#fbfbfd','#5a8ac0','#ffd6c2',{b:2,hat:1}),elder:P('short','#e2e0da','#7a8a9a','#f4ceb0',{b:2}),
 j_shop:P('tail','#c0562e','#4c9a6a'),j_smith:P('short','#4a342a','#8a6a3a','#f0c4a0',{b:1}),j_mech:P('tail','#4a3040','#d08a3a'),j_fish:P('short','#dcdde0','#5a90b8','#f6d0b0',HAT),j_trav:P('short','#6a4632','#6a8a4a','#f3cbaa',HAT),j_gard:P('twin','#d8683a','#54a050',undefined,HAT),j_map:P('bob','#2f2a3c','#3a9a9a','#fbdcc8',HAT),j_sail:P('short','#e08a4a','#4a90d0',undefined,HAT),j_capt:P('short','#e8e8ec','#4a78b0','#f3cdb0',{b:1,hat:1}),j_geo:P('bob','#7a4e30','#a8823a',undefined,HAT),j_herb:P('bob','#5a3a2c','#5aa05a'),j_gran:P('side','#d8d4dc','#8a7ab0','#fbdccb',HAT),j_for:P('spiky','#6b4428','#5a9a4a','#f6cda8',{b:1}),
 j_star:P('buns','#f2d489','#6a7ae0'),j_tale:P('long','#c04a34','#58a078'),j_scribe:P('short','#d0ccc8','#7a6a9a',undefined,HAT),j_poet:P('short','#4a2e3a','#9a4a7a',undefined,HAT),j_build:P('wavy','#3a2a2a','#c07a3a','#d9a07a'),j_trad:P('short','#2a2024','#c08a3a','#9a6444',HAT),j_count:P('short','#2a2430','#7a5ac0','#c98e66',HAT),j_arch:P('bob','#e6b45a','#4a9ab0',undefined,HAT),j_keeper:P('short','#efece6','#6a8ab0','#f3cdb0',{b:1}),j_tom:P('spiky','#d87a3a','#5a9a5a',undefined,HAT),j_post:P('short','#2a2024','#c07a3a','#7f5038',HAT),j_bard:P('short','#3a2a3a','#4ab090',undefined,HAT),
 j_bake:P('short','#a06a40','#6a90c0',undefined,{b:1}),j_carp:P('short','#d8b070','#5a9a6a',undefined,HAT),j_flor:P('wavy','#f0c070','#d86a9a'),j_guard:P('mix','#c8b8a0','#4a7ab8'),j_walk1:P('bob','#8a4030','#6aa05a'),j_walk2:P('tail','#f0d080','#4a90d8'),j_walk3:P('short','#5a4030','#6a8ab0','#f3cbaa',HAT)};
/* what the player picks in the mirror */
const PICK={short:'short',long:'side+long',pony:'pony',buns:'mix+buns',braids:'bob+braids',curly:'wavy',spiky:'spiky',mohawk:'crest'};

/* ---------- files ---------- */
const file=(n,morph)=>once('f_'+n,()=>get('assets/anime/'+n+'.bin').then(b=>{const d=new DataView(b),hl=d.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));let o=4+hl;const f=(k)=>{const a=new Int16Array(b.slice(o,o+k*2)),r=new Float32Array(k);for(let i=0;i<k;i++)r[i]=a[i]*h.q;o+=k*2;return r},al=()=>{o+=(4-o%4)%4};
  h.P=f(h.n*3);const n4=new Int8Array(b.slice(o,o+h.n*4));o+=h.n*4;h.N=new Float32Array(h.n*3);for(let i=0;i<h.n;i++)for(let k=0;k<3;k++)h.N[i*3+k]=n4[i*4+k]/127;
  if(morph){h.UV=new Uint16Array(b.slice(o,o+h.n*4));o+=h.n*4;h.K=new Uint8Array(b.slice(o,o+h.n));o+=h.n}al();h.I=new Uint16Array(b.slice(o,o+h.t*6));o+=h.t*6;al();if(morph)h.M=h.m.map(()=>f(h.n*3));return h}).catch(e=>{delete C['f_'+n];throw e}));
const pic=n=>once('p_'+n,()=>new Promise((ok,no)=>new T.TextureLoader().load('assets/anime/'+n+'.webp'+V,t=>{t.encoding=T.sRGBEncoding;t.flipY=false;t.anisotropy=4;ok(t)},undefined,no)).catch(e=>{delete C['p_'+n];throw e}));

/* ---------- hair that is built here: strands, buns, braids, beards. Everything is measured from the head bone ---------- */
function Bag(){const p=[],n=[],ix=[];return{p,n,ix,add(h){const b=p.length/3;for(const v of h.P)p.push(v);for(const v of h.N)n.push(v);for(const i of h.I)ix.push(i+b)},
 /* a lock of hair: a flat tube along points, thick in the middle, a point at the end */
 lock(pts,w,d,out,seg=7){const cv=new T.CatmullRomCurve3(pts),b=p.length/3,q=5,o=V3(),t=V3(),s=V3(),u=V3();for(let i=0;i<=seg;i++){const f=i/seg;cv.getPoint(f,o);cv.getTangent(f,t);u.copy(out).addScaledVector(t,-out.dot(t)).normalize();s.crossVectors(t,u);const k=Math.pow(Math.sin(PI*Math.min(1,.28+f*.72)),.8);
   for(let j=0;j<=q;j++){const a=j/q*PI*2,c=Math.cos(a),z=Math.sin(a);p.push(o.x+s.x*c*w*k+u.x*z*d*k,o.y+s.y*c*w*k+u.y*z*d*k,o.z+s.z*c*w*k+u.z*z*d*k);const nx=s.x*c*d+u.x*z*w,ny=s.y*c*d+u.y*z*w,nz=s.z*c*d+u.z*z*w,l=Math.hypot(nx,ny,nz)||1;n.push(nx/l,ny/l,nz/l)}}
  for(let i=0;i<seg;i++)for(let j=0;j<q;j++){const a=b+i*(q+1)+j,c=a+q+1;ix.push(a,a+1,c,a+1,c+1,c)}},
 ball(c,r,sy=1){const g=new T.SphereGeometry(r,12,9),a=g.attributes.position,m=g.attributes.normal,b=p.length/3;for(let i=0;i<a.count;i++){const an=Math.atan2(a.getZ(i),a.getX(i)),k=1+.05*Math.sin(an*7+a.getY(i)/r*3);p.push(c.x+a.getX(i)*k,c.y+a.getY(i)*sy,c.z+a.getZ(i)*k);n.push(m.getX(i),m.getY(i),m.getZ(i))}for(const i of g.index.array)ix.push(i+b)}}}
const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
const PART={
 long(b){const r=rnd(7);for(let l=0;l<2;l++)for(let i=0;i<9;i++){const a=(i-4)/4*1.25,x=Math.sin(a),z=-Math.cos(a),j=(r()-.5)*.02,len=.36+.05*Math.cos(a)+(l?0:.05)*r();b.lock([V3(x*.080,.10,z*.088-.012),V3(x*.106,.01,z*.108-.012),V3(x*.112+j,-.13,z*.095-.045),V3(x*.100+j*2,-len,z*.075-.055+j)],.034,.012,V3(x,.1,z).normalize())}},
 buns(b){for(const s of[-1,1])b.ball(V3(s*.085,.205,-.045),.05,.95)},
 bun(b){b.ball(V3(0,.19,-.125),.058,.92)},
 /* a high tail at the back */
 tail(b){const r=rnd(5);b.ball(V3(0,.165,-.128),.026);for(let i=0;i<9;i++){const a=i/9*PI*2,x=Math.cos(a)*.018,z=Math.sin(a)*.018,e=(r()-.5)*.06;b.lock([V3(x*.5,.165+z*.5,-.12),V3(x*2,.175+z,-.185+z),V3(x*3+e*.4,.06,-.215+z*1.6),V3(x*2.4+e,-.17-r()*.06,-.165+z)],.022,.014,V3(x*20,.3,-1+z*10).normalize())}},
 braids(b){for(const s of[-1,1])for(let i=0;i<9;i++){const t=i/8,y=.0-t*.27,x=s*(.098+Math.sin(t*2)*.018),z=.02+t*.045;for(const q of[-1,1])b.ball(V3(x+q*.010*(1-t*.4),y+q*.007,z),.0225*(1-t*.42),.82)}},
 crest(b){const r=rnd(3);for(let i=0;i<13;i++){const t=i/12,a=-.75+t*2.3,y=.09+Math.cos(a)*.115,z=-.012-Math.sin(a)*.118;for(const s of[-1,0,1]){const e=(r()-.5)*.02;b.lock([V3(s*.014,y,z),V3(s*.018,y+Math.cos(a)*.05,z-Math.sin(a)*.05),V3(s*.012+e,y+Math.cos(a)*.10-.01,z-Math.sin(a)*.10-.03)],.017,.012,V3(s||.4,0,.2).normalize(),4)}}},
 beard1(b){for(let i=0;i<11;i++){const a=(i-5)/5*1.18,x=Math.sin(a),z=Math.cos(a);b.lock([V3(x*.082,-.008+Math.abs(a)*.036,z*.075-.008),V3(x*.078,-.042+Math.abs(a)*.018,z*.082-.004),V3(x*.050,-.085+Math.abs(a)*.024,z*.080-.010)],.020,.010,V3(x,-.2,z).normalize(),4)}stache(b,1)},
 beard2(b){const r=rnd(9);for(let l=0;l<2;l++)for(let i=0;i<11;i++){const a=(i-5)/5*1.15,x=Math.sin(a),z=Math.cos(a),e=(r()-.5)*.012,L=.23-Math.abs(a)*.085-l*.05;b.lock([V3(x*.084,.0+Math.abs(a)*.038,z*.078-.008+l*.006),V3(x*.084,-.055,z*.086-.004+l*.008),V3(x*.062+e,-.06-L*.5,z*.068+.022),V3(x*.022+e,-.06-L,.082+l*.008)],.024,.012,V3(x,-.1,z).normalize(),6)}stache(b,1.25)}};
function stache(b,k){for(const s of[-1,1])for(let i=0;i<2;i++)b.lock([V3(s*.002,.010-i*.004,.101),V3(s*.022*k,.007-i*.006,.098),V3(s*.044*k,-.012-i*.016,.080)],.0085,.007,V3(s*.2,.2,1).normalize(),5)}
const FILEH={short:1,spiky:1,bob:1,side:1,twin:1,pony:1,mix:1,wavy:1};
/* one hairstyle as a geometry; the parts of a style are joined with +. With a hat on, the top of the hair lies close to the head */
const hair=(st,hat,beard)=>once('h_'+st+(hat?'^':'')+(beard||''),async()=>{const b=Bag();for(const s of st.split('+').flatMap(s=>s==='long'&&st==='long'?['bob','long']:s==='tail'?['bob','tail']:s==='buns'&&st==='buns'?['bob','buns']:s==='braids'&&st==='braids'?['bob','braids']:[s])){if(FILEH[s])b.add(await file('h_'+s));else if(PART[s]&&!(hat&&/^(buns|bun|crest)$/.test(s)))PART[s](b)}if(hat&&!b.p.length)b.add(await file('h_short'));if(beard)PART['beard'+beard](b);
 const p=b.p,n=b.p.length/3;if(hat)for(let i=0;i<n;i++){const y=p[i*3+1];if(y>.105){const k=sm(.105,.16,y);p[i*3]*=1-.24*k;p[i*3+2]*=1-.24*k;p[i*3+1]=y+(.105+(y-.105)*.28-y)*k}}
 return{P:new Float32Array(p),N:new Float32Array(b.n),I:b.ix}});

/* ---------- paint ---------- */
const TOP=`#include <lights_fragment_end>
{vec3 rN=geometry.normal,rV=geometry.viewDir,rS=vec3(.5),rG=vec3(.2),rL=vec3(0.);float rD=0.;
#if NUM_HEMI_LIGHTS>0
rS=hemisphereLights[0].skyColor;rG=hemisphereLights[0].groundColor;
#endif
#if NUM_DIR_LIGHTS>0
rL=directionalLights[0].color;rD=dot(rN,directionalLights[0].direction);
#endif
vec3 rUp=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float rF=1.-saturate(dot(rN,rV));vec3 rA=rS+rL*.12;
reflectedLight.indirectDiffuse+=diffuseColor.rgb*(rA*.30+rG*.2);reflectedLight.directDiffuse+=(diffuseColor.rgb*.8+.03)*(rA*.7+rL*.12)*smoothstep(.62,.78,rF)*smoothstep(-.3,.5,dot(rN,rUp))*RIMK;`;
const HEADV=['#include <common>','#include <common>\nattribute float part;varying float vPt;varying vec3 vO;','#include <begin_vertex>','#include <begin_vertex>\nvPt=part;vO=position;'];
const patch=(s,k,l)=>{for(let i=0;i<l.length;i+=2)s[k]=s[k].replace(l[i],l[i+1])};
function faceMat(tex,h){const u={uSk:{value:lin('#ffe0cc')},uHc:{value:lin('#604030')},uEy:{value:lin('#4a86c8')},uB:{value:lin(h.skin)}},m=new T.MeshStandardMaterial({map:tex,roughness:1,metalness:0,skinning:true,morphTargets:true,alphaTest:.42,side:T.DoubleSide,name:'Skin'});m.defines=Object.assign(m.defines||{},{TOONP:1,TOONSHARP:1});m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);patch(s,'vertexShader',HEADV);patch(s,'fragmentShader',['#include <common>','#include <common>\nuniform vec3 uSk,uHc,uEy,uB;varying float vPt;varying vec3 vO;','#include <map_fragment>',`#include <map_fragment>
{vec3 t=texelColor.rgb;float l=dot(t,vec3(.3,.5,.2));int k=int(vPt+.5);
if(k==0){diffuseColor.rgb=uSk*min(t/uB,vec3(1.12));diffuseColor.a=1.;}
else if(k==5){diffuseColor.rgb=uHc*.55;diffuseColor.a=1.;}
else if(k==2)diffuseColor.rgb=uHc*.55;
else if(k==3)diffuseColor.rgb=mix(vec3(.030,.016,.022),uHc*.3,.35);
else if(k==4){float q=smoothstep(.0,.42,l);diffuseColor.rgb=mix(uEy*.10,mix(uEy*.85,uEy*1.5+.10,smoothstep(.3,1.,q)),q);}}`,
  '#include <lights_fragment_end>',TOP.replace('RIMK','.55')+`
float sk=vPt<.5?1.:0.;reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.34,.13,.10)*rA*sk*(1.-smoothstep(-.1,.2,rD));
if(vPt>3.5&&vPt<4.5||vPt>5.5)reflectedLight.indirectDiffuse+=diffuseColor.rgb*(rA*1.1+.10);}`])};m.customProgramCacheKey=()=>'aface';return m}
function hairMat(){const u={uHc:{value:lin('#604030')},uDim:{value:1}},m=new T.MeshStandardMaterial({roughness:1,metalness:0,skinning:true,side:T.DoubleSide,name:'Hair'});m.defines=Object.assign(m.defines||{},{TOONP:1});m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);patch(s,'vertexShader',['#include <common>','#include <common>\nvarying vec3 vO;','#include <begin_vertex>','#include <begin_vertex>\nvO=position;']);patch(s,'fragmentShader',['#include <common>','#include <common>\nuniform vec3 uHc;varying vec3 vO;uniform vec4 uHd;','#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;','#include <map_fragment>',`vec3 hO=(vO-uHd.xyz)/uHd.w;float hA=atan(hO.x,hO.z-.0),hS=sin(hA*34.+sin(hO.y*22.)*1.4)*.5+sin(hA*71.)*.3;
diffuseColor.rgb*=uHc*(1.+hS*.09)*mix(1.12,.92,smoothstep(-.04,.20,hO.y));diffuseColor.rgb+=(uHc*.35+.02)*uHc*smoothstep(.02,-.22,hO.y);`,
  '#include <lights_fragment_end>',TOP.replace('RIMK','1.')+`
/* the bright ring that follows the round of the head */
float hb=dot(rN,normalize(rV+rUp*.62))+hS*.018;float ring=smoothstep(.925,.955,hb)*(1.-smoothstep(.985,.995,hb))*smoothstep(.02,.08,hO.y);reflectedLight.directDiffuse+=(diffuseColor.rgb*1.2+.07)*(rA*.55+rL*.22)*ring;
reflectedLight.indirectDiffuse+=diffuseColor.rgb*rA*.12;}`]);s.uniforms.uHd=m.userData.hd};m.customProgramCacheKey=()=>'ahair';return m}
/* the thin dark line around everything: the same shape once more, a little bigger, seen from inside */
const LINE={value:1};
function lineMat(col,morph,push=.004){const m=new T.MeshBasicMaterial({color:lin(col),side:T.BackSide,skinning:true,morphTargets:!!morph,name:'Line'});m.onBeforeCompile=s=>{s.uniforms.uLn=LINE;patch(s,'vertexShader',['#include <common>','#include <common>\nuniform float uLn;','#ifdef USE_ENVMAP','#if 1','#include <project_vertex>',`#include <project_vertex>
{vec3 ln=-normalize(transformedNormal);float z=-mvPosition.z;mvPosition.xyz+=ln*uLn*min(.00095*max(z,1.6),.014);mvPosition.z-=PUSH;gl_Position=projectionMatrix*mvPosition;}`.replace('PUSH',push.toFixed(4))]);if(!s.vertexShader.includes('#include <beginnormal_vertex>'))console.warn('line')};m.customProgramCacheKey=()=>'aline'+push;return m}

/* ---------- putting a head on ---------- */
const find=(root,n)=>{let b=null;root.traverse(o=>{if(!b&&o.isBone&&o.name===n)b=o});return b};
/* where the anime head sits, in the space of the model at rest */
function seat(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),at=b=>V3().setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv),l=find(root,'eye_l'),r=find(root,'eye_r'),H=find(root,'Head'),N=find(root,'neck_01');if(!H||!N)return null;const e=l&&r?at(l).lerp(at(r),.5):at(H).add(V3(0,.07,.08));return{inv,H,N,e,o:V3(0,e.y-.052*K,e.z-.060*K)}}
const part=(root,S,geo,mat,name)=>{const m=new T.SkinnedMesh(geo,mat);m.name=name;m.castShadow=m.receiveShadow=true;root.add(m);m.updateMatrixWorld(true);const Q=[S.H,S.N],bi=Q.map(b=>new T.Matrix4().multiplyMatrices(S.inv,b.matrixWorld).invert());m.bind(new T.Skeleton(Q,bi),new T.Matrix4());return m};
function skinned(n,I,PO,S,neck){const g=new T.BufferGeometry(),q=new Float32Array(n*3),si=new Uint8Array(n*4),sw=new Uint8Array(n*4);for(let i=0;i<n;i++){q[i*3]=PO[i*3]*K+S.o.x;q[i*3+1]=PO[i*3+1]*K+S.o.y;q[i*3+2]=PO[i*3+2]*K+S.o.z;const w=neck?sm(-.068,-.02,PO[i*3+1]+(PO[i*3+2]>.02?.03:0)):1;si[i*4+1]=1;sw[i*4]=Math.round(w*255);sw[i*4+1]=255-sw[i*4]}
 g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));return g}
const roomy=(g,S)=>{g.boundingSphere=new T.Sphere(S.o.clone().add(V3(0,-.2,0)),2);g.boundingBox=new T.Box3(S.o.clone().add(V3(-.2,-.4,-.3)),S.o.clone().add(V3(.2,.3,.2)));return g};
async function faceGeo(s,S){const h=await file(s,1),g=skinned(h.n,h.I,h.P,S,1),nn=new Float32Array(h.n*3),c=V3(),d=V3();
 /* the light falls on a face as if it were an egg, so no nose or lid throws an ugly shadow */
 for(let i=0;i<h.n;i++){c.set(h.N[i*3],h.N[i*3+1],h.N[i*3+2]);const y=h.P[i*3+1],k=h.K[i]===0?sm(-.075,-.045,y)*.85:h.K[i]===5?0:1;d.set(h.P[i*3]/.0121,(y-.05)/.026,(h.P[i*3+2]+.02)/.0165).normalize();c.lerp(d,k).normalize();c.toArray(nn,i*3)}
 g.setAttribute('normal',new T.BufferAttribute(nn,3));g.setAttribute('uv',new T.BufferAttribute(h.UV,2,true));const pt=new Float32Array(h.n);for(let i=0;i<h.n;i++)pt[i]=h.K[i];g.setAttribute('part',new T.BufferAttribute(pt,1));
 g.morphAttributes.position=h.M.map((m,j)=>{const a=new T.BufferAttribute(m.map(v=>v*K),3);a.name=h.m[j];return a});g.morphTargetsRelative=true;return[roomy(g,S),h]}
async function hairGeo(st,hat,beard,S){const h=await hair(st,hat,beard),g=skinned(h.P.length/3,h.I,h.P,S),n=new Float32Array(h.N),c=V3(),d=V3();
 /* locks are shaded as one round heap with some life in it */
 /* long hair falls over the collar, not through it */
 const gp=g.attributes.position;for(let i=0;i<n.length/3;i++){const y=h.P[i*3+1],z=h.P[i*3+2];if(y<-.03&&z<.0)gp.setZ(i,gp.getZ(i)-.05*sm(-.03,-.12,y)*sm(0,-.05,z))}
 for(let i=0;i<n.length/3;i++){c.fromArray(n,i*3);d.set(h.P[i*3],Math.max(-.012,(h.P[i*3+1]-.08)*.8),h.P[i*3+2]+.01).normalize();c.lerp(d,.55).normalize().toArray(n,i*3)}g.setAttribute('normal',new T.BufferAttribute(n,3));return roomy(g,S)}
const weight=(m,re)=>{const w=[];m.skeleton.bones.forEach((b,i)=>{let q=b;while(q&&q.isBone){if(re.test(q.name))break;q=q.parent}w[i]=q&&q.isBone?1:0});const I=m.geometry.attributes.skinIndex,W=m.geometry.attributes.skinWeight;return i=>{const s=W.normalized&&W.array.BYTES_PER_ELEMENT===1?255:W.normalized?65535:1;return(w[I.getX(i)]*W.getX(i)+w[I.getY(i)]*W.getY(i)+w[I.getZ(i)]*W.getZ(i)+w[I.getW(i)]*W.getW(i))/((W.getX(i)+W.getY(i)+W.getZ(i)+W.getW(i))||s)}};
/* hats, crowns and hoods grow with the head */
function grow(m,S){const f=weight(m,/^Head$/),p=m.geometry.attributes.position,hi=m.skeleton.bones.findIndex(b=>b.name==='Head');if(hi<0)return;let any=0;const c=S.o.clone().add(V3(0,.095*K,0)),bone=S.H.matrixWorld.clone().invert().multiply(S.inv.clone().invert()),M=m.skeleton.boneInverses[hi].clone().multiply(m.bindMatrix).invert().multiply(bone);c.applyMatrix4(M);const up=V3(0,.034,0).applyMatrix4(M).sub(V3().applyMatrix4(M)),q=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const w=f(i),k=1+(HATK-1)*w;if(w>.01)any=1;q[i*3]=c.x+(p.getX(i)-c.x)*k+up.x*w;q[i*3+1]=c.y+(p.getY(i)-c.y)*k+up.y*w;q[i*3+2]=c.z+(p.getZ(i)-c.z)*k+up.z*w}if(any){const bs=m.geometry.boundingSphere;m.geometry.setAttribute('position',new T.BufferAttribute(q,3));m.geometry.boundingSphere=bs}}
/* takes the faces away that belong to the old head */
function cut(m,re,lim){const f=weight(m,re),I=m.geometry.index.array,o=[];for(let i=0;i<I.length;i+=3)if((f(I[i])+f(I[i+1])+f(I[i+2]))/3<lim)o.push(I[i],I[i+1],I[i+2]);m.geometry.setIndex(new T.BufferAttribute(new I.constructor(o),1));return o.length}
/* marks what is bare skin on the body: the hands */
function hands(m){const f=weight(m,/^hand_/),n=m.geometry.attributes.position.count,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=f(i)>.55?1:0;m.geometry.setAttribute('aSk',new T.BufferAttribute(a,1))}
async function dress(root,name,s){const c=CAST[name],S=seat(root);root.userData.seat=S;if(!S)return;const L=[];root.traverse(o=>{if(o.isSkinnedMesh)L.push(o)});
 for(const m of L){const k=m.material.name;if(k==='Gear'||k==='Glow')grow(m,S)}
 if(!c)return;
 for(const m of L){const k=m.material.name;if(k==='Hair')m.parent.remove(m);else if(k==='Fur'){if(!cut(m,/^Head$/,.6))m.parent.remove(m)}else if(k==='Cloth')hands(m);else if(k==='Skin'){m.name='real_Neck';m.morphTargetInfluences=undefined;m.morphTargetDictionary=undefined;m.geometry.morphAttributes={};m.material.morphTargets=false;m.material.name='Body';if(!cut(m,/^(Head|neck_01)$/,.5))m.parent.remove(m)}}
 const [[g,h],tex,hg]=await Promise.all([faceGeo(s,S),pic(s),hairGeo(c.hs,c.hat,c.b,S)]);
 const f=part(root,S,g,faceMat(tex,h),'real_Skin_Head');f.updateMorphTargets();const hm=hairMat();hm.userData.hd={value:new T.Vector4(S.o.x,S.o.y,S.o.z,K)};part(root,S,hg,hm,'H_real_Hair')}
/* own colours for one person */
function own(root,name,l){let f=null,h=null;root.traverse(o=>{if(o.name==='real_Skin_Head')f=o;else if(o.name==='H_real_Hair')h=o});if(!f||!h)return null;const S=root.userData.seat,c=CAST[name],s=window.nkReal.FILES[name].s,fm=faceMat(f.material.map,{skin:'#fff'});fm.userData.u.uB.value.copy(f.material.userData.u.uB.value);const hd=h.material.userData.hd;f.material=fm;h.material=hairMat();h.material.userData.hd=hd;let now='',B=[];const S0=seatOf(root,f);
 return{f,h,L:null,nr:true,
  /* a dark line for every piece this person wears now */
  lines(root){const L=[];root.traverse(o=>{if(o.isSkinnedMesh&&/^(Gear|Cloth|Body|Skin|Hair|Satin)$/.test(o.material.name)&&!o.userData.ln)L.push(o)});for(const o of L){const face=o===f,m=new T.SkinnedMesh(o.geometry,line(o===h?'h':face?'f':'b',h));m.name=/_sword$/.test(o.name)?'Line_sword':'Line';m.userData.ln=1;m.userData.cs=false;m.castShadow=false;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);o.parent.add(m);m.bind(o.skeleton,o.bindMatrix);if(face){m.morphTargetInfluences=f.morphTargetInfluences;m.morphTargetDictionary=f.morphTargetDictionary}m.visible=this.nr&&o.visible;m.onBeforeRender=()=>{};o.userData.ln=m;m.userData.of=o}
   const all=[];root.traverse(o=>{if(o.userData.of){if(!o.userData.of.parent)all.push(o)}});all.forEach(o=>o.parent.remove(o));this.L=root},
  near(on){this.nr=on;this.L?.traverse(o=>{if(o.userData.of)o.visible=on&&o.userData.of.visible})},
  async look(l,picked,hat,body){const st=picked?PICK[picked]||c.hs:c.hs,ht=hat||c.hat&&!body?1:0,key=st+ht;const hc=picked&&l.hc||c.hc;fm.userData.u.uHc.value.copy(lin(hc));h.material.userData.u.uHc.value.copy(lin(hc));fm.userData.u.uEy.value.copy(lin(c.e));
   const sk=l.sk?['','#ffe9dc','#eab893','#b9805a','#84563c'][l.sk|0]||c.sk:c.sk;fm.userData.u.uSk.value.copy(lin(sk));for(const m of B)m.uSk.value.copy(lin(sk));
   if(key===now)return;now=key;const g=await hairGeo(st,ht,c.b,S0);if(now===key){h.geometry=g;if(h.userData.ln)h.userData.ln.geometry=g}},body(m){const u={uSk:{value:lin(c.sk)}};B.push(u);return u}}}
const line=(k,h)=>k==='h'?Object.assign(lineMat('#000',0,.03),{color:h.material.userData.u.uHc.value.clone().multiplyScalar(.2)}):once('ln_'+k,()=>lineMat(k==='f'?'#7a3a2e':'#35232a',k==='f'));
/* the skeletons: a dark line round the bones and a small flame in each eye */
const FLAME={skeleton_minion:'#ffb648',skeleton_warrior:'#ff6a4a',skeleton_mage:'#c79bff',skeleton_rogue:'#7dffb0'};let EB=null;
function skull(root,name){const L=[];root.updateMatrixWorld(true);root.traverse(o=>{if(o.isSkinnedMesh&&/^(Gear|Bones)$/.test(o.material.name))L.push(o)});for(const o of L){const m=new T.SkinnedMesh(o.geometry,line('b'));m.name='ink';m.frustumCulled=o.frustumCulled;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);o.parent.add(m);m.bind(o.skeleton,o.bindMatrix)}
 const H=find(root,'Head'),l=find(root,'eye_l'),r=find(root,'eye_r');if(!H||!l||!r)return;EB=EB||new T.SphereGeometry(1,12,8);const c=FLAME[name]||'#ffb648',a=once('fl_'+c,()=>{const m=new T.MeshBasicMaterial({color:lin(c).multiplyScalar(1.7)});m.name='Glow';return m}),k=H.matrixWorld.clone().invert();
 for(const e of[l,r]){const m=new T.Mesh(EB,a);m.name='flame';m.position.setFromMatrixPosition(e.matrixWorld).add(V3(0,0,-.004)).applyMatrix4(k);m.scale.setScalar(.0135/(H.matrixWorld.getMaxScaleOnAxis()||1));H.add(m)}}
const seatOf=(root,f)=>({o:f.geometry.boundingBox.min.clone().add(V3(.2,.4,.3))});
window.nkAnime={init(t,g){T=t;get=g;return this},CAST,dress,own,lineMat,LINE,skull,seat,grow};
})();
