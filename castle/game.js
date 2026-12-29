import {LAND,PATHS} from './map.js';import * as R from './rules.js';import {bank,NUM,ROADS,deal} from './questions.js';import {Host} from './host.js';import * as A from './audio.js';import * as N from './net.js';
const $=q=>document.querySelector(q),el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild},esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const Q=new URLSearchParams(location.search),SP=+Q.get('speed')||1,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const HERO=[1,2,3,4,5,6,7,8].map(i=>`art/h${i}.webp`);
const NAMES=[['Природа','Небе, светлина и планети'],['Български','Думи и техните значения'],['География','Земята и нейните форми']],COL=['#5fcf63','#ffc53d','#ff8f5a'];
/* the reward road: always the same, always visible, nothing random */
const FXS=['⭐','🔥','⚡','🌸','❄️'];
const ROAD=[[250,'fx',1,'Огнен удар'],[800,'hero',4,'Нов герой: Лунната пазителка'],[1600,'fx',2,'Удар с мълния'],[2600,'hero',5,'Нов герой: Слънчевият рицар'],[3800,'fx',3,'Цветна буря'],[5200,'hero',6,'Нов герой: Крал Лисан'],[7000,'fx',4,'Леден удар'],[9000,'hero',7,'Нов герой: Малкият дракон']];
const load=()=>{try{return JSON.parse(localStorage.getItem('castle.me'))||{}}catch{return {}}};const ME=Object.assign({nm:'',h:0,fx:0,xp:0,games:0,wins:0,miss:{}},load());const save=()=>localStorage.setItem('castle.me',JSON.stringify(ME));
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
function home(){show('home');A.music('hub-a',.2);$('#nm').value=ME.nm;$('#hs').innerHTML=HERO.map((h,i)=>`<button data-h="${i}" class="${ME.h===i?'on':''} ${has('hero',i)?'':'no'}" style="background-image:url(${h})" aria-label="Герой ${i+1}${has('hero',i)?'':', още е заключен'}" ${has('hero',i)?'':'disabled'}></button>`).join('');$('#rw').innerHTML=bar()+`<p style="margin-top:8px;align-items:center"><span>Твоят удар</span><span>${FXS.map((f,i)=>`<button data-f="${i}" aria-label="Удар ${i+1}" ${has('fx',i)?'':'disabled'} style="width:44px;height:44px;font-size:22px;border-radius:12px;background:${ME.fx===i?'#ffd257':'#fff2'};${has('fx',i)?'':'filter:grayscale(1);opacity:.35'}">${f}</button>`).join(' ')}</span></p>`}
$('#home').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;A.wake();if(b.dataset.h){ME.h=+b.dataset.h;save();A.fx.pick();home()}else if(b.dataset.f){ME.fx=+b.dataset.f;save();A.fx.right(1);const r=b.getBoundingClientRect();burst(r.x+22,r.y,16,['#ffd257','#fff'],{e:FXS[ME.fx]});home()}else if('fr' in b.dataset){keep();A.fx.pick();lobby()}else if(b.dataset.go){keep();A.fx.power();solo(b.dataset.go)}});
const keep=()=>{ME.nm=$('#nm').value.trim().slice(0,12);save()};
/* ---------- the match on screen ---------- */
let S=null,me=0,up=null,H=null,cur=null,pts=0,roads={},ready=new Set,tmr=0,log=[],last='full';
const team=i=>S.pl[i].team,mine=()=>S.pl[me],front=(r,t)=>{const f=S.front[r];return t===0?Math.min(2+f,4)+.32:Math.max(4+f,2)-.32};
const at=(r,k)=>{const p=PATHS[r],i=Math.max(0,Math.min(5,Math.floor(k))),u=k-i,a=p[i],b=p[i+1];return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]};
const px=(x,y)=>{const m=$('#board svg').getScreenCTM();return [m.a*x+m.e,m.d*y+m.f]};
const curve=p=>{let d='M'+p[0];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return d};
function board(){const v=innerWidth<641?'45 20 890 600':'0 0 1000 640';
 $('#board').innerHTML=`<svg viewBox="${v}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><pattern id="gr" width="1000" height="640" patternUnits="userSpaceOnUse"><image href="art/land.webp" width="1000" height="640" preserveAspectRatio="none"/></pattern><clipPath id="ci"><circle r="23"/></clipPath>
 <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#062338" flood-opacity=".6"/></filter></defs>
 <g filter="url(#sh)"><path d="${LAND}" transform="translate(0 20)" fill="#5a3a22"/><path d="${LAND}" transform="translate(0 11)" fill="#8a5c34"/><path d="${LAND}" fill="url(#gr)" stroke="#fff3c4" stroke-width="5" stroke-linejoin="round"/></g>
 <image href="art/mount.webp" x="300" y="222" width="330" height="96" opacity=".95"/><image href="art/mount.webp" x="215" y="470" width="190" height="66"/>
 ${PATHS.map((p,r)=>`<path d="${curve(p)}" fill="none" stroke="#5b3d1c" stroke-width="17" stroke-linecap="round"/><path d="${curve(p)}" fill="none" stroke="#f3dca2" stroke-width="11" stroke-linecap="round"/><path class="rl" data-r="${r}" d="${curve(p)}" fill="none" stroke="${COL[r]}" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round"/>`).join('')}
 ${PATHS.map((p,r)=>p.slice(1,6).map((q,i)=>`<g class="town" id="t${r}${i}" transform="translate(${q[0]} ${q[1]})"></g>`).join('')).join('')}
 <g class="cst" id="k0"><image href="art/blue.webp" x="${PATHS[0][0][0]-72}" y="${PATHS[0][0][1]-92}" width="144" height="128"/></g><g class="cst" id="k1"><image href="art/red.webp" x="${PATHS[0][6][0]-72}" y="${PATHS[0][6][1]-92}" width="144" height="128"/></g>
 <image id="drg" href="art/dragon.webp" x="380" y="20" width="240" height="200" style="transition:transform 1.2s,opacity .6s;opacity:0"/>
 <g id="tks">${S.pl.map(p=>`<g class="tk" id="p${p.id}"><g class="in" style="animation-delay:-${p.id*.37}s"><ellipse cy="26" rx="20" ry="6" fill="#0006"/><circle r="27" fill="${p.team?'#d8413f':'#2f7de0'}"/><circle r="27" fill="none" stroke="${p.id===me?'#ffd257':'#fff'}" stroke-width="${p.id===me?6:3}"/><image href="${HERO[p.h]}" x="-24" y="-24" width="48" height="48" clip-path="url(#ci)"/><g class="ck" opacity="0"><circle cx="19" cy="-19" r="11" fill="#37ae56"/><path d="M13.5-19l4 4 7-8" stroke="#fff" stroke-width="3.5" fill="none"/></g></g></g>`).join('')}</g></svg>
 <div id="me"><div class="p" style="background-image:url(${HERO[mine().h]})"></div><div><b class="f" id="pt">0</b><small id="cb"></small><div class="fl"><i></i><i></i><i></i></div></div></div><div id="btns"><button data-m aria-label="Звук">${A.isOn()?'🔊':'🔇'}</button><button data-x aria-label="Изход">✕</button></div>`;
 towns();S.pl.forEach(p=>place(p.id))}
const town=(r,i)=>{const o=R.owner(S,r,i),c=o<0?'#d9d2bd':o?'#d8413f':'#2f7de0',y=innerWidth<641?37:33;return `<ellipse cy="9" rx="23" ry="8" fill="#0005"/><path d="M-17 8v-20h6v-6h6v6h10v-6h6v6h6v20z" fill="#fff1cf" stroke="#4a3216" stroke-width="2.5" stroke-linejoin="round"/><path d="M-4 8v-9a4 4 0 0 1 8 0v9z" fill="#5a3a22"/><path d="M0-14v-29" stroke="#4a3216" stroke-width="3"/><path d="M1-43l25 8-25 9z" fill="${c}" stroke="#0004"/><text y="${y}">${R.TOWNS[r][i]}</text>`};
const towns=()=>{for(let r=0;r<3;r++)for(let i=0;i<5;i++)$(`#t${r}${i}`).innerHTML=town(r,i)};
/* where a hero stands: at home until a road is picked, then at the front of that road */
function place(i,dash){const p=S.pl[i],r=roads[i],g=$('#p'+i);let x,y;if(r==null){const c=PATHS[0][p.team?6:0],k=S.pl.filter(q=>q.team===p.team).indexOf(p);x=c[0]+(k-1)*50;y=c[1]+62+(k===1?8:0)}else{const m=S.pl.filter(q=>q.team===p.team&&roads[q.id]===r),k=m.indexOf(p),a=at(r,dash!=null?dash:front(r,p.team));x=a[0]+(p.team?1:-1)*(dash!=null?14:0)+(p.team?1:-1)*(k%2)*28;y=a[1]-20-(k-(m.length-1)/2)*30}
 g.classList.toggle('dash',dash!=null);g.style.transform=`translate(${x}px,${y}px)`;return [x,y]}
function tops(){[0,1].forEach(t=>{const n=R.MODES[S.mode].hearts;$(`#c${t} b`).innerHTML='♥'.repeat(Math.max(0,S.hearts[t]))+`<s>${'♥'.repeat(n-Math.max(0,S.hearts[t]))}</s>`});const storm=R.MODES[S.mode].storm,left=5-S.r%5;$('#mid').innerHTML=`<b>Рунд ${S.r}</b>`+(S.r>=storm?'⚡ Буря: ударите са двойни':S.dragon>=0?`🐉 с ${S.dragon?'червените':'сините'}`:`🐉 след ${left===5&&S.r?5:left}`)}
function hud(){const p=mine();$('#pt').textContent=pts;$('#cb').textContent=p.combo>1?`${p.combo} поред!`:'';document.querySelectorAll('#me .fl i').forEach((e,i)=>e.classList.toggle('on',i<(p.combo%3||(p.combo?3:0))))}
const say=(t,s='')=>{const e=$('#say');e.innerHTML=t+(s?`<small>${s}</small>`:'');e.classList.remove('on');void e.offsetWidth;e.classList.add('on')};
const pan=h=>{const p=$('#pan');clearTimeout(tmr);if(h)$('#say').classList.remove('on');p.innerHTML=h||'';p.classList.toggle('on',!!h)};
const clock=ms=>{const i=$('.tm i');if(i)i.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:ms/SP,fill:'forwards'})};
const tick=(i,on)=>{const c=$(`#p${i} .ck`);if(c)c.setAttribute('opacity',on?1:0)};
const ON={
 start(m){S=m.s;roads={};pts=0;log=[];show('play');board();tops();hud();pan();A.music('fight-a',.16);const o=mine().team;say(o?'Превземи синия замък!':'Превземи червения замък!','Избирай път, отговаряй вярно и върви напред')},
 pick(m){S=m.s;roads={};cur={};ready.clear();S.pl.forEach(p=>{tick(p.id,0);place(p.id)});tops();hud();document.querySelectorAll('.rl').forEach(e=>e.style.opacity=1);const sg=mine().team?-1:1;
  pan(`<div class="rd">${NAMES.map((n,r)=>{const f=S.front[r]*sg,go=f===2,bad=f===-2;return `<button data-r="${r}" style="background-image:url(art/r${r}.webp)">${go?'<em>⚔️ Удари замъка!</em>':bad?'<em class="d">🛡️ Пази замъка!</em>':''}<span><b>${n[0]}</b>${n[1]}</span></button>`}).join('')}</div>`)},
 road(m){roads[m.i]=m.road;S.pl.forEach(p=>roads[p.id]!=null&&place(p.id));if(m.i===me){document.querySelectorAll('.rd button').forEach((b,r)=>{b.classList.toggle('on',r===m.road);b.classList.toggle('off',r!==m.road)})}},
 ask(m){const r=roads[me],q=deal(BY[m.q[r]]);cur={q,r,dbl:0,half:0,t:Date.now()};const p=mine(),b=S.dragon===p.team;
  pan(`<div class="card"><div class="hd" style="background-image:url(art/r${r}.webp)"><span class="f">${NAMES[r][0]}</span><span>${b?'🐉 Отговорът ти удря двойно':ME.miss[q.id]?'💪 Стар познайник':''}</span></div><div class="tm"><i></i></div><p class="qq">${esc(q.q)}</p><div class="an">${q.a.map((a,i)=>`<button data-a="${i}">${esc(a)}</button>`).join('')}</div><div class="pw">${p.half?`<button data-p="half">✂️ Махни два (${p.half})</button>`:''}${p.dbl?`<button data-p="dbl">⚔️ Двоен удар (${p.dbl})</button>`:''}</div></div>`);clock(m.ms)},
 done(m){ready.add(m.i);tick(m.i,1);const w=$('.wt');if(w)w.textContent=wt()},
 res(m){const o=S;S=m.s;A.duck(.1);const a=m.ans[me];if(a?.none&&cur.q){miss(cur.q)}feed(m);S.pl.forEach(p=>tick(p.id,0));let d=150;const act=m.ev.roads.filter(x=>x.d);
  act.forEach(x=>{const win=x.team,ps=S.pl.filter(p=>p.team===win&&roads[p.id]===x.r&&m.ans[p.id].ok),lose=S.pl.filter(p=>p.team!==win&&roads[p.id]===x.r),oldS={front:o.front};const goal=x.hit?(win?.45:5.55):(win?4+x.to-.0:2+x.to);
   setTimeout(()=>{ps.forEach(p=>place(p.id,goal));setTimeout(()=>{const c=at(x.r,goal),q=px(...c);A.fx.clash();quake();burst(q[0],q[1],26,win?['#ff8a6b','#ffd257','#fff']:['#6bb8ff','#ffd257','#fff'],{e:ps.some(p=>p.id===me)?FXS[ME.fx]:null});
     if(x.hit){const k=1-win,cs=PATHS[0][k?6:0],z=px(cs[0],cs[1]-30);A.fx.castle(win===mine().team);burst(z[0],z[1],70,['#ff8a2a','#ffe066','#fff','#6b5a4a'],{v:420,s:8});[$('#k'+k),$('#c'+k)].forEach(e=>{e.classList.remove('hit');void e.getBoundingClientRect();e.classList.add('hit')});tops();say(win===mine().team?'Удар по замъка!':'Удариха замъка ни!',ps.map(p=>esc(p.n)).join(' и '))}
     else{A.fx.town(win===mine().team);const i=win?4+x.to-1+0:x.to+1;say(`${win===mine().team?'Превзехме':'Взеха ни'} ${R.TOWNS[x.r][Math.max(0,Math.min(4,i))]}!`,ps.map(p=>esc(p.n)).join(' и '))}
     towns();S.pl.forEach(p=>roads[p.id]===x.r&&setTimeout(()=>place(p.id),260/SP))},230/SP)},d/SP);d+=x.hit?2300:1150});
  if(!act.length)say('Равни сили!','Никой не отстъпи');setTimeout(()=>{tops();hud();A.duck(.16)},d/SP)},
 num(m){const n=BY[m.id];ready.clear();S.pl.forEach(p=>tick(p.id,0));cur={n,g:Math.round((n.lo+n.hi)/2),num:1};const g=$('#drg');g.style.opacity=1;g.style.transform='translateY(20px)';A.fx.dragon();
  pan(`<div class="card"><div class="hd dr" style="background-image:url(art/title.webp);background-position:center 22%"><span class="f">🐉 Кой ще спечели дракона?</span><span>Най-близкият отговор печели</span></div><div class="tm"><i></i></div><p class="qq">${esc(n.q)}</p><div class="num"><button data-s="-1" aria-label="По-малко">−</button><b id="ng"></b><button data-s="1" aria-label="Повече">+</button></div><input type="range" min="0" max="1000" value="500" aria-label="Твоето число"><div class="pw"><button class="on" data-g>Това е моето число</button></div></div>`);clock(m.ms);setN(cur.g)},
 numres(m){S=m.s;const n=BY[m.id],b=m.best,L=m.gs.map((g,i)=>({g,i})).filter(x=>x.g!=null).sort((a,c)=>Math.abs(a.g-n.n)-Math.abs(c.g-n.n));const w=b&&team(b.i)===mine().team;
  pan(`<div class="card"><p class="qq">${esc(n.q)}<br><b class="f" style="font-size:1.5em;color:#a8502f">${n.n} ${n.u}</b></p><p class="why">${esc(n.why)}</p><div class="gs">${L.map((x,k)=>`<div class="${k?'':'w'}"><i style="background:${team(x.i)?'var(--r)':'var(--b)'}"></i><span>${esc(S.pl[x.i].n)}${x.i===me?' (ти)':''}</span><b>${x.g}</b></div>`).join('')}</div></div>`);
  if(w){A.fx.right(4);burst(innerWidth/2,innerHeight*.4,50,['#ffd257','#fff'],{e:'🐉'})}else A.fx.wrong();if(b?.i===me)pay(30,innerWidth/2,innerHeight*.5);const g=$('#drg');if(b)g.style.transform=`translate(${team(b.i)?300:-300}px,120px) scale(.7)`;setTimeout(()=>{g.style.opacity=0;g.style.transform=''},5200/SP);
  setTimeout(()=>{pan();say(w?'Драконът е с нас!':'Драконът е с тях!',w?'Следващите ви верни отговори удрят двойно':'Дръжте се заедно този рунд');tops()},4600/SP)},
 over(m){S=m.s;pan();H=null;finish()}
};
/* who stood on which road, who was right, and where the road went */
function feed(m){const f=(p)=>{const a=m.ans[p.id];return `<i class="${p.team?'r':''} ${a.ok?'':'x'}" style="background-image:url(${HERO[p.h]})" title="${esc(p.n)}">${a.ok?a.dbl?'<b>⚔️</b>':'':'<b>✕</b>'}</i>`};
 $('#say').classList.remove('on');const p=$('#pan');p.classList.add('on');p.innerHTML=`<div class="fd">${m.ev.roads.map(x=>{const l=t=>S.pl.filter(p=>p.team===t&&roads[p.id]===x.r).map(f).join('');return `<div style="--c:${COL[x.r]}"><span>${l(0)}</span><em>${x.d?`<b style="color:${x.d>0?'#7cc0ff':'#ff9a8c'}">${x.d>0?'▶':'◀'}</b>`:'='}<small>${NAMES[x.r][0]}</small></em><span class="e">${l(1)}</span></div>`}).join('')}</div>`}
const wt=()=>{const l=S.pl.filter(p=>!ready.has(p.id)&&!p.away);return l.length?'Още мислят: '+l.map(p=>p.n).join(', '):'Всички са готови!'};
function pay(n,x,y){pts+=n;fly(x,y,()=>{const r=$('#pt')?.getBoundingClientRect();return r?[r.x+12,r.y+12]:[40,innerHeight-40]},Math.min(10,3+n/6|0),'+'+n);setTimeout(()=>{const e=$('#pt');if(e)e.textContent=pts},620)}
function miss(q){ME.miss[q.id]=1;save();if(!log.some(l=>l.id===q.id))log.push(q)}
function setN(v){const n=cur.n;cur.g=Math.max(n.lo,Math.min(n.hi,Math.round(v)));$('#ng').textContent=`${cur.g} ${n.u}`}
$('#play').addEventListener('input',e=>{if(cur?.num)setN(cur.n.lo+(cur.n.hi-cur.n.lo)*e.target.value/1000)});
$('#play').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('m' in d){b.textContent=A.toggle()?'🔊':'🔇'}
 else if('x' in d){leave();pan();home()}
 else if(d.r!=null){if(roads[me]!=null)return;A.fx.pick();up({t:'road',road:+d.r})}
 else if(d.p){if(cur.done||cur[d.p])return;cur[d.p]=1;b.classList.add('on');A.fx.power();if(d.p==='half'){let k=0;[0,1,2,3].sort(()=>Math.random()-.5).forEach(i=>{if(i!==cur.q.ok&&k<2){k++;document.querySelector(`[data-a="${i}"]`).classList.add('gone')}})}}
 else if(d.a!=null){if(cur.done)return;cur.done=1;const ok=+d.a===cur.q.ok,r=b.getBoundingClientRect(),p=mine(),c=ok?p.combo+1:0;document.querySelectorAll('.an button').forEach((x,i)=>x.classList.add(i===cur.q.ok?'ok':x===b?'bad':'dim'));
  let ti,g=0;if(ok){g=(10+Math.min(c-1,5)*4)*(cur.dbl?2:1);A.fx.right(c);burst(r.x+r.width/2,r.y+r.height/2,30+c*6,['#ffd257','#7de08a','#fff'],{e:FXS[ME.fx],v:260+c*25});quake();pay(g,r.x+r.width/2,r.y);if(ME.miss[cur.q.id]){delete ME.miss[cur.q.id];save();ti='Победи стария познайник!'}else ti=c>=6?`Легенда! ${c} поред!`:c>=3?`${c} поред! ${c%3?'Гориш!':'Нова сила!'}`:['Точно така!','Браво!','Силен удар!'][Math.random()*3|0];if(c%3===0)setTimeout(A.fx.power,420)}else{A.fx.wrong();miss(cur.q);ti='Почти!'}
  document.querySelectorAll('#me .fl i').forEach((x,i)=>x.classList.toggle('on',i<(c%3||(c?3:0))));$('#cb').textContent=c>1?`${c} поред!`:'';
  $('.pw').outerHTML=`<p class="why"><b class="${ok?'y':'n'}">${ti}</b>${esc(cur.q.why)}</p><p class="wt"></p>`;ready.add(me);$('.wt').textContent=wt();up({t:'ans',ok,dbl:cur.dbl,half:cur.half})}
 else if(d.s){const n=cur.n,st=Math.max(1,Math.round((n.hi-n.lo)/200));setN(cur.g+st*d.s);$('#pan input').value=(cur.g-n.lo)/(n.hi-n.lo)*1000;A.fx.tap()}
 else if('g' in d){if(cur.done)return;cur.done=1;A.fx.pick();$('.pw').outerHTML='<p class="wt"></p>';ready.add(me);$('.wt').textContent=wt();up({t:'guess',g:cur.g})}});
/* ---------- the end ---------- */
function finish(){const p=mine(),w=S.over.win===p.team,b=w?150:60,from=ME.xp;ME.xp+=pts+b;ME.games++;if(w)ME.wins++;save();const nw=ROAD.filter(r=>r[0]>from&&r[0]<=ME.xp),mates=S.pl.filter(x=>x.team===p.team),best=[...mates].sort((a,c)=>c.right-a.right)[0];show('end');const E=$('#end');E.className='scr on '+(w?'w':'l');E.style.backgroundImage=`url(art/${w?'win':'title'}.webp)`;A.music(w?'hub-a':'still-a',.18);w?A.fx.win():A.fx.lose();
 if(w)for(let i=0;i<6;i++)setTimeout(()=>burst(Math.random()*innerWidth,innerHeight*(.15+Math.random()*.3),50,['#ffd257','#ff7d5c','#6bb8ff','#fff','#7de08a'],{v:380}),i*330);
 E.innerHTML=`<h2>${w?'Победа!':'Толкова близо!'}</h2><p class="goal f" style="font-size:20px;text-align:center">${w?`Замъкът падна! Герой на битката: ${esc(best.n)}`:'Другите взеха замъка. Готови ли сте за реванш?'}</p><div class="st"><div><b>${p.right}/${p.all}</b>верни отговора</div><div><b>${p.best}</b>най-много поред</div><div><b>${p.towns}</b>взети градове</div><div><b>${p.hits}</b>удари по замъка</div></div>
 ${nw.map(r=>`<div class="un">${icon(r)}<span><b class="f">Спечели!</b><br>${r[3]}</span></div>`).join('')}<div class="rw"><p><span>+${pts} от битката, +${b} ${w?'за победата':'за смелостта'}</span></p>${bar(from)}</div><div class="go"><button class="btn" data-again>Още една битка</button><button class="btn s" data-home>Начало</button></div>
 ${log.length?`<div class="ls"><h3>Следващия път ще ги победиш</h3>${log.slice(0,6).map(q=>`<p>${esc(q.q)}<br><b>${esc(q.a[q.ok])}</b>${q.why&&q.why.replace(/\.$/,'').toLowerCase()!==q.a[q.ok].toLowerCase()?' '+esc(q.why):''}</p>`).join('')}</div>`:''}`;setTimeout(()=>{const i=$('#end .bar i');if(i)i.style.width=Math.min(100,i.dataset.w)+'%'},500)}
$('#end').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;A.fx.pick();if('again' in b.dataset){if(!RM)solo(last);else if(RM.host)begin(last);else{b.textContent='Чакаме водача…';b.disabled=true}}else{leave();home()}});
/* ---------- a match against computer players, or with friends ---------- */
const copy=x=>JSON.parse(JSON.stringify(x));
const BOTS=()=>['Вихра','Камен','Лили','Борил','Яна'].sort(()=>Math.random()-.5);
/** people: [{n,h,team,k}] with me first; computer players fill both teams up to three. */
function match(mode,people){last=mode;if(H)H.dead=true;const nm=BOTS(),free=[0,1,2,3,4,5,6,7].filter(i=>!people.some(p=>p.h===i)).sort(()=>Math.random()-.5),pl=people.map(p=>({...p}));
 [0,1].forEach(t=>{for(let n=pl.filter(p=>p.team===t).length;n<3;n++)pl.push({n:nm.pop()+' 🤖',h:free.pop()??0,team:t,bot:1,edge:[.03,-.03,0][n]})});[0,1].forEach(t=>pl.filter(p=>p.team===t).forEach((p,i)=>p.fav=i));
 H=new Host({pl,mode,old:window.atlasLessons,speed:SP,missed:Object.keys(ME.miss),cast:m=>{const c=copy(m);if(RM)RM.net.send({t:'g',m:c});ON[m.t](copy(m))}});const h=H;me=0;up=m=>h.take(0,m);h.run()}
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
if(Q.has('test'))window.T={get S(){return S},get cur(){return cur},get roads(){return roads},get H(){return H},get RM(){return RM},get me(){return me},ME,BY};
