/* Plays many matches without a screen: how long, how close, who wins. node tools/castle/sim.mjs */
import * as R from '../../castle/rules.js';import {bank,NUM} from '../../castle/questions.js';import fs from 'fs';import vm from 'vm';
const w={};w.window=w;vm.createContext(w);vm.runInContext(fs.readFileSync(new URL('../../nikol-lessons.js',import.meta.url),'utf8'),w);const B=bank(w.atlasLessons);
for(const k in B){const q=B[k];console.log(k,q.length,'questions; double texts:',q.length-new Set(q.map(x=>x.q+x.a[x.ok])).size,'bad:',q.filter(x=>new Set(x.a).size!==4||!x.why||x.a.length!==4).map(x=>x.id).join())}
console.log('numbers',NUM.length,'bad',NUM.filter(n=>!(n.n>n.lo&&n.n<n.hi)).length);
const MODE=process.argv[3]||'full',SEC=+process.argv[2]||30,DR=26,pick=a=>a[Math.random()*a.length|0];
/* the first player has a fixed skill, job and habit; everybody else is a computer player with a random hero */
const HAB={mixed:null,'only attack':()=>'atk','only block':()=>'def','charge and power':(s,p)=>p.ch>=R.FULL?'pow':'save','attack and power':(s,p)=>p.ch>=R.FULL?'pow':'atk'};
function many(name,{skill=.62,hero=null,habit='mixed'}){let win=0,len=[],turn=0,close=0;const M=2500;
 for(let m=0;m<M;m++){const s=R.start([0,1,2,3,4,5].map(i=>({h:i||hero==null?Math.random()*8|0:hero,team:i%2,bot:i>0,fav:Math.floor(i/2),edge:[0,0,.03,-.03,-.03,.03][i]})),MODE);let t=0,lead=0,ch=0;
  while(!s.over){s.r++;t+=SEC;const tk=[];
   R.resolve(s,s.pl.map(p=>{const road=R.botRoad(s,p,tk);tk.push({team:p.team,road});const ok=Math.random()<(p.bot?R.botSkill(s,p):skill);return {road,ok,mv:ok?(p.id||!HAB[habit]?R.botMove(s,p,road):HAB[habit](s,p)):null}}));
   const l=Math.sign(s.hearts[0]-s.hearts[1]);if(l&&lead&&l!==lead)ch++;if(l)lead=l;
   if(!s.over&&R.isDragon(s)){t+=DR;R.dragon(s,{n:50},s.pl.map(()=>Math.random()*100))}}
  win+=s.over.win===0;len.push(t/60);turn+=ch>0;close+=Math.abs(s.hearts[0]-s.hearts[1])<=2}
 len.sort((a,b)=>a-b);console.log(name.padEnd(18),'wins',(win/M*100).toFixed(0)+'%','| minutes',[.1,.5,.9].map(k=>len[M*k|0].toFixed(0)).join(' / '),'| lead changed',(turn/M*100).toFixed(0)+'%','| close end',(close/M*100).toFixed(0)+'%')}
for(const [n,skill] of [['weak player',.4],['average',.62],['strong',.85],['always wrong',0]])many(n,{skill});
for(const [n,hero] of [['mage',0],['archer',1],['guardian',2],['warrior',3]])many(n,{hero});
for(const habit in HAB)many(habit,{habit});
