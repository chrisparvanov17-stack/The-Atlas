/* The picture of the car races: motion blur, bloom in two sizes, light shafts, colors for each track, wet roads that mirror
   the world, and reflections of the track on the cars. It also keeps the race smooth: when frames come late it draws with fewer pixels.
   Used by nikol-race.js and nikol-track.js as window.nkRFx. */
(()=>{
let T=null;
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
/* g: {sh: color added to the shadows, hi: color added to the lights, con: contrast, vig: darker corners, bl: bloom} */
function post(R,phone){const gl=R.getContext();if(!R.capabilities.isWebGL2||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;sc.add(quad);
 const mk=(u,f,d)=>new T.ShaderMaterial({uniforms:u,defines:d||{},vertexShader:VS,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false,toneMapped:false}),V2=()=>({value:new T.Vector2()}),V3=(a=0,b=0,c=0)=>({value:new T.Vector3(a,b,c)});
 const bright=mk({t:{value:null},px:V2()},'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.);c+=min(texture2D(t,v+o*px).rgb,vec3(7.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.8,1.7,l),1.);}');
 const blur=mk({t:{value:null},d:V2()},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
 const fin=mk({t:{value:null},b:{value:null},w:{value:null},sun:V3(),ex:{value:1},sat:{value:1},bl:{value:.45},px:V2(),mb:{value:0},vp:V2(),car:{value:new T.Vector4()},ca:{value:0},sh:V3(),hi:V3(),con:{value:.3},vig:{value:.6},tm:{value:0}},`uniform sampler2D t,b,w;uniform vec3 sun,sh,hi;uniform float ex,sat,bl,mb,ca,con,vig,tm;uniform vec2 px,vp;uniform vec4 car;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 float h1(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){vec2 d=v-vp;float r=length(d*vec2(px.y/px.x,1.));
  /* the far end of the road and my own car stay sharp, everything that rushes past is smeared */
  vec2 e=(v-car.xy)/max(car.zw,vec2(.001));float m=mb*smoothstep(.1,.75,r)*smoothstep(.75,1.35,length(e));
  vec3 c=vec3(0.);float j=h1(gl_FragCoord.xy)-.5;
  if(m>.002){for(int i=0;i<NS;i++){float k=(float(i)+.5+j)/float(NS)-.5;c+=min(texture2D(t,v-d*k*m).rgb,vec3(9.));}c/=float(NS);}
  else{c=texture2D(t,v).rgb;if(ca<.001){vec3 n=texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb;vec3 s=c+(c-n*.25)*.35;c=clamp(s,c*.7,c*1.35+.02);}}
  if(ca>.001){vec2 o=d*ca*smoothstep(.2,.9,r);c.r=mix(c.r,texture2D(t,v+o).r,.8);c.b=mix(c.b,texture2D(t,v-o).b,.8);}
  vec3 g=texture2D(b,v).rgb*bl+texture2D(w,v).rgb*bl*.8;
  if(sun.z>0.){vec2 q=(sun.xy-v)/16.,p=v+q*j;vec3 s=vec3(0.);float k=1.;for(int i=0;i<16;i++){p+=q;s+=texture2D(b,p).rgb*k;k*=.93;}s*=.022*sun.z;g+=s/(1.+max(s.r,max(s.g,s.b))*1.6)*vec3(1.,.86,.64);}
  c=aces((c+g)*ex);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
  c+=mix(sh,hi,smoothstep(.08,.7,l));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),con);
  vec2 q=v-.5;c*=1.-dot(q,q)*vig;c=max(c,0.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(h1(gl_FragCoord.xy+tm)-.5)/160.,1.);}`,{NS:phone?6:12});
 const lo={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,type:T.HalfFloatType,depthBuffer:false,stencilBuffer:false};let main=null,a=null,b=null,c=null,d=null,key='';const sz=new T.Vector2(),sp=new T.Vector3();
 const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(sc,cam)},soft=(x,y,n)=>{for(let i=1;i<=n;i++){blur.uniforms.t.value=x.texture;blur.uniforms.d.value.set(i/x.width,0);pass(blur,y);blur.uniforms.t.value=y.texture;blur.uniforms.d.value.set(0,i/x.height);pass(blur,x)}},free=()=>{[main,a,b,c,d].forEach(t=>t?.dispose());key=''};
 return {k:1,render(scene,camera,o){R.getDrawingBufferSize(sz);const W=Math.max(16,Math.round(sz.x*this.k)),H=Math.max(16,Math.round(sz.y*this.k)),q=o.q||0,k=W+'x'+H+(q>2?'n':'');if(k!==key){free();key=k;const op=Object.assign({},lo,{depthBuffer:true});if(q<3){main=new T.WebGLMultisampleRenderTarget(W,H,op);main.samples=q>0||phone?2:4}else main=new T.WebGLRenderTarget(W,H,op);const w=Math.max(8,W>>2),h=Math.max(8,H>>2);a=new T.WebGLRenderTarget(w,h,lo);b=new T.WebGLRenderTarget(w,h,lo);c=new T.WebGLRenderTarget(Math.max(4,w>>2),Math.max(4,h>>2),lo);d=new T.WebGLRenderTarget(Math.max(4,w>>2),Math.max(4,h>>2),lo)}
   R.setRenderTarget(main);R.render(scene,camera);const au=R.shadowMap.autoUpdate,nu=R.shadowMap.needsUpdate;R.shadowMap.autoUpdate=R.shadowMap.needsUpdate=false;
   bright.uniforms.t.value=main.texture;bright.uniforms.px.value.set(1/W,1/H);pass(bright,a);soft(a,b,2);blur.uniforms.t.value=a.texture;blur.uniforms.d.value.set(1/a.width,0);pass(blur,c);soft(c,d,2);
   let z=0;if(o.dir&&q<2){sp.copy(o.dir).multiplyScalar(400).add(camera.position).project(camera);if(sp.z<1){const e=Math.max(Math.abs(sp.x),Math.abs(sp.y));z=Math.max(0,1-Math.max(0,e-.9)/.9)}}
   const u=fin.uniforms,g=o.g||{};u.sun.value.set(sp.x*.5+.5,sp.y*.5+.5,z);u.t.value=main.texture;u.b.value=a.texture;u.w.value=c.texture;u.ex.value=o.ex||1;u.sat.value=o.sat||1;u.px.value.set(1/W,1/H);u.mb.value=q>2?0:o.mb||0;u.ca.value=q>1?0:o.ca||0;if(o.vp)u.vp.value.copy(o.vp);if(o.car)u.car.value.copy(o.car);u.sh.value.fromArray(g.sh||[-.006,.004,.02]);u.hi.value.fromArray(g.hi||[.02,.008,-.018]);u.con.value=g.con??.3;u.vig.value=g.vig??.6;u.bl.value=g.bl??.4;u.tm.value=(u.tm.value+7.3)%97;
   pass(fin,null);R.shadowMap.autoUpdate=au;R.shadowMap.needsUpdate=nu},dispose(){free();[bright,blur,fin].forEach(m=>m.dispose());quad.geometry.dispose()}}}

/* ---------- what the car paint mirrors: the sky of this track, its horizon and a few soft lights ---------- */
function envOf(R,D,sky){const s=new T.Scene(),lin=c=>new T.Color(c).convertSRGBToLinear(),E=D.env||{},m=new T.Mesh(sky.geometry,sky.material);m.frustumCulled=false;s.add(m);
 const box=(c,k,x,y,z,w,h,d)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:lin(c).multiplyScalar(k)}));b.position.set(x,y,z);b.lookAt(0,y,0);s.add(b)};
 box(E.g||'#4a4640',E.gk||.55,0,-9,0,190,12,190);const n=26;for(let i=0;i<n;i++){const a=i/n*6.283,h=(E.h||5)*(.5+((i*37)%11)/11);box((E.c||['#3c4a2c'])[i%(E.c||[1]).length],E.ck||.6,Math.cos(a)*48,h/2-2.4,Math.sin(a)*48,13,h,1)}
 (E.l||[]).forEach(([c,k,a,y,w,h])=>box(c,k,Math.cos(a)*40,y,Math.sin(a)*40,w,h,.5));
 const rt=R.getRenderTarget(),p=new T.PMREMGenerator(R),t=p.fromScene(s,.015,.1,200);p.dispose();R.setRenderTarget(rt);s.traverse(o=>{if(o.isMesh&&o!==m){o.geometry.dispose();o.material.dispose()}});return t}

/* ---------- a wet or shiny road: the world is drawn once more from below, small, only the things on layer 1 ---------- */
function mirror(R){const rt=new T.WebGLRenderTarget(16,16,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,type:T.HalfFloatType}),cam=new T.PerspectiveCamera(),M=new T.Matrix4(),u={rfT:{value:rt.texture},rfM:{value:M},rfK:{value:0},rfY:{value:0}},sz=new T.Vector2(),p=new T.Vector3(),q=new T.Vector3(),up=new T.Vector3();cam.layers.set(1);
 return {u,draw(S,c,y,on,div=3){u.rfK.value=on?1:0;if(!on)return;R.getDrawingBufferSize(sz);const w=Math.max(16,sz.x/div|0),h=Math.max(16,sz.y/div|0);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);c.updateMatrixWorld();p.setFromMatrixPosition(c.matrixWorld);if(p.y<y+.2)return;q.set(0,0,-1).transformDirection(c.matrixWorld);up.set(0,1,0).transformDirection(c.matrixWorld);p.y=2*y-p.y;q.y*=-1;up.y*=-1;cam.position.copy(p);cam.up.copy(up);cam.lookAt(q.add(p));cam.projectionMatrix.copy(c.projectionMatrix);cam.projectionMatrixInverse.copy(c.projectionMatrixInverse);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
   M.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);u.rfY.value=y;const a=R.shadowMap.autoUpdate,n=R.shadowMap.needsUpdate,o=R.getRenderTarget();R.shadowMap.autoUpdate=R.shadowMap.needsUpdate=false;R.setRenderTarget(rt);R.clear();R.render(S,cam);R.setRenderTarget(o);R.shadowMap.autoUpdate=a;R.shadowMap.needsUpdate=n},dispose(){rt.dispose()}}}

/* ---------- smooth on every device: late frames mean fewer pixels, then no mirror, then a smaller shadow ---------- */
function pace(){let n=0,t=0,wait=2.5;return {lv:0,k:1,mir:1,shadow:1,add(dt){if(dt>.3)return;if(wait>0){wait-=dt;return}n++;t+=dt;if(t<1.4)return;const ms=t/n*1000;n=t=0;if(ms>21&&this.lv<6){this.lv++;wait=.6}else if(ms<17.5&&this.lv>0&&!this.up&&this.lv<3){this.lv--;this.up=1;wait=6}else return;this.k=[1,.86,.74,.74,.64,.64,.55][this.lv];this.mir=this.lv<3?1:0;this.shadow=this.lv<5?1:0}}}
window.nkRFx={init(t){T=t;return this},post,envOf,mirror,pace};
})();
