// Kathmandu Dash: Momo Run — scene. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   2. SCENE SETUP
   ===================================================================== */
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
// the sky as a dome drawn through the same tone mapping as the fog, so the horizon has no seam (linear colour only)
const skyDome=LINEAR?new THREE.Mesh(new THREE.SphereGeometry(600,16,8),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false})):null;
if(skyDome){skyDome.material.color=skyCol; skyDome.frustumCulled=false; skyDome.renderOrder=-1; scene.add(skyDome); scene.background=null;}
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
