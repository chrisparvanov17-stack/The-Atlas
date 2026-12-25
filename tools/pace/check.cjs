/* node tools/pace/check.cjs: plays pretend devices through the picture steps of nikol-pace.js */
global.window={};global.matchMedia=()=>({matches:false});global.screen={width:1,height:1};require('../../nikol-pace.js');
let bad=0;const run=(name,ms,secs,want,start=0,events)=>{let s=start;const L=[];const p=window.nkPace.pace({get:()=>s,set:v=>{s=v},log:(a,b)=>L.push(a+' '+b)});p.calm(14);let t=0;while(t<secs){let d=ms(s,t)/1000;/* screens show pictures at 60 a second */d=Math.ceil(d*60-.001)/60;t+=d;p.tick(d,true)}const ok=want(s,L);if(!ok)bad++;console.log(ok?'✓':'✗',name,'→ step',s,'|',L.join(', '))};
run('fast phone, 3 slow seconds once',(s,t)=>t>40&&t<43?60:12,120,s=>s===0);
run('phone in battery saving, 30 a second',()=>33.3,300,(s,L)=>s===0&&L.length===2);
run('weak phone, fine at step 2',s=>[45,34,15,12,10][s],300,s=>s===2);
run('very weak phone',s=>[90,80,60,50,40][s],300,s=>s===4);
run('phone stuck low from before',()=>12,200,s=>s===0,4);
run('stuck low, step 1 is its best',s=>[40,14,12,10,9][s],400,(s,L)=>s===1&&L.length<9,4);
process.exit(bad)
