// Kathmandu Dash: Momo Run — monkeys. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   8. MONKEYS
   ===================================================================== */
// Swayambhu monkeys: the CC-BY "Monkey" model (see MODEL_CREDITS), recoloured to a rhesus macaque's grey-brown,
// given a tail, and posed on all fours in code. Same controls as the hand-built monkey (limbs, tail, body).
const MONKEY_MAT=new THREE.MeshLambertMaterial({vertexColors:true,skinning:true});
let monkeyCols=null;
function monkeyColours(){
  if(monkeyCols) return monkeyCols;
  const src=MODELS.monkey.geo.attributes.color.array, raw=MODELS.monkey.geo.userData.srgb||src, n=src.length/3, out=new Float32Array(src.length), fur=new THREE.Color(0x9a8068), face=new THREE.Color(0xe0a890);
  for(let i=0;i<n;i++){const r=src[i*3],g=src[i*3+1],b=src[i*3+2],l=0.3*r+0.59*g+0.11*b, skin=raw[i*3]>0.42&&raw[i*3]>raw[i*3+2]*1.25, c=skin?face:fur, k=skin?0.75+l*0.5:0.55+l*1.6, m=skin?0.5:0.8;
    out[i*3]=r+(c.r*k-r)*m; out[i*3+1]=g+(c.g*k-g)*m; out[i*3+2]=b+(c.b*k-b)*m;}
  return monkeyCols=out;
}
function buildMonkeySkinned(){
  const g=new THREE.Group(), body=new THREE.Group(); g.add(body);
  const rig=skinnedRig('monkey',monkeyColours(),MONKEY_MAT,null), hipY=rig.restP[rig.ix('Hips')].y, LEAN=0.95;
  const pose=new THREE.Group(); pose.position.y=hipY; pose.rotation.x=-LEAN; body.add(pose);
  rig.body.position.y=-hipY; pose.add(rig.body);
  const G=()=>new THREE.Group(), limbs=[G(),G(),G(),G()], baseHip=G(), baseArm=G(), knee=G(), elbow=G();
  baseHip.rotation.x=LEAN-0.15; baseArm.rotation.x=LEAN+0.2; knee.rotation.x=-0.5; elbow.rotation.x=-0.25;
  const align=['Left','Right'].map(rig.armDown), chains=[];
  ['Left','Right'].forEach((p,s)=>{chains.push([p+'Arm',[baseArm,limbs[s]],align[s]],[p+'ForeArm',[baseArm,limbs[s],elbow],align[s]],
    [p+'UpLeg',[baseHip,limbs[2+s]]],[p+'Leg',[baseHip,limbs[2+s],knee]]);});
  const head=G(); head.rotation.x=LEAN*0.8; chains.push(['Head',[head]]);   // look ahead, not at the ground
  const sync=rig.drive(chains);
  // a macaque's tail: out from the rump, up and over to one side, so from behind it stands clear of the back
  const tailRoot=G(), tail=G(), th=rig.holder('Hips'), w=Math.random()<0.5?-1:1; tailRoot.position.set(0,hipY-0.02,0.08); tailRoot.rotation.x=LEAN; tailRoot.add(tail); th.add(tailRoot);   // turned back by the lean, so up is up
  const k=new Kit(), P=[[0,0,0],[0.03,0.05,0.2],[0.13,0.17,0.36],[0.27,0.36,0.4],[0.38,0.56,0.3],[0.4,0.7,0.16]].map(q=>new THREE.Vector3(q[0]*w,q[1],q[2])), tube=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),12,0.036,6), A=tube.attributes.position, N=tube.attributes.normal;
  for(let a=0;a<=12;a++) for(let b=0;b<=6;b++){const q=a*7+b, t=0.014*a/12; A.setXYZ(q,A.getX(q)-N.getX(q)*t,A.getY(q)-N.getY(q)*t,A.getZ(q)-N.getZ(q)*t);}   // thinner towards the tip
  k.add(tube,0x6b5542,0,0,0); k.sph(0.024,0x54412f,0.4*w,0.7,0.16,5);
  tail.add(k.build(MONKEY_TAIL_MAT));
  g.scale.setScalar(0.9); scene.add(g);
  return {g,body,limbs,tail,ph:rand(0,6),ox:0,oz:0,sync};
}
const MONKEY_TAIL_MAT=new THREE.MeshLambertMaterial({vertexColors:true});
function buildMonkey(){
  if(MODELS.monkey&&MODELS.monkey.bones) return buildMonkeySkinned();
  return buildMonkeyKit();
}
function buildMonkeyKit(){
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
