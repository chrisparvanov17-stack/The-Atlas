/* The battlefield: two castles, three roads, six heroes. It only shows; the rules are in rules.js and the match in host.js.
   Places are parts of the field (0 to 1), so it can grow and shrink while the question card slides in and out. */
import * as R from './rules.js';import * as A from './audio.js';
export const JOB={war:['Воин','⚔️','Мощен удар','Троен удар, който никой не спира'],grd:['Пазител','🛡️','Златен щит','Спира всичко срещу отбора и напада'],arc:['Стрелец','🏹','Дъжд от стрели','Стрела по всеки от трите пътя'],mag:['Магьосник','✨','Звездна магия','Лекува замъка с едно сърце и напада']};
export const MV={atk:['⚔️','Нападай','Бутни пътя напред'],def:['🛡️','Пази','Спри удар и се зареди'],save:['⭐','Зареди се','Силата идва по-скоро']};
const Y=[.48,.7,.925],Z=[.8,.92,1.06],SX=i=>.2+.15*i,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild},esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export class Field{
 constructor(root,s,me,o){Object.assign(this,{root,s,me,sp:o.speed||1,burst:o.burst,fxs:o.fx,F:[0,0,0],road:{},hp:[...s.hearts],dash:{},full:R.MODES[s.mode].hearts});
  root.innerHTML=`<div class="bg"></div><div class="bg stm"></div><svg class="rds" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${Y.map((y,r)=>{const a=y*100-3.2-r*.5,b=y*100+3.6+r;return `<path d="M8 ${a+3}C28 ${a-3} 40 ${a+3} 50 ${a}S72 ${a-3} 92 ${a+3}L93 ${b+3}C72 ${b-2} 60 ${b+4} 50 ${b+1}S28 ${b-2} 7 ${b+3}Z" fill="#7a5526"/><path d="M8 ${a+3}C28 ${a-3} 40 ${a+3} 50 ${a}S72 ${a-3} 92 ${a+3}L93 ${b+1.6}C72 ${b-3.4} 60 ${b+2.6} 50 ${b-.4}S28 ${b-3.4} 7 ${b+1.6}Z" fill="#e7c98a"/>`}).join('')}</svg>
  ${[0,1].map(t=>`<div class="ct t${t}" id="k${t}"><img src="art/${t?'red':'blue'}.webp" alt=""><img class="br" src="art/${t?'red2':'blue2'}.webp" alt=""><i>🔥</i><i>🔥</i><i>🔥</i><u></u></div>`).join('')}
  ${Y.map((_,r)=>[0,1,2,3,4].map(i=>`<div class="fg" id="t${r}${i}"><i></i><span>${R.TOWNS[r][i]}</span></div>`).join('')).join('')}
  ${s.pl.map(p=>`<div class="hr t${p.team} ${p.id===me?'me':''}" id="p${p.id}"><div class="sh"></div><div class="im"><img src="art/f${p.h+1}.webp" alt=""></div><div class="dm"></div><div class="ic"></div><div class="nm"><b>${esc(p.n.replace(' 🤖',''))}</b><span><i></i><i></i><i></i></span></div></div>`).join('')}
  <img id="drg" src="art/dragon.webp" alt=""><div class="dk"></div>${Y.map((_,r)=>`<button class="ln" data-r="${r}"></button>`).join('')}`;
  this.q=x=>root.querySelector(x);new ResizeObserver(()=>this.fit()).observe(root);this.fit();this.flags();this.castles();this.charge()}
 fit(){const W=this.W=this.root.clientWidth,H=this.H=this.root.clientHeight;if(!W||!H)return;this.u=Math.min(H*.3,W*.25);this.root.style.setProperty('--u',this.u+'px');
  [0,1].forEach(t=>{const k=this.q('#k'+t),w=Math.min(W*.34,H*.62);k.style.width=w+'px';k.style[t?'right':'left']=(W<700?-w*.24:-w*.06)+'px';k.style.top=H*.76-w*.9+'px'});
  for(let r=0;r<3;r++){for(let i=0;i<5;i++){const f=this.q(`#t${r}${i}`);f.style.left=SX(i)*W+'px';f.style.top=Y[r]*H-H*.035+'px';f.style.zIndex=10+r*10}const b=this.q(`.ln[data-r="${r}"]`);b.style.top=(Y[r]-.145)*H+'px';b.style.height=H*.2+'px'}
  this.s.pl.forEach(p=>this.put(p.id,1))}
 set(s){this.s=s}
 c(t){return [t?this.W-this.q('#k1').offsetWidth*.42:this.q('#k0').offsetWidth*.42,this.H*.5]}
 pos(i){const p=this.s.pl[i],t=p.team,sg=t?1:-1,r=this.road[i],u=this.u;if(this.dash[i])return this.dash[i];
  if(r==null){const k=this.s.pl.filter(q=>q.team===t).indexOf(p);return [this.W*(t?.86:.14)+sg*-u*.12*k,Y[k]*this.H,k]}
  const m=this.s.pl.filter(q=>q.team===t&&this.road[q.id]===r),k=m.indexOf(p),c=SX(2+this.F[r])*this.W;return [Math.max(u*.3,Math.min(this.W-u*.3,c+sg*u*(.5+k*.6))),Y[r]*this.H-(k%2)*u*.13,r]}
 put(i,now){const g=this.q('#p'+i);if(!g)return;const [x,y,r]=this.pos(i);if(now)g.style.transition='none';g.style.transform=`translate(${x}px,${y}px) scale(${Z[r]})`;g.style.zIndex=12+r*10+(this.s.pl[i].id===this.me?2:0);if(now){void g.offsetWidth;g.style.transition=''}else if(!calm){g.classList.add('run');clearTimeout(g.rt);g.rt=setTimeout(()=>g.classList.remove('run'),620)}}
 all(){this.s.pl.forEach(p=>this.put(p.id))}
 pick(names,cols,cb){this.road={};this.dash={};this.all();this.root.classList.add('ch');const sg=this.s.pl[this.me].team?-1:1;[0,1,2].forEach(r=>{const f=this.F[r]*sg,b=this.q(`.ln[data-r="${r}"]`);b.style.setProperty('--c',cols[r]);b.className='ln';b.innerHTML=`<span><b>${names[r][0]}</b>${f===2?'<em>⚔️ Удари замъка!</em>':f===-2?'<em class="d">🛡️ Пази замъка!</em>':`<em class="n">${names[r][1]}</em>`}</span>`;b.onclick=()=>cb(r)})}
 go(i,r){this.road[i]=r;this.s.pl.forEach(p=>this.road[p.id]===r&&this.put(p.id));if(i===this.me)this.q(`.ln[data-r="${r}"]`).classList.add('on')}
 closed(){this.root.classList.remove('ch')}
 tick(i,on){this.q('#p'+i)?.classList.toggle('rdy',!!on)}
 flags(){for(let r=0;r<3;r++)for(let i=0;i<5;i++){const o=R.owner({front:this.F},r,i),e=this.q(`#t${r}${i}`),c='fg '+(o<0?'':'o'+o);if(e.className!==c){e.className=c;if(!calm)e.animate([{scale:'1.7'},{scale:'1'}],{duration:450,easing:'ease-out'})}}}
 castles(){[0,1].forEach(t=>{const h=Math.max(0,this.hp[t]),k=this.q('#k'+t);k.classList.toggle('low',h/this.full<=.62);k.style.setProperty('--f',Math.min(3,this.full-h));k.querySelectorAll('i').forEach((e,n)=>e.classList.toggle('on',n<Math.ceil((this.full-h)*3/this.full)))})}
 charge(){this.s.pl.forEach(p=>{const g=this.q('#p'+p.id);g.querySelectorAll('.nm i').forEach((e,k)=>e.classList.toggle('on',k<p.ch));g.classList.toggle('pwr',p.ch>=R.FULL)})}
 pt(x,y){const b=this.root.getBoundingClientRect();return [b.x+x,b.y+y]}
 spark(x,y,n,c,o){const p=this.pt(x,y);this.burst(p[0],p[1],n,c,o)}
 word(x,y,t,c=''){const e=el(`<div class="wd ${c}">${t}</div>`);e.style.left=Math.max(60,Math.min(this.W-60,x))+'px';e.style.top=y+'px';this.root.append(e);setTimeout(()=>e.remove(),1500)}
 icon(i,t,c=''){const e=this.q(`#p${i} .ic`);e.innerHTML=t;e.className='ic '+(t?'on ':'')+c}
 act(i,k){if(calm)return;const e=this.q(`#p${i} .im`),K={hit:[{transform:'none'},{transform:'translate(-14%,4%) rotate(-14deg)',offset:.3},{transform:'translate(48%,-8%) rotate(20deg)',offset:.5},{transform:'none'}],hurt:[{transform:'none',filter:'none'},{transform:'translate(-34%,-14%) rotate(-24deg)',filter:'brightness(2.2)',offset:.25},{transform:'translate(-18%,4%) rotate(-8deg)',filter:'none',offset:.6},{transform:'none'}],big:[{transform:'none'},{transform:'scale(1.55) translateY(-7%)',filter:'brightness(1.35) drop-shadow(0 0 16px #ffe066)',offset:.3},{transform:'scale(1.5) translateY(-9%)',filter:'brightness(1.35) drop-shadow(0 0 22px #ffe066)',offset:.8},{transform:'none'}],hold:[{transform:'none'},{transform:'translateX(-7%) scale(1.08,.94)',offset:.3},{transform:'translateX(-7%) scale(1.08,.94)',offset:.7},{transform:'none'}],glow:[{transform:'none'},{transform:'translateY(-9%)',filter:'brightness(1.5) drop-shadow(0 0 12px #ffe066)',offset:.5},{transform:'none'}],joy:[{transform:'none'},{transform:'translateY(-22%) rotate(-6deg)',offset:.3},{transform:'none',offset:.55},{transform:'translateY(-14%) rotate(5deg)',offset:.78},{transform:'none'}]}[k];
  e.animate(K,{duration:(k==='big'?1100:k==='hurt'?620:560)/Math.min(this.sp,3),easing:'ease-in-out'})}
 shake(){if(!calm)this.root.animate([0,-9,8,-6,4,0].map((x,i)=>({transform:`translate(${x}px,${i%2?5:-3}px)`})),{duration:380})}
 /** Plays a whole round: what everybody chose, the big powers, the three clashes, and who gives way. */
 async battle(m,say){const s=m.s,ev=m.ev,a=ev.acts,sp=this.sp,w=ms=>new Promise(r=>setTimeout(r,ms/sp)),P=s.pl,mine=P[this.me].team,at=i=>{const q=this.pos(i);return [q[0],q[1]-this.u*.55*Z[q[2]]]},dr=this.drTeam;this.s=s;this.closed();
  P.forEach(p=>this.tick(p.id,0));await w(260);
  P.forEach((p,i)=>setTimeout(()=>{const x=a[i];this.icon(i,x.ok?x.mv==='pow'?JOB[x.j][1]:MV[x.mv][0]:'💫',x.ok?x.mv:'no');if(!x.ok)this.q('#p'+i).classList.add('off')},i*70/sp));A.fx.pick();await w(850);
  const pw=P.filter((p,i)=>a[i].mv==='pow');
  if(pw.length){this.root.classList.add('dim');A.fx.power();pw.forEach((p,k)=>{this.q('#p'+p.id).classList.add('star');this.act(p.id,'big');const q=at(p.id);this.word(q[0],q[1]-this.u*(.75+.0*k),JOB[a[p.id].j][2]+'!','p'+p.team);this.spark(q[0],q[1],34,['#ffe066','#fff'],{e:JOB[a[p.id].j][1],v:330})});await w(1050);this.root.classList.remove('dim');
   pw.forEach(p=>{this.q('#p'+p.id).classList.remove('star');const j=a[p.id].j,q=at(p.id);if(j==='arc')for(let r=0;r<3;r++)this.shot(q,[SX(2+this.F[r])*this.W+(p.team?-1:1)*this.u*.5,Y[r]*this.H-this.u*.4]);if(j==='mag'){const c=this.c(p.team);this.spark(c[0],c[1],36,['#7de08a','#fff','#c9ffd4'],{e:'💚',g:-120,up:0});this.word(c[0],c[1]-this.u*.4,'+1 ❤️','g')}});
   if(ev.heal.length){A.fx.right(4);ev.heal.forEach(t=>this.hp[t]=Math.min(this.full,this.hp[t]+1));this.castles();this.hearts?.()}}
  const dome=(i,big)=>{const e=this.q(`#p${i} .dm`);e.className='dm on'+(big?' b':'');setTimeout(()=>e.className='dm',1100/sp)};
  P.forEach((p,i)=>{if(a[i].mv==='save'){this.act(i,'glow');const q=at(i);this.spark(q[0],q[1],12,['#ffe066','#fff'],{v:150,g:-200})}if(a[i].mv==='pow'&&a[i].j==='grd')P.forEach(o=>o.team===p.team&&dome(o.id,1))});
  for(const x of ev.roads){const here=t=>P.filter((p,i)=>p.team===t&&a[i].road===x.r),hit=P.filter((p,i)=>a[i].road===x.r&&(a[i].mv==='atk'||a[i].mv==='pow')),any=x.n[0]+x.n[1]+x.stop[0]+x.stop[1];if(!any)continue;
   const cx=SX(2+this.F[x.r])*this.W,cy=Y[x.r]*this.H-this.u*.42;hit.forEach(p=>this.act(p.id,'hit'));P.forEach((p,i)=>{if(a[i].road===x.r&&a[i].mv==='def'){this.act(i,'hold');dome(i)}});await w(270);A.fx.clash();this.shake();
   this.spark(cx,cy,20+any*5,['#ffd257','#fff',dr===0?'#6bb8ff':'#ff9a5a'],{e:hit.some(p=>p.id===this.me)?this.fxs:null,v:300});[0,1].forEach(t=>{if(x.stop[t]&&!x.n[t])this.word(cx+(t?-1:1)*this.u*.5,cy-this.u*.5,'Блок!','p'+(1-t));else if(x.n[t])this.word(cx+(t?-1:1)*this.u*.35,cy-this.u*.35,'−'+x.n[t]);if(x.n[t]>x.n[1-t])here(1-t).forEach(p=>this.act(p.id,'hurt'))});
   if(hit.some(p=>p.id===this.me)&&navigator.vibrate)try{navigator.vibrate(35)}catch{}
   await w(330);if(!x.d)continue;const t=x.team,ps=here(t).filter(p=>['atk','pow'].includes(a[p.id].mv)),nm=(ps.length?ps:P.filter((p,i)=>p.team===t&&a[i].j==='arc'&&a[i].mv==='pow')).map(p=>esc(p.n)).join(' и ');
   if(x.hit){const k=1-t,c=this.c(k);ps.forEach((p,n)=>{this.dash[p.id]=[c[0]+(t?1:-1)*this.u*(.55+n*.35),Y[x.r]*this.H,x.r];this.put(p.id)});await w(430);ps.forEach(p=>this.act(p.id,'hit'));await w(200);A.fx.castle(t===mine);this.shake();this.hp[k]=s.hearts[k];this.castles();this.hearts?.();const e=this.q('#k'+k);if(!calm)e.animate([0,-14,12,-8,6,0].map((d,i)=>({transform:`translate(${d}px,${i%2*4}px) rotate(${d/9}deg)`})),{duration:620});
     this.spark(c[0],c[1],80,['#ff8a2a','#ffe066','#fff','#8a7a68','#6b5a4a'],{v:470,s:9,e:'🪨'});say(t===mine?'Удар по замъка!':'Удариха замъка ни!',nm);await w(1300);ps.forEach(p=>delete this.dash[p.id]);this.F[x.r]=x.to}
   else{this.F[x.r]=x.to;A.fx.town(t===mine);const n=R.TOWNS[x.r][Math.max(0,Math.min(4,t?x.to+3:x.to+1))];if(a[this.me].road===x.r||ev.roads.filter(r=>r.d).length===1)say(`${t===mine?'Превзехме':'Взеха ни'} ${n}!`,nm);else this.word(cx,cy-this.u*.2,n+(t===mine?' ✓':''),'p'+t);ps.forEach(p=>this.act(p.id,'joy'))}
   this.flags();P.forEach((p,i)=>a[i].road===x.r&&this.put(i));await w(430)}
  if(!ev.roads.some(x=>x.d))say('Равни сили!',ev.roads.some(x=>x.stop[0]+x.stop[1])?'Щитовете издържаха':'Никой не отстъпи');
  this.F=[...s.front];this.hp=[...s.hearts];this.flags();this.castles();this.charge();this.hearts?.();this.storm();this.dragon(-1);await w(500);P.forEach((p,i)=>{this.icon(i,'');this.q('#p'+i).classList.remove('off')})}
 shot(a,b){const e=el('<div class="ar">➳</div>'),[x,y]=a;this.root.append(e);e.animate([{transform:`translate(${x}px,${y}px) rotate(${Math.atan2(b[1]-y,b[0]-x)}rad)`},{transform:`translate(${b[0]}px,${b[1]}px) rotate(${Math.atan2(b[1]-y,b[0]-x)}rad)`}],{duration:330/Math.min(this.sp,3),fill:'forwards'}).onfinish=()=>{e.remove();this.spark(b[0],b[1],14,['#ffe066','#fff'])}}
 storm(){this.root.classList.toggle('storm',this.s.r>=R.MODES[this.s.mode].storm-1)}
 dragon(t,mid){this.drTeam=t;const d=this.q('#drg');d.className=mid?'mid':t===0?'l':t===1?'r':''}
}
