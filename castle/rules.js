/* The rules, without any screen, so that a thousand matches can be played in a second (tools/castle/sim.mjs).
   Two teams (0 blue, 1 red). Three roads of five towns. front[road] runs from -2 (red holds all five) to 2 (blue holds all five).
   Everybody picks a road, everybody answers. The team with more right answers on a road moves it one town forward;
   three or more ahead moves two. From the storm round on, a hit takes two hearts, so the end is never dull. A push past the last town hits the castle and throws the road back to the middle. */
export const MODES={full:{hearts:5,last:42,storm:25},quick:{hearts:3,last:17,storm:11}},EVERY=5,COMBO=3;
export const TOWNS=[['Враца','Плевен','Свищов','Русе','Шумен'],['Копривщица','Троян','Габрово','Котел','Карнобат'],['Благоевград','Пловдив','Хасково','Ямбол','Бургас']];
export const start=(pl,mode='full')=>({r:0,mode,hearts:[MODES[mode].hearts,MODES[mode].hearts],front:[0,0,0],dragon:-1,over:null,pl:pl.map((p,i)=>({id:i,combo:0,best:0,right:0,all:0,pts:0,half:0,dbl:0,towns:0,hits:0,...p}))});
export const owner=(s,road,i)=>{const f=s.front[road];return i<2+f?0:i>2+f?1:f>=2?0:f<=-2?1:-1};
export const isDragon=s=>s.r>0&&s.r%EVERY===0;
/** ans: per player {road, ok, dbl}. Returns what happened, in the order it should be shown. */
export function resolve(s,ans){const ev={gain:[],roads:[],hits:[]};
 s.pl.forEach((p,i)=>{const a=ans[i];if(!a)return;p.all++;let g=0,w=null;
  if(a.ok){p.right++;p.combo++;p.best=Math.max(p.best,p.combo);g=10+Math.min(p.combo-1,5)*4;if(a.dbl)g*=2;p.pts+=g;if(p.combo%COMBO===0){w=(p.combo/COMBO)%2?'half':'dbl';p[w]=Math.min(2,p[w]+1)}}else p.combo=0;
  ev.gain.push({i,ok:a.ok,g,w,combo:p.combo,road:a.road})});
 for(let r=0;r<3;r++){const n=[0,0];s.pl.forEach((p,i)=>{const a=ans[i];if(a&&a.ok&&a.road===r)n[p.team]+=(a.dbl?2:1)*(s.dragon===p.team?2:1)});
  const d=n[0]-n[1];if(!d){ev.roads.push({r,n,d:0,from:s.front[r],to:s.front[r]});continue}
  const t=d>0?0:1,step=Math.abs(d)>=3||Math.abs(d)>=2&&behind(s,t)?2:1,sg=t?-1:1,from=s.front[r];let to=from+sg*step,hit=0;
  if(Math.abs(to)>2){hit=1;to=0}s.front[r]=to;ev.roads.push({r,n,d,from,to,hit,team:t});
  const who=s.pl.filter((p,i)=>p.team===t&&ans[i]?.ok&&ans[i].road===r);who.forEach(p=>{if(hit)p.hits++;else p.towns+=Math.abs(to-from)});
  if(hit){s.hearts[1-t]-=s.r>=MODES[s.mode].storm?2:1;ev.hits.push({r,team:t})}}
 s.dragon=-1;end(s);return ev}
/** A team two hearts behind fights harder: two ahead on a road is enough for two towns. It still has to answer right. */
export const behind=(s,t)=>s.hearts[1-t]-s.hearts[t]>=2;
/** The dragon: guesses per player; the closest one wins it for the team. Its next answers count double. */
export function dragon(s,num,guess){let best=null;guess.forEach((g,i)=>{if(g==null)return;const d=Math.abs(g-num.n);if(!best||d<best.d)best={i,d,g}});
 if(best){s.dragon=s.pl[best.i].team;s.pl[best.i].pts+=30}return best}
function end(s){const [a,b]=s.hearts;if(a<=0||b<=0)s.over={win:a===b?tie(s):a>b?0:1,why:'castle'};
 else if(s.r>=MODES[s.mode].last)s.over={win:a===b?tie(s):a>b?0:1,why:'time'}}
const tie=s=>{const f=s.front.reduce((x,y)=>x+y,0);if(f)return f>0?0:1;const p=[0,0];s.pl.forEach(x=>p[x.team]+=x.right);return p[0]>=p[1]?0:1};
/** Where a computer player goes: finish an attack, save the castle, or its favourite road. */
export function botRoad(s,p,taken,r=Math.random){const sg=p.team?-1:1,w=[0,1,2].map(i=>{const f=s.front[i]*sg,mates=taken.filter(t=>t.team===p.team&&t.road===i).length;return (f===2?2:f===-2?2.4:1)+(i===p.fav?.9:0)-mates*.9+r()*1.2});return w.indexOf(Math.max(...w))}
/** Computer players start average and drift to the level of the people in the match, so matches stay close. */
export function botSkill(s,p){const h=s.pl.filter(x=>!x.bot),a=h.reduce((n,x)=>n+x.all,0),k=h.reduce((n,x)=>n+x.right,0);const lvl=(k+3.2)/(a+5);return Math.max(.3,Math.min(.88,lvl+(p.edge||0)))}
