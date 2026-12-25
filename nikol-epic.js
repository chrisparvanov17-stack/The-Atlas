/* One feeling for each land: its own hour and weather, one far place that calls you, and quiet in between.
   geo, the Shore of the Compass: somebody waits for a ship. A stormy sunset, a tall lighthouse on a cliff with a weak lamp,
   one lantern far out at sea, and road lamps that wake when you pass. When the land is saved the lamp burns strongly.
   Show only: lessons, fights and rewards stay in nikol-game.js. Everything here is our own work. window.nkEpic */
(()=>{'use strict';
let T=null,X=null,NL=null,NS=null,cur=null,shot=null;
const PI=Math.PI,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const lin=c=>new T.Color(c).convertSRGBToLinear(),rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,LANDS={geo:1},on=ld=>!!LANDS[ld?.id],/* lands that are quiet too, but keep their own sky and landmark */soft=ld=>on(ld)||!!window.nkWood?.is(ld);

/* ---------- the sky, shared by the dome and the mirror of the sea ---------- */
const NOISE=`float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float s=0.,w=.5;for(int i=0;i<OCT;i++){s+=w*nn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;w*=.5;}return s;}`;
const AIRF=`vec3 air(vec3 d,vec3 sd){float y=max(d.y,0.),s=max(dot(d,sd),0.),az=dot(normalize(d.xz+1e-4),normalize(sd.xz))*.5+.5;
 vec3 hor=mix(vec3(.080,.110,.165),vec3(.84,.36,.13),az*az*az),mid=mix(vec3(.036,.062,.112),vec3(.20,.135,.135),az*az);
 vec3 c=mix(hor,mid,smoothstep(0.,.20,y));c=mix(c,vec3(.012,.030,.078),smoothstep(.12,.75,y));
 return c+vec3(1.2,.44,.14)*pow(s,16.)*.30+vec3(1.8,.85,.36)*pow(s,130.)*.55;}`;
const SKY=`varying vec3 v;uniform vec3 uSD;uniform float uT,uG,uF;uniform vec3 uFd;${NOISE}${AIRF}
void main(){vec3 d=normalize(v),sd=normalize(uSD),c=air(d,sd);float y=max(d.y,0.),s=max(dot(d,sd),0.),az=dot(normalize(d.xz+1e-4),normalize(sd.xz))*.5+.5;
 vec3 g=d*95.,id=floor(g);float q=hh(id.xy+id.z*17.3);c+=vec3(.8,.9,1.)*step(.975,q)*smoothstep(.32,0.,length(fract(g)-.5))*smoothstep(.35,.8,y)*(.6+.4*sin(uT*1.7+q*900.));
 c+=vec3(4.2,2.1,.8)*smoothstep(.99935,.99965,s);
 vec2 hs=normalize(sd.xz),w=vec2(uT*.0045,uT*.0025);
 vec3 li=mix(vec3(.10,.115,.155),vec3(1.35,.53,.20),az*az*az),dk=mix(vec3(.018,.026,.042),vec3(.062,.048,.054),az*az);
 /* high torn clouds, lit from below by the low sun */
 vec2 p=d.xz/(y+.13)*vec2(.62,.62)+w;float f=fb(p),f2=fb(p+hs*.20);float a=smoothstep(.40-uG*.12,.66,f)*smoothstep(.02,.13,y),l=clamp((f-f2)*3.6+.30,0.,1.);
 vec3 k=dk+li*l*l*(1.-.55*smoothstep(.1,.7,y))*(.25+.75*exp(-a*1.1));k+=vec3(1.6,.6,.2)*pow(s,24.)*(1.-a)*.5;c=mix(c,k,a*.94);
 /* a wall of storm on the horizon, open where the sun goes down */
 float an=atan(d.x,d.z),h=(.035+.23*fb(vec2(an*2.3+uT*.0016,3.))+.05*nn(vec2(an*17.,uT*.004)))*(1.-.86*smoothstep(.80,.985,az));
 float e=(fb(vec2(an*9.,y*22.-uT*.006))-.5)*.055,b=smoothstep(h+.012,h-.016,y+e);float rim=smoothstep(h-.055,h,y+e);
 vec3 bk=mix(dk*.9,dk*.6+li*.10,fb(vec2(an*7.+9.,y*15.)))+li*rim*rim*.42;float rn=smoothstep(.45,.9,nn(vec2(an*6.+4.,1.)))*(1.-smoothstep(0.,h+.02,y));bk+=vec3(.035,.045,.075)*rn*(.6+.4*nn(vec2(an*160.,y*9.+uT*.5)));
 float fl=uF*pow(max(dot(normalize(vec3(d.x,0.,d.z)),uFd),0.),26.);bk+=vec3(.75,.85,1.3)*fl*fb(vec2(an*12.,y*18.));c=mix(c,bk,b);
 float m=exp(-y*26.);c=mix(c,air(vec3(d.x,.012,d.z),sd),m*.55);gl_FragColor=vec4(max(c,0.),1.);}`;
function sky(o,ld,G){if(!on(ld))return o;const u=o.material.uniforms;Object.assign(u,{uF:{value:0},uFd:{value:new T.Vector3(0,0,1)}});return o;const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,defines:{OCT:(G?.q||0)>1?3:5},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY});o.material=m;return o}

/* ---------- the open sea ---------- */
let wet=null;const waves=()=>wet||(wet=new T.TextureLoader().load('assets/bay/water.webp?v=1',t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true}));
function sea(L,q,sk){const lv=L.W.sea.lv,R=[150,120,80,60][q]||60,S=[160,128,96,72][q]||72,P=[],I=[];for(let j=0;j<=R;j++){const d=690*Math.pow(j/R,1.75)+.01;for(let i=0;i<=S;i++){const a=i/S*PI*2;P.push(Math.cos(a)*d,0,Math.sin(a)*d)}}for(let j=0;j<R;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;I.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
 /* how deep it is, from the ground itself */
 const N=241,gr=L.group.children.find(c=>c.name==='ground').geometry.attributes.position,D=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++)D[i*4]=cl((lv-gr.getY(i)+1)/9)*255;const dt=new T.DataTexture(D,N,N,T.RGBAFormat);dt.minFilter=dt.magFilter=T.LinearFilter;dt.needsUpdate=true;
 const m=new T.ShaderMaterial({fog:false,uniforms:{uSD:sk.uSD,uT:sk.uT,uG:sk.uG,uD:{value:dt},uW:{value:waves()}},defines:{OCT:3},vertexShader:`uniform float uT;uniform sampler2D uD;varying vec3 p;varying float hv;void main(){vec3 q=(modelMatrix*vec4(position,1.)).xyz;float dp=max(abs(q.x),abs(q.z))<349.?texture2D(uD,(q.xz+350.)/700.).x*9.-1.:8.;float r=length(q.xz),k=smoothstep(.3,5.,dp)*(1.-smoothstep(330.,520.,r));
  float a=sin(dot(q.xz,vec2(.050,.081))+uT*.75)*.42+sin(dot(q.xz,vec2(-.121,.066))+uT*1.05)*.22+sin(dot(q.xz,vec2(.21,-.17))+uT*1.5)*.10;hv=a*k;q.y+=hv;p=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
 fragmentShader:`varying vec3 p;varying float hv;uniform vec3 uSD;uniform float uT,uG;uniform sampler2D uD,uW;${NOISE}${AIRF}
 void main(){vec3 v=p-cameraPosition;float D=length(v);v/=D;vec3 sd=normalize(uSD);vec2 w=p.xz;float dp=max(abs(w.x),abs(w.y))<349.?texture2D(uD,(w+350.)/700.).x*9.-1.:8.;
  vec3 a=texture2D(uW,w*.016+vec2(uT*.006,uT*.004)).xyz*2.-1.,b=texture2D(uW,w.yx*.052+vec2(-uT*.013,uT*.011)).xyz*2.-1.,c0=texture2D(uW,w*.17+vec2(uT*.03,-uT*.02)).xyz*2.-1.;
  float fr=1./(1.+D*.006);vec2 n=a.xy*.55+b.xy*.45+c0.xy*.30*fr;n+=vec2(cos(dot(w,vec2(.050,.081))+uT*.75)*.05,cos(dot(w,vec2(-.121,.066))+uT*1.05)*.05)*1.6;
  vec3 N=normalize(vec3(n.x*.30,1.,n.y*.30)),r=reflect(v,N);r.y=abs(r.y)+.01;r=normalize(r);float f=.02+.98*pow(1.-clamp(dot(-v,N),0.,1.),5.);f=min(f,.82);
  float az=dot(normalize(v.xz),normalize(sd.xz))*.5+.5;vec3 rf=air(r,sd);float cd=fb(r.xz/(r.y+.13)*.62+uT*.004);rf=mix(rf,mix(vec3(.03,.04,.075),vec3(.34,.13,.09),az*az*az),smoothstep(.42,.68,cd)*.75*smoothstep(.02,.15,r.y));
  float sh=1.-smoothstep(0.,4.2,dp);vec3 body=mix(vec3(.006,.022,.038),vec3(.035,.115,.115),sh);body+=vec3(.02,.075,.07)*smoothstep(.15,.75,hv)*(.4+az);
  vec3 c=mix(body,rf,f);
  /* the road of light under the sun */
  c+=vec3(2.4,.95,.32)*pow(max(dot(r,sd),0.),170.)*.95+vec3(1.3,.45,.14)*pow(max(dot(r,sd),0.),22.)*.09;
  /* foam: lines that run to the shore, and torn caps far out */
  float fn=nn(w*.9+uT*.15)*.6+nn(w*2.7-uT*.2)*.4,wv=.5+.5*sin(dp*2.6+uT*.95+nn(w*.10)*6.),fo=(1.-smoothstep(.0,.55,dp))*smoothstep(.25,.6,fn+.1)+smoothstep(.72,1.,wv)*(1.-smoothstep(.5,3.1,dp))*smoothstep(.42,.70,fn);
  fo+=smoothstep(.42,.72,hv+(fn-.5)*.5)*smoothstep(.45,.75,nn(w*.31+uT*.1))*.55*fr;c=mix(c,mix(vec3(.17,.20,.30),vec3(.95,.55,.38),az*az),clamp(fo,0.,1.)*.8);
  c=mix(c,air(normalize(vec3(v.x,.012,v.z)),sd)*.92,smoothstep(120.,680.,D)*.88);gl_FragColor=vec4(max(c,0.),1.);}`});
 const o=new T.Mesh(g,m);o.position.y=lv;o.name='sea';o.frustumCulled=false;o.raycast=()=>{};L.group.add(o);return o}

/* ---------- stone ---------- */
const C={},RK=()=>window.nkRock?.on?window.nkRock:null,once=(k,f)=>{k+=RK()?'':'_';return C[k]||(C[k]=f())};
/* far things stay readable in the haze */
const clear=(m,k)=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','#ifdef USE_FOG\n float fogFactor=smoothstep(fogNear,fogFar,vFogDepth)*'+k.toFixed(2)+';gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);\n#endif').replace(/vFogDepth/g,T.REVISION<'129'?'fogDepth':'vFogDepth')};m.customProgramCacheKey=()=>'epic'+k;return m};
/* rows of cut stone with salt, soot and moss */
function ashlar(){const W=1024,H=1024,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d')]},[a,x]=mk(),[b,y]=mk(),r=rng(4711);x.fillStyle='#8d8a84';x.fillRect(0,0,W,H);y.fillStyle='#000';y.fillRect(0,0,W,H);const rows=16,h=H/rows;
 for(let j=0;j<rows;j++){let X0=-(j%2)*48-r()*30;while(X0<W){const w=78+r()*62,v=118+r()*52|0,t=r();x.fillStyle=t>.86?`rgb(${v+16},${v+2},${v-16})`:t<.12?`rgb(${v-26},${v-20},${v-14})`:`rgb(${v+4},${v+2},${v-3})`;x.fillRect(X0+2,j*h+2,w-4,h-4);const g=y.createLinearGradient(0,j*h,0,j*h+h);g.addColorStop(0,'#e8e8e8');g.addColorStop(1,'#a8a8a8');y.fillStyle=g;y.fillRect(X0+3,j*h+3,w-6,h-6);X0+=w}}
 for(let i=0;i<2600;i++){const v=r()>.5?255:0,s=1+r()*9;x.fillStyle=`rgba(${v},${v},${v},${.03+r()*.07})`;const X0=r()*W,Y=r()*H;x.beginPath();x.ellipse(X0,Y,s,s*.6,r()*3,0,7);x.fill();y.fillStyle=`rgba(${v},${v},${v},.10)`;y.beginPath();y.ellipse(X0,Y,s*.7,s*.4,r()*3,0,7);y.fill()}
 for(let i=0;i<70;i++){const X0=r()*W,Y=r()*H,l=90+r()*320,g=x.createLinearGradient(0,Y,0,Y+l),c=r()>.6?'40,54,34':r()>.5?'226,224,214':'30,26,24';g.addColorStop(0,`rgba(${c},${.18+r()*.2})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(X0,Y,4+r()*26,l)}
 const t=[a,b].map((c,i)=>{const q=new T.CanvasTexture(c);q.wrapS=q.wrapT=T.RepeatWrapping;q.anisotropy=8;if(!i)q.encoding=T.sRGBEncoding;return q});return t}
const M={stone:(c='#c9c2b4')=>once('st'+c,()=>{if(RK())return RK().mat({wall:1,c:c==='#c9c2b4'?'#d8d0c6':'#a39d98',n:1.5,haze:.6});const [a,b]=once('ash',ashlar);return clear(new T.MeshStandardMaterial({color:lin(c),map:a,bumpMap:b,bumpScale:.12,roughness:.92,userData:{lin:1}}),.55)}),
 rock:()=>once('rk',()=>clear(NS.gmat('#4d4a50','stone').clone(),.6)),plain:(c,o={})=>once('pl'+c,()=>clear(new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.7,userData:{lin:1}},o)),.55)),
 lit:()=>once('lit',()=>{const m=new T.MeshBasicMaterial({color:new T.Color(2.1,1.05,.34),userData:{lin:1}});return clear(m,.4)})};
M.rock.t=1;

/* the lighthouse: a flared stone tower on a stepped foot, a balcony on carved brackets, the lamp room and the rings of the compass on top */
const TOP=37.4;
function tower(){return once('tower',()=>{const b=NL.builder(),st=M.stone(),dk=M.stone('#8f8a86'),iron=M.plain('#23262c',{metalness:.4,roughness:.5}),cop=M.plain('#3f7668',{roughness:.6,metalness:.25}),gold=M.plain('#c8963a',{metalness:.7,roughness:.35}),slate=M.plain('#2e3440',{roughness:.8}),wood=NL.M.plank();
 const uv=(g,u,v)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*u,a.getY(i)*v);return g},lathe=(p,n=56)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n),cyl=(a,c,h,n=32,o)=>new T.CylinderGeometry(a,c,h,n,1,!!o);
 /* stepped foot */
 const wu=RK()?.72:1;[[12.6,13.6,1.2,-.2],[11.2,11.8,1.1,.9],[9.6,10.1,1.1,2]].forEach(([a,c,h,y])=>b.add(uv(cyl(a,c,h,40),9,.32),dk,0,y+h/2,0));
 /* the tower gets thin quickly at first, then slowly: like a tree */
 const rad=y=>3.1+1.0*Math.pow(1-y/30,1.2)+3.0*Math.pow(1-y/30,7),pr=[];for(let i=0;i<=30;i++)pr.push([rad(i),i+3]);b.add(uv(lathe(pr),5*wu,5.2*wu),st);
 for(const y of[3.4,11,18.5,26])b.add(uv(cyl(rad(y-3)+.28,rad(y-3)+.36,.55,48),8,.12),dk,0,y,0);
 for(let i=0;i<8;i++){const a=(i+.5)/8*PI*2,g=new T.BoxGeometry(1.15,9,2.5,1,6,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const t=p.getY(k)/9+.5;if(p.getZ(k)>0)p.setZ(k,1.25-2.3*Math.pow(t,1.4))}g.computeVertexNormals();uv(g,.35,1.4);b.add(g,dk,Math.sin(a)*6.4,6.6,Math.cos(a)*6.4,0,a,0)}
 /* tall narrow windows that climb round the tower */
 [[0,9.6],[1.2,14.2],[-1,17],[.35,22.4],[2.6,20],[-2.3,24],[0,29]].forEach(([a,y])=>{const R=rad(y-3),q=(g,m,d,h=0)=>b.add(g,m,Math.sin(a)*(R+d),y+h,Math.cos(a)*(R+d),0,a,0),ar=(r,d)=>{const g=cyl(r,r,d,20);g.rotateX(PI/2);return g};q(new T.BoxGeometry(1.5,2.5,.5),dk,-.02);q(ar(.75,.5),dk,-.02,1.25);q(new T.BoxGeometry(.8,2.1,.2),M.lit(),.2);q(ar(.4,.2),M.lit(),.2,1.05);q(new T.BoxGeometry(.09,2.9,.12),iron,.32,.2);for(const h of[-.5,.3,1])q(new T.BoxGeometry(.8,.09,.12),iron,.32,h);q(new T.BoxGeometry(1.9,.25,.8),dk,.1,-1.35)});
 /* the door, over broad steps */
 const dr=(g,m,y,z,x=0)=>b.add(g,m,x,y,z),rz=rad(1.5)+.1,arch=(r,d)=>{const g=cyl(r,r,d,28);g.rotateX(PI/2);return g};dr(new T.BoxGeometry(4.2,4,1.6),dk,5,rz);dr(arch(2.1,1.6),dk,7,rz);dr(new T.BoxGeometry(2.6,3.9,1.7),wood,4.95,rz+.04);dr(arch(1.3,1.7),wood,6.9,rz+.04);for(const y of[4,5.6,7])dr(new T.BoxGeometry(2.6,.16,1.8),iron,y,rz+.03);
 for(let i=0;i<9;i++)b.add(uv(new T.BoxGeometry(5.6,.36,1.1),1.2,.1),dk,0,2.95-i*.36,9.4+i*.72);
 for(const s of[-1,1]){b.add(uv(new T.BoxGeometry(.8,1.3,7.4),1,.3),dk,s*3.2,1.6,12.3,.42,0,0);b.add(new T.BoxGeometry(1.2,3.4,1.2),dk,s*3.2,1.2,15.8);b.add(new T.BoxGeometry(1.5,.3,1.5),dk,s*3.2,3,15.8);b.add(new T.SphereGeometry(.26,14,10),M.lit(),s*3.2,3.65,15.8)}
 /* balcony */
 for(let i=0;i<22;i++){const a=i/22*PI*2;b.add(new T.BoxGeometry(.42,1.5,1.5),dk,Math.sin(a)*3.7,32.4,Math.cos(a)*3.7,-.35,a,0)}b.add(uv(cyl(5,4.8,.55,48),8,.1),dk,0,33.4,0);for(let i=0;i<28;i++){const a=i/28*PI*2;b.add(cyl(.045,.045,1.25,5),iron,Math.sin(a)*4.75,34.3,Math.cos(a)*4.75)}for(const y of[34.3,34.9]){const g=new T.TorusGeometry(4.75,.06,6,56);g.rotateX(PI/2);b.add(g,iron,0,y,0)}
 /* lamp room */
 b.add(uv(cyl(2.7,2.9,1.5,36),5,.25),st,0,34.4,0);for(let i=0;i<12;i++){const a=i/12*PI*2;b.add(new T.BoxGeometry(.14,4,.2),iron,Math.sin(a)*2.45,37,Math.cos(a)*2.45,0,a,0)}for(const y of[35.2,37,39]){const g=new T.TorusGeometry(2.45,.11,6,48);g.rotateX(PI/2);b.add(g,iron,0,y,0)}
 const dp=[];for(let i=0;i<=14;i++){const t=i/14*PI/2;dp.push([3*Math.cos(t)+.05,39+2.5*Math.sin(t)])}b.add(lathe([[3.35,38.8],[3.35,39.05],...dp],40),cop);for(let i=0;i<12;i++){const g=new T.TorusGeometry(2.8,.07,5,14,PI/2);g.scale(1.06,.9,1);g.rotateY(i/12*PI*2);b.add(g,cop,0,39.05,0)}b.add(cyl(.18,.35,1.6,10),gold,0,42,0);
 for(const [R,x,z,w] of[[2,0,0,.11],[1.72,PI/2,.4,.09],[1.5,.5,1.1,.08]])b.add(new T.TorusGeometry(R,w,8,56),gold,0,44.6,0,x,z,0);b.add(new T.SphereGeometry(.42,18,12),gold,0,44.6,0);b.log(.05,4.8,0,44.6,0,0,0,.41,gold);
 /* the keeper's house, one lit window */
 {const x=-9.4,z=-2.5,y=.6;b.add(uv(new T.BoxGeometry(7,4.6,8.4),2.2,.9),st,x,y+2.2,z,0,.12,0);const rf=new T.CylinderGeometry(0,5.6,4.2,4,1);rf.rotateY(PI/4);rf.scale(1,1,1.2);b.add(rf,slate,x,y+6.5,z,0,.12,0);b.add(uv(new T.BoxGeometry(1.3,4.4,1.3),.5,.8),dk,x-1.8,y+7,z-1.6);b.add(new T.BoxGeometry(1.1,1.4,.3),M.lit(),x+1,y+2.6,z+4.2,0,.12,0);b.add(new T.BoxGeometry(1.5,.2,.5),dk,x+1,y+1.8,z+4.25,0,.12,0);b.add(new T.BoxGeometry(.08,1.4,.4),iron,x+1,y+2.6,z+4.25,0,.12,0)}
 const o=b.done();o.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});return o}).clone(true)}
/* a long soft ray from the lamp */
function ray(){const g=new T.CylinderGeometry(.6,13,1,28,1,true);g.translate(0,-.5,0);g.rotateX(-PI/2);const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying float v;varying vec3 n,e;void main(){v=position.z;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float k;varying float v;varying vec3 n,e;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,.76,.42)*k*pow(f,1.8)*pow(max(1.-v,0.),1.6)*.6,1.);}'}));m.scale.set(1,1,210);m.frustumCulled=false;m.renderOrder=3;m.raycast=()=>{};return m}
/* a pillar of rock in the sea */
function stack(seed,w,h){const r=rng(seed*7919+3),g=new T.CylinderGeometry(w*.62,w,h,18,22),p=g.attributes.position,o=[r()*9,r()*9,r()*9];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),t=y/h+.5,R=Math.hypot(x,z);if(R<.01)continue;const la=Math.sin(y*1.15+o[0])*.05+Math.sin(y*2.7)*.035,k=1+.22*Math.sin(a*2+o[1]+t*2)+.13*Math.sin(a*5+o[2]-t*3)+.07*Math.sin(a*11+t*9)+la-(t>.86?(t-.86)*1.7:0)+(t<.1?(.1-t)*3:0);p.setXYZ(i,x*k,y+(t>.95?Math.sin(a*3+o[0])*h*.05:0),z*k)}g.computeVertexNormals();return g}
/* a pine that has leaned away from the wind all its life */
function bentPine(v){return once('bp'+v,()=>{const K=window.nkWild._k,r=rng(91+v*37),b=new T.Group(),H=7.5+v*1.6,L=2.6+v*.7,cv=new T.CatmullRomCurve3([[0,-.6,0],[.25,H*.3,.1],[L*.55,H*.66,-.1],[L*1.35,H*.93,.1]].map(q=>new T.Vector3(...q))),tb=new T.TubeGeometry(cv,14,.34,8),p=tb.attributes.position,q=new T.Vector3();for(let i=0;i<p.count;i++){const t=Math.floor(i/9)/14;cv.getPoint(t,q);const k=1.25-t*.95;p.setXYZ(i,q.x+(p.getX(i)-q.x)*k,q.y+(p.getY(i)-q.y)*k,q.z+(p.getZ(i)-q.z)*k)}tb.computeVertexNormals();
 const g=K.geo();for(let j=0;j<8;j++){const t=.52+j/8*.5,c=cv.getPoint(Math.min(1,t)),n=11,sz=2.1+r()*1.2,ox=(j%2?1:-1)*(.3+r()*1.3);for(let i=0;i<n;i++){const s=K.geo();K.strip(s,{a:i/n*PI*2+r(),y:0,l:sz*(.8+r()*.4),w:1.05,dr:.42,up:.34,n:3,k0:.35,k1:1.1,x0:0});const m=s.done(),P=m.attributes.position,N=m.attributes.normal,U=m.attributes.uv,Cc=m.attributes.color;for(let k=0;k<P.count;k++)g.v([P.getX(k)+c.x+.7,P.getY(k)+c.y+.2+r()*.02,P.getZ(k)+c.z+ox],[N.getX(k),N.getY(k),N.getZ(k)],[U.getX(k),U.getY(k)],Cc.getX(k))}}
 return[[tb,K.M.bark()],[g.done(),K.M.frond(),K.M.frondD()]]})}

/* ---------- the land ---------- */
function build(L,ld,add,solid,free,r,q){if(!on(ld))return;const G=new T.Group(),K=window.nkWild._k,sk=L.group.children.find(o=>o.name==='sky').material.uniforms,H=L.H,lv=L.W.sea.lv,c=L.castle,E={G,L,sk,lamps:[],saved:!!X.saved(ld.id),fl:0,fn:6,t:0};G.name='epic';L.group.add(G);cur=E;
 sea(L,q,sk);const lx=c.x-c.dx*c.bk,lz=c.z-c.dz*c.bk,gy=H(lx,lz);L.lampY=gy+TOP;E.top=new T.Vector3(lx,L.lampY,lz);
 /* a gentle beach near the cliff, where the ship comes home (nikol-story.js) */
 {const a=Math.atan2(lz,lx)+L.side*.62;L.cove={x:Math.cos(a)*165,z:Math.sin(a)*165}}
 E.rays=[ray(),ray()];E.rays.forEach(o=>{o.position.copy(E.top);G.add(o)});E.glow=X.glow('#ffc878',16);E.glow.position.copy(E.top);E.glow.material.fog=false;G.add(E.glow);E.core=new T.Mesh(new T.SphereGeometry(1.05,18,12),new T.MeshBasicMaterial({color:new T.Color(3,1.7,.6),fog:false}));E.core.position.copy(E.top);G.add(E.core);
 /* rock on the face of the cliff */
 if(RK()){/* tall broken pieces that stand shoulder to shoulder, then what fell from them */const R=RK(),W=window.nkWorlds,th=Math.atan2(c.z,c.x),A=[[],[],[],[],[]],n=[1,.85,.7,.55][q]||.55,wet=lv+.4;
  const edge=a=>W.edge(L.W,Math.cos(a)*170,Math.sin(a)*170),at=(a,d)=>H(Math.cos(a)*d,Math.sin(a)*d);
  for(let a=th-.80;a<th+.80;a+=.026/n){const e=edge(a),up=at(a,e-7);if(up<3)continue;for(const [o,k] of[[1.5,1],[-2.6,.8]]){if(k<1&&r()>.55*n)continue;const d=e+o+(r()-.5)*2,top=up+(r()-.35)*2.4-(k<1?-.8:0),bt=lv-2,s=Math.max(1.6,(top-bt)/4.3),w=Math.min(s*1.25,3.1+r()*1.7);A[r()>.5?1:0].push({x:Math.cos(a)*d,z:Math.sin(a)*d,y:(top+bt)/2,s:w,sy:s,sz:w*1.05,ry:-(a+PI/2)+(r()-.5)*.7+(r()>.5?PI:0),rz:(r()-.5)*.10})}}
  for(let t=0,m=0;t<900&&m<90*n;t++){const a=th+(r()-.5)*1.7,e=edge(a),d=e+3+r()*9;if(at(a,e-7)<2.5)continue;const s=.7+Math.pow(r(),2)*3;A[2].push({v:0,x:Math.cos(a)*d,z:Math.sin(a)*d,y:Math.max(lv-.5,at(a,d))+s*.12,s,ry:r()*7,rx:(r()-.5)*.6});m++}
  if(L.lake)for(let t=0;t<900&&A[3].length<60*n;t++){const a=r()*7,d=L.lake.r+1+r()*7,x=L.lake.x+Math.cos(a)*d,z=L.lake.z+Math.sin(a)*d,y=H(x,z);if(y>.4&&y<11&&H(L.lake.x+Math.cos(a)*(d+7),L.lake.z+Math.sin(a)*(d+7))>y+2.5)A[3].push({x,y:y-.4,z,s:1.2+r()*2.6,ry:r()*7,rx:(r()-.5)*.5})}
  /* the bones of the hill break through the grass, most of them where you first look */
  if(L.lake)for(let t=0;t<1400&&A[4].length<34*n;t++){const a=Math.atan2(lz-L.lake.z,lx-L.lake.x)+(r()-.5)*2.3,d=L.lake.r+5+r()*46,x=L.lake.x+Math.cos(a)*d,z=L.lake.z+Math.sin(a)*d,y=H(x,z);if(Math.hypot(x,z)>W.edge(L.W,x,z)-6||L.pathD(x,z)<6||L.flats.some(f=>Math.hypot(f.x-x,f.z-z)<f.r+2)||L.col.some(k=>Math.hypot(k.x-x,k.z-z)<k.r+3)||y<lv+1.5||Math.hypot(x-lx,z-lz)<17||A[4].some(p=>Math.hypot(p.x-x,p.z-z)<6))continue;const s=1.3+Math.pow(r(),1.6)*2.6,ry=r()*7;A[4].push({x,z,y:y-s*.35,s,sy:s*(.55+r()*.4),ry,rx:-.7+(r()-.5)*.5,rz:(r()-.5)*.3});solid(x,z,s*1.05);for(let k=0;k<2;k++){const a=r()*7,d=s*(1.4+r()),X2=x+Math.cos(a)*d,Z2=z+Math.sin(a)*d;A[2].push({x:X2,z:Z2,y:H(X2,Z2),s:.3+r()*.6,ry:r()*7})}}
  const mt=R.mat({wet,haze:.7}),put=(l,g)=>{if(!l.length)return;const nr=[75,60,45,30][q]??30;K.many(G,l,()=>[[R.geo(g),mt]],{max:nr,cell:40});K.many(G,l,()=>[[R.geo(g,1),mt]],{min:nr,max:480,cell:40,cast:false})};put(A[0],'cliff0');put(A[1],'cliff1');put(A[2],'rock1');put(A[3],'rock3');put(A[4],'cliff1');
  [[.16,222,9,34],[.27,246,13,52],[-.20,236,10,30],[-.34,285,16,46],[.52,300,11,36],[1.5,300,16,40],[2.5,290,13,44],[3.4,310,17,32],[-1.6,300,14,42]].slice(0,q>1?6:9).forEach(([a,R1,w,h],i)=>{const o=new T.Mesh(R.geo('stack'+i%2),mt);o.scale.set(w*.82,h/6.6,w*.82);o.position.set(Math.cos(th+a)*R1,lv+h*.36,Math.sin(th+a)*R1);o.rotation.y=i*2.1;o.raycast=()=>{};G.add(o);const f=new T.Mesh(R.geo('rock'+i%4),mt);f.scale.set(w*1.5,w*.8,w*1.4);f.position.set(o.position.x+w*.5,lv,o.position.z-w*.3);f.rotation.y=i;f.raycast=()=>{};G.add(f)})}
 else{const D=new T.Object3D(),A=[],n=[120,90,60,40][q]||40,th=Math.atan2(c.z,c.x),W=window.nkWorlds;for(let t=0;t<n*14&&A.length<n;t++){const a=th+(r()-.5)*1.25,e=W.edge(L.W,Math.cos(a)*170,Math.sin(a)*170),d=e-1+r()*9,x=Math.cos(a)*d,z=Math.sin(a)*d,y=H(x,z),up=H(Math.cos(a)*(e-6),Math.sin(a)*(e-6));if(up<3)continue;A.push([x,Math.min(y,up-3)-1,z,3+r()*4.6])}
  if(L.lake)for(let t=0;t<900&&A.length<n*1.5;t++){const a=r()*7,d=L.lake.r+2+r()*6,x=L.lake.x+Math.cos(a)*d,z=L.lake.z+Math.sin(a)*d;const y=H(x,z);if(y>1&&y<11&&H(L.lake.x+Math.cos(a)*(d+7),L.lake.z+Math.sin(a)*(d+7))>y+3)A.push([x,y-1.6,z,2+r()*3])}
  const m=new T.InstancedMesh(NS.rockGeo(31,4,.9),M.rock(),A.length);A.forEach(([x,y,z,s],i)=>{D.position.set(x,y,z);D.rotation.set(r()*.5,r()*7,r()*.5);D.scale.set(s,s*(1.1+r()*.9),s*(.8+r()*.4));D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.raycast=()=>{};G.add(m)}
 /* pillars of rock in the sea, most of them near the cliff */
 if(!RK()){const th=Math.atan2(c.z,c.x);[[.16,222,7,30],[.30,250,10,46],[-.20,236,8,26],[-.34,285,13,40],[.52,300,9,30],[1.5,300,14,34],[2.5,290,10,40],[3.4,310,15,28],[-1.6,300,12,36]].slice(0,q>1?6:9).forEach(([a,R,w,h],i)=>{const o=new T.Mesh(stack(i+2,w,h),M.rock());o.position.set(Math.cos(th+a)*R,lv+h*.5-3,Math.sin(th+a)*R);o.rotation.y=i;o.castShadow=false;o.raycast=()=>{};G.add(o)})}
 /* one ship, far out: its lantern goes to and fro and never comes home until the land is saved */
 {const b=NL.builder(),w=M.plain('#1d1a1c'),s=M.plain('#4a3b3c',{side:T.DoubleSide}),h=new T.SphereGeometry(1,16,10,0,PI*2,PI/2,PI/2);h.scale(2,2.3,7);b.add(h,w,0,1.6,0);b.add(new T.BoxGeometry(3,1.4,3),w,0,2.2,-5);for(const [z,k] of[[2.6,1],[-2,.86]]){b.log(.18,13*k,0,7.5*k,z,0,0,0,w);for(const [y,W] of[[5.2,6],[9,4.4]]){const g=new T.PlaneGeometry(W*k,3.4*k,8,4),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.8*(1-Math.pow(p.getX(i)/(W*k/2),2)));g.computeVertexNormals();b.add(g,s,0,y*k+.6,z)}}E.ship=b.done();E.ship.scale.setScalar(1.7);E.sl=X.glow('#ffb45a',11);E.sl.material.fog=false;E.sl.position.set(0,4.6,5.6);E.ship.add(E.sl);G.add(E.ship);E.sa=Math.atan2(c.z,c.x)}
 /* lamps along the road: dark until you come */
 {const P=L.paths[0];let run=0,next=16,k=1;const pole=()=>once('pole',()=>{const b=NL.builder(),w=NL.M.log(),i=M.plain('#23262c',{metalness:.4,roughness:.5});b.log(.13,3.4,0,1.5,0,.03,0,.04);b.log(.08,1.2,.42,3.05,0,0,0,PI/2);for(const y of[2.34,2.86])b.add(new T.CylinderGeometry(.2,.24,.08,6),i,.86,y,0);for(let j=0;j<3;j++)b.add(new T.BoxGeometry(.035,.5,.035),i,.86+Math.cos(j*2.1)*.18,2.6,Math.sin(j*2.1)*.18);b.add(new T.ConeGeometry(.24,.2,6),i,.86,2.99,0);for(let j=0;j<4;j++)b.add(NS.rockGeo(7+j,2,.7).clone().scale(.3,.24,.3),NS.gmat('#5c5a5c','stone'),Math.cos(j*1.6)*.28,.05,Math.sin(j*1.6)*.28);return b.done()}).clone(true);
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=Math.hypot(b.x-a.x,b.z-a.z);while(next<run+l){const t=(next-run)/l,nx=-(b.z-a.z)/l*k,nz=(b.x-a.x)/l*k,x=mix(a.x,b.x,t)+nx*3.3,z=mix(a.z,b.z,t)+nz*3.3;if(L.pathD(x,z)>2.6&&!L.flats.some(f=>Math.hypot(f.x-x,f.z-z)<f.r-3)){const o=pole(),ry=Math.atan2(nz,-nx);add(o,x,z,ry);solid(x,z,.4);const lp=new T.Mesh(once('lpg',()=>new T.SphereGeometry(.13,10,8)),new T.MeshBasicMaterial({color:new T.Color(.02,.015,.01)})),gl=X.glow('#ffae52',4.4);lp.position.set(.86,2.6,0);gl.position.copy(lp.position);gl.material.opacity=0;o.add(lp,gl);E.lamps.push({x,z,o,lp,gl,k:0,on:0,y:H(x,z)+2.6,wx:x+Math.cos(ry)*.86,wz:z-Math.sin(ry)*.86})}k=-k;next+=22}run+=l}
  E.pl=(q<2?[0,1]:q===2?[0]:[]).map(()=>{const l=new T.PointLight('#ffa04a',0,15,1.5);l.color.convertSRGBToLinear();G.add(l);return l})}
 dark(E,add,solid,r);
 /* leaning pines, mostly alone against the sky */
 {const A=[[],[]],n=[30,24,16,10][q]||10,put=(x,z,s)=>{A[r()>.5?1:0].push({x,z,y:H(x,z),s,ry:-.6+(r()-.5)*.9,c:lin(r()>.5?'#3d5540':'#4a5a3c')});solid(x,z,.6*s)};for(let t=0;t<n*30&&A[0].length+A[1].length<n;t++){const a=r()*7,d=60+r()*140,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,8)||Math.hypot(x-L.spawn.x,z-L.spawn.z)<26||A.some(l=>l.some(p=>Math.hypot(p.x-x,p.z-z)<9)))continue;/* never between the arrival and the lighthouse */const ux=lx-L.spawn.x,uz=lz-L.spawn.z,ul=Math.hypot(ux,uz),w=Math.abs((x-L.spawn.x)*uz-(z-L.spawn.z)*ux)/ul;if(w<14)continue;put(x,z,.85+r()*.6);if(r()>.6){const x2=x+4+r()*3,z2=z+2;if(free(x2,z2,6))put(x2,z2,.6+r()*.4)}}
  A.forEach((l,v)=>K.many(G,l,()=>bentPine(v),{max:400,cell:90}));E.cells=G.userData.cells||[];E.cells.forEach(c=>{c.m.visible=true})}
 if(q<3)gulls(E,q);
 L.anim.push((dt,t)=>tick(E,dt,t))}
/* one dark house that nobody can name, on a low hill, with a small blue flower at its door */
function dark(E,add,solid,r){const L=E.L,c=L.castle;let p=null;for(let i=0;i<400&&!p;i++){const a=Math.atan2(c.z,c.x)-L.side*(.02+i*.0012)+PI*(i%2?.0:.0),d=40+i*.32,x=Math.cos(a+L.side*(i%5)*.12)*d,z=Math.sin(a+L.side*(i%5)*.12)*d;if(L.free(x,z,14)&&L.H(x,z)>.6)p={x,z}}if(!p)return;const w=M.plain('#1c1b22',{roughness:.95}),rf=M.plain('#121218',{roughness:.95}),b=NL.builder(),bx=(a,h,l,m,x,y,z,rx=0,ry=0,rz=0)=>b.add(new T.BoxGeometry(a,h,l),m,x,y,z,rx,ry,rz);
 bx(6,3.6,5,w,0,1.6,0);bx(4.3,.24,6.2,rf,1.62,4.55,0,0,0,-.82);bx(4.3,.24,6.2,rf,-1.62,4.55,0,0,0,.82);for(const z of[2.4,-2.4])for(let i=0;i<5;i++)bx(5.4-i*1.15,.62,.2,w,0,3.6+i*.58,z);bx(.9,2.6,.9,w,1.7,5.4,-1.2);bx(1.3,2.3,.2,rf,0,1.1,2.55);for(const x of[-1.9,1.9]){bx(1,1.1,.12,rf,x,1.9,2.56);bx(1.3,.14,.2,w,x,1.9,2.62,0,0,.5)}
 const o=b.done();o.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});const ry=Math.atan2(L.spawn.x-p.x,L.spawn.z-p.z);add(o,p.x,p.z,ry,L.H(p.x,p.z)-.2);solid(p.x,p.z,4);L.dark=p;flower(E,p.x+Math.sin(ry)*3.4+Math.cos(ry)*1.1,p.z+Math.cos(ry)*3.4-Math.sin(ry)*1.1)}
/* the lost girl's flower: the same quiet sign in every land */
function flower(E,x,z){const g=new T.Group(),m=new T.MeshBasicMaterial({color:new T.Color(.18,.42,1.5),side:T.DoubleSide}),st=new T.Mesh(new T.CylinderGeometry(.012,.02,.42,5),NS.gmat('#3f6a3c','plain'));st.position.y=.21;g.add(st);for(let i=0;i<5;i++){const q=new T.Mesh(new T.CircleGeometry(.075,10),m);q.position.set(Math.cos(i*1.257)*.08,.45,Math.sin(i*1.257)*.08);q.rotation.x=-1.25;g.add(q)}const c=new T.Mesh(new T.SphereGeometry(.035,8,6),new T.MeshBasicMaterial({color:new T.Color(2,1.6,.4)}));c.position.y=.46;const gl=X.glow('#4a86ff',1.5);gl.position.y=.46;g.add(c,gl);g.position.set(x,E.L.H(x,z),z);E.G.add(g)}
/* a few gulls round the lamp */
function gulls(E,q){const n=q>1?5:9,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,.5,0,0,-.4,1.5,.1,-.2, 0,0,-.4,0,0,.5,-1.5,.1,-.2],3));g.setAttribute('e',new T.Float32BufferAttribute([0,0,1,0,0,1],1));const o=new T.InstancedBufferGeometry();o.setAttribute('position',g.attributes.position);o.setAttribute('e',g.attributes.e);const a=[];for(let i=0;i<n;i++)a.push(Math.random()*7,9+Math.random()*20,-6+Math.random()*14,.12+Math.random()*.14);o.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(a),4));o.instanceCount=n;
 const m=new T.Mesh(o,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uT:E.sk.uT},vertexShader:'uniform float uT;attribute float e;attribute vec4 a;void main(){float w=a.x+uT*a.w;vec3 p=position;p.y+=e*sin(uT*(3.+a.w*9.)+a.x*5.)*.55*(.4+.6*step(.0,sin(uT*.6+a.x*3.)));float c=cos(w),s=sin(w);vec3 q=vec3(-p.z*s+p.x*c,p.y,p.z*c+p.x*s)*1.15+vec3(c*a.y,a.z+sin(uT*.4+a.x)*1.5,s*a.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.10,.09,.12,1.);}'}));m.position.copy(E.top);m.frustumCulled=false;m.raycast=()=>{};E.G.add(m)}

function tick(E,dt,t){const G=X.g(),me=G?.me?.o?.position;if(!me||G.L!==E.L)return;E.t+=dt;E.saved=!!X.saved(E.L.ld.id);
 /* the lamp: weak and tired, or strong */
 const w=E.hold!=null?E.hold:E.saved?1:.34+.20*Math.sin(t*1.7)*Math.sin(t*.61+1)+(Math.sin(t*.37)>.93?-.22:0),a=t*(E.saved?.32:.13);E.k=(E.k??w)+(w-(E.k??w))*Math.min(1,dt*4);E.rays.forEach((o,i)=>{o.rotation.set(.035,a+i*PI,0,'YXZ');o.visible=E.saved||!i;o.material.uniforms.k.value=E.k*(E.saved?1:.62)});E.glow.material.opacity=.25+E.k*.6;E.glow.scale.setScalar(12+E.k*16);E.core.material.color.setRGB(3.2*E.k+.3,1.8*E.k+.12,.62*E.k+.03);
 /* the ship */
 const q=E.sa+.42*Math.sin(t*.021+.6)+.12,R=345+14*Math.sin(t*.05);E.ship.visible=!E.saved;/* it came home */E.ship.position.set(Math.cos(q)*R,E.L.W.sea.lv-.4+Math.sin(t*.8)*.35,Math.sin(q)*R);E.ship.rotation.set(Math.sin(t*.7)*.03,-q+(Math.cos(t*.021+.6)>0?PI:0),Math.sin(t*.55)*.06);E.sl.material.opacity=.55+.35*Math.sin(t*1.3)*Math.sin(t*.47);
 /* lightning far away, seldom and soft */
 E.fn-=dt;if(E.fn<0){E.fn=9+Math.random()*16;E.fl=calm()?0:1;const b=E.sa+1.2+Math.random()*3.4;E.sk.uFd.value.set(Math.cos(b),0,Math.sin(b))}E.fl*=Math.exp(-dt*2.6);E.sk.uF.value=E.fl*(.55+.45*Math.sin(t*41));
 /* the road lamps wake for you and stay awake */
 let n=[];for(const l of E.lamps){const d=Math.hypot(l.x-me.x,l.z-me.z);if(!l.on&&d<9){l.on=1;X.chime?.()}if(l.on&&l.k<1||l.k>0&&l.k<1)l.k=Math.min(1,l.k+dt*.9);if(l.k>0&&d<70){const f=l.k*(.9+.1*Math.sin(t*7+l.x));l.lp.material.color.setRGB(3*f+.02,1.55*f+.015,.5*f+.01);l.gl.material.opacity=f*.85}if(l.k>0&&d<40)n.push([d,l])}n.sort((a,b)=>a[0]-b[0]);E.pl.forEach((p,i)=>{const l=n[i]?.[1];p.intensity=0;if(l){p.position.set(l.wx,l.y,l.wz);p.intensity=2.6*l.k*sm(40,24,n[i][0])}})}

/* ---------- the wind shows the way: a few soft ribbons that blow from you to the next step, in place of a pillar of light ---------- */
let wind=null;
function breeze(dt,G,L){const ok=soft(L.ld)&&!G.battleCam&&!G.busy&&!shot;if(!wind){const n=26,k=5,P=[],A=[],I=[];for(let j=0;j<k;j++)for(let i=0;i<=n;i++)for(const s of[-1,1]){const v=P.length/3;P.push(i/n,s,j);A.push(0);if(i<n&&s<0)I.push(v,v+1,v+2,v+1,v+3,v+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
 wind=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{o:{value:new T.Vector3()},d:{value:new T.Vector3()},t:{value:0},a:{value:0}},vertexShader:`uniform vec3 o,d;uniform float t;varying float f,e;void main(){float j=position.z,u=position.x,h=t*1.25-j*.13,s=(h-u*.34);e=position.y;f=smoothstep(0.,.12,u)*smoothstep(1.,.55,u)*smoothstep(0.,.18,s)*smoothstep(1.,.7,s);
  vec3 q=o+d*s*30.,p=vec3(-d.z,0.,d.x);q+=p*((j-2.)*1.7+sin(s*8.+j*2.1)*1.7);q.y+=1.1+j*.34+sin(s*10.+j*1.7)*.8+position.y*(.016+.014*sin(u*3.14));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,fragmentShader:'uniform float a;varying float f,e;void main(){gl_FragColor=vec4(vec3(1.,.84,.62)*f*a*(1.-e*e),1.);}'}));wind.frustumCulled=false;wind.raycast=()=>{};wind.t=9;wind.w=2}
 if(wind.parent!==G.scene)G.scene.add(wind);if(G.beam&&soft(L.ld))G.beam.visible=false;const p=G.goalP,me=G.me.o.position,u=wind.material.uniforms;wind.t+=dt/2.6;if(wind.t>1.35){wind.visible=false;wind.w-=dt;if(ok&&p&&wind.w<0){const q=window.nkWay?.ahead(24)||p,x=q.x-me.x,z=q.z-me.z,l=Math.hypot(x,z);if(l>12){wind.t=0;wind.w=still>1?2.2:5;const X1=me.x+x/l*30,Z1=me.z+z/l*30;u.o.value.copy(me);u.d.value.set(x/l,cl((L.H(X1,Z1)-me.y)/30,-.4,.5),z/l);wind.visible=true}else wind.w=1}}u.t.value=wind.t;u.a.value+=((ok?(on(L.ld)?.4:.2):0)-u.a.value)*Math.min(1,dt*4)}
/* small side things rise out of the haze only when you are near: nothing is taken away */
let far=[],fL=null,fA=0;
function veil(dt,G,L){if(!soft(L.ld))return;if(fL!==L){fL=L;far=[];fA=9}const me=G.me.o.position;if((fA+=dt)>1.2){fA=0;const has=new Set(far.map(a=>a.o)),put=(o,r)=>{if(o&&!has.has(o)&&o.parent){has.add(o);far.push({o,r,k:-1,s:o.scale.clone()})}};L.group.children.forEach(o=>{const r=o.userData.veil;if(r)put(o,r)});(L.folk||[]).forEach(n=>put(n.g.o,46));(L.actG?.children||[]).forEach(o=>put(o,30));if(L.puz)put(L.puz.g,48);far=far.filter(a=>a.o.parent)}
 for(const a of far){const d=Math.hypot(a.o.position.x-me.x,a.o.position.z-me.z),go=G.battleCam?a.k>.5:d<a.r;if(a.k<0)a.k=go?1:0;else if(a.k===+go)continue;else a.k=cl(a.k+(go?dt:-dt)*1.4);const e=a.k*a.k*(3-2*a.k);a.o.visible=a.k>.01;a.o.scale.copy(a.s).multiplyScalar(.001+.999*e)}}

/* ---------- quiet: names and signs only close by, sleeping gates, and a screen that steps back while you walk ---------- */
let tags=[],tL=null,tA=9,still=0,walk=0,ql=null,lk='';
function css(){if(document.getElementById('epCss'))return;const s=document.createElement('style');s.id='epCss';s.textContent=`
#nkG .gStat,#nkG .gMiniW,#nkG .gFr,#nkG .gAtk,#nkG .gCar,#nkG .gVoc,#nkG .gCamL,#nkG .gBag,#nkG .gX,#nkG .gGoal,#nkG .skB{transition:opacity .9s ease}
#nkG.epQ .gStat,#nkG.epQ .gMiniW,#nkG.epQ .gFr,#nkG.epQ .gAtk,#nkG.epQ .gCar,#nkG.epQ .gVoc,#nkG.epQ .gCamL,#nkG.epQ .gBag,#nkG.epQ .gX,#nkG.epQ .skB{opacity:.12}
#nkG.epQ .gGoal{opacity:.34}
#nkG.epQ :is(.gStat,.gMiniW,.gFr,.gAtk,.gCar,.gVoc,.gCamL,.gBag,.gX,.gGoal):is(:hover,:focus-visible){opacity:1}
#nkG.epS :is(.gUi,.gOnl,.gToastW){opacity:0;transition:opacity .8s}
#nkG .gOnl{transition:opacity .9s ease}#nkG.epQ .gOnl{opacity:.12}#nkG.epQ .gOnl:is(:hover,:focus-within){opacity:1}
#nkG .epB{position:absolute;inset:0;z-index:2;pointer-events:none}
#nkG .epB::before,#nkG .epB::after{content:"";position:absolute;left:0;right:0;height:9vh;background:#000;transition:transform 1.1s cubic-bezier(.6,0,.2,1)}
#nkG .epB::before{top:0}#nkG .epB::after{bottom:0}#nkG .epB.go::before{transform:translateY(-100%)}#nkG .epB.go::after{transform:translateY(100%)}
#nkG .epB i{position:absolute;inset:0;background:#000;opacity:0}`;document.head.append(s)}
function quiet(dt){const G=X.g(),L=G?.L;if(!L||!G.me)return;const me=G.me.o.position,bt=!!G.battleCam;
 if(L!==tL){tL=L;tags=[];tA=9;walk=0}
 if((tA+=dt)>1.5){tA=0;const was=new Map(tags.map(a=>[a.s,a]));tags=[];if(L.ld.dusk)L.group.traverse(s=>{if(s.isSprite&&s.userData.tag)tags.push(was.get(s)||{s,k:1,o:s.material.opacity,p:new T.Vector3()})})}
 for(const a of tags){a.s.getWorldPosition(a.p);const d=Math.hypot(a.p.x-me.x,a.p.z-me.z),r=a.s.userData.tag===2?30:15,go=bt?d<40:d<r?1:0;if(a.k!==+go){a.k=cl(a.k+(go?dt:-dt)*2.4);a.s.material.opacity=a.o*a.k;a.s.layers.mask=a.k>.01?1:0}}
 /* the light in a gate sleeps until you come near */
 if(L.ld.dusk)for(const p of L.portals||[])if(p.disc){const d=Math.hypot(p.x-me.x,p.z-me.z),k=sm(26,9,d);p.disc.material.opacity=p.locked?.18+.17*k:.16+.5*k;if(p.gl)p.gl.material.opacity=(p.gl.userData.o??(p.gl.userData.o=p.gl.material.opacity))*(.2+.8*k)}
 /* the buttons step back after a while of walking and return when you stop, fight or lose a heart */
 const root=G.root,mv=(G.mvN>0)&&!G.busy&&!bt,s=G.hp+'|'+!!G.busy;if(s!==lk){lk=s;walk=0}if(mv){walk+=dt;still=0}else{still+=dt;if(still>.9||G.busy||bt)walk=0}const q=walk>3.2;if(q!==ql){ql=q;root.classList.toggle('epQ',q)}else if(q!==root.classList.contains('epQ'))root.classList.toggle('epQ',q)}

/* ---------- the first look: low over the bay to the lighthouse, then down behind you ---------- */
const LEN=7.4,seen=new Set();
function arrive(L){if(shot?.L===L)return true;shot=null;document.querySelectorAll('.epB').forEach(e=>e.remove());const G=X.g();const wood=!!window.nkWood?.on&&soft(L.ld)&&!on(L.ld)&&!L.ld.cave;if(!wood&&(!cur||cur.L!==L||!on(L.ld))||calm()||!G?.root)return false;/* once each time you open the game, and only when you come by the road from the village */if(seen.has(L.id)||Math.hypot(G.me.o.position.x-L.spawn.x,G.me.o.position.z-143)>8)return false;css();/* you begin looking at the lighthouse */{const c=L.castle,m=G.me.o,a=Math.atan2(c.x-m.position.x,c.z-m.position.z);if(!L.ld.cave&&Math.hypot(m.position.x,m.position.z-143)<4){m.rotation.y=a;G.yaw=a+PI}}const b=document.createElement('div');b.className='epB';b.innerHTML='<i></i>';G.root.append(b);G.root.classList.add('epS');shot={L,t:0,b,a:new T.Vector3(),c:new T.Vector3(),n:G.L.lampY};
 /* the forest: from the ferns up along the oldest tree */
 if(wood){const c=L.castle,mk=window.nkMarks?.of(L.ld),x=c.dx||0,z=c.dz??1,y=L.H(c.x,c.z),at=(k,o,h)=>new T.Vector3(c.x+x*k+z*o,L.H(c.x+x*k+z*o,c.z+z*k-x*o)+h,c.z+z*k-x*o),bk=c.bk||10,k=mk?.look||[33,-8,1.2,23,-4,2.4,5,30];shot.p0=at(k[0],k[1],k[2]);shot.p1=at(k[3],k[4],k[5]);shot.l0=new T.Vector3(c.x-x*bk,y+k[6],c.z-z*bk);shot.l1=new T.Vector3(c.x-x*bk,y+k[7],c.z-z*bk);return true}
 const c=L.castle,k=L.lake;shot.p0=new T.Vector3(k.x-30,L.W.sea.lv+3.1,k.z+44);shot.p1=new T.Vector3(k.x-19,L.W.sea.lv+6.5,k.z+8);shot.l0=new T.Vector3(c.x-6,L.W.sea.lv+20,c.z);shot.l1=new T.Vector3(c.x-3,L.lampY-13,c.z);return true}
function stop(){if(!shot)return;const s=shot;shot=null;s.b.classList.add('go');const G=X.g();G?.root?.classList.remove('epS');if(G)G.camP=null;setTimeout(()=>s.b.remove(),1200)}
/* after the camera of the game is placed */
function lens(dt,c){css();quiet(dt);const G=X.g(),s=shot;if(G?.L&&G.me){veil(dt,G,G.L);breeze(dt,G,G.L);if(G.motes)G.motes.visible=!soft(G.L.ld)}if(!s)return;if(G.L!==s.L||G.battleCam||window.nkStory?.on()){stop();return}const k=G.keys,mv=G.joy.x||G.joy.y||k.w||k.a||k.s||k.d||k.arrowup||k.arrowdown||k.arrowleft||k.arrowright||G.move;s.t+=dt;if(s.t>2)seen.add(s.L.id);if(mv&&s.t<LEN-1)s.t=LEN-1;const blk=s.b.firstChild;blk.style.opacity=s.t<LEN-1?0:s.t<LEN-.45?sm(LEN-1,LEN-.45,s.t):1;if(s.t>LEN){blk.style.transition='opacity .9s';stop();requestAnimationFrame(()=>{blk.style.opacity=0});return}
 const u=cl(s.t/LEN),e=u*u*(3-2*u)*.55+u*.45;s.a.lerpVectors(s.p0,s.p1,e);s.a.y+=Math.sin(s.t*.8)*.12;s.c.lerpVectors(s.l0,s.l1,e);c.position.copy(s.a);c.lookAt(s.c);const f=c.aspect<.8?62:42;if(Math.abs(c.fov-f)>.02){c.fov=f;c.updateProjectionMatrix()}c.updateMatrixWorld()}
/* before a land is built: fetch its stones. If that fails, the land keeps its simple ones */
async function ready(ld,q){const R=window.nkRock;if(!R)return;R.on=soft(ld)?await R.load(q):false;await window.nkWood?.ready(ld,q)}
window.nkEpic={ready,soft,init(t,x){T=t;X=x;NL=x.NL;NS=x.NS;return this},on,sky,tower,build,arrive,lens,stop,/* the guardian of this land puts the lamp out and gives it back; null: the lamp does as it likes */hold:v=>{if(cur)cur.hold=v},_c:()=>cur,_s:()=>shot};
})();
