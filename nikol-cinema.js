/* The film look of game 2: the light that every land gives to leaves, people and air, the arrival in a land
   with its name across the screen, the first look at a monster, and a camera that breathes. window.nkCine
   It only watches the game: it never changes a question, a hit or a reward. */
(function(){'use strict';
let T=null,X=null,L0=null,arr=0,arrD=0,fight=null,ft=0,fov=0,shk=0,punch=0,acc=9,envN=-9,atm=null,skyM=null,held=0;
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,ease=x=>x*x*(3-2*x),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ARR=3;/* seconds the camera needs to come down to the player */
function css(){if(document.getElementById('cnCss'))return;const s=document.createElement('style');s.id='cnCss';s.textContent=`
#nkG .cnT{position:absolute;inset:0;z-index:3;pointer-events:none;display:grid;place-items:center;align-content:center;padding:0 18px 12vh;text-align:center;color:#fff8e6;animation:cnO 3.6s both}
#nkG .cnT::before{content:"";position:absolute;left:0;right:0;top:50%;height:260px;transform:translateY(calc(-50% - 6vh));background:radial-gradient(closest-side,rgba(16,10,4,.62),rgba(16,10,4,0))}
#nkG .cnT>*{position:relative}
#nkG .cnT b{font:700 clamp(32px,6.4vw,72px)/1.08 Philosopher,Georgia,serif;letter-spacing:.045em;text-shadow:0 2px 0 #0006,0 6px 26px #000a;animation:cnL 3.6s both cubic-bezier(.2,.7,.2,1);text-wrap:balance}
#nkG .cnT i{display:block;width:min(420px,64vw);height:2px;margin:14px auto 12px;background:linear-gradient(90deg,transparent,#e9c469 22%,#fff1c0 50%,#e9c469 78%,transparent);animation:cnW 3.6s both cubic-bezier(.2,.7,.2,1)}
#nkG .cnT small{font-size:clamp(14px,1.7vw,18px);font-weight:600;text-shadow:0 1px 6px #000c}
#nkG .cnF{position:absolute;left:0;right:0;top:34%;z-index:6;pointer-events:none;text-align:center;color:#fff;animation:cnO 1.35s both}
#nkG .cnF::before{content:"";position:absolute;inset:-14px 0;background:linear-gradient(90deg,transparent,rgba(20,8,4,.82) 24%,rgba(20,8,4,.82) 76%,transparent)}
#nkG .cnF b{position:relative;display:block;font:700 clamp(30px,5.4vw,60px)/1.1 Philosopher,Georgia,serif;letter-spacing:.03em;text-shadow:0 3px 18px #000;animation:cnS 1.5s both cubic-bezier(.15,.8,.2,1)}
#nkG .cnF small{position:relative;font-size:16px;font-weight:700;color:#ffd98a}
#nkG.cnIn .gBat,#nkG.cnIn .gHandF{animation:cnUp .45s .95s both cubic-bezier(.2,.8,.2,1)}
@keyframes cnO{0%{opacity:0}14%{opacity:1}74%{opacity:1}100%{opacity:0}}
@keyframes cnL{0%{letter-spacing:.2em;filter:blur(6px)}30%,100%{letter-spacing:.045em;filter:none}}
@keyframes cnW{0%{transform:scaleX(0)}32%,100%{transform:none}}
@keyframes cnS{0%{transform:translateX(-60px) scale(1.12)}26%,100%{transform:none}}
@keyframes cnUp{from{opacity:0;translate:0 34px}to{opacity:1;translate:0 0}}
@media (prefers-reduced-motion:reduce){#nkG .cnT b,#nkG .cnT i,#nkG .cnF b,#nkG.cnIn .gBat,#nkG.cnIn .gHandF{animation:none}}`;document.head.append(s)}
const put=(cls,html,ms)=>{const G=X.g();if(!G?.root)return;G.root.querySelectorAll('.'+cls).forEach(e=>e.remove());const d=document.createElement('div');d.className=cls;d.setAttribute('role','status');d.innerHTML=html;G.root.append(d);setTimeout(()=>d.remove(),ms)};
/* a new land: remember its sky for the reflections */
function land(L){L0=L;fight=null;acc=9;envN=-9;skyM=null;L.group.traverse(o=>{if(!skyM&&o.name==='sky')skyM=o});arr=0}
function arrive(L,ico,name,sub){css();put('cnT',`<b>${esc(name)}</b><i></i><small>${esc(sub)}</small>`,3600);arr=calm()||L.ld.cave?0:1;arrD=0}
/* what the camera adds to the usual view: d times the distance, p more height, y more turn */
const K={d:1,p:0,y:0};
function cam(dt,p,tgt,tall){const G=X.g();K.d=1;K.p=K.y=0;K.cut=false;const b=G.battleCam;
 if(b&&fight!==b.m){fight=b.m;ft=0;K.cut=!calm();const m=b.m;if(!m.review&&m.nm){css();put('cnF',`<b>${esc(m.nm)}</b><small>${m.boss?'👑 ':''}Ниво ${m.lv||1}</small>`,1500);G.root.classList.add('cnIn');setTimeout(()=>X.g()?.root?.classList.remove('cnIn'),1500)}}
 if(!b)fight=null;else if(!calm()){ft+=dt;const k=1-ease(cl((ft-.45)/.95));if(k>0){const m=b.m.g.o.position;tgt.x+=(m.x-tgt.x)*k*.8;tgt.z+=(m.z-tgt.z)*k*.8;tgt.y+=(m.y+(b.m.boss?.9:.1)-tgt.y)*k;K.d=1-.45*k;K.p=-.2*k;K.y=.5*k}}
 /* arriving: high and wide, then down behind the hero; any step or touch ends it at once */
 if(arr>0){arrD+=dt;const k=G.keys,mv=G.joy.x||G.joy.y||k.w||k.a||k.s||k.d||k.arrowup||k.arrowdown||k.arrowleft||k.arrowright||G.move||G.busy;arr=mv?Math.max(0,arr-dt*2.5):Math.min(arr,1-cl(arrD/ARR));const e=ease(arr);K.d*=1+.75*e;K.p-=.13*e;K.y+=.75*e}
 return K}
/* once per picture, after the camera is placed */
function lens(dt){const G=X.g(),c=G.cam;if(!c)return;const run=G.mvN===2&&!G.busy,car=Math.abs(G.carV||0),want=calm()?0:G.battleCam?-3:car>2?Math.min(9,car*.3):run?4.5:0;fov+=(want-fov)*Math.min(1,dt*3);
 const s=G.shake||0;if(s>shk+.12){punch=Math.min(1,s*1.6)}shk=s;punch=Math.max(0,punch-dt*4);const f=58+fov+(G.fovX||0)-(calm()?0:punch*3.2);if(Math.abs(c.fov-f)>.02){c.fov=f;c.updateProjectionMatrix()}
 if(!calm()&&!G.keys.shift&&!(G.mvN>0)&&!G.busy){held=Math.min(1,held+dt*.4)}else held=Math.max(0,held-dt*3);if(held>0){const t=G.t;c.rotation.z+=Math.sin(t*.43)*.0022*held;c.rotation.x+=Math.sin(t*.61)*.0018*held}
 if(G.post){G.post.flash=calm()?0:punch*.12;const d=G.battleCam?.8:0;G.post.dof+=(d-G.post.dof)*Math.min(1,dt*2.2);if(G.battleCam)G.post.focus=c.position.distanceTo(G.battleCam.m.g.o.position)+6}
 window.nkEpic?.lens(dt,c)}
/* leaves, people and air take their light from the sun and sky of this moment */
function light(dt){dt=cl(dt,0,.05);const G=X.g(),U=X.NL.U,L=G.L;if(!L)return null;lens(dt);U.lo.value=(G.q||0)>1?1:0;if(!atm)atm={dir:new T.Vector3(),sun:new T.Color(),mist:new T.Color(),k:0,g:0,y:0};
 const S=G.sun,cave=L.ld.cave,n=cave?0:window.nkSky?.night?.()||0,inf=cave?null:window.nkSky?.info?.(),W=inf?.W,w=inf?.w||0;atm.dir.copy(S.position).sub(S.target.position).normalize();U.sun.value.copy(atm.dir);U.sunC.value.copy(S.color).multiplyScalar(S.intensity*.42*(cave?.3:1));U.rim.value.copy(G.hemi.color).multiplyScalar(G.hemi.intensity*(1.1-n*.35));
 const rain=W?.k==='rain'?W.a:0;U.wet.value+=((rain>.2?1:0)-U.wet.value)*Math.min(1,dt*(rain>.2?.12:.02));
 atm.sun.copy(S.color).multiplyScalar(S.intensity*.22*(1-rain*.7));const F=G.scene.fog;atm.mist.copy(F?F.color:S.color).lerp(S.color,.12);atm.k=cave?0:.0014+w*.005+n*.003+(W?.k==='mist'?W.a*.012:0)+(L.ld.rich?.0035:0);atm.g=cave?0:.5+w*.5-n*.3;atm.y+=(G.me.o.position.y-.5-atm.y)*Math.min(1,dt*2);
 if((acc+=dt)>1){acc=0;if(L===L0){X.NL.lift(G.me.o);(L.npcs||[]).forEach(o=>o.g?.o&&X.NL.lift(o.g.o));(L.mons||[]).forEach(o=>o.g?.o&&X.NL.lift(o.g.o))}
  if(skyM&&G.post&&(G.q||0)<2&&Math.abs(n-envN)>.34){envN=n;const o=G.R.getRenderTarget(),low=new T.Color(L.ld.g[0]).convertSRGBToLinear().multiplyScalar(.6*(1-n*.7));X.NL.envFrom(G.R,skyM,low);G.R.setRenderTarget(o)}}
 return cave?null:atm}
window.nkCine={init(t,x){T=t;X=x;css();return this},land,arrive,cam,light};
})();
