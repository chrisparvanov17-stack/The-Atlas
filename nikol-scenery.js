/* Scenery for game 2: weathered surfaces, boulders, pagodas, palms, cacti, crystals, columns and water. window.nkScenery */
(function(){'use strict';let T,NL,GR=null;
const lin=c=>new T.Color(c).convertSRGBToLinear();
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
/* how much moss (or sand) lies on top of things; set for each land */
const E={moss:{value:null},amt:{value:0},gr:{value:null},t:{value:0}};
const LAND={coast:['#5f7a34',.75],forest:['#4c7030',1],autumn:['#9a6a2c',.7],crystal:['#5d5596',.55],desert:['#d8b774',.8],island:['#6b8c3a',.7]};
function setLand(ld){const m=ld.cave?['#55603f',ld.th==='jungle'?.8:.12]:LAND[ld.env]||['#5f7f34',.75];E.moss.value.copy(lin(m[0]));E.amt.value=m[1]}

/* one small tiling picture: r = soft stains, g = fine grit, b = cracks */
function grit(){if(GR)return GR;const N=512,d=new Uint8Array(N*N*4),r=rng(77);
 const lat=n=>{const a=new Float32Array(n*n);for(let i=0;i<a.length;i++)a[i]=r();return(x,y)=>{x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(p,s)=>a[((s%n+n)%n)*n+((p%n+n)%n)];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}};
 const A=[4,8,16,32].map(lat),B=[6,13,27].map(lat);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,o=(y*N+x)*4;let s=0,w=.5;for(const f of A){s+=f(u,v)*w;w*=.5}s/=.9375;
  const wx=u+(A[1](u,v)-.5)*.07,wy=v+(A[1](v,u)-.5)*.07;let c=1;for(let k=0;k<3;k++)c=Math.min(c,Math.abs(B[k](wx,wy)-.5)*(9-k*1.5));
  d[o]=Math.max(0,Math.min(255,(s-.5)*2.1*128+128));d[o+1]=r()*255*.55+s*115;d[o+2]=Math.min(1,c)*255;d[o+3]=255}
 GR=new T.DataTexture(d,N,N,T.RGBAFormat);GR.wrapS=GR.wrapT=T.RepeatWrapping;GR.magFilter=T.LinearFilter;GR.minFilter=T.LinearMipmapLinearFilter;GR.generateMipmaps=true;GR.anisotropy=4;GR.needsUpdate=true;return GR}

/* kinds: stone (cracks, moss), plaster (stains running down), wood (long grain), plain (worn paint) */
const K={stone:{lo:.46,hi:1.34,cr:.26,ms:1,bump:.9,sc:.085},plaster:{lo:.68,hi:1.2,cr:.18,ms:.35,bump:.4,sc:.07},wood:{lo:.5,hi:1.4,cr:.3,ms:.3,bump:.6,sc:.1},plain:{lo:.62,hi:1.28,cr:.2,ms:.45,bump:.5,sc:.09},sand:{lo:.7,hi:1.22,cr:.35,ms:.7,bump:.7,sc:.07}};
function grain(m,kind='plain'){const k=K[kind];m.userData.gr=1;E.gr.value=grit();NL.patch(m);const prev=m.onBeforeCompile;
 m.onBeforeCompile=s=>{prev(s);s.uniforms.uGr=E.gr;s.uniforms.uMs=E.moss;s.uniforms.uMa=E.amt;
  s.vertexShader='varying vec3 vGP;varying vec3 vGN;varying float vUp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {mat3 gm=mat3(modelMatrix);vec3 of=vec3(0.);
#ifdef USE_INSTANCING
 gm=gm*mat3(instanceMatrix);of=instanceMatrix[3].xyz*.37;
#endif
 vec3 gs=vec3(length(gm[0]),length(gm[1]),length(gm[2]));vGP=position*gs+of;vGN=normal/max(gs,vec3(.001));vUp=normalize(gm*(normal/max(gs*gs,vec3(.0001)))).y;}`);
  s.fragmentShader='uniform sampler2D uGr;uniform vec3 uMs;uniform float uMa;varying vec3 vGP;varying vec3 vGN;varying float vUp;float gHt=0.;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 gw=pow(abs(normalize(vGN)),vec3(4.));gw/=gw.x+gw.y+gw.z;vec3 q=vGP*${k.sc.toFixed(3)};${kind==='wood'?'q.y*=.12;':''}
 vec3 a=texture2D(uGr,q.zy).rgb*gw.x+texture2D(uGr,q.xz).rgb*gw.y+texture2D(uGr,q.xy).rgb*gw.z;
 vec3 q2=q*.23+.37;vec3 b=texture2D(uGr,q2.zy).rgb*gw.x+texture2D(uGr,q2.xz).rgb*gw.y+texture2D(uGr,q2.xy).rgb*gw.z;
 float n=a.r*.45+a.g*.25+b.r*.3;${kind==='plaster'?'float dr=texture2D(uGr,vec2((q.x+q.z)*1.7,q.y*.14)).r;n=mix(n,dr,.4);':''}
 float ck=mix(1.,smoothstep(0.,.5,a.b),${k.cr.toFixed(2)});gHt=(a.r*.5+b.r*.3+a.b*.4)*${k.bump.toFixed(2)};
 diffuseColor.rgb*=mix(${k.lo.toFixed(2)},${k.hi.toFixed(2)},smoothstep(.22,.78,n))*ck;
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.1,.98,.8),b.r*.5);
 float ms=smoothstep(.36,.6,vUp*.66+(b.r-.5)*.8+(a.r-.5)*.5)*uMa*${k.ms.toFixed(2)};diffuseColor.rgb=mix(diffuseColor.rgb,uMs*mix(.6,1.5,a.g),ms);gHt+=ms*.25;}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 dx=dFdx(vVP),dy=dFdy(vVP);float hx=clamp(dFdx(gHt),-.3,.3)*.16,hy=clamp(dFdy(gHt),-.3,.3)*.16;vec3 gR1=cross(dy,normal),gR2=cross(normal,dx);float dt=dot(dx,gR1);normal=normalize(abs(dt)*normal-sign(dt)*(hx*gR1+hy*gR2));}`)};
 m.extensions={derivatives:true};m.customProgramCacheKey=()=>'nkgr'+kind;m.needsUpdate=true;return m}
/* choose a surface from the color a plain material already has */
function auto(m){if(m.userData.gr||m.userData.nogr||m.map||m.vertexColors||m.transparent||m.emissiveMap||!m.isMeshStandardMaterial||Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')||Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey'))return;
 const h={};m.color.clone().convertLinearToSRGB().getHSL(h);const kind=h.s<.17&&h.l<.86?'stone':h.s<.3&&h.l>=.8?'plaster':h.h>.03&&h.h<.12&&h.l<.5?'wood':h.h>.08&&h.h<.17&&h.l>.55?'sand':'plain';grain(m,kind)}
function weather(root){const S=new Set();root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>S.add(m))});S.forEach(auto)}
const GM={};const gmat=(c,kind,o={})=>{const k=c+kind+JSON.stringify(o);return GM[k]||(GM[k]=grain(new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.95,userData:{lin:1}},o)),kind))};

/* ---------- geometry helpers ---------- */
function join(list){const n=list.reduce((a,g)=>a+g.attributes.position.count,0),out=new T.BufferGeometry();for(const [k,s] of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*s);let o=0;for(const g of list){if(g.attributes[k])a.set(g.attributes[k].array,o);o+=g.attributes.position.count*s}out.setAttribute(k,new T.BufferAttribute(a,s))}out.computeBoundingSphere();return out}
const flat=g=>g.index?g.toNonIndexed():g;
const hash=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
function n3(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=x-i,g=y-j,h=z-k,u=f*f*(3-2*f),v=g*g*(3-2*g),w=h*h*(3-2*h),l=(a,b,t)=>a+(b-a)*t;return l(l(l(hash(i,j,k),hash(i+1,j,k),u),l(hash(i,j+1,k),hash(i+1,j+1,k),u),v),l(l(hash(i,j,k+1),hash(i+1,j,k+1),u),l(hash(i,j+1,k+1),hash(i+1,j+1,k+1),u),v),w)}
/* a rock: a ball cut by random planes, roughened, with soft but visible edges */
function rockGeo(seed,det=5,sq=.8){const r=rng(seed*977+13),g=new T.IcosahedronGeometry(1,det),p=g.attributes.position,P=[];for(let i=0;i<11;i++){const u=r()*2-1,a=r()*6.283,s=Math.sqrt(1-u*u);P.push([s*Math.cos(a),u,s*Math.sin(a),.62+r()*.26])}P.push([0,1,0,.68]);
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),R=1;for(const [a,b,c,d] of P){const t=a*x+b*y+c*z;if(t>.01)R=Math.min(R,d/t)}R*=.94+.14*n3(x*2.6+seed,y*2.6,z*2.6)+.05*n3(x*7+seed,y*7,z*7);p.setXYZ(i,x*R,Math.max(-.42,y*R*sq),z*R)}
 const key=i=>p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3),N={},A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),F=[];
 for(let i=0;i<p.count;i+=3){A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1);C.fromBufferAttribute(p,i+2);const f=B.clone().sub(A).cross(C.clone().sub(A));F.push(f.clone().normalize());for(let k=0;k<3;k++){const q=key(i+k);(N[q]=N[q]||new T.Vector3()).add(f)}}
 const nn=g.attributes.normal;for(let i=0;i<p.count;i++){const s=N[key(i)].clone().normalize().multiplyScalar(.75).add(F[i/3|0].clone().multiplyScalar(.25)).normalize();nn.setXYZ(i,s.x,s.y,s.z)}
 return g}
const RK={};
function rockVar(v){if(RK[v])return RK[v];const r=rng(v*31+5),L=[];const put=(g,x,y,z,s,ry)=>{g.rotateY(ry);g.scale(s,s,s);g.translate(x,y,z);L.push(g)};put(rockGeo(v+1,6,.72+r()*.25),0,.3,0,.86,r()*6);
 for(let i=0;i<3;i++){const a=r()*6.28;const s=.14+r()*.2;put(rockGeo(v*7+i+20,2,.8),Math.cos(a)*(.8+r()*.2),s*.3,Math.sin(a)*(.8+r()*.2),s,r()*6)}
 const g=join(L);g.computeBoundingBox();RK[v]=g;return g}
function boulder(name,r,h){const v='ABCDE'.indexOf(name.slice(-1))+0,RK=window.nkRock;if(RK?.on){const m=new T.Mesh(RK.geo('rock'+(Math.max(0,v)%4)),RK.mat()),o=new T.Group();h=Math.max(h,r*.8);m.scale.set(r*.95,h*.86,r*.95);m.position.y=h*.26;m.castShadow=m.receiveShadow=true;o.add(m);o.userData={r,h};return o}const g=rockVar(v<0?0:v),H=g.boundingBox.max.y,m=new T.Mesh(g,gmat('#8b8c84','stone'));m.scale.set(r,Math.max(h,r*.7)/H,r);m.castShadow=m.receiveShadow=true;m.position.y=-r*.14;const o=new T.Group();o.add(m);o.userData={r,h:Math.max(h,r*.7)};return o}
/* many stones of all sizes in one draw */
function stones(n,place,q=0){const G=new T.Group(),D=new T.Object3D(),c=new T.Color(),RK=window.nkRock,gs=RK?.on?[RK.geo('rock0',1),RK.geo('rock2',1)]:[rockGeo(41,q?1:2,.7),rockGeo(57,q?1:2,.9)],mt=RK?.on?RK.mat():gmat('#8b8c84','stone');for(const [i,g] of gs.entries()){const m=new T.InstancedMesh(g,mt,n);let k=0;for(let t=0;t<n*3&&k<n;t++){const p=place(t,i);if(!p)continue;D.position.set(p.x,p.y+p.s*.12,p.z);D.rotation.set((p.a*3%1-.5)*.4,p.a*6.28,(p.a*7%1-.5)*.4);D.scale.set(p.s*1.15,p.s*(.7+p.a*.4),p.s);D.updateMatrix();m.setMatrixAt(k,D.matrix);c.setScalar(.8+p.a*.4);m.setColorAt(k,c);k++}m.count=k;m.frustumCulled=false;m.castShadow=q<2;m.receiveShadow=true;m.raycast=()=>{};G.add(m)}return G}

/* ---------- pagodas: timber frame, plaster walls, curved tiled roofs ---------- */
function tilesTex(){if(GM.tiles)return GM.tiles;const cv=document.createElement('canvas');cv.width=128;cv.height=128;const x=cv.getContext('2d'),r=rng(8);x.fillStyle='#555';x.fillRect(0,0,128,128);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=150+r()*80|0,g=x.createLinearGradient(i*16,0,i*16+16,0);g.addColorStop(0,`rgb(${v*.5|0},${v*.5|0},${v*.5|0})`);g.addColorStop(.45,`rgb(${v},${v},${v})`);g.addColorStop(1,`rgb(${v*.45|0},${v*.45|0},${v*.45|0})`);x.fillStyle=g;x.fillRect(i*16,j*16,16,14);x.fillStyle='rgba(0,0,0,.55)';x.fillRect(i*16,j*16+13,16,3);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(i*16+3,j*16+10,10,3)}
 const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return GM.tiles=t}
const tileMat=c=>GM['tl'+c]||(GM['tl'+c]=NL.patch(new T.MeshStandardMaterial({map:tilesTex(),bumpMap:tilesTex(),bumpScale:.12,color:lin(c).multiplyScalar(1.7),roughness:.7,side:T.DoubleSide,userData:{lin:1,gr:1}})));
function curvedRoof(n,wi,wo,h,lift){const p=[],u=[],ix=[],U=10,V=7;for(let s=0;s<n;s++){const a0=(s-.5)*Math.PI*2/n,a1=(s+.5)*Math.PI*2/n,b=p.length/3;for(let j=0;j<=V;j++){const v=j/V,R=(wi+(wo-wi)*v)/Math.cos(Math.PI/n)*1,y0=h*Math.pow(1-v,1.7);for(let i=0;i<=U;i++){const k=i/U,e=Math.pow(Math.abs(2*k-1),3)*v*v*lift,x=Math.sin(a0)*(1-k)+Math.sin(a1)*k,z=Math.cos(a0)*(1-k)+Math.cos(a1)*k,ex=1+e*.09;p.push(x*R*ex,y0+e,z*R*ex);u.push((k-.5)*2*R*Math.sin(Math.PI/n)/1.8,-v*(wo-wi)*1.25/1.8)}}
  for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=b+j*(U+1)+i,c=a+U+1;ix.push(a,c,a+1,a+1,c,c+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g.toNonIndexed()}
function winTex(){if(GM.win)return GM.win;const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,64,64);x.fillStyle='#1c0f08';for(let i=0;i<5;i++){x.fillRect(i*15,0,4,64);x.fillRect(0,i*15,64,4)}const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;return GM.win=t}
const PG={};
function pagoda(P,tiers,round,id){const key=id+'|'+tiers+'|'+round;if(PG[key])return PG[key].clone();const n=round?8:4,g=new T.Group(),bk={},add=(mt,geo,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{geo=flat(geo);const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));m.setPosition(x,y,z);geo.applyMatrix4(m);(bk[mt.uuid]=bk[mt.uuid]||{mt,l:[]}).l.push(geo)};
 const wall=gmat(P.body,'plaster'),timber=gmat(P.body==='#2a2238'?'#5a4668':'#5b3420','wood'),stone=gmat('#8f8b80','stone'),gold=gmat(P.trim,'plain',{metalness:.45,roughness:.45}),roof=tileMat(P.roof),win=GM['w'+P.fl]||(GM['w'+P.fl]=NL.patch(new T.MeshStandardMaterial({color:lin('#5a3a22'),map:winTex(),emissive:lin(P.fl),emissiveMap:winTex(),emissiveIntensity:.85,roughness:.8,userData:{lin:1,gr:1}}))),lamp=GM['l'+P.fl]||(GM['l'+P.fl]=NL.patch(new T.MeshStandardMaterial({color:lin(P.fl),emissive:lin(P.fl),emissiveIntensity:1.3,userData:{lin:1,gr:1}})));
 const prism=(r0,r1,h)=>{const c=new T.CylinderGeometry(r1/Math.cos(Math.PI/n),r0/Math.cos(Math.PI/n),h,n);c.rotateY(Math.PI/n);return c};
 add(stone,prism(5.6,5.3,.7),0,.35,0);add(stone,prism(4.9,4.7,.6),0,1,0);for(let k=0;k<4;k++)add(stone,new T.BoxGeometry(2.6,.34,.6),0,.17+k*.32,6.5-k*.46);
 let y=1.3;for(let i=0;i<tiers;i++){const f=1-i*(.52/tiers),w=3.15*f,h=2.9-i*.16,sd=2*w*Math.tan(Math.PI/n);add(wall,prism(w,w*.97,h),0,y+h/2,0);
  for(let s=0;s<n;s++){const a=s*Math.PI*2/n,ca=Math.cos(a),sa=Math.sin(a),ac=a+Math.PI/n,rc=w/Math.cos(Math.PI/n);
   add(timber,new T.CylinderGeometry(.17,.2,h,7),Math.sin(ac)*rc,y+h/2,Math.cos(ac)*rc);
   for(const [yy,t] of[[.16,.3],[h-.16,.32],[h*.36,.16]])add(timber,new T.BoxGeometry(sd,t,.18),sa*w,y+yy,ca*w,0,a);
   if(i===0&&s===0){add(timber,new T.BoxGeometry(1.75,2.25,.26),sa*w,y+1.12,ca*w,0,a);add(win,new T.BoxGeometry(1.35,2,.3),sa*w,y+1,ca*w,0,a)}
   else if(!round||s%2===0)for(const o of round?[0]:[-.28,.28])add(win,new T.BoxGeometry(sd*(round?.5:.24),h*.4,.14),sa*(w+.06)+ca*o*sd,y+h*.6,ca*(w+.06)-sa*o*sd,0,a);
   /* brackets under the eaves */
   for(const o of round?[0]:[-.36,0,.36])add(timber,new T.BoxGeometry(.16,.2,1.5),sa*(w+.6)+ca*o*sd,y+h-.05,ca*(w+.6)-sa*o*sd,-.12,a);
   /* balcony rail on the upper floors */
   if(i){add(timber,new T.BoxGeometry(sd*1.28,.09,.09),sa*w*1.28,y+.62,ca*w*1.28,0,a);for(let k=-2;k<=2;k++)add(timber,new T.BoxGeometry(.08,.6,.08),sa*w*1.28+ca*k*sd*.3,y+.32,ca*w*1.28-sa*k*sd*.3,0,a)}
   if(i===0){const R=rc+1.35;add(timber,new T.CylinderGeometry(.03,.03,.5,4),Math.sin(ac)*R,y+h-.15,Math.cos(ac)*R);add(lamp,new T.SphereGeometry(.34,8,6),Math.sin(ac)*R,y+h-.65,Math.cos(ac)*R)}}
  y+=h;const wo=w+1.75-i*.12,last=i===tiers-1,rh=last?2.3:1.35;add(roof,curvedRoof(n,last?.25:w*.86,wo,rh,.85),0,y-.05,0);add(timber,prism(wo*.93,wo*.93,.1),0,y-.06,0);
  for(let s=0;s<n;s++){const a=(s+.5)*Math.PI*2/n,c1=1/Math.cos(Math.PI/n),pt=v=>{const R=((last?.25:w*.86)+(wo-(last?.25:w*.86))*v)*c1*(1+v*v*.85*.09);return[R,rh*Math.pow(1-v,1.7)+v*v*.85-.05]};for(let k=0;k<4;k++){const A=pt(k/4),B=pt((k+1)/4),l=Math.hypot(B[0]-A[0],B[1]-A[1]);add(gold,new T.BoxGeometry(.2,.2,l+.08),Math.sin(a)*(A[0]+B[0])/2,y+(A[1]+B[1])/2+.06,Math.cos(a)*(A[0]+B[0])/2,-Math.atan2(B[1]-A[1],B[0]-A[0]),a)}}
  y+=last?rh:rh*.62}
 add(gold,new T.CylinderGeometry(.08,.16,2.6,8),0,y+1.1,0);for(let i=0;i<4;i++){const t=new T.TorusGeometry(.42-i*.07,.07,6,14);t.rotateX(Math.PI/2);add(gold,t,0,y+.5+i*.42,0)}add(lamp,new T.SphereGeometry(.24,8,6),0,y+2.5,0);
 for(const k in bk){const m=new T.Mesh(join(bk[k].l),bk[k].mt);m.castShadow=m.receiveShadow=true;g.add(m)}g.userData.h=y+2.6;PG[key]=g;return g.clone()}

/* ---------- plants ---------- */
function plantTex(k){const cv=document.createElement('canvas');cv.width=128;cv.height=256;const x=cv.getContext('2d'),r=rng(k==='frond'?5:9);x.clearRect(0,0,128,256);x.lineCap='round';
 for(let i=0;i<150;i++){const t=i/150,y=250-t*238,l=(18+42*Math.sin(Math.min(1,t*1.15+.12)*Math.PI))*(.85+r()*.25),s=i%2?1:-1,v=130+r()*105|0;x.strokeStyle=`rgb(${v*.82|0},${v},${v*.55|0})`;x.lineWidth=2.4+r()*1.8;x.beginPath();x.moveTo(64,y);x.quadraticCurveTo(64+s*l*.6,y-6,64+s*l,y-20-r()*8);x.stroke()}
 x.strokeStyle='#b8a860';x.lineWidth=4;x.beginPath();x.moveTo(64,254);x.lineTo(64,10);x.stroke();const d=x.getImageData(0,0,128,256),t=new T.DataTexture(new Uint8Array(d.data.length),128,256,T.RGBAFormat);for(let y=0;y<256;y++)for(let i=0;i<128;i++){const a=(y*128+i)*4,b=((255-y)*128+i)*4,o=d.data[a+3];t.image.data[b]=o>40?d.data[a]:110;t.image.data[b+1]=o>40?d.data[a+1]:140;t.image.data[b+2]=o>40?d.data[a+2]:70;t.image.data[b+3]=o}
 t.encoding=T.sRGBEncoding;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
function palmGeo(){const w=[],tk=9,H=7.4,at=t=>[1.5*t*t,H*t];for(let i=0;i<tk;i++){const A=at(i/tk),B=at((i+1)/tk),l=Math.hypot(B[0]-A[0],B[1]-A[1]),c=flat(new T.CylinderGeometry(.235-i*.011,.3-i*.014+(i?0:.1),l+.05,8,1,true)),uv=c.attributes.uv;for(let k=0;k<uv.count;k++)uv.setY(k,uv.getY(k)*.33);c.applyMatrix4(new T.Matrix4().makeRotationZ(-Math.atan2(B[0]-A[0],B[1]-A[1])).setPosition((A[0]+B[0])/2,(A[1]+B[1])/2,0));w.push(c)}
 for(let i=0;i<4;i++){const c=flat(new T.SphereGeometry(.24,8,6));c.translate(1.5+Math.cos(i*1.6)*.34,H-.25,Math.sin(i*1.6)*.34);w.push(c)}
 const p=[],n=[],u=[],c=[],V=(P,N,U,C)=>{p.push(...P);n.push(...N);u.push(...U);c.push(C,C,C)};for(let f=0;f<13;f++){const a=f*2.399,up=.75-f*.085,L=3.5+(f%3)*.35,S=6,W=.85,ca=Math.cos(a),sa=Math.sin(a),q=t=>[L*t*(1-.1*t),up*L*t*.9-(1.35+f*.05)*L*t*t*.62];for(let i=0;i<S;i++){const A=q(i/S),B=q((i+1)/S);for(const s of[-1,1]){const e=(Q,o,t)=>[1.5+ca*Q[0]-sa*o*s,H+Q[1]-Math.abs(o)*.42,sa*Q[0]+ca*o*s],N=[ca*.25-sa*s*.3,.9,sa*.25+ca*s*.3],a0=e(A,0),a1=e(A,W),b0=e(B,0),b1=e(B,W),v0=i/S,v1=(i+1)/S,l=.55+f*0+.4*v0;
  V(a0,N,[.5,v0],l*.8);V(b0,N,[.5,v1],l);V(b1,N,[.5+s*.5,v1],l*1.15);V(a0,N,[.5,v0],l*.8);V(b1,N,[.5+s*.5,v1],l*1.15);V(a1,N,[.5+s*.5,v0],l)}}}
 const l=new T.BufferGeometry();for(const [k,v,s] of[['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])l.setAttribute(k,new T.Float32BufferAttribute(v,s));l.computeBoundingSphere();return {w:join(w),l}}
function cactusGeo(v){const L=[],r=rng(v*91+3),rib=(r0,h)=>{const g=new T.CylinderGeometry(r0*.92,r0,h,20,5),d=new T.SphereGeometry(r0*.92,20,6,0,6.2832,0,1.5708);d.translate(0,h/2,0);return[g,d].map(k=>{k=flat(k);const p=k.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),f=1+.13*Math.cos(a*10);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}k.computeVertexNormals();return k})},put=(l,x,y,z,rz=0,ry=0)=>l.forEach(g=>{g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ry,rz,'YXZ')).setPosition(x,y,z));L.push(g)});
 const h=3+r()*1.6;put(rib(.44,h),0,h/2,0);for(const s of[-1,1]){if(v===2&&s>0)break;const y=h*(.4+r()*.2),u=.9+r()*.9,ry=r()*.8;const cx=Math.cos(ry),cz=-Math.sin(ry);put(rib(.25,.8),s*.62*cx,y,s*.62*cz,s>0?-1.45:1.45,ry);put(rib(.26,u),s*1.05*cx,y+u/2+.05,s*1.05*cz)}return join(L)}
const KG={};
function kinds(){NL.addTex('frond',plantTex('frond'));const p=palmGeo();return{palm:{w:p.w,l:p.l,bk:'bark',lt:'frond'},cactus0:{w:cactusGeo(0),mt:gmat('#4f8a45','plain')},cactus1:{w:cactusGeo(1),mt:gmat('#4f8a45','plain')},cactus2:{w:cactusGeo(2),mt:gmat('#5b8f4a','plain')}}}

/* ---------- crystals: a cluster of cut stones that glow from inside ---------- */
function crystalGeo(){if(KG.cr)return KG.cr;const L=[],r=rng(12);[[0,0,1,.3,0],[.42,.12,.62,.2,.42],[-.38,.2,.7,.22,-.35],[.1,-.42,.5,.18,.5],[-.2,-.34,.4,.15,-.6],[.3,.42,.34,.14,.7]].forEach(([x,z,h,w,t],i)=>{const b=flat(new T.CylinderGeometry(w,w*.8,h*.72,6,1)),c=flat(new T.CylinderGeometry(w*.12,w,h*.3,6,1));b.translate(0,h*.36,0);c.translate(0,h*.72+h*.15,0);[b,c].forEach(g=>{g.computeVertexNormals();g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(z*1.1,r()*6,-x*1.1,'XYZ')).setPosition(x,-.05,z));L.push(g)})});return KG.cr=join(L)}
const crMat=c=>GM['cr'+c]||(GM['cr'+c]=(()=>{const m=NL.patch(new T.MeshStandardMaterial({color:lin(c),roughness:.18,metalness:.05,flatShading:true,userData:{lin:1,gr:1}})),pv=m.onBeforeCompile;m.onBeforeCompile=s=>{pv(s);s.uniforms.uGr=E.gr;s.vertexShader='varying vec3 vCP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCP=position;');s.fragmentShader='uniform sampler2D uGr;varying vec3 vCP;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.);vec3 gg=texture2D(uGr,vCP.xy*.5+vCP.z*.3).rgb;float vein=1.-smoothstep(0.,.25,gg.b);totalEmissiveRadiance=diffuseColor.rgb*(.12+.75*(1.-smoothstep(0.,.8,vCP.y))+fr*.9+vein*.35);diffuseColor.rgb*=.65+.6*gg.r;`)};E.gr.value=grit();m.customProgramCacheKey=()=>'nkcr';return m})());
function crystal(c,h,w){const g=new T.Group(),m=new T.Mesh(crystalGeo(),crMat(c)),b=new T.Mesh(rockGeo(33,2,.5),gmat('#6d6a78','stone'));m.scale.set(w*2.2,h*1.7,w*2.2);b.scale.set(w*1.5,w*.8,w*1.5);m.castShadow=b.castShadow=b.receiveShadow=true;g.add(m,b);return g}

/* ---------- old stone columns, whole or fallen ---------- */
function column(h,broken,seed){const L=[],r=rng(seed+3),shaft=(hh,top)=>{const g=flat(new T.CylinderGeometry(.62,.74,hh,28,7,false)),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),d=Math.hypot(p.getX(i),p.getZ(i));if(d>.3){const f=1-.09*Math.pow(Math.abs(Math.cos(a*7)),3)-(n3(p.getX(i)*3+seed,p.getY(i)*1.2,p.getZ(i)*3)>.72?.1:0);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}if(top&&p.getY(i)>hh/2-.01)p.setY(i,p.getY(i)-n3(p.getX(i)*2+seed,1,p.getZ(i)*2)*1.3)}g.computeVertexNormals();return g},put=(g,x,y,z,rz=0,ry=0)=>{g=flat(g);g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ry,rz,'YXZ')).setPosition(x,y,z));L.push(g)};
 put(new T.BoxGeometry(2.1,.45,2.1),0,.2,0);put(new T.CylinderGeometry(.86,.95,.35,20),0,.58,0);const hh=broken?h*.55:h;put(shaft(hh,broken),0,.75+hh/2,0);
 if(!broken){put(new T.CylinderGeometry(.98,.64,.45,20),0,.95+h,0);put(new T.BoxGeometry(2,.4,2),0,1.35+h,0)}else{const l=h*.4;put(shaft(l,true),1.9,.5,1,1.5,r()*3);for(let i=0;i<3;i++){const s=.25+r()*.3,g=rockGeo(seed+i,2);g.scale(s,s,s);put(g,(r()-.5)*4,.12,(r()-.5)*4)}}
 const m=new T.Mesh(join(L),gmat('#d8cba6','sand'));m.castShadow=m.receiveShadow=true;return m}
/* a stepped pyramid with a dark doorway */
function pyramid(h){const L=[],n=11,w=h*1.32;for(let i=0;i<n;i++){const s=w*(1-i/n),b=flat(new T.BoxGeometry(s,h/n+.02,s));b.translate(0,h/n*(i+.5)-.3,0);L.push(b)}const m=new T.Mesh(join(L),gmat('#d9b978','sand')),d=new T.Mesh(new T.BoxGeometry(h*.17,h*.26,h*.2),gmat('#1a120a','plain')),f=[new T.BoxGeometry(h*.05,h*.3,h*.22),new T.BoxGeometry(h*.05,h*.3,h*.22),new T.BoxGeometry(h*.3,h*.05,h*.24)].map(flat);f[0].translate(-h*.11,0,0);f[1].translate(h*.11,0,0);f[2].translate(0,h*.17,0);const fr=new T.Mesh(join(f),gmat('#b8965a','sand')),g=new T.Group();d.position.set(0,h*.1,w/2-h*.02);fr.position.set(0,h*.12,w/2-h*.02);[m,d,fr].forEach(o=>{o.castShadow=o.receiveShadow=true;g.add(o)});return g}

/* ---------- water with small waves, sky light and foam at the shore ---------- */
function water(r,o={}){const m=new T.MeshStandardMaterial({color:lin(o.c||'#2c6f80'),transparent:true,opacity:.9,roughness:.16,metalness:0,userData:{lin:1,gr:1}}),sky=lin(o.sky||'#bcd6de');E.gr.value=grit();m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uGr:E.gr,uWt:E.t,uSk:{value:sky},uR:{value:o.shore||r-9}});s.vertexShader='varying vec3 vWP;varying vec2 vLP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWP=(modelMatrix*vec4(position,1.)).xyz;vLP=position.xy;');
  s.fragmentShader='uniform sampler2D uGr;uniform float uWt;uniform vec3 uSk;uniform float uR;varying vec3 vWP;varying vec2 vLP;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`vec2 w1=vWP.xz*.018+vec2(uWt*.005,uWt*.003),w2=vWP.xz*.041-vec2(uWt*.006,-uWt*.004);
#define WH(o) (texture2D(uGr,w1+(o)*.018,4.).r+texture2D(uGr,w2+(o)*.041,4.).r*.5)
 float h0=WH(vec2(0.)),hx=WH(vec2(.7,0.))-h0,hz=WH(vec2(0.,.7))-h0;normal=normalize((viewMatrix*vec4(normalize(vec3(-hx*.9,1.,-hz*.9)),0.)).xyz);
 float vl=length(vViewPosition),near=1.-smoothstep(14.,70.,vl),fz=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);float dd=length(vLP)/uR;float ed=dd+(h0-.75)*.06;
 float deep=smoothstep(1.,.45,dd);vec3 wc=diffuseColor.rgb;wc=mix(wc*vec3(1.4,2.1,1.9)+vec3(.02,.09,.08),wc*vec3(.6,.9,1.05),deep);wc=mix(wc,uSk,fz*.65);
 if(near>.01){vec2 cp=vWP.xz*vec2(.8,.6)+vec2(h0*3.2,h0*2.+uWt*.12),ci=floor(cp),cf=fract(cp);float d1=9.,d2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),k=fract(sin(vec2(dot(ci+g,vec2(127.1,311.7)),dot(ci+g,vec2(269.5,183.3))))*43758.5);float e=length(g+.5+.38*sin(uWt*.9+6.28*k)-cf);if(e<d1){d2=d1;d1=e;}else d2=min(d2,e);}wc+=vec3(.55,.75,.70)*(1.-smoothstep(.02,.09,d2-d1))*near*.2*smoothstep(.62,.95,h0);}
 float fo=smoothstep(.955,.965,ed)*(1.-smoothstep(1.03,1.06,ed))+.55*smoothstep(.915,.92,ed+.006*sin(uWt*.8))*(1.-smoothstep(.928,.933,ed+.006*sin(uWt*.8)));wc=mix(wc,vec3(.90,.97,.97),clamp(fo,0.,.88));diffuseColor.rgb=wc;diffuseColor.a=mix(.74,.96,max(deep,fz));`)};m.customProgramCacheKey=()=>'nkwt2'+(o.id||'');
 const w=new T.Mesh(new T.CircleGeometry(r,64),m);w.rotation.x=-Math.PI/2;w.receiveShadow=true;return w}
window.nkScenery={grit,init(t,nl){T=t;NL=nl;E.moss.value=new T.Color();return this},E,setLand,grain,gmat,weather,boulder,stones,rockGeo,pagoda,kinds,crystal,column,pyramid,water,join};
})();
