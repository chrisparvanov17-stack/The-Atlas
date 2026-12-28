import * as T from './lib/three.js';import {AIR} from './look.js';import {World,floor,START} from './world.js';import {loadMoves,loadPerson} from './people.js';import {Hero} from './hero.js';import {Eye} from './eye.js';import {Input} from './input.js';
const $=i=>document.getElementById(i),qs=new URLSearchParams(location.search),TEST=qs.has('test'),phone=matchMedia('(pointer:coarse)').matches;
export const Q=phone?{shadow:1024,land:220,grass:26000,reach:46,trees:80,rocks:40,leaves:16,px:1.5}:{shadow:2048,land:300,grass:90000,reach:72,trees:130,rocks:70,leaves:26,px:1.75};
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:TEST});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;const S=new T.Scene(),C=new T.PerspectiveCamera(48,1,.1,2000);
let px=Math.min(devicePixelRatio,Q.px);const size=()=>{R.setPixelRatio(TEST?+qs.get('px')||1:px);R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};size();addEventListener('resize',size);
await loadMoves('./art/moves.json');const girl=await loadPerson('./art/girl.glb'),W=new World(S,Q),h=new Hero(girl,W,floor,S),E=new Eye(C,floor),I=new Input($('c'),E);h.light(true);
h.bound=p=>{const m=Math.hypot(p.x,p.z-20);if(m>104){p.x*=104/m;p.z=20+(p.z-20)*104/m}};h.place(START.x,START.z,0);E.snap(h);
const FIX=1/60;let acc=0,clock=0;
function step(dt){clock+=dt;AIR.t.value=clock;const w=window.robot?.want||I.want(E.yaw);if(!h.busy)h.move(dt,w,I.take('jump')||window.robot?.jump,I.k.fast||(I.stick?.l>1.35)||window.robot?.fast);if(window.robot)window.robot.jump=0;for(const e of h.ev){if(e==='land'||e==='thud'){h.land();if(e==='thud')E.hit(.5)}}h.ev.length=0}
function frame(dt){h.pose(dt);W.tick(dt,h.p);E.tick(dt,h);AIR.eye.value.copy(C.position);AIR.lamp.value.set(h.p.x,h.p.y+.9,h.p.z,h.lit&&W.dark>.3?5:0)}
export const draw=()=>R.render(S,C);
window.game={h,W,E,I,AIR,step,draw,R,floor,run(sec){for(let i=0;i<sec*60;i++){step(FIX);if(i%2)frame(FIX*2)}},T};
let slow=0,last=performance.now();if(!TEST){const f=n=>{requestAnimationFrame(f);const dt=Math.min(.1,(n-last)/1000);last=n;acc+=dt;let k=0;while(acc>=FIX&&k++<6){step(FIX);acc-=FIX}if(k>6)acc=0;frame(dt);draw();slow=slow*.97+dt*.03;if(slow>.030&&px>.8){px*=.88;slow=.018;size()}};requestAnimationFrame(f)}
$('load')?.remove();window.ready=1;
