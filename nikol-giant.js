/* The weekly giant of game 2: one enormous monster in the village with a health bar shared by every player.
   Each right answer takes 1 off it, whoever gives it and whenever. g2.gi = {w: week, n: my right answers, got: chest taken,
   o: an earlier week whose chest I have not taken}; g2.giF = the weeks in which I saw the giant fall. */
(()=>{
let T=null,X=null,A=null;
const HP=100,ROUND=10,RAD=9;
const KIND=[{t:'cr_golem',n:'Каменният великан',i:'🗿',c:'#d8c08a',s:3.4,h:'Спеше под хълма от хиляди години и се събуди гладен за знания.'},
 {t:'cr_dragon:#6ac4ee',n:'Леденият дракон',i:'🐉',c:'#8edcff',s:2.6,h:'Долетя от Ледената планина. Бои се само от верни отговори.'},
 {t:'cr_crab:#d8482a',n:'Лавовият рак',i:'🦀',c:'#ff9a5a',s:3.4,h:'Излезе от вулкана и заседна до селото. Бронята му е дебела.'},
 {t:'cr_mush:#7a4ad0',n:'Гъбеният цар',i:'🍄',c:'#c9a0ff',s:3.4,h:'Порасна за една нощ. Всяка грешка му е вкусна.'}];
const wk=()=>X.week();
/* whole weeks since a Monday long ago, so the four giants always follow one another, also over New Year */
const kind=()=>{const d=new Date();return KIND[Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5+3)/7)%KIND.length]};
const mine=()=>{const g=X.g2(),w=wk();if(!g.gi||g.gi.w!==w){const p=g.gi,o=p&&p.n>0&&!p.got?p.w:p?.o;g.gi={w,n:0};if(o)g.gi.o=o}return g.gi};
/* the giant's fall is written in the save of everyone who sees it, so a helper who comes back after Monday still gets the chest */
const fell=()=>{const g=X.g2(),w=wk(),f=g.giF||[];if(!f.includes(w)){g.giF=f.concat(w).slice(-8);X.save()}};
function owed(L){const m=mine();if(!m.o||X.view().busy||!X.players().some(p=>(p.me?X.g2():p.S?.g2)?.giF?.includes(m.o)))return;delete m.o;X.gain(40,80);X.chest();X.toast('🎁 Великанът от миналия път падна и ти помогна! Сандъкът ти е до теб. +80 🪙',6000)}
/* what everyone did this week; other players' saves may arrive a little later than their answers */
function total(){const w=wk(),me=mine(),who=[];let n=0;for(const p of X.players()){const g=p.me?me:p.S?.g2?.gi;if(g&&g.w===w&&+g.n>0){const k=Math.min(HP,Math.floor(+g.n));n+=k;who.push([p.me?'Ти':String(p.p?.n||'Приятел').slice(0,16),k])}}if(!who.some(x=>x[0]==='Ти')&&me.n>0){n+=me.n;who.push(['Ти',me.n])}who.sort((a,b)=>b[1]-a[1]);return {n:Math.min(HP,n),left:Math.max(0,HP-n),who}}
const ready=()=>X.runes()>0;
/* a clear place outside the village; its circle must not touch another place (the race paddock, the ponds) */
function spot(L){const open=(x,z)=>L.free(x,z,RAD+5)&&L.flats.every(f=>Math.hypot(x-f.x,z-f.z)>f.r+RAD+2);for(let k=0;k<400;k++){const r=80+k%8*6,a=.5+k*.41,x=Math.cos(a)*r,z=Math.sin(a)*r;if(open(x,z))return {x,z}}return {x:84,z:-60}}
async function spawn(L){if(L.id!=='hub'||L.gi||!ready())return;const s=L.gi=spot(L),t=total(),k=kind();s.k=k;
 const ring=new T.Mesh(new T.RingGeometry(RAD-.7,RAD,48),new T.MeshBasicMaterial({color:X.lin(k.c),transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(s.x,L.H(s.x,s.z)+.35,s.z);L.group.add(ring);s.ring=ring;L.flats.push({x:s.x,z:s.z,r:RAD});
 if(t.left<=0){s.down=1;fell();trophy(L,s);return}
 const m=await X.mon(L,k.t,s.x,s.z,{boss:1,plain:1,s:k.s,nm:k.n,sub:'Великанът на седмицата',trick:null});if(!X.live(L))return;m.giant=1;s.m=m;L.giant=m;m.g.o.rotation.y=Math.atan2(-s.x,22-s.z);m.g.o.children.filter(c=>c.isSprite&&c!==m.g.o.children[0]).forEach(c=>c.visible=false);tag(L,s,t);
 const g=X.g2();if(g.giSeen!==wk()){g.giSeen=wk();X.save();setTimeout(()=>{if(X.live(L)&&!X.view().busy)X.toast(`${k.i} <b>${k.n}</b> дойде край селото! Всички заедно имате седмица да го победите.`,6000)},5000)}}
function tag(L,s,t){if(s.lb)L.group.remove(s.lb);s.n=t.n;s.lb=X.label(`${s.k.i} ${s.k.n}`,t.left>0?`❤️ ${t.left} от ${HP}`:'Победен!',s.k.c);{const q=Math.hypot(s.x,s.z),k=1-(RAD+.5)/q;s.lb.position.set(s.x*k,L.H(s.x*k,s.z*k)+4.6,s.z*k)};s.lbS=s.lb.scale.clone().multiplyScalar(1.15);sign(s);L.group.add(s.lb)}
/* the sign shrinks as you come closer, so it fits a phone, and is gone during the fight */
function sign(s){const p=X.me().position;s.lb.visible=!X.view().battleCam;s.lb.scale.copy(s.lbS).multiplyScalar(Math.max(.4,Math.min(1,Math.hypot(p.x-s.x,p.z-s.z)/24)))}
/* after the fall: a pile of stones, and a chest for everyone who helped */
function trophy(L,s){tag(L,s,{n:HP,left:0});const mt=new T.MeshStandardMaterial({color:X.lin(s.k.c),roughness:.9,flatShading:true});for(let i=0;i<14;i++){const r=.5+(i*37%10)/9,a=i*2.4,d=i<5?1.2:2.6+(i%3)*.7,b=new T.Mesh(new T.DodecahedronGeometry(r,0),mt);b.position.set(s.x+Math.cos(a)*d,L.H(s.x,s.z)+r*.5+(i<5?1.1:0),s.z+Math.sin(a)*d);b.rotation.set(i,i*2,i*3);b.castShadow=true;L.group.add(b)}}
const prize=()=>{const g=mine();return g.n>0&&!g.got&&total().left<=0};
function fall(L){const s=L.gi;if(!s||s.down)return;s.down=1;fell();tag(L,s,{n:HP,left:0});const m=s.m;L.giant=null;s.m=null;if(m){X.play(m.g,'die',{once:true,hold:true});m.st='dead';setTimeout(()=>{if(X.live(L)){X.remove(m);trophy(L,s)}},2200)}X.snd('win');for(let i=0;i<4;i++)setTimeout(()=>X.live(L)&&X.sparks({x:s.x,y:L.H(s.x,s.z)+3+i,z:s.z},s.k.c,36,8),i*300);X.toast(`🎉 <b>${s.k.n}</b> падна! ${mine().n>0?'Сандъкът ти те чака до него.':'Следващият идва в понеделник.'}`,6000)}
let t1=0;
function tick(L,dt){const s=L?.gi;if(!s||!s.ring)return;s.ring.rotation.z+=dt*.25;if(s.lb)sign(s);t1-=dt;if(t1>0)return;t1=5;const V=X.view();if(V.battleCam)return;if(s.m&&s.m.st!=='dead')s.m.st='guard';if(V.busy){t1=.5;return}owed(L);const t=total();if(t.left<=0&&!s.down)return fall(L);if(!s.down&&t.n!==s.n)tag(L,s,t)}
const add=()=>{mine().n++;X.save()};
function info(){const t=total(),k=kind();return {t,k,list:t.who.length?t.who.slice(0,6).map(([n,c])=>`${n}: ${c}`).join(', '):''}}
function talk(L){const {t,k,list}=info(),g=mine();if(t.left<=0){if(prize())return X.talk('🎁',k.n,[`Великанът е победен! Верни отговори: ${list}.`,'Заслужи своя сандък!'],null,[['🎁 Вземи сандъка',()=>{const m=mine();if(m.got)return;m.got=1;X.gain(40,80);X.save();X.chest()}],['По-късно',()=>{}]]);return X.talk(k.i,k.n,[`Великанът е победен!${list?` Верни отговори: ${list}.`:''} Нов идва в понеделник.`])}
 X.talk(k.i,k.n,[`${k.h}`,`Остават му ❤️ ${t.left} от ${HP}. Всеки верен отговор на когото и да е от вас му взема 1.${list?` Досега помогнаха: ${list}.`:' Бъди {първи|първа}!'}`],null,[[`⚔️ Бий се (${Math.min(ROUND,t.left)} удара)`,()=>fight(L)],['По-късно',()=>{}]])}
function fight(L){const s=L.gi,m=s?.m;if(!m)return;const t=total();if(t.left<=0)return fall(L);const qs=X.questions();if(!qs.length)return;m.st='battle';m.hp=m.max=Math.min(ROUND,t.left);m.dmg=1;m.lv=X.level();X.battle({foe:m,qs,title:`${s.k.i} ${s.k.n}`,boss:true,c:'#8a5a2a',onAns:(q,r)=>{if(r)add()},end:end(L,m)})}
/* the same ending for the one who started the round and for friends who joined it */
function end(L,m){return (score,n,won)=>{m.st='guard';if(!won)return null;X.gain(20,20);const t=total();if(t.left<=0)fell();if(L.gi&&!L.gi.down)tag(L,L.gi,t);setTimeout(()=>{t1=0},300);return {big:t.left<=0?'🏆':'💥',h:t.left<=0?'Великанът пада!':'Великанът се олюля!',p:t.left<=0?'Заедно го победихте! +20 🪙. Вземи сандъка си до него.':`${score} верни отговора от теб. Остават му ❤️ ${t.left} от ${HP}. +20 🪙`}}}
const near=(L,p,chk)=>{const s=L.gi;if(s&&s.ring)chk(Math.hypot(p.x-s.x,p.z-s.z)-RAD,{kind:'giant'})};
const word=()=>prize()?'🎁 Вземи сандъка си':total().left<=0?`${kind().i} Виж кой помогна`:`${kind().i} ${kind().n}`;
window.nkGiant={init(t,x){T=t;X=x;return this},spawn,tick,near,word,talk,add,end,total,prize,ready,map:(L,em)=>{if(L.gi)em({x:L.gi.x,z:L.gi.z},L.gi.k.i)},_:{HP,KIND,mine,fight,kind}};
})();
