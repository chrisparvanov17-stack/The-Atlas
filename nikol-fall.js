/* Game 2: the opening of the story, "The night that forgot". It has a stage of its own: an old tower over a gorge, a sea of
   mist, and Забравата as tall as the cliffs. The player is in it: lights the lantern, steers Искрица through the rocks,
   and holds up the light in the last stand. Shapes: tools/story/shade.py and tools/rock (Blender). window.nkFall */
(()=>{'use strict';
let T,X,H,B,K,S=null;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>{const k=cl((t-a)/(b-a));return k*k*(3-2*k)},ez=(k,dt)=>1-Math.exp(-k*dt);
const rnd=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)},lin=c=>new T.Color(c).convertSRGBToLinear(),snd=k=>{try{window.nkSound?.small(k)}catch(e){}};
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;w*=.5;}return s;}`;

/* ---------- the place ---------- */
const MOON=[-.30,.34,-.89],END=258;
/* the way through the gorge: it winds, and falls towards the old gate */
const way=(z,o=V())=>o.set(Math.sin(z*.031)*9*seg(z,14,50)*(1-seg(z,215,250)),mix(1.4,4.2,seg(z,4,30))-seg(z,60,210)*2.4+Math.sin(z*.06)*1.1*seg(z,20,60)*(1-seg(z,200,240)),z);
/* the rocks in the way: z, side (-1 left, 1 right) that is blocked */
const ROCKS=[[58,1],[88,-1],[116,1],[142,-1],[166,-1],[190,1]];
function sky(){const u={t:{value:0},md:{value:V(...MOON).normalize()},g:{value:0}};const m=new T.Mesh(new T.SphereGeometry(900,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform float t,g;uniform vec3 md;${NOISE}
 void main(){vec3 d=normalize(v);float y=max(d.y,0.),m=max(dot(d,md),0.);vec3 c=mix(vec3(.050,.085,.150),vec3(.006,.012,.034),smoothstep(0.,.62,y));c+=vec3(.16,.20,.27)*pow(m,9.)*.55;
 vec3 q=d*110.,id=floor(q);float r=h2(id.xy+id.z*17.3);c+=vec3(.75,.85,1.)*step(.982,r)*smoothstep(.3,0.,length(fract(q)-.5))*smoothstep(.05,.4,y)*(.6+.4*sin(t*1.6+r*900.));
 vec2 p=d.xz/(y+.16)*.75+vec2(t*.006,t*.003);float f=fb(p),a=smoothstep(.42-g*.16,.74,f)*smoothstep(.0,.16,y),l=clamp((f-fb(p+md.xz*.22))*3.+.35,0.,1.);c=mix(c,vec3(.016,.024,.048)+vec3(.30,.36,.48)*l*l*(.12+pow(m,4.)),a*.9);
 /* the Moon, large and scarred */
 vec3 rt=normalize(cross(md,vec3(0.,1.,0.))),up=cross(rt,md);vec2 k=vec2(dot(d,rt),dot(d,up))/.085;float R=length(k),dk=step(0.,dot(d,md))*smoothstep(1.,.97,R);vec3 mc=vec3(1.55,1.46,1.24)*(.62+.38*sqrt(max(0.,1.-R*R)))*(1.-.42*smoothstep(.42,.66,fb(k*1.5+3.))-.16*smoothstep(.5,.8,fb(k*5.+9.)));c=mix(c,mc*(1.-g*.45),dk*(1.-a*.35));
 c+=vec3(.42,.40,.34)*exp(-max(0.,R-1.)*1.5)*.34*step(0.,dot(d,md))*(1.-dk);float gy=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(gy)*vec3(.8,.86,1.),g*.7);gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=-9;m.userData.u=u;return m}
/* a sea of mist: three soft sheets that move against each other */
function mist(y){const g=new T.Group(),u={t:{value:0},c:{value:lin('#5d7396')},md:{value:V(...MOON).normalize()}};for(let i=0;i<3;i++){const m=new T.Mesh(new T.PlaneGeometry(1500,1500),new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{...u,k:{value:i}},vertexShader:'varying vec3 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 p;uniform float t,k;uniform vec3 c,md;${NOISE}
 void main(){vec2 w=p.xz*.018+vec2(k*3.7,k*1.3)+vec2(t*.010*(1.+k*.5),-t*.007);float f=fb(w),f2=fb(w+md.xz*.10),D=distance(p,cameraPosition),a=smoothstep(.26+k*.07,.72,f);float l=clamp((f-f2)*3.+.42,0.,1.);vec3 v=normalize(p-cameraPosition);float s=pow(max(dot(normalize(vec3(v.x,.2,v.z)),md),0.),5.);
 vec3 o=c*(.10+.34*l+.75*s*l);o=mix(o,vec3(.040,.066,.115),smoothstep(120.,620.,D));gl_FragColor=vec4(o,a*(k<.5?1.:.62)*smoothstep(1.,9.,abs(cameraPosition.y-p.y)+D*.06));}`}));m.rotation.x=-Math.PI/2;m.position.y=y+i*2.1;m.renderOrder=i-3;m.frustumCulled=false;g.add(m)}
 const base=new T.Mesh(new T.PlaneGeometry(1800,1800),new T.MeshBasicMaterial({color:new T.Color(.012,.020,.038),fog:false}));base.rotation.x=-Math.PI/2;base.position.y=y-3;base.renderOrder=-5;g.add(base);g.userData.u=u;return g}
/* many copies of one stone */
function many(g,name,list,mat){const geo=K.geo(name)||K.geo(name,1);if(!geo||!list.length)return;const m=new T.InstancedMesh(geo,mat,list.length),D=new T.Object3D(),c=new T.Color();list.forEach((q,i)=>{D.position.set(q.x,q.y,q.z);D.rotation.set(q.a||0,q.r||0,q.b||0,'YXZ');D.scale.set(q.s*(q.w||1),q.s*(q.h||1),q.s*(q.d||1));D.updateMatrix();m.setMatrixAt(i,D.matrix);const k=q.k||.8+rnd(i,7)*.4;m.setColorAt(i,c.setRGB(k,k,k))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);return m}
/* a ring of blocks, course on course, some of them missing: the tower, its broken wall and the old gate */
function blocks(list){const P=[],N=[],U=[],I=[];const q=new T.Quaternion(),e=new T.Euler(),v=V();list.forEach((b,n)=>{const g=new T.BoxGeometry(b.w,b.h,b.d,2,2,2),p=g.attributes.position,no=g.attributes.normal,o=P.length/3;q.setFromEuler(e.set(b.a||0,b.r||0,b.b||0));for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const ex=Math.abs(v.x/b.w),ey=Math.abs(v.y/b.h),ez2=Math.abs(v.z/b.d),ed=(ex>.4)+(ey>.4)+(ez2>.4);if(ed>1){const k=ed>2?.055:.028;v.x-=Math.sign(v.x)*k*(1+rnd(n,ex*9+3));v.y-=Math.sign(v.y)*k*(1+rnd(n,ey*7+5));v.z-=Math.sign(v.z)*k*(1+rnd(n,ez2*5+8))}v.x+=(rnd(n+i,2)-.5)*.02;const nx=no.getX(i),ny=no.getY(i),uv=Math.abs(ny)>.5?[v.x,v.z]:Math.abs(nx)>.5?[v.z,v.y]:[v.x,v.y];U.push(uv[0]*.32+rnd(n,11),uv[1]*.32+rnd(n,12));v.applyQuaternion(q);P.push(v.x+b.x,v.y+b.y,v.z+b.z)}for(const i of g.index.array)I.push(i+o)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
function tower(r,top,down,seed,gap){const L=[],h=.86,n=Math.round(TAU*r/1.5);for(let j=0;j*h<down;j++)for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*TAU;L.push({w:TAU*r/n*.985,h:h*.975,d:.95,x:Math.sin(a)*(r-.3+rnd(i+j*31,seed)*.09),y:-.05-h/2-j*h,z:Math.cos(a)*(r-.3+rnd(i+j*31,seed)*.09),r:a})}
 for(let j=0;j<top;j++)for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*TAU,q=Math.abs(Math.atan2(Math.sin(a-gap[0]),Math.cos(a-gap[0])));if(q<gap[1]+j*.16*rnd(i,seed+4)||rnd(i+j*17,seed+2)<.10+j*.17||(j&&rnd(i+(j-1)*17,seed+2)<.10+(j-1)*.17))continue;L.push({w:TAU*r/n*.97,h:.62,d:.72,x:Math.sin(a)*(r-.36),y:.31+j*.62,z:Math.cos(a)*(r-.36),r:a+(rnd(i,j+9)-.5)*.06})}return L}
function build(g,q){const st=K.mat({haze:.9}),wl=K.mat({wall:1,haze:.9}),A={};const put=(n,o)=>(A[n]=A[n]||[]).push(o);
 /* the floor of the tower and of the last place: flat stones that fit badly */
 const floor=(cx,y,cz,r)=>{let i=0;for(let a=0;a<r;a+=1.25){const n=Math.max(1,Math.round(TAU*a/1.75));for(let k=0;k<n;k++){const t=k/n*TAU+a,x=cx+Math.sin(t)*a,z=cz+Math.cos(t)*a;put('slab'+(i++%4),{x,y:y-.17+rnd(i,3)*.05,z,r:rnd(i,4)*7,a:(rnd(i,5)-.5)*.05,b:(rnd(i,6)-.5)*.05,s:1.12,k:.75+rnd(i,8)*.35})}}const d=new T.Mesh(new T.CylinderGeometry(r+.2,r+.2,.6,40),wl);d.position.set(cx,y-.5,cz);d.receiveShadow=true;g.add(d)};
 floor(0,0,0,5);floor(0,0,END+4,8.6);const T1=new T.Mesh(blocks(tower(5.6,2,23,3,[Math.PI,.95])),wl);T1.castShadow=T1.receiveShadow=true;g.add(T1);
 /* the gorge: walls on both sides, and pillars that stand in the way */
 const w=V();for(let i=0;i<30;i++)for(const s of[-1,1]){const z=6+i*9.6+rnd(i,s+5)*4;way(z,w);const o=i<2?26-i*4:15.5+rnd(i,s+8)*5;put('cliff'+((i+(s>0?1:0))%2),{x:w.x+s*o,y:-7+rnd(i,s+3)*6,z,r:s*Math.PI/2+(rnd(i,s+11)-.5)*.9+Math.PI,s:8.4+rnd(i,s+2)*4.4,h:1.2+rnd(i,s+14)*.7,k:.6+rnd(i,s+15)*.35});if(i%2)put('cliff'+(i%4>1?0:1),{x:w.x+s*(o+15),y:4+rnd(i,s+3)*8,z:z+4,r:s*Math.PI/2+Math.PI,s:15,h:1.4,k:.5})}
 for(const [z,s]of ROCKS){way(z,w);put('stack'+(s>0?0:1),{x:w.x+s*3.5,y:-3.5,z,r:z,s:3.6,h:1.35,k:.95});put('rock1',{x:w.x+s*4.4,y:-9,z:z+3,r:z*2,s:5.5})}
 for(let i=0;i<14;i++){const a=rnd(i,21)*TAU,d=26+rnd(i,22)*60;if(Math.cos(a)>.2)continue;put('stack'+i%2,{x:Math.sin(a)*d,y:-17,z:Math.cos(a)*d,r:i,s:3+rnd(i,23)*3.4,h:1+rnd(i,24)*.6})}
 put('cliff0',{x:0,y:-15,z:-2,r:0,s:5.6,h:1.3,d:1.6});put('cliff1',{x:0,y:-14,z:END+8,r:1,s:8.5,h:1.1,d:1.8});
 /* arches of rock over the way */
 for(const z of[72,130,178]){way(z,w);put('cliff'+(z%2),{x:w.x,y:w.y+10.5,z,b:Math.PI/2,r:.12,s:7.4,h:1.35,k:.7})}
 /* the old gate: nothing behind it but a wall of rock, so there is no way out */
 const L=[],gz=END+11.4;for(const s of[-1,1])for(let j=0;j<8;j++)L.push({w:2.1+rnd(j,s)*.12,h:1,d:1.8,x:s*3.6,y:.5+j,z:gz,r:(rnd(j,s+3)-.5)*.05});for(let i=0;i<9;i++){if(i===6)continue;const a=(i+.5)/9*Math.PI;L.push({w:1.42,h:1.65,d:1.7,x:-Math.cos(a)*3.6,y:8+Math.sin(a)*3.6,z:gz,b:Math.PI/2-a})}L.push({w:1.4,h:1.6,d:1.7,x:2.6,y:.6,z:gz-3.1,a:.5,b:.8,r:.4});
 for(let i=0;i<11;i++){const a=i/11*TAU+.28;if(Math.cos(a)>.62||Math.cos(a)<-.86)continue;const h=1.4+rnd(i,31)*2.2;L.push({w:1.2,h,d:.85,x:Math.sin(a)*7.7,y:h/2-.1,z:END+4+Math.cos(a)*7.7,r:a,a:(rnd(i,32)-.5)*.16,b:(rnd(i,33)-.5)*.16})}
 const G2=new T.Mesh(blocks(L),wl);G2.castShadow=G2.receiveShadow=true;g.add(G2);for(let i=0;i<7;i++)put('cliff'+i%2,{x:(i-3)*9,y:2+rnd(i,41)*4,z:END+22+Math.abs(i-3)*-2.2,r:Math.PI+(rnd(i,42)-.5)*.5,s:9.5,h:1.5,k:.62});
 for(const k in A)many(g,k,A[k],st)}
/* the village far below: small warm windows in the mist. off(k): how many of them are dark */
function town(){const n=190,P=[],R=[];for(let i=0;i<n;i++){const a=rnd(i,1)*TAU,r=Math.sqrt(rnd(i,2))*46;P.push(-34+Math.sin(a)*r*1.6,-15.6+rnd(i,3)*2.6,-168+Math.cos(a)*r*.8);R.push(cl((P[i*3+2]+205)/80+rnd(i,5)*.16-.08))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('o',new T.Float32BufferAttribute(R,1));const u={k:{value:0},t:{value:0},h:{value:700}};const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,uniforms:u,vertexShader:'attribute float o;uniform float k,t,h;varying float a;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;a=(1.-smoothstep(o-.05,o,k*1.2))*(.8+.2*sin(t*3.+o*90.));gl_PointSize=2.7*h/max(1.,-q.z);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.,k=max(0.,1.-d);gl_FragColor=vec4((vec3(1.,.50,.17)*k*k*.8+vec3(2.2,1.5,.8)*smoothstep(.22,.05,d))*a,1.);}'}));m.frustumCulled=false;m.userData.u=u;return m}

/* ---------- Забравата, as tall as the cliffs ---------- */
const GEO={};
async function cloth(){if(GEO.robe)return;const b=await fetch('assets/story/shade.bin'+(H.ver||'')).then(r=>{if(!r.ok)throw new Error('shade '+r.status);return r.arrayBuffer()}),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));for(const k in h){const [at,v,i]=h[k],o=4+n+at,g=new T.BufferGeometry(),a=new Int8Array(b,o+v*12,v*4),N=new Float32Array(v*3),s=new Float32Array(v);for(let j=0;j<v;j++){for(let c=0;c<3;c++)N[j*3+c]=a[j*4+c]/127;s[j]=a[j*4+3]/127}g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,o,v*3),3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('ao',new T.BufferAttribute(s,1));g.setIndex(new T.BufferAttribute(new Uint16Array(b,o+v*16,i),1));GEO[k]=g}}
function shade(){const o=new T.Group(),b=new T.Group(),U={t:{value:0},go:{value:0},dis:{value:0},hot:{value:0},hp:{value:V()}};o.add(b);
 const cl0=(lo,wv)=>{const m=new T.MeshStandardMaterial({color:lin('#2b2f3b'),roughness:.96,side:T.DoubleSide,userData:{lin:1}});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{sT:U.t,sG:U.go,sD:U.dis,sH:U.hot,sP:U.hp});
  s.vertexShader='attribute float ao;uniform float sT,sG;varying float vA;varying vec3 vP,vW2;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvA=ao;vP=position;{float k=clamp((${lo.toFixed(2)}-position.y)*.30,0.,1.5);k*=k*${wv.toFixed(2)};transformed.x+=(sin(sT*.75+position.y*1.1+position.z*1.4)*.16+sin(sT*1.7+position.y*2.6+position.x*2.)*.05)*k;transformed.z+=(sin(sT*.62+position.y*1.3+position.x*1.6)*.15-sG*.62)*k;}`).replace('#include <project_vertex>','#include <project_vertex>\nvW2=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=`varying float vA;varying vec3 vP,vW2;uniform float sD,sT,sH;uniform vec3 sP;${NOISE}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float n=fb(vP.xy*vec2(9.,1.7)+vP.z*5.),w=n2(vec2(vP.x*150.+vP.z*90.,vP.y*150.));float e=vP.y<-.6?fb(vP.xy*2.6+vec2(0.,sT*.25)):1.;if(e<(-1.-vP.y)*.30)discard;if(sD>0.&&fb(vP.xy*2.2+vP.z*1.7+sT*.05)*1.35<sD*1.15)discard;
   diffuseColor.rgb*=(.45+n*1.15)*(.86+.28*w)*(.10+.90*pow(max(vA,0.),.8));}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float f=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=vec3(.10,.15,.26)*f*(.35+vA)*.55;float d=distance(vW2,sP);totalEmissiveRadiance+=diffuseColor.rgb*vec3(5.,2.3,.8)*sH*exp(-d*.10)*(.3+.7*vA);if(sD>0.)totalEmissiveRadiance+=vec3(.5,.6,.85)*smoothstep(.10,0.,fb(vP.xy*2.2+vP.z*1.7+sT*.05)*1.35-sD*1.15);}`)};m.customProgramCacheKey=()=>'fall'+lo+wv;return m};
 const M=cl0(1.7,1),M2=cl0(1.5,.25),M3=cl0(.1,.8),add=(p,k,m)=>{const e=new T.Mesh(GEO[k],m);e.castShadow=true;e.receiveShadow=true;e.frustumCulled=false;p.add(e);return e};
 add(b,'robe',M);const hd=new T.Group();b.add(hd);add(hd,'mantle',M2);const void0=new T.Mesh(new T.SphereGeometry(1,24,18),new T.MeshBasicMaterial({color:'#010102',fog:false}));void0.scale.set(.25,.37,.22);void0.position.set(0,2.52,.18);hd.add(void0);
 const eyes=[];for(const s of[-1,1]){const e=X.glow('#cfe0ff',.17);e.material.fog=false;e.position.set(s*.085,2.55,.42);hd.add(e);eyes.push(e)}
 const hm=new T.MeshStandardMaterial({color:lin('#4b5060'),roughness:.8,userData:{lin:1}}),arm={};for(const s of[1,-1]){const a=new T.Group();a.position.set(s*.66,2.02,0);b.add(a);const sl=add(a,'sleeve',M3);sl.scale.x=s;const h=add(a,'hand',hm);h.position.set(0,-.02,.86);h.scale.set(s*1.25,1.25,1.25);arm[s]=a}
 return {o,b,hd,arm,eyes,U,reach:0,both:0,eye:1,tick(dt,t){U.t.value=t;b.position.y=Math.sin(t*.55)*.05;b.rotation.x=U.go.value*.16+this.reach*.12;hd.rotation.y=Math.sin(t*.4)*.05;hd.rotation.x=Math.sin(t*.5)*.02;const r=this.reach,q=this.both;arm[1].rotation.set(mix(1.22,-.06,r)+Math.sin(t*.7)*.04,mix(.25,-.42,r),0);arm[-1].rotation.set(mix(1.22,-.02,Math.max(q,0))+Math.sin(t*.6+1)*.04,mix(-.25,.42,q),0);
  const bl=Math.sin(t*.83)>.992?.1:1;eyes.forEach(e=>{e.material.opacity=this.eye*.95*bl*(1-U.dis.value)})}}}

/* ---------- sparks, ash and speed ---------- */
function dust(n,box,c,size){const P=new Float32Array(n*3),g=new T.BufferGeometry();for(let i=0;i<n;i++){P[i*3]=(rnd(i,1)-.5)*box;P[i*3+1]=(rnd(i,2)-.5)*box*.7;P[i*3+2]=(rnd(i,3)-.5)*box}g.setAttribute('position',new T.BufferAttribute(P,3));const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,uniforms:{e:{value:V()},v:{value:V()},c:{value:lin(c)},h:{value:700},o:{value:1}},vertexShader:`uniform vec3 e,v;uniform float h;varying float a;void main(){float B=${box.toFixed(1)};vec3 p=position+v;p=mod(p-e+B*.5,B)-B*.5;a=smoothstep(B*.5,B*.25,length(p))*smoothstep(.6,2.,length(p));vec4 q=viewMatrix*vec4(p+e,1.);gl_Position=projectionMatrix*q;gl_PointSize=${size.toFixed(3)}*h/max(.5,-q.z);}`,fragmentShader:'uniform vec3 c;uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.,k=max(0.,1.-d);gl_FragColor=vec4(c*k*k*a*o,1.);}'}));m.frustumCulled=false;return m}
/* a ring of light that runs out from the lantern */
function ringO(){const m=new T.Mesh(new T.SphereGeometry(1,40,24),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,uniforms:{o:{value:0}},vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,v;uniform float o;void main(){float f=pow(1.-abs(dot(n,v)),3.);gl_FragColor=vec4(vec3(1.7,.82,.30)*f*o,1.);}'}));m.visible=false;return m}

/* ---------- the moments ---------- */
const nar=e=>e.G.cam.aspect<.8,P3=(v,x,y,z)=>v.set(x,y,z);
/* camera beside the two friends on the tower; they look over the valley, to -z */
const eye=(e,x,y,z)=>{const f=nar(e)?1.3:1;P3(e.P,x*f,y,z*f)},look=(e,x,y,z)=>P3(e.K,x,y,z);
const BEATS=[
 {id:'fall',len:6.4,cam(e,u){const y=e.my.o.position;P3(e.P,y.x+1.7-u*.10,y.y+.35-seg(u,3.6,6.4)*.5,y.z+2.4+seg(u,3.4,6.4)*1.5);P3(e.K,y.x-.25,y.y+.42+seg(u,3.6,5.6)*1.5,y.z);e.fov=mix(36,52,seg(u,3.2,6))}},
 {id:'hour',len:2.8,on:e=>card(e,'Един час по-рано'),cam:null},
 {id:'high',len:6.2,on:e=>{e.d.querySelector('.stP').classList.add('on')},cam(e,u){const k=seg(u,-1,6.6);P3(e.P,mix(17,5.2,k),mix(9.5,3.1,k),mix(20,8.6,k));P3(e.K,mix(-7,-5,k),mix(1,3.8,k),mix(-26,-30,k));e.fov=mix(56,48,k)}},
 {id:'gift',free:1,who:'d',t:'Виж, [име]! Написах го сама. Едната буква малко избяга.',len:5,cam(e,u){eye(e,-1.5+u*.05,1.5,-5.15);look(e,.25,.98,-2.75);e.fov=42}},
 {id:'fire',free:1,hold:'🔥 Задръж: запали фенера',cam(e,u){eye(e,1.75,1.35,-4.7);look(e,.02,.95,-2.9);e.fov=38}},
 {id:'fly',free:1,who:'d',t:'Лети! Лети при другите!',len:4.6,on:()=>snd('name'),cam(e,u){const k=seg(u,0,4.4);eye(e,1.1,1.5,1.6);look(e,mix(0,-3,k),mix(1.3,6.6,k),-9);e.fov=50}},
 {id:'count',free:1,who:'d',t:'Сто фенера! И Луната: сто и един!',len:4.6,cam(e,u){eye(e,-1.6+u*.05,1.35,-4.95);look(e,.42,1.12,-2.5);e.fov=40}},
 {id:'joke',free:1,pick:['Луната не е фенер!','Сто и един!'],cam(e,u){eye(e,2.7,1.75,-.4);look(e,-.5,1.5,-4.4);e.fov=48}},
 {id:'lamp',free:1,who:'d',t:'Фенер е! Само че никой не може да го духне.',len:4.2,cam(e,u){eye(e,.2,1.32,-5-u*.02);look(e,.6,1.12,-2.5);e.fov=34}},
 {id:'vow',free:1,who:'d',t:'Драконска дума, [име]: никога няма да те забравя.',len:5.4,cam(e,u){eye(e,.3+u*.02,1.3,-4.7);look(e,.62,1.14,-2.5);e.fov=30}},
 {id:'out',len:6.4,on:e=>{snd('lull');e.wind=0;e.lan.L.forEach((l,i)=>{l.off=e.t+.7+cl((l.z+190)/170)*3.7+rnd(i,9)*.35})},cam(e,u){const k=seg(u,0,6);eye(e,.6,1.95,mix(1.4,.6,k));look(e,-6,mix(3.6,1.2,k),-30);e.fov=mix(52,46,k)}},
 {id:'huh',who:'d',t:'Кой... духа фенерите?',len:3,cam(e,u){eye(e,-.6,1.3,-4.6);look(e,.55,1.15,-2.5);e.fov=33}},
 {id:'rise',len:7.6,on:e=>{snd('rumble');e.shk=1},cam(e,u){const k=seg(u,.4,6.6);eye(e,1.3,1.75,mix(2.6,3.1,k));look(e,mix(-4,-7,k),mix(-1.5,10.5,k),-26);e.fov=mix(50,62,k)}},
 {id:'hush',who:'z',t:'Шшт. Няма страшно. Остави го за утре.',len:5,cam(e,u){const z=e.zp;P3(e.P,z.x+5,z.y+12.5+u*.12,z.z+19-u*.4);P3(e.K,z.x+.4,z.y+17.2,z.z);e.fov=42}},
 {id:'hop',who:'d',t:'Качвай се! Дръж се здраво!',len:2.8,on:e=>snd('chirp'),cam(e,u){eye(e,2.6,1.2,1.7);look(e,.2,1.3,-1.6);e.fov=50}},
 {id:'leap',len:3.4,on:e=>{snd('swoop');e.shk=.8},cam(e,u){P3(e.P,3.2,2.2-u*.5,9.5+u*2.4);P3(e.K,e.dp.x,e.dp.y+1.2,e.dp.z);e.fov=58}},
 {id:'steer',len:23,steer:1,on:e=>e.wheel(true),cam:null},
 {id:'hit',len:3.6,on:e=>{e.wheel(false);snd('boom');e.shk=1.6},cam(e,u){P3(e.P,5.6,1.1,END+2.4);P3(e.K,e.dp.x,e.dp.y+.7,e.dp.z+1.5);e.fov=54}},
 {id:'wing',who:'d',t:'Крилото ми... Няма накъде.',len:4.2,cam(e,u){const p=e.dp;P3(e.P,p.x-1.9,.85,p.z-2.2+u*.05);P3(e.K,p.x+.15,.85,p.z);e.fov=38}},
 {id:'loom',len:5,on:e=>{snd('rumble');e.shk=1},cam(e,u){const n=nar(e);P3(e.P,1.2,.75,END+(n?9.5:7.4));P3(e.K,-.3,mix(2,8.6,seg(u,.2,3.4)),END-14);e.fov=mix(50,62,seg(u,0,4))}},
 {id:'stand',hold:'🔥 Задръж: вдигни светлината!',rate:.21,slow:12,cam(e,u){const k=cl(e.hk||0),n=nar(e);P3(e.P,2.5-k*1.4,1.25+k*.4,END+(n?8.6:6.6)+k*2.2);P3(e.K,-.5,mix(3.2,5.6,k),END-10);e.fov=mix(50,60,k)}},
 {id:'push',len:4.6,on:e=>{snd('name');snd('boom');e.shk=1.2;e.rg=0},cam(e,u){P3(e.P,-8.4+u*.2,3.8,END+8.6);P3(e.K,0,mix(3,6,seg(u,0,3)),END-9);e.fov=60}},
 {id:'yes',who:'d',t:'Успяваме! [име], успяваме!',len:3.2,cam(e,u){const p=e.dp;P3(e.P,p.x-1.7,1.1,p.z-2.5);P3(e.K,p.x+.25,1.05,p.z+.3);e.fov=38}},
 {id:'give',who:'z',t:'Каква ярка светлина. Дай ми името си... и повече няма да те боли.',len:6,on:e=>{snd('lull');e.shk=.6},cam(e,u){const z=e.zp;P3(e.P,z.x+4.2-u*.1,z.y+13.4,z.z+15-u*.45);P3(e.K,z.x+.6,z.y+17,z.z+1);e.fov=44}},
 {id:'no',pick:['Няма да ти го дам!','Защо го правиш?'],cam(e,u){P3(e.P,1.7,1.5,END-1.6);P3(e.K,-.15,1.45,END+3.4);e.fov=42}},
 {id:'hand',len:3.8,on:e=>{snd('rumble');e.shk=1.4},cam(e,u){P3(e.P,2.9,1.2,END+6.8);P3(e.K,-.2,mix(4.4,2.4,seg(u,0,3.4)),END-3);e.fov=mix(62,52,seg(u,0,3.4))}},
 {id:'jump',who:'d',t:'Не! Вземи моя спомен!',len:3.3,on:e=>{snd('swoop');e.shk=1},cam(e,u){P3(e.P,3.9,1.55,END+1.9);P3(e.K,-.3,1.95,END+.5);e.fov=46}},
 {id:'lose',hold:'🔥 Задръж: не я пускай!',drain:7.4,cam(e,u){const p=e.dp;P3(e.P,p.x+1.95-u*.05,p.y+.75,p.z+2.5-u*.06);P3(e.K,p.x-.1,p.y+.85,p.z);e.fov=mix(44,36,seg(u,0,7))}},
 {id:'last',who:'d',t:'Няма да те забравя, [име]...',lose:[2.4,5],len:6.4,cam(e,u){const p=e.dp;P3(e.P,p.x+1.3,p.y+1,p.z+2.6);P3(e.K,p.x,p.y+.95,p.z);e.fov=32-u*.5}},
 {id:'hurt',who:'z',t:'Взех го. Защо... и мен ме заболя?',len:5.6,cam(e,u){const z=e.zp;P3(e.P,z.x-3.6,z.y+15.4,z.z+11.5);P3(e.K,z.x,z.y+17.3,z.z);e.fov=38}},
 {id:'gone',len:4.8,on:e=>snd('wash'),cam(e,u){P3(e.P,3.6,1.7,END+9.2);P3(e.K,-.8,mix(7,1.6,seg(u,1,4.4)),END-8);e.fov=52}},
 {id:'who',who:'d',t:'Здравей. Познаваме ли се?',len:5.6,cam(e,u){const p=e.dp;P3(e.P,p.x+.95,p.y+1.1,p.z+3.1-u*.05);P3(e.K,p.x-.05,p.y+.95,p.z);e.fov=33}},
 {id:'me',pick:['Искрице, аз съм!','Ти ми обеща...'],cam(e,u){P3(e.P,1.9,1.55,END-1.2);P3(e.K,-.1,1.4,END+3);e.fov=40-u*.12}},
 {id:'sorry',who:'d',t:'Извинявай. Сигурно ме бъркаш с друг дракон.',len:5,cam(e,u){const p=e.dp;P3(e.P,p.x+1.1,p.y+1,p.z+2.9-u*.04);P3(e.K,p.x-.05,p.y+.9,p.z);e.fov=30}},
 {id:'one',len:5.4,on:e=>snd('chime'),cam(e,u){const p=e.lp;P3(e.P,p.x+1.1-u*.04,.8,p.z+1.9-u*.09);P3(e.K,p.x-.1,.42,p.z);e.fov=36}},
 {id:'old',who:'o',t:'Една буква още свети. Значи не всичко е загубено.',len:5.2,cam(e,u){const p=e.op;P3(e.P,p.x-1.5,1.55,p.z-3+u*.05);P3(e.K,p.x+.1,1.5,p.z);e.fov=36}},
 {id:'bloom',who:'o',t:'А това цвете... Не. Не може да бъде.',len:6,cam(e,u){const p=e.op,f=e.fl.position,k=seg(u,2.1,3.2);P3(e.P,mix(f.x-1,p.x-1.05,k),mix(.62,1.62,k),mix(f.z-1.5,p.z-1.9,k));P3(e.K,mix(f.x,p.x+.05,k),mix(.16,1.6,k),mix(f.z,p.z,k));e.fov=36}},
 {id:'ask',pick:['Какво не може да бъде?','Как да ѝ върна спомена?'],cam(e,u){const p=e.op;P3(e.P,p.x+1.6,1.7,p.z+3.4);P3(e.K,p.x-.2,1.35,p.z-.4);e.fov=44}},
 {id:'come',who:'o',t:'Всеки научен урок връща по нещо забравено. Ела. Започваме тази нощ.',len:6,cam(e,u){const p=e.op;P3(e.P,p.x-1.2,1.6,p.z-2.3-u*.04);P3(e.K,p.x+.05,1.55,p.z);e.fov=36}},
 {id:'name',len:6.4,on:e=>{snd('name');e.d.querySelector('.stN').classList.add('on')},cam:null}];
const IX={},I=k=>IX[k]??(IX[k]=BEATS.findIndex(b=>b.id===k));
function card(e,t){const c=document.createElement('div');c.className='stH1';c.textContent=t;e.d.append(c);setTimeout(()=>c.remove(),2900)}
function css(){if(document.getElementById('flCss'))return;const s=document.createElement('style');s.id='flCss';s.textContent=`#nkG .stH1{position:absolute;inset:0;display:grid;place-items:center;font:700 clamp(24px,4vw,42px)/1.2 Philosopher,Georgia,serif;color:#e8dcc4;letter-spacing:.06em;pointer-events:none;animation:flH 2.8s both}@keyframes flH{0%,100%{opacity:0}25%,75%{opacity:1}}
#nkG .flW{position:absolute;inset:auto 0 calc(9% + 18px);display:flex;justify-content:space-between;padding:0 max(18px,4vw);pointer-events:none}#nkG .flW button{pointer-events:auto;width:clamp(84px,15vw,128px);height:clamp(84px,15vw,128px);border-radius:50%;border:2px solid #ffd98a;background:#1a1420b8;color:#ffe9c0;font:700 40px/1 system-ui;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}#nkG .flW button.on{background:#c8641ecc}
#nkG .flT{position:absolute;left:50%;top:calc(9% + 20px);transform:translateX(-50%);width:min(560px,calc(100% - 250px));text-align:center;font:700 clamp(18px,2.5vw,26px)/1.25 Philosopher,Georgia,serif;text-shadow:0 2px 12px #000,0 0 3px #000;pointer-events:none;text-wrap:balance}`;document.head.append(s)}
/* two big buttons, the arrow keys, A and D, or a finger that slides: they lean Искрица to the left and to the right */
function wheel(e){return on=>{if(!on){e.wh?.remove();e.wh=null;e.unkey?.();return}const w=document.createElement('div');w.innerHTML='<div class="flT" role="status"></div><div class="flW"><button type="button" aria-label="Наляво">◀</button><button type="button" aria-label="Надясно">▶</button></div>';e.d.append(w);e.wh=w;e.tip='Наклони се! Пази се от скалите!';e.press={};const bs=w.querySelectorAll('button');bs.forEach((b,i)=>{const s=i?1:-1,set=v=>q=>{q.stopPropagation();e.press[s]=v;b.classList.toggle('on',!!v)};b.addEventListener('pointerdown',q=>{try{b.setPointerCapture(q.pointerId)}catch(_){}set(1)(q)});for(const k of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,set(0));b.addEventListener('click',q=>q.stopPropagation())});
 const kd=v=>q=>{const s=['ArrowLeft','a','A','а','А'].includes(q.key)?-1:['ArrowRight','d','D','д','Д'].includes(q.key)?1:0;if(s){e.press['k'+s]=v;q.preventDefault()}},d=kd(1),u=kd(0);addEventListener('keydown',d);addEventListener('keyup',u);e.unkey=()=>{removeEventListener('keydown',d);removeEventListener('keyup',u);e.unkey=null}}}

/* ---------- getting ready ---------- */
async function setup(e){css();S=e;const {G}=e,me=G.me.o;K=window.nkRock;await Promise.all([K.load(G.q||0).then(ok=>{if(!ok)throw new Error('no stone')}),cloth()]);if(H.cur()!==e)return;
 const sc=new T.Scene(),g=new T.Group();sc.add(g);e.o=g;e.sc=sc;sc.fog=new T.Fog(new T.Color(.036,.060,.105),24,230);
 e.back={p:me.position.clone(),ry:me.rotation.y,yaw:G.yaw,fov:G.cam.fov,vis:me.visible,sc:me.scale.x,par:me.parent};
 e.sky=sky();g.add(e.sky);e.mist=mist(-17);g.add(e.mist);build(g,G.q||0);e.town=town();g.add(e.town);
 e.hemi=new T.HemisphereLight(new T.Color(.20,.29,.48),new T.Color(.030,.034,.050),1.5);sc.add(e.hemi);const sun=e.sun=new T.DirectionalLight(new T.Color(.62,.76,1.),2.1);sun.castShadow=true;const z=(G.q||0)>1?1024:2048;sun.shadow.mapSize.set(z,z);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:150});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sc.add(sun,sun.target);
 e.lan=H.lanterns(V(0,-6,-62),V(0,0,-1),()=>-5);e.lan.L.forEach((l,i)=>{if(i<16&&Math.hypot(l.x,l.z+3)<12)l.z-=26;if(l.z>-9)l.z=-14-rnd(i,3)*60;l.y=3+rnd(i,5)*24});g.add(e.lan.o);
 e.my=H.mine(H.you());g.add(e.my.o);e.ml=new T.PointLight('#ffb45a',0,16,1.5);g.add(e.ml);e.warm=new T.PointLight('#ff9a4a',0,30,1.4);g.add(e.warm);e.ringO=ringO();g.add(e.ringO);
 e.z=shade();e.z.o.visible=false;g.add(e.z.o);e.zp=V(-10,-40,-60);e.dust=dust(260,34,'#8fa6cf',.05);g.add(e.dust);e.spark=dust(150,16,'#ff9a45',.045);g.add(e.spark);e.wind3=V();e.wind4=V();
 await H.drake(e);if(H.cur()!==e)return;e.dr.o.scale.setScalar(.56);e.dry=Math.PI;e.op=V(2.6,0,END+8.6);const bo=await X.rig(H.old);if(H.cur()!==e)return;e.bo=bo;bo.o.visible=false;g.add(bo.o);X.play(bo,'idle');
 e.fl=H.flower();e.fl.visible=false;g.add(e.fl);e.fl.position.set(-1.7,.02,END+1.2);e.lp=V(.95,.03,END+1.5);e.wheel=wheel(e);e.sx=0;e.sv=0;e.shk=0;e.near=0;e.hits=0;
 sc.add(me);const L=G.L;/* the game draws this stage instead of the world */e.room=G.room={sc,cam:G.cam,ex:1.25,sat:1,tick(){}};X.ride();e.lan.tick(0,0,1);poses(e,0)}
/* what has to be put back; it runs at every way out */
function close(e){e.wheel?.(false);const G=e.G;if(e.room&&G.room===e.room)G.room=null;const me=G.me?.o;if(e.back&&me){(e.back.par||G.scene).add(me);me.rotation.set(0,e.back.ry,0)}if(e.sc)e.sc.traverse(o=>{if(o.isLight)o.shadow?.map?.dispose?.()});S=null}

/* ---------- who does what ---------- */
const hero=(e,x,y,z,ry,an)=>{const g=e.G.me,o=g.o;o.visible=true;o.position.set(x,y,z);o.rotation.set(0,ry,0);if(an&&e.an!==an){e.an=an;X.play(g,an,{fade:e.an?.2:0})}};
function poses(e,dt){const b=BEATS[Math.max(0,e.i)],id=b.id,i=Math.max(0,e.i),u=e.u,t=e.t,d=e.dp,m=e.dm,z=e.z,on=(...k)=>k.includes(id),my=e.my,mo=my.o;let fly=false,mv=false,dk=0,roll=0;e.d.style.setProperty('--x',0);
 const fall=id==='fall',old=i>=I('high')&&i<=I('hop'),air=on('leap','steer'),end=i>=I('hit')&&i<I('name');
 /* the player and Искрица */
 if(fall||id==='hour'||id==='name'){e.G.me.o.visible=false;e.dr.o.visible=false}else e.dr.o.visible=true;
 if(old){const st=i>=I('out')&&(i>I('out')||u>3.6);hero(e,-.42,.02,st?-2.45:-2.7,Math.PI+(on('gift','fire','count','joke','lamp','vow','huh')?-.55:0),st?'idle':'sit');d.set(.62,.02,-2.55);const h=on('gift','fire','vow','joke','lamp')?.62:0;e.dry=H.turn(e.dry,Math.PI+h,Math.min(1,dt*5));if(id==='count')d.y+=Math.abs(Math.sin(u*6))*.16*(u<2.6?1:0);if(id==='hop'){hero(e,mix(-.42,.62,seg(u,.9,1.8)),mix(.02,.55,seg(u,1.2,1.8)),mix(-2.45,-2.5,seg(u,.9,1.8)),mix(Math.PI,0,seg(u,.2,.9)),u<1.7?'run':'sit');e.dry=H.turn(Math.PI,0,seg(u,.1,.8));mv=u<.8}}
 if(air){if(id==='leap'){const k=u/3.4;d.set(0,.1+Math.sin(cl(k*1.4)*Math.PI)*2.6*(1-k)-seg(k,.35,.75)*2.2*(1-k)+k*way(14).y,-2.5+k*k*16.5);e.zz=14;e.sx=0;e.sv=0;roll=0}
  else{const p=e.press,q=cl((p[1]||0)+(p.k1||0),0,1)-cl((p[-1]||0)+(p['k-1']||0),0,1);let a=q*30;
   /* a player who does not steer is carried past the rocks by Искрица, late and close */
   const sp=mix(9,11.6,seg(u,0,4)),nx=ROCKS.find(r=>r[0]>e.zz-1);if(nx){const dz=nx[0]-e.zz;if(!q&&dz<9&&nx[1]*e.sx>-2.6)a=-nx[1]*34;if(dz<1.3&&dz>-1&&nx[1]*e.sx>-.7&&e.bump!==nx[0]){e.bump=nx[0];e.hits++;e.sv=-nx[1]*15;e.shk=1.3;e.near=1;snd('boom');e.tip='Ох! Дръж се!'}if(dz<17&&dz>3&&e.bump!==nx[0])e.tip=nx[1]>0?'◀ Наляво!':'Надясно! ▶'}else e.tip='Там! Старата порта!';
   e.sv+=(a-e.sv*4.4)*dt;e.sx=cl(e.sx+e.sv*dt,-5.2,5.2);if(Math.abs(e.sx)>=5.2)e.sv=0;e.zz=Math.min(END-8,e.zz+sp*dt);way(e.zz,d);d.x-=e.sx;d.y+=Math.sin(t*2.4)*.16;roll=cl(e.sv*.085,-.75,.75);const n=e.wh?.querySelector('.flT');if(n&&n.textContent!==e.tip)n.textContent=e.tip;if(e.zz>=END-8.5&&u>3)e.u=Math.max(e.u,b.len)}
  const f=way(e.zz+4).sub(way(e.zz));e.dry=id==='leap'?0:Math.atan2(f.x-e.sv*.12,f.z);fly=true;hero(e,d.x,d.y+.5,d.z-.05,e.dry,'sit');e.G.me.o.rotation.set(0,e.dry,roll,'YXZ')}
 if(end){const F=END;let hx=-.35,hz=F+3.2,hy=0,ry=Math.PI,an='idle';d.set(1.05,0,F+3.4);
  if(id==='hit'){const k=cl(u/1.1);d.set(mix(0,1.05,k),Math.max(0,2.6*(1-k*k))+Math.abs(Math.sin(cl((u-1.1)/.7)*Math.PI))*.3,mix(F-7,F+3.4,seg(u,0,1.7)));hx=mix(0,-.35,k);hy=u<1.1?d.y+.45:0;hz=u<1.1?d.z:mix(F+2,F+3.2,seg(u,1.1,2));an=u<1.1?'sit':u<2?'run':'idle';ry=u<2.1?0:H.turn(0,Math.PI,seg(u,2.1,3));e.dry=H.turn(0,Math.PI,seg(u,2,3.2));fly=u<1.1}
  else if(i<=I('hand'))e.dry=H.turn(e.dry,on('wing','yes')?Math.PI+.35:Math.PI,Math.min(1,dt*4));
  if(id==='jump'){const k=seg(u,.05,.95);d.lerp(V(-.35,1.05,F+.9),k);d.y+=Math.sin(k*Math.PI)*.8;e.dry=Math.PI;fly=true}
  if(on('lose','last')){d.set(-.35,1.05-(id==='last'?seg(u,2.4,5)*.25:0)+Math.sin(t*1.5)*.06,F+.9);e.dry=H.turn(e.dry,id==='last'?.15:Math.PI-.5+seg(u,.4,1.6)*-2.2,Math.min(1,dt*4));fly=true;hz=F+2.9}
  if(i>=I('hurt')){d.set(-.35,id==='hurt'?Math.max(0,.8-u*1.2):0,F+.9);const k=seg(u,.4,2.6);if(id==='gone')hz=mix(F+3.2,F+2.9,k);else hz=F+2.9;e.dry=H.turn(e.dry,.08,Math.min(1,dt*3))}
  if(i>=I('old')){ry=Math.atan2(e.op.x-hx,e.op.z-hz);e.dry=H.turn(e.dry,Math.atan2(e.op.x-d.x,e.op.z-d.z)*.7,Math.min(1,dt*3))}
  hero(e,hx,hy,hz,ry,an)}
 /* Боян comes last, out of the dark of the gate */
 e.bo.o.visible=i>=I('old')&&i<I('name');if(e.bo.o.visible){const k=id==='old'?seg(u,0,1.2):1;e.bo.o.position.set(e.op.x,0,e.op.z+(1-k)*1.2);e.bo.o.rotation.y=H.turn(Math.PI,Math.atan2(-.35-e.op.x,END+2.2-e.op.z),.9);const w=k<1?'walk':'idle';if(e.ba!==w){e.ba=w;X.play(e.bo,w,{fade:.3})}e.bo.mx.update(dt)}
 /* the lantern with your name: it falls, stands on the tower, flies, and comes back into your hands for the last stand */
 const n=my.n;mo.visible=true;mo.scale.setScalar(.82);mo.rotation.set(0,Math.PI,0);
 if(fall){mo.position.set(4+Math.sin(u*.9)*.4,7-u*2.6,64+u*.4);mo.rotation.set(Math.sin(u*1.1)*.22,.35+Math.sin(u*.7)*.25,Math.sin(u*.9)*.28);my.show(mix(n,1,seg(u,1.2,4.6)));my.lit=mix(1,.42,seg(u,1.2,4.6))*(u>5.2?.6+.4*Math.sin(u*40):1);const l=Math.ceil(mix(n,1,seg(u,1.2,4.6)));if(l!==e.lv){if(e.lv!=null)snd('puff');e.lv=l}}
 else if(old){const a=V(.08,.02,-3.35),q=V(-3.6,6.4,-15);if(i<=I('fire')){mo.position.copy(a);my.show(id==='gift'?u*n/1.7:i<I('gift')?0:n);const k=id==='fire'?cl(e.hk||0):0;my.lit=k*.9*(.85+.15*Math.sin(t*23));mo.position.y+=k*.05}else{const k=id==='fly'?seg(u,.2,4.6):1;my.show(n);my.lit=1;mo.position.copy(a).lerp(q,k);mo.position.y+=Math.sin(k*Math.PI)*1.4+Math.sin(t*.7)*.1*k;if(on('rise','hush','hop'))mo.position.lerp(V(-2.2,3.4,-6),id==='rise'?seg(u,0,7):1);mo.rotation.y=Math.PI+Math.sin(t*.5)*.25}}
 else if(air){/* it flies along with them */mo.position.copy(d).add(V(-1.1,1.1+Math.sin(t*2)*.12,1.1));my.show(n);my.lit=1;mo.rotation.set(-.3,Math.PI,roll*.6);if(id==='leap')mo.position.lerp(V(-2.2,3.4,-6),1-seg(u,.2,1.6))}
 else if(end){const me=e.G.me.o.position,s=on('stand'),hk=s?cl(e.hk||0):on('push','yes')?1:0,up=i>=I('loom')&&i<=I('hand')?1:0;
  if(i<I('jump')){mo.position.set(me.x-.25,me.y+mix(1.15,1.95,up?.35+.65*hk:0),me.z-.55);my.show(n);my.lit=(.75+.75*hk)*(id==='hand'?1-seg(u,.8,3.4)*.45:1)}
  else if(i<=I('last')){mo.position.set(-.95,1.9+Math.sin(t*1.5)*.05,END+1.5);const k=id==='lose'?mix(n,1+(n-1)*.35,seg(u,2.2,7.2)):id==='last'?mix(1+(n-1)*.35,1,seg(u,2.4,5)):n;my.show(k);my.lit=mix(.3,.85,k/n);const l=Math.ceil(k);if(l!==e.lv){if(e.lv!=null&&l<e.lv)snd('puff');e.lv=l}}
  else{const k=id==='hurt'?seg(u,.2,1.4):1;mo.position.set(-.95,1.9,END+1.5).lerp(e.lp,k);mo.rotation.set(.1*k,Math.PI*(1-k)+.5*k,-.2*k);my.show(1);my.lit=.34+.08*Math.sin(t*2.2)}}
 else mo.visible=false;
 my.tick(t);e.ml.position.copy(mo.position).y+=.45;const big=on('stand')?1+2.6*cl(e.hk||0):on('push','yes')?mix(3.8,2.6,seg(u,1,4)):id==='give'?1.6:1;e.ml.intensity=mo.visible?my.lit*2.1*big:0;e.ml.distance=16+big*7;
 e.warm.position.copy(mo.position);e.warm.position.y+=2;e.warm.intensity=on('stand','push','yes')?(big-1)*1.1:0;
 /* the light that pushes it away */
 e.ringO.visible=id==='push'&&u<2.6;if(e.ringO.visible){e.ringO.position.copy(mo.position);e.ringO.scale.setScalar(1+u*u*7+u*5);e.ringO.material.uniforms.o.value=1.2*(1-seg(u,.6,2.6))}
 /* Забравата */
 const Z=e.zp;let vis=true,go=0,reach=0,both=0,dis=0,ry=0,s=7;const FZ=END-13.5;
 if(fall){Z.set(1,-26+seg(u,3,6.4)*9,40);z.eye=seg(u,3.7,4.9)}
 else if(id==='rise'){Z.set(-9,mix(-46,-10,seg(u,.2,6.6)),-27);z.eye=seg(u,3.4,4.6);both=seg(u,3,6.4)*.25}
 else if(id==='hush'){Z.set(-9,-10,-27);reach=seg(u,.4,2.4)*.7;z.eye=1}
 else if(id==='hop'){Z.set(mix(-9,-6,seg(u,0,2.8)),-10,mix(-27,-20,seg(u,0,2.8)));reach=1;both=.7}
 else if(air){e.near=Math.max(0,e.near-dt*.35);const back=id==='leap'?mix(17,21,u/3.4):21-e.near*7-Math.sin(t*.5)*2;way(d.z-back,Z);Z.y+=-14.5;Z.z=d.z-back;if(id==='leap')Z.lerp(V(-6,-10,-20),1-seg(u,0,2.4));go=1;reach=.75+.25*Math.sin(t*1.1);both=.75-.25*Math.sin(t*1.1);ry=e.dry*.5;z.eye=1}
 else if(end&&i<=I('gone')){const k=on('stand')?cl(e.hk||0):on('push','yes')?1:0,far=id==='push'?seg(u,.1,1.6)*9:id==='yes'?9:id==='give'?mix(9,0,seg(u,0,4)):0;Z.set(-1.5,mix(-12,-9.5,id==='loom'?seg(u,0,3.6):1)-(id==='hit'||id==='wing'?22:0)-far*.35,FZ-far-(id==='loom'?(1-seg(u,0,3.6))*18:0));vis=!on('hit','wing');z.eye=1;
  reach=on('loom')?seg(u,2,4.6)*.35:on('stand')?.45*(1-k*.9):id==='give'?seg(u,2.4,5)*.5:id==='no'?.5:id==='hand'?mix(.5,1,seg(u,0,3)):on('jump','lose','last')?1:id==='hurt'?1-seg(u,1.2,3.4):0;both=on('stand')?k*.9:id==='push'?1-seg(u,1.6,4)*.6:id==='hurt'?seg(u,2.6,4.4)*.35:0;
  if(on('hand','jump','lose','last')){const q=id==='hand'?seg(u,0,3.4):1;Z.z+=q*4.6;Z.y-=q*4.4}if(id==='hurt'){Z.z+=4.6*(1-seg(u,1,3));Z.y-=4.4*(1-seg(u,1,3))}dis=id==='gone'?seg(u,.6,3.8):0;ry=.09}
 else vis=false;
 z.o.visible=vis;if(vis){z.reach+=(reach-z.reach)*(dt?Math.min(1,dt*5):1);z.both+=(both-z.both)*(dt?Math.min(1,dt*5):1);z.U.go.value+=(go-z.U.go.value)*(dt?Math.min(1,dt*2):1);z.U.dis.value=dis;z.o.scale.setScalar(s);z.o.position.copy(Z);z.o.rotation.y=ry;z.U.hot.value=e.ml.intensity*.13*(end?1:.4);z.U.hp.value.copy(e.ml.position);z.tick(dt,t)}
 /* what she takes from Искрица runs up into the sleeve */
 if(!e.str){e.str=H.stream();e.o.add(e.str.o);e.src=[V()]}e.str.on=on('lose')||(id==='last'&&u<4.4)?1:0;e.src[0].copy(d).y-=1.6;e.str.tick(dt,V(Z.x+4,Z.y+13.6,Z.z+6.6),e.src);
 e.fl.visible=i>=I('hurt')&&i<I('name');if(id==='hurt')e.fl.position.y=mix(6,.02,seg(u,2.4,5.4));else e.fl.position.y=.02;
 /* Искрица's body */
 const tk=e.tx?.who==='d'&&e.tx.n<e.tx.t.length,gone=i>I('last')?1:id==='last'?seg(u,2.4,5):0,fear=on('huh','rise','hush','wing','loom')?.5:0,br=on('jump','lose')?1:id==='last'?1-seg(u,1.6,3.4):0;m.droop+=((gone?(id==='who'||id==='sorry'?.35:.75):fear)-m.droop)*Math.min(1,dt*4);m.tilt+=((id==='who'?1:0)-m.tilt)*Math.min(1,dt*2.2);m.look+=((on('count','fly','rise','hush','loom','give')?.3:on('gift','fire')?-.2:0)-m.look)*Math.min(1,dt*3);m.nod=id==='vow'?seg(u,3.2,3.7)*(1-seg(u,4,4.5))*.3:0;
 e.dr.fly=fly;e.dr.mv=mv;e.dr.mx.update(air?dt*1.5:dt);e.dr.o.position.copy(d);e.dr.o.rotation.set(id==='leap'?-.35+seg(u,.4,1.4)*.9-seg(u,1.6,3)*.55:0,e.dry,roll,'YXZ');const N=e.db;m.jaw+=((tk?.1+.24*Math.abs(Math.sin(t*13)):.02)-m.jaw)*Math.min(1,dt*18);N.jw.rotation.x=m.jaw+br*.3;N.hd.rotation.y*=.3;N.nk.rotation.x+=m.droop*.6-m.look+m.nod;N.hd.rotation.x+=m.droop*.3-m.look*.7+m.nod;N.hd.rotation.z=m.tilt*.42;if(!fly)for(const q of[-1,1])N['w'+q].rotation.z-=q*m.droop*.5+(q>0&&i>=I('hit')&&i<I('jump')?.5:0);
 /* the air: village lights, wind, ash */
 const T1=e.town.userData.u;T1.t.value=t;T1.k.value=id==='out'?seg(u,3.4,6.2)*.999:i>I('out')?1:0;T1.h.value=X.root().clientHeight*(e.G.R.getPixelRatio?.()||1);e.sky.userData.u.t.value=t;const gg=i>=I('out')||fall?1:0;e.sky.userData.u.g.value+=((gg?i>=I('gone')?.85:.6:0)-e.sky.userData.u.g.value)*(dt?Math.min(1,dt*.7):1);e.mist.userData.u.t.value=t;
 e.lan.o.visible=old;if(old)e.lan.tick(dt,t,e.wd=(e.wd??1)+((e.wind-(e.wd??1))*Math.min(1,dt*1.4)));e.wind3.x+=dt*(air?.4:.5);e.wind3.y+=dt*.12;e.wind4.y+=dt*1.1;e.wind4.x+=dt*.3;const h=T1.h.value;e.dust.material.uniforms.v.value.copy(e.wind3);e.dust.material.uniforms.h.value=e.spark.material.uniforms.h.value=h;e.spark.material.uniforms.v.value.copy(e.wind4);e.spark.material.uniforms.o.value=(on('stand')?.4+cl(e.hk||0)*1.4:on('push','yes')?1.6:air?.5:on('fire','fly')?.5:0);
 const c=end?V(0,0,END+2):d,L=e.sun;L.target.position.copy(fall?mo.position:c);L.position.copy(L.target.position).add(V(...MOON).normalize().multiplyScalar(70));if(end)L.position.x+=26;e.hemi.intensity=mix(1.5,1.15,i>I('out')?1:0);e.shk=Math.max(0,e.shk-dt*.55)}
/* the chase has its own camera, behind and above them; every blow shakes the picture */
function cam(e,b,u,c){if(b.id==='steer'){const p=e.dp,k=seg(u,0,1.6),f=way(e.zz+9),n=nar(e),r=on(e);if(r){/* now and then a look back at what follows */const q=way(e.zz+7);P3(e.P,q.x-e.sx*.6+2.2,q.y+.4,p.z+7.4);P3(e.K,p.x-.6,p.y+2.4,p.z-3);e.fov=62}else{P3(e.P,mix(p.x+1.2,way(e.zz-5).x-e.sx*.72,k),p.y+(n?3.2:2.15),p.z-(n?8.4:6.2));P3(e.K,mix(p.x,f.x-e.sx*.45,.75),mix(p.y,f.y,.5)+.8,p.z+9);e.fov=66}e.cut=0}
 if(!X.calm()&&e.shk>0){const s=e.shk*.16;e.P.x+=Math.sin(e.t*47)*s;e.P.y+=Math.sin(e.t*53+1)*s;e.K.y+=Math.sin(e.t*41)*s*.8}}
const on=e=>e.zz>97&&e.zz<106||e.zz>204&&e.zz<214;
const scene={own:1,air:1,place:'Нощта на фенерите',get beats(){return BEATS},setup,poses,cam,close,
 black:(e,b)=>{const u=e.u;return b.id==='fall'?Math.max(1-seg(u,.2,1.6),seg(u,5.9,6.3)):b.id==='hour'?1:b.id==='high'?1-seg(u,.1,1.6):b.id==='last'?seg(u,5.2,6.2):b.id==='hurt'?1-seg(u,0,.9):b.id==='gone'?seg(u,4.2,4.7):b.id==='who'?1-seg(u,.1,1.3):b.id==='come'?seg(u,5.4,6):b.id==='name'?1:0},
 light(e,b,P){const i=e.i,g=i>=I('hurt')?.86:i===I('last')?seg(e.u,2,5.4)*.86:0;P.grey=g?Object.assign(P.grey||{},{x:0,z:END,y:-60,r:1500,a:g,kx:e.lp.x,ky:.5,kz:e.lp.z,kr:i>=I('one')?1.5:.9,sky:1,all:.86}):null},
 tune(){const id=BEATS[e0()?.i]?.id,i=I(id);return i<0?'still':i<2?'still':i<I('out')?'lantern':i<I('rise')?'still':i<I('hop')?'dread':i<I('hit')?'chase':i<I('stand')?'dread':i<I('give')?'stand':i<I('jump')?'dread':i<I('hurt')?'grey':i<I('one')?'lost':'lantern'}};
const e0=()=>H?.cur();
window.nkFall={init(t,x,h){T=t;X=x;H=h;B=window.nkBeasts;return scene},_way:way,_i:I,ROCKS};
})();
