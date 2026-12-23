/* The voice of the game. Bulgarian text is read only by a Bulgarian voice: the device's own when it has one,
   otherwise the recorded sentences in assets/voice/bg. A sentence with neither stays silent, because a voice of another
   language would read it wrong. English words inside a line are read by an English voice. */
(()=>{
const DIR='assets/voice/bg/',V='?p=2.1';/* bump when the recordings change */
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
const WORDS=[[/\bXP\b/g,'точки опит'],[/С\. (?=Америка)/g,'Северна '],[/Ю\. (?=Америка)/g,'Южна '],[/(\d)[  ](?=\d{3}(?!\d))/g,'$1'],[/км\/ч/g,'километра в час'],[/km\/s|км\/с/g,'километра в секунда'],[/кв\.\s*км/g,'квадратни километра'],[/млн\./g,'милиона'],[/млрд\./g,'милиарда'],[/(\d|милиона)\s*км(?![а-я])/g,'$1 километра'],[/няколко км(?![а-я])/g,'няколко километра'],[/(\d)\s*м(?![а-я])/g,'$1 метра'],[/°\s*[CС]?/g,' градуса'],[/%/g,' процента'],[/€/g,'евро'],[/септ\./g,'септември'],[/дек\./g,'декември'],
 [/\b(XV|XVI|XVII|XVIII|XIX|XX|XXI) век/g,(_,r)=>ord(ROM[r],'и')+' век'],[RegExp('(?<!\\d)(\\d{1,2}) (?='+MON+')','g'),(m,n)=>n>0&&n<32?ord(+n,'и')+' ':m],[/(?<!\d)([12]\d{3}) (?:г\.|година)(?![а-я])/g,(m,n)=>{const o=ord(+n,'а');return o?o+' година':n+' година'}],[/(\d|милиона) г\./g,'$1 години'],
 [/(?<!\d)(\d{1,2})-(ви|ри|ти|ми|и|ва|ра|та|ма|а|во|ро|то|мо|о)(?![а-я])/g,(m,n,e)=>+n?ord(+n,e.slice(-1)):m],
 [/(?<!\d)1 (?=обиколка|година|минута|секунда|руна|монета|точка)/g,'една '],
 [/[¹²³]/g,''],[/~\s*/g,'около '],...SUMS,[/(?<!\d)1\/2(?!\d)/g,'една втора'],[/(?<!\d)1\/3(?!\d)/g,'една трета'],[/(?<!\d)2\/3(?!\d)/g,'две трети'],[/(?<!\d)1\/4(?!\d)/g,'една четвърт'],[/(?<!\d)3\/4(?!\d)/g,'три четвърти'],[/(\d+)\/(\d+)/g,'$1 върху $2'],[/\s*[→↔·]\s*/g,', '],[/\s=\s/g,' е '],[/(\d)\s*[–-]\s*(\d)/g,'$1 до $2']];
function clean(t){t=FR(String(t||'').replace(/<[^>]+>/g,' ')).replace(/[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu,'').replace(/_{2,}/g,' празно ').replace(/^\s*\d+\. /,'');for(const [a,b] of WORDS)t=t.replace(a,b);return t.replace(/\s+/g,' ').replace(/\s+([,.!?…:;])/g,'$1').replace(/([.!?…])\.(?!\.)/g,'$1').trim()}
const sentences=t=>(t.match(/[^.!?…]+(?:[.!?…]+[“”"»)]*|$)/g)||[]).map(s=>s.trim()).filter(s=>/[\p{L}\d]/u.test(s));
/* Bulgarian and English pieces of one line; numbers and signs stay with what is before them */
function pieces(t,lang){if(!/[а-я]/i.test(t))return [{t,l:lang==='bg'&&!/[a-z]{2}/i.test(t)?'bg':'en'}];const o=[];let at=0;const add=(x,l)=>{if(/[\p{L}\d]/u.test(x))o.push({t:x.trim(),l})};for(const m of t.matchAll(/[A-Za-z]{2,}(?:[ ,'’!?.-]+[A-Za-z]+)*[!?.]?/g)){add(t.slice(at,m.index),'bg');add(m[0],'en');at=m.index+m[0].length}add(t.slice(at),'bg');return o}
/* the name of a recording: the sentence itself, turned into a short code. tools/voice/collect.js uses the same one */
const key=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(const ch of s.toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()){const c=ch.codePointAt(0);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)};
const api={clean,sentences,pieces,key};
if(typeof document==='undefined'){window.nkVoice=api;return}
/* ---- who speaks ---- */
const voices=()=>TTS?speechSynthesis.getVoices():[];
const find=l=>{const v=voices().filter(v=>v.lang&&v.lang.toLowerCase().replace('_','-').split('-')[0]===l);return v.find(x=>/natural|premium|enhanced/i.test(x.name))||v[0]||null};
let LIST=null;const list=()=>LIST||(LIST=fetch(DIR+'list.json'+V).then(r=>r.ok?r.json():[]).then(a=>new Set(a)).catch(()=>{LIST=null;return new Set()}));
/* some browsers give their voices a moment after the page opens */
const ready=()=>new Promise(ok=>{if(!TTS||voices().length)return ok();const end=()=>{speechSynthesis.removeEventListener?.('voiceschanged',end);clearTimeout(t);ok()},t=setTimeout(end,700);speechSynthesis.addEventListener?.('voiceschanged',end)});
let run=0,busy=false,au=null;
const tts=(t,l,v,o)=>new Promise(ok=>{const u=new SpeechSynthesisUtterance(t);u.lang=v?.lang?.replace('_','-')||(l==='en'?'en-US':'bg-BG');if(v)u.voice=v;u.rate=o.rate||.95;u.pitch=o.pitch||1;u.onend=u.onerror=()=>ok();api.u=u;speechSynthesis.speak(u)});
const clip=k=>new Promise(ok=>{au=au||new Audio();au.onended=au.onerror=()=>ok();au.src=DIR+k+'.mp3'+V;au.play().catch(()=>ok())});
function stop(){run++;busy=false;try{if(TTS&&(speechSynthesis.speaking||speechSynthesis.pending))speechSynthesis.cancel()}catch(e){}if(au){au.onended=au.onerror=null;au.pause()}}
async function say(text,o={}){stop();const x=clean(text);if(!x)return;const me=run;busy=true;
 try{if(!voices().length)await ready();if(me!==run)return;
  const bg=find('bg'),en=find('en'),P=pieces(x,o.lang||'bg'),have=!bg&&P.some(p=>p.l==='bg')?await list():null;
  for(const p of P){if(me!==run)return;
   if(p.l==='en'){if(en)await tts(p.t,'en',en,o)}
   else if(bg)await tts(p.t,'bg',bg,o);
   else for(const s of sentences(p.t)){if(me!==run)return;const k=key(s);if(have.has(k))await clip(k)}}
 }catch(e){}finally{if(me===run)busy=false}}
voices();
Object.assign(api,{say,stop,speaking:()=>busy});window.nkVoice=api;
})();
