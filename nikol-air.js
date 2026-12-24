/* The far view of a land, in the look of the icy bay: real mountains on the horizon, northern lights or the Milky Way at night,
   mist between the land and the mountains, and still water that mirrors the world. One land at a time: see LAND.
   Hooks in nikol-game.js: enter(land) after its light is set, tick(land, dt), pre(scene, camera) right before the picture is drawn.
   The mountains and the waves use the small pictures in assets/bay (tools/bay/bake.py). window.nkAir */
(()=>{
let T=null,X=null,A=null,files=null;
const V='?v=1',PI2=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
/* 0 = computer to 3 = as light as it gets. grid: points of a mountain, sky: size and steps of the northern lights and in how many parts they are painted, one part a frame, mir: how small the mirror is */
const Q=[{grid:95,sky:[1024,256,34,8],mist:22,mir:2,far:70,pts:160e3,n:110},{grid:63,sky:[512,128,22,8],mist:12,mir:3,far:42,pts:45e3,n:36},{grid:47,sky:[384,96,16,8],mist:6,mir:0},{grid:31,sky:[256,64,12,8],mist:0,mir:0}];
/* x, z, turn, width, height */
const LAND={hub:{peaks:[[-430,-640,.35,1150,250],[330,-720,2.9,1240,300],[860,-150,1.35,1100,225],[-850,60,4.4,1100,230],[-240,860,3.4,1250,235],[660,640,.4,1180,215]]}};
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}`;
/* the same sky as the dome of the land, low at the horizon; far things fade into it */
const AIR=`uniform vec3 uA,uB,uSD,uFogC;uniform float uN;vec3 hor(vec3 d){float s=max(dot(d,normalize(uSD)),0.);vec3 c=pow(max(mix(uB,uA,pow(clamp(max(d.y,0.)*1.6+.08,0.,1.),.7)),0.),vec3(2.2))*1.25;return c+vec3(1.,.80,.50)*pow(s,7.)*.10*(1.-uN);}`;
const END='\ngl_FragColor=max(vec4(0.),min(vec4(60.),gl_FragColor));\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}';
const load=()=>files||(files=(async()=>{const pic=f=>new Promise((ok,no)=>new T.TextureLoader().load('assets/bay/'+f+V,t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;ok(t)},undefined,no)),[pk,wt,r]=await Promise.all([pic('peaks.webp'),pic('water.webp'),fetch('assets/bay/peaks.bin'+V)]);if(!r.ok)throw new Error('peaks '+r.status);return {pk,wt,h:new Uint16Array(await r.arrayBuffer())}})().catch(e=>{files=null;throw e}));

function drop(){if(!A)return;const a=A;A=null;a.own.forEach(o=>o.dispose?.());a.G.parent?.remove(a.G)}
/* the old far view stays until the new one is ready, and stays for good if it can't load */
async function enter(L){drop();const d=L&&!L.ld.cave&&LAND[L.ld.id];if(!d)return;const G=X.g(),me=A={L,G:new T.Group(),own:[],q:clamp(G.q||0,0,3),t:0,n:0,acc:9};let F;try{F=await load()}catch(e){console.warn('air',e);return}if(A!==me||X.g()?.L!==L)return;
 let sky=null,old=[],pond=null;L.group.traverse(o=>{if(o.name==='sky')sky=o;else if(o.name==='ridges')old.push(o);else if(o.name==='pond')pond=o});if(!sky)return;const s=sky.material.uniforms,o=Q[me.q],R=G.R;sky.renderOrder=-10;
 const U=me.U={uA:s.a,uB:s.b,uSD:s.uSD,uN:s.uN,uG:s.uG,uFogC:{value:new T.Color()},uSun:{value:new T.Color()},uHs:{value:new T.Color()},uHg:{value:new T.Color()},uT:{value:0},uCam:{value:new T.Vector3()},uSnow:{value:0},uAur:{value:0},uIce:{value:F.wt}};
 const mat=(v,f,u={},x={})=>{const m=new T.ShaderMaterial(Object.assign({uniforms:Object.assign({},U,u),vertexShader:v,fragmentShader:f,fog:false},x));me.own.push(m);return m},add=(g,m,k=0)=>{const a=new T.Mesh(g,m);if(k)a.layers.enable(1);a.raycast=()=>{};me.G.add(a);return a};
 me.sky=sky;mountains(me,d,F,o,mat,add);lights(me,o,mat,add,R);if(o.mist)mist(me,o,mat,add);if(pond)water(me,L,pond,F,o,mat,R);
 old.forEach(x=>x.visible=false);me.G.name='air';L.group.add(me.G);me.ok=1;sync(me)}

function mountains(me,d,F,o,mat,add){const n=o.grid,K=F.h,kn=Math.round(Math.sqrt(K.length)),P=new Float32Array((n+1)**2*3),W=new Float32Array((n+1)**2*2),I=[],hz=(u,v)=>{const x=u*(kn-1),y=v*(kn-1),i=Math.min(kn-2,x|0),j=Math.min(kn-2,y|0),a=x-i,b=y-j;return ((K[j*kn+i]*(1-a)+K[j*kn+i+1]*a)*(1-b)+(K[j*kn+kn+i]*(1-a)+K[j*kn+kn+i+1]*a)*b)/65535};
 for(let j=0,k=0;j<=n;j++)for(let i=0;i<=n;i++,k++){const u=i/n,v=j/n;P.set([u-.5,hz(u,v),v-.5],k*3);W.set([u,1-v],k*2)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;if(Math.max(P[a*3+1],P[a*3+4],P[(a+n+1)*3+1],P[(a+n+2)*3+1])>.012)I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(W,2));g.setIndex(I);me.own.push(g);
 const m=mat('varying vec3 p;varying vec2 v;varying vec3 a,b;varying float h;void main(){v=uv;h=position.y;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;a=normalize(modelMatrix[0].xyz);b=normalize(modelMatrix[2].xyz);gl_Position=projectionMatrix*viewMatrix*w;}',`varying vec3 p;varying vec2 v;varying vec3 a,b;varying float h;uniform sampler2D uPk,uIce;uniform vec3 uCam,uSun,uHs,uHg;uniform float uSnow,uAur;${AIR}
  void main(){if(max(abs(p.x),abs(p.z))<346.)discard;vec3 t=texture2D(uPk,v).rgb,e=texture2D(uIce,v*9.).rgb*2.-1.,f=texture2D(uIce,v*31.).rgb;vec2 s=(t.xy*2.-1.)+e.xy*.16;vec3 n=normalize(a*s.x+b*s.y+vec3(0.,sqrt(max(.04,1.-dot(s,s))),0.));
   float w=mix(h*1.7-.78,h*.10,uSnow),sn=smoothstep(.50,.74,n.y+e.z*.05+(t.b-.5)*.5+w);
   /* woods on the lower slopes, white with frost in winter */
   float tr=smoothstep(.44,.18,h+(f.x-.5)*.16+e.y*.05)*smoothstep(.40,.62,n.y+(f.y-.5)*.3);vec3 wd=mix(vec3(.030,.060,.026),vec3(.075,.105,.150),uSnow)*(.45+1.1*f.x);
   vec3 al=mix(vec3(.085,.080,.082),vec3(.70,.75,.86),sn);al=mix(al,wd,tr*mix(1.,.72,uSnow));
   vec3 l=mix(uHg,uHs,n.y*.5+.5)*(.30+t.b*.9)+uSun*max(dot(n,normalize(uSD+vec3(0.,.08,0.))),0.)*(.30+t.b*.9)+vec3(.02,.12,.07)*uAur*n.y;
   vec3 c=al*l,r=p-uCam;float D=length(r);r/=D;float k=1.-exp(-D*.00062-exp(-max(p.y,0.)*.020)*.95);c=mix(c,hor(normalize(vec3(r.x,.03,r.z))),clamp(k,0.,.97));gl_FragColor=vec4(c,1.);${END}`,{uPk:{value:F.pk}});
 d.peaks.forEach(([x,z,ry,s,h])=>{const k=add(g,m,1);k.position.set(x,-14,z);k.rotation.y=ry;k.scale.set(s,h,s)})}

/* northern lights in winter, the Milky Way in the other seasons; painted on a small picture, a part of it every frame */
function lights(me,o,mat,add,R){const hf=R.capabilities.isWebGL2&&(R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float'))?T.HalfFloatType:T.UnsignedByteType,rt=new T.WebGLRenderTarget(o.sky[0],o.sky[1],{minFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,type:hf,depthBuffer:false,stencilBuffer:false});me.own.push(rt);
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat('varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',`varying vec2 v;uniform float uT,uSnow;${NOISE}
  float band(vec2 p,out float s){float w=n2(p*.42+vec2(uT*.018,3.))*2.3+n2(p*1.05-uT*.02)*.62;s=p.x+w*.55;float q=p.y*.62+w+uT*.006;q=abs(fract(q*.36)-.5)*2.;return smoothstep(.17,0.,q)+.16*smoothstep(.62,0.,q);}
  void main(){float az=(v.x-.5)*6.2831853,el=v.y*1.5707963;vec3 d=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el)),c=vec3(0.);float j=h2(gl_FragCoord.xy*.37);
   if(uSnow>.5){if(d.y>.02){for(int i=0;i<N;i++){float k=(float(i)+j)/float(N),h=1.+k*k*1.5;vec2 p=d.xz/(d.y+.10)*h*1.05+vec2(4.,9.);float s,b=band(p,s);if(b>.004){
     float ray=.45+.55*n2(vec2(s*7.,uT*.10))+.35*n2(vec2(s*23.,uT*.16)),on=smoothstep(.30,.72,n2(p*.27+vec2(uT*.008,9.)));
     vec3 col=mix(vec3(.10,1.,.50),vec3(.12,.62,.72),smoothstep(.12,.45,k));col=mix(col,vec3(.52,.20,.86),smoothstep(.38,.95,k));c+=col*b*ray*on*exp(-k*2.5)*smoothstep(0.,.05,k);}}
    c*=4.3/float(N)*smoothstep(.02,.20,d.y)*(1.-smoothstep(.86,1.,d.y)*.7);}}
   else{vec3 ax=normalize(vec3(.55,.45,-.7));float q=dot(d,ax);vec3 e=normalize(d-ax*q);vec2 p=vec2(atan(e.x+e.z,e.y)*3.,q*5.);float f=n2(p*1.3)*.5+n2(p*3.1+4.)*.3+n2(p*7.3)*.2,g=exp(-q*q*16.),dk=smoothstep(.42,.70,n2(p*2.1+9.)*.6+n2(p*5.)*.4)*exp(-q*q*70.);
    c=mix(vec3(.10,.13,.26),vec3(.30,.24,.27),exp(-q*q*50.)*f)*g*(.25+f)*(1.-dk*.75)*1.5+vec3(.9,.95,1.)*pow(h2(floor(v*vec2(1400.,420.))),240.)*g*.5;c*=smoothstep(.0,.22,d.y);}
   gl_FragColor=vec4(c,1.);}`,{},{defines:{N:o.sky[2]},depthTest:false,depthWrite:false,toneMapped:false}));quad.frustumCulled=false;me.own.push(quad.geometry);const S=new T.Scene(),C=new T.OrthographicCamera(-1,1,1,-1,0,1);S.add(quad);
 let k=0;me.paint=()=>{const w=o.sky[0]/o.sky[3];if(k){rt.scissorTest=true;rt.scissor.set(k++%o.sky[3]*w,0,w,o.sky[1])}else k=1;const t=R.getRenderTarget(),sh=R.shadowMap.autoUpdate,nu=R.shadowMap.needsUpdate;R.shadowMap.autoUpdate=R.shadowMap.needsUpdate=false;R.setRenderTarget(rt);const ac=R.autoClear;R.autoClear=false;R.render(S,C);R.autoClear=ac;R.setRenderTarget(t);R.shadowMap.autoUpdate=sh;R.shadowMap.needsUpdate=nu};
 const g=new T.SphereGeometry(690,32,16,0,PI2,0,Math.PI/2);me.own.push(g);const m=me.dome=add(g,mat('varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',`varying vec3 v;uniform sampler2D uAu;uniform float uN,uG,uSoft;void main(){vec3 d=normalize(v);vec3 c=texture2D(uAu,vec2(atan(d.x,d.z)*.1591549+.5,clamp(asin(clamp(d.y,0.,1.))*.6366198,.004,.99))).rgb;gl_FragColor=vec4(c*smoothstep(.35,1.,uN)*(1.-uG)*uSoft,1.);${END}`,{uSoft:{get value(){return window.nkWood?.on?.4:1}},uAu:{value:rt.texture}},{side:T.BackSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),1);m.frustumCulled=false;m.renderOrder=-9;m.visible=false}

/* soft sheets of mist where the land ends */
function mist(me,o,mat,add){const g=new T.InstancedBufferGeometry(),a=[];let s=77;const r=()=>(s=s*16807%2147483647)/2147483647;g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);for(let i=0;i<o.mist;i++){const k=(i+r()*.7)/o.mist*PI2,d=315+r()*75;a.push(Math.cos(k)*d,Math.sin(k)*d,110+r()*70,r()*50)}g.setAttribute('m',new T.InstancedBufferAttribute(new Float32Array(a),4));g.instanceCount=o.mist;me.own.push(g);
 const f=add(g,mat('attribute vec4 m;varying vec2 v;varying float s;varying vec3 p;uniform float uT;uniform vec3 uCam;void main(){v=position.xy;s=m.w;vec2 c=m.xy+vec2(sin(uT*.013+m.w)*22.,cos(uT*.010+m.w*2.)*12.),d=normalize(c-uCam.xz);p=vec3(c.x-d.y*position.x*m.z,position.y*m.z*.36-2.,c.y+d.x*position.x*m.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',`varying vec2 v;varying float s;varying vec3 p;uniform float uT;uniform vec3 uCam;${NOISE}${AIR}
  void main(){float e=1.-v.x*v.x;e*=e;float t=n2(vec2(v.x*2.6+s+uT*.03,v.y*2.2-uT*.012))*.65+n2(vec2(v.x*7.+s*2.-uT*.04,v.y*5.))*.35,a=e*smoothstep(0.,.16,v.y)*pow(max(1.-v.y,0.),1.5)*smoothstep(.18,.85,t)*.8;vec3 d=normalize(p-uCam);gl_FragColor=vec4(hor(normalize(vec3(d.x,.05,d.z)))*1.04+.008,a);${END}`,{},{transparent:true,depthWrite:false,side:T.DoubleSide}));f.frustumCulled=false;f.renderOrder=2}

/* still water: small waves, the world upside down in it, darker where it is deep, ice along the shore in winter */
function water(me,L,pond,F,o,mat,R){const y=pond.position.y,r=L.pond?.r||8,mir=o.mir&&window.nkRFx?window.nkRFx.mirror(R):null;if(mir)me.own.push(mir);const none={rfT:{value:null},rfM:{value:new T.Matrix4()}};
 me.keep=pond.material;pond.material=mat('varying vec3 p;varying vec4 s;varying vec2 q;uniform mat4 rfM;void main(){q=position.xy;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;s=rfM*w;gl_Position=projectionMatrix*viewMatrix*w;}',`varying vec3 p;varying vec4 s;varying vec2 q;uniform sampler2D uIce,rfT;uniform vec3 uCam,uSun,uHs;uniform float uT,uSnow,uR,rfK;${NOISE}${AIR}
  void main(){vec3 v=p-uCam;float l=length(v);v/=l;vec2 w=p.xz;vec3 a=texture2D(uIce,w*.045+vec2(uT*.006,uT*.003)).xyz*2.-1.,b=texture2D(uIce,w.yx*.13+vec2(-uT*.014,uT*.010)).xyz*2.-1.;vec2 n=(a.xy*.5+b.xy*.4)*(.35+.5*n2(w*.16+uT*.04));
   vec3 N=normalize(vec3(n.x*.16,1.,n.y*.16)),h=reflect(v,N);h.y=abs(h.y);float f=.03+.97*pow(1.-clamp(dot(-v,N),0.,1.),5.);f=min(f*1.5+.07,1.);
   vec3 sk=hor(h),rf=sk;if(rfK>.5){vec2 u=s.xy/s.w,e=n*vec2(.020,.050);rf=texture2D(rfT,u+e).rgb*.5+texture2D(rfT,u+e*1.8).rgb*.3+texture2D(rfT,u+e*.4).rgb*.2;}
   float d=length(q)/uR,sh=smoothstep(.45,1.,d+(b.z)*.04);vec3 li=uHs*.8+uSun*max(normalize(uSD).y,0.)*.6,deep=mix(vec3(.006,.045,.060),vec3(.10,.24,.22),sh*sh)*li;
   vec3 c=deep*(1.-f)+rf*f;c+=uSun*pow(max(dot(h,normalize(uSD)),0.),240.)*1.6;
   /* a rim of ice in winter, foam at the shore in the other seasons */
   float k=texture2D(uIce,w*.16).x*.55+texture2D(uIce,w*.47).y*.45,ed=d+(k-.5)*.30;vec3 ic=vec3(.50,.68,.82)*li*(.75+.5*k)+sk*.10;float ri=smoothstep(.80,.835,ed),br=smoothstep(.785,.81,ed)*(1.-smoothstep(.83,.87,ed));c=mix(c,mix(ic,vec3(.82,.88,.96)*li,br),ri*uSnow*.93);
   c+=vec3(.55)*li*smoothstep(.95,.985,d+(k-.5)*.06+sin(uT*.8+w.x)*.006)*(1.-uSnow)*.6;gl_FragColor=vec4(c,1.);${END}`,{uR:{value:r},rfT:mir?mir.u.rfT:none.rfT,rfM:mir?mir.u.rfM:none.rfM,rfK:mir?mir.u.rfK:{value:0}});me.pond=pond;me.own.push({dispose(){pond.material=me.keep}});
 if(!mir)return;me.mir=mir;const B=new T.Sphere(new T.Vector3(pond.position.x,y,pond.position.z),r),Fr=new T.Frustum(),M=new T.Matrix4();me.see=c=>{if(c.position.distanceTo(B.center)>85)return 0;M.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);return Fr.setFromProjectionMatrix(M).intersectsSphere(B)?1:0};
 /* what the water shows: the sky, the mountains and the bigger things that stand near it */
 me.sky.layers.enable(1);const S=new T.Sphere(),near=[];L.group.updateMatrixWorld(true);L.group.traverse(m=>{if(!m.isMesh||m.isSkinnedMesh||m===pond||m.name==='ground'||m.name==='sky')return;const g=m.geometry,n=(g.index||g.attributes.position)?.count/3;if(!n)return;if(m.isInstancedMesh)return;if(!g.boundingSphere)g.computeBoundingSphere();S.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);const e=S.center.distanceTo(B.center);if(S.radius<.9||S.radius>60||e-S.radius>o.far)return;near.push([S.radius/Math.max(6,e),n,m])});
 /* the biggest first, and only as many as this device can draw twice */
 near.sort((a,b)=>b[0]-a[0]);let pts=o.pts,left=o.n;for(const [,n,m] of near){if(!left)break;if(n>pts)continue;pts-=n;left--;m.layers.enable(1)}
 for(const l of[X.g().sun,X.g().hemi])l.layers.enable(1);me.warm=()=>{const p=B.center;for(const g of[X.g().me,...(L.npcs||[]).map(n=>n.g)]){const o=g?.o;if(!o||o.userData.wet||o.position.distanceTo(p)>26)continue;o.userData.wet=1;o.traverse(m=>{if(m.isMesh)m.layers.enable(1)})}}}

/* the light of this moment, shared with the land */
function sync(a){const G=X.g(),U=a.U;U.uSun.value.copy(G.sun.color).multiplyScalar(G.sun.intensity*.55);U.uHs.value.copy(G.hemi.color).multiplyScalar(G.hemi.intensity);U.uHg.value.copy(G.hemi.groundColor).multiplyScalar(G.hemi.intensity*.6);if(G.scene.fog)U.uFogC.value.copy(G.scene.fog.color);U.uSnow.value=X.NL.U.snow.value;U.uAur.value=U.uSnow.value*U.uN.value*(1-U.uG.value)*(window.nkWood?.on?.45:1);a.dome.visible=U.uN.value>.36&&U.uG.value<.95}
function tick(L,dt){const a=A;if(!a?.ok||a.L!==L)return;a.t+=Math.min(.05,dt);a.U.uT.value=a.t%4000;sync(a);if((a.acc+=dt)>1){a.acc=0;a.warm?.()}}
function pre(S,c){const a=A;if(!a?.ok||X.g().L!==a.L||S!==X.g().scene)return;a.U.uCam.value.setFromMatrixPosition(c.matrixWorld);if(a.dome.visible)a.paint();if(a.mir){c.updateMatrixWorld();const on=a.see(c)&&(X.g().q||0)<2;if(!on)a.mir.u.rfK.value=0;else if(!(a.q&&a.n++%2)||!a.mir.u.rfK.value){const f=S.fog;a.mir.draw(S,c,a.pond.position.y,1,Q[a.q].mir);S.fog=f}}}
window.nkAir={init(t,x){T=t;X=x;return this},enter,tick,pre,drop,_a:()=>A};
})();
