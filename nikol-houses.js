/* The houses of the village in game 2: timber frames, roof tiles one by one, arched doors, lit windows, flowers and ivy.
   Everything is drawn in code. One material and one mesh for a whole house, so it costs less to draw than the old ones.
   Show only. Loaded after nikol-look.js, used through nkLook.building. */
(function(){
let T=null,NL=null,MAT=null;const PI=Math.PI,NIGHT={get value(){return window.nkSky&&window.nkSky.night?window.nkSky.night():0}},PROTO={};
const WORN={get value(){return window.nkWood?.on&&window.nkRock?.tex.wall?1:0}},GRIME={get value(){return window.nkRock?.tex.wall||null}};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647,LC={};
const lin=c=>LC[c]||(LC[c]=(()=>{const k=new T.Color(c).convertSRGBToLinear();return[k.r,k.g,k.b]})());

/* ---------- one painted sheet for every surface: 4 x 4 light tiles, colored by the corners of each part ---------- */
const C={wood:0,rough:1,plaster:2,stone:3,tile:4,thatch:5,plain:6,pane:7,planks:8,end:9};
function sheet(){const N=1024,S=N/4,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),r=rng(77),g=(v,a=1)=>`rgba(${v},${v},${v},${a})`;
 const cell=(i,f)=>{x.save();x.beginPath();x.rect((i%4)*S,(i>>2)*S,S,S);x.clip();x.translate((i%4)*S,(i>>2)*S);f();x.restore()};
 x.fillStyle='#ddd';x.fillRect(0,0,N,N);
 const grain=(k,lo)=>{x.fillStyle=g(208);x.fillRect(0,0,S,S);for(let i=0;i<14;i++){x.fillStyle=g(r()>.5?238:168,.35);x.fillRect(r()*S,0,8+r()*26,S)}for(let i=0;i<k;i++){const X=r()*S,Y=r()*S-60,l=60+r()*190,w=(r()-.5)*9;x.strokeStyle=r()>.42?g(lo,.4):g(255,.34);x.lineWidth=.8+r()*1.9;x.beginPath();x.moveTo(X,Y);x.bezierCurveTo(X+w,Y+l*.3,X-w,Y+l*.7,X+w*.4,Y+l);x.stroke()}
  for(let i=0;i<3;i++){const X=20+r()*(S-40),Y=20+r()*(S-40);for(let k=4;k>0;k--){x.strokeStyle=g(90,.5);x.lineWidth=1.4;x.beginPath();x.ellipse(X,Y,k*2.4,k*4.4,0,0,7);x.stroke()}x.fillStyle=g(70,.7);x.beginPath();x.ellipse(X,Y,2.6,4.4,0,0,7);x.fill()}};
 cell(0,()=>grain(150,90));cell(1,()=>grain(280,50));
 cell(2,()=>{x.fillStyle=g(236);x.fillRect(0,0,S,S);for(let i=0;i<90;i++){const X=r()*S,Y=r()*S,R=14+r()*40,v=r()>.5?255:206;const q=x.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,g(v,.3));q.addColorStop(1,g(v,0));x.fillStyle=q;x.fillRect(X-R,Y-R,R*2,R*2)}for(let i=0;i<150;i++){const X=r()*S,Y=r()*S,a=r()*7,l=12+r()*26;x.strokeStyle=r()>.5?g(255,.34):g(178,.24);x.lineWidth=2+r()*4;x.lineCap='round';x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*l*.6+4,Y+Math.sin(a)*l*.6,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}});
 cell(3,()=>{x.fillStyle=g(212);x.fillRect(0,0,S,S);for(let i=0;i<70;i++){const X=r()*S,Y=r()*S,R=10+r()*34,q=x.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,g(r()>.5?252:158,.4));q.addColorStop(1,g(200,0));x.fillStyle=q;x.fillRect(X-R,Y-R,R*2,R*2)}for(let i=0;i<900;i++){x.fillStyle=g(r()>.5?250:130,.35);x.fillRect(r()*S,r()*S,1+r()*2.4,1+r()*2.4)}for(let i=0;i<9;i++){let X=r()*S,Y=r()*S;x.strokeStyle=g(96,.42);x.lineWidth=1.2;x.beginPath();x.moveTo(X,Y);for(let k=0;k<5;k++)x.lineTo(X+=(r()-.5)*34,Y+=r()*22);x.stroke()}});
 cell(4,()=>{grain(120,120);const q=x.createLinearGradient(0,0,0,S);q.addColorStop(0,g(70,.5));q.addColorStop(.45,g(200,0));q.addColorStop(.93,g(255,.28));q.addColorStop(1,g(255,.5));x.fillStyle=q;x.fillRect(0,0,S,S)});
 cell(5,()=>{x.fillStyle=g(150);x.fillRect(0,0,S,S);for(let i=0;i<3600;i++){const X=r()*S,Y=r()*S-20,l=16+r()*46;x.strokeStyle=g(90+r()*165|0,.8);x.lineWidth=.9+r()*1.5;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(r()-.5)*7,Y+l);x.stroke()}});
 cell(6,()=>{x.fillStyle=g(238);x.fillRect(0,0,S,S);for(let i=0;i<300;i++){x.fillStyle=g(r()>.5?255:214,.3);x.fillRect(r()*S,r()*S,2+r()*5,2+r()*5)}});
 cell(7,()=>{const q=x.createRadialGradient(S/2,S*.6,8,S/2,S*.5,S*.75);q.addColorStop(0,'#fff6d8');q.addColorStop(.55,'#ffd98c');q.addColorStop(1,'#c98a45');x.fillStyle=q;x.fillRect(0,0,S,S);x.strokeStyle='#3a2a1c';x.lineWidth=6;for(let i=-4;i<9;i++){for(const s of[1,-1]){x.beginPath();x.moveTo(i*42*1,s>0?0:S);x.lineTo(i*42+S*.62,s>0?S:0);x.stroke()}}x.fillStyle='rgba(255,255,255,.2)';x.beginPath();x.moveTo(0,S*.5);x.lineTo(S*.5,0);x.lineTo(S*.72,0);x.lineTo(0,S*.72);x.fill()});
 cell(8,()=>{grain(210,70);for(let i=1;i<5;i++){x.fillStyle=g(26,.9);x.fillRect(i*S/5-2.5,0,5,S);x.fillStyle=g(255,.4);x.fillRect(i*S/5+2.5,0,2,S)}});
 cell(9,()=>{x.fillStyle=g(222);x.fillRect(0,0,S,S);for(let k=11;k>0;k--){x.strokeStyle=g(140,.6);x.lineWidth=2.6;x.beginPath();x.ellipse(S/2+k*.7,S/2,k*10.6,k*10.2,0,0,7);x.stroke()}});
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
function mat(){if(MAT)return MAT;const t=sheet();MAT=NL.patch(new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.035,roughness:.86,vertexColors:true,userData:{lin:1}}));const pv=MAT.onBeforeCompile;
 /* lit windows and lamps: part of the same mesh, brighter at night */
 MAT.onBeforeCompile=s=>{pv.call(MAT,s);s.uniforms.uNt=NIGHT;s.uniforms.uWe=WORN;s.uniforms.uWl=GRIME;s.vertexShader='attribute float gl;varying float vGl;varying vec4 vHs;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGl=gl;vHs=vec4(position,normal.y);');
  /* old wood, damp walls and moss in the realistic lands */
  s.fragmentShader='uniform float uNt,uWe;uniform sampler2D uWl;varying float vGl;varying vec4 vHs;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  if(uWe>0.&&vGl<.05){vec2 q=vec2(vHs.x+vHs.z,vHs.y);float a=texture2D(uWl,q*.11).g,b=texture2D(uWl,q*.47+.3).g,l=dot(diffuseColor.rgb,vec3(.3,.6,.1));
   vec3 c=mix(diffuseColor.rgb,vec3(l)*vec3(1.04,.98,.88),.42)*(.42+.62*smoothstep(.05,.5,a))*(.6+.55*smoothstep(.04,.5,b));c*=mix(.5,1.,smoothstep(0.,2.4,vHs.y+a*1.6));
   float ms=smoothstep(.35,.8,vHs.w)*smoothstep(.16,.32,b)*.55;c=mix(c,vec3(.045,.06,.022),ms);diffuseColor.rgb=mix(diffuseColor.rgb,c,uWe);}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vGl*mix(.42,1.35,uNt);')};
 MAT.customProgramCacheKey=()=>'nkhouse';return MAT}

/* ---------- the builder ---------- */
const GEO={};
/* a beam with cut edges, so every corner catches the light; y is the long side */
function cbox(w,h,d,c){if(LO)return pbox(w,h,d);const X=w/2,Y=h/2,Z=d/2,p=[],u=[];const q=(a,b,e,f)=>{for(const[v,s,t]of[[a,0,0],[b,1,0],[e,1,1],[a,0,0],[e,1,1],[f,0,1]]){p.push(...v);u.push(s,t)}},x=X-c,y=Y-c,z=Z-c;
 q([-x,-y,Z],[x,-y,Z],[x,y,Z],[-x,y,Z]);q([x,-y,-Z],[-x,-y,-Z],[-x,y,-Z],[x,y,-Z]);q([X,-y,z],[X,-y,-z],[X,y,-z],[X,y,z]);q([-X,-y,-z],[-X,-y,z],[-X,y,z],[-X,y,-z]);q([-x,Y,z],[x,Y,z],[x,Y,-z],[-x,Y,-z]);q([-x,-Y,-z],[x,-Y,-z],[x,-Y,z],[-x,-Y,z]);
 q([x,-y,Z],[X,-y,z],[X,y,z],[x,y,Z]);q([-X,-y,z],[-x,-y,Z],[-x,y,Z],[-X,y,z]);q([X,-y,-z],[x,-y,-Z],[x,y,-Z],[X,y,-z]);q([-x,-y,-Z],[-X,-y,-z],[-X,y,-z],[-x,y,-Z]);
 q([-x,y,Z],[x,y,Z],[x,Y,z],[-x,Y,z]);q([X,y,z],[X,y,-z],[x,Y,-z],[x,Y,z]);q([x,y,-Z],[-x,y,-Z],[-x,Y,-z],[x,Y,-z]);q([-X,y,-z],[-X,y,z],[-x,Y,z],[-x,Y,-z]);
 return[p,u]}
let LO=false;/* true while the light version for far away is being made */
function pbox(w,h,d){const g=new T.BoxGeometry(w,h,d).toNonIndexed();return[[...g.attributes.position.array],[...g.attributes.uv.array]]}
function maker(seed){const P=[],N=[],U=[],K=[],G=[],r=rng(seed),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),one=new T.Vector3(1,1,1),a=new T.Vector3(),b2=new T.Vector3(),c2=new T.Vector3(),base=new T.Matrix4(),B={r};
 const S=.25,pad=.012;
 /* pos: flat list of corners, uv 0..1; o: gl glow, u/v size of the piece of the tile, ao [y0,y1,dark] , nj no color change */
 B.raw=(pos,uv,cell,col,o={})=>{const cl=lin(col),j=o.nj?1:.88+r()*.24,su=o.u??1,sv=o.v??1,ou=r()*(1-su),ov=r()*(1-sv),cx=cell%4,cy=3-(cell>>2);
  for(let i=0;i<pos.length;i+=9){a.set(pos[i],pos[i+1],pos[i+2]).applyMatrix4(m);b2.set(pos[i+3],pos[i+4],pos[i+5]).applyMatrix4(m);c2.set(pos[i+6],pos[i+7],pos[i+8]).applyMatrix4(m);const tri=[a,b2,c2],nx=(b2.y-a.y)*(c2.z-a.z)-(b2.z-a.z)*(c2.y-a.y),ny=(b2.z-a.z)*(c2.x-a.x)-(b2.x-a.x)*(c2.z-a.z),nz=(b2.x-a.x)*(c2.y-a.y)-(b2.y-a.y)*(c2.x-a.x),l=Math.hypot(nx,ny,nz)||1;
   for(let k=0;k<3;k++){const w=tri[k],t=i/3+k;let d=j*(o.f?o.f(w,pos[i+k*3],pos[i+k*3+1],pos[i+k*3+2]):1);d*=.62+.38*Math.min(1,Math.max(0,w.y)/1.1);/* darker by the ground */if(ny/l<-.5)d*=.6;P.push(w.x,w.y,w.z);if(o.n){const n=o.n[t];v.set(n[0],n[1],n[2]).transformDirection(m);N.push(v.x,v.y,v.z)}else N.push(nx/l,ny/l,nz/l);
    const uu=pad+(ou+uv[t*2]*su)*(1-2*pad),vv=pad+(ov+uv[t*2+1]*sv)*(1-2*pad);U.push((cx+uu)*S,(cy+vv)*S);K.push(cl[0]*d,cl[1]*d,cl[2]*d);G.push(o.gl||0)}}return B};
 B.at=(x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{m.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),one).premultiply(base);return B};
 B.base=(x=0,y=0,z=0,ry=0)=>{base.makeRotationY(ry).setPosition(x,y,z);return B};
 B.beam=(w,h,d,x,y,z,rx,ry,rz,col='#6b4a30',o={})=>{B.at(x,y,z,rx,ry,rz);const[p,u]=cbox(w,h,d,Math.min(w,h,d)*(o.c??.16));return B.raw(p,u,o.cell??C.wood,col,Object.assign({u:Math.min(1,Math.max(w,d)*1.1),v:Math.min(1,h/3)},o))};
 B.bar=(p,q2,w,d,col,o)=>{/* a beam from p to q */const dx=q2[0]-p[0],dy=q2[1]-p[1],dz=q2[2]-p[2],l=Math.hypot(dx,dy,dz);const Q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx/l,dy/l,dz/l));m.compose(v.set((p[0]+q2[0])/2,(p[1]+q2[1])/2,(p[2]+q2[2])/2),Q,one).premultiply(base);const[pp,u]=cbox(w,l,d,Math.min(w,d)*.16);return B.raw(pp,u,C.wood,col||'#6b4a30',Object.assign({u:.35,v:Math.min(1,l/3)},o))};
 B.geo=(g,cell,col,x,y,z,rx,ry,rz,o={})=>{B.at(x,y,z,rx,ry,rz);g=g.index?g.toNonIndexed():g;const p=g.attributes.position.array,n=g.attributes.normal.array,nn=[];if(!o.flat)for(let i=0;i<n.length;i+=3)nn.push([n[i],n[i+1],n[i+2]]);return B.raw(p,g.attributes.uv.array,cell,col,Object.assign({n:o.flat?null:nn},o))};
 B.quad=(p,cell,col,o={})=>{B.at();return B.raw([...p[0],...p[1],...p[2],...p[0],...p[2],...p[3]],[0,0,1,0,1,1,0,0,1,1,0,1],cell,col,o)};
 /* a stone with uneven corners; the back is left out */
 B.stone=(w,h,d,x,y,z,ry,col,o={})=>{B.at(x,y,z,o.rx||0,ry||0,o.rz||0);const k=.1*Math.min(w,h),X=w/2,Y=h/2,Z=d/2,J=()=>(r()-.5)*k,s=.8;const f=[[-X*s+J(),-Y*s+J(),Z],[X*s+J(),-Y*s+J(),Z],[X*s+J(),Y*s+J(),Z],[-X*s+J(),Y*s+J(),Z]],bk=[[-X,-Y,Z*.35],[X,-Y,Z*.35],[X,Y,Z*.35],[-X,Y,Z*.35]],p=[],u=[],q4=(a,b,c,d)=>{for(const[v,s,t]of[[a,0,0],[b,1,0],[c,1,1],[a,0,0],[c,1,1],[d,0,1]]){p.push(...v);u.push(s,t)}};q4(...f);for(let i=0;i<4;i++){const j=(i+1)%4;q4(bk[i],bk[j],f[j],f[i])}return B.raw(p,u,C.stone,col,{u:.5,v:.5,...o})};
 B.done=()=>{const g=new T.BufferGeometry();for(const[k,a,s]of[['position',P,3],['normal',N,3],['uv',U,2],['color',K,3],['gl',G,1]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),s));g.computeBoundingSphere();const me=new T.Mesh(g,mat());me.castShadow=me.receiveShadow=true;return me};
 return B}

/* ---------- parts ---------- */
const WOOD='#7a5334',DARK='#5a3b25',STONES=['#9c958a','#8a857d','#aaa090','#7e7b78','#a3917c'];
const pick=(r,l)=>l[r()*l.length|0];
/* stones around a foot, two rows */
function foot(b,W,L,h=.55,rows=2){const r=b.r;if(LO)rows=1;for(let j=0;j<rows;j++){const hh=h/rows;for(const[len,dx,dz,ry]of[[W,0,L/2,0],[W,0,-L/2,PI],[L,W/2,0,PI/2],[L,-W/2,0,-PI/2]]){let t=-len/2-.1;while(t<len/2){const w=Math.min((.5+r()*.5)*(LO?3:1),len/2+.12-t);if(w<.12)break;const c=t+w/2;b.stone(w*1.02,hh*1.06,.5-j*.12,dx+Math.cos(ry)*c,hh*(j+.5)-.02,dz-Math.sin(ry)*c,ry,pick(r,STONES));t+=w}}}
 b.quad([[-W/2,h,L/2],[W/2,h,L/2],[W/2,h,-L/2],[-W/2,h,-L/2]],C.stone,'#8a857d')}
/* roof: a soft S curve, wider at the edge, a little sunk in the middle */
function curve(o){const{W,R,ey,ex,LL}=o;return(t,z)=>{const y=R-(R-ey)*(1.24*t-.24*t*t),k=2*z/LL;return[ex*t,y+(o.sag??.22)*(k*k-.6)*(1-t*.5)]}}
function roof(b,o){const r=b.r,{LL,z0=0}=o,f=curve(o),slope=Math.hypot(o.ex,o.R-o.ey);
 const th=o.kind==='thatch',n=LO?Math.min(5,o.rows||(th?4:5)):o.rows||Math.round(slope/(th?1.15:.62)),m=LO?5:o.cols||Math.max(3,Math.round(LL/(th?.95:.62)));
 for(const s of[1,-1]){
  /* the boards under it */
  for(let i=0;i<4;i++){const t0=i/4,t1=(i+1)/4,z1=LL/2-.12;const A=f(t0,z1),D=f(t1,z1),E=f(t1,-z1),F=f(t0,-z1),k=.17;const p=[[s*A[0],A[1]-k,z0+z1],[s*D[0],D[1]-k,z0+z1],[s*E[0],E[1]-k,z0-z1],[s*F[0],F[1]-k,z0-z1]];b.quad(s>0?[p[0],p[3],p[2],p[1]]:p,C.planks,'#4a3322',{nj:1});if(o.open)b.quad(s>0?p:[p[3],p[2],p[1],p[0]],C.planks,'#4a3322',{nj:1})}
  for(let i=n-1;i>=0;i--){const t0=Math.max(0,(i-.35)/n),t1=(i+1)/n;
   for(let j=0;j<m;j++){const w=LL/m,off=(!th&&i%2)?.5:0;let zc=-LL/2+(j+.5+off)*w,ww=w;if(off&&j===m-1){zc-=w/4;ww=w/2}else if(off&&j===0){/* half tile at the start */const z1=-LL/2+w/4;tileAt(b,f,s,t0,t1,z1,w/2,z0,o,th)}tileAt(b,f,s,t0,t1,zc,ww,z0,o,th)}}
 }
 /* the ridge */
 const rc=o.ridge||(th?'#a8803c':o.col);const k=LO?2:Math.max(4,Math.round(LL/.7));for(let i=0;i<k;i++){const z=-LL/2+(i+.5)*LL/k,y=f(0,z)[1];b.geo(ridgeG(LL/k*1.12,th?.3:.19),th?C.thatch:C.plain,rc,0,y+(th?.02:.06)+r()*.02,z0+z,0,0,(r()-.5)*.06,{u:.6,v:.6})}
 /* boards along the gable, crossing at the top like the old halls */
 for(const e of[1,-1])for(const s of[1,-1]){const z=z0+e*(LL/2+.02),pts=[];for(let i=0;i<=3;i++){const t=i/3*1.02,p=f(t,LL/2);pts.push([s*p[0],p[1]+.02,z+(s>0?.05:-.05)])}if(o.horn!==0){const h=o.horn??.75,d=Math.hypot(pts[1][0],pts[0][1]-pts[1][1]);pts.unshift([-s*h*Math.abs(pts[1][0])/d,pts[0][1]+h*(pts[0][1]-pts[1][1])/d,pts[0][2]])}for(let i=0;i<pts.length-1;i++){const A=pts[i],B=pts[i+1],l=Math.hypot(B[0]-A[0],B[1]-A[1]),k=.05/l;b.bar([A[0]-(B[0]-A[0])*k,A[1]-(B[1]-A[1])*k,A[2]],[B[0]+(B[0]-A[0])*k,B[1]+(B[1]-A[1])*k,B[2]+.004*i],.12,.32,o.trim||WOOD,{})}}
}
const ridgeG=(l,rr)=>{const k='r'+l.toFixed(2)+rr;return GEO[k]||(GEO[k]=(()=>{const g=new T.CylinderGeometry(rr,rr*1.06,l,6,1,true,-PI*.62,PI*1.24);g.rotateX(PI/2);g.rotateZ(PI);return g})())};
function tileAt(b,f,s,t0,t1,zc,w,z0,o,th){const r=b.r,j=th?.05:.035,h=th?.3:.085,A=f(t0,zc),D=f(t1,zc),dx=D[0]-A[0],dy=D[1]-A[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,lo=t1>=.999?.12:0,e=(r()-.5)*j*2.4;
 const x1=D[0]+dx/l*(e+lo),y1=D[1]+dy/l*(e+lo),up0=th?.1:.02,up1=h+(r()-.5)*.02,W=w/2*(th?1.04:.965),z=z0+zc+(r()-.5)*j*.6,sk=(r()-.5)*j;
 const a=[s*(A[0]+nx*up0),A[1]+ny*up0,z+W],bb=[s*(A[0]+nx*up0),A[1]+ny*up0,z-W],c=[s*(x1+nx*up1),y1+ny*up1,z-W+sk],d=[s*(x1+nx*up1),y1+ny*up1,z+W+sk],c0=[s*x1,y1,z-W+sk],d0=[s*x1,y1,z+W+sk],a0=[s*A[0],A[1],z+W],b0=[s*A[0],A[1],z-W];
 const cols=o.cols2||[o.col],col=r()<.8?cols[0]:pick(r,cols),q=(p,uv,x)=>{b.at();if(s<0){p=[p[1],p[0],p[3],p[2]];uv=[uv[1],uv[0],uv[3],uv[2]]}b.raw([...p[0],...p[1],...p[2],...p[0],...p[2],...p[3]],[...uv[0],...uv[1],...uv[2],...uv[0],...uv[2],...uv[3]],th?C.thatch:C.tile,col,x)};
 const sh=.9+r()*.2,u=th?{u:.8,v:.7}:{u:.45};
 q([d,c,bb,a],[[0,0],[1,0],[1,1],[0,1]],{...u,f:()=>sh});q([d0,c0,c,d],[[0,.0],[1,.0],[1,.12],[0,.12]],{...u,f:()=>sh*(th?.62:.8)});
 q([a0,d0,d,a],[[0,1],[0,0],[.1,0],[.1,1]],{u:.3,f:()=>sh*.7});if(!th)q([c0,b0,bb,c],[[0,0],[0,1],[.1,1],[.1,0]],{u:.3,f:()=>sh*.7})}

/* a window: frame, warm glass, shutters and a box of flowers. ry turns it to its wall */
function win(b,x,y,z,ry,w,h,o={}){const c=Math.cos(ry),s=Math.sin(ry),r=b.r,at=(u,v,d)=>[x+c*u+s*d,y+v,z-s*u+c*d];
 const p=[at(-w/2,-h/2,.03),at(w/2,-h/2,.03),at(w/2,h/2,.03),at(-w/2,h/2,.03)];b.quad(p,C.pane,'#ffe9c0',{gl:o.dim?.4:1,nj:1});
 const B=(ww,hh,dd,u,v,d,rz=0,col=DARK)=>{const q=at(u,v,d);b.beam(ww,hh,dd,q[0],q[1],q[2],0,ry,rz,col)};
 for(const e of[1,-1])B(.13,h+.2,.16,e*(w/2+.05),0,.07);B(.15,w+.36,.2,0,h/2+.07,.08,PI/2);B(.13,w+.42,.28,0,-h/2-.07,.1,PI/2);B(.06,h,.07,0,0,.05);B(.06,w,.07,0,h*.12,.05,PI/2);
 if(o.sh)for(const e of[1,-1]){const q=at(e*(w/2+.3),0,.1);if(LO){b.beam(w*.46,h+.08,.07,q[0],q[1],q[2],0,ry+e*.32,0,o.sh,{cell:C.planks,u:.6,v:.5});continue}b.beam(w*.46,h+.08,.07,q[0],q[1],q[2],0,ry+e*.32,0,o.sh,{cell:C.planks,u:.6,v:.5});for(const k of[.3,-.3]){const q2=at(e*(w/2+.3),h*k,.16);b.beam(.09,w*.42,.05,q2[0],q2[1],q2[2],0,ry+e*.32,PI/2,o.sh,{f:()=>.7})}}
 if(o.fl)flowerBox(b,at(0,-h/2-.22,.27),ry,w+.2,o.fl)}
const FL=['#e8485a','#ffd24a','#f58ac0','#ffffff','#b07aff','#ff8a3a'];
function leaf(b,x,y,z,s,col,nx=0,nz=1){if(LO){if(b.r()>.3)return;s*=1.7}const r=b.r,a=r()*7,t=.5+r()*.5;const u=[Math.cos(a)*s,Math.sin(a)*s],px=-nz,pz=nx;const P=(k,m,o)=>[x+px*(u[0]*k-u[1]*m)-nx*-o,y+u[1]*k+u[0]*m,z+pz*(u[0]*k-u[1]*m)+nz*o];b.at();const A=P(-1,0,0),B=P(0,.55,.05*t),C2=P(1,0,.12*t),D=P(0,-.55,.05*t);const n=[nx*.7,.7,nz*.7],N6=[n,n,n,n,n,n];b.raw([...A,...C2,...B,...A,...D,...C2],[0,0,1,0,1,1,0,0,1,1,0,1],C.plain,col,{n:N6});b.raw([...A,...B,...C2,...A,...C2,...D],[0,0,1,0,1,1,0,0,1,1,0,1],C.plain,col,{n:N6})}
const blob=()=>GEO.blob||(GEO.blob=new T.IcosahedronGeometry(1,0)),ball=()=>GEO.ball||(GEO.ball=new T.SphereGeometry(1,8,6));
function flower(b,x,y,z,s,col){b.geo(blob(),C.plain,col,x,y,z,b.r()*3,b.r()*3,0,{f:()=>1,pos:s,scale:s})}
function flowerBox(b,p,ry,w,cols){const r=b.r,c=Math.cos(ry),s=Math.sin(ry),nx=s,nz=c;b.beam(.24,w,.26,p[0],p[1],p[2],0,ry,PI/2,WOOD);const n=Math.round(w*7);for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*w*.92,h=.12+r()*.14,x=p[0]+c*u,z=p[2]-s*u;leaf(b,x+nx*(r()-.3)*.2,p[1]+h,z+nz*(r()-.3)*.2,.13+r()*.05,pick(r,['#5a9a3c','#477f30','#76b04a']),nx,nz);if(i%2)leaf(b,x+nx*.17,p[1]-.02-r()*.14,z+nz*.17,.11,'#5a9a3c',nx,nz);dab(b,x+nx*(r()*.2-.03),p[1]+h+.1,z+nz*(r()*.2-.03),.075+r()*.03,pick(r,cols===1?FL:cols))}}
function dab(b,x,y,z,s,col){if(LO){if(b.r()>.35)return;s*=1.5}const k='d'+Math.round(s*50);const g=GEO[k]||(GEO[k]=(()=>{const g=new T.OctahedronGeometry(s,0);return g})());b.geo(g,C.plain,col,x,y,z,b.r()*3,b.r()*3,0,{flat:1})}
/* ivy climbing from a corner; the wall is given by a point, a direction along it and its outward side */
function ivy(b,x,z,dx,dz,nx,nz,h,w=.9,k=70){const r=b.r;for(let i=0;i<k;i++){const t=r(),y=.3+t*h,s=(r()-.2)*w*(1.15-t);leaf(b,x+dx*s+nx*.1,y,z+dz*s+nz*.1,.13+r()*.1,pick(r,['#4c8a34','#3a6f2a','#6aa544','#7fae48']),nx,nz)}}
function lantern(b,x,y,z,nx,nz){b.bar([x,y+.3,z],[x+nx*.42,y+.36,z+nz*.42],.06,.06,'#33302e');const X=x+nx*.4,Z=z+nz*.4;b.beam(.05,.18,.05,X,y+.24,Z,0,0,0,'#33302e');b.geo(GEO.lt||(GEO.lt=new T.CylinderGeometry(.13,.1,.26,6)),C.plain,'#ffc25e',X,y+.02,Z,0,0,0,{flat:1,gl:2.4,nj:1});b.geo(GEO.lc||(GEO.lc=new T.ConeGeometry(.2,.16,6)),C.plain,'#33302e',X,y+.22,Z,0,0,0,{flat:1});b.beam(.2,.05,.2,X,y-.13,Z,0,0,0,'#33302e')}
/* an arched door with a ring of stones around it, facing +z */
function door(b,x,z,w,h,o={}){const r=b.r,y0=o.y??.5,n=9,R=w/2,yc=y0+h-R,shape=GEO['dr'+w+h]||(GEO['dr'+w+h]=(()=>{const s=new T.Shape();s.moveTo(-R,0);s.lineTo(R,0);s.lineTo(R,h-R);s.absarc(0,h-R,R,0,PI);s.lineTo(-R,0);const g=new T.ShapeGeometry(s,8),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/w+.5,u.getY(i)/h);return g})());
 b.geo(shape,C.planks,o.col||'#8a5a34',x,y0,z+.08,0,0,0,{nj:1});
 for(const k of[.26,.7]){b.beam(.1,w*.72,.05,x-w*.1,y0+h*k,z+.12,0,0,PI/2,'#37322e',{cell:C.plain});dab(b,x+w*.28,y0+h*k,z+.13,.07,'#37322e')}
 b.geo(GEO.rg||(GEO.rg=new T.TorusGeometry(.09,.022,5,10)),C.plain,'#d9a63a',x+w*.3,y0+h*.46,z+.14);
 b.quad([[x-w*.16,yc-.02,z+.1],[x+w*.16,yc-.02,z+.1],[x+w*.16,yc+w*.26,z+.1],[x-w*.16,yc+w*.26,z+.1]],C.pane,'#ffe9c0',{gl:1,nj:1});
 for(let i=0;i<n;i++){const a=PI*(i+.5)/n;b.stone(.36,PI*(R+.17)/n*1.04,.42,x+Math.cos(a)*(R+.17),yc+Math.sin(a)*(R+.17),z+.03,0,pick(r,STONES),{rz:a})}
 for(const s of[1,-1])for(let i=0,y=y0;y<yc-.05;i++){const hh=Math.min(.42,yc-y);b.stone(.34+(i%2)*.12,hh*1.03,.42,x+s*(R+.18+(i%2)*.04),y+hh/2,z+.03,0,pick(r,STONES));y+=hh}
 const st=Math.max(1,Math.round(y0/.24));for(let i=0;i<st;i++){const hh=y0/st,d=.55*(st-i)+.25;b.beam(w+.9-(st-1-i)*-.15,hh*1.02,d,x,hh*(i+.5),z+d/2-.02,0,0,0,pick(r,STONES),{cell:C.stone,c:.18})}}
function chimney(b,x,z,y0,y1,w=.8){const r=b.r;(b.ch=b.ch||[]).push([x,y1+.75,z]);let y=y0,i=0;while(y<y1-(LO?.4:0)){const h=(.3+r()*.1)*(LO?3:1),t=(y-y0)/(y1-y0),k=w*(1-.14*t);for(let s=0;s<4;s++){const a=s*PI/2,o=(i%2)*.5;for(const u of o?[-.25,.25]:[0]){const ww=o?k/2:k;b.stone(ww*1.04,h*1.05,k*.9,x+Math.sin(a)*k*.08+Math.cos(a)*u*k,y+h/2,z+Math.cos(a)*k*.08-Math.sin(a)*u*k,a,pick(r,STONES))}}y+=h;i++}
 b.beam(w*1.12,.2,w*1.12,x,y+.06,z,0,0,0,'#8a857d',{cell:C.stone});b.geo(GEO.pot||(GEO.pot=new T.CylinderGeometry(.17,.22,.5,8,1,true)),C.plain,'#b8643c',x,y+.36,z);b.geo(GEO.pt2||(GEO.pt2=new T.CircleGeometry(.17,8)),C.plain,'#1a1210',x,y+.58,z,-PI/2)}
function barrel(b,x,z,s=1){if(LO){b.beam(.74*s,.95*s,.74*s,x,.48*s,z,0,0,0,'#9a6a3c',{cell:C.planks});return}const g=GEO['br'+s]||(GEO['br'+s]=(()=>{const g=new T.CylinderGeometry(.34*s,.34*s,.95*s,10,4,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.18*(1-Math.pow(p.getY(i)/(.475*s),2));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();return g})());b.geo(g,C.planks,'#9a6a3c',x,.48*s,z,0,b.r()*3);for(const k of[.2,.76])b.geo(GEO['bh'+s]||(GEO['bh'+s]=new T.TorusGeometry(.385*s,.022*s,4,12)),C.plain,'#4a4644',x,k*s,z,PI/2);b.geo(GEO['bt'+s]||(GEO['bt'+s]=new T.CircleGeometry(.34*s,10)),C.end,'#a87a48',x,.94*s,z,-PI/2)}
const LOG=()=>GEO.log||(GEO.log=[new T.CylinderGeometry(.21,.21,1.7,7,1,true).rotateX(PI/2),new T.CircleGeometry(.21,7)]);
function logs(b,x,z,n=4){for(let j=0;j<n;j++)for(let i=0;i<n-j;i++){const X=x+(i-(n-j-1)/2)*.43,y=.2+j*.37,o=(b.r()-.5)*.16;b.geo(LOG()[0],C.rough,'#6a4c34',X,y,z+o);b.geo(LOG()[1],C.end,'#d8a868',X,y,z+o+.85);b.geo(LOG()[1],C.end,'#d8a868',X,y,z+o-.85,0,PI)}}

/* walls: plaster between beams, on a stone foot. Gables look to +z and -z */
function frame(b,o){const{W,L,H,R,y0=.55}=o,r=b.r,pl=o.wall||'#e3d1ae',wd=o.wood||WOOD,hw=W/2,hl=L/2,wall=(p,c,f)=>b.quad(p,c,pl,{nj:1,f});
 const g=w=>{const t=(w.y-y0)/(H-y0);return t<.5?.86+t*.26:.99-(t-.5)*.5};
 for(const s of[1,-1]){const n=o.bays||3;for(let i=0;i<n;i++){const z0=-hl+L*i/n,z1=-hl+L*(i+1)/n;for(let k=0;k<2;k++){const a=y0+(H-y0)*k/2,c=y0+(H-y0)*(k+1)/2,p=[[s*hw,a,s*z1*1],[s*hw,a,s*z0],[s*hw,c,s*z0],[s*hw,c,s*z1]];wall(p,C.plaster,g)}}
  for(let i=0;i<=n;i++)b.beam(.26,H-y0+.1,.26,s*hw,(H+y0)/2,-hl+L*i/n,0,0,(r()-.5)*.02,wd);
  for(let i=0;i<n;i++)if((i+(s>0?1:0))%2===0||n<3){const z0=-hl+L*i/n+.15,z1=-hl+L*(i+1)/n-.15;b.bar([s*(hw+.03),y0+.15,z0],[s*(hw+.03),y0+(H-y0)*.46,z1],.13,.2,wd)}
  b.beam(.28,L+.2,.3,s*hw,y0+.05,0,PI/2,0,0,wd);b.beam(.2,L,.2,s*(hw+.02),y0+(H-y0)*.5,0,PI/2,0,0,wd);b.beam(.3,L+.3,.3,s*hw,H,0,PI/2,0,0,wd)}
 const jet=o.jet??.3;
 for(const e of[1,-1]){const z=e*hl,zt=e*(hl+jet);for(let k=0;k<2;k++){const a=y0+(H-y0)*k/2,c=y0+(H-y0)*(k+1)/2;wall(e>0?[[-hw,a,z],[hw,a,z],[hw,c,z],[-hw,c,z]]:[[hw,a,z],[-hw,a,z],[-hw,c,z],[hw,c,z]],C.plaster,g)}
  /* the gable, a little further out than the wall below */
  const f=o.rf,m=6,top=f(0,L/2)[1]-.18;for(let i=0;i<m;i++){const x0=hw*i/m,x1=hw*(i+1)/m,yy=x=>Math.max(H,f(Math.min(1,x/o.ex),L/2)[1]-.18);for(const s of[1,-1]){const p=[[s*x0,H,zt],[s*x1,H,zt],[s*x1,yy(x1),zt],[s*x0,yy(x0),zt]];b.quad(s*e>0?p:[p[1],p[0],p[3],p[2]],C.plaster,o.wall2||pl,{nj:1,f:w=>.98-.34*Math.max(0,(w.y-H)/(top-H)-.45)})}}
  b.quad(e>0?[[-hw,H-.02,z],[hw,H-.02,z],[hw,H-.02,zt],[-hw,H-.02,zt]]:[[hw,H-.02,z],[-hw,H-.02,z],[-hw,H-.02,zt],[hw,H-.02,zt]].reverse().reverse(),C.wood,DARK);
  b.beam(.32,W+.5,.34,0,H+.02,zt,0,0,PI/2,wd);b.beam(.24,W+.1,.24,0,y0+.06,z,0,0,PI/2,wd);
  const hc=(top-H)*.48;const xc=hw*(1-.5)*.98;b.beam(.2,xc*2+.7,.22,0,H+hc,zt+e*.03,0,0,PI/2,wd);
  b.beam(.2,top-H-hc,.2,0,H+hc+(top-H-hc)/2,zt+e*.03,0,0,0,wd);
  for(const s of[1,-1]){b.bar([s*(hw-.12),H+.12,zt+e*.02],[s*xc*.62,H+hc,zt+e*.02],.17,.17,wd);b.beam(.18,hc,.18,s*xc*.62,H+hc/2,zt+e*.03,0,0,0,wd);b.bar([s*xc*.5,H+hc,zt+e*.02],[s*.06,H+hc+(top-H-hc)*.55,zt+e*.02],.13,.13,wd);b.beam(.26,H-y0,.26,s*hw,(H+y0)/2,z,0,0,0,wd);
   b.bar([s*(hw-.05),H-.75,z+e*.05],[s*(hw-.05),H-.08,zt],.17,.17,wd)}
  for(const u of o.posts||[]){b.beam(.2,H-y0,.2,u,(H+y0)/2,z+e*.02,0,0,0,wd)}
 }}
/* one house. The door looks to +z */
function home(b,o){const{W,L,H}=o,over=o.over??.75,ex=W/2+over,R=o.R||H+W*.74,ey=H-over*.5,LL=L+(o.jet??.3)*2+1,q={...o,R,ex,ey,LL},f=curve(q);foot(b,W+.24,L+.24,.55);frame(b,{...q,rf:f});roof(b,{...q,kind:o.kind,col:o.rc,cols2:o.rcs});
 const zf=L/2+.03,zg=L/2+(o.jet??.3)+.03;door(b,o.dx||0,zf,o.dw||1.35,o.dh||2.15,{col:o.door});
 const wy=.55+(H-.55)*.6,ws=Math.min(.95,W*.15);for(const u of o.fw||[W*.33,-W*.33])win(b,u,wy,zf,0,ws,.95,{sh:o.sh,fl:o.fl});
 if(o.gw!==0)win(b,0,H+(R-H)*.27,zg,0,W*.17,(R-H)*.27,{sh:o.sh,fl:o.fl});win(b,0,H+(R-H)*.25,-zg,PI,W*.17,(R-H)*.26,{});
 const n=o.bays||3;for(const s of[1,-1])for(let i=0;i<n;i++)if((i+(s>0?1:0))%2===1||n<3&&i)win(b,s*(W/2+.03),wy,-L/2+L*(i+.5)/n,s*PI/2,.85,.9,{sh:o.sh,fl:i%2?o.fl:0});
 if(o.lan!==0)lantern(b,(o.dx||0)+(o.dw||1.35)/2+.5,2.45,zf+.05,0,1);
 if(o.ch){const[x,z]=o.ch;chimney(b,x,z,Math.abs(x)>W/2?0:f(Math.abs(x)/ex,z)[1]-.5,R+.55,o.cw||.85)}
 if(o.dorm)dormer(b,q,f,o.dorm);
 if(o.ivy)for(const[x,z,dx,dz,nx,nz,h]of o.ivy)ivy(b,x,z,dx,dz,nx,nz,h);return{R,f,ex}}
/* a small roof window on the +x (s=1) or -x side */
function dormer(b,o,f,[s,z,k=1]){const t=.56,p=f(t,z),x=s*p[0],w=1.15*k,h=1.05*k,y=p[1]-.15,X=x+s*.35;b.base(X,y,z,s*PI/2);
 b.quad([[-w/2,0,0],[w/2,0,0],[w/2,h,0],[-w/2,h,0]],C.plaster,o.wall||'#e3d1ae',{nj:1});b.quad([[-w/2,h,0],[w/2,h,0],[0,h+w*.55,0],[0,h+w*.55,0]],C.plaster,o.wall||'#e3d1ae',{nj:1});
 for(const e of[1,-1]){b.quad(e>0?[[w/2,0,0],[w/2,0,-1.6],[w/2,h,-1.6],[w/2,h,0]]:[[-w/2,0,-1.6],[-w/2,0,0],[-w/2,h,0],[-w/2,h,-1.6]],C.plaster,o.wall||'#e3d1ae',{nj:1,f:()=>.8});b.beam(.13,h,.13,e*w/2,h/2,.02,0,0,0,WOOD)}
 win(b,0,h*.52,.01,0,w*.52,h*.6,{});roof(b,{W:w,R:h+w*.62,ey:h-.12,ex:w/2+.28,LL:2.3,z0:-.75,kind:'tile',col:o.kind==='thatch'?'#8a5f3c':o.rc,cols2:o.kind==='thatch'?['#8a5f3c','#7a5232']:o.rcs,rows:3,cols:5,horn:0,sag:.04});b.base()}

/* ---------- the buildings ---------- */
const RED=['#b5523a','#c8674a','#9c4230','#d07a52'],BLUE=['#4d7391','#5f88a6','#41627e','#6f97ad'],GREEN=['#7d8258','#6c7450','#8f9068','#8a7a54'],THATCH=['#c2a06a','#b08e5c','#cdae7c','#a18250'],SLATE=['#6d6f86','#5d6078','#7f819a','#565a72'];
const ACC={blue:['#3f6fa3',BLUE],yellow:['#d09a34',THATCH],red:['#b03c34',RED],green:['#4c7f3c',GREEN]};
const BUILD={
 home_A(b,k,a){const th=k==='yellow'||k==='blue';home(b,{W:5.4,L:6.6,H:3,kind:th?'thatch':'tile',rc:th?THATCH[0]:a[1][0],rcs:th?THATCH:a[1],sh:a[0],fl:1,door:a[0],ch:[-1.5,-1.6],dorm:th?null:[1,.6],wall:k==='yellow'?'#e4d3b2':'#e6dbc4',ivy:[[-2.72,3.3,0,-1,-1,0,2.6],[2.5,3.36,-1,0,0,1,2.2]]});logs(b,3.9,-1.4,4);barrel(b,2.2,4.1,1);flowers(b,-1.9,4,1.1)},
 home_B(b,k,a){home(b,{W:6,L:5.8,H:3.1,bays:2,kind:'tile',rc:a[1][0],rcs:k==='yellow'?['#c98a4a','#b87838','#d89a58','#a86a30']:a[1],sh:k==='red'?'#4c7f6c':a[0],fl:1,door:k==='red'?'#4c7f6c':a[0],dx:-1.2,fw:[1.5],posts:[.2],ch:[3.35,-.8],cw:1.05,dorm:[-1,.2],wall:k==='red'?'#e4cdb0':'#e4dbc6',wood:k==='blue'?'#5f4632':WOOD,ivy:[[2.9,2.95,-1,0,0,1,2.7]]});barrel(b,-2.6,3.7,1);barrel(b,-3.1,3.1,.8);flowers(b,1.5,3.6,1.3)},
 tavern(b,k,a){home(b,{W:7,L:8.4,H:3.5,bays:4,kind:'tile',rc:RED[0],rcs:RED,sh:'#3f7a68',fl:1,door:'#3f7a68',dw:1.7,dh:2.45,fw:[2.35,-2.35],posts:[1.35,-1.35],ch:[-2,-2.4],cw:1.1,dorm:[1,1.4,1.1],wall:'#e8d6b2',ivy:[[-3.52,4.2,0,-1,-1,0,3.2]]});
  /* the sign: a mug */b.bar([2.05,3.05,4.3],[2.05,3.05,5.7],.1,.1,'#3a3532');b.beam(1,.8,.1,2.05,2.42,5.1,0,PI/2,0,'#8a5a34',{cell:C.planks});b.beam(.32,.36,.16,2.05,2.4,5.1,0,PI/2,0,'#ffc94a',{cell:C.plain,nj:1});b.beam(.36,.1,.2,2.05,2.63,5.1,0,PI/2,0,'#ffffff',{cell:C.plain,nj:1});
  barrel(b,-2.9,5,1.1);barrel(b,-3.7,4.7,1);barrel(b,-3.3,5.8,.9);bench(b,3.1,5.4);flowers(b,3.5,4.6,.9)},
 barracks(b,k,a){home(b,{W:7.6,L:9,H:3.3,bays:4,kind:'tile',rc:SLATE[0],rcs:SLATE,sh:a[0],door:'#6a4630',dw:1.8,dh:2.45,fw:[2.6,-2.6],posts:[1.5,-1.5],ch:[2,-2.6],wall:'#e6dcc8',wood:'#5f4632',gw:0});for(const s of[1,-1]){banner(b,s*3.9,5.6,a[0]);}rack(b,-2.7,5.6);shieldAt(b,0,4.35,4.9,a[0])},
 blacksmith(b,k,a){home(b,{W:5.6,L:6,H:3,bays:2,kind:'tile',rc:SLATE[0],rcs:SLATE,sh:'#8a4a34',door:'#6a4630',dx:-1.1,fw:[1.2],ch:null,wall:'#dccbb0',wood:'#5a4030'});
  /* the open forge at the side */for(const z of[-1.6,2.4])b.beam(.26,2.7,.26,5.4,1.35,z,0,0,0,WOOD);lean(b,2.8,5.8,3.35,2.65,-2.1,2.9,SLATE);b.stone(1.7,.9,1.7,4.3,.45,-.9,0,'#8a857d');foot2(b,4.3,-.9,1.7,.95);b.beam(1.2,.12,1.2,4.3,.99,-.9,0,0,0,'#ff7a2a',{cell:C.stone,gl:3,nj:1});for(let i=0;i<7;i++)dab(b,4+b.r()*.7,1.08,-1.2+b.r()*.7,.12,i%2?'#ffb050':'#3a2a26');chimney(b,4.3,-1.6,1.9,5.4,.95);
  b.geo(new T.CylinderGeometry(.36,.42,.7,9),C.rough,'#6a4c34',4.2,.35,1.5);b.beam(.34,.9,.3,4.2,.92,1.5,0,0,PI/2,'#5c6068',{cell:C.plain});b.beam(.24,.3,.22,4.2,.74,1.5,0,0,0,'#4c5058',{cell:C.plain});b.geo(new T.ConeGeometry(.14,.4,6),C.plain,'#5c6068',4.82,.95,1.5,0,0,-PI/2);barrel(b,5.2,3,.9);logs(b,-3.7,-.6,3)},
 lumbermill(b,k,a){home(b,{W:5.6,L:6.8,H:3,kind:'tile',rc:GREEN[0],rcs:GREEN,sh:'#a86a3a',fl:1,door:'#7a4a2c',ch:[1.5,-1.8],wall:'#ead9b8'});logs(b,4.6,.4,6);logs(b,4.7,-2,5);logs(b,-4.6,.4,5);/* the saw bench */b.beam(.12,2.6,.9,-3.6,.95,4.5,0,.4,PI/2,WOOD);for(const s of[1,-1])b.beam(.14,.9,.7,-3.6+s*.95,.45,4.5-s*.4,0,.4,0,DARK);b.geo(new T.CylinderGeometry(.55,.55,.03,14),C.plain,'#b8bec6',-3.6,1.05,4.5,PI/2,.4,0,{flat:1})},
 church(b,k,a){const h=home(b,{W:6,L:8,H:3.7,bays:4,kind:'tile',rc:BLUE[0],rcs:BLUE,door:'#7a4a2c',dw:1.6,dh:2.6,fw:[],posts:[1.5,-1.5],wall:'#e8e0ce',lan:0,gw:0});
  /* the bell tower on the front of the ridge */const y=6.6,w=2.5,zt=1.7;for(let i=0;i<4;i++){const q=i*PI/2;b.base(0,0,zt,q);b.quad([[-w/2,y-1.6,w/2],[w/2,y-1.6,w/2],[w/2,y+2,w/2],[-w/2,y+2,w/2]],C.plaster,'#e8e0ce',{nj:1});b.beam(.26,3.8,.26,w/2,y+.2,w/2,0,0,0,WOOD);b.beam(.24,w,.24,0,y+2,w/2,0,0,PI/2,WOOD);b.beam(.2,w,.2,0,y+.2,w/2,0,0,PI/2,WOOD);b.bar([-w/2+.1,y+.3,w/2+.02],[w/2-.1,y+1.9,w/2+.02],.14,.12,WOOD);
   for(const s of[1,-1])b.beam(.2,1.7,.2,s*w*.46,y+2.95,w*.46,0,0,0,WOOD);b.beam(.24,w+.3,.24,0,y+3.8,w/2,0,0,PI/2,WOOD);b.base()}
  b.quad([[-w/2,y+2.05,zt+w/2],[w/2,y+2.05,zt+w/2],[w/2,y+2.05,zt-w/2],[-w/2,y+2.05,zt-w/2]],C.planks,DARK);const bell=new T.LatheGeometry([[0,.75],[.18,.72],[.3,.5],[.36,.15],[.52,0]].map(p=>new T.Vector2(...p)).reverse(),12);b.geo(bell,C.plain,'#e0ad3c',0,y+2.6,zt);b.geo(ball2(.12),C.plain,'#b8862c',0,y+2.58,zt);
  spire(b,0,y+3.85,zt,w*.86,4.2,BLUE);b.geo(ball2(.2),C.plain,'#ffd35a',0,y+8.15,zt,0,0,0,{gl:.5});b.beam(.07,.8,.07,0,y+8.5,zt,0,0,0,'#e0ad3c',{cell:C.plain});
  /* a round window */b.geo(new T.CircleGeometry(.62,16),C.pane,'#cfe6ff',0,5.15,4.36,0,0,0,{gl:1,nj:1});b.geo(new T.TorusGeometry(.66,.1,6,18),C.stone,'#a39b8c',0,5.15,4.37);flowers(b,2,4.7,1);flowers(b,-2,4.7,1)},
 market(b,k,a){const cs=[a[0],'#fbf3e2'];for(const x of[-2.7,2.7])for(const z of[-1.7,1.7])b.beam(.2,z>0?2.7:3.3,.2,x,z>0?1.35:1.65,z,0,0,0,WOOD);
  /* a striped cloth that hangs between the posts */const n=10,m=5;for(let i=0;i<n;i++){const x0=-3.1+6.2*i/n,x1=-3.1+6.2*(i+1)/n,P=(x,j)=>{const t=j/m;return[x,3.45-.75*t-.32*Math.sin(t*PI)+.1*Math.pow(x/3.1,2),-2.05+4.5*t]};for(let j=0;j<m;j++){const p=[P(x0,j+1),P(x1,j+1),P(x1,j),P(x0,j)];b.quad(p,C.plain,cs[i%2],{nj:1,f:w=>.86+.14*Math.sin(j*1.3)});b.quad([p[3],p[2],p[1],p[0]],C.plain,cs[i%2],{nj:1,f:()=>.62})}
   const A=P(x0,m),B=P(x1,m),mx=(x0+x1)/2;for(const f of[1,-1]){const q=[[A[0],A[1]-.3,A[2]+.02],[B[0],B[1]-.3,B[2]+.02],B,A];b.quad(f>0?q:[q[1],q[0],q[3],q[2]],C.plain,cs[i%2],{nj:1});const d=[[A[0],A[1]-.3,A[2]+.02],[mx,A[1]-.52,A[2]+.02],[B[0],B[1]-.3,B[2]+.02],[mx,A[1]-.29,A[2]+.02]];b.quad(f>0?d:[...d].reverse(),C.plain,cs[i%2],{nj:1})}}
  b.beam(.16,6,.16,0,2.78,1.75,0,0,PI/2,WOOD);b.beam(.16,6,.16,0,3.4,-1.75,0,0,PI/2,WOOD);
  b.beam(5.2,.85,1.1,0,.43,1.2,0,0,0,'#a87444',{cell:C.planks,c:.05});b.beam(.12,5.6,1.4,0,.92,1.25,0,0,PI/2,WOOD);
  const F=[['#e2402f',.15],['#ffb52e',.15],['#7ac043',.16],['#a05ad0',.13]];F.forEach(([c,s],i)=>{const x=-1.98+i*1.32;b.beam(1.15,.16,1,x,1.06,1.35,.22,0,0,'#c08a50',{cell:C.planks});for(let j=0;j<14;j++){const u=(j%5)*.21-.42,q=(j/5|0)*.24-.22;b.geo(ball2(s),C.plain,c,x+u+(b.r()-.5)*.05,1.22+(j>9?.08:0)+(j%3)*.03,1.42-q,0,0,0,{f:w=>.92})}});
  crate(b,3.6,1.5,.8,'#7ac043');crate(b,-3.6,1.2,.8,'#e2402f');crate(b,-3.5,2.1,.6,'#ffb52e');barrel(b,3.5,.3,.95);lantern(b,-2.6,2.3,1.8,0,1);lantern(b,2.6,2.3,1.8,0,1);b.quad([[-2.7,.1,-1.7],[2.7,.1,-1.7],[2.7,2.9,-1.7],[-2.7,2.9,-1.7]],C.planks,'#8a6040');b.quad([[2.7,.1,-1.7],[-2.7,.1,-1.7],[-2.7,2.9,-1.7],[2.7,2.9,-1.7]],C.planks,'#8a6040')},
 well(b){const r=b.r;for(let j=0;j<3;j++)for(let i=0;i<12;i++){const a=(i+j*.5)/12*PI*2;b.stone(.74,.34,.62,Math.sin(a)*1.28,.17+j*.32,Math.cos(a)*1.28,a,pick(r,STONES))}for(let i=0;i<12;i++){const a=(i+.25)/12*PI*2;b.beam(.76,.17,.62,Math.sin(a)*1.3,1.06,Math.cos(a)*1.3,0,a,0,pick(r,STONES),{cell:C.stone})}
  const inr=new T.CylinderGeometry(1.02,1.02,1,16,1,true);inr.scale(-1,1,1);b.geo(inr,C.stone,'#5a5650',0,.6,0,0,0,0,{flat:1});b.geo(new T.CircleGeometry(1.03,16),C.plain,'#3f9fc8',0,.7,0,-PI/2,0,0,{gl:.25,nj:1});
  for(const s of[1,-1]){b.beam(.2,2.6,.2,s*1.35,1.9,0,0,0,0,WOOD);b.bar([s*1.35,2.4,0],[s*.8,3.05,0],.12,.12,WOOD)}b.geo(new T.CylinderGeometry(.13,.13,2.6,8),C.wood,'#8a5f3c',0,2.35,0,0,0,PI/2);b.beam(.06,.9,.06,0,1.85,.13,0,0,0,'#d8c090',{cell:C.plain});b.geo(new T.CylinderGeometry(.22,.17,.34,9),C.planks,'#a87444',0,1.35,.13);b.geo(new T.TorusGeometry(.2,.02,4,10),C.plain,'#4a4644',0,1.52,.13,PI/2);b.bar([1.5,2.35,0],[1.7,2.35,0],.08,.08,'#4a4644');b.bar([1.7,2.35,0],[1.7,1.95,.1],.08,.08,'#4a4644');
  roof(b,{W:2.2,R:4.15,ey:3,ex:1.7,LL:2.7,kind:'tile',col:RED[0],cols2:RED,rows:4,cols:5,horn:.35,sag:.08,open:1});flowers(b,1.5,1.4,.5);flowers(b,-1.6,1.2,.5)},
 windmill(b){const r=b.r,n=10,rad=t=>2.5-t*.95,y=t=>t*6.4;
  for(let j=0;j<5;j++)for(let i=0;i<14;i++){const a=(i+j*.5)/14*PI*2,R=2.62-j*.05;b.stone(1.22,.42,.4,Math.sin(a)*R,.2+j*.4,Math.cos(a)*R,a,pick(r,STONES))}
  for(let j=0;j<4;j++)for(let i=0;i<n;i++){const a0=i/n*PI*2,a1=(i+1)/n*PI*2,t0=.3+.7*j/4,t1=.3+.7*(j+1)/4,p=(a,t)=>[Math.sin(a)*rad(t),y(t),Math.cos(a)*rad(t)];b.quad([p(a0,t0),p(a1,t0),p(a1,t1),p(a0,t1)],C.plaster,'#e6dabf',{nj:1,f:()=>j===3?.88:1})}
  for(let i=0;i<n;i++){const a=i/n*PI*2;b.bar([Math.sin(a)*(rad(.3)+.03),y(.3),Math.cos(a)*(rad(.3)+.03)],[Math.sin(a)*(rad(1)+.03),y(1),Math.cos(a)*(rad(1)+.03)],.16,.16,WOOD)}
  for(const t of[.31,.64,1])for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2,R=rad(t)*Math.cos(PI/n)+.06;b.beam(.2,2*rad(t)*Math.sin(PI/n)+.14,.22,Math.sin(a)*R,y(t),Math.cos(a)*R,0,a,PI/2,WOOD)}
  spire(b,0,y(1)+.05,0,2.15,2.6,RED,10);b.geo(ball2(.18),C.plain,'#ffd35a',0,9.15,0);door(b,0,2.5,1.25,2.1,{y0:.3,col:'#3f6fa3'});win(b,0,3.7,rad(.58)-.02,0,.7,.8,{sh:'#3f6fa3',fl:1});for(const a of[PI*.5,-PI*.5,PI])win(b,Math.sin(a)*(rad(.62)-.06),4,Math.cos(a)*(rad(.62)-.06),a,.6,.7,{});
  barrel(b,2,2.7,1);for(let i=0;i<3;i++)b.geo(ball2(.36),C.plain,'#e8d6a8',-1.9+i*.5,.3+(i%2)*.25,2.9,0,0,0,{f:()=>.95});flowers(b,-2.8,1.9,.6);b.geo(new T.CylinderGeometry(.16,.2,1.2,8),C.wood,DARK,0,6.1,2.1,PI/2)},
 watermill(b){home(b,{W:5.2,L:6,H:3.1,bays:2,kind:'tile',rc:BLUE[0],rcs:BLUE,sh:'#c26a3a',fl:1,door:'#c26a3a',ch:[-1.4,-1.5],dorm:[-1,.2],wall:'#e5d9bf',ivy:[[-2.62,2.9,0,-1,-1,0,2.7]]});for(const z of[-1.1,1.1]){b.stone(.5,1.8,.6,4.9,.9,z*1.15,PI/2,'#8a857d')}b.quad([[2.8,.12,3.4],[4.7,.12,3.4],[4.7,.12,-3.4],[2.8,.12,-3.4]],C.plain,'#4aa6cc',{nj:1,gl:.15});for(const x of[2.75,4.8])for(let i=0;i<8;i++)b.stone(.9,.34,.5,x,.14,-3+i*.86,x>3?PI/2:PI/2,pick(b.r,STONES));barrel(b,-2.4,3.8,1);flowers(b,1.6,3.8,.9)},
 archeryrange(b,k,a){/* a stand with a roof, and three targets */for(const x of[-2.4,2.4])for(const z of[-1.2,1.2])b.beam(.2,2.6,.2,x-1,1.3,z-1.6,0,0,0,WOOD);b.base(-1,0,-1.6,PI/2);roof(b,{W:2.6,R:4,ey:2.45,ex:1.9,LL:5.8,kind:'tile',col:a[1][0],cols2:a[1],horn:.4,open:1});b.base();b.beam(4.6,.8,.4,-1,.42,-.6,0,0,0,'#a87444',{cell:C.planks});b.beam(.1,5,.7,-1,.86,-.6,0,0,PI/2,WOOD);
  [[-2.6,2,.2],[0,2.5,0],[2.5,1.9,-.25]].forEach(([x,z,ry])=>{for(const s of[1,-1])b.bar([x+s*.55,0,z-.1],[x+s*.25,2.1,z-.15],.1,.1,DARK);b.bar([x,0,z-.9],[x,1.9,z-.2],.1,.1,DARK);const h=new T.CylinderGeometry(.78,.78,.24,18);b.geo(h,C.thatch,THATCH[0],x,1.35,z,PI/2,0,0);[['#f6f0e0',.7],['#3f6fa3',.54],['#d8403a',.37],['#ffd24a',.19]].forEach(([c,R],i)=>b.geo(new T.CircleGeometry(R,18),C.plain,c,x,1.35,z+.125+i*.006,0,0,0,{nj:1}));for(let i=0;i<2;i++){const u=(b.r()-.5)*.6,v=(b.r()-.5)*.6;b.beam(.03,.7,.03,x+u,1.35+v,z+.45,PI/2,0,0,'#d8b078');b.beam(.12,.16,.02,x+u,1.35+v,z+.76,PI/2,0,0,'#e8485a',{cell:C.plain})}});
  rack(b,3,-1.5);barrel(b,2,-2.4,.9);banner(b,-4,.4,a[0]);banner(b,4.1,.6,a[0])}
};
function ball2(s){const k='b'+s+LO;return GEO[k]||(GEO[k]=LO?new T.OctahedronGeometry(s,0):new T.SphereGeometry(s,8,6))}
function spire(b,x,y,z,R,h,cols,n=8){const r=b.r,rows=LO?3:7;for(let j=0;j<rows;j++){const t0=j/rows,t1=(j+1)/rows,c=t=>R*Math.pow(1-t,1.25)*1.12+.02;for(let i=0;i<n*2;i++){const a0=(i+(j%2)*.5)/(n*2)*PI*2,a1=a0+PI/n*.98,am=(a0+a1)/2,p=(a,q,u)=>[x+Math.sin(a)*q,u,z+Math.cos(a)*q],r0=c(t0)+.07,r1=c(Math.min(.995,t1+.04)),y0=y+h*t0-r()*.05,y1=y+h*Math.min(1,t1+.04),cl=pick(r,cols);b.quad([p(a0,r0,y0),p(a1,r0,y0),p(a1,r1,y1),p(a0,r1,y1)],C.tile,cl,{u:.4});b.quad([p(a0,r0-.08,y0),p(a1,r0-.08,y0),p(a1,r0,y0),p(a0,r0,y0)],C.tile,cl,{u:.3,v:.1,f:()=>.7})}}}
function lean(b,x0,x1,y0,y1,z0,z1,cols){const r=b.r,n=5,m=8;b.quad([[x0,y0-.05,z0],[x0,y0-.05,z1],[x1,y1-.05,z1],[x1,y1-.05,z0]].reverse().reverse(),C.planks,DARK);b.quad([[x0,y0-.05,z0],[x1,y1-.05,z0],[x1,y1-.05,z1],[x0,y0-.05,z1]],C.planks,DARK);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const t0=Math.max(0,(i-.3)/n),t1=(i+1)/n,w=(z1-z0)/m,z=z0+(j+.5)*w,X=t=>x0+(x1-x0)*t,Y=t=>y0+(y1-y0)*t,W=w*.48,c=pick(r,cols),e=r()*.06;b.quad([[X(t1)+e,Y(t1)+.09,z+W],[X(t1)+e,Y(t1)+.09,z-W],[X(t0),Y(t0)+.02,z-W],[X(t0),Y(t0)+.02,z+W]],C.tile,c,{u:.45});b.quad([[X(t1)+e,Y(t1),z+W],[X(t1)+e,Y(t1),z-W],[X(t1)+e,Y(t1)+.09,z-W],[X(t1)+e,Y(t1)+.09,z+W]],C.tile,c,{u:.4,v:.1,f:()=>.75})}b.beam(.2,z1-z0,.2,x1-.35,y1-.1,(z0+z1)/2,PI/2,0,0,WOOD)}
function foot2(b,x,z,w,h){for(let s=0;s<4;s++){const a=s*PI/2;for(let j=0;j<3;j++)for(let i=0;i<3;i++){const u=(i-1)*w/3;b.stone(w/3*1.03,h/3*1.04,.3,x+Math.sin(a)*w/2+Math.cos(a)*u,h/3*(j+.5),z+Math.cos(a)*w/2-Math.sin(a)*u,a,pick(b.r,STONES))}}}
function flowers(b,x,z,R){const r=b.r;for(let i=0;i<16;i++){const a=r()*7,d=Math.sqrt(r())*R,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d*.5,h=.2+r()*.25;leaf(b,X,h*.6,Z,.2,pick(r,['#5a9a3c','#477f30','#76b04a']),0,1);leaf(b,X,h*.7,Z,.17,'#5a9a3c',1,0);if(i%3)dab(b,X,h+.14,Z,.09,pick(r,FL))}}
function bench(b,x,z){b.beam(.1,1.8,.46,x,.5,z,0,.2,PI/2,WOOD);for(const s of[1,-1])b.beam(.12,.5,.4,x+s*.65,.25,z-s*.13,0,.2,0,DARK)}
function banner(b,x,z,col){b.beam(.13,3.9,.13,x,1.95,z,0,0,0,DARK);b.beam(.09,1.2,.09,x,3.7,z+.08,0,0,PI/2,DARK);const p=[[x-.48,2.1,z+.12],[x+.48,2.1,z+.12],[x+.48,3.66,z+.12],[x-.48,3.66,z+.12]],q=[[x-.48,2.1,z+.12],[x,1.7,z+.14],[x+.48,2.1,z+.12],[x,2.11,z+.12]];for(const f of[1,-1]){b.quad(f>0?p:[p[1],p[0],p[3],p[2]],C.plain,col,{nj:1});b.quad(f>0?q:[...q].reverse(),C.plain,col,{nj:1})}star(b,x,2.95,z+.14,.27);b.geo(ball2(.12),C.plain,'#e0ad3c',x,3.95,z)}
function star(b,x,y,z,R){for(let i=0;i<5;i++){const a=i/5*PI*2+PI/2,p=(q,k)=>[x+Math.cos(q)*R*k,y+Math.sin(q)*R*k,z];b.quad([[x,y,z],p(a-PI/5,.42),p(a,1),p(a+PI/5,.42)],C.plain,'#ffd35a',{nj:1})}}
function shieldAt(b,x,y,z,col){b.geo(new T.CylinderGeometry(.62,.62,.12,16),C.planks,col,x,y,z,PI/2);b.geo(new T.TorusGeometry(.62,.07,6,18),C.plain,'#8a8f98',x,y,z+.03);b.geo(ball2(.17),C.plain,'#d9a63a',x,y,z+.09)}
function rack(b,x,z){b.beam(.12,1.9,.12,x,1,z,0,0,PI/2,WOOD);for(const s of[1,-1])b.bar([x+s*.85,0,z+.2],[x+s*.85,1.3,z-.05],.12,.12,WOOD);for(let i=0;i<4;i++){const X=x-.6+i*.4;b.bar([X,0,z+.35],[X,2.1,z-.08],.055,.055,'#a87a48');b.geo(GEO.sp||(GEO.sp=new T.ConeGeometry(.08,.34,4)),C.plain,'#c4cad2',X,2.25,z-.1,-.2,0,0,{flat:1})}}
function crate(b,x,z,s,col){b.beam(s,s*.6,s,x,s*.3,z,0,.2,0,'#c08a50',{cell:C.planks,c:.04});for(const k of[.08,.52])b.beam(s+.08,s*.12,s+.08,x,s*k,z,0,.2,0,WOOD);for(let i=0;i<9;i++)b.geo(ball2(.15),C.plain,col,x+((i%3)-1)*s*.27,s*.64+(i===4?.08:0),z+((i/3|0)-1)*s*.27)}

/* ---------- sails and the water wheel turn by themselves ---------- */
function spin(me,ax,sp){const t0=performance.now();me.onBeforeRender=()=>{me.rotation[ax]=(performance.now()-t0)*.001*sp};return me}
const MOVE={
 windmill(){const b=maker(5);for(let i=0;i<4;i++){const a=i*PI/2+.4,c=Math.cos(a),s=Math.sin(a),P=(u,v,z=0)=>[c*u-s*v,s*u+c*v,z];b.bar(P(0,0),P(4.1,0),.16,.14,WOOD);const q=[P(.9,.08,.06),P(4,.08,.02),P(4,1,.2),P(.9,1,.24)];b.quad(q,C.plain,'#fbf3e2',{nj:1});b.quad([q[1],q[0],q[3],q[2]],C.plain,'#fbf3e2',{nj:1,f:()=>.75});for(let k=0;k<6;k++)b.bar(P(.95+k*.6,.05,.06),P(.95+k*.6,1.02,.24),.06,.05,WOOD);b.bar(P(.9,1,.24),P(4,1,.2),.07,.06,WOOD)}b.geo(ball2(.32),C.plain,'#c23f34',0,0,.1);const m=spin(b.done(),'z',.45);m.position.set(0,6.1,2.75);return m},
 watermill(){const b=maker(6),R=2;for(let i=0;i<12;i++){const a=i/12*PI*2,a2=(i+1)/12*PI*2,p=(q,r,x)=>[x,Math.sin(q)*r,Math.cos(q)*r];for(const x of[-.5,.5]){b.bar(p(a,R,x),p(a2,R,x),.14,.16,WOOD);if(i%2===0)b.bar(p(a,.1,x),p(a,R,x),.12,.12,DARK)}b.at(0,Math.sin(a)*(R+.05),Math.cos(a)*(R+.05),-a,0,0);const[pp,u]=cbox(1,.06,.55,.01);b.raw(pp,u,C.planks,'#9a6a3c',{u:.8,v:.3})}b.geo(new T.CylinderGeometry(.16,.16,1.9,8),C.wood,DARK,0,0,0,0,0,PI/2);const m=spin(b.done(),'x',-.5);m.position.set(3.75,1.75,0);return m}};
function far(f){LO=true;try{return f().done()}finally{LO=false}}
/* close up the full house, further away a light one */
function near(hi,lo){const L=new T.LOD();[[hi,0],[lo,42]].forEach(([p,d])=>{const k=new T.Mesh(p.geometry,p.material);k.castShadow=k.receiveShadow=true;L.addLevel(k,d)});return L}
function building(name){const m=/^building_(.+?)_(blue|yellow|red|green)$/.exec(name);if(!m||!BUILD[m[1]])return null;let p=PROTO[name];if(!p){const sd=[...name].reduce((a,c)=>a*31+c.charCodeAt(0),7)%2147483646+1,b=maker(sd);BUILD[m[1]](b,m[2],ACC[m[2]]);p=PROTO[name]=new T.Group();p.add(b.done());p.lo=far(()=>{const q=maker(sd);BUILD[m[1]](q,m[2],ACC[m[2]]);return q});const s=new T.Box3().setFromObject(p);p.userData={r:Math.max(s.max.x-s.min.x,s.max.z-s.min.z)/2,h:s.max.y,ch:b.ch}}
 const o=new T.Group();o.add(near(p.children[0],p.lo));if(MOVE[m[1]])o.add(MOVE[m[1]]());o.userData={r:p.userData.r,h:p.userData.h,ch:p.userData.ch};return o}
function hut(){let p=PROTO.hut;if(!p){const mk=b=>{home(b,{W:4.2,L:4.6,H:2.5,bays:2,kind:'thatch',rc:THATCH[0],rcs:THATCH,sh:'#4c7f6c',door:'#4c7f6c',dw:1.15,dh:1.85,fw:[],fl:1,wall:'#e2d2b0',ch:[1.2,-1]});flowers(b,1.5,2.8,.7);return b},b=mk(maker(91));p=PROTO.hut=b.done();p.userData.ch=b.ch;p.lo=far(()=>mk(maker(91)))}const g=new T.Group();g.add(near(p,p.lo));g.userData={ch:p.userData.ch};return g}
/* a single thing for the yard */
function prop(kind){const k='p_'+kind;let p=PROTO[k];if(!p){const b=maker(kind.length*77+5);if(kind==='barrel')barrel(b,0,0,1.15);else if(kind==='sacks'){for(const[x,z,s]of[[0,0,1],[.75,.2,.9],[.3,.7,.85]]){b.geo(blob2(s*.42),C.plaster,'#c9ac7c',x,s*.36,z,0,x,0);b.geo(new T.CylinderGeometry(.13*s,.07*s,.2*s,7),C.plaster,'#b89868',x,s*.84,z);b.geo(new T.TorusGeometry(.08*s,.025*s,4,8),C.plain,'#7a5334',x,s*.76,z,PI/2)}}else crate(b,0,0,1,kind);p=PROTO[k]=b.done()}const m=new T.Mesh(p.geometry,p.material);m.castShadow=m.receiveShadow=true;return m}
function blob2(s){const g=new T.SphereGeometry(s,9,7);g.scale(1,1.05,.86);return g}
/* a lamp post for the square: the light hangs at (.62, 2.75, 0) */
function lamp(){let p=PROTO.lamp;if(!p){const b=maker(44);for(let i=0;i<6;i++)b.stone(.3,.26,.3,Math.sin(i*PI/3)*.2,.12,Math.cos(i*PI/3)*.2,i*PI/3,pick(b.r,STONES));b.beam(.2,3.5,.2,0,1.75,0,0,0,0,WOOD);b.beam(.26,.12,.26,0,3.5,0,0,0,0,DARK);b.beam(.12,1,.12,.34,3.2,0,0,0,PI/2,WOOD);b.bar([.05,2.65,0],[.5,3.15,0],.1,.1,WOOD);b.beam(.04,.24,.04,.62,3.05,0,0,0,0,'#33302e');
 b.geo(new T.CylinderGeometry(.19,.14,.36,6),C.plain,'#ffc25e',.62,2.72,0,0,0,0,{flat:1,gl:2.2,nj:1});for(let i=0;i<6;i++){const a=(i+.5)*PI/3+PI/6;b.bar([.62+Math.sin(a)*.15,2.54,Math.cos(a)*.15],[.62+Math.sin(a)*.2,2.9,Math.cos(a)*.2],.03,.03,'#33302e')}b.geo(new T.ConeGeometry(.29,.22,6),C.plain,'#33302e',.62,3,0,0,0,0,{flat:1});b.beam(.3,.05,.3,.62,2.52,0,0,0,0,'#33302e');p=PROTO.lamp=b.done()}
 const m=new T.Mesh(p.geometry,p.material);m.castShadow=m.receiveShadow=true;return m}
/* soft smoke for all chimneys of a land, one draw call. l: world positions */
let SM=null;
function smoke(l){const n=7,p=[],q=[],o=[];l.forEach(([x,y,z],i)=>{for(let k=0;k<n;k++)for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){p.push(x,y,z);q.push(u,v);o.push((k+(i*.37)%1)/n,i*1.7+k)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(q,2));g.setAttribute('ph',new T.Float32BufferAttribute(o,2));
 SM=SM||new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},n:NIGHT},vertexShader:`attribute vec2 ph;uniform float t;varying vec2 vU;varying float vA;void main(){float f=fract(ph.x+t*.075);vec3 c=position+vec3(f*f*2.6+sin(ph.y+t*.5)*.18*f,f*4.6,f*.9+cos(ph.y*2.+t*.4)*.18*f);vec4 m=viewMatrix*vec4(c,1.);float a=ph.y*3.+t*.2;m.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*uv*(.24+f*1.05);vU=uv;vA=smoothstep(0.,.12,f)*pow(1.-f,1.5)*smoothstep(130.,60.,-m.z);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float n;varying vec2 vU;varying float vA;void main(){float d=length(vU);float a=(1.-smoothstep(.1,1.,d+.13*sin(vU.x*5.+vU.y*3.)))*vA*.6;if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.93,.93,.95),vec3(.2,.22,.3),n),a);}`});
 const m=new T.Mesh(g,SM);m.frustumCulled=false;m.renderOrder=3;m.onBeforeRender=()=>{SM.uniforms.t.value=performance.now()*.001%4000};return m}
/* smoke for every house already placed in this land */
function finish(group){const l=[],v=new T.Vector3();group.children.forEach(c=>{const k=c.userData&&c.userData.ch;if(k){c.updateMatrixWorld();k.forEach(q=>{v.set(...q).applyMatrix4(c.matrixWorld);l.push([v.x,v.y,v.z])})}});if(l.length)group.add(smoke(l))}
window.nkHouses={init(t,nl){T=t;NL=nl;const old=nl.building;nl.building=n=>building(n)||old(n);nl.hut=hut;return this},building,hut,lamp,prop,finish,names:()=>Object.keys(BUILD)};
})();
