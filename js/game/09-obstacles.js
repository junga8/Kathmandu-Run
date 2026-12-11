// Kathmandu Dash: Momo Run — obstacles. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   9. OBSTACLES
   ===================================================================== */
function buildTempo(){return mkModel((k,gk)=>{const sc=pick([[0x2e9e4f,0xf2f2f2],[0x1d1d1d,0xf2f2f2],[0x2c7fb8,0xf5f5f5]]);
  k.box(1.6,0.25,3.0,0x333333,0,0.45,-0.2); k.box(1.5,1.3,2.2,sc[0],0,1.1,-0.45); k.box(1.52,0.18,2.22,0xffd400,0,0.78,-0.45);
  k.box(1.54,0.42,1.5,0x2a3a4a,0,1.42,-0.5); k.box(1.35,1.15,1.0,sc[1],0,1.0,1.05); k.box(1.15,0.55,0.05,0x223344,0,1.3,1.56);
  k.box(1.66,0.1,3.3,sc[1],0,1.82,-0.1); k.box(0.7,0.18,0.03,0xf5f5f5,0,0.7,1.56); k.box(0.65,0.12,0.04,0x19c37d,0,0.7,1.575);
  k.cyl(0.32,0.22,0x1a1a1a,0,0.32,1.25,10,0,0,Math.PI/2); k.cyl(0.32,0.22,0x1a1a1a,-0.72,0.32,-1.0,10,0,0,Math.PI/2); k.cyl(0.32,0.22,0x1a1a1a,0.72,0.32,-1.0,10,0,0,Math.PI/2);
  gk.sph(0.12,0xfff3b0,0,0.92,1.57,8);});}
function buildBus(){return mkModel((k,gk)=>{const sc=pick([[0xf5f5f5,0x1e4fd8],[0xf5f5f5,0xe8202a],[0x1e88e5,0xffffff],[0xffd400,0x1d1d1d]]);
  k.box(1.8,1.75,5.4,sc[0],0,1.25,0); k.box(1.82,0.55,4.4,0x1f2a36,0,1.62,-0.3); k.box(1.6,0.6,0.03,0x1f2a36,0,1.55,2.71);
  k.box(1.83,0.14,5.42,sc[1],0,0.95,0); k.box(1.7,0.12,4.8,0x444444,0,2.19,-0.2); k.box(1.8,0.2,0.1,0x333333,0,0.5,2.72);
  for(const x of [-0.85,0.85])for(const z of [-1.8,1.8]) k.cyl(0.36,0.25,0x1a1a1a,x,0.36,z,10,0,0,Math.PI/2);
  if(Math.random()<0.6){ // conductor hanging out of the door
    k.box(0.04,1.2,0.04,0xc0c0c0,0.93,1.25,1.9); k.box(0.26,0.5,0.22,pick(CLOTH),1.02,1.15,1.7); k.sph(0.12,pick(SKIN),1.06,1.52,1.7,8); k.box(0.08,0.45,0.08,0x2d2d3a,1.0,0.7,1.7);
    k.box(0.32,0.06,0.06,pick(CLOTH),1.12,1.3,1.82,0,0,-0.6); }
  for(const x of [-0.6,0.6]) gk.sph(0.11,0xfff3b0,x,0.78,2.72,8);});}
function buildRamp(){return mkModel(k=>{const L=4,top=2.3,len=Math.hypot(L,top),ang=Math.atan2(top,L);
  k.box(1.5,0.12,len,0xa0703c,0,top/2,0,ang,0,0);
  for(let i=0;i<5;i++){const zz=1.6-i*0.85,hh=top/2+(-zz)*Math.tan(ang);k.box(1.52,0.13,0.18,i%2?0xffd400:0x1d1d1d,0,hh+0.01,zz,ang,0,0);}
  for(const x of [-0.65,0.65]){k.box(0.1,1.72,0.1,0x6b4220,x,0.86,-1);k.box(0.1,2.2,0.1,0x6b4220,x,1.1,-1.9);}});}
function buildCow(){return mkModel(k=>{const c=pick([0xf2ede4,0xe8e0d0,0xd9cbb5]);
  k.box(0.95,0.6,1.7,c,0,0.4,-0.1); k.box(0.7,0.3,0.6,c,0,0.8,0.45); k.box(0.36,0.6,0.4,c,0,0.95,0.85,0.4,0,0);
  k.box(0.42,0.42,0.62,c,0,1.25,1.05); k.box(0.3,0.22,0.2,0xd8a0a0,0,1.15,1.38);
  for(const s of [-1,1]){k.box(0.05,0.06,0.06,0x111111,s*0.22,1.33,1.18);k.cone(0.06,0.4,0xe6d6a8,s*0.17,1.62,1.0,6,0,0,-s*0.45);k.box(0.25,0.08,0.12,c,s*0.3,1.38,0.95);k.box(0.2,0.2,0.6,c,s*0.5,0.15,0.4);}
  k.box(0.09,0.09,0.02,0xd81b1b,0,1.4,1.37); k.tor(0.3,0.07,0xff8c00,0,0.86,0.8,1.1,0,0); k.tor(0.22,0.06,0xffc107,0,0.74,0.92,1.1,0,0);
  k.box(0.08,0.08,0.6,c,0.3,0.3,-1.0,0,0.3,0);});}
function buildDogs(){return mkModel(k=>{for(const [x0,z0,dir] of [[-0.3,0.2,1],[0.35,-0.25,-1]]){const c=pick([0x8d6e63,0x3e2f25,0xc9a46a,0xe0d0b0]);
  k.box(0.85,0.28,0.38,c,x0,0.16,z0); k.box(0.3,0.25,0.32,c,x0+dir*0.55,0.18,z0); k.box(0.14,0.12,0.18,0x2a1d15,x0+dir*0.72,0.14,z0);
  for(const s of [-1,1]) k.box(0.08,0.12,0.1,0x2a1d15,x0+dir*0.5,0.33,z0+s*0.12);
  k.box(0.35,0.06,0.06,c,x0-dir*0.55,0.12,z0+0.1,0,0.4*dir,0); k.box(0.4,0.1,0.12,c,x0+dir*0.15,0.05,z0+0.24);}});}
function buildCart(){return mkModel(k=>{
  k.box(1.5,0.12,1.2,0x8b5a2b,0,0.7,0);
  for(const s of [-1,1]){k.box(1.5,0.25,0.06,0x6b4220,0,0.85,s*0.6);k.box(0.06,0.25,1.2,0x6b4220,s*0.75,0.85,0);k.cyl(0.42,0.08,0x5a3a1a,s*0.82,0.42,0,12,0,0,Math.PI/2);k.box(0.06,0.6,0.06,0x6b4220,s*0.6,0.35,-0.5);k.box(0.06,0.06,0.9,0x6b4220,s*0.5,0.78,0.9);}
  for(let i=0;i<16;i++) k.sph(0.13,pick([0xff8f00,0xe53935,0x7cb342,0xfdd835,0xff8f00]),rand(-0.55,0.55),0.86+rand(0,0.08),rand(-0.42,0.42),6);});}
function buildStall(){return mkModel(k=>{
  k.box(1.5,0.08,1.0,0x7a4a24,0,0.8,0); k.box(1.5,0.55,0.04,0xe8202a,0,0.5,0.5); k.box(1.3,0.1,0.03,0xffd400,0,0.65,0.53);
  for(const x of [-0.7,0.7])for(const z of [-0.45,0.45]) k.box(0.06,0.8,0.06,0x5a3a1a,x,0.4,z);
  k.cyl(0.32,0.16,0xc0c0c0,-0.3,0.92,0,12); k.cyl(0.32,0.16,0xb0b0b0,-0.3,1.07,0,12); k.cone(0.32,0.14,0xc8c8c8,-0.3,1.22,0,12);
  k.cyl(0.25,0.03,0xffffff,0.4,0.86,0,12); for(let i=0;i<5;i++) k.sph(0.07,0xf6ecd4,0.4+rand(-.13,.13),0.92,rand(-.13,.13),6);});}
function buildBricks(){return mkModel(k=>{
  [[3,2],[3,1],[2,1]].forEach(([nx,nz],ly)=>{for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)k.box(0.42,0.26,0.62,pick([0xa0452c,0x8f3b25,0xb5523a]),(i-(nx-1)/2)*0.45,0.13+ly*0.27,(j-(nz-1)/2)*0.65,0,rand(-.1,.1),0);});
  for(let i=0;i<4;i++) k.box(0.4,0.12,0.2,0x9c4a30,rand(-0.8,0.8),0.06,rand(0.4,0.7),0,rand(0,3),0);});}
function buildPothole(){return mkModel(k=>{
  k.add(gCyl(1,1,14),0x3b3226,0,0.015,0,0.85,0.03,0.75); k.add(gCyl(1,1,14),0x6b6450,0,0.035,0,0.7,0.02,0.6);
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2;k.box(0.3,0.06,0.18,0x4a4640,Math.cos(a)*0.85,0.03,Math.sin(a)*0.75,0,-a,0);}});}
function buildPuddle(){return mkModel(k=>{k.add(gCyl(1,1,16),0x4f6a78,0,0.02,0,1.0,0.02,1.1);k.add(gCyl(1,1,16),0x7d9aa8,0.2,0.035,-0.2,0.4,0.01,0.35);});}
function buildWires(){return mkModel(k=>{
  for(const x of [-4.4,4.4]){k.cyl(0.12,5,0x7a7a7a,x,2.5,0,8);k.box(0.9,0.1,0.1,0x6a6a6a,x,4.6,0);}
  cableParts(k,new THREE.Vector3(-4.4,2.05,0),new THREE.Vector3(4.4,2.05,0),0.7,0.035,0x111111);
  cableParts(k,new THREE.Vector3(-4.4,2.4,0.05),new THREE.Vector3(4.4,2.2,-0.05),0.55,0.03,0x222222);
  cableParts(k,new THREE.Vector3(-4.4,3.0,0),new THREE.Vector3(4.4,2.7,0),0.8,0.03,0x1a1a1a);
  cableParts(k,new THREE.Vector3(-4.4,4.4,0),new THREE.Vector3(4.4,4.3,0),0.9,0.03,0x1a1a1a);
  cableParts(k,new THREE.Vector3(-4.4,1.9,0),new THREE.Vector3(4.4,3.2,0),0.9,0.028,0x2a2a2a);
  flagStringParts(k,new THREE.Vector3(-4.3,2.05,0),new THREE.Vector3(4.3,2.05,0),18,0.72,0.42,false);
  k.box(0.5,0.5,0.06,0xffd400,0,2.25,0.02,0,0,Math.PI/4); k.box(0.12,0.26,0.07,0x111111,0,2.28,0.03); k.box(0.12,0.08,0.07,0x111111,0,2.08,0.03);});}
function buildBike(){return mkModel((k,gk)=>{const bc=pick([0xe8202a,0x1e4fd8,0x1d1d1d,0x2e7d32]);
  for(const z of [-0.65,0.65]) k.cyl(0.33,0.12,0x111111,0,0.33,z,12,0,0,Math.PI/2);
  k.box(0.3,0.3,1.0,bc,0,0.6,0); k.box(0.34,0.22,0.42,bc,0,0.8,0.3); k.box(0.3,0.1,0.85,0x222222,0,0.84,-0.25);
  k.box(0.06,0.6,0.06,0x999999,0,0.62,0.62,-0.3,0,0); k.box(0.75,0.05,0.05,0x222222,0,1.02,0.55);
  [0.12,-0.22,-0.52].forEach((z,i)=>{k.box(0.4,0.52,0.26,pick(CLOTH),0,1.15+i*0.04,z);k.sph(0.14,pick(SKIN),0,1.56+i*0.04,z,8);if(i===0)k.sph(0.17,0xe8202a,0,1.6,z,8,1,0.9,1);for(const s of [-1,1])k.box(0.12,0.12,0.42,0x2d2d3a,s*0.2,0.86,z+0.16);});
  gk.sph(0.09,0xfff6c0,0,0.95,0.74,8);});}
function buildBarrier(){return mkModel((k,gk)=>{
  for(const x of [-0.8,0.8]){k.box(0.08,1.7,0.08,0x333333,x,0.85,0);k.box(0.4,0.06,0.4,0x333333,x,0.03,0);}
  for(let i=0;i<6;i++) k.box(0.27,0.5,0.06,i%2?0xffd400:0x111111,-0.67+i*0.27,0.6,0);
  k.box(1.7,0.06,0.06,0x333333,0,0.35,0); k.box(1.7,0.06,0.06,0x333333,0,0.86,0);
  k.box(1.2,0.32,0.04,0x1e4fd8,0,1.4,0.02); k.box(1.0,0.12,0.045,0xffffff,0,1.4,0.03); gk.sph(0.07,0xff3030,0.75,1.72,0,6);});}
function buildOfficer(){
  const g=mkModel(k=>{
    k.cyl(0.6,0.9,0xf4f4f4,0,0.45,0,14); k.cyl(0.62,0.15,0xe8202a,0,0.55,0,14); k.cyl(0.62,0.12,0xe8202a,0,0.25,0,14);
    k.cyl(0.04,2.6,0x888888,0.45,2.0,0.2,6); k.cone(1.0,0.5,0xe8202a,0.45,3.3,0.2,10); k.cone(1.02,0.12,0xffffff,0.45,3.07,0.2,10);
    k.box(0.36,0.62,0.24,0x1e3a6e,0,1.3,0); k.box(0.34,0.5,0.22,0x2a3550,0,0.95+0.0,0); k.box(0.38,0.06,0.25,0xffffff,0,1.05,0);
    k.sph(0.14,0xb07850,0,1.76,0,8); k.cyl(0.16,0.08,0xffffff,0,1.9,0,10); k.cyl(0.2,0.02,0x1d1d1d,0,1.86,-0.03,10);
    k.box(0.08,0.5,0.08,0x1e3a6e,-0.22,1.3,0); k.sph(0.05,0xffffff,-0.22,1.04,0,6);});
  const arm=new THREE.Group(); arm.position.set(0.22,1.55,0); const a=new THREE.Mesh(G_BOX,lam(0x1e3a6e)); a.scale.set(0.08,0.55,0.08); a.position.y=-0.27; arm.add(a);
  const glove=new THREE.Mesh(gSph(6),lam(0xffffff)); glove.scale.setScalar(0.06); glove.position.y=-0.56; arm.add(glove);
  g.add(arm); g.userData.arm=arm; return g;
}
function buildChariot(){return mkModel((k,gk)=>{ // Indra Jatra chariot
  k.box(2.0,0.5,4.2,0x6b4220,0,0.9,0); k.box(2.1,0.12,4.3,0xd4a72c,0,1.18,0);
  for(const x of [-1.05,1.05])for(const z of [-1.4,1.4]){k.cyl(0.65,0.25,0x4a2e1a,x,0.65,z,12,0,0,Math.PI/2);k.cyl(0.2,0.27,0xd4a72c,x,0.65,z,8,0,0,Math.PI/2);}
  k.box(0.2,0.2,2.4,0x6b4220,0,0.6,3.2);
  pagodaParts(k,0.42,0,0,1.24,{tiers:2,roof:0x7a1f1f});
  k.cone(1.0,2.6,0x2e7d32,0,4.6,0,10); k.cone(0.7,1.4,0x388e3c,0,6.0,0,10); k.sph(0.2,0xd4a72c,0,6.8,0,8); k.cone(0.06,0.8,0xd4a72c,0,7.2,0,5);
  for(let i=0;i<8;i++) k.box(0.06,0.4,0.25,pick(BRIGHT),Math.cos(i*0.8)*0.9,3.8,Math.sin(i*0.8)*0.9);
  for(let i=0;i<3;i++) person(k,-0.6+i*0.6,0,3.0+rand(0,0.6),pick(CLOTH),{topi:true});
  gk.sph(0.1,0xffd060,0,3.2,1.1,6);});}

const PLACARD_GEO=new THREE.PlaneGeometry(0.9,0.45);
const placardMats=[['हाम्रो माग पूरा गर!','#ffffff','#c8102e'],['BANDH!','#ffd400','#111111'],['न्याय चाहियो!','#ffffff','#1e4fd8'],['WE WANT ROADS','#ffffff','#111111']]
  .map(q=>signMat(q[0],q[1],q[2],192,96));
function buildCrowd(){ // a sit-in of protesters with placards and flags (andolan)
  const g=mkModel(k=>{for(let i=0;i<5;i++){const x=-0.7+i*0.35+rand(-.05,.05),z=rand(-0.5,0.5);person(k,x,0,z,pick(CLOTH),{topi:Math.random()<0.3});
      k.box(0.29,0.05,0.04,pick([0xe8202a,0xffffff,0xffd400]),x,1.16,z+0.1);}
    for(const x of [-0.5,0.5]) k.cyl(0.02,2.2,0x8b5a2b,x,1.1,0.3,4);
    k.cyl(0.015,2.0,0x8b5a2b,0.12,1.0,0.1,4);});
  g.children[0].rotation.y=Math.PI;
  for(const x of [-0.5,0.5]){const m=new THREE.Mesh(PLACARD_GEO,pick(placardMats));m.position.set(-x,2.0,-0.32);g.add(m);}
  const fl=new THREE.Mesh(G_BOX,lam(pick([0xffffff,0xffd400,0xe8202a]))); fl.scale.set(0.5,0.32,0.02); fl.position.set(-0.37,1.84,-0.12); g.add(fl);
  return g;
}
function buildTyre(){return mkModel((k,gk)=>{ // burning tyres in the road
  k.tor(0.32,0.12,0x1a1a1a,0,0.12,0,Math.PI/2,0,0); k.tor(0.3,0.11,0x222222,0.05,0.34,0.03,Math.PI/2,0,0);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2,h=rand(0.25,0.4);gk.cone(0.12,h,i%2?0xff7a00:0xffc020,Math.cos(a)*0.18,0.5+h/2,Math.sin(a)*0.18,5);}
  gk.cone(0.16,0.45,0xff5a00,0,0.7,0,6);});}   // flames top out at ~0.93 m, the same as the hitbox
function buildArrow(){return mkModel((k,gk)=>{ // 'take the ramp' sign over a lane (traffic jam)
  k.box(0.08,3.4,0.08,0x555555,-1.05,1.7,0); k.box(0.08,3.4,0.08,0x555555,1.05,1.7,0); k.box(2.2,0.08,0.08,0x555555,0,3.4,0);
  k.box(1.5,0.55,0.05,0x1d1d1d,0,3.0,0.02);
  for(const y of [2.86,3.12]){gk.box(0.36,0.07,0.04,0x3dff8a,-0.13,y,0.06,0,0,0.6);gk.box(0.36,0.07,0.04,0x3dff8a,0.13,y,0.06,0,0,-0.6);}});}
// ---- Phase 3 level obstacles ----
function buildManhole(){return mkModel(k=>{ // open manhole (Kalanki): a pit you must jump
  k.add(gCyl(1,1,18),0x0b0b0b,0,0.012,0,0.62,0.02,0.62); k.tor(0.64,0.07,0x6d6d6d,0,0.03,0,Math.PI/2,0,0);
  k.add(gCyl(1,1,18),0x5a5a5a,0.95,0.06,0.2,0.6,0.04,0.6,0.35,0,0.2);           // the lifted cover
  k.cone(0.16,0.45,0xff6d00,-0.95,0.22,0.3,10); k.cyl(0.06,0.08,0xffffff,-0.95,0.26,0.3,10);});}
function buildSajha(){ // green-and-cream Sajha Yatayat bus
  const g=mkModel((k,gk)=>{
    k.box(2.0,2.3,7.0,0x1b8a3a,0,1.45,0); k.box(2.02,0.5,6.0,0x14202c,0,1.85,-0.2); k.box(1.8,0.75,0.03,0x14202c,0,1.8,3.51);
    k.box(2.03,0.3,7.02,0xf3e6c4,0,1.05,0); k.box(1.9,0.12,6.8,0x3a3a3a,0,2.66,0); k.box(2.0,0.25,0.1,0x2a2a2a,0,0.55,3.52);
    for(const x of [-0.95,0.95])for(const z of [-2.6,2.4]) k.cyl(0.42,0.28,0x151515,x,0.42,z,10,0,0,Math.PI/2);
    for(const x of [-0.7,0.7]) gk.sph(0.12,0xfff3b0,x,0.85,3.52,8);});
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.7,0.42),signMat('साझा यातायात','#1b8a3a','#ffffff'));
  sign.position.set(0,2.4,3.52); g.add(sign); return g;
}
function buildSpring(){return mkModel(k=>{ // prayer-flag spring: a springy woven bed under a bunch of flags
  for(const x of [-0.75,0.75]){k.cyl(0.05,0.9,0x6b4220,x,0.45,0,6);}
  k.box(1.5,0.14,1.0,0x7a1f1f,0,0.28,0); k.box(1.4,0.05,0.9,0xffc928,0,0.37,0);
  for(let i=0;i<4;i++) k.add(gCyl(1,1,8),0x333333,-0.6+i*0.4,0.15,0,0.07,0.28,0.07);
  flagStringParts(k,new THREE.Vector3(-0.75,0.9,0),new THREE.Vector3(0.75,0.9,0),6,0.15,0.24,true);});}
function buildChaitya(){return mkModel(k=>{ // small stone chaitya
  k.box(1.4,0.5,1.4,0x9a9283,0,0.25,0); k.box(1.1,0.35,1.1,0xb0a898,0,0.67,0);
  k.add(gHemi,0xece6d8,0,0.85,0,0.55,0.5,0.55); k.box(0.42,0.32,0.42,0xd4a72c,0,1.48,0);
  k.cone(0.26,0.6,0xd4a72c,0,1.92,0,8); k.sph(0.06,0xffe066,0,2.25,0,6);
  k.box(0.08,0.18,0.02,0x1a1a1a,-0.1,1.5,0.22); k.box(0.08,0.18,0.02,0x1a1a1a,0.1,1.5,0.22);});}
function buildWheels(){return mkModel((k,gk)=>{ // prayer-wheel speed pad
  k.box(1.6,0.05,3.0,0x7a1f1f,0,0.03,0);
  for(const x of [-0.72,0.72])for(let i=0;i<5;i++){const z=-1.2+i*0.6;k.cyl(0.11,0.3,0xd4a72c,x,0.22,z,10);k.cyl(0.02,0.42,0x3b2314,x,0.22,z,4);}
  for(let i=0;i<3;i++){const z=0.9-i*0.9;gk.box(0.5,0.02,0.1,0x3dff8a,-0.18,0.07,z,0,0.7,0);gk.box(0.5,0.02,0.1,0x3dff8a,0.18,0.07,z,0,-0.7,0);}});}
function buildGate(){ // finish torana arch across the road
  const g=mkModel((k,gk)=>{
    for(const x of [-4.3,4.3]){k.box(0.55,5.2,0.55,0xb3122e,x,2.6,0);k.box(0.8,0.3,0.8,0xd4a72c,x,0.15,0);k.box(0.7,0.25,0.7,0xd4a72c,x,5.25,0);}
    k.box(9.4,0.35,0.6,0xd4a72c,0,5.6,0); k.cone(6.0,1.2,0x4a2c20,0,6.35,0,4,0,Math.PI/4,0); k.sph(0.25,0xffe066,0,7.1,0,8);
    for(let i=0;i<9;i++) gk.sph(0.09,0xffd060,-4+i,5.35,0.32,6);
    flagStringParts(k,new THREE.Vector3(-4.3,4.8,0.1),new THREE.Vector3(4.3,4.8,0.1),16,0.6,0.34);});
  const banner=new THREE.Mesh(new THREE.PlaneGeometry(5.2,1.0),signMat('समाप्त · FINISH','#ffc928','#b3122e',384,72));
  banner.position.set(0,4.15,0.32); g.add(banner); return g;
}
const OBS={
  tempo:{len:3.3,hw:0.85,y1:2.0,build:buildTempo,sound:'tempo'},
  microbus:{len:5.4,hw:0.95,y1:2.3,top:2.3,platform:true,build:buildBus,sound:'bus'},
  ramp:{len:4,hw:0.8,ramp:true,top:2.3,build:buildRamp},
  cow:{len:2.0,hw:0.8,y1:1.65,build:buildCow,sound:'moo'},
  dog:{len:1.2,hw:0.85,y1:0.55,build:buildDogs},
  cart:{len:1.6,hw:0.85,y1:1.0,build:buildCart},
  stall:{len:1.3,hw:0.9,y1:1.2,build:buildStall,steam:true},
  bricks:{len:1.4,hw:0.85,y1:0.85,build:buildBricks},
  pothole:{len:1.6,hw:0.8,y1:0.15,stumble:true,build:buildPothole},
  puddle:{len:2.0,hw:0.9,y1:0.2,slow:true,build:buildPuddle},
  wires:{len:0.8,hw:3.8,y0:1.05,y1:3.6,full:true,build:buildWires},
  bike:{len:2.0,hw:0.6,y1:1.75,vel:7,build:buildBike,sound:'bike'},
  barrier:{len:0.5,hw:0.95,y1:1.75,build:buildBarrier},
  officer:{len:1.2,hw:0,decor:true,build:buildOfficer},
  chariot:{len:4.4,hw:1.05,y1:7,vel:3.2,build:buildChariot,sound:'drum'},
  crowd:{len:1.6,hw:0.95,y1:2.2,build:buildCrowd,sound:'chant'},
  tyre:{len:1.0,hw:0.8,y1:0.95,build:buildTyre,fire:true},
  arrow:{len:1.0,hw:0,decor:true,build:buildArrow},
  manhole:{len:1.4,hw:0.75,y1:0.1,pit:true,build:buildManhole},
  sajha:{len:7.0,hw:0.95,y1:2.8,build:buildSajha,sound:'bus'},
  spring:{len:1.2,hw:0.85,spring:true,build:buildSpring},
  chaitya:{len:1.6,hw:0.9,y1:1.95,build:buildChaitya},
  wheels:{len:3.0,hw:0.85,boost:true,build:buildWheels},
  gate:{len:1.0,hw:0,decor:true,full:true,build:buildGate},
};
const pools={}, activeObs=[];
function spawnObs(type,lane,dCenter,xOverride){
  const def=OBS[type],pool=pools[type]||(pools[type]=[]);
  let o=pool.find(p=>!p.active);
  if(!o){o={type,def,mesh:def.build(),active:false};pool.push(o);world.add(o.mesh);}
  Object.assign(o,{active:true,lane,x:xOverride!==undefined?xOverride:(def.full?0:LANES[lane]),d:dCenter,len:def.len,prevX:false,prevD:false,ignore:false,alerted:false,passed:false,roof:false,used:false,cued:false,lurch:false,lurchS:0,lurchT:0,lurchAt:0});
  o.mesh.visible=true; o.mesh.position.set(o.x,0,-(o.d-dist)); o.mesh.rotation.set(0,(type==='pothole'||type==='bricks'||type==='puddle')?rand(-.3,.3):0,0);
  activeObs.push(o); return o;
}
function releaseObs(o){o.active=false;o.mesh.visible=false;}
function clearObstacles(){for(const o of activeObs)releaseObs(o);activeObs.length=0;}
