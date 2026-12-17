// Kathmandu Dash: Momo Run — shopfronts. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   6b. SHOPFRONTS: what a Thamel shop sells matches its sign
   A rolled-up metal shutter, concrete pillars and a step, then goods for the
   kind of shop: folded pashminas, hanging jackets, brass bowls, book spines, a
   momo counter. Merged into the building's one mesh each time a slot is placed
   (configureSlot in 06-track.js), so it costs no extra draw calls.
   ===================================================================== */
const SHOP_KIND={'MOMO & CHOWMEIN':'food','खाजा घर':'food','थकाली भान्छा':'food','सेकुवा':'grill','ROOFTOP RESTAURANT':'food','चिया नास्ता':'chiya',
  'TREKKING GEAR':'gear','PASHMINA HOUSE':'pashmina','SINGING BOWL & HANDICRAFT':'bowls','BOOKS & MAPS':'books','GUEST HOUSE':'guest'};
Object.assign(SHOP_KIND,{'मोबाइल सेन्टर':'phones','ELECTRONICS & REPAIRING':'tv','रेडिमेड पसल':'clothes','TAILORING & CUTTING':'clothes','CYBER & PHOTOCOPY':'cyber',
  'PHOTO STUDIO':'photo','SAREE CENTRE':'saree','मिठाई पसल':'sweets','GOLD & SILVER JEWELLERS':'gold'});
Object.assign(SHOP_KIND,{'LIVE MUSIC':'bar','HAPPY HOUR':'bar','ROOFTOP BAR':'bar','दोहोरी साँझ':'dohori','सेकुवा कर्नर':'grill','MOMO & THUKPA':'food','DJ NIGHT':'club'});
Object.assign(SHOP_KIND,{'ग्यास पसल · LP GAS':'gas','किराना पसल':'kirana','साइकल मर्मत':'cycle','NURSERY · नर्सरी':'nursery','मोमो पसल':'food',
  'दूध दही पसल':'dahi','CYBER CAFE':'cyber','औषधि पसल · PHARMACY':'pharmacy'});
const ASAN_KINDS=['spice','spice','pots','cloth'];   // Asan has no signs: grain and spice sellers, utensil shops, cloth
const SIGN_KIND=new Map();
for(const set in SIGN_SETS) SIGN_SETS[set].forEach((s,i)=>SIGN_KIND.set(SIGN_MATS[set][i],SHOP_KIND[s[0]]||'pashmina'));

const PASH=[0xb8a089,0x7a2e3a,0x3e5a7a,0xc9a24a,0x5f7a5a,0x8a5a7a,0xd8cfc0,0x9a3d2a,0x4a3f5c,0xa86a4a];   // wool dyes, not neon
const GEAR=[0xb03a2e,0x1f3a5f,0xd9752a,0x26282b,0x2e6b52,0x5d6d7e,0xc9a227,0x3a4a6b];
const BRASS=[0xb8862b,0xa0702a,0xc9a14a,0x8a6a3a,0x9c7b3c];
const SPINE=[0x7a2e2a,0x2f4a6a,0x3e5f3a,0xb89a5a,0x5a3a5a,0xd8cfc0,0x8a5a2a,0x2a2a2a,0xa84a3a,0x4a6a7a];
const SPICE=[0xd9a520,0xb02a1a,0x8a6a3a,0xc86a2a,0xeae2d0,0x2a2420,0x7a8a3a,0xe0c890];   // turmeric, chilli, cumin, masoor, rice, mustard seed, dried herbs, chiura
const SILK=[0xa0182a,0x1f6a4a,0xd4a020,0x6a1a6a,0xc8325a,0x1a3a8a,0xe06a1a];
const STEEL=0xb8bcc0, CONCRETE=0x9a9184, METAL=0x7e848a;
const KIRANA=[0xe8202a,0xffd400,0x1e4fd8,0xff7a00,0x2e7d32,0xf4f4f4,0x7a1fa2,0xc62828];   // noodle packets, biscuits, soap, sachets
const LPG=[0xb71c1c,0xc62828,0x9c1b1b];
/** A bicycle standing along the road (z), wheels 0.6 m. */
function bicycle(k,x,y,z,c){
  for(const dz of [-0.48,0.48]){k.tor(0.3,0.03,0x1c1c1c,x,y+0.32,z+dz,0,Math.PI/2,0); k.cyl(0.03,0.06,0x8a8f94,x,y+0.32,z+dz,5,0,0,Math.PI/2);}
  k.box(0.04,0.04,0.6,c,x,y+0.66,z); k.box(0.04,0.04,0.66,c,x,y+0.5,z-0.05,0.62,0,0); k.box(0.04,0.42,0.04,c,x,y+0.5,z+0.2,-0.25,0,0);
  k.box(0.04,0.04,0.5,c,x,y+0.34,z+0.24); k.box(0.12,0.05,0.22,0x1c1c1c,x,y+0.78,z+0.24);   // chain stay, saddle
  k.box(0.04,0.44,0.04,c,x,y+0.52,z-0.44,0.2,0,0); k.box(0.46,0.03,0.03,0x2a2a2a,x,y+0.86,z-0.4);   // fork, handlebar
}

/** Adds the shopfront for `kind` to kit k. s = {fx (facade x), o (+1 or -1, towards the road), SW (pavement height)}. */
function shopGoods(k,kind,s,gk,neon){
  const {fx,o,SW}=s, X=d=>fx+o*d;
  if(kind==='shut'){   // closed for the night: pillars, step, the shutter pulled right down and padlocked
    for(const z of [-1.82,1.82]) k.box(0.26,2.5,0.24,CONCRETE,X(0.12),SW+1.25,z);
    k.box(0.5,0.12,3.4,CONCRETE,X(0.3),SW+0.06,0); k.box(0.26,0.3,3.4,METAL,X(0.16),SW+2.27,0);
    for(let y=0.14;y<2.12;y+=0.09) k.box(0.03,0.08,3.36,y%0.18<0.09?METAL:0x8c9298,X(0.12),SW+y,0);
    k.box(0.05,0.1,0.5,0x5c6166,X(0.14),SW+0.2,0); k.box(0.04,0.12,0.08,0xb8862b,X(0.17),SW+0.12,0.12);   // handle bar and padlock
    return;
  }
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
    if(gk) for(let z=-1.6;z<=1.61;z+=0.4) gk.sph(0.04,0xffd890,X(1.0),SW+2.32+Math.cos(z*1.9)*0.05,z,5);   // open late: bulbs under the awning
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
  } else if(kind==='spice'){   // open sacks heaped with spice and grain, tins and jars on the shelves behind
    shelves(2,1.1,0.42,y=>{for(let z=-1.3;z<=1.31;z+=0.32) k.cyl(0.08,0.2,pick([0xc8ccd0,0xd8c8a0,0x8a6a3a]),X(0.28),y+0.1,z,6);});
    k.box(0.9,0.2,3.2,0x5a3e2a,X(0.75),SW+0.1,0);
    for(let i=0;i<5;i++){const z=-1.3+i*0.65, x=X(0.55+(i%2)*0.35), c=pick(SPICE);
      k.cyl(0.24,0.42,0xb89a6a,x,SW+0.41,z,8); k.cyl(0.26,0.06,0x9a7a4a,x,SW+0.62,z,8); k.cone(0.22,0.16,c,x,SW+0.7,z,8);}
    k.box(0.3,0.04,0.5,0x9a9a9a,X(1.05),SW+0.62,1.4); k.cyl(0.015,0.4,0x9a9a9a,X(1.05),SW+0.42,1.4,4);   // a weighing scale
  } else if(kind==='pots'){   // steel and brass utensils: hung from the rail, stacked on shelves, water pots on the step
    k.cyl(0.015,3.0,0x6b5a4a,X(0.62),SW+2.05,0,5,Math.PI/2,0,0);
    for(let z=-1.3;z<=1.31;z+=0.37){const c=Math.random()<0.6?STEEL:pick(BRASS), r=rand(0.1,0.16); k.cyl(r,r*1.1,c,X(0.62),SW+1.8,z,7,0,0,0,0.8);}
    shelves(3,0.5,0.45,y=>{for(let z=-1.3;z<=1.31;z+=0.45){const n=randi(3,6); k.cyl(0.14,n*0.025,STEEL,X(0.28),y+n*0.0125,z,8); k.cyl(0.145,0.01,0x8a8f94,X(0.28),y+n*0.0125,z,8);}});   // stacks of steel plates
    for(let i=0;i<4;i++){const z=-1.2+i*0.8, c=i%2?pick(BRASS):0xb5652e;   // gagri: round body, narrow neck, flared lip
      k.sph(0.17,c,X(0.95),SW+0.2,z,7); k.cyl(0.06,0.1,c,X(0.95),SW+0.4,z,6); k.cyl(0.09,0.03,c,X(0.95),SW+0.46,z,6);}
  } else if(kind==='cloth'){   // bolts of cloth on the shelves, lengths of dhaka and silk hung at the front
    shelves(4,0.4,0.42,y=>{for(let z=-1.35;z<=1.36;z+=0.3) k.box(0.3,0.24,0.26,pick(SILK.concat(PASH)),X(0.28),y+0.12,z);});
    for(let z=-1.2;z<=1.21;z+=0.6){const c=pick(SILK); k.box(0.03,1.3,0.5,c,X(0.7),SW+1.4,z); k.box(0.035,0.08,0.5,0xd4a020,X(0.7),SW+0.8,z);}
    k.cyl(0.015,3.0,0x6b5a4a,X(0.7),SW+2.05,0,5,Math.PI/2,0,0);
  } else if(kind==='phones'||kind==='gold'||kind==='sweets'){   // glass counters: the goods sit in a lit case
    const gold=kind==='gold', sweets=kind==='sweets';
    for(const z of [-0.85,0.85]){k.box(0.5,0.8,1.5,gold?0x5a1a1a:0x2a2a2e,X(0.42),SW+0.4,z);   // the case is drawn as its steel edges only, so the goods show
      for(const dz of [-0.74,0.74]) k.box(0.5,0.22,0.02,0xc8ccd0,X(0.42),SW+0.91,z+dz); k.box(0.02,0.22,1.5,0xc8ccd0,X(0.18),SW+0.91,z);
      k.box(0.46,0.02,1.42,gold?0x8a1a2a:sweets?0xd8d0c0:0xd8dce0,X(0.42),SW+0.81,z);
      for(let i=0;i<5;i++){const zz=z-0.56+i*0.28;
        if(gold){k.cyl(0.07,0.012,0xe0b030,X(0.42),SW+0.83,zz,8); k.cyl(0.045,0.014,0x8a1a2a,X(0.42),SW+0.83,zz,6);}
        else if(sweets){const c=pick([0xf08a1a,0xf6efe0,0x7ab040,0xe0b060]); for(const dx of [-0.1,0.1]) k.box(0.12,0.06,0.12,c,X(0.42+dx),SW+0.85,zz);}
        else for(const dx of [-0.1,0.1]) k.box(0.13,0.02,0.07,pick([0x111111,0x2a3a6a,0x6a6a72]),X(0.42+dx),SW+0.83,zz,0,0.3,0);}}
    if(gold){k.box(0.36,0.9,0.6,0x4a4f55,X(0.24),SW+1.55,0); k.cyl(0.06,0.04,0xc0c4c8,X(0.43),SW+1.6,0,8,0,0,Math.PI/2);}   // the safe
    else if(sweets) for(let i=0;i<3;i++) k.cyl(0.2,0.05,0xc8ccd0,X(0.3),SW+1.25+i*0.3,0,10);   // trays stacked on the back shelf
    else for(let z=-1.2;z<=1.21;z+=0.8){k.box(0.03,0.9,0.6,pick([0x1e4fd8,0xe8202a,0x111111]),X(0.14),SW+1.6,z); k.box(0.035,0.6,0.3,0x2a2a2e,X(0.145),SW+1.6,z);}   // phone posters
  } else if(kind==='tv'){   // televisions stacked by size, boxed appliances, a speaker tower
    for(let i=0;i<3;i++){const w=0.95-i*0.2, z=-0.9+(i%2)*0.2, y=SW+0.35+i*0.58;
      k.box(0.22,w*0.56,w,0x1a1a1a,X(0.32),y+w*0.28,z); k.box(0.02,w*0.48,w*0.9,pick([0x2a5a8a,0x3a7a6a,0x6a3a7a]),X(0.44),y+w*0.28,z);}
    k.box(0.5,0.35,1.0,0x2a2a2a,X(0.3),SW+0.18,-0.9);
    for(let i=0;i<3;i++) k.box(0.5,0.45,0.55,0xc8b48a,X(0.4),SW+0.22+i*0.45,0.9);   // cardboard boxes
    k.box(0.3,1.1,0.3,0x1c1c1c,X(0.75),SW+0.55,1.5); for(const y of [0.4,0.8]) k.cyl(0.09,0.02,0x5a5a5a,X(0.9),SW+y,1.5,8,0,0,Math.PI/2);
  } else if(kind==='clothes'){   // a rail of shirts and kurtas, stacks of jeans, a mannequin
    k.cyl(0.015,3.0,0x9a9a9a,X(0.7),SW+2.0,0,5,Math.PI/2,0,0);
    for(let z=-1.3;z<=1.31;z+=0.28){const c=pick(CLOTH.concat(GEAR)); k.box(0.12,0.7,0.24,c,X(0.7),SW+1.6,z); k.box(0.1,0.12,0.06,c,X(0.7),SW+1.88,z+0.13);}
    for(let i=0;i<3;i++){let y=SW; for(let j=0;j<randi(4,7);j++){k.box(0.34,0.05,0.4,pick([0x2a3a6a,0x3a4a7a,0x1c2440,0x5a6a8a]),X(0.35),y+0.025,-1.0+i*0.5); y+=0.05;}}
    const mz=1.2; k.box(0.14,0.6,0.34,pick(SILK),X(0.35),SW+1.2,mz); k.sph(0.1,0xd8c8b0,X(0.35),SW+1.62,mz,6); k.box(0.12,0.6,0.3,0x2a3a6a,X(0.35),SW+0.6,mz);
  } else if(kind==='saree'){   // sarees draped in a fan over stands, gold borders catching the light
    for(let z=-1.2;z<=1.21;z+=0.6){const c=pick(SILK); k.box(0.04,1.6,0.42,c,X(0.4),SW+1.1,z,0,0,o*0.08); k.box(0.045,0.1,0.42,0xd4a020,X(0.4),SW+0.35,z,0,0,o*0.08);}
    shelves(2,1.6,0.35,y=>{for(let z=-1.35;z<=1.36;z+=0.27) k.box(0.3,0.08,0.24,pick(SILK),X(0.28),y+0.04,z);});
  } else if(kind==='gas'){   // LP gas: red cylinders stood in rows out front and chained, two lying ready to go out on a delivery bike, a weighing scale
    const cyl=(x,z)=>{const c=pick(LPG); k.cyl(0.16,0.46,c,x,SW+0.25,z,10); k.sph(0.16,c,x,SW+0.48,z,6,1,0.45,1); k.cyl(0.045,0.1,0x9e9e9e,x,SW+0.58,z,6); k.cyl(0.13,0.04,0x2a2a2a,x,SW+0.03,z,10);};
    for(let r=0;r<2;r++) for(let i=0;i<6;i++) cyl(X(0.42+r*0.36),-1.25+i*0.42+(r?0.2:0));
    k.box(0.02,0.02,2.6,0x5a5a5a,X(0.98),SW+0.42,0); for(const z of [-1.4,1.4]) k.box(0.05,0.6,0.05,0x5a5a5a,X(0.98),SW+0.3,z);   // the chain and its posts
    for(const z of [1.75,2.1]) k.cyl(0.16,0.5,pick(LPG),X(1.5),SW+0.16,z,10,0,0,Math.PI/2);
    k.box(0.36,0.06,0.36,METAL,X(1.45),SW+0.1,-1.85); k.box(0.3,0.14,0.04,0xf4f4f4,X(1.45),SW+0.2,-2.02);
  } else if(kind==='kirana'){   // a kirana: shelves of noodle packets and soap, plastic jars of biscuits on the counter, sachet strips hung at the front, a sack of rice
    shelves(3,0.55,0.45,y=>{for(let z=-1.35;z<=1.36;z+=0.18){const h=rand(0.12,0.2); k.box(0.2,h,0.15,pick(KIRANA),X(0.28),y+h/2,z);}});
    k.box(0.5,0.9,2.2,0x6b4a30,X(0.8),SW+0.45,0.2); k.box(0.54,0.04,2.24,0x4a3220,X(0.8),SW+0.92,0.2);
    for(let i=0;i<4;i++){const z=-0.55+i*0.4; k.cyl(0.1,0.24,0xdfe8ea,X(0.8),SW+1.06,z,8); k.cyl(0.105,0.05,pick(KIRANA),X(0.8),SW+1.2,z,8);}
    for(let i=0;i<6;i++) k.box(0.02,rand(0.7,1.0),0.11,pick(KIRANA),X(0.5),SW+1.68,-1.45+i*0.16);
    k.cyl(0.22,0.52,0xe8dcc0,X(1.35),SW+0.26,-1.55,8); k.cyl(0.2,0.04,0xd8cba8,X(1.35),SW+0.54,-1.55,8);
  } else if(kind==='cycle'){   // cycle repair: tyres and tubes hung on the wall, a bicycle out front, a pump, a basin of water for finding the puncture
    for(let z=-1.3;z<=1.31;z+=0.45) k.tor(0.3,0.035,0x1c1c1c,X(0.16),SW+1.75,z,0,Math.PI/2,0);
    for(let z=-1.1;z<=1.11;z+=0.55) k.tor(0.2,0.02,0x3a3a3a,X(0.16),SW+1.05,z,0,Math.PI/2,0);
    bicycle(k,X(1.2),SW,0.5,pick([0x1e4fd8,0xc62828,0x2a2a2a,0x2e7d32]));
    k.cyl(0.03,0.6,0x2a2a2a,X(0.7),SW+0.3,-1.2,6); k.box(0.22,0.03,0.06,0x2a2a2a,X(0.7),SW+0.62,-1.2); k.box(0.22,0.04,0.14,0x2a2a2a,X(0.7),SW+0.02,-1.2);
    k.box(0.5,0.12,0.6,0x6a5a4a,X(1.35),SW+0.06,-1.75); k.box(0.46,0.02,0.56,0x4a6a7a,X(1.35),SW+0.12,-1.75);
  } else if(kind==='nursery'){   // a plant nursery: pots of marigolds, saplings and flowering plants spill onto the pavement under a green shade net
    const bed=MODELS.garden&&Math.random()<0.85, bz=rand(-0.85,-0.75);   // a raised brick bed of flowers in bloom (Sketchfab's garden set), pots beside it
    if(bed){k.box(1.5,0.26,1.5,0x9a4a2b,X(1.0),SW+0.13,bz); k.box(1.38,0.04,1.38,0x4a3626,X(1.0),SW+0.27,bz); k.model('garden',{w:1.36},X(1.0),SW+0.28,bz,rand(0,6.28));}
    for(let i=0;i<(bed?6:10);i++){const px=X(rand(0.35,1.7)), pz=bed?rand(0.25,1.7):rand(-1.7,1.7), r=rand(0.12,0.2), t=Math.random();
      k.cyl(r,r*1.4,pick([0xa0522d,0x8b4a2b,0x2a2a2a]),px,SW+r*0.7,pz,8,0,0,0,0.75);
      if(t<0.45){k.leaf(r*1.2,0x3c7f33,px,SW+r*1.7,pz,6); for(let j=0;j<4;j++) k.sph(r*0.35,pick([0xff8c00,0xffb000,0xff6f00]),px+rand(-r,r),SW+r*2.2,pz+rand(-r,r),5);}   // marigolds
      else if(t<0.7) k.cone(r*0.9,r*4,0x2f6b2a,px,SW+r*3.4,pz,6);
      else{k.leaf(r*1.3,0x4a8a3a,px,SW+r*1.8,pz,6); k.sph(r*0.4,pick([0xe91e63,0xffffff,0xd81b60]),px,SW+r*2.7,pz,5);}}
    k.box(1.9,0.03,3.6,0x1f4a2a,X(1.0),SW+2.3,0); for(const z of [-1.7,1.7]) k.box(0.05,2.3,0.05,0x5a4a3a,X(1.9),SW+1.15,z);
  } else if(kind==='dahi'){   // milk and curd: a white counter of clay pots of curd, steel milk cans on the step, a glass-fronted fridge
    k.box(0.5,0.9,1.8,0xe8e8e8,X(0.45),SW+0.45,-0.5);
    for(let i=0;i<5;i++) k.cyl(0.11,0.09,0xa0522d,X(0.45),SW+0.95,-1.2+i*0.3,8,0,0,0,0.7);
    for(let i=0;i<3;i++){const z=0.8+i*0.36; k.cyl(0.15,0.5,STEEL,X(1.0),SW+0.25,z,10); k.cyl(0.08,0.12,STEEL,X(1.0),SW+0.56,z,8);}
    k.box(0.5,1.5,0.7,0xf4f4f4,X(0.3),SW+0.75,1.0); k.box(0.02,1.25,0.58,0x9ac8e8,X(0.56),SW+0.85,1.0);
  } else if(kind==='pharmacy'){   // a pharmacy: shelves of medicine boxes, a glass counter, a green cross on the pillar
    shelves(4,0.5,0.4,y=>{for(let z=-1.35;z<=1.36;z+=0.14){const h=rand(0.08,0.14); k.box(0.16,h,0.11,pick([0xffffff,0xe3f2fd,0xfff3e0,0xe8f5e9,0xfce4ec]),X(0.28),y+h/2,z);}});
    k.box(0.5,0.9,2.6,0xcfe8ee,X(0.85),SW+0.45,0); k.box(0.52,0.04,2.62,0x9ab0b8,X(0.85),SW+0.92,0);
    k.box(0.05,0.36,0.12,0x2e7d32,X(0.27),SW+2.0,-1.82); k.box(0.05,0.12,0.36,0x2e7d32,X(0.27),SW+2.0,-1.82);
  } else if(kind==='cyber'){   // desks with monitors and plastic chairs
    k.box(0.6,0.04,3.0,0x7a5a3a,X(0.4),SW+0.75,0); k.box(0.5,0.72,0.04,0x5a3e2a,X(0.4),SW+0.37,0);
    for(let i=0;i<3;i++){const z=-1.0+i*1.0; k.box(0.08,0.36,0.46,0x1c1c1c,X(0.22),SW+1.0,z); k.box(0.02,0.3,0.4,0x3a7ab0,X(0.265),SW+1.0,z);
      k.cyl(0.18,0.06,0xc62828,X(0.85),SW+0.45,z,8); k.box(0.06,0.4,0.34,0xc62828,X(1.0),SW+0.68,z);}
  } else if(kind==='photo'){   // framed portraits on the wall, a camera on a tripod, a painted backdrop
    k.box(0.03,1.4,1.6,0x6a8ab0,X(0.14),SW+1.2,0.6);
    for(let i=0;i<6;i++){const z=-1.5+(i%3)*0.35, y=SW+1.1+Math.floor(i/3)*0.5; k.box(0.04,0.38,0.3,0x3b2314,X(0.14),y,z); k.box(0.045,0.3,0.22,pick([0xc8a080,0x9ab0c8,0xd0c0a0]),X(0.15),y,z);}
    k.box(0.2,0.14,0.14,0x1c1c1c,X(0.8),SW+1.3,0.6); k.cyl(0.04,0.1,0x2a2a2a,X(0.68),SW+1.3,0.6,6,0,0,Math.PI/2);
    for(const a of [0,2.1,4.2]) k.cyl(0.015,1.25,0x3a3a3a,X(0.8+Math.cos(a)*0.12),SW+0.62,0.6+Math.sin(a)*0.12,4,Math.sin(a)*0.15,0,-Math.cos(a)*0.15);
  } else if(kind==='club'){   // a club opened onto the pavement: a lit dance floor out front, a DJ at the back, a mirror ball (pooled, 06-track.js)
    gk.box(0.03,2.0,3.3,0x1a0a2e,X(0.14),SW+1.0,0);
    gk.model('dancefloor',{w:1.9,len:3.1,stretch:true},X(1.15),SW+0.004,0);
    k.box(0.45,0.95,1.2,0x1c1c1c,X(0.4),SW+0.47,-1.0); gk.box(0.02,0.12,0.9,0x3de8ff,X(0.63),SW+0.75,-1.0);   // the DJ desk and its glowing deck
    const dj=person(k,X(0.2),SW,-1.0,0x1c1c1c,{woman:false,ry:-o*Math.PI/2}); k.tor(0.1,0.02,0x2a2a2a,X(0.2),SW+0.95*dj.h,-1.0,0,Math.PI/2,0);   // headphones
    for(const z of [-0.45,1.5]){k.box(0.4,0.75,0.4,0x1c1c1c,X(0.35),SW+0.38,z); k.cyl(0.12,0.02,0x3a3a3a,X(0.56),SW+0.48,z,10,0,0,Math.PI/2);}   // speakers
    k.cyl(0.008,0.5,0x9a9a9a,X(1.15),SW+2.12,0,4);   // the ball's rod
    person(k,X(1.4),SW,0.6,pick(SILK),{woman:true,ry:-o*Math.PI/2-0.7*o}); person(k,X(1.7),SW,-0.9,pick(CLOTH),{woman:false,ry:-o*Math.PI/2+0.4*o});   // more of the crowd
    const nc=neon||0x7cff4a; gk.box(0.05,0.05,3.4,nc,X(0.3),SW+2.15,0); for(const z of [-1.68,1.68]) gk.box(0.05,1.8,0.05,nc,X(0.3),SW+1.25,z);
  } else if(kind==='bar'||kind==='dohori'){
    k.box(0.04,2.1,3.3,0x1c1214,X(0.14),SW+1.05,0);   // the dark room behind
    if(kind==='bar'){   // a counter, a back-lit shelf of bottles, stools, and a band on a little stage
      for(const y of [1.25,1.62]){k.box(0.2,0.03,1.7,0x3b2314,X(0.22),SW+y,-0.75); gk.box(0.02,0.02,1.7,0xffa040,X(0.17),SW+y-0.02,-0.75);
        for(let z=-1.5;z<=0.01;z+=0.15) k.cyl(0.035,rand(0.2,0.3),pick([0x2e6b2e,0x6a3a10,0xd8d0b0,0x3a2a5a,0x8a1a1a]),X(0.22),SW+y+0.14,z,6);}
      k.box(0.5,1.05,1.9,0x3b2314,X(0.8),SW+0.52,-0.7); k.box(0.56,0.05,1.96,0x6a4a2a,X(0.8),SW+1.07,-0.7);
      for(let i=0;i<3;i++){const z=-1.3+i*0.55; k.cyl(0.14,0.04,0xb02020,X(1.25),SW+0.72,z,8); k.cyl(0.025,0.7,0x8a8a8a,X(1.25),SW+0.36,z,5);}
      k.box(0.6,0.2,1.3,0x2a2a2a,X(0.5),SW+0.1,1.0);   // the stage
      const g=person(k,X(0.45),SW+0.2,0.7,pick([0x1c1c1c,0x7a1f1f,0x2b3a5a]),{woman:false,ry:-o*Math.PI/2});   // guitarist
      k.box(0.08,0.3,0.36,0x8a4a1a,X(0.55),SW+0.2+0.55*g.h,0.68,0,0,0.5*o); k.box(0.04,0.05,0.5,0x2a1a0a,X(0.56),SW+0.2+0.62*g.h,0.95,0.5,0,0);
      k.cyl(0.2,0.22,0xd8d0c8,X(0.45),SW+0.32,1.35,10); k.cyl(0.14,0.15,0xd8d0c8,X(0.3),SW+0.55,1.15,10);   // drums
      k.cyl(0.17,0.01,0xd4a72c,X(0.3),SW+0.95,1.5,10); k.cyl(0.012,0.75,0x8a8a8a,X(0.3),SW+0.58,1.5,4);
      person(k,X(0.2),SW+0.2,1.45,pick(CLOTH),{woman:false,ry:-o*Math.PI/2,h:1.2});   // the drummer, sitting behind his kit
      k.box(0.05,0.7,0.5,0x1c1c1c,X(1.7),SW+0.35,1.4,0,0,0.25*o); gk.box(0.01,0.42,0.38,0xf0f0f0,X(1.66+0.09),SW+0.4,1.4,0,0,0.25*o);   // "live tonight" chalk board
    } else {   // dohori saanjh: a man and a woman trade sung verses over the madal while guests eat at low tables
      person(k,X(0.5),SW,-0.9,pick(SILK),{woman:true,ry:-o*Math.PI/2-o*0.7});
      person(k,X(0.5),SW,-0.1,DAURA,{woman:false,topi:true,ry:-o*Math.PI/2+o*0.7});
      gk.box(0.03,1.9,3.2,0x4a2416,X(0.16),SW+1.0,0);   // the warm-lit room behind
      const mp=person(k,X(0.35),SW,0.85,pick(CLOTH),{woman:false,topi:true,ry:-o*Math.PI/2});   // the madal player, drum slung at his waist
      const my=SW+0.56*mp.h; k.cyl(0.11,0.42,0x7a3a14,X(0.55),my,0.85,10,Math.PI/2,0,0); for(const dz of [-0.2,0.2]) k.cyl(0.1,0.03,0x1c1c1c,X(0.55),my,0.85+dz,10,Math.PI/2,0,0);
      for(let i=0;i<2;i++){const z=-1.0+i*1.4; k.box(0.6,0.25,0.9,0x5a3a20,X(1.35),SW+0.125,z); k.box(0.8,0.04,1.1,0xb8964a,X(1.35),SW+0.02,z);   // low table on a straw mat
        for(let j=0;j<3;j++) k.cyl(0.09,0.04,0xc0c4c8,X(1.35+rand(-.15,.15)),SW+0.27,z+(j-1)*0.25,10);}   // steel thalis
    }
    // neon tubes round the opening in the sign's colour, and a string of bulbs under the awning
    const nc=neon||0xff3df0;
    gk.box(0.05,0.05,3.4,nc,X(0.3),SW+2.15,0); for(const z of [-1.68,1.68]) gk.box(0.05,1.8,0.05,nc,X(0.3),SW+1.25,z);
    for(let z=-1.6;z<=1.61;z+=0.4) gk.sph(0.04,0xffd890,X(1.0),SW+2.32+Math.cos(z*1.9)*0.05,z,5);
  } else if(kind==='guest'){ // guest house: glass doors, plants in pots, a bench
    k.box(0.05,2.0,1.6,0x6f8fa0,X(0.13),SW+1.0,0); k.box(0.06,2.0,0.05,0x3a3a3a,X(0.14),SW+1.0,0);
    for(const z of [-1.3,1.3]){k.cyl(0.18,0.34,0xb5562e,X(0.45),SW+0.17,z,8,0,0,0,0.75); k.leaf(0.3,0x3c7f33,X(0.45),SW+0.55,z,7);}
    k.box(0.36,0.06,1.0,0x6b4a2a,X(0.5),SW+0.44,0.0); for(const z of [-0.4,0.4]) k.box(0.3,0.42,0.06,0x5a3e2a,X(0.5),SW+0.21,z);
  }
}

/** Ring Road: a tyre-puncture stall under a tin roof, built once with the slot's decor. */
function tyreStall(k,fx,o,SW){
  const X=d=>fx+o*d;
  for(const [x,z] of [[0.3,-1.6],[0.3,1.6],[1.9,-1.6],[1.9,1.6]]) k.box(0.08,2.3,0.08,0x5a4a3a,X(x),SW+1.15,z);
  k.box(1.9,0.04,3.6,0xb4babe,X(1.1),SW+2.35,0,0,0,-0.08*o).as('cgirust');   // corrugated tin roof
  for(let z=-1.6;z<=1.61;z+=0.2) k.box(1.9,0.03,0.04,0x6e7378,X(1.1),SW+2.38,z,0,0,-0.08*o);
  for(let i=0;i<3;i++){let y=SW; const z=-1.1+i*0.75; for(let j=0;j<randi(3,6);j++){k.cyl(0.32,0.2,0x1c1c1c,X(0.55),y+0.1,z,8); k.cyl(0.18,0.21,0x3a3a3a,X(0.55),y+0.1,z,6); y+=0.2;}}
  for(let z=-0.8;z<=0.81;z+=0.8) k.tor(0.22,0.025,0x2a2a2a,X(0.3),SW+1.75,z,0,Math.PI/2,0);   // inner tubes on a nail
  k.box(0.5,0.4,0.35,0xc62828,X(1.4),SW+0.2,1.1); k.cyl(0.1,0.45,0xb02020,X(1.4),SW+0.55,1.1,8);   // compressor
  k.box(0.4,0.6,0.04,0xffd400,X(1.9),SW+0.3,-1.2); k.box(0.42,0.04,0.06,0x111111,X(1.9),SW+0.3,-1.2);   // painted board on the ground
  k.box(0.5,0.12,0.7,0x6a5a4a,X(1.2),SW+0.06,-0.2);   // a water basin for finding the puncture
  k.box(0.46,0.02,0.66,0x4a6a7a,X(1.2),SW+0.12,-0.2);
}
