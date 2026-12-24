/* The look of game 2: leafy trees, timber halls, thick grass, textured earth and the final light and color pass.
   Everything here is generated in code, so there is nothing extra to download. Used by nikol-game.js as window.nkLook. */
(function(){
let T=null;
const U={lo:{value:0},t:{value:0},cut:{value:0},cutK:{value:.2},cam:{value:null},snow:{value:0},sun:{value:null},sunC:{value:null},wet:{value:0},rim:{value:null}};
const lin=c=>new T.Color(c).convertSRGBToLinear();
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const TEX={},MAT={};

/* ---------- painted textures ---------- */
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
/* cut-out textures keep a solid color under the transparent pixels, so leaves get no dark outline */
function cutout(cv,x,fill){const w=cv.width,h=cv.height,s=x.getImageData(0,0,w,h).data,d=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){const a=(y*w+i)*4,b=((h-1-y)*w+i)*4,o=s[a+3];for(let k=0;k<3;k++)d[b+k]=o>40?s[a+k]:fill;d[b+3]=o}
 const t=new T.DataTexture(d,w,h,T.RGBAFormat);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
function tile(cv,srgb=true){const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.encoding=T.sRGBEncoding;return t}
const tone=(v,a=1)=>`rgba(${v},${v},${v},${a})`;
const PAINT={
 ground(){const N=192,[cv,x]=canvas(N,N),r=rng(99);x.fillStyle=tone(214);x.fillRect(0,0,N,N);const wrap=f=>{for(const a of[-N,0,N])for(const b of[-N,0,N]){x.save();x.translate(a,b);f();x.restore()}};
  for(let i=0;i<46;i++){const X=r()*N,Y=r()*N,R=8+r()*26,v=150+r()*105|0;wrap(()=>{const g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,tone(v,.34));g.addColorStop(1,tone(v,0));x.fillStyle=g;x.fillRect(X-R,Y-R,R*2,R*2)})}
  for(let i=0;i<5200;i++){const v=120+r()*135|0;x.fillStyle=tone(v,.4);x.fillRect(r()*N|0,r()*N|0,1+r()*2|0,1+r()*2|0)}
  for(let i=0;i<60;i++){const X=r()*N,Y=r()*N,R=1.5+r()*2.6;wrap(()=>{x.fillStyle=tone(80,.6);x.beginPath();x.arc(X+1,Y+1.4,R,0,7);x.fill();x.fillStyle=tone(235,.85);x.beginPath();x.arc(X,Y,R,0,7);x.fill()})}
  const t=tile(cv,false);t.magFilter=T.NearestFilter;return t},
 plank(){const [cv,x]=canvas(256,256),r=rng(5);for(let i=0;i<8;i++){const b=62+r()*34|0;x.fillStyle=`rgb(${b+38},${b+10},${b*.62|0})`;x.fillRect(i*32,0,32,256);for(let k=0;k<70;k++){const d=r()>.5;x.fillStyle=d?'rgba(24,12,4,.28)':'rgba(255,214,160,.1)';x.fillRect(i*32+r()*31,r()*256,1,20+r()*120)}x.fillStyle='rgba(10,5,2,.85)';x.fillRect(i*32,0,3,256);x.fillStyle='rgba(255,220,170,.13)';x.fillRect(i*32+3,0,1.5,256);
   if(r()>.4){const kx=i*32+10+r()*12,ky=r()*256;x.fillStyle='rgba(30,14,5,.6)';x.beginPath();x.ellipse(kx,ky,3,5,0,0,7);x.fill()}}return tile(cv)},
 thatch(){const [cv,x]=canvas(256,256),r=rng(7);x.fillStyle='#6e5836';x.fillRect(0,0,256,256);const C=['#a08a62','#806a44','#5c482b','#b09a72','#6f5a38','#4b3a22'];for(let i=0;i<5200;i++){const X=r()*256,Y=r()*256-20,l=14+r()*34;x.strokeStyle=C[r()*6|0];x.globalAlpha=.75;x.lineWidth=.8+r()*1.3;for(const o of[0,256,-256]){x.beginPath();x.moveTo(X,Y+o);x.lineTo(X+(r()-.5)*5,Y+l+o);x.stroke()}}x.globalAlpha=1;return tile(cv)},
 fringe(){const [cv,x]=canvas(256,64),r=rng(17);const C=['#a08a62','#806a44','#5c482b','#b09a72','#6f5a38'];for(let i=0;i<620;i++){const X=r()*256,l=22+r()*40;x.strokeStyle=C[r()*5|0];x.lineWidth=1.4+r()*1.8;x.beginPath();x.moveTo(X,0);x.lineTo(X+(r()-.5)*9,l);x.stroke()}const t=cutout(cv,x,110);t.wrapS=T.RepeatWrapping;t.encoding=T.sRGBEncoding;return t},
 bark(){const [cv,x]=canvas(128,256),r=rng(3);x.fillStyle='#5a4230';x.fillRect(0,0,128,256);for(let i=0;i<260;i++){const X=r()*128,Y=r()*256,l=30+r()*110,v=r();x.strokeStyle=v<.5?'rgba(24,14,8,.55)':v<.85?'rgba(134,104,78,.4)':'rgba(104,120,72,.3)';x.lineWidth=1+r()*3.5;for(const o of[0,-256]){x.beginPath();x.moveTo(X,Y+o);x.quadraticCurveTo(X+(r()-.5)*10,Y+l/2+o,X+(r()-.5)*6,Y+l+o);x.stroke()}}return tile(cv)},
 birch(){const [cv,x]=canvas(128,256),r=rng(21);x.fillStyle='#d9d3c4';x.fillRect(0,0,128,256);for(let i=0;i<60;i++){x.fillStyle=`rgba(120,112,98,${.1+r()*.2})`;x.fillRect(r()*128,r()*256,20+r()*60,2+r()*5)}for(let i=0;i<34;i++){x.fillStyle=`rgba(28,24,22,${.55+r()*.4})`;x.beginPath();x.ellipse(r()*128,r()*256,5+r()*17,1.2+r()*3,0,0,7);x.fill()}return tile(cv)},
 stone(){const [cv,x]=canvas(128,128),r=rng(31);x.fillStyle='#3c3a36';x.fillRect(0,0,128,128);for(let j=0;j<5;j++)for(let i=-1;i<5;i++){const v=92+r()*48|0,X=i*28+(j%2)*14,Y=j*26;x.fillStyle=`rgb(${v},${v-3},${v-12})`;x.beginPath();x.ellipse(X+14,Y+13,13,11.5,0,0,7);x.fill();x.fillStyle='rgba(255,255,240,.1)';x.beginPath();x.ellipse(X+11,Y+9,8,5,0,0,7);x.fill()}return tile(cv)},
 needles(){const [cv,x]=canvas(256,256),r=rng(11);const nd=(X,Y,a,l,n)=>{for(let k=0;k<n;k++){const t=k/n,px=X+Math.cos(a)*l*t,py=Y+Math.sin(a)*l*t;for(const s of[-1,1])for(let q=0;q<2;q++){const b=a+s*(.45+r()*.6),m=(13+r()*11)*(1-t*.45),v=120+r()*125|0;x.strokeStyle=tone(v);x.lineWidth=1.7+r()*1.6;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(b)*m,py+Math.sin(b)*m);x.stroke()}}};
  for(let i=0;i<15;i++){const t=i/14,y=250-t*212,l=(1-t*.72)*108+8;for(const s of[-1,1])nd(128,y,-Math.PI/2+s*(1.02-t*.3)+(r()-.5)*.2,l,18)}nd(128,252,-Math.PI/2,236,44);return cutout(cv,x,150)},
 leaves(){const [cv,x]=canvas(256,256),r=rng(13);for(let i=0;i<330;i++){const a=r()*7,d=Math.sqrt(r())*110,X=128+Math.cos(a)*d,Y=128+Math.sin(a)*d*.94,v=(112+r()*110+(i/330)*33)|0,b=r()*7,l=8+r()*7;x.save();x.translate(X,Y);x.rotate(b);x.fillStyle=tone(v);x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(0,-l*.75,l,0);x.quadraticCurveTo(0,l*.75,-l,0);x.fill();x.strokeStyle=tone(v*.72|0,.7);x.lineWidth=1;x.beginPath();x.moveTo(-l,0);x.lineTo(l,0);x.stroke();x.restore()}return cutout(cv,x,160)},
 grass(){const [cv,x]=canvas(512,256),r=rng(23);const root=[70,166,256,346,442];for(let i=0;i<120;i++){const c=root[i%5],o=(r()-.5)*2,X=c+o*34,h=(92+r()*150)*(1-Math.abs(o)*.3),b=o*46+(r()-.5)*46,w=3.2+r()*3.6,k=.74+r()*.26,g=x.createLinearGradient(0,256,0,256-h);g.addColorStop(0,tone(120*k|0));g.addColorStop(.45,tone(188*k|0));g.addColorStop(1,tone(255*k|0));x.fillStyle=g;x.beginPath();x.moveTo(X-w,256);x.quadraticCurveTo(X-w*.5+b*.2,256-h*.6,X+b,256-h);x.quadraticCurveTo(X+w+b*.2,256-h*.6,X+w,256);x.fill();if(r()>.55){x.strokeStyle=tone(255,.3);x.lineWidth=1;x.beginPath();x.moveTo(X,250);x.quadraticCurveTo(X+b*.2,256-h*.6,X+b,256-h);x.stroke()}}return cutout(cv,x,190)},
 flower(){const [cv,x]=canvas(128,128),r=rng(8);x.strokeStyle='rgb(70,120,50)';x.lineWidth=4;for(const [a,b,h] of[[64,40,34],[64,70,18],[64,96,44]]){x.beginPath();x.moveTo(a,128);x.quadraticCurveTo(a,90,b,h);x.stroke()}for(const [X,Y,R] of[[40,34,15],[70,18,14],[96,44,15]]){x.fillStyle='#fff';for(let i=0;i<6;i++){const a=i*1.047+r();x.beginPath();x.ellipse(X+Math.cos(a)*R*.6,Y+Math.sin(a)*R*.5,R*.52,R*.34,a,0,7);x.fill()}x.fillStyle='rgb(255,196,40)';x.beginPath();x.arc(X,Y,R*.32,0,7);x.fill()}return cutout(cv,x,200)}
};
const tex=k=>TEX[k]||(TEX[k]=PAINT[k]());

/* ---------- materials: wind, and a soft hole so nothing hides the hero from the camera ---------- */
/* winter: snow lies on everything that faces the sky */
function snowy(s,m,k=1){if(!(m.isMeshStandardMaterial||m.isMeshLambertMaterial)||m.skinning||m.transparent)return;s.uniforms.uSnow=U.snow;
 s.vertexShader='varying vec4 vSn;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 {mat4 sm=modelMatrix;
#ifdef USE_INSTANCING
 sm=sm*instanceMatrix;
#endif
 vSn=vec4((sm*vec4(transformed,1.)).xyz,normalize((sm*vec4(objectNormal,0.)).xyz).y);}`);
 s.fragmentShader='uniform float uSnow;varying vec4 vSn;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`if(uSnow>0.){float sq=sin(vSn.x*.9+sin(vSn.z*.7)*1.3)*sin(vSn.z*1.1+sin(vSn.x*.5)*1.7);float sk=smoothstep(.3,.72,vSn.w+sq*.12);${k<1?'sk*=smoothstep(-.5,1.1,sin(vSn.x*2.3+sin(vSn.z*1.7+vSn.y*.9)*2.1)+sin(vSn.z*3.1+sin(vSn.x*2.2-vSn.y*1.3)*1.9)+.6*sin((vSn.x+vSn.z)*5.3+sin(vSn.y*3.1)*2.));':''}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.59,.73),sk*uSnow*(.9+.08*sq)*${k.toFixed(2)});}
#include <alphatest_fragment>`)}
const snowOnly=m=>{const pv=m.onBeforeCompile;m.onBeforeCompile=s=>{pv.call(m,s);if(!/vSn/.test(s.vertexShader))snowy(s,m)};m.customProgramCacheKey=()=>'nksnow';return m};
function patch(m,o={}){m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.uniforms.uSun=U.sun;s.uniforms.uSunC=U.sunC;if(!U.cam.value)U.cam.value=new T.Vector3();s.uniforms.uCam=U.cam;s.uniforms.uCut=U.cut;s.uniforms.uCutK=U.cutK;
  let v=s.vertexShader,f=s.fragmentShader;
  if(o.wind)v=v.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 vec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);
#else
 vec3 ip=vec3(0.);
#endif
 float gu=.55+.45*sin(uT*.6+ip.x*.03+ip.z*.02);
 ${o.wind==='grass'?`float hh=uv.y*uv.y;float fd=1.-smoothstep(${o.far}.*.68,${o.far}.,distance(uCam.xz,ip.xz));transformed.y*=fd;transformed.x+=(sin(uT*2.1+ip.x*.35+ip.z*.2)*.16+.1)*hh*gu;transformed.z+=cos(uT*1.7+ip.z*.4)*.09*hh*gu;vTip=uv.y;vGu=smoothstep(.2,1.,sin(uT*.9-ip.x*.11-ip.z*.07)*.5+.5);`
  :`float hh=clamp(position.y*.09,0.,1.4);transformed.x+=(sin(uT*1.1+ip.x)*.22+sin(uT*3.1+position.x*2.+position.z)*.05)*hh*gu;transformed.z+=(cos(uT*.9+ip.z)*.16+cos(uT*2.7+position.z*2.)*.05)*hh*gu;${o.leaf?'vTip=.8;vGu=0.;':''}`}`);
  v='uniform float uT;uniform vec3 uCam;varying vec3 vVP;'+(o.wind?'varying float vTip;varying float vGu;':'')+'\n'+v.replace('#include <project_vertex>','#include <project_vertex>\n vVP=mvPosition.xyz;');
  f='uniform float uCut;uniform float uCutK;varying vec3 vVP;\n'+f.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
 if(uCut>0.){float cz=-vVP.z;if(cz<uCut-1.4){float q=length(vVP.xy*vec2(1.,.85))/max(cz,.1);float h=max(smoothstep(uCutK*1.7,uCutK,q),smoothstep(3.6,2.,cz));if(h>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}}`);
  if(o.leaf)f=f.replace(/\( gl_FrontFacing \) \?/g,'true ?');
  if(o.leaf&&o.wind)f='uniform vec3 uSun;uniform vec3 uSunC;varying float vTip;varying float vGu;\n'+f.replace('#include <fog_fragment>',`{vec3 sv=normalize((viewMatrix*vec4(uSun,0.)).xyz);float bk=pow(max(dot(normalize(vVP),sv),0.),3.);
 gl_FragColor.rgb+=diffuseColor.rgb*uSunC*(bk*.55*vTip+vGu*vTip*vTip*.09);${o.wind==='grass'?'gl_FragColor.rgb*=mix(.74,1.05,smoothstep(0.,.6,vTip));':''}}
#include <fog_fragment>`);
  s.vertexShader=v;s.fragmentShader=f;snowy(s,m,o.snow??1)};m.customProgramCacheKey=()=>'nkl'+JSON.stringify(o);return m}
const solidM=(k,t,o={})=>MAT[k]||(MAT[k]=patch(new T.MeshStandardMaterial(Object.assign({map:t?tex(t):null,bumpMap:t?tex(t):null,bumpScale:.05,roughness:.96,userData:{lin:1}},o))));
const M={plank:()=>solidM('plank','plank'),log:()=>solidM('log','bark'),thatch:()=>solidM('thatch','thatch',{bumpScale:.08}),stone:()=>solidM('stone','stone',{bumpScale:.08}),end:()=>solidM('end',null,{color:lin('#b98a55')}),dark:()=>solidM('dark',null,{color:lin('#1a100a')}),
 glow:()=>solidM('glow',null,{color:lin('#ff9a3c'),emissive:lin('#ff8a2c'),emissiveIntensity:1.1}),iron:()=>solidM('iron',null,{color:lin('#4a4a4c'),roughness:.55,metalness:.4}),
 fringe:()=>MAT.fringe||(MAT.fringe=patch(new T.MeshLambertMaterial({map:tex('fringe'),alphaTest:.4,side:T.DoubleSide}),{leaf:1})),
 col:c=>solidM('c'+c,null,{color:lin(c),roughness:.8})};

/* ---------- a small builder: many simple parts become a few meshes ---------- */
function builder(){const P=new Map(),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),b={y:0};
 b.add=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const g=geo.index?geo.toNonIndexed():geo.clone();q.setFromEuler(e.set(rx,ry,rz,'YXZ'));m4.compose(new T.Vector3(x,y+b.y,z),q,new T.Vector3(1,1,1));g.applyMatrix4(m4);if(!P.has(mat))P.set(mat,[]);P.get(mat).push(g);return b};
 b.box=(w,h,d,mat,x,y,z,rx,ry,rz,o={})=>{const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv,t=o.t||3,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k,u=uv.getX(i)*D[f][0]/t,v=uv.getY(i)*D[f][1]/t;if(o.swap)uv.setXY(i,v,u);else uv.setXY(i,u,v)}return b.add(g,mat,x,y,z,rx,ry,rz)};
 b.log=(r,l,x,y,z,rx,ry,rz,mat)=>{const g=new T.CylinderGeometry(r*.92,r,l,8,1,true),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*l/3);b.add(g,mat||M.log(),x,y,z,rx,ry,rz);for(const s of[1,-1]){const c=new T.CircleGeometry(s>0?r*.92:r,8);c.rotateX(-s*Math.PI/2);c.translate(0,s*l/2,0);b.add(c,M.end(),x,y,z,rx,ry,rz)}return b};
 b.done=()=>{const G=new T.Group();P.forEach((l,mat)=>{const n=l.reduce((a,g)=>a+g.attributes.position.count,0),out=new T.BufferGeometry();for(const [k,s] of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*s);let o=0;l.forEach(g=>{a.set(g.attributes[k].array,o);o+=g.attributes[k].array.length});out.setAttribute(k,new T.BufferAttribute(a,s))}l.forEach(g=>g.dispose());const me=new T.Mesh(out,mat);me.castShadow=me.receiveShadow=true;G.add(me)});const s=new T.Box3().setFromObject(G);G.userData.r=Math.max(s.max.x-s.min.x,s.max.z-s.min.z)/2;G.userData.h=s.max.y;return G};
 return b}

/* a gabled thatched roof in ragged layers; ridge runs along z */
function roof(b,W,L,H,R,over=1.1){const ex=W/2+over,ey=H-over*.75,len=Math.hypot(ex,R-ey),a=Math.atan2(R-ey,ex),n=3,LL=L+1.6;
 for(const s of[1,-1]){for(let i=0;i<n;i++){const t0=i/n,t1=Math.min(1,(i+1)/n+.05),mid=(t0+t1)/2,seg=len*(t1-t0),up=.16+(n-1-i)*.13,cx=s*(ex*mid+Math.sin(a)*up),cy=R-(R-ey)*mid+Math.cos(a)*up;
   b.box(seg,.24,LL-i*.12,M.thatch(),cx,cy,0,0,0,-s*a,{t:2.6,swap:1});
   const fx=s*(ex*t1+Math.sin(a)*up),fy=R-(R-ey)*t1+Math.cos(a)*up,g=new T.PlaneGeometry(LL-i*.12,.62),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*LL/3);g.rotateY(Math.PI/2);b.add(g,M.fringe(),fx+s*.17,fy-.12,0,0,0,s*(Math.PI/2-a)*.72)}
  /* barge boards that cross above the ridge */
  for(const z of[LL/2+.05,-LL/2-.05]){const l=len+1.5,k=(len-1.5)/2/len;b.box(l,.34,.16,M.plank(),s*ex*k,R-(R-ey)*k+.3,z+(s>0?.09:-.09),0,0,-s*a,{swap:1})}}
 b.log(.2,LL+1.2,0,R+.52,0,Math.PI/2,0,0)}

/* a timber longhouse: planks, log posts, thatch, warm door */
function hall(b,W,L,H,o={}){const R=H+W*.66;
 b.box(W+.5,.6,L+.5,M.stone(),0,.1,0,0,0,0,{t:2});
 for(const s of[1,-1])b.box(.22,H,L,M.plank(),s*W/2,H/2+.3,0);
 const sh=new T.Shape();sh.moveTo(-W/2,0);sh.lineTo(W/2,0);sh.lineTo(W/2,H);sh.lineTo(0,R);sh.lineTo(-W/2,H);sh.closePath();for(const s of[1,-1]){const g=new T.ShapeGeometry(sh),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3);b.add(g,M.plank(),0,.3,s*L/2,0,s>0?0:Math.PI,0)}
 for(const sx of[1,-1]){for(let i=0;i<=3;i++){const z=-L/2+L*i/3;b.log(.19,H+.7,sx*(W/2+.12),H/2+.2,z);if(!o.small)b.log(.13,H*1.02,sx*(W/2+.75),H*.44,z,0,0,sx*.42)}}
 for(const s of[1,-1]){b.log(.17,W+.9,0,H+.3,s*(L/2+.16),0,0,Math.PI/2);b.log(.14,R-H-.2,0,H+(R-H)/2+.2,s*(L/2+.14))}
 const z=L/2+.06,dw=o.small?1.3:1.7,dh=Math.min(H-.1,2.5);b.box(dw,dh,.1,M.dark(),0,dh/2+.35,z);b.box(dw*.36,dh*.62,.12,M.glow(),0,dh*.33+.35,z-.02);
 b.box(dw*.48,dh-.1,.12,M.plank(),-dw*.72,dh/2+.35,z+.42,0,-1.1,0);for(const s of[1,-1])b.log(.15,dh+.3,s*(dw/2+.1),dh/2+.4,z+.1);b.log(.17,dw+.9,0,dh+.5,z+.12,0,0,Math.PI/2);b.box(dw+.7,.26,.9,M.stone(),0,.2,z+.5,0,0,0,{t:2});
 if(o.c)for(const s of[1,-1]){const x=s*(W*.32),y=H*.62+.3;const d=new T.CylinderGeometry(.52,.52,.12,18);d.rotateX(Math.PI/2);b.add(d,M.col(o.c),x,y,z+.1);const k=new T.CylinderGeometry(.56,.56,.08,18,1,true);k.rotateX(Math.PI/2);b.add(k,M.iron(),x,y,z+.12);b.add(new T.SphereGeometry(.15,10,6),M.iron(),x,y,z+.17)}
 roof(b,W,L,H+.3,R+.3,o.over);return R}
function pile(b,x,z,n=4){for(let r=0;r<n-1;r++)for(let i=0;i<n-r;i++)b.log(.24,2.4,x+(i-(n-r-1)/2)*.5,.26+r*.44,z+(((i*7+r*3)%5)-2)*.05,Math.PI/2,0,0)}

const PROTO={};
const BUILD={
 home_A:(b,c)=>{hall(b,5.4,6.8,2.1,{c});pile(b,4.1,-1.4)},
 home_B:(b,c)=>{hall(b,6,5.8,2.2,{c});b.box(1,3.4,1,M.stone(),-1.6,5.3,-1.2,0,0,0,{t:2})},
 tavern:(b,c)=>{hall(b,7.2,9,2.5,{c});pile(b,5.1,-2,5);for(const s of[1,-1]){b.log(.16,3.2,s*2.2,1.6,6.6);b.add(new T.OctahedronGeometry(.32),M.glow(),s*2.2,3.4,6.6)}},
 barracks:(b,c)=>{hall(b,8,10,2.7,{c});for(let i=-3;i<=3;i++)if(i){b.log(.17,2.4,i*1.5,1.2,7.6);const t=new T.ConeGeometry(.17,.45,8);b.add(t,M.end(),i*1.5,2.6,7.6)}},
 blacksmith:(b,c)=>{hall(b,6.4,6.4,2.2,{c});b.box(1.5,6.4,1.5,M.stone(),2.6,3.2,-1.6,0,0,0,{t:2});b.box(1.3,.9,1.3,M.stone(),4.6,.45,2,0,0,0,{t:2});b.box(.9,.14,.9,M.glow(),4.6,.95,2);b.log(.34,.8,-3.8,.4,4.4);b.box(1,.3,.42,M.iron(),-3.8,.95,4.4)},
 lumbermill:(b,c)=>{hall(b,6,7.4,2.1,{c});pile(b,5,0,6);pile(b,-5,.6,5)},
 church:(b,c)=>{hall(b,7,8.4,2.9,{c});b.y=5.2;hall2(b,4.2,5,2);b.y=8.9;hall2(b,2.4,2.8,1.5);b.y=0;const s=new T.ConeGeometry(.85,3.6,8);b.add(s,M.plank(),0,14.4,0);b.add(new T.OctahedronGeometry(.3),M.glow(),0,16.4,0)},
 market:(b,c)=>{for(const x of[-2.6,2.6])for(const z of[-1.8,1.8])b.log(.17,2.8,x,1.4,z);b.y=0;roof2(b,5.6,4.4,2.7);b.box(5,.9,.9,M.plank(),0,.5,1.7);b.box(5.3,.12,1.2,M.plank(),0,1,1.75);['#b8402e','#c98a2a','#5f8a34','#8a3a5a'].forEach((k,i)=>{for(let j=0;j<5;j++)b.add(new T.SphereGeometry(.15,8,6),M.col(k),-1.9+i*1.25+(j%3)*.26-.26,1.2+(j>2?.2:0),1.65+(j%2)*.24)})}
};
function hall2(b,W,L,H){const R=H+W*.7;for(const s of[1,-1]){b.box(.2,H,L,M.plank(),s*W/2,H/2,0);const sh=new T.Shape();sh.moveTo(-W/2,0);sh.lineTo(W/2,0);sh.lineTo(W/2,H);sh.lineTo(0,R);sh.lineTo(-W/2,H);const g=new T.ShapeGeometry(sh),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3);b.add(g,M.plank(),0,0,s*L/2,0,s>0?0:Math.PI,0)}roof(b,W,L,H,R,.7)}
function roof2(b,W,L,H){roof(b,W,L,H,H+W*.42,.7)}
const ACC={blue:'#2f5d8a',yellow:'#b8862c',red:'#8f2f2a',green:'#3f6b34'};
/* stands in for the toy buildings; returns null for the ones we keep */
function building(name){const m=/^building_(.+?)_(blue|yellow|red|green)$/.exec(name);if(!m||!BUILD[m[1]])return null;if(!PROTO[name]){const b=builder();BUILD[m[1]](b,ACC[m[2]]);PROTO[name]=b.done()}const p=PROTO[name],o=p.clone(true);o.userData={r:p.userData.r,h:p.userData.h};return o}
function hut(){if(!PROTO.hut){const b=builder();hall(b,4.4,5,1.8,{small:1,over:.9});PROTO.hut=b.done()}return PROTO.hut.clone(true)}
function logPile(n=4){const k='pile'+n;if(!PROTO[k]){const b=builder();for(let r=0;r<n;r++)for(let i=0;i<n+1-r;i++)b.log(.3,3.4,(i-(n-r)/2)*.62,.32+r*.54,(((i*7+r*3)%5)-2)*.08,Math.PI/2,0,0);PROTO[k]=b.done()}return PROTO[k].clone(true)}
function fence(len=8){const k='fence'+len;if(!PROTO[k]){const b=builder();for(let i=0;i<=len*1.6;i++){const x=-len/2+i/1.6,h=1.7+((i*5)%4)*.12;b.log(.16,h,x,h/2-.1,0,0,0,((i*3)%5-2)*.02);const c=new T.ConeGeometry(.155,.34,8);b.add(c,M.end(),x,h+.05,0)}for(const y of[.55,1.25])b.log(.09,len+.6,0,y,.2,0,0,Math.PI/2);PROTO[k]=b.done()}return PROTO[k].clone(true)}
/* chopping block, bench and a cart-like rack: small things that make a yard look lived in */
function yard(){if(!PROTO.yard){const b=builder();b.log(.5,.8,0,.4,0);b.box(.1,.9,.1,M.plank(),.1,1.1,0,0,0,.5);b.box(.36,.24,.07,M.iron(),-.12,1.42,0,0,0,.5);for(let i=0;i<7;i++)b.log(.12,.8,1+(i*37%10)/9,.13,(i*53%17)/9-1,Math.PI/2,i*1.3,0);b.box(2.6,.14,.7,M.plank(),-2.4,.75,.4,0,.3,0,{swap:1});for(const x of[-3.3,-1.5])b.log(.14,.75,x,.36,.4+(x+2.4)*-.3);PROTO.yard=b.done()}return PROTO.yard.clone(true)}

/* ---------- trees ---------- */
function geom(){const p=[],n=[],u=[],c=[],o={tri(...v){for(const [P,N,UV,C] of v){p.push(...P);n.push(...N);u.push(...UV);c.push(C,C,C)}},done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeBoundingSphere();return g}};return o}
const nz=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]};
function wood(parts){const g=[];parts.forEach(([r0,r1,h,x,y,z,rx,rz])=>{const c=new T.CylinderGeometry(r1,r0,h,7,1,true).toNonIndexed(),uv=c.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*h/3.5);c.translate(0,h/2,0);c.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx||0,0,rz||0)));c.translate(x,y,z);g.push(c)});const n=g.reduce((a,b)=>a+b.attributes.position.count,0),out=new T.BufferGeometry();for(const [k,s] of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*s);let o=0;g.forEach(q=>{a.set(q.attributes[k].array,o);o+=q.attributes[k].array.length});out.setAttribute(k,new T.BufferAttribute(a,s))}out.computeBoundingSphere();return out}
function conifer(H,R,y0,tiers,seed){const r=rng(seed),g=geom();for(let t=0;t<tiers;t++){const f=t/(tiers-1),y=y0+(H-y0)*Math.pow(f,.92),len=R*Math.pow(1-f,.8)+R*.13,k=Math.round(8-f*4),a0=r()*7;
  for(let i=0;i<k;i++){const a=a0+i/k*Math.PI*2+(r()-.5)*.35,l=len*(.82+r()*.3),w=l*.47+R*.06,dr=l*(.36-f*.5)+(r()-.5)*.2,ca=Math.cos(a),sa=Math.sin(a),pt=(o,s,h)=>[ca*o-sa*s,y+h,sa*o+ca*s],N=nz(ca*.62,.85,sa*.62),lo=.62+f*.38,A=[pt(0,0,.12*l),N,[.5,0],.34*lo],B=[pt(l,0,-dr),N,[.5,1],1.08*lo],C=[pt(0,-w,-.06*l),nz(ca*.5+sa*.5,.6,sa*.5-ca*.5),[0,0],.36*lo],E=[pt(l*.94,-w,-dr-.2*l),nz(ca*.5+sa*.5,.6,sa*.5-ca*.5),[0,1],lo],F=[pt(0,w,-.06*l),nz(ca*.5-sa*.5,.6,sa*.5+ca*.5),[1,0],.36*lo],Q=[pt(l*.94,w,-dr-.2*l),nz(ca*.5-sa*.5,.6,sa*.5+ca*.5),[1,1],lo];
   g.tri(A,C,E,A,E,B,A,B,Q,A,Q,F)}}
 for(let i=0;i<3;i++){const a=i*Math.PI/3,x=Math.cos(a)*R*.2,z=Math.sin(a)*R*.2,N=[0,1,0],y=H-R*.35,h=R*.6;g.tri([[-x,y,-z],N,[0,0],.9],[[x,y,z],N,[1,0],.9],[[x,y+h,z],N,[1,1],1.1],[[-x,y,-z],N,[0,0],.9],[[x,y+h,z],N,[1,1],1.1],[[-x,y+h,-z],N,[0,1],1.1])}return g.done()}
function broad(o,seed){const r=rng(seed),g=geom(),cy=o.y,B=[[0,cy+o.h*.5,0,1]];for(let i=0;i<o.blobs;i++){const a=i/o.blobs*Math.PI*2+r()*.7,e=r();B.push([Math.cos(a)*o.R*(.45+r()*.3),cy+(e-.45)*o.h*.9,Math.sin(a)*o.R*(.45+r()*.3),.7+r()*.3])}
 for(const [bx,by,bz,bs] of B)for(let i=0;i<o.cards;i++){const u=r()*2-1,a=r()*7,q=Math.sqrt(1-u*u),dx=q*Math.cos(a),dy=u,dz=q*Math.sin(a),rad=o.R*.42*bs*(.6+r()*.4),x=bx+dx*rad,y=by+dy*rad*.85,z=bz+dz*rad,s=o.size*(.75+r()*.5);
  const N=nz(dx+(r()-.5)*.9,dy+.35,dz+(r()-.5)*.9),up=nz(r()-.5,1,r()-.5),X=nz(N[1]*up[2]-N[2]*up[1],N[2]*up[0]-N[0]*up[2],N[0]*up[1]-N[1]*up[0]),Y=[N[1]*X[2]-N[2]*X[1],N[2]*X[0]-N[0]*X[2],N[0]*X[1]-N[1]*X[0]];
  const v=(p,q2)=>[x+(X[0]*p+Y[0]*q2)*s,y+(X[1]*p+Y[1]*q2)*s,z+(X[2]*p+Y[2]*q2)*s],nn=P=>nz(P[0],(P[1]-cy)*.9+o.R*.35,P[2]),ao=P=>Math.min(1.12,.3+.5*Math.hypot(P[0],(P[1]-cy)*.8,P[2])/o.R+.34*Math.max(0,Math.min(1,(P[1]-cy+o.h*.6)/(o.h*1.3)))),V=(p,q2)=>{const P=v(p,q2);return[P,nn(P),[(p+1)/2,(q2+1)/2],ao(P)]};
  const a1=V(-1,-1),b1=V(1,-1),c1=V(1,1),d1=V(-1,1);g.tri(a1,b1,c1,a1,c1,d1)}return g.done()}
const KIND={};
function kind(k){if(KIND[k])return KIND[k];if(window.nkScenery&&/^(palm|cactus)/.test(k)){Object.assign(KIND,window.nkScenery.kinds());return KIND[k]}let w,l,bk='bark',lt='leaves';
 if(k==='pine'){w=wood([[.34,.07,11,0,-.4,0]]);l=conifer(12,3.5,1.7,10,41);lt='needles'}
 else if(k==='fir'){w=wood([[.26,.06,8,0,-.4,0]]);l=conifer(8.6,2.9,.7,8,77);lt='needles'}
 else if(k==='crown'){w=null;l=conifer(1,.24,0,9,19);lt='needles'}
 else if(k==='birch'){w=wood([[.24,.1,8,0,-.4,0,.03,.04],[.08,.03,2.4,.1,4.6,0,.6,.5],[.08,.03,2.2,.1,5.4,0,-.6,-.4]]);l=broad({y:7.4,h:4.2,R:2.3,blobs:7,cards:8,size:1.05},51);bk='birch'}
 else if(k==='bush'){w=null;l=broad({y:.8,h:1.1,R:1.4,blobs:4,cards:6,size:.7},91)}
 else{w=wood([[.55,.36,4.4,0,-.5,0,.03,-.04],[.3,.1,3.6,.05,3.4,0,.55,.35],[.28,.1,3.6,0,3.2,0,-.5,.5],[.28,.1,3.4,0,3.5,0,.1,-.7]]);l=broad({y:6.6,h:4,R:3.7,blobs:9,cards:9,size:1.35},61)}
 return KIND[k]={w,l,bk,lt}}
function leafMat(lt){return MAT['leaf'+lt]||(MAT['leaf'+lt]=patch(new T.MeshLambertMaterial({map:tex(lt),alphaTest:.3,alphaToCoverage:true,side:T.DoubleSide,vertexColors:true}),{wind:'tree',leaf:1}))}
function leafDepth(lt){return MAT['dep'+lt]||(MAT['dep'+lt]=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex(lt),alphaTest:.36,side:T.DoubleSide}))}
const COL={pine:['#38612f','#2d5230','#456b32'],fir:['#3d6b34','#2f5a36','#54793a'],crown:['#2f5630','#38612f'],oak:['#6b9a35','#558432','#7fa63c'],birch:['#8fae3e','#7da03a','#a3b548'],bush:['#5a8a34','#6d9440'],
 palm:['#6f9a38','#5d8a34','#86a544'],autumn:['#c8702a','#b8502a','#d19a35','#a5432a'],violet:['#7d6bb5','#9a7cc4','#5f69a8']};
/* list: [{k,x,y,z,s,pal?}] ; split into squares of the map, so only what the camera sees is drawn */
function trees(list,q=0){const G=new T.Group(),by={},r=rng(1234);list.forEach(t=>{const c=t.k+'|'+Math.floor((t.x+300)/120)+'|'+Math.floor((t.z+300)/120);(by[c]=by[c]||[]).push(t)});
 const D=new T.Object3D(),col=new T.Color();for(const c in by){const l=by[c],K=kind(l[0].k),ox=l.reduce((a,t)=>a+t.x,0)/l.length,oz=l.reduce((a,t)=>a+t.z,0)/l.length;let far=0,hi=0;l.forEach(t=>{far=Math.max(far,Math.hypot(t.x-ox,t.z-oz)+8*t.s);hi=Math.max(hi,Math.abs(t.y)+16*(t.sy||t.s))});
  for(const w of[1,0]){const src=w?K.w:K.l;if(!src)continue;const g=new T.BufferGeometry();for(const a in src.attributes)g.setAttribute(a,src.attributes[a]);g.boundingSphere=new T.Sphere(new T.Vector3(ox,0,oz),Math.hypot(far,hi));
   const m=new T.InstancedMesh(g,w?K.mt||solidM('tr'+K.bk,K.bk):leafMat(K.lt),l.length);l.forEach((t,i)=>{D.position.set(t.x,t.y,t.z);D.rotation.set(t.rx||0,t.ry??(t.x*7.3+t.z*3.1)%6.28,0);D.scale.set(t.s,t.sy||t.s,t.s);D.updateMatrix();m.setMatrixAt(i,D.matrix);if(!w){const P=COL[t.pal]||COL[t.k];col.set(P[r()*P.length|0]).convertSRGBToLinear().multiplyScalar(1.15+r()*.45);m.setColorAt(i,col)}});
   if(!w)m.customDepthMaterial=leafDepth(K.lt);m.castShadow=true;m.receiveShadow=true;m.raycast=()=>{};G.add(m)}}return G}

/* ---------- thick grass in squares that follow the hero ---------- */
function grass(L,okAt,colAt,q,me,own){const TL=8,GN=[10,8,8,6][q]||6,PT=[92,74,46,34][q]||34,far=TL*GN/2-2,g=geom(),N=[0,1,0];for(let k=0;k<3;k++){const a=k*Math.PI/3+.2,x=Math.cos(a)*.75,z=Math.sin(a)*.75,o=(k-1)*.12;g.tri([[-x+o,0,-z],N,[0,0],1],[[x+o,0,z],N,[1,0],1],[[x+o,.72,z],N,[1,1],1],[[-x+o,0,-z],N,[0,0],1],[[x+o,.72,z],N,[1,1],1],[[-x+o,.72,-z],N,[0,1],1])}
 const mat=patch(new T.MeshLambertMaterial({map:tex('grass'),alphaTest:.3,alphaToCoverage:true,side:T.DoubleSide}),{wind:'grass',leaf:1,far}),im=new T.InstancedMesh(own?own.geo:g.done(),own?own.mat(far):mat,PT*GN*GN);im.frustumCulled=false;im.receiveShadow=true;im.raycast=()=>{};
 const D=new T.Object3D(),c=new T.Color(),gy=new T.Color(),tl=new Map(),free=[...Array(GN*GN).keys()],todo=[];let lx=1e9,lz=1e9;
 im.instanceMatrix.setUsage(T.DynamicDrawUsage);D.scale.setScalar(0);D.updateMatrix();for(let i=0;i<PT*GN*GN;i++){im.setMatrixAt(i,D.matrix);im.setColorAt(i,c)}
 const fill=(sl,tx,tz)=>{const r=rng(((tx*73856093^tz*19349663)&0x7ffffff)+7),near=L.col.filter(k=>Math.abs(k.x-(tx+.5)*TL)<TL+k.r&&Math.abs(k.z-(tz+.5)*TL)<TL+k.r);r();for(let k=0;k<PT;k++){const x=(tx+r())*TL,z=(tz+r())*TL,ok=okAt(x,z,r())&&near.every(n=>Math.hypot(x-n.x,z-n.z)>n.r*.82),ed=ok&&L.pathD?Math.min(1,Math.max(0,(L.pathD(x,z)-2.6)/4)):1,s=ok?(.72+r()*.75)*(.42+.58*ed):0;D.position.set(x,ok?L.H(x,z)-.1:-99,z);D.rotation.set((r()-.5)*.2,r()*7,(r()-.5)*.2);D.scale.set(s,s*(.7+r()*.75),s);D.updateMatrix();im.setMatrixAt(sl*PT+k,D.matrix);if(ok){colAt(x,z,c);const lu=c.r*.35+c.g*.55+c.b*.1;c.lerp(gy.setRGB(lu,lu,lu),.18);c.multiplyScalar(.85+r()*.5);c.r*=1+r()*.3}im.setColorAt(sl*PT+k,c)}};
 const tick=()=>{const p=me();if(!p)return;const cx=Math.round(p.x/TL),cz=Math.round(p.z/TL);if(cx!==lx||cz!==lz){const jump=Math.abs(cx-lx)+Math.abs(cz-lz)>3;lx=cx;lz=cz;const want=new Set();for(let a=0;a<GN;a++)for(let b=0;b<GN;b++)want.add((cx-GN/2+a)+','+(cz-GN/2+b));for(const [k,sl] of tl)if(!want.has(k)){tl.delete(k);free.push(sl)}todo.length=0;for(const k of want)if(!tl.has(k))todo.push(k);if(jump)while(todo.length)one();}
  /* a few squares per frame, so running never stutters */
  for(let i=0;i<3&&todo.length;i++)one();if(dirty){dirty=false;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}};
 let dirty=false;const one=()=>{const k=todo.pop(),sl=free.pop();if(sl==null)return;const [a,b]=k.split(',').map(Number);fill(sl,a,b);tl.set(k,sl);dirty=true};
 return {mesh:im,tick}}

/* wild flowers in loose drifts, drawn only near the player */
const FLO={coast:['#fff4d8','#ffb35a','#ff7f7f'],forest:['#f4f0ff','#b79cff','#ffd86a'],autumn:['#ffcf6a','#e8743a'],crystal:['#9ad8ff','#d6a8ff'],island:['#ffffff','#8fb8ff','#ffd24a'],hub:['#ffffff','#ffd24a','#7fa8ff','#ff8f9e']};
function flowers(L,okAt,n){const P=FLO[L.ld.env]||(L.ld.env==='desert'?null:FLO.hub);if(!P||!n)return null;const g=geom(),N=[0,1,0];for(let k=0;k<2;k++){const a=k*Math.PI/2+.4,x=Math.cos(a)*.3,z=Math.sin(a)*.3;g.tri([[-x,0,-z],N,[0,0],1],[[x,0,z],N,[1,0],1],[[x,.62,z],N,[1,1],1],[[-x,0,-z],N,[0,0],1],[[x,.62,z],N,[1,1],1],[[-x,.62,-z],N,[0,1],1])}
 const m=patch(new T.MeshLambertMaterial({map:tex('flower'),alphaTest:.3,alphaToCoverage:true,side:T.DoubleSide}),{wind:'grass',leaf:1,far:46}),im=new T.InstancedMesh(g.done(),m,n),D=new T.Object3D(),c=new T.Color(),r=rng(4242);let i=0;
 for(let t=0;t<n&&i<n;t++){const a=r()*6.283,d=9+Math.sqrt(r())*150,X=Math.cos(a)*d,Z=Math.sin(a)*d,h=P[r()*P.length|0],q=4+r()*9|0;for(let k=0;k<q&&i<n;k++){const x=X+(r()+r()-1)*4,z=Z+(r()+r()-1)*4;if(!okAt(x,z,.6)||L.col.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.3))continue;const s=.75+r()*.6;D.position.set(x,L.H(x,z)-.04,z);D.rotation.set(0,r()*7,0);D.scale.set(s,s,s);D.updateMatrix();im.setMatrixAt(i,D.matrix);im.setColorAt(i,c.copy(lin(h)).multiplyScalar(1.1));i++}}
 im.count=i;im.frustumCulled=false;im.raycast=()=>{};return im}

/* ---------- the ground: earth, trodden paths with pebbles, litter and moss, all worked out per pixel ---------- */
function groundMat(path,grit,wetOk,real){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1}),pc=lin(path);snowOnly(m);const pv=m.onBeforeCompile;
 m.onBeforeCompile=s=>{pv.call(m,s);Object.assign(s.uniforms,{uGr:{value:grit},uPc:{value:pc},uWet:U.wet,uLo:U.lo},real?{uSo:{value:real.soil},uSn:{value:real.soilN},uRk:{value:real.wallN}}:{});
  s.vertexShader='attribute float pth;varying float vPth;varying vec3 vGW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPth=pth;vGW=position;');
  s.fragmentShader=(real?'uniform sampler2D uSo,uSn,uRk;':'')+'uniform sampler2D uGr;uniform vec3 uPc;uniform float uWet,uLo;varying float vPth;varying vec3 vGW;float gPa=0.;vec2 gNm=vec2(0.);float gPud=0.;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec2 p=vGW.xz;vec3 a=texture2D(uGr,p*.031).rgb,b=texture2D(uGr,p*.13+.31).rgb;vec2 fq=p*.41+a.rg*.05;vec3 c=texture2D(uGr,fq).rgb,k=vec3(.5);
 ${real?'':`if(uLo<.5){/* a slow phone skips the finest grain and the pebbles */k=texture2D(uGr,p*1.37+a.gb*.03).rgb;float e=.012;gNm=vec2(texture2D(uGr,fq+vec2(e,0.)).r,texture2D(uGr,fq+vec2(0.,e)).r)*2.1-c.r*2.1;}`}
 float near=1.-smoothstep(14.,46.,-vVPz());
 float pa=smoothstep(.55,-.55,vPth-3.1+(b.r-.5)*2.6+(a.r-.5)*1.6);gPa=pa;
 vec3 earth,way;${real?'':`earth=diffuseColor.rgb*mix(.7,1.28,smoothstep(.25,.75,a.r*.55+b.r*.45));earth=mix(earth,earth*vec3(1.12,.98,.74),smoothstep(.52,.72,b.r)*.6);earth*=mix(.82,1.12,c.g)*mix(.72,1.2,k.r*.6+k.g*.4)*mix(1.,.56,smoothstep(1.2,2.4,vPth)*near);earth=mix(earth,earth*vec3(.74,.94,.8),near);
 way=mix(diffuseColor.rgb,uPc,.8)*mix(.74,1.2,b.r*.5+c.r*.5)*mix(.9,1.08,c.g);way*=mix(1.,.8,smoothstep(.62,.3,b.b)*.5)*mix(.78,1.16,k.r*.55+k.g*.45);way*=mix(1.,.8,smoothstep(.5,.1,k.b)*near);
 `}float sTo=0.;/* small stones pressed into the path, only on the painted ground */
 ${real?'':`if(uLo<.5&&pa*near>.01){vec2 g=p*1.9,id=floor(g),f=fract(g)-.5;float h1=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453),h2=fract(h1*57.31);vec2 q=f-vec2(h1-.5,h2-.5)*.42;q.x*=1.+h2*.6;float R=.09+.14*fract(h1*13.7),st=step(.7,fract(h1*91.7))*smoothstep(R,R-.07,length(q))*pa*near;
 float rim=step(.7,fract(h1*91.7))*smoothstep(R+.12,R,length(q))*pa*near;way*=1.-rim*.35;way=mix(way,mix(uPc,vec3(.13,.125,.115),.7)*(.75+h2*.5)*mix(.8,1.2,c.g),st);gNm=mix(gNm,-q/R*.35,st);sTo=st;}`}
 ${real?`/* real earth: two sizes of the same picture, so that it never repeats in a visible way; bare rock where it is steep */
 {vec2 p1=p*.235,p2=mat2(.80,.60,-.60,.80)*p*.093+.37;vec3 s1=texture2D(uSo,p1).rgb,s2=texture2D(uSo,p2).rgb,n1=texture2D(uSn,p1).rgb,n2=texture2D(uSn,p2).rgb;float w=smoothstep(.35,.65,a.r*.6+b.g*.4+(n2.b-n1.b)*.5);s1=mix(s1,s2,w*.75);vec3 ns=mix(n1,n2,w*.75);
  float lm=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 ti=mix(vec3(1.),diffuseColor.rgb/(lm+.015),.55);earth=s1*ti*mix(.62,1.0,smoothstep(.03,.22,lm))*mix(.7,1.2,a.r);way=s1*mix(vec3(1.),uPc/(dot(uPc,vec3(.3,.6,.1))+.015),.25)*mix(.38,.62,b.r);
  float st=1.-smoothstep(.74,.93,inverseTransformDirection(normalize(vNormal),viewMatrix).y+(b.r-.5)*.25);earth=mix(earth,vec3(.050,.047,.045)*(.45+1.4*ns.b)*mix(.7,1.3,c.r),st);gNm=-(ns.xy*2.-1.)*mix(1.4,2.2,st);sTo=0.;}`:''}
 diffuseColor.rgb=mix(earth,way,pa);diffuseColor.rgb*=1.-.22*smoothstep(.5,0.,abs(pa-.5))*(1.-sTo);
 gPud=${wetOk?'uWet*smoothstep(.42,.3,b.r*.6+a.r*.4)*pa':'0.'};diffuseColor.rgb*=1.-uWet*.32;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45,gPud);gNm*=1.-gPud*.95;}`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize((viewMatrix*vec4(normalize(inverseTransformDirection(normal,viewMatrix)+vec3(-gNm.x,0.,-gNm.y)*(1.-smoothstep(10.,60.,-vVPz()))),0.)).xyz);')
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(mix(1.,.72,uWet),.08,gPud);')
  .replace('void main() {','float vVPz(){return -vViewPosition.z;}\nvoid main() {')};
 m.customProgramCacheKey=()=>'nkground'+(wetOk?1:0)+(real?'r':'');return m}

/* people and beasts: a thin line of sky light around them, and reflections on metal */
const HEROM=new Set();let ENVT=null;
function lift(root){root.traverse(o=>{if(!o.isMesh||o.userData.lft)return;o.userData.lft=1;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m.isMeshStandardMaterial||m.userData.lft||m.transparent)continue;m.userData.lft=1;const own=Object.prototype.hasOwnProperty,pv=own.call(m,'onBeforeCompile')?m.onBeforeCompile:null,pk=own.call(m,'customProgramCacheKey')?m.customProgramCacheKey():pv?pv.toString():'';
  m.onBeforeCompile=function(s,R){pv?.call(m,s,R);s.uniforms.uRim=U.rim;s.uniforms.uSn2=U.sun;s.uniforms.uSnC=U.sunC;s.fragmentShader='uniform vec3 uRim;uniform vec3 uSn2;uniform vec3 uSnC;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 rn=normalize(normal),rv=normalize(vViewPosition);float fr=pow(1.-clamp(dot(rn,rv),0.,1.),3.);vec3 sv=normalize((viewMatrix*vec4(uSn2,0.)).xyz);float up=clamp((viewMatrix*vec4(0.,1.,0.,0.)).y*rn.y+.45,0.,1.);
 totalEmissiveRadiance+=(diffuseColor.rgb*.7+.06)*fr*(uRim*up+uSnC*.5*pow(clamp(dot(rn,sv)*.5+.5,0.,1.),2.));}`)};
  m.customProgramCacheKey=()=>pk+'|lift';m.needsUpdate=true;if(m.metalness>.05||m.roughness<.6){HEROM.add(m);m.envMap=ENVT;m.envMapIntensity=.75}}})}
/* a small picture of this land's sky that shiny things reflect */
let PM=null,PMR=null,ENVRT=null;
function envFrom(R,sky,low){try{if(PMR!==R){PMR=R;PM=new T.PMREMGenerator(R);ENVRT=null}/* a new drawing surface each time the game opens */const sc=new T.Scene(),u=sky.material.uniforms,A=u.a.value.clone().convertSRGBToLinear(),B=u.b.value.clone().convertSRGBToLinear(),g=new T.SphereGeometry(500,24,16),p=g.attributes.position,ca=new Float32Array(p.count*3),cc=new T.Color(),sd=U.sun.value,nn=1-(u.uN?.value||0)*.8;for(let i=0;i<p.count;i++){const y=p.getY(i)/500,s=Math.max(0,(p.getX(i)*sd.x+p.getY(i)*sd.y+p.getZ(i)*sd.z)/500);cc.copy(B).lerp(A,Math.pow(Math.min(1,Math.max(0,y*1.6+.08)),.7)).multiplyScalar(1.1);const k=(Math.pow(s,40)*9+Math.pow(s,6)*.6)*nn;ca[i*3]=cc.r+k;ca[i*3+1]=cc.g+k*.86;ca[i*3+2]=cc.b+k*.64}g.setAttribute('color',new T.BufferAttribute(ca,3));const d=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false})),f=new T.Mesh(new T.CircleGeometry(600,24),new T.MeshBasicMaterial({color:low,fog:false}));f.rotation.x=-Math.PI/2;f.position.y=-20;sc.add(d,f);const old=ENVRT;ENVRT=PM.fromScene(sc,.03,.5,1500);ENVT=ENVRT.texture;HEROM.forEach(m=>{const had=!!m.envMap;m.envMap=ENVT;if(!had)m.needsUpdate=true});old?.dispose();[d,f].forEach(o=>{o.geometry.dispose();o.material.dispose()})}catch(e){console.warn('env',e)}}

/* ---------- the toy palette becomes wood, straw and moss ---------- */
function repaint(map){const im=map.image,[cv,x]=canvas(im.width,im.height);x.drawImage(im,0,0);const w=im.width/8,h=im.height/4,set=(c,r,a,b,n=1)=>{const g=x.createLinearGradient(0,r*h,0,(r+1)*h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(c*w,r*h,w*n,h)};
 set(1,0,'#cbb994','#8a7550');set(5,0,'#8f6643','#5a3c26');set(6,0,'#7a5436','#3f2918');set(7,0,'#9a7038','#54371c');set(1,1,'#a5834c','#553d20');set(2,1,'#7a5436','#3f2918');set(3,1,'#b08d54','#6a4c28');set(4,1,'#6f8f3c','#3d5f26');set(5,1,'#b08a5a','#7a5836');
 set(0,2,'#8a8f3a','#4c521c');set(1,2,'#3f7036','#1f4226');set(3,2,'#b08a5a','#7a5836',2);set(5,2,'#c9b691','#8a6c48');set(6,2,'#9c4a2a','#5a2418');set(7,2,'#a8503c','#6a2c22');set(0,3,'#a5834c','#553d20');set(1,3,'#96703f','#4c3219');set(2,3,'#b08d54','#6a4c28');set(3,3,'#3f7036','#1f4226');set(4,3,'#b08d54','#6a4c28');
 const t=new T.CanvasTexture(cv);t.flipY=map.flipY;t.encoding=map.encoding;t.wrapS=map.wrapS;t.wrapT=map.wrapT;return t}
function kitMat(m){m.map=repaint(m.map);m.roughness=.95;patch(m);m.needsUpdate=true}

/* ---------- the last pass: bloom, sun shafts, film colors ---------- */
function post(R){const gl=R.getContext();if(!R.capabilities.isWebGL2||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
 const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',cam=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;sc.add(quad);
 const mk=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false,toneMapped:false}),V2=()=>({value:new T.Vector2()});
 const bright=mk({t:{value:null},px:V2()},'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.);c+=min(texture2D(t,v+o*px).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,1.6,l),1.);}');
 const blur=mk({t:{value:null},d:V2()},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
 /* soft shadows where things meet: how much sky each point sees, from the depth picture */
 const ZF='float vz(float d){return -pZ.y/((d*2.-1.)+pZ.x);}vec3 vp(vec2 u,float z){vec2 n=u*2.-1.;return vec3((n.x+pP.z)*-z/pP.x,(n.y+pP.w)*-z/pP.y,z);}';
 const occ=mk({d:{value:null},px:V2(),pP:{value:new T.Vector4()},pZ:V2()},`uniform sampler2D d;uniform vec2 px;uniform vec4 pP;uniform vec2 pZ;${ZF}
 vec3 at(vec2 u){return vp(u,vz(texture2D(d,u).x));}
 void main(){float d0=texture2D(d,v).x;if(d0>.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(v,vz(d0));if(p.z<-70.){gl_FragColor=vec4(1.);return;}
 vec3 r=at(v+vec2(px.x,0.)),l=at(v-vec2(px.x,0.)),t=at(v+vec2(0.,px.y)),b=at(v-vec2(0.,px.y));vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b,n=normalize(cross(dx,dy));
 float ra=1.1,sc=min(ra*pP.y*.5/-p.z,.16),an=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),o=0.;
 for(int i=0;i<10;i++){float k=(float(i)+.6)/10.,a=an+float(i)*2.4;vec2 q=v+vec2(cos(a)*px.x/px.y,sin(a))*sc*k;vec3 w=at(q)-p;float dd=dot(w,w);o+=max(0.,dot(w,n)-.035-.0016*-p.z)/(dd+.06)*max(0.,1.-dd/(ra*ra*1.6));}
 gl_FragColor=vec4(mix(1.,clamp(1.-o*.23,0.,1.),smoothstep(70.,45.,-p.z)),0.,0.,1.);}`);
 const soft=mk({t:{value:null},d:{value:null},o:V2(),pZ:V2()},'uniform sampler2D t;uniform sampler2D d;uniform vec2 o;uniform vec2 pZ;float vz(float q){return -pZ.y/((q*2.-1.)+pZ.x);}void main(){float z=vz(texture2D(d,v).x),s=0.,w=0.;for(int i=-2;i<=2;i++){vec2 u=v+o*float(i);float k=exp(-abs(vz(texture2D(d,u).x)-z)*3.)*(1.-abs(float(i))*.22);s+=texture2D(t,u).r*k;w+=k;}gl_FragColor=vec4(s/w,0.,0.,1.);}');
 const copy=mk({t:{value:null},px:V2()},'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.);c+=min(texture2D(t,v+o*px).rgb,vec3(4.));}gl_FragColor=vec4(c*.25,1.);}');
 const fin=mk({t:{value:null},b:{value:null},w:{value:null},f:{value:null},ao:{value:null},d:{value:null},hd:{value:0},hA:{value:0},hW:{value:0},dof:V2(),sun:{value:new T.Vector3()},ex:{value:1},sat:{value:1},bl:{value:.42},px:V2(),shp:{value:0},pP:{value:new T.Vector4()},pZ:V2(),cw:{value:new T.Matrix4()},sd:{value:new T.Vector3()},sc:{value:new T.Color()},mc:{value:new T.Color()},mi:{value:new T.Vector3()},fl:{value:0},tm:{value:0},gr:{value:new T.Vector4()},gk:{value:new T.Vector4()},gs:V2()},`uniform sampler2D t;uniform sampler2D b;uniform sampler2D w;uniform sampler2D f;uniform sampler2D ao;uniform sampler2D d;uniform float hd,hA,hW,shp,fl,tm;uniform vec2 dof;uniform vec3 sun;uniform float ex,sat,bl;uniform vec2 px;uniform vec4 pP;uniform vec2 pZ;uniform mat4 cw;uniform vec3 sd,sc,mc,mi;uniform vec4 gr,gk;uniform vec2 gs;${ZF}
 float drip(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*127.1)*43758.5453),fract(sin((i+1.)*127.1)*43758.5453),f);}
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec3 c=texture2D(t,v).rgb;
 if(shp>0.){vec3 m=texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb;vec3 e=c-m*.25;c+=clamp(e,-.12*c-.01,.12*c+.01)*shp;}
 if(hd>.5){float q=texture2D(d,v).x;float z=vz(q);bool sky=q>.99999;
  if(hA>.5&&!sky){float a=texture2D(ao,v).r;float lm=dot(c,vec3(.3,.6,.1));a=mix(a,1.,smoothstep(.9,2.2,lm));c*=mix(vec3(.16,.13,.2),vec3(1.),a);}
  if(dof.y>0.){float k=sky?1.:smoothstep(dof.x,dof.x*2.4,-z);c=mix(c,texture2D(f,v).rgb,k*dof.y);}
  if(mi.x>0.){vec3 r=mat3(cw)*vp(v,-1.);float rl=length(r);r/=rl;float D=sky?420.:-z*rl;float s=max(dot(r,sd),0.),g=.55*pow(s,5.)+.45*pow(s,24.);
   if(!sky){c+=sc*g*(1.-exp(-D*.0065))*mi.y;float cy=cw[3].y,k=.16,y=r.y;float od=exp(-max(cy-mi.z,0.)*k)*(abs(y)<.0005?D:(1.-exp(-clamp(D*y*k,-30.,30.)))/(y*k));float fg=1.-exp(-max(od,0.)*mi.x);c=mix(c,mc+sc*g*.5*mi.y,clamp(fg,0.,.72));}}}
 vec3 g=texture2D(b,v).rgb*bl;if(hW>.5)g+=texture2D(w,v).rgb*.34;if(sun.z>0.){vec2 dd=(sun.xy-v)/20.,p=v+dd*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 s=vec3(0.);float ww=1.;for(int i=0;i<20;i++){p+=dd;s+=texture2D(b,p).rgb*ww;ww*=.94;}g+=s*.045*sun.z*vec3(1.,.87,.66);}
 c=(c+g)*ex*(1.+fl);c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722)),mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));c=mix(vec3(l),c,sat*(1.06-.16*smoothstep(.55,.95,(mx-mn)/max(mx,.001))));
 /* the grey of the story: colours run down from the roofs to the ground, in a ring that grows from gr.xy; around gk they stay */
 if(gr.w>0.){float k=gs.x;if(hd>.5){float q=texture2D(d,v).x;if(q<.99999){vec3 w=cw[3].xyz+mat3(cw)*vp(v,vz(q));float e=11.-(gr.z-length(w.xz-gr.xy))*1.5,h=w.y-gs.y+(drip(w.x*1.6+w.z*.9)+drip(w.x*4.1-w.z*3.3)*.5-.75)*3.2;k=smoothstep(e-.35,e+.35,h);
   c=mix(c,mix(vec3(l),c,1.5)*1.12,smoothstep(e-2.4,e-.35,h)*(1.-k)*step(h,e)*.8);k*=smoothstep(gk.w*.78,gk.w,length(w-gk.xyz));}}
  float g1=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(g1)*vec3(.86,.89,.95),k*gr.w);}
 c+=mix(vec3(-.008,.002,.02),vec3(.016,.007,-.012),smoothstep(.1,.65,l));c=mix(c,c*c*(3.-2.*c),.3);
 vec2 q=v-.5;c*=1.-dot(q,q)*.5;c=max(c,0.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+tm)*43758.5453)-.5)/200.,1.);}`);
 const lo={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,type:T.HalfFloatType,depthBuffer:false,stencilBuffer:false};let main=null,a=null,b=null,w1=null,w2=null,f1=null,f2=null,o1=null,o2=null,key='';const sz=new T.Vector2(),sp=new T.Vector3();
 const RT=(k,w,h,x={})=>new T.WebGLRenderTarget(Math.max(8,w|0),Math.max(8,h|0),Object.assign({},lo,x)),all=()=>[main,a,b,w1,w2,f1,f2,o1,o2],drop=()=>{main?.depthTexture?.dispose();all().forEach(t=>t?.dispose());main=a=b=w1=w2=f1=f2=o1=o2=null};
 const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(sc,cam)};
 const smooth=(x,y,n)=>{for(let i=1;i<=n;i++){blur.uniforms.t.value=x.texture;blur.uniforms.d.value.set(i/x.width,0);pass(blur,y);blur.uniforms.t.value=y.texture;blur.uniforms.d.value.set(0,i/x.height);pass(blur,x)}};
 /* rich: the depth effects (soft contact shadows, sun haze, blurred background). They are the first thing a slow phone gives up. */
 const o={ex:1.05,sat:1,rich:true,flash:0,dof:0,focus:12,grey:null,render(scene,camera,dir,q=0,atm=null){R.getDrawingBufferSize(sz);const rich=o.rich&&q<2,k=sz.x+'x'+sz.y+'q'+(q>2?2:q>0?1:0)+(rich?'r':'');if(k!==key){key=k;drop();const opt=Object.assign({},lo,{depthBuffer:true});if(q<3){main=new T.WebGLMultisampleRenderTarget(sz.x,sz.y,opt);main.samples=q>0||o.ph?2:4}else main=new T.WebGLRenderTarget(sz.x,sz.y,opt);if(rich){main.depthTexture=new T.DepthTexture(sz.x,sz.y,T.UnsignedIntType);main.depthTexture.minFilter=main.depthTexture.magFilter=T.NearestFilter;const u={type:T.UnsignedByteType};o1=RT('o',sz.x/2,sz.y/2,u);o2=RT('o',sz.x/2,sz.y/2,u)}a=RT('a',sz.x>>2,sz.y>>2);b=RT('b',sz.x>>2,sz.y>>2);if(q<2){w1=RT('w',sz.x>>4,sz.y>>4);w2=RT('w',sz.x>>4,sz.y>>4)}}
   R.setRenderTarget(main);R.render(scene,camera);const sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;const u=fin.uniforms,e=camera.projectionMatrix.elements,dep=rich?main.depthTexture:null;
   if(rich){for(const m of[occ,soft,fin]){m.uniforms.pP?.value.set(e[0],e[5],e[8],e[9]);m.uniforms.pZ.value.set(e[10],e[14]);m.uniforms.d.value=dep}occ.uniforms.px.value.set(1/o1.width,1/o1.height);pass(occ,o1);soft.uniforms.t.value=o1.texture;soft.uniforms.o.value.set(1/o1.width,0);pass(soft,o2);soft.uniforms.t.value=o2.texture;soft.uniforms.o.value.set(0,1/o1.height);pass(soft,o1);u.ao.value=o1.texture}
   const df=rich&&!o.ph?o.dof:0;if(df>.01){if(!f1){f1=RT('f',sz.x>>2,sz.y>>2);f2=RT('f',sz.x>>2,sz.y>>2)}copy.uniforms.t.value=main.texture;copy.uniforms.px.value.set(1/sz.x,1/sz.y);pass(copy,f1);smooth(f1,f2,2);u.f.value=f1.texture}
   bright.uniforms.t.value=main.texture;bright.uniforms.px.value.set(1/sz.x,1/sz.y);pass(bright,a);smooth(a,b,2);if(w1){copy.uniforms.t.value=a.texture;copy.uniforms.px.value.set(1/a.width,1/a.height);pass(copy,w1);smooth(w1,w2,2);u.w.value=w1.texture}
   let z=0;if(dir&&q<2){sp.copy(dir).multiplyScalar(400).add(camera.position).project(camera);if(sp.z<1){const e2=Math.max(Math.abs(sp.x),Math.abs(sp.y));z=Math.max(0,1-Math.max(0,e2-.9)/.9)}}
   u.hd.value=rich?1:0;u.hA.value=rich?1:0;u.hW.value=w1?1:0;u.dof.value.set(o.focus,df);u.shp.value=q<1&&!o.ph?.55:0;u.px.value.set(1/sz.x,1/sz.y);u.fl.value=o.flash;u.tm.value=(U.t.value*7)%6;if(atm&&rich){u.cw.value.copy(camera.matrixWorld);u.sd.value.copy(atm.dir);u.sc.value.copy(atm.sun);u.mc.value.copy(atm.mist);u.mi.value.set(atm.k,atm.g,atm.y)}else u.mi.value.set(0,0,0);
   u.sun.value.set(sp.x*.5+.5,sp.y*.5+.5,z);u.t.value=main.texture;u.b.value=a.texture;u.ex.value=o.ex;u.sat.value=o.sat;{const g=o.grey;if(g){u.gr.value.set(g.x,g.z,g.r,g.a);u.gk.value.set(g.kx,g.ky,g.kz,g.kr);u.gs.value.set(rich?g.sky:g.all,g.y)}else u.gr.value.w=0}pass(fin,null);R.shadowMap.autoUpdate=sh},dispose(){drop();key=''}};return o}

/* distant wooded ridges instead of toy mountains */
function ridges(haze,near){const G=new T.Group();[[385,46,.62],[330,30,.36]].forEach(([R,H,k],n)=>{const N=220,p=[],c=[],ix=[],a0=lin(near).lerp(lin(haze),k),a1=lin(near).lerp(lin(haze),Math.min(1,k+.3));for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,h=H*(.45+.3*Math.sin(a*5+n*2)+.18*Math.sin(a*11+n)+.1*Math.sin(a*23+n*3))+(((i*7919)%13)/13)*3.2;p.push(Math.cos(a)*R,-14,Math.sin(a)*R,Math.cos(a)*(R+16),Math.max(7,h),Math.sin(a)*(R+16));c.push(a1.r,a1.g,a1.b,a0.r,a0.g,a0.b);if(i<N){const j=i*2;ix.push(j,j+1,j+2,j+1,j+3,j+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));m.raycast=()=>{};G.add(m)});return G}
/* carved stone for portals and altars */
function stoneMat(u=1,v=1){const k='st'+u+'_'+v;if(!MAT[k]){const t=tex('stone').clone();t.needsUpdate=true;t.repeat.set(u,v);MAT[k]=patch(new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.09,roughness:.95}));MAT[k].userData.lin=1}return MAT[k]}
/* plain colors in the world were written for a screen, not for light: convert each once */
function linear(root){const S=new Set();root.traverse(m=>{if(m.isMesh)(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{if(x.isMeshStandardMaterial&&!x.userData.lin&&!x.map&&!x.vertexColors)S.add(x)})});S.forEach(x=>{x.userData.lin=1;x.color.convertSRGBToLinear();x.emissive.convertSRGBToLinear();x.roughness=Math.max(x.roughness,.45)})}
function rockMat(m){if(!MAT.rock){MAT.rock=m.clone();MAT.rock.color=lin('#8d8f83');MAT.rock.roughness=1;MAT.rock.userData.lin=1;patch(MAT.rock)}return MAT.rock}
window.nkLook={builder,M,ACC,roof,addTex:(k,t)=>{TEX[k]=t},rockMat,ridges,stoneMat,linear,init(t){T=t;U.cam.value=U.cam.value||new T.Vector3();U.sun.value=new T.Vector3(.6,.6,.4);U.sunC.value=new T.Color(1,.9,.7);U.rim.value=new T.Color(.5,.65,.9);return this},U,tex,building,hut,logPile,fence,yard,trees,grass,flowers,groundMat,lift,envFrom,kitMat,post,patch,snowOnly};
})();
