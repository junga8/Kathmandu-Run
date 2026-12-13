// Kathmandu Dash: Momo Run — powerups. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   11. POWER-UPS & FESTIVAL PICKUPS
   ===================================================================== */
const PU_INFO={
  shield:{icon:'☸',label:'Prayer Wheel Shield',dur:8,w:3},
  chiya:{icon:'☕',label:'Chiya Boost',dur:5,w:2},
  magnet:{icon:'🍩',label:'Sel Roti Magnet',dur:10,w:3},
  kite:{icon:'🪁',label:'Kite Flight',dur:15,w:1.4},
  mask:{icon:'😷',label:'Dust Mask',dur:24,w:0},
  dalbhat:{icon:'🍛',label:'Dal Bhat Power',dur:9,w:0},     // placed where it rewards skill, see placeDalbhat()
};
const PW={shield:0,chiya:0,magnet:0,kite:0,mask:0,dalbhat:0};
const haloMat=new THREE.MeshBasicMaterial({color:0xffe066,transparent:true,opacity:.7});
const glowMat=new THREE.SpriteMaterial({map:puffTex,color:0xffe9a0,transparent:true,opacity:.55,depthWrite:false});
// The Lucky Chit (chittha): a folded paper slip with a big '?', a marigold and a red thread on top. What's inside is drawn when you grab it.
function drawChit(g,w,h){g.fillStyle='#fff6e2';g.fillRect(0,0,w,h);g.strokeStyle='#a8321f';g.lineWidth=8;g.strokeRect(8,8,w-16,h-16);g.lineWidth=2;g.strokeRect(20,20,w-40,h-40);
  g.fillStyle='#a8321f';g.textAlign='center';g.textBaseline='middle';g.font='800 120px "Baloo 2",sans-serif';g.lineWidth=6;g.strokeStyle='#fff6e2';g.fillText('?',w/2,h/2+14);g.font='800 22px "Baloo 2",sans-serif';g.fillText('चिठ्ठा',w/2,31);}
let chitMat=null;
function chitGeo(){   // two halves of a slip folded down the middle, opening toward you
  const a=0.22,hw=0.42,hh=0.26,cx=hw*Math.cos(a),cz=hw*Math.sin(a),P=[],U=[];
  const quad=(x0,z0,x1,z1,u0,u1)=>{P.push(x0,-hh,z0,x1,-hh,z1,x1,hh,z1, x0,-hh,z0,x1,hh,z1,x0,hh,z0);U.push(u0,0,u1,0,u1,1,u0,0,u1,1,u0,1);};
  quad(-cx,cz,0,0,0,0.5); quad(0,0,cx,cz,0.5,1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();return g;}
function buildPickup(type){
  const g=new THREE.Group(),inner=new THREE.Group(); g.add(inner);
  if(type==='shield'){const c=new THREE.Mesh(gCyl(1,1,16),omMat);c.scale.set(0.3,0.42,0.3);inner.add(c);inner.add(mkModel(k=>{k.cone(0.33,0.18,0xd4a72c,0,0.3,0,16);k.cyl(0.04,0.75,0x6b4220,0,-0.25,0,6);k.sph(0.06,0xd4a72c,0,0.45,0,6);}));}
  else if(type==='chiya') inner.add(mkModel(k=>{k.cyl(0.17,0.32,0xf7f3ea,0,0,0,14,0,0,0,0.78);k.cyl(0.155,0.02,0xa8703f,0,0.155,0,14);k.tor(0.08,0.025,0xf7f3ea,0.19,0.02,0);k.cyl(0.3,0.03,0xf7f3ea,0,-0.17,0,16);}));
  else if(type==='magnet') inner.add(mkModel(k=>{k.tor(0.3,0.09,0xb8651e,0,0,0);k.tor(0.3,0.05,0xd9893a,0,0,0.05);}));
  else if(type==='topi'){const t=new THREE.Mesh(gCyl(0.84,1,16),topiMat);t.scale.set(0.32,0.34,0.32);inner.add(t);}   // a Dhaka topi: +1 life
  else if(type==='chit'){
    if(!chitMat){const t=canvasTex(256,160,drawChit); chitMat=new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,emissive:0x3a2a08});
      if(document.fonts) document.fonts.load('800 22px "Baloo 2"','?चिठ्ठा').then(()=>{drawChit(t.image.getContext('2d'),256,160);t.needsUpdate=true;}).catch(()=>{});}
    inner.add(new THREE.Mesh(chitGeo(),chitMat));
    inner.add(mkModel(k=>{k.sph(0.065,0xff8f00,0,0.3,-0.04,8); k.tor(0.06,0.014,0xc8102e,0,0.4,-0.04);}));}   // a marigold and a red thread on top
  else if(type==='kite'){const kk=buildKite(0.8);kk.position.y=0.25;inner.add(kk);}
  else if(type==='mask') inner.add(mkModel(k=>{k.box(0.5,0.3,0.12,0xf4f4f4,0,0,0);k.box(0.46,0.04,0.13,0xd0d0d0,0,0.05,0);k.box(0.46,0.04,0.13,0xd0d0d0,0,-0.05,0);k.tor(0.12,0.015,0x90caf9,-0.3,0,0,0,Math.PI/2,0);k.tor(0.12,0.015,0x90caf9,0.3,0,0,0,Math.PI/2,0);}));
  else if(type==='juju') inner.add(mkModel(k=>{ // juju dhau, Bhaktapur's 'king of curds', in its clay kataro
    k.cyl(0.3,0.2,0x9c4a24,0,0,0,16,0,0,0,0.8); k.tor(0.3,0.03,0x7a3418,0,0.1,0,Math.PI/2,0,0); k.add(gHemi,0xfff3d6,0,0.08,0,0.27,0.08,0.27);}));
  else if(type==='achar') inner.add(mkModel(k=>{ // a jar of achar
    k.cyl(0.2,0.42,0xd84315,0,0,0,14); k.cyl(0.205,0.12,0xfff3d6,0,0,0,14); k.cyl(0.17,0.08,0xd4a72c,0,0.25,0,14); k.sph(0.05,0x7cb342,0.08,0.12,0.19,6);}));
  else if(type==='marigold') inner.add(mkModel(k=>{k.tor(0.3,0.08,0xff8c00,0,0,0);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;k.sph(0.08,i%2?0xffc107:0xff6f00,Math.cos(a)*0.3,Math.sin(a)*0.3,0,6);}}));
  else if(type==='dalbhat'){const m=mkModel(k=>{ // steel thali: rice, dal, tarkari, saag, achar, papad
    k.cyl(0.42,0.04,0xc9ced6,0,0,0,24); k.tor(0.42,0.025,0xb8bec8,0,0.02,0,Math.PI/2,0,0);
    k.add(gHemi,0xfaf8f2,-0.08,0.02,0.05,0.2,0.16,0.2);
    for(const [x,z,c] of [[0.2,-0.12,0xe0a030],[0.22,0.14,0x6b8e23],[-0.05,-0.27,0xd2691e]]){k.cyl(0.09,0.06,0xc9ced6,x,0.05,z,14);k.cyl(0.078,0.02,c,x,0.08,z,14);}
    k.sph(0.05,0xc62828,-0.28,0.04,-0.1,6); k.cyl(0.12,0.01,0xe6c27a,-0.25,0.05,0.22,14,0.4,0,0); k.sph(0.035,0x2e7d32,-0.02,0.04,0.28,6);});
    m.rotation.x=0.6; inner.add(m);}
  const halo=new THREE.Mesh(gTor(0.6,0.035),haloMat); g.add(halo);
  const gl=new THREE.Sprite(glowMat); gl.scale.set(1.9,1.9,1); g.add(gl);
  world.add(g); return {type,g,inner,halo,active:false,d:0,x:0};
}
const pickups=[]; let nextPowerD=0, nextMaskD=0;
function spawnPickup(type,lane,d,y){let p=pickups.find(q=>!q.active&&q.type===type);if(!p){p=buildPickup(type);pickups.push(p);}p.active=true;p.d=d;p.x=LANES[lane];p.y=y||1.25;p.g.visible=true;}
function clearPickups(){for(const p of pickups){p.active=false;p.g.visible=false;}}
/** What's in a Lucky Chit: timed powers, juju dhau or a Dhaka topi (+1 life), achar (+150), now and then Dal Bhat Power.
 *  The draw leans toward help when you're struggling; see KDCore.chitWeights. */
function pickPowerType(){const b={};for(const k in PU_INFO)b[k]=PU_INFO[k].w;if(fest&&fest.type==='dashain')b.kite*=4;
  return weighted(KDCore.chitWeights(b,{lives,chase:chaseClose,overdue:dalbhatOverdue(),dalbhatOk:state==='play'&&!tutorial&&dist-lastDalbhatD>900}));}
