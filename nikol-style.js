/* Game 2: the storybook look of the people. One style for every hero and villager: a slightly bigger head with big, bright
   eyes, skin and cloth that look painted by hand, hair with real strands, and armour hammered from curved plates.
   Only for show: it never changes a fight, a question or a reward. */
(()=>{'use strict';
let T=null;const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),bell=(d,w)=>Math.exp(-(d*d)/(w*w)),st=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;

/* ---------- the face: sculpted once, right after the bodies are loaded ---------- */
/* where the eyes and the mouth are on the two bodies (meters, standing still) */
const FACE={m:{x:.034,y:1.699,z:.066,r:.015,m:1.6247,mx:.0245,n:1.53},f:{x:.0345,y:1.6565,z:.059,r:.0165,m:1.583,mx:.0225,n:1.485}},EYE={m:1.36,f:1.4},HEAD=1.2;
const HEADS=/^(Skin_Head|Eyes|Brows|H_)/;
function sculptor(g){const F=FACE[g],k=EYE[g]-1;return(v,name)=>{let{x,y,z}=v;const s=Math.sign(x)||1,a=Math.abs(x);
 if(y>F.n+.02){
  /* bigger eyes: the ball, the lids and everything around them grow together */
  const lash=name==='Brows'&&y-F.y<(a>.05?.0085:.0105),brow=name==='Brows'&&!lash;if(z>.015&&!/^H_(?!beard)/.test(name)){const d=Math.hypot(a-F.x,(y-F.y)*1.05),t=lash?k*.9:(1-st(F.r*1.05,F.r*2.7,d))*k;x=s*(F.x+.0015+(a-F.x)*(1+t));y=F.y+(y-F.y)*(1+t*(name==='Eyes'?1:g==='f'?1.5:1.25));z=F.z+(z-F.z)*(1+t*.86)}
  if(brow){y+=.0022+(g==='f'?.0034*bell(a-.008,.022):0);z+=.0014}if(lash&&g==='m')z-=.03/* the painted lid line is enough on him */
  if(name==='Skin_Head'||name==='H_beard'){
   const f=st(.0,.05,z);
   /* a smaller, softer nose */
   const n=bell(x,.017)*bell(y-(F.m+.026),.02)*f;z-=n*.0075;x*=1-n*.16;y+=n*.002;
   /* round cheeks, a shorter chin and a softer jaw */
   const c=bell(Math.abs(x)-.047,.021)*bell(y-(F.m+.022),.024)*f;x+=s*c*.0045;z+=c*.0055;
   const j=st(F.m+.005,F.m-.05,y)*st(-.05,.03,z);y=mix(y,F.m,j*.17);x*=1-j*(g==='f'?.1:.05);
  }}
 v.x=x;v.y=y;v.z=z}}
function sculpt(scene,g){const w=sculptor(g),v=new T.Vector3(),seen=new Set();scene.traverse(m=>{if(!m.isMesh||!HEADS.test(m.name)||seen.has(m.geometry))return;seen.add(m.geometry);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);w(v,m.name);p.setXYZ(i,v.x,v.y,v.z)}p.needsUpdate=true})}

/* under a high collar the neck and the shoulders are pulled in, so no skin shows through the cloth */
function tuck(geo,g,high){const c=high?'_tk':'_tl';if(geo[c])return geo[c];const F=FACE[g],n=geo.clone(),p=n.attributes.position,A=high?[.075,.02,.16,.4,.03]:[.03,-.03,.13,.3,.02];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=st(F.n+A[0],F.n+A[1],y);if(!t)continue;const w=st(.05,.1,Math.abs(x));p.setXYZ(i,x*(1-t*(A[2]+A[3]*w)),y-t*w*A[4],z+(-.035-z)*t*.18)}return geo[c]=n}

/* ---------- eyes: drawn here, in any color ---------- */
const EC={brown:['#6b3a18','#c98436'],green:['#2f6a3a','#8fd06a'],blue:['#2358a0','#7fd0ff'],grey:['#4a5a6a','#b8ccd8'],violet:['#5a2f9a','#c79bff'],amber:['#8a4a10','#ffc24a'],ice:['#3a8ac0','#d8f6ff']},ETX={};
function eye(c){const [dk,lt]=EC[c]||EC.brown;if(ETX[c])return ETX[c];const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),C=S/2,R=S*.146;x.translate(0,S);x.scale(1,-1);x.fillStyle='#f6f3ee';x.fillRect(0,0,S,S);
 let g=x.createRadialGradient(C,C,R*.9,C,C,R*2.3);g.addColorStop(0,'rgba(250,248,244,0)');g.addColorStop(1,'rgba(206,178,170,.75)');x.fillStyle=g;x.fillRect(0,0,S,S);
 x.save();x.beginPath();x.arc(C,C,R,0,7);x.clip();g=x.createLinearGradient(0,C-R,0,C+R);g.addColorStop(0,dk);g.addColorStop(.45,dk);g.addColorStop(1,lt);x.fillStyle=g;x.fillRect(0,0,S,S);
 x.globalAlpha=.35;x.lineWidth=1.2;for(let i=0;i<46;i++){const a=i/46*6.283;x.strokeStyle=i%3?lt:dk;x.beginPath();x.moveTo(C+Math.cos(a)*R*.42,C+Math.sin(a)*R*.42);x.lineTo(C+Math.cos(a+.05)*R*.88,C+Math.sin(a+.05)*R*.88);x.stroke()}
 x.globalAlpha=1;g=x.createRadialGradient(C,C,R*.72,C,C,R);g.addColorStop(0,'rgba(20,10,8,0)');g.addColorStop(1,'rgba(20,10,8,.9)');x.fillStyle=g;x.fillRect(0,0,S,S);x.restore();
 x.fillStyle='#0d0809';x.beginPath();x.arc(C,C,R*.46,0,7);x.fill();x.fillStyle='#ffffff';x.beginPath();x.arc(C+R*.36,C-R*.4,R*.25,0,7);x.fill();x.globalAlpha=.75;x.beginPath();x.arc(C-R*.4,C+R*.42,R*.12,0,7);x.fill();
 const t=new T.CanvasTexture(cv);t.flipY=false;t.encoding=T.sRGBEncoding;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return ETX[c]=t}

/* ---------- cloth in any color: the borders between cloth, trim and leather are clean ---------- */
function soften(w,S,r){const n=S*S,t=new Float32Array(n);for(const [A,B,dx,dy] of[[w,t,1,S],[t,w,S,1]])for(let l=0;l<S;l++){let s=0;const o=l*dy;for(let i=-r;i<=r;i++)s+=A[o+clamp(i,0,S-1)*dx];for(let i=0;i<S;i++){B[o+i*dx]=s/(2*r+1);s+=A[o+Math.min(S-1,i+r+1)*dx]-A[o+Math.max(0,i-r)*dx]}}return w}

/* ---------- the forge: curved plates with real edges ---------- */
/* a sheet from a formula: f(u,v) gives a point, u runs around and v runs along */
function sheet(f,nu,nv,closed){const P=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(...f(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();if(closed){const n=g.attributes.normal,v=new T.Vector3(),w=new T.Vector3();for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;v.fromBufferAttribute(n,a).add(w.fromBufferAttribute(n,b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}return g}
const join=L=>{const P=[],N=[],I=[];let o=0;for(const g of L){for(const v of g.attributes.position.array)P.push(v);for(const v of g.attributes.normal.array)N.push(v);for(const k of g.index.array)I.push(k+o);o+=g.attributes.position.count;g.dispose()}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g};
/* a round border along an edge */
const rim=(f,n,r,closed,sides=5)=>{const p=[];for(let i=0;i<(closed?n:n+1);i++)p.push(new T.Vector3(...f(i/n)));return new T.TubeGeometry(new T.CatmullRomCurve3(p,!!closed),Math.round(n*1.3),r,sides,!!closed)};
const row=(R,y)=>{let i=0;while(i<R.length-2&&y>R[i+1][0])i++;const a=R[i],b=R[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),e=t*t*(3-2*t);return a.map((v,k)=>k?mix(v,b[k],e):y)};
const TAU=Math.PI*2;
const gold=S=>S.M('#d8a83e',.32,.72);
function helm(S,c,plume,gem='#e04a3a'){const m=S.M(c,.32,.6),go=gold(S);
 const E=a=>{a=Math.abs(a);return mix(mix(.043+.012*Math.cos(a*4.2),-.082,st(.8,.98,a)),mix(-.05,-.092,st(1.7,2.4,a)),st(1.25,1.6,a))};
 const f=(a,t)=>{const top=.129,e=E(a),y=top-(top-e)*(t<.001?0:Math.pow(t,1.7)),b=st(1.5,2.5,Math.abs(a)),d=clamp(-y/.09,0,1);let R=y>0?Math.sqrt(Math.max(0,1-(y/.1291)*(y/.1291))):1+b*.2*d*d-(1-b)*.05*d;R+=(bell(a,.1)+bell(Math.abs(a)-Math.PI,.12))*.045*st(0,.3,t);return[Math.sin(a)*.106*R,y,Math.cos(a)*.128*R-.004]};
 const A=u=>-Math.PI+u*TAU,g=[S.me(sheet((u,v)=>f(A(u),v),110,16,1),m),S.me(rim(u=>f(A(u),1),110,.0052,1),go)];
 /* a band above the forehead with a stone, and round bosses at the temples */
 g.push(S.me(rim(u=>{const a=(u-.5)*2.5,p=f(a,.80);return[p[0]*1.012,p[1],p[2]*1.012]},24,.0042),go),S.me(new T.OctahedronGeometry(.017,1),S.M(gem,.18,.1,{emissive:gem,emissiveIntensity:.4}),0,.066,.121,0,0,0,.8,1.15,.5),S.me(new T.TorusGeometry(.0165,.0042,6,18),go,0,.066,.121,-.2,0,0,.85,1.2,1));
 for(const s of[-1,1])g.push(S.me(new T.CylinderGeometry(.02,.024,.011,16),go,s*.108,.012,.004,0,0,Math.PI/2),S.me(new T.SphereGeometry(.011,10,8),m,s*.114,.012,.004));
 if(plume){const p1=S.M(plume,.92),p2=S.M('#'+new T.Color(plume).multiplyScalar(.72).getHexString(),.95),N=19;g.push(S.me(rim(u=>{const a=-.62+u*2.5;return[0,.139*Math.cos(a)-.002,-.143*Math.sin(a)-.004]},16,.008),go));
  const fe=new T.SphereGeometry(1,8,7),q=fe.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i),t=(y+1)/2;q.setZ(i,q.getZ(i)*(.55+.6*t)-t*t*.9);q.setX(i,q.getX(i)*(1-.25*t))}fe.computeVertexNormals();
  for(let i=0;i<N;i++){const t=i/(N-1),a=-.55+t*2.55,L=.034+.03*Math.sin(Math.min(1,t*1.25)*Math.PI*.55),h=.139+L*.8;g.push(S.me(fe.clone(),i%2?p1:p2,Math.sin(i*2.4)*.004,h*Math.cos(a),-h*1.03*Math.sin(a)-.004,-a,0,Math.sin(i*1.7)*.12,.0135,L,.02+.006*t))}}
 S.put('Head',0,S.HY+.02,0,...g)}
const TOR={m:[[1.03,.176,.146,.15],[1.13,.168,.15,.142],[1.27,.182,.166,.146],[1.38,.2,.158,.162],[1.46,.196,.128,.165],[1.53,.165,.09,.15]],f:[[1.03,.146,.128,.13],[1.12,.131,.13,.108],[1.24,.147,.156,.128],[1.31,.165,.176,.142],[1.41,.183,.135,.155],[1.48,.165,.085,.14]]};
function plate(S,c,em){S.plated=1;const m=S.M(c,.34,.6),go=gold(S),R=TOR[S.g],k=S.k,y0=1.075*k,G=em||'#e04a3a';
 const top=a=>{a=Math.abs(a);return(mix(mix(1.44,1.5,st(.35,.85,a)),mix(1.365,1.5,st(1.75,2.5,a)),st(1.05,1.4,a)))*k};
 const f=(a,y,o=0)=>{const q=row(R,y/k),sn=Math.sin(a),cs=Math.cos(a),e=S.g==='m'?.86:.95,X=Math.sign(sn)*Math.pow(Math.abs(sn),e)*(q[1]+o),z=cs>0?Math.pow(cs,.92)*(q[2]+o+.014*bell(a,.16)*st(1.44,1.3,y)):-Math.pow(-cs,.92)*(q[3]+o);return[X,y,z-.002]};
 const A=u=>-Math.PI+u*TAU,oy=1.3*k,L=(p)=>[p[0],p[1]-oy,p[2]];
 const g=[S.me(sheet((u,v)=>{const a=A(u);return L(f(a,mix(top(a),y0,v)))},72,16,1),m),S.me(rim(u=>L(f(A(u),top(A(u)),.003)),72,.0068,1),go)];
 for(const [h,w] of[[.0,1],[.045,.8]])g.push(S.me(rim(u=>{const a=(u-.5)*2.1*w;return L(f(a,(1.235-h+Math.abs(a)*.115)*k,.003))},22,.0036),go));
 {const p=L(f(0,1.32*k,.006)),z=p[2]+.004;g.push(S.me(new T.CylinderGeometry(.034,.038,.01,20),go,0,p[1],z-.002,Math.PI/2),S.me(new T.OctahedronGeometry(.022,1),S.M(G,.18,.1,{emissive:G,emissiveIntensity:.45}),0,p[1],z+.005,0,0,0,1,1.2,.6));for(let i=0;i<8;i++){const a=i/8*TAU;g.push(S.me(new T.ConeGeometry(.0085,i%2?.03:.045,4),go,Math.sin(a)*.045,p[1]+Math.cos(a)*.045,z-.004,0,0,-a,1,1,.6))}}
 S.put('spine_03',0,oy,0,...g);
 /* the belt and three plates over the hips */
 const h=[];for(let i=0;i<3;i++){const a0=(1.085-i*.05)*k,a1=a0-.072,q0=row(R,1.06),w=o=>[q0[1]+o,q0[2]+o,q0[3]+o],P=(u,y,o)=>{const a=A(u),[X,D,B]=w(o),c=Math.cos(a);return[Math.sin(a)*X,y-1.05*k-.02*bell(a,.5)*clamp((a0-y)/.072,0,1),c*(c>0?D:B)]};h.push(S.me(sheet((u,v)=>P(u,mix(a0,a1,v),.03-i*.009+v*.013),44,3,1),m),S.me(rim(u=>P(u,a1,.044-i*.009),44,.004,1),i===2?go:m))}
 h.push(S.me(sheet((u,v)=>{const a=A(u),q=row(R,1.09),c=Math.cos(a);return[Math.sin(a)*(q[1]+.026),(1.108-v*.04-1.05)*k,c*(c>0?q[2]+.026:q[3]+.026)]},40,1,1),S.M('#4a2d1a',.8)),S.me(new T.BoxGeometry(.055,.05,.014),go,0,.04,row(R,1.09)[2]+.03));
 S.put('pelvis',0,1.05*k,0,...h);
 for(const s of[1,-1]){const l=s>0?'l':'r',g=[];
  for(let i=2;i>=0;i--){const x0=i?.02+i*.036:-.06,x1=.034+i*.04,r0=.116-i*.012,f=(u,v)=>{const a=(u-.5)*4.1,x=mix(x0,x1,v),r=(i?r0+v*.008:r0*Math.sqrt(clamp(1-Math.pow(1-v,2.3)*.992,0,1))+v*.006)*(1+.05*bell(a,.25));return[s*x,Math.cos(a)*r*.93-.012,Math.sin(a)*r*1.06]};g.push(S.me(sheet(f,30,i?4:9),m),S.me(rim(u=>f(u,1),30,i===0?.0062:.0042),i===1?m:go))}
  S.put('upperarm_'+l,s*.205*k,1.487*k,-.024,...g).rotateZ(-s*.24);vambrace(S,m,go,s,l)}}
function vambrace(S,m,go,s,l){const p=S.wp('lowerarm_'+l),q=S.wp('hand_'+l),d=q.x-p.x,f=(u,v)=>{const a=u*TAU,r=mix(.057,.041,v)+.012*Math.pow(1-v,6)+.008*Math.pow(v,8);return[d*(.2+v*.68),Math.cos(a)*r*(1+.07*bell(a>Math.PI?a-TAU:a,.3)),Math.sin(a)*r]};
 S.put('lowerarm_'+l,p.x,(p.y+q.y)/2,(p.z+q.z)/2,S.me(sheet(f,24,9,1),m),S.me(rim(u=>f(u,0),20,.0045,1),go),S.me(rim(u=>f(u,1),20,.0038,1),go),S.me(new T.SphereGeometry(.056,14,10),m,d*.02,.0,-.018,0,0,0,1.05,.95,.9),S.me(new T.ConeGeometry(.018,.03,8),go,d*.02,0,-.075,-Math.PI/2))}
function greaves(S,c){const m=S.M(c,.34,.6),go=gold(S);for(const s of[1,-1]){const l=s>0?'l':'r',kn=S.wp('calf_'+l),an=S.wp('foot_'+l),th=S.wp('thigh_'+l),H=kn.y-an.y;
  const f=(u,v)=>{const a=(u-.5)*5.2,y=-H*(.05+v*.83),cx=(an.x-kn.x)*(-y/H),cz=(an.z-kn.z)*(-y/H),b=1+.08*Math.sin(clamp(v*1.5,0,1)*Math.PI)+.2*Math.pow(1-v,4)+.14*Math.pow(v,6);return[cx+Math.sin(a)*(.092-.014*v)*b,y,cz+Math.cos(a)*(.11-.014*v)*b*(1+.07*bell(a,.2))]};
  const kc=(u,v)=>{const a=(u-.5)*3.5,t=v*2-1,r=Math.sqrt(1-t*t*.72);return[Math.sin(a)*.094*r*(1+.16*st(.9,1.7,Math.abs(a))),-t*.088-.004,Math.cos(a)*.112*r*(1+.06*bell(a,.2))+.004]};
  S.put('calf_'+l,kn.x,kn.y,kn.z,S.me(sheet(f,30,9),m),S.me(rim(u=>f(u,0),26,.0048),go),S.me(rim(u=>f(u,1),26,.0048),go),S.me(sheet(kc,24,10),m),S.me(rim(u=>kc(u,0),20,.0045),go),S.me(rim(u=>kc(u,1),20,.0045),go),S.me(new T.OctahedronGeometry(.014,1),go,0,-.004,.122,0,0,0,1,1.3,.6));
  const D=th.y-kn.y,q=(u,v)=>{const a=(u-.5)*3.9,y=D*(.62-v*.42);return[(th.x-kn.x)*(y/D)+Math.sin(a+s*.25)*(.112-.012*v),y,(th.z-kn.z)*(y/D)+.004+Math.cos(a+s*.25)*(.122-.012*v)*(1+.05*bell(a,.2))]};
  S.put('thigh_'+l,kn.x,kn.y,kn.z,S.me(sheet(q,28,6),m),S.me(rim(u=>q(u,0),24,.0048),go),S.me(rim(u=>q(u,1),24,.004),go))}}
/* a tall shield with a star; the point hangs toward the hand */
function shield(S,c,c2){const p=S.wp('lowerarm_l'),q=S.wp('hand_l'),m=S.M(c,.55,.1),dk=S.M('#'+new T.Color(c).multiplyScalar(.62).getHexString(),.55,.1),m2=S.M(c2,.35,.65),go=gold(S),wd=S.M('#6a4526',.9);
 const hw=u=>u<.36?.2+.012*Math.sin(u*8):.206*Math.pow(Math.max(0,1-Math.pow((u-.36)/.64,1.9)),.62),f=(w,u,o=0)=>[-.27+u*.6,.05*(1-w*w)-.03*(u-.3)*(u-.3)*4*.5+o-.02,w*hw(u)],half=(a,b)=>sheet((x,u)=>f(mix(a,b,x),Math.min(.9995,u)),10,26);
 const ed=u=>u<.44?f(-1,1-u/.44):u<.56?f(-1+(u-.44)/.06,0):f(1,(u-.56)/.44),g=[S.me(half(-1,0),m),S.me(half(0,1),dk),S.me(sheet((x,u)=>f(x*2-1,Math.min(.9995,u),-.012),12,18),wd),S.me(rim(ed,84,.0105,1,6),m2),S.me(rim(u=>f(0,.02+u*.95,.003),16,.005),go)];
 const sh=new T.Shape();for(let i=0;i<=16;i++){const a=i/16*TAU,r=i%2?.034:i%4?.07:.1;sh[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
 g.push(S.me(new T.ExtrudeGeometry(sh,{depth:.008,bevelEnabled:true,bevelSize:.004,bevelThickness:.006,bevelSegments:2}),go,-.06,.026,0,-Math.PI/2,0,Math.PI/2),S.me(new T.SphereGeometry(.026,14,10),m2,-.06,.036,0,0,0,0,1,.7,1));
 for(const [u,w] of[[.05,.82],[.05,-.82],[.36,.9],[.36,-.9],[.68,.86],[.68,-.86]]){const a=f(w,u,.004);g.push(S.me(new T.SphereGeometry(.0085,8,6),go,...a))}
 S.put('lowerarm_l',p.x*.3+q.x*.7,p.y+.075,p.z,...g)}
function sword(S,h,blade,m,gem){const go=gold(S),L=.8;h(S.me(blade(.041,L),m,0,.115,0),S.me(new T.BoxGeometry(.012,L*.62,.0225),go,0,.115+L*.33,0),
 ...[-1,1].flatMap(s=>[S.me(rim(u=>[s*u*.105,.1+u*u*.032,0],8,.0115,0,8),go),S.me(new T.SphereGeometry(.0175,10,8),go,s*.107,.134,0)]),S.me(new T.OctahedronGeometry(.02,1),S.M(gem,.2,.1,{emissive:gem,emissiveIntensity:.35}),0,.103,.012,0,0,0,1,1.2,.8),
 S.me(new T.CylinderGeometry(.0125,.0145,.15,10),S.M('#5a2a1c',.85),0,.015,0),...[0,1,2,3].map(i=>S.me(new T.TorusGeometry(.0145,.0028,5,12),go,0,-.04+i*.036,0,Math.PI/2+.25)),S.me(new T.CylinderGeometry(.024,.024,.018,14),go,0,-.078,0,Math.PI/2),S.me(new T.SphereGeometry(.014,10,8),S.M(gem,.2,.1),0,-.078,.008))}

/* ---------- hair ---------- */
const HMT={};
const hairM=c=>HMT[c]||(HMT[c]=window.nkAlive.surf(new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear().multiplyScalar(.66),roughness:.52,side:T.DoubleSide}),'hair'));
/* one lock: a flat, pointed strand along a curve */
function lock(P,r,flat=.5,n=16){const cv=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),q=new T.TubeGeometry(cv,n,1,8),p=q.attributes.position,o=new T.Vector3(),c=new T.Vector3(),out=new T.Vector3();for(let i=0;i<=n;i++){const t=i/n,w=r*(.55+.6*Math.sin(Math.min(1,t*1.5)*Math.PI*.5))*Math.pow(1-t*t*t,.75)+.0006;cv.getPointAt(t,c);out.set(c.x,0,c.z+.03).normalize();for(let k=0;k<=8;k++){const j=i*9+k;o.fromBufferAttribute(p,j).sub(c);const d=o.dot(out);o.addScaledVector(out,-d*(1-flat)).multiplyScalar(w);p.setXYZ(j,c.x+o.x,c.y+o.y,c.z+o.z)}}q.computeVertexNormals();return q}
/* long hair that falls over the back and the shoulders and moves with both */
function tresses(S,c,len=.46){const Y=S.HY,L=[],b=S.g==='f'?-.125:-.14;
 for(let i=0;i<13;i++){const t=i/12*2-1,a=Math.PI+t*1.75,sx=Math.sin(a),cz=Math.cos(a),e=1-Math.abs(t)*.22,w=Math.sin(i*2.1)*.014;L.push(lock([[sx*.08,Y+.03,cz*.088-.01],[sx*.108,Y-.05,cz*.108-.014],[sx*.118+w,Y-.05-len*.33*e,Math.min(b,cz*.1)-.022-(i%2)*.008],[sx*.125-w,Y-.05-len*.68*e,b-.045],[sx*.1+w*1.6,Y-.05-len*e,b-.03-(i%3)*.012]],.03+.006*Math.sin(i*1.7),.5))}
 for(const s of[-1,1])L.push(lock([[s*.07,Y+.01,-.01],[s*.09,Y-.07,-.005],[s*.118,Y-.16,.02],[s*.1,Y-.26,.112],[s*.125,Y-.36,.128]],.027,.65));
 const g=join(L);
 const m=S.cloth(g,hairM(c),(x,y)=>{const t=st(Y-.04,Y-.24,y);return[['Head',1-t],['spine_03',t]]});window.nkAlive.wave(S,m,'hair',Y-.05,.5);return m}

/* ---------- soft hats: one smooth shape from the edge to the top ---------- */
/* R: [radius, height] from the edge to the top; o.b(a,v) bends it */
function hat(S,R,m,o={}){const cv=new T.CatmullRomCurve3(R.map(p=>new T.Vector3(p[0],p[1],0)),false,'catmullrom',.35),v3=new T.Vector3(),f=(u,v)=>{const a=-Math.PI+u*TAU;cv.getPoint(v,v3);const e=o.b?o.b(a,v):[0,0,0];return[Math.sin(a)*Math.max(0,v3.x)+e[0],v3.y+e[1],Math.cos(a)*Math.max(0,v3.x)*(o.z||1.12)+e[2]]};return[S.me(sheet(f,40,o.n||16,1),m),S.me(rim(u=>f(u,0),40,o.r||.005,1),o.e||m)]}
const HATS={
 straw(S,c,b){const m=S.M(c,.95),b2=(a,v)=>[0,(1-Math.min(1,v*2.4))*(.03*Math.cos(a*2)-.012+.006*Math.sin(a*5)),0];S.put('Head',0,S.HY+.07,-.012,...hat(S,[[.27,-.012],[.2,.004],[.128,.008],[.118,.03],[.112,.085],[.09,.122],[.045,.132],[0,.134]],m,{b:b2,r:.006,n:20}),S.me(sheet((u,v)=>{const a=u*TAU,r=.123-.003*v;return[Math.sin(a)*r,.016+v*.034,Math.cos(a)*r*1.12]},36,1,1),S.M(b,.7)),...[-1,1].map(s=>S.me(new T.SphereGeometry(.017,10,8),S.M(b,.7),.118,.03,.03+s*.02,0,0,0,.5,.9,1.2))).rotateX(-.12)},
 bowler(S,c,b){const m=S.M(c,.72);S.put('Head',0,S.HY+.068,-.01,...hat(S,[[.182,.014],[.165,-.004],[.12,.002],[.118,.03],[.12,.07],[.098,.115],[.05,.134],[0,.137]],m,{b:(a,v)=>[0,v<.25?(1-v*4)*.022*Math.cos(a*2)*-1:0,0],r:.0055,n:20}),S.me(sheet((u,v)=>{const a=u*TAU;return[Math.sin(a)*.1225,.008+v*.03,Math.cos(a)*.1225*1.12]},36,1,1),S.M(b,.6))).rotateX(-.06)},
 beret(S,c,f){const m=S.M(c,.95),g=hat(S,[[.106,-.022],[.113,0],[.158,.03],[.15,.062],[.085,.08],[0,.074]],m,{z:1.08,r:.0075,b:(a,v)=>{const t=v*v*(3-2*v);return[.03*t,-.055*t*Math.sin(a)*.6*(v<.98?1:0)+.012*t,-.012*t]}});g.push(S.me(new T.CylinderGeometry(.004,.006,.022,6),m,.032,.095,-.012,0,0,-.2));
  if(f){const w=S.M(f,.8);g.push(S.me(sheet((u,v)=>{const x=(u-.5)*2,W=.024*Math.sin(Math.PI*Math.min(1,v*.93+.07))*(1+.08*Math.sin(v*40));return[-.098-v*.07+x*W*.5,.012+v*.2,-.02-v*v*.12+x*W]},4,16),w))}S.put('Head',0,S.HY+.07,-.01,...g).rotateX(-.1)},
 cap(S,c,c2,o={}){const m=S.M(c,.85),h=(o.h||.8)*1.18,b=S.M(c2,.7),g=[...hat(S,[[.112,-.03],[.115,0],[.121,.03*h],[.108,.068*h],[.065,.096*h],[0,.104*h]],m,{e:b}),S.me(sheet((u,v)=>{const a=u*TAU;return[Math.sin(a)*.1175,-.03+v*.026,Math.cos(a)*.1175*1.12]},36,1,1),b)];
  if(o.peak!==0)g.push(S.me(sheet((u,v)=>{const a=(u-.5)*2.3,r=.112+v*.062*Math.pow(Math.cos((u-.5)*Math.PI),.6);return[Math.sin(a)*r,-.026-v*.004-.014*Math.sin(a)*Math.sin(a),Math.cos(a)*r*1.12]},22,5),S.M(o.pc||c2,.5)));S.put('Head',0,S.HY+.068,-.01,...g).rotateX(-.05)},
 kerchief(S,c){const m=S.M(c,.95),E=a=>mix(.018,-.075,st(.7,2.3,Math.abs(a))),f=(u,v)=>{const a=-Math.PI+u*TAU,e=E(a),t=1-Math.pow(1-v,1.8),y=mix(.112,e,v<1e-4?0:Math.pow(v,1.7)),R=y>0?Math.sqrt(Math.max(0,1-(y/.1121)*(y/.1121))):1-.35*(-y/.09)*(-y/.09);return[Math.sin(a)*.1*R*(1+.035*Math.sin(a*7+v*5)*t*st(.3,1.2,Math.abs(a))),y,Math.cos(a)*.121*R]};
  const tail=(s)=>S.me(lock([[0,-.05,-.118],[s*.03,-.085,-.14],[s*.05,-.15,-.13],[s*.045,-.19,-.145]],.03,.3),m);S.put('Head',0,S.HY+.03,-.008,S.me(sheet(f,48,12,1),m),S.me(rim(u=>f(u,1),48,.0045,1),m),S.me(new T.SphereGeometry(.018,10,8),m,0,-.05,-.12,0,0,0,1.5,1,.9),tail(-1),tail(1))},
 horns(S){const c='#8794a0',br=S.M('#8a6a3a',.4,.6),bone=S.M('#e2d2ad',.55);helm(S,c,null,'#ffb43a');const g=[];for(const s of[1,-1]){const P=[[s*.1,.055,0],[s*.185,.075,.0],[s*.24,.15,.02],[s*.222,.25,.045]],cv=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),ge=new T.TubeGeometry(cv,18,.03,10),p=ge.attributes.position,q=new T.Vector3();for(let i=0;i<p.count;i++){const t=Math.floor(i/11)/18,k=(1-t*.9)*(1+.05*Math.sin(t*60));cv.getPointAt(t,q);p.setXYZ(i,q.x+(p.getX(i)-q.x)*k,q.y+(p.getY(i)-q.y)*k,q.z+(p.getZ(i)-q.z)*k)}ge.computeVertexNormals();g.push(S.me(ge,bone),S.me(new T.TorusGeometry(.033,.008,8,18),br,s*.112,.058,0,0,Math.PI/2,0),S.me(new T.TorusGeometry(.029,.005,8,18),br,s*.135,.063,0,0,Math.PI/2,0))}S.put('Head',0,S.HY+.02,0,...g)},
 fur(S,c='#7a5a34',c2='#a5824f'){const m=[S.M(c,1),S.M(c2,1)],L=[[],[]],W=S.g==='m'?1:.9;for(let j=0;j<4;j++){const N=26+j*3;for(let i=0;i<N;i++){const a=(i+(j%2)*.5)/N*TAU,sn=Math.sin(a),cs=Math.cos(a),r=.09+j*.034,w=Math.sin(i*7.3+j*3.1),x=sn*r*1.3*W,z=cs*r*.92-.02,y=.03-j*.026-Math.abs(sn)*.012*j,l=.088+.022*w;L[(i+j)%2].push(lock([[x,y,z],[x+sn*l*.55,y-.002,z+cs*l*.5],[x+sn*l*.8+w*.006,y-l*.75,z+cs*l*.72]],.0165,.4,5))}}S.put('spine_03',0,1.5*S.k,-.005,S.me(join(L[0]),m[0]),S.me(join(L[1]),m[1]))}
};

/* ---------- jewels and puffed sleeves ---------- */
function crown(S,c,ice){const go=S.M(c,.24,.6,{emissive:ice?'#3a80b0':'#7a5200',emissiveIntensity:.3}),N=9,rx=.092,rz=.104,H=a=>.024+.05*Math.pow(Math.abs(Math.cos(a*N/2)),2.2)*(1+.75*bell(Math.abs(a)>Math.PI?0:a,.4)),f=(a,v,o=0)=>{const h=H(a)*v,k=1+h*1.1+o;return[Math.sin(a)*rx*k,h,Math.cos(a)*rz*k]},A=u=>-Math.PI+u*TAU,g=[S.me(sheet((u,v)=>f(A(u),v),126,4,1),go),S.me(rim(u=>f(A(u),0,.012),40,.0055,1),go),S.me(rim(u=>f(A(u),1),126,.0028,1,4),go)];
 for(let i=0;i<N;i++){const a=i/N*TAU,b=a>Math.PI?a-TAU:a,q=f(b,1),z=f(b,.36,.03),J=ice?'#dff6ff':['#ff4d8f','#6ad8ff','#b98bff'][i%3];g.push(S.me(ice?new T.OctahedronGeometry(.011):new T.SphereGeometry(.0075,10,8),ice?S.M('#e9fbff',.1,.1):S.M('#fffaf0',.2,.1),q[0],q[1]+.006,q[2],0,0,0,1,ice?1.8:1,1),S.me(new T.OctahedronGeometry(i?.0095:.0135,1),S.M(J,.1,.1,{emissive:J,emissiveIntensity:.35}),z[0],z[1],z[2],0,b,0,1,1.3,.6))}
 const G=S.put('Head',0,S.HY+.07,-.012,...g);G.scale.multiplyScalar(.93);G.rotateX(-.2)}
function puffs(S,c){const m=S.M(c,.42,.05);for(const s of[1,-1]){const l=s>0?'l':'r',f=(u,v)=>{const a=u*TAU,r=.052+.036*Math.pow(Math.sin(Math.min(1,v*1.02)*Math.PI),.7)*(1+.09*Math.cos(a*11));return[s*(v*.15-.03),Math.cos(a)*r+.004,Math.sin(a)*r]};S.put('upperarm_'+l,s*.165*S.k,1.455*S.k,-.028,S.me(sheet(f,66,10,1),m),S.me(rim(u=>f(u,1),20,.006,1),S.M('#fff3e0',.5))).rotateZ(-s*.25)}}

window.nkStyle={init(t){T=t;return this},FACE,HEAD,sculpt,tuck,eye,soften,EC,sheet,join,rim,helm,plate,greaves,shield,sword,hairM,tresses,crown,puffs,HATS};
})();
