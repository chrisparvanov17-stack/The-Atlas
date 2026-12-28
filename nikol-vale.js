/* The dark land of game 2: one valley that all players light up together. Every right answer, given anywhere in the game,
   is one small light in it. Enough lights wake a place (the path, the bridge, the mill...), at most one place a day, so there
   is always something new tomorrow. Each place gives back one letter of the name that everybody forgot.
   Nothing is ever taken away: lights do not go out, and a missed day is never mentioned.
   No table of its own and no live messages: everybody's lights are counted from the saves that the game already shares.
   g2.va = {d: {day: my right answers}, w: places I know are awake, s: places I have seen wake up, ex: explained}.
   The way in is the star well in the village. While it runs, the game loop hands every frame to frame(). window.nkVale */
(()=>{'use strict';
let T=null,X=null,R=null,css0=0;
const TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},ez=(k,dt)=>1-Math.exp(-k*dt),lin=c=>new T.Color(c).convertSRGBToLinear();
const rng=s=>()=>(s=s*16807%2147483647)/2147483647,rnd=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)},V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),snd=k=>{try{window.nkSound?.small(k)}catch(e){}};

/* ---------- the rules ---------- */
const DAYCAP=150,WORD='ВИДЕЛИНА';
/* n: name, w: what happened, t: what will happen, c: lights it needs, l: which letter it gives, at: middle of the place, cam: how it is shown */
const PLACES=[
 {n:'Пътеката',i:'🏮',w:'Лампите по пътеката светнаха',to:'пътеката',t:'светне пътеката',c:20,l:3,at:[52,22,20],cam:[[6,17,68],[50,2,4],46]},
 {n:'Мостът',i:'🌉',w:'Мостът светна',to:'моста',t:'светне мостът',c:25,l:7,at:[16,-36,12],cam:[[26,6,4],[14,4,-38],44]},
 {n:'Къщите',i:'🏘️',w:'В къщите отново светят прозорци',to:'къщите',t:'светнат къщите',c:30,l:1,at:[-58,-46,20],cam:[[-33,14,-8],[-60,11.5,-49],50]},
 {n:'Мелницата',i:'🌾',w:'Мелницата се завъртя',to:'мелницата',t:'се завърти мелницата',c:35,l:6,at:[76,-32,13],cam:[[46,16,2],[76,24,-34],46]},
 {n:'Езерото',i:'🛶',w:'По езерото плават фенери',to:'езерото',t:'светне езерото',c:40,l:4,at:[4,12,24],cam:[[34,8,42],[-8,1,0],50]},
 {n:'Старото дърво',i:'🌳',w:'Старото дърво се събуди',to:'старото дърво',t:'се събуди старото дърво',c:50,l:2,at:[-20,2,9],cam:[[6,7,34],[-20,15,2],50]},
 {n:'Камбаната',i:'🔔',w:'Камбаната звънна отново',to:'камбаната',t:'звънне камбаната',c:60,l:5,at:[-12,-98,13],cam:[[8,25,-62],[-12,32,-98],44]},
 {n:'Зората',i:'🌅',w:'Над долината се зазори',to:'зората',t:'дойде зората',c:70,l:0,at:[0,-10,60],cam:null}];
const N=PLACES.length,CUM=PLACES.reduce((a,p)=>(a.push(a[a.length-1]+p.c),a),[0]),ALL=CUM[N];
const DAY=/^\d{4}-\d\d-\d\d$/,next=d=>new Date(Date.parse(d+'T12:00:00Z')+864e5).toISOString().slice(0,10);
/* what a save says about one player's lights; other people's saves are not trusted */
const clean=(d,today)=>{const o={};if(d&&typeof d==='object')for(const k of Object.keys(d).slice(0,800)){const n=Math.floor(+d[k]);if(DAY.test(k)&&k<=today&&k>='2026-12-01'&&n>0)o[k]=Math.min(DAYCAP,n)}return o};
/* the whole land from everybody's days. It is worked out the same way for every player: the days in order, at most one place a day */
function count(list,today,known=0){const by={},who=[];let n=0;for(const p of list){const d=clean(p.d,today);let s=0;for(const k in d){by[k]=(by[k]||0)+d[k];s+=d[k]}n+=s;if(s)who.push({n:p.n,me:p.me,all:s,day:d[today]||0})}
 const ds=Object.keys(by).sort();let w=0,sum=0,last=null;if(ds.length)for(let d=ds[0],i=0;d<=today&&i<4000;d=next(d),i++){sum+=by[d]||0;if(w<N&&sum>=CUM[w+1]){w++;last=d}if(w>=N)break}
 if(known>w)w=Math.min(N,known);
 return {n,w,who,today:last===today,/* gathered for the next place */have:w<N?cl(n-CUM[w],0,PLACES[w].c):0,need:w<N?PLACES[w].c:0,stars:Math.max(0,n-ALL)}}

/* ---------- my part ---------- */
const mine=()=>{const g=X.g2(),v=g.va=g.va&&typeof g.va==='object'?g.va:{};if(!v.d||typeof v.d!=='object')v.d={};return v};
const total=()=>Object.values(clean(mine().d,X.today())).reduce((a,b)=>a+b,0);
function state(){const v=mine(),t=count(X.players().map(p=>({n:p.me?'Ти':String(p.p?.n||'Приятел').slice(0,16),me:p.me,d:p.me?v.d:p.S?.g2?.va?.d})),X.today(),v.w|0);if(t.w>(v.w|0)){v.w=t.w;X.save()}return t}
let fresh=0,wait=0,scan=2;
/* one right answer, anywhere in the game */
function add(){const v=mine(),d=X.today();v.d[d]=(v.d[d]||0)+1;X.save();if(R)R.got?.();else fresh++}
const open1=()=>X.runes()>0;
/* outside: a quiet "+6" after a round, and one word when a place woke up */
function tick(L,dt){if(R||!L)return;const V=X.view();if(V.busy||V.battleCam||X.scene?.()){wait=0;return}
 if(fresh&&(wait+=dt)>.9){const n=fresh,v=mine();fresh=0;wait=0;X.float(X.me().position.clone().setY(X.me().position.y+2.7),`+${n} 🏮`,'#ffd38a');if(!v.ex&&!window.nkCamp?.on()&&open1()){v.ex=1;X.save();setTimeout(()=>!R&&X.toast('🏮 Всеки твой верен отговор пали светлинка в <b>Тъмната долина</b>. Виж я през Звездния кладенец в селото.',6500),900)}scan=Math.min(scan,1.5)}
 if((scan-=dt)>0||!open1())return;scan=20;const t=state(),v=mine();if(t.w>(v.s|0)&&t.w>(v.t|0)&&total()+t.n>0){v.t=t.w;X.save();const p=PLACES[t.w-1];X.toast(`${p.i} <b>${p.w}!</b><br>Тъмната долина те чака в Звездния кладенец.`,6000)}}
const seen=()=>state().w<=(mine().s|0);
const status=t=>t.w>=N?(t.stars?`Долината е будна. Над нея вече има ${t.stars} нови звезди.`:'Долината е будна. Всеки верен отговор вече пали звезда над нея.'):t.have>=t.need?`Светлините за ${PLACES[t.w].to} са събрани. Утре ще видиш как ${PLACES[t.w].t}.`:`Още ${one(t.need-t.have)}, за да ${PLACES[t.w].t}.`;
const one=n=>n===1?'1 светлинка':`${n} светлинки`;
const letters=w=>[...WORD].map((c,i)=>PLACES.slice(0,w).some(p=>p.l===i)?c:null);
/* for the well in the village */
const word=()=>open1()?(seen()?'🏮 Тъмната долина':'🏮 Нещо светна в Тъмната долина'):'';
const line=()=>open1()?`На дъното на кладенеца се вижда тъмна долина. ${status(state())}`:'';
/* one clear next thing for a player whose story has no step left, or nothing. It is asked several times a second, so the counting is done every few seconds */
let ask0=0,has=false;const goal=()=>{if(!open1())return null;const n=performance.now();if(n>ask0){ask0=n+6000;has=!seen()}return has?{txt:'Виж какво светна в Тъмната долина',hint:'🏮 През Звездния кладенец в селото',land:'hub',kind:'well'}:null};

/* ---------- the ground ---------- */
const PADS=[[-58,-46,20,16,5.5],[76,-34,7,27,15],[-12,-99,9,30,18],[-3,88,9,26,13.5]],rivX=z=>16+Math.sin((z+36)*.035)*6*ss(-44,-80,z);
const n2=(x,z)=>Math.sin(x*.061+Math.sin(z*.043)*1.7)*Math.cos(z*.057+1.3)*.6+Math.sin(x*.13+z*.09)*.25+Math.sin(x*.029-z*.037+2)*.7;
function H(x,z){const e=Math.hypot(x/48,(z-8)/34);let h=mix(-4.5,1.4,ss(.72,1.05,e))+ss(1.02,1.7,e)*3+30*(1-Math.exp(-.75*Math.pow(Math.max(0,e-1.4),1.25)))*(.86+.3*n2(x*.8,z*.8))+n2(x,z)*ss(1.05,2.4,e)*3.4+Math.abs(n2(x*1.9+7,z*1.9))*ss(2,3.4,e)*7;
 h=mix(h,h*.24+2,Math.exp(-(((x-14)/44)**2))*ss(-30,-90,z));
 for(const [a,b,r0,r1,y]of PADS){const d=Math.hypot(x-a,z-b);if(d<r1)h=mix(y+n2(x*3,z*3)*.12,h,ss(r0,r1,d))}
 h=mix(-2.4,h,Math.max(ss(4.6,9.5,Math.abs(x-rivX(z))),ss(-26,-20,z)*ss(1,1.2,e)));
 const i=Math.hypot(x+20,z-2);return i<15?Math.max(h,mix(2.3,-3,ss(4,12.5,i))):h}
const PATH=[[4,80],[20,64],[42,46],[57,24],[58,2],[50,-18],[38,-32],[27,-36],[16,-36],[5,-36],[-10,-36],[-28,-36],[-44,-40],[-56,-44],[-46,-62],[-28,-80],[-13,-92]];
const pathD=(x,z)=>{let m=1e9;for(let i=1;i<PATH.length;i++){const [a,b]=PATH[i-1],[c,d]=PATH[i],k=cl(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)),q=Math.hypot(x-a-(c-a)*k,z-b-(d-b)*k);if(q<m)m=q}return m};
const deck=x=>2.5+2.1*Math.cos(cl((x-16)/12,-1,1)*Math.PI/2);
/* where every light hangs. The lights of a place gather round it before it wakes */
let SP=null;function spots(){if(SP)return SP;SP=[];const r=rng(9241);PLACES.forEach((p,k)=>{for(let i=0;i<p.c;i++){let x=0,z=0,y=0;for(let t=0;t<60;t++){const a=r()*TAU,d=Math.sqrt(r())*p.at[2];if(k===7){x=(r()-.5)*230;z=-120+r()*165}else{x=p.at[0]+Math.cos(a)*d;z=p.at[1]+Math.sin(a)*d*(k===4?.7:1)}const h=H(x,z);if(k===0){const j=3+(r()*(PATH.length-10))|0,f=r(),A=PATH[j-1],B=PATH[j];x=mix(A[0],B[0],f)+(r()-.5)*7;z=mix(A[1],B[1],f)+(r()-.5)*7}
   if(k===4){if(h<-1){y=.35;break}continue}if(k===5){/* in the branches */const q=r()*TAU,s=Math.sqrt(r())*13;x=-20+Math.cos(q)*s;z=2+Math.sin(q)*s;y=10+r()*15;break}if(k===7&&Math.hypot(x+3,z-88)<34)continue;if(H(x,z)>.5){y=H(x,z)+.7+r()*2.6;break}}SP.push([x,y||Math.max(.4,H(x,z)+1),z])}});return SP}
/* after the last place every right answer is a star */
const star=i=>{const a=(rnd(i,3)-.5)*2.5,e=.16+Math.pow(rnd(i,5),1.2)*.62;return [Math.sin(a)*Math.cos(e)*420,Math.sin(e)*420,-Math.cos(a)*Math.cos(e)*420]};

/* ---------- pieces of shader ---------- */
const NOISE='float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;w*=.5;}return s;}';
/* uW: how much of the valley is awake, uD: dawn */
const SKY=`uniform vec3 uS;uniform float uW,uD;
vec3 skyC(vec3 d){float y=max(d.y,0.),k=max(dot(normalize(vec3(d.x,y*.6,d.z)),uS),0.);
 vec3 n=mix(mix(vec3(.018,.030,.050),vec3(.036,.066,.118),uW),mix(vec3(.004,.007,.014),vec3(.007,.015,.042),uW),smoothstep(0.,.55,y));n+=vec3(.040,.060,.085)*pow(k,5.)*(.5+uW);
 vec3 a=mix(vec3(.62,.30,.17),vec3(.050,.085,.20),smoothstep(0.,.42,y));a=mix(a,vec3(.018,.035,.11),smoothstep(.3,.9,y));a+=vec3(1.5,.62,.20)*pow(k,14.)*.65+vec3(2.4,1.2,.5)*pow(k,120.);return mix(n,a,uD);}`;
const END='\ngl_FragColor=max(vec4(0.),min(vec4(60.),gl_FragColor));\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}';
const Q=[{g:210,trees:470,tufts:5200,mir:2,mist:3,pr:2},{g:150,trees:320,tufts:2200,mir:3,mist:2,pr:1.6},{g:120,trees:190,tufts:900,mir:4,mist:1,pr:1.4},{g:90,trees:110,tufts:0,mir:5,mist:0,pr:1.2}];
const MAP=256,AREA=300,CX=0,CZ=-40;

/* ---------- the place ---------- */
async function make(ren,q){const o=Q[q],S=new T.Scene(),own=[],keep=x=>(own.push(x),x),r=rng(5077),RK=window.nkRock,WO=window.nkWood,HO=window.nkHouses,lay=m=>{m.layers.enable(1);return m};
 const [rockOn,bare]=await Promise.all([RK.load(q),RK.cave(q)]),was=RK.on;RK.on=rockOn;
 /* the leaves of the old tree come from another land; then the firs of the village are taken again */
 let old=null;await WO.ready({id:'bel'},q);if(WO.on)old=[WO.trunk(1,q>1),WO.bark({moss:3}),WO.crown(1,false),WO.leaf(),WO.depth()];
 await WO.ready({id:'hub'},q);const fir=WO.on?[0,1].map(v=>[[WO.trunk(v,true),WO.bark({haze:1})],[WO.crown(v,true),WO.leaf()]]):null,G0=WO.ground();
 const U={uS:{value:V3(.16,.10,-1).normalize()},uW:{value:0},uD:{value:0},uT:{value:0},uLm:{value:null},uCam:{value:V3()}};
 const mat=(v,f,u={},x={})=>keep(new T.ShaderMaterial(Object.assign({uniforms:Object.assign({},U,u),vertexShader:v,fragmentShader:f},x)));
 S.fog=new T.Fog(lin('#0b1420'),26,330);
 const hemi=lay(new T.HemisphereLight(lin('#7f9cc8'),lin('#26303a'),.3)),moon=lay(new T.DirectionalLight(lin('#8fb0e6'),.4)),sun=lay(new T.DirectionalLight(lin('#ffb070'),0));moon.position.set(-50,80,60);sun.position.copy(U.uS.value).multiplyScalar(200).setY(46);S.add(hemi,moon,sun);
 /* warm lights that wake with their place; their number never changes, so nothing has to be prepared again */
 const pl=[[52,7,14,60],[16,8,-33,40],[-58,13,-40,62],[74,27,-26,46],[-20,13,8,46],[-12,36,-90,46]].map(([x,y,z,d])=>{const p=lay(new T.PointLight(lin('#ff9c4a'),0,d,1.7));p.position.set(x,y,z);S.add(p);return p}),PL={0:0,1:1,2:2,3:3,5:4,6:5};
 const lamp0=lay(new T.PointLight(lin('#ffa552'),1.5,15,1.7));S.add(lamp0);

 /* a small picture of the valley from above: where the ground is lit by lights */
 const lm=new Uint8Array(MAP*MAP*4),lmT=keep(new T.DataTexture(lm,MAP,MAP,T.RGBAFormat));lmT.magFilter=lmT.minFilter=T.LinearFilter;U.uLm.value=lmT;const LA=new Float32Array(MAP*MAP);
 const glowAt=(x,z,rad,k)=>{const u=((x-CX)/AREA+.5)*MAP,v=((z-CZ)/AREA+.5)*MAP,R1=rad/AREA*MAP,R2=Math.ceil(R1);for(let j=-R2;j<=R2;j++)for(let i=-R2;i<=R2;i++){const a=Math.round(u)+i,b=Math.round(v)+j;if(a<0||b<0||a>=MAP||b>=MAP)continue;const d=Math.hypot(a-u,b-v)/R1;if(d<1)LA[b*MAP+a]+=k*(1-d)*(1-d)}},glowUp=()=>{for(let i=0;i<LA.length;i++){lm[i*4]=255*(1-Math.exp(-LA[i]))}lmT.needsUpdate=true};

 /* sky, with three ridges far behind */
 const skyG=keep(new T.SphereGeometry(100,40,24)),sky=lay(new T.Mesh(skyG,mat('varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',`varying vec3 v;uniform float uT;${NOISE}${SKY}
 float rg(float a,float f,float s){return n2(vec2(a*f+s,s))*.6+n2(vec2(a*f*2.7+s,s*2.))*.28+n2(vec2(a*f*7.+s,3.))*.12;}
 void main(){vec3 d=normalize(v),c=skyC(d);float a=atan(d.x,-d.z);
  if(d.y>.02){vec3 p=d*150.,i=floor(p);float s=h2(i.xy+i.z*17.3);c+=vec3(.8,.88,1.)*step(.986,s)*smoothstep(.34,.02,length(fract(p)-.5))*(.55+.45*sin(uT*1.7+s*900.))*smoothstep(.05,.4,d.y)*uW*uW*(1.-uD*.75)*1.6;
   vec2 w=d.xz/(d.y+.14)*.8+vec2(uT*.006,uT*.002);float f=fb(w),k=smoothstep(mix(.30,.52,uW),.80,f)*smoothstep(.0,.16,d.y),l=cl2((f-fb(w+uS.xz*.2))*3.+.4);vec3 cc=mix(vec3(.010,.015,.024)+vec3(.02,.03,.045)*l,mix(vec3(.10,.075,.12),vec3(1.05,.42,.22),l*max(dot(d,uS)*.5+.5,0.)),uD);c=mix(c,cc,k*mix(.92,.6,uD));}
  for(int i=0;i<3;i++){float f=float(i),h=(.235-f*.052)*(.42+.95*rg(a,1.5+f*.8,4.+f*7.))*(1.-.62*exp(-pow((a-.13)*3.2,2.)));float m=smoothstep(h+.0022,h-.0022,d.y);vec3 rc=mix(skyC(normalize(vec3(d.x,.03,d.z)))*(.62-f*.17),vec3(.006,.010,.016),.25+f*.13);c=mix(c,rc,m);}
  gl_FragColor=vec4(c,1.);${END}`.replace('float rg(','float cl2(float x){return clamp(x,0.,1.);}\n float rg('),{},{side:T.BackSide,depthWrite:false})));sky.frustumCulled=false;sky.renderOrder=5;S.add(sky);

 /* the ground: forest floor, rock on the steep parts, a trodden path, and the warm rings under the lights */
 {/* finer round the lake, where it is looked at */const sq=(t,c)=>{const u=t<c?(c-t)/c:(t-c)/(1-c),w=u*(.42+.58*u*u);return t<c?c-w*c:c+w*(1-c)},n=o.g,P=[],C=[],I=[],x0=-185,x1=185,z0=-235,z1=125;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=mix(x0,x1,sq(i/n,.5)),z=mix(z0,z1,sq(j/n,.67)),h=H(x,z);P.push(x,h,z);const pd=pathD(x,z);C.push(1-ss(1.3,2.7,pd+n2(x*5,z*5)*.5),ss(1.8,.2,h),0)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap((v,i)=>i%3===0?[P[i]*.16,P[i+2]*.16]:[]),2));g.setAttribute('k',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const m=keep(new T.MeshStandardMaterial({color:lin('#8b9484'),map:G0.soil||null,roughness:.95,userData:{lin:1}}));m.onBeforeCompile=h=>{h.uniforms.uLm=U.uLm;h.uniforms.uUD=U.uD;h.uniforms.uWl={value:bare?RK.tex.cave:null};h.vertexShader='attribute vec3 k;varying vec3 vK,vW,vN2;\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvK=k;vW=position;vN2=normal;');
   h.fragmentShader='varying vec3 vK,vW,vN2;uniform sampler2D uLm,uWl;uniform float uUD;\n'+h.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {float st=smoothstep(.88,.68,normalize(vN2).y);${bare?'vec3 w=mix(texture2D(uWl,vW.xy*.055).rgb,texture2D(uWl,vW.zy*.055).rgb,step(abs(vN2.z),abs(vN2.x)));':'vec3 w=vec3(.2);'}
    vec3 gr=mix(diffuseColor.rgb*vec3(.50,.74,.46),dot(diffuseColor.rgb,vec3(.34))*vec3(.34,.92,.16),uUD*.85);diffuseColor.rgb=mix(gr,w*.7,st);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.9,1.62,1.45)+vec3(.02,.016,.012),vK.x*.8);diffuseColor.rgb*=1.-.55*vK.y;}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec2 q=(vW.xz-vec2(${CX}.,${CZ}.))/${AREA}.+.5;float l=texture2D(uLm,q).r;totalEmissiveRadiance+=(diffuseColor.rgb*3.2+vec3(.012))*vec3(1.,.50,.17)*l*1.5*(1.-.7*uUD);}`).replace('#include <aomap_fragment>','/* earth and grass do not shine against a low sun */reflectedLight.directSpecular*=.12;reflectedLight.indirectSpecular*=.3;\n#include <aomap_fragment>')};m.customProgramCacheKey=()=>'vale'+bare;const a=lay(new T.Mesh(g,m));S.add(a)}

 const D=new T.Object3D(),many=(ge,ma,l,mir=1,dm)=>{if(!ge||!l.length)return null;const m=new T.InstancedMesh(ge,ma,l.length),c=new T.Color();l.forEach((p,i)=>{D.position.set(p.x,p.y,p.z);D.rotation.set(p.a||0,p.r||0,p.b||0,'YXZ');D.scale.set(p.s*(p.w||1),p.s*(p.h||1),p.s*(p.w||1));D.updateMatrix();m.setMatrixAt(i,D.matrix);const k=p.k??1;m.setColorAt(i,p.c||c.setRGB(k,k,k))});m.frustumCulled=false;if(mir)m.layers.enable(1);S.add(m);return m};
 /* the forest on the slopes; it keeps the view, the path and the places free */
 const SEE=PLACES.filter(p=>p.cam).map(({cam:[a,b]})=>[a[0],a[2],b[0],b[2]]),free=(x,z)=>pathD(x,z)>5&&H(x,z)>1.2&&PADS.every(([a,b,r0],i)=>Math.hypot(x-a,z-b)>r0+(i===3?9:4))&&!(z>30&&Math.abs(x+2)<30)&&!(z<-60&&Math.abs(x+6)<17)&&SEE.every(([a,b,c,d])=>{const k=cl(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2));return Math.hypot(x-a-(c-a)*k,z-b-(d-b)*k)>6+k*5});
 if(fir){const l=[[],[]];for(let t=0;t<o.trees*30&&l[0].length+l[1].length<o.trees;t++){const x=(r()-.5)*330,z=-205+r()*290;if(!free(x,z)||Math.hypot(x/48,(z-8)/34)<1.35)continue;const s=.32+r()*.30;l[t%2].push({x,y:H(x,z)-.4,z,r:r()*TAU,s,w:.9+r()*.3,k:.55+r()*.35})}
  l.forEach((a,v)=>fir[v].forEach(([g,m])=>many(g,m,a)))}
 if(rockOn){const l=[[],[],[],[]];for(let t=0;t<900&&l[0].length<16;t++){const x=(r()-.5)*150,z=-60+r()*130,h=H(x,z);if(h<-.8||h>5||pathD(x,z)<3||Math.hypot(x+58,z+46)<24||Math.abs(x-16)<13&&z<-24)continue;l[t%4].push({x,y:h-.1,z,r:r()*7,s:.5+Math.pow(r(),2)*1.9,k:.7+r()*.3})}
  /* the place where the player stands */l[0].push({x:-7.6,y:H(-7.6,83)-.2,z:82.6,r:1,s:1.5,k:.8});l[1].push({x:4.6,y:H(4.6,83)-.3,z:81.6,r:2,s:1.05,k:.8});l.forEach((a,i)=>many(RK.geo('rock'+i),RK.mat({haze:1}),a));
  many(RK.geo('cliff0'),RK.mat({haze:.9}),[[-150,-90,.9],[150,-120,-1],[-165,20,1.4],[168,10,-1.5],[-90,-190,.3],[110,-200,-.4]].map(([x,z,a],i)=>({x,y:H(x,z)-6,z,r:a,s:9+i%3*3,h:1.3,k:.6})));
  const sl=[];for(let i=0;i<4;i++)sl.push([]);let c=0;for(let a=0;a<4.2;a+=1.35){const n=Math.max(1,Math.round(TAU*a/1.8));for(let k=0;k<n;k++){const t=k/n*TAU+a,x=-3+Math.sin(t)*a,z=85+Math.cos(t)*a;sl[c++%4].push({x,y:H(x,z)-.10+rnd(c,3)*.05,z,r:rnd(c,4)*7,s:1.1,k:.42+rnd(c,8)*.2})}}sl.forEach((a,i)=>many(RK.geo('slab'+i),RK.mat({haze:1}),a,0))}
 /* tall grass on the shores and round the player */
 if(o.tufts){const p=[],c=[];for(let i=0;i<7;i++){const a=i/7*TAU+rnd(i,2),d=.05+rnd(i,3)*.18,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.5+rnd(i,4)*.6,w=.035,l=.15+rnd(i,5)*.25;p.push(x-Math.sin(a)*w,0,z+Math.cos(a)*w,x+Math.sin(a)*w,0,z-Math.cos(a)*w,x+Math.cos(a)*l,h,z+Math.sin(a)*l);c.push(.35,.35,.35,.35,.35,.35,1.25,1.25,1.25)}const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));
  const m=keep(new T.MeshLambertMaterial({color:lin('#6d7a4a'),vertexColors:true,side:T.DoubleSide,userData:{lin:1}}));m.onBeforeCompile=h=>{h.uniforms.uT=U.uT;h.uniforms.uUD=U.uD;h.uniforms.uLm=U.uLm;h.vertexShader='uniform float uT;varying vec2 vQ;varying float vUp;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 q=instanceMatrix*vec4(position,1.);vQ=q.xz;vUp=position.y;transformed.x+=sin(uT*1.6+q.x*.35+q.z*.2)*.10*position.y*position.y;}');
   h.fragmentShader='uniform sampler2D uLm;uniform float uUD;varying vec2 vQ;varying float vUp;\n'+h.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n{float l=texture2D(uLm,(vQ-vec2(${CX}.,${CZ}.))/${AREA}.+.5).r;totalEmissiveRadiance+=diffuseColor.rgb*(vec3(1.,.5,.17)*l*(1.8-vUp)+vec3(1.,.72,.25)*uUD*vUp*1.5);}`)};
  const l=[],cc=['#6d7a4a','#8a8656','#4f6240'].map(lin);for(let t=0;t<o.tufts*8&&l.length<o.tufts;t++){const near=t%3>0,a=r()*TAU,d=near?4.5+Math.pow(r(),1.4)*26:0,x=near?-3+Math.cos(a)*d:(r()-.5)*130,z=near?84-Math.abs(Math.sin(a))*d+4:-58+r()*110,h=H(x,z);if(h<.35||pathD(x,z)<1.9||h>19||Math.hypot(x+3,z-85)<4.6)continue;l.push({x,y:h-.05,z,r:r()*7,s:.6+r()*.9,c:cc[r()*3|0].clone().multiplyScalar(1.2+r()*.9)})}many(g,m,l,0)}

 /* ---------- the houses, dark until somebody remembers them ---------- */
 const NL=window.nkLook,drk=new Map(),dark=(g,on)=>g.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.gl)return;const lit=m.userData.lit||(m.userData.lit=m.geometry);if(on)return void(m.geometry=lit);let d=drk.get(lit);if(!d){d=new T.BufferGeometry();for(const k in lit.attributes)if(k!=='gl')d.setAttribute(k,lit.attributes[k]);d.setAttribute('gl',new T.BufferAttribute(new Float32Array(lit.attributes.position.count),1));d.boundingSphere=lit.boundingSphere;drk.set(lit,keep(d))}m.geometry=d});
 const put=(n,x,z,ry,s,dy=0)=>{const g=n==='hut'?HO.hut():HO.building(n);if(!g)return new T.Group();g.position.set(x,H(x,z)-.12+dy,z);g.rotation.y=ry;g.scale.setScalar(s);g.traverse(m=>m.layers.enable(1));S.add(g);return g};
 const face=(x,z)=>Math.atan2(4-x,20-z),A={2:[],3:[],6:[]};
 for(const [n,x,z,s]of[['building_tavern_red',-55,-55,1.25],['building_home_A_red',-70,-45,1.25],['building_home_B_blue',-43,-52,1.2],['building_home_A_yellow',-66,-60,1.2],['hut',-48,-36,1.25],['building_home_B_red',-71,-32,1.2],['building_home_A_green',-56,-68,1.2]])A[2].push(put(n,x,z,face(x,z)+(rnd(x,z)-.5)*.5,s));
 const mill=put('building_windmill_red',76,-34,face(76,-34),2.1);A[3].push(mill);A[6].push(put('building_church_blue',-12,-99,.12,1.75));
 /* the sails stand still until the mill wakes */
 let turn=0,sail=null;mill.children.forEach(c=>{if(c.isMesh&&c.position.y>5){sail=c;c.onBeforeRender=()=>{};c.rotation.z=.3}});
 [2,3,6].forEach(k=>A[k].forEach(g=>dark(g,false)));

 /* the bridge: two arches of stone over the river */
 {const s=new T.Shape(),xs=t=>mix(2,30,t);s.moveTo(2,-3);for(let i=0;i<=28;i++){const x=xs(i/28);s.lineTo(x,(x<4||x>28?mix(deck(x),2.2,.4):deck(x))+.15)}s.lineTo(30,-3);for(const cx of[21.4,10.6]){s.lineTo(cx+4.1,-3);for(let i=0;i<=16;i++){const a=i/16*Math.PI;s.lineTo(cx+Math.cos(a)*4.1,Math.sin(a)*3.4-.3)}s.lineTo(cx-4.1,-3)}s.closePath();
  const ge=(d,z)=>{const g=keep(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:4}));g.translate(0,0,z);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.22,u.getY(i)*.22);return g},m=rockOn?RK.mat({wall:1,haze:1}):keep(new T.MeshStandardMaterial({color:lin('#6d6a64')})),b=lay(new T.Mesh(ge(4.4,-38.2),m));S.add(b);
  /* the low walls on both sides, stone by stone */
  if(rockOn){const l=[];for(const z of[-38,-34])for(let x=2.4;x<29.8;x+=.92)l.push({x,y:deck(x)+.42+rnd(x,z)*.05,z,s:.62,h:1.15,r:rnd(x,z+2)*.2+(rnd(x,3)>.5?Math.PI:0),k:.72+rnd(x,z+5)*.3});many(RK.geo('rock2'),RK.mat({haze:1}),l)}}
 /* lamp posts on the path and the bridge */
 const lampP=[];for(let i=1;i<PATH.length;i++){const [a,b]=PATH[i-1],[c,d]=PATH[i],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/11));for(let j=0;j<n;j++){const k=(j+.5)/n,s=(i+j)%2?1:-1,l=Math.hypot(c-a,d-b),x=mix(a,c,k)-(d-b)/l*2.3*s,z=mix(b,d,k)+(c-a)/l*2.3*s;if(Math.abs(x-16)<14&&Math.abs(z+36)<5||H(x,z)<.6||z>50)continue;lampP.push({p:0,x,y:H(x,z)-.1,z,r:Math.atan2(-(z-mix(b,d,k)),mix(a,c,k)-x)*0+(s>0?0:Math.PI)})}}
 for(const x of[4,12,20,28])for(const z of[-38.1,-33.9])lampP.push({p:1,x,y:deck(x)+.4,z,r:z<-36?Math.PI/2*3:Math.PI/2,s:.72});
 const post=HO.lamp(),posts=lampP.map(l=>{const m=new T.Mesh(post.geometry,post.material);m.position.set(l.x,l.y,l.z);m.rotation.y=l.r;m.scale.setScalar(l.s||1);m.layers.enable(1);m.updateMatrixWorld();S.add(m);const v=V3(.62,2.72,0).applyMatrix4(m.matrixWorld);l.at=v;dark(m,false);return m});

 /* the old tree on its island */
 let leafM=null;if(old){const g=new T.Group(),t=new T.Mesh(old[0],old[1]);leafM=keep(old[3].clone());leafM.onBeforeCompile=old[3].onBeforeCompile;leafM.customProgramCacheKey=old[3].customProgramCacheKey;const c=new T.Mesh(old[2],leafM);g.add(t,c);g.position.set(-20,H(-20,2)-.6,2);g.scale.set(1.45,1.35,1.45);g.traverse(m=>m.layers.enable(1));S.add(g)}

 /* ---------- lights: small lanterns that hang in the air, each one a right answer ---------- */
 const sp=spots(),MAXS=900,TOT=ALL+MAXS+lampP.length+22,pA=new Float32Array(TOT*3),sA=new Float32Array(TOT*3),bA=new Float32Array(TOT*4);for(let i=0;i<TOT;i++){bA[i*4]=1e6;bA[i*4+1]=.5+rnd(i,9)*.5;bA[i*4+2]=1;bA[i*4+3]=0}
 const pt=(i,x,y,z,size,born=1e6,drift=0)=>{pA.set([x,y,z],i*3);sA.set([x,y,z],i*3);bA[i*4]=born;bA[i*4+2]=size;bA[i*4+3]=drift};
 for(let i=0;i<ALL;i++)pt(i,...sp[i],i>=CUM[4]&&i<CUM[5]?.85:.8+rnd(i,4)*.45,1e6,i>=CUM[4]&&i<CUM[5]?1:.35);for(let i=0;i<MAXS;i++)pt(ALL+i,...star(i),5.4);
 const LP=ALL+MAXS;lampP.forEach((l,i)=>pt(LP+i,l.at.x,l.at.y,l.at.z,1.9));const LK=LP+lampP.length;for(let i=0;i<22;i++){let x=0,z=0;for(let t=0;t<40;t++){x=(rnd(i*41+t,1)-.5)*78;z=8+(rnd(i*41+t,2)-.5)*54;if(H(x,z)<-1.2)break}pt(LK+i,x,.45,z,1.1,1e6,1.6)}
 const lg=keep(new T.BufferGeometry());for(const [k,a,n]of[['position',pA,3],['s',sA,3],['b',bA,4]])lg.setAttribute(k,new T.BufferAttribute(a,n));
 const lights=lay(new T.Points(lg,mat(`attribute vec3 s;attribute vec4 b;uniform float uT,uPx;varying float a;varying float k2;void main(){float k=clamp((uT-b.x)/3.4,0.,1.),e=k*k*(3.-2.*k);vec3 p=mix(s,position,e);p.y+=sin(e*3.14159)*min(16.,distance(s,position)*.16);float w=b.y*40.;p+=vec3(sin(uT*.35*b.y+w),sin(uT*.9*b.y+w*2.)*.35,cos(uT*.31*b.y+w))*b.w*(.3+.7*e);
  vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float on=step(b.x,uT),fl=smoothstep(0.,1.,k);a=on*(.80+.20*sin(uT*(2.+b.y*3.)+w))*mix(1.7,1.,fl);k2=b.z>4.?1.:0.;gl_PointSize=on*max(1.6,min(130.,b.z*mix(1.6,1.,fl)*uPx/-m.z));}`,
  `varying float a,k2;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float c=exp(-d*d*34.),h=pow(1.-d,2.6);vec3 w=mix(vec3(1.,.46,.13),vec3(.75,.85,1.),k2);gl_FragColor=vec4((w*h*.55+mix(vec3(1.,.80,.46),vec3(1.),k2)*c*3.4)*a,1.);${END}`,{uPx:{value:900}},{transparent:true,depthWrite:false,blending:T.AdditiveBlending})));lights.frustumCulled=false;lights.renderOrder=8;S.add(lights);
 /* as large in the small picture of the mirror as on the screen */lights.onBeforeRender=()=>{const t=ren.getRenderTarget();lights.material.uniforms.uPx.value=(t?t.height:ren.domElement.height)*1.9};

 /* the water: the valley upside down, broken by small waves */
 const mir=window.nkRFx.mirror(ren);own.push(mir);{const g=keep(new T.PlaneGeometry(370,360));g.rotateX(-Math.PI/2);g.translate(0,0,-55);const w=new T.Mesh(g,mat('varying vec3 p;varying vec4 s;uniform mat4 rfM;void main(){p=position;s=rfM*vec4(p,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',`varying vec3 p;varying vec4 s;uniform sampler2D rfT,uLm;uniform float uT;uniform vec3 uCam,fc;uniform vec2 fr;${NOISE}${SKY}
  void main(){vec3 v=p-uCam;float l=length(v);v/=l;vec2 q=p.xz,e=vec2(.12,0.);float f0=n2(q*.55+uT*.16)+n2(q*1.7-uT*.23)*.5,fx=n2((q+e.xy)*.55+uT*.16)+n2((q+e.xy)*1.7-uT*.23)*.5-f0,fz=n2((q+e.yx)*.55+uT*.16)+n2((q+e.yx)*1.7-uT*.23)*.5-f0;vec2 n=vec2(fx,fz)*(.45+.9*n2(q*.03+uT*.02));float k=1./(1.+l*.012);
   vec2 u=s.xy/s.w,d=n*vec2(.05,.20)*k;vec3 r=texture2D(rfT,u+d).rgb*.4+texture2D(rfT,u+d*1.8+vec2(0.,.004)).rgb*.3+texture2D(rfT,u+d*.4-vec2(0.,.005)).rgb*.3;float f=.05+.95*pow(1.-clamp(-v.y+n.x*.3,0.,1.),3.6);
   vec3 c=mix(mix(vec3(.004,.010,.016),vec3(.02,.03,.05),uD),r,min(1.,f*1.15+.12));c+=vec3(1.,.5,.17)*texture2D(uLm,(q-vec2(${CX}.,${CZ}.))/${AREA}.+.5).r*.035;gl_FragColor=vec4(mix(c,fc,smoothstep(fr.x,fr.y,l)),1.);${END}`,{rfT:mir.u.rfT,rfM:mir.u.rfM,fc:{value:S.fog.color},fr:{value:new T.Vector2(26,330)}}));w.frustumCulled=false;w.renderOrder=-1;S.add(w)}
 /* mist that lies on the lake and between the trees */
 for(let i=0;i<o.mist;i++){const g=keep(new T.PlaneGeometry(420,400));g.rotateX(-Math.PI/2);const m=new T.Mesh(g,mat('varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',`varying vec3 p;uniform float uT;uniform vec3 uCam,mc;${NOISE} void main(){vec2 w=p.xz*.021+vec2(${(i*3.7).toFixed(1)}+uT*.012,-uT*.008);float f=fb(w),l=distance(p,uCam);float a=smoothstep(.36,.78,f)*smoothstep(10.,46.,l)*smoothstep(260.,120.,l)*${[.34,.24,.16][i]};gl_FragColor=vec4(mc,a);${END}`,{mc:mc0(U)},{transparent:true,depthWrite:false,side:T.DoubleSide}));m.position.set(0,1.1+i*2.6,-50);m.frustumCulled=false;m.renderOrder=6+i;S.add(m)}
 function mc0(u){return u.mc||(u.mc={value:new T.Color()})}
 /* what the wet stones and windows mirror */
 {const s=new T.Scene(),k=new T.Mesh(skyG,sky.material);k.frustumCulled=false;s.add(k);const p=new T.PMREMGenerator(ren),t=ren.getRenderTarget();try{const e=p.fromScene(s,.03,.1,300);own.push(e);S.environment=e.texture}catch(e){}p.dispose();ren.setRenderTarget(t)}
 const postP=window.nkRFx.post(ren,q>0);if(postP)own.push(postP);
 RK.on=was;
 /* ---------- how far the valley is awake: lv[k] goes from 0 to 1 when place k wakes ---------- */
 const lv=new Float32Array(N),fogC=['#0a121c','#14243a','#6b5560'].map(lin),mc=['#141f2c','#25405e','#a87a62'].map(lin),tmp=new T.Color();let all=0,lastW=-1;
 const W={S,U,o,q,post:postP,lamp0,lampP,fx:0,
  /* lights 0..n-1 hang in their places; from: where new ones fly in from */
  light(n,from,t){for(let i=0;i<Math.min(ALL+MAXS,n);i++){if(bA[i*4]<1e5)continue;bA[i*4]=from?t+(i-W.n0)*.13:-99;if(from)sA.set(from,i*3);if(i<ALL&&sp[i][1]<9)glowAt(sp[i][0],sp[i][2],6.5,.34)}glowUp();lg.attributes.b.needsUpdate=lg.attributes.s.needsUpdate=true;W.n0=n},n0:0,
  wake(k,now,t=-99){const L=[];if(k===0||k===1)lampP.forEach((l,i)=>{if(l.p===k)L.push([LP+i,l,i])});L.forEach(([a,l,i],j)=>{bA[a*4]=now?t+j*.14:-99;if(now)sA.set([l.at.x,l.at.y-.3,l.at.z],a*3);dark(posts[i],true);glowAt(l.at.x,l.at.z,9,.9)});
   if(k===2||k===3||k===6)A[k].forEach(g=>{dark(g,true);glowAt(g.position.x+4,g.position.z+7,k===2?13:16,.55)});if(k===4)for(let i=0;i<22;i++)bA[(LK+i)*4]=now?t+i*.16:-99;if(k===5)glowAt(-20,2,17,.8);
   lg.attributes.b.needsUpdate=lg.attributes.s.needsUpdate=true;glowUp();W.goal[k]=1;if(!now)lv[k]=1},goal:new Float32Array(N),
  step(dt,share){let s=0;for(let k=0;k<N;k++){lv[k]+=(W.goal[k]-lv[k])*ez(k===7?.5:1.1,dt);s+=lv[k]}const w=cl(s/7*.75+share*.25),d=lv[7];U.uW.value=w;U.uD.value=d;
   S.fog.color.copy(fogC[0]).lerp(fogC[1],w).lerp(fogC[2],d);U.mc?.value.copy(mc[0]).lerp(mc[1],w).lerp(mc[2],d);hemi.intensity=mix(mix(.34,.62,w),.95,d);hemi.color.set('#7f9cc8').lerp(tmp.set('#e2b8a0'),d*.6).convertSRGBToLinear();moon.intensity=mix(mix(.42,.85,w),.35,d);sun.intensity=3*d;
   for(const k in PL)pl[PL[k]].intensity=lv[k]*[1.5,1.3,1.9,1.6,0,1.9,1.7][k]*(1-.45*d);if(leafM){const e=lv[5];leafM.emissive.setRGB(.055*e,.022*e,.005*e);leafM.color.setRGB(mix(.10,1.0,e),mix(.13,.56,e),mix(.17,.16,e))}
   if(sail){turn+=(W.goal[3]-turn)*ez(.5,dt);sail.rotation.z+=dt*.5*turn}},
  draw(cam,t){U.uT.value=t;U.uCam.value.setFromMatrixPosition(cam.matrixWorld);mir.draw(S,cam,0,1,o.mir+W.fx);
   if(postP)postP.render(S,cam,{q,dir:U.uD.value>.2?U.uS.value:null,ex:mix(1.5,.92,U.uD.value),sat:1.05,g:{sh:[.000,.005,.016],hi:[.014,.004,-.006],con:.26,vig:.7,bl:.5}});else{ren.setRenderTarget(null);ren.render(S,cam)}},
  dispose(){own.forEach(x=>x.dispose?.());S.traverse(m=>{if(m.isInstancedMesh)m.dispose?.()})}};
 return W}

/* ---------- the visit ---------- */
const css=`#nkG.vale>*:not(canvas):not(.vaH):not(.gToast):not(.stB){display:none!important}
.vaH{position:absolute;inset:0;z-index:5;pointer-events:none;color:#fff4de;font-family:inherit}.vaH button{pointer-events:auto;cursor:pointer;font-family:inherit}
.vaH .load{position:absolute;inset:0;display:grid;place-items:center;background:#070c14;font:700 22px/1.3 Philosopher,Georgia,serif;transition:opacity 1.4s;z-index:4}.vaH .load.off{opacity:0}
.vaH .vx{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(14px,env(safe-area-inset-top));min-height:46px;padding:8px 16px;border-radius:12px;border:1px solid #ffffff4d;background:#0a1018b3;color:#fff4de;font-weight:700;font-size:16px}
.vaH .nm{position:absolute;left:0;right:0;top:max(18px,env(safe-area-inset-top));text-align:center;text-shadow:0 2px 14px #000c}.vaH .nm b{display:flex;justify-content:center;gap:.28em;font:700 clamp(26px,4.6vw,46px)/1 Philosopher,Georgia,serif}.vaH .nm i{font-style:normal;min-width:.62em;border-bottom:2px solid #fff4de55;padding-bottom:4px;transition:color 1.6s,text-shadow 1.6s}.vaH .nm i.on{color:#ffd38a;border-color:#ffd38a88;text-shadow:0 0 22px #ff9a3acc}.vaH .nm small{display:block;margin-top:9px;font-size:15px;font-weight:600;opacity:.85}
.vaH .ft{position:absolute;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100% - 28px));text-align:center;text-shadow:0 2px 10px #000d;transition:opacity .7s}.vaH .ft p{margin:0 0 9px;font-size:18px;font-weight:700;line-height:1.35;text-wrap:balance}.vaH .ft small{display:block;margin:-3px 0 11px;font-size:15px;font-weight:600;opacity:.82}
.vaH .bar{height:6px;border-radius:4px;background:#ffffff2e;overflow:hidden;margin:0 auto 11px;width:min(340px,86%)}.vaH .bar u{display:block;height:100%;width:0;background:#ffb14d;border-radius:4px;transition:width 1.2s}
#nkG .vaH .go{min-height:56px;padding:12px 26px;border-radius:14px;border:0;background:#f09a3e;color:#1c0f04;font-size:19px;font-weight:800;text-shadow:none;box-shadow:0 6px 24px #0008}#nkG .vaH .go:hover{background:#ffb05a}.vaH button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.vaH.cine .ft,.vaH.cine .nm,.vaH.cine .vx,.vaH.ask .ft{opacity:0}.vaH.cine .ft *,.vaH.cine .vx,.vaH.ask .ft *{pointer-events:none!important}.vaH.cine.say .nm{opacity:1}.vaH .nm,.vaH .vx{transition:opacity .7s}
.vaH .cap{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);width:min(760px,calc(100% - 36px));text-align:center;font:700 clamp(23px,3.4vw,36px)/1.3 Philosopher,Georgia,serif;text-shadow:0 2px 20px #000,0 0 5px #000a;opacity:0;transition:opacity .8s;text-wrap:balance}.vaH .cap.on{opacity:1}.vaH .cap small{display:block;font:600 17px/1.4 inherit;font-family:system-ui,sans-serif;margin-top:8px;opacity:.9}
.vaH .skip{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));min-height:44px;padding:8px 16px;border-radius:12px;border:1px solid #ffffff4d;background:#0a1018b3;color:#fff4de;font-size:16px;font-weight:700}
.vaH .qp{pointer-events:auto;position:absolute;right:max(18px,env(safe-area-inset-right));top:50%;transform:translateY(-50%);width:min(440px,calc(100% - 28px));max-height:78%;overflow:auto;border-radius:18px;box-shadow:0 16px 50px #000a}#nkG .vaH .qp .gCard{width:auto;max-width:none;max-height:none;margin:0;animation:none}
@media(min-width:761px) and (min-aspect-ratio:1/1){.vaH .ft{left:max(24px,4vw);transform:none;text-align:left;width:min(440px,42%)}.vaH .bar{margin-left:0}}
@media(max-width:760px),(max-aspect-ratio:1/1){.vaH .qp{right:50%;top:auto;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(50%);max-height:58%}.vaH .nm{top:max(74px,calc(env(safe-area-inset-top) + 62px))}}
@media(max-height:480px){.vaH .cap{bottom:8%}.vaH .ft p{font-size:16px;margin-bottom:6px}.vaH .ft small{margin-bottom:6px}#nkG .vaH .go{min-height:46px;padding:8px 20px}.vaH .qp{max-height:94%}}
@media(prefers-reduced-motion:reduce){.vaH *{transition:none!important}}`;
const INTRO=[['Тук някога имаше долина с име.',0],['Когато и последният забрави как се казва, тя угасна.',1],['Всеки верен отговор пали светлинка в нея. Твоят и на всички останали.',2]];
const HOME={p:[-6.2,17.2,92.6],k:[4,10.2,-12],f:47},HERO=[-2.6,83.4];
async function open(o={}){if(R)return;const G=X.G(),r=R={G,snow0:window.nkLook?.U.snow.value||0,st:'load',t:0,h:null,yaw:0,pit:0,ly:0,lp:0,shot:null,n:0,s:0,lv:0,pend:0};
 if(!css0){css0=1;const s=document.createElement('style');s.textContent=css;document.head.append(s)}
 const h=r.h=document.createElement('div');h.className='vaH cine';h.innerHTML='<div class="load">Слизаш в кладенеца…</div>';G.root.append(h);G.root.classList.add('vale');G.busy={key:()=>{},esc:()=>end()};G.move=null;Object.keys(G.keys||{}).forEach(k=>G.keys[k]=0);window.nkSky?.eve?.(1);
 try{const touch=matchMedia('(pointer:coarse)').matches;r.w=await make(G.R,cl(o.q??Math.max(G.q||0,touch?1:0),0,3));if(R!==r){r.w.dispose();return}
  r.cam=new T.PerspectiveCamera(47,1,.3,900);const g=await X.hero?.();if(R!==r){r.w.dispose();return}
  const y=H(...HERO);if(g){g.o.position.set(HERO[0],y+.12,HERO[1]);g.o.rotation.set(0,Math.PI-.12,0);r.vis=g.o.visible;g.o.visible=true;g.o.traverse(m=>m.layers.enable(1));r.w.S.add(g.o);r.g=g;X.play(g,'idle',{fade:0})}
  const l=lantern();l.position.set(HERO[0]+1.05,y+.1,HERO[1]-.55);r.w.S.add(l);r.lan=l;r.w.lamp0.position.set(HERO[0]+1.05,y+1.1,HERO[1]-.55)}
 catch(e){console.error('vale',e);end();X.toast?.('Долината не се зареди. Опитай пак.');return}
 const v=mine();let t=r.stt=state();const from=Math.min(v.s|0,t.w);for(let k=0;k<from;k++)r.w.wake(k,false);
 r.w.light(Math.max(0,shown(t)-Math.min(12,t.who.find(x=>x.me)?.day||0)),null,0);
 h.innerHTML=`<div class="load">Слизаш в кладенеца…</div><button type="button" class="vx">✕ В селото</button><div class="nm"><b></b><small></small></div><div class="cap" role="status"></div><div class="ft"><p></p><small></small><div class="bar"><u></u></div><button type="button" class="go">🏮 Запали светлинка</button></div>`;
 h.querySelector('.vx').onclick=e=>{e.stopPropagation();end()};h.querySelector('.go').onclick=e=>{e.stopPropagation();ask()};look(r);r.shw=from;draw(from);r.st='run';home(true);G.busy={key:k=>{if(k==='enter'&&!r.film)ask()},esc:()=>r.film?r.film.skip():end()};
 setTimeout(()=>h.querySelector('.load')?.classList.add('off'),60);setTimeout(()=>h.querySelector('.load')?.remove(),1700);
 r.got=()=>{r.pend++};
 await film(r,!v.in,from,t.w)}
/* lights that hang in the valley now: no more than the places that are awake and the next one can hold */
const shown=t=>t.w>=N?t.n:Math.min(t.n,CUM[t.w]+t.need);
function lantern(){const g=new T.Group(),m=new T.MeshStandardMaterial({color:lin('#2c2622'),roughness:.6,metalness:.5}),a=(ge,ma,y)=>{const o=new T.Mesh(ge,ma);o.position.y=y;g.add(o)};a(new T.CylinderGeometry(.17,.2,.06,8),m,.03);a(new T.CylinderGeometry(.13,.15,.32,8,1,true),new T.MeshBasicMaterial({color:lin('#ffb45a').multiplyScalar(3.2)}),.22);a(new T.ConeGeometry(.21,.17,8),m,.46);for(let i=0;i<4;i++){const b=new T.Mesh(new T.BoxGeometry(.02,.34,.02),m);b.position.set(Math.cos(i*1.571)*.16,.22,Math.sin(i*1.571)*.16);g.add(b)}const t=new T.Mesh(new T.TorusGeometry(.1,.014,5,14),m);t.position.y=.62;g.add(t);return g}
/* the words on the screen */
function draw(w=r0().shw){const r=R;if(!r)return;const t=r.stt,h=r.h,L=letters(w);h.querySelector('.nm b').innerHTML=L.map(c=>`<i class="${c?'on':''}">${c||'&nbsp;'}</i>`).join('');h.querySelector('.nm b').setAttribute('aria-label',w>=N?WORD:`Открити букви: ${w} от ${N}`);h.querySelector('.nm small').textContent=w>=N?'Това е името ѝ: стара българска дума за светлина.':w?'Името на долината се връща буква по буква':'Долината без име';
 h.querySelector('.ft p').textContent=status(t);const d=t.who.filter(x=>x.day).sort((a,b)=>b.day-a.day);h.querySelector('.ft small').textContent=d.length?'Днес светлинки запалиха: '+d.slice(0,5).map(x=>`${x.n} ${x.day}`).join(', ')+(d.length>5?` и още ${d.length-5}`:''):'Днес още никой не е палил. Първата светлинка може да е твоя.';
 h.querySelector('.bar').style.display=t.w>=N?'none':'';h.querySelector('.bar u').style.width=(t.need?t.have/t.need*100:100)+'%'}
const r0=()=>R||{shw:0};
/* ---------- short films: the first visit, and each place that wakes ---------- */
const go=(r,p,k,f,sec)=>{r.shot={a:r.now?{p:[...r.now.p],k:[...r.now.k],f:r.now.f}:{p,k,f},b:{p,k,f},t:0,sec}};
const home=now=>{const r=R;if(now)r.now={p:[...HOME.p],k:[...HOME.k],f:HOME.f};r.shot=null;r.back=!now};
function film(r,intro,from,to){const h=r.h,cap=h.querySelector('.cap');let off=0;const sk=document.createElement('button');sk.type='button';sk.className='skip';sk.textContent='Прескочи ›';
 return new Promise(done=>{const wait=ms=>new Promise(ok=>{const q=performance.now()+ms,t=setInterval(()=>{if(off||R!==r||performance.now()>=q){clearInterval(t);ok()}},50)}),say=(a,b)=>{cap.innerHTML=a?`${a}${b?`<small>${b}</small>`:''}`:cap.innerHTML;cap.classList.toggle('on',!!a)};
  r.film={skip(){off=1}};sk.onclick=e=>{e.stopPropagation();off=1};
  (async()=>{const v=mine();if(intro||to>from)h.append(sk);
   if(intro){go(r,[-30,11,52],[10,6,-40],54,.01);r.now=null;await wait(900);go(r,[-14,9.5,46],[14,8,-50],50,15);for(const [t]of INTRO){if(off)break;say(t);await wait(4300);say('');await wait(700)}v.in=1;X.save();if(R!==r)return}
   for(let k=from;k<to;k++){if(R!==r)return;const p=PLACES[k],last=k===to-1;if(!off){if(p.cam){const [a,b,f]=p.cam;go(r,a,b,f,last?3.2:2.2);await wait(last?2900:1900)}else{go(r,[-6,24,72],[4,16,-60],52,4);await wait(3200)}}
    if(R!==r)return;r.w.wake(k,!off,r.t);snd(k===6?'bell':'name');if(k===6)snd('chime');if(k===7)snd('win');r.shw=k+1;h.classList.add('say');draw(k+1);v.s=k+1;X.save();if(!off){say(p.w,`Върна се буква „${WORD[p.l]}“`);await wait(k===7?6500:last?4200:3000);say('');await wait(500)}h.classList.remove('say')}
   if(R!==r)return;if(to>from){v.s=Math.max(v.s|0,to);X.save();if(total()>0){const n=to-from,fin=to>=N;X.gain(15*n,30*n+(fin?120:0));if(fin)X.chest?.();X.toast(fin?`🌅 <b>${WORD[0]+WORD.slice(1).toLowerCase()}</b> е будна! Ти помогна: +${30*n+120} 🪙 и сандък в селото.`:`Ти помогна да светне: +${30*n} 🪙`,4500)}}
   sk.remove();say('');r.film=null;home();h.classList.remove('cine');draw(to);/* today's own lights fly to their places before the player's eyes */fly(r);done()})()})}
function fly(r){const t=r.stt=state(),n=shown(t),y=H(...HERO);if(n>r.w.n0){r.w.light(n,[HERO[0]+1.05,y+.5,HERO[1]-.55],r.t+.2);snd('chime')}draw()}

/* ---------- lighting it: a few questions with the valley in view ---------- */
const ROUND=5;
function ask(){const r=R;if(!r||r.q||r.film)return;const list=X.mix(X.questions()).slice(0,ROUND);if(!list.length)return X.toast('Първо научи един урок. После ела да запалиш светлинка!');
 const p=r.q=document.createElement('div');p.className='qp';for(const k of['pointerdown','pointermove','wheel'])p.addEventListener(k,e=>e.stopPropagation());r.h.append(p);r.h.classList.add('ask');let i=0,ok=0;const again=new Set();
 const shut=()=>{X.hush?.();p.remove();r.q=null;r.h.classList.remove('ask');r.G.busy={key:k=>{if(k==='enter'&&!r.film)ask()},esc:()=>r.film?r.film.skip():end()};wakes(r)};
 const show=()=>{const q=list[i];p.innerHTML=`<div class="gCard" style="--c:#a85a1c"><div class="kk"><span>🏮 Светлинка ${i+1} от ${list.length}</span></div><div class="qW"></div><div class="nx"></div></div>`;p.scrollTop=0;
  const c=X.qCard(q,p.querySelector('.qW'),good=>{try{X.mark(q,good)}catch(e){console.warn(e)}if(good){ok++;fly(r)}else{X.snd('no');X.teach?.(q,p.querySelector('.qW'));if(!again.has(q)){again.add(q);list.push(Object.assign({},q,{again:1}))}}
   const nx=p.querySelector('.nx'),lastQ=i>=list.length-1;nx.innerHTML=`<button type="button" class="gB">${lastQ?'Виж долината ›':'Напред ›'}</button>`;const f=()=>{i++;lastQ?shut():show()};nx.querySelector('button').onclick=e=>{e.stopPropagation();f()};nx.querySelector('button').focus({preventScroll:true});nx.scrollIntoView?.({block:'nearest'});r.G.busy={key:k=>{if(k==='enter')f()},esc:shut}},'#a85a1c');
  r.G.busy={key:k=>c?.key?.(k),esc:shut}};show()}
/* a place that woke while the player is here, by their own answer or a friend's */
function wakes(r){if(R!==r||r.film||r.q)return;r.stt=state();const a=mine().s|0;if(r.stt.w>a){r.h.classList.add('cine');film(r,false,a,r.stt.w)}else fly(r)}

/* ---------- the camera ---------- */
function look(r){const el=r.G.R.domElement,on=[],L=(t,n,f)=>{t.addEventListener(n,f);on.push(()=>t.removeEventListener(n,f))};let p=null;L(el,'pointerdown',e=>{p={id:e.pointerId,x:e.clientX,y:e.clientY}});L(window,'pointermove',e=>{if(!p||e.pointerId!==p.id||r.film)return;r.ly=cl(r.ly+(e.clientX-p.x)*.0016,-.42,.42);r.lp=cl(r.lp+(e.clientY-p.y)*.0012,-.12,.16);p.x=e.clientX;p.y=e.clientY});for(const n of['pointerup','pointercancel'])L(window,n,e=>{if(p?.id===e.pointerId)p=null});r.un=()=>on.forEach(f=>f())}
const q3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
function view(r,dt){const c=r.cam,el=r.G.R.domElement,as=el.clientWidth/Math.max(1,el.clientHeight),up=as<1;let n;
 if(r.shot){const s=r.shot;s.t+=dt;const k=ss(0,1,s.t/s.sec);n={p:q3(s.a.p,s.b.p,k),k:q3(s.a.k,s.b.k,k),f:mix(s.a.f,s.b.f,k)};const e=Math.max(0,s.t-s.sec);n.p[0]+=Math.sin(e*.08)*1.6;r.now=n}
 else{const H0=up?{p:[-4.6,18,94.5],k:[2,8,-14],f:HOME.f}:HOME;if(!r.now||!r.back)n=H0;else{const k=ez(1.6,dt);n={p:q3(r.now.p,H0.p,k),k:q3(r.now.k,H0.k,k),f:mix(r.now.f,H0.f,k)};if(Math.hypot(n.p[0]-H0.p[0],n.p[1]-H0.p[1],n.p[2]-H0.p[2])<.05)r.back=0}r.now=n}
 r.yaw+=((r.shot?0:r.ly)-r.yaw)*ez(6,dt);r.pit+=((r.shot?0:r.lp)-r.pit)*ez(6,dt);
 c.position.set(n.p[0]+Math.sin(r.t*.13)*.25,n.p[1]+Math.sin(r.t*.21)*.12,n.p[2]);const g=H(c.position.x,c.position.z)+1.2;if(c.position.y<g)c.position.y=g;c.lookAt(n.k[0],n.k[1],n.k[2]);c.rotateOnWorldAxis(UP(),r.yaw);c.rotateX(r.pit);const f=up?Math.min(76,n.f*1.42):n.f;
 /* with a question open the valley moves to the free side of the screen */
 r.sh=(r.sh||0)+((r.q?1:0)-(r.sh||0))*ez(3,dt);const w=el.clientWidth,h=el.clientHeight;if(r.sh>.004){const sm=up||w<760;c.setViewOffset(w,h,sm?0:w*.17*r.sh,sm?h*.22*r.sh:0,w,h)}else if(c.view)c.clearViewOffset();c.aspect=as;c.fov=f;c.updateProjectionMatrix();c.updateMatrixWorld()}
let UPV=null;const UP=()=>UPV||(UPV=V3(0,1,0));
/* late frames mean fewer pixels */
function pace(r,rdt){if(!r.w.post||rdt>.3||r.fix)return;const c=r.G.R.domElement;if(!r.k0||r.px!==c.width*c.height){r.px=c.width*c.height;r.k0=Math.min(1,Math.sqrt(2.6e6/Math.max(1,r.px)));r.w.post.k=r.k0*[1,.86,.74,.62,.52][r.lv]}r.n++;r.s+=rdt;if(r.s<1.5)return;const ms=r.s/r.n*1000;r.n=r.s=0;if(r.t<3)return;if(ms>24&&r.lv<4)r.lv++;else if(ms<17.6&&r.lv&&!r.upd){r.lv--;r.upd=1}else return;r.w.post.k=r.k0*[1,.86,.74,.62,.52][r.lv];r.w.fx=r.lv>1?1:0}
function frame(rdt){const r=R;if(!r)return;if(r.st!=='run'){r.G.R.setRenderTarget(null);r.G.R.clear();return}const dt=Math.min(.05,rdt);r.t+=dt;pace(r,rdt);if((r.poll=(r.poll||0)+dt)>5){r.poll=0;if(!r.film&&!r.q){const a=r.stt.n;r.stt=state();if(r.stt.n!==a||r.stt.w>(mine().s|0))wakes(r)}}
 r.w.step(dt,cl(r.w.n0/ALL));view(r,dt);r.g?.mx?.update(dt);r.w.lamp0.intensity=1.5+Math.sin(r.t*7)*.08+Math.sin(r.t*17)*.05;
 const U=window.nkLook?.U;if(U){if(U.t)U.t.value=r.t;U.cam?.value?.copy?.(r.cam.position);if(U.cut)U.cut.value=0;/* no snow in the valley, also when the village is white */U.snow.value=0}r.w.draw(r.cam,r.t)}
function end(){const r=R;if(!r)return;R=null;if(window.nkLook)window.nkLook.U.snow.value=r.snow0;r.un?.();r.h?.remove();r.G.root.classList.remove('vale');r.G.busy=null;window.nkSky?.eve?.(0);X.hush?.();try{if(r.g){r.w?.S.remove(r.g.o)}r.lan?.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});r.w?.dispose()}catch(e){console.error(e)}r.G.R.setRenderTarget(null);scan=6;ask0=0;X.hud?.()}
window.nkVale={init(t,x){T=t;X=x;window.nkRFx?.init(t);return this},add,tick,open,frame,end,on:()=>!!R,word,line,goal,state,_:{count,PLACES,CUM,ALL,N,H,letters,status,r:()=>R,make,spots}};
})();
