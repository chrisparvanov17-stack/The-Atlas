/* Runs a match: tells everybody what happens (cast) and collects what they choose (take). It knows nothing about the screen.
   The same host runs a match against computer players and a match with friends. */
import * as R from './rules.js';import {bank,NUM,ROADS,mix} from './questions.js';
export const T={pick:12000,ask:26000,num:24000,show:4600,hit:2600,look:2600};
export class Host{
 constructor({pl,mode,cast,old,speed=1,missed=[]}){this.s=R.start(pl,mode);this.cast=cast;this.sp=speed;this.B=bank(old);this.used=new Set;this.back=[[],[],[]];this.miss=new Set(missed);this.nums=mix(NUM);this.dead=false}
 wait(ms){return new Promise(r=>setTimeout(r,ms/this.sp))}
 take(i,m){this.want?.(i,m)}
 /** Waits until every human has answered or time is up; computer players answer after `bot(p)` = [ms, message]. */
 collect(kind,ms,bot,seen){const got={},s=this.s;return new Promise(done=>{const tm=[];const fin=()=>{this.want=null;tm.forEach(clearTimeout);done(got)};
  const put=(i,m)=>{if(got[i]||m.t!==kind)return;got[i]=m;seen(i,m);if(s.pl.every(p=>got[p.id]||p.away))fin()};this.want=put;this.left=()=>{if(s.pl.every(p=>got[p.id]||p.away))fin()};
  s.pl.filter(p=>p.bot).forEach(p=>{const [w,m]=bot(p);tm.push(setTimeout(()=>put(p.id,m()),w/this.sp))});tm.push(setTimeout(fin,ms/this.sp))})}
 question(r){const L=this.B[ROADS[r]],b=this.back[r];if(b[0]&&b[0][1]<=this.s.r){const q=b.shift()[0];return q}
  let f=L.filter(q=>!this.used.has(q.id));if(!f.length){L.forEach(q=>this.used.delete(q.id));f=L}const m=f.filter(q=>this.miss.has(q.id));const q=mix(m.length&&Math.random()<.6?m:f)[0];this.used.add(q.id);return q}
 async run(){const s=this.s,rnd=(a,b)=>a+Math.random()*(b-a);this.cast({t:'start',s});await this.wait(T.look);
  while(!s.over&&!this.dead){s.r++;this.cast({t:'pick',s,ms:T.pick});const taken=[];
   const road=await this.collect('road',T.pick,p=>[rnd(900,3800),()=>({t:'road',road:R.botRoad(s,p,taken)})],(i,m)=>{taken.push({team:s.pl[i].team,road:m.road});this.cast({t:'road',i,road:m.road})});
   if(this.dead)return;
   s.pl.forEach(p=>{if(!road[p.id]){const r=R.botRoad(s,p,taken);road[p.id]={road:r};taken.push({team:p.team,road:r});this.cast({t:'road',i:p.id,road:r})}});
   await this.wait(700);const q=[0,1,2].map(r=>this.question(r));this.cast({t:'ask',q:q.map(x=>x.id),ms:T.ask});
   const an=await this.collect('ans',T.ask,p=>[rnd(4500,12500),()=>{const ok=Math.random()<R.botSkill(s,p);return {t:'ans',ok,dbl:ok&&p.dbl>0&&Math.random()<.6}}],i=>this.cast({t:'done',i}));if(this.dead)return;
   const ans=s.pl.map(p=>{const a=an[p.id];const dbl=!!(a?.dbl&&p.dbl>0);if(dbl)p.dbl--;if(a?.half&&p.half>0)p.half--;return {road:road[p.id].road,ok:!!a?.ok,dbl,none:!a}});
   q.forEach((x,r)=>{if(s.pl.some(p=>!p.bot&&ans[p.id].road===r&&!ans[p.id].ok))this.back[r].push([x,s.r+5])});
   await this.wait(1500);const ev=R.resolve(s,ans);this.cast({t:'res',s,ev,ans});await this.wait(T.show+ev.hits.length*T.hit);
   if(!s.over&&R.isDragon(s)){const n=this.nums.pop()||mix(NUM)[0];this.cast({t:'num',id:n.id,ms:T.num});
    const g=await this.collect('guess',T.num,p=>[rnd(4000,11000),()=>({t:'guess',g:Math.round(n.n+(n.hi-n.lo)*(Math.random()+Math.random()-1)*.42)})],i=>this.cast({t:'done',i}));if(this.dead)return;
    const gs=s.pl.map(p=>g[p.id]?Math.max(n.lo,Math.min(n.hi,+g[p.id].g||0)):null);const best=R.dragon(s,n,gs);this.cast({t:'numres',s,id:n.id,gs,best});await this.wait(6500)}}
  if(!this.dead)this.cast({t:'over',s})}
}
