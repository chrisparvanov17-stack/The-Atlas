/* Game 2: the hero's path and the powers of the runes. window.nkPath, `PH` in nikol-game.js.
   A learned rune is a power the hero wears (up to three), and it grows when its lesson is revised.
   A path gives one big power: right answers charge it, the next right answer lets it out.
   Only right answers do anything to a monster; this file only says how strong such an answer is.
   Saved in g2.ph = {p: path, w: [worn runes], k: {rune: highest rank}, c: charge, n: {rune: 1 seen}}. Nothing is ever taken back. */
(()=>{'use strict';
let X=null,since=0,shut=0;
/* sp: the spell whose picture shows the power; r: the role in a team fight (nikol-team.js) */
const P={
sword:{n:'Пътят на меча',i:'⚔️',c:'#ff9a3a',r:'a',sp:'g4',s:'Огнен вихър',d:'Един верен отговор удря като два.',t:'За тези, които първи тръгват напред.'},
shield:{n:'Пътят на щита',i:'🛡️',c:'#6ab8ff',r:'s',sp:'m4',s:'Каменна стена',d:'Удря и пази от следващата грешка. В отбор пази всички.',t:'За тези, до които е спокойно.'},
spring:{n:'Пътят на извора',i:'💚',c:'#5fdc8c',r:'h',sp:'b3',s:'Жив извор',d:'Удря и връща 3 сърца. В отбор лекува всички.',t:'За тези, които не оставят никого назад.'},
star:{n:'Пътят на звездата',i:'🌟',c:'#c79aff',r:'a',sp:'star',s:'Звезден дъжд',d:'Удря по-силно и пълни аурата за най-големите магии.',t:'За тези, които пазят най-доброто за накрая.'}};
const RK=['Будна','Сияйна','Вечна'],HIT=[1.5,1.75,2],pc=v=>Math.round((v-1)*100)+'%';
const nth=v=>v===2?'Всеки втори':v===3?'Всеки трети':'Всеки четвърти';
/* [name, sign, what it does (e), its strength for the three ranks, how it is told] */
const R={
g14:['Ден след нощ','☀️','regen',[4,3,2],v=>`${nth(v)} верен отговор връща 1 сърце.`],
g15:['Твърда кора','🪨','hearts',[1,2,3],v=>`+${v} ${v>1?'сърца':'сърце'} винаги.`],
g16:['Прилив','🌊','aura',[1,2,3],v=>`Започваш всяка битка с +${v} аура.`],
g20:['Силата на планината','⛰️','first',HIT,v=>`Първият верен отговор в битка удря с ${pc(v)} по-силно.`],
n17:['Прав лъч','🔦','glow',[4,3,2],v=>`${nth(v)} верен отговор дава още 1 аура.`],
n19:['Орбита','🪐','start',[1,2,3],v=>`Голямата ти сила започва всяка битка с +${v} заряд.`],
n20:['Притегляне','🧲','trio',HIT,v=>`Всеки трети пореден верен отговор удря с ${pc(v)} по-силно.`],
n21:['Лунна светлина','🌙','ward',[1,1,2],v=>v>1?'Първите две грешки в битка не те нараняват.':'Първата грешка в битка не те наранява.'],
b8:['Точна дума','🎯','coins',[4,8,12],v=>`+${v} монети от всяка победа.`],
b9:['Друга дума','🔁','back',HIT,v=>`След грешка следващият верен отговор удря с ${pc(v)} по-силно.`],
b10:['Здрав корен','🌱','feast',[1,2,3],v=>`След победа възстановяваш ${v} ${v>1?'сърца':'сърце'}.`],
b11:['Разглобен удар','🧩','less',[1,2,3],v=>`Ударите на чудовищата болят с ${v} по-малко, но поне 1.`],
fr59:['Цяло число','🍰','quick',[4,3,2],v=>`При ${v} поредни верни отговора голямата сила се зарежда двойно.`]};
/* a lesson added later has a power from its first day */
const of=k=>R[k]||['Нова искра','✨','coins',[4,8,12],R.b8[4]];
const S=()=>{const g=X.g2(),s=g.ph||(g.ph={});s.w=Array.isArray(s.w)?s.w:[];s.k=s.k||{};s.c=+s.c||0;return s};
const own=()=>X.runes(),slots=(n=own().length)=>n>=6?3:n>=3?2:n?1:0,NEED=4;
/* a rank comes from revising on different days and stays, even when the lesson has to be repeated */
const rank=k=>{const b=X.box(k),v=b>=4?2:b>=2?1:0,s=S();if(v>(s.k[k]|0))s.k[k]=v;return Math.min(2,s.k[k]|0)};
const val=k=>of(k)[3][rank(k)],tell=k=>of(k)[4](val(k));
const worn=()=>{const o=own();return S().w.filter((k,i,a)=>o.includes(k)&&a.indexOf(k)===i).slice(0,slots(o.length))};
/* an empty place takes the newest rune by itself, so nobody has to open the book to be stronger */
function fill(){const s=S(),o=own(),n=slots(o.length),w=worn();for(const k of [...o].reverse())if(w.length<n&&!w.includes(k))w.push(k);if(w.join()!==s.w.join()){s.w=w;X.save()}return w}
const sum=e=>worn().reduce((a,k)=>of(k)[2]===e?a+val(k):a,0),has=e=>worn().find(k=>of(k)[2]===e);

/* ---------- one fight ---------- */
function fight(){fill();const s=S(),p=P[s.p]||null,q={},RI=window.nkRise,V=k=>RI?.v(k)||0,M=k=>RI?.m(k)||1,need=Math.max(2,NEED-V('need'));for(const k of worn())q[of(k)[2]]={v:val(k),k};let last=V('spark');
 let right=0,err=0,miss=(q.ward?.v||0)+V('ward');if(p)s.c=Math.min(need,s.c+(q.start?.v||0)+V('start'));
 return {aura:()=>(q.aura?.v||0)+V('aura'),less:()=>(q.less?.v||0)+V('less'),coins:()=>(q.coins?.v||0)+V('coins'),feast:()=>(q.feast?.v||0)+V('feast'),
  /* a right answer: how much stronger, and what else happens. streak counts this answer too */
  right(streak,hits=1){const o={k:1,aura:0,heal:0,shield:0,pop:[]},say=x=>o.pop.push(`${of(x.k)[1]} ${of(x.k)[0]}`);right++;
   if(p&&s.c>=need&&hits){s.c=Math.min(need-1,V('echo'));o.pw=p;o.k=s.p==='sword'?2:s.p==='star'?1.5:1;if(s.p==='shield')o.shield=1;if(s.p==='spring')o.heal=3;if(s.p==='star')o.aura=9;o.k*=M('burst')}
   else if(p){const two=q.quick&&streak>=q.quick.v;if(two&&s.c<need-1)say(q.quick);s.c=Math.min(need,s.c+(two?2:1))}
   if(hits){if(q.first&&right===1){o.k=Math.max(o.k,q.first.v);say(q.first)}else if(q.back&&err){o.k=Math.max(o.k,q.back.v);say(q.back)}else if(q.trio&&streak%3===0){o.k=Math.max(o.k,q.trio.v);say(q.trio)}
    if(right===1)o.k*=M('first');if(err)o.k*=M('back');if(streak%3===0)o.k*=M('trio');o.k*=M('all')}err=0;
   if(V('regen')&&right%V('regen')===0)o.heal++;if(V('glow')&&right%V('glow')===0)o.aura++;
   if(q.regen&&right%q.regen.v===0){o.heal++;say(q.regen)}if(q.glow&&right%q.glow.v===0){o.aura++;say(q.glow)}
   return o},
  /* a wrong answer: true when a rune takes the hit */
  wrong(off,hp){err=1;if(off)return null;if(miss>0){miss--;return q.ward?`${of(q.ward.k)[1]} ${of(q.ward.k)[0]}`:RI.name('ward')}if(last&&hp===1){last=0;return RI.name('spark')}return null},
  bar(){if(!p)return '';const on=s.c>=need;return `<div class="phM${on?' on':''}" style="--pc:${p.c}" title="${p.s}: ${p.d}"><b>${p.i} ${on?p.s+' е готов'+(s.p==='shield'?'а':'')+'!':p.s}</b>${Array.from({length:need},(_,i)=>`<i class="${i<s.c?'on':''}"></i>`).join('')}</div>`}}}

/* ---------- choosing a path ---------- */
const pic=k=>`assets/ui/path_${k}.webp${X.V}`;
function choose(done){const G=X.G(),was=G.busy,ov=document.createElement('div');ov.className='gOv phO';let on=S().p||'';const old=!!on;
 const draw=()=>{const f=ov.contains(document.activeElement)&&document.activeElement.dataset.php;ov.innerHTML=`<div class="phB" role="dialog" aria-label="Избери своя път"><h2>${old?'Твоят път':'Руната те позна'}</h2><p>${old?'Можеш да го смениш, когато поискаш.':'Който научи руна, носи силата ѝ. Остава да решиш как ще я използваш.'}</p>
 <div class="phG" role="radiogroup">${Object.entries(P).map(([k,p])=>`<button type="button" role="radio" aria-checked="${k===on}" data-php="${k}" class="${k===on?'on':''}" style="--pc:${p.c}"><img src="${pic(k)}" alt=""><span><b>${p.n}</b><em>${p.s}</em><small>${p.d}</small></span></button>`).join('')}</div>
 <div class="phN"><span>${on?P[on].t:'Всеки път е добър. В отбор е най-добре да са различни.'}</span><button type="button" class="gB" data-phok="1" ${on?'':'disabled'}>${old?'Готово':'Това съм аз'}</button></div></div>`;if(f)ov.querySelector(`[data-php="${f}"]`)?.focus()};
 const end=()=>{if(!on||!ov.isConnected)return;const s=S(),nw=s.p!==on;s.p=on;X.g2().role=P[on].r;X.save();ov.remove();if(G.busy===me)G.busy=was||null;if(nw){X.snd('win');X.cheer(P[on].c);X.toast(`${P[on].i} ${P[on].n}<div style="font-size:14px;font-weight:600">${NEED} верни отговора зареждат „${P[on].s}“. Следващият го пуска.</div>`,4200)}done?.()};
 ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.php){on=b.dataset.php;X.snd('open');draw()}else if(b.dataset.phok)end()});
 const me=G.busy={key:(k,e)=>{const i='1234'.indexOf(k);if(i>=0&&k){on=Object.keys(P)[i];draw()}else if(k==='enter'&&!ov.contains(document.activeElement))end()},esc:()=>{if(old){ov.remove();if(G.busy===me)G.busy=was||null;done?.()}}};
 X.prompt(null);G.root.append(ov);draw();ov.querySelector(on?`[data-php=${on}]`:'button')?.focus()}
/* the first time comes by itself, in a calm moment after the first rune */
function tick(){const G=X?.G(),t=performance.now();if(!G?.L||G.busy||G.battleCam||document.hidden||X.away()||S().p||!own().length){since=0;return}if(!since)since=t;if(t-since>2600&&t>shut){since=0;choose()}}

/* ---------- pages and lines for the other files ---------- */
const row=(k,b='')=>`<div class="phR${S().w.includes(k)?' on':''}"><i>${of(k)[1]}</i><span><b>${of(k)[0]}</b><small>${X.esc(X.name(k))} · ${RK[rank(k)]} <u>${'◆'.repeat(rank(k)+1)}${'◇'.repeat(2-rank(k))}</u></small><em>${tell(k)}</em></span>${b}</div>`;
function book(){const w=fill(),o=own(),n=slots(o.length),p=P[S().p];
 return `<div class="phK">${p?`<div class="phP" style="--pc:${p.c}"><img src="${pic(S().p)}" alt=""><span><b>${p.n}</b><em>${p.s}</em><small>${p.d}</small></span><button type="button" class="gB s" data-phx="path">Смени пътя</button></div>`:`<p>Вземи първата си руна и ще избереш своя път.</p>`}
 <h4>Руните, които носиш: ${w.length} от ${n||1}</h4>${n<3?`<p>${n?`Новата руна сменя най-отдавна сложената. Още едно място се отваря с ${n===1?'3':'6'} руни. Сега имаш ${o.length}.`:'Всяка научена руна дава сила на героя.'}</p>`:''}
 ${o.map(k=>row(k,w.includes(k)?'<strong>Носиш я</strong>':`<button type="button" class="gB" data-phw="${k}">Сложи</button>`)).join('')}
 <p>Преговаряш ли урока в различни дни, руната става Сияйна, а после Вечна. Силата ѝ расте и остава.</p></div>`}
function click(d,draw){if(d.phx){choose(draw);return true}if(!d.phw)return false;const s=S(),w=fill().slice(),k=d.phw,n=slots();if(w.includes(k)||!own().includes(k))return true;while(w.length>=n)w.shift();w.push(k);s.w=w;X.save();X.snd('coin');draw();return true}
const won=k=>{fill();const o=S().w.includes(k);return `<div class="phK">${row(k)}<p>${o?'Героят ти вече я носи.':'Можеш да я сложиш от книгата, на страница „Руни“.'}</p></div>`};
const gift=k=>`<div class="phR"><i>${of(k)[1]}</i><span><b>${of(k)[0]}</b><em>${of(k)[4](of(k)[3][0])}</em></span></div>`;

const css=`#nkG .phO{display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto}#nkG .phB{width:min(860px,100%);box-sizing:border-box;padding:22px;border-radius:18px;border:2px solid #d3b06a;background:linear-gradient(#26314ff7,#141a2cf7);color:#fff2d6;box-shadow:0 14px 44px #000b;margin:auto}#nkG .phB h2{margin:0;color:#ffe2a0;font:700 30px/1.15 Philosopher,Georgia,serif;text-align:center}#nkG .phB>p{margin:6px 0 16px;text-align:center;font-size:17px;line-height:1.4;text-wrap:balance}
#nkG .phG{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}#nkG .phG button{display:flex;flex-direction:column;padding:0;overflow:hidden;border-radius:14px;border:2px solid #4a5c8a;background:#1a2238;color:inherit;font:inherit;text-align:left;cursor:pointer;touch-action:manipulation}#nkG .phG img{width:100%;aspect-ratio:1;object-fit:cover;display:block}#nkG .phG span{display:block;padding:10px 12px 13px}#nkG .phG button.on{border-color:var(--pc);box-shadow:0 0 0 2px var(--pc),0 0 26px color-mix(in srgb,var(--pc) 55%,transparent)}#nkG .phO button:focus-visible,#nkG .phK button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#nkG :is(.phG,.phP) b{display:block;font:700 18px/1.2 Philosopher,Georgia,serif}#nkG :is(.phG,.phP) em{display:block;margin:3px 0 5px;font-style:normal;font-weight:700;font-size:15px;color:var(--pc)}#nkG :is(.phG,.phP) small{display:block;font-size:14.5px;line-height:1.35;color:#e2d9c4}#nkG .phN{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:16px;font-size:16px}#nkG .phN .gB{flex:none;min-height:48px}#nkG .phN .gB:disabled{opacity:.45}
@media(max-width:700px){#nkG .phB{padding:16px 14px}#nkG .phG{grid-template-columns:1fr;gap:8px}#nkG .phG button{flex-direction:row;align-items:center}#nkG .phG img{width:92px;height:92px;flex:none}#nkG .phB h2{font-size:25px}#nkG .phN{flex-direction:column;align-items:stretch;text-align:center;gap:10px}}@media(max-height:520px) and (min-width:701px){#nkG .phB{padding:12px 16px}#nkG .phB>p{margin:2px 0 8px;font-size:15px}#nkG .phG img{aspect-ratio:2.6}#nkG .phG span{padding:6px 10px 8px}#nkG .phN{margin-top:8px}#nkG .phB h2{font-size:23px}#nkG .phG small{font-size:13.5px}}
#nkG .phM{display:flex;align-items:center;gap:5px;width:max-content;max-width:100%;box-sizing:border-box;margin:0 auto 5px;padding:4px 11px;border-radius:14px;background:#171f35e6;border:1.5px solid var(--pc);color:#fff2d6;font:700 13px/1.3 system-ui,sans-serif}#nkG .phM i{width:9px;height:9px;transform:rotate(45deg);border:1.5px solid var(--pc);box-sizing:border-box;margin:0 1px}#nkG .phM i.on{background:var(--pc)}#nkG .phM.on{background:var(--pc);color:#161e33;box-shadow:0 0 18px var(--pc);animation:phM 1.1s ease-in-out infinite alternate}#nkG .phM.on i{display:none}@keyframes phM{to{box-shadow:0 0 5px var(--pc)}}@media(prefers-reduced-motion:reduce){#nkG .phM.on{animation:none}}
#nkG .phK{text-align:left}#nkG .phP{display:grid;grid-template-columns:84px 1fr auto;gap:12px;align-items:center;padding:10px;border-radius:14px;border:2px solid var(--pc);background:#1a2238;color:#fff2d6}#nkG .phP img{width:84px;height:84px;object-fit:cover;border-radius:10px}#nkG .phR{display:flex;align-items:center;gap:12px;margin:8px 0;padding:10px 12px;border-radius:12px;border:2px solid #4a5c8a;background:#1a2238;color:#fff2d6;text-align:left}#nkG .phR.on{border-color:#e0b04a}#nkG .phR>i{font-style:normal;font-size:30px;line-height:1}#nkG .phR>span{flex:1;min-width:0}#nkG .phR b{display:block;font:700 17px/1.2 Philosopher,Georgia,serif;color:#ffe2a0}#nkG .phR small{display:block;font-size:13.5px;color:#cfc6b2}#nkG .phR u{text-decoration:none;color:#ffd65a;letter-spacing:1px}#nkG .phR em{display:block;margin-top:3px;font-style:normal;font-size:15px;line-height:1.35}#nkG .phR strong{flex:none;font-size:14px;color:#ffd65a}#nkG .phR .gB{flex:none;min-height:44px}@media(max-width:520px){#nkG .phP{grid-template-columns:64px 1fr}#nkG .phP img{width:64px;height:64px}#nkG .phP .gB{grid-column:1/-1}}`;
window.nkPath={init(x){if(!X){const s=document.createElement('style');s.textContent=css;document.head.append(s);setInterval(()=>{try{tick()}catch(e){}},700)}X=x;return this},fight,book,click,won,gift:k=>X?gift(k):'',hearts:()=>X?(fill(),sum('hearts')+(window.nkRise?.v('hearts')||0)):0,hold:ms=>shut=performance.now()+ms,_:{P,R,S,choose,worn,rank,fill,slots}};
})();
