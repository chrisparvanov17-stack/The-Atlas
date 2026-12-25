/* Game 2: the rune teaches before the fight. It lights up and shows the lesson in a few short pictures, asks nothing,
   and at the end tells the weakness of the guardian. window.nkRune, `RN` in nikol-game.js.
   R[lesson] = {w: the idea that hurts the guardian most, wt: its name, f: {idea in nikol-teach.js: short facts}}.
   The facts must hold the right answer of every question of the lesson (tools/check-runes.cjs checks it), because the guardian asks
   only what the rune showed. A lesson without an entry here keeps its long scroll. */
(()=>{'use strict';
let X;
const R={
g14:{w:3,wt:'годината и сезоните',f:{
 0:['Земята е *третата* планета от Слънцето.','Тя е между Венера и Марс.'],
 1:['Земята е *кълбо, леко сплеснато при полюсите*.','Експедицията на *Фернандо Магелан* обиколи света и го доказа.'],
 2:['Едно завъртане около оста трае *24 часа*.','Затова има ден и нощ.'],
 3:['Една *обиколка около Слънцето* трае *365 дни и 6 часа*. Това е една година.','Земята обикаля *с наклонена ос*, затова има сезони.','*22 юни* е лятното слънцестоене, най-дългият ден.'],
 4:['Между двата тропика е *горещият пояс*.','Там слънчевите лъчи падат най-право.']}},
g15:{w:1,wt:'плочите на литосферата',f:{
 0:['Отвън навътре: *кора, мантия, ядро*.','Кората е най-тънка *под океаните*.','*Мантията* заема най-голям обем.','Ядрото е най-горещо, *до 6000°C*.'],
 1:['„Литос“ значи *камък*.','Литосферата е разделена на плочи. На границите им има *земетресения и вулкани*.'],
 2:['*Хидросферата* е водната обвивка: океани, морета, реки.','Атмосферата е въздухът около нас.'],
 3:['Педосферата е почвата. Няма я *в ледените и пясъчните пустини*.','Биосферата е всичко живо.']}},
g16:{w:3,wt:'формите на брега',f:{
 0:['Континентите са *7*.','Най-големият е *Азия*, а най-малкият е Австралия.'],
 1:['Някога сушата била два огромни континента.','Лавразия: *С. Америка, Европа и Азия*.','Гондвана: Африка, Ю. Америка, Австралия и Антарктида.'],
 2:['Водата покрива *2/3* от Земята.','*Тихият* океан е най-големият.','*Северният ледовит* океан е най-малкият и е покрит с лед.'],
 3:['*Полуостров*: вода от три страни. Остров: вода от всички страни.','*Провлак*: тясна ивица суша, която свързва две по-големи.']}},
g20:{w:4,wt:'височините',f:{
 0:['Релефът е *всички неравности на земната повърхност*: планини, долини, равнини.'],
 1:['Мраморът е *видоизменен варовик*: топлината и натискът са го променили.','Гранитът е огнена скала, а варовикът е утаена.'],
 2:['Горива са *нефтът*, въглищата и природният газ.','От каолин се прави *порцелан*.'],
 3:['Вътрешните сили издигат планините.','*Външните* сили, вода, вятър и лед, дълбаят пещерите.'],
 4:['*Низина*: равно място *до 200 м*, най-ниското.','Планина: *над 500 м*.','*Котловина*: поле, оградено от планини.']}},
n17:{w:4,wt:'отразената светлина',f:{
 0:['Светлината върви *по права линия*.','Светлинен лъч е *права линия, по която върви светлината*.'],
 1:['Източник е това, което *свети само*: Слънцето, лампата, *свещта*.','Огледалото и прозорецът не са източници.'],
 2:['*Стъклото*, въздухът и водата са прозрачни.','*Водата поглъща светлината* повече от въздуха. Затова дълбоко в морето е тъмно.'],
 3:['Тялото спира светлината и зад него има *сянка*.','Малък източник: само сянка. Голям, като Слънцето: *плътна сянка и полусянка*.'],
 4:['Луната не е източник. Тя *отразява светлината на Слънцето*.','Предметите *разсейват светлината* навсякъде. Затова ги виждаме от всички страни.']}},
n19:{w:3,wt:'кометите и падащите звезди',f:{
 0:['*Слънцето* е в центъра. Всичко обикаля около него.','Земята има само *1* спътник: Луната.'],
 1:['Най-близо до Слънцето е *Меркурий*.','После: Венера, Земя, Марс, Юпитер, Сатурн, Уран и Нептун.'],
 2:['Четирите отвън са гиганти от газ: *Юпитер, Сатурн, Уран, Нептун*.','Най-далеч от Слънцето е *Нептун*.'],
 3:['Астероидният пояс е *между Марс и Юпитер*.','*Кометите* имат опашка. Наричат ги „опашати звезди“.','„Падащите звезди“ са *метеори, които изгарят в атмосферата*.']}},
n20:{w:2,wt:'орбитата на Луната',f:{
 0:['Гравитацията е *взаимното привличане на телата*. Открил я е *Нютон*.','*Земята ги привлича с голямата си маса*, затова телата падат към нея.'],
 1:['По-голяма маса: по-силно привличане.','По-голямо разстояние: привличането *намалява*.'],
 2:['Първата космическа скорост е *~8 km/s*. С нея тялото вече не пада.','Луната *има голяма скорост и обикаля по орбита*. Затова не пада.'],
 3:['Планетите обикалят *около Слънцето*.','Най-бързо го обикаля *Меркурий*, защото е най-близо.']}},
n21:{w:2,wt:'тайните на Луната',f:{
 0:['Земята е на *~150 млн. км* от Слънцето.','Тя има въздух, много вода и твърда повърхност.'],
 1:['Половината, наклонена към Слънцето, има лято.','Всяка четвърта година е високосна и има *366* дни.'],
 2:['Луната е на *~384 хил. км* от нас. На нея *не* може да се диша: няма въздух.','Тя се *завърта веднъж около оста си, докато обиколи Земята*. Затова виждаме все една и съща страна.'],
 3:['*Новолуние*: светлата страна е обърната от нас и не виждаме Луната.','Пълнолуние: виждаме цялата ѝ светла страна.'],
 4:['Слънчево затъмнение: *Луната* застава между Слънцето и Земята.','Лунно затъмнение: Земята е по средата. Става само *при пълнолуние*.']}},
b8:{w:2,wt:'преносното значение',f:{
 0:['Тълковният речник обяснява думите. На първо място стои *основното* значение.','То има цифра 1.'],
 1:['Прякото значение е истинското.','*Лятната буря* счупи клоните: това може да се нарисува точно така.'],
 2:['Пренасяме името на един предмет върху друг. Това е *преносно* значение.','„*В гърдите му бушуваше буря от чувства*“: буря значи силно вълнение.','„Море от хора“ значи *много хора на едно място*.'],
 3:['*Сходство*: едното прилича на другото. Едър човек, „истинска мечка“.','*Връзка*: двете са заедно. „Изпи една чаша“, а пием водата в нея.'],
 4:['*Многозначна* е дума с повече от едно значение.','*Значенията ѝ имат смислова връзка* помежду си.']}},
b9:{w:4,wt:'омонимите',f:{
 0:['*Синоними*: звучат различно, а значат почти едно и също.','Красив, хубав, чудесен.'],
 1:['Синонимите се нареждат в ред.','Умен, разумен, *мъдър*, интелигентен.'],
 2:['*Антоними*: думи с противоположни значения.','*Война и мир*, ден и нощ, твърд и мек.'],
 3:['*Контекстови антоними* са обратни само в един текст.','Принцеса и бабичка в стихотворението на Валери Петров.'],
 4:['*Омоними*: звучат еднакво, а значенията им нямат нищо общо. *Град* от лед и град с улици.','*Значенията на многозначната дума са свързани по смисъл, а на омонимите не*.']}},
b10:{w:5,wt:'разликата между нова дума и нова форма',f:{
 0:['*Морфема* е най-малката част на думата, която носи смисъл.','гор-ск-и има три морфеми.'],
 1:['Сродните думи имат обща част: *коренът*.','гора, горски, горичка: коренът е „гор“.'],
 2:['*Представка* стои пред корена: *пре*-писвам.','*Наставка* стои след корена: учи-*тел*.'],
 3:['Окончанието показва *формата: род, число, лице*.','книга, книги: сменя се само краят.'],
 4:['Махни члена, после окончанието. Остава основата.','книг-а-та: основата е *книг-*'],
 5:['*Словообразувателните* морфеми правят нова дума: уча, учител.','Град и градове е *нова форма на същата дума*.']}},
b11:{w:5,wt:'малкото тире',f:{
 0:['Първо търсим *корена*, с помощта на сродните думи.','пиша, писмо, написвам: коренът е „пис“.'],
 1:['После вървим отзад напред: член, окончание, наставка.','гор-ичк-а-та'],
 2:['*Сменяме формата на думата*. Каквото се смени, е окончание.','черв-ен-а, черв-ен-о: „-ен-“ остава, значи е *наставка*.'],
 3:['Сложната дума има *два* корена.','Между тях стои съединителна гласна. В „синеок“ тя е *-е-*, в „дървосекач“ е *-о-*.'],
 4:['Едната част обяснява другата? Пишем слято.','ученик от пети клас: *петокласник*'],
 5:['Пишем с тире, *когато може да се вмъкне „и“ между частите*.','черен и бял: *черно-бял*']}}};
const has=k=>!!R[k]&&!!window.nkTeach?._.E[k];
/* true for a question about the idea the guardian fears */
const weak=q=>!!R[q.k]&&window.nkTeach._.keyOf(q)===q.k+'|'+R[q.k].w;
const word=k=>R[k]?.wt||'';
const GL='<svg viewBox="0 0 64 96" width="46" height="69" aria-hidden="true"><path d="M18 6v84M18 10l28 18-28 18M18 46l28 40" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const b=t=>X.esc(t).replace(/\*([^*]+)\*/g,'<b>$1</b>');
/* o: k lesson, n its name, no its number, c colour, fight(), scroll() opens the long version */
function open(o){const G=X.view(),r=R[o.k],TC=window.nkTeach._,cards=Object.keys(r.f).map(i=>({i:+i,f:r.f[i]})),N=cards.length+1;let i=0;
 const ov=document.createElement('div');ov.className='gOv rnOv';ov.innerHTML=`<div class="rnS${X.calm()?'':' in'}" role="dialog" aria-label="Руна" style="--c:${o.c}"></div>`;G.root.append(ov);const s=ov.firstChild;X.snd('open');X.light?.();
 const fin=()=>{X.hush();ov.remove();G.busy=null};
 const show=()=>{const c=cards[i],dots=Array.from({length:N},(_,j)=>`<i class="${j<=i?'on':''}"></i>`).join(''),head=`<div class="rnH"><span class="rnG">${GL}</span><div><small>Руна ${o.no} · ${X.esc(o.n)}</small><h2>${c?X.esc(TC.name(o.k+'|'+c.i)):'Слабостта на пазителя'}</h2></div></div>`;
  s.innerHTML=head+(c?`<div class="tcP">${TC.pic(TC.E[o.k][c.i][1])}</div><ul>${c.f.map(t=>`<li>${b(t)}</li>`).join('')}</ul>`:`<div class="rnW"><i>🎯</i><p>Той се бои от <b>${X.esc(r.wt)}</b>. Верен отговор за това го удря двойно.</p></div><p class="rnT">Пазителят пита само за това, което руната ти показа.</p>`)+
   `<div class="rnD">${dots}</div><div class="rnN"><button class="gB s" type="button" data-n="b">${i?'‹ Назад':'Затвори'}</button>${c?'<button class="gB" type="button" data-n="n">Напред ›</button>':'<button class="gB" type="button" data-n="n">⚔️ Към пазителя</button>'}</div>${c?'':'<button class="rnL" type="button" data-n="s">Искам да прочета целия урок</button>'}`;s.scrollTop=0};
 const go=()=>{if(i<N-1){i++;X.snd('coin');show()}else{fin();o.fight()}},back=()=>{if(i){i--;show()}else fin()};
 ov.addEventListener('click',e=>{e.stopPropagation();const q=e.target.closest('[data-n]');if(!q)return;if(q.dataset.n==='s'){fin();o.scroll()}else q.dataset.n==='n'?go():back()});
 G.busy={key:k=>{if(k==='arrowright'||k==='enter'||k==='e'||k===' ')go();else if(k==='arrowleft')back()},esc:fin};show()}
const css=`#nkG .rnS{--g:#ffcf7a;width:min(620px,100%);max-height:100%;overflow:auto;box-sizing:border-box;padding:20px 24px 18px;color:#f1eadb;background:linear-gradient(160deg,#34383c,#1d2023 60%,#15171a);border:1px solid #6a6254;border-radius:10px;box-shadow:0 0 0 5px #16181a,0 0 60px rgba(255,190,90,.28),inset 0 0 70px rgba(0,0,0,.55)}
#nkG .rnS.in{animation:rnIn .7s ease-out}@keyframes rnIn{from{opacity:0;transform:translateY(26px);filter:brightness(2.2)}}
#nkG .rnH{display:flex;gap:16px;align-items:center;margin-bottom:12px}#nkG .rnG{color:var(--g);filter:drop-shadow(0 0 9px #ffae3a);line-height:0}#nkG .rnS.in .rnG{animation:rnG 2.6s ease-in-out infinite}@keyframes rnG{50%{filter:drop-shadow(0 0 20px #ffc05a)}}
#nkG .rnH small{font-size:14px;color:#c9bfa8}#nkG .rnH h2{margin:2px 0 0;font:700 25px/1.2 Philosopher,Georgia,serif;color:#fff6e2}
#nkG .rnS ul{margin:12px 0 0;padding:0;list-style:none}#nkG .rnS li{font-size:18px;line-height:1.4;padding:5px 0 5px 20px;position:relative}#nkG .rnS li:before{content:'';position:absolute;left:2px;top:14px;width:7px;height:7px;transform:rotate(45deg);background:var(--g)}#nkG .rnS b{color:var(--g)}#nkG .rnS .tcP b{color:inherit}
#nkG .rnW{display:flex;gap:16px;align-items:center;padding:16px;border:1px solid #7a6a48;border-radius:8px;background:rgba(255,190,90,.08)}#nkG .rnW i{font-style:normal;font-size:40px}#nkG .rnW p{margin:0;font-size:20px;line-height:1.4}#nkG .rnT{margin:14px 0 0;font-size:16px;color:#d3cab6}
#nkG .rnD{display:flex;gap:7px;justify-content:center;margin:14px 0 10px}#nkG .rnD i{width:9px;height:9px;transform:rotate(45deg);background:#4d4f50}#nkG .rnD i.on{background:var(--g);box-shadow:0 0 8px #ffae3a}
#nkG .rnN{display:flex;justify-content:space-between;gap:10px}#nkG .rnL{display:block;margin:10px auto 0;min-height:44px;background:none;border:0;color:#c9bfa8;font-size:15px;text-decoration:underline;cursor:pointer}
@media(max-width:640px),(max-height:520px){#nkG .rnS{padding:14px 16px}#nkG .rnH{margin-bottom:8px}#nkG .rnG svg{width:30px;height:45px}#nkG .rnH h2{font-size:21px}#nkG .rnS li{font-size:16px}#nkG .rnW p{font-size:17px}#nkG .rnS .tcSvg{max-height:26vh}}
/* a phone held sideways: the picture beside the words, so the buttons are always in sight */
@media(max-height:520px) and (min-width:641px){#nkG .rnS{width:min(780px,100%);display:grid;grid-template-columns:1fr 1fr;column-gap:16px}#nkG .rnS>*{grid-column:1/-1}#nkG .rnS>.tcP{grid-column:1;align-self:center;margin:0}#nkG .rnS>ul{grid-column:2;margin:0;align-self:center}#nkG .rnS .tcSvg{max-height:44vh}#nkG .rnD{margin:8px 0}}`;
window.nkRune={init(x){if(!X){const s=document.createElement('style');s.textContent=css;document.head.append(s)}X=x;return this},has,weak,word,open,R};
})();
