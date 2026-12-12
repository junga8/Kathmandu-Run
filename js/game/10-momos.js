// Kathmandu Dash: Momo Run — momos. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   10. MOMOS — 4 varieties in one InstancedMesh
   ===================================================================== */
const MOMO_TYPES=KDCore.MOMO_TYPES;   // see js/core/score.js
const MAX_MOMOS=340;
const momoGeo=new THREE.LatheGeometry([[0,0],[0.2,0],[0.27,0.05],[0.29,0.11],[0.26,0.18],[0.19,0.25],[0.11,0.3],[0.05,0.35],[0.03,0.41],[0,0.42]].map(p=>new THREE.Vector2(p[0]*1.15,p[1]*1.15)),10);
momoGeo.translate(0,-0.24,0);
const momoMat=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x2a2010});
const momoMesh=new THREE.InstancedMesh(momoGeo,momoMat,MAX_MOMOS);
momoMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); momoMesh.frustumCulled=false; world.add(momoMesh);
const MM={act:new Uint8Array(MAX_MOMOS),type:new Uint8Array(MAX_MOMOS),d:new Float64Array(MAX_MOMOS),x:new Float32Array(MAX_MOMOS),y:new Float32Array(MAX_MOMOS)};
const ZERO_M=new THREE.Matrix4().makeScale(0,0,0), dummy=new THREE.Object3D(), _col=new THREE.Color();
for(let i=0;i<MAX_MOMOS;i++){momoMesh.setMatrixAt(i,ZERO_M);momoMesh.setColorAt(i,_col.set(0xf6ecd4));}
let momoCursor=0, momoReal=false;
const slotType=new Int8Array(MAX_MOMOS).fill(-1);   // the kind each drawn slot is coloured for (only live momos are drawn, packed at the front)
/** Swap the hand-made teardrop for one real momo, cut from seirogan's scan of a plate of Kathmandu momos (pleats and
 *  twisted top included, about 490 triangles). Its colours come from the scan; each kind of momo still tints it. */
function useMomoModel(){
  momoReal=true; const g=fitModel(MODELS.momopick.geo,{h:0.5}); g.translate(0,-0.24,0);
  momoMesh.geometry=g; momoMat.vertexColors=true; momoMat.color.set(0xffffff).multiplyScalar(1.12); momoMat.needsUpdate=true;
}
function rollMomoType(){return KDCore.rollMomoType(Math.random());}
function addMomo(d,x,y,type,noCount){
  if(type===undefined) type=0;
  for(let n=0;n<MAX_MOMOS;n++){const i=(momoCursor+n)%MAX_MOMOS;if(!MM.act[i]){MM.act[i]=1;MM.type[i]=type;MM.d[i]=d;MM.x[i]=x;MM.y[i]=y;
    momoCursor=i+1; if(!noCount&&mode==='level'&&d<finishD)lvlMomoTotal++; return;}}
}
function lineType(){const r=Math.random();return r<0.12?1:r<0.2?2:0;}
function momoLine(d0,lane,n,y=0.6,gap=2.0){const t=lineType();for(let i=0;i<n;i++)addMomo(d0+i*gap,LANES[lane],y,(Math.random()<0.02)?3:t);}
function momoArc(dc,lane,n=7){const spread=clamp(speed*0.62,7,16),t=lineType();for(let i=0;i<n;i++){const u=-1+2*i/(n-1);addMomo(dc+u*spread/2,LANES[lane],0.6+1.25*(1-u*u),i===3&&Math.random()<0.15?3:t);}}
function clearMomos(){MM.act.fill(0);momoMesh.count=0;for(let i=0;i<MAX_MOMOS;i++)momoMesh.setMatrixAt(i,ZERO_M);momoMesh.instanceMatrix.needsUpdate=true;}
