/* Realistic stone: cliffs, sea pillars, rocks, path stones, walls and soil. The shapes and pictures are made in Blender by
   tools/rock (kit.py, tiles.py) and loaded only when a land needs them. window.nkRock */
(()=>{'use strict';
let T=null,P=null,V='';const G={},X={},M={},lin=c=>new T.Color(c).convertSRGBToLinear();
const pic=(n,srgb,rep)=>new Promise((ok,no)=>new T.TextureLoader().load(n,t=>{if(srgb)t.encoding=T.sRGBEncoding;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;ok(t)},undefined,()=>no(new Error(n))));
/* the four pictures and the shapes; a slow phone gets the half size */
async function get(q){const d='assets/rock/',e=(q>1?'-lo':'')+'.webp'+V,[b,...t]=await Promise.all([fetch(d+'kit.bin'+V).then(r=>{if(!r.ok)throw new Error('kit '+r.status);return r.arrayBuffer()}),pic(d+'kit'+e,1),pic(d+'kit-n'+e),pic(d+'wall'+e,1,1),pic(d+'wall-n'+e,0,1),pic(d+'soil'+e,1,1),pic(d+'soil-n'+e,0,1)]);['kit','kitN','wall','wallN','soil','soilN'].forEach((k,i)=>X[k]=t[i]);
 const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));for(const k in h){const [at,v,i]=h[k];let o=4+n+at;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,o,v*3),3));o+=v*12;g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,o,v*4),4,true));o+=v*4;g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,o,v*2),2,true));o+=v*4;g.setIndex(new T.BufferAttribute(new Uint16Array(b,o,i),1));g.computeBoundingBox();g.computeBoundingSphere();G[k]=g}return true}
/* true when all is there; without it the land keeps its older stones */
const load=q=>P||(P=get(q).catch(e=>{console.warn('nkRock',e.message);P=null;return false}));
/* the bare rock of the caves, only when somebody goes under the ground */
let Q=null;const cave=q=>Q||(Q=Promise.all([pic('assets/rock/cave'+(q>1?'-lo':'')+'.webp'+V,1,1),pic('assets/rock/cave-n'+(q>1?'-lo':'')+'.webp'+V,0,1)]).then(t=>{X.cave=t[0];X.caveN=t[1];return true}).catch(e=>{console.warn('nkRock',e.message);Q=null;return false}));
/* wet: below this height the stone is dark and shiny from the sea. haze: how much of the fog far stones take */
function mat(o={}){const k=JSON.stringify(o);if(M[k])return M[k];const s=o.wall,m=new T.MeshStandardMaterial({color:lin(o.c||'#ffffff'),map:o.wall==='cave'?X.cave:s?X.wall:X.kit,normalMap:o.wall==='cave'?X.caveN:s?X.wallN:X.kitN,roughness:o.r||.9,userData:{lin:1}});m.normalScale.setScalar(o.n||1);m.color.multiplyScalar(o.k||(s?1.25:1.35));
 m.onBeforeCompile=h=>{h.uniforms.uWy={value:o.wet??-1e3};h.uniforms.uDt={value:X.soilN};h.uniforms.uWn={value:X.wallN};h.vertexShader='varying vec3 vWq;\n'+h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWq=(modelMatrix*q).xyz;}');
  h.fragmentShader='varying vec3 vWq;uniform float uWy;uniform sampler2D uWn;float kWt=0.;\n'+h.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {kWt=1.-smoothstep(uWy,uWy+2.6,vWq.y);${s?'':'float a=texture2D(uWn,vWq.xz*.19+vWq.y*.11).b,b=texture2D(uWn,vec2(vWq.x+vWq.z,vWq.y)*.63).b;diffuseColor.rgb*=.62+.5*a*.6+.5*b*.8;'}/* painted stone: two clear tones, light on top, cool below */
vec3 vq=max(diffuseColor.rgb,vec3(.0001));float ql=dot(texelColor.rgb,vec3(.3,.5,.2));vec3 qc=diffuse*vec3(.50,.455,.415);diffuseColor.rgb=mix(qc*mix(vec3(.62,.66,.80),vec3(1.12,1.06,.96),smoothstep(.10,.26,ql))*mix(.93,1.07,smoothstep(.30,.36,ql)),vq,.18);diffuseColor.rgb*=1.-.45*kWt;}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.32,kWt);')
  .replace('#include <normal_fragment_maps>',s?'#ifdef USE_NORMALMAP\nvec3 mapN=vec3(texture2D(normalMap,vUv).xy*2.-1.,0.);mapN.z=sqrt(max(1.-dot(mapN.xy,mapN.xy),.05));mapN.xy*=normalScale;normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);\n#endif':'#include <normal_fragment_maps>')
  .replace('#include <fog_fragment>','#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,fogDepth)*'+(o.haze??1).toFixed(2)+');\n#endif')};m.customProgramCacheKey=()=>'rock'+(s?1:0)+(o.haze??1);return M[k]=m}
window.nkRock={init(t,v){T=t;V=v||'';return this},load,cave,mat,geo:(n,far)=>G[n+(far?'_':'')],tex:X,ok:()=>!!G.rock0};
})();
