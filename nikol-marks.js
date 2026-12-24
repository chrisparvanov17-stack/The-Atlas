/* The one far place of each land, in real stone: the broken library, the stepped pyramid under the moon, the temple between the
   stone giants, and the clock tower in the rain. Built from the wall picture of nikol-rock.js; the giants come from
   tools/marks/giant.py. Each faces +z and stands on the ground at 0. window.nkMarks */
(()=>{'use strict';
let T=null,NL=null,V='',P=null;const GI={},PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,rng=s=>()=>(s=s*16807%2147483647)/2147483647,lin=c=>new T.Color(c).convertSRGBToLinear(),C={},once=(k,f)=>C[k]||(C[k]=f());
const load=()=>P||(P=fetch('assets/marks/giant.bin'+V).then(r=>{if(!r.ok)throw new Error('giant '+r.status);return r.arrayBuffer()}).then(b=>{const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));for(const k in h){const [at,v,i,s]=h[k];let o=4+n+at;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,o,v*3),3));o+=v*12;const N=new Int8Array(b,o,v*4),nn=new Float32Array(v*3);for(let j=0;j<v;j++)for(let c=0;c<3;c++)nn[j*3+c]=N[j*4+c]/127;g.setAttribute('normal',new T.BufferAttribute(nn,3));o+=v*4;const U=new Uint16Array(b,o,v*2),uu=new Float32Array(v*2);for(let j=0;j<v*2;j++)uu[j]=U[j]/65535*s;g.setAttribute('uv',new T.BufferAttribute(uu,2));o+=v*4;g.setIndex(new T.BufferAttribute(new Uint16Array(b,o,i),1));g.computeBoundingSphere();GI[k]=g}return true}).catch(e=>{console.warn('nkMarks',e.message);P=null;return false}));
const wall=(c,n=1.5,haze=.8,k)=>window.nkRock.mat(k?{wall:1,c,n,haze,k}:{wall:1,c,n,haze}),flat=(c,r=.9)=>once('f'+c+r,()=>new T.MeshStandardMaterial({color:lin(c),roughness:r,userData:{lin:1}})),lit=(c,k)=>once('l'+c+k,()=>new T.MeshBasicMaterial({color:lin(c).multiplyScalar(k)}));
/* a block whose picture keeps its real size; j lets the corners wander, as in hand-cut stone */
function box(w,h,d,j=0,r=Math.random,S=.25){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]],a=r(),b=r();for(let i=0;i<u.count;i++){const[x,y]=D[i>>2];u.setXY(i,u.getX(i)*x*S+a,u.getY(i)*y*S+b)}if(j){const p=g.attributes.position,m={};for(let i=0;i<p.count;i++){const k=[p.getX(i)>0,p.getY(i)>0,p.getZ(i)>0].join(),q=m[k]||(m[k]=[(r()-.5)*j,(r()-.5)*j*.6,(r()-.5)*j]);p.setXYZ(i,p.getX(i)+q[0],p.getY(i)+q[1],p.getZ(i)+q[2])}g.computeVertexNormals()}return g}
function round(r0,r1,h,n=20,S=.25,open=true){const g=new T.CylinderGeometry(r0,r1,h,n,1,open),u=g.attributes.uv,R=Math.max(1,Math.round((r0+r1)*PI*S));for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*R,u.getY(i)*h*S);return g}
/* fallen stones round a ruin, from the stone kit */
function rubble(G,list){const K=window.nkRock,m=K.mat();for(const [x,z,s,ry,v,y=0] of list){const o=new T.Mesh(K.geo('rock'+v),m);o.position.set(x,y+s*.15,z);o.rotation.set(0,ry,(v-1.5)*.2);o.scale.setScalar(s);o.castShadow=o.receiveShadow=true;G.add(o)}}
const done=(b,G,r,hum)=>{const o=b.done();G.add(o);const h=o.userData.h;G.userData={r,h,hum};return G};

/* ---------- Bulgarian: a library so old that only its great door is left ---------- */
function library(){const G=new T.Group(),b=NL.builder(),r=rng(41),st=wall('#cdbfa6'),dk=wall('#8f8371'),sh=flat('#3c2a1c'),BK=['#6b2b22','#2f3f4e','#4e4a2a','#5a3a22','#74602f','#3b2c33','#8a7a5a'].map(c=>flat(c,.8));
 const books=(x0,x1,y,z,k=1)=>{let x=x0;while(x<x1-.5){if(r()<.12){x+=.5+r()*1.4;continue}const w=.28+r()*.42,h=1.25+r()*.75;b.add(new T.BoxGeometry(w,h,1.1),BK[r()*7|0],x+w/2,y+h/2,z+(r()-.5)*.25,0,0,r()<.12?.18:0);x+=w+.03}};
 /* two piers, each a tall bookcase of stone; the right one lost its top */
 for(const k of[-1,1]){const x=k*14.5,H=k<0?47:38;for(let y=0,i=0;y<H;i++){const h=2.6+r()*1.2,w=9.6-y*.045,top=H-y<5;b.add(box(w-(top?r()*3:0),Math.min(h,H-y)+.04,7.4-y*.03-(top?r()*2:0),.16,r),i%4===3?dk:st,x+(top?k*r():0),y+Math.min(h,H-y)/2,0);y+=h}
  b.add(box(11.4,2.2,9.4,.2,r),dk,x,1,0);for(const q of[-1,1])b.add(box(1.7,30-r()*3,2,.12,r),dk,x+q*4.9,15,3.4);
  for(let s=0;s<9;s++){const y=3.2+s*2.75;b.add(new T.BoxGeometry(8,.28,1.5),sh,x,y-.14,4);books(x-3.9,x+3.9,y,4.05)}
  b.add(box(9.2,1.1,2.4,.1,r),dk,x,29,3.9)}
 /* the pointed arch: stones on two circles that meet above; some have fallen on the right */
 const R=22,cx=11.5,y0=28;for(const k of[-1,1])for(let i=0;i<12;i++){if(k>0&&i>7)continue;const a=i/11.4*1.02,x=k*(R*Math.cos(a)-cx+.4),y=y0+R*Math.sin(a);for(const [z,d,e] of[[0,5.6,0],[2.9,1,1.1]])b.add(box(3.1,2.15,d,.14,r),i%3===1?dk:st,x+k*e*.4,y,z,0,0,k*a)}
 b.add(box(3.4,3.2,6.2,.2,r),dk,-.6,46.6,0,0,0,.1);
 /* the walls that ran away from it are broken into steps */
 for(const k of[-1,1])for(let i=0;i<9;i++){const h=(k<0?30:21)*Math.pow(1-i/9.6,1.25)+r()*3.4,x=k*(20.8+i*3.1),z=-1-i*i*.10;for(let y=0;y<h;){const q=2.4+r()*1.4,l=Math.min(q,h-y);b.add(box(3.3,l+.04,3.4,.2,r),r()<.25?dk:st,x,y+l/2,z,0,k*i*.05,0);y+=q}if(i<5&&i%2===0){for(let s=0;s<Math.floor(h/2.9)-1;s++){b.add(new T.BoxGeometry(2.8,.22,1.1),sh,x,2.6+s*2.75,z+1.9);books(x-1.35,x+1.35,2.7+s*2.75,z+1.95)}}}
 /* a second, smaller door behind it, so the ruin has a depth */
 for(const k of[-1,1]){for(let y=0;y<24;){const q=2.6+r();b.add(box(4,q+.04,4,.18,r),dk,k*8.4,y+q/2,-19);y+=q}for(let i=0;i<8;i++){const a=i/7.4*1.05;b.add(box(2.3,1.9,3.2,.14,r),dk,k*(13.4*Math.cos(a)-6.7),23.4+13.4*Math.sin(a),-19,0,0,k*a)}}
 /* worn steps up to the door */for(let i=0;i<5;i++)b.add(box(17-i*.8,.5,3.6,.2,r),st,(r()-.5)*.4,.1+i*.34,9.6-i*2.1);
 rubble(G,[[8,12,2.3,.4,0],[12.5,9.4,1.6,2,1],[21,8,2.6,3,3],[-10,10,1.4,4,1],[-22,7,2,2,0],[27,5,1.8,5,2],[-29,4,2.4,1,3]]);return done(b,G,20)}

/* ---------- maths: a stepped pyramid of bare stone with one warm door at the top ---------- */
function pyramid(){const G=new T.Group(),b=NL.builder(),r=rng(53),A=['#aeb6c2','#98a1ae','#bcc3cc'].map(c=>wall(c,1.7,.85));let y=-1.4;const W0=66,N=8,h=4.6;
 for(let t=0;t<N;t++){const w=W0-t*6.9;b.add(box(w-2,h,w-2),A[1],0,y+h/2,0);for(let s=0;s<4;s++)for(let row=0;row<2;row++){let x=-w/2;while(x<w/2-.2){const l=Math.min(w/2-x,2.6+r()*2.4),lost=row&&r()<.035;if(!lost){const g=box(l-.05,h/2+.03,2.3+r()*.25,.13,r),c=x+l/2,o=w/2-1.1,a=s*PI/2;b.add(g,A[r()*3|0],c*Math.cos(a)+o*Math.sin(a),y+h/4+row*h/2,-c*Math.sin(a)+o*Math.cos(a),0,a,0)}x+=l}}y+=h}
 /* the long stairs, with low walls beside them */const top=y,run=W0/2+1.5,n=74;for(let i=0;i<n;i++){const f=i/n,sy=mix(-1.2,top,f);b.add(box(9.4,(top+1.4)/n+.4,1.4,.04,r),A[i%3],0,sy,mix(run+9,(W0-N*6.9)/2+4.4,f))}
 {const z0=run+9,z1=(W0-N*6.9)/2+4.4,L=Math.hypot(z0-z1,top+1.2),a=Math.atan2(top+1.2,z0-z1);b.add(box(9.4,1,L),A[1],0,(top-1.2)/2-.9,(z0+z1)/2,a,0,0);for(const k of[-1,1])b.add(box(1.7,2.2,L,.05,r),A[2],k*5.5,(top-1.2)/2+.2,(z0+z1)/2,a,0,0)}
 /* the house on the top: one door, and a light in it that somebody keeps */
 const w=12.4;for(const k of[-1,1])b.add(box(4.3,8,9.6,.15,r),A[0],k*4.1,top+4,-.6);b.add(box(w,8,1.4,.1,r),A[1],0,top+4,-4.8);b.add(box(w+1.6,1.7,11.4,.2,r),A[2],0,top+8.8,-.6);b.add(box(w-1.5,2.2,8.6,.2,r),A[0],0,top+10.6,-.6);b.add(new T.BoxGeometry(3.7,7.2,.2),lit('#ffb35c',2.6),0,top+3.8,-3.9);
 rubble(G,[[-24,40,1.9,1,0],[21,42,2.3,3,1],[31,37,1.3,2,2],[-34,35,2.7,5,3],[13,50,1.1,1,1],[-12,48,1,4,2]]);
 const gl=new T.PointLight('#ffb35c',2.2,46,1.6);gl.position.set(0,top+4,4);G.add(gl);const o=done(b,G,34);o.userData.door=[0,top+4,3];return o}

/* ---------- history: a temple between two hooded giants ---------- */
function temple(){const G=new T.Group(),b=NL.builder(),r=rng(67),st=wall('#d9c7a2',1.4),dk=wall('#a8946f',1.6),lt=wall('#e6d9bd',1);
 for(let i=0;i<7;i++)b.add(box(46-i*1.7,.8,33-i*1.7,.1,r),i%2?st:dk,0,.1+i*.7,0);const y=4.7,H=16.5;
 const col=(x,z,h)=>{const n=Math.max(1,Math.round(h/2.75));for(let i=0;i<n;i++){const t=i/n*h/H,a=1.45-.32*t,g=round(a-.05,a,h/n-.03,22,.25,false);b.add(g,i%4===2?dk:lt,x+(r()-.5)*.10,y+.7+(i+.5)*h/n,z+(r()-.5)*.10,0,r()*6,0)}b.add(box(3.7,.8,3.7,.08,r),dk,x,y+.3,z);if(h>=H){b.add(round(2.15,1.2,1.1,22,.25,false),lt,x,y+H+1.1,z);b.add(box(4.2,.8,4.2,.06,r),st,x,y+H+2,z)}};
 const X=[-15.5,-9.3,-3.6,3.6,9.3,15.5];X.forEach((x,i)=>{col(x,10.5,i===5?7.5:H);col(x,-10.5,i===0?10:H)});for(const z of[-5.2,0,5.2])for(const k of[-1,1])col(k*15.5,z,k>0&&z>4?4:H);
 const T0=y+H+2.4;/* beams; the right corner is gone */let x=-18;while(x<11.6){const l=3.6+r()*2;b.add(box(l-.05,2.5,4,.1,r),r()<.3?dk:st,x+l/2,T0+1.2,10.5);x+=l}for(const [xx,z,w,d] of[[-15.5,0,4,21],[15.5,-4.5,4,13],[0,-10.5,34,4]])b.add(box(w,2.5,d,.1,r),st,xx,T0+1.2,z);
 {let q=0;for(let row=0;row<5;row++){const w=31-row*6.4;let u=-w/2-2;while(u<w/2-2){const l=2.8+r()*1.8;if(u+l<9-row*1.2)b.add(box(l-.05,1.45,2.6,.12,r),q++%4?st:dk,u+l/2,T0+3.2+row*1.42,10.4);u+=l}}}
 b.add(box(20,H+1,13,.1,r),dk,0,y+H/2+.5,-2.5);b.add(new T.BoxGeometry(5.6,11,.3),flat('#050403'),0,y+5.8,4.1);for(const k of[-1,1])b.add(box(1.4,12.4,1.4,.06,r),lt,k*3.5,y+6.2,4.4);b.add(box(8.8,1.6,1.7,.06,r),lt,0,y+13,4.4);
 for(let i=0;i<8;i++)b.add(box(13-i*.2,.66,1.5,.08,r),st,0,.2+i*.6,22-i*.95);
 rubble(G,[[17,17,2,1,0],[22,12,1.4,2,1],[13,20,1.1,4,2],[-24,14,1.5,3,3],[9,25,.8,2,1]]);
 if(GI.giant){const m=wall('#d2bd94',1.2,.85);for(const k of[-1,1]){const o=new T.Mesh(GI.giant,m);o.position.set(k*33,2.4,14);o.rotation.y=-k*.24;o.scale.setScalar(1.25);o.castShadow=o.receiveShadow=true;G.add(o)}}
 return done(b,G,24)}

/* ---------- English: the clock tower in the rain ---------- */
function face(){return once('face',()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),g=x.createRadialGradient(256,256,20,256,256,256);g.addColorStop(0,'#ffe3a6');g.addColorStop(.7,'#f3b65c');g.addColorStop(1,'#8a5220');x.fillStyle=g;x.beginPath();x.arc(256,256,252,0,7);x.fill();x.strokeStyle='#1c130b';x.lineWidth=16;x.beginPath();x.arc(256,256,244,0,7);x.stroke();x.lineWidth=4;for(const r of[206,150]){x.beginPath();x.arc(256,256,r,0,7);x.stroke()}
 for(let i=0;i<60;i++){const a=i/60*PI*2,k=i%5===0;x.lineWidth=k?13:4;x.beginPath();x.moveTo(256+Math.cos(a)*(k?160:212),256+Math.sin(a)*(k?160:212));x.lineTo(256+Math.cos(a)*232,256+Math.sin(a)*232);x.stroke()}/* four minutes to twelve, for ever */x.lineCap='round';for(const [a,l,w] of[[-PI/2-.03,120,20],[-PI/2-.42,196,12]]){x.lineWidth=w;x.beginPath();x.moveTo(256-Math.cos(a)*34,256-Math.sin(a)*34);x.lineTo(256+Math.cos(a)*l,256+Math.sin(a)*l);x.stroke()}const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return new T.MeshBasicMaterial({map:t,color:new T.Color(1.5,1.4,1.25),transparent:true})})}
function clock(){const G=new T.Group(),b=NL.builder(),r=rng(71),st=wall('#8d939c',1.6),dk=wall('#666c76',1.7),sl=flat('#23282f',.55),wm=lit('#ffb257',1.7),W=11;
 for(let y=0,i=0;y<44;i++){const h=2.9;b.add(box(W-(y>30?.6:0),h+.02,W-(y>30?.6:0),.05,r),i%5===4?dk:st,0,y+h/2,0);y+=h}for(const a of[-1,1])for(const c of[-1,1]){b.add(box(2.4,50,2.4,.06,r),dk,a*5.4,25,c*5.4);b.add(box(3.4,9,3.4,.08,r),dk,a*5.6,4,c*5.6);const p=new T.ConeGeometry(1.7,7,4);p.rotateY(PI/4);b.add(p,sl,a*5.4,53.4,c*5.4)}
 for(const [y,w] of[[13,.9],[27,.9],[43.6,1.5],[50,1.1]])b.add(box(W+w,.8,W+w,.05,r),dk,0,y,0);
 /* tall narrow windows; a few are lit */for(let s=0;s<4;s++){const a=s*PI/2,q=(g,m,x,y,z,rz=0)=>b.add(g,m,x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a),0,a,rz);for(const y of[17,22])for(const x of[-2,0,2]){q(new T.BoxGeometry(.85,3.4,.24),(s*3+y+x)%4===0||s===0&&x===0?wm:sl,x,y,W/2+.02);q(box(1.25,.35,.5),dk,x,y+1.95,W/2+.05)}
  /* the clock */q(box(9,9,.7,.05,r),dk,0,35,W/2-.05);q(new T.RingGeometry(3.7,4.3,40),sl,0,35,W/2+.36);q(new T.CircleGeometry(3.75,48),face(),0,35,W/2+.34);
  /* the bell room */for(const x of[-2.7,0,2.7]){q(new T.BoxGeometry(1.7,4.6,.3),flat('#07080a'),x,46.8,W/2-.25);for(let j=0;j<5;j++)q(box(1.8,.22,.8),sl,x,45+j*.9,W/2-.1)}}
 {const p=new T.ConeGeometry(8.6,20,4);p.rotateY(PI/4);b.add(p,sl,0,60.2,0);b.add(new T.CylinderGeometry(.09,.16,5,6),sl,0,72,0)}
 /* two long halls with warm windows */for(const k of[-1,1]){b.add(box(19,9.4,10,.05,r),st,k*14.6,4.7,-1);for(const s of[-1,1]){const g=box(20,.5,7.8);b.add(g,sl,k*14.6,12,-1+s*2.75,s*.82,0,0)}b.add(box(.9,6,8,.05,r),dk,k*24,11,-1);for(let i=0;i<5;i++){const x=k*(7.8+i*3.5);b.add(box(.9,8.4,1.2,.05,r),dk,x+k*1.75,4.2,4.4);b.add(new T.BoxGeometry(1.5,4.4,.2),(i+(k>0?1:0))%3===1?sl:wm,x,5,4.05);b.add(new T.BoxGeometry(.12,4.4,.3),sl,x,5,4.08);for(const y of[4,5.6])b.add(new T.BoxGeometry(1.5,.12,.3),sl,x,y,4.08)}for(const x of[10,20])b.add(box(1.4,4.6,1.4,.05,r),dk,k*x,15,-2)}
 /* the door */b.add(box(5,7.4,1.4,.05,r),dk,0,3.6,W/2+.3);b.add(new T.BoxGeometry(2.8,5.2,.2),wm,0,2.7,W/2+1.02);b.add(new T.BoxGeometry(.2,5.2,.3),sl,0,2.7,W/2+1.05);
 const l=new T.PointLight('#ffae5a',2.4,44,1.5);l.position.set(0,6,12);G.add(l);return done(b,G,16,'lamp')}

/* bk: how far behind the boss's place it stands; flat: how much level ground it needs; solid: what you cannot walk through, as [x,z,r] */
const M={bel:{f:library,bk:17,flat:24,solid:[[-14.5,0,5.6],[14.5,0,5.6],[-23,-1,3.6],[23,-1,3.6],[-30,-3,3.6],[30,-3,3.6],[-37,-5,3.4],[37,-5,3.4],[-8.4,-19,3],[8.4,-19,3]],look:[34,-9,1.4,24,-4,2.4,8,34]},
 math:{f:pyramid,bk:50,flat:46,solid:[[0,0,34],[0,36,5.4],[0,41,5]],look:[38,-12,1.5,20,-6,3,9,40]},
 hist:{f:temple,bk:34,flat:46,solid:[[0,0,17],[-14,0,12],[14,0,12],[-33,14,9],[33,14,9]],look:[36,-10,1.4,22,-5,2.6,10,30]},
 eng:{f:clock,bk:22,flat:28,solid:[[0,0,8.4],[-13,-1,7],[13,-1,7],[-20,-1,6],[20,-1,6]],look:[30,-8,1.4,20,-4,2.4,8,38]}};
window.nkMarks={init(t,v,x){T=t;V=v||'';NL=x.NL;return this},giant:()=>GI.giant||null,load:ld=>ld.id==='hist'||ld.id==='d_hist'?load():true,of:ld=>M[ld?.id]||null,make:ld=>once('mk'+ld.id+(GI.giant?1:0),()=>M[ld.id].f()).clone(true)};
})();
