/* The voice of the game. Every character has a voice of their own (CAST), recorded sentence by sentence in
   assets/voice/bg/<id>. A line that is not fully recorded is read by the device's own voice for that language; a
   Bulgarian sentence with neither stays silent, because a voice of another language would read it wrong. */
(()=>{
const DIR='assets/voice/bg/',V='?p=7';/* bump when the recordings change */
const TTS='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
/* ---- the text as it is spoken ---- */
/* numbers that Bulgarian says as "which one": dates, years, centuries, 3-та */
const O1=['','първ','втор','трет','четвърт','пет','шест','седм','осм','девет','десет','единадесет','дванадесет','тринадесет','четиринадесет','петнадесет','шестнадесет','седемнадесет','осемнадесет','деветнадесет'],O10=['','','двадесет','тридесет','четиридесет','петдесет','шестдесет','седемдесет','осемдесет','деветдесет'],H=['','сто','двеста','триста','четиристотин','петстотин','шестстотин','седемстотин','осемстотин','деветстотин'];
const ord=(n,e)=>{const end=x=>x+(e==='и'&&x==='трет'?'и':e);if(n<20)return end(O1[n]);if(n<100)return n%10?O10[n/10|0]+' и '+end(O1[n%10]):end(O10[n/10|0]);const th=n/1000|0,h=(n%1000)/100|0,r=n%100,head=[th===1?'хиляда':th===2?'две хиляди':'',H[h]].filter(Boolean);if(!r)return null;return head.join(' ')+(r<20||r%10===0?' и ':' ')+ord(r,e)};
const MON='януари|февруари|март|април|май|юни|юли|август|септември|октомври|ноември|декември',ROM={XV:15,XVI:16,XVII:17,XVIII:18,XIX:19,XX:20,XXI:21};
/* sums as a teacher reads them */
const LET={a:'а',b:'бе',c:'це',d:'де',m:'ем',n:'ен',x:'хикс',y:'игрек',z:'зет'},SUMS=[[/\( \)/g,'скоби'],[/·\s*(?:и\s*)?:(?!\w)/g,'умножение и деление'],[/\+\s*(?:и\s*)?−(?=[\s.]*$|\.)/g,'събиране и изваждане'],[/\s*⇒\s*/g,', значи '],
 [/(?<=[\da-z)])\s*·\s*(?=[\da-z(])/g,' по '],[/(?<=[\da-z)]) : (?=[\da-z(])/g,' делено на '],[/(?<=[\da-z)])\s*=\s*\?/g,' е равно на колко?'],[/(?<=[\da-z)])\s*=\s*(?=[\da-z(])/g,' е равно на '],[/\s*−\s*/g,' минус '],[/\s*\+\s*/g,' плюс '],[/(?<![A-Za-z-])[abcdmnxyz](?![A-Za-z-])/g,(l,i,t)=>/[A-Za-z]{2}/.test(t)?l:LET[l]]];
/* {1/2} and {5|1/3} are how the lessons write a fraction */
const FR=t=>t.replace(/\{(\d+)\|(\d+)\/(\d+)\}/g,'$1 цяло и $2/$3').replace(/\{([^{}\/|]+)\/([^{}|]+)\}/g,(_,a,b)=>/^\d+$/.test(a+b)?a+'/'+b:a+' върху '+b);
const WORDS=[[/\bXP\b/g,'точки опит'],[/С\. (?=Америка)/g,'Северна '],[/Ю\. (?=Америка)/g,'Южна '],[/(\d)[  ](?=\d{3}(?!\d))/g,'$1'],[/км\/ч/g,'километра в час'],[/km\/s|км\/с/g,'километра в секунда'],[/кв\.\s*км/g,'квадратни километра'],[/млн\./g,'милиона'],[/млрд\./g,'милиарда'],[/(\d|милиона|хиляди)\s*км(?![а-я])/g,'$1 километра'],[/няколко км(?![а-я])/g,'няколко километра'],[/(\d)\s*м(?![а-я])/g,'$1 метра'],[/°\s*[CС]?/g,' градуса'],[/%/g,' процента'],[/€/g,'евро'],[/септ\./g,'септември'],[/дек\./g,'декември'],
 [/\b(XV|XVI|XVII|XVIII|XIX|XX|XXI) век/g,(_,r)=>ord(ROM[r],'и')+' век'],[RegExp('(?<!\\d)(\\d{1,2}) (?='+MON+')','g'),(m,n)=>n>0&&n<32?ord(+n,'и')+' ':m],[/(?<!\d)([12]\d{3}) (?:г\.|година)(?![а-я])/g,(m,n)=>{const o=ord(+n,'а');return o?o+' година':n+' година'}],[/(\d|милиона) г\./g,'$1 години'],
 [/(?<!\d)(\d{1,2})-(ви|ри|ти|ми|и|ва|ра|та|ма|а|во|ро|то|мо|о)(?![а-я])/g,(m,n,e)=>+n?ord(+n,e.slice(-1)):m],
 [/(?<!\d)1 (?=обиколка|година|минута|секунда|руна|монета|точка)/g,'една '],
 [/\s*\((\d+)\/(\d+)\)/g,', $1 от $2'],[/[¹²³]/g,''],[/~\s*/g,'около '],...SUMS,[/(?<!\d)1\/2(?!\d)/g,'една втора'],[/(?<!\d)1\/3(?!\d)/g,'една трета'],[/(?<!\d)2\/3(?!\d)/g,'две трети'],[/(?<!\d)1\/4(?!\d)/g,'една четвърт'],[/(?<!\d)3\/4(?!\d)/g,'три четвърти'],[/(\d+)\/(\d+)/g,'$1 върху $2'],[/\s*[→↔·]\s*/g,', '],[/\s=\s/g,' е '],[/(\d)\s*[–-]\s*(\d)/g,'$1 до $2']];
function clean(t){t=FR(String(t||'').replace(/<[^>]+>/g,' ')).replace(/\s*🪙(?!\s*монет)/gu,' монети').replace(/★{2,3}/g,m=>(m.length>2?'три':'две')+' звезди').replace(/(руна|Руна) ([12])(?!\d)/g,(_,a,n)=>a+' номер '+(n==='1'?'едно':'две')).replace(/(руна|Руна) (?=\d)/g,'$1 номер ').replace(/[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu,'').replace(/_{2,}/g,' празно ').replace(/^\s*\d+\. /,'');for(const [a,b] of WORDS)t=t.replace(a,b);return t.replace(/\s+/g,' ').replace(/\s+([,.!?…:;])/g,'$1').replace(/([.!?…])\.(?!\.)/g,'$1').trim()}
const sentences=t=>(t.match(/[^.!?…]+(?:[.!?…]+[“”"»)]*|$)/g)||[]).map(s=>s.trim()).filter(s=>/[\p{L}\d]/u.test(s));
/* Bulgarian and English pieces of one line; numbers and signs stay with what is before them */
function pieces(t,lang){if(!/[а-я]/i.test(t))return [{t,l:lang==='bg'&&!/[a-z]{2}/i.test(t)?'bg':'en'}];const o=[];let at=0;const add=(x,l)=>{if(/[\p{L}\d]/u.test(x))o.push({t:x.trim(),l})};for(const m of t.matchAll(/[A-Za-z]{2,}(?:[ ,'’!?.-]+[A-Za-z]+)*[!?.]?/g)){add(t.slice(at,m.index),'bg');add(m[0],'en');at=m.index+m[0].length}add(t.slice(at),'bg');return o}
/* the name of a recording: the sentence itself, turned into a short code. tools/voice/collect.js uses the same one */
const key=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(const ch of s.toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()){const c=ch.codePointAt(0);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)};
/* ---- who sounds how: id (also the folder), recorded voice, pitch, speed ----
   A pitch over 1 makes a smaller, younger speaker, under 1 a bigger, older one. Changing a row means recording it again. */
const CAST={
 '':['n','F3',1,.98],/* scrolls, questions and everything without a face */
 'Майстор Боян':['boyan','M5',.96,.9],'Рашков, Босът':['rashkov','M3',.95,.96],'Бардът Радой':['radoy','M1',1,.96],'Дядо Коледа':['koleda','M2',.9,.88],'Търговката Ива':['iva','F2',.97,1],'Пътникът Асен':['asen','M4',1,1],'Градинарката Рая':['raya','F5',1.04,.96],'Ковачът Митко':['mitko','M2',1,.94],'Треньорът Груди':['grudi','M3',1.02,1.06],'Механичката Рени':['reni','F4',1.05,1.06],'Водещата Мира':['mira','F3',1.05,1.08],'Дядо Пешо':['pesho','M5',1.05,.88],'Рибарят Стоян':['stoyan','M4',.91,.92],
 'Искрица':['iskritsa','F2',1.24,1.02],'Вълничко':['valnichko','M1',1.3,1],'Листчо':['listcho','F5',1.22,.96],'Перко':['perko','F4',1.24,1.02],'Пресмятко':['presmyatko','M4',1.34,1],'Пясъчко':['pyasachko','M5',.88,.86],'Ехо':['eho','F1',1.26,1],
 'Учителката Мира Компас':['kompas','F1',1,.98],'Учителят Горан Листов':['goran','M4',.95,.95],'Учителката Вера Перова':['vera','F5',.98,.95],'Учителят Числен':['chislen','M3',1.07,1],'Учителят Летописец':['letopisets','M5',1,.95],'Teacher Ellie':['ellie','F4',1,.95],
 'Капитан Вълчо':['valcho','M2',.96,1],'Картографката Лора':['lora','F1',1.06,1],'Морякът Димо':['dimo','M1',.94,1],'Моряк Иво':['ivo','M1',1.07,1.04],'Геоложката Нева':['neva','F4',.95,.98],'Картографката Стела':['stela','F2',1.05,1],
 'Баба Билка':['bilka','F5',.9,.86],'Билкарката Яна':['yana','F5',1.09,1],'Горският Петър':['petar','M2',1.07,.96],'Горският Калин':['kalin','M4',1.06,1],'Звездобройката Ема':['ema','F2',1.01,.98],'Билкарката Росица':['rositsa','F3',1.08,1],
 'Поетът Стихо':['stiho','M1',1.03,.9],'Разказвачката Мила':['mila','F5',1.01,.94],'Писарят Захари':['zahari','M5',1.09,1],'Разказвачът Матей':['matey','M1',.97,.94],'Писателката Ралица':['ralitsa','F1',.96,.96],
 'Сметчо Търговецът':['smetcho','M3',1.1,1.08],'Строителката Вяра':['vyara','F4',1.01,1.02],'Търговецът Боян Младши':['mladshi','M4',1.12,1.06],'Звездоброецът Орион':['orion','M5',.99,.92],'Инженерката Пи':['pi','F4',1.1,1.06],
 'Пазителят на свитъци':['pazitel','M2',.92,.88],'Археоложката Дара':['dara','F1',1.03,1.02],'Археологът Борис':['boris','M3',.98,1],'Жрицата Бендида':['bendida','F3',.94,.9],
 'Mr. Tom the Postman':['tom','M4',1.03,.98],'Travelling Tom':['tomt','M1',1.1,1.02],'Гвардеецът Джордж':['george','M3',.97,.94],'Мис Поли':['poli','F2',1.09,.98],
 'Пекарят Стефан':['stefan','M2',1.04,1],'Дърводелецът Лазар':['lazar','M5',1.03,.96],'Цветарката Мила':['milats','F2',1.03,.96],'Стражарката Ния':['niya','F4',.97,.96],'Капитан Вихър':['vihar','M1',.96,1.05],'Совата-учителка':['sova','F1',.92,.9],
 'Забравата':['zabrava','F1',.95,.84],'Незабравка':['nezabravka','F5',1.26,.94],/* the lost little girl of the story */
 'Мъдрата коза':['koza','M5',1.18,.95],'Лисицата Рижка':['rizhka','F1',1.18,1.02],'Еленът Златорог':['zlatorog','M4',.93,.9],'Котката Плюска':['plyuska','F2',1.18,1],'Камилата Хатшепсут':['kamila','F3',.86,.86],'Woolly the Sheep':['woolly','F5',1.2,.95],
 'Лунната сова':['lsova','F1',.95,.88],'Златната лисица':['lisitsa','F2',1.13,1],'Дъждовният елен':['elen','M4',.98,.9],'Снежният заек':['zaek','M1',1.35,1.05],'Еднорогът на дъгата':['ednorog','F5',1.12,.94],
 'Каменният великан':['golem','M2',.76,.82],'Леденият дракон':['leden','M3',.8,.88],'Лавовият рак':['rak','M1',.82,.95],'Гъбеният цар':['gaben','M5',.8,.86]};
const cast=who=>CAST[who]||CAST[''];
const api={clean,sentences,pieces,key,CAST};
if(typeof document==='undefined'){window.nkVoice=api;return}
/* Switched off for now: nobody speaks, also not the device's own voice. The recordings stay. Set ON to true to bring
   the voices back, with the switch in the settings and the buttons that read a text aloud. */
const ON=false;
if(!ON){const st=document.createElement('style');st.textContent='[data-say="1"],.fnV{display:none!important}';document.head.append(st);window.nkVoice=Object.assign(api,{on:false,say:async()=>{},stop(){},speaking:()=>false});return}
/* ---- who speaks ---- */
const voices=()=>TTS?speechSynthesis.getVoices():[];
const find=l=>{const v=voices().filter(v=>v.lang&&v.lang.toLowerCase().replace('_','-').split('-')[0]===l);return v.find(x=>/natural|premium|enhanced/i.test(x.name))||v[0]||null};
let LIST=null;const list=()=>LIST||(LIST=fetch(DIR+'list.json'+V).then(r=>r.ok?r.json():Promise.reject()).then(o=>{for(const k in o)o[k]=new Set(o[k]);return o}).catch(()=>{LIST=null;return {}}));
/* some browsers give their voices a moment after the page opens */
const ready=()=>new Promise(ok=>{if(!TTS||voices().length)return ok();const end=()=>{speechSynthesis.removeEventListener?.('voiceschanged',end);clearTimeout(t);ok()},t=setTimeout(end,700);speechSynthesis.addEventListener?.('voiceschanged',end)});
let run=0,busy=false,au=null;
const tts=(t,l,v,o)=>new Promise(ok=>{const u=new SpeechSynthesisUtterance(t);u.lang=v?.lang?.replace('_','-')||(l==='en'?'en-US':'bg-BG');if(v)u.voice=v;u.rate=o.rate||.95;u.pitch=o.pitch||1;u.onend=u.onerror=()=>ok();api.u=u;speechSynthesis.speak(u)});
/* phones let a page play sound only after a touch: the first touch opens the player with a moment of silence */
const HUSH='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
const player=()=>au||(au=new Audio());
const open=()=>{removeEventListener('pointerup',open,true);removeEventListener('keydown',open,true);if(busy)return;const a=player();a.src=HUSH;a.play().catch(()=>{})};
addEventListener('pointerup',open,true);addEventListener('keydown',open,true);
/* true when the recording was heard to its end */
const clip=f=>new Promise(ok=>{const a=player();a.onended=()=>ok(true);a.onerror=()=>ok(false);a.src=f;a.play().catch(()=>ok(false))});
function stop(){run++;busy=false;try{if(TTS&&(speechSynthesis.speaking||speechSynthesis.pending))speechSynthesis.cancel()}catch(e){}if(au){au.onended=au.onerror=null;au.pause()}}
/* o.who is the name of the speaker, as it stands over the line */
async function say(text,o={}){stop();const x=clean(text);if(!x)return;const me=run;busy=true;
 try{const c=cast(o.who),P=pieces(x,o.lang||'bg').flatMap(p=>sentences(p.t).map(t=>({t,l:p.l,k:key(t)}))),L=await list();if(me!==run)return;
  const have=L[c[0]]||new Set(),rec=p=>have.has(p.k),file=p=>DIR+c[0]+'/'+p.k+'.mp3'+V;
  if(!voices().length)await ready();if(me!==run)return;
  const V2={bg:find('bg'),en:find('en')},own=P.every(p=>rec(p)||(p.l==='en'&&!V2.en))||(!V2.bg&&P.some(rec));
  /* the device's voice moves towards the speaker: deeper for men, higher for the small ones */
  const to={rate:o.rate||.95*c[3],pitch:Math.max(.6,Math.min(1.6,(c[1][0]==='M'?.8:1.08)*c[2]))};
  const read=p=>V2[p.l]?tts(p.t,p.l,V2[p.l],to):null;
  for(let i=0;i<P.length;i++){if(me!==run)return;const p=P[i],n=P[i+1];
   if(own&&rec(p)){if(n&&rec(n))fetch(file(n)).catch(()=>{});if(!await clip(file(p))&&me===run)await read(p)}
   else await read(p)}
 }catch(e){}finally{if(me===run)busy=false}}
voices();
Object.assign(api,{say,stop,speaking:()=>busy});window.nkVoice=api;
})();
