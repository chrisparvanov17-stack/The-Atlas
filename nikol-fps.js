/* First person with a mouse for game 2: the pointer is locked, the mouse turns the view and a crosshair stays in the middle.
   WASD walks and steps sideways, a click uses what the crosshair is on (or strikes), E acts, Tab frees the mouse (tap: until the next tap, hold: while held).
   The mouse comes back by itself for every menu, talk and battle, and is locked again after it. Phones keep the finger controls. */
(()=>{
let X=null,want=false,ours=false,man=0,bad=false,once=false,raw=true,asked=false,tryT=0,av=0,cl=0,still=0,xh=null,hint=null,seenT=0,cur=null;
const KEY='nkG.sens',fine=matchMedia('(pointer: fine)'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let sens=1;try{sens=clamp(+localStorage.getItem(KEY)||1,.2,3)}catch(e){}
const css=`#nkG .gXh{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;pointer-events:none;z-index:4;filter:drop-shadow(0 0 1.5px #000c)}
#nkG .gXh i{position:absolute;background:#fff;border-radius:2px;transition:transform .12s,background .12s}
#nkG .gXh i:nth-child(1){left:12px;top:0;width:2px;height:8px}#nkG .gXh i:nth-child(2){left:12px;bottom:0;width:2px;height:8px}
#nkG .gXh i:nth-child(3){top:12px;left:0;height:2px;width:8px}#nkG .gXh i:nth-child(4){top:12px;right:0;height:2px;width:8px}
#nkG .gXh i:nth-child(5){left:12px;top:12px;width:2px;height:2px}
#nkG .gXh.hot i{background:#ffd65a}#nkG .gXh.foe i{background:#ff6a5a}
#nkG .gXh:is(.hot,.foe) i:nth-child(1){transform:translateY(3px)}#nkG .gXh:is(.hot,.foe) i:nth-child(2){transform:translateY(-3px)}
#nkG .gXh:is(.hot,.foe) i:nth-child(3){transform:translateX(3px)}#nkG .gXh:is(.hot,.foe) i:nth-child(4){transform:translateX(-3px)}
#nkG .gXhH{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);pointer-events:none;z-index:4;background:rgba(30,20,12,.82);color:#fff2cf;border:2px solid #d8a83c;border-radius:14px;padding:7px 14px;font-weight:700;font-size:14px;width:max-content;max-width:60vw}
#nkG .gXhH kbd{background:#fff2cf;color:#3a2412;border-radius:6px;padding:1px 7px;margin-right:4px;font:inherit}
#nkG .gSens{display:block;padding:10px 14px}#nkG .gSens input{width:100%;margin-top:8px;accent-color:#d8a83c}
@media (prefers-reduced-motion:reduce){#nkG .gXh i{transition:none}}`;
const G=()=>X?.G();
const locked=()=>{const g=G();return !!g?.cv&&document.pointerLockElement===g.cv};
/* a mouse player in first person, menus or not */
const mouse=()=>!!G()?.L&&fine.matches&&!!Element.prototype.requestPointerLock&&X.eyes();
const active=()=>mouse()&&!X.busy();
/* n: how many more times to try, because browsers refuse for about a second after Esc */
function lock(n=0){clearTimeout(tryT);const g=G();if(!g?.cv||locked()||!active())return;man=0;av=0;
 const no=e=>{if(raw&&e?.name==='NotSupportedError'){raw=false;return lock(n)}if(n>0)tryT=setTimeout(()=>lock(n-1),180);else if(asked&&!once)bad=true};
 /* raw mouse movement: no acceleration and no false jumps */
 try{const p=g.cv.requestPointerLock(raw?{unadjustedMovement:true}:undefined);p?.catch?.(no)}catch(e){no(e)}}
function free(){clearTimeout(tryT);if(locked()){ours=true;document.exitPointerLock()}}
function changed(){const g=G();if(locked()){ours=false;once=true;X.drop();document.activeElement?.blur?.();if(man||!active())free();return}if(!g)return;/* Tab: keep walking; anything else: stop */if(!ours)for(const k in g.keys)g.keys[k]=0;ours=false}
function move(e){const g=G();if(!g||!locked()||!active()||e.pointerType==='touch')return;const dx=e.movementX||0,dy=e.movementY||0;
 /* some browsers now and then report one false jump: far bigger than the movement around it */const d=Math.hypot(dx,dy),jump=d>120&&d>av*8+60;av+=(Math.min(d,300)-av)*.3;if(jump)return;
 const s=.0022*sens;if(X.car()){cl=clamp(cl-dx*s,-2.4,2.4);still=0}else g.yaw-=dx*s;g.fpP=clamp((g.fpP||0)-dy*s,-1.45,1.45)}

/* ---------- what the crosshair is on: the view line against an upright pillar around each thing ---------- */
function aim(){const g=G();if(!g||!locked()||!active()||X.car())return null;const L=g.L,o=g.cam.position,cp=Math.cos(g.fpP||0),dx=-Math.sin(g.yaw)*cp,dy=Math.sin(g.fpP||0),dz=-Math.cos(g.yaw)*cp;let best=null,bd=1e9;
 const chk=(x,z,r,h,reach,t)=>{const vx=x-o.x,vz=z-o.z,far=Math.hypot(vx,vz)-r;if(far>reach)return;const q=dx*dx+dz*dz;if(q<1e-4)return;const s=(vx*dx+vz*dz)/q;if(s<=0||Math.hypot(vx-dx*s,vz-dz*s)>r)return;const y=o.y+dy*s,b=L.H(x,z);if(y<b-.4||y>b+h)return;if(s<bd){bd=s;best=t}};
 for(const s of L.shrines)chk(s.x,s.z,1.3,4,5,{kind:'shrine',s});
 for(const n of L.npcs)if(n.g.o.visible!==false)chk(n.x,n.z,.8,2.6,5,{kind:'npc',n});
 for(const p of L.portals)chk(p.x,p.z,1.9,5,5,{kind:'portal',p});
 for(const m of L.mons)if(m.st!=='dead'&&m.g.o.visible!==false)chk(m.g.o.position.x,m.g.o.position.z,m.boss?2.2:1,m.boss?6:2.8,6,{kind:'mon',m});
 return best}

/* true: this press belongs to first person */
function down(e){if(e.pointerType==='touch'||!active())return false;if(!locked()){if(bad)return false;asked=true;lock(10);return true}
 if(e.button===0){const t=aim();if(t)X.act(t);else X.hit()}return true}
/* the browser frees the mouse on Esc by itself; in first person Esc never leaves the game, the ✕ button does */
const esc=()=>mouse();
/* Tab: a tap shows the cursor until the next tap, holding shows it only while held */
let tabT=0;
function key(e){if(e.key!=='Tab'||e.ctrlKey||e.altKey||e.metaKey||!active()||e.target.closest?.('input,textarea'))return;e.preventDefault();
 if(e.type==='keyup'){if(tabT&&man&&e.timeStamp-tabT>350)lock(4);tabT=0;return}
 if(e.repeat)return;if(locked()){tabT=e.timeStamp||1;man=1;free()}else{tabT=0;lock(10)}}

function tick(dt){const g=G();if(!g)return;const a=active();
 if(a&&!want)lock();if(!a&&want)free();want=a;
 const lk=a&&locked();
 if(lk&&!X.car()&&g.me)g.me.o.rotation.y=g.yaw+Math.PI;
 /* in the car you can look around; the view comes back to the road while driving */
 if(!a||!X.car())cl=0;else if((still+=dt)>1.2&&Math.abs(g.carV||0)>1)cl*=Math.exp(-dt*3);
 if(a&&!xh?.isConnected){xh=document.createElement('div');xh.className='gXh';xh.setAttribute('aria-hidden','true');xh.innerHTML='<i></i><i></i><i></i><i></i><i></i>';hint=document.createElement('div');hint.className='gXhH';hint.innerHTML='<kbd>Tab</kbd> или щрак: обратно в играта';g.root.append(xh,hint)}
 if(!xh)return;xh.hidden=!lk;hint.hidden=!a||lk;xh.style.display=lk?'':'none';hint.style.display=a&&!lk?'':'none';
 if((seenT-=dt)<0){seenT=.08;cur=aim();xh.classList.toggle('foe',cur?.kind==='mon');xh.classList.toggle('hot',!!cur&&cur.kind!=='mon')}}
function end(){free();man=0;want=false;xh=hint=cur=null}

/* the speed of the mouse, in the settings; kept on this computer */
const row=()=>fine.matches?`<label class="gSw gSens"><span><b>🖱️ Скорост на мишката</b><small>За изгледа през очите на героя: <em data-sv>${sens.toFixed(1)}</em></small></span><input type="range" min=".2" max="3" step=".1" value="${sens}" data-sens aria-label="Скорост на мишката"></label>`:'';
function set(e){if(!e.target.matches?.('[data-sens]'))return;sens=clamp(+e.target.value||1,.2,3);const v=e.currentTarget.querySelector('[data-sv]');if(v)v.textContent=sens.toFixed(1);try{localStorage.setItem(KEY,String(sens))}catch(_){}}

window.nkFps={init(x){X=x;const s=document.createElement('style');s.textContent=css;document.head.append(s);document.addEventListener('pointerlockchange',changed);addEventListener('pointermove',move);addEventListener('keydown',key,true);addEventListener('keyup',key,true);addEventListener('blur',()=>{const g=G();if(g)for(const k in g.keys)g.keys[k]=0});return this},
 mouse,locked,aim,down,esc,tick,end,row,set,carLook:()=>cl};
})();
