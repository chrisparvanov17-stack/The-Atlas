// The painted look: two steps of light, a soft bright edge, thin coloured outlines. Everything in the world shares the same air.
import * as T from './lib/three.js';
export const AIR={t:{value:0},eye:{value:new T.Vector3()},sun:{value:new T.Vector3(.45,.55,.35).normalize()},wind:{value:1},hero:{value:new T.Vector3()},grey:{value:0},mist:{value:.006},low:{value:new T.Color('#cfe6f5')},glow:{value:new T.Color('#ffe2b0')},near:{value:60},far:{value:620},lamp:{value:new T.Vector4(0,-99,0,0)}};
// light falls in steps, and shadow is never grey: cool violet on things, a warm red edge where light bleeds through skin
const strip=c=>{const t=new T.DataTexture(new Uint8Array(c.flatMap(q=>[...q,255])),c.length,1,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t};
const RAMP={world:strip([[52,58,104],[62,68,116],[92,92,136],[214,204,196],[246,240,230],[255,255,255]]),skin:strip([[84,84,128],[98,92,134],[150,116,134],[222,196,184],[246,236,226],[255,255,255]])};
export const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3)*.08;}`;
export const HEAD=`uniform float aT,aNear,aFar,aGrey,aMist;uniform vec3 aEye,aSun,aLow,aGlow,aHero;uniform vec4 aLamp;varying vec3 vW;\n`;
// distance turns into coloured light, low places fill with mist, the grey takes the colour out, the lantern gives it back
export const AIRED=`{vec3 d=vW-aEye;float l=length(d);float f=1.-exp(-pow(max(l-aNear,0.)/aFar,1.25)*2.2);float hz=exp(-max(vW.y+2.,0.)*.055);f=1.-(1.-f)*exp(-l*hz*aMist);f*=clamp(1.02-max(vW.y-aEye.y-10.,0.)*.0032,.30,1.);
float s=pow(max(dot(d/max(l,.001),aSun),0.),10.);vec3 air=mix(aLow,aGlow,s*.55);
if(aGrey>.001){float g=dot(gl_FragColor.rgb,vec3(.3,.59,.11));float k=aGrey*smoothstep(aLamp.w*.7,aLamp.w+.01,distance(vW,aLamp.xyz));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(g*.9,g*.94,g)*.8+.03,k);air=mix(air,vec3(.55,.59,.65),k*.6);}
float w=aLamp.w>0.?exp(-distance(vW,aLamp.xyz)*.42)*.55:0.;gl_FragColor.rgb+=gl_FragColor.rgb*vec3(1.,.66,.25)*w*2.;gl_FragColor.rgb=mix(gl_FragColor.rgb,air,f);}`;
export function air(s){Object.assign(s.uniforms,{aT:AIR.t,aNear:AIR.near,aFar:AIR.far,aGrey:AIR.grey,aMist:AIR.mist,aEye:AIR.eye,aSun:AIR.sun,aLow:AIR.low,aGlow:AIR.glow,aHero:AIR.hero,aLamp:AIR.lamp});return s}
export function toon(o={}){
  const m=new T.MeshToonMaterial({color:o.color??'#fff',map:o.map||null,normalMap:o.nmap||null,gradientMap:RAMP[o.ramp||'world'],side:o.two?T.DoubleSide:T.FrontSide,vertexColors:!!o.vc,transparent:!!o.soft,alphaTest:o.cut||0,depthWrite:!o.soft});
  const rim=(o.rim??.5).toFixed(2),key=['toon',o.ramp||'',o.thru||0,rim,o.vert||'',o.frag||'',o.tint||''].join('|');m.customProgramCacheKey=()=>key;if(o.emissive){m.emissive=new T.Color(o.emissive);m.emissiveIntensity=o.power??1}
  m.onBeforeCompile=s=>{air(s);Object.assign(s.uniforms,o.uniforms||{});m.userData.s=s;
    s.vertexShader=(o.vhead||'')+HEAD+s.vertexShader.replace('#include <project_vertex>',`${o.vert||''}\n#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}`);
    s.fragmentShader=(o.fhead||'')+HEAD+NOISE+'\nfloat pT=0.;\n'+s.fragmentShader.replace('#include <gradientmap_pars_fragment>',T.ShaderChunk.gradientmap_pars_fragment.replace(/vec3\(\s*texture2D\(\s*gradientMap,\s*coord\s*\)\.r\s*\)/,'texture2D(gradientMap,coord+vec2(pT,0.)).rgb'))
      .replace('#include <color_fragment>','#include <color_fragment>\n#ifdef USE_MAP\n{float a=fbm(vMapUv*vec2(34.,90.)),b=fbm(vMapUv*vec2(130.,48.)+4.);diffuseColor.rgb*=.80+.40*smoothstep(.25,.75,a*.65+b*.35);diffuseColor.rgb*=mix(vec3(.93,.99,1.06),vec3(1.07,1.,.93),a);pT=(a-.5)*.34+(b-.5)*.22;}\n#endif\n'+(o.tint||''))
      .replace('#include <opaque_fragment>',`float rm=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.5);outgoingLight+=diffuseColor.rgb*mix(vec3(.7,.82,1.),aGlow,.5)*smoothstep(.3,.62,rm)*${rim};\n${o.ramp==='skin'?'{float ld=dot(diffuseColor.rgb,vec3(.3,.59,.11)),lo=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(outgoingLight,diffuseColor.rgb*lo/max(ld,.02),.62);}':''}\n${o.thru?`{float th=pow(max(dot(normalize(vW-aEye),aSun),0.),2.5);outgoingLight+=diffuseColor.rgb*aGlow*th*${o.thru.toFixed(2)};}`:''}\n{float hl=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));outgoingLight/=1.+max(hl-.62,0.)*1.15;}\n${o.frag||''}\n#include <opaque_fragment>${o.soft?'':'\ngl_FragColor.a=.5;'}`)
      .replace('#include <fog_fragment>',AIRED)};
  return m}
export function ink(mesh,w=.0022,c='#3b2a3a'){                         // outline that keeps about the same width on screen
  const m=new T.MeshBasicMaterial({color:c,side:T.BackSide});m.customProgramCacheKey=()=>'ink'+(mesh.isInstancedMesh?1:0);
  m.onBeforeCompile=s=>{air(s);s.uniforms.w={value:w};s.vertexShader='uniform float w;\n'+HEAD+s.vertexShader.replace('#include <project_vertex>',`{vec3 on=normal;
#ifdef USE_SKINNING
mat4 sk=boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w;on=(bindMatrixInverse*sk*bindMatrix*vec4(on,0.)).xyz;
#endif
float d=length((modelViewMatrix*vec4(transformed,1.)).xyz);transformed+=normalize(on)*w*clamp(d*.32,.55,7.);vW=(modelMatrix*vec4(transformed,1.)).xyz;}
#include <project_vertex>`);s.fragmentShader=HEAD+s.fragmentShader.replace('#include <fog_fragment>',AIRED)};
  const o=mesh.isSkinnedMesh?new T.SkinnedMesh(mesh.geometry,m):new T.Mesh(mesh.geometry,m);if(mesh.isSkinnedMesh)o.bind(mesh.skeleton,mesh.bindMatrix);
  if(mesh.morphTargetInfluences)o.morphTargetInfluences=mesh.morphTargetInfluences;o.frustumCulled=mesh.frustumCulled;o.castShadow=false;o.userData.ink=1;mesh.parent?mesh.parent.add(o):mesh.add(o);if(mesh.parent){o.position.copy(mesh.position);o.quaternion.copy(mesh.quaternion);o.scale.copy(mesh.scale)}return o}

// Real stone, soil and bark. tri: {a: picture, n: its bumps, s: size} is laid on from three sides, so any shape can wear it without a cut.
const TRI=`vec3 tw;vec3 tric(sampler2D m,float s){return texture2D(m,vW.zy*s).rgb*tw.x+texture2D(m,vW.xz*s).rgb*tw.y+texture2D(m,vW.xy*s).rgb*tw.z;}
vec3 trin(sampler2D m,float s,vec3 N,float k){vec2 a=(texture2D(m,vW.zy*s).xy*2.-1.)*k,b=(texture2D(m,vW.xz*s).xy*2.-1.)*k,c=(texture2D(m,vW.xy*s).xy*2.-1.)*k;return normalize(N+vec3(0.,a.y,a.x)*tw.x+vec3(b.x,0.,b.y)*tw.y+vec3(c.x,c.y,0.)*tw.z);}\n`;
export function real(o={}){const m=new T.MeshStandardMaterial({color:o.color??'#fff',map:o.map||null,normalMap:o.nmap||null,roughness:o.rough??.92,metalness:0,side:o.two?T.DoubleSide:T.FrontSide,alphaTest:o.cut||0});if(o.nk)m.normalScale.setScalar(o.nk);
  const t=o.tri,key=['real',t?t.s+'/'+(t.k??1):'',o.tint||'',o.bump||'',o.vert||'',o.thru||0,o.frag||''].join('|');m.customProgramCacheKey=()=>key;if(o.emissive){m.emissive=new T.Color(o.emissive);m.emissiveIntensity=o.power??1}
  m.onBeforeCompile=s=>{air(s);Object.assign(s.uniforms,o.uniforms||{});if(t)Object.assign(s.uniforms,{tA:{value:t.a},tN:{value:t.n}});
    s.vertexShader=(o.vhead||'')+HEAD+'varying vec3 vNw;\n'+s.vertexShader.replace('#include <project_vertex>',`${o.vert||''}\n#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;\n#endif\nvW=(modelMatrix*q).xyz;vNw=mat3(modelMatrix)*n;\n#ifdef USE_SKINNING\nvNw=mat3(modelMatrix)*objectNormal;\n#endif\n}`);
    s.fragmentShader=(o.fhead||'')+HEAD+NOISE+'\nvarying vec3 vNw;float pS;'+(t?'uniform sampler2D tA,tN;':'')+TRI+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nvec3 Nw=normalize(vNw);tw=pow(abs(Nw),vec3(5.));tw/=tw.x+tw.y+tw.z;\n${t?`diffuseColor.rgb*=tric(tA,${t.s.toFixed(4)});`:''}\n${o.tint||''}\n{vec3 st=vec3(dot(vW,vec3(.8,.5,.3)),dot(vW,vec3(-.35,.9,.2)),dot(vW,vec3(.2,-.3,.9)));float b1=fbm(vec2(st.x*.55+st.z*.3,st.y*2.6)),b2=fbm(vec2(st.x*2.2+7.,st.y*7.+st.z*2.));pS=(b1-.5)*.7+(b2-.5)*.45;diffuseColor.rgb*=1.+pS*.75;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(.72,.98,1.12),vec3(1.22,1.,.74),b1),.55);}`)
      .replace('#include <normal_fragment_maps>',(t||o.bump)?`{vec3 q=${o.bump||`trin(tN,${t.s.toFixed(4)},Nw,${(t.k??1).toFixed(2)})`};normal=normalize((viewMatrix*vec4(q,0.)).xyz);}`:'#include <normal_fragment_maps>')
      .replace('#include <opaque_fragment>',`${o.thru?`{float th=pow(max(dot(normalize(vW-aEye),aSun),0.),2.2);outgoingLight+=diffuseColor.rgb*aGlow*th*${o.thru.toFixed(2)};}`:''}\n{float e=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);outgoingLight+=diffuseColor.rgb*aGlow*smoothstep(.35,.75,e+pS*.4)*.35;}\n${o.frag||''}\n#include <opaque_fragment>`).replace('#include <fog_fragment>',AIRED)};return m}
