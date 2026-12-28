// The painted look: two steps of light, a soft bright edge, thin coloured outlines. Everything in the world shares the same air.
import * as T from './lib/three.js';
export const AIR={t:{value:0},eye:{value:new T.Vector3()},sun:{value:new T.Vector3(.45,.55,.35).normalize()},wind:{value:1},hero:{value:new T.Vector3()},grey:{value:0},low:{value:new T.Color('#cfe6f5')},glow:{value:new T.Color('#ffe2b0')},near:{value:60},far:{value:620},lamp:{value:new T.Vector4(0,-99,0,0)}};
// light falls in steps, and shadow is never grey: cool violet on things, a warm red edge where light bleeds through skin
const strip=c=>{const t=new T.DataTexture(new Uint8Array(c.flatMap(q=>[...q,255])),c.length,1,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t};
const RAMP={world:strip([[92,96,150],[104,106,158],[126,122,166],[236,226,218],[255,252,246],[255,255,255]]),skin:strip([[150,112,150],[168,120,146],[214,134,128],[255,216,196],[255,250,242],[255,255,255]])};
export const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3)*.08;}`;
export const HEAD=`uniform float aT,aNear,aFar,aGrey;uniform vec3 aEye,aSun,aLow,aGlow,aHero;uniform vec4 aLamp;varying vec3 vW;\n`;
// distance turns into coloured light, low places fill with mist, the grey takes the colour out, the lantern gives it back
export const AIRED=`{vec3 d=vW-aEye;float l=length(d);float f=1.-exp(-pow(max(l-aNear,0.)/aFar,1.25)*2.2);f*=clamp(1.05-(vW.y-aEye.y)*.0011,.25,1.);
float s=pow(max(dot(d/max(l,.001),aSun),0.),10.);vec3 air=mix(aLow,aGlow,s*.55);
if(aGrey>.001){float g=dot(gl_FragColor.rgb,vec3(.3,.59,.11));float k=aGrey*smoothstep(aLamp.w*.7,aLamp.w+.01,distance(vW,aLamp.xyz));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(g*.9,g*.94,g)*.8+.03,k);air=mix(air,vec3(.55,.59,.65),k*.6);}
float w=aLamp.w>0.?exp(-distance(vW,aLamp.xyz)*.42)*.55:0.;gl_FragColor.rgb+=gl_FragColor.rgb*vec3(1.,.66,.25)*w*2.;gl_FragColor.rgb=mix(gl_FragColor.rgb,air,f);}`;
export function air(s){Object.assign(s.uniforms,{aT:AIR.t,aNear:AIR.near,aFar:AIR.far,aGrey:AIR.grey,aEye:AIR.eye,aSun:AIR.sun,aLow:AIR.low,aGlow:AIR.glow,aHero:AIR.hero,aLamp:AIR.lamp});return s}
export function toon(o={}){
  const m=new T.MeshToonMaterial({color:o.color??'#fff',map:o.map||null,gradientMap:RAMP[o.ramp||'world'],side:o.two?T.DoubleSide:T.FrontSide,vertexColors:!!o.vc,transparent:!!o.soft,alphaTest:o.cut||0,depthWrite:!o.soft});
  const rim=(o.rim??.5).toFixed(2),key=['toon',o.thru||0,rim,o.vert||'',o.frag||'',o.tint||''].join('|');m.customProgramCacheKey=()=>key;if(o.emissive){m.emissive=new T.Color(o.emissive);m.emissiveIntensity=o.power??1}
  m.onBeforeCompile=s=>{air(s);Object.assign(s.uniforms,o.uniforms||{});m.userData.s=s;
    s.vertexShader=(o.vhead||'')+HEAD+s.vertexShader.replace('#include <project_vertex>',`${o.vert||''}\n#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}`);
    s.fragmentShader=(o.fhead||'')+HEAD+NOISE+'\n'+s.fragmentShader.replace('#include <gradientmap_pars_fragment>',T.ShaderChunk.gradientmap_pars_fragment.replace(/vec3\(\s*texture2D\(\s*gradientMap,\s*coord\s*\)\.r\s*\)/,'texture2D(gradientMap,coord).rgb'))
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(o.tint||''))
      .replace('#include <opaque_fragment>',`float rm=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.5);outgoingLight+=diffuseColor.rgb*mix(vec3(.7,.82,1.),aGlow,.5)*smoothstep(.3,.62,rm)*${rim};\n${o.thru?`{float th=pow(max(dot(normalize(vW-aEye),aSun),0.),2.5);outgoingLight+=diffuseColor.rgb*aGlow*th*${o.thru.toFixed(2)};}`:''}\n${o.frag||''}\n#include <opaque_fragment>`)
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
