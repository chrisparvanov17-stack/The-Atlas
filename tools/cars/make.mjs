/* node make.mjs c004,... : reads glb/<m>.glb next to this file and writes assets/cars/<m>.nkc
   first: npm i @gltf-transform/core @gltf-transform/extensions meshoptimizer; the .glb files come from the links in assets/cars/credits.html
   models.json says for each model: L half length, turn, what each material is (kind), and how many triangles to keep
   kinds: p paint, q second paint, g glass, k black trim, u dark gloss, c chrome, m dark metal, i inside, l head lamp, a amber, t tail lamp;
   on wheels: y tyre, r rim, d disc, b caliper (does not turn) */
import * as V from './conv.mjs';import fs from 'fs';
const HERE=new URL('./',import.meta.url).pathname,OUT=HERE+'../../assets/cars/';fs.mkdirSync(OUT,{recursive:true});
const M=JSON.parse(fs.readFileSync(new URL('./models.json',import.meta.url)));
const box=l=>{const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const g of l)for(let i=0;i<g.pos.length;i++){a[i%3]=Math.min(a[i%3],g.pos[i]);b[i%3]=Math.max(b[i%3],g.pos[i])}return[a,b]};
/* a tyre made anew from the size of the one in the model, for models whose tyres are far too heavy */
function tyre(gs){let ri=9,ro=0,x0=9,x1=-9;for(const g of gs)for(let i=0;i<g.pos.length;i+=3){const r=Math.hypot(g.pos[i+1],g.pos[i+2]);ri=Math.min(ri,r);ro=Math.max(ro,r);x0=Math.min(x0,g.pos[i]);x1=Math.max(x1,g.pos[i])}
 const m=(x0+x1)/2,h=(x1-x0)/2,d=ro-ri,pr=[[-.86,ri],[-.97,ri+d*.3],[-1,ri+d*.55],[-.95,ri+d*.84],[-.82,ro-d*.03],[-.36,ro],[-.35,ro-.012],[-.27,ro-.012],[-.26,ro],[.26,ro],[.27,ro-.012],[.35,ro-.012],[.36,ro],[.82,ro-d*.03],[.95,ri+d*.84],[1,ri+d*.55],[.97,ri+d*.3],[.86,ri]].map(p=>[m+p[0]*h,p[1]]);
 const N=48,pos=[],nor=[],ix=[],lt=[],w=pr.length,nn=pr.map((p,i)=>{const a=pr[Math.max(0,i-1)],b=pr[Math.min(w-1,i+1)],x=-(b[1]-a[1]),y=b[0]-a[0],l=Math.hypot(x,y);return[x/l,y/l]});
 for(let j=0;j<=N;j++){const a=j/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);pr.forEach((p,i)=>{pos.push(p[0],p[1]*c,p[1]*s);nor.push(nn[i][0],nn[i][1]*c,nn[i][1]*s)})}
 const q=(o,j,k,a,b)=>{const A=j*w+a,B=j*w+b,C=k*w+a,E=k*w+b;o.push(A,B,C,B,E,C)};for(let j=0;j<N;j++)for(let i=0;i<w-1;i++)q(ix,j,j+1,i,i+1);const li=[0,2,4,13,15,17];for(let j=0;j<N;j+=2)for(let i=0;i<5;i++)q(lt,j,j+2,li[i],li[i+1]);
 /* make sure that the outside is the front */
 const e=k=>[pos[k*3],pos[k*3+1],pos[k*3+2]],t=5*6*9,[A,B,C]=[e(ix[t]),e(ix[t+1]),e(ix[t+2])],u=B.map((v,i)=>v-A[i]),v=C.map((z,i)=>z-A[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(n[0]*nor[ix[t]*3]+n[1]*nor[ix[t]*3+1]+n[2]*nor[ix[t]*3+2]<0)for(const o of[ix,lt])for(let i=0;i<o.length;i+=3){const z=o[i];o[i]=o[i+1];o[i+1]=z}
 return{k:'y',w:1,pos:new Float32Array(pos),nor:new Float32Array(nor),ix:Uint32Array.from(ix),lt:Uint32Array.from(lt)}}
for(const id of process.argv[2].split(',')){const D=M[id];let l=await V.read(HERE+'glb/'+(D.f||id)+'.glb');const drop=D.drop&&new RegExp(D.drop);l=l.filter(g=>!(drop&&(drop.test(g.node)||drop.test(g.mat))));
 const kind=g=>{for(const [re,k] of D.node||[])if(new RegExp(re).test(g.node))return k;for(const [re,k] of D.mat)if(new RegExp(re).test(g.mat))return k;console.log('  ? no kind for',g.node,'|',g.mat);return 'k'};l.forEach(g=>g.k=kind(g));l=l.filter(g=>g.k!=='x');
 /* turn: how far to rotate so that the nose looks along +z */
 const th=(D.turn||0)*Math.PI/180,c=Math.round(Math.cos(th)),s=Math.round(Math.sin(th)),rot=a=>{for(let i=0;i<a.length;i+=3){const x=a[i],z=a[i+2];a[i]=c*x+s*z;a[i+2]=-s*x+c*z}};l.forEach(g=>{rot(g.pos);rot(g.nor)});
 const [a,b]=box(l),sc=D.L*2/(b[2]-a[2]),mv=[-(a[0]+b[0])/2,-a[1],-(a[2]+b[2])/2];l.forEach(g=>{for(let i=0;i<g.pos.length;i++)g.pos[i]=(g.pos[i]+mv[i%3])*sc});
 /* cut: whole loose pieces inside a box go away (raised letters, emblems) */
 for(const [k,bx] of D.cut||[])for(const g of l)if(g.k===k){const m=new Map(),id=[];for(let i=0;i<g.pos.length/3;i++){const q=[0,1,2].map(j=>Math.round(g.pos[i*3+j]*2000)).join();if(!m.has(q))m.set(q,i);id[i]=m.get(q)}const u=[...id],f=i=>{while(u[i]!==i)i=u[i]=u[u[i]];return i};for(let i=0;i<g.ix.length;i+=3){const a=f(id[g.ix[i]]);for(const q of[1,2])u[f(id[g.ix[i+q]])]=a}
  const bad=new Set(),out=(p,q)=>p<bx[q*2]||p>bx[q*2+1];for(let i=0;i<g.ix.length;i++)for(let q=0;q<3;q++)if(out(g.pos[g.ix[i]*3+q],q)){bad.add(f(id[g.ix[i]]));break}
  const o=[];for(let i=0;i<g.ix.length;i+=3)if(bad.has(f(id[g.ix[i]])))o.push(g.ix[i],g.ix[i+1],g.ix[i+2]);console.log('   cut',k,(g.ix.length-o.length)/3);g.ix=Uint32Array.from(o)}
 /* wheels: the triangles of wheel kinds, by corner */
 const WK='yrdb',wh=l.filter(g=>WK.includes(g.k)),bd=l.filter(g=>!WK.includes(g.k)),cor=(g,sx,sz)=>{const o=[];for(let i=0;i<g.ix.length;i+=3){const q=g.ix[i]*3;if((g.pos[q]>0?1:-1)===sx&&(g.pos[q+2]>0?1:-1)===sz)o.push(g.ix[i],g.ix[i+1],g.ix[i+2])}return V.pack({...g,ix:o})};
 const W=[];for(const sz of[1,-1]){const ty=wh.filter(g=>g.k==='y').map(g=>cor(g,1,sz)),[p,q]=box(ty);W.push({z:(p[2]+q[2])/2,x:(p[0]+q[0])/2,r:(q[1]-p[1])/2,w:q[0]-p[0],y:(p[1]+q[1])/2})}
 /* src 1: the front wheels of the model are steered, so the rear one is copied */
 const sr=D.src||0,S0=W[sr];if(sr)W[0]={...W[0],r:S0.r*(D.fr||1),w:S0.w,y:S0.y};
 const parts=[],bud=D.tris||{},add=(k,gs,w,tr,lt)=>{if(!gs.length)return;let g=V.weld(gs);const t0=g.ix.length/3;g=V.reduce(g,tr,D.err||.004);g.k=k;if(w)g.w=1;g.lt=V.light(g,lt,.03);/* points that only the light list lost stay for the full one */parts.push(g);console.log('  ',k,w?'wheel':'',t0|0,'->',g.ix.length/3|0,g.lt.length/3|0,'pts',g.pos.length/3)};
 const T0={p:14000,q:4500,g:2600,k:4500,u:3500,c:3500,m:2000,i:4500,l:900,a:300,t:900,y:700,r:3600,d:260,b:500};
 for(const k of 'pqgkucmilat')add(k,bd.filter(g=>g.k===k),0,bud[k]||T0[k],(bud[k]||T0[k])*(k==='p'?.36:k==='g'?.35:.22));
 for(const k of WK){const gs=wh.filter(g=>g.k===k).map(g=>cor(g,1,sr?-1:1)).filter(g=>g.ix.length);gs.forEach(g=>{for(let i=0;i<g.pos.length;i+=3){g.pos[i]-=S0.x;g.pos[i+1]-=S0.y;g.pos[i+2]-=S0.z}});if(k==='y'&&D.lathe){const t=tyre(gs);parts.push(t);console.log('   y made',t.ix.length/3,t.lt.length/3);continue}add(k,gs,1,bud[k]||T0[k],(bud[k]||T0[k])*.28)}
 const [a2,b2]=box(bd),f=x=>+x.toFixed(4),head={v:1,L:D.L,W:f(b2[0]),H:f(b2[1]),wh:W.map(w=>({x:f(w.x),y:f(w.y),z:f(w.z),r:f(w.r),w:f(w.w)}))};
 for(const [n,k] of[['tl','t'],['hl','l']]){const gs=bd.filter(g=>g.k===k);let sx=0,sy=0,sz=0,q=0;for(const g of gs)for(let i=0;i<g.pos.length;i+=3)if(g.pos[i]>0){sx+=g.pos[i];sy+=g.pos[i+1];sz+=g.pos[i+2];q++}if(q)head[n]=[f(sx/q),f(sy/q),f(sz/q)]}
 /* where a plate fits: the outermost point of the body at three heights, seen from behind (-1) or in front (1) */
 const hit=(x,y,s)=>{let z=null;for(const g of bd)for(let i=0;i<g.ix.length;i+=3){const p=[0,1,2].map(k=>g.ix[i+k]*3),X=p.map(q=>g.pos[q]),Y=p.map(q=>g.pos[q+1]);if(Math.min(...X)>x||Math.max(...X)<x||Math.min(...Y)>y||Math.max(...Y)<y)continue;const d=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2]);if(Math.abs(d)<1e-12)continue;const a=((Y[1]-Y[2])*(x-X[2])+(X[2]-X[1])*(y-Y[2]))/d,b=((Y[2]-Y[0])*(x-X[2])+(X[0]-X[2])*(y-Y[2]))/d;if(a<0||b<0||a+b>1)continue;const v=a*g.pos[p[0]+2]+b*g.pos[p[1]+2]+(1-a-b)*g.pos[p[2]+2];if(z===null||v*s>z*s)z=v}return z};
 for(const [n,s] of[['pb',-1],['pf',1]])if(D[n]){const y=D[n],r=h=>{const l=[-.2,-.1,.001,.1,.2].map(x=>hit(x,h,s)).filter(v=>v!==null);return l.length?s*Math.max(...l.map(v=>v*s)):null},a=r(y-.048),c=r(y),b=r(y+.048);if(a===null||b===null){console.log('   no place for plate',n);continue}const sl=(b-a)/.096,z=s*Math.max((a+b)/2*s,(c??a)*s)+s*.012;head[n]=[y,f(z),f(s*Math.atan(sl))]}
 const n=V.write(OUT+id+'.nkc',parts,head);console.log(id,(n/1024|0)+' KB','full',parts.reduce((s,p)=>s+p.ix.length/3*(p.w?4:1),0)|0,'light',parts.reduce((s,p)=>s+p.lt.length/3*(p.w?4:1),0)|0,JSON.stringify(head))}
