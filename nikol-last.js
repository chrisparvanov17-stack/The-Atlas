/* Game 2: the end of the first book, "The hill of lanterns". It comes back to the tower gate of the opening (nikol-fall.js):
   everybody the player helped climbs up with an unlit lantern, and what the player has learned lights them. Then the last
   letter of the player's name goes out, Искрица remembers it, and the four pieces give Забравата her own name back.
   window.nkLast */
(()=>{'use strict';
let T,X,H,F;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>{const k=cl((t-a)/(b-a));return k*k*(3-2*k)};
const rnd=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)},lin=c=>new T.Color(c).convertSRGBToLinear(),snd=k=>{try{window.nkSound?.small(k)}catch(e){}};
const own=o=>{const m=new T.MeshStandardMaterial(o);m.userData.lin=1;return m};
const END=258,P3=(v,x,y,z)=>v.set(x,y,z),nar=e=>e.G.cam.aspect<.8;
/* the seven who climb the hill: model, place on the stones (x, z from the gate line), size of the light they carry */
const FOLK=[['l','j_map',-4.4,3.6],['v','j_capt',-5.0,6.1],['b','j_gran',-3.1,8.2],['s','j_poet',-1.0,9.1],['x','j_scribe',1.5,9.0],['k','j_count',3.7,7.6],['p','teacherf',4.9,5.3]],NEED=FOLK.length;
const BO=[2.0,4.2],ME=[-.85,3.3],GIRL=[0,-1.7],SMALL=[.75,3.1];
const PIECES=['не','забрав','к','а'],KIND=['представка','корен','наставка','окончание'];

const BEATS=[
 {id:'climb',len:7.4,on:e=>e.d.querySelector('.stP').classList.add('on'),cam(e,u){const k=seg(u,-1,7.6);P3(e.P,mix(-13,-8.4,k),mix(7.5,3.4,k),END+mix(20,13.5,k));P3(e.K,mix(0,.4,k),mix(1,2.2,k),END+mix(4,1,k));e.fov=mix(52,46,k)}},
 {id:'here',who:'o',t:'Лампите угаснаха тук. Тук ще ги запалим.',len:5.2,cam(e,u){face(e,'o',-.75,-1,2.5-u*.03,32,.18)}},
 {id:'loom',len:5.6,on:e=>{snd('rumble');e.shk=1.2},cam(e,u){P3(e.P,-1.9,.95,END+(nar(e)?7.4:6.4));P3(e.K,.4,mix(1.8,8.8,seg(u,.2,3.6)),END-14);e.fov=mix(48,64,seg(u,0,4.2))}},
 {id:'want',who:'z',t:'Всички идват да ме питат нещо. А ти какво искаш?',len:6,cam(e,u){shadeFace(e,4.2-u*.1,15-u*.4,40)}},
 {id:'say1',pick:['Да ти върна нещо.','Да те попитам как си.'],cam(e,u){P3(e.P,.6,1.5,END-.4);P3(e.K,ME[0],1.42,END+ME[1]);e.fov=40}},
 {id:'none',who:'z',on:e=>{e.a1=e.took},t:e=>e.a1?'...Никой не ме е питал това.':'Какво ще ми върнеш? Никой не помни какво изгубих.',len:5.6,cam(e,u){shadeFace(e,-2.2,12-u*.35,32)}},
 {id:'stay',who:'z',t:'Остани тук. Без уроци. Без грешки. Само тишина.',len:6,cam(e,u){shadeFace(e,3,14-u*.35,38)}},
 {id:'say2',pick:['Ще остана малко.','Не. Приятелите ми ме чакат.'],cam(e,u){P3(e.P,-2.9,1.5,END+.2);P3(e.K,ME[0]+.1,1.42,END+ME[1]);e.fov=40}},
 {id:'hey',who:'d',on:e=>{e.a2=e.took},t:e=>e.a2?'Чакаме, и още как! Всички сме тук.':'Ехо? Още ли си там? Тук е скучно без теб!',len:4.6,cam(e,u){kidFace(e,-.95,3.2-u*.05,32)}},
 {id:'test',who:'z',t:'Тогава покажи какво помниш.',len:4,on:e=>{snd('lull');e.shk=.6},cam(e,u){shadeFace(e,4,16-u*.5,42)}},
 {id:'trial',must:1,on:trial,cam(e,u){const n=nar(e),a=u*.05;P3(e.P,Math.sin(a)*.7,n?4.4:3.7,END+(n?14:11.9));P3(e.K,0,n?-1.2:.7,END-2);e.fov=n?56:50}},
 {id:'lit',len:4.8,on:e=>{snd('name');snd('boom');e.shk=1.1},cam(e,u){P3(e.P,-8.6+u*.25,4.2,END+11.6);P3(e.K,0,mix(2.6,5.8,seg(u,0,3.4)),END-9);e.fov=60}},
 {id:'mine',who:'z',t:'Щом аз нямам име, и ти няма да имаш!',len:5.4,on:e=>{snd('rumble');e.shk=1.5},cam(e,u){shadeFace(e,-3,14.5-u*.7,44)}},
 {id:'take',len:6.2,on:e=>snd('lull'),cam(e,u){const p=e.my.o.position;P3(e.P,p.x-.5+u*.03,p.y+.72,p.z-2.1+u*.10);P3(e.K,p.x+.05,p.y+.36,p.z);e.fov=36}},
 {id:'dark',len:4.2,cam(e,u){P3(e.P,-7.4+u*.12,2.6,END+9.5);P3(e.K,0,1.5,END+2);e.fov=48}},
 {id:'know',who:'d',t:'Не! Чакай! Знам го! Не е Лъжичка. Не е Баничка.',len:5.4,cam(e,u){kidFace(e,-.85,3-u*.06,30)}},
 {id:'walk',who:'d',t:'Ти вървя до мен, когато не знаех кой си за мен.',len:5.6,cam(e,u){kidFace(e,-1.15,2.7-u*.06,28)}},
 {id:'moon',who:'d',t:'Сто фенера и Луната! На кулата до мен беше ти!',len:5.6,on:e=>snd('chime'),cam(e,u){kidFace(e,-.7,2.4-u*.06,28)}},
 {id:'call',must:1,hold:'Задръж: подай ѝ фенера',rate:.34,slow:9,cam(e,u){const p=e.my.o.position,n=nar(e)?1.25:1;P3(e.P,p.x-1.35*n,p.y+.65,p.z-2.5*n);P3(e.K,p.x+.35,p.y+.35,p.z+.1);e.fov=40}},
 {id:'name',who:'d',t:'Казваш се... [име]!',len:4.4,cam(e,u){kidFace(e,-.95,2.3-u*.05,27)}},
 {id:'rise',len:5.2,on:e=>{snd('name');snd('boom');snd('swoop');e.shk=1.8},cam(e,u){P3(e.P,mix(-2.2,-3.4,seg(u,0,3)),.8,END+mix(-2.6,-4,seg(u,0,3)));P3(e.K,1.6,mix(1,2.5,seg(u,.2,1.8)),END+2.4);e.fov=mix(52,60,seg(u,0,2))}},
 {id:'all',who:'h',t:'[име]! [име]! [име]!',len:4.4,on:e=>snd('win'),cam(e,u){P3(e.P,-3.6+u*.15,1.7,END-2.6);P3(e.K,.2,1.6,END+6.6);e.fov=nar(e)?58:50}},
 {id:'wind',len:8,on:e=>{snd('wash');e.shk=1},cam(e,u){const k=seg(u,.6,5);P3(e.P,mix(-2.5,-2.2,k),mix(2.4,1.2,k),END+mix(6.6,1.6,k));P3(e.K,0,mix(5.5,.85,k),END+mix(-8,GIRL[1],k));e.fov=mix(56,42,k)}},
 {id:'know2',who:'o',t:'Помниш ли ме?',len:4.4,cam(e,u){face(e,'o',-.55,-1,2.2-u*.04,30,.12)}},
 {id:'no',who:'g',t:'Не.',len:3.6,cam(e,u){girlFace(e,-.35,1.9-u*.04,30)}},
 {id:'we',who:'o',t:'Няма нищо. Ние помним.',len:4.4,cam(e,u){P3(e.P,2.9,1.55,END-3.8+u*.05);P3(e.K,.55,1.35,END+2.6);e.fov=46}},
 {id:'word',must:1,on:puzzle,cam(e,u){const n=nar(e);P3(e.P,-1.9,1.35,END+(n?3.4:2.7));P3(e.K,n?0:.1,n?.45:.72,END+GIRL[1]);e.fov=n?48:42}},
 {id:'called',who:'h',t:'Незабравка!',len:4.6,on:e=>{snd('name');snd('boom')},cam(e,u){P3(e.P,-1.2+u*.1,1.3,END-4.3);P3(e.K,.3,1.5,END+6);e.fov=52}},
 {id:'bloom',len:5.6,on:e=>snd('chime'),cam(e,u){const k=seg(u,0,5.6);P3(e.P,mix(-2,-4.6,k),mix(.5,3.4,k),END+mix(.6,5.6,k));P3(e.K,0,mix(.5,.6,k),END+GIRL[1]+.3);e.fov=mix(40,50,k)}},
 {id:'old',who:'n',t:'Батко? Защо си толкова стар?',len:5,cam(e,u){girlFace(e,.45,1.75-u*.03,30)}},
 {id:'late',who:'o',t:'Защото закъсня за вечеря.',len:4.8,cam(e,u){face(e,'o',-.5,-1,1.9-u*.03,28,.1)}},
 {id:'talk',who:'n',t:'Може ли да поговорим?',len:4.4,cam(e,u){girlFace(e,-.95,1.65-u*.03,28)}},
 {id:'today',who:'o',t:'Днес. Сега. Колкото искаш.',len:6.4,cam(e,u){P3(e.P,-2.5-u*.02,1.25,END-.9+u*.03);P3(e.K,.45,1.32,END+GIRL[1]+.75);e.fov=50}},
 {id:'pin',pick:['Подай ѝ сребърната фиба'],cam(e,u){P3(e.P,2.8,1.5,END-3.3);P3(e.K,-.05,1.2,END-1.1);e.fov=46}},
 {id:'fits',len:4.8,on:e=>snd('coin'),cam(e,u){girlFace(e,.95,1.35-u*.03,28)}},
 {id:'next',len:3.4,on:e=>card(e,'Следващата Нощ на фенерите'),cam:null},
 {id:'feast',len:7,cam(e,u){const k=seg(u,-1,7);P3(e.P,mix(-11,-6.6,k),mix(8,3.6,k),END+mix(17,11.6,k));P3(e.K,0,mix(2.4,1.8,k),END+mix(-4,1.5,k));e.fov=mix(54,46,k)}},
 {id:'tom',who:'t',t:'Sixty letters! Най-после знам за кого са.',len:5.4,cam(e,u){face(e,'t',-1,.35,2-u*.03,36,.2)}},
 {id:'sixty',who:'o',t:'По едно за всеки твой рожден ден.',len:5.4,cam(e,u){P3(e.P,.15,1.8,END+2.45);P3(e.K,.08,1.6,END+4.5);e.fov=60}},
 {id:'sun',who:'v',t:'Незабравке, кога изгрява Слънцето утре?',len:5,cam(e,u){face(e,'v',1,.25,1.9-u*.03,34,.16)}},
 {id:'both',who:'n',t:'Не знам! Хайде да разберем заедно.',len:5,cam(e,u){girlFace(e,.5,1.9-u*.03,30)}},
 {id:'daily',who:'n',t:'Забравата идва тихо, ден след ден. Затова всеки ден ще те питам по нещо малко.',len:7.4,cam(e,u){girlFace(e,-.3,1.7-u*.03,28)}},
 {id:'every',who:'d',t:'[име]. [име]. [име]. Казвам го всяка вечер. Драконска дума!',len:6.6,cam(e,u){bigFace(e,2.5-u*.05,.05,1.9)}},
 {id:'fly',len:5.4,on:e=>{snd('name')},cam(e,u){const k=seg(u,0,5);P3(e.P,-4.2,1.5,END+9.6);P3(e.K,mix(0,-3,k),mix(1.8,8.5,k),END-10);e.fov=mix(50,60,k)}},
 {id:'count',who:'d',t:'Сто фенера!',len:3.4,cam(e,u){bigFace(e,2.7-u*.05,.1,1.5)}},
 {id:'and',pick:['И Луната.'],cam(e,u){P3(e.P,-1.6,1.35,END+8.2);P3(e.K,-5.6,8.4,END-14);e.fov=54}},
 {id:'one',who:'h',t:'Сто и един!',len:4.4,on:e=>snd('win'),cam(e,u){P3(e.P,-1.6,1.35-u*.02,END+8.2+u*.1);P3(e.K,-5.6,8.4+u*.1,END-14);e.fov=54+u*.6}},
 {id:'last',len:4.4,on:e=>snd('lull'),cam(e,u){const p=e.let.position;P3(e.P,p.x-.25,p.y+1.15-u*.03,p.z-.75);P3(e.K,p.x,p.y,p.z);e.fov=40}},
 {id:'read',who:'e',t:'We remember you.',len:5,cam(e,u){const p=e.let.position;P3(e.P,p.x-.05,p.y+.82-u*.02,p.z-.34);P3(e.K,p.x,p.y,p.z+.02);e.fov=34}},
 {id:'not',who:'n',t:'Това писмо... не е от батко.',len:6,cam(e,u){girlFace(e,.3,1.6-u*.04,28)}},
 {id:'end',len:5.4,on:e=>{snd('name');card(e,'Край на първата книга')},cam:null}];
const IX={},I=k=>IX[k]??(IX[k]=BEATS.findIndex(b=>b.id===k));
function card(e,t){const c=document.createElement('div');c.className='stH1';c.textContent=t;e.d.append(c);e.h1?.remove();e.h1=c}

/* ---------- cameras on faces ---------- */
const hv0=()=>V();let hv;
function near(e,b,ry,off,far,fov,drop){hv=hv||hv0();b.getWorldPosition(hv);hv.y+=.08;const a=ry+off,f=far*(nar(e)?1.25:1);e.P.set(hv.x+Math.sin(a)*f,hv.y+.05,hv.z+Math.cos(a)*f);e.K.set(hv.x,hv.y-drop,hv.z);e.fov=fov}
function face(e,k,dx,dz,far,fov,drop){const r=e.who[k];r.o.updateMatrixWorld(true);near(e,r.hd,Math.atan2(dx,dz),0,far,fov,drop)}
const girlFace=(e,off,far,fov)=>{e.gi.o.updateMatrixWorld(true);near(e,e.gi.hd,e.gi.o.rotation.y,off,far,fov,.12)};
const kidFace=(e,off,far,fov)=>{const h=e.kh,a=e.kid.o.rotation.y+off,f=far*(nar(e)?1.2:1);P3(e.P,h.x+Math.sin(a)*f,h.y+.16,h.z+Math.cos(a)*f);P3(e.K,h.x,h.y-.12,h.z);e.fov=fov};
const bigFace=(e,x,y,z)=>{const h=e.hw,n=nar(e)?1.2:1;P3(e.P,h.x+x*n,h.y+y,h.z+z*n);P3(e.K,h.x,h.y+.05,h.z);e.fov=36};
const shadeFace=(e,x,z,fov)=>{const q=e.zp;P3(e.P,q.x+x,q.y+14.2,q.z+z);P3(e.K,q.x+.3,q.y+17.2,q.z);e.fov=fov};

/* ---------- what the player does ---------- */
function css(){if(document.getElementById('laCss'))return;const s=document.createElement('style');s.id='laCss';s.textContent=`
#nkG .laQ{position:absolute;left:50%;bottom:calc(9% + 8px);transform:translateX(-50%);width:min(720px,calc(100% - 24px));max-height:62%;overflow:auto;padding:14px 16px 16px;border-radius:18px;background:#0d1220e8;border:1px solid #ffd98a66;color:#fff2d6;box-shadow:0 12px 40px #000a;text-align:center}
#nkG .laQ p{margin:0 0 10px;font:700 clamp(18px,2.4vw,23px)/1.3 Philosopher,Georgia,serif;text-wrap:balance}#nkG .laQ .pp{display:flex;gap:8px;justify-content:center;margin-bottom:10px}#nkG .laQ .pp i{width:13px;height:17px;border-radius:5px 5px 4px 4px;background:#3a3f50}#nkG .laQ .pp i.on{background:#ffb347;box-shadow:0 0 12px #ff9a3a}
#nkG .laQ .aa{display:grid;grid-template-columns:1fr 1fr;gap:9px}#nkG .laQ button{min-height:52px;padding:9px 12px;border-radius:13px;border:2px solid #ffd98a88;background:#241a14;color:#fff2d6;font:700 17px/1.25 system-ui;cursor:pointer}#nkG .laQ button:hover:not(:disabled){background:#4a2f1a}#nkG .laQ button.ok{background:#1f5a36;border-color:#7dffb0}#nkG .laQ button.no{background:#5a2424;border-color:#ff9a8a}#nkG .laQ .ex{margin:10px 0 0;font:600 16px/1.4 system-ui}#nkG .laQ .go{margin-top:10px;background:#c8641e}
#nkG .laQ .sl{display:flex;justify-content:center;gap:6px;margin:2px 0 14px}#nkG .laQ .sl span{min-width:58px;padding:0 8px;height:54px;border-bottom:3px solid #8fb6ff;font:700 32px/54px Philosopher,Georgia,serif;color:#cfe0ff;text-shadow:0 0 16px #5a9aff}#nkG .laQ .pc{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}#nkG .laQ .pc button{min-width:92px;font:700 25px/1.1 Philosopher,Georgia,serif;border-color:#8fb6ff;background:#16233f;color:#dbe8ff}#nkG .laQ .pc small{display:block;margin-top:3px;font:700 14px/1.1 system-ui;color:#ffd98a}#nkG .laQ .pc button:disabled{opacity:.25}
@media(max-width:600px){#nkG .laQ .aa{grid-template-columns:1fr;gap:7px}#nkG .laQ button{min-height:46px;font-size:16px}#nkG .laQ .pc button{min-width:74px}}@media(max-height:430px){#nkG .laQ{max-height:74%;padding:9px 12px}#nkG .laQ button{min-height:42px;font-size:15px}#nkG .laQ p{font-size:16px;margin-bottom:7px}}`;document.head.append(s)}
const panel=e=>{e.d.querySelector('.laQ')?.remove();const q=document.createElement('div');q.className='laQ';for(const k of['pointerdown','pointerup','click'])q.addEventListener(k,v=>v.stopPropagation());e.d.append(q);return q};
/* questions from every land; each right answer lights one lantern. A wrong one lights nothing, and shows why */
function trial(e){e.lit=0;const all=X.any();if(!all.length){e.lit=NEED;setTimeout(()=>H.cur()===e&&H.next(),0);return}let n=0;const q=panel(e);
 const ask=()=>{if(H.cur()!==e)return;const x=all[n++%all.length],o=X.shuffle(x.a.map((_,i)=>i));let done=0;q.scrollTop=0;
  q.innerHTML=`<div class="pp" role="img" aria-label="Запалени фенери: ${e.lit} от ${NEED}">${FOLK.map((_,i)=>`<i class="${i<e.lit?'on':''}"></i>`).join('')}</div><p>${X.fr(x.q)}</p><div class="aa">${o.map(i=>`<button type="button" data-i="${i}">${X.fr(x.a[i])}</button>`).join('')}</div><div role="status"></div>`;
  const pick=i=>{if(done||H.cur()!==e)return;done=1;const ok=i===x.c;try{X.mark(x,ok)}catch(_){}q.querySelectorAll('[data-i]').forEach(b=>{const v=+b.dataset.i;if(v===x.c)b.classList.add('ok');else if(v===i)b.classList.add('no');b.disabled=true});
   if(ok){e.lit++;e.when[e.lit-1]=e.t;snd('name');q.querySelectorAll('.pp i')[e.lit-1].classList.add('on');setTimeout(()=>{if(H.cur()!==e)return;if(e.lit>=NEED){q.remove();H.next()}else ask()},1300)}
   else{snd('lull');e.shk=.7;e.lean=1;const s=q.querySelector('[role=status]');s.innerHTML=`<div class="ex">Верният отговор е: <b>${X.fr(x.a[x.c])}</b>${x.e?'<br>'+X.fr(x.e):''}</div><button type="button" class="go">Опитай със следващия ›</button>`;const g=s.querySelector('.go');g.onclick=ask;g.focus({preventScroll:true});g.scrollIntoView({block:'nearest'})}};
  q.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>pick(+b.dataset.i))};
 ask()}
/* the four pieces of her name, in the order in which a word is built */
function puzzle(e){const q=panel(e);let got=[],bad=0;const o=X.shuffle([0,1,2,3]);if(o.every((v,i)=>v===i))o.reverse();
 const show=msg=>{q.innerHTML=`<p>Подреди името ѝ</p><div class="sl">${PIECES.map((_,i)=>`<span>${got[i]!=null?PIECES[got[i]]:''}</span>`).join('')}</div><div class="pc">${o.map(i=>`<button type="button" data-i="${i}" ${got.includes(i)?'disabled':''}>${PIECES[i]}${bad?`<small>${KIND[i]}</small>`:''}</button>`).join('')}</div><div role="status">${msg?`<div class="ex">${msg}</div>`:''}</div>`;
  q.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(H.cur()!==e||got.length>3)return;got.push(+b.dataset.i);snd('chime');show();if(got.length<4){q.querySelector('.pc button:not(:disabled)')?.focus({preventScroll:true,focusVisible:false});return}
   const ok=got.every((v,i)=>v===i);setTimeout(()=>{if(H.cur()!==e)return;if(ok){q.remove();H.next()}else{bad++;got=[];snd('lull');show('<b>Вера Перова:</b> Представката стои най-отпред. После идват коренът, наставката и накрая окончанието.')}},ok?1100:700)})};show()}

/* ---------- things ---------- */
/* a paper lantern in somebody's hands; it is dark until the player lights it */
function paper(){const g=new T.Group(),q=[[.12,0],[.17,.02],[.23,.21],[.25,.38],[.21,.52],[.1,.57],[0,.57]].map(a=>new T.Vector2(...a)),m=own({color:lin('#8a7258'),roughness:.95,side:T.DoubleSide,emissive:lin('#ff9a3a'),emissiveIntensity:0}),b=new T.Mesh(new T.LatheGeometry(q,16),m),h=X.glow('#ffb45a',1.7);h.position.y=.28;b.castShadow=true;g.add(b,h);return {o:g,m,h,set(k,t){m.emissiveIntensity=k*(1.05+.1*Math.sin(t*8+g.id));m.color.setRGB(mix(.030,.5,k),mix(.024,.42,k),mix(.018,.32,k));h.material.opacity=k*.55;h.visible=k>.01}}}
function letter(){const c=document.createElement('canvas');c.width=640;c.height=420;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,640,420);g.addColorStop(0,'#efe2c2');g.addColorStop(1,'#cfb98c');x.fillStyle=g;x.fillRect(0,0,640,420);x.fillStyle='rgba(120,84,40,.10)';for(let i=0;i<60;i++)x.fillRect(rnd(i,1)*640,rnd(i,2)*420,rnd(i,3)*60+4,1.5);x.strokeStyle='#2f6fae';x.lineWidth=3;x.lineCap='round';/* waves: it came over the sea */for(let j=0;j<3;j++){x.beginPath();for(let i=0;i<=40;i++)x.lineTo(70+i*12.5,330+j*20+Math.sin(i*.7+j)*6);x.stroke()}x.fillStyle='#33241a';x.font='italic 700 62px Philosopher,Georgia,serif';x.textAlign='center';x.fillText('We remember you.',320,190);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const m=new T.Mesh(new T.PlaneGeometry(.42,.275),own({map:t,color:new T.Color(.42,.42,.42),roughness:.95,side:T.DoubleSide}));m.rotation.set(-Math.PI/2,0,Math.PI,'YXZ');const o=new T.Group();o.add(m);return o}
/* the silver pin with the blue flower */
function pin(){const g=new T.Group(),s=own({color:lin('#dfe6f2'),roughness:.3,metalness:.4,emissive:lin('#8fa8d0'),emissiveIntensity:.25}),b=own({color:lin('#5b93ee'),roughness:.6,emissive:lin('#2c57a8'),emissiveIntensity:.9}),y=own({color:lin('#ffd65a'),roughness:.6,emissive:lin('#a87414'),emissiveIntensity:.5}),r=new T.Mesh(new T.CylinderGeometry(.008,.008,.17,8),s);r.rotation.z=1.2;g.add(r);for(let i=0;i<5;i++){const a=i/5*TAU,p=new T.Mesh(new T.SphereGeometry(.022,10,8),b);p.scale.z=.45;p.position.set(Math.sin(a)*.03,Math.cos(a)*.03,.012);g.add(p)}const c=new T.Mesh(new T.SphereGeometry(.015,10,8),y);c.position.z=.02;g.add(c);return g}

/* ---------- getting ready ---------- */
async function setup(e){css();F=window.nkFall;const K=window.nkRock,Q=F.kit,{G}=e,me=G.me.o;const old=()=>H.cur()!==e;
 await Promise.all([K.load(G.q||0).then(ok=>{if(!ok)throw new Error('no stone')}),F.cloth(),window.nkDrake.load(H.ver||'')]);if(old())return;
 const sc=new T.Scene(),g=new T.Group();sc.add(g);e.o=g;e.sc=sc;sc.fog=new T.Fog(new T.Color(.036,.060,.105),24,230);
 e.back={p:me.position.clone(),ry:me.rotation.y,yaw:G.yaw,fov:G.cam.fov,vis:me.visible,sc:me.scale.x,par:me.parent};
 e.sky=Q.sky();e.sky.position.z=END;g.add(e.sky);e.mist=Q.mist(-17);e.mist.position.z=END;g.add(e.mist);Q.build(g,G.q||0);
 e.hemi=new T.HemisphereLight(new T.Color(.20,.29,.48),new T.Color(.030,.034,.050),1.3);sc.add(e.hemi);const sun=e.sun=new T.DirectionalLight(new T.Color(.62,.76,1.),2.1);sun.castShadow=true;const z=(G.q||0)>1?1024:2048;sun.shadow.mapSize.set(z,z);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:150});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sun.target.position.set(0,0,END+3);sun.position.copy(sun.target.position).add(V(...Q.MOON).normalize().multiplyScalar(70));sun.position.x+=26;sc.add(sun,sun.target);
 e.lan=H.lanterns(V(0,-4,END-60),V(0,0,-1),()=>-3);e.lan.L.forEach((l,i)=>{if(l.z>END-10)l.z=END-14-rnd(i,3)*60;l.y=2+rnd(i,5)*24});e.lan.o.visible=false;g.add(e.lan.o);
 e.my=H.mine(H.you());e.my.o.scale.setScalar(.6);g.add(e.my.o);e.ml=new T.PointLight('#ffb45a',0,18,1.5);g.add(e.ml);e.warm=new T.PointLight('#ff9a4a',0,30,1.3);e.warm.position.set(0,3,END+6.4);g.add(e.warm);e.cold=new T.PointLight('#9cc4ff',0,14,1.4);g.add(e.cold);e.ringO=Q.ringO();g.add(e.ringO);
 e.z=F.shade();g.add(e.z.o);e.zp=V();e.dust=Q.dust(260,34,'#8fa6cf',.05);g.add(e.dust);e.spark=Q.dust(170,18,'#ff9a45',.045);g.add(e.spark);e.w3=V();e.w4=V();
 const D=e.big=window.nkDrake.make();D.o.scale.setScalar(.8);g.add(D.o);e.hw=V(0,3,END);const y=e.kid=F.small();g.add(y.o);e.kh=V(SMALL[0],1,END+SMALL[1]);
 G.me.name='';F.dress(e,G.me);e.who={};const rg=await Promise.all(['elder','nezab','j_post',...FOLK.map(f=>f[1])].map(k=>X.rig(k)));if(old())return;const [bo,gi,tm,...fk]=rg;
 for(const r of rg){r.hd=H.headOf(r.o);X.play(r,'idle')}F.dress(e,bo,null);fk.forEach(r=>{try{F.dress(e,r)}catch(q){console.warn(q)}});e.who.o=bo;e.who.t=tm;FOLK.forEach((f,i)=>{e.who[f[0]]=fk[i]});e.bo=bo;e.gi=gi;e.tm=tm;e.fk=fk;rg.forEach(r=>g.add(r.o));
 /* the girl: small, barefoot, one long braid */
 gi.o.scale.multiplyScalar(.7);gi.o.updateMatrixWorld(true);const bd=H.braid(),pn=e.pin=pin(),hp=gi.hd.getWorldPosition(V()),add=(o,x,y,z)=>{o.position.set(hp.x+x,hp.y+y,hp.z+z);g.add(o);o.updateMatrixWorld(true);gi.hd.attach(o)};/* the realistic girl has her own long dark hair and her own old dress */const real=!!gi.real;bd.scale.setScalar(.42);if(!real)add(bd,-.10,.02,-.10);add(pn,real?.10:.13,real?.12:.17,real?.07:.09);pn.visible=false;
 /* bright cloth and red hair would shine like a lamp up here: she gets a pale old dress and dark hair, and no wreath */
 e.tint=[];if(!real)for(const m of gi.hd.children)if(!m.isBone&&m!==bd&&m!==pn){const q=new T.Box3().setFromObject(m);if((q.min.y+q.max.y)/2-hp.y>.1*.7&&q.max.y-q.min.y<.2){e.tint.push([m]);m.visible=false}}
 if(real)gi.o.traverse(m=>{if(m.isMesh&&/real_/.test(m.name))for(const q of[].concat(m.material))if(!e.tint.some(x=>x[1]===q)){e.tint.push([null,q,q.color.clone(),q.emissive?.clone()]);q.color.multiplyScalar(/Skin/.test(m.name)?.5:.42)}});
 else gi.o.traverse(m=>{if(!m.isMesh||m===bd||pn.children.includes(m))return;for(const q of[].concat(m.material))if(q.color&&!e.tint.some(x=>x[1]===q)){e.tint.push([null,q,q.color.clone(),q.emissive?.clone()]);if(/^H_|Brows/.test(m.name))q.color.setRGB(.030,.017,.011);else if(/Skin|Eye|Lids|Brows/.test(m.name))q.color.multiplyScalar(.62);else{const v=q.color.r*.3+q.color.g*.5+q.color.b*.2;q.color.setRGB(v*.075,v*.17,v*.27);q.emissive?.multiplyScalar(.1)}}});
 gi.o.traverse(m=>{if(m.isMesh&&m.parent?.name==='hand_l'&&m.visible){e.tint.push([m]);m.visible=false}});tm.o.traverse(m=>{if(m.isMesh)for(const q of[].concat(m.material))if(q.color&&!e.tint.some(x=>x[1]===q)){e.tint.push([null,q,q.color.clone(),q.emissive?.clone()]);q.color.multiplyScalar(/Skin|Eye|skin/.test(m.name)?.7:.3)}});
 e.la=FOLK.map(()=>{const l=paper();g.add(l.o);return l});e.lit=0;e.when=[];e.lean=0;e.shk=0;
 const fl=[];for(let i=0;i<90;i++){const a=rnd(i,1)*TAU,r=.7+Math.sqrt(rnd(i,2))*7;fl.push({x:Math.sin(a)*r,y:.02,z:END+GIRL[1]+.4+Math.cos(a)*r*.9,s:.6+rnd(i,3)*.5})}e.fl=H.flowers(fl.filter(p=>p.z>END-4&&p.z<END+11&&Math.hypot(p.x,p.z-END-4)<8.2));g.add(e.fl.m);e.fl.m.visible=false;
 /* the table of the next year */
 e.fe=H.feast();e.fe.position.set(0,.02,END+3.2);g.add(e.fe);e.let=letter();e.let.position.set(.35,.86,END+3.12);g.add(e.let);const lm=new T.InstancedMesh(new T.BoxGeometry(.2,.012,.13),own({color:lin('#d9cda9'),roughness:.95}),60),O=new T.Object3D();for(let i=0;i<60;i++){O.position.set(2.45+(rnd(i,1)-.5)*.5,.84+(i%12)*.013,END+3.2+(rnd(i,2)-.5)*.42);O.rotation.y=rnd(i,3)*6;O.updateMatrix();lm.setMatrixAt(i,O.matrix)}lm.castShadow=true;e.mail=lm;g.add(lm);
 sc.add(me);const L=G.L;e.room=G.room={sc,cam:G.cam,ex:1.25,sat:1,tick(){}};X.ride();poses(e,0)}

/* ---------- who does what ---------- */
const hero=(e,x,z,ry,an)=>{const g=e.G.me,o=g.o;o.visible=true;o.position.set(x,0,z);o.rotation.set(0,ry,0);if(an&&g.name!==an){g.lock=0;X.play(g,an,{fade:.2})}};
const at=(r,x,z,ry)=>{r.o.position.set(x,.02,z);r.o.rotation.y=ry};
function poses(e,dt){const b=BEATS[Math.max(0,e.i)],id=b.id,i=Math.max(0,e.i),u=e.u,t=e.t,on=(...k)=>k.includes(id),ease=(a,b,k)=>a+(b-a)*(dt?Math.min(1,dt*k):1),my=e.my,mo=my.o,D=e.big,W=D.S,F0=END,after=i>=I('next'),free=i>I('wind')||id==='wind'&&u>3,tk=e.tx?.who==='d'&&e.tx.n<e.tx.t.length,big=i>=I('rise');
 e.d.querySelector('.laQ')&&!on('trial','word')&&e.d.querySelector('.laQ').remove();if(i)e.d.querySelector('.stP').classList.remove('on');if(e.h1&&!on('next','end')){e.h1.remove();e.h1=null}if(i>I('trial')&&e.lit<NEED){e.lit=NEED}if(i>=I('call')&&!e.sat1)e.sat1=1;
 const gx=GIRL[0],gz=F0+GIRL[1];
 /* the friends */
 e.fk.forEach((r,k)=>{const f=FOLK[k],up=id==='climb'?1-seg(u,.3+k*.35,3.6+k*.4):0;let x=f[2],z=F0+f[3];if(after){/* round the table, and three of them behind it */const S=[[-2.9,1.6],[-4.0,2.9],[2.25,4.6],[-1.7,1.8],[1.8,1.8],[-2.25,4.6],[3.1,1.7]][k];x=S[0];z=F0+S[1]}
  const away=up*4.2,ax=x+Math.sign(x||1)*away*.35,az=z+away*.55;r.o.visible=true;at(r,ax,az,after?Math.atan2(-x*.6,F0+3.2-z):up>.02&&up<1?Math.atan2(x-ax-.001,-(az-z)-.001):free?Math.atan2(gx-x,gz-z):Math.atan2(-1.5-x,F0-13-z));
  const an=up>.02&&up<.999?'walk':on('all','called','one')?'cheer':'idle';if(r.an!==an){r.an=an;X.play(r,an,{fade:.25})}r.mx.update(dt);
  const l=e.la[k],lk=k<e.lit?(e.when[k]!=null?seg(t-e.when[k],0,.8):1):0,dim=on('take','dark','know','walk','moon','call')?.0:id==='mine'?1-seg(u,3,5)*.6:1,ry=r.o.rotation.y,go=id==='fly'?seg(u,.2+k*.25,5):i>I('fly')?1:0;l.k=ease(l.k||0,Math.max(lk*dim,i>=I('rise')?1:0),4);l.o.position.set(ax+Math.sin(ry)*.42,.92+go*(9+k),az+Math.cos(ry)*.42-go*(12+k*2));l.o.rotation.y=ry;l.set(l.k,t);l.o.visible=go<.99});
 /* Боян */
 {let x=BO[0],z=F0+BO[1],ry=free?Math.atan2(gx-x,gz-z):Math.PI+.35,an='idle';if(i>=I('know2')&&!after){const k=id==='know2'?seg(u,.2,2.6):1;x=mix(BO[0],.85,k);z=F0+mix(BO[1],-.35,k);ry=Math.atan2(gx-x,gz-z);an=k<.98?'walk':'idle'}if(after){x=.75;z=F0+4.5;ry=Math.PI+.2}at(e.bo,x,z,ry);if(e.bo.an!==an){e.bo.an=an;X.play(e.bo,an,{fade:.25})}e.bo.mx.update(dt)}
 e.tm.o.visible=after;if(after){at(e.tm,3.7,F0+3.2,-Math.PI/2);e.tm.mx.update(dt)}
 /* the player */
 {let x=ME[0],z=F0+ME[1],ry=Math.PI;if(on('here'))ry=Math.PI-.5;if(on('call','name'))ry=Math.atan2(SMALL[0]-x,SMALL[1]-ME[1]);if(free)ry=Math.atan2(gx-x,gz-z);if(i>=I('pin')&&!after){x=-.95;z=F0-.9;ry=Math.atan2(gx-x,gz-z)}if(after){x=0;z=F0+1.9;ry=-.2}hero(e,x,z,ry,on('fly','one')?'cheer':'idle')}
 /* the small dragon, and the great one that comes back */
 e.kid.o.visible=!big||id==='rise'&&u<.25;if(e.kid.o.visible){const k=e.kid,s=k.S;Object.assign(s,{fold:1,low:.35,neck:on('dark')?-.4:.15,turn:0,look:on('loom','want')?.25:0,tilt:id==='know'?.22:id==='walk'?-.18:0,shut:id==='dark'?1:Math.sin(t*.9)>.985?1:0,heat:on('moon','call','name')?.7:.06,jaw:tk?.06+.13*Math.abs(Math.sin(t*10)):.01,tail:.6});const lk=i>=I('hey')&&i!==I('test')&&i<I('lit')&&id!=='trial'||i>=I('know');k.ry=ease(k.ry??Math.PI,lk?Math.atan2(ME[0]-SMALL[0],ME[1]-SMALL[1]):Math.PI,3);k.o.position.set(SMALL[0],0,F0+SMALL[1]);k.o.rotation.y=k.ry;k.o.updateMatrixWorld(true);k.tick(dt,t,3);k.o.updateMatrixWorld(true);k.head(e.kh)}
 D.o.visible=big&&!(id==='rise'&&u<.12);if(D.o.visible){const r=id==='rise',k=r?seg(u,0,1.1):1;let x=mix(SMALL[0],2.4,k),z=F0+mix(SMALL[1],1.2,k),ry=Math.PI;if(i>I('all')||id==='wind'){const m=id==='wind'?seg(u,.4,2.6):1;x=mix(2.4,4.8,m);z=F0+mix(1.2,2.2,m);ry=Math.PI+mix(0,.75,m)}if(after){x=-6.3;z=F0+5.2;ry=1.45}
  Object.assign(W,{fold:r?.15*(1-seg(u,3.4,5)):id==='all'?.35:1,flap:r?.35:0,fly:0,low:r?mix(.9,-.05,seg(u,0,1.3)):after?.95:.4,pitch:r?-.35*seg(u,.2,1.2):0,neck:r?.45:after?.05:-.2,look:r?.15:0,turn:after?-.12:0,tilt:id==='every'?.14:0,hurt:0,shut:after&&Math.sin(t*.7)>.985?1:0,tail:0,heat:r?mix(3,1.2,seg(u,.4,3)):after?.8:.6,jaw:tk?.1+.2*Math.abs(Math.sin(t*9)):r?.5*seg(u,.3,1):.015});D.o.scale.setScalar(.8*(r?mix(.45,1,seg(u,0,.9)):1));D.o.position.set(x,0,z);D.o.rotation.set(0,ry,0);D.o.updateMatrixWorld(true);D.tick(dt,t,r?8:3);D.o.updateMatrixWorld(true);D.head(e.hw)}
 /* the lantern with the player's name: one letter, then none, then all of them */
 {const n=my.n,p=e.G.me.o.position,ry=e.G.me.o.rotation.y,hk=id==='call'?cl(e.hk||0):0;my.hot=i<I('call')?1:0;let k=1,l=.75;if(id==='take'){k=1-seg(u,1.4,4.2);l=.7*(1-seg(u,1.8,4.6))}else if(i>I('take')&&i<I('call'))k=l=0;else if(id==='call'){k=hk*n;l=hk}else if(i>I('call')){k=n;l=1}
  my.show(k);const q=Math.ceil(k);if(q!==e.lv){if(e.lv!=null&&on('take','call'))snd(q<e.lv?'puff':'chime');e.lv=q}my.lit=l;const go=id==='fly'?seg(u,.1,5):i>I('fly')?1:0;mo.visible=go<.99&&!on('know','walk','moon','name');const f=on('call')?.62:.5;if(i>I('all')&&!after){/* it stands on the stones while everybody looks at her */mo.position.set(-1.9,.02,F0+2.7);mo.rotation.y=2.6}else{mo.position.set(p.x+Math.sin(ry)*f,1.0+go*11,p.z+Math.cos(ry)*f-go*14);mo.rotation.y=ry}my.tick(t);if(my.hot){const v=l;my.paper.color.setRGB(.11,.085,.075);my.paper.emissive.setRGB(.20*v,.055*v,.012*v);mo.children[1].material.color.setScalar(1.1+v*.9)}else{my.paper.color.multiplyScalar(mix(.05,.45,l));mo.children[1].material.color.setScalar(1)}e.ml.position.copy(mo.position).y+=.45;e.ml.intensity=l*(i>=I('call')?1.7:1.25)}
 /* Забравата: a mountain over the edge, and at the end only a cloak with somebody small in it */
 {const z=e.z,Z=e.zp,k=id==='wind'?seg(u,.2,3.4):0,far=id==='lit'?seg(u,.2,2)*7:id==='rise'||id==='all'?mix(4,9,seg(id==='all'?2:u,0,2)):0;e.lean=Math.max(0,e.lean-(dt||0)*.45);const lean=on('trial')?e.lean*2.6-(e.lit/NEED)*3:0;
  Z.set(-1.5,mix(-32,-9.5,i<I('loom')?0:id==='loom'?seg(u,0,3.8):1)-far*.35,F0-13.5-far+lean+(on('mine','take')?seg(u,0,3)*2.6:0));const s=mix(7,.62,k);if(k>0){Z.lerp(V(gx,.12,gz-.02),k)}z.o.visible=i>=I('loom')&&i<=I('wind')&&!(id==='wind'&&u>6.4);z.eye=k>.5?0:1;
  if(z.o.visible){z.reach=ease(z.reach,id==='want'||id==='stay'?.5:on('mine','take')?1:on('dark','know','walk','moon','call')?.55:on('trial')?.25+e.lean*.5:0,4);z.both=ease(z.both,on('lit','rise','all')?.9:0,4);z.U.go.value=ease(z.U.go.value,id==='wind'?.8:0,2);z.U.dis.value=id==='wind'?seg(u,3.2,6.2):0;z.o.scale.setScalar(s);z.o.position.copy(Z);z.o.rotation.y=.09*(1-k);z.U.hot.value=(e.ml.intensity+e.warm.intensity)*.14*(1-k);z.U.hp.value.copy(e.ml.position);z.tick(dt,t)}}
 /* the girl who was in it */
 e.gi.o.visible=after||i>I('wind')||id==='wind'&&u>3;if(e.gi.o.visible){if(after)at(e.gi,-.75,F0+4.5,Math.PI-.25);else{const h=i>=I('old')?1:0;at(e.gi,gx,gz,ease(e.gi.o.rotation.y||0,h?Math.atan2(.85-gx,-.35-GIRL[1]):.12,2))}const an=on('one')?'cheer':'idle';if(e.gi.an!==an){e.gi.an=an;X.play(e.gi,an,{fade:.25})}e.gi.mx.update(dt);if(on('no','know2'))e.gi.hd.rotation.x+=.22;e.pin.visible=i>=I('fits')}
 e.cold.position.set(gx+.4,2.1,gz+1.2);e.cold.intensity=ease(e.cold.intensity,after?0:free?.6:0,2);
 e.fl.m.visible=i>=I('called');if(e.fl.m.visible){const k=id==='called'?seg(u,.4,4)*.55:id==='bloom'?mix(.55,1,seg(u,0,3)):1;if(k!==e.fk0){e.fk0=k;e.fl.set(k)}}
 e.fe.visible=e.mail.visible=after;e.let.visible=i>=I('last');
 /* light and air */
 const all=e.la.reduce((s,l)=>s+l.k,0)/NEED;e.warm.intensity=after?.75:all*(i>=I('rise')?1.35:1);e.warm.position.set(0,after?3.3:3,F0+(after?3.4:6.2));e.hemi.intensity=ease(e.hemi.intensity,after?1.75:on('take','dark','know','walk','moon','call')?1.3:1.3,2);
 e.ringO.visible=on('lit','rise','called')&&u<2.6;if(e.ringO.visible){e.ringO.position.set(on('called')?gx:0,1.2,on('called')?gz:F0+4);e.ringO.scale.setScalar(1+u*u*7+u*5);e.ringO.material.uniforms.o.value=1.2*(1-seg(u,.6,2.6))}
 e.room.sat=ease(e.room.sat,on('take')?mix(.85,.12,seg(u,1.5,4.5)):on('dark','know','walk','moon')?.12:id==='call'?mix(.12,.8,cl(e.hk||0)):i>=I('called')?1.1:i>=I('name')?1:.85,2.2);
 e.sky.userData.u.t.value=t;const gv=e.sky.userData.u.g;gv.value=ease(gv.value,after?0:i>=I('called')?.15:on('take','dark','know','walk','moon','call')?.85:.5,.8);e.mist.userData.u.t.value=t;e.lan.o.visible=after;if(after)e.lan.tick(dt,t,1);
 e.w3.x+=dt*.5;e.w3.y+=dt*.12;e.w4.y+=dt*.9;e.w4.x+=dt*.3;const h=X.root().clientHeight*(e.G.R.getPixelRatio?.()||1);e.dust.material.uniforms.v.value.copy(e.w3);e.dust.material.uniforms.h.value=e.spark.material.uniforms.h.value=h;e.spark.material.uniforms.v.value.copy(e.w4);e.spark.material.uniforms.o.value=after?.9:all*(id==='rise'?1.8:.8);e.dust.material.uniforms.e.value.copy(e.P);e.spark.material.uniforms.e.value.copy(e.P);
 for(const x of e.dressed||[]){x.c.U.t.value=t;x.c.U.w.value=ease(x.c.U.w.value,on('lit','rise','wind')?1.2:.35,2)}
 e.shk=Math.max(0,e.shk-dt*.55)}
function cam(e,b,u){if(!X.calm()&&e.shk>0){const s=e.shk*.14;e.P.x+=Math.sin(e.t*47)*s;e.P.y+=Math.sin(e.t*53+1)*s;e.K.y+=Math.sin(e.t*41)*s*.8}}
function close(e){e.d.querySelector('.laQ')?.remove();const G=e.G;if(e.room&&G.room===e.room)G.room=null;const me=G.me?.o;F?.undress(e);for(const [m,q,c,g]of e.tint||[]){if(m)m.visible=true;else{q.color.copy(c);if(g)q.emissive.copy(g)}}if(e.back&&me){(e.back.par||G.scene).add(me);me.rotation.set(0,e.back.ry,0);me.visible=e.back.vis!==false}if(e.sc){e.sc.traverse(o=>{if(o.isLight)o.shadow?.map?.dispose?.();o.geometry?.dispose?.();for(const m of[].concat(o.material||[]))m.dispose?.();o.skeleton?.dispose?.()});window.nkDrake.free()}}
const scene={own:1,air:1,place:'Хълмът на фенерите',get beats(){return BEATS},setup,poses,cam,close,
 /* the first time the battle has to be played; from the book it can be left at any moment */
 must:()=>!(window.nkSlot?.(X.g2())||X.g2()).tale?.fin,
 black:(e,b)=>{const u=e.u;return b.id==='climb'?1-seg(u,.1,1.8):b.id==='fits'?seg(u,4,4.7):b.id==='next'||b.id==='end'?1:b.id==='feast'?1-seg(u,.1,1.5):b.id==='not'?seg(u,5,5.9):0},
 light(e,b,P){P.grey=null},
 tune(){const i=I(BEATS[H.cur()?.i]?.id);return i<I('loom')?'still':i<I('trial')?'dread':i<I('mine')?'stand':i<I('take')?'dread':i<I('call')?'grey':i<I('wind')?'stand':i<I('called')?'lost':'lantern'}};
/* Незабравка at home in the village after the story: the same girl by daylight, with her pin. Her materials are her own */
function atHome(r){const o=r.o,hd=H.headOf(o),real=!!r.real;o.scale.multiplyScalar(.7);o.updateMatrixWorld(true);const hp=hd.getWorldPosition(V()),bd=H.braid(),pn=pin(),add=(m,x,y,z)=>{m.position.set(hp.x+x,hp.y+y,hp.z+z);m.updateMatrixWorld(true);hd.attach(m)};
 if(!real)for(const m of hd.children)if(!m.isBone){const q=new T.Box3().setFromObject(m);if((q.min.y+q.max.y)/2-hp.y>.1*.7&&q.max.y-q.min.y<.2)m.visible=false}
 if(!real)o.traverse(m=>{if(!m.isMesh)return;if(m.parent?.name==='hand_l')m.visible=false;const f=q=>{if(!q.color)return q;const c=q.clone();c.onBeforeCompile=q.onBeforeCompile;c.customProgramCacheKey=q.customProgramCacheKey;if(/^H_|Brows/.test(m.name))c.color.setRGB(.030,.017,.011);else if(!/Skin|Eye|Lids/.test(m.name)){const v=c.color.r*.3+c.color.g*.5+c.color.b*.2;c.color.setRGB(v*.16,v*.34,v*.62)}return c};m.material=Array.isArray(m.material)?m.material.map(f):f(m.material)});
 bd.scale.setScalar(.42);if(!real)add(bd,-.10,.02,-.10);add(pn,real?.10:.13,real?.12:.17,real?.07:.09)}
window.nkLast={atHome,init(t,x,h){T=t;X=x;H=h;return scene},_i:I};
})();
