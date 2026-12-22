/* Nikol's Academy: a 3D world to walk in, tokens, a shop, crystal rewards.
   Loaded after the learning block. Saves into the same atlas.nikol object (localStorage). */
{
const A=document.getElementById('nkApp'),api=()=>window.nkApi;
if(A&&window.nkApi){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IN=()=>A.querySelector('.nkIn');
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const DING=n=>{try{window.nkDing?.(n)}catch(_){}},POP=t=>{try{window.nkPop?.(t)}catch(_){}},SND=(f,d,t)=>{try{window.nkSnd?.(f,d,t)}catch(_){}};
const confetti=()=>{if(calm())return;const c=document.createElement('div');c.className='gmCf';const col=['#f2c14e','#ff8fb1','#7b4cc9','#2f8f5b','#2f6fd6'];c.innerHTML=Array.from({length:60},(_,i)=>`<i style="left:${Math.random()*100}%;background:${col[i%5]};animation-delay:${Math.random()*.6}s"></i>`).join('');document.body.append(c);setTimeout(()=>c.remove(),3000)};

/* ---------- shop items ---------- */
const ITEMS=[
 {id:'s1',c:'skin',n:'Светла кожа',p:0,v:'#f6d3b8'},{id:'s2',c:'skin',n:'Топла кожа',p:0,v:'#e8b48f'},{id:'s3',c:'skin',n:'Маслинова кожа',p:0,v:'#c68d64'},{id:'s4',c:'skin',n:'Тъмна кожа',p:0,v:'#8d5a3b'},
 {id:'r_violet',c:'robe',n:'Виолетова мантия',p:0,v:'#6a3fc1'},{id:'r_rose',c:'robe',n:'Розова мантия',p:15,v:'#e05a9a'},{id:'r_sky',c:'robe',n:'Небесна мантия',p:15,v:'#2f86d8'},{id:'r_mint',c:'robe',n:'Мента мантия',p:15,v:'#2fb38a'},{id:'r_sun',c:'robe',n:'Слънчева мантия',p:20,v:'#f2a31b'},{id:'r_ruby',c:'robe',n:'Рубинена мантия',p:25,v:'#c2203a'},{id:'r_night',c:'robe',n:'Нощна мантия',p:30,v:'#1d2552'},{id:'r_snow',c:'robe',n:'Снежна мантия',p:30,v:'#eef2ff'},
 {id:'h_brown',c:'hair',n:'Кестенява коса',p:0,v:'#5b3a1e'},{id:'h_black',c:'hair',n:'Черна коса',p:0,v:'#1b1412'},{id:'h_blond',c:'hair',n:'Руса коса',p:10,v:'#e3c06a'},{id:'h_red',c:'hair',n:'Червена коса',p:15,v:'#b5431f'},{id:'h_pink',c:'hair',n:'Розова коса',p:25,v:'#ff8fc8'},{id:'h_blue',c:'hair',n:'Синя коса',p:25,v:'#4f7dff'},{id:'h_silver',c:'hair',n:'Сребърна коса',p:30,v:'#d7dbe6'},{id:'h_purple',c:'hair',n:'Лилава боя',p:30,v:'#8a4fe0'},{id:'h_mint',c:'hair',n:'Ментова боя',p:30,v:'#5fe0b8'},{id:'h_gold',c:'hair',n:'Златна боя',p:45,v:'#ffc93a'},{id:'h_coral',c:'hair',n:'Коралова боя',p:35,v:'#ff7a5c'},{id:'h_sunset',c:'hair',n:'Залез (две багри)',p:60,v:'#ff8a3d',v2:'#d6336c',sw:'linear-gradient(135deg,#ff8a3d,#d6336c)'},{id:'h_ocean',c:'hair',n:'Океан (две багри)',p:60,v:'#1fb5d6',v2:'#2a3fb8',sw:'linear-gradient(135deg,#1fb5d6,#2a3fb8)'},{id:'h_cotton',c:'hair',n:'Захарен памук',p:70,v:'#ff9ad5',v2:'#8fd3ff',sw:'linear-gradient(135deg,#ff9ad5,#8fd3ff)'},{id:'h_fire',c:'hair',n:'Огнена коса',p:90,v:'#ffcf3a',v2:'#e8341c',sw:'linear-gradient(180deg,#ffcf3a,#e8341c)'},{id:'h_ice',c:'hair',n:'Ледена коса',p:90,v:'#eaf8ff',v2:'#6fc3ff',sw:'linear-gradient(180deg,#eaf8ff,#6fc3ff)'},{id:'h_galaxy',c:'hair',n:'Галактическа коса',p:120,v:'#2a1a6e',v2:'#c04fe0',sw:'radial-gradient(circle at 30% 30%,#fff 2px,transparent 3px),linear-gradient(135deg,#2a1a6e,#c04fe0)'},{id:'h_rainbow',c:'hair',n:'Дъгова коса',p:150,v:'#ff5b6e',v2:'#5b8cff',rb:1,sw:'linear-gradient(90deg,#ff5b6e,#ffb43a,#ffe14a,#5fd38a,#5b8cff,#a86bff)'},
 {id:'hat_wiz',c:'hat',n:'Магьосническа шапка',p:0,i:'🧙'},{id:'hat_none',c:'hat',n:'Без шапка',p:0,i:'🙂'},{id:'hat_crown',c:'hat',n:'Златна корона',p:80,i:'👑'},{id:'hat_bow',c:'hat',n:'Голяма панделка',p:40,i:'🎀'},{id:'hat_star',c:'hat',n:'Звездна шапка',p:60,i:'⭐'},{id:'hat_ears',c:'hat',n:'Зайчешки уши',p:50,i:'🐰'},{id:'hat_halo',c:'hat',n:'Светъл ореол',p:100,i:'😇'},
 {id:'pet_cat',c:'pet',n:'Котенце',p:60,i:'🐱'},{id:'pet_owl',c:'pet',n:'Мъдра сова',p:70,i:'🦉'},{id:'pet_fox',c:'pet',n:'Лисиче',p:80,i:'🦊'},{id:'pet_dragon',c:'pet',n:'Малко драконче',p:120,i:'🐉'},{id:'pet_unicorn',c:'pet',n:'Еднорог',p:150,i:'🦄'},
 {id:'m_broom',c:'mount',n:'Летяща метла',p:80,i:'🧹',sp:1.5},{id:'m_cloud',c:'mount',n:'Вълшебно облаче',p:120,i:'☁️',sp:1.7},{id:'m_pegasus',c:'mount',n:'Крилат кон',p:180,i:'🐴',sp:2},{id:'m_dragon',c:'mount',n:'Дракон за езда',p:250,i:'🐉',sp:2.3},
 {id:'c_princess',c:'costume',n:'Принцеса',p:120,i:'👸',d:'Бална рокля, блестяща тиара и пухкави ръкави.'},{id:'c_vampire',c:'costume',n:'Вампир',p:120,i:'🧛',d:'Черна пелерина с червена подплата и вампирски зъбки.'},{id:'c_fairy',c:'costume',n:'Фея',p:130,i:'🧚',d:'Прозрачни крила, които блестят, и венец от цветя.'},{id:'c_pirate',c:'costume',n:'Пират',p:110,i:'🏴‍☠️',d:'Капитански жакет, кърпа на главата и превръзка на окото.'},{id:'c_ninja',c:'costume',n:'Нинджа',p:110,i:'🥷',d:'Тъмен костюм, маска и лента на челото.'},{id:'c_hero',c:'costume',n:'Супергерой',p:140,i:'🦸',d:'Червена пелерина, маска и звезда на гърдите.'},{id:'c_robot',c:'costume',n:'Робот',p:140,i:'🤖',d:'Метална броня, светещ визьор и антенки.'},{id:'c_mermaid',c:'costume',n:'Русалка',p:160,i:'🧜',d:'Блестяща опашка с перка и мидена тиара.'},{id:'c_icequeen',c:'costume',n:'Ледена кралица',p:180,i:'❄️',d:'Снежна рокля, ледена корона и мантия от скреж.'},{id:'c_astro',c:'costume',n:'Астронавт',p:170,i:'👩‍🚀',d:'Скафандър, шлем и раница с кислород.'},{id:'c_witch',c:'costume',n:'Добра вещица',p:100,i:'🧙‍♀️',d:'Лилава рокля, зелена пелерина и шапка с панделка.'},{id:'c_dragon',c:'costume',n:'Драконов рицар',p:220,i:'🐲',d:'Зелена броня с люспи, драконови криле и рогца.'},
 {id:'d_flowers',c:'decor',n:'Вълшебни цветя',p:40,i:'🌷'},{id:'d_lamps',c:'decor',n:'Светещи фенери',p:50,i:'🏮'},{id:'d_balloons',c:'decor',n:'Балони',p:60,i:'🎈'},{id:'d_fountain',c:'decor',n:'Фонтан',p:90,i:'⛲'},{id:'d_rainbow',c:'decor',n:'Дъга',p:120,i:'🌈'},{id:'d_castle',c:'decor',n:'Мини замък',p:150,i:'🏰'}
];
const CATS=[['costume','🎭','Костюми'],['robe','👘','Мантии'],['hat','🎩','Шапки'],['hair','🎨','Боя за коса'],['skin','🙂','Кожа'],['pet','🐾','Любимци'],['mount','🐎','Ездитни'],['decor','🏡','За света']];
const DEF={skin:'s2',robe:'r_violet',hair:'h_brown',hat:'hat_wiz',pet:null,mount:null,costume:null};

/* ---------- crystals: milestones ---------- */
const lvl=xp=>Math.floor((xp||0)/100)+1;
const RAR={c:['Обикновен',20],r:['Рядък',40],e:['Епичен',70],l:['Легендарен',100]};
const CR=[
 {id:'start',r:'c',n:'Кристал на началото',how:'Мини първия си урок',col:'#7fd0ff',g:'oct',t:S=>Object.keys(S.log||{}).length>0},
 {id:'l3',r:'c',n:'Кристал на ниво 3',how:'Стигни ниво 3',col:'#8ef0b5',g:'ico',t:S=>lvl(S.xp)>=3},
 {id:'l5',r:'r',n:'Кристал на ниво 5',how:'Стигни ниво 5',col:'#f2c14e',g:'dod',t:S=>lvl(S.xp)>=5},
 {id:'l7',r:'e',n:'Легендарен кристал',how:'Стигни ниво 7',col:'#ff8fc8',g:'long',t:S=>lvl(S.xp)>=7},
 {id:'l10',r:'l',n:'Кристал на ниво 10',how:'Стигни ниво 10',col:'#b08cff',g:'oct',t:S=>lvl(S.xp)>=10},
 {id:'s3',r:'r',n:'Огнен кристал',how:'Учи 3 дни поред',col:'#ff7a4a',g:'tet',t:()=>api().streak()>=3},
 {id:'s7',r:'e',n:'Слънчев кристал',how:'Учи 7 дни поред',col:'#ffd84a',g:'dod',t:()=>api().streak()>=7},
 {id:'duel',r:'e',n:'Кристал на дуела',how:'Победи в Дуелната арена',col:'#ff5b6e',g:'long',t:S=>(S.bt?.wins||0)>0},
 {id:'rev5',r:'r',n:'Кристал на паметта',how:'Мини 5 преговора',col:'#5be0e0',g:'ico',t:S=>(S.revN||0)>=5},
 {id:'rc100',r:'r',n:'Кристал на мъдростта',how:'Спомни си цял урок на 100%',col:'#c6f36a',g:'oct',t:S=>Object.values(S.rc||{}).some(r=>r.p>=100)},
 {id:'all',r:'l',n:'Кристал на изследователя',how:'Мини всеки урок поне веднъж',col:'#ffffff',g:'dod',t:S=>api().LES.every(l=>S.log?.[l.k])},
 {id:'rich',r:'e',n:'Златен кристал',how:'Събери общо 300 жетона',col:'#ffcf3a',g:'tet',t:S=>(S.tokAll||0)>=300}
];

/* ---------- state ---------- */
const ST=()=>{const s=api().S();s.inv=s.inv||{};s.eq={...DEF,...(s.eq||{})};s.cr=s.cr||{};s.wc=s.wc||{};if(s.tok==null){s.tok=50;s.tokAll=50;s.tokXp=s.xp||0}if(s.tokXp==null)s.tokXp=s.xp||0;ITEMS.forEach(x=>{if(!x.p)s.inv[x.id]=1});return s};
const save=()=>api().save();
const item=id=>ITEMS.find(x=>x.id===id);
const look=eq=>({skin:item(eq.skin)?.v||'#e8b48f',robe:item(eq.robe)?.v||'#6a3fc1',hair:item(eq.hair)?.v||'#5b3a1e',hat:eq.hat||'hat_wiz',pet:eq.pet,hair2:item(eq.hair)?.v2||null,rb:item(eq.hair)?.rb||0,costume:eq.costume||null});
const addTok=(n,why)=>{const s=ST();s.tok+=n;s.tokAll=(s.tokAll||0)+n;save();pill();POP(`+${n} 🪙${why?' '+why:''}`)};
/* tokens follow XP: every 2 XP she earns anywhere gives 1 token */
const sync=()=>{if(A.hidden)return;const s=ST(),d=(s.xp||0)-(s.tokXp||0);if(d>0){s.tokXp=s.xp;const g=Math.ceil(d/2);s.tok+=g;s.tokAll=(s.tokAll||0)+g;save();pill();setTimeout(()=>POP(`+${g} 🪙`),900)}else if(d<0){s.tokXp=s.xp;save()}checkCr()};
const pill=()=>{const p=A.querySelector('.nkTokP');if(p)p.textContent='🪙 '+ST().tok;const w=document.querySelector('#nkW .wTok');if(w)w.textContent='🪙 '+ST().tok};

/* ---------- three.js, loaded only when a 3D view opens ---------- */
let TP=null;
const need3=()=>TP||(TP=new Promise((ok,no)=>{if(window.THREE)return ok(window.THREE);const s=document.createElement('script');s.src='vendor/three.min.js';s.onload=()=>ok(window.THREE);s.onerror=()=>{TP=null;no(new Error('3D'))};document.head.append(s)}));
const renderer=(T,cv)=>{const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));return r};
const disposeAll=(r,scene)=>{try{scene?.traverse(o=>{o.geometry?.dispose();const m=o.material;(Array.isArray(m)?m:m?[m]:[]).forEach(x=>{x.map?.dispose();x.dispose()})});r?.dispose();r?.forceContextLoss?.()}catch(_){}};
const emojiTex=(T,e,size=128)=>{const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.font=`${size*.78}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(e,size/2,size*.55);const t=new T.CanvasTexture(c);return t};
const sprite=(T,e,s=1.6)=>{const m=new T.Sprite(new T.SpriteMaterial({map:emojiTex(T,e),transparent:true,depthWrite:false}));m.scale.set(s,s,s);return m};
/* a spinning 3D medallion: the topic's picture on both faces of a gold coin */
const medal=(T,e,c,r=1.5)=>{const tex=emojiTex(T,e,256),face=new T.MeshStandardMaterial({map:tex,color:'#ffffff',emissive:c,emissiveIntensity:.25,roughness:.4}),rim=new T.MeshStandardMaterial({color:'#f2c14e',metalness:.8,roughness:.25});
 const g=new T.Group(),disc=new T.Mesh(new T.CylinderGeometry(r,r,.28,40),[rim,face,face]);disc.rotation.x=Math.PI/2;disc.rotation.y=Math.PI/2;
 const back=new T.Mesh(new T.CircleGeometry(r*.96,40),new T.MeshStandardMaterial({color:c,roughness:.5}));
 const ring=new T.Mesh(new T.TorusGeometry(r*1.18,.07,8,48),new T.MeshBasicMaterial({color:'#fff3a0'}));
 disc.castShadow=true;g.add(disc,ring);g.userData.ring=ring;return g};
const label=(T,txt,sub,col='#5a0f1c')=>{const c=document.createElement('canvas');c.width=512;c.height=sub?168:110;const x=c.getContext('2d');x.fillStyle='rgba(255,250,240,.94)';const r=26,w=c.width,h=c.height;x.beginPath();x.moveTo(r,0);x.arcTo(w,0,w,h,r);x.arcTo(w,h,0,h,r);x.arcTo(0,h,0,0,r);x.arcTo(0,0,w,0,r);x.fill();x.fillStyle=col;x.textAlign='center';x.font='700 54px "Bodoni Moda",Georgia,serif';x.fillText(txt,w/2,68,w-30);if(sub){x.fillStyle='#6d6164';x.font='600 38px Inter,system-ui,sans-serif';x.fillText(sub,w/2,134,w-30)}const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(5,5*c.height/c.width,1);s.renderOrder=5;return s};
const crystalGeo=(T,g)=>g==='ico'?new T.IcosahedronGeometry(.8,0):g==='dod'?new T.DodecahedronGeometry(.8,0):g==='tet'?new T.TetrahedronGeometry(.95,0):g==='long'?(()=>{const o=new T.OctahedronGeometry(.75,0);o.scale(.7,1.6,.7);return o})():new T.OctahedronGeometry(.85,0);
const crystalMesh=(T,c,lit=true)=>{const m=new T.Mesh(crystalGeo(T,c.g),new T.MeshStandardMaterial({color:lit?c.col:'#2b2540',emissive:lit?c.col:'#000',emissiveIntensity:lit?.35:0,metalness:.2,roughness:.15,transparent:true,opacity:lit?.92:.7,flatShading:true}));return m};

/* ---------- the wizard: blocky, original, dressed from the shop ---------- */
function avatar(T,L){const g=new T.Group(),M=c=>new T.MeshToonMaterial({gradientMap:gradMap(T),color:c,roughness:.7}),B=(w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c));m.castShadow=true;return m};
 const legL=B(.32,.7,.34,'#3a2a55'),legR=legL.clone();legL.geometry.translate(0,-.35,0);legL.position.set(-.2,.75,0);legR.position.set(.2,.75,0);
 const robe=new T.Mesh(new T.CylinderGeometry(.42,.62,1.05,8),M(L.robe));robe.position.y=1.15;robe.castShadow=true;
 const belt=B(.9,.1,.7,'#f2c14e');belt.position.y=1.3;
 const armL=B(.24,.72,.26,L.robe),armR=armL.clone();armL.geometry.translate(0,-.33,0);armL.position.set(-.55,1.62,0);armR.position.set(.55,1.62,0);
 const handL=B(.2,.18,.2,L.skin);handL.position.y=-.72;armL.add(handL);const handR=handL.clone();armR.add(handR);
 const wand=new T.Mesh(new T.CylinderGeometry(.035,.045,.75,6),M('#6b3f1d'));wand.rotation.x=Math.PI/2.4;wand.position.set(0,-.8,.3);armR.add(wand);
 const tip=new T.Mesh(new T.SphereGeometry(.08,10,8),new T.MeshBasicMaterial({color:'#fff6a8'}));tip.position.set(0,-.62,.65);armR.add(tip);
 const head=B(.72,.68,.66,L.skin);head.position.y=2.05;
 const eye=new T.MeshBasicMaterial({color:'#1b1412'}),e1=new T.Mesh(new T.BoxGeometry(.1,.13,.02),eye),e2=e1.clone();e1.position.set(-.15,.04,.335);e2.position.set(.15,.04,.335);head.add(e1,e2);
 const blush=new T.MeshBasicMaterial({color:'#ff9db5'}),b1=new T.Mesh(new T.BoxGeometry(.1,.05,.02),blush),b2=b1.clone();b1.position.set(-.24,-.1,.335);b2.position.set(.24,-.1,.335);head.add(b1,b2);
 const smile=new T.Mesh(new T.BoxGeometry(.16,.04,.02),new T.MeshBasicMaterial({color:'#8a3b2a'}));smile.position.set(0,-.16,.335);head.add(smile);
 const hairTop=B(.78,.2,.72,L.hair);hairTop.position.y=.36;const hairBack=B(.78,.78,.16,L.hair);hairBack.position.set(0,-.08,-.36);const fringe=B(.78,.14,.08,L.hair);fringe.position.set(0,.24,.34);
 const tail=B(.22,.55,.22,L.hair2||L.hair);tail.position.set(0,-.36,-.48);head.add(hairTop,hairBack,fringe,tail);if(L.hair2){fringe.material=M(L.hair2);const tips=B(.8,.2,.18,L.hair2);tips.position.set(0,-.4,-.36);head.add(tips)}if(L.rb){const RB=['#ff5b6e','#ffb43a','#ffe14a','#5fd38a','#5b8cff','#a86bff'];RB.forEach((c,k)=>{const st=B(.13,.8,.18,c);st.position.set(-.325+k*.13,-.08,-.37);head.add(st)});hairBack.visible=false}
 const hat=new T.Group();hat.position.y=.46;head.add(hat);
 const H=L.hat;
 if(H==='hat_wiz'||H==='hat_star'){const c=H==='hat_star'?'#1d2552':'#4b2a8a';const brim=new T.Mesh(new T.CylinderGeometry(.68,.68,.06,20),M(c));const cone=new T.Mesh(new T.ConeGeometry(.42,1.05,16),M(c));cone.position.y=.55;cone.rotation.z=-.15;hat.add(brim,cone);const st=new T.Mesh(new T.OctahedronGeometry(.13,0),new T.MeshBasicMaterial({color:'#ffd84a'}));st.position.set(.12,.5,.36);hat.add(st);if(H==='hat_star'){for(let i=0;i<5;i++){const s2=st.clone();s2.scale.setScalar(.6);s2.position.set(Math.cos(i*1.3)*.35,.2+i*.14,Math.sin(i*1.3)*.35);hat.add(s2)}}}
 if(H==='hat_crown'){const cr=new T.Mesh(new T.CylinderGeometry(.4,.4,.28,10,1,true),new T.MeshStandardMaterial({color:'#f2c14e',metalness:.8,roughness:.25,side:T.DoubleSide}));cr.position.y=.1;hat.add(cr);for(let i=0;i<5;i++){const p=new T.Mesh(new T.ConeGeometry(.08,.2,6),cr.material);const a=i/5*Math.PI*2;p.position.set(Math.cos(a)*.38,.33,Math.sin(a)*.38);hat.add(p);const j=new T.Mesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:['#ff5b6e','#5be0e0','#8ef0b5','#b08cff','#ffd84a'][i]}));j.position.set(Math.cos(a)*.41,.1,Math.sin(a)*.41);hat.add(j)}}
 if(H==='hat_bow'){const m=M('#ff5b9a');const l=new T.Mesh(new T.ConeGeometry(.22,.4,4),m);l.rotation.z=Math.PI/2;l.position.set(-.22,.02,-.1);const r=l.clone();r.rotation.z=-Math.PI/2;r.position.x=.22;const k=new T.Mesh(new T.SphereGeometry(.1,8,6),m);k.position.set(0,.02,-.1);hat.add(l,r,k)}
 if(H==='hat_ears'){const m=M('#ffffff'),p=M('#ffc2d6');for(const s of[-1,1]){const e=new T.Mesh(new T.BoxGeometry(.16,.6,.08),m);e.position.set(s*.2,.3,0);e.rotation.z=s*-.15;const i=new T.Mesh(new T.BoxGeometry(.08,.44,.02),p);i.position.z=.05;e.add(i);hat.add(e)}}
 if(H==='hat_halo'){const h=new T.Mesh(new T.TorusGeometry(.36,.05,8,28),new T.MeshBasicMaterial({color:'#fff3a0'}));h.rotation.x=Math.PI/2;h.position.y=.35;hat.add(h);g.userData.halo=h}
 g.add(legL,legR,robe,belt,armL,armR,head);g.userData={...g.userData,legL,legR,armL,armR,head,tip};if(L.costume)dress(T,L,{g,M,B,robe,belt,armL,armR,legL,legR,head,hat,e1,e2,smile});try{toonify(T,g,true)}catch(_){}return g}
/* ---------- costumes: each one restyles the wizard ---------- */
function dress(T,L,P){const{g,M,B,robe,belt,armL,armR,legL,legR,head,hat}=P,C=L.costume;
 const col=(m,c)=>{m.material=M(c)},glow=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,side:T.DoubleSide});
 const body=(r,a,b,l)=>{col(robe,r);col(armL,a||r);col(armR,a||r);if(b)col(belt,b);if(l){col(legL,l);col(legR,l)}};
 const cape=(c,lin)=>{const cp=B(1.05,1.55,.05,c);cp.position.set(0,1.2,-.42);cp.rotation.x=.1;g.add(cp);if(lin){const ln=B(.95,1.45,.02,lin);ln.position.z=.035;cp.add(ln)}g.userData.cape=cp;return cp};
 const tiara=(c,gem)=>{hat.visible=false;const t=new T.Group();t.position.y=.38;head.add(t);const m=new T.MeshStandardMaterial({color:c,metalness:.8,roughness:.25});for(let k=-2;k<=2;k++){const sp=new T.Mesh(new T.ConeGeometry(.05,.16+(k===0?.12:0)-Math.abs(k)*.02,6),m);sp.position.set(k*.12,.08,.3-Math.abs(k)*.04);t.add(sp)}const band=B(.62,.06,.06,c);band.material=m;band.position.set(0,0,.3);t.add(band);const j=new T.Mesh(new T.OctahedronGeometry(.06,0),glow(gem));j.position.set(0,.05,.34);t.add(j);return t};
 const wings=(c,o,big)=>{const w=new T.Group();w.position.set(0,1.6,-.4);g.add(w);for(const sd of[-1,1]){const up=new T.Mesh(new T.CircleGeometry(big?.75:.55,big?3:16),glow(c,o));up.scale.set(1,1.3,1);up.position.set(sd*(big?.75:.5),.2,0);up.rotation.z=sd*(big?.6:.35);const lo=new T.Mesh(new T.CircleGeometry(big?.5:.36,big?3:16),glow(c,o));lo.position.set(sd*.4,-.35,0);lo.rotation.z=sd*-.4;w.add(up,lo)}g.userData.wings=w;return w};
 if(C==='c_princess'){body('#ff8fc8','#ffd0ea','#ffffff');robe.scale.set(1.35,1,1.35);for(const a of[armL,armR]){const pf=new T.Mesh(new T.SphereGeometry(.2,10,8),M('#ffd0ea'));pf.position.y=.02;a.add(pf)}const hem=new T.Mesh(new T.TorusGeometry(.8,.06,6,24),M('#ffffff'));hem.rotation.x=Math.PI/2;hem.position.y=.66;g.add(hem);tiara('#f2c14e','#ff5bb0')}
 if(C==='c_vampire'){body('#1b1222','#1b1222','#c2203a','#120c18');hat.visible=false;cape('#120c18','#b0102a');const col2=B(.95,.45,.06,'#120c18');col2.position.set(0,1.9,-.3);col2.rotation.x=-.3;g.add(col2);for(const sd of[-1,1]){const f=new T.Mesh(new T.ConeGeometry(.03,.09,4),M('#ffffff'));f.rotation.x=Math.PI;f.position.set(sd*.05,-.21,.34);head.add(f)}}
 if(C==='c_fairy'){body('#8fe3b0','#c9f5d8','#ffd84a');wings('#bfefff',.55);hat.visible=false;const wr=new T.Group();wr.position.y=.38;head.add(wr);['#ff7aa8','#ffd84a','#b08cff','#7ae0ff','#ff9f43','#8ef0b5'].forEach((c,k)=>{const fl=new T.Mesh(new T.SphereGeometry(.07,8,6),glow(c));const a=k/6*Math.PI*2;fl.position.set(Math.cos(a)*.36,0,Math.sin(a)*.34);wr.add(fl)})}
 if(C==='c_pirate'){body('#1d2a55','#1d2a55','#6b3f1d','#2a1d12');hat.visible=false;const bd=B(.8,.18,.74,'#c2203a');bd.position.y=.34;head.add(bd);const kn=B(.12,.3,.08,'#c2203a');kn.position.set(-.3,.15,-.4);kn.rotation.z=.4;head.add(kn);P.e2.visible=false;const pt=B(.16,.16,.03,'#111111');pt.position.set(.15,.04,.345);head.add(pt);const st=B(.74,.04,.03,'#111111');st.position.set(0,.16,.345);st.rotation.z=-.35;head.add(st);for(const k of[-1,1]){const bt=new T.Mesh(new T.SphereGeometry(.04,6,6),M('#f2c14e'));bt.position.set(.08*k,1.45,.5);g.add(bt)}}
 if(C==='c_ninja'){body('#22252e','#22252e','#c2203a','#1a1c22');hat.visible=false;const mk=B(.74,.3,.06,'#22252e');mk.position.set(0,-.15,.33);head.add(mk);P.smile.visible=false;const hb=B(.76,.12,.7,'#c2203a');hb.position.y=.22;head.add(hb);const tl=B(.08,.4,.04,'#c2203a');tl.position.set(.1,.1,-.38);tl.rotation.z=-.5;head.add(tl)}
 if(C==='c_hero'){body('#2f6fd6','#2f6fd6','#f2c14e','#c2203a');hat.visible=false;cape('#d6243a');const em=new T.Mesh(new T.OctahedronGeometry(.16,0),glow('#ffd84a'));em.scale.z=.3;em.position.set(0,1.5,.48);g.add(em);const mk=B(.74,.14,.03,'#d6243a');mk.position.set(0,.05,.345);head.add(mk)}
 if(C==='c_robot'){const met=new T.MeshStandardMaterial({color:'#c3cad6',metalness:.35,roughness:.4});for(const m of[robe,armL,armR,legL,legR])m.material=met;col(belt,'#3a7bd5');const vz=new T.Mesh(new T.BoxGeometry(.6,.14,.03),glow('#4ff0ff'));vz.position.set(0,.05,.35);head.add(vz);P.e1.visible=P.e2.visible=false;hat.visible=false;for(const sd of[-1,1]){const an=new T.Mesh(new T.CylinderGeometry(.02,.02,.35,6),met);an.position.set(sd*.22,.5,0);const bl=new T.Mesh(new T.SphereGeometry(.06,8,6),glow(sd<0?'#ff5b6e':'#4ff0ff'));bl.position.y=.2;an.add(bl);head.add(an)}const pn=new T.Mesh(new T.BoxGeometry(.3,.22,.04),glow('#4ff0ff',.7));pn.position.set(0,1.42,.5);g.add(pn)}
 if(C==='c_mermaid'){body('#1fb5a6','#bff3ec','#b08cff');legL.visible=legR.visible=false;const tl=new T.Mesh(new T.ConeGeometry(.36,.9,10),new T.MeshStandardMaterial({color:'#18a6a0',metalness:.5,roughness:.35}));tl.rotation.x=Math.PI;tl.position.y=.45;g.add(tl);const fin=new T.Mesh(new T.ConeGeometry(.35,.3,3),glow('#7af0ff',.85));fin.rotation.set(Math.PI/2,0,0);fin.scale.set(1.4,1,.3);fin.position.set(0,.06,0);g.add(fin);tiara('#ffd0ea','#7af0ff')}
 if(C==='c_icequeen'){body('#cfeeff','#eaf8ff','#6fc3ff');robe.scale.set(1.25,1,1.25);cape('#a8dcff','#eaf8ff').material=glow('#a8dcff',.75);hat.visible=false;const cr=new T.Group();cr.position.y=.4;head.add(cr);for(let k=0;k<7;k++){const ic=new T.Mesh(new T.ConeGeometry(.05,.22+(k%2)*.12,4),glow('#bff0ff',.9));const a=k/7*Math.PI*2;ic.position.set(Math.cos(a)*.33,.1,Math.sin(a)*.33);cr.add(ic)}}
 if(C==='c_astro'){body('#eef2ff','#eef2ff','#ff7a2f','#dfe5f2');hat.visible=false;const hm=new T.Mesh(new T.SphereGeometry(.62,18,14),new T.MeshStandardMaterial({color:'#bfe6ff',transparent:true,opacity:.28,roughness:.1,metalness:.3}));head.add(hm);const pk=B(.7,.8,.35,'#dfe5f2');pk.position.set(0,1.35,-.55);g.add(pk);const fl=new T.Mesh(new T.BoxGeometry(.18,.12,.03),glow('#2f6fd6'));fl.position.set(-.18,1.55,.5);g.add(fl)}
 if(C==='c_witch'){body('#5a2a9a','#5a2a9a','#8ef0b5','#2a1d12');cape('#1f8a5a');}
 if(C==='c_dragon'){body('#2f8a4a','#3fa85a','#f2c14e','#1f5a32');hat.visible=false;wings('#2f8a4a',.95,1);for(const sd of[-1,1]){const hn=new T.Mesh(new T.ConeGeometry(.07,.3,6),M('#f2e6c8'));hn.position.set(sd*.24,.45,-.05);hn.rotation.z=sd*-.35;head.add(hn)}for(let k=0;k<4;k++){const sc=new T.Mesh(new T.ConeGeometry(.08,.2,4),M('#1f5a32'));sc.position.set(0,1.75-k*.3,-.5);sc.rotation.x=-.6;g.add(sc)}}
}

/* ---------- the Academy world ---------- */
let W=null;
const SUBPOS=6,R1=19;
/* ---------- the realms: one themed land for every subject ---------- */
const REALM={
 dungeon:{n:'Пещерата на Забравените знания',sky:'#0b0618',fog:'#1a0f2a',gr:'#2e2440',rk:'#3a3248',sea:'#120a24',pl:'#4a3a6a',g:'🦇',gn:'Духът на пещерата',tips:['Тук всяко заклинание е въпрос. Мисли спокойно, времето спира, докато отговаряш.','Пазителят е най-силен, когато се ядоса. Пий отвара 🧪 с H, ако здравето ти падне.','Светещите скали крият 🪨 звезден камък.']},
 geo:{n:'Земите на Географията',sky:'#163f5e',fog:'#2a6487',gr:'#6fbf5a',rk:'#6b5a3a',sea:'#1f6fb0',pl:'#e6d3a3',g:'🧭',gn:'Изследователят Гео',tips:['Картата е като рисунка на Земята отгоре. Север е винаги нагоре.','Планините са високи, равнините са ниски и равни. Погледни вулкана там!','Океаните покриват повече от 2/3 от Земята.']},
 nature:{n:'Лабораторията на Природата',sky:'#0c1538',fog:'#1a2a5c',gr:'#3f9f78',rk:'#3a4a6a',sea:'#1a3a7a',pl:'#cfe8e0',g:'🔬',gn:'Професор Искра',tips:['Всеки учен първо наблюдава, после пита „защо?“.','Светлината пътува по права линия. Затова има сенки.','Планетите обикалят около Слънцето. Виж ги как се въртят над нас!']},
 bel:{n:'Градът на Буквите',sky:'#3a1426',fog:'#5e2440',gr:'#e9d8b8',rk:'#8a5a3a',sea:'#5a2a6a',pl:'#fff4dc',g:'🪶',gn:'Перото Буквичка',tips:['Думите са тухлички: корен, представка, наставка, окончание.','Когато четеш на глас, мозъкът запомня два пъти по-добре.','Опитай да кажеш синоним на всяка дума, която чуеш днес.']},
 hist:{n:'Долината на Историята',sky:'#3a2a14',fog:'#6a4a24',gr:'#d9bd7c',rk:'#8a6a3a',sea:'#2a5a7a',pl:'#efe0bc',g:'🏺',gn:'Пазителят Хронос',tips:['Историята е като дълъг влак от събития. Всяко идва след друго.','Колоните, пирамидите и замъците тук са от различни епохи.','Запомняй с „кой, кога, къде“. Така историята става разказ.']},
 math:{n:'Кулата на Числата',sky:'#1a1040',fog:'#2c1c66',gr:'#8a7be0',rk:'#4a3a8a',sea:'#2a2a7a',pl:'#e8e4ff',g:'📐',gn:'Магьосникът Числото',tips:['Всяка задача е загадка. Прочети я два пъти, преди да смяташ.','Фигурите около нас имат ъгли, страни и върхове. Преброй ги!','Проверявай: събирането се проверява с изваждане.']},
 eng:{n:'Островът на Английския',sky:'#132447',fog:'#24386c',gr:'#6aa86a',rk:'#5a5a6a',sea:'#1f4f9e',pl:'#e8e8f0',g:'💂',gn:'Mister Ben',tips:['Hello! Кажи на глас всяка нова дума три пъти.','Английският се учи като песен: слушай и повтаряй.','Опитай днес да кажеш едно изречение на английски.']}
};
const realmOf=id=>REALM[id]||{n:id,sky:'#2a1d5c',fog:'#3a2a7a',gr:'#5fae5a',rk:'#6b5a4a',sea:'#2a4f9e',pl:'#e9dcc4',g:'🦉',gn:'Мира',tips:['Учи по малко всеки ден.']};
function poiList(){const subs=api().SUBS,les=api().LES,out=[];
 subs.forEach((s,i)=>{const a=-Math.PI/2+i/SUBPOS*Math.PI*2,n=les.filter(l=>l.s===s.id).length;out.push({t:'sub',id:s.id,n:realmOf(s.id).n,sn:s.n,i:s.i,c:s.c,cnt:n,x:Math.cos(a)*R1,z:Math.sin(a)*R1,a})});
 const sp=[['arena','⚔️','Дуелна арена','Тест на всички уроци','#a3203a'],['tree','🌳','Дървото на паметта','Днешен преговор','#2f8f5b'],['shop','🛍️','Магазинът','Харчи жетоните си','#d9485f'],['cave','💎','Кристалната пещера','Твоите награди','#4f7dff']];
 sp.forEach(([t,i,n,d,c],j)=>{const a=-Math.PI/2+(j+.5)/4*Math.PI*2,r=32;out.push({t,i,n,d,c,x:Math.cos(a+Math.PI/4)*r,z:Math.sin(a+Math.PI/4)*r})});
 out.push({t:'npc',id:'owl',i:'🦉',n:'Мъдрата сова Мира',x:4.6,z:-4.8,r:1},{t:'npc',id:'bot',i:'🤖',n:'Роботчето Звездичко',x:24,z:6,r:1});
 return out}
function realmPOIs(sid){const les=api().LES.filter(l=>l.s===sid),n=les.length,R=Math.max(12,n*1.9),step=n>1?Math.min(Math.PI*1.55/(n-1),.95):0,out=[];
 les.forEach((l,i)=>{const a=-Math.PI/2+(i-(n-1)/2)*step;out.push({t:'les',k:l.k,n:l.n,d:l.d,i:l.ico||'📘',c:(api().SUBS.find(s=>s.id===sid)||{}).c||'#7b4cc9',x:Math.cos(a)*R,z:Math.sin(a)*R,r:1.6,les:l})});
 out.push({t:'home',i:'🏰',n:'Обратно в Академията',d:'Портал',c:'#f2c14e',x:-R*.8,z:R*.8+2,r:1.2});
 out.push({t:'guide',id:sid,i:realmOf(sid).g,n:realmOf(sid).gn,x:3.4,z:R*.45,r:1});
 return out}
const txtTex=(T,t,col,size=256)=>{const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.font=`800 ${size*.7}px Georgia,serif`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=size*.05;x.strokeStyle='#fff';x.strokeText(t,size/2,size*.55);x.fillStyle=col;x.fillText(t,size/2,size*.55);return new T.CanvasTexture(c)};
const txtSprite=(T,t,col,s=2)=>{const m=new T.Sprite(new T.SpriteMaterial({map:txtTex(T,t,col),transparent:true,depthWrite:false}));m.scale.set(s,s,s);return m};
/* themed scenery made from simple shapes */
function realmDecor(T,scene,id,anim,col,R){const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o}),add=(o,x,z,r)=>{o.position.x=x;o.position.z=z;o.traverse(q=>q.castShadow=true);scene.add(o);if(r)col.push({x,z,r})};
 const ring=(i,n,r0)=>{const a=i/n*Math.PI*2+.3;return [Math.cos(a)*r0,Math.sin(a)*r0]};
 const out=(i,n)=>{let [x,z]=ring(i,n,R+7+(i%3)*2.2);if(z>R&&Math.abs(x)<6)x+=x<0?-7:7;return [x,z]};
 if(id==='geo'){/* a big globe, mountains, a volcano, lakes */
  const g=new T.Group(),gl=new T.Mesh(new T.SphereGeometry(2.6,32,20),M('#3fa0e0',{emissive:'#123a6a',emissiveIntensity:.35})),land=new T.Mesh(new T.SphereGeometry(2.64,14,10),new T.MeshBasicMaterial({color:'#7be08f',wireframe:true,transparent:true,opacity:.55}));gl.add(land);gl.position.y=5.4;const st=new T.Mesh(new T.CylinderGeometry(1,1.6,2.8,10),M('#c9a46a'));st.position.y=1.4;const ax=new T.Mesh(new T.TorusGeometry(3,.12,8,40,Math.PI),M('#f2c14e',{metalness:.7,roughness:.3}));ax.position.y=5.4;ax.rotation.z=Math.PI/2;g.add(gl,st,ax);add(g,0,0,2.8);anim.push({o:gl,k:'spin'});
  for(let i=0;i<9;i++){const[x,z]=out(i,9);const h=5+((i*7)%5)*1.4,m=new T.Group(),c=new T.Mesh(new T.ConeGeometry(2.6+(i%3)*.6,h,7),M(i===4?'#5a3a2a':'#7a8a7a',{flatShading:true}));c.position.y=h/2;m.add(c);
   if(i===4){const lv=new T.Mesh(new T.CylinderGeometry(.8,1.1,.4,10),new T.MeshBasicMaterial({color:'#ff5b2a'}));lv.position.y=h-.1;m.add(lv);for(let j=0;j<4;j++){const s=sprite(T,'💨',1.6);s.position.y=h+1+j;m.add(s);anim.push({o:s,k:'smoke',y:h+1,p:j/4})}}
   else{const sn=new T.Mesh(new T.ConeGeometry((2.6+(i%3)*.6)*.38,h*.38,7),M('#ffffff',{flatShading:true}));sn.position.y=h-h*.19+.02;m.add(sn)}add(m,x,z,2.6)}
  for(let i=0;i<4;i++){const[x,z]=ring(i,4,R*.55);const l=new T.Mesh(new T.CircleGeometry(1.6+i%2,20),M('#4fb3ff',{roughness:.2,emissive:'#1a5a8a',emissiveIntensity:.3}));l.rotation.x=-Math.PI/2;l.position.set(x+2,.04,z);scene.add(l)}
  const cp=new T.Group();for(let i=0;i<4;i++){const c=new T.Mesh(new T.ConeGeometry(.5,3,4),M(i?'#f4ede2':'#d9485f'));c.rotation.x=Math.PI/2;c.rotation.y=i*Math.PI/2;c.position.set(Math.sin(i*Math.PI/2)*1.5,.15,Math.cos(i*Math.PI/2)*1.5);cp.add(c)}cp.rotation.y=Math.PI;add(cp,-6,R*.5,0)}
 if(id==='nature'){/* a sun with orbiting planets, flasks, an atom */
  const sun=new T.Mesh(new T.SphereGeometry(2.2,24,16),new T.MeshBasicMaterial({color:'#ffd84a'}));sun.position.y=7;scene.add(sun);const pl=new T.PointLight('#ffd84a',.9,40);pl.position.y=7;scene.add(pl);col.push({x:0,z:0,r:1.6});const ped=new T.Mesh(new T.CylinderGeometry(1,1.4,3,10),M('#cfe8e0'));ped.position.y=1.5;scene.add(ped);
  [['#9aa0a8',.35,3.4],['#f0b46a',.5,4.6],['#3fa0e0',.55,6],['#e0533d',.42,7.4],['#e8c48a',1,9.4]].forEach(([c,s,r],i)=>{const o=new T.Group();o.position.y=7;const p=new T.Mesh(new T.SphereGeometry(s,16,12),M(c));p.position.x=r;o.add(p);if(i===4){const rg=new T.Mesh(new T.RingGeometry(s*1.3,s*1.9,24),new T.MeshBasicMaterial({color:'#e8d8a8',side:T.DoubleSide,transparent:true,opacity:.8}));rg.rotation.x=1.2;p.add(rg)}const tr=new T.Mesh(new T.RingGeometry(r-.03,r+.03,64),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.18,side:T.DoubleSide}));tr.rotation.x=-Math.PI/2;tr.position.y=7;scene.add(o,tr);anim.push({o,k:'orbit',v:.9/(i+1)})});
  const fc=['#ff5b9a','#5bd07a','#4f9dff','#ffa53a','#b08cff','#5be0e0'];
  for(let i=0;i<8;i++){const[x,z]=out(i,8),f=new T.Group(),c=fc[i%6],gm=M(c,{transparent:true,opacity:.75,emissive:c,emissiveIntensity:.35,roughness:.1});const b=new T.Mesh(new T.SphereGeometry(1.5,18,14),gm);b.position.y=1.5;const n=new T.Mesh(new T.CylinderGeometry(.45,.55,2,12),gm);n.position.y=3.6;const cork=new T.Mesh(new T.CylinderGeometry(.5,.45,.5,10),M('#8a5a3a'));cork.position.y=4.8;f.add(b,n,cork);for(let j=0;j<3;j++){const bb=new T.Mesh(new T.SphereGeometry(.18,8,6),new T.MeshBasicMaterial({color:'#ffffff'}));f.add(bb);anim.push({o:bb,k:'bubble',p:j/3})}add(f,x,z,1.7)}
  const at=new T.Group();const nuc=new T.Mesh(new T.SphereGeometry(.6,14,10),M('#ff5b6e',{emissive:'#a3203a',emissiveIntensity:.5}));at.add(nuc);for(let j=0;j<3;j++){const t=new T.Mesh(new T.TorusGeometry(1.8,.06,8,48),new T.MeshBasicMaterial({color:'#7fd0ff'}));t.rotation.set(j*1.05,j*.6,0);at.add(t);const e=new T.Mesh(new T.SphereGeometry(.2,8,6),new T.MeshBasicMaterial({color:'#ffffff'}));e.position.x=1.8;t.add(e)}at.position.set(-6,4,R*.5);scene.add(at);anim.push({o:at,k:'atom'})}
 if(id==='bel'){/* giant books, floating letters, a quill and an inkwell */
  const ink=new T.Group(),jar=new T.Mesh(new T.CylinderGeometry(1.6,2,2.4,14),M('#1d2552',{roughness:.2,metalness:.3}));jar.position.y=1.2;const q=new T.Mesh(new T.ConeGeometry(.5,7,8),M('#ffffff'));q.position.set(.6,5,0);q.rotation.z=-.35;const vane=new T.Mesh(new T.PlaneGeometry(1.6,5),M('#ff8fc8',{side:T.DoubleSide}));vane.position.set(.9,5.6,0);vane.rotation.z=-.35;ink.add(jar,q,vane);add(ink,0,0,2.2);anim.push({o:vane,k:'flag'});
  const bc=['#d9485f','#2f6fd6','#2f8f5b','#f2c14e','#7b4cc9','#a0662a','#ff8fc8','#1b8a9a'];
  for(let i=0;i<9;i++){const[x,z]=out(i,9),b=new T.Group(),h=4+(i%3)*1.5,c=new T.Mesh(new T.BoxGeometry(3,h,1),M(bc[i%8])),pg=new T.Mesh(new T.BoxGeometry(2.8,h-.3,.95),M('#fff8e8'));pg.position.x=.12;c.position.y=h/2;pg.position.y=h/2;const sp=new T.Mesh(new T.BoxGeometry(.2,h*.6,1.02),M('#f2c14e',{metalness:.6}));sp.position.set(-1.4,h/2,0);b.add(pg,c,sp);c.position.x=-.1;b.rotation.y=Math.atan2(x,z)+(i%2?.3:-.3);add(b,x,z,2)}
  const L='АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЮЯ';for(let i=0;i<22;i++){const s=txtSprite(T,L[(i*7)%L.length],bc[i%8],1.8);const a=i/22*Math.PI*2,r=4+(i%4)*3.2;s.position.set(Math.cos(a)*r,3+(i%5)*1.1,Math.sin(a)*r);scene.add(s);anim.push({o:s,k:'bob',y:s.position.y,p:i})}
  for(let i=0;i<3;i++){const sc=new T.Mesh(new T.CylinderGeometry(.35,.35,2.6,12),M('#f4e2b8'));sc.rotation.z=Math.PI/2;sc.position.set(-7+i*1.2,.35,R*.5+i);scene.add(sc)}}
 if(id==='hist'){/* columns, a pyramid, a castle tower, an obelisk, amphorae */
  const tm=new T.Group(),st=M('#f1e7d0');for(let i=0;i<6;i++){const a=i/6*Math.PI*2,c=new T.Mesh(new T.CylinderGeometry(.35,.4,5,12),st);c.position.set(Math.cos(a)*2.4,2.5,Math.sin(a)*2.4);tm.add(c)}const rf=new T.Mesh(new T.CylinderGeometry(3.2,3.2,.6,6),st);rf.position.y=5.3;const tp=new T.Mesh(new T.ConeGeometry(3.2,1.4,6),M('#c9a46a'));tp.position.y=6.3;const fl=new T.Mesh(new T.CylinderGeometry(3,3.2,.3,6),st);fl.position.y=.15;tm.add(rf,tp,fl);add(tm,0,0,3);const fire=sprite(T,'🔥',1.6);fire.position.y=1.3;tm.add(fire);anim.push({o:fire,k:'bob',y:1.3,p:0});
  const items=[()=>{const p=new T.Mesh(new T.ConeGeometry(5,6,4),M('#d9b46a',{flatShading:true}));p.position.y=3;return p},()=>{const g=new T.Group(),w=M('#9a8a7a');const t=new T.Mesh(new T.CylinderGeometry(1.6,1.8,7,10),w);t.position.y=3.5;g.add(t);for(let j=0;j<8;j++){const m=new T.Mesh(new T.BoxGeometry(.6,.7,.6),w);const a=j/8*Math.PI*2;m.position.set(Math.cos(a)*1.6,7.3,Math.sin(a)*1.6);g.add(m)}const f=new T.Mesh(new T.PlaneGeometry(1.2,.7),M('#d9485f',{side:T.DoubleSide}));f.position.set(.6,9,0);g.add(f);anim.push({o:f,k:'flag'});return g},()=>{const o=new T.Mesh(new T.CylinderGeometry(.3,.7,7,4),M('#c9b89a'));o.position.y=3.5;return o},()=>{const g=new T.Group(),m=M('#c0643a');const b=new T.Mesh(new T.SphereGeometry(.9,14,10),m);b.scale.y=1.3;b.position.y=1.2;const n=new T.Mesh(new T.CylinderGeometry(.3,.4,.8,10),m);n.position.y=2.6;g.add(b,n);return g},()=>{const g=new T.Group(),s=M('#e6dcc4');const a=new T.Mesh(new T.TorusGeometry(2,.5,8,16,Math.PI),s);a.position.y=3;const l=new T.Mesh(new T.BoxGeometry(1,3,1),s),r=l.clone();l.position.set(-2,1.5,0);r.position.set(2,1.5,0);g.add(a,l,r);return g}];
  for(let i=0;i<9;i++){const[x,z]=out(i,9),o=items[i%5]();o.rotation.y=Math.atan2(x,z);add(o,x,z,i%5===0?4:i%5===3?1:2)}}
 if(id==='math'){/* floating shapes, digits and a stair of cubes */
  const sh=[new T.BoxGeometry(1.8,1.8,1.8),new T.TetrahedronGeometry(1.4,0),new T.OctahedronGeometry(1.3,0),new T.TorusGeometry(1,.38,10,24),new T.ConeGeometry(1.1,2,4),new T.DodecahedronGeometry(1.2,0)],cs=['#ff5b6e','#ffd84a','#5bd07a','#4f9dff','#b08cff','#ffa53a'];
  const big=new T.Mesh(new T.IcosahedronGeometry(2.4,0),M('#b08cff',{flatShading:true,emissive:'#4a2a9a',emissiveIntensity:.4,metalness:.3}));big.position.y=6;scene.add(big);anim.push({o:big,k:'spin'});const ped=new T.Mesh(new T.CylinderGeometry(1,1.6,3,6),M('#e8e4ff'));ped.position.y=1.5;scene.add(ped);col.push({x:0,z:0,r:1.6});
  for(let i=0;i<10;i++){const[x,z]=out(i,10),m=new T.Mesh(sh[i%6],M(cs[i%6],{flatShading:true,emissive:cs[i%6],emissiveIntensity:.25}));m.position.set(x,2.5+(i%3),z);m.castShadow=true;scene.add(m);anim.push({o:m,k:'tumble',y:m.position.y,p:i})}
  for(let i=0;i<14;i++){const s=txtSprite(T,'0123456789+−×÷='[i%15],cs[i%6],1.6);const a=i/14*Math.PI*2,r=5+(i%3)*3.4;s.position.set(Math.cos(a)*r,4+(i%4),Math.sin(a)*r);scene.add(s);anim.push({o:s,k:'bob',y:s.position.y,p:i})}
  for(let i=0;i<6;i++){const c=new T.Mesh(new T.BoxGeometry(1.4,.7*(i+1),1.4),M(cs[i]));c.position.set(-8+i*1.4,.35*(i+1),R*.5);c.castShadow=true;scene.add(c)}col.push({x:-4.5,z:R*.5,r:2})}
 if(id==='eng'){/* a clock tower, a red bus, a phone box, floating ABC */
  const tw=new T.Group(),st=M('#c9a46a');const b=new T.Mesh(new T.BoxGeometry(3,10,3),st);b.position.y=5;const top=new T.Mesh(new T.ConeGeometry(2.3,3.4,4),M('#3a4a5a'));top.position.y=11.7;top.rotation.y=Math.PI/4;tw.add(b,top);for(let j=0;j<4;j++){const f=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:'#fff8e8'}));const a=j*Math.PI/2;f.position.set(Math.sin(a)*1.52,8.2,Math.cos(a)*1.52);f.rotation.y=a;const h=new T.Mesh(new T.BoxGeometry(.08,.7,.02),new T.MeshBasicMaterial({color:'#1b1412'}));h.position.set(0,.3,.01);f.add(h);tw.add(f);anim.push({o:h,k:'hand'})}add(tw,0,0,2.3);
  const bus=()=>{const g=new T.Group(),r=M('#d9283a');const a=new T.Mesh(new T.BoxGeometry(5,4,2.2),r);a.position.y=2.4;g.add(a);for(let j=0;j<2;j++){const w=new T.Mesh(new T.BoxGeometry(4.6,.8,2.25),new T.MeshBasicMaterial({color:'#bfe3ff'}));w.position.y=1.8+j*1.7;g.add(w)}for(const x of[-1.6,1.6])for(const z of[-1.1,1.1]){const wh=new T.Mesh(new T.CylinderGeometry(.5,.5,.3,14),M('#1b1412'));wh.rotation.x=Math.PI/2;wh.position.set(x,.5,z);g.add(wh)}return g};
  const box=()=>{const g=new T.Group(),r=M('#d9283a');const a=new T.Mesh(new T.BoxGeometry(1.4,3.2,1.4),r);a.position.y=1.6;const c=new T.Mesh(new T.BoxGeometry(1.5,.3,1.5),r);c.position.y=3.3;g.add(a,c);return g};
  const tree=()=>{const g=new T.Group(),t=new T.Mesh(new T.CylinderGeometry(.3,.4,2.4,6),M('#7a4a24')),l=new T.Mesh(new T.SphereGeometry(1.6,10,8),M('#3f8f3a',{flatShading:true}));t.position.y=1.2;l.position.y=3.2;g.add(t,l);return g};
  for(let i=0;i<9;i++){const[x,z]=out(i,9),o=[bus,box,tree][i%3]();o.rotation.y=Math.atan2(x,z)+Math.PI/2;add(o,x,z,i%3===0?2.8:1.2)}
  ['A','B','C','Hi!','cat','sun','Yes','I','am'].forEach((t,i)=>{const s=txtSprite(T,t,['#2f6fd6','#d9283a','#2f8f5b'][i%3],2.2);const a=i/9*Math.PI*2,r=5+(i%3)*3;s.position.set(Math.cos(a)*r,4+(i%3),Math.sin(a)*r);scene.add(s);anim.push({o:s,k:'bob',y:s.position.y,p:i})})}
}
/* the mounts she can ride */
const MOUNT={m_broom:{h:.9,fly:1},m_cloud:{h:1,fly:1},m_pegasus:{h:1.3,fly:0},m_dragon:{h:1.6,fly:1}};
function mountMesh(T,id){const g=new T.Group(),M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.7,...o});
 if(id==='m_broom'){const s=new T.Mesh(new T.CylinderGeometry(.08,.08,3,8),M('#8a5a2a'));s.rotation.x=Math.PI/2;s.position.y=.7;const b=new T.Mesh(new T.ConeGeometry(.45,1.1,10),M('#e3c06a'));b.rotation.x=-Math.PI/2;b.position.set(0,.7,-1.8);g.add(s,b);for(let i=0;i<5;i++){const sp=new T.Mesh(new T.SphereGeometry(.07,6,5),new T.MeshBasicMaterial({color:'#fff6a8'}));sp.position.set((i-2)*.15,.6,-2.4-i*.2);g.add(sp)}}
 else if(id==='m_cloud'){const w=M('#ffffff',{roughness:1});[[0,0,0,.9],[.8,.1,0,.65],[-.8,.1,0,.65],[0,.15,.7,.6],[0,.1,-.7,.6]].forEach(([x,y,z,r])=>{const s=new T.Mesh(new T.SphereGeometry(r,14,10),w);s.position.set(x,.55+y,z);g.add(s)})}
 else{const dr=id==='m_dragon',c=dr?'#3fa65a':'#f4f0ff',body=new T.Mesh(new T.BoxGeometry(1,1,2.2),M(c));body.position.y=.9;const neck=new T.Mesh(new T.BoxGeometry(.5,1,.5),M(c));neck.position.set(0,1.6,1.1);neck.rotation.x=.4;const head=new T.Mesh(new T.BoxGeometry(.6,.55,.9),M(c));head.position.set(0,2.15,1.45);g.add(body,neck,head);
  for(const x of[-.35,.35])for(const z of[-.8,.8]){const l=new T.Mesh(new T.BoxGeometry(.25,.7,.25),M(dr?'#2f7a42':'#e0d8f0'));l.position.set(x,.35,z);g.add(l)}
  const wm=M(dr?'#7be08f':'#ffffff',{side:T.DoubleSide,transparent:true,opacity:.92});const wl=new T.Mesh(new T.PlaneGeometry(2,1),wm),wr=wl.clone();wl.position.set(-1.3,1.4,0);wr.position.set(1.3,1.4,0);wl.rotation.x=wr.rotation.x=-Math.PI/2;g.add(wl,wr);g.userData.wings=[wl,wr];
  const mane=new T.Mesh(new T.BoxGeometry(.2,.6,.9),M(dr?'#f2c14e':'#ff8fc8'));mane.position.set(0,1.95,.95);g.add(mane);if(!dr){const horn=new T.Mesh(new T.ConeGeometry(.08,.5,8),M('#f2c14e'));horn.position.set(0,2.55,1.7);horn.rotation.x=.6;g.add(horn)}}
 g.traverse(o=>o.castShadow=true);return g}

async function openWorld(reg,from,pos){if(window.atlasGame1===false){window.nkGame?.open();return} /* paused: play game 2 instead */
 reg=reg&&reg!=='academy'&&REALM[reg]?reg:'academy';const ac=reg==='academy',RM=realmOf(reg);if(ac&&reg!=='academy')reg='academy';
 const title=ac?'🏰 Академията на '+esc(api().prof?.().n||'Никол'):`${esc((api().SUBS.find(s=>s.id===reg)||{}).i||'')} ${esc(RM.n)}`;
 let T;const box=document.createElement('div');box.id='nkW';box.dataset.reg=reg;box.innerHTML=`<canvas aria-label="${ac?'Академията':esc(RM.n)}: 3D свят. Ходи с героя си и влез в портал, за да учиш."></canvas>
 <div class="wTop"><button type="button" class="wX" data-wx="1">‹ Назад</button><b>${title}</b>${ac?'':'<button type="button" class="wList" data-wl="1">📋 Уроци</button>'}<button type="button" class="wMenu" data-wm="1">📜</button><span class="wTok">🪙 ${ST().tok}</span></div>
 <div class="wLoad">Магията се зарежда… ✨</div>
 <div class="wArr" hidden><i>➤</i><span></span></div>
 <div class="wHint">Ходи със стрелките или WASD · влачи екрана, за да въртиш · Space скача${ST().eq.mount?' · M язди':''}</div>
 <button type="button" class="wGo" hidden></button>
 <div class="wTalk" hidden role="dialog" aria-live="polite"></div>
 <div class="wJoy" aria-hidden="true"><i></i></div><button type="button" class="wJump" aria-label="Скок">⤒</button>${ST().eq.mount?`<button type="button" class="wRide" aria-label="Язди">${esc(item(ST().eq.mount)?.i||'🐎')}</button>`:''}`;
 document.body.append(box);document.body.style.overflow='hidden';const wx=box.querySelector('.wX');wx.addEventListener('click',()=>{if(!ac){closeWorld();openWorld('academy',reg)}else{closeWorld();api().draw()}});
 box.querySelector('.wList')?.addEventListener('click',()=>{closeWorld();api().setSub(reg);A.scrollTop=0});
 box.querySelector('.wMenu').addEventListener('click',()=>window.nkQuest?.menu('quests'));
 try{T=await need3()}catch(e){box.querySelector('.wLoad').textContent='3D светът не може да се зареди сега. Провери интернета и опитай пак.';return}
 if(!box.isConnected)return;box.querySelector('.wLoad').remove();
 const cv=box.querySelector('canvas'),r=renderer(T,cv);cv.tabIndex=0;cv.style.outline='none';cv.focus();r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene();scene.background=new T.Color(ac?'#2a1d5c':RM.sky);scene.fog=new T.Fog(ac?'#3a2a7a':RM.fog,150,560);
 const cam=new T.PerspectiveCamera(58,1,.1,1600);
 scene.add(new T.HemisphereLight('#cfd8ff','#4a3a2a',.75));const sun=new T.DirectionalLight('#fff2d6',.9);sun.position.set(20,40,15);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,far:120});scene.add(sun);
 const sg=new T.BufferGeometry(),sp=[];for(let i=0;i<1400;i++){const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI*.48,R=900;sp.push(Math.cos(a)*Math.cos(b)*R,Math.sin(b)*R+10,Math.sin(a)*Math.cos(b)*R)}sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));scene.add(new T.Points(sg,new T.PointsMaterial({color:'#fff',size:2.2,fog:false})));
 const moon=new T.Mesh(new T.SphereGeometry(6,24,16),new T.MeshBasicMaterial({color:'#fff3c4',fog:false}));moon.position.set(-300,260,-420);moon.scale.setScalar(5);scene.add(moon);
 const P=ac?poiList():realmPOIs(reg),anim=[],col=[];
 const RR=ac?19:Math.hypot(P[0].x,P[0].z)||12;const IR=ac?330:Math.max(210,Math.hypot(P[0].x,P[0].z)+180),LIM=IR-3;
 const sea=new T.Mesh(new T.CircleGeometry(1200,64),new T.MeshStandardMaterial({color:ac?'#2a4f9e':RM.sea,roughness:.3,metalness:.2}));sea.rotation.x=-Math.PI/2;sea.position.y=-1.2;scene.add(sea);
 const isl=new T.Mesh(new T.CylinderGeometry(IR,IR-6,3,48),new T.MeshStandardMaterial({color:ac?'#5fae5a':RM.gr,roughness:.95}));isl.position.y=-1.5;isl.receiveShadow=true;scene.add(isl);
 const rock=new T.Mesh(new T.ConeGeometry(IR-6,22,12),new T.MeshStandardMaterial({color:ac?'#6b5a4a':RM.rk,flatShading:true}));rock.rotation.x=Math.PI;rock.position.y=-14;scene.add(rock);
 const trunkM=new T.MeshStandardMaterial({color:'#7a4a24'});
 let globe=null;
 if(ac){
 const plaza=new T.Mesh(new T.CircleGeometry(8,40),new T.MeshStandardMaterial({color:'#e9dcc4',roughness:.9}));plaza.rotation.x=-Math.PI/2;plaza.position.y=.02;plaza.receiveShadow=true;scene.add(plaza);
 const ring=new T.Mesh(new T.RingGeometry(R1-1.4,R1+1.4,64),new T.MeshStandardMaterial({color:'#d8c7a6',roughness:.9}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;ring.receiveShadow=true;scene.add(ring);
 globe=new T.Mesh(new T.SphereGeometry(1.6,24,16),new T.MeshStandardMaterial({color:'#3fa0e0',roughness:.4,emissive:'#123a6a',emissiveIntensity:.4}));globe.position.y=4;const gl2=new T.Mesh(new T.SphereGeometry(1.62,12,8),new T.MeshBasicMaterial({color:'#7be08f',wireframe:true,transparent:true,opacity:.5}));globe.add(gl2);
 const ped=new T.Mesh(new T.CylinderGeometry(1,1.4,2.4,8),new T.MeshStandardMaterial({color:'#f4ede2'}));ped.position.y=1.2;ped.castShadow=true;scene.add(ped,globe);
 col.push({x:0,z:0,r:1.6});
 const leafM=[new T.MeshStandardMaterial({color:'#3f8f3a',flatShading:true}),new T.MeshStandardMaterial({color:'#4fa64a',flatShading:true}),new T.MeshStandardMaterial({color:'#e07ab0',flatShading:true})];
 let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
 const FEAT=[{x:58,z:24,r:13},{x:-68,z:-46,r:5},{x:38,z:-62,r:8},{x:-44,z:44,r:9},{x:-20,z:78,r:6},{x:76,z:-20,r:6}];
 academyLands(T,scene,anim,col,FEAT);
 for(let i=0;i<170;i++){const a=rnd()*Math.PI*2,rr=26+rnd()*64;if(Math.abs(rr-50)<2.5)continue;if(FEAT.some(f=>Math.hypot(f.x-Math.cos(a)*rr,f.z-Math.sin(a)*rr)<f.r+2))continue;if(rr>27&&rr<36&&P.some(p=>Math.hypot(p.x-Math.cos(a)*rr,p.z-Math.sin(a)*rr)<6))continue;if(P.some(p=>p.t==='npc'&&Math.hypot(p.x-Math.cos(a)*rr,p.z-Math.sin(a)*rr)<3))continue;const t=new T.Group(),h=1.2+rnd()*1.2,tr=new T.Mesh(new T.CylinderGeometry(.22,.3,h,6),trunkM);tr.position.y=h/2;const lf=new T.Mesh(new T.IcosahedronGeometry(1+rnd()*.7,0),leafM[i%7===0?2:i%2]);lf.position.y=h+.7;tr.castShadow=lf.castShadow=true;t.add(tr,lf);t.position.set(Math.cos(a)*rr,0,Math.sin(a)*rr);scene.add(t);col.push({x:t.position.x,z:t.position.z,r:.9})}
 }else{
  const R=Math.hypot(P[0].x,P[0].z)||12;
  const plaza=new T.Mesh(new T.CircleGeometry(R+3.5,48),new T.MeshStandardMaterial({color:RM.pl,roughness:.9}));plaza.rotation.x=-Math.PI/2;plaza.position.y=.02;plaza.receiveShadow=true;scene.add(plaza);
    realmDecor(T,scene,reg,anim,col,R);realmFar(T,scene,reg,anim,col,R,IR)}
 const sites=wilds(T,scene,anim,col,IR,ac?'academy':reg,ac?78:(Math.hypot(P[0].x,P[0].z)||12)+24);const ex=extras(T,scene,anim,col,IR,ac?'academy':reg,ac?60:(Math.hypot(P[0].x,P[0].z)||12)+18);
 /* towers, places, lesson altars, guides */
 P.forEach(p=>{const g=new T.Group();g.position.set(p.x,0,p.z);g.lookAt(0,0,0);scene.add(g);
  if(p.t==='sub'){const off=!p.cnt,c=off?'#8a8296':p.c;const tw=new T.Mesh(new T.CylinderGeometry(2.4,2.8,7,10),new T.MeshStandardMaterial({color:c,roughness:.8}));tw.position.y=3.5;tw.castShadow=tw.receiveShadow=true;
   const roof=new T.Mesh(new T.ConeGeometry(3.2,4,10),new T.MeshStandardMaterial({color:'#3a2a6a',flatShading:true}));roof.position.y=9;roof.castShadow=true;
   const door=new T.Mesh(new T.PlaneGeometry(1.6,2.6),new T.MeshBasicMaterial({color:off?'#555':'#ffe9a8'}));door.position.set(0,1.3,2.62);
   const win=new T.Mesh(new T.CircleGeometry(.6,16),new T.MeshBasicMaterial({color:'#fff3c4'}));win.position.set(0,5.2,2.55);
   const flag=new T.Mesh(new T.PlaneGeometry(1.2,.7),new T.MeshStandardMaterial({color:p.c,side:T.DoubleSide}));flag.position.set(.6,12,0);const pole=new T.Mesh(new T.CylinderGeometry(.05,.05,1.8),trunkM);pole.position.y=11.6;
   const e=medal(T,p.i,off?'#555':p.c,1.4);e.position.y=14.2;anim.push({o:e,k:'med',y:14.2,p:Math.random()*6,poi:p});anim.push({o:flag,k:'flag'});
   const lb=label(T,p.sn.length>18?p.sn.split(' ')[0]:p.sn,off?'Скоро':p.cnt+(p.cnt===1?' урок':' урока'),p.c);lb.position.y=16.4;
   g.add(tw,roof,door,win,flag,pole,e,lb);col.push({x:p.x,z:p.z,r:3})}
  else if(p.t==='npc'||p.t==='guide'){const ped=new T.Mesh(new T.CylinderGeometry(.9,1.1,.5,16),new T.MeshStandardMaterial({color:'#f4ede2'}));ped.position.y=.25;const s=sprite(T,p.i,3);s.position.y=2.2;const lb=label(T,p.n,p.t==='npc'?'Говори с мен':'Твоят водач тук','#4b2a8a');lb.scale.multiplyScalar(.75);lb.position.y=4.6;const mk=sprite(T,'❗',1.3);mk.position.y=5.9;mk.visible=false;g.add(ped,s,lb,mk);p.mk=mk;anim.push({o:s,k:'bob',y:2.2,p:p.x},{o:mk,k:'bob',y:5.9,p:1});col.push({x:p.x,z:p.z,r:1})}
  else if(p.t==='friend'){const av=avatar(T,p.look);av.rotation.y=Math.PI;g.add(av);const lb=label(T,'🗿 '+p.n,'Ниво '+p.lv+' · статуя, не е онлайн','#8a8aa0');lb.scale.multiplyScalar(.7);lb.position.y=3.6;g.add(lb);if(p.pet){const pt=sprite(T,p.pet,1.2);pt.position.set(1.2,1.2,0);g.add(pt);anim.push({o:pt,k:'bob',y:1.2,p:2})}col.push({x:p.x,z:p.z,r:.8})}
  else if(p.t==='les'){const L=p.les,S0=api().S(),dn=S0.log?.[L.k],st=api().stars(L),c=p.c;
   const base=new T.Mesh(new T.CylinderGeometry(1.7,2,1,8),new T.MeshStandardMaterial({color:dn?'#f2c14e':'#f4ede2',metalness:dn?.5:0,roughness:.5}));base.position.y=.5;base.castShadow=base.receiveShadow=true;
   const glow=new T.Mesh(new T.RingGeometry(2.1,2.7,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.6,side:T.DoubleSide}));glow.rotation.x=-Math.PI/2;glow.position.y=.05;
   const cr=new T.Mesh(new T.OctahedronGeometry(.6,0),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.6,flatShading:true}));cr.position.y=1.6;
   const e=medal(T,p.i,c,1.2);e.position.y=3.6;anim.push({o:e,k:'med',y:3.6,p:Math.random()*6,poi:p},{o:glow,k:'pulse'},{o:cr,k:'spin'});
   const lb=label(T,p.n.length>22?p.n.slice(0,21)+'…':p.n,dn?'★'.repeat(st)+'☆'.repeat(3-st):'✨ Нов урок',c);lb.position.y=5.8;lb.scale.multiplyScalar(.9);g.add(base,glow,cr,e,lb);col.push({x:p.x,z:p.z,r:2})}
  else if(p.t==='home'){const tor=new T.Mesh(new T.TorusGeometry(2.2,.35,12,40),new T.MeshStandardMaterial({color:'#f2c14e',emissive:'#7b4cc9',emissiveIntensity:.5,metalness:.6,roughness:.3}));tor.position.y=2.6;const sw=new T.Mesh(new T.CircleGeometry(1.9,40),new T.MeshBasicMaterial({color:'#b08cff',transparent:true,opacity:.6,side:T.DoubleSide}));sw.position.y=2.6;const lb=label(T,p.n,'🏰 Портал',p.c);lb.scale.multiplyScalar(.8);lb.position.y=5.6;g.add(tor,sw,lb);anim.push({o:sw,k:'pulse'},{o:tor,k:'spinz'});}
  else{const c=p.c;let base;
   if(p.t==='arena'){base=new T.Mesh(new T.CylinderGeometry(3.6,3.8,.6,24),new T.MeshStandardMaterial({color:'#3a0a14'}));base.position.y=.3;const tor=new T.Mesh(new T.TorusGeometry(2.4,.35,12,40),new T.MeshStandardMaterial({color:'#f2c14e',emissive:'#a3203a',emissiveIntensity:.6,metalness:.6,roughness:.3}));tor.position.y=3.4;const sw=new T.Mesh(new T.CircleGeometry(2.1,40),new T.MeshBasicMaterial({color:'#ff5b6e',transparent:true,opacity:.55,side:T.DoubleSide}));sw.position.y=3.4;g.add(base,tor,sw);anim.push({o:sw,k:'pulse'},{o:tor,k:'spinz'})}
   if(p.t==='tree'){const tr=new T.Mesh(new T.CylinderGeometry(.6,1,5,8),trunkM);tr.position.y=2.5;const cr=new T.Mesh(new T.IcosahedronGeometry(3.4,1),new T.MeshStandardMaterial({color:'#4fbf7a',flatShading:true,emissive:'#1d6b45',emissiveIntensity:.25}));cr.position.y=7;tr.castShadow=cr.castShadow=true;g.add(tr,cr);for(let i=0;i<9;i++){const f=new T.Mesh(new T.SphereGeometry(.22,8,6),new T.MeshBasicMaterial({color:['#ffd84a','#ff8fc8','#7fd0ff'][i%3]}));const a=i/9*Math.PI*2;f.position.set(Math.cos(a)*3.2,6.5+Math.sin(i)*1.2,Math.sin(a)*3.2);g.add(f);anim.push({o:f,k:'bob',y:f.position.y,p:i})}}
   if(p.t==='shop'){base=new T.Mesh(new T.BoxGeometry(5,3,3.4),new T.MeshStandardMaterial({color:'#f4ede2'}));base.position.y=1.5;const aw=new T.Mesh(new T.CylinderGeometry(2.1,2.1,5.4,3,1),new T.MeshStandardMaterial({color:'#d9485f',flatShading:true}));aw.rotation.z=Math.PI/2;aw.position.set(0,3.7,.3);const cnt=new T.Mesh(new T.BoxGeometry(5.2,.3,1),new T.MeshStandardMaterial({color:'#7a4a24'}));cnt.position.set(0,1.4,1.9);base.castShadow=true;g.add(base,aw,cnt);const co=sprite(T,'🪙',1.4);co.position.set(-1.4,2.3,1.9);const gi=sprite(T,'🎁',1.4);gi.position.set(1.4,2.3,1.9);g.add(co,gi);anim.push({o:co,k:'spin'},{o:gi,k:'bob',y:2.3,p:1})}
   if(p.t==='cave'){const m=new T.Mesh(new T.DodecahedronGeometry(3.6,0),new T.MeshStandardMaterial({color:'#5a5070',flatShading:true}));m.scale.set(1.2,.9,1);m.position.y=1.5;m.castShadow=true;const hole=new T.Mesh(new T.CircleGeometry(1.4,20),new T.MeshBasicMaterial({color:'#120a2a'}));hole.position.set(0,1.3,3.55);g.add(m,hole);const S=ST();CR.forEach((c,i)=>{if(!S.cr[c.id])return;const k=crystalMesh(T,c);k.scale.setScalar(.6);const a=i/CR.length*Math.PI*2;k.position.set(Math.cos(a)*4.6,1.4+(i%3)*.5,Math.sin(a)*4.6);g.add(k);anim.push({o:k,k:'spin'})})}
   const e=medal(T,p.i,c,1.3);e.position.y=p.t==='tree'?11.6:7.4;anim.push({o:e,k:'med',y:e.position.y,p:Math.random()*6,poi:p});const lb=label(T,p.n,p.d,c);lb.position.y=e.position.y+2.2;g.add(e,lb);col.push({x:p.x,z:p.z,r:p.t==='tree'?1.6:3.4})}
  const dd=p.t==='sub'?4.6:p.t==='les'?3.2:p.t==='home'?0:p.t==='npc'||p.t==='guide'||p.t==='friend'?2.2:4.6,ang=Math.atan2(p.z,p.x);
  p.door=p.t==='home'?{x:p.x+.8,z:p.z-.8}:{x:p.x-Math.cos(ang)*dd,z:p.z-Math.sin(ang)*dd}});
 /* the other players in the Academy */
 if(ac){const others=(window.nkPlayers?.()||[]).filter(x=>!x.me);others.slice(0,4).forEach((o,i)=>{const S2=o.S||{},eq={...DEF,...(S2.eq||{})},x=-4.5-i*2.4,z=-11.5+i*.6,p={t:'friend',who:o.w,id:o.w||o.p?.n,n:o.p?.n||'Герой',i:o.p?.i||'🧙',lv:lvl(S2.xp),xp:S2.xp||0,look:look(eq),pet:item(eq.pet)?.i,x,z,S:S2};P.push(p);const g=new T.Group();g.position.set(x,0,z);scene.add(g);p.g=g;const av=avatar(T,p.look);av.rotation.y=0;g.add(av);const lb=label(T,'🗿 '+p.n,'Ниво '+p.lv+' · статуя, не е онлайн','#8a8aa0');lb.scale.multiplyScalar(.7);lb.position.y=3.6;g.add(lb);col.push({x,z,r:.8});p.door={x,z:z+2}})}
 /* her decor from the shop, around the plaza */
 const S=ST(),own=id=>S.inv[id];
 if(ac){
 if(own('d_fountain')){const f=new T.Group(),b=new T.Mesh(new T.CylinderGeometry(2,2.2,.7,20),new T.MeshStandardMaterial({color:'#e9e4f2'})),w=new T.Mesh(new T.CylinderGeometry(1.8,1.8,.1,20),new T.MeshStandardMaterial({color:'#5bc0f0',emissive:'#1a5a8a',emissiveIntensity:.4})),c=new T.Mesh(new T.CylinderGeometry(.25,.35,1.8,10),b.material);b.position.y=.35;w.position.y=.66;c.position.y=1.2;f.add(b,w,c);for(let i=0;i<8;i++){const d=new T.Mesh(new T.SphereGeometry(.12,6,5),new T.MeshBasicMaterial({color:'#bfe9ff'}));f.add(d);anim.push({o:d,k:'drop',p:i/8})}f.position.set(9.5,0,9.5);scene.add(f);col.push({x:9.5,z:9.5,r:2.2})}
 if(own('d_rainbow')){const cs=['#ff5b6e','#ffa53a','#ffd84a','#5bd07a','#4f9dff','#8a5bff'];cs.forEach((c,i)=>{const t=new T.Mesh(new T.TorusGeometry(10-i*.45,.22,6,48,Math.PI),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85}));t.position.set(0,0,-12);scene.add(t)})}
 if(own('d_castle')){const c=new T.Group(),m=new T.MeshStandardMaterial({color:'#f4ede2'}),rf=new T.MeshStandardMaterial({color:'#ff8fc8'});const k=new T.Mesh(new T.BoxGeometry(3,2.4,3),m);k.position.y=1.2;c.add(k);for(const[x,z]of[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]]){const t=new T.Mesh(new T.CylinderGeometry(.5,.5,3.4,10),m),r2=new T.Mesh(new T.ConeGeometry(.7,1.2,10),rf);t.position.set(x,1.7,z);r2.position.set(x,4,z);c.add(t,r2)}c.traverse(o=>o.castShadow=true);c.position.set(-10,0,9);scene.add(c);col.push({x:-10,z:9,r:2.6})}
 if(own('d_flowers'))for(let i=0;i<26;i++){const a=i/26*Math.PI*2,f=sprite(T,['🌷','🌸','🌼','🌺'][i%4],.9);f.position.set(Math.cos(a)*9.2,.45,Math.sin(a)*9.2);scene.add(f)}
 if(own('d_lamps'))for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2,p=new T.Mesh(new T.CylinderGeometry(.08,.1,3,6),new T.MeshStandardMaterial({color:'#2a2440'})),l=new T.Mesh(new T.SphereGeometry(.35,10,8),new T.MeshBasicMaterial({color:'#ffcf6a'}));p.position.set(Math.cos(a)*12.5,1.5,Math.sin(a)*12.5);l.position.set(p.position.x,3.2,p.position.z);scene.add(p,l);const pl=new T.PointLight('#ffcf6a',.5,9);pl.position.copy(l.position);scene.add(pl)}
 if(own('d_balloons'))for(let i=0;i<7;i++){const b=new T.Mesh(new T.SphereGeometry(.55,12,10),new T.MeshStandardMaterial({color:['#ff5b6e','#ffd84a','#4f9dff','#8a5bff','#5bd07a','#ff8fc8','#ffa53a'][i],roughness:.3}));b.position.set(-8+Math.cos(i)*1.2,5+i*.3,-6+Math.sin(i)*1.2);scene.add(b);anim.push({o:b,k:'bob',y:b.position.y,p:i})}
 }
 /* magic dust */
 const dg=new T.BufferGeometry(),dp=[];for(let i=0;i<500;i++)dp.push((Math.random()-.5)*IR*2,Math.random()*16,(Math.random()-.5)*IR*2);dg.setAttribute('position',new T.Float32BufferAttribute(dp,3));const dust=new T.Points(dg,new T.PointsMaterial({color:'#fff3a0',size:.18,transparent:true,opacity:.8}));scene.add(dust);
 /* today's coins: 8 in the Academy and 5 in every realm, 3 tokens each */
 const day=api().today();if(S.wc.day!==day){S.wc={day,got:[]};save()}
 let cs2=[...day+reg].reduce((a,c)=>a*31+c.charCodeAt(0),7)%233280;const crnd=()=>(cs2=(cs2*9301+49297)%233280)/233280;
 const coinM=new T.MeshStandardMaterial({color:'#f2c14e',metalness:.8,roughness:.25,emissive:'#7a5a10',emissiveIntensity:.4});const coins=[];
 for(let i=0;i<(ac?70:36);i++){const a=crnd()*Math.PI*2,rr=(ac?9:5)+crnd()*(LIM-12);const x=Math.cos(a)*rr,z=Math.sin(a)*rr,key=ac?i:reg+':'+i;if(S.wc.got.includes(key))continue;if(col.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+1))continue;const c=new T.Mesh(new T.CylinderGeometry(.55,.55,.14,20),coinM);c.rotation.x=Math.PI/2;c.position.set(x,1.1,z);c.castShadow=true;scene.add(c);coins.push({m:c,i:key})}
 /* hidden treasure chests: found once, forever */
 const chests=placeChests(T,scene,ac?'academy':reg,ac?40:18,ac?30:RR+16,LIM-4,col,S);
 W={scene,T,box,fx:[]};const mons=spawnMons(T,ac?'academy':reg,ac?42:26,ac?40:RR+18,LIM-8,col);
 /* the wizard, her pet and her mount */
 let me=avatar(T,look(S.eq));scene.add(me);
 let sx=ac?5.5:0,sz=ac?-9.5:Math.hypot(P[0].x,P[0].z)*.6+1,yaw=ac?Math.PI*5/6:0;
 if(ac&&from){const tw=P.find(p=>p.t==='sub'&&p.id===from);if(tw){const a=Math.atan2(tw.z,tw.x);sx=Math.cos(a)*(R1-5.5);sz=Math.sin(a)*(R1-5.5);yaw=Math.atan2(sx,sz)}}
 if(pos&&Number.isFinite(pos.x)){sx=pos.x;sz=pos.z;if(Number.isFinite(pos.yaw))yaw=pos.yaw}
 me.position.set(sx,0,sz);me.rotation.y=yaw+Math.PI;
 let pet=null;const it=item(S.eq.pet);if(it){pet=sprite(T,it.i,1.5);pet.position.set(sx+1.5,1.4,sz+1);scene.add(pet)}
 let mt=null;if(S.eq.mount&&MOUNT[S.eq.mount]){mt=mountMesh(T,S.eq.mount);scene.add(mt)}
 const glow=new T.PointLight('#fff6a8',.6,5);scene.add(glow);
 /* the guide beacon */
 const bc=new T.Mesh(new T.CylinderGeometry(.7,.7,40,16,1,true),new T.MeshBasicMaterial({color:'#fff3a0',transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}));bc.position.y=20;bc.visible=false;scene.add(bc);
 cam.position.set(sx+Math.sin(yaw)*12.5,7.6,sz+Math.cos(yaw)*12.5);
 const dm=new T.Mesh(new T.RingGeometry(.5,.8,24),new T.MeshBasicMaterial({color:'#fff3a0',transparent:true,opacity:.9,side:T.DoubleSide}));dm.rotation.x=-Math.PI/2;dm.position.y=.06;dm.visible=false;scene.add(dm);
 W={mons,grace:3,chests,dm,dest:null,stuck:0,T,r,scene,cam,box,me,P,raf:0,keys:{},joy:{x:0,y:0},yaw,vy:0,py:0,near:null,coins,last:performance.now(),anim,dust,globe,pet,col,glow,t:0,reg,ac,lim:LIM,mt,ride:!!mt,bc,tg:null,ex,sun:(()=>{scene.add(sun.target);return sun})(),pitch:.5,zoom:15,sites,proj:[],fx:W.fx,php:0,pmax:0,en:0,cd:0,dcd:0,inv:0,shk:0,spawn:{x:0,z:0}};W.pmax=100+lvl(api().S().xp)*10;W.php=W.pmax;W.spawn={x:me.position.x,z:me.position.z};{const QU=ac?['Светът е огромен. Какво ли се крие зад хълмовете?','Чудовищата бродят. Знанието е твоят меч!','Осем тайни места чакат да ги откриеш!']:['Пази се! Тук живее '+(mons.find(m=>m.boss)?.f.n||'нещо голямо')+'…','Всяко място тук пази тайна. Намери ги всички!','Учи, бий се, събирай. Царството чака своя герой!'];const tc=document.createElement('div');tc.className='wTitle';tc.innerHTML=`<b>${ac?'🏰 Академията':esc(RM.n)}</b><span>${esc(QU[Math.floor(Math.random()*QU.length)])}</span>`;box.append(tc);setTimeout(()=>tc.remove(),4200)}
 const size=()=>{const w=box.clientWidth,h=box.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};size();W.ro=new ResizeObserver(size);W.ro.observe(box);
 /* input */
 W.kd=e=>{if(!W)return;if(document.querySelector('.nkMenu,.nkSheet'))return;const k=e.key.toLowerCase();if(k==='shift')W.keys.shift=1;if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){W.dest=null;W.dm.visible=false}if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d',' '].includes(k)&&!/input|textarea/i.test(e.target.tagName)){W.keys[k]=1;e.preventDefault()}if(k===' '&&!e.repeat&&!/button/i.test(e.target.tagName))jump();if(k==='m'&&W.mt)toggleRide();if((k==='enter'||k==='e')&&W.near&&!/button/i.test(e.target.tagName)){e.preventDefault();enter(W.near)}if(!/input|textarea/i.test(e.target.tagName)&&!W.qOpen){if(k==='f'){e.preventDefault();powerQ(true)}else if(k==='b'){e.preventDefault();openBag()}else if(k==='h'){e.preventDefault();drink()}else if(k==='q'){e.preventDefault();powerQ()}else if(k==='r'){e.preventDefault();dash()}}if(k==='escape'){e.preventDefault();if(!W.box.querySelector('.wTalk').hidden){hideTalk();return}closeWorld();if(!ac)openWorld('academy',reg);else api().draw()}};
 W.ku=e=>{if(W)W.keys[e.key.toLowerCase()]=0};addEventListener('keydown',W.kd,true);addEventListener('keyup',W.ku,true);
 let drag=null;cv.addEventListener('pointerdown',e=>{cv.focus();drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag)return;W.yaw-=(e.clientX-drag.x)*.008;W.pitch=Math.max(-.25,Math.min(1.3,(W.pitch??.5)+(e.clientY-drag.y)*.006));drag.x=e.clientX;drag.y=e.clientY});cv.addEventListener('wheel',e=>{e.preventDefault();W.zoom=Math.max(6,Math.min(45,(W.zoom||15)*(e.deltaY>0?1.1:.9)))},{passive:false});cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||Math.abs(e.clientX-d.x0)>6||Math.abs(e.clientY-d.y0)>6||performance.now()-d.t>450)return;walkTo(e,cv)});cv.addEventListener('pointercancel',()=>drag=null);
 const jy=box.querySelector('.wJoy'),kn=jy.querySelector('i');let jp=null;
 const jm=e=>{const b=jy.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;let dx=(e.clientX-cx)/(b.width/2),dy=(e.clientY-cy)/(b.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}W.joy={x:dx,y:-dy};kn.style.transform=`translate(${dx*34}px,${dy*34}px)`};
 jy.addEventListener('pointerdown',e=>{jp=e.pointerId;jy.setPointerCapture(jp);jm(e)});jy.addEventListener('pointermove',e=>{if(e.pointerId===jp)jm(e)});
 const je=()=>{jp=null;W.joy={x:0,y:0};kn.style.transform=''};jy.addEventListener('pointerup',je);jy.addEventListener('pointercancel',je);
 box.querySelector('.wJump').addEventListener('click',jump);
 box.querySelector('.wRide')?.addEventListener('click',toggleRide);
 box.querySelector('.wGo').addEventListener('click',()=>W?.near&&enter(W.near));
 box.querySelector('.wTalk').addEventListener('click',talkClick);
 if(!ac)window.nkQuest?.bump('v_'+reg);
 beacon(true);marks();
 W.raf=requestAnimationFrame(loop)}
function toggleRide(){if(!W?.mt)return;W.ride=!W.ride;W.mt.visible=W.ride;SND(W.ride?700:400,.12);POP(W.ride?'Яздиш! По-бързо 💨':'Слезе от ездитното')}
/* who should the beacon point at? */
function pickTarget(){if(!W)return null;const sto=W.rpg&&storyTarget();if(sto)return sto;const rt=rqTarget();if(rt)return rt;const q=window.nkQuest,t=q?.target?.();
 if(!W.ac){const les=W.P.filter(p=>p.t==='les'),s=api().S(),nx=les.find(p=>!s.log?.[p.k])||les.slice().sort((a,b)=>api().stars(a.les)-api().stars(b.les))[0];
  if(t&&t.t!=='sub'&&t.t!=='les'&&t.t!=='guide')return W.P.find(p=>p.t==='home');return W.tgLes||nx||null}
 if(!t)return null;if(t.t==='npc')return W.P.find(p=>p.t==='npc'&&p.id===t.id);if(t.t==='sub')return W.P.find(p=>p.t==='sub'&&p.id===t.id&&p.cnt)||W.P.find(p=>p.t==='sub'&&p.cnt);return W.P.find(p=>p.t===t.t)||null}
function beacon(quiet){if(!W)return;W.tg=pickTarget();W.bc.visible=!!W.tg;if(W.tg){W.bc.position.x=W.tg.x;W.bc.position.z=W.tg.z;if(!quiet)POP('✨ Следвай светлината!')}W.box.querySelector('.wArr').hidden=!W.tg;const sp=W.box.querySelector('.wArr span');if(sp)sp.textContent=W.tg?W.tg.n:''}
function marks(){if(!W)return;const q=window.nkQuest?.cur?.();W.P.forEach(p=>{if(!p.mk)return;p.mk.visible=p.t==='guide'||(q&&q.g===p.id)})}
/* talking to guides, robots and friends */
function showTalk(p){if(!W)return;if(p.id==='rq'){rqTalk();return}const tb=W.box.querySelector('.wTalk');let d;
 if(p.t==='npc')d=window.nkQuest?.talk(p.id)||{g:{n:p.n,i:p.i},txt:'Здравей!',btns:[]};
 else if(p.t==='friend'){const S2=p.S||{},n=Object.keys(S2.log||{}).length,cr=Object.keys(S2.cr||{}).length;d={g:{n:p.n,i:p.i},txt:`Здрасти! Аз съм ${p.n}. Ниво ${p.lv}, ${p.xp} XP, ${n} ${n===1?'урок':'урока'} и ${cr} ${cr===1?'кристал':'кристала'}. Хайде да видим кой ще стигне първи до следващото ниво!`,btns:[['players','Всички играчи 👥']]};window.nkQuest?.bump('talk')}
 else{const RM=realmOf(p.id),les=W.P.filter(x=>x.t==='les'),s=api().S(),nx=les.find(x=>!s.log?.[x.k]),weak=les.slice().sort((a,b)=>api().stars(a.les)-api().stars(b.les))[0],tip=RM.tips[Math.floor(Math.random()*RM.tips.length)];
  const go=nx||weak;W.tgLes=go;window.nkQuest?.bump('talk');
  const m=window.nkQuest?.mastery?.(p.id),mt=m&&m.max?`Тук си ${m.rank[0]} ${m.rank[1]} (⭐ ${m.got} от ${m.max}).${m.next?` Още звезди и ставаш ${m.next[0]} ${m.next[1]} (+${m.next[3]} 🪙).`:''} `:'';
  d={g:{n:RM.gn,i:RM.g},txt:`Добре дошла в ${RM.n}! ${tip} ${mt}`+(nx?`Следващият ти урок тук е „${nx.n}“. Ела, ще ти покажа олтара му!`:go?`Мина всички уроци тук! Най-малко звезди имаш на „${go.n}“. Хайде да ги вдигнем до ★★★!`:''),btns:go?[['les:'+go.k,'Отвори урока 📖'],['go','Покажи ми пътя ✨']]:[]}}
 tb.innerHTML=`<i>${esc(d.g.i)}</i><div><b>${esc(d.g.n)}</b><p>${esc(d.txt)}</p><div class="bt">${d.btns.map(([k,t])=>`<button type="button" data-tk="${esc(k)}">${esc(t)}</button>`).join('')}<button type="button" class="alt" data-tk="x">Чао 👋</button></div></div>`;tb.hidden=false;tb.onclick=null;typeP(tb.querySelector('p'));tb.querySelector('button')?.focus();DING(1)}
function hideTalk(){const tb=W?.box.querySelector('.wTalk');if(tb)tb.hidden=true;W?.box.querySelector('canvas')?.focus?.()}
function talkClick(e){const b=e.target.closest('button[data-tk]');if(!b||!W)return;const k=b.dataset.tk,q=window.nkQuest;
 if(k==='x'){hideTalk();return}
 if(k==='claim'){q?.claim(q.cur());hideTalk();marks();beacon();return}
 if(k==='go'){hideTalk();beacon();return}
 if(k==='menu'){hideTalk();q?.menu('quests');return}
 if(k==='players'){hideTalk();q?.menu('players');return}
 if(k.startsWith('les:')){const p=W.P.find(x=>x.t==='les'&&x.k===k.slice(4));if(p)enter(p)}}
/* the wide Academy lands: a lake, hills, a lighthouse, standing stones, a meadow */
function academyLands(T,scene,anim,col,F){const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o});
 const path=new T.Mesh(new T.RingGeometry(48.5,51.5,96),M('#d8c7a6'));path.rotation.x=-Math.PI/2;path.position.y=.03;path.receiveShadow=true;scene.add(path);
 for(let i=0;i<6;i++){const a=-Math.PI/2+i/6*Math.PI*2+Math.PI/6,sp=new T.Mesh(new T.PlaneGeometry(3,20),M('#d8c7a6'));sp.rotation.x=-Math.PI/2;sp.rotation.z=-a+Math.PI/2;sp.position.set(Math.cos(a)*40,.025,Math.sin(a)*40);scene.add(sp)}
 const[lk]=F;const lake=new T.Mesh(new T.CircleGeometry(lk.r,40),M('#3fa0e0',{roughness:.15,metalness:.2,emissive:'#123a6a',emissiveIntensity:.3}));lake.rotation.x=-Math.PI/2;lake.position.set(lk.x,.05,lk.z);scene.add(lake);col.push({x:lk.x,z:lk.z,r:lk.r-1});
 const shore=new T.Mesh(new T.RingGeometry(lk.r,lk.r+1.5,40),M('#e9dcc4'));shore.rotation.x=-Math.PI/2;shore.position.set(lk.x,.04,lk.z);scene.add(shore);
 for(let i=0;i<7;i++){const s=sprite(T,'🪷',1.4);const a=i/7*6.28;s.position.set(lk.x+Math.cos(a)*lk.r*.6,.5,lk.z+Math.sin(a)*lk.r*.6);scene.add(s)}
 const fish=sprite(T,'🐟',1.6);scene.add(fish);anim.push({o:fish,k:'fish',x:lk.x,z:lk.z});
 const lh=new T.Group();for(let i=0;i<5;i++){const s=new T.Mesh(new T.CylinderGeometry(2.2-i*.25,2.4-i*.25,2.4,16),M(i%2?'#d9283a':'#ffffff'));s.position.y=1.2+i*2.4;lh.add(s)}const lamp=new T.Mesh(new T.SphereGeometry(1.2,16,12),new T.MeshBasicMaterial({color:'#fff3a0'}));lamp.position.y=13;const beam=new T.Mesh(new T.ConeGeometry(3,22,20,1,true),new T.MeshBasicMaterial({color:'#fff3a0',transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false}));beam.rotation.z=Math.PI/2;beam.position.set(11,13,0);const bg=new T.Group();bg.position.y=0;bg.add(beam);lh.add(lamp,bg);lh.position.set(F[1].x,0,F[1].z);lh.traverse(o=>o.castShadow=true);scene.add(lh);anim.push({o:bg,k:'spin'});col.push({x:F[1].x,z:F[1].z,r:2.6});
 const st=M('#9a92a8',{flatShading:true});for(let i=0;i<9;i++){const a=i/9*6.28,b=new T.Mesh(new T.BoxGeometry(1.4,4+(i%3),1),st);b.position.set(F[2].x+Math.cos(a)*F[2].r,2,F[2].z+Math.sin(a)*F[2].r);b.rotation.y=-a;b.castShadow=true;scene.add(b);col.push({x:b.position.x,z:b.position.z,r:.9})}
 const orb=new T.Mesh(new T.OctahedronGeometry(1.2,0),M('#b08cff',{emissive:'#7b4cc9',emissiveIntensity:.8,flatShading:true}));orb.position.set(F[2].x,2.5,F[2].z);scene.add(orb);anim.push({o:orb,k:'bob',y:2.5,p:3},{o:orb,k:'spin'});
 for(let i=0;i<60;i++){const a=Math.random()*6.28,r=Math.random()*F[3].r,f=sprite(T,['🌷','🌸','🌼','🌺','🌻'][i%5],1);f.position.set(F[3].x+Math.cos(a)*r,.5,F[3].z+Math.sin(a)*r);scene.add(f)}
 for(let i=0;i<5;i++){const b=sprite(T,'🦋',.9);scene.add(b);anim.push({o:b,k:'fly',x:F[3].x,z:F[3].z,p:i})}
 const hm=M('#4f9a4a',{flatShading:true});for(let i=0;i<10;i++){const a=i/10*6.28+.4,r=78+(i%3)*5,s=6+(i%4)*2.5,h=new T.Mesh(new T.SphereGeometry(s,10,8),hm);h.scale.y=.45;h.position.set(Math.cos(a)*r,-.5,Math.sin(a)*r);if(F.some(f=>Math.hypot(f.x-h.position.x,f.z-h.position.z)<f.r+s))continue;h.receiveShadow=true;scene.add(h);col.push({x:h.position.x,z:h.position.z,r:s*.85})}
 const bridge=new T.Group(),wd=M('#a0662a');for(let i=0;i<9;i++){const pl=new T.Mesh(new T.BoxGeometry(3,.3,.9),wd);pl.position.set(0,.3+Math.sin(i/8*Math.PI)*.8,i-4);bridge.add(pl)}bridge.position.set(F[4].x,0,F[4].z);scene.add(bridge);
 const well=new T.Group(),wb=new T.Mesh(new T.CylinderGeometry(1.6,1.6,1.4,16),M('#9a92a8')),wr=new T.Mesh(new T.ConeGeometry(2.4,1.4,6),M('#a0662a'));wb.position.y=.7;wr.position.y=3.6;const p1=new T.Mesh(new T.BoxGeometry(.2,2.6,.2),wd),p2=p1.clone();p1.position.set(-1.3,2,0);p2.position.set(1.3,2,0);well.add(wb,wr,p1,p2);well.position.set(F[5].x,0,F[5].z);well.traverse(o=>o.castShadow=true);scene.add(well);col.push({x:F[5].x,z:F[5].z,r:1.8})}
/* far parts of a realm: more of its theme to discover */
function realmFar(T,scene,id,anim,col,R,IR){const E={geo:['🌋','🏔️','🧭','🏝️','🗺️'],nature:['🌱','🔭','🧪','🦋','🌍'],bel:['📜','✒️','🔤','📚','🎭'],hist:['🏺','🏛️','⚔️','🛡️','👑'],math:['🔢','📐','🧮','➗','📏'],eng:['🎡','☕','🚌','📮','🎩']}[id]||['✨'];
 const RM=realmOf(id),pm=new T.MeshStandardMaterial({color:RM.rk,flatShading:true}),tm=new T.MeshStandardMaterial({color:RM.gr,flatShading:true});
 let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0),11)%233280;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
 for(let i=0;i<70;i++){const a=rnd()*6.28,r=R+16+rnd()*(IR-R-22),x=Math.cos(a)*r,z=Math.sin(a)*r;if(col.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+2))continue;
  if(i%5===0){const g=new T.Group(),pl=new T.Mesh(new T.CylinderGeometry(.9,1.2,2.4,7),pm);pl.position.y=1.2;const sp=sprite(T,E[i%E.length],2.6);sp.position.y=3.8;g.add(pl,sp);g.position.set(x,0,z);scene.add(g);anim.push({o:sp,k:'bob',y:3.8,p:i});col.push({x,z,r:1.2})}
  else if(i%3===0){const rk=new T.Mesh(new T.DodecahedronGeometry(1+rnd()*1.6,0),pm);rk.position.set(x,.4,z);rk.castShadow=true;scene.add(rk);col.push({x,z,r:1.4})}
  else{const c=new T.Mesh(new T.ConeGeometry(1.2+rnd(),3+rnd()*3,6),tm);c.position.set(x,1.8,z);c.castShadow=true;scene.add(c);col.push({x,z,r:1})}}}
/* monsters that walk the lands: touch one and a battle starts */
const MON={dungeon:[['slime','Сенчестото желе','#5a3a8a'],['golem','Обсидиановият голем','#3a3048'],['wraith','Пазителят на пещерата','#b03a6a']],academy:[['slime','Желатинко','#5bd07a'],['golem','Каменният голем','#8a8296'],['wraith','Сянката на забравата','#8a5bff']],
 geo:[['slime','Лавено желе','#ff7a3a'],['golem','Скалният пазач','#8a6a4a'],['wraith','Мъглата на картите','#5ab0d0']],
 nature:[['slime','Зеленото желе','#7be08f'],['golem','Кристалният голем','#5be0e0'],['wraith','Тъмната мъглявина','#5a4aa0']],
 bel:[['slime','Мастиленото желе','#3a4ab0'],['golem','Големът от букви','#c9a46a'],['wraith','Сянката на правописа','#a04a7a']],
 hist:[['slime','Пясъчното желе','#e3c06a'],['golem','Древният голем','#a0662a'],['wraith','Духът на руините','#7a6a9a']],
 math:[['slime','Желето на дробите','#b08cff'],['golem','Големът от кубчета','#7b4cc9'],['wraith','Сянката на нулата','#4a4a6a']],
 eng:[['slime','Чайното желе','#a0d0ff'],['golem','Тухленият голем','#b5431f'],['wraith','Мъглата на Лондон','#9aa0b0']]};
const MST={slime:[50,10],golem:[70,13],wraith:[90,16]};
function placeMonsters(T,scene,zone,n,r0,r1,col,S){const mk=window.nkDuel?.foeMesh;if(!mk)return [];const day=api().today();if(!S.mk||S.mk.d!==day)S.mk={d:day,ids:[]};
 let s=[...zone].reduce((a,c)=>a*41+c.charCodeAt(0),3)%233280;const rnd=()=>(s=(s*9301+49297)%233280)/233280;const kinds=MON[zone]||MON.academy,out=[];
 for(let i=0,tries=0;out.length<n&&tries<200;tries++){const a=rnd()*6.28,r=r0+rnd()*(r1-r0),x=Math.cos(a)*r,z=Math.sin(a)*r;if(col.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+2.5))continue;const id=zone+':m'+i;const kd=kinds[i%kinds.length];i++;if(S.mk.ids.includes(id))continue;
  const f={k:kd[0],n:kd[1],col:kd[2],hp:MST[kd[0]][0],hit:MST[kd[0]][1]},g=mk(T,f);g.scale.setScalar(.85);const lb=label(T,f.n,'⚔️ Докосни за битка','#a3203a');lb.scale.multiplyScalar(.6);lb.position.y=4.6;g.add(lb);g.position.set(x,0,z);scene.add(g);out.push({id,f,g,hx:x,hz:z,tx:x,tz:z,nt:0,t:rnd()*6})}
 return out}
/* ---------- a bigger world: wild lands and places to discover ---------- */
const WILD={dungeon:{tr:['#3a2a5a','#4a2a6a','#2a1d4a'],rk:'#3a3248',fl:['#7fd0ff','#b08cff'],sites:[['🦇','Гнездото на прилепите'],['💀','Залата на забравените'],['🕯️','Олтарът на свещите'],['🔮','Кристалното езеро'],['⛓️','Веригите на Пазителя'],['📜','Свитъкът на древните']]},academy:{tr:['#3f8f3a','#4fa84a','#2f7a3a','#c06a9a'],rk:'#8a8296',fl:['#ff8ad8','#ffd34e','#7ad0ff'],
  sites:[['🗿','Каменният кръг на мъдростта'],['🏚️','Старата кула на звездобройците'],['🌳','Дървото на хиляда въпроса'],['⛲','Изворът на паметта'],['🏰','Руините на първата академия'],['🌉','Мостът над мъглата'],['🍄','Гъбената поляна'],['🔮','Кристалната пещера']]},
 geo:{tr:['#2f7a3a','#6a8a3a','#3a6a2a'],rk:'#8a6a4a',fl:['#ff7a3a','#ffd34e'],sites:[['🌋','Огненият връх'],['🧭','Камъкът на четирите посоки'],['🏜️','Пясъчната дюна'],['🗺️','Таблото на картографа'],['🏝️','Малкият остров'],['❄️','Ледената пещера']]},
 nature:{tr:['#3fa84a','#2f9a6a','#7be08f'],rk:'#5a7a6a',fl:['#ff8ad8','#7ad0ff','#ffd34e'],sites:[['🔭','Обсерваторията'],['🧪','Лабораторията в гората'],['🦋','Пеперудената градина'],['🌱','Семенната оранжерия'],['🪐','Камъкът на планетите'],['🐝','Кошерът']]},
 bel:{tr:['#3f8f3a','#8a5aa0','#3a6a8a'],rk:'#c9a46a',fl:['#ffd34e','#ff8ad8'],sites:[['📜','Свитъкът на първите букви'],['✒️','Кулата на перото'],['📚','Лабиринтът от книги'],['🎭','Театърът на думите'],['🔤','Азбучната порта'],['🖋️','Мастиленото езеро']]},
 hist:{tr:['#5a7a3a','#7a6a3a'],rk:'#a0662a',fl:['#e3c06a','#ff7a3a'],sites:[['🏛️','Древният храм'],['🏺','Гробницата с амфорите'],['⚔️','Бойното поле'],['👑','Тронната зала'],['🛡️','Крепостната стена'],['🗿','Статуята на владетеля']]},
 math:{tr:['#5a4ab0','#3f8f3a'],rk:'#7b4cc9',fl:['#b08cff','#7ad0ff'],sites:[['📐','Пирамидата на ъглите'],['🧮','Сметалото на великана'],['🔢','Кулата на числата'],['➗','Мостът на дробите'],['📏','Линийката на хоризонта'],['♾️','Безкрайната спирала']]},
 eng:{tr:['#3f8f3a','#2f7a5a'],rk:'#b5431f',fl:['#ff8ad8','#a0d0ff'],sites:[['🎡','Голямото колело'],['☕','Чайната'],['🚌','Двуетажният автобус'],['📮','Червената кутия'],['🎩','Шапкарницата'],['🏰','Кулата с часовника']]}};
function wilds(T,scene,anim,col,IR,zone,r0){const D=WILD[zone]||WILD.academy;let s=[...zone].reduce((a,c)=>a*31+c.charCodeAt(0),7)%233280;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,flatShading:true,...o});const tM=M('#7a4a24');const lM=D.tr.map(c=>M(c));const rM=M(D.rk);const fM=D.fl.map(c=>M(c,{emissive:c,emissiveIntensity:.15}));
 const tG=new T.CylinderGeometry(.3,.45,2.6,6),lG=[new T.ConeGeometry(1.9,4,7),new T.SphereGeometry(1.8,8,6),new T.DodecahedronGeometry(1.7)],rG=new T.DodecahedronGeometry(1),fG=new T.SphereGeometry(.22,6,4);
 const free=(x,z,r)=>!col.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+r);const area=Math.PI*(IR*IR-r0*r0);
 const nT=Math.min(1300,Math.round(area/150)),nR=Math.round(nT/3),nF=Math.round(nT/2);
 const TR=[],RK=[],FL=[];const O=new T.Object3D();
 for(let i=0,t=0;i<nT&&t<nT*4;t++){const a=rnd()*6.283,r=r0+Math.sqrt(rnd())*(IR-6-r0),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!free(x,z,2.2))continue;i++;const sc=.8+rnd()*.9;TR.push([x,z,sc,Math.floor(rnd()*3),Math.floor(rnd()*lM.length),rnd()*6]);col.push({x,z,r:.7*sc})}
 for(let i=0;i<nR;i++){const a=rnd()*6.283,r=r0+rnd()*(IR-6-r0),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!free(x,z,1.5))continue;const sc=.6+rnd()*1.8;RK.push([x,z,sc,rnd(),rnd()*6,rnd()]);if(sc>1.2)col.push({x,z,r:sc*.8})}
 for(let i=0;i<nF;i++){const a=rnd()*6.283,r=r0+rnd()*(IR-6-r0),cx=Math.cos(a)*r,cz=Math.sin(a)*r,mi=Math.floor(rnd()*fM.length);for(let j=0;j<5;j++)FL.push([cx+(rnd()-.5)*3,cz+(rnd()-.5)*3,mi])}
 const inst=(geo,mat,list,set)=>{if(!list.length)return;const im=new T.InstancedMesh(geo,mat,list.length);list.forEach((v,i)=>{set(v);O.updateMatrix();im.setMatrixAt(i,O.matrix)});im.castShadow=true;im.instanceMatrix.needsUpdate=true;scene.add(im)};
 inst(tG,tM,TR,v=>{O.position.set(v[0],1.3*v[2],v[1]);O.rotation.set(0,v[5],0);O.scale.setScalar(v[2])});
 for(let k=0;k<3;k++)lM.forEach((mm,mi)=>inst(lG[k],mm,TR.filter(v=>v[3]===k&&v[4]===mi),v=>{O.position.set(v[0],(k===0?4.2:3.6)*v[2],v[1]);O.rotation.set(0,v[5],0);O.scale.setScalar(v[2])}));
 inst(rG,rM,RK,v=>{O.position.set(v[0],v[2]*.3,v[1]);O.rotation.set(v[3],v[4],v[5]);O.scale.set(v[2],v[2]*.7,v[2])});
 fM.forEach((mm,mi)=>inst(fG,mm,FL.filter(v=>v[2]===mi),v=>{O.position.set(v[0],.25,v[1]);O.rotation.set(0,0,0);O.scale.setScalar(1)}));
 /* places to discover, spread around the edge */
 const out=[];D.sites.forEach(([e,n],i)=>{const a=i/D.sites.length*6.283+rnd()*.5,r=Math.max(r0+12,IR*(.55+rnd()*.3)),x=Math.cos(a)*r,z=Math.sin(a)*r;const g=new T.Group();
  const base=new T.Mesh(new T.CylinderGeometry(3.2,3.6,.6,10),M('#d8cfb8'));base.position.y=.3;base.receiveShadow=true;g.add(base);
  for(let k=0;k<5;k++){const pl=new T.Mesh(new T.BoxGeometry(.6,3+rnd()*2,.6),rM);const aa=k/5*6.283;pl.position.set(Math.cos(aa)*2.6,1.6,Math.sin(aa)*2.6);pl.castShadow=true;g.add(pl)}
  const sp=sprite(T,e,3.2);sp.position.y=4.2;g.add(sp);const lb=label(T,n,'❔ Неоткрито място','#2f6fd6');lb.scale.multiplyScalar(.75);lb.position.y=7;g.add(lb);
  const beam=new T.Mesh(new T.CylinderGeometry(.5,.5,40,8,1,true),new T.MeshBasicMaterial({color:'#ffe9a0',transparent:true,opacity:.22,depthWrite:false}));beam.position.y=20;g.add(beam);
  g.position.set(x,0,z);scene.add(g);col.push({x,z,r:3});anim.push(t=>{sp.position.y=4.2+Math.sin(t*2+i)*.3});out.push({id:zone+':s'+i,e,n,x,z,g,beam,lb})});
 return out}
function siteTick(){if(!W.sites)return;const me=W.me,S=ST();S.disc=S.disc||{};W.sites.forEach(s=>{const done=!!S.disc[s.id];s.beam.visible=!done;if(done||Math.hypot(s.x-me.position.x,s.z-me.position.z)>5)return;
 S.disc[s.id]=api().today();save();addTok(25,'Ново място!');XPw(15);DING(5);confetti();SFX.disc();const n=W.sites.filter(x=>S.disc[x.id]).length;POP(`🗺️ Откри: ${s.e} ${s.n} · ${n} от ${W.sites.length} места тук`);try{window.nkQuest?.bump('disc')}catch(_){}})}
const XPw=n=>{try{window.nkAddXP?.(n)}catch(_){}};

/* ---------- more life: sky islands, birds, villagers with facts, knowledge shards ---------- */
const FOLK=['Странстващият бард','Малката изследователка','Старият мъдрец','Пътуващият търговец','Пазачът на моста','Звездоброецът','Билкарката','Младият рицар','Картографката','Книжовникът','Градинарят','Ковачът'];
function lessonFacts(zone){const out=[];(api().LES||[]).filter(l=>zone==='academy'||l.s===zone).forEach(l=>(window.atlasLessons?.[l.k]?.qz||[]).forEach(q=>{const t=String(q[3]||'').replace(/<[^>]*>/g,'').trim();const a=String(q[1]?.[q[2]]??'').replace(/<[^>]*>/g,'');if(t.length>12)out.push(t);else if(a)out.push(String(q[0]).replace(/<[^>]*>/g,'')+' → '+a)}));return out}
function extras(T,scene,anim,col,IR,zone,r0){let s=[...zone].reduce((a,c)=>a*29+c.charCodeAt(0),11)%233280;const rnd=()=>(s=(s*9301+49297)%233280)/233280;const D=WILD[zone]||WILD.academy;
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,flatShading:true,...o});
 /* floating islands high in the sky */
 for(let i=0;i<14;i++){const a=rnd()*6.283,r=40+rnd()*(IR*1.1),x=Math.cos(a)*r,z=Math.sin(a)*r,y=45+rnd()*90,sc=4+rnd()*9,g=new T.Group();
  const top=new T.Mesh(new T.CylinderGeometry(sc,sc*.9,sc*.35,9),M(D.tr[0]));const bot=new T.Mesh(new T.ConeGeometry(sc*.9,sc*1.8,9),M(D.rk));bot.rotation.x=Math.PI;bot.position.y=-sc*1.05;g.add(top,bot);
  for(let k=0;k<3;k++){const tr=new T.Mesh(new T.ConeGeometry(sc*.18,sc*.6,6),M(D.tr[k%D.tr.length]));const aa=rnd()*6.28,rr=rnd()*sc*.6;tr.position.set(Math.cos(aa)*rr,sc*.45,Math.sin(aa)*rr);g.add(tr)}
  if(i%3===0){const wf=new T.Mesh(new T.CylinderGeometry(sc*.12,sc*.2,y,8,1,true),new T.MeshBasicMaterial({color:'#bfe8ff',transparent:true,opacity:.35,depthWrite:false}));wf.position.set(sc*.8,-y/2,0);g.add(wf)}
  g.position.set(x,y,z);scene.add(g);const ph=rnd()*6;anim.push(t=>{g.position.y=y+Math.sin(t*.4+ph)*2.5;g.rotation.y+=.0006})}
 /* birds circling */
 const bm=new T.MeshBasicMaterial({color:'#1a1030',side:T.DoubleSide});for(let i=0;i<5;i++){const fl=new T.Group(),cx=(rnd()-.5)*IR,cz=(rnd()-.5)*IR,R=20+rnd()*40,h=28+rnd()*30,sp=.15+rnd()*.2;
  for(let k=0;k<7;k++){const b=new T.Group(),w1=new T.Mesh(new T.PlaneGeometry(1.6,.5),bm),w2=w1.clone();w1.position.x=-.8;w2.position.x=.8;b.add(w1,b.userData.w2=w2);b.userData.w1=w1;b.position.set((rnd()-.5)*8,(rnd()-.5)*3,(rnd()-.5)*8);fl.add(b)}
  scene.add(fl);anim.push(t=>{const a=t*sp+i;fl.position.set(cx+Math.cos(a)*R,h,cz+Math.sin(a)*R);fl.rotation.y=-a;fl.children.forEach((b,k)=>{const f=Math.sin(t*9+k)*.6;b.userData.w1.rotation.z=f;b.userData.w2.rotation.z=-f})})}
 /* villagers who share facts from the lessons */
 const facts=lessonFacts(zone),folk=[];const kinds=[['robe','#3a8ad8'],['robe','#2f9a5a'],['robe','#c06a3a'],['robe','#8a4ad8']];
 for(let i=0;i<14&&facts.length;i++){let x=0,z=0;for(let t=0;t<30;t++){const a=rnd()*6.283,r=r0+rnd()*(IR-20-r0);x=Math.cos(a)*r;z=Math.sin(a)*r;if(!col.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+2))break}
  const eq={...DEF,robe:['r_blue','r_green','r_violet','r_red'][i%4],hat:i%2?'hat_wiz':DEF.hat};Object.keys(eq).forEach(k=>{if(eq[k]&&!item(eq[k]))eq[k]=DEF[k]});const g=new T.Group(),av=avatar(T,look(eq));g.add(av);
  const lb=label(T,FOLK[i%FOLK.length],'💬 Ела да ти кажа нещо!','#2f6fd6');lb.scale.multiplyScalar(.6);lb.position.y=3.6;g.add(lb);g.position.set(x,0,z);scene.add(g);
  folk.push({g,lb,x,z,hx:x,hz:z,tx:x,tz:z,nt:0,t:rnd()*5,n:FOLK[i%FOLK.length],fact:facts[Math.floor(rnd()*facts.length)],said:0})}
 /* knowledge shards to collect */
 const shM=new T.MeshStandardMaterial({color:'#7fe0ff',emissive:'#3ab0ff',emissiveIntensity:.9,metalness:.3,roughness:.2,flatShading:true}),shG=new T.OctahedronGeometry(.45),shards=[];const S=ST();S.sh=S.sh||{};const day=api().today();
 for(let i=0;i<(zone==='academy'?80:45);i++){const id=zone+':'+i;const a=rnd()*6.283,r=r0*.5+rnd()*(IR-8-r0*.5),x=Math.cos(a)*r,z=Math.sin(a)*r;if(S.sh[id]===day)continue;if(col.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+1))continue;const m=new T.Mesh(shG,shM);m.position.set(x,1.4,z);scene.add(m);shards.push({id,m,x,z})}
 anim.push(t=>{shards.forEach((h,k)=>{if(!h.got){h.m.rotation.y=t*2+k;h.m.position.y=1.4+Math.sin(t*3+k)*.25}})});
 return {folk,shards,shTot:shards.length}}
function extrasTick(dt){if(!W.ex)return;const me=W.me,px=me.position.x,pz=me.position.z;
 W.ex.folk.forEach(f=>{f.t+=dt;const d=Math.hypot(px-f.g.position.x,pz-f.g.position.z);
  if(d<6){const a=Math.atan2(px-f.g.position.x,pz-f.g.position.z);f.g.rotation.y=a;if(!f.said||W.t-f.said>20){f.said=W.t;showFolk(f)}}
  else{if(f.t>f.nt){f.nt=f.t+4+Math.random()*5;const a=Math.random()*6.28,r=Math.random()*8;f.tx=f.hx+Math.cos(a)*r;f.tz=f.hz+Math.sin(a)*r}const dx=f.tx-f.g.position.x,dz=f.tz-f.g.position.z,dd=Math.hypot(dx,dz);if(dd>.3){f.g.position.x+=dx/dd*1.4*dt;f.g.position.z+=dz/dd*1.4*dt;f.g.rotation.y=Math.atan2(dx,dz);const u=f.g.children[0].userData,sw=Math.sin(f.t*8)*.6;if(u.legL){u.legL.rotation.x=sw;u.legR.rotation.x=-sw}}}});
 const S=ST();W.ex.shards.forEach(h=>{if(h.got)return;if(Math.hypot(px-h.x,pz-h.z)<2){h.got=1;W.scene.remove(h.m);S.sh=S.sh||{};S.sh[h.id]=api().today();save();SFX.coin();XPw(1);W.shN=(W.shN||0)+1;const left=W.ex.shards.filter(x=>!x.got).length;floatTxt(W.T,'+1 💎','#7fe0ff',px,4.5,pz);
  if(left===0){addTok(80,'Събра всички кристалчета тук!');confetti();SFX.disc()}else if(W.shN%10===0){addTok(10,'10 кристалчета!');POP(`💎 Още ${left} кристалчета на знанието наоколо!`)}}})}
function showFolk(f){let b=W.box.querySelector('.wFolk');if(!b){b=document.createElement('div');b.className='wFolk';b.setAttribute('role','status');W.box.append(b)}SFX.coin();
 const L=['Знаеш ли?','Чуй това!','Ей, магьоснико!','Тайна от свитъците:','Учителят ми казваше:'];b.innerHTML='';const h=document.createElement('b');h.textContent='💬 '+f.n;const q=document.createElement('i');q.textContent=L[Math.floor(Math.random()*L.length)];const p=document.createElement('p');p.textContent=f.fact;b.append(h,q,p);b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('on'),9000);
 if(!f.paid){f.paid=1;XPw(2)}}

/* ---------- sounds made on the fly (no files) ---------- */
const SFX=(()=>{let ac=null;const ctx=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(_){}return ac};
 const tone=(f,d,type='sine',v=.12,slide=0,delay=0)=>{const a=ctx();if(!a)return;try{const t0=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t0+d);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+d+.02)}catch(_){}};
 const noise=(d,v=.18,hp=400)=>{const a=ctx();if(!a)return;try{const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='highpass';f.frequency.value=hp;g.gain.value=v;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}catch(_){}};
 return {cast:()=>tone(700,.18,'triangle',.1,700),hit:()=>{tone(180,.12,'square',.08,-90);noise(.08,.12,1200)},hurt:()=>{tone(240,.3,'sawtooth',.1,-150);noise(.15,.15,300)},
  kill:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.16,'triangle',.1,0,i*.07)),coin:()=>tone(1320,.07,'square',.05,0),dash:()=>{noise(.18,.12,2000);tone(300,.15,'sine',.08,500)},
  power:()=>{tone(220,.6,'sawtooth',.09,880);noise(.4,.15,600)},boss:()=>{tone(70,1.2,'sawtooth',.14,-20);noise(.6,.12,100)},disc:()=>[392,523,659,784,1047].forEach((f,i)=>tone(f,.25,'sine',.09,0,i*.09)),
  wrong:()=>tone(200,.35,'square',.07,-80),loot:()=>[880,1175,1568].forEach((f,i)=>tone(f,.18,'triangle',.08,0,i*.06))}})();

/* ---------- real-time combat ---------- */
const MST2={slime:[40,6,3.4],golem:[70,9,2.6],wraith:[55,8,4]};
const LRAR=[['common','Обикновена','#9aa0b0',0],['rare','Рядка','#3a8ad8',.22],['epic','Епична','#9a4ad8',.06],['legend','Легендарна','#e8a23a',.015]];
function hpBar(T,w=2.6){const g=new T.Group(),mk=c=>{const c2=document.createElement('canvas');c2.width=4;c2.height=4;const x=c2.getContext('2d');x.fillStyle=c;x.fillRect(0,0,4,4);return new T.SpriteMaterial({map:new T.CanvasTexture(c2)})};
 const bg=new T.Sprite(mk('#2a0f18')),fg=new T.Sprite(mk('#ff4a5a'));bg.scale.set(w+.12,.34,1);fg.center.set(0,.5);fg.position.x=-w/2;fg.scale.set(w,.22,1);bg.renderOrder=fg.renderOrder=999;g.add(bg,fg);g.userData={fg,w};return g}
function setBar(b,r){const u=b.userData;u.fg.scale.x=Math.max(.001,u.w*Math.max(0,Math.min(1,r)))}
function floatTxt(T,txt,col,x,y,z,big){if(!W)return;const c=document.createElement('canvas');c.width=256;c.height=96;const x2=c.getContext('2d');x2.font=`900 ${big?64:52}px system-ui,sans-serif`;x2.textAlign='center';x2.lineWidth=10;x2.strokeStyle='#1a0f2a';x2.strokeText(txt,128,66);x2.fillStyle=col;x2.fillText(txt,128,66);
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(big?4.2:3.2,big?1.6:1.2,1);s.position.set(x+(Math.random()-.5),y,z);s.renderOrder=1000;W.scene.add(s);W.fx.push({o:s,t:0,life:.9,vy:2.6})}
function burst(T,x,y,z,col,n=14){if(!W||calm())return;const m=new T.MeshBasicMaterial({color:col});for(let i=0;i<n;i++){const p=new T.Mesh(new T.BoxGeometry(.25,.25,.25),m);p.position.set(x,y,z);W.scene.add(p);const a=Math.random()*6.28,u=Math.random();W.fx.push({o:p,t:0,life:.6+Math.random()*.4,vx:Math.cos(a)*(3+u*5),vz:Math.sin(a)*(3+u*5),vy:3+Math.random()*6,g:1})}}
function shake(n){if(!calm())W.shk=Math.max(W.shk||0,n)}
function flash(col){const f=W.box.querySelector('.wFlash');if(!f)return;f.style.background=col;f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
function mkMon(T,f,id,x,z,boss){const g=window.nkDuel.foeMesh(T,f);g.scale.setScalar(boss?2.4:.85);const lb=label(T,(boss?'👑 ':'')+f.n,boss?'Бос · Ниво '+(f.lv||5):'Ниво '+(f.lv||1),boss?'#7a1a8a':'#a3203a');lb.scale.multiplyScalar(boss?.3:.6);lb.position.y=boss?3.1:5;g.add(lb);
 const hb=hpBar(T,boss?1.2:2.6);hb.position.y=boss?2.6:4.2;g.add(hb);g.position.set(x,0,z);W.scene.add(g);return {id,f,g,hb,hx:x,hz:z,tx:x,tz:z,nt:0,t:Math.random()*6,hp:f.hp,max:f.hp,acd:1,boss:!!boss,dead:0,slam:4}}
function spawnMons(T,zone,n,r0,r1,col){const day=api().today(),S=ST();let s=[...zone].reduce((a,c)=>a*41+c.charCodeAt(0),3)%233280;const rnd=()=>(s=(s*9301+49297)%233280)/233280;const kinds=MON[zone]||MON.academy,out=[];
 for(let i=0,tries=0;out.length<n&&tries<400;tries++){const a=rnd()*6.28,r=r0+rnd()*(r1-r0),x=Math.cos(a)*r,z=Math.sin(a)*r;if(col.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+2.5))continue;const kd=kinds[i%kinds.length],lv=1+Math.floor((r-r0)/(r1-r0)*4),st=MST2[kd[0]];
  out.push(mkMon(T,{k:kd[0],n:kd[1],col:kd[2],hp:Math.round(st[0]*(1+lv*.25)),hit:Math.round(st[1]*(1+lv*.15)),sp:st[2],lv},zone+':m'+i,x,z));i++}
 const allR=realmsList().every(s=>restored(s.id)),bossOK=zone==='dungeon'?(S.boss||{})[zone]!==day||(allR&&!S.finalWin):(realmPct(zone).ready&&!S.rest?.[zone]);if(zone!=='academy'){if(bossOK){let bx=0,bz=0;for(let t=0;t<60;t++){const a=rnd()*6.28,r=r1*(.6+rnd()*.3);bx=Math.cos(a)*r;bz=Math.sin(a)*r;if(!col.some(c=>Math.hypot(c.x-bx,c.z-bz)<c.r+5))break}const kd=kinds[1];for(let i=col.length-1;i>=0;i--)if(Math.hypot(col[i].x-bx,col[i].z-bz)<6)col.splice(i,1);const fin=zone==='dungeon'&&allR&&!S.finalWin;out.push(mkMon(T,{k:fin?'wraith':kd[0],n:fin?'Сянката на Забравата':zone==='dungeon'?kd[1]+' Великан':'Сянката на '+(realmOf(zone).n.split(' ').pop()),col:fin?'#2a0a3a':kd[2],hp:fin?900:420,hit:fin?18:14,sp:2.4,lv:fin?12:8},zone+':boss',bx,bz,true))}}
 return out}
function nearMon(range){const me=W.me;let best=null,bd=range;const fx=Math.sin(me.rotation.y),fz=Math.cos(me.rotation.y);W.mons.forEach(m=>{if(m.dead)return;const dx=m.g.position.x-me.position.x,dz=m.g.position.z-me.position.z,d=Math.hypot(dx,dz);const facing=(dx*fx+dz*fz)/(d||1);const score=d-facing*4;if(d<range&&score<bd){bd=score;best=m}});return best}
function cast(power){if(!W||W.dead)return;W.castT=.4;const T=W.T,me=W.me;if(!power&&W.cd>0)return;W.cd=power?0:.42;const tgt=nearMon(power?24:20);SFX[power?'power':'cast']();
 const col=power?'#ffd34e':(ST().eq.robe&&item(ST().eq.robe)?.c)||'#9a7aff';const pm=new T.Mesh(new T.SphereGeometry(power?.8:.38,12,8),new T.MeshBasicMaterial({color:col}));const glow=new T.Mesh(new T.SphereGeometry(power?1.5:.75,12,8),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.35,depthWrite:false}));pm.add(glow);
 pm.position.set(me.position.x+Math.sin(me.rotation.y)*1,me.position.y+2.2,me.position.z+Math.cos(me.rotation.y)*1);W.scene.add(pm);
 if(tgt){const a=Math.atan2(tgt.g.position.x-me.position.x,tgt.g.position.z-me.position.z);me.rotation.y=a}
 W.proj.push({o:pm,t:0,tgt,power,dx:Math.sin(me.rotation.y),dz:Math.cos(me.rotation.y),col});u_arm();
 coop('cast',{x:+pm.position.x.toFixed(1),z:+pm.position.z.toFixed(1),tid:tgt?.id||null,p:power?1:0,c:col})}
function u_arm(){const u=W.me.userData;if(u.armR){u.armR.rotation.x=-2.4;W.armT=.18}}
function dmgMon(m,d,crit,fromPeer){if(!W||m.dead)return;m.hp-=d;setBar(m.hb,m.hp/m.max);const p=m.g.position;floatTxt(W.T,(crit?'💥':'')+d,crit?'#ffd34e':'#fff',p.x,m.boss?7:4.8,p.z,crit);burst(W.T,p.x,2,p.z,m.f.col,crit?18:8);SFX.hit();
 m.g.traverse(o=>{if(o.material&&o.material.emissive){o.userData.em0=o.userData.em0??o.material.emissiveIntensity;o.material.emissive.set('#ffffff');o.material.emissiveIntensity=.9}});m.flash=.12;
 const me=W.me,ka=Math.atan2(p.x-me.position.x,p.z-me.position.z),kb=m.boss?.4:1.6;p.x+=Math.sin(ka)*kb;p.z+=Math.cos(ka)*kb;
 if(!fromPeer){coop('hit',{id:m.id,hp:m.hp})}
 if(m.hp<=0)killMon(m,fromPeer)}
function killMon(m,fromPeer){m.dead=1;m.respawn=m.boss?1e9:75;const p=m.g.position;burst(W.T,p.x,2,p.z,m.f.col,m.boss?60:26);burst(W.T,p.x,2,p.z,'#ffd34e',m.boss?30:10);SFX.kill();shake(m.boss?.9:.35);
 const S=ST();const near=Math.hypot(p.x-W.me.position.x,p.z-W.me.position.z)<40;if(fromPeer&&!near)return;
 const coins=m.boss?120:6+m.f.lv*3;addTok(coins,m.boss?'Босът е победен!':'');XPw(m.boss?60:8+m.f.lv*2);floatTxt(W.T,'+'+coins+' 🪙','#ffd34e',p.x,6,p.z,true);
 try{window.nkQuest?.bump('wild')}catch(_){}if(!fromPeer){rqKill(m);if(m.boss)realmWin(m)}
 if(!fromPeer){const now=performance.now();W.streak=now-(W.lastK||0)<7000?(W.streak||1)+1:1;W.lastK=now;const SL={2:'🔥 Двоен удар!',3:'⚡ Тройна победа!',4:'🌪️ Неудържима!',5:'👑 ЛЕГЕНДАРНО!'};if(W.streak>1){const t=SL[Math.min(5,W.streak)];floatTxt(W.T,t,'#ff9a3a',p.x,8.4,p.z,true);if(W.streak>=3){addTok(W.streak*2,'бонус за серия');shake(.5)}}}
 if(m.boss){S.boss=S.boss||{};S.boss[W.reg]=api().today();save();confetti();SFX.boss();POP(`👑 Победи ${m.f.n}! +${coins} 🪙`);loot(m,'epic')}else loot(m);
 if(!fromPeer)coop('kill',{id:m.id})}
function loot(m,force){const r=Math.random();let rr=force?LRAR.find(x=>x[0]===force):[...LRAR].reverse().find(x=>x[3]&&r<x[3]);if(!rr&&Math.random()<.35)rr=LRAR[0];if(!rr)return;
 const S=ST();S.loot=S.loot||{};const id=(W.reg||'academy')+':'+m.f.k+':'+rr[0];S.loot[id]=(S.loot[id]||0)+1;save();SFX.loot();const p=m.g.position;floatTxt(W.T,'🎴 '+rr[1],rr[2],p.x,7.2,p.z,true);
 POP(`🎴 ${rr[1]} карта: ${m.f.n}! (${Object.values(S.loot).reduce((a,b)=>a+b,0)} в колекцията)`);if(rr[0]!=='common')confetti()}
function hurt(m){if(W.inv>0||W.dead)return;const d=m.f.hit;W.php-=d;SFX.hurt();shake(.45);flash('rgba(255,40,60,.35)');floatTxt(W.T,'-'+d,'#ff5a6a',W.me.position.x,4.6,W.me.position.z);
 const p=W.me.position,ka=Math.atan2(p.x-m.g.position.x,p.z-m.g.position.z);W.kb={x:Math.sin(ka)*14,z:Math.cos(ka)*14,t:.18};W.inv=.6;
 if(W.php<=0){W.dead=1;W.php=0;POP('💫 Припадна! Връщаш се при портала…');setTimeout(()=>{if(!W)return;W.dead=0;W.php=W.pmax;W.me.position.set(W.spawn.x,0,W.spawn.z);W.grace=3;W.inv=2;flash('rgba(255,255,255,.5)')},1600)}}
function monTick(dt){const me=W.me;W.grace=Math.max(0,W.grace-dt);W.inv=Math.max(0,(W.inv||0)-dt);W.cd=Math.max(0,(W.cd||0)-dt);
 W.mons.forEach(m=>{const g=m.g;if(m.dead){if(m.dead===1){g.scale.multiplyScalar(Math.max(0,1-dt*6));if(g.scale.x<.03){g.visible=false;m.dead=2}}else if((m.respawn-=dt)<=0&&!m.boss){m.dead=0;m.hp=m.max;setBar(m.hb,1);g.visible=true;g.scale.setScalar(.85);g.position.set(m.hx,0,m.hz)}return}
  m.t+=dt;m.acd=Math.max(0,m.acd-dt);if(m.flash>0&&(m.flash-=dt)<=0)g.traverse(o=>{if(o.material&&o.material.emissive&&o.userData.em0!=null){o.material.emissive.set('#000000');o.material.emissiveIntensity=o.userData.em0}});
  const px=me.position.x,pz=me.position.z,dp=Math.hypot(px-g.position.x,pz-g.position.z);m.hb.visible=dp<30||m.hp<m.max;const aggro=m.boss?22:13,leash=m.boss?40:26,chase=dp<aggro&&W.grace<=0&&!W.dead&&Math.hypot(px-m.hx,pz-m.hz)<leash;
  if(chase){m.tx=px;m.tz=pz}else if(m.t>m.nt){m.nt=m.t+3+Math.random()*3;const a=Math.random()*6.28,r=Math.random()*7;m.tx=m.hx+Math.cos(a)*r;m.tz=m.hz+Math.sin(a)*r}
  const enr=m.boss&&m.hp<m.max/2,dx=m.tx-g.position.x,dz=m.tz-g.position.z,d=Math.hypot(dx,dz),sp=(chase?m.f.sp:1.6)*(enr?1.5:1),reach=m.boss?3.6:1.9;
  if(d>reach*.8){g.position.x+=dx/d*Math.min(d,sp*dt);g.position.z+=dz/d*Math.min(d,sp*dt)}const ta=Math.atan2(px-g.position.x,pz-g.position.z);let da=(chase?ta:Math.atan2(dx,dz))-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*6);
  if(!calm()){g.position.y=Math.abs(Math.sin(m.t*(d>.3?6:2)))*(m.boss?.5:.25)}
  if(chase&&dp<reach&&m.acd<=0){m.acd=m.boss?1.4:1.2;hurt(m)}
  if(m.boss&&chase&&enr&&(m.slam-=dt)<=0){m.slam=4.5;slam(m)}
  if(m.boss)bossBar(m,chase||m.hp<m.max)})}
function slam(m){const T=W.T,p=m.g.position;SFX.boss();shake(.7);const ring=new T.Mesh(new T.RingGeometry(.5,1.2,40),new T.MeshBasicMaterial({color:'#ff4a8a',transparent:true,opacity:.8,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,.2,p.z);W.scene.add(ring);W.fx.push({o:ring,t:0,life:.7,ring:1});
 setTimeout(()=>{if(!W||m.dead)return;if(Math.hypot(W.me.position.x-p.x,W.me.position.z-p.z)<7&&W.py<.5)hurt({f:{hit:18},g:m.g})},350)}
function bossBar(m,show){let b=W.box.querySelector('.wBoss');if(!show){if(b)b.hidden=true;return}if(!b){b=document.createElement('div');b.className='wBoss';b.innerHTML='<b></b><span><u></u></span>';W.box.append(b)}b.hidden=false;b.querySelector('b').textContent='👑 '+m.f.n+(m.hp<m.max/2?' · ЯРОСТ!':'');b.querySelector('u').style.width=Math.max(0,m.hp/m.max*100)+'%'}
function projTick(dt){for(let i=W.proj.length-1;i>=0;i--){const p=W.proj[i];p.t+=dt;const o=p.o;let hit=null;
  if(p.tgt&&!p.tgt.dead){const tp=p.tgt.g.position,dx=tp.x-o.position.x,dz=tp.z-o.position.z,dy=(p.tgt.boss?3:1.6)-o.position.y,d=Math.hypot(dx,dz,dy);const sp=(p.power?20:26)*dt;if(d<1.2+(p.tgt.boss?1.5:0))hit=p.tgt;else{o.position.x+=dx/d*sp;o.position.z+=dz/d*sp;o.position.y+=dy/d*sp}}
  else{o.position.x+=p.dx*24*dt;o.position.z+=p.dz*24*dt;if(!p.peer)W.mons.forEach(m=>{if(!hit&&!m.dead&&Math.hypot(m.g.position.x-o.position.x,m.g.position.z-o.position.z)<(m.boss?3:1.5))hit=m})}
  if(hit&&!p.peer){const lv=lvl(api().S().xp),base=p.power?40+lv*2:8+lv,crit=!p.power&&Math.random()<.15;const d=Math.round(base*(crit?2:1)*(ST().wand?1.3:1)*powerBonus()*(.85+Math.random()*.3));dmgMon(hit,d,crit||p.power);
   if(p.power){W.mons.forEach(m=>{if(m!==hit&&!m.dead&&Math.hypot(m.g.position.x-hit.g.position.x,m.g.position.z-hit.g.position.z)<8)dmgMon(m,Math.round(d*.6),true)});shake(.6);burst(W.T,hit.g.position.x,2,hit.g.position.z,'#ffd34e',40)}}
  if(hit||p.t>1.4){if(hit&&p.peer)burst(W.T,o.position.x,o.position.y,o.position.z,p.col,8);W.scene.remove(o);W.proj.splice(i,1)}}}
function fxTick(dt){for(let i=W.fx.length-1;i>=0;i--){const f=W.fx[i];f.t+=dt;const o=f.o;if(f.ring){const s=1+f.t*14;o.scale.set(s,s,s);o.material.opacity=Math.max(0,.8-f.t)}else if(f.g){o.position.x+=f.vx*dt;o.position.z+=f.vz*dt;f.vy-=18*dt;o.position.y=Math.max(.1,o.position.y+f.vy*dt);o.rotation.x+=dt*8}else{o.position.y+=f.vy*dt;if(o.material)o.material.opacity=Math.max(0,1-f.t/f.life)}
  if(f.t>=f.life){W.scene.remove(o);W.fx.splice(i,1)}}
 if(W.shk>0){W.shk=Math.max(0,W.shk-dt*2.2);const s=W.shk*.6;W.cam.position.x+=(Math.random()-.5)*s;W.cam.position.y+=(Math.random()-.5)*s}
 if(W.armT>0&&(W.armT-=dt)<=0&&W.me.userData.armR)W.me.userData.armR.rotation.x=0}
function dash(){if(!W||W.dead||(W.dcd||0)>0)return;W.dcd=1.1;W.inv=Math.max(W.inv,.35);const a=W.me.rotation.y;W.kb={x:Math.sin(a)*34,z:Math.cos(a)*34,t:.16};SFX.dash();burst(W.T,W.me.position.x,.5,W.me.position.z,'#cfd8ff',10)}
/* the knowledge spell: answer a question to blast everything around the target */
function powerQ(zap){if(!W||W.dead||W.qOpen)return;if(zap&&!nearMon(20)){POP('⚔️ Заклинанията работят само в битка. Приближи се до чудовище!');return}if(!zap&&(W.en||0)<100){POP('🔮 Отговори вярно 3 пъти (⚡ F), за да заредиш голямото заклинание');return}
 const sub=W.reg==='academy'||W.reg==='dungeon'?null:W.reg,S0=ST();let ids=[];const add=f=>(api().LES||[]).filter(f).forEach(l=>(window.atlasLessons?.[l.k]?.qz||[]).forEach((_,i)=>ids.push(l.k+':'+i)));add(l=>(!sub||l.s===sub)&&S0.log?.[l.k]);if(ids.length<4)add(l=>!sub||l.s===sub);if(!ids.length)add(()=>true);if(!ids.length){if(!zap)W.en=0;cast(!zap);return}
 const id=ids[Math.floor(Math.random()*ids.length)],[k,qi]=[id.split(':')[0],+id.split(':')[1]],q=window.atlasLessons[k].qz[qi],txt=s=>String(s).replace(/<[^>]*>/g,'');W.qOpen=1;W.slow=1;
 const box=document.createElement('div');box.className='wPQ';box.setAttribute('role','dialog');box.innerHTML=`<p class="k">${zap?'⚡ Мълния · отговори вярно, за да удариш!':'🌟 Голямото заклинание на знанието!'}</p><p class="q"></p><div class="o"></div><i class="tm"><u></u></i>`;box.querySelector('.q').textContent=txt(q[0]);
 q[1].forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=txt(t);b.onclick=()=>done(i);box.querySelector('.o').append(b)});W.box.append(box);box.querySelector('button')?.focus();
 const T0=performance.now(),LIM=12000,tm=setInterval(()=>{const r=1-(performance.now()-T0)/LIM;box.querySelector('u').style.width=Math.max(0,r*100)+'%';if(r<=0)done(-1)},100);
 function done(i){clearInterval(tm);if(!W||!box.isConnected)return;const ok=i===q[2];box.querySelectorAll('button').forEach((b,j)=>{b.disabled=true;if(j===q[2])b.classList.add('r');else if(j===i)b.classList.add('w')});
  const S=api().S();if(ok&&zap){XPw(2);W.en=Math.min(100,(W.en||0)+34);setTimeout(()=>{box.remove();W.qOpen=0;W.slow=0;W.cd=0;cast(false);if(W.en>=100)POP('🌟 Голямото заклинание е готово! Натисни Q')},380)}else if(ok){W.en=0;XPw(5);setTimeout(()=>{box.remove();W.qOpen=0;W.slow=0;cast(true);W.php=Math.min(W.pmax,W.php+20)},450)}else{W.en=zap?Math.max(0,(W.en||0)-20):40;if(zap)setTimeout(()=>{const m=W&&nearMon(20);if(m)hurt(m)},2700);SFX.wrong();S.miss=S.miss||{};S.miss[id]=[k,qi];api().save();const ex=document.createElement('p');ex.className='x';ex.textContent='✗ Верният отговор: '+txt(q[1][q[2]])+(q[3]?' · '+txt(q[3]):'');box.append(ex);setTimeout(()=>{box.remove();if(W){W.qOpen=0;W.slow=0}},2600)}}}
function combatHud(){let h=W.box.querySelector('.wCb');if(!h){h=document.createElement('div');h.className='wCb';h.innerHTML=`<div class="hp"><b>❤️</b><span><u></u></span><small></small></div><div class="en"><b>🔮</b><span><u></u></span></div><div class="bt"><button type="button" class="cZap" aria-label="Заклинание с отговор (F)">⚡<small>F</small></button><button type="button" class="cPow" aria-label="Заклинание на знанието (Q)">🌟<small>Q</small></button><button type="button" class="cDash" aria-label="Скок напред (R)">💨<small>R</small></button></div><div class="wFlash"></div>`;W.box.append(h);
  h.querySelector('.cZap').onclick=e=>{e.stopPropagation();powerQ(true)};h.querySelector('.cPow').onclick=e=>{e.stopPropagation();powerQ()};h.querySelector('.cDash').onclick=e=>{e.stopPropagation();dash()};
  const fl=h.querySelector('.wFlash');W.box.append(fl)}
 h.querySelector('.hp u').style.width=(W.php/W.pmax*100)+'%';h.querySelector('.hp small').textContent=Math.ceil(W.php)+' / '+W.pmax;h.querySelector('.en u').style.width=(W.en||0)+'%';h.querySelector('.cPow').classList.toggle('ready',(W.en||0)>=100);h.classList.toggle('low',W.php<W.pmax*.3)}
/* co-op: hits and kills are shared with the other player in the same realm */
let CROOM=null;(async()=>{try{CROOM=await window.claude?.use?.('room');if(!CROOM)return;
 CROOM.on('cb',e=>{if(!W||e.isMe&&e.sameTab)return;const d=e.data||{};if(d.reg!==W.reg)return;const m=W.mons?.find(x=>x.id===d.id);
  if(d.t==='hit'&&m&&!m.dead&&d.hp<m.hp){dmgMon(m,Math.round(m.hp-d.hp),false,true)}
  else if(d.t==='kill'&&m&&!m.dead){m.hp=0;setBar(m.hb,0);killMon(m,true);POP('🤝 Победа в отбор! +'+(m.boss?120:6+m.f.lv*3)+' 🪙')}
  else if(d.t==='cast'){const T=W.T,pm=new T.Mesh(new T.SphereGeometry(d.p?.8:.38,12,8),new T.MeshBasicMaterial({color:d.c||'#9a7aff'}));pm.position.set(d.x,2.2,d.z);W.scene.add(pm);const tg=d.tid?W.mons.find(x=>x.id===d.tid):null;W.proj.push({o:pm,t:0,tgt:tg,power:!!d.p,dx:0,dz:1,col:d.c,peer:1})}})}catch(_){}})();
function coop(t,d){try{if(CROOM&&W)CROOM.emit('cb',{...d,t,reg:W.reg}).catch?.(()=>{})}catch(_){}}

/* treasure chests */
function placeChests(T,scene,zone,n,r0,r1,col,S){S.ch=S.ch||{};let s=[...zone].reduce((a,c)=>a*37+c.charCodeAt(0),5)%233280;const rnd=()=>(s=(s*9301+49297)%233280)/233280;const out=[];
 for(let i=0,tries=0;out.length<n&&tries<200;tries++){const a=rnd()*6.28,r=r0+rnd()*(r1-r0),x=Math.cos(a)*r,z=Math.sin(a)*r;if(col.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+1.8))continue;const id=zone+':'+i;i++;
  const g=new T.Group(),wood=new T.MeshStandardMaterial({color:'#8a5a2a'}),gold=new T.MeshStandardMaterial({color:'#f2c14e',metalness:.8,roughness:.3,emissive:'#7a5a10',emissiveIntensity:.4});const b=new T.Mesh(new T.BoxGeometry(1.6,1,1.1),wood);b.position.y=.5;const band=new T.Mesh(new T.BoxGeometry(1.65,.18,1.15),gold);band.position.y=.75;const lid=new T.Group();lid.position.set(0,1,-.55);const lm=new T.Mesh(new T.BoxGeometry(1.6,.45,1.1),wood);lm.position.set(0,.22,.55);const lk=new T.Mesh(new T.BoxGeometry(.3,.35,.1),gold);lk.position.set(0,.05,1.12);lid.add(lm,lk);g.add(b,band,lid);g.traverse(o=>o.castShadow=true);
  const open=!!S.ch[id];if(open)lid.rotation.x=-1.9;const sp=sprite(T,'✨',1.4);sp.position.y=2.2;sp.visible=!open;g.add(sp);g.position.set(x,0,z);g.rotation.y=a;scene.add(g);col.push({x,z,r:1});out.push({id,g,lid,sp,x,z,open,rare:i%4===3})}
 return out}
function chestTick(dt){const me=W.me;W.chests.forEach(c=>{if(c.open){if(c.t!=null&&c.t<1){c.t+=dt*2;c.lid.rotation.x=-1.9*Math.min(1,c.t)}return}c.sp.position.y=2.2+Math.sin(W.t*3)*.2;
 if(Math.hypot(c.x-me.position.x,c.z-me.position.z)<2.4){c.open=true;c.t=0;c.sp.visible=false;const S=ST();S.ch=S.ch||{};S.ch[c.id]=api().today();save();const v=c.rare?40:20;addTok(v,'Съкровище!');DING(4);confetti();try{window.nkQuest?.bump('chest')}catch(_){}const n=W.chests.filter(x=>x.open).length;setTimeout(()=>POP(`🧭 ${n} от ${W.chests.length} съкровища тук`),900)}})}
/* the mission tracker and treasure count on screen */
function hud(dt){W.hudT=(W.hudT||0)-dt;if(W.hudT>0)return;W.hudT=1;let h=W.box.querySelector('.wQuest');if(!h){h=document.createElement('button');h.type='button';h.className='wQuest';h.addEventListener('click',()=>window.nkQuest?.menu('quests'));W.box.append(h)}
 const q=window.nkQuest?.cur?.(),S=ST(),done=q&&q.ok(S),n=W.chests.filter(c=>c.open).length,cl=W.coins.length;
 const html=`${q?`<b>${done?'✅':'📜'} ${esc(q.n)}</b><small>${done?'Изпълнена! Иди при '+esc(window.nkQuest.NPC[q.g].n)+' за наградата':esc(q.d)}</small>`:'<b>📜 Всички мисии изпълнени!</b>'}<span>🧭 ${n}/${W.chests.length} съкровища · 🪙 ${cl} монети тук</span>`;if(h.dataset.h!==html){h.dataset.h=html;h.innerHTML=html}}
function walkTo(e,cv){if(!W)return;const T=W.T,r=cv.getBoundingClientRect(),v=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),rc=new T.Raycaster();rc.setFromCamera(v,W.cam);const o=rc.ray.origin,d=rc.ray.direction;if(d.y>-.01)return;const t=-o.y/d.y;let x=o.x+d.x*t,z=o.z+d.z*t;
 const hit=W.P.find(p=>p.door&&Math.hypot(p.x-x,p.z-z)<4.5);if(hit){x=hit.door.x;z=hit.door.z}const L=Math.hypot(x,z);if(L>W.lim){x*=W.lim/L;z*=W.lim/L}
 W.dest={x,z};W.dm.position.set(x,.06,z);W.dm.visible=true;W.stuck=0;SND(760,.05)}
function jump(){if(W&&W.py<=.01){W.vy=7.5;SND(520,.1)}}
function loop(now){if(!W)return;const {T,me,cam}=W,dt=Math.min(.05,(now-W.last)/1000);W.last=now;W.t+=dt;
 const k=W.keys,talking=!W.box.querySelector('.wTalk').hidden;let ix=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0)+W.joy.x,iy=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0)+W.joy.y;const il=Math.hypot(ix,iy);if(il>1){ix/=il;iy/=il}
 const spd=12*(W.ride&&W.mt?(item(ST().eq.mount)?.sp||1.5):1)*(k.shift?1.8:1);
 const fx=-Math.sin(W.yaw),fz=-Math.cos(W.yaw),rx=Math.cos(W.yaw),rz=-Math.sin(W.yaw);let vx=(fx*iy+rx*ix)*spd,vz=(fz*iy+rz*ix)*spd;
 if(Math.hypot(vx,vz)<.1&&W.dest){const dx=W.dest.x-me.position.x,dz=W.dest.z-me.position.z,d=Math.hypot(dx,dz);if(d<.6){W.dest=null;W.dm.visible=false}else{vx=dx/d*spd;vz=dz/d*spd;W.dm.scale.setScalar(1+Math.sin(W.t*6)*.15)}}
 const mv=Math.hypot(vx,vz);
 if(mv>.1){let nx=me.position.x+vx*dt,nz=me.position.z+vz*dt;const d0=Math.hypot(nx,nz);if(d0>W.lim){nx*=W.lim/d0;nz*=W.lim/d0}
  for(const c of W.col){const dx=nx-c.x,dz=nz-c.z,d=Math.hypot(dx,dz),m=c.r+.6;if(d<m&&d>0){nx=c.x+dx/d*m;nz=c.z+dz/d*m}}
  me.position.x=nx;me.position.z=nz;const ta=Math.atan2(vx,vz);let da=ta-me.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));me.rotation.y+=da*Math.min(1,dt*12);if(talking&&mv>3)hideTalk()}
 if(W.dest){const pp=W.pp||{x:0,z:0};W.stuck=Math.hypot(me.position.x-pp.x,me.position.z-pp.z)<dt*1.5?W.stuck+dt:0;W.pp={x:me.position.x,z:me.position.z};if(W.stuck>.6){W.dest=null;W.dm.visible=false;W.stuck=0}}
 if(W.kb&&W.kb.t>0){W.kb.t-=dt;let nx=me.position.x+W.kb.x*dt,nz=me.position.z+W.kb.z*dt;const d0=Math.hypot(nx,nz);if(d0>W.lim){nx*=W.lim/d0;nz*=W.lim/d0}me.position.x=nx;me.position.z=nz}W.dcd=Math.max(0,(W.dcd||0)-dt);
 chestTick(dt);if(!W.qOpen)monTick(dt);if(!W)return;projTick(dt);fxTick(dt);siteTick();extrasTick(dt);combatHud();hud(dt);rpgTick(dt);
 W.vy-=22*dt;W.py=Math.max(0,W.py+W.vy*dt);if(W.py===0)W.vy=0;
 const riding=W.ride&&W.mt,mi=riding?MOUNT[ST().eq.mount]:null,bob=riding&&mi.fly?Math.sin(W.t*3)*.18+.5:0,ry=riding?mi.h+bob:0;me.position.y=W.py+ry;
 if(W.mt){W.mt.visible=!!riding;if(riding){W.mt.position.set(me.position.x,W.py+bob,me.position.z);W.mt.rotation.y=me.rotation.y;const w=W.mt.userData.wings;if(w){const f=Math.sin(W.t*(mv>.1?12:4))*.5;w[0].rotation.y=f;w[1].rotation.y=-f}}}
 const u=me.userData,sw=!riding&&mv>.1&&W.py===0?Math.sin(W.t*11)*.7:0;u.legL.rotation.x=riding?-.9:sw;u.legR.rotation.x=riding?-.9:-sw;u.armL.rotation.x=-sw*.8;u.armR.rotation.x=sw*.8;if(W.castT>0){W.castT-=dt;u.armR.rotation.x=-2.5;u.armL.rotation.x=-.6}u.head.position.y=2.05+(mv>.1&&!riding?Math.abs(Math.sin(W.t*11))*.05:Math.sin(W.t*2)*.02);if(me.userData.halo)me.userData.halo.rotation.z+=dt;
 const pit=W.pitch??.5,zd=(W.zoom||15)*(riding?1.15:1),hd=Math.cos(pit)*zd,tx=me.position.x+Math.sin(W.yaw)*hd,tz=me.position.z+Math.cos(W.yaw)*hd,ty=Math.max(.8,me.position.y+2.6+Math.sin(pit)*zd);cam.position.x+=(tx-cam.position.x)*Math.min(1,dt*7);cam.position.z+=(tz-cam.position.z)*Math.min(1,dt*7);cam.position.y+=(ty-cam.position.y)*Math.min(1,dt*7);cam.lookAt(me.position.x,me.position.y+2.6+(pit<0?-pit*6:0),me.position.z);if(W.sun){W.sun.position.set(me.position.x+20,me.position.y+40,me.position.z+15);W.sun.target.position.set(me.position.x,0,me.position.z);W.sun.target.updateMatrixWorld()}
 W.glow.position.set(me.position.x,me.position.y+2.5,me.position.z);
 if(W.pet){const p=W.pet.position,bx=me.position.x-Math.sin(me.rotation.y)*1.6+Math.cos(me.rotation.y)*1.2,bz=me.position.z-Math.cos(me.rotation.y)*1.6-Math.sin(me.rotation.y)*1.2;p.x+=(bx-p.x)*Math.min(1,dt*4);p.z+=(bz-p.z)*Math.min(1,dt*4);p.y=1.4+me.position.y*.6+Math.sin(W.t*4)*.18}
 if(!calm()){W.globe&&(W.globe.rotation.y+=dt*.4);W.dust.rotation.y+=dt*.02;W.anim.forEach(a=>{const o=a.o;if(a.k==='med'){const hot=W.near===a.poi;a.s=(a.s||1)+((hot?1.35:1)-(a.s||1))*Math.min(1,dt*5);o.scale.setScalar(a.s);o.rotation.y+=dt*(hot?4.5:1.4);o.position.y=a.y+Math.sin(W.t*2+a.p)*.3;o.userData.ring.rotation.x+=dt*(hot?3:1);o.userData.ring.rotation.y+=dt*.7}
 else if(a.k==='bob')o.position.y=a.y+Math.sin(W.t*2+a.p)*.3;else if(a.k==='spin')o.rotation.y+=dt*1.5;else if(a.k==='spinz')o.rotation.z+=dt*.8;else if(a.k==='pulse')o.material.opacity=.4+Math.sin(W.t*3)*.2;else if(a.k==='flag')o.rotation.y=Math.sin(W.t*3)*.3;else if(a.k==='drop'){const f=(W.t*.8+a.p)%1;o.position.set(Math.cos(a.p*6.28)*f*1.5,1.6+Math.sin(f*Math.PI)*1.6,Math.sin(a.p*6.28)*f*1.5)}
 else if(a.k==='orbit')o.rotation.y+=dt*a.v;else if(a.k==='atom'){o.rotation.y+=dt*.9;o.children.forEach((c,i)=>{if(i)c.rotation.z+=dt*(1.5+i*.4)})}else if(a.k==='tumble'){o.rotation.x+=dt*.6;o.rotation.y+=dt*.9;o.position.y=a.y+Math.sin(W.t*1.6+a.p)*.5}
 else if(a.k==='bubble'){const f=(W.t*.5+a.p)%1;o.position.set(Math.sin(a.p*9)*.5,1.2+f*4,Math.cos(a.p*9)*.5);o.scale.setScalar(1-f*.6)}else if(a.k==='smoke'){const f=(W.t*.3+a.p)%1;o.position.y=a.y+f*4;o.material.opacity=1-f}else if(a.k==='hand')o.parent.rotation.z=-W.t*.5;else if(a.k==='fish'){const f=(W.t*.4)%1;o.visible=f<.35;o.position.set(a.x+Math.cos(W.t*.4)*5,.5+Math.sin(f/.35*Math.PI)*2.4,a.z+Math.sin(W.t*.4)*5)}else if(a.k==='fly')o.position.set(a.x+Math.cos(W.t*.7+a.p)*6,1.5+Math.sin(W.t*3+a.p)*.6,a.z+Math.sin(W.t*.9+a.p*2)*6)})}
 for(let i=W.coins.length-1;i>=0;i--){const c=W.coins[i];c.m.rotation.z+=dt*3;c.m.position.y=1.1+Math.sin(W.t*3+i)*.15;if(Math.hypot(c.m.position.x-me.position.x,c.m.position.z-me.position.z)<1.6&&W.py<2){W.scene.remove(c.m);W.coins.splice(i,1);const S=ST();S.wc.got.push(c.i);save();addTok(3);DING(2);window.nkQuest?.bump('coins');if(!W.coins.length)setTimeout(()=>POP(W.ac?'Всички монети в Академията! 🌟':'Всички монети тук! 🌟'),700)}}
 /* the guide beacon and arrow */
 if(W.tg){const dx=W.tg.x-me.position.x,dz=W.tg.z-me.position.z,dist=Math.hypot(dx,dz),ar=W.box.querySelector('.wArr');W.bc.material.opacity=.18+Math.sin(W.t*3)*.08;
  if(dist<4){W.bc.visible=false;ar.hidden=true}else{W.bc.visible=true;ar.hidden=false;const fw=dx*fx+dz*fz,rt=dx*rx+dz*rz;ar.firstChild.style.transform=`rotate(${Math.atan2(rt,fw)*180/Math.PI-90}deg)`}}
 let near=null,nd=4.2;W.P.forEach(p=>{if(!p.door)return;const d=Math.hypot(p.door.x-me.position.x,p.door.z-me.position.z);if(d<(p.t==='home'?3:nd)){nd=d;near=p}});
 if(near!==W.near){W.near=near;const b=W.box.querySelector('.wGo');if(near){const off=near.t==='sub'&&!near.cnt,talk=near.t==='npc'||near.t==='guide'||near.t==='friend';b.hidden=false;b.disabled=off;b.innerHTML=off?`${esc(near.i)} ${esc(near.sn||near.n)} · скоро`:talk?`💬 Говори с <b>${esc(near.n)}</b> <small>Enter</small>`:near.t==='les'?`📖 Учи: <b>${esc(near.n)}</b> <small>Enter</small>`:`${esc(near.i)} Влез: <b>${esc(near.n)}</b> <small>Enter</small>`;SND(660,.08)}else b.hidden=true}
 W.r.render(W.scene,cam);W.raf=requestAnimationFrame(loop)}
function closeWorld(){try{MUS.stop()}catch(_){}document.querySelector('.nkMenu')?.remove();if(!W){document.getElementById('nkW')?.remove();return}cancelAnimationFrame(W.raf);removeEventListener('keydown',W.kd,true);removeEventListener('keyup',W.ku,true);W.ro?.disconnect();disposeAll(W.r,W.scene);W.box.remove();W=null;document.body.style.overflow=A.hidden?'':'hidden';pill()}
function openLes(k,sub){const l=api().LES.find(x=>x.k===k);api().setSub(l?.s||sub);A.scrollTop=0;setTimeout(()=>{const b=A.querySelector(`.nkL [data-nkgo="${k}"]`)||A.querySelector(`[data-nkgo="${k}"]`);b?.click()},60)}
function portal(i){if(calm())return;const o=document.createElement('div');o.className='wPortal';o.innerHTML=`<i></i><b>${esc(i)}</b>`;document.body.append(o);setTimeout(()=>o.remove(),800)}
function enter(p){if(p.t==='sub'&&!p.cnt)return;
 if(p.t==='npc'||p.t==='guide'||p.t==='friend'){showTalk(p);return}
 const from=W?.reg;closeWorld();DING(3);portal(p.i);
 if(p.t==='sub'){openWorld(p.id);return}
 if(p.t==='home'){openWorld('academy',from);return}
 if(p.t==='les'){window.nkQuest?.bump('stone');openLes(p.k,from);return}
 if(p.t==='arena'){if(window.nkDuel)window.nkDuel.open();else window.nkLearn?.bt()}
 else if(p.t==='tree'){const n=window.nkLearn?.due()||0;if(n)window.nkLearn.sr('due');else if(!window.nkLearn?.sr('mix')){api().draw();POP('Първо мини един урок 🌱')}}
 else if(p.t==='shop')shop();
 else if(p.t==='cave')cave()}

/* ---------- small 3D stages for the shop and the cave ---------- */
let V=null;
const stopV=()=>{if(!V)return;cancelAnimationFrame(V.raf);V.ro?.disconnect();disposeAll(V.r,V.scene);V=null};
async function stage(cv,build){stopV();let T;try{T=await need3()}catch(_){cv.replaceWith(Object.assign(document.createElement('p'),{className:'avT',textContent:'3D не се зареди. Провери интернета.'}));return}if(!cv.isConnected)return;
 const r=renderer(T,cv),scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,100);scene.add(new T.HemisphereLight('#ffffff','#6a5a8a',.9));const dl=new T.DirectionalLight('#fff',.8);dl.position.set(3,6,5);scene.add(dl);
 const v={T,r,scene,cam,raf:0,t:0,rot:0,drag:null};V=v;const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};size();v.ro=new ResizeObserver(size);v.ro.observe(cv);
 cv.addEventListener('pointerdown',e=>{v.drag=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(v.drag!=null){v.rot+=(e.clientX-v.drag)*.01;v.drag=e.clientX}});cv.addEventListener('pointerup',()=>v.drag=null);
 const tick=build(v);let last=performance.now();const loop=now=>{if(V!==v)return;const dt=Math.min(.05,(now-last)/1000);last=now;v.t+=dt;if(v.drag==null&&!calm())v.rot+=dt*.5;tick(dt);r.render(scene,cam);v.raf=requestAnimationFrame(loop)};v.raf=requestAnimationFrame(loop)}

/* ---------- shop ---------- */
let SH={cat:'robe',try:null};
function shop(){const s=ST(),eq={...s.eq};if(SH.try){const it=item(SH.try);if(it)eq[it.c]=it.id}
 const list=ITEMS.filter(x=>x.c===SH.cat);
 IN().innerHTML=`<div class="gmW shW"><div class="gmBar"><span>🛍️ Магазинът</span><span class="gmCombo">🪙 ${s.tok}</span><button class="x" type="button" data-shq="1">✕ Изход</button></div>
 <div class="shStage"><canvas id="shCv" aria-label="Твоят магьосник в 3D. Влачи, за да го завъртиш."></canvas><p>${SH.try&&!s.inv[SH.try]?`Пробваш: <b>${esc(item(SH.try).n)}</b>`:'Влачи, за да завъртиш героя си'}</p></div>
 <div class="shTabs" role="tablist">${CATS.map(([c,i,n])=>`<button type="button" role="tab" aria-selected="${c===SH.cat}" data-shc="${c}">${i} ${n}</button>`).join('')}</div>
 <div class="shGrid">${list.map(x=>{const own=s.inv[x.id],on=s.eq[x.c]===x.id,can=s.tok>=x.p;const sw=x.v?`<i class="sw" style="background:${x.sw||x.v}"></i>`:`<i>${x.i}</i>`;
  return `<div class="shIt${on?' on':''}">${sw}<b>${esc(x.n)}</b>${x.d?`<small class="shD">${esc(x.d)}</small>`:''}<div>${own?(on?(x.c==='pet'||x.c==='mount'||x.c==='costume'?`<button type="button" class="alt" data-shoff="${x.c}">Махни</button>`:'<span class="shOn">✓ Носиш го</span>'):`<button type="button" data-shw="${x.id}">${x.c==='decor'?'Вече е в света ✓':'Облечи'}</button>`):`<button type="button" class="alt" data-sht="${x.id}">Пробвай</button><button type="button" data-shb="${x.id}"${can?'':' disabled'}>🪙 ${x.p}</button>`}</div>${!own&&!can?`<small>Още ${x.p-s.tok} 🪙</small>`:''}</div>`}).join('')}</div>
 <p class="avT" style="text-align:center;margin-top:14px">Жетони печелиш, като учиш: 1 🪙 за всеки 2 XP, 3 🪙 за всяка монета в света, 15–100 🪙 за мисии и 20–100 🪙 за всеки нов кристал.</p></div>`;
 A.scrollTop=0;
 stage(document.getElementById('shCv'),v=>{const T=v.T;let av=avatar(T,look(eq));v.scene.add(av);av.position.y=-1.3;const pd=new T.Mesh(new T.CylinderGeometry(1.4,1.6,.3,24),new T.MeshStandardMaterial({color:'#f2c14e',metalness:.5,roughness:.3}));pd.position.y=-1.45;v.scene.add(pd);
  let pt=null;const it=item(eq.pet);if(it){pt=sprite(T,it.i,1.2);pt.position.set(1.4,.6,0);v.scene.add(pt)}
  if(SH.cat==='decor'){const d=item(SH.try)||list.find(x=>s.inv[x.id]);if(d){const sp=sprite(T,d.i,2);sp.position.set(-1.6,.4,0);v.scene.add(sp)}}
  v.cam.position.set(0,1.4,6.2);v.cam.lookAt(0,.6,0);
  return dt=>{av.rotation.y=v.rot;pd.rotation.y=v.rot;if(pt)pt.position.set(Math.cos(v.t)*1.6,.6+Math.sin(v.t*3)*.15,Math.sin(v.t)*1.6);av.userData.armR.rotation.x=Math.sin(v.t*2)*.3}})}
A.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.nkworld){e.stopPropagation();openWorld();return}
 if(d.nkshop){e.stopPropagation();SH={cat:'robe',try:null};shop();return}
 if(d.nkcave){e.stopPropagation();cave();return}
 if(d.shq||d.cvq){e.stopPropagation();stopV();SH.try=null;api().draw();A.scrollTop=0;return}
 if(d.shc){e.stopPropagation();SH.cat=d.shc;SH.try=null;shop();return}
 if(d.sht){e.stopPropagation();SH.try=d.sht;shop();return}
 if(d.shw){e.stopPropagation();const it=item(d.shw),s=ST();if(it.c!=='decor'){s.eq[it.c]=it.id;save();SH.try=null;DING(1);shop()}return}
 if(d.shoff){e.stopPropagation();const s=ST();s.eq[d.shoff]=null;save();shop();return}
 if(d.shb){e.stopPropagation();const it=item(d.shb),s=ST();if(!it||s.inv[it.id]||s.tok<it.p)return;s.tok-=it.p;s.inv[it.id]=1;if(it.c!=='decor')s.eq[it.c]=it.id;save();window.nkQuest?.bump('buy');SH.try=null;DING(4);confetti();POP(`${it.i||'✨'} ${it.n}!`);pill();shop();return}
},true);

/* ---------- crystal cave and the new-crystal moment ---------- */
function cave(){const s=ST(),n=CR.filter(c=>s.cr[c.id]).length;
 IN().innerHTML=`<div class="gmW"><div class="gmBar"><span>💎 Кристалната пещера · ${n} от ${CR.length}</span><button class="x" type="button" data-cvq="1">✕ Изход</button></div>
 <div class="cvStage"><canvas id="cvCv" aria-label="Твоите кристали в 3D. Влачи, за да ги завъртиш."></canvas></div>
 <div class="cvList">${CR.map(c=>{const o=s.cr[c.id];return `<div class="${o?'':'off'}"><i style="--c:${c.col}"></i><span><b>${o?esc(c.n):'Скрит кристал'}</b><small>${RAR[c.r||'c'][0]} · ${RAR[c.r||'c'][1]} 🪙 · ${esc(c.how)}${o?' · ✓ '+esc(o):''}</small></span></div>`}).join('')}</div></div>`;A.scrollTop=0;
 stage(document.getElementById('cvCv'),v=>{const T=v.T,g=new T.Group();v.scene.add(g);v.scene.background=new T.Color('#1a1033');
  const fl=new T.Mesh(new T.CylinderGeometry(6,6.5,.4,40),new T.MeshStandardMaterial({color:'#2b2148',roughness:.9}));fl.position.y=-1.2;g.add(fl);const ks=[];
  CR.forEach((c,i)=>{const a=i/CR.length*Math.PI*2,o=!!s.cr[c.id],k=crystalMesh(T,c,o);k.position.set(Math.cos(a)*4.2,o?0:-.4,Math.sin(a)*4.2);if(!o)k.scale.setScalar(.7);g.add(k);ks.push(k);const pd=new T.Mesh(new T.CylinderGeometry(.5,.6,.5,8),new T.MeshStandardMaterial({color:'#4a3d6e'}));pd.position.set(k.position.x,-.85,k.position.z);g.add(pd);if(o){const l=new T.PointLight(c.col,.5,4);l.position.copy(k.position);g.add(l)}});
  const big=new T.Mesh(new T.OctahedronGeometry(1,0),new T.MeshStandardMaterial({color:'#fff',emissive:'#b08cff',emissiveIntensity:.5,transparent:true,opacity:.6,flatShading:true}));big.position.y=.6;g.add(big);
  v.cam.position.set(0,4.5,9.5);v.cam.lookAt(0,0,0);
  return dt=>{g.rotation.y=v.rot;big.rotation.y+=dt;ks.forEach((k,i)=>{k.rotation.y+=dt*(.6+i%3*.2);if(s.cr[CR[i].id])k.position.y=Math.sin(v.t*2+i)*.15})}})}
let Q=[],showing=false;
function checkCr(){const s=ST();let n=0;CR.forEach(c=>{if(!s.cr[c.id]&&c.t(s)){const v=RAR[c.r||'c'][1];s.cr[c.id]=api().today();s.tok+=v;s.tokAll=(s.tokAll||0)+v;n++;Q.push(c)}});if(n){save();pill()}if(Q.length&&!showing&&!document.querySelector('dialog[open]'))showCr(Q.shift())}
async function showCr(c){if(!c||window.atlasGame1===false){showing=false;Q.length=0;return}showing=true;const o=document.createElement('div');o.className='crPop';o.setAttribute('role','dialog');o.setAttribute('aria-label','Нов кристал');o.innerHTML=`<div><canvas></canvas><p class="k">✨ Нов кристал! ✨</p><h2>${esc(c.n)}</h2><p class="rar r-${c.r||'c'}">${RAR[c.r||'c'][0]} кристал</p><p>${esc(c.how)} · +${RAR[c.r||'c'][1]} 🪙</p><button type="button">Към пещерата 💎</button><button type="button" class="alt">Супер!</button></div>`;document.body.append(o);confetti();DING(4);
 const done=go=>{cancelAnimationFrame(raf);disposeAll(r,sc);o.remove();showing=false;if(go){closeWorld();cave()}if(Q.length)setTimeout(()=>showCr(Q.shift()),400)};
 const [b1,b2]=o.querySelectorAll('button');b1.onclick=()=>done(true);b2.onclick=()=>done(false);b2.focus();
 let T,r,sc,raf=0;try{T=await need3()}catch(_){o.querySelector('canvas').remove();return}if(!o.isConnected)return;
 const cv=o.querySelector('canvas');r=renderer(T,cv);r.setSize(220,220,false);sc=new T.Scene();const cam=new T.PerspectiveCamera(40,1,.1,50);cam.position.set(0,0,4.2);sc.add(new T.HemisphereLight('#fff','#553',.9));const dl=new T.DirectionalLight('#fff',1);dl.position.set(2,3,4);sc.add(dl);
 const k=crystalMesh(T,c);k.scale.setScalar(1.25);sc.add(k);const rg=new T.Mesh(new T.TorusGeometry(1.6,.03,6,60),new T.MeshBasicMaterial({color:c.col}));rg.rotation.x=1.2;sc.add(rg);let t=0,last=performance.now();
 const lp=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;k.rotation.y+=dt*1.6;k.rotation.x=Math.sin(t)*.3;const s2=Math.min(1,t*2.5);k.scale.setScalar(1.25*s2);rg.rotation.z+=dt;r.render(sc,cam);raf=requestAnimationFrame(lp)};raf=requestAnimationFrame(lp)}

/* ---------- home screen: the Academy door, shop and cave; tokens in the bar ---------- */
function deco(){const tp=A.querySelector('.nkTop');if(tp&&!tp.querySelector('.nkTokP')){const s=ST();tp.querySelector('.nkPill')?.insertAdjacentHTML('beforebegin',`<span class="nkPill nkTokP">🪙 ${s.tok}</span>`)}
 const hi=A.querySelector('.nkHi');if(hi&&!A.querySelector('.nkAcad')){const s=ST(),n=CR.filter(c=>s.cr[c.id]).length;
  hi.insertAdjacentHTML('afterend',`<button type="button" class="nkAcad" data-nkworld="1"><span class="sky"></span><i>🧙‍♀️</i><span class="t"><small>3D свят · ходи, събирай монети, влизай в кулите</small><b>Влез в Академията</b></span><em>Играй ›</em></button><div class="nkAcRow"><button type="button" data-nkshop="1">🛍️ Магазин <small>🪙 ${s.tok}</small></button><button type="button" data-nkcave="1">💎 Кристали <small>${n} от ${CR.length}</small></button></div>`)}
 const sb=A.querySelector('.nkBack');if(sb&&!A.querySelector('.nkBackW')){sb.insertAdjacentHTML('afterend',`<button type="button" class="nkBack nkBackW" data-nkworld="1">🏰 Обратно в Академията</button>`)}}
const prev=window.nkAfter;window.nkAfter=()=>{try{prev?.()}catch(_){}try{deco();sync()}catch(e){console.error(e)}};
new MutationObserver(()=>{try{deco()}catch(_){}}).observe(A,{childList:true});
setInterval(()=>{try{sync()}catch(_){}},1500);
/* ---------- RPG layer: walk-in portals, a guiding trail, level-up moments, the bag ---------- */
function swirlTex(T,c1,c2){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,8,128,128,128);g.addColorStop(0,'#ffffff');g.addColorStop(.35,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,256,256);
 x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=7;for(let k=0;k<5;k++){x.beginPath();for(let t=0;t<1;t+=.01){const a=k/5*Math.PI*2+t*7,r=t*120;x.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}x.stroke()}return new T.CanvasTexture(c)}
/* ---------- music: a soft tune made on the fly, different in every land ---------- */
const MUS=(()=>{let ac=null,mg=null,tm=null,beat=0,nt=0,pad=[],reg='academy';const on=()=>{try{return localStorage.getItem('atlas.mus')!=='0'}catch(_){return true}};
 const SC={academy:[0,2,4,7,9],geo:[0,2,4,7,9],nature:[0,2,4,6,9],bel:[0,3,5,7,10],hist:[0,2,3,7,9],math:[0,2,4,7,11],eng:[0,2,4,7,9],dungeon:[0,3,5,6,10]},ROOT={academy:60,geo:62,nature:65,bel:57,hist:62,math:64,eng:60,dungeon:50},PRG=[[0,4,7],[5,9,12],[7,11,14],[9,12,16]],PRGm=[[0,3,7],[5,8,12],[3,7,10],[7,10,14]];
 const hz=m=>440*Math.pow(2,(m-69)/12);
 function note(m,t,d,v,type='sine'){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=hz(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(mg);o.start(t);o.stop(t+d+.05)}
 function chord(t){pad.forEach(o=>{try{o.stop(t+.6)}catch(_){}});pad=[];const r=ROOT[reg]||60,minor=reg==='bel'||reg==='dungeon'||reg==='hist',c=(minor?PRGm:PRG)[Math.floor(beat/16)%4];
  c.forEach((iv,k)=>{const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='triangle';o.frequency.value=hz(r-12+iv);o.detune.value=(k-1)*6;f.type='lowpass';f.frequency.value=900;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.022,t+1.2);g.gain.linearRampToValueAtTime(0,t+4.2);o.connect(f);f.connect(g);g.connect(mg);o.start(t);o.stop(t+4.4);pad.push(o)});
  note(r-24+c[0],t,1.6,.06,'sine')}
 let last=0;function tick(){if(!ac)return;const spb=reg==='dungeon'?.34:.28;while(nt<ac.currentTime+.6){if(beat%16===0)chord(nt);const sc=SC[reg]||SC.academy,r=ROOT[reg]||60;
  if(Math.random()<(beat%2?.35:.7)){last=Math.max(0,Math.min(9,last+Math.round((Math.random()-.5)*4)));const m=r+sc[last%5]+(last>=5?12:0);note(m,nt,.9,.035,'sine');if(Math.random()<.25)note(m+12,nt+spb/2,.5,.015,'sine')}
  if(beat%8===4&&reg==='dungeon')note(r-12,nt,2,.03,'sawtooth');beat++;nt+=spb}}
 return {start(r){reg=r||'academy';if(!on())return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();if(!mg){mg=ac.createGain();mg.gain.value=.0001;mg.connect(ac.destination)}mg.gain.cancelScheduledValues(ac.currentTime);mg.gain.setTargetAtTime(.9,ac.currentTime,.8);nt=ac.currentTime+.1;beat=0;clearInterval(tm);tm=setInterval(tick,200)}catch(_){}},
  stop(){clearInterval(tm);tm=null;if(ac&&mg){mg.gain.setTargetAtTime(.0001,ac.currentTime,.3)}},on,toggle(){try{localStorage.setItem('atlas.mus',on()?'0':'1')}catch(_){}if(on())this.start(reg);else this.stop();return on()}}})();
const TT=['Новак','Ученичка','Откривателка','Отличничка','Звезда на класа','Гений','Легенда'],ttl=lv=>TT[Math.min(lv-1,TT.length-1)]||'';
function rpgInit(){const T=W.T,R=W.rpg={portals:[],trail:[],tt:0,arm:false,lv:lvl(ST().xp)};
 W.P.forEach(p=>{if(!((p.t==='sub'&&p.cnt)||p.t==='home'))return;let x=p.x,z=p.z;
  if(p.t==='sub'){const d=Math.hypot(p.x,p.z)||1;x=p.x-p.x/d*4.4;z=p.z-p.z/d*4.4}
  const g=new T.Group();g.position.set(x,0,z);g.lookAt(p.t==='sub'?0:x,0,p.t==='sub'?0:z+1);W.scene.add(g);
  if(p.t==='sub'){const ring=new T.Mesh(new T.TorusGeometry(1.75,.22,10,40),new T.MeshStandardMaterial({color:p.c,emissive:p.c,emissiveIntensity:.6,metalness:.5,roughness:.3}));ring.position.y=2.1;const disc=new T.Mesh(new T.CircleGeometry(1.6,40),new T.MeshBasicMaterial({map:swirlTex(T,p.c,'#1a0b3a'),transparent:true,opacity:.92,side:T.DoubleSide}));disc.position.y=2.1;
   const base=new T.Mesh(new T.CylinderGeometry(1.9,2.2,.25,24),new T.MeshStandardMaterial({color:'#efe6d6'}));base.position.y=.12;g.add(ring,disc,base);
   const sparks=[];for(let k=0;k<10;k++){const sp=new T.Mesh(new T.OctahedronGeometry(.09,0),new T.MeshBasicMaterial({color:'#fff6c0'}));g.add(sp);sparks.push(sp)}R.portals.push({p,x,z,g,disc,sparks})}
  else{const disc=new T.Mesh(new T.CircleGeometry(1.9,40),new T.MeshBasicMaterial({map:swirlTex(T,'#f2c14e','#3a1d8a'),transparent:true,opacity:.9,side:T.DoubleSide}));disc.position.y=2.6;g.add(disc);R.portals.push({p,x:p.x,z:p.z,g,disc,sparks:[]})}});
 const gm=new T.MeshBasicMaterial({color:'#ffe27a',transparent:true,opacity:.9,depthWrite:false});
 for(let k=0;k<16;k++){const m=new T.Mesh(new T.OctahedronGeometry(.28,0),gm.clone());m.scale.y=.5;m.visible=false;W.scene.add(m);R.trail.push(m)}
 bagBtn();rqWorld();MUS.start(W.reg);{const tp=W.box.querySelector('.wTop .wTok');if(tp&&!W.box.querySelector('.wMus')){const mb=document.createElement('button');mb.type='button';mb.className='wMus';mb.setAttribute('aria-label','Музика');mb.textContent=MUS.on()?'🎵':'🔇';mb.onclick=e=>{e.stopPropagation();mb.textContent=MUS.toggle()?'🎵':'🔇'};tp.before(mb);const mp=document.createElement('button');mp.type='button';mp.className='wMus';mp.setAttribute('aria-label','Карта на света');mp.textContent='🗺️';mp.onclick=e=>{e.stopPropagation();worldMap()};mb.before(mp)}}setTimeout(()=>{if(W)intro()},2300);if(W.reg==='dungeon')caveDecor();try{town()}catch(e){console.warn('town',e)}vfxInit();const bt=W.box.querySelector('.wCb .bt');if(bt&&!bt.querySelector('.cPot')){const b=document.createElement('button');b.type='button';b.className='cPot';b.setAttribute('aria-label','Отвара (H)');b.innerHTML='🧪<small>0</small>';b.onclick=e=>{e.stopPropagation();drink()};bt.prepend(b)}}
function caveDecor(){const T=W.T,sc=W.scene,lim=(W.lim||150);if(sc.fog){sc.fog.near=18;sc.fog.far=150}sc.traverse(o=>{if(o.isHemisphereLight||o.isAmbientLight)o.intensity*=.35;else if(o.isDirectionalLight)o.intensity*=.45});
 let sd=97;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;const rk=new T.MeshStandardMaterial({color:'#2a2238',flatShading:true});
 const st=new T.InstancedMesh(new T.ConeGeometry(1,1,6),rk,160),m4=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),sv=new T.Vector3();
 for(let k=0;k<160;k++){const a=rnd()*6.28,d=14+rnd()*(lim-14),h=2+rnd()*7,w=.6+rnd()*1.6;v.set(Math.cos(a)*d,h/2,Math.sin(a)*d);sv.set(w,h,w);m4.compose(v,q,sv);st.setMatrixAt(k,m4)}sc.add(st);
 const cols=['#7fd0ff','#b08cff','#ff7ad8','#8ef0b5'];for(let k=0;k<36;k++){const a=rnd()*6.28,d=12+rnd()*(lim-16),c=cols[k%4],g=new T.Group();for(let j=0;j<4;j++){const cr=new T.Mesh(new T.OctahedronGeometry(.3+rnd()*.5,0),new T.MeshBasicMaterial({color:c}));cr.scale.y=2.2;cr.position.set((rnd()-.5)*1.4,.6+rnd()*.6,(rnd()-.5)*1.4);cr.rotation.z=(rnd()-.5)*.8;g.add(cr)}g.position.set(Math.cos(a)*d,0,Math.sin(a)*d);sc.add(g);if(k%6===0){const l=new T.PointLight(c,1.2,26);l.position.set(g.position.x,3,g.position.z);sc.add(l)}}
 for(let k=0;k<14;k++){const a=k/14*6.28,d=30+(k%3)*22,g=new T.Group();const pole=new T.Mesh(new T.CylinderGeometry(.12,.16,2.6,6),new T.MeshStandardMaterial({color:'#5a3a1a'}));pole.position.y=1.3;const fl=new T.Mesh(new T.ConeGeometry(.3,.7,8),new T.MeshBasicMaterial({color:'#ffb03a'}));fl.position.y=2.9;g.add(pole,fl);g.position.set(Math.cos(a)*d,0,Math.sin(a)*d);sc.add(g);W.anim.push({o:fl,k:'pulse'});fl.material.transparent=true}}
/* ---------- look and feel: toon shading, outlines, sky, glow, minimap ---------- */
let GRAD=null;const gradMap=T=>{if(GRAD)return GRAD;const d=new Uint8Array([150,150,150,255,210,210,210,255,255,255,255,255]);GRAD=new T.DataTexture(d,3,1,T.RGBAFormat);GRAD.minFilter=GRAD.magFilter=T.NearestFilter;GRAD.needsUpdate=true;return GRAD};
const TMC=new Map();function toonOf(T,m){if(!m||!m.isMeshStandardMaterial||m.transparent)return m;if(TMC.has(m))return TMC.get(m);const t=new T.MeshToonMaterial({color:m.color,map:m.map||null,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,gradientMap:gradMap(T),side:m.side,flatShading:m.flatShading});TMC.set(m,t);return t}
let OLM=null;const olMat=T=>{if(OLM)return OLM;OLM=new T.MeshBasicMaterial({color:'#1a1030',side:T.BackSide});OLM.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed = vec3(position) + normal * 0.045;')};return OLM};
function toonify(T,root,outline){const add=[];root.traverse(o=>{if(!o.isMesh||o.userData.ol||o.userData.noToon)return;if(Array.isArray(o.material))return;o.material=toonOf(T,o.material);
 if(!outline||o.material.transparent||!o.geometry||o.material.isMeshBasicMaterial||/Plane|Circle|Ring/.test(o.geometry.type))return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const r=o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z);if(r>25||r<.08)return;add.push(o)});
 add.forEach(o=>{let ol;if(o.isInstancedMesh){ol=new T.InstancedMesh(o.geometry,olMat(T),o.count);ol.instanceMatrix=o.instanceMatrix;ol.position.copy(o.position);ol.rotation.copy(o.rotation);ol.scale.copy(o.scale);o.parent.add(ol)}else{ol=new T.Mesh(o.geometry,olMat(T));o.add(ol)}ol.userData.ol=1;ol.raycast=()=>{}})}
let GLT=null;function glowSpr(T,col,size){if(!GLT){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);GLT=new T.CanvasTexture(c)}
 const s=new T.Sprite(new T.SpriteMaterial({map:GLT,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.85}));s.scale.set(size,size,1);s.userData.noToon=1;return s}
function skyDome(){const T=W.T,sc=W.scene,RM=realmOf(W.reg),dark=W.reg==='dungeon';
 const top=new T.Color(dark?'#05020c':W.ac?'#3a6fd8':RM.sky),hor=new T.Color(dark?'#2a1640':W.ac?'#ffd9b0':RM.fog).lerp(new T.Color('#ffffff'),dark?0:.25);
 const geo=new T.SphereGeometry(1300,32,16),mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:top},h:{value:hor}},vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform vec3 t;uniform vec3 h;varying vec3 vP;void main(){float k=pow(max(vP.y,0.0),0.55);gl_FragColor=vec4(mix(h,t,k),1.0);}'});
 const dome=new T.Mesh(geo,mat);dome.userData.noToon=1;dome.renderOrder=-1;sc.add(dome);sc.background=null;W.rpg.dome=dome;
 if(sc.fog&&!dark)sc.fog.color=hor.clone();
 if(!dark){const sun=glowSpr(T,'#fff1c0',260);sun.position.set(400,260,-500);sun.material.fog=false;sc.add(sun);const core=glowSpr(T,'#ffffff',80);core.position.copy(sun.position);core.material.fog=false;sc.add(core);
  const cm=new T.MeshToonMaterial({color:'#ffffff',gradientMap:gradMap(T)});W.rpg.clouds=[];for(let k=0;k<22;k++){const g=new T.Group();const n=4+(k%3);for(let j=0;j<n;j++){const b=new T.Mesh(new T.SphereGeometry(5+Math.random()*5,10,8),cm);b.position.set(j*7-n*3.5,Math.random()*3,Math.random()*5);b.scale.y=.6;g.add(b)}const a=Math.random()*6.28,d=150+Math.random()*450;g.position.set(Math.cos(a)*d,70+Math.random()*60,Math.sin(a)*d);g.userData.noToon=1;sc.add(g);W.rpg.clouds.push(g)}}
 else{for(let k=0;k<30;k++){const s=glowSpr(W.T,['#b08cff','#7fd0ff','#ff7ad8'][k%3],3+Math.random()*4);s.position.set((Math.random()-.5)*300,6+Math.random()*30,(Math.random()-.5)*300);sc.add(s)}}}
function vfxInit(){const T=W.T,R=W.rpg;skyDome();
 R.portals.forEach(o=>{const s=glowSpr(T,o.p.c||'#b08cff',9);s.position.y=o.dun?2.2:2.1;o.g.add(s);o.glow=s});
 R.nodes?.forEach(n=>{const s=glowSpr(T,n.r==='wood'?'#ffd34e':n.r==='herb'?'#8ef0b5':'#7fe0ff',3.2);s.position.y=1;n.g.add(s)});
 W.anim.forEach(a=>{if(a.k==='med'&&a.o&&!a.o.userData.gl){const s=glowSpr(T,'#ffe7a0',5);a.o.add(s);a.o.userData.gl=1}});
 toonify(T,W.scene,true);
 W.me.rotation.order='YXZ';R.z0=W.zoom||15;R.p0=W.pitch??.5;W.zoom=45;W.pitch=1.15;R.intro=0;
 minimap()}
function vfxTick(dt){const R=W.rpg;if(R.intro!=null&&R.intro<2){R.intro+=dt;const k=Math.min(1,R.intro/2),e=1-Math.pow(1-k,3);W.zoom=45+(R.z0-45)*e;W.pitch=1.15+(R.p0-1.15)*e;if(k>=1)R.intro=9}
 R.clouds?.forEach((c,k)=>{c.position.x+=dt*(1.5+k%3);if(c.position.x>650)c.position.x=-650});
 R.portals.forEach(o=>{if(o.glow)o.glow.material.opacity=.55+Math.sin(W.t*3+o.x)*.3});
 /* lean when running, squash when landing */
 const me=W.me,k=W.keys,mv=R.mvv||0,run=k.shift&&mv>.04;me.rotation.x+=((mv>.04?(run?.2:.08):0)-me.rotation.x)*Math.min(1,dt*8);
 if(W.py>0.05)R.air=1;else if(R.air){R.air=0;R.sq=.22;burstLand()}R.sq=Math.max(0,(R.sq||0)-dt);const sq=R.sq?Math.sin(R.sq/.22*Math.PI)*.18:0;me.scale.y*=(1-sq);me.scale.x=me.scale.z=1+sq*.6;if(W.py>.05)me.scale.y*=1.06;
 R.mt=(R.mt||0)-dt;if(R.mt<0){R.mt=.15;drawMini()}}
function burstLand(){if(calm())return;const T=W.T;for(let k=0;k<8;k++){const pf=new T.Mesh(new T.SphereGeometry(.18,6,5),new T.MeshBasicMaterial({color:'#f4ead2',transparent:true,opacity:.7,depthWrite:false}));const a=k/8*6.28;pf.position.set(W.me.position.x+Math.cos(a)*.5,.15,W.me.position.z+Math.sin(a)*.5);W.scene.add(pf);(W.rpg.puffs=W.rpg.puffs||[]).push({m:pf,t:0})}}
function minimap(){if(W.box.querySelector('.wMini'))return;const c=document.createElement('canvas');c.className='wMini';c.width=c.height=300;c.setAttribute('aria-hidden','true');W.box.append(c)}
function drawMini(){const c=W.box.querySelector('.wMini');if(!c)return;const x=c.getContext('2d'),S=300,h=S/2,rng=110,sc=h/rng,me=W.me.position,yaw=W.yaw||0;x.clearRect(0,0,S,S);x.save();x.beginPath();x.arc(h,h,h-6,0,6.28);x.clip();
 x.fillStyle=W.reg==='dungeon'?'#1a1030':'#cfe8b8';x.fillRect(0,0,S,S);x.translate(h,h);x.rotate(yaw);
 const P=(px,pz)=>[(px-me.x)*sc,(pz-me.z)*sc];const dot=(px,pz,r,col)=>{const [a,b]=P(px,pz);if(a*a+b*b>(h-8)**2)return;x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,6.28);x.fill()};
 x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=2;for(let r=40;r<400;r+=40){const [a,b]=P(0,0);x.beginPath();x.arc(a,b,r*sc,0,6.28);x.stroke()}
 W.rpg.nodes?.forEach(n=>{if(!n.got)dot(n.x,n.z,4,n.r==='wood'?'#a0662a':n.r==='herb'?'#2f8f5b':'#3a8ad8')});
 W.mons?.forEach(m=>{if(!m.dead)dot(m.g.position.x,m.g.position.z,m.boss?9:5,m.boss?'#b0102a':'#e0405a')});
 W.P.forEach(p=>dot(p.x,p.z,7,p.c||'#7b4cc9'));W.rpg.portals.forEach(o=>dot(o.x,o.z,8,o.dun?'#3a1d6a':'#b08cff'));
 if(W.tg){const [a,b]=P(W.tg.x,W.tg.z),d=Math.hypot(a,b),m=Math.min(d,h-16),u=d?m/d:0;x.fillStyle='#ffd34e';x.strokeStyle='#7a4a00';x.lineWidth=2;x.beginPath();x.arc(a*u,b*u,8,0,6.28);x.fill();x.stroke()}
 x.restore();x.save();x.translate(h,h);x.fillStyle='#fff';x.strokeStyle='#2a1450';x.lineWidth=3;x.beginPath();x.moveTo(0,-13);x.lineTo(9,10);x.lineTo(0,5);x.lineTo(-9,10);x.closePath();x.fill();x.stroke();x.restore();
 x.strokeStyle='#e9c46a';x.lineWidth=8;x.beginPath();x.arc(h,h,h-6,0,6.28);x.stroke();x.fillStyle='#2a1450';x.font='bold 22px system-ui';x.textAlign='center';x.fillText('С',h,24)}
/* ---------- the main story: the Forgetting stole the Knowledge Crystals ---------- */
const realmsList=()=>(api().SUBS||[]).filter(s=>REALM[s.id]&&(api().LES||[]).some(l=>l.s===s.id));
function realmPct(id){const L=(api().LES||[]).filter(l=>l.s===id);if(!L.length)return {pct:0,n:0,good:0,ready:false};const st=L.map(l=>Math.min(3,api().stars?api().stars(l):0)),good=st.filter(x=>x>=2).length;return {pct:st.reduce((a,b)=>a+b,0)/(3*L.length),n:L.length,good,ready:good===L.length}}
const restored=id=>!!ST().rest?.[id];
function storyObj(){const S=ST(),r=rqState();
 if(r.i<4)return {ch:'Глава 1 · Пробуждането',txt:rqHudTxt(),tgt:null,kind:'rq'};
 if(!S.plan)return {ch:'📅 Подготовка за училище',txt:'👉 Натисни тук и избери уроците, които идват в училище',kind:'setplan'};
 const pn=planNext();if(pn){const RM=realmOf(pn.l.s);return {ch:`📅 Подготовка за училище · ${pn.i+1} / ${pn.n}`,txt:`📖 Научи „${pn.l.n}“ (${RM.n})`,pct:pn.i/pn.n,id:pn.l.s,kind:'plan',k:pn.l.k}}
 const RL=realmsList();for(const s of RL){if(restored(s.id))continue;const p=realmPct(s.id),RM=realmOf(s.id);
  if(!p.ready)return {ch:'Глава 2 · Спаси '+RM.n,txt:`📖 Усвои уроците тук (★★ или повече): ${p.good} / ${p.n}`,pct:p.pct,id:s.id,kind:'learn'};
  return {ch:'Глава 2 · Спаси '+RM.n,txt:`👹 Кристалът е при Сянката на тази земя. Победи я!`,pct:1,id:s.id,kind:'boss'}}
 if(!S.finalWin)return {ch:'Глава 3 · Сянката на Забравата',txt:'🦇 Всички земи са спасени! Влез в Пещерата и победи Сянката на Забравата.',kind:'final'};
 return {ch:'🏆 Легенда на Академията',txt:'Ти спаси всички земи! Нови уроци от училище ще отварят нови места за спасяване.',kind:'done'}}
function rqHudTxt(){const q=rqCur(),r=rqState(),p=rqProg();if(!q)return 'Утре Майстор Боян ще има нова задача 🌙';return r.st==='new'?`❗ Говори с ${BOYAN.i} ${BOYAN.n} на площада`:rqReady()?`✅ Върни се при ${BOYAN.n}`:`${q.t}: ${p.multi?p.lbl:`${p.lbl} ${p.have}/${p.n}`}`}
function storyTarget(){const o=storyObj(),me=W.me.position;if(o.kind==='rq')return null;
 if(o.kind==='plan'){if(W.ac)return W.P.find(p=>p.t==='sub'&&p.id===o.id)||null;if(W.reg!==o.id)return W.P.find(p=>p.t==='home');return W.P.find(p=>p.t==='les'&&p.k===o.k)||null}
 if(o.kind==='learn'||o.kind==='boss'){if(W.ac){const tw=W.P.find(p=>p.t==='sub'&&p.id===o.id);return tw||null}if(W.reg!==o.id)return W.P.find(p=>p.t==='home');
  if(o.kind==='boss'){const b=W.mons.find(m=>m.boss&&!m.dead);return b?{x:b.g.position.x,z:b.g.position.z,n:'👹 '+b.f.n}:null}
  const les=W.P.filter(p=>p.t==='les');return les.find(p=>(api().stars?api().stars(p.les):0)<2)||null}
 if(o.kind==='final'){if(W.reg==='dungeon'){const b=W.mons.find(m=>m.boss&&!m.dead);return b?{x:b.g.position.x,z:b.g.position.z,n:'👹 Сянката на Забравата'}:null}if(W.ac){const dp=W.rpg.portals.find(o=>o.dun);return dp?{x:dp.x,z:dp.z,n:'🦇 Пещерата'}:null}return W.P.find(p=>p.t==='home')}
 return null}
function objHud(){let h=W.box.querySelector('.wObj');if(!h){h=document.createElement('button');h.type='button';h.className='wObj';h.addEventListener('click',()=>{storyObj().kind==='setplan'?planPick():worldMap()});W.box.append(h)}
 const o=storyObj();h.innerHTML=`<small>${esc(o.ch)}</small><b>${esc(o.txt)}</b>${o.pct!=null?`<i><u style="width:${Math.round(o.pct*100)}%"></u></i>`:''}<span class="rk">🎖️ ${esc(rankOf())} · ⚔️ сила ×${powerBonus().toFixed(2)}</span><em>🗺️ Карта на света</em>`;
 /* the land's colour follows how much of it you have learned */
 const cv=W.box.querySelector('canvas');if(cv&&!W.ac&&W.reg!=='dungeon'){const p=restored(W.reg)?1.15:.4+.6*realmPct(W.reg).pct;cv.style.filter=`saturate(${p.toFixed(2)})`}}
function worldMap(){if(!W)return;W.box.querySelector('.wMap')?.remove();const S=ST(),RL=realmsList(),all=RL.every(s=>restored(s.id));
 const m=document.createElement('div');m.className='wMap';m.innerHTML=`<div class="mp"><h3>🗺️ Картата на Академията</h3><p class="mpR">Твоят ранг: <b>${esc(rankOf())}</b> · Всяка спасена земя те прави с 15% по-силна!</p><p class="mpS">Забравата открадна Кристалите на знанието. Всеки урок връща цвета на една земя. Спаси всички!</p>
 <div class="mpG">${RL.map(s=>{const RM=realmOf(s.id),p=realmPct(s.id),rs=restored(s.id),st=rs?'✨ Спасена!':p.ready?'👹 Готова за битка с боса':p.pct>0?'🌱 Оживява':'🌫️ Сива';
  return `<button type="button" class="mpC${rs?' ok':''}" data-mpgo="${s.id}" style="--c:${s.c||'#7b4cc9'}"><i>${esc(s.i||RM.g)}</i><b>${esc(RM.n)}</b><span>${st}</span><u><s style="width:${Math.round((rs?1:p.pct)*100)}%"></s></u><small>${p.good}/${p.n} урока ★★ · ${rs?'💎 кристалът е върнат':'💎 липсва'}</small></button>`}).join('')}
 <button type="button" class="mpC fin${all?'':' off'}" data-mpgo="dungeon"><i>🦇</i><b>Сянката на Забравата</b><span>${S.finalWin?'🏆 Победена!':all?'Готова за последната битка!':'🔒 Спаси първо всички земи'}</span></button></div>
 <div class="mpB"><button type="button" data-mppl="1">📅 Уроците от училище</button><button type="button" class="alt" data-mpst="1">📜 Историята отначало</button><button type="button" class="alt" data-mpx="1">Затвори</button></div></div>`;
 W.box.append(m);SND(330,.08);m.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===m||b?.dataset.mpx){m.remove();return}if(!b)return;
  if(b.dataset.mpst){m.remove();intro(true);return}if(b.dataset.mppl){m.remove();planPick();return}
  const id=b.dataset.mpgo;if(id){if(id==='dungeon'&&!all&&!ST().dun){POP('🔒 Първо спаси всички земи');return}m.remove();if(W.reg===id)return;const p=id==='dungeon'?{t:'sub',id:'dungeon',cnt:1,i:'🦇',sn:'Пещерата'}:{t:'sub',id,cnt:1,i:realmOf(id).g,sn:realmOf(id).n};travel(p)}})}
function intro(force){const S=ST();if(S.intro&&!force)return;const nm=api().prof?.().n||'магьоснико';
 const P=[['🏰','Някога Академията на Знанието блестеше. Във всяка кула живееше Кристал на знанието и земите наоколо бяха пълни с цветове.'],['🌫️','Но една нощ дойде Забравата: сянка, която се храни с всичко, което не помним. Тя открадна кристалите и земите посивяха.'],['✨','Само магьосник, който учи, може да върне светлината. Всеки урок, който научиш добре, връща цвета на една земя.'],['🧙‍♀️',`Ти си този магьосник, ${nm}! Майстор Боян те чака на площада. Да започваме!`]];
 let i=0;const o=document.createElement('div');o.className='wIntro';W.box.append(o);W.qOpen=1;
 const draw=()=>{o.innerHTML=`<div class="in"><i>${P[i][0]}</i><p></p><div class="dots">${P.map((_,k)=>`<s class="${k===i?'on':''}"></s>`).join('')}</div><button type="button">${i<P.length-1?'Нататък ▶':'Започни приключението ⚔️'}</button><button type="button" class="sk">Пропусни</button></div>`;typeP(o.querySelector('p'),P[i][1]);SFX.disc()};
 o.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){const p=o.querySelector('p');if(p.dataset.full&&p.textContent!==p.dataset.full){clearInterval(p._t);p.textContent=p.dataset.full}return}if(b.classList.contains('sk')||i>=P.length-1){o.remove();W.qOpen=0;S.intro=1;save();beacon(true);return}i++;draw()});draw()}
function realmWin(m){const S=ST();if(W.reg==='dungeon'){if(realmsList().every(s=>restored(s.id))&&!S.finalWin){S.finalWin=1;save();bigWin('🏆','Сянката на Забравата е победена!','Всички кристали светят отново. Ти си Легендата на Академията!',300)}return}
 if(!W.ac&&!restored(W.reg)&&realmPct(W.reg).ready){S.rest=S.rest||{};S.rest[W.reg]=1;save();bigWin('💎',realmOf(W.reg).n+' е спасена!','Кристалът на знанието се върна. Цветовете оживяват отново!',200)}}
function bigWin(ic,t,sub,tok){addTok(tok,t);XPw(100);SFX.power();setTimeout(()=>SFX.disc(),300);try{confetti()}catch(_){}const o=document.createElement('div');o.className='wLvUp q';o.innerHTML=`<small>Победа!</small><b>${ic} ${esc(t)}</b><span>${esc(sub)} +${tok} 🪙</span>`;W.box.append(o);setTimeout(()=>o.remove(),5000);const cv=W.box.querySelector('canvas');if(cv){cv.style.transition='filter 3s';cv.style.filter='saturate(1.15)'}}
const RANKS=['Ученик-магьосник','Пазител на светлината','Магьосник на знанието','Майстор-магьосник','Архимаг','Велик архимаг','Пазител на всички кристали'];
function rankOf(){const n=realmsList().filter(s=>restored(s.id)).length;return ST().finalWin?'🏆 Легендата на Академията':RANKS[Math.min(n,RANKS.length-1)]}
const powerBonus=()=>1+.15*realmsList().filter(s=>restored(s.id)).length;
/* ---------- school plan: the lessons coming up at school, in order ---------- */
const lesBy=k=>(api().LES||[]).find(l=>l.k===k);const starsOf=l=>Math.min(3,l&&api().stars?api().stars(l):0);
function planNext(){const P=ST().plan?.keys||[];for(let i=0;i<P.length;i++){const l=lesBy(P[i]);if(l&&starsOf(l)<2)return {l,i,n:P.length}}return null}
function planCheck(){const S=ST(),P=S.plan?.keys||[];S.planDone=S.planDone||{};P.forEach(k=>{const l=lesBy(k);if(l&&starsOf(l)>=2&&!S.planDone[k]){S.planDone[k]=1;save();addTok(30,'Подготви се за училище!');POP(`📅 „${l.n}“ е готов за училище! +30 🪙`)}})}
function planPick(){if(!W)return;W.box.querySelector('.wPlan')?.remove();const S=ST();let sel=(S.plan?.keys||[]).slice();
 const m=document.createElement('div');m.className='wMap wPlan';W.box.append(m);
 const draw=()=>{m.innerHTML=`<div class="mp"><h3>📅 Уроците от училище</h3><p class="mpS">Избери уроците, които идват в училище, по реда им. Играта ще те води към тях един по един, и всеки готов урок дава +30 🪙.</p>
  ${(api().SUBS||[]).map(su=>{const L=(api().LES||[]).filter(l=>l.s===su.id);if(!L.length)return'';return `<h4>${esc(su.i||'')} ${esc(su.n||realmOf(su.id).n)}</h4><div class="plG">${L.map(l=>{const k=sel.indexOf(l.k);return `<button type="button" data-plk="${esc(l.k)}" class="${k>=0?'on':''}">${k>=0?`<em>${k+1}</em>`:''}<b>${esc(l.n)}</b><span>${'★'.repeat(starsOf(l))}${'☆'.repeat(3-starsOf(l))}</span></button>`}).join('')}</div>`}).join('')}
  <div class="mpB"><button type="button" data-plok="1">Запази плана ✅</button><button type="button" class="alt" data-plc="1">Изчисти</button><button type="button" class="alt" data-mpx="1">Затвори</button></div></div>`};
 draw();m.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===m||b?.dataset.mpx){m.remove();return}if(!b)return;
  if(b.dataset.plk){const k=b.dataset.plk,i=sel.indexOf(k);if(i>=0)sel.splice(i,1);else sel.push(k);SND(600,.05);const sc=m.querySelector('.mp').scrollTop;draw();m.querySelector('.mp').scrollTop=sc;return}
  if(b.dataset.plc){sel=[];draw();return}
  if(b.dataset.plok){S.plan={keys:sel,d:api().today()};save();m.remove();SFX.disc();POP(sel.length?`📅 Планът е готов: ${sel.length} ${sel.length===1?'урок':'урока'}. Следвай светлата пътечка!`:'📅 Планът е изчистен');beacon(true);objHud()}})}
/* ---------- a town in every land: houses, market, shop, battle hall, park, waterfall ---------- */
const TOWN={academy:['Звездното селце','#f4e6c8','#7b4cc9'],geo:['Пристанище Компас','#e8d8b0','#2f6fd6'],nature:['Зелената долина','#e6f0d0','#2f8f5b'],bel:['Градът на перата','#f6e6d6','#c2203a'],hist:['Старият град','#e8d0a8','#a0662a'],math:['Числоград','#e6e6f6','#5a3fc1'],eng:['Little Bridge Town','#f0e0d0','#d9485f']};
function town(){if(W.reg==='dungeon')return;const T=W.T,sc=W.scene,R=W.rpg,th=TOWN[W.reg]||[realmOf(W.reg).n.split(' ').pop()+' · селото','#f0e4cc','#7b4cc9'],[nm,wall,roofC]=th;
 const lim=W.lim||200,d=W.ac?100:Math.min(lim-45,92),TR=30;let best=0,ang=0;
 for(let k=0;k<24;k++){const a=k/24*6.28,cx=Math.cos(a)*d,cz=Math.sin(a)*d;let m=1e9;W.P.forEach(p=>m=Math.min(m,Math.hypot(p.x-cx,p.z-cz)));R.portals.forEach(o=>m=Math.min(m,Math.hypot(o.x-cx,o.z-cz)));if(m>best){best=m;ang=a}}
 const cx=Math.cos(ang)*d,cz=Math.sin(ang)*d;R.town={x:cx,z:cz,r:TR,n:nm};
 /* clear the trees and move monsters and gatherables out of town */
 const m4=new T.Matrix4(),z0=new T.Matrix4().makeScale(0,0,0);sc.children.forEach(o=>{if(!o.isInstancedMesh)return;let ch=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);const x=m4.elements[12],z=m4.elements[14];if(Math.hypot(x-cx,z-cz)<TR+5){o.setMatrixAt(i,z0);ch=1}}if(ch)o.instanceMatrix.needsUpdate=true});
 const push=(x,z)=>{const dx=x-cx,dz=z-cz,dd=Math.hypot(dx,dz)||1;return [cx+dx/dd*(TR+14),cz+dz/dd*(TR+14)]};
 W.mons.forEach(m=>{const p=m.g.position;if(Math.hypot(p.x-cx,p.z-cz)<TR+10){const [x,z]=push(p.x,p.z);p.x=x;p.z=z;if('hx' in m){m.hx=x;m.hz=z}}});
 R.nodes?.forEach(n=>{if(Math.hypot(n.x-cx,n.z-cz)<TR+3){const [x,z]=push(n.x,n.z);n.x=x;n.z=z;n.g.position.set(x,0,z)}});
 W.col=W.col.filter(c=>Math.hypot(c.x-cx,c.z-cz)>TR+3);
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o}),G=new T.Group();G.position.set(cx,0,cz);G.rotation.y=-ang+Math.PI/2;sc.add(G);
 const W2=(lx,lz)=>{const v=new T.Vector3(lx,0,lz).applyEuler(G.rotation);return {x:cx+v.x,z:cz+v.z}};
 /* ground: a cobbled square and roads */
 const plaza=new T.Mesh(new T.CircleGeometry(TR,48),M('#c8b088'));plaza.rotation.x=-Math.PI/2;plaza.position.y=.03;plaza.receiveShadow=true;G.add(plaza);
 const ring=new T.Mesh(new T.RingGeometry(9,11.5,40),M('#bfae8a'));ring.rotation.x=-Math.PI/2;ring.position.y=.05;G.add(ring);
 for(let k=0;k<4;k++){const rd=new T.Mesh(new T.PlaneGeometry(4,TR+40),M('#c9b898'));rd.rotation.x=-Math.PI/2;rd.rotation.z=k*Math.PI/2;rd.position.y=.04;G.add(rd)}
 /* town arch with the name, facing the Academy centre */
 const gate=new T.Group();gate.position.set(0,0,-TR-2);G.add(gate);[-3.2,3.2].forEach(x=>{const p=new T.Mesh(new T.BoxGeometry(1,6,1),M('#8a6a4a'));p.position.set(x,3,0);p.castShadow=true;gate.add(p)});const bm=new T.Mesh(new T.BoxGeometry(8.2,1,1.2),M(roofC));bm.position.y=6.2;gate.add(bm);const gl=label(T,nm,'Добре дошла!',roofC);gl.position.y=8.4;gate.add(gl);
 /* houses around the square */
 const hs=[[-17,-12],[-21,0],[-17,12],[17,-12],[21,0],[17,12],[-8,20],[8,20],[-26,-20],[26,-20],[0,26]];
 hs.forEach(([x,z],k)=>{const h=new T.Group(),w=4.5+(k%3),hh=3.6+(k%2)*1.6;const bx=new T.Mesh(new T.BoxGeometry(w,hh,w*.9),M(k%2?wall:'#ffffff'));bx.position.y=hh/2;bx.castShadow=bx.receiveShadow=true;
  const rf=new T.Mesh(new T.ConeGeometry(w*.82,2.6,4),M(k%3===1?'#a0402a':roofC,{flatShading:true}));rf.position.y=hh+1.3;rf.rotation.y=Math.PI/4;rf.castShadow=true;
  const dr=new T.Mesh(new T.PlaneGeometry(1.1,1.9),M('#6b3f1d'));dr.position.set(0,.95,w*.45+.01);
  const wm=new T.MeshBasicMaterial({color:'#ffe9a8'});[-1,1].forEach(s=>{const wn=new T.Mesh(new T.PlaneGeometry(.8,.8),wm);wn.position.set(s*w*.28,hh*.62,w*.45+.02);h.add(wn)});
  const chm=new T.Mesh(new T.BoxGeometry(.6,1.4,.6),M('#7a5a4a'));chm.position.set(w*.25,hh+1.8,0);h.add(bx,rf,dr,chm);h.position.set(x,0,z);h.lookAt(new T.Vector3(cx,0,cz).sub(G.position).applyEuler(new T.Euler(0,-G.rotation.y,0)));G.add(h);const wp=W2(x,z);W.col.push({x:wp.x,z:wp.z,r:w*.62})});
 /* market stalls */
 const awn=['#e0405a','#2f86d8','#f2a31b','#2fb38a'];[[-5,-14],[0,-15],[5,-14]].forEach(([x,z],k)=>{const s=new T.Group();const tb=new T.Mesh(new T.BoxGeometry(3,1,1.6),M('#8a5a2e'));tb.position.y=.5;const roof=new T.Mesh(new T.BoxGeometry(3.4,.15,2.2),M(awn[k%4]));roof.position.y=2.6;roof.rotation.x=.18;[-1.5,1.5].forEach(px=>{const p=new T.Mesh(new T.CylinderGeometry(.07,.07,2.6,6),M('#6b3f1d'));p.position.set(px,1.3,-.6);s.add(p)});
  for(let j=0;j<6;j++){const f=new T.Mesh(new T.SphereGeometry(.18,8,6),M(['#ff5b3a','#ffd84a','#8ef05b','#b05bff'][j%4]));f.position.set(-1+j*.4,1.15,(j%2)*.3);s.add(f)}s.add(tb,roof);s.position.set(x,0,z);G.add(s)});
 /* big buildings you can enter: shop, battle hall, library */
 const big=(x,z,c,ic,n,sub,t)=>{const g=new T.Group();g.position.set(x,0,z);G.add(g);const bx=new T.Mesh(new T.BoxGeometry(8,6,7),M(c));bx.position.y=3;bx.castShadow=true;const rf=new T.Mesh(new T.CylinderGeometry(0,6.4,3.2,4,1),M('#3a2a6a',{flatShading:true}));rf.position.y=7.6;rf.rotation.y=Math.PI/4;
  const dr=new T.Mesh(new T.PlaneGeometry(2.2,3.2),new T.MeshBasicMaterial({color:'#ffe9a8'}));dr.position.set(0,1.6,3.51);const sg=sprite(T,ic,2.6);sg.position.set(0,5.2,3.8);const lb=label(T,n,sub,c);lb.position.y=11;g.add(bx,rf,dr,sg,lb);
  const wp=W2(x,z+5.2);const p={t,i:ic,n,d:sub,c,x:wp.x,z:wp.z,door:wp};W.P.push(p);const cp=W2(x,z);W.col.push({x:cp.x,z:cp.z,r:4.2});return g};
 big(0,-24,'#d9485f','🛍️','Магазинът на '+nm.split(' ').pop(),'Костюми, бои, любимци','shop');
 const hall=big(-11,24,'#a3203a','⚔️','Бойната зала','Дуел с всички уроци','arena');[-4,4].forEach(x=>{const b=new T.Mesh(new T.PlaneGeometry(1.4,3),new T.MeshStandardMaterial({color:'#ffd34e',side:T.DoubleSide}));b.position.set(x,4,3.6);hall.add(b)});
 big(11,24,'#2f8f5b','📚','Библиотеката','Днешен преговор','tree');
 /* the park: fountain, benches, flowers, lamps */
 const ft=new T.Group();G.add(ft);const bas=new T.Mesh(new T.CylinderGeometry(3.4,3.8,.9,24),M('#e8e0d0'));bas.position.y=.45;const wat=new T.Mesh(new T.CircleGeometry(3,24),new T.MeshBasicMaterial({color:'#6fd0ff',transparent:true,opacity:.85}));wat.rotation.x=-Math.PI/2;wat.position.y=.85;const col2=new T.Mesh(new T.CylinderGeometry(.35,.5,2.6,10),M('#e8e0d0'));col2.position.y=1.6;const top=new T.Mesh(new T.SphereGeometry(.6,12,8),new T.MeshBasicMaterial({color:'#9fe8ff'}));top.position.y=3.1;ft.add(bas,wat,col2,top);const fc=W2(0,0);W.col.push({x:fc.x,z:fc.z,r:3.6});
 R.drops=[];for(let k=0;k<14;k++){const dp=new T.Mesh(new T.SphereGeometry(.12,6,5),new T.MeshBasicMaterial({color:'#bff0ff'}));ft.add(dp);R.drops.push({m:dp,p:k/14})}
 for(let k=0;k<8;k++){const a=k/8*6.28+.4;const bn=new T.Group();const seat=new T.Mesh(new T.BoxGeometry(2.2,.2,.7),M('#8a5a2e'));seat.position.y=.6;const back=new T.Mesh(new T.BoxGeometry(2.2,.7,.15),M('#8a5a2e'));back.position.set(0,1,-.3);bn.add(seat,back);bn.position.set(Math.cos(a)*7.2,0,Math.sin(a)*7.2);bn.lookAt(0,0,0);if(k%2)G.add(bn);else{const lp=new T.Group();const pole=new T.Mesh(new T.CylinderGeometry(.08,.1,3.6,6),M('#2a2238'));pole.position.y=1.8;const lt=new T.Mesh(new T.SphereGeometry(.32,10,8),new T.MeshBasicMaterial({color:'#ffe9a8'}));lt.position.y=3.7;lp.add(pole,lt,glowSpr(T,'#ffe9a8',3));lp.children[2].position.y=3.7;lp.position.copy(bn.position);G.add(lp)}}
 const fl=['#ff8ad8','#ffd34e','#ff5b6e','#b08cff'];for(let k=0;k<40;k++){const a=k/40*6.28,r=12.5+(k%2)*.8;const f=new T.Mesh(new T.SphereGeometry(.22,6,5),new T.MeshBasicMaterial({color:fl[k%4]}));f.position.set(Math.cos(a)*r,.35,Math.sin(a)*r);G.add(f)}
 /* a waterfall from a rocky cliff behind the town */
 const wf=new T.Group();wf.position.set(0,0,TR+12);G.add(wf);const rock=M('#7a6a8a',{flatShading:true});for(let k=0;k<7;k++){const b=new T.Mesh(new T.DodecahedronGeometry(4+k%3,0),rock);b.position.set((k-3)*4.6,4+(k%2)*3,2+(k%3));b.scale.y=1.8;b.castShadow=true;wf.add(b)}
 const c2=document.createElement('canvas');c2.width=64;c2.height=256;const x2=c2.getContext('2d');for(let y=0;y<256;y+=4){x2.fillStyle=`rgba(${200+Math.random()*55},${235+Math.random()*20},255,${.6+Math.random()*.4})`;x2.fillRect(0,y,64,3)}for(let k=0;k<40;k++){x2.fillStyle='#ffffff';x2.fillRect(Math.random()*64,Math.random()*256,2,10+Math.random()*20)}
 const wtx=new T.CanvasTexture(c2);wtx.wrapS=wtx.wrapT=T.RepeatWrapping;wtx.repeat.set(2,2);const fall=new T.Mesh(new T.PlaneGeometry(6,13),new T.MeshBasicMaterial({map:wtx,transparent:true,opacity:.9,side:T.DoubleSide}));fall.position.set(0,6.5,-.6);wf.add(fall);R.wtx=wtx;
 const pool=new T.Mesh(new T.CircleGeometry(6.5,32),new T.MeshBasicMaterial({color:'#5fc0f0',transparent:true,opacity:.85}));pool.rotation.x=-Math.PI/2;pool.position.set(0,.06,-4);wf.add(pool);for(let k=0;k<5;k++){const ms=glowSpr(T,'#ffffff',4+k);ms.material.opacity=.35;ms.position.set((k-2)*1.4,1+k*.3,-2.5);wf.add(ms)}
 const wp=W2(0,TR+12);W.col.push({x:wp.x,z:wp.z,r:9});
 /* townsfolk strolling around */
 const FN=['Пекарката Ана','Рибарят Стоян','Художничката Ели','Пощальонът Дидо','Баба Цвета'],FL=['Чувам, че си най-умната магьосница в Академията!','Всеки урок, който научиш, връща цвят на улиците ни!','Боян казва, че Забравата се страхува от знанието.','Ела в Библиотеката, там помниш всичко по-добре!','В Бойната зала се бият само най-смелите!'];
 R.folk2=[];for(let k=0;k<5;k++){const av=avatar(T,look({skin:['s1','s2','s3','s4','s2'][k],robe:['r_rose','r_sky','r_mint','r_sun','r_snow'][k],hair:['h_blond','h_black','h_red','h_brown','h_silver'][k],hat:'hat_none'}));const a=k/5*6.28;av.position.set(cx+Math.cos(a)*14,0,cz+Math.sin(a)*14);sc.add(av);R.folk2.push({g:av,n:FN[k],l:FL[k],a,sp:.12+k*.02,said:0})}}
function townTick(dt){const R=W.rpg;if(!R.town)return;if(R.wtx)R.wtx.offset.y+=dt*1.6;R.drops?.forEach(d=>{const f=(W.t*.7+d.p)%1,a=d.p*6.28;d.m.position.set(Math.cos(a)*f*2.6,3.2+Math.sin(f*Math.PI)*1.3-f*2,Math.sin(a)*f*2.6)});
 const me=W.me.position;R.folk2?.forEach(f=>{f.a+=dt*f.sp;const r=14+Math.sin(f.a*2)*3,x=R.town.x+Math.cos(f.a)*r,z=R.town.z+Math.sin(f.a)*r,g=f.g;const dx=x-g.position.x,dz=z-g.position.z;g.position.x=x;g.position.z=z;g.rotation.y=Math.atan2(dx,dz);const u=g.userData,sw=Math.sin(W.t*8+f.a*9)*.5;if(u.legL){u.legL.rotation.x=sw;u.legR.rotation.x=-sw}
  const d=Math.hypot(me.x-x,me.z-z);if(d<4&&W.t-f.said>12){f.said=W.t;say({n:f.n,i:'🙂'},[f.l])}});
 const inT=Math.hypot(me.x-R.town.x,me.z-R.town.z)<R.town.r;if(inT&&!R.inT){R.inT=1;const o=document.createElement('div');o.className='wTitle';o.innerHTML=`<small style="display:block;font:700 14px system-ui;letter-spacing:.15em;color:#ffd96a">ГРАДЧЕ</small><b style="font:800 40px Georgia,serif">🏘️ ${esc(R.town.n)}</b>`;W.box.append(o);setTimeout(()=>o.remove(),4200);SFX.disc()}else if(!inT&&R.inT&&Math.hypot(me.x-R.town.x,me.z-R.town.z)>R.town.r+8)R.inT=0}
function rpgTick(dt){if(!W)return;if(!W.rpg)rpgInit();const R=W.rpg,me=W.me,px=me.position.x,pz=me.position.z;
 /* portals spin, sparkle and pull you in */
 let nearest=1e9;R.portals.forEach(o=>{o.disc.rotation.z-=dt*1.6;o.sparks.forEach((s,k)=>{const a=W.t*1.4+k/o.sparks.length*6.28;s.position.set(Math.cos(a)*1.9,2.1+Math.sin(a)*1.9,Math.sin(W.t*3+k)*.3);s.rotation.y+=dt*4});
  const d=Math.hypot(px-o.x,pz-o.z);nearest=Math.min(nearest,d);if(o.dun){o.disc.visible=!!ST().dun;o.lock.visible=!ST().dun}if(R.arm&&!R.go&&d<1.7&&!W.dead){if(o.dun&&!ST().dun){if(!R.lockMsg){R.lockMsg=1;say({n:'Древната руна',i:'🔒'},['Порталът е запечатан с древна руна. Помогни на Майстор Боян на площада, за да я отвориш.'])}}else{R.go=1;travel(o.p)}}if(o.dun&&d>4)R.lockMsg=0});
 if(nearest>4.5)R.arm=true;
 /* the glowing path toward your next goal */
 R.tt-=dt;const tg=W.tg;const far=tg&&Math.hypot(tg.x-px,tg.z-pz)>7;R.trail.forEach((m,k)=>{if(!far){m.visible=false;return}const dx=tg.x-px,dz=tg.z-pz,L=Math.hypot(dx,dz),s=3+k*2.6;if(s>L-3){m.visible=false;return}m.visible=true;m.position.set(px+dx/L*s,.35+Math.sin(W.t*4-k*.6)*.12,pz+dz/L*s);m.rotation.y+=dt*3;const w=(Math.sin(W.t*5-k*.55)+1)/2;m.material.opacity=.35+w*.6;m.scale.setScalar(.8+w*.5).y*=.5});
 /* level up */
 const lv=lvl(ST().xp);if(lv>R.lv){R.lv=lv;levelUp(lv)}
 rqNodes(dt);{const mv=W.me.position.distanceTo(R.lp||W.me.position);R.mvv=mv;R.lp=(R.lp||W.me.position.clone()).copy(W.me.position);R.ft=(R.ft||0)-dt;if(mv>.04&&W.py===0&&R.ft<0&&!calm()){R.ft=.09;const T=W.T,pf=new T.Mesh(new T.SphereGeometry(.22,6,5),new T.MeshBasicMaterial({color:W.reg==='dungeon'?'#8a7aa8':'#f4ead2',transparent:true,opacity:.7,depthWrite:false}));pf.position.set(W.me.position.x+(Math.random()-.5)*.5,.2,W.me.position.z+(Math.random()-.5)*.5);W.scene.add(pf);(R.puffs=R.puffs||[]).push({m:pf,t:0})}
  (R.puffs||[]).forEach(f=>{f.t+=dt;f.m.position.y+=dt*.8;f.m.scale.setScalar(1+f.t*3);f.m.material.opacity=Math.max(0,.7-f.t*1.4)});if(R.puffs){R.puffs=R.puffs.filter(f=>{if(f.t>.5){W.scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();return false}return true})}
  const idle=mv<.01;W.me.userData.head&&(W.me.scale.y=1+(idle?Math.sin(W.t*2.2)*.018:0))}vfxTick(dt);townTick(dt);const pc=W.box.querySelector('.cPot small');if(pc)pc.textContent=ST().res?.potion||0;
 const bb=W.box.querySelector('.wBag small');if(bb){const n=Object.values(ST().loot||{}).reduce((a,b)=>a+b,0);bb.textContent=n||'';bb.hidden=!n}}
function travel(p){const o=document.createElement('div');o.className='wTravel';o.innerHTML=`<i></i><i></i><b>${esc(p.i||'✨')}</b><span>${esc(p.t==='home'?'Към Академията…':'Към '+(p.sn||p.n||'новия свят')+'…')}</span>`;document.body.append(o);SFX.disc();
 setTimeout(()=>{if(W)enter(p)},650);setTimeout(()=>o.classList.add('out'),1350);setTimeout(()=>o.remove(),2000)}
function levelUp(lv){if(!W)return;const T=W.T,me=W.me;SFX.power();setTimeout(()=>SFX.disc(),250);try{confetti()}catch(_){}
 for(let k=0;k<3;k++){const r=new T.Mesh(new T.TorusGeometry(1,.12,8,40),new T.MeshBasicMaterial({color:['#ffd84a','#b08cff','#7fe0ff'][k],transparent:true,opacity:.9,depthWrite:false}));r.rotation.x=Math.PI/2;r.position.set(me.position.x,.3+k*.9,me.position.z);W.scene.add(r);W.fx.push({o:r,t:0,life:1.2+k*.2,ring:1})}
 const sp=(window.nkQuest?.SPELLS||[]).find(x=>x.lv===lv);
 const o=document.createElement('div');o.className='wLvUp';o.innerHTML=`<small>Ново ниво!</small><b>⭐ ${lv}</b><span>${esc(ttl(lv)||'')}</span>${sp?`<em>Отключи заклинание: ${esc(sp.i||'✨')} ${esc(sp.n)}</em>`:''}`;W.box.append(o);setTimeout(()=>o.remove(),4200);W.php=W.pmax=100+lv*10}
/* the bag: a bottom-right button that opens your adventure book */
function bagBtn(){if(W.box.querySelector('.wBag'))return;const b=document.createElement('button');b.type='button';b.className='wBag';b.setAttribute('aria-label','Раница (B)');b.innerHTML='🎒<small hidden></small>';b.addEventListener('click',()=>openBag());W.box.append(b)}
let BG={tab:'items'};
function openBag(tab){if(!W)return;BG.tab=tab||BG.tab;W.box.querySelector('.wBook')?.remove();const s=ST(),A2=api(),lv=lvl(s.xp);
 const tabs=[['items','🎒','Вещи'],['cards','🎴','Карти'],['les','📚','Уроци'],['cr','💎','Кристали'],['spells','✨','Заклинания'],['quests','📜','Мисии']];
 const own=ITEMS.filter(x=>s.inv?.[x.id]||(x.p===0&&x.c!=='decor'));
 let right='';
 if(BG.tab==='items'){right=CATS.map(([c,i,n])=>{const L=own.filter(x=>x.c===c);if(!L.length)return'';return `<h4>${i} ${n}</h4><div class="bkG">${L.map(x=>{const on=s.eq[x.c]===x.id;return `<button type="button" class="bkI${on?' on':''}" data-bke="${x.id}" title="${esc(x.n)}">${x.v?`<i class="sw" style="background:${x.sw||x.v}"></i>`:`<i>${x.i}</i>`}<span>${esc(x.n)}</span>${on?'<em>✓</em>':''}</button>`}).join('')}</div>`}).join('')+`<p class="bkT">Още неща ще намериш в 🛍️ магазина в Академията.</p>`}
 if(BG.tab==='cards'){const L=Object.entries(s.loot||{});right=L.length?LRAR.slice().reverse().map(([rk,rn,rc])=>{const C=L.filter(([id])=>id.endsWith(':'+rk));if(!C.length)return'';return `<h4 style="color:${rc}">${rn}</h4><div class="bkG">${C.map(([id,n])=>{const [rg,mk]=id.split(':');const f=(typeof MST2!=='undefined'&&MST2[mk])||{};return `<div class="bkC r-${rk}" style="--rc:${rc}"><i>${esc(f.i||'👾')}</i><span>${esc(f.n||mk)}</span><small>${esc(rg==='academy'?'Академията':(REALM[rg]?.n||rg))}</small>${n>1?`<em>×${n}</em>`:''}</div>`}).join('')}</div>`}).join(''):'<p class="bkT">Още нямаш карти. Победи чудовища в света. Те пускат карти: обикновени, редки, епични и легендарни!</p>'}
 if(BG.tab==='les'){const L=A2.LES||[];right=`<div class="bkL">${L.map(l=>{const st=A2.stars?A2.stars(l):0,done=s.log?.[l.k];return `<button type="button" class="${done?'done':''}" data-bkl="${esc(l.k)}"><b>${esc(l.n||l.t||l.k)}</b><span>${done?'★'.repeat(st)+'☆'.repeat(Math.max(0,3-st)):'🔒 Още не е учен'}</span></button>`}).join('')}</div>`}
 if(BG.tab==='cr'){right=`<div class="bkG">${CR.map(c=>{const got=s.cr?.[c.id];return `<div class="bkC${got?'':' off'}" style="--rc:${got?c.col:'#777'}"><i>${got?'💎':'❔'}</i><span>${esc(c.n)}</span><small>${esc(got?'Намерен!':c.how)}</small></div>`}).join('')}</div>`}
 const eqI=['costume','robe','hat','hair','pet','mount'].map(c=>item(s.eq[c])).filter(Boolean);
 const bk=document.createElement('div');bk.className='wBook';bk.innerHTML=`<div class="bk"><div class="pg l"><h3>📖 Книгата на ${esc(A2.prof?.().n||'магьосника')}</h3>
  <div class="bkHero"><b>⭐ Ниво ${lv}</b><span>${esc(ttl(lv)||'')}</span><div class="xp"><u style="width:${(s.xp||0)%100}%"></u></div><small>${(s.xp||0)%100}/100 XP · 🪙 ${s.tok||0} · ❤️ ${Math.round(W.php)}/${W.pmax}</small></div>
  <div class="bkRes">${['wood','herb','stone'].map(r=>`<span>${RES[r][0]} ${s.res?.[r]||0}</span>`).join('')}<span>🧪 ${s.res?.potion||0}</span>${s.wand?'<span>✨ Жезъл</span>':''}</div><div class="bkEq">${eqI.map(x=>`<span title="${esc(x.n)}">${x.v?`<i class="sw" style="background:${x.sw||x.v}"></i>`:x.i}</span>`).join('')}</div>
  <nav>${tabs.map(([k,i,n])=>`<button type="button" data-bkt="${k}" aria-selected="${k===BG.tab}">${i} ${n}</button>`).join('')}</nav></div>
  <div class="pg r">${right}</div><button type="button" class="bkX" aria-label="Затвори">✕</button></div>`;
 W.box.append(bk);SND(330,.08);
 bk.addEventListener('click',e=>{const t=e.target.closest('button');if(e.target===bk||t?.classList.contains('bkX')){bk.remove();return}if(!t)return;const d=t.dataset;
  if(d.bkt){if(d.bkt==='spells'||d.bkt==='quests'){bk.remove();window.nkQuest?.menu(d.bkt);return}openBag(d.bkt);bk.querySelector?.('.pg.r');return}
  if(d.bke){const it=item(d.bke),S=ST();if(!it)return;if(S.eq[it.c]===it.id&&['pet','mount','costume'].includes(it.c))S.eq[it.c]=null;else S.eq[it.c]=it.id;save();redress();DING(1);openBag();return}
  if(d.bkl){bk.remove();const k=d.bkl;closeWorld();openLes(k)}})}
function redress(){if(!W)return;const old=W.me,nm=avatar(W.T,look(ST().eq));nm.position.copy(old.position);nm.rotation.copy(old.rotation);nm.rotation.order='YXZ';W.scene.remove(old);W.scene.add(nm);W.me=nm}
/* ---------- the story: Master Boyan's quests, things to gather, the dungeon ---------- */
const RES={wood:['🪵','дърва'],herb:['🌿','билки'],stone:['🪨','звезден камък']};
const BOYAN={n:'Майстор Боян',i:'🔨'};
const RQ=[
 {id:'wood',t:'Мостът над мъглата',intro:['Ох, слава на звездите, че дойде, млада магьоснице!','Снощи бурята счупи Моста над мъглата. Без него никой не може да стигне до Пещерата на Забравените знания.','Казват, че там Пазителят е заключил най-старите тайни на Академията… Донеси ми 6 🪵 дърва от гората и ще поправя моста!'],step:{k:'res',r:'wood',n:6},done:'Прекрасни дърва! Чуваш ли чука? Тук-тук-тук! Мостът е готов!',rw:{tok:40,xp:20}},
 {id:'rune',t:'Руната на знанието',intro:['Мостът е готов! Но… вратата на пещерата е запечатана с древна руна.','Руната се отваря само за магьосник, който научи нещо ново. Мини един урок в някоя от кулите и руната ще засвети!'],step:{k:'learn',n:1},done:'Виж! Руната свети с твоята светлина! Пещерата е отворена. Търси тъмния вихър с прилепите 🦇. Светлата пътечка ще те заведе.',rw:{tok:50,xp:30,unlock:1}},
 {id:'herb',t:'Отвари за пещерата',intro:['Чакай! Преди да влезеш: вътре е тъмно и чудовищата хапят.','Събери 5 🌿 лечебни билки. От тях ще ти сваря 2 вълшебни отвари ❤️. Пиеш ги с H или с бутона 🧪.'],step:{k:'res',r:'herb',n:5},done:'Ммм, мирише на мента и звезден прах! Ето ти 2 отвари.',rw:{tok:30,xp:20,potion:2}},
 {id:'hunt',t:'Изпитанието на магията',intro:['Сега да видим колко силна е твоята магия.','Победи 5 чудовища. Запомни: всяко заклинание тръгва само с верен отговор. Колкото повече знаеш, толкова по-силна ставаш!'],step:{k:'kill',n:5},done:'Браво! Пет верни отговора, пет мълнии! Ти си истински магьосник на знанието.',rw:{tok:60,xp:40}},
 {id:'boss',t:'Пазителят на пещерата',intro:['Време е. Влез в Пещерата на Забравените знания.','Дълбоко вътре те чака Пазителят. Победи го и тайните ще бъдат твои!'],step:{k:'dboss',n:1},done:'НЕВЕРОЯТНО! Победи Пазителя! Цялото село ще говори за теб. Вземи тази галактическа боя за коса. Само героите я носят!',rw:{tok:150,xp:80,item:'h_galaxy'}},
 {id:'wand',t:'Звездният жезъл',intro:['Имам още една мечта… да ти изкова Звезден жезъл.','Донеси ми 4 🪨 звезден камък от светещите скали. С него заклинанията ти ще удрят по-силно!'],step:{k:'res',r:'stone',n:4},done:'Готово! Звездният жезъл е твой. Заклинанията ти вече удрят с 30% по-силно! ✨',rw:{tok:60,xp:40,wand:1}},
 {id:'daily',t:'Помощ за селото (всеки ден)',rep:1,intro:['Селото винаги има нужда от помощ, героино!','Днешната задача: донеси 4 🪵 дърва и 3 🌿 билки и научи един урок.'],step:{k:'multi'},done:'Благодаря ти! Ела пак утре. Ще имам нова задача.',rw:{tok:50,xp:30}}];
const learnN=S=>Object.values(S.log||{}).reduce((a,g)=>a+(g.times||0),0);
function rqState(){const S=ST();S.rq=S.rq||{i:0,st:'new'};S.res=S.res||{};if(S.rq.i>=RQ.length)S.rq.i=RQ.length-1;return S.rq}
function rqCur(){const r=rqState();const q=RQ[r.i];if(q.rep&&ST().rqd===api().today())return null;return q}
function rqProg(){const S=ST(),r=rqState(),q=rqCur();if(!q||r.st!=='active')return null;const st=q.step;
 if(st.k==='res')return {have:Math.min(st.n,S.res[st.r]||0),n:st.n,lbl:RES[st.r][0]+' '+RES[st.r][1]};
 if(st.k==='learn')return {have:Math.min(st.n,learnN(S)-(r.base||0)),n:st.n,lbl:'📖 урок'};
 if(st.k==='kill')return {have:Math.min(st.n,(S.kills||0)-(r.base||0)),n:st.n,lbl:'⚔️ чудовища'};
 if(st.k==='dboss')return {have:S.dboss?1:0,n:1,lbl:'👹 Пазителя'};
 if(st.k==='multi'){const a=Math.min(4,S.res.wood||0),b=Math.min(3,S.res.herb||0),c=Math.min(1,learnN(S)-(r.base||0));return {have:a+b+c,n:8,lbl:`🪵 ${a}/4 · 🌿 ${b}/3 · 📖 ${c}/1`,multi:1}}}
const rqReady=()=>{const p=rqProg();return p&&p.have>=p.n};
function rqTalk(){const q=rqCur(),r=rqState(),S=ST();
 if(!q){say(BOYAN,['Днес ми помогна достатъчно, героино! Почини си, научи нещо интересно и ела утре. 🌙']);return}
 if(r.st==='new'){say(BOYAN,q.intro,[['acc','Приемам! ⚔️'],['x','По-късно']]);return}
 if(rqReady()){say(BOYAN,[q.done],[['claim','Вземи наградата 🎁']]);return}
 const p=rqProg();say(BOYAN,[`Как върви „${q.t}“? Имаш ${p.lbl.includes('/')?p.lbl:p.have+' от '+p.n+' '+p.lbl}. Светлата пътечка ще ти покаже накъде!`],[['x','Отивам! 🏃‍♀️']])}
function rqAction(k){const r=rqState(),q=RQ[r.i],S=ST();
 if(k==='acc'){r.st='active';r.base=q.step.k==='kill'?(S.kills||0):learnN(S);save();SFX.disc();POP('📜 Нова задача: '+q.t);hideTalk();beacon(true);return}
 if(k==='claim'&&rqReady()){const st=q.step;if(st.k==='res')S.res[st.r]-=st.n;if(st.k==='multi'){S.res.wood-=4;S.res.herb-=3}
  const w=q.rw;if(w.tok)addTok(w.tok,'Задачата е изпълнена!');if(w.xp)XPw(w.xp);if(w.potion)S.res.potion=(S.res.potion||0)+w.potion;if(w.unlock)S.dun=1;if(w.wand)S.wand=1;if(w.item){S.inv[w.item]=1}
  if(q.rep)S.rqd=api().today();r.i=Math.min(RQ.length-1,r.i+1);r.st=q.rep?'new':'new';save();SFX.power();try{confetti()}catch(_){}
  const o=document.createElement('div');o.className='wLvUp q';o.innerHTML=`<small>Задачата е изпълнена!</small><b>📜 ${esc(q.t)}</b><span>${w.tok?`+${w.tok} 🪙 `:''}${w.xp?`+${w.xp} XP `:''}${w.potion?`+${w.potion} 🧪 `:''}${w.item?`+ ${esc(item(w.item)?.n||'')}`:''}${w.unlock?' · 🦇 Пещерата е отворена!':''}${w.wand?' · ✨ Звезден жезъл':''}</span>`;W.box.append(o);setTimeout(()=>o.remove(),4000);
  hideTalk();setTimeout(()=>{if(W&&rqCur())rqTalk()},2200);beacon(true);return}
 hideTalk()}
function rqKill(m){const S=ST();S.kills=(S.kills||0)+1;if(W.reg==='dungeon'&&m.boss)S.dboss=1;save()}
function rqTarget(){if(!W||!W.rpg)return null;const r=rqState(),q=rqCur();if(!q)return null;const by=W.rpg.boyan;
 if(r.st==='new'||rqReady())return W.ac&&by?by.p:(W.ac?null:W.P.find(p=>p.t==='home'));
 const st=q.step,me=W.me.position;
 if(st.k==='res'||st.k==='multi'){const want=st.k==='res'?st.r:((ST().res.wood||0)<4?'wood':'herb');const ns=W.rpg.nodes.filter(n=>!n.got&&n.r===want).sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z));if(ns[0])return {x:ns[0].x,z:ns[0].z,n:RES[want][0]+' '+RES[want][1]}}
 if(st.k==='dboss'){if(W.reg==='dungeon'){const b=W.mons.find(m=>m.boss&&!m.dead);return b?{x:b.g.position.x,z:b.g.position.z,n:'👹 Пазителят'}:null}const dp=W.rpg.portals.find(o=>o.p.id==='dungeon');return dp?{x:dp.x,z:dp.z,n:'🦇 Пещерата'}:null}
 if(st.k==='kill'){const m=W.mons.filter(m=>!m.dead&&!m.boss).sort((a,b)=>Math.hypot(a.g.position.x-me.x,a.g.position.z-me.z)-Math.hypot(b.g.position.x-me.x,b.g.position.z-me.z))[0];return m?{x:m.g.position.x,z:m.g.position.z,n:'⚔️ '+m.f.n}:null}
 return null}
function rqHud(){let h=W.box.querySelector('.wRQ');if(!h){h=document.createElement('button');h.type='button';h.className='wRQ';h.addEventListener('click',()=>{const by=W.rpg?.boyan;if(by&&Math.hypot(by.p.x-W.me.position.x,by.p.z-W.me.position.z)<6)rqTalk();else{beacon();}});W.box.append(h)}
 const q=rqCur(),r=rqState(),p=rqProg();
 if(!q){h.innerHTML='<small>📜 Задачи</small><b>Утре Боян ще има нова задача 🌙</b>';return}
 h.innerHTML=r.st==='new'?`<small>📜 Нова задача!</small><b>❗ Говори с ${BOYAN.i} ${BOYAN.n}</b>`:rqReady()?`<small>📜 ${esc(q.t)}</small><b>✅ Върни се при ${BOYAN.n}!</b>`:`<small>📜 ${esc(q.t)}</small><b>${p.multi?p.lbl:`${p.lbl}: ${p.have} / ${p.n}`}</b><i><u style="width:${p.have/p.n*100}%"></u></i>`}
function say(who,pages,btns=[]){if(!W)return;const tb=W.box.querySelector('.wTalk');let pg=0;W.talkBy=who;
 const draw=()=>{const last=pg>=pages.length-1;tb.innerHTML=`<i>${esc(who.i)}</i><div><b>${esc(who.n)}</b><p></p><div class="bt">${last?btns.map(([k,t])=>`<button type="button" data-rq="${k}">${esc(t)}</button>`).join('')+(btns.length?'':'<button type="button" data-rq="x" class="alt">Добре 👋</button>'):'<button type="button" data-rq="next">Нататък ▶</button>'}</div><em class="pgN">${pages.length>1?(pg+1)+' / '+pages.length:''}</em></div>`;tb.hidden=false;typeP(tb.querySelector('p'),pages[pg]);tb.querySelector('button')?.focus()};
 tb.onclick=e=>{const b=e.target.closest('button[data-rq]');if(!b){const p=tb.querySelector('p');if(p&&p.dataset.full&&p.textContent!==p.dataset.full){p.textContent=p.dataset.full;clearInterval(p._t)}return}e.stopPropagation();const k=b.dataset.rq;if(k==='next'){pg++;draw();SND(520,.05);return}tb.onclick=null;if(k==='x'){hideTalk();return}rqAction(k)};draw();DING(1)}
function typeP(p,txt){if(!p)return;txt=txt??p.textContent;p.dataset.full=txt;if(calm()){p.textContent=txt;return}p.textContent='';let i=0;clearInterval(p._t);p._t=setInterval(()=>{i+=2;p.textContent=txt.slice(0,i);if(i%8===0)SND(880+Math.random()*200,.02);if(i>=txt.length){clearInterval(p._t);p.textContent=txt}},22)}
function rqWorld(){const T=W.T,R=W.rpg,S=ST(),day=api().today();S.rs=S.rs&&S.rs.d===day?S.rs:{d:day};
 /* Master Boyan, near the plaza */
 if(W.ac){const g=avatar(T,look({skin:'s3',robe:'r_sun',hair:'h_black',hat:'hat_none'}));g.scale.setScalar(1.15);g.position.set(11,0,-15);g.rotation.y=-.6;W.scene.add(g);const mk=txtSprite(T,'❗','#ffd34e',1.6);mk.position.y=3.9;g.add(mk);const lb=label(T,BOYAN.n,'Задачи и приключения','#a0662a');lb.position.y=5.4;g.add(lb);const p={t:'npc',id:'rq',i:BOYAN.i,n:BOYAN.n,x:11,z:-15,door:{x:11,z:-15}};W.P.push(p);R.boyan={g,mk,p}}
 /* things to gather */
 let sd=[...(W.reg||'a')].reduce((a,c)=>a*31+c.charCodeAt(0),7)%233280;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;const lim=(W.lim||150)-12;
 const mk={wood:()=>{const g=new T.Group();for(let k=0;k<3;k++){const l=new T.Mesh(new T.CylinderGeometry(.28,.28,1.6,8),new T.MeshStandardMaterial({color:'#8a5a2e'}));l.rotation.z=Math.PI/2;l.rotation.y=k*.5;l.position.y=.3+k*.4*(k===2?1:0)+(k===1?.3:0);l.position.x=k===2?0:(k-.5)*.6;g.add(l)}return g},
  herb:()=>{const g=new T.Group();const b=new T.Mesh(new T.IcosahedronGeometry(.6,0),new T.MeshStandardMaterial({color:'#3fa85a',flatShading:true}));b.position.y=.5;g.add(b);['#ff8ad8','#fff3a0','#ffffff'].forEach((c,k)=>{const f=new T.Mesh(new T.SphereGeometry(.12,6,6),new T.MeshBasicMaterial({color:c}));f.position.set(Math.cos(k*2)*.45,.85,Math.sin(k*2)*.45);g.add(f)});return g},
  stone:()=>{const g=new T.Group();const r=new T.Mesh(new T.DodecahedronGeometry(.75,0),new T.MeshStandardMaterial({color:'#5a6a9a',flatShading:true}));r.position.y=.55;g.add(r);for(let k=0;k<3;k++){const c=new T.Mesh(new T.OctahedronGeometry(.22,0),new T.MeshBasicMaterial({color:'#9fe8ff'}));c.position.set(Math.cos(k*2.1)*.5,.9+k*.1,Math.sin(k*2.1)*.5);g.add(c)}return g}};
 const cnt=W.reg==='dungeon'?{stone:10,herb:6}:W.ac?{wood:22,herb:14,stone:10}:{wood:8,herb:6,stone:5};R.nodes=[];
 Object.entries(cnt).forEach(([r,n])=>{for(let k=0;k<n;k++){const a=rnd()*6.28,d=24+rnd()*(lim-24),x=Math.cos(a)*d,z=Math.sin(a)*d,id=(W.reg||'a')+r+k;if(S.rs[id])continue;const g=mk[r]();g.position.set(x,0,z);const gl=new T.Mesh(new T.RingGeometry(.9,1.15,24),new T.MeshBasicMaterial({color:r==='wood'?'#ffd34e':r==='herb'?'#8ef0b5':'#7fe0ff',transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));gl.rotation.x=-Math.PI/2;gl.position.y=.05;g.add(gl);W.scene.add(g);R.nodes.push({r,id,x,z,g,gl})}});
 /* the dungeon portal (locked until the rune quest) */
 if(W.ac){const a=-2.2,d=58;const p={t:'sub',id:'dungeon',cnt:1,i:'🦇',sn:'Пещерата на Забравените знания',n:'Пещерата на Забравените знания',c:'#6a3fc1',x:Math.cos(a)*d,z:Math.sin(a)*d};const g=new T.Group();g.position.set(p.x,0,p.z);g.lookAt(0,0,0);W.scene.add(g);
  const arch=new T.Mesh(new T.TorusGeometry(2.6,.6,8,20,Math.PI),new T.MeshStandardMaterial({color:'#3a3248',flatShading:true}));arch.position.y=.2;const disc=new T.Mesh(new T.CircleGeometry(2.1,40),new T.MeshBasicMaterial({map:swirlTex(T,'#6a3fc1','#05020c'),transparent:true,opacity:.95,side:T.DoubleSide}));disc.position.y=2.2;
  const lock=txtSprite(T,'🔒','#fff',2);lock.position.y=2.4;const lb=label(T,p.n,S.dun?'Подземие · бос':'Заключено','#6a3fc1');lb.position.y=6;g.add(arch,disc,lock,lb);lock.visible=!S.dun;disc.visible=!!S.dun;
  R.portals.push({p,x:p.x,z:p.z,g,disc,sparks:[],dun:1,lock})}}
function rqNodes(dt){const R=W.rpg,me=W.me.position,S=ST();R.nodes?.forEach(n=>{if(n.got){n.t+=dt;n.g.position.y+=dt*6;n.g.scale.multiplyScalar(1-dt*2.5);if(n.t>.5&&n.g.parent){W.scene.remove(n.g)}return}n.gl.material.opacity=.45+Math.sin(W.t*3+n.x)*.3;
  if(Math.hypot(n.x-me.x,n.z-me.z)<1.9){n.got=1;n.t=0;S.rs[n.id]=1;S.res=S.res||{};S.res[n.r]=(S.res[n.r]||0)+1;save();SFX.coin();floatTxt(W.T,'+1 '+RES[n.r][0],'#fff3a0',n.x,3,n.z,true);if(rqReady())POP('✅ Готово! Върни се при '+BOYAN.n)}});
 if(R.boyan){const r=rqState(),rd=rqReady();R.boyan.mk.visible=!!rqCur()&&(r.st==='new'||rd);R.boyan.mk.position.y=3.9+Math.sin(W.t*3)*.2}
 R.bt=(R.bt||0)-dt;if(R.bt<0){R.bt=1;planCheck();objHud();beacon(true)}}
function drink(){const S=ST();if(!W||!(S.res?.potion>0)){POP('🧪 Нямаш отвари. Майстор Боян ги прави от 🌿 билки.');return}if(W.php>=W.pmax){POP('❤️ Здравето ти е пълно');return}S.res.potion--;save();W.php=Math.min(W.pmax,W.php+60);SFX.power();floatTxt(W.T,'+60 ❤️','#8ef0b5',W.me.position.x,4,W.me.position.z,true)}

window.nkWorld={openLes,REALM,realmOf,items:()=>ITEMS,beacon:()=>{beacon();marks()},inWorld:()=>!!W,_w:()=>W,open:openWorld,shop:()=>{SH={cat:'robe',try:null};shop()},cave,close:closeWorld,lib:{need3,renderer,disposeAll,avatar,look,ST,sprite,label,emojiTex,confetti,mountMesh,MOUNT,item,DEF,lvl}};
if(!A.hidden)try{deco()}catch(_){}
}
}
