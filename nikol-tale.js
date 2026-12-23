/* Game 2: the thread of the story. It knows where the player is in the story, gives the next step its reason,
   lets Искрица fly along and speak, and holds the words of the people for each chapter. The filmed scenes are in nikol-story.js.
   Saved in g2.tale: old = knew lessons before the story, rv = their short review is done, wave = the first light was seen,
   p = who remembered already, pin = the hairpin was found, ch = chapters finished, d = last day played,
   c2 = the steps of chapter 2 (see below). window.nkTale */
(()=>{'use strict';
let T,X,F=null,B=null,Q=[],last=0,wait=0,seen=null,cool=0,day=0;
const g=()=>X.g2(),on=()=>!!g().st&&!!g().intro;
/* made when it is first needed, so players from before the story get it too */
const t=()=>{const G=g();if(!G.tale){G.tale={old:X.mastered()>=1?1:0,p:{}};X.save()}return G.tale};
const act=()=>on()&&!(t().ch>=1),ready=()=>{const s=t();return s.old?!!s.rv:X.mastered()>=1};
const WHO=['shop','arena','forge'],NAME={shop:['Ива','Ива е забравила всичко'],arena:['Груди','Груди пак държи меча си'],forge:['Митко','Митко намери нещо старо']};
const PIN='<svg viewBox="0 0 64 64" width="52" height="52" role="img" aria-label="Сребърна фиба със синьо цвете"><path d="M8 50 44 20" stroke="#8d97a8" stroke-width="6" stroke-linecap="round"/><path d="M9 48 43 19.500" stroke="#eef3fa" stroke-width="2.400" stroke-linecap="round"/><g transform="translate(45 19)"><g fill="#5b93ee" stroke="#2c57a8" stroke-width="1.300"><circle cy="-8.500" r="6"/><circle cx="8.100" cy="-2.600" r="6"/><circle cx="5" cy="6.900" r="6"/><circle cx="-5" cy="6.900" r="6"/><circle cx="-8.100" cy="-2.600" r="6"/></g><circle r="4.200" fill="#ffd65a" stroke="#a87414" stroke-width="1.200"/></g></svg>';

/* ---------- the next step ---------- */
function goal(){if(act2())return goal2();if(!act())return null;const s=t(),hub=(txt,why,key)=>({txt,why,land:'hub',kind:'npc',key});
 if(!s.wave){if(!ready())return s.old?hub('Отговори на 5 въпроса с Майстор Боян','Сивото покри селото','boyan'):null;return hub('Върни се в селото при Искрица','Руната ти свети','boyan')}
 const w=WHO.find(k=>!s.p[k]);if(w)return hub(`Поговори с ${NAME[w][0]} (${WHO.filter(k=>s.p[k]).length}/3)`,NAME[w][1],w);
 return hub('Покажи фибата на Майстор Боян','Отзад пише „От Боян“','boyan')}
/* the reason above an ordinary lesson */
function why(o){if(!on()||!o||o.why)return o;if(o.kind==='shrine'&&!/^📅/.test(o.hint||''))o.why=act2()&&o.land==='geo'?'Парче от картата на Лора':act()&&!t().wave?'За да те познае Искрица':`Върни цветовете: ${X.land(o.land)?.n||''}`;else if(o.kind==='rev')o.why='За да не избледнее наученото';return o}

/* ---------- people ---------- */
const BOY='Майстор Боян';
function boyan(){if(!act())return false;const s=t();
 if(!s.wave){if(ready())return false;if(!s.old){X.talk('🛡️',BOY,['Прочети първия свитък и победи пазителя му. Щом вземеш руната, ще видиш чудо.'],()=>X.goal());return true}
  X.talk('🛡️',BOY,['Сивото покри селото, но ти вече знаеш много.','Пет верни отговора от твоите уроци, и ще видиш какво става с него.'],null,[['✨ Готово, питай!',review],['Не сега']]);return true}
 if(!WHO.every(k=>s.p[k])){X.talk('🛡️',BOY,['Хората си спомнят! Поговори с тях. Когато някой те попита, споменът се връща по-бързо.'],()=>X.goal());return true}
 X.talk(PIN,'Ти',['Бояне, Митко намери тази фиба. На нея пише „От Боян“.'],()=>{const n=X.npc('boyan');X.talk('🛡️',BOY,['Сигурно е друг Боян.','Хайде, чака ни път.'],()=>finish());if(n)n.g.o.rotation.y+=1.5/* he looks away */});return true}
function review(){const pool=X.known();let i=0;X.quiz({ico:'✨',t:'Светлина за селото',p:'Пет верни отговора прогонват сивото',c:'#e0a437',need:5,win:'Върни цветовете',next:()=>pool.length?pool[i++%pool.length]:null,done:ok=>{if(!ok)return X.goal();const s=t();s.rv=1;X.gain(10,20);X.save();X.goal();cool=.6}})}
function finish(){const s=t(),G=g();s.ch=1;s.pin=1;if((G.ch||0)<2){G.ch=2;G.chSeen=3}X.save();X.gain(30,70);X.snd('win');X.title('📜 Глава 1: Първата светлина','Завършена · +70 🪙');X.goal();
 say('Видя ли? Той погледна настрани.',4200);say('Имаме време за игра! А когато искаш да продължим, златният лъч ни чака.',9000)}
/* returns true when the story has something new for this person */
function person(n){if(act2())return person2(n);if(!act()||!t().wave)return false;if(B&&WHO.includes(n.act)){B.el.remove();B=null}/* the hint did its work */const s=t(),k=n.act;if(!WHO.includes(k)||s.p[k])return false;if(k==='forge'&&!(s.p.shop&&s.p.arena))return false;
 const L={shop:['Сетих се! Продавам отвари!','Цяла сутрин гледах тези шишенца и се чудех за какво са. Благодаря ти!'],arena:['Ръцете ми пак знаят какво да правят!','Грешката не е рана. Грешката е тренировка.'],forge:['Огънят пак гори, и чукът пак е мой!','В чекмеджето на дядо ми намерих поръчка: сребърна фиба със синьо цвете. Платена е, но никой не я е взел.','Отзад пише: „От Боян“.']}[k];
 X.talk(n.ico,n.nm,L,()=>{s.p[k]=1;if(k==='forge'){s.pin=1;X.snd('coin');X.toast(`<div style="display:flex;gap:10px;align-items:center;justify-content:center">${PIN}<span>Взе сребърната фиба</span></div>`,3600)}X.gain(5,10);X.save();X.goal()});return true}
const sky=()=>{const s=on()&&t();if(!s||s.sky||!s.wave)return null;s.sky=1;X.save();return 'Сивото искаше да закрие и небето. Не му дадох! Аз държа небето, а ти върни земята.'};

/* ---------- chapter 2: the light on the shore ----------
   c2: v = met Вълчо, l = met Лора, rv = the review is done (for players who knew every lesson here), d0 = caves won before the chapter,
   ln = lessons whose sentence was said, a = the first piece of the name, sh = Лора saw it, b = the Shadow fell */
const SEA='geo',CAVE='d_geo',VAL='Капитан Вълчо',LORA='Картографката Лора',NEVA='Геоложката Нева',GREY='Забравата',DARK='Сянката';
const VOICED=['Искрица',VAL,LORA,NEVA,GREY];
const act2=()=>on()&&t().ch===1,c2=()=>t().c2||(t().c2={ln:{}});
const LINE={g14:[VAL,'Земята се върти на изток, затова Слънцето изгрява оттам! Вече знам накъде гледам.'],g15:[NEVA,'Под кората тук е кухо. Чуваш ли? Има пещера!'],g16:[LORA,'Полуостров! Вода от три страни. Нарисувах го, преди да се сетя откъде го знам.'],g20:[LORA,'Фарът е на хълма. Оттам светлината стига най-далече.']};
const HOUSE='Оцветих картата по височина. На хълма има още една къща, а до нея нищо не пише. Кой е живял там?';
const PIECE='<svg viewBox="0 0 64 64" width="52" height="52" role="img" aria-label="Буквата а, парче от име"><path d="M12 10 46 6l8 14-3 34-20 5-23-8z" fill="#17325f" stroke="#7db4ff" stroke-width="2.500" stroke-linejoin="round"/><text x="31" y="43" text-anchor="middle" font-family="Philosopher,Georgia,serif" font-weight="700" font-size="34" fill="#eaf3ff">-а</text></svg>';
/* where the player is in the chapter; every step can also be done early */
function step2(){const s=c2();if(!s.v)return 'v';if(!s.l)return 'l';if(X.left(SEA))return 'les';if(s.old&&!s.rv)return 'rv';if(!s.a)return 'cave';if(!s.sh)return 'show';return s.b?'end':'boss'}
function goal2(){const at=(txt,why,kind,key,nm)=>({txt,why,land:SEA,kind,key,nm});switch(step2()){
 case 'v':return at('Поговори с Капитан Вълчо','Корабът се връща тук','npc','quest',VAL);
 case 'l':return at('Намери картографката Лора','За кого свети фарът?','npc','folk',LORA);
 case 'les':{if(X.due())return null;const l=X.left(SEA);return at(`Вземи руна ${l.no}: „${l.n}“`,'Парче от картата на Лора','shrine',l.k)}
 case 'rv':return at('Отговори на 5 въпроса с Лора','Картата е празна','npc','folk',LORA);
 case 'cave':return at('Влез в Морската пещера','Под кората е кухо','cave',CAVE);
 case 'show':return at('Покажи буквата на Лора','Кой губи буква от име?','npc','folk',LORA);
 case 'boss':return at('Победи Сянката при фара','Тя спира светлината','boss');
 default:return at('Върни се на брега при фара','Лампата свети','boss')}}
function person2(n){const s=c2(),k=step2();if(X.view().L.id!==SEA)return false;const cap=n.act==='quest',lo=n.nm===LORA,ok=()=>{X.gain(5,10);X.save();X.goal()};
 if(cap&&!s.v){X.talk(n.ico,n.nm,['Ахой! Цяла нощ плавам и все се връщам тук.','Имам дом, сигурен съм. Само не помня на кой бряг.'],()=>{s.v=1;s.d0=(g().dngAll||{})[CAVE]||0;for(const q in LINE)if(X.has(q))s.ln[q]=1;s.old=X.left(SEA)?0:1;ok();say('Ако не тръгнеш, няма да се изгубиш. Остани на пристана.',6200,GREY)});return true}
 if(!lo||!s.v)return false;
 if(!s.l){X.talk(n.ico,n.nm,['Всяка вечер паля лампата на фара. За кого? Не помня.','Но ръцете ми помнят, че трябва.',s.old?'Ти вече познаваш тази земя. Помогни ми да нарисувам картата!':'Картата ми е празна. Всяка руна тук връща по едно парче от нея.'],()=>{s.l=1;ok();if(s.old)review2()});return true}
 if(k==='rv'){X.talk(n.ico,n.nm,['Пет верни отговора, и картата ще се върне.'],null,[['🗺️ Готово, питай!',review2],['Не сега']]);return true}
 if(k==='show'){X.talk(PIECE,'Ти',['Лора, намерих това в Морската пещера.'],()=>X.talk(n.ico,n.nm,['Това е окончание. Така завършват Лора, Ива, Нева...','Някой е изгубил името си.'],()=>{s.sh=1;ok();say('Име без човек или човек без име? И двете са тъжни.',5200)}));return true}
 return false}
function review2(){const pool=X.known(SEA);let i=0;X.quiz({ico:'🗺️',t:'Картата на Лора',p:'Пет верни отговора връщат картата',c:'#3f8fd0',need:5,win:'Нарисувай картата',next:()=>pool.length?pool[i++%pool.length]:null,done:ok=>{if(!ok)return X.goal();const s=c2();s.rv=1;X.gain(10,20);X.save();X.goal();say(HOUSE,7200,LORA);say(LINE.g15[1],5200,NEVA)}})}
/* after a new rune the people of this land say what it gave back to them; true when somebody spoke */
function rune2(){if(!act2()||!c2().v)return false;const s=c2(),k=Object.keys(LINE).find(k=>X.has(k)&&!s.ln[k]);if(!k)return false;s.ln[k]=1;X.save();say(LINE[k][1],6400,LINE[k][0]);if(!X.left(SEA))say(HOUSE,7200,LORA);return true}
function tick2(){const G=X.view(),s=c2(),L=G.L,k=step2(),won=(g().dngAll||{})[CAVE]||0;X.follow();
 /* the first piece: from the chest of the sea cave, also when the cave was won earlier */
 if(s.v&&!s.a&&(won>(s.d0||0)||k==='cave'&&won>0)){s.a=1;X.gain(10,20);X.save();X.snd('coin');X.toast(`<div style="display:flex;gap:10px;align-items:center;justify-content:center">${PIECE}<span>Парче от име!<br><small>От съкровището на Морската пещера</small></span></div>`,4200);say('Само една буква? Голямо съкровище, няма що!',4800);X.goal();return}
 if(L.id!==SEA)return;
 if(k==='boss'){if(!L.boss)X.boss();else if(!L.said2){const p=G.me.o.position,q=L.boss.g.o.position;if(Math.hypot(p.x-q.x,p.z-q.z)<26){L.said2=1;hush();say('Няма карти. Няма пътища. Стой.',4600,DARK)}}}
 if(k==='end'){hush();X.film('shore',()=>{t().ch=2;X.save();if(X.view()!==G)return;X.gain(40,100);X.snd('win');X.title('📜 Глава 2: Светлината на брега','Завършена · +100 🪙');X.goal();cool=1;say('Някой е живял до Боян. А на картата го няма.',5200)})}}

/* ---------- Искрица flies along ---------- */
const flies=()=>on()&&!!t().wave;
const away=()=>{const G=X.view();return !G?.L||!!G.battleCam||!!G.room||X.away()};
async function call(){if(F||call.w)return;call.w=1;try{const r=await X.rig('cr_dragon:#ff9a5a');const G=X.view();if(!G)return;r.fly=true;r.mv=true;r.o.scale.setScalar(.3);r.o.traverse(o=>{if(o.isMesh)o.castShadow=false});G.scene.add(r.o);F={r,G,p:null,ry:0,joy:0}}finally{call.w=0}}
/* her nest is empty now: she is with the player */
function nest(L){if(L.id!=='hub'||!flies())return;const i=L.npcs.findIndex(n=>n.act==='dragon');if(i<0)return;const n=L.npcs[i];L.npcs.splice(i,1);n.g.o.visible=false;n.g.o.parent?.remove(n.g.o);n.lb?.parent?.remove(n.lb);const c=L.col.findIndex(c=>Math.hypot(c.x-n.x,c.z-n.z)<.5);if(c>=0)L.col.splice(c,1)}
function fly(dt){const G=X.view();if(F&&F.G!==G)F=null;if(!flies())return;if(!F){call();return}const o=F.r.o,off=away()||X.scene();o.visible=!off;if(off){F.p=null;return}
 const me=G.me.o,p=me.position,f=me.rotation.y,q=G.t,s=G.mountO?2.6:1.55,w=new T.Vector3(p.x+Math.cos(f)*s+Math.sin(f)*.35,0,p.z-Math.sin(f)*s+Math.cos(f)*.35);/* next to somebody you talk to, she waits on your other side */
 const nr=G.L.npcs.find(n=>Math.hypot(n.x-p.x,n.z-p.z)<4.2);if(nr){const a=Math.atan2(p.x-nr.x,p.z-nr.z)+.7;w.x=p.x+Math.sin(a)*s;w.z=p.z+Math.cos(a)*s}
 w.y=Math.max(p.y,G.L.H(w.x,w.z))+1.35+Math.sin(q*1.7)*.14;
 if(!F.p||F.p.distanceTo(w)>22)F.p=w.clone();const v=w.clone().sub(F.p),d=v.length();F.p.addScaledVector(v,1-Math.exp(-dt*(d>4?6:3.2)));o.position.copy(F.p);if(F.joy>0){F.joy-=dt;o.position.y+=Math.abs(Math.sin(F.joy*7))*.35}
 const talk=B&&B.who,ry=talk?Math.atan2(G.cam.position.x-F.p.x,G.cam.position.z-F.p.z):d>.7?Math.atan2(v.x,v.z):f;F.ry+=Math.atan2(Math.sin(ry-F.ry),Math.cos(ry-F.ry))*Math.min(1,dt*6);o.rotation.y=F.ry;F.r.mx.update(dt)}

/* ---------- a small bubble: she speaks while you keep playing ---------- */
function say(x,ms=5200,who='Искрица'){Q.push({x,ms,who})}
/* what was waiting is old news now */
function hush(){Q=[];if(B){B.el.remove();B=null}wait=.2}
function bubble(dt){const G=X.view();if(B){/* a notice of the game goes first; the words wait under it */const h=!!G?.root.querySelector('.gToast');B.el.style.visibility=h?'hidden':'';if(!h)B.t-=dt;if(B.t<=0||away()||X.scene()){B.el.remove();B=null;wait=1.2}return}wait-=dt;if(!Q.length||wait>0||G.busy||away()||X.scene()||G.root.querySelector('.gToast'))return;const b=Q.shift(),el=document.createElement('div');el.className='tlB'+(b.who==='Искрица'?'':' tlN');el.setAttribute('role','status');el.innerHTML='<b></b><span></span>';el.firstChild.textContent=b.who;el.lastChild.textContent=b.x;G.root.append(el);B={el,t:b.ms/1000,who:b.who==='Искрица'};if(B.who){if(F)F.joy=.9;X.snd('chirp')}if(VOICED.includes(b.who))X.voice(b.x,{who:b.who})}
const RUNE=['Още една светлина! Усещаш ли как сивото отстъпва?','Копче ли се казваш? Не? Добре, мисля още.','Знаех си! Тоест, не знаех, но сега знам. Благодарение на теб.','Ти питаш „защо“, и светът става по-ясен. Харесва ми!'];
/* one sentence for a player who comes back on another day */
function sofar(){const s=t();if(!s.wave)return ready()?'Забравата отнесе цветовете, но в ръцете ти вече свети руна.':'Забравата отнесе цветовете, а Искрица не те познава. Знанието ще върне светлината.';
 if(act2()&&s.c2?.v)return {v:'',l:'Капитан Вълчо не помни къде е домът му, а някой пали фара всяка вечер.',les:'Лора пали фара, но не помни за кого. Всяка руна връща парче от картата ѝ.',rv:'Лора пали фара, но не помни за кого. Картата ѝ е празна.',cave:'Картата на Лора се върна. А под брега Нева чу пещера.',show:'В Морската пещера имаше парче от име: „-а“. Лора ще знае какво е.',boss:'Сянката на Изгубените карти спира светлината на фара.',end:'Сянката падна и лампата на фара свети. Да видим за кого!'}[step2()];
 if(s.ch>=2)return 'Корабът се прибра. На старата карта пише „Боян и...“, а другото е изтрито.';
 if(s.ch>=1)return 'Селото свети и Искрица лети с теб. Другите земи още чакат цветовете си.';return s.pin?'Митко намери сребърна фиба с надпис „От Боян“. Време е да питаме Боян.':'Цветовете се върнаха, а Искрица гадае името ти. Хората в селото си спомнят.'}
function first(){const s=t(),d=X.today();if(s.d===d)return;const back=s.d;s.d=d;X.save();if(back)say(sofar(),7000,'📖 Досега');
 const k=X.test();if(k!=null&&s.wave)say(k<=1?`${k?'Утре':'Днес'} ти трябва това. Историята ще ни почака.`:'Скоро имаш контролно. Първо него, а историята ще ни почака!',5600)}
/* she still keeps a small present for every day */
function gift(L){const G=g(),d=X.today();if(L.id!=='hub'||!flies())return;G.drg=G.drg||{};if(G.drg.hub===d)return;G.drg.hub=d;X.gain(5,15);X.save();say('Пазех ти подарък за днес: 15 монети!',4200)}

/* ---------- before the first light the village is grey, except around the player ---------- */
function grey(){const G=X.view(),P=G.post;if(!P)return;const want=act()&&!t().wave&&G.L.id==='hub'&&!away();if(want){const p=G.me.o.position;P.grey=Object.assign(P.grey||{},{tale:1,x:0,z:0,y:G.L.H(0,0),r:1500,a:.8,kx:p.x,ky:p.y+1.2,kz:p.z,kr:4.5,sky:.75,all:.6})}else if(P.grey?.tale)P.grey=null}
function tick(dt){const G=X.view();if(!G?.L||!on()||X.scene())return;fly(dt);bubble(dt);grey();
 if(G.busy||away()){cool=Math.max(cool,.8);return}cool-=dt;if(cool>0)return;cool=.5;
 if(day!==G.L){day=G.L;first();gift(G.L);nest(G.L);cool=1;return}
 if(!t().wave&&ready()&&G.L.id==='hub'&&!G.root.querySelector('.gToast')){scene();return}
 const m=X.mastered();if(seen==null)seen=m;else if(m>seen){seen=m;if(!rune2()&&flies())say(RUNE[m%RUNE.length])}
 if(act2())tick2()}
function scene(){const G=X.view();X.film('light',()=>{const s=t(),q=g();s.wave=1;if((q.ch||0)<1){q.ch=1;q.chSeen=2}X.save();if(X.view()!==G)return;X.gain(20,40);X.lamps();nest(G.L);seen=X.mastered();X.goal();cool=1;say('Да видим кой още си спомня! Ива е ей там.',4600)})}

/* ---------- the story in the hero's book ---------- */
function book(){if(!on())return '';const s=t(),q=s.c2||{},film=(a,b)=>`<button type="button" class="gB s" data-film="${a}">🎬 ${b}</button>`,
  chap=(i,n)=>`<div><b>${s.ch>=i?'✅':'📜'} Глава ${i}: ${n}</b> · ${s.ch>=i?'Завършена':X.esc(goal()?.txt||(i===1?'Вземи първата си руна':'Преговори урока за днес'))}</div>`,find=(svg,b,p)=>`<div class="tlF">${svg}<div><b>${b}</b><br>${p}</div></div>`;
 return `<h4>📖 Досега</h4><p>${X.esc(sofar())}</p><div class="gLes">${chap(1,'Първата светлина')}${s.ch>=1?chap(2,'Светлината на брега'):''}</div>${s.pin||q.a?'<h4>Находки</h4>':''}${s.pin?find(PIN,'Сребърна фиба','Синьо цвете, а отзад: „От Боян“. Никой не я е взел.'):''}${q.a?find(PIECE,'Парче от име','От Морската пещера.'+(q.sh?' Лора каза, че е окончание.':'')):''}<h4>Гледай пак</h4><p class="tlR">${film('grey','Сивата вечер')} ${s.wave?film('light','Първата светлина'):''} ${s.ch>=2?film('shore','Светлината на брега'):''}</p>`}
const CSS=`#nkG .tlB{position:absolute;left:14px;top:92px;z-index:8;max-width:min(330px,calc(100% - 200px));padding:9px 14px 10px;border-radius:6px 18px 18px 18px;background:#fff6e0;color:#3a2212;border:2px solid #e08a4a;box-shadow:0 6px 18px #0006;font-size:16px;line-height:1.32;font-weight:600;pointer-events:none;animation:tlI .3s both}#nkG .tlB b{display:block;font-size:13px;color:#a8481a}#nkG .tlB.tlN{background:#1c1530ee;color:#fff2d6;border-color:#ffd65a}#nkG .tlB.tlN b{color:#ffd65a}
#nkG.inBat .tlB,#nkG.stIn .tlB,#nkG:has(.gOv) .tlB,#nkG:has(.gTalk) .tlB{display:none}@keyframes tlI{from{opacity:0;transform:translateY(-6px)}}@media (max-height:480px){#nkG .tlB{top:76px;font-size:14px;max-width:300px}}@media (prefers-reduced-motion:reduce){#nkG .tlB{animation:none}}
#nkG .tlF+.tlF{margin-top:8px}#nkG .tlF{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:14px;background:#0000000f}#nkG .tlF svg{flex:none}#nkG .tlR{display:flex;gap:8px;flex-wrap:wrap}#nkG .gTalk .pt svg{width:100%;height:100%}`;
window.nkTale={/* the Shadow comes back for players who beat it before the chapter */wants:id=>!!X&&id===SEA&&act2()&&step2()==='boss',beat(id){if(id===SEA&&act2()&&c2().v){c2().b=1;X.save()}},init(a,x){T=a;X=x;if(!document.getElementById('tlCss')){const s=document.createElement('style');s.id='tlCss';s.textContent=CSS;document.head.append(s)}return this},goal,why,boyan,person,sky,tick,book,holds:act,on,PIN,_t:()=>t(),_f:()=>F,_q:()=>Q,reset(){F=null;B=null;Q=[];day=0;seen=null;cool=2}};
})();
