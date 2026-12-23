/* Collects every sentence that the game can read aloud and prints [{v,k,t,l}]: v is the voice (the id in CAST of
   nikol-voice.js), k the name of the recording, l the language.
   Run: node tools/voice/collect.js > sentences.json, then python3 tools/voice/record.py sentences.json.
   A line belongs to a character when it stands next to the character's name in the code (talk('🛡️','Майстор Боян',[…]),
   nm:'…', w:'…', 'Name':[…]); the places where the name is not next to the line are listed in PLACES. The rest is read by
   the narrator. Lines with a name or a number put in while playing are recorded only when they are listed in CHANGING. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const D=path.join(__dirname,'../..'),read=f=>fs.readFileSync(path.join(D,f),'utf8');
const w={};w.window=w;vm.createContext(w);vm.runInContext(read('nikol-voice.js'),w);vm.runInContext(read('nikol-lessons.js'),w);
const V=w.nkVoice,CAST=V.CAST,out=new Map();
/* English words in a character's line are said by the same character */
/* these wait until a teacher has confirmed the grammar in them */
const WAIT=/не\s*забрав\S*ка|^Това е окончание|^Така завършват Лора|^Някой е изгубил името си/i;
const add=(t,who='')=>{const v=CAST[who]?.[0];if(!v)throw Error('Nobody is called '+who);for(const p of V.pieces(V.clean(t),'bg'))if(p.l==='bg'||who)for(const s of V.sentences(p.t))if(!WAIT.test(s)&&!/^[:']/.test(s)&&(p.l==='en'||/[а-я]/i.test(s))&&!/[{}$<>[\]]/.test(s))out.set(v+'/'+V.key(s),{v,k:V.key(s),t:s,l:p.l})};
/* {он|тя}: one recording for a boy and one for a girl */
const both=t=>/\{[^{}|]*\|[^{}|]*\}/.test(t)?[1,2].map(i=>t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(...m)=>m[i])):[t];
/* the maths lesson lives in index.html */
const H=read('index.html'),at=H.indexOf('fr59={open');{const part=n=>{const i=H.lastIndexOf('const '+n+'=[',at);let d=0,j=H.indexOf('[',i);const s=j;for(let q='';j<at;j++){const c=H[j];if(q){if(c==='\\')j++;else if(c===q)q=''}else if(/['"`]/.test(c))q=c;else if(c==='[')d++;else if(c===']'&&!--d)break}return vm.runInNewContext(H.slice(s,j+1))};w.atlasLessons.fr59={steps:part('STEPS'),qz:part('QZ')}}
const tx=v=>v&&typeof v==='object'?v.bg||'':String(v??'');
for(const L of Object.values(w.atlasLessons)){for(const s of L.steps||[]){add(tx(s.h)+'. '+tx(s.p)+(s.r?'. Запомни: '+tx(s.r):''));(s.w||[]).flat().forEach(x=>add(tx(x)));add(tx(s.h));add(tx(s.p));add(tx(s.r));add(tx(s.story))}for(const q of L.qz||[]){add(tx(q[0]));add(tx(q[3]))}}
/* lines whose number never changes */
fs.readFileSync(path.join(__dirname,'extra.txt'),'utf8').split('\n').forEach(t=>add(t));
/* ---- who says what ---- */
const NAMES=Object.keys(CAST).filter(Boolean),esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/* the end of the bracket that opens at i, with strings skipped */
function end(s,i){let d=0,q='';for(let j=i;j<s.length;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c===q)q=''}else if(/['"`]/.test(c))q=c;else if(/[([{]/.test(c))d++;else if(/[)\]}]/.test(c)&&!--d)return j}return s.length}
/* the start of the curly bracket around i */
function start(s,i){let d=0;for(let j=i;j>=0;j--){if(s[j]==='}')d++;else if(s[j]==='{'&&d--===0)return j}return 0}
const of=re=>NAMES.filter(n=>re.test(n)),TEACH=of(/^(Учител|Teacher)/),DRAGON=['Искрица','Вълничко','Листчо','Перко','Пресмятко','Пясъчко','Ехо'],GIANT=['Каменният великан','Леденият дракон','Лавовият рак','Гъбеният цар'],VISIT=['Лунната сова','Златната лисица','Дъждовният елен','Снежният заек','Еднорогът на дъгата'];
const QUEST=['Капитан Вълчо','Баба Билка','Поетът Стихо','Сметчо Търговецът','Пазителят на свитъци','Mr. Tom the Postman'],FOLK=[...read('nikol-folk.js').matchAll(/^'([^']+)':\['/gm)].map(m=>m[1]),SETTLE=['Пекарят Стефан','Дърводелецът Лазар','Цветарката Мила','Стражарката Ния'];
/* [file, from, to, who] */
const PLACES=[
 ['nikol-game.js',"n.act==='shop'?[",']','Търговката Ива'],['nikol-game.js',"'Огънят в ковачницата",']','Ковачът Митко'],['nikol-game.js',"if(n.act==='race')",'\n','Механичката Рени'],['nikol-game.js',"if(n.act==='quiz')",'\n','Водещата Мира'],
 ['nikol-game.js',"if(n.act==='sled')",'\n','Дядо Пешо'],['nikol-game.js',"if(n.act==='arena')",'\n','Треньорът Груди'],['nikol-game.js','function talkBoyan','/* ---------- questions','Майстор Боян'],['nikol-game.js','const CH=[','\nconst chI','Майстор Боян'],
 ['nikol-game.js',"k==='hub'&&g.st?",':ls[','Искрица'],['nikol-game.js','function talkQuest','questTick(true);goal(true)})}',QUEST],['nikol-game.js','function openTrainer','const g2=',TEACH],['nikol-game.js',"talk('🐉',n.nm",'\n',DRAGON],
 ['nikol-giant.js','X.talk(k.i,k.n','\n',GIANT],['nikol-build.js','function talkTo','\n',SETTLE],['nikol-play.js','const HI=','\n','Рашков, Босът'],['nikol-play.js','function talk()','X.talk(ICO','Рашков, Босът'],['nikol-winter.js','function santa','function give','Дядо Коледа'],
 ['nikol-tale.js','const L={shop:[',']','Търговката Ива'],['nikol-tale.js',"arena:['Ръцете",']','Треньорът Груди'],['nikol-tale.js',"forge:['Огънят",']','Ковачът Митко'],['nikol-tale.js','const sky=','\n','Рашков, Босът'],['nikol-tale.js','const RUNE=[',']','Искрица'],['nikol-tale.js','const HOUSE=','\n','Картографката Лора'],['nikol-tale.js',"['Ахой! Цяла",']','Капитан Вълчо'],['nikol-tale.js',"['Всяка вечер паля",']','Картографката Лора'],['nikol-tale.js',"['Пет верни отговора, и картата",']','Картографката Лора'],['nikol-tale.js',"['Лора, намерих",']',''],['nikol-tale.js',"X.talk(PIN,'Ти',[",']',''],
 ['nikol-folk.js','function talk(n)','X.talk(n.ico,n.nm,l)',FOLK],...['geo','nature','bel','math','hist','eng','hub'].map((l,i)=>['nikol-game.js',l+":['",']',DRAGON[[1,2,3,4,5,6,0][i]],'const DLINES='])];
function owners(f,s){const R=[],put=(a,b,w)=>R.push([a,b,[].concat(w)]);
 for(const n of NAMES)for(const m of s.matchAll(RegExp("'"+esc(n)+"'",'g'))){const i=m.index,e=i+m[0].length,pre=s.slice(Math.max(0,i-24),i),post=s.slice(e,e+24);let k;
  if(k=pre.match(/talk\('[^']*',$/)){const a=i-k[0].length+4;put(a,end(s,a),n)}
  else if(k=pre.match(/[ab]:\['\w+',$/)){const a=start(s,i);put(a,end(s,a),n)}
  else if(k=pre.match(/(^|[{,\s])(nm|n|w):$/)){const a=start(s,i);put(a,end(s,a),n)}
  else if(/^:\[/.test(post))put(e+1,end(s,e+1),n);
  else if(k=post.match(/^,'[^']{1,8}',\s*\[/)){const a=e+k[0].length-1;put(a,end(s,a),n)}
  else if(/^,\[/.test(post))put(e+1,end(s,e+1),n);
  else if(k=post.match(/^,'[^']{1,8}',(?=')/)){const a=e+k[0].length-1;put(a,s.indexOf(']',a),n)}}
 /* const BOY='Майстор Боян' … talk('🛡️',BOY,[…]) */
 for(const n of NAMES)for(const c of s.matchAll(RegExp("const (\\w+)='"+esc(n)+"'",'g')))for(const m of s.matchAll(RegExp("talk\\([^,()]*,"+c[1]+',(?=\\[)','g'))){const a=m.index+m[0].length;put(a,end(s,a),n)}
 /* the small bubbles of the story: say('…') is Искрица, say('…',5200,LORA) somebody else; a name without a voice stays silent */
 if(f==='nikol-tale.js'){const C=Object.fromEntries([...s.matchAll(/\b([A-Z]+)='([^'<]+)'/g)].map(m=>[m[1],m[2]]));for(const m of s.matchAll(/(?<!function )\bsay\(/g)){const a=m.index+3,z=end(s,a),k=s.slice(a,z).match(/,([A-Z]+)$/)?.[1],n=k?C[k]:'Искрица';if(k&&!n)throw Error('Nobody is called '+k);put(a,z,CAST[n]?n:null)}
  /* LINE={g14:[VAL,'…']} */
  for(const m of s.matchAll(/:\[([A-Z]+),(?=')/g))if(CAST[C[m[1]]])put(m.index+1,end(s,m.index+1),C[m[1]])}
 for(const [g,a,b,w,after] of PLACES)if(g===f){const i=s.indexOf(a,after?s.indexOf(after):0);if(i<0)throw Error('Not found in '+f+': '+a);put(i,s.indexOf(b,i+a.length),w)}
 /* the narrator reads questions, explanations and what has no face (the castle, the well); messages on the screen are not read */
 const all=/^nikol-(teach|finds)\.js$/.test(f);for(const m of s.matchAll(/\btalk\('/g))put(m.index+4,end(s,m.index+4),'');for(const m of s.matchAll(/(?:const|let) lines=\[/g))put(m.index,end(s,m.index+m[0].length-1),'');
 /* two people by one portal share their lines; otherwise the closest name wins */
 return i=>{let h=R.filter(([a,b])=>i>a&&i<b);if(h.some(x=>x[2][0]))h=h.filter(x=>x[2][0]);if(!h.length)return all?['']:[];const z=Math.min(...h.map(([a,b])=>b-a));return [...new Set(h.filter(([a,b])=>b-a===z).flatMap(x=>x[2]))].filter(n=>n!==null)}}
/* ---- lines with a number or a name that changes, for every value they can have ---- */
const G=read('nikol-game.js'),arr=(n,s=G)=>{const i=s.indexOf('const '+n+'=')+7+n.length;return vm.runInNewContext('('+s.slice(i,end(s,i)+1)+')')},LS=Object.entries(w.atlasLessons),BO='Майстор Боян';
const Q=arr('QDEF');
const CHANGING=[],goal=t=>CHANGING.push([BO,`Следващата ти цел: ${t}.`]);
const RUNES={};for(const m of (G+read('index.html')+read('nikol-lessons.js')).matchAll(/\{k:'(\w+)',s:'(\w+)',n:'([^']+)'/g))(RUNES[m[2]]=RUNES[m[2]]||new Map()).set(m[1],m[3]);
for(const l of Object.values(RUNES)){const n=[...l.values()];n.forEach((x,i)=>{for(let j=1;j<=n.length;j++)if(Math.abs(j-1-i)<2)goal(`Вземи руна ${j}: „${x}“`);goal(`Влез в пагодата „${x}“ и отвори сандъка-загадка`)})}
for(const c of arr('CH',G.replace(/n:\(\)=>[^\n]*?,need/g,'need'))){for(let i=0;i<c.need;i++)goal(`${c.txt} (${i}/${c.need})`)}
for(const q of Object.values(Q))goal('Вземи наградата от '+q.nm);
for(const t of TEACH)goal(`Иди при ${t} за ново заклинание`);
for(const m of G.matchAll(/foe:'([^']+)'/g))goal('Победи '+m[1]);
for(let i=1;i<=9;i++)goal(`Победи Забравата: ${i} ${i===1?'урок':'урока'} за преговор`);
['Победи Забравата в последната битка!','Всички земи са спасени! Повтаряй в Арената'].forEach(goal);
for(const r of [...arr('RANKM'),...arr('RANKS'),'Пазител на знанието'])CHANGING.push([BO,`Браво, ${r.toLowerCase()}!`]);
for(let i=0;i<=6;i++)for(const m of [4,5,6])if(i<=m)CHANGING.push([BO,`Спасени земи: ${i} от ${m}.`]);
for(let c=20;c<=45;c+=5)CHANGING.push([BO,`Подаръкът ти за днес: +${c} 🪙 и 🧪 отвара!`]);
for(const q of Object.values(Q)){CHANGING.push([q.nm,`Намери ${q.n} ${q.itn} ${q.it}.`]);for(const r of [25,30,40,50,60])CHANGING.push([q.nm,`Ето наградата ти: +${r} 🪙 и опит.`])}
for(let n=1;n<100;n++)for(const t of [`Ти си на ниво ${n}.`,`Още ${n} и ще летим един до друг.`,`Ниво ${n}!`,`Остават ти ${n} до моето.`])CHANGING.push(['Рашков, Босът',t]);
for(let n=1;n<=30;n++)CHANGING.push(['Дядо Коледа',`На елхата вече има ${n} ${n===1?'твоя играчка':'твои играчки'}.`]);
for(const d of ['Утре','Днес'])CHANGING.push(['Искрица',`${d} ти трябва това.`]);
for(const m of read('nikol-tale.js').matchAll(/\bat\('([^']+)'/g))goal(m[1]);
for(const [a,t] of CHANGING)add(t,a);
/* the scenes in nikol-story.js: who:'d',t:'…', without the player's name */
{const ST=read('nikol-story.js'),W=arr('WHO',ST);for(const m of ST.matchAll(/who:'(\w)',t:'([^']+)'/g))add(m[2].replace(', [име]',''),W[m[1]][2])}
const lit=/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
for(const f of fs.readdirSync(D).filter(f=>/^nikol-.*\.js$/.test(f)&&!/^nikol-(voice|world|quest|duel|story)\.js$/.test(f))){const src=read(f),who=owners(f,src);for(const m of src.matchAll(lit)){const W=who(m.index);if(!W.length)continue;const t=(m[1]??m[2]??m[3]).replace(/\\n/g,' ').replace(/\\(.)/g,'$1');
 if(!(W[0]?/[а-я]|^[A-Z][a-z ,']+[.!?]/:/[а-я]/).test(t)||/<\w|class=/.test(t))continue;
 /* a line with ${…} still has whole sentences around it */
 for(const v of both(t.replace(/\$\{'([^'{}]*)'\}/g,'$1').replace(/\$\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g,'$')))for(const s of V.sentences(v))if(!s.includes('$')&&/[.!?…]["”“»)]*$/.test(s))for(const n of W)add(s,n)}}
process.stdout.write(JSON.stringify([...out.values()]));
