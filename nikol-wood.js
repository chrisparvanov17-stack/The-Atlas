/* The old forest: huge trunks with furrowed bark and moss, real spruce boughs, ferns, fallen trees and roots, and one tree
   that is older than all the others at the end of the road. The pictures are made by tools/tree (leaves.py, tiles.py) and
   loaded only when the forest needs them; without them the forest keeps its simple trees. Show only. window.nkWood */
(()=>{'use strict';
let T=null,NL=null,P=null,V='';const X={},C={},PI=Math.PI,LANDS={nature:1},once=(k,f)=>C[k]||(C[k]=f());
const tone={toArray(a,o){a[o]=a[o+1]=a[o+2]=1}},lin=c=>new T.Color(c).convertSRGBToLinear(),mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const pic=(n,srgb,rep)=>new Promise((ok,no)=>new T.TextureLoader().load(n,t=>{if(srgb)t.encoding=T.sRGBEncoding;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;ok(t)},undefined,()=>no(new Error(n))));
async function get(q){const d='assets/tree/',e=(q>1?'-lo':'')+'.webp'+V,t=await Promise.all([pic(d+'leaves'+e,1),pic(d+'bark'+e,1,1),pic(d+'bark-n'+e,0,1),pic(d+'floor'+e,1,1),pic(d+'floor-n'+e,0,1)]);['leaf','bark','barkN','soil','soilN'].forEach((k,i)=>X[k]=t[i]);return true}
const load=q=>P||(P=get(q).catch(e=>{console.warn('nkWood',e.message);P=null;return false}));

/* ---------- materials ---------- */
/* bark with moss on the upper side of roots and logs and low on the trunks; haze: how much of the mist a far tree takes */
function bark(o={}){return once('bark'+JSON.stringify(o),()=>{const m=new T.MeshStandardMaterial({color:lin(o.c||'#e6ddd2'),map:X.bark,normalMap:X.barkN,roughness:.94,userData:{lin:1}});m.normalScale.setScalar(1.15);if(!o.old)NL.patch(m,{snow:.5});const pv=m.onBeforeCompile;
 m.onBeforeCompile=(h,R)=>{if(!o.old)pv.call(m,h,R);h.uniforms.uMs={value:X.barkN};h.vertexShader='varying vec3 wP,wN;varying float wH;\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 n=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;\n#endif\nwP=(modelMatrix*q).xyz;wN=normalize(mat3(modelMatrix)*n);wH=position.y;}');
  h.fragmentShader='varying vec3 wP,wN;varying float wH;uniform sampler2D uMs;\n'+h.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {float a=texture2D(uMs,wP.xz*.11+wP.y*.07).b,b=texture2D(uMs,vec2(wP.x+wP.z,wP.y)*.41).b;float k=smoothstep(.38,.72,max(wN.y*1.1,0.)+(1.-smoothstep(0.,${(o.moss||6).toFixed(1)},wH))*.62+(a-.5)*1.1+(b-.5)*.5);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.060,.092,.020)*(.35+1.5*b),k*.85);}`);
  /* the blue of the picture is its height, so the depth of the normal is worked out */
  h.fragmentShader=h.fragmentShader.replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;','mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));mapN.xy *= normalScale;'));
  if(o.haze!==undefined)h.fragmentShader=h.fragmentShader.replace('#include <fog_fragment>','#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,fogDepth)*'+o.haze.toFixed(2)+');\n#endif')};
 m.customProgramCacheKey=()=>'woodbark'+JSON.stringify(o);return m})}
const leaf=()=>once('leaf',()=>NL.patch(new T.MeshLambertMaterial({map:X.leaf,alphaTest:.4,alphaToCoverage:true,side:T.DoubleSide,vertexColors:true,userData:{lin:1}}),{wind:'tree',leaf:1}));
const leafOld=()=>once('leafO',()=>{const m=new T.MeshLambertMaterial({map:X.leaf,alphaTest:.4,alphaToCoverage:true,side:T.DoubleSide,vertexColors:true,userData:{lin:1}});m.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace('#include <fog_fragment>','#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,fogDepth)*.72);\n#endif')};m.customProgramCacheKey=()=>'woodleafold';return m});
const depth=()=>once('leafD',()=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:X.leaf,alphaTest:.45,side:T.DoubleSide}));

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
const HT=40,trunk=(v,lite)=>once('tk'+v+lite,()=>stem(lite?{H:HT,R:1.45,S:9,n:6,k:5,sp:.9,h:1.5,seed:v+3}:{H:HT,R:1.45,S:36,n:18,k:5+v,sp:1.15,h:1.5,seed:v+3}));
const crown=(v,lite)=>once('cr'+v+lite,()=>{const r=rng(31+v*26),g=bag(),n=lite?44:50,Y0=lite?8:9;for(let i=0;i<n;i++){const f=i/(n-1),y=mix(Y0,HT-1.5,Math.pow(f,.85)),l=mix(8.4,1.8,Math.pow(f,.9))*(.72+r()*.5),a=i*2.399+(r()-.5)*.7;card(g,r()*2|0,{a,y,l,w:l*(lite?.40:.29),dr:.42+r()*.35,up:.10+r()*.16,n:lite?2:4,k0:.5,k1:.95+f*.4,x0:.2,roll:(r()-.5)*.3});if(!lite&&f<.7)card(g,r()*2|0,{a:a+(r()>.5?1:-1)*(.4+r()*.3),y:y-.3-r()*.6,l:l*.72,w:l*.2,dr:.5+r()*.4,up:.05,n:3,k0:.45,k1:.9,x0:.4})}
 /* dry twigs with lichen under the living crown */
 for(let i=0;i<(lite?3:11);i++)card(g,2,{a:r()*7,y:mix(3.6,Y0+3,r()),l:1.8+r()*2.4,w:.5+r()*.6,dr:.15+r()*.2,up:.05+r()*.25,n:2,k0:.7,k1:1,x0:.9,fold:.05,roll:(r()-.5)*1.2});
 card(g,0,{a:0,y:HT-3.4,l:1.5,w:.8,dr:-2,up:1,n:2,k0:.9,k1:1.3});return g.done()});
const young=()=>once('young',()=>{const r=rng(9),g=bag();for(let i=0;i<46;i++){const f=i/45,y=mix(.35,4.75,f),l=mix(2,.42,f)*(.8+r()*.4);card(g,r()*2|0,{a:i*2.399,y,l,w:l*.42,dr:.32+r()*.2,up:.22+r()*.16,n:2,k0:.5,k1:1+f*.35})}for(const a of[0,PI/2])card(g,1,{a,y:4.35,l:.5,w:.24,dr:-.6,up:1,n:2,k0:.9,k1:1.3});return g.done()});
/* the small trees that the children planted */
const sap=()=>once('sap',()=>limb([[0,-.2,0,.09],[.02,1.6,0,.065],[-.01,3.4,.02,.035],[0,4.9,0,.012]],6));
function small(list){const G=new T.Group(),D=new T.Object3D();for(const [g,m,d] of[[young(),leaf(),depth()],[sap(),bark({moss:.6})]]){const o=new T.InstancedMesh(g,m,list.length);list.forEach((t,i)=>{D.position.set(t.x,t.y,t.z);D.rotation.set(0,(t.x*7.3+t.z*3.1)%6.28,0);D.scale.setScalar(t.s*1.75);D.updateMatrix();o.setMatrixAt(i,D.matrix);o.setColorAt(i,tone)});if(d)o.customDepthMaterial=d;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o)}return G}
const fern=()=>once('fern',()=>{const r=rng(5),g=bag();for(let i=0;i<11;i++)card(g,3,{a:i/11*PI*2+(r()-.5)*.5,y:.03,l:1.2+r()*.55,w:.30+r()*.08,dr:.95+r()*.45,up:1+r()*.45,n:4,k0:.35,k1:1.15,fold:.3});return g.done()});
const log=()=>once('log',()=>{const r=rng(12),n=9;return limb([...Array(n)].map((_,i)=>[mix(-5,5,i/(n-1)),.42+Math.sin(i*1.1)*.10,Math.sin(i*.6)*.35,i===0||i===n-1?.05:mix(.72,.46,i/(n-1))*(1+(r()-.5)*.08)]),14)});
const root=v=>once('root'+v,()=>{const r=rng(20+v),n=11;return limb([...Array(n)].map((_,i)=>{const t=i/(n-1);return[mix(-2.6,2.6,t),-.10+.13*Math.sin(PI*t)+(r()-.5)*.05,Math.sin(t*5+v*2)*.45+(r()-.5)*.12,.07+.13*Math.sin(PI*Math.min(1,t*1.2+.1))]}),7)});

/* ---------- the oldest tree ---------- */
function old(L,x0,z0,ry){const G=new T.Group(),r=rng(77),parts=[],lv=bag(),H=72,c=Math.cos(ry),s=Math.sin(ry),gy=L.H(x0,z0),ground=(x,z)=>L.H(x0+x*c+z*s,z0-x*s+z*c)-gy;
 const b=stem({H,R:5.2,S:72,n:34,k:9,sp:.95,h:5.5,seed:5,top:.34,lean:1.6});parts.push(b);
 /* roots that run over the ground and dive into it */
 for(let i=0;i<11;i++){const a=PI/2+(i+.5+(r()-.5)*.5)/11*2*PI,l=11+r()*9,n=12,w=(r()-.5)*1.4;parts.push(limb([...Array(n)].map((_,k)=>{const t=k/(n-1),d=5.5+l*t,q=a+w*t*t+Math.sin(t*6+i)*.06,x=Math.cos(q)*d,z=Math.sin(q)*d,R=mix(1.35,.22,Math.pow(t,.7));return[x,ground(x,z)+R*.35*(1-t)+(1-t)*(1-t)*1.6-(t>.9?.35:0),z,R]}),10))}
 /* arms: thick, bent, each with smaller ones and boughs on the outer half */
 const arm=(p,a,e,l,R,lev)=>{const n=lev?7:11,q=[];let [x,y,z]=p;for(let i=0;i<n;i++){const t=i/(n-1);q.push([x,y,z,mix(R,R*.16,Math.pow(t,.8))]);const st=l/(n-1);x+=Math.cos(a)*Math.cos(e)*st;z+=Math.sin(a)*Math.cos(e)*st;y+=Math.sin(e)*st;a+=(r()-.5)*.55;e+=(r()-.5)*.5+(lev?-.03:.02)}parts.push(limb(q,lev?6:10));for(let i=2;i<n;i++){const [X,Y,Z]=q[i];if(lev<1&&i<n-1)arm([X,Y,Z],a+(i%2?1:-1)*(.6+r()*.6),e*.5+(r()-.3)*.5,l*(.32+r()*.22),q[i][3]*.6,1);const m=lev?5:i>4?4:1;for(let k=0;k<m;k++){const w=5+r()*4.5;card(lv,r()*2|0,{a:r()*7,x:X,y:Y,z:Z,l:w,w:w*.3,dr:.35+r()*.45,up:.05+r()*.4,n:3,k0:.5,k1:1.05,roll:(r()-.5)*.5})}}};
 for(let i=0;i<13;i++){const y=25+i*3.4;arm([0,y,0],i*2.399+.5,.12+r()*.45+(i>9?.3:0),mix(27,13,i/12)*(.85+r()*.3),mix(1.7,.95,i/12),0)}
 const all=NL.builder?.();const m=bark({old:1,moss:15,haze:.72,c:'#d6ccc0'});for(const g of parts){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;all?.add?all.add(g,m,0,0,0):G.add(o)}if(all)G.add(all.done());
 const f=new T.Mesh(lv.done(),leafOld());f.castShadow=true;f.customDepthMaterial=depth();G.add(f);
 /* a dark hollow between two roots, on the side of the road */
 const hg=new T.CircleGeometry(1,28),hp=hg.attributes.position;for(let i=0;i<hp.count;i++){const X1=hp.getX(i),Y=hp.getY(i);hp.setXY(i,X1*1.75*(1-.28*Math.max(0,Y)),Y*(Y>0?3.6:1.4)+1.2)}const ho=new T.Mesh(hg,new T.MeshBasicMaterial({color:new T.Color(.006,.008,.007)}));ho.position.set(0,.2,8.9);G.add(ho);G.userData={r:8,h:H,hum:'tree'};return G}

/* ---------- what lies on the ground ---------- */
/* w: the tools of the wild (many, onRoad, seg, inLake, flat) */
function build(L,G,w,add,solid,free,r,q){const {many,onRoad,seg,inLake,flat}=w,H=L.H,put=(n,d0,d1,pd,f)=>{const o=[];for(let t=0;t<n*6&&o.length<n;t++){const p=onRoad(),a=r()*6.283,d=d0+Math.pow(r(),1.5)*(d1-d0),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(L.pathD(x,z)<pd||flat(x,z,.6)||inLake(x,z,2))continue;const e=f(x,z);if(e)o.push(e)}return o},tint=['#dfe8d6','#c4d6c2','#f1ead0'].map(lin),tc=()=>tint[r()*3|0].clone().multiplyScalar(.7+r()*.5);
 many(G,put([1500,1000,520,240][q]||240,2.5,34,2.5,(x,z)=>({x,z,y:H(x,z)-.06,s:.55+r()*1.05,ry:r()*6.28,c:tc()})),()=>[[fern(),leaf()]],{cast:false,cell:32,max:[74,62,48,36][q]||36});
 many(G,put([330,230,130,60][q]||60,4.2,40,4.2,(x,z)=>free(x,z,3)?{x,z,y:H(x,z)-.1,s:.45+Math.pow(r(),2)*1.35,ry:r()*6.28,c:tc()}:null),()=>[[young(),leaf(),depth()]],{cell:36,max:[110,95,75,55][q]||55,cast:q<2});
 const lg=put([46,36,24,12][q]||12,6,40,6.6,(x,z)=>free(x,z,6)?{x,z,s:.7+r()*.7,ry:r()*6.28}:null);for(const t of lg){const c=Math.cos(t.ry),s=Math.sin(t.ry),a=H(t.x+c*4*t.s,t.z-s*4*t.s),b=H(t.x-c*4*t.s,t.z+s*4*t.s);t.y=(a+b)/2-.12;t.rz=Math.atan2(a-b,8*t.s);let ok=true;for(let k=-1;k<=1;k++)if(L.pathD(t.x+c*4.6*k*t.s,t.z-s*4.6*k*t.s)<3.4)ok=false;t.ok=ok;if(ok)for(let k=-2;k<=2;k++)solid(t.x+c*2.2*k*t.s,t.z-s*2.2*k*t.s,.7*t.s)}
 many(G,lg.filter(t=>t.ok),()=>[[log(),bark({moss:9})]],{cell:48,max:130});
 /* roots cross the path like low steps */
 const ro=[];for(const g of seg)for(let k=0;k<g.l;k+=3+r()*7){const t=k/g.l,x=mix(g.a.x,g.b.x,t),z=mix(g.a.z,g.b.z,t);if(flat(x,z,-3))continue;const a=Math.atan2(g.b.x-g.a.x,g.b.z-g.a.z)+(r()-.5)*1.3,o=(r()-.5)*3.4;ro.push({x:x+Math.cos(a)*o,z:z-Math.sin(a)*o,y:H(x+Math.cos(a)*o,z-Math.sin(a)*o)+.05,s:.8+r()*.75,sy:.8+r()*.5,ry:a,v:r()*3|0})}
 many(G,ro,v=>[[root(v),bark({moss:.2,c:'#ffffff'})]],{cast:false,cell:40,max:80});
 /* big stones with moss */
 const RK=window.nkRock;if(RK?.on){const st=put([90,70,44,22][q]||22,4.6,36,4.8,(x,z)=>{if(!free(x,z,3))return null;const s=.5+Math.pow(r(),2.2)*2.2;if(s>.8)solid(x,z,s*.85);return{x,z,y:H(x,z)+s*.18,s,ry:r()*6.28,rx:(r()-.5)*.3,v:r()*4|0}});many(G,st,v=>[[RK.geo('rock'+v),RK.mat()]],{cell:40,max:48});many(G,st,v=>[[RK.geo('rock'+v,1),RK.mat()]],{cell:40,min:48,max:130,cast:false})}}
/* no tree stands between the start of the road and the old tree, so it can be seen from the first steps */
const open=(L,x,z)=>{const a=L.spawn,b=L.castle;if(!b)return false;const dx=b.x-a.x,dz=b.z-a.z,t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);return t>0&&t<1.05&&Math.hypot(a.x+dx*t-x,a.z+dz*t-z)<mix(4,13,cl(t))};
window.nkWood={on:false,init(t,v,x){T=t;V=v||'';NL=x.NL;return this},async ready(ld,q){this.on=LANDS[ld?.id]&&window.nkRock?.on?!!await load(q):false},is:ld=>!!LANDS[ld?.id],trunk,crown,bark,leaf,depth,old,build,open,small,tex:X};
})();
