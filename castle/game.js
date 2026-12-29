import {LAND,PATHS} from './map.js';import * as R from './rules.js';import {bank,NUM,ROADS,deal} from './questions.js';import {Host} from './host.js';import * as A from './audio.js';import * as N from './net.js';import {Field,JOB,MV} from './field.js';
const $=q=>document.querySelector(q),el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild},esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const Q=new URLSearchParams(location.search),SP=+Q.get('speed')||1,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const HERO=[1,2,3,4,5,6,7,8].map(i=>`art/h${i}.webp`);
const NAMES=[['Природа','Небе, светлина и планети'],['Български','Думи и техните значения'],['География','Земята и нейните форми']],COL=['#5fcf63','#ffc53d','#ff8f5a'];
/* the reward road: always the same, always visible, nothing random */
const FXS=['⭐','🔥','⚡','🌸','❄️'];
const ROAD=[[250,'fx',1,'Огнен удар'],[800,'hero',4,'Нов герой: Лунната пазителка'],[1600,'fx',2,'Удар с мълния'],[2600,'hero',5,'Нов герой: Слънчевият рицар'],[3800,'fx',3,'Цветна буря'],[5200,'hero',6,'Нов герой: Крал Лисан'],[7000,'fx',4,'Леден удар'],[9000,'hero',7,'Нов герой: Малкият дракон']];
const load=()=>{try{return JSON.parse(localStorage.getItem('castle.me'))||{}}catch{return {}}};const ME=Object.assign({nm:'',h:0,fx:0,xp:0,games:0,wins:0,miss:{},lands:{}},load());const save=()=>localStorage.setItem('castle.me',JSON.stringify(ME));
const has=(k,i)=>!ROAD.some(r=>r[1]===k&&r[2]===i&&ME.xp<r[0]);
const B=bank(window.atlasLessons),BY={};for(const k in B)B[k].forEach(q=>BY[q.id]=q);NUM.forEach(n=>BY[n.id]=n);
/* ---------- sparks ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let P=[],run=0;
const size=()=>{const d=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)};addEventListener('resize',size);size();
function burst(x,y,n,col,o={}){if(calm)n=Math.min(n,8);for(let i=0;i<n;i++){const a=Math.random()*6.28,v=(o.v||260)*(.3+Math.random());P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||120),l:0,m:.5+Math.random()*.6,c:Array.isArray(col)?col[i%col.length]:col,s:(o.s||5)*(.5+Math.random()),e:o.e&&i%3===0?o.e:null,g:o.g??620})}go()}
function fly(x,y,to,n,txt){for(let i=0;i<n;i++)P.push({fly:1,x,y,x0:x+(Math.random()-.5)*90,y0:y+(Math.random()-.5)*60,to,l:-i*.05,m:.65,s:7,c:'#ffd257',i});if(txt)P.push({t:txt,x,y,vx:0,vy:-70,l:0,m:1.1,g:0,s:34,c:'#fff3c4'});go()}
function go(){if(run)return;run=1;let b=performance.now();const f=n=>{const d=Math.min(.05,(n-b)/1000);b=n;cx.clearRect(0,0,innerWidth,innerHeight);P=P.filter(p=>{p.l+=d;if(p.l<0)return 1;if(p.l>p.m){if(p.fly)A.fx.gain(p.i%6);return 0}const k=p.l/p.m;
  if(p.fly){const e=k*k,t=p.to(),x=p.x0+(t[0]-p.x0)*e,y=p.y0+(t[1]-p.y0)*e-Math.sin(k*3.14)*60;cx.fillStyle=p.c;cx.strokeStyle='#a8650f';cx.lineWidth=2;cx.beginPath();cx.arc(x,y,p.s,0,7);cx.fill();cx.stroke();return 1}
  p.vy+=p.g*d;p.x+=p.vx*d;p.y+=p.vy*d;cx.globalAlpha=1-k*k;if(p.t){cx.font=`700 ${p.s*(1+.4*Math.max(0,.2-k)*5)}px Ph,serif`;cx.textAlign='center';cx.lineWidth=6;cx.strokeStyle='#6b2f08';cx.strokeText(p.t,p.x,p.y);cx.fillStyle=p.c;cx.fillText(p.t,p.x,p.y)}else if(p.e){cx.font=p.s*4.4+'px system-ui';cx.fillText(p.e,p.x,p.y)}else{cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s*(1-k*.6),0,7);cx.fill()}cx.globalAlpha=1;return 1});
  if(P.length)requestAnimationFrame(f);else{run=0;cx.clearRect(0,0,innerWidth,innerHeight)}};requestAnimationFrame(f)}
const quake=()=>{if(calm)return;const b=$('#play');b.classList.remove('quake');void b.offsetWidth;b.classList.add('quake')};
/* ---------- first screen ---------- */
const show=id=>document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));
const next=()=>ROAD.find(r=>r[0]>ME.xp);const icon=r=>r[1]==='hero'?`<i style="background-image:url(${HERO[r[2]]})"></i>`:`<i>${FXS[r[2]]}</i>`;
function bar(from=ME.xp){const n=next(),i=n?ROAD.indexOf(n):ROAD.length,a=i?ROAD[i-1][0]:0;return n?`<p><span>Следва: <b>${n[3]}</b></span><span>${ME.xp} / ${n[0]}</span></p><div class="bar"><i style="width:${Math.max(2,(Math.max(from,a)-a)/(n[0]-a)*100)}%" data-w="${(ME.xp-a)/(n[0]-a)*100}"></i></div>`:'<p><span>Имаш всички награди!</span></p>'}
/* the lands: the same towns as on the map; you begin in Sofia and take a neighbour of a land you already have */
const LN=[];for(let r=0;r<3;r++)for(let i=0;i<5;i++)LN.push({id:r*5+i,r,i,n:R.TOWNS[r][i],p:PATHS[r][i+1],bg:[[2,0,3,0,3],[4,2,3,3,0],[2,4,0,0,1]][r][i]});
const near=l=>l.i===0||ME.lands[l.id-1]||(l.i<4&&ME.lands[l.id+1])||LN.some(o=>o.r!==l.r&&o.i===4&&l.i===4&&ME.lands[o.id]),nland=()=>LN.filter(l=>ME.lands[l.id]).length;
let land=0;const pickLand=()=>{const free=LN.filter(l=>!ME.lands[l.id]&&near(l));if(!free.length)return LN[Math.random()*15|0].id;return free.some(l=>l.id===land)?land:free[0].id};
function home(){show('home');A.music('hub-a',.2);land=pickLand();$('#nm').value=ME.nm;const L=LN[land],won=nland();
 $('#hmap').innerHTML=`<svg viewBox="60 50 870 500" role="group" aria-label="Карта на земите"><defs><pattern id="gr" width="1000" height="640" patternUnits="userSpaceOnUse"><image href="art/land.webp" width="1000" height="640" preserveAspectRatio="none"/></pattern></defs><path d="${LAND}" transform="translate(0 16)" fill="#5a3a22"/><path d="${LAND}" fill="url(#gr)" stroke="#fff3c4" stroke-width="5"/><image href="art/mount.webp" x="300" y="222" width="330" height="96"/><image href="art/mount.webp" x="215" y="470" width="190" height="66"/>${PATHS.map((p,r)=>`<path d="${curve(p)}" fill="none" stroke="#5b3d1c" stroke-width="13" stroke-linecap="round"/><path d="${curve(p)}" fill="none" stroke="#f3dca2" stroke-width="8" stroke-linecap="round"/>`).join('')}<image href="art/blue.webp" x="${PATHS[0][0][0]-58}" y="${PATHS[0][0][1]-74}" width="116" height="103"/><image href="art/red.webp" x="${PATHS[0][6][0]-58}" y="${PATHS[0][6][1]-74}" width="116" height="103"/>${LN.map(l=>{const w=ME.lands[l.id],n=near(l),c=w?'#2f7de0':n?'#d8413f':'#77705f';return `<g class="ld ${l.id===land?'on':''} ${w||n?'':'no'}" data-l="${l.id}" ${w||n?'tabindex="0" role="button"':''} aria-label="${l.n}${w?', твоя земя':n?', можеш да я нападнеш':', още е далеч'}" transform="translate(${l.p[0]} ${l.p[1]})"><circle r="38" fill="#0000"/><circle class="rg" r="27" fill="none" stroke="#ffd257" stroke-width="6"/><circle r="20" fill="${c}" stroke="#fff" stroke-width="4"/><path d="M-6 10v-21l15 5-12 6v10z" fill="#fff"/><text y="42">${l.n}</text></g>`}).join('')}</svg>`;
 $('#lnm').innerHTML=won===15?'<b>Цялата карта е твоя!</b> Играй където искаш':`<b>${ME.lands[land]?'Пази':'Превземи'} ${L.n}</b> ${won} от 15 земи`;
 $('#hs').innerHTML=HERO.map((h,i)=>{const j=JOB[R.JOBS[i]];return `<button data-h="${i}" class="${ME.h===i?'on':''} ${has('hero',i)?'':'no'}" style="background-image:url(${h})" aria-label="${j[0]}${has('hero',i)?'':', още е заключен'}" ${has('hero',i)?'':'disabled'}><i>${j[1]}</i></button>`}).join('');const j=JOB[R.JOBS[ME.h]];$('#jb').innerHTML=`<b>${j[1]} ${j[0]}</b> ${j[2]}: ${j[3]}`;
 $('#rw').innerHTML=bar()+`<p style="margin-top:6px;align-items:center"><span>Твоят удар</span><span>${FXS.map((f,i)=>`<button data-f="${i}" aria-label="Удар ${i+1}" ${has('fx',i)?'':'disabled'} style="width:44px;height:44px;font-size:22px;border-radius:12px;background:${ME.fx===i?'#ffd257':'#fff2'};${has('fx',i)?'':'filter:grayscale(1);opacity:.35'}">${f}</button>`).join(' ')}</span></p>`}
const chose=e=>{const g=e.target.closest?.('.ld');if(!g||g.classList.contains('no'))return;keep();land=+g.dataset.l;A.fx.pick();const l=land;home();if(land!==l){land=l;home0()}};
const home0=()=>{document.querySelectorAll('.ld').forEach(g=>g.classList.toggle('on',+g.dataset.l===land));$('#lnm').innerHTML=`<b>Пази ${LN[land].n}</b> ${nland()} от 15 земи`};
$('#hmap').addEventListener('click',chose);$('#hmap').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();chose(e)}});
$('#home').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;A.wake();if(b.dataset.h){ME.h=+b.dataset.h;save();A.fx.pick();home()}else if(b.dataset.f){ME.fx=+b.dataset.f;save();A.fx.right(1);const r=b.getBoundingClientRect();burst(r.x+22,r.y,16,['#ffd257','#fff'],{e:FXS[ME.fx]});home()}else if('fr' in b.dataset){keep();A.fx.pick();lobby()}else if(b.dataset.go){keep();A.fx.power();solo(b.dataset.go)}});
const keep=()=>{ME.nm=$('#nm').value.trim().slice(0,12);save()};
/* ---------- the match on screen ---------- */
let S=null,me=0,up=null,H=null,cur=null,pts=0,roads={},ready=new Set,tmr=0,log=[],last='full';
const team=i=>S.pl[i].team,mine=()=>S.pl[me];let F=null;
const curve=p=>{let d='M'+p[0];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return d};
function board(land){const b=$('#board');b.innerHTML='<div id="field"></div><b id="pt" class="f">0</b><div id="btns"><button data-m aria-label="Звук">'+(A.isOn()?'🔊':'🔇')+'</button><button data-x aria-label="Изход">✕</button></div>';F=new Field($('#field'),S,me,{speed:SP,burst,fx:FXS[ME.fx]});F.hearts=()=>tops(F.hp);$('#field').style.setProperty('--bg',`url(art/b${LN[land]?.bg||0}.webp)`)}
function tops(hp=S.hearts){[0,1].forEach(t=>{const n=R.MODES[S.mode].hearts;$(`#c${t} b`).innerHTML='♥'.repeat(Math.max(0,hp[t]))+`<s>${'♥'.repeat(n-Math.max(0,hp[t]))}</s>`});const storm=R.MODES[S.mode].storm,left=5-S.r%5;$('#mid').innerHTML=`<b>Рунд ${S.r}</b>`+(S.r>=storm?'⚡ Буря: всичко е двойно':S.dragon>=0?`🐉 с ${S.dragon?'червените':'сините'}`:`🐉 след ${left===5&&S.r?5:left}`)}
const say=(t,s='')=>{const e=$('#say');e.innerHTML=t+(s?`<small>${s}</small>`:'');e.classList.remove('on');void e.offsetWidth;e.classList.add('on')};
const pan=h=>{const p=$('#pan');clearTimeout(tmr);if(h)$('#say').classList.remove('on');p.innerHTML=h||'';p.classList.toggle('on',!!h)};
const clock=ms=>{const i=$('.tm i');if(i)i.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:ms/SP,fill:'forwards'})};
const tick=(i,on)=>F?.tick(i,on);
const ON={
 start(m){S=m.s;roads={};pts=0;log=[];show('play');land=S.land??0;board(land);tops();pan();A.music('fight-a',.16);const o=mine().team;say(LN[land].n+'!',o?'Превземете синия замък':'Превземете червения замък')},
 pick(m){S=m.s;roads={};cur={};ready.clear();F.set(S);tops();F.storm();pan(`<div class="tip"><b class="f">Избери път</b><div class="tm"><i></i></div></div>`);clock(m.ms);F.pick(NAMES,COL,r=>{if(roads[me]!=null)return;A.fx.pick();up({t:'road',road:r})})},
 road(m){roads[m.i]=m.road;F.go(m.i,m.road)},
 ask(m){const r=roads[me]??0,q=deal(BY[m.q[me]]);F.closed();cur={q,r,end:Date.now()+m.ms/SP-1600/SP};S.pl.forEach(p=>tick(p.id,0));
  pan(`<div class="card" style="--c:${COL[r]}"><div class="tm"><i></i></div><p class="qq"><small>${NAMES[r][0]}${ME.miss[q.id]?' 💪 стар познайник':''}</small>${esc(q.q)}</p><div class="an">${q.a.map((a,i)=>`<button data-a="${i}">${esc(a)}</button>`).join('')}</div></div>`);clock(m.ms)},
 done(m){ready.add(m.i);tick(m.i,1);const w=$('.wt');if(w)w.textContent=wt()},
 res(m){S=m.s;clearTimeout(cur.auto);if(m.ans[me]?.none&&cur.q&&!cur.done)miss(cur.q);pan();A.duck(.1);F.battle(m,say).then(()=>{tops();A.duck(.16)})},
 num(m){const n=BY[m.id];ready.clear();S.pl.forEach(p=>tick(p.id,0));cur={n,g:Math.round((n.lo+n.hi)/2),num:1};F.dragon(-1,1);A.fx.dragon();
  pan(`<div class="card"><div class="hd dr" style="background-image:url(art/title.webp);background-position:center 22%"><span class="f">🐉 Кой ще спечели дракона?</span><span>Най-близкият отговор печели</span></div><div class="tm"><i></i></div><p class="qq">${esc(n.q)}</p><div class="num"><button data-s="-1" aria-label="По-малко">−</button><b id="ng"></b><button data-s="1" aria-label="Повече">+</button></div><input type="range" min="0" max="1000" value="500" aria-label="Твоето число"><div class="pw"><button class="on" data-g>Това е моето число</button></div></div>`);clock(m.ms);setN(cur.g)},
 numres(m){S=m.s;const n=BY[m.id],b=m.best,L=m.gs.map((g,i)=>({g,i})).filter(x=>x.g!=null).sort((a,c)=>Math.abs(a.g-n.n)-Math.abs(c.g-n.n));const w=b&&team(b.i)===mine().team;
  pan(`<div class="card"><p class="qq">${esc(n.q)}<br><b class="f" style="font-size:1.5em;color:#a8502f">${n.n} ${n.u}</b></p><p class="why">${esc(n.why)}</p><div class="gs">${L.map((x,k)=>`<div class="${k?'':'w'}"><i style="background:${team(x.i)?'var(--r)':'var(--b)'}"></i><span>${esc(S.pl[x.i].n)}${x.i===me?' (ти)':''}</span><b>${x.g}</b></div>`).join('')}</div></div>`);
  if(w){A.fx.right(4);burst(innerWidth/2,innerHeight*.4,50,['#ffd257','#fff'],{e:'🐉'})}else A.fx.wrong();if(b?.i===me)pay(30,innerWidth/2,innerHeight*.5);F.dragon(b?team(b.i):-1);
  setTimeout(()=>{pan();say(w?'Драконът е с нас!':'Драконът е с тях!',w?'Ударите ви са двойни в следващия рунд':'Дръжте се заедно този рунд');tops()},4600/SP)},
 over(m){S=m.s;pan();H=null;const h=F;h.root.classList.add('fin');say(S.over.win===mine().team?'Победа!':'Замъкът падна!');A.fx.castle(S.over.win===mine().team);h.shake();setTimeout(()=>F===h&&finish(),calm?300:1700/SP)}
};
const wt=()=>{const l=S.pl.filter(p=>!ready.has(p.id)&&!p.away);return l.length?'Още мислят: '+l.map(p=>p.n).join(', '):'Всички са готови!'};
function pay(n,x,y){pts+=n;fly(x,y,()=>{const r=$('#pt')?.getBoundingClientRect();return r?[r.x+12,r.y+12]:[40,innerHeight-40]},Math.min(10,3+n/6|0),'+'+n);setTimeout(()=>{const e=$('#pt');if(e)e.textContent=pts},620)}
function miss(q){ME.miss[q.id]=1;save();if(!log.some(l=>l.id===q.id))log.push(q)}
function setN(v){const n=cur.n;cur.g=Math.max(n.lo,Math.min(n.hi,Math.round(v)));$('#ng').textContent=`${cur.g} ${n.u}`}
$('#play').addEventListener('input',e=>{if(cur?.num)setN(cur.n.lo+(cur.n.hi-cur.n.lo)*e.target.value/1000)});
$('#play').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('m' in d){b.textContent=A.toggle()?'🔊':'🔇'}
 else if('x' in d){leave();pan();home()}
 else if(d.a!=null){if(cur.done)return;cur.done=1;const ok=+d.a===cur.q.ok,r=b.getBoundingClientRect(),p=mine(),c=ok?p.combo+1:0;document.querySelectorAll('.an button').forEach((x,i)=>x.classList.add(i===cur.q.ok?'ok':x===b?'bad':'dim'));const why=q=>`<p class="why">${q}${esc(cur.q.why)}</p>`;
  if(ok){const g=10+Math.min(c-1,5)*4;A.fx.right(c);burst(r.x+r.width/2,r.y+r.height/2,30+c*6,['#ffd257','#7de08a','#fff'],{e:FXS[ME.fx],v:260+c*25});quake();pay(g,r.x+r.width/2,r.y);let ti=c>=6?`Легенда! ${c} поред!`:c>=3?`${c} поред!`:['Точно така!','Браво!','Силно!'][Math.random()*3|0];if(ME.miss[cur.q.id]){delete ME.miss[cur.q.id];save();ti='Победи стария познайник!'}
   const j=JOB[R.job(p)],full=p.ch>=R.FULL,K=cur;const f=S.front[cur.r]*(p.team?-1:1);setTimeout(()=>{if(cur!==K)return;$('.card .an').outerHTML=why(`<b class="y">${ti}</b>`)+`<div class="mv ${full?'':'t'}">${full?`<button class="pw" data-v="pow"><i>${j[1]}</i><b>${j[2]}</b><small>${j[3]}</small></button>`:''}${['atk','def','save'].map(v=>`<button data-v="${v}" class="${v}"><i>${MV[v][0]}</i><b>${v==='atk'&&f===2?'Удари замъка':v==='def'&&f===-2?'Пази замъка':MV[v][1]}</b><small>${MV[v][2]}</small></button>`).join('')}</div>`;$('.card').classList.add('go2');A.fx.tap()},620/Math.min(SP,3));cur.auto=setTimeout(()=>{if(cur===K&&!K.sent)move('atk')},Math.max(900,cur.end-Date.now()))}
  else{A.fx.wrong();miss(cur.q);const e=document.createElement('div');e.innerHTML=why('<b class="n">Почти! Този рунд геройят ти събира сили</b>'.replace('геройят','героят'))+'<p class="wt"></p>';$('.card').append(e);ready.add(me);$('.wt').textContent=wt();up({t:'ans',ok:false})}}
 else if(d.v)move(d.v)
 else if(d.s){const n=cur.n,st=Math.max(1,Math.round((n.hi-n.lo)/200));setN(cur.g+st*d.s);$('#pan input').value=(cur.g-n.lo)/(n.hi-n.lo)*1000;A.fx.tap()}
 else if('g' in d){if(cur.done)return;cur.done=1;A.fx.pick();$('.card .pw').outerHTML='<p class="wt"></p>';ready.add(me);$('.wt').textContent=wt();up({t:'guess',g:cur.g})}});
function move(v){if(cur.sent||!cur.q)return;cur.sent=1;clearTimeout(cur.auto);A.fx.power();document.querySelectorAll('.mv button').forEach(b=>b.classList.add(b.dataset.v===v?'on':'dim'));const e=document.createElement('p');e.className='wt';$('.card')?.append(e);ready.add(me);e.textContent=wt();up({t:'ans',ok:true,mv:v})}
/* ---------- the end ---------- */
function finish(){const p=mine(),w=S.over.win===p.team,b=w?150:60,from=ME.xp;ME.xp+=pts+b;ME.games++;let nl=null;if(w){ME.wins++;if(!ME.lands[land]){ME.lands[land]=1;nl=LN[land]}}save();const nw=ROAD.filter(r=>r[0]>from&&r[0]<=ME.xp),mates=S.pl.filter(x=>x.team===p.team),best=[...mates].sort((a,c)=>c.right-a.right)[0];show('end');const E=$('#end');E.className='scr on '+(w?'w':'l');E.style.backgroundImage=`url(art/${w?'win':'title'}.webp)`;A.music(w?'hub-a':'still-a',.18);w?A.fx.win():A.fx.lose();
 if(w)for(let i=0;i<6;i++)setTimeout(()=>burst(Math.random()*innerWidth,innerHeight*(.15+Math.random()*.3),50,['#ffd257','#ff7d5c','#6bb8ff','#fff','#7de08a'],{v:380}),i*330);
 const hl=Math.max(0,S.hearts[1-p.team]),nr=ROAD.find(r=>r[0]>ME.xp),nx=[];if(!w&&hl<=2)nx.push(hl===1?'Оставаше <b>само едно сърце</b> до победата.':'Оставаха <b>две сърца</b> до победата.');if(nr)nx.push(`Още <b>${nr[0]-ME.xp} точки</b> до: ${nr[3]}.`);const fr=LN.filter(l=>!ME.lands[l.id]&&near(l));if(w&&fr.length)nx.push(`Сега можеш да нападнеш: <b>${fr.slice(0,3).map(l=>l.n).join(', ')}</b>.`);
 E.innerHTML=`<h2>${w?'Победа!':hl<=1?'Толкова близо!':'Добра битка!'}</h2><p class="goal f" style="font-size:20px;text-align:center">${w?`Замъкът падна! Герой на битката: ${esc(best.n)}`:'Другите взеха замъка. Готови ли сте за реванш?'}</p><div class="st"><div><b>${p.right}/${p.all}</b>верни отговора</div><div><b>${p.best}</b>най-много поред</div><div><b>${p.towns}</b>взети градове</div><div><b>${p.hits}</b>удари по замъка</div></div>
 ${nl?`<div class="un"><i>🚩</i><span><b class="f">${nl.n} е твоя земя!</b><br>${nland()} от 15 земи</span></div>`:''}${nw.map(r=>`<div class="un">${icon(r)}<span><b class="f">Спечели!</b><br>${r[3]}</span></div>`).join('')}<div class="rw"><p><span>+${pts} от битката, +${b} ${w?'за победата':'за смелостта'}</span></p>${bar(from)}</div><p class="nx">${nx.join(' ')}</p><div class="go"><button class="btn" data-again>${w&&!RM?'Следваща земя':'Още една битка'}</button><button class="btn s" data-home>Карта</button></div>
 ${log.length?`<div class="ls"><h3>Следващия път ще ги победиш</h3>${log.slice(0,6).map(q=>`<p>${esc(q.q)}<br><b>${esc(q.a[q.ok])}</b>${q.why&&q.why.replace(/\.$/,'').toLowerCase()!==q.a[q.ok].toLowerCase()?' '+esc(q.why):''}</p>`).join('')}</div>`:''}`;setTimeout(()=>{const i=$('#end .bar i');if(i)i.style.width=Math.min(100,i.dataset.w)+'%'},500)}
$('#end').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;A.fx.pick();if('again' in b.dataset){if(!RM){land=pickLand();solo(last)}else if(RM.host){land=pickLand();begin(last)}else{b.textContent='Чакаме водача…';b.disabled=true}}else{leave();home()}});
/* ---------- a match against computer players, or with friends ---------- */
const copy=x=>JSON.parse(JSON.stringify(x));
const BOTS=()=>['Вихра','Камен','Лили','Борил','Яна'].sort(()=>Math.random()-.5);
/** people: [{n,h,team,k}] with me first; computer players fill both teams up to three. */
function match(mode,people){last=mode;if(H)H.dead=true;const nm=BOTS(),free=[0,1,2,3,4,5,6,7].filter(i=>!people.some(p=>p.h===i)).sort(()=>Math.random()-.5),hero=t=>{const js=pl.filter(p=>p.team===t).map(p=>R.JOBS[p.h]),k=free.findIndex(i=>!js.includes(R.JOBS[i]));return free.splice(Math.max(0,k),1)[0]??0},pl=people.map(p=>({...p}));
 [0,1].forEach(t=>{for(let n=pl.filter(p=>p.team===t).length;n<3;n++)pl.push({n:nm.pop()+' 🤖',h:hero(t),team:t,bot:1,edge:[.03,-.03,0][n]})});[0,1].forEach(t=>pl.filter(p=>p.team===t).forEach((p,i)=>p.fav=i));
 H=new Host({pl,mode,old:window.atlasLessons,speed:SP,missed:Object.keys(ME.miss),cast:m=>{const c=copy(m);if(RM)RM.net.send({t:'g',m:c});ON[m.t](copy(m))}});const h=H;h.s.land=land;me=0;up=m=>h.take(0,m);h.run()}
const solo=mode=>match(mode,[{n:ME.nm||'Ти',h:ME.h,team:0}]);
/* ---------- the room ---------- */
let RM=null;
function leave(){if(H)H.dead=true;H=null;if(RM){try{RM.net?.send({t:'bye'})}catch{}RM.net?.close();RM=null}}
const L=$('#lob'),err=t=>{const e=$('#le');if(e)e.textContent=t};
function lobby(c){show('lob');L.innerHTML=`<h2>Играй с приятели</h2><p>До шестима. Един прави стая и праща кода на другите.</p><button class="btn" data-l="make">Направи стая</button><p>или влез в стая:</p><form><input id="cd" maxlength="60" placeholder="Код" aria-label="Код на стаята" autocomplete="off" autocapitalize="none" value="${c||''}"><button class="btn s">Влез</button></form><p id="le" role="alert"></p><button class="btn s" data-l="back">Назад</button>`}
function drawRoom(){if(!RM)return;const m=RM.pl,row=t=>[0,1,2].map(i=>{const p=m.filter(p=>p.team===t)[i];return `<div class="sl ${p?'':'e'}">${p?`<i style="background-image:url(${HERO[p.h]})"></i>${esc(p.n)}${p.k===N.ID?' (ти)':''}`:'<i>🤖</i>компютър'}</div>`}).join('');
 show('lob');L.innerHTML=`<h2>Код: <span class="cd">${RM.code}</span></h2><button class="btn s" data-l="link">Прати на приятел</button><div class="tm2"><div class="b"><h3>Сините</h3>${row(0)}</div><div class="r"><h3>Червените</h3>${row(1)}</div></div><button class="btn s" data-l="swap">Смени отбора</button>${RM.host?'<div class="go"><button class="btn" data-l="full">Започни</button><button class="btn s" data-l="quick">Бърза битка</button></div>':'<p>Чакаме водача да започне…</p>'}<p id="le" role="alert"></p><button class="btn s" data-l="back">Излез</button>`}
const tell=()=>{drawRoom();RM.net.send({t:'room',pl:RM.pl})},room6=t=>RM.pl.filter(p=>p.team===t).length<3;
const MSG={login:'Първо влез в профила си в сайта, после се върни тук.',net:'Няма връзка. Опитай пак след малко.'};
async function enter(c,host){leave();err('Свързваме се…');const R0={code:c,host,pl:host?[{n:ME.nm||'Водач',h:ME.h,team:0,k:N.ID}]:[],play:false};let ok=false;
 try{R0.net=await N.room(c,m=>{if(RM!==R0)return;
   if(host){const p=R0.pl.find(p=>p.k===m.k);
    if(m.t==='hi'){if(p){R0.net.send({t:'room',pl:R0.pl});return}if(R0.pl.length>5||H){R0.net.send({t:'no',to:m.k});return}const n=[0,1].map(t=>R0.pl.filter(p=>p.team===t).length);R0.pl.push({n:String(m.n||'Приятел').slice(0,12),h:Math.max(0,Math.min(7,m.h|0)),team:n[0]<3?0:1,k:m.k});A.fx.power();if($('#lob').classList.contains('on'))tell();else R0.net.send({t:'room',pl:R0.pl})}
    else if(m.t==='swap'&&p&&!H&&room6(1-p.team)){p.team=1-p.team;tell()}
    else if(m.t==='bye')gone(m.k);
    else if(m.t==='up'&&H&&m.m){const i=H.s.pl.findIndex(q=>q.k===m.k);if(i>0)H.take(i,m.m)}}
   else if(m.t==='room'){ok=true;R0.pl=m.pl;R0.boss=m.k;if(!m.pl.some(p=>p.k===N.ID))return;if(!R0.play)drawRoom()}
   else if(m.t==='no'&&m.to===N.ID){leave();lobby();err('Стаята е пълна или вече играе. Опитай след битката.')}
   else if(m.t==='bye'&&m.k===R0.boss)gone(m.k);
   else if(m.t==='g'&&m.k===R0.boss){if(m.m.t==='start'){const i=m.m.s.pl.findIndex(p=>p.k===N.ID);if(i<0)return;me=i;R0.play=true;last=m.m.s.mode;up=x=>{R0.net.send({t:'up',m:x});if(x.t==='road')ON.road({i:me,road:x.road})}}if(R0.play)ON[m.m.t]?.(m.m);if(m.m.t==='over')R0.play=false}
  },k=>RM===R0&&gone(k));RM=R0}catch(e){lobby(host?'':c);err(MSG[e.message]||MSG.net);if(e.message==='login')$('#le').insertAdjacentHTML('beforeend',' <a href="../index.html">Към входа</a>');return}
 if(host){drawRoom();return}for(let i=0;i<6&&!ok&&RM===R0;i++){R0.net.send({t:'hi',n:ME.nm||'Приятел',h:ME.h});await new Promise(r=>setTimeout(r,900))}if(!ok&&RM===R0){leave();lobby(c);err('Няма такава стая. Провери кода.')}}
/* a friend who leaves is replaced by a computer player; without the leader the match ends */
function gone(k){if(!RM)return;if(RM.host){const p=H?.s.pl.find(p=>p.k===k);if(p){p.bot=1;p.away=1;p.n+=' 🤖';p.edge=0;H.left?.();delete p.away}if(RM.pl.some(p=>p.k===k)){RM.pl=RM.pl.filter(p=>p.k!==k);if(L.classList.contains('on'))tell()}}else if(k===RM.boss){leave();pan();lobby();err('Водачът излезе от стаята.')}}
const begin=mode=>match(mode,RM.pl);
L.addEventListener('submit',e=>{e.preventDefault();const c=N.clean($('#cd').value);c?enter(c,false):err('Кодът има пет знака.')});
L.addEventListener('click',async e=>{const l=e.target.closest('[data-l]')?.dataset.l;if(!l)return;A.fx.pick();
 if(l==='make')enter(N.code(),true);else if(l==='back'){leave();home()}else if(l==='full'||l==='quick')begin(l);
 else if(l==='swap'){if(RM.host){const p=RM.pl[0];if(room6(1-p.team)){p.team=1-p.team;tell()}}else RM.net.send({t:'swap'})}
 else if(l==='link'){const u=location.origin+location.pathname+'#k='+RM.code;try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'Битка за замъка',url:u});else{await navigator.clipboard.writeText(u);err('Връзката е копирана. Прати я!')}}catch{err(u)}}});
document.addEventListener('pointerdown',()=>A.wake(),{once:true});home();{const c=/^#k=/.test(location.hash)&&N.clean(location.hash);if(c){history.replaceState(null,'',location.pathname+location.search);lobby(c);if(ME.nm)enter(c,false)}}
if(Q.has('test'))window.T={get S(){return S},get cur(){return cur},get roads(){return roads},get H(){return H},get RM(){return RM},get me(){return me},get F(){return F},home,LN,ME,BY};
