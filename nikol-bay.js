/* The icy bay: a place of its own next to the village, where the player sails a small ship under an arch of ice at dusk.
   It is also the test of how good the picture of the game can get. Four parts can be used in other lands:
   SKY (evening colors and northern lights), FOG (mist that lies low on the ground), the water, and the light inside the ice.
   The shapes in assets/bay are made by tools/bay/bake.py; the light of the bay never moves, so the slow part of it is stored in them.
   While it runs, the game loop hands every frame to frame(). window.nkBay */
(()=>{
let T=null,X=null,R=null,css0=0;
const lin=c=>new T.Color(c).convertSRGBToLinear(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},rng=s=>()=>(s=s*16807%2147483647)/2147483647,PI2=Math.PI*2;
const LIGHT=[.46,.34,-.82],V='?v=1',SIZE=512,EDGE=215,touch=()=>matchMedia('(pointer:coarse)').matches;
/* 0 = computer, 1 = good phone, 2 = light, 3 = as light as it gets */
const Q=[{ice:'ice.bin',grid:127,mir:2,sky:[1024,256,40,2],mist:26,chunks:90,flakes:420,det:2},{ice:'ice-lo.bin',grid:63,mir:3,sky:[768,192,26,3],mist:12,chunks:60,flakes:200,det:1},{ice:'ice-lo.bin',grid:63,mir:4,sky:[512,128,20,4],mist:7,chunks:40,flakes:0,det:0},{ice:'ice-lo.bin',grid:47,mir:5,sky:[384,96,16,6],mist:0,chunks:26,flakes:0,det:0}];

/* ---------- pieces of shader that everything in the bay shares ---------- */
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}`;
const SKY=`uniform vec3 uL;uniform sampler2D uAu;
vec3 skyG(vec3 d){float y=max(d.y,0.),k=dot(normalize(d.xz+vec2(1e-5)),normalize(uL.xz))*.5+.5;k=k*k*k;k*=.35+.65*k;
 vec3 h=mix(vec3(.040,.085,.165),vec3(.40,.19,.21),k*.92),m=mix(vec3(.026,.042,.125),vec3(.072,.058,.165),k),z=vec3(.0045,.012,.042);
 vec3 c=mix(h,m,smoothstep(0.,.17,y));c=mix(c,vec3(.014,.026,.088),smoothstep(.10,.40,y));c=mix(c,z,smoothstep(.3,.9,y));
 float g=max(dot(normalize(vec3(d.x,y,d.z)),normalize(vec3(uL.x,.05,uL.z))),0.);return c+vec3(1.,.46,.26)*(pow(g,16.)*.17+pow(g,110.)*.30);}
vec3 aur(vec3 d){return texture2D(uAu,vec2(atan(d.x,d.z)*.1591549+.5,clamp(asin(clamp(d.y,0.,1.))*.6366198,.004,.99))).rgb;}`;
/* mist: thick at the water, thin higher up; it takes the color of the sky behind it */
const FOG=`uniform vec3 uCam;uniform float uFog;
vec3 fogged(vec3 c,vec3 p){vec3 r=p-uCam;float l=length(r);r/=l;float b=.062,e=abs(r.y)<.0008?.0008:r.y,low=.0027*exp(-max(uCam.y,0.)*b)*(1.-exp(-min(l,900.)*e*b))/(e*b),a=1.-exp(-(low+l*.00030)*uFog);
 vec3 s=skyG(normalize(vec3(r.x,.035,r.z)));return mix(c,s*.94+vec3(.002,.008,.012),clamp(a,0.,1.));}`;
const BOAT=`uniform vec3 uBt;uniform float uBk;vec3 warm(vec3 p,vec3 n){vec3 d=uBt-p;float l=length(d);return vec3(1.,.52,.2)*uBk*max(dot(n,d/l)*.75+.25,0.)/(1.+l*l*.012);}`;
/* pow() of a number a hair below zero, at the rim of a triangle, is a black dot that the glow spreads: keep such numbers out */
const END='\ngl_FragColor=max(vec4(0.),min(vec4(60.),gl_FragColor));\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}';

/* ---------- reading the baked shapes ---------- */
async function bin(f){const r=await fetch('assets/bay/'+f+V);if(!r.ok)throw new Error(f+' '+r.status);return r.arrayBuffer()}
function meshes(b){const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)).trim()),O={};let o=4+n;
 for(const h of H){const g=new T.BufferGeometry(),p=new Int16Array(b,o,h.v*4);o+=h.v*8;const q=new Int8Array(b,o,h.v*4);o+=h.v*4;const l=new Uint8Array(b,o,h.v*4);o+=h.v*4;const I=new (h.w===4?Uint32Array:Uint16Array)(b,o,h.t*3);o+=Math.ceil(h.t*3*h.w/4)*4;
  /* points stay small whole numbers; the scale of the object makes meters of them. Four numbers per point keep phones fast */
  const at=(a,s,nr)=>new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a,4),s,0,nr);g.setAttribute('position',at(p,3,false));g.setAttribute('normal',at(q,3,true));g.setAttribute('lit',at(l,3,true));g.setIndex(new T.BufferAttribute(I,1));
  g.boundingBox=new T.Box3(new T.Vector3(...h.lo).divideScalar(h.s),new T.Vector3(...h.hi).divideScalar(h.s));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());O[h.n]={g,s:h.s,p,I,h}}return O}
const pic=f=>new Promise((ok,no)=>new T.TextureLoader().load('assets/bay/'+f+V,t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;ok(t)},undefined,no));

/* where the ice stands: piece, x, z, turn, size. The baked light allows only small turns */
const ICE=[['arch',26,-46,.1,1.18],['tower',-86,-128,.25,1.25],['table',-128,-34,-.3,1.05],['fin',104,38,.35,.95],['table',122,-128,.2,1.3],['fin',-58,-196,-.4,1.2],['fin',-158,112,.5,1],['tower',52,-206,-.3,1],['table',36,132,-.2,.8],
 ['tower',-236,-206,.3,1.8],['table',-272,-60,.3,1.7],['tower',250,-216,-.5,2.1],['arch',-60,-355,-.35,1.5],['table',130,-370,.1,2.2],['fin',292,-20,.2,1.9],['table',-215,205,-.5,1.8],['fin',170,250,.4,2]];
const PEAKS=[[-560,-880,.35,1500,330],[330,-1050,2.9,1650,385],[1080,-330,1.35,1500,300],[-1150,120,4.4,1500,290],[-250,1150,3.4,1700,300],[900,850,.4,1600,280]];

async function make(ren,q=0){const o=Q[q],S=new T.Scene(),own=[],keep=t=>(own.push(t),t),tick=[],r=rng(4211);
 const [ib,il,ti,tw,tp,pb]=await Promise.all([bin(o.ice),q?null:bin('ice-lo.bin'),pic('ice.webp'),pic('water.webp'),pic('peaks.webp'),bin('peaks.bin')]);[ti,tw,tp].forEach(keep);const M=meshes(ib),ML=il?meshes(il):M,K=new Uint16Array(pb),kn=Math.round(Math.sqrt(K.length));
 const hf=ren.capabilities.isWebGL2&&(ren.extensions.has('EXT_color_buffer_float')||ren.extensions.has('EXT_color_buffer_half_float'))?T.HalfFloatType:T.UnsignedByteType;
 const auT=keep(new T.WebGLRenderTarget(o.sky[0],o.sky[1],{minFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,type:hf,depthBuffer:false,stencilBuffer:false}));
 const U={uL:{value:new T.Vector3(...LIGHT).normalize()},uAu:{value:auT.texture},uCam:{value:new T.Vector3()},uFog:{value:1},uT:{value:0},uCut:{value:-99},uBt:{value:new T.Vector3()},uBk:{value:5},uIce:{value:ti},uAo:{value:new T.Vector2(4,9)}};
 const mat=(v,f,u={},x={})=>{const m=new T.ShaderMaterial(Object.assign({uniforms:Object.assign({},U,u),vertexShader:v,fragmentShader:f},x));own.push(m);return m};
 const add=(g,m,mir,K=T.Mesh)=>{const a=new K(g,m);if(mir===2)a.layers.set(1);else if(mir)a.layers.enable(1);S.add(a);return a};

 /* ---------- northern lights, painted once in a while on a small picture of the whole sky ---------- */
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat('varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',`varying vec2 v;uniform float uT;uniform vec2 uAo;${NOISE}
 float band(vec2 p,out float s){float w=n2(p*.42+vec2(uT*.018,3.))*2.3+n2(p*1.05-uT*.02)*.62;s=p.x+w*.55;float q=p.y*.62+w+uT*.006;q=abs(fract(q*.36)-.5)*2.;return smoothstep(.17,0.,q)+.16*smoothstep(.62,0.,q);}
 void main(){float az=(v.x-.5)*6.2831853,el=v.y*1.5707963;vec3 d=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));vec3 c=vec3(0.);float j=h2(gl_FragCoord.xy*.37);
  if(d.y>.02){for(int i=0;i<N;i++){float k=(float(i)+j)/float(N),h=1.+k*k*1.5;vec2 p=d.xz/(d.y+.10)*h*1.05+uAo;float s,b=band(p,s);if(b>.004){
    float ray=.45+.55*n2(vec2(s*7.,uT*.10))+.35*n2(vec2(s*23.,uT*.16)),on=smoothstep(.30,.72,n2(p*.27+vec2(uT*.008,9.)));
    vec3 col=mix(vec3(.10,1.,.50),vec3(.12,.62,.72),smoothstep(.12,.45,k));col=mix(col,vec3(.52,.20,.86),smoothstep(.38,.95,k));
    c+=col*b*ray*on*exp(-k*2.5)*smoothstep(0.,.05,k);}}
   c*=6.2/float(N)*smoothstep(.02,.20,d.y)*(1.-smoothstep(.86,1.,d.y)*.7);}
  gl_FragColor=vec4(c,1.);}`,{},{defines:{N:o.sky[2]},depthTest:false,depthWrite:false,toneMapped:false}));quad.frustumCulled=false;const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);qs.add(quad);own.push(quad.geometry);
 let auN=0;const aurora=()=>{if(auN++%o.sky[3])return;const t=ren.getRenderTarget();ren.setRenderTarget(auT);ren.render(qs,qc);ren.setRenderTarget(t)};

 /* ---------- the sky ---------- */
 const skyG=new T.SphereGeometry(100,32,24),sky=add(skyG,mat('varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',`varying vec3 v;uniform float uT;${NOISE}${SKY}
 float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 void main(){vec3 d=normalize(v),c=skyG(d);vec3 a=aur(d);
  if(d.y>.03){vec3 p=d*190.,i=floor(p);float s=h3(i);if(s>.9935){vec3 f=fract(p)-.5;float b=(s-.9935)/.0065;c+=mix(vec3(.7,.82,1.),vec3(1.,.86,.7),fract(b*7.))*smoothstep(.30,.02,length(f))*(.25+b*b*2.2)*smoothstep(.06,.5,d.y)*(.75+.25*sin(uT*(1.+b*3.)+b*90.));}}
  float cl=n2(vec2(atan(d.x,d.z)*5.,d.y*34.)+uT*.004)*.6+n2(vec2(atan(d.x,d.z)*13.,d.y*80.))*.4;cl=smoothstep(.52,.86,cl)*smoothstep(.015,.07,d.y)*smoothstep(.30,.10,d.y);c=mix(c,skyG(normalize(vec3(d.x,.02,d.z)))*.95,cl*.55);
  c+=a*(1.-cl*.6);gl_FragColor=vec4(c,1.);${END}`,{},{side:T.BackSide,depthWrite:false}),1);sky.frustumCulled=false;sky.renderOrder=5/* last of the solid things: only where nothing hides it */;own.push(skyG);

 /* ---------- mountains ---------- */
 {const n=o.grid,P=new Float32Array((n+1)**2*3),W=new Float32Array((n+1)**2*2),I=[],hz=(u,v)=>{const x=u*(kn-1),y=v*(kn-1),i=Math.min(kn-2,x|0),j=Math.min(kn-2,y|0),a=x-i,b=y-j;return ((K[j*kn+i]*(1-a)+K[j*kn+i+1]*a)*(1-b)+(K[j*kn+kn+i]*(1-a)+K[j*kn+kn+i+1]*a)*b)/65535};
  for(let j=0,k=0;j<=n;j++)for(let i=0;i<=n;i++,k++){const u=i/n,v=j/n;P.set([u-.5,hz(u,v),v-.5],k*3);W.set([u,1-v],k*2)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,m=Math.max(P[a*3+1],P[a*3+4],P[(a+n+1)*3+1],P[(a+n+2)*3+1]);if(m>.012)I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(W,2));g.setIndex(I);own.push(g);
  const m=mat('varying vec3 p;varying vec2 v;varying vec3 a,b;varying float h;void main(){v=uv;h=position.y;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;a=normalize(modelMatrix[0].xyz);b=normalize(modelMatrix[2].xyz);gl_Position=projectionMatrix*viewMatrix*w;}',`varying vec3 p;varying vec2 v;varying vec3 a,b;varying float h;uniform sampler2D uPk,uIce;${SKY}${FOG}
  void main(){if(p.y<0.)discard;vec3 t=texture2D(uPk,v).rgb,e=texture2D(uIce,v*9.).rgb*2.-1.;vec2 s=(t.xy*2.-1.)+e.xy*.16;vec3 n=normalize(a*s.x+b*s.y+vec3(0.,sqrt(max(.04,1.-dot(s,s))),0.));
   float sn=smoothstep(.50,.74,n.y+e.z*.05+(t.b-.5)*.5+h*.10);vec3 al=mix(vec3(.040,.042,.062),vec3(.66,.72,.86),sn);
   vec3 l=mix(vec3(.05,.07,.15),vec3(.12,.16,.34),n.y*.5+.5)*(.35+t.b)+vec3(.95,.44,.38)*max(dot(n,normalize(uL+vec3(0.,.05,0.))),0.)*(.4+t.b)+vec3(.02,.10,.065)*n.y;
   gl_FragColor=vec4(fogged(al*l,p),1.);${END}`,{uPk:{value:tp}});
  PEAKS.forEach(([x,z,ry,s,h])=>{const k=add(g,m,1);k.position.set(x,-6,z);k.rotation.y=ry;k.scale.set(s,h,s)})}

 /* ---------- ice: blue inside, light comes through where it is thin, snow lies on top ---------- */
 const iceV=`attribute vec3 lit;varying vec3 p,n,a,q;uniform float uT;void main(){vec4 l=vec4(position,1.);vec3 k=normal;
  #ifdef USE_INSTANCING
  l=instanceMatrix*l;k=mat3(instanceMatrix)*k;
  #endif
  vec4 w=modelMatrix*l;
  #ifdef USE_INSTANCING
  w.y+=sin(uT*.8+w.x*.7+w.z*1.3)*.09;
  #endif
  p=w.xyz;q=l.xyz*length(modelMatrix[0].xyz);n=normalize(mat3(modelMatrix)*k);a=lit;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const iceF=`varying vec3 p,n,a,q;uniform sampler2D uIce;uniform float uCut,uT;${SKY}${FOG}${BOAT}
 void main(){if(p.y<uCut)discard;vec3 g=normalize(n),v=normalize(p-uCam),w=abs(g);w=pow(w,vec3(4.));w/=w.x+w.y+w.z;float far=length(p-uCam);
  vec3 x=texture2D(uIce,q.zy*.047).xyz*2.-1.,y=texture2D(uIce,q.xz*.047).xyz*2.-1.,z=texture2D(uIce,q.xy*.047).xyz*2.-1.;vec3 b=vec3(0.,x.y,x.x)*w.x+vec3(y.x,0.,y.y)*w.y+vec3(z.x,z.y,0.)*w.z;float cr=dot(vec3(x.z,y.z,z.z),w)*.5+.5;
  #if DET>0
  float nr=smoothstep(130.,20.,far);x=texture2D(uIce,q.zy*.21).xyz*2.-1.;y=texture2D(uIce,q.xz*.21).xyz*2.-1.;z=texture2D(uIce,q.xy*.21).xyz*2.-1.;b+=(vec3(0.,x.y,x.x)*w.x+vec3(y.x,0.,y.y)*w.y+vec3(z.x,z.y,0.)*w.z)*.55*nr;
  #endif
  vec3 m=normalize(g+b*.62);
  /* layers of old snow, pressed into ice; dark clear bands between them */
  float t=q.y+q.x*.13+q.z*.07+texture2D(uIce,q.xz*.0021).x*4.,s1=texture2D(uIce,vec2(t*.021,.31)).x,s2=texture2D(uIce,vec2(t*.083,.77)).y,ban=smoothstep(.36,.68,s1*.72+s2*.28);
  float in1=0.;
  #if DET>1
  /* cracks deep inside: the same picture once more, looked at through the surface */
  vec3 rf=refract(v,m,.76)*2.6,u=q+rf;in1=(texture2D(uIce,u.zy*.03).z*w.x+texture2D(uIce,u.xz*.03).z*w.y+texture2D(uIce,u.xy*.03).z*w.z);in1=smoothstep(.12,.75,in1);
  #endif
  float up=smoothstep(.42,.80,m.y+(cr-.5)*-.12+(a.x-.6)*.22),ao=a.x*a.x*.6+a.x*.4,thin=clamp(a.y,0.,1.);
  vec3 al=mix(vec3(.012,.125,.29),vec3(.12,.37,.58),(ban*.62+.12)*(.45+.75*texture2D(uIce,q.xy*.004+q.z*.003).y));al=mix(al,vec3(.55,.76,.90),cr*.16+in1*.12);al=mix(al,vec3(.72,.80,.93),up);
  float wet=smoothstep(2.3,.3,p.y+b.x*.5);al*=1.-wet*.45;
  vec3 am=mix(vec3(.050,.115,.25),vec3(.12,.20,.40),m.y*.5+.5)*(.15+1.0*ao)+vec3(.02,.13,.09)*max(m.y,0.)*ao;
  /* the evening light: straight on the surface, and through the ice */
  float dl=max(dot(m,uL),0.)*a.z;vec3 c=al*(am+vec3(1.15,.66,.60)*dl);
  float bk=pow(max(dot(v,uL)*.5+.5,0.),3.);c+=(vec3(.004,.23,.50)*pow(thin,1.7)*(.6+1.1*bk)+vec3(.30,.38,.42)*pow(thin,4.)*(.25+bk))*(1.-up*.55)*(.72+.45*ban-cr*.12+in1*.16)*.95;
  c+=vec3(.004,.034,.080)*(1.-up)*(.5+.5*ban)*(1.15-ao*.5);
  c+=vec3(.0,.13,.16)*smoothstep(4.,0.,p.y)*(1.-up)*(.35+.65*ao);
  c+=al*warm(p,m);
  vec3 rr=reflect(v,m);float f=.035+.965*pow(1.-clamp(dot(-v,m),0.,1.),5.);rr.y=abs(rr.y);c+=(skyG(rr)+aur(rr)*.8)*f*(.55+.45*wet)*(1.-up*.8)*ao*.9;
  c+=vec3(1.,.75,.62)*pow(max(dot(rr,uL),0.),140.)*a.z*.9*(1.-up);
  #if DET>0
  float sp=texture2D(uIce,q.xz*.9+q.y*.7).x*texture2D(uIce,q.zy*1.3+v.xy).y;c+=vec3(.8,.9,1.)*smoothstep(.50,.62,sp)*up*nr*.5;
  #endif
  gl_FragColor=vec4(fogged(c,p),1.);${END}`;
 const iceM=mat(iceV,iceF,{},{defines:{DET:o.det}}),pos=[],fine=[];
 for(const [k,x,z,ry,s] of ICE){const far=Math.hypot(x,z)>150,m=far?ML[k]:M[k],b=add(m.g,iceM,m===ML[k]?1:0);b.position.set(x,k==='arch'?0:-.4,z);b.rotation.y=ry;b.scale.setScalar(m.s*s);b.updateMatrixWorld();pos.push([ML[k],b]);if(m!==ML[k])fine.push([b,m,ML[k],s]);/* the mirror in the water shows a simpler shape */if(m!==ML[k]){const c=add(ML[k].g,iceM,2);c.position.copy(b.position);c.rotation.copy(b.rotation);c.scale.setScalar(ML[k].s*s);c.updateMatrixWorld();pos[pos.length-1][1]=c}}for(const k in M)own.push(M[k].g,ML[k].g);

 /* ---------- a map of the ice seen from above: foam, the glow under water and where the ship can't go ---------- */
 const cv=document.createElement('canvas');cv.width=cv.height=SIZE;const cx=cv.getContext('2d',{willReadFrequently:true});cx.fillStyle='#000';cx.fillRect(0,0,SIZE,SIZE);cx.fillStyle=cx.strokeStyle='#fff';cx.lineWidth=.6;{const v=new T.Vector3();
 for(const [m,b] of pos){if(Math.hypot(b.position.x,b.position.z)>380)continue;const n=m.h.v,A=new Float32Array(n*3);for(let i=0;i<n;i++){v.set(m.p[i*4],m.p[i*4+1],m.p[i*4+2]).applyMatrix4(b.matrixWorld);A.set([v.x+SIZE/2,v.y,v.z+SIZE/2],i*3)}cx.beginPath();for(let i=0;i<m.I.length;i+=3){const a=m.I[i]*3,c=m.I[i+1]*3,d=m.I[i+2]*3;if(Math.min(A[a+1],A[c+1],A[d+1])>1.4)continue;cx.moveTo(A[a],A[a+2]);cx.lineTo(A[c],A[c+2]);cx.lineTo(A[d],A[d+2]);cx.closePath()}cx.fill('nonzero');cx.stroke()}}
 const raw=cx.getImageData(0,0,SIZE,SIZE).data,F0=new Float32Array(SIZE*SIZE);for(let i=0;i<F0.length;i++)F0[i]=raw[i*4]>90?1:0;
 const soft=(a,w)=>{let s=a;for(let k=0;k<3;k++)for(const [st,ln] of[[1,SIZE],[SIZE,1]]){const d=new Float32Array(a.length);for(let l=0;l<SIZE;l++){let c=0;const o=l*ln;for(let i=-w;i<SIZE;i++){if(i+w<SIZE)c+=s[o+(i+w)*st];if(i-w-1>=0)c-=s[o+(i-w-1)*st];if(i>=0)d[o+i*st]=c/(2*w+1)}}s=d}return s};
 const near=soft(F0,1),mid=soft(F0,3),wide=soft(F0,9),D=new Uint8Array(SIZE*SIZE*4);for(let i=0;i<F0.length;i++)D.set([near[i]*255,mid[i]*255,wide[i]*255,255],i*4);const map=keep(new T.DataTexture(D,SIZE,SIZE,T.RGBAFormat));map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
 const wall=(x,z)=>{const u=clamp(x+SIZE/2-.5,0,SIZE-1.01),v=clamp(z+SIZE/2-.5,0,SIZE-1.01),i=u|0,j=v|0,a=u-i,b=v-j,k=j*SIZE+i;return (mid[k]*(1-a)+mid[k+1]*a)*(1-b)+(mid[k+SIZE]*(1-a)+mid[k+SIZE+1]*a)*b};

 /* ---------- small pieces that drift ---------- */
 {const m=ML.chunk,im=new T.InstancedMesh(m.g,iceM,o.chunks),e=new T.Object3D();let i=0;for(let t=0;i<o.chunks&&t<4000;t++){const a=r()*PI2,d=22+Math.sqrt(r())*200,x=Math.cos(a)*d,z=Math.sin(a)*d+10,w=wide[(Math.round(z+SIZE/2))*SIZE+Math.round(x+SIZE/2)]||0;if(wall(x,z)>.02||r()>.10+w*5||Math.abs(x-26)<16&&z>-100||Math.hypot(x+84,z-78)<34)continue;const s=.18+Math.pow(r(),3)*1.0;e.position.set(x,-.25*s,z);e.rotation.set((r()-.5)*.3,r()*PI2,(r()-.5)*.3);e.scale.setScalar(m.s*s);e.updateMatrix();im.setMatrixAt(i++,e.matrix)}im.count=i;im.frustumCulled=false;im.layers.enable(1);S.add(im)}

 /* ---------- water ---------- */
 const mir=window.nkRFx.mirror(ren),wu={uW:{value:tw},uMap:{value:map},rfT:mir.u.rfT,rfM:mir.u.rfM,uBf:{value:new T.Vector4(0,0,0,1)},uBv:{value:0}};own.push(mir);
 {const N=48,P=[0,0,0],I=[],rs=[];for(let i=0;i<40;i++)rs.push(3*Math.pow(1.2,i));rs.push(6000);rs.forEach(d=>{for(let k=0;k<N;k++){const a=k/N*PI2;P.push(Math.cos(a)*d,0,Math.sin(a)*d)}});for(let k=0;k<N;k++)I.push(0,1+(k+1)%N,1+k);for(let i=0;i<rs.length-1;i++)for(let k=0;k<N;k++){const a=1+i*N+k,b=1+i*N+(k+1)%N;I.push(a,b,a+N,b,b+N,a+N)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);own.push(g);
  const w=add(g,mat('varying vec3 p;varying vec4 s;uniform vec3 uCam;uniform mat4 rfM;void main(){p=position+vec3(uCam.x,0.,uCam.z);s=rfM*vec4(p,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',`varying vec3 p;varying vec4 s;uniform sampler2D uW,uMap,rfT,uIce;uniform float uT,uBv;uniform vec4 uBf;${NOISE}${SKY}${FOG}${BOAT}
  void main(){vec3 v=p-uCam;float l=length(v);v/=l;vec2 q=p.xz;
   vec3 a=texture2D(uW,q*.0125+vec2(uT*.0040,uT*.0016)).xyz*2.-1.,b=texture2D(uW,q.yx*.043+vec2(-uT*.010,uT*.007)).xyz*2.-1.,c=texture2D(uW,q*.137+vec2(uT*.021,-uT*.026)).xyz*2.-1.;
   float calm=.45+.75*n2(q*.017+uT*.01),k=1./(1.+l*.0042);vec2 n=(a.xy*.42+b.xy*.40+c.xy*.30/(1.+l*.022))*calm;
   /* the waves of the ship: two arms that open behind it */
   vec2 r=q-uBf.xy,fw=uBf.zw,rt=vec2(-fw.y,fw.x);float bh=-dot(r,fw)+11.,sd=dot(r,rt),arm=abs(sd)-1.6-bh*.30,en=bh>0.?exp(-arm*arm/(1.5+bh*.20))*exp(-bh*.013)*uBv:0.;n+=rt*sign(sd)*sin(arm*1.55+.6)*en*1.05;
   float inn=bh>12.?smoothstep(1.,-3.,arm)*exp(-bh*.02)*uBv:0.;n*=1.-inn*.35;
   vec3 N=normalize(vec3(n.x*.17,1.,n.y*.17));vec2 inM=q/${SIZE}.+.5;vec3 M=inM.x>0.&&inM.x<1.&&inM.y>0.&&inM.y<1.?texture2D(uMap,inM+n*.0016).rgb:vec3(0.);
   vec2 u=s.xy/s.w,e=n*k*vec2(.026,.075);vec3 rf=texture2D(rfT,u+e).rgb*.4+texture2D(rfT,u+e*1.7+vec2(0.,.004)).rgb*.3+texture2D(rfT,u+e*.45-vec2(0.,.004)).rgb*.3;
   float f=.022+.978*pow(1.-clamp(dot(-v,N),0.,1.),5.);f=mix(f,min(f*1.35+.05,1.),.8);
   vec3 deep=vec3(.0018,.012,.030)+vec3(.002,.011,.014)*(b.z*.5+.5);
   /* ice goes on under the water and shines through it */
   deep+=vec3(.012,.30,.36)*M.b*M.b*1.5+vec3(.02,.42,.46)*M.g*.42;
   vec3 o=deep*(1.-f)+rf*f*.96;
   vec3 h=reflect(v,normalize(vec3(n.x*.42,1.,n.y*.42)));o+=vec3(1.,.55,.38)*pow(max(dot(h,normalize(vec3(uL.x,.13,uL.z))),0.),190.)*1.1*k;
   o+=warm(p,vec3(0.,1.,0.))*vec3(.010,.012,.012);
   float fo=texture2D(uIce,q*.11+n*.05+uT*.006).x*.55+texture2D(uIce,q*.31-n*.06).y*.45,ed=smoothstep(.10,.55,M.r)*(.55+.45*sin(uT*.7+q.x*.21+q.y*.17));o=mix(o,vec3(.19,.29,.38),clamp(smoothstep(.46,.70,fo+ed*.26)*smoothstep(.03,.34,M.r)*.75,0.,1.));
   gl_FragColor=vec4(fogged(o,p),1.);${END}`,wu));w.frustumCulled=false;w.renderOrder=-1}

 /* ---------- the white water behind the ship ---------- */
 const WN=90,wP=new Float32Array(WN*6),wA=new Float32Array(WN*4),wG=new T.BufferGeometry(),tr=[];wG.setAttribute('position',new T.BufferAttribute(wP,3));wG.setAttribute('k',new T.BufferAttribute(wA,2));{const I=[];for(let i=0;i<WN-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}wG.setIndex(I)}own.push(wG);
 const wake=add(wG,mat('attribute vec2 k;varying vec2 v;varying vec3 p;void main(){v=k;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',`varying vec2 v;varying vec3 p;uniform sampler2D uIce;uniform float uT,uBv;${SKY}${FOG}${BOAT}
  void main(){float a=v.x,s=abs(v.y),t=texture2D(uIce,p.xz*.10+uT*.004).x*.5+texture2D(uIce,p.xz*.33).y*.5,e=smoothstep(1.,.35,s+(t-.5)*.7);float edge=smoothstep(.35,.85,s)*.24,f=smoothstep(.46+a*.36,.78+a*.26,t+edge+(1.-a)*.13)*e*pow(max(1.-a,0.),1.5)*smoothstep(0.,.03,a+.012);
  vec3 c=vec3(.21,.29,.40)+warm(p,vec3(0.,1.,0.))*.35;gl_FragColor=vec4(fogged(c,p),f*.80*uBv);${END}`,{uBv:wu.uBv},{transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));wake.frustumCulled=false;wake.renderOrder=1;

 /* ---------- mist that hangs over the water, in soft sheets ---------- */
 if(o.mist){const g=new T.InstancedBufferGeometry(),A=[];g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);for(let i=0;i<o.mist;i++){const c=ICE[i%ICE.length],a=r()*PI2,d=22+r()*30;A.push(c[1]+Math.cos(a)*d,c[2]+Math.sin(a)*d,34+r()*40,r()*50)}g.setAttribute('m',new T.InstancedBufferAttribute(new Float32Array(A),4));g.instanceCount=o.mist;own.push(g);
  const f=add(g,mat('attribute vec4 m;varying vec2 v;varying float s,l;varying vec3 p;uniform float uT;uniform vec3 uCam;void main(){v=position.xy;s=m.w;vec2 c=m.xy+vec2(sin(uT*.013+m.w)*22.,cos(uT*.010+m.w*2.)*12.);vec2 d=normalize(c-uCam.xz);p=vec3(c.x-d.y*position.x*m.z,position.y*m.z*.30-.4,c.y+d.x*position.x*m.z);l=length(c-uCam.xz);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',`varying vec2 v;varying float s,l;varying vec3 p;uniform float uT;${NOISE}${SKY}uniform vec3 uCam;
   void main(){float e=(1.-v.x*v.x);e*=e;float t=n2(vec2(v.x*2.6+s+uT*.03,v.y*2.2-uT*.012))*.65+n2(vec2(v.x*7.+s*2.-uT*.04,v.y*5.))*.35,h=smoothstep(0.,.10,v.y)*pow(max(1.-v.y,0.),1.6),a=e*h*smoothstep(.22,.85,t)*smoothstep(12.,60.,l)*.60;vec3 d=normalize(p-uCam);gl_FragColor=vec4(skyG(normalize(vec3(d.x,.05,d.z)))*1.05+vec3(.012,.03,.04),a);${END}`,{},{transparent:true,depthWrite:false,side:T.DoubleSide}));f.frustumCulled=false;f.renderOrder=3}
 /* ---------- a few dry snowflakes ---------- */
 if(o.flakes){const g=new T.BufferGeometry(),A=new Float32Array(o.flakes*3);for(let i=0;i<A.length;i++)A[i]=r();g.setAttribute('position',new T.BufferAttribute(A,3));own.push(g);const f=add(g,mat('uniform float uT,uH;uniform vec3 uCam;varying float a;void main(){vec3 b=vec3(46.,26.,46.),q=position*b+vec3(-.7,-.8,.4)*uT*(.6+position.x*.7);q.x+=sin(uT*.7+position.y*40.)*.7;q=mod(q-uCam,b)-b*.5;vec4 m=viewMatrix*vec4(q+uCam,1.);a=smoothstep(23.,12.,length(q))*smoothstep(1.,4.,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=max(1.,(.035+position.z*.05)*uH/-m.z);}','varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.62,.74,.95),a*smoothstep(.5,.1,d)*.6);'+END,{uH:{value:800}},{transparent:true,depthWrite:false}),0,T.Points);f.frustumCulled=false;f.renderOrder=4;tick.push(()=>{f.material.uniforms.uH.value=ren.domElement.height*.9})}

 /* ---------- light for the ship and the hero ---------- */
 const li=[new T.HemisphereLight(lin('#8fa9e6'),lin('#2c4a68'),.42),new T.DirectionalLight(lin('#ffb59a'),1.0),new T.DirectionalLight(lin('#7f9fe0'),.36)];li[1].position.copy(U.uL.value).multiplyScalar(100);li[2].position.set(-40,50,70);li.forEach(l=>{l.layers.enable(1);S.add(l)});
 S.fog=new T.Fog(lin('#6d6a94'),120,1400);aurora();{const s=new T.Scene(),k=new T.Mesh(skyG,sky.material);k.frustumCulled=false;s.add(k);const p=new T.PMREMGenerator(ren),t=ren.getRenderTarget();try{const e=p.fromScene(s,.02,.1,300);own.push(e);S.environment=e.texture}catch(e){console.warn(e)}p.dispose();ren.setRenderTarget(t)}
 const post=window.nkRFx.post(ren,q>0);if(post)own.push(post);
 let div=o.mir,skip=0;
 return {S,U,wall,post,q,o,set(k,d,every,lite){if(post)post.k=k;div=o.mir+d;skip=every;for(const [b,m,l,s] of fine){const x=lite?l:m;if(b.geometry!==x.g){b.geometry=x.g;b.scale.setScalar(x.s*s);b.updateMatrixWorld()}}},
  trail(x,z,w,dt,on){for(const t of tr)t[3]+=dt;const l=tr[0];if(on&&(!l||Math.hypot(l[0]-x,l[1]-z)>1.1))tr.unshift([x,z,0,0]);if(tr.length>WN)tr.pop();const n=tr.length;for(let i=0;i<WN;i++){const t=tr[Math.min(i,n-1)]||[x,z,0,9],a=tr[Math.max(0,Math.min(i,n-1)-1)]||t,b=tr[Math.min(n-1,i+1)]||t;let dx=a[0]-b[0],dz=a[1]-b[1];const m=Math.hypot(dx,dz)||1;dx/=m;dz/=m;const g=clamp(t[3]/15,0,1),h=w*(.8+g*2.6),ag=i>=n-1?1:Math.max(g,i/(WN-1));wP.set([t[0]-dz*h,.05,t[1]+dx*h,t[0]+dz*h,.05,t[1]-dx*h],i*6);wA.set([ag,-1,ag,1],i*4)}wG.attributes.position.needsUpdate=wG.attributes.k.needsUpdate=true},
  boat(x,z,fx,fz,v){wu.uBf.value.set(x,z,fx,fz);wu.uBv.value=v},
  draw(cam,t){U.uT.value=t%4000;U.uCam.value.setFromMatrixPosition(cam.matrixWorld);for(const f of tick)f();aurora();if(!(skip&&auN%2)){U.uCut.value=0;mir.draw(S,cam,0,1,div);U.uCut.value=-99}
   if(post)post.render(S,cam,{q,dir:U.uL.value,ex:1.3,sat:1.06,g:{sh:[.000,.006,.020],hi:[.012,.004,-.004],con:.30,vig:.62,bl:.42}});else{ren.setRenderTarget(null);ren.render(S,cam)}},
  dispose(){own.forEach(x=>x.dispose?.())}}}

/* ---------- the ship: a small wooden and steel explorer, with lamps from mast to bow ---------- */
function ship(){const g=new T.Group(),L=[[],[],[],[]];/* painted, shiny, lamps, under water */
 const put=(k,ge,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{ge=ge.index?ge.toNonIndexed():ge;ge.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));const n=ge.attributes.position.count,a=new Float32Array(n*3),q=c.isColor?c:lin(c);for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3);ge.setAttribute('color',new T.BufferAttribute(a,3));L[k].push(ge)};
 const rb=(w,h,d,r=.12)=>{const s=new T.Shape(),x=w/2-r,y=d/2-r;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();const e=new T.ExtrudeGeometry(s,{depth:h-r*2,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:4});e.rotateX(-Math.PI/2);e.translate(0,r,0);return e};
 const tube=(p,r,s=24)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),s,r,6),glow=(c,k)=>lin(c).multiplyScalar(k);
 /* hull: ribs from stern to bow, each from the keel up to the rail */
 const zs=Array.from({length:41},(_,i)=>-7.6+i/40*16.2),beam=z=>{const t=(z+7.6)/16.2;return 2.35*Math.pow(clamp(1-Math.pow(clamp((t-.42)/.58,0,1),2.3),0,1),.8)*(t<.2?.84+.16*ss(0,.2,t):1)},deck=z=>1.25+.0*z+1.25*Math.pow(clamp((z+1)/9.6,0,1),2)+.3*Math.pow(clamp((-z-3)/4.6,0,1),2),rail=z=>deck(z)+.62+.25*ss(4,8,z);
 const X0=(z,y)=>{const b=beam(z),d=rail(z),t=clamp((y+1.1)/(d+1.1),0,1),fl=ss(2,8.6,z);return b*Math.pow(Math.sin(Math.min(1,t*1.12+.02)*Math.PI/2),.42+fl*1.1)*(1+.0*t)},rake=(z,y)=>z+ss(5,8.6,z)*(y-1)*.42;
 const skin=(y0,y1,n,k,c)=>{const P=[],I=[],m=n+1;for(const s of[-1,1]){const o=P.length/3;zs.forEach(z=>{const a=y0(z),b=y1(z);for(let i=0;i<=n;i++){const y=a+(b-a)*i/n;P.push(s*X0(z,y),y,rake(z,y))}});for(let j=0;j<zs.length-1;j++)for(let i=0;i<n;i++){const a=o+j*m+i;s>0?I.push(a,a+1,a+m,a+1,a+m+1,a+m):I.push(a,a+m,a+1,a+1,a+m,a+m+1)}}const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setIndex(I);e.computeVertexNormals();e.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));put(k,e,c)};
 const f=v=>()=>v;skin(f(-1.1),f(.02),5,3,'#7a2620');skin(f(.02),f(.30),2,1,'#8a2b24');skin(f(.30),f(.42),1,1,'#e9e4d6');skin(f(.42),z=>rail(z)-.34,6,1,'#0f2440');skin(z=>rail(z)-.34,z=>rail(z)-.22,1,1,'#d9a441');skin(z=>rail(z)-.22,rail,1,1,'#0f2440');
 {/* transom, deck, inside of the rail, wooden handrail */const z=zs[0],s=new T.Shape(),n=12;s.moveTo(0,-1.1);for(let i=0;i<=n;i++){const y=-1.1+(rail(z)+1.1)*i/n;s.lineTo(X0(z,y),y)}for(let i=n;i>=0;i--){const y=-1.1+(rail(z)+1.1)*i/n;s.lineTo(-X0(z,y),y)}const e=new T.ShapeGeometry(s);e.rotateY(Math.PI);put(1,e,'#0f2440',0,0,z);
  const P=[],W=[],I=[],J=[];zs.forEach((z,j)=>{const y=deck(z),x=X0(z,y)-.02,q=rake(z,y),t=X0(z,rail(z))-.07,u=rake(z,rail(z));P.push(-x,y,q,x,y,q);W.push(-x+.02,y,q,-t,rail(z),u,x-.02,y,q,t,rail(z),u);if(j){const a=j*2-2,b=j*4-4;I.push(a,a+2,a+1,a+1,a+2,a+3);J.push(b,b+1,b+4,b+1,b+5,b+4,b+2,b+6,b+3,b+3,b+6,b+7)}});for(const [A,B,c] of[[P,I,'#9a6a3c'],[W,J,'#dcd6c6']]){const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(A,3));e.setIndex(B);e.computeVertexNormals();if(c==='#9a6a3c')e.attributes.normal.array.forEach((_,i,a)=>a[i]=i%3===1?1:0);e.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(A.length/3*2),2));put(0,e,c)}
  for(let i=-6;i<=6;i++){const x=i*.34,p=zs.filter(z=>X0(z,deck(z))>Math.abs(x)+.05).map(z=>[x,deck(z)+.012,rake(z,deck(z))]);if(p.length>3){const e=new T.BoxGeometry(.025,.012,p[p.length-1][2]-p[0][2]);const q=e.attributes.position;put(0,tube([p[0],p[p.length>>1],p[p.length-1]],.013,20),'#5d3d20')}}
  for(const s of[-1,1]){put(0,tube(zs.map(z=>[s*(X0(z,rail(z))-.02),rail(z)+.03,rake(z,rail(z))]),.085,60),'#7b4a22');for(let i=2;i<zs.length-3;i+=3){const z=zs[i],y=rail(z);put(1,new T.CylinderGeometry(.022,.022,.55,5),'#d8dde4',s*(X0(z,y)-.05),y+.3,rake(z,y))}for(const h of[.3,.56])put(1,tube(zs.slice(2,-3).map(z=>[s*(X0(z,rail(z))-.05),rail(z)+h,rake(z,rail(z))]),.02,50),'#d8dde4')}}
 /* portholes */
 for(const s of[-1,1])for(let i=0;i<8;i++){const z=-5.4+i*1.35,y=deck(z)-.16,x=s*(X0(z,y)+.015);put(1,new T.TorusGeometry(.15,.035,6,16),'#d9a441',x,y,z,0,Math.PI/2);put(2,new T.CircleGeometry(.14,16),glow('#ff9a3a',1.7),x+s*.012,y,z,0,s*Math.PI/2)}
 /* a window: warm glass with a darker frame and a cross bar */
 const win=(x,y,z,w,h,ry,rx=0,k=2.6)=>{const m=new T.Group();m.position.set(x,y,z);m.rotation.set(0,ry,0);m.updateMatrix();const at=(ge,l,c,dx,dy,dz)=>{ge.translate(dx,dy,dz);ge.rotateX(rx);ge.applyMatrix4(m.matrix);put(l,ge,c)};at(new T.PlaneGeometry(w,h),2,glow('#ff6a14',k*.62),0,0,.02);at(new T.PlaneGeometry(w*.7,h*.45),2,glow('#ff9434',k*.62),0,h*.18,.024);for(const e of[-1,1]){at(new T.BoxGeometry(.06,h+.1,.07),0,'#5d3a1c',e*w/2,0,.02);at(new T.BoxGeometry(w+.1,.06,.07),0,'#5d3a1c',0,e*h/2,.02)}};
 /* lower cabin */
 const y0=1.22;put(0,rb(3.1,1.85,6.6),'#c9c0aa',0,y0,-1.7);put(0,rb(3.16,.34,6.66,.06),'#7b4a22',0,y0,-1.7);put(0,rb(3.6,.16,7.2,.07),'#6d4224',0,y0+1.85,-1.7);put(0,rb(3.4,.08,7,.03),'#b4bfcc',0,y0+2,-1.7);
 for(const s of[-1,1]){for(let i=0;i<5;i++)win(s*1.55,y0+1.12,-4.2+i*1.25,.72,.62,s*Math.PI/2);put(0,rb(.08,1.4,.7,.03),'#7b4a22',s*1.56,y0+.1,1.05)}win(-.75,y0+1.1,1.6,.7,.6,0);win(.75,y0+1.1,1.6,.7,.6,0);win(0,y0+1.1,-5,.8,.6,Math.PI);
 /* the bridge, with its front windows leaning out */
 const y1=y0+2.05;put(0,rb(2.6,.85,2.9),'#c9c0aa',0,y1,.1);put(0,rb(2.66,.2,2.96,.05),'#8f2a1e',0,y1+.1,.1);for(const [x,z] of[[-1.22,1.45],[1.22,1.45],[-1.22,-1.25],[1.22,-1.25],[0,1.5],[-1.22,.1],[1.22,.1]])put(0,new T.BoxGeometry(.11,.95,.11),'#5d3a1c',x,y1+1.25,z);
 put(2,new T.BoxGeometry(2.3,.8,2.5),glow('#ff6a14',.85),0,y1+1.25,.1);for(const x of[-.62,.62])win(x,y1+1.25,1.42,1.05,.74,0,.1,3);for(const s of[-1,1]){win(s*1.24,y1+1.25,.78,1.05,.74,s*Math.PI/2);win(s*1.24,y1+1.25,-.55,1.05,.74,s*Math.PI/2)}put(0,rb(3.1,.17,3.5,.07),'#6d4224',0,y1+1.72,.2);put(0,rb(2.9,.1,3.3,.04),'#c2ccd8',0,y1+1.88,.2);
 /* funnel, mast, radar, search light */
 put(0,new T.CylinderGeometry(.44,.52,1.9,20),'#8f2a1e',0,y0+2.9,-3.1);put(0,new T.CylinderGeometry(.462,.475,.34,20),'#c9c0aa',0,y0+3.3,-3.1);put(0,new T.CylinderGeometry(.47,.45,.16,20),'#22262e',0,y0+3.9,-3.1);
 const my=y1+1.95;put(0,new T.CylinderGeometry(.055,.10,4.2,8),'#7b4a22',0,my+2.1,-.7);put(0,new T.CylinderGeometry(.03,.03,2.2,6),'#7b4a22',0,my+2.6,-.7,0,0,Math.PI/2);put(1,new T.BoxGeometry(1.1,.1,.16),'#e8edf3',0,my+.62,.1,0,.6);put(1,new T.CylinderGeometry(.06,.1,.5,8),'#c4ccd6',0,my+.3,.1);put(1,new T.CylinderGeometry(.17,.14,.3,14),'#c9a14a',.85,my+.25,1.3,Math.PI/2);put(2,new T.CircleGeometry(.15,14),glow('#ffe6b8',7),.85,my+.25,1.46);put(1,new T.CylinderGeometry(.03,.03,.25,6),'#c4ccd6',.85,my+.05,1.3);
 put(2,new T.SphereGeometry(.09,10,8),glow('#ffe9c4',9),0,my+4.25,-.7);put(2,new T.SphereGeometry(.07,8,6),glow('#ff3a2a',6),1.62,y1+1.3,.6);put(2,new T.SphereGeometry(.07,8,6),glow('#2aff7a',5),-1.62,y1+1.3,.6);
 /* strings of lamps */
 const top=[0,my+4.05,-.7],str=(b,n,sag)=>{const P=[];for(let i=0;i<=n;i++){const t=i/n;P.push([top[0]+(b[0]-top[0])*t,top[1]+(b[1]-top[1])*t-Math.sin(t*Math.PI)*sag,top[2]+(b[2]-top[2])*t])}put(0,tube(P,.012,30),'#20242c');P.slice(1,-1).forEach((p,i)=>put(2,new T.SphereGeometry(.068,8,6),glow(['#ffd27a','#ffb04a','#ffe2a8'][i%3],5),p[0],p[1]-.08,p[2]))};str([0,rail(8.4)+.6,rake(8.5,rail(8.5))],13,1);str([0,rail(-7.6)+.7,-7.5],11,.8);
 for(const s of[-1,1]){put(0,tube([top,[s*2.1,rail(-2)+.05,-2.2]],.012,4),'#20242c');put(0,new T.TorusGeometry(.3,.085,8,20),'#b83a1e',s*1.62,y0+1.05,-5.35+.35,0,Math.PI/2)}
 /* crane, boxes, rope and the small boat on the back deck; bell and winch on the front deck */
 put(1,new T.CylinderGeometry(.1,.14,1.9,10),'#b67d1e',1.3,deck(-6.4)+.95,-6.4);put(1,new T.CylinderGeometry(.07,.09,2.8,8),'#b67d1e',.35,deck(-6.4)+2.35,-6.4,0,0,1.15);put(0,new T.CylinderGeometry(.012,.012,1.2,4),'#20242c',-.92,deck(-6.4)+2.2,-6.4);
 put(0,rb(.8,.6,.7,.05),'#6d4224',-1.2,deck(-5.9),-5.8);put(0,rb(.6,.45,.6,.05),'#3d6a72',-.9,deck(-6.7),-6.75);put(0,new T.TorusGeometry(.3,.08,8,18),'#cbb78a',.85,deck(-5.8)+.09,-5.9,Math.PI/2);put(0,new T.CylinderGeometry(.22,.22,1,12),'#3a4450',0,deck(6)+.32,6.1,0,0,Math.PI/2);for(const s of[-1,1])put(0,new T.BoxGeometry(.1,.6,.5),'#3a4450',s*.5,deck(6)+.3,6.1);
 const mg=l=>{let n=0;l.forEach(q=>n+=q.attributes.position.count);const o=new T.BufferGeometry();for(const [k,s] of[['position',3],['normal',3],['color',3]]){const a=new Float32Array(n*s);let i=0;l.forEach(q=>{a.set(q.attributes[k].array,i);i+=q.attributes[k].array.length});o.setAttribute(k,new T.BufferAttribute(a,s))}l.forEach(q=>q.dispose());return o};
 const st=x=>new T.MeshStandardMaterial(Object.assign({vertexColors:true,side:T.DoubleSide,userData:{lin:1,nogr:1}},x)),ms=[st({roughness:.78,envMapIntensity:.45}),st({roughness:.34,metalness:.2,envMapIntensity:.9}),new T.MeshBasicMaterial({vertexColors:true}),st({roughness:.8})];L.forEach((l,i)=>{const m=new T.Mesh(mg(l),ms[i]);if(i<3)m.layers.enable(1);g.add(m)});
 {const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.fillStyle='#f0dfae';x.font='700 74px Philosopher,Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('А Т Л А С',256,52);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const m=new T.Mesh(new T.PlaneGeometry(2.7,.5),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.5,emissive:lin('#7a6430'),emissiveMap:t}));m.position.set(0,1.05,zs[0]-.03);m.rotation.y=Math.PI;g.add(m)}
 const p=new T.PointLight(lin('#ff9a48'),1.5,16,1.8);p.position.set(.2,deck(-6)+3.3,-8.2);p.layers.enable(1);g.add(p);g.userData={deck,free(){g.children.forEach(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()})}};return g}

/* ---------- sailing ---------- */
const css=`#nkG.bay>*:not(canvas):not(.byH):not(.gOv):not(.stB){display:none!important}
.byH{position:absolute;inset:0;z-index:5;pointer-events:none;color:#fff;font-family:inherit;text-shadow:0 2px 10px #000a}.byH button{pointer-events:auto;font:700 17px/1.1 inherit;color:#fff;background:#0b1c36b8;border:2px solid #9fd2ffb0;border-radius:14px;min-height:48px;padding:8px 16px;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}
.byH .bx{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(14px,env(safe-area-inset-top))}
.byH .bt{position:absolute;left:0;right:0;top:15%;text-align:center;transition:opacity 1.2s}.byH .bt b{display:block;font:700 clamp(30px,6vw,64px)/1.1 Philosopher,Georgia,serif;letter-spacing:.04em}.byH .bt span{font-size:18px;font-weight:600}
.byH .bs{position:absolute;bottom:max(22px,env(safe-area-inset-bottom));width:84px;height:84px;border-radius:50%;font-size:30px;padding:0}.byH .bs.on{background:#2f6db4e0}.byH .bl{left:max(16px,env(safe-area-inset-left))}.byH .br{right:max(16px,env(safe-area-inset-right))}
.byH .load{position:absolute;inset:0;display:grid;place-items:center;background:#0a1730;font-size:22px;font-weight:700}
@media (prefers-reduced-motion:reduce){.byH .bt{transition:none}}`;
/* until the first key or touch the ship finds its own way: past the arch, through it and round the bay */
const WAY=[[-22,20],[6,8],[27,-22],[29,-72],[6,-122],[-26,-150],[-120,-150],[-168,-86],[-172,20],[-140,62],[-60,60]];
async function open(o={}){if(R)return;const G=X.G(),r=R={G,st:'load',t:0,h:null,inp:{l:0,r:0,u:0,d:0},auto:1,way:0,x:-66,z:58,a:Math.atan2(82,-84),v:0,st1:0,lx:0,ly:0,lt:0,lv:0,n:0,s:0,tch:touch()};
 if(!css0){css0=1;const s=document.createElement('style');s.textContent=css;document.head.append(s)}
 const h=r.h=document.createElement('div');h.className='byH';h.innerHTML='<div class="load">🧊 Плаваме към Ледения залив…</div>';G.root.append(h);G.root.classList.add('bay');/* a scene of the story brings its own words and buttons */r.story=o.story||null;if(!r.story)G.busy={key:()=>{},esc:end};G.move=null;Object.keys(G.keys||{}).forEach(k=>G.keys[k]=0);
 try{r.w=await make(G.R,clamp(o.q??Math.max(G.q||0,r.tch?1:0),0,3));if(R!==r){r.w.dispose();return}
  r.b=ship();r.b.scale.setScalar(1.35);r.w.S.add(r.b);r.cam=new T.PerspectiveCamera(50,1,.5,4200);
  const g=await X.hero?.(null);if(R!==r){r.w.dispose();return}if(g){g.o.position.set(-.1,r.b.userData.deck(-6.4),-6.35);g.bs=g.bs||g.o.scale.x;g.o.scale.setScalar(g.bs/1.35);g.o.traverse(m=>m.layers.enable(1));r.b.add(g.o);r.g=g;X.play(g,'idle',{fade:0})}}
 catch(e){console.error('bay',e);end();if(o.story)throw e;X.toast?.('Ледения залив не се зареди. Опитай пак.');return}
 if(r.story){h.innerHTML='';r.hid=1;r.shot=c=>r.story.cam(c);r.st='run';return r}
 h.innerHTML=`<button type="button" class="bx">✕ В селото</button><div class="bt"><b>Леденият залив</b><span>${r.tch?'Стрелките завиват. Плъзни, за да се огледаш.':'← и → завиват, ↑ е по-бързо, ↓ спира. С мишката се оглеждаш.'}</span></div>${r.tch?'<button type="button" class="bs bl" data-k="l" aria-label="Наляво">◀</button><button type="button" class="bs br" data-k="r" aria-label="Надясно">▶</button>':''}`;
 bind(r);r.st='run';r.t0=0}
const KEY={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'u',w:'u',arrowdown:'d',s:'d'},CODE={KeyA:'a',KeyD:'d',KeyW:'w',KeyS:'s'};
function bind(r){const el=r.G.R.domElement,on=[],L=(t,n,f,o)=>{t.addEventListener(n,f,o);on.push(()=>t.removeEventListener(n,f,o))},set=(k,v)=>{if(v)r.auto=0;r.inp[k]=v};let p=null;
 for(const v of[1,0])L(window,v?'keydown':'keyup',e=>{const k=KEY[CODE[e.code]||e.key.toLowerCase()];if(k&&r.st==='run'){e.preventDefault();set(k,v)}});L(window,'blur',()=>{r.inp={l:0,r:0,u:0,d:0}});
 L(el,'pointerdown',e=>{p={id:e.pointerId,x:e.clientX,y:e.clientY}});L(window,'pointermove',e=>{if(!p||e.pointerId!==p.id)return;r.lx-=(e.clientX-p.x)*.005;r.ly=clamp(r.ly+(e.clientY-p.y)*.003,-.32,.6);p.x=e.clientX;p.y=e.clientY;r.lt=2.5});for(const n of['pointerup','pointercancel'])L(window,n,e=>{if(p?.id===e.pointerId)p=null});r.hold=()=>!!p;
 r.h.querySelector('.bx').onclick=e=>{e.stopPropagation();end()};r.h.querySelectorAll('[data-k]').forEach(b=>{const s=v=>e=>{e.preventDefault();e.stopPropagation();b.classList.toggle('on',!!v);set(b.dataset.k,v)};L(b,'pointerdown',s(1));for(const n of['pointerup','pointercancel','pointerleave'])L(b,n,s(0))});r.un=()=>on.forEach(f=>f())}
function sail(r,dt){const i=r.inp;let st=i.l-i.r,to=i.d?0:i.u?13:7.5;
 if(r.auto){const w=WAY[r.way],dx=w[0]-r.x,dz=w[1]-r.z;if(Math.hypot(dx,dz)<13)r.way=(r.way+1)%WAY.length;let d=Math.atan2(dx,dz)-r.a;d=Math.atan2(Math.sin(d),Math.cos(d));st=clamp(d*1.6,-1,1);to=6}if(r.slow!=null)to=r.slow;
 /* at the edge of the bay the current brings the ship round */
 const e=Math.hypot(r.x,r.z);if(e>EDGE){let d=Math.atan2(-r.x,-r.z)-r.a;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>1)st=Math.sign(d);if(e>EDGE+16){r.x*=(EDGE+16)/e;r.z*=(EDGE+16)/e}}
 r.st1+=(st-r.st1)*Math.min(1,dt*1.6);r.v+=(to-r.v)*Math.min(1,dt*.55);r.a+=r.st1*dt*.42*clamp(r.v/5,.25,1.2);const fx=Math.sin(r.a),fz=Math.cos(r.a);r.x+=fx*r.v*dt;r.z+=fz*r.v*dt;
 /* ice pushes the ship away softly, at the bow, the middle and the stern */
 for(const [d,k] of[[9,1],[0,1],[-8,1]]){const x=r.x+fx*d,z=r.z+fz*d,w=r.w.wall;if(w(x,z)<.16)continue;const gx=w(x+1.5,z)-w(x-1.5,z),gz=w(x,z+1.5)-w(x,z-1.5),l=Math.hypot(gx,gz)||1,p=Math.min(1,(w(x,z)-.16)*6);r.x-=gx/l*p*dt*11;r.z-=gz/l*p*dt*11;if(d)r.a+=(gx/l*-fz+gz/l*fx)*p*dt*.9*Math.sign(d)*k;r.v*=1-Math.min(.9,dt*1.4*p)}
 r.k=clamp(r.v/7.5,0,1.3);r.w.boat(r.x,r.z,fx,fz,Math.min(1,r.k));r.w.trail(r.x-fx*9.5,r.z-fz*9.5,2.3,dt,r.v>.6);
 const b=r.b,t=r.t;b.position.set(r.x,Math.sin(t*.9)*.09-.05,r.z);b.rotation.order='YXZ';b.rotation.set(Math.sin(t*.7)*.012-r.k*.012,r.a,Math.sin(t*.83+1)*.018-r.st1*.045*r.k);r.w.U.uBt.value.set(r.x+fx*3,5.5,r.z+fz*3)}
function view(r,dt){const c=r.cam,el=r.G.R.domElement,as=el.clientWidth/Math.max(1,el.clientHeight),up=as<1;if(c.aspect!==as){c.aspect=as;c.fov=up?64:as<1.5?54:47;c.updateProjectionMatrix()}
 if(!r.hold?.()&&(r.lt-=dt)<0){r.lx*=Math.exp(-dt*.9);r.ly*=Math.exp(-dt*.9)}r.ca=r.ca??r.a;let d=r.a-r.ca;d=Math.atan2(Math.sin(d),Math.cos(d));r.ca+=d*Math.min(1,dt*.9);
 /* the ship keeps to one side of the picture, the way ahead stays open */
 const a=r.ca+r.lx-(up?.16:.34),D=(up?56:50)*(r.zoom||1),h=(up?12:7.2)+r.ly*30,x=r.x-Math.sin(a)*D,z=r.z-Math.cos(a)*D;let y=Math.max(1.6,h);c.position.set(x,y,z);const f=up?16:26;c.lookAt(r.x+Math.sin(a)*f-Math.cos(a)*(up?-2:-9),(up?14:13)-r.ly*8,r.z+Math.cos(a)*f+Math.sin(a)*(up?-2:-9));
 /* never inside the ice */r.near=1;for(let k=.3;k<=1.01;k+=.05)if(r.w.wall(r.x+(x-r.x)*k,r.z+(z-r.z)*k)>.12){r.near=Math.max(.3,k-.1);break}r.nk=(r.nk??1)+((r.near||1)-(r.nk??1))*Math.min(1,dt*3);if(r.nk<.99)c.position.lerp(new T.Vector3(r.x,9,r.z),1-r.nk);if(r.shot)r.shot(c,r);c.updateMatrixWorld()}
/* late frames mean fewer pixels and a coarser mirror, never less of the place itself */
const fit=r=>{const c=r.G.R.domElement,k=Math.min(1,Math.sqrt(2.6e6/Math.max(1,c.width*c.height)));r.w.set(Math.max(.5,k*[1,.88,.78,.68,.58][r.lv]),[0,1,1,2,3][r.lv],r.lv>1,r.lv>1)};
function pace(r,dt){const c=r.G.R.domElement,px=c.width*c.height;if(px!==r.px){r.px=px;fit(r)}if(dt>.3||r.fix)return;r.n++;r.s+=dt;if(r.s<1.5)return;const ms=r.s/r.n*1000;r.ms=ms;r.n=r.s=0;if(r.t<3||r.stop)return;
 if(ms>24){if(!r.lv)r.ms0=ms;if(r.lv<4)r.lv++;else if(ms>r.ms0*.9){/* fewer pixels did not help, so something else sets the speed: give the sharp picture back */r.lv=1;r.stop=1}else return}else if(ms<17.6&&r.lv>0&&!r.up){r.lv--;r.up=1}else return;fit(r)}
function frame(rdt){const r=R;if(!r)return;if(r.st!=='run'){r.G.R.setRenderTarget(null);r.G.R.clear();return}const dt=Math.min(.05,rdt);r.t+=dt;pace(r,rdt);sail(r,dt);if(r.story){r.story.tick(dt);if(R!==r)return}view(r,dt);r.g?.mx?.update?.(dt);if(!r.hid&&(r.t>7||!r.auto&&r.t>3)){r.hid=1;r.h.querySelector('.bt').style.opacity=0}
 const U=window.nkLook?.U;if(U){if(U.t)U.t.value=r.t;U.cam?.value?.copy?.(r.cam.position);if(U.cut)U.cut.value=0}r.w.draw(r.cam,r.t)}
function end(){const r=R;if(!r)return;R=null;r.un?.();r.h?.remove();r.G.root.classList.remove('bay');r.G.busy=null;try{r.b?.userData.free();r.w?.dispose()}catch(e){console.error(e)}r.G.R.setRenderTarget(null);r.G.last=performance.now();X.hud?.()}
window.nkBay={init(t,x){T=t;X=x;window.nkRFx?.init(t);return this},open,frame,end,on:()=>!!R,make,ship,_r:()=>R};
})();
