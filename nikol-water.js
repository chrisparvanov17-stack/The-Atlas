/* Rivers, bridges, jetties and boats of game 2. window.nkWater, `WA` in nikol-game.js.
   A land gets water in two ways: RIV (a river, written as z over x, so finding its distance costs almost nothing) and ISLE
   (a castle on an island: in the village inside a moat, in two lands inside the lake).
   lay(L) runs before the ground is built and cuts the river beds into L.H; done(L) runs after it and lifts L.H onto the bridges and
   jetties, so people, monsters, friends, cars and the camera all walk over them without knowing. L.H0 = the ground without bridges.
   Every road that crosses a river gets its bridge by itself. */
(()=>{'use strict';
let T,X,S=null;
const PI=Math.PI,hyp=Math.hypot,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},lin=c=>new T.Color(c).convertSRGBToLinear();
const RIV={
nature:{lv:-2,hw:6.5,kind:'wood',c:'#2a5a50',sky:'#a4c0b0',p:[[-290,66],[-250,60],[-130,20],[-60,-5],[-35,-35],[5,-80],[45,-125],[90,-170],[140,-230],[180,-290]]},
bel:{lv:-2,hw:6.5,kind:'stone',tint:'#b8a888',c:'#4f5f4a',p:[[-300,112],[-260,110],[-150,110],[-67,88],[-20,75],[60,110],[130,150],[200,170],[300,172]]},
math:{lv:-2,hw:6.5,kind:'stone',tint:'#a4acb8',c:'#2c4f74',p:[[-300,122],[-270,120],[-150,95],[-54,82],[20,70],[100,85],[180,60],[300,72]]},
hist:{lv:-2,hw:6.5,kind:'stone',tint:'#d6c096',c:'#3d7a72',p:[[-300,36],[-270,40],[-150,60],[-60,80],[0,80],[70,75],[100,70],[170,60],[200,100],[300,112]]}};
/* the castles on the water. r: the island; moat: the village has no lake there, so a ring of water is dug */
const ISLE={hub:()=>({x:0,z:-150,r:23,top:3.2,moat:1}),eng:L=>L.lake&&{x:L.lake.x,z:L.lake.z,r:12,top:2},geo:L=>L.lake&&{x:L.lake.x+10,z:L.lake.z-4,r:12,top:1.8}};

/* ---------- the ground ---------- */
/* a smooth line through the points: z and its slope at x */
function curve(p){return x=>{let i=0;while(i<p.length-2&&x>p[i+1][0])i++;const [x0,z0]=p[i],[x1,z1]=p[i+1],w=x1-x0,t=clamp((x-x0)/w,0,1),m=k=>{const a=p[Math.max(0,k-1)],b=p[Math.min(p.length-1,k+1)];return(b[1]-a[1])/(b[0]-a[0])*w},m0=m(i),m1=m(i+1),t2=t*t,t3=t2*t;return[(2*t3-3*t2+1)*z0+(t3-2*t2+t)*m0+(3*t2-2*t3)*z1+(t3-t2)*m1,((6*t2-6*t)*z0+(3*t2-4*t+1)*m0+(6*t-6*t2)*z1+(3*t2-2*t)*m1)/w]}}
/* one channel: s(x,z) = signed distance to its middle line */
function dig(H,c){return(x,z)=>{const h=H(x,z),d=Math.abs(c.s(x,z)),w=c.hw;if(d>w+14)return h;const b=lerp(h,Math.max(h,c.lv+.9),sm(w+14,w+7,d));return lerp(b,c.lv-3.1,sm(w+6.5,w*.35,d))}}
function lay(L){L.chan=[];L.decks=[];L.boats=[];L.jet=[];if(L.ld.cave||L.ld.my)return;
 const R=RIV[L.id];if(R){const f=curve(R.p);L.chan.push({lv:R.lv,hw:R.hw,f,R,s:(x,z)=>{const[q,k]=f(x);return(z-q)/Math.sqrt(1+k*k)}})}
 const I=ISLE[L.id]?.(L);if(I){L.isle=I;const H=L.H;
  if(I.moat){const p=L.portals.slice().sort((a,b)=>Math.abs(a.x)-Math.abs(b.x))[0];L.flats.push({x:I.x,z:I.z,r:40});L.paths.push([{x:p.x*.55,z:p.z*.55+4},{x:0,z:-62},{x:0,z:-88},{x:0,z:I.z+I.r-6}]);
   const rm=I.r+6;L.H=(x,z)=>{const h=H(x,z),d=hyp(x-I.x,z-I.z);return d<rm?lerp(h,I.top,sm(rm,rm-6,d)):h};L.chan.push({lv:-2,hw:4.6,ring:{x:I.x,z:I.z,r:rm},R:{kind:'stone',tint:'#a7a49c',c:'#2f5566'},s:(x,z)=>hyp(x-I.x,z-I.z)-rm})}
  else L.H=(x,z)=>{const h=H(x,z),d=hyp(x-I.x,z-I.z);return d<I.r+8?Math.max(h,lerp(-3.2,I.top,sm(I.r+7,I.r,d))):h}}
 for(const c of L.chan)L.H=dig(L.H,c);L.H0=L.H;
 if(L.id==='eng'&&I){/* the road to the castle in the lake */const v=L.village,a=Math.atan2(v.z-I.z,v.x-I.x),r=L.lake.r+9,e={x:I.x+Math.cos(a)*r,z:I.z+Math.sin(a)*r};L.paths.push([{x:v.x,z:v.z},e]);I.br=[e.x,e.z,I.x+Math.cos(a)*(I.r-1.5),I.z+Math.sin(a)*(I.r-1.5)];I.a=a}
 if(L.id==='hub')I.a=PI/2;if(L.id==='geo')I.a=Math.atan2(-I.z,-I.x)}
/* the water level at a place, or null where there is none to sail on */
function level(L,x,z){for(const c of L.chan||[])if(Math.abs(c.s(x,z))<c.hw+7)return c.lv;if(L.lake&&hyp(x-L.lake.x,z-L.lake.z)<L.lake.r+9)return -1.25;return L.W?.sea&&!L.W.cliff&&hyp(x,z)>150?L.W.sea.lv:null}
const near=(L,x,z,d)=>(L.chan||[]).some(c=>Math.abs(c.s(x,z))<c.hw+d)||!!L.isle&&hyp(x-L.isle.x,z-L.isle.z)<L.isle.r+(L.isle.moat?17:3);

/* ---------- bridges and jetties ---------- */
const loc=(d,x,z)=>{const a=x-d.x,b=z-d.z;return[a*d.s+b*d.c,a*d.c-b*d.s]};/* along, across */
const yOf=(d,u)=>{const t=u/d.hl;return lerp(d.y0,d.y1,(t+1)/2)+d.up*(1-t*t)};
function deckAt(L,x,z){for(const d of L.decks||[]){const[u,v]=loc(d,x,z);if(Math.abs(u)<=d.hl&&Math.abs(v)<=d.hw)return d}return null}
function deck(L,x0,z0,x1,z1,hw,o){const l=hyp(x1-x0,z1-z0),d=Object.assign({x:(x0+x1)/2,z:(z0+z1)/2,s:(x1-x0)/l,c:(z1-z0)/l,hl:l/2,hw,y0:L.H0(x0,z0)+.06,y1:L.H0(x1,z1)+.06,up:0},o);if(o.arch){const mid=(d.y0+d.y1)/2;d.up=Math.max(.7,o.lv+2.7-mid)}d.ry=Math.atan2(d.s,d.c);L.decks.push(d);return d}
const isRock=()=>!!window.nkRock?.ok?.();
const stone=(c,n=1.4)=>isRock()?window.nkRock.mat({wall:1,c,n,haze:.9}):window.nkLook.M.stone();
/* a wall whose upper edge follows the bridge, cut from one drawing and given its thickness */
function slab(pts,holes,w){const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));if(holes)holes.forEach(h=>s.holes.push(new T.Path(h.map(p=>new T.Vector2(...p)))));const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:10}),u=g.attributes.uv,q=g.attributes.position,N=g.attributes.normal;for(let i=0;i<u.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i);if(Math.abs(N.getZ(i))>.7)u.setXY(i,x*.25,y*.25);else if(Math.abs(N.getX(i))>.8)u.setXY(i,z*.25,y*.25);else u.setXY(i,x*.25,z*.25)}g.translate(0,0,-w/2);g.rotateY(-PI/2);return g}
function build(L,d){const NL=window.nkLook,b=NL.builder(),M=NL.M,n=Math.max(8,Math.round(d.hl*2/1.6)),at=i=>-d.hl+i/n*d.hl*2,g=new T.Group(),lv=d.lv;
 if(d.kind==='stone'){const st=stone(d.tint),dk=stone(d.tint,2.1),e=d.hl+1.2,top=[],low=lv-3.6;for(let i=0;i<=n;i++)top.push([at(i),yOf(d,at(i))-.04]);
  /* the body with one round opening over the water */const R=Math.min(d.hl*.6,7),y0=lv-3.5,cy=lv-.3,ch=yOf(d,0)-1.0-cy,hole=[];for(let i=0;i<=16;i++){const a=PI-i/16*PI;hole.push([Math.cos(a)*R,cy+Math.sin(a)*ch])}
  const body=[[-e,yOf(d,-d.hl)-.6],...top,[e,yOf(d,d.hl)-.6],[e,low],[R,low],...hole.slice().reverse(),[-R,low],[-e,low]];b.add(slab(body,null,d.hw*2),st);
  /* the ring of cut stones round the opening */for(let i=0;i<13;i++){const a=(i+.5)/13*PI;for(const k of[-1,1]){const tx=R*Math.sin(a),ty=ch*Math.cos(a),q=new T.BoxGeometry(hyp(tx,ty)*PI/13*1.02,.85,.24);b.add(q,dk,k*(d.hw+.06),cy+Math.sin(a)*(ch+.42),Math.cos(a)*(R+.42),0,PI/2,Math.atan2(ty,tx),0)}}
  for(const k of[-1,1]){const w=[...top.map(([u,y])=>[u,y-.1]),...top.slice().reverse().map(([u,y])=>[u,y+.95])],p=slab(w,null,.46);p.translate(k*(d.hw-.02),0,0);b.add(p,st);const c=slab([...top.map(([u,y])=>[u,y+.95]),...top.slice().reverse().map(([u,y])=>[u,y+1.13])],null,.66);c.translate(k*(d.hw-.02),0,0);b.add(c,dk);
   for(const q of[-1,1]){const y=yOf(d,q*d.hl);b.add(new T.BoxGeometry(.95,2.6,.95),dk,k*(d.hw+.02),y+.3,q*d.hl);b.add(new T.BoxGeometry(1.2,.22,1.2),st,k*(d.hw+.02),y+1.66,q*d.hl)}}
  /* the paving */for(let i=0;i<n;i++){const u=(at(i)+at(i+1))/2,l=d.hl*2/n,a=Math.atan2(yOf(d,at(i+1))-yOf(d,at(i)),l);b.box(d.hw*2-.4,.12,l*1.03,dk,0,yOf(d,u)-.05,u,-a,0,0,{t:4})}}
 else{const jt=d.kind==='jetty';for(let i=0,k=0;i<d.hl*2/.42;i++,k++){const u=-d.hl+(i+.5)*.42,a=Math.atan2(yOf(d,u+.2)-yOf(d,u-.2),.4),w=d.hw*2+(k*37%10)/40;b.box(w,.11,.38,M.plank(),(k*13%7-3)*.02,yOf(d,u)-.05,u,-a,(k*7%5-2)*.008,0,{t:2.4,swap:1})}
  const m=jt?Math.max(2,Math.round(d.hl/1.3)):6;for(const k of[-1,1])for(let i=0;i<m;i++){const u0=-d.hl+i/m*d.hl*2,u1=-d.hl+(i+1)/m*d.hl*2,y0=yOf(d,u0),y1=yOf(d,u1),l=hyp(u1-u0,y1-y0),a=Math.atan2(y1-y0,u1-u0);b.log(jt?.1:.2,l+.2,k*(d.hw-.25),(y0+y1)/2-.28,(u0+u1)/2,PI/2-a,0,0);
    if(!jt){b.log(.085,l+.1,k*d.hw,(y0+y1)/2+1.06,(u0+u1)/2,PI/2-a,0,0);b.log(.06,l+.1,k*d.hw,(y0+y1)/2+.58,(u0+u1)/2,PI/2-a,0,0)}}
  for(const k of[-1,1])for(let i=0;i<=m;i++){const u=-d.hl+i/m*d.hl*2,y=yOf(d,u),x=d.x+u*d.s+k*d.hw*d.c,z=d.z+u*d.c-k*d.hw*d.s,f=Math.min(L.H0(x,z),y)-.6,t=y+(jt?(i===m?.95:.35):1.22);b.log(jt?.11:.13,t-f,k*d.hw,(t+f)/2,u,0,0,0)}}
 g.add(b.done());g.position.set(d.x,0,d.z);g.rotation.y=d.ry;L.group.add(g);d.o=g;
 /* two lamps show the way over in the dark */if(d.kind!=='jetty')for(const q of[-1,1]){const k=q,y=yOf(d,q*d.hl)+(d.kind==='stone'?1.98:1.5),o=lamp();o.position.set(k*(d.hw+.02),y,q*d.hl);g.add(o)}else{const o=lamp();o.position.set(d.hw,yOf(d,d.hl)+1.12,d.hl);g.add(o)}
 return d}
let LG=null;function lamp(){if(!LG){const b=window.nkLook.builder(),M=window.nkLook.M;b.box(.3,.06,.3,M.iron(),0,-.2,0);b.box(.36,.07,.36,M.iron(),0,.24,0);b.add(new T.ConeGeometry(.24,.2,4),M.iron(),0,.36,0,0,PI/4,0);for(const x of[-1,1])for(const z of[-1,1])b.box(.035,.42,.035,M.iron(),x*.13,.02,z*.13);b.add(new T.BoxGeometry(.17,.3,.17),M.glow(),0,0,0);LG=b.done();LG.traverse(o=>{o.castShadow=false})}const o=LG.clone(),q=X.glow('#ffb35a',2.6);q.material.opacity=.55;o.add(q);return o}
/* where the roads cross the water */
function crossings(L){for(const c of L.chan)for(const p of L.paths)for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],l=hyp(b.x-a.x,b.z-a.z),n=Math.ceil(l);let s0=c.s(a.x,a.z);for(let k=1;k<=n;k++){const x=lerp(a.x,b.x,k/n),z=lerp(a.z,b.z,k/n),s=c.s(x,z);if((s<0)!==(s0<0)){const dx=(b.x-a.x)/l,dz=(b.z-a.z)/l,e=.5,nx=(c.s(x+e,z)-c.s(x-e,z)),nz=(c.s(x,z+e)-c.s(x,z-e)),sn=Math.max(.5,Math.abs(dx*nx+dz*nz)/(hyp(nx,nz)||1)),h=(c.hw+7.2)/sn;
   if(!L.decks.some(d=>hyp(d.x-x,d.z-z)<9&&Math.abs(d.s*dx+d.c*dz)>.8))deck(L,x-dx*h,z-dz*h,x+dx*h,z+dz*h,c.R.kind==='wood'?2.5:3.1,{arch:1,lv:c.lv,kind:c.R.kind,tint:c.R.tint,ch:c})}s0=s}}}
/* a jetty from dry ground into the water: walk along (dx,dz) from (x,z) until it is deep enough for a boat */
function jetty(L,x,z,dx,dz,lv){let a=null,q=0;for(;q<26;q+=.5){const h=L.H0(x+dx*q,z+dz*q);if(h<lv+1.25&&a===null)a=q;if(h<lv-1.3)break}if(a===null||q>=26||q-a>16)return null;a=Math.max(0,a-1);const e=q+2.6,x0=x+dx*a,z0=z+dz*a,x1=x+dx*e,z1=z+dz*e;
 if(L.decks.some(d=>hyp(d.x-(x0+x1)/2,d.z-(z0+z1)/2)<d.hl+4)||L.pathD(x0,z0)<3.2)return null;
 /* there has to be water to row in, not only a puddle at the end */let w=0;for(let i=0;i<24;i++)for(const r of[5,10])if(L.H0(x1+Math.sin(i*PI/12)*r,z1+Math.cos(i*PI/12)*r)<lv-.7)w++;if(w<20)return null;
 const d=deck(L,x0,z0,x1,z1,1.15,{kind:'jetty',lv});d.y1=lv+.85;d.y0=Math.max(d.y0,lv+.85);
 /* the boat lies beside its end */for(const k of[1,-1]){const bx=x1-dx*1.6+k*dz*2.3,bz=z1-dz*1.6-k*dx*2.3;if(L.H0(bx,bz)<lv-.9){L.boats.push({x:bx,z:bz,a:Math.atan2(dx,dz),lv});break}}L.jet.push(d);return d}
const clear=(L,x,z,r)=>L.col.every(c=>hyp(x-c.x,z-c.z)>c.r+r)&&L.flats.every(f=>hyp(x-f.x,z-f.z)>f.r+1);
function jetties(L){const I=L.isle,sp=L.spawn;
 for(const c of L.chan){if(c.ring){for(const a of[1.05,2.1])for(const o of[0,.2,-.2])if(jetty(L,c.ring.x+Math.cos(a+o)*(c.ring.r+13),c.ring.z+Math.sin(a+o)*(c.ring.r+13),-Math.cos(a+o),-Math.sin(a+o),c.lv))break;continue}
  const B=L.decks.filter(d=>d.ch===c).sort((a,b)=>hyp(a.x-sp.x,a.z-sp.z)-hyp(b.x-sp.x,b.z-sp.z));let n=0;for(const b of B){if(n>1)break;const sd=Math.sign(c.s(sp.x,sp.z))||1;find:for(let q=13;q<34;q+=3)for(const k of[1,-1]){const x=b.x+k*q,[z,m]=c.f(x),l=Math.sqrt(1+m*m),nx=-m/l*sd,nz=1/l*sd,r=c.hw+11,px=x+nx*r,pz=z+nz*r;if(clear(L,px,pz,1.5)&&jetty(L,px,pz,-nx,-nz,c.lv)){n++;break find}}}}
 if(L.id==='geo'){/* one for the lake with the old keep, one for the open sea */const k=L.lake,a0=Math.atan2(-k.z,-k.x);for(let i=0;i<120;i++){const a=a0+(i%2?1:-1)*i*.026,r=k.r+(i%3?12:16),x=k.x+Math.cos(a)*r,z=k.z+Math.sin(a)*r;if(clear(L,x,z,1)&&L.H0(x,z)<6&&jetty(L,x,z,-Math.cos(a),-Math.sin(a),-1.25))break}
  for(let i=0;i<80;i++){const a=2.5+(i%2?1:-1)*i*.02,x=Math.cos(a),z=Math.sin(a);let d=236;while(d>120&&L.H0(x*d,z*d)<.5)d-=2;d-=2;if(L.H0(x*d,z*d)<3&&clear(L,x*d,z*d,1.5)&&jetty(L,x*d,z*d,x,z,L.W.sea.lv))break}}
 if(L.id==='eng'){const k=L.lake;for(let i=1;i<60;i++){const a=I.a+(i%2?1:-1)*(.35+i*.03),r=k.r+14,x=k.x+Math.cos(a)*r,z=k.z+Math.sin(a)*r;if(clear(L,x,z,1.5)&&jetty(L,x,z,-Math.cos(a),-Math.sin(a),-1.25))break}}}

/* ---------- the running water ---------- */
function stream(L,c){const P=[];if(c.ring)for(let i=0;i<=96;i++){const a=i/96*2*PI;P.push([c.ring.x+Math.cos(a)*c.ring.r,c.ring.z+Math.sin(a)*c.ring.r,Math.cos(a),Math.sin(a)])}else for(let x=-285;x<=285;){const[z,m]=c.f(x),l=Math.sqrt(1+m*m);P.push([x,z,-m/l,1/l]);x+=3/l}
 const W=c.hw+6,K=10,n=P.length,pos=new Float32Array(n*(K+1)*3),uv=new Float32Array(n*(K+1)*2),dp=new Float32Array(n*(K+1)),ix=[];let s=0;P.forEach(([x,z,nx,nz],i)=>{if(i)s+=hyp(x-P[i-1][0],z-P[i-1][1]);for(let k=0;k<=K;k++){const v=(k/K*2-1)*W,j=i*(K+1)+k,px=x+nx*v,pz=z+nz*v;pos.set([px,c.lv,pz],j*3);uv.set([v,s],j*2);dp[j]=c.lv-L.H0(px,pz);if(i&&k){const a=j,b=j-1,d=j-K-1,e=j-K-2;if(c.ring)ix.push(a,e,b,a,d,e);else ix.push(a,b,e,a,e,d)}}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('dp',new T.BufferAttribute(dp,1));g.setIndex(ix);g.computeVertexNormals();
 const NS=window.nkScenery,sky=lin(c.R.sky||L.ld.sky[1]),m=new T.MeshStandardMaterial({color:lin(c.R.c),transparent:true,roughness:.14,side:T.DoubleSide,userData:{lin:1,gr:1}});NS.E.gr.value=NS.grit();
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,{uGr:NS.E.gr,uWt:NS.E.t,uSk:{value:sky}});q.vertexShader='attribute float dp;varying float vDp;varying vec2 vFl;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vDp=dp;vFl=uv;');
  q.fragmentShader='uniform sampler2D uGr;uniform float uWt;uniform vec3 uSk;varying float vDp;varying vec2 vFl;\n'+q.fragmentShader.replace('#include <normal_fragment_maps>',`if(vDp<-.25)discard;float mid=1.-clamp(abs(vFl.x)/9.,0.,1.);
/* painted water: long soft waves, clear at the bank, deep in the middle, a net of light on top and one clean line of foam */
#define RH(o) (texture2D(uGr,vec2(vFl.x*.030,vFl.y*.014-uWt*.020)+(o)*vec2(.030,.014),4.).r+.5*texture2D(uGr,vec2(vFl.x*.061+.3,vFl.y*.031-uWt*.034)+(o)*vec2(.061,.031),4.).r)
 float h0=RH(vec2(0.)),hx=RH(vec2(.6,0.))-h0,hz=RH(vec2(0.,.6))-h0;normal=normalize((viewMatrix*vec4(normalize(vec3(-hx*.9,1.,-hz*.9)),0.)).xyz);
 float fz=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.),dep=smoothstep(0.,2.2,vDp),near=1.-smoothstep(12.,55.,length(vViewPosition));
 vec3 wc=diffuseColor.rgb;wc=mix(wc*vec3(1.5,2.3,2.1)+vec3(.02,.10,.09),wc*vec3(.75,1.05,1.2),dep);wc=mix(wc,uSk,fz*.6);
 vec2 cp=vFl*vec2(.95,.62)+vec2(h0*3.2+hx*2.,h0*2.-uWt*.35),ci=floor(cp),cf=fract(cp);float d1=9.,d2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),k=fract(sin(vec2(dot(ci+g,vec2(127.1,311.7)),dot(ci+g,vec2(269.5,183.3))))*43758.5);float e=length(g+.5+.38*sin(uWt*.9+6.28*k)-cf);if(e<d1){d2=d1;d1=e;}else d2=min(d2,e);}
 wc+=vec3(.55,.75,.70)*(1.-smoothstep(.02,.09,d2-d1))*near*.24*(1.-dep*.45)*smoothstep(.62,.95,h0);
 float ln=vDp+(h0-.75)*.35+.04*sin(uWt*.8+vFl.y*.4);wc=mix(wc,vec3(.90,.97,.97),clamp(1.-smoothstep(.13,.17,ln)+.55*smoothstep(.30,.33,ln)*(1.-smoothstep(.37,.40,ln)),0.,.9));
 diffuseColor.rgb=wc;diffuseColor.a=clamp(mix(.62,.95,max(dep,fz)),0.,1.)*smoothstep(-.12,.1,vDp);`)};m.customProgramCacheKey=()=>'nkriver2';
 const o=new T.Mesh(g,m);o.receiveShadow=true;o.name='river';L.group.add(o);
 /* stones and reeds along the banks */const r=X.rng(L.id.length*977+13),Q=X.q(),R=[];
 L.group.add(NS.stones([150,100,60,24][Q]||30,()=>{const[x,z,nx,nz]=P[r()*n|0],v=(r()<.5?-1:1)*(c.hw+(r()*7-2.5)),px=x+nx*v,pz=z+nz*v;return L.pathD(px,pz)>4?{x:px,z:pz,y:L.H0(px,pz),s:.25+Math.pow(r(),3)*1.3,a:r()}:null},Q));
 for(let i=0;i<[520,340,190,70][Q];i++){const k=Math.floor(r()*n),[x,z,nx,nz]=P[k],v=(r()<.5?-1:1)*(c.hw+r()*3.4),px=x+nx*v+(r()-.5)*2,pz=z+nz*v+(r()-.5)*2,h=L.H0(px,pz);if(h<c.lv+.7&&h>c.lv-.8&&L.pathD(px,pz)>5&&Math.sin(px*.21)+Math.cos(pz*.17)>-.3)R.push([px,h,pz,1.1+r()*1.1,r()*7])}
 if(R.length){const g=new T.BufferGeometry(),p=[],u=[];for(let b=0;b<7;b++){const a=b*2.4,d=.1+b*.05,x=Math.cos(a)*d,z=Math.sin(a)*d,w=.035,h=.7+(b*37%10)*.05,lx=Math.cos(a)*.22,lz=Math.sin(a)*.22,sx=-Math.sin(a)*w,sz=Math.cos(a)*w;p.push(x-sx,-.3,z-sz,x+sx,-.3,z+sz,x+lx,h,z+lz);u.push(0,0,1,0,.5,1)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();const st={bel:'#8a6a34',hist:'#7d7a3c',math:'#4f6470'}[L.id]||'#5d6f36',I=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:lin(st),roughness:.9,side:T.DoubleSide,userData:{lin:1}}),R.length),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();R.forEach(([x,y,z,s,a],i)=>I.setMatrixAt(i,m4.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(0,a,0)),new T.Vector3(s,s,s))));I.frustumCulled=false;L.group.add(I)}}

/* ---------- the boat ---------- */
let BG=null;
function hull(){if(BG)return BG;const NL=window.nkLook,M=NL.M,b=NL.builder(),N=16,K=10,ln=2.5,p=[],u=[],ix=[];const wd=t=>.92*Math.pow(1-Math.pow(Math.abs(t),2.7),.62)*(t<0?1-.12*t*t:1),kl=t=>-.38+.42*Math.pow(Math.abs(t),3.2),tp=t=>.36+.36*t*t*(t>0?1.15:.7);
 for(let s=0;s<2;s++)for(let i=0;i<=N;i++)for(let k=0;k<=K;k++){const t=i/N*2-1,a=k/K*2-1,w=wd(t)*(s?.93:1),y0=kl(t)+(s?.06:0),y=lerp(y0,tp(t),Math.pow(Math.abs(a),1.9)),x=Math.sign(a)*Math.pow(Math.abs(a),.72)*w;p.push(x,y,t*ln*(s?.98:1));u.push(t*1.4,a*.6+.5)}
 for(let s=0;s<2;s++)for(let i=0;i<N;i++)for(let k=0;k<K;k++){const o=s*(N+1)*(K+1),a=o+i*(K+1)+k,q=a+1,c=a+K+1,d=c+1;s?ix.push(a,c,q,q,c,d):ix.push(a,q,c,q,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();b.add(g,M.plank());
 for(let i=0;i<N;i++)for(const k of[-1,1]){const t0=i/N*2-1,t1=(i+1)/N*2-1,x0=k*wd(t0),x1=k*wd(t1),z0=t0*ln,z1=t1*ln,l=hyp(x1-x0,z1-z0,tp(t1)-tp(t0));b.box(.09,.09,l+.04,M.log(),(x0+x1)/2,(tp(t0)+tp(t1))/2,(z0+z1)/2,-Math.asin((tp(t1)-tp(t0))/l),Math.atan2(x1-x0,z1-z0),0)}
 for(const z of[-1.35,-.25,1.25])b.box(1.66*Math.pow(1-Math.pow(Math.abs(z)/ln,2.7),.62),.07,.34,M.plank(),0,.14,z);b.box(.9,.04,3,M.plank(),0,-.26,0);b.log(.05,.9,0,.95,2.28,0,0,0);
 return BG=b.done()}
let OG=null;function oar(){if(!OG){const b=window.nkLook.builder(),M=window.nkLook.M;b.log(.035,2.6,.75,0,0,0,0,PI/2);b.box(.62,.03,.2,M.plank(),2.2,0,0);OG=b.done()}return OG.clone()}
function boatMesh(){const g=new T.Group(),b=new T.Group();b.add(hull().clone());g.add(b);const O=[];for(const k of[1,-1]){const h=new T.Group();h.position.set(k*.86,.44,.18);h.rotation.y=k>0?0:PI;const o=oar();h.add(o);b.add(h);O.push(h);rest(h,k)}const l=lamp();l.scale.setScalar(.8);l.position.set(0,1.3,2.28);b.add(l);g.userData={b,O};
 const wk=new T.Mesh(new T.PlaneGeometry(3.4,7),new T.MeshBasicMaterial({map:wakeTex(),transparent:true,opacity:0,depthWrite:false,color:lin('#dfeeee')}));wk.rotation.x=-PI/2;wk.position.set(0,-.02,-3.6);wk.renderOrder=2;g.add(wk);g.userData.wk=wk;return g}
const rest=(h,k)=>{h.rotation.set(0,k>0?1.25:PI-1.25,0);h.rotation.z=.12};
let WT=null;function wakeTex(){if(WT)return WT;const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');for(let i=0;i<900;i++){const t=Math.random(),w=8+t*50,k=Math.random()<.7?(Math.random()<.5?-1:1)*(w+(Math.random()-.5)*10):(Math.random()-.5)*w*1.4;x.fillStyle=`rgba(255,255,255,${(.5*(1-t)*(1-t)+.02).toFixed(3)})`;x.beginPath();x.arc(64+k,t*250,1+Math.random()*3*(1-t*.4),0,7);x.fill()}WT=new T.CanvasTexture(c);return WT}
function done(L){if(L.isle?.br){const[a,b,c,d]=L.isle.br;deck(L,a,b,c,d,3.1,{arch:1,lv:-1.25,kind:'stone',tint:'#9aa0a6'})}crossings(L);
 const H=L.H0||(L.H0=L.H);if(!L.decks.length&&!L.chan.length&&!L.isle)return;L.chan.forEach(c=>stream(L,c));if(L.chan.length)L.anim.push(dt=>{window.nkScenery.E.t.value+=dt*(L.lake?0:1)});
 L.H=(x,z)=>{const h=H(x,z);for(const d of L.decks){const a=x-d.x,b=z-d.z;if(Math.abs(a)>d.hl+4||Math.abs(b)>d.hl+4)continue;const u=a*d.s+b*d.c,v=a*d.c-b*d.s;if(Math.abs(u)<=d.hl&&Math.abs(v)<=d.hw)return Math.max(h,yOf(d,u))}return h};
 /* nothing may stand on the road over the bridge */L.decks.forEach(d=>build(L,d))}
/* the jetties come last, when houses, trees and stones have their places */
function finish(L){if(!L.H0||L.ld.cave||L.ld.my||!(L.chan.length||L.isle))return;const n=L.decks.length;jetties(L);L.decks.slice(n).forEach(d=>build(L,d));
 L.boats.forEach(b=>{b.o=boatMesh();b.o.position.set(b.x,b.lv+.1,b.z);b.o.rotation.y=b.a;b.ph=b.x;L.group.add(b.o)})}

/* ---------- walking ---------- */
/* true when a step would lead into deep water or over the edge of a bridge */
function block(L,p,x,z){const h=L.H(x,z);if(L.lake&&h<-1.6)return true;if(!L.H0)return false;if(L.chan.length&&h<-2.75&&L.chan.some(c=>Math.abs(c.s(x,z))<c.hw+7&&h<c.lv-.75))return true;
 if(L.decks.length){const a=deckAt(L,p.x,p.z),b=deckAt(L,x,z);if(a!==b&&Math.abs(h-L.H(p.x,p.z))>.85)return true}return false}
const wet=(L,x,z)=>!!L.chan?.length&&L.chan.some(c=>Math.abs(c.s(x,z))<c.hw+7&&L.H(x,z)<c.lv+.1);

/* ---------- riding ---------- */
const on=()=>!!S;
function landing(L){if(!S)return null;const p=S.b;let best=null,bd=9;const lim=X.lim;for(let r=2;r<6.2;r+=.7)for(let i=0;i<20;i++){const a=i/20*2*PI,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,d=deckAt(L,x,z),h=L.H(x,z);if(h<p.lv+.05||h>p.lv+(d?1.6:2.4)||hyp(x,z)>lim(L,x,z)-1||L.col.some(c=>hyp(x-c.x,z-c.z)<c.r+.6))continue;const q=r-(d?.8:0);if(q<bd){bd=q;best={x,z}}}/* back to where you got in is always allowed */if(!best&&hyp(p.x-S.x,p.z-S.z)<5)best={x:S.x,z:S.z};return best}
function board(b){const G=X.G();if(S||!b||G.battleCam)return;S={b,v:0,ph:0,L:G.L,x:G.me.o.position.x,z:G.me.o.position.z};if(G.mountO){G.scene.remove(G.mountO);G.mountO=null;S.mt=1}b.used=1;G.move=null;G.yaw=b.a+PI;G.camP=null;X.snd('splash');X.play(G.me,G.me.acts?.sit?'sit':'idle');if(!X.g2().boatTip){X.g2().boatTip=1;X.save();X.toast('🛶 Напред и назад гребеш, наляво и надясно завиваш. Приближи се до брега, за да слезеш.',6500)}}
function leave(){const G=X.G(),q=S&&landing(G.L);if(!q)return;const s=S;S=null;G.me.o.position.set(q.x,G.L.H(q.x,q.z),q.z);G.me.o.rotation.set(0,G.me.o.rotation.y,0);G.jy=0;G.vy=0;s.b.o.userData.O.forEach((h,i)=>rest(h,i?-1:1));s.b.o.userData.wk.material.opacity=0;X.play(G.me,'idle');X.snd('splash');if(s.mt)X.mount()}
const act=t=>S?leave():board(t.b);
const word=()=>S?'🛶 Слез на брега':'🛶 Качи се в лодката';
function nearest(L,p,chk){for(const b of L.boats||[])if(b.o)chk(hyp(p.x-b.x,p.z-b.z)-3.6,{kind:'boat',b})}
const aboard=L=>landing(L)?{kind:'boat'}:null;
/* the place under the keel: deep, no bridge too low above, not out of the land */
function sails(L,x,z,lv){if(level(L,x,z)!==lv||L.H0(x,z)>lv-.62)return false;const R=hyp(x,z);if(L.W?.sea?R>X.edge(L.W,x,z)+62:R>250)return false;const d=deckAt(L,x,z);if(d&&yOf(d,loc(d,x,z)[0])<lv+2.1)return false;return!L.col.some(c=>hyp(x-c.x,z-c.z)<c.r+.8)}
function row(dt){const G=X.G();if(!S||!G)return;if(S.L!==G.L){S=null;return}const b=S.b,L=G.L,k=G.keys;if(G.mountO){G.scene.remove(G.mountO);G.mountO=null;S.mt=1}
 const f=G.busy?0:clamp((k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0)-G.joy.y,-1,1),r=G.busy?0:clamp((k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0)+G.joy.x,-1,1),fast=k.shift||hyp(G.joy.x,G.joy.y)>.85;
 S.v+=((f>0?(fast?9.5:7):3)*f-S.v)*Math.min(1,dt*(f?.9:.55));S.tr=(S.tr||0)+(r-(S.tr||0))*Math.min(1,dt*3);b.a-=S.tr*dt*(.55+.5*Math.min(1,Math.abs(S.v)/4))*(S.v<-.3?-1:1);
 const s=Math.sin(b.a),c=Math.cos(b.a),q=Math.sign(S.v)*1.9,nx=b.x+s*S.v*dt,nz=b.z+c*S.v*dt;if(sails(L,nx+s*q,nz+c*q,b.lv)&&sails(L,nx,nz,b.lv)){b.x=nx;b.z=nz}else{/* slide along the bank */const g=(a)=>sails(L,b.x+Math.sin(a)*2.6,b.z+Math.cos(a)*2.6,b.lv),l=g(b.a+.5),t=g(b.a-.5);if(Math.abs(S.v)>1&&f>0&&l!==t)b.a+=(l?1:-1)*dt*1.3;S.v*=Math.exp(-dt*7);const mx=b.x+s*S.v*dt,mz=b.z;if(sails(L,mx,mz,b.lv))b.x=mx;else if(sails(L,b.x,b.z+c*S.v*dt,b.lv))b.z+=c*S.v*dt}
 const mv=Math.abs(S.v),was=Math.sin(S.ph);S.ph+=dt*(mv>.4||f?2.2+mv*.16:0);if((mv>.4||f)&&was<.2&&Math.sin(S.ph)>=.2)X.snd('oar');b.o.userData.O.forEach((h,i)=>{const e=i?-1:1,w=Math.min(1,mv/2+Math.abs(f)+Math.abs(r));h.rotation.set(0,(i?PI:0)-e*Math.cos(S.ph)*.5*w,0);h.rotation.z=-.22-Math.sin(S.ph)*.2*w});
 const wk=b.o.userData.wk.material;wk.opacity+=(clamp(mv/9,0,.75)-wk.opacity)*Math.min(1,dt*3);
 const me=G.me.o;me.position.x=b.x-s*.25;me.position.z=b.z-c*.25;me.rotation.y=b.a;G.jy=0;G.vy=0;G.calmT=performance.now()+1500;if(!G.busy&&G.me.name!=='sit'&&G.me.acts?.sit)X.play(G.me,'sit');
 if(!X.fpv()&&!X.drag()){let d=b.a+PI-G.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));G.yaw+=d*Math.min(1,dt*1.6*Math.min(1,mv/3))}else if(X.fpv())G.yaw-=S.tr*dt*(.55+.5*Math.min(1,mv/4))}
const y=()=>S?S.b.lv+.1+(S.b.o.position.y-S.b.lv-.1)+(X.G().me.acts?.sit?.12:-.2):null;
const PR=new Map();
function tick(L,dt){const t=performance.now()/1000;for(const b of L.boats||[]){if(!b.o)continue;const o=b.o,mine=S?.b===b;o.position.set(b.x,b.lv+.12+Math.sin(t*1.3+b.ph)*.035,b.z);o.rotation.y=b.a;o.userData.b.rotation.set(Math.sin(t*1.1+b.ph)*.018-(mine?S.v*.006:0),0,Math.sin(t*.9+b.ph)*.03+(mine?(S.tr||0)*S.v*.012:0));if(b.gone){/* a friend took it */o.visible=mine}}
 /* friends in boats */const G=X.G(),seen=new Set();for(const[k,o]of G.others||[]){if(!o.r||!o.a?.bt)continue;seen.add(k);let m=PR.get(k);if(!m||m.L!==L){m&&G.scene.remove(m.o);m={o:boatMesh(),L};G.scene.add(m.o);PR.set(k,m)}const p=o.r.o.position,lv=level(L,p.x,p.z);m.o.position.set(p.x,(lv??p.y)+.12,p.z);m.o.rotation.y=o.r.o.rotation.y;m.o.userData.O.forEach((h,i)=>{h.rotation.set(0,(i?PI:0)-(i?-1:1)*Math.cos(t*2.6)*.4,0);h.rotation.z=-.22-Math.sin(t*2.6)*.18})}for(const[k,m]of PR)if(!seen.has(k)){G.scene.remove(m.o);PR.delete(k)}}
window.nkWater={init(t,x){T=t;X=x;return this},lay,done,finish,near,wet,block,on,row,y,tick,nearest,aboard,act,word,wire:()=>S?{bt:1,y:+(y()-S.L.H(S.b.x,S.b.z)).toFixed(2)}:null,reset:()=>{S=null},level,_:{board,leave,s:()=>S,deckAt,landing,sails},lamp};
})();
