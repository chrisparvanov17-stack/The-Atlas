/* Item tiers of game 2: every item has one of five tiers. Chests roll a tier; right answers and harder guardians
   improve the odds. A found tier raises an item you own, so nothing is ever lost. */
(()=>{
let T=null,X=null,aura=null;
const RO='crelm',NAME={c:'Обикновено',r:'Рядко',e:'Епично',l:'Легендарно',m:'Митично'},COL={c:'#b9b2a4',r:'#5ab8ff',e:'#c77dff',l:'#ffd65a',m:'#ff5a7a'};
const PET={cat:0,owl:1,fox:1,panda:2,dragon:3,unicorn:4},MNT={cloud:1,carpet:2,star:3},POT={hp:0};
const g=()=>X.g2(),tr=()=>{const q=g();return q.tr||(q.tr={})};
const price=p=>!p?0:p<=60?1:p<=130?2:p<=190?3:4;
function base(id){const [k,v]=id.split(':');if(k==='w'||k==='a')return +v.slice(1)||0;if(k==='pet')return PET[v]||0;if(k==='m')return MNT[v]??4;if(k==='toy')return Math.max(0,RO.indexOf(X.toyR(v)));if(k==='hero')return price(X.heroP(v));if(k==='wr')return price(X.wearP(id.slice(3)));return v in POT?POT[v]:1}
const tier=id=>Math.min(4,Math.max(base(id),tr()[id]||0)),up=id=>tier(id)-base(id),ch=id=>RO[tier(id)];
/* what a tier does, in the words shown to the player */
function effect(id){const [k]=id.split(':'),u=up(id),t=tier(id);if(k==='w')return u?`От степента: +${u} сила на заклинанията след верен отговор.`:'';if(k==='a')return u?`От степента: +${u} ❤️ живот.`:'';if(k==='pet')return `Носи +${petC(id.slice(4))} 🪙 от всяка победа. ${window.nkPets?nkPets.line(id.slice(4)):''}`;if(k==='m')return u?`От степента: +${u*6}% скорост.`:'';if((k==='hero'||k==='wr')&&t)return `+${t} 🪙 от всяка победа, докато го носиш.`;return ''}
const petC=id=>[2,3,4,6,8][tier('pet:'+id)],speed=id=>id?1+up('m:'+id)*.06:1;
function clothes(){const q=g();if(q.hero!=='classic')return tier('hero:'+q.hero);const w=q.wear||{};return Math.max(0,...Object.keys(w).filter(k=>w[k]&&w[k]!=='def').map(k=>tier('wr:'+k+':'+w[k])))}
const coins=()=>(g().pet?petC(g().pet):0)+clothes();
/* How good a chest is depends only on the fight, and the player sees it before opening:
   up to 100 points on a bar divided into the five tiers. */
const TH=[0,30,55,75,92],CH={c:'Обикновен',r:'Рядък',e:'Епичен',l:'Легендарен',m:'Митичен'};
const tierOf=p=>TH.reduce((t,x,i)=>p>=x?i:t,0),sum=rows=>Math.min(100,rows.reduce((a,r)=>a+r[2],0));
/* f = {right, asked, best (longest streak)}, N = level of the guardian */
const acc=f=>f.asked?f.right/f.asked:.5,clean=f=>f.asked>0&&f.right>=f.asked;
const boss=(f,N)=>[['✅',f.asked?`Верни отговори: ${f.right} от ${f.asked}`:'Помощ в битката',Math.round(acc(f)*40),40],['🔥',`Най-дълга серия: ${f.best}`,Math.round(Math.min(10,f.best)*2),20],['🎯',clean(f)?'Без нито една грешка':'С грешки',clean(f)?15:0,15],['💪',`Сила на пазителя: ниво ${N}`,Math.min(5,N)*5,25]];
const fight=(f,big)=>[['✅',f.asked?`Верни отговори: ${f.right} от ${f.asked}`:'Помощ в битката',Math.round(acc(f)*5),5],['🔥',`Най-дълга серия: ${f.best}`,Math.round(Math.min(8,f.best)/4),2],['🎯',clean(f)?'Без нито една грешка':'С грешки',clean(f)?2:0,2],['💪',big?'Силен пазител':'Сила на чудовището',big?4:2,4]];
/* the bar: from = where it stood before this fight */
function bar(p,from=0){const t=tierOf(p),nx=TH[t+1];return `<div class="tBar" style="--a:${from}%;--b:${p}%"><div class="fl"></div>${TH.map((x,i)=>`<i class="${RO[i]}${i<=t?' on':''}" style="left:${x}%;width:${(TH[i+1]||100)-x}%"></i>`).join('')}</div><div class="tBn"><b style="color:${INK[RO[t]]}">${CH[RO[t]]} сандък</b><span>${nx?`още ${nx-p} т. до ${CH[RO[t+1]].toLowerCase()}`:'Най-високата степен!'}</span></div>`}
const INK={c:'#6b5f4c',r:'#1f6fae',e:'#8a34c9',l:'#a86a00',m:'#c9264a'};
const rowsHtml=rows=>`<ul class="tRows">${rows.map(r=>`<li class="${r[2]>=r[3]?'full':''}"><i>${r[0]}</i>${r[1]}<b>+${r[2]}</b></li>`).join('')}</ul>`;
/* what would have made it better */
const advice=rows=>{const m=rows.slice().sort((a,b)=>(b[3]-b[2])-(a[3]-a[2]))[0];return m[3]-m[2]<3?'':{'✅':'Повече верни отговори дават по-добър сандък.','🔥':'По-дълга серия без грешка дава по-добър сандък.','🎯':'Победа без грешка дава по-добър сандък.','💪':'Следващия път пазителят е по-силен, а сандъкът по-добър.'}[m[0]]};
/* every fifth guardian chest is at least epic */
function dry(t){const q=g();q.dryT=(q.dryT||0)+1;if(q.dryT>=5&&t<2)t=2;if(t>=2)q.dryT=0;return t}
/* the rolled tier goes to an item you use, else to another you own, else it becomes coins */
function award(t){const q=g(),on=['w:'+q.eq.w,'a:'+q.eq.a,q.pet&&'pet:'+q.pet,q.mount&&'m:'+q.mount].filter(Boolean),all=[...Object.keys(q.own||{}).map(k=>k[0]+':'+k),...Object.keys(q.pets||{}).map(k=>'pet:'+k),...Object.keys(q.mounts||{}).map(k=>'m:'+k)],low=l=>l.filter(id=>X.itemN(id)&&tier(id)<t);let l=low(on);if(!l.length)l=low(all);if(!l.length)return {t,coins:[10,25,50,90,150][t]};const id=l[Math.floor(Math.random()*l.length)],from=tier(id);tr()[id]=t;return {t,id,from}}
const css=`#nkG{--tc:#b9b2a4;--tr:#5ab8ff;--te:#c77dff;--tl:#ffd65a;--tm:#ff5a7a}
#nkG :is(.ivS,.slot,.ivD,.it).r-m{border-color:#ff5a7a!important;box-shadow:0 0 16px #ff5a7acc,inset 0 0 14px #ff9a5a66;animation:tierM 2.4s linear infinite}@keyframes tierM{0%,100%{border-color:#ff5a7a;box-shadow:0 0 16px #ff5a7acc,inset 0 0 14px #ff9a5a66}33%{border-color:#ffb04a;box-shadow:0 0 20px #ffb04acc,inset 0 0 14px #ff5a7a66}66%{border-color:#e06bff;box-shadow:0 0 20px #e06bffcc,inset 0 0 14px #5ab8ff66}}
#nkG .ivD.r-m .rr{color:#ff9db0;opacity:1}#nkG .ivD .te{color:#ffe27a;font:700 13px/1.35 system-ui}
#nkG .gpL .r-r{border-color:var(--tr)}#nkG .gpL .r-e{border-color:var(--te)}#nkG .gpL .r-l{border-color:var(--tl);box-shadow:0 0 8px #ffd65a99}#nkG .gpL .r-m{border-color:var(--tm);box-shadow:0 0 10px #ff5a7a99}
#nkG .tg{display:inline-block;font:800 11px/1.5 system-ui;padding:0 8px;border-radius:9px;color:#241608;background:var(--tc);font-style:normal;width:auto;height:auto}#nkG .tg.r{background:var(--tr)}#nkG .tg.e{background:var(--te)}#nkG .tg.l{background:var(--tl)}#nkG .tg.m{background:linear-gradient(90deg,#ff7a94,#ffb04a);}
#nkG button.tb-r{border-color:#3d93d6!important}#nkG button.tb-e{border-color:#a052e0!important;box-shadow:0 0 8px #c77dff77}#nkG button.tb-l{border-color:#d99a1a!important;box-shadow:0 0 10px #ffd65a99}#nkG button.tb-m{border-color:#e0405f!important;box-shadow:0 0 12px #ff5a7a99}
#nkG .tLeg{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0 2px}#nkG .tNote{font-size:13px;margin:4px 0 0;opacity:.85}
#nkG .tBar{position:relative;height:22px;border-radius:11px;background:#3a2716;border:2px solid #6b4423;overflow:hidden;margin:10px 0 4px}#nkG .tBar .fl{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--b)) 0 0);background:linear-gradient(90deg,var(--tc) 0 30%,var(--tr) 34%,var(--te) 58%,var(--tl) 80%,var(--tm) 96%);animation:tFill 1.1s ease-out}@keyframes tFill{from{clip-path:inset(0 calc(100% - var(--a)) 0 0)}}
#nkG .tBar i{position:absolute;top:0;bottom:0;border-right:2px solid #ffe9b8aa;box-sizing:border-box}#nkG .tBar i.m{border:0}#nkG .tBn{display:flex;justify-content:space-between;gap:8px;font:700 14px/1.3 system-ui}#nkG .tBn span{opacity:.8;font-weight:600}
#nkG .tRows{list-style:none;margin:8px 0 0;padding:0;text-align:left;font:600 14px/1.5 system-ui}#nkG .tRows li{display:flex;gap:7px;align-items:center}#nkG .tRows i{font-style:normal}#nkG .tRows b{margin-left:auto}#nkG .tRows .full b{color:#1f7a3a}#nkG .tChe{background:#fff8e2;border:2px solid #d8a83c;border-radius:14px;padding:8px 12px 10px;margin:8px auto 12px;max-width:380px;color:#33210f}#nkG .tChe>small{display:block;font:600 12.5px/1.35 system-ui;opacity:.85;margin-top:5px}
#nkG .gChO{overflow:auto}#nkG .gChest{max-height:100%;overflow:hidden auto;padding-bottom:12px}#nkG .gChest .it{position:relative}#nkG .gChest .it .itP{width:46px;height:46px;object-fit:contain;margin:0 auto}#nkG .gChest .it .tg{align-self:center}#nkG .gChest .it .tg{margin-top:3px}#nkG .gChest .tWin{font:900 21px/1.3 system-ui;margin:2px 0 8px;animation:gIt .5s}#nkG .gChest .box.b-r{filter:drop-shadow(0 0 22px #5ab8ff)}#nkG .gChest .box.b-e{filter:drop-shadow(0 0 26px #c77dff)}#nkG .gChest .box.b-l{filter:drop-shadow(0 0 30px #ffd65a)}#nkG .gChest .box.b-m{filter:drop-shadow(0 0 34px #ff5a7a)}`;
const tag=id=>{const c=RO.includes(id)&&id.length===1?id:ch(id);return `<em class="tg ${c}">${NAME[c]}</em>`};
const legend=()=>`<div class="tLeg">${[...RO].map(tag).join('')}</div><p class="tNote">Сандъците от подземия и пагоди вдигат степента на твоите предмети. След всяка битка виждаш какъв сандък си заслужил: верни отговори, серия, без грешка и сила на пазителя.</p>`;
/* legendary and mythic gear shines around the feet */
function tick(o,t,vis){const q=g();if(!q?.eq||!o?.parent)return;const b=Math.max(tier('w:'+q.eq.w),tier('a:'+q.eq.a),q.pet?tier('pet:'+q.pet):0,clothes());if(b<3||!vis){if(aura)aura.visible=false;return}if(!aura){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=x.createRadialGradient(64,64,20,64,64,62);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(.72,'rgba(255,255,255,.55)');r.addColorStop(.86,'rgba(255,255,255,.95)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,128,128);aura=new T.Mesh(new T.PlaneGeometry(2.1,2.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.5}));aura.rotation.x=-Math.PI/2;aura.renderOrder=2}
 if(aura.parent!==o.parent)o.parent.add(aura);aura.visible=true;aura.position.set(o.position.x,o.position.y+.12,o.position.z);aura.scale.setScalar(1+Math.sin(t*2.2)*.06);aura.material.opacity=.38+Math.sin(t*2.2)*.1;if(b===3)aura.material.color.set('#ffbe3a');else aura.material.color.setHSL((t*.09)%1,.85,.6)}
window.nkTiers={init(t,x){T=t;X=x;const s=document.createElement('style');s.textContent=css;document.head.append(s);return this},RO,NAME,COL,base,tier,up,ch,effect,petC,speed,coins,clothes,CH,TH,INK,tierOf,sum,boss,fight,bar,rowsHtml,advice,dry,award,tag,legend,tick};
})();
