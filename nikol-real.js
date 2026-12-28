/* Game 2: the realistic heroes. A real person's proportions, a face with small expressions, an outfit made in Blender
   (steel plates, mail, leather, wool, fur) and movements recorded from real people. The cloak hangs from its own bones
   and swings with every step. Only for show: it never changes a fight, a question or a reward.
   Body, face and recorded movements: Microsoft Rocketbox, MIT licence (assets/real/LICENSE.txt). The outfit is our own. */
(()=>{'use strict';
let T=null,get=null,P=null,SRC=null;
/* heel: how high the heels lift the hero, printed by tools/real-hero/satin.py */
/* s: body (all men share one skeleton and one set of movements, all women another), w: how the weapon is held, gown: a long skirt, so smaller steps */
const D=(s,w='sword',gown=0)=>({s,w,gown}),FILES={base_f:D('f'),base_m:D('m'),knight:D('m'),rashkov:D('m'),v10:D('m','staff'),shadowknight:D('m'),barbarian:D('m','axe'),rogue_hooded:D('m'),ninja:D('m'),princess:D('f','wand',1),icequeen:D('f','wand',1),rosequeen:D('f','wand',1),fairy:D('f','wand'),mage:D('f','staff',1),witch:D('f','staff',1),classic:D('f','sword',1),ballstar:D('f','wand',1),newyear:D('f','wand',1),satin:Object.assign(D('f','wand'),{heel:.0499}),
 skeleton_minion:D('m','axe'),skeleton_warrior:D('m'),skeleton_mage:D('m','staff',1),skeleton_rogue:D('m'),
 j_shop:D('f','none',1),j_smith:D('m','axe'),j_mech:D('f','axe'),j_fish:D('m','rod'),j_trav:D('m','staff'),j_gard:D('f','none',1),j_map:D('f','none',1),j_sail:D('m'),j_capt:D('m','spy',1),j_geo:D('f','axe'),j_herb:D('f','none',1),j_gran:D('f','staff',1),j_for:D('m','axe'),j_star:D('f','spy',1),j_tale:D('f','none',1),j_scribe:D('m','pen',1),j_poet:D('m','pen'),j_build:D('f','axe'),j_trad:D('m'),j_count:D('m','none',1),j_arch:D('f','pen'),j_keeper:D('m','none',1),j_tom:D('m'),j_post:D('m'),j_bard:D('m'),j_bake:D('m'),j_carp:D('m','axe'),j_flor:D('f','none',1),j_guard:D('f'),j_walk1:D('f','none',1),j_walk2:D('f','none',1),j_walk3:D('m','staff'),teacherf:D('f','staff',1),teacherm:D('m','staff',1),santa:D('m','staff',1),elder:D('m','staff'),nezab:D('f','none',1)},TALL=1.4,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ez=(k,dt)=>1-Math.exp(-k*dt);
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
/* against a low sun: some of its light comes back from the ground, so nobody turns into a black shape */
#if NUM_DIR_LIGHTS>0
rS+=directionalLights[0].color*.11;rG+=directionalLights[0].color*.09;
#endif
float rF=pow(1.-saturate(dot(rN,rV)),4.);vec3 rUp=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
/* the hero stays readable in the shade: light from where the viewer stands, and a cool edge */
reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-metalnessFactor)*(rS*.5+rG*.4)*(.35+.65*saturate(dot(rN,rV)));reflectedLight.directDiffuse+=rS*(diffuseColor.rgb*.8+.03)*pow(1.-saturate(dot(rN,rV)),3.)*saturate(dot(rN,rUp)*.6+.5)*.95;`;
const LIT={
 gear:`float rU=dot(reflect(-rV,rN),rUp),rA=1.;
#ifdef USE_AOMAP
rA=texture2D(aoMap,vUv).r;
#endif
vec3 rE=mix(rG*.35,rS*1.05,smoothstep(-.15,.7,rU))+rS*.8*exp(-(rU-.1)*(rU-.1)*34.)+(rS*.42+rG*.35)*(.3+.7*saturate(dot(rN,rV)));reflectedLight.indirectSpecular+=rE*mix(diffuseColor.rgb*1.15,vec3(1.),rF*.5)*metalnessFactor*(1.1-roughnessFactor*.8)*rA;reflectedLight.directDiffuse+=(diffuseColor.rgb+.02)*rS*rF*(1.-metalnessFactor)*.7;}`,
 skin:`reflectedLight.directDiffuse+=diffuseColor.rgb*rS*rF*.45;
#if NUM_DIR_LIGHTS>0
float rD=dot(rN,directionalLights[0].direction),rW=(rD-.02)/.24;reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.75,.2,.1)*directionalLights[0].color*.13*exp(-rW*rW);
#endif
}`,
/* satin: long bright streaks where a fold turns towards the light, as in a photo studio; metal and pearls stay as they are */
 satin:`float rU=dot(reflect(-rV,rN),rUp),rA=1.;
#ifdef USE_AOMAP
rA=texture2D(aoMap,vUv).r;
#endif
vec3 rR=reflect(-rV,rN);float rK=(1.-metalnessFactor)*rA,s1=exp(-pow((rR.x+.42)*7.5,2.))*smoothstep(-.35,.35,rU),s2=exp(-pow((rR.x-.55)*9.,2.))*smoothstep(-.3,.4,rU),s3=exp(-pow((rU-.62)*4.,2.));
reflectedLight.directDiffuse+=(diffuseColor.rgb*.35+vec3(.65,.58,.62))*rS*rK*(s1*.62+s2*.42+s3*.20)+diffuseColor.rgb*rS*rK*(.10+rF*.55);
reflectedLight.indirectSpecular+=(rS*(.55+.9*smoothstep(-.1,.7,rU))+rG*.4)*diffuseColor.rgb*metalnessFactor*rA*1.1;}`,
 soft:`reflectedLight.directDiffuse+=(diffuseColor.rgb+.015)*rS*rF*.8;}`};
function light(m,k,fire){m.defines=Object.assign(m.defines||{},{TOONP:1});const sk=m.userData.sk;m.onBeforeCompile=s=>{if(fire)window.nkFiends.burnable(s,fire);
  /* bare hands, arms and necks have the skin colour of the face */
  if(sk){s.uniforms.uSk=sk.uSk;const all=k==='skin';if(!all)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aSk;varying float vSk;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSk=aSk;');
   s.fragmentShader='uniform vec3 uSk;'+(all?'':'varying float vSk;')+'\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
${all?'':'if(vSk>.5)'}diffuseColor.rgb=uSk;`)}s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',HEAD+LIT[k]);
  if(k==='gear'){const t=m.userData.tier||(m.userData.tier=plainTier());s.uniforms.uTierC=t.c;s.uniforms.uTierG=t.g;s.uniforms.uDye=m.userData.dye||(m.userData.dye={value:new T.Vector4(0,0,0,0)});
   s.fragmentShader='uniform vec4 uTierC,uDye;uniform vec3 uTierG;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
float tM=smoothstep(.3,.75,metalnessFactor),tL=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,uDye.rgb*(.10+tL*2.3),uDye.a*(1.-tM));diffuseColor.rgb=mix(diffuseColor.rgb,uTierC.rgb*(.3+tL*1.15),tM*uTierC.a);`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=uTierG*tM*(.25+1.6*pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.));`)}};m.customProgramCacheKey=()=>'real'+k+(fire?'b':'')+(sk?'s':'');return m}
/* better armour and weapons show in the metal: its colour, and a glow for the best ones. [metal, how much of it, glow] */
const plainTier=()=>({c:{value:new T.Vector4(1,1,1,0)},g:{value:new T.Color(0,0,0)}}),
 ARMOUR=[['#ffffff',0,'#000000'],['#6e5238',.55,'#000000'],['#cfd4d6',.5,'#000000'],['#5f7f92',.6,'#06202e'],['#5a2a22',.75,'#3c0e03']],
 BLADE=[['#ffffff',0,'#000000'],['#dfe6ea',.4,'#000000'],['#86a9ba',.7,'#0e3e58'],['#6e4a3c',.7,'#7a2202'],['#c9a765',.75,'#4e3206']];
function setTier(m,q){const t=m.userData.tier||(m.userData.tier=plainTier()),c=new T.Color(q[0]).convertSRGBToLinear();t.c.value.set(c.r,c.g,c.b,q[1]);t.g.value.set(q[2]).convertSRGBToLinear()}
/* the hat of the winter holidays, sewn to fit any head */
function santa(head){const g=new T.Group(),red=light(new T.MeshStandardMaterial({color:new T.Color('#7e1418').convertSRGBToLinear(),roughness:.95,skinning:false}),'soft'),fur=light(new T.MeshStandardMaterial({color:new T.Color('#d8d2c6').convertSRGBToLinear(),roughness:1}),'soft');
 const n=20,rows=11,geo=new T.CylinderGeometry(1,1,1,n,rows-1,true),p=geo.attributes.position;for(let i=0;i<p.count;i++){const r=1-Math.floor(i/(n+1))/(rows-1),a=i%(n+1)/n*Math.PI*2,w=.124*Math.pow(1-r,.8)+.008,k=1+.07*Math.sin(a*3+r*9)*r*(1-r)*4,b=r*r;p.setXYZ(i,Math.sin(a)*w*k+b*.13,r*.24-b*b*.13,Math.cos(a)*w*1.14*k-b*.07)}geo.computeVertexNormals();red.side=T.DoubleSide;
 const band=new T.TorusGeometry(.12,.024,12,40),q=band.attributes.position;for(let i=0;i<q.count;i++){const j=1+.05*Math.sin(i*12.9898)*Math.cos(i*4.1);q.setXYZ(i,q.getX(i)*j,q.getZ(i)*1.25*j,q.getY(i)*1.14*j)}band.computeVertexNormals();
 g.add(new T.Mesh(geo,red),new T.Mesh(band,fur));const pom=new T.Mesh(new T.IcosahedronGeometry(.03,2),fur);pom.position.set(.14,.108,-.075);g.add(pom);g.children.forEach(m=>{m.castShadow=true});
 /* the group stands upright on the crown, however the head bone itself is turned */
 g.userData.sit=(root,B)=>{root.updateMatrixWorld(true);const rq=root.getWorldQuaternion(new T.Quaternion()),hq=B.Head.getWorldQuaternion(new T.Quaternion()),up=new T.Vector3(0,1,0).applyQuaternion(rq),fw=new T.Vector3(0,0,1).applyQuaternion(rq),sc=root.getWorldScale(new T.Vector3()).y,e=B.eye_l&&B.eye_r?B.eye_l.getWorldPosition(new T.Vector3()).lerp(B.eye_r.getWorldPosition(new T.Vector3()),.5):B.Head.getWorldPosition(new T.Vector3());
  e.addScaledVector(up,.058*sc).addScaledVector(fw,-.085*sc);g.position.copy(head.worldToLocal(e));g.quaternion.copy(hq.invert().multiply(rq)).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.12,0,-.06)));const hs=head.getWorldScale(new T.Vector3()).y;g.scale.setScalar(sc/hs)};
 return g}

const glb=async u=>{const b=await get('assets/real/'+u+'.glb');return new Promise((ok,no)=>new T.GLTFLoader().parse(b,'',ok,no))};
/* in a long skirt the legs swing less, or the knees would come through the cloth. [thigh, calf, how low the body goes] */
const STEP={run:[.45,.62,.4],walk:[.15,.35,0],slash:[.55,.6,.62],ready:[.4,.4,.4],hit:[.4,.4,.4],cast:[.4,.4,.4],jump:[.45,.6,.3],use:[.3,.3,.3],cheer:[.3,.3,.3]};
function small(clips){const T0=clips.find(c=>c.name==='idle').tracks,rest=n=>T0.find(t=>t.name===n)?.values,u=new T.Quaternion(),v0=new T.Quaternion();
 return clips.map(c=>{const m=STEP[c.name];if(!m)return c;const q=c.clone();for(const t of q.tracks){const r=rest(t.name);if(!r)continue;const k=/^thigh_[lr]\.q/.test(t.name)?m[0]:/^calf_[lr]\.q/.test(t.name)?m[1]:/^foot_[lr]\.q/.test(t.name)?m[0]*.6:/^pelvis\.p/.test(t.name)?m[2]:0;if(!k)continue;const v=t.values=t.values.slice();
   if(/quat/.test(t.name)){v0.fromArray(r);for(let i=0;i<v.length;i+=4)u.fromArray(v,i).slerp(v0,k).toArray(v,i)}else for(let i=0;i<v.length;i++)v[i]+=(r[i%3]-v[i])*k}return q})}
const MV={},moves=s=>MV[s]||(MV[s]=glb('moves_'+s).then(g=>{for(const c of g.animations)for(const t of c.tracks){const i=t.name.lastIndexOf('.'),a=t.name.slice(0,i);if(NAME[a])t.name=NAME[a]+t.name.slice(i)}return g.animations}).catch(e=>{delete MV[s];throw e}));
/* skipped while out of the picture: the circle is wide enough for any movement */
function wide(o){const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),k=1/o.getWorldScale(new T.Vector3()).x;g.boundingSphere=new T.Sphere(c,z.length()/2+.9*k);o.frustumCulled=true}
function load(n){P=P||{};return P[n]||(P[n]=(async()=>{const one=n.startsWith('w_'),[g,clips]=await Promise.all([glb(n),one?[]:moves(FILES[n].s)]);
 const root=g.scene;/* phones: heroes up to 1024, villagers up to 512 */await window.nkPace?.lighter(root,/^(j_|v\d|teacher|elder|santa)/.test(n)?512:1024);root.traverse(o=>{if(o.isMesh){const m=o.material,k=m.name;/* the story scenes find faces and hair by these names */o.name=(k==='Hair'?'H_':'')+'real_'+k+(k==='Skin'?'_Head':'')+(o.name.startsWith('Sword')?'_sword':'');o.castShadow=k!=='Fur';o.receiveShadow=true;wide(o);
   if(k==='Glow'){o.material=new T.MeshBasicMaterial({vertexColors:true,skinning:true,name:'Glow'});o.castShadow=false;return}
   for(const q of['map','normalMap','roughnessMap'])if(m[q])m[q].anisotropy=4;
   if(k==='Gear'||k==='Satin'){m.aoMap=m.roughnessMap;m.aoMapIntensity=.9;m.normalScale.set(1,-1).multiplyScalar(1);if(!o.geometry.attributes.uv2)o.geometry.setAttribute('uv2',o.geometry.attributes.uv);light(m,k==='Satin'?'satin':'gear')}
   else if(k==='Skin'||k==='Body'){m.roughness=.52;m.metalness=0;light(m,'skin')}
   else if(k==='Bones'){m.aoMap=m.roughnessMap;m.metalness=0;m.metalnessMap=null;o.geometry.setAttribute('uv2',o.geometry.attributes.uv);light(m,'soft')}
   else{m.metalness=0;light(m,'soft')}
   if(k==='Hair'||k==='Fur'){m.transparent=false;m.alphaTest=k==='Fur'?.4:.32;m.depthWrite=true;m.side=T.DoubleSide;m.roughness=k==='Fur'?.95:.62}
  }else if(NAME[o.name])o.name=NAME[o.name]});
 await window.nkAnime?.dress(root,n,one?n.slice(-1):FILES[n].s);
 return{root,clips:!one&&FILES[n].gown?small(clips):clips,all:clips}})().catch(e=>{delete P[n];throw e}))}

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

/* ---------- a short wide skirt: ten bones round the waist. It swings after the hero, opens in a fall, and always makes room for the legs ---------- */
function skirt(root,B){const S=[];for(let i=0;B['sk'+i];i++){const a=i*Math.PI*.2,b=B['sk'+i];S.push({b,q:b.quaternion.clone(),x:Math.sin(a),z:Math.cos(a),a:0,v:0,ax:new T.Vector3(-Math.cos(a),0,Math.sin(a))})}
 const p=new T.Vector3(),was=new T.Vector3(),d=new T.Vector3(),k=new T.Vector3(),q=new T.Quaternion(),qi=new T.Quaternion(),pw=new T.Quaternion(),pi=new T.Quaternion(),rw=new T.Quaternion(),ax=new T.Vector3(),LG=['l','r'].map(s=>[B['thigh_'+s],B['calf_'+s],new T.Vector3()]),REST=Math.atan2(.275,.33),P0=B.pelvis.getWorldQuaternion(new T.Quaternion()).premultiply(root.getWorldQuaternion(new T.Quaternion()).invert()).invert(),lean=new T.Quaternion(),li=new T.Quaternion();let still=true;
 return dt=>{root.updateWorldMatrix(true,true);const s=root.getWorldScale(d).y;root.getWorldQuaternion(q);qi.copy(q).invert();p.setFromMatrixPosition(B.pelvis.matrixWorld);if(still||p.distanceTo(was)>1.2*s){was.copy(p);still=false}
  d.copy(p).sub(was).divideScalar(Math.max(dt,1/120)*s).clampLength(0,4).applyQuaternion(qi);was.copy(p);
  /* everything is measured from the hips, so the skirt also hangs right when the hero lies or sits */B.pelvis.getWorldQuaternion(pw);pi.copy(pw).invert();lean.copy(qi).multiply(pw).multiply(P0);li.copy(lean).invert();const up=clamp((k.set(0,1,0).applyQuaternion(lean).y-.3)/.5,0,1);
  for(const L of LG){k.setFromMatrixPosition(L[0].matrixWorld);L[2].setFromMatrixPosition(L[1].matrixWorld).sub(k).normalize().applyQuaternion(qi).applyQuaternion(li)}
  for(const o of S){/* what the air and the hero's own speed do */let to=clamp(-(o.x*d.x+o.z*d.z)*.09-d.y*.16,-.08,.7);if(calm())to*=.4;to=to*up-.8*(1-up);
   /* what the legs need */const low=-.2*up-.8*(1-up);let need=low;for(const [,,v]of LG){const r=Math.hypot(v.x,v.z),c=r>.05?(v.x*o.x+v.z*o.z)/r:0,l=Math.atan2(r,-v.y);if(c>0)need=Math.max(need,low+(l+.24-.17*clamp((l-.8)/.6,0,1)-REST-low)*c*c)}
   for(let l=Math.min(dt,.05);l>0;l-=1/90){const e=Math.min(l,1/90);o.v+=((to-o.a)*70-o.v*9)*e;o.a+=o.v*e}
   need=Math.min(need,.85);if(o.a<need){o.a=need;o.v=Math.max(0,o.v)}
   rw.setFromAxisAngle(ax.copy(o.ax).applyQuaternion(lean).applyQuaternion(q),o.a).multiply(pw).multiply(o.q);o.b.quaternion.copy(pi).multiply(rw)}}}

/* ---------- the face ---------- */
const MOOD={idle:{angry:.1,shut:.1,smile:.08},soft:{smile:.3,shut:.06},brave:{angry:.55},run:{angry:.35,open:.1},ready:{angry:.75},slash:{angry:1,grit:.7,open:.22},cast:{angry:.8,open:.15},hit:{worry:.4,grit:1,open:.25,shut:.6},die:{shut:1,open:.18},cheer:{smile:.75,open:.25},wave:{smile:.6},talk:{},yes:{smile:.35},tired:{open:.16,worry:.4}};
const HOLD={staff:{def:-1.35,run:-1.1,ready:-.75,slash:-.2,cast:-.9,hit:-1,die:0},wand:{def:.55,run:.4,ready:-.35,slash:0,cast:-.4},axe:{def:.75,run:.6,ready:-.1},rod:{def:-.55},spy:{def:.6},pen:{def:.2},none:{def:0}};
const TILT={'':.8,idle:.8,walk:.8,run:.6,talk:.8,look:.8,yes:.8,use:.8,sit:.8,cheer:.1};
/* the player's own hero wears single pieces: tools/real-hero/ward.py. w = what wearSt in nikol-game.js says, l = the look */
const HS=['short','long','pony','buns','braids','curly','spiky','mohawk'],OWNHAIR=/^(base_[fm]|princess|icequeen|rosequeen|fairy|mage|ballstar|newyear)$/;
function outfit(w,l,body){const o=[];if(body){w=w||{};o.push('top_'+(w.top||'def'),'bot_'+(w.bot||'def'));if(w.shoe)o.push('shoe_'+w.shoe);const h=w.crown?(w.ice?'icecrown':'crown'):w.flowers?'flowers':w.extra;if(h&&!l.xh)o.push('head_'+h);if(w.showCape)o.push('cape_on');if(w.wings)o.push('wings_on');if(w.pearls)o.push('pearls_on')}
 const hr=HS.includes(l.hs)?l.hs:body?(l.b==='m'?'short':'pony'):'';if(hr)o.push('hs_'+(l.xh&&/curly|spiky|mohawk|buns/.test(hr)?'short':hr));return o}
async function rig(name,L,wst){const own1=name==='classic';if(own1)name=(L?.b||'f')==='m'?'base_m':'base_f';const gown=own1&&(name==='base_f'&&!wst?.bot||wst?.bot==='skirt'),A=await load(name),root=T.SkeletonUtils.clone(A.root),B={},r={o:new T.Group(),acts:{},cur:null,name:'',lock:0,people:1,real:1,def:{b:FILES[name].s,job:window.nkPeople?._S().HERO[name]?.job},body:root,bn:B,dress:'',hat:null};
 root.traverse(o=>{if(o.isBone)B[o.name]=o});const face=root.getObjectByName('real_Skin_Head')/* the skeletons have none */,D=face?.morphTargetDictionary||{},I=face?.morphTargetInfluences||[];
 /* own copies of the metal and the skin, so two players with the same hero can wear different things */
 /* the skeletons burn away when they are beaten */
 const fire=name.startsWith('skeleton')&&window.nkFiends?{b:{value:0},c:{value:window.nkFiends.lin('#ffb060')}}:null;
 const own={},AN=!fire&&window.nkAnime?.own(root,name);root.traverse(o=>{if(!o.isMesh||!(fire?/^(Gear|Skin|Bones|Hair|Fur|Eyes)$/:AN?/^(Gear|Body|Cloth)$/:/^(Gear|Skin|Body)$/).test(o.material.name))return;const sw=/_sword$/.test(o.name),k=o.material.name+(sw?'s':'');if(!own[k]){const m=own[k]=o.material.clone();m.userData={};if(AN&&(m.name==='Body'||m.name==='Cloth'&&o.geometry.attributes.aSk))m.userData.sk=AN.body(m);light(m,m.name==='Gear'?'gear':m.name==='Skin'||m.name==='Body'?'skin':'soft',fire)}o.material=own[k]});
 if(fire)window.nkAnime?.skull?.(root,name);const hair0=root.getObjectByName('H_real_Hair'),sx=FILES[name].s;let on={},want='';
 r.sex=sx;r.wear=async l=>{let list=OWNHAIR.test(name)?outfit(wst,l,own1):[];if(l.xh&&!/^(witch|rogue_hooded|ninja|skeleton|santa)/.test(name))list.push('head_santa');if(AN){const hs=list.find(p=>p.startsWith('hs_'))?.slice(3);list=list.filter(p=>!p.startsWith('hs_'));await AN.look(l,hs,list.some(p=>/^head_(santa|witch)/.test(p)),own1)}const key=list.join();if(key===want){tint(l);return}want=key;const got=await Promise.all(list.map(p=>load('w_'+p+'_'+sx).catch(e=>{console.warn('piece',p,e)})));if(want!==key)return;
  for(const p in on)if(!list.includes(p)){for(const m of on[p]){m.parent.remove(m);m.material.dispose()}delete on[p]}
  list.forEach((p,i)=>{if(on[p]||!got[i])return;const ms=on[p]=[];got[i].root.traverse(o=>{if(o.name==='cl00'||o.name==='cl10'||o.name==='cl20')if(!B[o.name]){const c=o.clone();B.spine_03.add(c);c.traverse(q=>{B[q.name]=q})}});
   got[i].root.traverse(o=>{if(!o.isSkinnedMesh)return;const m=o.material.clone();m.userData={};if(m.name!=='Glow')light(m,m.name==='Gear'?'gear':'soft');const q=new T.SkinnedMesh(o.geometry,m);q.name=o.name;q.castShadow=o.castShadow;q.receiveShadow=true;q.frustumCulled=true;q.position.copy(o.position);q.quaternion.copy(o.quaternion);q.scale.copy(o.scale);(body0.parent).add(q);q.bind(new T.Skeleton(o.skeleton.bones.map(b=>B[b.name]||B.Head),o.skeleton.boneInverses),o.bindMatrix);ms.push(q)})});
  if(hair0&&!AN)hair0.visible=!list.some(p=>p.startsWith('hs_'));if(AN&&AN.L)AN.lines(root);tint(l)};
 const body0=root.getObjectByName('real_Skin_Head')||root.children[0];
 const tint=l=>{for(const p in on)for(const m of on[p]){const t=m.material;if(t.name==='Gear'){setTier(t,ARMOUR[l.at|0]||ARMOUR[0]);const c=wst?.tc&&/^(top_|cape_|bot_skirt)/.test(p)?new T.Color(wst.tc).convertSRGBToLinear():null;(t.userData.dye||(t.userData.dye={value:new T.Vector4()})).value.set(c?c.r:0,c?c.g:0,c?c.b:0,c?.85:0)}else if(t.name==='Fur'&&p.startsWith('hs_'))t.color.set(l.hc||'#4a2a1a').convertSRGBToLinear().multiplyScalar(1.7)}};
 r.setLook=l=>{l=l||{};const d=JSON.stringify(l);if(d===r.dress)return;r.dress=d;r.wear(l);if(own.Gear)setTier(own.Gear,ARMOUR[l.at|0]||ARMOUR[0]);if(own.Gears)setTier(own.Gears,BLADE[l.wt|0]||BLADE[0]);
  if(!AN)for(const m of[own.Skin,own.Body])m?.color.set(window.nkPeople?.SKINS?.[l.sk|0]||'#ffffff').convertSRGBToLinear();
  if(l.xh&&!r.hat&&!want.includes('head_santa')){r.hat=santa(B.Head);B.Head.add(r.hat);r.hat.userData.sit(root,B)}else if(!l.xh&&r.hat){B.Head.remove(r.hat);r.hat=null}};
 if(AN)AN.lines(root);
 root.scale.setScalar(TALL);root.position.y=(FILES[name].heel||0)*TALL;r.o.add(root);const mx=r.mx=new T.AnimationMixer(root);for(let c of gown?small(A.all):A.clips){if(B.sk0&&c.name==='die'){c=c.clone();c.duration=.88}/* in the short dress a beaten hero sinks to a crouch and stays there, instead of falling over */r.acts[c.name]=mx.clipAction(c)}r.acts.arms=r.acts.idle;
 r.M={yes:'yes',ready:'ready',idle:'idle',walk:'walk',run:'run',cast:'cast',jump:'jump',hit:'hit',die:'die',cheer:'cheer',use:'use',talk:'talk',slash:'slash',sit:'sit',arms:'idle'};
 if(name.startsWith('skeleton'))Object.assign(r.M,{idle:'ready',spawn:'cheer'},name==='skeleton_mage'?{}:{cast:'slash'});
 await r.wear(L||{});
 window.nkAlive?.person?.(r,root,{B,flow:null},FILES[name].s);
 const sq=B.sword?.quaternion.clone(),AXZ=new T.Vector3(0,0,1),flow=B.sk0?skirt(root,B):cloak(root,B),run=mx.update.bind(mx),s={bl:1+Math.random()*3,t:Math.random()*9,v:{}},eq={l:B.eye_l?.quaternion.clone(),r:B.eye_r?.quaternion.clone()},E=new T.Euler(),Q=new T.Quaternion(),Q2=new T.Quaternion(),Q3=new T.Quaternion(),Q2b=new T.Quaternion(),AXF=new T.Vector3(),wands=[];if(B.sk0)root.traverse(o=>{if(o.isMesh&&/_sword$/.test(o.name))wands.push(o)});
 const set=(n,v)=>{if(D[n]!=null)I[D[n]]=v},put=b=>{for(const n of['angry','smile','open','grit','worry'])set(n,s.v[n]||0);const c=clamp(b+(s.v.shut||0)*(1-b),0,1);set('blinkL',c);set('blinkR',c)};
 r.face={pose(n){s.v=Object.assign({},MOOD[n]||{});put(0)}};
 mx.update=dt=>{const out=run(dt);if(!(dt>0))return out;s.t+=dt;s.bl-=dt;if(s.bl<-.16)s.bl=Math.random()<.18?.12:2+Math.random()*3.8;const b=s.bl<0?Math.sin(clamp(-s.bl/.16,0,1)*Math.PI):0,al=r.alive,k=MOOD[r.name]&&r.name!=='idle'?r.name:r.mood||(al?.eff>.75?'tired':FILES[name].s==='f'?'soft':'idle'),m=MOOD[k]||MOOD.idle,e=ez(k==='idle'||k==='soft'?4:13,dt);
  for(const n of['angry','smile','open','grit','worry','shut']){let v=m[n]||0;if(n==='open'&&k==='talk')v=.05+.4*Math.abs(Math.sin(s.t*8.7)*Math.sin(s.t*3.6));s.v[n]=(s.v[n]||0)+(v-(s.v[n]||0))*e}put(b);
  /* the eyes move before the head does */
  if(al&&eq.l)for(const n of['l','r']){const o=B['eye_'+n];o.quaternion.copy(eq[n]);o.updateWorldMatrix(true,false);root.getWorldQuaternion(Q);o.getWorldQuaternion(Q2);Q3.setFromEuler(E.set(-al.ep*.8,al.ey*.8,0,'YXZ'));Q3.premultiply(Q).multiply(Q.invert());Q2.premultiply(Q3);o.parent.getWorldQuaternion(Q);o.quaternion.copy(Q.invert().multiply(Q2))}
  /* the sword points down while nothing happens and comes up for a fight */
  if(B.sword){const h=HOLD[FILES[name].w],v=h?(h[r.name]??(['idle','walk','talk','look','yes','use','sit',''].includes(r.name)?h.def:0)):TILT[r.name]??0;s.tilt=(s.tilt??v)+(v-(s.tilt??v))*ez(9,dt);B.sword.quaternion.copy(sq).multiply(Q.setFromAxisAngle(AXZ,s.tilt))}
  if(fire){if(r.name==='die'){s.fire=(s.fire||0)+dt;if(s.fire>.45){fire.b.value=Math.min(1.2,(s.fire-.45)/1.05);(r.em=r.em||window.nkFiends.embers(r.o,'#ffb060',1.5,.5))(s.fire-.45);if(!s.sh){s.sh=1;root.traverse(o=>{if(o.material?.name==='Glow'||o.name==='ink')o.visible=false;if(s.fire>.8)o.castShadow=false});if(s.fire<=.8)s.sh=0}}}else s.fire=0}
  if(B.sk0){/* the arms stay beside the wide skirt, not in it; the wand is only there when it is needed */const k=/^(idle|walk|run|look|talk|ready|yes|arms|)$/.test(r.name)?r.name==='run'?.16:r.name==='ready'?.10:.34:0;s.arm=(s.arm||0)+(k-(s.arm||0))*ez(7,dt);root.updateWorldMatrix(true,true);root.getWorldQuaternion(Q3);for(const [n,z]of[['l',1],['r',-1]]){const o=B['upperarm_'+n],w=o.getWorldQuaternion(Q2);o.parent.getWorldQuaternion(Q).invert();o.quaternion.copy(Q).multiply(Q2b.setFromAxisAngle(AXF.set(0,0,1).applyQuaternion(Q3),z*s.arm)).multiply(w)}
   s.wand=/^(ready|slash|cast|hit)$/.test(r.name)?5:Math.max(0,(s.wand||0)-dt);for(const o of wands)o.visible=s.wand>0}
  flow?.(dt);if(r.onStep&&FT)feet();return out};
 /* a foot lands just after it has reached furthest forward, once in every stride: the sound of the step comes from here */
 const FT=B.foot_l&&B.foot_r?[B.foot_l,B.foot_r].map(b=>({b,z:0,top:-9,up:false})):null,feet=()=>{const go=r.name==='walk'||r.name==='run',e=root.matrixWorld.elements,k=1/(e[8]*e[8]+e[9]*e[9]+e[10]*e[10]);for(const f of FT){const q=f.b.matrixWorld.elements,z=((q[12]-e[12])*e[8]+(q[13]-e[13])*e[9]+(q[14]-e[14])*e[10])*k;if(z<f.z-.0005&&f.up&&z<f.top-.02){f.up=false;if(go&&f.top>.08)r.onStep(r.name==='run')}if(!f.up&&z>f.low+.12){f.up=true;f.top=z}f.top=f.up?Math.max(f.top,z):f.top;f.low=f.up?z:Math.min(f.low??z,z);f.z=z}};
 /* what the left hand carries hangs straight, whatever the arm does; a spyglass points where its owner looks */
 if(B.propl||FILES[name].w==='spy'){root.updateMatrixWorld(true);const inv=root.getWorldQuaternion(new T.Quaternion()).invert(),l0=B.propl&&inv.clone().multiply(B.propl.getWorldQuaternion(new T.Quaternion())),ahead=new T.Quaternion(),up=new T.Vector3(0,1,0),fw=new T.Vector3(.05,.10,1).normalize();
  r.level=(work=0)=>{root.updateWorldMatrix(true,true);root.getWorldQuaternion(Q);if(l0){B.propl.parent.getWorldQuaternion(Q2).invert();B.propl.quaternion.copy(Q2.multiply(Q).multiply(l0))}
   if(work&&B.sword&&FILES[name].w==='spy'){B.sword.parent.getWorldQuaternion(Q2);ahead.setFromUnitVectors(up,fw).premultiply(Q);B.sword.quaternion.slerp(Q2.invert().multiply(ahead),work)}};
  const go=mx.update;mx.update=dt=>{const o=go(dt);r.level();return o}}
 r.near=on=>{if(r.nr===on)return;r.nr=on;if(AN)AN.near(on);root.traverse(o=>{if(o.isMesh){if(o.userData.cs===undefined)o.userData.cs=o.castShadow;o.castShadow=on&&o.userData.cs}})};
 r.setLook(L);return r}
window.nkReal={init(t,g){T=t;get=g;return this},FILES,has:n=>!!FILES[n],rig,load};
})();
