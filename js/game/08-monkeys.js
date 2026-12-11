// Kathmandu Dash: Momo Run — monkeys. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   8. MONKEYS
   ===================================================================== */
function buildMonkey(){
  const fur=lam(0x7a5f45),face=lam(0xd9a07a),dark=lam(0x5e4834),g=new THREE.Group(),body=new THREE.Group(); g.add(body);
  const add=(geom,mat,sx,sy,sz,x,y,z,parent)=>{const m=new THREE.Mesh(geom,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);(parent||body).add(m);return m;};
  add(gSph(8),fur,0.32,0.3,0.42,0,0.62,0); add(gSph(8),fur,0.22,0.22,0.22,0,0.95,-0.36); add(gSph(8),face,0.15,0.13,0.08,0,0.93,-0.55);
  for(const s of [-1,1]) add(gSph(6),face,0.07,0.07,0.04,s*0.2,1.0,-0.34);
  const limbs=[];
  for(const [x,z] of [[-0.2,-0.25],[0.2,-0.25],[-0.2,0.25],[0.2,0.25]]){const p=new THREE.Group();p.position.set(x,0.68,z);body.add(p);add(G_BOX,dark,0.11,0.55,0.11,0,-0.27,0,p);limbs.push(p);}
  const tail=new THREE.Group(); tail.position.set(0,0.75,0.4); body.add(tail);
  add(G_BOX,dark,0.06,0.45,0.06,0,0.2,0.1,tail).rotation.x=0.6; add(G_BOX,dark,0.06,0.35,0.06,0,0.5,0.15,tail).rotation.x=-0.4;
  g.scale.setScalar(0.85); scene.add(g); return {g,body,limbs,tail,ph:rand(0,6),ox:0,oz:0};
}
const monkeys=[buildMonkey(),buildMonkey(),buildMonkey()];
monkeys[0].ox=-0.9;monkeys[0].oz=0.3; monkeys[1].ox=0.15;monkeys[1].oz=0; monkeys[2].ox=1.1;monkeys[2].oz=0.7;
let chaseClose=0, monkeyGap=3.3;
