/* Game 2: climbing and gliding. window.nkWing, `WG` in nikol-game.js.
   Rock towers can be climbed (walk against them), a second press of the jump key in the air opens the glider, warm wind lifts it.
   Both use the energy ring; it fills again on the ground. Sky feathers make the ring bigger for good, chests wait on the high places.
   Running stays free. Nothing here is a mission and nothing gets a marker: what you see is the sign.
   Saved in g2.sky = {f:{'land:number':1}, c:{'land:number':1}, t: hints already seen}. */
(()=>{'use strict';
let T,X,S={},A=null,ui=null;/* A = what stands in this land */
const UP=2.7,COST=.17,AIR=.05,SINK=1.7,FAST=13,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const sv=()=>{const g=X.g2();return g.sky||(g.sky={f:{},c:{},t:{}})},feathers=()=>Object.keys(sv().f).length,cap=()=>1+feathers()*.07;
const lin=c=>new T.Color(c).convertSRGBToLinear(),me=()=>X.me(),G=()=>X.view();
const std=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.85},o));
const reset=()=>{S={st:'',e:cap(),dry:null}};

const GR=()=>({geo:'#5d7a38',nature:'#4f7434',bel:'#8a7434',math:'#5a5a86',hist:'#a08850',eng:'#56783a'})[G()?.L?.id]||'#56783a';
/* ---------- the towers ---------- */
/* a tower of stone: wide ledges, a rough side, grass on its flat top. Its solid part is a plain cylinder of radius r */
function tower(r,h,seed){const n=22,m=Math.max(6,Math.round(h/1.1)),g=new T.CylinderGeometry(1,1,1,n,m,true),v=g.attributes.position,c=[],rk=lin('#8d8a86'),dk=lin('#5f5d62'),ms=lin('#6f8a4a');
 for(let i=0;i<v.count;i++){const y=v.getY(i)+.5,a=Math.atan2(v.getX(i),v.getZ(i)),e=Math.sin(a*3+seed)*.05+Math.sin(a*7+y*h*.8+seed*2)*.035+Math.sin(y*h*1.9+a*2+seed)*.04,w=r*(1+e+(1-y)*(1-y)*.22),k=.5+.5*Math.sin(y*h*2.3+Math.sin(a*4+seed)*1.4);v.setXYZ(i,Math.sin(a)*w,y*(h+1.5)-1.5,Math.cos(a)*w);const q=dk.clone().lerp(rk,.35+.65*k);if(y>.9)q.lerp(ms,(y-.9)*8);c.push(q.r,q.g,q.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const o=new T.Group(),RO=window.nkRock,ok=RO?.ok(),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.round(r*1.6),u.getY(i)*h/4.2);
 const b=new T.Mesh(g,ok?RO.mat({wall:1}):std('#ffffff',{vertexColors:true}));b.castShadow=b.receiveShadow=true;
 /* broken stones at the foot and along the edge, so that it grows out of the ground */
 if(ok)for(let i=0;i<13;i++){const top=i>6,a=i*2.4+seed,m=new T.Mesh(RO.geo('rock'+i%4),RO.mat()),k=(top?.55:1.15)*(1+.45*Math.sin(i*5.1+seed)),d=r*(top?1:1.08);m.position.set(Math.sin(a)*d,top?h-.25:.2,Math.cos(a)*d);m.rotation.set(0,a*3,0);m.scale.set(k*1.25,k*(top?.6:1),k*1.25);m.castShadow=true;o.add(m)}
 const t=new T.CircleGeometry(r*1.06,n);t.rotateX(-Math.PI/2);const cap=new T.Mesh(t,std(GR()));cap.position.y=h;cap.receiveShadow=true;o.add(b,cap);return o}
/* a piece of land that hangs in the sky */
function isle(r){const o=new T.Group(),g=new T.CylinderGeometry(r,r*.12,r*1.5,18,5),v=g.attributes.position;for(let i=0;i<v.count;i++){const y=v.getY(i);if(y<r*.74){const k=1+Math.sin(v.getX(i)*2.1+v.getZ(i)*1.7+y*3)*.13;v.setX(i,v.getX(i)*k);v.setZ(i,v.getZ(i)*k)}}g.computeVertexNormals();const b=new T.Mesh(g,std('#8d8078'));b.position.y=-r*.75-.02;b.castShadow=true;const t=new T.Mesh(new T.CylinderGeometry(r*1.04,r,.5,18),std(GR()));t.position.y=-.25;t.receiveShadow=true;o.add(b,t);return o}
function feather(){const g=new T.Group(),s=new T.Shape();s.moveTo(0,-.7);s.quadraticCurveTo(.34,-.1,.1,.75);s.quadraticCurveTo(-.3,.3,0,-.7);const f=new T.Mesh(new T.ShapeGeometry(s,8),std('#fff6da',{side:T.DoubleSide,emissive:lin('#ffcf5a'),emissiveIntensity:.55}));g.add(f,X.glow('#ffd86a',2.6));return g}
/* rising warm wind: thin light ribbons that climb round and round */
function wind(h){const g=new T.Group(),m=new T.MeshBasicMaterial({color:lin('#dff6ff'),transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide,fog:false});for(let k=0;k<5;k++){const P=[];for(let i=0;i<=26;i++){const a=i/26*2.4+k*1.256,r=2.1+.5*Math.sin(k*2);P.push([Math.cos(a)*r,i/26*7,Math.sin(a)*r])}const v=[],ix=[];P.forEach((p,i)=>{const w=.16*Math.sin(i/26*Math.PI);v.push(p[0],p[1]-w,p[2],p[0],p[1]+w,p[2]);if(i){const a=i*2;ix.push(a-2,a-1,a,a-1,a+1,a)}});const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setIndex(ix);const o=new T.Mesh(q,m);o.userData.p=k/5;g.add(o)}g.userData.step=t=>g.children.forEach(o=>{const u=(t*.16+o.userData.p)%1;o.position.y=u*(h-6);o.rotation.y=t*1.1+o.userData.p*9;o.scale.setScalar(.8+.35*Math.sin(u*Math.PI))});return g}

/* ---------- where they stand: open dry ground away from roads, people, runes and the adventures ---------- */
const rnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
function place(L){const q=window.nkTrail?._?.Q?.[L.id]||[],keep=[];for(const a of q){for(const p of[...(a.pts||[]),a.at,a.yard])if(p)keep.push([p[0],p[1],a.at?26:11])}
 for(const n of L.npcs)keep.push([n.x,n.z,12]);for(const s of L.shrines)keep.push([s.x,s.z,15]);for(const p of L.portals)keep.push([p.x,p.z,16]);if(L.castle)keep.push([L.castle.x,L.castle.z,48]);keep.push([L.spawn.x,L.spawn.z,24]);
 const r=rnd(({geo:71,nature:193,bel:377,math:521,hist:733,eng:911})[L.id]||77),ok=(x,z,w)=>{const h=L.H(x,z);if(h<-.3||h>7||Math.hypot(x,z)>196||L.pathD(x,z)<w+3.5)return false;if((L.chan||[]).some(c=>Math.abs(c.s(x,z))<c.hw+w+3))return false;if(keep.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]+w)||L.col.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+w+.8))return false;return [[w,0],[-w,0],[0,w],[0,-w]].every(([a,b])=>Math.abs(L.H(x+a,z+b)-h)<1.6)};
 return (w,near)=>{for(let k=0;k<900;k++){const a=r()*6.283,d=near?near[2]+r()*(near[3]||6)+k*.02:45+r()*140,x=(near?near[0]:0)+Math.cos(a)*d,z=(near?near[1]:0)+Math.sin(a)*d;if(ok(x,z,w)){keep.push([x,z,near?w:w+14]);return {x,z}}}return null}}
function spawn(L){A=null;reset();ui?.remove();ui=null;if(L.ld.cave||!L.ld.sub||L.ld.my)return;const run=()=>{if(!X.live(L)||A?.L===L)return;try{make(L)}catch(e){console.error('wing',e)}};Promise.resolve(L.ready).then(run,run)}
function make(L){const at=place(L),g=new T.Group(),a=A={L,g,tw:[],is:[],fe:[],ch:[],wi:[]};L.group.add(g);
 const tw=(r,h,near)=>{const p=at(r+.6,near);if(!p)return null;const y=L.H(p.x,p.z),o=tower(r,h,p.x),t={x:p.x,z:p.z,r,y0:y-3,y1:y+h,h};o.position.set(p.x,y,p.z);o.scale.set(1,1,1);g.add(o);L.col.push(t);a.tw.push(t);return t},
  fe=(x,y,z)=>{const id=L.id+':'+a.fe.length,o=feather();o.position.set(x,y,z);o.visible=!sv().f[id];g.add(o);a.fe.push({id,o,x,y,z})},ch=(x,y,z)=>{const id=L.id+':'+a.ch.length;if(sv().c[id]){a.ch.push({id,got:1});return}const o=X.kit('chest',3.2);if(!o)return;o.position.set(x,y,z);g.add(o);const l=X.glow('#ffd86a',3.4);l.position.y=1.2;o.add(l);a.ch.push({id,o,x,y,z})};
 /* 1: a low one, for the first try. 2: two steps, then a long flight. 3: high, for a bigger ring. 4: wind and an island */
 /* the first one stands where the player arrives */const t1=tw(3.4,7,[L.spawn.x,L.spawn.z,32,34])||tw(3.4,7);if(t1)fe(t1.x,t1.y1+1.3,t1.z);
 const t2=tw(3.2,8),t3=t2&&tw(3.6,14,[t2.x,t2.z,8.2,3]);if(t3){fe(t3.x,t3.y1+1.3,t3.z);const d=Math.hypot(t3.x,t3.z)||1,x=t3.x-t3.x/d*34,z=t3.z-t3.z/d*34;fe(x,Math.max(L.H(x,z)+3,t3.y1-4.2),z)}
 const t4=tw(4.2,20);if(t4)ch(t4.x,t4.y1,t4.z);
 const w=at(3.4);if(w){const y=L.H(w.x,w.z),h=27,o=wind(h);o.position.set(w.x,y,w.z);g.add(o);a.wi.push({x:w.x,z:w.z,y,h,r:3.6,o});fe(w.x,y+h-4,w.z);
  const d=Math.hypot(w.x,w.z)||1,c=Math.atan2(-w.x/d,-w.z/d)+.5,ix=w.x+Math.sin(c)*30,iz=w.z+Math.cos(c)*30,iy=Math.max(y,L.H(ix,iz))+17,i=isle(4.6);i.position.set(ix,iy,iz);g.add(i);const s={x:ix,z:iz,r:4.6,y0:iy-5,y1:iy,sky:1};a.is.push(s);L.col.push(s);ch(ix,iy,iz)}}

/* ---------- moving ---------- */
const free=()=>{const g=G();return !g.busy&&!g.mountO&&!g.room&&!g.battleCam&&!g.L.ld.cave};
/* the jump key: true when it was used here */
function press(){const g=G(),r=me();if(!g?.L)return false;if(S.st==='climb'){S.st='';S.cool=.5;const t=S.t,d=Math.hypot(r.position.x-t.x,r.position.z-t.z)||1;g.kb={x:(r.position.x-t.x)/d*3.4,z:(r.position.z-t.z)/d*3.4,t:.22};g.vy=5;return true}
 if(S.st==='glide'){S.st='';X.snd('open');return true}
 if((g.jy||0)>.9&&free()&&S.e>.04){S.st='glide';S.op=0;g.vy=Math.max(-1,g.vy||0);X.snd('open');hint('g','🪂 Летиш! Още един скок затваря крилото.');return true}return false}
const hint=(k,t)=>{const s=sv();if(s.t[k])return;s.t[k]=1;X.save();X.toast(t,3600)};
const on=()=>S.st,climbing=()=>S.st==='climb',gliding=()=>S.st==='glide';
/* walking against a tower: the hero takes hold. mx,mz = where the player wants to go. Returns true while climbing: then nothing else moves the hero */
function wall(dt,mx,mz,p){const g=G();if(S.cool>0)S.cool-=dt;if(!A||A.L!==g.L)return false;const l=Math.hypot(mx,mz);
 if(S.st==='climb'){const t=S.t;if(!free()){S.st='';return false}const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz)||1,nx=dx/d,nz=dz/d,up=l?(mx*nx+mz*nz)/l:0,sd=l?(mx*nz-mz*nx)/l:0;S.mv=l>0?1:0;S.ph=(S.ph||0)+dt*(l?5.2:0);S.e-=dt*(l?COST:.02);
  const a=Math.atan2(p.x-t.x,p.z-t.z)+sd*-1.7*dt/t.r,R=t.r+.42;p.x=t.x+Math.sin(a)*R;p.z=t.z+Math.cos(a)*R;S.y+=up*UP*dt;const h=g.L.H(p.x,p.z);
  me().rotation.y=Math.atan2(t.x-p.x,t.z-p.z);
  if(S.y>=t.y1-.5){/* over the edge */p.x=t.x+Math.sin(a)*(t.r-1);p.z=t.z+Math.cos(a)*(t.r-1);S.y=t.y1;S.st='';S.top=t;window.nkFeel?.vista();g.jy=0;g.vy=0;g.wy=t.y1;X.snd('coin');return false}
  if(S.y<=h){S.st='';g.jy=0;return false}if(S.e<=0){S.e=0;S.st='';S.cool=1;X.snd('no');hint('e','💨 Кръгът на силите свърши. На земята се пълни сам, а небесните пера го правят по-голям.');g.jy=S.y-h;g.vy=0;g.kb={x:-nx*1.4,z:-nz*1.4,t:.2};return false}
  g.jy=S.y-h;g.vy=0;return true}
 if(l&&!g.move&&free()&&!(S.cool>0)&&S.e>.12)for(const t of A.tw){const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz);if(d<t.r+1&&d>t.r-.2&&p.y<t.y1-1.1&&(mx*dx+mz*dz)/(l*d)>.55){S.w=(S.w||0)+dt;if(S.w>.12){S.st='climb';S.t=t;S.w=0;S.y=Math.max(p.y,g.L.H(p.x,p.z))+.15;X.snd('open');hint('c','🧗 Катериш се! Натисни скок, за да се пуснеш.')}return false}}S.w=0;return false}
/* the ground under the hero may be the top of a tower; in the air the height above the sea counts, not above the grass */
function ground(p,h){const g=G();if(!A||A.L!==g.L){g.wy=null;return h}let top=h;const y=g.wy??p.y;for(const t of[...A.tw,...A.is])if(Math.hypot(p.x-t.x,p.z-t.z)<t.r+.25&&y+(g.jy||0)>=t.y1-.7)top=Math.max(top,t.y1);
 const was=g.wy;if(was!=null&&Math.abs(was-top)>.001&&S.st!=='climb'){if(g.jy>0||was-top>.9)g.jy=Math.max(0,(g.jy||0)+was-top)}g.wy=top;return top}
/* the pull of the earth. Returns the new speed up or down */
function fall(dt,vy){const g=G();if(S.st==='climb')return 0;if(S.st!=='glide')return vy-24*dt;if(!free()){S.st='';return vy-24*dt}S.op=Math.min(1,(S.op||0)+dt*5);const p=me().position,w=A?.L===g.L&&A.wi.find(w=>Math.hypot(p.x-w.x,p.z-w.z)<w.r&&p.y<w.y+w.h);if(w){S.e=Math.min(cap(),S.e+dt*.12);return vy+(7.5-vy)*Math.min(1,dt*3)}S.e-=dt*AIR;if(S.e<=0){S.e=0;S.st='';X.snd('no')}return vy+(-SINK-vy)*Math.min(1,dt*6)}
const speed=run=>S.st==='glide'?FAST:run?11:6;
/* over water nobody drowns: back to the last dry place */
function water(p,wet){const g=G();if(!A||A.L!==g.L)return;if((g.jy||0)>0){return}if(!wet){if(!g.busy)S.dry={x:p.x,z:p.z,w:g.wy};return}if(S.air&&S.dry){p.x=S.dry.x;p.z=S.dry.z;g.wy=null;g.jy=0;g.vy=0;S.st='';X.snd('no');X.toast('💦 Цоп! Добре че водата днес е в добро настроение.',2600)}}

/* ---------- the glider and the pose ---------- */
let kite=null;
function glider(){const g=new T.Group();for(const s of[1,-1]){const n=8,m=5,v=[],ix=[],c=[],a=lin('#fff3d8'),b=lin('#ff9f5a'),e=lin('#4fb8c8');for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=i/n,w=j/m;v.push(s*u*1.95,.34*Math.sin(u*2.2)-.3*u*u+.1*Math.sin(w*3.1),(w-.35)*(1.25-.75*u)-.28*u);const q=(w>.72?b:u>.8?e:a);c.push(q.r,q.g,q.b)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=i*(m+1)+j;ix.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(v,3));f.setAttribute('color',new T.Float32BufferAttribute(c,3));f.setIndex(ix);f.computeVertexNormals();const o=new T.Mesh(f,std('#ffffff',{vertexColors:true,side:T.DoubleSide,roughness:.7}));o.castShadow=true;g.add(o)}
 const bar=new T.Mesh(new T.CylinderGeometry(.025,.025,1.1,6),std('#7a5432'));bar.rotation.z=Math.PI/2;bar.position.y=-.42;g.add(bar);for(const s of[-.5,.5]){const l=new T.Mesh(new T.CylinderGeometry(.014,.014,.62,5),std('#7a5432'));l.position.set(s,-.14,0);g.add(l)}return g}
let q1,q2,q3,ax;
/* turns a bone round a direction of the world, on top of the hero's own movement */
function turn(b,x,y,z,w){if(!b)return;ax.set(x,y,z);b.parent.getWorldQuaternion(q2);q3.copy(q2).invert();q1.setFromAxisAngle(ax,w);b.quaternion.premultiply(q2).premultiply(q1).premultiply(q3);b.updateMatrixWorld(true)}
function pose(r){const B=r?.bn;if(!q1){q1=new T.Quaternion();q2=new T.Quaternion();q3=new T.Quaternion();ax=new T.Vector3()}if(!B?.upperarm_l||!S.st)return;r.o.updateMatrixWorld(true);const a=r.o.rotation.y,x=Math.cos(a),z=-Math.sin(a),fx=Math.sin(a),fz=Math.cos(a);
 if(S.st==='glide'){for(const s of['l','r']){const k=s==='l'?1:-1;turn(B['upperarm_'+s],x,0,z,-2.75*S.op);turn(B['upperarm_'+s],fx,0,fz,-k*.16);turn(B['thigh_'+s],x,0,z,.32+.05*Math.sin(G().t*2.4+k));turn(B['calf_'+s],x,0,z,.45)}return}
 const c=Math.sin(S.ph||0);for(const s of['l','r']){const k=s==='l'?c:-c;turn(B['upperarm_'+s],x,0,z,-2.15-.55*k);turn(B['lowerarm_'+s],x,0,z,-.55+.4*k);turn(B['thigh_'+s],x,0,z,-.75+.5*k);turn(B['calf_'+s],x,0,z,1.15-.45*k)}}
function ring(){const g=G(),c=cap(),show=S.st||S.e<c-.01;if(!show){if(ui){ui.style.opacity=0}return}if(!ui){ui=document.createElement('div');ui.className='wgR';ui.setAttribute('aria-hidden','true');ui.innerHTML='<i></i>';X.root().append(ui)}const k=clamp(S.e/c,0,1);ui.style.opacity=g.busy?0:1;ui.style.setProperty('--k',(k*360).toFixed(0)+'deg');ui.style.setProperty('--c',k<.25?'#ff7a5a':'#ffd86a');ui.style.setProperty('--s',(38+Math.min(26,feathers()))+'px')}
function tick(L,dt){if(!q1)pose(null);const g=G(),p=me().position;if(S.st!=='glide'&&S.st!=='climb'&&!(g.jy>0)&&S.e<cap())S.e=Math.min(cap(),S.e+dt*.55);if(S.st==='glide'&&!(g.jy>0)){S.st=''}S.air=S.st==='glide'||(g.jy||0)>0&&S.air;
 if(S.st==='glide'){if(!kite)kite=glider();if(kite.parent!==me())me().add(kite);kite.visible=true;kite.position.set(0,2.62,.1);kite.scale.set(Math.max(.05,S.op||0),1,1);kite.rotation.z=.05*Math.sin(g.t*1.7);kite.rotation.x=.06*Math.sin(g.t*2.3)}else if(kite)kite.visible=false;
 ring();if(!A||A.L!==L)return;for(const w of A.wi){w.o.visible=Math.hypot(p.x-w.x,p.z-w.z)<190;if(w.o.visible)w.o.userData.step(g.t)}
 for(const f of A.fe){if(!f.o.visible)continue;f.o.rotation.y=g.t*1.3;f.o.position.y=f.y+Math.sin(g.t*1.8+f.x)*.18;if(!g.busy&&Math.hypot(p.x-f.x,p.y+1-f.y,p.z-f.z)<2.3){f.o.visible=false;sv().f[f.id]=1;S.e=cap();const n=A.fe.filter(q=>sv().f[q.id]).length;X.save();X.snd('win');X.sparks({x:f.x,y:f.y,z:f.z},'#ffd86a',26,6);X.gain(6,8,p);X.toast(`🪶 <b>Небесно перо</b> · ${n} от ${A.fe.length} в тази земя<br>Кръгът на силите ти стана по-голям!`,3400)}}
 for(const c of A.ch){if(c.got||!c.o)continue;if(!g.busy&&Math.hypot(p.x-c.x,p.z-c.z)<2.4&&Math.abs(p.y-c.y)<1.4){c.got=1;sv().c[c.id]=1;X.save();c.o.userData.open?.();X.snd('win');X.cheer();X.sparks({x:c.x,y:c.y+1.2,z:c.z},'#ffd86a',34,8);X.gain(20,60,p);X.toast('🎁 <b>Съкровище от високото!</b><br>+60 🪙',2600);setTimeout(()=>page(),1500)}}}
/* ---------- the pages: what the lanterns carried up into the sky ----------
   A child wrote them long ago. Each chest gives the next one, whichever chest is opened first; nobody has signed them */
const PAGES=[
['Днес батко ме качи на раменете си. Оттам се вижда краят на света.','Попитах го какво има след края. Той каза: „Питай ме утре.“'],
['Броя въпросите си. Днес бяха четиридесет и един. Отговориха ми на три.','Затова ще пиша останалите тук. Хартията никога не бърза.'],
['Баба на Ива си забрави очилата, а аз помнех къде са. Пекарят забрави солта, а аз помнех колко се слага.','Всички се смяха и казаха: „Добре че си ти!“ Дали и аз да забравя нещо, за да види някой, че ме няма?'],
['Направих батко ми да се смее! Обух двете му обувки и казах: „Аз съм Боян, имам работа.“','После той наистина имаше работа.'],
['На масата днес имаше осем чинии. Аз закъснях съвсем малко.','Когато дойдох, бяха седем и никой не беше сърдит. Никой не беше и забелязал.'],
['Научих се да пускам фенери. Слагаш вътре една дума и тя олеква.','Пуснах думата „утре“. Летя най-дълго от всички!'],
['Помня всички рождени дни в селото. Знам и кой какво си пожелава.','Днес беше моят. Казах си го тихо, за да не се чувства никой виновен.'],
['Когато помниш вместо всички, вътре в теб става тясно. Като в шкаф, който не се затваря.','Ако пусна само малко, може би ще се побера и аз?'],
['Пуснах песента. Пуснах вкуса на питата. Пуснах как се връзва синя панделка.','Стана тихо и леко. А после една жена на улицата ме попита чия съм.'],
['Искам да си ги върна. Фенерите са толкова високо!','Тичах след тях цяла нощ. Последният спря над морето и ме чакаше. Или само така ми се стори.'],
['Срещнах едно малко драконче. Каза, че не помни как се казва лятото. Аз му разказах.','То заспа в скута ми. Значи още мога. Значи не всичко е отлетяло.'],
['Ако четеш това, значи си {стигнал|стигнала} там, където аз не можах.','Кажи ми какво се вижда оттам. И моля те, не ми казвай „утре“.']];
const read=()=>sv().p||0;
function page(){const s=sv(),n=read();if(n>=PAGES.length||G()?.busy)return;s.p=n+1;X.save();const wise=(window.nkSlot?.(X.g2())||X.g2()).tale?.m?.f;
 X.talk('📜',n?`Страница ${n+1} от ${PAGES.length}`:'Страница без подпис',PAGES[n].concat(wise?[]:n===0?['Най-долу има следа от мокър пръст. Подпис няма. Кой е писал това и как е стигнало толкова високо?']:[]))}
/* the pages in the hero's book */
function book(){const n=read();return n?`<h4>📜 Страници от небето (${n}/${PAGES.length})</h4>${PAGES.slice(0,n).map((p,i)=>`<div class="tlF"><b>${i+1}</b><div>${X.esc(X.bg(p.join(' ')))}</div></div>`).join('')}${n<PAGES.length?'<p>Следващата чака някъде нависоко. Търси сандък върху скала или остров в небето.</p>':''}`:''}
const css=`#nkG .wgR{position:absolute;left:50%;top:50%;width:var(--s);height:var(--s);margin:-46px 0 0 46px;border-radius:50%;background:conic-gradient(var(--c) var(--k),rgba(20,24,34,.45) 0);-webkit-mask:radial-gradient(closest-side,transparent 66%,#000 68%);mask:radial-gradient(closest-side,transparent 66%,#000 68%);transition:opacity .35s;pointer-events:none;z-index:3}`;
window.nkWing={init(t,x){T=t;if(!X){const s=document.createElement('style');s.textContent=css;document.head.append(s)}X=x;reset();return this},spawn,press,wall,ground,fall,speed,water,pose,tick,climbing,gliding,on,book,_:{page,PAGES,a:()=>A,s:()=>S,cap}};
})();
