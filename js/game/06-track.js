// Kathmandu Dash: Momo Run — track. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   6. TRACK — recycled road tiles, roadside buildings, overheads
   ===================================================================== */
const ROAD_GEO=new THREE.PlaneGeometry(7.2,TILE_LEN,1,6);   // in short lengths, so that the road can follow a bend (02-scene.js)
const roadMats=ZONES.map(z=>new THREE.MeshPhongMaterial({map:roadTex[z.road],color:z.roadTint,shininess:6,specular:0x111111}));
const swMats=ZONES.map(z=>new THREE.MeshPhongMaterial({map:swTex,color:z.sw,shininess:4,specular:0x0a0a0a}));
const curbMat=lam(0x8c857a);
const tiles=[];
/** Copies of a geometry at several (position, scale) places, merged into one (same material, so one draw call). */
function boxesGeo(src,places){
  const parts=places.map(([x,y,z,sx,sy,sz])=>src.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(sx,sy,sz))));
  const out=new THREE.BufferGeometry(), idx=[]; let base=0;
  for(const k of ['position','normal','uv']){const arr=new Float32Array(parts.reduce((n,p)=>n+p.attributes[k].array.length,0)); let o=0;
    for(const p of parts){arr.set(p.attributes[k].array,o); o+=p.attributes[k].array.length;} out.setAttribute(k,new THREE.BufferAttribute(arr,parts[0].attributes[k].itemSize));}
  for(const p of parts){for(const i of p.index.array) idx.push(i+base); base+=p.attributes.position.count;}
  out.setIndex(idx); out.computeBoundingSphere(); return out;
}
/** A long box cut across every few metres. */
const LONG_BOX=new THREE.BoxGeometry(1,1,1,1,1,6);
const TILE_SW_GEO=boxesGeo(LONG_BOX,[[-4.8,0.125,0,2.4,0.25,TILE_LEN],[4.8,0.125,0,2.4,0.25,TILE_LEN]]);
/** The durbar squares have no pavement: their paving runs from the kerb right out to the old houses, 32 m either side. */
const PLAZA_GEO=(()=>{const P=[],U=[],I=[]; for(const s of [-1,1])for(let j=0;j<6;j++){const b=P.length/3, l=s<0?-32.4:3.6, r=s<0?-3.6:32.4, z0=TILE_LEN*(.5-j/6), z1=z0-TILE_LEN/6; P.push(l,.25,z0, r,.25,z0, r,.25,z1, l,.25,z1); U.push(0,j/6,4,j/6,4,(j+1)/6,0,(j+1)/6); I.push(b,b+1,b+2,b,b+2,b+3);}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeBoundingSphere(); return g;})();
const TILE_CURB_GEO=boxesGeo(LONG_BOX,[[-3.62,0.15,0,0.16,0.3,TILE_LEN],[3.62,0.15,0,0.16,0.3,TILE_LEN]]);
for(let i=0;i<N_TILES;i++){
  const g=new THREE.Group(); world.add(g);
  const road=new THREE.Mesh(ROAD_GEO,roadMats[0]); road.rotation.x=-Math.PI/2; g.add(road);
  const sw=new THREE.Mesh(TILE_SW_GEO,swMats[0]), curbs=new THREE.Mesh(TILE_CURB_GEO,curbMat);   // both pavements in one mesh, both kerbs in another
  const dec=new THREE.Mesh(new THREE.BufferGeometry(),null); dec.visible=false; g.add(dec);   // Raniban's potholes and leaf litter
  g.add(sw,curbs); tiles.push({g,road,sw,dec,d:0});
}
/* Road decals on the Raniban hill road, from the same scan as its asphalt (assets/textures/raniban-decals.png): a pothole
   near the kerb now and then, and at the forest edge the fallen leaves and grit along both kerbs. Flat on the road, only
   at the edges (never in the middle of a lane, so they don't read as something to jump), one draw call per road tile. */
let decalTex=null;
const DECAL_MATS={};
{const im=new Image(); im.onload=()=>{decalTex=new THREE.Texture(im); if(LINEAR) decalTex.encoding=THREE.sRGBEncoding; decalTex.anisotropy=MAX_ANISO; decalTex.needsUpdate=true;
  DECAL_MATS.raniban=new THREE.MeshPhongMaterial({map:decalTex,color:0x8a857c,shininess:6,specular:0x111111,transparent:true,depthWrite:false});
  DECAL_MATS.nagarjun=new THREE.MeshPhongMaterial({map:decalTex,color:0xb8ae9c,shininess:4,specular:0x0a0a0a,transparent:true,depthWrite:false});}; im.src='assets/textures/raniban-decals.png';}
function decalGeo(key){
  const P=[],U=[],I=[];
  const quad=(x0,x1,z0,z1,u0,u1,v0,v1)=>{const b=P.length/3; P.push(x0,0.012,z0, x1,0.012,z0, x1,0.012,z1, x0,0.012,z1); U.push(u0,v0, u1,v0, u1,v1, u0,v1); I.push(b,b+1,b+2, b,b+2,b+3);};   // facing up (z0 > z1, x0 < x1)
  const pothole=(side,z)=>{const w=0.78, l=1.4, xc=side*3.08, u0=70/256, u1=249/256, v0=1, v1=1-319/512;   // the scan's verge side towards the kerb
    side>0?quad(xc-w/2,xc+w/2,z+l/2,z-l/2,u0,u1,v1,v0):quad(xc-w/2,xc+w/2,z+l/2,z-l/2,u1,u0,v1,v0);};
  if(Math.random()<(key==='nagarjun'?0.35:0.55)) pothole(Math.random()<0.5?-1:1,rand(-9,9));
  if(key==='nagarjun') for(const side of [-1,1]) for(let z=-10.8;z<10.6;z+=rand(3.6,4.4)){const w=rand(0.38,0.5), x1=side*3.54, x0=side*(3.54-w), l=Math.min(4.3,10.8-z);
    side>0?quad(x0,x1,z+l,z,0,63/256,1-l/4.3,1):quad(x1,x0,z+l,z,63/256,0,1-l/4.3,1);}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3)); g.setIndex(I); g.computeBoundingSphere(); return g;
}
function placeTile(t,d){t.d=d;const z=zoneAt(d+TILE_LEN/2), pq=quarterAt(d+TILE_LEN/2);t.road.material=roadMats[pq&&pq.q.road?Z[pq.q.road]:z];   // a quarter may have its own paving
  const key=ZONES[z].key, m=DECAL_MATS[key], open=key==='basantapur'||key==='patan'; t.sw.geometry=open?PLAZA_GEO:TILE_SW_GEO; t.sw.material=open?roadMats[z]:swMats[z]; t.dec.visible=!!m;
  if(m){t.dec.geometry.dispose(); t.dec.geometry=decalGeo(key); t.dec.material=m;}
}

const SIGN_GEO=new THREE.PlaneGeometry(3,0.84), SIGN_GEO_BIG=new THREE.PlaneGeometry(5,1.66);
function miniMonkey(k,x,y,z,o){k.sph(0.18,0x7d6248,x,y+0.2,z,8,1,1.2,1);k.sph(0.12,0x7d6248,x+o*0.03,y+0.46,z,8);k.sph(0.08,0xd9a07a,x+o*0.1,y+0.44,z,6,0.6,1,1);k.box(0.04,0.5,0.04,0x5e4834,x-o*0.12,y+0.15,z-0.2,0.6,0,0);}
const LEAF=[0x3d5c2c,0x4a6b34,0x55773b,0x36522a,0x5f8043];   // dusty city green
/** A street tree: a leaning trunk that forks, and a loose crown of leaf clumps, lighter where the sun reaches. */
function tree(k,x,y,z,s=1){
  k.shade(x,y,z,2.3*s); const a=rand(0,6.28), lx=Math.cos(a)*0.18*s, lz=Math.sin(a)*0.18*s; k.cyl(0.1*s,1.5*s,0x6a5544,x+lx*0.4,y+0.75*s,z+lz*0.4,6,lz*0.2,0,-lx*0.2,1.45); for(const d of [-1,1]) k.cyl(0.05*s,0.9*s,0x6a5544,x+lx+d*0.2*s,y+1.75*s,z+lz,5,0,0,-d*0.5);
  for(let i=0;i<7;i++){const b=a+i*2.4, r=i?rand(0.45,0.72)*s:0, h=i===0?2.95:rand(1.95,2.75), c=h>2.5?LEAF[randi(2,4)]:LEAF[randi(0,2)]; k.leaf(rand(0.46,0.62)*s,c,x+lx+Math.cos(b)*r,y+h*s,z+lz+Math.sin(b)*r,6,1.08,0.8,1.08);}
}
const PINE=[0x53703c,0x496636,0x5d7844,0x425c32];
/** Chir pine, the pine of the Nagarjun forest: a long bare trunk and an open, light-green crown. */
function pine(k,x,y,z,s=1){k.cyl(0.075*s,4.8*s,0xe0bfa0,x,y+2.4*s,z,6,0,0,0,2).as('bark'); k.add(G_PINE[randi(0,2)],pick(PINE),x,y,z,s*1.15,s,s*1.15,0,rand(0,6.28),0).as('leaf'); if(k.shade) k.shade(x,y,z,1.9*s);}
/** Textured models (the scanned stone wall), placed while one slot is built and added as one mesh per model at the end of
 *  buildDecor; a plain wall stands in until the model arrives. */
let slotModels=null;
function pineAt(k,x,y,z,s=1){pine(k,x,y,z,s*1.12);}
function broadleafAt(k,x,y,z,s=1){tree(k,x,y,z,s*1.8);}
const SLOT_FIT={stonewall:{len:7.8,h:1.0,w:0.9,stretch:true}};
/** The dry-stone retaining wall below a hillside, its face on the building line: a real dry-stone wall (the Los Hitos scan,
 *  baked to a light relief and a photo texture), else a plain grey one. */
function stoneWall(k,fx,o,z=0){
  if(slotModels&&MODELS.stonewall){slotModels.push(['stonewall',fx-o*0.24,0,z,o>0?0:Math.PI,1]); return;}   // the face just proud of the bank
  k.box(0.5,1.0,7.8,0x8a8174,fx-o*0.25,0.5,z);
}
function addSlotModels(grp){
  if(!slotModels||!slotModels.length) return; const by={};
  for(const [id,x,y,z,ry,s] of slotModels) (by[id]=by[id]||[]).push([x,y,z,ry,s]);
  for(const id in by){const m=modelCopies(id,SLOT_FIT[id],by[id]); if(m) grp.add(m);}
}
/** The green hillside where Raniban road has no house: a stone retaining wall, the slope rising away, pines and a broadleaf tree. */
function hillside(k,side,fx,o,n,L=7.8){   // L: the slot's length (longer for the bus bay)
  for(const z of L>7.8?[-(L-7.8)/2,(L-7.8)/2]:[0]) stoneWall(k,fx,o,z); for(const z of [-L/4,L/4]){k.box(6,1.0,L/2,0xb4c474,0,0.5,z).as('grass'); k.box(4.2,2.4,L/2,0xa4b86a,side*0.9,1.2,z).as('grass');} for(let j=0;j<4;j++) k.leaf(rand(.22,.42),LEAF[randi(0,4)],side*rand(-2.6,-1.3),1.1,rand(-L/2+.4,L/2-.4),0,1.2,.8,1.2);
  for(let j=0;j<n;j++){const px=rand(-1.6,2.6); pineAt(k,side*px,px>-1.1?2.4:1.0,rand(-L/2+0.6,L/2-0.6),rand(0.85,1.35));}
  broadleafAt(k,side*rand(-1,2),1.0,rand(-L/2+0.9,L/2-0.9),rand(0.9,1.2));
}
/* Raniban's micro stand has a bay just past it (owner's pick, 15 Dec 2026): a city bus at the head of the queue.
   It is JoTrain & MochaRacc's Volgren Optimus, repainted in a plain cream, crimson and blue livery with no operator's name,
   and mirrored: it was built for driving on the right, and in Nepal the doors are on the kerb side. The bay's slot is made
   BUS_BAY long (configureSlot) so the 12 m bus stays out of the next slots. */
const BUS_BAY=13.6;
const busBaySlot=(side,idx)=>side<0&&(idx===5||idx===13);   // the slot just past a micro stand (see buildDecor)
function busBay(put,fx,o,SW){const b=put('cbus',{len:12.08},fx+o*1.38,SW,-0.5,Math.PI); if(b) b.scale.x=-1; return b;}   // 1.4 m out from the wall: clear of the outer lane
/** A stone water spout (dhunge dhara) on the pavement: sunken basin, carved spout, people filling jerry cans and water pots. */
/* The micro stations' shelter (owner's pick, 15 Dec 2026): Beograd Studio's concrete bus shelter (CC BY 4.0), open side to
   the road, sized for a 2.4 m pavement (squeezed front to back, so the round windows in its ends read as ovals). */
const STOP_FIT={h:2.6,len:3.6,w:1.4,ry:Math.PI/2,stretch:true};
const shelter=(put,x,SW,z,o)=>put('stop3',STOP_FIT,x,SW,z,o>0?0:Math.PI);
function busStop(grp,k,fx,o,SW,put){
  const X=d=>fx+o*d, zc=2.15, POST=0x2e5a4a, ry=o>0?-Math.PI/2:Math.PI/2;
  if(!(put&&shelter(put,X(0.7),SW,zc,o))){   // else the tin-roofed one
    for(const pz of [0.6,3.7]){k.box(0.08,2.25,0.08,POST,X(1.0),SW+1.12,pz); k.box(0.08,2.45,0.08,POST,X(0.08),SW+1.22,pz);}
    k.box(1.3,0.05,3.35,0xb4bcc0,X(0.55),SW+2.35,zc,0,0,-0.16*o).as('cgirust'); k.box(0.04,0.14,3.35,POST,X(1.18),SW+2.22,zc);}   // tin roof, sloping to the road
  k.box(0.42,0.06,2.6,0x2e6b8a,X(0.32),SW+0.46,zc); k.box(0.06,0.34,2.6,0x2e6b8a,X(0.1),SW+0.72,zc);   // a steel bench and its back rail
  for(const pz of [1.0,3.3]) k.box(0.36,0.44,0.05,0x3a3a3a,X(0.32),SW+0.22,pz);
  // the stand's name on a board on two tall posts at its near end, turned to face the oncoming runner
  for(const d of [-1.55,3.25]) k.box(0.1,SW+4.4,0.1,POST,X(d),(SW+4.4)/2,-3.75);   // far end of the open stop: no house in front of it
  k.box(4.86,1.62,0.05,0xf4f4f4,X(0.85),SW+3.75,-3.78); addSign(grp,'micro',X(0.85),SW+3.75,-3.74,o,true,0);
  k.box(0.6,0.74,0.42,0x7a5a3a,X(1.0),SW+0.37,-3.4); k.box(0.62,0.04,0.44,0x5a3e2a,X(1.0),SW+0.76,-3.4);   // the line-man's ticket table, a ledger on it
  k.box(0.2,0.02,0.28,0xf0e8d0,X(1.0),SW+0.79,-3.4); person(k,X(0.6),SW,-3.4,pick(CLOTH),{ry:-ry});
  person(k,X(0.34),SW+0.28,rand(1.2,1.9),pick(CLOTH),{h:1.25,ry});   // sitting on the bench
  for(let j=randi(3,5);j>0;j--) person(k,X(rand(0.6,1.4)),SW,rand(0.8,3.4),pick(CLOTH),{ry:pick([ry,0,Math.PI]),pack:Math.random()<0.4?pick(PACKS):undefined});   // a queue for the next micro
  if(MODELS.hiace){const vz=-1.55, stripe=pick([0x1f6fb2,0x1f8a4c,0xc8102e]);   // a microbus pulled in, its conductor calling the route at the door
    k.model('hiace',{len:4.6,w:1.75,h:2.0,stretch:true},X(1.62),SW,vz,Math.PI);   // facing the way the traffic on this side goes
    for(const dx of [-0.885,0.885]) k.box(0.02,0.12,3.6,stripe,X(1.62)+dx,SW+0.86,vz+0.2);
    person(k,X(0.55),SW,vz+0.6,pick(CLOTH),{ry:-ry});}
}
/** A micro station on the Ring Road (owner's pick, 15 Dec 2026): the concrete shelter on the pavement, people waiting,
 *  one sitting, a sack of vegetables, and the stand's board along the shelter's roof edge, facing the road. */
function ringStop(grp,k,fx,o,SW,put){
  const X=d=>fx+o*d, ry=o>0?-Math.PI/2:Math.PI/2;
  if(!shelter(put,X(0.7),SW,0.4,o)) return false;
  for(let i=0;i<3;i++) k.box(7,.06,3,i%2?0x9a9080:0xa1978a,X(-3.4),.2,-3+i*3); for(let i=0;i<3;i++) k.leaf(rand(.5,.9),[0x4a6b34,0x55773b,0x3d5c2c][i],X(-1.6-i*1.3),.6,-2.6+i*2.3);   // the open ground behind it
  k.box(0.05,1.06,3.1,0xf4f4f4,X(1.4),SW+3.15,0.4); addSign(grp,'micro',X(1.44),SW+3.15,0.4,o); grp.userData.sign.scale.y=1.19; grp.userData.sign.updateMatrix();   // the board's 3:1, like Raniban's
  person(k,X(0.45),SW+0.3,rand(-0.4,1.2),pick(CLOTH),{h:1.25,ry});   // sitting in the shelter
  for(let j=randi(2,4);j>0;j--) person(k,X(rand(1.3,2.0)),SW,rand(-1.6,2.4),pick(CLOTH),{ry:pick([ry,0,Math.PI]),pack:Math.random()<0.4?pick(PACKS):undefined});
  k.box(0.45,0.5,0.4,0xc8b48a,X(1.6),SW+0.25,-1.2);   // a sack of cauliflowers for the bazaar
  return true;
}
/** Nursery Chowk: an open nursery yard where a house would stand. A raised brick bed of flowers in bloom (Sketchfab's
 *  garden set), stepped shelves of potted plants under a green shade net, saplings in black bags, marigolds along the
 *  pavement, and a gardener. */
function nurseryYard(k,fx,o,SW){
  const X=d=>fx+o*d, NET=0x1f4a2a, POLE=0x5a4a3a;
  k.box(4.2,0.06,7.6,0x6e5a44,X(-2.0),SW+0.03,0);                                     // the yard: packed earth
  k.box(2.0,1.3,7.8,0xa4b86a,X(-5.0),0.65,0).as('grass'); for(let j=0;j<2;j++) pineAt(k,X(-5.2),1.3,rand(-3,3),rand(0.9,1.2));   // the hill behind
  if(MODELS.garden){k.box(2.3,0.3,2.3,0x9a4a2b,X(-1.6),SW+0.15,-1.4); k.box(2.16,0.04,2.16,0x4a3626,X(-1.6),SW+0.31,-1.4); k.model('garden',{w:2.1},X(-1.6),SW+0.32,-1.4,rand(0,6.28));}
  for(const [d,z] of [[-3.6,-3.5],[-3.6,3.5],[0.15,-3.5],[0.15,3.5]]) k.box(0.07,2.6,0.07,POLE,X(d),SW+1.3,z);
  k.box(3.8,0.025,7.1,NET,X(-1.72),SW+2.6,0);                                          // the shade net
  for(let i=0;i<3;i++){const d=-3.3+i*0.42, y=SW+0.3+i*0.32; k.box(0.4,0.06,3.0,0x8a6a4a,X(d),y,1.7);   // stepped plant shelves
    for(let z=0.35;z<3.1;z+=0.3){const r=rand(0.09,0.13); k.cyl(r,r*1.3,pick([0xa0522d,0x8b4a2b,0x2a2a2a]),X(d),y+0.03+r*0.65,z,7,0,0,0,0.75);
      if(Math.random()<0.5){k.leaf(r*1.15,0x3c7f33,X(d),y+r*1.9,z,6); k.sph(r*0.45,pick([0xff8c00,0xffb000,0xe91e63,0xffffff]),X(d),y+r*2.5,z,5);} else k.cone(r*0.9,r*3.6,0x2f6b2a,X(d),y+r*3.0,z,6);}}
  for(let i=0;i<7;i++){const d=rand(-1.2,-0.2), z=rand(0.6,3.2); k.cyl(0.11,0.24,0x1c1c1c,X(d),SW+0.12,z,7); k.cone(0.16,rand(0.7,1.1),0x3f7a34,X(d),SW+0.7,z,6);}   // saplings in black bags
  for(let z=-3.3;z<3.4;z+=0.45){const r=rand(0.12,0.17); k.cyl(r,r*1.4,0xa0522d,X(1.2),SW+r*0.7,z,8,0,0,0,0.75); k.leaf(r*1.15,0x3c7f33,X(1.2),SW+r*1.7,z,6);   // marigolds along the pavement
    for(let j=0;j<3;j++) k.sph(r*0.38,pick([0xff8c00,0xffb000,0xff6f00]),X(1.2)+rand(-r,r),SW+r*2.25,z+rand(-r,r),5);}
  person(k,X(-0.4),SW,-0.2,pick(CLOTH),{ry:o>0?Math.PI/2:-Math.PI/2}); if(Math.random()<0.6) person(k,X(0.6),SW,-2.6,pick(CLOTH),{woman:true,ry:Math.PI});
}
function dhungeDhara(k,fx,o,SW,spouts){   // weathered stone and old brick, as they really look (was a pale block with white pipes: owner, 18 Dec 2026)
  const X=d=>fx+o*d, n=spouts||1, L=2.4+n*0.5;
  k.box(1.7,0.3,L+0.2,0x6f695e,X(1.1),SW+0.02,0); k.box(1.3,0.08,L-0.2,0x3a5f62,X(1.1),SW+0.12,0);   // the trough: grey stone, dark water
  k.box(0.4,1.5,L,0x8e4a34,X(0.2),SW+0.75,0); k.box(0.42,0.32,L,0x4d6b3a,X(0.21),SW+0.26,0); k.box(0.1,0.7,L-0.5,0x4f4a43,X(0.43),SW+0.95,0); k.box(0.52,0.12,L+0.1,0x6a3a2a,X(0.2),SW+1.56,0);   // brick wall, moss at its foot, the dark stone the spouts are set in, a cap
  for(let i=0;i<n;i++){const z=(i-(n-1)/2)*0.95; k.box(0.3,0.15,0.18,0x6a645a,X(0.6),SW+0.9,z); k.cone(0.08,0.24,0x5a544a,X(0.82),SW+0.9,z,6,0,0,-o*Math.PI/2); k.box(0.035,0.66,0.035,0xcfeefa,X(0.93),SW+0.55,z);}   // carved makara heads, their water
  if(n>1){k.box(0.32,0.38,0.32,0xb8322a,X(0.2),SW+1.81,0); k.cone(0.22,0.18,0xd4a72c,X(0.2),SW+2.09,0,4);}   // a little shrine on the wall
  for(let i=0;i<4;i++) k.box(0.18,0.38,0.28,pick([0xf2c200,0x2e7d32,0x1e4fd8,0xe8e8e8]),X(2.1),SW+0.19,-1.5+i*0.45);   // jerry cans in the queue
  const p=person(k,X(1.7),SW,1.2+n*0.2,pick(CLOTH),{woman:true,ry:o>0?-Math.PI/2:Math.PI/2}); k.sph(0.17,0xb87333,X(1.95),SW+0.8,1.2+n*0.2,6,1,0.9,1); k.cyl(0.06,0.1,0xb87333,X(1.95),SW+0.98,1.2+n*0.2,6);   // a copper gagri on her hip
  return p;
}
function addSign(grp,set,x,y,z,o,big,ry){const s=new THREE.Mesh(big?SIGN_GEO_BIG:SIGN_GEO,pick(SIGN_MATS[set]));s.position.set(x,y,z);s.rotation.y=ry!==undefined?ry:o>0?Math.PI/2:-Math.PI/2;s.visible=false;s.updateMatrix();grp.add(s);grp.userData.sign=s;grp.userData.signSet=set;}   // drawn by SIGN_INST

// Zone decor for one roadside slot (built once per slot & zone, toggled on recycle)
// Face masks are common in Kathmandu, most of all on the dusty main roads
const MASK_P={newroad:0.4,ring:0.5,asan:0.25,thamel:0.2,patan:0.15,basantapur:0.15};
function buildDecor(zi,grp,side,idx){
  const k=new Kit(),gk=new Kit(),fx=-side*3,o=-side,SW=0.25,key=ZONES[zi].key; grp.userData={}; slotModels=[];
  personMaskP=MASK_P[key]||0.1;
  // a photo-scanned model standing in the slot (own material, so not merged into the kit); false if it has not loaded
  const put=(id,fit,x,y,z,ry=0)=>{const m=MODELS[id]&&modelMesh(id,fit); if(!m) return false; m.position.set(x,y,z); m.rotation.y=ry; grp.add(m); return m;};
  // Bhairav masks for sale, hung on a board: the curio shops of Thamel and Basantapur
  const masks=(x,z,n)=>{if(!MODELS.bmask) return; const cols=Math.ceil(n/2); k.box(0.06,1.25,cols*0.52+0.16,0x5a3a1a,x,SW+1.45,z);
    for(let i=0;i<n;i++) put('bmask',{h:0.44},x+o*0.07,SW+0.92+(i%2)*0.56,z+(Math.floor(i/2)-(cols-1)/2)*0.52,o*Math.PI/2);};
  if(key==='thamel'){
    k.box(0.1,2.1,3.4,0x2a1e18,fx+o*0.05,SW+1.05,0);
    k.awning(fx+o*.02,fx+o*1.15,SW+2.72,0,3.8,pick(BRIGHT),idx%2?0xf2e8d4:0,.3);
    grp.userData.shop={fx,o,SW};   // the goods follow the sign, so they are added in configureSlot (06b-shops.js)
    addSign(grp,'thamel',fx+o*0.07,SW+3.05,0,o);
    if(idx%3===1) masks(fx+o*0.1,2.35,2);   // a curio shop's Bhairav masks beside the door
    if(idx%22===5) chaitya(k,fx+o*1.45,SW,-2.7,1.05); else if(idx%22===16) toleGanesh(k,fx+o*1.45,SW,-2.7,o);   // a small chaitya or a Ganesh at the kerb, as in many a tole
  } else if(key==='asan'){
    k.box(0.1,2.1,3.6,0x2a1e18,fx+o*0.05,SW+1.05,0);
    if(!(idx%4===3&&k.model('chiya',{w:2.0,h:2.5,ry:o*Math.PI/2},fx+o*1.1,SW,0))) grp.userData.shop={fx,o,SW,kinds:ASAN_KINDS};   // goods picked as the slot is placed (06b-shops.js)
    for(const pz of [-2.1,2.1]){k.sph(0.24,0xd4a72c,fx+o*0.4,SW+0.24,pz,10);k.cyl(0.09,0.14,0xc8951c,fx+o*0.4,SW+0.52,pz,8);}
    k.awning(fx+o*.2,fx+o*2.0,SW+2.56,0,3.4,pick([0xd8353a,0x2f62c8,0xeec23a,0x2fa56c,0xe8822a]),idx%3===1?0xf4ead6:0,.24);
    if(idx%8!==6) for(const pz of [-1.6,1.6]) k.box(0.06,2.4,0.06,0x5a3a1a,fx+o*1.9,SW+1.2,pz);   // no awning posts where the stupa stands
    for(let j=0;j<2;j++) person(k,fx+o*rand(1.9,2.3),SW,rand(0.5,2.3),pick(CLOTH));
    if(idx%8===6) chaitya(k,fx+o*1.4,SW,-2.7,1.2,idx%16===6?0xb0a898:0xe6e0d2);   // the old city's votive stupas
  } else if(key==='newroad'){
    for(const gz of [-1.27,0,1.27]) k.box(0.1,2.3,1.27,0xe6eef2,fx+o*0.05,SW+1.15,gz).as('glass'); k.box(0.12,0.12,3.9,0xc0c0c0,fx+o*0.07,SW+2.3,0);
    grp.userData.shop={fx,o,SW};   // goods follow the sign (06b-shops.js)
    for(let zz=-3.4;zz<=3.41;zz+=1.7) k.box(0.06,0.9,0.06,0x9e9e9e,fx+o*2.25,SW+0.45,zz);
    k.box(0.06,0.06,7.4,0xbdbdbd,fx+o*2.25,SW+0.9,0); k.box(0.06,0.06,7.4,0xbdbdbd,fx+o*2.25,SW+0.5,0);
    const v0=k.parts.length;   // the corn roaster and the food cart stay home on a bandh day (configureSlot)
    if(idx%3===0){ k.box(1.0,0.8,0.8,0x6b4220,fx+o*1.4,SW+0.4,1.8); for(let i=0;i<5;i++) k.cyl(0.05,0.3,0xffd54f,fx+o*1.4+rand(-.3,.3),SW+0.88,1.8+rand(-.25,.25),6,0.4,0,0);
      gk.box(0.7,0.06,0.5,0xff5a1a,fx+o*1.4,SW+0.82,1.8); grp.userData.emit=new THREE.Vector3(fx+o*1.4,1.3,1.8); }
    else if(idx%3===1) tree(k,fx+o*1.6,SW,1.5,1.1);
    else k.model('cart',{h:2.1,ry:o*Math.PI/2},fx+o*1.4,SW,1.4);
    if(idx%3!==1) grp.userData.vendor=[v0,k.parts.length];
    for(let j=0;j<2;j++) person(k,fx+o*rand(1.2,1.9),SW,rand(-2.4,0.6),pick(CLOTH));
    addSign(grp,'newroad',fx+o*0.07,SW+3.1,0,o);
  } else if(key==='basantapur'){
    if(idx%2===0){ if(idx%8===4&&k.model('temple',{w:5.0,h:8.2,ry:o*Math.PI/2},fx-o*8.6,SW,0)) grp.userData.emit=new THREE.Vector3(fx-o*5,1.4,0); }   // the temples themselves are in 06c-landmarks.js
    else if(idx%8===3&&MODELS.bhairav){ // Kala Bhairav, as at Hanuman Dhoka, on a stone plinth with offerings
      k.box(1.5,0.45,1.0,0x8a8174,fx+o*0.75,SW+0.22,0); const m=modelMesh('bhairav',{h:3.1,ry:o*Math.PI/2}); m.position.set(fx+o*0.55,SW+0.45,0); grp.add(m);
      for(let i=0;i<6;i++) k.sph(0.07,i%2?0xff9800:0xd81b1b,fx+o*(1.2+rand(0,.2)),SW+0.5,rand(-.4,.4),5); grp.userData.emit=new THREE.Vector3(fx+o*1.2,1.2,0); }
    else if(idx%8===5&&MODELS.bmask){ masks(fx+o*0.2,-0.6,4); person(k,fx+o*1.3,SW,0.9,pick(CLOTH)); }   // a mask seller on the Basantapur platform
    else if(idx%4===3&&seasonFest()==='newyear'){ // Nepali New Year: a concert stage on the square, its back to the houses, a band and a crowd
      const sx=fx+o*0.75, face=-o*Math.PI/2; k.box(1.4,0.6,3.4,0x3a3a44,sx,SW+0.3,0); k.box(0.1,2.2,3.4,0x1a1a22,sx-o*0.7,SW+1.7,0);   // facing the road (+o)
      for(const z of [-1.95,1.95]){k.box(0.5,1.0,0.5,0x111111,sx+o*0.45,SW+1.1,z); k.cyl(0.15,0.04,0x444444,sx+o*0.71,SW+1.25,z,10,0,0,Math.PI/2);}
      for(const z of [-0.8,0,0.8]) person(k,sx,SW+0.6,z,pick([0x1a1a1a,0xe8202a,0xffffff,0x2f5f9a]),{ry:face,mask:false});
      for(let j=randi(5,8);j>0;j--) visitor(k,fx+o*rand(1.7,2.4),SW,rand(-2.4,2.4),-face+rand(-0.4,0.4),pick(['local','local','child','tourist']));
      const b=new THREE.Mesh(new THREE.PlaneGeometry(3.2,0.62),nyMat()); b.position.set(sx-o*0.64,SW+2.45,0); b.rotation.y=-face; grp.add(b); }
    else{ k.box(0.8,1.0,0.8,0x8a8174,fx+o*0.8,SW+0.5,0); k.box(0.95,0.12,0.95,0x6b6358,fx+o*0.8,SW+1.06,0); k.sph(0.2,0xd84315,fx+o*0.8,SW+1.32,0,8);
      if(modelGeo('bell',{h:0.4})){ // a temple bell on a little wooden frame
        for(const pz of [-1.6,-0.8]) k.box(0.08,1.9,0.08,0x3b2314,fx+o*1.5,SW+0.95,pz);
        k.box(0.1,0.1,0.95,0x3b2314,fx+o*1.5,SW+1.9,-1.2); k.model('bell',{h:0.4},fx+o*1.5,SW+1.45,-1.2); }
      for(let i=0;i<5;i++) k.sph(0.07,0xff9800,fx+o*(0.5+i*0.12),SW+1.15,rand(-.3,.3),5); grp.userData.emit=new THREE.Vector3(fx+o*0.8,1.6,0); }
  } else if(key==='patan'){
    if(side>0&&idx%8===2) put('shrine',{h:6.0},fx-o*9.5,SW,0,o*Math.PI/2);   // the palace stands all along the left (06d-street.js)
    else if(side>0&&idx%4===1){ // sunken stone water spout (hiti)
      k.box(1.6,0.3,2.4,0x8f8571,fx+o*1.1,SW+0.05,0); k.box(1.2,0.08,2.0,0x3d6b6a,fx+o*1.1,SW+0.12,0); k.box(0.3,0.8,0.5,0x9a8f7c,fx+o*0.3,SW+0.4,0);
      k.cone(0.12,0.45,0xa8a088,fx+o*0.55,SW+0.6,0,6,0,0,o*Math.PI/2); person(k,fx+o*1.6,SW,1.6,pick(CLOTH)); }
  } else if(key==='pashupati'){
    const lx=fx+o*0.6; k.cyl(0.05,1.6,0xd4a72c,lx,SW+0.8,0,6);
    for(let t=0;t<3;t++){const ty=SW+0.7+t*0.42,r=0.34-t*0.08;k.cyl(r,0.05,0xd4a72c,lx,ty,0,10);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;gk.sph(0.05,0xffb020,lx+Math.cos(a)*r*0.8,ty+0.07,Math.sin(a)*r*0.8,5,1,1.7,1);}}
    grp.userData.emit=new THREE.Vector3(lx,2.0,0);
    if(idx%6===3&&MODELS.nandi){k.box(1.2,0.5,2.0,0x7a7060,fx+o*1.4,SW+0.25,-1.2); put('nandi',{h:1.25},fx+o*1.4,SW+0.47,-1.2,0);}   // the golden Nandi, as at the temple's west gate
    const shiv=seasonFest()==='shivaratri';   // Maha Shivaratri: devotees queue for the temple and sadhus fill the ghats
    if(shiv) for(let j=randi(3,5);j>0;j--) visitor(k,fx+o*rand(1.3,2.3),SW,rand(-3.2,3.2),pick([0,Math.PI]),pick(['devotee','devotee','local','child']));
    if(Math.random()<(shiv?0.9:0.4)){ const sx=fx+o*1.5,sy=SW,sz=rand(0.6,2.4); // sitting sadhu with trishul
      k.cone(0.4,0.75,0xff7a1a,sx,sy+0.36,sz,8); k.sph(0.15,0x9a6640,sx,sy+0.88,sz,8); k.sph(0.11,0xf0f0f0,sx+o*0.08,sy+0.78,sz,6); k.sph(0.12,0x3a2a1a,sx,sy+1.03,sz,6);
      k.box(0.02,0.04,0.12,0xffd400,sx+o*0.15,sy+0.92,sz); k.cyl(0.02,1.6,0x777777,sx+o*0.4,sy+0.8,sz+0.3,4); for(const dz of [-0.08,0,0.08]) k.cone(0.03,0.16,0x999999,sx+o*0.4,sy+1.65,sz+0.3+dz,4); }
  } else if(key==='boudha'){
    if(side>0){k.box(44,0.2,8.4,0xb9b0a0,fx-o*22,SW-0.1,0); for(let i=0;i<9;i++) k.box(.07,.02,8.4,0x9c9384,fx-o*(1.2+i*2.4),SW+.005,0); for(const z of [-2.8,0,2.8]) k.box(21,.02,.07,0x9c9384,fx-o*10.5,SW+.005,z);   // the open, stone-paved side of the kora between the wall and the stupa
      if(idx%3===0) for(let i=0;i<9;i++) k.model('pigeon',{len:.38},fx-o*rand(2,5.5),SW,rand(-3,3),rand(0,6.28)); else if(idx%3===1){const cx=fx-o*rand(3.5,5); k.model('chaitya2',{h:2.3},cx,SW,0)||chaitya(k,cx,SW,0,1.1); for(let i=0;i<6;i++) gk.sph(.05,0xffb020,cx+(i-2.5)*.22,SW+.07,1.1,4);} else for(let i=0;i<3;i++) visitor(k,fx-o*rand(2,6),SW,rand(-3,3),pick([0,Math.PI]),pick(['monk','devotee','tourist','child']));}
    k.box(0.25,1.0,4.4,0x7a1f1f,fx+o*0.12,SW+1.2,0);
    for(let i=0;i<7;i++){k.cyl(0.15,0.4,0xd4a72c,fx+o*0.38,SW+1.2,-1.8+i*0.6,10);k.cyl(0.03,0.62,0x3b2314,fx+o*0.38,SW+1.2,-1.8+i*0.6,4);}
    k.box(0.5,0.6,2.6,0x8a7a6a,fx+o*1.4,SW+0.3,0);
    for(let i=0;i<8;i++){const pz=-1.1+i*0.31;k.cyl(0.05,0.07,0xd4a72c,fx+o*1.4,SW+0.64,pz,6);gk.sph(0.045,0xffb020,fx+o*1.4,SW+0.74,pz,6,1,1.7,1);}
    const mz=rand(-2,2); k.cyl(0.22,1.05,0x8b1a1a,fx+o*2.3,SW+0.53,mz,8,0,0,0,1.25); k.box(0.46,0.3,0.3,0xe0a020,fx+o*2.3,SW+0.95,mz); k.sph(0.14,0xb07850,fx+o*2.3,SW+1.22,mz,8);
    for(let j=randi(1,3);j>0;j--){let vz=rand(-3,3); if(Math.abs(vz-mz)<0.6) vz+=vz<mz?-0.7:0.7; visitor(k,fx+o*rand(1.9,2.4),SW,vz,pick([0,Math.PI]));}   // walking the kora round the stupa: monks, pilgrims, tourists, children
    if(seasonFest()==='losar'){   // Losar: families in their best bakhu and chuba walk the kora together, and more butter lamps are lit
      const fz=rand(-2.6,2.6), fr=pick([0,Math.PI]); visitor(k,fx+o*2.75,SW,fz,fr,'bakhu'); visitor(k,fx+o*2.75,SW,fz+0.55,fr,'chuba'); if(Math.random()<0.7) visitor(k,fx+o*3.15,SW,fz+0.3,fr,'child');
      for(const s of [-1,1]) k.box(0.5,0.6,1.2,0x8a7a6a,fx+o*1.4,SW+0.3,s*1.95);   // the lamp ledge runs on
      for(let i=0;i<8;i++){const pz=-1.1+i*0.31;k.cyl(0.05,0.07,0xd4a72c,fx+o*1.4,SW+0.64,pz+(pz<0?-1.3:1.3),6);gk.sph(0.045,0xffb020,fx+o*1.4,SW+0.74,pz+(pz<0?-1.3:1.3),6,1,1.7,1);}}
  } else if(key==='swayambhu'){
    for(let zz=-3;zz<=3.01;zz+=1.5) k.box(0.08,1.0,0.08,0x6d6a60,fx+o*2.1,SW+0.5,zz);
    k.box(0.1,0.1,7.8,0x77736a,fx+o*2.1,SW+1.0,0);
    // Swayambhu is the Monkey Temple: monkeys on the railing, on the wall and on the steps
    const nm=randi(1,3); for(let j=0;j<nm;j++) miniMonkey(k,fx+o*2.1,SW+1.05,rand(-2.6,2.6),o);
    for(let j=randi(0,2);j>0;j--) miniMonkey(k,fx-o*0.25,SW+1.2,rand(-3,3),o);
    if(Math.random()<0.5) miniMonkey(k,fx+o*rand(1.4,1.8),SW,rand(-3,3),o);
    for(let j=randi(1,3);j>0;j--) visitor(k,fx+o*rand(1.55,1.85),SW,rand(-3,3),pick([0,Math.PI,o*Math.PI/2]));
    if(seasonFest()==='losar'&&Math.random()<0.7){const fz=rand(-2.5,2.5),fr=pick([0,Math.PI]); visitor(k,fx+o*1.2,SW,fz,fr,'bakhu'); visitor(k,fx+o*1.2,SW,fz+0.55,fr,pick(['chuba','child']));}   // Losar families   // pilgrims, monks, tourists and children on the steps
    if(Math.random()<0.5){const cx=fx+o*0.9,cz=rand(-2,2);k.box(0.7,0.5,0.7,0xe8e4da,cx,SW+0.25,cz);k.add(gHemi,0xf5f3ec,cx,SW+0.5,cz,0.33,0.3,0.33);
      k.box(0.22,0.2,0.22,0xd4a72c,cx,SW+0.9,cz);k.cone(0.12,0.45,0xd4a72c,cx,SW+1.2,cz,6);gk.sph(0.05,0xffb020,cx+o*0.38,SW+0.15,cz,5);}
  } else if(key==='raniban'){   // the hill road from Dhungedhara to Tin Dhara (owner's guide, 14 Dec 2026)
    const v=idx%8;
    if(v===3&&side<0){ grp.userData.once=['krishna',520];   // a small Krishna temple in the shikhara style on a paved court, its bell at the gate, marigold and incense sellers (scenery: never smashed)
      grp.userData.open=true; k.box(5.8,0.3,7.6,0x9a9283,0,0.15,0); shikharaParts(k,0.62,-side*0.4,0);
      for(const pz of [-2.3,-1.5]) k.box(0.08,1.9,0.08,0x3b2314,fx+o*0.9,SW+0.95,pz);
      k.box(0.1,0.1,0.95,0x3b2314,fx+o*0.9,SW+1.9,-1.9); if(!k.model('bell',{h:0.4},fx+o*0.9,SW+1.45,-1.9)) k.sph(0.18,0xc8951c,fx+o*0.9,SW+1.6,-1.9,8);
      k.box(0.6,0.7,1.0,0x6b4220,fx+o*1.6,SW+0.35,1.8); for(let i=0;i<6;i++) k.sph(0.08,i%2?0xff8c00:0xffc107,fx+o*1.6+rand(-.2,.2),SW+0.78,1.8+rand(-.4,.4),5);
      visitor(k,fx+o*1.4,SW,0.6,o>0?-Math.PI/2:Math.PI/2,'devotee'); if(Math.random()<0.6) visitor(k,fx+o*2.0,SW,-0.6,pick([0,Math.PI]),'local');
      grp.userData.emit=new THREE.Vector3(fx+o*0.9,1.3,0);
    } else if(v===5&&side>0){ grp.userData.once=['school',620];   // a school gate: pillars and a board, children in winter uniform with bags, a yellow school van at the kerb
      grp.userData.open=true;
      for(const pz of [-2.6,2.6]) k.box(0.3,1.4,2.4,0xe8e0d0,fx-o*0.15,0.7,pz); for(const pz of [-1.4,1.4]) k.box(0.45,3.3,0.45,0xd8cfc0,fx+o*0.02,1.65,pz);
      k.box(0.3,0.25,3.2,0x1e4fd8,fx+o*0.02,3.35,0); addSign(grp,'school',fx+o*0.2,SW+2.75,0,o);
      k.box(5,6.4,6,0xf2e6c8,0,3.2,0); k.box(5.2,0.3,6.2,0xcfc6b6,0,6.5,0);
      for(const wy of [2.0,4.9]) for(const wz of [-1.9,0,1.9]){k.box(0.06,1.1,1.2,0x1e4fd8,fx-o*0.49,wy,wz); k.box(0.07,0.9,1.0,0x2a3a4a,fx-o*0.48,wy,wz);}
      const tops=[0x7a1f2a,0x23305e,0x2e5a3a,0xf4f4f4];
      for(let j=randi(3,5);j>0;j--) person(k,fx+o*rand(0.5,1.2),SW,rand(0.2,3.2),pick(tops),{h:rand(1.0,1.35),bottom:pick([0x23305e,0x4a4a52]),pack:pick(PACKS),mask:false,ry:pick([0,Math.PI,o*Math.PI/2])});
      const vx=fx+o*1.6, vz=-2.0, Y=0xf2c200; k.box(1.55,1.35,3.6,Y,vx,SW+0.92,vz); k.box(1.57,0.42,3.0,0x2a3a4a,vx,SW+1.3,vz-0.05); k.box(1.57,0.1,3.62,0x1c1c1c,vx,SW+0.62,vz);
      k.box(1.5,0.5,0.05,0x2a3a4a,vx,SW+1.25,vz-1.81); for(const dz of [-1.2,1.2]) for(const dx of [-0.7,0.7]) k.cyl(0.3,0.2,0x1c1c1c,vx+dx,SW+0.3,vz+dz,10,0,0,Math.PI/2);
    } else if(v===5&&busBaySlot(side,idx)&&MODELS.cbus){ grp.userData.once=['bay',620];   // the bay just past the micro stand: a city bus at the head of the queue
      grp.userData.open=true; hillside(k,side,fx,o,randi(4,6),BUS_BAY); busBay(put,fx,o,SW);
    } else if(v===4&&side<0&&idx<16){ grp.userData.once=['micro',620];   // the micro stand, just past the Radha Krishna temple (owner's guide, 15 Dec 2026): a shelter cut into the hillside, a bench, people waiting, a microbus pulled in at the kerb
      grp.userData.open=true; hillside(k,side,fx,o,randi(2,3)); busStop(grp,k,fx,o,SW,put);
    } else if((v===5&&side<0)||(v===6&&side<0)||(v===7&&side>0)){   // a gap between the houses: the green hillside
      grp.userData.open=true; hillside(k,side,fx,o,randi(3,5));
      if(Math.random()<0.4&&MODELS.dog) k.model('dog',{len:0.85},fx+o*1.6,SW,rand(-2,2),rand(0,6));   // a street dog asleep on the warm pavement
    } else if(v===2&&side>0){   // a nursery yard in the gap between the houses (the chowk itself is in 06g-home.js)
      grp.userData.open=true; grp.userData.once=['nursery',520]; nurseryYard(k,fx,o,SW);
    } else if(v===7){ grp.userData.once=['dhara',1600];   // a dhunge dhara below a house: the water spouts the chowk is named after
      dhungeDhara(k,fx,o,SW,1);
    } else if(v===1){   // a family house behind its gate: a painted metal gate, pots of flowers on the wall, a scooter
      k.box(0.25,1.5,7.6,0xe0d8c8,fx+o*0.12,SW+0.75,0); k.box(0.08,1.6,2.0,pick([0x2e5a7a,0x2e6b4a,0x7a1f1f]),fx+o*0.14,SW+0.8,0);
      for(const pz of [-3.0,-2.0,2.0,3.0]){k.cyl(0.14,0.22,0xa0522d,fx+o*0.12,SW+1.62,pz,7); k.leaf(0.16,0x3c7f33,fx+o*0.12,SW+1.82,pz,6); k.sph(0.06,0xff8c00,fx+o*0.12,SW+1.95,pz,5);}
      if(!k.model('scooter',{len:1.7,ry:Math.PI},fx+o*1.4,SW,-2.4)) bicycle(k,fx+o*1.4,SW,-2.4,0x1e4fd8);
      person(k,fx+o*rand(1.2,2.0),SW,rand(0.5,2.5),pick(CLOTH));
    } else {   // a shop below a house, its trade on the board; the goods match the sign (06b-shops.js)
      k.box(0.1,2.1,3.4,0x2a1e18,fx+o*0.05,SW+1.05,0); k.box(1.0,0.05,3.7,pick([0xb0b6ba,0x5a86a6,0xc0b8ac]),fx+o*0.55,SW+2.48,0,0,0,-0.18*o).as('cgirust');
      grp.userData.shop={fx,o,SW}; addSign(grp,'raniban',fx+o*0.07,SW+2.95,0,o);
      if(Math.random()<0.5) person(k,fx+o*rand(1.6,2.2),SW,rand(-2.4,2.4),pick(CLOTH));
    }
  } else if(key==='nagarjun'){   // Tin Dhara and the edge of the Nagarjun forest: no more houses, pines and broadleaf trees above a dry-stone wall
    grp.userData.open=true; const v=idx%8;
    if(v===4&&side>0){ grp.userData.once=['tindhara',1600];   // Tin Dhara: three stone spouts in the wall, people queuing with jerry cans and water pots (once a visit: it came round every eighth plot)
      stoneWall(k,fx,o); k.box(6,1.0,7.8,0xb4c474,0,0.5,0).as('grass'); for(let j=0;j<3;j++) pineAt(k,side*rand(0.5,2.6),1.0,rand(-3.3,3.3),rand(1,1.4));
      dhungeDhara(k,fx,o,SW,3); visitor(k,fx+o*2.2,SW,-2.4,0,'child'); person(k,fx+o*2.25,SW,-0.6,pick(CLOTH),{woman:true});
    } else if(v===2&&side<0){   // a chautari: a stone resting platform round a big pipal tree, people sitting in its shade
      stoneWall(k,fx,o); k.box(6,1.0,7.8,0xb4c474,0,0.5,0).as('grass');
      k.box(2.6,0.55,2.6,0x8a8174,fx+o*1.2,SW+0.27,0); k.box(2.7,0.08,2.7,0x9a9283,fx+o*1.2,SW+0.58,0);
      k.cyl(0.35,3.6,0x6a5440,fx+o*1.2,SW+2.3,0,7); for(const [dx,dy,dz,r] of [[0,5.0,0,2.1],[0.8,4.4,1.0,1.5],[-0.7,4.6,-1.1,1.6]]) k.leaf(r,0x3f7a34,fx+o*(1.2+dx),SW+dy,dz,7,1,0.75,1);
      for(const pz of [-0.9,0.8]) person(k,fx+o*1.9,SW+0.58,pz,pick(CLOTH),{h:1.2,ry:o>0?-Math.PI/2:Math.PI/2});
    } else{
      hillside(k,side,fx,o,randi(4,6));
      if(v===6) {k.box(0.5,0.7,0.5,0x8a8174,fx+o*0.5,SW+0.35,0); k.cone(0.3,0.5,0x8a8174,fx+o*0.5,SW+0.95,0,4,0,Math.PI/4,0); k.sph(0.08,0xd81b1b,fx+o*0.76,SW+0.8,0,5); for(let i=0;i<4;i++) k.sph(0.06,0xff8c00,fx+o*0.75,SW+0.72,rand(-.2,.2),5);}   // a little roadside shrine, red tika and marigolds
    }
    for(let j=randi(0,2);j>0;j--) miniMonkey(k,fx-o*0.25,1.0,rand(-3.2,3.2),o);   // the forest's rhesus monkeys sit along the wall
  } else if(key==='ring'){
    const stop=((idx===5||idx===13)&&side<0||idx===21&&side>0)&&ringStop(grp,k,fx,o,SW,put);   // a micro station now and then, mostly on the left (the way the traffic goes)
    if(stop){}
    else if(idx%2===0){ // billboard on poles
      for(const pz of [-1.8,1.8]) k.box(0.15,4.6,0.15,0x5a5a5a,fx+o*1.2,2.3,pz);
      addSign(grp,'ring',fx+o*1.25,4.6,0,o,true);
    } else if(idx%8===1) tyreStall(k,fx,o,SW);
    else if(!(idx%4===3&&k.model('chiya',{w:2.0,h:2.5,ry:o*Math.PI/2},fx+o*1.1,SW,0))){ // bamboo scaffolding & brick stacks
      for(let zz=-2.4;zz<=2.41;zz+=1.2) k.cyl(0.05,5,0xc8a060,fx+o*0.5,2.5,zz,5);
      for(let yy=1;yy<5;yy+=1.2) k.cyl(0.04,5.2,0xb89050,fx+o*0.5,yy,0,5,Math.PI/2,0,0);
    }
    if(!stop&&idx%3!==1){const bx=fx+o*1.75, bz=-2.2, n=randi(2,4); for(let r=0;r<n;r++) for(let c=0;c<3;c++) k.box(r%2?.9:.28,.2,r%2?.28:.9,[0xa85238,0x9a4630,0xb35c40][(r+c)%3],bx+(r%2?0:(c-1)*.3),SW+.1+r*.205,bz+(r%2?(c-1)*.3:0)); if(idx%2) k.cone(.75,.5,0xb5a78c,bx-o*.1,SW+.25,bz+1.5,9);}   // bricks and sand for the floor that will be built one day
    grp.userData.dust=true;
  }
  grp.userData.kit=k.parts; grp.userData.shades=k.parts.shades;   // merged with the slot's roof and tank into one mesh each time the slot is placed (configureSlot)
  if(gk.parts.length) grp.add(grp.userData.glow=gk.build(VC_GLOW));
  addSlotModels(grp); slotModels=null;
  personMaskP=0.12;
}

// Waving shopkeepers (animated arm), lent to shop slots as they recycle
const wavers=[];
for(let i=0;i<10;i++){
  let p; const g=new THREE.Group(); g.add(mkModel(k=>{p=person(k,0,0,0,pick(CLOTH),{topi:Math.random()<0.4,noArm:true,fig:i%3});}));
  // the waving arm: a sleeve in the shirt's colour and a hand, hinged at the right shoulder
  const arm=new THREE.Group(); arm.position.set(0.105*p.h,0.81*p.h,0); arm.add(mkModel(k=>{k.cyl(0.042,0.46,p.top,0,-0.21,0,6,0,0,0,0.8); k.sph(0.045,p.skin,0,-0.46,0,6);})); g.add(arm);
  g.visible=false; wavers.push({g,arm,slot:null,ph:rand(0,6)});
}
const NEON=new THREE.MeshBasicMaterial({vertexColors:true});   // neon tubes and bulbs at night; brightness set in 13-lighting.js
// Thamel's clubs share a few mirror balls and dancing couples, lent to a club slot as it is placed (like the wavers)
const DISCO=new THREE.MeshBasicMaterial({vertexColors:true}), clubs=[];
function clubKit(){
  if(clubs.length||!MODELS.discoball||!MODELS[crowdId()]||!MODELS[crowdId()].bones) return clubs.length>0;
  for(let i=0;i<2;i++){const ball=new THREE.Mesh(fitModel(MODELS.discoball.geo,{w:0.44}),DISCO), ds=[];
    const p=movingPerson(PARTY_LOOKS[i*2%PARTY_LOOKS.length],'rumba'); if(p) ds.push(p);   // one dancer to motion capture (15k triangles); the partner is a low-poly figure
    clubs.push({ball,ds,slot:null,ph:rand(0,6)});}
  return true;
}
/* Every shop sign on the street, as instances of one unit quad in three lighting classes, each instance pointing at
   its sign's patch of SIGN_ATLAS (iUv = u0, v0, du, dv). The Mesh made by addSign() stays as the sign's place and
   choice (its material is the key into SIGN_RECT / SIGN_CLASS); it is never drawn itself. */
function atlasMat(opts){const m=new THREE.MeshLambertMaterial(Object.assign({map:SIGN_ATLAS},opts));
  m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec4 iUv;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_UV\n  vUv = iUv.xy + uv * iUv.zw;\n#endif');}; return m;}
const SIGN_INST={}, SIGN_MAX=SLOTS_PER_SIDE*2*7;
for(const cls of ['day','neon','off']){
  const mat=cls==='off'?atlasMat({color:new THREE.Color().setScalar(0.55)}):atlasMat({emissive:0xffffff,emissiveMap:SIGN_ATLAS,emissiveIntensity:0});
  if(cls==='day') signMats.push(mat); else if(cls==='neon') NEON_SIGN_MATS.push(mat);
  const geo=new THREE.PlaneGeometry(1,1), iUv=new THREE.InstancedBufferAttribute(new Float32Array(SIGN_MAX*4),4); iUv.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iUv',iUv);
  const im=new THREE.InstancedMesh(geo,mat,SIGN_MAX); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled=false; im.count=0; world.add(im);
  SIGN_INST[cls]={im,iUv,n:0};
}
/** Writes every board on the street into its class's instances. Called each frame after the slots have moved. */
function updateSignInstances(){
  for(const c in SIGN_INST) SIGN_INST[c].n=0;
  for(const s of slots){const gx=s.g.position.x, gz=s.g.position.z; if(gz>12) continue;
    for(const q of s.signs){const I=SIGN_INST[SIGN_CLASS.get(q.m)], r=SIGN_RECT.get(q.m); if(!I||!r||I.n>=SIGN_MAX) continue;
      const M=I.im.instanceMatrix.array, m=I.n*16, c=Math.cos(q.ry), n=Math.sin(q.ry);   // a turn about y, scaled to the board's size
      M[m]=c*q.w;M[m+1]=0;M[m+2]=-n*q.w;M[m+3]=0; M[m+4]=0;M[m+5]=q.h;M[m+6]=0;M[m+7]=0; M[m+8]=n;M[m+9]=0;M[m+10]=c;M[m+11]=0; M[m+12]=q.x+gx;M[m+13]=q.y;M[m+14]=q.z+gz;M[m+15]=1;
      I.iUv.array.set(r,I.n*4); I.n++;}}
  for(const c in SIGN_INST){const I=SIGN_INST[c]; I.im.count=I.n; I.im.visible=I.n>0; if(I.n){const M=I.im.instanceMatrix; M.updateRange.count=I.n*16; M.needsUpdate=true; I.iUv.updateRange.count=I.n*4; I.iUv.needsUpdate=true;}}
}
/* Butter lamps on the shop counters after dark: every lamp on the street is one instance of a wax stub and one of a
   flame (two draw calls in all, was two per shop). 13-lighting.js decides which slots have them lit (candle.on). */
const CANDLES=(()=>{const wk=new Kit(), fk=new Kit(); wk.cyl(0.05,0.16,0xf5f0e0,0,0,0,6); fk.sph(0.06,0xffc040,0,0.14,0,5,1,1.8,1);
  const N=SLOTS_PER_SIDE*2*2, mk=(geo,mat)=>{const m=new THREE.InstancedMesh(geo,mat,N); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled=false; m.count=0; m.visible=false; world.add(m); return m;};
  return {wax:mk(mergeParts(wk.parts),VC), flame:mk(mergeParts(fk.parts),VC_GLOW)};})();
const _candleM=new THREE.Matrix4(), _candleT=new THREE.Matrix4();
function updateCandles(){let n=0;
  for(const s of slots){const c=s.candle; if(!c.on) continue; s.g.updateMatrix();
    for(const z of c.z){_candleM.multiplyMatrices(s.g.matrix,_candleT.makeTranslation(c.x,1.33,z)); CANDLES.wax.setMatrixAt(n,_candleM); CANDLES.flame.setMatrixAt(n,_candleM); n++;}}
  for(const m of [CANDLES.wax,CANDLES.flame]){m.count=n; m.visible=n>0; if(n) m.instanceMatrix.needsUpdate=true;}
}
const slots=[]; const nextSlotD=[0,0];
function makeSlot(side,index){
  const g=new THREE.Group(); world.add(g);
  const vc=new THREE.Mesh(new THREE.BufferGeometry(),HOUSE_MAT); g.add(vc);   // the houses, the shop and its goods, the people, the tank: one draw call (05b-houses.js)
  const glow=new THREE.Mesh(new THREE.BufferGeometry(),NEON); glow.visible=false; g.add(glow);   // night Thamel's neon, only when there is some
  const fx=-side*3,o=-side;
  const candle={on:false,x:fx+o*0.3,z:[rand(-1.8,1.8),rand(-1.8,1.8)]};   // two butter lamps on the counter, drawn by CANDLES
  const zg=ZONES.map(()=>null);   // zone decor is built on demand, see ensureDecor()
  return {g,side,index,vc,glow,candle,zg,signs:[],d:0,len:6,c:3,plots:null,zone:0,emit:null,waver:null,grillAt:new THREE.Vector3()};   // c: from the slot's near end to the middle of its shop
}
/** Builds (once) the decor a slot shows in zone zi. */
function ensureDecor(s,zi){if(s.zg[zi]&&!s.zg[zi].userData.stale)return s.zg[zi]; if(s.zg[zi]) s.g.remove(s.zg[zi]); /* stale: built before the models arrived */const grp=new THREE.Group();buildDecor(zi,grp,s.side,s.index);grp.visible=false;s.g.add(grp);s.zg[zi]=grp;return grp;}
/* A bank on Putalisadak (the owner's request, 14 Dec 2026): a CC BY model of a stone-columned bank, its own name and
   flag painted out and a plain "बैंक · BANK" board drawn in with the game's sign font. It stands set back on the left
   side, once per lap, and the shop slots in front of it are cleared. */
const BANK={g:null,d:-1e9,side:-1,w:24,at:240};
function bankSpan(d){if(TOUR[stageAt(d)].id!=='putali')return null; const d0=stageStartD(d)+BANK.at; return [d0,d0+BANK.w];}
function bankModel(){
  if(BANK.g||!MODELS.bank||!MODELS.bank.mat.map) return BANK.g;
  const img=MODELS.bank.mat.map.image, tex=canvasTex(img.width,img.height,(g,W,H)=>{g.drawImage(img,0,0,W,H);
    // the board sits at 20–82 % across, 76–82 % down; the model shows this part of the picture upside down
    const x0=W*0.2,x1=W*0.824,y0=W*0.758,y1=W*0.82; g.save(); g.translate(0,y0+y1); g.scale(1,-1);
    let fs=Math.round((y1-y0)*0.86); const font=s=>`800 ${s}px "Baloo 2","Kohinoor Devanagari",sans-serif`; g.font=font(fs);
    while(g.measureText('बैंक · BANK').width>(x1-x0)*0.9&&fs>8){fs-=1;g.font=font(fs);}
    g.fillStyle='#f3ead2'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('बैंक · BANK',(x0+x1)/2,(y0+y1)/2+fs*0.08); g.restore();});
  tex.flipY=false; if(LINEAR) tex.encoding=THREE.sRGBEncoding;
  const geo=modelGeo('bank',{ry:-BANK.side*Math.PI/2,len:BANK.w}); geo.computeBoundingBox();
  const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:tex}));
  BANK.depth=geo.boundingBox.max.x-geo.boundingBox.min.x;
  const k=new Kit(); k.box(BANK.depth+1.2,0.25,BANK.w+1.5,0xcfc6b6,0,0.125,0);   // its paved forecourt, level with the pavement
  BANK.g=new THREE.Group(); BANK.g.add(m,k.build(VC)); BANK.g.visible=false; world.add(BANK.g); return BANK.g;
}
/* The big pieces of Raniban's street (school, micro stand, nursery...) come round with their slot every 170 m or less.
   Shown every time they made the road look like a loop, so each is shown once in so many metres (userData.once: [name, m])
   and an ordinary house stands there the other times. */
const ONCE={};
function onceUsed(s,zi,d){
  const q=s.zg[zi]&&s.zg[zi].userData.once; if(!q) return false; const [id,far]=q, with_=id==='bay'&&d-ONCE.micro<24;   // the bus waits in the bay just past the stand it belongs to
  if(ONCE[id]!==undefined&&d-ONCE[id]<far||id==='bay'&&!with_||!with_&&Math.abs(d-ONCE.any)<52||landmarkGap(s.side,d).R<38) return true;   // never two close together, nor in front of a landmark
  ONCE[id]=ONCE.any=d; return false;}
function configureSlot(s,d){
  s.d=d; planSlot(s,d); let z=zoneAt(d+s.len/2);
  const empty=!!s.lm||s.tight;   // a landmark's own stretch of the street, or a sliver of a slot: no shop, no people
  if(!empty) ensureDecor(s,z); const used=!empty&&onceUsed(s,z,d);
  if(!empty&&!used&&ZONES[z].key==='raniban'&&busBaySlot(s.side,s.index)&&MODELS.cbus){s.len=BUS_BAY; s.c=BUS_BAY/2; z=zoneAt(d+s.len/2);}   // room for the bus at the micro stand
  const key=ZONES[z].key; s.zone=z;
  if(!empty) ensureDecor(s,z);
  for(let i=0;i<s.zg.length;i++) if(s.zg[i]) s.zg[i].visible=i===z&&!empty&&!used;
  const ud=empty||used?{kit:[]}:s.zg[z].userData;
  if(ud.sign) ud.sign.material=pick(SIGN_MATS[ud.signSet]);
  // Thamel at night (the tour's last stage): many shops are shuttered, the rest are bars, dohori, sekuwa and momo
  let nk=null, neon=0;
  if(key==='thamel'&&ud.shop&&ud.sign&&TOUR[stageAt(d)].id==='thamel'){
    const r=Math.random();
    if(r<0.4) nk='shut';
    else{let want=r<0.62?'bar':r<0.72?'dohori':r<0.8?'club':r<0.9?'grill':'food'; if(want==='club'&&!(MODELS.dancefloor&&clubKit()&&clubs.some(c=>!c.slot))) want='bar';
      const m=pick(SIGN_MATS.thamelNight.filter(x=>SIGN_KIND.get(x)===want));
      ud.sign.material=m; nk=want; neon=NEON_COL.get(m);}
  }
  const bandh=key==='newroad'&&TOUR[stageAt(d)].id==='bandh';
  if(bandh&&ud.shop&&ud.sign){nk='shut'; ud.sign.material=SIGN_OFF.get(ud.sign.material);}   // a bandh: every shutter down
  else if(nk==='shut') ud.sign.material=SIGN_OFF.get(pick(SIGN_MATS.thamel.filter(x=>SIGN_KIND.get(x)!=='food'&&SIGN_KIND.get(x)!=='grill')));   // a day shop, closed, its sign unlit
  s.nk=nk;
  const sid=streetOf(d+s.len/2);
  let showB=s.lm?false:key==='boudha'?s.side<0:key==='ring'?Math.random()<0.8:key==='raniban'?!ud.open:!!STREET[sid]||!!SQUARES[sid];   // the right side of the kora is open to the stupa (13-lighting.js)
  const bs=key==='newroad'&&s.side===BANK.side&&bankSpan(s.d+s.len/2), atBank=bs&&s.d<bs[1]&&s.d+s.len>bs[0]&&bankModel();
  if(atBank){BANK.d=bs[0]; showB=false; if(s.zg[z]) s.zg[z].visible=false; nk='shut';}   // cleared for the bank: no building, no shop
  const k=new Kit(), done=atBank||empty?[]:[bandh&&ud.vendor?ud.quiet||(ud.quiet=partsGeometry(ud.kit.filter((p,i)=>i<ud.vendor[0]||i>=ud.vendor[1]))):ud.whole||(ud.whole=partsGeometry(ud.kit))];   // the place's own things never change, so they are joined up once
  if(ud.glow) ud.glow.visible=!bandh&&!atBank;
  const gk=new Kit();
  if(ud.shop&&!atBank) k.shade(ud.shop.fx+ud.shop.o*.5,ud.shop.SW,0,2.3,5);   // the dark foot of the shop front
  if(ud.shop&&!atBank) shopGoods(k,nk||(ud.shop.kinds?pick(ud.shop.kinds):SIGN_KIND.get(ud.sign.material)),ud.shop,nk?gk:null,neon);
  s.signs=buildHouses(s,k,showB?sid:'',!!ud.shop&&!atBank);
  herdFree(s); if(showB&&!empty){streetLife(s,k,sid); herdPlace(s,k);}
  if(!atBank&&s.lm!==ROOFED) streetCables(s,k,sid,!!s.lm);
  if(ud.sign&&!atBank){const q=ud.sign, p=q.geometry.parameters; s.signs.push({m:q.material,w:p.width,h:p.height,x:q.position.x,y:q.position.y,z:q.position.z,ry:q.rotation.y});}
  s.shades=k.parts.shades.concat(atBank||empty||!ud.shades?[]:ud.shades);
  s.vc.geometry.dispose(); s.vc.geometry=slotGeometry(done.filter(g=>g.index&&g.index.count),k.parts); s.vc.visible=s.vc.geometry.index.count>0;
  s.glow.geometry.dispose(); s.glow.geometry=gk.parts.length?mergeParts(gk.parts):new THREE.BufferGeometry(); s.glow.visible=gk.parts.length>0;
  if(empty||atBank) s.nk='shut';   // nothing here to stand a butter lamp on
  s.emit=bandh||atBank?null:ud.emit||null; s.dust=!!ud.dust&&!atBank;
  if(nk==='grill'){const sh=ud.shop; s.emit=s.grillAt.set(sh.fx+sh.o*0.75,sh.SW+1.2,0.6);}   // charcoal smoke off the sekuwa
  if(s.club){const c=s.club; s.g.remove(c.ball); for(const p of c.ds) s.g.remove(p); c.slot=null; s.club=null;}
  if(nk==='club'){const c=clubs.find(x=>!x.slot), sh=ud.shop, X=v=>sh.fx+sh.o*v;
    c.slot=s; s.club=c; c.ball.position.set(X(1.15),sh.SW+1.86,0); s.g.add(c.ball);
    c.ds.forEach(p=>{p.position.set(X(0.95),sh.SW,-0.35); p.rotation.y=-sh.o*Math.PI/2+0.6*sh.o; s.g.add(p);});}
  // waving shopkeeper
  if(s.waver){s.waver.g.visible=false;s.waver.slot=null;s.g.remove(s.waver.g);s.waver=null;}
  if((key==='thamel'||key==='asan'||key==='newroad')&&nk!=='shut'&&nk!=='bar'&&nk!=='dohori'&&!empty&&!atBank&&Math.random()<0.35){
    const w=wavers.find(x=>!x.slot);
    if(w){w.slot=s;s.waver=w;s.g.add(w.g);w.g.visible=true;const o=-s.side;w.g.position.set(-s.side*3+o*0.45,0.25,rand(-1.2,1.2));w.g.rotation.y=-o*Math.PI/2;}
  }
}
for(const side of [-1,1]) for(let i=0;i<SLOTS_PER_SIDE;i++) slots.push(makeSlot(side,i));
// Background builder: zone by zone, a few slots per frame, so start-up never freezes the page.
let decorZ=0, decorI=0;
function buildDecorStep(budgetMs){const t0=performance.now();
  while(decorZ<ZONES.length){ensureDecor(slots[decorI],decorZ);if(++decorI>=slots.length){decorI=0;decorZ++;}if(performance.now()-t0>budgetMs)break;}
  return decorZ>=ZONES.length;}

// Overheads: prayer flags / tangled wires / Tihar marigold garlands
// Prayer flags across the street: square cotton flags in the fixed order blue, white, red, green, yellow, sun-faded,
// each hanging a little differently. One draw call per string, with the cord.
const LUNGTA=[0x3f6db5,0xf0ece2,0xc23a30,0x2f8f55,0xe3bd3a];
function prayerFlagGeo(p0,p1,n,sag,size){
  const pts=catPts(p0,p1,sag,n+1),pos=[],uv=[],col=[],nor=[],idx=[],c=new THREE.Color();
  const quad=(a,b,cc,d,ua,col3)=>{const o=pos.length/3; for(const [v,u] of [[a,ua[0]],[b,ua[1]],[cc,ua[2]],[d,ua[3]]]){pos.push(v.x,v.y,v.z);uv.push(u[0],u[1]);col.push(col3.r,col3.g,col3.b);nor.push(0,0,1);} idx.push(o,o+1,o+2,o,o+2,o+3);};
  for(let i=1;i<=n;i++){
    const a=pts[i].clone(),dir=new THREE.Vector3().subVectors(pts[i+1],pts[i-1]).normalize(),w=size*0.9,h=size*rand(1.0,1.12);
    const l=a.clone().addScaledVector(dir,-w/2), r=a.clone().addScaledVector(dir,w/2), sw=new THREE.Vector3(0,0,rand(-.12,.12)*size), sk=rand(-.08,.08)*size;
    c.set(LUNGTA[(i-1)%5]).multiplyScalar(rand(0.86,1.0));
    quad(l,r,r.clone().add(new THREE.Vector3(sk,-h,0)).add(sw),l.clone().add(new THREE.Vector3(sk,-h,0)).add(sw),[[0,1],[1,1],[1,0],[0,0]],c);
  }
  c.set(0xe8e0d0);   // the cord: thin ribbons on the white top strip of the print
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],t=new THREE.Vector3(0,0.025,0);quad(a.clone().add(t),b.clone().add(t),b.clone().sub(t),a.clone().sub(t),[[0.5,0.99],[0.5,0.99],[0.5,0.98],[0.5,0.98]],c);}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); return g;
}
const LUNGTA_MAT=new THREE.MeshLambertMaterial({map:flagTex,vertexColors:true,side:THREE.DoubleSide,alphaTest:0.5,emissive:0x2a2a2a,emissiveMap:flagTex});   // thin cotton: lit from behind, it glows
const FLAG_GEOS=[0,1,2].map(()=>prayerFlagGeo(new THREE.Vector3(-6.1,0,0),new THREE.Vector3(6.1,rand(-.4,.4),rand(-2.5,2.5)),17,rand(0.8,1.3),0.42));
const MARI_GEOS=[0,1].map(()=>{const k=new Kit();for(let j=0;j<2;j++)flagStringParts(k,new THREE.Vector3(-6.1,j*0.4,0),new THREE.Vector3(6.1,j*0.4,rand(-1.5,1.5)),34,rand(0.9,1.4),0.2,true,[0xff8c00,0xffc107,0xff6f00],true);return mergeParts(k.parts);});
const WIRE_GEOS=[0,1,2].map(()=>{const k=new Kit();const n=randi(3,4);for(let i=0;i<n;i++)cableParts(k,new THREE.Vector3(-6.1,rand(-.6,.6),rand(-2,2)),new THREE.Vector3(6.1,rand(-.6,.6),rand(-2,2)),rand(0.4,1.4),0.019,0x1d1d20);return mergeParts(k.parts);});
const overheads=[]; let nextOverD=0;
for(let i=0;i<9;i++){const g=new THREE.Group();world.add(g);const fg=pick(FLAG_GEOS);
  const fl=new THREE.Mesh(fg,LUNGTA_MAT),wires=new THREE.Mesh(pick(WIRE_GEOS),VC);g.add(fl,wires);overheads.push({g,fl,wires,flagGeo:fg,d:0,phase:rand(0,6)});}
// Prayer flags belong to the Buddhist and backpacker places: Thamel (morning and night), Swayambhu and Boudha. Everywhere
// else the street is strung with bare electric and phone wires, as Kathmandu's streets are.
const FLAG_PLACES=new Set(['start','thamel','swayambhu','boudha','raniban']);   // Raniban: the gumbas' flags, strung between houses and trees
// No wires strung over the ghats, the Durbar squares, New Road's wide avenue, Boudha's kora or the forest edge (owner's
// realism decision, 14 Dec 2026): the cables there run along the buildings, not across the way.
const NO_WIRES=new Set(['pashupati','basantapur','patan','newroad','boudha','nagarjun']);
function flagPlace(d){return FLAG_PLACES.has(TOUR[stageAt(d)].id);}
function placeOverhead(o,d){
  o.d=d; const key=ZONES[zoneAt(d)].key, tihar=fest&&fest.type==='tihar', fp=flagPlace(d);
  o.fl.geometry=tihar?pick(MARI_GEOS):o.flagGeo; o.fl.material=tihar?FLAG_MAT:LUNGTA_MAT;   // marigold garlands are plain vertex colour
  if(quarterAt(d)){o.fl.visible=!!tihar; o.wires.visible=false; o.g.position.y=6.9; return;}   // a quarter is dressed in its own way (06f-quarters.js)
  const flagP=key==='thamel'?0.75:key==='raniban'?0.4:key==='nagarjun'?0.5:key==='ring'?0.1:1, wireP=key==='thamel'||key==='raniban'||key==='ring'?0.45:key==='nagarjun'?0:0.3;   // most of the tangle runs along the kerb (streetCables)
  o.fl.visible=tihar||(fp&&(fest&&fest.type==='losar'||Math.random()<flagP));   // at Losar every string of flags is up; Tihar marigold garlands go up everywhere
  o.wires.visible=!NO_WIRES.has(key)&&Math.random()<(fp?wireP:.6);
  o.g.position.y=rand(5.6,6.9); o.g.rotation.y=rand(-0.12,0.12);
}
function resetTrack(){
  for(const q in ONCE) delete ONCE[q];
  BANK.d=-1e9;
  tiles.forEach((t,i)=>placeTile(t,dist-TILE_LEN+i*TILE_LEN));
  nextSlotD[0]=nextSlotD[1]=dist-14;
  for(const s of slots){const si=s.side<0?0:1;configureSlot(s,nextSlotD[si]);nextSlotD[si]+=s.len;}
  nextOverD=dist+8; for(const o of overheads){placeOverhead(o,nextOverD);nextOverD+=rand(16,26);}
}
function updateTrack(t){
  for(const tl of tiles){if(tl.d+TILE_LEN<dist-12)placeTile(tl,tl.d+N_TILES*TILE_LEN);tl.g.position.z=-(tl.d+TILE_LEN/2-dist);}
  if(BANK.g){const z=BANK.d+BANK.w/2-dist; BANK.g.visible=z>-30&&z<230; if(BANK.g.visible) BANK.g.position.set(BANK.side*(6.6+BANK.depth/2),0,-z);}
  for(const s of slots){
    if(s.d+s.len<dist-14){const si=s.side<0?0:1;configureSlot(s,nextSlotD[si]);nextSlotD[si]+=s.len;}
    s.g.position.set(s.side*9,0,-(s.d+s.c-dist));
    if(s.waver){const w=s.waver,near=(s.d+s.c-dist)<26;w.arm.rotation.z=near?2.5+Math.sin(t*9+w.ph)*0.4:0.1;}
    if(s.cows) herdMove(s,t);
    if(s.club){const c=s.club, near=(s.d-dist)<40; c.ball.rotation.y=t*1.3;   // dancers (15k triangles each) only when you are close enough to see them
      for(let j=0;j<c.ds.length;j++){const p=c.ds[j]; p.visible=near; if(near) p.userData.play(t/2.37+c.ph+j*0.37);}}
  }
  updateSights(); updateQuarters(); updateSignInstances(); updateCandles();
  for(const o of overheads){if(o.d<dist-10){placeOverhead(o,nextOverD);nextOverD+=rand(16,26);}o.g.position.z=-(o.d-dist);o.fl.rotation.x=Math.sin(t*1.7+o.phase)*0.14;}
}
