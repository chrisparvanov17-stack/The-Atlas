/* Game 2: the creatures. Every body is sculpted in code (rounded forms with noise, limbs along curves, webbed wings)
   and painted by a small shader that adds stone, fur, scales or skin detail. No downloads. */
(()=>{'use strict';
let T;const MT={},TPL={};
const lin=c=>new T.Color(c).convertSRGBToLinear();
const V=(x,y,z)=>new T.Vector3(x,y,z);
/* smooth value noise */
const hash=(x,y,z)=>{let h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h)};
const sm=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=sm(x-X),v=sm(y-Y),w=sm(z-Z),h=(a,b,c)=>hash(X+a,Y+b,Z+c);
 return mix(mix(mix(h(0,0,0),h(1,0,0),u),mix(h(0,1,0),h(1,1,0),u),v),mix(mix(h(0,0,1),h(1,0,1),u),mix(h(0,1,1),h(1,1,1),u),v),w)}
const fbm=(x,y,z)=>noise(x,y,z)*.6+noise(x*2.1,y*2.1,z*2.1)*.28+noise(x*4.3,y*4.3,z*4.3)*.12;

/* ---------- surfaces ---------- */
const GL=`
varying vec3 vOb;
float bh(vec3 p){p=fract(p*.3183099+vec3(.1,.23,.37));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(bh(i),bh(i+vec3(1,0,0)),f.x),mix(bh(i+vec3(0,1,0)),bh(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh(i+vec3(0,0,1)),bh(i+vec3(1,0,1)),f.x),mix(bh(i+vec3(0,1,1)),bh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const SURF={
 stone:'float r=bn(q*1.6)*.55+bn(q*4.)*.3+bn(q*11.)*.15;float k=abs(bn(q*1.3+7.)-.5);h=r+smoothstep(.0,.035,k)*.35;',
 fur:'h=bn(vec3(q.x*9.,q.y*2.2,q.z*9.))*.6+bn(vec3(q.x*21.,q.y*4.5,q.z*21.))*.4;',
 skin:'h=bn(q*3.)*.5+bn(q*9.)*.5;',
 bone:'h=bn(vec3(q.x*3.,q.y*1.3,q.z*3.))*.6+bn(q*13.)*.4;',
 shell:'h=bn(q*2.)*.4+smoothstep(.35,.75,bn(q*6.))*.6;',
 bark:'h=bn(vec3(q.x*7.,q.y*1.4,q.z*7.))*.7+bn(q*12.)*.3;',
 scale:'vec3 s=q*5.;float d=9.;vec3 i0=floor(s-.5);for(int a=0;a<2;a++)for(int b=0;b<2;b++)for(int c=0;c<2;c++){vec3 g=i0+vec3(a,b,c);vec3 o=g+.5+(vec3(bh(g),bh(g+3.1),bh(g+5.7))-.5)*.7;vec3 e=s-o;d=min(d,dot(e,e));}h=1.-smoothstep(.05,.55,d)*.8;'
};
function mat(kind,o={}){const key=kind+JSON.stringify(o);if(MT[key])return MT[key];
 const m=new T.MeshStandardMaterial({color:lin(o.c||'#ffffff'),vertexColors:!o.c,roughness:o.r??.85,metalness:o.m||0,side:o.two?T.DoubleSide:T.FrontSide,transparent:!!o.a,opacity:o.a||1,emissive:o.e?lin(o.e):new T.Color(0),emissiveIntensity:o.ei??1});
 if(o.a)m.depthWrite=!!o.dw;if(o.sk)m.skinning=true;m.userData.lin=1;
 if(SURF[kind]){const f=(o.f||1).toFixed(3),bp=(o.b??.05).toFixed(4),lo=(o.lo??.55).toFixed(3),hi=(o.hi??1.25).toFixed(3);
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GL+`float bs(vec3 p){vec3 q=p*${f};float h=0.;${SURF[kind]}return h;}`)
    .replace('#include <color_fragment>',`#include <color_fragment>\nfloat bsH=bs(vOb);diffuseColor.rgb*=mix(${lo},${hi},bsH);`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(bsH)*r1+dFdy(bsH)*r2)*${bp};normal=normalize(abs(dt)*normal-gr);}`)};
  m.customProgramCacheKey=()=>'bst'+kind+f+bp+lo+hi}
 return MT[key]=m}

/* ---------- forms ---------- */
const ICO={};
function ico(d){if(ICO[d])return ICO[d];const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,mp=new Map(),P=[],I=[];for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(4)).join();let j=mp.get(k);if(j==null){j=P.length/3;mp.set(k,j);P.push(p.getX(i),p.getY(i),p.getZ(i))}I.push(j)}return ICO[d]={P,I}}
function finish(P,I,paint){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return tint(g,paint)}
function tint(g,paint){const p=g.attributes.position,n=g.attributes.normal,C=new Float32Array(p.count*3),c=new T.Color();for(let i=0;i<p.count;i++){const r=paint?paint(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)):null;if(r)c.copy(r);else c.setRGB(1,1,1);C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(C,3));return g}
/* a rounded form: s = half sizes, n = how rough, f = how fine, sh = a last push of each point */
function blob(s,o={}){const {P,I}=ico(Math.max(2,Math.round((o.d??9)*.8))),Q=new Array(P.length),sd=o.seed||0,at=o.at||[0,0,0],q=o.rot?new T.Quaternion().setFromEuler(new T.Euler(...o.rot)):null,v=V();for(let i=0;i<P.length;i+=3){let x=P[i],y=P[i+1],z=P[i+2];const f=o.f||1.6,k=1+(fbm(x*f+sd,y*f+sd*1.7,z*f-sd)-.5)*2*(o.n??.08);v.set(x*k*s[0],y*k*s[1],z*k*s[2]);if(o.sh)o.sh(v,x,y,z);if(q)v.applyQuaternion(q);Q[i]=v.x+at[0];Q[i+1]=v.y+at[1];Q[i+2]=v.z+at[2]}return finish(Q,I.slice(),o.paint)}
/* a limb along a smooth line, with its own thickness at each point */
function limb(pts,rad,o={}){const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p))),N=o.seg||pts.length*4,S=o.sides||9,P=[],I=[],R=t=>{const f=t*(rad.length-1),a=Math.min(rad.length-2,Math.floor(f));return mix(rad[a],rad[a+1],sm(f-a))};let nr=V(0,0,1),tn=V(),bn=V();
 for(let i=0;i<=N;i++){const t=i/N,c=cv.getPoint(t);cv.getTangent(t,tn);if(Math.abs(tn.dot(nr))>.95)nr.set(1,0,0);bn.crossVectors(tn,nr).normalize();nr.crossVectors(bn,tn).normalize();const r=R(t);for(let j=0;j<S;j++){const a=j/S*Math.PI*2,w=1+(noise(c.x*4+Math.cos(a)*1.5+(o.seed||0),c.y*4+t*3,c.z*4+Math.sin(a)*1.5)-.5)*2*(o.n??.12);P.push(c.x+(nr.x*Math.cos(a)+bn.x*Math.sin(a))*r*w*(o.flat||1),c.y+(nr.y*Math.cos(a)+bn.y*Math.sin(a))*r*w,c.z+(nr.z*Math.cos(a)+bn.z*Math.sin(a))*r*w)}}
 for(let i=0;i<N;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;I.push(a,b,a+S,b,b+S,a+S)}
 for(const [e,f] of[[0,0],[N,1]]){const c=cv.getPoint(e/N),k=P.length/3;P.push(c.x,c.y,c.z);for(let j=0;j<S;j++){const a=e*S+j,b=e*S+(j+1)%S;f?I.push(a,b,k):I.push(b,a,k)}}
 return finish(P,I,o.paint)}
/* a webbed wing: fingers fan out from the wrist, the skin sags between them */
function wing(root,wrist,tips,o={}){const F=[root.back,...tips].map(p=>V(...p)),w=V(...wrist),rt=V(...root.at),P=[],I=[],n=10,m=8;const ribs=[F[0],...F.slice(1)];
 for(let f=0;f<ribs.length-1;f++){const a=ribs[f],b=ribs[f+1],ca=f===0?rt:w,cb=w,off=P.length/3;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=i/n,v=j/m,p=ca.clone().lerp(a,u),q=cb.clone().lerp(b,u);p.lerp(q,v);const s=Math.sin(v*Math.PI);p.lerp(ca.clone().lerp(cb,v),s*.16*u*u);p.y-=s*(o.sag||.1)*u;P.push(p.x,p.y,p.z)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=off+i*(m+1)+j;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}
 const skin=finish(P,I,o.paint),r=o.r||.05,bone=[limb([root.at,[(root.at[0]+wrist[0])/2,(root.at[1]+wrist[1])/2+.08,(root.at[2]+wrist[2])/2],wrist],[r*1.9,r*1.3,r*1.2],{paint:o.bone})];for(const t of tips)bone.push(limb([wrist,[(wrist[0]+t[0])/2,(wrist[1]+t[1])/2+.05,(wrist[2]+t[2])/2],t],[r,r*.7,r*.2],{sides:6,paint:o.bone}));return{skin,bone}}
const cone=(at,to,r,o={})=>{const a=V(...at),b=V(...to),m=a.clone().lerp(b,.5),c=o.curve||[0,0,0];return limb([at,[m.x+c[0],m.y+c[1],m.z+c[2]],to],[r,r*.62,r*.05],{sides:o.sides||7,seg:6,n:o.n??.06,paint:o.paint})};
function merge(gs){if(gs.length===1)return gs[0];const P=[],N=[],C=[],I=[];let off=0;for(const g of gs){P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);C.push(...g.attributes.color.array);const x=g.index.array;for(let i=0;i<x.length;i++)I.push(x[i]+off);off+=g.attributes.position.count;g.dispose()}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
const add=(p,m,...gs)=>{const me=new T.Mesh(merge(gs),m);me.castShadow=!m.transparent;me.receiveShadow=!m.transparent;p.add(me);return me};
const node=(p,name,x=0,y=0,z=0)=>{const g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g};
/* colors of one creature: light, main, dark, and a painter that shades from belly to back */
function pal(c){const a=lin(c),k=a.clone().multiplyScalar(.32),l=a.clone().lerp(lin('#fff4dc'),.42);return{a,k,l,back:(y0,y1,s=1)=>{const o=new T.Color();return(x,y,z)=>{const t=Math.min(1,Math.max(0,(y-y0)/(y1-y0)+(noise(x*3*s,y*3*s,z*3*s)-.5)*.6));return o.copy(k).lerp(a,t)}},belly:(y0,y1)=>{const o=new T.Color();return(x,y,z)=>{const t=Math.min(1,Math.max(0,(y-y0)/(y1-y0)+(noise(x*3,y*3,z*3)-.5)*.5));return o.copy(l).lerp(a,t)}}}}
const flat=c=>{const q=lin(c);return()=>q};
/* moss, lichen or snow on everything that faces up */
const topped=(base,top,cut=.45)=>{const o=new T.Color(),b=lin(top);return(x,y,z,nx,ny,nz)=>{const t=Math.min(1,Math.max(0,(ny-cut+(fbm(x*2.2,y*2.2,z*2.2)-.5)*1.5)*3.2));return o.copy(base(x,y,z)).lerp(b,t)}};
const eye=(p,x,y,z,r,col='#0c0a10',lx=0)=>{add(p,mat('',{c:col,r:.08}),blob([r,r,r],{d:4,n:0,at:[x,y,z]}));add(p,mat('',{c:'#ffffff',r:.2,e:'#ffffff',ei:.9}),blob([r*.24,r*.24,r*.14],{d:2,n:0,at:[x+r*.32+lx,y+r*.42,z+r*.82]}))};
const glowEye=(p,x,y,z,r,c)=>add(p,mat('',{c,e:c,ei:2.2}),blob([r,r*.8,r*.6],{d:3,n:0,at:[x,y,z]}));

/* ---------- the creatures ---------- */
const MAKE={
 cr_slime(b,c){const C=pal(c),drip=(v,x,y,z)=>{if(v.y<0){const k=1+(-y)*.42*(.6+noise(x*3+4,1,z*3)*.9);v.x*=k;v.z*=k;v.y*=.62}};
  add(b,mat('skin',{r:.12,a:.86,dw:1,b:.012,lo:.85,hi:1.12,f:.7}),blob([.98,.95,.98],{d:16,n:.09,f:1.7,seed:3,at:[0,.62,0],sh:drip,paint:(()=>{const o=new T.Color();return(x,y,z,nx,ny,nz)=>o.copy(C.a).lerp(C.l,Math.max(0,ny)*.45).lerp(C.k,Math.max(0,-ny)*.5+Math.max(0,.35-y)*.7)})()}));
  /* things it has swallowed: pebbles, a bone, bubbles */
  add(b,mat('stone',{b:.03}),blob([.17,.13,.15],{d:3,n:.2,at:[-.42,.45,.3],paint:flat('#8a8272')}),blob([.12,.1,.1],{d:3,n:.2,seed:5,at:[.4,.36,-.25],paint:flat('#6f6a60')}),limb([[.1,.32,-.55],[.35,.62,-.42],[.5,.85,-.2]],[.07,.04,.075],{sides:7,paint:flat('#e4d8ba')}));
  add(b,mat('',{c:'#ffffff',a:.4,r:.05}),...[[.5,1,.35,.07],[-.55,.85,.4,.06],[-.2,1.25,.45,.05],[.3,1.35,.1,.08],[-.45,1.1,-.3,.06]].map(q=>blob([q[3],q[3],q[3]],{d:3,n:0,at:[q[0],q[1],q[2]]})));
  add(b,mat('skin',{r:.15,b:.01,f:.7}),...[[1.15,.05,.5,.2],[-1.2,.04,-.2,.16],[.2,.04,1.3,.15]].map((q,i)=>blob([q[3]*1.4,q[3]*.35,q[3]],{d:4,n:.15,seed:i,at:q.slice(0,3),paint:flat(c)})));
  eye(b,-.3,.92,.82,.14);eye(b,.3,.92,.82,.14);
  add(b,mat('',{c:'#1a1420',r:.3}),limb([[-.17,.68,.98],[0,.61,1.02],[.17,.68,.98]],[.012,.03,.012],{sides:6,n:0}));
  return n=>(t,mv)=>{const s=Math.sin(t*(mv?9:3.4));b2(n).scale.set(1-s*.06,1+s*.11,1-s*.06);b2(n).position.y=mv?Math.abs(Math.sin(t*4.5))*.4:0}},

 cr_bat(b,c){const C=pal(c),up=C.back(-.4,.5),fur=mat('fur',{b:.05,f:1.6,lo:.45,hi:1.45});
  const tuft=[];for(let i=0;i<46;i++){const y=1-i/46*1.7,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>.75)continue;tuft.push(cone([x*.36,y*.4,z*.33],[x*.56,y*.52-.12,z*.5],.07,{sides:5,paint:up}))}
  add(b,fur,blob([.42,.47,.4],{d:9,n:.1,paint:up}),...tuft,blob([.3,.24,.2],{d:7,n:.1,at:[0,-.08,.3],paint:flat('#b89a86')}),blob([.33,.3,.3],{d:8,n:.07,at:[0,.42,.2],paint:up}),blob([.15,.11,.13],{d:6,n:.05,at:[0,.36,.47],paint:flat('#8a6a60')}));
  for(const s of[-1,1]){add(b,fur,limb([[s*.17,.6,.15],[s*.27,.92,.13],[s*.3,1.16,.05]],[.15,.12,.012],{sides:9,paint:up}));add(b,mat('skin',{r:.7}),limb([[s*.18,.65,.23],[s*.265,.88,.215],[s*.29,1.06,.12]],[.075,.065,.01],{sides:7,paint:flat('#c98a86')}));
   add(b,mat('',{c:'#fff6e6',r:.3}),cone([s*.05,.3,.56],[s*.045,.2,.57],.022,{n:0}));add(b,mat('skin',{r:.7}),limb([[s*.13,-.42,.05],[s*.15,-.58,.1],[s*.15,-.62,.2]],[.045,.035,.015],{sides:6,paint:flat('#3a2c30')}));
   const w=node(b,'w'+s,s*.34,.12,-.02),W=wing({at:[0,0,0],back:[s*.05,-.42,-.12]},[s*.72,.38,0],[[s*.72,-.62,-.12],[s*1.3,-.5,-.1],[s*1.72,.06,-.04],[s*1.5,.5,.02]],{r:.032,sag:0,paint:(()=>{const o=new T.Color(),d=lin('#a4606a');return(x,y,z)=>o.copy(C.k).lerp(d,.25+noise(x*5,y*5,1)*.35)})(),bone:up});
   add(w,mat('skin',{two:1,r:.65,b:.02,f:2}),W.skin);add(w,fur,...W.bone,cone([s*.72,.38,0],[s*.74,.54,.06],.03,{paint:flat('#e8dcc0')}))}
  eye(b,-.13,.48,.42,.062,'#2a0a10');eye(b,.13,.48,.42,.062,'#2a0a10');glowEye(b,-.13,.47,.47,.018,'#ffb03a');glowEye(b,.13,.47,.47,.018,'#ffb03a');
  return n=>(t,mv)=>{const f=Math.sin(t*(mv?15:9))*.7;n['w-1'].rotation.set(0,-.25+f*.2,-f);n.w1.rotation.set(0,.25-f*.2,f);b2(n).position.y=1.6+Math.sin(t*3)*.2-f*.06}},

 cr_golem(b,c){const C=pal(c),base=C.back(-1.2,1.6,.5),ms=topped(base,'#4f6b2c',.55),rk=mat('stone',{b:.09,r:.96,lo:.42,hi:1.35}),R=(s,at,seed,o={})=>blob(s,Object.assign({d:7,n:.2,f:1.25,seed,at,paint:ms,sh:v=>{for(const k of['x','y','z']){const m=s[k==='x'?0:k==='y'?1:2]*.86;if(Math.abs(v[k])>m)v[k]=Math.sign(v[k])*(m+(Math.abs(v[k])-m)*.35)}}},o));
  const gl=mat('',{c:'#8ff4ff',e:'#38c8ff',ei:2.4});
  const tor=node(b,'tor',0,1.75,0);add(tor,rk,R([.9,.72,.62],[0,.12,0],2),R([.5,.42,.46],[-.62,.5,-.05],5),R([.5,.42,.46],[.62,.52,-.05],9),R([.6,.4,.5],[0,-.5,0],13),R([.34,.3,.3],[.25,.55,-.42],17),R([.3,.26,.28],[-.3,.3,-.5],21));
  const run=(p,...ls)=>add(p,gl,...ls.map(l=>limb(l,l.map((_,i)=>i===0||i===l.length-1?.012:.034),{sides:5,n:0})));
  run(tor,[[-.05,.52,.6],[.1,.3,.7],[-.06,.1,.72],[.08,-.12,.66]],[[.1,.3,.7],[.3,.36,.62]],[[-.06,.1,.72],[-.3,.02,.64]]);
  const hd=node(b,'hd',0,2.72,.14);add(hd,rk,R([.38,.36,.37],[0,.12,0],31),R([.42,.12,.2],[0,.26,.26],35),R([.27,.15,.22],[0,-.13,.2],37));glowEye(hd,-.15,.12,.36,.062,'#7af0ff');glowEye(hd,.15,.12,.36,.062,'#7af0ff');
  const gr=[];for(let i=0;i<14;i++){const a=i*2.4,r=.1+.02*i;gr.push(cone([Math.cos(a)*r,.42,Math.sin(a)*r-.05],[Math.cos(a)*r*1.9,.62+hash(i,1,1)*.14,Math.sin(a)*r*1.9-.05],.022,{sides:4,n:0,paint:flat(i%2?'#6f8f34':'#8aa644')}))}add(hd,mat('',{r:.9,two:1}),...gr);
  for(const s of[-1,1]){const a=node(b,'a'+s,s*1.08,2.35,0);add(a,rk,R([.29,.4,.29],[s*.06,-.32,0],41+s),R([.24,.22,.24],[s*.08,-.78,.03],44+s),R([.36,.46,.35],[s*.1,-1.2,.08],47+s),R([.15,.2,.16],[s*-.12,-1.62,.22],51+s),R([.16,.2,.16],[s*.1,-1.68,.24],53+s),R([.14,.18,.15],[s*.3,-1.62,.18],55+s));run(a,[[s*.1,-1.0,.42],[s*.16,-1.2,.45],[s*.04,-1.38,.42]]);
   const l=node(b,'l'+s,s*.43,1.08,0);add(l,rk,R([.3,.38,.3],[0,-.28,0],61+s),R([.36,.3,.42],[s*.03,-.8,.06],64+s))}
  return n=>(t,mv)=>{const s=Math.sin(t*(mv?4.5:1.5));n['a-1'].rotation.x=mv?s*.6:s*.06;n.a1.rotation.x=mv?-s*.6:-s*.06;n['l-1'].rotation.x=mv?-s*.45:0;n.l1.rotation.x=mv?s*.45:0;n.tor.position.y=1.75+s*.025;n.hd.position.y=2.72+s*.04;n.hd.rotation.y=Math.sin(t*.6)*.25;b2(n).rotation.z=mv?s*.05:0}},

 cr_mush(b,c){const C=pal(c),stem=(()=>{const o=new T.Color(),a=lin('#d9c7a0'),k=lin('#6a5236');return(x,y)=>o.copy(k).lerp(a,Math.min(1,.12+y*.75+(noise(x*5,y*3,1)-.5)*.4))})(),bk=mat('bark',{b:.05,lo:.6,hi:1.2,f:1.4});
  add(b,bk,blob([.46,.72,.44],{d:10,n:.1,at:[0,.82,0],sh:(v,x,y)=>{const k=y<0?1+y*y*.32:1-y*.24;v.x*=k;v.z*=k},paint:stem}),limb([[-.12,.88,.42],[0,.84,.5],[.12,.88,.42]],[.02,.05,.02],{sides:6,n:0,paint:flat('#4a3524')}),limb([[-.27,1.17,.33],[-.16,1.2,.42],[-.05,1.13,.42]],[.03,.05,.02],{sides:6,paint:flat('#9c8560')}),limb([[.27,1.17,.33],[.16,1.2,.42],[.05,1.13,.42]],[.03,.05,.02],{sides:6,paint:flat('#9c8560')}));
  for(const s of[-1,1]){const a=node(b,'h'+s,s*.42,.95,.05);add(a,bk,limb([[0,0,0],[s*.24,-.12,.1],[s*.34,-.36,.2]],[.09,.06,.07],{sides:7,paint:()=>lin('#c0aa80')}),...[-1,0,1].map(k=>cone([s*.34+k*.03,-.38,.2],[s*.36+k*.07,-.5,.26],.026,{sides:5,paint:flat('#a08a62')})));
   const f=node(b,'f'+s,s*.24,.16,.05);add(f,bk,blob([.2,.16,.27],{d:6,n:.16,seed:s+2,at:[0,0,.04],paint:flat('#8a7048')}),...[-1,0,1].map(k=>cone([k*.08,-.04,.24],[k*.15,-.12,.42],.045,{sides:5,paint:flat('#6a5236')})))}
  const cap=node(b,'cap',0,1.32,0),sp=[];
  add(cap,mat('skin',{r:.42,b:.02,lo:.72,hi:1.15}),blob([1.02,.74,1.02],{d:14,n:.06,seed:4,sh:v=>{if(v.y<0){v.y*=.16;v.x*=1.03;v.z*=1.03}},paint:(()=>{const o=new T.Color();return(x,y,z,nx,ny)=>o.copy(C.k).lerp(C.a,Math.min(1,.35+ny*.8+noise(x*2,y*2,z*2)*.3))})()}));
  for(let i=0;i<17;i++){const h=.98-i/17*.86,a=i*2.4+.4,r=Math.sqrt(1-h*h),q=.07+hash(i,3,2)*.1;sp.push(blob([q*1.15,q*.5,q],{d:4,n:.15,seed:i,rot:[Math.sin(a)*r*1.1,0,-Math.cos(a)*r*1.1],at:[Math.cos(a)*r*1.0,h*.745+.01,Math.sin(a)*r*1.0],paint:flat('#efe4c8')}))}add(cap,mat('skin',{r:.9,b:.02}),...sp);
  const gl=[];for(let i=0;i<34;i++){const a=i/34*Math.PI*2;gl.push(limb([[Math.cos(a)*.3,-.1,Math.sin(a)*.3],[Math.cos(a)*.68,-.17,Math.sin(a)*.68],[Math.cos(a)*.98,-.08,Math.sin(a)*.98]],[.035,.035,.012],{sides:4,seg:4,n:0,paint:flat('#c9b48a')}))}add(cap,mat('',{r:.95}),...gl);
  /* a small one rides on the cap */
  add(cap,bk,limb([[.62,.42,-.25],[.74,.62,-.3],[.72,.78,-.32]],[.06,.05,.045],{sides:7,paint:flat('#d9c7a0')}));add(cap,mat('skin',{r:.45,b:.02}),blob([.2,.16,.2],{d:6,n:.05,at:[.72,.8,-.32],sh:v=>{if(v.y<0)v.y*=.25},paint:flat(c)}));
  eye(b,-.16,1.06,.38,.085);eye(b,.16,1.06,.38,.085);
  return n=>(t,mv)=>{const s=Math.sin(t*(mv?8:2));b2(n).rotation.z=s*(mv?.1:.025);n['f-1'].position.z=mv?.05+s*.25:.05;n.f1.position.z=mv?.05-s*.25:.05;n['f-1'].position.y=.16+(mv?Math.max(0,-s)*.12:0);n.f1.position.y=.16+(mv?Math.max(0,s)*.12:0);n.cap.rotation.z=Math.sin(t*1.3)*.04;n.cap.position.y=1.32+s*.015;n['h-1'].rotation.x=s*.25;n.h1.rotation.x=-s*.25}},

 cr_spider(b,c){const C=pal(c),up=C.back(.3,1.3),fur=mat('fur',{b:.045,f:1.5,lo:.45,hi:1.4}),h=[];
  for(let i=0;i<64;i++){const y=1-i/64*1.5,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,x=Math.cos(a)*r,z=Math.sin(a)*r;h.push(cone([x*.6,.92+y*.5,-.72+z*.72],[x*.74,.94+y*.62,-.82+z*.86],.03,{sides:4,n:0,paint:up}))}
  const mk=(()=>{const o=new T.Color(),m=lin('#c8583a');return(x,y,z,nx,ny,nz)=>{const q=Math.abs(x)<.06+.13*Math.abs(Math.sin((z+.1)*6))&&ny>.35;return q?o.copy(m):up(x,y,z)}})();
  add(b,fur,blob([.64,.54,.76],{d:12,n:.06,at:[0,.92,-.72],paint:mk}),...h,blob([.42,.32,.46],{d:9,n:.08,at:[0,.74,.22],paint:up}),blob([.14,.12,.16],{d:5,n:.05,at:[0,.8,-.18],paint:up}));
  for(const s of[-1,1]){add(b,fur,limb([[s*.13,.7,.58],[s*.15,.58,.72],[s*.12,.42,.74]],[.1,.1,.06],{sides:8,paint:up}),limb([[s*.26,.7,.5],[s*.34,.74,.8],[s*.25,.5,.96]],[.055,.05,.045],{sides:7,paint:up}));add(b,mat('',{c:'#1a0f12',r:.2}),cone([s*.12,.44,.75],[s*.05,.26,.78],.04,{n:0,curve:[s*.03,0,.03]}));
   eye(b,s*.1,.88,.58,.078,'#120810');eye(b,s*.24,.9,.48,.052,'#120810');eye(b,s*.13,1.02,.46,.038,'#120810');
   for(let i=0;i<4;i++){const an=[.95,.32,-.35,-1][i],g=node(b,'g'+s+i,s*.32,.76,.34-i*.17);g.rotation.y=-s*an;const L=[1.05,1,1,1.2][i],k=node(g,'k'+s+i,s*L*.62,.62,0);
    add(g,fur,limb([[0,0,0],[s*L*.3,.42,0],[s*L*.62,.62,0]],[.09,.1,.065],{sides:8,paint:up}));add(k,fur,limb([[0,0,0],[s*L*.36,-.34,0],[s*L*.5,-.84,0],[s*L*.62,-1.38,0]],[.07,.065,.045,.014],{sides:7,paint:(x,y)=>noise(1,y*4,2)>.55?C.l:C.k}))}}
  return n=>(t,mv)=>{for(const s of[-1,1])for(let i=0;i<4;i++){const w=t*(mv?13:1.6)+i*1.57+(s>0?Math.PI/2:0),g=n['g'+s+i],k=n['k'+s+i],an=[.95,.32,-.35,-1][i];g.rotation.y=-s*an+Math.sin(w)*(mv?.3:.02);g.rotation.z=s*(mv?Math.max(0,Math.cos(w))*.28:0);k.rotation.z=s*Math.sin(w)*(mv?.1:.03)}b2(n).position.y=mv?Math.abs(Math.sin(t*13))*.04:Math.sin(t*1.6)*.03}},

 cr_wisp(b,c){const C=pal(c),cl=(()=>{const o=new T.Color();return(x,y,z)=>o.copy(C.a).lerp(C.l,Math.min(1,Math.max(0,y*.45))).lerp(C.k,Math.max(0,.9-y)*.35)})();
  /* a hooded cloak that frays into the air */
  const S=72,R=30,mkc=(r,seed,len)=>{const P=[],I=[];for(let j=0;j<=R;j++){const t=j/R;for(let i=0;i<S;i++){const a=i/S*Math.PI*2,fr=1+(noise(Math.cos(a)*2.4+seed,t*2,Math.sin(a)*2.4)-.5)*.5*t,rr=(t<.16?Math.sin(t/.16*Math.PI/2)*.42:.42+Math.pow((t-.16)/.84,.8)*.4)*r*fr,y=2.25-t*len-(j===R?(i%2?.0:.28)+noise(i*.7,seed,1)*.35:0)+Math.max(0,.2-t)*0;P.push(Math.sin(a)*rr,y,Math.cos(a)*rr*.92-(t<.4?0:.06))}}
   for(let j=0;j<R;j++)for(let i=0;i<S;i++){const k=j*S+i,l=j*S+(i+1)%S,X=(P[k*3]+P[l*3])/2,Y=j<R?(P[k*3+1]+P[(k+S)*3+1])/2:0;if(P[k*3+2]>0&&(X/.22)**2+((Y-1.88)/.23)**2<1&&j<R)continue;I.push(k,k+S,l,l,k+S,l+S)}return finish(P,I,cl)};
  const ck=node(b,'ck');add(ck,mat('fur',{two:1,a:.78,dw:1,e:c,ei:.28,r:.8,b:.03,f:1.1,lo:.6,hi:1.25}),mkc(1,1,1.75));
  add(ck,mat('fur',{r:.8,b:.03,e:c,ei:.25}),limb(Array.from({length:15},(_,i)=>{const a=i/14*Math.PI*2;return[Math.sin(a)*.235,1.88+Math.cos(a)*.25,.37-Math.cos(a)*.07-Math.abs(Math.sin(a))*.06]}),[.035,.05,.035],{sides:7,seg:40,paint:cl}));add(ck,mat('',{two:1,a:.22,e:c,ei:.9}),mkc(1.18,6,2.05));
  add(b,mat('',{c:'#07060f',r:1}),blob([.28,.27,.27],{d:7,n:0,at:[0,1.85,.08]}));
  glowEye(b,-.12,1.88,.33,.052,'#fff6c8');glowEye(b,.12,1.88,.33,.052,'#fff6c8');
  for(const s of[-1,1]){const h=node(b,'h'+s,s*.62,1.35,.28);add(h,mat('fur',{two:1,a:.8,dw:1,e:c,ei:.3,r:.8,b:.03}),limb([[-s*.2,.18,-.18],[0,.02,0],[s*.06,-.2,.16]],[.2,.16,.13],{sides:12,paint:cl}));add(h,mat('',{c:'#e9fbff',a:.85,e:c,ei:.8}),...[-1,0,1].map(k=>limb([[s*.06+k*.05,-.2,.18],[s*.06+k*.08,-.28,.3],[s*.05+k*.08,-.4,.34]],[.028,.024,.006],{sides:5,n:0})))}
  /* the lantern it carries */
  const lt=node(b,'lt',.7,.85,.6);add(lt,mat('',{c:'#4a3c2a',r:.5,m:.6}),blob([.13,.03,.13],{d:3,n:0,at:[0,.17,0]}),blob([.14,.035,.14],{d:3,n:0,at:[0,-.17,0]}),...[0,1,2,3].map(i=>limb([[Math.cos(i*1.57)*.11,-.16,Math.sin(i*1.57)*.11],[Math.cos(i*1.57)*.13,0,Math.sin(i*1.57)*.13],[Math.cos(i*1.57)*.11,.16,Math.sin(i*1.57)*.11]],[.012,.012,.012],{sides:4,n:0})),limb([[-.08,.18,0],[0,.3,0],[.08,.18,0]],[.01,.01,.01],{sides:4,n:0}));add(lt,mat('',{c:'#fff0b0',e:'#ffc24a',ei:2.4}),blob([.07,.1,.07],{d:4,n:.1}));
  return n=>(t,mv)=>{b2(n).position.y=.35+Math.sin(t*2)*.22;n.ck.rotation.y=Math.sin(t*.9)*.12;n.ck.scale.set(1+Math.sin(t*3)*.03,1,1+Math.cos(t*2.6)*.04);b2(n).rotation.x=mv?.16:0;n['h-1'].position.y=1.35+Math.sin(t*2.4)*.08;n.h1.position.y=1.35-Math.sin(t*2.4)*.08;n.lt.rotation.z=Math.sin(t*2.1)*.22;n.lt.position.y=.85-Math.sin(t*2.4)*.08}},

 cr_crab(b,c){const C=pal(c),up=C.belly(.45,.95),lm=C.back(-1.1,-.15),sh=mat('shell',{b:.05,r:.45,lo:.6,hi:1.22,f:1.2}),lg=(p,...g)=>add(p,sh,...g);
  const sp=[];for(let i=0;i<11;i++){const a=-1.35+i*.27;sp.push(cone([Math.sin(a)*1.06,.78,Math.cos(a)*.66],[Math.sin(a)*1.3,.84,Math.cos(a)*.84],.075,{sides:6,paint:up}))}
  add(b,sh,blob([1.12,.46,.8],{d:14,n:.08,f:2.2,at:[0,.78,0],sh:(v,x,y,z)=>{if(v.y<0)v.y*=.55;else v.y+=Math.max(0,.1-Math.abs(Math.abs(x)-.42)*.4)},paint:up}),...sp,...[[.35,1.18,-.2],[-.3,1.2,-.3],[.05,1.24,.1],[.62,1.05,.1],[-.65,1.04,.05]].map((p,i)=>blob([.11,.08,.11],{d:4,n:.1,seed:i,at:p,paint:up})));
  /* sea things that settled on the shell */
  const ba=[];for(const [x,y,z,r] of[[-.5,1.13,-.35,.09],[-.36,1.16,-.46,.07],[-.62,1.06,-.42,.06],[.5,1.12,-.42,.08]])ba.push(limb([[x,y-.02,z],[x,y+r*.8,z],[x,y+r*1.1,z]],[r,r*.72,r*.5],{sides:8,seg:4,paint:flat('#e6dfd0')}));add(b,mat('shell',{b:.03}),...ba);
  add(b,mat('',{r:.7,two:1}),...[0,1,2,3,4].map(i=>limb([[.32+i*.05,1.14,-.45],[.3+i*.09,1.34,-.52],[.26+i*.13,1.5+(i%2)*.1,-.5]],[.025,.03,.008],{sides:5,paint:flat(i%2?'#4f7a3a':'#6f9a44')})));
  for(const s of[-1,1]){lg(b,limb([[s*.26,.92,.6],[s*.3,1.12,.7],[s*.3,1.28,.72]],[.055,.045,.06],{sides:7,paint:up}));eye(b,s*.3,1.36,.73,.105);
   const a=node(b,'c'+s,s*.92,.78,.42);lg(a,limb([[0,0,0],[s*.34,.12,.2],[s*.4,.05,.5]],[.14,.15,.12],{sides:9,paint:lm}),blob([.27,.24,.38],{d:8,n:.09,at:[s*.36,.08,.78],paint:lm}),limb([[s*.44,.02,.95],[s*.44,-.02,1.25],[s*.28,.0,1.48]],[.16,.12,.02],{sides:8,paint:lm}));
   const p=node(a,'p'+s,s*.28,.18,.98);lg(p,limb([[0,0,0],[-s*.06,.08,.26],[s*.02,.0,.5]],[.12,.09,.015],{sides:8,paint:lm}));add(p,mat('',{c:'#f4ead2',r:.5}),...[0,1,2].map(i=>blob([.03,.035,.03],{d:2,n:0,at:[-s*.03,-.04,.14+i*.12]})));
   for(let i=0;i<4;i++){const g=node(b,'g'+s+i,s*.82,.68,.22-i*.24);g.rotation.y=-s*(.35-i*.3);lg(g,limb([[0,0,0],[s*.42,.26,0],[s*.72,-.06,0],[s*.86,-.66,0]],[.1,.085,.06,.012],{sides:7,paint:lm}))}}
  add(b,mat('',{c:'#3a1c18',r:.6}),limb([[-.16,.72,.76],[0,.68,.8],[.16,.72,.76]],[.02,.045,.02],{sides:6,n:0}));
  return n=>(t,mv)=>{const s=Math.sin(t*(mv?10:2));for(const d of[-1,1]){n['c'+d].rotation.set(s*.12*d,0,d*.1+Math.sin(t*1.4+d)*.08);n['p'+d].rotation.x=-.18-Math.max(0,Math.sin(t*(mv?8:2.4)+d))*.45;for(let i=0;i<4;i++){const w=t*(mv?12:0)+i*1.6+(d>0?1.5:0);n['g'+d+i].rotation.z=mv?d*Math.max(0,Math.sin(w))*.32:0;n['g'+d+i].rotation.y=-d*(.35-i*.3)+(mv?Math.cos(w)*.18:0)}}b2(n).position.y=mv?Math.abs(s)*.05:s*.025}},

 cr_dragon(b,c){const C=pal(c),up=(()=>{const o=new T.Color();return(x,y,z,nx,ny,nz)=>o.copy(C.a).lerp(C.k,Math.max(0,ny)*.55*(.5+noise(x*3,y*3,z*3))).lerp(C.l,Math.max(0,-ny-.15)*1.1)})(),be=flat('#e9d3a0'),sc=mat('scale',{b:.045,r:.5,lo:.5,hi:1.25,f:1.5}),hn=mat('bone',{b:.02,r:.5}),hp=flat('#e8dabb');
  add(b,sc,limb([[0,1.45,-1.35],[0,1.62,-.7],[0,1.62,.1],[0,1.85,.8],[0,2.1,1.1]],[.36,.72,.82,.6,.38],{sides:20,seg:30,n:.06,paint:up}));
  add(b,mat('skin',{b:.02,r:.7}),...Array.from({length:8},(_,i)=>blob([.5-Math.abs(i-3)*.05,.13,.17],{d:5,n:.05,at:[0,.9+Math.pow(Math.max(0,i-4),1.6)*.1+Math.pow(Math.max(0,2-i),2)*.04,-.85+i*.27],paint:be})));
  const nk=node(b,'nk',0,2.0,1.0);add(nk,sc,limb([[0,-.1,-.15],[0,.35,.3],[0,.85,.42],[0,1.2,.6]],[.42,.32,.25,.24],{sides:14,seg:18,n:.05,paint:up}));
  const hd=node(nk,'hd',0,1.22,.62);add(hd,sc,blob([.3,.26,.36],{d:10,n:.05,at:[0,.05,.02],paint:up}),limb([[0,.02,.2],[0,-.02,.55],[0,-.05,.86]],[.25,.18,.14],{sides:14,n:.05,paint:up}),blob([.09,.07,.09],{d:4,n:.05,at:[-.08,.06,.86],paint:up}),blob([.09,.07,.09],{d:4,n:.05,at:[.08,.06,.86],paint:up}),limb([[-.27,.2,.02],[-.23,.25,.22],[-.14,.17,.4]],[.05,.075,.03],{sides:7,paint:up}),limb([[.27,.2,.02],[.23,.25,.22],[.14,.17,.4]],[.05,.075,.03],{sides:7,paint:up}));
  const jw=node(hd,'jw',0,-.12,.14);add(jw,sc,limb([[0,0,0],[0,-.07,.36],[0,-.05,.66]],[.17,.13,.07],{sides:12,n:.05,paint:be}));
  add(hd,mat('',{c:'#fff8e8',r:.3}),...[-1,1].flatMap(s=>[0,1,2].map(i=>cone([s*(.14-i*.01),-.11,.5+i*.13],[s*(.14-i*.01),-.21,.52+i*.13],.028,{n:0,sides:5}))));
  add(hd,hn,...[-1,1].flatMap(s=>[cone([s*.16,.22,-.14],[s*.34,.62,-.75],.085,{curve:[s*.06,-.06,-.06],paint:hp}),cone([s*.26,.02,-.18],[s*.46,.06,-.5],.05,{paint:hp}),cone([s*.22,-.14,-.1],[s*.36,-.22,-.34],.04,{paint:hp})]));
  for(const s of[-1,1]){eye(hd,s*.225,.14,.23,.072,'#ffb52e');add(hd,mat('',{c:'#0c0806',r:.1}),blob([.018,.055,.03],{d:3,n:0,at:[s*.268,.14,.275]}));
   for(const [z,k] of[[.55,'q'],[-.75,'r']]){const l=node(b,k+s,s*.5,1.35,z);add(l,sc,limb([[0,.1,0],[s*.2,-.25,k==='q'?-.06:.2],[s*.2,-.72,k==='q'?-.1:-.18],[s*.2,-1.2,0]],k==='q'?[.28,.24,.15,.15]:[.36,.33,.16,.16],{sides:11,seg:18,paint:up}),blob([.2,.11,.28],{d:6,n:.08,at:[s*.2,-1.24,.12],paint:up}));add(l,hn,...[-1,0,1].map(q=>cone([s*.2+q*.11,-1.26,.32],[s*.2+q*.14,-1.33,.52],.045,{sides:5,paint:hp})))}
   const w=node(b,'w'+s,s*.42,2.2,.1),W=wing({at:[0,0,0],back:[s*.1,-.25,-1.1]},[s*1.15,.62,.32],[[s*1.05,.05,-1.35],[s*1.9,.12,-1.2],[s*2.7,.3,-.65],[s*2.95,.5,.1]],{r:.055,sag:.16,paint:(()=>{const o=new T.Color(),d=lin('#e8a25a');return(x,y,z)=>o.copy(C.a).lerp(C.k,.35).lerp(d,.2+noise(x*2.5,1,z*2.5)*.35)})(),bone:up});
   add(w,mat('skin',{two:1,r:.6,b:.02,f:1.4}),W.skin);add(w,sc,...W.bone);add(w,hn,cone([s*1.15,.62,.32],[s*1.2,.9,.46],.05,{paint:hp}))}
  let pr=node(b,'t0',0,1.45,-1.3);const seg=[[.37,.3],[.3,.22],[.22,.15],[.15,.08],[.09,.03]];for(let i=0;i<5;i++){add(pr,sc,limb([[0,0,.12],[0,-.07,-.28],[0,-.1,-.66]],[seg[i][0],(seg[i][0]+seg[i][1])/2,seg[i][1]],{sides:11,n:.05,paint:up}));add(pr,hn,cone([0,seg[i][0]*.8,-.15],[0,seg[i][0]+.26-i*.03,-.42],.07-i*.008,{sides:5,paint:hp}));if(i<4)pr=node(pr,'t'+(i+1),0,-.1,-.6);else add(pr,mat('skin',{two:1}),...[-1,1].map(q=>limb([[0,-.1,-.55],[q*.2,-.08,-.78],[q*.03,-.06,-1.25]],[.03,.07,.008],{sides:7,paint:up})))}
  add(b,hn,...Array.from({length:8},(_,i)=>{const z=.95-i*.3,y=[2.42,2.47,2.4,2.38,2.36,2.33,2.24,2.05][i];return cone([0,y-.06,z],[0,y+.32-Math.abs(i-2)*.02,z-.24],.095,{sides:6,paint:hp})}));add(nk,hn,...[0,1,2].map(i=>cone([0,.45+i*.27,.02+i*.1],[0,.62+i*.28,-.2+i*.1],.06,{sides:5,paint:hp})));
  return n=>(t,mv,fly)=>{const f=Math.sin(t*(fly?6.5:1.6));for(const s of[-1,1]){const w=n['w'+s];w.rotation.set(0,fly?0:s*.95,s*(fly?f*.6:.55+f*.04));const st=mv&&!fly?Math.sin(t*7+(s>0?Math.PI:0))*.5:0;n['q'+s].rotation.x=fly?.7:st;n['r'+s].rotation.x=fly?.8:-st}for(let i=0;i<5;i++){n['t'+i].rotation.y=Math.sin(t*1.5-i*.6)*.17;n['t'+i].rotation.x=fly?-.02:(i<3?.06:-.1)}n.nk.rotation.x=(fly?.45:0)+Math.sin(t*1.1)*.05;n.hd.rotation.x=(fly?-.35:0)+Math.sin(t*1.1+1)*.07;n.hd.rotation.y=Math.sin(t*.55)*.3;n.jw.rotation.x=.06+Math.max(0,Math.sin(t*.8))*.12;b2(n).position.y=fly?-f*.18:Math.sin(t*1.6)*.02}}
};
const b2=n=>n._b;
/* one template per kind and color; copies share their shapes and surfaces */
function build(kind,color,b){const key=kind+color;let q=TPL[key];if(!q){const g=new T.Group();q=TPL[key]={g,an:MAKE[kind](g,color)}}const c=q.g.clone(),n={_b:b};c.traverse(o=>{if(o.name)n[o.name]=o});while(c.children.length)b.add(c.children[0]);return q.an(n)}
window.nkBeasts={init(t){T=t;return this},has:k=>!!MAKE[k],build,mat,blob,limb,cone,flat:c=>flat(c),merge,noise};
})();
