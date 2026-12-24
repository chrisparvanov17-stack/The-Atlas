/* Game 2: the Tangler (Заплитачът), a monster wound from the questions a player got wrong. window.nkKnots, `KN` in nikol-game.js.
   Every missed question is one glowing knot on its body. A right answer unties the knot and its light flies up as a lantern.
   A wrong answer: the monster strikes, the owl explains, and the same question comes again before the fight ends.
   Known at the first try = the knot is gone for good. Known only at the second try = the question returns another day.
   Kept in g2.kn = {q:{'lesson|question':{n: times missed, d: the day from which it may be asked}}, f: day of the last fight, w: knots gone for good,
   seen: 1 after the first meeting}. The fight itself is battle() in nikol-game.js with `knots:1`; nothing here deals damage. */
(()=>{'use strict';
let T,X,cur=null,coming=0;
const MIN=3,MAX=8,OPEN='#ffc27a',NM='Заплитачът';
const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
function st(){const g=X.g2();if(!g.kn){g.kn={q:{},w:0};/* mistakes from before this monster existed */Object.entries(g.miss||{}).forEach(([k,n])=>{if(n>0&&find(k))g.kn.q[k]={n,d:X.today()}})}return g.kn}
/* some questions are a drawing, not a text; g2.miss writes all of those down under one name, so they need a name of their own */
const key=q=>typeof q.q==='string'?X.key(q):q.k+'|'+JSON.stringify(q.q).slice(0,160);
const find=k=>X.qof(k.split('|')[0]).find(q=>key(q)===k);
/* the questions that may be asked today, the most missed first. Only from lessons the player has already met */
function open(){const s=st(),t=X.today();return Object.entries(s.q).filter(([k,e])=>e.d<=t&&X.met(k.split('|')[0])).map(([k,e])=>({k,e,q:find(k)})).filter(x=>x.q).sort((a,b)=>b.e.n-a.e.n||(a.e.d<b.e.d?-1:a.e.d>b.e.d?1:0))}
const ready=()=>!X.nb()&&!!X.g2().intro&&open().length>=MIN;
/* called for every wrong answer in the whole game (nikol-teach.js mark) */
function miss(q){if(cur||!q||!q.k||q.k==='fnd')return;const k=key(q);if(!find(k))return;const s=st(),e=s.q[k]||(s.q[k]={n:0});if(!q.again)e.n=Math.min(9,e.n+1);e.n=e.n||1;e.d=X.today();X.save();
 const L=X.view()?.L;if(L?.id==='hub'&&!L.kn)setTimeout(()=>spawn(X.view()?.L),1500)}

/* ---------- the monster in the village ---------- */
const AT=[[-28,20],[-4,-36],[40,32],[-36,-20],[44,-24]];
function place(L){return AT.find(([x,z])=>L.free(x,z,3.4))||AT[0]}
const parts=m=>{let n=null;m.g.o.traverse(o=>{if(!n&&o.userData.n?.k0)n=o.userData.n});return n};
/* as many knots on the body as there are questions */
function dress(m,n){const p=parts(m);if(p)for(let i=0;i<MAX;i++){const k=p['k'+i];k.visible=i<n;if(!k.userData.lit){const g=k.userData.lit=X.glow('#ff9a3c',.62);g.material.opacity=.8;g.position.set(0,0,.05);k.add(g)}}}
async function spawn(L){if(!L||L.id!=='hub'||L.kn||coming||!X.live(L)||!ready())return;coming=1;try{const n=Math.min(MAX,open().length),[x,z]=L.knAt||(L.knAt=place(L)),m=await X.mon(L,'cr_tangle',x,z,{boss:1,own:1,s:1.2+n*.06,nm:NM,sub:`🧶 ${pl(n,'твой въпрос','твои въпроса')}`,trick:null});
 if(!X.live(L)||L.kn){X.remove(m);return}m.knots=1;L.kn=m;m.g.o.rotation.y=Math.atan2(L.spawn.x-x,L.spawn.z-z);dress(m,n);X.goal()}finally{coming=0}}
function near(L,p,chk){const m=L.kn;if(m&&m.st!=='dead')chk(Math.hypot(p.x-m.x,p.z-m.z)-4.5,{kind:'mon',m})}
function gone(L,m,ms){setTimeout(()=>{if(L.kn===m)L.kn=null;if(X.live(L)){X.remove(m);X.goal()}},ms)}

/* a knot comes undone: its light leaves the body and rises like a lantern */
function untie(m,i){const p=parts(m),k=p?.['k'+i],G=X.view();if(!G)return;const at=new T.Vector3();if(k){k.getWorldPosition(at);k.visible=false}else at.copy(m.g.o.position).y+=2;
 X.sparks(at,OPEN,10,3);X.float(at.clone().add(new T.Vector3(0,.7,0)),'Възелът се развърза','#ffe0a8','big');X.snd('coin');
 const l=X.glow(OPEN,1.5),c=X.glow('#fff3d6',.55),L=G.L;l.add(c);c.scale.setScalar(.36);l.position.copy(at);G.scene.add(l);const t0=performance.now(),a=i*1.7;
 const f=()=>{const G=X.view();if(!G){return}const u=(performance.now()-t0)/3400;if(u>=1||G.L!==L){l.parent?.remove(l);return}l.position.set(at.x+Math.sin(a+u*3)*.7*u,at.y+u*u*9+u*2,at.z+Math.cos(a+u*2.4)*.7*u);l.material.opacity=c.material.opacity=u<.7?1:(1-u)/.3;requestAnimationFrame(f)};f()}

/* ---------- the fight ---------- */
function meet(m){const s=st();if(s.seen)return fight(m);
 X.talk('🦉','Совата',['Това е Заплитачът. Той събира въпросите, които са ти убягнали, и ги връзва на възли.','Всеки светещ възел е един твой въпрос. Отговори вярно и възелът ще се развърже.','Ако не успееш, ще ти обясня и ще опиташ пак. Точно така се учи.'],null,[['🧶 Да ги развържем',()=>{s.seen=1;X.save();fight(m)}],['Още не',()=>{}]])}
function fight(m){const L=X.view().L,list=X.shuffle(open().slice(0,MAX));if(!list.length){gone(L,m,0);return}
 const n=list.length,s=st(),back=[],again=new Set();let good=0,last=0;s.f=X.today();X.save();cur=m;m.st='battle';m.hp=m.max=n;m.dmg=1;m.lv=X.level();dress(m,n);X.full();
 const o={foe:m,title:'🧶 Твоите въпроси',soft:true,knots:1,c:'#c98a3a',qs:list.map((x,i)=>Object.assign({},x.q,{kn:i})),
  onAns(q,right){const {k}=list[q.kn],e=s.q[k]||{n:1};last=q.kn;
   if(!right){again.add(k);e.n=Math.min(9,e.n+1);e.d=X.today();s.q[k]=e;o.qs.push(Object.assign({},q,{again:1}))}
   else if(again.has(k)){e.d=X.add(X.today(),1);e.n=Math.max(1,e.n-1);back.push(q)}
   else{delete s.q[k];s.w=(s.w||0)+1;good++}
   X.save()},
  hit:()=>untie(m,last),
  onQuit(){cur=null;L.kn=null;setTimeout(()=>{if(X.live(L)){spawn(L);X.goal()}},9000)},
  end(score,asked,won){cur=null;const tok=good*12+back.length*6;if(tok)X.gain(score*4,tok);X.heal();gone(L,m,won?2300:600);if(won&&m.lbB)setTimeout(()=>{m.lbB.visible=false},0);
   if(!won)setTimeout(()=>{if(X.live(L))spawn(L)},20000);
   const later=back.length?`${pl(back.length,'въпрос ще се върне','въпроса ще се върнат')} друг ден, за да ${back.length===1?'го':'ги'} запомниш за дълго.`:'';
   const show=back.concat(list.filter(x=>again.has(x.k)&&!back.some(q=>key(q)===x.k)).map(x=>x.q)),pre=show.length?`<div class="knB"><b>За следващия път:</b>${show.map(q=>`<p>${X.fr(q.q)}<br><strong>${X.fr(q.a[q.c])}</strong></p>`).join('')}</div>`:'';
   if(won)return {big:'🏮',h:back.length?'Всички възли се развързаха!':'Вече ги знаеш!',pre,p:`${good?(good===1?'1 въпрос е твой':good+' въпроса са твои')+' завинаги. ':''}${later?later+' ':''}+${tok} 🪙`};
   const d=good+back.length;return {big:'🧶',h:'Заплитачът се отдръпна',pre,p:d?`${pl(d,'възел е развързан и остава','възела са развързани и остават')} така. Другите ще те изчакат. +${tok} 🪙`:'Прочети обясненията спокойно и опитай пак, когато искаш. Нищо не губиш.'}}};
 X.battle(o)}

/* ---------- the mission, at most once a day ---------- */
function goal(){if(!ready()||st().f===X.today())return null;const n=Math.min(MAX,open().length);return {txt:`Развържи възлите на Заплитача: ${pl(n,'твой въпрос','твои въпроса')}`,hint:'🧶 Твоите въпроси',why:'Тези въпроси са ти убягвали. Днес можеш да ги научиш.',land:'hub',kind:'knots'}}
const pos=L=>{const [x,z]=L.kn?[L.kn.x,L.kn.z]:L.knAt||(L.knAt=place(L));return {x,z}};
/* one line for the lessons page of the hero's book */
function card(){const s=st(),n=Object.keys(s.q).filter(find).length;return n||s.w?`<div class="tcL"><h4>🧶 Заплитачът</h4><p>${n?`Държи ${pl(n,'твой въпрос','твои въпроса')}.`:'Не държи нито един твой въпрос.'}${s.w?` Развързани завинаги: ${s.w}.`:''}${n&&n<MIN?' Появява се в селото, щом станат поне 3.':''}</p></div>`:''}
function css(){const c=document.createElement('style');c.textContent='#nkG .knB{text-align:left;max-height:26vh;overflow:auto;margin:6px 0 10px;padding:8px 14px;border-left:3px solid #c98a3a;font-size:15px}#nkG .knB p{margin:6px 0}';document.head.append(c)}
window.nkKnots={init(t,x){if(!X)css();T=t;X=x;return this},miss,spawn,near,meet,goal,pos,card,ready,_:{open,st,parts}}
})();
