/* node tools/check-runes.cjs : every right answer of a lesson must stand on the card of its idea in nikol-rune.js */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
global.window=global;global.document={addEventListener(){},getElementById:()=>1};
for(const f of ['nikol-lessons.js','nikol-teach.js','nikol-rune.js'])(0,eval)(fs.readFileSync(path.join(root,f),'utf8'));
const {MAP}=window.nkTeach._,R=window.nkRune.R,small=new Set(['около','при','под','по','до','на','от','и','в','с','са','се','над','са','(до']);let bad=0;
const st=w=>w.toLowerCase().replace(/[^а-яa-z0-9/]/g,'').slice(0,6);
for(const k in R){if(R[k].how){/* sums: the cards show the way with other numbers, so only ask that every idea has its card */for(const i of new Set(MAP[k]))if(!R[k].f[i])bad++,console.log(k,'no card for idea',i);if(!MAP[k].includes(String(R[k].w)))bad++,console.log(k,'no question about the weakness');continue}
 const lesson=window.atlasLessons[k];lesson.qz.forEach((q,i)=>{const facts=R[k].f[MAP[k][i]];const text=(facts||[]).join(' ').split(/\s+/).map(st);
 const miss=String(q[1][q[2]]).split(/\s+/).filter(w=>!small.has(w.toLowerCase())).map(st).filter(w=>w&&!text.some(t=>t.startsWith(w.slice(0,5))||w.startsWith(t)&&t.length>4));
 if(!facts||miss.length){bad++;console.log(k,i,q[0],'=>',q[1][q[2]],'| missing:',miss.join(', ')||'the whole card')}});
 if(!Object.values(MAP[k]).includes(String(R[k].w)))console.log(k,'no question about the weakness'),bad++}
console.log(bad?bad+' to fix':'all runes teach what their guardian asks');process.exit(bad?1:0);
