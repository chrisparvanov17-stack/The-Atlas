/* The old forest: huge trunks with furrowed bark and moss, real spruce boughs, ferns, fallen trees and roots, and one tree
   that is older than all the others at the end of the road. The pictures are made by tools/tree (leaves.py, tiles.py) and
   loaded only when the forest needs them; without them the forest keeps its simple trees. Show only. window.nkWood */
(()=>{'use strict';
let T=null,NL=null,V='',S={},kd='fir';const P={};const X={},C={},PI=Math.PI,/* what grows in each land. tree: fir, broad or none; g, path: the ground; w: what nikol-wild.js takes from it; amounts are shares of the forest's own */LANDS={
 nature:{tree:'mix',tint:['#8cc63f','#6cb344','#a6d04e','#57a552'],fern:['#7fbf45','#62ad4a','#a2cc55'],ridge:['#a9d3dc','#6fae9a'],shaft:'#fff3c0',mist:'#d6f0e4',mk:.16,dim:[.9,.8],g:['#7fb53f','#62a03f'],path:'#d9bd8a',rock:'#a99c8a',w:{trees:.62,fires:0,grass:['#8cc545','#6cae40','#b9da62']}},
 bel:{tree:'mix',tint:['#f0a63a','#e27a34','#f3c64e','#d2553a','#ea8f3a'],fern:['#eda948','#d9803a','#f2cc66'],ridge:['#d9bcc8','#b98a86'],shaft:'#ffe0a0',mist:'#fbe4cc',mk:.16,dim:[.9,.8],g:['#c9a548','#b98a40'],path:'#dcb98c',rock:'#b39a88',ferns:.6,young:.45,logs:.5,roots:.6,rocks:.8,w:{trees:.55,gates:0,fires:0,grass:['#d9b04a','#c08f40','#f0d070']}},
 math:{tree:0,ridge:['#7f8fe0','#4a55a8'],mist:'#9aa8f0',mk:.18,dim:[.9,.85],g:['#7f8cc0','#65709f'],path:'#aab2d8',rock:'#8a90b8',rocks:2.2,w:{trees:1e-4,bare:1,gates:0,fires:0,grass:['#93a8e0','#7484c0','#c0d0ff']}},
 hist:{tree:0,ridge:['#e4c8b4','#c49a7c'],mist:'#ffe6c0',mk:.14,dim:[1,.9],g:['#dcb868','#c49c56'],path:'#e6cc9c',rock:'#cfa678',rocks:1.2,w:{trees:1e-4,bare:1,gates:0,fires:0,grass:['#e2c062','#c4a24c','#f4dc8c']}},
 /* home: a few big firs round the houses, a trodden earth path, quiet grass; my: a village that a player builds */
 hub:{tree:'mix',tint:['#8fca45','#72b848','#aad454','#5fab52'],ridge:['#a9cfe6','#74ae94'],mist:'#dcf0f4',mk:.12,dim:[.95,.85],g:['#86bd48','#6aa845'],path:'#dcc292',rock:'#a99c8a',ferns:.16,young:.3,logs:0,roots:0,rocks:.35,w:{trees:.5,open:80,gates:0,fires:0,shafts:0,ring:22,grass:['#93cc4c','#74b645','#bfe068']}},
 my:{tree:'mix',tint:['#8fca45','#72b848','#aad454','#5fab52'],ridge:['#a9cfe6','#74ae94'],mist:'#dcf0f4',mk:.12,dim:[.95,.85],g:['#86bd48','#6aa845'],path:'#dcc292',rock:'#a99c8a',ferns:.16,young:.3,logs:0,roots:0,rocks:.35,w:{trees:.5,open:62,gates:0,fires:0,shafts:0,grass:['#93cc4c','#74b645','#bfe068']}},
 /* under the ground and in the pagoda valleys: colours only, the rest is in nikol-deep.js */
 d_geo:{tree:0,ridge:['#8a94a0','#3a424c'],mist:'#6f9ea2',mk:0.3,dim:[.6,.55],g:['#38433f','#232d2b'],path:'#4a5450',ferns:0,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 d_nature:{tree:'fir',ridge:['#8a94a0','#3a424c'],mist:'#a3b58c',mk:0.36,dim:[.6,.55],g:['#30301f','#212417'],path:'#40382a',ferns:.5,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 d_bel:{tree:0,ridge:['#8a94a0','#3a424c'],mist:'#c6dcea',mk:0.4,dim:[.6,.55],g:['#8798a5','#5f7382'],path:'#8896a0',ferns:0,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 d_math:{tree:0,ridge:['#8a94a0','#3a424c'],mist:'#8a7258',mk:0.24,dim:[.6,.55],g:['#5a4a3b','#40342a'],path:'#5e4d3d',ferns:0,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 d_hist:{tree:0,ridge:['#8a94a0','#3a424c'],mist:'#7f8799',mk:0.3,dim:[.6,.55],g:['#53504e','#3a383a'],path:'#6b6763',ferns:0,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 d_eng:{tree:0,ridge:['#8a94a0','#3a424c'],mist:'#8a4a30',mk:0.28,dim:[.6,.55],g:['#3a302d','#241d1c'],path:'#4a3d38',ferns:0,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 pg0:{tree:'broad',ridge:['#8a94a0','#3a424c'],mist:'#e0b8a0',mk:0.45,dim:[.6,.55],g:['#6e5a40','#53422e'],path:'#6e5a48',ferns:0,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 pg1:{tree:'broad',ridge:['#8a94a0','#3a424c'],mist:'#d2e0d4',mk:0.45,dim:[.6,.55],g:['#5c6b46','#435238'],path:'#666454',ferns:0,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 pg2:{tree:'broad',ridge:['#8a94a0','#3a424c'],mist:'#6f84a8',mk:0.45,dim:[.6,.55],g:['#444c50','#30383e'],path:'#565a60',ferns:0,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 pg3:{tree:'broad',ridge:['#8a94a0','#3a424c'],mist:'#f0d09a',mk:0.45,dim:[.6,.55],g:['#94793f','#73592e'],path:'#80694a',ferns:0,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 pg4:{tree:'broad',ridge:['#8a94a0','#3a424c'],mist:'#e4ebf0',mk:0.45,dim:[.6,.55],g:['#ccd4da','#aab6c0'],path:'#a3abb0',ferns:0,young:0,logs:0,roots:0,rocks:0,w:{trees:0,bare:1,gates:0,fires:0}},
 eng:{tree:'broad',tint:['#6db554','#54a052','#8cc45c','#469060'],fern:['#78b858','#5ea254','#98c868'],ridge:['#b0cbd8','#74a49c'],mist:'#dcecee',mk:.18,dim:[.9,.8],g:['#6fae4a','#559646'],path:'#c9b490',rock:'#9ea2a0',ferns:.5,young:.35,logs:.3,roots:.3,rocks:.8,w:{trees:.40,gates:0,fires:0,grass:['#78b84c','#5aa04a','#a2d064']}}},kf=ld=>ld?.my||String(ld?.id).startsWith('my_')?'my':/^p_/.test(ld?.id)?'pg'+(ld.pal??0):ld?.id,once=(k,f)=>C[k]||(C[k]=f());
const tone={toArray(a,o){a[o]=a[o+1]=a[o+2]=1}},lin=c=>new T.Color(c).convertSRGBToLinear(),mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const pic=(n,srgb,rep)=>new Promise((ok,no)=>new T.TextureLoader().load(n,t=>{if(srgb)t.encoding=T.sRGBEncoding;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;ok(t)},undefined,()=>no(new Error(n))));
/* leaves and bark are painted in code by nikol-toon.js, so there is nothing to download */
const TN=window.nkToon,load=async()=>true;

/* ---------- materials ---------- */
/* painted bark with moss on the upper side of roots and logs and low on the trunks; haze: how much of the mist a far tree takes */
function bark(o={}){return once('bark'+JSON.stringify(o),()=>{const m=new T.MeshStandardMaterial({color:lin(o.c||'#ffffff'),map:TN.bark(),roughness:.94,userData:{lin:1}});if(!o.old)NL.patch(m,{snow:.5});const pv=m.onBeforeCompile;
 m.onBeforeCompile=(h,R)=>{if(!o.old)pv.call(m,h,R);h.vertexShader='varying vec3 wP,wN;varying float wH;\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 n=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;\n#endif\nwP=(modelMatrix*q).xyz;wN=normalize(mat3(modelMatrix)*n);wH=position.y;}');
  h.fragmentShader='varying vec3 wP,wN;varying float wH;\n'+h.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {float a=sin(wP.x*1.9+sin(wP.z*2.3)*1.4)*sin(wP.z*1.7+wP.y*1.3+sin(wP.x*1.1)*1.6);float k=smoothstep(.62,.74,max(wN.y*1.05,0.)+(1.-smoothstep(0.,${(o.moss||6).toFixed(1)},wH))*.50+a*.22);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.36,.07)*(1.+a*.12),k*.9);}`);
  if(o.haze!==undefined)h.fragmentShader=h.fragmentShader.replace('#include <fog_fragment>','#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,fogDepth)*'+o.haze.toFixed(2)+');\n#endif')};
 m.customProgramCacheKey=()=>'woodbark'+JSON.stringify(o);return m})}
const leaf=()=>once('leaf',()=>NL.patch(new T.MeshLambertMaterial({map:TN.atlas(),alphaTest:.4,alphaToCoverage:true,side:T.DoubleSide,vertexColors:true,userData:{lin:1}}),{wind:'tree',leaf:1,snow:.62}));
const leafOld=()=>once('leafO',()=>{const m=new T.MeshLambertMaterial({map:TN.atlas(),alphaTest:.4,alphaToCoverage:true,side:T.DoubleSide,vertexColors:true,userData:{lin:1}});m.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace('#include <fog_fragment>','#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,fogDepth)*.72);\n#endif').replace(/\( gl_FrontFacing \) \?/g,'true ?')};m.customProgramCacheKey=()=>'woodleafold';return m});
const depth=()=>once('leafD',()=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:TN.atlas(),alphaTest:.45,side:T.DoubleSide}));

/* ---------- shapes ---------- */
function bag(){const p=[],n=[],u=[],c=[];return{p,v(P,N,U,k){p.push(P[0],P[1],P[2]);n.push(N[0],N[1],N[2]);u.push(U[0],U[1]);c.push(k,k,k)},done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeBoundingSphere();return g}}}
/* one photographed branch, folded along its stem, that leaves the trunk and hangs. i: 0 and 1 bough, 2 bare twig, 3 fern */
function card(g,i,o){const {a,x=0,y,z=0,l,w,dr=.4,up=.2,n=3,k0=.6,k1=1.1,x0=0,fold=.25,roll=0}=o,ca=Math.cos(a),sa=Math.sin(a),row=t=>{const d=x0+l*t*(1-.14*t*dr),h=y+l*(up*t-dr*t*t);return[-1,0,1].map(s=>{const q=s*w,N=[ca*.3-sa*s*.4,.85,sa*.3+ca*s*.4],L=Math.hypot(...N);return[[x+ca*d-sa*q,h-Math.abs(s)*w*fold+q*roll,z+sa*d+ca*q],N.map(v=>v/L),[(i+.01+(s+1)/2*.98)/4,t],mix(k0,k1,t)]})};
 let A=row(0);for(let k=1;k<=n;k++){const B=row(k/n);for(const j of[0,1])for(const q of[A[j],A[j+1],B[j+1],A[j],B[j+1],B[j]])g.v(...q);A=B}}
/* a round limb along points [x,y,z,radius] with bark that keeps its size */
function limb(pts,S=8,out=null){const p=[],u=[],I=[],n=pts.length;let len=0,U=new T.Vector3(1,0,0);const R0=pts[0][3],rep=Math.max(1,Math.round(R0*2*PI/2.8));for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],t=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();if(!i&&Math.abs(t.x)>.8)U.set(0,0,1);U.sub(t.clone().multiplyScalar(U.dot(t))).normalize();const W=new T.Vector3().crossVectors(U,t);if(i)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]);for(let j=0;j<=S;j++){const q=j/S*2*PI,r=pts[i][3]*(1+.07*Math.sin(q*3+i*.7)+.05*Math.sin(q*5+i));p.push(pts[i][0]+(U.x*Math.cos(q)+W.x*Math.sin(q))*r,pts[i][1]+(U.y*Math.cos(q)+W.y*Math.sin(q))*r,pts[i][2]+(U.z*Math.cos(q)+W.z*Math.sin(q))*r);u.push(j/S*rep,len/3.2);if(i&&j){const c=i*(S+1)+j;I.push(c-S-2,c-1,c-S-1,c-1,c,c-S-1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);smooth(g,S,n);return g}
/* the seam of a round shape gets one shared normal */
function smooth(g,S,n){g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<n;j++){const a=j*(S+1),b=a+S,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}g.computeBoundingSphere()}
/* a trunk whose foot spreads into roots. o: H height, R radius, S sides, n rings, k number of roots, sp how far they spread, h how high */
function stem(o){const {H,R,S,n,k,sp,h,seed,top=.1,lean=.25}=o,r=rng(seed),A=[...Array(k)].map((_,i)=>[(i+(r()-.5)*.6)/k*2*PI,.65+r()*.7,.10+r()*.05]),p=[],u=[],I=[],rep=Math.max(1,Math.round(R*2*PI/2.6));for(let i=0;i<=n;i++){const t=i/n,y=H*Math.pow(t,1.9),f=Math.exp(-y/h),ta=mix(1,top,Math.pow(y/H,.85));for(let j=0;j<=S;j++){const a=j/S*2*PI;let w=0;for(const [b,m,q] of A){const d=Math.atan2(Math.sin(a-b-y*.03),Math.cos(a-b-y*.03));w+=m*Math.exp(-d*d/(q*(1+y/h*.8)))}const rr=R*ta*(1+.045*Math.sin(a*5+y*.15)+.03*Math.sin(a*9-y*.3))+R*sp*w*f*(.35+.65*f)+R*.25*f+R*.10*w*Math.exp(-y/(h*4));p.push(Math.cos(a)*rr+Math.sin(y*.07+seed)*lean,y-.9,Math.sin(a)*rr+Math.cos(y*.06+seed)*lean-lean);u.push(j/S*rep,y/3.2);if(i&&j){const c=i*(S+1)+j;I.push(c-S-2,c-1,c-S-1,c-1,c,c-S-1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);smooth(g,S,n+1);return g}
/* a broad-leaved tree: a short bent trunk that divides into arms; the same bones carry the bark and the leaves */
const bones=v=>once('bn'+v,()=>{const r=rng(61+v*17),L=[];const arm=(p,a,e,l,R,lev)=>{const n=lev?5:7,q=[];let [x,y,z]=p;for(let i=0;i<n;i++){const t=i/(n-1);q.push([x,y,z,mix(R,R*.22,t)]);const st=l/(n-1);x+=Math.cos(a)*Math.cos(e)*st;z+=Math.sin(a)*Math.cos(e)*st;y+=Math.sin(e)*st;a+=(r()-.5)*.5;e+=(r()-.5)*.35-.05}L.push({q,lev});if(lev<1)for(let i=2;i<n;i++)arm(q[i],a+(i%2?1:-1)*(.6+r()*.6),e*.7+r()*.35,l*(.38+r()*.2),q[i][3]*.65,1)};
 for(let i=0;i<8;i++){const f=i/7;arm([0,6.2+f*9.5,0],i*2.399+v,.38+f*.6+(r()-.5)*.2,mix(9.5,5,f)*(.85+r()*.35),mix(.42,.2,f),0)}return L});
const fuse=A=>{const p=[],n=[],u=[],I=[];for(const g of A){const o=p.length/3,a=g.attributes;p.push(...a.position.array);n.push(...a.normal.array);u.push(...a.uv.array);for(const i of g.index.array)I.push(i+o)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);g.computeBoundingSphere();return g};
const btrunk=(v,lite)=>once('bt'+v+lite,()=>fuse([stem({H:19,R:.78,S:lite?8:22,n:lite?5:12,k:5,sp:1,h:1.1,seed:v+5,top:.2,lean:.5}),...bones(v).filter(b=>!lite||!b.lev).map(b=>limb(b.q,lite?4:b.lev?5:7))]));
const bcrown=(v,lite)=>TN.crown(bones(v),v,lite);
/* which tree a number means: in a mixed wood the second kind is a fir */
const HT=34,round=v=>kd==='broad'||kd==='mix'&&v!==1,trunk=(v,lite)=>round(v)?btrunk(v,lite):once('tk'+v+lite,()=>stem(lite?{H:HT,R:1.45,S:9,n:6,k:5,sp:.9,h:1.5,seed:v+3}:{H:HT,R:1.45,S:36,n:18,k:5+v,sp:1.15,h:1.5,seed:v+3}));
const crown=(v,lite)=>round(v)?bcrown(v,lite):TN.fir(v,lite,HT);
/* what grows under the trees: round bushes, or small firs */
const young=()=>kd==='fir'?TN.sapling():TN.bush(0);
/* the small trees that the children planted */
const sap=()=>once('sap',()=>limb([[0,-.2,0,.09],[.02,1.6,0,.065],[-.01,3.4,.02,.035],[0,4.9,0,.012]],6));
function small(list){const G=new T.Group(),D=new T.Object3D();for(const [g,m,d] of[[TN.sapling(),leaf(),depth()],[sap(),bark({moss:.6})]]){const o=new T.InstancedMesh(g,m,list.length);list.forEach((t,i)=>{D.position.set(t.x,t.y,t.z);D.rotation.set(0,(t.x*7.3+t.z*3.1)%6.28,0);D.scale.setScalar(t.s*1.75);D.updateMatrix();o.setMatrixAt(i,D.matrix);o.setColorAt(i,tone)});if(d)o.customDepthMaterial=d;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o)}return G}
/* the Christmas tree: a full fir from the ground up; edge(y) is its radius at a height */
const xmas=(H,edge)=>{const g=bag(),r=rng(19),n=210;for(let i=0;i<n;i++){const f=i/(n-1),y=mix(1.5,H-.5,Math.pow(f,.8)),l=(edge(y)+.35)*(.86+r()*.3);card(g,r()*2|0,{a:i*2.399+(r()-.5)*.5,y:y+l*.12,l,w:l*mix(.27,.4,f),dr:.34+r()*.22,up:.12+r()*.12,n:3,k0:.38,k1:1+f*.25,roll:(r()-.5)*.3})}for(const a of[0,PI/2])card(g,1,{a,y:H-.8,l:.9,w:.3,dr:-.6,up:1,n:2,k0:.9,k1:1.3});
 const G=new T.Group(),c=new T.Mesh(g.done(),leaf()),t=new T.Mesh(limb([[0,-.3,0,.5],[0,H*.4,0,.3],[0,H-.6,0,.05]],10),bark());c.customDepthMaterial=depth();for(const o of[c,t]){o.castShadow=o.receiveShadow=true;G.add(o)}return G};
const fern=()=>once('fern',()=>{const r=rng(5),g=bag();for(let i=0;i<11;i++)card(g,3,{a:i/11*PI*2+(r()-.5)*.5,y:.03,l:1.2+r()*.55,w:.30+r()*.08,dr:.95+r()*.45,up:1+r()*.45,n:4,k0:.35,k1:1.15,fold:.3});return g.done()});
const log=()=>once('log',()=>{const r=rng(12),n=9;return limb([...Array(n)].map((_,i)=>[mix(-5,5,i/(n-1)),.42+Math.sin(i*1.1)*.10,Math.sin(i*.6)*.35,i===0||i===n-1?.05:mix(.72,.46,i/(n-1))*(1+(r()-.5)*.08)]),14)});
const root=v=>once('root'+v,()=>{const r=rng(20+v),n=11;return limb([...Array(n)].map((_,i)=>{const t=i/(n-1);return[mix(-2.6,2.6,t),-.10+.13*Math.sin(PI*t)+(r()-.5)*.05,Math.sin(t*5+v*2)*.45+(r()-.5)*.12,.07+.13*Math.sin(PI*Math.min(1,t*1.2+.1))]}),7)});

/* ---------- the oldest tree ---------- */
function old(L,x0,z0,ry){const G=new T.Group(),r=rng(77),parts=[],lv=TN.bag(),H=72,c=Math.cos(ry),s=Math.sin(ry),gy=L.H(x0,z0),ground=(x,z)=>L.H(x0+x*c+z*s,z0-x*s+z*c)-gy;
 const b=stem({H,R:5.2,S:72,n:34,k:9,sp:.95,h:5.5,seed:5,top:.34,lean:1.6});parts.push(b);
 /* roots that run over the ground and dive into it */
 for(let i=0;i<11;i++){const a=PI/2+(i+.5+(r()-.5)*.5)/11*2*PI,l=11+r()*9,n=12,w=(r()-.5)*1.4;parts.push(limb([...Array(n)].map((_,k)=>{const t=k/(n-1),d=5.5+l*t,q=a+w*t*t+Math.sin(t*6+i)*.06,x=Math.cos(q)*d,z=Math.sin(q)*d,R=mix(1.35,.22,Math.pow(t,.7));return[x,ground(x,z)+R*.35*(1-t)+(1-t)*(1-t)*1.6-(t>.9?.35:0),z,R]}),10))}
 /* arms: thick, bent, each with smaller ones and boughs on the outer half */
 const arm=(p,a,e,l,R,lev)=>{const n=lev?7:11,q=[];let [x,y,z]=p;for(let i=0;i<n;i++){const t=i/(n-1);q.push([x,y,z,mix(R,R*.16,Math.pow(t,.8))]);const st=l/(n-1);x+=Math.cos(a)*Math.cos(e)*st;z+=Math.sin(a)*Math.cos(e)*st;y+=Math.sin(e)*st;a+=(r()-.5)*.55;e+=(r()-.5)*.5+(lev?-.03:.02)}parts.push(limb(q,lev?6:10));for(let i=2;i<n;i++){const [X,Y,Z]=q[i];if(lev<1&&i<n-1)arm([X,Y,Z],a+(i%2?1:-1)*(.6+r()*.6),e*.5+(r()-.3)*.5,l*(.32+r()*.22),q[i][3]*.6,1);if(i===n-1||!lev&&i>5&&i%2)TN.great(lv,r,X,Y+1.2,Z,lev?3.4+r()*1.2:4.6+r()*1.6)}};
 for(let i=0;i<13;i++){const y=25+i*3.4;arm([0,y,0],i*2.399+.5,.12+r()*.45+(i>9?.3:0),mix(27,13,i/12)*(.85+r()*.3),mix(1.7,.95,i/12),0)}
 const all=NL.builder?.();const m=bark({old:1,moss:15,haze:.72,c:'#d6ccc0'});for(const g of parts){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;all?.add?all.add(g,m,0,0,0):G.add(o)}if(all)G.add(all.done());
 const f=new T.Mesh(lv.done(),leafOld());f.castShadow=true;f.customDepthMaterial=depth();G.add(f);
 /* a dark hollow between two roots, on the side of the road */
 const hg=new T.CircleGeometry(1,28),hp=hg.attributes.position;for(let i=0;i<hp.count;i++){const X1=hp.getX(i),Y=hp.getY(i);hp.setXY(i,X1*1.75*(1-.28*Math.max(0,Y)),Y*(Y>0?3.6:1.4)+1.2)}const ho=new T.Mesh(hg,new T.MeshBasicMaterial({color:new T.Color(.006,.008,.007)}));ho.position.set(0,.2,8.9);G.add(ho);G.userData={r:8,h:H,hum:'tree'};return G}

/* ---------- what lies on the ground ---------- */
/* w: the tools of the wild (many, onRoad, seg, inLake, flat) */
function build(L,G,w,add,solid,free,r,q){const {many,onRoad,seg,inLake,flat}=w,H=L.H,put=(n,d0,d1,pd,f)=>{const o=[];for(let t=0;t<n*6&&o.length<n;t++){const p=onRoad(),a=r()*6.283,d=d0+Math.pow(r(),1.5)*(d1-d0),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(L.pathD(x,z)<pd||flat(x,z,.6)||inLake(x,z,2))continue;const e=f(x,z);if(e)o.push(e)}return o},A=(k,n)=>Math.round(n*(S[k]??1)),leafy=!!S.tree,tint=(S.fern||['#dfe8d6','#c4d6c2','#f1ead0']).map(lin),tc=()=>tint[r()*3|0].clone().multiplyScalar(.7+r()*.5);
 if(leafy)many(G,put(A('ferns',[1500,1000,520,240][q]||240),2.5,34,2.5,(x,z)=>({x,z,y:H(x,z)-.06,s:.55+r()*1.05,ry:r()*6.28,c:tc()})),()=>[[fern(),leaf()]],{cast:false,cell:32,max:[74,62,48,36][q]||36});
 if(leafy)many(G,put(A('young',[330,230,130,60][q]||60),4.2,40,4.2,(x,z)=>free(x,z,3)?{x,z,y:H(x,z)-.1,s:.45+Math.pow(r(),2)*1.35,ry:r()*6.28,c:tc()}:null),()=>[[young(),leaf(),depth()]],{cell:36,max:[110,95,75,55][q]||55,cast:q<2});
 const lg=put(leafy?A('logs',[46,36,24,12][q]||12):0,6,40,6.6,(x,z)=>free(x,z,6)?{x,z,s:.7+r()*.7,ry:r()*6.28}:null);for(const t of lg){const c=Math.cos(t.ry),s=Math.sin(t.ry),a=H(t.x+c*4*t.s,t.z-s*4*t.s),b=H(t.x-c*4*t.s,t.z+s*4*t.s);t.y=(a+b)/2-.12;t.rz=Math.atan2(a-b,8*t.s);let ok=true;for(let k=-1;k<=1;k++)if(L.pathD(t.x+c*4.6*k*t.s,t.z-s*4.6*k*t.s)<3.4)ok=false;t.ok=ok;if(ok)for(let k=-2;k<=2;k++)solid(t.x+c*2.2*k*t.s,t.z-s*2.2*k*t.s,.7*t.s)}
 many(G,lg.filter(t=>t.ok),()=>[[log(),bark({moss:9})]],{cell:48,max:130});
 /* roots cross the path like low steps */
 const ro=[];if(leafy&&S.roots!==0)for(const g of seg)for(let k=0;k<g.l;k+=(3+r()*7)/(S.roots??1)){const t=k/g.l,x=mix(g.a.x,g.b.x,t),z=mix(g.a.z,g.b.z,t);if(flat(x,z,-3))continue;const a=Math.atan2(g.b.x-g.a.x,g.b.z-g.a.z)+(r()-.5)*1.3,o=(r()-.5)*3.4;ro.push({x:x+Math.cos(a)*o,z:z-Math.sin(a)*o,y:H(x+Math.cos(a)*o,z-Math.sin(a)*o)+.05,s:.8+r()*.75,sy:.8+r()*.5,ry:a,v:r()*3|0})}
 many(G,ro,v=>[[root(v),bark({moss:.2,c:'#ffffff'})]],{cast:false,cell:40,max:80});
 /* big stones with moss */
 const RK=window.nkRock;if(RK?.on){const st=put(A('rocks',[90,70,44,22][q]||22),4.6,36,4.8,(x,z)=>{if(!free(x,z,3))return null;const s=.5+Math.pow(r(),2.2)*2.2;if(s>.8)solid(x,z,s*.85);return{x,z,y:H(x,z)+s*.18,s,ry:r()*6.28,rx:(r()-.5)*.3,v:r()*4|0}});many(G,st,v=>[[RK.geo('rock'+v),RK.mat()]],{cell:40,max:48});many(G,st,v=>[[RK.geo('rock'+v,1),RK.mat()]],{cell:40,min:48,max:130,cast:false})}}
/* no tree stands between the start of the road and the old tree, so it can be seen from the first steps */
const open=(L,x,z)=>{const a=L.spawn,b=L.castle;if(!b)return false;const dx=b.x-a.x,dz=b.z-a.z,t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);return t>0&&t<1.05&&Math.hypot(a.x+dx*t-x,a.z+dz*t-z)<mix(4,13,cl(t))};
let under=false;
window.nkWood={on:false,init(t,v,x){T=t;V=v||'';NL=x.NL;return this},async ready(ld,q){const s=LANDS[kf(ld)];this.on=s&&window.nkRock?.on?!!(await Promise.all([load(s.tree,q),window.nkMarks?.load(ld),ld.cave?window.nkRock.cave(q):true])).every((v,i)=>i===1||v):false;under=!!ld.cave&&!ld.pagoda;if(this.on){S=s;kd=s.tree||'fir'}},/* the style of a land, only while its pictures are there */st:ld=>window.nkWood.on&&LANDS[kf(ld)]||null,ground:()=>under?{soil:window.nkRock.tex.cave,soilN:window.nkRock.tex.caveN}:S.tree?{soil:X.soil,soilN:X.soilN}:{},is:ld=>!!LANDS[kf(ld)],trunk,crown,limb,bark,leaf,depth,old,build,open,small,xmas,tex:X};
})();
