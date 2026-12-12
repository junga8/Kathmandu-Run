// Kathmandu Dash: Momo Run — shopfronts. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   6b. SHOPFRONTS: what a Thamel shop sells matches its sign
   A rolled-up metal shutter, concrete pillars and a step, then goods for the
   kind of shop: folded pashminas, hanging jackets, brass bowls, book spines, a
   momo counter. Merged into the building's one mesh each time a slot is placed
   (configureSlot in 06-track.js), so it costs no extra draw calls.
   ===================================================================== */
const SHOP_KIND={'MOMO HOUSE':'food','मोमो':'food','थकाली भान्सा':'food','सेकुवा':'grill','ROOFTOP CAFE':'food','चिया पसल':'chiya',
  'TREKKING GEAR':'gear','PASHMINA':'pashmina','SINGING BOWLS':'bowls','BOOK SHOP':'books','GUEST HOUSE':'guest'};
const SIGN_KIND=new Map();
for(const set in SIGN_SETS) SIGN_SETS[set].forEach((s,i)=>SIGN_KIND.set(SIGN_MATS[set][i],SHOP_KIND[s[0]]||'pashmina'));

const PASH=[0xb8a089,0x7a2e3a,0x3e5a7a,0xc9a24a,0x5f7a5a,0x8a5a7a,0xd8cfc0,0x9a3d2a,0x4a3f5c,0xa86a4a];   // wool dyes, not neon
const GEAR=[0xb03a2e,0x1f3a5f,0xd9752a,0x26282b,0x2e6b52,0x5d6d7e,0xc9a227,0x3a4a6b];
const BRASS=[0xb8862b,0xa0702a,0xc9a14a,0x8a6a3a,0x9c7b3c];
const SPINE=[0x7a2e2a,0x2f4a6a,0x3e5f3a,0xb89a5a,0x5a3a5a,0xd8cfc0,0x8a5a2a,0x2a2a2a,0xa84a3a,0x4a6a7a];
const STEEL=0xb8bcc0, CONCRETE=0x9a9184, METAL=0x7e848a;

/** Adds the shopfront for `kind` to kit k. s = {fx (facade x), o (+1 or -1, towards the road), SW (pavement height)}. */
function shopGoods(k,kind,s){
  const {fx,o,SW}=s, X=d=>fx+o*d;
  // the frame every shop shares: pillars, a step, and the shutter rolled up into its drum (sometimes half down)
  for(const z of [-1.82,1.82]) k.box(0.26,2.5,0.24,CONCRETE,X(0.12),SW+1.25,z);
  k.box(0.5,0.12,3.4,CONCRETE,X(0.3),SW+0.06,0);
  k.box(0.26,0.3,3.4,METAL,X(0.16),SW+2.27,0); k.box(0.02,0.02,3.4,0x5c6166,X(0.3),SW+2.2,0);
  if(Math.random()<0.18) for(let y=1.45;y<2.12;y+=0.09) k.box(0.03,0.08,3.36,y%0.18<0.09?METAL:0x8c9298,X(0.12),SW+y,0);
  const shelves=(n,y0,dy,cb)=>{for(let i=0;i<n;i++){const y=SW+y0+i*dy; k.box(0.34,0.035,3.1,0x5a3e2a,X(0.28),y,0); cb(y+0.0175,i);}};
  if(kind==='pashmina'){
    shelves(3,0.55,0.45,y=>{for(let z=-1.3;z<=1.31;z+=0.52){let yy=y; const n=randi(2,4);
      for(let j=0;j<n;j++){const h=rand(0.05,0.07); k.box(0.3,h,0.38,pick(PASH),X(0.28),yy+h/2,z+rand(-.03,.03)); yy+=h;}}});
    k.cyl(0.015,3.0,0x6b5a4a,X(0.62),SW+2.05,0,5,Math.PI/2,0,0);   // a rail of scarves hung out front
    for(let z=-1.2;z<=1.21;z+=0.4) k.box(0.03,rand(0.9,1.25),0.34,pick(PASH),X(0.62),SW+1.45,z,0,0,o*0.04);
  } else if(kind==='gear'){
    k.cyl(0.015,3.0,0x9a9a9a,X(0.7),SW+2.05,0,5,Math.PI/2,0,0);
    for(let z=-1.2;z<=1.21;z+=0.8){const c=pick(GEAR);   // jackets on hangers: hook, body, hood, hanging sleeves, zip
      k.box(0.02,0.1,0.02,0x9a9a9a,X(0.7),SW+1.99,z); k.box(0.15,0.6,0.4,c,X(0.7),SW+1.6,z); k.box(0.14,0.14,0.22,c,X(0.7),SW+1.95,z);
      for(const s_ of [-1,1]) k.box(0.12,0.52,0.09,c,X(0.7),SW+1.58,z+s_*0.25,s_*0.12,0,0);
      k.box(0.155,0.58,0.02,0x1c1c1c,X(0.7),SW+1.6,z);}
    for(let i=0;i<3;i++){const c=pick(GEAR), z=-1.0+i*0.75; k.box(0.26,0.5,0.34,c,X(0.42),SW+0.25,z); k.box(0.28,0.12,0.36,0x26282b,X(0.42),SW+0.52,z); k.box(0.06,0.3,0.22,c,X(0.57),SW+0.28,z);}
    for(let i=0;i<4;i++){const c=i%2?0x5a3a22:0x3a2a1c; for(const dz of [-0.06,0.06]){k.box(0.24,0.07,0.1,0x1c1c1c,X(0.9),SW+0.035,-1.1+i*0.7+dz); k.box(0.12,0.16,0.1,c,X(0.86),SW+0.15,-1.1+i*0.7+dz);}}   // pairs of boots
  } else if(kind==='bowls'){
    shelves(3,0.5,0.45,y=>{for(let z=-1.3;z<=1.31;z+=0.52){const r=rand(0.1,0.16); k.cyl(r,r*0.6,pick(BRASS),X(0.28),y+r*0.3,z,7,0,0,0,0.55);}});
    for(const z of [-2.35,2.35]){k.box(0.04,0.95,0.66,0x8a1c1c,X(0.12),SW+1.5,z); k.box(0.05,0.7,0.46,pick([0x1f3a6a,0xc06a2a,0x2e5a3a]),X(0.13),SW+1.52,z); k.sph(0.1,0xd4a72c,X(0.16),SW+1.6,z,6);}   // thangkas
    k.box(0.5,0.05,1.2,0x5a3e2a,X(0.75),SW+0.75,0); for(const z of [-0.45,0.45]) k.box(0.05,0.75,0.05,0x5a3e2a,X(0.75),SW+0.37,z);
    for(let i=0;i<3;i++){const r=0.12+i*0.03; k.cyl(r,r*0.6,pick(BRASS),X(0.75),SW+0.79+r*0.3,-0.4+i*0.4,8,0,0,0,0.55);}
  } else if(kind==='books'){
    shelves(4,0.4,0.42,y=>{let z=-1.45; while(z<1.42){const w=rand(0.09,0.17), h=rand(0.2,0.3); k.box(0.22,h,w,pick(SPINE),X(0.28),y+h/2,z+w/2); z+=w+0.005;}});
    k.box(0.6,0.05,1.3,0x5a3e2a,X(0.8),SW+0.72,0); for(const z of [-0.5,0.5]) k.box(0.05,0.72,0.05,0x5a3e2a,X(0.8),SW+0.36,z);
    for(let i=0;i<5;i++){let y=SW+0.745; for(let j=0;j<randi(2,4);j++){const h=0.05; k.box(0.22,h,0.16,pick(SPINE),X(0.8),y+h/2,-0.5+i*0.25,0,rand(-.2,.2),0); y+=h;}}
  } else if(kind==='food'||kind==='grill'||kind==='chiya'){
    k.box(0.5,0.95,1.7,STEEL,X(0.4),SW+0.475,-0.6); k.box(0.56,0.04,1.76,0x8a8f94,X(0.4),SW+0.97,-0.6);   // steel counter
    if(kind==='food') for(let j=0;j<3;j++) k.cyl(0.19,0.11,0xc8ccd0,X(0.4),SW+1.05+j*0.12,-0.8,12);   // momo steamer stack
    if(kind==='chiya'){k.cyl(0.13,0.26,0xb0b4b8,X(0.4),SW+1.12,-0.8,10); k.cone(0.13,0.12,0xb0b4b8,X(0.4),SW+1.31,-0.8,10);
      for(let i=0;i<5;i++) k.cyl(0.03,0.08,0xd9b38c,X(0.4),SW+1.03,-0.3+i*0.1,6);}   // kettle and glasses of tea
    if(kind==='grill'){k.box(0.36,0.2,1.0,0x1c1c1c,X(0.75),SW+0.95,0.6); k.box(0.32,0.03,0.9,0xd2581e,X(0.75),SW+1.06,0.6);
      for(let i=0;i<6;i++) k.box(0.42,0.025,0.025,0x8a4a2a,X(0.75),SW+1.1,0.25+i*0.14);
      for(const z of [0.25,0.95]) k.box(0.04,0.85,0.04,0x2a2a2a,X(0.75),SW+0.42,z);}
    else for(let t=0;t<2;t++){const c=pick([0xc62828,0x1e5aa8,0x2e7d32]), z=0.5+t*0.9;   // plastic table and stools
      k.cyl(0.28,0.04,c,X(0.95),SW+0.6,z,10); k.cyl(0.04,0.58,c,X(0.95),SW+0.3,z,6);
      for(const dz of [-0.36,0.36]) k.cyl(0.13,0.36,c,X(0.95),SW+0.18,z+dz,8,0,0,0,0.75);}
    k.box(0.04,0.6,0.42,0x1c2a1c,X(0.12),SW+1.55,1.35); k.box(0.045,0.5,0.34,0x2e4a2e,X(0.125),SW+1.55,1.35);   // menu board
  } else { // guest house: glass doors, plants in pots, a bench
    k.box(0.05,2.0,1.6,0x6f8fa0,X(0.13),SW+1.0,0); k.box(0.06,2.0,0.05,0x3a3a3a,X(0.14),SW+1.0,0);
    for(const z of [-1.3,1.3]){k.cyl(0.18,0.34,0xb5562e,X(0.45),SW+0.17,z,8,0,0,0,0.75); k.sph(0.3,0x3c7f33,X(0.45),SW+0.55,z,7);}
    k.box(0.36,0.06,1.0,0x6b4a2a,X(0.5),SW+0.44,0.0); for(const z of [-0.4,0.4]) k.box(0.3,0.42,0.06,0x5a3e2a,X(0.5),SW+0.21,z);
  }
}
