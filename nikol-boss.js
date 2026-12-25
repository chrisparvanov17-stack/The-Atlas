/* Game 2: the big moment of a land. Its guardian has a body, an entrance, a tune and a fight in three parts of its own.
   It only shows things: questions, damage and rewards stay in nikol-game.js.
   What makes one guardian different from another is in KINDS: colours, air, walls, words, sounds, camera. window.nkBoss */
(()=>{'use strict';
let T,X,B,cur=null,E=null,OUT=null,OV=null,ROOT=null,AIR=[],near=0,beat=0,told=null,dim=0,fl=0,flT=0;
const V=(x,y,z)=>new T.Vector3(x,y,z),lin=c=>new T.Color(c).convertSRGBToLinear();
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),io=k=>k*k*(3-2*k),seg=(t,a,b)=>io(cl((t-a)/(b-a))),mix=(a,b,k)=>a+(b-a)*k;
const kd=m=>m&&KINDS[String(m.type||'').split(':')[0]],is=m=>!!kd(m),snd=k=>{try{[].concat(k).forEach(q=>window.nkSound?.small(q))}catch(e){}};
/* the three parts of the fight: how much life is left decides, nothing else */
const phase=m=>{const k=m.max?m.hp/m.max:1;return k>2/3?1:k>1/3?2:3};
/* look: eyes, veins, moss and crystal in each part. air: what the wind carries (colour per part, size, how many, how fast it falls, how much it swirls, from which part on).
   cam: how high the camera looks, in body sizes. lamp: the light of the land goes out before the fight and comes back in the last part. storm: lightning in part two.
   pose: how it moves. cold: the light on it stays cold until the last part. wash: how much colour the whole picture keeps in each part (0: on the way there) */
const KINDS={
 cr_treant:{land:'nature',s:2,tune:'forest',body:tree,skin:['#5a6a34','#7a3fd0'],
  look:[null,{eye:'#bfe6ea',vein:'#4f9a98',v:.12,leaf:'#4a5430',cry:.22},{eye:'#ff6a2c',vein:'#ff5a1e',v:1.5,leaf:'#5e3a24',cry:.5},{eye:'#ffc46b',vein:'#ffb84a',v:2.2,leaf:'#7a8a3a',cry:1.7}],
  air:[{tex:'leaf',n:80,size:.26,c:['#5c5236','#a8482a','#a8a84a'],fall:.75,swirl:1}],thing:rootGeo,skn:{b:.07,f:1.3,lo:.42,hi:1.3,r:.95},cam:[1.2,1.35,1.75,1.55,1],
  veil:'',ring:['#8fd0c8','#ff6a2c','#ffe08a','#8dffb0'],bar:['#8fd0c8','#ff7a3a','#ffd25a'],snd:{wait:'creak',rise:['creak','rumble'],roar:'roar',wall:'rumble',run:'creak'},
  say:['🌑 Гората притихна…','🌑 Гората се затваря!','💎 Кристалът свети! Пазителят отслабва!']},
 cr_helm:{land:'geo',s:1.65,tune:'coast',body:wreck,pose:swing,cold:1,skin:['#4a5a44','#4fb6c8'],lamp:1,storm:1,slam:1,big:1.45,
  /* its blows are made by the body itself: the anchor comes down and the wreck breaks out of the ground */
  atks:[{n:'⚓ Удар с котвата',fx:[],c:'#9fd6e0'},{n:'🌊 Ребрата на кораба',fx:[],c:'#b9d4ea'},{n:'📯 Зов от мъглата',fx:[['roar']],c:'#8fb4c4'}],
  look:[null,{eye:'#a9e4ea',vein:'#000000',v:0,leaf:'#4a5a44',cry:.3},{eye:'#eaf6ff',vein:'#000000',v:0,leaf:'#3f4c40',cry:.7},{eye:'#ffc46b',vein:'#000000',v:0,leaf:'#5c6a44',cry:2}],
  air:[{tex:'rain',n:420,size:.8,c:['#8fa6b0','#b9ccd6','#d8c8a0'],fall:17,swirl:.5,far:14},{tex:'scrap',n:26,size:.34,c:['#8a7d62','#a39474','#d2b878'],fall:.5,swirl:1.5}],thing:ribGeo,skn:{b:.05,f:1.1,lo:.4,hi:1.25,r:.95},cam:[1.25,1.55,1.92,1.8,1.06],
  veil:'sea',ring:['#9fd6e0','#cfe6ff','#ffd98a','#ffd98a'],bar:['#8fc4d4','#b9d4ea','#ffd25a'],snd:{wait:'creak',rise:['creak','rumble'],roar:['roar','horn'],wall:['rumble','thunder'],run:'creak'},
  say:['🌊 Фарът угасна. Нещо се надига от пясъка…','⛈️ Бурята се върна!','💎 Фарът свети отново! Пазителят отслабва!']},
 cr_tome:{land:'bel',s:1.6,tune:'page',body:keeper,pose:glide,cold:1,slam:1,big:1.2,wash:[.5,.42,.12,1.12],skin:['#4a3a2c','#4fb6c8'],
  atks:[{n:'📕 Удар с окованата книга',fx:[],c:'#d8c49a'},{n:'🖋️ Вълна от мастило',fx:[],c:'#aeb6c4'},{n:'📜 Вихър от страници',fx:[],c:'#e6d8b4'}],
  look:[null,{eye:'#d6e6e2',vein:'#000000',v:0,leaf:'#4a3a2c',cry:.3},{eye:'#ffffff',vein:'#000000',v:0,leaf:'#2c2a2c',cry:.5},{eye:'#ffc46b',vein:'#000000',v:0,leaf:'#6a5236',cry:2}],
  air:[{tex:'page',n:90,size:.42,c:['#a89878','#8c8a86','#e2c894'],fall:.45,swirl:1.7},{tex:'ink',n:70,size:.16,c:['#0b0c10','#07080b','#2a2118'],fall:-.35,swirl:.7,far:12}],thing:bookGeo,skn:{b:.05,f:1.2,lo:.45,hi:1.2,r:.9},cam:[.80,1.5,1.98,1.85,1.05],
  veil:'ink',ring:['#d8c49a','#c9ced8','#ffd98a','#ffd98a'],bar:['#d8c49a','#c9ced8','#ffd25a'],snd:{wait:'pages',rise:['pages','rumble'],roar:['roar','toll'],wall:['rumble','pages'],run:'pages'},
  say:['📖 Думите изчезват от страниците…','🖋️ Мастилото залива всичко!','💎 Думите се връщат! Пазителят отслабва!']},
 cr_weigh:{land:'math',s:1.7,tune:'scale',body:weigher,pose:tip,cold:1,slam:1,big:1.3,skin:['#59616a','#4fb6c8'],
  atks:[{n:'⚖️ Удар с везната',fx:[],c:'#d8b070'},{n:'🪨 Каменни стъпала',fx:[],c:'#aeb9c8'},{n:'🌌 Тежестта на нощта',fx:[],c:'#b9c8ea'}],
  look:[null,{eye:'#cfe0ff',vein:'#000000',v:0,leaf:'#4a5058',cry:.3},{eye:'#ffffff',vein:'#000000',v:0,leaf:'#3a4048',cry:.6},{eye:'#ffc46b',vein:'#000000',v:0,leaf:'#5e5a4c',cry:2}],
  air:[{tex:'dust',n:120,size:.13,c:['#8d97a6','#a9b4c6','#e0c48a'],fall:.12,swirl:.9},{tex:'spark',n:46,size:.20,c:['#9db4e6','#5b6d96','#ffe2a4'],fall:-.55,swirl:.35,far:14}],thing:stepGeo,skn:{b:.06,f:1.1,lo:.45,hi:1.2,r:.95},cam:[1.32,1.6,2.02,1.9,1.16],
  veil:'night',ring:['#d8b070','#c4d2f0','#ffd98a','#ffd98a'],bar:['#d8b070','#c4d2f0','#ffd25a'],snd:{wait:'chain',rise:['rumble','chain'],roar:['roar','toll'],wall:['rumble','heavy'],run:'rumble'},
  say:['🌑 Звездите угаснаха една по една…','⚖️ Везната се наклони!','💎 Везната е в равновесие! Пазителят отслабва!']}};
const OF={};for(const k in KINDS){KINDS[k].id=k;OF[KINDS[k].land]=k}

/* ---------- the body: an old tree that holds the crystal between its ribs ---------- */
function body(b,K){const G=window.nkFiends?.raw?.(K.id);if(!G)drawn(b);return move(G&&K.body(b,G,K),G,K,G&&K.pose||sway)}
const part=(p,g,m,s)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(s<0)o.scale.x=-1;p.add(o);return o},node=(p,n,x=0,y=0,z=0)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g},own=(n,o)=>{const m=new T.MeshStandardMaterial(o);m.name=n;return m};
/* a cluster of quartz */
function quartz(cry,list){const cryM=own('cry',{color:lin('#2f6f78'),emissive:lin('#4fd6c8'),emissiveIntensity:.5,roughness:.22,metalness:.05,flatShading:true});for(const [x,y,z,r,h,a,c] of list){const g=new T.Group();g.position.set(x,y,z);g.rotation.set(a,0,c);const q=(ge,y)=>{const o=new T.Mesh(ge,cryM);o.position.y=y;g.add(o)};q(new T.CylinderGeometry(r,r*.86,h,6,1,true),0);q(new T.ConeGeometry(r,r*1.7,6,1,true),h/2+r*.85);cry.add(g)}}
function eyes(hd,x,y,z,w,tilt){const m=own('eye',{color:0,emissive:lin('#c77dff'),emissiveIntensity:0}),eg=new T.SphereGeometry(1,14,10);for(const s of[-1,1]){const e=new T.Mesh(eg,m);e.scale.set(w,w*.45,w*.42);e.rotation.z=s*tilt;node(hd,'e'+s,s*x,y,z).add(e)}}
/* the sculpted body, tools/real-beasts/beasts.py treant(): the same joints as the drawn one below, which stands in when the file can't be fetched */
function tree(b,G,K){const m=G.skin(...K.skin),me=(p,k,s)=>part(p,G.parts[k],m,s);
 for(const s of[-1,1])me(node(b,'r'+s,s*.3,0,0),'leg',s);const up=node(b,'up',0,.55,0);me(up,'trunk');
 quartz(node(up,'cry',0,.76,.16),[[0,0,.02,.062,.34,.05,.08],[.07,-.07,0,.036,.20,.1,-.5],[-.075,-.05,.01,.04,.22,0,.55],[.03,-.12,.07,.026,.13,.5,-.2]]);
 const hd=node(up,'hd',0,1.72,.04),jaw=node(hd,'jaw',0,-.06,.06);me(hd,'mask');me(jaw,'chin');eyes(hd,.135,.235,.205,.034,.4);
 for(const s of[-1,1]){const a=node(up,'a'+s,s*.52,1.4,-.04);me(a,'arm',s);me(node(a,'f'+s,s*.34,-.6,.05),'hand',s)}
 return m}
/* the wreck that stood up, tools/real-beasts/beasts.py helm(): a mast for a spine, ribs of a ship, its wheel behind the head, a torn sea chart on its back, an anchor in the fist */
/* storm light: whatever the sun of the land does, the wreck stays cold and wet, with a pale edge, until the lamp burns again (cold 1..0).
   uF: a soft light from the side of the camera, for one that stands with its back to the sun */
function wet(G,K,wave){const c=G.skin(...K.skin),was=c.onBeforeCompile,key=c.customProgramCacheKey(),w=c.userData.w={uC:{value:1},uW:{value:0},uB:{value:.05},uF:{value:0}};c.onBeforeCompile=s=>{was(s);Object.assign(s.uniforms,w);
  s.fragmentShader='uniform float uC,uF;\n'+s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','{float l=dot(outgoingLight,vec3(.3,.59,.11)),e=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight=mix(outgoingLight,l*vec3(.60,.98,1.22),uC*.5)+vec3(.10,.19,.26)*e*uC*(.35+.65*max(0.,normal.y));}\n{float k=clamp(.42+.58*dot(normal,vec3(-.46,.62,.64)),0.,1.);outgoingLight+=diffuseColor.rgb*mix(vec3(1.,.80,.52),vec3(.80,.95,1.12),uC)*k*k*uF;}\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );');
  if(wave)s.vertexShader='uniform float uW,uB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float q=clamp(-position.y*.55,0.,1.2);transformed.z-=q*q*(uB*2.2+uB*sin(uW*3.1+position.y*3.4+position.x*2.6));transformed.x+=q*uB*.5*sin(uW*2.3+position.y*2.7);}')};
 c.customProgramCacheKey=()=>key+(wave?'chart':'wet');return c}
function wreck(b,G,K){const m=wet(G,K),me=(p,k,s,q)=>part(p,G.parts['h_'+k],q||m,s);
 for(const s of[-1,1])me(node(b,'r'+s,s*.27,0,0),'leg',s);const up=node(b,'up',0,1.06,0);me(up,'trunk');me(node(up,'wh',0,1.72,-.42),'wheel');
 quartz(node(up,'cry',0,.76,.13),[[0,0,.0,.066,.36,.05,.06],[.075,-.08,0,.038,.21,.1,-.45],[-.08,-.05,.0,.042,.23,0,.5],[.03,-.13,.05,.028,.14,.5,-.2]]);
 const hd=node(up,'hd',0,1.58,.10),jaw=node(hd,'jaw',0,-.055,.05);me(hd,'mask');me(jaw,'chin');eyes(hd,.092,.222,.178,.030,.22);
 for(const s of[-1,1]){const a=node(up,'a'+s,s*.80,1.30,-.02);a.rotation.order='ZYX';me(a,'arm',s);const f=node(a,'f'+s,s*.33,-.60,.06);me(f,s>0?'hand':'fist',s);if(s<0){const n=node(f,'an',-.02,-.80,.13);me(n,'anchor');me(node(f,'ch',-.02,-.80,.13),'chain')}}
 /* the chart moves in the wind, more at its torn end */
 me(node(up,'sl',0,1.56,-.02),'sail',1,wet(G,K,1));return m}
/* the keeper of a chained library, tools/real-beasts/beasts.py tome(): a shelf for a chest, a broken window behind the head, a coat of loose pages, and the book it could not let go */
function keeper(b,G,K){const m=wet(G,K),me=(p,k,s,q)=>part(p,G.parts['t_'+k],q||m,s);
 me(node(b,'rb',0,1.06,0),'robe',1,wet(G,K,1));const up=node(b,'up',0,1.06,0);me(up,'trunk');me(node(up,'ar',0,1.78,-.46),'arch');me(node(up,'ct',0,1.40,-.02),'coat',1,wet(G,K,1));
 quartz(node(up,'cry',0,.74,.27),[[0,0,.0,.062,.34,.05,.06],[.07,-.08,0,.036,.20,.1,-.45],[-.075,-.05,.0,.040,.22,0,.5],[.03,-.13,.05,.026,.13,.5,-.2]]);
 const hd=node(up,'hd',0,1.58,.10),jaw=node(hd,'jaw',0,-.055,.05);me(hd,'mask');me(jaw,'chin');eyes(hd,.083,.225,.158,.024,.12);
 for(const s of[-1,1]){const a=node(up,'a'+s,s*.70,1.30,-.02);a.rotation.order='ZYX';me(a,'arm',s);const f=node(a,'f'+s,s*.33,-.60,.06);me(f,s>0?'hand':'fist',s);if(s<0){const c=node(f,'ch',-.02,-.80,.12);me(c,'chain');me(node(c,'bk',0,-.80,0),'book')}}
 return m}
/* the weigher, tools/real-beasts/beasts.py weigher(): stairs of cut stone, and across the shoulders a pair of scales that somebody loaded wrongly */
function weigher(b,G,K){const m=wet(G,K),me=(p,k,s,q)=>part(p,G.parts['w_'+k],q||m,s);
 for(const s of[-1,1])me(node(b,'r'+s,s*.30,0,0),'leg',s);const up=node(b,'up',0,1.06,0);me(up,'trunk');me(node(up,'ct',0,1.46,-.02),'cloth',1,wet(G,K,1));me(node(up,'sk',0,0,0),'skirt',1,wet(G,K,1));
 quartz(node(up,'cry',0,.74,.24),[[0,0,.0,.062,.34,.05,.06],[.07,-.08,0,.036,.20,.1,-.45],[-.075,-.05,.0,.040,.22,0,.5],[.03,-.13,.05,.026,.13,.5,-.2]]);
 const hd=node(up,'hd',0,1.62,.10),jaw=node(hd,'jaw',0,-.055,.05);me(hd,'mask');me(jaw,'chin');eyes(hd,.088,.225,.205,.030,-.14);
 const bm=node(up,'bm',0,1.66,-.30);me(bm,'beam');for(const s of[-1,1])me(node(bm,'pn'+s,s*1.84,-.09,0),'pan',s);
 for(const s of[-1,1]){const a=node(up,'a'+s,s*.86,1.28,-.03);a.rotation.order='ZYX';me(a,'arm',s);me(node(a,'f'+s,s*.33,-.60,.06),'hand',s)}
 return m}
function drawn(b){const {limb,blob,cone,flat,merge,mat,noise}=B,crack=(x,y,z)=>Math.abs(noise(x*5.5+9,y*1.5,z*5.5)-.5),bark=mat('bark',{b:.12,f:1.9,lo:.36,hi:1.35,r:.97});
 const paint=(()=>{const o=new T.Color(),a=lin('#6d5642'),k=lin('#1d1613'),g=lin('#4a5f2a');return(x,y,z,nx,ny)=>{o.copy(k).lerp(a,cl(.3+y*.14+(noise(x*4,y*2,z*4)-.5)*.8)*cl(crack(x,y,z)*5+.12));return ny>.62?o.lerp(g,cl((ny-.62)*2.2*noise(x*5,y*5,z*5))):o}})();
 /* old bark: long ridges with dark cracks between them */
 const rough=(g,amp)=>{const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=(cl(crack(x,y,z)*4)-.6)*amp;p.setXYZ(i,x+n.getX(i)*d,y+n.getY(i)*d,z+n.getZ(i)*d)}g.computeVertexNormals();return g};
 const put=(p,m,...g)=>{const me=new T.Mesh(merge(g),m);me.castShadow=!m.transparent;me.receiveShadow=!m.transparent;p.add(me);return me};
 const dark=own('dark',{color:lin('#07040a'),roughness:1}),eyeM=own('eye',{color:0,emissive:lin('#c77dff'),emissiveIntensity:0}),veinM=own('vein',{color:0,emissive:lin('#7a3fd0'),emissiveIntensity:0}),cryM=own('cry',{color:lin('#2a7f8a'),emissive:lin('#5ff2e0'),emissiveIntensity:.5,roughness:.15,metalness:.1,flatShading:true}),leafM=own('leaf',{color:lin('#4a3560'),roughness:.9});
 /* roots that walk */
 for(const s of[-1,1]){const f=node(b,'r'+s,s*.3,0,0),q=[];for(let i=0;i<5;i++){const a=s*(.15+i*.62),R=.95+noise(i,s,1)*.45;q.push(limb([[0,.72,0],[Math.sin(a)*R*.45,.42,Math.cos(a)*R*.45],[Math.sin(a)*R*.85,.1,Math.cos(a)*R*.85],[Math.sin(a+.25)*R*1.25,-.06,Math.cos(a+.25)*R*1.25]],[.27,.2,.12,.03],{sides:8,n:.25,seed:i*3+s,paint}))}put(f,bark,...q)}
 const up=node(b,'up',0,.55,0);
 /* the trunk, twisted, with a hollow in its chest */
 put(up,bark,rough(limb([[0,-.1,-.05],[.05,.35,-.12],[-.04,.8,-.14],[.02,1.3,-.08],[0,1.72,0]],[.46,.36,.42,.5,.24],{sides:34,seg:26,n:.16,seed:5,paint}),.11),
  ...[-1,1].flatMap(s=>[0,1,2].map(i=>limb([[s*.42,.42+i*.27,-.06],[s*(.44-i*.02),.5+i*.27,.26],[s*.12,.46+i*.29,.44-i*.02]],[.075,.06,.02],{sides:7,n:.4,seed:i+s*4,paint}))),
  limb([[-.5,1.38,-.1],[0,1.52,-.02],[.5,1.38,-.1]],[.2,.26,.2],{sides:14,seg:16,n:.35,seed:9,paint}),...[-.42,-.2,.24,.46].map((x,i)=>cone([x,1.5,-.12],[x*1.25,1.86+(i%2)*.16,-.26],.07,{sides:6,n:.3,paint})));
 put(up,dark,blob([.3,.42,.16],{d:7,n:.1,at:[0,.76,.2],paint:flat('#ffffff')}));
 const cry=node(up,'cry',0,.76,.3);{const g=new T.OctahedronGeometry(.15,0);g.scale(1,1.7,1);cry.add(new T.Mesh(g,cryM))}
 put(up,veinM,...[-1,1].flatMap(s=>[limb([[s*.2,.2,.33],[s*.33,.55,.33],[s*.28,1.05,.36],[s*.36,1.3,.24]],[.012,.026,.022,.01],{sides:5,seg:12,n:.5,seed:s,paint:flat('#ffffff')}),limb([[s*.3,.9,.36],[s*.45,1.1,.2],[s*.5,1.3,.1]],[.02,.02,.008],{sides:5,n:.4,seed:s+3,paint:flat('#ffffff')})]));
 /* the head: a mask of bark, deep eyes, a crown of branches */
 const hd=node(up,'hd',0,1.72,.04);
 put(hd,bark,rough(blob([.31,.5,.27],{d:20,n:.12,f:1.6,seed:3,at:[0,.24,0],sh:(v,x,y,z)=>{if(v.y<0)v.x*=1-.5*(-y);if(z>0)v.z*=.8},paint}),.07),
  /* heavy brows that run together, a long nose, cheekbones, splinters for a beard */
  ...[-1,1].flatMap(s=>[limb([[s*.36,.56,.1],[s*.2,.42,.27],[s*.045,.3,.31]],[.03,.07,.035],{sides:7,n:.35,seed:s,paint}),limb([[s*.29,.2,.12],[s*.19,.1,.25],[s*.1,-.02,.25]],[.03,.055,.025],{sides:7,n:.35,seed:s+5,paint}),limb([[s*.12,-.02,.22],[s*.15,-.22,.24],[s*.1,-.5,.16]],[.05,.055,.01],{sides:6,n:.35,seed:s+8,paint})]),
  limb([[0,.36,.26],[.012,.18,.35],[0,.04,.29]],[.035,.055,.03],{sides:7,n:.3,paint}));
 put(hd,dark,...[-1,1].map(s=>blob([.115,.09,.07],{d:6,n:.2,seed:s,at:[s*.145,.25,.215],rot:[0,s*.25,s*.35],paint:flat('#ffffff')})),blob([.12,.05,.08],{d:6,n:.35,at:[0,-.05,.21],paint:flat('#ffffff')}));
 /* the jaw hangs on its own, so the mask can open for a roar */
 const jaw=node(hd,'jaw',0,-.06,.06);put(jaw,bark,rough(blob([.17,.13,.17],{d:9,n:.25,seed:6,at:[0,-.1,.07],paint}),.05),...[-.1,-.035,.035,.1].map((x,i)=>cone([x,-.14,.17],[x*1.3,-.46-(i%2)*.14,.13],.045,{sides:6,n:.3,paint})));put(jaw,dark,blob([.13,.05,.13],{d:5,n:.1,at:[0,-.015,.08],paint:flat('#ffffff')}));
 for(const s of[-1,1])node(hd,'e'+s,s*.14,.25,.285).add(new T.Mesh(blob([.052,.028,.025],{d:4,n:0,rot:[0,0,s*.4],paint:flat('#ffffff')}),eyeM));
 const leaves=[],horn=[];for(const s of[-1,1]){horn.push(limb([[s*.16,.5,0],[s*.42,.8,-.06],[s*.5,1.15,-.02],[s*.78,1.42,.02]],[.1,.075,.05,.012],{sides:8,n:.25,seed:s+2,paint}),limb([[s*.44,.86,-.05],[s*.74,.96,.06],[s*.98,1.2,.05]],[.055,.035,.01],{sides:6,n:.25,paint}),limb([[s*.5,1.12,-.02],[s*.36,1.36,-.05],[s*.4,1.62,0]],[.045,.03,.008],{sides:6,n:.25,paint}));
  leaves.push([s*.78,1.42,0,.2],[s*.98,1.2,.04,.17],[s*.4,1.6,0,.18])}
 leaves.push([0,.72,-.18,.26]);put(hd,bark,...horn);put(hd,leafM,...leaves.map(([x,y,z,r],i)=>blob([r*1.25,r*.7,r*1.15],{d:9,n:.75,f:3.4,seed:i*2,at:[x,y,z],paint:flat('#ffffff')})));
 /* long arms that end in fingers of wood */
 for(const s of[-1,1]){const a=node(up,'a'+s,s*.52,1.4,-.04);put(a,bark,limb([[0,.02,0],[s*.24,-.16,.04],[s*.34,-.6,.05]],[.17,.11,.085],{sides:12,n:.35,seed:s,paint}));put(a,leafM,blob([.25,.15,.25],{d:9,n:.75,f:3.2,seed:s+7,at:[s*.06,.2,-.03],paint:flat('#ffffff')}));
  const f=node(a,'f'+s,s*.34,-.6,.05);put(f,bark,limb([[0,.03,0],[s*.05,-.32,.06],[s*.02,-.7,.13]],[.09,.1,.12],{sides:12,n:.4,seed:s+4,paint}),...[-1,0,1,2].map(i=>limb([[s*.02+(i-.5)*.07,-.7,.14],[(i-.5)*.13,-.92,.24],[(i-.5)*.15,-1.14,.2]],[.055,.04,.01],{sides:6,n:.2,seed:i,paint})))}
}
/* how each body stands, breathes, strikes and roars. z: 0 asleep, 1 standing */
function sway(n,t,{z,hurt,weak,wind,down,roar,wake:wk}){
   const br=Math.sin(t*1.1)*(1+weak*.8);n.up.position.y=mix(.1,.55,z)+br*.018*z-weak*.05;n.up.rotation.x=mix(.62,.04+weak*.12,z)-wind*.2+down*.42-roar*.24-hurt*.22;n.up.rotation.z=Math.sin(t*.7)*.035*z+hurt*.08;n.up.rotation.y=Math.sin(t*.43)*.06*z;
   n.jaw.rotation.x=roar*.85+hurt*.3+Math.max(0,br)*.05;n.hd.rotation.x=mix(.7,-.06+(1-z)*-.55,wk)+br*.03-roar*.42+hurt*.25+weak*.12;n.hd.rotation.y=Math.sin(t*.37)*.12*z;n.hd.rotation.z=Math.sin(t*.9)*.04*z;
   for(const s of[-1,1]){const A=n['a'+s],F=n['f'+s],o=s>0?.4:0;A.rotation.x=mix(-.35,-.1,z)+Math.sin(t*.9+o)*.07*z-wind*2.3+down*1.5-roar*.5;A.rotation.z=s*(mix(.02,.2,z)+wind*.35+roar*.95+br*.02);F.rotation.x=mix(-.3,-.35,z)-wind*.5-roar*.55+Math.sin(t*1.2+o)*.06*z;n['r'+s].rotation.x=Math.sin(t*.7+s)*.02*z}}
function swing(n,t,{z,hurt,weak,wind,down,roar,wake,storm}){const br=Math.sin(t*1.05)*(1+weak*.8),ux=mix(.72,.03+weak*.13,z)-wind*.24+down*.46-roar*.22-hurt*.2;
   n.up.position.y=mix(.02,1.06,z)+br*.016*z-weak*.05-down*.12;n.up.rotation.set(ux,Math.sin(t*.41)*.06*z-wind*.38+down*.3,Math.sin(t*.63)*.035*z+hurt*.09);
   n.jaw.rotation.x=roar*.7+hurt*.25+Math.max(0,br)*.04;n.hd.rotation.set(mix(.55,-.02-(1-z)*.62,wake)+br*.025-roar*.36+hurt*.22+weak*.1-down*.2,Math.sin(t*.37)*.12*z+wind*.2,Math.sin(t*.8)*.04*z);
   /* the wheel turns by itself, against the blow and with it */
   n.wh.rotation.set(-.08,0,(1-z)*2.4+Math.sin(t*.31)*.16+t*.05*storm-wind*.9+down*.7+roar*.35);
   const L=n.a1,l=n.f1;L.rotation.set(mix(-.5,-.12,z)+Math.sin(t*.9)*.06*z-roar*.5-wind*.5+down*.5,0,mix(.1,.18,z)+roar*.8+wind*.3+br*.02);l.rotation.x=mix(-.5,-.32,z)-roar*.5-wind*.3+Math.sin(t*1.2)*.05*z;
   const R=n['a-1'],f=n['f-1'],ax=mix(mix(mix(-.25,.15,z)+Math.sin(t*.85)*.05*z-roar*.3,-2.05,wind),-1.0,down),fx=mix(mix(mix(-.3,-1.25,z)-roar*.35,-.75,wind),-.22,down),az=-mix(.06,.18,z)-roar*.5-wind*.12+down*.16;R.rotation.set(ax,0,az);f.rotation.x=fx;
   /* the anchor is so heavy that the hand follows it: its own angle to the ground is given, not the wrist's */
   const th=ux+ax+fx,ph=mix(mix(mix(1.5,-.12,z)-roar*.3,-.75,wind),1.78,down);n.an.rotation.set(ph-th,0,(.2-az)*(1-down)*(1-wind*.5));n.ch.rotation.set(-th+Math.sin(t*1.7)*.09+wind*.5-down*.4,0,-az);
   for(const s of[-1,1]){n['r'+s].position.y=(z-1)*.95;n['r'+s].rotation.x=Math.sin(t*.63+s)*.015*z}
   const w=n.sl.children[0].material.userData.w,q=n.up.children[0].material.userData.w;q.uC.value+=((weak?.12:1)-q.uC.value)*.03;w.uC.value=q.uC.value;{w.uW.value=t*(1+storm*.7);w.uB.value=.045+storm*.075+roar*.1+wind*.05}}
/* it has no steps: the gown drifts over the ground, and only the book is heavy */
function glide(n,t,{z,hurt,weak,wind,down,roar,wake,storm,cast}){const br=Math.sin(t*.95)*(1+weak*.8),ux=mix(.62,.05+weak*.12,z)-wind*.26+down*.44-roar*.2-hurt*.2,y=mix(-.40,1.06,z)+br*.028*z-weak*.06-down*.10;
   n.up.position.y=y;n.up.position.x=Math.sin(t*.47)*.05*z;n.up.rotation.set(ux,Math.sin(t*.39)*.07*z-wind*.42+down*.34,Math.sin(t*.58)*.04*z+hurt*.09);n.rb.position.set(n.up.position.x,y,0);n.rb.rotation.set(ux*.12,Math.sin(t*.39-.5)*.06*z-wind*.2+down*.2,0);
   n.jaw.rotation.x=roar*.75+hurt*.25+Math.max(0,br)*.03;n.hd.rotation.set(mix(.5,.04-(1-z)*.55,wake)+br*.02-roar*.34+hurt*.22+weak*.1-down*.18,Math.sin(t*.33)*.14*z+wind*.2,Math.sin(t*.71)*.07*z);n.ar.rotation.set(-.08-roar*.05,0,(1-z)*.16+Math.sin(t*.5)*.008);
   const L=n.a1,l=n.f1;L.rotation.set(mix(-.5,-.28,z)+Math.sin(t*.8)*.07*z-roar*.7-wind*.6+down*.4,0,mix(.1,.16,z)+roar*.75+wind*.35+br*.02);l.rotation.x=mix(-.4,-.55,z)-roar*.3-wind*.35+Math.sin(t*1.1)*.07*z;
   const R=n['a-1'],f=n['f-1'],ax=mix(mix(mix(-.2,.10,z)+Math.sin(t*.8)*.05*z-roar*.3,-2.35,wind),-1.15,down),fx=mix(mix(mix(-.3,-1.0,z)-roar*.3,-.55,wind),-.12,down),az=-mix(.06,.2,z)-roar*.45-wind*.1+down*.18;R.rotation.set(ax,0,az);f.rotation.x=fx;
   /* the book goes once round on its chain: back, over the head, down in front, and home */
   const u=cast||0,o=u?mix(mix(mix(0,1.95,seg(u,0,.27)),5.72,seg(u,.25,.39)),Math.PI*2,seg(u,.62,.95)):0,sw=Math.sin(t*1.5)*.10*z-roar*.25;n.ch.rotation.set(o+sw-(ux+ax+fx),0,-az*(1-wind)*(1-down));n.bk.rotation.set(Math.sin(t*1.5-.7)*.08,.5+Math.sin(t*.6)*.3*(1-wind)*(1-down),0);
   const v=n.up.children[0].material.userData.w;v.uF.value=.35+.75*(wake||0)+1.0*z;v.uC.value+=((weak?.12:1)-v.uC.value)*.03;for(const [q,k] of[[n.ct,.05],[n.rb,.018]]){const w=q.children[0].material.userData.w;w.uC.value=v.uC.value;w.uF.value=v.uF.value;w.uW.value=t*(1+storm*.6);w.uB.value=k*(1+storm*1.3+roar*1.6+wind)}}
/* everything about it is slow; the scales are its temper. They hang level at first, tip in part two and come to rest in the last part */
function tip(n,t,{z,hurt,weak,wind,down,roar,wake,storm,cast}){const br=Math.sin(t*.8)*(1+weak*.8),S=n._tip||(n._tip={a:0,t}),dt=Math.min(.1,Math.max(0,t-S.t));S.t=t;S.a+=((storm?.40:0)-S.a)*Math.min(1,dt*1.6);
   const u=cast||0,ux=mix(.78,.02+weak*.12,z)-wind*.16+down*.34-roar*.16-hurt*.16,uy=Math.sin(t*.31)*.05*z;n.up.position.y=mix(.10,1.06,z)+br*.012*z-weak*.05-down*.16;n.up.rotation.set(ux,uy,Math.sin(t*.47)*.025*z+hurt*.07-S.a*.22);
   n.jaw.rotation.x=roar*.55+hurt*.2+Math.max(0,br)*.02;n.hd.rotation.set(mix(.52,.02-(1-z)*.66,wake)+br*.018-roar*.3+hurt*.2+weak*.12-down*.12,Math.sin(t*.27)*.12*z,Math.sin(t*.6)*.03*z+S.a*.35);
   /* the blow: it lifts the scales over its head and brings both loaded pans down in front of it. o: over the head, f: in front */
   const o=u?seg(u,.0,.26)*(1-seg(u,.80,.97)):0,f=u?seg(u,.27,.38)*(1-seg(u,.60,.79)):0;n.bm.position.set(0,mix(mix(1.66,2.72,o),.82,f),mix(mix(-.30,.02,o),1.18,f));
   n.bm.rotation.set(0,Math.sin(t*.37)*.05*z*(1-o),(S.a+Math.sin(t*.55)*(.035+S.a*.18)*z*(1-weak*.7)+(1-z)*.10+roar*Math.sin(t*9)*.05+hurt*.16)*(1-o*.7));
   /* the pans always hang down, and lag behind */
   for(const s of[-1,1])n['pn'+s].rotation.set(-ux+Math.sin(t*1.25+s)*(.035+storm*.07)*z+roar*.18*s-o*(1-f)*.35+f*.10,0,-n.bm.rotation.z+S.a*.22+Math.sin(t*1.1+s*2)*(.03+storm*.05)+f*.16*s);
   for(const s of[-1,1]){const q=s>0?.5:0,A=n['a'+s],F=n['f'+s];A.rotation.set(mix(mix(mix(-.62,-.10,z)+Math.sin(t*.7+q)*.045*z-roar*.75,-2.85,o),-1.30,f),0,s*(mix(mix(.06,.13,z)+roar*.55+br*.015,-.05,o)));F.rotation.x=mix(mix(-.35,-.30,z)-roar*.65+Math.sin(t*.9+q)*.04*z,-.22,o);n['r'+s].position.y=(z-1)*.85;n['r'+s].rotation.x=Math.sin(t*.5+s)*.01*z}
   const v=n.up.children[0].material.userData.w;v.uF.value=.45+.6*(wake||0)+.75*z+storm*.7;v.uC.value+=((weak?.12:1)-v.uC.value)*.03;for(const [q,k] of[[n.ct,.035],[n.sk,.03]]){const w=q.children[0].material.userData.w;w.uC.value=v.uC.value;w.uF.value=v.uF.value;w.uW.value=t*(.8+storm*.5);w.uB.value=k*(1+storm*1.2+roar*1.6+wind)}}
function move(m,G,K,pose){const LOOK=K.look;return n=>{const own=m&&(K.cold?wet(G,K):G.skin(...K.skin)),sk=own&&own.userData.u,S=n._b.userData.bs={rise:1,ph:1,look:Object.assign({},LOOK[1]),k:m?{vein:new T.MeshStandardMaterial({color:0,emissive:lin('#7a3fd0'),emissiveIntensity:0}),leaf:new T.MeshStandardMaterial({color:lin('#4a5a30')})}:{},n};if(m)n._b.traverse(o=>{if(o.material===m)o.material=own});/* the chart is lit like the rest but keeps its own wave */
  n._b.traverse(o=>{if(o.isMesh&&['eye','vein','cry','leaf'].includes(o.material.name))o.material=S.k[o.material.name]=S.k[o.material.name]||o.material.clone()});
  return(t,mv)=>{const r=S.r,u=r?r.at:0,a=r?r.act:'',z=S.rise,hurt=a==='hit'?Math.sin(cl(u/.4)*Math.PI):0,weak=S.ph===3?1:0,
    wind=a==='cast'?(u<.28?seg(u,0,.28):1-seg(u,.34,.6)):0,down=a==='cast'?seg(u,.26,.38)*(1-seg(u,.45,.62)):0,roar=S.roar||0;
   pose(n,t,{z,hurt,weak,wind,down,roar,wake:Math.max(z,(S.wake||0)*.9),storm:S.ph===2?1:0,cast:a==='cast'?u:0});
   if(!sk){n.cry.rotation.y=t*.9;n.cry.position.y=.76+Math.sin(t*1.7)*.025}n.cry.visible=!S.gone;
   const L=S.look,K=LOOK[S.ph],q=.045;L.v+=(K.v*z-L.v)*q;L.cry+=(K.cry-L.cry)*q;if(!S.col)S.col={e:lin(K.eye),v:lin(K.vein),l:lin(K.leaf),p:0};if(S.col.p!==S.ph){S.col.p=S.ph;S.col.e=lin(K.eye);S.col.v=lin(K.vein);S.col.l=lin(K.leaf)}
   const on=(S.eyes??1)*(1-.92*(Math.sin(t*.8)>.985?1:0));S.k.eye.emissive.lerp(S.col.e,q);S.k.eye.emissiveIntensity=on*(2.4+roar*2);S.k.vein.emissive.lerp(S.col.v,q);S.k.vein.emissiveIntensity=L.v*(.75+.25*Math.sin(t*3));S.k.leaf.color.lerp(S.col.l,q);S.k.cry.emissiveIntensity=L.cry*(.8+.2*Math.sin(t*2.6));if(sk){sk.uG.value.copy(S.k.vein.emissive).multiplyScalar(S.k.vein.emissiveIntensity*1.5);sk.uT.value.copy(S.k.leaf.color).multiplyScalar(1.2)}}}}

/* ---------- the air of the moment: a dim edge, a wind of leaves, roots around the ring ---------- */
function css(){if(document.getElementById('bsCss'))return;const s=document.createElement('style');s.id='bsCss';s.textContent=`
#nkG .bsV{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:0;background:radial-gradient(120% 95% at 50% 46%,rgba(6,14,14,0) 28%,rgba(6,14,14,.62) 72%,rgba(3,8,9,.9))}
#nkG .bsV.p2{background:radial-gradient(120% 95% at 50% 46%,rgba(60,20,6,0) 30%,rgba(52,18,8,.6) 76%,rgba(28,8,4,.9))}#nkG .bsV.p3{background:radial-gradient(120% 95% at 50% 46%,rgba(90,70,10,0) 40%,rgba(70,64,12,.42) 82%,rgba(40,44,8,.7))}
#nkG .bsV.sea.p1{background:radial-gradient(120% 95% at 50% 46%,rgba(6,12,18,0) 26%,rgba(8,16,24,.6) 72%,rgba(3,7,11,.9))}#nkG .bsV.sea.p2{background:radial-gradient(120% 95% at 50% 46%,rgba(14,22,32,0) 26%,rgba(10,18,30,.66) 74%,rgba(3,6,12,.94))}#nkG .bsV.sea.p3{background:radial-gradient(120% 95% at 50% 46%,rgba(96,66,20,0) 40%,rgba(74,50,18,.4) 82%,rgba(36,26,12,.7))}
#nkG .bsV.ink.p1{background:radial-gradient(120% 95% at 50% 46%,rgba(14,11,8,0) 28%,rgba(16,12,9,.58) 74%,rgba(6,5,4,.9))}#nkG .bsV.ink.p2{background:radial-gradient(120% 95% at 50% 46%,rgba(8,8,10,0) 28%,rgba(6,7,9,.66) 74%,rgba(2,2,3,.95))}#nkG .bsV.ink.p3{background:radial-gradient(120% 95% at 50% 46%,rgba(110,74,20,0) 42%,rgba(88,58,18,.36) 84%,rgba(44,28,10,.66))}
#nkG .bsV.night.p1{background:radial-gradient(120% 95% at 50% 46%,rgba(6,9,18,0) 28%,rgba(7,10,20,.6) 74%,rgba(3,4,10,.9))}#nkG .bsV.night.p2{background:radial-gradient(120% 95% at 50% 46%,rgba(8,12,26,0) 40%,rgba(6,9,22,.5) 80%,rgba(2,3,9,.85))}#nkG .bsV.night.p3{background:radial-gradient(120% 95% at 50% 46%,rgba(96,72,28,0) 42%,rgba(58,46,26,.38) 84%,rgba(26,22,18,.66))}
#nkG .bsB{position:absolute;inset:0;z-index:30;overflow:hidden;cursor:pointer}#nkG .bsB>u{position:absolute;left:0;right:0;height:9%;background:#07040c;transition:transform .5s cubic-bezier(.2,.8,.2,1)}#nkG .bsB>u:first-child{top:0;transform:translateY(-101%)}#nkG .bsB>u+u{bottom:0;transform:translateY(101%)}#nkG .bsB.on>u{transform:none}
#nkG .bsB button{position:absolute;right:16px;bottom:calc(9% + 14px + env(safe-area-inset-bottom));min-height:44px;padding:8px 18px;border-radius:22px;border:1.5px solid #ffffff66;background:#160c06b3;color:#fff2d6;font:700 16px/1.2 system-ui;cursor:pointer}#nkG .bsB button:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}
#nkG .bsN{position:absolute;left:0;right:0;bottom:19%;padding:0 18px;text-align:center;color:#fff4de;pointer-events:none;opacity:0}#nkG .bsN.on{animation:bsN 2.7s both}
#nkG .bsN::before{content:"";position:absolute;inset:-34px 0;background:radial-gradient(closest-side,rgba(3,8,9,.78),rgba(3,8,9,0))}#nkG .bsN small,#nkG .bsN b{position:relative;display:block}
#nkG .bsN small{font:700 clamp(14px,1.8vw,19px)/1.3 system-ui;color:#cfe6e0}#nkG .bsN b{font:700 clamp(34px,6.6vw,76px)/1.06 Philosopher,Georgia,serif;letter-spacing:.03em;text-shadow:0 3px 24px #000;text-wrap:balance;animation:none}#nkG .bsN.on b{animation:bsT 2.7s both cubic-bezier(.15,.8,.2,1)}
/* the entrance has already said the name */#nkG .bsV~.cnF{display:none}
#nkG.bsIn .gUi,#nkG.bsIn .gPrompt,#nkG.bsIn .gToast,#nkG.bsIn .bsW,#nkG.bsIn .gOnl{opacity:0!important;pointer-events:none!important}
#nkG .bsW{position:absolute;left:50%;top:24%;z-index:14;transform:translateX(-50%);width:max-content;max-width:calc(100% - 32px);box-sizing:border-box;padding:10px 22px;border-radius:16px;pointer-events:none;background:#160c06d9;border:1.5px solid var(--b);color:#fff4de;text-align:center;font:700 clamp(18px,2.6vw,28px)/1.25 Philosopher,Georgia,serif;animation:bsW 3s both}
@keyframes bsN{0%{opacity:0}12%,80%{opacity:1}100%{opacity:0}}@keyframes bsT{0%{transform:scale(1.35);filter:blur(7px)}16%,100%{transform:none;filter:none}}@keyframes bsW{0%{opacity:0;translate:0 -14px}10%,84%{opacity:1;translate:0 0}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){#nkG .bsN.on b,#nkG .bsW,#nkG .bsN.on{animation:none;opacity:1}#nkG .bsB>u{transition:none}}`;document.head.append(s)}
/* the colour of the whole picture drains away, and comes back */
let sa=1;function wash(v,dt){if(v===1&&sa===1)return;sa+=(v-sa)*Math.min(1,dt*1.5);if(v===1&&Math.abs(sa-1)<.01)sa=1;X.sat(sa)}
let ex=1;function veil(k,ph,dt,dark=0,K){const r=X.root();if(!r)return;ex+=(1-dark-ex)*Math.min(1,dt*2.6);fl*=Math.exp(-dt*5);if(dark||ex<.998||fl>.02)X.expo(ex*(1+fl*1.5));else if(ex!==1)X.expo(ex=1);if(!OV||OV.parentNode!==r){if(k<=0)return;css();OV=document.createElement('div');OV.className='bsV';r.append(OV);dim=0}dim+=(k-dim)*Math.min(1,dt*2.2);if(k<=0&&dim<.01){OV.remove();OV=null;return}OV.style.opacity=dim.toFixed(3);const c='bsV '+(K?.veil||'')+' p'+ph;if(OV.className!==c)OV.className=c}
const TX={};function tex(k){if(TX[k])return TX[k];const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='#fff';
 if(k==='rain'){const g=x.createLinearGradient(0,0,0,32);g.addColorStop(0,'#fff0');g.addColorStop(.7,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(15,0,2.2,32)}
 else if(k==='scrap'){x.beginPath();x.moveTo(5,8);x.lineTo(15,4);x.lineTo(28,9);x.lineTo(25,17);x.lineTo(28,26);x.lineTo(14,24);x.lineTo(7,28);x.lineTo(9,17);x.fill();x.strokeStyle='#4a3a28';x.lineWidth=1.5;x.setLineDash([3,2]);x.beginPath();x.moveTo(9,12);x.quadraticCurveTo(17,22,25,13);x.stroke()}
 else if(k==='page'){x.beginPath();x.moveTo(5,5);x.quadraticCurveTo(16,8,26,4);x.lineTo(28,27);x.quadraticCurveTo(17,24,6,28);x.fill();x.strokeStyle='#3a2f24';x.lineWidth=1.3;for(let i=0;i<5;i++){x.setLineDash([5+i%3*2,2]);x.beginPath();x.moveTo(8,10+i*3.4);x.lineTo(i===4?17:25,9.4+i*3.4);x.stroke()}}
 else if(k==='dust'){const g=x.createRadialGradient(16,16,1,16,16,13);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,32,32)}
 else if(k==='spark'){x.beginPath();x.moveTo(16,1);x.quadraticCurveTo(17,15,31,16);x.quadraticCurveTo(17,17,16,31);x.quadraticCurveTo(15,17,1,16);x.quadraticCurveTo(15,15,16,1);x.fill()}
 else if(k==='ink'){x.beginPath();x.arc(16,17,9,0,7);x.fill();x.beginPath();x.arc(25,8,3.4,0,7);x.fill()}
 else{x.beginPath();x.moveTo(4,28);x.quadraticCurveTo(4,6,28,4);x.quadraticCurveTo(26,28,4,28);x.fill()}return TX[k]=new T.CanvasTexture(c)}
const calmAir=()=>{for(const q of AIR){q.o.parent?.remove(q.o);q.o.geometry.dispose();q.o.material.dispose()}AIR=[]};
function air(K,at,ph,dt,gust){const sc=X.scene();if(!K||AIR.length&&(AIR[0].sc!==sc||AIR[0].K!==K))calmAir();if(!K)return;
 if(!AIR.length)AIR=K.air.map(d=>{const N=X.q()>1?d.n>>1:d.n,g=new T.BufferGeometry(),P=new Float32Array(N*3),S=[],W=d.far||17;for(let i=0;i<N;i++){P[i*3]=at.x+(Math.random()-.5)*W*1.8;P[i*3+1]=at.y+Math.random()*9;P[i*3+2]=at.z+(Math.random()-.5)*W*1.8;S.push(Math.random()*6)}g.setAttribute('position',new T.BufferAttribute(P,3));const thin=d.tex==='rain',o=new T.Points(g,new T.PointsMaterial({map:tex(d.tex),color:lin(d.c[0]),size:d.size,transparent:true,opacity:thin?.85:1,alphaTest:thin?0:.3,depthWrite:false}));/* no drop right in front of the lens */if(thin){o.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nif(-mvPosition.z<4.5)gl_PointSize=0.;')};o.material.customProgramCacheKey=()=>'rain'}o.frustumCulled=false;sc.add(o);return {o,S,N,sc,K,d,W,t:0}});
 for(const q of AIR){const d=q.d,p=q.o.geometry.attributes.position,A=p.array;q.t+=dt;const w=(1.2+gust*6)*d.swirl;for(let i=0;i<q.N;i++){const s=q.S[i],j=i*3;let x=A[j]-at.x,y=A[j+1]-at.y,z=A[j+2]-at.z;const r=Math.hypot(x,z)||1;x+=(-z/r*w+Math.sin(q.t*1.3+s)*.7)*dt;z+=(x/r*w+Math.cos(q.t*1.1+s)*.7)*dt;y+=(d.fall>3?-d.fall:gust*2.4-d.fall+Math.sin(q.t*2+s)*.5)*dt;if(y<.1)y=d.fall>3?8+Math.random():8;if(y>10)y=.2;if(r>q.W){const a=Math.random()*6.28,e=Math.random()*q.W*.6;x=Math.cos(a)*e;z=Math.sin(a)*e}A[j]=at.x+x;A[j+1]=at.y+y;A[j+2]=at.z+z}p.needsUpdate=true;q.o.material.color.lerp(lin(d.c[ph-1]),.04);if(d.fall>3)q.o.material.opacity+=((ph===3?.35:ph===2?.9:.6)-q.o.material.opacity)*.03}}
/* one far flash, the thunder comes after it; never two close together, and none when the player wants a calm picture */
function bolt(k=1){if(X.calm())return;fl=k;const e=window.nkEpic?._c?.();if(e)e.fl=1;setTimeout(()=>snd('thunder'),260+Math.random()*500)}
const lamp=v=>window.nkEpic?.hold?.(v);
/* roots break out of the ground: a wall around the ring, or a row that runs at the hero */
let RG=null;function rootGeo(){return RG||(RG=B.merge([B.limb([[0,-.4,0],[.12,.5,.05],[-.08,1.2,.1],[.28,2,.3]],[.3,.24,.15,.02],{sides:8,n:.3,seed:2,paint:()=>lin('#4a382c')}),B.limb([[.05,.5,0],[.4,.95,-.1],[.42,1.35,-.02]],[.12,.07,.012],{sides:6,n:.3,paint:()=>lin('#4a382c')})]))}
/* a wreck gives up its ribs instead: curved timbers with a cross piece */
let BG=null;function ribGeo(){const p=()=>lin('#2c2a2a');return BG||(BG=B.merge([B.limb([[.0,-.5,0],[-.10,.5,0],[-.02,1.35,.0],[.34,2.05,.0],[.74,2.35,.02]],[.15,.14,.12,.09,.035],{sides:6,seg:18,n:.18,seed:4,paint:p}),B.limb([[-.30,.86,-.34],[-.12,.98,0],[-.02,1.06,.42]],[.05,.06,.045],{sides:5,n:.2,seed:7,paint:p}),B.limb([[.06,1.55,-.30],[.08,1.52,.02],[.05,1.40,.36]],[.045,.05,.03],{sides:5,n:.2,seed:8,paint:p})]))}
/* a library gives up its books: leaning piles of them, with a post of the shelf */
let PG=null;function bookGeo(){if(PG)return PG;const C=['#4a1f18','#33291c','#25302c','#4c361f','#322527'].map(lin),pg=lin('#857654'),l=[],bx=(w,h,d,x,y,z,ry,rz,c)=>{const g=new T.BoxGeometry(w,h,d).rotateY(ry).rotateZ(rz).translate(x,y,z),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));l.push(g)};
 let x=0,y=-.35;for(let i=0;i<9;i++){const h=.17+(i*7%4)*.035,w=.92-i*.035+(i%3)*.06,d=.70-i*.02,ry=Math.sin(i*2.3)*.5,rz=-.02-i*.022,c=C[i*3%5];x+=.012+i*.011;bx(w-.05,h-.055,d-.04,x,y+h/2,0,ry,rz,pg);bx(w,.03,d,x,y+.015,0,ry,rz,c);bx(w,.03,d,x,y+h-.015,0,ry,rz,c);y+=h}
 bx(.10,2.7,.10,-.52,.80,-.28,.2,-.10,lin('#33241a'));bx(.09,2.1,.09,-.42,.55,.36,.5,.07,lin('#33241a'));bx(.07,.30,.62,-.50,1.35,.03,0,-.05,lin('#3c2a1d'));bx(.62,.05,.46,.05,y+.20,.10,.6,.62,C[0]);return PG=B.merge(l)}
/* the stone road gives up its steps: broken blocks, one on the other */
let SG=null;function stepGeo(){if(SG)return SG;const C=['#5b636c','#4a5159','#6a7076'].map(lin),l=[];let y=-.4;[[1.05,.52,.95],[.84,.46,.78],[.66,.50,.60],[.44,.40,.44],[.24,.34,.26]].forEach(([w,h,d],i)=>{const g=new T.BoxGeometry(w,h,d,2,2,2),p=g.attributes.position;for(let k=0;k<p.count;k++){const a=B.noise(p.getX(k)*4+i*3,p.getY(k)*4,p.getZ(k)*4+i)-.5;p.setXYZ(k,p.getX(k)*(1-a*.22),p.getY(k)*(1-a*.12),p.getZ(k)*(1-a*.22))}g.rotateY(Math.sin(i*2.7)*.35).rotateZ(.03*Math.sin(i*1.9)).translate(.05*Math.sin(i*2),y+h/2,.04*Math.cos(i*3));g.computeVertexNormals();const c=C[i%3],a=new Float32Array(p.count*3);for(let k=0;k<p.count;k++)a.set([c.r,c.g,c.b],k*3);g.setAttribute('color',new T.BufferAttribute(a,3));l.push(g);y+=h-.01});return SG=B.merge(l)}
function roots(K,list,life){const sc=X.scene(),m=new T.InstancedMesh(K.thing(),B.mat('bark',K.skn),list.length);m.castShadow=true;m.frustumCulled=false;sc.add(m);const o={m,list,t:0,life,sc,cp:null};/* the camera of this picture: see lens() */m.onBeforeRender=(r,s,c)=>{if(c.isPerspectiveCamera)(o.cp||(o.cp=new T.Vector3())).setFromMatrixPosition(c.matrixWorld)};draw(o,0);return o}
/* a piece right in front of the lens sinks away, so it never hides the fight */
const lens=(o,q)=>o.cp?cl((Math.hypot(q.x-o.cp.x,q.z-o.cp.z)-3.2*Math.max(1,q.s))/1.6):1;
const DM={o:null};function draw(o,dt){o.t+=dt;const d=DM.o||(DM.o=new T.Object3D()),end=o.off!=null?1-cl((o.t-o.off)/.6):o.life?1-cl((o.t-o.life)/.5):1;o.list.forEach((q,i)=>{const u=cl((o.t-(q.d||0))/.32),k=Math.max(.001,(u<1?io(u)*1.12:1+.12*Math.exp(-(o.t-(q.d||0)-.32)*7))*end*lens(o,q));d.position.set(q.x,q.y,q.z);d.rotation.set(0,q.r,0);d.scale.set(q.s*Math.min(1,k*1.3),q.s*k,q.s*Math.min(1,k*1.3));d.updateMatrix();o.m.setMatrixAt(i,d.matrix)});o.m.instanceMatrix.needsUpdate=true;return end>0}
const gone=o=>{o?.m.parent?.remove(o.m);o?.m.dispose?.()};
let RUN=[];
function wall(m){if(ROOT)return;const a=m.g.o.position,h=X.me().position,x=(a.x+h.x)/2,z=(a.z+h.z)/2,ax=Math.atan2(h.x-a.x,h.z-a.z),R=Math.hypot(a.x-h.x,a.z-h.z)/2+4.6,l=[];
 /* the ring stays open where the camera looks in */
 for(let i=0;i<15;i++){const t=ax+Math.PI*(.18+i/14*1.02)+(i%2)*.05,r=R+(i%3)*.7,px=x+Math.sin(t)*r,pz=z+Math.cos(t)*r;l.push({x:px,y:X.H(px,pz)-.1,z:pz,r:t+Math.PI/2,s:(.95+(i*7%5)*.16)*(kd(m).big||1),d:i*.045})}ROOT=roots(kd(m),l,0)}
function wallOff(now){if(!ROOT)return;if(now){gone(ROOT);ROOT=null}else if(ROOT.off==null)ROOT.off=ROOT.t}
function runAt(m){if(X.calm())return;const a=m.g.o.position,h=X.me().position,l=[],dx=h.x-a.x,dz=h.z-a.z,D=Math.hypot(dx,dz)||1,n=6;for(let i=0;i<n;i++){const k=mix(.28,.8,i/(n-1)),s=(i%2?1:-1)*.35,x=a.x+dx*k+dz/D*s,z=a.z+dz*k-dx/D*s;l.push({x,y:X.H(x,z)-.1,z,r:i*2.1,s:(.42+i*.05)*(kd(m).big||1),d:.1+i*.05})}RUN.push(roots(kd(m),l,.95));snd(kd(m).snd.run)}
const line=(t,c)=>{const r=X.root();if(!r)return;css();r.querySelectorAll('.bsW').forEach(e=>e.remove());const d=document.createElement('div');d.className='bsW';d.style.setProperty('--b',c);d.setAttribute('role','status');d.textContent=t;r.append(d);setTimeout(()=>d.remove(),3000)};
const bs=m=>{const b=m?.g?.o?.children[0],S=b?.userData.bs||b?.children[0]?.userData.bs;/* the body may sit inside one more group */if(S&&!S.r)S.r=m.g;return S};

/* ---------- the entrance: dark tree, silence, two eyes, and then it stands up ---------- */
const LONG=7.6,CUT=3.9;
function enter(m,go){const S=bs(m);if(!S){go();return}cur=m;css();X.busy({key:k=>{if(k==='enter'||k===' '||k==='e')skip()},esc:()=>skip()});S.ph=1;m.g.mx.update(0);
 if(m.lbB)m.lbB.visible=false;const r=X.root(),d=document.createElement('div');d.className='bsB';d.innerHTML=`<u></u><u></u><div class="bsN"><small>Пазител на кристала</small><b></b></div><button type="button">Пропусни ›</button>`;d.querySelector('b').textContent=m.nm;r.append(d);r.classList.add('bsIn');d.addEventListener('click',()=>skip());
 const me=X.me().position,a=m.g.o.position,seen=!!m.seen||X.seen();let x=me.x-a.x,z=me.z-a.z,l=Math.hypot(x,z);if(l<.5){x=0;z=1;l=1}
 E={m,S,K:kd(m),go,d,t:seen||X.calm()?CUT:0,calm:X.calm(),dx:x/l,dz:z/l,L:X.land(),done:{},hid:[],ot:9};m.seen=1;X.sawIt();S.rise=0;S.eyes=0;S.roar=0;
 /* a good distance to look up from */
 if(l<9||l>11){me.x=a.x+x/l*9.5;me.z=a.z+z/l*9.5;me.y=X.H(me.x,me.z)}X.face(m);m.g.o.rotation.y=Math.atan2(x,z);requestAnimationFrame(()=>d.classList.add('on'))}
function skip(){if(E&&(E.age||0)>.5)E.t=Math.max(E.t,LONG)}
function endEnter(run){const e=E;if(!e)return;E=null;e.S.rise=1;e.S.wake=0;e.S.eyes=1;e.S.roar=0;e.d.remove();X.root()?.classList.remove('bsIn');e.hid.forEach(o=>o.visible=true);X.camFrom();if(run){X.busy(null);e.go()}}
const once=(k,t,f)=>{if(E&&E.t>=t&&!E.done[k]){E.done[k]=1;f()}};
function enterTick(dt){const e=E,S=e.S,K=e.K,a=e.m.g.o.position;if(X.land()!==e.L){endEnter(false);return}e.t+=dt;e.age=(e.age||0)+dt;const t=e.t;
 once('h1',.3,()=>snd('heart'));once('h2',1.4,()=>snd('heart'));once('cr',2.1,()=>snd(K.snd.wait));if(K.storm)once('b1',.9,()=>bolt(1.2));if(K.storm)once('b2',CUT+1.25,()=>bolt(1));once('h3',2.4,()=>snd('heart'));
 S.wake=seg(t,2.75,3.5);S.eyes=t<2.9?0:cl((t-2.9)/.16)*(t>3.08&&t<3.18?.2:1);once('ey',2.9,()=>snd('eyes'));
 once('up',CUT+.05,()=>snd(K.snd.rise));S.rise=e.calm?1:seg(t,CUT+.05,CUT+1.35);if(t>CUT&&t<CUT+1.3)X.shake(.1);
 S.roar=e.calm?0:seg(t,CUT+1.2,CUT+1.5)*(1-seg(t,CUT+2.5,CUT+2.95));once('ro',CUT+1.4,()=>{snd(K.snd.roar);if(!e.calm){X.shake(.55);X.shock(a,K.ring[0],2.6)}try{navigator.vibrate?.([60,40,140])}catch(_){}});
 once('nm',CUT+(e.calm?.1:1.45),()=>e.d.querySelector('.bsN').classList.add('on'));
 if(t>=LONG)endEnter(true)}
/* the camera of the entrance; returns true while it holds the picture */
function cam(c,dt){const e=E;if(!e||e.calm)return false;const a=e.m.g.o.position,h=X.me().position,s=e.m.s||1,t=e.t,px=e.dz,pz=-e.dx,tall=c.aspect<.8,C=e.K.cam,f=(tall?1.35:1)*C[4];let P,L;
 if(t<2.2){const k=t/2.2;P=V(h.x+e.dx*(4.4-k*.9)*f+px*1.9,h.y+1.5+k*.2,h.z+e.dz*(4.4-k*.9)*f+pz*1.9);L=V(mix(h.x,a.x,.75),a.y+1.9*s,mix(h.z,a.z,.75))}
 else if(t<CUT){const k=(t-2.2)/(CUT-2.2),fy=a.y+C[0]*s,r=(2.7-k*.45)*s*f;P=V(a.x+e.dx*r+px*.45*s,fy-.3*s,a.z+e.dz*r+pz*.45*s);L=V(a.x+e.dx*.8*s,fy+.32*s,a.z+e.dz*.8*s)}
 else{const k=io(cl((t-CUT)/3.2)),r=mix(3.1,4,k)*s*f,sd=mix(2.5,3.3,k)*s;P=V(a.x+e.dx*r+px*sd,a.y+mix(.55,.8,k),a.z+e.dz*r+pz*sd);L=V(a.x,a.y+mix(C[1],tall?C[3]:C[2],k)*s,a.z)}
 const gy=X.H(P.x,P.z)+.5;if(P.y<gy)P.y=gy;c.position.copy(P);const q=X.shaking();if(q>0){c.position.x+=(Math.random()-.5)*q*.5;c.position.y+=(Math.random()-.5)*q*.5}c.lookAt(L);
 /* nothing stands between the camera and the guardian */
 e.ot+=dt;const shot=t<2.2?0:t<CUT?1:2;if(e.ot>.3||e.shot!==shot){e.ot=0;e.shot=shot;e.hid.forEach(o=>o.visible=true);e.hid=[];const dx=a.x-P.x,dz=a.z-P.z,ll=dx*dx+dz*dz||1;for(const o of X.things()){if(!o.visible||o===e.m.g.o||(o.position.x===0&&o.position.z===0))continue;const x=o.position.x-P.x,z=o.position.z-P.z,u=(x*dx+z*dz)/ll;if(u<-.1||u>.92)continue;const X1=x-u*dx,Z1=z-u*dz;if(X1*X1+Z1*Z1<6){o.visible=false;e.hid.push(o)}}}
 return true}

/* ---------- the end: the crystal leaves its cage and the forest breathes out ---------- */
function outro(m){const S=bs(m);if(!S||S.gone)return;S.ph=3;const at=S.n.cry.getWorldPosition(V(0,0,0));S.gone=1;wallOff();snd('free');const g=new T.OctahedronGeometry(.3,0);g.scale(1,1.7,1);const o=new T.Mesh(g,new T.MeshStandardMaterial({color:lin('#2a7f8a'),emissive:lin('#5ff2e0'),emissiveIntensity:2.2,flatShading:true,roughness:.15}));o.position.copy(at);X.scene().add(o);OUT={o,at,t:0,sc:X.scene()};X.shock(m.g.o.position,kd(m).ring[3],2.6);X.spark(at,kd(m).ring[3],X.q()>1?10:24,6)}
function outTick(dt){const u=OUT,h=X.me().position;u.t+=dt;const k=io(cl(u.t/2.2)),y=mix(u.at.y,h.y+2.9,k)+Math.sin(k*Math.PI)*1.6;u.o.position.set(mix(u.at.x,h.x,k),y+Math.sin(u.t*2)*.06,mix(u.at.z,h.z,k));u.o.rotation.y+=dt*(5-3*k);if(u.t>4.6)u.o.scale.setScalar(Math.max(.001,1-(u.t-4.6)*2));if(u.t>5.1||u.sc!==X.scene()){u.o.parent?.remove(u.o);u.o.geometry.dispose();u.o.material.dispose();OUT=null}}

/* ---------- every picture ---------- */
function clear(){if(E){const e=E;E=null;e.d.remove();e.hid.forEach(o=>o.visible=true)}cur=null;gone(ROOT);ROOT=null;RUN.forEach(gone);RUN=[];calmAir();lamp(null);if(OUT){OUT.o.parent?.remove(OUT.o);OUT=null}OV?.remove();OV=null;if(ex!==1)X.expo(ex=1);if(sa!==1)X.sat(sa=1);near=0;told=null}
let LL=null;
function tick(dt){const L=X.view()?.L;if(!L)return;if(L!==LL){clear();LL=L}
 const bm=X.battle(),m=is(bm)?bm:E?E.m:is(L.boss)?L.boss:null;if(m)cur=m;const c=cur,S=bs(c),K=kd(c);
 if(OUT)outTick(dt);for(const r of[...RUN])if(!draw(r,dt)){gone(r);RUN.splice(RUN.indexOf(r),1)}if(ROOT&&!draw(ROOT,dt)){gone(ROOT);ROOT=null}
 wash(c&&S&&K.wash&&c.st!=='dead'?bm===c&&!E?K.wash[phase(c)]:E?E.t<CUT?.3:K.wash[1]:1+(K.wash[0]-1)*near:1,dt);
 if(!c||!S){veil(0,1,dt,0,K);return}if(K.lamp)lamp(c.st==='dead'||S.ph===3&&!E&&bm===c?1.15:E||bm===c||near>.12?.03:null);
 if(E){enterTick(dt);const g=E?E.S.roar*1.4+(E.t>CUT?.4:0):0;veil(E&&E.t<CUT?1:.6,1,dt,!E?0:E.t<CUT?.52:.2,K);if(E)air(K,c.g.o.position,1,dt,g);return}
 if(c.st==='dead'){if(!S.gone)outro(c);veil(0,3,dt,0,K);S.t=(S.t||0)+dt;air(S.t<5?K:null,X.me().position,3,dt,.8);if(S.t>=5){cur=null;lamp(null)}return}
 if(bm===c){/* in the fight */
  const ph=phase(c);if(S.ph!==ph){const was=S.ph;S.ph=ph;if(ph>was)turn(c,ph)}
  if(c.g.act==='cast'){if(!S.hit&&(ph===2||K.slam)){S.hit=1;runAt(c)}if(K.slam&&!S.low&&c.g.at>.36){S.low=1;const a=c.g.o.position,h=X.me().position,p=a.clone().lerp(h,.55);p.y=X.H(p.x,p.z);X.shock(p,K.ring[0],1.7);if(!X.calm())X.shake(.45);snd('heavy')}}else S.hit=S.low=0;S.roar=Math.max(0,(S.roar||0)-dt*.9);
  if(K.storm&&ph===2&&(flT-=dt)<=0){flT=7+Math.random()*6;bolt(.8)}
  veil(ph===1?.45:ph===2?.8:.5,ph,dt,ph===1?.03:ph===2?.1:0,K);air(K,c.g.o.position,ph,dt,ph===2?.5:.12+S.roar);return}
 /* walking towards it: the forest grows dark and quiet, and something beats */
 if(c.st==='wander')c.st='guard';wallOff();S.ph=1;S.roar=0;const h=X.me().position,a=c.g.o.position,d=Math.hypot(h.x-a.x,h.z-a.z);near=X.free()?cl(1-(d-10)/30):0;S.eyes=c.seen?1:0;S.rise+=((c.seen?1:0)-S.rise)*Math.min(1,dt*3);
 veil(near*.8,1,dt,near*.28,K);air(near>.02?K:null,h,1,dt,near*.15);if(near>.05&&told!==L){told=L;line(K.say[0],K.bar[0])}if(near>.12){beat-=dt;if(beat<=0){beat=mix(2.3,1.05,near);snd('heart')}}}
/* a new part of the fight */
function turn(m,ph){const S=bs(m),K=kd(m),i=ph-1;S.roar=1;setTimeout(()=>{if(!X.view()||cur!==m||m.st==='dead')return;const a=m.g.o.position;snd(ph===2?K.snd.roar:'free');X.shake(.5);if(ph===2){X.shock(a,K.ring[1],2.4);wall(m);snd(K.snd.wall);if(K.storm){flT=6;bolt(1)}}else{wallOff();X.shock(a,K.ring[2],2.6);X.spark(a.clone().add(V(0,1.6*(m.s||1),.4)),K.ring[2],X.q()>1?8:18,5)}line(K.say[i],K.bar[i])},650)}
/* which tune: silence with a heartbeat, then three parts that grow */
const tune=()=>{const k=kd(E?E.m:is(X.battle())?X.battle():cur)?.tune;return E?k+(E.t<CUT+1.35?0:1):is(X.battle())?k+(bs(X.battle())?.ph||1):k&&near>.12?k+0:null};
/* the guardian of a land: its body and size, if it has one of its own */
const of=id=>OF[id]&&{kind:OF[id],s:KINDS[OF[id]].s};
const atks=m=>kd(m)?.atks;
window.nkBoss={atks,init(t,x){T=t;X=x;B=window.nkBeasts;for(const k in KINDS)B.extend(k,b=>body(b,KINDS[k]));return this},of,is,enter,tick,cam,tune,phase,on:()=>!!E,clear,_s:()=>({E,cur,ROOT,AIR,OUT,near})};
})();
