/* Game 2: the scenes of the story. A scene is a list of beats; every beat has its words, its camera and what moves.
   The first one is the grey evening: lantern night on a roof with Искрица, and the figure that takes the colours away.
   The second one is the first light: the first rune gives the village its colours back.
   The third one is the light on the shore: the lighthouse of geography brings a ship home, and a memory wakes up.
   The fourth one is the tree without a name: the forest gets its light back, and two children plant a tree.
   The fifth one is the truth: on the icy bay (nikol-bay.js) the player shows Боян a stone and asks who the girl is.
   It only shows things: lessons, rewards and progress stay in nikol-game.js. window.nkStory */
(()=>{'use strict';
let T,X,B,S=null;
const V=(x,y,z)=>new T.Vector3(x,y,z),lin=c=>new T.Color(c).convertSRGBToLinear();
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),io=k=>k*k*(3-2*k),seg=(t,a,b)=>io(cl((t-a)/(b-a))),mix=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2;
const snd=k=>{try{window.nkSound?.small(k)}catch(e){}},rnd=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const turn=(a,b,k)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+d*k};
const own=(o,x={})=>{const m=new T.MeshStandardMaterial(o);Object.assign(m.userData,{lin:1},x);return m};

/* ---------- Забравата: a cloak that is far too big, and mist where a face should be ---------- */
function forgetting(){const {limb,blob,merge,noise}=B,o=new T.Group(),b=new T.Group();o.add(b);const U={t:{value:0},dis:{value:0},go:{value:0}},H=2.62;
 const dark=lin('#0b0b12'),a=lin('#7a7d94'),l=lin('#c8ccde'),c=new T.Color(),paint=(x,y,z,nx,ny,nz)=>c.copy(dark).lerp(a,cl(.35+noise(x*5,y*1.2,z*5)*.7)).lerp(l,cl(.5-y*.32)*.55);
 const cloth=(s)=>{const m=own({vertexColors:true,roughness:1,side:T.DoubleSide});m.onBeforeCompile=q=>{q.uniforms.sT=U.t;q.uniforms.sD=U.dis;q.uniforms.sG=U.go;
   q.vertexShader='uniform float sT,sG;varying vec3 vS;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvS=position;{float k=clamp(1.-position.y/${H.toFixed(2)},0.,1.);k*=k*${s.toFixed(2)};transformed.x+=(sin(sT*1.3+position.y*2.4+position.z*1.5)*.13+sin(sT*2.9+position.x*4.)*.04)*k;transformed.z+=(sin(sT*1.1+position.y*2.+position.x*2.)*.12-sG*.75)*k;}`);
   q.fragmentShader=`uniform float sD;varying vec3 vS;float sh(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}float sn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sh(i),sh(i+vec3(1,0,0)),f.x),mix(sh(i+vec3(0,1,0)),sh(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh(i+vec3(0,0,1)),sh(i+vec3(1,0,1)),f.x),mix(sh(i+vec3(0,1,1)),sh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(sD>0.){float g=sn(vS*3.4)*.7+sn(vS*9.)*.3;if(g<sD*1.08)discard;diffuseColor.rgb+=vec3(.5,.55,.7)*(1.-smoothstep(sD*1.08,sD*1.08+.09,g));}')};m.customProgramCacheKey=()=>'zab'+s;return m};
 /* the cloak: a ring of folds that opens towards the ground and drags behind */
 const robe=(R,y0,y1,f,drag,seed)=>{const N=120,M=26,P=[],C=[],I=[];for(let j=0;j<=M;j++){const v=j/M;for(let i=0;i<=N;i++){const q=i/N*TAU,k=Math.pow(1-v,1.3),r=R(v)*(1+(.13*Math.sin(q*9+2.2*Math.sin(q*2+seed))+.05*Math.sin(q*19+seed*3))*(f+k)),y=y0+(y1-y0)*v+(j?0:(noise(Math.cos(q)*3+seed,0,Math.sin(q)*3)-.3)*.26),x=Math.sin(q)*r,z=Math.cos(q)*r*.86-drag*k*k*(.5-.5*Math.cos(q));P.push(x,y,z);const s=Math.sin(q*9+2.2*Math.sin(q*2+seed));paint(x,y,z);c.multiplyScalar(.62+.38*s);C.push(c.r,c.g,c.b)}}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;I.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g};
 const add=(p,g,m)=>{const e=new T.Mesh(g,m);e.castShadow=true;e.receiveShadow=true;e.frustumCulled=false;p.add(e);return e},M1=cloth(1),M2=cloth(.35);
 add(b,robe(v=>mix(1.02,.3,Math.pow(v,.62)),.02,H-.02,.25,1.5,1),M1);add(b,robe(v=>mix(.62,.2,Math.pow(v,.8)),1.62,H+.04,.35,.1,4),M2);
 /* the hood falls forward over nothing */
 const hd=new T.Group();hd.position.set(0,H+.18,.02);b.add(hd);const hole=lin('#030306'),deep=(x,y,z)=>{const r=Math.hypot(x/.25,(y+.02)/.34);return z>-.27&&r<1.02?c.copy(hole):paint(x,y+H,z)};
 add(hd,merge([blob([.37,.47,.42],{d:26,n:.05,f:1.7,seed:2,sh:(v,x,y,z)=>{const r=Math.hypot(x/.68,(y+.04)/.74);if(z>0&&r<1)v.z=mix(-.16,v.z,Math.pow(r,5));if(y>.45){v.z-=(y-.45)*.34;v.y+=(y-.45)*.16}if(y<-.5)v.multiplyScalar(1.04)},paint:deep})]),M2);
 const night=new T.Mesh(new T.SphereGeometry(1,24,18),new T.MeshBasicMaterial({color:'#05060a',fog:false}));night.scale.set(.27,.36,.13);night.position.set(0,-.03,.05);hd.add(night);
 const mist=[];for(let i=0;i<7;i++){const m=X.glow(i%3?'#aab4d2':'#dfe6fa',.62-i*.03);m.material.opacity=.2;m.material.fog=false;hd.add(m);mist.push(m)}
 const hem=[];for(let i=0;i<9;i++){const m=X.glow('#9aa3bf',1.9);m.material.opacity=.13;b.add(m);hem.push(m)}
 /* sleeves that hide the hands */
 const arm={};for(const s of[-1,1]){const g=new T.Group();g.position.set(s*.3,H-.34,0);b.add(g);arm[s]=g;add(g,limb([[0,.08,0],[s*.16,-.26,.05],[s*.17,-.66,.13],[s*.1,-1.12,.24]],[.15,.16,.19,.21],{sides:16,seg:18,n:.12,seed:s+3,paint:(x,y,z)=>y<-1.06?c.copy(dark).lerp(a,.3):paint(x,y+H,z)}),M2)}
 /* a long braid slips out of the hood; it is seen only later in the story */
 const br=new T.Group();br.visible=false;hd.add(br);{const k=lin('#8d7a63'),k2=lin('#6b5a48'),g=[];for(let i=0;i<8;i++)g.push(blob([.088-i*.005,.1,.075-i*.004],{d:8,n:.12,seed:i,at:[.23+Math.sin(i*1.9)*.022,-.3-i*.135,.27+i*.012],paint:(x,y,z)=>c.copy(k2).lerp(k,cl(.4+Math.sin(y*46+x*22)*.6))}));g.push(blob([.075,.05,.07],{d:6,n:.1,at:[.23,-1.36,.36],paint:()=>c.copy(lin('#5b93ee'))}),blob([.05,.13,.045],{d:6,n:.2,at:[.23,-1.48,.37],paint:()=>c.copy(k)}));add(br,merge(g),M2)}
 return {o,b,hd,arm,U,br,h:0,go:0,lift:0,tick(dt,t){U.t.value=t;U.go.value+=(this.go-U.go.value)*Math.min(1,dt*2.4);const d=1-U.dis.value;b.position.y=.05+Math.sin(t*1.1)*.05;b.rotation.x=U.go.value*.09;hd.rotation.z=Math.sin(t*.7)*.05;hd.rotation.x=.1+Math.sin(t*.9)*.03;this.h+=(this.lift-this.h)*Math.min(1,dt*3);arm[1].rotation.set(-this.h*1.08+Math.sin(t*.8)*.04,0,-this.h*.2);arm[-1].rotation.x=Math.sin(t*.8+1)*.05;
  night.visible=U.dis.value<.35;mist.forEach((m,i)=>{const q=t*(.5+i*.07)+i*.9;m.position.set(Math.sin(q)*.12,-.03+Math.cos(q*.8)*.17,.27+Math.sin(q*1.3)*.05);m.material.opacity=(.3+.12*Math.sin(q*1.7))*d});
  hem.forEach((m,i)=>{const q=i/9*TAU+t*.12,r=.85+.3*Math.sin(t*.5+i*2);m.position.set(Math.sin(q)*r,.2+.1*Math.sin(t*.8+i),Math.cos(q)*r-.35*U.go.value);m.scale.setScalar(1.9+U.dis.value*3.4);m.material.opacity=(.12+.03*Math.sin(t+i*1.4))*(1+U.dis.value*2.2*(1-U.dis.value)*2)*(U.dis.value>.98?0:1)})}}}

/* ---------- lantern night: a hundred paper lanterns and a very big Moon ---------- */
const N=100;
function lanterns(at,far,H){const p=[[.2,0],[.27,.02],[.36,.34],[.4,.62],[.34,.86],[.16,.93],[0,.93]].map(q=>new T.Vector2(q[0],q[1])),g=new T.LatheGeometry(p,10),y=g.attributes.position,C=[];for(let i=0;i<y.count;i++){const k=1-y.getY(i)/.93;C.push(1.5+k*2.4,.52+k*1.35,.12+k*.55)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));
 const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),N);m.frustumCulled=false;const P=new Float32Array(N*3),A=new Float32Array(N),L=[];
 for(let i=0;i<N;i++){const near=i<16,r=near?6+rnd(i,2)*17:14+Math.sqrt(rnd(i,3))*62,q=rnd(i,4)*TAU,x=at.x+Math.sin(q)*r+(near?0:far.x*32),z=at.z+Math.cos(q)*r+(near?0:far.z*32);L.push({x:Math.hypot(x+16,z-16)<9?x+13:x,z:Math.hypot(x+16,z-16)<9?z-13:z,g:H(x,z),y:near?2+rnd(i,5)*9:3+rnd(i,5)*27,v:.22+rnd(i,6)*.3,s:.85+rnd(i,7)*.5,q:rnd(i,8)*9,off:1e9,b:1,fall:0});m.setColorAt(i,new T.Color(1,1,1))}
 const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(P,3));pg.setAttribute('al',new T.BufferAttribute(A,1));
 const pt=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{h:{value:600}},vertexShader:'attribute float al;uniform float h;varying float a;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(260.,3.6*h/max(1.,-q.z));a=al;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=max(0.,1.-d);gl_FragColor=vec4(vec3(1.,.5,.16)*k*k*k*a*.62,1.);}'}));pt.frustumCulled=false;
 const o=new T.Group();o.add(m,pt);const D=new T.Object3D(),c=new T.Color();
 return {o,L,pt,eye:null,tick(dt,t,wind){const E=this.eye;for(let i=0;i<N;i++){const l=L[i],on=t<l.off,k=on?1:0;l.b+=(k-l.b)*Math.min(1,dt*7);if(!on&&!l.done){l.done=1;if(i%4===0)snd('puff')}l.fall+=((on?0:1)-l.fall)*dt*.9;l.y+=(l.v*wind*(1-l.fall)-2.6*l.fall)*dt;if(l.y<.2)l.y=.2;const w=Math.sin(t*.5+l.q)*.9*wind,x=l.x+w,z=l.z+Math.cos(t*.4+l.q)*.7*wind,y=l.g+l.y,f=1+.09*Math.sin(t*7+l.q*5)*k;D.position.set(x,y,z);D.rotation.set(Math.sin(t*.8+l.q)*.09+l.fall*.3,l.q,Math.cos(t*.7+l.q)*.09);const near=E?cl((Math.hypot(x-E.x,y-E.y,z-E.z)-3.5)/2.5):1;D.scale.setScalar(Math.max(.001,l.s*near*(1-.35*l.fall)));D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,c.setScalar(.13+l.b*f*.87));P[i*3]=x;P[i*3+1]=y+.4*l.s;P[i*3+2]=z;A[i]=l.b*f*near}m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;pg.attributes.position.needsUpdate=pg.attributes.al.needsUpdate=true}}}
/* your own lantern: Искрица wrote your name on it, and later the letters go out one by one. show(k) = how many letters are left */
function mine(name){const g=new T.Group(),q=[[.2,0],[.27,.02],[.36,.34],[.4,.62],[.34,.86],[.16,.93],[0,.93]].map(a=>new T.Vector2(a[0],a[1])),pc=document.createElement('canvas'),px=(pc.width=8,pc.height=128,pc.getContext('2d')),c=document.createElement('canvas');c.width=512;c.height=176;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;
 /* thin paper on bamboo rings, brighter near the flame */
 const pg=px.createLinearGradient(0,0,0,128);pg.addColorStop(0,'#b98a55');pg.addColorStop(.45,'#f0d9ae');pg.addColorStop(1,'#fff3d2');px.fillStyle=pg;px.fillRect(0,0,8,128);px.fillStyle='rgba(120,80,40,.07)';for(let i=1;i<7;i++)px.fillRect(0,i*19,8,1);const pt=new T.CanvasTexture(pc);pt.encoding=T.sRGBEncoding;const paper=own({map:pt,roughness:.95,side:T.DoubleSide,emissive:new T.Color(0,0,0),emissiveMap:pt});
 const ink=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),geo=new T.CylinderGeometry(.402,.392,.3,20,1,true,-1.15,2.3);g.add(new T.Mesh(new T.LatheGeometry(new T.SplineCurve(q.slice(1,6)).getPoints(18).concat(q[6]),26),paper));for(const a of[0,Math.PI]){const m=new T.Mesh(geo,ink);m.position.y=.52;m.rotation.y=a;m.renderOrder=2;g.add(m)}
 const fl=X.glow('#ffb45a',2.6);fl.position.y=.45;g.add(fl);const L=[...name];let z=150;x.textBaseline='middle';const font=()=>{x.font=`700 ${z}px Philosopher,Georgia,serif`};font();while(x.measureText(name).width>350&&z>40){z-=6;font()}let was=-1;
 return {o:g,n:L.length,lit:0,paper,/* hot: the last letters burn like embers on dark paper */hot:0,show(k){const v=Math.round(k*12)+(this.hot?1000:0);if(v===was)return;was=v;x.clearRect(0,0,512,176);font();let w=(512-x.measureText(name).width)/2;L.forEach((l,i)=>{const a=cl(k-i);const lw=x.measureText(l).width;if(a>0){x.save();x.globalAlpha=a;x.fillStyle=this.hot?'#ffc25a':'#3a1606';if(this.hot){x.shadowColor='#ff7a1c';x.shadowBlur=26}x.translate(w+lw/2,88+(rnd(i,3)-.5)*20);x.rotate((rnd(i,5)-.5)*(i===1?.5:.22));x.textAlign='center';x.fillText(l,0,0);if(this.hot)x.fillText(l,0,0);x.restore()}w+=lw});t.needsUpdate=true},
  tick(t){const f=this.lit*(1+.05*Math.sin(t*8)+.03*Math.sin(t*17)),k=1-this.lit*.6;paper.color.setRGB(k,k,k);paper.emissive.setRGB(1.5*f,.72*f,.24*f);fl.material.opacity=f*.34}}}
function moonTex(){const s=512,c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),m=s/2;let g=x.createRadialGradient(m-40,m-50,30,m,m,m);g.addColorStop(0,'#fffdf2');g.addColorStop(.7,'#fbeecb');g.addColorStop(1,'#e9cf9c');x.fillStyle=g;x.beginPath();x.arc(m,m,m-3,0,7);x.fill();x.save();x.clip();for(let i=0;i<46;i++){const a=rnd(i,1)*7,r=Math.sqrt(rnd(i,2))*m*.92,q=(i<9?46:14)*(.5+rnd(i,3)),px=m+Math.cos(a)*r,py=m+Math.sin(a)*r;g=x.createRadialGradient(px,py,0,px,py,q);g.addColorStop(0,`rgba(176,148,110,${i<9?.3:.2})`);g.addColorStop(.75,'rgba(176,148,110,.12)');g.addColorStop(1,'rgba(176,148,110,0)');x.fillStyle=g;x.fillRect(px-q,py-q,q*2,q*2)}x.restore();const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function moon(){const o=new T.Group(),d=new T.Mesh(new T.CircleGeometry(27,64),new T.MeshBasicMaterial({map:moonTex(),transparent:true,fog:false,depthWrite:false,color:new T.Color(1.35,1.3,1.18)})),h=X.glow('#ffe2a0',150);h.material.opacity=.36;h.material.fog=false;h.position.z=-1;h.renderOrder=-2;d.renderOrder=-1;o.add(h,d);return o}
/* the colours she takes: small lights that leave the houses and disappear under the cloak */
function stream(){const n=170,P=new Float32Array(n*3),C=new Float32Array(n*3),L=[],pal=['#ff5a4a','#ffb43a','#5ad06a','#4aa8ff','#c46aff','#ff7ab8','#ffe27a'].map(lin);for(let i=0;i<n;i++){const c=pal[i%7];C.set([c.r*1.7,c.g*1.7,c.b*1.7],i*3);P[i*3+1]=-99;L.push({k:-rnd(i,3)*1.1,a:V(0,-99,0),q:rnd(i,4)*TAU})}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.35,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,32,32);
 const o=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(c),size:.34,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.frustumCulled=false;return {o,on:0,back:0,tick(dt,at,from,R){const q=V(0,0,0);for(let i=0;i<n;i++){const l=L[i];l.k+=dt*.42;if(l.k>1){l.k=this.on?-.15*rnd(i,l.q):-9;if(this.on){const f=from[(Math.random()*from.length)|0];l.a.set(f.x+(Math.random()-.5)*5,f.y+1+Math.random()*4,f.z+(Math.random()-.5)*5)}else l.a.y=-99}if(l.k<0||l.a.y<-90){if(this.on&&l.k<-1.2)l.k=1;P[i*3+1]=-99;continue}const w=this.back?1-l.k:l.k,k=w*w,s=Math.sin(l.k*Math.PI);q.copy(l.a).lerp(at,k);P[i*3]=q.x+Math.sin(l.q+l.k*7)*s*1.1;P[i*3+1]=q.y+s*.9;P[i*3+2]=q.z+Math.cos(l.q+l.k*7)*s*1.1}g.attributes.position.needsUpdate=true}}}
/* two planks and a blanket on the ridge, so any roof is a good place to sit */
function perch(){const g=new T.Group(),w=(c,r=.9)=>own({color:lin(c),roughness:r}),A=w('#6b4527'),A2=w('#7d5432'),bx=(a,b,c,m,x,y,z)=>{const e=new T.Mesh(new T.BoxGeometry(a,b,c),m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;g.add(e);return e};for(let i=0;i<5;i++)bx(4.3,.11,.36,i%2?A:A2,(rnd(i)-.5)*.16,-.06,(i-2)*.39);for(const x of[-1.7,1.7]){bx(.16,1.5,.16,A,x,-.8,.7).rotation.x=.12;bx(.16,1.5,.16,A,x,-.8,-.7).rotation.x=-.12}
 const r=w('#b8402f',1);bx(1.35,.05,1.15,r,-.85,.02,.25);for(const z of[-.2,.1,.4,.7])bx(1.36,.055,.07,w('#f0d9a0',1),-.85,.022,z);
 const l=new T.Group();l.position.set(-1.95,0,.55);g.add(l);const c=new T.Mesh(new T.CylinderGeometry(.13,.16,.34,8),new T.MeshBasicMaterial({color:new T.Color(2.6,1.25,.35)}));c.position.y=.22;l.add(c);for(const y of[.02,.42]){const e=new T.Mesh(new T.CylinderGeometry(.19,.19,.05,8),A);e.position.y=y;l.add(e)}const q=X.glow('#ffb45a',1.7);q.material.opacity=.55;q.position.y=.22;l.add(q);g.userData.lamp=[c,q];return g}

/* ---------- the picture around the scene: bars, words, answers ---------- */
function css(){if(document.getElementById('stCss'))return;const s=document.createElement('style');s.id='stCss';s.textContent=`
#nkG.stIn .gUi,#nkG.stIn .gPrompt,#nkG.stIn .gToast,#nkG.stIn .gToastW,#nkG.stIn .gOnl,#nkG.stIn .cnF,#nkG.stIn .cnA,#nkG.stIn .skB,#nkG.stIn .ptB{opacity:0!important;pointer-events:none!important;animation:none!important}
#nkG .stB{position:absolute;inset:0;z-index:32;overflow:hidden;cursor:pointer;color:#fff6e4;touch-action:none}
#nkG .stB>u{position:absolute;left:0;right:0;height:9%;background:#07060b;transition:transform .7s cubic-bezier(.2,.8,.2,1)}#nkG .stB>u:first-child{top:0;transform:translateY(-101%)}#nkG .stB>u+u{bottom:0;transform:translateY(101%)}#nkG .stB.on>u{transform:none}
#nkG .stK{position:absolute;inset:0;background:#050408;opacity:0;pointer-events:none}
#nkG .stT{position:absolute;left:50%;bottom:calc(9% + 18px);transform:translateX(-50%);width:min(760px,calc(100% - 32px));text-align:center;opacity:0;transition:opacity .25s;pointer-events:none}#nkG .stT.on{opacity:1}
#nkG .stT::before{content:"";position:absolute;inset:-46px -60px -60px;background:radial-gradient(closest-side,rgba(8,6,16,.74),rgba(8,6,16,0));z-index:-1}
#nkG .stT small{display:block;margin-bottom:4px;font:800 clamp(14px,1.7vw,17px)/1.2 system-ui;color:var(--c,#ffcf7a);letter-spacing:.02em}#nkG .stT p{margin:0;font:700 clamp(21px,3.1vw,32px)/1.28 Philosopher,Georgia,serif;text-shadow:0 2px 14px #000,0 0 3px #000;text-wrap:balance}#nkG .stT.z p{font-style:italic;color:#dfe4f4;letter-spacing:.03em}#nkG .stT p i{font-style:inherit;opacity:0}
#nkG .stA{position:absolute;left:50%;bottom:calc(9% + 20px);transform:translateX(-50%);display:flex;gap:12px;flex-wrap:wrap;justify-content:center;width:min(760px,calc(100% - 32px))}
#nkG .stA button{min-height:54px;padding:12px 24px;border-radius:27px;border:2px solid #ffd98a;background:#2a1a10e6;color:#fff2d6;font:700 clamp(17px,2.1vw,21px)/1.2 system-ui;cursor:pointer;box-shadow:0 8px 26px #0009;animation:stP .35s both}#nkG .stA button:nth-child(2){animation-delay:.08s}#nkG .stA button:hover{background:#4a2f1a}
#nkG .stA .stH{position:relative;overflow:hidden;min-width:260px;touch-action:none;user-select:none;-webkit-user-select:none}#nkG .stH i{position:absolute;inset:0;background:#c8641e;transform:scaleX(0);transform-origin:left}#nkG .stH span{position:relative}
#nkG .stS{position:absolute;right:16px;top:calc(9% + 12px);min-height:44px;padding:8px 18px;border-radius:22px;border:1.5px solid #ffffff55;background:#0c0912a6;color:#fff2d6;font:700 15px/1.2 system-ui;cursor:pointer}
#nkG .stW{position:absolute;left:16px;top:calc(9% + 12px);min-height:44px;padding:8px 18px;border-radius:22px;border:1.5px solid #ffd98a88;background:#0c0912a6;color:#fff2d6;font:700 15px/1.2 system-ui;cursor:pointer}#nkG .stW[hidden]{display:none}
#nkG .stB button:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}
#nkG .stN{position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:0 20px;opacity:0;pointer-events:none}#nkG .stN b{font:700 clamp(58px,12vw,150px)/1 Philosopher,Georgia,serif;letter-spacing:.16em;margin-right:-.16em;color:#ffe6b0;text-shadow:0 0 44px #ffb45a66}#nkG .stN span{margin-top:18px;font:700 clamp(19px,2.7vw,32px)/1.3 Philosopher,Georgia,serif;color:#c9cfe2;text-wrap:balance}
#nkG .stN.on{animation:stF 1.6s both}#nkG .stN.on b{animation:stZ 5s both cubic-bezier(.1,.7,.2,1)}#nkG .stN.on span{animation:stF 1.4s 1.3s both}
#nkG .stP{position:absolute;left:0;right:0;bottom:calc(9% + 34px);text-align:center;font:700 clamp(24px,4vw,44px)/1.2 Philosopher,Georgia,serif;text-shadow:0 2px 18px #000;opacity:0;pointer-events:none}#nkG .stP.on{animation:stH 4.6s both}
@keyframes stP{from{opacity:0;translate:0 14px}}@keyframes stF{from{opacity:0}to{opacity:1}}@keyframes stZ{from{transform:scale(1.12);filter:blur(8px)}30%,to{transform:none;filter:none}}@keyframes stH{0%{opacity:0}22%,74%{opacity:1}100%{opacity:0}}
@media (max-width:640px){#nkG .stA{flex-direction:column;align-items:stretch;padding:0 12px;box-sizing:border-box}}
@media (max-height:480px){#nkG .stT,#nkG .stA{bottom:calc(9% + 8px)}#nkG .stA button{min-height:46px;padding:8px 20px}}
@media (prefers-reduced-motion:reduce){#nkG .stN.on b,#nkG .stA button{animation:none}#nkG .stB>u{transition:none}}`;document.head.append(s)}
const WHO={d:['Искрица','#ffb27a','Искрица'],i:['Ива','#ffd98a','Търговката Ива'],m:['Митко','#ffd98a','Ковачът Митко'],z:['Забравата','#b9c2dc','Забравата'],v:['Вълчо','#9ad8ff','Капитан Вълчо'],l:['Лора','#ffd98a','Картографката Лора'],g:['Момичето','#9cc4ff','Незабравка'],b:['Билка','#b8e08a','Баба Билка'],s:['Стихо','#ffd98a','Поетът Стихо'],x:['Стихо и Захари','#ffd98a','Поетът Стихо'],h:['Хората','#9cc4ff','Хората'],k:['Сметчо','#ffd98a','Сметчо Търговецът'],n:['Незабравка','#9cc4ff','Незабравка'],t:['Mr. Tom','#ffd98a','Mr. Tom'],p:['Вера Перова','#ffd98a','Учителката Вера Перова'],e:['Писмото','#efe3c4','Писмото'],y:['Младият Боян','#9cc4ff','Майстор Боян'],o:['Майстор Боян','#ffd98a','Майстор Боян']};
function say(b){const e=S,el=e.d.querySelector('.stT'),w=WHO[b.who],t=X.line((typeof b.t==='function'?b.t(e):b.t).split('[име]').join(you()));e.tx={t,n:0,at:0,who:b.who};if(b.lose)e.tx.keep=t.indexOf(you());el.className='stT on '+b.who;el.style.setProperty('--c',w[1]);el.innerHTML='<small></small><p></p>';el.firstChild.textContent=w[0];el.lastChild.setAttribute('role','status');letters(t.length>0&&X.calm()?t.length:0);
 /* spoken without the player's name, because recordings can't hold it; `who` picks the voice in nikol-voice.js */
 X.voice(t.replace(/,? ?\[име\]/,''),{who:w[2],...(b.who==='d'?{pitch:1.65,rate:1.02}:b.who==='i'?{pitch:1.25}:b.who==='z'?{pitch:.8,rate:.78}:{pitch:.85})})}
function letters(n){const x=S.tx;x.n=n;const p=S.d.querySelector('.stT p');if(!p)return;p.textContent=x.t.slice(0,n);if(n<x.t.length){const i=document.createElement('i');i.setAttribute('aria-hidden','true');i.textContent=x.t.slice(n);p.append(i)}}
const you=()=>X.name()||'приятелю';
const mute=()=>{S.tx=null;S.d.querySelector('.stT').className='stT'};
function picks(l){const el=document.createElement('div');el.className='stA';l.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',e=>{e.stopPropagation();if(!S||!S.pick)return;S.pick=null;S.took=i;el.remove();snd('ok');next()});el.append(b)});S.d.append(el);S.pick=el;setTimeout(()=>el.isConnected&&el.querySelector('button')?.focus({preventScroll:true,focusVisible:false}),60)}

/* a button to hold; quick taps and the keyboard fill it too, and it fills by itself for a player who only watches */
function holds(t){const el=document.createElement('div'),b=document.createElement('button'),e=S;el.className='stA';b.type='button';b.className='stH';b.innerHTML='<i></i><span></span>';b.lastChild.textContent=t;const off=()=>{e.hd=0};b.addEventListener('pointerdown',q=>{q.stopPropagation();e.hd=1;try{b.setPointerCapture(q.pointerId)}catch(_){}});for(const k of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,off);b.addEventListener('click',q=>{q.stopPropagation();e.hk+=.22});el.append(b);e.d.append(el);e.pick=el;e.hk=0;e.hd=0;e.bar=b.firstChild}

/* ---------- the grey evening ---------- */
const WALK=[[12,-27],[8,-15],[3.5,-6.5],[4.6,1.5],[1.5,8.5]],path=k=>{const f=cl(k)*(WALK.length-1),i=Math.min(WALK.length-2,f|0),u=f-i,a=WALK[Math.max(0,i-1)],b=WALK[i],c=WALK[i+1],d=WALK[Math.min(WALK.length-1,i+2)],q=j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u);return [q(0),q(1)]};
const BEATS=[
 {id:'wide',len:5.6,on:e=>{e.d.querySelector('.stP').classList.add('on')},cam:(e,u)=>{const k=io(cl(u/6.4));e.eye(mix(-30,-8.4,k),mix(17,3.1,k),mix(5,-.2,k));e.look(24,mix(1,7.5,k),0);e.fov=mix(52,46,k)}},
 {id:'hurry',free:1,who:'d',t:'Побързай, [име]! Ще изпуснем фенерите!',len:3.6,cam:(e,u)=>{e.eye(5.6-u*.12,1.5,2.7);e.look(-.2,1.25,-.1);e.fov=44}},
 {id:'gift',free:1,who:'d',t:'Виж, написах го сама! Едната буква малко избяга.',len:5.4,cam:(e,u)=>{e.eye(4.3-u*.09,1.35,.5);e.look(.2,.98,.05);e.fov=38}},
 {id:'fire',free:1,hold:'🔥 Задръж: пази пламъка',cam:(e,u)=>{e.eye(4,1.45,-.7);e.look(.2,.98,.1);e.fov=37}},
 {id:'fly',free:1,who:'d',t:'Лети, [име]! Лети до Луната!',len:5.2,on:()=>snd('name'),cam:(e,u)=>{const k=io(cl(u/4.6));e.eye(-5.6,1.9,.5);e.look(mix(.8,16,k),mix(1,6.2,k),mix(0,2.4,k));e.fov=46}},
 {id:'count',free:1,wave:1,who:'d',t:'Сто фенера! Преброих ги всичките. И Луната: сто и един!',len:6.2,cam:(e,u)=>{e.eye(-6.4+u*.16,2.5,.15);e.look(26,8.6,1.2);e.fov=48}},
 {id:'joke',free:1,pick:['Луната не е фенер!','Сто и един!'],cam:(e,u)=>{e.eye(4.3,1.6,1.7);e.look(0,1.35,.02);e.fov=42}},
 {id:'lamp',free:1,wave:1,who:'d',t:'Фенер е! Само че никой не може да го духне.',len:4.6,cam:(e,u)=>{e.eye(3.7,1.75,2.3-u*.05);e.look(-.1,1.5,.85);e.fov=36}},
 {id:'why',free:1,wave:1,who:'d',t:'А защо не пада?',len:3.4,cam:(e,u)=>{e.eye(-7.2,2.7-u*.05,.6);e.look(30,12.6,.4);e.fov=36-u*.7}},
 {id:'ask',free:1,pick:['Не знам. А ти как мислиш?','Хайде да разберем!'],cam:(e,u)=>{e.eye(4.6,1.7,.5);e.look(0,1.35,.05);e.fov=42}},
 {id:'vow',free:1,who:'d',t:'Обещай ми, че ще разберем заедно.',len:3.8,cam:(e,u)=>{e.eye(4,1.6,-.7+u*.05);e.look(0,1.45,.3);e.fov=38}},
 {id:'word',free:1,who:'d',t:'А аз ти обещавам никога да не те забравя, [име]. Драконска дума!',len:6.4,cam:(e,u)=>{e.eye(3.3-u*.07,1.75,-.55);e.look(0,1.62,.62);e.fov=34}},
 {id:'out',len:7,on:e=>{snd('lull');e.wind=0;e.lan.L.forEach((l,i)=>{l.off=e.t+.9+(i/N)*3.9+rnd(i,9)*.6})},cam:(e,u)=>{const k=io(cl(u/6.5));e.eye(mix(-6.6,-5.4,k),mix(2.5,2.7,k),.1);e.look(26,mix(8.6,7.2,k),.8);e.fov=mix(50,44,k)}},
 {id:'last',len:6.4,cam:(e,u)=>{e.on(e.G.cam.aspect<.8?8+u*.05:9.2+u*.05,7.35,e.G.cam.aspect<.8?3.4:3.7,e.P);e.look(12,7.45-seg(u,4.6,6.4)*2.4,3.1);e.fov=34}},
 {id:'come',len:5.6,on:e=>{snd('wash');e.gr.on=1;e.str.on=1},cam:(e,u)=>{e.at(14.5,.75,-8.5-u*.25);e.to(mix(6,3,cl(u/5)),2.1,mix(-22,-9,cl(u/5)));e.fov=50}},
 {id:'iva',who:'i',t:'Аз... какво продавах?',len:3.4,cam:(e,u)=>{const p=e.iva;e.at(p.x-2.1,2,p.z+3.2);e.to(p.x-.35,1.85,p.z-.3);e.fov=36}},
 {id:'mit',who:'m',t:'Чий е този чук?',len:3.2,cam:(e,u)=>{const p=e.mit;e.at(p.x-3,1.9,p.z+2.2);e.to(p.x-.2,1.8,p.z-.3);e.fov=36}},
 {id:'hush',who:'z',t:'Шшт. Няма страшно. Остави го за утре.',len:5.8,cam:(e,u)=>{const z=e.zp;e.at(z.x+2.7-u*.06,1.75,z.z+4.3);e.to(z.x+.45,2.15,z.z);e.fov=42}},
 {id:'brave',who:'d',t:'Няма да те забравя, [име]!',lose:[2.5,4.7],len:6.6,cam:(e,u)=>{const n=e.G.cam.aspect<.8;e.at(n?-2.5:-1+u*.05,1.15,n?16.4:14.6);e.to(n?-2.3:-1.35,n?2:1.8,9.6);e.fov=52}},
 {id:'turn',len:3.6,cam:(e,u)=>{e.at(6.6,3.1,4.2);e.to(-9,4.6,13);e.fov=44-u}},
 {id:'you',who:'z',t:'Ти още питаш „защо“. Затова не мога да те хвана.',len:6,cam:(e,u)=>{const z=e.zp;e.at(z.x-3.3+u*.14,2.35,z.z+1.5-u*.05);e.to(z.x,2.62,z.z);e.fov=36}},
 {id:'gone',len:3,on:e=>{snd('wash')},cam:(e,u)=>{e.at(-6.2,2.6,14.4);e.to(1.5,1.9,8.5);e.fov=44}},
 {id:'run',len:3.6,cam:(e,u)=>{const p=e.dp;e.at(p.x+2.9,1.35,p.z-3.4);e.to(p.x-1.7,1.5,p.z+1.6);e.fov=48}},
 {id:'who',who:'d',t:'Здравей. Познаваме ли се?',len:5.6,cam:(e,u)=>{const p=e.dp;e.at(p.x+1.55-u*.03,1.85,p.z+4.9-u*.07);e.to(p.x-(e.G.cam.aspect<.8?.25:.4),1.5,p.z+.1);e.fov=30}},
 {id:'me',pick:['Искрице, аз съм!','Ти ми обеща...'],cam:(e,u)=>{const p=e.dp;e.at(p.x+1.15,1.7,p.z+.75-u*.02);e.to(p.x-.3,1.5,p.z+2.5);e.fov=44}},
 {id:'sorry',who:'d',t:'Извинявай. Сигурно ме бъркаш с друг дракон.',len:5,cam:(e,u)=>{const p=e.dp;e.at(p.x+1.25,1.75,p.z+4.2-u*.05);e.to(p.x-.2,1.45,p.z);e.fov=28}},
 {id:'blank',who:'d',t:'Този фенер е празен. Твой ли е?',len:6.4,cam:(e,u)=>{const p=e.lp;e.at(p.x+1.2-u*.03,.6,p.z+2.6-u*.05);e.to(p.x-.45,.8,p.z-.3);e.fov=40}},
 {id:'name',len:6.4,on:e=>{snd('name');e.d.querySelector('.stN').classList.add('on')},cam:null}];
const idx=id=>BEATS.findIndex(b=>b.id===id),IX={};
/* ---------- the first light: the first rune, and the colours run back through the village ---------- */
const LIGHT=[
 {id:'glow',len:4.6,cam:(e,u)=>{const p=e.fp;e.at(p.x+4.6-u*.16,1.7,p.z+3.4);e.to(p.x-.5,1.75,p.z-1.1);e.fov=44}},
 {id:'wave',len:6.8,on:e=>{snd('name');e.str.on=1;e.str.back=1;e.d.querySelector('.stP').classList.add('on');X.play(e.G.me,'cheer',{once:true})},cam:(e,u)=>{const p=e.fp,k=io(cl(u/6));e.at(mix(p.x+1.4,p.x-3,k),mix(2.6,11,k),mix(p.z+5.2,p.z+15,k));e.to(mix(p.x,3,k),mix(1.9,3.2,k),mix(p.z-2,-10,k));e.fov=mix(48,56,k)}},
 {id:'face',who:'d',t:'Леле! Лицето ти ми е познато. Не ми казвай! Сама ще си спомня.',len:5.8,cam:(e,u)=>{const p=e.dp;e.at(p.x+1.55-u*.03,1.85,p.z+4.9-u*.07);e.to(p.x-(e.G.cam.aspect<.8?.25:.4),1.5,p.z+.1);e.fov=32}},
 {id:'spoon',who:'d',t:'Лъжичка ли се казваш?',len:3.2,cam:(e,u)=>{const p=e.dp;e.at(p.x+2.3,1.75,p.z+2.9-u*.05);e.to(p.x-.15,1.62,p.z);e.fov=30}},
 {id:'no',pick:['Не!','Лъжичка?!'],cam:(e,u)=>{const p=e.fp;e.at(p.x+2.5,1.7,p.z-2.9);e.to(p.x-.15,1.5,p.z);e.fov=38}},
 {id:'with',who:'d',t:'Добре де, не е Лъжичка. Идвам с теб, докато позная!',len:5.4,cam:(e,u)=>{const p=e.fp;e.at(p.x+3.1-u*.05,1.8,p.z-4.6);e.to(p.x-.75,1.5,p.z-.3);e.fov=42}},
 {id:'town',len:6.2,cam:(e,u)=>{const k=io(cl(u/6)),p=e.fp;e.at(p.x-1-k*2,2.6+k*3.4,p.z+7+k*5);e.to(2,2.4+k*1.4,-8);e.fov=52}}];
async function setupLight(e){stage(e);const {G,L,o:g}=e;e.kr=1.45;await drake(e);if(S!==e)return;
 /* the same two places as on the grey evening, so this is its answer */
 e.dp.set(-3.4,X.H(-3.4,10.6),10.6);e.fp=V(-3.75,0,13.15);e.fp.y=X.H(e.fp.x,e.fp.z);e.dry=.2;
 cast(e);e.put('shop',8.4,-4.2,4,2,'talk');e.put('forge',8.6,3.6,3,6,'talk');e.put('arena',-3.2,-8.6,3,-4,'talk');e.put('bard',-7.6,-3.4,0,4,'talk');e.put('race',-8.6,2.2,0,-2,'talk');
 clear(e);/* people who walk about must not step in front of the picture */e.walk=L.group.children.filter(o=>{let k=0;if(o.visible&&!e.ppl.some(q=>q.n.g.o===o))o.traverse(m=>{k=k||m.isSkinnedMesh});return k});e.hid.push(...e.walk);e.src=L.group.children.filter(o=>o.children.length>4&&Math.hypot(o.position.x,o.position.z)>14&&Math.hypot(o.position.x,o.position.z)<34).map(o=>o.position.clone());if(!e.src.length)e.src=[V(18,0,-16)];
 e.str=stream();g.add(e.str.o);
 /* the rune: a small golden light that the player carries */
 const r=new T.Group(),m=new T.Mesh(new T.OctahedronGeometry(.2),new T.MeshBasicMaterial({color:new T.Color(3,2.1,.7)})),q=X.glow('#ffd27a',2.4),q2=X.glow('#fff1c0',1);m.scale.y=1.5;r.add(q,q2,m);g.add(r);e.rune={r,m,q};e.warm=new T.PointLight('#ffc878',0,16,1.5);g.add(e.warm);
 window.nkSky?.hold?.(.966,'clear');G.scene.add(g);X.ride();posesLight(e,0)}
function posesLight(e,dt){const b=e.B[e.i]||e.B[0],id=b.id,i=Math.max(0,e.i),u=e.u,t=e.t,m=e.dm,p=e.fp,a=e.dp,n=e.db;
 for(const o of e.walk)o.visible=o.position.distanceTo(e.G.cam.position)>10&&Math.hypot(o.position.x-p.x,o.position.z-p.z)>6;
 /* the colours grow from the player: slowly over Искрица, then faster over the houses */
 if(id==='wave')e.kr=u<1.6?mix(1.45,6,seg(u,0,1.6)):6+Math.pow(u-1.6,2)*6;else if(i>1)e.kr=Math.max(e.kr,200);
 const lit=e.kr>3.4?1:0;hero(e,p.x,p.y,p.z,id==='town'?Math.PI:Math.atan2(a.x-p.x,a.z-p.z),id==='wave'?null:'idle');if(id==='wave')e.an='';
 const near=i>=5?seg(i>5?9:u,.4,1.7):0,x=mix(a.x,p.x-1.35,near),z=mix(a.z,p.z-.5,near),fl=V(x,X.H(x,z)+Math.sin(near*Math.PI)*1.1,z),hop=id==='face'&&u<1.5?Math.abs(Math.sin(u*6.3))*.45:0;fl.y+=hop;
 const look=Math.atan2(p.x-a.x,p.z-a.z);e.dry=turn(e.dry,i>5?Math.PI:near>.9?Math.atan2(p.x-x-.8,p.z-z-1.4):look+(id==='glow'?.55:0),Math.min(1,dt*5));
 m.droop+=((lit?0:1)-m.droop)*Math.min(1,dt*3);m.tilt+=((id==='spoon'||id==='no'?1:id==='face'&&u>2.4?-.7:0)-m.tilt)*Math.min(1,dt*3);m.nod=id==='with'?seg(u,.2,.6)*(1-seg(u,.9,1.3))*.25:0;
 e.dr.fly=near>0&&near<1;e.dr.mv=hop>0||e.dr.fly;e.dr.mx.update(dt);e.dr.o.position.copy(fl);e.dr.o.rotation.y=e.dry;const talk=e.tx?.who==='d'&&e.tx.n<e.tx.t.length;m.jaw+=((talk?.1+.24*Math.abs(Math.sin(t*13)):.02)-m.jaw)*Math.min(1,dt*18);n.jw.rotation.x=m.jaw;n.hd.rotation.y*=.3;n.nk.rotation.x+=m.droop*.62+m.nod;n.hd.rotation.x+=m.droop*.3+m.nod;n.hd.rotation.z=m.tilt*.42;for(const s of[-1,1]){n['w'+s].rotation.z-=s*m.droop*.5;if(id==='face')n['w'+s].rotation.z+=s*.5*(1-seg(u,1.3,2))}
 /* the rune rises out of the player's hands and opens */
 const k=id==='glow'?seg(u,.6,3.8):1,o=id==='wave'?seg(u,0,.9):i>1?1:0,R=e.rune;R.r.position.set(p.x+Math.sin(look+Math.PI)*.55,p.y+1.2+k*1.5+o*1.2,p.z+Math.cos(look+Math.PI)*.55);R.m.rotation.y=t*2;R.m.scale.set(k*(1-o)+.001,(k*1.5)*(1-o)+.001,k*(1-o)+.001);R.q.scale.setScalar(.1+k*2.4+o*9);R.q.material.opacity=(.35+.45*k)*(1-o*.999);R.r.visible=i<2;e.warm.position.copy(R.r.position);e.warm.intensity=(id==='glow'?k*1.3:id==='wave'?1.3+Math.sin(o*Math.PI)*1.6:.5)*(id==='wave'?1-seg(u,3,6)*.6:1);
 e.str.on=id==='wave'&&u<4.4?1:0;e.str.tick(dt,R.r.position,e.src);
 /* people stood still in the middle of a word; now they remember it */
 for(const q of e.ppl){const o=q.n.g,on=Math.hypot(q.x-p.x,q.z-p.z)<e.kr-2;o.mx.timeScale=on?1:0;if(on&&!q.woke){q.woke=1;X.play(o,'cheer',{once:true})}else if(on&&!o.lock&&o.name!==q.an&&o.name!=='cheer')X.play(o,q.an)}}
/* ---------- the light on the shore: the ship finds its way home ---------- */
const SHORE=[
 {id:'dark',len:5.6,cam:(e,u)=>{e.sea(-13,5.2,7-u*.3);e.see(30,2.5,-6);e.fov=46},on:e=>e.d.querySelector('.stP').classList.add('on')},
 {id:'turn',len:5,cam:(e,u)=>{e.sea(e.sa-15,2.6,e.sc+9);e.see(e.sa,3.4,e.sc);e.fov=42}},
 {id:'dad',who:'v',t:'Тази светлина... Лоре? Дъще?',len:4.2,cam:(e,u)=>{e.sea(e.sa-6.6,2.9,e.sc+3.2-u*.05);e.see(e.sa-.4,1.9,e.sc);e.fov=32}},
 {id:'late',who:'l',t:'Закъсня за вечеря, татко.',len:3.8,cam:(e,u)=>{e.sea(3.4-u*.05,1.75,.4);e.see(-2,1.45,-.25);e.fov=36}},
 {id:'hug',len:3.2,cam:(e,u)=>{e.sea(1.8,1.7,5.4-u*.15);e.see(-1.7,1.35,.2);e.fov=40}},
 {id:'map',who:'l',t:'Виж старата карта. Под тази къща пише „Боян и...“. Другото е изтрито.',len:6.4,cam:(e,u)=>{e.sea(1.5,1.75,-2.6+u*.04);e.see(-2,1.4,-.1);e.fov=36}},
 {id:'mem',who:'g',t:'Питай мен! Аз помня всичко!',len:5.6,cam:(e,u)=>{e.sea(-6.8+u*.1,1.75,-2.7);e.see(0,1.15,-.8);e.fov=44}},
 {id:'mist',who:'z',t:'Защо го правиш? Толкова тежи да помниш.',len:5.8,cam:(e,u)=>{e.sea(-.3-u*.05,1.8,-2.3);e.see(-7.6,2.1,-.1);e.fov=42}},
 {id:'how',who:'d',t:'А ти откъде знаеш?',len:3.4,cam:(e,u)=>{const p=e.dr.o.position;e.sea(e.da-2.6,1.7,e.dc+1.6);e.K.set(p.x,p.y+1.35,p.z);e.fov=32}},
 {id:'dont',who:'z',t:'Не помня.',len:5.2,cam:(e,u)=>{e.sea(-4.3-u*.07,2,1.9);e.see(-8.2,2.6,-.4);e.fov=42}}];
/* a small ship with one big sail and a lamp in front */
function sailer(){const o=new T.Group(),b=window.nkLook.builder(),w1=own({color:lin('#7d5432'),roughness:.9}),w2=own({color:lin('#4f3320'),roughness:.95}),gold=own({color:lin('#d8a83c'),roughness:.4,metalness:.5}),cl2=own({color:lin('#f2e6cc'),roughness:1,side:T.DoubleSide}),red=own({color:lin('#b8402f'),roughness:1,side:T.DoubleSide});
 for(let i=0;i<13;i++){const f=i/12*2-1,z=f*5,w=1.75*Math.pow(1-Math.pow(Math.abs(f),2.6),.55)+.2,up=f>0?f*f*1.25:f*f*.8;b.box(w*2,.16,.84,w1,0,up*.35+.55,z);for(const s of[-1,1]){b.box(.16,1.15,.86,i%2?w1:w2,s*(w+.02),up*.5+.6,z,0,0,-s*.14);b.box(.22,.13,.88,gold,s*(w+.13),up*.5+1.22,z)}b.box(w*1.5,.7,.84,w2,0,up*.4,z);b.box(w*.8,.6,.84,w2,0,up*.45-.5,z)}
 b.log(.13,8.4,0,4.6,-.3,0,0,0,w2);b.log(.09,5.4,0,7.6,-.2,0,0,Math.PI/2,w2);b.log(.08,3.4,0,2.1,6,Math.PI/2-.35,0,0,w2);
 const g=new T.PlaneGeometry(5,5,10,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/2.5,y=p.getY(i)/2.5;p.setZ(i,(1-x*x)*(1-y*y*.7)*1.1)}g.computeVertexNormals();b.add(g,cl2,0,5,0);const st=new T.PlaneGeometry(5.02,.8,10,1),q=st.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i)/2.5;q.setZ(i,(1-x*x)*1.1+.03)}st.computeVertexNormals();b.add(st,red,0,5,0);
 o.add(b.done());const lm=new T.Mesh(new T.SphereGeometry(.17,10,8),new T.MeshBasicMaterial({color:new T.Color(3,1.7,.6)})),h=X.glow('#ffc46a',2.6);lm.position.set(0,2.2,4.9);h.position.copy(lm.position);o.add(lm,h);return o}
/* a long soft ray from the top of the lighthouse */
function ray(){const g=new T.CylinderGeometry(.5,5.5,1,28,1,true);g.translate(0,-.5,0);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:'varying float v;varying vec3 n,e;void main(){v=position.z;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float k;varying float v;varying vec3 n,e;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,.82,.5)*k*pow(f,1.6)*(1.-v)*.55,1.);}'}));m.frustumCulled=false;return m}
async function setupShore(e){const {G,L}=e,g=new T.Group(),me=G.me.o;e.o=g;e.back={p:me.position.clone(),ry:me.rotation.y,yaw:G.yaw,fov:G.cam.fov,vis:me.visible,car:G.carV};e.ppl=[];
 /* from the lighthouse straight out to the sea, until the ground is under water */
 const c=L.castle,lv=L.W?.sea?.lv??-1.25,lx=c.x-(c.dx||0)*(c.bk||10),lz=c.z-(c.dz||0)*(c.bk||10);/* or from the beach next to it, when the lighthouse stands on a cliff */const co=L.cove||{x:lx,z:lz};let O=V(co.x,0,co.z).normalize(),k=L.cove?-30:6;while(k<120&&X.H(co.x+O.x*k,co.z+O.z*k)>lv+.55)k+=.5;const E=V(co.x+O.x*k,0,co.z+O.z*k),Q=V(-O.z,0,O.x);
 e.pt=(a,c2,o)=>{o=o||V(0,0,0);o.set(E.x+O.x*a+Q.x*c2,0,E.z+O.z*a+Q.z*c2);o.y=Math.max(lv,X.H(o.x,o.z));return o};const y0=e.pt(-2,0).y;e.y0=y0;e.lv=lv;
 e.sea=(a,b,c2)=>{const f=G.cam.aspect<.8?1.22:1;e.pt(a,c2,e.P);e.P.y=y0+b;if(f>1)e.back2=f};e.see=(a,b,c2)=>{e.pt(a,c2,e.K);e.K.y=y0+b;if(e.back2){e.P.sub(e.K).multiplyScalar(e.back2).add(e.K);e.back2=0}};
 e.ry=(a)=>Math.atan2(O.x,O.z)+a;e.O=O;clear(e);
 e.walk=L.group.children.filter(o=>{let s=0;if(o.visible)o.traverse(m=>{s=s||m.isSkinnedMesh});return s});e.hid.push(...e.walk,...(L.amb||[]).filter(o=>o.visible));for(const o of L.amb||[])o.visible=false;
 e.top=V(lx,L.lampY||X.H(lx,lz)+27.8,lz);/* the room with the lamp */
 e.ray=ray();e.ray.position.copy(e.top);const h=X.glow('#ffe2a0',13);h.position.copy(e.top);g.add(e.ray,h);
 e.sh=sailer();g.add(e.sh);e.sa=46;e.sc=-16;
 const [ca,lo,gi]=await Promise.all([X.rig('j_capt'),X.rig('j_map'),X.rig('nezab')]);if(S!==e)return;e.ca=ca;e.lo=lo;e.gi=gi;g.add(ca.o,lo.o,gi.o);
 /* the memory is made of blue light, and we only ever see her from behind */
 gi.o.scale.multiplyScalar(.7);gi.o.traverse(m=>{if(m.isMesh){m.castShadow=false;m.material=new T.MeshBasicMaterial({color:new T.Color(.32,.62,1.5),transparent:true,opacity:0,skinning:!!m.isSkinnedMesh,blending:T.AdditiveBlending,depthWrite:false})}});e.gm=[];gi.o.traverse(m=>{if(m.isMesh)e.gm.push(m.material)});e.gg=X.glow('#6aa8ff',5);g.add(e.gg);
 await drake(e);if(S!==e)return;e.z=forgetting();g.add(e.z.o);e.eyes=[-1,1].map(s=>{const q=X.glow('#cfe2ff',.13);q.position.set(s*.1,.02,.36);q.material.fog=false;e.z.hd.add(q);return q});
 e.warm=new T.PointLight('#ffc878',1.1,20,1.5);g.add(e.warm);e.cold=new T.PointLight('#7fb0ff',0,14,1.5);g.add(e.cold);e.pt(-1,1.5,e.warm.position).y+=2.6;
 window.nkSky?.hold?.(.715,'clear');G.scene.add(g);X.ride();posesShore(e,0)}
function posesShore(e,dt){const b=e.B[e.i]||e.B[0],id=b.id,ix=k=>e.B.findIndex(q=>q.id===k),i=Math.max(0,e.i),u=e.u,t=e.t,W=e.pt(0,0),put=(r,a,c,ry,y)=>{e.pt(a,c,W);r.o.position.set(W.x,y??W.y,W.z);r.o.rotation.y=ry;r.mx.update(dt)};
 for(const o of e.walk)o.visible=false;for(const o of e.G.L.amb||[])o.visible=false;
 const mc=e.G.me.cur;if(mc&&u>.4&&mc.getEffectiveWeight()<.01)mc.stopFading().setEffectiveWeight(1);/* never with stretched arms */
 /* the ship goes in circles, sees the light, and comes */
 const home=i>=ix('late');let a,c,h;if(id==='dark'){const q=.5+u*.16;a=48+Math.sin(q)*9;c=-14+Math.cos(q)*9;h=e.ry(q+Math.PI/2+1.57)}else if(!home){const q=id==='turn'?seg(u,.4,5):1;a=mix(50,id==='dad'?25-u*.6:26,q);c=mix(-7,-3,q);h=e.ry(Math.PI+(1-seg(u,.2,2.6))*(id==='turn'?1.1:0))}else{a=9;c=-7;h=e.ry(Math.PI*.6)}
 e.sa=a;e.sc=c;e.pt(a,c,W);const bob=Math.sin(t*1.1)*.13;e.sh.position.set(W.x,e.lv+.15+bob,W.z);e.sh.rotation.set(Math.sin(t*.9)*.03,h,Math.sin(t*1.2)*.045);
 /* the ray looks for the ship and then stays with it */
 const q=id==='dark'?1.5*(1-seg(u,1,5)):0,R=e.ray;const to=e.sh.position.clone();to.y+=2.5;if(q>0){const d=to.sub(e.top),an=Math.atan2(d.x,d.z)+q,l=Math.hypot(d.x,d.z);to.set(e.top.x+Math.sin(an)*l,e.top.y+d.y,e.top.z+Math.cos(an)*l)}R.lookAt(to);R.scale.set(1,1,to.distanceTo(e.top)*1.12);R.material.uniforms.k.value=home?(i>=ix('mem')?.1:.2):1;
 /* father and daughter */
 const sea=e.ry(0),land=e.ry(Math.PI);if(home){const near=id==='late'?1.7:mix(1.7,.95,id==='hug'?seg(u,.2,1.3):1);put(e.ca,-1.9,-.1-near,e.ry(-Math.PI/2));put(e.lo,-2,-.1,id==='map'?turn(e.ry(Math.PI/2),sea,.35):e.ry(Math.PI/2))}else{e.ca.o.position.copy(e.sh.position).add(V(0,.75,1.7).applyEuler(e.sh.rotation));e.ca.o.rotation.y=h;e.ca.mx.update(dt);put(e.lo,-2,-.1,sea)}
 if(e.was!==id){e.was=id;for(const r of[e.ca,e.lo,e.gi])X.play(r,'idle')}
 e.ca.o.visible=e.lo.o.visible=!(i>=ix('mem'));
 /* you stand a little behind them and look at the sea */
 const M=e.G.me,mem=i>=ix('mem'),back=i>=ix('mist');e.pt(mem?-3.4:-3.6,mem?.5:2.3,W);if(id==='dont')W.y-=40;hero(e,W.x,W.y,W.z,back?turn(sea,land,id==='mist'?seg(u,.6,1.6):1):sea,'idle');
 e.da=mem?-3.1:-3.9;e.dc=mem?2.1:3.9;e.pt(e.da,e.dc,W);const d=e.dr,m=e.dm,n=e.db;d.fly=false;d.mv=false;d.mx.update(dt);d.o.position.copy(W);if(id==='dont')d.o.position.y-=40;/* she looks into your eyes */d.o.rotation.y=back?turn(sea,land,1):sea;const talk=e.tx?.who==='d'&&e.tx.n<e.tx.t.length;m.jaw+=((talk?.1+.24*Math.abs(Math.sin(t*13)):.02)-m.jaw)*Math.min(1,dt*18);m.tilt+=((id==='how'?1:0)-m.tilt)*Math.min(1,dt*3);n.jw.rotation.x=m.jaw;n.hd.rotation.y*=.3;n.hd.rotation.z=m.tilt*.42;
 /* a girl of light, for one moment */
 const s=id==='mem'?seg(u,.3,1.5)*(1-seg(u,Math.max(4.4,b.len-1.1),b.len)):0;e.gi.o.visible=e.gg.visible=s>.01;put(e.gi,-1.3,-1.2,sea);e.gm.forEach(x=>{x.opacity=s*.5});e.gg.position.copy(e.gi.o.position);e.gg.position.y+=.9;e.gg.material.opacity=s*.5;e.cold.intensity=s*1.5+(back?.3:0);e.cold.position.copy(back?e.z.o.position:e.gi.o.position);e.cold.position.y+=back?.6:1.8;
 /* and she stands behind you */
 const z=e.z;z.o.visible=back;if(back){e.pt(-8.4,-.4,W);z.o.position.copy(W);z.o.rotation.y=sea;z.go=0;z.lift=0;z.U.dis.value=id==='dont'?seg(u,2.6,4.9):id==='mist'?1-seg(u,.3,1.6):0;z.tick(dt,t);const blink=Math.sin(t*.9)>.985?.1:1;for(const y of e.eyes)y.material.opacity=(1-z.U.dis.value)*.7*blink}
 e.warm.intensity=back?.45:1.1}
/* ---------- the tree without a name ----------
   The place itself asks the question first: every small tree has a sign with a child's name, the smallest one has the player's,
   and the oldest tree has a sign with nothing on it. Two marks on its bark, and small flowers that stay closed. */
const KIDS=['Ива','Митко','Лора','Груди','Ема','Петър','Яна','Билка'];
const bed=L=>{const o=L.oldTree,c=o?{x:o.x+(o.dx||0)*10,z:o.z+(o.dz||1)*10,dx:o.dx,dz:o.dz}:L.castle,O=V(c.dx||0,0,c.dz||1).normalize(),Q=V(-O.z,0,O.x),at=(a,b)=>V(c.x+O.x*a+Q.x*b,0,c.z+O.z*a+Q.z*b);return {O,Q,at,mid:at(-10,0)}};
function signs(list){const W=512,H=128,n=list.length,c=document.createElement('canvas');c.width=W;c.height=H*n;const x=c.getContext('2d');list.forEach((s,i)=>{const y=i*H;x.fillStyle=s.t?'#a87b4c':'#8c7a62';x.fillRect(0,y,W,H);for(let k=0;k<26;k++){x.fillStyle=`rgba(50,28,12,${.05+rnd(k,i+2)*.1})`;x.fillRect(0,y+rnd(k,i+1)*H,W,1+rnd(k,i+4)*3)}x.fillStyle='#4a3420';for(const q of[22,W-22]){x.beginPath();x.arc(q,y+H/2,7,0,7);x.fill()}if(s.t){let z=86;do x.font=`700 ${z}px Philosopher,Georgia,serif`;while(x.measureText(s.t).width>W-90&&(z-=4)>20);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#2b1808';x.fillText(s.t,W/2,y+H/2+4)}});
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;const m=own({map:t,roughness:.95}),w=own({color:lin('#5a3f28'),roughness:1}),o=new T.Group(),post=new T.CylinderGeometry(.05,.065,1.15,6);
 list.forEach((s,i)=>{const g=new T.Group(),k=s.s||1.3,p=new T.Mesh(post,w),b=new T.Mesh(new T.BoxGeometry(1.15,.3,.06),[w,w,w,w,m,w]),u=b.geometry.attributes.uv;for(let j=16;j<20;j++)u.setY(j,1-(i+1-u.getY(j))/n);p.position.y=.5;b.position.set(0,.98,.06);b.rotation.z=(rnd(i,6)-.5)*.1;p.castShadow=b.castShadow=true;g.add(p,b);g.position.set(s.x,X.H(s.x,s.z),s.z);g.rotation.y=s.r;g.scale.setScalar(k);o.add(g)});return o}
/* a small blue flower; closed it is a bud, open it is a star with a yellow middle */
function flowers(at){const {blob,merge}=B,g=[blob([.012,.17,.012],{d:4,n:0,at:[0,.15,0],paint:()=>lin('#4f8a3c')})],pet=lin('#5b93ee'),eye=lin('#ffd65a');for(let i=0;i<5;i++){const q=i/5*TAU;g.push(blob([.062,.014,.062],{d:6,n:0,at:[Math.sin(q)*.075,.335,Math.cos(q)*.075],paint:()=>pet}))}g.push(blob([.032,.022,.032],{d:5,n:0,at:[0,.35,0],paint:()=>eye}));
 const m=new T.InstancedMesh(merge(g),own({vertexColors:true,roughness:.75,emissive:lin('#2c57a8'),emissiveIntensity:0}),at.length),D=new T.Object3D();m.frustumCulled=false;m.receiveShadow=true;
 const set=k=>{at.forEach((p,i)=>{const o=io(cl(k*1.6-rnd(i,3)*.6)),s=p.s;D.position.set(p.x,p.y,p.z);D.rotation.set((rnd(i,1)-.5)*.5,rnd(i,2)*TAU,(rnd(i,4)-.5)*.5);D.scale.set(s*mix(.3,1.15,o),s*mix(.72,1.1,o),s*mix(.3,1.15,o));D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.instanceMatrix.needsUpdate=true;m.material.emissiveIntensity=k*.55};set(0);return {m,set}}
function grove(L,open){if(L.grove){L.grove.set(open?1:0);return L.grove}if(!(L.castle||L.oldTree)||!B)return null;const F=bed(L),g=new T.Group(),{O,Q,at,mid}=F,face=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z),list=[],tr=[];
 /* four pairs along the road; nobody plants on top of an old tree */
 KIDS.forEach((n,i)=>{const s=i%2?1:-1;let a=17+(i>>1)*7.5,b=s*(6.4+rnd(i,2)*1.4),p=at(a,b);for(let k=0;k<5&&L.col.some(c=>Math.hypot(p.x-c.x,p.z-c.z)<c.r+1.3);k++){a+=1.5;p=at(a,b)}const old=n==='Билка'?1:0;tr.push({k:old?'oak':i%3?'birch':'oak',x:p.x,z:p.z,y:X.H(p.x,p.z)-.1,s:old?.62:.34+rnd(i,5)*.12});L.col.push({x:p.x,z:p.z,r:.35});const q=at(a+.9,b-s*1.15);list.push({x:q.x,z:q.z,t:n,r:face(q,at(a+7,0))})});
 const me=X.name(),y=at(9.5,7.6),e=at(1.5,-6.6);if(me){tr.push({k:'birch',x:y.x,z:y.z,y:X.H(y.x,y.z)-.05,s:.17});const q=at(10.6,6.7);list.push({x:q.x,z:q.z,t:me,r:face(q,at(16,0)),s:1.05})}
 list.push({x:e.x,z:e.z,t:'',r:face(e,at(12,-1)),s:1.8});g.add(window.nkWood?.on?window.nkWood.small(tr):window.nkLook.trees(tr,X.q()),signs(list));
 /* two marks, as high as two children, on the side of the trunk that the road passes */
 const from=at(4,5.4),dir=mid.clone().sub(from).setY(0).normalize(),R=new T.Raycaster(),big=L.group.children.filter(o=>Math.hypot(o.position.x-mid.x,o.position.z-mid.z)<3),mk=new T.Group(),mt=own({color:lin('#e6c99c'),roughness:.9,emissive:lin('#c99a5a'),emissiveIntensity:.25}),gy=X.H(from.x,from.z);let hit=null;
 for(const h of[1.02,1.46]){const pts=[];/* a thin line that follows the bark */for(let j=-4;j<=4;j++){const w=j*.055;R.set(V(from.x-dir.z*w,gy+h+Math.abs(j)*.004,from.z+dir.x*w),dir);R.far=16;const q=R.intersectObjects(big,true)[0];if(q)pts.push(q.point.addScaledVector(dir,-.012))}
  if(!hit)hit=(pts[pts.length>>1]||from.clone().addScaledVector(dir,4).setY(gy+h)).clone();if(pts.length>3)mk.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.021,5),mt))}g.add(mk);
 const fl=[],n=X.q()>1?60:110;for(let i=0;i<n;i++){const s=rnd(i,7)>.5?1:-1,q=s*(.32+rnd(i,8)*1.5),r=8.6+rnd(i,9)*rnd(i,10)*7,x=mid.x+(O.x*Math.cos(q)+Q.x*Math.sin(q))*r,z=mid.z+(O.z*Math.cos(q)+Q.z*Math.sin(q))*r;fl.push({x,z,y:X.H(x,z)-.02,s:1.05+rnd(i,11)*.7})}const f=flowers(fl);g.add(f.m);f.set(open?1:0);
 L.group.add(g);return L.grove={g,F,set:f.set,mark:hit,dir,fl,sap:y,empty:e}}
const TREE=[
 {id:'dark',len:5.4,on:e=>e.d.querySelector('.stP').classList.add('on'),cam:(e,u)=>{e.sea(21-u*.6,1.9,5);e.see(-8,mix(5,8.5,cl(u/5)),0);e.fov=56}},
 {id:'green',len:7,on:e=>{snd('name');e.str.on=1;e.str.back=1},cam:(e,u)=>{const k=io(cl(u/6.4));e.sea(mix(9.5,21,k),mix(1.6,4.6,k),mix(4.6,7,k));e.see(mix(-4,-7,k),mix(2.6,8.6,k),0);e.fov=mix(52,64,k)}},
 {id:'bloom',len:5,cam:(e,u)=>{const f=e.fc;e.P.set(f.x+e.O.x*(2.3-u*.12)+e.Q.x*.8,f.y+.85,f.z+e.O.z*(2.3-u*.12)+e.Q.z*.8);e.K.set(f.x,f.y+.22,f.z);e.fov=38}},
 {id:'bilka',who:'b',t:'Сини цветенца! Не са цъфтели, откакто бях малка.',len:4.8,cam:(e,u)=>{e.sea(8-u*.05,1.6,-1);e.see(5.1,1.5,-2.5);e.fov=30}},
 {id:'name',who:'b',t:'Как им беше името? На езика ми е...',len:4.8,cam:(e,u)=>{e.sea(7.4-u*.05,1.6,-1.5);e.see(5.1,1.58,-2.5);e.fov=27}},
 {id:'mem',who:'g',t:'Дръж го право, батко Бояне!',len:7,cam:(e,u)=>{e.sea(5.7-u*.08+(e.G.cam.aspect<.8?1.5:0),1.3,2.5+u*.09);e.see(1.7,.85,3.55);e.fov=46}},
 {id:'who',who:'d',t:'Батко... Бояне? Нашият Боян?!',len:4.6,cam:(e,u)=>{e.sea(3.4,1.6,1.9);e.see(6.6,1.45,2.6);e.fov=36}},
 {id:'touch',len:7.4,cam:(e,u)=>{const m=e.mk,o=e.gd;const f=(e.G.cam.aspect<.8?5.6:4.1)-u*.08;e.P.set(m.x-o.x*2.5+o.z*f,e.gy+1.6,m.z-o.z*2.5-o.x*f);e.K.set(m.x-o.x*.95,e.gy+1.62,m.z-o.z*.95);e.fov=44}},
 {id:'far',len:5.4,cam:(e,u)=>{const k=io(cl(u/5.4));e.sea(12+k*3,1.7+k*1.2,2.6);e.see(-5,mix(3,17,k),0);e.fov=56}}];
async function setupTree(e){const {G,L}=e,g=new T.Group(),me=G.me.o;e.o=g;e.back={p:me.position.clone(),ry:me.rotation.y,yaw:G.yaw,fov:G.cam.fov,vis:me.visible,car:G.carV};e.ppl=[];
 const gr=grove(L,0),F=gr.F;e.grv=gr;e.O=F.O;e.Q=F.Q;gr.set(0);e.pt=(a,c,o)=>{const p=F.at(a,c);o=o||V(0,0,0);return o.set(p.x,X.H(p.x,p.z),p.z)};const y0=e.gy=e.pt(4,0).y;
 e.sea=(a,b,c)=>{e.pt(a,c,e.P);e.P.y=y0+b;e.nr=G.cam.aspect<.8?1.2:0};e.see=(a,b,c)=>{e.pt(a,c,e.K);e.K.y=y0+b;if(e.nr){const y=e.P.y;e.P.sub(e.K).multiplyScalar(e.nr).add(e.K);e.P.y=y;e.nr=0}};e.ry=a=>Math.atan2(F.O.x,F.O.z)+a;
 clear(e);e.walk=L.group.children.filter(o=>{let s=0;if(o.visible)o.traverse(m=>{s=s||m.isSkinnedMesh});return s});e.hid.push(...e.walk,...(L.amb||[]).filter(o=>o.visible));
 e.mk=gr.mark.clone();e.gd=gr.dir;e.fc=gr.fl.reduce((a,b)=>{const q=F.at(-1,5);return Math.hypot(b.x-q.x,b.z-q.z)<Math.hypot(a.x-q.x,a.z-q.z)?b:a});
 const [bi,gi,bo]=await Promise.all([X.rig('j_gran'),X.rig('nezab'),X.rig('j_trad')]);if(S!==e)return;e.bi=bi;e.gi=gi;e.bo=bo;const sap=e.sap=window.nkLook.trees([{k:'birch',x:0,z:0,y:0,s:.16}],0);g.add(bi.o,gi.o,bo.o,sap);
 /* the memory is made of blue light */
 gi.o.scale.multiplyScalar(.7);bo.o.scale.multiplyScalar(.8);e.gm=[];for(const o of[gi.o,bo.o,sap])o.traverse(m=>{if(!m.isMesh)return;m.castShadow=false;m.material=new T.MeshBasicMaterial({color:new T.Color(.32,.62,1.5),transparent:true,opacity:0,skinning:!!m.isSkinnedMesh,blending:T.AdditiveBlending,depthWrite:false});e.gm.push(m.material)});e.gg=X.glow('#6aa8ff',6);g.add(e.gg);
 await drake(e);if(S!==e)return;e.z=forgetting();e.z.br.visible=true;g.add(e.z.o);e.eyes=[-1,1].map(s=>{const q=X.glow('#cfe2ff',.13);q.position.set(s*.1,.02,.36);q.material.fog=false;e.z.hd.add(q);return q});
 e.str=stream();g.add(e.str.o);e.src=[...Array(9)].map((_,i)=>e.pt(6+i*4,(i%2?1:-1)*7));e.top=V(F.mid.x,y0+9,F.mid.z);
 e.warm=new T.PointLight('#d8ffa0',0,60,1.2);g.add(e.warm);e.pt(3,0,e.warm.position).y+=6;e.near=new T.PointLight('#ffdca8',.7,14,1.6);g.add(e.near);e.pt(7.5,-.5,e.near.position).y+=3;e.cold=new T.PointLight('#7fb0ff',0,14,1.5);g.add(e.cold);e.kr=.01;
 window.nkSky?.hold?.(.715,'clear');G.scene.add(g);X.ride();posesTree(e,0)}
function posesTree(e,dt){const b=e.B[e.i]||e.B[0],id=b.id,ix=k=>e.B.findIndex(q=>q.id===k),i=Math.max(0,e.i),u=e.u,t=e.t,W=e.pt(0,0),put=(r,a,c,ry)=>{e.pt(a,c,W);r.o.position.copy(W);r.o.rotation.y=ry;r.mx.update(dt)};
 for(const o of e.walk)o.visible=false;for(const o of e.G.L.amb||[])o.visible=false;
 const mc=e.G.me.cur;if(mc&&u>.4&&mc.getEffectiveWeight()<.01)mc.stopFading().setEffectiveWeight(1);
 if(e.was!==id){e.was=id;for(const r of[e.bi,e.gi,e.bo])X.play(r,'idle')}
 const tree=e.ry(Math.PI),mem=i===ix('mem'),late=i>=ix('touch');
 /* the light starts in the trunk and runs through the forest */
 if(id==='green')e.kr=u<1.4?mix(.5,10,seg(u,0,1.4)):10+Math.pow(u-1.4,2)*7;else if(i>ix('green'))e.kr=Math.max(e.kr,200);
 e.str.on=id==='green'&&u<4.6?1:0;e.str.tick(dt,e.top,e.src);e.warm.intensity=id==='green'?seg(u,.2,1.6)*1.5*(1-seg(u,4.5,7)*.45):i>1?.8:0;
 e.grv.set(id==='bloom'?seg(u,.5,3.9):i>ix('bloom')?1:0);
 /* you, Билка and Искрица under the tree */
 const M=e.G.me;e.pt(7,.9,W);/* trees between the camera and the hero turn thin, so the unseen hero stands where she stands */if(id==='touch'){W.x=e.mk.x-e.gd.x*1.5;W.z=e.mk.z-e.gd.z*1.5}const turnTo=id==='who'?e.ry(-1.9):mem?e.ry(-2.67):tree;hero(e,W.x,W.y,W.z,turnTo,'idle');/* on a narrow screen the camera of the memory stands where they stand */const slim=mem&&e.G.cam.aspect<.8;M.o.visible=!slim&&(!late||id==='far');
 put(e.bi,5.1,-2.5,id==='bilka'||id==='name'?turn(tree,e.ry(-.35),id==='name'?1:seg(u,.2,1.3)):tree);e.bi.o.visible=i<ix('mem')||id==='far';
 const d=e.dr,m=e.dm,n=e.db;d.fly=false;d.mv=false;d.mx.update(dt);e.pt(6.6,2.7,W);d.o.position.copy(W);d.o.rotation.y=id==='who'?turn(e.ry(-2.9),e.ry(2.6),seg(u,0,.7)):mem?e.ry(-2.96):tree;d.o.visible=id!=='touch'&&!slim;const talk=e.tx?.who==='d'&&e.tx.n<e.tx.t.length;m.jaw+=((talk?.1+.24*Math.abs(Math.sin(t*13)):.02)-m.jaw)*Math.min(1,dt*18);m.tilt+=((id==='who'?1:0)-m.tilt)*Math.min(1,dt*3);n.jw.rotation.x=m.jaw;n.hd.rotation.y*=.3;n.hd.rotation.z=m.tilt*.42;
 /* two children of light and a very small tree */
 const s=mem?seg(u,.3,1.6)*(1-seg(u,Math.max(5.6,b.len-1.2),b.len)):0,on=s>.01;for(const o of[e.gi.o,e.bo.o,e.gg,e.sap])o.visible=on;if(on){const x=[1.7,3.6];put(e.gi,x[0]+.1,x[1]+.9,e.ry(Math.PI/2));put(e.bo,x[0],x[1]-.95,e.ry(-Math.PI/2));e.pt(x[0],x[1],W);e.sap.position.copy(W);e.sap.rotation.z=(1-seg(u,1.8,3.6))*.3+Math.sin(u*2.4)*.02;e.gg.position.copy(W);e.gg.position.y+=.9;e.gm.forEach(q=>{q.opacity=s*.5});e.gg.material.opacity=s*.42}
 /* she comes to the marks on the bark. One of them is hers */
 const z=e.z,tc=id==='touch';z.o.visible=tc;if(tc){const o=e.gd,x=e.mk.x-o.x*1.12-o.z*.3,y=e.mk.z-o.z*1.12+o.x*.3;z.o.position.set(x,X.H(x,y),y);z.o.rotation.y=turn(Math.atan2(o.x,o.z),Math.atan2(e.P.x-x,e.P.z-y),seg(u,4,5.2)*.8);z.go=0;z.lift=seg(u,1.4,2.8)*(1-seg(u,3.9,4.8))*.5;z.U.dis.value=u<2?1-seg(u,.1,1.3):seg(u,5.4,7.1);z.tick(dt,t);const bl=Math.sin(t*.9)>.985?.1:1;for(const q of e.eyes)q.material.opacity=(1-z.U.dis.value)*.7*bl;e.cold.position.copy(z.o.position);e.cold.position.y+=2.2;e.cold.position.x-=o.x*2;e.cold.position.z-=o.z*2}
 e.cold.intensity=tc?.55*(1-z.U.dis.value*.6):s*1.4;if(mem)e.cold.position.copy(e.gg.position).y+=1.4;e.near.intensity=tc?.25:.7}
function open(done,o={}){if(S)return;const G=X.view(),L=G?.L;if(!L||L.id!==((SCENES[o.id]||SCENES.grey).land||'hub')||!B){done?.();return}css();const root=X.root(),d=document.createElement('div');d.className='stB';d.innerHTML='<div class="stK" style="opacity:1"></div><u></u><u></u><div class="stP"></div><div class="stN"><b>АТЛАС</b><span>Името, което всички забравиха</span></div><div class="stT"></div><button type="button" class="stW" hidden>👋 Помахай</button><button type="button" class="stS">Пропусни ›</button>';
 /* the words sit above the black */d.append(d.querySelector('.stN'),d.querySelector('.stT'),d.querySelector('.stS'));const def=SCENES[o.id]||SCENES.grey;d.querySelector('.stP').textContent=def.place;root.append(d);root.classList.add('stIn');
 S={d,def,B:def.beats,done,L,G,t:0,i:-1,u:0,age:0,load:1,hid:[],off:[],P:V(0,0,0),K:V(0,0,0),fov:46,wind:1,gr:{on:0,r:0,a:0},lx:0,ly:0,tl:0,black:1,wave:0};X.busy2({key:k=>{if(!S)return;if(k===' '||k==='enter'||k==='e'){if(S.pick){const a=document.activeElement;if(k==='e')S.pick.querySelector('button').click();else if(!S.pick.contains(a))S.pick.querySelector('button').click()}else tap()}},esc:()=>skip()});
 d.querySelector('.stS').addEventListener('click',e=>{e.stopPropagation();skip()});d.querySelector('.stW').addEventListener('click',e=>{e.stopPropagation();if(S){S.wave=1.9;X.play(X.view().me,'cheer',{once:true});snd('chirp')}});
 let pd=null;d.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY,a:S?.lx||0,b:S?.ly||0,m:0}});d.addEventListener('pointermove',e=>{if(!pd||!S)return;const x=e.clientX-pd.x,y=e.clientY-pd.y;if(Math.hypot(x,y)>8)pd.m=1;if(pd.m&&S.free){S.lx=cl(pd.a-x*.004,-.9,.9);S.ly=cl(pd.b+y*.003,-.3,.4)}});d.addEventListener('pointerup',()=>{const m=pd?.m;pd=null;if(!m)tap()});d.addEventListener('pointercancel',()=>{pd=null});S.held=()=>!!pd?.m;
 def.setup(S).then(()=>{if(!S||S.d!==d)return;S.load=0;requestAnimationFrame(()=>d.classList.add('on'));next()}).catch(e=>{console.error('story',e);if(S?.d!==d)return;/* the big stage could not be loaded: the older scene in the village tells the same story */if(def.spare){end(true);open(done,{id:def.spare})}else end(!!def.must?.(S))})}
/* a tap first finishes the words, then goes on */
function tap(){const e=S;if(!e||e.load||e.pick||e.u<.45)return;const b=e.B[e.i];if(!b||b.pick)return;if(e.tx&&e.tx.n<e.tx.t.length){letters(e.tx.t.length);return}if(b.who||b.id==='name')next()}
/* the way out: a beat with `must` has to be played the first time, so skipping stops there, and leaving there finishes nothing */
function skip(){const e=S;if(!e)return;if(e.def.must?.(e)&&!e.load){if(e.B[e.i]?.must){end(true);return}const j=e.B.findIndex((b,k)=>k>e.i&&b.must);if(j>0){e.i=j-1;next();return}}end()}
function next(){const e=S;e.i++;e.u=0;e.pick=null;e.d.querySelector('.stA')?.remove();mute();X.hush();const b=e.B[e.i];if(!b){end();return}e.free=!!b.free;e.d.querySelector('.stW').hidden=!b.wave;b.on?.(e);if(b.t)say(b);if(b.pick)picks(b.pick);if(b.hold)holds(b.hold);e.cut=1}
/* what every scene in the village needs: the roof, the camera's helpers, Искрица, and nothing on the screen that belongs to playing */
function stage(e){const {G,L}=e,g=new T.Group();e.o=g;const me=G.me.o;e.back={p:me.position.clone(),ry:me.rotation.y,yaw:G.yaw,fov:G.cam.fov,vis:me.visible,car:G.carV};
 /* the roof: the house in the corner of the square, whatever it looks like today */
 let hx=-16,hz=16,top=0;const h=L.group.children.find(o=>Math.hypot(o.position.x-hx,o.position.z-hz)<1&&o.children.length)||null;if(h){hx=h.position.x;hz=h.position.z;const bb=new T.Box3().setFromObject(h);top=bb.max.y;const r=new T.Raycaster(V(hx,bb.max.y+4,hz),V(0,-1,0)),q=[];h.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh)q.push(m)});const hit=r.intersectObjects(q,false)[0];if(hit)top=hit.point.y}if(!top)top=X.H(hx,hz)+6;
 const D=V(-hx,0,-hz).normalize(),R=V(hx,top+.14,hz),Q=V(-D.z,0,D.x);Object.assign(e,{D,R,Q,gy:X.H(0,0)});
 /* a: forwards, b: up, c: to the right of someone who looks at the square from the roof */
 e.on=(a,b,c,o)=>o.set(R.x+D.x*a+Q.x*c,R.y+b,R.z+D.z*a+Q.z*c);const tall=()=>G.cam.aspect<.8;e.eye=(a,b,c)=>{const f=tall()?1.32:1;e.on(a*f,b*(tall()?1.08:1),c*f,e.P)};e.look=(a,b,c)=>e.on(a,b,c,e.K);e.at=(x,y,z)=>e.P.set(x,X.H(x,z)+y,z);e.to=(x,y,z)=>e.K.set(x,X.H(x,z)+y,z);
 e.face=Math.atan2(D.x,D.z)}
/* Искрица as she looks since the night of the lanterns, with the joints of the older little dragon, so every scene can go on moving
   her the way it always did: the scene turns the joints in n, and at the next step they become her new pose */
async function iskra(k=1){const D=window.nkDrake;if(!D||!window.nkFall?.small)throw new Error('no dragon');await D.load(HELP.ver||'');const y=window.nkFall.small(),o=new T.Group(),j=()=>({rotation:new T.Euler()}),n={jw:j(),hd:j(),nk:j(),'w-1':j(),w1:j()};
 n.hd.getWorldPosition=v=>y.bone.head.getWorldPosition(v);y.o.scale.multiplyScalar(1.12*k);y.o.position.z=-.5*k;/* her neck is longer than the old one's */o.add(y.o);y.mesh.material.color.multiplyScalar(1.7);y.mesh.castShadow=k===1;let t=Math.random()*9;
 const r={o,n,kid:y,fly:false,mv:false,mx:{timeScale:1,update(dt){t+=dt;const w=(n.w1.rotation.z-n['w-1'].rotation.z)/2,f=r.fly?1:0;
  Object.assign(y.S,{fly:f*.75,flap:f,fold:f?0:cl(1-Math.max(0,w)*1.5),low:f?0:.3,neck:.12-n.nk.rotation.x*.75,look:-n.hd.rotation.x*.8,tilt:n.hd.rotation.z*.8,turn:cl(n.hd.rotation.y,-.6,.6),jaw:Math.max(.01,n.jw.rotation.x*.55),shut:Math.sin(t*.9)>.985?1:0,heat:.14,tail:.6});
  for(const q in n)n[q].rotation.set(0,0,0);o.updateMatrixWorld(true);y.tick(dt,t,r.fly?6:4)}}};y.tick(0,0);return r}
async function drake(e){try{const r=await iskra();if(S!==e)return;e.o.add(r.o);e.dr=r;e.db=r.n;e.dp=V(0,0,0);e.dm={jaw:0,tilt:0,droop:0,nod:0,look:0};return}catch(q){console.warn('the older dragon plays',q)}
 const dr=await X.rig('cr_dragon:#ff9a5a');if(S!==e)return;dr.o.scale.setScalar(.5);e.o.add(dr.o);e.dr=dr;e.dp=V(0,0,0);dr.o.traverse(o=>{if(o.userData.n?.jw)e.db=o.userData.n});if(!e.db)throw new Error('no dragon');e.dm={jaw:0,tilt:0,droop:0,nod:0,look:0}}
/* people of the village take a place in the scene; everybody goes back to work afterwards */
function cast(e){e.ppl=[];e.put=(act,x,z,rx,rz,an)=>{const n=e.L.npcs.find(n=>n.act===act);if(!n)return null;const o=n.g.o,q={n,p:o.position.clone(),ry:o.rotation.y,an};o.position.set(x,X.H(x,z),z);o.rotation.y=Math.atan2(rx-x,rz-z);X.play(n.g,an);e.ppl.push(q);q.x=x;q.z=z;return q}}
function clear(e){const {G,L,o:g}=e,me=G.me.o;
 const keep=new Set([g,L.group,me,G.sun,G.hemi,G.sun.target,G.cam]);const hide=o=>{if(o&&o.visible){o.visible=false;e.hid.push(o)}};G.scene.children.forEach(o=>{if(!keep.has(o)&&o.type==='Group')hide(o);/* the golden beam is for lessons */if(o.isMesh&&o.position.y>20&&o.visible){hide(o);e.off.push(o)}});L.npcs.forEach(n=>{hide(n.lb);if(n.bang)hide(n.bang);if(['boyan','rashkov','santa','dragon'].includes(n.act)){hide(n.g.o);e.off.push(n.g.o)}});
 /* signs, name plates and portal rings are for playing, not for the story */
 L.group.traverse(o=>{if(o.isSprite&&o.material.map?.image?.width>=300)hide(o)});L.group.children.forEach(o=>{if(Math.hypot(o.position.x+5,o.position.z-15)<2.2)hide(o)});
 /* nothing else in the sky tonight: no airship in front of the Moon and no second dragon */
 L.group.children.forEach(o=>{if(o.type==='Group'&&o.position.y>15&&o.visible){hide(o);e.off.push(o)}});}
async function setup(e){stage(e);const {G,L,o:g,R,D,Q}=e;
 const pc=perch();pc.position.copy(R);pc.rotation.y=e.face;g.add(pc);e.pc=pc;
 const mo=moon();e.moon=mo;mo.position.set(R.x+D.x*330+Q.x*8,R.y+100,R.z+D.z*330+Q.z*8);mo.lookAt(R);g.add(mo);e.lan=lanterns(V(0,0,0),D,X.H);g.add(e.lan.o);e.str=stream();g.add(e.str.o);
 e.my=mine(you());g.add(e.my.o);e.ml=new T.PointLight('#ffb45a',0,7,1.6);g.add(e.ml);e.lp=V(-1.95,X.H(-1.95,11.7),11.7);
 e.warm=new T.PointLight('#ffb066',1.5,15,1.7);e.on(1.6,1.9,-1.4,e.warm.position);g.add(e.warm);e.cold=new T.PointLight('#aebcff',0,13,1.6);g.add(e.cold);
 await drake(e);if(S!==e)return;e.on(0,0,1.05,e.dp);e.dry=e.face;
 e.z=forgetting();e.z.o.scale.setScalar(1.12);e.z.o.visible=false;g.add(e.z.o);e.zp=V(12,0,-27);
 /* who is on the square tonight; everybody goes back to work afterwards */
 cast(e);const put=e.put;
 e.iva=put('shop',8.4,-4.2,4,2,'talk')||{x:8.4,z:-4.2};e.mit=put('forge',8.6,3.6,3,6,'talk')||{x:8.6,z:3.6};put('arena',-3.2,-8.6,3,-4,'talk');put('bard',-7.6,-3.4,0,4,'talk');put('race',-8.6,2.2,0,-2,'talk');
 {const c=own({color:lin('#8b93a0'),roughness:.4,metalness:.7}),w=own({color:lin('#7a5230'),roughness:.9}),k=new T.Group(),a=new T.Mesh(new T.BoxGeometry(.34,.17,.17),c),b=new T.Mesh(new T.CylinderGeometry(.03,.035,.62,8),w);a.position.y=.31;k.add(a,b);e.ham=k}
 clear(e);
 e.src=L.group.children.filter(o=>o.children.length>4&&Math.hypot(o.position.x,o.position.z)>14&&Math.hypot(o.position.x,o.position.z)<34).map(o=>o.position.clone());if(!e.src.length)e.src=[V(18,0,-16)];
 window.nkSky?.hold?.(.69,'clear');G.scene.add(g);X.ride();poses(e,0);e.lan.tick(0,0,1)}
/* the hero is placed here every picture, because the game itself puts them on the ground */
function hero(e,x,y,z,ry,an){const g=e.G.me,o=g.o;o.visible=true;o.position.set(x,y,z);o.rotation.y=ry;if(an&&e.an!==an){e.an=an;X.play(g,an,{fade:e.an?.2:0})}}
/* where your lantern is: on the roof, up among the others, the last one that shines, and empty on the ground */
function mineAt(e,id,i,u,t,dt,I){const m=e.my,o=m.o,up=e.on(12,7.1,3.2,V(0,0,0)),roof=e.on(.68,.02,.02,V(0,0,0));o.visible=true;o.scale.setScalar(.82);o.rotation.set(0,e.face,0);
 if(i<=I('fire')){o.position.copy(roof);m.show(id==='gift'?u*m.n/1.8:i<I('gift')?0:m.n);const k=id==='fire'?cl(e.hk||0):0;m.lit=k*(.85+.15*Math.sin(t*23))*.9;o.position.y+=k*.05}
 else if(i<=I('out')){m.show(m.n);m.lit=1;if(id==='fly')e.lk=u;else e.lk=99;const k=io(cl((e.lk-.3)/4.9));o.position.copy(roof).lerp(up,k);o.position.y+=Math.sin(k*Math.PI)*1.2+(k===1?Math.sin(t*.7)*.12:0);o.rotation.y=e.face+Math.sin(t*.5)*.25}
 else if(id==='last'){m.show(m.n*(1-cl((u-1.1)/2.7)));m.lit=1-seg(u,3.8,4.5);const k=cl((u-4.4)/2);o.position.copy(up);o.position.y+=.12*Math.sin(t*.7)*(1-k)-k*k*5;o.rotation.set(k*.5,e.face+k*1.2,k*.4);const v=Math.ceil(m.n*(1-cl((u-1.1)/2.7)));if(v!==e.lv){if(e.lv!=null)snd('puff');e.lv=v}}
 else if(i<I('run'))o.visible=false;
 else{const p=e.lp;m.show(0);m.lit=0;o.position.set(p.x,p.y+.02,p.z);o.rotation.set(.1,.5,-.24)}m.tick(t);e.ml.position.copy(o.position).y+=.5;e.ml.intensity=o.visible?m.lit*1.3:0}
function poses(e,dt){const b=BEATS[e.i]||BEATS[0],id=b.id,i=Math.max(0,e.i),u=e.u,t=e.t,I=k=>IX[k]??(IX[k]=idx(k)),R=e.R,D=e.D,m=e.dm,p=V(0,0,0);
 /* the player */
 if(i<I('hurry')||(id==='hurry'&&u<1.5)){const k=id==='hurry'?seg(u,.1,1.3):0;e.on(mix(-1.5,-.25,k),mix(-2.3,.02,k),-.95,p);hero(e,p.x,p.y,p.z,e.face,'walk')}
 else if(i<I('gone')){const w=e.wave>0;e.wave-=dt;const st=i>=I('out')&&(i>I('out')||u>4.6);e.on(st?-.1:.28,st?.02:e.sit??.02,-.95,p);let ry=e.face;if(['fire','joke','lamp','ask','vow','word'].includes(id))ry=turn(ry,e.face-1,.5*seg(u+(id==='joke'||id==='ask'?0:9),0,.7));hero(e,p.x,p.y,p.z,ry,w?null:st?'idle':'sit');if(w)e.an=''}
 else{const a=e.dp,k=id==='run'?seg(u,0,2.5):i>I('run')?1:0,x0=-15,z0=21.5,x1=a.x-.35,z1=a.z+2.55,x=mix(x0,x1,k),z=mix(z0,z1,k);hero(e,x,X.H(x,z),z,Math.atan2(a.x-x,a.z-z),k<1?'run':'idle')}
 /* Искрица */
 let fly=false,mv=false;const fl=e.dp;
 if(i<I('hurry')){e.on(0,Math.abs(Math.sin(t*3.4))*.1,1.05,fl);e.dry=e.face}
 else if(id==='hurry'){e.on(.1,Math.abs(Math.sin(t*6.4))*.34,1.05,fl);e.dry=turn(e.face,e.face+1.15,.95);mv=true}
 else if(i<=I('out')&&!(id==='out'&&u>4.9)){e.on(.05,0,1.05,fl);const h=['gift','fire','joke','lamp','ask','vow','word'].includes(id)?.75:0;e.dry+=(e.face+h-e.dry)*Math.min(1,dt*4)}
 else{/* down to the square: she stands between the figure and her friend */const k=id==='out'?seg(u,4.9,7.6)*.55:i<I('brave')?1:1,g=V(-3.4,X.H(-3.4,10.6),10.6);if(id==='out'){e.on(.05,0,1.05,p);fl.copy(p).lerp(g,k);fl.y+=Math.sin(k*Math.PI)*2.4;fly=true;e.dry=e.face}else{fl.copy(g);const h=Math.atan2(e.zp.x-g.x,e.zp.z-g.z);e.dry=i<I('run')?h:turn(h,Math.atan2(-.1,2.55),id==='run'?seg(u,2.3,3.4):1)}
  if(i<I('brave')){fl.y+=6;e.dr.o.visible=i<=I('out')}else e.dr.o.visible=true}
 mineAt(e,id,i,u,t,dt,I);
 const br=id==='brave'?seg(u,.2,.7)*(1-seg(u,2.4,3.6)):0,gone=i>I('brave')?1:id==='brave'?seg(u,2.4,3.8):0;m.droop+=(gone*(i>=I('who')?id==='sorry'?.6:.35:1)-m.droop)*Math.min(1,dt*4);m.tilt+=((id==='who'?1:0)-m.tilt)*Math.min(1,dt*2.2);m.nod=id==='count'?Math.max(0,Math.sin(u*7.5))*.13*(u<3.2?1:0):id==='word'?seg(u,3.6,4.1)*(1-seg(u,4.5,5))*.3:0;m.look+=((id==='why'||id==='count'||id==='fly'?.26:id==='blank'||id==='gift'||id==='fire'?-.2:0)-m.look)*Math.min(1,dt*3);
 e.dr.fly=fly;e.dr.mv=mv;e.dr.mx.update(dt);e.dr.o.position.copy(fl);e.dr.o.rotation.y=e.dry;const n=e.db,talk=e.tx?.who==='d'&&e.tx.n<e.tx.t.length;m.jaw+=((talk?.1+.24*Math.abs(Math.sin(t*13)):.02)-m.jaw)*Math.min(1,dt*18);n.jw.rotation.x=m.jaw+br*.4;if(i>0){n.hd.rotation.y*=.3;n.nk.rotation.x+=m.droop*.62-m.look+m.nod;n.hd.rotation.x+=m.droop*.3-m.look*.7+m.nod}n.hd.rotation.z=m.tilt*.42;for(const s of[-1,1]){n['w'+s].rotation.z-=s*m.droop*.5;n['w'+s].rotation.z+=s*br*.55;n['w'+s].rotation.y*=1-br}if(id==='count'&&u>3.3){const k=seg(u,3.3,3.8)*(1-seg(u,5.4,6));n['w-1'].rotation.z-=k*.6;n['w-1'].rotation.y*=1-k*.8}
 /* the figure: it never walks, it only comes nearer */
 const z=e.z,gz=i>=I('come')&&i<=I('gone');z.o.visible=gz;if(gz){const k=id==='come'?mix(.12,.56,cl(u/5.6)):id==='iva'?mix(.56,.63,cl(u/3.4)):id==='mit'?mix(.68,.76,cl(u/3.2)):id==='hush'?.78+.02*seg(u,0,4):id==='brave'?1:1,[x,y]=path(k);e.zp.set(x,X.H(x,y),y);const q=path(Math.min(1,k+.02));let ry=k<1?Math.atan2(q[0]-x,q[1]-y):e.zr??0;if(id==='hush')ry=turn(ry,Math.atan2(e.mit.x-x,e.mit.z-y),.8);if(id==='brave')ry=Math.atan2(fl.x-x,fl.z-y);const rf=Math.atan2(R.x-x,R.z-y);if(i===I('turn'))ry=turn(Math.atan2(fl.x-x,fl.z-y),rf,seg(u,.5,2.5));if(i>I('turn'))ry=rf;if(e.zr==null)e.zr=ry;e.zr=turn(e.zr,ry,Math.min(1,dt*(i>=I('turn')?9:3)));z.o.position.copy(e.zp);z.o.rotation.y=e.zr;z.go=['come','iva','mit'].includes(id)?1:0;z.lift=id==='hush'?seg(u,.1,.7)*(1-seg(u,4.6,5.5)):id==='brave'?seg(u,1.3,2.2)*(1-seg(u,3.6,4.6))*.72:0;z.U.dis.value=id==='gone'?seg(u,.2,2.3):0;z.tick(dt,t);e.cold.position.set(x,e.zp.y+2.4,y);D.cold=0;e.cold.position.x+=(R.x-x)*.09;e.cold.position.z+=(R.z-y)*.09}if(i>=I('run')){e.warm.position.set(fl.x-.6,fl.y+2.6,fl.z+2.6);e.warm.intensity=.08}e.cold.intensity+=((gz&&id!=='gone'?.75:0)-e.cold.intensity)*Math.min(1,dt*3);
 /* people stop in the middle of a word */
 for(const q of e.ppl){const o=q.n.g;if(!q.off&&e.gr.r>2&&Math.hypot(q.x-e.gx,q.z-e.gz)<e.gr.r-7.6){q.off=1;q.at=t}const k=q.off?cl((t-q.at)/.5):0,sp=(id==='iva'&&q===e.iva)||(id==='mit'&&q===e.mit)?seg(u,.3,.9)*.45:0;if(o.mx.timeScale!=null&&o.mx.timeScale!==undefined)o.mx.timeScale=Math.max(1-k,sp);if(e.wave>0&&!q.off&&o.name!=='cheer')X.play(o,'cheer');else if(e.wave<=0&&o.name!==q.an&&!q.off)X.play(o,q.an)}
 /* light, wind, colours */
 e.pc.userData.lamp[1].material.opacity=.5+.08*Math.sin(t*9);e.warm.intensity=(1.5+.12*Math.sin(t*8))*(i<I('come')?1:.8);e.lan.tick(dt,t,e.wd=(e.wd??1)+((e.wind-(e.wd??1))*Math.min(1,dt*1.4)));e.str.on=i>=I('come')&&i<I('turn')?1:0;e.str.tick(dt,V(e.zp.x,e.zp.y+.7,e.zp.z),e.src);
 const gr=e.gr;if(gr.on){if(e.gx==null){e.gx=10;e.gz=-24}gr.a+=(1-gr.a)*Math.min(1,dt*2);const want=[['come',8,28],['iva',28,33],['mit',33,38],['hush',38,42],['brave',42,58],['turn',58,420]].find(q=>q[0]===id);gr.r=want?mix(want[1],want[2],cl(u/b.len)):i>I('turn')?1500:gr.r}}
function tick(dt){const e=S;if(!e)return;if(e.G!==X.view()||e.G.L!==e.L){end(true);return}if(e.load)return;e.t+=dt;e.u+=dt;e.age+=dt;const b=e.B[e.i];/* the game shows people again when they are near */e.off.forEach(o=>{o.visible=false});e.def.poses(e,dt);
 if(e.tx){const x=e.tx;x.at+=dt;const n=Math.min(x.t.length,Math.floor(x.at*(x.who==='z'?22:32)));if(n>x.n){const s=Math.floor(n/3)>Math.floor(x.n/3)&&/\p{L}/u.test(x.t[n-1]);letters(n);if(s&&!window.nkVoice?.speaking?.())snd(x.who==='d'?'chirp':x.who==='z'?'whisper':x.who==='i'||x.who==='l'||x.who==='g'?'chirp':'hum')}}
 if(b.hold&&e.pick&&b.drain){/* the last one cannot be won: the harder you hold, the slower it goes, but it goes */const k=1-cl((e.u-.8)/(b.drain-.8));e.hk=k*(e.hd?1:.86);e.bar.style.transform=`scaleX(${e.hk})`;if(e.u>=b.drain){next();return}}
 else if(b.hold&&e.pick){e.hk+=dt*(e.hd?b.rate||.62:e.u>(b.slow||7)?.4:-.12);e.hk=cl(e.hk,0,1.05);e.bar.style.transform=`scaleX(${Math.min(1,e.hk)})`;if(e.hk>=1){snd('name');next();return}}
 const bk=e.def.black(e,b);if(Math.abs(bk-e.black)>.001){e.black=bk;e.d.querySelector('.stK').style.opacity=bk.toFixed(3)}if(e.G.post)e.def.light(e,b,e.G.post);
 if(!e.held?.()){e.lx*=1-Math.min(1,dt*1.6);e.ly*=1-Math.min(1,dt*1.6)}
 /* the name leaves her words letter by letter */if(b.lose&&e.tx&&e.u>b.lose[0]){const x=e.tx,l=[...x.t.slice(x.keep,x.keep+you().length)],k=Math.ceil(l.length*(1-cl((e.u-b.lose[0])/(b.lose[1]-b.lose[0]))));if(k!==x.left){if(x.left!=null)snd('puff');x.left=k;x.n=x.t.length;const p=e.d.querySelector('.stT p');if(p)p.textContent=x.t.slice(0,x.keep)+l.slice(0,k).join('')+(k<l.length?'...':'')}}
 if(b.len&&!b.pick&&!b.hold){const L=e.tx?Math.max(b.len,e.tx.t.length/(e.tx.who==='z'?22:32)+1.9):b.len;if(e.u>=L&&!(window.nkVoice?.speaking?.()&&e.u<L+5&&b.who))next()}}
/* the camera; returns true while it holds the picture */
function cam(c){const e=S;if(!e||e.load||!e.o)return false;const b=e.B[e.i];if(!b)return false;const u=X.calm()?1.5:e.u;if(b.cam)b.cam(e,u);e.def.cam?.(e,b,u,c);const P=e.P.clone(),K=e.K.clone();
 if(!X.calm()){P.y+=Math.sin(e.t*.8)*.02;K.x+=Math.sin(e.t*.53)*.03;K.y+=Math.sin(e.t*.67)*.03}
 if(e.lx||e.ly){const v=K.sub(P),l=Math.hypot(v.x,v.z),a=Math.atan2(v.x,v.z)+e.lx;K.set(P.x+Math.sin(a)*l,P.y+v.y+e.ly*l,P.z+Math.cos(a)*l)}
 if(!e.def.air){const gy=e.def.floor??X.H(P.x,P.z)+.35;if(P.y<gy)P.y=gy}c.position.copy(P);const f=e.fov*(c.aspect<.8?1.3:c.aspect<1.2?1.12:1);if(Math.abs(c.fov-f)>.01){c.fov=f;c.updateProjectionMatrix()}c.lookAt(K);if(e.lan){e.lan.eye=P;e.lan.pt.material.uniforms.h.value=X.root().clientHeight*(e.G.R.getPixelRatio?.()||1)}
 const z=e.G.post;if(z){z.dof=b.who&&b.id!=='count'&&b.id!=='why'?.55:0;z.focus=P.distanceTo(K)*(b.id==='who'?1.05:1.6)}return true}
function end(lost){const e=S;if(!e)return;S=null;const G=X.view();X.hush();e.d.remove();X.root()?.classList.remove('stIn');window.nkSky?.hold?.();try{e.def.close?.(e)}catch(q){console.error(q)}if(!G)return;if(G.post){G.post.grey=null;G.post.dof=0}
 e.hid.forEach(o=>{o.visible=true});(e.ppl||[]).forEach(q=>{q.n.g.o.position.copy(q.p);q.n.g.o.rotation.y=q.ry;if(q.n.g.mx.timeScale!=null)q.n.g.mx.timeScale=1;X.play(q.n.g,'idle')});
 if(e.o){e.o.parent?.remove(e.o);e.o.traverse(m=>{if(m.isMesh||m.isPoints){m.geometry?.dispose?.();if(m.material?.userData?.lin&&m.material.type!=='MeshStandardMaterial')m.material.dispose()}})}
 if(e.back){G.me.o.position.copy(e.back.p);G.me.o.rotation.y=e.back.ry;G.yaw=e.back.yaw;G.cam.fov=e.back.fov;G.cam.updateProjectionMatrix();G.camP=null;X.play(G.me,'idle')}
 if(!lost){X.busy2(null);e.done?.()}else if(G.busy)X.busy2(null)}
/* ---------- the lost word ----------
   Nobody in the valley speaks: the letters hang still in the air and two friends stand back to back. When the Shadow is gone
   the letters fall like leaves, and nine of them find each other. a: away from the tower, c: to the side */
const WORD='ИЗВИНЯВАЙ',ABC='АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯ';
const LOST=[
 {id:'still',len:6.8,on:e=>e.d.querySelector('.stP').classList.add('on'),cam:(e,u)=>{const k=io(cl(u/6.8));e.sea(mix(13,9.5,k),mix(3.4,1.9,k),mix(-3.5,-1,k));e.see(-4,mix(5,2.6,k),0);e.fov=52}},
 {id:'back',len:4.6,cam:(e,u)=>{e.sea(6.4-u*.08,1.25,.2);e.see(0,1.45,0);e.fov=40}},
 {id:'fall',len:8,on:()=>snd('name'),cam:(e,u)=>{const k=io(cl(u/7));e.sea(mix(6.2,8.2,k),mix(1.25,1.5,k),.1);e.see(0,mix(1.5,2.5,k),0);e.fov=mix(44,48,k)}},
 {id:'sorry',who:'x',t:'Извинявай!',len:5,cam:(e,u)=>{e.sea(5.2-u*.07,1.5,-.25);e.see(0,1.72,0);e.fov=38}},
 {id:'page',who:'s',t:'Намерих и последната страница: „И момичето, което помнеше всичко, каза името си...“ Нататък е празно.',len:9,cam:(e,u)=>{e.page.updateMatrixWorld(true);e.page.localToWorld(e.P.set(.05,.02-u*.006,(e.G.cam.aspect<.8?1.75:1.3)-u*.02));e.page.localToWorld(e.K.set(0,-.03-u*.006,0));e.fov=40}},
 {id:'mem',who:'h',t:'Кога е рожденият ден на сина ми? Как беше песента? Колко ти дължа?',len:7.4,cam:(e,u)=>{e.sea(4.9-u*.05,1.35,-3.3+u*.1);e.see(1.1,1,.45);e.fov=48}},
 {id:'girl',who:'g',t:'В петък. Ето така. Две монети. А някой иска ли да поиграем?',len:7.4,cam:(e,u)=>e.face('g',.62,1,2.5-u*.05,34,.18)},
 {id:'later',who:'h',t:'После, после!',len:5.4,cam:(e,u)=>{e.sea(5.6+u*.16,1.15,-2.3);e.see(.2,.95,.2);e.fov=44}},
 {id:'want',pick:['Аз искам.','Хайде, сега!'],cam:(e,u)=>e.face('g',.1,1,2.2-Math.min(u,8)*.05,32,.12)},
 {id:'self',who:'z',t:'Това... аз ли съм?',len:7.6,cam:(e,u)=>e.face('z',.42,1,2.9-u*.08,34,.22)},
 {id:'last',len:6.4,cam:(e,u)=>{const k=io(cl(u/6.4));e.sea(mix(7,13,k),mix(1.7,5.4,k),mix(1.5,3,k));e.see(-3,mix(1.6,3.4,k),0);e.fov=50}}];
/* letters of light: one picture with the whole alphabet, one small sheet for each letter */
function letters2(n){const N=6,c=document.createElement('canvas');c.width=c.height=N*96;const x=c.getContext('2d');x.font='700 74px Philosopher,Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';[...ABC].forEach((l,i)=>x.fillText(l,(i%N+.5)*96,((i/N|0)+.54)*96));
 const t=new T.CanvasTexture(c);t.anisotropy=4;const g=new T.PlaneGeometry(1,1),I=new Float32Array(n),C=new Float32Array(n*4),L=[];
 for(let i=0;i<n;i++){const w=i<WORD.length;I[i]=w?ABC.indexOf(WORD[i]):Math.floor(rnd(i,1)*ABC.length);const a=rnd(i,2)*17-4.5,b=(rnd(i,3)-.5)*22;L.push({w,a,b,h:1.1+rnd(i,4)*6.6,s:w?.5:.2+rnd(i,5)*.34,q:rnd(i,6)*TAU,v:.55+rnd(i,7)*.6,d:rnd(i,8)*2.6})}
 g.setAttribute('ix',new T.InstancedBufferAttribute(I,1));const ca=new T.InstancedBufferAttribute(C,4);g.setAttribute('co',ca);
 const m=new T.InstancedMesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{m:{value:t}},vertexShader:'attribute float ix;attribute vec4 co;varying vec2 v;varying vec4 c;void main(){float n=6.;v=vec2((mod(ix,n)+uv.x)/n,1.-(floor(ix/n)+1.-uv.y)/n);c=co;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;varying vec2 v;varying vec4 c;void main(){float a=texture2D(m,v).a*c.a;if(a<.02)discard;gl_FragColor=vec4(c.rgb,a);}'}),n);m.frustumCulled=false;return {m,L,C,ca,D:new T.Object3D()}}
function lastPage(){const c=document.createElement('canvas');c.width=640;c.height=800;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,640,800);q.addColorStop(0,'#cbb58a');q.addColorStop(1,'#a98f63');x.fillStyle=q;x.fillRect(0,0,640,800);for(let i=0;i<500;i++){x.fillStyle=rnd(i,4)>.5?'rgba(80,52,22,.05)':'rgba(255,240,205,.06)';x.beginPath();x.arc(rnd(i,1)*640,rnd(i,2)*800,3+rnd(i,3)*26,0,7);x.fill()}
 x.fillStyle='#2a190c';x.font='italic 50px Philosopher,Georgia,serif';['И момичето, което','помнеше всичко,','каза името си...'].forEach((l,i)=>x.fillText(l,84,150+i*76));/* after that only the lines where words should be */x.strokeStyle='rgba(60,36,14,.20)';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(84,396+i*76);x.lineTo(556,396+i*76);x.stroke()}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;const g=new T.PlaneGeometry(.64,.8,8,10),a=g.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getX(i)*4.2)*.018+a.getY(i)*a.getY(i)*.07);g.computeVertexNormals();return new T.Mesh(g,own({map:t,roughness:.92,side:T.DoubleSide,emissive:lin('#8a6a3c'),emissiveMap:t,emissiveIntensity:.1}))}
/* the long braid of a girl, on a grown cloak: that is how the player knows */
function braid(){const {blob,merge}=B,g=[],hair=lin('#2c211b'),band=lin('#5b93ee');for(let i=0;i<11;i++){const y=-i*.105,s=i%2?1:-1,r=.075*(1-i*.035);g.push(blob([r,.085,r*.9],{d:6,n:0,at:[s*.026+Math.sin(i*.3)*.03,y,.02*Math.sin(i*.5)],paint:()=>hair}))}g.push(blob([.062,.03,.062],{d:6,n:0,at:[0,-1.18,0],paint:()=>band}),blob([.045,.12,.045],{d:6,n:0,at:[0,-1.3,0],paint:()=>hair}));const m=new T.Mesh(merge(g),own({vertexColors:true,roughness:.8,emissive:lin('#24304c'),emissiveIntensity:.3}));m.frustumCulled=false;return m}
/* a clear place in front of the land's tower. a: away from the tower, c: to the side */
function yard(e,A){const {G,L}=e,F=bed({castle:L.castle});e.pt=(a,c,o)=>{const p=F.at(a+A,c);o=o||V(0,0,0);return o.set(p.x,X.H(p.x,p.z),p.z)};const y0=e.gy=e.pt(0,0).y;
 e.sea=(a,b,c)=>{e.pt(a,c,e.P);e.P.y=Math.max(e.P.y+.5,y0+b);e.nr=G.cam.aspect<.8?1.35:0};e.see=(a,b,c)=>{e.pt(a,c,e.K);e.K.y=y0+b;if(e.nr){const y=e.P.y;e.P.sub(e.K).multiplyScalar(e.nr).add(e.K);e.P.y=y;e.nr=0}};e.ry=a=>Math.atan2(F.O.x,F.O.z)+a;
 clear(e);e.walk=L.group.children.filter(o=>{let s=0;if(o.visible)o.traverse(m=>{s=s||m.isSkinnedMesh});return s});e.hid.push(...e.walk,...(L.amb||[]).filter(o=>o.visible))}
/* people of a memory are made of blue light; the list holds their materials */
function lightUp(o){const l=[],pre=[];o.traverse(m=>{if(!m.isMesh)return;m.castShadow=false;const q=[].concat(m.material)[0],sk=!!m.isSkinnedMesh,cut=q?.alphaTest||0;
 /* the light follows the painted face and hair, so a memory has eyes and a look, not only an outline */
 const k=m.material=new T.MeshBasicMaterial({color:new T.Color(.32,.62,1.5),map:q?.map||null,alphaTest:cut,transparent:true,opacity:0,skinning:sk,side:q?.side??T.FrontSide,blending:T.AdditiveBlending,depthWrite:false});
 if(k.map){k.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','{vec4 c=texture2D(map,vUv);float g=sqrt(dot(c.rgb,vec3(.3,.55,.15)));diffuseColor.rgb*=.42+1.45*g;diffuseColor.a*=mix(1.,c.a,'+(cut?'1.':'0.')+');}')};k.customProgramCacheKey=()=>'nkMem'+(cut?1:0)}
 l.push(k);pre.push([m,k,sk,cut])});
 /* only what is in front shines: otherwise teeth and eyes glow through the skin */
 for(const [m,k,sk,cut]of pre){const d=new T.MeshBasicMaterial({map:cut?k.map:null,alphaTest:cut,transparent:true,skinning:sk,side:k.side,colorWrite:false});Object.defineProperty(d,'visible',{get:()=>k.opacity>.02});const c=sk?new T.SkinnedMesh(m.geometry,d):new T.Mesh(m.geometry,d);if(sk)c.bind(m.skeleton,m.bindMatrix);c.position.copy(m.position);c.quaternion.copy(m.quaternion);c.scale.copy(m.scale);c.frustumCulled=m.frustumCulled;c.renderOrder=8;m.renderOrder=9;/* after everything else that can be seen through */m.parent.add(c)}
 return l}
const headOf=o=>{let h=null;o.traverse(q=>{if(q.isBone&&!h&&/head$/i.test(q.name))h=q});return h||o};
async function setupLost(e){const {G,L}=e,g=new T.Group(),me=G.me.o;e.o=g;e.back={p:me.position.clone(),ry:me.rotation.y,yaw:G.yaw,fov:G.cam.fov,vis:me.visible,car:G.carV};e.ppl=[];
 yard(e,19);
 const [st,za,gi,...cr]=await Promise.all(['j_poet','j_scribe','nezab','j_shop','j_trad','j_gran'].map(k=>X.rig(k)));if(S!==e)return;Object.assign(e,{st,za,gi,cr});g.add(st.o,za.o);
 e.gm=[];[gi,...cr].forEach((q,i)=>{q.o.scale.multiplyScalar(i?1:.7);g.add(q.o);const l=lightUp(q.o);e.gm.push(l)});e.gg=X.glow('#6aa8ff',5);g.add(e.gg);
 await Promise.all([window.nkDrake?.load(HELP.ver),window.nkFall?.cloth()]).catch(()=>0);if(S!==e)return;
 try{const y=e.kid=window.nkFall.small();y.o.scale.multiplyScalar(1.12);g.add(y.o);e.z=window.nkFall.shade();e.z.o.scale.setScalar(.66);e.eyes=[]}catch(q){console.warn(q);e.kid=null;await drake(e);if(S!==e)return;e.z=forgetting();e.z.br.visible=true;e.eyes=[-1,1].map(s=>{const o=X.glow('#cfe2ff',.13);o.position.set(s*.1,.02,.36);o.material.fog=false;e.z.hd.add(o);return o})}
 e.z.o.visible=false;g.add(e.z.o);if(e.kid){e.bd=braid();e.bd.position.set(.24,2.2,.40);e.z.hd.add(e.bd)}
 const hv=V(0,0,0);e.hb={g:headOf(gi.o),z:e.z.hd};/* a close picture of one face, seen from its own front */
 e.face=(k,dx,dz,far,fov,drop)=>{const z=k==='z',q=e.hb[k],o=z?e.z.o:e.gi.o;o.updateMatrixWorld(true);q.getWorldPosition(hv);if(z&&e.kid)hv.y+=2.5*.66;const a=o.rotation.y+Math.atan2(dx,dz),f=far*(G.cam.aspect<.8?1.25:1);e.P.set(hv.x+Math.sin(a)*f,hv.y+.04,hv.z+Math.cos(a)*f);e.K.set(hv.x,hv.y-drop,hv.z);e.fov=fov};
 e.le=letters2(X.q()>1?110:210);g.add(e.le.m);e.page=lastPage();g.add(e.page);
 e.warm=new T.PointLight('#ffc070',0,22,1.4);g.add(e.warm);e.pt(2.4,0,e.warm.position).y+=3;e.near=new T.PointLight('#ffdca8',.5,12,1.6);g.add(e.near);e.pt(5,-1,e.near.position).y+=2.6;e.cold=new T.PointLight('#7fb0ff',0,14,1.4);g.add(e.cold);
 window.nkSky?.hold?.(.715,'clear');G.scene.add(g);X.ride();posesLost(e,0)}
function posesLost(e,dt){const b=e.B[e.i]||e.B[0],id=b.id,ix=k=>e.B.findIndex(q=>q.id===k),i=Math.max(0,e.i),u=e.u,t=e.t,W=e.pt(0,0),put=(r,a,c,ry)=>{e.pt(a,c,W);r.o.position.copy(W);r.o.rotation.y=ry;r.mx.update(dt)};
 for(const o of e.walk)o.visible=false;for(const o of e.G.L.amb||[])o.visible=false;
 const mc=e.G.me.cur;if(mc&&u>.4&&mc.getEffectiveWeight()<.01)mc.stopFading().setEffectiveWeight(1);
 const past=i>=ix('mem')&&i<=ix('want'),fell=i>ix('fall'),alone=id==='later'?seg(u,.7,4.4):i>ix('later')?1:0;
 if(e.was!==id){e.was=id;for(const r of[e.st,e.za,e.gi])X.play(r,'idle');for(const r of e.cr)X.play(r,id==='later'?'walk':'idle')}
 /* two friends: back to back, then face to face, then side by side with one page */
 const k=id==='fall'?seg(u,4.6,6.6):fell?1:0,c=mix(2.5,id==='sorry'?mix(1.5,.75,seg(u,.2,2.4)):fell?.75:1.5,k),R=Math.PI/2;put(e.st,0,-c,e.ry(turn(R,-R,k)));put(e.za,0,c,e.ry(turn(-R,R,k)));e.st.o.visible=e.za.o.visible=!past&&id!=='self';
 /* the page: he holds it, you read over his arm */
 e.page.visible=id==='page';if(e.page.visible){e.pt(1.15,-.5,W);e.page.position.set(W.x,e.gy+1.3,W.z);e.page.rotation.set(-.5+Math.sin(t*.8)*.012,e.ry(0),Math.sin(t*.6)*.015,'YXZ');e.st.o.visible=e.za.o.visible=false}
 /* you and Искрица */
 e.pt(5.6,-1.5,W);hero(e,W.x,W.y,W.z,e.ry(Math.PI-.25),'idle');const seen=['still','last'].includes(id);e.G.me.o.visible=seen;const D=e.kid||e.dr;e.pt(5.4,.4,W);D.o.position.copy(W);D.o.rotation.y=e.ry(Math.PI+.1);D.o.visible=seen;
 if(e.kid){Object.assign(e.kid.S,{fold:1,low:.35,neck:.05,look:id==='still'?.28:.1,tilt:0,turn:0,jaw:.01,shut:Math.sin(t*.9)>.985?1:0,heat:.12,tail:.6});e.kid.o.updateMatrixWorld(true);e.kid.tick(dt,t,3)}else{D.fly=D.mv=false;D.mx.update(dt)}
 /* a memory made of blue light: they all ask, they all go, she stays */
 const s=past?(id==='mem'?seg(u,.2,1.6):1):id==='self'?1-seg(u,0,1.6):0;e.gm.forEach((l,j)=>{const o=(j?e.cr[j-1]:e.gi).o,q=j?s*(past?1-alone:0)*.2:s*.34;o.visible=q>.005;l.forEach(m=>{m.opacity=q})});
 if(s>.01){const gz=id==='want'||id==='girl'?0:id==='mem'?-.35+Math.sin(u*1.5)*.7:-.15;put(e.gi,.2,-.2,e.ry(gz));e.cr.forEach((q,j)=>{const w=id==='later'?u*.85:alone*4;const a0=1.55+j*.95,c0=.75+j*.62;put(q,a0+w*.7,c0+w*.75,id==='later'||alone?e.ry(.82):Math.atan2(...(()=>{const A=e.pt(a0,c0,V(0,0,0)),Z=e.gi.o.position;return [Z.x-A.x,Z.z-A.z]})()))});e.pt(.2,-.2,e.gg.position).y+=.85}
 e.gg.visible=s>.01;e.gg.material.opacity=s*.2;
 /* she stands where the girl stood, and looks at her own hands */
 const z=e.z,on=id==='self'||id==='last';z.o.visible=on;if(on){e.pt(.2,-.2,W);z.o.position.copy(W);z.o.position.y+=e.kid?.5:0;z.o.rotation.y=e.ry(0);z.go=0;z.lift=0;z.eye=1;const hands=id==='self'?seg(u,2,4)*.55:.55;z.reach=hands;z.both=hands;z.U.dis.value=id==='self'?1-seg(u,.5,2.6):seg(u,.3,2.8);z.tick(dt,t);if(e.bd){e.bd.visible=z.U.dis.value<.45;e.bd.rotation.z=Math.sin(t*.8)*.05;e.bd.rotation.x=Math.sin(t*.6)*.04}const bl=Math.sin(t*.9)>.985?.1:1;for(const q of e.eyes)q.material.opacity=(1-z.U.dis.value)*.7*bl}
 /* the letters: still, then they fall like leaves; nine find each other above the two friends */
 const {m,L,C,ca,D:O}=e.le,cam=e.G.cam,tf=id==='fall'?u:fell?20:0,wk=id==='fall'?seg(u,1.6,4.8):id==='sorry'?1:0,wo=id==='sorry'?1-seg(u,3.6,5):id==='fall'?1:0,small=e.G.cam.aspect<.8?.62:1;m.visible=id!=='page'&&id!=='girl'&&id!=='want'&&id!=='self';
 if(m.visible){L.forEach((q,j)=>{const f=Math.max(0,tf-q.d-(q.w?0:.2)),lo=q.h-f*q.v,y=Math.max(.05,lo),down=lo<=.05,sw=down?0:Math.min(1,f),x=q.b+Math.sin(t*1.3+q.q)*.35*sw,a=q.a+Math.cos(t*1.1+q.q)*.25*sw;let sc=q.s,al=down?.75:.62,g=cl(tf>0?.25+f*.4:0);
   e.pt(a,x,W);O.position.set(W.x,W.y+y,W.z);if(down)O.rotation.set(-Math.PI/2,0,q.q,'YXZ');else O.rotation.set(Math.sin(t*1.7*sw+q.q)*.5*sw,e.ry((rnd(j,9)-.5)*1.1),Math.sin(q.q)*.35+Math.sin(t*1.4+q.q)*.4*sw,'YXZ');
   if(q.w){if(!fell||id==='sorry'){const p=e.pt(0,-(j-4)*.52*small,V(0,0,0));p.y=e.gy+2.75+Math.sin(t*1.2+j*.6)*.03;O.position.lerp(p,wk);O.rotation.set(O.rotation.x*(1-wk),turn(O.rotation.y,e.ry(0),wk),O.rotation.z*(1-wk),'YXZ');sc=mix(q.s,.68*small,wk);al=mix(.62,1,wk)*wo;g=Math.max(g,wk)}else al=0}
   if(past)al*=.25;O.scale.setScalar(sc);O.updateMatrix();m.setMatrixAt(j,O.matrix);const w=q.w?wk*1.3:0;C[j*4]=mix(.42,1.25+w,g);C[j*4+1]=mix(.47,.78+w*.62,g);C[j*4+2]=mix(.60,.30+w*.25,g);C[j*4+3]=al});m.instanceMatrix.needsUpdate=true;ca.needsUpdate=true}
 e.warm.intensity=(id==='fall'?seg(u,.5,4.5):fell&&!past&&id!=='self'?1:0)*1.35;e.near.intensity=past||id==='self'?.12:.5;e.cold.intensity=s*1.2+(on?(1-z.U.dis.value)*2.4:0);e.pt(on?2.6:1.9,on?1.5:.6,e.cold.position).y+=2.1}
/* ---------- the eighth slice ----------
   Two loaves in quarters, seven at the table, one small chair with nobody on it. Then the night it began: a closed door */
const SEAT={o:[-1.05,-2.25],k:[-1.05,-.75],u:[-1.05,2.25],a:[1.05,-2.25],m:[1.05,2.25],me:[1.05,-.75],d:[0,2.85]},GAP=[-1.05,.75];
const SLICE=[
 {id:'table',len:7,on:e=>e.d.querySelector('.stP').classList.add('on'),cam:(e,u)=>{const k=io(cl(u/7));e.sea(mix(7.5,4.2,k),mix(3.6,2.5,k),mix(-4.6,-.4,k));if(e.nr)e.nr=1.8;e.see(-.6,mix(1,.95,k),mix(0,.4,k));e.fov=mix(50,42,k)}},
 {id:'gran',who:'k',t:'И баба ми режеше осем. Казваше: „Това е за момиченцето“.',len:6.4,cam:(e,u)=>e.face('k',.35,1,1.7-u*.03,34,.12)},
 {id:'gap',len:5,cam:(e,u)=>{e.sea(1.15-u*.06,2.05,1.35-u*.05);e.see(-.85,.86,.75);e.fov=42}},
 {id:'ask',who:'g',t:'Батко, буден ли си? Може ли да поговорим?',len:7,cam:(e,u)=>{e.sea(4.3-u*.08,1.15,-1.9+u*.05);e.see(.5,.98,.05);e.fov=42}},
 {id:'late',who:'y',t:'Късно е. Утре.',len:6.8,cam:(e,u)=>{e.sea(3+u*.04,.8,2-u*.03);e.see(.3,.9,.05);e.fov=44}},
 {id:'hill',len:8.4,on:()=>snd('lull'),cam:(e,u)=>{const k=io(cl(u/8));e.sea(mix(9.4,10,k),mix(1,.7,k),-2.4);e.see(6,mix(1,4.2,k),0);e.fov=mix(44,60,k)}},
 {id:'mine',who:'g',t:'Чакай! Този не! Това е името ми!',len:7,on:()=>snd('chime'),cam:(e,u)=>{e.pt(7.7,-.5,e.P);e.P.y=e.gy+1.75+u*.42;e.pt(6.15,.05,e.K);e.K.y=e.gy+1.2+u*.06;e.fov=46}},
 {id:'word',who:'o',t:'„Утре.“ Тя шепне моята дума.',len:6.6,cam:(e,u)=>e.face('o',.3,1,1.65-u*.04,33,.1)},
 {id:'light',hold:'Задръж: запали свещ за нея',cam:(e,u)=>{e.sea(1.05,1.9,1.2);e.see(-.75,.9,.78);e.fov=mix(44,38,io(cl(e.hk||0)))}},
 {id:'eight',len:7,on:()=>snd('name'),cam:(e,u)=>{const k=io(cl(u/7));e.sea(mix(3.4,8.6,k),mix(2.1,4.4,k),mix(.75,-2.5,k));if(e.nr)e.nr=1.8;e.see(-.8,mix(.95,1.2,k),mix(.75,0,k));e.fov=46}}];
/* table, chairs, two loaves in quarters */
function feast(){const g=new T.Group(),{merge}=B,wood=own({color:lin('#5a3b24'),roughness:.9}),w2=own({color:lin('#7a5232'),roughness:.9}),box=(m,w,h,d,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 for(let i=0;i<4;i++)box(i%2?wood:w2,6.3,.07,.27,0,.78,(i-1.5)*.28);for(const x of[-2.8,2.8])for(const z of[-.4,.4])box(wood,.12,.76,.12,x,.38,z);box(wood,5.6,.08,.08,0,.3,0);
 const seat=([a,c],k)=>{const s=a<0?-1:1,z=a*.86;/* seen along the table, x runs the other way */c=-c;box(w2,.5*k,.06,.46*k,c,.46,z);for(const x of[-1,1]){box(wood,.06,.46,.06,c+x*.2*k,.23,z-s*.18*k);box(wood,.06,1.16,.06,c+x*.2*k,.58,z+s*.2*k)}for(const y of[.72,1.06])box(w2,.46*k,.13,.04,c,y,z+s*.2*k)};seat(GAP,.8);
 const crust=own({color:lin('#b87a3a'),roughness:.85}),crumb=own({color:lin('#f0d9a4'),roughness:.95,side:T.DoubleSide,emissive:lin('#d8b46a'),emissiveIntensity:.35}),plate=own({color:lin('#d8d2c4'),roughness:.6});
 [...Object.values(SEAT),GAP].forEach(([a,c],i)=>{const z=Math.sign(a)*.33;c=-c;const p=new T.Mesh(new T.CylinderGeometry(.17,.13,.025,20),plate);p.position.set(c,.83,z);const q=new T.Group(),t=.09,cy=new T.Mesh(new T.CylinderGeometry(.21,.21,t,10,1,false,0,Math.PI/2),crust);q.add(cy);for(const y of[0,Math.PI/2]){const f=new T.Mesh(new T.PlaneGeometry(.21,t),crumb);f.position.set(Math.sin(y)*.105,0,Math.cos(y)*.105);f.rotation.y=y-Math.PI/2;q.add(f)}q.position.set(c-.07,.89,z-.07);q.rotation.y=.2+i*.7;p.castShadow=q.castShadow=true;g.add(p,q)});return g}
function oldDoor(){const g=new T.Group(),m=()=>new T.MeshBasicMaterial({color:new T.Color(.22,.45,1.1),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),add=(w,h,d,x,y,k)=>{const q=m();q.userData.k=k;const o=new T.Mesh(new T.BoxGeometry(w,h,d),q);o.position.set(x,y,0);g.add(o);return o};
 for(let i=0;i<5;i++)add(.19,1.95,.05,(i-2)*.2,1.04,.34);add(.12,2.2,.14,-.6,1.1,.6);add(.12,2.2,.14,.6,1.1,.6);add(1.32,.12,.14,0,2.2,.6);add(.96,.08,.07,0,.55,.5);add(.96,.08,.07,0,1.6,.5);add(.07,.07,.12,.36,1.05,1);
 const l=new T.Mesh(new T.PlaneGeometry(1,.9),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k;void main(){float a=pow(v.y,2.2)*smoothstep(0.,.16,v.x)*smoothstep(1.,.84,v.x);gl_FragColor=vec4(vec3(1.9,1.05,.38)*k*a,a*k);}'}));l.rotation.x=-Math.PI/2;l.position.set(0,.05,.5);g.add(l);g.userData={l,set(s,k){g.visible=s>.01;g.children.forEach(o=>{if(o!==l)o.material.opacity=s*o.material.userData.k});l.material.uniforms.k.value=s*k}};return g}
async function setupSlice(e){const {G,L}=e,g=new T.Group(),me=G.me.o;e.o=g;e.back={p:me.position.clone(),ry:me.rotation.y,yaw:G.yaw,fov:G.cam.fov,vis:me.visible,car:G.carV};e.ppl=[];yard(e,14);
 const [k,o,u,a,m,gi]=await Promise.all(['j_count','elder','teacherm','j_gran','j_trad','nezab'].map(q=>X.rig(q)));if(S!==e)return;e.at8={k,o,u,a,m};for(const q in e.at8)g.add(e.at8[q].o);e.gi=gi;gi.o.scale.multiplyScalar(.7);g.add(gi.o);e.gm=lightUp(gi.o);e.hg=headOf(gi.o);e.gg=X.glow('#6aa8ff',4.5);g.add(e.gg);
 await window.nkDrake?.load(HELP.ver).catch(()=>0);if(S!==e)return;try{const y=e.kid=window.nkFall.small();y.o.scale.multiplyScalar(1.12);g.add(y.o)}catch(q){console.warn(q);e.kid=null;await drake(e);if(S!==e)return}
 e.fe=feast();e.pt(0,0,e.fe.position);e.fe.rotation.y=e.ry(0);g.add(e.fe);e.door=oldDoor();e.pt(0,0,e.door.position);e.door.rotation.y=e.ry(0);g.add(e.door);
 /* sixteen paper lanterns; the last one is blue */
 e.la=[...Array(16)].map((_,i)=>{const b=i===15,q=new T.Group(),p=new T.Mesh(new T.CylinderGeometry(.13,.1,.3,8),new T.MeshBasicMaterial({color:b?new T.Color(.12,.42,1.7):new T.Color(2.1,1.05,.36),transparent:true})),h=X.glow(b?'#5aa0ff':'#ffb060',b?1.9:1.3);q.add(p,h);q.visible=false;g.add(q);return {q,p,h,b,x:(rnd(i,1)-.5)*3.4,z:(rnd(i,2)-.5)*3,v:.75+rnd(i,3)*.35,w:rnd(i,4)*TAU}});
 e.can=new T.Group();const cw=new T.Mesh(new T.CylinderGeometry(.045,.055,.2,12),own({color:lin('#efe6d2'),roughness:.7,emissive:lin('#ff9a4a'),emissiveIntensity:0})),fl=new T.Mesh(new T.SphereGeometry(.028,10,10),new T.MeshBasicMaterial({color:new T.Color(3,1.7,.6)})),ha=X.glow('#ffb45a',.9);fl.scale.set(.8,1.9,.8);fl.position.y=.15;ha.position.y=.15;e.can.add(cw,fl,ha);e.can.userData={cw,fl,ha};e.can.position.set(-GAP[1]-.3,.92,-.3);e.fe.add(e.can);
 const hv=V(0,0,0);e.hb={k:headOf(k.o),o:headOf(o.o)};e.face=(q,dx,dz,far,fov,drop)=>{const r=e.at8[q].o;r.updateMatrixWorld(true);e.hb[q].getWorldPosition(hv);hv.y+=.08;const a=r.rotation.y+Math.atan2(dx,dz),f=far*(G.cam.aspect<.8?1.25:1);e.P.set(hv.x+Math.sin(a)*f,hv.y+.06,hv.z+Math.cos(a)*f);e.K.set(hv.x,hv.y-drop,hv.z);e.fov=fov};
 e.warm=new T.PointLight('#ffb566',1,14,1.4);g.add(e.warm);e.pt(.2,.2,e.warm.position).y+=2.6;e.near=new T.PointLight('#ffdca8',.5,12,1.6);g.add(e.near);e.pt(3.6,-1.4,e.near.position).y+=2.3;e.cold=new T.PointLight('#7fb0ff',0,14,1.4);g.add(e.cold);
 window.nkSky?.hold?.(.715,'clear');G.scene.add(g);X.ride();posesSlice(e,0)}
function posesSlice(e,dt){const b=e.B[e.i]||e.B[0],id=b.id,ix=k=>e.B.findIndex(q=>q.id===k),i=Math.max(0,e.i),u=e.u,t=e.t,W=e.pt(0,0),past=i>=ix('ask')&&i<=ix('mine');
 for(const o of e.walk)o.visible=false;for(const o of e.G.L.amb||[])o.visible=false;const mc=e.G.me.cur;if(mc&&u>.4&&mc.getEffectiveWeight()<.01)mc.stopFading().setEffectiveWeight(1);
 if(e.was!==id){e.was=id;for(const q in e.at8)X.play(e.at8[q],'idle');X.play(e.gi,id==='hill'?'walk':'idle')}
 /* everybody looks at the place where nobody sits */
 const G0=e.pt(...GAP,V(0,0,0)),close=['gap','light'].includes(id);for(const q in e.at8){const [a,c]=SEAT[q],r=e.at8[q];e.pt(a*1.12,c,W);r.o.position.copy(W);const front=e.ry(a<0?0:Math.PI),to=Math.atan2(G0.x-W.x,G0.z-W.z);r.o.rotation.y=turn(front,to,id==='word'&&q==='o'||id==='gran'&&q==='k'?.25:.55);r.o.visible=!past;r.mx.update(dt)}
 const [ma,mc2]=SEAT.me;e.pt(ma*1.25,mc2,W);hero(e,W.x,W.y,W.z,e.ry(Math.PI-.5),'idle');e.G.me.o.visible=!past&&!close;const D=e.kid||e.dr;e.pt(0,SEAT.d[1]+1.15,W);D.o.position.copy(W);D.o.rotation.y=Math.atan2(G0.x-W.x,G0.z-W.z);D.o.visible=!past&&!close;
 if(e.kid){Object.assign(e.kid.S,{fold:1,low:.25,neck:-.05,look:.05,tilt:.1,turn:0,jaw:.01,shut:Math.sin(t*.9)>.985?1:0,heat:.12,tail:.6});e.kid.o.updateMatrixWorld(true);e.kid.tick(dt,t,3)}else{D.fly=D.mv=false;D.mx.update(dt)}
 e.fe.visible=!past;const cf=id==='light'?cl((e.hk||0)*1.05):i>ix('light')?1:0,C=e.can.userData;C.fl.visible=C.ha.visible=cf>.55;C.cw.material.emissiveIntensity=cf*.3;C.ha.material.opacity=seg(cf,.55,1)*(.8+.08*Math.sin(t*9));C.fl.scale.y=1.9+.2*Math.sin(t*11);
 /* the night it began. The light under the door goes out */
 const s=id==='ask'?seg(u,.2,1.7):past?1:0,ds=id==='ask'||id==='late'?s:id==='hill'?1-seg(u,0,1.6):0,lit=id==='ask'?1:id==='late'?1-seg(u,2.6,3.2):0;if(id==='late'&&u>2.6&&!e.off1){e.off1=1;snd('puff')}e.door.userData.set(ds,lit);
 e.gi.o.visible=e.gg.visible=past;if(past){const far=id==='hill'?mix(1.15,6,seg(u,0,3.6)):id==='mine'?6:1.15;e.pt(far,.05,W);e.gi.o.position.copy(W);const walk=id==='hill'&&u<3.6;e.gi.o.rotation.y=id==='ask'?e.ry(Math.PI):id==='late'?e.ry(turn(Math.PI,.35,seg(u,4.2,6))):walk?e.ry(0):e.ry(id==='mine'?.4:turn(0,-.9,seg(u,3.6,5)));if(id==='hill'&&!walk&&!e.st1){e.st1=1;X.play(e.gi,'idle',{fade:.3})}e.gi.mx.update(dt);/* she looks up after it */if(id==='mine'||id==='hill'&&u>4)e.hg.rotation.x-=.55*(id==='mine'?1:seg(u,4,5.4));e.gm.forEach(m=>{m.opacity=s*.38});e.gg.position.copy(W);e.gg.position.y+=.85;e.gg.material.opacity=s*.22}
 /* one by one she lets her memories go */
 e.la.forEach((l,j)=>{const at=2.6+j*.3,f=id==='hill'?u-at:id==='mine'?(l.b?u*.93+.5:u+5.8-j*.3):-1;l.q.visible=f>0&&(id==='mine'||!l.b);if(!l.q.visible)return;e.pt(6+l.x*Math.min(1,f*.4)*(l.b?0:1)+(l.b?.55:.3),l.z*Math.min(1,f*.4)*(l.b?0:1)+Math.sin(t*.8+l.w)*.12,W);l.q.position.set(W.x,e.gy+1.05+f*l.v*(l.b?.62/l.v:1),W.z);l.q.rotation.y=l.w+t*.3;l.p.material.opacity=Math.min(1,f*2);l.h.material.opacity=.7*Math.min(1,f*2)*(1+.1*Math.sin(t*7+l.w))});
 e.warm.intensity=past?(ds>.01&&lit?.35:0):1.2+cf*.5;e.near.intensity=past?.1:.55;e.cold.intensity=s*1.1;if(past){e.cold.position.copy(e.gi.o.position);e.cold.position.y+=2}}
/* ---------- the truth: Боян, his little sister, and ten small lights on the shore ----------
   x, y, z are places on the ship: x to the left, z towards the bow. The ship is 1.35 times as big as its own numbers */
const SH=1.35,HE=[-.3,4],DR=[1,3.75],BO=[-1.2,5.1];
const BAY=[
 {id:'far',len:7,on:e=>e.d.querySelector('.stP').classList.add('on'),cam:(e,u)=>{const k=io(cl(u/7));e.loc(mix(15,8.5,k),mix(4.4,3.2,k),mix(-19,-11,k),e.P);e.loc(-3,mix(7,5.6,k),18,e.K);e.fov=52}},
 {id:'count',free:1,who:'d',t:'Осем светлинки по брега, девет, десет. И Луната: единайсет!',len:6.4,cam:(e,u)=>{e.loc(.1,e.dk+1.62,1.95+u*.03,e.P);e.loc(1.4,e.dk+3.1,12,e.K);e.fov=58}},
 {id:'joke',free:1,pick:['Луната не е фенер!','Единайсет!'],cam:(e,u)=>{e.loc(.5,e.dk+1.75,7.4,e.P);e.loc(.35,e.dk+1.12,3.8,e.K);e.fov=42}},
 {id:'almost',who:'d',t:'Фенер е! Само че никой не може да го... Чакай. На кого съм го казвала?',len:6.4,cam:(e,u)=>e.face('d',-0.05,1,2.7-u*0.03,36,0.1)},
 {id:'guess',who:'d',t:'Фенерче ли се казваш?',len:4.4,cam:(e,u)=>e.face('d',-0.35,1,2.1-u*0.03,34,0.1)},
 {id:'quiet',len:5,cam:(e,u)=>{e.loc(.15,e.dk+1.8,8.1-u*.06,e.P);e.loc(-.25,e.dk+1.2,4.4,e.K);e.fov=46}},
 {id:'stone',hold:'🪨 Задръж: покажи камъка',cam:(e,u)=>{e.loc(-.1,e.dk+1.62,6.1,e.P);e.loc(-.3,e.dk+mix(.98,.86,io(cl(e.hk||0))),4.5,e.K);e.fov=mix(44,32,io(cl(e.hk||0)))}},
 {id:'ask',pick:['Бояне... това до нея ти ли си?'],cam:(e,u)=>e.face('b',0.9,0.42,1.9-u*0.03,34,0.1)},
 {id:'sis',who:'o',t:'Това е малката ми сестра.',len:5.6,cam:(e,u)=>e.face('b',0.9,0.42,1.7-u*0.03,31,0.1)},
 {id:'knew',who:'o',t:'Помнеше всяка песен, всяка приказка и рождения ден на всички.',len:6.6,cam:(e,u)=>e.pond(u,0)},
 {id:'asked',who:'o',t:'Хората питаха нея и спряха да учат сами. И аз спрях.',len:6.4,cam:(e,u)=>e.pond(u,1)},
 {id:'lost',who:'o',t:'После тя изчезна, а с нея и името ѝ.',len:5.8,cam:(e,u)=>e.pond(u,2)},
 {id:'sixty',who:'o',t:'Само аз го помнех. Казвах го всяка вечер, шестдесет години.',len:6.4,cam:(e,u)=>e.face('b',0.75,0.66,1.6-u*0.03,30,0.1)},
 {id:'tired',who:'o',t:'Една вечер бях уморен и не го казах.',len:7.4,cam:(e,u)=>{e.loc(.75,e.dk+1.45,3.2,e.P);e.loc(-1.9,e.dk+1.6,9,e.K);e.fov=54}},
 {id:'came',who:'o',t:'На сутринта го нямаше. А вечерта дойде тя.',len:7,cam:(e,u)=>{const k=io(cl(u/6)),q=e.zp;e.loc(mix(-.4,-.9,k),e.dk+2.25,mix(6.2,7.4,k),e.P);e.K.set(q.x,1.9,q.z);e.fov=mix(44,26,k)}},
 {id:'who',who:'d',t:'Чакай. Забравата е... сестра ти?',len:4.8,cam:(e,u)=>e.face('d',-0.4,1,1.75-u*0.03,35,0.1)},
 {id:'why',pick:['Защо не ми каза?'],cam:(e,u)=>e.face('me',0.1,1,1.75-u*0.03,33,0.1)},
 {id:'fear',who:'o',t:'Страх ме беше, че ще спреш да ми вярваш.',len:5.4,cam:(e,u)=>e.face('b',0.9,0.42,1.6-u*0.03,30,0.1)},
 {id:'feel',pick:['Ядосвам ти се.','Ще я върнем заедно.'],cam:(e,u)=>e.face('me',0.1,1,1.6-u*0.03,31,0.1)},
 {id:'ans',on:e=>{e.mad=e.took===0},who:'o',t:e=>e.mad?'Имаш право. И пак ще вървя до теб.':'Заедно. Отдавна никой не ми е казвал тази дума.',len:5.6,cam:(e,u)=>e.face('b',0.75,0.66,1.6-u*-.02,30,0.1)},
 {id:'plan',who:'o',t:'Не можем да я победим. Можем да намерим името ѝ.',len:7,cam:(e,u)=>{e.loc(.1,e.dk+1.62,1.95,e.P);e.loc(mix(-1,1,io(cl(u/6))),e.dk+2.4,12,e.K);e.fov=58}},
 {id:'arch',len:8.5,on:e=>{const r=e.by;r.x=27;r.z=-6;r.a=Math.PI;r.v=5.5;r.slow=6.5;snd('name')},cam:(e,u)=>{const k=io(cl(u/8.5));e.P.set(mix(37,33,k),mix(3.4,7,k),mix(15,8,k));e.K.set(26.5,mix(8,13,k),-46);e.fov=56}}];
/* two children cut into a stone, hand in hand */
function carving(){const c=document.createElement('canvas');c.width=512;c.height=560;const x=c.getContext('2d');x.fillStyle='#a79a86';x.fillRect(0,0,512,560);for(let i=0;i<900;i++){const a=rnd(i,1)*512,b=rnd(i,2)*560,q=2+rnd(i,3)*16;x.fillStyle=rnd(i,4)>.5?'rgba(70,58,46,.06)':'rgba(255,244,220,.07)';x.beginPath();x.arc(a,b,q,0,7);x.fill()}
 const cut=()=>{x.lineCap=x.lineJoin='round';const kid=(px,h,girl)=>{const y=470,t=y-h;x.beginPath();x.arc(px,t+30,30,0,7);x.moveTo(px,t+62);if(girl){x.lineTo(px-44,y-52);x.lineTo(px+44,y-52);x.closePath();x.moveTo(px-28,t+22);x.quadraticCurveTo(px-52,t+60,px-40,t+104)}else{x.lineTo(px,y-74);x.moveTo(px-30,t+84);x.lineTo(px-26,y-74);x.lineTo(px+26,y-74);x.lineTo(px+30,t+84);x.quadraticCurveTo(px,t+56,px-30,t+84)}for(const s of[-1,1]){x.moveTo(px+s*15,y-(girl?52:74));x.lineTo(px+s*16,y)}x.stroke()};kid(176,232,1);kid(322,312,0);
  /* hands, a flower in her other hand, the ground */
  x.beginPath();x.moveTo(190,318);x.quadraticCurveTo(236,372,250,366);x.quadraticCurveTo(268,360,300,262);x.moveTo(162,318);x.quadraticCurveTo(116,344,104,322);x.lineTo(98,274);x.moveTo(346,262);x.lineTo(384,350);x.moveTo(74,482);x.quadraticCurveTo(256,466,438,482);x.stroke();for(let i=0;i<5;i++){const a=i/5*TAU-1.57;x.beginPath();x.arc(98+Math.cos(a)*15,256+Math.sin(a)*15,9,0,7);x.stroke()}};
 x.save();x.translate(3,4);x.strokeStyle='rgba(255,246,224,.55)';x.lineWidth=11;cut();x.restore();x.strokeStyle='#4b3d30';x.lineWidth=10;cut();x.strokeStyle='rgba(28,20,14,.55)';x.lineWidth=4;cut();
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const P=[[-.46,-.42],[-.5,.1],[-.38,.47],[.05,.52],[.44,.4],[.5,-.05],[.42,-.48],[-.1,-.52]],sh=new T.Shape(P.map(p=>new T.Vector2(p[0],p[1]))),g=new T.ExtrudeGeometry(sh,{depth:.1,bevelSize:.025,bevelThickness:.03,bevelSegments:3}),u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,q.getX(i)+.5,q.getY(i)*.92+.5);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
 return new T.Mesh(g,own({map:t,roughness:.95,emissive:lin('#6b5a44'),emissiveMap:t,emissiveIntensity:.5}))}
async function setupBay(e){const by=X.bay();if(!by||by.on())throw new Error('no bay');const r=await by.open({story:{tick,cam}});if(S!==e||!r)return;e.by=r;r.auto=0;r.slow=.3;r.v=.3;r.x=8;r.z=14;r.a=r.ca=Math.atan2(19,-36);r.b.position.set(r.x,0,r.z);r.b.rotation.set(0,r.a,0);r.b.updateMatrixWorld(true);
 const g=e.o=new T.Group(),w=e.w=new T.Group(),both=o=>o.traverse(m=>m.layers.enable(1));r.b.add(g);r.w.S.add(w);const dk=r.b.userData.deck;e.dk=dk(4);e.loc=(x,y,z,o)=>{o.set(x,y,z);return r.b.localToWorld(o)};e.me=r.g;if(!e.me)throw new Error('no hero');
 /* a close picture of one face: from which side, how far away */
 const hv=V(0,0,0);e.face=(k,dx,dz,far,fov,drop)=>{const q=k==='d'?e.kid?e.kid.bone.head:e.db.hd:e.hb[k],l=Math.hypot(dx,dz);r.b.worldToLocal(q.getWorldPosition(hv));const y=hv.y+(k==='d'?0:.07);e.loc(hv.x+dx/l*far,y+.06,hv.z+dz/l*far,e.P);e.loc(hv.x,y-drop,hv.z,e.K);e.fov=fov};
 /* she stands on the water next to the bow, where the evening is brightest */
 e.pond=(u,n)=>{e.loc(-4.3+n*.3,.95+n*.1,8.4-u*.05,e.P);e.loc(-7.6,1.05,12.4,e.K);e.fov=44-n*2};
 const [bo,gi,a1,a2]=await Promise.all(['elder','nezab','j_shop','j_trad'].map(k=>X.rig(k)));if(S!==e)return;Object.assign(e,{bo,gi,cr:[a1,a2]});bo.o.scale.multiplyScalar(1/SH);bo.o.position.set(BO[0],dk(BO[1]),BO[1]);g.add(bo.o);await Promise.all([window.nkDrake?.load(HELP.ver),window.nkFall?.cloth()]).catch(()=>0);if(S!==e)return;
 /* the same Искрица and the same dark cloaks as in the opening; the old ones only if a file is missing */
 try{const y=e.kid=window.nkFall.small();y.o.scale.multiplyScalar(1.12/SH);g.add(y.o);window.nkFall.dress(e,e.me);window.nkFall.dress(e,bo,null)}catch(q){console.warn(q);e.kid=null;await drake(e);if(S!==e)return;e.dr.o.scale.setScalar(.5/SH)}
 const hd=o=>{let h=null;o.traverse(q=>{if(q.isBone&&!h&&/head$/i.test(q.name))h=q});if(!h)throw new Error('no head');return h};e.hb={b:hd(bo.o),me:hd(e.me.o)};
 e.gm=[];[gi,a1,a2].forEach((q,i)=>{q.o.scale.multiplyScalar((i?.92:.72)/SH);g.add(q.o);const l=[];q.o.traverse(m=>{if(!m.isMesh)return;m.castShadow=false;m.material=new T.MeshBasicMaterial({color:new T.Color(.32,.62,1.5),transparent:true,opacity:0,skinning:!!m.isSkinnedMesh,blending:T.AdditiveBlending,depthWrite:false,fog:false});l.push(m.material)});e.gm.push(l)});gi.o.position.set(-7.6,.03,12.4);a1.o.position.set(-9,.03,12.7);a2.o.position.set(-7.4,.03,14);
 const soft=(c,s)=>{const m=X.glow(c,s);m.material.fog=false;return m};e.gg=soft('#6aa8ff',5);/* the water must not cut it in half */e.gg.material.depthTest=false;e.gg.position.set(-7.6,.95,12.4);g.add(e.gg);
 e.st=carving();e.st.scale.setScalar(.44/SH);g.add(e.st);
 /* ten small lights where the ice meets the water */
 e.li=[];const wall=r.w.wall,F=r.a;for(let i=0;i<10;i++){const a=F+(i-4.5)*.17+(rnd(i,2)-.5)*.07,sx=Math.sin(a),sz=Math.cos(a);let d=14;while(d<46+rnd(i,3)*16&&wall(r.x+sx*(d+3),r.z+sz*(d+3))<.14)d+=1;const o=new T.Group(),b=new T.Mesh(new T.CylinderGeometry(.2,.26,.55,10),new T.MeshBasicMaterial({color:'#fff',fog:false})),h=soft('#ffb45a',4.4);b.position.y=.4;h.position.y=.5;o.add(b,h);o.position.set(r.x+sx*d,0,r.z+sz*d);w.add(o);e.li.push({o,b,h,k:1,q:rnd(i,5)*9})}
 const mo=moon(),ma=F+.27,D=2300;mo.scale.setScalar(5.6);mo.position.set(r.x+Math.sin(ma)*D,D*.36,r.z+Math.cos(ma)*D);mo.lookAt(r.x,0,r.z);w.add(mo);
 e.zp=e.loc(-5.5,0,19,V(0,0,0));e.zp.y=.05;if(e.kid){e.z=window.nkFall.shade();e.z.o.scale.setScalar(.66);e.zp.y=.55;e.eyes=[]}else{e.z=forgetting();e.z.br.visible=true;e.eyes=[-1,1].map(s=>{const q=soft('#cfe2ff',.15);q.position.set(s*.1,.02,.36);e.z.hd.add(q);return q})}e.z.o.visible=false;w.add(e.z.o);
 /* at night the bright paint of the boat is almost black; its lamps stay warm */
 e.paint=[];if(e.kid)r.b.children.forEach(m=>{if(!m.isMesh||!m.material.vertexColors)return;const c=m.material.color;e.paint.push([c,c.clone()]);if(m.material.isMeshBasicMaterial)c.multiplyScalar(.55);else c.setRGB(c.r*.17,c.g*.19,c.b*.24)});
 e.warm=new T.PointLight('#ffb870',1.1,11,1.6);e.warm.position.set(.4,e.dk+2.3,3.2);g.add(e.warm);e.cold=new T.PointLight('#7fb0ff',0,16,1.4);g.add(e.cold);both(g);both(w);e.warm.layers.enable(1);e.cold.layers.enable(1);posesBay(e,0)}
function posesBay(e,dt){const b=e.B[Math.max(0,e.i)],id=b.id,I=k=>e.B.findIndex(q=>q.id===k),i=Math.max(0,e.i),u=e.u,t=e.t,dk=e.by.b.userData.deck,put=(o,p,ry)=>{o.position.set(p[0],dk(p[1]),p[1]);o.rotation.y=ry};e.by.b.updateMatrixWorld(true);
 const past=i>=I('knew')&&i<=I('lost'),to=(a,p)=>Math.atan2(p[0]-a[0],p[1]-a[1]);
 if(e.was!==id){e.was=id;for(const q of[e.bo,e.gi,...e.cr])X.play(q,'idle');X.play(e.me,'idle')}
 /* you: first the Moon, then Искрица, then Боян */
 const hw=id==='count'||id==='far'?.2:i<I('quiet')?to(HE,DR)*.55:past||id==='came'||id==='tired'?-.75:i>=I('plan')?0:to(HE,BO);e.hy=e.hy==null?hw:turn(e.hy,hw,Math.min(1,dt*3));put(e.me.o,HE,e.hy);
 /* Боян looks at the water. He turns only when somebody asks */
 const bw=i<=I('stone')||id==='sixty'||id==='tired'?-1.35:past||id==='came'?-.6:i>=I('plan')?.1:id==='sis'?seg(u,.6,1.8)>.5?1.75:-1.35:to(BO,HE)-.75;e.by1=e.by1==null?bw:turn(e.by1,bw,Math.min(1,dt*1.7));put(e.bo.o,BO,e.by1);e.bo.mx.update(dt);
 const m=e.dm||(e.dm={jaw:0,tilt:0,nod:0}),n=e.db,talk=e.tx?.who==='d'&&e.tx.n<e.tx.t.length,dw=id==='count'||id==='far'||i>=I('plan')?.15:i<I('quiet')?to(DR,HE)*.35:past||id==='came'?-.8:to(DR,BO)*.8;e.dry=e.dry==null?dw:turn(e.dry,dw,Math.min(1,dt*3));const dg=e.kid||e.dr;if(!e.kid){dg.fly=dg.mv=false;dg.mx.update(dt)}put(dg.o,DR,e.dry);
 m.jaw+=((talk?.1+.24*Math.abs(Math.sin(t*13)):.02)-m.jaw)*Math.min(1,dt*18);m.tilt+=((id==='almost'&&u>3.4||id==='guess'||id==='who'?1:0)-m.tilt)*Math.min(1,dt*3);m.nod=id==='count'?Math.max(0,Math.sin(u*7.5))*.13*(u<3.4?1:0):0;if(e.kid){const k=e.kid,sad=past||id==='came'||id==='tired'||id==='who';Object.assign(k.S,{fold:1,low:.35,neck:sad?-.12:.18,look:id==='count'||id==='far'?.28-m.nod*2:id==='plan'?.2:0,tilt:m.tilt*.34,turn:id==='quiet'?.25:0,jaw:talk?.06+.13*Math.abs(Math.sin(t*10)):.01,shut:Math.sin(t*.9)>.985?1:0,heat:.12,tail:.6});k.o.updateMatrixWorld(true);k.tick(dt,t,3)}else{n.jw.rotation.x=m.jaw;n.hd.rotation.y*=.3;n.hd.rotation.x+=m.nod;n.hd.rotation.z=m.tilt*.42}
 for(const x of e.dressed||[]){x.c.U.t.value=t;x.c.U.w.value=id==='arch'?.7:.4}
 /* the stone lies in your hands, then he holds it */
 const s=e.st;s.visible=i>=I('stone')&&i<=I('sis');if(s.visible){const k=id==='stone'?io(cl(e.hk||0)):1;s.position.set(-.42,e.dk+mix(.72,1,k),4.62);s.rotation.set(-.32,-.42,.05)}
 /* a memory made of blue light: a girl whom everybody asks */
 const g0=id==='knew'?seg(u,.2,1.8):id==='asked'?1:id==='lost'?1-seg(u,1.4,3.4):0,g1=id==='asked'?seg(u,.3,1.7):id==='lost'?1-seg(u,.1,.9):0;[g0,g1,g1].forEach((k,j)=>{const q=[e.gi,...e.cr][j];q.o.visible=k>.01;if(k>.01){q.mx.update(dt);e.gm[j].forEach(x=>{x.opacity=k*(j?.3:.55)})}});const P=e.gi.o.position,cam=[-4.3,8.4];e.gi.o.rotation.y=to([P.x,P.z],cam)+(id==='asked'?Math.sin(u*1.3)*.9:Math.sin(u*.9)*.15);e.cr.forEach(q=>{const o=q.o.position;q.o.rotation.y=to([o.x,o.z],[P.x,P.z])});e.gg.material.opacity=g0*.4;e.gg.visible=g0>.01;
 /* one evening the lights go out, one after another; in the end they come back */
 const out=id==='tired'?u*1.75-.9:i>I('tired')&&i<I('plan')?99:-1,back=id==='plan'?u*1.9-.6:id==='arch'?99:-1;e.li.forEach((l,j)=>{const on=i<I('tired')||j>out&&i===I('tired')||i>=I('plan')&&j<back?1:0;if(!on&&l.on)snd('puff');if(on&&l.on===0&&id==='plan')snd('chirp');l.on=on;l.k+=(on-l.k)*Math.min(1,dt*4);const f=l.k*(1+.08*Math.sin(t*7+l.q));l.b.material.color.setRGB(.05+2.3*f,.05+1.15*f,.06+.36*f);l.h.material.opacity=.62*f;l.o.position.y=Math.sin(t*.9+l.q)*.05});
 /* she stands on the dark water, far away, and waits */
 const z=e.z,on=id==='came';z.o.visible=on;if(on){z.o.position.copy(e.zp);z.o.rotation.y=Math.atan2(e.P.x-e.zp.x,e.P.z-e.zp.z);z.go=0;z.lift=0;z.eye=1;z.U.dis.value=1-seg(u,1.6,3.8);z.tick(dt,t);const bl=Math.sin(t*.9)>.985?.1:1;for(const q of e.eyes)q.material.opacity=(1-z.U.dis.value)*.7*bl}
 if(past)e.cold.position.set(P.x,2.2,P.z);else e.cold.position.set(-5.5,3,17.5);e.cold.intensity=g0*1.5+(on?seg(u,1.6,3.6)*1.2:0);e.warm.intensity=1.1+.08*Math.sin(t*8)}
/* every scene: its beats, who stands where, how it fades, what happens to the colours, and its music */
/* a land with its own strong low sun (nikol-wild.js) would bleach the faces and the cloak, so the scene stands in softer light: ex0 = brightness elsewhere, ex and si = brightness and sun there */
function soft(e,P,ex0,ex,si,cool){const s=e.G.sun;if(!window.nkWild||!s){P.ex*=ex0;return}if(!e.sun0)e.sun0={i:s.intensity,c:s.color.clone()};P.ex*=ex;s.intensity=Math.min(e.sun0.i,si);if(cool)s.color.copy(e.sun0.c).lerp(lin('#8fa4d8'),.75);else s.color.copy(e.sun0.c)}
function unsoft(e){const s=e.G.sun;if(e.sun0&&s){s.intensity=e.sun0.i;s.color.copy(e.sun0.c)}}
const SCENES={
 grey:{place:'Звездното селце',beats:BEATS,setup,poses,
  black:(e,b)=>b.id==='wide'?1-seg(e.u,.2,1.9):b.id==='blank'?seg(e.u,5.3,6.2):b.id==='run'?1-seg(e.u,0,.35):b.id==='gone'?seg(e.u,2.6,3):b.id==='name'?1:0,
  light(e,b,P){const g=e.gr,k=['gone','run','who','me','sorry','blank'].includes(b.id),me=e.G.me.o.position;P.ex*=k?.86:1.12;if(!g.on){/* the evening begins in full colour, also when the village itself is still grey */P.grey=null;return}const o=P.grey=P.grey||{},roof=!k;Object.assign(o,{x:e.gx,z:e.gz,y:e.gy,r:g.r,a:g.a,kx:roof?e.R.x:me.x,ky:(roof?e.R.y:me.y)+1.2,kz:roof?e.R.z:me.z,kr:roof?4.2:1.65,sky:cl((g.r-30)/60),all:cl((g.r-10)/40)*.86});if(b.id==='brave'){const d=e.dr.o.position,w=seg(e.u,2.5,3.9);o.kx=d.x;o.ky=d.y+1;o.kz=d.z;o.kr=3.4*(1-w)+.01}},
  tune(){const b=BEATS[S.i];if(!b)return 'still';const i=S.i;return i<IX.out||i<idx('out')?'lantern':b.id==='out'||b.id==='last'||b.id==='run'?'still':i<=idx('gone')?'grey':'lost'}},
 light:{place:'Първата светлина',beats:LIGHT,setup:setupLight,poses:posesLight,
  black:(e,b)=>b.id==='glow'?1-seg(e.u,.1,1.3):b.id==='town'?seg(e.u,5.4,6.1):0,
  light(e,b,P){const p=e.fp,k=e.kr;P.grey=e.done1?null:Object.assign(P.grey||{},{x:0,z:0,y:e.gy,r:1500,a:.94*(1-cl((k-70)/60)),kx:p.x,ky:p.y+1.2,kz:p.z,kr:k,sky:1-cl((k-14)/50),all:(1-cl((k-3)/40))*.86});if(k>130)e.done1=1},
  tune:()=>S.i<2?'still':'lantern'},
 shore:{land:'geo',place:'Брегът на Компаса',beats:SHORE,setup:setupShore,poses:posesShore,
  black:(e,b)=>b.id==='dark'?1-seg(e.u,.1,1.6):b.id==='dont'?seg(e.u,4.4,5.1):b.id==='late'?1-seg(e.u,0,.4):b.id==='mem'?1-seg(e.u,0,.5):0,
  light(e,b,P){soft(e,P,1.1,.8,1.15,['mist','how','dont'].includes(b.id))},close:unsoft,
  tune:()=>['mist','how','dont'].includes(S.B[S.i]?.id)?'grey':S.i<2?'still':'lantern'},
 tree:{land:'nature',place:'Старото дърво',beats:TREE,setup:setupTree,poses:posesTree,
  black:(e,b)=>b.id==='dark'?1-seg(e.u,.1,1.7):b.id==='mem'?1-seg(e.u,0,.5):b.id==='touch'?1-seg(e.u,0,.5):b.id==='far'?Math.max(1-seg(e.u,0,.4),seg(e.u,4.7,5.3)):0,
  light(e,b,P){const c=e.top,k=e.kr;soft(e,P,1,.84,1.5);P.grey=k>=200?null:Object.assign(P.grey||{},{x:c.x,z:c.z,y:e.gy,r:1500,a:.94*(1-cl((k-90)/70)),kx:c.x,ky:e.gy+3,kz:c.z,kr:k,sky:1-cl((k-20)/70),all:(1-cl((k-5)/60))*.86})},close:unsoft,
  tune:()=>S.B[S.i]?.id==='touch'?'grey':S.i<1?'still':'lantern'},
 word:{land:'bel',place:'Кулата от книги',beats:LOST,setup:setupLost,poses:posesLost,
  black:(e,b)=>b.id==='still'?1-seg(e.u,.1,1.8):['page','mem','self'].includes(b.id)?1-seg(e.u,0,.5):b.id==='last'?Math.max(1-seg(e.u,0,.4),seg(e.u,5.4,6.3)):0,
  light(e,b,P){const i=S.i,at=k=>LOST.findIndex(q=>q.id===k),f=b.id==='fall'?seg(e.u,.6,5):0,past=i>=at('mem')&&i<=at('self'),a=i<at('fall')?.72:b.id==='fall'?.72*(1-f):b.id==='self'?.2:past?.55:0;P.ex*=b.id==='self'?.95:past?.62:mix(.74,.9,i<at('fall')?0:1);P.grey=a<.01?null:Object.assign(P.grey||{},{x:0,z:0,y:e.gy,r:1500,a,kx:0,ky:-99,kz:0,kr:.01,sky:.7,all:.5})},
  close(e){if(e.kid)window.nkDrake.free()},
  tune:()=>{const i=S.i,at=k=>LOST.findIndex(q=>q.id===k);return i<at('fall')?'still':i<at('mem')?'lantern':i<at('self')?'lost':'grey'}},
 slice:{land:'math',place:'Масата на Сметчо',beats:SLICE,setup:setupSlice,poses:posesSlice,
  black:(e,b)=>b.id==='table'?1-seg(e.u,.1,1.8):['ask','hill'].includes(b.id)?1-seg(e.u,0,b.id==='ask'?.7:.3):b.id==='mine'?seg(e.u,6.1,6.8):b.id==='word'?1-seg(e.u,0,.6):b.id==='eight'?seg(e.u,6,6.9):0,
  light(e,b,P){const i=S.i,at=k=>SLICE.findIndex(q=>q.id===k),past=i>=at('ask')&&i<=at('mine');P.ex*=past?.6:.84;P.grey=past?Object.assign(P.grey||{},{x:0,z:0,y:e.gy,r:1500,a:i<at('hill')?.5:.12,kx:0,ky:-99,kz:0,kr:.01,sky:.7,all:.5}):null},
  close(e){if(e.kid)window.nkDrake.free()},
  tune:()=>{const i=S.i,at=k=>SLICE.findIndex(q=>q.id===k);return i<at('ask')?'still':i<at('word')?'lost':i<at('light')?'grey':'lantern'}},
 bay:{place:'Леденият залив',floor:.5,beats:BAY,setup:setupBay,poses:posesBay,
  black:(e,b)=>b.id==='far'?1-seg(e.u,.2,2):b.id==='knew'||b.id==='sixty'?(1-seg(e.u,0,.5))*.6:b.id==='arch'?Math.max(1-seg(e.u,0,.5),seg(e.u,7.3,8.3)):0,
  light(e,b,P){P.ex*=.72},close(e){e.paint?.forEach(([c,q])=>c.copy(q));window.nkFall?.undress?.(e);if(e.me)e.me.o.rotation.y=0;e.w?.traverse(m=>{if(m.isMesh||m.isPoints){m.geometry?.dispose?.();m.material?.dispose?.()}});X.bay()?.end();if(e.kid)window.nkDrake.free()},
  tune:()=>{const i=S.i,at=k=>BAY.findIndex(b=>b.id===k);return i<at('quiet')||i>=at('plan')?'lantern':i<at('sis')?'still':i>=at('tired')&&i<at('who')?'grey':'lost'}}};
/* what a scene in a file of its own needs from here */
const HELP={lanterns,mine,stream,drake,turn,flower:()=>{const f=flowers([{x:0,y:0,z:0,s:1.15}]),g=new T.Group();f.set(1);g.add(f.m);return g},flowers,feast,SEAT,GAP,braid,headOf,next,you:()=>you(),cur:()=>S,old:'elder',ver:''};
window.nkStory={big(f,v){HELP.ver=v;const d=f.init(T,X,HELP);d.spare='roof';SCENES.roof=SCENES.grey;SCENES.grey=d;if(window.nkLast)SCENES.hill=window.nkLast.init(T,X,HELP)},where:id=>SCENES[id]?.land||'hub',init(t,x){T=t;X=x;B=window.nkBeasts;return this},open,tick,cam,grove,iskra,tune:()=>S?S.def.tune():null,on:()=>!!S,end,_s:()=>S,get _b(){return S?S.B:BEATS},_go:id=>{if(S){S.i=S.B.findIndex(b=>b.id===id)-1;next()}}};
})();
