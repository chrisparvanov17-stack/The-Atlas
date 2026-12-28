/* Game 2: the realistic monsters. Their bodies are sculpted and painted with tools/real-beasts (Blender) and lie in assets/beasts.
   Every part hangs on the same joint as in nikol-beasts.js, so all the movements, attacks and habits still work.
   A monster that is not loaded yet keeps its simple body. */
(()=>{'use strict';
let T,get;const DONE={},MT={};
/* a beaten creature burns away: holes with a glowing edge eat through it from the feet up, and embers rise. The code sits in the material from
   the start, so nothing has to be prepared at the moment of the win. uB: 0 whole, 1 gone */
const BURN={v:'varying vec3 vBp;',f:`uniform float uB;uniform vec3 uBc;varying vec3 vBp;
float bH(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float bN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(bH(i),bH(i+vec3(1,0,0)),f.x),mix(bH(i+vec3(0,1,0)),bH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bH(i+vec3(0,0,1)),bH(i+vec3(1,0,1)),f.x),mix(bH(i+vec3(0,1,1)),bH(i+vec3(1,1,1)),f.x),f.y),f.z);}`,
 e:`if(uB>0.){float q=bN(vBp*5.)*.6+bN(vBp*13.)*.4+vBp.y*.16-uB*1.55+.12;if(q<0.)discard;totalEmissiveRadiance+=uBc*(smoothstep(.10,.0,q)*2.6+smoothstep(.34,.0,q)*.35);diffuseColor.rgb*=smoothstep(.0,.3,q);}`};
function burnable(s,u){Object.assign(s.uniforms,{uB:u.b,uBc:u.c});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+BURN.v).replace('#include <begin_vertex>','#include <begin_vertex>\nvBp=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+BURN.f).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+BURN.e)}
/* embers: they leave the body where it burns, rise and turn with the wind */
function embers(o,c,h,w){const n=60,p=new Float32Array(n*3),d=[];for(let i=0;i<n;i++){const a=Math.random()*6.283,r=w*Math.sqrt(Math.random()),y=h*Math.random();d.push({x:Math.sin(a)*r,y,z:Math.cos(a)*r,t:y/h*.55+Math.random()*.25,v:.7+Math.random()*1.5,s:Math.random()*6.3});p[i*3+1]=-99}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));halo(c);const m=new T.Points(g,new T.PointsMaterial({map:HT,color:lin(c).lerp(new T.Color(1,.36,.07),c==='#dff3ff'?0:.6).multiplyScalar(1.9),size:.34,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.frustumCulled=false;o.add(m);
 return u=>{for(let i=0;i<n;i++){const e=d[i],k=u-e.t;if(k<0){p[i*3+1]=-99;continue}p[i*3]=e.x+Math.sin(k*3+e.s)*.16*k+k*.25;p[i*3+1]=e.y+e.v*k;p[i*3+2]=e.z+Math.cos(k*2.6+e.s)*.16*k}g.attributes.position.needsUpdate=true;m.material.opacity=Math.max(0,1-Math.max(0,u-.8)/.7)}}
const V=(x,y,z)=>[x,y,z],S=[-1,1];
/* p = parts: [part in the file, name of the joint, parent, place, mirrored]; e = eyes: [parent, x, y, z, size, tilt]; c = colour of the eyes; an = the movement */
const KIND={
 cr_mush:{f:'mush',p:[['body','','',V(0,0,0)],['cap','cap','',V(0,1.32,0)],...S.flatMap(s=>[['h','h'+s,'',V(s*.36,1.0,.05),s<0],['f','f'+s,'',V(s*.24,.16,.05),s<0]])],e:['',.135,1.02,.315,.036,.35],c:'#ffb648',
  an:n=>(t,mv)=>{const s=Math.sin(t*(mv?8:1.7)),b=n._b;b.rotation.z=s*(mv?.09:.02);for(const k of S){n['f'+k].position.z=mv?.05+k*-s*.25:.05;n['f'+k].position.y=.16+(mv?Math.max(0,k*s)*.12:0);n['h'+k].rotation.x=-k*s*(mv?.32:.1)}n.cap.rotation.z=Math.sin(t*1.1)*.035;n.cap.position.y=1.32+s*.012}},
 cr_golem:{f:'golem',z:.74,p:[['tor','tor','',V(0,1.75,0)],['hd','hd','',V(0,2.72,.14)],...S.flatMap(s=>[['a','a'+s,'',V(s*1.08,2.35,0),s<0],['l','l'+s,'',V(s*.43,1.08,0),s<0]])],e:['hd',.13,.14,.335,.04,0],c:'#ffb060',
  an:n=>(t,mv)=>{const s=Math.sin(t*(mv?4.2:1.3)),b=n._b;for(const k of S){n['a'+k].rotation.x=-k*s*(mv?.55:.05);n['l'+k].rotation.x=mv?k*s*.45:0}n.tor.position.y=1.75+s*.022;n.hd.position.y=2.72+s*.034;n.hd.rotation.y=Math.sin(t*.5)*.25;b.rotation.z=mv?s*.055:0;if(mv)b.position.y+=Math.abs(Math.cos(t*4.2))*.05}},
 cr_spider:{f:'spider',p:[['body','','',V(0,0,0)],...S.flatMap(s=>[0,1,2,3].flatMap(i=>[['g','g'+s+i,'',V(s*.32,.76,.34-i*.17),s<0],['k','k'+s+i,'g'+s+i,V(s*.62,.62,0),s<0]]))],e:['',.095,.9,.615,.03,.3],c:'#ff7a3a',
  an:n=>(t,mv)=>{for(const s of S)for(let i=0;i<4;i++){const w=t*(mv?13:1.6)+i*1.57+(s>0?Math.PI/2:0),g=n['g'+s+i],k=n['k'+s+i],an=[.95,.32,-.35,-1][i];g.rotation.y=-s*an+Math.sin(w)*(mv?.3:.02);g.rotation.z=s*(mv?Math.max(0,Math.cos(w))*.28:0);k.rotation.z=s*Math.sin(w)*(mv?.1:.03)}n._b.position.y=mv?Math.abs(Math.sin(t*13))*.04:Math.sin(t*1.6)*.03}},
 cr_slime:{f:'slime',p:[['body','','',V(0,0,0)]],e:['',.27,.95,.80,.034,.4],c:'#e8d27a',
  an:n=>(t,mv)=>{const s=Math.sin(t*(mv?7:2.2)),b=n._b;b.scale.set(1-s*.035,1+s*.07,1-s*.035);b.position.y=mv?Math.abs(Math.sin(t*3.5))*.22:0}},
 cr_bat:{f:'bat',p:[['body','','',V(0,0,0)],...S.map(s=>['w','w'+s,'',V(s*.3,.12,-.04),s<0])],e:['',.135,.5,.425,.026,.4],c:'#ff8a2a',
  an:n=>(t,mv)=>{const f=Math.sin(t*(mv?15:9))*.7;for(const s of S)n['w'+s].rotation.set(0,s*(.25-f*.2),s*f);n._b.position.y=1.6+Math.sin(t*3)*.2-f*.06}},
 cr_wisp:{f:'wisp',p:[['ck','ck','',V(0,0,0)],...S.map(s=>['h','h'+s,'',V(s*.62,1.35,.28),s<0]),['lt','lt','',V(.7,.85,.6)]],e:['ck',.075,1.88,.22,.026,.25],c:'#dff3ff',fade:1,
  an:n=>(t,mv)=>{const b=n._b;b.position.y=.3+Math.sin(t*1.6)*.16;n.ck.rotation.y=Math.sin(t*.7)*.1;n.ck.scale.set(1+Math.sin(t*2)*.02,1,1+Math.cos(t*1.8)*.03);b.rotation.x=mv?.16:0;for(const s of S)n['h'+s].position.y=1.35-s*Math.sin(t*1.9)*.07;n.lt.rotation.z=Math.sin(t*1.7)*.2;n.lt.position.y=.85-Math.sin(t*1.9)*.07}},
 /* the tangler of nikol-knots.js: k0 to k7 are its knots, one for each question */
 cr_tangle:{f:'tangle',p:[['body','','',V(0,0,0)],['hd','hd','',V(0,1.88,.10)],...S.flatMap(s=>[['a','a'+s,'',V(s*.52,1.66,-.10),s<0],['h','h'+s,'a'+s,V(s*.25,-.62,.12),s<0]]),
   ...[['',.17,1.60,.30],['',-.21,1.18,.27],['a1',.16,.05,.10],['a-1',-.17,.03,.11],['hd',-.14,.50,.10],['',.22,.88,.30],['a-1',-.27,-.42,.13],['a1',.27,-.48,.14]].map((q,i)=>['k','k'+i,q[0],V(q[1],q[2],q[3])])],e:['hd',.052,.185,.15,.021,.3],c:'#ffb45a',
  an:n=>(t,mv)=>{const b=n._b,s=Math.sin(t*1.25);b.position.y=.04+s*.03;b.rotation.z=Math.sin(t*.7)*.025;b.rotation.x=mv?.12:0;n.hd.rotation.set(.16+Math.sin(t*.9)*.07,Math.sin(t*.43)*.28,Math.sin(t*.61)*.12);for(const k of S){n['a'+k].rotation.x=-.12+Math.sin(t*1.1+k)*.09;n['a'+k].rotation.z=k*(.07+Math.sin(t*.8+k)*.04);n['h'+k].rotation.x=-.2+Math.sin(t*1.5+k*2)*.16}for(let i=0;i<8;i++)n['k'+i].rotation.set(i%3*.5-.4,(i*1.3%2-1)*.55,i*2.4+Math.sin(t*1.7+i*1.9)*.1)}},
 cr_crab:{f:'crab',p:[['body','','',V(0,0,0)],...S.flatMap(s=>[['c','c'+s,'',V(s*.92,.78,.42),s<0],['p','p'+s,'c'+s,V(s*.28,.18,.98),s<0],...[0,1,2,3].map(i=>['g','g'+s+i,'',V(s*.82,.68,.22-i*.24),s<0])])],e:['',.3,1.24,.875,.038,.3],c:'#ffc05a',
  an:n=>(t,mv)=>{const s=Math.sin(t*(mv?10:2));for(const d of S){n['c'+d].rotation.set(s*.12*d,0,d*.1+Math.sin(t*1.4+d)*.08);n['p'+d].rotation.x=-.18-Math.max(0,Math.sin(t*(mv?8:2.4)+d))*.45;for(let i=0;i<4;i++){const w=t*(mv?12:0)+i*1.6+(d>0?1.5:0),g=n['g'+d+i];g.rotation.z=mv?d*Math.max(0,Math.sin(w))*.32:0;g.rotation.y=-d*(.35-i*.3)+(mv?Math.cos(w)*.18:0)}}n._b.position.y=mv?Math.abs(s)*.05:s*.025}}
};
const WHOLE={b:{value:0},c:{value:null}};
const lin=c=>new T.Color(c).convertSRGBToLinear();
/* the colour a land gives its monster: clear and strong, never neon */
const OWN={mush:'#e0604e',spider:'#8d6fe0',bat:'#7a70dc',golem:'#8fa6cc',crab:'#f07a3e',slime:'#4cc6e4',wisp:'#8fb2f2',tangle:'#b98a58'};
function earthy(c){const q=new T.Color(c),h={};q.getHSL(h);return q.setHSL(h.h,Math.min(.78,h.s*.85),Math.min(.62,.30+h.l*.42)).convertSRGBToLinear()}
/* painted surface: in the third picture red = hollows, green = roughness, blue = up to half: takes the creature's colour, above: glows */
function skin(src,color,glow,fade,burn=WHOLE){WHOLE.c.value=WHOLE.c.value||new T.Color(0,0,0);const m=new T.MeshStandardMaterial({map:src.map,normalMap:src.normalMap,roughnessMap:src.roughnessMap,roughness:1,metalness:0,defines:{STANDARD:'',TOONP:1}}),u={uT:{value:earthy(color)},uG:{value:lin(glow)}};
 m.onBeforeCompile=s=>{burnable(s,burn);Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vOy;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOy=position.y;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uT,uG;varying float vOy;')
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float fM=min(1.,texelRoughness.b*2.),fG=smoothstep(.55,.95,texelRoughness.b),fO=texelRoughness.r;fM*=1.-step(.52,texelRoughness.b);
{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,uT*(.35+l*1.5),fM*.95)*mix(.62,1.,fO);}
${fade?'if(vOy<1.1){float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(d>smoothstep(.1,.95,vOy)+.02)discard;}':''}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uG*fG*.85;')
  /* a thin bright edge, so the shape reads against the land */
  .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.5)*saturate(normal.y*.6+.55);reflectedLight.indirectDiffuse*=mix(.5,1.,fO);reflectedLight.indirectDiffuse+=(ambientLightColor+.02)*rm*fO*.32;\n#if NUM_DIR_LIGHTS>0\nreflectedLight.indirectDiffuse+=directionalLights[0].color*(diffuseColor.rgb*.11*(.4+.6*saturate(dot(normal,normalize(vViewPosition))))*mix(.5,1.,fO)+rm*.02);\n#endif\n}')};
 m.customProgramCacheKey=()=>'fiend'+(fade?1:0);m.userData.u=u;return m}
/* jelly and spirits let light through */
const gel=m=>{const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f(s,r);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float th=pow(1.-saturate(dot(normal,normalize(vViewPosition))),1.6);totalEmissiveRadiance+=uT*fM*(.10+.42*th);}')};const k=m.customProgramCacheKey();m.customProgramCacheKey=()=>k+'gel';return m};
/* a small burning eye deep in its hole */
let EG=null;function eyeMat(c){const k='e'+c;return MT[k]||(MT[k]=new T.MeshBasicMaterial({color:lin(c).multiplyScalar(1.5)}))}
const inkMat=()=>MT.ink||(MT.ink=new T.MeshBasicMaterial({color:lin('#2a1822')})),glintMat=()=>MT.gl||(MT.gl=new T.MeshBasicMaterial({color:'#ffffff'}));
/* a thin dark line round the shape, like the people have */
const inked=(me,c)=>{const A=window.nkAnime;if(!A?.lineMat)return;const k='ln'+c,m=MT[k]||(MT[k]=A.lineMat('#'+earthy(c).multiplyScalar(.16).convertLinearToSRGB().getHexString(),0)),o=new T.Mesh(me.geometry,m);o.name='ink';o.userData.ink=1;me.add(o)};
let HT=null;function halo(c){const k='h'+c;if(MT[k])return MT[k];if(!HT){const v=document.createElement('canvas');v.width=v.height=64;const x=v.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.25,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);HT=new T.CanvasTexture(v)}return MT[k]=new T.SpriteMaterial({map:HT,color:lin(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending})}
function maker(d,parts,src){return(b,color)=>{color=color||OWN[d.f]||'#a0a8b8';const m=/slime|wisp/.test(d.f)?gel(skin(src,color,d.c)):skin(src,color,d.c),mf=d.fade&&skin(src,color,d.c,1),at={'':b};if(d.z)b.scale.setScalar(d.z);
 for(const [f,name,par,q,mir] of d.p){let g=at[par];if(name){g=new T.Group();g.name=name;g.position.set(...q);at[par].add(g);at[name]=g}const me=new T.Mesh(parts[f],f==='ck'?mf:m);me.castShadow=me.receiveShadow=true;if(mir)me.scale.x=-1;if(!(d.fade&&f==='ck'))inked(me,color);g.add(me)}
 const [p,x,y,z,r,tl]=d.e;EG=EG||new T.SphereGeometry(1,14,10);for(const s of S){const g=new T.Group();g.name='ge'+s;g.position.set(s*x,y,z);at[p].add(g);g.rotation.z=s*tl*.5;for(const[m,a,b,z,x,y]of[[inkMat(),2.35,2.75,.7,0,0],[eyeMat(d.c),1.75,2.15,.9,0,-.1],[inkMat(),.8,1.25,1.05,0,-.1],[glintMat(),.5,.6,1.2,.55,.95]]){const e=new T.Mesh(EG,m);e.scale.set(r*a,r*b,r*z);e.position.set(r*x,r*y,0);g.add(e)}}
 /* bodies are shared by all monsters of one kind and colour, so the one that burns gets skins of its own; the same program draws them */
 return n=>{const b=n._b;b.userData.burn=u=>{let q=b.userData.fire;if(!q){q=b.userData.fire={b:{value:0},c:{value:lin(d.c)}};b.traverse(o=>{if(o.userData.ink)o.visible=false});const own=skin(src,color,d.c,0,q),of=d.fade&&skin(src,color,d.c,1,q);b.traverse(o=>{if(o.isMesh){if(o.material===m)o.material=own;else if(mf&&o.material===mf)o.material=of}});q.em=embers(b.parent,d.c,d.f==='bat'?2.4:1.9,.55)}
  q.b.value=Math.min(1.2,u/1.25);if(u>.4&&!q.sh){q.sh=1;b.traverse(o=>{o.castShadow=false})}for(const s of S)if(n['ge'+s])n['ge'+s].visible=u<.35;q.em(u)};return d.an(n)}}}
/* bodies that are put together elsewhere: the guardians in nikol-boss.js */
const RAW={cr_treant:{f:'treant',raw:1},cr_helm:{f:'helm',raw:1},cr_tome:{f:'tome',raw:1},cr_weigh:{f:'weigher',raw:1}};
function load(kind){const d=KIND[kind]||RAW[kind];if(!d||!get)return Promise.resolve();return DONE[kind]=DONE[kind]||(async()=>{const buf=await get('assets/beasts/'+d.f+'.glb'),gl=await new Promise((ok,no)=>new T.GLTFLoader().parse(buf,'',ok,no)),parts={};let src=null;
 gl.scene.traverse(o=>{if(o.isMesh){parts[o.name]=o.geometry;src=o.material}});for(const k of['map','normalMap','roughnessMap'])if(src[k])src[k].anisotropy=4;src.map.encoding=T.sRGBEncoding;if(d.raw)d.got={parts,skin:(c,g)=>skin(src,c,g)};else window.nkBeasts.extend(kind,maker(d,parts,src))})().catch(e=>{console.warn('fiend',kind,e);DONE[kind]=null})}
window.nkFiends={init(t,g){T=t;get=g;return this},load,has:k=>!!KIND[k],raw:k=>RAW[k]?.got,burnable,embers,lin};
})();
