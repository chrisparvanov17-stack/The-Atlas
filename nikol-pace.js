/* Game 2: how rich the picture may be on this device, and lighter pictures for phones.
   The steps, from the best picture to the lightest: 0 everything, 1 without the depth effects, 2 to 4 fewer details and no shadows.
   A slow moment (a land that has just opened, villagers still arriving) no longer spoils the picture for good:
   it goes down only after two slow measures in a row, and comes back by itself when the device keeps up. */
(()=>{'use strict';
const WIN=4,SLOW=40,GOOD=55;
/* set(step): shows that step; busy(): not a moment to measure or change */
function pace({get,set,max=4,log=()=>{}}){let n=0,t=0,even=0,low=0,good=0,wait=0,was=null,floor=0,up=0,capped=false;
 const go=(s,why)=>{log(s,why);set(s)};
 return{get capped(){return capped},
  /* a new land: loading is not the device's fault */calm(s=12){wait=Math.max(wait,s);n=t=even=0;low=good=0;was=null},
  tick(dt,ok){if(wait>0){wait-=dt;return}if(!ok){n=t=even=0;return}
   n++;t+=dt;if(dt>.031&&dt<.036)even++;if(t<WIN)return;const fps=n/t,steady=even/n>.85;n=t=even=0;const s=get();
   /* the last step down changed nothing and every picture takes exactly 1/30 s: the phone itself holds 30 (battery saving). Give the picture back */
   if(was){const w=was;was=null;if(steady&&w.steady&&fps<w.fps*1.12){capped=true;low=0;go(w.s,'capped');return}}
   if(fps<SLOW&&!(capped&&fps>26)){good=0;if(++low<2)return;low=0;if(s>=max)return;if(up){/* the better picture was too much: stay here this time */floor=s+1;up=0}was={fps,s,steady};go(s+1,'slow '+fps.toFixed(0));return}
   low=0;if(up&&++up>4)up=0;
   if(fps>=GOOD&&s>floor){if(++good>=5){good=0;up=1;go(s-1,'fast')}}else good=0}}}
/* on a phone a person is a few centimetres tall: smaller pictures look the same and take a quarter of the memory */
const SMALL=(()=>{try{return matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900}catch(e){return false}})();
async function lighter(root,cap){if(!SMALL||typeof createImageBitmap!=='function')return;const seen=new Map(),jobs=[];
 root.traverse(o=>{for(const m of[].concat(o.material||[]))for(const k of['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','alphaMap']){const t=m[k],i=t?.image;if(!i||t.userData_lt)continue;t.userData_lt=1;const big=Math.max(i.width,i.height);if(big<=cap)continue;
  jobs.push((async()=>{if(!seen.has(i))seen.set(i,createImageBitmap(i,{resizeWidth:Math.round(i.width*cap/big),resizeHeight:Math.round(i.height*cap/big),resizeQuality:'high',premultiplyAlpha:'none',colorSpaceConversion:'none'}).catch(()=>null));const b=await seen.get(i);if(b&&b.width<i.width){t.image=b;t.needsUpdate=true}})())}});
 await Promise.all(jobs);for(const [i,p] of seen){const b=await p;if(b&&b.width<i.width)i.close?.()}}
window.nkPace={pace,lighter,small:SMALL};
})();
