// Kathmandu Dash: Momo Run — scene. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   2. SCENE SETUP
   ===================================================================== */
/* Streets that bend. Real Kathmandu lanes are never straight, so the far end of the road swings left and right and dips and climbs as you
   run, while the ground under your feet (the first 12 m) stays exactly straight: the lanes play the same. Every vertex is pushed
   aside by how far away it is. The two bend numbers ride in two unused corners of the camera's projection matrix, so every
   material gets them without a uniform of its own (bendCamera, called just before each frame is drawn). */
const BEND_GLSL='{ float bz=clamp(-mvPosition.z-12.,0.,180.); mvPosition.xy+=projectionMatrix[3].xy*(bz*bz/(1.+bz/110.)); }', UNBEND_GLSL='\n gl_Position.xy-=projectionMatrix[3].xy;';
{const C=THREE.ShaderChunk, G='gl_Position = projectionMatrix * mvPosition;'; C.project_vertex=C.project_vertex.replace(G,BEND_GLSL+'\n'+G+UNBEND_GLSL);
  const S=THREE.ShaderLib.sprite; S.vertexShader=S.vertexShader.replace(G,BEND_GLSL+'\n'+G+UNBEND_GLSL);}
const bend={x:0,y:0};
function bendCamera(){const e=camera.projectionMatrix.elements; e[12]=bend.x; e[13]=bend.y;}
let DPR=Math.min(window.devicePixelRatio||1,1.75);
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:DPR<1.5||COARSE,powerPreference:'high-performance'});}   // phones smooth edges too: their tile-based GPUs do it almost free
catch(e){const er=document.getElementById('err');er.style.display='block';er.textContent='This device or browser cannot run 3D graphics (WebGL). Try an up-to-date Safari, Chrome or Firefox.';document.getElementById('loading').style.display='none';throw e;}
renderer.setPixelRatio(SAVE.set.saver?1:DPR);
renderer.setSize(innerWidth,innerHeight);
if(LINEAR){renderer.outputEncoding=THREE.sRGBEncoding; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.22;}   // filmic: see LINEAR in 01-base.js
document.getElementById('game').appendChild(renderer.domElement);
/* The GPU can drop the WebGL context (Android app switching, a driver reset). Three.js re-uploads everything when it comes back;
 * meanwhile the run pauses so nobody plays blind, and the canvas never stays black. */
let ctxLost=false;
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();ctxLost=true;if(typeof interrupted==='function')interrupted();},false);
renderer.domElement.addEventListener('webglcontextrestored',()=>{ctxLost=false;},false);
const MAX_ANISO=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const scene=new THREE.Scene();
const skyCol=new THREE.Color(0xffc890);
scene.background=skyCol;
scene.fog=new THREE.Fog(0xffc890,45,140);
let baseFov=62;
const camera=new THREE.PerspectiveCamera(baseFov,innerWidth/innerHeight,0.1,700);
camera.position.set(0,3,8.2);
// the sky as a dome, drawn through the same tone mapping as everything else (linear colour only). 13-lighting.js gives the fog the colour it ends up on screen, so the horizon has no seam
const skyDome=LINEAR?new THREE.Mesh(new THREE.SphereGeometry(600,16,8),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false})):null;
/* The horizon has the fog's colour; higher up it deepens to `top`, with a few long thin clouds across it. All in the dome's own shader: no extra draw call. */
const SKY={top:{value:new THREE.Color(0x6f9fd8)},cloud:{value:new THREE.Color(0xffffff)},amt:{value:.4},pan:{value:0},map:{value:null}};
if(skyDome){skyDome.material.color=skyCol; skyDome.frustumCulled=false; skyDome.renderOrder=-3; scene.add(skyDome); scene.background=null;
  skyDome.material.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{skyTop:SKY.top,cloudC:SKY.cloud,cloudA:SKY.amt,cloudP:SKY.pan,cloudMap:SKY.map});
    sh.vertexShader='varying vec3 vDir;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  vDir=position;');
    sh.fragmentShader='varying vec3 vDir;\nuniform vec3 skyTop,cloudC;\nuniform float cloudA,cloudP;\nuniform sampler2D cloudMap;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
  vec3 sd=normalize(vDir); float su=clamp(sd.y*1.7,0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,skyTop,su*(2.-su));
  if(sd.z<-.1){vec2 sq=sd.xy/-sd.z; diffuseColor.rgb=mix(diffuseColor.rgb,cloudC,texture2D(cloudMap,vec2(sq.x*.26+cloudP,sq.y*.9)).r*cloudA*smoothstep(0.,.14,sq.y));}`);};}
const world=new THREE.Group(); scene.add(world);
const hemi=new THREE.HemisphereLight(0xfff1d6,0x7a5a48,0.7); scene.add(hemi);
const sunLight=new THREE.DirectionalLight(0xffe0b0,0.9); sunLight.position.set(-30,60,25); scene.add(sunLight);
const headlamp=new THREE.PointLight(0xfff0c8,0,28,1.2); scene.add(headlamp);
const frontLight=new THREE.PointLight(0xfff4e0,0,8,1.5); scene.add(frontLight);   // softly lights the runner on the select screen
function onResize(){
  const w=innerWidth,h=innerHeight,a=w/h;
  renderer.setSize(w,h); camera.aspect=a;
  baseFov=a<1?62+(1-a)*32:62; camera.fov=baseFov; camera.updateProjectionMatrix();
}
addEventListener('resize',onResize);
addEventListener('orientationchange',()=>setTimeout(onResize,250));
onResize();
