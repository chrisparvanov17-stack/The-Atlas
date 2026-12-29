/* What a level gives: at seven levels the hero chooses one of three talents. window.nkRise, `RI` in nikol-game.js.
   The talents work through nikol-path.js (fight) and maxHp; duels in the arena stay equal for everybody.
   Saved in g2.ri = {level: 0..2}. A choice can be changed at any time and nothing is ever lost. */
(()=>{'use strict';
let X=null,since=0;
const T=[
[3,'Първи избор',[['❤️','Издръжливост','hearts',1,'+1 сърце винаги.'],['✨','Събран ум','aura',1,'Започваш всяка битка с +1 аура.'],['⚡','Нетърпение','start',1,'Голямата ти сила започва с +1 заряд.']]],
[6,'След битката',[['🪙','Око за плячка','coins',8,'+8 монети от всяка победа.'],['🍞','Привал','feast',1,'След победа възстановяваш 1 сърце.'],['🌿','Стара рана','regen',5,'Всеки пети верен отговор връща 1 сърце.']]],
[10,'Как удряш',[['🌅','Първи удар','first',1.25,'Първият верен отговор удря с 25% по-силно.'],['🔥','Инат','back',1.25,'След грешка следващият верен отговор удря с 25% по-силно.'],['🥁','Ритъм','trio',1.25,'Всеки трети пореден верен отговор удря с 25% по-силно.']]],
[15,'Как понасяш',[['🪨','Дебела кожа','less',1,'Ударите болят с 1 по-малко, но поне 1.'],['🌙','Втори поглед','ward',1,'Още една грешка в битка не те наранява.'],['🔦','Дълбок дъх','glow',5,'Всеки пети верен отговор дава още 1 аура.']]],
[20,'Голямата сила',[['⏳','По-кратък път','need',1,'Голямата сила иска с 1 верен отговор по-малко.'],['☄️','Пълна мощ','burst',1.4,'Голямата сила удря с 40% по-силно.'],['🔁','Ехо','echo',2,'След голямата сила ти остават 2 заряда.']]],
[30,'Майсторство',[['💞','Голямо сърце','hearts',2,'+2 сърца винаги.'],['🌊','Извор на аура','aura',2,'Започваш всяка битка с +2 аура.'],['⚔️','Твърда ръка','all',1.15,'Всеки верен отговор удря с 15% по-силно.']]],
[40,'Последна дума',[['🕯️','Последна искра','spark',1,'Веднъж в битка: при 1 сърце грешката не те поваля.'],['👑','Венец','all',1.25,'Всеки верен отговор удря с 25% по-силно.'],['🌌','Небе без край','aura',3,'Започваш всяка битка с +3 аура.']]]];
const S=()=>{const g=X.g2();return g.ri||(g.ri={})},lv=()=>X.lvl();
const got=()=>T.filter(r=>lv()>=r[0]&&S()[r[0]]!=null).map(r=>r[2][S()[r[0]]]).filter(Boolean);
/* v: added together; m: multiplied; p: how often ("every fifth answer"), the lowest number wins */
const v=k=>X?got().reduce((a,t)=>t[2]===k?a+t[3]:a,0):0,m=k=>X?got().reduce((a,t)=>t[2]===k?a*t[3]:a,1):1,name=k=>{const t=got().find(t=>t[2]===k);return t?`${t[0]} ${t[1]}`:''};
const free=()=>T.filter(r=>lv()>=r[0]&&S()[r[0]]==null),next=()=>T.find(r=>r[0]>lv());
const card=(r,j,on)=>`<button type="button" role="radio" aria-checked="${on}" class="${on?'on':''}" data-rl="${r[0]}" data-rt="${j}"><i>${r[2][j][0]}</i><b>${r[2][j][1]}</b><small>${r[2][j][4]}</small></button>`;
function book(){const n=next();return `<div class="riK"><p>На всяко от тези нива избираш по един талант. Можеш да го смениш, когато поискаш.${n?` Следващият избор е на ниво ${n[0]}, а ти си на ${lv()}.`:''}</p>${T.map(r=>lv()>=r[0]?`<h4>Ниво ${r[0]} · ${r[1]}${S()[r[0]]==null?' <em>избери</em>':''}</h4><div class="riG" role="radiogroup" aria-label="${r[1]}">${[0,1,2].map(j=>card(r,j,S()[r[0]]===j)).join('')}</div>`:`<h4 class="off">🔒 Ниво ${r[0]} · ${r[1]}</h4>`).join('')}</div>`}
function set(l,j){const r=T.find(x=>x[0]===l);if(!r||lv()<l||!r[2][j])return;S()[l]=j;X.save();X.snd('coin');X.hud()}
function click(d,draw){if(d.rl==null)return false;set(+d.rl,+d.rt);draw();return true}
function choose(){const r=free()[0],G=X.G();if(!r||!G)return;const more=free().length,ov=document.createElement('div');ov.className='gOv riO';ov.innerHTML=`<div class="riB" role="dialog" aria-label="Нов талант"><small>Ниво ${r[0]}</small><h2>${r[1]}</h2><p>Избери един талант.${more>1?` После те чакат още ${more-1}.`:' Можеш да го смениш в книгата, на страница „Таланти“.'}</p><div class="riG" role="radiogroup">${[0,1,2].map(j=>card(r,j,false)).join('')}</div></div>`;
 const end=j=>{if(!ov.isConnected)return;set(r[0],j);ov.remove();if(G.busy===me)G.busy=null;const t=r[2][j];X.snd('win');X.cheer('#ffd27a');X.toast(`${t[0]} ${t[1]}<div style="font-size:14px;font-weight:600">${t[4]}</div>`,3000)};
 ov.addEventListener('click',e=>{const b=e.target.closest('[data-rt]');if(b){e.stopPropagation();end(+b.dataset.rt)}});const me=G.busy={key:k=>{const i='123'.indexOf(k);if(k&&i>=0)end(i)},esc:()=>{}};X.prompt(null);G.root.append(ov);ov.querySelector('button').focus()}
/* a new choice opens by itself in a calm moment */
function tick(){const G=X?.G(),t=performance.now();if(!G?.L||G.busy||G.battleCam||document.hidden||X.away()||!X.ready()||!free().length){since=0;return}if(!since)since=t;if(t-since>2400){since=0;choose()}}
const up=()=>{const n=next(),r=T.find(x=>x[0]===lv());return r?`Нов талант: ${r[1]}`:n?`Още ${n[0]-lv()} ${n[0]-lv()===1?'ниво':'нива'} до нов талант`:'Всички таланти са твои'};
const css=`#nkG .riO{display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto}#nkG .riB{width:min(720px,100%);box-sizing:border-box;margin:auto;padding:20px;border-radius:14px;border:1.5px solid #a98a55;background:linear-gradient(#1b2030f8,#0e1119f8);color:#f3e8d2;text-align:center;box-shadow:0 16px 60px #000d}#nkG .riB>small{font-weight:700;font-size:15px;color:#9fd0ff}#nkG .riB h2{margin:2px 0;color:#f0d9a6;font:700 29px/1.15 Philosopher,Georgia,serif}#nkG .riB p{margin:4px 0 14px;font-size:16px;line-height:1.4}
#nkG .riG{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}#nkG .riG button{padding:12px 10px;border-radius:10px;border:2px solid #4a4a55;background:#232a3b;color:#f3e8d2;font:inherit;text-align:center;cursor:pointer;touch-action:manipulation;min-height:64px}#nkG .riG button.on{border-color:#e0b04a;background:#3a3322}#nkG .riG button:hover{border-color:#d3b06a}#nkG .riG button:focus-visible{outline:3px solid #fff;outline-offset:2px}#nkG .riG i{display:block;font-style:normal;font-size:28px;line-height:1.2}#nkG .riG b{display:block;font:700 17px/1.2 Philosopher,Georgia,serif;color:#f0d9a6;margin:3px 0}#nkG .riG small{display:block;font-size:14.5px;line-height:1.35}
#nkG .riK{text-align:left}#nkG .riK h4{margin:16px 0 7px}#nkG .riK h4.off{opacity:.65}#nkG .riK h4 em{font-style:normal;font-size:14px;padding:2px 8px;border-radius:9px;background:#b3402f;color:#fff}
@media(max-width:560px){#nkG .riG{grid-template-columns:1fr;gap:7px}#nkG .riG button{display:grid;grid-template-columns:40px 1fr;column-gap:10px;text-align:left;align-items:center}#nkG .riG i{grid-row:1/3}#nkG .riB{padding:16px 12px}}`;
window.nkRise={init(x){if(!X){const s=document.createElement('style');s.textContent=css;document.head.append(s);setInterval(()=>{try{tick()}catch(e){}},700)}X=x;return this},v,m,name,book,click,up,_:{T,S,free,choose,set}};
})();
