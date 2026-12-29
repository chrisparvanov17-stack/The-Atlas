/* The rules, without any screen, so that a thousand matches can be played in a second (tools/castle/sim.mjs).
   Two teams (0 blue, 1 red). Three roads of five towns. front[road] runs from -2 (red holds all five) to 2 (blue holds all five).
   Everybody picks a road and gets a question. A right answer gives one move:
     atk  pushes the road,  def  stops one attack on the road, two at your own castle wall (and a stopped attack charges the blocker),
     save charges the hero, pow  is the big power of the hero's job, when three charges are full.
   A wrong answer gives no move. The team with more attack left on a road moves it one town, three or more moves it two.
   A push past the last town hits the castle and throws the road back to the middle. In the storm every push is two towns and a hit takes two hearts. */
export const MODES={full:{hearts:5,last:42,storm:20},quick:{hearts:3,last:17,storm:9}},EVERY=5,FULL=3;
/* war: a blow of three that nobody can stop; grd: nothing gets through to the team; arc: an arrow on every road; mag: heals a heart and attacks */
export const JOBS=['mag','arc','grd','war','grd','war','arc','mag'],job=p=>JOBS[p.h||0];
export const TOWNS=[['Враца','Плевен','Свищов','Русе','Шумен'],['Копривщица','Троян','Габрово','Котел','Карнобат'],['Благоевград','Пловдив','Хасково','Ямбол','Бургас']];
export const start=(pl,mode='full')=>({r:0,mode,hearts:[MODES[mode].hearts,MODES[mode].hearts],front:[0,0,0],dragon:-1,over:null,pl:pl.map((p,i)=>({id:i,combo:0,best:0,right:0,all:0,pts:0,ch:0,blk:0,pow:0,towns:0,hits:0,...p}))});
export const owner=(s,road,i)=>{const f=s.front[road];return i<2+f?0:i>2+f?1:f>=2?0:f<=-2?1:-1};
export const isDragon=s=>s.r>0&&s.r%EVERY===0;
/** ans: per player {road, ok, mv}. Returns what happened, in the order it should be shown. */
export function resolve(s,ans){const ev={gain:[],roads:[],hits:[],acts:[],heal:[]},at=[[0,0],[0,0],[0,0]],df=[[0,0],[0,0],[0,0]],un=[[0,0],[0,0],[0,0]],full=MODES[s.mode].hearts;
 s.pl.forEach((p,i)=>{const a=ans[i];if(!a)return;p.all++;let g=0,mv=null;
  if(a.ok){p.right++;p.combo++;p.best=Math.max(p.best,p.combo);g=10+Math.min(p.combo-1,5)*4;p.pts+=g;const had=p.ch;p.ch=Math.min(FULL,p.ch+1);mv=['atk','def','save','pow'].includes(a.mv)?a.mv:'atk';if(mv==='pow'&&had<FULL)mv='atk';
   const t=p.team,k=s.dragon===t?2:1;
   if(mv==='atk')at[a.road][t]+=k;else if(mv==='def')df[a.road][t]+=s.front[a.road]===(t?2:-2)?2:1;else if(mv==='save')p.ch=Math.min(FULL,p.ch+1);
   else{p.ch=0;p.pow++;const j=job(p);if(j==='war')un[a.road][t]+=3*k;else if(j==='grd'){for(let r=0;r<3;r++)df[r][t]+=9;at[a.road][t]+=k}else if(j==='arc')for(let r=0;r<3;r++)at[r][t]+=k;else{at[a.road][t]+=k;if(s.hearts[t]<full){s.hearts[t]++;ev.heal.push(t)}}}
  }else p.combo=0;
  ev.gain.push({i,ok:a.ok,g,combo:p.combo,road:a.road});ev.acts[i]={road:a.road,ok:!!a.ok,mv,j:job(p),st:0,none:!!a.none}});
 for(let r=0;r<3;r++){const g=[0,1].map(t=>Math.max(0,at[r][t]-df[r][1-t])),stop=[0,1].map(t=>at[r][t]-g[t]),n=g.map((x,t)=>x+un[r][t]);
  s.pl.forEach((p,i)=>{const a=ev.acts[i];if(!a||a.road!==r)return;if((a.mv==='atk'||a.mv==='pow')&&stop[p.team]&&!n[p.team])a.st=1;if(a.mv==='def'&&stop[1-p.team]){a.st=2;p.blk++;p.ch=Math.min(FULL,p.ch+1)}});
  const d=n[0]-n[1],o={r,n,stop,d,from:s.front[r],to:s.front[r]};if(!d){ev.roads.push(o);continue}
  const t=d>0?0:1,step=Math.abs(d)>=3||Math.abs(d)>=2&&behind(s,t)||s.r>=MODES[s.mode].storm?2:1,sg=t?-1:1,from=s.front[r];let to=from+sg*step,hit=0;
  if(Math.abs(to)>2){hit=1;to=0}s.front[r]=to;ev.roads.push({...o,to,hit,team:t});
  s.pl.forEach((p,i)=>{const a=ev.acts[i];if(p.team!==t||a?.road!==r||!['atk','pow'].includes(a.mv))return;if(hit)p.hits++;else p.towns+=Math.abs(to-from)});
  if(hit){s.hearts[1-t]-=s.r>=MODES[s.mode].storm?2:1;ev.hits.push({r,team:t})}}
 s.dragon=-1;end(s);return ev}
/** A team two hearts behind fights harder: two ahead on a road is enough for two towns. It still has to answer right. */
export const behind=(s,t)=>s.hearts[1-t]-s.hearts[t]>=2;
/** The dragon: guesses per player; the closest one wins it for the team. Its next attacks count double. */
export function dragon(s,num,guess){let best=null;guess.forEach((g,i)=>{if(g==null)return;const d=Math.abs(g-num.n);if(!best||d<best.d)best={i,d,g}});
 if(best){s.dragon=s.pl[best.i].team;s.pl[best.i].pts+=30}return best}
function end(s){const [a,b]=s.hearts;if(a<=0||b<=0)s.over={win:a===b?tie(s):a>b?0:1,why:'castle'};
 else if(s.r>=MODES[s.mode].last)s.over={win:a===b?tie(s):a>b?0:1,why:'time'}}
const tie=s=>{const f=s.front.reduce((x,y)=>x+y,0);if(f)return f>0?0:1;const p=[0,0];s.pl.forEach(x=>p[x.team]+=x.right);return p[0]>=p[1]?0:1};
/** Where a computer player goes: finish an attack, save the castle, or its favourite road. */
export function botRoad(s,p,taken,r=Math.random){const sg=p.team?-1:1,w=[0,1,2].map(i=>{const f=s.front[i]*sg,mates=taken.filter(t=>t.team===p.team&&t.road===i).length;return (f===2?2:f===-2?2.4:1)+(i===p.fav?.9:0)-mates*.9+r()*1.2});return w.indexOf(Math.max(...w))}
/** Computer players start average and drift to the level of the people in the match, so matches stay close. */
export function botSkill(s,p){const h=s.pl.filter(x=>!x.bot),a=h.reduce((n,x)=>n+x.all,0),k=h.reduce((n,x)=>n+x.right,0);const lvl=.65*(k+3.2)/(a+5)+.22;return Math.max(.3,Math.min(.88,lvl+(p.edge||0)))}
/** What a computer player does with a right answer. */
export function botMove(s,p,road,r=Math.random){const f=s.front[road]*(p.team?-1:1);if(p.ch>=FULL&&(job(p)!=='mag'||s.hearts[p.team]<MODES[s.mode].hearts)&&r()<.75)return 'pow';const x=r();if(f===-2)return x<.5?'def':x<.92?'atk':'save';if(f===2)return x<.78?'atk':x<.9?'save':'def';return x<.6?'atk':x<.78?'def':'save'}
