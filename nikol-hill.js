/* The snowy hill of the sled race: a long run down the mountain, built in code.
   The run is a line over z: C(z) is where its middle is, Y(z) how high it is. A place on the hill is (z, lat), lat = meters to the right of the middle.
   make(questions, quality) returns the scene; H(z, lat) is the height of the snow, so sleds, trees and signs always stand on it. */
(()=>{
let T=null,NL=null;
const lin=c=>new T.Color(c).convertSRGBToLinear(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},s5=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*v*(v*(v*6-15)+10)},rng=s=>()=>(s=s*16807%2147483647)/2147483647;
/* W = half the run, LANE = width of one answer; there is a question gate every GAP meters and the run is straight in front of it */
const W=12,LANE=8,GAP=310,N=6,GATES=Array.from({length:N},(_,i)=>GAP*(i+1)-10),FIN=GATES[N-1]+170,Z0=-70,Z1=FIN+420;
const SIDE=[36,-22,36,-20,-68,-14],COL=['#d8362c','#e39a12','#2468d8'],ABC=['А','Б','В'];
/* jumps and strips of ice lie between the gates */
const JUMPS=[[1,-4.5],[2,4.5],[4,-4],[5,4.5]].map(([i,lat])=>({z:GATES[i]-150,lat,l:12,h:1.7,w:4.2})),ICE=GATES.map((g,i)=>({a:g-225,b:g-110,lat:(i%2?1:-1)*6,w:2.6})).filter((_,i)=>i%2===0);

/* ---------- the hill as numbers, one value for every meter ---------- */
const n0=Z1-Z0+1,A={c:new Float32Array(n0),d:new Float32Array(n0),k:new Float32Array(n0),y:new Float32Array(n0),g:new Float32Array(n0)};
{const c=z=>{let x=0,p=0;GATES.forEach((g,i)=>{x+=(SIDE[i]-p)*s5(g-255,g-70,z);p=SIDE[i]});return x-p*s5(FIN-125,FIN-20,z)};
 const slope=z=>{let s=.12;for(const g of GATES)s+=.1*ss(g-250,g-190,z)*(1-ss(g-120,g-60,z));return z<0?.06:s*ss(-10,40,z)*(1-ss(FIN-20,FIN+110,z))+.015};
 let y=0;for(let i=0;i<n0;i++){const z=Z0+i;A.c[i]=c(z);A.d[i]=(c(z+.5)-c(z-.5));A.k[i]=(Math.atan(c(z+2)-c(z+1))-Math.atan(c(z-1)-c(z-2)))/3;A.g[i]=slope(z);A.y[i]=y;y-=slope(z)}}
const at=(a,z)=>{const q=clamp(z-Z0,0,n0-1.001),i=q|0;return a[i]+(a[i+1]-a[i])*(q-i)};
const wob=(z,s)=>Math.sin(z*.0107+s*2.4)*.6+Math.sin(z*.023+s*5.1)*.4,bmp=(z,l)=>Math.sin(z*.13+Math.sin(l*.09)*2)*Math.cos(l*.17+1.3)*.6+Math.sin(z*.05+l*.07)*.7;
/* the snow: a shallow dish with banks on both sides, then hills; the outside of a bend is higher */
const snow=(z,lat)=>{const a=Math.abs(lat),s=lat<0?-1:1;return at(A.y,z)+.4*Math.min(1,(a/W)**2)+2.3*ss(W-.5,W+5,a)+lat*at(A.k,z)*9*(1-ss(16,60,a))+ss(17,110,a)*(9+22*wob(z,s))+bmp(z,lat)*ss(15,34,a)};
const kick=(z,lat)=>{for(const j of JUMPS){const q=z-j.z;if(q>=0&&q<=j.l&&Math.abs(lat-j.lat)<j.w)return Math.pow(q/j.l,1.35)*j.h}return 0};
const H=(z,lat)=>snow(z,lat)+kick(z,lat),wide=z=>Math.hypot(1,at(A.d,z)),X=(z,lat)=>at(A.c,z)-lat*wide(z),head=z=>Math.atan(at(A.d,z));
const iced=(z,lat)=>ICE.some(i=>z>i.a&&z<i.b&&Math.abs(lat-i.lat)<i.w);

/* ---------- pictures ---------- */
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const grain=()=>{const r=rng(9);return cvs(256,256,(x,w,h)=>{x.fillStyle='#f0f0f0';x.fillRect(0,0,w,h);for(let i=0;i<4200;i++){const v=205+r()*50|0;x.fillStyle=`rgba(${v},${v},${v},.4)`;const s=1+r()*4;x.fillRect(r()*w,r()*h,s,s*(.4+r()))}})};
/* the machine that smooths the run leaves fine lines */
const groom=()=>{const r=rng(4);return cvs(256,256,(x,w,h)=>{x.fillStyle='#f2f5fa';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=8){x.fillStyle='rgba(120,150,195,.3)';x.fillRect(i,0,3,h);x.fillStyle='rgba(255,255,255,.7)';x.fillRect(i+3,0,2,h)}for(let i=0;i<900;i++){x.fillStyle=`rgba(255,255,255,${r()*.5})`;x.fillRect(r()*w,r()*h,2+r()*6,1+r()*3)}})};
function sign(txt,i){return cvs(512,208,(x,w,h)=>{x.fillStyle=COL[i];x.fillRect(0,0,w,h);x.strokeStyle='#ffffffd0';x.lineWidth=10;x.strokeRect(9,9,w-18,h-18);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
 let s=74,L=[];for(;s>26;s-=4){x.font=`800 ${s}px Philosopher,Georgia,serif`;L=[''];for(const q of txt.split(/\s+/)){const t=(L[L.length-1]+' '+q).trim();if(x.measureText(t).width<w-52)L[L.length-1]=t;else L.push(q)}L=L.filter(Boolean);if(L.length<=2&&L.length*s*1.1<h-34&&L.every(l=>x.measureText(l).width<w-40))break}
 L.forEach((l,j)=>x.fillText(l,w/2,h/2+4+(j-(L.length-1)/2)*s*1.08))})}
function merge(list){let n=0;list=list.map(g=>g.index?g.toNonIndexed():g);list.forEach(g=>n+=g.attributes.position.count);const o=new T.BufferGeometry();for(const [k,s] of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*s);let q=0;list.forEach(g=>{a.set(g.attributes[k].array,q);q+=g.attributes[k].array.length});o.setAttribute(k,new T.BufferAttribute(a,s))}return o}
/* a sheet lying on the snow, from za to zb, with points at the given places across */
function sheet(za,zb,st,cols,up,uw,vh){const P=[],Q=[],U=[],I=[],n=cols.length,m=Math.ceil((zb-za)/st),e=.8;for(let i=0;i<=m;i++){const z=Math.min(zb,za+i*st);for(const l of cols){P.push(X(z,l),snow(z,l)+up,z);const gx=-(snow(z,l+e)-snow(z,l-e))/(2*e*wide(z)),gz=(snow(z+e,l)-snow(z-e,l))/(2*e)-gx*at(A.d,z),k=Math.hypot(gx,1,gz);Q.push(-gx/k,1/k,-gz/k);U.push(l/uw,z/vh)}if(i<m)for(let c=0;c<n-1;c++){const a=i*n+c,b=a+1,d=a+n,f=d+1;I.push(a,b,d,b,f,d)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}

/* ---------- a sled: two bent runners, planks and a seat in the player's color ---------- */
function sled(color){const g=new T.Group(),M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.6,userData:{lin:1,nogr:1}},o)),wood=M('#9a5f2e'),steel=M('#c9d2dc',{metalness:.7,roughness:.3}),paint=M(color,{roughness:.45}),add=(ge,m,x=0,y=0,z=0)=>{const q=new T.Mesh(ge,m);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;g.add(q);return q};
 for(const s of[-1,1]){const p=[[-1.25,.1],[-.4,.05],[.7,.05],[1.35,.2],[1.62,.55],[1.42,.8]].map(q=>new T.Vector3(s*.5,q[1],q[0]));add(new T.TubeGeometry(new T.CatmullRomCurve3(p),28,.055,8),steel);for(const z of[-.95,0,.85])add(new T.CylinderGeometry(.045,.045,.42,8),wood,s*.5,.26,z)}
 for(const z of[-.95,0,.85])add(new T.BoxGeometry(1.16,.07,.12),wood,0,.45,z);for(let i=0;i<5;i++)add(new T.BoxGeometry(.2,.06,2.35),i%2?wood:paint,(i-2)*.235,.52,-.08);
 const bar=add(new T.CylinderGeometry(.05,.05,1.1,10),paint,0,.8,1.42);bar.rotation.z=Math.PI/2;add(new T.BoxGeometry(1.1,.42,.08),paint,0,.72,-1.22).rotation.x=-.18;return g}

function make(qs,q=0){const S=new T.Scene(),r=rng(77),tick=[],own=[],tex=t=>(own.push(t),t),std=o=>new T.MeshStandardMaterial(Object.assign({roughness:.95,userData:{lin:1}},o)),put=(g,m,sh=0)=>{const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=!!sh;S.add(o);return o};
 /* ---------- late winter sun ---------- */
 S.fog=new T.Fog(lin('#d9c3cf'),90,620);const sd=new T.Vector3(.62,.36,.5).normalize();
 const sky=new T.Mesh(new T.SphereGeometry(1500,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:lin('#4a78bd')},b:{value:lin('#efb8a6')},c:{value:lin('#ffdcb8')},f:{value:lin('#d9c3cf')},s:{value:sd}},
  vertexShader:'varying vec3 v;void main(){v=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 v;uniform vec3 a,b,c,f,s;
  void main(){vec3 d=normalize(v);float y=max(d.y,0.),g=max(dot(d,s),0.);vec3 k=mix(c,b,smoothstep(0.,.14,y));k=mix(k,a,smoothstep(.08,.55,y));k=mix(f,k,smoothstep(-.03,.08,d.y));k+=vec3(1.,.74,.46)*(pow(g,900.)*8.+pow(g,30.)*.4+pow(g,5.)*.14);gl_FragColor=vec4(k,1.);
  #include <encodings_fragment>
  }`}));sky.frustumCulled=false;sky.renderOrder=-10;S.add(sky);
 S.add(new T.HemisphereLight(lin('#b9cdf5'),lin('#a9a6bd'),.8));const sun=new T.DirectionalLight(lin('#ffdcae'),1.75);sun.castShadow=q<3;const sm=q>=1?1024:2048;sun.shadow.mapSize.set(sm,sm);const sc=sun.shadow.camera;sc.left=sc.bottom=-46;sc.right=sc.top=46;sc.near=10;sc.far=320;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;S.add(sun,sun.target);
 /* ---------- the snow, in pieces so that only the near ones are drawn ---------- */
 const half=[0,6,11,12.5,14,15.5,17,19.5,24,31,42,58,80,112,155],cols=[...half.slice(1).reverse().map(v=>-v),...half];const gm=std({color:lin('#e6edf8'),map:tex(grain())}),rm=std({map:tex(groom()),roughness:.8,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),im=std({color:lin('#9fd4f2'),roughness:.12,metalness:.25,transparent:true,opacity:.75,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 for(let z=Z0;z<Z1;z+=120)put(sheet(z,Math.min(Z1,z+120),3,cols,0,9,9),gm);for(let z=Z0;z<FIN+230;z+=120)put(sheet(z,Math.min(FIN+230,z+120),3,[-W,-8,-4,0,4,8,W],.05,4,4),rm);
 for(const i of ICE)put(sheet(i.a,i.b,3,[i.lat-i.w,i.lat,i.lat+i.w],.09,4,4),im);
 for(const j of JUMPS){const g=new T.BufferGeometry(),P=[],I=[],n=8;for(let i=0;i<=n;i++){const z=j.z+j.l*i/n;for(const l of[-1,1])P.push(X(z,j.lat+l*j.w),H(z,j.lat+l*(j.w-.01))+.06,z);if(i<n){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}const e=j.z+j.l,b=P.length/3;for(const y of[1,0])for(const l of[-1,1])P.push(X(e,j.lat+l*j.w),(y?H(e,j.lat+l*(j.w-.01))+.06:snow(e,j.lat+l*j.w)-.3),e);I.push(b,b+1,b+2,b+1,b+3,b+2);for(const l of[0,1])for(let i=0;i<n;i++){const o=P.length/3;for(const [k,t] of[[i,1],[i+1,1],[i,0],[i+1,0]]){const z=j.z+j.l*k/n,la=j.lat+(l?1:-1)*j.w;P.push(X(z,la),t?H(z,j.lat+(l?1:-1)*(j.w-.01))+.06:snow(z,la)-.3,z)}I.push(o,o+1,o+2,o+1,o+3,o+2)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const f=g.toNonIndexed();f.computeVertexNormals();put(f,std({color:lin('#bcd6f4'),side:T.DoubleSide}),1);const ed=new T.Mesh(new T.BoxGeometry(j.w*2,.14,.3),new T.MeshBasicMaterial({color:lin('#ff7a2a').multiplyScalar(1.3)}));ed.position.set(X(e-.2,j.lat),H(e-.2,j.lat)+.12,e-.2);ed.rotation.y=head(e);S.add(ed)}
 /* ---------- poles with flags along both edges ---------- */
 {const P=[],F=[[],[]];for(let z=10,i=0;z<FIN+60;z+=16,i++)for(const s of[-1,1]){const l=s*(W+.6),y=snow(z,l),g=new T.CylinderGeometry(.05,.06,2,6);g.translate(X(z,l),y+.9,z);P.push(g);const f=new T.PlaneGeometry(.75,.45);f.translate(s*-.4,0,0);f.rotateY(Math.PI);f.translate(X(z,l),y+1.62,z);F[i%2].push(f)}put(merge(P),std({color:lin('#5a4334')}));['#e0392d','#2a6fdc'].forEach((c,i)=>put(merge(F[i]),std({color:lin(c),side:T.DoubleSide,roughness:.7})))}
 /* ---------- start and finish ---------- */
 const arch=(z,t,c)=>{const g=new T.Group(),wd=std({color:lin('#6b4327')});for(const s of[-1,1]){const l=new T.Mesh(new T.CylinderGeometry(.35,.42,8.4,10),wd);l.position.set(s*(W+1),3.6,0);l.castShadow=true;g.add(l)}const m=std({map:tex(cvs(1024,120,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='800 72px Philosopher,Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+5)})),roughness:.7}),b=new T.Mesh(new T.BoxGeometry(W*2+3,2.7,.5),[wd,wd,wd,wd,m,m]);b.position.y=8;b.castShadow=true;g.add(b);g.position.set(at(A.c,z),at(A.y,z),z);g.rotation.y=head(z)+Math.PI;S.add(g)};
 arch(8,'❄️ СНЕЖНО СПУСКАНЕ ❄️','#2468a8');arch(FIN,'🏁 ФИНАЛ 🏁','#c2352b');
 {const c=tex(cvs(256,32,x=>{for(let i=0;i<16;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#14151a':'#fff';x.fillRect(i*16,j*16,16,16)}})),g=sheet(FIN-1.4,FIN+1.4,.7,[-W,-6,0,6,W],.1,W*2,2.8);put(g,std({map:c,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}))}
 /* ---------- question gates: three signs, each over its own lane ---------- */
 const gates=qs.slice(0,N).map((k,i)=>{const z=GATES[i],g=new T.Group(),wd=std({color:lin('#7a4d2c')}),L=[];for(let j=0;j<4;j++){const p=new T.Mesh(new T.CylinderGeometry(.16,.2,8,8),wd),l=(j-1.5)*LANE;p.position.set(l,snow(z,l)-at(A.y,z)+3.6,0);p.castShadow=true;g.add(p)}
  k.o.forEach((o,j)=>{const x=(j-1)*LANE,m=new T.MeshBasicMaterial({map:tex(sign(o.t,j)),side:T.FrontSide}),b=new T.Mesh(new T.PlaneGeometry(LANE-.5,3),m),w=new T.Mesh(new T.PlaneGeometry(LANE-.4,4.5),new T.MeshBasicMaterial({color:lin(COL[j]),transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide}));b.position.set(x,6.1,.1);w.position.set(x,2.35,0);const bk=new T.Mesh(new T.BoxGeometry(LANE-.3,3.2,.16),wd);bk.position.set(x,6.1,-.02);g.add(bk,b,w);L.push({b,w})});
  g.position.set(at(A.c,z),at(A.y,z),z);g.rotation.y=head(z)+Math.PI;S.add(g);
  return {z,g,show(right,mine){L.forEach((l,j)=>{l.w.material.color.copy(lin(j===right?'#35d86a':'#7d8596'));l.w.material.opacity=j===right?.26:j===mine?.2:.05;if(j!==right)l.b.material.color.setScalar(.45)})}}});
 /* ---------- woods, rocks, and the village below ---------- */
 {const L=[];for(let i=0,n=[900,660,440,260][q]||260;i<n;i++){const z=Z0+r()*(Z1-Z0),s=r()>.5?1:-1,l=s*(18.5+Math.pow(r(),1.4)*(z>FIN-60?120:95));if(z>FIN-70&&Math.abs(l)<62)continue;L.push({k:r()<.7?'fir':'pine',x:X(z,l),z,y:H(z,l)-.3,s:.8+r()*.9})}S.add(NL.trees(L,q));
  const R=[];for(let i=0;i<46;i++){const z=r()*FIN,s=r()>.5?1:-1,l=s*(20+r()*40),k=1+r()*2.6,g=new T.IcosahedronGeometry(k,1),p=g.attributes.position;for(let j=0;j<p.count;j++){const n=1+.24*Math.sin(p.getX(j)*2.1+z)*Math.cos(p.getZ(j)*1.9+l);p.setXYZ(j,p.getX(j)*n,p.getY(j)*n*.75,p.getZ(j)*n)}g.computeVertexNormals();g.translate(X(z,l),H(z,l),z);R.push(g)}put(merge(R),NL.snowOnly(std({color:lin('#8b90a0'),flatShading:true})),1);
  const warm=new T.MeshBasicMaterial({color:lin('#ffc46a').multiplyScalar(1.7)}),B=[];for(let i=0;i<12;i++){const s=i%2?1:-1,z=FIN-40+(i>>1)*38+r()*8,l=s*(27+(i%3)*9),o=NL.hut();o.scale.setScalar(1.55);o.position.set(X(z,l),H(z,l)-.4,z);o.rotation.y=head(z)+(s>0?1:-1)*Math.PI/2;S.add(o);for(let j=0;j<5;j++){const g=new T.SphereGeometry(.13,8,6),a=z-9+j*4.5,k=s*(W+2.6);g.translate(X(a,k),H(a,k)+2.6+Math.abs(j-2)*.22,a);B.push(g)}}put(merge(B),warm);
  const M=[];for(let i=0;i<16;i++){const a=i/16*6.283+r()*.25,d=720+r()*160,h=210+r()*190,g=new T.ConeGeometry(h*1.05,h,40,16),p=g.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),z=p.getZ(j),n=1+.2*Math.sin(Math.atan2(z,x)*5+i)+.12*Math.sin(Math.atan2(z,x)*11+i*2+p.getY(j)*.05);p.setXYZ(j,x*n,p.getY(j),z*n)}g.computeVertexNormals();g.translate(Math.cos(a)*d,h/2-70,Math.sin(a)*d);M.push(g)}const m=put(merge(M),NL.snowOnly(std({color:lin('#6c7391').multiplyScalar(.6),emissive:lin('#d3bccb'),emissiveIntensity:.42,fog:false})));m.receiveShadow=false;m.frustumCulled=false;tick.push((dt,t,cam)=>m.position.set(cam.x,cam.y,cam.z))}
 /* ---------- falling snow around the camera ---------- */
 {const n=[1100,800,500,260][q]||260,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=r();const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const u={o:{value:new T.Vector3()},t:{value:0}},o=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:'uniform vec3 o;uniform float t;varying float a;void main(){vec3 b=vec3(60.,30.,60.),p=position*b;p.y-=t*4.;p.x+=sin(t*.8+position.z*20.)*1.2+t*1.5;p=mod(p-o,b)-b*.5+o;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(8.,130./max(1.,-m.z));a=smoothstep(32.,18.,-m.z)*smoothstep(1.5,5.,-m.z);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.97,.96,a*.75*smoothstep(.5,.15,d));}'}));o.frustumCulled=false;S.add(o);tick.push((dt,t,cam)=>{u.o.value.copy(cam);u.t.value=t})}
 return {S,sd,gates,tick(dt,t,cam,p){const x=Math.round(p.x/2)*2,z=Math.round(p.z/2)*2;sun.position.set(x+sd.x*150,p.y+sd.y*150,z+sd.z*150);sun.target.position.set(x,p.y,z);for(const f of tick)f(dt,t,cam)},dispose(){S.traverse(o=>o.geometry?.dispose?.());own.forEach(t=>t.dispose());sun.shadow.map?.dispose()}}}
window.nkHill={init(t,nl){T=t;NL=nl;return this},make,sled,H,X,head,iced,W,LANE,GATES,FIN,COL,ABC,slope:z=>at(A.g,z),bend:z=>at(A.k,z)};
})();
