/* Game 2: Искрица as she once was, a grown dragon, and the travelling cloaks for the night of the opening. The dragon is made
   with Blender (tools/story/dragon.py). Its feet stay where they stand while the body moves. window.nkDrake */
(()=>{'use strict';
let T,D=null,Q=null;const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k;
const pic=(u,l)=>new Promise((ok,no)=>new T.TextureLoader().load(u,t=>{t.flipY=true;t.encoding=l?T.LinearEncoding:T.sRGBEncoding;t.anisotropy=4;ok(t)},undefined,()=>no(new Error('no '+u))));
async function load(ver=''){if(D)return D;return Q||(Q=(async()=>{const [b,c,n]=await Promise.all([fetch('assets/story/dragon.bin'+ver).then(r=>{if(!r.ok)throw new Error('dragon '+r.status);return r.arrayBuffer()}),pic('assets/story/dragon.webp'+ver),pic('assets/story/dragon-n.webp'+ver,1)]);
 const l=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l))),v=h.v,g=new T.BufferGeometry();let o=4+l;const at=(A,k,n)=>{const a=new A(b,o,v*k);o+=v*k*A.BYTES_PER_ELEMENT;return a};
 const P=at(Float32Array,3),N=at(Int8Array,4),U=at(Uint16Array,2),I=at(Uint8Array,4),W=at(Uint8Array,4),NF=new Float32Array(v*3),WF=new Float32Array(v*4),UF=new Float32Array(v*2);
 for(let i=0;i<v;i++){for(let k=0;k<3;k++)NF[i*3+k]=N[i*4+k]/127;if(Math.hypot(NF[i*3],NF[i*3+1],NF[i*3+2])<.1)NF[i*3+1]=1;const s=W[i*4]+W[i*4+1]+W[i*4+2]+W[i*4+3]||1;for(let k=0;k<4;k++)WF[i*4+k]=W[i*4+k]/s;UF[i*2]=U[i*2]/65535;UF[i*2+1]=U[i*2+1]/65535}
 const set=(k,a,n)=>g.setAttribute(k,new T.BufferAttribute(a,n));set('position',P,3);set('normal',NF,3);set('uv',UF,2);set('skinIndex',I,4);set('skinWeight',WF,4);g.setIndex(new T.BufferAttribute(new Uint16Array(b,o,h.i),1));return D={g,c,n,bones:h.bones}})())}
/* one dragon. S holds what it should look like; tick() moves towards it */
function make(glow){const B={},A={},L=[];for(const [n,p,x,y,z]of D.bones){const b=new T.Bone();b.name=n;A[n]=V(x,y,z);b.position.copy(A[n]);if(p){b.position.sub(A[p]);B[p].add(b)}B[n]=b;L.push(b)}
 const u={h:{value:.35},t:{value:0}},m=new T.MeshStandardMaterial({map:D.c,normalMap:D.n,roughness:.62,metalness:.05,side:T.DoubleSide,skinning:true,userData:{lin:1}});m.normalScale.set(1.1,1.1);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{eH:u.h,eT:u.t});s.fragmentShader='uniform float eH,eT;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 tx=mapTexelToLinear(texture2D(map,vUv));diffuseColor.rgb*=tx.rgb;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {float q=clamp(1.-tx.a,0.,1.);totalEmissiveRadiance+=vec3(3.2,.72,.10)*q*q*eH*(.8+.2*sin(eT*2.1+vUv.x*40.));float f=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.);totalEmissiveRadiance+=vec3(.10,.15,.25)*f*.5;}`).replace('#include <dithering_fragment>','if(!(dot(gl_FragColor.rgb,vec3(1.))<1e4))gl_FragColor.rgb=vec3(.01);')};m.customProgramCacheKey=()=>'nkDrake';
 const o=new T.Group(),k=new T.SkinnedMesh(D.g,m);k.add(B.hips);k.bind(new T.Skeleton(L));k.castShadow=k.receiveShadow=true;k.frustumCulled=false;o.add(k);
 /* eyes: a slit of ember in a dark socket */
 const eyes=[],em=new T.ShaderMaterial({uniforms:{o:{value:1},c:{value:new T.Color(1.9,.78,.16)}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform float o;uniform vec3 c;void main(){float r=length(p.zy*vec2(1.,1.)),s=smoothstep(.10,.24,abs(p.z)+abs(p.y)*.16);vec3 k=mix(c*.32,c,smoothstep(1.,.25,r))*s;gl_FragColor=vec4(mix(vec3(.02,.012,.01),k,o),1.);}'}),eg=new T.SphereGeometry(1,20,14);
 const lidM=new T.MeshStandardMaterial({color:new T.Color(.030,.014,.011),roughness:.8,userData:{lin:1}}),lids=[];
 for(const s of[-1,1]){const e=new T.Mesh(eg,em);e.scale.set(.034,.046,.052);e.position.set(s*.158,3.705,2.60).sub(A.head);e.rotation.y=s*.28;B.head.add(e);eyes.push(e);const w=new T.Mesh(new T.SphereGeometry(1.16,18,10,0,Math.PI*2,0,Math.PI*.5),lidM);w.scale.copy(e.scale);w.position.copy(e.position);w.rotation.set(.34,s*.28,-s*.42,'YXZ');B.head.add(w);lids.push(w)}
 const S={fold:1,flap:0,fly:0,low:0,pitch:0,neck:0,look:0,turn:0,tilt:0,jaw:.02,hurt:0,shut:0,heat:.35,tail:0},C={...S};let ph=0;const q=V(),FT={};for(const s of['l','r'])for(const f of['a','h'])FT[s+f]=A[s+f+'3'].clone();
 const leg=(s,f,by,bz,bp,tuck)=>{/* two bones that reach for the foot, in the plane of the leg */
  const a=A[s+f+'1'],b=A[s+f+'2'],c=A[s+f+'3'],l1=Math.hypot(b.y-a.y,b.z-a.z),l2=Math.hypot(c.y-b.y,c.z-b.z),y=c.y-by,z=c.z-bz,d=cl(Math.hypot(y,z),Math.abs(l1-l2)+.05,l1+l2-.004),to=Math.atan2(z,y),k=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),r1=Math.atan2(b.z-a.z,b.y-a.y),r2=Math.atan2(c.z-b.z,c.y-b.y);
  /* the elbow points back, the knee forward */
  const dir=f==='a'?1:-1,w1=to+dir*k,y2=by+Math.cos(w1)*l1,z2=bz+Math.sin(w1)*l1,w2=Math.atan2(c.z-z2,c.y-y2),wr=x=>Math.atan2(Math.sin(x),Math.cos(x));
  const g1=wr(w1-r1),g2=wr(w2-r2),t1=f==='a'?.95:1.15,t2=f==='a'?-1.75:.5,t3=f==='a'?1.3:.9;B[s+f+'1'].rotation.x=mix(g1-bp,t1,tuck);B[s+f+'2'].rotation.x=mix(wr(g2-g1),t2,tuck);B[s+f+'3'].rotation.x=mix(-g2,t3,tuck)};
 return {o,S,C,B,u,mesh:k,eyes,head:(v=V())=>B.head.getWorldPosition(v),back:(v=V())=>B.spine.getWorldPosition(v),bone:B,
  tick(dt,t,sp=4){const e=dt?1-Math.exp(-sp*dt):1;for(const i in S)C[i]+=(S[i]-C[i])*(i==='jaw'?(dt?1-Math.exp(-16*dt):1):e);ph+=dt*mix(1.4,5.6,C.flap);u.t.value=t;u.h.value=C.heat;
   const br=Math.sin(t*1.25)*.012*(1-C.fly),fl=C.fly,b=B;const up=Math.sin(ph)*C.flap;
   b.hips.position.set(0,A.hips.y-C.low+br*1.5-fl*up*.12,A.hips.z);b.hips.rotation.x=C.pitch;b.spine.rotation.x=-C.pitch*.15+br;b.chest.rotation.x=-C.pitch*.2-br*2;const bp=C.pitch*.65;
   /* neck: an S that rises or bows; the head keeps its own look */
   const n=C.neck-C.hurt*.42,y=C.turn;b.n1.rotation.set(-n*.55+br*2+fl*.35,y*.28,0);b.n2.rotation.set(-n*.30+fl*.32+Math.sin(t*.9)*.015,y*.30,0);b.n3.rotation.set(n*.25+fl*.12,y*.24,0);b.head.rotation.set(n*.55-C.look-bp*.6-fl*.55+C.hurt*.1,y*.22+Math.sin(t*.53)*.02,C.tilt);b.jaw.rotation.x=C.jaw;
   ['t1','t2','t3','t4'].forEach((k,i)=>{b[k].rotation.set((i?-.04:.02)*(1-fl)+Math.sin(t*1.1-i*.7)*.03-fl*up*.10*(i+1)*.5-C.pitch*(i?0:.8)+C.low*(i===0?-.16:i===3?.12:.05),Math.sin(t*.7-i*.8)*(.07+C.tail*.12)+C.tail*.18,0)});
   b.hips.updateMatrixWorld?.call(b.hips,true);const inv=k.matrixWorld;for(const s of['l','r'])for(const f of['a','h']){q.setFromMatrixPosition(b[s+f+'1'].matrixWorld);k.worldToLocal(q);leg(s,f,q.y,q.z,f==='a'?bp:C.pitch,fl)}
   for(const s of['l','r']){const x=s==='l'?1:-1,drag=s==='r'?C.hurt:C.hurt*.25,f=cl(C.fold-drag*.38),a=Math.sin(ph)*C.flap,a2=Math.sin(ph-.75)*C.flap,a3=Math.sin(ph-1.35)*C.flap,g=1-f;
    b[s+'w1'].rotation.set(f*.10,x*f*1.12-x*g*.05,x*(-f*.34+g*(a*.62+.06)-drag*.42),'YZX');b[s+'w2'].rotation.set(0,-x*f*2.28,x*(f*.10+g*a2*.42-g*.12-drag*.25),'YZX');b[s+'w3'].rotation.set(f*.05,x*f*2.05,x*(g*a3*.36-f*.12),'YZX');
    b[s+'f1'].rotation.set(0,x*f*1.02,-x*f*.22+x*g*a3*.2);b[s+'f2'].rotation.set(0,x*f*.40,x*g*a3*.16);b[s+'f3'].rotation.set(0,0,x*g*a3*.10+x*f*.05)}
   const sh=cl(C.shut);lids.forEach((w,i)=>{w.rotation.x=.34+sh*1.25})}}}
/* a dark travelling cloak with a hood. It hangs on the bones of a hero: the hood on the head, the cloth on the chest */
function cloak(r,o={}){const n=36,h=20,P=[],I=[],K=[],len=o.len||1.02,R=o.r||.30,c=o.color||'#23262f',top=o.top||0;
 for(let j=0;j<=h;j++){const v=j/h;for(let i=0;i<=n;i++){const u=i/n,gap=.10+v*.05,a=mix(gap,Math.PI*2-gap,u),fd=1+Math.sin(a*9+Math.sin(a*3)*2)*.055*v*1.4,q=v<.16?mix(.42,1,Math.sin(v/.16*Math.PI/2)):1+(v-.16)*1.05;P.push(Math.sin(a)*R*q*fd*1.12,top-v*len+(v<.16?.0:0),Math.cos(a)*R*q*fd*.92);K.push(v)}}
 for(let j=0;j<h;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;I.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}
 const geo=(P,I,K)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(K)g.setAttribute('k',new T.Float32BufferAttribute(K,1));g.setIndex(I);g.computeVertexNormals();return g};
 const U={t:{value:0},w:{value:.3},b:{value:0}},mat=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.95,side:T.DoubleSide,userData:{lin:1}});mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{cT:U.t,cW:U.w,cB:U.b});s.vertexShader='attribute float k;uniform float cT,cW,cB;varying vec3 cP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncP=position;{float q=k*k;transformed.z-=q*(cB*.75+cW*(.10+.06*sin(cT*2.3+position.x*7.)));transformed.x+=q*cW*.10*sin(cT*1.9+position.z*8.+k*4.);transformed.y+=q*cB*.30;}');
  s.fragmentShader='varying vec3 cP;float ch(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float w=ch(floor(cP.xy*160.))*.22+ch(floor(cP.zy*60.))*.14;diffuseColor.rgb*=.74+w;}').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float f=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.);totalEmissiveRadiance+=vec3(.09,.13,.22)*f*.6;}')};mat.customProgramCacheKey=()=>'nkCloak';
 const g=new T.Group(),cape=new T.Mesh(geo(P,I,K),mat);cape.castShadow=cape.receiveShadow=true;cape.frustumCulled=false;g.add(cape);
 /* the hood: an egg that is open in front, with a rim that shades the face */
 const HP=[],HI=[],HK=[],hr=o.hood||.215;for(let j=0;j<=16;j++){const v=j/16;for(let i=0;i<=26;i++){const a=(i/26-.5)*Math.PI*2*.80+Math.PI,y=Math.cos(v*Math.PI*.80),s=Math.sin(v*Math.PI*.80),rim=Math.pow(Math.abs(i/26-.5)*2,6);HP.push(Math.sin(a)*s*hr*(1.05-rim*.10),y*hr*1.18+(v<.3?.02:0)-Math.max(0,v-.75)*hr*.6,Math.cos(a)*s*hr*1.12+rim*hr*.16-(1-v)*hr*.12);HK.push(0)}}
 for(let j=0;j<16;j++)for(let i=0;i<26;i++){const q=j*27+i;HI.push(q,q+27,q+1,q+1,q+27,q+28)}const hood=new T.Mesh(geo(HP,HI,HK),mat);hood.castShadow=hood.receiveShadow=true;hood.frustumCulled=false;
 return {cape:g,hood,U,mat}}
window.nkDrake={init(t){T=t},free(){D?.c.dispose();D?.n.dispose()},load,make,cloak};
})();
