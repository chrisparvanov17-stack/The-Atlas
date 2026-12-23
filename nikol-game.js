/* The Atlas · New adventure (beta)
   A cleaner game: real animated 3D heroes and monsters, one clear goal at a time,
   lessons as short cards, and battles where every spell is a right answer.
   3D models: KayKit by Kay Lousberg (kaylousberg.com), CC0 licence. */
{
const A=document.getElementById('nkApp'),api=()=>window.nkApi;
if(A&&window.nkApi){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tx=v=>v&&typeof v==='object'?(v.bg||v.en||''):String(v??'');
const fr=s=>esc(tx(s)).replace(/\{(\d+)\|(\d+)\/(\d+)\}/g,'$1<span class="gFc"><i>$2</i><i>$3</i></span>').replace(/\{([^{}\/]+)\/([^{}]+)\}/g,'<span class="gFc"><i>$1</i><i>$2</i></span>');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- saved state (shared with the rest of Nikol's portal) ---------- */
const ST=()=>{const s=api().S();const g=s.g2=s.g2||{};g.saved=g.saved||{};g.heroes=g.heroes||{};if(!g.hero)g.hero=api().who()==='krisg'?'knight':'mage';g.heroes[g.hero]=1;if(s.tok==null){s.tok=50;s.tokAll=50}s.xp=s.xp||0;return s};
const save=()=>{try{api().save()}catch(e){}};
const LVMAX=100,lvl=()=>Math.min(LVMAX,Math.floor((ST().xp||0)/100)+1);
const LESS=()=>api().LES.filter(l=>window.atlasLessons?.[l.k]?.qz?.length);
const ok2=l=>api().stars(l)>=2;
const HEROES=[
 {id:'classic',base:'rogue',n:'Класически',i:'🧍',p:0,keep:[],hide:['Knife','Knife_Offhand','1H_Crossbow','2H_Crossbow','Throwable','Rogue_Cape']},
 {id:'mage',n:'Магьосница',i:'🧙‍♀️',p:0,keep:['2H_Staff'],hide:['Spellbook','Spellbook_open','1H_Wand']},
 {id:'princess',base:'mage',n:'Принцеса',i:'👸',p:0,keep:['1H_Wand'],hide:['Spellbook','Spellbook_open','2H_Staff','Mage_Hat','Mage_Cape']},
 {id:'fairy',base:'mage',n:'Фея',i:'🧚',p:0,keep:['1H_Wand'],hide:['Spellbook','Spellbook_open','2H_Staff','Mage_Hat']},
 {id:'icequeen',base:'mage',n:'Ледена кралица',i:'❄️',p:0,keep:['1H_Wand'],hide:['Spellbook','Spellbook_open','2H_Staff','Mage_Hat']},
 {id:'ninja',base:'rogue_hooded',n:'Нинджа',i:'🥷',p:0,keep:['Knife','Knife_Offhand'],hide:['1H_Crossbow','2H_Crossbow','Throwable']},
 {id:'knight',n:'Рицар',i:'🛡️',p:0,keep:['1H_Sword','Round_Shield'],hide:['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Spike_Shield','2H_Sword']},
 {id:'rogue_hooded',n:'Следотърсач',i:'🏹',p:160,keep:['Knife'],hide:['Knife_Offhand','1H_Crossbow','2H_Crossbow','Throwable']},
 {id:'barbarian',n:'Викинг',i:'🪓',p:220,keep:['1H_Axe','Barbarian_Round_Shield'],hide:['1H_Axe_Offhand','2H_Axe','Mug','Barbarian_Hat']},
 {id:'witch',base:'mage',n:'Вещица',i:'🧹',p:180,keep:['2H_Staff'],hide:['Spellbook','Spellbook_open','1H_Wand','Mage_Hat']},
 {id:'shadowknight',base:'knight',n:'Тъмен рицар',i:'⚔️',p:200,keep:['1H_Sword','Round_Shield'],hide:['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Spike_Shield','2H_Sword']},
 {id:'rosequeen',base:'mage',n:'Розова кралица',i:'🌹',p:250,keep:['1H_Wand'],hide:['Spellbook','Spellbook_open','2H_Staff','Mage_Hat','Mage_Cape']},
 {id:'ballstar',base:'mage',n:'Звезда на бала',i:'🎀',p:250,keep:['1H_Wand'],hide:['Spellbook','Spellbook_open','2H_Staff','Mage_Hat','Mage_Cape']},
 {id:'newyear',base:'mage',n:'Звездна полунощ',i:'🎆',p:190,leg:1,keep:['1H_Wand'],hide:['Spellbook','Spellbook_open','2H_Staff','Mage_Hat']},
 {id:'rashkov',base:'knight',n:'Рашков, Босът',i:'👑',p:190,leg:1,keep:['1H_Sword'],hide:['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Spike_Shield','2H_Sword','Round_Shield']}
];
/* ---------- dungeon worlds: each one is a different kind of place, with its own light, decorations and monsters ---------- */
const DTH={
 sunken:{n:'Морската пещера',w:['#2f6f78','#2a5f6a','#3a7f86','#24525c'],g:['#3d7a72','#28524e'],sky:['#04202a','#1d6a76'],pil:'#3a8a90',cap:'#2a6670',fl:'#5ff2ff',trap:'#5ff2ff',mons:[['cr_crab',null,'Бронирован рак'],['cr_slime:#3fd6c8',null,'Морска слуз'],['cr_wisp:#7af0ff',null,'Медуза-дух']],boss:['cr_crab:#ff5a3a',2.6],intro:'🌊 Вода капе от сводовете, а коралите светят. Внимавай с раците: имат щит!'},
 jungle:{n:'Корените на гората',w:['#3f5a2f','#4a6a35','#35502a','#566f3a'],g:['#4f6b3a','#33502a'],sky:['#061206','#2f5a2a'],pil:'#6b4a2a',cap:'#4a6a35',fl:'#b8ff6a',trap:'#9dff5a',mons:[['cr_spider',null,'Корен-паяк'],['cr_mush',null,'Гъбеносец'],['cr_slime:#7ad44a',null,'Зелена слуз']],boss:['cr_spider:#2a3a1a',2.8],intro:'🌿 Огромни корени, лиани и светещи гъби. Някъде долу дебне Кралицата на паяците.'},
 ice:{n:'Замръзналата библиотека',w:['#a9d8f0','#c7e8ff','#8fc4e6','#b5dcf2'],g:['#e2f2fb','#b3d6ec'],sky:['#0b1a33','#5a8fc5'],pil:'#d6efff',cap:'#a9d8f0',fl:'#9fe3ff',trap:'#7ad7ff',mons:[['cr_wisp:#dff6ff',null,'Снежен дух'],['cr_golem:#a9d8f0',null,'Леден голем'],['cr_slime:#9fe3ff',null,'Ледена слуз']],boss:['cr_golem:#bfe6ff',2.7],intro:'❄️ Всичко е от лед, дори рафтовете с книги. Ледените големи имат щит!'},
 mine:{n:'Мината на числата',w:['#6a4a32','#5a3e2a','#7a5638','#4e3624'],g:['#7a5a3e','#58402c'],sky:['#120a05','#4a321e'],pil:'#8a5a2e',cap:'#5a3a1e',fl:'#ffb347',trap:'#ffcf5a',mons:[['cr_golem',null,'Каменен голем'],['cr_bat',null,'Пещерен прилеп'],['cr_spider:#5a4630',null,'Паяк от мината'],['skeleton_minion',null,'Скелет-миньор']],boss:['cr_golem:#6a6f7a',2.9],intro:'⛏️ Стара мина: релси, вагонетки и кристали в скалите. На дъното спи Кристалният голем.'},
 crypt:{n:'Гробницата на царя',w:['#4a4560','#544e6b','#3f3a54','#5b5470'],g:['#4d4766','#34304a'],sky:['#0d0a1a','#2b2350'],pil:'#5d566f',cap:'#6b6480',fl:'#c77dff',trap:'#c77dff',mons:[['skeleton_warrior'],['skeleton_rogue'],['cr_wisp:#c9a6ff',null,'Призрак на гробницата'],['skeleton_minion']],boss:['skeleton_mage',2.4],intro:'🕯️ Свещи, саркофази и шепот в тъмното. Духовете тук се лекуват, ако сгрешиш.'},
 lava:{n:'Огненият тунел',w:['#3a2622','#4a2a22','#2e1e1a','#522e24'],g:['#4a302a','#2a1814'],sky:['#1a0500','#7a2008'],pil:'#4a2a22',cap:'#2e1e1a',fl:'#ff6a2a',trap:'#ff8a3a',mons:[['cr_slime:#ff7a2a',null,'Лавова слуз'],['cr_bat:#3a1a1a',null,'Огнен прилеп'],['cr_golem:#4a3a34',null,'Магмен голем']],boss:['cr_golem:#3a2a26',3],intro:'🌋 Горещо е! Лава тече покрай пътя и искри летят нагоре. Не се приближавай до езерата.'}};
const DTL={geo:'sunken',nature:'jungle',bel:'ice',math:'mine',hist:'crypt',eng:'lava'};
/* pagodas: every one is different, from its colors to how tall and round it is */
const PGP=[
 {n:'Червената',body:'#b8332a',roof:'#2f5a44',trim:'#e8b84a',w:['#7a2e2a','#8a3a30','#6a2622','#94483a'],g:['#8a5a44','#6a3e30'],sky:['#1a0b14','#5a2238'],fl:'#ffcf6b',mons:[['cr_wisp:#ffb35a',null,'Фенерен дух'],['skeleton_rogue'],['cr_slime:#ff6a5a',null,'Червена слуз']]},
 {n:'Нефритената',body:'#e8e2d2',roof:'#2f8a6a',trim:'#d9b04a',w:['#3a6a5a','#2f5a4c','#447a68','#28504a'],g:['#5a8a74','#3a6a58'],sky:['#061a14','#2a6a5a'],fl:'#7affc8',mons:[['cr_mush:#4fcf8a',null,'Нефритена гъба'],['cr_wisp:#9affd8',null,'Нефритов дух'],['cr_spider:#2a5a4a',null,'Нефритен паяк']]},
 {n:'Нощната',body:'#2a2238',roof:'#5a3a9a',trim:'#c9a6ff',w:['#2e2640','#3a2f52','#251e36','#433860'],g:['#3a3050','#241c36'],sky:['#05030d','#2a1a5a'],fl:'#b88aff',mons:[['cr_bat:#2a1a4a',null,'Лунен прилеп'],['cr_wisp:#c9a6ff',null,'Звезден дух'],['skeleton_mage']]},
 {n:'Златната',body:'#f2e6c2',roof:'#c98a1a',trim:'#fff1a8',w:['#8a6a2a','#9a7a34','#7a5a22','#a8843a'],g:['#b8964e','#8a6a34'],sky:['#2a1a04','#c98a2a'],fl:'#ffe27a',mons:[['cr_golem:#d9b36a',null,'Златен голем'],['cr_crab:#e8b84a',null,'Златен рак'],['skeleton_warrior']]},
 {n:'Снежната',body:'#ffffff',roof:'#3a6ab8',trim:'#bfe6ff',w:['#9fc8e6','#b6d8f0','#8ab8da','#c6e2f4'],g:['#dcecf6','#aacce4'],sky:['#0a1830','#6a9ad0'],fl:'#bfe9ff',mons:[['cr_slime:#bfe6ff',null,'Снежна слуз'],['cr_golem:#cfe8ff',null,'Снежен голем'],['cr_wisp:#ffffff',null,'Виелица']]}];
const pgIdx=k=>[...String(k)].reduce((a,c)=>a*31+c.charCodeAt(0),3)>>>0;
const dth=ld=>ld?.pagoda?Object.assign({pil:PGP[ld.pal].body,cap:PGP[ld.pal].roof,trap:PGP[ld.pal].fl},PGP[ld.pal]):DTH[ld?.th]||DTH.crypt;
function dDeco(L,add){const ld=L.ld,th=ld.pagoda?'pagoda':ld.th,pts=L.torch,r=L.rnd,M=(c,x={})=>{const mm=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8,flatShading:true},x));mm.color.convertSRGBToLinear();if(x.emissive)mm.emissive.convertSRGBToLinear();return mm};
 const spots=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b.x-a.x,dz=b.z-a.z,dl=Math.hypot(dx,dz)||1,n=Math.floor(dl/9);for(let j=1;j<n;j++){const t=j/n,x=a.x+dx*t,z=a.z+dz*t;for(const sd of[-1,1]){const px=x-dz/dl*sd*(8+r()*2.5),pz=z+dx/dl*sd*(8+r()*2.5);if(L.pathD(px,pz)>6.5)spots.push({x:px,z:pz,ry:Math.atan2(dx,dz),i:j,sd})}}}
 const mesh=(geo,mat,x,y,z,p)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;p.add(m);return m};
 const parts=(col,n,up)=>{const g=new T.BufferGeometry(),pos=new Float32Array(n*3);const sp=[];for(let i=0;i<n;i++){const q=pts[Math.floor(r()*pts.length)];pos[i*3]=q.x+(r()-.5)*36;pos[i*3+1]=r()*14;pos[i*3+2]=q.z+(r()-.5)*36}g.setAttribute('position',new T.BufferAttribute(pos,3));
  const P=new T.Points(g,new T.PointsMaterial({color:col,size:.35,map:glowT,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));L.group.add(P);L.anim.push(dt=>{for(let i=0;i<n;i++){let y=pos[i*3+1]+dt*up;if(y>14)y=0;if(y<0)y=14;pos[i*3+1]=y}g.attributes.position.needsUpdate=true})};
 if(!glowT)glow('#fff',1);
 spots.forEach((s,k)=>{const g=new T.Group();const y0=L.H(s.x,s.z);
  if(th==='mine'){if(k%3===0){mesh(new T.BoxGeometry(2.2,1.2,1.4),M('#6a4a2a'),0,.9,0,g);for(const sd of[-1,1])mesh(new T.CylinderGeometry(.35,.35,.2,10),M('#2a2a30'),sd*.8,.35,.75,g).rotation.z=Math.PI/2;for(let i=0;i<4;i++)mesh(new T.OctahedronGeometry(.32),M(['#ffcf5a','#7af0ff','#ff7ab8'][i%3],{emissive:['#ffb347','#3fc8ff','#ff4a9a'][i%3],emissiveIntensity:.8}),(r()-.5)*1.4,1.6+r()*.3,(r()-.5)*.8,g);L.col.push({x:s.x,z:s.z,r:1.4})}
   else if(k%3===1){for(let i=0;i<5;i++){const c=['#7af0ff','#ffcf5a','#c77dff'][Math.floor(r()*3)];const cr=mesh(new T.OctahedronGeometry(.4+r()*.5),M(c,{emissive:c,emissiveIntensity:.9,roughness:.2}),(r()-.5)*2,.5+r()*1.5,(r()-.5)*2,g);cr.scale.y=1.8;cr.rotation.set(r()-.5,r()*3,r()-.5)}const gl=glow('#ffd28a',5);gl.position.y=1.5;g.add(gl)}
   else{for(const sd of[-1,1])mesh(new T.BoxGeometry(.6,8,.6),M('#7a5230'),sd*1.6,4,0,g);mesh(new T.BoxGeometry(4,.6,.7),M('#7a5230'),0,8,0,g);const ln=glow('#ffb347',3.5);ln.position.set(0,7,.5);g.add(ln);L.anim.push((dt,t)=>ln.scale.setScalar(3.2+Math.sin(t*9+k)*.3))}}
  else if(th==='ice'){for(let i=0;i<3;i++){const sp=mesh(new T.ConeGeometry(.5+r()*.6,3+r()*5,6),M('#dff4ff',{transparent:true,opacity:.85,emissive:'#6ac8ff',emissiveIntensity:.25,roughness:.1}),(r()-.5)*3,0,(r()-.5)*3,g);sp.position.y=sp.geometry.parameters.height/2}
   if(k%2){mesh(new T.BoxGeometry(2.6,3.4,.9),M('#8ab8da',{transparent:true,opacity:.8}),0,1.7,0,g);for(let i=0;i<6;i++)mesh(new T.BoxGeometry(.3,.7,.6),M(['#d9485f','#2f6fd6','#ffcf3a','#2f8f5b'][i%4]),-.9+i*.36,2.6-(i%2)*1.3,.15,g)}const gl=glow('#9fe3ff',4);gl.position.y=2;g.add(gl);L.col.push({x:s.x,z:s.z,r:1.3})}
  else if(th==='lava'){if(k%2===0){const pool=new T.Mesh(new T.CircleGeometry(2.2+r()*1.5,24),new T.MeshBasicMaterial({color:'#ff6a1a'}));pool.rotation.x=-Math.PI/2;pool.position.y=.08;g.add(pool);const gl=glow('#ff5a1a',8);gl.position.y=.6;g.add(gl);L.anim.push((dt,t)=>{pool.material.color.setHSL(.06+Math.sin(t*2+k)*.02,1,.5);gl.scale.setScalar(7.5+Math.sin(t*3+k)*.8)});L.col.push({x:s.x,z:s.z,r:2.6})}
   else for(let i=0;i<3;i++){const rk=mesh(new T.DodecahedronGeometry(.8+r()*.9),M('#2a1a16'),(r()-.5)*3,.5,(r()-.5)*3,g);const vn=mesh(new T.BoxGeometry(.12,.9,.12),new T.MeshBasicMaterial({color:'#ff7a2a'}),rk.position.x,.9,rk.position.z+.5,g);vn.rotation.z=r()}}
  else if(th==='sunken'){for(let i=0;i<4;i++){const c=['#ff7ab8','#ff9a5a','#c77dff','#ffcf5a'][Math.floor(r()*4)],h=1+r()*2.5;const cr=mesh(new T.CylinderGeometry(.12,.22,h,5),M(c,{emissive:c,emissiveIntensity:.35}),(r()-.5)*3,h/2,(r()-.5)*3,g);cr.rotation.z=(r()-.5)*.6;mesh(new T.SphereGeometry(.25,6,5),M(c,{emissive:c,emissiveIntensity:.5}),cr.position.x,h,cr.position.z,g)}
   for(let i=0;i<3;i++){const sw=new T.Mesh(new T.PlaneGeometry(.5,3+r()*2),M('#2f9a6a',{side:T.DoubleSide}));sw.position.set((r()-.5)*3,1.6,(r()-.5)*3);g.add(sw);const ph=r()*6;L.anim.push((dt,t)=>{sw.rotation.z=Math.sin(t*1.5+ph)*.25})}
   if(k%3===0){const pd=new T.Mesh(new T.CircleGeometry(2.5,24),new T.MeshStandardMaterial({color:'#3fd6e8',transparent:true,opacity:.55,roughness:.05}));pd.rotation.x=-Math.PI/2;pd.position.y=.06;g.add(pd)}}
  else if(th==='jungle'){if(k%2){const rt=mesh(new T.TorusGeometry(2.4,.45,6,12,Math.PI),M('#6b4a2a'),0,0,0,g);rt.rotation.y=s.ry+Math.PI/2;L.col.push({x:s.x,z:s.z,r:1.2})}
   for(let i=0;i<3;i++){const lf=new T.Mesh(new T.CircleGeometry(1.2+r(),7),M(['#3f9a3a','#5fbf4d','#2f7a2f'][i],{side:T.DoubleSide}));lf.scale.y=.45;lf.position.set((r()-.5)*2.5,.8+r()*1.5,(r()-.5)*2.5);lf.rotation.set(-.9-r()*.4,r()*6,0);g.add(lf)}
   for(let i=0;i<3;i++){const c=['#7af0ff','#c9ff5a','#ff7ab8'][i];const m=mesh(new T.SphereGeometry(.28,8,6,0,6.3,0,1.6),M(c,{emissive:c,emissiveIntensity:1}),(r()-.5)*2.5,.35,(r()-.5)*2.5,g);mesh(new T.CylinderGeometry(.06,.08,.35,5),M('#f4e6cc'),m.position.x,.17,m.position.z,g)}const gl=glow('#b8ff6a',3);gl.position.y=.6;g.add(gl);
   const vn=mesh(new T.CylinderGeometry(.08,.08,7,4),M('#3a7a2a'),(r()-.5)*2,5,(r()-.5)*2,g);vn.rotation.z=(r()-.5)*.3}
  else if(th==='crypt'){if(k%2===0){const cf=mesh(new T.BoxGeometry(1.3,.9,2.8),M('#6b6480'),0,.45,0,g);mesh(new T.BoxGeometry(1.4,.25,2.9),M('#8a82a0'),0,1,0,g);L.col.push({x:s.x,z:s.z,r:1.6})}
   for(let i=0;i<3;i++){const x=(r()-.5)*2.4,z=(r()-.5)*2.4,h=.4+r()*.6;mesh(new T.CylinderGeometry(.12,.12,h,6),M('#f4ecd8'),x,h/2,z,g);const f=glow('#ffcf6b',1.2);f.position.set(x,h+.2,z);g.add(f);L.anim.push((dt,t)=>f.scale.setScalar(1.1+Math.sin(t*11+i+k)*.2))}}
  else if(th==='pagoda'){const P2=PGP[ld.pal];if(k%2===0){mesh(new T.CylinderGeometry(.5,.6,1.6,8),M(P2.trim),0,.8,0,g);const ln=mesh(new T.CylinderGeometry(.45,.45,.9,8),M(P2.body,{emissive:P2.fl,emissiveIntensity:.6}),0,2,0,g);mesh(new T.ConeGeometry(.6,.5,8),M(P2.roof),0,2.7,0,g);const gl=glow(P2.fl,3.5);gl.position.y=2;g.add(gl)}
   else{const tr=mesh(new T.CylinderGeometry(.18,.25,2.2,6),M('#5a3a2a'),0,1.1,0,g);for(let i=0;i<5;i++)mesh(new T.SphereGeometry(.55,8,6),M(['#ffb3d1','#ff8ab8','#ffd1e6'][i%3]),(r()-.5)*1.6,2.3+r()*.6,(r()-.5)*1.6,g)}}
  add(g,s.x,s.z,s.ry,y0)});
 if(th==='lava')parts('#ff8a3a',160,2.2);else if(th==='sunken')parts('#bff6ff',140,1.4);else if(th==='ice')parts('#ffffff',220,-1.2);else if(th==='jungle')parts('#d8ff7a',90,.4);else if(th==='mine')parts('#ffcf8a',60,.15);else if(th==='crypt')parts('#c9a6ff',70,.3);else parts(PGP[ld.pal].fl,100,.5)}
const LANDS=[
 {id:'hub',n:'Звездното селце',i:'✨',c:'#ffcf3a',g:['#5b7a34','#40602a'],sky:['#2a72bd','#a9cbd6'],b:'blue'},
 {id:'geo',sub:'geo',n:'Земята на Компаса',i:'🌍',c:'#1b8a9a',g:['#5c8c38','#39682f'],sky:['#2473c4','#a8d0de'],b:'blue',lake:1,env:'coast',foe:'Сянката на Изгубените карти'},
 {id:'nature',sub:'nature',n:'Зелената гора',i:'🌿',c:'#2f8f5b',g:['#4f7a34','#345a26'],sky:['#6f93a0','#d8c28e'],rich:1,b:'yellow',forest:1,env:'forest',foe:'Сянката на Тъмния лес'},
 {id:'bel',sub:'bel',n:'Долината на перата',i:'📖',c:'#d9485f',g:['#94762f','#6f5524'],sky:['#6a86a8','#e8b98a'],path:'#6e4a2a',b:'red',env:'autumn',foe:'Сянката на Изтритите думи'},
 {id:'math',sub:'math',n:'Числоград',i:'➗',c:'#7b4cc9',g:['#5f5792','#443c70'],sky:['#352f86','#a596cf'],path:'#6d6480',b:'yellow',env:'crystal',foe:'Сянката на Обърканите числа'},
 {id:'hist',sub:'hist',n:'Древните хълмове',i:'🏛️',c:'#a0662a',g:['#c39c5c','#9c7541'],sky:['#4a88b8','#ecd0a0'],path:'#a98450',b:'red',env:'desert',foe:'Сянката на Забравеното минало'},
 {id:'eng',sub:'eng',n:'Островът на думите',i:'🇬🇧',c:'#2f6fd6',g:['#4f8f46','#2f6a40'],sky:['#1f86c8','#a6dbe2'],b:'blue',lake:1,env:'island',foe:'Сянката на Мълчанието'}
];
{const FOE={sunken:'Кралят на раците',jungle:'Кралицата на паяците',ice:'Ледения пазител',mine:'Кристалния голем',crypt:'Царя-скелет',lava:'Магмения великан'};
 LANDS.filter(l=>l.sub).forEach(l=>{const th=DTL[l.id]||'crypt',d=DTH[th];LANDS.push({id:'d_'+l.id,of:l.id,cave:1,th,path:{sunken:'#8fc9c0',jungle:'#7a6a44',ice:'#f4fbff',mine:'#a8865a',crypt:'#8a82a0',lava:'#6a4436'}[th],n:d.n,i:{sunken:'🌊',jungle:'🌿',ice:'❄️',mine:'⛏️',crypt:'⚰️',lava:'🌋'}[th],c:l.c,g:d.g,sky:d.sky,b:'blue',foe:FOE[th]})})}
/* every player has a village of their own: my_<player> */
const MYL={},myLand=w=>{if(MYL[w])return MYL[w];const me=w===api().who(),p=me?null:(window.nkPlayers?.()||[]).find(x=>x.w===w);if(!me&&!p)return undefined;return MYL[w]={id:'my_'+w,my:1,who:w,n:me?'Моето село':'Селото на '+(p.p?.n||'приятел'),i:'🏡',c:'#3f9a5a',g:['#5f8a3a','#43682c'],sky:['#2f7cc8','#b4d6de'],b:'yellow'}};
const land=id=>LANDS.find(l=>l.id===id)||(typeof id==='string'&&id.startsWith('my_')?myLand(id.slice(3)):0)||(typeof id==='string'&&id.startsWith('p_')?pagLand(id.slice(2)):undefined);
const subOf=ld=>ld?.sub||land(ld?.of||'')?.sub||null;
const landLes=ld=>ld.sub?LESS().filter(l=>l.s===ld.sub):[];
const landOf=k=>LANDS.find(ld=>ld.sub&&ld.sub===LESS().find(l=>l.k===k)?.s);
const pct=ld=>{const l=landLes(ld);return l.length?l.filter(ok2).length/l.length:0};
const RANKS=['Ученичка','Чирак на знанието','Пазителка на кристал','Майсторка на земите','Велика магьосница','Архимаг'];
const RANKM=['Ученик','Чирак на знанието','Пазител на кристал','Майстор на земите','Велик магьосник','Архимаг'];
const boy=()=>{const g=ST().g2,x=g.sex||ST().sex;return x?x==='m':g.hero==='classic'||g.hero==='newyear'?g.look?.b==='m':window.nkPeople?.bodyOf?.(g.hero)==='m'};
const rank=()=>ST().g2.final?'Пазител на знанието':(boy()?RANKM:RANKS)[Math.min(RANKS.length-1,Object.keys(ST().g2.saved).length)];

/* ---------- sounds (tiny synth, no files) ---------- */
let AC=null;const snd=(k)=>{if(window.nkSound?.small(k))return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);
 const S={cast:[['triangle',520,1040,.18]],hit:[['square',180,90,.12]],hurt:[['sawtooth',220,110,.2]],coin:[['square',988,1318,.12]],win:[['triangle',523,1046,.5]],step:[['sine',120,90,.04]],open:[['sine',440,660,.15]],no:[['sine',300,200,.2]]}[k];if(!S)return;
 const [w,f1,f2,d]=S[0];o.type=w;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(k==='step'?.03:.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d+.05);o.start(t);o.stop(t+d+.08);
 if(k==='win'){[659,784,1046].forEach((f,i)=>{const o2=AC.createOscillator(),g2=AC.createGain();o2.type='triangle';o2.frequency.value=f;o2.connect(g2);g2.connect(AC.destination);g2.gain.setValueAtTime(.1,t+.12*(i+1));g2.gain.exponentialRampToValueAtTime(.001,t+.12*(i+1)+.4);o2.start(t+.12*(i+1));o2.stop(t+.12*(i+1)+.45)})}
}catch(e){}};

/* ---------- loading three.js, the glTF loader and the models ---------- */
let T=null,LP=null,NL=null,NS=null,LF=null;
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src));document.head.append(s)});
const V='?v=1799060200';
/* what nikol-life.js may use from the game */
let SL=null,BS=null,GI=null,PT=null,EX=null,TC=null,AR=null,RC=null,QZ=null,PZ=null,TR=null,SK=null,BD=null,NW=null,WN=null,NY=null,FT=null,PL=null,FA=null,TE=null;let FN=null,FK=null,PY=null;const LX={nb:()=>nb(),missed:q=>(ST().g2.miss||{})[qk(q)]>0,busy:()=>!!G?.busy||!!G?.battleCam,view:()=>G,boy:()=>boy(),uipic:(t,id)=>UI.pic(t,id),dress:async id=>{const g=ST().g2;nyBody(id);g.hero=id;g.skin=id;g.picked=1;save();await swapHero(id)},has:f=>has(f),relook:()=>applyLook(G.me),any:()=>{const o=[];LANDS.filter(l=>l.sub&&!l.cave&&landLes(l).length).forEach(l=>o.push(...dngPool(l,0).slice(0,12)));return shuffle(o)},pic:id=>itImg(id),toy:id=>TOYS.find(t=>t.id===id)?.n||'',g2:()=>G2(),me:()=>G.me.o,q:()=>G?.q||0,today:()=>today2(),save:()=>save(),live:L=>!!G&&G.L===L,root:()=>G.root,esc,fr:t=>fr(t),plain:t=>{const d=document.createElement('div');d.innerHTML=fr(t).replace(/<\/i><i>/g,'/');return d.textContent},shuffle,label:(a,b,c)=>label(a,b,c),rig:n=>getRig(n),play:(g,k,o)=>play(g,k,o),snd:k=>snd(k),toast:(t,ms)=>toast(t,ms),talk:(...a)=>talk(...a),quiz:o=>kQuiz(o),mark:(q,r)=>markQ(q,r),
 gain:(x,c,pos)=>gain(x,c,new T.Vector3(pos.x,pos.y+2.4,pos.z)),float:(pos,t)=>floatAt(new T.Vector3(pos.x,pos.y,pos.z),t,'#ffe27a'),sparks:(p,c,n,sp)=>sparks(new T.Vector3(p.x,p.y,p.z),c,n,sp),running:()=>G.me.name==='run'||!!G.mountO,swing:()=>play(G.me,'slash',{once:true,ts:1.1}),cheer:()=>{play(G.me,'cheer',{once:true});LF.petJoy(G.pet)},hop:()=>play(G.me,'use',{once:true}),audio:()=>{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume?.();return AC},
 emo(ch,p){const e=emo(ch,1.4);e.position.set(p.x,p.y+2,p.z);G.scene.add(e);const t0=performance.now(),S=G.scene,f=()=>{const k=(performance.now()-t0)/1300;if(k>=1)return S.remove(e);e.position.y=p.y+2+k*1.6;e.material.opacity=1-k;requestAnimationFrame(f)};f()},
 emoS:(ch,z)=>emo(ch,z),glow:(c,z)=>glow(c,z),kit:(n,k)=>kit(n,k),unride:()=>{if(G.mountO){ST().g2.mount=null;mountSet()}},
 pool:L=>{const due=new Set(dueList()),q=dngPool(L.ld,0);if(!q.length)return FN.qs(L.ld.id);return q.filter(x=>due.has(x.k)).concat(q.filter(x=>!due.has(x.k)))},
 hush(on){G.root.classList.toggle('lfHush',on);const t=on?Infinity:performance.now()+4000;G.L.mons.forEach(m=>{m.calm=t})},
 card(o){Object.keys(G.keys).forEach(k=>G.keys[k]=0);G.move=null;const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gKQ" style="--c:${o.c}"><div class="kh"><i>${o.ico}</i><div><b>${esc(o.t)}</b></div></div><div class="lfC">${o.html}</div></div>`;G.root.append(ov);snd('open');const close=()=>{ov.remove();G.busy=null};G.busy={esc:close};o.on(ov.querySelector('.lfC'),close)}};
const libs=()=>LP||(LP=(async()=>{if(!window.THREE)await script('vendor/three.min.js');if(!THREE.GLTFLoader)await script('vendor/GLTFLoader.js'+V);if(!THREE.SkeletonUtils)await script('vendor/SkeletonUtils.js'+V);if(!window.nkLook)await script('nikol-look.js'+V);if(!window.nkScenery)await script('nikol-scenery.js'+V);if(!window.nkAlive)await script('nikol-alive.js'+V);if(!window.nkBeasts)await script('nikol-beasts.js'+V);if(!window.nkBoss)await script('nikol-boss.js'+V);if(!window.nkPeople)await script('nikol-people.js'+V);if(!window.nkLife)await script('nikol-life.js'+V);if(!window.nkFinds)await script('nikol-finds.js'+V);if(!window.nkWorlds)await script('nikol-worlds.js'+V);if(!window.nkFight)await script('nikol-fight.js'+V);if(!window.nkStrike)await script('nikol-strike.js'+V);if(!window.nkTeam)await script('nikol-team.js'+V);if(!window.nkSound)await script('nikol-sound.js'+V);if(!window.nkPlay)await script('nikol-play.js'+V);if(!window.nkCars)await script('nikol-cars.js'+V);if(!window.nkRFx)await script('nikol-racefx.js'+V);if(!window.nkTrack)await script('nikol-track.js'+V);if(!window.nkRace)await script('nikol-race.js'+V);if(!window.nkQuiz)await script('nikol-quiz.js'+V);if(!window.nkParty)await script('nikol-party.js'+V);if(!window.nkHill)await script('nikol-hill.js'+V);if(!window.nkSled)await script('nikol-sled.js'+V);if(!window.nkWinter)await script('nikol-winter.js'+V);if(!window.nkNewYear)await script('nikol-newyear.js'+V);if(!window.nkMap)await script('nikol-map.js'+V);if(!window.nkArena)await script('nikol-arena.js'+V);if(!window.nkPuzzles)await script('nikol-puzzles.js'+V);if(!window.nkTiers)await script('nikol-tiers.js'+V);if(!window.nkSky)await script('nikol-sky.js'+V);if(!window.nkBuild)await script('nikol-build.js'+V);if(!window.nkGiant)await script('nikol-giant.js'+V);if(!window.nkPets)await script('nikol-pets.js'+V);if(!window.nkTeach)await script('nikol-teach.js'+V);if(!window.nkFolk)await script('nikol-folk.js'+V);if(!window.nkExam)await script('nikol-exam.js'+V);if(!window.nkUi)await script('nikol-ui.js'+V);UI=window.nkUi.init();T=window.THREE;NL=window.nkLook.init(T);NS=window.nkScenery.init(T,NL);window.nkAlive.init(T);window.nkBeasts.init(T);LF=window.nkLife.init(T,LX);FN=window.nkFinds.init(T,LX,LF);FK=window.nkFolk.init(T,Object.assign({},LX,{view:()=>G,life:()=>LF.D(),known:k=>LESS().some(l=>l.k===k&&ok2(l)),weak:()=>TC?TC.weak().map(w=>w.k):[],has:k=>!!TC&&!!TC._.E[k.split('|')[0]]?.[+k.split('|')[1]],show:k=>TC.open(k,{back:'‹ Обратно'}),miss:k=>{const q=TC?._.qs(k)[0];if(q)TC.mark(Object.assign({},q,{again:1}),false)},say:t=>VOX.say(t),hush:()=>VOX.stop(),gain:(x,t,p)=>gain(x,t,p),calm,float:(...a)=>floatAt(...a),sparks:(...a)=>sparks(...a)}));WN=window.nkWinter.init(T,LX);NY=window.nkNewYear.init(T,LX);window.nkSound?.init(Object.assign({},LX,{alive:()=>!!G?.L}));PL=window.nkPlay.init(T,Object.assign({},LX,{cam:()=>G.cam,scene:()=>G?.scene,busy:()=>!!G?.busy,alive:()=>!!G?.L,battle:()=>!!G?.battleCam,room:()=>!!G?.room,mount:()=>!!G?.mountO,car:()=>driving(),moving:()=>G?.mvN||0,yaw:()=>G.yaw,act:k=>play(G.me,k,{once:true}),boom:(p,c,b)=>boom(p,c,b),shock:(p,c,b)=>shock(p,c,b),spark:(p,c,n,v)=>sparks(p,c,n,v),float:(...a)=>floatAt(...a),shake:v=>{G.shake=Math.max(G.shake||0,v)},boy:()=>boy(),lvl:()=>lvl(),goal:()=>goal(true),say:t=>{if(ST().g2.voice)VOX.say(t)},land:()=>G.L.id,mons:()=>G.L.mons,others:()=>[...(G?.others||[])].map(([k,o])=>({k,r:o.r})),meR:()=>G.me,flex:()=>flex(1),push:(a,d)=>{G.kb={x:Math.sin(a)*d,z:Math.cos(a)*d,t:.22}},emit:d=>{try{RM?.emit?.('g2hit',d)?.catch?.(()=>{})}catch(e){}}}));FT=window.nkFight.init(T,Object.assign({},LX,{cam:()=>G.cam,scene:()=>G.scene,busy:()=>G?.busy,on:()=>!!G?.battleCam,H:(x,z)=>G.L.H(x,z),calm,act:k=>play(G.me,k,{once:true}),boom:(p,c,b)=>boom(p,c,b),shock:(p,c,b)=>shock(p,c,b),spark:(p,c,n,v)=>sparks(p,c,n,v),shake:v=>{G.shake=Math.max(G.shake||0,v)}}));FA=window.nkStrike.init(T,{me:()=>G.me.o,root:()=>G?.root,scene:()=>G.scene,cam:()=>G.cam,on:()=>!!G?.battleCam,H:(x,z)=>G.L.H(x,z),calm,anim:(k,o)=>play(G.me,k,o),flinch:m=>play(m.g,'hit',{once:true}),die:m=>{m.dying=1;play(m.g,'die',{once:true,hold:true})},shake:v=>{G.shake=Math.max(G.shake||0,v)},shaking:()=>G.shake||0,shock:(p,c,b)=>shock(p,c,b),light:(p,c)=>fxLight(p,c,4,350),flash:c=>screenFlash(c),lift:h=>{G.jy=h;G.vy=0}});TE=window.nkTeam.init(T,Object.assign({},LX,{FA,calm,root:()=>G?.root,other:k=>G?.others?.get(k),all:()=>[...(G?.others?.values()||[])],here:k=>(RM?.peers?.()||[]).some(p=>p.peer===k),float:(p,t,c,k)=>floatAt(p,t,c,k),spark:(p,c,n,v)=>sparks(p,c,n,v),sig:(sp,o,m)=>sigFx(sp,o,m)}));BS=window.nkBoss.init(T,{view:()=>G,root:()=>G?.root,scene:()=>G.scene,me:()=>G.me.o,H:(x,z)=>G.L.H(x,z),q:()=>G?.q||0,calm,land:()=>G?.L,battle:()=>G?.battleCam?.m,free:()=>!G.busy&&!G.room&&!G.battleCam,things:()=>G.L.group.children,busy:b=>{G.busy=b},seen:()=>!!ST().g2.bsSeen?.[G.L.id],sawIt:()=>{const g=ST().g2;(g.bsSeen=g.bsSeen||{})[G.L.id]=1;save()},face:m=>{G.me.o.rotation.y=Math.atan2(m.g.o.position.x-G.me.o.position.x,m.g.o.position.z-G.me.o.position.z);play(G.me,'idle')},camFrom:()=>{if(G?.cam)G.camP?.copy(G.cam.position)},shake:v=>{G.shake=Math.max(G.shake||0,v)},shaking:()=>Math.max(0,G.shake||0),expo:k=>{const P=G?.post;if(!P)return;if(k===1){if(P.ex0!=null)P.ex=P.ex0;P.ex0=null;return}if(P.ex0==null)P.ex0=P.ex;P.ex=P.ex0*k},shock:(p,c,b)=>shock(p,c,b),spark:(p,c,n,v)=>sparks(p,c,n,v)});GI=window.nkGiant.init(T,Object.assign({},LX,{view:()=>G,lin:c=>new T.Color(c).convertSRGBToLinear(),week:()=>weekId(),players:()=>window.nkPlayers?.()||[],runes:()=>allRunes(),mon:(...a)=>spawnMon(...a),remove:m=>remove(m),gain:(x,t)=>gain(x,t),level:()=>tier()+5,questions:()=>{const m=G2().miss||{},q=qpool(null,60);return q.filter(x=>m[qk(x)]>0).concat(q.filter(x=>!(m[qk(x)]>0)))},battle:o=>battle(o),chest:()=>hubChest(1)}));PT=window.nkPets.init(T,Object.assign({},LX,{view:()=>G,lin:c=>new T.Color(c).convertSRGBToLinear(),glow:(c,z)=>glow(c,z),remake:()=>petSet(),hud:()=>hud(),mats:()=>LF.D().mat,uipic:(t,id)=>UI.pic(t,id),guest:()=>{const v=SK?._vis?.();if(!v||v.bye||v.L!==G.L)return null;const x=SK.VIS[v.k];return {n:x.n,i:x.i,p:v.o.position}},dir:(x,z)=>['на север','на североизток','на изток','на югоизток','на юг','на югозапад','на запад','на северозапад'][(Math.round(Math.atan2(x,-z)/(Math.PI/4))+8)%8]}),LF);TC=window.nkTeach.init(Object.assign({},LX,{view:()=>G,add:addDays,les:k=>LESS().find(l=>l.k===k)?.n||'',right:()=>PT?.right(),say:t=>VOX.say(t),hush:()=>VOX.stop(),gain:(x,t)=>gain(x,t),card:(q,el,cb)=>{const p=G?.L?.pw;return qCard(q,el,r=>{if(G?.L)G.L.pw=p;cb(r)})}}));EX=window.nkExam.init(Object.assign({},LX,{view:()=>G,add:addDays,left:d=>daysTo(d),qof:k=>qOf(k),hush:()=>VOX.stop(),gain:(x,t)=>gain(x,t),card:(q,el,cb)=>qCard(q,el,cb)}));BD=window.nkBuild.init(T,Object.assign({},LX,{mats:()=>LF.D().mat,who:()=>api().who(),save2:w=>(window.nkPlayers?.()||[]).find(x=>x.w===w)?.S,kit:(n,k)=>kit(n,k),glow:(c,s)=>glow(c,s),busy:()=>!!G?.busy,air:()=>G.jy||0,land:()=>G.L,emit:d=>{try{RM?.emit?.('g2bld',d)}catch(e){}},unride:()=>{if(G.mountO){ST().g2.mount=null;mountSet()}}}));SK=window.nkSky.init(T,Object.assign({},LX,{view:()=>G,sun:()=>SUN(),glow:(c,s)=>glow(c,s),busy:()=>!!G?.busy,battle:()=>!!G?.battleCam}));TR=window.nkTiers.init(T,{g2:()=>{const g=G2();g.eq=g.eq||{w:'w0',a:'a0'};g.own=g.own||{w0:1,a0:1};return g},toyR:id=>TOYS.find(x=>x.id===id)?.r||'c',heroP:id=>HEROES.find(x=>x.id===id)?.p||0,wearP:kv=>{const [k,v]=kv.split(':');return WEAR[k]?.find(x=>x[0]===v)?.[3]||0},itemN:id=>itemN(id)});PZ=window.nkPuzzles.init(T,Object.assign({},LX,{geomap:()=>GEOMAP,ready:L=>landLes(L.ld).some(ok2)}));window.nkTrack.init(T,NL);RC=window.nkRace.init(T,Object.assign({},LX,{G:()=>G,others:()=>others(),myKey:()=>myKey(),name:()=>api().prof?.()?.n||'',myCar:()=>myCar(),myCars:()=>myCars(),emit:d=>{try{RM?.emit?.('g2race',PY?PY.out(d):d)?.catch?.(()=>{})}catch(e){}},pool:()=>qpool(null,20),qCard:(q,el,cb)=>qCard(q,el,cb),gain:(...a)=>gain(...a),hud:()=>hud(),draw:(sc,cam,sun,ex,sat)=>{const P=G.post,a=P?.ex,b=P?.sat;if(P){P.ex=ex;P.sat=sat}draw3(sc,cam,sun);if(P){P.ex=a;P.sat=b}}}));PY=PY||window.nkParty.init({G:()=>G,others:()=>others(),myKey:()=>myKey(),who:()=>api().who?.()||'',name:()=>api().prof?.()?.n||'',esc,snd:k=>snd(k),toast:(t,ms)=>toast(t,ms),emit:(k,d)=>{try{RM?.emit?.(k,d)?.catch?.(()=>{})}catch(e){}},land:id=>land(id),locked:ld=>!!ld.cave&&landMastered(land(ld.of))<1,travel:id=>travel(id),goPeer:k=>goPeer(k),joinFight:f=>joinFight(f),noPull:f=>noPull(f),nb:()=>nb(),start:g=>g==='fight'?partyFight():g==='quiz'?QZ.host():g==='sled'?SL.host():RC.host?RC.host():RC.menu(),redraw:()=>onlineBar()});QZ=window.nkQuiz.init(T,Object.assign({},LX,{G:()=>G,others:()=>others(),myKey:()=>myKey(),name:()=>api().prof?.()?.n||'',emit:d=>{try{RM?.emit?.('g2quiz',PY?PY.out(d):d)?.catch?.(()=>{})}catch(e){}},free:()=>!G.battleCam&&!RC.on()&&!RC._lb()&&!AR.on(),lessons:()=>LESS().map(l=>({k:l.k,s:l.s,n:l.n,on:!!api().S().log?.[l.k]})),qof:k=>qOf(k),qk:q=>qk(q),calm,rigOf:k=>rigOf(k),say:t=>VOX.say(t,/[а-яА-Я]/.test(t)?'bg':'en'),hush:()=>VOX.stop(),gain:(...a)=>gain(...a),hud:()=>hud(),draw:(sc,cam,sun,ex,sat)=>{const P=G.post,a=P?.ex,b=P?.sat;if(P){P.ex=ex;P.sat=sat}draw3(sc,cam,sun);if(P){P.ex=a;P.sat=b}}}));
 window.nkHill.init(T,NL);SL=window.nkSled.init(T,Object.assign({},LX,{G:()=>G,others:()=>others(),myKey:()=>myKey(),racing:()=>!!(RC?.on()||QZ?.on()),name:()=>api().prof?.()?.n||'',emit:d=>{try{RM?.emit?.('g2sled',PY?PY.out(d):d)?.catch?.(()=>{})}catch(e){}},pool:(s,n)=>qpool(s||null,n),mix:l=>TC.mix(l),teach:(q,el)=>TC.wrong(q,el,{quiet:1}),subs:()=>LANDS.filter(l=>l.sub&&!l.cave&&landLes(l).some(x=>api().S().log?.[x.k])).map(l=>({k:l.sub,i:l.i,n:{geo:'География',nature:'Природа',bel:'Български',math:'Математика',hist:'История',eng:'Английски'}[l.sub]||l.n})),say:t=>VOX.say(t),hush:()=>VOX.stop(),hud:()=>hud(),play:(g,k,o)=>play(g,k,o),gain:(...a)=>gain(...a),draw:(sc,cam,sun,ex,sat)=>{const P=G.post,a=P?.ex,b=P?.sat;if(P){P.ex=ex;P.sat=sat}draw3(sc,cam,sun);if(P){P.ex=a;P.sat=b}},
  /* the rider: me, or a friend the way the village shows them */
  hero:async k=>{const a=k?others().find(p=>p.peer===k)?.presence.atlas||{}:null,h=a?(HEROES.some(x=>x.id===a.hero)?a.hero:'mage'):ST().g2.hero,lk=Object.assign({},a?cleanLook(a.lk):look(),{wt:0}),r=await getRig(h,wearSt(h,a?cleanWear(a.wr):undefined),lk);applyLook(r,lk,h);return r}}));AR=window.nkArena.init(T,Object.assign({},LX,{G:()=>G,others:()=>others(),myKey:()=>myKey(),name:()=>api().prof?.()?.n||'',emit:d=>{try{RM?.emit?.('g2duel',d)?.catch?.(()=>{})}catch(e){}},travel:id=>travel(id),circOn:(...a)=>circOn(...a),circOff:()=>circOff(),hud:()=>hud(),calm,pool:()=>qpool(null,80),qCard:(q,el,cb)=>qCard(q,el,cb),aim:(...a)=>FT.aim(...a),boom:(p,c,b)=>boom(p,c,b),float:(...a)=>floatAt(...a),confetti:p=>sparks(p.clone().setY(p.y+2),'#ffd65a',46,9),gain:(...a)=>gain(...a),fx:(id,from,to)=>{const sp=SPELLS.find(x=>x.id===id)||SPELLS[0];castCircle(from,sp.c,1.1);fxLight(from.position.clone().add(new T.Vector3(0,2,0)),sp.c,2,700);sigFx(sp,from,{g:to,s:1})}}));MAP=window.nkMap.init(T,MX);NW=window.nkWorlds.init(T,NL,NS,{pos:()=>G?.me?.o?.position});window.nkPeople.init(T,getBuf);return T})().catch(e=>{LP=null;throw e}));
const GL={};let loader=null;
/* the game pack: the models are kept in the browser's cache, so the next start is instant and smooth */
const PV='?p=1';/* bump only when the models change */const PACK='atlas-g2-pack'+PV;const hasCache=()=>typeof caches!=='undefined';
async function packed(url){if(!hasCache())return false;try{const c=await caches.open(PACK);return !!(await c.match(url+PV))}catch(_){return false}}
async function getBuf(url){if(hasCache()){try{const c=await caches.open(PACK);let r=await c.match(url+PV);if(!r){const f=await fetch(url+PV);if(!f.ok)throw new Error(url);await c.put(url+PV,f.clone());r=f}return await r.arrayBuffer()}catch(e){}}const f=await fetch(url+PV);if(!f.ok)throw new Error(url);return f.arrayBuffer()}
const glb=(url)=>GL[url]||(GL[url]=(async()=>{const buf=await getBuf(url);loader=loader||new T.GLTFLoader();return await new Promise((ok,no)=>loader.parse(buf,'',ok,no))})().catch(e=>{delete GL[url];throw e}));
const PACKFILES=()=>['assets/world/world.glb',...CHARS.map(n=>'assets/chars/'+n+'.glb'),...['body_f.glb','body_m.glb','eye.jpg','hair1.jpg','hair2.jpg','moves.glb','peasant.jpg','peasant_n.jpg','ranger.jpg','ranger_n.jpg','skin_f.jpg','skin_fn.jpg','skin_m.jpg','skin_mn.jpg'].map(n=>'assets/people/'+n)];
async function packReady(){if(!hasCache())return true;for(const u of PACKFILES())if(!await packed(u))return false;return true}
function cleanPacks(){if(!hasCache())return;caches.keys().then(ks=>ks.forEach(k=>{if(k.startsWith('atlas-g2-pack')&&k!==PACK)caches.delete(k)})).catch(()=>{})}
const CHARS=[];
let KIT=null,CN=null;
async function loadAll(onp){await libs();if(!window.nkCine)await script('nikol-cinema.js'+V);CN=window.nkCine.init(T,{g:()=>G,NL});let done=0;const all=['world',...CHARS,'people'];const tick=()=>onp?.(++done/all.length);
 const w=glb('assets/world/world.glb').then(g=>{tick();return g});
 const c=CHARS.map(n=>glb('assets/chars/'+n+'.glb').then(g=>{tick();return g}));
 const [wg]=await Promise.all([w,...c,window.nkPeople.load().then(tick)]);
 if(!KIT){KIT={};{const ms=new Set();wg.scene.traverse(m=>{if(m.isMesh&&m.material.map)ms.add(m.material)});ms.forEach(m=>NL.kitMat(m))}wg.scene.children.forEach(n=>{const b=new T.Box3().setFromObject(n),s=new T.Vector3();b.getSize(s);KIT[n.name]={n,r:Math.max(s.x,s.z)/2,h:s.y}})}
}

/* ---------- the game ---------- */
let G=null;
const HX={idle:'Idle',walk:'Walking_A',run:'Running_A',cast:'Spellcast_Shoot',jump:'Jump_Full_Short',hit:'Hit_A',die:'Death_A',cheer:'Cheer',use:'Interact'};
const SX={idle:'Idle_Combat',walk:'Walking_D_Skeletons',run:'Running_C',cast:'1H_Melee_Attack_Chop',hit:'Hit_A',die:'Death_C_Skeletons',spawn:'Spawn_Ground_Skeletons',cheer:'Taunt'};
function rig(name,scale=1){const gl=GL['assets/chars/'+name+'.glb'];return gl.then?null:null}
const RIGS={};
/* ---------- creatures built from simple shapes: each kind has its own body, walk and trick ---------- */
const CRE={cr_slime:{nm:'Слуз',tr:'split',c:'#6fd36a'},cr_bat:{nm:'Нощен прилеп',tr:'drain',c:'#5a4a7a'},cr_golem:{nm:'Каменен голем',tr:'shield',c:'#8a8f99'},cr_mush:{nm:'Гъбеносец',tr:'heal',c:'#e0453a'},cr_spider:{nm:'Пещерен паяк',tr:'drain',c:'#4a3a5a'},cr_wisp:{nm:'Блуждаещ дух',tr:'heal',c:'#8fe8ff'},cr_crab:{nm:'Бронирован рак',tr:'shield',c:'#ff7a4a'},cr_dragon:{nm:'Драконче',c:'#4fc3a1'},cr_treant:{nm:'Горски исполин',c:'#4a3a2c'}};
const TRICK={shield:'🛡️ Щит: първият ти верен отговор само чупи щита',split:'💧 Делене: щом падне, става пак с половин живот',heal:'🍀 Лечител: при грешка си връща 1 живот',drain:'🌀 Крадец: при грешка ти взима 1 ✨ аура'};
const creBase=t=>String(t||'').split(':')[0];
const CBOOK=['cr_slime','cr_bat','cr_mush','cr_spider','cr_wisp','cr_crab','cr_golem','skeleton_minion','skeleton_rogue','skeleton_mage','skeleton_warrior'];
const CICO={cr_slime:'🟢',cr_bat:'🦇',cr_golem:'🗿',cr_mush:'🍄',cr_spider:'🕷️',cr_wisp:'👻',cr_crab:'🦀',skeleton_minion:'💀',skeleton_rogue:'🗡️',skeleton_mage:'🔮',skeleton_warrior:'⚔️'};
const CNM=k=>CRE[k]?.nm||({skeleton_minion:'Скелет-слуга',skeleton_rogue:'Скелет-крадец',skeleton_mage:'Скелет-магьосник',skeleton_warrior:'Скелет-воин'})[k]||'Същество';
function befriend(m){const k=creBase(m.type);if(!CBOOK.includes(k))return '';const g=ST().g2;g.cre=g.cre||{};const had=g.cre[k]||0;if(had&&Math.random()<.5)return '';g.cre[k]=had+1;if(!g.buddy)g.buddy=k;save();setTimeout(()=>{snd('win');toast(`🤝 ${esc(CNM(k))} иска да ти е приятел!<div style="font-size:14px;font-weight:600">${had?'Още един в отбора!':'Нова страница в Книгата → 🐾 Приятели.'}</div>`,3600)},900);return had?` · 🤝 Още един ${CNM(k)} се присъедини!`:` · 🤝 ${CNM(k)} стана твой приятел! Помага ти в битките.`}
function creature(name){const [k,cc]=name.split(':'),def=CRE[k]||CRE.cr_slime,c=cc||def.c,o=new T.Group(),b=new T.Group();o.add(b);
 /* the bodies are sculpted in nikol-beasts.js */
 const anim=window.nkBeasts.build(k in CRE?k:'cr_slime',c,b); if(k==='cr_wisp'){const gl=glow(c,4);gl.position.y=1.5;b.add(gl)}
 const r={o,acts:{},M:{},cur:null,name:'',lock:0,cre:k,t:Math.random()*9,act:'',at:0,mvT:0};
 r.proc=(a,once)=>{if(!once&&(a==='walk'||a==='run'||a==='idle')){r.mv=a!=='idle';return}r.act=a;r.at=0};
 r.mx={update(dt){r.t+=dt;r.at+=dt;b.position.y=0;anim(r.t,r.mv,r.fly);const a=r.act,u=r.at;b.rotation.x=0;
  if(a==='cast'){const k2=Math.sin(Math.min(1,u/.5)*Math.PI);b.position.z=k2*.9;b.rotation.x=k2*.25;if(u>.6)r.act=''}
  else if(a==='hit'){b.position.z=-Math.sin(Math.min(1,u/.35)*Math.PI)*.5;b.rotation.x=-Math.sin(Math.min(1,u/.35)*Math.PI)*.3;if(u>.4)r.act=''}
  else if(a==='die'){const k2=Math.min(1,u/.8);b.rotation.x=-k2*1.4;o.children[0].scale.multiplyScalar(1-dt*.9);b.position.y=-k2*.4}
  else if(a==='spawn'){const k2=Math.min(1,u/.5);b.scale.setScalar(Math.max(.05,k2<1?k2*1.15:1));if(u>.55)r.act=''}
  else if(a==='cheer'){b.position.y+=Math.abs(Math.sin(u*7))*.5;if(u>1.4)r.act=''}
  else b.position.z=0}};
 return window.nkAlive.beast(r,b)}
/* more human proportions: smaller head, longer legs, arms and body (bones and clips stretched once per model) */
const HSF={lowerlegl:1.75,lowerlegr:1.75,footl:1.75,footr:1.75,chest:1.28,lowerarml:1.32,lowerarmr:1.32,wristl:1.32,wristr:1.32},HHEAD=.62,HSEG={upperlegl:'lowerlegl',upperlegr:'lowerlegr',lowerlegl:'footl',lowerlegr:'footr',upperarml:'lowerarml',upperarmr:'lowerarmr',lowerarml:'wristl',lowerarmr:'wristr'};
function humanize(o,gl){let dh=0;o.traverse(b=>{if(b.isBone&&(b.name==='lowerlegl'||b.name==='footl'))dh+=b.position.y*(HSF[b.name]-1)});if(!dh)return;
 gl._hum=gl._hum||dh;for(const c of gl.animations){if(c._hum)continue;c._hum=1;for(const t of c.tracks){const i=t.name.lastIndexOf('.'),bn=t.name.slice(0,i),pr=t.name.slice(i+1);if(!((pr==='position'&&(HSF[bn]||bn==='hips'))||(pr==='scale'&&bn==='head')))continue;const v=t.values=t.values.slice();
  if(pr==='position'&&HSF[bn]){for(let k=0;k<v.length;k++)v[k]*=HSF[bn]}else if(pr==='position'&&bn==='hips'){for(let k=1;k<v.length;k+=3)v[k]+=gl._hum}else if(pr==='scale'&&bn==='head'){for(let k=0;k<v.length;k++)v[k]*=HHEAD}}}
 o.traverse(b=>{if(!b.isBone)return;if(HSF[b.name])b.position.multiplyScalar(HSF[b.name]);else if(b.name==='hips')b.position.y+=gl._hum;else if(b.name==='head')b.scale.multiplyScalar(HHEAD);const sg=HSEG[b.name];if(sg)for(const c of b.children)if(!c.isBone){c.position.y*=HSF[sg];c.scale.y*=HSF[sg]}})}
/* people come from nikol-people.js; monsters and the Million Table's heroes use the older models */
async function getRig(name,wst,lk){if(String(name).startsWith('cr_'))return creature(name);if(window.nkPeople?.has(name))return window.nkPeople.rig(name,wst,lk);return oldRig(name,wst)}
async function oldRig(name,wst){const h=HEROES.find(x=>x.id===name),file=h?.base||name;const gl=await glb('assets/chars/'+file+'.glb');const o=T.SkeletonUtils.clone(gl.scene);
 o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false}});
 if(h)o.traverse(m=>{if(h.hide.includes(m.name))m.visible=false});const st0=wst||STYLE[name];if(wst)o.traverse(m=>{if(wst.showCape&&/_Cape$/.test(m.name))m.visible=true;if(wst.noCape&&/_Cape$/.test(m.name))m.visible=false;if(wst.noHat&&['Mage_Hat','Knight_Helmet','Barbarian_Hat'].includes(m.name))m.visible=false});if(st0)dressUp(o,st0);
 humanize(o,gl);const mx=new T.AnimationMixer(o),acts={};gl.animations.forEach(c=>acts[c.name]=mx.clipAction(c));
 const M=name.startsWith('skeleton')?SX:HX;return {o,mx,acts,M,cur:null,name:'',lock:0}}
/* hero looks made from the base models: recoloured clothes, dresses, crowns, hair and wings */
const STYLE={
 princess:{hue:335,gown:1,skirt:['#f3a3bd','#f6b2c8','#f7b8cc'],short:1,tulle:'#ffadc6',bows:'#ee8fae',pearls:1,updo:1,crown:'#ffd24a',hair:'#1d1517'},
 fairy:{hue:140,skirt:['#7fdc8f','#b6f0a8','#fff6c9'],short:1,flowers:1,wings:1,hair:'#8a4b2a'},
 icequeen:{hue:200,skirt:['#8fd3ff','#d9f1ff','#ffffff'],crown:'#dff4ff',ice:1,hair:'#f4f8ff'},
 classic:{},
 ninja:{dark:1},
 witch:{dark:1,extra:'witch'},
 shadowknight:{dark:1,tint:'#4a4466'},
 rosequeen:{hue:350,gown:1,long:1,skirt:['#e8505b','#f07a82','#ffd6d9'],tulle:'#ffc2c7',bows:'#c0303c',crown:'#ffd24a',pearls:1},
 ballstar:{hue:330,gown:1,skirt:['#f8a6cd','#fbc0db','#ffd3e6'],short:1,pearls:1,hair:'#c9974f'},
 barbarian:{viking:1}
};
const TEXC={};
function recolor(map,st){const key=st.dark?'dark':st.hue;if(TEXC[key])return TEXC[key];const im=map.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,cv.width,cv.height),a=d.data;
 const hsl2=(h,sa,l)=>{const q=l<.5?l*(1+sa):l+sa-l*sa,pp=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?pp+(q-pp)*6*t:t<.5?q:t<2/3?pp+(q-pp)*(2/3-t)*6:pp};return [f(h+1/3)*255,f(h)*255,f(h-1/3)*255]};
 for(let i=0;i<a.length;i+=4){const r=a[i]/255,g=a[i+1]/255,b=a[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dd=mx-mn;if(dd<.12)continue;const sa=dd/(1-Math.abs(2*l-1));let h=mx===r?((g-b)/dd)%6:mx===g?(b-r)/dd+2:(r-g)/dd+4;h*=60;if(h<0)h+=360;
  let out=null;if(st.dark){if(h<8||h>50)out=hsl2(230/360,.35,Math.max(.08,l*.32))}else if(h>200&&h<320)out=hsl2(st.hue/360,Math.min(1,sa*.9+.1),Math.min(.86,l*1.35+.18));
  if(out){a[i]=out[0];a[i+1]=out[1];a[i+2]=out[2]}}
 x.putImageData(d,0,0);const t=new T.CanvasTexture(cv);t.flipY=map.flipY;t.encoding=map.encoding;t.wrapS=map.wrapS;t.wrapT=map.wrapT;return TEXC[key]=t}
const LC=c=>new T.Color(c).convertSRGBToLinear();
/* the viking: horned helmet, big beard, fur mantle, dark cape and a silver buckle */
function outfit(o,st,get,wp){const M=(c,r=.75,m=0)=>new T.MeshStandardMaterial({color:LC(c),roughness:r,metalness:m}),put=(mesh,bone,pos)=>{mesh.castShadow=true;mesh.position.copy(pos);o.add(mesh);const b=get(bone);if(b)b.attach(mesh)},V=(x,y,z)=>new T.Vector3(x,y,z);
 const cyl=(r1,r2,h,mat,seg=20)=>new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg),mat);
 const tc=st.tc||({tee:'#ffffff',hoodie:'#7b6fd6',stripes:'#e8505b',jacket:'#3a6fd8',armor:'#9aa6ad'})[st.top]||'#fff';
 if(st.top){const mat=st.top==='armor'?M('#a7b2b9',.35,.8):M(tc,st.top==='jacket'?.5:.8),long=st.top!=='tee',h=st.top==='hoodie'||st.top==='armor'?.74:.66;
  const body=cyl(.37,.4,h,mat,24);put(body,'chest',V(0,1.13-h/2,0));
  const col=new T.Mesh(new T.TorusGeometry(.2,.045,8,24),M(st.top==='jacket'?'#2a2340':tc));col.rotation.x=Math.PI/2;put(col,'chest',V(0,1.14,0));
  for(const sx of[1,-1]){const sl=cyl(.13,.12,long?.5:.2,mat,14);sl.rotation.z=Math.PI/2;put(sl,sx>0?'upperarml':'upperarmr',V(sx*(long?.47:.32),1.11,0))
   if(long){const cf=new T.Mesh(new T.TorusGeometry(.12,.03,6,16),M(st.top==='stripes'?'#ffffff':'#2a2340'));cf.rotation.y=Math.PI/2;put(cf,sx>0?'lowerarml':'lowerarmr',V(sx*.71,1.11,0))}}
  if(st.top==='stripes')for(let i=0;i<3;i++){const r=new T.Mesh(new T.CylinderGeometry(.385+i*.008,.39+i*.008,.07,24,1,true),M('#ffffff'));put(r,'chest',V(0,.62+i*.17,0))}
  if(st.top==='hoodie'){const hd=new T.Mesh(new T.SphereGeometry(.34,16,10,0,Math.PI*2,0,Math.PI*.5),mat);hd.scale.set(1.15,.55,.8);hd.rotation.x=-Math.PI/2.4;put(hd,'chest',V(0,1.16,-.3));const pk=new T.Mesh(new T.BoxGeometry(.4,.14,.04),M('#2a2340',.9));put(pk,'chest',V(0,.6,.39))}
  if(st.top==='jacket'){const zp=new T.Mesh(new T.BoxGeometry(.04,h,.03),M('#e6e6e6',.3,.6));put(zp,'chest',V(0,1.13-h/2,.4));for(const sx of[1,-1]){const pc=new T.Mesh(new T.BoxGeometry(.14,.1,.03),M('#2a2340'));put(pc,'chest',V(sx*.18,.62,.39))}}
  if(st.top==='armor'){for(const sx of[1,-1]){const pd=new T.Mesh(new T.SphereGeometry(.2,12,8,0,Math.PI*2,0,Math.PI*.5),M('#c9d2d8',.3,.85));pd.rotation.z=-sx*.5;put(pd,sx>0?'upperarml':'upperarmr',V(sx*.3,1.16,0))}const em=new T.Mesh(new T.CircleGeometry(.1,16),M('#ffd24a',.3,.6));put(em,'chest',V(0,.9,.41))}}
 if(st.bot){const bc=({jeans:'#3c5f9a',shorts:'#c98a3a',skirt:st.tc||'#e86aa0',leggings:'#3a2f6b',knight:'#6f7b82'})[st.bot],mat=st.bot==='knight'?M(bc,.35,.75):M(bc,.85);
  if(st.bot==='skirt'){const sk=new T.Mesh(new T.CylinderGeometry(.38,.56,.3,26,1,true),Object.assign(M(bc,.6),{side:T.DoubleSide}));put(sk,'hips',V(0,.43,0))}
  else for(const sx of[1,-1]){const L=sx>0?'l':'r';const up=cyl(.14,.13,.27,mat,14);put(up,'upperleg'+L,V(sx*.17,.42,0));
   if(st.bot!=='shorts'){const lo=cyl(.125,.115,.2,mat,14);put(lo,'lowerleg'+L,V(sx*.17,.21,0))}
   if(st.bot==='leggings')for(let i=0;i<3;i++){const t=new T.Mesh(new T.OctahedronGeometry(.03),M('#ffd24a',.4,.3));put(t,i<2?'upperleg'+L:'lowerleg'+L,V(sx*.17+(i-1)*.04,.45-i*.12,.13))}
   if(st.bot==='knight'){const kn=new T.Mesh(new T.SphereGeometry(.09,10,8),M('#c9d2d8',.3,.85));put(kn,'lowerleg'+L,V(sx*.17,.3,.1))}}
  if(st.bot!=='skirt'){const wb=cyl(.33,.33,.07,M(st.bot==='jeans'?'#5a3a1a':bc),22);put(wb,'hips',V(0,.55,0))}}
 if(st.shoe){const sc=({sneak:'#ffffff',boots:'#6b4a2a',gold:'#ffd24a',magic:'#7ad7ff'})[st.shoe],shiny=st.shoe==='gold'||st.shoe==='magic';
  for(const sx of[1,-1]){const L=sx>0?'l':'r';const sh=new T.Mesh(new T.BoxGeometry(.2,.12,.32),M(sc,shiny?.3:.7,shiny?.6:0));put(sh,'foot'+L,V(sx*.17,.06,.04));
   const so=new T.Mesh(new T.BoxGeometry(.21,.04,.33),M(st.shoe==='sneak'?'#e8505b':'#2a1a10'));put(so,'foot'+L,V(sx*.17,.01,.04));
   if(st.shoe!=='sneak'){const sf=cyl(.12,.12,.2,M(sc,shiny?.3:.7,shiny?.6:0),14);put(sf,'foot'+L,V(sx*.17,.18,-.01))}
   if(st.shoe==='magic'){const gl=new T.Mesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:LC('#ffffff')}));put(gl,'foot'+L,V(sx*.17,.1,.21))}}}}
function viking(o,st,{head,chest,hips,wp}){const hd=wp('head'),ch=wp('chest'),hp=wp('hips');const M=(c,r=.6,m=0)=>new T.MeshStandardMaterial({color:LC(c),roughness:r,metalness:m,side:T.DoubleSide});
 const steel=M('#6f7b82',.35,.75),bone=M('#e2d2ad',.6),boneTip=M('#6b4a2a',.7),beard=M('#b48a52',.9),beard2=M('#8a6636',.95),fur=M('#7a5a34',1),fur2=M('#a5824f',1),cape=M('#22262c',.85),silver=M('#cfd6dc',.25,.85),hg=new T.Group();
 const cap=new T.Mesh(new T.SphereGeometry(.55,22,14,0,Math.PI*2,0,Math.PI*.52),steel);cap.position.y=.52;cap.scale.set(1.04,.95,1.04);hg.add(cap);
 const rim=new T.Mesh(new T.TorusGeometry(.56,.05,8,32),steel);rim.rotation.x=Math.PI/2;rim.position.y=.55;hg.add(rim);
 const ridge=new T.Mesh(new T.BoxGeometry(.07,.06,1.08),steel);ridge.position.y=1.02;ridge.rotation.x=0;hg.add(ridge);
 const nose=new T.Mesh(new T.BoxGeometry(.09,.34,.06),steel);nose.position.set(0,.42,.55);hg.add(nose);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2,rv=new T.Mesh(new T.SphereGeometry(.03,6,5),silver);rv.position.set(Math.sin(a)*.57,.55,Math.cos(a)*.57);hg.add(rv)}
 for(const sx of[-1,1]){const cv=new T.CatmullRomCurve3([new T.Vector3(sx*.48,.75,0),new T.Vector3(sx*.78,.86,-.02),new T.Vector3(sx*.96,1.1,.04),new T.Vector3(sx*.88,1.36,.1)]);
  const g=new T.TubeGeometry(cv,20,.09,10,false),pa=g.attributes.position;const base=new T.Mesh(g,bone);
  // taper the horn toward the tip
  const pts=cv.getSpacedPoints(20);for(let i=0;i<pa.count;i++){const seg=Math.floor(i/11),c=pts[Math.min(20,seg)],k=1-Math.min(1,seg/20)*.85;pa.setXYZ(i,c.x+(pa.getX(i)-c.x)*k,c.y+(pa.getY(i)-c.y)*k,c.z+(pa.getZ(i)-c.z)*k)}g.computeVertexNormals();hg.add(base);
  const tip=new T.Mesh(new T.ConeGeometry(.035,.14,8),boneTip);tip.position.copy(pts[20]);tip.position.y+=.04;hg.add(tip)}
 const bd=new T.Mesh(new T.SphereGeometry(.4,16,12),beard);bd.scale.set(.8,1.1,.5);bd.position.set(0,.05,.4);hg.add(bd);
 const bd2=new T.Mesh(new T.ConeGeometry(.28,.55,12),beard2);bd2.rotation.x=Math.PI;bd2.position.set(0,-.3,.42);bd2.scale.z=.55;hg.add(bd2);
 for(const sx of[-1,1]){const mu=new T.Mesh(new T.SphereGeometry(.12,10,8),beard);mu.scale.set(1.6,.55,.6);mu.position.set(sx*.13,.28,.52);mu.rotation.z=-sx*.3;hg.add(mu);const br=new T.Mesh(new T.CylinderGeometry(.06,.035,.5,8),beard2);br.position.set(sx*.34,-.12,.28);br.rotation.z=sx*.12;hg.add(br)}
 hg.children.forEach(m=>m.castShadow=true);hg.position.set(hd.x,hd.y,hd.z);o.add(hg);head.attach(hg);
 const mt=new T.Group();for(let i=0;i<22;i++){const a=i/22*Math.PI*2,f=new T.Mesh(new T.SphereGeometry(.17+Math.random()*.06,8,6),i%3?fur:fur2);f.scale.set(1,.75,1);f.position.set(Math.sin(a)*.5,(Math.cos(a)<0?.05:-.02)+Math.random()*.06,Math.cos(a)*.42);mt.add(f)}
 for(const sx of[-1,1]){const pad=new T.Mesh(new T.SphereGeometry(.24,12,8,0,Math.PI*2,0,Math.PI*.5),steel);pad.position.set(sx*.62,-.02,0);pad.rotation.z=-sx*.5;mt.add(pad)}
 mt.children.forEach(m=>m.castShadow=true);mt.position.set(ch.x,ch.y+.32,ch.z);o.add(mt);chest.attach(mt);
 const cp=new T.Mesh(new T.CylinderGeometry(.55,.85,1.5,18,1,true,Math.PI*.6,Math.PI*.8),cape);cp.position.set(ch.x,ch.y-.35,ch.z-.12);cp.castShadow=true;o.add(cp);chest.attach(cp);
 const bk=new T.Mesh(new T.CylinderGeometry(.13,.13,.05,18),silver);bk.rotation.x=Math.PI/2;bk.position.set(hp.x,hp.y+.18,hp.z+.4);o.add(bk);hips.attach(bk)}
/* strapless satin gown: bare arms and legs, a smooth pink bodice and pink heels */
const GOWNT={};function gownMap(map,kind){const k=kind;if(GOWNT[k])return GOWNT[k];const im=map.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,cv.width,cv.height),a=d.data,SK=[247,197,162],HE=[238,150,178];
 for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2],skin=Math.abs(r-SK[0])+Math.abs(g-SK[1])+Math.abs(b-SK[2])<70;if(skin)continue;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/510;
  let o=SK;if(kind==='leg'&&r>g&&g>=b&&l<.55&&mx-mn>25)o=HE;else if(kind==='leg'&&l<.2)o=HE;a[i]=o[0];a[i+1]=o[1];a[i+2]=o[2]}
 x.putImageData(d,0,0);const t=new T.CanvasTexture(cv);t.flipY=map.flipY;t.encoding=map.encoding;t.wrapS=map.wrapS;t.wrapT=map.wrapT;return GOWNT[k]=t}
function gown(o,st){o.traverse(m=>{if(!m.isMesh||!m.material?.map)return;const n=m.name||'';
 if(/Body/.test(n)){m.material=new T.MeshStandardMaterial({color:LC(st.skirt[0]),roughness:.28,metalness:.18,skinning:!!m.isSkinnedMesh});m.userData.gown=1}
 else if(/Arm/.test(n)){m.material=m.material.clone();m.material.map=gownMap(m.material.map,'arm');m.userData.gown=1}
 else if(/Leg/.test(n)){m.material=m.material.clone();m.material.map=gownMap(m.material.map,'leg');m.userData.gown=1}})}
function dressUp(o,st){o.updateMatrixWorld(true);const get=n=>o.getObjectByName(n),wp=n=>{const v=new T.Vector3();get(n)?.getWorldPosition(v);return v};
 if(st.gown)gown(o,st);
 if(st.tint)o.traverse(m=>{if(m.isMesh&&m.material&&!/Head|Arm/.test(m.name||'')){m.material=m.material.clone();m.material.color=LC(st.tint)}});
 if(st.hue!=null||st.dark)o.traverse(m=>{if(m.isMesh&&m.material?.map&&!m.userData.gown){m.material=m.material.clone();try{m.material.map=recolor(m.material.map,st)}catch(e){}}});
 if(st.top||st.bot||st.shoe)outfit(o,st,get,wp);const hips=get('hips'),head=get('head'),chest=get('chest');if(st.viking&&head&&chest&&hips){viking(o,st,{head,chest,hips,wp});if(!st.skirt)return}if(!hips||!st.skirt&&!st.hair&&!st.tint&&!st.extra&&!st.crown&&!st.flowers&&!st.pearls&&!st.wings)return;
 const satin=c=>new T.MeshStandardMaterial({color:LC(c),roughness:.3,metalness:st.ice?.35:.15,side:T.DoubleSide});
 if(st.skirt){const hp=wp('hips'),top=hp.y+.24,H=(top-.1)*(st.long?1.02:st.gown?.48:st.short?.62:1),[c1,c2,c3]=st.skirt,sk=new T.Group();
  const t1=new T.Mesh(new T.CylinderGeometry(.36,.56,H*.5,24,1,true),satin(c1));t1.position.y=-H*.25;
  const lace=new T.Mesh(new T.TorusGeometry(.56,.035,8,36),satin(c3));lace.rotation.x=Math.PI/2;lace.position.y=-H*.5;
  const t2=new T.Mesh(new T.CylinderGeometry(.54,st.long?1:st.short?.66:.74,H*.5,28,1,true),satin(c2));t2.position.y=-H*.75;
  const lace2=new T.Mesh(new T.TorusGeometry(st.short?.66:.74,.045,8,40),satin(c3));lace2.rotation.x=Math.PI/2;lace2.position.y=-H;
  const bow=new T.Mesh(new T.SphereGeometry(.13,12,8),satin(c1));bow.scale.set(1.7,.8,.6);bow.position.set(0,-.02,-.36);
  const parts=[t1,t2,bow];if(!st.tulle)parts.push(lace,lace2);
  if(st.tulle){const R0=st.long?1:st.short?.66:.74,tm=new T.MeshStandardMaterial({color:LC(st.tulle),roughness:.85,transparent:true,opacity:.9,side:T.DoubleSide});
   for(let j=0;j<(st.long?5:3);j++){const g=new T.CylinderGeometry(R0+.02+j*.05,R0+.1+j*.07,.1,48,1,true),pa=g.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),a=Math.atan2(z,x),w=1+.06*Math.sin(a*14+j);pa.setX(i,x*w);pa.setZ(i,z*w)}g.computeVertexNormals();const r=new T.Mesh(g,tm);r.position.y=-H-.03-j*.065;parts.push(r)}
   if(st.bows){const bm=satin(st.bows);for(let i=0;i<5;i++){const a=(i/5)*Math.PI*2+.3,bw=new T.Group();for(const sx of[-1,1]){const lp=new T.Mesh(new T.SphereGeometry(.075,10,8),bm);lp.scale.set(1.4,.9,.45);lp.position.x=sx*.09;lp.rotation.z=sx*.35;bw.add(lp);const tl=new T.Mesh(new T.BoxGeometry(.035,.16,.012),bm);tl.position.set(sx*.04,-.1,0);tl.rotation.z=sx*.3;bw.add(tl)}bw.add(new T.Mesh(new T.SphereGeometry(.035,8,6),bm));const rr=R0-.02;bw.position.set(Math.sin(a)*rr,-H+.06,Math.cos(a)*rr);bw.rotation.y=a;parts.push(bw)}}}
  parts.forEach(m=>{m.castShadow=true;sk.add(m)});sk.position.set(hp.x,top,hp.z);o.add(sk);hips.attach(sk)}
 if(head){const hd=wp('head');
  if(st.pearls){const pm=new T.MeshStandardMaterial({color:'#fbf6ec',roughness:.25,metalness:.1}),pn=new T.Group();for(const [r,yy,n] of[[.25,.02,18],[.29,-.06,22]])for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=new T.Mesh(new T.SphereGeometry(.028,8,6),pm);b.position.set(Math.sin(a)*r,yy-(Math.cos(a)>0?Math.cos(a)*.05:0),Math.cos(a)*r);pn.add(b)}pn.position.set(hd.x,hd.y+.02,hd.z);o.add(pn);head.attach(pn)}
  if(st.crown){const cr=new T.Group(),gold=new T.MeshStandardMaterial({color:LC(st.crown),metalness:.8,roughness:.25,emissive:st.ice?'#204060':'#5a3a00',emissiveIntensity:.3,side:T.DoubleSide}),R=.3;
   cr.add(new T.Mesh(new T.CylinderGeometry(R,R*1.05,R*.45,16,1,true),gold));
   for(let i=0;i<5;i++){const a=i/5*Math.PI*2,sp=new T.Mesh(st.ice?new T.OctahedronGeometry(R*.22):new T.ConeGeometry(R*.22,R*.6,6),gold);if(st.ice)sp.scale.y=2.2;sp.position.set(Math.cos(a)*R,R*.45,Math.sin(a)*R);cr.add(sp);const gem=new T.Mesh(new T.OctahedronGeometry(R*.13),new T.MeshStandardMaterial({color:st.ice?'#9be7ff':['#ff3d8b','#5ad1ff','#b06bff','#ff3d8b','#5ad1ff'][i],emissive:'#220022',roughness:.2}));gem.position.set(Math.cos(a)*R*1.05,0,Math.sin(a)*R*1.05);cr.add(gem)}
   if(st.updo){cr.scale.setScalar(.7);cr.position.set(hd.x,hd.y+.92,hd.z+.2);cr.rotation.x=-.35}else cr.position.set(hd.x,hd.y+.98,hd.z);cr.rotation.x+=-.12;o.add(cr);head.attach(cr)}
  if(st.extra){const x=new T.Group(),M2=(c,e)=>new T.MeshStandardMaterial({color:LC(c),roughness:.5,emissive:e?LC(c):'#000',emissiveIntensity:e?.8:0,side:T.DoubleSide});
   if(st.extra==='cat')for(const sx of[-1,1]){const e=new T.Mesh(new T.ConeGeometry(.17,.34,4),M2('#3a2a2a'));e.position.set(sx*.3,1,0);e.rotation.z=-sx*.25;x.add(e);const n=new T.Mesh(new T.ConeGeometry(.09,.2,4),M2('#ff9ab8'));n.position.set(sx*.3,.98,.05);n.rotation.z=-sx*.25;x.add(n)}
   if(st.extra==='bunny')for(const sx of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(.12,10,8),M2('#ffffff'));e.scale.set(1,3.2,.55);e.position.set(sx*.17,1.28,0);e.rotation.z=-sx*.12;x.add(e);const n=new T.Mesh(new T.SphereGeometry(.07,8,6),M2('#ffb6cf'));n.scale.set(1,3,.3);n.position.set(sx*.17,1.28,.05);n.rotation.z=-sx*.12;x.add(n)}
   if(st.extra==='witch'){const br=new T.Mesh(new T.CylinderGeometry(.78,.78,.04,28),M2('#2a1f3d'));br.position.y=.92;x.add(br);const cn=new T.Mesh(new T.ConeGeometry(.42,1.05,20),M2('#2a1f3d'));cn.position.set(0,1.42,-.06);cn.rotation.x=-.18;x.add(cn);const bd=new T.Mesh(new T.CylinderGeometry(.43,.43,.12,20,1,true),M2('#9b5cff'));bd.position.y=1;x.add(bd)}
   if(st.extra==='halo'){const h=new T.Mesh(new T.TorusGeometry(.34,.045,10,32),M2('#ffe27a',1));h.rotation.x=Math.PI/2;h.position.y=1.3;x.add(h);const g2=glow('#ffe27a',1.6);g2.position.y=1.3;x.add(g2)}
   x.position.set(hd.x,hd.y,hd.z);o.add(x);head.attach(x)}
  if(st.flowers){const fl=new T.Group();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,f=new T.Mesh(new T.SphereGeometry(.07,8,6),new T.MeshStandardMaterial({color:LC(['#ff7ab8','#fff27a','#ffffff'][i%3]),roughness:.5}));f.position.set(Math.cos(a)*.42,0,Math.sin(a)*.42);fl.add(f)}fl.position.set(hd.x,hd.y+.92,hd.z);fl.rotation.x=-.15;o.add(fl);head.attach(fl)}
  if(st.hair){const hm=new T.MeshStandardMaterial({color:LC(st.hair),roughness:.55,side:T.DoubleSide}),hg=new T.Group();
   const cap=new T.Mesh(new T.SphereGeometry(.5,20,14,0,Math.PI*2,0,Math.PI*.55),hm);cap.scale.set(1.06,.9,1.04);cap.position.y=.5;hg.add(cap);
   const back=new T.Mesh(new T.CylinderGeometry(.56,.6,.85,18,1,true,Math.PI*.5,Math.PI),hm);back.position.y=.14;hg.add(back);if(st.updo){back.scale.y=.55;back.position.y=.3;const bun=new T.Mesh(new T.SphereGeometry(.3,16,12),hm);bun.position.set(0,1.02,-.12);hg.add(bun);const ring=new T.Mesh(new T.TorusGeometry(.2,.05,8,20),new T.MeshStandardMaterial({color:'#fbf6ec',roughness:.3}));ring.rotation.x=Math.PI/2-.3;ring.position.set(0,.86,-.08);hg.add(ring)}else{const tail=new T.Mesh(new T.SphereGeometry(.22,12,10),hm);tail.position.set(0,.2,-.46);hg.add(tail);const bun=new T.Mesh(new T.SphereGeometry(.24,14,10),hm);bun.position.set(0,.62,-.5);hg.add(bun)}const nape=new T.Mesh(new T.SphereGeometry(.5,18,12,Math.PI*.5,Math.PI,Math.PI*.4,Math.PI*.35),hm);nape.position.y=.5;nape.scale.set(1.1,1,1.12);if(!st.updo)hg.add(nape);
   for(const sx of[-1,1]){const lk=new T.Mesh(new T.CylinderGeometry(st.updo?.05:.09,st.updo?.03:.07,st.updo?.45:.6,8),hm);lk.position.set(sx*.44,st.updo?.22:.28,.18);if(st.updo)lk.rotation.z=sx*.15;hg.add(lk)}
   hg.children.forEach(m=>m.castShadow=true);hg.userData.hair=1;hg.position.set(hd.x,hd.y,hd.z-.02);o.add(hg);head.attach(hg)}}
 if(st.wings&&chest){const c=wp('chest'),wg=new T.Group(),wm=new T.MeshStandardMaterial({color:LC('#c9f7ff'),transparent:true,opacity:.6,side:T.DoubleSide,emissive:'#3fa0c0',emissiveIntensity:.25,depthWrite:false});
  for(const sx of[-1,1])for(const [sy,sz] of[[.18,.55],[-.12,.38]]){const w=new T.Mesh(new T.CircleGeometry(.5,20),wm);w.scale.set(sz*1.6,sz,1);w.position.set(sx*.42,sy,0);w.rotation.y=sx*.5;wg.add(w)}
  wg.position.set(c.x,c.y+.1,c.z-.32);o.add(wg);chest.attach(wg);o.userData.wings=wg}}
function play(r,k,{once=false,fade=.18,ts=1,hold=false}={}){if(r.proc){r.proc(k,once);return once?.7:0}const a=r.acts[r.M[k]];if(!a)return 0;
 if(!once&&r.name===k)return 0;if(!once&&r.lock>performance.now())return 0;
 a.reset();a.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once&&hold;a.timeScale=ts;a.enabled=true;a.setEffectiveWeight(1);a.fadeIn(fade).play();
 if(r.cur&&r.cur!==a)r.cur.fadeOut(fade);r.cur=a;r.name=k;const d=a.getClip().duration/ts;if(once){r.lock=performance.now()+d*1000*(hold?1e6:.92);if(!hold)setTimeout(()=>{if(r.cur===a){r.lock=0;r.name='';play(r,'idle',{fade:.25})}},d*920)}return d}

/* terrain: a smooth function, so walking and the mesh always agree */
function makeH(ld,sd){const r=seeded(sd),s1=r()*9,s2=r()*9,s3=r()*9;const flats=[],paths=[],W=NW.shape(ld),side=r()>.5?1:-1;let lake=null;
 if(W)lake=W.lake?W.lake(side):null;else if(ld.lake)lake=ld.env==='coast'?{x:(r()>.5?1:-1)*150,z:-20+r()*40,r:62}:ld.env==='island'?{x:(r()>.5?1:-1)*120,z:-60+r()*30,r:50}:{x:(r()>.5?1:-1)*(55+r()*15),z:-10+r()*30,r:26};
 const base=W?(x,z)=>W.base(x,z,s1):(x,z)=>2.4*Math.sin(x*.043+s1)*Math.cos(z*.039+s2)+1.4*Math.sin((x+z)*.085+s3)+.7*Math.sin(x*.19+s2)*Math.sin(z*.17+s1);
 const dseg=(x,z,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)};
 const pathD=(x,z)=>{let d=1e9;for(const p of paths)for(let i=0;i<p.length-1;i++)d=Math.min(d,dseg(x,z,p[i],p[i+1]));return d};
 const H=(x,z)=>{const es=W?W.ease:9;let f=sm(3,3+es,pathD(x,z));for(const q of flats)f=Math.min(f,sm(q.r,q.r+Math.max(8,es*.8),Math.hypot(x-q.x,z-q.z)));
  let h=base(x,z)*f;const R=Math.hypot(x,z);if(W?.sea)h=NW.sink(W,x,z,h);else if(R>264){const q=Math.pow((R-264)/22,2)*12;h+=q/(1+q/22)}/* low hills at the edge, so the sky stays open */
  if(lake){const d=Math.hypot(x-lake.x,z-lake.z);if(d<lake.r+8)h=lerp(h,-3.2,sm(lake.r+8,lake.r*.55,d))}return h};
 return {H,flats,paths,pathD,lake,rnd:r,W,side}}

const gcT={copy(){return this},lerp(){return this},multiplyScalar(){return this},convertSRGBToLinear(){return this}};
const CLF={};function groundCol(L){if(!CLF.sand){CLF.sand=new T.Color('#c9ad74');CLF.chalk=new T.Color('#cfcabb');CLF.slate=new T.Color('#8d86b4');CLF.strata=['#b5653a','#cf8a52','#9c4f30','#d9a566'].map(c=>new T.Color(c))}const ld=L.ld,c1=new T.Color(ld.g[0]),c2=new T.Color(ld.g[1]),sand=new T.Color(ld.path||'#7d5b35'),rock=new T.Color('#6d6e62'),dirt=new T.Color(ld.env==='desert'?'#a5753f':ld.env==='crystal'?'#4d4668':'#6a4d2b'),beach=new T.Color(ld.path&&!ld.cave?ld.path:'#b89a66');
 return (x,z,c,h=L.H(x,z))=>{const n=.5+.5*Math.sin(x*.11+z*.07)*Math.cos(z*.13-x*.05);c.copy(c1).lerp(c2,n);const n2=Math.sin(x*.031+z*.017+1.7)*Math.cos(z*.029-x*.013)+.45*Math.sin(x*.093-z*.071);let d=0;if(!ld.cave&&n2>.55){d=clamp((n2-.55)*1.6,0,.6);c.lerp(dirt,d)}
  c.multiplyScalar(.84+.3*(.5+.5*Math.sin(x*.37+z*.23)*Math.sin(z*.41-x*.19)));const pd=L.pathD(x,z)+.9*Math.sin(x*.9+z*.5)*Math.sin(z*.8-x*.3);if(pd<4.4)c.lerp(sand,sm(2.7,1.3,pd)*.9);if(L.lake&&h<-1.1)c.lerp(beach,.8);const S=L.W?.sea;if(S){const u=h-S.lv;if(L.W.cliff){if(h<-1.6)c.lerp(CLF.chalk,sm(-1.6,-3.2,h)*.95)}else if(u<1.7)c.lerp(CLF.sand,sm(1.7,.5,u))}if(ld.env==='desert'&&h>2.5)c.lerp(CLF.strata[(Math.floor(h*.62+.5*Math.sin(x*.05+z*.04))%4+4)%4],sm(2.5,5,h)*.85);else if(ld.env==='crystal'){if(h>1.2)c.lerp(CLF.slate,.45)}else if(ld.env==='forest'||ld.env==='autumn'){}else if(h>6)c.lerp(rock,clamp((h-6)/12,0,.7));c.convertSRGBToLinear();return pd<3.1?1:d}}
function terrain(L){const SZ=700,N=240,g=new T.PlaneGeometry(SZ,SZ,N,N);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3),pth=new Float32Array(p.count),c=new T.Color();L.gcol=groundCol(L);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=L.H(x,z);p.setY(i,h);L.gcol(x,z,c,h);col.set([c.r,c.g,c.b],i*3);pth[i]=Math.min(12,L.pathD(x,z))}
 g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('pth',new T.BufferAttribute(pth,1));g.computeVertexNormals();
 const m=new T.Mesh(g,NL.groundMat(L.ld.path||'#7d5b35',NS.grit(),!L.ld.cave));m.receiveShadow=true;m.name='ground';return m}
/* soft dark ground under trees and houses, so they stand on the earth instead of floating */
function groundShade(L){const m=L.group.children.find(c=>c.name==='ground');if(!m)return;const a=m.geometry.attributes.color,N=241,st=700/240;for(const k of L.col){const R=k.r+3,x0=Math.max(0,Math.ceil((k.x-R+350)/st)),x1=Math.min(N-1,Math.floor((k.x+R+350)/st)),z0=Math.max(0,Math.ceil((k.z-R+350)/st)),z1=Math.min(N-1,Math.floor((k.z+R+350)/st));for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const d=Math.hypot(i*st-350-k.x,j*st-350-k.z),f=1-.42*sm(R,k.r*.6,d),n=j*N+i;a.setXYZ(n,a.getX(n)*f,a.getY(n)*f,a.getZ(n)*f)}}a.needsUpdate=true}

function skyDome(ld){const g=new T.SphereGeometry(700,24,14),m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color((NW.air(ld)?.sky||ld.sky)[0])},b:{value:new T.Color((NW.air(ld)?.sky||ld.sky)[1])},uSD:{value:SUN()}},
 vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uL;uniform float uN;uniform float uG;uniform vec3 uSD;uniform vec3 a;uniform vec3 b;uniform float uT;uniform float cv;varying vec3 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*n(p);p*=2.03;w*=.5;}return s;}
void main(){vec3 d=normalize(v);float t=clamp(d.y*1.6+.08,0.,1.);vec3 c=mix(b,a,pow(t,.7));if(d.y>0.&&cv>0.){vec2 uv=d.xz/(d.y+.15)*1.4+vec2(uT*.012,uT*.005);float f=fb(uv);float cl=smoothstep(.5,.7,f)*smoothstep(0.,.2,d.y);float sh=smoothstep(.5,.85,fb(uv+vec2(.06,.04)));c=mix(c,mix(vec3(1.,.99,.97),vec3(.8,.84,.92),sh)*mix(vec3(1.-uG*.35),vec3(.13,.16,.28),uN),min(1.,cl+uG*.35)*(.92-uN*.3)*cv);if(uN>.02){vec3 g3=d*95.;vec3 id=floor(g3);float q=h(id.xy+id.z*17.3);vec3 fp=fract(g3)-.5;float st=step(.965,q)*smoothstep(.34,.0,length(fp))*(.55+.45*sin(uT*2.+q*900.));c+=vec3(.9,.95,1.)*st*uN*(1.-cl)*(1.-uG)*1.3*smoothstep(.02,.2,d.y);}}vec3 sd=normalize(uSD);float s=max(dot(d,sd),0.);c+=vec3(1.,.86,.62)*(pow(s,90.)*1.4+pow(s,7.)*.22)*(1.-uG*.8)*(1.-uN);if(uN>.02){float mo=smoothstep(.99905,.9992,s);c=mix(c,vec3(.97,.97,.9)*(.86+.14*n(d.xy*60.)),mo*uN);c+=vec3(.5,.62,.95)*pow(s,160.)*.45*uN*(1.-mo);}if(uL>.5)c=pow(c,vec3(2.2))*1.25;gl_FragColor=vec4(c,1.);}`});m.uniforms.uL={value:G?.post?1:0};m.uniforms.uN={value:0};m.uniforms.uG={value:0};m.uniforms.uT=ATU;m.uniforms.cv={value:ld.cave?0:NW.air(ld)?.cl??1};const o=new T.Mesh(g,m);o.name='sky';return o}

const texCache={};
function label(txt,sub,col='#fff',w=512){const k=txt+'|'+sub+'|'+col;let t=texCache[k];if(!t){const cv=document.createElement('canvas');cv.width=w;cv.height=sub?168:110;const x=cv.getContext('2d');
 x.font='800 54px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';const tw=Math.min(w-10,x.measureText(txt).width+60);x.fillStyle='rgba(20,16,40,.72)';const rr=(X,Y,W,H,R)=>{x.beginPath();x.roundRect?x.roundRect(X,Y,W,H,R):x.rect(X,Y,W,H);x.fill()};rr((w-tw)/2,6,tw,94,40);
 x.fillStyle=col;x.fillText(txt,w/2,55,w-40);if(sub){x.font='700 38px system-ui,sans-serif';x.fillStyle='#fff';x.strokeStyle='rgba(20,16,40,.8)';x.lineWidth=8;x.strokeText(sub,w/2,138,w-20);x.fillText(sub,w/2,138,w-20)}
 t=texCache[k]=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding}const s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false,transparent:true}));const a=t.image.height/t.image.width;s.scale.set(4.6,4.6*a,1);s.renderOrder=5;return s}
let glowT=null;
function glow(col,size=3){if(!glowT){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);glowT=new T.CanvasTexture(cv)}
 const s=new T.Sprite(nearFade(new T.SpriteMaterial({map:glowT,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true})));s.scale.setScalar(size);return s}
/* lights and portal discs fade out right in front of the camera, so they never cover the whole screen */
function nearFade(m){m.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( diffuse, opacity );diffuseColor.a*=smoothstep(.8,5.,1./gl_FragCoord.w);')};m.customProgramCacheKey=()=>'nearFade';return m}
let swirlT=null;
function swirl(){if(swirlT)return swirlT;const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');x.translate(128,128);for(let i=0;i<220;i++){const a=i*.33,r=i*.55;x.fillStyle=`hsla(${200+i},90%,${60+(i%5)*6}%,${.15+(i%3)*.1})`;x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,10+i*.06,0,7);x.fill()}swirlT=new T.CanvasTexture(cv);return swirlT}

function kit(name,s=5,shadow=true){if(name.startsWith('building_')){const h=NL.building(name);if(h){const f=s/5;h.scale.setScalar(f);h.userData.r*=f;h.userData.h*=f;return h}}const k=KIT[name];if(!k)return null;if(name.startsWith('rock_'))return NS.boulder(name,k.r*s,k.h*s);const o=k.n.clone(true);o.scale.setScalar(s);o.traverse(m=>{if(m.isMesh){m.castShadow=shadow;m.receiveShadow=true;if(name.startsWith('rock_'))m.material=NL.rockMat(m.material)}});o.userData.r=k.r*s;o.userData.h=k.h*s;return o}

/* a shrine opens when the lesson before it has been tried (school-plan lessons are always open) */
const runeNo=k=>{const ld=landOf(k);return ld?landLes(ld).findIndex(x=>x.k===k)+1:0};
const runesOf=ld=>landLes(ld).filter(ok2).length;
const locked=s=>!!(s.prev&&api().stars(s.prev.l)<2&&!(ST().plan?.keys||[]).includes(s.k));
function shrineLook(s){const st=api().stars(s.l),lk=locked(s);if(s.lb)s.g.remove(s.lb);s.lb=label(`${lk?'🔒':st>=2?'✅':'🔮'} Руна ${runeNo(s.k)}: ${s.l.n}`,lk?`Първо вземи руна ${runeNo(s.prev.k)}`:st>=2?'★'.repeat(st)+'☆'.repeat(3-st)+' · руната е твоя':st?'★'.repeat(st)+'☆'.repeat(3-st)+' · трябват ★★':'Нова руна',lk?'#c9c3d6':'#fff');s.lb.position.y=6;s.g.add(s.lb);
 const c=lk?'#6d6a78':s.c;s.cr.material.color.set(c);s.cr.material.emissive.set(c);s.cr.material.emissiveIntensity=lk?.05:st>=2?.9:.35;s.gl.visible=!lk;s.gl.scale.setScalar(st>=2?6:3.5)}
/* ---------- every realm has its own world ---------- */
const TINT={};function tintGreen(o,hex){if(!o)return;o.traverse(m=>{if(!m.isMesh)return;const c=m.material.color;if(c&&c.g>c.r*1.15&&c.g>c.b){const k=hex+m.material.uuid;m.material=TINT[k]||(TINT[k]=Object.assign(m.material.clone(),{}));m.material.color.set(hex)}})}
const MAT={};const lin=c=>new T.Color(c).convertSRGBToLinear();const mat=(c,o={})=>{const k=c+JSON.stringify(o);if(MAT[k])return MAT[k];const oo=Object.assign({roughness:.75,userData:{lin:1}},o);if(oo.emissive)oo.emissive=lin(oo.emissive);return MAT[k]=new T.MeshStandardMaterial(Object.assign(oo,{color:lin(c)}))};
/* ---------- rich atmosphere for a land: giant trees, waving grass, ferns, sun rays, mist and floating light ---------- */
const ATX={};function atTex(k){if(ATX[k])return ATX[k];const cv=document.createElement('canvas'),x=cv.getContext('2d');
 if(k==='bark'){cv.width=64;cv.height=256;x.fillStyle='#7a3f26';x.fillRect(0,0,64,256);for(let i=0;i<90;i++){const xx=Math.random()*64,w=1+Math.random()*4;x.fillStyle=`rgba(${40+Math.random()*40|0},${18+Math.random()*20|0},${10},${.25+Math.random()*.4})`;x.fillRect(xx,0,w,256)}for(let i=0;i<40;i++){x.fillStyle=`rgba(255,190,140,${Math.random()*.15})`;x.fillRect(Math.random()*64,0,1+Math.random()*2,256)}}
 else if(k==='ray'){cv.width=32;cv.height=256;const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,248,214,0)');g.addColorStop(.25,'rgba(255,248,214,.55)');g.addColorStop(1,'rgba(255,248,214,0)');x.fillStyle=g;x.fillRect(0,0,32,256);const h=x.createLinearGradient(0,0,32,0);h.addColorStop(0,'rgba(0,0,0,1)');h.addColorStop(.5,'rgba(0,0,0,0)');h.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=h;x.fillRect(0,0,32,256)}
 else{cv.width=cv.height=128;const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,k==='mist'?'rgba(255,255,255,.55)':'rgba(255,255,255,1)');g.addColorStop(k==='mist'?.6:.3,k==='mist'?'rgba(255,255,255,.18)':'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
 const t=new T.CanvasTexture(cv);if(k==='bark'){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,2)}t.encoding=T.sRGBEncoding;return ATX[k]=t}
function windMat(o){const m=new T.MeshStandardMaterial(Object.assign({roughness:.85,side:T.DoubleSide},o));m.onBeforeCompile=sh=>{sh.uniforms.uT=ATU;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float hh=max(position.y,0.);\n#ifdef USE_INSTANCING\n vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);\n#else\n vec4 ip=vec4(0.);\n#endif\n transformed.x+=sin(uT*1.7+ip.x*.13+ip.z*.09)*.22*hh;transformed.z+=cos(uT*1.3+ip.x*.07-ip.z*.12)*.14*hh;')};return m}
const ATU={value:0};
function atmos(L,ld,free,r){const q=G?.q||0,grp=new T.Group();L.group.add(grp);const D=new T.Object3D(),H=L.H;
 const okAt=(x,z,cl)=>Math.hypot(x,z)<255&&L.pathD(x,z)>cl&&(!L.lake||Math.hypot(x-L.lake.x,z-L.lake.z)>L.lake.r+2)&&L.flats.every(f=>Math.hypot(x-f.x,z-f.z)>f.r+1);
 /* giant redwoods */
 const NT=[70,48,30,18][q]||18,trunkG=new T.CylinderGeometry(.55,1,1,12,6,true);{const pa=trunkG.attributes.position;for(let i=0;i<pa.count;i++){const y=pa.getY(i),f=1+.08*Math.sin(Math.atan2(pa.getZ(i),pa.getX(i))*5+y*7)+(y<-.4?(-.4-y)*.9:0);pa.setX(i,pa.getX(i)*f);pa.setZ(i,pa.getZ(i)*f)}trunkG.translate(0,.5,0);trunkG.computeVertexNormals()}
 const trunks=new T.InstancedMesh(trunkG,NL.patch(new T.MeshStandardMaterial({map:atTex('bark'),bumpMap:atTex('bark'),bumpScale:.12,roughness:.95,color:'#c98a6a'})),NT),crowns=[];trunks.castShadow=true;trunks.receiveShadow=true;
 let ti=0;const cc=new T.Color();
 for(let t=0;t<NT*6&&ti<NT;t++){const a=r()*Math.PI*2,d=18+r()*228,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!okAt(x,z,8)||!free(x,z,6))continue;const h=26+r()*22,rad=1.4+r()*1.1,y0=H(x,z)-.5;
  D.position.set(x,y0,z);D.rotation.set(0,r()*7,0);D.scale.set(rad,h,rad);D.updateMatrix();trunks.setMatrixAt(ti,D.matrix);L.col.push({x,z,r:rad*1.25});
  crowns.push({k:'crown',x,z,y:y0+h*.34,s:h*.74});ti++}
 trunks.count=ti;trunks.frustumCulled=false;grp.add(trunks,NL.trees(crowns,q));
 /* ferns */
 const NF=[420,260,140,60][q]||60,fp=[];for(let k=0;k<7;k++){const a=k/7*Math.PI*2;const pts=[[0,0,0],[.12,.25,.35],[0,.35,1.05],[0,0,0],[0,.35,1.05],[-.12,.25,.35]];pts.forEach(([px,py,pz])=>{fp.push(px*Math.cos(a)+pz*Math.sin(a),py,-px*Math.sin(a)+pz*Math.cos(a))})}
 const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));fg.computeVertexNormals();const ferns=new T.InstancedMesh(fg,windMat({color:'#ffffff'}),NF);let fi=0;
 for(let t=0;t<NF*4&&fi<NF;t++){const a=r()*Math.PI*2,d=10+r()*230,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!okAt(x,z,3))continue;const s=1+r()*1.4;D.position.set(x,H(x,z),z);D.rotation.set(0,r()*7,0);D.scale.setScalar(s);D.updateMatrix();ferns.setMatrixAt(fi,D.matrix);cc.setHSL(.3+r()*.06,.55,.24+r()*.1);ferns.setColorAt(fi,cc);fi++}
 ferns.count=fi;ferns.frustumCulled=false;if(ferns.instanceColor)ferns.instanceColor.needsUpdate=true;grp.add(ferns);
 /* mossy rocks */
 grp.add(NS.stones([60,40,24,12][q]||12,()=>{const a=r()*Math.PI*2,d=14+r()*225,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!okAt(x,z,4)||!free(x,z,3))return null;const s=.6+r()*1.8;if(s>1.2)L.col.push({x,z,r:s});return {x,z,y:H(x,z),s,a:r()}},q));
 /* sun rays, mist and floating light */
 const rays=[];if(q<3){const rm=new T.MeshBasicMaterial({map:atTex('ray'),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false});for(let i=0;i<[14,10,6][q];i++){const w=4+r()*7,h=55+r()*25,pl=new T.Mesh(new T.PlaneGeometry(w,h),rm.clone());pl.material.opacity=.2+r()*.14;pl.material.color=new T.Color('#ffe9b0');pl.userData={o:pl.material.opacity,ph:r()*7,x:(r()-.5)*360,z:(r()-.5)*360};pl.rotation.z=.42;grp.add(pl);rays.push(pl)}}
 const mists=[];if(q<3){const mm=new T.MeshBasicMaterial({map:atTex('mist'),transparent:true,depthWrite:false,opacity:.42,color:'#e8f6e8'});for(let i=0;i<[18,12,6][q];i++){const s=40+r()*50,pl=new T.Mesh(new T.PlaneGeometry(s,s),mm);pl.rotation.x=-Math.PI/2;const x=(r()-.5)*420,z=(r()-.5)*420;pl.position.set(x,H(x,z)+1.2+r()*2,z);pl.userData={vx:(r()-.5)*1.2,vz:(r()-.5)*1.2};grp.add(pl);mists.push(pl)}}
 const NP=[420,260,140,60][q]||60,pp=new Float32Array(NP*3),pv=[];for(let i=0;i<NP;i++){pp[i*3]=(r()-.5)*90;pp[i*3+1]=r()*16;pp[i*3+2]=(r()-.5)*90;pv.push(r()*7)}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));
 const pts=new T.Points(pg,new T.PointsMaterial({size:.55,map:atTex('dot'),transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#fff2b0',fog:false,opacity:.9}));pts.frustumCulled=false;grp.add(pts);
 L.anim.push((dt,t)=>{const me=G?.me?.o?.position;if(!me)return;const cam=G.cam;
  rays.forEach(p=>{const u=p.userData;p.position.set(me.x+u.x*.35,H(me.x,me.z)+26,me.z+u.z*.35);p.lookAt(cam.position.x,p.position.y,cam.position.z);p.rotateZ(.42);p.material.opacity=u.o*(.65+.35*Math.sin(t*.4+u.ph))});
  mists.forEach(p=>{const u=p.userData;p.position.x+=u.vx*dt;p.position.z+=u.vz*dt;if(Math.abs(p.position.x)>230)u.vx*=-1;if(Math.abs(p.position.z)>230)u.vz*=-1});
  const a=pg.attributes.position.array;for(let i=0;i<NP;i++){let x=a[i*3],y=a[i*3+1],z=a[i*3+2];y+=Math.sin(t*.8+pv[i])*.01+.004;x+=Math.cos(t*.5+pv[i])*.01;if(y>16)y=0;a[i*3]=x;a[i*3+1]=y;a[i*3+2]=z}pg.attributes.position.needsUpdate=true;pts.position.set(me.x,H(me.x,me.z),me.z)});
 L.rich=1}
function envDeco(L,ld,add,solid,free,r){const E=ld.env;if(!E||ld.cave)return;const spot=(d0,d1,cl=5)=>{for(let t=0;t<60;t++){const a=r()*Math.PI*2,d=d0+r()*(d1-d0),x=Math.cos(a)*d,z=Math.sin(a)*d;if(free(x,z,cl))return {x,z}}return null};
 const m=(geo,c,o)=>{const x=new T.Mesh(geo,mat(c,o));x.castShadow=true;x.receiveShadow=true;return x};
 if(E==='coast'){/* lighthouse, boats, windmills, beach umbrellas */
  if(L.lake){const lk=L.lake,a=Math.atan2(-lk.z,-lk.x),lx=lk.x+Math.cos(a)*(lk.r+10),lz=lk.z+Math.sin(a)*(lk.r+10);const g=new T.Group();for(let i=0;i<6;i++){const seg=m(new T.CylinderGeometry(2.2-i*.22,2.4-i*.22,2.6,14),i%2?'#d9364a':'#ffffff');seg.position.y=1.3+i*2.6;g.add(seg)}const top=m(new T.CylinderGeometry(1.4,1.4,1.8,10),'#ffe27a',{emissive:'#ffcf3a',emissiveIntensity:.8});top.position.y=17;g.add(top);const roof=m(new T.ConeGeometry(1.9,2.2,10),'#3a3f6a');roof.position.y=19;g.add(roof);const gl=glow('#fff2a8',10);gl.position.y=17;g.add(gl);add(g,lx,lz,0);solid(lx,lz,2.6);
   for(let i=0;i<6;i++){const ba=r()*7,bd=r()*lk.r*.7,bx=lk.x+Math.cos(ba)*bd,bz=lk.z+Math.sin(ba)*bd;const b=new T.Group();const hull=m(new T.BoxGeometry(1.6,.8,4),'#8a5a32');hull.position.y=.3;b.add(hull);const mast=m(new T.CylinderGeometry(.08,.08,4,6),'#5a3a22');mast.position.y=2.4;b.add(mast);const sail=m(new T.PlaneGeometry(2.2,2.8),['#ffffff','#ffd65a','#7ad7ff'][i%3],{side:T.DoubleSide});sail.position.set(0,2.6,.2);sail.rotation.y=Math.PI/2;b.add(sail);add(b,bx,bz,r()*7,-1.4);L.anim.push((dt,t)=>{b.position.y=-1.3+Math.sin(t*1.4+i)*.12;b.rotation.z=Math.sin(t+i)*.05})}}
  for(let i=0;i<5;i++){const p=spot(50,230,9);if(!p)continue;const o=kit('building_windmill_blue',5);if(o){add(o,p.x,p.z,r()*7);solid(p.x,p.z,o.userData.r*.8)}}
  for(let i=0;i<10;i++){const p=spot(20,220,4);if(!p)continue;const g=new T.Group();const pole=m(new T.CylinderGeometry(.08,.08,3,6),'#ddd');pole.position.y=1.5;g.add(pole);const um=m(new T.ConeGeometry(1.8,.8,8),['#ff6a5a','#ffd65a','#5ab7ff'][i%3]);um.position.y=3.1;g.add(um);add(g,p.x,p.z,0);solid(p.x,p.z,.4)}}
 if(E==='forest'){/* giant mushrooms, flowers */
  for(let i=0;i<34;i++){const p=spot(15,240,4);if(!p)continue;const g=new T.Group(),h=1.5+r()*3.5;const st=m(new T.CylinderGeometry(.35*h/2,.45*h/2,h,8),'#f3ead2');st.position.y=h/2;g.add(st);const cap=m(new T.SphereGeometry(h*.55,14,10,0,Math.PI*2,0,Math.PI/2),r()>.4?'#e0393c':'#b06bff');cap.position.y=h;g.add(cap);for(let k=0;k<5;k++){const dot=m(new T.SphereGeometry(h*.07,6,6),'#ffffff');const da=k*1.3,dr=h*.32;dot.position.set(Math.cos(da)*dr,h+h*.38,Math.sin(da)*dr);g.add(dot)}add(g,p.x,p.z,r()*7);solid(p.x,p.z,h*.3)}
  for(let i=0;i<70;i++){const p=spot(8,240,2);if(!p)continue;const f=m(new T.SphereGeometry(.35,8,6),['#ff7ab6','#ffe27a','#7ad7ff','#ffffff'][i%4],{emissive:'#ffffff',emissiveIntensity:.1});add(f,p.x,p.z,0,L.H(p.x,p.z)+.35)}}
 if(E==='autumn'){/* round autumn trees, giant books, quills, ink pots */
  const lc=['#e8742a','#d9482f','#f2b33a','#c9602a','#ffcf4a'];
  for(let i=0;i<120;i++){const p=spot(6,250,2);if(!p)continue;const lf=m(new T.CircleGeometry(.4,5),lc[i%5],{side:T.DoubleSide});lf.rotation.x=-Math.PI/2;add(lf,p.x,p.z,r()*7,L.H(p.x,p.z)+.06)}
  for(let i=0;i<26;i++){const p=spot(20,240,6);if(!p)continue;const g=new T.Group();let y=0;const n=1+Math.floor(r()*4);for(let k=0;k<n;k++){const w=3.4+r()*1.4,h=.8+r()*.5;const bk=m(new T.BoxGeometry(w,h,w*.72),['#c4233a','#2a5fc4','#2f8f5b','#7b4cc9','#e0782a'][Math.floor(r()*5)]);bk.position.y=y+h/2;bk.rotation.y=r()*.5-.25;g.add(bk);const pg=m(new T.BoxGeometry(w*.96,h*.8,w*.7),'#fff6dc');pg.position.set(.12,y+h/2,0);pg.rotation.y=bk.rotation.y;g.add(pg);y+=h}add(g,p.x,p.z,r()*7);solid(p.x,p.z,2.4)}
  for(let i=0;i<12;i++){const p=spot(30,240,4);if(!p)continue;const g=new T.Group();const q=m(new T.ConeGeometry(.45,6,8),'#ffffff');q.rotation.z=.35;q.position.y=3;g.add(q);const tip=m(new T.ConeGeometry(.12,.9,6),'#222');tip.position.set(.95,.4,0);tip.rotation.z=Math.PI+.35;g.add(tip);add(g,p.x,p.z,r()*7);L.anim.push((dt,t)=>{g.rotation.y+=dt*.2});solid(p.x,p.z,.6)}
  for(let i=0;i<8;i++){const p=spot(30,240,4);if(!p)continue;const g=new T.Group();const pot=m(new T.CylinderGeometry(1.3,1.6,2,12),'#2a2340');pot.position.y=1;g.add(pot);const ink=m(new T.CircleGeometry(1.25,16),'#1b1f6a',{emissive:'#3a3fff',emissiveIntensity:.3});ink.rotation.x=-Math.PI/2;ink.position.y=2.01;g.add(ink);add(g,p.x,p.z,0);solid(p.x,p.z,1.7)}}
 if(E==='crystal'){/* number city: crystals, floating shapes, towers */
  const cols=['#8a3cff','#2fa8ff','#ff3c9a','#ffb800','#1fd16a'];
  for(let i=0;i<60;i++){const p=spot(12,250,5);if(!p)continue;const c=cols[i%5],h=2+r()*6;const cr=NS.crystal(c,h,.9+r()*.7);add(cr,p.x,p.z,r()*7,L.H(p.x,p.z)-.2);solid(p.x,p.z,1.2)}
  const geos=[()=>new T.BoxGeometry(2.4,2.4,2.4),()=>new T.TetrahedronGeometry(1.8),()=>new T.IcosahedronGeometry(1.6),()=>new T.TorusGeometry(1.4,.45,10,24),()=>new T.ConeGeometry(1.5,2.8,4)];
  for(let i=0;i<30;i++){const p=spot(15,240,3);if(!p)continue;const c=cols[(i+2)%5];const o=m(geos[i%5](),c,{emissive:c,emissiveIntensity:.3,roughness:.3});const y0=L.H(p.x,p.z)+5+r()*7;add(o,p.x,p.z,0,y0);const ph=r()*7;L.anim.push((dt,t)=>{o.rotation.x+=dt*.4;o.rotation.y+=dt*.6;o.position.y=y0+Math.sin(t+ph)*.8})}
  for(let i=0;i<6;i++){const p=spot(40,230,10);if(!p)continue;const o=kit('building_tower_A_blue',5.5);if(o){add(o,p.x,p.z,r()*7);solid(p.x,p.z,o.userData.r*.8)}}}
 if(E==='desert'){/* pyramids, columns, cacti, obelisks */
  for(let i=0;i<7;i++){const p=spot(60,250,22);if(!p)continue;const h=14+r()*14;const py=NS.pyramid(h);add(py,p.x,p.z,r()*1.5,L.H(p.x,p.z)-.6);solid(p.x,p.z,h*.75)}
  for(let i=0;i<40;i++){const p=spot(15,250,4);if(!p)continue;const h=2+r()*6,broken=r()>.5;const g=NS.column(h,broken,i%6);add(g,p.x,p.z,r()*7);solid(p.x,p.z,1.1)}
  const pl=[];for(let i=0;i<60;i++){const p=spot(10,250,3);if(!p)continue;const z=.7+r()*.6;pl.push({k:'cactus'+i%3,x:p.x,z:p.z,y:L.H(p.x,p.z)-.1,s:z,ry:r()*6.28});solid(p.x,p.z,.6)}
  for(let k=0;k<6;k++){const c=spot(35,220,14);if(!c)continue;for(let i=0;i<7;i++){const a=r()*6.28,d=3+r()*9,x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;pl.push({k:'palm',x,z,y:L.H(x,z)-.15,s:.7+r()*.5,ry:r()*6.28});solid(x,z,.5)}(L.oasis=L.oasis||[]).push(c)}L.group.add(NL.trees(pl,G?.q||0));
  for(let i=0;i<5;i++){const p=spot(30,220,6);if(!p)continue;const o=m(new T.CylinderGeometry(.5,1.2,12,4),'#d9c48a');add(o,p.x,p.z,Math.PI/4,L.H(p.x,p.z)+6);const tip=m(new T.ConeGeometry(.6,1.4,4),'#ffd65a',{emissive:'#ffb800',emissiveIntensity:.5});add(tip,p.x,p.z,Math.PI/4,L.H(p.x,p.z)+12.7);solid(p.x,p.z,1.3)}}
 if(E==='island'){/* palms, huts, signposts with words */
  const pl=[];for(let i=0;i<46;i++){const p=spot(10,250,4);if(!p)continue;const z=.75+r()*.55;pl.push({k:i%4?'oak':'birch',x:p.x,z:p.z,y:L.H(p.x,p.z)-.15,s:z,ry:r()*6.28});solid(p.x,p.z,.6)}L.group.add(NL.trees(pl,G?.q||0));
  const words=['HELLO','BOOK','SCHOOL','FRIEND','APPLE','HAPPY','SEA','SUN'];
  for(let i=0;i<words.length;i++){const p=spot(20,230,4);if(!p)continue;const g=new T.Group();const pole=m(new T.CylinderGeometry(.12,.12,3,6),'#7a5230');pole.position.y=1.5;g.add(pole);const lb=label('🪧 '+words[i],null,'#fff');lb.position.y=3.4;lb.scale.multiplyScalar(.5);g.add(lb);add(g,p.x,p.z,0);solid(p.x,p.z,.3)}}
}

/* ---------- building one land ---------- */
/* village props: log piles, small halls, palisades and yards */
function vProps(L,add,solid,free,cx,cz,r,hub){const ring=(d0,d1,cl)=>{for(let t=0;t<40;t++){const a=r()*Math.PI*2,d=d0+r()*(d1-d0),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(free(x,z,cl))return {x,z,a}}return null};
 for(let i=0;i<(hub?6:3);i++){const p=ring(hub?26:15,hub?52:24,4);if(!p)continue;add(NL.logPile(3+(i%2)),p.x,p.z,r()*7);solid(p.x,p.z,2)}
 for(let i=0;i<(hub?4:2);i++){const p=ring(hub?38:20,hub?62:30,6);if(!p)continue;add(NL.hut(),p.x,p.z,Math.atan2(cx-p.x,cz-p.z));solid(p.x,p.z,3.3)}
 for(let i=0;i<(hub?5:3);i++){const p=ring(hub?24:14,hub?50:24,4);if(!p)continue;add(NL.yard(),p.x,p.z,r()*7);solid(p.x,p.z,1)}
 for(let i=0;i<(hub?7:3);i++){const p=ring(hub?34:19,hub?58:28,4.5);if(!p)continue;const len=6+Math.floor(r()*3)*2,ry=-p.a+Math.PI/2;add(NL.fence(len),p.x,p.z,ry);for(let k=-len/2;k<=len/2;k+=1.5)solid(p.x+Math.cos(ry)*k,p.z-Math.sin(ry)*k,.4)}}
function buildLand(id){const ld=land(id),sd=[...id].reduce((a,c)=>a*31+c.charCodeAt(0),7)%2147483646+1;const L=makeH(ld,sd);L.ld=ld;L.id=id;L.group=new T.Group();L.col=[];L.spots=[];L.mons=[];L.npcs=[];L.anim=[];L.portals=[];L.shrines=[];L.boss=null;
 const r=L.rnd,add=(o,x,z,ry=0,y)=>{if(!o)return null;o.position.set(x,y??L.H(x,z),z);o.rotation.y=ry;L.group.add(o);return o},solid=(x,z,rr)=>L.col.push({x,z,r:rr});
 const free=(x,z,d=7)=>L.pathD(x,z)>d&&L.flats.every(f=>Math.hypot(x-f.x,z-f.z)>f.r+4)&&(L.W?.sea?Math.hypot(x,z)<NW.edge(L.W,x,z)-7:Math.hypot(x,z)<260)&&(!L.lake||Math.hypot(x-L.lake.x,z-L.lake.z)>L.lake.r+3)&&L.col.every(c=>Math.hypot(x-c.x,z-c.z)>c.r+1.5);L.free=free;
 const B=n=>KIT[`building_${n}_${ld.b}`]?`building_${n}_${ld.b}`:`building_${n}_blue`;
 const house=(n,x,z,ry,s=5)=>{const o=kit(KIT[B(n)]?B(n):`building_${n}_blue`,s);if(!o)return null;add(o,x,z,ry);solid(x,z,o.userData.r*.85);return o};
 if(id==='hub'){
  L.spawn={x:0,z:22};L.flats.push({x:0,z:0,r:30},{x:22,z:50,r:13},{x:-24,z:48,r:10},{x:-36,z:48,r:7});
  const open=LANDS.filter(l=>l.sub);open.forEach((l,i)=>{const a=-Math.PI*.92+i*(Math.PI*.84/(open.length-1)),x=Math.cos(a)*62,z=Math.sin(a)*62;L.paths.push([{x:0,z:0},{x:x*.55,z:z*.55+4},{x,z}]);L.flats.push({x,z,r:7});L.portals.push({to:l.id,x,z,ry:Math.atan2(-x,-z)})});
  L.paths.push([{x:0,z:0},{x:0,z:40},{x:-6,z:70}]);L.paths.push([{x:0,z:0},{x:34,z:12},{x:58,z:30}]);L.paths.push([{x:0,z:0},{x:-34,z:14},{x:-56,z:34}]);
  L.flats.push({x:-24,z:84,r:10}/* the sled gate: before the ground is built */,{x:58,z:32,r:12},{x:-56,z:36,r:12},{x:-6,z:72,r:10},{x:17,z:78,r:9},{x:12,z:65,r:8});/* the last two: the quiz stage and the way to it */
  L.portals.push({to:'my_'+api().who(),x:-67,z:62,ry:Math.atan2(67,-62)});L.flats.push({x:-67,z:62,r:7});L.paths.push([{x:-28,z:60},{x:-44,z:57},{x:-67,z:62}]);
 }else if(ld.my)BD.lay(L);else{
  L.spawn={x:0,z:150};const n=Math.max(1,landLes(ld).length),pts=[{x:0,z:160}];const steps=ld.pagoda?(ld.st||3):ld.cave?6:n+2;
  for(let i=1;i<=steps;i++){const t=i/steps;pts.push({x:Math.sin(t*5.2+sd%7)*48*(1-t*.3),z:160-t*310})}const W=L.W;if(W){const q=W.pts(steps,sd,L.side);pts.length=0;pts.push(...q)}{const ex=[];pts.forEach((q,i)=>{const o=pts[i-1];if(W?.corner&&o&&Math.abs(o.x-q.x)>1)ex.push({x:o.x,z:q.z-(q.z-o.z)*.5},{x:q.x,z:q.z-(q.z-o.z)*.5});ex.push(q)});L.paths.push(ex)}
  L.portals.push({to:ld.cave?ld.of:'hub',x:0,z:162,ry:Math.PI});L.flats.push({x:0,z:162,r:7});
  landLes(ld).forEach((l,i)=>{const p=pts[i+1],q=pts[i+2]||p,dx=q.x-p.x,dz=q.z-p.z,dl=Math.hypot(dx,dz)||1,sx=-dz/dl*(i%2?1:-1),sz=dx/dl*(i%2?1:-1);const x=p.x+sx*10,z=p.z+sz*10;L.paths.push([p,{x,z}]);L.flats.push({x,z,r:5});L.shrines.push({k:l.k,l,x,z,i});if(ld.sub){const px2=p.x+sx*22,pz2=p.z+sz*22;L.portals.push({to:'p_'+l.k,x:px2,z:pz2,ry:Math.atan2(x-px2,z-pz2)});L.paths.push([{x,z},{x:px2,z:pz2}]);L.flats.push({x:px2,z:pz2,r:9})}});
  const e=pts[pts.length-1];L.castle={x:e.x,z:e.z-6};if(W){const o=pts[pts.length-2],d=Math.hypot(e.x-o.x,e.z-o.z)||1;L.castle={x:e.x,z:e.z,dx:(o.x-e.x)/d,dz:(o.z-e.z)/d}}L.flats.push({x:L.castle.x,z:L.castle.z,r:W?22:14});if(ld.sub&&W){const k=pts[1].x>1?-1:1;L.sch={x:k*14,z:121};L.sch.ry=Math.atan2(-L.sch.x*.8,143-L.sch.z);L.flats.push({x:0,z:139,r:11});L.flats.push({x:L.sch.x,z:L.sch.z,r:12});L.paths.push([{x:0,z:148},{x:k*9,z:131}])}
  const vs=r()>.5?1:-1;if(ld.cave){L.dboss={x:L.castle.x,z:L.castle.z};L.castle=null;L.torch=pts}else{const nr=v=>pts.slice(1).reduce((a,q)=>Math.hypot(q.x-v.x,q.z-v.z)<Math.hypot(a.x-v.x,a.z-v.z)?q:a);L.village=W?W.village(L.side):{x:vs*84,z:14};L.paths.push([W?nr(L.village):pts[Math.floor(pts.length/2)],L.village]);L.flats.push({x:L.village.x,z:L.village.z,r:16});
  const cv=W?W.cave(L.side):null,cx=cv?cv.x:-vs*80,cz=cv?cv.z:-55;L.portals.push({to:'d_'+id,x:cx,z:cz,ry:Math.atan2(-cx,-cz)});L.paths.push([W?nr({x:cx,z:cz}):pts[Math.floor(pts.length*.7)],{x:cx,z:cz}]);L.flats.push({x:cx,z:cz,r:8})}
 }
 FN.lay(L);L.group.add(terrain(L));L.group.add(skyDome(ld));
 if(L.lake){const w=NS.water(L.lake.r+9,{shore:L.lake.r+1,sky:ld.sky[1],id:ld.id});w.position.set(L.lake.x,-1.25,L.lake.z);L.group.add(w);L.anim.push(dt=>{NS.E.t.value+=dt});
  for(let i=0;i<10;i++){const a=r()*7,d=r()*L.lake.r*.8,o=kit('waterlily_A',9,false);if(o)add(o,L.lake.x+Math.cos(a)*d,L.lake.z+Math.sin(a)*d,r()*7,-1.2)}}
 /* portals */
 L.portals.forEach(p=>{const to=land(p.to),les=landLes(to),locked=to.my?ld.id==='hub'&&!vilOk():to.pagoda?!ok2(pagLes(to)):to.cave?landMastered(land(to.of))<1:(p.to!=='hub'&&!les.length&&!FN.open(to.id));const g=new T.Group();
  const ring=new T.Mesh(new T.TorusGeometry(2.7,.5,10,32),NL.stoneMat(14,3));ring.position.y=3.3;ring.castShadow=true;g.add(ring);
  const st=new T.Mesh(new T.CylinderGeometry(3.4,3.8,.5,8),NL.stoneMat(6,1));st.position.y=.2;st.receiveShadow=true;g.add(st);
  const disc=new T.Mesh(new T.CircleGeometry(2.5,40),nearFade(new T.MeshBasicMaterial({map:swirl(),color:locked?'#777':to.c,transparent:true,opacity:locked?.35:.92,side:T.DoubleSide,depthWrite:false})));disc.position.y=3.3;g.add(disc);
  if(!locked){const gl=glow(to.c,9);gl.position.y=3.3;g.add(gl)}
  const lb=label(to.i+' '+to.n,p.to==='hub'?'Обратно в селото':to.my?(locked?'🔒 След първата ти руна':'Построй своя дом'):to.pagoda?(locked?'🔒 Вземи руната с ★★':(ST().g2.pst?.[to.id]?'⭐'.repeat(ST().g2.pst[to.id])+'☆'.repeat(3-ST().g2.pst[to.id])+' · ':'')+(ST().g2.dng?.[to.id]===today2()?'✓ Днес е победена':`✨ Ниво ${((ST().g2.dngAll||{})[to.id]||0)+1} · сандък-загадка`)):to.cave?(locked?'🔒 Научи 1 урок от тази земя с ★★':(ST().g2.dng?.[to.id]===today2()?'✓ Днес е победено':`⚔️ Подземие ниво ${((ST().g2.dngAll||{})[to.id]||0)+1}`)):ld.cave?'Обратно навън':locked?(FN.BANK[to.id]?'🔒 След първата ти руна':'🔒 Скоро: щом имаш уроци'):!les.length&&p.to!=='hub'?FN.tag(to.id):`${Math.round(pct(to)*100)}% спасено`+(ST().g2.saved[to.id]?' · 💎':''),'#ffe27a');lb.position.y=7.6;g.add(lb);p.lb=lb;
  add(g,p.x,p.z,p.ry);p.g=g;p.locked=locked;if(to.pagoda){const pg=pagodaMesh(to.pal,to.pagoda);pg.scale.setScalar(1.25);const ox=p.x-Math.sin(p.ry)*11,oz=p.z-Math.cos(p.ry)*11;add(pg,ox,oz,p.ry);solid(ox,oz,7.6);const tg=toriiMesh(to.pal);add(tg,p.x+Math.sin(p.ry)*5,p.z+Math.cos(p.ry)*5,p.ry)}L.anim.push(dt=>{disc.rotation.z-=dt*.35});solid(p.x,p.z,.1)});
 /* lesson shrines */
 L.shrines.forEach(s=>{const g=new T.Group(),c=ld.c,st=api().stars(s.l);
  const base=new T.Mesh(new T.CylinderGeometry(2,2.3,.7,6),NL.stoneMat(4,1));base.position.y=.35;base.receiveShadow=true;base.castShadow=true;g.add(base);
  const pil=new T.Mesh(new T.CylinderGeometry(.55,.75,1.6,6),NL.stoneMat(2,1));pil.position.y=1.5;pil.castShadow=true;g.add(pil);
  const cr=new T.Mesh(new T.OctahedronGeometry(.85),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:st>=2?.9:.35,roughness:.25,metalness:.2}));cr.position.y=3.4;cr.castShadow=true;g.add(cr);
  const gl=glow(c,st>=2?6:3.5);gl.position.y=3.4;g.add(gl);
  add(g,s.x,s.z,0);s.g=g;s.cr=cr;s.gl=gl;s.c=c;s.prev=L.shrines[s.i-1]||null;shrineLook(s);solid(s.x,s.z,1.9);L.anim.push((dt,t)=>{cr.rotation.y+=dt*1.2;cr.position.y=3.4+Math.sin(t*2+s.i)*.25})});
 /* castle and boss */
 if(L.castle&&L.W){const c=L.castle,o=NW.castle(ld.env),x=c.x-c.dx*10,z=c.z-c.dz*10;add(o,x,z,Math.atan2(c.dx,c.dz));solid(x,z,ld.env==='island'||ld.env==='desert'||ld.env==='crystal'?9:7);if(ld.env==='forest'){const cr=[];for(let i=0;i<9;i++){const a=i*.9,h=19+i*1.3;cr.push({k:'oak',x:x+Math.cos(a)*7,z:z+Math.sin(a)*7,y:L.H(x,z)+h-8,s:2.1+(i%3)*.4})}L.group.add(NL.trees(cr,G?.q||0))}}else if(L.castle){const o=kit(B('castle'),6.5);if(o){add(o,L.castle.x,L.castle.z-8,0);solid(L.castle.x,L.castle.z-8,o.userData.r*.8)}
  for(const sx of[-1,1]){const t=kit(B('tower_A'),5);if(t){add(t,L.castle.x+sx*13,L.castle.z-4,0);solid(L.castle.x+sx*13,L.castle.z-4,t.userData.r*.8)}const f=kit('flag_blue',9,false);if(f)add(f,L.castle.x+sx*6,L.castle.z+4,0)}}
 /* hub town */
 if(id==='hub'){const well=kit('building_well_blue',5);add(well,0,0,0);solid(0,0,well.userData.r*.9);
  const ring=[[B('home_A'),-18,-14],[B('home_B'),-24,2],['building_home_A_yellow',-16,16],['building_home_B_red',18,-16],['building_tavern_yellow',26,0],['building_home_A_red',22,18],['building_church_blue',0,-26],['building_windmill_blue',-40,-8],['building_blacksmith_blue',40,-10],['building_watermill_blue',44,20],['building_home_B_yellow',-42,18],['building_lumbermill_blue',-30,-30],['building_barracks_blue',32,-30]];
  ring.forEach(([n,x,z])=>{const o=kit(n,5);if(o){add(o,x,z,Math.atan2(-x,-z));solid(x,z,o.userData.r*.85)}});
  const mk=kit('building_market_red',5.5);add(mk,58,32,Math.atan2(-58,-32));solid(58,32,mk.userData.r*.8);L.shop={x:52,z:27};
  L.forge={x:35,z:-4};const ar=kit('building_archeryrange_blue',5.5);add(ar,-56,36,Math.atan2(56,-36));solid(-56,36,ar.userData.r*.8);L.arena={x:-49,z:31};
  const tent=kit('tent',8);add(tent,-6,74,0);solid(-6,74,tent.userData.r*.8);
  L.lamps=[];for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.2,x=Math.cos(a)*13,z=Math.sin(a)*13;const post=new T.Mesh(new T.CylinderGeometry(.13,.18,3.2,7),new T.MeshStandardMaterial({color:'#5a3d26',roughness:1}));post.position.y=1.6;const cap=new T.Mesh(new T.OctahedronGeometry(.3),new T.MeshStandardMaterial({color:'#ffb45a',emissive:'#ff9a3a',emissiveIntensity:1.2}));cap.position.y=3.4;const fl=glow('#ffd36a',3.4);fl.position.y=3.4;const gp=new T.Group();gp.add(post,cap,fl);add(gp,x,z,0);solid(x,z,.3);L.lamps.push(fl)}
  ['barrel','crate_A_big','sack','wheelbarrow','crate_open','barrel'].forEach((n,i)=>{const o=kit(n,7,false);if(o)add(o,52+Math.cos(i)*7,33+Math.sin(i)*6,i)});
  /* the crystal altar shows every land she has saved */
  const sv=ST().g2.saved;LANDS.filter(l=>l.sub).forEach((l,i)=>{const a=i/6*Math.PI*2,x=Math.cos(a)*5.5,z=Math.sin(a)*5.5;const cr=new T.Mesh(new T.OctahedronGeometry(.55),new T.MeshStandardMaterial({color:sv[l.id]?l.c:'#555',emissive:sv[l.id]?l.c:'#000',emissiveIntensity:.9,transparent:!sv[l.id],opacity:sv[l.id]?1:.35}));add(cr,x,z,0,L.H(x,z)+1.4);if(sv[l.id]){const g=glow(l.c,3);g.position.copy(cr.position);L.group.add(g)}L.anim.push((dt,t)=>{cr.rotation.y+=dt;cr.position.y=L.H(x,z)+1.4+Math.sin(t*2+i)*.15})});
  /* the pond for fishing, the campfire, the dragon's nest and bouncy mushrooms */
  {const py=L.H(22,50)+.12;L.pond={x:22,z:50,r:8,y:py};const w=new T.Mesh(new T.CircleGeometry(8,40),new T.MeshStandardMaterial({color:'#4fb6e8',transparent:true,opacity:.86,roughness:.1}));w.rotation.x=-Math.PI/2;w.position.set(22,py,50);L.group.add(w);
   const rim=new T.Mesh(new T.RingGeometry(7.8,9.4,40),new T.MeshStandardMaterial({color:'#e6d39c',roughness:1}));rim.rotation.x=-Math.PI/2;rim.position.set(22,py-.04,50);L.group.add(rim);L.col.push({x:22,z:50,r:8});
   for(let i=0;i<6;i++){const a=r()*7,d=r()*6,o=kit('waterlily_A',7,false);if(o)add(o,22+Math.cos(a)*d,50+Math.sin(a)*d,r()*7,py+.02)}
   for(let i=0;i<14;i++){const a=i/14*7+r()*.3;const rd=new T.Mesh(new T.CylinderGeometry(.05,.07,1.6+r(),4),new T.MeshStandardMaterial({color:'#5f9a3a'}));rd.position.set(22+Math.cos(a)*8.6,py+.8,50+Math.sin(a)*8.6);L.group.add(rd)}
   const pier=new T.Group();for(let i=0;i<5;i++){const pl=new T.Mesh(new T.BoxGeometry(2.4,.2,.6),new T.MeshStandardMaterial({color:'#9a6a3a'}));pl.position.set(0,.35,i*.7);pier.add(pl)}add(pier,22,40.6,0,py);
   const sg=label('🎣 Езерцето','Застани на брега и натисни E','#bff6ff');sg.position.set(22,py+4.2,40);sg.scale.multiplyScalar(.6);L.group.add(sg);
   L.home={x:-44,z:66};L.well={x:-28,z:60};L.flats.push({x:-44,z:66,r:7},{x:-28,z:60,r:4});{const ho=kit('building_home_B_yellow',5);if(ho){add(ho,-44,66,Math.atan2(44,-66));solid(-44,66,ho.userData.r*.8)}const hs=label('🏠 Моята къща','Украси я · Натисни E','#ffe7a8');hs.position.set(-44,L.H(-44,66)+8,66);hs.scale.multiplyScalar(.6);L.group.add(hs);const wl=kit('building_well_blue',4);if(wl){add(wl,-28,60,0);solid(-28,60,wl.userData.r*.8)}const ws=label('⛲ Звездният кладенец','Обща цел за седмицата','#bff6ff');ws.position.set(-28,L.H(-28,60)+5.5,60);ws.scale.multiplyScalar(.55);L.group.add(ws)}
   {/* the race paddock (L.race is the running race of nikol-life.js) */const x=39,z=63,a=Math.atan2(-x,39-z);L.gp={x,z};L.flats.push({x,z,r:9});add(RC.paddock(),x,z,a);const sd=(l,d)=>[x+Math.sin(a)*d+Math.cos(a)*l,z+Math.cos(a)*d-Math.sin(a)*l];for(const l of[-6.4,6.4])solid(...sd(l,-1),.8);solid(...sd(2.4,-2),2.6);L.gp.n=sd(-2.6,1.5);const lb=label('🏁 Атлас Гран При','Нитро, дрифт и три писти','#ffcf8a');lb.position.set(x,L.H(x,z)+8.2,z);lb.scale.multiplyScalar(.6);L.group.add(lb)}
   {/* the quiz stage */const x=17,z=78,a=Math.atan2(-x,30-z);L.qz={x,z};add(QZ.booth(),x,z,a);const sd=(l,d)=>[x+Math.sin(a)*d+Math.cos(a)*l,z+Math.cos(a)*d-Math.sin(a)*l];for(const l of[-3,0,3])solid(...sd(l,-.2),2.7);L.qz.n=sd(-3.4,5.2);const lb=label('🎤 Куиз вечер','Един въпрос за всички','#ffb0c8');lb.position.set(x,L.H(x,z)+9.2,z);lb.scale.multiplyScalar(.6);L.group.add(lb)}
   {/* the gate to the sled hill */const x=-24,z=84,a=Math.atan2(-x,39-z);L.sl={x,z};add(SL.paddock(),x,z,a);const sd=(l,d)=>[x+Math.sin(a)*d+Math.cos(a)*l,z+Math.cos(a)*d-Math.sin(a)*l];for(const l of[-4.9,4.9])solid(...sd(l,-1),.8);solid(...sd(3,-.6),1.9);L.sl.n=sd(-1.8,1.6);const lb=label('🛷 Снежно спускане','Верният отговор те ускорява','#dff2ff');lb.position.set(x,L.H(x,z)+7.8,z);lb.scale.multiplyScalar(.6);L.group.add(lb)}
   L.camp={x:10,z:38};const cf=new T.Group();for(let i=0;i<7;i++){const st=new T.Mesh(new T.DodecahedronGeometry(.4),new T.MeshStandardMaterial({color:'#7a7468'}));st.position.set(Math.cos(i/7*6.28)*1.2,.2,Math.sin(i/7*6.28)*1.2);cf.add(st)}
   for(let i=0;i<3;i++){const lg=new T.Mesh(new T.CylinderGeometry(.15,.15,1.6,6),new T.MeshStandardMaterial({color:'#6a4224'}));lg.rotation.set(Math.PI/2,i*1.05,.4);lg.position.y=.3;cf.add(lg)}
   const fl=new T.Mesh(new T.ConeGeometry(.55,1.4,7),new T.MeshBasicMaterial({color:'#ffb347',transparent:true,opacity:.9}));fl.position.y=1;cf.add(fl);const fg=glow('#ff9a3a',5);fg.position.y=1.1;cf.add(fg);
   for(let i=0;i<3;i++){const lg=new T.Mesh(new T.CylinderGeometry(.35,.35,.5,8),new T.MeshStandardMaterial({color:'#8a5a30'}));const a=i*2.1+.5;lg.position.set(Math.cos(a)*3,.25,Math.sin(a)*3);cf.add(lg)}
   add(cf,10,38,0);solid(10,38,1.3);L.anim.push((dt,t)=>{fl.scale.set(1+Math.sin(t*13)*.12,1+Math.sin(t*9)*.2,1+Math.cos(t*11)*.12);fg.scale.setScalar(4.6+Math.sin(t*7)*.6)});
   const cl=label('🔥 Огънят','Опечи риба и хапни','#ffcf8a');cl.position.set(10,L.H(10,38)+3.4,38);cl.scale.multiplyScalar(.55);L.group.add(cl);
   const nest=new T.Mesh(new T.TorusGeometry(2.4,.7,8,20),new T.MeshStandardMaterial({color:'#8a6a3a',roughness:1,flatShading:true}));nest.rotation.x=-Math.PI/2;add(nest,-24,52,0,L.H(-24,52)+.4);
   ['#ffcf5a','#7af0ff','#ff7ab8'].forEach((c,i)=>{const eg=new T.Mesh(new T.SphereGeometry(.45,12,10),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.3}));eg.scale.y=1.3;add(eg,-24.8+i*.8,52+(i%2)*.5,0,L.H(-24,52)+.7)});solid(-24,52,2.6);
   L.bouncy=[];[[-36,50],[-40,45],[-32,45]].forEach(([x,z],i)=>{const g=new T.Group(),c=['#ff6ab8','#7ad7ff','#ffcf5a'][i];const st=new T.Mesh(new T.CylinderGeometry(.5,.7,1.4,10),new T.MeshStandardMaterial({color:'#f4e6cc'}));st.position.y=.7;g.add(st);
    const cap=new T.Mesh(new T.SphereGeometry(1.7,16,10,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.15}));cap.scale.y=.55;cap.position.y=1.3;g.add(cap);for(let k=0;k<5;k++){const d2=new T.Mesh(new T.SphereGeometry(.2,8,6),new T.MeshStandardMaterial({color:'#ffffff'}));const a=k*1.3;d2.position.set(Math.cos(a)*1.1,1.9,Math.sin(a)*1.1);g.add(d2)}
    add(g,x,z,0);L.bouncy.push({x,z,cap})});const bl=label('🍄 Батутите','Стъпи отгоре и подскочи!','#ffd1e6');bl.position.set(-36,L.H(-36,48)+4.6,48);bl.scale.multiplyScalar(.55);L.group.add(bl);
   L.anim.push((dt,t)=>{if(!G||G.busy)return;const p=G.me.o.position;for(const b of L.bouncy){b.cap.scale.y+=(.55-b.cap.scale.y)*dt*8;if(Math.hypot(p.x-b.x,p.z-b.z)<1.9&&(G.vy||0)<=0){G.vy=24;b.cap.scale.y=.3;snd('open');sparks(new T.Vector3(b.x,p.y+1.5,b.z),'#ffd1e6',12,5);play(G.me,'jump',{once:true,ts:1.3})}}})}
 }
 /* subject village */
 if(L.village){const v=L.village,hs=[[B('home_A'),-9,-6],[B('home_B'),9,-7],[B('tavern'),-10,8],[B('market'),10,8],[B('home_A'),0,-13]];hs.forEach(([n,x,z],i)=>{const o=L.W&&i!==3?NW.house(ld.env,[0,1,2,0,1][i]):kit(n,5);if(o){add(o,v.x+x,v.z+z,Math.atan2(-x,-z));solid(v.x+x,v.z+z,o.userData.r*.85)}});const w=kit(B('well'),4.5);add(w,v.x,v.z,0);solid(v.x,v.z,w.userData.r);if(L.W){for(let i=0;i<4;i++)for(let t=0;t<30;t++){const a=r()*7,d=19+r()*16,x=v.x+Math.cos(a)*d,z=v.z+Math.sin(a)*d;if(!free(x,z,5))continue;const o=NW.house(ld.env,i);add(o,x,z,Math.atan2(v.x-x,v.z-z));solid(x,z,o.userData.r*.8);break}if(ld.env==='forest')vProps(L,add,solid,free,v.x,v.z,r)}else vProps(L,add,solid,free,v.x,v.z,r)}
 if(L.sch){const c=L.sch,p=c.x,q=c.z;L.school=NW.school(L,ld,p,q,c.ry,SCHOOL[ld.sub],{emo:(ch,z)=>emo(ch,z),glow:(c,z)=>glow(c,z),label:(a,b,c)=>label(a,b,c),state:()=>{const o=learned(),xp=schoolXP(ld);return x=>o[x.id]?2:xp>=x.xp?1:0}});const h=L.school.at(0,-5.5);solid(h.x,h.z,4.4);const bb=L.school.at(5,3.4);solid(bb.x,bb.z,1.4);L.school.ped.forEach(k=>solid(k.x,k.z,.7))}
 if(id==='hub')vProps(L,add,solid,free,0,0,r,1);
 /* nature: forests, single trees, rocks, mountains, clouds */
 if(ld.cave)dungeonBuild(L,add);
 if(!ld.cave){const E=ld.env,TL=[],mix={coast:['palm','palm','pine','bush'],forest:['pine','fir','fir','oak'],autumn:['oak','birch','oak','birch'],crystal:['fir','fir','oak'],island:['oak','oak','oak','bush']}[E]||['oak','pine','birch','fir','oak'],pal=k=>E==='autumn'?'autumn':E==='crystal'?'violet':undefined;
  const Q=G?.q||0,put=(x,z,k,s)=>{TL.push({k,x,z,y:L.H(x,z)-.15,s,pal:pal(k)});if(k!=='bush')solid(x,z,.75*s)};
  if(E!=='desert'){const want=[330,280,210,150][Q]*({crystal:.22,island:.4,autumn:.8,coast:.5}[E]||1)*(ld.rich?.8:1);for(let i=0,t=0;i<want&&t<want*8;t++){const a=r()*Math.PI*2,d=20+Math.sqrt(r())*232,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,6))continue;/* small groves, with open meadows between them */const gv=Math.sin(x*.045+sd%5)*Math.cos(z*.041)+.4*Math.sin((x-z)*.08);if(gv<-.25&&r()>.15)continue;put(x,z,mix[Math.floor(r()*mix.length)],.75+r()*.6);i++}
   for(let i=0;i<(Q>1?50:110);i++){const a=r()*Math.PI*2,d=16+r()*230,x=Math.cos(a)*d,z=Math.sin(a)*d;if(free(x,z,3.5))put(x,z,'bush',.6+r()*.7)}
   /* a thick wall of forest at the edge of the land */
   for(let i=0;i<[230,190,120,80][Q];i++){const a=i/[230,190,120,80][Q]*Math.PI*2+r()*.03,d=256+r()*34,x=Math.cos(a)*d,z=Math.sin(a)*d;if(L.W?.sea||L.lake&&Math.hypot(x-L.lake.x,z-L.lake.z)<L.lake.r+4)continue;TL.push({k:mix[0]==='oak'&&E!=='coast'?(r()>.5?'oak':'pine'):'pine',x,z,y:L.H(x,z)-.3,s:1+r()*.7,pal:pal()})}}
  L.group.add(NL.trees(TL,Q))}
 for(let i=0,tries=0;i<(ld.cave?180:80)&&tries<(ld.cave?2200:900);tries++){const a=r()*Math.PI*2,d=10+r()*248,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,ld.cave?30:4))continue;const o=kit('rock_single_'+'ABCDE'[Math.floor(r()*5)],ld.cave?14+r()*16:10+r()*10);add(o,x,z,r()*7);solid(x,z,o.userData.r*.8);i++}
 if(ld.cave)for(let i=0;i<64;i++){const a=i/64*Math.PI*2+r()*.1,d=300+r()*30,x=Math.cos(a)*d,z=Math.sin(a)*d;const o=kit(['mountain_A_grass_trees','mountain_B_grass','hills_A_trees'][i%3],20+r()*14);add(o,x,z,r()*7,L.H(x,z)-2)}
 else if(!L.W?.sea)L.group.add(NL.ridges(ld.rich?'#d8c28e':ld.sky[1],ld.env==='desert'?'#8a6a42':ld.env==='autumn'?'#6a4a28':ld.env==='crystal'?'#2f2a58':'#24482c'));
 if(!ld.cave){const q=G?.q||0;L.group.add(NS.stones([260,170,90,40][q]||40,()=>{const a=r()*6.283,d=8+r()*250,x=Math.cos(a)*d,z=Math.sin(a)*d;return L.pathD(x,z)>2.4&&(!L.W?.sea||L.H(x,z)>L.W.sea.lv+.6)&&L.flats.every(f=>Math.hypot(x-f.x,z-f.z)>f.r)?{x,z,y:L.H(x,z),s:.12+Math.pow(r(),4)*.9,a:r()}:null},q))}
 envDeco(L,ld,add,solid,free,r);if(L.W)NW.extras(L,ld,add,solid,free,r,G?.q||0);if(ld.rich)atmos(L,ld,free,r);
 if(!ld.cave){const dz=ld.env==='desert',dry=new T.Color('#b39a4e').convertSRGBToLinear();const gr=NL.grass(L,(x,z,k)=>(!ld.my||Math.max(Math.abs(x),Math.abs(z))>21)&&(!dz||(.5+.5*Math.sin(x*.11+Math.sin(z*.07)*2)*Math.sin(z*.13+x*.03))*.9+((L.oasis||[]).some(o=>Math.hypot(x-o.x,z-o.z)<15)?.9:0)>.62+k*.5)&&(L.W?.sea?Math.hypot(x,z)<NW.edge(L.W,x,z)-(L.W.cliff?1:9):Math.hypot(x,z)<262)&&(ld.env!=='crystal'||Math.sin(x*.09+Math.sin(z*.06)*2)+Math.sin(z*.11)>.15)&&(!L.lake||Math.hypot(x-L.lake.x,z-L.lake.z)>L.lake.r+2)&&(!L.pond||Math.hypot(x-L.pond.x,z-L.pond.z)>9.6)&&L.gcol(x,z,gcT)<(dz?.5:k*.75+.04),dz?(x,z,c)=>{c.copy(dry);if(L.oasis?.some(o=>Math.hypot(x-o.x,z-o.z)<13))c.setRGB(.13,.26,.05)}:L.gcol,G?.q||0,()=>G?.me?.o?.position);L.group.add(gr.mesh);L.anim.push(gr.tick)}
 L.clouds=[];if(ld.cave){(L.torch||[]).forEach((q,i)=>{if(!i)return;for(const sd of[-1,1]){const x=q.x+sd*7,z=q.z;const post=new T.Mesh(new T.CylinderGeometry(.18,.24,3,6),new T.MeshStandardMaterial({color:'#5a4632'}));post.position.y=1.5;const fl=glow('#ffb347',3.2);fl.position.y=3.3;const gp=new T.Group();gp.add(post,fl);add(gp,x,z,0);L.anim.push((dt,t)=>{fl.scale.setScalar(3+Math.sin(t*9+x)*.35)})}});
  for(let i=0;i<26;i++){const a=r()*7,d=20+r()*100,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,4))continue;const c=new T.Mesh(new T.OctahedronGeometry(.6+r()*.9,0),new T.MeshStandardMaterial({color:ld.c,emissive:ld.c,emissiveIntensity:.8,roughness:.2}));c.scale.y=1.8;add(c,x,z,r()*7,L.H(x,z)+.6);const gl=glow(ld.c,3);gl.position.set(x,L.H(x,z)+1,z);L.group.add(gl)}
  if(L.dboss){const ch=kit('chest',7);if(ch){add(ch,L.dboss.x+6,L.dboss.z-4,0);solid(L.dboss.x+6,L.dboss.z-4,1.2)}}}
 for(let i=0;i<0;i++){const o=kit(r()>.5?'cloud_big':'cloud_small',6+r()*5,false);if(!o)continue;o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.9}});add(o,-320+r()*640,-320+r()*640,r()*7,38+r()*25);L.clouds.push(o)}
 /* townsfolk and guides */
 const npc=async(model,x,z,nm,ico,lines,act)=>{const g=await getRig(model);g.o.scale.setScalar(1);g.o.position.set(x,L.H(x,z),z);g.o.rotation.y=Math.atan2(L.spawn.x-x,L.spawn.z-z);L.group.add(g.o);play(g,'idle');const lb=label(ico+' '+nm,null,'#ffe27a');lb.position.set(0,3.4,0);g.o.add(lb);const n={g,x,z,nm,ico,lines,act,lb};L.npcs.push(n);solid(x,z,.8);return n};
 L.ready=(async()=>{
  if(id==='hub'){await npc('elder',4,9,'Майстор Боян','🛡️',null,'boyan');await npc('j_shop',L.shop.x-3,L.shop.z-2,'Търговката Ива','🛍️',['Добре {дошъл|дошла} в моя магазин! Тук можеш да смениш героя си.'],'shop');await npc('j_smith',L.forge.x,L.forge.z,'Ковачът Митко','🔨',['Здравей, {юнако|юначке}! При мен ще намериш по-силни оръжия и брони. Научените уроци отключват по-добрата екипировка.'],'forge');await npc('rogue_hooded',L.arena.x+3,L.arena.z-2,'Треньорът Груди','⚔️',['Арената е място за повторение. Пет въпроса от научените уроци. {Готов|Готова} ли си?'],'arena');
   {const d=await npc('cr_dragon:'+DRAG.hub[1],-24,47.5,DRAG.hub[0],'🐉',null,'dragon');d.g.o.scale.setScalar(1.3);d.lb.position.y=4.2}
   await npc('j_mech',...L.gp.n,'Механичката Рени','🔧',null,'race');await npc('teacherf',...L.qz.n,'Водещата Мира','🎤',null,'quiz');
   await npc('v10',...L.sl.n,'Дядо Пешо','🛷',null,'sled');
   await npc('j_fish',26,39.5,'Рибарят Стоян','🎣',['Здравей! Застани на брега на езерцето и натисни E, за да хвърлиш въдицата.','Чакай „❗ Кълве!“ и тогава дръпни бързо. Големите риби се хващат само с верен отговор!','После опечи рибата на огъня и я хапни: ставаш по-бърза и получаваш +1 ❤️.'],null);
   for(const [m2,ph,R2] of [['j_walk1',0,19],['j_walk2',2.1,21],['j_walk3',4.2,18]]){const w=await getRig(m2);L.group.add(w.o);play(w,'walk');let a=ph;L.anim.push(dt=>{w.mx.update(dt);a+=dt*.08;const x=Math.cos(a)*R2,z=Math.sin(a)*R2;w.o.position.set(x,L.H(x,z),z);w.o.rotation.y=-a})}}
  else if(L.village){const v=L.village,tp=L.school?L.school.at(1.6,2.6):{x:v.x+4,z:v.z+3};const tn=await npc(['nature','math','hist'].includes(ld.id)?'teacherm':'teacherf',tp.x,tp.z,SCHOOL[ld.sub]?.t||'Учителят','🎓',null,'trainer');tn.bang=label('❗',null,'#ffe27a');const qd=QDEF[ld.id];if(qd){const qn=await npc(qd.model,v.x-6,v.z+5,qd.nm,qd.ico,null,'quest');qn.bang=label('❗',null,'#7ae0ff');qn.bang.position.set(0,4.6,0);qn.bang.visible=false;qn.g.o.add(qn.bang)}tn.bang.position.set(0,4.6,0);tn.bang.visible=false;tn.g.o.add(tn.bang);{const w=NW.WELCOME[ld.id],k=L.sch?Math.sign(L.sch.x):1;if(w)for(const [q,x,z] of[[w.a,-k*3,134.5],[w.b,-k*5.6,136.6]]){const n=await npc(q[0],x,z,q[1],q[2],w.t.slice(1),'greet');n.g.o.rotation.y=Math.atan2(-x,144-z);n.w=w}}const dg=DRAG[ld.id];if(dg){const d=await npc('cr_dragon:'+dg[1],v.x,v.z+14,dg[0],'🐉',null,'dragon');d.g.o.scale.setScalar(1.2);d.lb.position.y=4}}
  if(!ld.cave){const dg=DRAG[ld.id]||DRAG.hub;dragonFly(L,dg[1]);if(ld.sub)dragonFly(L,['#ff9a5a','#c9a6ff','#7af0ff'][Math.floor(r()*3)])}
  /* wandering monsters in subject lands */
  if(ld.cave){const ros=dth(ld).mons;const pts=L.torch||[];for(let i=1;i<pts.length;i++){for(const sd of(i%2?[1]:[-1,1])){const x=pts[i].x+sd*(3+r()*4),z=pts[i].z+r()*6,e=ros[(i*2+(sd>0?1:0))%ros.length];const m=await spawnMon(L,e[0],x,z,e[2]?{nm:e[2]}:{});m.cave=1}}
   if(ST().g2.dng?.[id]!==today2()){{const bs=ld.pagoda?ld.pboss:dth(ld).boss;L.boss=await spawnMon(L,bs[0],L.dboss.x,L.dboss.z,{boss:1,s:bs[1],nm:ld.foe,sub:'Пазител на съкровището',trick:null})}L.boss.cave=1;play(L.boss.g,'cheer')}}
  if(ld.sub){const types=({coast:['skeleton_minion','cr_crab','cr_slime:#3fd6c8','skeleton_rogue'],forest:['cr_mush','cr_spider','skeleton_rogue','cr_slime:#7ad44a'],autumn:['cr_mush:#d9733a','cr_bat','skeleton_mage','cr_wisp:#ffb35a'],crystal:['cr_golem:#9d8fd8','cr_wisp:#c9a6ff','skeleton_warrior','cr_slime:#b07aff'],desert:['cr_golem:#d9b36a','cr_spider:#c98a3a','skeleton_rogue','skeleton_warrior'],island:['cr_crab','cr_slime:#4fd6ff','cr_bat','skeleton_minion']})[ld.env]||['skeleton_minion','skeleton_rogue','skeleton_mage','cr_slime'];const n=10+landLes(ld).length;
   for(let i=0,tries=0;i<n&&tries<300;tries++){const a=r()*Math.PI*2,d=25+r()*220,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,6)||L.H(x,z)<-1||Math.hypot(x-L.spawn.x,z-L.spawn.z)<30||L.shrines.some(s=>Math.hypot(x-s.x,z-s.z)<14))continue;const m=await spawnMon(L,types[i%types.length],x,z);i++}
   if(L.castle&&pct(ld)>=1&&(!ST().g2.saved[id]||rematch(id)))await spawnBoss(L)}
 })();
 L.born=performance.now();return L}
async function spawnMon(L,type,x,z,opt={}){const g=await getRig(type),s=(opt.s||1)*(opt.boss||opt.plain?1:1+Math.min(.6,tier()*.06));g.o.scale.setScalar(s);g.o.position.set(x,L.H(x,z),z);g.o.rotation.y=Math.random()*7;L.group.add(g.o);play(g,'idle');
 const m={g,type,home:{x,z},x,z,tx:x,tz:z,wt:Math.random()*3,st:'wander',hp:3,max:3,boss:!!opt.boss,s,nm:opt.nm||({skeleton_minion:'Скелет-слуга',skeleton_rogue:'Скелет-крадец',skeleton_mage:'Скелет-магьосник',skeleton_warrior:'Скелет-воин'}[type])||CRE[creBase(type)]?.nm||'Чудовище',trick:opt.trick!==undefined?opt.trick:CRE[creBase(type)]?.tr||null};
 if(opt.boss){if(!BS.is(m)){const gl=glow('#b06bff',5);gl.material.opacity=.2;gl.position.y=1.8;g.o.add(gl)}const lb=label('👑 '+m.nm,opt.sub||'Пазител на кристала','#ff9de2');lb.position.y=3.6;lb.scale.multiplyScalar(.5);g.o.add(lb);m.lbB=lb;m.st='guard'}
 if(!opt.boss&&!opt.plain){const f=foeStats();m.lv=f.lv;const lb=label('💀 Ниво '+f.lv,null,'#ffb3b3');lb.scale.multiplyScalar(.42/s);lb.position.y=2.6;g.o.add(lb);m.lbL=lb}
 L.mons.push(m);return m}
/* the forest guardian comes back each time the land is entered, also after its crystal is home */
const rematch=id=>id==='nature';
async function spawnBoss(L){if(L.boss)return;const c=L.castle;const own=L.id==='nature';L.boss=await spawnMon(L,own?BS.KIND:'skeleton_warrior',c.x,c.z+2,{boss:1,s:own?2:2.3,nm:L.ld.foe});if(!own)play(L.boss.g,'cheer')}

/* ---------- UI ---------- */
function css(){if(document.getElementById('nkGcss'))return;const s=document.createElement('style');s.id='nkGcss';s.textContent=`
#nkG{position:fixed;inset:0;z-index:10050;background:#000;color:#fff;font:16px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;user-select:none;-webkit-user-select:none;overflow:hidden;touch-action:none}
#nkG canvas.gC{position:absolute;inset:0;width:100%;height:100%;display:block;transition:filter 1.2s;filter:saturate(1.16) contrast(1.05)}#nkG .gVig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 58%,rgba(24,12,48,.36) 100%)}
#nkG button{font:inherit;color:inherit;cursor:pointer;border:0}
#nkG .gGoalW{position:absolute;left:14px;top:14px;display:flex;gap:8px;align-items:flex-start;max-width:min(560px,calc(100% - 200px))}
#nkG .gX{width:44px;height:44px;border-radius:14px;background:rgba(20,16,40,.6);font-size:18px;flex:none}
#nkG .gGoal{background:rgba(20,16,40,.66);backdrop-filter:blur(6px);border:2px solid rgba(255,214,90,.7);border-radius:16px;padding:8px 14px;min-height:44px;text-align:left}
#nkG .gGoal small{display:block;font-size:12px;color:#ffd65a;font-weight:800;letter-spacing:.04em;text-transform:uppercase}
#nkG .gGoal b{font-size:16px}
#nkG .gXp{margin:4px 0 12px;font-size:14px}#nkG .gXp .bar{height:10px;border-radius:6px;background:#e7dcc6;overflow:hidden;margin-top:5px}#nkG .gXp .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--c),#ffd65a)}
#nkG .gSpH{margin:14px 0 6px;font-size:17px}#nkG .gSpH i{font-style:normal;opacity:.6;font-size:14px}#nkG .gSpN{margin:0 0 6px;font-size:15px;opacity:.8}#nkG .gSpG{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
#nkG .gSpC{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:10px;border-radius:16px;background:#f6efe1;border:2px solid #e3d6bd;color:#2a2340;min-height:44px;cursor:pointer}
#nkG .gSpC .art{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#fff 0,var(--c) 55%,#2a2340 100%);box-shadow:0 0 18px var(--c)}
#nkG .gSpC .art i{font-style:normal;font-size:46px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}
#nkG .gSpC.can .art{animation:gSpPulse 1.2s ease-in-out infinite}#nkG .gSpC.can{border-color:var(--c)}#nkG .gSpC.lock{opacity:.55;cursor:default}#nkG .gSpC.lock .art{filter:grayscale(.85)}
#nkG .gSpC b{font-size:15px}#nkG .gSpC small{font-size:12px;line-height:1.3;color:#5a5070}#nkG .gSpC em{font-style:normal;font-weight:800;font-size:13px;color:#7b4cc9}
@keyframes gSpPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@media (prefers-reduced-motion:reduce){#nkG .gSpC.can .art{animation:none}}

#nkG .gInv{position:absolute;left:50%;top:84px;transform:translateX(-50%);z-index:30;background:rgba(20,16,40,.9);border:2px solid #7ae0ff;border-radius:16px;padding:10px 14px;color:#fff;display:flex;flex-direction:column;gap:6px;align-items:center;text-align:center;max-width:min(360px,92vw)}
#nkG .gInv div{display:flex;gap:8px}

#nkG .gGoal .gQ{display:block;font-style:normal;font-size:13px;font-weight:700;color:#bfe8ff;margin-top:3px;border-top:1px solid rgba(255,255,255,.18);padding-top:3px}
@font-face{font-family:Philosopher;font-weight:700;font-display:swap;src:url(assets/fonts/ph-c.woff2) format('woff2');unicode-range:U+0400-04FF,U+2116}@font-face{font-family:Philosopher;font-weight:700;font-display:swap;src:url(assets/fonts/ph-l.woff2) format('woff2');unicode-range:U+0000-00FF,U+2010-2027}
#nkG .gMiniW{position:absolute;right:14px;top:14px;width:150px;height:150px;border-radius:50%;overflow:hidden;border:5px solid #6b4423;outline:2px solid #d8a83c;box-shadow:0 6px 20px rgba(0,0,0,.45);background:#e6d2a0;padding:0}
#nkG .gMiniW canvas{width:100%;height:100%;display:block}
#nkG .gMiniW span{position:absolute;bottom:6px;left:50%;transform:translateX(-50%);background:rgba(20,16,40,.75);border-radius:9px;padding:1px 8px;font-size:12px;font-weight:800}
#nkG .gStat{position:absolute;left:14px;bottom:14px;display:flex;align-items:center;gap:10px;background:rgba(20,16,40,.62);border-radius:22px;padding:8px 14px 8px 8px}
#nkG .gLv{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:18px;background:conic-gradient(#ffd65a var(--p),rgba(255,255,255,.15) 0);position:relative}
#nkG .gLv::before{content:"";position:absolute;inset:5px;border-radius:50%;background:#2a2150}
#nkG .gLv b{position:relative}
#nkG .gHp{font-size:20px;letter-spacing:1px}
#nkG .gHp i{font-style:normal;opacity:.25}
#nkG .gCoin{font-weight:800;font-size:14px;color:#ffe27a}
#nkG .gMisB{position:absolute;right:28px;bottom:286px;width:52px;height:52px;border-radius:50%;background:#ffcf4a;border:3px solid #fff;font-size:24px;box-shadow:0 6px 16px rgba(0,0,0,.35);display:grid;place-items:center;padding:0;cursor:pointer;animation:gMisP 2.4s ease-in-out infinite}#nkG .gMisB small{position:absolute;bottom:-6px;right:-4px;font-size:10px;background:#2a2340;color:#fff;border-radius:6px;padding:1px 4px}#nkG .gMisB em{position:absolute;top:-6px;right:-6px;font-style:normal;font-size:12px;font-weight:900;background:#ff5a6a;color:#fff;border-radius:10px;padding:0 6px}#nkG .gMisB em:empty{display:none}@keyframes gMisP{50%{box-shadow:0 0 0 6px #ffcf4a55,0 6px 16px rgba(0,0,0,.35)}}
@media (pointer:coarse),(max-width:700px){#nkG .gMisB{width:44px;height:44px;font-size:20px;right:16px;bottom:230px}#nkG .gMisB small{display:none}}#nkG.inBat .gMisB,#nkG .inBat .gMisB{display:none}
#nkG .gCard.gMisC{width:min(860px,100%);background:#fff7e6}#nkG .gMisP{margin:4px 0 12px;font-size:14px;opacity:.8}
#nkG .gMis{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
#nkG .gMi{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;padding:14px 14px 12px;border-radius:18px;background:#fff;border:3px solid #eadfc8;color:#2a2340;cursor:pointer;box-shadow:0 4px 0 #e3d6bd;transition:transform .12s;min-height:150px;font:inherit}
#nkG .gMi:hover{transform:translateY(-3px)}#nkG .gMi .ct{font-size:11px;font-weight:900;letter-spacing:.3px;color:#8a6a2a;text-transform:uppercase}#nkG .gMi i{font-style:normal;font-size:34px;line-height:1}#nkG .gMi b{font-size:15px;line-height:1.25}#nkG .gMi small{font-size:12px;opacity:.7}#nkG .gMi em{font-style:normal;font-size:12px;color:#2f8f5b;font-weight:700}
#nkG .gMi u{margin-top:auto;text-decoration:none;font-weight:900;font-size:13px;background:#2a2340;color:#fff;border-radius:10px;padding:5px 10px}
#nkG .gMi.pin{border-color:#ffb92e;background:#fff3d1;box-shadow:0 4px 0 #e8a21c,0 0 0 4px #ffcf4a55}#nkG .gMi.pin u{background:#e8a21c}
#nkG .gMi.rdy{border-color:#3fbf73}#nkG .gMi.rdy u{background:#2f8f5b}
#nkG .gMi .pb{width:100%;height:14px;background:#eee4cf;border-radius:8px;position:relative;overflow:hidden}#nkG .gMi .pb i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#ffcf4a,#ff9a2e);border-radius:8px}#nkG .gMi .pb small{position:absolute;inset:0;text-align:center;font:800 10px/14px system-ui;opacity:1}
#nkG .gAtk{position:absolute;right:28px;bottom:224px;width:52px;height:52px;border-radius:50%;background:#ff7a59;border:3px solid #fff;font-size:24px;box-shadow:0 6px 16px rgba(0,0,0,.35);display:grid;place-items:center;color:#fff;padding:0;cursor:pointer}
#nkG .gAtk small{position:absolute;bottom:-6px;right:-4px;font-size:10px;background:#2a2340;color:#fff;border-radius:6px;padding:1px 4px}
@media (pointer:coarse),(max-width:700px){#nkG .gAtk{width:44px;height:44px;font-size:20px;right:16px;bottom:178px}#nkG .gAtk small{display:none}}
#nkG .inBat .gAtk,#nkG.inBat .gAtk{display:none}
#nkG .gWait{text-align:center;padding:14px 6px;font-size:18px}
#nkG .gWait .pt{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px;font-size:14px}
#nkG .gWait .pt span{background:rgba(255,255,255,.12);border-radius:10px;padding:4px 10px}
#nkG .gWait .pt span.on{background:#ffd65a;color:#2a2340;font-weight:800}
#nkG .gOnl .r button.f{background:#d9485f}
#nkG .gCard.gTome{width:min(1020px,100%);height:min(700px,calc(100% - 16px));max-height:none;padding:12px 16px 10px;background:radial-gradient(circle at 30% 20%,#8a4f28,#5a2e14 70%);border:3px solid #c89b3c;border-radius:20px;box-shadow:0 24px 70px rgba(0,0,0,.55),inset 0 0 0 6px rgba(0,0,0,.18);color:#3a2a1a;display:flex;flex-direction:column;overflow:hidden;font-family:Georgia,'Times New Roman',serif}
#nkG .tmTop{display:flex;justify-content:space-between;align-items:center;color:#ffd98a;font-size:21px;font-weight:700;letter-spacing:.03em;text-shadow:0 2px 0 rgba(0,0,0,.4);padding:0 4px 6px}
#nkG .tmTop .gB{min-height:40px;font-family:inherit}
#nkG .tmMarks{display:flex;gap:4px;overflow-x:auto;padding:0 10px;flex:none;scrollbar-width:none}
#nkG .tmMarks button{flex:none;background:var(--mc);color:#fff;border:0;border-radius:10px 10px 0 0;padding:7px 11px 9px;font:700 13px system-ui,sans-serif;opacity:.72;transform:translateY(4px);transition:transform .15s,opacity .15s;cursor:pointer;box-shadow:0 -2px 0 rgba(255,255,255,.25) inset}
#nkG .tmMarks button:hover{opacity:.95;transform:translateY(1px)}
#nkG .tmMarks button.on{opacity:1;transform:translateY(0);box-shadow:0 -3px 10px rgba(0,0,0,.35)}
#nkG .tmPages{flex:1;min-height:0;display:grid;grid-template-columns:38% 62%;background:#efe0bd;border-radius:8px;position:relative;overflow:hidden;box-shadow:inset 0 0 40px rgba(120,80,30,.35),0 4px 0 #d8c59b,0 8px 0 #c7b085}
#nkG .tmPages::after{content:'';position:absolute;left:38%;top:0;bottom:0;width:44px;transform:translateX(-50%);background:linear-gradient(90deg,rgba(0,0,0,0),rgba(90,50,10,.28) 48%,rgba(255,255,255,.25) 52%,rgba(0,0,0,0));pointer-events:none}
#nkG .tmPages .pg{padding:20px 26px 14px;overflow:auto;position:relative;background:radial-gradient(circle at 50% 40%,#fbf3dc,#efe0bd 85%)}
#nkG .tmPages .pg.l{text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}
#nkG .pg.l .ic{font-size:76px;line-height:1;margin-top:8px;filter:drop-shadow(0 6px 6px rgba(80,40,0,.3));animation:tmBob 3s ease-in-out infinite}
#nkG .pg.l h2{margin:4px 0 0;font-size:30px;color:#6a3a14}
#nkG .pg.l .sub{font-style:italic;font-size:15px;line-height:1.45;margin:2px 8px;color:#5b4430}
#nkG .pg.l .orn{font-size:26px;color:#b0702c;opacity:.8}
#nkG .pg.l .who{margin-top:auto;background:rgba(255,250,235,.7);border:1px solid #d6bd8c;border-radius:14px;padding:10px 14px;display:grid;gap:2px;width:100%}
#nkG .pg.l .who i{font-style:normal;font-size:34px}
#nkG .pg.l .who small{font-size:13px;opacity:.8}
#nkG .pg.l .who span{font:600 13px system-ui,sans-serif}
#nkG .tmPages .pn{text-align:center;font-size:12px;color:#9b7f57;margin-top:12px;font-style:italic}
#nkG .pg.r{font-family:system-ui,sans-serif}
#nkG .pg.r h4{font-family:Georgia,serif;color:#7a4422;font-size:18px;margin:14px 0 6px;border-bottom:1px dashed #c9a96e;padding-bottom:3px}
#nkG .pg.r h4:first-child{margin-top:0}
#nkG .pg.r .gItems>div,#nkG .pg.r .gItems>button,#nkG .pg.r .gLes>div,#nkG .pg.r .gLes>button{background:#fffaf0;border:1px solid #dcc59a;box-shadow:0 2px 0 #d8c094}
#nkG .pg.r.flip{transform-origin:left center;animation:tmFlip .45s ease-out}
#nkG .pg.r.flip.back{transform-origin:right center;animation:tmFlipB .45s ease-out}
@keyframes tmFlip{0%{transform:perspective(1400px) rotateY(-75deg);opacity:.3}100%{transform:none;opacity:1}}
@keyframes tmFlipB{0%{transform:perspective(1400px) rotateY(75deg);opacity:.3}100%{transform:none;opacity:1}}
@keyframes tmBob{50%{transform:translateY(-6px) rotate(-3deg)}}
#nkG .tmFoot{display:flex;justify-content:space-between;align-items:center;color:#f3d9a0;font-size:13px;padding:8px 4px 0;gap:8px}
#nkG .tmFoot button{background:rgba(255,217,138,.15);color:#ffe2a8;border:1px solid rgba(255,217,138,.5);border-radius:10px;padding:6px 12px;font:700 13px system-ui,sans-serif;cursor:pointer}
#nkG .tmFoot button:disabled{opacity:.35;cursor:default}
@media (max-width:700px){#nkG .gCard.gTome{height:calc(100% - 8px);padding:8px 8px 6px;border-radius:14px}#nkG .tmTop{font-size:16px}#nkG .tmPages{grid-template-columns:1fr;grid-template-rows:auto 1fr}#nkG .tmPages::after{display:none}#nkG .tmPages .pg.l{flex-direction:row;flex-wrap:wrap;justify-content:flex-start;text-align:left;padding:10px 12px;gap:4px 10px;border-bottom:2px solid #d6bd8c}#nkG .pg.l .ic{font-size:36px;margin:0;animation:none}#nkG .pg.l h2{font-size:20px}#nkG .pg.l .sub{flex-basis:100%;font-size:12px;margin:0}#nkG .pg.l .orn,#nkG .pg.l .who,#nkG .pg.l .pn{display:none}#nkG .tmPages .pg.r{padding:12px}#nkG .tmFoot span{display:none}}
@media (min-width:701px) and (min-height:560px){#nkG div.gBat{bottom:16px;width:min(620px,calc(100% - 24px));background:rgba(255,250,240,.93);backdrop-filter:blur(4px);max-height:62%;overflow:auto}}
#nkG .gCallIn{position:absolute;left:50%;top:84px;transform:translateX(-50%);z-index:40;background:#2a1450f2;border:2px solid #ffcf4a;border-radius:16px;padding:12px 16px;color:#fff;text-align:center;box-shadow:0 10px 30px #0009;max-width:calc(100% - 24px);animation:gPopIn .3s}#nkG .gCallIn b{display:block;font-size:17px}#nkG .gCallIn span{display:block;margin:4px 0 8px;opacity:.9}#nkG .gCallIn div{display:flex;gap:8px;justify-content:center}@keyframes gPopIn{from{transform:translate(-50%,-10px);opacity:0}}#nkG .gCall{margin-left:auto;padding:4px 10px;font-size:13px}#nkG .gBat .gSp{display:block;overflow:visible}
#nkG .gHandF{position:absolute;left:50%;top:35%;transform:translate(-50%,-50%);z-index:12;pointer-events:none;display:flex;justify-content:center}
#nkG .gHandF .gSp{display:block;pointer-events:auto;background:rgba(24,16,48,.62);backdrop-filter:blur(4px);border-radius:22px;padding:8px 16px 4px;box-shadow:0 10px 30px #0006}
#nkG .gHandF .gAura{color:#fff;justify-content:center}#nkG .gHandF .gAura b{color:#ffd65a}#nkG .gHandF .gAura i{background:#ffffff22;border-color:#ffffff55}
#nkG .gHandF .gSp .gHand{padding:14px 6px 8px;gap:10px;overflow:visible !important;padding-top:22px !important;justify-content:center}
#nkG .gHandF .gSp button.gCard2{width:92px;min-width:92px;height:126px;border-radius:14px}#nkG .gHandF .gSp .gCard2 i{font-size:42px}#nkG .gHandF .gSp .gCard2 span{font-size:11px;max-width:84px;max-height:26px}
#nkG .gHandF .gSp .gCard2:nth-child(1){transform:rotate(-8deg) translateY(10px)}#nkG .gHandF .gSp .gCard2:nth-child(2){transform:rotate(-4deg) translateY(3px)}#nkG .gHandF .gSp .gCard2:nth-child(4){transform:rotate(4deg) translateY(3px)}#nkG .gHandF .gSp .gCard2:nth-child(5){transform:rotate(8deg) translateY(10px)}
#nkG .gHandF .gSp .gCard2.on{transform:translateY(-16px) scale(1.12) !important;z-index:2}#nkG .gHandF .gSp .gCard2:not(.no):hover{transform:translateY(-10px) scale(1.06);z-index:2}
#nkG .gHandF.used{opacity:.25;pointer-events:none;transition:opacity .3s}
#nkG .gCastC{position:absolute;left:50%;top:42%;z-index:26;width:170px;height:236px;margin:-118px 0 0 -85px;border-radius:20px;border:4px solid #fff;background:linear-gradient(165deg,var(--cc),#3a2c6e 75%,#1e163c);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px;text-align:center;box-shadow:0 0 40px var(--cc),0 0 90px var(--cc),0 20px 50px #0008;animation:gCastIn .45s cubic-bezier(.2,1.6,.4,1);pointer-events:none}
#nkG .gCastC i{font-style:normal;font-size:72px;filter:drop-shadow(0 4px 6px #0009)}#nkG .gCastC b{font-size:17px;text-shadow:0 2px 3px #000}#nkG .gCastC small{font-size:11px;opacity:.9;line-height:1.25}#nkG .gCastC em{font-style:normal;font-weight:900;font-size:13px}
#nkG .gCastC u{position:absolute;top:-12px;left:-12px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#ffd65a 45%,#ff8a2e);color:#2a1400;font:900 16px/30px system-ui;text-decoration:none;border:2px solid #fff}
#nkG .gCastC.go{transition:all .5s ease-in;transform:translateY(-120px) scale(.3);opacity:0;filter:brightness(2.2)}
@keyframes gCastIn{from{transform:scale(.2) rotate(-12deg);opacity:0}}
@media (max-width:700px){#nkG .gHandF{top:36%}#nkG .gHandF .gSp{padding:6px 8px 2px}#nkG .gHandF .gSp button.gCard2{width:62px;min-width:62px;height:88px}#nkG .gHandF .gSp .gCard2 i{font-size:28px}#nkG .gHandF .gSp .gCard2 span{font-size:9px;max-width:56px}#nkG .gHandF .gSp .gHand{gap:5px}}
#nkG .gAura{display:flex;align-items:center;gap:4px;margin:0 0 4px;font-size:13px;color:#2a2340;font-weight:700}#nkG .gAura b{color:#b8650a;margin-right:4px}#nkG .gAura i{width:15px;height:15px;border-radius:50%;background:#2a234014;border:2px solid #2a234033;transition:.3s}#nkG .gAura i.on{background:radial-gradient(circle at 40% 35%,#fff,#ffd65a 45%,#ff8a2e);border-color:#e0a020;box-shadow:0 0 8px #ffb52e}#nkG .gAura small{margin-left:4px;opacity:.8}
:is(#nkG .gBat,#nkG .gHandF) .gSp .gHand{display:flex;gap:8px;overflow-x:auto;padding:10px 4px 6px;margin-bottom:4px}
:is(#nkG .gBat,#nkG .gHandF) .gSp button.gCard2{flex:none;position:relative;width:72px;min-width:72px;height:98px;border-radius:12px;border:2px solid #fff;background:linear-gradient(165deg,var(--cc) 0%,#3a2c6e 78%,#1e163c 100%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;box-shadow:0 4px 10px #0005;cursor:pointer;transition:transform .15s;font-size:10px}
:is(#nkG .gBat,#nkG .gHandF) .gSp .gCard2 i{font-style:normal;font-size:32px;filter:drop-shadow(0 2px 3px #0008)}:is(#nkG .gBat,#nkG .gHandF) .gSp .gCard2 span{font-size:9.5px;font-weight:800;line-height:1.1;text-align:center;max-width:64px;max-height:22px;overflow:hidden;white-space:normal;text-shadow:0 1px 2px #000}
:is(#nkG .gBat,#nkG .gHandF) .gSp .gCard2 u{position:absolute;top:-8px;left:-8px;width:23px;height:23px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#ffd65a 45%,#ff8a2e);color:#2a1400;font:900 12px/19px system-ui;text-decoration:none;text-align:center;border:2px solid #fff;box-shadow:0 1px 4px #0006}
:is(#nkG .gBat,#nkG .gHandF) .gSp .gCard2 .pw{position:absolute;bottom:4px;right:6px;font:800 9px system-ui;opacity:.9}:is(#nkG .gBat,#nkG .gHandF) .gSp .gCard2 .ky{position:absolute;top:4px;right:6px;font:800 9px system-ui;opacity:.55}
#nkG .gTrick{margin-top:4px;font-size:12px;font-weight:700;color:#ffe9a8;background:rgba(0,0,0,.35);border-radius:8px;padding:3px 8px}
#nkG .gQuit{margin-left:auto;padding:4px 10px !important;font-size:13px !important;min-height:0 !important}
#nkG.gCasting .gBat,#nkG.gCasting .gHandF{opacity:.1;pointer-events:none}
#nkG .gBat,#nkG .gHandF{transition:opacity .25s}
#nkG .gPk{max-width:min(640px,94vw)}#nkG .gPk b,#nkG .gPk small{display:block}#nkG .gPk b{font-size:18px;margin-bottom:2px}
#nkG .gMem{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}
#nkG .gMem button{position:relative;min-height:96px;border-radius:12px;border:2px solid var(--c);background:linear-gradient(160deg,var(--c),#2a1a4a);color:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer;padding:6px;transition:transform .25s}
#nkG .gMem button .fr{display:none}#nkG .gMem button .bk{font-size:30px}
#nkG .gMem button.up{background:#fffaf0;color:#2a1a10;transform:rotateY(0) scale(1.03)}#nkG .gMem button.up .fr{display:block}#nkG .gMem button.up .bk{display:none}
#nkG .gMem button.a.up{background:#eefbff}#nkG .gMem button.ok{background:#dcffe6 !important;border-color:#3bbf6a;opacity:.85}
@media (max-width:560px){#nkG .gMem{grid-template-columns:repeat(2,1fr)}#nkG .gMem button{min-height:70px}}
#nkG .gMatch{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}#nkG .gMatch>div{display:flex;flex-direction:column;gap:8px}
#nkG .gMatch button{border-radius:12px;border:2px solid #d9cdb8;background:#fffaf0;color:#2a1a10;font:inherit;font-size:13px;font-weight:700;padding:8px;cursor:pointer;text-align:left;border-left:8px solid var(--mk,#d9cdb8)}
#nkG .gMatch button.sel{border-color:var(--c);box-shadow:0 0 0 3px var(--c)}#nkG .gMatch button.ok{background:#e9ffe9}#nkG .gMatch button.no{background:#ffe1e1;animation:gShake .3s}
@keyframes gShake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
#nkG .gPk .ft{display:flex;justify-content:space-between;align-items:center}
#nkG .gClimb{position:absolute;top:70px;left:50%;transform:translateX(-50%);z-index:12;background:rgba(20,14,40,.85);border:2px solid #ffd65a;border-radius:14px;padding:6px 14px;color:#fff;text-align:center;font-size:22px}
#nkG .gClimb small{display:block;font-size:12px;opacity:.85}#nkG .gClimb.late{border-color:#ff5a5a;color:#ffc2c2}
#nkG .gDeck{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:6px 0}
#nkG .gDeck button{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:12px;border:2px solid rgba(0,0,0,.15);background:#fffaf0;color:#3a2a1a;opacity:.55;filter:grayscale(.6);cursor:pointer;font:inherit}
#nkG .gDeck button.on{opacity:1;filter:none;border-color:var(--cc);background:linear-gradient(180deg,#fff,#fff3d6);box-shadow:0 0 0 2px var(--cc),0 4px 10px rgba(0,0,0,.2)}
#nkG .gDeck button.on::after{content:'✓';position:absolute;top:2px;right:6px;font-weight:900;color:#2f8f5b}
#nkG .gDeck i{font-style:normal;font-size:26px}#nkG .gDeck b{font-size:12px;line-height:1.1;text-align:center}#nkG .gDeck small{font-size:11px;opacity:.8}
#nkG .gPrev{display:flex;align-items:center;justify-content:center;gap:6px;margin:0 0 4px;background:radial-gradient(circle at 50% 60%,rgba(255,226,122,.35),transparent 65%);border-radius:16px}
#nkG .gPrev img{height:210px;width:auto;max-width:60%;object-fit:contain;filter:drop-shadow(0 6px 8px rgba(0,0,0,.35))}
#nkG .gPrev .gB{min-width:44px;font-size:20px !important;padding:6px 10px !important}
@media (max-width:640px){#nkG .gPrev img{height:160px}}
#nkG .gFish{position:absolute;left:50%;bottom:110px;transform:translateX(-50%);z-index:30;background:rgba(18,32,48,.92);border:2px solid #7af0ff;border-radius:16px;padding:12px 16px;min-width:260px;max-width:min(520px,92vw);text-align:center;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.4)}
#nkG .gFish p{margin:6px 0 8px;font-size:14px}#nkG .gFish .qW{background:#fff8ec;color:#2a1a10;border-radius:12px;padding:8px;margin-top:8px;text-align:left}
:is(#nkG .gBat,#nkG .gHandF) .gSp .gCard2.on{transform:translateY(-8px) scale(1.06);border-color:#ffd65a;box-shadow:0 0 0 2px #ffd65a,0 0 18px var(--cc),0 6px 14px #0006}:is(#nkG .gBat,#nkG .gHandF) .gSp .gCard2.no{filter:grayscale(.85) brightness(.75);cursor:not-allowed;opacity:1}
#nkG .gHair{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:6px;margin-bottom:8px}#nkG .gHair button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:14px;background:#f3ead9;border:2px solid #e3d6bd;font:800 12px system-ui;color:#2a2340;cursor:pointer}#nkG .gHair button i{font-style:normal;font-size:24px}#nkG .gHair button.on{border-color:#7b4cc9;background:#fff;box-shadow:0 0 10px #7b4cc966}
#nkG .gHc{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px}#nkG .gHc button{width:36px;height:36px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,transparent 40%),var(--hc);border:3px solid #fff;box-shadow:0 2px 6px #0004;cursor:pointer}#nkG .gHc button.on{outline:3px solid #7b4cc9;outline-offset:2px;transform:scale(1.1)}
#nkG .ivF{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}#nkG .ivF button{border-radius:20px;padding:6px 11px;background:#efe2c4;border:2px solid #d6bd8c;color:#4a3420;font:800 12.5px system-ui;cursor:pointer}#nkG .ivF button u{text-decoration:none;opacity:.6;margin-left:2px}#nkG .ivF button.on{background:linear-gradient(160deg,#5b3fa0,#3a2766);color:#fff;border-color:#ffd65a;box-shadow:0 0 10px #ffd65a66}
#nkG .ivS b.nw{position:absolute;top:-7px;right:-6px;background:linear-gradient(90deg,#ff4f8a,#ffb347);color:#fff;font:900 8.5px system-ui;padding:2px 5px;border-radius:8px;box-shadow:0 2px 6px #0006;animation:gNewB 1.2s ease-in-out infinite}@keyframes gNewB{50%{transform:scale(1.15)}}
#nkG .ivS.r-l::before,#nkG .ivS.r-e::before{content:'';position:absolute;inset:0;border-radius:10px;background:linear-gradient(115deg,transparent 30%,#ffffff55 45%,transparent 60%);background-size:250% 100%;animation:gShine 2.8s linear infinite;pointer-events:none}@keyframes gShine{from{background-position:150% 0}to{background-position:-100% 0}}
#nkG .gGoal:not(.pq) .gQ{display:none}#nkG[data-lk~="bag"] [data-g="bag"],#nkG[data-lk~="fr"] [data-g="fr"],#nkG[data-lk~="fr"] .gOnl,#nkG[data-lk~="mis"] [data-g="mis"],#nkG[data-lk~="atk"] [data-g="atk"],#nkG[data-lk~="deck"] .gAura{display:none!important}
@keyframes gNewP{50%{transform:scale(1.2);box-shadow:0 0 0 6px #ffd65a,0 0 34px #ffd65a}}#nkG .gNew{animation:gNewP .9s ease-in-out 8;z-index:30}
#nkG .gAgain{margin-top:6px;font-weight:800;color:#7b4cc9}#nkG .gAgainT{display:inline-block;margin-bottom:6px;padding:3px 10px;border-radius:10px;background:#efe4ff;color:#5b2fb0;font:800 12px system-ui}
#nkG .tmPages.inv{grid-template-columns:40% 60%}#nkG .tmPages.inv::after{left:40%}
#nkG .tmPages.inv .pg.l{background:radial-gradient(circle at 50% 30%,#fff6dc,#ead6a8 70%,#d9bf86);gap:8px}
#nkG .doll{display:grid;grid-template-columns:70px 1fr 70px;grid-template-rows:1fr 1fr;gap:8px 4px;width:100%;align-items:center;margin-top:4px}
#nkG .doll .hero{grid-column:2;grid-row:1/3;position:relative;height:250px;display:flex;align-items:flex-end;justify-content:center}
#nkG .doll .hero img{position:relative;z-index:1;height:250px;filter:drop-shadow(0 8px 10px rgba(60,30,0,.35));animation:tmBob 3.5s ease-in-out infinite}#nkG .doll .hero .fb{font-style:normal;font-size:110px;z-index:1;position:relative}
#nkG .doll .hero .plat{position:absolute;bottom:20%;left:50%;width:150px;height:34px;margin-left:-75px;border-radius:50%;background:radial-gradient(ellipse,#ffe7a0 0,#e0b45a 45%,transparent 72%);box-shadow:0 0 30px #ffd65a88}
#nkG .doll .slot{width:66px;height:74px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:linear-gradient(160deg,#4b3a6e,#2a2042);border:3px solid #a8936a;color:#fff;box-shadow:inset 0 0 12px #0008,0 3px 0 #7a5c2e;cursor:pointer;padding:0}
#nkG .doll .slot i{font-style:normal;font-size:32px;line-height:1;filter:drop-shadow(0 2px 3px #000a)}#nkG .doll .slot small{font:800 9.5px system-ui;opacity:.85;letter-spacing:.3px}
#nkG .doll .slot.em{background:linear-gradient(160deg,#cdb98e,#b49c6b);color:#6a5430;border-style:dashed;box-shadow:inset 0 0 10px #0003}#nkG .doll .slot.em i{filter:none;font-size:26px;opacity:.7}
#nkG .doll .sw{grid-column:1;grid-row:1}#nkG .doll .sa{grid-column:3;grid-row:1}#nkG .doll .sp{grid-column:1;grid-row:2}#nkG .doll .sm{grid-column:3;grid-row:2}
#nkG .dnm{display:grid;text-align:center}#nkG .dnm b{font-size:20px;color:#6a3a14}#nkG .dnm small{font-size:13px;color:#7a5a36}
#nkG .stats{width:100%;display:grid;gap:5px;background:rgba(255,250,235,.6);border:1px solid #d6bd8c;border-radius:14px;padding:8px 10px}
#nkG .stats .st{display:grid;grid-template-columns:78px 1fr 46px;align-items:center;gap:6px;font:700 12px system-ui;color:#4a3420;text-align:left}#nkG .stats .bar{height:10px;border-radius:6px;background:#0000001a;overflow:hidden;box-shadow:inset 0 1px 2px #0003}#nkG .stats .bar i{display:block;height:100%;border-radius:6px}#nkG .stats em{font-style:normal;text-align:right;font-weight:800}
#nkG .purse{display:flex;gap:12px;justify-content:center;font:600 14px system-ui;color:#4a3420}
#nkG .ivTop{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}#nkG .ivTop h4{margin:0}#nkG .ivTop span{font:600 13px system-ui;color:#7a5a36}
#nkG .ivG{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;padding:10px;border-radius:16px;background:linear-gradient(160deg,#5a4630,#3b2c1c);box-shadow:inset 0 2px 10px #000a,0 2px 0 #fff6}
#nkG .ivS{position:relative;aspect-ratio:1;border-radius:12px;display:grid;place-items:center;background:radial-gradient(circle at 50% 35%,#4a3d66,#241c38);border:2px solid #8b7a9e;padding:0;cursor:pointer;transition:transform .12s}
#nkG .ivS i{font-style:normal;font-size:clamp(22px,3vw,34px);filter:drop-shadow(0 2px 3px #000b)}#nkG .ivS:hover{transform:translateY(-2px) scale(1.05)}
#nkG .ivS.em{background:radial-gradient(circle at 50% 40%,#2d2417,#1f180f);border:2px solid #5a4630;cursor:default;box-shadow:inset 0 0 8px #000c}#nkG .ivS.em:hover{transform:none}
#nkG .ivS u{position:absolute;right:3px;bottom:1px;text-decoration:none;font:900 12px system-ui;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000}#nkG .ivS s{position:absolute;left:3px;top:1px;text-decoration:none;font:900 11px system-ui;color:#7dffb0;text-shadow:0 1px 2px #000}
#nkG .ivS.sel{outline:3px solid #fff;outline-offset:1px;transform:scale(1.06)}
#nkG :is(.ivS,.slot,.ivD).r-r{border-color:#5ab8ff;box-shadow:0 0 10px #5ab8ff99,inset 0 0 10px #5ab8ff44}#nkG :is(.ivS,.slot,.ivD).r-e{border-color:#c77dff;box-shadow:0 0 12px #c77dffaa,inset 0 0 12px #c77dff55}#nkG :is(.ivS,.slot,.ivD).r-l{border-color:#ffd65a;box-shadow:0 0 14px #ffd65abb,inset 0 0 12px #ffd65a55;animation:gLeg 2.2s ease-in-out infinite}@keyframes gLeg{50%{box-shadow:0 0 22px #ffd65aee,inset 0 0 16px #ffd65a77}}
#nkG .ivD{display:flex;gap:12px;align-items:center;padding:10px 12px;margin-bottom:10px;border-radius:16px;background:linear-gradient(160deg,#3a2c55,#231a36);color:#fff;border:2px solid #8b7a9e;flex-wrap:wrap}#nkG .ivD>i{font-style:normal;font-size:42px;filter:drop-shadow(0 2px 4px #000)}#nkG .ivD>div{flex:1;min-width:150px;display:grid;gap:1px}#nkG .ivD .rr{font:800 11px system-ui;opacity:.75;text-transform:uppercase;letter-spacing:.5px}#nkG .ivD b{font-size:17px}#nkG .ivD p{margin:2px 0 0;font:500 13px/1.35 system-ui;opacity:.9}#nkG .ivD .eq{font:800 13px system-ui;color:#7dffb0}
#nkG .ivD.r-r .rr{color:#8fd0ff;opacity:1}#nkG .ivD.r-e .rr{color:#dcb0ff;opacity:1}#nkG .ivD.r-l .rr{color:#ffe27a;opacity:1}
#nkG .ivBtns{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
@media (max-width:700px){#nkG .tmPages.inv{grid-template-columns:1fr}#nkG .tmPages.inv .pg.l{flex-direction:column;align-items:center;text-align:center}#nkG .doll .hero,#nkG .doll .hero img{height:170px}#nkG .doll{grid-template-columns:60px 1fr 60px}#nkG .doll .slot{width:58px;height:64px}#nkG .ivG{grid-template-columns:repeat(5,1fr);gap:5px;padding:7px}#nkG .stats .st{grid-template-columns:70px 1fr 40px}}
#nkG .gKQ{max-width:560px;width:min(560px,94vw);border-top:6px solid var(--c)}#nkG .gKQ .kh{display:flex;gap:12px;align-items:center;margin-bottom:6px;text-align:left}#nkG .gKQ .kh i{flex:none;font-style:normal;font-size:38px;width:60px;height:60px;display:grid;place-items:center;border-radius:16px;background:radial-gradient(circle,#fff,var(--c));box-shadow:0 0 18px var(--c)}#nkG .gKQ .kh b{font-size:20px;display:block}#nkG .gKQ .kh small{font-size:13px;color:#5a5070}
#nkG .gKQ .pips{display:flex;gap:10px;justify-content:center;margin:6px 0;font-size:24px;color:#bdb3d6}#nkG .gKQ .pips .on{color:var(--c);text-shadow:0 0 10px var(--c)}#nkG .gKQ .tm{height:8px;border-radius:6px;background:#0001;overflow:hidden;margin:4px 0 8px}#nkG .gKQ .tm i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff5a5a,#ffb347);transition:width .1s linear}#nkG .gKQ .ft{display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap}
#nkG .gChO{background:radial-gradient(circle at 50% 40%,#3a1f6add,#0b0716f0)}#nkG .gChest{position:relative;text-align:center;color:#fff;width:min(640px,94vw)}#nkG .gChest .rays{position:absolute;left:50%;top:80px;width:540px;height:540px;margin:-270px 0 0 -270px;background:repeating-conic-gradient(#ffd65a40 0 10deg,transparent 10deg 20deg);border-radius:50%;animation:gRay 14s linear infinite;pointer-events:none;-webkit-mask:radial-gradient(circle,#000 15%,transparent 68%);mask:radial-gradient(circle,#000 15%,transparent 68%)}@keyframes gRay{to{transform:rotate(360deg)}}
#nkG .gChest .box .itP{width:1.15em;height:1.15em;object-fit:contain;display:block}#nkG .gChest .box{position:relative;font-size:120px;line-height:1.1;cursor:pointer;display:inline-block;animation:gShake 1.1s ease-in-out infinite;filter:drop-shadow(0 0 26px #ffd65a)}#nkG .gChest .box.op{animation:gPop .7s ease-out forwards}@keyframes gShake{0%,100%{transform:rotate(0)}20%{transform:rotate(-8deg) scale(1.05)}40%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}80%{transform:rotate(4deg) scale(1.04)}}@keyframes gPop{0%{transform:scale(1)}40%{transform:scale(1.45) rotate(-6deg)}100%{transform:scale(.65) translateY(-10px);opacity:.4}}
#nkG .gChest h3{position:relative;font-size:24px;margin:6px 0 2px;color:#ffd65a;text-shadow:0 2px 8px #000}#nkG .gChest p{position:relative;margin:0 0 14px;opacity:.9}#nkG .gChest .loot{position:relative;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-bottom:16px;min-height:10px}#nkG .gChest .it{width:118px;padding:12px 8px;border-radius:16px;background:linear-gradient(170deg,#ffffff2a,#ffffff0a);border:2px solid #ffffff66;animation:gIt .55s cubic-bezier(.2,1.6,.4,1) both}#nkG .gChest .it i{font-style:normal;font-size:44px;display:block}#nkG .gChest .it b{display:block;font-size:13px}#nkG .gChest .it small{display:block;font-size:11px;opacity:.85;margin-top:3px}
#nkG .gChest .it.r-r{border-color:#5ab8ff;box-shadow:0 0 16px #5ab8ff88}#nkG .gChest .it.r-e{border-color:#c77dff;box-shadow:0 0 22px #c77dffaa}#nkG .gChest .it.r-l{border-color:#ffd65a;box-shadow:0 0 26px #ffd65aaa;background:linear-gradient(170deg,#ffd65a33,#ffffff0a)}@keyframes gIt{from{transform:scale(.2) translateY(40px);opacity:0}to{transform:none;opacity:1}}
@media (max-width:600px){#nkG .gChest .box{font-size:84px}#nkG .gChest .it{width:96px;padding:8px 5px}#nkG .gChest .it i{font-size:34px}#nkG .gKQ .kh i{width:46px;height:46px;font-size:28px}#nkG .gKQ .kh b{font-size:17px}}
#nkG .gOnl{position:absolute;left:14px;bottom:84px;z-index:3;background:rgba(20,16,40,.72);backdrop-filter:blur(6px);border:2px solid rgba(108,255,154,.65);border-radius:14px;padding:6px 8px;max-width:300px;display:flex;flex-direction:column;gap:4px;color:#fff}
#nkG .gOnl .h{background:none;border:0;color:#fff;font:inherit;font-weight:800;font-size:14px;text-align:left;padding:2px 4px;cursor:pointer}
#nkG .gOnl .r{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;padding:2px 4px}
#nkG .gOnl .r small{display:block;opacity:.8;font-size:11px}
#nkG .gOnl .r button{background:#2f8f5b;color:#fff;border:0;border-radius:10px;padding:5px 9px;font-weight:800;font-size:12px;white-space:nowrap;cursor:pointer}
@media (pointer:coarse),(max-width:700px){#nkG .gOnl{left:auto;right:8px;bottom:auto;top:108px;max-width:210px;padding:4px 6px}#nkG .gOnl .h{font-size:12px}#nkG .gOnl .r{font-size:11px}}
#nkG .gFr{position:absolute;right:28px;bottom:162px;width:52px;height:52px;border-radius:50%;background:rgba(30,24,50,.75);border:3px solid #fff;font-size:24px;display:grid;place-items:center;box-shadow:0 6px 16px rgba(0,0,0,.35)}#nkG .gFr.on{background:#2f8f5b}#nkG .gFr{color:#fff;line-height:1;padding:0}#nkG .gFr>span{font-size:24px}#nkG .gFr em{position:absolute;top:-6px;right:-6px;font-style:normal;font-size:12px;font-weight:900;background:#6cff9a;color:#123;border-radius:10px;padding:0 6px}#nkG .gFr em:empty{display:none}#nkG .gTF{display:flex;flex-direction:column;gap:8px}#nkG .gTF input[type=text],#nkG .gTF input[type=date]{font:inherit;padding:10px;border-radius:12px;border:2px solid #e2d6bf;background:#fff}#nkG .gTL{max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:4px;background:#f3ead9;border-radius:12px;padding:8px}#nkG .gTL label{display:flex;gap:8px;align-items:center;font-size:14px}#nkG .gTL b{margin-top:6px}#nkG .gCamL{position:absolute;right:28px;bottom:100px;width:52px;height:52px;border-radius:50%;background:#ffd65a;border:3px solid #fff;font-size:24px;box-shadow:0 6px 16px rgba(0,0,0,.35);display:grid;place-items:center}#nkG .gCamL small{position:absolute;bottom:-6px;right:-4px;font-size:10px;background:#2a2340;color:#fff;border-radius:6px;padding:1px 4px}#nkG .gCamL.free{background:rgba(30,24,50,.7);border-color:#bbb}#nkG .gCamL:not(.free)::after{content:'🔒';position:absolute;top:-8px;left:-6px;font-size:14px}#nkG .gBag{position:absolute;right:16px;bottom:16px;width:74px;height:74px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#a5703f,#6b3f1d);border:3px solid #ffd65a;font-size:34px;box-shadow:0 8px 22px rgba(0,0,0,.4)}
#nkG .gBag small{position:absolute;left:50%;bottom:-8px;transform:translateX(-50%);font-size:11px;font-weight:800;background:#2a2150;border-radius:8px;padding:0 6px}
#nkG .gPrompt{position:absolute;left:50%;bottom:110px;transform:translateX(-50%);background:#ffd65a;color:#2a1a00;font-weight:900;padding:12px 22px;border-radius:24px;box-shadow:0 8px 24px rgba(0,0,0,.35);font-size:17px;animation:gPop .25s}
#nkG .gPrompt kbd{background:#2a1a00;color:#ffd65a;border-radius:7px;padding:1px 8px;margin-right:6px;font:inherit}
@keyframes gPop{from{transform:translateX(-50%) scale(.7);opacity:0}}
#nkG .gToast{position:absolute;left:50%;top:84px;transform:translateX(-50%);background:rgba(20,16,40,.85);border:2px solid #ffd65a;border-radius:18px;padding:10px 20px;font-weight:800;font-size:18px;text-align:center;animation:gPop .3s;pointer-events:none;max-width:90%}
#nkG .gFloat{position:absolute;pointer-events:none;font-weight:900;font-size:26px;text-shadow:0 2px 0 #000,0 0 12px rgba(0,0,0,.6);animation:gUp 1.1s forwards}
@keyframes gUp{to{transform:translateY(-70px);opacity:0}}
#nkG .gHair button.lk{opacity:.85;border-style:dashed}#nkG .gHair button small{display:block;font-size:11px;color:#b8860b;font-weight:800}#nkG .gHair button.ask{outline:3px solid #ffd23a}
#nkG .gPst{font-size:30px;letter-spacing:4px;margin:4px 0 8px}#nkG .gPst small{display:block;font-size:13px;letter-spacing:0;opacity:.85}
#nkG .gPal{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}#nkG .gPal>*{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px;border-radius:14px;background:rgba(255,255,255,.55);border:2px solid rgba(0,0,0,.08);font:inherit;color:inherit;cursor:pointer}#nkG .gPal i{font-style:normal;font-size:34px}#nkG .gPal small{font-size:11px;opacity:.75;text-align:center}#nkG .gPal em{font-style:normal;font-size:11px;font-weight:800;color:#2f9e6b}#nkG .gPal .on{border-color:#2f9e6b;background:rgba(141,255,176,.45)}#nkG .gPal .un{opacity:.5;cursor:default}
#nkG .gToastW{position:absolute;left:50%;top:84px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;width:min(560px,92%);z-index:30}#nkG .gToastW .gToast{position:static;transform:none;max-width:100%}
@media (max-width:560px){#nkG .gHandF{top:20%!important;transform:translate(-50%,-50%) scale(.7)!important}.inBat .gOnl{display:none!important}#nkG .gFloat.huge{font-size:30px}#nkG .gFloat.big{font-size:28px}}
#nkG .gGeoK{font-size:12px;font-weight:900;color:#2f6f9a;letter-spacing:.3px;margin-bottom:2px}
#nkG .gGMap{position:relative;width:100%;height:170px;border-radius:14px;overflow:hidden;border:3px solid #b99a5a;box-shadow:inset 0 0 30px #0004;margin-top:8px;background:#5aa9d6}
#nkG .gMapBg{position:absolute;inset:0;width:100%;height:100%}
#nkG .gGMap .gPin{position:absolute;transform:translate(-50%,-50%);background:#fffdf3;color:#2a2340;border:2px solid #6b4f1d;border-radius:999px;padding:4px 10px;font-weight:900;font-size:13px;white-space:nowrap;box-shadow:0 3px 0 #6b4f1d,0 0 0 4px #ffd65a55;animation:gPinP 1.6s ease-in-out infinite;cursor:pointer}
#nkG .gGMap .gPin.w{background:#e9f6ff;border-color:#235d86;box-shadow:0 3px 0 #235d86,0 0 0 4px #7ad7ff66}
#nkG .gGMap .gPin kbd{font:inherit;font-size:10px;opacity:.55;margin-right:4px}
#nkG .gGMap .gPin.ok{background:#dff6e4;border-color:#2e9e5b;animation:none}
#nkG .gGMap .gPin.no{background:#fde3e3;border-color:#d64545;animation:none}
#nkG .gGMap .gPin:disabled{opacity:1}
@keyframes gPinP{50%{box-shadow:0 3px 0 #6b4f1d,0 0 0 9px #ffd65a22}}
#nkG .gHitX{position:absolute;left:50%;top:-30px;transform:translateX(-50%);font-style:normal;font-size:30px;animation:gHitX .5s cubic-bezier(.3,1.6,.5,1) both}
@keyframes gHitX{from{transform:translate(-50%,-60px);opacity:0}to{transform:translate(-50%,0);opacity:1}}
#nkG .gCmp{display:grid;grid-template-columns:1fr 64px 1fr;grid-template-areas:"n n n" "w r e" "s s s";gap:8px;align-items:center;margin-top:10px;background:radial-gradient(circle,#f6e9c8,#e8d3a0);border:3px solid #b99a5a;border-radius:18px;padding:10px}
#nkG .gCmp .rose{grid-area:r;font-style:normal;font-size:44px;text-align:center;animation:gRose 6s linear infinite}
@keyframes gRose{to{transform:rotate(360deg)}}
#nkG .gCmp button{position:relative;background:#fffdf3;color:#2a2340;border:3px solid #c9ad6e;border-radius:14px;padding:10px 8px;font-weight:800;font-size:15px;min-height:48px}
#nkG .gCmp button.cn{grid-area:n;justify-self:center;min-width:60%}#nkG .gCmp button.cs{grid-area:s;justify-self:center;min-width:60%}#nkG .gCmp button.ce{grid-area:e}#nkG .gCmp button.cw{grid-area:w}
#nkG .gCmp button.ok{background:#dff6e4;border-color:#2e9e5b}#nkG .gCmp button.no{background:#fde3e3;border-color:#d64545}
#nkG .gCmp button kbd{font:inherit;font-size:11px;opacity:.55;margin-right:5px}
@media (max-width:560px){#nkG .gCmp{grid-template-columns:1fr 44px 1fr;padding:6px;gap:6px}#nkG .gCmp .rose{font-size:30px}#nkG .gCmp button{font-size:13px;padding:7px 5px;min-height:40px}#nkG .gGMap .gPin{font-size:11px;padding:3px 7px}#nkG .gGMap{height:140px}}
#nkG .gMode{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
#nkG .gMode button{background:#fff8ea;border:3px solid #e2d3b0;border-radius:14px;padding:8px;font-weight:900;color:#2a2340;display:flex;flex-direction:column;align-items:center;gap:2px}
#nkG .gMode button i{font-style:normal;font-size:24px}#nkG .gMode button small{font-weight:600;font-size:11px;opacity:.7}
#nkG .gMode button.on{border-color:#7b4cc9;background:#efe6ff;box-shadow:0 0 0 3px #7b4cc933}
#nkG .gModeN{font-size:13px;background:#fff3d6;border-radius:10px;padding:8px;margin:10px 0}
#nkG .gSubA{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
#nkG .gSubA button{position:relative;font-weight:900;font-size:16px;min-height:54px;padding:10px;color:#2a2340;cursor:pointer}
#nkG .gSubA button kbd,#nkG .gTime button kbd{font:inherit;font-size:11px;opacity:.55;margin-right:5px}
#nkG .gSubA.gMath{background:linear-gradient(#3b2f4a,#251c33);border-radius:16px;padding:12px;border:3px solid #6b5a85}
#nkG .gSubA.gMath button{background:linear-gradient(135deg,#d9c8ff,#9d7bff);border:none;clip-path:polygon(12% 0,88% 0,100% 50%,88% 100%,12% 100%,0 50%);color:#1d1238;box-shadow:inset 0 -6px 0 #0003}
#nkG .gSubA.gMath button:hover{filter:brightness(1.12)}
#nkG .gSubA.gBel button{background:#fffdf3;border:2px dashed #8a6a3a;border-radius:6px;font-family:Georgia,serif;font-style:italic;transform:rotate(-1deg)}
#nkG .gSubA.gBel button:nth-child(2n){transform:rotate(1.2deg)}
#nkG .gSubA.gHist button{background:linear-gradient(#e7dcc4,#cbb994);border:3px solid #8f7a55;border-radius:10px 10px 4px 4px;font-family:Georgia,serif;letter-spacing:.3px;box-shadow:0 4px 0 #6b5a3a}
#nkG .gSubA.gEng button{background:#e9f6ff;border:3px solid #3a8fd8;border-radius:22px 22px 22px 6px}
#nkG .gSubA.gEng button:nth-child(2n){border-radius:22px 22px 6px 22px;background:#fff3fb;border-color:#e86aa0}
#nkG .gSubA button.ok{background:#dff6e4!important;border-color:#2e9e5b!important;color:#1d4a2a}
#nkG .gSubA button.no{background:#fde3e3!important;border-color:#d64545!important;color:#5a1d1d}
#nkG .gCmp.gNat{background:radial-gradient(circle,#e4f7d4,#b9e2a0);border-color:#6aa84f}
#nkG .gCmp.gNat .rose{animation:gSway 3s ease-in-out infinite}
@keyframes gSway{50%{transform:rotate(6deg) scale(1.08)}}
#nkG .gCmp.gNat button{border-color:#8bc37a;border-radius:24px}
#nkG .gBlank{display:inline-block;min-width:70px;border-bottom:3px solid #8a6a3a;color:#8a6a3a;text-align:center}
#nkG .gBlank.on{color:#2e9e5b;border-color:#2e9e5b;font-style:italic;animation:gBlk .5s both}
@keyframes gBlk{from{opacity:0;transform:translateY(-12px)}to{opacity:1}}
#nkG .gTime{position:relative;height:150px;margin-top:10px;background:linear-gradient(#f6ecd6,#e6d4ad);border:3px solid #b99a5a;border-radius:14px}
#nkG .gTime .ln{position:absolute;left:4%;right:4%;top:50%;height:6px;background:#8a6a3a;border-radius:3px}
#nkG .gTime button{position:absolute;transform:translateX(-50%);background:#fffdf3;border:3px solid #8a6a3a;border-radius:12px;padding:8px 10px;font-weight:900;font-size:14px;color:#2a2340;white-space:nowrap}
#nkG .gTime button.ok{background:#dff6e4;border-color:#2e9e5b}#nkG .gTime button.no{background:#fde3e3;border-color:#d64545}
@media (max-width:560px){#nkG .gSubA{gap:6px;margin-top:6px}#nkG .gSubA button{font-size:13px;min-height:42px;padding:6px}#nkG .gTime{height:120px}#nkG .gTime button{font-size:12px;padding:5px 7px}}
#nkG .gSw{display:flex;align-items:center;gap:14px;width:100%;min-height:64px;margin-top:10px;padding:10px 14px;border-radius:16px;background:#f1e2bd;border:2px solid #c4a566;color:#3a2412;text-align:left;cursor:pointer}#nkG .gSw i{font-style:normal;font-size:26px}#nkG .gSw span{flex:1}#nkG .gSw b{display:block;font:700 20px/1.2 Philosopher,Georgia,serif}#nkG .gSw small{font-size:14px;line-height:1.3}
#nkG .gSw u{position:relative;flex:none;width:58px;height:32px;border-radius:16px;background:#a08c70;transition:background .15s}#nkG .gSw u::after{content:'';position:absolute;left:4px;top:4px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0006;transition:left .15s}#nkG .gSw[aria-checked=true] u{background:#2f7a34}#nkG .gSw[aria-checked=true] u::after{left:30px}
#nkG .gVoc{position:absolute;right:28px;top:178px;width:44px;height:44px;border-radius:50%;background:#ffd65a;border:3px solid #fff;font-size:20px;box-shadow:0 6px 16px rgba(0,0,0,.35);display:grid;place-items:center;z-index:5}#nkG .gVoc.off{background:rgba(30,24,50,.7);border-color:#bbb}
@media (max-width:700px){#nkG .gVoc{right:16px;top:auto;bottom:318px;width:40px;height:40px;font-size:18px}}
#nkG.inHome>.gUi,#nkG.inHome .gUi,#nkG.inHome .gOnl,#nkG.inHome .gToastW~.gOnl{display:none!important}
#nkG .gHome{position:absolute;inset:0;z-index:30;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between}
#nkG .gHome>*{pointer-events:auto}
#nkG .gHome .hd{display:flex;align-items:center;gap:10px;margin:12px;background:rgba(28,22,56,.85);color:#fff;border:3px solid #ffd65a;border-radius:16px;padding:8px 12px}
#nkG .gHome .hd b{flex:1;font-size:18px}
#nkG .gHome .rot{position:absolute;top:50%;left:0;right:0;display:flex;justify-content:space-between;padding:0 12px;pointer-events:none}
#nkG .gHome .rot button{pointer-events:auto;width:44px;height:44px;border-radius:50%;border:3px solid #fff;background:#ffd65a;font-size:20px}
#nkG .gHome .pn{margin:12px;background:rgba(255,250,240,.96);border-radius:18px;padding:10px;color:#2a2340;max-height:44%;overflow:auto}
#nkG .gHome .cats{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px}
#nkG .gHome .cats button{flex:none;border:2px solid #e2d3b0;background:#fff8ea;border-radius:999px;padding:6px 12px;font-weight:800;color:#2a2340}
#nkG .gHome .cats button.on{background:#7b4cc9;color:#fff;border-color:#7b4cc9}
#nkG .gHome .its{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
#nkG .gHome .its button{border:3px solid #e2d3b0;background:#fff;border-radius:14px;padding:8px 4px;font-weight:800;font-size:13px;color:#2a2340;display:flex;flex-direction:column;align-items:center;gap:2px}
#nkG .gHome .its button i{font-style:normal;font-size:24px}#nkG .gHome .its button small{font-size:11px;color:#a0662a}
#nkG .gHome .its button.on{border-color:#7b4cc9;background:#efe6ff}#nkG .gHome .its button.lk{border-style:dashed}
#nkG .gHome .tp{font-size:12px;opacity:.75;margin:8px 0 0}
#nkG .gCard.gEnd,#nkG .gCard.gEnd h2,#nkG .gCard.gEnd p{text-align:center}#nkG .gEnd{text-align:center;max-width:520px;background:radial-gradient(circle at 50% 0,#fff6d6,#fffaf0 60%)}#nkG .gEnd .big{font-size:72px;animation:gBlk .7s both}#nkG .gEnd .st{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}#nkG .gEnd .st div{background:#f3ebff;border-radius:12px;padding:8px}#nkG .gEnd .st b{display:block;font-size:24px;color:#6b3cff}#nkG .gEnd .st small{font-size:11px}#nkG .gEnd .tp{font-size:13px;opacity:.75}
#nkG .gFloat.big{font-size:42px}#nkG .gFloat.huge{font-size:48px;white-space:nowrap;animation:gUpH 1.7s forwards}@keyframes gUpH{0%{transform:scale(.4)}15%{transform:scale(1.25)}30%{transform:scale(1)}to{transform:translateY(-60px);opacity:0}}
#nkG .gFoe .gWind{margin-top:6px;padding:6px 10px;border-radius:10px;background:rgba(255,40,60,.85);font-weight:800;font-size:14px;animation:gPulseW .6s infinite alternate}#nkG .gFoe .gWind i{display:block;height:4px;margin-top:4px;background:#fff;border-radius:2px;animation:gWindT 8s linear forwards}@keyframes gWindT{from{width:100%}to{width:0}}@keyframes gPulseW{to{background:rgba(255,90,40,.95)}}
#nkG .gFoe .gCombo{margin-top:6px;font-weight:900;color:#ffd23a;text-shadow:0 0 10px rgba(255,160,0,.8)}
#nkG .gTalk{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);width:min(720px,calc(100% - 28px));background:linear-gradient(#2d2358,#1c1638);border:3px solid #ffd65a;border-radius:22px;padding:16px 18px 14px 108px;min-height:120px;box-shadow:0 12px 40px rgba(0,0,0,.5);text-align:left}
#nkG .gTalk .pt{position:absolute;left:16px;top:16px;width:78px;height:78px;border-radius:50%;background:#ffd65a;display:grid;place-items:center;font-size:42px}
#nkG .gTalk .nm{display:inline-block;background:#ffd65a;color:#2a1a00;font-weight:900;border-radius:10px;padding:1px 10px;font-size:14px;margin-bottom:6px}
#nkG .gTalk p{margin:0 0 10px;font-size:18px;min-height:48px}
#nkG .gTalk .bt{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
#nkG .gB{background:#ffd65a;color:#2a1a00;font-weight:900;border-radius:14px;padding:10px 18px;min-height:44px}
#nkG .gB.s{background:rgba(255,255,255,.14);color:#fff}#nkG .gCard .gB.s{background:#eee5d5;color:#2a2340}#nkG .gShop,#nkG .gItems{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}#nkG .gShop button,#nkG .gItems>*{background:#f3ead9;color:#2a2340;border-radius:16px;padding:10px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:3px;font-weight:800;border:2px solid transparent}#nkG .gShop button.on,#nkG .gItems button.on{border-color:var(--c)}#nkG .gShop i,#nkG .gItems i{font-size:34px;font-style:normal}#nkG .gShop small,#nkG .gItems small{font-weight:600;opacity:.75;font-size:12px}#nkG .gShop em{font-style:normal;color:#b0560e;font-size:14px}#nkG .gShop button:disabled{opacity:.5}#nkG .gBat .gPot{display:flex;gap:4px}#nkG .gBat .gPot button{background:#eee5d5;color:#2a2340;border-radius:10px;padding:2px 8px;min-height:34px;font-size:18px}#nkG .gBat .gPot button:disabled{opacity:.35}#nkG .gBat .gPot small{font-size:12px;margin-left:2px}
#nkG .gOv{position:absolute;inset:0;z-index:30;display:grid;place-items:center;background:rgba(10,8,24,.55);backdrop-filter:blur(3px);padding:16px}
#nkG .gCard{width:min(620px,100%);max-height:calc(100% - 20px);overflow:auto;background:#fffaf0;color:#2a2340;border-radius:26px;padding:22px 24px;box-shadow:0 20px 60px rgba(0,0,0,.45);text-align:left;animation:gCard .3s}
@keyframes gCard{from{transform:translateY(20px) scale(.96);opacity:0}}
#nkG .gCard .kk{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:800;color:var(--c);text-transform:uppercase;letter-spacing:.04em}
#nkG .gCard .dots{display:flex;gap:5px}#nkG .gCard .dots i{width:9px;height:9px;border-radius:50%;background:#ddd3c4}#nkG .gCard .dots i.on{background:var(--c)}
#nkG .gCard h2{margin:10px 0 8px;font-size:28px;line-height:1.15;color:#1d1733}
#nkG .gCard .tx{font-size:19px;margin:0 0 14px}
#nkG .gCard .rem{background:color-mix(in srgb,var(--c) 14%,#fff);border-left:6px solid var(--c);border-radius:14px;padding:12px 14px;font-size:19px;font-weight:700;margin:0 0 14px}
#nkG .gCard .rem small{display:block;font-size:12px;font-weight:900;color:var(--c);letter-spacing:.05em;margin-bottom:2px}
#nkG .gCard .chips{display:grid;gap:8px;margin-bottom:12px}
#nkG .gCard .chip{text-align:left;background:#f1eadc;color:#2a2340;border-radius:14px;padding:11px 14px;font-weight:800;font-size:16px;min-height:44px}
#nkG .gCard .chip span{display:block;font-weight:500;margin-top:4px;font-size:16px}
#nkG .gCard .chip:not(.op) span{display:none}
#nkG .gCard .chip::after{content:" 👆";opacity:.5}#nkG .gCard .chip.op::after{content:""}
#nkG .gCard .nav{display:flex;justify-content:space-between;gap:10px;margin-top:10px}
#nkG .gCard .nav .gB{background:var(--c);color:#fff}
#nkG .gCard .nav .gB.s{background:#eee5d5;color:#2a2340}
#nkG .gAns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
#nkG .gAns button{background:#fff;color:#2a2340;border:3px solid #e2d8c6;border-radius:16px;padding:12px;font-weight:800;font-size:17px;min-height:56px;text-align:center}
#nkG .gAns button:hover{border-color:var(--c)}
#nkG .gAns button.ok{background:#dff6e4;border-color:#2e9e5b}#nkG .gAns button.no{background:#fde3e3;border-color:#d64545}
#nkG .gAns button kbd{display:inline-block;font:inherit;font-size:12px;opacity:.55;margin-right:6px}
#nkG .gFb{margin-top:10px;font-size:16px;border-radius:12px;padding:10px 12px}
#nkG .gFb.ok{background:#dff6e4}#nkG .gFb.no{background:#fde3e3}
#nkG .gFc{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.8em;line-height:1;margin:0 2px}#nkG .gFc i{font-style:normal;padding:0 2px}#nkG .gFc i:first-child{border-bottom:2px solid currentColor}
#nkG .gBat{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);width:min(760px,calc(100% - 24px));background:rgba(255,250,240,.97);color:#2a2340;border-radius:24px;padding:16px 18px;box-shadow:0 16px 50px rgba(0,0,0,.5);text-align:left;--c:#7b4cc9}
#nkG .gBat .q{font-size:20px;font-weight:800;margin:0}
#nkG .gBat .top{display:flex;justify-content:space-between;font-size:13px;font-weight:800;color:#7a6f90;margin-bottom:6px}
#nkG.inBat .gGoalW,#nkG.inBat .gPrompt{display:none}
#nkG .gBat .gB.s{background:#eee5d5;color:#2a2340}
#nkG .gScrollW{width:min(640px,100%);max-height:calc(100% - 20px);display:flex;flex-direction:column;align-items:center;animation:gUnroll .55s ease-out;transform-origin:center}
@keyframes gUnroll{from{transform:scaleY(.08);opacity:.4}}
#nkG .gScrollW .rod{display:block;width:calc(100% + 28px);height:22px;border-radius:11px;background:linear-gradient(#b07a43,#6b3f1d 60%,#4a2a10);box-shadow:0 4px 10px rgba(0,0,0,.4);flex:none;position:relative;z-index:2}
#nkG .gScroll{width:100%;border-radius:0;margin:-6px 0;background:linear-gradient(90deg,#e9d3a0,#f7ead0 12%,#fbf2dc 50%,#f7ead0 88%,#e9d3a0);font-family:Georgia,"Times New Roman",serif;color:#3a2a14;padding:26px 30px;box-shadow:inset 0 10px 18px -10px rgba(90,60,20,.45),inset 0 -10px 18px -10px rgba(90,60,20,.45);animation:none}
#nkG .gScroll h2{color:#3a2210;font-family:Georgia,serif}#nkG .gScroll .chip{background:rgba(160,110,50,.14);color:#3a2a14;font-family:system-ui,sans-serif}#nkG .gScroll .rem{background:rgba(255,255,255,.55)}
#nkG .gScroll .tx{font-size:20px;line-height:1.45}
#nkG .gSp{display:flex;gap:6px;overflow:auto;margin:0 0 10px;padding-bottom:2px}
#nkG .gSp button{flex:none;position:relative;display:flex;flex-direction:column;align-items:center;min-width:74px;background:#f1eadc;color:#2a2340;border-radius:14px;padding:6px 8px;border:3px solid transparent;font-size:12px;font-weight:800}
#nkG .gSp button i{font-style:normal;font-size:22px}#nkG .gSp button.on{border-color:var(--c);background:#fff}#nkG .gSp button:disabled{opacity:.45}
#nkG .gSp kbd,#nkG .gSp em{position:absolute;top:2px;right:5px;font:800 10px system-ui;opacity:.6;font-style:normal}#nkG .gSp em{opacity:1;background:#2a2340;color:#fff;border-radius:8px;padding:0 5px}
#nkG .gUnl{background:linear-gradient(90deg,#fff3c4,#ffe0f0);border-radius:14px;padding:10px;margin:0 0 12px;font-size:17px;animation:gPop .4s}
#nkG .gLes button small{display:block;font-weight:600;font-size:13px;opacity:.75}#nkG .gLes button:disabled{opacity:.55}
#nkG .gFoe small{font-weight:700;opacity:.9}
#nkG .gFoe{position:absolute;left:50%;top:16px;transform:translateX(-50%);width:min(460px,70%);text-align:center}
#nkG .gFoe b{display:block;font-size:18px;text-shadow:0 2px 6px #000}
#nkG .gFoe .bar{height:18px;border-radius:10px;background:rgba(0,0,0,.5);border:2px solid #fff;overflow:hidden;margin-top:4px}
#nkG .gFoe .bar i{display:block;height:100%;background:linear-gradient(90deg,#ff5d7a,#ffb03a);transition:width .4s}
#nkG .gRes{text-align:center}#nkG .gRes .big{font-size:64px;line-height:1}#nkG .gRes .st{font-size:44px;color:#ffb800;letter-spacing:4px}









#nkG .gBook>.kk{position:sticky;top:-22px;z-index:3;background:#fffaf0;margin:-22px -24px 0;padding:14px 24px 8px;display:flex;justify-content:space-between;align-items:center}#nkG .gBook>.kk [data-hx]{min-width:48px;min-height:44px;font-size:20px;border-radius:14px}#nkG .gOv:has(.gBook){padding-top:max(16px,env(safe-area-inset-top))}
#nkG .gBook .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 12px}
#nkG .gBook .tabs button{background:#eee5d5;color:#2a2340;border-radius:12px;padding:8px 12px;font-weight:800;min-height:40px}
#nkG .gBook .tabs button.on{background:var(--c);color:#fff}
#nkG .gHeroes{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
#nkG .gHeroes button{background:#f1eadc;color:#2a2340;border-radius:16px;padding:12px;font-weight:800;border:3px solid transparent;min-height:110px}
#nkG .gHeroes button.on{border-color:var(--c)}#nkG .bsR{display:flex;align-items:center;gap:10px;text-align:left;padding:9px 12px;margin:6px 0;border-radius:12px;background:#fff6;border:1px solid #b98a4a77;font-size:16px}#nkG .bsR i{font-style:normal}#nkG .bsR span{flex:1}#nkG .bsR b{white-space:nowrap}#nkG .bsR.ok{background:#cfeab4aa}#nkG .bsP{height:170px}#nkG .bsP img{height:100%;object-fit:contain}#nkG .gHeroes i{display:block;font-size:40px;font-style:normal}#nkG .gHeroes small{display:block;font-weight:600}
#nkG .gLes{display:grid;gap:6px}#nkG .gLes button{display:flex;justify-content:space-between;align-items:center;background:#f1eadc;color:#2a2340;border-radius:12px;padding:10px 12px;font-weight:700;text-align:left;min-height:44px}
#nkG .gLes .s{color:#e0a400;letter-spacing:1px;flex:none;margin-left:8px}
#nkG .gLes h4{margin:10px 0 2px;font-size:15px}
#nkG .gCr{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}#nkG .gCr div{background:#f1eadc;border-radius:14px;padding:12px;text-align:center;font-weight:800;font-size:14px}#nkG .gCr i{display:block;font-size:34px;font-style:normal;filter:grayscale(1);opacity:.35}#nkG .gCr .on i{filter:none;opacity:1}
#nkG .gLoad{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#3b2b7a,#120d2a);text-align:center}
#nkG .gLoad .bar{width:min(320px,70vw);height:12px;border-radius:8px;background:rgba(255,255,255,.15);overflow:hidden;margin:14px auto 0}#nkG .gLoad .bar i{display:block;height:100%;width:0;background:#ffd65a;transition:width .2s}
#nkG .gFade{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity .5s;background:#120d2a}#nkG .gFade svg{position:absolute;inset:0;width:100%;height:100%}#nkG .gFade .tc{position:absolute;left:50%;bottom:12%;transform:translateX(-50%);text-align:center;width:min(560px,90%);text-shadow:0 2px 10px rgba(0,0,0,.6)}#nkG .gFade .tc b{display:block;font-size:34px}#nkG .gFade .tc p{margin:8px 0 0;font-size:17px;background:rgba(20,16,40,.55);border-radius:14px;padding:8px 14px}
#nkG .gJoy{position:absolute;left:24px;bottom:100px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.3);touch-action:none}
#nkG .gJoy i{position:absolute;left:40px;top:40px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.55)}
#nkG .gJump{position:absolute;right:104px;bottom:24px;width:60px;height:60px;border-radius:50%;background:rgba(255,255,255,.18);font-size:24px}
@media (pointer:coarse){#nkG kbd{display:none}}
/* phones: everything smaller and tighter so the world stays visible */
@media (max-width:640px),(max-height:520px){
#nkG .gCard{border-radius:18px;padding:14px 14px;max-height:calc(100% - 8px)}#nkG .gOv{padding:6px}
#nkG .gCard h2{font-size:20px;margin:4px 0}#nkG .gCard .tx,#nkG .gCard .rem{font-size:15px!important;line-height:1.4}#nkG .gCard p{font-size:14px}
#nkG .gBook>.kk{top:-14px;margin:-14px -14px 0;padding:10px 14px 6px}#nkG .gBook .tabs{flex-wrap:nowrap;overflow-x:auto;margin:4px 0 8px}#nkG .gBook .tabs button{flex:none;padding:6px 10px;font-size:13px;min-height:36px}
#nkG .gBat{padding:10px 10px;border-radius:16px;bottom:6px;width:calc(100% - 12px);max-height:62%;overflow:auto}
#nkG .gBat .top{font-size:12px}#nkG .gSp{gap:4px;margin-bottom:6px}#nkG .gSp button{min-width:54px;padding:4px 5px;font-size:10px;border-width:2px}#nkG .gSp button i{font-size:20px}#nkG .gSp button span{max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#nkG .gBat h3,#nkG .gBat .q{font-size:16px!important}#nkG .gAns button{min-height:42px;font-size:14px;padding:8px}
#nkG .gTalk{bottom:6px;width:calc(100% - 12px);min-height:0;padding:10px 12px 10px 12px;border-radius:16px}#nkG .gTalk .pt{display:none}#nkG .gTalk p{font-size:15px}
#nkG .gGoalW{left:8px;top:8px;max-width:calc(100% - 120px)}#nkG .gGoal{padding:5px 9px;border-radius:12px;min-height:0}#nkG .gGoal small{font-size:10px}#nkG .gGoal b{font-size:13px;line-height:1.25}#nkG .gGoal .gQ{font-size:11px}
#nkG .gMiniW{width:92px!important;height:92px!important;right:8px;top:8px}
#nkG .gBag{width:56px;height:56px;font-size:26px;right:10px;bottom:10px}#nkG .gCamL{width:44px;height:44px;font-size:20px;right:16px;bottom:74px}#nkG .gFr{width:44px;height:44px;font-size:20px;right:16px;bottom:126px}
#nkG .gSpC .art{width:58px;height:58px}#nkG .gSpC .art i{font-size:32px}#nkG .gSpG{grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:6px}#nkG .gSpC{padding:7px}#nkG .gSpC small{display:none}

#nkG .gInv{top:60px}#nkG.inBat .gMiniW{display:none}#nkG .gToast{font-size:15px!important;padding:8px 12px!important}
}
@media (max-width:640px){#nkG .gMiniW{width:110px;height:110px}#nkG .gGoalW{max-width:calc(100% - 140px)}#nkG .gGoal b{font-size:14px}#nkG .gCard h2{font-size:23px}#nkG .gCard .tx,#nkG .gCard .rem{font-size:17px}#nkG .gAns{grid-template-columns:1fr}#nkG .gTalk{padding-left:18px;padding-top:70px}#nkG .gTalk .pt{width:52px;height:52px;font-size:28px;top:10px}}
.nkNewG{display:flex;align-items:center;gap:14px;width:100%;margin:14px 0 4px;padding:16px 18px;border:0;border-radius:22px;cursor:pointer;color:#fff;text-align:left;background:linear-gradient(120deg,#2b1d6b,#6b3fd1 55%,#ff8a5b);box-shadow:0 10px 30px rgba(80,40,160,.35);font:inherit}
.nkNewG i{font-size:42px;font-style:normal}.nkNewG b{display:block;font-size:20px}.nkNewG small{display:block;opacity:.9}.nkNewG em{margin-left:auto;font-style:normal;background:#ffd65a;color:#2a1a00;font-weight:900;border-radius:14px;padding:8px 14px;white-space:nowrap}
`;document.head.append(s)}

/* ---------- open and close ---------- */
async function open(){if(G)return;css();const root=document.createElement('div');root.id='nkG';root.setAttribute('role','application');root.setAttribute('aria-label','Новото приключение');
 root.innerHTML=`<div class="gLoad"><div><div style="font-size:64px">🧙‍♀️</div><b style="font-size:22px">Отваряме портала…</b><div class="bar"><i></i></div><p style="opacity:.7;font-size:14px;margin-top:12px">Подготвяме света…</p></div></div>`;document.body.append(root);document.body.style.overflow='hidden';
 G={root,keys:{},joy:{x:0,y:0},busy:null,t:0,hp:maxHp(),maxHp:maxHp(),yaw:0,pitch:.23,dist:10.5,cam:null,goalT:0,regen:0};
 cleanPacks();if(!await packReady()){const L0=root.querySelector('.gLoad');L0.innerHTML=`<div style="max-width:420px;padding:0 18px"><div style="font-size:64px">🎒</div><b style="font-size:24px">Изтегли играта</b><p style="font-size:16px;line-height:1.5;margin:10px 0 16px">Преди първото приключение изтегли пакета с героите и световете (около 7 MB). После играта тръгва веднага и не засича, дори при слаб интернет.</p><button class="gB" type="button" data-pk="1" style="font-size:18px;padding:12px 22px">⬇️ Изтегли пакета</button> <button class="gB s" type="button" data-gx="1">По-късно</button></div>`;
  L0.querySelector('[data-gx]').onclick=close;await new Promise(res=>L0.querySelector('[data-pk]').onclick=res);if(!G)return;
  L0.innerHTML=`<div><div style="font-size:64px">⬇️</div><b style="font-size:22px">Изтегляме пакета…</b><div class="bar"><i></i></div><p class="pp" style="opacity:.75;font-size:14px;margin-top:12px">0%</p></div>`}
 try{await loadAll(p=>{const b=root.querySelector('.gLoad .bar i');if(b)b.style.width=Math.round(p*100)+'%';const pp=root.querySelector('.gLoad .pp');if(pp)pp.textContent=Math.round(p*100)+'%'})}catch(e){console.error('nkGame load',e);root.querySelector('.gLoad').innerHTML='<div><b>Не успях да заредя играта.</b><p>Провери интернета и опитай пак.</p><button class="gB" type="button" data-gx="1">Затвори</button></div>';root.querySelector('[data-gx]').onclick=close;return}
 if(!G)return;
 const cv=document.createElement('canvas');cv.className='gC';root.prepend(cv);{const vg=document.createElement('div');vg.className='gVig';cv.after(vg)}
 const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;try{G.post=NL.post(R)}catch(e){console.warn(e);G.post=null}if(G.post){R.toneMapping=T.NoToneMapping;try{if(localStorage.getItem('nkG.rich')==='0')G.post.rich=false}catch(e){}}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.3,1500);
 const hemi=new T.HemisphereLight('#dff1ff','#5d6b3a',.7),sun=new T.DirectionalLight('#fff3d6',1.15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:220});sun.shadow.bias=-.0006;scene.add(hemi,sun,sun.target);
 Object.assign(G,{R,scene,cam,sun,hemi,cv});try{const q0=+localStorage.getItem('nkG.q')||0;if(q0||PHONE())setTimeout(()=>setQ(q0),0)}catch(e){}
 G.me=await getRig(ST().g2.hero,wearSt(ST().g2.hero));applyLook(G.me);scene.add(G.me.o);play(G.me,'idle');
 const ui=document.createElement('div');ui.className='gUi';ui.innerHTML=`<div class="gGoalW"><button class="gX" type="button" data-g="exit" aria-label="Изход">✕</button><button class="gGoal" type="button" data-g="goal"><small>Цел</small><b></b><em class="gQ" hidden></em><em class="gQ gA" hidden></em></button></div>
 <button class="gMiniW" type="button" data-g="map" aria-label="Голяма карта (M)"><canvas width="300" height="300"></canvas><span>Карта</span></button>
 <div class="gStat"><div class="gLv" title="Ниво"><b></b></div><div><div class="gHp" aria-label="Живот"></div><div class="gCoin"></div></div></div>
 <button class="gFr" type="button" data-g="fr" aria-label="Приятели"><span>👥</span><em></em></button><button class="gMisB" type="button" data-g="mis" aria-label="Мисии (J)">📜<small>J</small><em></em></button><button class="gAtk" type="button" data-g="atk" aria-label="Удар на шега (F)">⚔️<small>F</small></button><button class="gCar" type="button" data-g="car" aria-label="Кола (R)" hidden>🚗<small>R</small></button><button class="gVoc" type="button" data-g="set" aria-label="Настройки">⚙️</button><button class="gCamL" type="button" data-g="cam" aria-label="Камера (C)">🎥<small>C</small></button><button class="gBag" type="button" data-g="bag" aria-label="Чанта (B)">🎒<small>B</small></button>
 ${matchMedia('(pointer: coarse)').matches?'<div class="gJoy"><i></i></div><button class="gJump" type="button" data-g="jump" aria-label="Скок">⤴</button>':''}<div class="gFade"></div>`;root.append(ui);G.ui=ui;UI.dock(ui);
 root.querySelector('.gLoad').remove();
 root.addEventListener('click',onClick);addEventListener('keydown',onKey);addEventListener('keyup',onKeyUp);addEventListener('resize',resize);
 cv.addEventListener('pointerdown',pDown);addEventListener('pointermove',pMove);addEventListener('pointerup',pUp);addEventListener('pointercancel',pCancel);cv.addEventListener('wheel',e=>{e.preventDefault();G.dist=clamp(G.dist*(e.deltaY>0?1.1:.9),6,34)},{passive:false});
 const joy=ui.querySelector('.gJoy');if(joy)joyInit(joy);
 resize();await travel(ST().g2.land&&land(ST().g2.land)&&(ST().g2.land==='hub'||landLes(land(ST().g2.land)).length)?ST().g2.land:'hub',true);
 G.last=performance.now();G.raf=requestAnimationFrame(loop);roomP();
 if(!ST().g2.picked)setTimeout(pickHero,500);else if(!ST().g2.intro)setTimeout(()=>talkBoyan(true),600)}
function pickHero(){if(!G)return;const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gBook gPick" style="--c:#d94c9a;text-align:center"><h2>Кой ще бъдеш?</h2><p class="tx">Избери героя си. Можеш да го смениш по-късно от чантата.</p><div class="gHeroes">${HEROES.filter(h=>!h.leg).map(h=>`<button type="button" data-ph="${h.id}">${UI.pic('hero',h.id)}${esc(h.n)}</button>`).join('')}</div></div>`;G.root.append(ov);
 G.busy={key:()=>{},esc:()=>{}};ov.addEventListener('click',async e=>{const b=e.target.closest('[data-ph]');if(!b)return;const s=ST();s.g2.hero=b.dataset.ph;s.g2.heroes[s.g2.hero]=1;s.g2.picked=1;save();ov.remove();await swapHero(s.g2.hero);G.busy=null;if(!s.g2.intro)setTimeout(()=>talkBoyan(true),700)})}
/* the New Year costume fits both bodies: it takes the one the player has now */
const nyBody=id=>{if(id===NY.ID&&ST().g2.hero!==id){const b=boy()?'m':'f';look();ST().g2.look.b=b}};
async function swapHero(id){const old=G.me,pos=old.o.position.clone(),ry=old.o.rotation.y;G.scene.remove(old.o);G.me=await getRig(id,wearSt(id),look());applyLook(G.me);G.me.o.position.copy(pos);G.me.o.rotation.y=ry;G.scene.add(G.me.o);play(G.me,'cheer',{once:true});hud()}
function close(){if(!G)return;RC?.end();QZ?.end();VOX.stop();window.nkSound?.stop();cancelAnimationFrame(G.raf);removeEventListener('keydown',onKey);removeEventListener('keyup',onKeyUp);removeEventListener('resize',resize);removeEventListener('pointermove',pMove);removeEventListener('pointerup',pUp);removeEventListener('pointercancel',pCancel);
 try{G.scene?.traverse(o=>{o.geometry?.dispose?.()});G.R?.dispose();G.R?.forceContextLoss?.()}catch(e){}
 G.root.remove();G=null;document.body.style.overflow=A.hidden?'':'hidden';save();try{api().draw()}catch(e){}if(location.hash==='#play')history.replaceState(null,'',location.pathname+location.search)}

const TIPS=['Кажи урока на глас, без да гледаш. Така се запомня най-добре.','Повтори урок след 1, 3 и 7 дни и той остава в паметта.','Грешките са полезни: от тях мозъкът учи най-много.','Обясни урока на някого вкъщи. Ако можеш да го обясниш, значи го знаеш.','Кратко и често е по-добре от дълго и рядко.'];
function scene(ld){const [a,b]=ld.sky,[g1,g2]=ld.g,dk='#1c1638';const bld=ld.id==='hub'?'<path d="M560 520v-70l40-34 40 34v70zM660 520v-90l30-26 30 26v90zM470 520v-60l34-28 34 28v60z" fill="'+dk+'" opacity=".55"/><rect x="592" y="470" width="14" height="18" fill="#ffd65a"/><rect x="684" y="460" width="12" height="16" fill="#ffd65a"/>':'<path d="M640 470v-120h18v-22h16v22h20v-22h16v22h18v120zM600 470v-80h14v-14h12v14h14v80zM730 470v-80h14v-14h12v14h14v80z" fill="'+dk+'" opacity=".6"/><rect x="668" y="420" width="22" height="50" rx="11" fill="#ffd65a" opacity=".85"/>';
 return `<svg viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="gsun"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient></defs>
 <rect width="1000" height="700" fill="url(#gs)"/><circle cx="780" cy="170" r="150" fill="url(#gsun)"/><circle cx="780" cy="170" r="46" fill="#fffbe8"/>
 <g fill="#fff" opacity=".8"><ellipse cx="200" cy="140" rx="90" ry="26"/><ellipse cx="250" cy="122" rx="60" ry="30"/><ellipse cx="520" cy="90" rx="70" ry="20"/></g>
 <path d="M0 400L120 300 230 370 360 250 500 360 620 280 760 380 880 290 1000 360V700H0z" fill="${g2}" opacity=".55"/>
 ${bld}<path d="M0 470Q200 410 400 460T800 450 1000 470V700H0z" fill="${g2}"/><path d="M0 540Q250 490 500 540T1000 530V700H0z" fill="${g1}"/>
 <g fill="${dk}" opacity=".5"><path d="M90 540l26-80 26 80z"/><path d="M130 548l20-62 20 62z"/><path d="M860 530l28-90 28 90z"/><path d="M905 540l20-64 20 64z"/></g>
 <path d="M470 700Q500 600 540 545" stroke="#e6d39c" stroke-width="26" fill="none" stroke-linecap="round" opacity=".9"/>
 <text x="500" y="250" text-anchor="middle" font-size="120">${ld.i}</text></svg>`}
async function travel(id,first){BD?.off();G.gh=undefined;if(G.L)LF.stop(G.L);const f=G.ui.querySelector('.gFade'),nl=land(id);f.innerHTML=scene(nl)+`<div class="tc"><b>${esc(nl.n)}</b><p>💡 ${esc(TIPS[Math.floor(Math.random()*TIPS.length)])}</p></div>`;if(!first){f.style.opacity=1;snd('open');await new Promise(r=>setTimeout(r,900))}
 if(G.L){(G.L.amb||[]).forEach(x=>G.scene.remove(x));G.scene.remove(G.L.group);G.L.mons.length=0}clearPeers();
 const L=G.L=buildLand(id);groundShade(L);NL.linear(L.group);NS.setLand(L.ld);NL.U.snow.value=WN.on(L.ld)?1:0;if(WN.on(L.ld))L.spawn=WN.start;NS.weather(L.group);G.scene.add(L.group);slim(L.group);{const ld=L.ld,cv=ld.cave,rc=ld.rich;G.scene.fog=new T.Fog(new T.Color(rc?'#b9a878':ld.sky[1]).convertSRGBToLinear(),cv?30:rc?35:55,cv?150:rc?250:330);G.hemi.color.set(ld.sky[1]).lerp(new T.Color('#9fc4e8'),cv?0:.45).convertSRGBToLinear();G.hemi.groundColor.set(cv?'#5d6b3a':'#6a5a38').convertSRGBToLinear();
  G.sun.color.set(rc?'#ffc27a':cv?'#fff3d6':'#ffdca6').convertSRGBToLinear();G.sun.intensity=cv?1.3:rc?2.7:2.35;G.hemi.intensity=cv?1.1:rc?1.25:.8;if(G.post){G.post.ex=cv?1.2:1.22;G.post.sat=1}G.R.toneMappingExposure=1;air(ld);SK.enter(L)}
 const sp=G.from&&L.portals.find(p=>p.to===G.from)||null;let x=L.spawn.x,z=L.spawn.z;if(sp){const a=sp.ry;x=sp.x+Math.sin(a)*7;z=sp.z+Math.cos(a)*7}if(L.sch&&(!sp||sp.to==='hub')){x=0;z=143}
 G.me.o.position.set(x,L.H(x,z),z);G.me.o.rotation.y=sp?sp.ry:Math.PI;G.yaw=G.me.o.rotation.y+Math.PI;G.vy=0;G.jy=0;G.move=null;G.from=id;lanterns();spawnTreasure(L);spawnAct(L);LF.spawn(L);PL.spawn(L);BD.spawn(L).catch(e=>console.error('village',e));WN.spawn(L).catch(e=>console.error('winter',e));NY.spawn(L);if(!L.ld.cave){const fl=NL.flowers(L,(x,z,k)=>L.free(x,z,4)&&L.gcol(x,z,gcT)<k,WN.on(L.ld)?0:[700,480,260,0][G.q||0]);if(fl)L.group.add(fl)}CN.land(L);camBtn();voxBtn();L.ready.then(()=>{if(G.L===L)PZ.spawn(L)}).catch(e=>console.error('puzzle',e));if(L.id==='hub')L.ready.then(()=>{spawnReview(L);spawnFinal(L);GI.spawn(L).catch(e=>console.error('giant',e));hubChest(0)});if(!G.mountO&&(ST().g2.mount||myCar()))mountSet();if(L.id==='hub'&&!nb()&&giftReady()&&!G.giftT){G.giftT=1;setTimeout(()=>toast('🎁 Майстор Боян има подарък за теб днес! Иди при него на площада.',3500),2500)}if(!G.pet&&ST().g2.pet)petSet();else if(G.pet)G.pet.position.copy(G.me.o.position);
 const s=ST();s.g2.land=id;save();await L.ready;if(G?.L!==L)return;
 tint();hud();goal(true);CN.arrive(L,L.ld.i,L.ld.n,id==='hub'?'Твоят дом между световете':L.ld.my?(BD.own(L)?'Строй каквото си измислиш':'На гости си'):`${Math.round(pct(L.ld)*100)}% спасено`+(s.g2.saved[id]?' · 💎 кристалът е върнат':''));
 if(!first)setTimeout(()=>{f.style.opacity=0},700);welcome(L,first?600:1900)}
/* the two people by the portal: the first time they explain the land, later they only say hello */
function welcome(L,ms){const w=NW.WELCOME[L.id],ns=L.npcs?.filter(n=>n.act==='greet');if(!w||!ns?.length)return;const g=ST().g2;g.wel=g.wel||{};
 setTimeout(()=>{if(G?.L!==L||Math.hypot(G.me.o.position.x-ns[0].x,G.me.o.position.z-ns[0].z)>24)return;ns.forEach(n=>play(n.g,'cheer',{once:true}));
  if(!nb()&&!g.wel[L.id]&&!G.busy){g.wel[L.id]=1;save();return talk(ns[0].ico,ns[0].nm,w.t)}
  const n=ns[Math.floor(Math.random()*2)],b=label('💬 '+w.s[Math.floor(Math.random()*w.s.length)],null,'#ffffff');b.position.set(0,4.5,0);n.g.o.add(b);setTimeout(()=>n.g.o.remove(b),5200)},ms)}
function tint(){if(!G?.L)return;const ld=G.L.ld;const p=ld.sub?(ST().g2.saved[ld.id]?1.15:.86+.2*pct(ld)):1;G.cv.style.filter=`saturate(${p.toFixed(2)})`}
function resize(){if(!G?.R)return;const w=G.root.clientWidth,h=G.root.clientHeight;G.R.setSize(w,h,false);G.cam.aspect=w/h;G.cam.updateProjectionMatrix()}

/* ---------- HUD ---------- */
function hud(){if(!G?.ui)return;const s=ST(),x=lvl()>=LVMAX?100:s.xp%100;G.ui.querySelector('.gLv').style.setProperty('--p',x+'%');G.ui.querySelector('.gLv b').textContent=lvl();
 G.ui.querySelector('.gHp').innerHTML=G.maxHp>7?`❤️ ${G.hp} / ${G.maxHp}`:'❤️'.repeat(Math.max(0,G.hp))+`<i>${'🤍'.repeat(Math.max(0,G.maxHp-G.hp))}</i>`;G.ui.querySelector('.gCoin').textContent=`🪙 ${s.tok} · ${rank()}`+(s.g2.fishN?` · 🍗 ${s.g2.full||0}/5${fed()?' ⚡':''}`:'')}
function toast(t,ms=2200){if(!G)return;let w=G.root.querySelector('.gToastW');if(!w){w=document.createElement('div');w.className='gToastW';G.root.append(w)}const d=document.createElement('div');d.className='gToast';d.innerHTML=t;w.append(d);while(w.children.length>2)w.firstChild.remove();setTimeout(()=>d.remove(),ms)}
let titleT=0;function title(a,b){toast(`<div style="font-size:26px">${esc(a)}</div><div style="font-size:14px;opacity:.85;font-weight:600">${esc(b)}</div>`,2800)}
function floatAt(pos,txt,col='#fff',cls){if(!G)return;const v=pos.clone().project(G.cam);if(v.z>1)return;const d=document.createElement('div');d.className='gFloat'+(cls?' '+cls:'');d.style.left=((v.x+1)/2*G.root.clientWidth-20)+'px';d.style.top=((1-v.y)/2*G.root.clientHeight-30)+'px';d.style.color=col;d.textContent=txt;G.root.append(d);setTimeout(()=>d.remove(),cls==='huge'?1700:1100)}
function gain(xp,tok,pos){const s=ST(),l0=lvl();s.xp+=xp;if(tok){s.tok+=tok;s.tokAll=(s.tokAll||0)+tok;snd('coin')}save();if(pos&&tok)floatAt(pos,'+'+tok+' 🪙','#ffe27a');if(lvl()>l0){toast(`⭐ Ниво ${lvl()}!<div style="font-size:14px;font-weight:600">Ставаш все по-силна.</div>`,3000);snd('win');play(G.me,'cheer',{once:true})}hud()}

/* ---------- the one goal ---------- */
/* inside a dungeon or a pagoda: the next door, then its guardian, then the chest, then the way out */
function goalIn(){const L=G?.L;if(!L?.gates)return null;const base={hint:`${L.ld.i||'🏯'} ${L.ld.n}`,land:L.id,kind:'in'},at=(o,txt)=>({...base,txt,x:o.x,z:o.z});
 if(L.dchest&&!L.dchest.done)return at(L.dchest,'Отвори сандъка!');if(ST().g2.dchestP?.land===L.id)return at(L.dboss,'Сандъкът се появява…');
 if(L.boss){const i=L.gates.findIndex(g=>!g.open);if(i>=0)return at(L.gates[i],L.ld.pagoda?'Отвори следващата врата':`Отвори врата ${i+1} от ${L.gates.length}`);const b=L.boss.g?.o?.position||L.dboss;return at(b,'Победи пазителя!')}
 const p=L.portals[0];return p?at(p,'Излез през портала'):null}
function goalCalc(){const inn=goalIn();if(inn)return inn;const g=goalCalc0();try{if(g&&g.kind==='shrine'&&g.key){const ld=landOf(g.key),ls=ld?landLes(ld):[],i=ls.findIndex(l=>l.k===g.key),pv=i>0?ls[i-1]:null;if(pv&&ok2(pv)&&!(ST().g2.dngAll||{})['p_'+pv.k])return {txt:`Влез в пагодата „${pv.n}“ и отвори сандъка-загадка`,hint:'🏯 Запомни урока, преди да продължиш',land:ld.id,kind:'pag',key:pv.k}}}catch(e){}return g}
/* a brand-new player: until the first rune there is only walking, one lesson and one fight */
const FIRST='g14',nb=()=>!unl().all&&mastered()<1;
function goalCalc0(){const s=ST(),L=LESS(),plan=(s.plan?.keys||[]).map(k=>L.find(l=>l.k===k)).filter(l=>l&&!ok2(l));
 if(!s.g2.intro)return {txt:'Говори с Майстор Боян на площада',land:'hub',kind:'npc',key:'boyan',hint:'Новата история'};
 if(finalReady())return {txt:'Победи Забравата в последната битка!',hint:'👑 Финалът',land:'hub',kind:'final'};
 if(chReady()&&chI()<1)return {txt:'Върни се при Майстор Боян: главата е завършена!',hint:`📜 Глава ${chI()+1}`,land:'hub',kind:'npc',key:'boyan'};
 {const c=chNow();if(c&&(chI()===1||chI()===2)&&s.g2.chSeen>chI())return {txt:`${c.txt} (${c.n()}/${c.need})`,hint:`📜 Глава ${chI()+1}: ${c.t}`,land:chI()===1?'hub':(LANDS.find(l=>l.sub&&landLes(l).some(ok2))||LANDS.find(l=>l.sub&&landLes(l).length)||{}).id,kind:'npc',key:chI()===1?(['shop','forge','arena'].find(a=>!s.g2.met?.[a])):'trainer'}}
 {const ts=testsSoon()[0];if(ts){const l=ts.keys.map(k=>L.find(x=>x.k===k)).find(l=>l&&!ok2(l));if(l)return {txt:`Вземи руна ${runeNo(l.k)}: „${l.n}“`,hint:`📅 ${ts.t}: ${daysTo(ts.d)===0?'днес!':daysTo(ts.d)===1?'утре':'след '+daysTo(ts.d)+' дни'}`,land:landOf(l.k)?.id,kind:'shrine',key:l.k}}}
 {const dl=s.g2.intro&&dueList();if(dl&&dl.length)return {txt:`Победи Забравата: ${dl.length} ${dl.length===1?'урок':'урока'} за преговор`,hint:'🧠 Дневен преговор',land:'hub',kind:'rev'}}
 if(plan.length){const l=plan[0];return {txt:`Вземи руна ${runeNo(l.k)}: „${l.n}“`,hint:'📅 За училище',land:landOf(l.k)?.id,kind:'shrine',key:l.k}}
 const cq=G?.L&&QDEF[G.L.id]?qState(G.L.id):'none';if(cq==='ready')return {txt:`Вземи наградата от ${QDEF[G.L.id].nm}`,hint:'📜 Квест',land:G.L.id,kind:'npc',key:'quest'};
 const tl=LANDS.find(ld=>ld.sub&&teachable(ld).length);if(tl)return {txt:`Иди при ${SCHOOL[tl.sub].t} за ново заклинание`,hint:`🎓 ${tl.n}`,land:tl.id,kind:'npc',key:'trainer'};
 const ready=LANDS.find(ld=>ld.sub&&!s.g2.saved[ld.id]&&landLes(ld).length&&pct(ld)>=1);if(ready)return {txt:`Победи ${ready.foe}`,hint:`⚔️ ${ready.n}`,land:ready.id,kind:'boss'};
 if(G?.L?.ld?.sub&&!G.L.ld.cave)s.g2.sub0=G.L.ld.sub;const cur=G?.L?.ld?.sub||s.g2.sub0,l=(mastered()<1&&L.find(l=>l.k===FIRST))||L.find(l=>!ok2(l)&&l.s===cur)||L.find(l=>!ok2(l));if(l)return {txt:`Вземи руна ${runeNo(l.k)}: „${l.n}“`,hint:`${landOf(l.k)?.i||''} ${landOf(l.k)?.n||''}`,land:landOf(l.k)?.id,kind:'shrine',key:l.k};
 return {txt:'Всички земи са спасени! Повтаряй в Арената',hint:'🏆 Архимаг',land:'hub',kind:'arena'}}
function goalPos(g){const L=G.L;if(!g.land)return null;if(g.kind==='in')return {x:g.x,z:g.z};
 if(g.land!==L.id){const p=L.portals.find(p=>p.to===(L.id==='hub'?g.land:'hub'));return p?{x:p.x,z:p.z,via:land(L.id==='hub'?g.land:'hub')}:null}
 if(g.kind==='shrine'){const s=L.shrines.find(s=>s.k===g.key);return s&&{x:s.x,z:s.z}}
 if(g.kind==='boss')return L.castle&&{x:L.castle.x,z:L.castle.z+2};
 if(g.kind==='npc'){const n=L.npcs.find(n=>n.act===g.key);return n&&{x:n.x,z:n.z}}
 if(g.kind==='pag'){const p=L.portals.find(p=>p.to==='p_'+g.key);return p&&{x:p.x,z:p.z}}
 if(g.kind==='rev')return L.rev?{x:L.rev.x,z:L.rev.z}:{x:0,z:-48};
 if(g.kind==='final')return L.fin?{x:L.fin.x??14,z:L.fin.z??-44}:{x:14,z:-44};
 if(g.kind==='ny')return NY.at;
 if(g.kind==='arena')return L.arena;return null}
function goal(force){if(!G?.L)return;if(G.pin&&pinDone()){G.pin=null;toast('✅ Мисията е изпълнена! Отвори 📜 Мисии за следващата.',2800)}const g=G.goal=G.pin||goalCalc(),p=G.goalP=goalPos(g);const el=G.ui.querySelector('.gGoal');
 /* one step at a time: first the portal, then what to do behind it */
 el.querySelector('small').textContent=p?.via?'Следваща стъпка':g.hint||'Следваща стъпка';el.querySelector('b').textContent=p?.via?(p.via.id==='hub'?`Върни се в ${p.via.n}: влез в портала`:`Влез в портала: ${p.via.i} ${p.via.n}`):g.txt;
 el.classList.toggle('pq',G.pin?.key==='quest');
 if(!G.beam){const m=new T.Mesh(new T.CylinderGeometry(1.1,1.1,60,16,1,true),new T.MeshBasicMaterial({color:'#ffd65a',transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));G.beam=m;G.scene.add(m)}
 G.beam.visible=!!p;if(p)G.beam.position.set(p.x,G.L.H(p.x,p.z)+30,p.z)}

/* ---------- missions board: every mission you can do now, as big cards; tap one to follow it ---------- */
function missions(){const s=ST(),g=s.g2,out=[],seen=new Set(),add=m=>{const id=m.kind+':'+(m.key||'')+':'+(m.land||'');if(seen.has(id))return;seen.add(id);m.id=id;out.push(m)};
 try{const m=goalCalc();if(m)add({...m,cat:'⭐ Главна мисия',ico:'⭐',main:1})}catch(e){}
 try{testsSoon().forEach(ts=>ts.keys.forEach(k=>{const l=LESS().find(x=>x.k===k);if(l&&!ok2(l))add({txt:`Вземи руна ${runeNo(l.k)}: „${l.n}“`,hint:`📅 ${ts.t}`,cat:'📅 За контролното',ico:'📅',land:landOf(l.k)?.id,kind:'shrine',key:l.k,rew:'Готовност за училище'})}))}catch(e){}
 try{const dl=g.intro&&dueList();if(dl&&dl.length)add({txt:`Победи Забравата: ${dl.length} ${dl.length===1?'урок':'урока'} за преговор`,cat:'🧠 Дневен преговор',ico:'🧠',land:'hub',kind:'rev',rew:'Помниш знанието дълго'})}catch(e){}
 try{const m=g.intro&&NY.mission();if(m)add(m)}catch(e){}
 LANDS.filter(ld=>ld.sub&&landLes(ld).length).forEach(ld=>{
  const l=nextLes(ld);if(l)add({txt:`Вземи руна ${runeNo(l.k)}: „${l.n}“`,hint:ld.i+' '+ld.n,cat:'🔮 Нова руна',ico:'🔮',land:ld.id,kind:'shrine',key:l.k,rew:'Ново знание и по-силни чудовища',prog:[landLes(ld).filter(ok2).length,landLes(ld).length]});
  try{const st=qStep(ld.id),q=qOfLand(ld.id),state=qState(ld.id),d=QDEF[ld.id];if(st&&d&&state!=='none')add({txt:state==='offer'?`Говори с ${d.nm}: има нова задача`:state==='ready'?`Вземи наградата от ${d.nm}`:st.txt,hint:ld.i+' '+ld.n,cat:'📜 Квест',ico:d.ico,land:ld.id,kind:'npc',key:'quest',rew:`+${st.rew} 🪙`,prog:state==='active'&&st.k!=='les'?[q.n,st.need]:null,ready:state==='ready'})}catch(e){}
  try{if(teachable(ld).length)add({txt:`Научи ново заклинание от ${SCHOOL[ld.sub].t}`,hint:ld.i+' '+ld.n,cat:'🎓 Учител',ico:'🎓',land:ld.id,kind:'npc',key:'trainer',rew:'Нова карта в тестето',ready:1})}catch(e){}
  if(!g.saved[ld.id]&&pct(ld)>=1)add({txt:`Победи ${ld.foe}`,hint:ld.i+' '+ld.n,cat:'⚔️ Главен бос',ico:'⚔️',land:ld.id,kind:'boss',rew:'💎 Кристал на знанието',ready:1});
  try{const pl=landLes(ld).find(l=>ok2(l)&&!(g.dngAll||{})['p_'+l.k]);if(pl)add({txt:`Влез в пагодата „${pl.n}“`,hint:'Тест на урока, пазител и сандък-загадка',cat:'🏯 Пагода',ico:'🏯',land:ld.id,kind:'pag',key:pl.k,rew:'❓ Сандък-загадка с вълшебна играчка'})}catch(e){}
  const cv=LANDS.find(c=>c.cave&&!c.pagoda&&c.of===ld.id);if(cv&&g.saved[ld.id])add({txt:`Слез в ${cv.n}: ниво ${((g.dngAll||{})[cv.id]||0)+1}`,hint:'Трудни въпроси от всички уроци',cat:'🕳️ Подземие',ico:'🕳️',land:cv.id,kind:'boss',rew:'🎁 Магически сандък'})});
 return out}
function pinDone(){if(!G.pin)return false;return !missions().some(m=>m.id===G.pin.id)}
function openMissions(){if(!G||G.busy)return;const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gMisC"></div>`;G.root.append(ov);const c=ov.querySelector('.gCard');snd('open');const fin=()=>{ov.remove();G.busy=null};ov.addEventListener('click',e=>{if(e.target===ov)fin()});
 const all=missions(),cur=G.L.ld?.of||G.L.id,score=m=>(m.main?100:0)+(m.ready?40:0)+(m.kind==='rev'?30:0)+(m.kind==='ny'?25:0)+(m.land===cur?20:0)+(m.kind==='pag'?12:m.kind==='shrine'?10:0)+(G.pin&&G.pin.id===m.id?200:0),ms=all.slice().sort((a,b)=>score(b)-score(a)).slice(0,3),more=all.length-ms.length;
 c.innerHTML=`<div class="kk"><span>📜 Твоите мисии</span><span><button class="gB s" type="button" data-mmap="1">🗺️ Карта</button> <button class="gB s" type="button" data-hx="1">✕</button></span></div><p class="gMisP">Една главна мисия и до две странични. Избери и златният лъч ще те заведе.${more>0?` Още ${more} ще се появят, щом завършиш тези.`:''}</p>
 <div class="gMis">${ms.map((m,i)=>{const pin=G.pin?G.pin.id===m.id:m.main;const pr=m.prog?`<div class="pb"><i style="width:${Math.round(Math.min(1,m.prog[0]/Math.max(1,m.prog[1]))*100)}%"></i><small>${m.prog[0]} / ${m.prog[1]}</small></div>`:'';
  return `<button type="button" class="gMi ${pin?'pin':''} ${m.ready?'rdy':''}" data-mi="${i}"><span class="ct">${esc(m.cat)}</span><i>${m.ico}</i><b>${esc(m.txt)}</b>${m.hint?`<small>${esc(m.hint)}</small>`:''}${pr}${m.rew?`<em>🎁 ${esc(m.rew)}</em>`:''}<u>${pin?'✓ Следваш тази':m.ready?'✨ Готово! Отиди ›':'▶ Следвай'}</u></button>`}).join('')||'<p>Няма мисии в момента. Добави уроци, за да отвориш нови земи!</p>'}</div>`;
 c.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.hx){fin();return}if(b.dataset.mmap){fin();openMap();return}
  if(b.dataset.mi!=null){const m=ms[+b.dataset.mi];G.pin=m.main?null:m;fin();snd('coin');toast(`📜 Следваш: ${m.txt}`,2400);goal(true);if(m.land&&m.land!==G.L.id&&!(G.L.id==='hub'&&land(m.land)&&!land(m.land).cave)){await travel(m.land)}}});
 G.busy={key:k=>{if(k==='j')fin()},esc:fin}}
/* ---------- input ---------- */
function onKey(e){if(!G)return;const k=e.key.toLowerCase();if(e.target.closest?.('input,textarea'))return;
 if(G.busy){if(G.busy.key)G.busy.key(k,e);if(k==='escape'&&G.busy.esc)G.busy.esc();return}
 if(BD?.on()&&BD.key(k)){e.preventDefault();return}
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift',' '].includes(k)){G.keys[k]=1;G.move=null;e.preventDefault()}
 if(k===' '&&!G.jy)jump();if(k==='e'||k==='enter')interact();if(k==='m')openMap();if(k==='j'&&has('mis'))openMissions();if(k==='b'&&has('bag'))openBag();if(k==='c')camToggle();if(k==='f'&&has('atk'))PL.swing();if(k==='r')carKey();if(k==='v')camSet(ST().g2.fp?0:2);if(k==='escape')close()}
function onKeyUp(e){if(G)G.keys[e.key.toLowerCase()]=0}
function jump(){if(G.jy||G.vy)return;G.vy=9;play(G.me,'jump',{once:true,ts:1.3})}
let pd=null;
function pDown(e){if(!G||G.busy)return;pd={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,yaw:G.yaw,pitch:G.pitch,drag:false,id:e.pointerId};AC?.resume?.()}
function pMove(e){if(!pd||!G||pd.id!==e.pointerId)return;const dx=e.clientX-pd.x,dy=e.clientY-pd.y;if(!pd.drag&&Math.hypot(dx,dy)>6){pd.drag=true;pd.lx=e.clientX;pd.ly=e.clientY}if(pd.drag&&PL.on()){/* only what the finger moved since last time, so keys and the joystick can turn the view too; the frame loop spreads it out */G.lkX=(G.lkX||0)+(e.clientX-pd.lx)*.005;G.lkY=(G.lkY||0)+(e.clientY-pd.ly)*.004;pd.lx=e.clientX;pd.ly=e.clientY}else if(pd.drag){G.yaw=pd.yaw-dx*.006;G.pitch=clamp(pd.pitch+dy*.004,.12,1.25)}}
function pCancel(e){if(pd&&pd.id===e.pointerId)pd=null}
function pUp(e){if(!pd||!G||pd.id!==e.pointerId)return;const p=pd;pd=null;if(p.drag||G.busy)return;
 const r=G.cv.getBoundingClientRect(),m=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),ray=new T.Raycaster();ray.setFromCamera(m,G.cam);
 const things=[...G.L.shrines.map(s=>({o:s.g,t:{kind:'shrine',s}})),...G.L.npcs.map(n=>({o:n.g.o,t:{kind:'npc',n}})),...G.L.portals.map(p=>({o:p.g,t:{kind:'portal',p}})),...G.L.mons.filter(m=>m.st!=='dead').map(m=>({o:m.g.o,t:{kind:'mon',m}}))];
 for(const th of things){if(ray.intersectObject(th.o,true).length){const o=th.t,pos=o.s||o.n||o.p||o.m;G.move={x:pos.x,z:pos.z,then:o};return}}
 const gr=G.L.group.children.find(c=>c.name==='ground'),hit=ray.intersectObject(gr)[0];if(hit){G.move={x:hit.point.x,z:hit.point.z};mark(hit.point)}}
function mark(p){const m=new T.Mesh(new T.RingGeometry(.4,.7,24),new T.MeshBasicMaterial({color:'#ffd65a',transparent:true,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(p.x,p.y+.08,p.z);G.scene.add(m);let t=0;const f=()=>{t+=.05;m.scale.setScalar(1+t*2);m.material.opacity=1-t;if(t<1&&G)requestAnimationFrame(f);else{G?.scene.remove(m);m.geometry.dispose()}};f()}
function joyInit(j){const k=j.querySelector('i');let id=null;const set=e=>{const r=j.getBoundingClientRect(),dx=e.clientX-r.left-65,dy=e.clientY-r.top-65,d=Math.min(50,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);G.joy={x:Math.cos(a)*d/50,y:Math.sin(a)*d/50};k.style.transform=`translate(${G.joy.x*40}px,${G.joy.y*40}px)`};
 j.addEventListener('pointerdown',e=>{id=e.pointerId;j.setPointerCapture(id);set(e);G.move=null;e.stopPropagation()});j.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e)});const end=()=>{id=null;G.joy={x:0,y:0};k.style.transform=''};j.addEventListener('pointerup',end);j.addEventListener('pointercancel',end)}
/* three views: behind the hero, free to turn, through the hero's eyes */
function camToggle(){if(!G)return;const g=ST().g2;camSet(g.fp?0:g.camFree?2:1)}
function camSet(v){if(!G)return;const g=ST().g2;g.fp=v===2?1:0;g.camFree=v===1;if(v===2){G.yaw=G.me.o.rotation.y+Math.PI;G.fpP=G.lkX=G.lkY=0}else if(!v)G.camP=null;save();camBtn();toast(['🎥 Камерата следва героя отзад','🎥 Свободна камера: върти я с пръст или мишка','👁️ Гледаш през очите на героя. Погледът се обръща накъдето вървиш'][v],2600)}
function camBtn(){const b=G?.ui?.querySelector('.gCamL');if(b){const g=ST().g2;b.classList.toggle('free',!!g.camFree||!!g.fp);b.firstChild.nodeValue=g.fp?'👁️':'🎥'}}
function onClick(e){const b=e.target.closest('[data-g]');if(!b||!G)return;const a=b.dataset.g;
 if(a==='exit')close();else if(a==='map')openMap();else if(a==='bag')openBag();else if(a==='cam')camToggle();else if(a==='set')openSettings();else if(a==='atk')PL.swing();else if(a==='car')carKey();else if(a==='fr')openFriends();else if(a==='goal'||a==='mis'){if(has('mis'))openMissions();else toast('✨ Следвай златния лъч: той те води към следващата стъпка.')}else if(a==='jump')jump();else if(a==='act')interact()}

/* ---------- what is near, and acting on it ---------- */
function nearest(){const L=G.L,p=G.me.o.position;let best=null,bd=1e9;const chk=(d,t)=>{if(d<bd){bd=d;best=t}};
 L.shrines.forEach(s=>chk(Math.hypot(p.x-s.x,p.z-s.z)-3.4,{kind:'shrine',s}));L.npcs.forEach(n=>chk(Math.hypot(p.x-n.x,p.z-n.z)-2.6,{kind:'npc',n}));
 if(L.boss&&L.boss.st!=='dead')chk(Math.hypot(p.x-L.boss.x,p.z-L.boss.z)-4.5,{kind:'mon',m:L.boss});
 GI.near(L,p,chk);if(L.rev&&L.rev.st!=='dead')chk(Math.hypot(p.x-L.rev.x,p.z-L.rev.z)-4.5,{kind:'mon',m:L.rev});
 if(L.castle&&!L.boss)chk(Math.hypot(p.x-L.castle.x,p.z-L.castle.z)-5,{kind:'castle'});
 (L.gates||[]).forEach(g=>{if(!g.open)chk(Math.hypot(p.x-g.x,p.z-g.z)-6,{kind:'gate',g})});if(L.dchest&&!L.dchest.done)chk(Math.hypot(p.x-L.dchest.x,p.z-L.dchest.z)-4,{kind:'dchest'});if(L.camp)chk(Math.hypot(p.x-L.camp.x,p.z-L.camp.z)-3.4,{kind:'camp'});if(L.home)chk(Math.hypot(p.x-L.home.x,p.z-L.home.z)-7,{kind:'home'});if(L.well)chk(Math.hypot(p.x-L.well.x,p.z-L.well.z)-3.6,{kind:'well'});if(nearWater())chk(-.01,{kind:'fish'});if(L.school)chk(Math.hypot(p.x-L.school.x,p.z-L.school.z)-6.5,{kind:'school'});LF.near(L,p,chk);PZ.near(L,p,chk);SK.near(L,p,chk);BD.near(L,p,chk);WN.near(L,p,chk);NY.near(L,p,chk);
 if(L.qz){const n=L.npcs.find(n=>n.act==='quiz');if(n)chk(Math.hypot(p.x-L.qz.x,p.z-L.qz.z)-6.5,{kind:'npc',n})}
 if(L.gp){const n=L.npcs.find(n=>n.act==='race');if(n)chk(Math.hypot(p.x-L.gp.x,p.z-L.gp.z)-5,{kind:'npc',n})}
 if(L.sl){const n=L.npcs.find(n=>n.act==='sled');if(n)chk(Math.hypot(p.x-L.sl.x,p.z-L.sl.z)-5,{kind:'npc',n})}
 /* the person you were sent to answers first, even when others stand close by */
 if(G.goal?.kind==='npc'&&!BD?.on()){const n=L.npcs.find(n=>n.act===G.goal.key);if(n&&Math.hypot(p.x-n.x,p.z-n.z)<3.4)return {kind:'npc',n}}
 return bd<0&&!BD?.on()?best:null}
function prompt(t){let el=G.root.querySelector('.gPrompt');const txt=t?{shrine:`Отвори урока „${t.s?.l.n}“`,npc:`Говори с ${t.n?.nm}`,mon:'Започни битката',castle:'Огледай замъка',gate:'Отвори вратата на знанието',dchest:'Отвори магическия сандък',camp:'🔥 Седни до огъня',home:'🏠 Влез в къщата си',well:'⛲ Виж общата цел',school:'🎓 Виж заклинанията си',fish:'🎣 Хвърли въдицата',life:t.kind==='life'?LF.word(t):'',win:WN.word(),ny:t.kind==='ny'?NY.word():'',puz:t.kind==='puz'?PZ.word(G.L):'',vis:SK.word(),giant:t.kind==='giant'?GI.word():'',bld:'📋 Виж селото'}[t.kind]:'';
 if(!t||G.busy){el?.remove();return}if(!el){el=document.createElement('button');el.type='button';el.className='gPrompt';el.dataset.g='act';G.root.append(el)}const h=`<kbd>E</kbd>${esc(txt)}`;if(el.innerHTML!==h)el.innerHTML=h}
function interact(t=nearest()){if(!t||G.busy)return;G.move=null;
 if(t.kind==='shrine'){if(locked(t.s)){toast(`🔒 Първо вземи руна ${runeNo(t.s.prev.k)}: „${esc(t.s.prev.l.n)}“. Победи пазителя ѝ с ★★ и тази руна ще се отвори.`);return}lessonCards(t.s)}else if(t.kind==='npc')talkNpc(t.n);else if(t.kind==='giant')GI.talk(G.L);else if(t.kind==='mon')battleMon(t.m);else if(t.kind==='portal')portal(t.p);else if(t.kind==='gate')gateQuiz(t.g);else if(t.kind==='dchest')magicChest();else if(t.kind==='camp')campfire();else if(t.kind==='home')openHome();else if(t.kind==='school'){const n=G.L.npcs.find(n=>n.act==='trainer');if(n)teachMe(n)}else if(t.kind==='well')weekGoal();else if(t.kind==='fish')fishing();else if(t.kind==='life')LF.act(G.L,t);else if(t.kind==='win')WN.act(G.L);else if(t.kind==='ny')NY.act(G.L);else if(t.kind==='puz')PZ.open(G.L);else if(t.kind==='vis')SK.open(G.L);else if(t.kind==='bld')BD.open();
 else if(t.kind==='castle')talk('🏰','Замъкът',[!landLes(G.L.ld).length?'Вратите са заключени от Сянката. Уроците за тази земя се пишат. Щом се появят, ще можеш да я предизвикаш.':pct(G.L.ld)>=1?'Сянката още я няма. Влез пак след малко.':`Вратите са заключени от Сянката. Научи всички уроци в тази земя с ★★ (сега ${Math.round(pct(G.L.ld)*100)}%), и тя ще излезе да се бие за кристала.`])}
function portal(p){const tl=land(p.to);if(tl?.my)p.locked=!vilOk();else if(tl?.pagoda)p.locked=!ok2(pagLes(tl));else if(tl?.cave)p.locked=landMastered(land(tl.of))<1;else if(FN.BANK[p.to]&&!landLes(tl).length)p.locked=!FN.open(p.to);if(p.locked){if(!G.lockT||performance.now()-G.lockT>4000){G.lockT=performance.now();toast(tl?.my?'🔒 Твоето село се отваря, щом вземеш три руни.':tl?.pagoda?`🔒 Тази пагода се отваря, щом вземеш руната „${esc(pagLes(tl)?.n||'')}“ с ★★.`:land(p.to)?.cave?'🔒 Подземието се отваря, щом научиш поне 1 урок от тази земя с ★★.':FN.BANK[p.to]?'🔒 Тази земя се отваря, щом вземеш първата си руна.':'🔒 Тази земя ще се отвори, щом имаш уроци по този предмет.')}return}travel(p.to).catch(e=>{console.error(e);const f=G.ui.querySelector('.gFade');if(f)f.style.opacity=0;toast('Нещо се обърка при пътуването. Опитай пак.')})}

/* ---------- dialogue ---------- */
const VOX={on(){return !!G&&ST().g2.voice!==0&&!!window.nkVoice},
 say(t,lang){if(this.on())window.nkVoice.say(tx(t),{lang,pitch:1.08})},
 stop(){window.nkVoice?.stop()}};
function voxBtn(){const b=G?.ui?.querySelector('.gVoc');if(b){const all=SETS.every(s=>!s.on());b.innerHTML=UI.svg(all?'mute':'set');b.classList.toggle('off',all);b.title=all?'Настройки: всичко е заглушено':'Настройки'}}
/* the settings: voice, effects and music, each with a switch of its own; saved with the player */
const SETS=[{k:'voice',i:'🗣️',n:'Глас',d:'Героите четат на глас',on:()=>ST().g2.voice!==0,set(v){ST().g2.voice=v?1:0;if(v)VOX.say('Гласовете са включени.');else VOX.stop()}},
 {k:'sfx',i:'🔔',n:'Звукови ефекти',d:'Стъпки, магии, монети, коли, птици',on:()=>ST().g2.sfx!==0,set(v){ST().g2.sfx=v?1:0;window.nkSound?.effects(v);if(v)snd('coin')}},
 {k:'mute',i:'🎵',n:'Музика',d:'Мелодия за всяка земя и всяка битка',on:()=>!ST().g2.mute,set(v){ST().g2.mute=!v}}];
/* may open over a talk or a fight, and gives the keys back to it after */
function openSettings(){if(!G||G.root.querySelector('.gSet'))return;const old=G.busy,ov=document.createElement('div');ov.className='gOv gSet';ov.innerHTML=`<div class="gCard gBook" role="dialog" aria-label="Настройки"><div class="kk"><span>⚙️ Настройки</span><button class="gB s" type="button" data-hx="1">✕ Затвори</button></div>${SETS.map(s=>`<button type="button" class="gSw" role="switch" data-set="${s.k}" aria-checked="${s.on()}"><i>${s.i}</i><span><b>${s.n}</b><small>${s.d}</small></span><u></u></button>`).join('')}</div>`;G.root.append(ov);
 const me={key:()=>{},esc(){ov.remove();if(G?.busy===me)G.busy=old}};G.busy=me;snd('open');
 ov.addEventListener('click',e=>{e.stopPropagation();if(e.target===ov||e.target.closest('[data-hx]'))return me.esc();const b=e.target.closest('[data-set]');if(!b)return;const s=SETS.find(x=>x.k===b.dataset.set);s.set(!s.on());save();b.setAttribute('aria-checked',s.on());voxBtn()})}
/* {он|тя}: the first word for a boy, the second for a girl */
const bg=t=>String(t).replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,m,f)=>boy()?m:f);
function talk(ico,nm,lines,done,btns){if(!G)return;lines=lines.map(bg);let i=0,typing=null;const box=document.createElement('div');box.className='gTalk';G.root.append(box);
 const fin=()=>{clearInterval(typing);VOX.stop();box.remove();G.busy=null;done?.()};
 const show=()=>{const last=i===lines.length-1,t=lines[i];VOX.say(t);box.innerHTML=`<div class="pt">${ico}</div><span class="nm">${esc(nm)}</span><p></p><div class="bt">${last&&btns?btns.map((b,j)=>`<button class="gB${j?' s':''}" type="button" data-tb="${j}">${esc(b[0])}</button>`).join(''):`<button class="gB" type="button" data-tb="n">${last?'Добре ✓':'Напред ›'}</button>`}</div>`;
  const p=box.querySelector('p');let n=0;clearInterval(typing);if(calm()){p.textContent=t}else typing=setInterval(()=>{n+=2;p.textContent=t.slice(0,n);if(n>=t.length)clearInterval(typing)},18)};
 const next=()=>{const p=box.querySelector('p');if(p.textContent.length<lines[i].length){clearInterval(typing);p.textContent=lines[i];return}if(i<lines.length-1){i++;show()}else fin()};
 box.addEventListener('click',e=>{const b=e.target.closest('[data-tb]');if(!b){next();return}if(b.dataset.tb==='n')next();else{const f=btns[+b.dataset.tb][1];clearInterval(typing);box.remove();G.busy=null;f?.()}});
 G.busy={key:k=>{if(k==='e'||k==='enter'||k===' ')next()},esc:fin};show();prompt(null)}
/* a teacher first offers to explain what the player still mixes up in this land, once a visit */
function teachMe(n){const w=!G.L.taught&&TC?.weak().find(w=>landLes(G.L.ld).some(l=>l.k===w.k.split('|')[0]));if(!w)return openTrainer(n);G.L.taught=1;talk(n.ico,n.nm,[`Виждам, че „${plain(TC._.name(w.k))}“ още те обърква. Искаш ли да ти го покажа по друг начин?`],null,[['🎓 Да, обясни ми',()=>TC.open(w.k,{back:'Затвори'})],['Виж заклинанията',()=>openTrainer(n)]])}
function talkNpc(n){const L=G.L;if(['shop','forge','arena'].includes(n.act)){const g=ST().g2;g.met=g.met||{};if(!g.met[n.act]){g.met[n.act]=1;save();setTimeout(()=>goal(true),300)}}if(n.act==='trainer'||!n.g.people)play(n.g,'use',{once:true});n.g.o.rotation.y=Math.atan2(G.me.o.position.x-n.x,G.me.o.position.z-n.z);FK.speak(n);
 if(n.act==='folk')return FK.talk(n);if(n.act==='trainer')return teachMe(n);if(n.act==='greet'){play(n.g,'cheer',{once:true});return talk(n.ico,n.nm,n.lines)}
 if(n.act==='settler')return BD.talk(n);if(n.act==='dragon')return talkDragon(n);if(n.act==='bard')return LF.song(L);if(n.act==='santa')return WN.santa(L);if(n.act==='rashkov')return PL.talk();
 if(n.act==='quest')return talkQuest(n);
 if(n.act==='boyan')return talkBoyan();
 if((n.act==='forge'||n.act==='shop')&&!has('shop'))return talk(n.ico,n.nm,n.act==='shop'?['Здравей! Аз съм Ива. Рафтовете ми още са празни.','Вземи първите си руни и ела пак: тогава ще имам отвари и любимци за теб!']:['Огънят в ковачницата едва гори.','Научи първите си уроци и ела пак: тогава ще ти изкова истинско оръжие!']);
 if(n.act==='forge')return talk(n.ico,n.nm,n.lines,null,[['🔨 Покажи екипировката',()=>openForge()],['Не сега']]);
 if(n.act==='shop')return talk(n.ico,n.nm,n.lines,null,[['🛒 Магазина',()=>openShop()],['🧙 Героите',()=>openBag('hero')],['Не сега']]);
 if(n.act==='race'){if(nb())return talk(n.ico,n.nm,['Здравей! Аз съм Рени и поддържам пистата.','Вземи първата си руна и ела пак: тогава ще ти дам кола!']);return talk(n.ico,n.nm,['Моторите са загрети! Три писти, нитро и дрифт. Готови ли сте за Атлас Гран При?'],null,[['🏁 Към пистата',()=>RC.menu()],['По-късно']])}
 if(n.act==='quiz'){if(nb())return talk(n.ico,n.nm,['Здравей! Аз съм Мира и водя куиз вечерта.','Вземи първата си руна и ела пак: тогава ще имаш какво да покажеш на сцената!']);return talk(n.ico,n.nm,['Добре дошли на куиз вечерта! Един въпрос за всички. Който знае, печели, а който сгреши, научава защо.'],null,[['🎤 Към сцената',()=>QZ.menu()],['По-късно']])}
 if(n.act==='sled'){if(nb())return talk(n.ico,n.nm,['Ехе, искаш да се спуснеш! Вземи първата си руна и ела пак: тогава ще ти дам шейна.']);return talk(n.ico,n.nm,['Снегът е чудесен днес! Който знае отговорите, стига пръв долу. Тръгваме ли?'],null,[['🛷 Към хълма',()=>SL.menu()],['По-късно']])}
 if(n.act==='arena'){const pool=qpool(null,5);if(!pool.length)return talk(n.ico,n.nm,['Първо научи поне един урок, после ела да тренираме!']);return talk(n.ico,n.nm,n.lines,null,[['🏟️ Дуел',()=>AR.menu()],['⚔️ Повторение',()=>arena()],['По-късно']])}
 talk(n.ico,n.nm,n.lines)}
function talkBoyan(first){const s=ST();if(!s.g2.intro){return talk('🛡️','Майстор Боян',[
 'Ето те и теб! Забравата открадна знанието на света и всичко посивя.',
 'Помогни ми да го върнем. Върви по златния лъч: той води към първата ти руна!'],()=>{s.g2.intro=1;if(nb())s.g2.chSeen=1;save();gain(0,20,G.me.o.position);if(!nb())setTimeout(()=>chTalk(),500);goal(true)})}
 if(!nb()&&giftReady()){const c=giftGive();return talk('🛡️','Майстор Боян',[`🎁 Подаръкът ти за днес: +${c} 🪙 и 🧪 отвара! Ела и утре за по-голям.`],()=>setTimeout(()=>{if(!G.busy)talkBoyan()},300))}
 if(chTalk())return;
 const g=goalCalc();talk('🛡️','Майстор Боян',[`Браво, ${rank().toLowerCase()}! Спасени земи: ${Object.keys(s.g2.saved).length} от ${LANDS.filter(l=>l.sub&&landLes(l).length).length}.`,`Следващата ти цел: ${g.txt}. Следвай златния лъч.`])}

/* ---------- questions ---------- */
function qOf(k){const L=window.atlasLessons?.[k];return (L?.qz||[]).map(q=>({k,q:q[0],a:q[1],c:q[2],e:q[3]}))}
function qpool(sub,n){const L=LESS().filter(l=>!sub||l.s===sub);const seen=L.filter(l=>api().S().log?.[l.k]);const use=seen.length?seen:L;/* no lessons yet: the general questions of nikol-finds.js */if(sub&&!L.length)return FN.qs(LANDS.find(l=>l.sub===sub)?.id).slice(0,n);return shuffle(use.flatMap(l=>qOf(l.k))).slice(0,n)}
const GEOP=[['Евразия',205,36,'l'],['Северна Америка',66,38,'l'],['Южна Америка',100,90,'l'],['Европ',160,32,'l'],['Ази',228,40,'l'],['Африк',165,74,'l'],['Австрал',262,98,'l'],['Антаркт',150,133,'l'],['Тих',34,82,'w'],['Атлант',120,66,'w'],['Индийск',212,96,'w'],['Ледовит',150,16,'w'],['Южен океан',60,122,'w']];
const geoAt=t=>{const x=String(t).toLowerCase();return GEOP.find(g=>x.includes(g[0].toLowerCase()))||null};
const GEOMAP=`<svg class="gMapBg" viewBox="0 0 300 150" preserveAspectRatio="none"><defs><pattern id="gmG" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0V25H0" fill="none" stroke="#ffffff22" stroke-width=".6"/></pattern></defs><rect width="300" height="150" fill="#5aa9d6"/><rect width="300" height="150" fill="url(#gmG)"/><g fill="#c9b27a" stroke="#8f7a45" stroke-width="1"><path d="M30 20 Q60 8 98 18 Q112 30 96 48 Q84 58 76 64 Q60 60 50 50 Q34 40 30 20Z"/><path d="M88 66 Q104 62 114 74 Q112 96 100 118 Q92 116 90 100 Q84 84 88 66Z"/><path d="M146 22 Q160 14 178 20 Q174 34 160 40 Q148 38 146 22Z"/><path d="M176 16 Q220 6 266 18 Q280 34 262 54 Q240 62 214 60 Q196 54 180 44 Q172 30 176 16Z"/><path d="M148 50 Q170 44 186 54 Q190 76 176 98 Q166 104 160 92 Q150 74 148 50Z"/><path d="M246 88 Q262 82 278 90 Q278 104 262 108 Q248 104 246 88Z"/><path d="M40 140 Q150 128 260 140 L260 150 L40 150Z"/></g></svg>`;
function geoFight(q,el,ord){const pl=ord.map(i=>geoAt(q.a[i]));if(pl.every(Boolean)&&new Set(pl).size===pl.length){return `<div class="gGeoK">🗺️ Карта на изследователя: цели се в правилното място!</div><p class="q">${fr(q.q)}</p><div class="gGMap">${GEOMAP}${ord.map((i,j)=>`<button type="button" data-qa="${i}" class="gPin ${pl[j][3]}" style="left:${pl[j][1]/3}%;top:${pl[j][2]/1.5}%"><kbd>${j+1}</kbd>${fr(q.a[i])}</button>`).join('')}</div><div class="gFbW"></div>`}
 const pos=['n','e','s','w'];return `<div class="gGeoK">🧭 Компасът на изследователя</div><p class="q">${fr(q.q)}</p><div class="gCmp"><i class="rose">🧭</i>${ord.map((i,j)=>`<button type="button" data-qa="${i}" class="c${pos[j]}"><kbd>${j+1}</kbd>${fr(q.a[i])}</button>`).join('')}</div><div class="gFbW"></div>`}
const SUBF={math:{k:'⛏️ Мината на числата: разбий правилния кристал!',cls:'gMath',hit:'💥'},nature:{k:'🌳 Дървото на живота: накарай правилното цвете да цъфне!',cls:'gNat',ctr:'🌳',hit:'🌸'},bel:{k:'🪶 Перото на думите: впиши правилната дума!',cls:'gBel',hit:'✒️'},hist:{k:'🏺 Плочите на времето: избери правилната плочка!',cls:'gHist',hit:'🏛️'},eng:{k:'💬 Островът на думите: кажи го правилно!',cls:'gEng',hit:'⭐'}};
const isYear=t=>/^\s*(\d{1,4})\s*(г\.?)?\s*(пр\.?\s*Хр\.?)?\s*$/i.test(String(t).replace(/<[^>]+>/g,''));
const yearV=t=>{const x=String(t),n=parseInt(x.match(/\d+/)[0]);return /пр/i.test(x)?-n:n};
function subFight(sub,q,ord){const f=SUBF[sub];let qq=fr(q.q),body;
 if(sub==='hist'&&ord.every(i=>isYear(q.a[i]))){const vs=ord.map(i=>yearV(q.a[i])),mn=Math.min(...vs),mx=Math.max(...vs),sp=Math.max(1,mx-mn),rk=vs.map(v=>vs.filter(x=>x<v).length);body=`<div class="gTime"><i class="ln"></i>${ord.map((i,j)=>`<button type="button" data-qa="${i}" style="left:${14+72*(vs[j]-mn)/sp}%;top:${rk[j]%2?62:8}%"><kbd>${j+1}</kbd>${fr(q.a[i])}</button>`).join('')}</div>`;return `<div class="gGeoK">⏳ Лентата на времето: посочи правилната година!</div><p class="q">${qq}</p>${body}<div class="gFbW"></div>`}
 if(sub==='bel'&&/_{2,}|\.{3}|…/.test(q.q))qq=fr(q.q).replace(/_{2,}|\.{3}|…/,'<span class="gBlank">____</span>');
 if(f.ctr){const pos=['n','e','s','w'];body=`<div class="gCmp ${f.cls}"><i class="rose">${f.ctr}</i>${ord.map((i,j)=>`<button type="button" data-qa="${i}" class="c${pos[j]}"><kbd>${j+1}</kbd>${fr(q.a[i])}</button>`).join('')}</div>`}
 else body=`<div class="gSubA ${f.cls}">${ord.map((i,j)=>`<button type="button" data-qa="${i}"><kbd>${j+1}</kbd>${fr(q.a[i])}</button>`).join('')}</div>`;
 return `<div class="gGeoK">${f.k}</div><p class="q">${qq}</p>${body}<div class="gFbW"></div>`}
function qCard(q,el,cb,col,bat){if(G)G.curQ=q;VOX.say(q.q,subOf(G?.L?.ld)==='eng'&&!/[а-яА-Я]/.test(tx(q.q))?'en':'bg');const cb0=cb;cb=r=>{if(!r&&G?.L?.ld?.pagoda)G.L.pw=(G.L.pw||0)+1;cb0(r)};const ord=shuffle(q.a.map((t,i)=>i));const sbj=bat&&ord.length<=4?subOf(G?.L?.ld):null,geo=sbj==='geo'||!!SUBF[sbj];if(geo){el.innerHTML=(q.again?'<span class="gAgainT">🔁 Пак този въпрос: сега знаеш отговора!</span>':q.weak&&TC?TC.tag:'')+(sbj==='geo'?geoFight(q,el,ord):subFight(sbj,q,ord));el.classList.add('gGeoQ')}else el.innerHTML=`${q.again?'<span class="gAgainT">🔁 Пак този въпрос: сега знаеш отговора!</span>':q.weak&&TC?TC.tag:''}<p class="q">${fr(q.q)}</p><div class="gAns">${ord.map((i,j)=>`<button type="button" data-qa="${i}"><kbd>${j+1}</kbd>${fr(q.a[i])}</button>`).join('')}</div><div class="gFbW"></div>`;let done=false;
 const pick=i=>{if(done)return;done=true;const right=i===q.c;if(bat&&right)try{wkAdd()}catch(e){}el.querySelectorAll('[data-qa]').forEach(b=>{const v=+b.dataset.qa;if(v===q.c)b.classList.add('ok');else if(v===i)b.classList.add('no');b.disabled=true});
  if(geo&&right){const b=el.querySelector(`[data-qa="${i}"]`);b&&b.insertAdjacentHTML('beforeend',`<i class="gHitX">${SUBF[sbj]?.hit||'📍'}</i>`);const bl=el.querySelector('.gBlank');if(bl){bl.textContent=q.a[q.c];bl.classList.add('on')}}el.querySelector('.gFbW').innerHTML=`<div class="gFb ${right?'ok':'no'}">${right?'✅ Точно така!':'❌ Правилният отговор е: <b>'+fr(q.a[q.c])+'</b>'}${q.e?'<br>'+fr(q.e):''}</div>`;cb(right)};
 el.querySelectorAll('[data-qa]').forEach(b=>b.onclick=()=>pick(+b.dataset.qa));return {key:k=>{const n=+k;if(n>=1&&n<=ord.length)pick(ord[n-1])}}}

/* ---------- lesson as short cards ---------- */
const cardXp={};/* rereading a scroll is free, but its small checks give experience once per visit */
function lessonCards(s){const L=window.atlasLessons[s.k],steps=L.steps||[],qs=qOf(s.k),c=G.L.ld.c;const cards=[];steps.forEach((st,i)=>{cards.push({st});if(i%2===1&&i<steps.length-1&&qs.length)cards.push({q:qs[Math.floor(i/2)%qs.length]})});
 const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gScrollW" style="--c:${c}"><i class="rod"></i><div class="gCard gScroll"></div><i class="rod"></i></div>`;G.root.append(ov);const card=ov.querySelector('.gCard');let i=0,qh=null;snd('open');play(G.me,'use',{once:true});
 const fin=()=>{VOX.stop();ov.remove();G.busy=null};
 const show=()=>{qh=null;const cd=cards[i],dots=cards.map((_,j)=>`<i class="${j<=i?'on':''}"></i>`).join('');
  const head=`<div class="kk"><span>📜 Свитък · ${esc(s.l.n)}</span><span class="dots">${dots}</span></div>`;
  if(cd.st){const st=cd.st;VOX.say(tx(st.h)+'. '+tx(st.p)+(st.r?'. Запомни: '+tx(st.r):''));card.innerHTML=`${head}<h2>${fr(st.h)}</h2>${st.p?`<p class="tx">${fr(st.p)}</p>`:''}${st.r?`<div class="rem"><small>💡 ЗАПОМНИ</small>${fr(st.r)}</div>`:''}${st.w?.length?`<div class="chips">${st.w.map(w=>`<button type="button" class="chip">${fr(w[0])}<span>${fr(w[1])}</span></button>`).join('')}</div>`:''}
   <div class="nav"><button class="gB s" type="button" data-cn="b">${i?'‹ Назад':'✕ Затвори'}</button><button class="gB" type="button" data-cn="n">${i===cards.length-1?'⚔️ Към практиката':'Напред ›'}</button></div>`;
   card.querySelectorAll('.chip').forEach(b=>b.onclick=()=>b.classList.toggle('op'))}
  else{card.innerHTML=`${head}<h2>🧠 Бърза проверка</h2><div class="qW"></div><div class="nav"><button class="gB s" type="button" data-cn="b">‹ Назад</button><button class="gB" type="button" data-cn="n" disabled style="opacity:.4">Напред ›</button></div>`;
   const nb=card.querySelector('[data-cn=n]');qh=qCard(cd.q,card.querySelector('.qW'),r=>{nb.disabled=false;nb.style.opacity=1;snd(r?'coin':'no');const xk=s.k+':'+i;if(r&&!cardXp[xk]){cardXp[xk]=1;gain(5,0)}},c)}
  card.scrollTop=0};
 card.addEventListener('click',e=>{const b=e.target.closest('[data-cn]');if(!b)return;if(b.dataset.cn==='b'){if(i)i--,show();else fin()}else{if(i<cards.length-1){i++;show()}else{fin();guardian(s)}}});
 G.busy={key:k=>{if(qh)qh.key(k);if(k==='arrowright'&&!qh){if(i<cards.length-1){i++;show()}}if(k==='arrowleft'&&i){i--;show()}},esc:fin};prompt(null);show()}

/* ---------- growth: spells, gear and monsters that get stronger with you ---------- */
const SPELLS=[
 {id:'spark',a:'bolt',n:'Искра',i:'⚡',m:1,cd:0,need:0,c:'#ffe27a',d:'Бърз удар. Винаги готова.'},
 {id:'fire',a:'bolt',n:'Огнена топка',i:'🔥',m:2,cd:2,need:1,c:'#ff7a3a',d:'Двоен удар.'},
 {id:'shield',a:'wave',n:'Щит',i:'🛡️',m:1,cd:3,need:2,c:'#7ad7ff',d:'Удар и щит: следващата грешка не те наранява.',fx:'shield'},
 {id:'heal',a:'wave',n:'Лечение',i:'💚',m:.5,cd:3,need:3,c:'#6cff9a',d:'Малък удар и връща 2 сърца.',fx:'heal'},
 {id:'ice',a:'storm',n:'Ледено копие',i:'❄️',m:2.5,cd:3,need:5,c:'#bfefff',d:'Силен удар.'},
 {id:'star',a:'storm',n:'Звездопад',i:'🌟',m:4,cd:4,need:7,c:'#fff3a0',d:'Много силен удар.'},
 {id:'dragon',a:'summon',n:'Драконов дъх',i:'🐉',m:6,cd:5,need:10,c:'#ff4d6d',d:'Най-силното заклинание.'}];
const WEAP=[{id:'w0',n:'Дървено оръжие',i:'🪵',atk:1,p:0,need:0},{id:'w1',n:'Желязно оръжие',i:'⚔️',atk:2,p:60,need:1},{id:'w2',n:'Кристално оръжие',i:'💎',atk:3,p:160,need:3},{id:'w3',n:'Огнено оръжие',i:'🔥',atk:4,p:320,need:5},{id:'w4',n:'Звездно оръжие',i:'🌟',atk:6,p:600,need:8}];
const ARM=[{id:'a0',n:'Пътнически дрехи',i:'👕',hp:0,p:0,need:0},{id:'a1',n:'Кожена броня',i:'🦺',hp:1,p:50,need:1},{id:'a2',n:'Верижна ризница',i:'⛓️',hp:2,p:140,need:3},{id:'a3',n:'Кристална броня',i:'💠',hp:3,p:300,need:5},{id:'a4',n:'Драконова броня',i:'🐲',hp:5,p:550,need:8}];
const mastered=()=>LESS().filter(ok2).length;
/* every subject school has a teacher who teaches its own spells as you master its lessons */
const SP=(id,n,i,a,m,cd,xp,c,d,fx,k)=>({id,n,i,a,m,cd,xp,c,d,fx,k:k||1});
/* a: bolt (a magic shot), summon (a creature flies at the foe), swarm (many little creatures), storm (strikes from the sky), wave (a ring of power), quake (the ground shakes) */
const SCHOOL={
 geo:{t:'Учителката Мира Компас',sp:[
  SP('g1','Вихрушка','🌪️','wave',1.5,1,20,'#9fe8ff','Вятърът от четирите посоки се завърта около врага.'),
  SP('g2','Морската змия','🐍','summon',2,2,80,'#3fa8ff','Синя змия изскача от вълните и захапва. Зашеметява врага.','stun'),
  SP('g3','Гръмотевичният орел','🦅','summon',2.5,3,160,'#ffe066','Орел от мълнии се спуска от облаците.'),
  SP('g4','Вулканът','🌋','quake',3.5,4,260,'#ff6a2a','Земята се отваря и бълва огън.'),
  SP('g5','Повелителят на океана','🐋','summon',5,5,400,'#2f7fff','Огромен кит се надига и стоварва вълна.')]},
 nature:{t:'Учителят Горан Листов',sp:[
  SP('n1','Бодлив бръшлян','🌿','bolt',1.5,1,20,'#7bdc6a','Бодливи лиани се увиват около врага.'),
  SP('n2','Рояк пчели','🐝','swarm',2,2,80,'#ffd23a','Цял рояк жужи и жили. Зашеметява.','stun'),
  SP('n3','Мъдрата сова','🦉','summon',1,3,160,'#c9a77a','Совата лекува 2 сърца и клъвва врага.','heal'),
  SP('n4','Горският вълк','🐺','summon',3,3,260,'#9aa4b8','Сребърен вълк скача от храстите.'),
  SP('n5','Древният ент','🌳','quake',5,5,400,'#2f9a46','Вековното дърво тропва с корени.')]},
 bel:{t:'Учителката Вера Перова',sp:[
  SP('b1','Летяща буква','🔤','bolt',1.5,1,20,'#ffd9a8','Буквите летят като стрели.'),
  SP('b2','Мастиленият октопод','🐙','summon',2,2,80,'#7a5cff','Октопод пръска мастило. Щит за следващата грешка.','shield'),
  SP('b3','Еднорогът на приказките','🦄','summon',1,3,160,'#ffa8e8','Еднорогът лекува 2 сърца и рита с копито.','heal'),
  SP('b4','Буря от думи','💬','storm',3,3,260,'#ffef7a','Думи падат от небето като градушка.'),
  SP('b5','Приказният дракон','🐉','summon',5,5,400,'#ff5a3a','Дракон излиза от книгата и бълва огън.')]},
 math:{t:'Учителят Числен',sp:[
  SP('m1','Плюс-стрела','➕','bolt',1.5,1,20,'#7ae0ff','Стрела, която събира щетите.'),
  SP('m2','Мълниеносната змия','🐍','summon',2,2,80,'#ffe14a','Змия от мълнии съска и удря. Зашеметява.','stun'),
  SP('m3','Гръмотевица','⚡','storm',3,3,160,'#fff27a','Три мълнии се стоварват от небето.'),
  SP('m4','Кристалният голем','🗿','summon',2,3,260,'#a8ffcf','Голем от кристал удря и те пази. Щит.','shield'),
  SP('m5','Безкрайността','♾️','wave',5,5,400,'#d8b4ff','Безкраен кръг от светлина.')]},
 hist:{t:'Учителят Летописец',sp:[
  SP('h1','Рицарски меч','🗡️','bolt',1.5,1,20,'#d8dde8','Летящ меч от светлина.'),
  SP('h2','Конницата на хана','🐎','swarm',2,2,80,'#c8955a','Призрачни коне препускат през врага.'),
  SP('h3','Катапултът','🪨','storm',3,3,160,'#b9946a','Камъни падат от небето.'),
  SP('h4','Лъвът на царя','🦁','summon',3,3,260,'#ffc23a','Златен лъв реве и скача. Зашеметява.','stun'),
  SP('h5','Легендата оживява','👑','wave',5,5,400,'#ffd700','Духовете на царете се надигат.')]},
 eng:{t:'Teacher Ellie',sp:[
  SP('e1','Word Spark','🔠','bolt',1.5,1,20,'#9ad0ff','Английски думи летят като искри.'),
  SP('e2','Hello Fox','🦊','summon',2,2,80,'#ff9a4a','Хитра лисица скача и хапе.'),
  SP('e3','Big Ben Bell','🔔','wave',2,3,160,'#ffe27a','Камбаната бие и зашеметява.','stun'),
  SP('e4','Royal Owl','🦉','summon',1,3,260,'#c9a77a','Кралската сова лекува 2 сърца.','heal'),
  SP('e5','Dragon Roar','🐲','summon',5,5,400,'#3fd06a','Зелен дракон реве на английски!')]}};
const ALLSP=()=>[...SPELLS,...Object.values(SCHOOL).flatMap(x=>x.sp)];
const findSp=id=>ALLSP().find(x=>x.id===id);
const spCost=sp=>!sp||sp.id==='spark'?0:Math.min(5,Math.max(1,Math.round(sp.m)));const AURA_MAX=7;
const landMastered=ld=>landLes(ld).filter(ok2).length;
const schoolXP=ld=>landLes(ld).reduce((a,l)=>a+(api().S().log?.[l.k]?.pts||0),0);
const spNeed=(ld,x)=>x.xp;
const learned=()=>{const g=ST().g2;return g.learned=g.learned||{}};
const teachable=ld=>{const sc=SCHOOL[ld.sub];if(!sc||!landLes(ld).length)return [];return sc.sp.filter(x=>!learned()[x.id]&&schoolXP(ld)>=x.xp)};
const tier=()=>mastered()+Math.floor(lvl()/5);
const gear=()=>{const g=ST().g2;g.eq=g.eq||{w:'w0',a:'a0'};g.own=g.own||{w0:1,a0:1};return {w:upIt('w',WEAP.find(x=>x.id===g.eq.w)||WEAP[0]),a:upIt('a',ARM.find(x=>x.id===g.eq.a)||ARM[0])}};
/* an item with the strength its tier gives it */
/* strong gear never skips the learning: a monster takes at least 3 right answers, a boss at least 5 */
const hitCap=(m,d)=>m.giant?1:Math.min(d,Math.max(1,Math.ceil(m.max/(m.boss?6:3))));
function upIt(k,x){const u=TR?TR.up(k+':'+x.id):0;return u?k==='w'?{...x,atk:x.atk+u}:{...x,hp:x.hp+u}:x}
const itemN=id=>{const [k,v]=id.split(':');return ({w:WEAP,a:ARM,pet:PETS,m:MOUNTS,toy:TOYS})[k]?.find(x=>x.id===v)?.n||''};
const winC=()=>TR?TR.coins():0;
/* Kris, Ceko and Dan asked for more hearts: 12 extra on top of the armour, about 20 in all. Duels in the Arena have their own equal hearts. */
const maxHp=()=>5+gear().a.hp+(fed()?1:0)+(MAXED.includes(api().who())?12:0);
const ownedAll=()=>{const cur=G?.L?.ld?.sub,L=learned(),sch=Object.entries(SCHOOL).flatMap(([k,v])=>v.sp.filter(x=>L[x.id]).map(x=>({x,here:k===cur})));const gen=SPELLS.filter(s=>mastered()>=s.need);
 const deck=[gen[0],...sch.filter(o=>o.here).map(o=>o.x),...[...gen.slice(1),...sch.filter(o=>!o.here).map(o=>o.x)].sort((a,b)=>b.m-a.m)];return deck.filter(Boolean)};
const spellsOwned=()=>{const all=ownedAll(),d=G2().deck;if(!Array.isArray(d)||!d.length)return all.slice(0,8);return all.filter(x=>x.id==='spark'||d.includes(x.id)).slice(0,8)};
const foeStats=boss=>{const t=tier()+(G?.L?.ld?.cave?2:0);return boss?{hp:12+Math.round(t*3.6),dmg:1+Math.floor(t/2),lv:t+3}:{hp:5+Math.round(t*2),dmg:1+Math.floor(t/3),lv:t+1}};

/* ---------- battles: theory first, then practice, where every spell is a right answer ---------- */
async function guardian(s){if(!G||G.battleCam)return;const L=G.L,free=holdBusy();const p=s.g.position,a=Math.atan2(G.me.o.position.x-p.x,G.me.o.position.z-p.z),x=p.x+Math.sin(a)*4.5,z=p.z+Math.cos(a)*4.5;
 let m;try{m=await spawnMon(L,'skeleton_mage',x,z,{plain:1})}catch(e){free();return}if(!G||G.L!==L){free();return}m.st='battle';m.nm='Пазителят на урока';play(m.g,'spawn',{once:true});
 const qs=shuffle(qOf(s.k));m.hp=m.max=qs.length;m.lv=tier()+1;
 battle({foe:m,qs,title:`Практика: ${s.l.n}`,soft:true,c:G.L.ld.c,end:(score,n)=>{const l=s.l,before=api().stars(l),mb=mastered();try{window.atlasOnLesson?.(s.k,score,n)}catch(e){}const after=api().stars(l);const won=score/n>=.75;const gotRune=after>=2&&before<2;if(gotRune)srsLearn(s.k);const nx=gotRune?landLes(G.L.ld).find(x=>!ok2(x)):null;
  const tok=won?(after>before?30+after*10:10):5;gain(0,tok,m.g.o.position);
  if(!won){play(m.g,'cheer',{once:true});setTimeout(()=>remove(m),1400)}
  G.L.shrines.forEach(shrineLook);tint();goal(true);
  const ns=SPELLS.find(x=>x.need===mastered()&&mastered()>mb);const tch=teachable(G.L.ld).length&&mastered()>mb;
  if(G.L.castle&&pct(G.L.ld)>=1&&!ST().g2.saved[G.L.id])setTimeout(async()=>{await spawnBoss(G.L);toast(`👑 ${G.L.ld.foe} излезе от замъка!<div style="font-size:14px;font-weight:600">Всички светилища светят. Иди и върни кристала!</div>`,4000);goal(true)},1800);
  return {big:won?(gotRune?'🔮':'🏆'):'💪',h:won?(gotRune?`Руна ${runeNo(s.k)} е твоя!`:'Пазителят е победен!'):'Почти успя!',p:won?`${score} от ${n} верни. +${tok} 🪙`+(gotRune?(nx?` · Следващата се отвори: руна ${runeNo(nx.k)} „${nx.l?nx.l.n:nx.n}“.`:` · Събра всички руни тук! Замъкът се отваря.`):'')+(mastered()>mb?' · Чудовищата наоколо станаха по-силни, но и ти също!':'')+(tch?` · 🎓 ${SCHOOL[G.L.ld.sub]?.t} в селото има ново заклинание за теб!`:''):`${score} от ${n} верни. За ★★ трябват поне ${Math.ceil(n*.75)}. Прочети свитъка още веднъж и опитай пак.`,stars:after,unlock:ns,again:!won?()=>lessonCards(s):null}}});free()}
function battleMon(m){if(m.st==='dead'||G.busy||G.battleCam)return;if(m.giant)return GI.talk(G.L);{const q=ringNear(m.g.o.position.x,m.g.o.position.z);if(q){if((q.f.party||[]).length<4)joinFight(q.fid);else toast('⚔️ Тук вече има битка. Изчакай я да свърши или намери друго чудовище.');return}}if(m.review)return reviewBattle(m);if(m.final)return finalBattle(m);if(m.boss)return bossBattle(m);const qs=qpool(subOf(G.L.ld),40);if(!qs.length)return;const f=foeStats();m.st='battle';m.hp=m.max=f.hp;m.dmg=f.dmg;m.lv=f.lv;
 battle({foe:m,qs,title:m.nm,c:G.L.ld.c,end:(score,n,won)=>{if(won){questEv('kill');LF.petJoy(G.pet);const t=8+tier()*2+winC();gain(0,t,m.g.o.position);try{if([...(G.others?.values()||[])].some(o=>o.r&&o.r.o.position.distanceTo(G.me.o.position)<25))RM?.emit?.('g2help',{land:G.L.id,n:api().prof?.()?.n||''})}catch(e){}const fr=score>=n?befriend(m):'';return {big:fr?'🤝':'✨',h:fr?'Победа без грешка!':'Победа!',p:`${m.nm} е победен. +${t} 🪙${fr||(score<n?' · Победи без грешка и чудовището може да стане твой приятел!':'')}`}}return null}})}
function bossBattle(m){if(m.cave)return caveBoss(m);const qs=qpool(subOf(G.L.ld),60),f=foeStats(true);m.st='battle';m.hp=m.max=f.hp;m.dmg=f.dmg;m.lv=f.lv;G.maxHp=maxHp();G.hp=G.maxHp;
 const go=()=>battle({foe:m,qs,title:m.nm,boss:true,c:G.L.ld.c,end:(score,n,won)=>{if(!won){m.st='guard';return null}const s=ST(),again=s.g2.saved[G.L.id],tok=again?60:120;s.g2.saved[G.L.id]=1;save();gain(0,tok,m.g.o.position);G.L.boss=null;tint();goal(true);
  setTimeout(()=>{snd('win');play(G.me,'cheer',{once:true})},300);
  if(again)return {big:'🏆',h:'Пак победи пазителя!',p:`Кристалът свети още по-силно. +${tok} 🪙 · Пазителят ще те чака, когато се върнеш тук.`};
  return {big:'💎',h:`${G.L.ld.n} е спасена!`,p:`Върна Кристала на знанието. Цветовете се връщат! +120 🪙 · Новото ти звание: ${rank()}.`}}});
 if(BS.is(m))BS.enter(m,go);else go()}
function arena(){if(G.battleCam)return;const qs=qpool(null,5);const L=G.L,free=holdBusy();spawnMon(L,'skeleton_warrior',L.arena.x+2,L.arena.z+6,{plain:1}).then(m=>{if(!G||G.L!==L){free();return}m.st='battle';m.nm='Тренировъчен скелет';m.hp=m.max=5;m.lv=tier()+1;play(m.g,'spawn',{once:true});
 battle({foe:m,qs,title:'Арена: повторение',soft:true,c:'#ffb03a',end:(score,n)=>{gain(0,score*4,m.g.o.position);setTimeout(()=>remove(m),score>=4?1600:1200);return {big:score>=4?'🏆':'💪',h:`${score} от ${n} верни`,p:score>=4?`Отлично повторение! +${score*4} 🪙`:`Добре! Колкото повече повтаряш, толкова по-добре помниш. +${score*4} 🪙`}}});free()}).catch(free)}
function remove(m){const L=G?.L;if(!L)return;L.group.remove(m.g.o);const i=L.mons.indexOf(m);if(i>=0)L.mons.splice(i,1)}

/* the party's own monster, in a clear place in the village: strong, and stronger with every friend */
const PFOE=[['cr_golem','Каменният страж'],['cr_crab:#d8482a','Огненият рак'],['cr_mush:#7a4ad0','Гъбеният магьосник']];
async function partyFight(){if(G.busy||G.battleCam)return;const qs=qpool(null,40);if(!qs.length)return;if(G.L.id!=='hub'){await travel('hub');if(G?.L?.id!=='hub'||G.busy||G.battleCam)return}
 const L=G.L,x=-60,z=55;if(ringNear(x,z)){toast('⚔️ Там вече има битка. Опитай след малко.');return}const free=holdBusy(),[type,nm]=PFOE[Math.floor(Math.random()*PFOE.length)],f=foeStats(true);let m;
 try{m=await spawnMon(L,type,x,z,{boss:1,plain:1,s:2.2,nm,sub:'Чудовище за отбор',trick:null})}catch(e){free();return}if(!G||G.L!==L){free();return}m.st='battle';m.hp=m.max=f.hp;m.dmg=f.dmg;m.lv=f.lv;G.maxHp=maxHp();G.hp=G.maxHp;free();
 battle({foe:m,qs,title:m.nm,boss:true,c:'#c9891c',onQuit:()=>{m.max=0},end:(score,k,won)=>{if(!won){setTimeout(()=>remove(m),1500);return null}const t=30+tier()*3+winC();gain(20,t,m.g.o.position);return {big:'🤝',h:'Победа заедно!',p:`Отборът победи: ${m.nm}. +${t} 🪙 · ${score} верни отговора от теб.`}}})}
/* One fight in one circle. Every fight in this land, mine and my friends', keeps the other monsters out of its circle. */
const ringOf=f=>{const wn=f.boss?9.5:6.5,a=+f.ax||0;return {x:(+f.x||0)+Math.sin(a)*wn/2,z:(+f.z||0)+Math.cos(a)*wn/2,r:wn/2+4.2,fid:f.fid,boss:!!f.boss,f}};
function rings(){const o=[],c=G?.circ;if(c)o.push({x:c.g.position.x,z:c.g.position.z,r:c.r,mine:1});if(G?.fights&&G.L){const now=Date.now();for(const f of G.fights.values())if(f.land===G.L.id&&now-(f.t||0)<=15000)o.push(ringOf(f))}return o}
const inRing=(Q,x,z,pad=0)=>Q.find(q=>Math.hypot(x-q.x,z-q.z)<q.r+pad)||null;
/* the friend's circle that a new fight here would lie on top of */
const ringNear=(x,z)=>inRing(rings().filter(q=>!q.mine),x,z,7.5);
/* the nearest free place outside every circle */
function ringOut(L,Q,q,x,z){const a0=Math.atan2(x-q.x,z-q.z);let px=x,pz=z;for(let i=0;i<13;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.5,R=q.r+2;px=q.x+Math.sin(a)*R;pz=q.z+Math.cos(a)*R;if(!inRing(Q,px,pz,1)&&L.H(px,pz)>-1&&Math.hypot(px,pz)<NW.lim(L,px,pz)&&!L.col.some(c=>Math.hypot(px-c.x,pz-c.z)<c.r+.6))return {x:px,z:pz}}return {x:q.x+Math.sin(a0)*(q.r+2),z:q.z+Math.cos(a0)*(q.r+2)}}
/* nothing else may start while a fight is being prepared */
const holdBusy=()=>{const b={key:()=>{},esc:()=>{}};G.busy=b;return ()=>{if(G?.busy===b)G.busy=null}};

/* the magic battle circle under the fight */
const circTex={};function circMap(c){if(circTex[c])return circTex[c];const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),C=N/2;x.strokeStyle=c;x.fillStyle=c;x.shadowColor=c;x.shadowBlur=18;
 const ring=(r,w)=>{x.lineWidth=w;x.beginPath();x.arc(C,C,r,0,Math.PI*2);x.stroke()};ring(246,8);ring(226,3);ring(150,4);ring(60,3);
 x.font='bold 26px serif';x.textAlign='center';x.textBaseline='middle';const RU='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';for(let i=0;i<24;i++){const a=i/24*Math.PI*2;x.save();x.translate(C+Math.cos(a)*236,C+Math.sin(a)*236);x.rotate(a+Math.PI/2);x.fillText(RU[i],0,0);x.restore()}
 x.lineWidth=3;for(const off of[0,Math.PI]){x.beginPath();for(let i=0;i<=3;i++){const a=off+i/3*Math.PI*2-Math.PI/2;const px=C+Math.cos(a)*150,py=C+Math.sin(a)*150;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;x.beginPath();x.moveTo(C+Math.cos(a)*60,C+Math.sin(a)*60);x.lineTo(C+Math.cos(a)*150,C+Math.sin(a)*150);x.stroke()}
 const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;return circTex[c]=t}
function circOn(a,b,want,c){circOff();if(!G)return;const R=want/2+4.2,mid=a.clone().lerp(b,.5),g=new T.Group(),mat=new T.MeshBasicMaterial({map:circMap(c),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
 const pl=new T.Mesh(new T.PlaneGeometry(R*2,R*2),mat);pl.rotation.x=-Math.PI/2;g.add(pl);/* light on the ground only: a glow standing upright would cover the monster like fog */
 const glw=new T.Mesh(new T.PlaneGeometry(R*2.6,R*2.6),new T.MeshBasicMaterial({map:glow(c,1).material.map,color:pl.material.color.clone().set(c).convertSRGBToLinear(),transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false}));glw.rotation.x=-Math.PI/2;glw.position.y=.03;g.add(glw);
 for(const [p,cc] of[[a,'#7ad7ff'],[b,'#ff6b6b']]){const sp=new T.Mesh(new T.RingGeometry(.8,1.05,36),new T.MeshBasicMaterial({color:cc,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));sp.rotation.x=-Math.PI/2;sp.position.set(p.x-mid.x,.04,p.z-mid.z);g.add(sp)}
 g.position.set(mid.x,Math.max(G.L.H(mid.x,mid.z),G.L.H(a.x,a.z),G.L.H(b.x,b.z))+.08,mid.z);g.scale.setScalar(.01);G.scene.add(g);G.circ={g,pl,t:0,r:R}}
function circOff(){if(G?.budR){G.budR.o.parent?.remove(G.budR.o);G.budR=null}if(G?.circ){if(G.circ.lb)G.circ.lb.visible=true;G.scene.remove(G.circ.g);(G.circ.hid||[]).forEach(o=>o.visible=true);G.circ=null}}
function circTick(dt){const c=G?.circ;if(!c)return;c.t+=dt;c.g.scale.setScalar(Math.min(1,c.t*2.5));c.pl.rotation.z+=dt*.25;
 /* trees and rocks between the camera and the fight fade away */
 c.ot=(c.ot||0)+dt;if(c.ot<.3||!G.L)return;c.ot=0;const cx=G.cam.position.x,cz=G.cam.position.z,tx=c.g.position.x,tz=c.g.position.z,dx=tx-cx,dz=tz-cz,ll=dx*dx+dz*dz||1,mons=new Set(G.L.mons.map(m=>m.g.o));c.hid=c.hid||[];
 for(const o of G.L.group.children){if(mons.has(o)||(o.position.x===0&&o.position.z===0))continue;const px=o.position.x-cx,pz=o.position.z-cz,t=(px*dx+pz*dz)/ll;let hide=false;if(t>.05&&t<1.05){const qx=px-t*dx,qz=pz-t*dz;hide=qx*qx+qz*qz<16}
  if(hide&&o.visible){o.visible=false;c.hid.push(o)}}}
function battle(o){const m=o.foe,me=G.me.o;if(G.battleCam){if(G.battleCam.m!==m){if(o.soft||m.coop)remove(m);else m.st=m.boss||m.giant?'guard':'wander'}return}if(!o.soft&&TC)o.qs=TC.mix(o.qs);G.move=null;Object.keys(G.keys).forEach(k=>G.keys[k]=0);G.maxHp=maxHp();G.hp=Math.min(G.hp,G.maxHp);
 const face=()=>{me.rotation.y=Math.atan2(m.g.o.position.x-me.position.x,m.g.o.position.z-me.position.z);m.g.o.rotation.y=Math.atan2(me.position.x-m.g.o.position.x,me.position.z-m.g.o.position.z)};
 const d=Math.hypot(me.position.x-m.g.o.position.x,me.position.z-m.g.o.position.z),want=o.boss?9.5:6.5;if(o.guest&&o.guest.ax!=null){const a=+o.guest.ax+TE.slot(o.guest.i);me.position.x=m.g.o.position.x+Math.sin(a)*want;me.position.z=m.g.o.position.z+Math.cos(a)*want;me.position.y=G.L.H(me.position.x,me.position.z)}else if(d<want-.5||d>want+3){const a=Math.atan2(me.position.x-m.g.o.position.x,me.position.z-m.g.o.position.z);me.position.x=m.g.o.position.x+Math.sin(a)*want;me.position.z=m.g.o.position.z+Math.cos(a)*want;me.position.y=G.L.H(me.position.x,me.position.z)}
 face();play(G.me,'idle');play(m.g,'idle');G.battleCam={m};circOn(me.position,m.g.o.position,want,o.c||'#7b4cc9');if(m.lbB){m.lbB.visible=false;G.circ.lb=m.lbB}G.root.classList.add('inBat');G.L.shrines.forEach(s=>{if(s.lb)s.lb.visible=false});
 /* the fight between the questions (nikol-fight.js) */
 const FL=FT.lvlOf(),wk=FT.weak(m),nf=()=>!o.soft;let ui='',mark=null,chg=0,chg2=0,objs=[];
 const foeUi=document.createElement('div');foeUi.className='gFoe';G.root.append(foeUi);m.sh=m.trick==='shield'&&!o.soft?1:0;m.spl=0;m.dying=0;const bar=()=>{foeUi.innerHTML=`<b>${o.boss?'👑 ':''}${esc(m.nm)} <small>· ниво ${m.lv||1}</small></b><div class="bar"><i style="width:${Math.max(0,m.hp/m.max*100)}%"></i></div><small>${Math.max(0,Math.ceil(m.hp))} / ${m.max}${m.sh>0?' · 🛡️ щит':''}</small>${nf()?`<div class="ftI">${FL.weak?`<span class="wk">Слабо място: ${FT.EL[wk][0]} ${FT.EL[wk][1]}</span>`:''}${mark&&FL.combo?`<span>${FT.EL[mark][0]} готово за комбо</span>`:''}${tm()?(n=>n>0?`<span class="${n<3?'rd':''}">${n<3?'⚠️ Скоро напада':'⚔️ Напада след '+n+' отговора'}</span>`:'')(te.soon()):FL.dodge?`<span class="${chg>=1?'rd':''}">${chg>=1?'⚠️ Напада след този ход':'⚔️ Напада след 2 хода'}</span>`:''}</div>`:''}${m.trick&&!o.soft&&!tm()?`<div class="gTrick">${TRICK[m.trick]}</div>`:''}${wind?`<div class="gWind">⚠️ Готви ${esc(nextAtk(m).n)}! Отговори вярно бързо за ⚡ контра!<i></i></div>`:''}${streak>=2&&!o.soft?`<div class="gCombo">🔥 Комбо ×${streak}${streak%5===4?' · следва СУПЕР УДАР!':''}</div>`:''}`};
 const box=document.createElement('div');box.className='gBat';box.style.setProperty('--c',o.c||'#7b4cc9');G.root.append(box);
 fxInit();G.ftClr=()=>{te?.stop();G.slot=null;objs.forEach(x=>G.scene.remove(x.g));objs=[];G.root.querySelectorAll('.ftAim,.ftDg,.ftT').forEach(x=>x.remove())};let qi=0,score=0,asked=0,qh=null,sel='spark',cds={},shield=0,aura=o.soft?0:2+PT.aura(),streak=0,best=0,wind=0,ph2=0;const deck=spellsOwned().filter(x=>x.id!=='spark');for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}const hand=[SPELLS[0],...deck.splice(0,4)];
 const handEl=document.createElement('div');handEl.className='gHandF';G.root.append(handEl);const drawHand=()=>{if(o.soft){handEl.innerHTML='';const b=box.querySelector('.gSp');if(b)b.innerHTML=spellBar();return}handEl.classList.remove('used');handEl.innerHTML=`<div class="gSp">${spellBar()}</div>`};
 handEl.addEventListener('click',e=>{const ob=e.target.closest('[data-ob]');if(ob){e.stopPropagation();const i=+ob.dataset.ob;sel=sel==='ob'+i?'spark':'ob'+i;drawHand();if(sel!=='spark')toast(objs[i].d,1800);return}const b=e.target.closest('[data-sp]');if(b){e.stopPropagation();pickSp(b.dataset.sp)}});
 const handBack=sp=>{const i=hand.indexOf(sp);if(i>0){hand.splice(i,1);deck.push(sp);hand.push(deck.shift())}};const cp=coopStart(o);G.coop=cp;const tm=()=>!!cp&&cp.party.length>1;let te=null;FA.start(m,{num:nf});if(nf()&&FL.obj)objs=FT.objects(m,want,ST().g2.fights||0);if(cp){te=cp.te=teamFight();G.slot=null}bar();const bud=!o.soft&&ST().g2.buddy;if(bud&&!G.budR)getRig(bud).then(r=>{if(!G||!G.battleCam){return}r.o.scale.setScalar(.45);r.o.position.set(1.4,0,-.4);G.me.o.add(r.o);G.budR=r;play(r,'idle')}).catch(()=>{});let qt=0;
 const finish=won=>{if(qt)return;if(cp){G.coop=null;if(cp.host&&!cp.ended)cpEmit({t:'end',fid:cp.fid,won:!!won,all:cp.all?1:0});else if(!cp.host&&!won&&!cp.ended)cpEmit({t:'leave',fid:cp.fid});cp.ended=1;if(m.coop){setTimeout(()=>remove(m),won?1600:300)}if(won&&G.hp<=0){G.hp=Math.ceil(G.maxHp/2);G.me.lock=0;G.me.name='';play(G.me,'idle');hud()}}G.busy={key:()=>{},esc:()=>{}};if(!o.soft&&!m.coop){const g2=ST().g2;g2.fights=(g2.fights||0)+1;save()}G.fst={right:score,asked:o.soft?o.qs.length:asked,best};const r=o.end(score,o.soft?o.qs.length:asked,won);const chP=won&&m.hp<=0&&!o.soft&&!m.cave&&!G.L.ld.cave&&has('bag')?fightChest(!!(o.boss||m.boss)):'';if(won&&m.hp<=0&&!m.giant){if(!m.dying)play(m.g,'die',{once:true,hold:true});m.st='dead';if(!o.soft&&!m.boss&&!m.coop){setTimeout(()=>remove(m),1600);respawn(m)}else if(m.boss)setTimeout(()=>remove(m),2200)}
  foeUi.remove();G.ftClr?.();G.battleCam=null;circOff();G.root.classList.remove('inBat');G.root.querySelectorAll('.gHandF').forEach(x=>x.remove());G.L.shrines.forEach(s=>{if(s.lb)s.lb.visible=true});
  const loot=won&&m.hp<=0&&!o.soft?BD.won(!!(o.boss||m.boss)):'';if(!r){if(loot)toast('🏗️ За строеж: '+loot,2600);box.remove();if(!won){if(m.coop){play(G.me,'die',{once:true,hold:true});toast('💫 Този път чудовището беше по-силно. Починете си и опитайте пак!',3200);setTimeout(()=>{if(G){G.me.lock=0;G.me.name='';play(G.me,'idle');G.hp=G.maxHp;hud();G.busy=null}},1800)}else lose(m)}else G.busy=null;return}
  box.innerHTML=`<div class="gRes"><div class="big">${r.big}</div><h2 style="margin:6px 0">${esc(r.h)}</h2>${r.stars!=null?`<div class="st">${'★'.repeat(r.stars)}${'☆'.repeat(3-r.stars)}</div>`:''}${r.pre||''}<p style="font-size:17px">${esc(r.p)}</p>${chP}${loot?`<p style="font-weight:800;margin:4px 0 10px">🏗️ За твоето село: ${loot}</p>`:''}${r.unlock?`<div class="gUnl">✨ Ново заклинание: <b>${r.unlock.i} ${esc(r.unlock.n)}</b><br><small>${esc(r.unlock.d)}</small></div>`:''}<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${r.again?'<button class="gB" type="button" data-br="a">📜 Прочети свитъка пак</button>':''}<button class="gB${r.again?' s':''}" type="button" data-br="c">Продължи ›</button></div></div>`;{const ob=box.querySelector('[data-br=o]');if(ob)ob.onclick=()=>{box.remove();G.busy=null;hud();openFightChest()}}
  if(won){snd('win');play(G.me,'cheer',{once:true})}
  const done=()=>{box.remove();G.busy=null;hud()};box.querySelector('[data-br=c]').onclick=done;const ag=box.querySelector('[data-br=a]');if(ag)ag.onclick=()=>{done();r.again()};G.busy={key:k=>{if(k==='enter'||k==='e')done()},esc:done}};
 const spellBar=()=>(o.soft?'':`<div class="gAura" title="Аура: всеки верен отговор дава 1. По-силните карти струват повече."><b>✨ Аура</b>${Array.from({length:AURA_MAX},(_,i)=>`<i class="${i<aura?'on':''}"></i>`).join('')}<small>${aura}/${AURA_MAX}</small></div>`)+`<div class="gHand">`+hand.filter(Boolean).map((s,j)=>{const c=spCost(s),no=c>aura;return `<button type="button" data-sp="${s.id}" class="gCard2 ${sel===s.id?'on':''} ${no?'no':''}" style="--cc:${s.c}" ${no?'aria-disabled="true"':''} title="${esc(s.n+': '+s.d+(c?' Цена: '+c+' аура.':''))}"><u>${c}</u><i>${s.i}</i><span>${esc(s.n)}</span><b class="pw">⚔️${s.m}</b><b class="ky">${'QWERTYUI'[j]}</b>${nf()&&FT.el(s)&&FL.weak?`<em class="ftE">${FT.EL[FT.el(s)][0]}</em>`:''}${nf()&&!no?(FL.combo&&FT.combo(mark,s)?'<b class="ftB c">Комбо</b>':FL.weak&&FT.el(s)===wk?'<b class="ftB">Слабо място</b>':''):''}</button>`}).join('')+`</div>`+(nf()&&objs.some(x=>!x.used)?`<div class="ftO">${objs.map((x,i)=>x.used?'':`<button type="button" data-ob="${i}" class="${sel==='ob'+i?'on':''}" title="${esc(x.d)}"><i>${x.i}</i>${esc(x.n)}</button>`).join('')}</div>`:'');
 const pickSp=id=>{const s=hand.find(x=>x&&x.id===id);if(!s)return;if(spCost(s)>aura){toast(`Нужна ти е още аура: ${spCost(s)} ✨. Отговаряй вярно, за да я събереш!`);return}sel=id;drawHand()};
 const potBar=()=>POTS.map(x=>`<button type="button" data-pot="${x.id}" ${inv()[x.id]?'':'disabled'} title="${esc(x.d)}">${x.i}<small>${inv()[x.id]||0}</small></button>`).join('');
 try{new ResizeObserver(()=>handEl.style.setProperty('--bt',box.offsetHeight+'px')).observe(box)}catch(e){}
 box.addEventListener('click',e=>{const pb=e.target.closest('[data-pot]');if(pb){const id=pb.dataset.pot,I=inv();if(!I[id])return;if(te?.down()){toast('Първо стани: отговори вярно или изчакай приятел.');return}I[id]--;save();if(id==='hp'){G.hp=Math.min(G.maxHp,G.hp+3);floatAt(me.position.clone().add(new T.Vector3(0,2.2,0)),'+3 ❤️','#6cff9a');hud();te?.mineNow()}else{shield=1;te?.mineNow();floatAt(me.position.clone().add(new T.Vector3(0,2.2,0)),'🧿 Защитен!','#7ad7ff')}snd('coin');const tp=box.querySelector('.tp');if(tp)tp.innerHTML=topTxt();const pp=box.querySelector('.gPot');if(pp)pp.innerHTML=potBar();return}const b=e.target.closest('[data-sp]');if(b)pickSp(b.dataset.sp)});
 const topTxt=()=>`${o.soft?`Въпрос ${qi+1} от ${o.qs.length}`:`Удар: ${gear().w.atk} ⚔️`}${tm()?'':/* in a team the strip shows it */` · ${'❤️ '+Math.max(0,G.hp)+(G.maxHp>11?'':'/'+G.maxHp)}${shield?' · 🛡️':''}`}`;
 const ask=()=>{if(qt)return;ui='';if(te?.next())return;if(cp&&cp.ended)return;if(cp&&!cp.host&&!cp.got){waitUi();return}if(o.soft&&qi>=o.qs.length){finish(score/o.qs.length>=.75);return}const q=o.qs[qi%o.qs.length];
  box.innerHTML=`<div class="top"><span>${esc(o.title)}</span><span class="tp">${topTxt()}</span><span class="gPot">${potBar()}</span><button class="gB s gQuit" type="button" data-quit="1" title="Излез от битката (Esc)">🏳️ <span>Бягай</span></button>${o.soft||o.guest||(cp&&!cp.host)||(cp&&cp.party.length>=4)?'':'<button class="gB s gCall" type="button" data-call="1" title="Покани приятели">📣 <span>Покани</span></button>'}</div><div class="gSp"></div><div class="qW"></div><div class="nx" style="text-align:right;margin-top:8px"></div>`;ui='q';if(te?.down())handEl.innerHTML='';else drawHand();te?.draw();if(0&&asked%3===2&&m.hp>0){wind=Date.now();play(m.g,'cheer',{once:true});const gw=glow('#ff3b3b',3.6);gw.position.y=1.3;m.g.o.add(gw);setTimeout(()=>m.g.o.remove(gw),8000);bar()}
  {const cb=box.querySelector('[data-call]');if(cb){if(cp&&Date.now()<(cp.calledT||0))cb.disabled=true;cb.onclick=e=>{e.stopPropagation();if(!cp){toast(others().length?'Приятелите ти влязоха след началото. Покани ги в следващата битка!':'Никой приятел не е онлайн сега.');return}cp.calledT=Date.now()+15000;cb.disabled=true;cpEmit({t:'call',fid:cp.fid,n:myN(),nm:m.nm,land:G.L.id,lv:m.lv||1});toast('📣 Поканата е изпратена!')}}}
  qh=qCard(q,box.querySelector('.qW'),right=>{qh=null;ui='act';qi++;asked++;if(!right&&!o.soft&&!q.again){o.qs=o.qs.slice();o.qs.splice(qi+1,0,Object.assign({},q,{again:1}));setTimeout(()=>{const fw=box.querySelector('.gFbW .gFb');if(fw)fw.insertAdjacentHTML('beforeend','<div class="gAgain">🔁 Запомни го: ще те попитам пак след малко.</div>')},0)}if(right&&q.again){aura=Math.min(AURA_MAX,aura+1);setTimeout(()=>toast('💡 Сега го знаеш! +1 ✨ аура',1900),300)}try{o.onAns?.(q,right)}catch(e){}TC?.mark(q,right);try{const g2=ST().g2,kk=qk(q);g2.miss=g2.miss||{};if(q.k==='fnd');else if(right){if(g2.miss[kk]>0)g2.miss[kk]--;if(!g2.miss[kk])delete g2.miss[kk]}else g2.miss[kk]=Math.min(9,(g2.miss[kk]||0)+1)}catch(e){}Object.keys(cds).forEach(k=>cds[k]=Math.max(0,cds[k]-1));
   /* fallen, or bringing a friend back: a right answer lifts, it does not strike */
   if(right&&tm()&&(te.down()||te.saving())){score++;streak++;best=Math.max(best,streak);const k=te.down()?null:te.saving();handEl.classList.add('used');gain(10,0);if(k)play(G.me,'cast',{once:true,ts:1.2});te.tell(1,k?{save:k}:{});setTimeout(ask,1200);return}
   if(right&&nf()&&/^ob\d/.test(sel)){score++;streak++;best=Math.max(best,streak);const x=objs[+sel.slice(2)];sel='spark';aura=Math.min(AURA_MAX,aura+1);handEl.classList.add('used');gain(10,0);FT.useObj(x,m,()=>{if(!G||qt)return;if(tm()&&x.k!=='barrel')te.tell(1);if(tm()&&x.k==='barrel')punch(te.hit(3+gear().w.atk*2,'barrel'),1,1);else if(x.k==='barrel'){const d2=hitCap(m,3+gear().w.atk*2);m.hp-=d2;bar();punch(d2,1,1);if(cp)cpSt();if(m.hp<=0){FA.then(()=>finish(true),FA.final(m,'#ff8a2a'));return}}else if(x.k==='crystal'){aura=Math.min(AURA_MAX,aura+4);floatAt(me.position.clone().add(new T.Vector3(0,2.4,0)),'+4 ✨ аура','#7ad0ff','big')}else{G.hp=Math.min(G.maxHp,G.hp+3);hud();floatAt(me.position.clone().add(new T.Vector3(0,2.4,0)),'+3 ❤️','#6affc8','big');te?.mineNow()}FA.then(after,800)})}
   else if(right){FA.say(`<b>✅ ${fr(q.a[q.c])}</b>${q.e?'<br>'+fr(q.e):''}`);score++;streak++;best=Math.max(best,streak);let sp=hand.find(x=>x&&x.id===sel)||SPELLS[0];if(spCost(sp)>aura)sp=SPELLS[0];aura-=spCost(sp);handBack(sp);if(!o.soft){handEl.classList.add('used');cardReveal(sp)}aura=Math.min(AURA_MAX,aura+1+(streak>=3?1:0));let dmg=o.soft?1:Math.max(1,Math.round(gear().w.atk*sp.m)),fin=0;if(!o.soft){if(wind&&Date.now()-wind<=8000){dmg+=1;setTimeout(()=>floatAt(fxAt().add(new T.Vector3(0,1.2,0)),'⚡ Контра! +1','#ffe27a','big'),250)}if(streak>=5&&streak%5===0){dmg*=2;fin=1}else if(streak>=3)dmg+=1;if(bud&&!tm()&&(score%3===0)){dmg+=1;setTimeout(()=>{if(!G)return;if(G.budR)play(G.budR,'cast',{once:true});floatAt(fxAt().add(new T.Vector3(0,.4,0)),`🐾 ${CNM(bud)} помага! +1`,'#8dffb0','big')},420)}}wind=0;bar();
    if(sp.fx==='heal'){G.hp=Math.min(G.maxHp,G.hp+2);hud();floatAt(me.position.clone().add(new T.Vector3(0,2.2,0)),'+2 ❤️','#6cff9a')}if(sp.fx==='shield'||sp.fx==='stun')shield=sp.fx==='stun'?2:1;
    sel='spark';
    const shoot=q=>{if(!G||qt)return;const aimQ=q;if(nf()){const e=FT.el(sp),cb=FL.combo&&FT.combo(mark,sp),pop=(t,c,h,k)=>setTimeout(()=>{if(G)floatAt(fxAt().add(new T.Vector3(0,h,0)),t,c,k)},300);if(chg2){chg2=0;dmg=Math.ceil(dmg*1.4)}if(q===2)dmg=Math.ceil(dmg*1.5);else if(q===1)dmg=Math.ceil(dmg*1.2);if(FL.weak&&e===wk){dmg=Math.ceil(dmg*1.5);pop('🎯 Слабо място!','#8dffb0',1.3,'big')}if(cb){dmg+=2+gear().w.atk;pop(cb[0],cb[1],2.1,'huge');if(mark==='f')shield=2;mark=null;setTimeout(()=>{if(G){boom(fxAt(),cb[1],1.8);shock(m.g.o.position,cb[1],1.5)}},420)}else if(e)mark=e;if(sp.fx==='stun')chg=-1}
    cast(m,sp,dmg,()=>{if(tm()){punch(te.hit(m.giant?1:dmg,sp.id,mark),fin);FA.then(ask,650);return}if(m.giant)dmg=1;const top=()=>m.g.o.position.clone().add(new T.Vector3(0,2.8*m.s,0));if(m.sh>0&&!o.soft){m.sh--;floatAt(top(),'🛡️ Щитът се счупи! Сега удряй!','#7ad7ff');sparks(top(),'#bfefff',18,6);bar();FA.then(nf()?after:ask,900);return}if(!o.soft)dmg=hitCap(m,dmg);m.hp-=dmg;bar();if(!o.soft)punch(dmg,fin);if(cp)cpSt();if(m.hp<=0&&!o.soft&&m.trick==='split'&&!m.spl){m.spl=1;m.hp=Math.ceil(m.max/2);bar();floatAt(top(),'💧 Раздели се! Още веднъж!','#7af0ff');play(m.g,'spawn',{once:true});FA.then(ask,1000);return}if(m.hp<=0&&!o.soft){FA.then(()=>finish(true),m.giant?500:FA.final(m,sp.c));return}FA.then(nf()?after:ask,650)},FA.on()?aimQ:0)};if(o.soft)shoot(0);else setTimeout(()=>{if(!G||qt)return;FT.tip('aim',()=>{if(!qt)FT.aim(m,sp.c,shoot)})},520);gain(10,0)}
   else{streak=0;wind=0;bar();if(!o.soft)handEl.classList.add('used');if(tm()){floatAt(fxAt(),'💨 Мимо!','#ffffff');te.tell(0)}else if(nf()&&FL.dodge){chg=1;bar()}else if(shield&&!o.soft){const st=shield===2;shield=0;floatAt(me.position.clone().add(new T.Vector3(0,2.2,0)),st?'💫 Зашеметен!':'🛡️ Блок!','#7ad7ff');if(!st)play(m.g,'cast',{once:true})}else strike(m,o.soft,m.dmg||1);
    if(!o.soft&&!tm()&&m.hp>0){if(m.trick==='heal'&&m.hp<m.max){m.hp=Math.min(m.max,m.hp+1);setTimeout(()=>{bar();floatAt(m.g.o.position.clone().add(new T.Vector3(0,2.6*m.s,0)),'+1 🍀','#6cff9a')},700)}else if(m.trick==='drain'&&aura>0){aura--;setTimeout(()=>{drawHand();floatAt(me.position.clone().add(new T.Vector3(0,2.6,0)),'-1 ✨ аура','#c9a6ff')},700)}}
    const nx=box.querySelector('.nx');nx.innerHTML='<button class="gB" type="button">Разбрах ›</button>';const nb=nx.firstChild;TC?.wrong(q,nx,{quiet:tm()});ui='wr';nb.onclick=()=>{if(tm())ask();else if(G.hp<=0&&!o.soft)finish(false);else if(nf()&&FL.dodge){nx.innerHTML='';foeTurn(1500)}else ask()};G.busy.key=k=>{if(k==='enter'||k===' '||k==='e')nb.click()}}},null,1)};
 /* after every turn the monster gets closer to its own attack; you dodge it */
 const after=()=>{if(qt||!G)return;if(tm()||!FL.dodge){ask();return}chg++;bar();if(chg>=2)foeTurn(ph2?1900:2500);else ask()};
 /* in a team done gives the player back their question */
 const foeTurn=(ms,done)=>{if(qt||!G)return;chg=0;FA.say('');const up=me.position.clone().add(new T.Vector3(0,2.2,0));if(shield){const st=shield===2;shield=0;play(m.g,'cast',{once:true});floatAt(st?fxAt():up,st?'💫 Зашеметен, пропуска!':'🛡️ Блок!','#7ad7ff','big');bar();te?.mineNow();setTimeout(done||ask,900);return}
  handEl.innerHTML='';box.style.visibility='hidden';const back=()=>{if(!G||qt)return;box.style.visibility='';face();bar();(done||ask)()};FT.tip('dodge',()=>{if(qt)return;play(m.g,'cheer',{once:true});FT.dodge(m,calm()?ms*2:ms,(ok,fast,home)=>{if(!G||qt)return;if(!ok){strike(m,false,m.dmg||1,1);FA.then(()=>{if(!G||qt)return;if(tm()){hurtMe();back()}else if(G.hp<=0){box.style.visibility='';finish(false)}else back()},1100);return}
   /* it leaps where the hero stood; if the hero did not have to move, it leaps past */
   {const h=home.clone(),p=me.position;if(Math.hypot(p.x-h.x,p.z-h.z)<1){const a=Math.atan2(m.g.o.position.x-h.x,m.g.o.position.z-h.z),k=Math.random()<.5?-2.7:2.7;h.x+=Math.cos(a)*k;h.z-=Math.sin(a)*k}FA.lunge(h,null,1)}
   play(m.g,'cast',{once:true});const gh=new T.Object3D();gh.position.copy(home);monSpell(m,gh);snd('open');floatAt(up,fast?'⚡ Мълниеносно!':'💨 Избягна!','#8dffb0','big');if(fast){chg2=1;setTimeout(()=>{if(G&&!qt)floatAt(up.clone().add(new T.Vector3(0,.8,0)),'💪 Следващият верен отговор удря по-силно!','#ffe27a')},450)}FA.then(back,1100)})})};
 /* playing together inside the fight */
 const cpSt=()=>{if(cp&&te)te.flush()};
 const hurtMe=()=>{if(G.hp<=0){play(G.me,'die',{once:true,hold:true});handEl.innerHTML='';sel='spark';te.fall()}else te.mineNow()};
 /* what the team (nikol-team.js) may do in this fight */
 function teamFight(){return TE.fight({cp,m,o,me:G.me,bar,punch:(...a)=>punch(...a),on:()=>!!G&&!qt&&G.battleCam?.m===m,emit:d=>cpEmit({fid:cp.fid,...d}),spell:id=>findSp(id)||SPELLS[0],
  send:w=>cpEmit({t:'st',fid:cp.fid,hp:m.hp,max:m.max,land:G.L.id,n:myN(),x:+m.g.o.position.x.toFixed(1),z:+m.g.o.position.z.toFixed(1),type:m.type,s:+(m.s||1).toFixed(2),ax:+ax0.toFixed(3),nm:m.nm,lv:m.lv,dmg:m.dmg,boss:!!o.boss,gi:m.giant?1:0,...w}),
  hp:()=>G.hp,max:()=>G.maxHp,shielded:()=>!!shield,shield:v=>{shield=shield||v;top2()},mark:v=>{if(mark===v)return;mark=v;if(ui==='q'&&handEl.innerHTML&&!te.down())drawHand()},
  heal:n=>{if(G.hp<=0)return;G.hp=Math.min(G.maxHp,G.hp+n);hud();top2()},rise:h=>{G.hp=Math.min(G.maxHp,h);G.me.lock=0;G.me.name='';play(G.me,'cheer',{once:true});hud();top2();if(ui==='q')drawHand()},
  /* the player can be interrupted while a question is open, not in the middle of a strike or while reading an explanation */
  free:()=>(ui==='q'||ui==='wr')&&!G.root.querySelector('.gOv,.ftT,.ftAim'),hide:()=>{box.style.visibility='hidden';handEl.style.visibility='hidden'},
  back:()=>{if(qt||!G||cp.ended)return;box.style.visibility=handEl.style.visibility='';if(ui==='q'){if(te.down())handEl.innerHTML='';else drawHand();top2()}else if(ui!=='wr')ask()},
  dodge:cb=>foeTurn(ph2?2100:2700,cb),
  smash:cb=>{FA.say('');G.shake=.6;shock(m.g.o.position,'#ff3d5a',2.4);snd('hit');if(shield){shield=0;floatAt(me.position.clone().add(new T.Vector3(0,2.2,0)),'🛡️ Щитът те спаси!','#7ad7ff','big');strike2();te.mineNow();setTimeout(cb,1100);return}strike(m,false,(m.dmg||1)+1,1);FA.then(()=>{if(!G||qt)return;hurtMe();face();bar();cb()},1200)},
  gather:()=>{play(m.g,'cheer',{once:true});G.shake=.4;shock(m.g.o.position,'#ff3d5a',1.6);const gw=glow('#ff2d3d',5.5*Math.min(1.6,m.s||1));gw.position.y=1.3;m.g.o.add(gw);const t0=performance.now(),f=()=>{if(!G||!te.big()||qt){m.g.o.remove(gw);return}const t=(performance.now()-t0)/1000;gw.material.opacity=.45+.25*Math.sin(t*5);requestAnimationFrame(f)};setTimeout(f,120)},
  big:d=>{floatAt(fxAt().add(new T.Vector3(0,1.4,0)),'-'+d,'#ffd23a','huge');sparks(fxAt(),'#ffd23a',26,9)},
  start:i=>{/* the host has said who stands where */const a=ax0b+TE.slot(i),p=m.g.o.position;if(i!==o.guest?.i){me.position.set(p.x+Math.sin(a)*want,0,p.z+Math.cos(a)*want);me.position.y=G.L.H(me.position.x,me.position.z);face()}pin();ask()},
  win:()=>{box.style.visibility=handEl.style.visibility='hidden';G.root.querySelectorAll('.ftAim,.ftDg').forEach(x=>x.remove());FA.then(()=>{box.style.visibility='';finish(true)},m.giant?500:FA.final(m,'#ffd23a'))},
  finish:w=>finish(w),abort:t=>abort(t)})}
 const ax0=Math.atan2(me.position.x-m.g.o.position.x,me.position.z-m.g.o.position.z),ax0b=+o.guest?.ax||0,strike2=()=>play(m.g,'cast',{once:true}),pin=()=>{G.slot={x:me.position.x,z:me.position.z,r:me.rotation.y}};
 const top2=()=>{const t=box.querySelector('.tp');if(t)t.innerHTML=topTxt()};
 const fxAt=()=>m.g.o.position.clone().add(new T.Vector3(0,1.4*(m.s||1),0));
 const punch=(dmg,fin,far)=>{if(!G)return;const p=fxAt(),mo=m.g.o;if(far||fin)FA.hurt(fin?3:1.4);boom(p,'#ffffff',.35);G.shake=Math.max(G.shake||0,fin?.6:.2);floatAt(p.clone().add(new T.Vector3(0,.8,0)),'-'+dmg,fin?'#ffd23a':'#ffffff','big');if(far)snd('hit');
  if(fin){floatAt(p.clone().add(new T.Vector3(0,2,0)),'💥 СУПЕР УДАР!','#ffd23a','huge');boom(p,'#ffd23a',1.6);sparks(p,'#ffd23a',40,9)}
  if(BS.is(m)){if(BS.phase(m)>1)ph2=1}else if(o.boss&&!ph2&&m.hp>0&&m.hp<=m.max/2){ph2=1;setTimeout(()=>{if(!G)return;mo.scale.multiplyScalar(1.12);const gw=glow('#ff2d55',6);gw.position.y=2;mo.add(gw);play(m.g,'cheer',{once:true});floatAt(fxAt().add(new T.Vector3(0,1.5,0)),'😡 Фаза 2: побесня!','#ff6b8a','huge');G.shake=.5},700)}};
 const waitUi=()=>{handEl.innerHTML='';box.innerHTML=`<div class="top"><span>${esc(o.title)}</span><span class="tp">${topTxt()}</span></div><div class="gWait">⏳ Влизаш в битката…</div>`};
 const abort=msg=>{if(!cp||cp.ended)return;cp.ended=1;if(!cp.host)noPull(cp.fid);G.coop=null;foeUi.remove();box.remove();if(G.hp<=0){G.hp=Math.ceil(G.maxHp/2);G.me.lock=0;G.me.name='';play(G.me,'idle')}G.ftClr?.();G.battleCam=null;circOff();G.root.classList.remove('inBat');G.root.querySelectorAll('.gHandF').forEach(x=>x.remove());G.L.shrines.forEach(s=>{if(s.lb)s.lb.visible=true});G.busy=null;if(m.coop)remove(m);else m.st='wander';if(msg)toast(msg);hud()};
 const quit=()=>{if(qt)return;qt=1;if(cp&&!cp.ended){cpEmit(cp.host?{t:'end',fid:cp.fid,won:false}:{t:'leave',fid:cp.fid});if(!cp.host)noPull(cp.fid);cp.ended=1}G.coop=null;if(G.hp<=0){G.hp=Math.ceil(G.maxHp/2);G.me.lock=0;G.me.name=''}foeUi.remove();box.remove();G.ftClr?.();G.battleCam=null;circOff();G.root.classList.remove('inBat');G.root.querySelectorAll('.gHandF').forEach(x=>x.remove());G.L.shrines.forEach(s=>{if(s.lb)s.lb.visible=true});
  try{o.onQuit?.()}catch(e){}if(o.soft||m.coop||!m.max)remove(m);else{m.st=m.boss?'guard':'wander';m.calm=performance.now()+9000;m.hp=m.max;play(m.g,'idle')}G.busy=null;play(G.me,'idle');const L=G.L,me=G.me.o.position;
  if(L.ld.cave){me.set(L.spawn.x,L.H(L.spawn.x,L.spawn.z),L.spawn.z);toast('🏳️ Избяга от битката. Връщаш се в началото на '+(L.ld.pagoda?'пагодата':'подземието')+'.',3200)}else{const mp=m.g.o.position,a=Math.atan2(me.x-mp.x,me.z-mp.z);me.x=mp.x+Math.sin(a)*13;me.z=mp.z+Math.cos(a)*13;me.y=L.H(me.x,me.z);toast('🏳️ Избяга от битката. Върни се, когато си '+(boy()?'готов!':'готова!'),2600)}hud()};
 box.addEventListener('click',e=>{if(e.target.closest('[data-quit]')){e.stopPropagation();quit()}});
 if(cp){cp.on=d=>{const was=cp.party.length;te.got(d);if((was>1)!==tm())top2();if(was<2&&cp.party.length>1&&!G.slot&&cp.host)pin();else if(cp.host&&cp.party.length<2)G.slot=null}}
 /* two friends attacked at the same moment in the same place: one of the two fights joins the other */
 if(cp&&cp.host&&!o.boss&&!m.giant)cp.merge=d=>{if(qt||cp.ended||asked||cp.party.length>1||d.boss||d.gi||(d.party||[]).length>=4||d.fid>cp.fid||!inRing([ringOf(d)],G.circ.g.position.x,G.circ.g.position.z,G.circ.r))return;qt=1;cpEmit({t:'end',fid:cp.fid,won:false});m.hp=m.max;abort('');toast('🤝 Биете се заедно!');joinFight(d.fid)};
 if(cp?.host)cpSt();else if(cp){cpEmit({fid:cp.fid,n:myN(),...te.hello()});setTimeout(()=>{if(!cp.got&&!cp.ended)abort('Битката вече свърши.')},7000)}
 G.busy={key:k=>{const j='qwertyui'.indexOf(k);if(j>=0){const s=hand[j];if(s)pickSp(s.id);return}qh?.key(k)},esc:()=>{if(!box.querySelector('.gRes'))quit()}};prompt(null);const tk=nf()&&['weak','combo','obj'].find(k=>FL[k]&&!ST().g2.ftip?.[k]);setTimeout(()=>{if(qt||!G)return;const go=()=>{if(!qt&&!ui)ask()};if(tk)FT.tip(tk,go);else go()},m.g.name==='spawn'?900:tk?500:200)}
const emoTex={};function emoG(i,sz){return emo(i,sz)}
function emo(ch,sz=3){const k=ch;let t=emoTex[k];if(!t){const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');x.font='200px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffd34d';x.lineWidth=14;x.strokeStyle='#4a2a00';if(/^[\p{L}\p{N}+π]+$/u.test(ch))x.strokeText(ch,128,140);x.fillText(ch,128,140);t=emoTex[k]=new T.CanvasTexture(cv)}const sp=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false}));sp.scale.setScalar(sz);return sp}
const fade=(o,ms,done)=>{const t0=performance.now();const f=()=>{if(!G){return}const k=(performance.now()-t0)/ms;if(k>=1){G.scene.remove(o);done?.();return}o.material&&(o.material.opacity=1-k);requestAnimationFrame(f)};f()};
/* ---------- atmosphere for spells: light flashes, sparks, shock rings, rune circles, trails ---------- */
function fxInit(){if(G.fxL)return;G.fxL=[0,1].map(()=>{const l=new T.PointLight('#ffffff',0,18,2);l.userData={t0:0,ms:1,i0:0};G.scene.add(l);return l});G.fxI=0}
function fxLight(at,c,inten=2.5,ms=450){if(!G)return;fxInit();const l=G.fxL[G.fxI++%2];l.color.set(c);l.position.copy(at);l.intensity=inten;Object.assign(l.userData,{t0:performance.now(),ms,i0:inten});
 if(!G.fxLoop){G.fxLoop=1;const f=()=>{if(!G)return;let any=0;G.fxL.forEach(L=>{if(L.intensity>0){const k=(performance.now()-L.userData.t0)/L.userData.ms;L.intensity=k>=1?0:L.userData.i0*(1-k)*(1-k);any=1}});if(any)requestAnimationFrame(f);else G.fxLoop=0};f()}}
function sparks(at,c,n=12,sp=6){for(let i=0;i<n;i++){const g=glow(i%3?c:'#ffffff',.3+Math.random()*.35);g.position.copy(at);G.scene.add(g);const v=new T.Vector3(Math.random()-.5,Math.random()*.9+.1,Math.random()-.5).normalize().multiplyScalar(sp*(.5+Math.random()*.7));const t0=performance.now();let last=t0;
 const f=()=>{if(!G)return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;const k=(now-t0)/750;if(k>=1){G.scene.remove(g);return}v.y-=9*dt;g.position.addScaledVector(v,dt);g.material.opacity=1-k;requestAnimationFrame(f)};f()}}
function groundY(x,z){try{return G.L?.H?G.L.H(x,z):0}catch(e){return 0}}
function shock(at,c,big=1){const r=new T.Mesh(new T.RingGeometry(.6,.95,40),new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));r.rotation.x=-Math.PI/2;r.position.set(at.x,groundY(at.x,at.z)+.15,at.z);G.scene.add(r);const t0=performance.now();
 const f=()=>{if(!G)return;const k=(performance.now()-t0)/600;if(k>=1){G.scene.remove(r);r.geometry.dispose();return}r.scale.setScalar(1+k*5*big);r.material.opacity=1-k;requestAnimationFrame(f)};f()}
let runeCv=null;
function runeTexG(){if(G.runeT)return G.runeT;const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');x.strokeStyle='#fff';x.fillStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(128,128,120,0,7);x.stroke();x.lineWidth=2;x.beginPath();x.arc(128,128,104,0,7);x.stroke();
 x.beginPath();for(let i=0;i<7;i++){const a=i/6*Math.PI*2;x[i?'lineTo':'moveTo'](128+Math.sin(a)*100,128-Math.cos(a)*100)}x.stroke();x.beginPath();for(let i=0;i<4;i++){const a=i/3*Math.PI*2;x[i?'lineTo':'moveTo'](128+Math.sin(a)*100,128-Math.cos(a)*100)}x.stroke();x.beginPath();for(let i=0;i<4;i++){const a=i/3*Math.PI*2+Math.PI;x[i?'lineTo':'moveTo'](128+Math.sin(a)*100,128-Math.cos(a)*100)}x.stroke();
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;x.beginPath();x.arc(128+Math.sin(a)*112,128-Math.cos(a)*112,3,0,7);x.fill()}G.runeT=new T.CanvasTexture(cv);return G.runeT}
function castCircle(o,c,big=1){const m=new T.Mesh(new T.PlaneGeometry(3.2*big,3.2*big),new T.MeshBasicMaterial({map:runeTexG(),color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;const p=o.position;m.position.set(p.x,groundY(p.x,p.z)+.08,p.z);G.scene.add(m);
 const col=new T.Mesh(new T.CylinderGeometry(.9*big,1.3*big,3.2,20,1,true),new T.MeshBasicMaterial({color:deep(c),map:riseM(),transparent:true,opacity:.35,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));col.position.set(p.x,m.position.y+1.6,p.z);G.scene.add(col);const t0=performance.now();
 const f=()=>{if(!G)return;const k=(performance.now()-t0)/1100;if(k>=1){G.scene.remove(m);G.scene.remove(col);m.geometry.dispose();col.geometry.dispose();return}const e=Math.min(1,k*4);m.scale.setScalar(.3+e*.7);m.rotation.z+=.06;m.material.opacity=k<.7?1:(1-k)/.3;col.material.opacity=.35*(1-k);col.scale.set(1,.4+e*.6,1);requestAnimationFrame(f)};f()}
function trailDrop(pos,c){const g=glow(c,.45+Math.random()*.35);g.position.copy(pos);g.position.x+=(Math.random()-.5)*.2;g.position.y+=(Math.random()-.5)*.2;G.scene.add(g);const t0=performance.now();const f=()=>{if(!G)return;const k=(performance.now()-t0)/380;if(k>=1){G.scene.remove(g);return}g.material.opacity=1-k;g.scale.multiplyScalar(.97);requestAnimationFrame(f)};f()}
function screenFlash(c){if(!G?.root)return;const d=document.createElement('div');d.style.cssText=`position:absolute;inset:0;pointer-events:none;z-index:25;background:radial-gradient(circle at 60% 45%,${c}aa,${c}00 70%);opacity:1;transition:opacity .45s`;G.root.append(d);requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.opacity='0'}));setTimeout(()=>d.remove(),500)}
function beam(at,c){const m=new T.Mesh(new T.CylinderGeometry(.5,1.1,16,18,1,true),new T.MeshBasicMaterial({color:deep(c),map:riseM(),transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));m.position.set(at.x,groundY(at.x,at.z)+8,at.z);G.scene.add(m);const t0=performance.now();
 const f=()=>{if(!G)return;const k=(performance.now()-t0)/700;if(k>=1){G.scene.remove(m);m.geometry.dispose();return}m.material.opacity=.7*(1-k);m.scale.set(1+k*.6,1,1+k*.6);requestAnimationFrame(f)};f()}
function boom(at,c,big=1){const b=glow(c,5*big);b.position.copy(at);G.scene.add(b);let s=1;const ff=()=>{s-=.07;b.material.opacity=Math.max(0,s);b.scale.setScalar(5*big+(1-s)*5*big);if(s>0&&G)requestAnimationFrame(ff);else G?.scene.remove(b)};ff()}
function fly(o,from,to,ms,arc,done,spin){G.scene.add(o);const t0=performance.now();const f=()=>{if(!G)return;const t=Math.min(1,(performance.now()-t0)/ms),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;o.position.lerpVectors(from,to,e);o.position.y+=Math.sin(e*Math.PI)*arc;if(o.userData&&o.userData.tr)trailDrop(o.position,o.userData.tr);if(spin)o.material.rotation=e*Math.PI*2*spin;if(t<1)requestAnimationFrame(f);else done()};f()}
/* show a spell for fun, at the teacher or in the book */
function showSpell(x,o,done){const at=o.position.clone().add(new T.Vector3(0,2,0)),cr=emo(x.i,4.5);cr.position.copy(at);G.scene.add(cr);boom(at,x.c,1.4);snd('cast');let t0=performance.now();const f=()=>{if(!G)return;const t=(performance.now()-t0)/1600;cr.position.y=at.y+1+Math.sin(t*Math.PI)*2.2;cr.material.rotation=Math.sin(t*9)*.25;cr.scale.setScalar(4.5+Math.sin(t*Math.PI)*2);if(t<1)requestAnimationFrame(f);else{boom(cr.position,x.c,1.6);G.scene.remove(cr);done()}};f()}
/* the chosen spell card flies to the middle of the screen before the spell */
function cardReveal(sp){if(!G?.root)return;const c=document.createElement('div');c.className='gCastC';c.style.setProperty('--cc',sp.c);c.innerHTML=`<u>${spCost(sp)}</u><i>${sp.i}</i><b>${esc(sp.n)}</b><small>${esc(sp.d||'')}</small><em>⚔️ ${sp.m}</em>`;G.root.append(c);setTimeout(()=>c.classList.add('go'),650);setTimeout(()=>c.remove(),1150)}
/* ---------- every spell has its own signature animation on top of its flight ---------- */
function fxRun(ms,up,end){const t0=performance.now();const f=()=>{if(!G){end?.();return}const t=Math.min(1,(performance.now()-t0)/ms);up(t);if(t<1)requestAnimationFrame(f);else end?.()};f()}
/* light that is strong at the ground and thin at the top, so pillars and whirls look like light and not like paper */
let riseT=null;const riseM=()=>{if(!riseT){const cv=document.createElement('canvas');cv.width=4;cv.height=64;const x=cv.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#000');g.addColorStop(.55,'#4a4a4a');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,4,64);riseT=new T.CanvasTexture(cv)}return riseT};
const deep=c=>new T.Color(c).convertSRGBToLinear();
const AB=(c,o={})=>new T.MeshBasicMaterial(Object.assign({color:deep(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide},o));
const FX={
 zig(me,m,c,n=1){for(let k=0;k<n;k++)setTimeout(()=>{if(!G)return;const to=m.g.o.position.clone().add(new T.Vector3((Math.random()-.5)*1.2,1.2*m.s,(Math.random()-.5)*1.2)),pts=[];for(let i=0;i<=9;i++){const t=i/9;pts.push(new T.Vector3(to.x+(i<9?(Math.random()-.5)*2.2*(1-t):0),to.y+18*(1-t),to.z+(i<9?(Math.random()-.5)*2.2*(1-t):0)))}
  const ln=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:c,transparent:true}));const ln2=ln.clone();ln2.material=new T.LineBasicMaterial({color:'#ffffff',transparent:true});ln2.position.x=.08;G.scene.add(ln,ln2);fxLight(to,c,4,300);boom(to,c,.8);
  fxRun(320,t=>{ln.material.opacity=ln2.material.opacity=(1-t)*(Math.random()>.3?1:.2)},()=>G?.scene.remove(ln,ln2))},k*160)},
 embers(me,m,c){const at=m.g.o.position.clone().add(new T.Vector3(0,1.2*m.s,0));setTimeout(()=>{if(!G)return;sparks(at,c,26,9);sparks(at,'#ffcf5a',12,5);shock(m.g.o.position,c,1.2)},520)},
 dome(me,m,c){const d=new T.Mesh(new T.IcosahedronGeometry(2.2,1),AB(c,{wireframe:true,opacity:.9}));const d2=new T.Mesh(new T.SphereGeometry(2.1,20,14),AB(c,{opacity:.18}));const g=new T.Group();g.add(d,d2);g.position.copy(me.position).add(new T.Vector3(0,1.2,0));G.scene.add(g);
  fxRun(1300,t=>{const k=t<.2?t/.2:1;g.scale.setScalar(.3+k*.9);g.rotation.y=t*3;d.material.opacity=.9*(1-Math.max(0,t-.6)/.4);d2.material.opacity=.18*(1-t)},()=>G?.scene.remove(g))},
 leaves(me,m,c,ic='🍃'){for(let i=0;i<9;i++){const e=emo(i%3?ic:'✨',.8);G.scene.add(e);const ph=i/9*Math.PI*2;fxRun(1300,t=>{const a=ph+t*7,r=1.6-t*.6;e.position.set(me.position.x+Math.cos(a)*r,me.position.y+.3+t*3.6,me.position.z+Math.sin(a)*r);e.material.opacity=1-Math.max(0,t-.7)/.3},()=>G?.scene.remove(e))}},
 spikes(me,m,c){const p=m.g.o.position,g=new T.Group();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,r=i%2?1.4:2.3,h=1.6+Math.random()*1.8;const sp=new T.Mesh(new T.ConeGeometry(.35,h,6),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.5,transparent:true,flatShading:true}));sp.position.set(Math.cos(a)*r,-h/2,Math.sin(a)*r);sp.rotation.set(Math.sin(a)*.3,0,-Math.cos(a)*.3);sp.userData.h=h;g.add(sp)}
  g.position.set(p.x,groundY(p.x,p.z),p.z);setTimeout(()=>{if(!G)return;G.scene.add(g);G.shake=.3;fxRun(1100,t=>{g.children.forEach(sp=>{const k=t<.25?t/.25:t>.75?(1-t)/.25:1;sp.position.y=sp.userData.h*(k-.5);sp.material.opacity=Math.min(1,k*1.5)})},()=>G?.scene.remove(g))},420)},
 rain(me,m,c,ic){const p=m.g.o.position;for(let i=0;i<12;i++)setTimeout(()=>{if(!G)return;const x=p.x+(Math.random()-.5)*5,z=p.z+(Math.random()-.5)*5,y=groundY(x,z);const o=ic?emo(ic,1):glow(c,1.2);G.scene.add(o);fly(o,new T.Vector3(x,y+14,z),new T.Vector3(x,y+.3,z),300,0,()=>{boom(o.position,c,.4);G.scene.remove(o)})},i*55)},
 beast(me,m,c,kind='cr_dragon'){const r=creature(kind+':'+c);const o=r.o,side=new T.Vector3(Math.cos(me.rotation.y),0,-Math.sin(me.rotation.y)).multiplyScalar(3.2),st=me.position.clone().add(side);o.position.copy(st);o.rotation.y=Math.atan2(m.g.o.position.x-st.x,m.g.o.position.z-st.z);o.scale.setScalar(.01);G.scene.add(o);r.fly=kind==='cr_dragon';
  boom(st.clone().add(new T.Vector3(0,1.5,0)),c,1.4);let last=performance.now();const to=m.g.o.position.clone().add(new T.Vector3(0,1.2*m.s,0));
  fxRun(1500,t=>{const now=performance.now();r.mx.update((now-last)/1000);last=now;o.scale.setScalar(Math.min(1.6,t*8)*(t>.85?(1-t)/.15:1)+.01);o.position.y=st.y+(r.fly?1.5+Math.sin(t*9)*.3:0);
   if(t>.3&&t<.7&&Math.random()<.7){const head=o.position.clone().add(new T.Vector3(Math.sin(o.rotation.y)*2,2.6,Math.cos(o.rotation.y)*2));const g=glow(Math.random()<.5?c:'#ffcf5a',.9);G.scene.add(g);fly(g,head,to.clone().add(new T.Vector3((Math.random()-.5),(Math.random()-.5),(Math.random()-.5))),260,0,()=>{G.scene.remove(g)})}
   if(kind!=='cr_dragon'&&t>.35&&t<.5)o.position.lerp(m.g.o.position,.06)},()=>G?.scene.remove(o))},
 tornado(me,m,c){const p=m.g.o.position,g=new T.Group();for(let i=0;i<3;i++){const cn=new T.Mesh(new T.CylinderGeometry(2.6-i*.5,.4,5,18,1,true),AB(c,{opacity:.3,wireframe:i===1,map:riseM()}));cn.position.y=2.5;g.add(cn)}g.position.set(p.x,groundY(p.x,p.z),p.z);G.scene.add(g);
  fxRun(1200,t=>{g.rotation.y=t*22;g.scale.set(1,Math.min(1,t*4),1);g.children.forEach(c2=>c2.material.opacity=.3*(1-Math.max(0,t-.7)/.3))},()=>G?.scene.remove(g))},
 column(me,m,c){const p=m.g.o.position,cy=new T.Mesh(new T.CylinderGeometry(1.4,1.8,12,20,1,true),AB(c,{opacity:.6,map:riseM()}));cy.position.set(p.x,groundY(p.x,p.z),p.z);G.scene.add(cy);setTimeout(()=>{if(G)sparks(p.clone().add(new T.Vector3(0,2,0)),c,20,8)},300);
  fxRun(1000,t=>{const k=Math.min(1,t*3);cy.scale.set(1,k,1);cy.position.y=groundY(p.x,p.z)+6*k;cy.material.opacity=.6*(1-Math.max(0,t-.5)/.5)},()=>G?.scene.remove(cy))},
 wall(me,m,c){const w=new T.Mesh(new T.PlaneGeometry(8,5,1,1),AB(c,{opacity:.55}));const a=me.position,b=m.g.o.position;G.scene.add(w);
  fxRun(800,t=>{w.position.lerpVectors(a,b,t);w.position.y=groundY(w.position.x,w.position.z)+2.5*Math.min(1,t*3);w.lookAt(b.x,w.position.y,b.z);w.scale.set(1,.4+t,1);w.material.opacity=.55*(1-Math.max(0,t-.8)/.2)},()=>{G?.scene.remove(w);if(G)sparks(b.clone().add(new T.Vector3(0,2,0)),'#ffffff',18,7)})},
 vines(me,m,c){const p=m.g.o.position,g=new T.Group();for(let i=0;i<4;i++){const r=new T.Mesh(new T.TorusGeometry(1.6,.12,6,24),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.4,transparent:true}));r.rotation.x=Math.PI/2;r.position.y=.4+i*.6;g.add(r)}g.position.set(p.x,groundY(p.x,p.z),p.z);g.scale.setScalar(m.s);
  setTimeout(()=>{if(!G)return;G.scene.add(g);fxRun(1100,t=>{g.children.forEach((r,i)=>{r.scale.setScalar(1.6-Math.min(1,t*2.5)*.8);r.rotation.z=t*4*(i%2?1:-1);r.material.opacity=1-Math.max(0,t-.7)/.3})},()=>G?.scene.remove(g))},350)},
 orbit(me,m,c,ics=['✨']){const p=m.g.o.position;for(let i=0;i<5;i++){const e=emo(ics[i%ics.length],1.2);G.scene.add(e);const ph=i/5*Math.PI*2;fxRun(1000,t=>{const a=ph+t*9,r=3.2*(1-t*t);e.position.set(p.x+Math.cos(a)*r,groundY(p.x,p.z)+1.4*m.s+Math.sin(t*6+i)*.4,p.z+Math.sin(a)*r);e.material.opacity=t>.9?(1-t)*10:1},()=>{G?.scene.remove(e);if(G&&i===0)boom(p.clone().add(new T.Vector3(0,1.4,0)),c,1)})}},
 rainbow(me,m,c){const a=me.position.clone().add(new T.Vector3(0,1.5,0)),b=m.g.o.position.clone().add(new T.Vector3(0,1.5,0)),mid=a.clone().lerp(b,.5).add(new T.Vector3(0,6,0));const cols=['#ff5a5a','#ffb347','#ffe27a','#6cff9a','#7ad7ff','#c9a6ff'],g=new T.Group();
  cols.forEach((cc,i)=>{const cur=new T.QuadraticBezierCurve3(a.clone().add(new T.Vector3(0,i*.25,0)),mid.clone().add(new T.Vector3(0,i*.25,0)),b.clone().add(new T.Vector3(0,i*.25,0)));const tb=new T.Mesh(new T.TubeGeometry(cur,30,.13,6),AB(cc,{opacity:.8}));g.add(tb)});G.scene.add(g);
  fxRun(1200,t=>{g.children.forEach(x=>{x.material.opacity=.8*(t<.2?t/.2:1-Math.max(0,t-.6)/.4)})},()=>G?.scene.remove(g))},
 ink(me,m,c){const at=m.g.o.position.clone().add(new T.Vector3(0,1.2*m.s,0));setTimeout(()=>{if(!G)return;for(let i=0;i<16;i++){const b=new T.Mesh(new T.SphereGeometry(.18+Math.random()*.2,6,5),new T.MeshBasicMaterial({color:i%3?'#2a1a4a':c,transparent:true}));b.position.copy(at);G.scene.add(b);const v=new T.Vector3(Math.random()-.5,Math.random()*.8,Math.random()-.5).multiplyScalar(9);fxRun(700,t=>{b.position.copy(at).addScaledVector(v,t).add(new T.Vector3(0,-6*t*t,0));b.material.opacity=1-t},()=>G?.scene.remove(b))}},450)},
 inf(me,m,c){const p=m.g.o.position,pts=[];for(let i=0;i<=80;i++){const a=i/80*Math.PI*2,d=1+Math.sin(a)**2;pts.push(new T.Vector3(3*Math.cos(a)/d,1.6+1.5*Math.sin(a)*Math.cos(a)/d,0))}const ln=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:c,transparent:true}));
  const g=new T.Group();g.add(ln);const ln2=ln.clone();ln2.rotation.y=Math.PI/2;g.add(ln2);g.position.set(p.x,groundY(p.x,p.z),p.z);G.scene.add(g);fxRun(1300,t=>{g.rotation.y=t*6;g.scale.setScalar(.4+t*1.2);ln.material.opacity=1-Math.max(0,t-.7)/.3},()=>G?.scene.remove(g))},
 blade(me,m,c,ic='🗡️'){const p=m.g.o.position,e=emo(ic,2.2);G.scene.add(e);fxRun(900,t=>{const a=t*14;e.position.set(p.x+Math.cos(a)*2.2,groundY(p.x,p.z)+1.5*m.s,p.z+Math.sin(a)*2.2);e.material.rotation=a*2;if(Math.random()<.5)trailDrop(e.position,c)},()=>G?.scene.remove(e))},
 dust(me,m,c){const a=me.position,b=m.g.o.position;for(let i=0;i<14;i++)setTimeout(()=>{if(!G)return;const t=i/14,at=a.clone().lerp(b,t);at.y=groundY(at.x,at.z)+.4;sparks(at,c,3,3)},i*40)},
 rocks(me,m,c){const b=m.g.o.position;for(let i=0;i<4;i++)setTimeout(()=>{if(!G)return;const rk=new T.Mesh(new T.DodecahedronGeometry(.6),new T.MeshStandardMaterial({color:'#8a7a6a',flatShading:true}));const st=me.position.clone().add(new T.Vector3((Math.random()-.5)*3,1,(Math.random()-.5)*3)).addScaledVector(new T.Vector3(Math.sin(me.rotation.y),0,Math.cos(me.rotation.y)),-4);
  fly(rk,st,b.clone().add(new T.Vector3((Math.random()-.5)*2,1,(Math.random()-.5)*2)),600,7,()=>{boom(rk.position,c,.8);sparks(rk.position,'#b9946a',6,4);G.scene.remove(rk);G.shake=.2},1)},i*130)},
 roar(me,m,c,from){const at=(from||me).position;for(let i=0;i<3;i++)setTimeout(()=>{if(G)shock(at,c,1.6+i*.6)},i*140)},
 crowns(me,m,c){const p=m.g.o.position;for(let i=0;i<3;i++)setTimeout(()=>{if(!G)return;const a=i/3*Math.PI*2;beam(new T.Vector3(p.x+Math.cos(a)*2.5,0,p.z+Math.sin(a)*2.5),c);const e=emo('👑',1.6);e.position.set(p.x+Math.cos(a)*2.5,groundY(p.x,p.z)+5,p.z+Math.sin(a)*2.5);G.scene.add(e);fade(e,1100)},i*150)},
 bell(me,m,c){const p=m.g.o.position,e=emo('🔔',3.4);e.position.set(p.x,groundY(p.x,p.z)+5.5*m.s,p.z);G.scene.add(e);fxRun(1100,t=>{e.material.rotation=Math.sin(t*20)*.5*(1-t);if(Math.floor(t*6)!==Math.floor((t-.016)*6))shock(p,c,1+t*3);e.material.opacity=1-Math.max(0,t-.8)/.2},()=>G?.scene.remove(e))},
 feathers(me,m,c){const p=m.g.o.position;for(let i=0;i<8;i++){const e=emo('🪶',.9);G.scene.add(e);const x=p.x+(Math.random()-.5)*4,z=p.z+(Math.random()-.5)*4,ph=Math.random()*6;fxRun(1400,t=>{e.position.set(x+Math.sin(t*6+ph)*.6,groundY(x,z)+5-t*4.5,z);e.material.rotation=Math.sin(t*5+ph);e.material.opacity=1-Math.max(0,t-.75)/.25},()=>G?.scene.remove(e))}}
};
const SIG={spark:[['zig']],fire:[['embers']],shield:[['dome']],heal:[['leaves','💚']],ice:[['spikes']],star:[['rain',null,'⭐']],dragon:[['beast'],['embers']],
 g1:[['tornado']],g2:[['column'],['vines']],g3:[['zig',2],['feathers']],g4:[['spikes'],['embers'],['column']],g5:[['wall'],['column']],
 n1:[['vines']],n2:[['orbit',['🐝']]],n3:[['feathers'],['leaves','💚']],n4:[['dust'],['roar']],n5:[['spikes'],['leaves','🍂']],
 b1:[['orbit',['А','Б','В','Г','Д']]],b2:[['ink']],b3:[['rainbow'],['leaves','💖']],b4:[['rain',null,'💬']],b5:[['beast'],['embers']],
 m1:[['orbit',['➕']]],m2:[['zig'],['vines']],m3:[['zig',3]],m4:[['beast','cr_golem'],['dome']],m5:[['inf']],
 h1:[['blade']],h2:[['dust'],['roar']],h3:[['rocks']],h4:[['roar'],['blade','🦁']],h5:[['crowns']],
 e1:[['orbit',['A','B','C','D','E']]],e2:[['dust'],['blade','🦊']],e3:[['bell']],e4:[['feathers'],['leaves','💚']],e5:[['beast'],['roar']]};
function sigFx(sp,me,m){try{window.nkSound?.spell((SIG[sp.id]||[]).map(x=>x[0]),sp.m);(SIG[sp.id]||[]).forEach(([k,a])=>{const f=FX[k];if(!f)return;if(k==='zig')f(me,m,sp.c,a||1);else if(k==='leaves')f(me,m,sp.c,a);else if(k==='rain')f(me,m,sp.c,SIG[sp.id][0][2]);else if(k==='beast')f(me,m,sp.c,a);else if(k==='orbit')f(me,m,sp.c,a);else if(k==='blade')f(me,m,sp.c,a);else f(me,m,sp.c)})}catch(e){}}
function charge(me,sp,ms){const at=me.position.clone().add(new T.Vector3(0,1.6,0)),orb=glow(sp.c,.4),core=glow('#ffffff',.2);orb.add(core);orb.position.copy(at);G.scene.add(orb);const pil=new T.Mesh(new T.CylinderGeometry(1.4,1.4,7,20,1,true),AB(sp.c,{opacity:0,map:riseM()}));pil.position.copy(me.position).add(new T.Vector3(0,3.5,0));G.scene.add(pil);
 window.nkSound?.charge(ms);
 G.camZ=.72;fxRun(ms,t=>{orb.scale.setScalar(.4+t*3);core.scale.setScalar(.2+t*1.2);pil.material.opacity=.35*t;pil.rotation.y=t*8;if(Math.random()<.6){const g=glow(sp.c,.35);const a=Math.random()*7,r=2.5;g.position.set(at.x+Math.cos(a)*r,at.y-1+Math.random()*2,at.z+Math.sin(a)*r);G.scene.add(g);fly(g,g.position.clone(),at.clone(),220,0,()=>G.scene.remove(g))}},()=>{G?.scene.remove(orb,pil);setTimeout(()=>{if(G)G.camZ=1},900)})}
function cast(m,sp,dmg,hit,q=0){const me=G.me.o,num=()=>{if(!FA.num())floatAt(m.g.o.position.clone().add(new T.Vector3(0,1.4*m.s,0)),`-${dmg} ${sp.i}`,sp.c)};
 /* the first card is a strike from close up, the others are spells from afar */
 if(sp.id==='spark'&&FA.on()&&!calm()){FA.dash(m,{q,c:sp.c,hit:()=>{num();hit()}});return}
 FA.cast();const chg=sp.m>=3?620:0;if(chg){play(G.me,'cheer',{once:true,ts:1.6});charge(me,sp,chg);setTimeout(()=>{if(G)play(G.me,'cast',{once:true,ts:1.2})},chg)}else play(G.me,'cast',{once:true,ts:1.2});setTimeout(()=>{if(G)sigFx(sp,me,m)},chg);if(!FA.on())G.root.classList.add('gCasting');clearTimeout(G.castT);G.castT=setTimeout(()=>G?.root.classList.remove('gCasting'),chg+1500);const a=sp.a||'bolt',big=Math.min(2.4,1+sp.m*.25);castCircle(me,sp.c,Math.min(1.6,.8+sp.m*.15));fxLight(me.position.clone().add(new T.Vector3(0,2,0)),sp.c,1.8+sp.m*.3,700);
 const emo=(i,sz)=>{const e=emoG(i,sz);e.userData.tr=sp.c;return e};
 const from=me.position.clone().add(new T.Vector3(0,1.6,0)),to=m.g.o.position.clone().add(new T.Vector3(0,1.4*m.s,0));
 const land=()=>{if(!G)return;FA.land(m,sp);if(!FA.on())snd('hit');play(m.g,'hit',{once:true});num();boom(to,sp.c,big);sparks(to,sp.c,10+Math.round(sp.m*3),5+sp.m);shock(m.g.o.position,sp.c,.7+sp.m*.15);fxLight(to,sp.c,2.5+sp.m*.5,550);if(sp.m>=3){screenFlash(sp.c);beam(m.g.o.position,sp.c)}if(sp.m>=2.5||a==='quake')G.shake=a==='quake'?.6:.25;hit()};
 setTimeout(()=>{if(!G)return;
  if(a==='summon'){const cr=emo(sp.i,2.4*big);const st=me.position.clone().add(new T.Vector3(-Math.cos(me.rotation.y)*2,3.2,Math.sin(me.rotation.y)*2));cr.position.copy(st);boom(st,sp.c,1);cr.scale.setScalar(.1);G.scene.add(cr);let t0=performance.now();
   const grow=()=>{if(!G)return;const k=Math.min(1,(performance.now()-t0)/380);cr.scale.setScalar(2.4*big*(k<1?k*1.15:1));cr.position.y=st.y+Math.sin(k*Math.PI)*.6;if(k<1)requestAnimationFrame(grow);else fly(cr,cr.position.clone(),to.clone().add(new T.Vector3(0,.4,0)),520,2.5,()=>{land();fade(cr,450)})};grow()}
  else if(a==='swarm'){let n=0;for(let i=0;i<6;i++){const cr=emo(sp.i,1.2);const st=from.clone().add(new T.Vector3((Math.random()-.5)*3,Math.random()*2,(Math.random()-.5)*3));setTimeout(()=>{if(!G)return;fly(cr,st,to.clone().add(new T.Vector3((Math.random()-.5)*1.4,(Math.random()-.5)*1.4,(Math.random()-.5)*1.4)),480+Math.random()*200,1.5+Math.random()*2,()=>{fade(cr,300);if(++n===6)land()})},i*70)}}
  else if(a==='storm'){let n=0;const k=3;for(let i=0;i<k;i++)setTimeout(()=>{if(!G)return;const sx=to.x+(Math.random()-.5)*2.2,sz=to.z+(Math.random()-.5)*2.2;const cr=emo(sp.i,1.8);const g=glow(sp.c,2.2);cr.add(g);fly(cr,new T.Vector3(sx,to.y+16,sz),new T.Vector3(sx,to.y-.4,sz),260,0,()=>{boom(cr.position,sp.c,.9);G.scene.remove(cr);G.shake=.15;if(++n===k)land()})},i*170)}
  else if(a==='wave'){const ring=new T.Mesh(new T.TorusGeometry(1,.18,8,40),new T.MeshBasicMaterial({color:sp.c,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));ring.rotation.x=Math.PI/2;ring.position.copy(me.position).add(new T.Vector3(0,.6,0));G.scene.add(ring);const ic=emo(sp.i,1.6);G.scene.add(ic);const d=me.position.distanceTo(m.g.o.position)+1;let t0=performance.now();
   const f=()=>{if(!G)return;const t=Math.min(1,(performance.now()-t0)/650);ring.scale.setScalar(.5+t*d);ring.material.opacity=1-t*.6;ic.position.copy(me.position).lerp(m.g.o.position,t).add(new T.Vector3(0,2.2+Math.sin(t*Math.PI),0));if(t<1)requestAnimationFrame(f);else{G.scene.remove(ring);fade(ic,300);land()}};f()}
  else if(a==='quake'){const base=m.g.o.position.clone();let n=0;for(let i=0;i<3;i++)setTimeout(()=>{if(!G)return;const r=new T.Mesh(new T.RingGeometry(.5,1.1,32),new T.MeshBasicMaterial({color:sp.c,transparent:true,side:T.DoubleSide,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.copy(base).add(new T.Vector3(0,.15,0));G.scene.add(r);G.shake=.35;let t0=performance.now();const f=()=>{if(!G)return;const t=Math.min(1,(performance.now()-t0)/500);r.scale.setScalar(1+t*5);r.material.opacity=1-t;if(t<1)requestAnimationFrame(f);else G.scene.remove(r)};f();if(++n===3){const cr=emo(sp.i,3.2*big);fly(cr,base.clone().add(new T.Vector3(0,-2,0)),base.clone().add(new T.Vector3(0,2.4,0)),420,0,()=>{land();fade(cr,500)})}},i*180)}
  else{const orb=glow(sp.c,1.6*big),core=glow('#ffffff',.7*big);orb.add(core);const ic=emo(sp.i,1.1*big);orb.add(ic);orb.position.copy(from);G.scene.add(orb);let t=0;
   const f=()=>{t+=.06;orb.position.lerpVectors(from,to,t);orb.position.y+=Math.sin(t*Math.PI)*1.2;trailDrop(orb.position,sp.c);if(t<1&&G)requestAnimationFrame(f);else{G?.scene.remove(orb);land()}};f()}
 },380+chg)}
/* monsters cast their own spells: each kind has 3, picked in turn */
const MATK=[{n:'🔥 Огнена топка',fx:[['embers'],['column']],c:'#ff6a2a'},{n:'❄️ Ледени шипове',fx:[['spikes']],c:'#8fe3ff'},{n:'☠️ Отровен облак',fx:[['ink']],c:'#7dff6a'},{n:'🪨 Каменен дъжд',fx:[['rocks']],c:'#c79a62'},{n:'⚡ Мълния',fx:[['zig',2]],c:'#fff27a'},{n:'🌪️ Вихрушка',fx:[['tornado']],c:'#c9b6ff'},{n:'🦇 Сенчест нокът',fx:[['blade','🦴']],c:'#b06bff'},{n:'💢 Страшен рев',fx:[['roar']],c:'#ff4d6d'},{n:'🌿 Бодливи лиани',fx:[['vines']],c:'#5bd16b'},{n:'🌑 Мрачен купол',fx:[['dome']],c:'#7a5cff'}];
function monAtks(m){if(!m.atks){const h=[...String(m.type||m.nm||'x')].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;m.atks=[0,1,2].map(i=>MATK[(h+i*3+(i?h>>4:0))%MATK.length]);m.ai=h%3}return m.atks}
function nextAtk(m){const a=monAtks(m);if(!m.nextA){m.nextA=a[m.ai%a.length];m.ai++}return m.nextA}
function monSpell(m,tgt){const at=nextAtk(m);m.nextA=null;try{window.nkSound?.spell(at.fx.map(x=>x[0]),m.boss?3:1);const fake={g:{o:tgt},s:1};at.fx.forEach(([k,a])=>{const f=FX[k];if(f)f(m.g.o,fake,at.c,a)})}catch(e){}floatAt(m.g.o.position.clone().add(new T.Vector3(0,2.6*(m.s||1),0)),at.n+'!',at.c,'big');try{castCircle(m.g.o,at.c,1)}catch(e){}return at}
function strike(m,soft,dmg=1,cine){play(m.g,'cast',{once:true});if(!soft)monSpell(m,G.me.o);FA.lunge(G.me.o.position,()=>{if(!G)return;snd('hurt');play(G.me,'hit',{once:true});if(!soft){G.hp=Math.max(0,G.hp-dmg);hud()}floatAt(G.me.o.position.clone().add(new T.Vector3(0,2,0)),soft?'💭':`-${dmg} ❤️`,'#ff7a8a');G.shake=.35},cine)}
function lose(m){play(G.me,'die',{once:true,hold:true});toast('💫 Падна! Връщаш се при портала. Нищо не губиш. Купи по-силна броня при ковача или научи нов урок за ново заклинание.',3600);m.st=m.giant?'guard':'wander';setTimeout(()=>{if(!G)return;G.hp=G.maxHp;G.me.lock=0;G.me.name='';const L=G.L;G.me.o.position.set(L.spawn.x,L.H(L.spawn.x,L.spawn.z),L.spawn.z);play(G.me,'idle');G.busy=null;hud()},2000)}
function respawn(m){const L=G.L;setTimeout(()=>{if(G?.L===L&&L.ld.sub)spawnMon(L,m.type,m.home.x,m.home.z).then(n=>play(n.g,'spawn',{once:true}))},45000)}

/* ---------- villager quests: small tasks that lead to the next lesson ---------- */
const QDEF={
 geo:{nm:'Капитан Вълчо',ico:'⚓',model:'j_capt',it:'🧭',itn:'части от компаса',itc:'#7ae0ff',n:5,
  hi:'Ахой, {малки изследователю|малка изследователко}! Бурята разпиля частите на моя компас из цялата земя. Без него корабът ми не може да тръгне.'},
 nature:{nm:'Баба Билка',ico:'🌿',model:'j_gran',it:'🌿',itn:'лечебни билки',itc:'#7bdc6a',n:6,
  hi:'Ох, детето ми, Забравата изсуши градината ми. Ще ми помогнеш ли да събера лечебни билки из гората?'},
 bel:{nm:'Поетът Стихо',ico:'📜',model:'j_poet',it:'📜',itn:'изгубени страници',itc:'#ffd9a8',n:5,
  hi:'Вятърът отнесе страниците на новата ми приказка! Без тях историята няма край. Ще ги намериш ли?'},
 math:{nm:'Сметчо Търговецът',ico:'🧮',model:'j_count',it:'🔢',itn:'числови кристала',itc:'#d8b4ff',n:5,
  hi:'Моите числови кристали се разпиляха! Без тях не мога да броя стоката си. Помогни ми да ги събера.'},
 hist:{nm:'Пазителят на свитъци',ico:'🏺',model:'j_keeper',it:'🏺',itn:'древни монети',itc:'#ffcf6a',n:5,
  hi:'В тази земя са заровени древни монети от времето на царете. Събери ги, за да ги покажем в музея!'},
 eng:{nm:'Mr. Tom the Postman',ico:'✉️',model:'j_post',it:'✉️',itn:'изгубени писма',itc:'#9ad0ff',n:5,
  hi:'Hello! Аз съм пощальонът. Вятърът разпиля писмата ми. Ще ми помогнеш ли да ги намеря?'}};
const QS=()=>{const g=ST().g2;return g.q=g.q||{}};
const qOfLand=id=>{const q=QS();return q[id]=q[id]||{st:0,n:0}};
const nextLes=ld=>landLes(ld).find(l=>!ok2(l));
const today2=()=>new Date().toISOString().slice(0,10);
function qStep(id){const q=qOfLand(id),d=QDEF[id],ld=land(id);if(!d)return null;
 if(q.st===0)return {k:'get',txt:`Събери ${d.n} ${d.itn} ${d.it}`,need:d.n,rew:30};
 if(q.st===1)return {k:'kill',txt:'Победи 3 чудовища в тази земя',need:3,rew:40};
 if(q.st===2){const l=nextLes(ld);if(l)return {k:'les',txt:`Научи „${l.n}“ с ★★`,need:1,rew:60,l};q.st=3}
 if(q.daily===today2())return null;
 return {k:'kill',txt:'Задача за деня: победи 5 чудовища',need:5,rew:25,daily:1}}
function qState(id){const q=qOfLand(id),st=qStep(id);if(!st)return 'none';if(!q.on)return 'offer';const done=st.k==='les'?ok2(st.l):q.n>=st.need;return done?'ready':'active'}
function talkQuest(n){const id=G.L.id,d=QDEF[id],q=qOfLand(id),st=qStep(id),state=qState(id);
 if(state==='none')return talk(d.ico,d.nm,['Благодаря ти за всичко! Днес нямам повече задачи. Ела пак утре!']);
 if(state==='offer'){const lines=q.st===0?[d.hi,`Намери ${d.n} ${d.itn} ${d.it}. Светят и се въртят из земята. Картата (M) ще ти помогне.`]:q.st===1?['Ти си {истински герой|истинска героиня}! Но чудовищата на Забравата плашат хората в селото.','Победи 3 от тях. Всеки верен отговор е заклинание!']:q.st===2?[`Чух, че в светилището наблизо има урок: „${st.l.n}“.`,'Научи го с ★★ и знанието ще върне цветовете на земята. Ще те наградя щедро!']:['Чудовищата пак се събраха край селото.','Победи 5 от тях днес и ще ти дам награда.'];
  return talk(d.ico,d.nm,lines,null,[['✅ Приемам!',()=>{q.on=1;q.n=0;save();snd('open');toast(`📜 Нов квест: ${st.txt}`,2600);questTick(true);goal(true)}],['По-късно']])}
 if(state==='active')return talk(d.ico,d.nm,[st.k==='les'?`Светилището на „${st.l.n}“ те чака. Следвай златния лъч!`:`Още малко! ${st.txt}: ${q.n} от ${st.need}.`]);
 /* ready: reward */
 const r=st.rew;talk(d.ico,d.nm,[q.st===0?'Ура! Всички части са тук! Ти си {най-добрият изследовател|най-добрата изследователка}!':q.st===1?'Селото отново е спокойно. Благодаря ти!':q.st===2?'Невероятно! Знанието светна отново. Гордея се с теб!':'Чудесна работа днес!',`Ето наградата ти: +${r} 🪙 и опит.`],()=>{
  if(st.daily)q.daily=today2();else q.st++;q.on=0;q.n=0;save();gain(40,r,n.g.o.position);play(G.me,'cheer',{once:true});snd('win');clearItems();questTick(true);goal(true)})}
function questEv(k){if(!G?.L)return;const id=G.L.id,q=qOfLand(id),st=qStep(id);if(!QDEF[id]||!st||!q.on||st.k!==k)return;if(q.n<st.need){q.n++;save();if(q.n>=st.need)toast(`✅ Квестът е готов! Върни се при ${QDEF[id].ico} ${QDEF[id].nm}.`,2600);questTick(true)}}
function clearItems(){const L=G?.L;if(L?.items){L.items.forEach(i=>L.group.remove(i.o));L.items=null}}
function spawnItems(L){const d=QDEF[L.id],q=qOfLand(L.id);L.items=[];if(!L.free)return;let r=(L.id.length*7919+(q.st+1)*104729)%2147483647||7;const rnd=()=>(r=r*16807%2147483647)/2147483647;
 for(let k=0,t=0;k<d.n-q.n&&t<400;t++){const a=rnd()*Math.PI*2,dd=20+rnd()*140,x=Math.cos(a)*dd,z=Math.sin(a)*dd;if(!L.free(x,z,3)||L.items.some(i=>Math.hypot(i.x-x,i.z-z)<18))continue;
  const o=new T.Group();const gem=new T.Mesh(new T.OctahedronGeometry(.55,0),new T.MeshStandardMaterial({color:d.itc,emissive:d.itc,emissiveIntensity:.6,roughness:.3}));gem.position.y=1.3;o.add(gem);const gl=glow(d.itc,3);gl.position.y=1.3;o.add(gl);const lb=label(d.it,null,'#fff');lb.position.y=2.6;lb.scale.multiplyScalar(.45);o.add(lb);
  o.position.set(x,L.H(x,z),z);L.group.add(o);L.items.push({o,gem,x,z});k++}}
function questTick(force){const L=G?.L;if(!L||!QDEF[L.id])return;const q=qOfLand(L.id),st=qStep(L.id),state=qState(L.id);
 const n=L.npcs.find(n=>n.act==='quest');if(n?.bang){n.bang.visible=state==='offer'||state==='ready';}
 const el=G.ui.querySelector('.gQ');if(el){const show=q.on&&st;el.hidden=!show;if(show)el.textContent=state==='ready'?`📜 Готово! Върни се при ${QDEF[L.id].nm}`:`📜 ${st.txt}${st.k==='les'?'':` · ${q.n}/${st.need}`}`}
 if(q.on&&st?.k==='get'&&state==='active'&&!L.items)spawnItems(L);
}
function itemsTick(){const L=G?.L;if(!L?.items)return;const p=G.me.o.position,t=performance.now()/1000;for(const i of [...L.items]){i.gem.rotation.y=t*2;i.gem.position.y=1.3+Math.sin(t*2+i.x)*.25;
  if(Math.hypot(p.x-i.x,p.z-i.z)<2.6){L.group.remove(i.o);L.items.splice(L.items.indexOf(i),1);snd('coin');floatAt(p.clone().add(new T.Vector3(0,2,0)),`+1 ${QDEF[L.id].it}`,'#bfe8ff');questEv('get')}}}

/* ---------- learning that lasts: daily review, test calendar, parent view ---------- */
const INT=[1,1,3,7,14,30];const addDays=(d,n)=>{const t=new Date(d+'T12:00:00');t.setDate(t.getDate()+n);return t.toISOString().slice(0,10)};
const daysTo=d=>Math.round((new Date(d+'T12:00:00')-new Date(today2()+'T12:00:00'))/864e5);
const srs=()=>{const g=ST().g2;return g.srs||(g.srs={})};
function srsLearn(k){const S=srs();if(!S[k])S[k]={b:1,due:addDays(today2(),1)}}
const testsSoon=()=>(ST().g2.tests||[]).filter(t=>daysTo(t.d)>=0&&daysTo(t.d)<=10).sort((a,b)=>a.d<b.d?-1:1);
function dueList(){const S=srs(),g=ST().g2,t=today2(),rd=g.revDay||{};const out=new Set();LESS().forEach(l=>{if(!ok2(l))return;const x=S[l.k];if(!x)srsLearn(l.k);if((S[l.k].due<=t)&&rd[l.k]!==t)out.add(l.k)});testsSoon().forEach(ts=>ts.keys.forEach(k=>{const l=LESS().find(x=>x.k===k);if(l&&ok2(l)&&rd[k]!==t)out.add(k)}));return [...out]}
async function spawnReview(L){if(!G||L!==G.L||L.id!=='hub'||L.rev)return;const due=dueList();if(!due.length)return;L.rev=await spawnMon(L,'skeleton_warrior',0,-48,{boss:1,s:2.1,nm:'Забравата',sub:`🧠 ${due.length} ${due.length===1?'урок':'урока'} за преговор`});L.rev.review=1;const gl=glow('#6b3cff',10);gl.position.y=2.6;L.rev.g.o.add(gl);goal(true)}
function reviewBattle(m){const due=dueList();if(!due.length){toast('🧠 Днес всичко е преговорено. Браво!');return}const qs=[];due.slice(0,6).forEach(k=>shuffle(qOf(k)).slice(0,due.length>3?1:2).forEach(q=>qs.push(q)));if(!qs.length){toast('Няма въпроси за преговор');return}
 const res={};m.st='battle';m.hp=m.max=qs.length;m.lv=tier()+2;
 battle({foe:m,qs:shuffle(qs),title:'🧠 Преговор: Забравата',soft:true,c:'#6b3cff',onAns:(q,r)=>{res[q.k]=(res[q.k]??true)&&r},end:(score,n)=>{const S=srs(),g=ST().g2,t=today2();g.revDay=g.revDay||{};let up=0,down=0;
  Object.entries(res).forEach(([k,ok])=>{const x=S[k]||(S[k]={b:1,due:t});if(ok){x.b=Math.min(5,x.b+1);up++}else{x.b=1;down++}x.due=addDays(t,INT[x.b]);g.revDay[k]=t});g.revN=(g.revN||0)+1;
  const tok=15+score*6;save();gain(score*6,tok,m.g.o.position);const won=score/n>=.6;setTimeout(()=>{remove(m);G.L.rev=null;spawnReview(G.L);goal(true)},1500);
  return {big:won?'🧠':'💪',h:won?'Забравата отстъпи!':'Забравата е силна днес',p:`${score} от ${n} верни. +${tok} 🪙 · ${up} ${up===1?'урок остава':'урока остават'} в паметта ти по-дълго${down?`, ${down} ще се върнат утре за още едно повторение`:''}. Колкото повече повтаряш през дни, толкова по-трайно помниш!`}}})}
function tickTime(){const g=ST().g2;if(document.hidden)return;g.time=g.time||{};const d=today2();g.time[d]=(g.time[d]||0)+.25;G.saveT=(G.saveT||0)+1;if(G.saveT%240===0)save()}
function testsTab(){const ts=(ST().g2.tests||[]).filter(t=>daysTo(t.d)>=0).sort((a,b)=>a.d<b.d?-1:1);const L=LESS();
 return `<p>Запиши кога има контролно или тест. Играта ще те води към тези уроци и всеки ден ще ги преговаряш със Забравата, докато дойде денят.</p>${ts.length?`<div class="gLes">${ts.map(t=>`<div><b>📅 ${esc(t.t)}</b> · ${daysTo(t.d)===0?'днес!':daysTo(t.d)===1?'утре':'след '+daysTo(t.d)+' дни'} (${t.d})<br><small>${t.keys.map(k=>{const l=L.find(x=>x.k===k);return l?`${ok2(l)?'🔮':'○'} ${esc(l.n)}`:''}).join(' · ')}</small> <button type="button" class="gB s" data-tdel="${t.id}" style="min-height:32px;padding:4px 10px;font-size:13px">Изтрий</button>${EX?EX.card(t):''}</div>`).join('')}</div>`:'<p style="opacity:.7">Няма записани контролни.</p>'}
 <h4>➕ Ново контролно</h4><div class="gTF"><input type="text" name="tt" placeholder="Например: Контролно по география" maxlength="40"><input type="date" name="td" min="${today2()}"><div class="gTL">${LANDS.filter(l=>landLes(l).length).map(ld=>`<b>${ld.i} ${esc(ld.n)}</b>${landLes(ld).map(l=>`<label><input type="checkbox" value="${l.k}"> ${esc(l.n)}</label>`).join('')}`).join('')}</div><button class="gB" type="button" data-tadd="1">📅 Запиши</button></div>`}
function parentTab(){const s=ST(),g=s.g2,L=LESS(),log=s.log||{},tm=g.time||{};let wk=0,days=0;for(let i=0;i<7;i++){const d=addDays(today2(),-i);if(tm[d]){wk+=tm[d];days++}}
 const rows=L.map(l=>{const x=log[l.k]||{},n=qOf(l.k).length||1,st=api().stars(l),sr=(g.srs||{})[l.k];const weak=x.times&&(st<2||(x.best||0)/n<.75||(sr&&sr.b===1&&x.times>1));return {l,x,st,sr,weak}});
 const weak=rows.filter(r=>r.weak);
 return `<p>Обобщение за родителя: какво е научено и какво трябва да се повтори.</p><div class="gItems"><div><i>⏱️</i>Игра тази седмица<small>${Math.round(wk/60)} мин. · ${days} ${days===1?'ден':'дни'}</small></div><div><i>🔮</i>Научени уроци<small>${rows.filter(r=>r.st>=2).length} от ${rows.length}</small></div><div><i>🧠</i>Преговори<small>${g.revN||0} пъти</small></div><div><i>📅</i>Контролни скоро<small>${testsSoon().length}</small></div></div>
 ${weak.length?`<h4>⚠️ За повторение</h4><div class="gLes">${weak.map(r=>`<div><b>${esc(r.l.n)}</b> · ${'★'.repeat(r.st)}${'☆'.repeat(3-r.st)} · най-добро ${r.x.best||0}/${qOf(r.l.k).length}</div>`).join('')}</div>`:''}
 <h4>📖 Всички уроци</h4><div class="gLes">${rows.map(r=>`<div style="opacity:${r.x.times?1:.55}"><b>${esc(r.l.n)}</b> · ${'★'.repeat(r.st)}${'☆'.repeat(3-r.st)} · ${r.x.times?`${r.x.times} опита, последно ${r.x.last||'?'}`:'още не е започнат'}${r.sr?` · следващ преговор ${r.sr.due}`:''}</div>`).join('')}</div>`}
/* ---------- friends ---------- */
function openFriends(){if(!G||G.busy)return;const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gBook" style="--c:#2f8f5b"></div>`;G.root.append(ov);const c=ov.querySelector('.gCard');snd('open');const fin=()=>{clearInterval(iv);ov.remove();G.busy=null},iv=setInterval(()=>{if(!ov.isConnected)clearInterval(iv);else if(PY&&PY.box()!==was)draw()},700);ov.addEventListener('click',e=>{if(e.target===ov)fin()});
 let was='';const draw=()=>{const on=others(),P=api().PROF||{},me=api().who?.();const onIds=new Set(on.map(p=>p.presence.atlas.who||''));
  c.innerHTML=`<div class="kk"><span>👥 Приятели</span><button class="gB s" type="button" data-hx="1">✕ Затвори</button></div>${was=PY?PY.box():''}<h4>🟢 Играят сега (${on.length})</h4>${on.length?`<div class="gLes">${on.map((p,i)=>{const a=p.presence.atlas,ld=land(a.land);return `<div><b>🟢 ${esc(String(a.n||'Приятел').slice(0,20))}</b>${a.lv?` · ниво ${a.lv}`:''} · ${ld?ld.i+' '+esc(ld.n):''} ${ld&&ld.id!==G.L.id?`<button type="button" class="gB" data-fgo="${ld.id}" style="min-height:32px;padding:4px 10px;font-size:13px">Отиди при него ›</button>`:'<small>· тук е с теб!</small>'}</div>`}).join('')}</div>`:'<p style="opacity:.7">Никой не играе в момента. Покани приятел да влезе в играта!</p>'}
  <h4>👤 Всички играчи</h4><div class="gItems">${Object.entries(P).filter(([k])=>k!==me).map(([k,v])=>`<div><i>${esc(v.i||'🙂')}</i>${esc(v.n||k)}<small>${on.some(p=>p.presence.atlas.n===v.n)?'🟢 играе':'⚪ не е тук'}</small><button type="button" class="gB s" data-fhome="${esc(k)}" style="min-height:28px;padding:2px 8px;font-size:12px;margin-top:4px">🏠 На гости</button><button type="button" class="gB s" data-fvil="${esc(k)}" style="min-height:28px;padding:2px 8px;font-size:12px;margin-top:4px">🏡 Селото</button></div>`).join('')||'<p style="opacity:.7">Още няма други играчи.</p>'}</div><div style="margin-top:12px"><button class="gB" type="button" data-finv="1">📨 Покани всички при мен</button></div>`};
 c.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.hx)return fin();{const r=PY?.press(d);if(r==='draw')return draw();if(r)return fin()}if(d.fgo){fin();await travel(d.fgo)}if(d.fvil){const pl=(window.nkPlayers?.()||[]).find(x=>x.w===d.fvil);if(!pl?.S?.g2?.bld?.length){toast('Това село още не е започнато.');return}fin();await travel('my_'+d.fvil);return}if(d.fhome){const pl=(window.nkPlayers?.()||[]).find(x=>x.w===d.fhome);if(!pl||!pl.S?.g2){toast('Къщата още не е готова: този играч не е играл Приключението.');return}fin();openHome(pl);return}if(d.finv){try{RM?.emit?.('g2inv',{land:G.L.id,n:api().prof?.()?.n||''});toast('📨 Поканата е изпратена!')}catch(e){}fin()}});
 G.busy={key:()=>{},esc:fin};prompt(null);draw()}
/* ---------- just-for-fun power move (no damage) ---------- */
function flexFx(o,sp){if(!G)return;const a=o.rotation.y,from=o.position.clone().add(new T.Vector3(0,1.6,0)),to=from.clone().add(new T.Vector3(Math.sin(a)*9,1.2,Math.cos(a)*9));const orb=glow(sp.c||'#ffd65a',1.4),ic=emo(sp.i||'✨',1.2);orb.add(ic);orb.position.copy(from);fly(orb,from,to,520,1.2,()=>{boom(orb.position,sp.c||'#ffd65a',1.3);G.scene.remove(orb)})}
function flex(k){if(!G||G.busy||!G.me)return;const now=performance.now();if(now-(G.flexT||0)<1200)return;G.flexT=now;const sp=spellsOwned()[Math.floor(Math.random()*spellsOwned().length)]||SPELLS[0];if(!k){play(G.me,'cast',{once:true,ts:1.2});snd('cast')}setTimeout(()=>flexFx(G.me.o,sp),k?60:260);try{RM?.emit?.('g2flex',{land:G.L.id,sp:sp.id})}catch(e){}}
function gotFlex(e){if(!G?.L||e.sameTab||e?.data?.land!==G.L.id)return;const o=G.others?.get(e.peer);if(!o?.r)return;play(o.r,'cast',{once:true,ts:1.2});const sp=findSp(e.data.sp)||SPELLS[0];setTimeout(()=>flexFx(o.r.o,sp),260)}
/* ---------- fighting together: up to 4 players, everybody answers at the same time (nikol-team.js) ---------- */
const myKey=()=>RM?.peers?.().find(p=>p.sameTab)?.peer||null;
const myN=()=>String(api().prof?.()?.n||'Герой').slice(0,20);
const cpEmit=d=>{try{RM?.emit?.('g2f',d)?.catch?.(()=>{})}catch(e){}};
function coopStart(o){if(o.soft||!RM)return null;const me=myKey();if(!me)return null;if(o.guest)return {fid:o.guest.fid,host:false,me,party:[]};return {fid:Math.random().toString(36).slice(2,10),host:true,me,party:[{k:me,n:myN()}]}}
function gotFight(e){if(e.sameTab)return;const d=Object.assign({},e.data||{});if(d.t==='join'||d.t==='ans'||d.t==='leave'||d.t==='me')d.k=e.peer;
 if(G){G.fights=G.fights||new Map();if(d.t==='st'){const had=G.fights.get(d.fid);G.fights.set(d.fid,{...d,host:e.peer,t:Date.now()});const py=PY?.fight(d,e.peer);if(!py&&!had&&G.L&&d.land===G.L.id&&!G.coop)toast(`⚔️ ${esc(String(d.n||'Приятел'))} се бие с ${esc(String(d.nm||'чудовище'))}! Виж светещия кръг и влез в него, за да помогнеш.`,3600)}if(d.t==='end'){PY?.over(d.fid);G.fights.delete(d.fid);ghostFights()}if(!(G.coop&&G.coop.fid===d.fid)){if(d.t==='ans'){if(d.sp||!d.right)ghostFx(d)}else if(d.t==='st'&&Array.isArray(d.ev)){/* the strikes of the one who leads the fight come with the news */const h=G.ghosts?.get(d.fid);if(h){const n=h.sq;for(const v of d.ev)if(n!=null&&+v.i>n){if(v.t==='hit')ghostFx({...v,right:1,fid:d.fid});else if(v.t==='atk'||v.t==='fail')ghostFx({t:'mon',fid:d.fid})}h.sq=d.ev.reduce((a,v)=>Math.max(a,+v.i||0),n||0)}}}if(d.t==='st'&&d.land===G.L?.id)G.coop?.merge?.(d)}
 if(d.t==='call'&&G&&!G.coop)callCard(d);
 G?.coop?.on?.(d)}
/* a friend calls for help in a fight */
function callCard(d){if(!G?.root)return;G.root.querySelector('.gCallIn')?.remove();const c=document.createElement('div');c.className='gCallIn';const ln=d.land&&G.L&&d.land!==G.L.id?land(d.land):null;
 c.innerHTML=`<b>⚔️ ${esc(String(d.n||'Приятел').slice(0,24))} те вика на помощ!</b><span>Бие се с ${esc(String(d.nm||'чудовище').slice(0,30))}${ln?' в '+esc(ln.n||'друга земя'):''}.</span><div><button class="gB" type="button" data-cj="1">⚔️ Помогни</button><button class="gB s" type="button" data-cn="1">По-късно</button></div>`;
 G.root.append(c);snd('ok');const t=setTimeout(()=>c.remove(),25000);
 c.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();clearTimeout(t);c.remove();if(b.dataset.cj){if(G.busy){toast('Първо довърши това, което правиш.');return}await joinFight(d.fid)}})}
const openFight=peer=>{const F=G?.fights;if(!F)return null;for(const f of F.values())if(f.host===peer&&Date.now()-f.t<100000)return f;return null};
function ghostFights(){if(!G?.L)return;const gh=G.ghosts=G.ghosts||new Map(),now=Date.now(),F=G.fights||new Map();
 for(const [fid,h] of gh){const f=F.get(fid);if(!f||h.L!==G.L||G.coop?.fid===fid||now-(f.t||0)>15000||f.land!==G.L.id){h.L.group.remove(h.g);if(h.r&&!h.own)h.L.group.remove(h.r.o);gh.delete(fid)}}
 for(const [fid,f] of F){if(f.land!==G.L.id||now-(f.t||0)>15000||G.coop?.fid===fid)continue;let h=gh.get(fid);const x=+f.x||0,z=+f.z||0,ax=+f.ax||0,wn=f.boss?9.5:6.5,cx=x+Math.sin(ax)*wn/2,cz=z+Math.cos(ax)*wn/2;
  if(!h){const R=wn/2+4.2;h={L:G.L,g:new T.Group()};gh.set(fid,h);const pl=new T.Mesh(new T.PlaneGeometry(R*2,R*2),new T.MeshBasicMaterial({map:circMap(f.boss?'#ff4d6d':'#7b4cc9'),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));pl.rotation.x=-Math.PI/2;pl.position.y=.25;h.ring=pl;h.g.add(pl);const gw=glow('#b69cff',R*2.2);gw.material.opacity=.3;gw.position.y=.3;h.g.add(gw);const pil=new T.Mesh(new T.CylinderGeometry(R,R,5,32,1,true),AB('#b69cff',{opacity:.1}));pil.position.y=2.5;h.g.add(pil);h.g.position.set(cx,G.L.H(cx,cz),cz);G.L.group.add(h.g);
   if(f.gi&&G.L.giant){h.r=G.L.giant.g;h.own=1}else if(f.boss&&G.L.ld.cave&&G.L.boss){h.r=G.L.boss.g;h.own=1}else getRig(f.type||'skeleton_warrior').then(r=>{if(!G||gh.get(fid)!==h)return;h.r=r;r.o.scale.setScalar(Math.max(.5,Math.min(3,+f.s||1)));r.o.position.set(x,G.L.H(x,z),z);r.o.rotation.y=ax;h.L.group.add(r.o);play(r,'idle')}).catch(()=>{})}
  const pc=(f.party||[]).length||1,key=`${f.n}|${Math.ceil(+f.hp||0)}|${f.max}|${pc}`;if(h.key!==key){h.key=key;if(h.lb)h.g.remove(h.lb);h.lb=label(`⚔️ ${String(f.n||'Приятел').slice(0,16)} се бие!`,`${String(f.nm||'Чудовище').slice(0,18)} ❤️ ${Math.max(0,Math.ceil(+f.hp||0))}/${+f.max||0} · ${pc<4?'влез в кръга':'отборът е пълен'}`,'#ffd27a');h.lb.position.y=6;h.lb.scale.multiplyScalar(.9);h.g.add(h.lb)}}}
function ghostTick(dt){G?.budR?.mx?.update(dt);const gh=G?.ghosts;if(!gh)return;for(const h of gh.values()){if(h.ring)h.ring.rotation.z+=dt*.4;if(!h.own)h.r?.mx?.update(dt)}}
function ghostFx(d){const h=G?.ghosts?.get(d.fid);if(!h?.r)return;const m={g:h.r,s:h.r.o.scale.x},o2=G.others?.get(d.k),from=o2?.r?.o||h.g;
 if(d.t==='mon'){play(h.r,'cast',{once:true});return}
 if(d.right){const sp=findSp(d.sp)||SPELLS[0];if(o2?.r)play(o2.r,'cast',{once:true,ts:1.2});setTimeout(()=>{if(!G||!h.r)return;sigFx(sp,from,m);setTimeout(()=>{if(!G||!h.r)return;play(h.r,'hit',{once:true});const p=h.r.o.position.clone().add(new T.Vector3(0,1.6*(m.s||1),0));boom(p,sp.c,1);floatAt(p,`-${Math.max(1,+d.dmg||1)} ${sp.i}`,sp.c,'big')},500)},250)}
 else{play(h.r,'cast',{once:true});if(o2?.r){monSpell(h.mm=h.mm||{g:h.r,s:h.r.o.scale.x,type:G.fights?.get(d.fid)?.type},o2.r.o);}if(o2?.r)setTimeout(()=>{if(o2?.r)play(o2.r,'hit',{once:true})},420)}}
/* who left a friend's fight is not pulled back in at once */
const noPull=fid=>{if(G)(G.ajT=G.ajT||{})[fid]=Date.now()+60000};
function autoJoin(){if(!G?.L||G.busy||G.battleCam||G.coop||!G.fights)return;const p=G.me.o.position,now=Date.now();for(const [fid,f] of G.fights){if(f.land!==G.L.id||(f.party||[]).length>=4||now-(f.t||0)>20000)continue;if((G.ajT?.[fid]||0)>now)continue;const ax=+f.ax||0,wn=f.boss?9.5:6.5,cx=(+f.x||0)+Math.sin(ax)*wn/2,cz=(+f.z||0)+Math.cos(ax)*wn/2;if(Math.hypot(p.x-cx,p.z-cz)<wn/2+4){(G.ajT=G.ajT||{})[fid]=now+60000;toast(`⚔️ Влизаш в битката на ${esc(String(f.n||'приятел'))}!`,2200);joinFight(fid);return}}}
async function joinFight(fid){const f=G?.fights?.get(fid);if(!f||G.busy||G.battleCam)return;if((f.party||[]).length>=4){toast('Битката е пълна: най-много 4 героя.');return}
 if(f.v!==TE.V){toast('Приятелят ти играе със стара версия. Нека опресни страницата.',3600);return}
 let free=holdBusy();/* the monster takes a moment to load: until then nobody else may attack */
 if(f.land!==G.L.id){try{await travel(f.land)}catch(e){free();return}free();if(!G||G.L.id!==f.land||G.battleCam)return;free=holdBusy()}const L=G.L;
 const x=+f.x||0,z=+f.z||0;G.me.o.position.set(x+3,G.L.H(x+3,z+3),z+3);
 const cave=!!(f.boss&&G.L.ld.cave&&G.L.boss&&G.L.boss.st!=='dead');
 const gi=!!(f.gi&&G.L.giant);let m;try{m=gi?G.L.giant:cave?G.L.boss:await spawnMon(L,f.type||'skeleton_warrior',x,z,{plain:1,boss:!!f.boss,s:Math.max(.5,Math.min(3,+f.s||1))})}catch(e){free();return}if(!G||G.L!==L){free();return}if(!G.fights.has(fid)){if(!gi&&!cave)remove(m);free();toast('Битката вече свърши.');return}if(gi){}else if(cave){m.g.o.position.set(x,G.L.H(x,z),z)}else m.coop=1;m.nm=String(f.nm||'Чудовище');m.hp=+f.hp||5;m.max=+f.max||m.hp;m.lv=+f.lv||1;m.dmg=+f.dmg||1;m.st='battle';m.boss=!!f.boss;
 const qs=qpool(gi?null:subOf(G.L.ld),40);
 battle({foe:m,qs,title:'🤝 '+m.nm,boss:!!f.boss,c:G.L.ld.c,guest:{fid,ax:f.ax,i:(f.party||[]).length},onAns:gi?(q,r)=>{if(r)GI.add()}:null,end:gi?GI.end(G.L,m):(score,n,won)=>{if(!won){if(cave)m.st='guard';return null}if(cave)return caveWin(m,n?score/n:.5);const t=10+tier()*2+(f.boss?30:0)+winC();questEv('kill');gain(15,t,m.g.o.position);return {big:'🤝',h:'Победа заедно!',p:`Отборът победи ${m.nm}. +${t} 🪙 · ${score} верни отговора от теб.`}}});free()}
/* dungeon questions: every lesson of this land, the ones you missed first, and from level 2 also other lands */
const qk=q=>q.k+'|'+String(q.q).slice(0,40);
function dngPool(ld,dl){if(ld.pagoda){const miss=ST().g2.miss||{},all=qOf(ld.pagoda);return shuffle(all.filter(q=>miss[qk(q)]>0)).concat(shuffle(all),shuffle(all),shuffle(all),shuffle(all)).slice(0,60)}const sub=subOf(ld),log=api().S().log||{},L=LESS().filter(l=>l.s===sub),seen=L.filter(l=>log[l.k]),use=seen.length?seen:L,miss=ST().g2.miss||{};
 const all=use.flatMap(l=>qOf(l.k)),hard=shuffle(all.filter(q=>miss[qk(q)]>0)),rest=all.filter(q=>!(miss[qk(q)]>0));
 const ot=dl>=1?shuffle(LESS().filter(l=>l.s!==sub&&log[l.k]).flatMap(l=>qOf(l.k))).slice(0,6*dl):[];
 return hard.slice(0,12).concat(shuffle(rest.concat(ot))).slice(0,60)}
function onlineBar(){if(!G?.root)return;let bar=G.root.querySelector('.gOnl');
 if(!bar){bar=document.createElement('div');bar.className='gOnl';G.root.append(bar);bar.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.ot){G.onlOpen=!G.onlOpen;bar.dataset.h='';onlineBar();return}if(b.dataset.op){openFriends();return}if(b.dataset.og)await goPeer(b.dataset.og);if(b.dataset.oj)await joinFight(b.dataset.oj);if(b.dataset.od)AR.ask(b.dataset.od)})}
 const on=others().sort((a,b)=>(PY?.has(b.peer)?1:0)-(PY?.has(a.peer)?1:0));const rows=on.map(p=>{const a=p.presence.atlas,ld=land(a.land),same=G.L&&a.land===G.L.id;return `<div class="r ${PY?.has(p.peer)?'in':''}"><span>${PY?.badge(p.peer)||'🟢 '}<b>${esc(String(a.i||''))} ${esc(String(a.n||'Приятел').slice(0,18))}</b><small>ниво ${+a.lv||1} · ${same?'до теб':ld?ld.i+' '+esc(ld.n):'в менюто'}</small></span>${(()=>{const f=openFight(p.peer);return f&&(f.party||[]).length<4&&!G.coop?`<button type="button" class="f" data-oj="${esc(f.fid)}">⚔️ Помогни</button>`:ld?`<button type="button" data-og="${esc(p.peer)}">${same?'✨ Намери':'🌀 Иди при'}</button>`:''})()}${a.ar&&!G.battleCam?`<button type="button" class="d" data-od="${esc(p.peer)}" title="Покани на дуел в Арената">🏟️ Дуел</button>`:''}</div>`}).join('');
 const html=`<button type="button" class="h" data-ot="1">🟢 Онлайн: <b>${on.length}</b> ${on.length?(G.onlOpen===false?'▸':'▾'):''}</button>${on.length&&G.onlOpen!==false?rows+(PY?`<button type="button" class="py" data-op="1">${PY.line()}</button>`:''):on.length?'':'<div class="r"><small>Никой друг не играе сега</small></div>'}`;
 bar.classList.toggle('none',!on.length);
 if(bar.dataset.h!==html){bar.dataset.h=html;bar.innerHTML=html}}
async function goPeer(peer){const p=others().find(x=>x.peer===peer);if(!p||G.busy)return;let a=p.presence.atlas;if(!land(a.land))return;if(a.land!==G.L.id){await travel(a.land);a=(others().find(x=>x.peer===peer)||p).presence.atlas}
 if(a.land!==G.L.id)return;const x=(+a.x||0)+2,z=(+a.z||0)+2;G.me.o.position.set(x,G.L.H(x,z),z);snd('open');toast(`✨ Ти си до ${esc(String(a.n||'приятел').slice(0,24))}!`)}
function friendsBtn(){const b=G?.ui?.querySelector('.gFr');if(!b)return;const n=others().length;b.querySelector('em').textContent=n||'';b.classList.toggle('on',n>0)}

/* ---------- shop, potions, pets ---------- */
const POTS=[{id:'hp',n:'Лековита отвара',i:'🧪',p:25,d:'В битка: +3 ❤️. Натисни я горе в битката.'},{id:'ward',n:'Амулет на втория шанс',i:'🧿',p:30,d:'В битка: следващият грешен отговор не те наранява.'}];
const PETS=[{id:'cat',n:'Котето Мъркан',i:'🐱',p:80,need:1},{id:'owl',n:'Совата Мъдра',i:'🦉',p:120,need:1},{id:'fox',n:'Лисицата Искра',i:'🦊',p:160,need:2},{id:'panda',n:'Пандата Бамбук',i:'🐼',p:220,need:4},{id:'dragon',n:'Драконче Жаро',i:'🐲',p:320,need:6},{id:'unicorn',n:'Еднорогът Звездан',i:'🦄',p:450,need:9}];
const allRunes=()=>LANDS.filter(l=>l.sub).reduce((a,l)=>a+runesOf(l),0);
const inv=()=>{const g=ST().g2;return g.inv||(g.inv={hp:0,ward:0})};
function openShop(){if(!G)return;G.busy=null;const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gBook gStall" style="--c:#e0782a"></div>`;G.root.append(ov);const c=ov.querySelector('.gCard');snd('open');let tab='pot';
 const fin=()=>{ov.remove();G.busy=null;hud()};ov.addEventListener('click',e=>{if(e.target===ov)fin()});
 const draw=()=>{const s=ST(),g=s.g2,I=inv(),R=allRunes();let body='';
  if(tab==='pot')body=`<p>Отварите ти помагат в трудни битки. Носиш ги в чантата.</p><div class="gShop">${POTS.map(x=>`<button type="button" data-bp="${x.id}">${itImg('p:'+x.id,'shp')}<b>${esc(x.n)}</b><small>${esc(x.d)}</small><em>🪙 ${x.p} · имаш ${I[x.id]||0}</em></button>`).join('')}</div>`;
  else if(tab==='mnt')body=`<p>Летящото возило те носи по-бързо през големите земи. Отключва се с руни (имаш 🔮 ${R}).</p><div class="gShop">${MOUNTS.map(x=>{const own=(g.mounts||{})[x.id],lk=R<x.need;return `<button type="button" data-bmnt="${x.id}" class="tb-${TR.ch('m:'+x.id)} ${g.mount===x.id?'on':''}" ${lk?'disabled':''}>${itImg('m:'+x.id,'shp')}<b>${esc(x.n)}</b>${TR.tag('m:'+x.id)}<small>${esc(x.d)} · ×${x.sp} скорост</small><em>${g.mount===x.id?'✓ Яздиш го':own?'Качи се':lk?`🔒 ${x.need} ${x.need===1?'руна':'руни'}`:'🪙 '+x.p}</em></button>`}).join('')}</div>`;
  else body=`<p>Любимецът е истинско животинче. Идва като бебе и расте с всеки твой верен отговор, а после научава трик и ти носи монети от всяка победа. По-редките носят повече и се отключват с руни (имаш 🔮 ${R}).</p><div class="gShop">${PETS.map(x=>{const own=(g.pets||{})[x.id],lk=R<x.need;return `<button type="button" data-bpet="${x.id}" class="tb-${TR.ch('pet:'+x.id)} ${g.pet===x.id?'on':''}" ${lk?'disabled':''}>${UI.pic('pet',x.id)}<b>${esc(x.n)}</b>${TR.tag('pet:'+x.id)}<small>+${TR.petC(x.id)} 🪙 от победа · ${PT.P[x.id].tr}</small><em>${g.pet===x.id?'✓ С теб е':own?'Вземи с теб':lk?`🔒 ${x.need} ${x.need===1?'руна':'руни'}`:'🪙 '+x.p}</em></button>`}).join('')}</div>`;
  c.innerHTML=`<div class="kk"><span>🛒 Магазинът на Ива · 🪙 ${s.tok}</span><button class="gB s" type="button" data-hx="1">✕ Затвори</button></div><div class="tabs">${[['pot','🧪 Отвари'],['pet','🐾 Любимци'],['mnt','☁️ Возила']].map(([k,n])=>`<button type="button" data-st="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div>${body}<p style="font-size:14px;opacity:.75;margin-top:10px">⚔️ Оръжия и броня продава Ковачът Митко.</p>`};
 c.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,s=ST(),g=s.g2;if(d.hx)return fin();if(d.st){tab=d.st;draw();return}
  if(d.bp){const x=POTS.find(p=>p.id===d.bp);if(s.tok<x.p){toast(`Трябват ти още ${x.p-s.tok} 🪙`);return}s.tok-=x.p;inv()[x.id]=(inv()[x.id]||0)+1;save();snd('coin');toast(`${x.i} Купи: ${x.n}`);draw()}
  if(d.bmnt){const x=MOUNTS.find(p=>p.id===d.bmnt);g.mounts=g.mounts||{};if(!g.mounts[x.id]){if(s.tok<x.p){toast(`Трябват ти още ${x.p-s.tok} 🪙`);return}s.tok-=x.p;g.mounts[x.id]=1;g.mount=x.id;snd('win')}else g.mount=g.mount===x.id?null:x.id;save();mountSet();draw()}
  if(d.bpet){const x=PETS.find(p=>p.id===d.bpet);g.pets=g.pets||{};if(!g.pets[x.id]){if(s.tok<x.p){toast(`Трябват ти още ${x.p-s.tok} 🪙`);return}s.tok-=x.p;g.pets[x.id]=1;snd('win')}g.pet=g.pet===x.id&&g.pets[x.id]&&!d.fresh?null:x.id;save();petSet();draw()}});
 G.busy={key:()=>{},esc:fin};prompt(null);draw()}
function petSet(){if(!G)return;if(G.pet){G.scene.remove(G.pet);G.pet=null}const id=ST().g2.pet;const x=PETS.find(p=>p.id===id);if(!x)return;G.pet=PT.make(PT.wire());if(G.pet)G.scene.add(G.pet)}
function petTick(dt){if(!G?.L)return;PT.tick(dt);GI.tick(G.L,dt);if(G.pet)LF.petStep(G.pet,G.me.o,G.L.H,dt,G.busy);for(const o of G.others?.values()||[]){const id=o.a?.pt||null;if(o.ptId!==id){if(o.pet)G.scene.remove(o.pet);if(o.mo)G.scene.remove(o.mo);o.pet=id?PT.make(id):null;o.ptId=id;if(o.pet)G.scene.add(o.pet)}if(o.pet&&o.r){LF.petStep(o.pet,o.r.o,G.L.H,dt);PT.spin(o.pet,dt)}}}

/* ---------- every land has its own activity and its own air ---------- */
const ACT={
 geo:{n:'Компасна експедиция',i:'🚩',kind:'q',it:'🚩',k:5,txt:'Намери флаговете на откривателя и отговори на въпроса при всеки'},
 nature:{n:'Цветята на гората',i:'🌸',kind:'q',it:'🌸',k:5,txt:'Намери вълшебните цветя. Всяко пита нещо за природата'},
 bel:{n:'Изгубените букви',i:'🔤',kind:'word',word:'ПРИКАЗКА',txt:'Събери буквите и подреди изгубената дума'},
 math:{n:'Числовите камъни',i:'🔢',kind:'order',nums:[3,8,12,17,21,30],txt:'Стъпи на камъните от най-малкото към най-голямото число'},
 hist:{n:'Древните монети',i:'🪙',kind:'q',it:'🏺',k:5,txt:'Намери древните амфори'},
 eng:{n:'Word hunt',i:'💬',kind:'q',it:'💬',k:5,txt:'Find the talking bubbles'}};
const AMB={hub:['✨','🕊️'],geo:['🕊️','🧭','☁️'],nature:['🦋','🐝','🍃','🌼'],bel:['🪶','📜','✒️','🔤'],math:['➕','✖️','➗','7','3','π'],hist:['🏺','🪶'],eng:['💬','🔤']};
const actSt=id=>{const g=ST().g2;g.act=g.act||{};let a=g.act[id];if(!a||a.d!==today2())a=g.act[id]={d:today2(),got:[],done:0};return a};
function spawnAct(L){if(L.actG){L.group.remove(L.actG)}L.actS=[];L.amb=[];const ld=L.ld,A=ACT[ld.sub];
 const am=AMB[ld.sub||(ld.cave?'':'hub')]||[];for(let i=0;i<(am.length?18:0);i++){const sp=emo(am[i%am.length],1+Math.random()*.8);sp.material.opacity=.85;sp.userData={a:Math.random()*6,r:10+Math.random()*24,h:2+Math.random()*7,v:.2+Math.random()*.4};G.scene.add(sp);L.amb.push(sp)}
 if(!A||!L.free||ld.cave||!landLes(ld).length||runesOf(ld)<1)return;const st=actSt(L.id);const g=new T.Group();L.actG=g;L.group.add(g);
 let r=(L.id.charCodeAt(0)*91+L.id.length*7)%2147483647||5;const rnd=()=>(r=r*16807%2147483647)/2147483647;
 const items=A.kind==='word'?[...A.word].map((ch,i)=>({ch,id:i})):A.kind==='order'?A.nums.map((n,i)=>({ch:String(n),id:i})):Array.from({length:A.k},(_,i)=>({ch:A.it,id:i}));
 const pts=[];for(let t=0;pts.length<items.length&&t<800;t++){const a=rnd()*Math.PI*2,d=(A.kind==='order'?18:30)+rnd()*(A.kind==='order'?30:160),x=Math.cos(a)*d,z=Math.sin(a)*d;if(!L.free(x,z,3)||pts.some(p=>Math.hypot(p.x-x,p.z-z)<(A.kind==='order'?9:22)))continue;pts.push({x,z})}
 items.forEach((it,i)=>{const p=pts[i];if(!p||st.got.includes(it.id))return;const o=new T.Group();
  if(A.kind==='order'){const stn=new T.Mesh(new T.CylinderGeometry(1.6,1.9,.5,10),new T.MeshStandardMaterial({color:0x8d86a6,roughness:.8}));stn.position.y=.25;stn.receiveShadow=true;o.add(stn)}
  const sp=emo(it.ch,A.kind==='q'?2.2:2.6);sp.position.y=A.kind==='order'?1.8:1.6;o.add(sp);const gl=glow(ld.c,3);gl.position.y=1.5;o.add(gl);
  o.position.set(p.x,L.H(p.x,p.z),p.z);g.add(o);L.actS.push({o,sp,x:p.x,z:p.z,...it})})}
function actTick(dt){const L=G?.L;if(!L)return;const t=performance.now()/1000,me=G.me.o.position;
 (L.amb||[]).forEach(sp=>{const u=sp.userData;u.a+=dt*u.v*.3;sp.position.set(me.x+Math.cos(u.a)*u.r,(L.H?L.H(me.x,me.z):0)+u.h+Math.sin(t+u.r)*.6,me.z+Math.sin(u.a)*u.r);sp.material.opacity=Math.max(0,Math.min(.85,(sp.position.distanceTo(G.cam.position)-6)/8))});
 if(!L.actS?.length||G.busy)return;const A=ACT[L.ld.sub];
 for(const a of L.actS){a.sp.position.y=(A.kind==='order'?1.8:1.6)+Math.sin(t*2+a.x)*.2;if(Math.hypot(me.x-a.x,me.z-a.z)<2.6){actHit(a);break}}}
function actClaim(a){const L=G.L,A=ACT[L.ld.sub],st=actSt(L.id);st.got.push(a.id);L.actS.splice(L.actS.indexOf(a),1);a.o.parent?.remove(a.o);snd('coin');gain(4,2,G.me.o.position.clone().add(new T.Vector3(0,2,0)));
 const tot=A.kind==='word'?A.word.length:A.kind==='order'?A.nums.length:A.k;
 if(st.got.length>=tot&&!st.done){st.done=1;ST().g2.actN=(ST().g2.actN||0)+1;save();setTimeout(()=>{gain(25,45,G.me.o.position);snd('win');play(G.me,'cheer',{once:true});toast(`${A.i} ${A.n}: готово! +45 🪙${A.kind==='word'?` · Думата е „${A.word}“`:''}<div style="font-size:14px;font-weight:600">Утре ще има нова.</div>`,4000)},500)}else save();actHud()}
function actHit(a){const L=G.L,A=ACT[L.ld.sub],st=actSt(L.id);
 if(A.kind==='order'){const next=A.nums.find((n,i)=>!st.got.includes(i));if(Number(a.ch)!==next){if(!a.warn||performance.now()-a.warn>2500){a.warn=performance.now();snd('no');toast(`🔢 Първо намери камъка с по-малко число! Търси ${next}.`)}return}actClaim(a);return}
 if(A.kind==='word'){actClaim(a);const w=[...A.word].map((ch,i)=>st.got.includes(i)?ch:'_').join(' ');toast(`🔤 ${w}`);return}
 const q=qpool(L.ld.sub,8)[0];if(!q){actClaim(a);return}G.move=null;const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard" style="--c:${L.ld.c}"><div class="kk"><span>${A.i} ${esc(A.n)}</span><span></span></div><div class="qW"></div><div class="nx" style="text-align:right;margin-top:8px"></div></div>`;G.root.append(ov);
 const fin=()=>{ov.remove();G.busy=null};G.busy={key:k=>qh?.key(k),esc:()=>{fin();G.me.o.position.x+=3}};prompt(null);
 const qh=qCard(q,ov.querySelector('.qW'),right=>{const nx=ov.querySelector('.nx');nx.innerHTML=`<button class="gB" type="button">${right?'Взимам го ✓':'Разбрах, ще опитам пак'}</button>`;nx.firstChild.onclick=()=>{fin();if(right)actClaim(a);else G.me.o.position.x+=3};snd(right?'coin':'no')},L.ld.c)}
function actHud(){const el=G?.ui?.querySelector('.gA');if(!el)return;const L=G.L,A=ACT[L?.ld?.sub];if(!A||!L.actG){el.hidden=true;return}const st=actSt(L.id),tot=A.kind==='word'?A.word.length:A.kind==='order'?A.nums.length:A.k;el.hidden=false;
 el.textContent=st.done?`${A.i} ${A.n}: готово за днес ✓`:A.kind==='word'?`${A.i} ${A.n}: ${[...A.word].map((ch,i)=>st.got.includes(i)?ch:'_').join('')}`:`${A.i} ${A.n}: ${st.got.length}/${tot} · ${A.txt}`}

/* ---------- mounts, badges, daily gift, music ---------- */
const MOUNTS=[{id:'cloud',n:'Летящо облаче',i:'☁️',p:150,need:1,sp:1.45,d:'Меко бяло облаче, което те носи над тревата.'},{id:'carpet',n:'Вълшебен килим',i:'🧶',p:260,need:3,sp:1.65,d:'Червен килим със златен ръб. Лети бързо!'},{id:'star',n:'Звезден диск',i:'🌟',p:420,need:6,sp:1.9,d:'Светещ звезден диск. Най-бързият.'}];
/* personal cars: each belongs to one player only. The first one is also the car in the village; in a race the owner picks any of theirs */
const CARSOF={pfbb4f287c9:['gt'],krisg:['hatch','silver','royal'],pf044731716:['fast','shadow','rosso']},carId=id=>window.nkCars?.CARS[id]?id:null,myCars=()=>CARSOF[api().who()]||[],myCar=()=>myCars()[0]||null;
function garage(){for(let i=MOUNTS.length-1;i>=0;i--)if(MOUNTS[i].car)MOUNTS.splice(i,1);const id=myCar(),g=ST().g2;if(!id){if(carId(g.mount))g.mount=null;return}const c=window.nkCars.CARS[id];MOUNTS.unshift({id,car:1,n:c.n,i:c.i,d:c.d,p:0,need:0,sp:2.3});g.mounts=g.mounts||{};if(!g.mounts[id]){g.mounts[id]=1;g.mount=id;save();setTimeout(()=>{if(G)toast(`<div style="font-size:22px">${c.i} Имаш собствена кола: ${esc(c.n)}!</div><div style="font-size:14px;font-weight:600">Карай като обикновено движение. С бутона 🚗 (или R) се качваш и слизаш.</div>`,7000)},9000)}}
const driving=()=>!!G?.mountO?.userData.car&&!G.battleCam&&!G.room&&!G.L?.ld.cave;
function carKey(){const id=myCar(),g=ST().g2;if(!id||!G||G.busy)return;if(G.L.ld.cave){toast('🚗 Тук няма път за кола. Навън пак ще я караш.');return}g.mount=g.mount===id?null:id;save();mountSet();snd(g.mount?'open':'step');toast(g.mount?'🚗 Караш! Напред е газ, назад е спирачка.':'🚶 Слезе от колата.',1800)}
function carBtn(){const b=G?.ui?.querySelector('.gCar');if(b){b.hidden=!myCar();b.classList.toggle('on',!!carId(ST().g2.mount))}}
/* gas, brake, steering */
function drive(dt,f,r){const C=G.mountO.userData.car.C,me=G.me.o;let v=G.carV||0;if(G.move&&!f&&!r){const dx=G.move.x-me.position.x,dz=G.move.z-me.position.z,d=Math.hypot(dx,dz),t=G.move.then,stop=t?(t.kind==='mon'?4:t.kind==='portal'?1.5:4.5):2;if(d<stop){G.move=null;G.carV=v*.3;if(t)interact(t);return}let q=Math.atan2(dx,dz)-me.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));r=clamp(-q*2,-1,1);f=Math.abs(q)>1.2?.35:v>d*1.3?-.4:.8}
 if(f>.05)v+=(v<0?34:C.acc*(1-v/C.max*.7))*f*dt;else if(f<-.05)v+=(v>0?38:9)*f*dt;else v-=Math.sign(v)*Math.min(Math.abs(v),7*dt);v=clamp(v,-7,C.max);G.carV=v;G.carS=r;const g=clamp(v/7,-1,1)*(1-Math.max(0,Math.abs(v)-10)/40);me.rotation.y-=r*g*dt*2.1}
function mountMesh(id){if(carId(id))return window.nkCars.init(T,G.R).build(id);const o=new T.Group();
 if(id==='cloud'){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,emissive:0xbfd8ff,emissiveIntensity:.25});[[0,0,0,.9],[.8,0,.2,.7],[-.8,0,-.1,.7],[.2,.1,.8,.6],[-.2,.05,-.8,.65],[.5,.25,-.4,.55]].forEach(([x,y,z,r])=>{const b=new T.Mesh(new T.SphereGeometry(r,12,10),m);b.position.set(x,y,z);b.scale.y=.6;o.add(b)})}
 else if(id==='carpet'){const b=new T.Mesh(new T.BoxGeometry(1.9,.07,2.7),new T.MeshStandardMaterial({color:0xffc83a,roughness:.6}));o.add(b);const t=new T.Mesh(new T.BoxGeometry(1.6,.09,2.4),new T.MeshStandardMaterial({color:0xc4233a,roughness:.7}));o.add(t);const d=new T.Mesh(new T.BoxGeometry(.7,.1,.7),new T.MeshStandardMaterial({color:0x2a3fbf}));d.rotation.y=Math.PI/4;o.add(d)}
 else{const d=new T.Mesh(new T.CylinderGeometry(1.35,1.1,.18,24),new T.MeshStandardMaterial({color:0xffe27a,emissive:0xffb800,emissiveIntensity:.7,metalness:.3,roughness:.3}));o.add(d);const g=glow(0xffd34d,4.5);g.position.y=-.1;o.add(g)}
 o.traverse(m=>{if(m.isMesh)m.castShadow=true});return o}
function mountSet(){if(!G)return;G.carV=0;garage();carBtn();if(G.mountO){G.scene.remove(G.mountO);G.mountO=null}const id=ST().g2.mount;if(!MOUNTS.find(x=>x.id===id))return;G.mountO=mountMesh(id);G.scene.add(G.mountO)}
const mountSp=()=>{const m=MOUNTS.find(x=>x.id===ST().g2.mount);return m&&!(m.car&&G?.L?.ld.cave)?m.sp*TR.speed(m.id):1};
function mountTick(){const cr=G?.mountO?.userData.car,dv=driving(),bd=G?.me?.body;if(bd)bd.visible=!dv;window.nkCars?.engine(AC,cr?.id,G.carV||0,dv&&!G.busy&&!document.hidden);if(!G?.mountO)return;const me=G.me.o,t=performance.now()/1000;
 if(cr){const o=G.mountO,L=G.L,h=me.rotation.y,s=Math.sin(h),c=Math.cos(h),p=me.position,q=2.1;o.visible=dv;if(!dv)return;const a=L.H(p.x+s*q,p.z+c*q),b=L.H(p.x-s*q,p.z-c*q),l=L.H(p.x+c*1.2,p.z-s*1.2),r=L.H(p.x-c*1.2,p.z+s*1.2),k=.2;o.position.set(p.x,Math.max(p.y,(a+b)/2),p.z);o.rotation.order='YXZ';o.rotation.y=h;o.rotation.x+=(-Math.atan2(a-b,q*2)-o.rotation.x)*k;o.rotation.z+=(Math.atan2(l-r,2.4)-o.rotation.z)*k;window.nkCars.anim(o,G.carV||0,G.carS||0,G.dtN||.016);cr.IN.visible=PL.on();cr.gl.forEach(q=>q.visible=!cr.IN.visible);return}
 G.mountO.position.set(me.position.x,me.position.y-.05+Math.sin(t*2.4)*.06,me.position.z);G.mountO.rotation.y=me.rotation.y;G.mountO.visible=!G.battleCam&&!PL.on()}
const ACH=[
 {id:'r1',i:'🔮',n:'Първа руна',d:'Вземи първата си руна',ok:()=>allRunes()>=1},
 {id:'r5',i:'🔮',n:'Събирач на руни',d:'Вземи 5 руни',ok:()=>allRunes()>=5},
 {id:'r12',i:'🌌',n:'Пазител на руните',d:'Вземи 12 руни',ok:()=>allRunes()>=12},
 {id:'cr1',i:'💎',n:'Спасител',d:'Върни първия кристал',ok:()=>Object.keys(ST().g2.saved||{}).length>=1},
 {id:'cr3',i:'👑',n:'Герой на земите',d:'Върни 3 кристала',ok:()=>Object.keys(ST().g2.saved||{}).length>=3},
 {id:'ch3',i:'🧰',n:'Търсач на съкровища',d:'Отвори 3 скрити сандъка',ok:()=>Object.keys(ST().g2.tc||{}).length>=3},
 {id:'ch12',i:'🗺️',n:'Велик откривател',d:'Отвори 12 скрити сандъка',ok:()=>Object.keys(ST().g2.tc||{}).length>=12},
 {id:'dg',i:'🕳️',n:'Смелчага',d:'Победи пазителя в подземие',ok:()=>Object.keys(ST().g2.dngAll||{}).length>=1},
 {id:'act',i:'🎯',n:'Деен ден',d:'Завърши дейност в някоя земя',ok:()=>Object.values(ST().g2.act||{}).some(a=>a.done)||(ST().g2.actN||0)>0},
 {id:'pet',i:'🐾',n:'Приятел',d:'Вземи си любимец',ok:()=>Object.keys(ST().g2.pets||{}).length>=1},
 {id:'mnt',i:'☁️',n:'Летец',d:'Вземи си летящо возило',ok:()=>Object.keys(ST().g2.mounts||{}).length>=1},
 {id:'sp',i:'✨',n:'Магьосник на училището',d:'Научи заклинание от учител',ok:()=>Object.keys(ST().g2.learned||{}).length>=1},
 {id:'l5',i:'⭐',n:'Ниво 5',d:'Стигни ниво 5',ok:()=>lvl()>=5},
 {id:'l10',i:'🌟',n:'Ниво 10',d:'Стигни ниво 10',ok:()=>lvl()>=10},
 {id:'gift',i:'🎁',n:'Верен ученик',d:'Вземи подаръка на Боян 3 дни подред',ok:()=>(ST().g2.gStreak||0)>=3}];
function achTick(){if(!G||G.busy)return;const g=ST().g2;g.badges=g.badges||{};const nw=ACH.find(a=>!g.badges[a.id]&&a.ok());if(!nw)return;g.badges[nw.id]=today2();save();gain(10,20,G.me.o.position);snd('win');toast(`🏅 Нова значка: ${nw.i} ${esc(nw.n)}! +20 🪙<div style="font-size:14px;font-weight:600">${esc(nw.d)}. Виж всички в чантата.</div>`,3500)}
function giftReady(){return ST().g2.gift!==today2()}
function giftGive(){const g=ST().g2,y=new Date(Date.now()-864e5).toISOString().slice(0,10);g.gStreak=g.gift===y?(g.gStreak||0)+1:1;g.gift=today2();const c=15+Math.min(6,g.gStreak)*5;inv().hp=(inv().hp||0)+1;save();gain(5,c,G.me.o.position);snd('win');return c}
/* music, the air around you, footsteps and spells live in nikol-sound.js; this tells it where the player is */
const earKey=ld=>ld.cave?(ld.pagoda?'pagoda':'cave'):ld.my?'hub':ld.sub||'hub';
const ears=()=>{const ld=G?.L?.ld;if(ld&&(RC?.on()||SL?.on()))return {key:'race',mute:!!ST().g2.mute};if(ld&&QZ?.on())return {key:'quiz',mute:!!ST().g2.mute};return ld?{tune:BS?.tune(),key:earKey(ld),fight:!!G.battleCam,boss:!!G.battleCam?.m?.boss,quiet:!!G.busy,xm:WN.on(ld)&&earKey(ld)==='hub',night:window.nkSky?.night?.()||0,mute:!!ST().g2.mute}:{key:null,mute:1}};
function musicTick(){const S=window.nkSound;if(S&&!S.running())S.start(ears)}
const ground=ld=>WN.on(ld)?'snow':ld.cave||ld.sub==='math'?'stone':ld.sub==='hist'?'sand':'grass';

/* ---------- explore: hidden treasure chests far out in every land ---------- */
const G2=()=>ST().g2;
function spawnTreasure(L){L.tc=[];if(!L.free||L.ld.cave||L.ld.my)return;const g=G2(),own=g.tc||(g.tc={});let r=(L.id.length*48271+L.id.charCodeAt(0)*7919)%2147483647||11;const rnd=()=>(r=r*16807%2147483647)/2147483647;
 for(let k=0,t=0;k<7&&t<600;t++){const a=rnd()*Math.PI*2,dd=110+rnd()*135,x=Math.cos(a)*dd,z=Math.sin(a)*dd;if(!L.free(x,z,3.5)||L.tc.some(c=>Math.hypot(c.x-x,c.z-z)<40))continue;const id=L.id+k;k++;if(own[id])continue;
  const o=new T.Group();const ch=kit('chest',4.2);if(ch)o.add(ch);else{const b=new T.Mesh(new T.BoxGeometry(1.4,1,1),new T.MeshStandardMaterial({color:0x9a5a22}));b.position.y=.5;o.add(b)}
  const gl=glow(0xffd34d,5);gl.position.y=1.2;o.add(gl);const beam=new T.Mesh(new T.CylinderGeometry(.18,.5,26,8,1,true),new T.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.28,depthWrite:false}));beam.position.y=13;o.add(beam);
  o.position.set(x,L.H(x,z),z);o.rotation.y=rnd()*6;L.group.add(o);L.tc.push({o,beam,x,z,id})}}
function treasureTick(){const L=G?.L;if(!L?.tc?.length||G.busy)return;const p=G.me.o.position,t=performance.now()/1000;for(const c of [...L.tc]){c.beam.material.opacity=.2+Math.sin(t*2+c.x)*.1;
  if(Math.hypot(p.x-c.x,p.z-c.z)<3){L.tc.splice(L.tc.indexOf(c),1);const g=G2();(g.tc||(g.tc={}))[c.id]=1;c.o.remove(c.beam);const rw=20+tier()*5;gain(15,rw,c.o.position.clone().add(new T.Vector3(0,2.5,0)));snd('win');play(G.me,'cheer',{once:true});
   const left=L.tc.length;toast(`🧰 Скрито съкровище! +${rw} 🪙 · ${left?`още ${left} в тази земя`:'намери всички тук!'}`);setTimeout(()=>{L.group.remove(c.o)},1800)}}}
function treasureLeft(id){const g=G2();let n=0;for(let k=0;k<7;k++)if(!(g.tc||{})[id+k])n++;return n}

/* ---------- real dungeons: stone halls, knowledge doors, rune traps, a magic chest ---------- */
function dungeonBuild(L,add){const pts=L.torch,r=L.rnd,g=ST().g2,open=g.dng?.[L.id]===today2(),dl=(g.dngAll||{})[L.id]||0;
 const rooms=pts.slice(1).map(p=>({x:p.x,z:p.z}));rooms.push({x:L.dboss.x,z:L.dboss.z,big:1});
 const W=(x,z)=>{let w=11;for(const q of rooms){const d=Math.hypot(x-q.x,z-q.z),R=q.big?24:19;if(d<R+6)w=Math.max(w,11+(q.big?11:7)*Math.min(1,(R+6-d)/8))}return w};
 const cells=[];for(let x=-110;x<=110;x+=2.5)for(let z=-200;z<=200;z+=2.5){const d=L.pathD(x,z),w=W(x,z);if(d>=w&&d<w+2.6)cells.push([x,z])}
 const im=new T.InstancedMesh(new T.BoxGeometry(2.7,1,2.7),new T.MeshStandardMaterial({color:'#ffffff',roughness:.95}),cells.length),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),cl=new T.Color();
 cells.forEach(([x,z],i)=>{const h=6+r()*5;e.set(0,r()*.4,0);q.setFromEuler(e);M.compose(new T.Vector3(x,L.H(x,z)+h/2-.4,z),q,new T.Vector3(1,h,1));im.setMatrixAt(i,M);cl.set(dth(L.ld).w[Math.floor(r()*4)]).convertSRGBToLinear();im.setColorAt(i,cl);L.col.push({x,z,r:1.75})});
 im.receiveShadow=true;L.group.add(im);
 /* pillars, chains and braziers in every hall */
 rooms.forEach((q,i)=>{for(let k=0;k<4;k++){const a=k*Math.PI/2+.6,d=(q.big?15:11),x=q.x+Math.cos(a)*d,z=q.z+Math.sin(a)*d;if(L.pathD(x,z)<4)continue;const p=new T.Mesh(new T.CylinderGeometry(1,1.2,10,8),new T.MeshStandardMaterial({color:dth(L.ld).pil,roughness:.9}));p.position.y=5;p.castShadow=true;const cap=new T.Mesh(new T.BoxGeometry(2.8,.8,2.8),new T.MeshStandardMaterial({color:dth(L.ld).cap}));cap.position.y=10.2;const gp=new T.Group();gp.add(p,cap);
   if(k%2){const fl=glow(q.big?dth(L.ld).trap:dth(L.ld).fl,3);fl.position.y=6;fl.position.x=1.3;gp.add(fl);L.anim.push((dt,t)=>fl.scale.setScalar(2.8+Math.sin(t*8+x)*.4))}add(gp,x,z,a);L.col.push({x,z,r:1.4})}});
 /* knowledge doors between the halls */
 L.gates=[];L.traps=[];const mid=(a,b)=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2,dx:b.x-a.x,dz:b.z-a.z});
 (L.ld.pk==='climb'?[]:[2,4]).forEach(k=>{if(!pts[k+1])return;const m=mid(pts[k],pts[k+1]),dl2=Math.hypot(m.dx,m.dz)||1,dx=m.dx/dl2,dz=m.dz/dl2,px=-dz,pz=dx,gt={x:m.x,z:m.z,open,cols:[]};
  const o=new T.Group(),st=new T.MeshStandardMaterial({color:dth(L.ld).pil,roughness:.9}),ir=new T.MeshStandardMaterial({color:'#2c2838',metalness:.6,roughness:.4});
  for(const sd of[-1,1]){const p=new T.Mesh(new T.BoxGeometry(2.6,11,2.6),st);p.position.set(sd*13,5.5,0);p.castShadow=true;o.add(p)}const li=new T.Mesh(new T.BoxGeometry(29,2,2.8),st);li.position.y=11.5;o.add(li);
  const bars=new T.Group();for(let t=-12;t<=12;t+=1.6){const b=new T.Mesh(new T.CylinderGeometry(.2,.2,10,6),ir);b.position.set(t,5,0);bars.add(b)}for(const y of[2.5,7]){const b=new T.Mesh(new T.BoxGeometry(25,.35,.35),ir);b.position.y=y;bars.add(b)}o.add(bars);
  const rn=new T.Mesh(new T.CircleGeometry(2.2,32),new T.MeshBasicMaterial({map:runeTexG(),color:open?'#7dffb0':'#ffd65a',transparent:true,blending:T.AdditiveBlending,depthWrite:false}));rn.position.set(0,11.5,1.5);o.add(rn);
  const pkn=PKN[L.ld.pk]||PKN.gates,lb=label(pkn[0]+' '+pkn[1],open?'Отворена':pkn[2],'#ffe27a');lb.position.y=14.5;o.add(lb);
  add(o,m.x,m.z,Math.atan2(dx,dz));gt.o=o;gt.bars=bars;gt.rn=rn;gt.lb=lb;
  if(open)bars.position.y=9.5;else for(let t=-12;t<=12;t+=2){const c={x:m.x+px*t,z:m.z+pz*t,r:1.25};L.col.push(c);gt.cols.push(c)}
  L.anim.push((dt,t)=>{rn.rotation.z+=dt*.6;if(gt.open&&bars.position.y<9.5)bars.position.y=Math.min(9.5,bars.position.y+dt*5)});L.gates.push(gt)});
 /* rune traps on the floor */
 if(!open)[1,3,5].forEach(k=>{const a=pts[k],b=pts[k+1]||L.dboss;if(!a)return;const m=mid(a,b);const o=new T.Mesh(new T.CircleGeometry(3,40),new T.MeshBasicMaterial({map:runeTexG(),color:dth(L.ld).trap,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.set(m.x,L.H(m.x,m.z)+.08,m.z);L.group.add(o);
  const tp={x:m.x,z:m.z,o,done:false};L.anim.push((dt,t)=>{if(!tp.done){o.material.opacity=.45+.35*Math.sin(t*3+k);o.rotation.z+=dt*.4}});L.traps.push(tp)});
 /* a chest the hero did not open yet */
 if(g.dchestP?.land===L.id)setTimeout(()=>{if(G?.L===L)dChest(new T.Vector3(L.dboss.x,L.H(L.dboss.x,L.dboss.z),L.dboss.z))},1500);
 dDeco(L,add);if(L.ld.pagoda){const pg=pagodaMesh(L.ld.pal,L.ld.pagoda);pg.scale.setScalar(2.2);add(pg,L.dboss.x,L.dboss.z-19,0)}
 setTimeout(()=>{if(G?.L===L&&!open&&L.ld.pagoda){const pkn=PKN[L.ld.pk]||PKN.gates;if(L.ld.pk==='climb'){L.climbEnd=performance.now()+150000}toast(`🏯 <b>${esc(L.ld.n)} · ниво ${dl+1}</b><div style="font-size:15px;font-weight:800;margin-top:4px">${pkn[0]} Тази пагода: ${esc(pkn[1])}</div><div style="font-size:14px;font-weight:600">${L.ld.pk==='climb'?'Нямa врати, но часовникът тече! Стигни пазителя за 2:30 и вземи бонус. Пази се от капаните.':esc(pkn[2])+'. Пази се от капаните и победи пазителя.'} Накрая: сандък-загадка!</div>`,6400)}else if(G?.L===L&&!open)toast(`${L.ld.i} <b>${esc(L.ld.n)} · ниво ${dl+1}</b><div style="font-size:14px;font-weight:600">${esc(dth(L.ld).intro||'')} Мини през вратите на знанието, пази се от капаните на руните и победи пазителя. Накрая те чака магически сандък!</div>`,5200)},2600)}
function dungeonTick(){const L=G?.L;if(!L?.traps||G.busy||G.battleCam)return;const p=G.me.o.position;
 for(const tp of L.traps)if(!tp.done&&Math.hypot(p.x-tp.x,p.z-tp.z)<2.8){tp.done=true;trapQuiz(tp);return}
 if(L.dchest&&!L.dchest.done&&Math.hypot(p.x-L.dchest.x,p.z-L.dchest.z)<2.6)magicChest()}
function markQ(q,right){if(q.k==='fnd')return;TC?.mark(q,right);try{const g2=ST().g2,kk=qk(q);g2.miss=g2.miss||{};if(right){if(g2.miss[kk]>0)g2.miss[kk]--;if(!g2.miss[kk])delete g2.miss[kk]}else g2.miss[kk]=Math.min(9,(g2.miss[kk]||0)+1)}catch(e){}}
function dngQ(){const L=G.L,dl=(ST().g2.dngAll||{})[L.id]||0;if(!L.dqs||!L.dqs.length)L.dqs=dngPool(L.ld,dl);return L.dqs.shift()||null}
function kQuiz(o){const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gKQ" style="--c:${o.c||'#8a6cff'}"><div class="kh"><i>${o.ico}</i><div><b>${esc(o.t)}</b><small>${esc(o.p)}</small></div></div><div class="pips"></div><div class="tm"><i></i></div><div class="qb"></div><div class="ft"></div></div>`;G.root.append(ov);snd('open');
 const c=ov.querySelector('.gKQ'),qb=c.querySelector('.qb'),ft=c.querySelector('.ft'),pips=c.querySelector('.pips'),tm=c.querySelector('.tm');let got=0,h=null,tmr=null,fin=false,lq=null;
 const close=ok=>{if(fin)return;fin=true;clearInterval(tmr);ov.remove();G.busy=null;o.done?.(ok)};
 const drawP=()=>{pips.innerHTML=Array.from({length:o.need},(_,i)=>`<span class="${i<got?'on':''}">${i<got?'✦':'◇'}</span>`).join('')};
 const res=(right,late)=>{h=null;clearInterval(tmr);if(late){qb.querySelectorAll('[data-qa]').forEach(b=>b.disabled=true);qb.querySelector('.gFbW').innerHTML='<div class="gFb no">⏳ Времето изтече!</div>'}
  if(right){got++;drawP();snd('coin')}else snd('hurt');
  if(o.oneShot){ft.innerHTML=`<button class="gB" type="button">${right?'✨ Продължи':'Добре'}</button>`;ft.querySelector('button').onclick=()=>close(right);return}
  if(got>=o.need){ft.innerHTML=`<button class="gB" type="button">✨ ${esc(o.win||'Отвори')}</button>`;ft.querySelector('button').onclick=()=>close(true);return}
  ft.innerHTML=`<button class="gB" type="button">${right?'Следващ въпрос ›':'Опитай с друг въпрос ›'}</button><button class="gB s" type="button" data-x="1">Излез</button>`;ft.querySelector('button').onclick=ask;ft.querySelector('[data-x]').onclick=()=>close(false);if(!right&&lq)TC?.wrong(lq,ft)};
 const ask=()=>{drawP();ft.innerHTML='';const q=lq=o.next();if(!q){close(true);return}const t0=performance.now();
  if(o.time){tm.style.display='';tmr=setInterval(()=>{const f=1-(performance.now()-t0)/(o.time*1000);tm.firstChild.style.width=Math.max(0,f*100)+'%';if(f<=0)res(false,true)},100)}else tm.style.display='none';
  h=qCard(q,qb,right=>{markQ(q,right);res(right)},o.c)};
 ov.addEventListener('click',e=>{if(e.target===ov&&!o.oneShot)close(false)});
 G.busy={key:k=>{if(h){h.key(k);return}if(k==='enter'||k===' ')ft.querySelector('button')?.click()},esc:()=>{if(!o.oneShot)close(false)}};prompt(null);ask()}
/* ---------- pagoda challenges: each pagoda tests its lesson in its own way ---------- */
const PKN={gates:['🚪','Врата на знанието','2 верни отговора я отварят'],pairs:['🃏','Врата на паметта','Намери двойките въпрос-отговор'],match:['🔗','Врата на връзките','Свържи всеки въпрос с отговора му'],climb:['⏱️','Бързото изкачване','Стигни пазителя преди времето да изтече']};
const plain=h=>{const d=document.createElement('div');d.innerHTML=String(h||'');return d.textContent.replace(/\s+/g,' ').trim()};
function pkPairs(n){const L=G.L,qs=shuffle(qOf(L.ld.pagoda)).map(q=>({q:plain(q.q),a:plain(q.a[q.c])})).filter(x=>x.q.length<=110&&x.a.length<=46);const out=[];for(const x of qs){if(out.some(y=>y.a===x.a||y.q===x.q))continue;out.push(x);if(out.length>=n)break}return out.length>=3?out:null}
function memoryGate(gt){const ps=pkPairs(4);if(!ps)return gateQuiz0(gt);const cards=shuffle(ps.flatMap((p,i)=>[{i,t:p.q,k:'q'},{i,t:p.a,k:'a'}]));let open=[],done=0,tries=0,lock=false;
 const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gPk" style="--c:${G.L.ld.c}"><div class="kh"><i>🃏</i><div><b>Врата на паметта</b><small>Обърни две карти: въпрос и неговия верен отговор. Намери всички ${ps.length} двойки!</small></div></div><div class="gMem">${cards.map((c,j)=>`<button type="button" data-mc="${j}" class="${c.k}"><span class="bk">❓</span><span class="fr">${esc(c.t)}</span></button>`).join('')}</div><div class="ft"><small class="tr">Опити: 0</small><button class="gB s" type="button" data-mx="1">Затвори</button></div></div>`;G.root.append(ov);snd('open');
 const fin=ok=>{ov.remove();G.busy=null;if(ok)openGate(gt)};G.busy={key:()=>{},esc:()=>fin(false)};prompt(null);
 ov.addEventListener('click',e=>{if(e.target.closest('[data-mx]'))return fin(false);const b=e.target.closest('[data-mc]');if(!b||lock||b.classList.contains('up'))return;b.classList.add('up');open.push(b);snd('step');
  if(open.length===2){tries++;ov.querySelector('.tr').textContent='Опити: '+tries;const [x,y]=open.map(o=>cards[+o.dataset.mc]);if(x.i===y.i&&x.k!==y.k){open.forEach(o=>o.classList.add('ok'));open=[];done++;snd('coin');if(done===ps.length){snd('win');setTimeout(()=>fin(true),900)}}
   else{lock=true;snd('no');setTimeout(()=>{open.forEach(o=>o.classList.remove('up'));open=[];lock=false},1100)}}})}
function matchGate(gt){const ps=pkPairs(4);if(!ps)return gateQuiz0(gt);const ans=shuffle(ps.map((p,i)=>({i,t:p.a})));let sel=null,done=0,miss=0;
 const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gPk" style="--c:${G.L.ld.c}"><div class="kh"><i>🔗</i><div><b>Врата на връзките</b><small>Натисни въпрос, после верния му отговор. Свържи всички ${ps.length}!</small></div></div><div class="gMatch"><div>${ps.map((p,i)=>`<button type="button" data-mq="${i}">${esc(p.q)}</button>`).join('')}</div><div>${ans.map(a=>`<button type="button" data-ma="${a.i}">${esc(a.t)}</button>`).join('')}</div></div><div class="ft"><small class="tr"></small><button class="gB s" type="button" data-mx="1">Затвори</button></div></div>`;G.root.append(ov);snd('open');
 const fin=ok=>{ov.remove();G.busy=null;if(ok)openGate(gt)};G.busy={key:()=>{},esc:()=>fin(false)};prompt(null);
 ov.addEventListener('click',e=>{if(e.target.closest('[data-mx]'))return fin(false);const q=e.target.closest('[data-mq]'),a=e.target.closest('[data-ma]');
  if(q&&!q.disabled){ov.querySelectorAll('[data-mq]').forEach(x=>x.classList.remove('sel'));q.classList.add('sel');sel=+q.dataset.mq;snd('step');return}
  if(a&&!a.disabled){if(sel==null){a.classList.add('no');setTimeout(()=>a.classList.remove('no'),400);return}const qb=ov.querySelector(`[data-mq="${sel}"]`);
   if(+a.dataset.ma===sel){[qb,a].forEach(x=>{x.classList.remove('sel');x.classList.add('ok');x.disabled=true});const col=['#ffd65a','#7ad7ff','#ff9de2','#9dff9a'][done%4];qb.style.setProperty('--mk',col);a.style.setProperty('--mk',col);sel=null;done++;snd('coin');if(done===ps.length){snd('win');setTimeout(()=>fin(true),900)}}
   else{miss++;a.classList.add('no');snd('no');ov.querySelector('.tr').textContent='Грешни връзки: '+miss+' · опитай пак!';setTimeout(()=>a.classList.remove('no'),500)}}})}
function climbTick(){if(!G?.root)return;const L=G.L;let el=G.root.querySelector('.gClimb');if(!L?.climbEnd||L.climbDone){el?.remove();return}const left=Math.max(0,Math.ceil((L.climbEnd-performance.now())/1000));
 if(!el){el=document.createElement('div');el.className='gClimb';G.root.append(el)}el.innerHTML=left?`⏱️ <b>${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}</b><small>Стигни пазителя за бонус!</small>`:'⏱️ <b>0:00</b><small>Без бонус този път, но продължи!</small>';el.classList.toggle('late',left<=20)}
function gateQuiz(gt){if(G.busy||gt.open)return;const pk=G.L.ld.pk;if(pk==='pairs')return memoryGate(gt);if(pk==='match')return matchGate(gt);gateQuiz0(gt)}
function gateQuiz0(gt){kQuiz({ico:'🚪',t:'Вратата на знанието',p:'Руните на вратата светват само за верни отговори. Отговори правилно на 2 въпроса и тя ще се вдигне.',need:2,c:G.L.ld.c,win:'Вдигни вратата',next:dngQ,done:ok=>{if(ok)openGate(gt)}})}
function openGate(gt){const L=G.L,dl=(ST().g2.dngAll||{})[L.id]||0;gt.open=true;L.col=L.col.filter(c=>!gt.cols.includes(c));gt.cols=[];gt.rn.material.color.set('#7dffb0');snd('win');play(G.me,'cheer',{once:true});gain(10,12+dl*4,new T.Vector3(gt.x,4,gt.z));toast('🚪 Вратата се вдигна! Знанието отваря пътя напред.')}
function trapQuiz(tp){const L=G.L,dl=(ST().g2.dngAll||{})[L.id]||0;Object.keys(G.keys).forEach(k=>G.keys[k]=0);G.move=null;
 kQuiz({ico:'⚡',t:'Капан на руните!',p:'Подът засвети под краката ти! Отговори вярно за 15 секунди, за да обезвредиш капана.',need:1,time:15,oneShot:1,c:'#c77dff',next:dngQ,done:ok=>{tp.o.material.color.set(ok?'#7dffb0':'#ff5a5a');setTimeout(()=>L.group.remove(tp.o),1200);
  if(ok){gain(8,10+dl*3,G.me.o.position.clone().add(new T.Vector3(0,2.5,0)));toast('🛡️ Обезвреди капана! Умът е най-добрият щит.')}else{G.maxHp=maxHp();G.hp=Math.max(1,(G.hp||G.maxHp)-1);hud();snd('hurt');play(G.me,'hit',{once:true});toast('⚡ Капанът те удари: -1 ❤️. Запомни верния отговор!')}}})}
function dChest(pos){const L=G.L;if(L.dchest&&!L.dchest.done)return;const tC=TR.RO[TR.tierOf(chestPts())],tK=new T.Color(TR.COL[tC]);const o=new T.Group(),ch=kit('chest',6.5);if(ch)o.add(ch);else{const b=new T.Mesh(new T.BoxGeometry(2,1.4,1.4),new T.MeshStandardMaterial({color:0x7a3fc0}));b.position.y=.7;o.add(b)}
 const gl=glow(tK.getHex(),9);gl.position.y=1.6;o.add(gl);const gl2=glow(0xffd65a,5);gl2.position.y=1.4;o.add(gl2);const beam=new T.Mesh(new T.CylinderGeometry(.3,1,40,10,1,true),new T.MeshBasicMaterial({color:tK,transparent:true,opacity:.35,depthWrite:false}));beam.position.y=20;o.add(beam);
 const lb=label(L.ld.pagoda?'❓ Сандък-загадка':'🎁 Магически сандък',TR.CH[tC],TR.COL[tC]);lb.position.y=5.5;o.add(lb);o.position.copy(pos);L.group.add(o);L.dchest={x:pos.x,z:pos.z,o,done:false};L.anim.push((dt,t)=>{gl.scale.setScalar(8+Math.sin(t*4)*1.2);o.rotation.y+=dt*.3})}
/* the chest of ordinary fights: every win fills the same bar, and from the second tier on it can be opened or left to grow */
function fightChest(big){const g=G2(),rows=TR.fight(G.fst,big),a=g.bch||0,b=g.bch=Math.min(100,a+TR.sum(rows));save();const t=TR.tierOf(b);
 return `<div class="tChe"><b>🎁 Сандъкът на битките +${b-a}</b>${TR.bar(b,a)}${t?`<button class="gB s" type="button" data-br="o" style="margin-top:8px">🎁 Отвори сега</button><small>${b>=100?'Пълен е!':'Или го остави да порасне: нищо не се губи.'}</small>`:'<small>Всяка победа го пълни. Без грешка се пълни по-бързо.</small>'}</div>`}
function openFightChest(){const g=G2(),t=TR.tierOf(g.bch||0);if(!t||G.busy)return;g.bch=0;const s=ST(),out=[],coins=[15,30,60,100,160][t],ty=giveToy(2+t);s.tok+=coins;s.tokAll=(s.tokAll||0)+coins;out.push({i:'🪙',n:`${coins} монети`,r:'c'},{i:ty.x.i,n:ty.x.n,r:ty.x.r,sub:`+${2+t} заряда`,toy:1});if(t>1){const I=inv();I.hp=(I.hp||0)+1;out.push({i:'🧪',n:'Лековита отвара',r:'c',sub:'+3 ❤️ в битка'})}tierLoot(t,out);save();G.maxHp=maxHp();hud();chestUi('Сандъкът на битките',out)}
function tierLoot(rt,out){const s=ST(),a=TR.award(rt),c=TR.RO[a.t];out.tier=c;if(a.id)out.push({img:a.id,n:itemN(a.id),r:c,up:1,sub:`Беше ${TR.NAME[TR.RO[a.from]].toLowerCase()}. ${TR.effect(a.id).replace('От степента: ','').replace(' на заклинанията след верен отговор','')}`});else{s.tok+=a.coins;s.tokAll+=a.coins;out.push({i:'✨',n:`Звезден прах: ${a.coins} 🪙`,r:c,sub:'Предметите ти вече са от тази степен или по-висока.'})}}
function chestLoot(N,t0=0){const s=ST(),g=s.g2;gear();const out=[];const coins=40+N*20;s.tok+=coins;s.tokAll=(s.tokAll||0)+coins;out.push({i:'🪙',n:`${coins} монети`,r:'c'});
 const I=inv();I.hp=(I.hp||0)+1;out.push({i:'🧪',n:'Лековита отвара',r:'c',sub:'+3 ❤️ в битка'});if(N>=2){I.ward=(I.ward||0)+1;out.push({i:'🧿',n:'Амулет на втория шанс',r:'r'})}
 const cand=[...WEAP.map((x,i)=>({x,i,k:'w'})),...ARM.map((x,i)=>({x,i,k:'a'}))].filter(o=>o.i>0&&o.i<=Math.min(4,N)&&!g.own[o.x.id]).sort((a,b)=>a.i-b.i||(a.k<b.k?1:-1));
 if(cand.length){const o=cand[0];g.own[o.x.id]=1;const on=o.k==='w'?upIt('w',o.x).atk>gear().w.atk:upIt('a',o.x).hp>gear().a.hp;if(on){if(o.k==='w')g.eq.w=o.x.id;else g.eq.a=o.x.id}out.push({i:o.x.i,n:o.x.n,r:TR.ch(o.k+':'+o.x.id),sub:(o.k==='w'?`⚔️ +${o.x.atk} сила`:`❤️ +${o.x.hp} живот`)+(on?' · облечено':'')})}
 else{const p=PETS.find((x,i)=>i<=N&&!(g.pets||{})[x.id]);if(p){g.pets=g.pets||{};g.pets[p.id]=1;out.push({i:p.i,n:p.n,r:TR.ch('pet:'+p.id),sub:'Нов любимец! Сложи го от Ива.'})}else{const b=60+N*15;s.tok+=b;s.tokAll+=b;out.push({i:'💰',n:`Още ${b} монети`,r:'r'})}}
 const rt=TR.dry(t0);{const ty=giveToy(3+rt);out.splice(1,0,{i:ty.x.i,n:ty.x.n,r:ty.x.r,sub:(ty.fresh?'Нова вълшебна играчка! ':'')+`+${3+rt} заряда`+' · Използвай я от раницата',toy:1})}
 tierLoot(rt,out);
 g.relic=g.relic||{};g.relic[G.L.id]=Math.max(N,g.relic[G.L.id]||0);out.push({i:'🏆',n:`Трофей: ${G.L.ld.n}`,r:'l',sub:`Ниво ${N} · в Книгата на героя`});save();G.maxHp=maxHp();hud();return out}
/* reward chests that stand in the village: add n new ones and put the next one near the hero */
function hubChest(n){const g=G2();if(typeof g.dchestP==='number'){g.hubCh=(g.hubCh||0)+g.dchestP;delete g.dchestP}if(n)g.hubCh=(g.hubCh||0)+n;if(n)save();const L=G?.L;if(!(g.hubCh>0)||L?.id!=='hub'||L.dchest&&!L.dchest.done)return;let q=G.me.o.position;for(let i=0;i<40;i++){const a=i*.8,r=5+i*.4,x=G.me.o.position.x+Math.cos(a)*r,z=G.me.o.position.z+Math.sin(a)*r;if(L.col.every(c=>Math.hypot(x-c.x,z-c.z)>c.r+1.5)){q=new T.Vector3(x,L.H(x,z),z);break}}dChest(q.clone())}
/* points of the chest that waits here; chests saved before the bar existed count from the share of right answers */
const chestPts=()=>{const g=G2(),d=g.dchestP;if(G.L.id==='hub')return 80;if(!d)return 30;return d.pts??TR.sum(TR.boss({right:Math.round((d.acc??.5)*8),asked:8,best:Math.round((d.acc??.5)*6)},(g.dngAll||{})[G.L.id]||1))};
function magicChest(){const L=G.L,ch=L.dchest;if(!ch||ch.done||G.busy)return;ch.done=true;const g=ST().g2,hub=L.id==='hub'&&g.hubCh>0,pts=chestPts();if(hub){g.hubCh--;if(g.hubCh>0)setTimeout(()=>{if(G?.L===L){if(L.dchest?.o)L.group.remove(L.dchest.o);hubChest(0)}},5000)}else delete g.dchestP;const N=(g.dngAll||{})[L.id]||1;
 chestUi(`${L.ld.pagoda?'Сандък-загадка':'Магически сандък'}${hub?'':' · ниво '+N}`,chestLoot(N,TR.tierOf(pts)),()=>L.group.remove(ch.o))}
function chestUi(name,out,opened0){
 const ov=document.createElement('div');ov.className='gOv gChO';ov.innerHTML=`<div class="gChest"><div class="rays"></div><div class="box b-${out.tier}" role="button" tabindex="0">${itImg('tc:1')}</div><h3>${name}</h3><p style="color:${TR.COL[out.tier]};font-weight:900;font-size:20px;margin:2px 0">${TR.CH[out.tier]}</p><p class="tTap">Натисни сандъка, за да го отвориш!</p><div class="loot"></div><button class="gB" type="button" data-x="1" hidden>Супер! ✓</button></div>`;G.root.append(ov);snd('open');
 const box=ov.querySelector('.box'),lt=ov.querySelector('.loot');let opened=false;
 const open=()=>{if(opened)return;opened=true;box.classList.add('op');snd('win');ov.querySelector('.tTap').remove();out.forEach((o,i)=>setTimeout(()=>{const d=document.createElement('div');d.className='it r-'+o.r;d.innerHTML=`${o.img?itImg(o.img):`<i>${o.i}</i>`}<b>${esc(o.n)}</b>${o.up?TR.tag(o.r):''}${o.sub?`<small>${esc(o.sub)}</small>`:''}`;lt.append(d);snd('coin')},300+i*260));setTimeout(()=>{ov.querySelector('[data-x]').hidden=false},400+out.length*260);opened0?.();play(G.me,'cheer',{once:true})};
 const fin=()=>{ov.remove();G.busy=null;goal(true)};box.onclick=open;ov.querySelector('[data-x]').onclick=fin;
 G.busy={key:k=>{if(!opened){if(k===' '||k==='enter'||k==='e')open()}else if(k==='enter'||k===' ')fin()},esc:()=>{if(!opened)open();else fin()}};prompt(null)}

/* ---------- dungeons: the treasure guardian ---------- */
function caveBoss(m){const dl=((ST().g2.dngAll||{})[G.L.id]||0),qs=dngPool(G.L.ld,dl),f=foeStats(true);if(!qs.length)return;m.st='battle';m.hp=m.max=Math.round(f.hp*(1+dl*.25));m.dmg=f.dmg+Math.floor(dl/2);m.lv=f.lv+dl;G.maxHp=maxHp();G.hp=Math.min(G.maxHp,G.hp||G.maxHp);
 battle({foe:m,qs,title:`${m.nm} · 🔥 трудни въпроси`,boss:true,c:G.L.ld.c,end:(score,n,won)=>{if(!won){m.st='guard';return null}return caveWin(m,n?score/n:.5)}})}
function pagStars(){const L=G.L,ld=L.ld;if(!ld.pagoda)return '';const g=ST().g2;g.pst=g.pst||{};const clean=!(L.pw>0),fast=L.climbEnd?performance.now()<L.climbEnd:performance.now()-(L.born||0)<240000,st=1+(clean?1:0)+(fast?1:0),prev=g.pst[L.id]||0;
 let extra='';if(st>prev){g.pst[L.id]=st;const nw=st-prev,c=nw*15;ST().tok+=c;extra=` · ⭐ +${nw} ${nw===1?'нова звезда':'нови звезди'} = +${c} 🪙`}save();
 return `<div class="gPst">${'⭐'.repeat(st)}${'☆'.repeat(3-st)}<small>⭐ Победа ✓ · ⭐ Без грешка ${clean?'✓':'✗ ('+L.pw+')'} · ⭐ Под 4 минути ${fast?'✓':'✗'}${st<3?' · Върни се за всички звезди: така повтаряш урока!':''}${extra}</small></div>`}
function caveWin(m,acc){const s=ST(),g=s.g2;const pgS=pagStars();g.dng=g.dng||{};g.dng[G.L.id]=today2();g.dngAll=g.dngAll||{};g.dngAll[G.L.id]=(g.dngAll[G.L.id]||0)+1;
  const friend=[...(G.others?.values()||[])].some(o=>o.r),tok=Math.round((90+tier()*10+((g.dngAll[G.L.id]||1)-1)*25)*(friend?1.5:1));const fs=G.fst||{right:Math.round((acc??.5)*8),asked:8,best:3},rows=TR.boss(fs,g.dngAll[G.L.id]),pts=TR.sum(rows),adv=TR.advice(rows);g.dchestP={land:G.L.id,pts};save();if(G.L.climbEnd&&!G.L.climbDone){G.L.climbDone=1;if(performance.now()<G.L.climbEnd){gain(20,40,m.g.o.position);setTimeout(()=>toast('⏱️ Бързо изкачване! Бонус +40 🪙',2600),1200)}}gain(60,tok,m.g.o.position);G.L.boss=null;goal(true);{const L0=G.L,bp=m.g.o.position.clone();setTimeout(()=>{if(G?.L===L0)dChest(bp)},2200)}
  try{if(friend)RM?.emit?.('g2help',{land:G.L.id,n:api().prof?.()?.n||''})}catch(e){}
  setTimeout(()=>{snd('win');play(G.me,'cheer',{once:true})},300);
  return {big:'🎁',h:G.L.ld.pagoda?'Пагодата е покорена!':`Подземие ниво ${g.dngAll[G.L.id]} е победено!`,pre:pgS+`<div class="tChe">${TR.bar(pts)}${TR.rowsHtml(rows)}${adv?`<small>💡 ${adv}</small>`:''}</div>`,p:`+${tok} 🪙${friend?' (×1.5 за игра с приятел)':''}. Сандъкът те чака там, където падна пазителят.`}}

/* ---------- the hometown story: chapters told by Master Boyan ---------- */
const CH=[
 {t:'Първата светлина',txt:'Научи урок с ★★ в някое светилище',n:()=>mastered(),need:1,rew:40,
  go:['Прочети първия свитък и победи пазителя му. Щом вземеш руната, ще видиш чудо.'],
  end:['Погледни фенерите! Всеки научен урок връща светлина в селото.']},
 {t:'Сивото селце',txt:'Запознай се с хората в селото: Ива, Митко и Груди',n:()=>['shop','forge','arena'].filter(a=>ST().g2.met?.[a]).length,need:3,rew:30,
  go:['Ива, Митко и Груди отвориха отново. Поздрави ги!'],
  end:['Вече знаеш откъде идват отварите, оръжията и тренировките.']},
 {t:'Учителите',txt:'Влез в портал и намери учителя на някое училище',n:()=>Object.keys(ST().g2.metT||{}).length,need:1,rew:30,
  go:['А заклинанията? Те се учат в училищата. Намери учителя до портала. Той носи 🎓.'],
  end:['Срещна учител! За всяка руна от земята му той те учи на ново заклинание.']},
 {t:'Магията на училището',txt:'Научи заклинание от учител',n:()=>Object.keys(learned()).length,need:1,rew:40,
  go:['Иди при учителя на земята, където научи урока. Над него свети ❗.'],
  end:['Вече владееш училищна магия! Тя е сред картите ти в битка.']},
 {t:'Подземието',txt:'Влез в подземие и победи пазителя на съкровището',n:()=>Object.keys(ST().g2.dngAll||{}).length,need:1,rew:80,
  go:['Във всяка земя има тъмен вход към подземие 🕳️. В края му пазител пази съкровище. Опитай!'],
  end:['Победи пазителя! Сега идва най-голямото изпитание.']},
 {t:'Кристалът',txt:'Научи всички уроци в една земя и победи нейната Сянка',n:()=>Object.keys(ST().g2.saved).length,need:1,rew:150,
  go:['Вземи всички руни в една земя и Сянката ще излезе от замъка. Победи я, за да върнеш Кристала!'],
  end:['ТИ ГО НАПРАВИ! Първият кристал се върна и цветовете се завръщат!','Има още земи и още кристали. Продължавай!']}];
const chI=()=>{const g=ST().g2;return g.ch||0};
const chNow=()=>CH[chI()]||null;
const chReady=()=>{const c=chNow();return !!(c&&ST().g2.intro&&c.n()>=c.need)};
function chTalk(){const g=ST().g2,c=chNow();if(!c)return false;
 if(chReady()){const at=chI(),nx=CH[at+1];talk('🛡️','Майстор Боян',[...c.end,...(nx?nx.go:[])],()=>{if(chI()!==at)return;g.ch=at+1;g.chSeen=g.ch+1;save();gain(30,c.rew,G.me.o.position);snd('win');play(G.me,'cheer',{once:true});lanterns();title(nx?`📜 Глава ${chI()+1}: ${nx.t}`:'📜 Историята продължава',`+${c.rew} 🪙`);goal(true)});return true}
 if(!g.chSeen||g.chSeen<=chI()){g.chSeen=chI()+1;save();talk('🛡️','Майстор Боян',c.go,()=>goal(true));return true}
 return false}
function lanterns(){const L=G?.L;if(!L?.lamps)return;const lit=Math.min(L.lamps.length,chI()*2+mastered());L.lamps.forEach((l,i)=>{l.visible=i<lit})}

/* ---------- playing together: invites ---------- */
function invite(){if(!RM?.emit){toast('Няма връзка с другите играчи.');return}const fr=others();if(!fr.length){toast('Никой друг не е онлайн в момента.');return}
 RM.emit('g2inv',{land:G.L.id,n:api().prof?.()?.n||''});toast(`📨 Покани ${fr.length===1?esc(String(fr[0].presence.atlas.n||'приятел')):'всички онлайн'} в ${esc(G.L.ld.n)}`)}
function gotInvite(e){if(!G?.root||e.sameTab)return;const d=e.data||{},ld=land(d.land);if(!ld||G.L?.id===ld.id)return;G.root.querySelector('.gInv')?.remove();const el=document.createElement('div');el.className='gInv';
 el.innerHTML=`<b>📨 ${esc(String(d.n||'Приятел').slice(0,24))} те кани!</b><span>${ld.i} ${esc(ld.n)}</span><div><button type="button" class="gB" data-iv="go">Отиди</button><button type="button" class="gB s" data-iv="no">Не сега</button></div>`;G.root.append(el);snd('open');
 el.onclick=ev=>{const b=ev.target.closest('[data-iv]');if(!b)return;el.remove();if(b.dataset.iv==='go'&&!G.busy){const lk=ld.cave&&landMastered(land(ld.of))<1;if(lk){toast('🔒 Подземието се отваря, щом научиш 1 урок от тази земя с ★★.');return}travel(ld.id)}};setTimeout(()=>el.remove(),20000)}

/* ---------- the school teacher ---------- */
function openTrainer(n){if(!G||G.busy)return;const ld=G.L.ld,sc=SCHOOL[ld.sub];if(!sc)return;const tot=landLes(ld).length;
 if(!tot)return talk('🎓',sc.t,['Още нямаме уроци в това училище. Щом се появят, ела при мен!',...(FN.BANK[ld.id]?[ld.id==='hist'?'Дотогава разкопките до пътя те чакат. Събери 12-те находки за музея!':'Дотогава удари камбаната в градината на думите, близо до началото на пътя!']:[])]);
 const g2=ST().g2,first=!g2.metT?.[ld.id];if(first){g2.metT={...(g2.metT||{}),[ld.id]:1};save()}
 const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gBook" style="--c:${ld.c}"></div>`;G.root.append(ov);const c=ov.querySelector('.gCard');snd('open');const fin=()=>{ov.remove();G.busy=null;hud()};
 const draw=()=>{const L=learned(),xp=schoolXP(ld),tl=teachable(ld).length,nx=sc.sp.find(x=>!L[x.id]&&xp<x.xp),top=sc.sp[sc.sp.length-1].xp;
  c.innerHTML=`<div class="kk"><span>🎓 ${esc(sc.t)}</span><button class="gB s" type="button" data-fx="1">✕</button></div><h2>Училището на ${esc(ld.n)}</h2><p class="tx" style="font-size:16px">${first?`Добре ${boy()?'дошъл':'дошла'} в моето училище! Тук живеят магическите същества на ${esc(ld.n)}. Всеки урок оттук ти дава знание (XP), а със знанието можеш да ги призоваваш.`:tl?'Знанието ти порасна! Едно ново същество е готово да те последва.':'Учи уроците по пътя, за да събереш още знание. Съществата те чакат!'}</p>
  <div class="gXp"><span>📚 Знание в това училище: <b>${xp} XP</b>${nx?` · следващото същество при ${nx.xp} XP`:''}</span><div class="bar"><i style="width:${Math.min(100,xp/top*100)}%"></i></div></div>
  ${[['⚔️ Готови за битка',x=>L[x.id],'Още нямаш заклинание от това училище. Научи първите уроци и ела пак.'],['✨ Можеш да научиш сега',x=>!L[x.id]&&xp>=x.xp],['🔒 Още за учене',x=>!L[x.id]&&xp<x.xp]].map(([t,f,none])=>{const list=sc.sp.filter(f);if(!list.length)return none?`<h3 class="gSpH">${t}</h3><p class="gSpN">${none}</p>`:'';return `<h3 class="gSpH">${t} <i>${list.length}</i></h3><div class="gSpG">`+list.map(x=>{const own=L[x.id],can=!own&&xp>=x.xp;return `<button type="button" class="gSpC ${own?'own':can?'can':'lock'}" ${can?`data-tl="${x.id}"`:own?`data-tp="${x.id}"`:'disabled'} style="--c:${x.c}"><span class="art"><i>${x.i}</i></span><b>${esc(x.n)}</b><small>${esc(x.d)}</small><em>${own?'✓ Твое · натисни за показ':can?'✨ Научи':`🔒 ${x.xp} XP`}</em></button>`}).join('')+'</div>'}).join('')}`;
  c.querySelector('[data-fx]').onclick=fin;c.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{const x=findSp(b.dataset.tp);ov.style.display='none';showSpell(x,n.g.o,()=>{ov.style.display=''})});c.querySelectorAll('[data-tl]').forEach(b=>b.onclick=()=>{const x=findSp(b.dataset.tl);learned()[x.id]=1;save();ov.style.display='none';
   play(n.g,'cast',{once:true,ts:1.2});showSpell(x,n.g.o,()=>{});setTimeout(()=>{if(!G)return;play(G.me,'cheer',{once:true});snd('win');const g=glow(x.c,6);g.position.copy(G.me.o.position).add(new T.Vector3(0,1.4,0));G.scene.add(g);let k=1;const f=()=>{k-=.03;g.material.opacity=Math.max(0,k);g.scale.setScalar(6+(1-k)*6);if(k>0&&G)requestAnimationFrame(f);else G?.scene.remove(g)};f();
    toast(`✨ Ново заклинание: ${x.i} <b>${esc(x.n)}</b><div style="font-size:14px;font-weight:600">Вече е в лентата със заклинания в битка.</div>`,3600);ov.style.display='';draw()},2200)})};
 G.busy={key:()=>{},esc:fin};prompt(null);draw()}
function trainerTick(){const n=G?.L?.npcs?.find(n=>n.act==='trainer');if(n?.bang)n.bang.visible=teachable(G.L.ld).length>0}

/* ---------- the blacksmith ---------- */
/* gear: a picture for every item, what to earn next, and buying or wearing it from the book or the forge */
const itFile=id=>{const [k,v]=id.split(':');return k==='pet'?'pet_'+v:'it_'+({w:v,a:v,toy:'toy_'+v,p:'p_'+v,m:'m_'+v,t:'trophy',cr:'cr_'+v,tc:'chest'}[k]||k)};
const itImg=(id,c='')=>`<img class="itP ${c}" src="assets/ui/${itFile(id)}.webp${V}" alt="" loading="lazy">`;
function nextGear(k){const A=k==='w'?WEAP:ARM,g=ST().g2;gear();let b=0;A.forEach((x,i)=>{if(g.own[x.id])b=i});const q=k==='w'?'atk':'hp',cur=gear()[k][q],nx=A.findIndex((y,i)=>i>b&&upIt(k,y)[q]>cur),x=A[nx];if(!x)return null;const runes=mastered(),miss=Math.max(0,x.need-runes),coins=Math.max(0,x.p-(ST().tok||0));return {k,x,i:nx,miss,coins,runes,ready:!miss&&!coins}}
async function takeGear(k,id){const x=(k==='w'?WEAP:ARM).find(y=>y.id===id),s=ST(),g=s.g2;gear();if(!x)return false;if(!g.own[id]){if(mastered()<x.need){toast(`🔒 Първо научи още ${x.need-mastered()} ${x.need-mastered()===1?'урок':'урока'} с ★★.`);return false}if(s.tok<x.p){toast(`Трябват ти още ${x.p-s.tok} 🪙. Побеждавай чудовища и учи уроци.`);return false}s.tok-=x.p;g.own[id]=1;toast(`✨ ${esc(x.n)}: ${k==='w'?'удар '+x.atk+' ⚔️':'+'+x.hp+' ❤️'}!`)}
 if(k==='w')g.eq.w=id;else g.eq.a=id;save();G.maxHp=maxHp();G.hp=Math.min(G.maxHp,G.hp+(k==='a'?x.hp:0));snd('win');await swapHero(g.hero);return true}
function gearHint(){if(!G?.ui)return;const r=has('bag')&&has('shop')?['w','a'].map(nextGear).find(n=>n?.ready):null,b=G.ui.querySelector('.gBag');b?.classList.toggle('up',!!r);if(r&&!G.busy&&!G.battleCam&&G.t>12){const g=ST().g2;g.upSeen=g.upSeen||{};if(!g.upSeen[r.x.id]){g.upSeen[r.x.id]=1;save();toast(`<div class="gUpT">${itImg(r.k+':'+r.x.id)}<div>Готово за теб: ${esc(r.x.n)}!<small>Отвори 🎒 раницата и го вземи.</small></div></div>`,4600)}}}
function openForge(){if(!G||G.busy)return;const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gBook" style="--c:#c0622a"></div>`;G.root.append(ov);const c=ov.querySelector('.gCard');snd('open');const fin=()=>{ov.remove();G.busy=null};
 const row=(x,kind)=>{const g=ST().g2,own=g.own[x.id],on=(kind==='w'?g.eq.w:g.eq.a)===x.id,lock=mastered()<x.need;return `<button type="button" data-fg="${kind}:${x.id}" class="tb-${TR.ch(kind+':'+x.id)}" ${lock?'disabled':''}><span class="fgI">${itImg(kind+':'+x.id)}<span><b>${esc(x.n)}</b> ${TR.tag(kind+':'+x.id)}<small>${kind==='w'?'Удар '+upIt('w',x).atk+' ⚔️':'+'+upIt('a',x).hp+' ❤️'}</small></span></span><span class="s">${on?'✓ Носиш':own?'Сложи':lock?`🔒 ${x.need} урока ★★`:'🪙 '+x.p}</span></button>`};
 const draw=()=>{gear();c.innerHTML=`<div class="kk"><span>🔨 Ковачницата</span><button class="gB s" type="button" data-fx="1">✕</button></div><h2>По-силна екипировка</h2><p class="tx" style="font-size:16px">Колкото повече уроци научиш, толкова по-силни чудовища се появяват. Тук ставаш ${boy()?'готов':'готова'} за тях. 🪙 <b>${ST().tok}</b> · научени уроци: <b>${mastered()}</b></p><h4>Оръжия (по-силни заклинания)</h4><div class="gLes">${WEAP.map(x=>row(x,'w')).join('')}</div><h4>Броня (повече сърца)</h4><div class="gLes">${ARM.map(x=>row(x,'a')).join('')}</div>`};
 c.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.fx)return fin();const f=b.dataset.fg;if(!f)return;const [k,id]=f.split(':'),x=(k==='w'?WEAP:ARM).find(y=>y.id===id);
  if(await takeGear(k,id))draw()});
 G.busy={key:()=>{},esc:fin};prompt(null);draw()}

/* ---------- playing together: the other players' heroes, live ---------- */
let RM=null;const roomP=()=>RM?Promise.resolve(RM):(async()=>{try{RM=await window.claude?.use?.('room');RM?.on?.('g2inv',gotInvite);RM?.on?.('g2bld',e=>{if(!e?.sameTab)BD?.got(e?.data)});RM?.on?.('g2duel',e=>AR?.got(e));RM?.on?.('g2party',e=>PY?.got(e));RM?.on?.('g2race',e=>PY?PY.game('g2race',e,x=>RC?.got(x)):RC?.got(e));RM?.on?.('g2quiz',e=>PY?PY.game('g2quiz',e,x=>QZ?.got(x)):QZ?.got(e));RM?.on?.('g2sled',e=>PY?PY.game('g2sled',e,x=>SL?.got(x)):SL?.got(e));RM?.on?.('g2flex',gotFlex);RM?.on?.('g2hit',e=>{if(!G?.L||e.sameTab||e?.data?.land!==G.L.id)return;const o=G.others?.get(e.peer),w=RM.peers?.().find(p=>p.peer===e.peer);PL.got(o?.r,e.data,myKey(),esc(String(w?.presence?.atlas?.n||'Приятел').slice(0,20)))});RM?.on?.('g2f',gotFight);RM?.on?.('g2help',e=>{if(!G?.L||e?.data?.land!==G.L.id||e.sameTab)return;gain(0,5,G.me.o.position);toast(`🤝 ${esc(String(e.data.n||'Приятел').slice(0,24))} победи чудовище близо до теб. +5 🪙`)})}catch(e){RM=null}return RM})();
const others=()=>(RM?.peers?.()||[]).filter(p=>!p.sameTab&&p.presence?.atlas?.v2&&p.presence.atlas.on!==false);
const PM={idle:'idle',walk:'walk',run:'run',cast:'cast',hit:'hit',cheer:'cheer',jump:'jump',use:'use',die:'die'};
function cleanLook(lk){if(!lk||typeof lk!=='object')return null;const hs=HSTY.some(h=>h[0]===lk.hs)?lk.hs:'def',hc=/^#[0-9a-f]{6}$/i.test(String(lk.hc))?lk.hc:'#4a2a1a',o={hs,hc};if(lk.b==='m'||lk.b==='f')o.b=lk.b;if(Number.isInteger(lk.sk)&&lk.sk>=0&&lk.sk<5)o.sk=lk.sk;if(lk.xh)o.xh=1;for(const k of['wt','at'])if(Number.isInteger(lk[k])&&lk[k]>0&&lk[k]<5)o[k]=lk[k];return o}
function cleanWear(w){const o={};if(w&&typeof w==='object')for(const k in WEAR)if(WEAR[k].some(x=>x[0]===w[k]))o[k]=w[k];return o}
/* a hero to put on another stage: a friend by key, or the player */
async function rigOf(k){const a=k?others().find(p=>p.peer===k)?.presence.atlas:null,h=k?(HEROES.some(x=>x.id===a?.hero)?a.hero:'mage'):ST().g2.hero,lk=k?cleanLook(a?.lk):look(),r=await getRig(h,wearSt(h,k?cleanWear(a?.wr):undefined),lk||undefined);if(lk)applyLook(r,lk,h);return r}
function syncPeers(){if(!G?.L)return;G.others=G.others||new Map();const seen=new Set();
 for(const p of others()){const a=p.presence.atlas,hero=HEROES.some(h=>h.id===a.hero)?a.hero:'mage';if(a.land!==G.L.id)continue;seen.add(p.peer);let o=G.others.get(p.peer);const lk=cleanLook(a.lk),wr=cleanWear(a.wr),bd=PY?.badge(p.peer)||'',dk=hero+JSON.stringify(lk)+JSON.stringify(wr)+bd;
  if(o&&o.dk!==dk){if(o.r)G.scene.remove(o.r.o);if(o.pet)G.scene.remove(o.pet);if(o.mo)G.scene.remove(o.mo);G.others.delete(p.peer);o=null}
  if(!o){o={hero,a,dk};G.others.set(p.peer,o);const L=G.L;getRig(hero,wearSt(hero,wr),lk||undefined).then(r=>{if(!G||G.others.get(p.peer)!==o||G.L!==L)return;if(lk)applyLook(r,lk,hero);o.r=r;r.o.position.set(+a.x||0,L.H(+a.x||0,+a.z||0),+a.z||0);G.scene.add(r.o);const lb=label((bd||'🟢 ')+String(a.n||'Приятел').slice(0,24),'Ниво '+(+a.lv||1),bd?'#ffd97a':'#8dffb0');lb.position.y=2.9;lb.scale.multiplyScalar(.55);r.o.add(lb);o.lb=lb;play(r,'idle')});
   if(!G.hello?.has(p.peer)){(G.hello=G.hello||new Set()).add(p.peer);toast(`🟢 ${esc(String(a.n||'Приятел').slice(0,24))} е тук, в ${esc(G.L.ld.n)}!`)}}
  o.a=a}
 for(const [k,o] of G.others)if(!seen.has(k)){if(o.r)G.scene.remove(o.r.o);if(o.pet)G.scene.remove(o.pet);if(o.mo)G.scene.remove(o.mo);G.others.delete(k)}}
function peersTick(dt){if(!G?.others)return;const now=performance.now(),close=!!G.battleCam&&G.root.classList.contains('skA');/* no names in front of the close cameras */for(const p of others()){const o=G.others.get(p.peer);if(!o)continue;const a=p.presence.atlas;if(+a.x!==o.px||+a.z!==o.pz){const t=(now-(o.pt||now))/1000;if(o.pt&&t>.04&&t<1.2){o.vx=(+a.x-o.px)/t;o.vz=(+a.z-o.pz)/t}else{o.vx=0;o.vz=0}o.px=+a.x;o.pz=+a.z;o.pt=now}o.a=a}
 for(const o of G.others.values()){if(!o.r)continue;if(o.lb)o.lb.visible=!close;const r=o.r,a=o.a,ob=r.o,age=Math.min(.25,(now-(o.pt||now))/1000),mvg=a.mv==='walk'||a.mv==='run',x=(+a.x||0)+(mvg?(o.vx||0)*age:0),z=(+a.z||0)+(mvg?(o.vz||0)*age:0);const k=Math.min(1,dt*10),of=o.of;/* a friend's strike in a team fight moves the body away from its place */ob.position.x-=o.ox||0;ob.position.z-=o.oz||0;ob.position.x+=(x-ob.position.x)*k;ob.position.z+=(z-ob.position.z)*k;ob.position.x+=o.ox=of?.x||0;ob.position.z+=o.oz=of?.z||0;ob.position.y=G.L.H(ob.position.x,ob.position.z)+(+a.y>0?+a.y:0)+(of?.y||0);let d=(+a.r||0)-ob.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));ob.rotation.y+=d*k;
 const mv=PM[a.mv]||'idle';if(o.ps==='die'){if(r.name!=='die')play(r,'die',{once:true,hold:true})}else if(of){}else if(['cast','hit','cheer','jump','use'].includes(mv)){if(r.name!==mv&&!r.lock)play(r,mv,{once:true})}else play(r,mv);r.mx.update(dt);
 const mid=['cloud','carpet','star'].includes(a.mt)||carId(a.mt)?a.mt:'';if(mid!==(o.mid||'')){if(o.mo)G.scene.remove(o.mo);o.mid=mid;o.mo=mid?mountMesh(mid):null;if(o.mo)G.scene.add(o.mo)}const cr=o.mo?.userData.car;if(r.body)r.body.visible=!cr;if(o.mo){if(!cr)ob.position.y+=.55;o.mo.position.set(ob.position.x,ob.position.y-(cr?0:.05),ob.position.z);o.mo.rotation.y=ob.rotation.y;if(cr){const lx=o.lx??ob.position.x,lz=o.lz??ob.position.z,s=Math.sin(ob.rotation.y),c=Math.cos(ob.rotation.y),v=((ob.position.x-lx)*s+(ob.position.z-lz)*c)/Math.max(.001,dt);window.nkCars.anim(o.mo,clamp(v,-9,26),clamp(-d*3,-1,1),dt)}}o.lx=ob.position.x;o.lz=ob.position.z}}
function clearPeers(){if(G?.others){for(const o of G.others.values()){if(o.r)G.scene.remove(o.r.o);if(o.pet)G.scene.remove(o.pet);if(o.mo)G.scene.remove(o.mo)}G.others.clear()}}
/* in a team fight everybody stands in a place of their own: the steps of each strike are shown on every screen by itself, not sent */
const liveInfo=()=>{if(!G?.L||!G.me)return null;const sl=G.slot,p=sl||G.me.o.position;return {v2:1,...(PY?PY.wire():{}),ar:1,lv:lvl(),n:api().prof?.()?.n||'',land:G.L.id,hero:ST().g2.hero,lk:look(),wr:wear(),pt:PT?PT.wire():ST().g2.pet||'',mt:G.mountO&&!G.battleCam&&!(G.mountO.userData.car&&G.L.ld.cave)?ST().g2.mount||'':'',x:+p.x.toFixed(2),z:+p.z.toFixed(2),y:sl?0:+(G.jy||0).toFixed(2),r:+(sl?sl.r:G.me.o.rotation.y).toFixed(2),mv:sl?'idle':G.me.name||'idle'}};

/* ---------- big map ---------- */
/* drawn in nikol-map.js; this is what it may use from the game */
let MAP=null,UI=null;
const MX={G:()=>G,g2:()=>G2(),save:()=>save(),esc,snd:k=>snd(k),toast:t=>toast(t),prompt:t=>prompt(t),land:id=>land(id),les:l=>landLes(l),stars:l=>api().stars(l),locked:s=>!!locked(s),pct:l=>pct(l),saved:id=>!!G2().saved?.[id],
 life:L=>LF.D().site[L.id]||0,lifeMap:(L,f)=>{LF.map(L,f);if(L.id==='hub'){WN.map(f);NY.map(f);GI.map(L,f)}},puzMap:(L,f)=>PZ.map(L,f),visMap:(L,f)=>SK.map(L,f),chests:id=>7-treasureLeft(id),dng:id=>!!G2().dngAll?.['d_'+id],lands:()=>LANDS.filter(l=>!l.cave),friends:id=>others().filter(p=>p.presence.atlas.land===id).map(p=>String(p.presence.atlas.n||'Приятел').slice(0,16)),travel:id=>travel(id),
 aim(p){G.pick={x:p.x,z:p.z};G.goalP={x:p.x,z:p.z};G.beam.position.set(p.x,G.L.H(p.x,p.z)+30,p.z);G.beam.visible=true},
 /* fast travel inside a land: only to places you have already found */
 tp(p){const L=G.L,a=p.ry??Math.atan2(-p.x,-p.z),d=p.off||6,q=G.me.o.position,flash=G.ui.querySelector('.gFade');sparks(q.clone(),'#ffe27a',26,5);flash.innerHTML='';flash.style.opacity=1;snd('open');setTimeout(()=>{if(G?.L!==L)return;let x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;for(let i=0;i<12&&L.col.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+1);i++){const b=a+(i%2?1:-1)*(i+1)*.3;x=p.x+Math.sin(b)*(d+i*.6);z=p.z+Math.cos(b)*(d+i*.6)}q.set(x,L.H(x,z),z);G.me.o.rotation.y=Math.atan2(p.x-x,p.z-z);G.yaw=G.me.o.rotation.y+Math.PI;G.camP=null;G.move=null;if(G.pet)G.pet.position.copy(q);setTimeout(()=>{flash.style.opacity=0;sparks(q.clone(),'#ffe27a',26,5)},260)},520)}};
function openMap(tab){MAP.open(tab)}

/* ---------- the bag ---------- */
const TOME={inv:['🎒','Вещите ми','Всичко, което носиш в приключението.','#b0702c'],tst:['📅','Контролни','Кажи на книгата кога е контролното и тя ще те подготви.','#2f6fd6'],par:['👪','За родителя','Колко учи героят и кои уроци да повтори.','#2f8f5b'],bd:['🏅','Значки','Награди за смелост, ум и упоритост.','#d4a017'],hero:['🧙','Героят','Кой си ти в Звездното селце.','#7b4cc9'],sp:['✨','Заклинания','Магията идва от знанието. Всяко училище има свои същества.','#c0458a'],les:['📖','Уроци','Всеки урок е руна. Вземи ги всичките.','#a0662a'],pal:['🐾','Приятели','Победи чудовище без нито една грешка и то може да стане твой приятел.','#2f9e6b'],cr:['💎','Кристали','Шестте кристала на знанието, които Забравата открадна.','#1b8a9a'],st:['📜','Историята','Хрониката на твоето приключение.','#8a5a2b'],help:['❔','Как се играе','Кратко ръководство за млади магьосници.','#5a6170']};
const TGR=[['inv','it_chest','Раница',['inv']],['hero','it_a4','Герой',['hero']],['sp','it_cr_math','Магии',['sp','pal']],['les','it_book','Учене',['les','tst','cr']],['bd','it_trophy','Награди',['bd','st']],['par','it_cog','Още',['par','help']]];
const TORD=TGR.flatMap(g=>g[3]);
function openBag(tab='inv'){if(!G||G.busy)return;const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gBook gTome" style="--c:#7b4cc9"></div>`;let flip=0,sel=null,flt='all';G.root.append(ov);const c=ov.querySelector('.gCard');snd('open');
 const fin=()=>{ov.remove();G.busy=null};ov.addEventListener('click',e=>{if(e.target===ov)fin()});
 const draw=()=>{G._bsc=[...c.querySelectorAll('.pg')].map(e=>e.scrollTop);const s=ST(),tabs=TORD.map(k=>[k,TOME[k][1]]);
  let body='';if(tab==='tst')body=testsTab();else if(tab==='par')body=(TC?TC.parent():'')+parentTab();else if(tab==='inv')body=bagRight(sel,flt);
  else if(tab==='bd'){const g=s.g2,bd=g.badges||{};body=`<p>Значки: <b>${Object.keys(bd).length}</b> от ${ACH.length}. Всяка нова дава +20 🪙.</p><div class="gItems">${ACH.map(a=>`<div style="opacity:${bd[a.id]?1:.45}"><i>${bd[a.id]?a.i:'🔒'}</i>${esc(a.n)}<small>${esc(a.d)}</small></div>`).join('')}</div>`}
  else if(tab==='hero')body=`<div class="gMode"><button type="button" data-hm="classic" class="${s.g2.hero==='classic'?'on':''}"><i>👕</i>Обличай сам<small>Класически герой + отделни дрехи</small></button><button type="button" data-hm="skin" class="${s.g2.hero!=='classic'?'on':''}"><i>🎭</i>Готов костюм<small>Цял герой, както е</small></button></div>${hairUi()}${s.g2.hero==='classic'?wearUi():`<p class="gModeN">🎭 Носиш готов костюм, точно както е създаден. Балните рокли са тук: 👸 Принцеса, 🌹 Розова кралица и 🎀 Звезда на бала. За тениски, дънки, суитшърти и обувки избери <b>👕 Обличай сам</b>.</p><h4>🎭 Костюми</h4><div class="gHeroes">${HEROES.filter(h=>h.id!=='classic'&&(h.id!==NY.ID||NY.see())).map(h=>{const own=s.g2.heroes[h.id];return `<button type="button" data-hh="${h.id}" class="tb-${TR.ch('hero:'+h.id)} ${s.g2.hero===h.id?'on':''}">${UI.pic('hero',h.id)}${esc(h.n)}${TR.tag('hero:'+h.id)}<small>${s.g2.hero===h.id?'✓ Избран':own?'Избери':h.id===NY.ID?NY.tag():h.leg?'🔒 Тайната на Боса':'🪙 '+h.p}</small></button>`}).join('')}</div>`}`;
  else if(tab==='sp')body=`${(()=>{const all=ownedAll(),cur=spellsOwned().map(x=>x.id),auto=!Array.isArray(s.g2.deck)||!s.g2.deck.length;return `<h4>🃏 Твоето тесте за битка</h4><p style="font-size:14px">Натисни карта, за да я сложиш или махнеш. До 7 карти плюс ⚡ Искра, която е винаги вътре, за да имаш удар и без аура. ${auto?'<b>Сега: автоматично тесте</b> (най-силните ти карти).':`<b>Твое тесте: ${cur.length-1}/7</b>`}</p><div class="gDeck">${all.map(x=>{const on=cur.includes(x.id);return `<button type="button" data-dk="${x.id}" class="${on?'on':''}" style="--cc:${x.c}"><i>${x.i}</i><b>${esc(x.n)}</b><small>${x.id==='spark'?'винаги':spCost(x)+' ✨'}</small></button>`}).join('')}</div>${auto?'':'<button type="button" class="gB s" data-dk="auto" style="margin:6px 0 10px">↺ Автоматично тесте</button>'}`})()}<p>В битка избираш заклинание, а верният отговор го изстрелва. Всяко училище има учител в селото си. Уроците от тази земя ти дават знание (XP), а със знанието учителят те учи да призоваваш магически същества.</p>${LANDS.filter(ld=>SCHOOL[ld.sub]).map(ld=>`<h4 style="margin:10px 0 4px">${ld.i} ${esc(ld.n)} · 🎓 ${esc(SCHOOL[ld.sub].t)}</h4><div class="gLes">${SCHOOL[ld.sub].sp.map(x=>{const ok=learned()[x.id];return `<div style="opacity:${ok?1:.5}"><b>${x.i} ${esc(x.n)}</b> · ${ok?esc(x.d):teachable(ld).includes(x)?'✨ Готово! Иди при учителя.':`🔒 ${x.xp} XP знание (сега ${schoolXP(ld)})`}</div>`}).join('')}</div>`).join('')}<h4 style="margin:10px 0 4px">🏫 Академия</h4><div class="gLes">${SPELLS.map(x=>{const ok=mastered()>=x.need;return `<div style="opacity:${ok?1:.5}"><b>${x.i} ${esc(x.n)}</b> · ${ok?esc(x.d)+(x.cd?` (почива ${x.cd} въпроса)`:''):`🔒 Научи ${x.need} ${x.need===1?'урок':'урока'} с ★★`}</div>`}).join('')}</div>`;
  else if(tab==='les')body=(TC?TC.panel():'')+LANDS.filter(l=>landLes(l).length).map(l=>`<h4>${l.i} ${esc(l.n)} ${s.g2.saved[l.id]?'💎':''}</h4><div class="gLes">${landLes(l).map(x=>{const st=api().stars(x);return `<button type="button" data-hl="${x.k}"><span>${esc(x.ico||'')} ${esc(x.n)}</span><span class="s">${'★'.repeat(st)}${'☆'.repeat(3-st)}${s.g2.pst?.['p_'+x.k]?' · 🏯'+'⭐'.repeat(s.g2.pst['p_'+x.k]):''}</span></button>`}).join('')}</div>`).join('')+'<p style="font-size:14px;opacity:.75">Натисни урок, за да те заведе до светилището му.</p>';
  else if(tab==='st')body=`<p>Историята на Звездното селце. Майстор Боян на площада ти дава всяка следваща глава.</p><div class="gLes">${CH.map((c,i)=>`<div style="opacity:${i<=chI()?1:.45}"><b>${i<chI()?'✅':i===chI()?'📜':'🔒'} Глава ${i+1}: ${esc(c.t)}</b> · ${i<chI()?'Завършена':i===chI()?esc(c.txt)+` (${Math.min(c.n(),c.need)}/${c.need})`:'Още е скрита'}</div>`).join('')}</div>`;
  else if(tab==='pal'){const cre=s.g2.cre||{},n=CBOOK.filter(k=>cre[k]).length;body=PT.card()+`<p>Събрани: <b>${n} от ${CBOOK.length}</b>. Избраният приятел идва в битките и на всеки 3 верни отговора удря с теб (+1).</p><div class="gPal">${CBOOK.map(k=>cre[k]?`<button type="button" data-bud="${k}" class="${s.g2.buddy===k?'on':''}"><i>${CICO[k]||'🐾'}</i><b>${esc(CNM(k))}</b><small>×${cre[k]}${CRE[k]?.tr?' · '+esc(TRICK[CRE[k].tr].split(':')[0]):''}</small><em>${s.g2.buddy===k?'✅ В битка с теб':'Вземи в битка'}</em></button>`:`<div class="un"><i>❔</i><b>???</b><small>Още не е намерен</small></div>`).join('')}</div>`}
  else if(tab==='cr')body=`<p>Върни всичките 6 кристала, за да станеш Архимаг.</p><div class="gCr">${LANDS.filter(l=>l.sub).map(l=>`<div class="${s.g2.saved[l.id]?'on':''}"><i>💎</i>${esc(l.n)}<br><small>${s.g2.saved[l.id]?'Спасена':landLes(l).length?Math.round(pct(l)*100)+'%':'Скоро'}</small></div>`).join('')}</div>`;
  else body=`<div class="gLes"><div><b>🚶 Ходене:</b> WASD или стрелките · Shift за тичане · Space за скок. Можеш и просто да натиснеш на земята.</div><div><b>🖱️ Камера:</b> влачи с мишката, колелцето приближава.</div><div><b>✋ Действие:</b> E или натисни жълтия бутон долу.</div><div><b>🗺️ Карта:</b> M или кръгчето горе вдясно.</div><div><b>📜 Урок:</b> първо четеш свитъка (теорията), после идва практиката: битка с пазителя.</div><div><b>⚡ Битки:</b> избери заклинание (Q, W, E…), после отговори (1–4). Верният отговор го изстрелва.</div><div><b>💪 Растеш:</b> всеки научен урок прави чудовищата по-силни. Купи по-добро оръжие и броня при ковача.</div></div>`;
  const gp=TGR.find(g=>g[3].includes(tab))||TGR[0],sub=gp[3].length>1?`<div class="tmSub">${gp[3].map(k=>`<button type="button" data-ht="${k}" class="${k===tab?'on':''}">${TOME[k][1]}</button>`).join('')}</div>`:'';const ti=TOME[tab]||TOME.inv,ix=tabs.findIndex(t=>t[0]===tab),h=HEROES.find(x=>x.id===s.g2.hero)||HEROES[0];
  c.innerHTML=`<div class="tmTop"><span>📖 Книгата на героя</span><button class="gB s" type="button" data-hx="1" aria-label="Затвори">✕ Затвори</button></div><div class="tmMarks">${TGR.map(([k,im,n,l])=>`<button type="button" data-ht="${k}" class="${l.includes(tab)?'on':''}"><img src="assets/ui/${im}.webp${V}" alt="">${n}</button>`).join('')}</div>
  <div class="tmPages ${tab==='inv'||tab==='hero'?'inv':''}"><div class="pg l">${tab==='inv'||tab==='hero'?bagLeft()+'<!--':''}<div class="ic">${ti[0]}</div><h2>${esc(ti[1])}</h2><p class="sub">${esc(ti[2])}</p><div class="orn">❦</div><div class="who"><i>${h.i}</i><b>${esc(myN())}</b><small>Ниво ${lvl()} · ${esc(rank())}</small><span>🪙 ${s.tok} · 🔮 ${allRunes()} руни · 💎 ${Object.keys(s.g2.saved||{}).length}/6</span></div>${tab==='inv'||tab==='hero'?'-->':''}<div class="pn">— ${ix*2+1} —</div></div><div class="pg r${flip?' flip'+(flip<0?' back':''):''}">${sub}${body}<div class="pn">— ${ix*2+2} —</div></div></div>
  <div class="tmFoot"><button type="button" data-hp="-1" ${ix<=0?'disabled':''}>◀ Назад</button><span>Страница ${ix+1} от ${tabs.length} · ← → обръщат</span><button type="button" data-hp="1" ${ix>=tabs.length-1?'disabled':''}>Напред ▶</button></div>`;if(G._bt===tab&&G._bsc)c.querySelectorAll('.pg').forEach((e,k)=>{if(G._bsc[k])e.scrollTop=G._bsc[k]});G._bt=tab;flip=0};
 const turn=dir=>{const T2=TORD,i=T2.indexOf(tab)+dir;if(i<0||i>=T2.length)return;tab=T2[i];flip=dir;snd('open');draw()};
 c.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,s=ST();if(d.hx)fin();if(d.hp){turn(+d.hp);return}if(d.it){sel=d.it;snd('open');draw();return}if(d.dk){const g=s.g2;if(d.dk==='auto'){delete g.deck;save();snd('open');draw();return}if(d.dk==='spark'){toast('⚡ Искра винаги е в тестето.');return}let dk=Array.isArray(g.deck)&&g.deck.length?g.deck.slice():spellsOwned().map(x=>x.id).filter(x=>x!=='spark');if(dk.includes(d.dk))dk=dk.filter(x=>x!==d.dk);else{if(dk.length>=7){toast('🃏 Тестето е пълно: 7 карти. Махни една първо.');return}dk.push(d.dk)}g.deck=dk;save();snd('coin');draw();return}if(d.rot){G.prevA=((G.prevA||0)+(+d.rot)*Math.PI/4)%(Math.PI*2);snd('open');draw();return}if(d.bud){if((s.g2.cre||{})[d.bud]){s.g2.buddy=d.bud;save();snd('coin');toast(`🐾 ${esc(CNM(d.bud))} идва с теб в битките!`)}draw();return}if(d.wr){const [k,v]=d.wr.split(':');const w=wear();if(k!=='reset'&&!wOwn(k,v)){const pr=WEAR[k].find(x=>x[0]===v)[3];if(G.wcf!==d.wr){G.wcf=d.wr;snd('open');draw();return}G.wcf=null;if((s.tok||0)<pr){toast(`Трябват ${pr} 🪙. Спечели монети от уроци, чудовища и сандъци!`);draw();return}s.tok-=pr;(s.g2.wown=s.g2.wown||{})[d.wr]=1;toast(`🛍️ Купи: ${esc(WEAR[k].find(x=>x[0]===v)[1])}!`)}G.wcf=null;if(k==='reset')ST().g2.wear={};else w[k]=v;save();snd('coin');await swapHero(s.g2.hero);draw();return}if(d.lb||d.sk){const L=look();if(d.lb)L.b=d.lb;if(d.sk)L.sk=+d.sk;save();snd('coin');await swapHero(s.g2.hero);draw();return}if(d.hs||d.hc){const L=look();if(d.hs)L.hs=d.hs;if(d.hc){L.hc=d.hc;if(L.hs==='def')L.hs='short'}save();snd('coin');await swapHero(s.g2.hero);draw();return}if(d.iuse){fin();useToy(d.iuse);return}if(d.iflt){flt=d.iflt;sel=null;snd('open');draw();return}if(d.ieq){const [k,id]=d.ieq.split(':');if(await takeGear(k,id))sel=d.ieq;draw();return}if(d.ht){const T2=TORD;flip=T2.indexOf(d.ht)<T2.indexOf(tab)?-1:1;tab=d.ht;snd('open');draw()}if(d.tdel){s.g2.tests=(s.g2.tests||[]).filter(t=>t.id!==d.tdel);save();draw();goal(true)}if(d.tadd){const t=c.querySelector('[name=tt]').value.trim()||'Контролно',dd=c.querySelector('[name=td]').value,ks=[...c.querySelectorAll('.gTL input:checked')].map(x=>x.value);if(!dd||!ks.length){toast('Избери дата и поне един урок');return}s.g2.tests=s.g2.tests||[];s.g2.tests.push({id:'t'+Date.now(),t,d:dd,keys:ks});save();snd('win');toast(`📅 Записано: ${esc(t)}`);draw();goal(true)}if(d.imnt){s.g2.mount=s.g2.mount===d.imnt?null:d.imnt;save();mountSet();draw()}if(d.hmus){s.g2.mute=!s.g2.mute;save();draw()}if(d.ipet){s.g2.pet=s.g2.pet===d.ipet?null:d.ipet;save();petSet();draw()}if(d.hgo==='shop'){fin();openShop()}
  if(d.hh){const h=HEROES.find(x=>x.id===d.hh);if(h.leg&&!s.g2.heroes[h.id]){h.id===NY.ID?NY.info():bossSkin();return}if(!s.g2.heroes[h.id]){if(s.tok<h.p){toast(`Трябват ти още ${h.p-s.tok} 🪙`);return}s.tok-=h.p;s.g2.heroes[h.id]=1;snd('coin')}nyBody(h.id);s.g2.hero=h.id;if(h.id!=='classic')s.g2.skin=h.id;s.g2.picked=1;save();await swapHero(h.id);draw()}
  if(d.hm){const nh=d.hm==='classic'?'classic':(s.g2.skin&&s.g2.heroes[s.g2.skin]?s.g2.skin:'mage');nyBody(nh);if(s.g2.hero!==nh){if(s.g2.hero!=='classic')s.g2.skin=s.g2.hero;s.g2.heroes.classic=1;s.g2.heroes[nh]=1;s.g2.hero=nh;save();snd('coin');await swapHero(nh)}draw();return}
  if(d.hl){const ld=landOf(d.hl);fin();if(ld&&ld.id!==G.L.id){await travel(ld.id)}const sh=G.L.shrines.find(x=>x.k===d.hl);if(sh){G.goalP={x:sh.x,z:sh.z};G.beam.visible=true;G.beam.position.set(sh.x,G.L.H(sh.x,sh.z)+30,sh.z);G.move={x:sh.x,z:sh.z,then:{kind:'shrine',s:sh}}}}});
 G.busy={key:k=>{if(k==='b')fin();if(k==='arrowright')turn(1);if(k==='arrowleft')turn(-1)},esc:fin};prompt(null);draw()}

/* ---------- a real 3D picture of the hero for the book ---------- */
function heroShot(ang=0){try{const me=G.me?.o;if(!me)return null;const key=ST().g2.hero+'|'+(G.me.dress||'')+'|'+JSON.stringify(ST().g2.wear||{})+JSON.stringify(ST().g2.look||{})+'|'+ang.toFixed(2);G.shots=G.shots||{};if(G.shots[key])return G.shots[key];
 const par=me.parent,pos=me.position.clone(),rot=me.rotation.y,sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x6a5a8a,1.15));const dl=new T.DirectionalLight(0xfff1d6,1.3);dl.position.set(3,6,6);sc.add(dl);const rl=new T.DirectionalLight(0xb9a0ff,.7);rl.position.set(-4,3,-3);sc.add(rl);
 par?.remove(me);me.position.set(0,0,0);me.rotation.y=.45+ang;if(G.me.people){const q=G.me;q.mx.stopAllAction();q.acts.idle.reset().setEffectiveWeight(1).play();q.mx.update(.6)}sc.add(me);me.updateMatrixWorld(true);const box=new T.Box3().setFromObject(me),h=Math.max(.5,box.max.y-box.min.y),W=300,H=380,rt=new T.WebGLRenderTarget(W,H),cam=new T.PerspectiveCamera(28,W/H,.1,200);cam.position.set(0,box.min.y+h*.56,h*2.3);cam.lookAt(0,box.min.y+h*.5,0);
 const R=G.R,old=R.getRenderTarget(),oc=R.getClearColor(new T.Color()),oa=R.getClearAlpha();R.setRenderTarget(rt);R.setClearColor(0x000000,0);R.clear();R.render(sc,cam);const px=new Uint8Array(W*H*4);R.readRenderTargetPixels(rt,0,0,W,H,px);R.setRenderTarget(old);R.setClearColor(oc,oa);
 if(G.me.people){const q=G.me;q.mx.stopAllAction();q.cur=null;q.name='';q.lock=0;play(q,'idle')}sc.remove(me);me.position.copy(pos);me.rotation.y=rot;par?.add(me);rt.dispose();
 const lut=new Uint8Array(256);for(let i=0;i<256;i++)lut[i]=Math.round(255*Math.pow(i/255,1/2.2));const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),im=x.createImageData(W,H);
 for(let y=0;y<H;y++){const src=(H-1-y)*W*4,dst=y*W*4;for(let k=0;k<W*4;k+=4){im.data[dst+k]=lut[px[src+k]];im.data[dst+k+1]=lut[px[src+k+1]];im.data[dst+k+2]=lut[px[src+k+2]];im.data[dst+k+3]=px[src+k+3]}}
 x.putImageData(im,0,0);return G.shots[key]=cv.toDataURL()}catch(e){console.warn(e);return null}}
const RAR=['c','r','e','l','m'],RARN={c:'Обикновено',r:'Рядко',e:'Епично',l:'Легендарно',m:'Митично'};
function bagItems(){const s=ST(),g=s.g2,I=inv(),out=[];gear();
 WEAP.map(x=>upIt('w',x)).forEach((x,i)=>{if(g.own[x.id])out.push({id:'w:'+x.id,i:x.i,n:x.n,r:RAR[i],cat:'⚔️ Оръжие',d:`Удар ${x.atk}. Колкото по-силно е оръжието, толкова повече боли всяко заклинание.`,on:g.eq.w===x.id,act:g.eq.w===x.id?null:['ieq','w:'+x.id,'⚔️ Вземи го']})});
 ARM.map(x=>upIt('a',x)).forEach((x,i)=>{if(g.own[x.id])out.push({id:'a:'+x.id,i:x.i,n:x.n,r:RAR[i],cat:'🛡️ Броня',d:`+${x.hp} ❤️ живот в битките.`,on:g.eq.a===x.id,act:g.eq.a===x.id?null:['ieq','a:'+x.id,'🛡️ Облечи я']})});
 TOYS.forEach(x=>{const n=(g.toys||{})[x.id];if(n)out.push({id:'toy:'+x.id,i:x.i,n:x.n,r:x.r,cat:'🎁 Вълшебна играчка',d:x.d+' Всяко използване харчи 1 заряд.',cnt:n,act:['iuse',x.id,'✨ Използвай']})});
 POTS.forEach((x,i)=>{if(I[x.id])out.push({id:'p:'+x.id,i:x.i,n:x.n,r:i?'r':'c',cat:'🧪 Отвара',d:x.d,cnt:I[x.id]})});
 PETS.forEach((x,i)=>{if((g.pets||{})[x.id])out.push({id:'pet:'+x.id,i:x.i,n:x.n,r:i>=5?'l':i>=3?'e':'r',cat:'🐾 Любимец',d:'Върви с теб навсякъде из земите.',on:g.pet===x.id,act:['ipet',x.id,g.pet===x.id?'Остави го вкъщи':'🐾 Вземи го с теб']})});
 MOUNTS.forEach((x,i)=>{if((g.mounts||{})[x.id])out.push({id:'m:'+x.id,i:x.i,n:x.n,r:i>=2?'l':'e',cat:'☁️ Возило',d:x.d,on:g.mount===x.id,act:['imnt',x.id,g.mount===x.id?'Слез':'☁️ Качи се']})});
 Object.entries(g.relic||{}).forEach(([id,n])=>{const l=land(id);if(l)out.push({id:'t:'+id,i:'🏆',n:'Трофей: '+l.n,r:'l',cat:'🏆 Трофей',d:`Победи пазителя на ${l.n} до ниво ${n}. Всяко ново ниво прави сандъка по-богат.`,cnt:n})});
 LANDS.filter(l=>l.sub&&g.saved[l.id]).forEach(l=>out.push({id:'cr:'+l.id,i:'💎',n:'Кристал: '+l.n,r:'l',cat:'💎 Кристал на знанието',d:'Върна го, като научи всички уроци в тази земя и победи Сянката.'}));
 const tc=Object.keys(g.tc||{}).length;if(tc)out.push({id:'tc',i:'🧰',n:'Намерени съкровища',r:'c',cat:'🧰 Съкровища',d:'Скритите сандъци из земите. Във всяка земя има 7.',cnt:tc});
 out.forEach(x=>{if(/^(w|a|pet|m|toy):/.test(x.id)){x.r=TR.ch(x.id);x.te=TR.effect(x.id)}});return out}
/* the hero standing in the land where you are right now */
function heroScene(c=''){const ld=G.L?.ld,id=ld?.pagoda||ld?.cave?ld.of:ld?.id,bg=LANDS.some(l=>l.id===id&&(l.sub||l.id==='hub'))?id:'hub',img=heroShot(G.prevA||0);
 return `<div class="hsc ${c}" style="background-image:url(assets/ui/bg_${bg}.webp${V})"><i class="sh"></i>${img?`<img alt="Твоят герой" src="${img}">`:''}<button type="button" class="rt l" data-rot="-1" aria-label="Завърти наляво">⟲</button><button type="button" class="rt r" data-rot="1" aria-label="Завърти надясно">⟳</button></div>`}
function bagLeft(){const s=ST(),g=s.g2,gr=gear(),pet=PETS.find(x=>x.id===g.pet),mt=MOUNTS.find(x=>x.id===g.mount),tot=LANDS.filter(l=>l.sub).reduce((a,l)=>a+landLes(l).length,0)||1;
 const st=(n,v,k,mx)=>`<div class="st"><span>${n}</span><b>${v}</b><span class="bar"><i style="width:${Math.max(3,Math.min(100,k/mx*100))}%"></i></span></div>`;
 const slot=(c,id,r,n)=>`<button type="button" class="slot ${c} ${id?'r-'+r:'em'}" ${id?`data-it="${id}"`:'data-hgo="shop"'} aria-label="${n}">${id?itImg(id):'＋'}<small>${n}</small></button>`;
 return `<div class="hdoll">${heroScene()}${slot('sw','w:'+gr.w.id,TR.ch('w:'+gr.w.id),'Оръжие')}${slot('sa','a:'+gr.a.id,TR.ch('a:'+gr.a.id),'Броня')}${slot('sp',pet&&'pet:'+pet.id,pet&&TR.ch('pet:'+pet.id),'Любимец')}${slot('sm',mt&&'m:'+mt.id,mt&&TR.ch('m:'+mt.id),'Возило')}<div class="dnm"><b>${esc(myN())}</b><small>Ниво ${lvl()} · ${esc(rank())}</small></div></div>
 <div class="stats">${st('Сила',gr.w.atk,gr.w.atk,6)}${st('Живот',maxHp(),maxHp(),11)}${lvl()>=LVMAX?st('Ниво','Макс',100,100):st('До следващо ниво',(s.xp%100)+'/100',s.xp%100,100)}${st('Руни',allRunes()+'/'+tot,allRunes(),tot)}</div>
 <div class="purse"><span>🪙 <b>${s.tok}</b></span><span>💎 <b>${Object.keys(g.saved||{}).length}</b>/6</span><span>🏅 <b>${Object.keys(g.badges||{}).length}</b></span></div>`}
/* what is still waiting to be found, so the book shows what to look for */
function bagHidden(){const g=ST().g2,o=[];TOYS.forEach(x=>{if(!(g.toys||{})[x.id])o.push({id:'toy:'+x.id,n:x.n,r:x.r,cat:'Вълшебна играчка',d:'Скрита е в някой сандък. Победи пазител на подземие или пагода.',lk:1})});PETS.forEach((x,i)=>{if(!(g.pets||{})[x.id])o.push({id:'pet:'+x.id,n:x.n,r:i>=5?'l':i>=3?'e':'r',cat:'Любимец',d:`При Ива в магазина: 🪙 ${x.p}${mastered()<x.need?`, след ${x.need} ${x.need===1?'руна':'руни'}`:''}.`,lk:1})});MOUNTS.forEach((x,i)=>{if(!(g.mounts||{})[x.id])o.push({id:'m:'+x.id,n:x.n,r:i>=2?'l':'e',cat:'Возило',d:`При Ива в магазина: 🪙 ${x.p}${mastered()<x.need?`, след ${x.need} ${x.need===1?'руна':'руни'}`:''}.`,lk:1})});o.forEach(x=>x.r=TR.ch(x.id));return o}
function gearPath(k,sel){const A=k==='w'?WEAP:ARM,g=ST().g2,n=nextGear(k),eq=k==='w'?g.eq.w:g.eq.a,val=x=>k==='w'?'Удар '+x.atk:'+'+x.hp+' ❤️';
 const top=n?`<div class="gpN ${n.ready?'rd':''}">${itImg(k+':'+n.x.id)}<div><small>${n.ready?'Готово за теб':'Следваща цел'}</small><b>${esc(n.x.n)}</b><em>${val(n.x)}</em>${n.ready?`<button type="button" class="gB" data-ieq="${k}:${n.x.id}">Вземи за 🪙 ${n.x.p}</button>`:`<span class="nd">${n.miss?`🔮 ${n.runes} от ${n.x.need} руни`:`🪙 ${ST().tok} от ${n.x.p}`}</span><span class="bar"><i style="width:${Math.max(3,(n.miss?n.runes/n.x.need:ST().tok/n.x.p)*100)}%"></i></span>`}</div></div>`:`<div class="gpN rd">${itImg(k+':'+A[4].id)}<div><small>Най-доброто</small><b>${esc(A[4].n)}</b><em>${val(A[4])}</em></div></div>`;
 return `<div class="gp">${top}<div class="gpL">${A.map((x,i)=>`<button type="button" class="r-${TR.ch(k+':'+x.id)} ${g.own[x.id]?'own':'lk'} ${eq===x.id?'on':''} ${sel===k+':'+x.id?'sel':''}" data-it="${k}:${x.id}" aria-label="${esc(x.n)}">${itImg(k+':'+x.id)}</button>`).join('')}</div></div>`}
function bagRight(sel,flt='all'){const s=ST(),g=s.g2,F={all:()=>1,toy:x=>/^toy:/.test(x.id),pet:x=>/^(pet|m|p):/.test(x.id),tro:x=>/^(t|cr):|^tc$/.test(x.id)},own=bagItems(),all=own.filter(x=>!/^[wa]:/.test(x.id)),hid=bagHidden(),seen=g.seenIt||(g.seenIt={}),f=F[flt]||F.all,its=[...all.filter(f),...(flt==='tro'?[]:hid.filter(f))];
 let it=its.concat(own).find(x=>x.id===sel);if(!it&&/^[wa]:/.test(sel||'')){const [k,id]=sel.split(':'),A=k==='w'?WEAP:ARM,i=A.findIndex(x=>x.id===id),x=A[i];if(x)it={id:sel,n:x.n,r:RAR[i],cat:k==='w'?'Оръжие':'Броня',d:`${k==='w'?'Удар '+x.atk:'+'+x.hp+' ❤️'} · 🪙 ${x.p}${mastered()<x.need?` · нужни са ${x.need} руни, имаш ${mastered()}`:''}`,act:mastered()>=x.need?['ieq',sel,'Вземи за 🪙 '+x.p]:null}}
 const det=it?`<div class="ivD r-${it.r}">${itImg(it.id,it.lk?'dim':'')}<div><small class="rr">${RARN[it.r]} · ${esc(it.cat.replace(/^[^\p{L}]+/u,''))}</small><b>${esc(it.n)}${it.cnt>1?` × ${it.cnt}`:''}</b><p>${esc(it.d)}</p>${it.te?`<span class="te">${esc(it.te)}</span>`:''}</div>${it.act?`<button class="gB" type="button" data-${it.act[0]}="${it.act[1]}">${esc(it.act[2])}</button>`:it.on?'<span class="eq">✓ Носиш го</span>':''}</div>`:'';
 const chips=[['all','Всичко'],['toy','Играчки'],['pet','Любимци и отвари'],['tro','Трофеи']].map(([k,n])=>`<button type="button" class="${k===flt?'on':''}" data-iflt="${k}">${n} <u>${all.filter(F[k]).length}</u></button>`).join('');const nw=new Set(own.filter(x=>!seen[x.id]).map(x=>x.id));own.forEach(x=>seen[x.id]=1);save();
 return `<div class="gpW">${gearPath('w',sel)}${gearPath('a',sel)}</div>${det}<div class="ivF">${chips}</div>${its.length?`<div class="ivG">${its.map(x=>`<button type="button" class="ivS r-${x.r} ${x.lk?'lk':''} ${x.id===it?.id?'sel':''} ${x.on?'on':''}" data-it="${x.id}" title="${esc(x.n)}">${itImg(x.id)}${x.cnt>1?`<u>${x.cnt}</u>`:''}${x.on?'<s>✓</s>':''}${nw.has(x.id)?'<b class="nw">НОВО</b>':''}</button>`).join('')}</div>`:'<p class="ivE">Още няма трофеи. Победи пазителя на някое подземие и първата купа ще се появи тук.</p>'}
 ${TR.legend()}<div class="ivBtns"><button class="gB" type="button" data-hgo="shop">Магазинът на Ива</button><button class="gB s" type="button" data-hmus="1">${g.mute?'🔇 Музиката е спряна':'🎵 Музиката свири'}</button></div>`}

/* ---------- floating motes of light around the hero ---------- */
function motesTick(dt){if(!G?.me||!G.scene)return;if(!G.motes){glow('#fff',1);const n=150,ps=new Float32Array(n*3),c=G.me.o.position;for(let i=0;i<n;i++){ps[i*3]=c.x+(Math.random()-.5)*64;ps[i*3+1]=c.y+Math.random()*16;ps[i*3+2]=c.z+(Math.random()-.5)*64}const gm=new T.BufferGeometry();gm.setAttribute('position',new T.BufferAttribute(ps,3));
  G.motes=new T.Points(gm,new T.PointsMaterial({size:.42,map:glowT,color:0xfff1b0,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));G.motes.frustumCulled=false;G.scene.add(G.motes)}
 const ld=G.L?.ld,col=ld?.cave?'#d2a8ff':ld?.id==='hub'||!ld?'#fff1b0':ld.c;if(G.motesC!==col){G.motes.material.color.set(col).lerp(new T.Color('#ffffff'),.45);G.motesC=col}
 const P=G.motes.geometry.attributes.position,a=P.array,t=G.t,c=G.me.o.position;for(let i=0;i<a.length;i+=3){a[i+1]+=dt*(.25+(i%7)*.06);a[i]+=Math.sin(t*.6+i)*dt*.35;a[i+2]+=Math.cos(t*.5+i)*dt*.3;
  if(a[i]-c.x>32)a[i]-=64;else if(a[i]-c.x<-32)a[i]+=64;if(a[i+2]-c.z>32)a[i+2]-=64;else if(a[i+2]-c.z<-32)a[i+2]+=64;if(a[i+1]>c.y+16||a[i+1]<c.y-3)a[i+1]=c.y-1}P.needsUpdate=true}

/* ---------- a gentle start: new players get one thing at a time ---------- */
const FEAT=[['bag',()=>mastered()>=1,'🎒 Раницата','Тук са вещите ти, заклинанията и уроците.'],
 ['deck',()=>mastered()>=1&&ST().g2.fights>=2,'✨ Тестето','В битка избираш карта. Верните отговори дават ✨ аура за по-силните.'],
 ['shop',()=>chI()>=1||mastered()>=2,'🛒 Магазинът и ковачът','Ива продава отвари и любимци, а Митко кове оръжия и брони.'],
 ['mis',()=>chI()>=2||mastered()>=2,'📜 Мисиите','Тук избираш накъде да тръгнеш.'],
 ['atk',()=>mastered()>=2,'⚔️ Удар на шега','Бутни приятел за смях. Никой не губи сърца.'],
 ['fr',()=>mastered()>=2,'👥 Приятелите','Виж кой играе сега и му помогни в битка.'],
 ['sky',()=>mastered()>=2,'🌟 Редки посетители','Понякога в земите идват редки животни. Приближи се бавно!'],
 ['vil',()=>mastered()>=3,'🏗️ Твоето село','До къщата ти се отвори нов портал: там строиш каквото си измислиш.']];
const vilOk=()=>unl().all||mastered()>=3||(ST().g2.bld||[]).length>0;
function unl(){const s=ST(),g=s.g2;if(!g.unl){g.unl=(g.intro||s.xp>0||mastered()>0||Object.keys(g.saved||{}).length)?{all:1}:{};save()}return g.unl}
const has=f=>{const u=unl();return !!(u.all||u[f])};
/* Chris asked for these players (Kris, Ceko, Dan) to be at the maximum level with everything unlocked (2026-12-22).
   Their progress from before stays inside the save as g2.before. */
const MAXED=['krisg','pfbb4f287c9','pf044731716'],BOSS1='pfbb4f287c9';
/* Рашков's look cannot be bought: every lesson with three stars, every pagoda star, and a win over him at full strength */
function bossProg(){const g=ST().g2,L=LESS();return {les:[L.filter(l=>api().stars(l)>=3).length,L.length],pag:[L.reduce((n,l)=>n+(+(g.pst||{})['p_'+l.k]||0),0),L.length*3],win:[g.rashW?1:0,1]}}
function bossGrant(){const g=ST().g2;if(g.heroes.rashkov)return false;const p=bossProg(),done=Object.values(p).every(([a,b])=>b>0&&a>=b);if(!done&&api().who()!==BOSS1)return false;g.heroes.rashkov=1;save();snd('win');title('👑 Легендарен костюм!','Рашков, Босът вече е твой');toast('👑 Облечи го от чантата: 🎭 Готов костюм.',6000);return true}
function bossSkin(){const p=bossProg(),row=(i,t,[a,b])=>`<div class="bsR ${a>=b?'ok':''}"><i>${a>=b?'✅':i}</i><span>${t}</span><b>${a} / ${b}</b></div>`,ov=document.createElement('div'),was=G.busy;ov.className='gOv';ov.innerHTML=`<div class="gCard gBook" style="--c:#c8921e;text-align:center;max-width:460px"><div class="bsP">${UI.pic('hero','rashkov')}</div><h2 style="margin:4px 0">👑 Рашков, Босът</h2><p class="tx" style="margin:0 0 10px">Легендарен костюм. Не се купува, само се заслужава.</p>${row('⭐','Всички уроци с ★★★',p.les)}${row('🏯','Всички звезди от пагодите',p.pag)}${row('⚔️','Победа над Рашков с пълна сила в Арената',p.win)}<button class="gB" type="button" data-x="1" style="margin-top:12px">Приемам предизвикателството</button></div>`;G.root.append(ov);snd('open');const fin=()=>{ov.remove();G.busy=was};ov.onclick=e=>{if(e.target===ov||e.target.closest('[data-x]'))fin()};G.busy={key:k=>{if(k==='enter')fin()},esc:fin}}
function maxGrant(){const s=ST(),g=s.g2;if(g.max100||!MAXED.includes(api().who()))return false;const copy=JSON.stringify(s);s.xp=Math.max(s.xp||0,(LVMAX-1)*100);s.tok=Math.max(s.tok||0,5000);s.log=s.log||{};LESS().forEach(l=>{if(!ok2(l))s.log[l.k]={best:l.q||8,times:s.log[l.k]?.times||1,last:s.log[l.k]?.last||today2()}});
 g.unl={all:1};g.intro=1;gear();[...WEAP,...ARM].forEach(x=>g.own[x.id]=1);g.eq.w=WEAP[WEAP.length-1].id;g.eq.a=ARM[ARM.length-1].id;HEROES.forEach(h=>{if(!h.leg)g.heroes[h.id]=1});wear();for(const k in WEAR)WEAR[k].forEach(o=>{if(o[3])g.wown[k+':'+o[0]]=1});g.hown=g.hown||{};for(const k in HOMEI)HOMEI[k][1].forEach(o=>{if(o[3])g.hown[k+':'+o[0]]=1});
 g.pets=g.pets||{};PETS.forEach(p=>g.pets[p.id]=1);g.mounts=g.mounts||{};MOUNTS.forEach(m=>g.mounts[m.id]=1);g.toys=g.toys||{};TOYS.forEach(t=>g.toys[t.id]=Math.max(3,g.toys[t.id]||0));Object.values(SCHOOL).forEach(c=>c.sp.forEach(x=>learned()[x.id]=1));LANDS.forEach(l=>{if(l.sub)g.saved[l.id]=g.saved[l.id]||1});
 g.before=copy;g.max100=1;s.upd=Date.now();save();return true}
function unlTick(){if(!G?.root)return;if(!G.busy&&!G.battleCam&&ST().g2.picked&&bossGrant())return;if(!G.busy&&!G.battleCam&&!G.L?.ld.cave&&maxGrant()){toast(`👑 Ниво ${LVMAX}: всичко е отключено!`,6000);snd('win');swapHero(G2().hero).then(()=>travel(G.L.id));return}{const g=ST().g2;if(g&&!g.fixC1&&G.L&&!G.busy){g.fixC1=1;if(!g.dchestP&&Object.keys(g.dng||{}).length){const ks=Object.keys(g.dng||{});const id=ks.sort((a,b)=>String(g.dng[b]).localeCompare(String(g.dng[a])))[0]||('d_'+(LANDS.find(l=>!l.cave&&l.id!=='hub')?.id||'geo'));if(land(id)?.cave){g.dchestP={land:id};save();toast(`🎁 Подарък: в ${esc(land(id).n||'подземието')} те чака магически сандък, на мястото на пазителя. Това е сандъкът, който не се появи след битката с пазителя.`,6000)}}}}/* later chapters end wherever you are: no walk back to the square */
 if(chI()>0&&chReady()&&!G.busy&&!G.battleCam&&!G.L?.ld.cave&&!G.root.querySelector('.gToast')){chTalk();return}
 const u=unl();if(u.all){if(G.root.dataset.lk)G.root.dataset.lk='';return}
 if(!G.busy&&!G.battleCam&&(!G.unlT||performance.now()-G.unlT>40000)){const nw=FEAT.find(([f,ok])=>!u[f]&&ok());if(nw){const [f,,n,d]=nw;u[f]=1;G.unlT=performance.now();if(FEAT.every(([k])=>u[k]))u.all=1;save();snd('win');toast(`<div style="font-size:24px">🔓 Ново: ${n}</div><div style="font-size:14px;font-weight:600">${d}</div>`,5600);setTimeout(()=>{const b=G?.root?.querySelector(`[data-g="${f}"]`);if(b){const dk=b.closest('.more')&&b.closest('.gDock');dk?.classList.add('op');b.classList.add('gNew');setTimeout(()=>{b.classList.remove('gNew');dk?.classList.remove('op')},6000)}},50)}}
 const lk=u.all?'':FEAT.filter(([f])=>!u[f]).map(x=>x[0]).join(' ');if(G.root.dataset.lk!==lk)G.root.dataset.lk=lk}

/* ---------- life in the world: friendly dragons, fishing, a campfire and food ---------- */
const DRAG={hub:['Искрица','#ff9a5a'],geo:['Вълничко','#4fb6e8'],nature:['Листчо','#5fbf4d'],bel:['Перко','#d9485f'],math:['Пресмятко','#9d8fd8'],hist:['Пясъчко','#d9b36a'],eng:['Ехо','#2f6fd6']};
const DLINES={hub:['Здравей, {приятелю|приятелко}! Аз съм Искрица, драконът на селото.','Пазя гнездото си до езерцето. Риболовът там е чудесен!','Тайната на драконите: учим по малко всеки ден. Така помним завинаги.'],
 geo:['Плувам над вълните и гледам картите на света отвисоко.','Знаеш ли? От небето реките приличат на сини конци.'],nature:['Пазя гората заедно с дърветата.','Всяко растение тук има име. Научи ги и гората ще те обича.'],
 bel:['Обичам приказки! Най-хубавата е тази, която четеш сега.','Думите са като пера: леки, но могат да полетят далече.'],math:['Броя звездите всяка нощ. Стигнах до 1000!','Числата никога не лъжат. Довери им се.'],
 hist:['Аз съм стар, стар дракон. Помня древните царе!','Миналото е като пясък: пази следите на всички.'],eng:['Hello! Говоря и английски.','Every day a new word! Всеки ден по една нова дума!']};
function dragonFly(L,c){const r=creature('cr_dragon:'+c);r.fly=true;r.o.scale.setScalar(2.6);L.group.add(r.o);const R=60+Math.random()*80,y=26+Math.random()*14,sp=.12+Math.random()*.08,ph=Math.random()*7,cx=(Math.random()-.5)*60,cz=(Math.random()-.5)*60;
 L.anim.push((dt,t)=>{r.mx.update(dt);const a=t*sp+ph;r.o.position.set(cx+Math.cos(a)*R,y+Math.sin(t*.7+ph)*3,cz+Math.sin(a)*R);r.o.rotation.y=-a;r.o.rotation.z=.25})}
function talkDragon(n){const g=G2(),t=today2(),k=G.L.id;g.drg=g.drg||{};const fresh=g.drg[k]!==t,ls=DLINES[k]||DLINES.hub;const line=ls[Math.floor(Math.random()*ls.length)];
 const head=n.g.o.position.clone().add(new T.Vector3(0,4,0));sparks(head,'#ffb347',20,6);floatAt(head,'🔥💖','#ffb347');snd('open');
 talk('🐉',n.nm,[line,fresh?'Ето ти малък подарък: 15 🪙! Ела пак утре за още.':'Днес вече ти дадох подарък. Ела пак утре! Можеш да ме погалиш, ако искаш 😊'],null,[[fresh?'Вземи подаръка 🎁':'Погали дракончето 💖',()=>{if(fresh){g.drg[k]=t;save();gain(5,15,head)}else{play(n.g,'cheer',{once:true});floatAt(head,'💖','#ff7ab8')}}],['Чао!',()=>{}]])}
const FISH=[{id:'minnow',i:'🐟',n:'Сребърна рибка',r:'c',w:40},{id:'boot',i:'👢',n:'Стара обувка',r:'c',w:12},{id:'trout',i:'🐠',n:'Шарена пъстърва',r:'u',w:25},{id:'crab',i:'🦀',n:'Малко раче',r:'u',w:12},{id:'puffer',i:'🐡',n:'Риба балон',r:'r',w:7},{id:'squid',i:'🦑',n:'Калмарче',r:'e',w:3},{id:'gold',i:'✨',n:'Златна рибка',r:'l',w:1}];
const fed=()=>(G2().full||0)>=3;
function foodTick(){const g=G2();if(!g.fishN)return;const now=Date.now();if(!g.fullT)g.fullT=now;if(now-g.fullT>8*60e3){g.fullT=now;if((g.full||0)>0){g.full--;save();if(g.full===2){G.maxHp=maxHp();G.hp=Math.min(G.hp,G.maxHp);toast('🍗 Огладня! Хапни печена риба на огъня в селото за бонус.',3200)}hud()}}}
function nearWater(){const L=G.L,p=G.me.o.position;if(L.pond)return Math.hypot(p.x-L.pond.x,p.z-L.pond.z)<L.pond.r+3.5;if(!L.lake)return false;const dx=L.lake.x-p.x,dz=L.lake.z-p.z,d=Math.hypot(dx,dz)||1;return L.H(p.x+dx/d*5,p.z+dz/d*5)<-1.2}
function fishing(){if(!G||G.busy)return;const L=G.L,me=G.me.o,box=document.createElement('div');box.className='gFish';G.root.append(box);let st='wait',to=null,done=false;
 if(L.pond)me.rotation.y=Math.atan2(L.pond.x-me.position.x,L.pond.z-me.position.z);else if(L.lake)me.rotation.y=Math.atan2(L.lake.x-me.position.x,L.lake.z-me.position.z);play(G.me,'cast',{once:true});snd('cast');
 const bob=new T.Mesh(new T.SphereGeometry(.28,10,8),new T.MeshStandardMaterial({color:'#ff4a5a',emissive:'#ff2a3a',emissiveIntensity:.4}));const bp=me.position.clone().add(new T.Vector3(Math.sin(me.rotation.y)*6,0,Math.cos(me.rotation.y)*6));bp.y=L.pond?L.pond.y+.15:-1.15;bob.position.copy(bp);G.scene.add(bob);
 const ln=new T.Line(new T.BufferGeometry().setFromPoints([me.position.clone().add(new T.Vector3(0,2,0)),bp]),new T.LineBasicMaterial({color:'#ffffff'}));G.scene.add(ln);
 const end=()=>{if(done)return;done=true;clearTimeout(to);clearInterval(G.fishA);G.scene.remove(bob);G.scene.remove(ln);setTimeout(()=>box.remove(),1600);G.busy=null};
 const ui=h=>{box.innerHTML=h};ui('<b>🎣 Риболов</b><p>Въдицата е във водата… Чакай да кълве!</p><button class="gB s" type="button" data-fx="1">Прибери въдицата</button>');
 let t0=performance.now();G.fishA=setInterval(()=>{const t=(performance.now()-t0)/1000;bob.position.y=bp.y+(st==='bite'?Math.sin(t*30)*.18-.15:Math.sin(t*3)*.05)},40);
 const pick=()=>{let tot=FISH.reduce((a,f)=>a+f.w,0),r=Math.random()*tot;for(const f of FISH){r-=f.w;if(r<0)return f}return FISH[0]};
 const got=f=>{const g=G2();g.fish=g.fish||{};g.fish[f.id]=(g.fish[f.id]||0)+1;g.fishN=(g.fishN||0)+1;save();snd('win');sparks(bp.clone().add(new T.Vector3(0,.5,0)),'#7af0ff',24,6);floatAt(bp.clone().add(new T.Vector3(0,1.5,0)),f.i+' '+f.n,'#7af0ff');play(G.me,'cheer',{once:true});
  ui(`<b>🎣 Хвана: ${f.i} ${esc(f.n)}!</b><p>${f.id==='boot'?'Ха! Поне водата е по-чиста сега.':f.id==='gold'?'Невероятно! Най-рядката риба!':'Опечи я на огъня в селото и я хапни за бонус: по-бързо тичане и +1 ❤️.'}</p>`);hud();end()};
 const bite=()=>{if(done)return;st='bite';snd('open');ui('<b>❗ Кълве! Натисни E или докосни бутона!</b><p></p><button class="gB" type="button" data-fx="2">🎣 Дръпни!</button>');to=setTimeout(()=>{if(st!=='bite')return;st='lost';ui('<b>💨 Избяга…</b><p>Беше бърза! Опитай пак.</p>');end()},1700)};
 const pull=()=>{if(st!=='bite'){if(st==='wait'){st='lost';ui('<b>Подранила си!</b><p>Изчакай „❗ Кълве!“ и тогава дръпни.</p>');end()}return}clearTimeout(to);st='pull';const f=pick();
  if('rel'.includes(f.r)){const q=qpool(null,1)[0];if(!q){got(f);return}ui(`<b>${f.i} Голяма риба: ${esc(f.n)}! Отговори вярно, за да я изтеглиш:</b><div class="qW"></div>`);G.busy={key:k=>qh?.key(k),esc:()=>{}};const qh=qCard(q,box.querySelector('.qW'),right=>{setTimeout(()=>{if(right)got(f);else{ui(`<b>💦 ${esc(f.n)} се откъсна…</b><p>Следващия път ще я хванеш!</p>`);end()}},900)});return}
  got(f)};
 box.addEventListener('click',e=>{const b=e.target.closest('[data-fx]');if(!b)return;if(b.dataset.fx==='1'){st='lost';end()}else pull()});
 G.busy={key:k=>{if(k==='e'||k===' '||k==='enter')pull()},esc:()=>{st='lost';end()}};prompt(null);to=setTimeout(bite,2000+Math.random()*3500)}
/* ---------- the final battle: once every land is saved, Забравата herself comes to the village ---------- */
const finalLands=()=>LANDS.filter(ld=>ld.sub&&landLes(ld).length);
const finalReady=()=>{const g=G2();return !!g.intro&&!g.final&&finalLands().length>0&&finalLands().every(ld=>g.saved?.[ld.id])};
async function spawnFinal(L){if(!G||L!==G.L||L.id!=='hub'||L.fin||!finalReady())return;const m=await spawnMon(L,'skeleton_mage',14,-44,{boss:1,s:3.2,nm:'Забравата',sub:'👑 Последната битка'});m.final=1;L.fin=m;const gl=glow('#6b3cff',16);gl.position.y=3.4;m.g.o.add(gl);
 const ring=new T.Mesh(new T.TorusGeometry(6,.25,8,48),new T.MeshBasicMaterial({color:'#9d7bff',transparent:true,opacity:.75}));ring.rotation.x=Math.PI/2;ring.position.set(14,L.H(14,-44)+.3,-44);L.group.add(ring);L.anim.push((dt,t)=>{ring.rotation.z+=dt*.6;ring.material.opacity=.5+Math.sin(t*2)*.25});
 if(!G2().finSeen){G2().finSeen=1;save();setTimeout(()=>{if(G&&!G.busy)talk('🛡️','Майстор Боян',['Всички кристали са си у дома... но чуй! Небето потъмня.','Самата Забравата дойде в Звездното селце. Тя иска да изтрие всичко, което научи.','Това е последната битка. Използвай всичко, което знаеш: всеки урок е заклинание. Аз вярвам в теб!'])},1200)}goal(true)}
function finalBattle(m){const qs=[];finalLands().forEach(ld=>qs.push(...qpool(ld.sub,10)));if(!qs.length)return;const f=foeStats(true);m.st='battle';m.hp=m.max=f.hp*2;m.dmg=f.dmg;m.lv=f.lv+3;G.maxHp=maxHp();G.hp=G.maxHp;
 battle({foe:m,qs:shuffle(qs),title:'👑 Забравата: последната битка',boss:true,c:'#6b3cff',end:(score,n,won)=>{if(!won){m.st='guard';return {big:'💪',h:'Забравата устоя... този път',p:'Всяка битка я отслабва. Преговори уроците при кристалите и опитай пак!'}}
  const s=ST(),g=s.g2;g.final=Date.now();s.tok=(s.tok||0)+300;g.wown=g.wown||{};g.wown['head:halo']=1;g.wown['head:crown']=1;g.hubCh=(g.hubCh||0)+1;save();gain(0,0,m.g.o.position);setTimeout(()=>hubChest(0),4000);
  setTimeout(()=>{snd('win');play(G.me,'cheer',{once:true});for(let i=0;i<6;i++)setTimeout(()=>sparks(G.me.o.position.clone().add(new T.Vector3((Math.random()-.5)*8,3+Math.random()*3,(Math.random()-.5)*8)),['#ffd24a','#9d7bff','#7ad7ff','#ff8ad8'][i%4],30,6),i*250)},300);
  setTimeout(()=>{remove(m);if(G?.L)G.L.fin=null;goal(true)},1600);
  const iv=setInterval(()=>{if(!G){clearInterval(iv);return}if(!G.busy){clearInterval(iv);ending()}},600);
  return {big:'👑',h:'Забравата е победена!',p:'Знанието е спасено! +300 🪙, магически сандък, Златна корона и Светещ ореол в гардероба.'}}})}
function ending(){const g=G2(),les=LESS().filter(l=>ok2(l)).length,stars=Object.values(g.pst||{}).reduce((a,b)=>a+b,0),cre=Object.keys(g.cre||{}).length;
 talk('🛡️','Майстор Боян',['Ти го направи! Забравата се разпадна на хиляди звезди.','Всеки урок, който научи, вече свети в небето над селото. Никой не може да ти го отнеме.','Но запомни: Забравата обича да се връща. Тя ще идва всеки ден за преговор, а новите уроци от училище ще отварят нови руни и пагоди.','От днес ти си Пазител на знанието. Благодаря ти, юнако!'],()=>{
  const ov=document.createElement('div');ov.className='gOv';ov.innerHTML=`<div class="gCard gEnd"><div class="big">🏆</div><h2>Глава първа е завършена!</h2><p>Звание: <b>Пазител на знанието</b></p><div class="st"><div><b>${les}</b><small>научени урока</small></div><div><b>${stars}</b><small>звезди от пагоди</small></div><div><b>${cre}</b><small>приятели-чудовища</small></div><div><b>${Object.keys(g.badges||{}).length}</b><small>значки</small></div></div><p class="tp">Приключението продължава: всяка нова глава от учебника става нова руна, пагода и битка.</p><button type="button" class="gB">Продължи да играеш ›</button></div>`;G.root.append(ov);G.busy={key:k=>{if(k==='enter'||k==='escape')fin()},esc:()=>fin()};const fin=()=>{ov.remove();G.busy=null};ov.querySelector('button').onclick=fin;snd('win')})}
/* ---------- the hero's house: decorate it, show trophies, and visit friends' houses ---------- */
const HOMEI={wall:['Стени',[['cream','Крем','🟨',0,'#f3e6c8'],['mint','Мента','🟩',0,'#cdeedd'],['pink','Розово','🌸',0,'#f7d3df'],['sky','Небесно','🩵',40,'#cfe6ff'],['night','Звездна нощ','🌌',80,'#2a2f5a']]],
 floor:['Под',[['wood','Дърво','🪵',0,'#b9824e'],['stone','Камък','🪨',0,'#a8a39a'],['rose','Розов мокет','🎀',40,'#e9a0b8'],['check','Шахматен','♟️',60,'#ffffff']]],
 bed:['Легло',[['bed','Легло','🛏️',0],['canopy','С балдахин','👑',120],['castle','Легло-замък','🏰',150],['none','Без легло','🚫',0]]],
 lamp:['Светлина',[['lamp','Лампа','💡',0],['crystal','Кристална лампа','💎',80],['lights','Гирлянд','✨',60],['none','Нищо','🚫',0]]],
 plant:['Растение',[['pot','Цвете','🌷',0],['cactus','Кактус','🌵',30],['tree','Дръвче','🌳',70],['none','Нищо','🚫',0]]],
 rug:['Килим',[['round','Кръгло килимче','⭕',0],['star','Килим звезда','⭐',50],['none','Без килим','🚫',0]]],
 deco:['Украса',[['globe','Глобус','🌍',50],['scope','Телескоп','🔭',100],['bowl','Аквариум','🐠',60],['none','Нищо','🚫',0]]]};
const homeOf=g=>{const h=Object.assign({},g?.home||{});for(const k in HOMEI)if(!HOMEI[k][1].some(x=>x[0]===h[k]))h[k]=HOMEI[k][1][0][0];return h};
const hOwn=(k,v)=>{const it=HOMEI[k][1].find(x=>x[0]===v);return !it||!it[3]||!!(G2().hown||{})[k+':'+v]};
const weekId=()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);const j=new Date(d.getFullYear(),0,1);return d.getFullYear()+'-'+(Math.floor(((d-j)/864e5+(j.getDay()+6)%7)/7)+1)};
const WGOAL=200;
function wkAdd(){const g=G2(),w=weekId();if(!g.wk||g.wk.w!==w)g.wk={w,n:0};g.wk.n++}
function wkTotal(){const w=weekId();let n=0,who=[];try{(window.nkPlayers?.()||[]).forEach(p=>{const k=p.S?.g2?.wk;if(k&&k.w===w&&k.n>0){n+=k.n;who.push([p.p?.n||p.w,k.n])}})}catch(e){}if(!who.length){const k=G2().wk;if(k&&k.w===w){n=k.n;who.push(['Ти',k.n])}}return {n,who}}
function weekGoal(){const {n,who}=wkTotal(),g=G2(),w=weekId(),done=n>=WGOAL,got=g.wkGot===w,pc=Math.min(100,Math.round(n/WGOAL*100));
 const lines=[`Тази седмица всички заедно пълним Звездния кладенец с верни отговори: ${Math.min(n,WGOAL)} от ${WGOAL} (${pc}%).`,who.length?'Кой помогна: '+who.sort((a,b)=>b[1]-a[1]).map(([a,b])=>`${a} ${b}`).join(', ')+'.':'Всеки верен отговор в битка добавя една звезда.'];
 if(done&&!got)lines.push('Кладенецът е пълен! Вземи наградата си: сандък за всеки, който е помогнал.');else if(got)lines.push('Ти вече взе наградата за тази седмица. Нова цел идва в понеделник.');
 const btns=done&&!got&&(g.wk?.w===w&&g.wk.n>0)?[['🎁 Вземи сандъка',()=>{g.wkGot=w;ST().tok=(ST().tok||0)+60;snd('win');toast('🎁 Седмичната награда: магически сандък и 60 🪙!');hubChest(1)}],['По-късно',()=>{}]]:null;
 talk('⛲','Звездният кладенец',lines,null,btns)}
function roomBuild(h,trophy){const sc=new T.Scene();sc.background=new T.Color('#1c1638');sc.add(new T.HemisphereLight(0xfff6e6,0x6a5a8a,1.05));const dl=new T.DirectionalLight(0xffeedd,.9);dl.position.set(4,8,6);sc.add(dl);
 const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:LC(c),roughness:.8},o)),box=(w,hh,d,c,x,y,z,o)=>{const m=new T.Mesh(new T.BoxGeometry(w,hh,d),M(c,o));m.position.set(x,y,z);sc.add(m);return m},cyl=(r1,r2,hh,c,x,y,z,o,seg=18)=>{const m=new T.Mesh(new T.CylinderGeometry(r1,r2,hh,seg),M(c,o));m.position.set(x,y,z);sc.add(m);return m};
 const pick=k=>HOMEI[k][1].find(x=>x[0]===h[k]),wc=pick('wall')[4],fc=pick('floor')[4];
 const fl=box(12,.2,10,fc,0,-.1,0);if(h.floor==='check'){for(let i=0;i<6;i++)for(let j=0;j<5;j++)if((i+j)%2)box(2,.01,2,'#3a3352',-5+i*2,.01,-4+j*2)}
 box(12,6,.2,wc,0,3,-5);box(.2,6,10,wc,-6,3,0);
 if(h.wall==='night')for(let i=0;i<40;i++){const st=new T.Mesh(new T.SphereGeometry(.04,6,4),new T.MeshBasicMaterial({color:LC('#fff6b0')}));const sd=i*97.3;st.position.set(-5.6+((sd*13)%11.2),1+((sd*7)%4.8),-4.88);sc.add(st)}
 box(2.4,1.8,.08,'#9fd6ff',2.4,3.4,-4.86,{emissive:LC('#9fd6ff'),emissiveIntensity:.5});box(2.6,.12,.14,'#7a5a34',2.4,2.45,-4.8);box(.1,1.9,.12,'#7a5a34',2.4,3.4,-4.8);
 box(3.4,.12,.6,'#7a5a34',-2.6,2.4,-4.6);box(3.4,.12,.6,'#7a5a34',-2.6,3.5,-4.6);
 for(let i=0;i<Math.min(8,trophy.cups);i++){cyl(.12,.06,.25,'#ffd24a',-4+i*.4,(i<4?2.6:3.7),-4.55,{metalness:.7,roughness:.3});}
 for(let i=0;i<Math.min(8,trophy.badges);i++){const b=new T.Mesh(new T.CylinderGeometry(.13,.13,.04,14),M(['#e8505b','#3a8fd8','#5fbf4d','#9d7bff'][i%4]));b.rotation.x=Math.PI/2;b.position.set(-4+(i%4)*.45+(i<4?1.8:1.8),i<4?2.75:3.85,-4.85);sc.add(b)}
 if(h.bed!=='none'){const bc=h.bed==='castle'?'#9aa6ad':'#c98a3a';box(2.4,.5,3.4,bc,-4.4,.25,-3);box(2.2,.3,3.1,h.bed==='canopy'?'#f3a3bd':'#ffffff',-4.4,.62,-3);box(1.6,.2,.6,'#cfe6ff',-4.4,.85,-4.2);box(2.3,.14,1.9,h.bed==='canopy'?'#ee8fae':'#7b6fd6',-4.4,.8,-2.4);
  if(h.bed==='canopy'){for(const [x,z] of [[-5.5,-4.6],[-3.3,-4.6],[-5.5,-1.4],[-3.3,-1.4]])cyl(.06,.06,2.6,'#ffd24a',x,1.3,z);const cl=box(2.4,.1,3.4,'#f7d3df',-4.4,2.6,-3);cl.material.transparent=true;cl.material.opacity=.85}
  if(h.bed==='castle'){for(const [x,z] of [[-5.5,-4.6],[-3.3,-4.6]]){cyl(.3,.3,1.6,'#9aa6ad',x,.8,z);const cn=new T.Mesh(new T.ConeGeometry(.38,.7,12),M('#d9485f'));cn.position.set(x,1.95,z);sc.add(cn)}}}
 if(h.lamp==='lamp'){cyl(.25,.3,.08,'#5a4a3a',4.6,.04,-3.6);cyl(.04,.04,2,'#5a4a3a',4.6,1,-3.6);cyl(.3,.45,.5,'#fff1c9',4.6,2.1,-3.6,{emissive:LC('#ffd98a'),emissiveIntensity:.6});const pl=new T.PointLight(0xffd98a,.8,8);pl.position.set(4.6,2,-3.6);sc.add(pl)}
 if(h.lamp==='crystal'){const cr=new T.Mesh(new T.OctahedronGeometry(.45),M('#9d7bff',{emissive:LC('#9d7bff'),emissiveIntensity:.8,roughness:.2}));cr.position.set(4.6,1.6,-3.6);sc.add(cr);cyl(.3,.4,.8,'#5a4a7a',4.6,.4,-3.6);const pl=new T.PointLight(0xb89cff,1,9);pl.position.set(4.6,1.8,-3.4);sc.add(pl);sc.userData.spin=cr}
 if(h.lamp==='lights'){for(let i=0;i<14;i++){const c=['#ffd24a','#e8505b','#7ad7ff','#8dffb0'][i%4],b=new T.Mesh(new T.SphereGeometry(.09,8,6),new T.MeshBasicMaterial({color:LC(c)}));b.position.set(-5.5+i*.82,5.3-Math.sin(i*.9)*.25,-4.8);sc.add(b)}}
 if(h.plant!=='none'){cyl(.35,.28,.6,'#c4622d',5,.3,1.6);if(h.plant==='pot'){for(let i=0;i<5;i++){const f=new T.Mesh(new T.SphereGeometry(.16,8,6),M(['#e8505b','#ffd24a','#f3a3bd'][i%3]));f.position.set(5+Math.cos(i*1.3)*.2,.95+i*.06,1.6+Math.sin(i*1.3)*.2);sc.add(f)}cyl(.03,.03,.5,'#3f8f3a',5,.75,1.6)}
  if(h.plant==='cactus'){cyl(.18,.2,1,'#4f9a4a',5,1.05,1.6);cyl(.08,.08,.4,'#4f9a4a',5.25,1.1,1.6)}
  if(h.plant==='tree'){cyl(.07,.09,1.2,'#7a5a34',5,1.2,1.6);const t=new T.Mesh(new T.IcosahedronGeometry(.75,0),M('#5fbf4d'));t.position.set(5,2.2,1.6);sc.add(t)}}
 if(h.rug==='round'){const r=new T.Mesh(new T.CircleGeometry(2,32),M('#7b6fd6'));r.rotation.x=-Math.PI/2;r.position.set(0,.02,.8);sc.add(r)}
 if(h.rug==='star'){const sh=new T.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,rr=i%2?1:2.2;i?sh.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):sh.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}const r=new T.Mesh(new T.ShapeGeometry(sh),M('#ffd24a'));r.rotation.x=-Math.PI/2;r.position.set(0,.02,.8);sc.add(r)}
 if(h.deco==='globe'){cyl(.25,.3,.9,'#7a5a34',3.6,.45,-.6);const gb=new T.Mesh(new T.SphereGeometry(.45,20,14),M('#4fb6e8'));gb.position.set(3.6,1.35,-.6);sc.add(gb);for(let i=0;i<5;i++){const c=new T.Mesh(new T.SphereGeometry(.18,8,6),M('#7cc964'));c.position.set(3.6+Math.cos(i*1.7)*.36,1.35+Math.sin(i*2.3)*.25,-.6+Math.sin(i*1.7)*.3);sc.add(c)}sc.userData.spin=gb}
 if(h.deco==='scope'){for(let i=0;i<3;i++){const lg=cyl(.04,.04,1.4,'#5a4a3a',3.6+Math.cos(i*2.1)*.3,.65,-.6+Math.sin(i*2.1)*.3);lg.rotation.z=Math.cos(i*2.1)*.25;lg.rotation.x=-Math.sin(i*2.1)*.25}const tb=cyl(.12,.18,1.2,'#d4a74a',3.6,1.5,-.6,{metalness:.6,roughness:.35});tb.rotation.z=.9;tb.rotation.y=.6}
 if(h.deco==='bowl'){cyl(.5,.5,.6,'#7a5a34',3.6,.3,-.6);const bw=new T.Mesh(new T.SphereGeometry(.5,20,14),new T.MeshStandardMaterial({color:LC('#9fe0ff'),transparent:true,opacity:.45,roughness:.1}));bw.position.set(3.6,1.05,-.6);sc.add(bw);const f=new T.Mesh(new T.SphereGeometry(.12,8,6),M('#ff8a3a'));f.scale.set(1.5,1,.7);f.position.set(3.6,1.05,-.6);sc.add(f);sc.userData.fish=f}
 const cam=new T.PerspectiveCamera(40,1,.1,100);cam.position.set(5.5,5.2,9.5);cam.lookAt(-.6,1.4,-1.2);return {sc,cam}}
async function openHome(vis){if(!G||G.busy)return;const P=vis||{me:1,S:ST(),p:{n:'Ти'}},g=P.S.g2||{},h=homeOf(g),mine=!!P.me;
 const trophy={cups:Object.keys(g.saved||{}).length+(g.relic?Object.keys(g.relic).length:0)+Math.min(4,Object.keys(g.pst||{}).length),badges:Object.keys(g.badges||{}).length};
 const R=roomBuild(h,trophy);G.room=R;G.busy={key:k=>{if(k==='escape')fin()},esc:()=>fin()};prompt(null);snd('open');
 const hero=g.hero||'mage';try{const r=await getRig(hero,wearSt(hero,g.wear||{}),g.look);applyLook(r,g.look||{hs:'def'},hero);r.o.position.set(0,0,.8);r.o.rotation.y=.35;R.sc.add(r.o);play(r,'idle');R.rig=r;if(mine)setTimeout(()=>{if(G?.room===R)play(r,'cheer',{once:true})},600)}catch(e){}
 if(g.buddy){try{const b=await getRig(g.buddy);b.o.scale.setScalar(.5);b.o.position.set(1.4,0,1.3);b.o.rotation.y=-.3;R.sc.add(b.o);play(b,'idle');R.bud=b}catch(e){}}
 R.tick=dt=>{R.rig?.mx?.update(dt);R.bud?.mx?.update(dt);R.t=(R.t||0)+dt;if(R.sc.userData.spin)R.sc.userData.spin.rotation.y+=dt*.6;const f=R.sc.userData.fish;if(f){f.position.x=3.6+Math.cos(R.t)*.25;f.position.z=-.6+Math.sin(R.t)*.25;f.rotation.y=-R.t}const a=R.ang||0;const nar=G.R.domElement.clientWidth<600,D=nar?19:15;R.cam.position.set(Math.sin(.5+a)*D,nar?8:6.8,Math.cos(.5+a)*D-1);R.cam.lookAt(-.6,nar?.6:1.2,-1.2);R.cam.aspect=G.R.domElement.clientWidth/Math.max(1,G.R.domElement.clientHeight);R.cam.updateProjectionMatrix()};
 const ov=document.createElement('div');ov.className='gHome';G.root.append(ov);G.root.classList.add('inHome');
 const fin=()=>{ov.remove();G.room=null;G.busy=null;G.root.classList.remove('inHome');snd('open')};
 let cat='wall';const draw=()=>{const s=ST(),tok=s.tok||0,hh=homeOf(G2());
  ov.innerHTML=`<div class="hd"><b>🏠 ${mine?'Моята къща':'Къщата на '+esc(P.p?.n||'приятел')}</b><span>${mine?'🪙 '+tok:'На гости'}</span><button type="button" class="gB s" data-hx="1">✕ Излез</button></div><div class="rot"><button type="button" data-hr="-1">⟲</button><button type="button" data-hr="1">⟳</button></div>
  ${mine?`<div class="pn"><div class="cats">${Object.keys(HOMEI).map(k=>`<button type="button" data-hc="${k}" class="${cat===k?'on':''}">${HOMEI[k][0]}</button>`).join('')}</div><div class="its">${HOMEI[cat][1].map(([v,n,i,pr])=>{const own=hOwn(cat,v),ask=G.hcf===cat+':'+v;return `<button type="button" data-hi="${cat}:${v}" class="${hh[cat]===v?'on':''}${own?'':' lk'}"><i>${i}</i>${esc(n)}${own?'':`<small>${ask?(tok>=pr?'Натисни пак: купи':'Трябват '+pr+' 🪙'):'🪙 '+pr}</small>`}</button>`}).join('')}</div><p class="tp">🏆 Купите на рафта идват от спасени земи, сандъци и звезди от пагоди. Приятелите виждат къщата ти от 👥 Приятели.</p></div>`:`<div class="pn"><p class="tp">🏆 ${trophy.cups} купи · 🏅 ${trophy.badges} значки. Хареса ли ти? Украси и твоята къща в Звездното селце!</p></div>`}`};
 ov.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.hx){fin();return}if(d.hr){R.ang=(R.ang||0)+(+d.hr)*.35;return}if(d.hc){cat=d.hc;G.hcf=null;snd('open');draw();return}
  if(d.hi){const [k,v]=d.hi.split(':'),gg=G2(),s=ST();if(!hOwn(k,v)){const pr=HOMEI[k][1].find(x=>x[0]===v)[3];if(G.hcf!==d.hi){G.hcf=d.hi;snd('open');draw();return}G.hcf=null;if((s.tok||0)<pr){toast(`Трябват ${pr} 🪙. Спечели монети от уроци и битки!`);draw();return}s.tok-=pr;(gg.hown=gg.hown||{})[d.hi]=1;toast('🛍️ Купено!')}
   G.hcf=null;gg.home=Object.assign(homeOf(gg),{[k]:v});save();snd('coin');const keep=R.rig,kb=R.bud;const N=roomBuild(gg.home,trophy);R.sc=N.sc;if(keep)R.sc.add(keep.o);if(kb)R.sc.add(kb.o);draw()}});
 draw()}
function campfire(){const g=G2(),raw=FISH.filter(f=>f.id!=='boot'&&(g.fish?.[f.id]||0)>0),food=g.food||0,full=g.full||0;
 const lines=[`Огънят пука и мирише хубаво. Сита си на ${full}/5 🍗.${full>=3?' Имаш бонус: по-бързо тичане и +1 ❤️!':' Яж до 3/5 за бонус: по-бързо тичане и +1 ❤️.'}`];
 const btns=[];if(raw.length)btns.push([`🔥 Опечи ${raw[0].i} ${raw[0].n}`,()=>{g.fish[raw[0].id]--;g.food=(g.food||0)+(raw[0].r==='c'?1:2);save();snd('coin');sparks(new T.Vector3(G.L.camp.x,G.L.H(G.L.camp.x,G.L.camp.z)+1.5,G.L.camp.z),'#ffb347',20,5);toast(`🍢 Печена риба! Имаш ${g.food}.`);campfire()}]);
 if(food&&full<5)btns.push([`🍢 Хапни (${food})`,()=>{g.food--;const was=fed();g.full=Math.min(5,full+2);g.fullT=Date.now();save();G.maxHp=maxHp();if(!was&&fed())G.hp=Math.min(G.maxHp,G.hp+1);hud();snd('win');floatAt(G.me.o.position.clone().add(new T.Vector3(0,2.4,0)),'😋 +2 🍗','#ffe27a');campfire()}]);
 if(!raw.length&&!food)lines.push('Нямаш риба. Хвани нещо в езерцето до драконовото гнездо или в морето на Земята на Компаса!');
 btns.push(['Готово',()=>{}]);talk('🔥','Огънят',lines,null,btns)}
/* ---------- pagodas: every won rune opens a pagoda that tests that one lesson ---------- */
function pagLand(k){const l=LESS().find(x=>x.k===k),of=l&&landOf(k);if(!of)return undefined;const ld={id:'p_'+k,of:of.id,cave:1,pagoda:k,les:l,n:'Пагодата „'+l.n+'“',i:'🏯',c:of.c,pal:pgIdx(k)%PGP.length,pk:['gates','pairs','match','climb'][pgIdx(k+'k')%4],st:3+pgIdx(k+'s')%2,b:of.b,foe:'Пазителят на пагодата'};{const P=PGP[ld.pal];ld.pboss=[['skeleton_mage',2.4,'Пазителят-магьосник'],['cr_golem:'+P.trim,2.7,'Каменният пазач'],['cr_wisp:'+P.fl,2.8,'Духът на пагодата'],['cr_spider:'+P.body,2.8,'Паякът на кулата'],['cr_mush:'+P.roof,2.8,'Старата гъба-мъдрец']][pgIdx(k+'b')%5];ld.foe=ld.pboss[2]}ld.g=PGP[ld.pal].g;ld.path=['#d8b890','#cfe0c8','#8a7aa8','#f2dca0','#f4fbff'][ld.pal];ld.sky=PGP[ld.pal].sky;LANDS.push(ld);return ld}
const pagLes=tl=>tl?.pagoda?LESS().find(x=>x.k===tl.pagoda):null;
function pagodaMesh(pal=0,k='x'){const P=PGP[pal]||PGP[0],h=pgIdx(k+'t'),tiers=3+h%4,round=(h>>3)%3===0,g=NS.pagoda(P,tiers,round,PGP[pal]?pal:0);const top=glow(P.fl,3);top.position.y=g.userData.h;g.add(top);return g}
function toriiMesh(pal=0){const P=PGP[pal]||PGP[0],g=new T.Group(),m=new T.MeshStandardMaterial({color:P.body==='#ffffff'||P.body==='#f2e6c2'||P.body==='#e8e2d2'?P.roof:P.body,roughness:.6}),dk=new T.MeshStandardMaterial({color:'#2a1c18',roughness:.7});
 for(const sd of[-1,1]){const p=new T.Mesh(new T.CylinderGeometry(.42,.5,8,10),m);p.position.set(sd*4.2,4,0);p.castShadow=true;g.add(p);const ft=new T.Mesh(new T.CylinderGeometry(.6,.6,.6,10),dk);ft.position.set(sd*4.2,.3,0);g.add(ft);const ln=glow(P.fl,2.2);ln.position.set(sd*4.2,5.4,.7);g.add(ln)}
 const k1=new T.Mesh(new T.BoxGeometry(11.6,.7,.9),dk);k1.position.y=8.3;k1.castShadow=true;g.add(k1);const k2=new T.Mesh(new T.BoxGeometry(10.4,.5,.6),m);k2.position.y=7.1;g.add(k2);for(const sd of[-1,1]){const tp=new T.Mesh(new T.BoxGeometry(1.4,.5,.95),dk);tp.position.set(sd*6.1,8.5,0);tp.rotation.z=sd*.25;g.add(tp)}return g}
function pagTick(){const L=G?.L;if(!L?.portals||G.busy||G.battleCam)return;for(const p of L.portals){const tl=land(p.to);if(!tl?.pagoda||!p.locked)continue;const l=pagLes(tl);if(!l||!ok2(l))continue;p.locked=false;
  if(p.lb){const nl=label('🏯 '+tl.n,'✨ Отворена! Влез вътре','#ffe27a');nl.position.copy(p.lb.position);nl.scale.copy(p.lb.scale);p.lb.parent.add(nl);p.lb.parent.remove(p.lb);p.lb=nl}
  snd('win');sparks(new T.Vector3(p.x,groundY(p.x,p.z)+4,p.z),'#ffd65a',40,10);toast(`<div style="font-size:24px">🏯 Пагодата се отвори!</div><div style="font-size:14px;font-weight:600">До светилището на „${esc(l.n)}“ вече има вход. Вътре те чакат въпроси само от този урок, пазител и сандък-загадка.</div>`,6000);goal(true);break}}

/* ---------- fun items from chests ---------- */
const TOYS=[{id:'fw',n:'Фойерверки',i:'🎆',r:'e',d:'Изстрелват шарени фойерверки високо над теб.'},{id:'bub',n:'Сапунени балончета',i:'🫧',r:'r',d:'Облак от блестящи балончета излита около теб.'},{id:'rain',n:'Дъгова следа',i:'🌈',r:'e',d:'30 секунди оставяш шарена дъга след себе си.'},{id:'bal',n:'Вълшебен балон',i:'🎈',r:'r',d:'Издига те високо във въздуха.'},{id:'tiny',n:'Смаляваща гъбка',i:'🍄',r:'e',d:'Ставаш мъничък за 20 секунди.'},{id:'big',n:'Великанска ябълка',i:'🍎',r:'l',d:'Ставаш огромен за 20 секунди.'},{id:'fly',n:'Буркан с пеперуди',i:'🦋',r:'r',d:'Рояк пеперуди лети около теб.'},{id:'mus',n:'Музикална кутийка',i:'🎶',r:'r',d:'Танцуваш, а около теб летят ноти.'},{id:'conf',n:'Конфети бомба',i:'🎊',r:'c',d:'Бум! Дъжд от конфети.'}];
const toys=()=>{const g=ST().g2;return g.toys||(g.toys={})};
function giveToy(n=3){const t=toys(),fresh=TOYS.filter(x=>!t[x.id]),x=(fresh.length?fresh:TOYS)[Math.floor(Math.random()*(fresh.length||TOYS.length))];t[x.id]=(t[x.id]||0)+n;save();return {x,fresh:!!fresh.length}}
function useToy(id){const x=TOYS.find(y=>y.id===id),t=toys();if(!x||!t[id]||!G?.me)return;if(G.fun?.[id]>performance.now()){toast('Още действа! Изчакай малко.');return}t[id]--;if(!t[id])delete t[id];save();G.fun=G.fun||{};const me=G.me.o,p=()=>me.position.clone(),now=performance.now();
 const up=(e,col,sz,vy,life)=>{const o=typeof e==='string'?emo(e,sz):glow(col,sz);o.position.copy(p()).add(new T.Vector3((Math.random()-.5)*3,1.5,(Math.random()-.5)*3));G.scene.add(o);const v=new T.Vector3((Math.random()-.5)*2,vy,(Math.random()-.5)*2),t0=performance.now();let last=t0;const f=()=>{if(!G)return;const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;const k=(n-t0)/life;if(k>=1){G.scene.remove(o);return}o.position.addScaledVector(v,dt);o.position.x+=Math.sin(n/300+v.x*9)*dt;if(o.material)o.material.opacity=1-k*k;requestAnimationFrame(f)};f()};
 snd('win');toast(`${x.i} ${esc(x.n)}!`,1600);
 if(id==='fw'){for(let i=0;i<6;i++)setTimeout(()=>{if(!G)return;const a=Math.random()*7,at=p().add(new T.Vector3(Math.cos(a)*6,14+Math.random()*8,Math.sin(a)*6));snd('cast');sparks(at,['#ff5a7a','#5ab8ff','#ffd65a','#7dffb0','#c77dff'][i%5],46,13);shock(at,'#ffffff')},i*380)}
 else if(id==='bub'){for(let i=0;i<34;i++)setTimeout(()=>up(null,['#bfe9ff','#ffd1f5','#d9ffe9'][i%3],.8+Math.random()*1.1,2+Math.random()*2,4200),i*90)}
 else if(id==='rain'){G.fun.rain=now+30000}
 else if(id==='bal'){G.vy=26;play(G.me,'jump',{once:true});up('🎈',null,2.2,10,2600)}
 else if(id==='tiny'||id==='big'){G.me.base=G.me.base||me.scale.x;G.fun.tiny=G.fun.big=0;G.fun[id]=now+20000;sparks(p().add(new T.Vector3(0,1.5,0)),'#c77dff',30,6)}
 else if(id==='fly'){for(let i=0;i<14;i++)setTimeout(()=>up('🦋',null,1.1,1.2,6500),i*160)}
 else if(id==='mus'){play(G.me,'cheer',{once:true});['do','mi','sol','do'].forEach((n,i)=>setTimeout(()=>snd(i%2?'coin':'cast'),i*260));for(let i=0;i<12;i++)setTimeout(()=>up(i%2?'🎵':'🎶',null,1.2,2.4,3000),i*200)}
 else if(id==='conf'){for(let i=0;i<60;i++){const c=['#ff5a7a','#5ab8ff','#ffd65a','#7dffb0','#c77dff'][i%5];setTimeout(()=>up(null,c,.45,-1.5,2600),i*15)}sparks(p().add(new T.Vector3(0,6,0)),'#ffd65a',40,9)}
 G.fun[id]=Math.max(G.fun[id]||0,now+1500)}
function funTick(dt){if(!G?.fun||!G.me)return;const now=performance.now(),me=G.me.o,F=G.fun;
 if(F.rain>now&&(!G.rainT||now-G.rainT>70)){G.rainT=now;const g=glow(['#ff5a5a','#ffa64d','#ffe14d','#6ee46e','#4db8ff','#a46eff'][Math.floor(now/70)%6],1.1);g.position.copy(me.position).add(new T.Vector3(0,.4,0));G.scene.add(g);fade(g,1400)}
 if(G.me.base){const want=F.tiny>now?G.me.base*.45:F.big>now?G.me.base*2.1:G.me.base,s=me.scale.x+(want-me.scale.x)*Math.min(1,dt*4);me.scale.setScalar(s);if(Math.abs(want-G.me.base)<1e-6&&Math.abs(s-want)<.002){me.scale.setScalar(want)}}}

/* ---------- hairstyles: every hero can choose a hairstyle and a colour ---------- */
const HSTY=[['def','Като героя','🙂'],['short','Къса','💇'],['long','Дълга','👱‍♀️'],['pony','Опашка','🎀'],['buns','Две кокчета','🐼'],['braids','Плитки','🧶'],['curly','Къдрава','🌀'],['spiky','Щръкнала','⚡'],['mohawk','Ирокез','🦔']];
const HCOL=['#1d1517','#4a2a1a','#8a4b2a','#c9772e','#e8c26a','#f4f0e6','#e04a3a','#ff7ab8','#9b5cff','#3fa8ff','#3fbf7f'];
const look=()=>{const g=ST().g2;const L=g.look||(g.look={hs:'def',hc:'#4a2a1a'});if(!L.b)L.b=(g.sex||ST().sex)==='m'?'m':'f';L.wt=Math.max(0,WEAP.findIndex(x=>x.id===gear().w.id));L.at=Math.max(0,ARM.findIndex(x=>x.id===gear().a.id));if(g.xhat&&WN?.season())L.xh=1;return L};
function applyLook(rig,L0,hero0){try{const L=L0||look(),o=rig.o;if(rig.people){rig.setLook(L);return}rig.dress=L.hs+L.hc;if(L.hs==='def')return;o.updateMatrixWorld(true);const head=o.getObjectByName('head');if(!head)return;
 const hood=['ninja','rogue_hooded','barbarian'].includes(hero0||ST().g2.hero);o.traverse(m=>{if(['Mage_Hat','Knight_Helmet','Barbarian_Hat'].includes(m.name))m.visible=false;if(m.userData?.hair)m.visible=false});
 const hd=new T.Vector3();head.getWorldPosition(hd);const hm=new T.MeshStandardMaterial({color:LC(L.hc),roughness:.5,side:T.DoubleSide}),hg=new T.Group(),S=(r,x,y,z,sx=1,sy=1,sz=1)=>{const m=new T.Mesh(new T.SphereGeometry(r,14,10),hm);m.position.set(x,y,z);m.scale.set(sx,sy,sz);hg.add(m);return m};
 const cap=new T.Mesh(new T.SphereGeometry(.5,24,16,0,Math.PI*2,0,Math.PI*.55),hm);cap.scale.set(1.13,1.1,1.11);cap.position.y=.5;hg.add(cap);
 const back=(h,y)=>{const b=new T.Mesh(new T.CylinderGeometry(.57,.62,h,20,1,true,Math.PI*.5,Math.PI),hm);b.position.y=y;hg.add(b);return b};
 if(L.hs==='short'){back(.35,.36)}
 if(L.hs==='long'){back(1.05,.02);for(const sx of[-1,1]){const lk=new T.Mesh(new T.CylinderGeometry(.11,.08,.95,8),hm);lk.position.set(sx*.47,.02,.12);hg.add(lk)}}
 if(L.hs==='pony'){back(.4,.34);S(.2,0,.66,-.5);const t=new T.Mesh(new T.CylinderGeometry(.16,.05,.95,10),hm);t.position.set(0,.2,-.66);t.rotation.x=-.35;hg.add(t);const bow=new T.Mesh(new T.TorusGeometry(.12,.05,8,16),new T.MeshStandardMaterial({color:LC('#ff5a9a'),roughness:.4}));bow.position.set(0,.68,-.56);hg.add(bow)}
 if(L.hs==='buns'){back(.4,.34);for(const sx of[-1,1])S(.24,sx*.4,.95,-.05)}
 if(L.hs==='braids'){back(.45,.32);for(const sx of[-1,1])for(let i=0;i<6;i++)S(.11-i*.008,sx*(.46+i*.02),.22-i*.17,.05+i*.02)}
 if(L.hs==='curly'){back(.55,.25);for(let i=0;i<26;i++){const a=i/26*Math.PI*2,b=.25+(i%3)*.35;S(.16,Math.cos(a)*.52*Math.cos(b*.6),.5+Math.sin(b)*.42,Math.sin(a)*.52*Math.cos(b*.6))}}
 if(L.hs==='spiky'){back(.3,.38);for(let i=0;i<9;i++){const a=i/9*Math.PI*2,c=new T.Mesh(new T.ConeGeometry(.12,.45,6),hm);c.position.set(Math.cos(a)*.3,.95,Math.sin(a)*.3);c.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6);hg.add(c)}const top=new T.Mesh(new T.ConeGeometry(.13,.5,6),hm);top.position.y=1.08;hg.add(top)}
 if(L.hs==='mohawk'){cap.scale.set(.98,.6,1);for(let i=0;i<7;i++){const c=new T.Mesh(new T.ConeGeometry(.1,.5-Math.abs(i-3)*.05,6),hm);c.position.set(0,1-Math.abs(i-3)*.03,.36-i*.12);hg.add(c)}}
 if(hood){hg.remove(cap);hg.children.slice().forEach(m=>{if(m.position.y>.45||m.geometry?.type==='CylinderGeometry'&&m.geometry.parameters.radiusTop>.5)hg.remove(m)})}hg.children.forEach(m=>m.castShadow=true);hg.position.set(hd.x,hd.y,hd.z-.02);o.add(hg);head.attach(hg);rig.hairG=hg}catch(e){console.warn(e)}}
/* the wardrobe: dress, colour, headwear, cape and wings, mixed freely on any hero */
const WEAR={top:[['def','Основна туника','🙂'],['tee','Тениска','👕'],['hoodie','Суитшърт с качулка','🧥'],['stripes','Раиран пуловер','🦓',60],['jacket','Яке','🧥',90],['armor','Рицарска ризница','🛡️',140]],
 bot:[['def','Основни','🙂'],['jeans','Дънки','👖'],['shorts','Къси панталони','🩳'],['skirt','Пола','💃'],['leggings','Клин на звезди','⭐',60],['knight','Рицарски наколенки','🦿',120]],
 shoe:[['def','Основни','🙂'],['sneak','Маратонки','👟'],['boots','Ботуши','🥾'],['gold','Златни ботуши','✨',100],['magic','Светещи обувки','💫',130]],
 dress:[['def','Като героя','🙂']],
 col:[['def','Като героя','🎨'],['pink','Розово','🌸'],['blue','Синьо','💎'],['green','Зелено','🍀'],['red','Червено','🍓'],['purple','Лилаво','🔮',60],['mint','Мента','🌿',60],['dark','Нощно','🌑',80],['gold','Златно','⭐',120]],
 head:[['def','Като героя','🙂'],['none','Нищо','🚫'],['flowers','Венец от цветя','🌼'],['cat','Котешки уши','🐱'],['bunny','Зайчешки уши','🐰',60],['witch','Шапка на вещица','🧙',80],['crown','Златна корона','👑',100],['icecrown','Ледена корона','❄️',100],['halo','Светещ ореол','😇',140]],
 cape:[['def','Като героя','🙂'],['on','С пелерина','🦸'],['off','Без пелерина','🚫']],
 wings:[['def','Като героя','🙂'],['off','Без криле','🚫'],['on','Крилца на фея','🦋',90]],
 pearls:[['def','Като героя','🙂'],['off','Без перли','🚫'],['on','Перли','📿',50]]};
const WCOL={pink:{hue:335,sk:['#f3a3bd','#f6b2c8','#f7b8cc'],tu:'#ffadc6',bo:'#ee8fae'},blue:{hue:205,sk:['#7fb8ff','#a9d2ff','#e3f1ff'],tu:'#cfe6ff',bo:'#5c8fe0'},green:{hue:140,sk:['#7fdc8f','#b6f0a8','#fff6c9'],tu:'#d8ffd0',bo:'#4fb46a'},purple:{hue:275,sk:['#b98cff','#d3b6ff','#f1e6ff'],tu:'#e4d2ff',bo:'#9a63f0'},gold:{hue:45,sk:['#f7d36a','#fbe39a','#fff4cf'],tu:'#fff0b8',bo:'#e0a830'},red:{hue:355,sk:['#e8505b','#f07a82','#ffd6d9'],tu:'#ffc2c7',bo:'#c0303c'},mint:{hue:165,sk:['#7fe0c4','#b4f0de','#effff9'],tu:'#d2fff2',bo:'#3fb894'},dark:{dark:1,sk:['#3a3352','#4a4266','#8a7fb0'],tu:'#6c5f96',bo:'#2a2440'}};
const wear=()=>{const g=ST().g2;if(!g.wown){g.wown={};for(const k in (g.wear||{}))g.wown[k+':'+g.wear[k]]=1}if(!g.dressRef){g.dressRef=1;let back=0;[['ice',120],['petti',150],['royal',200]].forEach(([v,pr])=>{if(g.wown['dress:'+v]){back+=pr;delete g.wown['dress:'+v]}});if(g.wear&&g.wear.dress)delete g.wear.dress;if(back){ST().tok=(ST().tok||0)+back;setTimeout(()=>{try{toast(`👗 Роклите вече са готови костюми. Върнахме ти ${back} 🪙 за купените рокли.`,5000)}catch(e){}},1500)}try{save()}catch(e){}}return g.wear||(g.wear={})};
function wearSt(hero,w0){if(hero!=='classic')return null;const w=w0||wear(),base=STYLE[hero]||{};if(!Object.values(w).some(v=>v&&v!=='def'))return null;const w2=w;const st=Object.assign({},base),c=WCOL[w.col];
 const dress=null;st.top=w.top&&w.top!=='def'?w.top:null;st.bot=w.bot&&w.bot!=='def'?w.bot:null;st.shoe=w.shoe&&w.shoe!=='def'?w.shoe:null;if(c&&!c.dark)st.tc=c.sk[0];if(c&&c.dark)st.tc='#3a3352';
 if(dress==='none'){delete st.skirt;delete st.gown;delete st.tulle;delete st.bows;delete st.short}
 if(dress==='short'){Object.assign(st,{gown:1,short:1,tulle:'#ffadc6',bows:'#ee8fae',skirt:['#f3a3bd','#f6b2c8','#f7b8cc']});delete st.long}
 if(dress==='petti'){Object.assign(st,{gown:1,long:1,tulle:'#ffe3ee',bows:'#ee8fae',skirt:['#f3a3bd','#f6b2c8','#f7b8cc']});delete st.short}
 if(dress==='fairy'){Object.assign(st,{short:1,skirt:['#7fdc8f','#b6f0a8','#fff6c9']});delete st.gown;delete st.tulle;delete st.bows;delete st.long}
 if(dress==='royal'){Object.assign(st,{gown:1,long:1,bows:'#ffd24a',skirt:['#7a3fc0','#9a5fe0','#ffd24a']});delete st.short;delete st.tulle}
 if(dress==='ice'){Object.assign(st,{ice:1,skirt:['#8fd3ff','#d9f1ff','#ffffff']});delete st.gown;delete st.tulle;delete st.bows;delete st.short;delete st.long}
 if(c){if(c.dark){st.dark=1;delete st.hue}else{st.hue=c.hue;delete st.dark}if(st.skirt)st.skirt=c.sk.slice();if(st.tulle)st.tulle=c.tu;if(st.bows)st.bows=c.bo}
 const hd=w.head&&w.head!=='def'?w.head:null;if(hd){delete st.crown;delete st.flowers;st.noHat=1;if(hd==='crown'){st.crown='#ffd24a';delete st.ice}if(hd==='icecrown')st.crown='#dff4ff';if(hd==='flowers')st.flowers=1;if(['cat','bunny','witch','halo'].includes(hd))st.extra=hd}
 if(hd==='icecrown')st.ice=1;
 if(w.cape==='on')st.showCape=1;if(w.cape==='off')st.noCape=1;
 if(w.wings==='on')st.wings=1;if(w.wings==='off')delete st.wings;
 if(w.pearls==='on')st.pearls=1;if(w.pearls==='off')delete st.pearls;
 return st}
const wOwn=(k,v)=>{const it=WEAR[k]?.find(x=>x[0]===v);return !it||!it[3]||!!(ST().g2.wown||{})[k+':'+v]};
function wearUi(){const w=wear(),tok=ST().tok||0,row=(k,t)=>`<h4>${t}</h4><div class="gHair">${WEAR[k].map(([v,n,i,pr])=>{const own=wOwn(k,v),ask=G?.wcf===k+':'+v;return `<button type="button" data-wr="${k}:${v}" class="${pr?'tb-'+TR.ch('wr:'+k+':'+v)+' ':''}${(w[k]||'def')===v?'on':''}${own?'':' lk'}${ask?' ask':''}"><i>${i}</i>${esc(n)}${pr?TR.tag('wr:'+k+':'+v):''}${own?'':`<small>${ask?(tok>=pr?'Натисни пак: купи':'Трябват още '+(pr-tok)+' 🪙'):'🪙 '+pr}</small>`}</button>`}).join('')}</div>`;
 return `<h4 style="margin-top:14px">👗 Гардероб</h4><p style="font-size:13px;opacity:.75;margin:0 0 6px">Смесвай свободно, с всеки герой. Основните неща са безплатни, а специалните се купуват с монети 🪙.</p>${row('top','Горнище')}${row('bot','Долнище')}${row('shoe','Обувки')}${row('col','Цвят на горнището')}${row('head','На главата')}${row('cape','Пелерина')}${row('wings','Криле')}${row('pearls','Огърлица')}<div style="margin-top:8px"><button type="button" class="gB s" data-wr="reset:def">↺ Като героя</button></div>`}
const SKT=['#f0c8a8','#f6d3bb','#c98f68','#9a6440','#6b4128'];
function hairUi(){const L=look();return `${ST().g2.hero==='classic'?`<h4>🧍 Герой</h4><div class="gHair">${[['f','Момиче','👧'],['m','Момче','👦']].map(([k,n,i])=>`<button type="button" data-lb="${k}" class="${L.b===k?'on':''}"><i>${i}</i>${n}</button>`).join('')}</div>`:''}<h4>✋ Цвят на кожата</h4><div class="gHc">${SKT.map((c,i)=>`<button type="button" data-sk="${i}" class="${(L.sk||0)===i?'on':''}" style="--hc:${c}" aria-label="цвят на кожата"></button>`).join('')}</div><h4>💇 Прическа</h4><div class="gHair">${HSTY.map(([k,n,i])=>`<button type="button" data-hs="${k}" class="${L.hs===k?'on':''}"><i>${i}</i>${esc(n)}</button>`).join('')}</div><h4>🎨 Цвят на косата</h4><div class="gHc">${HCOL.map(c=>`<button type="button" data-hc="${c}" class="${L.hc===c?'on':''}" style="--hc:${c}" aria-label="цвят"></button>`).join('')}</div><p style="font-size:13px;opacity:.75">Безплатно е. Шапката и шлемът се свалят, за да се вижда прическата. С качулка или викингски шлем се вижда само косата отдолу.</p>`}

/* ---------- the frame loop ---------- */
const V3=()=>new T.Vector3();let EYE=null,LOOK=null;
/* phones: a little fewer pixels and shadows drawn every second picture, so the game stays smooth and the phone cooler */
const PHONE=()=>matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900;
/* small things on the ground don't need a shadow of their own */
function slim(root){const S=new T.Vector3();root.updateMatrixWorld(true);let n=0;root.traverse(m=>{if(!m.isMesh||!m.castShadow||m.isSkinnedMesh)return;const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();S.setFromMatrixScale(m.matrixWorld);let k=Math.max(S.x,S.y,S.z);if(m.isInstancedMesh){const M=new T.Matrix4();let b=0;for(let i=0;i<m.count;i+=Math.max(1,m.count>>4)){m.getMatrixAt(i,M);S.setFromMatrixScale(M);b=Math.max(b,S.x,S.y,S.z)}k*=b}if(g.boundingSphere.radius*k<(PHONE()?.6:.35)){m.castShadow=false;n++}});return n}
function setQ(l){if(!G?.R)return;G.q=l;try{localStorage.setItem('nkG.q',String(l))}catch(e){}const dpr=devicePixelRatio||1;G.R.setPixelRatio(l>=2?1:l>=1?Math.min(1.25,dpr):Math.min(PHONE()?1.6:2,dpr));if(G.sun){if((l>=2||PHONE())&&G.sun.shadow.mapSize.x>1024){G.sun.shadow.mapSize.set(1024,1024);G.sun.shadow.map?.dispose();G.sun.shadow.map=null}G.sun.castShadow=l<3}resize()}
function fpsTick(rdt){G.fN=(G.fN||0)+1;G.fT=(G.fT||0)+rdt;if(G.fT<4)return;const fps=G.fN/G.fT;G.fN=0;G.fT=0;if(G.busy&&!RC?.on()&&!SL?.on()&&!QZ?.on()||(G.t||0)<8)return;/* a race lowers its own picture */if(fps<40&&G.post?.rich&&!(G.q>1)){G.post.rich=false;try{localStorage.setItem('nkG.rich','0')}catch(e){}return}if(fps<40&&(G.q||0)<3&&!RC?.on()){setQ((G.q||0)+1)}}
function loop(now){if(!G)return;G.raf=requestAnimationFrame(loop);if(document.hidden)return;const rdt=(now-G.last)/1000,dt=FA.tick(Math.min(.05,rdt));G.last=now;if(rdt<.5)fpsTick(rdt);circTick(dt);G.t+=dt;const L=G.L,me=G.me.o,p=me.position;if(!L)return;
 /* on the race track the race draws everything */
 if(RC?.on()){window.nkCars.engine(AC,null,0,false);RC.frame(rdt);if((G.goalT-=dt)<0){G.goalT=.25;syncPeers();musicTick()}return}
 if(QZ?.on()){QZ.frame(rdt);if((G.goalT-=dt)<0){G.goalT=.25;syncPeers();musicTick()}return}
 if(SL?.on()){window.nkCars.engine(AC,null,0,false);SL.frame(rdt);if((G.goalT-=dt)<0){G.goalT=.25;syncPeers();musicTick()}return}
 /* people and monsters far in the haze are not drawn */
 if((G.far=(G.far||0)+1)%15===0){const see=(o,r)=>{o.visible=Math.hypot(o.position.x-p.x,o.position.z-p.z)<r},r=(G.q||0)>=2?55:85;for(const m of L.mons||[])if(m.g&&!m.boss&&!m.dead)see(m.g.o,r);for(const n of L.npcs||[])see(n.g.o,r)}
 /* moving */
 if(!EYE){EYE=V3();LOOK=V3()}
 if(G.busy||!PL.on())G.lkX=G.lkY=G.fpT=0;else if(G.lkX||G.lkY){const q=1-Math.exp(-dt*30),a=G.lkX*q,b=G.lkY*q;G.lkX=Math.abs(G.lkX)<1e-4?0:G.lkX-a;G.lkY=Math.abs(G.lkY)<1e-4?0:G.lkY-b;if(!driving()){G.yaw+=a;me.rotation.y=G.yaw+Math.PI}G.fpP=clamp((G.fpP||0)+b,-1,1)}
 let mx=0,mz=0,run=G.keys.shift;if(!G.busy){const k=G.keys,f=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0)-G.joy.y,fpv=PL.on()&&!driving(),tr=fpv?(k.arrowright?1:0)-(k.arrowleft?1:0)+G.joy.x*.75:0,r=(k.d||(k.arrowright&&!fpv)?1:0)-(k.a||(k.arrowleft&&!fpv)?1:0)+G.joy.x*(fpv?.35:1);if(fpv){G.fpT=(G.fpT||0)+(tr*2-(G.fpT||0))*(1-Math.exp(-dt*14));if(!tr&&Math.abs(G.fpT)<.01)G.fpT=0;if(G.fpT){G.yaw-=G.fpT*dt;me.rotation.y=G.yaw+Math.PI}}
  /* through the eyes: forward is always where you look; going sideways, the view comes round to the walking direction once and stays there */
  if(fpv&&(f||r)&&!G.joy.x&&!G.joy.y){const key=f+','+r;if(G.fpK!==key){G.fpK=key;G.fpO=Math.atan2(-r,f)}const O=G.fpO,h=G.yaw+O,want=pd&&pd.drag||Math.abs(O)>1.8?0:clamp(O*3,-2.2,2.2);mx=-Math.sin(h);mz=-Math.cos(h);if(!(performance.now()-G.fpAt<250))G.fpV=0;G.fpAt=performance.now();G.fpV+=(want-G.fpV)*Math.min(1,dt*6);let s=G.fpV*dt;if(want&&Math.abs(s)>Math.abs(O))s=O;if(want)G.fpO-=s;else s=(G.fpV*=Math.exp(-dt*20))*dt;G.yaw+=s;G.fpW=1}
  else if(G.fpK=null,G.fpW=0,f||r){const sy=Math.sin(G.yaw),cy=Math.cos(G.yaw);mx=-sy*f+cy*r;mz=-cy*f-sy*r;if(Math.hypot(G.joy.x,G.joy.y)>.85)run=1}
  if(fpv&&!f&&!r&&!G.move&&G.fpV){/* let go in the middle of a turn: it fades out */G.fpV*=Math.exp(-dt*20);if(Math.abs(G.fpV)<.01)G.fpV=0;G.yaw+=G.fpV*dt;me.rotation.y=G.yaw+Math.PI}
  if(!f&&!r&&G.move){const dx=G.move.x-p.x,dz=G.move.z-p.z,d=Math.hypot(dx,dz),stop=G.move.then?(G.move.then.kind==='mon'?3:G.move.then.kind==='portal'?1:3):.5;if(d<stop){const t=G.move.then;G.move=null;if(t)interact(t)}else{mx=dx/d;mz=dz/d;run=d>14}}}
 if(G.kb){const q=dt/.22,x=p.x+G.kb.x*q,z=p.z+G.kb.z*q;if(Math.hypot(x,z)<NW.lim(L,x,z)&&!L.col.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.6)&&!(L.lake&&L.H(x,z)<-1.6)){p.x=x;p.z=z}G.kb.t-=dt;if(G.kb.t<=0)G.kb=null}
 G.dtN=dt;const car=driving();if(car){if(!G.busy){const k=G.keys;drive(dt,(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0)-G.joy.y,(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0)+G.joy.x)}else{G.carV=(G.carV||0)*.9;G.carS=0}const v=G.busy?0:G.carV||0,s=Math.sign(v);mx=Math.abs(v)>.05?Math.sin(me.rotation.y)*s:0;mz=Math.abs(v)>.05?Math.cos(me.rotation.y)*s:0}
 let ml=Math.hypot(mx,mz),fs=0,glide=0;
 /* through the eyes, steps start and stop softly instead of in one picture */
 if(PL.on()&&!car&&!G.busy){const s=(run?11:6)/Math.max(1,ml),q=1-Math.exp(-dt*12);G.fvX=(G.fvX||0)+(mx*s-(G.fvX||0))*q;G.fvZ=(G.fvZ||0)+(mz*s-(G.fvZ||0))*q;fs=Math.hypot(G.fvX,G.fvZ);if(fs>.15){glide=!ml;mx=G.fvX/fs;mz=G.fvZ/fs;ml=1}else if(!ml)fs=G.fvX=G.fvZ=0}else G.fvX=G.fvZ=0;
 G.mvN=ml>0?(run?2:1):0;if(ml>0){mx/=Math.max(1,ml);mz/=Math.max(1,ml);const sp=car?Math.abs(G.carV)*dt:(fs||(run?11:6))*mountSp()*(fed()?1.15:1)*PT.speed()*dt,ox=p.x,oz=p.z;let nx=p.x+mx*sp,nz=p.z+mz*sp;
  for(const c of L.col){if(c.y1!==undefined&&(p.y>c.y1||p.y+1.7<c.y0))continue;const dx=nx-c.x,dz=nz-c.z,d=Math.hypot(dx,dz),rr=c.r+(c.y1!==undefined&&!car?.36:car?1.5:.6);if(d<rr&&d>0){nx=c.x+dx/d*rr;nz=c.z+dz/d*rr}}
  const R=Math.hypot(nx,nz);const mR=NW.lim(L,nx,nz);if(R>mR){nx*=mR/R;nz*=mR/R}if(L.lake&&L.H(nx,nz)<-1.6){nx=p.x;nz=p.z}
  p.x=nx;p.z=nz;if(car&&Math.hypot(nx-ox,nz-oz)<sp*.6)G.carV*=.75;const ty=car?me.rotation.y:Math.atan2(mx,mz);let dd=ty-me.rotation.y;dd=Math.atan2(Math.sin(dd),Math.cos(dd));if(PL.on()){if(car)G.yaw=me.rotation.y+Math.PI;else if(G.fpW||glide)me.rotation.y=G.yaw+Math.PI;else{/* the view turns softly toward where you walk; walking straight back does not spin it */const ad=Math.abs(dd),want=pd&&pd.drag?0:G.move?clamp(dd*3,-2.4,2.4):ad<.05||ad>2.5?0:clamp(dd*1.15,-1.7,1.7);if(!(performance.now()-G.fpAt<250))G.fpV=0;G.fpAt=performance.now();G.fpV+=(want-G.fpV)*Math.min(1,dt*5);G.yaw+=G.fpV*dt;me.rotation.y=G.yaw+Math.PI}}else me.rotation.y+=dd*Math.min(1,dt*12);if(!PL.on()&&!ST().g2.camFree&&!(pd&&pd.drag)){let dy=(me.rotation.y+Math.PI)-G.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));G.yaw+=dy*Math.min(1,dt*(car?4:2.6))}if(!G.jy)play(G.me,G.mountO?'idle':run?'run':'walk');
  G.stepT=(G.stepT||0)+dt;if(G.stepT>(run?.28:.42)){G.stepT=0;if(!G.mountO)window.nkSound?.walk(ground(L.ld),run)}}
 else if(!G.jy&&!G.busy&&(G.me.name==='walk'||G.me.name==='run'))play(G.me,'idle');
 G.vy=(G.vy||0)-24*dt;G.jy=Math.max(0,(G.jy||0)+G.vy*dt);if(!G.jy)G.vy=0;let gh=L.H(p.x,p.z);if(L.ld.my){const g0=G.gh??gh;gh=BD.ground(L,p,g0+G.jy);if(gh<g0-.4)G.jy+=g0-gh;else if(gh>g0&&G.jy)G.jy=Math.max(0,G.jy-(gh-g0));G.gh=gh}p.y=gh+G.jy+(G.mountO&&!G.battleCam&&!G.mountO.userData.car?.55:0);
 /* portals take you when you walk in */
 if(!G.busy)for(const po of L.portals){if(Math.hypot(p.x-po.x,p.z-po.z)<2.4&&ml>0){portal(po);break}}
 /* monsters */
 const RQ=rings(),fg=!!G.battleCam,safe=fg||!!inRing(RQ,p.x,p.z,3);if(fg)G.fEnd=1;else if(G.fEnd&&!G.busy){/* a short rest after a fight */G.fEnd=0;G.calmT=performance.now()+5000}
 for(const m of L.mons){const o=m.g.o;m.g.mx.update(dt);if(m.st==='dead'||m.st==='battle'){if(m.hidR){m.hidR=0;o.visible=true}continue}
  const dp=Math.hypot(p.x-o.position.x,p.z-o.position.z);
  /* my own copy of the boss a friend is fighting: only the one in the fight is shown */
  if(m.boss&&!m.giant&&!L.ld.cave){const h=RQ.some(q=>q.boss&&Math.hypot(o.position.x-q.x,o.position.z-q.z)<q.r);if(h!==!!m.hidR){m.hidR=h?1:0;o.visible=!h}}
  if(m.st==='guard'){o.rotation.y=Math.atan2(p.x-o.position.x,p.z-o.position.z);if(dp<16&&m.g.name!=='idle'&&!m.g.lock)play(m.g,'idle');continue}
  let tx=m.tx,tz=m.tz,spd=2.2,anim='walk';
  const iq=inRing(RQ,o.position.x,o.position.z,.8);if(iq){if(!m.out||inRing(RQ,m.out.x,m.out.z,.8))m.out=ringOut(L,RQ,iq,o.position.x,o.position.z)}else if(m.out){m.out=null;m.tx=o.position.x;m.tz=o.position.z}
  if(m.out){tx=m.out.x;tz=m.out.z;spd=8;anim='run'}
  else if(!G.busy&&!safe&&dp<9&&!(m.calm>performance.now())&&!(G.calmT>performance.now())&&!inRing(RQ,o.position.x,o.position.z,7.5)){tx=p.x;tz=p.z;spd=4.6;anim='run';if(dp<1.9){battleMon(m);continue}}
  else{m.wt-=dt;if(m.wt<0){m.wt=3+Math.random()*4;const a=Math.random()*7,d=Math.random()*12;m.tx=m.home.x+Math.cos(a)*d;m.tz=m.home.z+Math.sin(a)*d;if(L.pathD(m.tx,m.tz)<5||(L.lake&&L.H(m.tx,m.tz)<-1)){m.tx=o.position.x;m.tz=o.position.z}}}
  const dx=tx-o.position.x,dz=tz-o.position.z,d=Math.hypot(dx,dz);const sx=o.position.x+dx/d*spd*dt,sz=o.position.z+dz/d*spd*dt;if(d>.4&&!m.out&&inRing(RQ,sx,sz,.8)){/* it stops at the edge of the circle */m.tx=o.position.x;m.tz=o.position.z;play(m.g,'idle')}else if(d>.4){o.position.x=sx;o.position.z=sz;o.position.y=L.H(o.position.x,o.position.z);o.rotation.y=Math.atan2(dx,dz);play(m.g,anim)}else play(m.g,'idle');m.x=o.position.x;m.z=o.position.z}
 L.npcs.forEach(n=>{if(n.g.o.visible===false)return;n.g.mx.update(dt);const lb=n.lb;if(lb){const b=lb.userData.b||(lb.userData.b=lb.scale.clone()),d=n.g.o.position.distanceTo(G.cam.position);lb.scale.copy(b).multiplyScalar(clamp(d/11,.3,1))}});LF.tick(L,dt);FK.tick(L,dt);PZ.tick(L,dt);SK.tick(L,dt);BD.tick(L,dt);TR.tick(G.me.o,G.t,!PL.on()&&!G.mountO);WN.tick(L,dt);NY.tick(L,dt);PL.tick(L,dt);G.me.mx.update(dt);peersTick(dt);ghostTick(dt);itemsTick();treasureTick();dungeonTick();motesTick(dt);funTick(dt);if((G.t|0)!==G.ut){G.ut=G.t|0;if(!G2().dressRef)wear();unlTick();gearHint();pagTick();foodTick();ghostFights();autoJoin();climbTick()}petTick(dt);actTick(dt);mountTick();const wg=G.me.o.userData.wings;if(wg&&wg.children.length<3)PL.flap(wg,G.t,ml>0?1:.25);else if(wg)wg.children.forEach((w,i)=>{w.rotation.y=(i<2?1:-1)*(.5+Math.sin(G.t*(ml>0?16:6))*.3)});
 L.anim.forEach(f=>f(dt,G.t));L.clouds?.forEach((c,i)=>{c.position.x+=dt*(1+i%3*.5);if(c.position.x>320)c.position.x=-320});
 if(G.beam?.visible){G.beam.material.opacity=.16+.08*Math.sin(G.t*3);G.beam.rotation.y+=dt}
 window.nkAlive.step(G,dt);
 BS.tick(dt);
 /* regen out of battle */
 if(!G.busy&&G.hp<G.maxHp){G.regen+=dt;if(G.regen>15){G.regen=0;G.hp++;hud()}}
 /* camera */
 /* the question sits on the right in low windows and on phones turned sideways: the fight moves to the left */
 {const w=G.root.clientWidth,h=G.root.clientHeight,k=G.battleCam&&w>700&&h<=640?w+'x'+h:'';if(k!==(G.vOff||'')){G.vOff=k;if(k)G.cam.setViewOffset(w,h,w*.26,0,w,h);else G.cam.clearViewOffset()}}
 /* on an upright phone the two sides don't fit next to each other: look over the hero's shoulder at the monster, above the question */
 const tall=G.battleCam&&G.cam.aspect<.8,tgt=G.battleCam?p.clone().lerp(G.battleCam.m.g.o.position,tall?.6:.5).add(new T.Vector3(0,tall?(G.battleCam.m.boss?-1.1:-1.5):G.cam.aspect>1.1&&!(G.others&&G.others.size)?-.9:-1.4,0)):p.clone().add(new T.Vector3(0,1.7,0));
 let dist=G.dist*(car?1.12+Math.abs(G.carV||0)*.012:1),pitch=G.pitch*(car?.8:1),yaw=G.yaw;if(G.battleCam){const m=G.battleCam.m.g.o.position,a=Math.atan2(m.x-p.x,m.z-p.z);yaw=a+Math.PI/2;const near=G.cam.aspect>1.1&&!(G.others&&G.others.size);dist=(G.battleCam.m.boss?(near?20:25):(near?13.5:19))*(G.vOff?1.3:1)*(G.camZ||1);pitch=(near?.46:.66)-(1-(G.camZ||1))*.5;if(tall){const bg=G.battleCam.m.boss;yaw=a+Math.PI+(bg?.4:.6);const sep=Math.hypot(m.x-p.x,m.z-p.z);dist=(sep*.75+(bg?13:6.8))*(G.camZ||1)+(G.others&&G.others.size?2:0);pitch=.34}}
 {const k=CN.cam(dt,p,tgt,tall);dist*=k.d;if(k.cut)G.camP=null;pitch+=k.p;yaw+=k.y}
 const lookUp=G.battleCam?0:NY.look(dt);if(lookUp){pitch+=(.1-pitch)*lookUp;dist+=(Math.min(dist,9)-dist)*lookUp}
 const cp=new T.Vector3(tgt.x+Math.sin(yaw)*Math.cos(pitch)*dist,tgt.y+Math.sin(pitch)*dist,tgt.z+Math.cos(yaw)*Math.cos(pitch)*dist);const gy=L.H(cp.x,cp.z)+1.2;if(cp.y<gy)cp.y=gy;/* never look through a hill */if(!L.ld.cave&&L.W)for(let i=1;i<5;i++){const k=i/5,h=L.H(tgt.x+(cp.x-tgt.x)*k,tgt.z+(cp.z-tgt.z)*k)+.6;if(tgt.y+(cp.y-tgt.y)*k<h)cp.y=Math.min(tgt.y+dist*1.3,Math.max(cp.y,tgt.y+(h-tgt.y)/k))}
 if(!G.camP)G.camP=cp.clone();G.camP.lerp(cp,Math.min(1,dt*(G.battleCam?3:8)));G.cam.position.copy(G.camP);if(G.shake>0){G.shake-=dt;G.cam.position.x+=(Math.random()-.5)*G.shake;G.cam.position.y+=(Math.random()-.5)*G.shake}if(lookUp)tgt.y+=5.2*lookUp;G.cam.lookAt(tgt);FA.cam(G.cam,tgt,Math.min(.05,rdt),L.H,G.vOff?e=>{const w=G.root.clientWidth,h=G.root.clientHeight;G.cam.setViewOffset(w,h,w*.26*(1-e),0,w,h)}:null);const fpv=PL.eyes(p,G.yaw,G.fpP||0,EYE,LOOK);if(fpv){G.camP.copy(cp);G.cam.position.copy(EYE);if(G.shake>0)G.cam.position.y+=(Math.random()-.5)*G.shake*.3;G.cam.lookAt(LOOK)}
 BS.cam(G.cam,dt);
 {/* the shadow follows in whole steps, so edges don't shimmer */const sx=Math.round(p.x/2)*2,sz=Math.round(p.z/2)*2;{const v=SUN();G.sun.position.set(sx+v.x*110,p.y+v.y*110,sz+v.z*110)};G.sun.target.position.set(sx,p.y,sz)}ATU.value=G.t;NL.U.t.value=G.t;if(NL.U.cam.value)NL.U.cam.value.copy(G.cam.position);NL.U.cut.value=fpv?0:G.battleCam?G.cam.position.distanceTo(tgt)+1:G.cam.position.distanceTo(tgt);NL.U.cutK.value=G.battleCam?.42:.17;
 /* prompt, goal and minimap, a few times a second */
 G.goalT-=dt;if(G.goalT<0){G.goalT=.25;if(!G.busy)prompt(nearest());if(!G.pick)goal();syncPeers();trainerTick();questTick();actHud();drawMini();tickTime();friendsBtn();onlineBar();G.achT=(G.achT||0)+1;if(G.achT%8===0)achTick();if(G.achT%1===0)musicTick()}
 if(G.room){G.room.tick(dt);const ex=G.post?.ex;if(G.post)G.post.ex=.6;draw3(G.room.sc,G.room.cam);if(G.post)G.post.ex=ex;return}draw3(G.scene,G.cam)}
const SUN=()=>SUN.v||(SUN.v=new T.Vector3(.66,.52,.36).normalize());
/* every land has its own sun, sky color and haze */
function air(ld){const a=NW.air(ld);SUN().set(...(a?.sun||[.66,.52,.36])).normalize();if(!a?.fog)return;const c=(o,h)=>o.set(h).convertSRGBToLinear();G.scene.fog=new T.Fog(c(new T.Color(),a.fog),a.fn,a.ff);c(G.sun.color,a.sc);G.sun.intensity=a.si;c(G.hemi.color,a.hc);c(G.hemi.groundColor,a.hg);G.hemi.intensity=a.hi;if(G.post){G.post.ex=a.ex;G.post.sat=a.sat}}
const dt3=()=>G.dtN||.016;
function draw3(sc,cam,sun){const atm=sc===G.scene&&CN?CN.light(dt3()):null;if(PHONE.v===undefined){PHONE.v=PHONE();if(G.post)G.post.ph=PHONE.v}const sm=G.R.shadowMap;if(PHONE.v||(G.q||0)>0){sm.autoUpdate=false;if(sc!==G.scene||(G.shN=(G.shN||0)+1)%2)sm.needsUpdate=true}else sm.autoUpdate=true;if(G.post)G.post.render(sc,cam,sun||(sc===G.scene&&!G.L.ld.cave?SUN():null),G.q||0,atm);else G.R.render(sc,cam)}
function drawMini(){MAP.mini(G.ui.querySelector('.gMiniW canvas'));MAP.tick(G.L,G.me.o.position)}

window.nkGame={heroes:HEROES.filter(h=>!h.leg).map(h=>({id:h.id,n:h.n,i:h.i})),open,close,live:liveInfo,_g:()=>G,_shot:a=>heroShot(a||0),_home:v=>openHome(v),_well:()=>weekGoal(),_swap:id=>swapHero(id),_qc:(q,el)=>qCard(q,el,()=>{},null,1),_cast:(m,id)=>cast(m,findSp(id),1,()=>{}),_rig:n=>oldRig(n),_play:play,_room:r=>{RM=r},_travel:id=>travel(id),_dc:()=>dChest(G.me.o.position.clone().add(new T.Vector3(0,0,-9))),_mc:()=>magicChest(),_fight:m=>battleMon(m),_guard:s=>guardian(s||G.L.shrines[0]),_dChest:p=>dChest(p),_chest:a=>{dChest(G.me.o.position.clone());ST().g2.dchestP={land:G.L.id,acc:a};magicChest()},_shop:()=>openShop(),_libs:()=>libs()};

/* ---------- the entrance in Nikol's portal ---------- */
const btn=()=>{if(A.hidden)return;const hi=A.querySelector('.nkHi');if(!hi||A.querySelector('.nkNewG'))return;const b=document.createElement('button');b.type='button';b.className='nkNewG';b.innerHTML='<i>🧙‍♀️</i><span><small>Ново · истински 3D герои, кратки уроци, битки с отговори</small><b>Приключението на знанието</b></span><em>Играй ›</em>';b.addEventListener('click',open);hi.after(b);css()};
new MutationObserver(btn).observe(A,{childList:true,subtree:true});btn();
let auto=location.hash==='#play';new MutationObserver(()=>{if(auto&&!A.hidden){auto=false;setTimeout(open,300)}}).observe(A,{attributes:true,attributeFilter:['hidden']});if(auto&&!A.hidden){auto=false;setTimeout(open,300)}
}
}
