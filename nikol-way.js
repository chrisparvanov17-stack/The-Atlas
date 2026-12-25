/* The way to the one mission: a golden sign on the screen with the steps left, and soft lights on the ground that follow the road.
   The road is found over the land in small squares: roads are cheap, walls, trees and water dear, so the lights go round houses, lakes and hills.
   It only shows the way: what the mission is, is decided in goalCalc in nikol-game.js. window.nkWay */
(()=>{'use strict';
let T,X,B=null,F=null,P=null,el=null,pts=null,wait=0,shown=0;
const CELL=2.5,N=224,HALF=N*CELL/2,LIGHTS=30,GAP=2.6,SIDE=1.35,hyp=Math.hypot;
const wet=(L,h,x,z)=>window.nkWater.wet(L,x,z)||(L.W?.sea?h<L.W.sea.lv+.15:!!L.lake&&h<-1.1&&hyp(x-L.lake.x,z-L.lake.z)<L.lake.r+6);
const cx=i=>(i%N+.5)*CELL-HALF,cz=i=>((i/N|0)+.5)*CELL-HALF,cl=(v,a,b)=>v<a?a:v>b?b:v,at=(x,z)=>cl(Math.floor((z+HALF)/CELL),0,N-1)*N+cl(Math.floor((x+HALF)/CELL),0,N-1);
/* the land as small squares: 1 a road, 1.3 grass, much more for walls, trees, water and the edge of the land. Heights and water are looked up only where the way comes past */
function grid(L){if(B&&B.L===L&&B.k===L.col.length)return B;const c=new Float32Array(N*N).fill(1.3);
 for(const p of L.paths)if(p)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.ceil(hyp(b.x-a.x,b.z-a.z)/1.5)||1;for(let j=0;j<=n;j++)c[at(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n)]=1}
 for(const o of L.col){const r=o.r+1.1,n=Math.ceil(r/CELL);if(o.y1!==undefined){const h=L.H(o.x,o.z);if(h>o.y1||h+1.7<o.y0)continue}const m=at(o.x,o.z);for(let z=-n;z<=n;z++)for(let x=-n;x<=n;x++){const i=m+z*N+x;if(i>=0&&i<N*N&&hyp(cx(i)-o.x,cz(i)-o.z)<r)c[i]=30}}
 return B={L,k:L.col.length,c,h:new Float32Array(N*N).fill(NaN)}}
function look(L,i){const x=cx(i),z=cz(i),h=B.h[i]=L.H(x,z);if(wet(L,h,x,z)||hyp(x,z)>X.lim(L,x,z)-1)B.c[i]=60;return h}
/* the price of a step between two squares; steep ground costs more */
function step(L,i,j,d){const a=Number.isNaN(B.h[i])?look(L,i):B.h[i],b=Number.isNaN(B.h[j])?look(L,j):B.h[j];return d*(B.c[i]+B.c[j])/2+Math.max(0,Math.abs(a-b)-.5*d)*8}
/* from every square: how far to the goal. It spreads out from the goal, a few milliseconds in each picture, so nothing stutters */
function start(L,g){grid(L);F={L,b:B,x:g.x,z:g.z,d:new Float32Array(N*N).fill(1e9),q:[],k:[],done:false};const i=at(g.x,g.z);F.d[i]=0;push(0,i)}
function push(v,i){const q=F.q,k=F.k;let n=q.length;q.push(i);k.push(v);while(n){const p=n-1>>1;if(k[p]<=v)break;q[n]=q[p];k[n]=k[p];n=p}q[n]=i;k[n]=v}
function pop(){const q=F.q,k=F.k,r=q[0],i=q.pop(),v=k.pop(),l=q.length;if(l){let n=0;for(;;){let c=2*n+1;if(c>=l)break;if(c+1<l&&k[c+1]<k[c])c++;if(k[c]>=v)break;q[n]=q[c];k[n]=k[c];n=c}q[n]=i;k[n]=v}return r}
const NB=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z])=>[x,z,hyp(x,z)*CELL]);
function spread(n){const f=F,L=f.L;while(n-->0){if(!f.q.length){f.done=true;return}const v=f.k[0],i=pop();if(v>f.d[i]+1e-3)continue;const x=i%N,z=i/N|0;for(const [a,b,d] of NB){const u=x+a,w=z+b;if(u<0||w<0||u>=N||w>=N)continue;const j=w*N+u,c=v+step(L,i,j,d);if(c<f.d[j]-1e-3){f.d[j]=c;push(c,j)}}}}
/* the price of the straight line between two squares */
function line(L,i,j){const a=cx(i),b=cz(i),x=cx(j),z=cz(j),d=hyp(x-a,z-b),n=Math.ceil(d/1.25)||1;let c=0,o=i;for(let k=1;k<=n;k++){const e=at(a+(x-a)*k/n,b+(z-b)*k/n);c+=step(L,o,e,d/n);o=e}return c}
/* the way: always to the neighbour that is nearest to the goal, then the zigzag is pulled straight where that costs nothing */
function route(L,p,g){const end={x:g.x,z:g.z},r=[{x:p.x,z:p.z}],D=F.d,S=[];let i=at(p.x,p.z);if(hyp(p.x-g.x,p.z-g.z)<6||D[i]>1e8)return [...r,end];
 for(let n=0;n<900;n++){S.push(i);let m=i;const x=i%N,z=i/N|0;for(const [a,b] of NB){const u=x+a,w=z+b;if(u>=0&&w>=0&&u<N&&w<N&&D[w*N+u]<D[m])m=w*N+u}if(m===i)break;i=m}
 for(let a=0;a<S.length-1;){let b=a+1;for(const k of [28,18,12,8,5,3,2]){const e=Math.min(S.length-1,a+k);if(e>a+1&&line(L,S[a],S[e])<=(D[S[a]]-D[S[e]])*1.03+.4){b=e;break}}a=b;r.push({x:cx(S[a]),z:cz(S[a])})}
 r[r.length-1]=end;/* the first bend is not beside or behind the hero */if(r.length>2&&hyp(r[1].x-p.x,r[1].z-p.z)<3)r.splice(1,1);
 /* soft bends */const o=[r[0]];for(let k=1;k<r.length-1;k++){const a=r[k-1],b=r[k],c=r[k+1],s=Math.min(.5,2.2/(hyp(b.x-a.x,b.z-a.z)||1)),t=Math.min(.5,2.2/(hyp(c.x-b.x,c.z-b.z)||1));o.push({x:b.x+(a.x-b.x)*s,z:b.z+(a.z-b.z)*s},{x:b.x+(c.x-b.x)*t,z:b.z+(c.z-b.z)*t})}o.push(end);return o}
const long=r=>{let d=0;for(let i=1;i<r.length;i++)d+=hyp(r[i].x-r[i-1].x,r[i].z-r[i-1].z);return d};
/* the point that is s meters further on the way */
function along(r,s){for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],d=hyp(b.x-a.x,b.z-a.z);if(s<=d)return {x:a.x+(b.x-a.x)*s/(d||1),z:a.z+(b.z-a.z)*s/(d||1)};s-=d}return null}

function lights(){if(pts)return pts;const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);/* a bright heart, gold around it and a thin dark rim, so it reads on snow as well as on sand */[[0,'#fff3c8ff'],[.3,'#ffd46aff'],[.52,'#f08a12e0'],[.66,'#5a2a0899'],[1,'#2a120000']].forEach(q=>g.addColorStop(...q));c.fillStyle=g;c.fillRect(0,0,64,64);
 const G=new T.PlaneGeometry(1,1);G.rotateX(-Math.PI/2);pts=new T.InstancedMesh(G,new T.MeshBasicMaterial({map:Object.assign(new T.CanvasTexture(cv),{encoding:T.sRGBEncoding}),transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}),LIGHTS);
 /* the drawn ground is a little higher than L.H in places: for the depth test the lights stand 2 m nearer */pts.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wyD=projectionMatrix*(mvPosition+vec4(0.,0.,2.,0.));gl_Position.z=wyD.z/wyD.w*gl_Position.w;')};
 pts.instanceColor=new T.InstancedBufferAttribute(new Float32Array(LIGHTS*3),3);pts.frustumCulled=false;pts.raycast=()=>{};pts.renderOrder=3;return pts}
const SIGN='<i><svg viewBox="0 0 48 48" aria-hidden="true"><path class="a" d="M24 1l8 9H16z"/><path d="M24 11 37 24 24 37 11 24z"/><circle cx="24" cy="24" r="4"/></svg></i><b></b>';
const CSS=`#nkG .wySign{position:absolute;left:0;top:0;z-index:2;width:48px;margin:-24px 0 0 -24px;display:grid;justify-items:center;pointer-events:none;will-change:transform}
#nkG .wySign i{width:44px;height:44px;display:block;filter:drop-shadow(0 2px 4px #000b)}#nkG .wySign svg{width:100%;height:100%;overflow:visible}
#nkG .wySign path{fill:#2a1a0ce0;stroke:#ffd98a;stroke-width:2.4;stroke-linejoin:round}#nkG .wySign circle{fill:#ffd98a}#nkG .wySign .a{fill:#ffd98a;stroke:none;opacity:0}#nkG .wySign.out .a{opacity:1}
#nkG .wySign b{margin-top:-3px;font:700 14px/1.2 system-ui,sans-serif;color:#ffe9b8;text-shadow:0 1px 3px #000,0 0 6px #000;white-space:nowrap}
#nkG:is(.inBat,.bsIn,.stIn,.bdOn,.lfHush,.fnFly) .wySign,#nkG:has(.gOv,.gTalk,.mp) .wySign{display:none}`;
function hide(){if(el){el.remove();el=null}if(pts)pts.visible=false;shown=0}
let v3=null;
function sign(G,g){const L=G.L,p=G.me.o.position,left=Math.round(P?P.len:0);if(!el||!el.isConnected){el=document.createElement('div');el.className='wySign';el.setAttribute('aria-hidden','true');el.innerHTML=SIGN;G.root.append(el)}
 const near=hyp(p.x-g.x,p.z-g.z)<6;el.style.opacity=near?0:1;if(near)return;
 v3=v3||new T.Vector3();v3.set(g.x,L.H(g.x,g.z)+4.6,g.z);const cam=G.cam;cam.updateMatrixWorld();const q=v3.clone().applyMatrix4(cam.matrixWorldInverse),back=q.z>-.5;v3.project(cam);
 const W=G.root.clientWidth,H=G.root.clientHeight;let x=(v3.x+1)/2*W,y=(1-v3.y)/2*H;const l=34,r=W-34,small=W<640,t=small?150:96,b=H-(small?250:130),out=back||x<l||x>r||y<t||y>b;
 if(out){/* behind the hero or beside the picture: the sign waits at the edge and its arrow shows the same turn as the lights on the ground */const n0=along(P.r,14)||g;q.set(n0.x,L.H(n0.x,n0.z),n0.z).applyMatrix4(cam.matrixWorldInverse);let dx=q.x,dy=q.z;const n=hyp(dx,dy)||1,mx=W/2,my=(t+b)/2;dx/=n;dy/=n;const k=Math.min(dx?((dx>0?r:l)-mx)/dx:1e9,dy?((dy>0?b:t)-my)/dy:1e9);x=mx+dx*k;y=my+dy*k;el.querySelector('i').style.transform=`rotate(${Math.atan2(dx,-dy)}rad)`}else el.querySelector('i').style.transform='';
 el.classList.toggle('out',out);el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;const s=left+' м';if(el.lastChild.textContent!==s)el.lastChild.textContent=s}
let M4=null,S3=null,V=null,Q0=null,C=null;
function trail(G,dt){const m=lights(),L=G.L,near=P.len<7||!P.ok;if(m.parent!==G.scene)G.scene.add(m);shown+=((near?0:1)-shown)*Math.min(1,dt*3);m.visible=shown>.02;if(!m.visible)return;
 if(!M4){M4=new T.Matrix4();S3=new T.Vector3();V=new T.Vector3();Q0=new T.Quaternion();C=new T.Color()}
 const calm=X.calm(),run=calm?0:(G.t*1.5)%GAP;for(let i=0;i<LIGHTS;i++){const u=i>>1,s=2.4+u*GAP+run,q=s<P.len-2?along(P.r,s):null,f=q?shown*Math.min(1,(s-2.4)/2.5+.05)*Math.max(0,1-Math.pow(s/(2.4+LIGHTS/2*GAP),2)):0;if(q){/* two rows, so the hero walks between them and never hides them */const e=along(P.r,s+.6)||P.g,d=hyp(e.x-q.x,e.z-q.z)||1,w=i%2?SIDE:-SIDE,x=q.x-(e.z-q.z)/d*w,z=q.z+(e.x-q.x)/d*w;V.set(x,L.H(x,z)+.34,z)}const k=q?(.6+.9*f)*(f>.02?1:0)*(calm?1:1+.18*Math.sin(G.t*4-u*.7)):0;S3.set(k,k,k);m.setMatrixAt(i,M4.compose(V,Q0,S3));C.setScalar(1.1+.7*f);m.setColorAt(i,C)}
 m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
function tick(dt){const G=X.view(),g=G?.goalP;if(!G?.L||!g||G.battleCam||G.room||X.away()||/\b(epS|bsIn|stIn|racing|quizzing|inHome|inBook|cnIn)\b/.test(G.root.className)){hide();P=null;return}
 wait-=dt;const p=G.me.o.position,L=G.L;if(!F||F.L!==L||F.b.k!==L.col.length||hyp(F.x-g.x,F.z-g.z)>4)start(L,g);if(!F.done){const t=performance.now(),m=Math.min(25,Math.max(4,(t-F.t)*.15||0));F.t=t;do spread(600);while(!F.done&&performance.now()-t<m)}
 if(!P||P.L!==L||hyp(P.g.x-g.x,P.g.z-g.z)>.5||wait<0){wait=.3;const r=F.done?route(L,p,g):[{x:p.x,z:p.z},{x:g.x,z:g.z}];P={L,g:{x:g.x,z:g.z},r,ok:F.done,len:long(r)}}else{/* between two looks the first point stays with the hero */P.r[0].x=p.x;P.r[0].z=p.z}
 sign(G,g);trail(G,dt)}
window.nkWay={init(t,x){T=t;X=x;if(!document.getElementById('wyCss')){const s=document.createElement('style');s.id='wyCss';s.textContent=CSS;document.head.append(s)}return this},tick,hide,
 /* the way that is shown now, for the map; and a point a little further on it, for the wind */
 path:()=>P&&P.r,ahead:s=>P&&(along(P.r,s)||P.g),left:()=>P?Math.round(P.len):0,_:{long,cost:()=>B,far:()=>F}};
})();
