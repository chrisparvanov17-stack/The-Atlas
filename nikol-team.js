/* Fighting together in game 2. Up to four friends fight one monster and everybody answers their own question at the same time.
   The one who started the fight (the host) keeps the count: the monster's life, who has fallen, when a big monster gathers force.
   Everybody else sends only what they answered and how many hearts they have. The host's news carries the last few events,
   so a lost message is repaired by the next one, and many events share one message (live messages are limited).
   Only right answers take life from a monster; the team attack and the broken charge are right answers added together. */
(()=>{'use strict';
let T=null,X=null;
const V=2,MAX=4,WIN=8000,JOIN=2200,REST=12000,BIG=35000,UP=2,IDLE=60000,GONE=20000,LOST=25000,GAP=350;
const RO={a:['⚔️','Удар','Верният ти отговор удря по-силно.'],s:['🛡️','Щит','Верният ти отговор удря и пази приятел при следващата му грешка.'],h:['💚','Лек','Верният ти отговор удря и лекува ранен приятел.']},ORD=['a','s','h','a'];
const num=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d},nm=n=>String(n||'Приятел').slice(0,20),now=()=>Date.now();
/* where each friend stands: beside each other, facing the monster */
const SLOT=[0,.55,-.55,1.05],slot=i=>SLOT[i]||0;

function fight(u){const {cp,m,o}=u,host=cp.host,Q=[],giant=!!m.giant;
 let on=0,cur='',over=0,save=null,dn=0,life=0,tries=0,role=RO[X.g2().role]?X.g2().role:null,el=null,shown='',meT=null,hurry=0;
 const me=()=>cp.party.find(p=>p.k===cp.me),of=k=>cp.party.find(p=>p.k===k),up=()=>cp.party.filter(p=>!p.d),team=()=>cp.party.length>1;
 /* one hit never ends the fight before the friends had their turn */
 const cap=r=>giant?1:Math.max(1,Math.ceil(m.max/(o.boss?cp.party.length*5:Math.max(3,cp.party.length*2.5))*(r==='a'?1.25:1)));

 const capk=(r,d)=>Math.ceil(cap(r)*num(d.pk,1,2,1));

 /* ---------- the host's count ---------- */
 let M0=m.max,ch=0,lastA=0,win=null,winT=null,rest=0,big=null,bigT=null,ids=0,mk=null,lastS=0,stT=null;const EV=[];
 const wire=()=>{const t=now();return {v:V,party:cp.party.map(p=>({k:p.k,n:p.n,h:p.h,mx:p.mx,r:p.r,s:p.s?1:0,d:p.d?1:0,L:p.L,sv:p.sv||0})),ev:EV,ch,th:need2(),mk,w:win&&{id:win.id,ks:win.ks,l:Math.max(0,win.end-t)},big:big&&{id:big.id,ks:big.ks,need:big.need,l:Math.max(0,big.end-t)}}};
 /* only bosses and giants gather force; everybody is hurt by their own wrong answers alone */
 const need2=()=>up().length*4+2,big1=()=>o.boss||giant;
 function flush(){if(!host||cp.ended)return;const w=GAP-(now()-lastS);clearTimeout(stT);if(w>0){stT=setTimeout(flush,w);return}lastS=now();u.send(wire())}
 function event(e){e.i=++ids;EV.push(e);while(EV.length>7)EV.shift();flush();happen(e)}
 function resize(n,joined){if(giant)return;const was=m.max,to=Math.round(M0*(1+.7*(n-1)));m.hp=joined?m.hp+to-was:Math.max(1,Math.ceil(m.hp*to/was));m.max=to}
 function sync(p,d){if(num(d.L,0,99,0)!==p.L)return;p.mx=num(d.mx,1,60,p.mx);p.h=num(d.h,0,p.mx,p.h);p.s=d.s?1:0;if(RO[d.r])p.r=d.r;if(p.h<=0&&!p.d){p.d=1;p.sv=0;event({t:'down',k:p.k});if(big)big.need=Math.min(big.need,Math.max(1,up().length));
  if(!up().length){cp.all=1;setTimeout(()=>{if(!over&&!up().length){over=1;u.finish(false)}},1300)}else broke()}}
 function rise(p,by){p.d=0;p.L++;p.h=by?.r==='h'?p.mx:Math.ceil(p.mx/2);p.sv=0;p.at=now();event({t:'up',k:p.k,by:by?.k||'',h:p.h,L:p.L})}
 function charge(n){if(big||!big1())return;ch+=n;strike()}
 function strike(){if(big||over||ch<need2())return;const w=lastA+7000-now();if(w>0){clearTimeout(strike.t);strike.t=setTimeout(strike,w+20);return}ch=0;lastA=now();gather()}
 /* a big monster gathers force: different friends must answer right before the time is over */
 function gather(){const a=up().filter(p=>now()-p.at<IDLE).length;big={id:++ids,ks:[],need:Math.max(1,a>2?a-1:a),end:now()+BIG};clearTimeout(bigT);bigT=setTimeout(()=>{if(!big||over)return;big=null;lastA=now();event({t:'fail'})},BIG);event({t:'gather'})}
 function broke(){if(!big||big.ks.length<big.need)return;const ks=big.ks;big=null;clearTimeout(bigT);ch=-up().length*2;lastA=now();unite(ks,1)}
 function unite(ks,brk){win=null;clearTimeout(winT);rest=now()+REST;const d=giant?0:Math.max(ks.length,Math.round(cap()*.6*ks.length));m.hp-=d;event({t:'team',ks,dmg:d,brk:brk?1:0,hp:Math.max(0,m.hp)});dealt()}
 function dealt(){u.bar();if(m.hp<=0&&!over){lastS=0;flush();clearTimeout(stT);u.emit({t:'end',won:true});setTimeout(()=>u.emit({t:'end',won:true}),900);/* twice: nobody may miss the win */cp.ended=1;finale()}else flush()}
 function answered(p,d){if(over)return;const right=!!d.right,t=now();p.at=t;sync(p,d);
  if(p.d){if(right&&++p.sv>=UP)rise(p,null);else flush();return}
  if(p.k===cp.me&&(d.sp||!right))event({t:right?'hit':'miss',k:p.k,sp:d.sp||'',dmg:Math.min(capk(p.r,d),num(d.dmg,0,999,0))});
  if(!right){charge(2);flush();return}
  const f=d.save&&of(d.save);if(f&&f.d)rise(f,p);
  else{if(d.sp){m.hp-=Math.min(capk(p.r,d),num(d.dmg,0,999,0));mk=/^[fwsnl]$/.test(d.mk)?d.mk:null}
   if(m.hp<=0){dealt();return}
   if(d.pa==='s'&&!giant){for(const a of up())if(!a.s){a.s=1;event({t:'shield',k:a.k,by:p.k})}}
   else if(d.pa==='h'&&!giant){for(const a of up())if(a.h<a.mx){a.h=Math.min(a.mx,a.h+2);event({t:'heal',k:a.k,by:p.k,n:2})}}
   else if(p.r==='s'){const a=up().filter(q=>!q.s).sort((a,b)=>(a===p)-(b===p)||a.h/a.mx-b.h/b.mx)[0];if(a){a.s=1;event({t:'shield',k:a.k,by:p.k})}}
   else if(p.r==='h'){const a=up().filter(q=>q.h<q.mx).sort((a,b)=>a.h/a.mx-b.h/b.mx)[0],n=m.dmg>2?2:1;if(a){a.h=Math.min(a.mx,a.h+n);event({t:'heal',k:a.k,by:p.k,n})}}}
  if(big){if(!big.ks.includes(p.k))big.ks.push(p.k);if(big.ks.length>=big.need){broke();return}}
  else if(up().length>1){if(win&&t<win.end){if(!win.ks.includes(p.k))win.ks.push(p.k);const n=win.ks.length;if(n>=up().length){unite(win.ks);return}if(n===2){win.end=Math.min(win.end,t+JOIN);win.id=++ids;clearTimeout(winT);winT=setTimeout(()=>{if(win&&!over&&!big)unite(win.ks)},win.end-t)}}
   else if(t>rest){win={id:++ids,ks:[p.k],end:t+WIN};clearTimeout(winT);winT=setTimeout(()=>{win=null;flush();draw()},WIN)}}
  charge(1);dealt()}
 function drop(k){const i=cp.party.findIndex(p=>p.k===k);if(i<1)return;const n=nm(cp.party[i].n);cp.party.splice(i,1);resize(cp.party.length);if(win)win.ks=win.ks.filter(q=>q!==k);if(big)big.need=Math.min(big.need,Math.max(1,up().length));X.toast(`🚪 ${X.esc(n)} излезе от битката.`);
  if(!up().length){cp.all=1;over=1;u.finish(false);return}broke();if(!team()){win=null;clearTimeout(winT);if(big){big=null;clearTimeout(bigT)}ch=0}flush();u.bar();draw()}
 function join(k,d){if(cp.party.length>=MAX||of(k)){flush();return}if(d.v!==V){X.toast(`${X.esc(nm(d.n))} играе със стара версия. Нека опресни страницата.`,3600);return}
  if(!team())me().at=now();cp.party.push({k,n:nm(d.n),h:num(d.h,1,60,5),mx:num(d.mx,1,60,5),r:RO[d.r]?d.r:ORD[cp.party.length],s:0,d:0,L:0,sv:0,at:now()});m.sh=0;resize(cp.party.length,1);X.toast(`🤝 ${X.esc(nm(d.n))} влезе в битката!`);X.snd('ok');flush();u.bar();draw()}

 /* ---------- what everybody sees ---------- */
 const nameOf=k=>k===cp.me?'Ти':X.esc(nm(of(k)?.n)),rig=k=>k===cp.me?u.me:X.other(k)?.r,over1=k=>{const r=rig(k);return r?r.o.position.clone().add(new T.Vector3(0,2.3,0)):null};
 const say=(k,t,c,cls)=>{const p=over1(k);if(p)X.float(p,t,c,cls)};
 function happen(e){if(over&&e.t!=='team')return;const mine=e.k===cp.me;
  if(e.t==='hit'){if(!mine)friendHit(e)}
  else if(e.t==='miss'){if(!mine)say(e.k,'💨','#ffffff')}
  else if(e.t==='heal'){if(mine&&!dn)u.heal(num(e.n,0,3,1));say(e.k,`+${num(e.n,0,3,1)} ❤️`,'#6cff9a','big');spark(e.k,'#6cff9a');X.snd('coin')}
  else if(e.t==='shield'){if(mine)u.shield(1);say(e.k,e.by===e.k?'🛡️ Щит!':'🛡️ Пазят те!','#7ad7ff','big');spark(e.k,'#7ad7ff');X.snd('ok')}
  else if(e.t==='down'){if(!mine){const f=X.other(e.k);if(f)f.ps='die';say(e.k,'💫','#ffffff','big');X.snd('no')}}
  else if(e.t==='up'){if(save===e.k)save=null;if(mine){dn=0;life=num(e.L,0,99,life+1);tries=0;u.rise(num(e.h,1,60,3));X.toast(e.by&&e.by!==cp.me?`💚 ${nameOf(e.by)} те върна в битката!`:'💪 Пак си на крака!',2600)}else{const f=X.other(e.k);if(f){f.ps='';if(f.r){f.r.lock=0;f.r.name=''}}}say(e.k,'💚 Обратно!','#6cff9a','big');spark(e.k,'#8dffb0');X.snd('free')}
  else if(e.t==='gather'){u.gather();X.snd('rumble')}
  else if(e.t==='fail')X.toast('😤 Изпуснахте общия удар. Следващия път отговорете вярно заедно!',3200);
  else if(e.t==='team')put('team',cb=>together(e,cb));
  draw()}
 const spark=(k,c)=>{const p=over1(k);if(p){p.y-=1;X.spark(p,c,X.q()>1?6:12,4)}};
 function friendHit(e){const f=X.other(e.k),sp=u.spell(e.sp),d=num(e.dmg,0,999,1);if(!f?.r){u.punch(d,0,1);return}
  if(e.sp==='spark'&&!X.calm())X.FA.ally({of:f,o:f.r.o,anim:(k,q)=>X.play(f.r,k,q)},sp.c,()=>u.punch(d,0,1));
  else{X.play(f.r,'cast',{once:true,ts:1.2});setTimeout(()=>{if(!u.on())return;X.sig(sp,f.r.o,m);setTimeout(()=>u.on()&&u.punch(d,0,1),450)},220)}}
 /* everybody who answered runs in and strikes together */
 function together(e,cb){const ks=(Array.isArray(e.ks)?e.ks:[]).slice(0,MAX),L=ks.map(k=>k===cp.me?{me:1,o:u.me.o,anim:(a,q)=>X.play(u.me,a,q)}:(f=>f?.r&&{of:f,o:f.r.o,anim:(a,q)=>X.play(f.r,a,q)})(X.other(k))).filter(Boolean);
  banner(e.brk?'💥 Счупихте атаката му!':'⚡ Общ удар!',ks.map(nameOf).join(' + '));X.FA.say('');
  X.FA.team(L,['#ffd23a','#7ad7ff','#8dffb0','#ff9ad0'],()=>{if(!u.on())return;const d=num(e.dmg,0,9999,0);if(!host&&Number.isFinite(+e.hp))m.hp=Math.min(m.hp,+e.hp);u.bar();if(d)u.big(d)},cb)}
 function banner(a,b){const d=document.createElement('div');d.className='tmH';d.setAttribute('role','status');d.innerHTML=`<b>${a}</b><span>${b}</span>`;X.root().append(d);setTimeout(()=>d.remove(),2100)}

 /* shows wait until the player is not in the middle of their own move, and give the question back afterwards */
 function put(k,f){Q.push({k,f});pump()}
 function next(){if(on||!Q.length)return false;const j=Q.shift();on=1;cur=j.k;u.hide();let d=0;j.f(()=>{if(d)return;d=1;on=0;cur='';if(!u.on())return;if(!next())u.back()});return true}
 const pump=()=>{if(!on&&u.free())next()};
 function finale(){over=1;m.hp=0;u.bar();for(let i=Q.length-1;i>=0;i--)if(Q[i].k!=='team')Q.splice(i,1);const t=now(),go=()=>{if(!u.on())return;if((cur==='team'||Q.length)&&now()-t<5000){setTimeout(go,100);return}Q.length=0;u.win()};draw();pump();go()}

 /* ---------- news from the others ---------- */
 let seq=0,heard=now(),beat=now();
 function got(d){if(cp.ended||d.fid!==cp.fid)return;
  if(host){if(d.t==='join')join(d.k,d);else{const p=of(d.k);if(!p||p.k===cp.me)return;p.gone=0;if(d.t==='ans'){if(d.right&&!p.d&&d.sp)friendHit({k:d.k,sp:d.sp,dmg:Math.min(capk(p.r,d),num(d.dmg,0,999,1))});else if(!d.right)say(d.k,'💨','#ffffff');answered(p,d);if(!over)u.mark(mk)}else if(d.t==='me'){sync(p,d);flush()}else if(d.t==='leave')drop(d.k);draw()}return}
  if(d.t==='ans'&&d.k!==cp.me){const p=of(d.k);if(p&&!p.d){if(d.right&&d.sp)friendHit({k:d.k,sp:d.sp,dmg:Math.min(capk(p.r,d),num(d.dmg,0,999,1))});else if(!d.right)say(d.k,'💨','#ffffff')}return}
  if(d.t==='end'){if(d.won){cp.ended=1;finale()}else if(d.all){cp.ended=1;over=1;setTimeout(()=>u.finish(false),900)}else u.abort('Битката свърши: приятелят ти излезе от нея.');return}
  if(d.t!=='st'||d.v!==V)return;heard=now();const py=Array.isArray(d.party)?d.party.slice(0,MAX):[],i=py.findIndex(p=>p.k===cp.me),first=!cp.got;
  /* two friends joining together: this news can be older than our own join */
  if(i<0){if(first&&py.length<MAX)return;u.abort(first?'Битката е пълна: най-много 4 героя.':'Връзката с битката прекъсна.');return}
  cp.got=1;cp.party=py.map(p=>({k:p.k,n:nm(p.n),h:num(p.h,0,60,5),mx:num(p.mx,1,60,5),r:RO[p.r]?p.r:'a',s:p.s?1:0,d:p.d?1:0,L:num(p.L,0,99,0),sv:num(p.sv,0,9,0)}));
  if(!role)role=me().r;tries=me().sv;m.max=num(d.max,1,9999,m.max);m.hp=num(d.hp,0,m.max,m.hp);ch=num(d.ch,-20,20,0);cp.th=num(d.th,1,20,10);mk=/^[fwsnl]$/.test(d.mk)?d.mk:null;u.mark(mk);
  const t=now(),keep=(a,b)=>!b?null:a&&a.id===b.id?Object.assign(a,{ks:b.ks||[],need:b.need}):{id:b.id,ks:b.ks||[],need:num(b.need,1,MAX,1),end:t+num(b.l,0,BIG,0)};win=keep(win,d.w);big=keep(big,d.big);
  const ev=Array.isArray(d.ev)?d.ev:[];if(first)seq=ev.reduce((a,e)=>Math.max(a,+e.i||0),0);else for(const e of ev)if(+e.i>seq){seq=+e.i;happen(e)}
  for(const p of cp.party){const f=p.k!==cp.me&&X.other(p.k);if(f&&p.d)f.ps='die'}
  u.bar();draw();if(first)u.start(i)}
 const mine=()=>({h:Math.max(0,u.hp()),mx:u.max(),s:u.shielded()?1:0,r:role||me()?.r||'a',L:life});
 /* my answer. The host counts it, the others see it */
 function tell(right,x={}){const d={right:right?1:0,...mine(),...x};if(host){if(right&&d.sp&&!dn){const p=me();d.dmg=Math.min(capk(p.r,d),d.dmg)}answered(me(),d);if(!over){u.mark(mk);u.bar();draw()}}else u.emit({t:'ans',...d})}
 /* k: a rune or the path made this answer stronger, at most twice; pa: the big power of a path helps the whole team */
 function hit(dmg,sp,mark,k=1,pa=''){const d=Math.min(Math.ceil(cap(role)*k),Math.ceil(dmg*(role==='a'?1.25:1)));mk=mark||null;if(!host){m.hp=Math.max(1,m.hp-d);u.mark(mk)}tell(1,{sp,dmg:d,mk,...(k>1?{pk:k}:{}),...(pa==='s'||pa==='h'?{pa}:{})});if(!over)u.bar();return d}
 /* my hearts or my shield changed */
 function mineNow(){if(!team()||cp.ended)return;if(host){sync(me(),mine());flush();draw();return}if(meT)return;meT=setTimeout(()=>{meT=null;if(!cp.ended)u.emit({t:'me',...mine()})},250)}
 function fall(){if(dn)return;dn=1;tries=0;save=null;mineNow();draw()}

 /* ---------- the strip with the team, and one line that says what to do now ---------- */
 const bar=(id,ms,all)=>`<i class="tmT" style="animation-duration:${all}ms;animation-delay:-${Math.max(0,all-ms)}ms"></i>`;
 function step(){const t=now(),b=big&&t<big.end?big:null,down=cp.party.find(p=>p.d&&p.k!==cp.me);
  if(!host&&t-heard>7000)return ['h','bad',`⏳ Чакаме <b>${nameOf(cp.party[0]?.k)}</b>. Връзката се губи.`,''];
  if(dn)return ['d'+tries,'bad',`💫 <b>Падна!</b> Отговори вярно още ${UP-tries>1?UP-tries+' пъти':'веднъж'} и ставаш. Приятел също може да те върне.`,''];
  if(b){const me1=b.ks.includes(cp.me),left=b.need-b.ks.length;return ['b'+b.id+b.ks.length+me1,'bad',`⚠️ <b>${X.esc(m.nm)} събира сила!</b> ${me1?`Ти успя! Трябва още ${left===1?'един приятел':left+' приятели'} да отговори${left===1?'':'т'} вярно.`:b.need>1?`Спрете го: ${b.need} различни герои трябва да отговорят вярно.`:'Отговори вярно, за да го спреш.'} <span class="tmO">${Array.from({length:b.need},(_,i)=>i<b.ks.length?'🟢':'⚪').join('')}</span>`,bar('b',b.end-t,BIG)]}
  if(down)return ['s'+down.k+(save===down.k),'help',save===down.k?`💚 Отговори вярно и ще върнеш <b>${X.esc(down.n)}</b>!`:`🆘 <b>${X.esc(down.n)}</b> падна!`,save===down.k?'':`<button type="button" class="gB" data-tms="${X.esc(down.k)}">💚 Помогни</button>`];
  if(win&&t<win.end&&!win.ks.includes(cp.me))return ['w'+win.id,'go',`⚡ <b>${win.ks.map(nameOf).join(' и ')}</b> ${win.ks.length>1?'удариха':'удари'}! Отговори вярно сега за <b>общ удар</b>!`,bar('w',win.end-t,win.ks.length>1?JOIN:WIN)];
  if(win&&t<win.end)return ['x'+win.id,'go','⚡ Ако и приятел отговори вярно сега, ще ударите <b>заедно</b>!',bar('x',win.end-t,win.ks.length>1?JOIN:WIN)];
  if(!X.g2().tmTip)return ['t'+role,'',`${RO[role||'a'][0]} ${RO[role||'a'][2]} Можеш да смениш ролята си.`,''];return null}
 function draw(){if(over||!team()||cp.ended){el?.remove();el=null;shown='';return}if(!el||!el.isConnected){el=document.createElement('div');el.className='tmS';el.setAttribute('aria-label','Твоят отбор');el.innerHTML='<div class="tmP"></div><div class="tmR" role="group" aria-label="Твоята роля"></div><div class="tmB" role="status"></div>';el.addEventListener('click',press);X.root().append(el);shown=''}
  const r=role||me()?.r||'a',p=cp.party.map(q=>{const my=q.k===cp.me,h=my?Math.max(0,u.hp()):q.h,mx=my?u.max():q.mx,s=my?u.shielded():q.s,d=my?dn:q.d;return `<div class="${my?'me':''} ${d?'dn':''}"><b>${RO[my?r:q.r][0]} ${my?'Ти':X.esc(q.n)}</b><span class="hb"><i style="width:${Math.max(0,Math.min(100,h/mx*100))}%"></i></span><small>${d?'💫 падна':`❤️ ${h}${s?' 🛡️':''}`}</small></div>`}).join('');
  const ro=Object.entries(RO).map(([k,v])=>`<button type="button" data-tmr="${k}" aria-pressed="${k===r}" class="${k===r?'on':''}" title="${v[2]}"><i>${v[0]}</i>${v[1]}</button>`).join(''),s=step(),key=s?s[0]:'';
  const [P,R,B]=el.children;if(P._h!==p)P.innerHTML=P._h=p;if(R._h!==ro)R.innerHTML=R._h=ro;if(shown!==key||!B._d){B._d=1;shown=key;B.className='tmB '+(s?s[1]:'no');B.innerHTML=s?`<p>${s[2]}</p>${s[3]}`:''}}
 function press(e){e.stopPropagation();const b=e.target.closest('button');if(!b)return;if(b.dataset.tmr){role=b.dataset.tmr;X.g2().role=role;X.g2().tmTip=1;X.save();X.snd('ok');X.toast(`${RO[role][0]} ${RO[role][2]}`,2200);const p=me();if(p)p.r=role;mineNow();draw()}else if(b.dataset.tms){save=b.dataset.tms;X.snd('ok');draw()}}
 /* once a second: friends who are gone, a host who is gone, bars that ran out */
 const iv=setInterval(()=>{if(!u.on()||cp.ended){clearInterval(iv);return}const t=now(),late=t-beat>6000;beat=t;if(host){if(late)return;for(const p of [...cp.party])if(p.k!==cp.me){if(X.here(p.k))p.gone=0;else if(!p.gone)p.gone=t;else if(t-p.gone>GONE)drop(p.k)}if(t-lastS>4000){lastS=0;flush()}}else{if(late)heard=t;if(cp.got&&t-heard>LOST){u.abort('Връзката с битката прекъсна.');return}}pump();draw()},1000);
 function stop(){over=1;clearInterval(iv);for(const t of[stT,winT,bigT,meT,strike.t])clearTimeout(t);el?.remove();el=null;for(const f of X.all()){f.ps='';f.of=null;if(f.r?.name==='die'){f.r.lock=0;f.r.name=''}}X.root()?.querySelectorAll('.tmH').forEach(x=>x.remove())}
 if(host){Object.assign(me(),{h:u.hp(),mx:u.max(),r:role||'a',s:0,d:0,L:0,sv:0,at:now()});role=role||'a'}
 return {got,tell,hit,n:()=>Math.max(1,cp.party.length),mineNow,fall,next,stop,draw,wire,flush,team,down:()=>!!dn,saving:()=>{const p=save&&of(save);return p&&p.d?save:null},hello:()=>({t:'join',v:V,h:u.hp(),mx:u.max(),r:role||''}),
  soon:()=>{const n=(host?need2():cp.th||10)-ch;return big||!big1()?0:n},big:()=>!!big,_s:()=>({ch,win,big,EV,Q,on,cur,role,dn,save,life,over,cap:cap(role)})}}

const CSS=`#nkG .tmS{position:absolute;z-index:13;left:12px;top:50%;transform:translateY(-62%);width:236px;display:flex;flex-direction:column;gap:7px;color:#fff2d6;font:600 14px/1.3 system-ui,sans-serif;transition:opacity .22s}#nkG.skA .tmS{opacity:0;pointer-events:none}#nkG.inBat:has(.tmS) .gOnl{display:none!important}
#nkG .tmP{display:flex;flex-direction:column;gap:4px}#nkG .tmP>div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;align-items:center;padding:5px 10px 6px;border-radius:12px;background:#171f35e0;border:1.5px solid #3f5281}#nkG .tmP>div.me{border-color:#ffd65a}#nkG .tmP b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#nkG .tmP small{font-size:13px;white-space:nowrap}#nkG .tmP .hb{grid-column:1/-1;height:6px;border-radius:4px;background:#0006;overflow:hidden}#nkG .tmP .hb i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#ff5a6a,#ff9a8a);transition:width .3s}#nkG .tmP>div.dn{background:#5a1420e6;border-color:#ff9aa4}
#nkG .tmR{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}#nkG .tmR button{min-height:44px;padding:3px 4px;border-radius:12px;border:2px solid #3f5281;background:#171f35e0;color:#fff2d6;font:700 13px/1.15 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}#nkG .tmR button i{display:block;font-style:normal;font-size:17px}#nkG .tmR button.on{background:linear-gradient(#ffd97a,#d8962a);border-color:#fff0c0;color:#161e33}#nkG .tmR button:focus-visible{outline:3px solid #fff;outline-offset:1px}
#nkG .tmB{position:relative;overflow:hidden;padding:9px 12px;border-radius:12px;background:#fff3cf;border:2px solid #d8a83c;color:#202940}#nkG .tmB.no{display:none}#nkG .tmB p{margin:0;font-size:14.5px;line-height:1.35}#nkG .tmB .gB{margin-top:7px;width:100%;min-height:44px}#nkG .tmB.go{background:#fff0a8;border-color:#ff9a2a}#nkG .tmB.bad{background:#ffe0da;border-color:#d8323f}#nkG .tmB.help{background:#dcf7e0;border-color:#2f9a4a}#nkG .tmO{white-space:nowrap;letter-spacing:2px}
#nkG .tmT{position:absolute;left:0;bottom:0;height:5px;width:100%;background:currentColor;opacity:.75;transform-origin:0 50%;animation:tmT linear both}@keyframes tmT{to{transform:scaleX(0)}}#nkG .tmB:has(.tmT){padding-bottom:13px}
#nkG .tmH{position:absolute;left:0;right:0;top:15%;z-index:32;text-align:center;pointer-events:none;animation:tmH 2.1s both}#nkG .tmH b{display:block;font:800 clamp(34px,7vw,74px)/1.05 Philosopher,Georgia,serif;color:#ffd23a;-webkit-text-stroke:8px #2a1206;paint-order:stroke fill;text-wrap:balance}#nkG .tmH span{display:inline-block;margin-top:6px;font:700 clamp(16px,2.2vw,24px)/1.3 system-ui,sans-serif;color:#fff;-webkit-text-stroke:5px #2a1206;paint-order:stroke fill}@keyframes tmH{0%{opacity:0;transform:scale(1.35)}10%,82%{opacity:1;transform:none}100%{opacity:0}}
@media (max-width:1000px){#nkG .tmS{width:190px}}
@media (max-width:700px){#nkG .tmS{left:8px;right:8px;width:auto;top:120px;transform:none;gap:5px}#nkG.inBat:has(.tmS) .gFoe .wk{display:none}#nkG .tmS:has(.tmB:is(.go,.bad,.help)) .tmR{display:none}#nkG .tmP{flex-direction:row}#nkG .tmP>div{flex:1 1 0;min-width:0;padding:4px 7px 5px;grid-template-columns:minmax(0,1fr)}#nkG .tmP b{font-size:12.5px}#nkG .tmP small{font-size:12px;grid-row:3}#nkG .tmR button{display:flex;align-items:center;justify-content:center;gap:5px}#nkG .tmR button i{font-size:16px}#nkG .tmB{display:flex;align-items:center;gap:8px;padding:7px 10px}#nkG .tmB.no{display:none}#nkG .tmB p{flex:1;font-size:13.5px}#nkG .tmB .gB{width:auto;margin:0;white-space:nowrap}}
@media (min-width:701px) and (max-height:640px){#nkG .tmS{left:8px;top:64px;transform:none;width:43%;gap:4px}#nkG.inBat:has(.tmS) .gFoe :is(.ftI,.gTrick){position:absolute;right:0;top:4px;margin:0;translate:calc(100% + 8px) 0}#nkG.inBat:has(.tmS) .gFoe .ftI{flex-wrap:nowrap;white-space:nowrap}#nkG.inBat:has(.tmS) .ftI span{font-size:11px;padding:2px 6px}#nkG.inBat:has(.tmS) .gFoe .wk,#nkG .tmS .tmB:not(.go,.bad,.help){display:none}#nkG .tmS:has(.tmB:is(.go,.bad,.help)) .tmR{display:none}#nkG.inBat:has(.tmS) .ftO button{flex-direction:row;min-height:44px;padding:3px 9px;font-size:12px}#nkG.inBat:has(.tmS) div.gHandF{bottom:6px}#nkG.inBat:has(.tmS) .gHandF .gSp button.gCard2{height:88px!important}#nkG .tmB{display:flex;align-items:center;gap:8px}#nkG .tmB p{flex:1}#nkG .tmB .gB{width:auto;margin:0;white-space:nowrap}#nkG .tmP{flex-direction:row}#nkG .tmP>div{flex:1 1 0;min-width:74px;padding:3px 7px 4px;grid-template-columns:minmax(0,1fr)}#nkG .tmP b,#nkG .tmP small{font-size:12px}#nkG .tmR button{display:flex;align-items:center;justify-content:center;gap:5px}#nkG .tmB{padding:6px 10px}#nkG .tmB p{font-size:13px}}
@media (prefers-reduced-motion:reduce){#nkG .tmH{animation:none}}`;
window.nkTeam={V,init(t,x){T=t;X=x;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);return this},fight,slot};
})();
