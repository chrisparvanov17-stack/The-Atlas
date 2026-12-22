/* The Million Table: a 3D quiz hall in Kris's Atlas.
   Heroes walk into a round hall, sit at the table (up to 4), and take turns
   climbing a 15-step points ladder to 1,000,000 with the Atlas's own questions.
   Online through the shared room: presence shows who is in the hall,
   topic 'kt' carries the game. The player who presses Start hosts it. */
(()=>{
'use strict';
const LAD=[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000];
const SAFE=[4,9];
const fmt=n=>Number(n||0).toLocaleString('en-US');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=4.1,SEATS=[-1.75,-.6,.6,1.75].map(a=>({a,x:Math.sin(a)*R,z:Math.cos(a)*R})),SAGE={a:Math.PI,x:0,z:-R-.35};
const HELP=[['owl','🦉','Owl\'s hint','Two wrong answers vanish'],['ask','🗳️','Ask the table','The others vote'],['swap','🔄','New question','Swap this question once']];
let K=null,room=null,me='',offRoom=[];
const SAY={ask:['Answer me this, little hero…','Think carefully now…','Let us see what you really know.','This riddle has fooled kings!','Hmm… are you brave enough?'],
 right:['Argh! Well answered!','Ouch! Your knowledge burns!','Lucky… or truly wise?','You hit me with wisdom!'],
 wrong:['Ha ha! Wrong!','My riddle wins this time!','Study harder, hero!','Hee hee… not quite!'],
 owl:'An owl whispers to you? Hmph!',ask2:'Asking your friends? Clever…',swap:'Running from my riddle? Fine, another one!',walk:'You flee with your points? Wise… maybe.',
 win:'No… you are wiser than me! I am beaten!',lose:'Come back when you know more!'};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const topicList=()=>{try{return (window.atlasTopics?.()||[]).filter(t=>typeof t==='string')}catch(_){return []}};
const NG=()=>window.nkGame;
const keep=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const myName=()=>String(window.atlasMe?.n||window.nkApi?.prof?.()?.n||'Player').slice(0,20);
const myHero=()=>keep('kt.hero')||window.nkApi?.S?.()?.g2?.hero||'mage';
const safeAt=k=>k>=10?LAD[9]:k>=5?LAD[4]:0;
const wonAt=k=>k?LAD[k-1]:0;

/* ---------- sound ---------- */
let AC=null;
function beep(f,d=.15,type='sine',v=.08,at=0){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(_){}}
const sRight=()=>{beep(660,.14);beep(880,.16,'sine',.08,.12);beep(1320,.3,'sine',.07,.26)};
const sWrong=()=>{beep(220,.25,'sawtooth',.05);beep(150,.4,'sawtooth',.05,.2)};
const sTick=()=>beep(520,.06,'square',.03);

/* ---------- css ---------- */
const CSS=`#ktB{position:fixed;inset:0;z-index:10040;background:#0d0a1a;color:#fff;font:15px/1.35 system-ui,-apple-system,sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none}
#ktB canvas{display:block;width:100%;height:100%;touch-action:none}
#ktB button{font:inherit;cursor:pointer;border:0;border-radius:12px}
#ktB .kTop{position:absolute;left:12px;right:12px;top:10px;display:flex;gap:10px;align-items:center;pointer-events:none}
#ktB .kTop>*{pointer-events:auto}
#ktB .kX{background:#ffffff1f;color:#fff;width:40px;height:40px;font-size:18px}
#ktB .kTitle{font-weight:800;font-size:18px;letter-spacing:.3px;text-shadow:0 2px 8px #000;flex:1}
#ktB .kTitle small{display:block;font-weight:600;font-size:12px;opacity:.75}
#ktB .kLad{position:absolute;right:12px;top:62px;width:178px;background:#140f2bd9;border:1px solid #ffd76a44;border-radius:14px;padding:8px 6px;list-style:none;margin:0;font-size:13px;backdrop-filter:blur(4px)}
#ktB .kLad li{display:flex;justify-content:space-between;padding:2px 8px;border-radius:8px;color:#cfc6ff}
#ktB .kLad li.sf{color:#ffe08a;font-weight:700}
#ktB .kLad li.dn{color:#8fe3a8}
#ktB .kLad li.on{background:linear-gradient(90deg,#ffb92e,#ff8a3d);color:#1a1030;font-weight:800}
#ktB .kLad .who{display:block;text-align:center;font-size:12px;color:#ffe08a;padding-bottom:4px;font-weight:700}
#ktB .kPanel{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);width:min(640px,calc(100% - 24px));background:#160f30e8;border:1px solid #ffd76a55;border-radius:18px;padding:14px 16px;box-shadow:0 10px 40px #0009;backdrop-filter:blur(6px)}
#ktB .kPanel h3{margin:0 0 6px;font-size:17px}
#ktB .kPanel p{margin:4px 0;opacity:.9}
#ktB .kSeats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}
#ktB .kSeats div{background:#ffffff12;border-radius:10px;padding:6px;text-align:center;font-size:13px;min-height:44px}
#ktB .kSeats div.f{background:#3b2c7a;border:1px solid #9d8cff}
#ktB .kBig{background:linear-gradient(180deg,#ffcf4a,#ff9c2e);color:#241333;font-weight:800;padding:11px 18px;font-size:16px;box-shadow:0 4px 0 #b4621a}
#ktB .kBig:disabled{filter:grayscale(1);opacity:.5;cursor:default}
#ktB .kGhost{background:#ffffff1c;color:#fff;padding:9px 14px}
#ktB .kRow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}
#ktB .kQ{font-size:18px;font-weight:700;margin:4px 0 10px}
#ktB .kAns{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#ktB .kAns button{background:#2c2160;color:#fff;padding:11px 12px;text-align:left;border:1px solid #6e5ed6;min-height:46px}
#ktB .kAns button b{color:#ffcf4a;margin-right:6px}
#ktB .kAns button:not(:disabled):hover{background:#3d2f86}
#ktB .kAns button.gone{visibility:hidden}
#ktB .kAns button.pk{background:#c98a14;border-color:#ffd76a}
#ktB .kAns button.ok{background:#1f8a4c;border-color:#7dffb0}
#ktB .kAns button.no{background:#a12c3c;border-color:#ff9aa8}
#ktB .kAns button:disabled{cursor:default}
#ktB .kAns i{float:right;font-style:normal;font-size:12px;opacity:.85}
#ktB .kHelp{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
#ktB .kHelp button{background:#ffffff18;color:#fff;padding:7px 10px;font-size:13px}
#ktB .kHelp button:disabled{opacity:.35;cursor:default}
#ktB .kFact{background:#ffffff12;border-left:3px solid #ffcf4a;padding:8px 10px;border-radius:8px;margin-top:8px;font-size:14px}
#ktB .kTurn{font-size:13px;color:#ffe08a;font-weight:700;display:flex;justify-content:space-between}
#ktB .kHint{position:absolute;left:50%;top:64px;transform:translateX(-50%);background:#000a;padding:7px 14px;border-radius:20px;font-size:14px;pointer-events:none;white-space:nowrap}
#ktB .kSit{position:absolute;left:50%;top:112px;transform:translateX(-50%)}
#ktB .kHero{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px}
#ktB .kHero button{background:#ffffff14;color:#fff;padding:5px 8px;font-size:13px}
#ktB .kHero button.on{background:#5b46d6}
#ktB .kRes{list-style:none;padding:0;margin:6px 0}
#ktB .kRes li{display:flex;justify-content:space-between;padding:5px 8px;border-radius:8px;background:#ffffff10;margin:3px 0}
#ktB .kRes li:first-child{background:#ffcf4a33;font-weight:800}
#ktB .kSay{position:absolute;left:50%;top:58px;transform:translateX(-50%);max-width:min(460px,70%);background:#2a0f3df0;border:1px solid #b06bff;color:#f3e6ff;padding:8px 14px;border-radius:16px;font-weight:700;font-size:15px;text-align:center;box-shadow:0 6px 20px #0008;pointer-events:none;transition:opacity .3s}
#ktB .kSay:before{content:'🧙 The Riddle Sage';display:block;font-size:11px;color:#c99aff;font-weight:800;letter-spacing:.4px}
#ktB .kSel{background:#2c2160;color:#fff;border:1px solid #6e5ed6;border-radius:10px;padding:7px 8px;font:inherit;max-width:100%}
#ktB .kPic{display:flex;justify-content:center;margin:-4px 0 8px}#ktB .kPic img{max-height:96px;max-width:160px;width:auto;height:96px;border-radius:6px;box-shadow:0 2px 8px #0007}
#ktB .kLoad{position:absolute;inset:0;display:grid;place-items:center;font-size:18px;background:#0d0a1a}
@media (max-width:700px){#ktB .kLad{top:auto;bottom:auto;top:56px;right:6px;width:118px;font-size:11px;padding:4px}
 #ktB .kLad li{padding:1px 5px}#ktB .kPanel{bottom:6px;padding:10px;width:calc(100% - 12px)}#ktB .kQ{font-size:16px}
 #ktB .kAns{grid-template-columns:1fr}#ktB .kAns button{min-height:40px;padding:8px 10px}#ktB .kTitle{font-size:15px}}`;

/* ---------- 3D hall ---------- */
function sprite(T,txt,col='#fff',sub=''){const cv=document.createElement('canvas');cv.width=512;cv.height=sub?150:100;const x=cv.getContext('2d');x.font='800 48px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
 const w=Math.min(500,x.measureText(txt).width+56);x.fillStyle='rgba(16,10,40,.78)';x.beginPath();x.roundRect?x.roundRect((512-w)/2,4,w,88,40):x.rect((512-w)/2,4,w,88);x.fill();x.fillStyle=col;x.fillText(txt,256,50,480);
 if(sub){x.font='700 34px system-ui,sans-serif';x.fillStyle='#ffe08a';x.fillText(sub,256,124,480)}
 const t=new T.CanvasTexture(cv);const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(2.6,2.6*cv.height/512,1);s.renderOrder=9;return s}
function stoneTex(T,w,h,base,line,rows,cols,seed=1){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');let r=seed;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
 x.fillStyle=base;x.fillRect(0,0,w,h);const bh=h/rows,bw=w/cols;for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){const ox=(j%2?bw/2:0)+i*bw;const l=Math.floor(rnd()*22)-11;x.fillStyle=`hsl(255,10%,${24+l*.6}%)`;x.fillRect(ox+3,j*bh+3,bw-6,bh-6);
  if(rnd()<.25){x.strokeStyle='#0005';x.lineWidth=2;x.beginPath();const sx=ox+rnd()*bw,sy=j*bh+rnd()*bh;x.moveTo(sx,sy);x.lineTo(sx+rnd()*30-15,sy+rnd()*30-15);x.lineTo(sx+rnd()*40-20,sy+rnd()*40-20);x.stroke()}
  if(rnd()<.12){x.fillStyle='#3d5a3a66';x.beginPath();x.arc(ox+rnd()*bw,j*bh+bh-6,8+rnd()*12,0,7);x.fill()}}
 x.strokeStyle=line;x.lineWidth=5;for(let j=0;j<=rows;j++){x.beginPath();x.moveTo(0,j*bh);x.lineTo(w,j*bh);x.stroke()}
 const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function runeTex(T){const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');x.clearRect(0,0,N,N);
 x.strokeStyle='#ffcf6a';x.lineWidth=6;x.beginPath();x.arc(N/2,N/2,240,0,7);x.stroke();x.lineWidth=3;x.beginPath();x.arc(N/2,N/2,214,0,7);x.stroke();
 x.font='bold 34px serif';x.fillStyle='#ffcf6a';x.textAlign='center';x.textBaseline='middle';const R='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';for(let i=0;i<24;i++){const a=i/24*Math.PI*2;x.save();x.translate(N/2+Math.sin(a)*227,N/2-Math.cos(a)*227);x.rotate(a);x.fillText(R[i],0,0);x.restore()}
 for(let i=0;i<15;i++){const a=i/15*Math.PI*2;x.fillStyle=i===14?'#ffe9a8':'#ffcf6a';x.beginPath();x.arc(N/2+Math.sin(a)*150,N/2-Math.cos(a)*150,i===14?10:6,0,7);x.fill()}
 x.lineWidth=3;x.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2;x[i?'lineTo':'moveTo'](N/2+Math.sin(a)*190,N/2-Math.cos(a)*190)}x.closePath();x.stroke();return new T.CanvasTexture(cv)}
function woodTex(T){const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');x.fillStyle='#4a2a15';x.fillRect(0,0,256,256);
 for(let r=4;r<128;r+=5){x.strokeStyle=r%15?'#57331b':'#3a200f';x.lineWidth=2;x.beginPath();x.arc(128,128,r+Math.sin(r)*1.5,0,7);x.stroke()}return new T.CanvasTexture(cv)}
function buildHall(T,scene){
 const g=new T.Group();scene.add(g);
 scene.background=new T.Color('#07060c');scene.fog=new T.Fog('#07060c',12,30);
 scene.add(new T.HemisphereLight('#8f86b8','#1a120a',.42));
 const key=new T.DirectionalLight('#ffe2b8',.35);key.position.set(4,14,10);scene.add(key);
 const tl=new T.PointLight('#ffc46a',1.25,15,1.6);tl.position.set(0,5.4,0);scene.add(tl);
 const sl=new T.PointLight('#a35cff',1.1,9,2);sl.position.set(SAGE.x,3.2,SAGE.z-.6);scene.add(sl);
 const ft=stoneTex(T,512,512,'#141218','#0b0a0e',8,6,3);ft.repeat.set(5,5);
 const floor=new T.Mesh(new T.CircleGeometry(15,64),new T.MeshLambertMaterial({map:ft}));floor.rotation.x=-Math.PI/2;floor.name='floor';g.add(floor);
 const rune=new T.Mesh(new T.CircleGeometry(6.2,64),new T.MeshBasicMaterial({map:runeTex(T),transparent:true,opacity:.55,depthWrite:false}));rune.rotation.x=-Math.PI/2;rune.position.y=.02;g.add(rune);
 const wt=stoneTex(T,512,256,'#18161d','#0c0b10',6,5,7);wt.repeat.set(8,2);
 const wall=new T.Mesh(new T.CylinderGeometry(15,15,10,48,1,true),new T.MeshLambertMaterial({map:wt,side:T.BackSide}));wall.position.y=5;g.add(wall);
 const ceil=new T.Mesh(new T.CircleGeometry(15,48),new T.MeshBasicMaterial({color:'#050407'}));ceil.rotation.x=Math.PI/2;ceil.position.y=10;g.add(ceil);
 const stoneM=new T.MeshLambertMaterial({color:'#2e2a36'}),ironM=new T.MeshStandardMaterial({color:'#3a3a42',metalness:.8,roughness:.45}),goldM=new T.MeshStandardMaterial({color:'#d9a63a',metalness:.7,roughness:.35,emissive:'#3a2400',emissiveIntensity:.4});
 const flames=[];
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.31;if(Math.abs(Math.sin(a/2))<.1)continue;const px=Math.sin(a),pz=Math.cos(a);
  const p=new T.Mesh(new T.BoxGeometry(1.2,10,1.2),stoneM);p.position.set(px*14,5,pz*14);p.rotation.y=a;g.add(p);
  const cap=new T.Mesh(new T.BoxGeometry(1.5,.4,1.5),stoneM);cap.position.set(px*14,.2,pz*14);cap.rotation.y=a;g.add(cap);
  const br=new T.Mesh(new T.CylinderGeometry(.06,.06,.7,6),ironM);br.rotation.x=Math.PI/2;br.position.set(px*13.15,3.1,pz*13.15);br.rotation.z=0;br.lookAt(0,3.1,0);g.add(br);
  const cup=new T.Mesh(new T.CylinderGeometry(.26,.12,.32,8),ironM);cup.position.set(px*12.85,3.25,pz*12.85);g.add(cup);
  const fl=new T.Mesh(new T.ConeGeometry(.2,.6,8),new T.MeshBasicMaterial({color:i%3?'#ff9a2e':'#7cf0ff'}));fl.position.set(cup.position.x,3.7,cup.position.z);g.add(fl);flames.push(fl)
  /* hanging chains */
  for(let k=0;k<6;k++){const ln=new T.Mesh(new T.TorusGeometry(.09,.025,4,8),ironM);ln.position.set(px*13.3+(k%2?.0:.0),8.6-k*.22,pz*13.3);ln.rotation.y=k%2?Math.PI/2:0;ln.lookAt(0,ln.position.y,0);if(k%2)ln.rotateY(Math.PI/2);g.add(ln)}}
 [[-1,1],[1,-1],[1,1]].forEach(([sx,sz])=>{const l=new T.PointLight('#ff8a2e',.55,12,2);l.position.set(sx*8.5,3.6,sz*8.5);scene.add(l)});
 /* iron bars on two cells */
 [2.2,-2.2].forEach(a=>{for(let k=-3;k<=3;k++){const bar=new T.Mesh(new T.CylinderGeometry(.05,.05,4.2,6),ironM);const ang=a+k*.035;bar.position.set(Math.sin(ang)*14.85,2.1,Math.cos(ang)*14.85);g.add(bar)}
  const dk=new T.Mesh(new T.PlaneGeometry(2.2,4),new T.MeshBasicMaterial({color:'#020203'}));dk.position.set(Math.sin(a)*14.92,2,Math.cos(a)*14.92);dk.lookAt(0,2,0);g.add(dk)});
 /* skulls and bones near the walls */
 const boneM=new T.MeshLambertMaterial({color:'#d8d0b8'});for(let i=0;i<9;i++){const a=i*.7+.2,r=12.2+(i%3)*.4;const sk=new T.Mesh(new T.SphereGeometry(.22,10,8),boneM);sk.position.set(Math.sin(a)*r,.2,Math.cos(a)*r);g.add(sk);
  const bn=new T.Mesh(new T.CylinderGeometry(.04,.04,.7,5),boneM);bn.position.set(Math.sin(a+.05)*r,.06,Math.cos(a+.05)*r);bn.rotation.z=Math.PI/2;bn.rotation.y=a;g.add(bn)}
 /* doorway */
 const door=new T.Mesh(new T.PlaneGeometry(3.4,5.2),new T.MeshBasicMaterial({color:'#2a1a0c'}));door.position.set(0,2.6,14.9);door.rotation.y=Math.PI;g.add(door);
 const dl=new T.Mesh(new T.PlaneGeometry(3,4.8),new T.MeshBasicMaterial({color:'#ffb055',transparent:true,opacity:.35}));dl.position.set(0,2.5,14.85);dl.rotation.y=Math.PI;g.add(dl);
 const arch=new T.Mesh(new T.TorusGeometry(1.75,.28,8,24,Math.PI),stoneM);arch.position.set(0,5.1,14.8);g.add(arch);
 /* the table: dark wood with iron rim */
 const top=new T.Mesh(new T.CylinderGeometry(2.6,2.6,.22,48),new T.MeshStandardMaterial({map:woodTex(T),roughness:.7}));top.position.y=1.05;g.add(top);
 const rim=new T.Mesh(new T.TorusGeometry(2.6,.08,8,64),goldM);rim.rotation.x=Math.PI/2;rim.position.y=1.16;g.add(rim);
 const leg=new T.Mesh(new T.CylinderGeometry(.35,.8,1,16),stoneM);leg.position.y=.5;g.add(leg);
 const disc=new T.Mesh(new T.CircleGeometry(1.2,48),new T.MeshBasicMaterial({map:runeTex(T),transparent:true,opacity:.5,depthWrite:false}));disc.rotation.x=-Math.PI/2;disc.position.y=1.17;g.add(disc);
 /* candles on the table */
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.3;const c=new T.Mesh(new T.CylinderGeometry(.07,.07,.32,8),new T.MeshLambertMaterial({color:'#eee3c8'}));c.position.set(Math.sin(a)*1.9,1.32,Math.cos(a)*1.9);g.add(c);
  const f=new T.Mesh(new T.ConeGeometry(.05,.16,6),new T.MeshBasicMaterial({color:'#ffcc55'}));f.position.set(c.position.x,1.56,c.position.z);g.add(f);flames.push(f)}
 /* iron chandelier */
 const ch=new T.Mesh(new T.TorusGeometry(1.6,.07,6,32),ironM);ch.rotation.x=Math.PI/2;ch.position.y=6.6;g.add(ch);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const f=new T.Mesh(new T.ConeGeometry(.08,.25,6),new T.MeshBasicMaterial({color:'#ffcc55'}));f.position.set(Math.sin(a)*1.6,6.8,Math.cos(a)*1.6);g.add(f);flames.push(f)}
 const rope=new T.Mesh(new T.CylinderGeometry(.03,.03,3.4,5),ironM);rope.position.y=8.3;g.add(rope);
 /* the Sage's throne */
 const th=new T.Group();th.position.set(SAGE.x,0,SAGE.z-.35);g.add(th);
 const dais=new T.Mesh(new T.CylinderGeometry(1.3,1.45,.3,8),stoneM);dais.position.y=.15;th.add(dais);
 const ts=new T.Mesh(new T.BoxGeometry(1.4,.2,1.2),new T.MeshStandardMaterial({color:'#3d1650',roughness:.6}));ts.position.y=.88;th.add(ts);
 const tb=new T.Mesh(new T.BoxGeometry(1.6,3.4,.25),stoneM);tb.position.set(0,2.2,-.6);th.add(tb);
 [-1,1].forEach(sx=>{const sp=new T.Mesh(new T.ConeGeometry(.16,.7,4),goldM);sp.position.set(sx*.65,4.2,-.6);th.add(sp);const ar=new T.Mesh(new T.BoxGeometry(.2,.5,1.1),stoneM);ar.position.set(sx*.75,1.2,0);th.add(ar)});
 const eye=new T.Mesh(new T.CircleGeometry(.35,24),new T.MeshBasicMaterial({color:'#b06bff'}));eye.position.set(0,3.4,-.46);th.add(eye);
 /* chairs */
 const chairM=new T.MeshStandardMaterial({color:'#5a1730',roughness:.7}),chairW=new T.MeshStandardMaterial({color:'#3a2010',roughness:.8});
 const chairs=SEATS.map((s,i)=>{const c=new T.Group();c.position.set(s.x,0,s.z);c.rotation.y=s.a+Math.PI;
  const seat=new T.Mesh(new T.BoxGeometry(1.1,.16,1),chairM);seat.position.y=.62;c.add(seat);
  const back=new T.Mesh(new T.BoxGeometry(1.1,1.5,.14),chairW);back.position.set(0,1.35,-.5);c.add(back);
  [[-.45,-.4],[.45,-.4],[-.45,.4],[.45,.4]].forEach(([x,z])=>{const l=new T.Mesh(new T.BoxGeometry(.1,.62,.1),chairW);l.position.set(x,.31,z);c.add(l)});
  const ring=new T.Mesh(new T.RingGeometry(.75,.95,40),new T.MeshBasicMaterial({color:'#ffd76a',transparent:true,opacity:0,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;c.add(ring);
  g.add(c);return {c,ring}});
 /* drifting embers */
 const pg=new T.BufferGeometry(),N=110,pp=new Float32Array(N*3);for(let i=0;i<N;i++){const a=Math.random()*7,r=2+Math.random()*11;pp[i*3]=Math.sin(a)*r;pp[i*3+1]=Math.random()*8;pp[i*3+2]=Math.cos(a)*r}
 pg.setAttribute('position',new T.BufferAttribute(pp,3));const sparks=new T.Points(pg,new T.PointsMaterial({color:'#ff9a4a',size:.07,transparent:true,opacity:.7}));scene.add(sparks);
 return {floor,disc,rune,eye,chairs,flames,sparks,tl,sl}}

/* sit pose: bend the legs of an idle rig */
function sitPose(r,on){if(!r.legs){r.legs={};r.o.traverse(b=>{if(b.isBone&&/^(upperleg|lowerleg)\.(l|r)$/.test(b.name))r.legs[b.name]=b;if(b.isBone&&b.name==='hips')r.legs.hips=b})}
 if(!on)return;const L=r.legs;['l','r'].forEach(s=>{if(L['upperleg.'+s])L['upperleg.'+s].rotation.x-=1.45;if(L['lowerleg.'+s])L['lowerleg.'+s].rotation.x+=1.5})}

/* ---------- open / close ---------- */
async function open(){
 if(K)return;const ng=NG();if(!ng?._libs){alert('The game is still loading. Try again in a moment.');return}
 if(!document.getElementById('ktCss')){const s=document.createElement('style');s.id='ktCss';s.textContent=CSS;document.head.append(s)}
 const B=document.createElement('div');B.id='ktB';B.innerHTML='<div class="kLoad">🪑 Opening the Million Table…</div>';document.body.append(B);document.body.style.overflow='hidden';
 K={B,others:new Map(),keys:{},game:null,seat:-1,hero:myHero(),topic:keep('kt.topic')||'',t:0,last:performance.now(),hint:''};
 try{
  const T=await ng._libs();K.T=T;
  const ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,1.5));ren.outputEncoding=T.sRGBEncoding;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.1,80);K.ren=ren;K.scene=scene;K.cam=cam;K.H=buildHall(T,scene);
  B.innerHTML='';B.append(ren.domElement);
  const ui=document.createElement('div');ui.innerHTML=`<div class="kTop"><button class="kX" data-k="x" aria-label="Leave the hall">✕</button><div class="kTitle">🕯️ The Sage’s Dungeon<small class="kOn"></small></div></div><ol class="kLad"></ol><div class="kHint" hidden></div><div class="kSay" hidden></div><button class="kBig kSit" data-k="sit" hidden></button><div class="kPanel"></div>`;
  while(ui.firstChild)B.append(ui.firstChild);
  K.me={r:await ng._rig(K.hero),x:0,z:12.5,ry:Math.PI,mv:'idle'};scene.add(K.me.r.o);ng._play(K.me.r,'idle');K.me.lb=sprite(T,myName(),'#8dffb0');K.me.lb.position.y=2.9;K.me.r.o.add(K.me.lb);
  const sg=await makeSage(T,ng);sg.o.scale.setScalar(1.3);sg.o.position.set(SAGE.x,.36,SAGE.z-.3);sg.o.rotation.y=0;scene.add(sg.o);ng._play(sg,'idle');
  K.sage={r:sg,hp:null};const hl=sprite(T,'🧙 The Riddle Sage','#e2c4ff');hl.position.y=3.05;sg.o.add(hl);hl.scale.multiplyScalar(.8);
  const hc=document.createElement('canvas');hc.width=256;hc.height=36;const ht=new T.CanvasTexture(hc);const hs=new T.Sprite(new T.SpriteMaterial({map:ht,depthTest:false,transparent:true}));hs.scale.set(1.5,.21,1);hs.position.y=2.6;hs.renderOrder=9;sg.o.add(hs);K.sage.hc=hc;K.sage.ht=ht;hpBar(1,1);
  K.fx=[];say('Welcome, heroes. Sit at my table… if you dare.');
  B.addEventListener('change',e=>{if(e.target.dataset.topic!=null){K.topic=e.target.value;put('kt.topic',K.topic)}});
  B.addEventListener('click',onClick);B.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS')K.heroOpen=e.target.open},true);ren.domElement.addEventListener('pointerdown',onTap);
  addEventListener('keydown',onKey,true);addEventListener('keyup',onKeyUp,true);addEventListener('resize',fit);fit();
  await connect();
  K.raf=requestAnimationFrame(loop);draw()
 }catch(e){console.error(e);B.innerHTML='<div class="kLoad">Sorry, the hall could not open. <button class="kGhost" data-k="x">Close</button></div>';B.addEventListener('click',close)}
}
function close(){if(!K)return;cancelAnimationFrame(K.raf);removeEventListener('keydown',onKey,true);removeEventListener('keyup',onKeyUp,true);removeEventListener('resize',fit);
 if(K.game&&K.game.host===me&&K.game.ph!=='end'){K.game.ph='end';K.game.why='The host left the table.';send()}else if(K.game&&K.game.ph!=='end')intent({t:'walk'});
 const r=K.ren;try{r.dispose();r.forceContextLoss()}catch(_){}K.B.remove();document.body.style.overflow='';offRoom.forEach(f=>f());offRoom=[];clearInterval(K.tick);K=null;
 if(location.hash==='#table')history.replaceState(null,'',location.pathname+location.search)}
function fit(){if(!K)return;const w=innerWidth,h=innerHeight;K.ren.setSize(w,h);K.cam.aspect=w/h;K.cam.fov=w<h?72:55;K.cam.updateProjectionMatrix()}

/* ---------- online ---------- */
async function connect(){
 try{room=await window.claude?.use?.('room')}catch(_){room=null}
 const ng=NG(),old=ng.live;if(!ng._ktWrapped){ng._ktWrapped=1;ng.live=()=>{const o=old?.()||null;if(!K)return o;const m=K.me,p=m.r.o.position;
  return {...(o||{}),tb:{in:1,seat:K.seat,hero:K.hero,n:myName()},n:myName(),hero:K.hero,x:+p.x.toFixed(2),z:+p.z.toFixed(2),r:+m.r.o.rotation.y.toFixed(2),mv:m.mv}}}
 if(!room)return;
 const findMe=()=>{const p=room.peers().find(x=>x.sameTab);if(p)me=p.peer};findMe();
 offRoom.push(room.onPeers(()=>{findMe();if(K){peersSync();if(K.game)watchHost()}}));
 offRoom.push(room.on('kt',({data,peer,sameTab})=>{if(!K||sameTab||!data)return;if(data.t==='s')gotState(data,peer);else if(K.game&&K.game.host===me)handle(data,peer)}));
 if(!me)setTimeout(findMe,800);
}
const atTable=()=>(room?.peers()||[]).filter(p=>!p.sameTab&&p.presence?.atlas?.tb?.in);
function peersSync(){const seen=new Set();atTable().forEach(p=>{seen.add(p.peer);const a=p.presence.atlas,tb=a.tb;let o=K.others.get(p.peer);
  if(o&&o.hero!==tb.hero){if(o.r)K.scene.remove(o.r.o);K.others.delete(p.peer);o=null}
  if(!o){o={hero:tb.hero,x:+a.x||0,z:+a.z||12,ry:+a.r||0,loading:1};K.others.set(p.peer,o);NG()._rig(tb.hero||'mage').then(r=>{if(!K||K.others.get(p.peer)!==o)return;o.r=r;r.o.position.set(o.x,0,o.z);K.scene.add(r.o);NG()._play(r,'idle');o.loading=0;o.lbN=''})}
  o.a=a;o.seat=tb.seat;o.n=String(tb.n||'Friend').slice(0,20)});
 K.others.forEach((o,k)=>{if(!seen.has(k)){if(o.r)K.scene.remove(o.r.o);K.others.delete(k)}})}
function seatOwner(i){if(K.seat===i)return me||'me';for(const [k,o] of K.others)if(o.seat===i)return k;return null}
function nameOf(peer){if(peer===me)return myName();const o=K.others.get(peer);return o?o.n:'Friend'}

/* ---------- game (host is authoritative) ---------- */
function plainQs(tp=''){const out=[],ids=new Set();for(let t=0;t<7&&out.length<19;t++){let qs=[];try{qs=climbQs(t<4?tp:'')}catch(_){}qs.forEach(q=>{if(!q||q.k&&q.k!=='')return;if(!Array.isArray(q.o)||q.o.length<4||!q.o.includes(q.a)||ids.has(q.id))return;ids.add(q.id);out.push({id:q.id,q:q.q,o:q.o.slice(0,4).map(String),a:String(q.a),f:q.f||'',c:q.cat||'',lv:q.lv||1,svg:typeof q.svg==='string'&&q.svg.length<20000?'<svg viewBox="'+(q.a==='Switzerland'?'25 0 100 100':'0 0 150 100')+'" role="img" aria-label="Flag to guess">'+q.svg+'</svg>':''})})}
 out.sort((a,b)=>a.lv-b.lv);return out}
function seated(){const list=[];if(K.seat>=0)list.push({peer:me,seat:K.seat,n:myName()});K.others.forEach((o,k)=>{if(o.seat>=0)list.push({peer:k,seat:o.seat,n:o.n})});return list.sort((a,b)=>a.seat-b.seat)}
function startGame(){if(K.seat<0)return;const tp=K.topic&&topicList().includes(K.topic)?K.topic:'';const pl=seated().map(p=>{const qs=plainQs(tp);return {...p,k:0,out:0,sum:0,walk:0,used:{},qs:qs.slice(0,15),extra:qs.slice(15)}});if(!pl.length||!pl[0].qs.length){toast('No questions found yet.');return}
 K.game={gid:Math.random().toString(36).slice(2,9),host:me,pl,topic:tp,max:15*pl.length,turn:0,ph:'ask',hide:[],votes:null,pick:null,why:'',t0:Date.now()};K.full=K.game;K.game=null;K.lobby=0;send()}
function cur(g=K.game){return g&&g.pl[g.turn]}
function nextTurn(){const g=K.full,n=g.pl.length;for(let s=1;s<=n;s++){const i=(g.turn+s)%n;if(!g.pl[i].out){g.turn=i;g.ph='ask';g.hide=[];g.votes=null;g.pick=null;g.t0=Date.now();return}}g.ph='end'}
function qOf(p){return p.qs[p.k]}
/* what everyone sees: the full game minus the question lists */
function view(){const g=K.full;const hit=g.pl.reduce((a,p)=>a+p.k,0);return {t:'s',gid:g.gid,host:g.host,max:g.max,hp:Math.max(0,g.max-hit),topic:g.topic||'',turn:g.turn,ph:g.ph,hide:g.hide,votes:g.votes,pick:g.pick,why:g.why,t0:g.t0,el:Date.now()-g.t0,
 pl:g.pl.map(p=>({peer:p.peer,seat:p.seat,n:p.n,k:p.k,out:p.out,sum:p.sum,walk:p.walk,used:p.used})),q:g.ph==='end'?null:(()=>{const q=qOf(cur(g));return q?{q:q.q,o:q.o,c:q.c,svg:q.svg||'',a:g.ph==='rev'?q.a:null,f:g.ph==='rev'?q.f:null}:null})()}}
function sfx(prev,v){if(v.max&&(v.ph!=='rev'||!prev||prev.ph==='rev'))hpBar(v.hp,v.max);
 if(prev&&prev.gid===v.gid&&prev.ph!=='rev'&&v.ph==='rev'){if(v.q&&v.q.o[v.pick]===v.q.a)sRight();else sWrong();fxReveal(v)}
 else if(v.ph==='end'&&(!prev||prev.ph!=='end')){say(v.hp<=0?SAY.win:SAY.lose,6000);if(v.hp<=0)NG()._play(K.sage.r,'die',{once:true,hold:true});else NG()._play(K.sage.r,'cheer',{once:true})}
 else if(v.ph==='ask'&&(!prev||prev.gid!==v.gid||prev.turn!==v.turn||prev.ph!=='ask')){sTick();say(pick(SAY.ask),3800)}
 if(prev&&prev.gid===v.gid&&v.ph==='ask'){const a=prev.pl[prev.turn]?.used||{},b=v.pl[v.turn]?.used||{};['owl','ask','swap'].forEach(h=>{if(b[h]&&!a[h]&&prev.turn===v.turn)say(h==='ask'?SAY.ask2:SAY[h],3200)})}
 if(prev&&prev.gid===v.gid){v.pl.forEach((p,i)=>{if(p.walk&&!prev.pl[i]?.walk)say(SAY.walk,3200)})}}
function send(){if(!K?.full)return;const v=view(),prev=K.game;K.game=v;sfx(prev,v);room?.emit('kt',v).catch(()=>{});draw();clearTimeout(K.to);
 if(v.ph==='ask')K.to=setTimeout(()=>{if(K?.full?.gid===v.gid&&K.full.ph==='ask'&&K.full.turn===v.turn)handle({t:'walk',auto:1},cur(K.full).peer)},90000)}
function intent(m){if(!K?.game)return;m.gid=K.game.gid;if(K.game.host===me)handle(m,me);else room?.emit('kt',m).catch(()=>{})}
function handle(m,from){const g=K.full;if(!g||m.gid&&m.gid!==g.gid||g.ph==='end')return;const p=cur(g);
 if(m.t==='vote'){if(g.votes&&from!==p.peer&&g.ph==='ask'){g.votes[from]=m.pick|0;send()}return}
 if(m.t==='walk'&&from!==p.peer){const q=g.pl.find(x=>x.peer===from);if(q&&!q.out){q.out=1;q.walk=1;q.sum=wonAt(q.k);if(g.pl.every(x=>x.out))g.ph='end';send()}return}
 if(from!==p.peer||g.ph!=='ask')return;
 if(m.t==='help'&&!p.used[m.h]){p.used[m.h]=1;const q=qOf(p);
  if(m.h==='owl'){const wrong=q.o.map((o,i)=>i).filter(i=>q.o[i]!==q.a).sort(()=>Math.random()-.5);g.hide=wrong.slice(0,2)}
  if(m.h==='swap'&&p.extra.length){p.qs[p.k]=p.extra.shift();g.hide=[];g.votes=null}
  if(m.h==='ask'){g.votes={};const others=g.pl.filter(x=>x.peer!==p.peer);if(!others.length){const ri=q.o.indexOf(q.a);const vis=[0,1,2,3].filter(i=>!g.hide.includes(i));for(let i=0;i<5;i++){g.votes['owl'+i]=Math.random()<.72?ri:vis[Math.floor(Math.random()*vis.length)]}}}
  send();return}
 if(m.t==='walk'){p.out=1;p.walk=1;p.sum=wonAt(p.k);g.pick=null;nextTurn();send();return}
 if(m.t==='ans'){const q=qOf(p),i=m.pick|0;g.pick=i;g.ph='rev';const right=q.o[i]===q.a;g.right=right;
  if(right){p.k++;p.sum=wonAt(p.k);if(p.k>=15){p.out=1}}else{p.out=1;p.sum=safeAt(p.k)}
  send();setTimeout(()=>{if(!K?.full||K.full.gid!==g.gid)return;if(g.pl.every(x=>x.out))g.ph='end';else if(right&&!p.out){g.ph='ask';g.hide=[];g.votes=null;g.pick=null;g.t0=Date.now();nextTurn()}else nextTurn();send()},3800);return}}
function gotState(v,peer){if(K.full&&K.full.host===me&&v.host!==me&&K.full.ph!=='end')return;
 const prev=K.game;if(v.host===me&&!K.full)return;if(Number.isFinite(v.el))v.t0=Date.now()-v.el;K.game=v;
 sfx(prev,v);draw()}
function watchHost(){const g=K.game;if(!g||g.host===me||g.ph==='end')return;const here=(room?.peers()||[]).some(p=>p.peer===g.host);
 if(!here){clearTimeout(K.hostT);K.hostT=setTimeout(()=>{const g2=K?.game;if(g2&&g2.gid===g.gid&&!(room?.peers()||[]).some(p=>p.peer===g.host)){K.game={...g2,ph:'end',why:'The host left the table.'};draw()}},6000)}}
/* the host drops players who left */
function dropGone(){const g=K?.full;if(!g||g.host!==me||g.ph==='end')return;const ids=new Set((room?.peers()||[]).map(p=>p.peer));let ch=0;
 g.pl.forEach((p,i)=>{if(p.peer!==me&&!ids.has(p.peer)&&!p.out){p.out=1;p.walk=1;p.sum=wonAt(p.k);ch=1}});if(ch){if(cur(g).out&&g.ph==='ask')nextTurn();if(g.pl.every(x=>x.out))g.ph='end';send()}}

/* ---------- the Sage ---------- */
/* a wise old wizard: the mage model in a deep violet robe, long white beard, round glasses */
async function makeSage(T,ng){const r=await ng._rig('mage');
 r.o.traverse(m=>{if(m.isMesh&&m.material){const mm=(Array.isArray(m.material)?m.material:[m.material]).map(x=>{const c=x.clone();c.color=new T.Color(/hat|cape|body|arm/i.test(m.name)?'#8a5cff':'#ffffff');return c});m.material=Array.isArray(m.material)?mm:mm[0]}});
 let head=null;r.o.traverse(b=>{if(b.isBone&&b.name==='head')head=b});
 if(head){const wm=new T.MeshStandardMaterial({color:'#f2f0ea',roughness:.9});
  const beard=new T.Mesh(new T.ConeGeometry(.34,1.05,10),wm);beard.rotation.x=Math.PI;beard.position.set(0,.05,.32);beard.scale.set(1,1,.6);head.add(beard);
  const mus=new T.Mesh(new T.TorusGeometry(.16,.06,6,12,Math.PI),wm);mus.position.set(0,.42,.43);mus.rotation.z=Math.PI;head.add(mus);
  const gm=new T.MeshStandardMaterial({color:'#d9a63a',metalness:.8,roughness:.3});[-1,1].forEach(sx=>{const g=new T.Mesh(new T.TorusGeometry(.13,.025,6,18),gm);g.position.set(sx*.17,.62,.46);head.add(g)});
  const br=new T.Mesh(new T.BoxGeometry(.1,.02,.02),gm);br.position.set(0,.62,.47);head.add(br);
  const brows=new T.Mesh(new T.BoxGeometry(.5,.06,.06),wm);brows.position.set(0,.8,.44);head.add(brows)}
 return r}
function say(t,ms=4200){if(!K)return;const el=K.B.querySelector('.kSay');if(!el)return;el.textContent=t;el.hidden=false;clearTimeout(K.sayT);K.sayT=setTimeout(()=>{if(K)el.hidden=true},ms)}
function hpBar(hp,max){const S=K.sage;if(!S||S.hp===hp+'/'+max)return;S.hp=hp+'/'+max;const x=S.hc.getContext('2d');x.clearRect(0,0,256,36);x.fillStyle='#120818';x.fillRect(0,0,256,36);
 const f=Math.max(0,hp/max);x.fillStyle=f>.5?'#b06bff':f>.25?'#ff9a3c':'#ff4d6a';x.fillRect(4,4,248*f,28);x.strokeStyle='#e2c4ff';x.lineWidth=3;x.strokeRect(1.5,1.5,253,33);
 x.fillStyle='#fff';x.font='800 20px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('♥ '+hp+' / '+max,128,19);S.ht.needsUpdate=true}
function rigAt(seat){if(seat===K.seat)return K.me.r;for(const o of K.others.values())if(o.seat===seat)return o.r;return null}
function orb(from,to,col,done){const T=K.T,m=new T.Mesh(new T.SphereGeometry(.22,14,10),new T.MeshBasicMaterial({color:col}));const glow=new T.Mesh(new T.SphereGeometry(.42,12,8),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.35}));m.add(glow);
 const l=new T.PointLight(col,1.2,5,2);m.add(l);m.position.copy(from);K.scene.add(m);K.fx.push({m,from:from.clone(),to:to.clone(),t:0,d:.7,done})}
function burst(at,col){const T=K.T;for(let i=0;i<14;i++){const m=new T.Mesh(new T.SphereGeometry(.07,6,4),new T.MeshBasicMaterial({color:col}));m.position.copy(at);K.scene.add(m);const v=new T.Vector3(Math.random()-.5,Math.random()*.8,Math.random()-.5).multiplyScalar(5);K.fx.push({m,v,t:0,d:.6,p:1})}}
function fxReveal(v){const T=K.T,p=v.pl[v.turn];if(!p||!v.q)return;const right=v.q.o[v.pick]===v.q.a,s=SEATS[p.seat],ng=NG();if(!s)return;
 const chair=new T.Vector3(s.x*.92,1.7,s.z*.92),sage=new T.Vector3(SAGE.x,2.3,SAGE.z);const pr=rigAt(p.seat);
 if(right){if(pr)ng._play(pr,'cast',{once:true});setTimeout(()=>{if(!K)return;orb(chair,sage,'#ffd76a',()=>{burst(sage,'#ffd76a');ng._play(K.sage.r,'hit',{once:true});hpBar(v.hp,v.max)})},250);say(pick(SAY.right),3600)}
 else{ng._play(K.sage.r,'cast',{once:true});say(pick(SAY.wrong),3600);setTimeout(()=>{if(!K)return;orb(sage,chair,'#b06bff',()=>{burst(chair,'#b06bff');const r=rigAt(p.seat);if(r)ng._play(r,'hit',{once:true})})},450)}}
function fxTick(dt){for(let i=K.fx.length-1;i>=0;i--){const f=K.fx[i];f.t+=dt;const k=Math.min(1,f.t/f.d);
 if(f.p){f.m.position.addScaledVector(f.v,dt);f.v.y-=9*dt;f.m.scale.setScalar(1-k)}else{f.m.position.lerpVectors(f.from,f.to,k);f.m.position.y+=Math.sin(k*Math.PI)*1.2}
 if(k>=1){K.scene.remove(f.m);K.fx.splice(i,1);try{f.done&&f.done()}catch(_){}}}}

/* ---------- drawing the panels ---------- */
function toast(t){if(!K)return;K.hint=t;K.hintT=performance.now()+2600}
const setH=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h}};
function draw(){if(!K)return;const B=K.B,P=B.querySelector('.kPanel'),lad=B.querySelector('.kLad'),g=K.game;
 const on=atTable().length;B.querySelector('.kOn').textContent=(on?on+1:1)+' in the hall'+(room?' · online':' · offline');
 /* ladder */
 const show=g&&g.ph!=='end'?g.pl[g.turn]:null,k=show?show.k:0;
 setH(lad,(show?'<span class="who">'+esc(show.peer===me?'You':show.n)+'</span>':'<span class="who">The ladder</span>')+LAD.map((m,i)=>({m,i})).reverse().map(({m,i})=>'<li class="'+(SAFE.includes(i)||i===14?'sf ':'')+(show&&i<k?'dn ':'')+(show&&i===k?'on':'')+'"><span>'+(i+1)+'</span><b>'+fmt(m)+'</b></li>').join(''));
 if(!g){setH(P,lobbyH());return}
 if(g.ph==='end'){const res=g.pl.slice().sort((a,b)=>b.sum-a.sum||b.k-a.k);const mine=g.pl.find(p=>p.peer===me);
  if(mine){const best=+keep('kt.best')||0;if(mine.sum>best)put('kt.best',mine.sum)}
  setH(P,'<h3>'+(g.hp<=0?'🏆 You defeated the Riddle Sage!':res[0]&&res[0].sum>=1e6?'🏆 '+esc(res[0].peer===me?'You':res[0].n)+' won the million!':'🏁 The round is over')+'</h3>'+(g.why?'<p>'+esc(g.why)+'</p>':'')
   +'<ol class="kRes">'+res.map((p,i)=>'<li><span>'+(['🥇','🥈','🥉','🎖️'][i]||'')+' '+esc(p.peer===me?'You':p.n)+(p.walk?' · took the points':'')+'</span><b>'+fmt(p.sum)+'</b></li>').join('')+'</ol>'
   +'<p>Your best ever: <b>'+fmt(+keep('kt.best')||0)+'</b></p><div class="kRow"><button class="kBig" data-k="lobby">Back to the table</button></div>');return}
 const p=g.pl[g.turn],mine=p.peer===me,q=g.q,inGame=g.pl.some(x=>x.peer===me),voting=g.votes&&!mine&&inGame&&g.votes[me]==null&&g.ph==='ask';
 const tally=[0,0,0,0];if(g.votes)Object.values(g.votes).forEach(v=>tally[v]++);const tv=tally.reduce((a,b)=>a+b,0);
 const left=Math.max(0,90-Math.floor((Date.now()-g.t0)/1000));
 setH(P,'<div class="kTurn"><span>'+(mine?'🎤 Your turn':'🎤 '+esc(p.n)+'\'s turn')+' · for '+fmt(LAD[p.k])+(g.topic?' · '+esc(g.topic):'')+'</span><span class="kTime">'+(g.ph==='ask'?'⏳ '+left+'s':'')+'</span></div>'
  +(q?'<div class="kQ">'+esc(q.q)+'</div>'+(q.svg?'<div class="kPic"><img alt="Flag to guess" src="data:image/svg+xml,'+encodeURIComponent(String(q.svg).replace(/^<svg(?![^>]*xmlns)/,'<svg xmlns="http://www.w3.org/2000/svg"'))+'"></div>':'')+'<div class="kAns">'+q.o.map((o,i)=>{let c='';if(g.hide.includes(i))c='gone';if(g.ph==='rev'){if(o===q.a)c='ok';else if(i===g.pick)c='no'}else if(i===g.pick)c='pk';
   return '<button class="'+c+'" data-a="'+i+'" '+(mine&&g.ph==='ask'||voting?'':'disabled')+'><b>'+'ABCD'[i]+'</b>'+esc(o)+(g.votes&&tv?'<i>'+Math.round(tally[i]/tv*100)+'%</i>':'')+'</button>'}).join('')+'</div>':'')
  +(voting?'<p>🗳️ '+esc(p.n)+' asks the table. Tap the answer you think is right.</p>':'')
  +(g.ph==='rev'&&q?'<div class="kFact">'+(q.o[g.pick]===q.a?'✅ Right! ':'❌ Not this time. The answer is <b>'+esc(q.a)+'</b>. ')+esc(q.f||'')+'</div>':'')
  +(mine&&g.ph==='ask'?'<div class="kHelp">'+HELP.map(([id,ic,n,d])=>'<button data-h="'+id+'" title="'+esc(d)+'" '+(p.used[id]?'disabled':'')+'>'+ic+' '+n+'</button>').join('')+(p.k?'<button data-k="walk">💰 Take '+fmt(LAD[p.k-1])+'</button>':'')+'</div>':'')
  +(!inGame?'<p style="font-size:13px;opacity:.75">You are watching. Sit down for the next round.</p>':''))}
function lobbyH(){const s=[0,1,2,3].map(i=>{const o=seatOwner(i);return '<div class="'+(o===(me||'me')?'f':'')+'">🪑 '+(o?esc(nameOf(o===(me||'me')?me:o)):'<span style="opacity:.6">free</span>')+'</div>'}).join('');
 const hs=(NG()?.heroes||[]).map(h=>'<button data-hero="'+h.id+'" class="'+(h.id===K.hero?'on':'')+'">'+h.i+' '+esc(h.n)+'</button>').join('');
 return '<h3>The Riddle Sage’s Dungeon</h3><p>Sit at the Sage’s table (up to 4 heroes) and beat him together. Each right answer casts a spell at him and climbs one step toward <b>1,000,000</b>. A wrong answer lets him strike back. Steps 5 and 10 are safe.</p>'
  +'<div class="kSeats">'+s+'</div><label style="font-size:13px">Questions: <select class="kSel" data-topic>'+['',...topicList()].map(t=>'<option value="'+esc(t)+'"'+(t===K.topic?' selected':'')+'>'+(t?esc(t):'All topics (the million)')+'</option>').join('')+'</select></label><div class="kRow"><button class="kBig" data-k="start" '+(K.seat<0?'disabled':'')+'>▶ Start the game</button>'+(K.seat>=0?'<button class="kGhost" data-k="stand">Stand up</button>':'<button class="kBig" data-k="sitany">🪑 Sit down</button>')+'</div>'
  +'<details style="margin-top:8px" '+(K.heroOpen?'open':'')+'><summary style="cursor:pointer;font-size:13px">Your hero</summary><div class="kHero">'+hs+'</div></details>'}

/* ---------- input ---------- */
function onClick(e){const b=e.target.closest('button');if(!b||!K)return;e.stopPropagation();const k=b.dataset.k;
 if(k==='x'){close();return}
 if(k==='sit'){sit(K.near);return}
 if(k==='sitany'){const i=[1,2,0,3].find(j=>!seatOwner(j));if(i==null)toast('All four chairs are taken.');else sit(i);return}
 if(k==='stand'){stand();return}
 if(k==='start'){if(K.game&&K.game.ph!=='end'){toast('A round is already going.');return}startGame();return}
 if(k==='lobby'){K.lobby=1;K.full=null;K.game=null;draw();return}
 if(k==='walk'){intent({t:'walk'});return}
 if(b.dataset.h){intent({t:'help',h:b.dataset.h});return}
 if(b.dataset.a!=null){const g=K.game,i=+b.dataset.a;if(!g)return;const p=g.pl[g.turn];if(p.peer===me){K.game.pick=i;draw();intent({t:'ans',pick:i})}else{intent({t:'vote',pick:i});K.game.votes={...(K.game.votes||{}),[me]:i};draw()}return}
 if(b.dataset.hero){setHero(b.dataset.hero);return}}
async function setHero(id){if(!K||id===K.hero)return;put('kt.hero',id);K.hero=id;const old=K.me.r;const r=await NG()._rig(id);if(!K)return;r.o.position.copy(old.o.position);r.o.rotation.y=old.o.rotation.y;K.scene.remove(old.o);K.scene.add(r.o);r.o.add(K.me.lb);K.me.r=r;NG()._play(r,'cheer',{once:true});draw()}
function sit(i){if(i==null||i<0||K.seat>=0)return;if(seatOwner(i)){toast('This chair is taken.');return}if(K.game&&K.game.ph!=='end'&&K.game.pl.length){K.seat=i;toast('You sit and watch. You join the next round.')}else K.seat=i;
 const s=SEATS[i];K.me.x=s.x*1.04;K.me.z=s.z*1.04;K.lobby=1;K.target=null;draw()}
function stand(){if(K.seat<0)return;if(K.game&&K.game.ph!=='end'&&K.game.pl.some(p=>p.peer===me&&!p.out)){toast('Finish your round first, or take the points.');return}const s=SEATS[K.seat];K.seat=-1;K.me.x=s.x*1.45;K.me.z=s.z*1.45;draw()}
function onKey(e){if(!K)return;if(/input|textarea|select/i.test(e.target.tagName))return;const k=e.key.toLowerCase();
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){K.keys[k]=1;K.target=null;e.preventDefault();e.stopPropagation()}
 if(k==='e'&&K.near!=null&&K.seat<0){sit(K.near);e.preventDefault()}
 if(k==='escape'){close();e.preventDefault()}
 if(/^[1-4]$/.test(k)&&K.game?.ph==='ask'){const b=K.B.querySelector('.kAns button[data-a="'+(+k-1)+'"]:not(:disabled)');if(b)b.click()}}
function onKeyUp(e){if(K)K.keys[e.key.toLowerCase()]=0}
function onTap(e){if(!K)return;const T=K.T,rc=new T.Raycaster(),r=K.ren.domElement.getBoundingClientRect(),v=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(v,K.cam);
 const ch=K.H.chairs.map(c=>c.c);const hit=rc.intersectObjects(ch,true)[0];if(hit){let o=hit.object;while(o&&!ch.includes(o))o=o.parent;const i=ch.indexOf(o);if(i>=0&&K.seat<0){K.target={x:SEATS[i].x*1.25,z:SEATS[i].z*1.25,sit:i};return}}
 if(K.seat>=0)return;const f=rc.intersectObject(K.H.floor)[0];if(f)K.target={x:f.point.x,z:f.point.z}}

/* ---------- frame loop ---------- */
function loop(now){if(!K)return;K.raf=requestAnimationFrame(loop);const dt=Math.min(.05,(now-K.last)/1000);K.last=now;K.t+=dt;const T=K.T,m=K.me,ng=NG();
 /* move */
 let mx=0,mz=0;const kk=K.keys;if(K.seat<0){if(kk.w||kk.arrowup)mz-=1;if(kk.s||kk.arrowdown)mz+=1;if(kk.a||kk.arrowleft)mx-=1;if(kk.d||kk.arrowright)mx+=1;
  if(mx||mz){const yaw=K.camYaw||0,c=Math.cos(yaw),s=Math.sin(yaw);const x=mx*c+mz*s,z=-mx*s+mz*c;mx=x;mz=z}
  else if(K.target){const dx=K.target.x-m.x,dz=K.target.z-m.z,d=Math.hypot(dx,dz);if(d<.25){if(K.target.sit!=null)sit(K.target.sit);K.target=null}else{mx=dx/d;mz=dz/d}}}
 const len=Math.hypot(mx,mz);if(len){mx/=len;mz/=len;{const rr0=Math.hypot(m.x,m.z),ux=m.x/rr0,uz=m.z/rr0,inw=mx*ux+mz*uz;if(rr0<3.6&&inw<0){const tx=-uz,tz=ux,sd=(mx*tx+mz*tz)>=0?1:-1;mx=tx*sd*.9+mx*.1-ux*inw;mz=tz*sd*.9+mz*.1-uz*inw;const l2=Math.hypot(mx,mz)||1;mx/=l2;mz/=l2}}const sp=4.2;let nx=m.x+mx*sp*dt,nz=m.z+mz*sp*dt;const rr=Math.hypot(nx,nz);if(rr<3.05){nx*=3.05/rr;nz*=3.05/rr}if(rr>13){nx*=13/rr;nz*=13/rr}m.x=nx;m.z=nz;m.ry=Math.atan2(mx,mz);ng._play(m.r,'walk');m.mv='walk'}
 else if(K.seat>=0){m.ry=SEATS[K.seat].a+Math.PI;ng._play(m.r,'idle');m.mv='sit'}else{ng._play(m.r,'idle');m.mv='idle'}
 m.r.o.position.set(m.x,K.seat>=0?.12:0,m.z);let dr=m.ry-m.r.o.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));m.r.o.rotation.y+=dr*Math.min(1,dt*12);
 m.r.mx.update(dt);sitPose(m.r,K.seat>=0);m.lb.visible=K.seat<0;
 /* chair near me */
 let near=null;if(K.seat<0)SEATS.forEach((s,i)=>{if(Math.hypot(s.x-m.x,s.z-m.z)<1.9&&!seatOwner(i))near=i});K.near=near;const sb=K.B.querySelector('.kSit');
 if(near!=null){sb.hidden=false;sb.textContent='🪑 Sit down (E)'}else sb.hidden=true;
 /* others */
 K.others.forEach(o=>{if(!o.r||!o.a)return;const a=o.a,tx=+a.x||0,tz=+a.z||0,k=Math.min(1,dt*10);o.x+=(tx-o.x)*k;o.z+=(tz-o.z)*k;const sitting=a.mv==='sit'||o.seat>=0;
  o.r.o.position.set(o.x,sitting?.12:0,o.z);let d=(+a.r||0)-o.r.o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.r.o.rotation.y+=d*k;ng._play(o.r,a.mv==='walk'?'walk':'idle');o.r.mx.update(dt);sitPose(o.r,sitting);
  const lbk=o.n;if(o.lbN!==lbk){if(o.lb)o.r.o.remove(o.lb);o.lb=sprite(T,'🟢 '+o.n,'#fff');o.lb.position.y=2.9;o.r.o.add(o.lb);o.lbN=lbk}});
 /* turn glow */
 const g=K.game,tp=g&&g.ph!=='end'?g.pl[g.turn]:null;K.H.chairs.forEach((c,i)=>{const on=tp&&tp.seat===i;c.ring.material.opacity+=((on?.9:(seatOwner(i)?.25:0))-c.ring.material.opacity)*Math.min(1,dt*6);if(on)c.ring.material.color.set(g.ph==='rev'?(g.q&&g.q.o[g.pick]===g.q.a?'#5dff9a':'#ff6a7a'):'#ffd76a')});
 const H=K.H;H.disc.rotation.z+=dt*.3;H.rune.rotation.z-=dt*.05;H.sl.intensity=1+Math.sin(K.t*3)*.25;H.eye.material.color.setHSL(.78,1,.55+Math.sin(K.t*2)*.12);K.sage.r.mx.update(dt);ng._play(K.sage.r,'idle');fxTick(dt);H.flames.forEach((f,i)=>f.scale.y=1+Math.sin(K.t*9+i*2)*.18);H.sparks.rotation.y+=dt*.03;
 H.disc.material.opacity=.4+Math.sin(K.t*2)*.12;H.tl.intensity=1.2+(tp&&g.ph==='rev'?.6:0);
 /* camera */
 const cam=K.cam;let cx,cy,cz,lx=0,ly=1.4,lz=0;
 if(K.seat>=0){const s=SEATS[K.seat];let ux=s.x-SAGE.x,uz=s.z-SAGE.z;const ul=Math.hypot(ux,uz);ux/=ul;uz/=ul;cx=s.x+ux*5.2;cz=s.z+uz*5.2;cy=6.6;lx=SAGE.x*.45;lz=SAGE.z*.45;ly=-1.2;K.camYaw=Math.atan2(cx,cz)}
 else{const yaw=K.camYaw=0;cx=m.x+Math.sin(yaw)*7;cz=m.z+Math.cos(yaw)*7;cy=4.4;lx=m.x*.6;lz=m.z*.6;ly=1.3;const rr=Math.hypot(cx,cz);if(rr>14.2){cx*=14.2/rr;cz*=14.2/rr}}
 const kc=Math.min(1,dt*4);cam.position.x+=(cx-cam.position.x)*kc;cam.position.y+=(cy-cam.position.y)*kc;cam.position.z+=(cz-cam.position.z)*kc;K.look=K.look||new T.Vector3(0,1.4,6);K.look.x+=(lx-K.look.x)*kc;K.look.y+=(ly-K.look.y)*kc;K.look.z+=(lz-K.look.z)*kc;cam.lookAt(K.look);
 K.ren.render(K.scene,cam);
 /* hints and timers */
 const hb=K.B.querySelector('.kHint');if(K.hint&&now<K.hintT){hb.hidden=false;hb.textContent=K.hint}else if(K.seat<0&&!K.game){hb.hidden=false;hb.textContent=near!=null?'Press E or tap the button to sit':'Walk with W A S D or tap the floor. Find a free chair.'}else hb.hidden=true;
 if(g&&g.ph==='ask'&&(K.tk=(K.tk||0)+dt)>1){K.tk=0;const el=K.B.querySelector('.kTime');if(el)el.textContent='⏳ '+Math.max(0,90-Math.floor((Date.now()-g.t0)/1000))+'s';dropGone()}
 if((K.ps=(K.ps||0)+dt)>1){K.ps=0;if(!K.game||K.game.ph==='end')draw()}}

/* ---------- entry points ---------- */
function addEntry(){const el=document.getElementById('game');if(!el)return;
 const mk=(cls,txt,before,fn)=>{const b=document.createElement('button');b.className='big '+cls;b.type='button';b.innerHTML=txt;b.style.cssText='display:block;width:100%;margin:0 0 12px;background:linear-gradient(180deg,#6b4dff,#3d26b8);color:#fff';b.addEventListener('click',()=>{fn();location.hash='table'});before.parentNode.insertBefore(b,before)};
 const mo=new MutationObserver(()=>{const h=el.querySelector('.mqh');if(h&&!el.querySelector('.ktGo'))mk('ktGo','🧙 Play for the million in the Sage’s Dungeon · 3D, with friends',h,()=>put('kt.topic',''));
  const o=el.querySelector('.pds');if(o&&!h&&!el.querySelector('.ktGo1'))mk('ktGo1','🧙 Play one topic in the Sage’s Dungeon · 3D, with friends',o,()=>{if(!keep('kt.topic'))put('kt.topic',topicList()[0]||'')})});
 mo.observe(el,{childList:true,subtree:true})}
const fromHash=()=>{if(location.hash==='#table')open()};
addEventListener('hashchange',fromHash);
const boot=()=>{addEntry();if(location.hash==='#table')setTimeout(fromHash,400)};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else boot();
window.ktTable={open,close,_k:()=>K};
})();
