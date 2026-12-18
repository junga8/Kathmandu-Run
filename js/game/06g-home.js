// Kathmandu Dash: Momo Run — Swayambhu and Raniban. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   6g. SWAYAMBHU AND RANIBAN (16 Dec 2026) — the owner's own neighbourhood, so the most detailed part of the route.
   The road under Swayambhu: Buddha Park, a bike workshop, a snooker house over its jackpot machines, a video game parlour,
   an army office and rows of food stalls. Raniban: a scanned dhunge dhara, two gumbas, the army gate with GC Gas across the
   road, Ichangu Narayan on its hill and the stupa on Jamacho. Same rules and measures as 06c-landmarks.js.
   ===================================================================== */

/* ----- painted boards ----- one picture holds them all, so a landmark's signs are a single draw call */
const HOME_BOARDS={
  snooker:['SNOOKER HOUSE','#0d4a2a','#ffe27a',384,96],jackpot:['JACKPOT PARLOUR','#8a0f2a','#ffd23a',384,96],pool:['स्नुकर\nPOOL','#0d4a2a','#ffffff',160,160],slots:['ज्याकपट\n7 7 7','#8a0f2a','#ffd23a',160,160],
  games:['VIDEO GAME PARLOUR','#2a1f7a','#7ff0ff',384,96],gamev:['भिडियो\nगेम','#2a1f7a','#ffe14a',160,160],bikes:['BIKE WORKSHOP','#c0341a','#ffffff',384,96],bikev:['मोटरसाइकल\nमर्मत','#1d1d22','#ffc928',160,160],wash:['SERVICING · मोबिल','#f0c020','#1d1d1d',256,64],
  army:['सैनिक कार्यालय\nARMY OFFICE','#26402a','#f6edcf',384,128],gate:['सैनिक ब्यारेक\nARMY BARRACKS','#26402a','#f6edcf',384,128],nophoto:['फोटो खिच्न मनाही\nNO PHOTOS','#b3122e','#ffffff',192,96],
  nursery:['नर्सरी चोक\nNURSERY CHOWK','#2e7d32','#ffffff',384,128],
  gas:['GC GAS','#0b4fa0','#ffffff',384,96],gasv:['जी.सी. ग्यास\nGC GAS','#0b4fa0','#ffe14a',160,160],gast:['ग्यास पसल · GAS STORE','#ffffff','#c62828',256,64],
  momo:['मम · MOMO','#c8202a','#ffe14a',192,64],selroti:['सेल रोटी','#7a3a10','#ffe9c0',192,64],sekuwa:['सेकुवा','#1d1d1d','#ff9a3a',192,64],makai:['पोलेको मकै','#2f6b2a','#ffe14a',192,64],ukhu:['उखुको जुस','#2f8a3a','#ffffff',192,64],
  panipuri:['पानीपुरी · चटपटे','#e0701a','#ffffff',192,64],laphing:['LAPHING','#b3122e','#ffe14a',192,64],kulfi:['कुल्फी · ICE CREAM','#1f86c8','#ffffff',192,64],jeri:['जेरी स्वारी','#e8a21a','#7a1f1f',192,64],chiya:['चिया नास्ता','#1e4f8a','#ffffff',192,64],
};
const BOARD_UV={}; let homeMat=null;
function homeBoards(){
  if(homeMat) return homeMat; let x=0,y=0,row=0; const W=1024,H=1024, list=Object.entries(HOME_BOARDS).sort((a,b)=>b[1][4]-a[1][4]), at=[];
  for(const [id,[t,bg,fg,w,h]] of list){if(x+w>W){x=0; y+=row+2; row=0;} at.push([x,y,t,bg,fg,w,h]); BOARD_UV[id]=[(x+1)/W,1-(y+h-1)/H,(w-2)/W,(h-2)/H]; x+=w+2; row=Math.max(row,h);}
  const tx=canvasTex(W,H,g=>{for(const [X,Y,t,bg,fg,w,h] of at){g.save(); g.translate(X,Y); drawSign(g,t,bg,fg,w,h); g.restore();}}); tx.wrapS=tx.wrapT=THREE.ClampToEdgeWrapping;
  homeMat=new THREE.MeshLambertMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0}); signMats.push(homeMat); return homeMat;
}
const LM_BOARDS=[];   // what the landmark being built has hung up (buildLandmark joins them)
/** A board w x h m at (v, y, z). Without ry it faces you as you run up; FACE() faces the road. */
function board(k,id,v,y,z,w,h,ry=0){LM_BOARDS.push([id,hX(v),y,z,w,h,ry]); k.box(w+.1,h+.1,.06,0x23262a,hX(v)-Math.sin(ry)*.05,y,z-Math.cos(ry)*.05,0,ry,0);}
function boardMesh(dz){
  const n=LM_BOARDS.length, P=new Float32Array(n*12), N=new Float32Array(n*12), U=new Float32Array(n*8), I=[]; const mat=homeBoards();
  LM_BOARDS.forEach(([id,x,y,z,w,h,ry],i)=>{const c=Math.cos(ry), s=Math.sin(ry), q=BOARD_UV[id]; [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],j)=>{const o=(i*4+j); P.set([x+a*w/2*c,y+b*h/2,z+dz-a*w/2*s],o*3); N.set([s,0,c],o*3); U.set([q[0]+(a+1)/2*q[2],q[1]+(b+1)/2*q[3]],o*2);}); const o=i*4; I.push(o,o+1,o+2,o,o+2,o+3);});
  LM_BOARDS.length=0; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('uv',new THREE.BufferAttribute(U,2)); g.setIndex(I); return new THREE.Mesh(g,mat);
}
/** Builds fn's things dy higher: a temple on a hill. */
function raised(k,dy,fn){const n=HB.n, p=k.parts.length; fn(); for(let i=n;i<HB.n;i++) HB.P[i*3+1]+=dy; for(let i=p;i<k.parts.length;i++) k.parts[i].m.elements[13]+=dy;}
/** A shop you can see into: an open ground floor `deep` metres back, and `fl` floors of cement above. */
function openShop(k,z0,z1,fl,tint,inside,deep=4.2,cell='mWin2'){
  const t=hcol(tint), n=hcol(inside), H=3.4+fl*3; hUp(-deep,0,z0,z1,.27,'concrete',hcol(0x8f877a)); tFront(-deep,z0,z1,.27,3.4,'plain',n,2.6); hSide(-deep,0,z0+.12,.27,3.4,'plain',n,null); hDown(-deep,0,z0,z1,3.38,'white',hcol(0x5a544c));
  tSide(-deep-2,0,z1,.25,3.4,'plain',t,2.6); for(let f=0;f<fl;f++){const y=3.4+f*3; tFront(0,z0,z1,y,y+3,cell,t,3,[255,180,90]); tSide(-deep-2,0,z1,y,y+3,'plain',t,2.6); hBox(0,.3,y-.14,y+.06,z0,z1,'white',WHITE_T,true);} hUp(-deep-2,0,z0,z1,H,'concrete',STONE); tFront(.03,z0,z1,H,H+.8,'rail',WHITE_T,2.4);
  for(const z of [z0+.15,z1-.15]) k.box(.34,3.2,.3,tint,hX(-.12),1.85,z); return H;
}
/** Brick paving laid in bays, so that the bricks stay brick-sized. */
function paved(v0,v1,z0,z1,y,c){const a=Math.max(1,Math.round((v1-v0)/2.6)), b=Math.max(1,Math.round((z1-z0)/2.6)); for(let i=0;i<a;i++) for(let j=0;j<b;j++) hUp(lerp(v0,v1,i/a),lerp(v0,v1,(i+1)/a),lerp(z0,z1,j/b),lerp(z0,z1,(j+1)/b),y,'bricks',c);}
const toRoad=()=>HB.o*-1.57, toShop=()=>HB.o*1.57;

/* ----- the road under Swayambhu ----- */
/** The bike workshop: a machine on the stand with its wheel off, tyres on the wall, a mechanic on an oil tin. */
function bikeShop(k){
  const X=hX; openShop(k,-7,7,1,0xd8b48a,0x6f7a82); board(k,'bikes',.34,4.0,0,6.6,1.5,FACE()); board(k,'bikev',1.05,3.6,6.9,1.5,1.5); board(k,'wash',.34,2.95,-4.6,2.8,.62,FACE());
  for(let i=0;i<5;i++) motorbike(k,X(1.25),.25,5.9-i*.95,[0x8a1c1c,0x1c2f5a,0x1a1a1c,0xb84a1c,0x2e6b4a][i],(HB.o>0?1:-1)*(Math.PI/2-.35));
  k.box(1.2,.35,2.2,0xb03a22,X(-1.6),.45,-.4); motorbike(k,X(-1.6),.62,-.4,0x1c5fa8,0); k.cyl(.29,.1,0x1a1a1a,X(-.4),.33,-1.8,11); k.cyl(.15,.12,0x9a9ea2,X(-.4),.34,-1.8,7);
  for(let i=0;i<4;i++) for(let j=0;j<2;j++) k.tor(.3,.085,0x18181a,X(-4.0),1.5+j*.75,-5.8+i*.75,0,Math.PI/2,0); for(let i=0;i<5;i++) k.tor(.3,.1,0x1c1c1e,X(-.3),.37+i*.19,-6.2,Math.PI/2,0,0);
  k.box(.12,1.3,3.0,0x2f5f9a,X(-4.05),1.9,3.4); for(let i=0;i<9;i++) k.box(.06,.5-.04*i,.07,0xc8ccd0,X(-3.96),2.05,2.2+i*.3);   // spanners by size on a blue board
  k.box(.7,.8,1.8,0x6b4a2a,X(-3.5),.66,3.4); for(let i=0;i<6;i++) k.cyl(.09,.26,[0xc8202a,0xf0c020,0x2e7d32][i%3],X(-3.4),1.19,2.7+i*.28,7); k.cyl(.28,.7,0xd0402a,X(-.6),.85,5.2,10,Math.PI/2,0,0); k.cyl(.05,.4,0x1a1a1a,X(-.6),1.3,5.2,6); k.cyl(.24,.6,0x2f5f8a,X(-.35),.56,-5.1,9);
  sitter(k,-.75,.6,-1.3,{woman:false,ry:toShop(),cloth:0x2a3f6a,bottom:0x23305e}); k.cyl(.2,.35,0x8a8f94,X(-.75),.43,-1.3,8); person(k,X(-2.6),.27,.9,0x2a3f6a,{woman:false,ry:toRoad(),bottom:0x23305e}); person(k,X(.3),.25,1.6,0xc23a30,{woman:false,ry:toShop()}); person(k,X(.5),.25,-3.6,pick(CLOTH),{ry:toShop()});
}
/** A snooker table under its lamps. */
function snookerTable(k,gk,v,z,s=1){const x=hX(v); k.box(1.5*s,.16,2.7*s,0x5a2e18,x,1.02,z); k.box(1.28*s,.02,2.46*s,0x178a4a,x,1.115,z); for(const a of [-.6,.6]) for(const b of [-1.15,0,1.15]) k.box(.16,.72,.16,0x4a2412,x+a*s,.63,z+b*s); for(let i=0;i<9;i++) k.sph(.045,[0xc8102e,0xc8102e,0xc8102e,0xf2c21a,0x1a1a1a,0xf6f2e6,0x2f6fd0,0xff8fb0,0x6b3a1a][i],x+[0,.1,-.1,.3,0,-.35,.1,.2,-.3][i]*s,1.16,z+[-.7,-.8,-.8,.6,-1,.5,0,-.4,.9][i]*s,6);
  k.box(.5,.12,2.0*s,0x14532d,x,2.35,z); gk.box(.42,.03,1.9*s,0xfff2c0,x,2.28,z); for(const b of [-.8,.8]) k.box(.02,.95,.02,0x1a1a1a,x,2.85,z+b);}
/** The snooker house; next door to it, behind the same pillars, the jackpot machines. */
function snookerHouse(k,L,gk){
  const X=hX; openShop(k,-8.5,8.5,2,0x6a8f7c,0x2c4a3c,5,'mRibbon'); k.box(4.9,3.1,.16,0x7a1f2a,X(-2.5),1.82,-1.2);
  board(k,'snooker',.36,4.05,3.4,6.6,1.6,FACE()); board(k,'jackpot',.36,4.05,-4.9,6.2,1.6,FACE()); board(k,'pool',1.1,3.7,8.4,1.5,1.5); board(k,'slots',1.1,3.7,-1.05,1.5,1.5);
  snookerTable(k,gk,-1.9,5.3); snookerTable(k,gk,-1.9,1.4); person(k,X(-.5),.27,6.6,0x23305e,{woman:false,ry:toShop()}); k.cyl(.014,1.5,0xd8b47a,X(-.95),1.35,6.35,5,0,0,HB.o*1.15); person(k,X(-3.2),.27,3.4,0xc23a30,{woman:false,ry:toRoad()}); k.cyl(.014,1.45,0xd8b47a,X(-2.95),1.0,3.2,5); person(k,X(-.6),.27,2.6,0xe8e2d4,{woman:false,ry:0.6}); for(let i=0;i<6;i++) k.cyl(.014,1.4,0xd8b47a,X(-4.85),1.6,3.0+i*.12,4);
  const C=[0xff3a5a,0xffc21a,0x2ad0ff,0x8a4fff,0x2fd07a,0xff7a1a];   // the machines: lit screens, a lamp on top, a lever
  for(let i=0;i<6;i++){const z=-7.8+i*1.12; k.box(.75,1.75,.85,0x2a1430,X(-3.9),1.14,z); gk.box(.04,.62,.66,C[i],X(-3.5),1.5,z); gk.box(.05,.3,.66,0xfff0b0,X(-3.5),1.98,z); for(const d of [-.2,0,.2]) k.box(.03,.24,.16,0xf6f2e6,X(-3.47),1.46,z+d); k.box(.3,.1,.7,0xc8a030,X(-3.4),.98,z); gk.sph(.09,C[(i+2)%6],X(-3.8),2.12,z,6); k.cyl(.02,.4,0xc8ccd0,X(-3.4),1.35,z+.46,5); k.sph(.05,0xd0202a,X(-3.4),1.57,z+.46,5);}
  for(let i=0;i<4;i++){const z=-7.7+i*1.5; k.cyl(.17,.5,0x8a1f2a,X(-2.75),.52,z,8); person(k,X(-2.75),.27,z,pick(CLOTH),{woman:i===2,ry:toShop(),h:1.45});} for(let i=0;i<16;i++) gk.sph(.05,i%2?0xffe27a:0xff5a3a,X(.42),3.16,-8.0+i*.42,5);
  person(k,X(.9),.25,-2.4,pick(CLOTH),{woman:false,ry:toShop()}); motorbike(k,X(1.3),.25,7.2,0x1a1a1c,HB.o*1.2); motorbike(k,X(1.3),.25,6.1,0x8a1c1c,HB.o*1.2);
}
/** The video game parlour: a dark room, a row of screens, and every boy on the street. */
function gameParlour(k,L,gk){
  const X=hX, C=[[0x2ad0ff,0x1a6a3a],[0xff7a3a,0x3a2a8a],[0x58e07a,0x8a2a2a],[0xffd23a,0x1a4a8a]]; openShop(k,-5,5,1,0xa99ad0,0x241f48,4.4,'mWin3'); board(k,'games',.36,4.05,0,6.6,1.5,FACE()); board(k,'gamev',1.1,3.6,4.9,1.5,1.5);
  for(let i=0;i<4;i++){const z=-3.6+i*2.3, [a,b]=C[i]; k.box(.6,.75,1.7,0x4a3a2a,X(-3.6),.65,z); k.box(.5,.95,1.3,0x16161a,X(-3.6),1.52,z); gk.box(.04,.76,1.1,a,X(-3.33),1.54,z); gk.box(.045,.3,1.1,b,X(-3.325),1.3,z); gk.box(.05,.16,.16,0xffffff,X(-3.32),1.6,z-.25); gk.box(.05,.16,.16,0xff3a5a,X(-3.32),1.5,z+.3); k.box(.3,.06,.3,0x2a2a30,X(-3.15),1.05,z);
    for(const d of [-.38,.38]){k.cyl(.17,.4,0xc8202a,X(-2.4),.47,z+d,8); person(k,X(-2.4),.27,z+d,pick(CLOTH),{woman:false,ry:toShop(),h:rand(1.15,1.35),mask:false});}}
  k.box(.75,2.0,.9,0xb01a3a,X(-.55),1.27,-3.9); gk.box(.04,.6,.7,0x6af0ff,X(-.15),1.65,-3.9); gk.box(.04,.26,.8,0xffe14a,X(-.15),2.13,-3.9); k.box(.3,.1,.8,0x1a1a1a,X(-.05),1.15,-3.9); person(k,X(.55),.25,-3.9,0xf0c020,{woman:false,h:1.2,ry:toShop(),mask:false});   // the arcade cabinet by the door
  for(let i=0;i<14;i++) gk.sph(.05,[0x2ad0ff,0xff4fa0,0xffe14a][i%3],X(.36),3.2,-4.6+i*.7,5); for(let i=0;i<3;i++) person(k,X(rand(.5,1.5)),.25,1.2+i*1.0,pick(CLOTH),{woman:false,h:rand(1.2,1.5),ry:pick([toShop(),0,2.6]),pack:pick(PACKS)}); bicycle(k,X(1.4),.25,-1.4,0xc8202a);
}
/** One food stall: a counter under a striped canopy, what it sells on top, the cook behind and somebody eating. */
const CANOPY=[[0xd23c3c,0xfff0d8],[0x2f6fc0,0xfff0d8],[0x2f8f57,0xfff0d8],[0xf0a020,0xfff0d8],[0x8a3fa0,0xfff0d8]];
function foodStall(k,gk,v,z,kind,i=0){
  const x=hX(v), o=HB.o, [a,b]=CANOPY[i%5], cook=pick(CLOTH); k.box(.85,.72,1.75,[0x2f6b8a,0x8a3a22,0xd8d4c8,0x3f6b3a][i%4],x,.63,z); k.box(.95,.06,1.85,0xcfd4d6,x,1.02,z); k.shade(x,.27,z,1.7,2.7);
  for(const d of [-.85,.85]) for(const e of [-.42,.5]) k.box(.05,1.35,.05,0x8a8f94,x+o*e,1.7,z+d); k.awning(x-o*.64,x+o*.8,2.54,z,2.04,a,b);
  board(k,kind,v+.1,2.78,z+.5,1.7,.56); person(k,x-o*.75,.25,z+rand(-.3,.3),cook,{ry:toRoad(),topi:i%3===0}); if(i%4!==3) person(k,x+o*.85,.25,z+rand(-.6,.5),pick(CLOTH),{ry:toShop(),pack:i%3===1?pick(PACKS):undefined});
  const D=0xcfd4d8, y=1.05;
  if(kind==='momo'){for(let j=0;j<4;j++) k.cyl(.28,.15,j%2?0xb8bdc2:D,x,y+.08+j*.16,z-.4,11); k.cone(.28,.16,D,x,y+.76,z-.4,11); for(let j=0;j<7;j++) k.sph(.07,0xf6ecd4,x+Math.cos(j)*.16*(j?1:0),y+.05,z+.4+Math.sin(j)*.16*(j?1:0),5,1,.8,1);}
  else if(kind==='selroti'){k.cyl(.36,.16,0x2a2a2c,x,y+.1,z-.35,12,0,0,0,.7); k.cyl(.32,.02,0xd9a030,x,y+.18,z-.35,12); k.tor(.15,.035,0xb8641a,x,y+.21,z-.35,Math.PI/2,0,0); for(let j=0;j<6;j++) k.tor(.15,.04,j%2?0xc8742a:0xb8641a,x,y+.05+j*.07,z+.4,Math.PI/2,0,0); gk.box(.3,.05,.3,0xff7a1a,x,y+.01,z-.35);}
  else if(kind==='sekuwa'){k.box(.6,.2,1.2,0x2a2a2c,x,y+.1,z); gk.box(.5,.03,1.1,0xff4a12,x,y+.21,z); for(let j=0;j<7;j++){k.box(.75,.02,.02,0xd0d4d8,x,y+.28,z-.5+j*.165); for(const e of [-.16,0,.16]) k.box(.12,.08,.09,j%2?0x7a3416:0x944420,x+e,y+.29,z-.5+j*.165);}}
  else if(kind==='makai'){k.box(.6,.16,.7,0x2a2a2c,x,y+.08,z-.35); gk.box(.5,.03,.6,0xff5a1a,x,y+.17,z-.35); for(let j=0;j<4;j++) k.cyl(.055,.34,j%2?0xf2c53a:0xc88a20,x,y+.24,z-.58+j*.15,6,0,0,Math.PI/2); for(let j=0;j<8;j++) k.cyl(.06,.36,0x8fb04a,x-.2+(j%4)*.13,y+.06+(j>3?.1:0),z+.42,6,Math.PI/2,0,0);}
  else if(kind==='ukhu'){k.box(.5,.75,.5,0x2f8a4a,x,y+.38,z-.35); k.cyl(.12,.5,0xc8ccd0,x,y+.85,z-.35,9,Math.PI/2,0,0); k.tor(.26,.03,0xc8202a,x+o*.3,y+.5,z-.35,0,Math.PI/2,0); for(let j=0;j<9;j++) k.cyl(.035,1.9,j%2?0x8a9a3a:0x6b3a4a,x-.2+j*.05,1.3,z+.98+(j%2)*.06,5,.12,0,0); for(let j=0;j<4;j++) k.cyl(.05,.15,0xc8d87a,x,y+.08,z+.15+j*.16,7);}
  else if(kind==='panipuri'){k.box(.7,.5,.9,0xcfe4ea,x,y+.25,z-.3); for(let j=0;j<24;j++) k.sph(.07,j%3?0xe0a848:0xcf9436,x-.22+(j%4)*.15,y+.54+(j>15?.08:0),z-.66+(j%6)*.14,5); k.cyl(.17,.26,0xc8ccd0,x,y+.13,z+.45,9); k.cyl(.14,.02,0x5a8a3a,x,y+.27,z+.45,9);}
  else if(kind==='laphing'){for(let j=0;j<3;j++) k.box(.5,.1,.34,j%2?0xf2d23a:0xf8e68a,x,y+.06,z-.5+j*.42); for(let j=0;j<5;j++) k.cyl(.07,.2,[0xb8200f,0x5a2a12,0x2f6b2a,0xd8401f,0xe8d8a0][j],x-o*.25,y+.1,z-.5+j*.24,7);}
  else if(kind==='kulfi'){k.box(.7,.55,1.3,0xf6f8fa,x,y+.28,z); for(const d of [-.35,.35]) k.cyl(.24,.06,0x9ad0ee,x,y+.58,z+d,10); for(let j=0;j<3;j++){k.cone(.06,.2,0xd8a050,x+o*.3,y+.72,z-.3+j*.3,6,Math.PI,0,0); k.sph(.08,[0xff9ab8,0xfff0c8,0x8a5a30][j],x+o*.3,y+.86,z-.3+j*.3,6);}}
  else if(kind==='jeri'){for(let j=0;j<12;j++) k.tor(.09,.028,j%2?0xf08a1a:0xe8761a,x-.2+(j%3)*.2,y+.04+(j>8?.06:0),z-.6+Math.floor(j/3)*.24,Math.PI/2,0,0); k.cyl(.3,.12,0x2a2a2c,x,y+.08,z+.5,11,0,0,0,.7); k.cyl(.27,.02,0xe0a030,x,y+.14,z+.5,11);}
  else {k.cyl(.16,.26,D,x,y+.14,z-.45,9); k.cone(.16,.12,D,x,y+.33,z-.45,9); for(let j=0;j<6;j++) k.cyl(.04,.11,0xb0683a,x-.1+(j%2)*.2,y+.06,z-.05+Math.floor(j/2)*.14,6); for(let j=0;j<5;j++) k.cyl(.12,.05,0xd8963a,x,y+.04+j*.05,z+.55,8);}
}
const FOOD=['momo','selroti','panipuri','sekuwa','ukhu','laphing','makai','jeri','kulfi','chiya'];
/** A whole row of them on open ground, with stools, string lights and a queue. */
function foodRow(k,gk,from,n,half,open){   // open: only a garden wall behind, so that Buddha Park shows over the awnings from far down the road
  const X=hX; hUp(open?-13:-7,0,-half,half,.26,'concrete',hcol(0xa89a86)); if(open){tFront(-6.8,-half,half,.26,2.2,'bricks',BRICK_T,2); trees(k,-8,-half+1,half-1,3,1.1,1.5);} else backRow(k,6.6,-half,half,{kind:'cement',P:PAINT.city}); const step=(half*2-1.2)/n;
  for(let i=0;i<n;i++) foodStall(k,gk,.15,half-1.3-i*step,FOOD[(from+i)%FOOD.length],i+from);
  for(let i=0;i<n-1;i++){const z=half-1.3-(i+.5)*step; k.box(.7,.05,.7,[0xc8202a,0x1f6fb2,0x2f8a4a][i%3],X(-2.5),.95,z); k.cyl(.04,.7,0x8a8f94,X(-2.5),.6,z,5); for(const d of [-.62,.62]){k.cyl(.17,.4,[0x1f6fb2,0xc8202a][i%2],X(-2.5),.46,z+d,8); person(k,X(-2.5),.26,z+d,pick(CLOTH),{h:1.35,ry:d>0?0:Math.PI});}}
  for(const v of [.75,-3.6]) for(let i=0;i<=n*3;i++){const t=i/(n*3); gk.sph(.05,i%2?0xffe9a0:0xffc860,X(v),3.35-Math.abs(Math.sin(t*Math.PI*n/2))*.3,lerp(half-.4,-half+.4,t),5);} for(const z of [half-.3,-half+.3]) for(const v of [.75,-3.6]) k.cyl(.05,3.3,0x6a5a4a,X(v),1.9,z,5);
}
/** A soldier at ease: olive green, a cap, a rifle slung. */
function soldier(k,v,y,z,ry){const x=hX(v); person(k,x,y,z,0x4d5a34,{woman:false,fig:3,h:1.66,ry,bottom:0x414c2c,hair:0x39431f,mask:false}); k.box(.05,.8,.07,0x1c1c1c,x+Math.cos(ry)*.2,y+1.0,z-Math.sin(ry)*.2,0,ry,.25);}
/** A wall of sandbags: l metres along the road, d across. */
function sandbags(k,v,z,l,d=.55){const x=hX(v); for(const [y,s] of [[.5,1],[.98,.92]]){const n=Math.max(1,Math.round(l/1.2)); for(let i=0;i<n;i++) k.box(d*s,.5,l*s/n,0xfff4dc,x,y,z+(i-(n-1)/2)*l*s/n).as('sandbag');} for(let i=0,n=Math.round(l/.42);i<n;i++) k.sph(.22,0xb09a6a,x,1.26,z+(i-(n-1)/2)*.4,6,.9*Math.min(1.6,d/.5),.45,1);}
/** A lookout on legs, with a lamp and a soldier in it. */
function watchTower(k,v,z){const x=hX(v); for(const a of [-.8,.8]) for(const b of [-.8,.8]) k.box(.13,4.3,.13,0x6f7a52,x+a,2.4,z+b); for(const y of [1.6,3.1]) for(const s of [-1,1]){k.box(.07,.07,2.1,0x6f7a52,x+s*.8,y,z,.7*s,0,0); k.box(2.1,.07,.07,0x6f7a52,x,y,z+s*.8,0,0,.7*s);} k.box(2.1,.12,2.1,0xb59a78,x,4.5,z).as('planks');
  for(const s of [-1,1]){k.box(2.1,.95,.08,0xd8e0b8,x,5.02,z+s*1.0).as('planks'); k.box(.08,.95,2.1,0xd8e0b8,x+s*1.0,5.02,z).as('planks');} for(const a of [-.95,.95]) for(const b of [-.95,.95]) k.box(.09,1.5,.09,0x5a6448,x+a,6.1,z+b); for(const s of [-1,1]) k.box(1.5,.06,2.7,0xe8e0d4,x+s*.66,7.05,z,0,0,-s*.3).as('cgirust'); k.cyl(.2,.3,0xd8dcde,x+HB.o*1.15,5.65,z+.7,9,0,0,HB.o*1.2); soldier(k,v+.15,4.56,z,HB.o*1.57);}
/** The gateway of the big barracks: two square towers with battlements, the steel doors between them, the name over the arch. */
function armyArch(k,g,sign){
  const X=hX, C=0xf6ecd4; for(const s of [-1,1]){const z=s*(g+.75); k.box(1.5,5.2,1.5,0xffffff,X(-.45),2.85,z).as('armywall'); k.box(1.7,.28,1.7,0xc9bfa4,X(-.45),5.5,z); for(const a of [-.6,0,.6]) for(const b of [-.6,0,.6]) if(a||b) k.box(.34,.46,.34,C,X(-.45)+a,5.85,z+b); k.box(1.62,.2,1.62,0x8c1f24,X(-.45),4.2,z); k.box(.06,1.5,.5,0x2a2a26,X(.31),3.0,z); k.box(.1,.1,.7,0xc9bfa4,X(.34),3.8,z);
    k.box(.3,.4,.3,0x2a2f28,X(.55),4.65,z); k.cyl(.16,.06,0xfff3c8,X(.72),4.62,z,9,0,0,Math.PI/2);}
  k.box(1.1,1.35,g*2+.1,C,X(-.45),4.6,0).as('plain'); k.box(1.25,.2,g*2+.1,0x8c1f24,X(-.45),3.96,0); k.box(1.25,.2,g*2+.1,0xc9bfa4,X(-.45),5.3,0); board(k,sign,.14,4.63,0,g*1.9,1.1,FACE());
  if(!k.model('armydoor',{h:3.62},X(-.42),.26,0,FACE())) k.box(.16,3.6,g*2,0x55604a,X(-.42),2.06,0);
  for(const s of [-1,1]){k.cyl(.17,.8,0xffffff,X(1.35),.65,s*(g+.2),9); k.cyl(.18,.22,0xc8102e,X(1.35),.82,s*(g+.2),9);}
}
/** An army post: wall and wire, a gate with a red-and-white barrier, a sentry in his box, the flag, low offices behind. Nobody's real badge. */
function armyPost(k,half,sign,forest,arch){   // arch: the big gate, a stone gateway with steel doors in it; the rest have a barrier
  const X=hX, OL=0x5a6b42, g=arch?2.75:half>12?3.1:2.7; hUp(-16,0,-half,half,.26,'concrete',hcol(forest?0x77805a:0x9aa07a)); hUp(-9,0,-g,g,.27,'concrete',hcol(0x8f8a80));
  for(const [a,b] of [[-half,-g-.6],[g+.6,half]]){block(-.5,-.15,.25,2.75,a,b,'armywall',WHITE_T,2.6,'concrete',STONE); for(let z=a+.3;z<b;z+=.5) k.tor(.3,.022,0xaab0b4,X(-.32),3.05,z,0,.5*(Math.round(z*2)%2?1:-1),0); for(let z=a+.4;z<b;z+=2.4){k.box(.06,.9,.06,0x5a6064,X(-.32),3.15,z); k.box(.22,2.7,.42,0xe9ddc0,X(-.06),1.55,z).as('plain');}}
  if(arch) armyArch(k,g,sign); else{for(const z of [-g-.3,g+.3]){k.box(.7,3.5,.65,OL,X(-.25),2.0,z); for(let i=0;i<3;i++) k.box(.74,.22,.69,i%2?0xf4f0e2:0xc8102e,X(-.25),.6+i*.5,z); k.sph(.22,0xd9b03a,X(-.25),3.95,z,8);} k.box(.5,.7,g*2+1.2,OL,X(-.25),3.4,0); board(k,sign,.04,3.42,0,g*2,.66*g*.5,FACE());}
  board(k,sign,1.0,2.75,half-.35,2.9,.97); for(const d of [-1.3,1.3]) k.box(.08,2.4,.08,0x6a7074,X(1.0)+d,1.4,half-.45); board(k,'nophoto',.02,1.5,-half+3.2,1.8,.9,FACE());
  for(let i=0;i<10;i++) k.box(.09,.13,g*.2,i%2?0xf6f2e6:0xc8102e,X(.35),1.2,-g+.1+g*.1+i*g*.2); k.box(.35,1.15,.35,0x3a3f34,X(.35),.8,g+.2); k.box(.3,.4,.5,0x55595c,X(.35),1.2,g+.65);
  const sz=-g-1.7; k.box(1.15,2.2,.08,OL,X(.55),1.35,sz-.55); k.box(.08,2.2,1.1,OL,X(0),1.35,sz); k.box(1.15,.9,.06,0xc8102e,X(.55),.7,sz+.56); k.box(1.17,.28,.07,0xf4f0e2,X(.55),.7,sz+.565); k.box(1.4,.1,1.4,0x39442a,X(.55),2.5,sz); soldier(k,.5,.3,sz,0); soldier(k,.6,.25,g+1.5,HB.o*-1.2);
  sandbags(k,1.2,g+3.1,2.3); sandbags(k,.45,g+4.1,.6,1.5); k.model('irondoor',{h:2.35},X(-.1),.26,-half+6.2,FACE()); watchTower(k,-2.9,half-2.6); for(let i=0;i<3;i++) k.cyl(.3,.88,i%2?0x8a2a22:0x4f6238,X(-1.3),.7,-half+1.4+i*.75,10);
  nepalFlag(k,X(-3),8.2,g+1.8,1.5,.26); k.cyl(.6,.3,0xf4f0e2,X(-3),.4,g+1.8,10);
  for(const [z0,z1,v] of [[-half+.8,-g-.2,-6.2],[g+1.2,half-.6,-6.6]]){block(v-4,v,.26,3.5,z0,z1,'mWin2',hcol(0xe6dfc0),3); const m=(z0+z1)/2; hipRoof(v-2,m,2.7,.3,3.5,5.0,'cgi',hcol(0x4f7a4a),hcol(0x39442a),(z1-z0)/2+.6,(z1-z0)/2-1);}
  k.box(2.0,.9,4.0,0x4a5634,X(-5.2),1.05,-.3); k.box(1.9,.75,2.1,0x56633c,X(-5.2),1.85,-1.0); k.box(1.7,.5,.05,0x23282e,X(-5.2),1.8,.08); for(const a of [-.95,.95]) for(const b of [-1.6,1.1]) k.cyl(.4,.28,0x161616,X(-5.2)+a,.66,b,10,0,0,Math.PI/2); for(const a of [-.65,.65]) k.cyl(.14,.05,0xfff3c0,X(-5.2)+a,1.15,1.72,8,Math.PI/2,0,0);   // a field jeep
  for(let i=0;i<(forest?10:5);i++){const z=lerp(-half+1.2,half-1.2,(i+.5)/(forest?10:5)), v=forest?-11-(i%3)*1.4:-3.6-(i%2); if(Math.abs(z)<g+2.4&&!forest) continue; tree(k,X(v),.2,z,rand(1.7,2.4)); k.cyl(.24,1.1,0xf4f0e4,X(v),.8,z,7);}   // trunks whitewashed to the waist, as the army does
}

/* ----- up Swayambhu's stairs ----- */
/** The great prayer wheel in its own little house, where the stairs begin. */
function greatWheel(k,L,gk){
  const X=hX, v=-2.6, R=hcol(0xb03028); hUp(-7,0,-7,7,.27,'concrete',hcol(0xd8ccb4)); hillBank(k,-6.4,-7,7,1.6); block(v-2,v+2,.26,.75,-2.4,2.4,'concrete',STONE,2,'concrete',STONE);
  for(const a of [-1.6,1.6]) for(const b of [-2,2]){k.box(.3,3.1,.3,0xb8322a,X(v+a),2.3,b); k.box(.46,.24,.46,0x2f6db5,X(v+a),3.7,b); k.box(.5,.1,.5,0xd9a236,X(v+a),3.88,b);}
  k.cyl(1.2,2.3,0xc8202a,X(v),2.25,0,18); for(const [y,c] of [[1.25,0xd9a236],[1.65,0xe0ac40],[2.85,0xe0ac40],[3.25,0xd9a236]]) k.cyl(1.24,.12,c,X(v),y,0,18); for(let i=0;i<16;i++){const a=i/16*6.283; k.box(.24,.4,.05,0xf2c84a,X(v)+Math.sin(a)*1.21,2.25,Math.cos(a)*1.21,0,a,0);} k.cyl(.07,3.3,0x8a6a2a,X(v),2.4,0,6);
  hBox(v-1.9,v+1.9,3.9,4.3,-2.3,2.3,'tFrieze',WHITE_T,true); hipRoof(v,0,2.9,.5,4.3,5.6,'cgi',GOLD,GOLD2); k.cone(.24,.9,0xe0ac40,X(v),6.0,0,7); k.cyl(.3,.2,0xd9a236,X(v),5.65,0,9);
  for(const s of [-1,1]){block(-.9,-.45,.26,1.9,s*3.2,s*6.6,'tRed',WHITE_T,3); hBox(-1.1,-.15,1.9,2.05,s*3.1,s*6.7,'white',hcol(0x7a1f1f),true); for(let i=0;i<6;i++){const z=s*(3.6+i*.54); k.cyl(.17,.55,0xd9a236,X(-.28),1.2,z,9); k.cyl(.175,.1,0xb8322a,X(-.28),1.2,z,9);}}
  for(let i=0;i<9;i++){gk.sph(.045,0xffc040,X(v+2.2),.9,-1.4+i*.35,4); k.cyl(.06,.06,0xc8952f,X(v+2.2),.84,-1.4+i*.35,6);} flagLines(k,v,6.2,0,[[.1,3.6,-6.8],[.1,3.6,6.8],[-6,5,-6],[-6,5,6]]); person(k,X(-.2),.27,-.9,0x7b1e2c,{shaved:true,bottom:0x7b1e2c,fig:3,ry:toShop(),mask:false}); passers(k,3,-5,5,['devotee','monk','tourist'],.6,1.5);
}
/** Curio sellers on the steps: masks, singing bowls, malas, prayer flags. */
function curioSteps(k){
  const X=hX; hUp(-5,0,-6.5,6.5,.27,'concrete',STONE); hillBank(k,-4.6,-6.5,6.5,1.6); for(let i=0;i<3;i++){const z=-4.3+i*4.3; k.box(1.6,.8,3.4,[0x7a1f2a,0x23305e,0x2e5a3a][i],X(-1.1),.66,z); k.box(1.7,.05,3.5,0xe8dcc0,X(-1.1),1.08,z); k.box(.1,2.5,3.6,0x5a3a24,X(-2.3),1.6,z); k.awning(X(-2.3),X(.3),3.16,z,3.8,[0xc23a30,0x2f6fc0,0xe0a020][i],0,.3); for(const d of [-1.7,1.7]) k.box(.07,2.7,.07,0x5a3a24,X(.1),1.6,z+d);
      for(let j=0;j<5;j++) k.model('bmask',{h:.55},X(-2.2),1.5+(j%2)*.62,z-1.3+j*.65,FACE())||(k.sph(.2,[0xb8201a,0x1f5fa8,0xd9a236,0x2f7a3a,0x1c1c1c][j],X(-2.2),1.75+(j%2)*.55,z-1.3+j*.65,8,.5,1.2,1));
      for(let j=0;j<6;j++) k.cyl(.13-.01*(j%3),.12,0xc8952f,X(-.8),1.17,z-1.35+j*.5,9,0,0,0,.65); for(let j=0;j<5;j++){k.cyl(.02,.3,0x5a3a1a,X(-1.35),1.25,z-1.2+j*.6,4); k.cyl(.08,.16,0xd0a030,X(-1.35),1.43,z-1.2+j*.6,8);} for(let j=0;j<7;j++) k.tor(.13,.02,[0x7a3a1a,0xd8401f,0x1f8a8a,0xf2c21a][j%4],X(-.22),2.55,z-1.4+j*.46,0,Math.PI/2,0); sitter(k,-1.95,.9,z+1.2,{});}
  flagStringParts(k,new THREE.Vector3(X(0),4.3,6.4),new THREE.Vector3(X(0),4.3,-6.4),16,.6,.42); passers(k,4,-5,5,['tourist','tourist','devotee'],.5,1.5);
}
/** The World Peace Pond: a golden Buddha standing in a round pool. Land a coin in the bowl at his feet and your wish is safe. */
function peacePond(k,L,gk){
  const X=hX, v=-4.2, x=X(v); hUp(-9,0,-8.5,8.5,.27,'concrete',hcol(0xc8bea8)); hillBank(k,-8.4,-8.5,8.5,1.6); trees(k,-9.5,-8,8,5,1.8,2.6,1.6); k.cyl(3.5,.75,0xd8ccb4,x,.6,0,24); k.cyl(3.6,.12,0xb8322a,x,1.0,0,24); k.cyl(3.15,.06,0x2f6f7a,x,1.045,0,24); roundPool(v,0,3.12,1.11,0x3f8fa0,true); for(let i=0;i<26;i++){const a=i*2.4, r=.9+(i%7)*.3; k.cyl(.05,.012,i%3?0xe0ac40:0xd0d4d8,x+Math.cos(a)*r,1.095,Math.sin(a)*r,6);}
  k.cyl(.8,.5,0xd98aa0,x,1.3,0,14,0,0,0,.75); k.cyl(.36,1.7,0xd9a236,x,2.4,0,10,0,0,0,1.35); k.sph(.42,0xd9a236,x,3.1,0,9,1,.75,.8); k.sph(.26,0xe0ac40,x,3.72,0,9,.95,1.15,1); k.sph(.12,0x23305e,x,4.04,0,7); k.box(.14,.7,.16,0xe0ac40,x+HB.o*.3,2.75,.36,0,0,HB.o*.5); k.cyl(.75,.06,0xe9c46a,x-HB.o*.3,3.75,0,18,0,0,Math.PI/2); k.cyl(.22,.14,0xc8952f,x+HB.o*1.15,1.22,0,10,0,0,0,.6);
  for(let i=0;i<14;i++){const a=i/14*6.283; k.box(.05,.55,.05,0xd9a236,x+Math.cos(a)*3.5,1.32,Math.sin(a)*3.5);} for(const z of [-6.6,6.6]) k.model('chaitya2',{h:2.6},X(-2),.27,z,0)||chaitya(k,X(-2),.27,z,1.2); for(const [a,b] of [[-.4,-1.6],[-.2,.2],[-.5,1.9]]) visitor(k,X(a),.27,b,toShop(),pick(['tourist','local','child'])); flagLines(k,v,4.6,0,[[0,4.4,-8.2],[0,4.4,8.2]]);
}
/** Harati Ajima: the little golden-roofed temple of the goddess who looks after the city's children. */
function haratiTemple(k,L,gk){
  hUp(-8,0,-7,7,.27,'bricks',hcol(0xc9a894)); hillBank(k,-7.4,-7,7,1.6); newarTemple(k,-3.6,0,1.7,{steps:2,sh:.32,roofs:2,h:2.5,gold:2,reach:1.2}); for(const s of [-1,1]) stoneLion(k,hX(-.7),.26,s*1.3,.75,FACE(),0xb8862b); garland(k,[hX(-1.75),2.9,-1.5],[hX(-1.75),2.9,1.5]); for(let i=0;i<11;i++) gk.sph(.05,0xffb020,hX(-.6),.5,-1.2+i*.24,4);
  for(const z of [-5.4,5.2]) chaitya(k,hX(-1.9),.27,z,1.1,z>0?0xb0a898:0xe6e0d2); pigeons(k,-.2,4.0,10); for(let i=0;i<4;i++) person(k,hX(.4+i*.12),.27,.3+i*.75,pick([0xc8102e,0xd9a43a,0xb0182a]),{woman:i%2===0,ry:i?0:toShop()}); for(const [z,c] of [[1.2,0x3d6fb5]]) person(k,hX(1.0),.27,z,c,{h:1.0,ry:0,mask:false});
}

/* ----- Raniban ----- */
/** Dhungedhara: the sunken stone taps the chowk is named after, scanned from a real one, with the morning's queue round it. */
function dhungedhara(k,L,gk){
  const X=hX, v=-5.9, B=hcol(0xa8a29a), n0=HB.n, p0=k.parts.length, g0=gk.parts.length, b0=LM_BOARDS.length; paved(-14,-11.2,-7.6,17.4,.26,B); paved(-12.2,0,-7.6,-4.9,.27,B); paved(-12.2,0,5.0,17.4,.27,B); paved(-.75,0,-5,5.1,.265,B); hSide(-11.3,-.7,-4.9,HITI_Y-.2,.28,'bricks',hcol(0xb08878),null); tFront(-11.25,-5,5,HITI_Y-.2,.28,'bricks',hcol(0xb08878),2.5); backRow(k,13.2,-7.6,17.4,{kind:'cement',P:PAINT.city}); tree(k,X(-12.4),.2,-6.6,2.4); tree(k,X(-12.2),.2,7.4,2.0);
  pipal(k,-9.2,12.2,1.1); sitter(k,-6.6,.95,11.4,{topi:true}); sitter(k,-6.6,.95,12.8,{}); k.box(1.1,.6,1.1,0xa08a78,X(-9.6),.55,7.0); k.model('ganesh',{h:1.0},X(-9.6),.85,7.0,FACE()); garland(k,[X(-9.0),1.9,6.4],[X(-9.0),1.9,7.6]);   // the open court you come to first, so that the taps can be seen from the road
  const done=()=>{for(let i=n0;i<HB.n;i++) HB.P[i*3+2]-=4.9; for(let i=p0;i<k.parts.length;i++) k.parts[i].m.elements[14]-=4.9; for(let i=g0;i<gk.parts.length;i++) gk.parts[i].m.elements[14]-=4.9;};
  if(!k.model('hiti',{w:11.8},X(v),HITI_Y,0,FACE())){mangaHiti(k); done(); return;}
  for(const z of HITI_TAPS.z){gk.box(.07,.95,.07,0xd8f2fa,X(HITI_TAPS.v(z)),HITI_Y+.62,z); k.cyl(.3,.04,0xeaf6f8,X(HITI_TAPS.v(z)),HITI_Y+.2,z,9);}
  const f=HITI_Y+.16; for(const [a,z,c] of [[-6.8,1.7,0xb8202a],[-6.3,-1.8,0x2f7a5a],[-4.6,2.6,0xd9a43a]]){person(k,X(a),f,z,c,{woman:true,ry:toShop()}); k.sph(.2,0xc8862f,X(a+.5),f+.2,z+.35,8); k.cyl(.08,.14,0xc8862f,X(a+.5),f+.42,z+.35,7);}
  for(let i=0;i<9;i++){const z=-5.2+i*.5, c=[0xe9c23a,0x2f6fb0,0xe8e6da,0x3f8a55,0xc98a2c][i%5]; if(c===0xc98a2c){k.sph(.2,c,X(.55),.46,z,8); k.cyl(.08,.14,c,X(.55),.68,z,7);} else {k.box(.26,.44,.34,c,X(.55),.48,z); k.cyl(.045,.07,0x1c1c1c,X(.55),.73,z-.08,6);}}   // the queue: cans first, owners behind
  for(const [z,c] of [[-5.6,0xa83a5a],[-4.2,0x2f5f9a],[-2.6,0xe0a020],[4.6,0x7a3a8a]]) person(k,X(1.3),.25,z,c,{woman:true,ry:pick([0,toShop(),Math.PI])}); person(k,X(1.0),.25,5.8,pick(CLOTH),{topi:true,ry:toShop()}); waterCans(k,1.0,6.6); done();
}
const HITI_Y=-1.55, HITI_TAPS={z:[-3.6,0,3.6],v:z=>z?-8.1:-9.2};
/** Nursery Chowk: two nursery yards side by side, pots out to the kerb, the chowk's name over the road end of the fence. */
function nurseryChowk(k){
  const X=hX, at=(dz,fn)=>{const p=k.parts.length; fn(); for(let i=p;i<k.parts.length;i++) k.parts[i].m.elements[14]+=dz;}; hUp(-7,0,-8,8,.26,'concrete',hcol(0x8a7458)); for(const z of [-3.9,3.9]) at(z,()=>nurseryYard(k,HB.o*3,HB.o,.25));
  for(const d of [-1.9,1.9]) k.box(.12,4.6,.12,0x2e5a4a,X(.2)+d,2.5,7.5); board(k,'nursery',.2,4.0,7.6,4.2,1.4); for(let i=0;i<9;i++){const v=-.9-(i%3)*.5, z=-1+i*.28; k.cyl(.13,.2,0xa0522d,X(v),.36,z,7); k.sph(.2,[0xe03a5a,0xffb000,0xf4f0f4][i%3],X(v),.62,z,6);}
  flowerSeller(k,.6,6.2); person(k,X(1.1),.25,2.2,pick(CLOTH),{woman:true,ry:toShop()}); person(k,X(1.2),.25,-5.4,pick(CLOTH),{ry:toShop()}); bicycle(k,X(1.5),.25,4.6,0x1f6f4a);
}
/** Raniban Gumba: a monastery you could walk into off the hill road, its wall of wheels, a chorten, flags up to the trees. */
function ranibanGumba(k,L,gk){
  const X=hX; hUp(-12,0,-11,11,.26,'concrete',hcol(0xd2c6ae)); raised(k,1.0,()=>{const n0=HB.n, p0=k.parts.length; gumba(k); const back=HB.o*-4.6; for(let i=n0;i<HB.n;i++) HB.P[i*3]+=back; for(let i=p0;i<k.parts.length;i++) k.parts[i].m.elements[12]+=back;});
  block(-12,-4.0,.26,1.27,-7,7,'concrete',STONE,2.4,'concrete',STONE); for(let i=0;i<4;i++) block(-4.0+i*.4,-3.6+i*.4,.26,1.1-i*.24,-2.4,2.4,'concrete',STONE,2.4,'concrete',STONE);
  for(const [a,b] of [[-10.8,-2.4],[2.4,10.8]]){block(-.75,-.35,.25,1.95,a,b,'tRed',WHITE_T,3); hBox(-1.0,0,1.95,2.1,a,b,'white',hcol(0xd9a236),true); for(let z=a+.6;z<b-.2;z+=.62){k.cyl(.19,.6,0xd9a236,X(-.14),1.2,z,9); k.cyl(.196,.13,0xb8322a,X(-.14),1.2,z,9);}}
  for(const z of [-2.3,2.3]){k.box(.55,3.6,.55,0xb8322a,X(-.5),2.0,z); k.box(.75,.25,.75,0xd9a236,X(-.5),3.85,z);} k.box(.7,.6,5.4,0x2f6db5,X(-.5),4.2,0); k.box(.9,.14,5.8,0xd9a236,X(-.5),4.55,0); k.cyl(.45,.08,0xe0ac40,X(-.5),5.05,0,12,0,0,Math.PI/2); for(const s of [-1,1]) k.sph(.2,0xd9a236,X(-.5),4.8,s*.85,6,.7,.8,1.5);
  for(const z of [-9,9]) k.model('chorten',{h:4.2},X(-3.4),.26,z,FACE())||chaitya(k,X(-3.4),.26,z,1.9); flagLines(k,-4,12.4,0,[[-.4,3.4,-10.6],[-.4,3.4,10.6],[-.4,4.4,-4],[-.4,4.4,4]]); for(const z of [-6.4,-5.4,5.6]) person(k,X(-2.2),.26,z,0x7b1e2c,{shaved:true,bottom:0x7b1e2c,fig:pick(PPL_MEN),mask:false,ry:pick([0,toRoad(),Math.PI])});
  for(let i=0;i<2;i++) person(k,X(-1.6+i*.5),.26,.6-i,0x8a2433,{shaved:true,bottom:0x7b1e2c,fig:pick(PPL_MEN),h:1.1,mask:false,ry:toRoad()}); passers(k,4,-9,9,['monk','devotee','local'],.4,1.5); trees(k,-12.5,-10,10,5,2,2.8);
}
/** GC Gas, the cooking-gas store by the army gate: full cylinders in a wall, empties by the door, one going home on a scooter. */
function gcGas(k){
  const X=hX, C=[0xc8202a,0xc8202a,0x1f6fb2], cyl=(v,y,z,c,r=.19)=>{k.cyl(r,.5,c,X(v),y+.27,z,9); k.sph(r,c,X(v),y+.52,z,8,1,.45,1); k.cyl(r*.62,.12,0xd0d4d8,X(v),y+.64,z,8); k.cyl(r*1.02,.06,0x2a2a2c,X(v),y+.03,z,9);};
  openShop(k,-6.5,6.5,1,0xbcd2e6,0xe6e2d4); board(k,'gas',.36,4.05,0,6.8,1.7,FACE()); board(k,'gasv',1.1,3.7,6.4,1.7,1.7); board(k,'gast',.36,2.95,4.2,3.2,.8,FACE());
  for(let y=0;y<3;y++) for(let i=0;i<11;i++) cyl(-3.4,.27+y*.74,-5.6+i*.46,C[i%3]); for(let i=0;i<11;i++) cyl(-2.8,.27,-5.6+i*.46,C[(i+1)%3]); for(let i=0;i<6;i++) cyl(-2.8,1.01,-5.6+i*.46,C[i%3]);
  k.box(.9,.95,1.9,0x2f5f9a,X(-1.8),.75,3.6); k.box(1.0,.05,2.0,0xe8e2d4,X(-1.8),1.25,3.6); k.box(.3,.3,.3,0xd8dce0,X(-1.8),1.42,4.2); person(k,X(-2.7),.27,3.6,0x2f7a5a,{woman:false,ry:toRoad()}); for(let i=0;i<5;i++) cyl(.25,.25,-5.7+i*.5,C[i%3]); for(let i=0;i<3;i++) cyl(.25,.97,-5.5+i*.5,C[(i+2)%3]);
  if(k.model('scooter',{len:1.9},X(1.35),.25,1.6,Math.PI)) cyl(1.35,.95,2.2,0xc8202a,.17); bicycle(k,X(1.4),.25,-1.6,0x1f6f4a); cyl(1.4,1.0,-2.1,0x1f6fb2,.16); person(k,X(.8),.25,.6,0xc23a30,{woman:false,ry:toShop()}); person(k,X(.5),.25,4.9,0xd9a43a,{woman:true,ry:toShop()}); porter(k,1.0,-3.6,0);
}
/** Ichangu Narayan: terraces and a long stone stair up to a two-roofed temple of Vishnu, one of the valley's four great Narayans. */
function ichangu(k,L,gk){
  const X=hX, G=hcol(0x6f8a4c), w=14, T=[[-.4,1.5],[-3.6,3.0],[-6.8,4.6]]; hUp(-1,0,-w,w,.26,'concrete',STONE); for(let i=0;i<3;i++){const [v,y]=T[i], y0=i?T[i-1][1]:.25, v2=i<2?T[i+1][0]:-19; for(const [a,b] of [[-w,-2.1],[2.1,w]]){tFront(v,a,b,y0,y,'bricks',hcol(0xb4a894),2.4); hUp(v2,v,a,b,y,'concrete',i<2?G:hcol(0xb9a490));} if(i===2) hUp(-19,v,-2.1,2.1,y,'concrete',hcol(0xb9a490));}
  for(let i=0;i<15;i++){const v=-.1-i*.45, y=.26+(i+1)*.29; block(v-.47,v,y-.5,y,-2.0,2.0,'concrete',hcol(i%2?0xb8ae9c:0xa89e8c),2,'concrete',hcol(0xc4baa8));} tSide(-19,-.4,w,.2,1.5,'bricks',hcol(0xb4a894),2.4); tSide(-19,-3.6,w,1.5,3.0,'bricks',hcol(0xb4a894),2.4); tSide(-19,-6.8,w,3.0,4.6,'bricks',hcol(0xb4a894),2.4);
  const y=4.35; raised(k,y,()=>{newarTemple(k,-12.4,0,2.8,{steps:2,sh:.36,step:.5,roofs:2,h:3.3,gold:1,reach:1.9}); garudaStone(k,-8.2,0); for(const s of [-1,1]){stoneLion(k,X(-9.0),.25,s*1.7,.85,FACE(),0xb0a894); k.cyl(.14,3.0,0xa9a195,X(-8.0),1.75,s*3.0,8); k.cyl(.3,.16,0xd9a236,X(-8.0),3.3,s*3.0,9); if(s>0) k.tor(.26,.05,0xe0ac40,X(-8.0),3.72,3.0,0,Math.PI/2,0); else k.cone(.2,.5,0xf4ecd8,X(-8.0),3.65,-3.0,7);}   // the wheel and the conch on their pillars
    shikhara(k,-10.5,8.6,.7,0xe8e2d4); newarTemple(k,-11.0,-8.6,.95,{steps:1,sh:.3,roofs:1,h:1.9,gold:1,reach:.8}); chaitya(k,X(-8.4),.25,6.2,1.0,0xb0a898); pipal(k,-16.6,9.6,1.2,false); for(const z of [-4.8,-5.6,5]) sitter(k,-7.05,.25,z,{topi:z<-5});});
  garland(k,[X(-10.0),y+3.3,-1.8],[X(-10.0),y+3.3,1.8]); for(let i=0;i<9;i++) gk.sph(.05,0xffb020,X(-9.6),y+.62,-1.2+i*.3,4);
  for(const z of [-2.5,2.5]){k.box(.5,3.4,.5,0xa9a195,X(-.2),1.9,z); k.box(.66,.2,.66,0xd9a236,X(-.2),3.65,z);} k.box(.45,.45,6,0x8a2a1c,X(-.2),3.95,0); k.box(.6,.12,6.4,0xd9a236,X(-.2),4.22,0); for(let i=0;i<4;i++) k.cyl(.12,.2,0xc8952f,X(-.2),3.6,-1.5+i,7,0,0,0,1.6);   // bells in the gateway
  for(const [i,c] of [[2,'devotee'],[6,'local'],[10,'devotee'],[13,'child']]) visitor(k,X(-.3-i*.45),.26+(i+1)*.29,i%4===2?-.8:.9,toShop(),c); for(const [a,z] of [[-1.8,-12],[-5.0,-11],[-1.6,-7.5],[-5.4,-6.5]]) tree(k,X(a),a>-3?1.45:2.95,z,rand(1.3,1.9)); for(const [a,z] of [[-2,4],[-2.2,8],[-1.8,12],[-5.2,5],[-5.4,10]]) k.leaf(rand(.5,.8),LEAFY[randi(0,3)],X(a),a>-3?1.8:3.3,z,6,1.2,.75,1.2);   // trees on the far side only: nothing between you and the temple trees(k,-17.5,-13,13,7,2.4,3.2,4.5);
  for(let i=0;i<14;i++) k.sph(.16,i%2?0xf08c1a:0xf2b01e,X(-.75),1.6,(i%2?1:-1)*(3+i*.7),5); passers(k,4,-12,12,['devotee','local','child'],.3,1.4);
}
/** Jamacho: the stupa at the very top of Nagarjun, where everybody who climbed up ties one more string of flags. */
function jamacho(k,L,gk){
  const X=hX, v=-6, x=X(v); hUp(-.4,0,-11,11,.26,'concrete',STONE); tFront(-.3,-11,11,.25,1.4,'bricks',hcol(0xb4ada0),2); hillBank(k,-.3,-11,11,1.4); block(v-5.6,v+3.6,1.2,3.3,-6.5,6.5,'concrete',hcol(0xd8d2c2),3,'concrete',STONE); k.cyl(3.5,.5,0xf1ece0,x,3.55,0,20); k.cyl(3.0,.5,0xf1ece0,x,4.05,0,20); k.add(gHemi,0xf6f2e8,x,4.3,0,2.7,2.5,2.7); k.box(1.0,.8,1.0,0xd9a236,x,7.0,0); for(let i=0;i<8;i++) k.cyl(.5-i*.05,.19,0xd9a236,x,7.5+i*.19,0,9); k.cone(.28,.7,0xe0ac40,x,9.4,0,7); buddhaEyes(k,x,7.1,.51,.95);
  for(const s of [-1,1]) for(const d of [-1,1]) k.model('chaitya2',{h:1.9},X(v+2.9),3.3,s*5.2,0)&&d; for(const [a,y,z] of [[-.2,2.4,-10.6],[-.2,2.4,10.6],[.1,3.8,-5],[.1,3.8,5],[.1,3.2,-8],[.1,3.2,8],[-10,6,-9],[-10,6,9]]) flagStringParts(k,new THREE.Vector3(x,9.2,0),new THREE.Vector3(X(a),y,z),13,.8,.46);
  trees(k,-12,-10,10,8,2.2,3.0,3.4); visitor(k,X(1.2),.25,-3,0,'tourist'); visitor(k,X(1.3),.25,3.6,toShop(),'local'); for(const z of [-2,2.6]) visitor(k,X(v+3.2),3.3,z,toRoad(),pick(['monk','tourist']));
}
addLandmarks([
  {id:'bikeshop',stage:'swayambhu',at:64,side:1,w:14,ownSign:true,name:'Bike Workshop',np:'मोटरसाइकल मर्मत',say:'Chain, brakes, a puncture, or just a look and a nod. Your bike will be ready tomorrow, which means Friday.',make:bikeShop},
  {id:'snooker',stage:'swayambhu',at:86,side:-1,w:17,ownSign:true,name:'Snooker House and Jackpot',np:'स्नुकर हाउस',say:'Two tables, one fan, and the jackpot machines next door. Half of Swayambhu’s schoolboys have been told to stay out of here.',make:snookerHouse},
  {id:'gameparlour',stage:'swayambhu',at:99.5,side:-1,w:10,ownSign:true,name:'Video Game Parlour',np:'भिडियो गेम',say:'Four screens, eight stools and a queue behind every one of them. Ten rupees buys you a match.',make:gameParlour},
  {id:'foodlane',stage:'swayambhu',at:169.9,side:1,w:34,name:'Swayambhu Food Stalls',np:'खाजा गल्ली',say:'Momo, sel roti, sekuwa, laphing and roast corn, all the way along the foot of the hill. Come hungry.',make(k,L,gk){foodRow(k,gk,0,11,17,true);}},
  {id:'buddhapark',stage:'swayambhu',at:211.5,side:1,w:48,name:'Buddha Park',np:'बुद्ध पार्क',say:'Three golden giants, twenty metres tall, where the Ring Road bends round Swayambhu hill: the Buddha, Chenrezig and Guru Rinpoche.',make:buddhaPark},
  {id:'foodlane2',stage:'swayambhu',at:196,side:-1,w:28,make(k,L,gk){foodRow(k,gk,3,9,14);}},
  {id:'foodlane3',stage:'swayambhu',at:128,side:-1,w:16,make(k,L,gk){foodRow(k,gk,6,5,8);}},
  {id:'armyoffice',stage:'swayambhu',at:290,side:-1,w:28,ownSign:true,name:'Army Office',np:'सैनिक कार्यालय',say:'Whitewashed trees, a barrier, a sentry who never smiles. Do not stop to take a photo.',make(k){armyPost(k,14,'army');}},
  {id:'buddhas',stage:'swayambhu',at:432,side:1,w:14,name:'The Great Prayer Wheel',np:'ठूलो माने',say:'Taller than you are. One full turn rings the bell, and the old people here count their turns in hundreds.',make:greatWheel},
  {id:'curio',stage:'swayambhu',at:575,side:1,w:13,make:curioSteps},
  {id:'peacepond',stage:'swayambhu',at:665,side:-1,w:17,name:'World Peace Pond',np:'विश्व शान्ति पोखरी',say:'A standing Buddha in a round pool. Land your coin in the bowl at his feet and the wish is yours.',make:peacePond},
  {id:'harati',stage:'swayambhu',at:885,side:-1,w:14,name:'Harati Temple',np:'हारती अजिमा',say:'Ajima, grandmother of the valley, who keeps children well. Families bring every new baby up here to meet her.',make:haratiTemple},
  {id:'dhungedhara',stage:'raniban',at:132,side:-1,w:25,needs:'hiti',name:'Dhungedhara',np:'ढुङ्गेधारा',say:'The stone taps the chowk is named after. The cans keep your place in the queue while you go and have tea.',make:dhungedhara},
  {id:'mudhouse',stage:'raniban',at:285,side:1,w:23,yard:9,lawn:true,needs:'kothi',make:mudHouse},
  {id:'ranibangumba',stage:'raniban',at:345,side:-1,w:22,needs:'chorten',name:'Raniban Gumba',np:'रानीबन गुम्बा',say:'Walk past with your right hand out and set every wheel in the wall turning. Horns and drums at five in the morning.',make:ranibanGumba},
  {id:'nurserychowk',stage:'raniban',at:432,side:1,w:16,needs:'garden',ownSign:true,name:'Nursery Chowk',np:'नर्सरी चोक',say:'Marigolds, saplings in black bags and a shade net: half of Raniban’s gardens start here.',make:nurseryChowk},
  {id:'armygate',stage:'raniban',at:492,side:-1,w:24,ownSign:true,name:'Army Gate',np:'सैनिक गेट',say:'After Nursery Chowk the wall and the wire begin. Every taxi driver in town knows the stop as Army Gate.',make(k){armyPost(k,12,'gate',true,true);}},
  {id:'gcgas',stage:'raniban',at:508,side:1,w:13,ownSign:true,name:'GC Gas Store',np:'जी.सी. ग्यास',say:'Across from the army gate. If dinner stops halfway through, this is who you ring.',make:gcGas},
  {id:'ichangu',stage:'raniban',at:700,side:1,w:40,yard:12,lawn:true,name:'Ichangu Narayan',np:'इचङ्गु नारायण',say:'One of the valley’s four great Narayans, on its own hill behind Raniban. The story dates the first temple to a famine some 1,500 years ago.',make:ichangu},
  {id:'jamacho',stage:'raniban',at:1050,side:-1,w:22,name:'Jamacho',np:'जामाचो',say:'The top of Nagarjun. On a clear morning you can see from Ganesh Himal to Langtang, through a thousand prayer flags.',make:jamacho},
]);
