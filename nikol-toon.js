/* The anime look of game 2: light in clear steps with coloured shadows, a painted sky with heaps of summer clouds,
   round leafy trees, soft grass and painted ground. Methods only: every shape and picture here is our own.
   on() changes the way three.js works out light while game 2 is open, off() puts it back, so the other games keep theirs.
   The clouds come from tools/anime/clouds.py. window.nkToon */
(()=>{'use strict';
let T=null,V='',old=null,CL=null;const C={},PI=Math.PI,once=(k,f)=>C[k]||(C[k]=f());
const lin=c=>new T.Color(c).convertSRGBToLinear(),mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),rng=s=>()=>(s=s*16807%2147483647)/2147483647;

/* ---------- light in steps ---------- */
/* SOFT for the world, a sharper edge between light and shadow for people and beasts (they define TOONP) */
const RAMP=`
#ifdef TOONP
float tnR(float d){return smoothstep(-.03,.07,d)*.86+smoothstep(.45,.62,d)*.14;}
#else
float tnR(float d){return smoothstep(-.06,.16,d)*.68+smoothstep(.18,.62,d)*.32;}
#endif
`;
function on(){if(old||!T)return;/* light under the skin: where light turns to shadow, people, cloth and creatures glow in a deeper shade of their own colour */
 const SSS=`\n#ifdef TOONP\n{float dr=dot(geometry.normal,directLight.direction),sB=smoothstep(-.34,-.02,dr)*(1.-smoothstep(.02,.22,dr));vec3 dc=material.diffuseColor;float dl=dot(dc,vec3(.3,.59,.11));reflectedLight.directDiffuse+=directLight.color*max(mix(vec3(dl),dc,1.7),0.)*vec3(1.12,.78,.70)*sB*.34;}\n#endif\n`;const S=T.ShaderChunk;old={};const set=(k,...r)=>{old[k]=S[k];let s=S[k];for(let i=0;i<r.length;i+=2){if(!s.includes(r[i]))console.warn('toon',k,i);s=s.split(r[i]).join(r[i+1])}S[k]=s};
 set('lights_physical_pars_fragment','void RE_Direct_Physical(',RAMP+'void RE_Direct_Physical(','float dotNL = saturate( dot( geometry.normal, directLight.direction ) );','float dotNL = tnR( dot( geometry.normal, directLight.direction ) );',
  'material.specularColor, material.specularRoughness);\n\t#endif','material.specularColor, material.specularRoughness)*(saturate(dot(geometry.normal,directLight.direction))/max(dotNL,.04))*mix(.22,1.,smoothstep(.06,.3,material.specularColor.g));\n\t#endif');
 /* at the very edge of a shape the shine can run off to a huge number: keep it in bounds, or it leaves white dots */
 old.lights_fragment_end=S.lights_fragment_end;S.lights_fragment_end+='\n#ifdef STANDARD\nreflectedLight.directSpecular=clamp(reflectedLight.directSpecular,vec3(0.),vec3(2.));reflectedLight.indirectSpecular=clamp(reflectedLight.indirectSpecular,vec3(0.),vec3(2.));reflectedLight.directDiffuse=clamp(reflectedLight.directDiffuse,vec3(0.),vec3(4.));\n#endif\n';
 {const k='lights_physical_pars_fragment',a='reflectedLight.directDiffuse += ',S1=S[k],p=S1.indexOf(a,S1.indexOf('void RE_Direct_Physical('));if(p<0)console.warn('toon sss');else{const e=S1.indexOf(';',p)+1;S[k]=S1.slice(0,e)+SSS+S1.slice(e)}}
 set('lights_lambert_vertex','saturate( dotNL )','smoothstep(-.25,.7,dotNL)','saturate( -dotNL )','smoothstep(-.25,.7,-dotNL)');
 set('lights_pars_begin','float hemiDiffuseWeight = 0.5 * dotNL + 0.5;','float hemiDiffuseWeight = smoothstep(-1.1,.6,dotNL);');
 /* pictures are read a little blurred, so photographs turn into painted surfaces; cut-out leaves stay sharp */
 set('map_fragment','vec4 texelColor = texture2D( map, vUv );','\n#if !defined(STANDARD)||defined(ALPHATEST)||defined(TOONSHARP)\nvec4 texelColor = texture2D( map, vUv );\n#else\nvec4 texelColor = texture2D( map, vUv, 1.6 );\n#endif\n');
 set('normal_fragment_maps','mapN.xy *= normalScale;','mapN.xy *= normalScale*.45;')}
function off(){if(!old)return;Object.assign(T.ShaderChunk,old);old=null}

/* ---------- the sky ---------- */
const clouds=()=>CL||(CL=(()=>{const t=new T.TextureLoader().load('assets/anime/clouds.webp'+V);t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;return t})());
const SKY=`uniform float uL,uK,uN,uG,uT,cv,uOf;uniform vec3 uSD,a,b,uSc;uniform sampler2D uCl;varying vec3 v;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec3 d=normalize(v),sd=normalize(uSD);float y=max(d.y,0.),s=max(dot(d,sd),0.),day=1.-uN;
 float t=1.-pow(1.-min(1.,y*1.08),2.6);vec3 c=mix(b,a,t);c=mix(c,b*1.04+.02,exp(-y*11.)*.6);
 /* the sun: a wide soft glow and a small round face */
 c+=uSc*(pow(s,6.)*.16+pow(s,40.)*.22)*(1.-uG*.8)*day*uK;c=mix(c,vec3(1.,.99,.94)*1.25,smoothstep(.9982,.9989,s)*day*(1.-uG)*step(.01,uK));
 if(uN>.02){vec3 g3=d*95.,id=floor(g3);float q=h(id.xy+id.z*17.3);float st=step(.968,q)*smoothstep(.34,.0,length(fract(g3)-.5))*(.55+.45*sin(uT*2.+q*900.));c+=vec3(.9,.95,1.)*st*uN*(1.-uG)*1.3*smoothstep(.02,.2,d.y);
  float mo=smoothstep(.99885,.9990,s);c+=vec3(.5,.62,.95)*(pow(s,160.)*.45+pow(s,14.)*.10)*uN*(1.-mo);c=mix(c,vec3(1.,.99,.92)*(.90+.10*n(d.xy*60.)),mo*uN);}
 if(cv>0.&&d.y>-.02){float an=atan(d.z,d.x)*.15915494,el=asin(clamp(d.y,0.,1.))*.79577472;
  vec4 k=texture2D(uCl,vec2(an+uOf+uT*.00018,el));float al=smoothstep(.06,.75,k.a)*min(1.,cv*1.7);
  /* thin high streaks */
  vec2 w=d.xz/(d.y+.22);float f=n(w*vec2(1.1,3.2)+uT*.004)*.6+n(w*vec2(2.7,8.)-uT*.006)*.4;c=mix(c,mix(c,vec3(1.),.55*day+.06),smoothstep(.52,.86,f)*smoothstep(.16,.5,d.y)*.55*min(1.,cv*1.5));
  float l=smoothstep(.10,.72,k.r);vec3 hi=mix(vec3(1.),uSc,.35)*1.04,lo=mix(b*.80+vec3(.04,.05,.10),a*.55+b*.38+.06,.45);vec3 q=mix(lo,hi,l)+vec3(.05,.045,.03)*k.g;q+=uSc*k.b*pow(s,3.)*.55*uK;
  q=mix(q,mix(vec3(.17,.21,.36),vec3(.42,.49,.68),l*.8+k.g*.2),uN);q=mix(q,vec3(dot(q,vec3(.33)))*.92,uG*.7);q=mix(q,b,exp(-y*15.)*.62);c=mix(c,q,al);}
 c=mix(c,mix(b,vec3(dot(b,vec3(.33))),.3)*(1.-.12*y),uG*.62*day);
 if(uL>.5)c=pow(max(c,0.),vec3(2.2))*1.18;gl_FragColor=vec4(c,1.);}`;
/* o: the air of the land (nikol-worlds.js) */
const sky=(u,o)=>{const s=o?.sun||[.4,.6,-.7];u.uCl={value:clouds()};u.uOf={value:(.359-Math.atan2(s[2],s[0]))/(2*PI)};u.uSc={value:new T.Color(o?.sc||'#fff2d6')};return SKY};

/* ---------- leaves ---------- */
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
/* four strips: 0 and 1 a bough of needles, 2 two round heaps (leaves below, needles above), 3 a fern. Grey: the land gives the colour */
const atlas=()=>once('atlas',()=>{const W=1024,H=512,[cv,x]=canvas(W,H),r=rng(77),g=v=>`rgb(${v|0},${v|0},${v|0})`;
 const leaf=(X,Y,a,l,w,v)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=g(v);x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(-l*.2,-w,l,0);x.quadraticCurveTo(-l*.2,w,-l,0);x.fill();x.fillStyle=g(v*1.09);x.beginPath();x.moveTo(-l*.9,0);x.quadraticCurveTo(-l*.2,-w*.9,l,0);x.closePath();x.fill();x.restore()};
 for(let c=0;c<2;c++){const X=c*256+128;x.save();x.beginPath();x.rect(c*256+3,0,250,H);x.clip();for(let i=0;i<150;i++){const t=i/149,y=H-10-t*(H-46),L=114*Math.pow(Math.sin(PI*Math.min(1,.2+t*.82)),.65)*(.8+r()*.24);for(const s of[-1,1])leaf(X+s*L*.42,y-L*.18,s>0?-.42:PI+.42,L*.56,9+r()*4,176+r()*50+t*24)}x.restore()}
 /* the round heap of leaves: dark first, light last, so that it looks full */
 for(let i=0;i<300;i++){const q=i/299,a=r()*2*PI,d=(1-q*.35)*Math.sqrt(r())*100,X=640+Math.cos(a)*d,Y=384+Math.sin(a)*d,l=15+r()*8;leaf(X,Y,a+(r()-.5)*1.5,l,l*.95,178+q*52+r()*20)}
 for(let i=0;i<260;i++){const q=i/259,a=r()*2*PI,d=(1-q*.3)*Math.sqrt(r())*88;leaf(640+Math.cos(a)*d,128+Math.sin(a)*d,a+(r()-.5)*.5,28+r()*10,5+r()*3,170+q*56+r()*20)}
 {const X=896;x.lineWidth=5;x.strokeStyle=g(170);x.beginPath();x.moveTo(X,H);x.lineTo(X,24);x.stroke();for(let i=0;i<30;i++){const t=i/29,y=H-26-t*(H-60),L=112*Math.pow(Math.sin(PI*Math.min(1,.14+t*.86)),.8)+4;for(const s of[-1,1])leaf(X+s*L*.5,y-L*.2,s>0?-.4:PI+.4,L*.54,11,186+t*50+r()*10)}}
 const s=x.getImageData(0,0,W,H).data,d=new Uint8Array(W*H*4);for(let y=0;y<H;y++)for(let i=0;i<W;i++){const a=(y*W+i)*4,b=((H-1-y)*W+i)*4,o=s[a+3];for(let k=0;k<3;k++)d[b+k]=o>90?s[a+k]:205;d[b+3]=o}
 const t=new T.DataTexture(d,W,H,T.RGBAFormat);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t});
const bag=()=>{const p=[],n=[],u=[],c=[];return{p,v(P,N,U,k){p.push(P[0],P[1],P[2]);n.push(N[0],N[1],N[2]);u.push(U[0],U[1]);const q=cl((k-.55)/.6);/* cool below, warm above */c.push(k*mix(.80,1.06,q),k*mix(.95,1.03,q),k*mix(1.16,.74,q))},done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeBoundingSphere();return g}}};
const nz=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]};
const BALL=()=>once('ball',()=>{const g=new T.IcosahedronGeometry(1,1).attributes.position,o=[];for(let i=0;i<g.count;i++)o.push([g.getX(i),g.getY(i),g.getZ(i)]);return o});
/* a round heap of leaves: a full core and cards all over it that share the light of the ball. m: middle and radius of the whole crown, for the shade between heaps */
function blob(g,r,x,y,z,R,n,o={}){const fl=o.fl||.8,ny=o.needle?1:0,m=o.m||[x,y,z,R*1.4],sh=(X,Y,Z)=>cl(.60+.30*(Y-y)/(R*fl)*.5+.34*cl(.5+.5*(Y-m[1])/m[3])+.10*Math.hypot(X-m[0],Z-m[2])/m[3],.5,1.18),nn=(X,Y,Z)=>nz((X-x)/R*.8+(X-m[0])/m[3]*.45,(Y-y)/(R*fl)*.8+(Y-m[1])/m[3]*.35+.12,(Z-z)/R*.8+(Z-m[2])/m[3]*.45);
 for(const q of BALL()){const X=x+q[0]*R*.70,Y=y+q[1]*R*fl*.68,Z=z+q[2]*R*.70;g.v([X,Y,Z],nn(X,Y,Z),[.625,ny?.75:.25],sh(X,Y,Z)*.86)}
 for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,a=i*2.399963+r()*.6,q=Math.sqrt(1-u*u),D=[q*Math.cos(a),u,q*Math.sin(a)],d=R*(.72+r()*.16),c=[x+D[0]*d,y+D[1]*d*fl,z+D[2]*d],s=R*(o.size||.62)*(.8+r()*.45);
  /* the card lies half on the ball, half towards the outside, turned any way */
  const F=nz(D[0]+(r()-.5)*1.1,D[1]+(r()-.5)*1.1,D[2]+(r()-.5)*1.1),h=Math.abs(F[1])>.9?[1,0,0]:[0,1,0],A=nz(F[1]*h[2]-F[2]*h[1],F[2]*h[0]-F[0]*h[2],F[0]*h[1]-F[1]*h[0]),B=[F[1]*A[2]-F[2]*A[1],F[2]*A[0]-F[0]*A[2],F[0]*A[1]-F[1]*A[0]],k=r()*6.28,ca=Math.cos(k)*s,sa=Math.sin(k)*s;
  const P=(i1,j1)=>{const e=i1*ca-j1*sa,f=i1*sa+j1*ca,X=c[0]+A[0]*e+B[0]*f,Y=c[1]+A[1]*e+B[1]*f,Z=c[2]+A[2]*e+B[2]*f;return[[X,Y,Z],nn(X,Y,Z),[.505+(i1+1)/2*.24,ny*.5+.01+(j1+1)/2*.48],sh(X,Y,Z)]};
  const a1=P(-1,-1),b1=P(1,-1),c1=P(1,1),d1=P(-1,1);for(const w of[a1,b1,c1,a1,c1,d1])g.v(...w)}}
/* the crown of a broad tree over its bones (nikol-wood.js): few big heaps, the biggest on top */
const crown=(B,v,lite)=>once('cr'+v+lite,()=>{const r=rng(91+v*7),g=bag(),E=B.filter(b=>!b.lev).map(b=>b.q[b.q.length-1]),m=[0,15.5,0,9.5],n=lite?9:30,S=lite?.85:.60;
 E.forEach((e,i)=>{if(i<7)blob(g,r,e[0]*.78,e[1]+.4,e[2]*.78,mix(3.9,3.1,i/7)*(.9+r()*.25),n,{m,size:S,fl:.74})});blob(g,r,.3,19.4,-.2,4.6,lite?12:38,{m,size:S,fl:.80});blob(g,r,-.6,15.4,.7,4.9,lite?6:14,{m,size:S,fl:.8});return g.done()});
/* a fir: skirts of boughs, one over the other, each with a ragged hem; near trees also carry loose boughs at the hem */
function skirt(g,r,x,y,z,R,h,n,m){const a0=r()*6.28,hem=[],mid=[];for(let i=0;i<n;i++){const a=a0+i/n*2*PI,q=i%2?.80:1.06+r()*.10,c=Math.cos(a),s=Math.sin(a);hem.push([x+c*R*q,y-(i%2?0:h*.10),z+s*R*q,c,s]);mid.push([x+c*R*.50,y+h*.40,z+s*R*.50,c,s])}
 const up=[x,y+h,z],V=(p,k,c,s)=>g.v(p,nz(c*.9,.62,s*.9),[.625+c*.07,.75+s*.14],k*(.86+.24*cl((p[1]-m[1])/m[3]*.5+.5)));
 for(let i=0;i<n;i++){const j=(i+1)%n,A=hem[i],B=hem[j],C=mid[i],D=mid[j];V(A,i%2?.74:.92,A[3],A[4]);V(C,.92,C[3],C[4]);V(B,j%2?.74:.92,B[3],B[4]);V(B,j%2?.74:.92,B[3],B[4]);V(C,.92,C[3],C[4]);V(D,.92,D[3],D[4]);V(C,.92,C[3],C[4]);V(up,.80,0,0);V(D,.92,D[3],D[4]);
  /* the dark underside */
  g.v(A,[0,-1,0],[.625,.75],.58);g.v(B,[0,-1,0],[.625,.75],.58);g.v([x,y+h*.18,z],[0,-1,0],[.625,.75],.5)}}
const fir=(v,lite,H,Y0=6,R0=5.6)=>once('fi'+v+lite+H,()=>{const r=rng(31+v*26),g=bag(),n=lite?6:8,m=[0,Y0+H*.4,0,H*.55],dy=(H-Y0)/n;
 for(let t=0;t<n;t++){const f=t/(n-1),R=mix(R0,R0*.26,Math.pow(f,.9))*(.94+r()*.12),y=Y0-dy*.3+(H-Y0)*t/n,h=dy*mix(1.9,1.35,f),x=(r()-.5)*R*.08,z=(r()-.5)*R*.08;skirt(g,r,x,y,z,R,h,lite?10:18,m);
  if(!lite){const k=Math.round(mix(11,5,f));for(let i=0;i<k;i++){const a=(i+r()*.6)/k*2*PI,c=Math.cos(a),s=Math.sin(a),S=R*.36,d=R*.80,N=nz(c*.8,.7,s*.8),P=(u,w)=>{const D=d+w*S*.85;return[[x+c*D-s*u*S,y+h*.16-w*S*.42,z+s*D+c*u*S],N,[.505+(u+1)/2*.24,.51+(w+1)/2*.48],.98-.10*w]},A=P(-1,-1),B=P(1,-1),C=P(1,1),E=P(-1,1);for(const q of[A,B,C,A,C,E])g.v(...q)}}}return g.done()});
const bush=k=>once('bush'+k,()=>{const r=rng(9+k),g=bag(),m=[0,1,0,2.1];for(const [x,y,z,R] of[[0,1.15,0,1.25],[1.05,.72,.2,.86],[-.9,.70,.45,.92],[.1,.62,-1,.82]])blob(g,r,x,y,z,R,13,{m,size:.62,fl:.84});return g.done()});
/* young fir, as tall as 5 m */
const sapling=()=>fir(5,false,4.9,.8,1.6);
/* the crown of the oldest tree */
const great=(lv,r,x,y,z,R)=>blob(lv,r,x,y,z,R,16,{m:[0,46,0,34],size:.66,fl:.66});

/* ---------- painted surfaces ---------- */
const tile=cv=>{const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.encoding=T.sRGBEncoding;return t};
const wrapS=(x,W,H,f)=>{for(const a of[-W,0,W])for(const b of[-H,0,H]){x.save();x.translate(a,b);f();x.restore()}};
/* bark in broad brush strokes */
const bark=()=>once('bark',()=>{const [cv,x]=canvas(256,512),r=rng(5);x.fillStyle='#9a7a5e';x.fillRect(0,0,256,512);const C1=['#7f6149','#8a6a51','#ab8a6b','#b99a78','#6f523f'];x.lineCap='round';for(let i=0;i<120;i++){const X=r()*256,Y=r()*512,l=60+r()*150,b=(r()-.5)*26;x.strokeStyle=C1[r()*5|0];x.globalAlpha=.55;x.lineWidth=5+r()*11;wrapS(x,256,512,()=>{x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+b,Y+l/2,X+b*.3,Y+l);x.stroke()})}x.globalAlpha=1;for(let i=0;i<34;i++){const X=r()*256,Y=r()*512,l=40+r()*130,b=(r()-.5)*22;x.strokeStyle='#573d30';x.lineWidth=2+r()*3;wrapS(x,256,512,()=>{x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+b,Y+l/2,X+b*.3,Y+l);x.stroke()})}return tile(cv)});

/* the ground: painted meadow, sandy paths with a soft edge, warm rock where it is steep */
const GROUND=`{vec2 p=vGW.xz;vec3 a=texture2D(uGr,p*.019).rgb,b=texture2D(uGr,p*.067+.31).rgb,c=texture2D(uGr,p*.21+a.rg*.1).rgb;float near=1.-smoothstep(14.,46.,-vVPz());
 float pa=smoothstep(.40,-.40,vPth-2.7+(b.r-.5)*2.2+(a.r-.5)*1.4);gPa=pa;
 vec3 g0=diffuseColor.rgb,earth=g0*mix(.84,1.14,smoothstep(.34,.66,a.r*.6+b.g*.4));earth=mix(earth,earth*vec3(1.16,1.04,.74),smoothstep(.50,.72,b.r)*.35);earth*=mix(.94,1.07,smoothstep(.35,.65,c.g));
 /* small relief: clumps and hollows catch the light of the sun */
 if(near>.02){float e=texture2D(uGr,(p+vec2(.10,.07))*.21+a.rg*.1).g-c.g,e2=texture2D(uGr,(p+vec2(.03,.02))*.83).g-texture2D(uGr,p*.83).g;earth*=1.+clamp(e*1.6+e2*1.1,-.22,.22)*near;}
 vec3 way=uPc*mix(.88,1.12,smoothstep(.3,.7,b.r*.5+c.r*.5));way=mix(way,way*vec3(.84,.80,.80),smoothstep(.58,.46,c.b)*.5*near);
 /* flat stones in the path, each with a light top and a shaded foot */
 float sTo=0.;if(uLo<.5&&pa*near>.01){vec2 g=p*.85,id=floor(g),f=fract(g)-.5;float h1=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453),h2=fract(h1*57.31);vec2 q=f-vec2(h1-.5,h2-.5)*.4;q.x*=1.+h2*.5;q+=(c.rg-.5)*.10;float R=.13+.17*fract(h1*13.7),st=step(.62,fract(h1*91.7))*pa*near;way*=1.-.30*st*smoothstep(R+.09,R,length(q+vec2(.02,-.03)));sTo=st*smoothstep(R,R-.03,length(q));way=mix(way,mix(uPc,vec3(.42,.40,.39),.62)*(1.02+h2*.22)*mix(.92,1.08,c.g),sTo);}
 vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix);float st=(1.-smoothstep(.70,.80,wn.y+(b.r-.5)*.22))*uRo.w;float ly=vGW.y*.55+(a.r-.5)*3.+(b.g-.5)*1.2;vec3 rk=uRo.rgb*mix(.80,1.10,smoothstep(.2,.8,abs(fract(ly)-.5)*2.))*mix(.86,1.10,smoothstep(.35,.65,texture2D(uGr,vec2(p.x+p.y,vGW.y*2.6)*.045).r));earth=mix(earth,rk,st);
 diffuseColor.rgb=mix(earth,way,pa*(1.-st));diffuseColor.rgb*=1.-.10*smoothstep(.5,0.,abs(pa-.5))*(1.-sTo);`;
function ground(path,grit,wetOk,U,snowOnly,rock='#a89684'){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1}),pc=lin(path),rc=lin(rock);snowOnly(m);const pv=m.onBeforeCompile;m.onBeforeCompile=s=>{pv.call(m,s);Object.assign(s.uniforms,{uGr:{value:grit},uPc:{value:pc},uRo:{value:new T.Vector4(rc.r,rc.g,rc.b,1)},uWet:U.wet,uLo:U.lo});
  s.vertexShader='attribute float pth;varying float vPth;varying vec3 vGW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPth=pth;vGW=position;');
  s.fragmentShader='uniform sampler2D uGr;uniform vec3 uPc;uniform vec4 uRo;uniform float uWet,uLo;varying float vPth;varying vec3 vGW;float gPa=0.,gPud=0.;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+GROUND+`
 gPud=${wetOk?'uWet*smoothstep(.42,.3,b.r*.6+a.r*.4)*pa':'0.'};diffuseColor.rgb*=1.-uWet*.18;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.6,gPud);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(mix(1.,.8,uWet),.1,gPud);').replace('void main() {','float vVPz(){return -vViewPosition.z;}\nvoid main() {')};m.customProgramCacheKey=()=>'toonground'+(wetOk?1:0);return m}

/* how bright light becomes a picture: colours keep their strength up to the light, only the brightest melt into white */
const TONE=`vec3 tone(vec3 x){x*=.80;float m=max(x.r,max(x.g,x.b)),k=m<.62?m:.62+.38*(1.-exp(-(m-.62)/.50));vec3 r=x*(k/max(m,1e-4));return mix(r,vec3(k),smoothstep(1.1,4.5,m)*.6);}`;
window.nkToon={init(t,v){T=t;V=v||'';return this},on,off,sky,TONE,atlas,bag,blob,crown,fir,bush,sapling,great,bark,ground,lin};
})();
