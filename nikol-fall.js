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
 const w=V();for(let i=3;i<30;i++)for(const s of[-1,1]){const z=6+i*9.6+rnd(i,s+5)*4;way(z,w);const o=i<5?25-(i-3)*3:z>END-26?25+rnd(i,s+8)*4:15.5+rnd(i,s+8)*5;put('cliff'+((i+(s>0?1:0))%2),{x:w.x+s*o,y:-7+rnd(i,s+3)*6,z,r:s*Math.PI/2+(rnd(i,s+11)-.5)*.9+Math.PI,s:8.4+rnd(i,s+2)*4.4,h:1.2+rnd(i,s+14)*.7,k:(i<9?.34:.6)+rnd(i,s+15)*.35});if(i%2)put('cliff'+(i%4>1?0:1),{x:w.x+s*(o+15),y:4+rnd(i,s+3)*8,z:z+4,r:s*Math.PI/2+Math.PI,s:15,h:1.4,k:.5})}
 for(const [z,s]of ROCKS){way(z,w);put('stack'+(s>0?0:1),{x:w.x-s*3.5,y:-3.5,z,r:z,s:3.6,h:1.35,k:.95});put('rock1',{x:w.x-s*4.4,y:-9,z:z+3,r:z*2,s:5.5})}
 for(let i=0;i<14;i++){const a=rnd(i,21)*TAU,d=26+rnd(i,22)*60;if(Math.cos(a)>.2)continue;put('stack'+i%2,{x:Math.sin(a)*d,y:-17,z:Math.cos(a)*d,r:i,s:3+rnd(i,23)*3.4,h:1+rnd(i,24)*.6})}
 put('cliff0',{x:0,y:-21,z:-1,r:0,s:5.6,h:1.3,d:1.6});put('cliff1',{x:0,y:-24,z:END+6,r:1,s:8.5,h:1.1,d:1.8});
 /* arches of rock over the way */
 for(const z of[72,130,178]){way(z,w);put('cliff'+(z%2),{x:w.x,y:w.y+19,z,b:Math.PI/2,r:.12,s:7.4,h:1.35,k:.7})}
 /* the old gate: nothing behind it but a wall of rock, so there is no way out */
 const L=[],gz=END+11.4;for(const s of[-1,1])for(let j=0;j<8;j++)L.push({w:2.1+rnd(j,s)*.12,h:1,d:1.8,x:s*3.6,y:.5+j,z:gz,r:(rnd(j,s+3)-.5)*.05});for(let i=0;i<9;i++){if(i===6)continue;const a=(i+.5)/9*Math.PI;L.push({w:1.42,h:1.65,d:1.7,x:-Math.cos(a)*3.6,y:8+Math.sin(a)*3.6,z:gz,b:Math.PI/2-a})}L.push({w:1.4,h:1.6,d:1.7,x:5.4,y:.6,z:gz-3.1,a:.5,b:.8,r:.4});
 for(let i=0;i<11;i++){const a=i/11*TAU+.28;if(Math.cos(a)>.62||Math.cos(a)<-.86)continue;const h=1.4+rnd(i,31)*2.2;L.push({w:1.2,h,d:.85,x:Math.sin(a)*7.7,y:h/2-.1,z:END+4+Math.cos(a)*7.7,r:a,a:(rnd(i,32)-.5)*.16,b:(rnd(i,33)-.5)*.16})}
 const G2=new T.Mesh(blocks(L),wl);G2.castShadow=G2.receiveShadow=true;g.add(G2);for(let i=0;i<7;i++)put('cliff'+i%2,{x:(i-3)*9,y:2+rnd(i,41)*4,z:END+27+Math.abs(i-3)*-2.4,r:Math.PI+(rnd(i,42)-.5)*.5,s:9.5,h:1.5,k:.62});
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
   {float f=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.);totalEmissiveRadiance+=vec3(.10,.15,.26)*f*(.35+vA)*.55;float d=distance(vW2,sP);totalEmissiveRadiance+=diffuseColor.rgb*vec3(5.,2.3,.8)*sH*exp(-d*.10)*(.3+.7*vA);if(sD>0.)totalEmissiveRadiance+=vec3(.5,.6,.85)*smoothstep(.10,0.,fb(vP.xy*2.2+vP.z*1.7+sT*.05)*1.35-sD*1.15);}`)};m.customProgramCacheKey=()=>'fall'+lo+wv;return m};
 const M=cl0(1.7,1),M2=cl0(1.5,.25),M3=cl0(.1,.8),add=(p,k,m)=>{const e=new T.Mesh(GEO[k],m);e.castShadow=true;e.receiveShadow=true;e.frustumCulled=false;p.add(e);return e};
 add(b,'robe',M);const hd=new T.Group();b.add(hd);add(hd,'mantle',M2);const void0=new T.Mesh(new T.SphereGeometry(1,24,18),new T.MeshBasicMaterial({color:'#010102',fog:false}));void0.scale.set(.25,.37,.22);void0.position.set(0,2.52,.18);hd.add(void0);
 const eyes=[];for(const s of[-1,1]){const e=X.glow('#bcd2ff',.085);e.material.fog=false;e.scale.set(.075,.026,1);e.material.rotation=s*.30;e.position.set(s*.080,2.55,.42);hd.add(e);eyes.push(e)}
 const hm=new T.MeshStandardMaterial({color:lin('#262932'),roughness:.9,userData:{lin:1}}),arm={};for(const s of[1,-1]){const a=new T.Group();a.position.set(s*.66,2.02,0);b.add(a);const sl=add(a,'sleeve',M3);sl.scale.x=s;const h=add(a,'hand',hm);h.position.set(0,-.02,.86);h.scale.set(s*1.25,1.25,1.25);arm[s]=a}
 return {o,b,hd,arm,eyes,U,reach:0,both:0,eye:1,tick(dt,t){U.t.value=t;b.position.y=Math.sin(t*.55)*.05;b.rotation.x=U.go.value*.16+this.reach*.12;hd.rotation.y=Math.sin(t*.4)*.05;hd.rotation.x=Math.sin(t*.5)*.02;const r=this.reach,q=this.both;arm[1].rotation.set(mix(1.22,-.06,r)+Math.sin(t*.7)*.04,mix(.25,-.42,r),0);arm[-1].rotation.set(mix(1.22,-.02,Math.max(q,0))+Math.sin(t*.6+1)*.04,mix(-.25,.42,q),0);
  const bl=Math.sin(t*.83)>.992?.1:1;void0.visible=U.dis.value<.3;eyes.forEach(e=>{e.material.opacity=this.eye*.95*bl*(1-U.dis.value)})}}}

/* ---------- sparks, ash and speed ---------- */
function dust(n,box,c,size){const P=new Float32Array(n*3),g=new T.BufferGeometry();for(let i=0;i<n;i++){P[i*3]=(rnd(i,1)-.5)*box;P[i*3+1]=(rnd(i,2)-.5)*box*.7;P[i*3+2]=(rnd(i,3)-.5)*box}g.setAttribute('position',new T.BufferAttribute(P,3));const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,uniforms:{e:{value:V()},v:{value:V()},c:{value:lin(c)},h:{value:700},o:{value:1}},vertexShader:`uniform vec3 e,v;uniform float h;varying float a;void main(){float B=${box.toFixed(1)};vec3 p=position+v;p=mod(p-e+B*.5,B)-B*.5;a=smoothstep(B*.5,B*.25,length(p))*smoothstep(.6,2.,length(p));vec4 q=viewMatrix*vec4(p+e,1.);gl_Position=projectionMatrix*q;gl_PointSize=${size.toFixed(3)}*h/max(.5,-q.z);}`,fragmentShader:'uniform vec3 c;uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.,k=max(0.,1.-d);gl_FragColor=vec4(c*k*k*a*o,1.);}'}));m.frustumCulled=false;return m}
/* a ring of light that runs out from the lantern */
function ringO(){const m=new T.Mesh(new T.SphereGeometry(1,40,24),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,uniforms:{o:{value:0}},vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,v;uniform float o;void main(){float f=pow(max(0.,1.-abs(dot(n,v))),3.);gl_FragColor=vec4(vec3(1.7,.82,.30)*f*o,1.);}'}));m.visible=false;return m}

/* ---------- the moments ---------- */
const nar=e=>e.G.cam.aspect<.8,P3=(v,x,y,z)=>v.set(x,y,z);
/* camera beside the two friends on the tower; they look over the valley, to -z */
const eye=(e,x,y,z)=>{const f=nar(e)?1.3:1;P3(e.P,x*f,y,z*f)},look=(e,x,y,z)=>P3(e.K,x,y,z);
const dg=(e,x,y,z)=>{const h=e.hw;return P3(e.P,h.x+x,h.y+y,h.z+z)},dk=(e,x,y,z)=>{const h=e.hw;return P3(e.K,h.x+x,h.y+y,h.z+z)};
const BEATS=[
 {id:'fall',len:8.4,cam(e,u){const y=e.my.o.position,k=seg(u,4.6,8);P3(e.P,y.x+1.9-u*.10,y.y+.55-k*.7,y.z+2.7+k*2.2);P3(e.K,y.x-.25,y.y+.42+k*2.6,y.z);e.fov=mix(34,56,k)}},
 {id:'hour',len:2.8,on:e=>card(e,'Един час по-рано'),cam:null},
 {id:'high',len:7,on:e=>{e.d.querySelector('.stP').classList.add('on')},cam(e,u){const k=seg(u,-1,7.4);P3(e.P,mix(15,6.6,k),mix(9.5,3.9,k),mix(19,8.2,k));P3(e.K,mix(-7,-4,k),mix(1,3.4,k),mix(-26,-30,k));e.fov=mix(54,46,k)}},
 {id:'names',free:1,who:'d',t:'Докато фенерът ти свети, никой не може да те забрави.',len:6,cam(e,u){eye(e,-2+u*.05,1.25,-6.5);look(e,.55,1.75,-1.4);e.fov=44}},
 {id:'fire',free:1,hold:'Задръж: запали фенера с твоето име',cam(e,u){eye(e,1.35,1.5,-5.6);look(e,-.1,1.05,-2.9);e.fov=38}},
 {id:'fly',free:1,len:4.8,on:()=>snd('name'),cam(e,u){const k=seg(u,0,4.6);eye(e,-2.9,1.9,1.6);look(e,mix(-.6,-3,k),mix(1.5,6.4,k),-9);e.fov=50}},
 {id:'count',free:1,who:'d',t:'Сто фенера. И Луната. Сто и един.',len:5,cam(e,u){eye(e,-1.3+u*.05,1.45,-6.1);look(e,.95,2.1,-1.2);e.fov=40}},
 {id:'joke',free:1,pick:['Луната не е фенер.','Сто и един. Както винаги.'],cam(e,u){eye(e,-3.2,1.5,-6.2);look(e,.6,1.8,-1.4);e.fov=44}},
 {id:'lamp',free:1,who:'d',t:'Нея никой не може да я угаси.',len:4.4,cam(e,u){eye(e,-.6,1.9,-5.7-u*.02);look(e,1.6,2.65,-1);e.fov=33}},
 {id:'vow',free:1,who:'d',t:'Каквото и да стане, [име], теб няма да те забравя.',len:6.4,cam(e,u){eye(e,1.5-u*.03,1.45,-6.7+u*.05);look(e,.55,1.62,-2.1);e.fov=38}},
 {id:'out',len:6.4,on:e=>{snd('lull');e.wind=0;e.lan.L.forEach((l,i)=>{l.off=e.t+.7+cl((l.z+190)/170)*3.7+rnd(i,9)*.35})},cam(e,u){const k=seg(u,0,6);eye(e,-3,2.1,mix(2.4,1.4,k));look(e,-6,mix(4.4,3.2,k),-30);e.fov=mix(52,46,k)}},
 {id:'huh',who:'d',t:'Онази планина... Вчера я нямаше.',len:5,cam(e,u){const k=seg(u,0,5);eye(e,-2.2,1.9,mix(-1,-2.2,k));look(e,-25,mix(5,7,k),-118);e.fov=mix(46,24,k)}},
 {id:'rise',len:7.6,on:e=>{snd('rumble');e.shk=1},cam(e,u){const k=seg(u,.4,6.6);eye(e,-2.9,1.5,mix(2.2,2.8,k));look(e,mix(-7,-6,k),mix(2.5,11.5,k),-34);e.fov=mix(44,62,k)}},
 {id:'hush',who:'z',t:'Шшт. Не се мъчи да помниш. Остави го за утре.',len:5.6,cam(e,u){const z=e.zp;P3(e.P,z.x+5,z.y+13.2+u*.12,z.z+18-u*.4);P3(e.K,z.x+.4,z.y+17.2,z.z);e.fov=40}},
 {id:'hop',who:'d',t:'На гърба ми. Веднага!',len:3,on:e=>snd('swoop'),cam(e,u){eye(e,-4.4,1.5,2.2);look(e,.7,1.7,-.6);e.fov=54}},
 {id:'leap',len:3.4,on:e=>{snd('swoop');e.shk=.8},cam(e,u){P3(e.P,5.4,1.6-u*.5,13+u*2.6);P3(e.K,e.dp.x,e.dp.y+1.6,e.dp.z+1);e.fov=60}},
 {id:'steer',len:23,steer:1,on:e=>{e.zz=e.zz||14;e.wheel(true)},cam:null},
 {id:'hit',len:3.8,on:e=>{e.wheel(false);snd('boom');e.shk=1.8},cam(e,u){P3(e.P,-7.2,1.6,END+1);P3(e.K,e.dp.x-.6,e.dp.y+1.1,e.dp.z+.6);e.fov=56}},
 {id:'wing',who:'d',t:'Крилото ми... Застани зад мен.',len:4.6,cam(e,u){dg(e,-2.5,.05,-3.1+u*.06);dk(e,.35,-.1,.3);e.fov=40}},
 {id:'loom',len:5.4,on:e=>{snd('rumble');e.shk=1.2},cam(e,u){const n=nar(e);P3(e.P,-2.6,.7,END+(n?11:9));P3(e.K,.4,mix(1.6,8.8,seg(u,.2,3.6)),END-14);e.fov=mix(48,64,seg(u,0,4.2))}},
 {id:'stand',hold:'Задръж: вдигни светлината!',rate:.21,slow:12,cam(e,u){const k=cl(e.hk||0),n=nar(e);P3(e.P,-3.1+k*1.1,1.2+k*.5,END+(n?9.6:7.6)+k*2.2);P3(e.K,-.2,mix(3.2,5.8,k),END-10);e.fov=mix(50,62,k)}},
 {id:'push',len:4.6,on:e=>{snd('name');snd('boom');e.shk=1.2},cam(e,u){P3(e.P,-8.2+u*.2,4,END+10.4);P3(e.K,0,mix(3,6,seg(u,0,3)),END-9);e.fov=60}},
 {id:'yes',who:'d',t:'Отстъпва! [име], дръж!',len:3.4,cam(e,u){P3(e.P,-3.4,1.3,END-.9);P3(e.K,.75,1.75,END+3.4);e.fov=48}},
 {id:'give',who:'z',t:'Толкова светлина за едно име. Дай ми го. И повече няма да те боли.',len:6.6,on:e=>{snd('lull');e.shk=.6},cam(e,u){const z=e.zp;P3(e.P,z.x+4.2-u*.1,z.y+13.4,z.z+15-u*.45);P3(e.K,z.x+.6,z.y+17,z.z+1);e.fov=44}},
 {id:'no',pick:['Името ми си е мое!','Какво си ти?'],cam(e,u){P3(e.P,.2,1.5,END+.2);P3(e.K,-1.15,1.42,END+4);e.fov=40}},
 {id:'am',who:'z',t:'Аз съм онази, която никой не си спомни.',len:5.2,on:e=>{e.shk=.4},cam(e,u){const z=e.zp;P3(e.P,z.x-2.2,z.y+17.2,z.z+12-u*.4);P3(e.K,z.x+.2,z.y+18.1,z.z+2);e.fov=34}},
 {id:'hand',len:4,on:e=>{snd('rumble');e.shk=1.4},cam(e,u){P3(e.P,-3.6,.9,END+8.4);P3(e.K,-.4,mix(5.4,2.6,seg(u,0,3.4)),END-3);e.fov=mix(64,54,seg(u,0,3.4))}},
 {id:'jump',who:'d',t:'Не! Вземи моите спомени!',len:4,on:e=>{snd('swoop');snd('boom');e.shk=1.5},cam(e,u){P3(e.P,-4.6,.8,END+(nar(e)?12:9.4)-u*.12);P3(e.K,.5,3.5,END-1);e.fov=56}},
 {id:'lose',hold:'Задръж: не я пускай!',drain:7.4,cam(e,u){const k=seg(u,0,7);P3(e.P,mix(-6.6,-4.8,k),1.6,END-1.6+k*.6);P3(e.K,mix(.2,-.2,k),mix(2.7,1.9,k),END+2);e.fov=mix(56,46,k)}},
 {id:'last',who:'d',t:'Помни и вместо мен... [име]...',lose:[2.6,5.4],len:7,cam(e,u){dg(e,-2.7+u*.05,.35,1.9);dk(e,.05,.02,0);e.fov=35-u*.6}},
 {id:'hurt',who:'z',t:'Взех всичко. Защо тогава... боли?',len:5.8,cam(e,u){const z=e.zp;P3(e.P,z.x-3.6,z.y+15.4,z.z+11.5);P3(e.K,z.x,z.y+17.3,z.z);e.fov=38}},
 {id:'gone',len:4.8,on:e=>snd('wash'),cam(e,u){P3(e.P,2.6,1.9,END+9.4);P3(e.K,-.7,mix(7,2,seg(u,1,4.4)),END-10);e.fov=52}},
 {id:'small',len:5,on:e=>snd('lull'),cam(e,u){const p=e.dp;P3(e.P,p.x+1.9-u*.05,.62,p.z+3.5-u*.1);P3(e.K,p.x,.5,p.z+.3);e.fov=36}},
 {id:'who',who:'d',t:'Къде съм? ... Познаваме ли се?',len:6,cam(e,u){const p=e.dp;const h=e.kh;P3(e.P,p.x+.95,1.12,p.z+3.6-u*.06);P3(e.K,h.x,mix(1,h.y,.6),h.z-.2);e.fov=30}},
 {id:'me',pick:['Искрице, аз съм!','Ти ми обеща.'],cam(e,u){P3(e.P,.9,1.25,END-1.1);P3(e.K,-1.5,1.12,END+3.6);e.fov=40-u*.12}},
 {id:'sorry',who:'d',t:'Съжалявам. Не помня да съм обещавала.',len:5.6,cam(e,u){const p=e.dp;const h=e.kh;P3(e.P,p.x+.7,1.08,p.z+3.4-u*.05);P3(e.K,h.x,mix(1,h.y,.6),h.z-.2);e.fov=27}},
 {id:'one',len:5.4,on:e=>snd('chime'),cam(e,u){const p=e.lp;P3(e.P,p.x+1.1-u*.04,.8,p.z+1.9-u*.09);P3(e.K,p.x-.1,.42,p.z);e.fov=36}},
 {id:'old',who:'o',t:'Една буква още свети. Значи не е взела всичко.',len:5.4,cam(e,u){const p=e.op;P3(e.P,p.x-1.9,1.6,p.z-2.6+u*.05);P3(e.K,p.x,2.12,p.z);e.fov=36}},
 {id:'bloom',who:'o',t:'Това цвете... Не. Не може да бъде тя.',len:6,cam(e,u){const p=e.op,f=e.fl.position;if(u<2.6){P3(e.P,f.x-1,.75,f.z+1.5);P3(e.K,f.x,.18,f.z)}else{P3(e.P,p.x-1.3,1.66,p.z-1.7);P3(e.K,p.x+.02,2.2,p.z)}e.cut=0;e.fov=36}},
 {id:'ask',pick:['Коя е тя?','Как да върна спомените?'],cam(e,u){P3(e.P,-2.7,1.55,END-.4);P3(e.K,.3,1.45,END+4);e.fov=46}},
 {id:'come',who:'o',t:'Не тук. Всеки научен урок връща по нещо изгубено. Тръгваме тази нощ.',len:7,cam(e,u){const p=e.op;P3(e.P,p.x-1.4,1.62,p.z-2-u*.04);P3(e.K,p.x+.02,2.16,p.z);e.fov=36}},
 {id:'name',len:6.4,on:e=>{snd('name');e.d.querySelector('.stN').classList.add('on')},cam:null}];
const IX={},I=k=>IX[k]??(IX[k]=BEATS.findIndex(b=>b.id===k));
function card(e,t){const c=document.createElement('div');c.className='stH1';c.textContent=t;e.d.append(c);e.h1=c}
function css(){if(document.getElementById('flCss'))return;const s=document.createElement('style');s.id='flCss';s.textContent=`#nkG .stH1{position:absolute;inset:0;display:grid;place-items:center;font:700 clamp(24px,4vw,42px)/1.2 Philosopher,Georgia,serif;color:#e8dcc4;letter-spacing:.06em;pointer-events:none;animation:flH 2.8s both}@keyframes flH{0%,100%{opacity:0}25%,75%{opacity:1}}
#nkG .flW{position:absolute;inset:auto 0 calc(9% + 18px);display:flex;justify-content:space-between;padding:0 max(18px,4vw);pointer-events:none}#nkG .flW button{pointer-events:auto;width:clamp(84px,15vw,128px);height:clamp(84px,15vw,128px);border-radius:50%;border:2px solid #ffd98a;background:#1a1420b8;color:#ffe9c0;font:700 40px/1 system-ui;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}#nkG .flW button.on{background:#c8641ecc}
#nkG .flT{position:absolute;left:50%;top:calc(9% + 20px);transform:translateX(-50%);width:min(560px,calc(100% - 250px));text-align:center;font:700 clamp(18px,2.5vw,26px)/1.25 Philosopher,Georgia,serif;text-shadow:0 2px 12px #000,0 0 3px #000;pointer-events:none;text-wrap:balance}@media(max-width:600px){#nkG .flT{top:calc(9% + 66px);width:calc(100% - 40px);font-size:22px}}`;document.head.append(s)}
/* two big buttons, the arrow keys, A and D, or a finger that slides: they lean Искрица to the left and to the right */
function wheel(e){return on=>{if(!on){e.wh?.remove();e.wh=null;e.unkey?.();return}const w=document.createElement('div');w.innerHTML='<div class="flT" role="status"></div><div class="flW"><button type="button" aria-label="Наляво">◀</button><button type="button" aria-label="Надясно">▶</button></div>';e.d.append(w);e.wh=w;e.tip='Наклони се! Пази се от скалите!';e.press={};const bs=w.querySelectorAll('button');bs.forEach((b,i)=>{const s=i?1:-1,set=v=>q=>{q.stopPropagation();e.press[s]=v;b.classList.toggle('on',!!v)};b.addEventListener('pointerdown',q=>{try{b.setPointerCapture(q.pointerId)}catch(_){}set(1)(q)});for(const k of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,set(0));b.addEventListener('click',q=>q.stopPropagation())});
 const kd=v=>q=>{const s=['ArrowLeft','a','A','а','А'].includes(q.key)?-1:['ArrowRight','d','D','д','Д'].includes(q.key)?1:0;if(s){e.press['k'+s]=v;q.preventDefault()}},d=kd(1),u=kd(0);addEventListener('keydown',d);addEventListener('keyup',u);e.unkey=()=>{removeEventListener('keydown',d);removeEventListener('keyup',u);e.unkey=null}}}

/* ---------- getting ready ---------- */
async function setup(e){css();S=e;const {G}=e,me=G.me.o;K=window.nkRock;await Promise.all([K.load(G.q||0).then(ok=>{if(!ok)throw new Error('no stone')}),cloth(),window.nkDrake.load(H.ver||'')]);if(H.cur()!==e)return;
 const sc=new T.Scene(),g=new T.Group();sc.add(g);e.o=g;e.sc=sc;sc.fog=new T.Fog(new T.Color(.036,.060,.105),24,230);
 e.back={p:me.position.clone(),ry:me.rotation.y,yaw:G.yaw,fov:G.cam.fov,vis:me.visible,sc:me.scale.x,par:me.parent};
 e.sky=sky();g.add(e.sky);e.mist=mist(-17);g.add(e.mist);build(g,G.q||0);e.town=town();g.add(e.town);
 e.hemi=new T.HemisphereLight(new T.Color(.20,.29,.48),new T.Color(.030,.034,.050),1.5);sc.add(e.hemi);const sun=e.sun=new T.DirectionalLight(new T.Color(.62,.76,1.),2.1);sun.castShadow=true;const z=(G.q||0)>1?1024:2048;sun.shadow.mapSize.set(z,z);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:150});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sc.add(sun,sun.target);
 e.lan=H.lanterns(V(0,-6,-62),V(0,0,-1),()=>-5);e.lan.L.forEach((l,i)=>{if(i<16&&Math.hypot(l.x,l.z+3)<12)l.z-=26;if(l.z>-9)l.z=-14-rnd(i,3)*60;l.y=3+rnd(i,5)*24});g.add(e.lan.o);
 e.my=H.mine(H.you());g.add(e.my.o);e.ml=new T.PointLight('#ffb45a',0,16,1.5);g.add(e.ml);e.warm=new T.PointLight('#ff9a4a',0,30,1.4);g.add(e.warm);e.ringO=ringO();g.add(e.ringO);
 e.z=shade();e.z.o.visible=false;g.add(e.z.o);e.zp=V(-10,-40,-60);e.dust=dust(260,34,'#8fa6cf',.05);g.add(e.dust);e.spark=dust(150,16,'#ff9a45',.045);g.add(e.spark);e.wind3=V();e.wind4=V();
 e.dp=V();e.dry=Math.PI;e.op=V(1.7,0,END+5.6);const D=e.big=window.nkDrake.make();D.o.scale.setScalar(.8);g.add(D.o);e.hw=V(0,2,0);
 /* what is left of her afterwards: the same dragon, small and pale, with a head too large for it */
 const y=e.kid=small();y.o.visible=false;g.add(y.o);e.kh=V();G.me.name='';e.sad=V();dress(e,e.G.me);const bo=await X.rig(H.old);if(H.cur()!==e)return;dress(e,bo,null);e.bo=bo;bo.o.visible=false;g.add(bo.o);X.play(bo,'idle');
 e.fl=H.flower();e.fl.visible=false;g.add(e.fl);e.fl.position.set(1.9,.02,END+1.2);e.lp=V(.42,.03,END+3.5);e.wheel=wheel(e);e.sx=0;e.sv=0;e.shk=0;e.near=0;e.hits=0;
 sc.add(me);const L=G.L;/* the game draws this stage instead of the world */e.room=G.room={sc,cam:G.cam,ex:1.25,sat:1,tick(){}};X.ride();e.lan.tick(0,0,1);poses(e,0)}
/* Искрица after that night: small again, with a big head and short wings */
function small(){const y=window.nkDrake.make();y.o.scale.setScalar(.36);y.bone.head.scale.setScalar(1.5);y.bone.n1.scale.setScalar(.86);for(const q of['l','r'])y.bone[q+'w1'].scale.setScalar(.8);y.mesh.material.color.setRGB(1.5,1.45,1.4);y.eyes.forEach(q=>q.scale.set(.040,.060,.070));return y}
/* dark cloaks over the bright clothes, for this night only */
function bareHead(o,hd){const out=[];let top=0;o.traverse(m=>{if(m.isSkinnedMesh&&/real_Skin_Head/.test(m.name)){const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();top=g.boundingBox.max.y}});if(!top)return out;
 const on=new Set;hd.traverse(b=>on.add(b));o.traverse(m=>{if(!m.isSkinnedMesh||!/real_(Gear|Glow|Cloth)/.test(m.name)||!m.geometry.index)return;const g=m.geometry,P=g.attributes.position,I=g.index,K=g.attributes.skinIndex,W=g.attributes.skinWeight,b=m.skeleton.bones,up=i=>P.getY(i)>top-.10,mine=i=>{let w=0;for(const c of['X','Y','Z','W'])if(on.has(b[K['get'+c](i)]))w+=W['get'+c](i);return w>.5};
  /* pieces that touch belong together, so a hat goes with its brim. ids: corners at the same place are one */
  const id=new Int32Array(P.count).fill(-1),at=new Map,par=[],hot=[],root=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};
  for(let i=0;i<P.count;i++)if(P.getY(i)>top-.45&&mine(i)){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*2e3)).join();let q=at.get(k);if(q===undefined){at.set(k,q=par.length);par.push(q);hot.push(0)}id[i]=q;if(up(i))hot[q]=1}
  for(let i=0;i<I.count;i+=3){const t=[0,1,2].map(j=>id[I.getX(i+j)]).filter(x=>x>=0).map(root);for(const x of t){const a=root(x),c=root(t[0]);if(a!==c){par[a]=c;hot[c]|=hot[a]}}}
  const hat=i=>id[i]>=0&&hot[root(id[i])];
  const n=[];for(let i=0;i<I.count;i+=3){const x=I.getX(i),y=I.getX(i+1),z=I.getX(i+2);if(!hat(x)&&!hat(y)&&!hat(z))n.push(x,y,z)}if(n.length===I.count)return;
  const q=new T.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(n);q.boundingBox=g.boundingBox;q.boundingSphere=g.boundingSphere;out.push([m,g]);m.geometry=q});return out}
function dress(e,r,color){const B={};r.o.traverse(b=>{if(b.isBone)B[b.name]=b});const hd=B.Head,ch=B.spine_03;if(!hd||!ch)return;const bare=color===null,c=window.nkDrake.cloak(r,{color,len:1.24,r:.31}),o=r.o,p=o.position.clone(),q=o.rotation.clone(),k=o.scale.x;const par=o.parent;/* measured alone, wherever the hero stands */par?.remove(o);o.position.set(0,0,0);o.rotation.set(0,0,0);
 /* and standing straight: a head that is just turning would wear its hood sideways ever after */
 const bs=[],sk=[];o.traverse(b=>{if(b.isBone)bs.push([b,b.position.clone(),b.quaternion.clone(),b.scale.clone()]);if(b.isSkinnedMesh&&!sk.includes(b.skeleton))sk.push(b.skeleton)});sk.forEach(q=>q.pose());for(const [b,p0,,s0]of bs){b.position.copy(p0);b.scale.copy(s0)}o.updateMatrixWorld(true);
 /* some skeletons rest turned to the side (the realistic people by a quarter): they face forward while the cloak is put on */
 const ul=B.upperarm_l||B.clavicle_l,ur=B.upperarm_r||B.clavicle_r;if(ul&&ur){const w=ul.getWorldPosition(V()).sub(ur.getWorldPosition(V())),y=Math.atan2(-w.z,w.x);if(Math.abs(y)>.2){o.rotation.y=-y;o.updateMatrixWorld(true)}}
 const h=hd.getWorldPosition(V()),s=ch.getWorldPosition(V());const f=(m,b,y,z,n)=>{const w=new T.Group();w.add(m);w.position.set(b.x,b.y+y*k,b.z+z*k);w.scale.setScalar(k*n);w.updateMatrixWorld(true);return w};const a=f(c.cape,s,.22,-.01,1),d=f(c.hood,h,.10,-.02,1);if(!bare){ch.attach(a);hd.attach(d)}for(const [b,,q0]of bs)b.quaternion.copy(q0);o.position.copy(p);o.rotation.copy(q);
 /* crowns and hats stay at home, bright cloth goes dark. Hair keeps its colour: Боян is an old man */
 const off=[],col=[];if(!bare)for(const m of[...hd.children])if(m!==d&&!m.isBone){const b=new T.Box3().setFromObject(m),y=(b.min.y+b.max.y)/2-h.y;if(y>.13*k&&b.max.z-h.z<.4*k){off.push([m,m.visible]);m.visible=false}}
 /* the realistic people wear their crowns and hats as a part of the body: what sits above the forehead is left out under the hood */
 const cut=!bare&&r.real?bareHead(o,hd):[];
 par?.add(o);
 /* realistic faces, hair and fur are painted lighter than the old ones: a little less light on them */
 r.o.traverse(m=>{const k=r.real&&m.isMesh&&/real_(Skin|Hair|Fur)/.exec(m.name)?.[1];if(k)for(const q of[].concat(m.material))if(!col.some(x=>x[0]===q)){col.push([q,q.color.clone(),q.emissive?.clone()]);q.color.multiplyScalar({Skin:.42,Hair:.42,Fur:.3}[k])}});
 r.o.traverse(m=>{if(!m.isMesh||/^H_|Skin_Head|Eye|Lids|Brows/.test(m.name)||r.real&&/real_Fur/.test(m.name)||m===c.cape||m===c.hood)return;for(const q of[].concat(m.material))if(q.color&&!col.some(x=>x[0]===q)){col.push([q,q.color.clone(),q.emissive?.clone()]);const g=q.color.r*.3+q.color.g*.5+q.color.b*.2;if(/Skin_Hands/.test(m.name))q.color.setRGB(.20,.17,.17);else q.color.setRGB(g*.075,g*.07,g*.08);q.emissive?.multiplyScalar(.1)}});
 (e.dressed=e.dressed||[]).push({a,d,c,r,off,col,cut})}
/* what has to be put back; it runs at every way out */
function undress(e){for(const x of e.dressed||[]){x.a.parent?.remove(x.a);x.d.parent?.remove(x.d);x.off.forEach(([m,v])=>m.visible=v);x.cut.forEach(([m,g])=>m.geometry=g);x.col.forEach(([q,c,g])=>{q.color.copy(c);if(g)q.emissive.copy(g)})}e.dressed=null}
function close(e){e.wheel?.(false);const G=e.G;if(e.room&&G.room===e.room)G.room=null;const me=G.me?.o;undress(e);if(e.back&&me){(e.back.par||G.scene).add(me);me.rotation.set(0,e.back.ry,0);me.visible=e.back.vis!==false}if(e.sc){/* give the memory of the graphics card back; everything can be uploaded again for a replay */e.sc.traverse(o=>{if(o.isLight)o.shadow?.map?.dispose?.();o.geometry?.dispose?.();for(const m of[].concat(o.material||[]))m.dispose?.();o.skeleton?.dispose?.()});window.nkDrake.free()}S=null}

/* ---------- who does what ---------- */
const hero=(e,x,y,z,ry,an)=>{const g=e.G.me,o=g.o;o.visible=true;o.position.set(x,y,z);o.rotation.set(0,ry,0);if(an&&g.name!==an){g.lock=0;X.play(g,an,{fade:.2})}};
function poses(e,dt){const b=BEATS[Math.max(0,e.i)],id=b.id,i=Math.max(0,e.i),u=e.u,t=e.t,d=e.dp,z=e.z,on=(...k)=>k.includes(id),my=e.my,mo=my.o,D=e.big,W=D.S;let roll=0,tip=0;e.d.style.setProperty('--x',0);
 const fall=id==='fall',old=i>=I('high')&&i<=I('hop'),air=on('leap','steer'),end=i>=I('hit')&&i<I('name'),big=!fall&&i<I('hurt')&&id!=='hour',tk=e.tx?.who==='d'&&e.tx.n<e.tx.t.length,ease=(a,b,k)=>a+(b-a)*(dt?Math.min(1,dt*k):1);
 D.o.visible=big;e.kid.o.visible=i>I('gone')&&i<I('name');if(fall||id==='hour'||id==='name')e.G.me.o.visible=false;
 Object.assign(W,{fold:1,flap:0,fly:0,low:.12,pitch:0,neck:0,look:0,turn:0,tilt:0,hurt:0,shut:0,tail:0,heat:.5,jaw:tk&&big?.10+.20*Math.abs(Math.sin(t*9)):.015});let sp=3;
 /* the tower: a small figure beside a very large friend */
 if(old){const st=i>=I('out')&&(i>I('out')||u>3.4);d.set(1.9,0,.9);e.dry=Math.PI;hero(e,id==='vow'?.18:-.55,.02,-2.5,on('names','count','joke','lamp')?Math.PI-.95:id==='vow'?Math.PI-1.25:Math.PI,on('names','fire','fly','count','joke','lamp')&&!st?'sit':'idle');
  if(on('names','joke'))Object.assign(W,{turn:.75,neck:-.35,low:.55,look:-.15});if(id==='fire')Object.assign(W,{turn:.8,neck:-.7,low:.75,look:-.1});if(id==='fly')Object.assign(W,{turn:.25,neck:.12,look:.25});if(on('count','lamp'))Object.assign(W,{turn:id==='count'?.45:.15,neck:.05,look:.3,low:.4,tilt:id==='count'?.12:0});
  if(id==='vow'){const k=seg(u,.6,3);Object.assign(W,{turn:mix(.75,1.05,k),neck:mix(-.35,-.95,k),low:mix(.55,.85,k),look:-.12,tilt:seg(u,3,4.6)*.16,shut:seg(u,3.2,4)});sp=2.4}
  if(id==='out')Object.assign(W,{turn:.22,neck:seg(u,2.6,4)*.2,look:.05,low:.3*(1-seg(u,2.4,3.6))});if(on('huh','rise','hush'))Object.assign(W,{turn:.28,neck:.25,pitch:-.06,low:.05,heat:id==='huh'?.6:.9,fold:id==='huh'?1:.72,jaw:id==='rise'?seg(u,3,4.6)*.32:W.jaw,look:id==='rise'?.1+seg(u,2,6)*.3:.1});
  if(id==='hop'){const k=seg(u,.2,1.6);Object.assign(W,{low:.95*(1-seg(u,2.2,3)),turn:.5,neck:-.2,fold:.75,heat:.9});e.dry=H.turn(Math.PI,Math.PI*.42,seg(u,.1,1.5));const a=V(-.55,.02,-2.5),q=e.sad;hero(e,mix(a.x,q.x,k),mix(a.y,q.y,seg(u,1,1.6)),mix(a.z,q.z,k),u<1.6?Math.atan2(q.x-a.x,q.z-a.z):e.dry,u<1.5?'run':'sit')}}
 if(air){Object.assign(W,{fold:0,fly:1,flap:id==='leap'?1:.55+.25*Math.sin(t*.8),heat:.9,neck:.05});sp=5;if(id==='leap'){const k=u/3.4;d.set(0,.4+Math.sin(cl(k*1.4)*Math.PI)*2.8*(1-k)-seg(k,.35,.75)*2.2*(1-k)+k*way(14).y,-1.5+k*k*15.5);e.zz=14;e.sx=0;e.sv=0;tip=-.32+seg(u,.4,1.4)*.8-seg(u,1.6,3)*.48}
  else{if(e.zz==null){e.zz=14;e.sx=0;e.sv=0}const p=e.press||{},q=cl((p[1]||0)+(p.k1||0),0,1)-cl((p[-1]||0)+(p['k-1']||0),0,1);let a=q*30;
   /* a player who does not steer is carried past the rocks by Искрица, late and close */
   const sp=mix(9,11.6,seg(u,0,4)),nx=ROCKS.find(r=>r[0]>e.zz-1);if(nx){const dz=nx[0]-e.zz;if(!q&&dz<9&&nx[1]*e.sx>-2.6)a=-nx[1]*34;if(dz<1.3&&dz>-1&&nx[1]*e.sx>-.7&&e.bump!==nx[0]){e.bump=nx[0];e.hits++;e.sv=-nx[1]*15;e.shk=1.3;e.near=1;snd('boom');e.tip='Дръж се!'}if(dz<17&&dz>3&&e.bump!==nx[0])e.tip=nx[1]>0?'◀ Наляво!':'Надясно! ▶'}else e.tip='Старата порта! Там!';
   e.sv+=(a-e.sv*4.4)*dt;e.sx=cl(e.sx+e.sv*dt,-5.2,5.2);if(Math.abs(e.sx)>=5.2)e.sv=0;e.zz=Math.min(END-8,e.zz+sp*dt);way(e.zz,d);d.x-=e.sx;(e.tr=e.tr||[]).push([e.zz,e.sx]);d.y+=Math.sin(t*2.4)*.16;roll=cl(e.sv*.085,-.8,.8);const n=e.wh?.querySelector('.flT');if(n&&n.textContent!==e.tip)n.textContent=e.tip;if(e.zz>=END-8.5&&u>3)e.u=Math.max(e.u,b.len)}
  const f=way(e.zz+4).sub(way(e.zz));e.dry=id==='leap'?0:Math.atan2(f.x-e.sv*.12,f.z)}
 if(end){const F=END;let hx=-1,hz=F+4,ry=Math.PI,an='idle';
  if(i<I('jump')){d.set(1.9,0,F+4.6);e.dry=Math.PI;Object.assign(W,{hurt:1,low:.5,neck:.1,turn:.15,heat:.8});
   if(id==='hit'){const k=seg(u,0,1.7);d.set(mix(0,1.9,k),Math.max(0,3*(1-cl(u/1.1)**2)),mix(F-9,F+4.6,k));Object.assign(W,{fold:mix(0,.8,seg(u,.7,1.8)),fly:1-seg(u,.5,1.2),flap:.2,low:u>1?1:.3,neck:-.4});sp=8;e.dry=H.turn(0,Math.PI,seg(u,1.1,3));tip=u<1.1?.25:0;if(u>1.2){const k=seg(u,1.2,2.6);hx=mix(.6,-1,k);hz=mix(F+2.4,F+4,k);an=u<2.6?'run':'idle';ry=u<2.6?-.75:H.turn(-.75,Math.PI,seg(u,2.6,3.4))}else an=null}
   if(on('wing','yes'))Object.assign(W,{turn:.55,look:-.05});if(on('loom','give','no','am'))Object.assign(W,{look:.32,neck:.3,fold:.8,jaw:id==='loom'?.25:.02});if(on('stand','push'))Object.assign(W,{look:.2,neck:.3,jaw:.3,fold:.65,heat:1});if(id==='hand')Object.assign(W,{look:.2,neck:0,low:.9,fold:.7,heat:1.1})}
  else if(i<=I('last')){const k=id==='jump'?seg(u,0,.9):1;hz=F+5.4;hx=-1;d.set(mix(1.9,-.35,k),id==='jump'?Math.sin(k*Math.PI)*1.3:0,mix(F+4.6,F+2.6,k));e.dry=Math.PI;const w=id==='lose'?seg(u,1,7):1;
   if(id==='jump')Object.assign(W,{fold:0,neck:.5,pitch:-.5,low:-.05,look:.1,jaw:tk?W.jaw+.15:.5,heat:5});
   if(id==='lose')Object.assign(W,{fold:mix(0,.45,w),neck:mix(.4,-.35,w),look:mix(.1,-.2,w),low:mix(.1,.75,w),jaw:mix(.4,.12,w),heat:mix(5,.3,w),hurt:w*.7,pitch:-.05});
   if(id==='last'){const q=seg(u,.2,2);Object.assign(W,{fold:.8,neck:-.75,low:1,hurt:.6,turn:mix(.2,1.25,q),look:-.1,heat:.25*(1-seg(u,2.4,5.4)),shut:seg(u,4.6,6),tilt:.12});sp=2.2}}
  else{d.set(-.7,0,F+2.5);hz=F+4.3;hx=-2.3;e.dry=ease(e.sm?e.dry:.6,i>=I('old')?1.0:.05,2);e.sm=1;ry=Math.PI-.75}
  if(i>=I('old'))ry=Math.atan2(e.op.x-hx,e.op.z-hz);
  if(an)hero(e,hx,0,hz,ry,an)}
 /* the great dragon, and the one who rides it */
 D.o.position.copy(d);D.o.rotation.set(tip,e.dry,roll,'YXZ');D.o.updateMatrixWorld(true);D.tick(dt,t,sp);D.o.updateMatrixWorld(true);if(big){D.head(e.hw);D.bone.chest.localToWorld(e.sad.set(0,.44,.05));}
 e.sad.y-=.48*Math.cos(roll);if(air||(id==='hit'&&u<=1.2)||(id==='hop'&&u>1.6)){hero(e,e.sad.x,e.sad.y,e.sad.z,e.dry,'sit');e.G.me.o.rotation.set(tip*.6,e.dry,roll,'YXZ')}
 for(const x of e.dressed||[]){x.c.U.t.value=t;x.c.U.w.value=ease(x.c.U.w.value,air?1.5:on('push','loom','jump')?1.1:.35,2);x.c.U.b.value=ease(x.c.U.b.value,x.r===e.G.me&&air?.55:0,3)}
 /* Боян comes last, out of the dark of the gate */
 e.bo.o.visible=i>=I('old')&&i<I('name');if(e.bo.o.visible){const k=id==='old'?seg(u,0,1.2):1;e.bo.o.position.set(e.op.x,0,e.op.z+(1-k)*1.2);e.bo.o.rotation.y=H.turn(Math.PI,Math.atan2(-2.3-e.op.x,END+4.3-e.op.z),.9);const w=k<1?'walk':'idle';if(e.ba!==w){e.ba=w;X.play(e.bo,w,{fade:.3})}e.bo.mx.update(dt)}
 if(e.h1&&id!=='hour'){e.h1.remove();e.h1=null}my.hot=i>=I('hurt')?1:0;
 /* the lantern with your name: it falls, stands on the tower, flies, and comes back into your hands for the last stand */
 const n=my.n;mo.visible=true;mo.scale.setScalar(i>=I('hurt')?.6:.82);mo.rotation.set(0,Math.PI,0);
 if(fall){mo.position.set(1.5+Math.sin(u*.9)*.4,9-u*2.2,22+u*.4);mo.rotation.set(Math.sin(u*1.1)*.22,.35+Math.sin(u*.7)*.25,Math.sin(u*.9)*.28);const k=mix(n,1,seg(u,2,6.2));my.show(k);my.lit=mix(1,.42,seg(u,2,6.2))*(u>7.2?.6+.4*Math.sin(u*40):1);const l=Math.ceil(k);if(l!==e.lv){if(e.lv!=null)snd('puff');e.lv=l}}
 else if(old){const a=V(-.15,.02,-3.45),q=V(-3.6,6.4,-15);if(i<=I('fire')){mo.position.copy(a);my.show(n);const k=id==='fire'?cl(e.hk||0):0;my.lit=k*.9*(.85+.15*Math.sin(t*23));mo.position.y+=k*.05}else{const k=id==='fly'?seg(u,.2,4.6):1;my.show(n);my.lit=1;mo.position.copy(a).lerp(q,k);mo.position.y+=Math.sin(k*Math.PI)*1.4+Math.sin(t*.7)*.1*k;if(on('rise','hush','hop'))mo.position.lerp(V(-2.2,3.4,-6),id==='rise'?seg(u,0,7):1);mo.rotation.y=Math.PI+Math.sin(t*.5)*.25}}
 else if(air){/* it flies along with them */mo.position.copy(d).add(V(-1.5,2.5+Math.sin(t*2)*.12,1.6));my.show(n);my.lit=1;mo.rotation.set(-.3,Math.PI,roll*.6);if(id==='leap')mo.position.lerp(V(-2.2,3.4,-6),1-seg(u,.2,1.6))}
 else if(end){const me=e.G.me.o.position,s=on('stand'),hk=s?cl(e.hk||0):on('push','yes')?1:0,up=i>=I('loom')&&i<=I('hand')?1:0;
  if(i<I('jump')){mo.position.set(me.x-.62,me.y+mix(1.2,2.15,up?.35+.65*hk:0),me.z-.45);my.show(n);my.lit=(.75+.75*hk)*(id==='hand'?1-seg(u,.8,3.4)*.45:1)}
  else if(i<=I('last')){mo.position.set(-2.1,1.5+Math.sin(t*1.5)*.05,END+4.3);const k=id==='lose'?mix(n,1+(n-1)*.35,seg(u,2.2,7.2)):id==='last'?mix(1+(n-1)*.35,1,seg(u,2.6,5.4)):n;my.show(k);my.lit=mix(.3,.85,k/n);const l=Math.ceil(k);if(l!==e.lv){if(e.lv!=null&&l<e.lv)snd('puff');e.lv=l}}
  else{const k=id==='hurt'?seg(u,.2,1.4):1;mo.position.set(-2.1,1.5,END+4.3).lerp(e.lp,k);mo.rotation.set(.1*k,Math.PI*(1-k)+.5*k,-.2*k);my.show(1);my.lit=.6+.14*Math.sin(t*2.2)}}
 else mo.visible=false;
 my.tick(t);my.paper.color.multiplyScalar(end?.32:.5);if(i>=I('hurt')){/* the paper is dark, only one letter still burns */const f=my.lit;my.paper.color.setRGB(.11,.085,.075);my.paper.emissive.setRGB(.20*f,.055*f,.012*f);mo.children[1].material.color.setScalar(1.1+f*.9)}e.ml.position.copy(mo.position).y+=.45;const lp=on('stand')?1+2.6*cl(e.hk||0):on('push','yes')?mix(2.6,1.7,seg(u,1,4)):id==='give'?1.6:1;e.ml.intensity=mo.visible?my.lit*(i>=I('small')?2.3:1.25)*lp:0;e.ml.distance=16+lp*7;
 e.warm.position.copy(mo.position);e.warm.position.y+=2;e.warm.intensity=on('stand','push','yes')?(lp-1)*.7:0;
 /* the light that pushes it away */
 e.ringO.visible=id==='push'&&u<2.6;if(e.ringO.visible){e.ringO.position.copy(mo.position);e.ringO.scale.setScalar(1+u*u*7+u*5);e.ringO.material.uniforms.o.value=1.2*(1-seg(u,.6,2.6))}
 /* Забравата. Before the lights go out it is only a mountain on the horizon */
 const Z=e.zp;let vis=true,go=0,reach=0,both=0,dis=0,ry=0;let s=7;const FZ=END-13.5;
 if(fall){Z.set(-3,-24+seg(u,3.6,8)*9,5);ry=.2;z.eye=seg(u,5.6,7)}
 else if(old&&i<I('rise')){Z.set(-26,-27.5,-120);s=12;z.eye=0;ry=Math.PI+.25}
 else if(id==='rise'){const k=seg(u,.2,6.6);Z.set(mix(-26,-9,k),mix(-27.5,-8,k),mix(-120,-30,k));s=mix(12,7,k);ry=(Math.PI+.25)*(1-seg(u,.5,4.4));z.eye=seg(u,3.6,4.4);both=seg(u,3,6.4)*.25}
 else if(id==='hush'){Z.set(-9,-8,-30);reach=seg(u,.4,2.4)*.7;z.eye=1}
 else if(id==='hop'){Z.set(mix(-9,-6,seg(u,0,2.8)),-8,mix(-30,-20,seg(u,0,2.8)));reach=1;both=.7}
 else if(air){e.near=Math.max(0,e.near-dt*.35);const back=id==='leap'?mix(17,21,u/3.4):21+(nar(e)?6:0)-e.near*7-Math.sin(t*.5)*2;way(d.z-back,Z);Z.y+=-14.5;Z.z=d.z-back;if(id==='leap')Z.lerp(V(-6,-8,-20),1-seg(u,0,2.4));go=1;reach=.75+.25*Math.sin(t*1.1);both=.75-.25*Math.sin(t*1.1);ry=e.dry*.5;z.eye=1}
 else if(end&&i<=I('gone')){const k=on('stand')?cl(e.hk||0):on('push','yes')?1:0,far=id==='push'?seg(u,.1,1.6)*9:id==='yes'?9:id==='give'?mix(9,0,seg(u,0,4)):0;Z.set(-1.5,mix(-12,-9.5,id==='loom'?seg(u,0,3.6):1)-(id==='hit'||id==='wing'?22:0)-far*.35,FZ-far-(id==='loom'?(1-seg(u,0,3.6))*18:0));vis=!on('hit','wing');z.eye=1;
  reach=on('loom')?seg(u,2,4.6)*.35:on('stand')?.45*(1-k*.9):id==='give'?seg(u,2.4,5)*.5:on('no','am')?.5:id==='hand'?mix(.5,1,seg(u,0,3)):on('jump','lose')?1:id==='last'?1-seg(u,0,1)*.45:id==='hurt'?1-seg(u,1.2,3.4):0;both=on('stand')?k*.9:id==='push'?1-seg(u,1.6,4)*.6:id==='hurt'?seg(u,2.6,4.4)*.35:0;
  if(on('hand','jump','lose','last')){const q=id==='hand'?seg(u,0,3.4)*.6:.6;Z.z+=q*4.6;Z.y-=q*3}if(id==='hurt'){Z.z+=2.7*(1-seg(u,1,3));Z.y-=1.8*(1-seg(u,1,3))}dis=id==='gone'?seg(u,.6,3.8):0;ry=.09}
 else vis=false;
 z.o.visible=vis;if(vis){z.reach=ease(z.reach,reach,5);z.both=ease(z.both,both,5);z.U.go.value=ease(z.U.go.value,go,2);z.U.dis.value=dis;z.o.scale.setScalar(s);z.o.position.copy(Z);z.o.rotation.y=ry;z.U.hot.value=e.ml.intensity*.2*(end?1:.3);z.U.hp.value.copy(e.ml.position);z.tick(dt,t)}
 /* what she takes from Искрица runs up into the sleeve: embers, gold and pale */
 if(!e.str){e.str=H.stream();const c=e.str.o.geometry.attributes.color;for(let q=0;q<c.count;q++){const k=rnd(q,3);c.setXYZ(q,mix(2.2,.9,k),mix(.75,1.05,k),mix(.16,1.5,k*k))}c.needsUpdate=true;e.str.o.material.size=.2;e.o.add(e.str.o);e.src=[V(),V(),V()]}e.str.on=on('lose')||(id==='last'&&u<4.8)?1:0;e.src.forEach((q,k)=>q.copy(d).add(P3(q,[0,-2,2][k],-1.2,[0,.8,.8][k]).clone()));e.str.tick(dt,V(Z.x+4,Z.y+13.6,Z.z+6.6),e.src);
 e.fl.visible=i>=I('hurt')&&i<I('name');e.fl.position.y=id==='hurt'?mix(6,.02,seg(u,2.4,5.4)):.02;
 /* the small dragon that is left of her */
 if(e.kid.o.visible){const k=e.kid,up=id==='small'?seg(u,2.6,4.6):1,w=k.S;Object.assign(w,{fold:1,low:mix(1.35,.35,up),neck:mix(-.95,id==='sorry'?-.25:.15,up),turn:id==='small'?.5*(1-up):i>=I('old')?-.1:.12,look:id==='who'?.12:id==='sorry'?-.2:0,tilt:id==='who'?seg(u,2.4,3.4)*.32:id==='sorry'?-.08:0,shut:id==='small'?1-seg(u,1.6,2.4):Math.sin(t*.9)>.985?1:0,heat:.05,jaw:tk?.06+.13*Math.abs(Math.sin(t*10)):.01,tail:.6});k.o.position.copy(d);k.o.rotation.y=e.dry;k.o.updateMatrixWorld(true);k.tick(dt,t,3);k.o.updateMatrixWorld(true);k.head(e.kh)}
 e.room.sat=ease(e.room.sat,i>=I('hurt')?.42:i>=I('huh')?.88:1,1.2);
 /* the air: village lights, wind, ash */
 const T1=e.town.userData.u;T1.t.value=t;T1.k.value=id==='out'?seg(u,3.4,6.2)*.999:i>I('out')?1:0;T1.h.value=X.root().clientHeight*(e.G.R.getPixelRatio?.()||1);e.sky.userData.u.t.value=t;const gg=i>=I('out')||fall?1:0,gv=e.sky.userData.u.g;gv.value=ease(gv.value,gg?i>=I('gone')?.85:.6:0,.7);e.mist.userData.u.t.value=t;
 e.lan.o.visible=old;if(old)e.lan.tick(dt,t,e.wd=(e.wd??1)+((e.wind-(e.wd??1))*Math.min(1,dt*1.4)));e.wind3.x+=dt*(air?.4:.5);e.wind3.y+=dt*.12;e.wind4.y+=dt*1.1;e.wind4.x+=dt*.3;const h=T1.h.value;e.dust.material.uniforms.v.value.copy(e.wind3);e.dust.material.uniforms.h.value=e.spark.material.uniforms.h.value=h;e.spark.material.uniforms.v.value.copy(e.wind4);e.spark.material.uniforms.o.value=(on('stand')?.4+cl(e.hk||0)*1.4:on('push','yes','jump','lose')?1.6:air?.5:on('fire','fly')?.5:0);
 const c=end?V(0,0,END+3):d,L=e.sun;L.target.position.copy(fall?mo.position:c);L.position.copy(L.target.position).add(V(...MOON).normalize().multiplyScalar(70));if(end)L.position.x+=26;e.hemi.intensity=mix(1.5,1.2,i>I('out')?1:0);e.shk=Math.max(0,e.shk-dt*.55)}
/* the chase has its own camera, behind and above them; every blow shakes the picture */
function cam(e,b,u,c){if(b.id==='steer'){{/* the camera takes the same way round the rocks, a moment later */const z=e.zz-(nar(e)?11.5:9.2);let c=0;for(const q of e.tr||[]){if(q[0]>z)break;c=q[1]}for(const [a,q]of ROCKS){const f=1-seg(Math.abs(z-a),4,11);if(f>0&&q*c>-3.4)c=mix(c,-q*3.4,f)}e.cx=c}const p=e.dp,k=seg(u,0,1.6),f=way(e.zz+9),n=nar(e),r=on(e);if(r){/* now and then a look back at what follows */const q=way(e.zz+7);P3(e.P,q.x-e.sx*.6+3,q.y+1,p.z+8.6);P3(e.K,p.x-.6,p.y+2.4,p.z-3);e.fov=62}else{P3(e.P,mix(p.x+1.2,way(e.zz-(n?11.5:9.2)).x-e.cx,k),p.y+(n?4.6:3.7),p.z-(n?11.5:9.2));P3(e.K,mix(p.x,f.x-e.sx*.45,.75),mix(p.y,f.y,.5)+.8,p.z+9);e.fov=66}e.cut=0}
 if(!X.calm()&&e.shk>0){const s=e.shk*.16;e.P.x+=Math.sin(e.t*47)*s;e.P.y+=Math.sin(e.t*53+1)*s;e.K.y+=Math.sin(e.t*41)*s*.8}}
const on=e=>e.zz>97&&e.zz<106||e.zz>204&&e.zz<214;
const scene={own:1,air:1,place:'Нощта на фенерите',get beats(){return BEATS},setup,poses,cam,close,
 black:(e,b)=>{const u=e.u;return b.id==='fall'?Math.max(1-seg(u,.2,1.6),seg(u,7.9,8.3)):b.id==='hour'?1:b.id==='high'?1-seg(u,.1,1.6):b.id==='last'?seg(u,5.8,6.8):b.id==='hurt'?1-seg(u,0,.9):b.id==='gone'?seg(u,4.2,4.7):b.id==='small'?1-seg(u,.1,1.6):b.id==='come'?seg(u,6.4,7):b.id==='name'?1:0},
 light(e,b,P){P.grey=null},/* the colours leave through room.sat */
 tune(){const id=BEATS[e0()?.i]?.id,i=I(id);return i<0?'still':i<2?'still':i<I('out')?'lantern':i<I('rise')?'still':i<I('hop')?'dread':i<I('hit')?'chase':i<I('stand')?'dread':i<I('give')?'stand':i<I('jump')?'dread':i<I('hurt')?'grey':i<I('one')?'lost':'lantern'}};
const e0=()=>H?.cur();
window.nkFall={init(t,x,h){T=t;X=x;H=h;B=window.nkBeasts;return scene},small,dress,undress,cloth,shade,_way:way,_i:I,ROCKS,/* the last battle comes back to this place */kit:{sky,mist,build:(g,q)=>{K=window.nkRock;build(g,q)},town,dust,ringO,END,MOON}};
})();
