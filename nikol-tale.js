/* Game 2: the thread of the story. It knows where the player is in the story, gives the next step its reason,
   lets Искрица fly along and speak, and holds the words of the people for each chapter. The filmed scenes are in nikol-story.js.
   Saved in g2.tale: old = knew lessons before the story, rv = their short review is done, wave = the first light was seen,
   p = who remembered already, pin = the hairpin was found, ch = chapters finished, d = last day played,
   c2, c3 = the steps of chapters 2 and 3, m = the truth on the icy bay (see below). window.nkTale */
(()=>{'use strict';
let shade=.72,T,X,F=null,B=null,Q=[],last=0,wait=0,seen=null,cool=0,day=0;
const g=()=>X.g2(),on=()=>!!g().st&&!!g().intro;
/* made when it is first needed, so players from before the story get it too */
const t=()=>{const G=g();if(!G.tale){G.tale={old:X.mastered()>=1?1:0,p:{}};X.save()}return G.tale};
const act=()=>on()&&!(t().ch>=1),ready=()=>{const s=t();return s.old?!!s.rv:X.mastered()>=1};
const WHO=['shop','arena','forge'],NAME={shop:['Ива','Ива е забравила всичко'],arena:['Груди','Груди пак държи меча си'],forge:['Митко','Митко намери нещо старо']};
const PIN='<svg viewBox="0 0 64 64" width="52" height="52" role="img" aria-label="Сребърна фиба със синьо цвете"><path d="M8 50 44 20" stroke="#8d97a8" stroke-width="6" stroke-linecap="round"/><path d="M9 48 43 19.500" stroke="#eef3fa" stroke-width="2.400" stroke-linecap="round"/><g transform="translate(45 19)"><g fill="#5b93ee" stroke="#2c57a8" stroke-width="1.300"><circle cy="-8.500" r="6"/><circle cx="8.100" cy="-2.600" r="6"/><circle cx="5" cy="6.900" r="6"/><circle cx="-5" cy="6.900" r="6"/><circle cx="-8.100" cy="-2.600" r="6"/></g><circle r="4.200" fill="#ffd65a" stroke="#a87414" stroke-width="1.200"/></g></svg>';

/* ---------- the next step ---------- */
function goal(){if(act6())return goal6();if(act5())return goal5();if(act4())return goal4();if(actM())return goalM();if(act2())return goal2();if(act3())return goal3();if(!act())return null;const s=t(),hub=(txt,why,key)=>({txt,why,land:'hub',kind:'npc',key});
 if(!s.wave){if(!ready())return s.old?hub('Отговори на 5 въпроса с Майстор Боян','Сивото покри селото','boyan'):null;return hub('Върни се в селото при Искрица','Руната ти свети','boyan')}
 const w=WHO.find(k=>!s.p[k]);if(w)return hub(`Поговори с ${NAME[w][0]} (${WHO.filter(k=>s.p[k]).length}/3)`,NAME[w][1],w);
 return hub('Покажи фибата на Майстор Боян','Отзад пише „От Боян“','boyan')}
/* the reason above an ordinary lesson */
function why(o){if(!on()||!o||o.why)return o;if(o.kind==='shrine'&&!/^📅/.test(o.hint||''))o.why=act2()&&o.land==='geo'?'Парче от картата на Лора':act3()&&o.land===WOOD?'Светлина за гората':act4()&&o.land===WORDS?'Дума, която оправя всичко':act5()&&o.land===SUMS?'Сметката е вярна. Кой липсва?':act()&&!t().wave?'За да те познае Искрица':`Върни цветовете: ${X.land(o.land)?.n||''}`;else if(o.kind==='rev')o.why='За да не избледнее наученото';return o}

/* ---------- people ---------- */
const BOY='Майстор Боян';
function boyan(){if(act6())return boyan6();if(actM())return boyanM();if(!act())return false;const s=t();
 if(!s.wave){if(ready())return false;if(!s.old){X.talk('🛡️',BOY,['Прочети първия свитък и победи пазителя му. Щом вземеш руната, ще видиш чудо.'],()=>X.goal());return true}
  X.talk('🛡️',BOY,['Сивото покри селото, но ти вече знаеш много.','Пет верни отговора от твоите уроци, и ще видиш какво става с него.'],null,[['✨ Готово, питай!',review],['Не сега']]);return true}
 if(!WHO.every(k=>s.p[k])){X.talk('🛡️',BOY,['Хората си спомнят! Поговори с тях. Когато някой те попита, споменът се връща по-бързо.'],()=>X.goal());return true}
 X.talk(PIN,'Ти',['Бояне, Митко намери тази фиба. На нея пише „От Боян“.'],()=>{const n=X.npc('boyan');X.talk('🛡️',BOY,['Сигурно е друг Боян.','Хайде, чака ни път.'],()=>finish());if(n)n.g.o.rotation.y+=1.5/* he looks away */});return true}
function review(){const pool=X.known();let i=0;X.quiz({ico:'✨',t:'Светлина за селото',p:'Пет верни отговора прогонват сивото',c:'#e0a437',need:5,win:'Върни цветовете',next:()=>pool.length?pool[i++%pool.length]:null,done:ok=>{if(!ok)return X.goal();const s=t();s.rv=1;X.gain(10,20);X.save();X.goal();cool=.6}})}
function finish(){const s=t(),G=g();s.ch=1;s.pin=1;if((G.ch||0)<2){G.ch=2;G.chSeen=3}X.save();X.gain(30,70);X.snd('win');X.title('📜 Глава 1: Първата светлина','Завършена · +70 🪙');X.goal();
 say('Видя ли? Той погледна настрани.',4200);say('Имаме време за игра! А когато искаш да продължим, светлинките по пътя ни чакат.',9000)}
/* returns true when the story has something new for this person */
function person(n){if(n.act==='nezab'){help();return true}if(act5())return person5(n);if(act4())return person4(n);if(act2())return person2(n);if(act3())return person3(n);if(!act()||!t().wave)return false;if(B&&WHO.includes(n.act)){B.el.remove();B=null}/* the hint did its work */const s=t(),k=n.act;if(!WHO.includes(k)||s.p[k])return false;if(k==='forge'&&!(s.p.shop&&s.p.arena))return false;
 const L={shop:['Сетих се! Продавам отвари!','Цяла сутрин гледах тези шишенца и се чудех за какво са. Благодаря ти!'],arena:['Ръцете ми пак знаят какво да правят!','Грешката не е рана. Грешката е тренировка.'],forge:['Огънят пак гори, и чукът пак е мой!','В чекмеджето на дядо ми намерих поръчка: сребърна фиба със синьо цвете. Платена е, но никой не я е взел.','Отзад пише: „От Боян“.']}[k];
 X.talk(n.ico,n.nm,L,()=>{s.p[k]=1;if(k==='forge'){s.pin=1;X.snd('coin');X.toast(`<div style="display:flex;gap:10px;align-items:center;justify-content:center">${PIN}<span>Взе сребърната фиба</span></div>`,3600)}X.gain(5,10);X.save();X.goal()});return true}
const sky=()=>{const s=on()&&t();if(!s||s.sky||!s.wave)return null;s.sky=1;X.save();return 'Сивото искаше да закрие и небето. Не му дадох! Аз държа небето, а ти върни земята.'};

/* ---------- chapter 2: the light on the shore ----------
   c2: v = met Вълчо, l = met Лора, rv = the review is done (for players who knew every lesson here), d0 = caves won before the chapter,
   ln = lessons whose sentence was said, a = the first piece of the name, sh = Лора saw it, b = the Shadow fell */
const SEA='geo',CAVE='d_geo',VAL='Капитан Вълчо',LORA='Картографката Лора',NEVA='Геоложката Нева',GREY='Забравата',DARK='Сянката';
const WOOD='nature',ROOT='d_nature',HERB='Баба Билка',PETAR='Горският Петър',EMA='Звездобройката Ема',TREE='Старото дърво';
const VOICED=['Искрица',VAL,LORA,NEVA,GREY,HERB,PETAR,EMA];
const act2=()=>on()&&t().ch===1,c2=()=>t().c2||(t().c2={ln:{}});
const LINE={g14:[VAL,'Земята се върти на изток, затова Слънцето изгрява оттам! Вече знам накъде гледам.'],g15:[NEVA,'Под кората тук е кухо. Чуваш ли? Има пещера!'],g16:[LORA,'Полуостров! Вода от три страни. Нарисувах го, преди да се сетя откъде го знам.'],g20:[LORA,'Фарът е на хълма. Оттам светлината стига най-далече.']};
const HOUSE='Оцветих картата по височина. На хълма има още една къща, а до нея нищо не пише. Кой е живял там?';
const LAMP='<svg viewBox="0 0 64 64" width="52" height="52" role="img" aria-label="Празен хартиен фенер"><path d="M20 12h24l7 14-4 24-7 6H24l-7-6-4-24z" fill="#e9d6ae" stroke="#9a7548" stroke-width="3" stroke-linejoin="round"/><path d="M14 27h36M16 39h32" stroke="#9a7548" stroke-width="1.5" opacity=".5"/></svg>';
const piece=(x,l)=>`<svg viewBox="0 0 64 64" width="52" height="52" role="img" aria-label="${l}, парче от име"><path d="M12 10 46 6l8 14-3 34-20 5-23-8z" fill="#17325f" stroke="#7db4ff" stroke-width="2.500" stroke-linejoin="round"/><text x="31" y="43" text-anchor="middle" font-family="Philosopher,Georgia,serif" font-weight="700" font-size="${x.length>4?15:x.length>2?29:34}" fill="#eaf3ff">${x}</text></svg>`,PIECE=piece('-а','Буквата а'),PIECE3=piece('-к-','Буквата к');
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

/* ---------- chapter 3: the tree without a name ----------
   c3: b = met Билка, ln = lessons whose sentence was said, t = stood in front of the empty sign, rv, d0, a, sh, f = as v/rv/d0/a/sh/b in chapter 2 */
const act3=()=>on()&&t().ch===2,c3=()=>t().c3||(t().c3={ln:{}});
const LINE3={n17:[[PETAR,'Светлината върви право! Ако сложа огледала, ще я заведа до самата пещера.'],[PETAR,'Светлината стигна и до старото дърво. Виж, две чертички за ръст! Две деца са се мерили тук. Кои ли са били?']],
 n19:[[EMA,'Осем планети! Преброих ги и всичките са си на мястото.']],
 n20:[['Искрица','Земята дърпа Луната, но тя лети настрани толкова бързо, че все обикаля!'],['Искрица','Чакай... Аз те питах това! На покрива! Имаше фенери!'],['Искрица','Още малко, и ще си спомня и името. Баничка ли беше?']],
 n21:[[EMA,'Довечера е пълнолуние. Тогава старото дърво се буди.']]};
const tell=l=>l.forEach(([w,x])=>say(x,3000+x.length*50,w));
function step3(){const s=c3();if(!s.b)return 'b';if(X.left(WOOD))return 'les';if(s.old&&!s.rv)return 'rv';if(!s.t)return 'tree';if(!s.a)return 'cave';if(!s.sh)return 'show';return s.f?'end':'boss'}
function goal3(){const at=(txt,why,kind,key,nm)=>({txt,why,land:WOOD,kind,key,nm});switch(step3()){
 case 'b':return at('Поговори с Баба Билка','Гората е тъмна и денем','npc','quest',HERB);
 case 'les':{if(X.due())return null;const l=X.left(WOOD);return at(`Вземи руна ${l.no}: „${l.n}“`,'Светлина за гората','shrine',l.k)}
 case 'rv':return at('Отговори на 5 въпроса с Баба Билка','Върни светлината','npc','quest',HERB);
 case 'tree':return at('Виж най-старото дърво','Чие е то?','boss');
 case 'cave':return at('Влез в Корените на гората','Нещо спи под дървото','cave',ROOT);
 case 'show':return at('Покажи буквата на Баба Билка','Чие е това име?','npc','quest',HERB);
 case 'boss':return at('Върни светлината на старото дърво','То не е лошо. То е тъжно','boss');
 default:return at('Върни се при старото дърво','Нещо цъфти','boss')}}
function person3(n){const s=c3(),k=step3();if(X.view().L.id!==WOOD||n.act!=='quest')return false;const ok=()=>{X.gain(5,10);X.save();X.goal()};
 if(!s.b){X.talk(n.ico,n.nm,['Влизай, дете, но внимавай. Тук и денят е тъмен.','За всяко дете садим дърво и му слагаме табелка. Само най-старото няма. Мъчно ми е за него, а не знам защо.'],()=>{s.b=1;s.d0=(g().dngAll||{})[ROOT]||0;for(const q in LINE3)if(X.has(q))s.ln[q]=1;s.old=X.left(WOOD)?0:1;ok();say('В тъмното е спокойно. Никой не те пита нищо.',5600,GREY);if(s.old)review3()});return true}
 if(k==='rv'){X.talk(n.ico,n.nm,['Пет верни отговора, и в гората ще светне.'],null,[['🌿 Готово, питай!',review3],['Не сега']]);return true}
 if(k==='show'){X.talk(PIECE3,'Ти',['Бабо Билке, намерих това под корените.'],()=>X.talk(n.ico,n.nm,['Това е наставка. „Тревичка“, „ръчичка“... Така галим малките неща.'],()=>{s.sh=1;ok();say('Значи името е галено. Някой много я е обичал.',5200)}));return true}
 return false}
function review3(){const pool=X.known(WOOD);let i=0;X.quiz({ico:'🌿',t:'Светлина за гората',p:'Пет верни отговора връщат светлината',c:'#4f9a4a',need:5,win:'Освети гората',next:()=>pool.length?pool[i++%pool.length]:null,done:ok=>{if(!ok)return X.goal();const s=c3();s.rv=1;X.gain(10,20);X.save();X.goal();tell([LINE3.n17[1],...LINE3.n20.slice(1)])}})}
function rune3(){if(!act3()||!c3().b)return false;const s=c3(),k=Object.keys(LINE3).find(k=>X.has(k)&&!s.ln[k]);if(!k)return false;s.ln[k]=1;X.save();tell(LINE3[k]);return true}
/* how dark the forest still is: every lesson takes a part of the dark away */
const dark3=()=>{if(!act3())return 0;const s=c3(),n=Object.keys(LINE3);if(!s.b)return .72;const has=s.old?s.rv?4:1:n.filter(k=>X.has(k)).length;return .22+.5*(1-has/n.length)};
function tick3(){const G=X.view(),s=c3(),L=G.L,k=step3(),won=(g().dngAll||{})[ROOT]||0;X.follow();
 if(s.b&&!s.a&&(won>(s.d0||0)||k==='cave'&&won>0)){s.a=1;X.gain(10,20);X.save();X.snd('coin');X.toast(`<div style="display:flex;gap:10px;align-items:center;justify-content:center">${PIECE3}<span>Второ парче от име!<br><small>От съкровището под корените</small></span></div>`,4200);say('Пак една буква. Някой е разпилял цяло име!',4800);X.goal();return}
 if(L.id!==WOOD)return;const q=L.grove?.empty,p=G.me.o.position;
 if(s.b&&!s.t&&q&&Math.hypot(p.x-q.x,p.z-q.z)<(k==='tree'?17:9)){s.t=1;X.save();say('Ива, Митко, Лора... Тук всяко дърво си има име.',5000);say('А на тази табелка не пише нищо.',4600);X.goal();return}
 if(k==='boss'){if(!L.boss)X.boss();else if(!L.said3){const q=L.boss.g.o.position;if(Math.hypot(p.x-q.x,p.z-q.z)<26){L.said3=1;hush();say('Никой... не помни... за кого... раста.',4600,TREE);say('То не е лошо! То е тъжно! Върни му светлината!',4600,HERB)}}}
 if(k==='end'){hush();X.film('tree',()=>{t().ch=3;X.save();if(X.view()!==G)return;L.grove?.set(1);X.gain(40,100);X.snd('win');X.title('📜 Глава 3: Дървото без име','Завършена · +100 🪙');X.goal();cool=1;say('Две деца, едно дърво. Едното е Боян. А другото?',5600)})}}

/* ---------- the middle of the story: the truth on the icy bay ----------
   m: s = the stone with the two children was found, f = Боян told the truth */
const DIG='hist',actM=()=>on()&&t().ch===3&&!t().m?.f,cM=()=>t().m||(t().m={});
const STONE='<svg viewBox="0 0 64 64" width="52" height="52" role="img" aria-label="Камък с две издълбани деца"><path d="M9 14 22 6l26 3 9 15-3 27-19 8-24-6-5-20z" fill="#b3a48c" stroke="#6d5d49" stroke-width="2.500" stroke-linejoin="round"/><g fill="none" stroke="#4b3d30" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="25" r="3.600"/><path d="M24 29l-5 12h10zM22 41v6M26 41v6M27 33l6 3 5-7"/><circle cx="41" cy="18" r="4"/><path d="M41 22v16M41 38l-3 9M41 38l3 9M41 25l6 9"/><path d="M21 33l-5 1"/></g><circle cx="15" cy="32" r="2.600" fill="#5b93ee"/></svg>';
function goalM(){return cM().s?{txt:'Покажи камъка на Майстор Боян',why:'Кое е момчето до нея?',land:'hub',kind:'npc',key:'boyan'}:{txt:'Иди при разкопките',why:'Нещо се показва от пясъка',land:DIG,kind:'dig'}}
function boyanM(){if(!cM().s){X.talk('🛡️',BOY,['Казват, че вятърът е отвил нещо при разкопките.','Аз... Аз имам работа тук. Иди ти.'],()=>X.goal());return true}
 X.talk(STONE,'Ти',['Бояне, намерих нещо при разкопките.'],()=>X.talk('🛡️',BOY,['Не тук.','Тази вечер водата е тиха. Ела с мен до Ледения залив.'],null,[['⛵ Да тръгваме',truth],['Не сега']]));return true}
function truth(){const G=X.view();hush();X.film('bay',()=>{const m=cM();m.f=1;X.save();if(X.view()!==G)return;X.gain(40,100);X.snd('win');X.title('📜 Истината','Половината път е зад теб · +100 🪙');X.goal();cool=1;say('Значи търсим име. Имаме „-к-“ и „-а“. Още две парчета!',5600)})}
function tickM(){const G=X.view(),L=G.L,m=cM(),q=L.fnP,p=G.me.o.position;if(m.s||L.id!==DIG||!q||Math.hypot(p.x-q.x,p.z-q.z)>12)return;m.s=1;X.gain(10,20);X.save();X.snd('coin');X.toast(`<div style="display:flex;gap:10px;align-items:center;justify-content:center">${STONE}<span>Камък с две деца<br><small>Вятърът го е отвил от пясъка</small></span></div>`,4400);
 say('Момиче с цвете. И момче, което я държи за ръка.',5200);say('Чакай... Момчето прилича на някого. Да попитаме Боян!',5200);X.goal()}

/* ---------- chapter 4: Изгубената дума, in the valley of feathers ----------
   c4: v = met Стихо, ln = lessons whose sentence was said, rv, old, d0, a, sh, f = as in chapter 3 */
const WORDS='bel',LIBR='d_bel',POET='Поетът Стихо',MILA='Разказвачката Мила',ZAH='Писарят Захари',VERA='Учителката Вера Перова',PIECE4=piece('не-','Представката не');
const act4=()=>on()&&t().ch===3&&!!t().m?.f,c4=()=>t().c4||(t().c4={ln:{}});
const LINE4={b8:[[MILA,'„Златно сърце“ значи добър човек! Това е преносно значение. Отивам да кажа на Захари!']],
 b9:[[ZAH,'„Приятел“ и „другар“ са синоними. „Приятел“ и „враг“ са антоними. А аз бях сложил Стихо на грешния рафт.'],[ZAH,'В старата приказка пише „момичето“, „малката“, „детето“. Все за един и същ човек. А името ѝ го няма никъде.']],
 b10:[[VERA,'Всяка дума е от части. Размениш ли частите, излиза нова дума.']],
 b11:[[ZAH,'„Добродушен“ има два корена: „добр“ и „душ“. Като Стихо: добра душа. Трябва да му го кажа!']]};
function step4(){const s=c4();if(!s.v)return 'v';if(X.left(WORDS))return 'les';if(s.old&&!s.rv)return 'rv';if(!s.a)return 'cave';if(!s.sh)return 'show';return s.f?'end':'boss'}
function goal4(){const at=(txt,why,kind,key,nm)=>({txt,why,land:WORDS,kind,key,nm});switch(step4()){
 case 'v':return at('Поговори с поета Стихо','Двама приятели не си говорят','npc','quest',POET);
 case 'les':{if(X.due())return null;const l=X.left(WORDS);return at(`Вземи руна ${l.no}: „${l.n}“`,'Дума, която оправя всичко','shrine',l.k)}
 case 'rv':return at('Отговори на 5 въпроса със Стихо','Намери изгубената дума','npc','quest',POET);
 case 'cave':return at('Влез в замръзналата библиотека','Там пазят най-старите думи','cave',LIBR);
 case 'show':return at('Покажи парчето на поета Стихо','Чие е това име?','npc','quest',POET);
 case 'boss':return at('Победи Сянката на Изтритите думи','Тя държи думата, която липсва','boss');
 default:return at('Върни се при Сянката','Буквите падат като листа','boss')}}
function person4(n){const s=c4(),k=step4();if(X.view().L.id!==WORDS||n.act!=='quest')return false;const ok=()=>{X.gain(5,10);X.save();X.goal()};
 if(!s.v){X.talk(n.ico,n.nm,['Със Захари не си говорим.','Имаше една дума, която оправя всичко. Търся я навсякъде.'],()=>{s.v=1;s.d0=(g().dngAll||{})[LIBR]||0;for(const q in LINE4)if(X.has(q))s.ln[q]=1;s.old=X.left(WORDS)?0:1;ok();say('Казах на Захари, че има златно сърце, и той отиде при ковача да го претеглят!',6400,MILA);say('Мълчи. Ако сбъркаш дума, ще ти се смеят.',5200,GREY);if(s.old)review4()});return true}
 if(k==='rv'){X.talk(n.ico,n.nm,['Пет верни отговора, и може да я намерим.'],null,[['📜 Готово, питай!',review4],['Не сега']]);return true}
 if(k==='show'){X.talk(PIECE4,'Ти',['Стихо, намерих това в библиотеката.'],()=>X.talk('🪶',VERA,['Представка! Две букви, а обръщат цялата дума.','Понякога „не“ отнема. А понякога спасява.'],()=>{s.sh=1;ok();say('Три парчета. Остава само средата на името!',5200)}));return true}
 return false}
function review4(){const pool=X.known(WORDS);let i=0;X.quiz({ico:'📜',t:'Изгубената дума',p:'Пет верни отговора и думите се връщат',c:'#c98a3a',need:5,win:'Думите се върнаха',next:()=>pool.length?pool[i++%pool.length]:null,done:ok=>{if(!ok)return X.goal();const s=c4();s.rv=1;X.gain(10,20);X.save();X.goal();tell([LINE4.b9[1],...LINE4.b11])}})}
function rune4(){if(!act4()||!c4().v)return false;const s=c4(),k=Object.keys(LINE4).find(k=>X.has(k)&&!s.ln[k]);if(!k)return false;s.ln[k]=1;X.save();tell(LINE4[k]);return true}
function tick4(){const G=X.view(),s=c4(),L=G.L,k=step4(),won=(g().dngAll||{})[LIBR]||0;X.follow();
 if(s.v&&!s.a&&(won>(s.d0||0)||k==='cave'&&won>0)){s.a=1;X.gain(10,20);X.save();X.snd('coin');X.toast(`<div style="display:flex;gap:10px;align-items:center;justify-content:center">${PIECE4}<span>Трето парче от име!<br><small>От замръзналата библиотека</small></span></div>`,4200);say('Това не е една буква, а две!',4400);X.goal();return}
 if(L.id!==WORDS)return;
 if(k==='boss'){if(!L.boss)X.boss();else if(!L.said4){const q=L.boss.g.o.position,p=G.me.o.position;if(Math.hypot(p.x-q.x,p.z-q.z)<26){L.said4=1;hush();say('Мълчи... мълчи... мълчи...',4600,'Сянката')}}}
 if(k==='end'){hush();X.film('word',()=>{t().ch=4;X.save();if(X.view()!==G)return;X.gain(40,100);X.snd('win');X.title('📜 Глава 4: Изгубената дума','Завършена · +100 🪙');X.goal();cool=1;say('Всички са я питали. А тя е искала някой да поиграе с нея.',5600)})}}

/* ---------- chapter 5: Осмото парче, in the land of numbers ----------
   c5: v = met Сметчо, ln, rv, old, d0, a, f = as in chapter 4, n = answered the Shadow */
const SUMS='math',MINE='d_math',SMET='Сметчо Търговецът',CHIS='Учителят Числен',PIECE5=piece('забрав','Коренът забрав');
const act5=()=>on()&&t().ch===4,c5=()=>t().c5||(t().c5={ln:{}});
const LINE5=[[CHIS,'Две делено на една четвърт е осем. А вие сте седем.'],[SMET,'Значи не сме сбъркали сметката. Липсва някой!']];
function step5(){const s=c5();if(!s.v)return 'v';if(X.left(SUMS))return 'les';if(s.old&&!s.rv)return 'rv';if(!s.a)return 'cave';return s.f?'end':'boss'}
function goal5(){const at=(txt,why,kind,key,nm)=>({txt,why,land:SUMS,kind,key,nm});switch(step5()){
 case 'v':return at('Поговори със Сметчо','На масата му все остава едно парче','npc','quest',SMET);
 case 'les':{if(X.due())return null;const l=X.left(SUMS);return at(`Вземи руна ${l.no}: „${l.n}“`,'Сметката е вярна. Кой липсва?','shrine',l.k)}
 case 'rv':return at('Отговори на 5 въпроса със Сметчо','Провери сметката два пъти','npc','quest',SMET);
 case 'cave':return at('Влез в мината на числата','Там е последното парче от името','cave',MINE);
 case 'boss':return at('Победи Сянката на Обърканите числа','Тя крие кой липсва','boss');
 default:return at('Върни се при Сянката','Масата е наредена за осем','boss')}}
function person5(n){const s=c5(),k=step5();if(X.view().L.id!==SUMS||n.act!=='quest')return false;
 if(!s.v){X.talk(n.ico,n.nm,['Две пити, на всеки по една четвърт.','А все остава парче и все се караме чие е!'],()=>{s.v=1;s.d0=(g().dngAll||{})[MINE]||0;s.old=X.left(SUMS)?0:1;if(!s.old)s.ln.a=0;X.gain(5,10);X.save();X.goal();say('Остави сметката. И без това няма да излезе.',5200,GREY);if(s.old)review5()});return true}
 if(k==='rv'){X.talk(n.ico,n.nm,['Пет верни отговора, и ще знаем чие е парчето.'],null,[['🧮 Готово, питай!',review5],['Не сега']]);return true}
 return false}
function review5(){const pool=X.known(SUMS);let i=0;X.quiz({ico:'🧮',t:'Осмото парче',p:'Пет верни отговора и сметката излиза',c:'#7b4cc9',need:5,win:'Сметката е вярна',next:()=>pool.length?pool[i++%pool.length]:null,done:ok=>{if(!ok)return X.goal();const s=c5();s.rv=s.ln.a=1;X.gain(10,20);X.save();X.goal();tell(LINE5)}})}
function rune5(){if(!act5()||!c5().v||c5().ln.a||X.left(SUMS))return false;c5().ln.a=1;X.save();tell(LINE5);return true}
function tick5(){const G=X.view(),s=c5(),L=G.L,k=step5(),won=(g().dngAll||{})[MINE]||0;X.follow();
 if(s.v&&!s.a&&(won>(s.d0||0)||k==='cave'&&won>0)){s.a=1;X.gain(10,20);X.save();X.snd('coin');X.toast(`<div style="display:flex;gap:10px;align-items:center;justify-content:center">${PIECE5}<span>Последното парче от име!<br><small>От мината на числата</small></span></div>`,4200);say('„Забрав“... като „забравям“. Като... Забравата?!',5600);say('Не го казвай още. Кажи го, когато тя може да го чуе.',6000,'Майстор Боян');X.goal();return}
 if(L.id!==SUMS)return;
 if(k==='boss'){if(!L.boss)X.boss();else if(!L.said5){const q=L.boss.g.o.position,p=G.me.o.position;if(Math.hypot(p.x-q.x,p.z-q.z)<26){L.said5=1;hush();if(s.n)say('Едно повече, едно по-малко...',4200,'Сянката');else X.talk('🌑','Сянката',['Едно повече, едно по-малко...','Кой ще забележи?'],null,[['Аз.',()=>{s.n=1;X.save()}]])}}}
 if(k==='end'){hush();X.film('slice',()=>{t().ch=5;X.save();if(X.view()!==G)return;X.gain(40,100);X.snd('win');X.title('📜 Глава 5: Осмото парче','Завършена · +100 🪙');X.goal();cool=1;say('Имаме всички парчета. Сега трябва тя да ни чуе.',5600)})}}

/* ---------- the last chapter: Хълмът на фенерите (the scene is played in nikol-last.js) ----------
   s.fin = the day it was finished; only a scene that was played to its end sets it */
const act6=()=>on()&&t().ch===5;
const goal6=()=>({txt:'Тръгни с Майстор Боян към хълма',why:'Тя трябва да чуе името си',land:'hub',kind:'npc',key:'boyan'});
function boyan6(){X.talk('🛡️',BOY,['Всички са тук. И Лора, и баба Билка, и Сметчо.','Аз казвах „утре“ цял живот. Тази вечер няма да го кажа.'],null,[['🏮 Тръгваме!',()=>setTimeout(hill,50)],['Не сега']]);return true}
function hill(){const G=X.view();hush();X.film('hill',()=>{const s=t(),q=g();s.ch=6;s.fin=Date.now();if(!q.final){q.final=Date.now();q.hubCh=(q.hubCh||0)+1}q.wown=q.wown||{};q.wown['head:halo']=q.wown['head:crown']=1;X.save();if(X.view()!==G)return;X.gain(100,300);X.snd('win');X.title('📖 Край на първата книга','+300 🪙 · Златна корона и Светещ ореол');X.goal();home(G.L);cool=1;say('[име]! Просто проверявам дали още го помня.'.replace('[име]',X.name()||'Приятелю'),5600)})}

/* ---------- Незабравка is home: she lives beside her brother, and some days she is the one who needs help ---------- */
const GIRL='Незабравка',NO=['Днес помня всичко. А ти какво научи?','Батко ми разказва по една история всяка вечер. Имаме да наваксаме шестдесет години!','Знам как идва забравата: тихо, ден след ден. Затова си струва да преговаряш по малко.'];
let GL=null;
async function home(L){if(L.id!=='hub'||!t().fin||GL===L)return;GL=L;try{const r=await X.rig('nezab');if(!X.live(L)||L.npcs.some(n=>n.act==='nezab'))return;const x=6.4,z=9.6;window.nkLast.atHome(r);r.o.position.set(x,L.H(x,z),z);r.o.rotation.y=Math.atan2(L.spawn.x-x,L.spawn.z-z);L.group.add(r.o);X.play(r,'idle');const lb=X.label('💙 '+GIRL,null,'#a9ccff');lb.position.set(0,3.4,0);r.o.add(lb);L.col.push({x,z,r:.7});L.npcs.push({g:r,x,z,nm:GIRL,ico:'💙',lines:NO,act:'nezab',lb})}catch(e){console.warn('nezab',e)}}
/* once a day she has forgotten one thing the player knows. A wrong answer is never written down as the player's mistake */
function help(){const s=t(),d=X.today(),n=+d.slice(-2),pool=s.ask===d?[]:X.known();
 if(!pool.length)return X.talk('💙',GIRL,[NO[n%NO.length]]);
 X.talk('💙',GIRL,['Това го забравих. Ще ми помогнеш ли?'],null,[['💙 Разбира се',()=>setTimeout(()=>X.quiz({ico:'💙',t:'Помогни на Незабравка',p:'Един въпрос. Помислете заедно!',c:'#5b93ee',need:1,oneShot:1,kind:1,next:()=>pool[0],done:ok=>{s.ask=d;if(ok)X.gain(10,20);X.save();X.talk('💙',GIRL,[ok?'Благодаря! Хубаво е и аз да мога да попитам някого.':'Значи и ти, и аз го научихме днес. Благодаря, че помисли с мен!'])}}),50)],['По-късно']]);}

/* ---------- Искрица flies along ---------- */
const flies=()=>on()&&!!t().wave;
const away=()=>{const G=X.view();return !G?.L||!!G.battleCam||!!G.room||X.away()};
async function call(){if(F||call.w)return;call.w=1;try{let r=null;/* the same Искрица as in the scenes */try{r=await window.nkStory.iskra(.6)}catch(q){r=await X.rig('cr_dragon:#ff9a5a');r.o.scale.setScalar(.3)}const G=X.view();if(!G)return;r.fly=true;r.mv=true;r.o.traverse(o=>{if(o.isMesh)o.castShadow=false});G.scene.add(r.o);F={r,G,p:null,ry:0,joy:0}}finally{call.w=0}}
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
 if(act3()&&s.c3?.b)return {les:'В Зелената гора и денят е тъмен. Всяка руна връща малко светлина.',rv:'В Зелената гора и денят е тъмен. Баба Билка чака твоите отговори.',tree:'Гората светлее. Само най-старото дърво стои без име.',cave:'Всяко дърво има табелка с име, а най-старото няма. Нещо спи под корените му.',show:'Под корените имаше още едно парче от име: „-к-“. Баба Билка ще знае какво е.',boss:'Старото дърво е станало Сянка от мъка. Върни му светлината!',end:'Сянката падна, а около старото дърво цъфти нещо синьо.'}[step3()];
 if(s.fin)return 'Незабравка си е у дома. А някой отвъд морето пише: „We remember you.“';if(s.ch>=5)return 'Боян казваше „утре“, а сестра му пусна спомените си да отлетят. Четирите парчета от името ѝ са у теб.';if(act5()&&s.c5?.v)return {les:'Две пити, осем парчета, седем души. Сметчо вика, че сметката е грешна.',rv:'Две пити, осем парчета, седем души. Сметчо чака твоите отговори.',cave:'Сметката е вярна: липсва някой. Последното парче от името е в мината.',boss:'Всички парчета са у теб. Сянката на Обърканите числа крие кой липсва.',end:'Сянката падна. Масата е наредена за осем.'}[step5()];
 if(s.ch>=4)return 'Стихо и Захари отново са приятели. Момичето от приказката е помнело всичко за всички, а никой не е играл с нея.';if(act4()&&s.c4?.v)return {les:'Стихо и Захари не си говорят, защото една дума се е изгубила. Всяка руна връща думи.',rv:'Стихо и Захари не си говорят. Стихо чака твоите отговори.',cave:'Думите се връщат. Най-старите спят в замръзналата библиотека.',show:'В библиотеката имаше трето парче от име: „не-“.',boss:'Сянката на Изтритите думи кара всички да мълчат. Върни думите!',end:'Сянката падна и буквите се сипят като листа.'}[step4()];
 if(s.m?.f)return 'Забравата е малката сестра на Боян. Не можем да я победим, но можем да намерим името ѝ.';if(s.m?.s)return 'На стария камък две деца се държат за ръце. Боян знае кои са.';
 if(s.ch>=3)return 'Дървото цъфна. Две деца са го посадили: момиче и нейният батко Боян.';
 if(s.ch>=2)return 'Корабът се прибра. На старата карта пише „Боян и...“, а другото е изтрито.';
 if(s.ch>=1)return 'Селото свети и Искрица лети с теб. Другите земи още чакат цветовете си.';return s.pin?'Митко намери сребърна фиба с надпис „От Боян“. Време е да питаме Боян.':'Цветовете се върнаха, а Искрица гадае името ти. Хората в селото си спомнят.'}
function first(){const s=t(),d=X.today();if(s.d===d)return;const back=s.d;s.d=d;X.save();if(back)say(sofar(),7000,'📖 Досега');
 const k=X.test();if(k!=null&&s.wave)say(k<=1?`${k?'Утре':'Днес'} ти трябва това. Историята ще ни почака.`:'Скоро имаш контролно. Първо него, а историята ще ни почака!',5600)}
/* she still keeps a small present for every day */
function gift(L){const G=g(),d=X.today();if(L.id!=='hub'||!flies())return;G.drg=G.drg||{};if(G.drg.hub===d)return;G.drg.hub=d;X.gain(5,15);X.save();say('Пазех ти подарък за днес: 15 монети!',4200)}

/* ---------- before the first light the village is grey, except around the player ---------- */
function grey(){const G=X.view(),P=G.post;if(!P)return;const want=act()&&!t().wave&&G.L.id==='hub'&&!away();if(want){const p=G.me.o.position;P.grey=Object.assign(P.grey||{},{tale:1,x:0,z:0,y:G.L.H(0,0),r:1500,a:.8,kx:p.x,ky:p.y+1.2,kz:p.z,kr:4.5,sky:.75,all:.6})}else if(G.L.id===WOOD&&act3()&&!away()){const a=dark3(),p=G.me.o.position;shade+=(a-shade)*.03;P.grey=Object.assign(P.grey||{},{tale:1,x:0,z:0,y:G.L.H(0,0),r:1500,a:shade,kx:p.x,ky:p.y+1.2,kz:p.z,kr:6,sky:.8,all:.6});P.ex*=1-a*.16}else if(P.grey?.tale){P.grey=null;shade=.72}}
function tick(dt){const G=X.view();if(!G?.L||!on()||X.scene())return;fly(dt);bubble(dt);grey();
 if(G.busy||away()){cool=Math.max(cool,.8);return}cool-=dt;if(cool>0)return;cool=.5;
 if(day!==G.L){day=G.L;first();gift(G.L);nest(G.L);home(G.L);if(G.L.id===WOOD)X.grove(t().ch>=3);cool=1;return}
 if(!t().wave&&ready()&&G.L.id==='hub'&&!G.root.querySelector('.gToast')){scene();return}
 const m=X.mastered();if(seen==null)seen=m;else if(m>seen){seen=m;if(!rune2()&&!rune3()&&!rune4()&&!rune5()&&flies())say(RUNE[m%RUNE.length])}
 if(act2())tick2();else if(act3())tick3();else if(actM())tickM();else if(act4())tick4();else if(act5())tick5()}
function scene(){const G=X.view();X.film('light',()=>{const s=t(),q=g();s.wave=1;if((q.ch||0)<1){q.ch=1;q.chSeen=2}X.save();if(X.view()!==G)return;X.gain(20,40);X.lamps();nest(G.L);seen=X.mastered();X.goal();cool=1;say('Да видим кой още си спомня! Ива е ей там.',4600)})}

/* ---------- the story in the hero's book ---------- */
function book(){if(!on())return '';const s=t(),q=s.c2||{},film=(a,b)=>`<button type="button" class="gB s" data-film="${a}">🎬 ${b}</button>`,
  chap=(i,n)=>`<div><b>${s.ch>=i?'✅':'📜'} Глава ${i}: ${n}</b> · ${s.ch>=i?'Завършена':X.esc(goal()?.txt||(i===1?'Вземи първата си руна':'Преговори урока за днес'))}</div>`,find=(svg,b,p)=>`<div class="tlF">${svg}<div><b>${b}</b><br>${p}</div></div>`;
 return `<h4>📖 Досега</h4><p>${X.esc(sofar())}</p><div class="gLes">${chap(1,'Първата светлина')}${s.ch>=1?chap(2,'Светлината на брега'):''}${s.ch>=2?chap(3,'Дървото без име'):''}${s.ch>=4||act4()?chap(4,'Изгубената дума'):''}${s.ch>=4?chap(5,'Осмото парче'):''}${s.ch>=5?chap(6,'Хълмът на фенерите'):''}</div>${s.pin||q.a||s.c3?.a||g().lamp?'<h4>Находки</h4>':''}${g().lamp?find(LAMP,'Фенер с една буква','От нощта на фенерите. Една буква още свети.'):''}${s.pin?find(PIN,'Сребърна фиба','Синьо цвете, а отзад: „От Боян“. Никой не я е взел.'):''}${q.a?find(PIECE,'Парче от име','От Морската пещера.'+(q.sh?' Лора каза, че е окончание.':'')):''}${s.c3?.a?find(PIECE3,'Второ парче от име','От Корените на гората.'+(s.c3.sh?' Баба Билка каза, че е наставка.':'')):''}${s.c5?.a?find(PIECE5,'Последното парче от име','От мината на числата. Това е коренът.'):''}${s.c4?.a?find(PIECE4,'Трето парче от име','От замръзналата библиотека.'+(s.c4.sh?' Вера Перова каза, че е представка.':'')):''}${s.m?.s?find(STONE,'Камък с две деца',s.m.f?'Боян и малката му сестра.':'От разкопките. Кои са те?'):''}<h4>Гледай пак</h4><p class="tlR">${film('grey','Нощта на фенерите')} ${s.wave?film('light','Първата светлина'):''} ${s.ch>=2?film('shore','Светлината на брега'):''} ${s.ch>=3?film('tree','Дървото без име'):''} ${s.m?.f?film('bay','Истината'):''} ${s.ch>=4?film('word','Изгубената дума'):''} ${s.ch>=5?film('slice','Осмото парче'):''} ${s.fin?film('hill','Хълмът на фенерите'):''}</p>`}
const CSS=`#nkG .tlB{position:absolute;left:14px;top:92px;z-index:8;max-width:min(330px,calc(100% - 200px));padding:9px 14px 10px;border-radius:6px 18px 18px 18px;background:#fff6e0;color:#3a2212;border:2px solid #e08a4a;box-shadow:0 6px 18px #0006;font-size:16px;line-height:1.32;font-weight:600;pointer-events:none;animation:tlI .3s both}#nkG .tlB b{display:block;font-size:13px;color:#a8481a}#nkG .tlB.tlN{background:#1c1530ee;color:#fff2d6;border-color:#ffd65a}#nkG .tlB.tlN b{color:#ffd65a}
#nkG.inBat .tlB,#nkG.stIn .tlB,#nkG:has(.gOv) .tlB,#nkG:has(.gTalk) .tlB{display:none}@keyframes tlI{from{opacity:0;transform:translateY(-6px)}}@media (max-height:480px){#nkG .tlB{top:76px;font-size:14px;max-width:300px}}@media (prefers-reduced-motion:reduce){#nkG .tlB{animation:none}}
#nkG .tlF+.tlF{margin-top:8px}#nkG .tlF{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:14px;background:#0000000f}#nkG .tlF svg{flex:none}#nkG .tlR{display:flex;gap:8px;flex-wrap:wrap}#nkG .gTalk .pt svg{width:100%;height:100%}`;
window.nkTale={/* the Shadow comes back for players who beat it before the chapter */wants:id=>!!X&&id===SEA&&act2()&&step2()==='boss',beat(id){if(id===SEA&&act2()&&c2().v){c2().b=1;X.save()}if(id===WOOD&&act3()&&c3().b){c3().f=1;X.save()}if(id===WORDS&&act4()&&c4().v){c4().f=1;X.save()}if(id===SUMS&&act5()&&c5().v){c5().f=1;X.save()}},init(a,x){T=a;X=x;if(!document.getElementById('tlCss')){const s=document.createElement('style');s.id='tlCss';s.textContent=CSS;document.head.append(s)}return this},goal,why,sofar,boyan,person,sky,tick,book,holds:act,on,PIN,_t:()=>t(),_f:()=>F,_q:()=>Q,reset(){F=null;B=null;Q=[];day=0;seen=null;cool=2}};
})();
