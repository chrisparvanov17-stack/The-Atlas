/* New Year in Звездното селце: a clock with twelve stars and a rack of twelve rockets. One right answer sends up one rocket,
   questions the player got wrong before come first, and the twelfth rocket earns the costume "Звездна полунощ".
   On from 28 December to 6 January; on New Year's Eve the village counts down to midnight on the player's own clock. */
(function(){
let T,X,NL,NS,W=null,POOL=[],eve=0,said='',cd=null;
const NEED=12,ID='newyear',lin=c=>new T.Color(c).convertSRGBToLinear();
/* a preview of a branch on Vercel always has the event, and ?midnight there starts 25 seconds before the New Year; the real site never does */
const PRE=/^the-atlas-(?!one\.).+\.vercel\.app$/.test(location.hostname);let off=0;
/* window.__ny (tests): true or false turns the event on or off, a number is the time to pretend it is */
const now=()=>new Date(typeof window.__ny==='number'?window.__ny:Date.now()+off);
const season=()=>{const f=window.__ny;if(f===true||f===false)return f;if(PRE)return true;const d=now(),m=d.getMonth(),n=d.getDate();return m===11&&n>=28||m===0&&n<=6};
const on=ld=>!!ld&&ld.id==='hub'&&season();
const year=()=>{const d=now();return d.getFullYear()+(d.getMonth()===11?1:0)};
const D=()=>{const g=X.g2();return g.ny||(g.ny={n:0})},own=()=>!!X.g2().heroes?.[ID],left=()=>Math.max(0,NEED-D().n);
const AT={x:-4.4,z:30.8,ry:.3};
/* ---------- fireworks: one draw call each, everything moves on the graphics card ---------- */
const COL=[['#ff5a7a','#ffd24a'],['#5ab8ff','#ffffff'],['#ffd65a','#ff8a3a'],['#7dffb0','#5ad8ff'],['#c77dff','#ff9ad8'],['#ffb03a','#fff0b8']];
const N=()=>[1,.75,.5,.32][X.q()]||.5,GEO={};
const VS=`uniform float t;uniform vec3 a;uniform vec3 b;uniform float R;uniform float yw;uniform float wil;uniform float px;attribute vec3 e;varying vec3 v;
void main(){float lag=e.y,k,al;vec3 q;
 if(t<0.){float u=clamp(1.+t-lag*.5,0.,1.);u=1.-(1.-u)*(1.-u);q=mix(a,b,u)+vec3(sin(e.x*40.+t*20.),0.,cos(e.x*50.))*.12*lag*3.;al=e.z>.86?(1.-lag*2.2)*step(.001,u):0.;v=vec3(e.x,0.,al);k=1.1;}
 else{float life=mix(1.9,3.3,wil)*(.75+e.x*.35),s=max(0.,t-lag*.45),o=1.-exp(-s*mix(2.6,1.7,wil));vec3 d=position;d.xz=mat2(cos(yw),-sin(yw),sin(yw),cos(yw))*d.xz;q=b+d*R*o;q.y-=s*s*mix(.9,1.9,wil);float f=clamp(1.-t/life,0.,1.);al=f*(1.-lag*1.7)*(.75+.25*sin(t*(14.+e.x*18.)+e.x*60.)*step(.6,t));v=vec3(e.x,smoothstep(0.,1.2,t),al);k=1.-lag;}
 vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=al<=0.?0.:clamp(px*k/max(1.,-m.z),2.,30.);}`;
const FS=`uniform vec3 c1;uniform vec3 c2;varying vec3 v;void main(){float d=length(gl_PointCoord-.5);if(d>.5||v.z<=0.)discard;float g=smoothstep(.5,0.,d);vec3 c=mix(c1,c2,step(.62,v.x)*.85+.15*v.y);gl_FragColor=vec4((c+vec3(.8)*smoothstep(.2,0.,d))*1.7,g*v.z);}`;
function shape(kind){const key=kind+N();if(GEO[key])return GEO[key];const P=[],n=Math.round(230*N()),put=(x,y,z)=>P.push([x,y,z]);
 if(kind==='star'||kind==='heart'||kind==='ring'){for(let i=0;i<n;i++){const u=i/n*Math.PI*2;
   if(kind==='heart')put(Math.pow(Math.sin(u),3)*.95,(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))/16,0);
   else if(kind==='star'){const s=u/(Math.PI*2)*10,j=Math.floor(s),f=s-j,p=q=>{const r=q%2?.42:1,w=q*Math.PI/5+Math.PI/2;return[Math.cos(w)*r,Math.sin(w)*r]},A=p(j),B=p(j+1);put(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,0)}
   else if(i%4)put(Math.cos(u),Math.sin(u)*.32,Math.sin(u)*.95);else{const y=1-2*(i/n),r=Math.sqrt(1-y*y);put(Math.cos(i*2.4)*r*.4,y*.4,Math.sin(i*2.4)*r*.4)}}}
 else if(/^\d+$/.test(kind)){const c=document.createElement('canvas');c.width=220;c.height=80;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.font='bold 84px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(kind,110,44,212);const m=g.getImageData(0,0,220,80).data,st=N()>.6?4:5;for(let y=0;y<80;y+=st)for(let x=0;x<220;x+=st)if(m[(y*220+x)*4+3]>120)put((x-110)/70,(40-y)/70,0)}
 else for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),w=i*2.39996,s=kind==='willow'?.75+Math.random()*.3:.92+Math.random()*.1;put(Math.cos(w)*r*s,y*s,Math.sin(w)*r*s)}
 const T3=/^\d+$/.test(kind)?1:N()>.4?4:3,pos=[],e=[];P.forEach(p=>{const r=Math.random(),z=Math.random();for(let k=0;k<T3;k++){pos.push(...p);e.push(r,k*.11,z)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('e',new T.Float32BufferAttribute(e,3));return GEO[key]=g}
/* o: from, to (points), k kind, c colors, R size, quiet */
function rocket(o){let f=POOL.find(p=>!p.on);const max=X.q()>1?5:9;if(!f&&POOL.length>=max){if(o.quiet)return;f=POOL.reduce((a,b)=>b.t>a.t?b:a)}if(!f){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:VS,fragmentShader:FS,uniforms:{t:{value:-1},a:{value:new T.Vector3()},b:{value:new T.Vector3()},R:{value:1},yw:{value:0},wil:{value:0},px:{value:300},c1:{value:new T.Color()},c2:{value:new T.Color()}}});f={o:new T.Points(shape('ball'),m)};f.o.frustumCulled=false;f.o.renderOrder=5;POOL.push(f)}
 const u=f.o.material.uniforms,c=o.c||COL[Math.random()*COL.length|0],to=o.to,me=X.me().position;f.on=1;f.t=-1;f.bang=0;f.q=o.quiet;f.o.geometry=shape(o.k||'ball');u.t.value=-1;u.a.value.set(...o.from);u.b.value.set(...to);u.R.value=o.R||9;u.yw.value=Math.atan2(me.x-to[0],me.z-to[2]);u.wil.value=o.k==='willow'?1:0;u.c1.value.copy(lin(c[0]));u.c2.value.copy(lin(c[1]));u.px.value=(X.root()?.clientHeight||700)*(X.q()>1?.65:.85)*(devicePixelRatio>1&&X.q()<1?1.5:1);
 X.view().scene.add(f.o);if(!o.quiet)X.snd('rocket')}
function sparksTick(dt){for(const f of POOL){if(!f.on)continue;f.t+=dt;f.o.material.uniforms.t.value=f.t;if(!f.bang&&f.t>=0){f.bang=1;if(!X.g2().mute||!f.q)X.snd(f.q?'boomfar':'boom')}if(f.t>3.6){f.on=0;f.o.parent?.remove(f.o)}}}
const clear=()=>{for(const f of POOL){f.on=0;f.o.parent?.remove(f.o)}};
/* ---------- a show: a list of rockets with their times; the sky darkens and the camera looks up while it plays ---------- */
let show=null;
function start(list,len,done){const m=X.me().position;show={list:list.slice().sort((a,b)=>a.t-b.t),t:0,len,done,p:[m.x,m.z]}}
/* a place in the sky in front of the camera: s to the side, h above the ground, d away */
function sky(s,h,d){const v=X.view(),m=X.me().position,fx=-Math.sin(v.yaw),fz=-Math.cos(v.yaw);return[m.x+fx*d-fz*s,m.y+h,m.z+fz*d+fx*s]}
const stand=()=>[AT.x,X.view().L.H(AT.x,AT.z)+2.4,AT.z],narrow=()=>(X.view().cam?.aspect||1)<.8;
const KINDS=['ball','willow','star','ball','ring','heart','ball','willow','star','ring','heart','ball'];
/* the n-th rocket: the player's own big one and two small friends */
function launch(n){const w=narrow()?.45:1,i=(n-1)%NEED,c=COL[i%COL.length],L=[{t:.1,k:KINDS[i],c,s:0,h:35,d:44,R:narrow()?9:15},{t:1.3,k:'ball',c:COL[(i+2)%6],s:-15*w,h:23,d:50,R:9},{t:1.9,k:'ball',c:COL[(i+4)%6],s:15*w,h:26,d:52,R:9}];start(L,5.6)}
function big(done){const w=narrow()?.45:1,L=[],few=X.q()>1,m=few?10:16;for(let i=0;i<m;i++)L.push({t:.2+i*(few?1:.62),k:KINDS[i%12],c:COL[i%6],s:((i*7)%5-2)*9*w,h:22+(i*5%4)*4,d:46+(i%3)*5,R:(narrow()?7:10)+(i%3)*2});L.push({t:10.6,k:String(year()),c:['#ffd24a','#fff0b8'],s:0,h:32,d:42,R:narrow()?7:13});for(let i=0;i<(few?2:4);i++)L.push({t:11.8+i*.3,k:'willow',c:COL[5],s:(few?i*2-1:i<2?i-2:i-1)*15*w,h:22+i%2*4,d:54,R:7});start(L,15.5,done)}
function showTick(L,dt){if(!show)return;const s=show;s.t+=dt;while(s.list.length&&s.list[0].t<=s.t){const r=s.list.shift(),to=sky(r.s,r.h,r.d);rocket({from:stand(),to,k:r.k,c:r.c,R:r.R})}
 if(s.t>=s.len){show=null;s.done?.()}}
/* 0..1: how much the camera looks up; walking away gives the camera back at once */
let up=0;function look(dt){const m=show&&X.me()?.position,go=show&&!X.view().busy&&Math.hypot(m.x-show.p[0],m.z-show.p[1])<1.2&&show.t<show.len-1;up+=((go?1:0)-up)*Math.min(1,dt*2.6);return up<.004?0:up}
/* ---------- the clock and the rack of rockets ---------- */
const starG=(r,d)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?r*.45:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
const mt=(c,e=0,r=.5,m=.2)=>new T.MeshStandardMaterial({color:lin(c),roughness:r,metalness:m,emissive:lin(c),emissiveIntensity:e,userData:{lin:1,nogr:1}});
const mesh=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;return o};
function build(L){const g=new T.Group(),wood=NS.gmat('#7a4a28','wood'),dark=NS.gmat('#4a2d1a','wood'),gold=mt('#e0a92e',.1,.3,.6),navy=mt('#1a2760',.12,.7,0),y=L.H(AT.x,AT.z);
 g.add(mesh(new T.BoxGeometry(5.2,.5,2.6),wood,0,.2,0),mesh(new T.BoxGeometry(5.5,.12,2.9),dark,0,.5,0));for(const s of[-1,1]){g.add(mesh(new T.CylinderGeometry(.16,.2,5.6,10),wood,s*1.95,2.9,-.8),mesh(new T.SphereGeometry(.26,14,10),gold,s*1.95,5.8,-.8))}
 g.add(mesh(new T.BoxGeometry(4.3,.22,.24),dark,0,2.05,-.8));
 /* the face, twelve stars and two hands */
 const c=new T.Group();c.position.set(0,4.05,-.72);g.add(c);c.add(mesh(new T.CylinderGeometry(1.86,1.86,.3,48),gold,0,0,-.12,Math.PI/2),mesh(new T.CylinderGeometry(1.7,1.7,.32,48),navy,0,0,-.1,Math.PI/2));
 W.off=mt('#6a78b0',.12);W.lit=mt('#ffd24a',1.7);const sg=starG(.21,.08);W.st=Array.from({length:NEED},(_,i)=>{const a=(i+1)/12*Math.PI*2,o=mesh(sg,W.off,Math.sin(a)*1.36,Math.cos(a)*1.36,.12);c.add(o);return o});
 const hand=(l,w)=>{const p=new T.Group();p.position.z=.14;p.add(mesh(new T.BoxGeometry(w,l,.05),gold,0,l/2-.08,0));c.add(p);return p};W.hh=hand(.72,.13);W.mh=hand(1.02,.08);c.add(mesh(new T.SphereGeometry(.12,12,10),gold,0,0,.18));
 /* twelve rockets, two rows of six */
 const cs=['#e0405a','#3a7af0','#f0b030','#2fae6a','#9a5ae0','#ff8a3a'],bg=new T.CylinderGeometry(.13,.13,.62,12),ng=new T.ConeGeometry(.17,.3,12),pg=new T.CylinderGeometry(.025,.025,.7,6),cr=cs.map(q=>mt(q,.18));W.rk=Array.from({length:NEED},(_,i)=>{const o=new T.Group();o.add(mesh(bg,cr[i%6],0,.75,0),mesh(ng,gold,0,1.2,0),mesh(pg,dark,0,.2,.1));o.position.set((i%6-2.5)*.72,.62,i<6?.0:.72);g.add(o);return o});
 for(const z of[.0,.72])g.add(mesh(new T.BoxGeometry(4.5,.22,.42),wood,0,.72,z));
 g.position.set(AT.x,y,AT.z);g.rotation.y=AT.ry;L.group.add(g);L.col.push({x:AT.x,z:AT.z,r:2.4});W.g=g;W.y=y;W.shown=Math.min(NEED,D().n);sign(L);draw()}
function sign(L){if(W.lb)L.group.remove(W.lb);const n=D().n,lb=W.lb=X.label('🎆 Полунощ в селцето',own()?`Пуснати ракети: ${n}`:`Ракети: ${n} от ${NEED}`,'#ffe27a');lb.position.set(AT.x,W.y+7.4,AT.z);lb.scale.multiplyScalar(.75);L.group.add(lb)}
/* after the twelfth the rack fills again, for fun */
const shown=()=>{const n=D().n;return n<=NEED?n:(n-1)%NEED+1};
function draw(){const n=shown();W.st.forEach((o,i)=>o.material=i<n?W.lit:W.off);W.rk.forEach((o,i)=>o.visible=i>=n);W.to=n}
/* ---------- one rocket, one question ---------- */
function next(){const Q=W.Q||(W.Q=(()=>{const q=X.any();return q.filter(X.missed).concat(q.filter(x=>!X.missed(x)))})());return Q.length?Q[(W.qi=(W.qi||0)+1,W.qi-1)%Q.length]:null}
function act(L){if(!W||show)return;if(!D().hi)return hello(L);ask(L)}
function hello(L){X.talk('🎆','Полунощ в селцето',[`Дванадесет звезди, дванадесет ракети! Всеки верен отговор изстрелва една ракета в небето.`,`Първо идват въпросите, на които си сгрешил${X.boy()?'':'а'} преди. Така ги научаваш за Нова година.`,own()?'Костюмът „Звездна полунощ“ вече е твой, но ракети има за всички!':`Запали и дванадесетте звезди до 6 януари и костюмът „Звездна полунощ“ е твой.`],null,[['🎆 Първата ракета',()=>{D().hi=1;X.save();ask(L)}],['После',()=>{}]])}
function ask(L){X.quiz({ico:'🎆',t:own()?'Още една ракета':`Ракета ${D().n+1} от ${NEED}`,p:'Верен отговор я изстрелва',c:'#2a3a9a',need:1,win:'Изстреляй!',next,done:ok=>{if(ok&&X.live(L)&&W)fire(L)}})}
function fire(L){const d=D(),won=d.n<NEED&&d.n+1>=NEED&&!own();const n=++d.n;if(won)X.g2().heroes[ID]=1;X.save();draw();sign(L);const m=X.me(),v=X.view();m.rotation.y=Math.atan2(AT.x-m.position.x,AT.z-m.position.z);v.yaw=m.rotation.y+Math.PI;X.gain(6,d.n<=NEED?8:0,m.position);X.cheer();
 if(won)big(()=>prize(L));else{launch(d.n);if(!own())setTimeout(()=>{if(X.live(L)&&W)X.toast(n===NEED-1?'🎆 Още една звезда до полунощ!':`🎆 ${n} от ${NEED}. Още ${NEED-n} до костюма!`,2600)},2600)}}
function prize(L){if(!X.live(L))return;X.snd('win');X.card({ico:'✨',t:'Дванадесет звезди!',c:'#2a3a9a',html:`<div class="nyP">${X.uipic('hero',ID)}</div><h2 style="margin:6px 0 2px">„Звездна полунощ“</h2><p class="lfS">Спечели го с дванадесет верни отговора. Остава твой завинаги, в чантата: 🎭 Готов костюм.</p><div class="nyB"><button type="button" class="gB" data-w="1">✨ Облечи го</button><button type="button" class="gB s" data-w="0">После</button></div>`,on(b,close){b.querySelectorAll('[data-w]').forEach(q=>q.onclick=()=>{close();if(q.dataset.w==='1')X.dress(ID)})}})}
const info=()=>X.toast(season()?`🎆 Спечели го: пусни ${NEED} ракети при часовника в Звездното селце, по една за верен отговор. Имаш ${D().n}.`:'🎆 Този костюм се печели около Нова година.',5200);
/* ---------- midnight on New Year's Eve ---------- */
function midnight(L){const d=now(),m=d.getMonth(),n=d.getDate(),h=d.getHours(),hub=!!W,night=m===11&&n===31&&h>=18||m===0&&n===1&&h<6;
 if(m===11&&n===31&&h===23&&d.getMinutes()>=50&&said!=='ten'&&!hub){said='ten';X.toast('🎆 Наближава полунощ! Върни се в Звездното селце за голямата заря.',6000)}
 if(!hub)return night;
 if(m===11&&n===31&&h===23&&d.getMinutes()===59&&d.getSeconds()>=50){const s=60-d.getSeconds();if(cd!==s){cd=s;hud(s);X.snd('tick')}}
 else if(cd!=null){cd=null;hud('');if(m===0&&n===1&&h===0){hud(`Честита ${year()}!`,1);setTimeout(()=>hud(''),9000);X.snd('chime');if(!X.busy())X.cheer();big()}}
 return night}
function hud(t,w){let e=X.root()?.querySelector('.nyC');if(!t){e?.remove();return}if(!e){e=document.createElement('div');e.className='nyC';X.root()?.append(e)}e.classList.toggle('w',!!w);e.textContent=t}
/* ---------- hooks for the game ---------- */
function spawn(L){W=null;show=null;up=0;cd=null;clear();hud('');window.nkSky.eve(0);if(PRE&&!off&&/[?&]midnight/.test(location.search))off=new Date(new Date().getFullYear(),11,31,23,59,35).getTime()-Date.now();if(!on(L.ld))return;W={amb:3,Q:null};build(L);
 if(!X.nb()&&said!=='hi'&&!own()){said='hi';setTimeout(()=>{if(X.live(L)&&W&&!X.busy())X.toast(`🎆 Нова година идва! При часовника те чакат ${left()} ракети и нов костюм.`,4800)},12500)}}
function tick(L,dt){if(!L||!season()){if(eve){eve=0;window.nkSky.eve(0)}return}const nt=midnight(L);
 if(!W||!W.g||!on(L.ld)){return}showTick(L,dt);sparksTick(dt);
 W.shown+=(W.to-W.shown)*Math.min(1,dt*1.6);W.hh.rotation.z=-W.shown/12*Math.PI*2;W.mh.rotation.z=-W.shown*Math.PI*2;W.lb.visible=!show;W.lit.emissiveIntensity=1.5+.4*Math.sin(X.view().t*2.4);
 eve+=((show||nt?1:0)-eve)*Math.min(1,dt*1.6);if(eve<.004)eve=0;window.nkSky.eve(eve);
 /* a few quiet ones over the roofs after dark, never while a question is open */
 if(!show&&!X.busy()&&window.nkSky.night()>.45&&(W.amb-=dt)<0){W.amb=nt?1.2+Math.random()*1.6:2.6+Math.random()*3.4;const a=Math.random()*6.283,r=14+Math.random()*26,x=Math.cos(a)*r,z=-24+Math.sin(a)*r;rocket({from:[x,2,z],to:[x+4,24+Math.random()*12,z],k:['ball','ball','willow','ring','star'][Math.random()*5|0],R:8+Math.random()*5,quiet:1})}}
const near=(L,p,chk)=>{if(W?.g&&!show)chk(Math.hypot(p.x-AT.x,p.z-AT.z)-4.6,{kind:'ny'})};
const word=()=>own()?'🎆 Пусни още една ракета':`🎆 Пусни ракета ${D().n+1} от ${NEED}`;
const mission=()=>season()&&!own()?{txt:left()===1?'Пусни последната ракета':`Пусни още ${left()} ракети при часовника`,hint:'✨ Звездното селце',cat:'🎆 Нова година',ico:'🎆',land:'hub',kind:'ny',rew:'Костюм „Звездна полунощ“',prog:[D().n,NEED]}:null;
const CSS=`#nkG .nyC{position:absolute;left:50%;top:26%;transform:translate(-50%,-50%);z-index:9;color:#ffe9a8;font:700 120px Philosopher,Georgia,serif;text-shadow:0 4px 22px #0a1030,0 0 34px #ffb02088;pointer-events:none;white-space:nowrap}#nkG .nyC.w{font-size:min(64px,10vw)}#nkG .nyP{display:grid;place-items:center}#nkG .nyP img{height:min(250px,38vh);width:auto}#nkG .nyB{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}`;
window.nkNewYear={init(a,x){T=a;X=x;NL=window.nkLook;NS=window.nkScenery;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);return this},ID,season,on,spawn,tick,near,word,act,look,info,mission,at:AT,tag:()=>season()?`🎆 ${Math.min(NEED,D().n)} / ${NEED}`:'🎆 За Нова година',see:()=>own()||season(),map:em=>{if(W)em({x:AT.x,z:AT.z},'🎆')},_fire:L=>fire(L),_big:()=>big(),_launch:launch,_t:()=>({W,show,POOL,eve})};
})();
