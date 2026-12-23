/* Collects every Bulgarian sentence that the game can read aloud and prints [{k,t}]: k is the name of the recording.
   Run: node tools/voice/collect.js > sentences.json, then python3 tools/voice/record.py sentences.json <voice model>.
   Lines with a name or a number put in while playing cannot be recorded; only a device with a Bulgarian voice reads them. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const D=path.join(__dirname,'../..'),read=f=>fs.readFileSync(path.join(D,f),'utf8');
const w={};w.window=w;vm.createContext(w);vm.runInContext(read('nikol-voice.js'),w);vm.runInContext(read('nikol-lessons.js'),w);
const V=w.nkVoice,out=new Map();
const add=t=>{for(const p of V.pieces(V.clean(t),'bg'))if(p.l==='bg')for(const s of V.sentences(p.t))if(/[а-я]/i.test(s)&&!/[{}$<>]/.test(s))out.set(V.key(s),s)};
/* {он|тя}: one recording for a boy and one for a girl */
const both=t=>/\{[^{}|]*\|[^{}|]*\}/.test(t)?[1,2].map(i=>t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(...m)=>m[i])):[t];
for(const L of Object.values(w.atlasLessons)){for(const s of L.steps||[]){add((s.h||'')+'. '+(s.p||'')+(s.r?'. Запомни: '+s.r:''));(s.w||[]).flat().forEach(add);add(s.h);add(s.p);add(s.r)}for(const q of L.qz||[]){add(q[0]);add(q[3])}}
const lit=/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
for(const f of fs.readdirSync(D).filter(f=>/^nikol-.*\.js$/.test(f)&&!/^nikol-(voice|world|quest|duel)\.js$/.test(f)))for(const m of read(f).matchAll(lit)){const t=(m[1]??m[2]??m[3]).replace(/\\n/g,' ').replace(/\\(.)/g,'$1');
 if(!/[а-я]/.test(t)||/<\w|class=/.test(t))continue;
 /* a line with ${…} still has whole sentences around it */
 for(const v of both(t.replace(/\$\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g,'$')))for(const s of V.sentences(v))if(!s.includes('$')&&/[.!?…]["”“»)]*$/.test(s))add(s)}
process.stdout.write(JSON.stringify([...out].map(([k,t])=>({k,t})),null,0));
