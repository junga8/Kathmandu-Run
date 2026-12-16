// Kathmandu Dash: Momo Run — momos. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   10. MOMOS — 4 varieties in one InstancedMesh
   ===================================================================== */
const MOMO_TYPES=KDCore.MOMO_TYPES;   // see js/core/score.js
const MAX_MOMOS=340;
/** A Kathmandu momo, modelled in code: a round, squat base, pleats twisting up from the belly and gathered into a small
 *  flat knot on top. Grooves are shaded darker through vertex colours, so the pleats read at a distance. 1,040 triangles;
 *  lite is the same momo in 144, for the ones further than MOMO_NEAR metres, where nobody can tell. */
const MOMO_NEAR=24;
function buildMomoGeo(lite){
  const PLEATS=lite?6:10, PER=lite?2:4, COLS=PLEATS*PER, H=0.5, R=0.3, TWIST=1.5;
  // the side profile from the bottom rim to the knot: [height 0..1, radius 0..1, pleat depth 0..1]
  const PROF=[[0,0.82,0],[0.04,0.95,0.12],[0.11,1.0,0.4],[0.2,0.99,0.7],[0.3,0.94,0.9],[0.41,0.84,1],[0.52,0.7,1],[0.62,0.54,0.95],[0.71,0.4,0.75],[0.79,0.3,0.45],[0.86,0.24,0.15],[0.96,0.22,0],[1,0.18,0]].filter((_,i)=>!lite||[0,2,4,6,9,12].includes(i));
  const pos=[], col=[], idx=[];
  // each column of vertices follows one line of the pleats as it twists upward, so ridges and grooves stay clean lines
  const ring=(y,r,depth)=>{const base=pos.length/3, tw=TWIST*Math.pow(y,1.3);
    for(let c=0;c<COLS;c++){const th=c/COLS*Math.PI*2-tw;
      const u=Math.abs(Math.sin(Math.PI*(c%PER)/PER));   // 0 in a groove (sharp), 1 on a ridge (round)
      const rr=r*(1+0.18*depth*(u-0.6));
      pos.push(Math.cos(th)*rr*R, y*H, Math.sin(th)*rr*R);
      const sh=1-0.3*depth*Math.pow(1-u,2)-0.08*(1-y); col.push(sh,sh,sh*0.97);}
    return base;};
  const bottom=pos.length/3; pos.push(0,0,0); col.push(0.8,0.8,0.78);
  const rings=PROF.map(p=>ring(p[0],p[1],p[2]));
  const top=pos.length/3; pos.push(0,H,0); col.push(0.86,0.86,0.83);
  for(let c=0;c<COLS;c++){const c2=(c+1)%COLS;
    idx.push(bottom,rings[0]+c,rings[0]+c2);
    for(let k=0;k<rings.length-1;k++){const a=rings[k]+c,b=rings[k]+c2,d=rings[k+1]+c,e=rings[k+1]+c2; idx.push(a,d,b, b,d,e);}
    const L=rings[rings.length-1]; idx.push(top,L+c2,L+c);}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.setIndex(idx); g.computeVertexNormals(); g.translate(0,-0.24,0); return g;
}
const momoMat=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x2a2010,vertexColors:true});
const [momoMesh,momoFar]=[false,true].map(lite=>{const m=new THREE.InstancedMesh(buildMomoGeo(lite),momoMat,MAX_MOMOS); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled=false; world.add(m); return m;});
const MM={act:new Uint8Array(MAX_MOMOS),type:new Uint8Array(MAX_MOMOS),d:new Float64Array(MAX_MOMOS),x:new Float32Array(MAX_MOMOS),y:new Float32Array(MAX_MOMOS)};
const ZERO_M=new THREE.Matrix4().makeScale(0,0,0), dummy=new THREE.Object3D(), _col=new THREE.Color();
for(let i=0;i<MAX_MOMOS;i++)for(const m of [momoMesh,momoFar]){m.setMatrixAt(i,ZERO_M);m.setColorAt(i,_col.set(0xf6ecd4));}
momoMesh.count=momoFar.count=0;   // only now: three.js makes the colour list as long as `count` was when the first colour was set
let momoCursor=0;
const slotType=new Int8Array(MAX_MOMOS).fill(-1), farType=new Int8Array(MAX_MOMOS).fill(-1);   // the kind each drawn slot is coloured for (only live momos are drawn, packed at the front)
function rollMomoType(){return KDCore.rollMomoType(Math.random());}
function addMomo(d,x,y,type,noCount){
  if(type===undefined) type=0;
  for(let n=0;n<MAX_MOMOS;n++){const i=(momoCursor+n)%MAX_MOMOS;if(!MM.act[i]){MM.act[i]=1;MM.type[i]=type;MM.d[i]=d;MM.x[i]=x;MM.y[i]=y;
    momoCursor=i+1; if(!noCount&&mode==='level'&&d<finishD)lvlMomoTotal++; return;}}
}
function lineType(){const r=Math.random();return r<0.12?1:r<0.2?2:0;}
function momoLine(d0,lane,n,y=0.6,gap=2.0){const t=lineType();for(let i=0;i<n;i++)addMomo(d0+i*gap,LANES[lane],y,(Math.random()<0.02)?3:t);}
function momoArc(dc,lane,n=7){const spread=clamp(speed*0.62,7,16),t=lineType();for(let i=0;i<n;i++){const u=-1+2*i/(n-1);addMomo(dc+u*spread/2,LANES[lane],0.6+1.25*(1-u*u),i===3&&Math.random()<0.15?3:t);}}
function clearMomos(){MM.act.fill(0);momoMesh.count=0;momoFar.count=0;for(let i=0;i<MAX_MOMOS;i++)momoMesh.setMatrixAt(i,ZERO_M);momoMesh.instanceMatrix.needsUpdate=true;}
