/* Game 2: adventures between the lessons. One lesson in four quests: after a rune come three that are only a game (running, searching,
   sneaking, building) and nothing in them asks a question. window.nkTrail, `TQ` in nikol-game.js.
   A villager gives the quest, it is done in the same land and it ends on the spot with coins. The next rune becomes the mission
   after the three; a school test (📅) always goes first, and no lesson is ever locked.
   Q[land] = the quests in order: after = the lesson whose rune opens it, by = who gives it, kind = the game (GAMES below).
   Saved in g2.trail = {d:{quest id: day}}. A quest that is left half done is offered again. */
(()=>{'use strict';
let T,X,R=null,tm=0;
const VAL='Капитан Вълчо',LORA='Картографката Лора',NEVA='Геоложката Нева',DIMO='Морякът Димо';
const Q={geo:[
{id:'g1',after:'g14',by:VAL,ico:'🏮',kind:'rings',n:'Пътят към фара',say:['Всяка вечер някой е тичал до фара, за да запали лампата. Пътят още свети, но слабо.','Тичай от светлина на светлина, преди да угаснат!'],go:'Тичай през светлините',end:'Стигна навреме! Фарът те видя.',sec:40,pts:[[-40,3],[-38,-14],[-20,-20],[0,-26],[14,-42],[24,-64],[42,-74],[62,-82],[80,-92],[94,-88]]},
{id:'g2',after:'g14',by:LORA,ico:'📄',kind:'chase',n:'Листата на вятъра',say:['Ох! Вятърът грабна пет листа от моята карта.','Те бягат, щом ги приближиш. Гони ги и ги хвани!'],go:'Хвани листата на Лора',end:'Петте листа са тук. Картата пак е цяла!',num:5},
{id:'g3',after:'g14',by:NEVA,ico:'🐐',kind:'steps',n:'Изгубеното козле',say:['Козлето ми тръгна само нанякъде и не се върна.','Оставило е следи в тревата. Върви по тях, моля те.'],go:'Следвай стъпките в тревата',go2:'Заведи козлето при Нева',end:'Ето те и теб, пакостнико! Благодаря ти!',pts:[[-2,-34],[12,-48],[8,-68],[-10,-80],[-30,-84],[-44,-72]]},
{id:'g4',after:'g15',by:DIMO,ico:'🧭',kind:'warm',n:'Лудият компас',say:['Някъде тук съм заровил сандък, а картата падна в морето.','Вземи моя компас. Той трепери все по-силно, колкото повече наближаваш!'],go:'Намери заровения сандък',end:'Сандъкът е тук! Половината е твоя.',at:[-88,-44]},
{id:'g5',after:'g15',by:VAL,ico:'🔥',kind:'fires',n:'Пет огъня',say:['Когато петте огнища по хълма горят заедно, корабите виждат брега.','Запали ги всичките, преди първото да угасне!'],go:'Запали петте огнища',end:'Петте огъня горят! Нощта вече не е толкова голяма.',sec:44,pts:[[-60,-14],[-78,2],[-96,-14],[-92,-38],[-70,-48]]},
{id:'g6',after:'g15',by:LORA,ico:'🌫️',kind:'sneak',n:'Сивите пазачи',say:['Три сиви сенки ми взеха лампата и я пазят на поляната.','Те виждат само това, което е пред тях. Мини зад гърба им и я вземи!'],go:'Вземи лампата зад гърба на пазачите',go2:'Измъкни се от поляната с лампата',end:'Лампата свети пак! Изобщо не те усетиха.',at:[-62,48]},
{id:'g7',after:'g16',by:DIMO,ico:'⛵',kind:'build',n:'Лодката на Димо',say:['Стига съм ходил пеша. Ще си направя лодка!','Донеси ми дъски от купчините наоколо, една по една. Аз ще кова.'],go:'Вземи дъска от купчината',go2:'Занеси дъската при лодката',end:'Лодката е готова и остава на брега. Построихме я заедно!',num:4},
{id:'g8',after:'g16',by:NEVA,ico:'🏁',kind:'rival',n:'Надбягване с козлето',say:['Козлето порасна и вече си мисли, че е най-бързото на целия бряг.','Стигни до знамето преди него!'],go:'Стигни до знамето преди козлето',end:'Победа! Козлето се прави, че не е искало да печели.',pts:[[-14,-30],[-4,-52],[-18,-74],[-34,-90],[-56,-96],[-76,-88],[-92,-72]]},
{id:'g9',after:'g16',by:DIMO,ico:'🍾',kind:'find',n:'Писма в бутилки',say:['Брат ми пише от Америка, но пощата му е морето.','Четири бутилки са изхвърлени на брега. Намери ги по блясъка!'],go:'Намери бутилките по брега',end:'Четири писма! Тази вечер ще му отговоря. И тази моряшка блуза е за теб.',num:4,gift:'top:stripes',
 notes:['„Братко, тук е нощ и те виждам само насън.“','„Видях кит! Беше по-голям от кораба ни.“','„Още пазя твоя компас. Още сочи към вкъщи.“','„Запази ми място до огъня. Тръгвам към теб.“']}]};
const st=()=>{const g=X.g2();return g.trail||(g.trail={d:{}})};
const list=id=>(Q[id]||[]).filter(q=>!st().d[q.id]&&X.won(q.after)),land=id=>!!Q[id];
const H=(x,z)=>X.view().L.H(x,z),me=()=>X.me().position,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

/* ---------- the mission ---------- */
const ask=(id,q)=>({txt:`Поговори с ${q.by.replace('Морякът','моряка')}`,hint:`${q.ico} ${q.n}`,why:`Приключение: ${q.n}`,land:id,kind:'npc',key:'trail',nm:q.by});
function goal(g){const L=X.view().L;if(R&&R.L===L)return {txt:R.txt+(R.max>1?` (${R.n}/${R.max})`:''),hint:`${R.q.ico} ${R.q.n}`,why:R.q.n,land:L.id,kind:'trail'};
 if(g?.kind!=='shrine'||!Q[g.land]||/^📅/.test(g.hint||''))return null;const q=list(g.land)[0];return q?ask(g.land,q):null}
/* when all runes are taken the adventures still wait */
function free(){for(const id in Q){const q=list(id)[0];if(q)return ask(id,q)}return null}
const pos=()=>{const p=R?.pos?.();return p?{x:p.x,z:p.z}:null};
/* true when this person had something to say about an adventure */
function person(n){const L=X.view().L;if(R&&R.q.by===n.nm){if(!R.home)X.talk(n.ico,n.nm,[R.q.say[1]],null,[['Продължавам',()=>{}],['Отказвам се',()=>stop()]]);return true}
 if(R)return false;const q=list(L.id).find(q=>q.by===n.nm);if(!q)return false;offer(q,n,q.say);return true}
function offer(q,n,lines){X.talk(n.ico,n.nm,lines,null,[[`${q.ico} Да вървим!`,()=>start(q,n)],['По-късно',()=>{}]])}

/* ---------- small things to see ---------- */
const EMB=c=>new T.MeshBasicMaterial({color:new T.Color(c).convertSRGBToLinear(),fog:false});
const mat=(c,o)=>window.nkScenery.gmat(c,'plain',o),wood=c=>window.nkScenery.gmat(c||'#7a5432','wood');
const put=(o,x,z,y=0,ry=0)=>{o.position.set(x,H(x,z)+y,z);o.rotation.y=ry;R.g.add(o);return o};
/* the nearest dry and open place to a wanted one */
function spot(L,x,z,r=2.2){for(let d=0;d<46;d+=2)for(let i=0,n=d?12:1;i<n;i++){const a=i/n*Math.PI*2+d,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(L.H(px,pz)<-.4||L.col.some(c=>Math.hypot(px-c.x,pz-c.z)<c.r+r)||L.shrines.some(s=>Math.hypot(px-s.x,pz-s.z)<9))continue;return {x:px,z:pz}}return {x,z}}
/* the water's edge in a direction from the middle of the land */
function shore(L,a){for(let d=230;d>60;d-=1.5){const x=Math.cos(a)*d,z=Math.sin(a)*d;if(L.H(x,z)>-.75)return spot(L,Math.cos(a)*(d-1.5),Math.sin(a)*(d-1.5),1.2)}return spot(L,Math.cos(a)*150,Math.sin(a)*150)}
function light(c,z,y=1.6){const g=new T.Group(),a=X.glow(c,z),b=X.glow('#fff3d6',z*.34);a.position.y=b.position.y=y;g.add(a,b);g.userData={a,b};return g}
function hud(){let e=X.root().querySelector('.trB');if(!R){e?.remove();return}if(!e){e=document.createElement('div');e.className='lfRace trB';X.root().append(e)}const k=R.left!=null?Math.max(0,R.left/R.q.sec):null,h=`<small>${R.q.ico} ${X.esc(R.q.n)}</small><p>${R.txt}${R.max>1?` · ${R.n} от ${R.max}`:''}</p>${k!=null||R.heat!=null?'<i class="trT"><u></u></i>':''}<button type="button" aria-label="Откажи се">✕</button>`;
 if(R.hh!==h){R.hh=h;e.innerHTML=h;e.querySelector('button').onclick=()=>stop()}const u=e.querySelector('u');if(u){const v=k??R.heat;u.style.width=v*100+'%';u.style.background=k!=null?(v<.25?'#ff6a4a':'#ffcf7a'):`hsl(${210-v*200},85%,60%)`}}
const count=(n,p)=>{R.n=n;X.snd('coin');X.sparks({x:p.x,y:H(p.x,p.z)+1.6,z:p.z},'#ffd65a',16,5);X.goal();hud()};
const say2=t=>{R.txt=t;X.goal();hud()};

/* ---------- the games. make() prepares, tick(dt) plays; end(true) or end(false) finishes ---------- */
const ring=(()=>{let g=null;return()=>{if(!g)g=new T.TorusGeometry(1.7,.09,8,36);return new T.Mesh(g,EMB('#ffc76a'))}})();
const GAMES={
rings(q,L){const P=q.pts.map(([x,z])=>spot(L,x,z,2.4));R.max=P.length;R.left=q.sec;R.o=P.map((p,i)=>{const b=P[i+1]||P[i-1],o=put(ring(),p.x,p.z,1.9,Math.atan2(b.x-p.x,b.z-p.z)),l=X.glow('#ffb34a',5);o.add(l);return Object.assign(o,{p})});
 const look=()=>R.o.forEach((o,i)=>{o.visible=i>=R.n&&i<R.n+3;o.scale.setScalar(i===R.n?1.15:.75)});look();R.pos=()=>P[R.n];
 R.tick=()=>{R.o[R.n].rotation.z+=.02;if(dist(me(),P[R.n])<2.8){const p=P[R.n];count(R.n+1,p);if(R.n>=P.length)return end(true);look()}}},
chase(q,L){R.max=q.num;const c=R.from,A=[];for(let i=0;i<q.num;i++){const a=i/q.num*6.28+.6,p=spot(L,c.x+Math.cos(a)*22,c.z+Math.sin(a)*22,1),o=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(.9,1.15,4,1),new T.MeshStandardMaterial({color:new T.Color('#efe2c2').convertSRGBToLinear(),roughness:.9,side:T.DoubleSide}));const v=m.geometry.attributes.position;for(let k=0;k<v.count;k++)v.setZ(k,Math.sin(v.getX(k)*3.4)*.16);m.geometry.computeVertexNormals();o.add(m);const l=X.glow('#ffd890',2.4);l.material.opacity=.5;o.add(l);put(o,p.x,p.z,1.2);A.push({o,m,x:p.x,z:p.z,hx:p.x,hz:p.z,a,tired:0,ph:i})}
 R.pos=()=>A.slice().sort((a,b)=>dist(a,me())-dist(b,me()))[0];
 /* a sheet flies off when somebody comes near, and gets tired after a while */
 R.tick=dt=>{const p=me();for(const s of A.slice()){s.ph+=dt;const d=dist(s,p);if(d<1.9){R.g.remove(s.o);A.splice(A.indexOf(s),1);count(R.n+1,s);if(!A.length)return end(true);continue}
  if(d<9&&s.tired<3.2){s.tired+=dt;const w=Math.sin(s.ph*2.3)*.7,a=Math.atan2(s.x-p.x,s.z-p.z)+w,v=d<4.5?8.6:5.4,x=s.x+Math.sin(a)*v*dt,z=s.z+Math.cos(a)*v*dt;if(L.H(x,z)>-.6&&Math.hypot(x-s.hx,z-s.hz)<34&&!L.col.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.5)){s.x=x;s.z=z}}else if(d>12)s.tired=Math.max(0,s.tired-dt*.4);
  s.o.position.set(s.x,H(s.x,s.z)+1.15+Math.sin(s.ph*3)*.25,s.z);s.m.rotation.set(Math.sin(s.ph*2.2)*.6,s.ph*1.4,Math.cos(s.ph*1.7)*.5)}}},
steps(q,L){const P=q.pts.map(([x,z])=>spot(L,x,z,1.6)),geo=new T.CircleGeometry(.15,10),m=new T.MeshBasicMaterial({color:new T.Color('#1a120a').convertSRGBToLinear(),transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});geo.rotateX(-Math.PI/2);
 const at=[R.from,...P],T0=[];/* a line of small hoof prints from place to place */for(let i=1;i<at.length;i++){const a=at[i-1],b=at[i],n=Math.floor(dist(a,b)/1.25),g=new T.Group(),dx=(b.x-a.x)/n,dz=(b.z-a.z)/n,l=Math.hypot(dx,dz);for(let k=1;k<n;k++){const w=Math.sin(k/n*Math.PI*2)*1.6,s=k%2?.24:-.24,x=a.x+dx*k-dz/l*(s+w),z=a.z+dz*k+dx/l*(s+w);if(L.H(x,z)<-.8)continue;const f=new T.Mesh(geo,m);f.position.set(x,L.H(x,z)+.07,z);f.scale.set(1,1,1.7);f.rotation.y=Math.atan2(dx,dz);f.renderOrder=2;g.add(f)}g.visible=i===1;R.g.add(g);T0.push(g)}
 const l=P[P.length-1],k=goat(l.x,l.z);let i=0,with0=0;const mk=light('#ffd890',2.2,.7);put(mk,P[0].x,P[0].z);
 R.pos=()=>with0?X.view().L.npcs.find(n=>n.nm===q.by):null;R.home=0;
 R.tick=dt=>{const p=me();if(!with0){k.step(dt,null);if(i<P.length-1&&dist(p,P[i])<7){i++;T0[i].visible=true;X.snd('open');put(mk,P[i].x,P[i].z)}if(dist(p,k)<3.4){with0=1;mk.visible=false;X.emo('❤️',k.o.position);X.snd('win');say2(q.go2)}return}
  k.step(dt,dist(p,k)>2.8?p:null,Math.min(10.5,2+dist(p,k)*1.4));const n=R.pos();if(n&&dist(p,n)<5&&dist(k,n)<12)end(true)}},
warm(q,L){const NEAR=44,s=spot(L,q.at[0]+(Math.random()-.5)*46,q.at[1]+(Math.random()-.5)*46,2.4);R.heat=0;R.s=s;let hold=0,beat=0,said=0;
 /* the search begins at the edge of the field, so the needle has something to say */
 R.pos=()=>{const c={x:q.at[0],z:q.at[1]};return dist(me(),c)>NEAR?c:null};
 R.tick=dt=>{const d=dist(me(),s);R.heat=Math.max(.03,Math.min(1,1-(d-2)/72));hud();beat-=dt;const near=dist(me(),{x:q.at[0],z:q.at[1]})<NEAR;if(near&&!said){said=1;say2('Следи компаса: червено е близо')}
  if(near&&beat<0){beat=.18+Math.min(1.6,d*.035);X.snd('tick');const p=me();X.sparks({x:p.x+(s.x-p.x)/Math.max(1,d)*.2,y:p.y+1.3,z:p.z},R.heat>.8?'#ff7a4a':R.heat>.5?'#ffd65a':'#8ac8ff',R.heat>.8?5:2,2)}
  if(d<2.6){hold+=dt;if(hold>.5){const c=X.kit('chest',3.6);if(c){put(c,s.x+1.6,s.z);setTimeout(()=>c.userData.open?.(),250)}X.sparks({x:s.x+1.6,y:H(s.x,s.z)+1.3,z:s.z},'#ffd65a',30,7);return end(true,2600)}}else hold=0}},
fires(q,L){const P=q.pts.map(([x,z])=>spot(L,x,z,2));R.max=P.length;const b=()=>{const B=window.nkLook.builder();for(let i=0;i<8;i++){const a=i/8*6.28;B.box(.55,.42,.42,NLs(),Math.cos(a)*1.05,.18,Math.sin(a)*1.05,0,-a,0)}for(const a of[.3,1.4,2.5])B.log(.12,1.7,0,.34,0,Math.PI/2-.16,a,0,wood('#4a3018'));return B.done()};
 const F=P.map(p=>{const o=put(b(),p.x,p.z),l=light('#ff8a2a',4.6,1.3),e=X.glow('#8a7a5a',1.6);l.visible=false;e.position.y=1;e.material.opacity=.5;o.add(l,e);return {p,x:p.x,z:p.z,l,e,on:0}});
 R.pos=()=>F.filter(f=>!f.on).sort((a,b)=>dist(a,me())-dist(b,me()))[0];
 R.tick=()=>{for(const f of F){if(f.on){f.l.userData.a.scale.setScalar(4.4+Math.sin(tm*9+f.x)*.5);continue}if(dist(me(),f)<2.7){f.on=1;f.l.visible=true;f.e.visible=false;X.swing();if(R.left==null)R.left=q.sec;count(R.n+1,f);if(R.n>=F.length)return end(true,900)}}}},
sneak(q,L){const c=spot(L,q.at[0],q.at[1],5),lamp=light('#ffcf7a',3.2,1.1);put(lamp,c.x,c.z);let got=0,seen=0,out=null;
 const con=new T.RingGeometry(.4,9,16,6,-.44,.88);con.rotateX(-Math.PI/2);con.rotateY(-Math.PI/2);/* it opens toward +z, the way a person looks */
 const W=[0,1,2].map(i=>{const g=new T.Group(),f=new T.Mesh(con.clone(),new T.MeshBasicMaterial({color:'#dfe9ff',transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide}));g.add(f);R.g.add(g);return {g,f,a:i*2.094,r:5.6+i*1.5,s:i%2?-.42:.42,x:0,z:0,t:i*2,turn:0}});
 const place=w=>{w.x=c.x+Math.cos(w.a)*w.r;w.z=c.z+Math.sin(w.a)*w.r;w.g.position.set(w.x,H(w.x,w.z),w.z);w.g.rotation.y=(w.s>0?Math.atan2(-Math.sin(w.a),Math.cos(w.a)):Math.atan2(Math.sin(w.a),-Math.cos(w.a)))};
 /* the light lies on the ground, also on a slope */
 const lay=w=>{const v=w.f.geometry.attributes.position,c0=Math.cos(w.g.rotation.y),s0=Math.sin(w.g.rotation.y);for(let i=0;i<v.count;i++){const x=v.getX(i),z=v.getZ(i);v.setY(i,H(w.x+x*c0+z*s0,w.z-x*s0+z*c0)-w.g.position.y+.22)}v.needsUpdate=true};W.forEach(w=>{place(w);lay(w)});
 const r0=R;X.rig('skeleton_rogue').then(()=>{W.forEach(async w=>{const r=await X.rig('skeleton_rogue');if(R!==r0)return;w.r0=r;r.o.traverse(o=>{if(o.isMesh){const m=a=>{a=a.clone();a.color?.multiplyScalar(.45);return a};o.material=Array.isArray(o.material)?o.material.map(m):m(o.material)}});w.g.add(r.o);X.play(r,'walk',{ts:.8})})}).catch(()=>{});
 R.pos=()=>got?R.from:c;
 R.tick=dt=>{const p=me();if(seen>0){seen-=dt;return}for(const w of W){w.a+=w.s*dt*(got?1.25:1);place(w);lay(w);w.r0?.mx?.update(dt);const d=dist(p,w);let y=Math.atan2(p.x-w.x,p.z-w.z)-w.g.rotation.y;y=Math.atan2(Math.sin(y),Math.cos(y));const see=d<9&&Math.abs(y)<.42||d<1.3;w.f.material.color.set(see?'#ff5a4a':'#dfe9ff');
   if(see){seen=1.1;X.snd('no');const a=Math.atan2(R.from.x-c.x,R.from.z-c.z),b=spot(L,c.x+Math.sin(a)*21,c.z+Math.cos(a)*21,1.5);X.toast('👁️ Видяха те! Изчакай да се обърнат и опитай пак.',2200);X.me().position.set(b.x,H(b.x,b.z),b.z);if(got){got=0;lamp.visible=true;say2(q.go)}W.forEach(w=>w.f.material.color.set('#dfe9ff'));return}}
  if(!got&&dist(p,c)<1.9){got=1;lamp.visible=false;X.snd('coin');X.sparks({x:c.x,y:H(c.x,c.z)+1.2,z:c.z},'#ffd65a',20,5);say2(q.go2)}else if(got&&dist(p,c)>17)end(true)}},
build(q,L){const s=yard(L);R.max=q.num;const b=boat(0);put(b.g,s.x,s.z,.1,s.ry);const piles=[[18,.9],[20,2.4],[19,4.2],[17,5.4]].map(([d,a])=>spot(L,s.x+Math.cos(a)*d,s.z+Math.sin(a)*d,2)).map(p=>{const B=window.nkLook.builder();for(let i=0;i<3;i++)B.box(.42,.13,2.6,wood('#9a7044'),-.5+i*.5,.12,0);B.box(.42,.13,2.6,wood('#9a7044'),-.2,.27,0,0,.1,0);const o=put(B.done(),p.x,p.z,0,p.x),l=X.glow('#ffd890',2);l.position.y=1;l.material.opacity=.6;o.add(l);return Object.assign(o,{x:p.x,z:p.z})});
 let has=null;const pl=new T.Mesh(new T.BoxGeometry(2.6,.13,.42),wood('#9a7044'));pl.position.set(0,1.75,-.45);pl.visible=false;X.me().add(pl);R.off=()=>pl.parent?.remove(pl);
 R.pos=()=>has?s:piles.filter(o=>o.visible).sort((a,b)=>dist(a,me())-dist(b,me()))[0];
 R.tick=()=>{const p=me();if(!has){const o=piles.find(o=>o.visible&&dist(p,o)<2.6);if(o){has=o;o.visible=false;pl.visible=true;X.snd('open');X.hop();say2(q.go2)}}else if(dist(p,s)<4.2){has=null;pl.visible=false;X.snd('hit');X.swing();R.txt=q.go;count(R.n+1,s);b.show(R.n);if(R.n>=q.num)end(true,900)}}},
rival(q,L){const P=q.pts.map(([x,z])=>spot(L,x,z,2)),e=P[P.length-1],k=goat(R.from.x+2.5,R.from.z+2.5);let i=0,rest=0,nap=[2,4],wait=3,cd=4;
 const f=X.kit('flag_blue',5);if(f)put(f,e.x,e.z);const l=light('#ffcf7a',4.4,2.4);put(l,e.x,e.z);R.pos=()=>e;R.txt='Готови… след малко тръгвате!';
 R.tick=dt=>{const p=me();if(wait>0){wait-=dt;k.step(dt,null);const c=Math.ceil(wait);if(c<cd&&c>0){cd=c;X.float({x:p.x,y:p.y+3.2,z:p.z},String(c));X.snd('open')}if(wait<=0){X.float({x:p.x,y:p.y+3.2,z:p.z},'Тичай!');X.snd('hit');say2(q.go)}return}
  if(dist(p,e)<3.2)return end(true);if(rest>0){rest-=dt;k.step(dt,null);return}
  if(dist(k,P[i])<2.4){if(i===P.length-1)return end(false);if(nap.includes(i)){/* some grass is too good to pass */rest=2.4;X.emo('🌿',k.o.position)}i++}k.step(dt,P[i],8.6)}},
find(q,L){R.max=q.num;const A=[3.45,3.8,4.15,4.5].map(a=>shore(L,a)).map((p,i)=>{const o=new T.Group(),gl=new T.MeshStandardMaterial({color:new T.Color('#3f7a5c').convertSRGBToLinear(),roughness:.12,metalness:.1,transparent:true,opacity:.8}),b=new T.Mesh(new T.CylinderGeometry(.24,.26,.8,12),gl),n=new T.Mesh(new T.CylinderGeometry(.09,.16,.4,10),gl),c=new T.Mesh(new T.CylinderGeometry(.1,.09,.14,8),mat('#9a7a50')),s=X.glow('#cfeaff',2.6);n.position.y=.58;c.position.y=.83;b.add(n,c);b.rotation.z=1.1;b.position.y=.3;o.add(b,s);s.position.y=1;put(o,p.x,p.z,0,i);return {o,s,x:p.x,z:p.z,ph:i*2}});let idle=0;
 /* no sign at first: the glint is the hint. It comes after a while, or for the way to the shore */
 R.pos=()=>{const n=A.slice().sort((a,b)=>dist(a,me())-dist(b,me()))[0];return n&&(idle>25||dist(n,me())>70)?n:null};let far=1;
 R.tick=dt=>{const o0=idle>25;idle+=dt;const p=me(),nr=A.reduce((m,a)=>Math.min(m,dist(a,p)),999),fr=nr>70?1:0;if(o0!==idle>25||fr!==far){far=fr;X.goal()}for(const a of A.slice()){a.ph+=dt;a.s.scale.setScalar(1.2+Math.pow(Math.max(0,Math.sin(a.ph*1.7)),8)*5);if(dist(p,a)<2.4){A.splice(A.indexOf(a),1);R.g.remove(a.o);idle=0;X.toast(`🍾 ${q.notes[R.n]}`,4200);count(R.n+1,a);if(!A.length)return end(true,1400)}}}}
};
const NLs=()=>window.nkLook.M.stone();
/* a goat that walks where it is told */
function goat(x,z){const o=new T.Group(),b=new T.Group();o.add(b);const an=window.nkBeasts.build('an_goat','',b);o.scale.setScalar(.95);put(o,x,z);const k={o,x,z,ph:0,stuck:0,step(dt,to,v=0){k.ph+=dt;let mv=0;const x0=k.x,z0=k.z;if(to){const dx=to.x-k.x,dz=to.z-k.z,l=Math.hypot(dx,dz);if(l>.3){let nx=k.x+dx/l*Math.min(l,v*dt),nz=k.z+dz/l*Math.min(l,v*dt);const c=k.stuck<1&&X.view().L.col.find(c=>Math.hypot(nx-c.x,nz-c.z)<c.r+.5);if(c){/* round the tree, not through it */const ex=nx-c.x,ez=nz-c.z,e=Math.hypot(ex,ez)||1,s=ex*dz-ez*dx>0?-1:1;nx=c.x+ex/e*(c.r+.55)+s*-ez/e*v*dt;nz=c.z+ez/e*(c.r+.55)+s*ex/e*v*dt}let y=Math.atan2(nx-k.x,nz-k.z)-o.rotation.y;y=Math.atan2(Math.sin(y),Math.cos(y));o.rotation.y+=y*Math.min(1,dt*9);k.x=nx;k.z=nz;mv=v>4?2:1;/* caught between rocks: after a second it squeezes through */const w=Math.hypot(to.x-x0,to.z-z0)-Math.hypot(to.x-nx,to.z-nz);k.stuck=k.stuck>=1?(k.stuck+dt>2.2?0:k.stuck+dt):w<v*dt*.3?k.stuck+dt:Math.max(0,k.stuck-dt)}}o.position.set(k.x,H(k.x,k.z),k.z);an(k.ph,mv,!mv&&!to)}};return k}
/* Димо's boat on the beach: the keel lies there from the start, every plank adds a part. It stays in the land for good */
function yard(L){if(L.trY)return L.trY;const p=shore(L,-1.95),s=spot(L,p.x*.93,p.z*.93,4);return L.trY={x:s.x,z:s.z,ry:Math.atan2(p.x,p.z)}}
function boat(n){const g=new T.Group(),S=[0,1,2,3,4].map(()=>window.nkLook.builder()),w=wood('#8a6038'),d=wood('#5a3c22');S[0].box(.3,.3,5.6,d,0,.35,0);for(const z of[-1.8,1.8])S[0].box(2.4,.3,.3,d,0,.1,z);
 for(let i=0;i<7;i++){const z=-2.4+i*.8,k=Math.sqrt(Math.max(.05,1-Math.pow(z/3.1,2)))*1.15;for(const s of[-1,1]){S[1].box(.12,1.05,.14,d,s*k*.86,.85,z,0,0,-s*.42);S[2].box(.1,.42,.84,w,s*k*.82,.62,z,0,s*z*-.13,-s*.5);S[3].box(.1,.46,.84,w,s*k*1.08,1.05,z,0,s*z*-.13,-s*.3)}}
 S[3].box(1.9,.1,.5,w,0,.95,-.9);S[3].box(1.7,.1,.5,w,0,.95,1);S[4].log(.09,4.8,0,3,.2,0,0,0,d);const P=S.map(b=>{const o=b.done();g.add(o);return o});const sl=new T.Mesh(new T.PlaneGeometry(2.5,3,6,6),mat('#d8ccb0',{side:T.DoubleSide})),v=sl.geometry.attributes.position;for(let i=0;i<v.count;i++)v.setZ(i,Math.cos(v.getX(i)*1.1)*Math.cos(v.getY(i)*.9)*.5);sl.geometry.computeVertexNormals();sl.position.set(0,3.6,.35);sl.castShadow=true;P[4].add(sl);
 const show=n=>P.forEach((o,i)=>o.visible=i<=n);show(n);return {g,show}}

/* ---------- begin, end, give up ---------- */
function start(q,n){const G=X.view(),L=G.L;if(R)stop(1);X.unride();R={q,L,n:0,max:1,txt:q.go,by:n,from:{x:me().x,z:me().z},g:new T.Group(),pos:()=>null,left:null,cm:0};L.group.add(R.g);try{GAMES[q.kind](q,L)}catch(e){console.error('trail',q.id,e);stop(1);return}X.snd('open');X.root().classList.add('trOn');X.goal();hud()}
function clear(){const r=R;if(!r)return;r.off?.();r.L.group.remove(r.g);R=null;X.root()?.classList.remove('trOn');hud()}
function stop(quiet){if(!R)return;clear();if(!quiet){X.toast('Приключението те чака, когато поискаш.',2400);X.goal()}}
function end(won,ms=0){const r=R;if(!r||r.over)return;r.over=1;const {q,L,by}=r;
 if(!won){clear();X.snd('no');X.goal();X.talk(by.ico,by.nm,[q.kind==='rival'?'Козлето стигна първо! Но сега знаеш къде спира да пасе.':'Светлините угаснаха съвсем малко преди края. Беше много близо!'],null,[['↻ Още веднъж',()=>back(q,by)],['По-късно',()=>{}]]);return}
 const s=st();s.d[q.id]=X.today();const all=Q[L.id],n=all.filter(x=>s.d[x.id]).length,big=n===all.length,c=big?60:18+n*2;let extra='';
 if(q.gift){const g=X.g2();g.wown=g.wown||{};if(!g.wown[q.gift]){g.wown[q.gift]=1;extra=' · 🦓 Раиран пуловер'}}
 if(n%3===0&&!q.gift){const g=X.g2();g.toys=g.toys||{};g.toys.fw=(g.toys.fw||0)+2;extra=' · 🎆 2 фойерверка'}
 if(q.kind==='warm')X.mat(3,3),extra=' · 🪵 3 и 🪨 3';
 X.save();X.snd('win');X.cheer();X.sparks({x:me().x,y:me().y+1.8,z:me().z},'#ffd65a',28,7);X.gain(15,c,me());
 setTimeout(()=>{if(R!==r)return;clear();if(q.kind==='build')keep(L);X.goal();if(X.live(L))X.toast(`<div style="font-size:21px">${q.ico} ${X.esc(q.n)}</div><div style="font-size:15px;font-weight:600">„${X.esc(word(q.end))}“<br>+${c} 🪙${extra}</div>`,4600)},ms)}
const word=t=>t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>X.boy()?a:b);
/* a new try starts beside the one who gave it */
function back(q,n){const L=X.view().L,p=spot(L,n.x+2.4,n.z+1.2,.9);X.me().position.set(p.x,H(p.x,p.z),p.z);start(q,n)}
function keep(L){if(L.id!=='geo'||!st().d.g7||L.trK)return;L.trK=1;const s=yard(L),b=boat(4);b.g.position.set(s.x,L.H(s.x,s.z)+.1,s.z);b.g.rotation.y=s.ry;L.group.add(b.g);for(const k of[-1.6,0,1.6])L.col.push({x:s.x+Math.sin(s.ry)*k,z:s.z+Math.cos(s.ry)*k,r:1.2})}
/* called on entering a land */
function spawn(L){if(R)clear();if(Q[L.id])keep(L)}
function tick(L,dt){if(!R)return;if(R.L!==L){clear();return}tm+=dt;if(X.busy()||R.over)return;
 /* monsters leave the player alone during an adventure */
 R.cm-=dt;if(R.cm<0){R.cm=1.5;const t=performance.now()+4000;L.mons.forEach(m=>{m.calm=Math.max(m.calm||0,t)})}
 R.tick(dt);if(R&&!R.over&&R.left!=null){R.left-=dt;hud();if(R.left<=0)end(false)}}
const css=`#nkG .trB .trT{display:block;height:7px;border-radius:4px;margin-top:8px;background:#ffffff22;overflow:hidden}#nkG .trB .trT u{display:block;height:100%;border-radius:4px}#nkG.trOn .gGoal{visibility:hidden}#nkG.inBat .trB,#nkG:has(.gOv,.gTalk) .trB{display:none}@media(max-width:640px){#nkG .lfRace.trB{left:8px;top:64px;transform:none;width:calc(100% - 122px);padding:8px 40px 8px 12px}#nkG .lfRace.trB p{font-size:15px}}`;
window.nkTrail={init(t,x){if(!X){const s=document.createElement('style');s.textContent=css;document.head.append(s)}T=t;X=x;return this},goal,free,pos,person,spawn,tick,land,on:()=>!!R,stop,_:{Q,r:()=>R,start,list}};
})();
