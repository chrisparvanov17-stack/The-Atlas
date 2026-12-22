/* Pets of game 2 grow with their owner: every right answer teaches the pet that is with you. It starts as a baby, grows up,
   then becomes magical, with its own trick for exploring. g2.pl[id] = right answers together. */
(()=>{
let T=null,X=null,LF=null;
const PER=12,MAX=10,GROWN=4,MAGIC=8;
const P={
 cat:{n:['Котето Мъркан','Котаракът Мъркан','Златният Мъркан'],c:'#ffc93a',col:'#f0b43a',tr:'🎁 Носи находки',d:['Понякога ти носи дърво или камък, докато обикаляте.','Носи ти двойно повече дърво и камък, а понякога и кристал.']},
 owl:{n:['Бухалчето Мъдра','Совата Мъдра','Звездната Мъдра'],c:'#8ec8ff',tr:'✨ Дава аура',d:['Започваш всяка битка с +1 аура.','Започваш всяка битка с +2 аура.']},
 fox:{n:['Лисичето Искра','Лисицата Искра','Огнената Искра'],c:'#ff7a3a',col:'#ff5a1e',tr:'🧭 Надушва съкровища',d:['Казва ти, когато наблизо има сандък.','Надушва сандъци много отдалеч и показва пътя.']},
 panda:{n:['Пандичката Бамбук','Пандата Бамбук','Нефритената Бамбук'],c:'#6ae0a0',tr:'💚 Лекува',d:['Връща ти по 1 ❤️ на минута, докато си почиваш от битки.','Връща ти по 1 ❤️ на всеки 25 секунди извън битка.']},
 dragon:{n:['Драконче Жаро','Драконът Жаро','Огненият Жаро'],c:'#ff8a4a',col:'#a05aff',tr:'🔥 Свети и ускорява',d:['Осветява пътя нощем и тичаш с 8% по-бързо.','Свети силно и тичаш с 15% по-бързо.']},
 unicorn:{n:['Малкият Звездан','Еднорогът Звездан','Небесният Звездан'],c:'#ffa0e0',tr:'🌈 Усеща редки гости',d:['Казва ти, когато в земята има рядък гост.','Казва ти за редките гости и ти дава +10 🪙 при среща.']}};
const g=()=>X.g2(),xp=id=>g().pl?.[id]||0,levelOf=n=>Math.min(MAX,1+Math.floor(n/PER)),lv=id=>levelOf(xp(id)),stOf=l=>l>=MAGIC?3:l>=GROWN?2:1,stage=id=>stOf(lv(id));
/* pets bought before this update are already grown: nobody's friend turns back into a baby */
function fix(){const G=g();if(G.pl)return;G.pl={};Object.keys(G.pets||{}).forEach(id=>{if(G.pets[id])G.pl[id]=PER*(GROWN-1)})}
const active=()=>{const id=g().pet;return P[id]?id:null},name=(id,s=stage(id))=>P[id]?.n[s-1]||'',power=id=>active()===id?stage(id)-1:0;
const wire=()=>{const id=active();return id?id+':'+stage(id):''};
/* the look: size by stage, a star over a grown pet, a crown of light and orbiting sparks for a magical one */
function make(w){const [id,s0]=String(w||'').split(':'),s=+s0||2;if(!P[id])return null;const o=LF.petMake(id,s===3?P[id].col:'');if(!o)return null;const base=o.scale.x,h0=new T.Box3().setFromObject(o);let top=h0.max.y/base;if(!isFinite(top)||top<=0)top=1;o.scale.setScalar(base*[.62,1,1.28][s-1]);
 if(s>1){const k=1/base,q=new T.Group(),m=new T.MeshBasicMaterial({color:X.lin(s===3?'#ffd75a':P[id].c)});q.position.y=top+.3*k;
  if(s===2)q.add(new T.Mesh(new T.OctahedronGeometry(.07*k),m));else{const r=new T.Mesh(new T.TorusGeometry(.15*k,.025*k,6,20),m);r.rotation.x=Math.PI/2;q.add(r);for(let i=0;i<5;i++){const c=new T.Mesh(new T.ConeGeometry(.035*k,.12*k,5),m),a=i/5*6.283;c.position.set(Math.cos(a)*.15*k,.07*k,Math.sin(a)*.15*k);q.add(c)}}
  o.add(q);const a={q,y:q.position.y,s,t:Math.random()*6,mo:[]};
  if(s===3){const mm=new T.MeshBasicMaterial({color:X.lin(P[id].c),transparent:true,opacity:.95});for(let i=0;i<6;i++){const d=new T.Mesh(new T.OctahedronGeometry(.045*k),mm);o.add(d);a.mo.push(d)}a.r=Math.max(.45*k,(h0.max.x-h0.min.x)/base*.8);a.h=top*.55;const gl=X.glow(P[id].c,1.5*k);gl.position.y=top*.45;if(gl.material)gl.material.opacity*=.45;o.add(gl)}
  o.userData.fx=a}
 return o}
function spin(o,dt){const a=o?.userData.fx;if(!a)return;a.t+=dt;a.q.rotation.y=a.t*1.3;a.q.position.y=a.y+Math.sin(a.t*2)*a.y*.04;a.mo.forEach((d,i)=>{const w=a.t*1.5+i*1.047;d.position.set(Math.cos(w)*a.r,a.h+Math.sin(w*2+i)*a.h*.5,Math.sin(w)*a.r);d.rotation.y=w*2})}
/* one right answer together */
let grew=null;
function right(){const id=active();if(!id)return;fix();const a=xp(id),l0=levelOf(a),b=a+1;if(l0>=MAX)return;g().pl[id]=b;const l1=levelOf(b);if(l1>l0){const s=stOf(l1);if(s>stOf(l0))grew={id,s};else setTimeout(()=>X.toast(`🐾 ${X.esc(name(id))} вече е ниво ${l1}!`,2600),1200)}}
let t1=0,tHeal=0,tGift=60,told={};
function tick(dt){const V=X.view();if(!V?.L)return;fix();spin(V.pet,dt);if(V.busy)return;
 if(grew){const {id,s}=grew;grew=null;X.remake();X.snd('win');const o=V.pet,p=o?.position||X.me().position;X.sparks({x:p.x,y:p.y+1,z:p.z},P[id].c,40,8);LF.petJoy(o);X.toast(`<b style="font-size:20px">${s===3?'🌟':'🐾'} ${X.esc(name(id,1))} порасна!</b><br>Сега е ${X.esc(name(id,s))}.<br><small>${P[id].tr}: ${P[id].d[s-2]}</small>`,6500);return}
 t1+=dt;tHeal+=dt;if(X.running())tGift-=dt;if(t1<1)return;t1=0;const id=active(),k=id?power(id):0;if(!k)return;const L=V.L,me=X.me().position;
 if(id==='panda'&&V.hp<V.maxHp&&tHeal>=(k===2?25:60)){tHeal=0;V.hp=Math.min(V.maxHp,V.hp+1);X.hud();X.float({x:me.x,y:me.y+2.3,z:me.z},'+1 ❤️ 🐼')}
 else if(id==='cat'&&tGift<=0&&!L.ld.cave){tGift=100;const m=X.mats(),w=Math.random()<.5?'w':'s';m[w]+=k;const c=k===2&&Math.random()<.25;if(c)m.c++;X.save();X.snd('coin');LF.petJoy(V.pet);X.toast(`🎁 ${X.esc(name(id))} ти донесе ${w==='w'?'🪵':'🪨'} ${k}${c?' и 💎 1':''}!`,2600)}
 else if(id==='fox'){const c=(L.tc||[]).map(c=>({c,d:Math.hypot(c.x-me.x,c.z-me.z)})).sort((a,b)=>a.d-b.d)[0];if(c&&c.d<(k===2?130:55)&&c.d>6&&!told[c.c.id]){told[c.c.id]=1;LF.petJoy(V.pet);X.snd('open');X.toast(`🦊 ${X.esc(name(id))} надуши съкровище! ${X.dir(c.c.x-me.x,c.c.z-me.z)}, на ${Math.round(c.d)} крачки.`,4200)}}
 else if(id==='unicorn'){const v=X.guest();if(v&&!told[L.id+v.n]){told[L.id+v.n]=1;LF.petJoy(V.pet);const p=v.p;X.toast(`🌈 ${X.esc(name(id))} усети рядък гост: ${v.i} ${X.esc(v.n)}! ${X.dir(p.x-me.x,p.z-me.z)}.`,4200)}}}
const speed=()=>1+[0,.08,.15][power('dragon')],aura=()=>power('owl'),light=()=>power('dragon');
/* the pet's page in the hero book */
function card(){fix();const id=active();if(!id)return '<div class="ptC no"><i>🐾</i><div><b>Още нямаш любимец с теб</b><small>Вземи си от магазина на Ива. Любимецът расте, когато отговаряш вярно.</small></div></div>';
 const n=xp(id),l=lv(id),s=stage(id),nx=l>=MAX?0:PER-n%PER,to=s===1?GROWN:s===2?MAGIC:0;
 return `<div class="ptC" style="--p:${P[id].c}">${X.uipic('pet',id)}<div><b>${X.esc(name(id))}</b><small>Ниво ${l} от ${MAX} · ${['бебе','пораснал любимец','вълшебен любимец'][s-1]}</small><u><i style="width:${l>=MAX?100:Math.round(n%PER/PER*100)}%"></i></u><small>${nx?`Още ${nx} ${nx===1?'верен отговор':'верни отговора'} до ниво ${l+1}.`:'Достигна най-високото ниво!'}${to?` На ниво ${to} ще се промени.`:''}</small><small class="tr">${s===1?`🔒 ${P[id].tr}: на ниво ${GROWN}`:`${P[id].tr}. ${P[id].d[s-2]}`}</small></div></div>`}
const line=id=>{fix();return P[id]?`${P[id].tr}. ${P[id].d[Math.max(0,stage(id)-2)]}${stage(id)<2?` Започва от ниво ${GROWN}.`:''}`:''};
const css=`#nkG .ptC{display:flex;gap:14px;align-items:center;background:rgba(255,255,255,.55);border:2px solid var(--p,#d8b878);border-radius:16px;padding:12px;margin:0 0 14px}#nkG .ptC .por{flex:none;width:92px;height:92px}#nkG .ptC .por img{width:100%;height:100%;object-fit:contain}#nkG .ptC>i{font-style:normal;font-size:40px}#nkG .ptC>div{flex:1;min-width:0}#nkG .ptC b{display:block;font-size:18px}#nkG .ptC small{display:block;font-size:14px;line-height:1.35;margin-top:2px}#nkG .ptC u{display:block;height:10px;border-radius:5px;background:rgba(120,74,28,.2);margin:6px 0 4px;overflow:hidden}#nkG .ptC u i{display:block;height:100%;background:var(--p)}#nkG .ptC .tr{font-weight:700;color:#6a3f16}`;
window.nkPets={init(t,x,lf){T=t;X=x;LF=lf;if(!document.getElementById('ptCss')){const s=document.createElement('style');s.id='ptCss';s.textContent=css;document.head.append(s)}return this},make,spin,right,tick,wire,card,line,name,level:lv,stage,speed,aura,light,P};
})();
