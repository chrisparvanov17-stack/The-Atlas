/* The hero's book of game 2: the hall where the hero stands in real 3D while the book is open, and the look of its menus.
   What the pages say and what a button does is in openBag (nikol-game.js); this file only shows it.
   The hall uses the game's own canvas (G.room), so the world is not drawn while the book is open. */
(()=>{
let T=null,X=null,S=null;
const lin=(c,k=1)=>new T.Color(c).convertSRGBToLinear().multiplyScalar(k),PI=Math.PI;
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t};
/* one spot of light, used for flames, dust and halos */
const dot=()=>canvas(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffff90');g.addColorStop(.6,'#ffffff22');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,w,w)});
const stone=()=>{let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;const t=canvas(512,512,(x,w)=>{x.fillStyle='#8f8a86';x.fillRect(0,0,w,w);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=118+r()*44|0;x.fillStyle=`rgb(${v+6},${v+1},${v-4})`;x.fillRect((i+(j%2)*.5)%4*128+2,j*128+2,124,124);if((i+(j%2)*.5)>3)x.fillRect(2,j*128+2,60,124)}for(let i=0;i<2600;i++){x.fillStyle=r()<.5?'rgba(20,16,14,.12)':'rgba(255,244,226,.09)';const q=1+r()*5;x.fillRect(r()*w,r()*w,q,q*r()*2)}});t.wrapS=t.wrapT=T.RepeatWrapping;return t};
/* the ring of signs in the floor: letters, numbers and signs from the lessons */
const signs=()=>canvas(1024,1024,(x,w)=>{x.translate(w/2,w/2);x.strokeStyle=x.fillStyle='#fff';x.lineWidth=5;for(const r of[498,398]){x.beginPath();x.arc(0,0,r,0,PI*2);x.stroke()}x.lineWidth=2;x.beginPath();x.arc(0,0,386,0,PI*2);x.stroke();x.font='700 62px Philosopher,Georgia,serif';x.textAlign='center';x.textBaseline='middle';const t='А 7 Ж + π Б 3 Я ÷ ∞ Щ 9 Ю × √ Ф 5 Ъ = ∆'.split(' ');t.forEach((c,i)=>{x.save();x.rotate(i/t.length*PI*2);x.fillText(c,0,-448);x.restore()})});

/* small pictures of hair and clothes on the real hero (tools/book-pics.mjs saves them as assets/ui/th_*.webp).
   shots: [height it looks at, how much it shows, turn of the hero] */
const SHOT={hs:['Head',.10,.62,.5],head:['Head',.17,.80,.4],top:['Head',-.58,1.35,.35],col:['Head',-.58,1.35,.35],bot:['thigh_l',-.52,1.65,.35],shoe:['foot_l',.12,1.05,.5],cape:['Head',-.95,2.5,2.7],wings:['Head',-.45,2.7,2.8],pearls:['Head',-.24,.62,.2]};
async function photo(kind,st,lk,px=256){const G=X.G(),R=G.R,r=await X.rig('classic',st,lk),sc=new T.Scene(),[bone,up,h,turn]=SHOT[kind],cam=new T.PerspectiveCamera(2*Math.atan(h/18)*180/PI,1,6.5,12);sc.environment=G.scene.environment;sc.add(r.o);r.o.position.set(0,0,0);r.o.rotation.y=turn;X.play(r,'idle');r.mx.update(.6);r.o.updateMatrixWorld(true);const at=new T.Vector3();(r.bn[bone]||r.o.getObjectByName(bone)).getWorldPosition(at);const y=at.y+up;
 for(const [c,k,x,yy,z] of[['#fff1dc',1.25,2.4,3.4,4],['#8fc4ff',1.1,-4,3,-3],['#ffb066',.9,4,2.4,-3]]){const l=new T.DirectionalLight(lin(c),k);l.position.set(x,yy,z);sc.add(l)}sc.add(new T.HemisphereLight(lin('#dfe9f5'),lin('#5a4636'),.55));
 cam.position.set(0,y+.35,9);cam.lookAt(0,y,0);const n=px*2,rt=new T.WebGLRenderTarget(n,n);rt.texture.encoding=T.sRGBEncoding;const cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(sc,cam);const b=new Uint8Array(n*n*4);R.readRenderTargetPixels(rt,0,0,n,n,b);R.setRenderTarget(null);R.setClearColor(cc,ca);rt.dispose();
 const c=document.createElement('canvas'),d=document.createElement('canvas');c.width=c.height=n;d.width=d.height=px;const x=c.getContext('2d'),im=x.createImageData(n,n);for(let i=0;i<n;i++)im.data.set(b.subarray((n-1-i)*n*4,(n-i)*n*4),i*n*4);x.putImageData(im,0,0);const q=d.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,px,px);return d.toDataURL('image/webp',.86)}

function stage(o){const G=X.G(),R=G.R,own=[],sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,90),keep=q=>{own.push(q);return q},M=(c,q={})=>keep(new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.8},q))),B=(c,k=1,q={})=>keep(new T.MeshBasicMaterial(Object.assign({color:lin(c,k)},q)));
 const add=(g,m,x=0,y=0,z=0,p=sc)=>{const q=new T.Mesh(keep(g),m);q.position.set(x,y,z);p.add(q);return q},spot=keep(dot()),tint=o.c||'#ffb45a';
 const spr=(c,k,s,x,y,z)=>{const q=new T.Sprite(keep(new T.SpriteMaterial({map:spot,color:lin(c,k),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false})));q.position.set(x,y,z);q.scale.setScalar(s);sc.add(q);return q};
 sc.background=lin('#0b1219');sc.fog=new T.Fog(lin('#0d1822'),11,30);
 /* the land you are in, seen through the arches, soft as if far away */
 const vw=canvas(256,256,(x,w)=>{x.fillStyle='#16242e';x.fillRect(0,0,w,w)}),im=new Image();im.onload=()=>{if(S!==me)return;const w=256,a=document.createElement('canvas');a.width=a.height=40;const y=a.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(im,0,im.height*.12,im.width,im.height*.6,0,0,40,40);const x=vw.image.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a,0,0,w,w);x.globalCompositeOperation='multiply';const g=x.createLinearGradient(0,0,0,w);g.addColorStop(0,'#31506a');g.addColorStop(.55,'#a58a72');g.addColorStop(1,'#1a2430');x.fillStyle=g;x.fillRect(0,0,w,w);vw.needsUpdate=true};im.src=o.bg;
 const far=add(new T.CylinderGeometry(15,15,11,40,1,true,PI-1.35,2.7),B('#ffffff',.85,{map:vw,side:T.BackSide,fog:false}),0,4.4,0);vw.wrapS=T.MirroredRepeatWrapping;vw.repeat.set(3,1);far.renderOrder=-1;
 /* floor, steps and the round platform */
 const st=keep(stone());st.repeat.set(9,9);const fl=add(new T.CircleGeometry(19,56),M('#4d5258',{map:st,roughness:.62,metalness:.1}));fl.rotation.x=-PI/2;fl.receiveShadow=true;
 const st2=keep(stone());st2.repeat.set(5,1);const side=M('#8a837b',{map:st2}),top=M('#77716c',{map:st,roughness:.55});for(const [r,y,h] of[[2.75,.09,.18],[2.1,.26,.17]]){const q=add(new T.CylinderGeometry(r,r+.05,h,72),[side,top,top],0,y,0);q.receiveShadow=true;const e=add(new T.TorusGeometry(r+.012,.022,8,96),M('#d9a441',{roughness:.3,metalness:.55,emissive:lin('#a86a18'),emissiveIntensity:.35}),0,y+h/2,0);e.rotation.x=PI/2}
 const FY=.35,sg=keep(signs()),ring=add(new T.PlaneGeometry(3.7,3.7),B(tint,.75,{map:sg,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,FY+.006,0);ring.rotation.x=-PI/2;
 const pool=add(new T.PlaneGeometry(5,5),B(tint,.2,{map:spot,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,FY+.004,0);pool.rotation.x=-PI/2;
 /* columns with arches between them */
 const pil=M('#7d7a78',{map:st2,roughness:.75}),trim=M('#b98a3c',{roughness:.35,metalness:.5}),RP=8.6,AN=[-1.98,-1.32,-.66,0,.66,1.32,1.98].map(a=>a+.33);
 for(const a of AN){const x=Math.sin(a)*RP,z=-Math.cos(a)*RP;add(new T.CylinderGeometry(.42,.48,6.2,20),pil,x,3.1,z);add(new T.CylinderGeometry(.66,.72,.4,20),pil,x,.2,z);add(new T.CylinderGeometry(.68,.46,.5,20),pil,x,6.3,z);for(const y of[.46,5.98])add(new T.TorusGeometry(.5,.05,8,28),trim,x,y,z).rotation.x=PI/2}
 for(let i=0;i<AN.length-1;i++){const a=(AN[i]+AN[i+1])/2,w=RP*Math.sin((AN[i+1]-AN[i])/2),d=RP*Math.cos((AN[i+1]-AN[i])/2),q=add(new T.TorusGeometry(w,.34,10,28,PI),pil,Math.sin(a)*d,6.3,-Math.cos(a)*d);q.rotation.y=-a;const g=add(new T.TorusGeometry(w-.36,.045,8,28,PI),trim,Math.sin(a)*d,6.3,-Math.cos(a)*d);g.rotation.y=-a}
 /* two long flags in the color of the land */
 const flag=keep(canvas(128,384,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<4;i++)x.fillRect(i*36+8,0,14,h);x.fillStyle='#f0c25e';x.fillRect(0,0,w,10);x.fillRect(6,0,6,h);x.fillRect(w-12,0,6,h);x.translate(64,150);x.beginPath();for(let i=0;i<16;i++){const r=i%2?17:46,a=i/16*PI*2-PI/2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill()})),cl=M(new T.Color(tint).lerp(new T.Color('#5a1f1a'),.55).getStyle(),{map:flag,side:T.DoubleSide,roughness:.95}),flags=[];
 for(const a of[AN[2],AN[3]].map(a=>a+(a<0?-.0:0))){const g=new T.PlaneGeometry(.92,2.9,4,10),q=add(g,cl,Math.sin(a)*(RP-.62),4.15,-Math.cos(a)*(RP-.62));q.rotation.y=-a;flags.push([q,g.attributes.position.array.slice()])}
 /* fire bowls */
 const fires=[];for(const s of[-1,1]){const x=s*3.7,z=-2.5;add(new T.CylinderGeometry(.09,.26,1.25,14),trim,x,.62,z);add(new T.CylinderGeometry(.46,.16,.34,20,1),trim,x,1.4,z);const c=add(new T.CylinderGeometry(.4,.4,.02,20),B('#ff7a1e',2.2),x,1.57,z);c.scale.y=1;for(let i=0;i<5;i++)fires.push([spr(i<2?'#ffd98a':'#ff8a2e',i<2?.9:.6,1,x,1.6,z),x,z,i]);const l=new T.PointLight(lin('#ff9a4a'),1.6,11,1.7);l.position.set(x*.94,2.1,z+.3);sc.add(l);fires.push([l])}
 /* a beam of light from above and dust in it */
 const beam=add(new T.CylinderGeometry(.75,2.1,7.4,40,1,true),keep(new T.ShaderMaterial({uniforms:{c:{value:lin('#ffe2b0')}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying vec2 u;varying float f;void main(){u=uv;vec3 n=normalize(normalMatrix*normal),v=normalize((modelViewMatrix*vec4(position,1.)).xyz);f=abs(dot(n,v));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying vec2 u;varying float f;void main(){gl_FragColor=vec4(c*pow(f,2.4)*smoothstep(0.,.35,u.y)*.085,1.);}'})),0,4.05,0);beam.renderOrder=3;
 const N=90,ps=new Float32Array(N*3);for(let i=0;i<N;i++){const a=Math.random()*PI*2,r=Math.sqrt(Math.random())*4.5;ps.set([Math.cos(a)*r,Math.random()*5,Math.sin(a)*r-.4],i*3)}const dg=keep(new T.BufferGeometry());dg.setAttribute('position',new T.BufferAttribute(ps,3));const dust=new T.Points(dg,keep(new T.PointsMaterial({map:spot,size:.07,color:lin('#ffd9a0'),transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false})));sc.add(dust);
 /* light: a warm main light that throws the shadow, two lights from behind that draw the outline */
 sc.add(new T.HemisphereLight(lin('#a9c4dd'),lin('#5a4030'),.62));const key=new T.SpotLight(lin('#fff0d8'),1.75,30,.42,.7,1);key.position.set(3.4,6.6,6.4);key.target.position.set(0,1.4,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0007;key.shadow.normalBias=.02;key.shadow.camera.near=3;key.shadow.camera.far=16;sc.add(key,key.target);
 for(const [c,k,x,y,z] of[['#7fc4ff',1.15,-5,4.2,-5.5],['#ffb063',.85,5,3.4,-5]]){const l=new T.DirectionalLight(lin(c),k);l.position.set(x,y,z);sc.add(l)}
 /* sparks that fly up when something new is put on */
 const SN=70,sp=new Float32Array(SN*3).fill(-9),sv=[],pg=keep(new T.BufferGeometry());pg.setAttribute('position',new T.BufferAttribute(sp,3));const pm=keep(new T.PointsMaterial({map:spot,size:.2,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false})),pts=new T.Points(pg,pm);pts.frustumCulled=false;sc.add(pts);const wave=add(new T.RingGeometry(.86,1,72),B('#ffffff',1,{transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),0,FY+.03,0);wave.rotation.x=-PI/2;
 const turn=new T.Group();turn.position.y=FY;sc.add(turn);
 /* where the camera looks: [height it looks at, how much of the height it shows] */
 const VIEW={full:[1.3,3.55],bust:[2.2,1.25],top:[1.75,1.9],legs:[.95,2.1],feet:[.42,1.25],car:[1.15,4.6]};
 let t=0,yaw=.32,vy=0,rig=null,pet=null,mnt=null,kR='',kP='',kM='',job=0,view='full',vN=VIEW.full.slice(),zoom=1,zN=1,ws=1,drag=null,rect=null,rf=0,fx=9,near=1,drop=0,home=.32,back=0;
 const clean=q=>{if(!q)return;q.parent?.remove(q);q.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh)m.geometry.dispose()})};
 /* who stands here: hero, clothes, look, pet and ride. Only what changed is built again */
 async function set(q){if(q.pet!==kP){kP=q.pet;clean(pet);pet=q.pet?X.pet(q.pet):null;if(pet){const b=new T.Box3().setFromObject(pet),h=b.max.y-b.min.y;if(h>1.15)pet.scale.multiplyScalar(1.15/h);pet.position.set(-1.12,0,.35);pet.rotation.y=.5;pet.userData.y0=pet.position.y;turn.add(pet);pet.traverse(m=>{if(m.isMesh)m.castShadow=true})}}
  if(q.mount!==kM){kM=q.mount;clean(mnt);mnt=q.mount?X.mount(q.mount):null;if(mnt){const hs=!!mnt.userData.horse,car=!!mnt.userData.car||hs;mnt.userData.y1=car?-FY:.12;mnt.position.set(hs?.9:car?.5:0,mnt.userData.y1,hs?-1.9:car?-3.3:0);mnt.rotation.y=car?-1.05:0;(car?sc:turn).add(mnt);if(car)mnt.position.y=0}}
  const k=JSON.stringify([q.hero,q.st,q.lk]);if(k===kR)return false;const n=++job,first=!kR;kR=k;const r=await X.rig(q.hero,q.st,q.lk);if(S!==me||n!==job)return false;const old=rig;rig=r;r.o.position.set(0,0,0);r.o.rotation.y=0;turn.add(r.o);r.o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false}});X.play(r,'idle');r.mx?.update?.(old?.idle||.6);if(old)clean(old.o);if(first)setTimeout(()=>act('ready'),260);return true}
 const act=(k,ts=1)=>{if(S===me&&rig)X.play(rig,k,{once:true,ts})};
 function burst(c='#ffd98a',big=1){fx=0;pm.color=lin(c,1.2);wave.material.color=lin(c,1.3);sv.length=0;for(let i=0;i<SN;i++){const a=Math.random()*PI*2,r=.5+Math.random()*.5;sp.set([Math.cos(a)*r,FY+Math.random()*.4,Math.sin(a)*r],i*3);sv.push([Math.cos(a)*.5*Math.random(),(1.4+Math.random()*2.6)*big,Math.sin(a)*.5*Math.random()])}vy+=2.4*big;back=1}
 const focus=(v,z=1)=>{if(v!==view){view=v;ws=1}zN=z};
 function tick(dt){if(!o.el.isConnected)return end();t+=dt;fx+=dt;const U=window.nkLook?.U;if(U){U.cut.value=0;U.snow&&(U.snow.value=0);if(U.cam.value)U.cam.value.copy(cam.position)}
  if(!drag){vy*=Math.exp(-dt*3.2);yaw+=vy*dt;if(back&&fx>.9)yaw+=(home-yaw)*(1-Math.exp(-dt*2.2))}turn.rotation.y=yaw;if(mnt?.userData.horse)window.nkHorse.tick(mnt,dt);if(rig){rig.idle=(rig.idle||0)+dt;rig.mx.update(dt)}
  if(pet){X.petIdle(pet,dt,t)}const y1=mnt?.userData.y1;if(mnt&&!mnt.userData.car){mnt.position.y=y1+Math.sin(t*1.7)*.05;if(rig)rig.o.position.y=.42+Math.sin(t*1.7)*.05}else if(rig)rig.o.position.y=0;
  ring.rotation.z=t*.06;ring.material.opacity=.62+Math.sin(t*1.3)*.14;pool.material.opacity=.8+Math.sin(t*1.3)*.2;
  for(const f of fires){if(f.length<2){f[0].intensity=1.5+Math.sin(t*9.1)*.12+Math.sin(t*14.7)*.1;continue}const [q,x,z,i]=f,p=(t*(.8+i*.13)+i*.37)%1;q.position.set(x+Math.sin(t*3+i*2)*.07,1.62+p*(i<2?.32:.75),z);const s=(i<2?.8:.66)*(1-p*.75)+.12;q.scale.set(s,s*1.25,1);q.material.opacity=Math.min(1,p*5)*(1-p)}
  for(const [q,a] of flags){const b=q.geometry.attributes.position;for(let i=0;i<b.count;i++){const y=(1.45-a[i*3+1])/2.9;b.array[i*3+2]=Math.sin(t*1.2+y*4+a[i*3]*2)*.09*y}b.needsUpdate=true}
  for(let i=0;i<N;i++){ps[i*3+1]+=dt*(.06+(i%5)*.02);ps[i*3]+=Math.sin(t*.5+i)*dt*.05;if(ps[i*3+1]>5)ps[i*3+1]=0}dg.attributes.position.needsUpdate=true;
  if(fx<1.5){for(let i=0;i<SN;i++){const v=sv[i];if(!v)break;v[1]-=dt*1.7;for(let k=0;k<3;k++)sp[i*3+k]+=v[k]*dt}pg.attributes.position.needsUpdate=true;pm.opacity=Math.max(0,1-fx/1.4);const w=1+fx*3.2;wave.scale.set(w,w,1);wave.material.opacity=Math.max(0,.8-fx*1.1)}else if(pm.opacity){pm.opacity=0;wave.material.opacity=0}
  frame(dt)}
 /* the hero stands in the middle of the free part of the screen, whatever its shape */
 function frame(dt){const el=R.domElement,w=el.clientWidth||1,h=el.clientHeight||1;if(--rf<0||!rect){rf=5;const a=o.el.getBoundingClientRect(),b=el.getBoundingClientRect();if(a.width>40&&a.height>40)rect=[a.left-b.left+a.width/2,a.top-b.top+a.height/2,a.width,a.height]}const r=rect||[w/2,h/2,w,h],v=VIEW[view==='full'&&(mnt?.userData.car||mnt?.userData.horse)?'car':view],e=dt?1-Math.exp(-dt*5.5):1;vN[0]+=(v[0]-vN[0])*e;vN[1]+=(v[1]-vN[1])*e;zoom+=(zN*ws-zoom)*e;
  /* a narrow place shows a little more, so that shoulders and wings fit */
  const show=vN[1]*zoom*Math.max(1,.62*r[3]/r[2]),D=9.2,H=show*h/r[3];cam.aspect=w/h;cam.fov=2*Math.atan(H/2/D)*180/PI;const y=vN[0]+FY,tall=view==='full'?.5:.18;cam.position.set(Math.sin(t*.11)*.22,y+tall,D);cam.lookAt(0,y,0);cam.setViewOffset(w,h,w/2-r[0],h/2-r[1]-(o.lift?.()||0),w,h);cam.updateProjectionMatrix()}
 const dn=e=>{if(e.target.closest('button'))return;back=0;drag=[e.clientX,yaw,performance.now(),0];try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}},mv=e=>{if(!drag)return;const n=drag[1]+(e.clientX-drag[0])*.011;vy=(n-yaw)*22;yaw=n;drag[3]=Math.max(drag[3],Math.abs(e.clientX-drag[0]))},up=()=>{if(!drag)return;const tap=drag[3]<6&&performance.now()-drag[2]<350;drag=null;if(tap){vy=0;act(['cheer','yes','slash','ready'][Math.random()*4|0])}else vy=Math.max(-7,Math.min(7,vy))},wh=e=>{e.preventDefault();ws=Math.max(.45,Math.min(1.25,ws*(e.deltaY>0?1.1:.9)))};
 /* the page is written anew after every tap, so the hall is told its new place */
 const at=el=>{o.el=el;rf=0;el.addEventListener('pointerdown',dn);el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('wheel',wh,{passive:false})};at(o.el);
 function end(){if(S!==me)return;S=null;if(X.G()?.room===me)X.G().room=null;X.G()?.root.classList.remove('inBook');clean(rig?.o);clean(pet);clean(mnt);own.forEach(q=>q.dispose?.());key.shadow.map?.dispose();vw.dispose()}
 const me=S={sc,cam,tick,ex:1,sat:1.06,set,act,burst,focus,at,end,hero:()=>rig,face:()=>{home=.32;back=1},yaw:v=>{home=v;back=1;vy=0}};
 const G1=X.G();G1.room=me;G1.root.classList.add('inBook');frame(0);return me}

const line='#c99b52',ink='#0f1a22',cream='#f6ead0',mut='#b9b09c';
const css=`
#nkG.inBook :is(.gUi,.gOnl){visibility:hidden}#nkG.inBook .gToastW{top:auto;bottom:24px}
#nkG .gOv.bk{--ln:${line};background:linear-gradient(90deg,#0000 0 30%,#070d12a8 62%,#070d12cc),linear-gradient(#070d12b0,#0000 16%);backdrop-filter:none;padding:0;display:block;animation:hbIn .35s;color:${cream};font:500 15px/1.45 system-ui,-apple-system,sans-serif;touch-action:none}
@keyframes hbIn{from{opacity:0}}
#nkG .hbW{position:absolute;inset:0;padding:max(12px,env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left));display:grid;grid-template:auto minmax(0,1fr)/minmax(0,44fr) minmax(0,56fr);gap:12px 18px}
#nkG .hbW button{font-family:inherit;color:inherit;cursor:pointer}
#nkG .hbW :is(h2,h3,h4,.hbN,.hbD,.gB,.hbQ){font-family:Philosopher,Georgia,serif}
#nkG .hbW button:focus-visible{outline:3px solid #ffe3a0;outline-offset:2px}
/* top: the pages, the coins, the way out */
#nkG .hbT{grid-column:1/3;display:flex;align-items:center;gap:14px;min-width:0;border-bottom:1px solid #c99b5255;padding-bottom:8px}
#nkG .hbN{position:static;background:none;padding:0;color:inherit;flex:1;display:flex;justify-content:center;gap:4px;min-width:0}
#nkG .hbN button{position:relative;display:flex;align-items:center;gap:8px;min-height:48px;padding:4px 16px;background:none;border:0;border-radius:10px;font-size:18px;font-weight:700;color:#d8cdb4;transition:color .15s,background .15s}
#nkG .hbN img{width:34px;height:34px;object-fit:contain;filter:saturate(.7) brightness(.85);transition:.2s}
#nkG .hbN button:hover{background:#ffffff12;color:#fff}
#nkG .hbN .on{color:#ffe2a0}#nkG .hbN .on img{filter:drop-shadow(0 0 8px #ffb84a99);transform:scale(1.14)}
#nkG .hbN .on::after{content:'';position:absolute;left:12px;right:12px;bottom:-10px;height:3px;border-radius:3px;background:linear-gradient(90deg,#0000,#ffcf70 20% 80%,#0000);box-shadow:0 0 14px #ffb84a}
#nkG .hbQ{flex:none;display:flex;gap:16px;align-items:center;font-size:18px;font-weight:700}#nkG .hbQ span{white-space:nowrap}
#nkG .hbX{flex:none;width:46px;height:46px;border-radius:50%;border:1.5px solid var(--ln);background:#0f1a22cc;font-size:19px;line-height:1;padding:0}#nkG .hbX:hover{background:#7a2a20;border-color:#ffb49a}
/* left: the place of the hero */
#nkG .hbS{position:relative;min-width:0;min-height:0;cursor:grab;touch-action:none;user-select:none}#nkG .hbS:active{cursor:grabbing}
#nkG .hbSl{position:absolute;left:0;top:4px;display:grid;gap:12px}
#nkG .hbSl button{display:flex;align-items:center;gap:10px;padding:0;background:none;border:0;text-align:left}
#nkG .hbSl .bx{position:relative;width:74px;height:74px;flex:none;border-radius:12px;display:grid;place-items:center;padding:6px;font-size:28px}
#nkG .hbSl small{display:block;font:700 14px/1.2 Philosopher,Georgia,serif;color:#e9d9b4;text-shadow:0 1px 3px #000,0 0 8px #000;max-width:92px}
#nkG .hbSl button:hover .bx{transform:scale(1.05)}
#nkG .hbSl .em .bx{border:1.5px dashed #c99b5299;background:#0f1a2288;color:#d8b878}
#nkG .hbF{position:absolute;left:0;right:0;bottom:0;pointer-events:none}#nkG .hbF>*{pointer-events:auto}
#nkG .hbD{text-align:center;text-shadow:0 2px 10px #000,0 0 3px #000;margin-bottom:10px}#nkG .hbD b{display:block;font-size:31px;line-height:1.05;color:#fff3d6}#nkG .hbD small{font-size:16px;color:#ffd98a}
#nkG .hbSt{display:grid;grid-template-columns:repeat(4,1fr);background:linear-gradient(#13212be0,#0c151ce8);border:1px solid #c99b5277;border-radius:12px}
#nkG .hbSt>div{padding:8px 12px 10px;min-width:0}#nkG .hbSt>div+div{border-left:1px solid #c99b5233}#nkG .hbSt small{display:block;font-size:13px;color:${mut};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#nkG .hbSt b{font:700 21px/1.15 Philosopher,Georgia,serif;white-space:nowrap}#nkG .hbSt b em{font-style:normal;font-size:15px;color:#7fe08a;margin-left:5px}#nkG .hbSt b em.dn{color:#ff9d88}
#nkG .hbBar{display:block;height:4px;border-radius:3px;background:#ffffff1f;overflow:hidden;margin-top:5px}#nkG .hbBar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#d98a2b,#ffd57a)}
/* trying something on */
#nkG .hbTry{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;background:linear-gradient(#2a2114f2,#17120cf5);border:1.5px solid #ffcf70;box-shadow:0 0 30px #ffb84a44;animation:hbUp .25s}#nkG .hbTry>div{flex:1;min-width:0}#nkG .hbTry b{display:block;font:700 19px/1.15 Philosopher,Georgia,serif}#nkG .hbTry small{font-size:14px;color:#e4d3ac}
@keyframes hbUp{from{transform:translateY(14px);opacity:0}}
/* buttons */
#nkG .hbW .gB{background:linear-gradient(#ffdf93,#e3a53c);color:#2c1a06;border:0;border-radius:10px;box-shadow:inset 0 1px 0 #fff8,0 3px 0 #8a5a1c,0 8px 18px #0006;font-size:17px;font-weight:700;padding:9px 18px;min-height:46px;white-space:nowrap}#nkG .hbW .gB:hover{filter:brightness(1.07)}#nkG .hbW .gB:active{transform:translateY(2px);box-shadow:inset 0 1px 0 #fff8,0 1px 0 #8a5a1c}
#nkG .hbW .gB.s{background:#ffffff14;color:#f3e4c0;box-shadow:inset 0 0 0 1.5px #c99b52aa}#nkG .hbW .gB.s:hover{background:#ffffff24}
/* right: the page */
#nkG .hbP{min-width:0;min-height:0;display:flex;flex-direction:column;background:linear-gradient(160deg,#14222cf2,#0c151cf5);border:1px solid #c99b5288;border-radius:16px;box-shadow:0 20px 60px #0009,inset 0 0 0 4px #0c151c,inset 0 0 0 5px #c99b5230;overflow:hidden}
#nkG .hbH{flex:none;display:flex;align-items:center;gap:8px;padding:14px 18px 0}
#nkG .hbH button{padding:8px 16px;min-height:42px;border-radius:21px;background:#ffffff0f;border:1.5px solid #ffffff22;font:700 16px Philosopher,Georgia,serif;color:#e3d8c0}#nkG .hbH button:hover{background:#ffffff1f}#nkG .hbH .on{background:linear-gradient(#6b4a1f,#4a3214);border-color:#ffcf70;color:#ffeab8}
#nkG .hbB{flex:1;min-height:0;overflow:hidden auto;padding:16px 18px 20px;scrollbar-width:thin;scrollbar-color:#c99b5288 #0000;overscroll-behavior:contain;touch-action:pan-y}#nkG .hbB.go{animation:hbPg .28s ease-out}@keyframes hbPg{from{opacity:0;transform:translateX(16px)}}
#nkG .hbB h4{margin:20px 0 9px;font-size:19px;font-weight:700;color:#ffdc98;border:0;padding:0}#nkG .hbB h4:first-child{margin-top:0}
#nkG .hbB p{margin:0 0 12px;color:#ddd3bf;max-width:66ch}#nkG .hbB .nt{font-size:14px;color:${mut}}
/* a frame around a thing, in the color of its tier */
#nkG .hbW{--c-c:#b9b2a4;--c-r:#5ab8ff;--c-e:#c77dff;--c-l:#ffc64a;--c-m:#ff5a7a}#nkG .hbW .q-c{--q:var(--c-c)}#nkG .hbW .q-r{--q:var(--c-r)}#nkG .hbW .q-e{--q:var(--c-e)}#nkG .hbW .q-l{--q:var(--c-l)}#nkG .hbW .q-m{--q:var(--c-m)}
#nkG .hbW .bx{border:1.5px solid var(--q);background:radial-gradient(circle at 50% 108%,var(--q) -30%,#0000 74%),linear-gradient(#1d2d38,#101b23);box-shadow:inset 0 0 0 2px #0007,0 4px 12px #0005;transition:transform .12s}
#nkG .hbW .bx .itP{filter:drop-shadow(0 4px 5px #000a);position:relative}
/* the thing you look at */
#nkG .hbI{position:relative;display:grid;grid-template-columns:168px minmax(0,1fr);gap:18px;align-items:center;min-height:178px;padding:12px 18px 12px 12px;margin-bottom:14px;border-radius:14px;overflow:hidden;background:radial-gradient(circle at 90px 50%,color-mix(in srgb,var(--q) 38%,#0000),#0000 250px),linear-gradient(100deg,#1b2a35,#111c24);border:1px solid color-mix(in srgb,var(--q) 60%,#0000)}
#nkG .hbI .art{position:relative;height:154px;display:grid;place-items:center}#nkG .hbI .art::before{content:'';position:absolute;width:300px;height:300px;background:repeating-conic-gradient(var(--q) 0 9deg,#0000 9deg 22deg);opacity:.17;border-radius:50%;-webkit-mask:radial-gradient(#000 12%,#0000 66%);mask:radial-gradient(#000 12%,#0000 66%);animation:gRay 40s linear infinite}
#nkG .hbI .art .itP{position:relative;width:146px;height:146px;animation:hbFl 4s ease-in-out infinite;filter:drop-shadow(0 12px 10px #0009)}#nkG .hbI .art .dim{filter:brightness(0) drop-shadow(0 0 1px var(--q)) opacity(.8)}@keyframes hbFl{50%{transform:translateY(-6px)}}
#nkG .hbI .rr{display:block;font:700 14px Philosopher,Georgia,serif;color:var(--q)}#nkG .hbI h3{margin:1px 0 4px;font-size:27px;line-height:1.08;color:#fff5dc}#nkG .hbI p{margin:0;font-size:15px}#nkG .hbI .te{display:block;font-size:14px;color:#ffe0a0;margin-top:3px}#nkG .hbI .ac{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-top:10px}#nkG .hbI .ok{font-weight:700;color:#8be595}#nkG .hbI .no{font-size:14.5px;color:#ffcf9a}
/* weapons and armor as a road from wood to stars */
#nkG .hbG2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px}#nkG .hbR{min-width:0}#nkG .hbR h4{margin:0 0 8px;font-size:17px;display:flex;justify-content:space-between;gap:8px}#nkG .hbR h4 span{color:${mut};font-size:15px}
#nkG .hbRd{position:relative;display:grid;grid-template-columns:repeat(5,1fr);gap:8px}#nkG .hbRd::before{content:'';position:absolute;left:8%;right:8%;top:50%;height:3px;background:#c99b5266}
#nkG .hbRd .bx,#nkG .hbIt .bx{position:relative;aspect-ratio:1;min-width:0;padding:5px;border-radius:11px}#nkG .hbRd .bx:hover,#nkG .hbIt .bx:hover{transform:translateY(-3px)}
#nkG .hbW .bx.lk{margin:0;--q:#51606a;background:linear-gradient(#17242d,#0e181f)}#nkG .hbW .bx.lk .itP{filter:brightness(0) invert(.62) sepia(.25) opacity(.5)}
#nkG .hbW .bx.sel{outline:2.5px solid #fff3d0;outline-offset:2px}
#nkG .hbW .bx s{position:absolute;right:-5px;top:-6px;width:21px;height:21px;border-radius:50%;background:#2f8a43;color:#fff;font:900 12px/21px system-ui;text-align:center;text-decoration:none;box-shadow:0 0 0 2px #0f1a22}#nkG .hbW .bx u{position:absolute;right:6px;bottom:3px;font:800 14px system-ui;color:#fff;text-decoration:none;text-shadow:0 1px 2px #000,0 0 4px #000}#nkG .hbW .bx .nw{position:absolute;left:-4px;top:-7px;background:#d8432f;color:#fff;font:800 11px/1 system-ui;padding:4px 6px;border-radius:7px}
#nkG :is(.hbRd,.hbIt) .bx .itP{position:absolute;inset:5px;width:calc(100% - 10px);height:calc(100% - 10px)}#nkG .hbIt{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:10px}
#nkG .hbC{display:flex;flex-wrap:wrap;gap:4px 18px;margin:0 0 12px;border-bottom:1px solid #ffffff1c}#nkG .hbC button{position:relative;background:none;border:0;padding:8px 0 10px;min-height:42px;font:700 16px Philosopher,Georgia,serif;color:#cfc4ab}#nkG .hbC button u{text-decoration:none;font-weight:400;opacity:.75}#nkG .hbC .on{color:#ffe2a0}#nkG .hbC .on::after{content:'';position:absolute;left:0;right:0;bottom:-1px;height:3px;background:#ffcf70;border-radius:3px}
#nkG .hbFt{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}#nkG .hbW .tNote{color:${mut};font-size:14px;opacity:1}
/* costumes, clothes, hair: pictures of the real thing */
#nkG .hbK{display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:12px}
#nkG .hbK button{position:relative;display:flex;flex-direction:column;padding:0;border-radius:13px;overflow:hidden;border:1.5px solid color-mix(in srgb,var(--q,#8d8674) 65%,#0000);background:radial-gradient(circle at 50% 78%,color-mix(in srgb,var(--q,#7d8a92) 42%,#0000),#0000 68%),linear-gradient(#22333f,#111c24);text-align:left;transition:transform .14s,box-shadow .14s}
#nkG .hbK button:hover{transform:translateY(-3px);box-shadow:0 8px 20px #0008}
#nkG .hbK img{display:block;width:100%;height:150px;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 6px 6px #0008)}
#nkG .hbK span{display:block;padding:7px 10px 9px;background:#0b141bd9;border-top:1px solid color-mix(in srgb,var(--q,#8d8674) 45%,#0000);flex:1}#nkG .hbK b{display:block;font:700 16px/1.15 Philosopher,Georgia,serif;color:#fff3d8}#nkG .hbK small{display:block;font-size:13.5px;color:#d3c7ab;margin-top:2px}
#nkG .hbK .on{border-color:#ffd57a;box-shadow:0 0 0 2px #ffd57a,0 0 24px #ffb84a55}#nkG .hbK .on small{color:#8be595;font-weight:700}#nkG .hbK .try{border-color:#fff3d0;box-shadow:0 0 0 2px #fff3d0}
#nkG .hbK.sm{grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:10px}#nkG .hbK.sm img{height:92px;object-position:50% 50%}#nkG .hbK.sm b{font-size:14.5px}#nkG .hbK.sm span{padding:6px 8px 7px}#nkG .hbK.sm small{font-size:13px}
#nkG .hbK .sw{display:block;height:92px;background:none;border:0;padding:0}#nkG .hbK .sw i{display:block;width:54px;height:54px;margin:19px auto;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff9,#0000 42%),var(--hc);box-shadow:0 5px 12px #0008}#nkG .hbK .sw svg{display:block;width:46px;height:46px;margin:23px auto;stroke:#c9bfa8;fill:none;stroke-width:1.6}
#nkG .hbHc{display:flex;gap:12px;flex-wrap:wrap}#nkG .hbHc button{width:44px;height:44px;border-radius:50%;padding:0;border:0;background:radial-gradient(circle at 35% 28%,#fff8,#0000 42%),var(--hc);box-shadow:0 0 0 2px #0f1a22,0 0 0 3.5px #ffffff3a,0 5px 10px #0007}#nkG .hbHc .on{box-shadow:0 0 0 3px #0f1a22,0 0 0 6px #ffd57a,0 0 18px #ffb84a88}
/* the other pages: lessons, tests, awards, story */
#nkG .hbB :is(.gLes>div,.gLes>button,.gItems>*,.gCr div,.gPal>*,.gDeck button,.tcL,.ptC,.gTL){background:#ffffff0d;border:1px solid #ffffff1f;color:${cream};box-shadow:none;border-radius:12px;text-shadow:none}
#nkG .hbB .gLes{gap:8px}#nkG .hbB .gLes>div{padding:10px 14px}#nkG .hbB .gLes>button{padding:12px 14px;min-height:50px;font-size:16px;transition:background .12s}#nkG .hbB .gLes>button:hover{background:#ffcf7022;border-color:#ffcf70}#nkG .hbB .gLes .s{color:#ffcf5a;font-size:17px}
#nkG .hbB .gItems>*{padding:14px 12px;font-weight:700}#nkG .hbB .gItems small{color:#cfc4ab;font-weight:500;font-size:13.5px}#nkG .hbB .gCr div{padding:16px 10px}#nkG .hbB .gCr .on{border-color:#7fd3ff;background:radial-gradient(circle at 50% 25%,#4fb8ff40,#ffffff0d 70%)}
#nkG .hbB .gPal>*{padding:12px 8px}#nkG .hbB .gPal small,#nkG .hbB .gPal em{font-size:13px}#nkG .hbB .gPal .on{border-color:#ffcf70;background:#ffcf7022}#nkG .hbB .gPal .un{opacity:.8}#nkG .hbB [style*=opacity]{opacity:.8!important}#nkG .hbB small{opacity:.92}
#nkG .hbB .gDeck button.on{background:linear-gradient(#ffffff26,#ffffff10);border-color:var(--cc);box-shadow:0 0 0 1px var(--cc),0 0 16px color-mix(in srgb,var(--cc) 45%,#0000)}#nkG .hbB .gDeck b{font-size:13.5px}#nkG .hbB .gDeck small{font-size:12.5px}
#nkG .hbB .tcL{padding:14px;margin-bottom:16px}#nkG .hbB .tcL :is(h4,p,b,small,span){color:inherit}#nkG .hbB .tcL h4{color:#ffdc98!important;border:0!important}#nkG .hbB .tcI{background:#ffffff0f;color:${cream};border-color:#ffffff22}
#nkG .hbB .ptC{border:1.5px solid var(--p);background:linear-gradient(100deg,color-mix(in srgb,var(--p,#c99b52) 26%,#0000),#ffffff0a)}#nkG .hbB .ptC .tr{color:#ffe0a0}#nkG .hbB .ptC u{background:#ffffff22}
#nkG .hbB :is(input[type=text],input[type=date]){background:#0b141b;border:1.5px solid #c99b5288;color:${cream};color-scheme:dark}#nkG .hbB .gTL b{color:#ffdc98}
/* phones held upright: the hero above, the page below */
@media (max-width:760px){#nkG .gOv.bk{background:linear-gradient(#070d12b0,#0000 18%,#0000 40%,#070d12d0 62%)}
#nkG .hbW{grid-template:auto minmax(0,38fr) minmax(0,62fr)/minmax(0,1fr);gap:8px;padding:max(8px,env(safe-area-inset-top)) 10px max(8px,env(safe-area-inset-bottom))}#nkG .hbW.tx{grid-template-rows:auto 0 minmax(0,1fr);row-gap:4px}#nkG .hbW.tx .hbS{visibility:hidden}
#nkG .hbT{grid-column:1;flex-wrap:wrap;gap:4px 10px;padding-bottom:4px}#nkG .hbQ{order:1;flex:1;font-size:17px}#nkG .hbX{order:2;width:44px;height:44px}#nkG .hbN{order:3;flex:1 0 100%;gap:0;justify-content:space-between}#nkG .hbN button{flex:1 1 0;min-width:0;flex-direction:column;gap:0;padding:2px 0 4px;font-size:13px}#nkG .hbN img{width:30px;height:30px}#nkG .hbN .on::after{left:8px;right:8px;bottom:-5px}
#nkG .hbSl{gap:6px;top:0}#nkG .hbSl .bx{width:46px;height:46px;padding:4px;border-radius:10px;font-size:22px}#nkG .hbSl small{display:none}
#nkG .hbD{margin-bottom:5px}#nkG .hbD b{font-size:21px;display:inline;margin-right:7px}#nkG .hbD small{font-size:14px}#nkG .hbSt>div{padding:4px 8px 6px}#nkG .hbSt b{font-size:17px}#nkG .hbSt small{font-size:12px}#nkG .hbTry{padding:8px 10px;gap:8px}#nkG .hbTry b{font-size:17px}#nkG .hbTry small{font-size:13px}#nkG .hbTry .gB{padding:8px 12px;font-size:15px}
#nkG .hbH{padding:10px 10px 0;gap:6px}#nkG .hbH button{flex:1 1 auto;padding:6px 8px;font-size:15px}#nkG .hbB{padding:12px 12px 16px}
#nkG .hbI{grid-template-columns:104px minmax(0,1fr);gap:10px;min-height:0;padding:10px}#nkG .hbI .art{height:104px;align-self:start}#nkG .hbI .art .itP{width:98px;height:98px}#nkG .hbI h3{font-size:21px}#nkG .hbI p{font-size:14px}#nkG .hbG2{grid-template-columns:1fr;gap:12px}#nkG .hbIt{grid-template-columns:repeat(5,1fr);gap:8px}
#nkG .hbK{grid-template-columns:repeat(3,1fr);gap:8px}#nkG .hbK img{height:124px}#nkG .hbK.sm{grid-template-columns:repeat(4,1fr);gap:7px}#nkG .hbK.sm :is(img,.sw){height:76px}#nkG .hbK .sw i{margin:11px auto}#nkG .hbK .sw svg{margin:15px auto}#nkG .hbK.sm b{font-size:13px}#nkG .hbK b{font-size:14.5px}#nkG .hbK span{padding:5px 7px 7px}#nkG .hbK small{font-size:12.5px}}
/* phones turned sideways */
@media (max-height:520px) and (min-width:761px),(max-height:520px) and (orientation:landscape){#nkG .hbW{grid-template:auto minmax(0,1fr)/minmax(0,38fr) minmax(0,62fr);gap:6px 12px;padding-top:6px;padding-bottom:8px}#nkG .hbW.tx{grid-template-rows:auto minmax(0,1fr)}#nkG .hbW.tx .hbS{visibility:visible}#nkG .hbT{grid-column:1/3;flex-wrap:nowrap;padding-bottom:3px}#nkG .hbQ{order:0;flex:none;font-size:15px;gap:10px}#nkG .hbX{width:44px;height:44px;order:4}#nkG .hbN{order:0;flex:1}#nkG .hbN button{flex-direction:row;font-size:14px;min-height:44px;padding:2px 7px;gap:4px}#nkG .hbN img{width:24px;height:24px}#nkG .hbN .on::after{bottom:-5px}
#nkG .hbSl{gap:5px}#nkG .hbSl .bx{width:48px;height:48px;padding:4px;font-size:20px}#nkG .hbSl small{display:none}#nkG .hbSt{display:none}#nkG .hbD{margin:0}#nkG .hbD b{font-size:20px;display:inline;margin-right:6px}#nkG .hbD small{font-size:14px}
#nkG .hbH{padding:8px 12px 0}#nkG .hbH button{min-height:40px;padding:4px 14px;flex:none}#nkG .hbB{padding:10px 12px 14px}#nkG .hbI{grid-template-columns:104px minmax(0,1fr);min-height:0;padding:8px 12px 8px 8px;gap:12px}#nkG .hbI .art{height:100px}#nkG .hbI .art .itP{width:96px;height:96px}#nkG .hbI h3{font-size:21px}#nkG .hbG2{grid-template-columns:1fr 1fr}#nkG .hbTry{flex-wrap:wrap;padding:8px 10px;gap:6px}#nkG .hbTry>div{flex-basis:100%}#nkG .hbTry .gB{padding:6px 12px;font-size:15px;min-height:44px}}
@media (prefers-reduced-motion:reduce){#nkG .bk *{animation:none!important}}`;
window.nkBook={init(t,x){T=t;X=x;if(!document.getElementById('bkCss')){const s=document.createElement('style');s.id='bkCss';s.textContent=css;document.head.append(s)}return this},stage,photo,on:()=>S};
})();
