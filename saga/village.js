// The last village with lights. Everything still is one finished piece from Blender (tools/saga/village/build.py): form, colour and light in every point. Here: air, moon, mist, wet stones, living lamps.
import * as T from './lib/three.js';import {AIR,NOISE,air,HEAD,AIRED} from './look.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const streetX=z=>{const y=-z;return 1.9*Math.sin(y*.075)+.5*Math.sin(y*.19)},streetY=z=>{const y=-z;return(y<0?y*.07:Math.min(y,30)*.115)+Math.max(0,y-34)*.02};
export const floor=(x,z)=>streetY(z)+.03;
export async function loadVillage(dir='./art/vil/'){const tx=['plaster','planks','beam','cobble','stone','clay','rock','earth','cloth'],L=new T.TextureLoader();const[b,...t]=await Promise.all([fetch(dir+'street.bin').then(r=>r.arrayBuffer()),...tx.map(n=>L.loadAsync(dir+n+'.webp'))]);const M={};tx.forEach((n,i)=>{const q=t[i];q.colorSpace=T.SRGBColorSpace;q.wrapS=q.wrapT=T.RepeatWrapping;q.anisotropy=8;M[n]=q});return{b,M}}
export class Village{
  constructor(S,{b,M},q={}){this.S=S;this.q=q;const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;this.lamps=h.lamps.map(l=>({p:V(l[0],l[1],l[2]),w:l[3]}));
    // the eight strongest lamps near the eye shine back from wet stones
    this.wet={value:Array.from({length:8},()=>new T.Vector4(0,-99,0,0))};
    for(const k in h){if(k==='order'||k==='lamps')continue;const d=h[k],v=d.v;let a=o+d.at;const g=new T.BufferGeometry(),s=V(...d.max).sub(V(...d.min));g.setAttribute('position',new T.BufferAttribute(new Uint16Array(b.slice(a,a+v*8)),4,true));a+=v*8;g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,a,v*4),4,true));a+=v*4;g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b.slice(a,a+v*4)),2,true));a+=v*4;g.setAttribute('light',new T.BufferAttribute(new Uint8Array(b,a,v*4),4,true));a+=v*4;g.setIndex(new T.BufferAttribute(new Uint32Array(b.slice(a,a+d.i*4)),1));
      const m=new T.Mesh(g,this.paint(k,M[k],d.um));m.position.set(...d.min);m.scale.copy(s);m.frustumCulled=false;m.matrixAutoUpdate=false;m.updateMatrix();S.add(m)}
    this.sky();this.halos();this.mist()}
  paint(k,map,um){const wet={cobble:1,earth:.35,stone:.12,clay:.22,rock:.05}[k]||0,m=new T.ShaderMaterial({side:k==='leaf'||k==='cloth'?T.DoubleSide:T.FrontSide,defines:{...(map?{MAP:1}:{}),...(wet?{WET:wet.toFixed(2)}:{}),...(k==='glow'?{GLOW:1}:{}),...(k==='leaf'||k==='cloth'?{SWAY:1}:{})},uniforms:air({uniforms:{map:{value:map||null},um:{value:um},wl:this.wet}}).uniforms,
    vertexShader:HEAD+'attribute vec4 light;uniform float um;varying vec2 vU;varying vec3 vL,vN;void main(){vec4 p=modelMatrix*vec4(position,1.);\n#ifdef SWAY\np.xyz+=vec3(sin(aT*1.3+p.x*2.+p.z),.3*sin(aT*1.7+p.z*3.),cos(aT*1.1+p.z*2.))*.018;\n#endif\nvW=p.xyz;vU=uv*um;vN=normal;vL=light.rgb*light.rgb*4.;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:NOISE+HEAD+`uniform sampler2D map;uniform vec4 wl[8];varying vec2 vU;varying vec3 vL,vN;void main(){vec3 c=vL;
#ifdef GLOW
c*=.92+.08*sin(aT*7.+floor(vW.x*2.)*3.1+floor(vW.z*2.)*5.7);gl_FragColor=vec4(c,1.);
#else
vec3 n=normalize(vN),e=normalize(aEye-vW);vec3 tx=vec3(1.);
#ifdef MAP
tx=texture2D(map,vU).rgb;float big=fbm(vW.xz*.35+vW.y*.4);c*=tx*(.8+.4*big);
#endif
#ifdef WET
{float g=dot(tx,vec3(.33)),pud=smoothstep(.60,.68,fbm(vW.xz*.62+3.))*smoothstep(.75,.95,n.y);vec3 nn=normalize(n+vec3(dFdx(g),0.,dFdy(g))*(1.-pud)*3.);vec3 r=reflect(-e,nn);vec3 sp=vec3(0.);for(int i=0;i<8;i++){vec3 l=wl[i].xyz-vW;float d=length(l);l/=d;float a=max(dot(r,l),0.);sp+=vec3(1.,.52,.2)*wl[i].w*(pow(a,18.)*.35+pow(a,mix(70.,420.,pud))*mix(1.,3.,pud))/(1.+d*d*.22);}float fr=.25+.75*pow(1.-max(dot(nn,e),0.),3.);c=mix(c,c*.55,pud);c+=sp*WET*fr*.55+vec3(.05,.10,.20)*pud*fr*.8*WET;}
#endif
// a cool edge of moonlight on what looks up
{float r=pow(1.-max(dot(n,e),0.),3.)*max(n.y*.6+.4,0.);c+=c*r*.9+tx*vec3(.10,.17,.32)*r*.35;}
gl_FragColor=vec4(c,1.);
#endif
${AIRED}}`});return m}
  sky(){const m=this.skm=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:AIR.t,moon:{value:V(.03,.385,-.92).normalize()}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',fragmentShader:NOISE+`varying vec3 d;uniform float t;uniform vec3 moon;void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 c=mix(vec3(.075,.17,.30),vec3(.012,.026,.075),pow(h,.55));float m=dot(n,moon);c+=vec3(.16,.30,.50)*pow(max(m,0.),9.)*.55;vec2 q=n.xz/(n.y+.22);float s=h21(floor(q*170.));c+=vec3(.7,.85,1.)*step(.9965,s)*(.4+.6*sin(t*2.+s*900.))*smoothstep(.1,.5,h)*.7;
vec2 cu=q*1.25+vec2(t*.004,0.);float f=fbm(cu+fbm(cu*1.7)*.9),k=smoothstep(.42,.72,f);float lit=clamp((fbm(cu+moon.xz*.22+.02)-f)*-3.+.45,0.,1.);vec3 cl=mix(vec3(.018,.042,.10),vec3(.30,.44,.60),lit*pow(max(m,0.),2.)*.9+.08);float disc=smoothstep(.9968,.9973,m);vec3 mc=vec3(1.25,1.32,1.35)*(.78+.3*fbm(n.xy*46.));c=mix(c,mc,disc*(1.-k*.75));c=mix(c,cl,k*.82*smoothstep(.02,.22,n.y));c+=vec3(.35,.5,.7)*pow(max(m,0.),240.)*.5;gl_FragColor=vec4(c,1.);}`});const o=new T.Mesh(new T.SphereGeometry(900,40,24),m);o.frustumCulled=false;o.renderOrder=-10;this.S.add(o);
    AIR.low.value.set('#12305a');AIR.glow.value.set('#3b6aa6');AIR.sun.value.copy(m.uniforms.moon.value);AIR.near.value=26;AIR.far.value=330;AIR.mist.value=.0035;AIR.lamp.value.set(0,-99,0,0)}
  halos(){const L=this.lamps.filter(l=>l.w>20),g=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1);g.index=b.index;g.setAttribute('position',b.attributes.position);const a=new Float32Array(L.length*4);L.forEach((l,i)=>a.set([l.p.x,l.p.y,l.p.z,l.w/40],i*4));g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=L.length;
    const o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:AIR.t},vertexShader:'attribute vec4 a;uniform float t;varying vec2 v;varying float k;void main(){v=position.xy*2.;k=.9+.1*sin(t*9.+a.x*7.)*sin(t*5.3+a.z);vec4 m=viewMatrix*vec4(a.xyz,1.);m.z+=.25;m.xy+=position.xy*3.4*sqrt(a.w);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec2 v;varying float k;void main(){float d=length(v);float a=pow(max(1.-d,0.),2.6);gl_FragColor=vec4(vec3(1.,.50,.17)*a*k*.42,1.);}'}));o.frustumCulled=false;o.renderOrder=6;this.S.add(o)}
  mist(){const n=26,g=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1);g.index=b.index;g.setAttribute('position',b.attributes.position);const a=new Float32Array(n*4);let s=31;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const far=i>13,z=far?-38-r()*30:6-r()*44;a.set([far?(r()-.5)*70:streetX(z)+(r()-.5)*5,(far?4+r()*9:streetY(z)+.7+r()*1.2),z,far?22+r()*18:5+r()*5],i*4)}g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
    const o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:AIR.t},vertexShader:'attribute vec4 a;uniform float t;varying vec2 v;varying float s,d;void main(){v=position.xy*2.;s=a.x*3.+a.z;vec4 m=viewMatrix*vec4(a.xyz+vec3(sin(t*.06+a.z)*1.5,0.,0.),1.);d=-m.z;m.xy+=position.xy*vec2(a.w*1.6,a.w*.55);gl_Position=projectionMatrix*m;}',fragmentShader:NOISE+'uniform float t;varying vec2 v;varying float s,d;void main(){float a=smoothstep(1.,.1,length(v))*fbm(v*vec2(2.2,1.3)+vec2(s+t*.05,s));vec3 c=mix(vec3(.30,.21,.15),vec3(.09,.19,.34),smoothstep(12.,42.,d));gl_FragColor=vec4(c,a*.5*smoothstep(2.,9.,d));}'}));o.frustumCulled=false;o.renderOrder=5;this.S.add(o)}
  tick(dt,p){AIR.hero.value.copy(p);if(!this.next||p.distanceTo(this.next)>1.5){this.next=p.clone();const L=this.lamps.filter(l=>l.w>20).sort((a,b)=>a.p.distanceToSquared(p)-b.p.distanceToSquared(p)).slice(0,8);L.forEach((l,i)=>this.wet.value[i].set(l.p.x,l.p.y,l.p.z,l.w/40));this.near=L}}
}
