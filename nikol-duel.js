/* The Duel Arena: a 3D turn-based duel. Her correct answers cast spells; a correct answer on the
   opponent's turn raises a shield. Three opponents in a row. Questions come from all her lessons, mixed. */
{
const A=document.getElementById('nkApp'),api=()=>window.nkApi;
if(A&&window.nkApi&&window.nkWorld?.lib){
const L=window.nkWorld.lib;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T_=o=>typeof o==='string'?o:(o&&o.bg)||'';
const LS=k=>window.atlasLessons?.[k];
const fx=(k,s)=>{const t=T_(s);try{return (LS(k)?.fx||(x=>x))(t)}catch(_){return esc(t)}};
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const XP=n=>{try{window.nkAddXP?.(n)}catch(_){}},DING=n=>{try{window.nkDing?.(n)}catch(_){}},SND=(f,d,t)=>{try{window.nkSnd?.(f,d,t)}catch(_){}};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const SPELLS=[
 {id:'spark',i:'✨',n:'Искра',d:'10 щета',dmg:10,pip:0,col:'#ffe066'},
 {id:'fire',i:'🔥',n:'Огнена топка',d:'25 щета',dmg:25,pip:2,col:'#ff7a2a'},
 {id:'heal',i:'💚',n:'Лечение',d:'+30 живот',heal:30,pip:3,col:'#5be08a'},
 {id:'storm',i:'⚡',n:'Мълния',d:'40 щета',dmg:40,pip:4,col:'#7fe0ff'}];
const SP=()=>{try{const s=window.nkQuest?.spells?.();if(s&&s.length)return s}catch(_){}return SPELLS};
const QB=k=>{try{window.nkQuest?.bump(k)}catch(_){}};
const FOES=[
 {k:'slime',n:'Желатинко',hp:60,hit:12,col:'#5bd07a'},
 {k:'golem',n:'Каменният голем',hp:85,hit:15,col:'#8a8296'},
 {k:'wraith',n:'Сянката на забравата',hp:110,hit:18,col:'#8a5bff'}];
let D=null;

/* ---------- opponents, built from simple shapes ---------- */
function foe(T,f){const g=new T.Group(),mats=[],M=(c,e)=>{const m=new T.MeshStandardMaterial({color:c,emissive:e||'#000',emissiveIntensity:e?.8:0,roughness:.6,flatShading:true});mats.push(m);return m};
 const eyes=(y,z,s=.14,c='#fff')=>{const a=new T.Mesh(new T.SphereGeometry(s,10,8),new T.MeshBasicMaterial({color:c})),b=a.clone();a.position.set(-.25,y,z);b.position.set(.25,y,z);g.add(a,b)};
 if(f.k==='slime'){const b=new T.Mesh(new T.SphereGeometry(1.2,24,18),new T.MeshStandardMaterial({color:f.col,roughness:.2,transparent:true,opacity:.88}));mats.push(b.material);b.scale.y=.8;b.position.y=1;g.add(b);eyes(1.3,1,.18);const pu=new T.Mesh(new T.SphereGeometry(.08,8,6),new T.MeshBasicMaterial({color:'#123'}));pu.position.set(-.25,1.3,1.15);g.add(pu,pu.clone().translateX(.5));g.userData.bounce=b}
 if(f.k==='golem'){const st=M(f.col);const body=new T.Mesh(new T.BoxGeometry(1.6,1.6,1.1),st);body.position.y=1.7;const head=new T.Mesh(new T.BoxGeometry(1,.8,.9),st);head.position.y=2.95;const l1=new T.Mesh(new T.BoxGeometry(.5,.9,.6),st);l1.position.set(-.45,.45,0);const l2=l1.clone();l2.position.x=.45;const a1=new T.Mesh(new T.BoxGeometry(.5,1.4,.6),st);a1.position.set(-1.1,1.6,0);const a2=a1.clone();a2.position.x=1.1;g.add(body,head,l1,l2,a1,a2);const e=M('#ff8a2a','#ff6a00');for(const x of[-.22,.22]){const m=new T.Mesh(new T.BoxGeometry(.18,.12,.05),e);m.position.set(x,3,.46);g.add(m)}const moss=M('#4f8f3a');const ms=new T.Mesh(new T.BoxGeometry(1.62,.2,1.12),moss);ms.position.y=2.45;g.add(ms);g.userData.arms=[a1,a2]}
 if(f.k==='wraith'){const cl=M(f.col);const body=new T.Mesh(new T.ConeGeometry(1,2.6,10,1,true),cl);body.material.side=T.DoubleSide;body.position.y=1.7;const hood=new T.Mesh(new T.SphereGeometry(.7,14,10),cl);hood.position.y=3.1;const face=new T.Mesh(new T.SphereGeometry(.5,14,10),new T.MeshBasicMaterial({color:'#120a2a'}));face.position.set(0,3.05,.3);g.add(body,hood,face);const e=new T.MeshBasicMaterial({color:'#7fffe0'});for(const x of[-.18,.18]){const m=new T.Mesh(new T.SphereGeometry(.09,8,6),e);m.position.set(x,3.1,.75);g.add(m)}const orb=new T.Mesh(new T.SphereGeometry(.25,12,10),new T.MeshBasicMaterial({color:'#c9a8ff'}));orb.position.set(.9,2.2,.4);g.add(orb);g.userData.float=true}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.userData.mats=mats;return g}

/* ---------- questions ---------- */
function pool(sub){const ids=[];api().LES.filter(l=>!sub||l.s===sub).forEach(l=>(LS(l.k)?.qz||[]).forEach((_,i)=>ids.push(l.k+':'+i)));const g={};shuffle(ids).forEach(id=>{const k=id.split(':')[0];(g[k]=g[k]||[]).push(id)});const ks=shuffle(Object.keys(g)),out=[];while(ks.some(k=>g[k].length))ks.forEach(k=>{const x=g[k].shift();if(x)out.push(x)});return out}
const nextQ=()=>{if(!D.q.length)D.q=pool();return D.q.shift()};
const lesOf=id=>api().LES.find(l=>l.k===id.split(':')[0]);
function mark(id,ok){D.log.push([id,ok]);const s=api().S();s.miss=s.miss||{};if(ok){XP(5)}else{s.miss[id]=[id.split(':')[0],+id.split(':')[1]];if(s.sr?.[id]){s.sr[id].b=1;s.sr[id].d=Math.floor(Date.parse(api().today())/864e5)+1}api().save()}}

/* ---------- opening and closing ---------- */
async function open(opt){opt=opt&&typeof opt==='object'&&!opt.target?opt:{};if(D)return;let pl=pool(opt.sub);if(!pl.length)pl=pool();if(!pl.length)return;
 const box=document.createElement('div');box.id='nkD';box.innerHTML=`<canvas aria-label="Дуелната арена в 3D"></canvas>
 <div class="dTop"><button type="button" class="dX">‹ Изход</button><b>${opt.foes?'⚔️ Битка в света':'⚔️ Дуелна арена'}</b><span class="dRound"></span></div>
 <div class="dBars"><div class="me"><b>${esc((api().prof?.().i||"🧙")+" "+(api().prof?.().n||"Никол"))}</b><div class="hb"><u></u></div><small></small><div class="pips"></div></div><div class="op"><b></b><div class="hb"><u></u></div><small></small></div></div>
 <div class="dPanel" aria-live="polite"><p class="dLoad">Арената се зарежда… ✨</p></div>`;
 document.body.append(box);document.body.style.overflow='hidden';
 D={F:opt.foes||FOES,enc:!!opt.foes,back:opt.back||null,box,q:pl,log:[],round:0,me:{hp:100,max:100},op:null,pip:1,ph:'load',busy:false,fx:[],t:0};
 box.querySelector('.dX').addEventListener('click',close);box.querySelector('.dX').focus();
 let T;try{T=await L.need3()}catch(_){close();window.nkLearn?.bt();return}if(!D||D.box!==box)return;
 const cv=box.querySelector('canvas'),r=L.renderer(T,cv);r.shadowMap.enabled=true;
 const sc=new T.Scene();sc.background=new T.Color('#1a1033');sc.fog=new T.Fog('#1a1033',18,46);
 const cam=new T.PerspectiveCamera(50,1,.1,200);cam.position.set(0,4.6,11);cam.lookAt(0,1.6,0);
 sc.add(new T.HemisphereLight('#cfc8ff','#2a1a3a',.7));const dl=new T.DirectionalLight('#fff0d8',.9);dl.position.set(-6,12,8);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);sc.add(dl);
 const fl=new T.Mesh(new T.CylinderGeometry(9,9.5,.6,48),new T.MeshStandardMaterial({color:'#3a2f5c',roughness:.9}));fl.position.y=-.3;fl.receiveShadow=true;sc.add(fl);
 const rune=new T.Mesh(new T.RingGeometry(6.4,6.8,64),new T.MeshBasicMaterial({color:'#f2c14e',transparent:true,opacity:.7,side:T.DoubleSide}));rune.rotation.x=-Math.PI/2;rune.position.y=.02;sc.add(rune);
 const rune2=new T.Mesh(new T.RingGeometry(2.6,2.8,6),new T.MeshBasicMaterial({color:'#b08cff',transparent:true,opacity:.6,side:T.DoubleSide}));rune2.rotation.x=-Math.PI/2;rune2.position.y=.03;sc.add(rune2);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;if(Math.sin(a)>.2)continue;const p=new T.Mesh(new T.CylinderGeometry(.35,.45,4.5,8),new T.MeshStandardMaterial({color:'#5a4d80'}));p.position.set(Math.cos(a)*10.5,2,Math.sin(a)*10.5-2);p.castShadow=true;const fl2=new T.Mesh(new T.SphereGeometry(.3,10,8),new T.MeshBasicMaterial({color:i%2?'#ff9a3a':'#7fe0ff'}));fl2.position.set(p.position.x,4.5,p.position.z);const pl2=new T.PointLight(i%2?'#ff9a3a':'#7fe0ff',.5,7);pl2.position.copy(fl2.position);sc.add(p,fl2,pl2)}
 const sg=new T.BufferGeometry(),sp=[];for(let i=0;i<300;i++)sp.push((Math.random()-.5)*90,8+Math.random()*30,-15-Math.random()*40);sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));sc.add(new T.Points(sg,new T.PointsMaterial({color:'#fff',size:.25})));
 const s=L.ST(),hero=L.avatar(T,L.look(s.eq));hero.position.set(-3.6,0,0);hero.rotation.y=Math.PI/2;sc.add(hero);
 const shield=new T.Mesh(new T.SphereGeometry(1.8,24,16),new T.MeshBasicMaterial({color:'#7fd0ff',transparent:true,opacity:0,depthWrite:false}));shield.position.set(-3.6,1.5,0);sc.add(shield);
 Object.assign(D,{T,r,sc,cam,hero,shield,cv});
 const size=()=>{const w=box.clientWidth,h=box.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;const narrow=w/h<.9;cam.position.set(0,narrow?6:4.6,narrow?17:11);cam.lookAt(0,1.6,0);cam.updateProjectionMatrix()};size();D.ro=new ResizeObserver(size);D.ro.observe(box);
 D.kd=e=>{if(!D)return;if(e.key==='Escape'){e.preventDefault();close();return}if(/^[1-4]$/.test(e.key)){const b=box.querySelectorAll('.dPanel [data-dc]:not([disabled]),.dPanel [data-da]:not([disabled])')[+e.key-1];if(b){e.preventDefault();b.click()}}};addEventListener('keydown',D.kd,true);
 box.querySelector('.dPanel').addEventListener('click',click);
 D.last=performance.now();D.raf=requestAnimationFrame(loop);nextFoe()}
function close(){if(!D)return;const back=D.back,won=!!D.won;cancelAnimationFrame(D.raf);removeEventListener('keydown',D.kd,true);D.ro?.disconnect();L.disposeAll(D.r,D.sc);D.box.remove();D=null;document.body.style.overflow=A.hidden?'':'hidden';api().draw();A.scrollTop=0;if(back)try{back(won)}catch(e){console.error(e)}}

/* ---------- rounds ---------- */
function nextFoe(){const f=D.F[D.round];if(D.op?.g)D.sc.remove(D.op.g);const g=foe(D.T,f);g.position.set(3.8,0,0);g.rotation.y=-Math.PI/2;g.scale.setScalar(.01);D.sc.add(g);D.op={...f,g,hp:f.hp,max:f.hp,grow:0};
 D.box.querySelector('.dRound').textContent=(D.enc?esc(D.F[D.round].n):`Противник ${D.round+1} от ${D.F.length}`);bars();D.ph='pick';panel()}
function bars(){const b=D.box,m=D.me,o=D.op;b.querySelector('.me u').style.width=Math.max(0,m.hp/m.max*100)+'%';b.querySelector('.me small').textContent=`${Math.max(0,m.hp)} / ${m.max}`;b.querySelector('.pips').innerHTML='🔮'.repeat(D.pip)+'<i>'+'⚪'.repeat(5-D.pip)+'</i>';
 if(o){b.querySelector('.op b').textContent=o.n;b.querySelector('.op u').style.width=Math.max(0,o.hp/o.max*100)+'%';b.querySelector('.op small').textContent=`${Math.max(0,o.hp)} / ${o.max}`}}
function qHTML(id,title){const [k,qi]=[id.split(':')[0],+id.split(':')[1]],[q,o]=LS(k).qz[qi],l=lesOf(id);return `<p class="dK">${title}</p><p class="dSub">${esc(l?.ico||'')} ${esc(l?.n||'')}</p><p class="dQ">${fx(k,q)}</p><div class="dOpts">${o.map((t,i)=>`<button type="button" data-da="${i}">${fx(k,t)}</button>`).join('')}</div>`}
function panel(msg){const p=D.box.querySelector('.dPanel');
 if(D.ph==='pick')p.innerHTML=`${msg?`<div class="dMsg">${msg}</div>`:''}<p class="dK">Твой ход · избери заклинание</p><div class="dCards">${SP().map(s=>`<button type="button" data-dc="${s.id}"${D.pip<s.pip||(s.heal&&D.me.hp>=D.me.max)?' disabled':''} style="--c:${s.col}"><i>${s.i}</i><b>${s.n}</b><small>${s.d}</small><em>${s.pip?s.pip+' 🔮':'безплатна'}</em></button>`).join('')}</div>`;
 else if(D.ph==='cast'){const s=SP().find(x=>x.id===D.spell);p.innerHTML=qHTML(D.cur,`${s.i} ${s.n}: отговори вярно, за да я изстрелям!`)}
 else if(D.ph==='block')p.innerHTML=`${msg?`<p class="dMsg">${msg}</p>`:''}`+qHTML(D.cur,`🛡️ ${esc(D.op.n)} атакува! Отговори вярно, за да вдигнеш щит.`);
 else if(D.ph==='res')p.innerHTML=msg;
 p.querySelector('button:not([disabled])')?.focus({preventScroll:true})}
function explain(id,pick){const [k,qi]=[id.split(':')[0],+id.split(':')[1]],[,o,a,w]=LS(k).qz[qi];return {ok:pick===a,html:`<p class="dExp">${pick===a?'✓ Вярно!':'✗ Верният отговор е: <b>'+fx(k,o[a])+'</b>.'} ${fx(k,w)}</p>`}}
function click(e){const b=e.target.closest('button');if(!b||!D||D.busy)return;const d=b.dataset;
 if(d.dc){const s=SP().find(x=>x.id===d.dc);if(!s||D.pip<s.pip)return;D.spell=s.id;D.cur=nextQ();D.ph='cast';SND(600,.08);panel();return}
 if(d.da!=null&&D.ph==='cast'){const s=SP().find(x=>x.id===D.spell),ex=explain(D.cur,+d.da);markBtns(+d.da);mark(D.cur,ex.ok);if(ex.ok)QB('right');D.pip-=s.pip;D.busy=true;
  if(ex.ok){DING(3);castSpell(s,()=>{D.busy=false;bars();if(D.op.hp<=0)return foeDown(ex.html);D.ph='res';panel(ex.html+`<div class="dBtns"><button type="button" data-dn="1">Ход на противника ›</button></div>`)})}
  else{SND(150,.3,'square');fizzle(()=>{D.busy=false;bars();D.ph='res';panel(`<p class="dMsg">💨 Заклинанието угасна.</p>`+ex.html+`<div class="dBtns"><button type="button" data-dn="1">Ход на противника ›</button></div>`)})}return}
 if(d.dn){if(D.frozen){D.frozen=0;D.pip=Math.min(5,D.pip+1);D.ph='pick';bars();panel('<b>❄️ Противникът е замразен! Пак си на ход. +1 🔮</b>');return}D.cur=nextQ();D.ph='block';panel();return}
 if(d.da!=null&&D.ph==='block'){const ex=explain(D.cur,+d.da);markBtns(+d.da);mark(D.cur,ex.ok);if(ex.ok)QB('right');D.busy=true;const wd=D.ward&&!ex.ok;D.ward=0;
  foeAttack(ex.ok||wd,()=>{D.busy=false;bars();if(D.me.hp<=0)return lose(ex.html);D.pip=Math.min(5,D.pip+1);D.ph='pick';bars();panel((ex.ok||wd?(wd?'<b>🛡️ Щитът на мъдростта те спаси! +1 🔮</b>':'<b>🛡️ Щитът спря атаката! +1 🔮</b>'):`<b>💥 Удари те за ${D.op.hit}. +1 🔮</b>`)+ex.html)});
  if(ex.ok)DING(2);else SND(150,.3,'square');setTimeout(()=>{if(D&&D.busy)D.box.querySelector('.dPanel').insertAdjacentHTML('beforeend',ex.html)},50);return}
 if(d.dnext){D.round++;nextFoe();return}
 if(d.dagain){D.round=0;D.me.hp=100;D.pip=1;D.log=[];nextFoe();return}
 if(d.dquit){close();return}}
function markBtns(pick){const id=D.cur,a=LS(id.split(':')[0]).qz[+id.split(':')[1]][2];D.box.querySelectorAll('[data-da]').forEach((b,i)=>{b.disabled=true;if(i===a)b.classList.add('r');else if(i===pick)b.classList.add('w')})}
function foeDown(exp){const o=D.op;D.ph='res';XP(10);QB('duelR');DING(4);L.confetti();o.dying=1;
 if(D.enc&&D.round+1>=D.F.length){const s=api().S();QB('duelR');QB('wild');L.ST();s.tok=(s.tok||0)+15;s.tokAll=(s.tokAll||0)+15;api().save();D.won=1;panel(exp+`<p class="dWin">🏆 ${esc(o.n)} е победен! +10 XP · +15 🪙</p><div class="dBtns"><button type="button" data-dquit="1">Обратно в света 🌍</button></div>`)}
 else if(D.round+1<D.F.length)panel(exp+`<p class="dWin">🏆 ${esc(o.n)} е победен! +10 XP</p><div class="dBtns"><button type="button" data-dnext="1">Следващ противник ⚔️</button></div>`);
 else finish(true,exp)}
function lose(exp){finish(false,exp)}
function finish(win,exp){if(D.enc){D.ph='res';panel((exp||'')+`<div class="dEnd"><p class="dWin">${win?'🏆 Победа!':'🛡️ Този път противникът победи. Преговори и опитай пак!'}</p></div><div class="dBtns"><button type="button" data-dquit="1">Обратно в света 🌍</button></div>`);return}const s=api().S();s.bt=s.bt||{};const n=D.log.length,ok=D.log.filter(x=>x[1]).length,pct=n?Math.round(ok/n*100):0;s.bt.best=Math.max(s.bt.best||0,pct);s.bt.tries=(s.bt.tries||0)+1;if(win){QB('duelWin');s.bt.wins=(s.bt.wins||0)+1;s.badges=s.badges||{};s.badges.boss=1;XP(30)}s.bt.last=api().today();api().save();
 const by={};D.log.forEach(([id,k])=>{const l=lesOf(id);if(!l)return;by[l.k]=by[l.k]||[l,0,0];by[l.k][2]++;if(k)by[l.k][1]++});const rows=Object.values(by).sort((a,b)=>a[1]/a[2]-b[1]/b[2]),weak=rows.find(r=>r[1]<r[2]);
 D.ph='res';panel((exp||'')+`<div class="dEnd"><p class="dWin">${win?'👑 Победи и тримата! Ти си шампион на арената!':'🛡️ Този път те надвиха. Всяка грешка те прави по-силна!'}</p><p>${ok} от ${n} верни · ${pct}%${win?' · +30 XP':''}</p><div class="dRes">${rows.map(([l,g,t])=>`<span class="${g===t?'hi':g/t<.5?'lo':''}">${esc(l.ico)} ${esc(l.n)} <b>${g}/${t}</b></span>`).join('')}</div>${weak?`<p class="dSmall">🎯 Преговори „${esc(weak[0].n)}“. Грешните въпроси са в 🩹 Поправи грешките.</p>`:''}</div><div class="dBtns"><button type="button" data-dagain="1">⚔️ Нова битка</button><button type="button" class="alt" data-dquit="1">Към началото</button></div>`)}

/* ---------- effects ---------- */
const v3=(x,y,z)=>new D.T.Vector3(x,y,z);
function orb(col,from,to,dur,arc,done){const T=D.T,m=new T.Mesh(new T.SphereGeometry(.32,14,10),new T.MeshBasicMaterial({color:col})),l=new T.PointLight(col,1.2,6);m.add(l);D.sc.add(m);D.fx.push({t:0,dur:calm()?.01:dur,up:(t)=>{const p=from.clone().lerp(to,t);p.y+=Math.sin(t*Math.PI)*arc;m.position.copy(p);m.scale.setScalar(1+Math.sin(t*20)*.15)},end:()=>{D.sc.remove(m);m.geometry.dispose();m.material.dispose();burst(col,to);done()}})}
function burst(col,at,n=40){const T=D.T,g=new T.BufferGeometry(),pos=[],vel=[];for(let i=0;i<n;i++){pos.push(at.x,at.y,at.z);const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI-Math.PI/2,s=2+Math.random()*4;vel.push(Math.cos(a)*Math.cos(b)*s,Math.sin(b)*s+2,Math.sin(a)*Math.cos(b)*s)}g.setAttribute('position',new T.Float32BufferAttribute(pos,3));const mat=new T.PointsMaterial({color:col,size:.22,transparent:true});const pt=new T.Points(g,mat);D.sc.add(pt);
 D.fx.push({t:0,dur:.8,up:(t,dt)=>{const p=g.attributes.position.array;for(let i=0;i<n;i++){p[i*3]+=vel[i*3]*dt;p[i*3+1]+=vel[i*3+1]*dt;p[i*3+2]+=vel[i*3+2]*dt;vel[i*3+1]-=6*dt}g.attributes.position.needsUpdate=true;mat.opacity=1-t},end:()=>{D.sc.remove(pt);g.dispose();mat.dispose()}})}
function num(txt,col,pos){const v=pos.clone().project(D.cam),b=D.box.getBoundingClientRect(),e=document.createElement('div');e.className='dNum';e.textContent=txt;e.style.color=col;e.style.left=((v.x+1)/2*b.width)+'px';e.style.top=((1-v.y)/2*b.height)+'px';D.box.append(e);setTimeout(()=>e.remove(),1100)}
function flash(g,col){(g.userData.mats||[]).forEach(m=>{m.emissive?.set(col);m.emissiveIntensity=1;setTimeout(()=>{m.emissive?.set('#000');m.emissiveIntensity=0},220)});D.shake={g,t:.35}}
function castSpell(s,done){const h=D.hero,arm=h.userData.armR;arm.rotation.x=-2.2;setTimeout(()=>{if(D)arm.rotation.x=0},500);
 if(s.heal){const T=D.T,ring=new T.Mesh(new T.TorusGeometry(1.2,.08,8,40),new T.MeshBasicMaterial({color:s.col,transparent:true}));ring.rotation.x=Math.PI/2;ring.position.set(-3.6,.2,0);D.sc.add(ring);SND(660,.3,'triangle');
  D.fx.push({t:0,dur:1,up:t=>{ring.position.y=.2+t*3;ring.material.opacity=1-t;ring.scale.setScalar(1+t*.5)},end:()=>{D.sc.remove(ring);ring.geometry.dispose();ring.material.dispose();const g=Math.min(s.heal,D.me.max-D.me.hp);D.me.hp+=g;num('+'+g,'#5be08a',v3(-3.6,3.4,0));done()}});return}
 if(s.ward){D.ward=1;D.shield.material.opacity=.5;SND(880,.3,'triangle');num('🛡️','#a8d8ff',v3(-3.6,3.6,0));D.fx.push({t:0,dur:1,up:t=>{D.shield.material.opacity=.5*(1-t*.6)},end:()=>{D.shield.material.opacity=.2;done()}});return}
 SND(s.id==='storm'?900:s.id==='fire'?440:700,.25,'sawtooth');
 const from=v3(-3,2.2,0),to=v3(3.8,1.8,0);
 if(s.id==='storm'){const T=D.T,pts=[];for(let i=0;i<=10;i++){const p=v3(3.8,9-i*.75,0);if(i&&i<10){p.x+=(Math.random()-.5)*1.2;p.z+=(Math.random()-.5)*.8}pts.push(p)}const ln=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:s.col}));const lt=new T.PointLight(s.col,3,14);lt.position.set(3.8,4,1);D.sc.add(ln,lt);
  D.fx.push({t:0,dur:.5,up:t=>{ln.visible=Math.floor(t*14)%2===0},end:()=>{D.sc.remove(ln,lt);ln.geometry.dispose();ln.material.dispose();hit(s,to,done)}});return}
 orb(s.col,from,to,.75,s.id==='fire'||s.id==='dragon'?1.6:s.id==='stars'?2:.8,()=>hit(s,to,done))}
function hit(s,to,done){D.op.hp-=s.dmg;if(s.freeze&&D.op.hp>0){D.frozen=1;num('❄️','#bfefff',v3(3.8,5,0))}flash(D.op.g,s.col);num('−'+s.dmg,s.col,v3(3.8,3.6,0));burst(s.col,to,60);done()}
function fizzle(done){burst('#888',v3(-2.6,2.2,0),20);setTimeout(done,350)}
function foeAttack(blocked,done){const o=D.op,g=o.g;g.userData.lunge=.5;SND(220,.3,'square');
 orb(o.col,v3(3.4,2,0),v3(-3.4,1.8,0),.8,1,()=>{if(blocked){D.shield.material.opacity=.45;D.fx.push({t:0,dur:.7,up:t=>{D.shield.material.opacity=.45*(1-t);D.shield.scale.setScalar(1+t*.3)},end:()=>{D.shield.scale.setScalar(1)}});num('🛡️','#7fd0ff',v3(-3.6,3.6,0));SND(880,.2,'triangle')}else{D.me.hp-=o.hit;flash(D.hero,'#ff3a3a');num('−'+o.hit,'#ff5b6e',v3(-3.6,3.6,0))}setTimeout(done,250)})}
function loop(now){if(!D)return;const dt=Math.min(.05,(now-D.last)/1000);D.last=now;D.t+=dt;const o=D.op,h=D.hero;
 for(let i=D.fx.length-1;i>=0;i--){const f=D.fx[i];f.t+=dt;const k=Math.min(1,f.t/f.dur);f.up(k,dt);if(k>=1){D.fx.splice(i,1);f.end()}}
 if(o?.g){const g=o.g;if(o.grow<1){o.grow=Math.min(1,o.grow+dt*2);g.scale.setScalar(o.dying?1:o.grow)}
  if(o.dying){o.dying+=dt*2;g.scale.setScalar(Math.max(.01,1-(o.dying-1)));g.rotation.y+=dt*8}
  else if(!calm()){const u=g.userData;if(u.bounce){u.bounce.scale.y=.8+Math.sin(D.t*4)*.08;u.bounce.scale.x=u.bounce.scale.z=1-Math.sin(D.t*4)*.05}if(u.float)g.position.y=.3+Math.sin(D.t*2)*.25;if(u.arms)u.arms.forEach((a,i)=>a.rotation.x=Math.sin(D.t*2+i)*.2)}
  const lu=g.userData.lunge||0;if(lu>0){g.userData.lunge=Math.max(0,lu-dt);g.position.x=3.8-Math.sin((.5-lu)/.5*Math.PI)*1.2}}
 if(D.shake){D.shake.t-=dt;const s=D.shake.t>0?Math.sin(D.t*60)*.08:0;D.shake.g.position.z=s;if(D.shake.t<=0)D.shake=null}
 if(!calm()&&h){h.userData.head.position.y=2.05+Math.sin(D.t*2)*.03;h.userData.armL.rotation.x=Math.sin(D.t*1.5)*.1}
 D.r.render(D.sc,D.cam);D.raf=requestAnimationFrame(loop)}

/* every way into the arena now opens the 3D duel */
document.addEventListener('click',e=>{const b=e.target.closest('#nkApp [data-btgo]');if(!b)return;e.stopPropagation();e.preventDefault();open()},true);
window.nkDuel={open,close,foeMesh:foe,FOES};
}
}
