/* Game 2: things to find on the way. window.nkFinds
   1. Every land: a surprise every few steps along the main road (a locked chest, a talking animal, two arches with a quick question).
   2. History: a dig site with a museum of 12 finds. English: a word garden where you run to the right picture.
   3. The village: a flying ship. A ride is one lap over the roofs, steering through the right answers.
   History and English have no lessons yet, so their questions live here. Once a land has lessons, the lessons are used instead. */
(function(){'use strict';let T,X,NL,NS,NB,LF;
const say=(t,s)=>`${t}<div style="font-size:14px;font-weight:600">${s}</div>`;
const D=()=>{const g=X.g2(),f=g.fnd||(g.fnd={art:{},wd:{}});if(f.d!==X.today()){f.d=X.today();f.got={}}return f};
const PI=Math.PI,shuf=a=>X.shuffle(a.slice());

/* ---------- questions for the two lands without lessons: [question, answers, which one is right, why] ---------- */
const BANK={hist:[
 ['Как се нарича владетелят на Древен Египет?',['Фараон','Консул','Хан','Сенатор'],0,'Египтяните вярвали, че фараонът е почти бог.'],
 ['Край коя река възниква Древен Египет?',['Нил','Дунав','Тибър','Марица'],0,'Всяка година Нил заливал полетата и ги правел плодородни.'],
 ['Как се наричат рисунките знаци, с които са писали египтяните?',['Йероглифи','Клинопис','Глаголица','Латиница'],0,'„Йероглиф“ означава „свещен знак“.'],
 ['За какво са строени египетските пирамиди?',['Гробници на фараони','Пазари','Училища','Крепости'],0,'В тях погребвали фараоните със съкровища за отвъдния живот.'],
 ['Между кои две реки се намира Месопотамия?',['Тигър и Ефрат','Нил и Дунав','Рейн и Рона','Струма и Места'],0,'„Месопотамия“ означава „земята между реките“.'],
 ['Върху какво са писали хората в Месопотамия?',['Глинени плочки','Хартия','Коприна','Стъкло'],0,'Знаците приличат на малки клинчета и затова писмеността се нарича клинопис.'],
 ['Кой цар на Вавилон е прочут със законите си?',['Хамурапи','Спартак','Перикъл','Тутанкамон'],0,'Законите на Хамурапи били изсечени върху висок камък, за да ги виждат всички.'],
 ['Кой народ е живял по нашите земи в древността?',['Траките','Египтяните','Викингите','Шумерите'],0,'Траките са прочути със своите златни съкровища, конници и могили.'],
 ['Къде е намерено едно от най-старите златни съкровища в света?',['Край Варна','Край Видин','В Рим','В Атина'],0,'Златото от Варненския некропол е на повече от 6000 години.'],
 ['Откъде е бил Спартак, водачът на робите срещу Рим?',['От Тракия','От Египет','От Персия','От Китай'],0,'Спартак бил тракиец и гладиатор.'],
 ['В кой древен град се ражда демокрацията?',['Атина','Спарта','Рим','Вавилон'],0,'„Демокрация“ означава „власт на народа“.'],
 ['С какво е била прочута Спарта?',['С войните си','С пирамидите','С корабите от злато','С книгите си'],0,'Момчетата в Спарта се учели да бъдат воини от 7-годишни.'],
 ['В чест на кой бог са били Олимпийските игри?',['Зевс','Посейдон','Ра','Марс'],0,'Провеждали се в Олимпия на всеки четири години.'],
 ['Къде са се били гладиаторите?',['В амфитеатър','В библиотека','В храм','На пазара'],0,'Най-известният амфитеатър е Колизеумът в Рим.'],
 ['На какъв език са говорели древните римляни?',['Латински','Английски','Български','Арабски'],0,'От латинския са произлезли италианският, испанският и френският.'],
 ['Как се нарича римският мост, който носи вода до града?',['Акведукт','Пирамида','Колона','Амфора'],0,'По акведуктите водата течала сама, защото били леко наклонени.'],
 ['От какво са правени първите оръдия на труда?',['От камък','От желязо','От пластмаса','От стъкло'],0,'Затова тази епоха се нарича каменна.'],
 ['Какво прави археологът?',['Търси следи от миналото','Лекува животни','Рисува карти на небето','Строи кораби'],0,'Той разкопава внимателно и научава как са живели хората преди нас.']],
 eng:[
 ['What colour is the sky on a sunny day?',['Blue','Green','Pink','Brown'],0,'blue = синьо'],
 ['How many days are there in a week?',['Seven','Five','Ten','Twelve'],0,'seven = седем, week = седмица'],
 ['"Good morning" означава…',['Добро утро','Лека нощ','Довиждане','Благодаря'],0,'morning = сутрин'],
 ['I ___ a student.',['am','is','are','be'],0,'I am, you are, he is.'],
 ['She ___ got a cat.',['has','have','is','are'],0,'I have got, но she has got.'],
 ['They ___ playing football.',['are','is','am','be'],0,'they are = те са'],
 ['Кое е обратното на "big"?',['small','tall','long','old'],0,'big = голям, small = малък'],
 ['Кое е обратното на "hot"?',['cold','warm','sunny','fast'],0,'hot = горещо, cold = студено'],
 ['Which animal can fly?',['A bird','A dog','A horse','A fish'],0,'fly = летя, bird = птица'],
 ['One child, two ___',['children','childs','childes','child'],0,'children е неправилно множествено число.'],
 ['One mouse, two ___',['mice','mouses','mouse','mices'],0,'mouse → mice, също като louse → lice.'],
 ['What do you say when somebody helps you?',['Thank you','Good night','Sorry','Hello'],0,'Thank you = благодаря'],
 ['Which month comes after May?',['June','April','July','March'],0,'April, May, June, July'],
 ['Where do you read books and learn?',['At school','At the beach','In the sea','On the moon'],0,'school = училище'],
 ['My mother\'s mother is my ___',['grandmother','sister','aunt','cousin'],0,'grandmother = баба'],
 ['___ is your name?',['What','Where','When','Who is'],0,'What is your name? = Как се казваш?'],
 ['He ___ to school every day.',['goes','go','going','gone'],0,'При he, she и it глаголът получава -s: he goes.'],
 ['"Butterfly" означава…',['пеперуда','масло','муха','птица'],0,'butter = масло, fly = летя, но butterfly = пеперуда'],
 ['Which one is a fruit?',['Banana','Bread','Cheese','Potato'],0,'fruit = плод'],
 ['How do you say „Довиждане“?',['Goodbye','Please','Welcome','Hello'],0,'goodbye = довиждане']]};
const mk=l=>l.map(q=>({k:'fnd',q:q[0],a:q[1],c:q[2],e:q[3]}));
const qs=id=>BANK[id]?mk(shuf(BANK[id])):[];
/* what she has already met in this land; before the first lesson only true-or-not facts */
function pool(L){const log=window.nkApi?.S?.().log||{},p=X.pool(L).filter(q=>q.k==='fnd'||log[q.k]);if(p.length)return p;return shuf((LF.LORE[L.id]||[]).map(([t,ok,why])=>({k:'fnd',q:`Вярно ли е? „${t}“`,a:['Вярно','Не е вярно'],c:ok?0:1,e:why})))}
const short=q=>q.a.length>=2&&q.a.every(t=>X.plain(t).length<26)&&X.plain(q.q).length<120;
/* two answers, the right one on a random side */
function two(q){const w=X.shuffle(q.a.map((_,i)=>i).filter(i=>i!==q.c))[0],r=Math.random()<.5;return r?[q.c,w]:[w,q.c]}

/* ---------- small helpers ---------- */
const mat=(c,o)=>NS.gmat(c,'plain',o),wood=c=>NS.gmat(c||'#7a4e2a','wood');
const bar=(html,x)=>{let e=X.root().querySelector('.fnB');if(!html){e?.remove();return null}if(!e){e=document.createElement('div');e.className='lfRace fnB';X.root().append(e)}e.innerHTML=html+(x?'<button type="button" data-x aria-label="Спри">✕</button>':'');if(x)e.querySelector('[data-x]').onclick=x;return e};
function speak(t){if(X.g2().voice===0)return;window.nkVoice?.say(t,{lang:'en',rate:.85})}
const at=(L,o,x,z,ry=0)=>{o.position.set(x,L.H(x,z),z);o.rotation.y=ry;L.group.add(o);return o};
/* a picture in true colours: the shared one is made for glowing spell effects and looks pale by day */
const EM={},emS=(ch,z)=>{const s=X.emoS(ch,z),m=s.material;if(!EM[ch]){EM[ch]=m.map.clone();EM[ch].encoding=T.sRGBEncoding;EM[ch].needsUpdate=true}m.map=EM[ch];m.fog=false;return s};
const PR={},proto=(k,f)=>{if(!PR[k]){const b=NL.builder();f(b);PR[k]=b.done()}return PR[k].clone(true)};

/* ---------- places kept free and flat, chosen before the ground is made ---------- */
const DOCK={x:0,z:-47},SHIP={r:46,y:25};
function lay(L){if(L.id==='hub'){L.flats.push({x:DOCK.x,z:DOCK.z,r:5});return}if(L.id!=='hist'&&L.id!=='eng')return;
 const R=L.paths[0];let best=null;for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i],d=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/d,uz=(b.z-a.z)/d;for(let t=0;t<d;t+=5)for(const s of[-1,1]){const px=a.x+ux*t,pz=a.z+uz*t,x=px-uz*s*25,z=pz+ux*s*25;if(Math.hypot(x,z)>175||L.lake&&Math.hypot(x-L.lake.x,z-L.lake.z)<L.lake.r+22||L.pathD(x,z)<17||L.flats.some(f=>Math.hypot(x-f.x,z-f.z)<f.r+19))continue;/* near the start, so the first walk leads there */const c=Math.hypot(x,z-143);if(!best||c<best.c)best={c,x,z,px,pz}}}
 if(!best)return;L.fnP={x:best.x,z:best.z,ry:Math.atan2(best.px-best.x,best.pz-best.z)};L.flats.push({x:best.x,z:best.z,r:13});L.paths.push([{x:best.px,z:best.pz},{x:best.x+(best.px-best.x)*.45,z:best.z+(best.pz-best.z)*.45}])}

/* ---------- 1. surprises on the road ---------- */
const BEAST={geo:['an_goat','','🐐','Мъдрата коза',['Мее! Обиколих цялото крайбрежие на четири крака.','Чакай малко! Хълмът може да почака, въпросът ми не.']],
 nature:['an_fox','','🦊','Лисицата Рижка',['Шшт! Подуших, че знаеш нещо интересно.','Гората ми прошепна един въпрос. Да ти го кажа ли?']],
 bel:['an_deer','#9c5a30','🦌','Еленът Златорог',['Между рогата ми се заплете една дума. Помогни ми!','Чета листата, които падат. На този пише въпрос.']],
 math:['an_cat','#b9a0e0','🐱','Котката Плюска',['Мяу! Преброих всички кристали. Два пъти.','Имам девет живота и един въпрос. Колко прави това?']],
 hist:['an_camel','','🐫','Камилата Хатшепсут',['Вървя през тези пясъци от хиляда години. Е, почти.','Прабаба ми е носила камъни за пирамида. Питай ме! Не, аз ще питам теб.']],
 eng:['an_sheep','','🐑','Woolly the Sheep',['Baa! Hello, my friend! I have got a question for you.','Good day! A clever person! Can you help me?']]};
function road(L,r){L.fn=[];if(!X.has('bag'))return;/* the very first walks stay simple */
 const R=L.paths[0],P=[...L.shrines,...L.portals,L.school,L.village,L.castle,L.fnP].filter(Boolean),got=D().got,B=BEAST[L.id];let run=0,last=-99,n=0;
 const clear=(x,z,q)=>L.col.every(c=>Math.hypot(x-c.x,z-c.z)>c.r+q)&&!(L.lake&&L.H(x,z)<-.6);
 const K=['gate','beast','chest'];let k0=(r()*3)|0;
 for(let i=1;i<R.length&&n<9;i++){const a=R[i-1],b=R[i],d=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/d,uz=(b.z-a.z)/d;
  for(let t=0;t<d&&n<9;t+=3){const x=a.x+ux*t,z=a.z+uz*t,s=run+t;if(s<26||s-last<44||P.some(p=>Math.hypot(p.x-x,p.z-z)<19))continue;
   let k=K[(k0+n)%3],px=x,pz=z,ok=0;if(k==='gate'){ok=t>7&&d-t>7&&clear(x,z,1)&&[-1,1].every(q=>clear(x-uz*q*3.1,z+ux*q*3.1,1.4)&&Math.abs(L.H(x-uz*q*3.1,z+ux*q*3.1)-L.H(x,z))<1.2)}
   else for(const q of n%2?[1,-1]:[-1,1]){px=x-uz*q*4.6;pz=z+ux*q*4.6;if(clear(px,pz,2)){ok=1;break}}
   if(!ok)continue;const id=L.id+n;n++;last=s;if(got[id])continue;const ry=Math.atan2(x-px,z-pz);
   L.fn.push(k==='gate'?gate(L,id,x,z,Math.atan2(ux,uz)):k==='beast'?beast(L,id,px,pz,ry,B):chest(L,id,px,pz,ry))}run+=d}}
function bang(g,ch,y,c='#ffd34d'){const s=emS(ch,1.25);s.position.y=y;g.add(s);const h=X.glow(c,X.view?.()?.L?.ld.dusk?2.3:3.4);h.position.y=y;g.add(h);return s}
function chest(L,id,x,z,ry){const g=new T.Group(),c=X.kit('chest',3.6);if(c)g.add(c);const s=bang(g,'🔒',2.5);at(L,g,x,z,ry);const col={x,z,r:.9};L.col.push(col);return{k:'chest',id,x,z,g,c,s,y:2.5,col}}
function beast(L,id,x,z,ry,B){const g=new T.Group(),b=new T.Group();g.add(b);const an=NB.build(B[0],B[1],b);b.scale.setScalar(B[0]==='an_cat'?2:B[0]==='an_fox'?1.7:B[0]==='an_camel'?1.15:1.35);const y=B[0]==='an_camel'?4.6:B[0]==='an_deer'?4.4:2.8,s=bang(g,'💬',y,'#8fd8ff');at(L,g,x,z,ry);const col={x,z,r:.9};L.col.push(col);return{k:'beast',id,x,z,g,s,y,an,B,col,ph:x}}
const arch=()=>proto('arch',b=>{const st=NS.gmat('#9a9484','stone');for(const s of[-1,1]){b.box(.7,3.9,.7,st,s*2.1,1.9,0);b.box(1,.35,1,st,s*2.1,.15,0)}b.box(5.3,.6,.9,st,0,4.1,0)});
function gate(L,id,x,z,a){const g=new T.Group(),A=[];for(const s of[-1,1]){const o=arch(),v=new T.Mesh(PR.sheet||(PR.sheet=new T.PlaneGeometry(3.5,3.7)),new T.MeshBasicMaterial({color:L.ld.dusk?'#3f6fd0':'#8fd8ff',transparent:true,opacity:L.ld.dusk?.13:.3,side:T.DoubleSide,depthWrite:false,fog:false}));v.position.y=1.95;o.add(v);const wx=x+Math.cos(a)*s*3.1,wz=z-Math.sin(a)*s*3.1;o.position.set(wx,L.H(wx,wz)-.05,wz);o.rotation.y=a;g.add(o);A.push({o,v,x:wx,z:wz})}
 const s=emS('❓',1.7);s.position.set(x,L.H(x,z)+6,z);g.add(s);L.group.add(g);const cols=[];for(const q of[-5.2,-1,1,5.2])cols.push({x:x+Math.cos(a)*q,z:z-Math.sin(a)*q,r:.35});L.col.push(...cols);return{k:'gate',id,x,z,a,g,s,y:0,A,cols}}
function drop(L,f,ms=0){f.gone=1;L.fn.splice(L.fn.indexOf(f),1);D().got[f.id]=1;X.save();for(const c of f.cols||[f.col]){const i=L.col.indexOf(c);if(i>=0)L.col.splice(i,1)}setTimeout(()=>L.group.remove(f.g),ms)}
const left=L=>L.fn.length?`Изненади по този път днес: още ${L.fn.length}`:'Намери всички изненади тук за днес! Утре има нови.';
function openFind(L,f){if(f.used)return;const P=pool(L);if(!P.length)return;const p={x:f.x,y:L.H(f.x,f.z),z:f.z},c=L.ld.c;
 if(f.k==='chest')X.quiz({ico:'🔒',t:'Заключен сандък',p:'Верен отговор = повече монети',c,oneShot:1,need:1,next:()=>P[0],done:ok=>{f.used=1;f.s.visible=false;f.c?.userData.open?.();X.sparks({x:p.x,y:p.y+1.4,z:p.z},'#ffd65a',ok?26:10,7);X.cheer();X.gain(ok?8:3,ok?14:5,p);drop(L,f,1600);X.toast(say(ok?'🧰 Сандъкът се отвори!':'🧰 Ключалката поддаде, но вътре е по-малко.',left(L)),3200)}});
 else X.talk(f.B[2],f.B[3],[f.B[4][Math.random()*2|0]],()=>X.quiz({ico:f.B[2],t:f.B[3],p:'Един въпрос за из път',c,oneShot:1,need:1,next:()=>P[0],done:ok=>{f.used=1;f.s.visible=false;f.joy=ok?2.2:0;X.emo(ok?'❤️':'🙂',p);X.gain(ok?10:4,ok?12:4,p);drop(L,f,6000);L.fnA=f;X.toast(say(ok?'💛 '+f.B[3]+' се зарадва!':'🙂 Вече знаеш. Утре ще те пита нещо ново.',left(L)),3200)}}))}
function gateTick(L,f,p,d){if(L.race?.run)return;if(!f.q&&d<17){const P=pool(L).filter(short);if(!P.length){drop(L,f);return}f.q=P[0];f.o=two(f.q);f.A.forEach((A,i)=>{A.lb=X.label(X.plain(f.q.a[f.o[i]]),null,'#fff');A.lb.position.y=5.3;A.lb.scale.multiplyScalar(1.12);A.o.add(A.lb)});f.s.visible=false}
 if(!f.q||f.done)return;if(d<17&&!f.bar){f.bar=1;bar(`<small>❓ Мини под верния отговор</small><p>${X.fr(f.q.q)}</p>`)}else if(d>21&&f.bar){f.bar=0;bar('')}
 for(let i=0;i<2;i++){const A=f.A[i];if(Math.hypot(p.x-A.x,p.z-A.z)>1.75)continue;const ok=f.o[i]===f.q.c;f.done=1;X.mark(f.q,ok);X.snd(ok?'win':'no');X.sparks({x:A.x,y:L.H(A.x,A.z)+2,z:A.z},ok?'#7dffb0':'#ff7a6a',18,7);f.A.forEach((B,j)=>B.v.material.color.set(f.o[j]===f.q.c?'#3dff8a':'#ff4a3a'));
  X.gain(ok?8:3,ok?10:2,p);bar(`<small>${ok?'✅ Точно така!':'❌ Верният отговор е'}</small><p>${ok?'':X.fr(f.q.a[f.q.c])+'. '}${X.fr(f.q.e||'')}</p>`);const G=L;setTimeout(()=>{if(X.root()&&!ride)bar('')},ok?2600:4600);drop(G,f,1500);break}}
function roadTick(L,dt){const p=X.me().position,far=X.q()>1?60:95;tm+=dt;for(const f of L.fn.slice()){const d=Math.hypot(p.x-f.x,p.z-f.z);f.g.visible=d<far;if(!f.g.visible)continue;f.s.position.y=(f.k==='gate'?L.H(f.x,f.z)+6:f.y)+Math.sin(tm*2.2+f.x)*.16;if(f.an)f.an((f.ph+=dt),0,false);if(f.k==='gate')gateTick(L,f,p,d)}
 const a=L.fnA;if(a){a.ph+=dt;if(a.joy>0)a.joy-=dt;a.g.position.y=L.H(a.x,a.z)+(a.joy>0?Math.abs(Math.sin(a.joy*7))*.7:0);a.an(a.ph,0,false);if(!a.g.parent)L.fnA=null}}

/* ---------- 2a. History: the dig site and its museum ---------- */
const ART=[['🏺','Гръцка амфора','За какво са служили амфорите?',['За вино и зехтин','За писане','За облекло','За музика'],'В тези глинени съдове са пренасяли вино, зехтин и зърно с кораби.'],
 ['🪙','Римска монета','Чие лице често се вижда на римските монети?',['На императора','На готвача','На коня му','На учителя'],'Така хората в цялата империя знаели кой управлява.'],
 ['📜','Папирус','От какво се прави папирусът?',['От растение','От камък','От кожа на риба','От вълна'],'Растението папирус расте край река Нил.'],
 ['👑','Златен венец','Кой народ по нашите земи е правил прочути златни съкровища?',['Траките','Викингите','Ацтеките','Шумерите'],'Тракийски златни венци са намерени в могили из България.'],
 ['🛡️','Щит на хоплит','Кой е бил хоплитът?',['Гръцки воин','Египетски писар','Римски пекар','Тракийски певец'],'Хоплитите носели голям кръгъл щит и копие.'],
 ['🗡️','Римски меч','Как се е наричала голямата римска войскова част?',['Легион','Отбор','Клас','Караван'],'В един легион имало около 5000 войници.'],
 ['🪓','Каменна брадва','От коя епоха е каменната брадва?',['Каменната','Желязната','Космическата','Компютърната'],'Първите хора обработвали камъка, като го удряли с друг камък.'],
 ['🧱','Глинена плочка','Как се нарича писмото от Месопотамия с клинчета?',['Клинопис','Йероглифи','Кирилица','Морзов код'],'Пишели с тръстикова пръчица върху мека глина.'],
 ['🎭','Театрална маска','Къде се ражда театърът в Европа?',['В Древна Гърция','В Египет','В Китай','В Рим'],'Гръцките актьори носели маски, за да се вижда ролята им отдалеч.'],
 ['🏛️','Парче от колона','На коя богиня е посветен храмът Партенон?',['Атина','Афродита','Изида','Венера'],'Партенонът стои на Акропола и днес.'],
 ['🐎','Украса за кон','С какво са били известни траките?',['С конниците си','С пирамидите си','С карти за игра','С подводници'],'Тракийският конник е изобразен върху стотици каменни плочи.'],
 ['💍','Пръстен с печат','За какво е служел пръстенът печат?',['За подпис','За отваряне на врати','За игра','За броене'],'Притискали го във восък или глина вместо подпис.']];
const artN=()=>Object.keys(D().art).length;
const world=(P,u,v)=>{const c=Math.cos(P.ry),s=Math.sin(P.ry);return{x:P.x+u*c+v*s,z:P.z-u*s+v*c}};
function dig(L){const P=L.fnP,g=new T.Group(),b=NL.builder(),st=NS.gmat('#cdb684','stone'),wd=wood(),cl=mat('#b5402e'),wh=mat('#f0e4c8');
 /* twelve pedestals in a half circle, open to the road */
 L.fnM=[];for(let i=0;i<12;i++){const a=PI*(.04+i/11*.92),u=Math.cos(a)*11.4,v=-Math.sin(a)*10.4;b.add(new T.CylinderGeometry(.55,.7,1.15,10),st,u,.55,v);b.add(new T.CylinderGeometry(.78,.62,.2,10),st,u,1.2,v);const w=world(P,u,v);L.col.push({x:w.x,z:w.z,r:.75});L.fnM.push({u,v})}
 /* the pit: a low wooden frame, a sieve, a cart of tools and a striped shade */
 for(const s of[-1,1]){b.box(13,.22,.3,wd,0,.1,s*3.9+.4);b.box(.3,.22,8,wd,s*6.4,.1,.4);for(const k of[-1,1])b.log(.13,1.3,s*6.4,.55,k*3.9+.4,0,0,0,wd)}
 for(let i=0;i<7;i++)b.box(.62,.08,3.6,i%2?cl:wh,-1.86+i*.62,4.1,-5.6,.2,0,0);for(const s of[-1,1]){b.log(.09,4.4,s*2.1,2.1,-4,0,0,0,wd);b.log(.09,3.7,s*2.1,1.8,-7.2,0,0,0,wd)}
 b.box(3,.14,1.3,wd,0,1.1,-5.7);for(const s of[-1,1])b.box(.14,1.1,1.1,wd,s*1.3,.55,-5.7);
 g.add(b.done());at(L,g,P.x,P.z,P.ry);const t=world(P,0,-5.7);L.col.push({x:t.x,z:t.z,r:1.5});L.fnG=g;
 const sand=mat('#a8743a'),got=D().got;L.mound=[];[[-4.4,-1.2],[-1.6,1.9],[1.2,-1],[4.3,1.6],[4.6,-1.9]].forEach(([u,v],i)=>{if(got['dig'+i])return;const m=new T.Mesh(PR.md||(PR.md=NS.rockGeo(33,3,.6)),sand),q=world(P,u,v);m.scale.set(1.4,1.5,1.4);m.castShadow=m.receiveShadow=true;m.position.set(q.x,L.H(q.x,q.z)+.1,q.z);m.rotation.y=i;L.group.add(m);const f=emS('❌',.8);f.position.set(q.x,L.H(q.x,q.z)+1.7,q.z);L.group.add(f);L.mound.push({i,x:q.x,z:q.z,m,f,hp:3})});
 museum(L)}
function museum(L){const d=D();L.fnM.forEach((q,i)=>{const on=!!d.art[i];if(q.s&&q.on===on)return;if(q.s)L.fnG.remove(q.s);q.on=on;q.s=emS(on?ART[i][0]:'?',on?1.5:.75);q.s.material.opacity=on?1:.4;q.s.position.set(q.u,on?2.2:1.8,q.v);L.fnG.add(q.s)});
 if(L.fnL)L.group.remove(L.fnL);const P=L.fnP,p=world(P,0,-6),n=artN();L.fnL=X.label('🏺 Разкопките',n<12?`Музей: ${n} от 12 находки`:'Музеят е пълен!','#ffe27a');L.fnL.scale.multiplyScalar(1.3);L.fnL.position.set(p.x,L.H(p.x,p.z)+6.4,p.z);L.group.add(L.fnL)}
function shovel(L,m){if(m.b)return;m.b=1;X.swing();setTimeout(()=>{m.b=0;if(!X.live(L))return;m.hp--;X.snd('hit');X.sparks({x:m.x,y:L.H(m.x,m.z)+.8,z:m.z},'#e0bb74',14,5);m.m.scale.multiplyScalar(.86);if(m.hp<=0)find(L,m)},420)}
function find(L,m){const d=D(),miss=ART.map((_,i)=>i).filter(i=>!d.art[i]),i=miss.length?miss[(m.i*5+d.d.length+artN())%miss.length]:-1,A=ART[i],q=A?{k:'fnd',q:A[2],a:A[3],c:0,e:A[4]}:pool(L)[0];if(!q)return;
 X.quiz({ico:A?A[0]:'🏺',t:A?A[1]:'Още една находка',p:A?'Отговори вярно и находката отива в музея':'Музеят е пълен, но пясъкът пази още',c:L.ld.c,oneShot:1,need:1,next:()=>q,done:ok=>{const p={x:m.x,y:L.H(m.x,m.z),z:m.z};if(!ok){m.hp=1;X.toast(say('🖌️ Почти! Копни още веднъж','Вече знаеш отговора. Опитай пак!'),3000);return}
  L.group.remove(m.m);L.group.remove(m.f);L.mound.splice(L.mound.indexOf(m),1);D().got['dig'+m.i]=1;if(A)D().art[i]=1;X.save();museum(L);X.cheer();X.snd('win');X.sparks({x:m.x,y:p.y+1.2,z:m.z},'#ffd65a',30,7);const all=A&&artN()===12;X.gain(all?40:12,all?150:15,p);
  X.toast(say(all?'🏛️ Събра всички 12 находки! +150 🪙':A?`${A[0]} ${A[1]} е в музея!`:'🏺 Браво!',L.mound.length?`Остават ${L.mound.length} места за копаене днес`:'Утре вятърът ще открие нови места.'),3800)}})}

/* ---------- 2b. English: the word garden ---------- */
const WORDS=[['🍎','apple','ябълка'],['🍐','pear','круша'],['🍌','banana','банан'],['🍞','bread','хляб'],['🧀','cheese','сирене'],['🥚','egg','яйце'],['🐟','fish','риба'],['🐱','cat','котка'],['🐶','dog','куче'],['🐴','horse','кон'],['🐮','cow','крава'],['🐷','pig','прасе'],['🦆','duck','патица'],['🐻','bear','мечка'],['🦁','lion','лъв'],['🐵','monkey','маймуна'],['🐸','frog','жаба'],['🏠','house','къща'],['📖','book','книга'],['✏️','pencil','молив'],['⚽','ball','топка'],['🚲','bicycle','велосипед'],['🚗','car','кола'],['🚂','train','влак'],['✈️','plane','самолет'],['🚢','ship','кораб'],['🌳','tree','дърво'],['🌸','flower','цвете'],['☀️','sun','слънце'],['🌙','moon','луна'],['⭐','star','звезда'],['☂️','umbrella','чадър'],['🔑','key','ключ'],['⏰','clock','часовник'],['🎩','hat','шапка'],['👟','shoe','обувка'],['👕','shirt','риза'],['🎸','guitar','китара'],['🎁','present','подарък'],['🪑','chair','стол']];
const wordN=()=>Object.keys(D().wd).length;
function garden(L){const P=L.fnP,g=new T.Group(),b=NL.builder(),st=NS.gmat('#d8d2c2','stone'),re=mat('#c8202c'),wh=mat('#f6f1e6');
 L.fnS=[];for(let i=0;i<5;i++){const a=PI*(.08+i/4*.84),u=Math.cos(a)*5.8,v=-Math.sin(a)*9.6;b.add(new T.CylinderGeometry(1.5,1.7,.35,16),i%2?re:wh,u,.12,v);b.add(new T.CylinderGeometry(1.15,1.3,.3,16),i%2?wh:re,u,.4,v);const w=world(P,u,v);L.fnS.push({x:w.x,z:w.z})}
 /* a bell to ring in the middle, flower beds between the stands */
 for(const s of[-1,1])b.box(.28,3,.28,re,s*.9,1.5,2);b.box(2.4,.3,.5,re,0,3.05,2);b.add(new T.CylinderGeometry(.22,.55,.75,16),NS.gmat('#d8a83c','plain',{metalness:.6,roughness:.35}),0,2.35,2);b.add(new T.CylinderGeometry(1.5,1.6,.25,18),st,0,.1,2);
 const C=['#ff7ab8','#ffd24a','#ffffff','#8a6cff'].map(c=>mat(c));for(let i=0;i<4;i++){const a=PI*(.185+i/4*.84);for(let k=0;k<9;k++){const u=Math.cos(a+(k%3-1)*.05)*(5+(k/3|0)*.7),v=-Math.sin(a+(k%3-1)*.05)*(8+(k/3|0)*1.1);b.add(new T.SphereGeometry(.24,7,5),C[(i+k)%4],u,.5+(k%2)*.15,v)}}
 g.add(b.done());at(L,g,P.x,P.z,P.ry);L.fnG=g;const w=world(P,0,2);L.fnW={x:w.x,z:w.z};for(const s of[-1,1]){const q=world(P,s*.9,2);L.col.push({x:q.x,z:q.z,r:.35})}gLabel(L)}
function gLabel(L){if(L.fnL)L.group.remove(L.fnL);const w=L.fnW;L.fnL=X.label('🔔 Word garden',`Думи: ${wordN()} от ${WORDS.length}`,'#ffe27a');L.fnL.position.set(w.x,L.H(w.x,w.z)+5,w.z);L.group.add(L.fnL)}
function gStart(L){if(L.fnR)return;X.snd('open');X.hush(true);L.fnR={i:0,n:6,ok:0,t:0,seen:[]};if(L.fnL)L.fnL.visible=false;const G=X.view();L.fnR.dist=G.dist;G.dist=Math.max(G.dist,innerWidth<innerHeight?21:16);gNext(L)}
function gNext(L){const R=L.fnR;gClear(L);if(R.i>=R.n)return gEnd(L);const d=D().wd,un=WORDS.filter(w=>!R.seen.includes(w)),fresh=shuf(un.filter(w=>!d[w[1]])),old=shuf(un.filter(w=>d[w[1]])),w=(R.i%3===2&&old.length?old:fresh.length?fresh:old)[0],o=shuf(WORDS.filter(q=>q!==w)).slice(0,4).concat([w]),pic=R.i<3;R.seen.push(w);R.w=w;R.pic=pic;R.miss=0;R.lock=0;R.set=shuf(o).map((q,i)=>{const s=L.fnS[i],e=pic?emS(q[0],2.6):X.label(q[1],null,'#fff');if(!pic)e.scale.multiplyScalar(1.3);e.position.set(s.x,L.H(s.x,s.z)+(pic?2.3:2.6),s.z);L.group.add(e);return{q,e,x:s.x,z:s.z}});gBar(L);if(pic)speak(w[1])}
function gBar(L,t){const R=L.fnR,e=bar(`<small>🔔 ${Math.min(R.i+1,R.n)} от ${R.n} · ✨ ${R.ok}${R.i?'':' · Изтичай до него!'}</small><p>${t||(R.pic?`Find: <b>${X.esc(R.w[1])}</b> <span class="fnV" role="button" tabindex="0" aria-label="Чуй думата">🔊</span>`:`Коя дума е <b>${R.w[0]} ${X.esc(R.w[2])}</b>?`)}</p>`,()=>gStop(L));const v=e.querySelector('.fnV');if(v)v.onclick=()=>speak(R.w[1])}
function gClear(L){(L.fnR?.set||[]).forEach(s=>L.group.remove(s.e));if(L.fnR)L.fnR.set=[]}
function gStop(L){if(!L.fnR)return;gClear(L);X.view().dist=L.fnR.dist;L.fnR=null;if(L.fnL)L.fnL.visible=true;bar('');X.hush(false)}
function gEnd(L){const R=L.fnR,d=D(),first=!d.got.wg,rec=R.ok===R.n&&(!d.wb||R.t<d.wb);gStop(L);d.got.wg=1;if(rec)d.wb=R.t;X.save();gLabel(L);X.cheer();X.snd('win');X.gain(R.ok*4,first?R.ok*6:R.ok,X.me().position);X.toast(say(`🔔 ${R.ok} от ${R.n} от първия път · ${R.t.toFixed(0)} сек${rec?' · 🏅 рекорд!':''}`,`Научени думи: ${wordN()} от ${WORDS.length}`),4600)}
function gTick(L,dt){const R=L.fnR,p=X.me().position;R.t+=dt;if(Math.hypot(p.x-L.fnP.x,p.z-L.fnP.z)>34)return gStop(L);R.set.forEach((s,i)=>{if(R.pic)s.e.position.y=L.H(s.x,s.z)+2.3+Math.sin(tm*3+i)*.14});
 if(R.lock>0){R.lock-=dt;if(R.lock<=0){if(R.next){R.next=0;R.i++;gNext(L)}else gBar(L)}return}
 for(const s of R.set){const near=Math.hypot(p.x-s.x,p.z-s.z)<1.9;if(!near){s.in=0;continue}if(s.in)continue;s.in=1;const ok=s.q===R.w;X.snd(ok?'coin':'no');X.sparks({x:s.x,y:L.H(s.x,s.z)+2,z:s.z},ok?'#7dffb0':'#ff7a6a',16,6);speak(s.q[1]);
  if(ok){if(!R.miss){R.ok++;D().wd[R.w[1]]=1}R.next=1;R.lock=1.1;gBar(L,`✅ ${R.w[0]} <b>${R.w[1]}</b> = ${R.w[2]}`)}else{R.miss=1;R.lock=1.9;gBar(L,`❌ ${s.q[0]} <b>${s.q[1]}</b> = ${s.q[2]}`)}break}}

/* ---------- 3. the flying ship over the village ---------- */
let ride=null,tm=0;
function ship(){return proto('ship',b=>{const w1=wood('#8a5a30'),w2=wood('#5b3820'),wq=window.nkWood?.on,gold=NS.gmat(wq?'#8a6c34':'#d8a83c','plain',{metalness:.55,roughness:.4}),A=mat(wq?'#6e2c26':'#c8322e'),B=mat(wq?'#a89878':'#f4ead2'),bl=mat(wq?'#3a4a58':'#2f6fb8',{side:T.DoubleSide});
 /* hull: ribs of planks from bow to stern */
 for(let i=0;i<15;i++){const f=i/14*2-1,z=f*7,w=2.35*Math.pow(1-Math.pow(Math.abs(f),2.6),.55)+.25,lift=f>0?f*f*1.5:f*f*.9;b.box(w*2,.22,1.06,w1,0,lift*.35,z);for(const s of[-1,1]){b.box(.2,1.25,1.08,i%2?w1:w2,s*(w+.02),lift*.45+.25,z,0,0,-s*.12);b.box(.26,.16,1.1,gold,s*(w+.12),lift*.45+.95,z)}b.box(w*1.5,.7,1.06,w2,0,-.45+lift*.4,z);b.box(w*.8,.6,1.06,w2,0,-1+lift*.45,z)}
 b.add(new T.ConeGeometry(.28,3.2,10),gold,0,1.35,8.4,PI/2-.25,0,0);b.box(3,1.7,2.2,w2,0,1.5,-5.4);b.box(3.5,.2,2.7,w1,0,2.4,-5.4);for(const s of[-1,1])b.box(.7,.7,.1,NL.M.glow(),s*.8,1.6,-4.26);
 /* the striped balloon */
 for(let i=0;i<12;i++){const g=new T.SphereGeometry(1,5,16,i/12*PI*2,PI/6);g.rotateX(PI/2);g.scale(3.9,3.7,8.2);b.add(g,i%2?A:B,0,10.4,0)}
 for(const z of[-6.2,0,6.2]){const k=Math.sqrt(1-Math.pow(z/8.2,2)),t=new T.TorusGeometry(1,.025,6,36);t.scale(3.95*k,3.75*k,4);b.add(t,gold,0,10.4,z)}
 for(const s of[-1,1])for(const z of[-4.6,-1.5,1.8,4.8]){const x0=s*2,y0=1.4,x1=s*2.5,y1=7.9,l=Math.hypot(x1-x0,y1-y0);b.log(.05,l,(x0+x1)/2,(y0+y1)/2,z,0,0,-Math.atan2(x1-x0,y1-y0),w2)}
 /* side sails and the tail */
 for(const s of[-1,1]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,2,s*5,1.4,-.6,0,0,-1.8, s*5,1.4,-.6,s*3.6,.5,-2.6,0,0,-1.8],3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));g.computeVertexNormals();b.add(g,bl,s*2.4,.6,-1)}
 const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute([0,-2.6,0,0,2.8,-1.2,0,2,-4,0,-2.6,0,0,2,-4,0,-2.2,-3.4],3));f.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));f.computeVertexNormals();b.add(f,bl,0,10.4,-7)})}
function dock(L){const {x,z}=DOCK,g=new T.Group(),b=NL.builder(),wd=wood(),y=SHIP.y-1.6;
 /* a tall landing tower with a stair winding up */
 for(const u of[-1,1])for(const v of[-1,1])b.log(.24,y,u*1.8,y/2,v*1.8,0,0,0,wd);for(let i=1;i<5;i++){const h=y*i/5;for(const s of[-1,1]){b.log(.13,3.8,0,h,s*1.8,0,0,PI/2,wd);b.log(.13,3.8,s*1.8,h,0,PI/2,0,0,wd)}}
 for(let i=0;i<40;i++){const a=i*.36,h=.4+i*(y-.8)/40;b.box(1.5,.1,.5,NL.M.plank(),Math.cos(a)*1.05,h,Math.sin(a)*1.05,0,-a,0)}
 b.box(5.4,.25,5.4,NL.M.plank(),0,y,0);for(const s of[-1,1]){b.box(.14,.9,5.4,wd,s*2.65,y+.5,0)}b.box(5.4,.9,.14,wd,0,y+.5,-2.65);
 b.box(.1,3.4,.1,wd,2.6,y+2,-2.6);b.box(1.7,.95,.06,mat('#c8322e'),1.75,y+3.2,-2.6);g.add(b.done());at(L,g,x,z,0);L.col.push({x,z,r:2.7});
 const lb=X.label('🎈 Летящият кораб','Качи се и обиколи селото!','#ffe27a');lb.position.set(x,L.H(x,z)+6.4,z+3.4);L.group.add(lb);
 const o=ship();L.group.add(o);L.ship={o,a:0,w:20,off:0};place(L)}
/* a = how far around the village (0..1), off = left or right of the middle line */
function place(L){const S=L.ship,q=-PI/2+S.a*PI*2,R=SHIP.r-S.off,edge=Math.min(1,Math.min(S.a,1-S.a)*14),R1=S.a?R:SHIP.r;S.x=Math.cos(q)*R1;S.z=Math.sin(q)*R1-(1-edge)*4.6;S.y=SHIP.y+edge*3+Math.sin(tm*.9)*.35;S.h=Math.atan2(-Math.sin(q),Math.cos(q));S.o.position.set(S.x,S.y,S.z);S.o.rotation.set(Math.sin(tm*.7)*.015,S.h,Math.sin(tm*.8)*.03+(S.bank||0))}
function shipTick(L,dt){const S=L.ship;if(ride)return rideTick(L,dt);const p=X.me().position,near=Math.hypot(p.x-DOCK.x,p.z-DOCK.z)<26;S.off*=.96;if(S.a>0){S.a+=dt/75*(near?6:1);if(S.a>=1){S.a=0;S.w=35}}else if((S.w-=dt)<0&&!near)S.a=.0001;place(L)}
function board(L){const S=L.ship,N=5,P=X.any().filter(q=>short(q)&&!/\d\s*[·:+−\-*\/]\s*\d|пресметн|изчисл/i.test(X.plain(q.q)));/* no sums while steering */if(S.a>0)return X.toast('🎈 Корабът вече се връща. Само секунда!',2200);if(!X.has('bag')||P.length<N)return X.toast(say('🎈 Още не','Вземи първата си руна и корабът ще те вземе на борда.'),3200);
 X.talk('🎈','Капитан Вихър',['Качвай се на борда! Ще прелетим над цялото селце.','По пътя има пет чифта облачни пръстени. Завий наляво или надясно, към верния отговор!'],null,[['🎈 Излитаме!',()=>fly(L,P.slice(0,N))],['После',()=>{}]])}
function fly(L,Q){const G=X.view();X.unride();G.move=null;G.root.querySelector('.gPrompt')?.remove();X.root().classList.add('fnFly');
 ride={L,Q,i:-1,ok:0,lane:0,lock:0,dist:G.dist,pitch:G.pitch,yaw:G.yaw,from:{x:DOCK.x,z:DOCK.z+5}};
 G.busy={key:k=>{if(k==='arrowleft'||k==='a')ride.lane=1;else if(k==='arrowright'||k==='d')ride.lane=-1},esc:()=>land(false)};ride.busy=G.busy;G.dist=innerWidth<innerHeight?23:17;G.pitch=.2;X.snd('open');ring(L)}
const gA=i=>(i+1)/(ride.Q.length+.85);
const ringM=()=>new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.92,fog:false});
/* the next pair of rings; the first answer is always the one on the left */
function ring(L){const R=ride;(R.rings||[]).forEach(o=>L.group.remove(o));R.rings=[];R.i++;R.lane=0;if(R.i>=R.Q.length){bar('<small>🎈 Кацаме!</small><p>Дръж се здраво</p>');return}
 const q=R.Q[R.i];R.o=two(q);const a=-PI/2+gA(R.i)*PI*2;R.o.forEach((ai,j)=>{const r=SHIP.r-(j?-1:1)*8.4,g=new T.Group(),t=new T.Mesh(PR.ring||(PR.ring=new T.TorusGeometry(7.2,.5,8,40)),ringM());g.add(t);const lb=X.label(X.plain(q.a[ai]),null,'#ffffff');lb.position.y=10.4;lb.scale.multiplyScalar(2.6);g.add(lb);g.position.set(Math.cos(a)*r,SHIP.y+7,Math.sin(a)*r);g.rotation.y=-a;g.userData.t=t;L.group.add(g);R.rings.push(g)});rBar()}
function rBar(){const R=ride,q=R.Q[R.i],e=bar(`<small>🎈 ${R.i+1} от ${R.Q.length} · ✨ ${R.ok}</small><p>${X.fr(q.q)}</p><div class="fnL">${R.o.map((ai,j)=>`<button type="button" data-ln="${j?-1:1}">${j?'':'◀ '}${X.fr(q.a[ai])}${j?' ▶':''}</button>`).join('')}</div>`,()=>land(false));e.querySelectorAll('[data-ln]').forEach(b=>b.onclick=()=>{R.lane=+b.dataset.ln;lit()})}
function lit(){X.root().querySelectorAll('.fnB [data-ln]').forEach(b=>b.classList.toggle('on',+b.dataset.ln===ride.lane))}
function rideTick(L,dt){const R=ride,S=L.ship,G=X.view(),me=X.me();if(G.L!==L||G.busy!==R.busy)return land(false);
 if(Math.abs(G.joy?.x||0)>.4){const l=G.joy.x>0?-1:1;if(l!==R.lane){R.lane=l;lit()}}if(R.lane!==R.sh){R.sh=R.lane;lit()}
 const T1=62,g=R.i<R.Q.length?gA(R.i):2;S.a+=dt/T1*(R.lock>0?.45:1);const w=R.lane*8.4,o0=S.off;S.off+=Math.max(-7*dt,Math.min(7*dt,w-S.off));S.bank=(S.bank||0)*.94+((S.off-o0)/Math.max(dt,.001)*.018)*.06;
 if(R.lock>0){R.lock-=dt;if(R.lock<=0)ring(L)}
 else if(S.a>=g){const q=R.Q[R.i],j=S.off>=0?0:1,ok=(R.lane||Math.abs(S.off)>2)&&R.o[j]===q.c;if(ok)R.ok++;X.mark(q,ok);X.snd(ok?'win':'no');R.rings.forEach((r,k)=>r.userData.t.material.color.set(R.o[k]===q.c?'#4dff9a':'#ff6a5a'));if(ok)X.sparks({x:S.x,y:S.y+3,z:S.z},'#ffd65a',30,9);bar(`<small>${ok?'✅ Точно така!':'❌ Верният отговор е'}</small><p>${ok?'':X.fr(q.a[q.c])+'. '}${X.fr(q.e||'')}</p>`,()=>land(false));R.lock=ok?1.6:3.2}
 if(S.a>=1)return land(true);place(L);
 const s=Math.sin(S.h),c=Math.cos(S.h);me.position.set(S.x+s*2.6,S.y+.55,S.z+c*2.6);me.rotation.y=S.h;let dy=S.h+PI-G.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));G.yaw+=dy*Math.min(1,dt*2.4)}
function land(done){const R=ride;if(!R)return;ride=null;const G=X.view(),L=R.L,S=L.ship;R.rings.forEach(o=>L.group.remove(o));S.a=0;S.off=0;S.bank=0;S.w=35;place(L);bar('');X.root()?.classList.remove('fnFly');if(G.busy===R.busy)G.busy=null;G.dist=R.dist;G.pitch=R.pitch;if(G.L!==L)return;G.yaw=0;G.camP=null;const me=X.me();me.position.set(R.from.x,L.H(R.from.x,R.from.z),R.from.z);me.rotation.y=0;G.yaw=PI;
 if(!done)return;const d=D(),first=!d.got.ship;d.got.ship=1;X.save();X.cheer();X.gain(R.ok*4,first?R.ok*6+10:R.ok,me.position);X.toast(say(`🎈 ${R.ok} от ${R.Q.length} верни пръстена!`,first?'Капитан Вихър те чака и утре с нови въпроси.':'Пълната награда е веднъж на ден, но летенето е винаги.'),4600)}

/* ---------- one door for the game ---------- */
const guard=(n,f)=>{try{return f()}catch(e){console.error('finds',n,e)}};
function spawn(L){if(!X||!L||L.ld?.cave||L.ld?.my)return;let s=[...(L.id+X.today())].reduce((a,c)=>(a*31+c.charCodeAt(0))%2147483647,7)||1;const r=()=>(s=s*16807%2147483647)/2147483647;bar('');
 if(L.id==='hub')return guard('dock',()=>dock(L));if(!L.ld?.sub)return;if(L.fnP)guard('place',()=>L.id==='hist'?dig(L):garden(L));guard('road',()=>road(L,r))}
function tick(L,dt){if(!X)return;guard('tick',()=>{if(L.ship){tm+=dt;shipTick(L,dt)}if(L.fn)roadTick(L,dt);if(L.fnR)gTick(L,dt)})}
function near(L,p,chk){if(L.race?.run||L.fnR)return;const a=(o,r,k)=>chk(Math.hypot(p.x-o.x,p.z-o.z)-r,{kind:'life',k:'fnd',f:k,o});if(L.ship)a(DOCK,6.5,'ship');(L.fn||[]).forEach(f=>{if(f.k!=='gate'&&!f.used)a(f,3.4,f.k)});(L.mound||[]).forEach(m=>a(m,2.5,'mound'));if(L.fnW)a(L.fnW,3.4,'bell')}
const word=t=>({ship:'🎈 Качи се на кораба',chest:'🔒 Отключи сандъка',beast:`💬 Поговори с ${t.o.B?.[2]||''}`,mound:'⛏️ Копай',bell:'🔔 Удари камбаната'})[t.f]||'';
function act(L,t){if(t.f==='ship')board(L);else if(t.f==='mound')shovel(L,t.o);else if(t.f==='bell')gStart(L);else openFind(L,t.o)}
function map(L,em){if(L.ship)em(DOCK,'🎈');if(L.fnP)em(L.fnP,L.id==='hist'?'🏺':'🔔')}
const open=id=>(id==='hist'||id==='eng')&&!!X&&X.has('bag');
const tag=id=>id==='hist'?`🏺 Разкопки · ${artN()} от 12`:`🔔 Думи · ${wordN()} от ${WORDS.length}`;
const CSS=`#nkG .fnB{pointer-events:auto}#nkG:has(.fnB) .gGoal{visibility:hidden}#nkG .fnB small+p{margin-top:3px}#nkG .fnV{display:inline-block;padding:2px 8px;border-radius:9px;background:#ffffff24;cursor:pointer}
#nkG .fnL{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px -30px 0 0}#nkG .lfRace.fnB .fnL button{position:static;width:auto;height:auto;min-height:44px;padding:6px 10px;border-radius:12px;font-size:16px;font-weight:800;background:#ffffff1f;border:2px solid #ffffff40;color:#fff}#nkG .lfRace.fnB .fnL button.on{background:#d8a83c;color:#2a1a08;border-color:#ffe9a8}
#nkG.fnFly .gMis,#nkG.fnFly .gJump{visibility:hidden}@media(max-width:640px){#nkG .lfRace.fnB .fnL button{font-size:15px}}`;
window.nkFinds={init(t,x,lf){T=t;X=x;LF=lf;NL=window.nkLook;NS=window.nkScenery;NB=window.nkBeasts;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);return this},lay,spawn,tick,near,word,act,map,open,tag,qs,BANK,ART,WORDS,_ride:()=>ride,_d:()=>D(),_mus:L=>museum(L)};
})();
