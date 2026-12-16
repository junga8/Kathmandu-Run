// Kathmandu Dash: Momo Run — runner. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   7. RUNNERS — the runners, their wardrobes, extras
   ===================================================================== */
const RUNNERS={
  majid:{name:'Pablo',model:'majid'},   // shown as Pablo since 15 Dec 2026 (owner's call); the id stays 'majid' so saves keep working
  hero:{name:'Rajesh Dai',model:'raju'},   // the old Raju model, which also dresses the street people
  biralo:{name:'Biralo Didi',model:'biralo'},
  shila:{name:'Shila',model:'shila'},
  lama:{name:'Lama Dai',model:'lama'},   // the warrior monk, back on the owner's request (14 Dec 2026), exactly as its maker dressed him
  guddu:{name:'Guddu',model:'guddu',ride:true},
  baloon:{name:'Baloon',model:'baloon'},   // riteshregmi06's scan "Balen", in as Baloon on the owner's explicit call (15 Dec 2026): he runs with his hands held in namaste   // the momo-delivery boy on his scooter (owner's pick, 15 Dec 2026): he rides, he doesn't run (see buildRider)
};
const LOCAL_RUNNERS=window.KD_LOCAL||{};   // runners that exist only on this computer (see js/boot.js); empty on the public site
for(const id in LOCAL_RUNNERS) RUNNERS[id]={name:LOCAL_RUNNERS[id].name,model:id};
const FIRST_RUNNER='majid';   // new players, and saves whose runner was removed
/** The skinned model a runner is built from. (Aarav, Maya, Kanchha, Zombie and Raju were removed at the owner's request; old saves become Majid. Dorje Lama, removed on 13 Dec, came back as Lama Dai on 14 Dec 2026.) */
const RIG_OF=id=>(RUNNERS[id]&&RUNNERS[id].model)||null;
const EXTRAS={pet:{name:'Puffy',icon:'',price:0},selfie:{name:'Selfie Stick',icon:'',price:250}};
const LOOKS={
  aarav:{
    classic:{top:0xefe6cf,vest:0x2b2d42,legs:0xe8dfc6,shoes:0x3a2a20,sash:0xe8202a,hat:'topi'},
    dashain:{top:0x1e88e5,vest:0xd4a72c,legs:0x23305e,shoes:0xf2f2f2,sash:0xffd400,hat:'topi',tika:true},
    school:{top:0xf4f4f4,legs:0x4a5a7a,shoes:0x111111,tie:0x1d2a5a,hat:'topi',socks:0xf4f4f4},
    trekker:{top:0xff7a00,vest:0xff8f1a,legs:0x2b2d42,shoes:0x6b4220,hat:'beanie',beanie:0xd32f2f,pack:0x37474f},
  },
  maya:{
    classic:{top:0xc2185b,shawl:0xffd400,legs:0xf2e6d0,shoes:0x7a1f1f,ribbon:0xe8202a,flower:true},
    dashain:{top:0xe8202a,shawl:0xd4a72c,legs:0xffe0b2,shoes:0xd4a72c,ribbon:0xffd400,tika:true},
    school:{top:0xf4f4f4,skirt:0x23305e,legs:0xf4f4f4,shoes:0x111111,ribbon:0x23305e,tie:0x23305e},
    trekker:{top:0x00a0b0,legs:0x37474f,shoes:0x6b4220,hat:'beanie',beanie:0x7b1fa2,pack:0xff7043,ribbon:0x7b1fa2},
  },
};
/** How each runner runs. cad: steps per metre (×), hip: stride, knee: heel kick, arm: arm swing, fwd: arms held forward,
 *  elbow: elbow bend, out: arms away from the body, lean: forward lean (−) or chest up (+), bob: bounce, twist: shoulder
 *  turn, float: hover off the ground. The run cycle in poseRunner (17-flow.js) reads these. */
const RUN_STYLE={
  majid: {cad:1.2, hip:0.7, knee:1.25,arm:0.95,fwd:0.15,elbow:1.0, out:0.12,lean:-0.12,bob:0.11,twist:0.26,float:0},   // a boy late for school: quick short steps, leaning in, bouncing, elbows flapping
  hero:  {cad:1.06,hip:1.0, knee:1.75,arm:1.15,fwd:0.1, elbow:1.5, out:0.04,lean:0.07, bob:0.08,twist:0.17,float:0},   // film hero: chest up, high knees, fists pumping
  biralo:{cad:0.82,hip:1.2, knee:1.15,arm:0.5, fwd:-0.1,elbow:0.55,out:0.16,lean:-0.16,bob:0.035,twist:0.22,float:0},  // a cat's prowl: long low strides, loose arms
  lama:  {cad:1.14,hip:1.08,knee:1.85,arm:0.9, fwd:0.25,elbow:1.75,out:0,   lean:-0.22,bob:0.05,twist:0.06,float:0},   // a kung-fu sprint: low, fists tight at the chest
  shila: {cad:1.12,hip:0.95,knee:1.5, arm:0.95,fwd:0.2, elbow:1.35,out:0.08,lean:-0.06,bob:0.1, twist:0.2, float:0},   // light and springy: free legs, high heels behind, elbows tucked
  guddu: {cad:1.5, hip:0,   knee:0,   arm:0,   fwd:0,   elbow:0,   out:0,   lean:0,    bob:0.014,twist:0,  float:0},   // on his scooter: no legs to swing, the bob is the road's bumps
  baloon:{cad:1.0, hip:0.9, knee:1.3, arm:0,   fwd:0,   elbow:0,   out:0,   lean:-0.04,bob:0.08, twist:0.1, float:0},   // a steady jog; his arms stay in namaste (the scan's hands are one piece), so the arm values move nothing
};
// every runner's outfits come from one table, the wardrobe (js/core/wardrobe.js); aarav and maya above are the hand-built stand-in
const WARDROBE=KDCore.WARDROBE;
for(const id in WARDROBE){LOOKS[id]={}; for(const o in WARDROBE[id]) LOOKS[id][o]=WARDROBE[id][o].look;}
if(!RUNNERS[SAVE.runner]) SAVE.runner=FIRST_RUNNER;
const rigReady=id=>{const m=RIG_OF(id);return !!(m&&MODELS[m]&&(MODELS[m].bones||RUNNERS[id].ride));};   // a rider's model has no skeleton
const rigLater=m=>(window.KD_LATE_IDS||[]).includes(m)&&!lateModelsDone;   // arriving with the second wave
const rigFetching={};
/** A runner whose model failed to load (or was too slow) stays on the runner screen under their own name; picking them tries again. */
function fetchRig(id){
  const m=RIG_OF(id); if(rigReady(id)||rigFetching[m]||rigLater(m)||!window.KD_LOAD_MODEL) return;
  rigFetching[m]=true;
  window.KD_LOAD_MODEL(m).then(()=>{rigFetching[m]=false; const d=window.KD_MODEL_DATA[m]; if(!d) return; delete window.KD_MODEL_DATA[m];
    registerModels({[m]:d}); if(rigReady(id)&&SAVE.runner===id&&R.who!==id) rebuildRunner();});
}
const topiMat=new THREE.MeshLambertMaterial({map:topiTex});
const omMat=new THREE.MeshLambertMaterial({map:omTex});
const player=new THREE.Group(); scene.add(player);
let R=null;   // current runner rig
const stdCache={};
// every runner part is merged per bone into these two vertex-coloured materials (≈18 draw calls instead of ≈100)
const RUNNER_MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.7,metalness:0});
const RUNNER_MAT_DS=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.75,metalness:0,side:THREE.DoubleSide});
// glowing outline for Dal Bhat Power: the same meshes drawn inside-out, pushed out along their normals
const OUTLINE_MAT=new THREE.MeshBasicMaterial({color:0xffd23a,side:THREE.BackSide,transparent:true,opacity:0.9,depthWrite:false});
OUTLINE_MAT.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  transformed += normal * 0.028;');};
function std(c,r=0.75,o){const k=c+'|'+r+'|'+(o?Object.entries(o).join(','):'');return stdCache[k]||(stdCache[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:0},o||{})));}
const LG=pts=>new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),20);
const RG={ // lathe-turned body & clothing shapes
  torsoA:LG([[0.001,0],[0.15,0],[0.162,0.08],[0.158,0.2],[0.17,0.31],[0.194,0.41],[0.188,0.47],[0.12,0.515],[0.05,0.53],[0.001,0.53]]),
  torsoM:LG([[0.001,0],[0.148,0],[0.152,0.08],[0.136,0.2],[0.155,0.31],[0.176,0.41],[0.17,0.47],[0.108,0.51],[0.048,0.525],[0.001,0.525]]),
  dauraTail:LG([[0.235,-0.3],[0.21,-0.15],[0.172,0.02]]),
  kurtaSkirt:LG([[0.27,-0.42],[0.24,-0.26],[0.19,-0.1],[0.152,0.04]]),
  schoolSkirt:LG([[0.26,-0.26],[0.21,-0.12],[0.155,0.02]]),
  vest:LG([[0.176,0.17],[0.176,0.3],[0.198,0.41],[0.193,0.47],[0.128,0.505]]),
  shawlU:new THREE.TorusGeometry(0.15,0.035,6,16,Math.PI),
};
function buildRunner(kind,outfit){
  const L=LOOKS[kind][outfit]||LOOKS[kind].classic, girl=kind==='maya', school=outfit==='school';
  const root=new THREE.Group(), body=new THREE.Group(); root.add(body);
  const DS={side:THREE.DoubleSide};
  const skin=std(girl?0xc98d62:0xc68a5a,0.55), hairM=std(0x1b130e,0.5), top=std(L.top,0.8,DS);
  const bones=new Map();   // parent group → parts to merge
  const P_=(g,mat,sx,sy,sz,x,y,z,parent,rx,ry,rz)=>{
    parent=parent||body;
    if(mat.map){const m=new THREE.Mesh(g,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);if(rx||ry||rz)m.rotation.set(rx||0,ry||0,rz||0);parent.add(m);return m;}
    _e.set(rx||0,ry||0,rz||0);_q.setFromEuler(_e);
    const mx=new THREE.Matrix4().compose(_v.set(x,y,z),_q,_s.set(sx,sy,sz));
    let b=bones.get(parent); if(!b){b={s:[],d:[]};bones.set(parent,b);}
    (mat.side===THREE.DoubleSide?b.d:b.s).push({g,c:mat.color.getHex(),m:mx});
    return null;
  };
  const SP=gSph(16),SP8=gSph(10);
  // legs: hip → thigh → knee → shin → ankle → shoe
  const legs=[], pants=std(L.legs,0.85), baggy=!girl&&outfit==='classic';
  for(const s of [-1,1]){
    const hip=new THREE.Group(); hip.position.set(s*0.092,0.8,0); body.add(hip);
    P_(gCyl(1,0.78,12),pants,baggy?0.088:0.074,0.38,baggy?0.088:0.074,0,-0.19,0,hip);
    const knee=new THREE.Group(); knee.position.y=-0.38; hip.add(knee);
    P_(SP8,pants,0.062,0.062,0.062,0,0,0,knee);
    P_(gCyl(1,0.72,12),std(L.socks||L.legs,0.85),0.062,0.34,0.062,0,-0.17,0,knee);
    const ankle=new THREE.Group(); ankle.position.y=-0.34; knee.add(ankle);
    P_(SP,std(L.shoes,0.45),0.062,0.05,0.125,0,-0.015,-0.04,ankle);
    P_(G_BOX,std(0x2a2420,0.9),0.11,0.022,0.24,0,-0.058,-0.035,ankle);
    legs.push({hip,knee,ankle});
  }
  P_(SP,pants,0.16,0.1,0.115,0,0.8,0);
  // torso & clothing
  P_(girl?RG.torsoM:RG.torsoA,top,1,1,0.7,0,0.8,0);
  const gold=std(0xd4a72c,0.35,{metalness:0.5});
  if(girl){
    if(L.skirt) P_(RG.schoolSkirt,std(L.skirt,0.8,DS),1,1,0.78,0,0.84,0);
    else{P_(RG.kurtaSkirt,top,1,1,0.76,0,0.84,0); P_(gTor(1,0.05),gold,0.27,0.205,0.27,0,0.42,0,null,Math.PI/2,0,0);}
    P_(gTor(1,0.05),gold,0.1,0.075,0.1,0,1.31,-0.02,null,Math.PI/2+0.3,0,0);
  } else {
    P_(RG.dauraTail,top,1,1,0.76,0,0.82,0);
    if(L.vest){P_(RG.vest,std(L.vest,0.7,DS),1.03,1,0.74,0,0.8,0); P_(G_BOX,top,0.07,0.3,0.012,0,1.12,-0.138);
      for(let i=0;i<3;i++) P_(SP8,std(0xd4a72c,0.3,{metalness:0.6}),0.011,0.011,0.008,0.05,1.02+i*0.09,-0.142);}
    if(L.sash){const sm=std(L.sash,0.8);P_(gTor(1,0.18),sm,0.17,0.125,0.17,0,0.86,0,null,Math.PI/2,0,0);
      P_(SP8,sm,0.035,0.03,0.03,0.12,0.85,-0.09);P_(G_BOX,sm,0.04,0.16,0.012,0.13,0.76,-0.1,null,0,0,0.15);}
  }
  if(L.tie){const tm=std(L.tie,0.7);P_(G_BOX,tm,0.042,0.24,0.01,0,1.13,-0.13);P_(SP8,tm,0.022,0.018,0.012,0,1.26,-0.128);}
  if(L.pack){const pm=std(L.pack,0.8);P_(G_BOX,pm,0.28,0.36,0.13,0,1.06,0.175);P_(G_BOX,pm,0.22,0.12,0.06,0,0.95,0.255);
    for(const s of [-1,1]) P_(G_BOX,std(0x222222,0.8),0.03,0.32,0.02,s*0.1,1.12,-0.12);}
  let shawlTail=null;
  if(girl&&L.shawl){const sh=std(L.shawl,0.85,DS);
    P_(RG.shawlU,sh,1,1,1,0,1.27,-0.135,null,0.35,0,Math.PI);
    for(const s of [-1,1]) P_(G_BOX,sh,0.08,0.03,0.2,s*0.15,1.32,0,null,0,0,s*0.25);
    shawlTail=new THREE.Group(); shawlTail.position.set(0,1.28,0.12); body.add(shawlTail); P_(G_BOX,sh,0.3,0.55,0.02,0,-0.27,0,shawlTail);}
  // arms: shoulder → upper arm → elbow → forearm → hand with thumb
  const arms=[], fore=school?skin:top;
  for(const s of [-1,1]){
    const sh=new THREE.Group(); sh.position.set(s*0.2,1.27,0); body.add(sh);
    P_(SP8,top,0.062,0.062,0.062,0,0,0,sh); P_(gCyl(1,0.82,10),top,0.052,0.26,0.052,0,-0.13,0,sh);
    const el=new THREE.Group(); el.position.y=-0.26; sh.add(el);
    P_(SP8,fore,0.044,0.044,0.044,0,0,0,el); P_(gCyl(1,0.8,10),fore,0.043,0.22,0.043,0,-0.11,0,el);
    P_(SP8,skin,0.04,0.05,0.03,0,-0.255,-0.005,el); P_(SP8,skin,0.014,0.024,0.014,-s*0.03,-0.235,-0.02,el);
    arms.push({sh,el});
  }
  // neck & head with a proper face
  P_(gCyl(1,1.1,10),skin,0.05,0.1,0.05,0,1.36,0);
  if(girl) P_(gTor(1,0.16),std(0x1faa50,0.3),0.07,0.055,0.07,0,1.335,-0.01,null,Math.PI/2+0.35,0,0);
  const head=new THREE.Group(); head.position.y=1.4; body.add(head);
  P_(SP,skin,0.148,0.165,0.155,0,0.14,0,head);
  P_(SP,skin,0.11,0.085,0.11,0,0.07,-0.03,head);
  const W=std(0xffffff,0.3),IR=std(girl?0x3a2416:0x2a1a10,0.3),DK=std(0x1b130e,0.6);
  for(const s of [-1,1]){
    P_(SP8,W,0.027,0.02,0.012,s*0.055,0.15,-0.142,head);
    P_(SP8,IR,0.014,0.016,0.008,s*0.055,0.149,-0.152,head);
    P_(SP8,W,0.005,0.005,0.004,s*0.05,0.155,-0.159,head);
    P_(G_BOX,DK,girl?0.052:0.048,girl?0.01:0.007,0.01,s*0.056,0.166,-0.148,head,0,0,s*-0.08);
    P_(G_BOX,DK,0.05,0.011,0.01,s*0.058,0.192,-0.14,head,0,0,s*-0.12);
    P_(SP8,std(0xe0907e,0.7),0.024,0.014,0.008,s*0.088,0.1,-0.122,head);
    P_(SP8,skin,0.028,0.042,0.018,s*0.148,0.13,0.005,head);
    if(girl) P_(SP8,gold,0.012,0.012,0.012,s*0.15,0.085,0,head);
  }
  P_(SP8,skin,0.018,0.028,0.022,0,0.118,-0.158,head);
  P_(G_BOX,std(girl?0xb5565a:0x8a3a2a,0.5),0.045,girl?0.012:0.008,0.008,0,0.075,-0.146,head);
  if(L.tika) P_(G_BOX,std(0xd81b1b,0.6),0.022,0.035,0.006,0,0.2,-0.15,head);
  else if(girl) P_(SP8,std(0xd81b1b,0.4),0.008,0.008,0.004,0,0.192,-0.152,head);
  // hair
  P_(gHemi,hairM,0.168,0.15,0.172,0,0.17,0.012,head,0.42,0,0);
  P_(SP,hairM,0.158,0.085,0.165,0,0.26,0,head);
  P_(SP,hairM,0.15,0.15,0.13,0,0.13,0.045,head);
  let braid=null;
  if(girl){
    P_(gHemi,hairM,0.158,0.09,0.165,0.01,0.2,-0.01,head,-0.35,0,0.15);
    for(const s of [-1,1]) P_(SP8,hairM,0.045,0.13,0.06,s*0.135,0.06,0.04,head);
    braid=new THREE.Group(); braid.position.set(0,0.1,0.14); head.add(braid);
    for(let i=0;i<9;i++){const sd=i%2?1:-1;P_(SP8,hairM,0.042-i*0.0022,0.05,0.04-i*0.002,sd*0.012,-0.03-i*0.055,0.01+i*0.006,braid,0,0,sd*0.3);}
    const rib=std(L.ribbon||0xe8202a,0.6);
    P_(SP8,rib,0.022,0.022,0.022,0,-0.53,0.06,braid);
    for(const s of [-1,1]) P_(gCone(6),rib,0.03,0.07,0.015,s*0.04,-0.53,0.06,braid,0,0,s*Math.PI/2);
    if(L.flower) P_(SP8,std(0xff3b6b,0.6),0.04,0.04,0.025,0.13,0.25,0.04,head);
  } else if(!L.hat){ for(let i=0;i<3;i++) P_(gCone(5),hairM,0.03,0.08,0.03,-0.05+i*0.05,0.27,-0.1,head,-0.9,0,0); }
  let hat=null;
  if(L.hat==='topi'){hat=modelMesh('topi',{len:0.36});   // the real Dhaka topi model; a painted cylinder if it is missing
    if(hat){hat.userData.keep=true;hat.position.set(0,0.215,0.0);hat.rotation.x=0.14;head.add(hat);}
    else hat=P_(gCyl(0.84,1,20),topiMat,0.156,0.17,0.162,0,0.3,0.005,head,0.14,0,0);}
  else if(L.hat==='beanie'){const bm=std(L.beanie,0.95);hat=P_(gHemi,bm,0.163,0.15,0.17,0,0.17,0,head,0.12,0,0);
    P_(gTor(1,0.2),bm,0.16,0.165,0.16,0,0.17,0,head,Math.PI/2+0.12,0,0);P_(SP8,std(0xffffff,0.95),0.045,0.045,0.045,0,0.33,0.03,head);}
  if(L.hat==='topi'&&L.tika) P_(G_BOX,std(0x9ccc65,0.8),0.008,0.16,0.016,0.155,0.24,0.02,head,0,0,0.3);
  const mask=new THREE.Mesh(G_BOX,std(0xf4f4f4,0.9)); mask.scale.set(0.13,0.07,0.03); mask.position.set(0,0.085,-0.145); mask.visible=false; head.add(mask);
  let plate=null;
  if(!girl){plate=new THREE.Group();plate.position.set(-0.27,0.98,-0.06);body.add(plate);
    P_(gCyl(1,1,16),std(0xdfe3e8,0.3,{metalness:0.5}),0.15,0.018,0.15,0,0,0,plate,0,0,0.25);
    for(let i=0;i<4;i++)P_(SP8,std(0xf6ecd4,0.7),0.04,0.035,0.04,Math.cos(i*1.6)*0.065,0.04,Math.sin(i*1.6)*0.065,plate);}
  let selfie=null;
  if(SAVE.selfie&&L.selfie){selfie=new THREE.Group();arms[1].el.add(selfie);selfie.position.y=-0.25;
    P_(gCyl(1,1,8),std(0x222222,0.5),0.012,0.62,0.012,0,-0.31,0,selfie);P_(G_BOX,std(0x111111,0.4),0.09,0.16,0.012,0,-0.66,0,selfie);P_(G_BOX,std(0x6ec6ff,0.2),0.075,0.13,0.004,0,-0.66,-0.008,selfie);}
  const hulls=[];
  const addMerged=(parts,mat,parent)=>{const m=new THREE.Mesh(mergeParts(parts),mat);parent.add(m);const h=new THREE.Mesh(m.geometry,OUTLINE_MAT);h.visible=false;parent.add(h);hulls.push(h);};
  for(const [parent,b] of bones){if(b.s.length)addMerged(b.s,RUNNER_MAT,parent);if(b.d.length)addMerged(b.d,RUNNER_MAT_DS,parent);}
  const cape=addHeroSuit(body,body,girl?0.27:0.29,0.58); cape.position.set(0,1.3,0.15); cape.userData.emblem.position.set(0,1.12,-0.155);
  return {root,body,legs,arms,head,braid,shawlTail,hat,mask,plate,selfie,girl,hulls,cape};
}
/* Dal Bhat hero suit: an original red-and-gold cape with a thali emblem, shown only during Dal Bhat Power.
   back / chest are groups in the runner's own space; w = shoulder width. Returns the cape pivot. */
const HERO_MAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
function addHeroSuit(back,chest,w,len){
  const cape=new THREE.Group(); back.add(cape); cape.visible=false;
  const k=new Kit(), RED=0xc8102e, GOLD=0xf2b51e;
  for(let i=0;i<6;i++){const t=i/5,y=-len*(i+0.5)/6,wd=w*(1+t*0.35);k.box(wd,len/6+0.01,0.018,RED,0,y,t*t*0.04);}
  k.box(w*1.38,0.05,0.024,GOLD,0,-len+0.01,0.045);
  k.cyl(0.085,0.012,GOLD,0,-len*0.42,0.03,18,Math.PI/2,0,0);                 // the thali: a brass plate…
  k.sph(0.035,0xfafafa,-0.03,-len*0.42+0.02,0.042,8,1,1,0.4);              // …rice,
  k.sph(0.025,0xf2c230,0.04,-len*0.42+0.03,0.042,8,1,1,0.4);               // dal,
  k.sph(0.022,0x2e9e3e,0.01,-len*0.42-0.045,0.042,8,1,1,0.4);              // saag
  k.box(w*0.95,0.04,0.05,GOLD,0,0,0);
  cape.add(k.build(HERO_MAT));
  const e=new Kit(); e.cyl(0.075,0.014,GOLD,0,0,0,18,Math.PI/2,0,0); e.cyl(0.055,0.016,RED,0,0,-0.002,18,Math.PI/2,0,0);
  e.sph(0.024,0xfafafa,-0.017,0.01,-0.01,8,1,1,0.4); e.sph(0.018,0xf2c230,0.022,0.012,-0.01,8,1,1,0.4); e.sph(0.016,0x2e9e3e,0.002,-0.024,-0.01,8,1,1,0.4);
  const emb=e.build(HERO_MAT); emb.visible=false; chest.add(emb);
  cape.userData.emblem=emb; return cape;
}

/* The runners' skinned models (see MODEL_CREDITS). Their bones follow the same pose controls as the
   hand-built runners (hip/knee/ankle, shoulder/elbow, head groups), so every run, jump, slide and cheer
   pose works unchanged: sync() turns those rotations into bone rotations each frame. */
const SKIN_MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.75,metalness:0,skinning:true,side:THREE.DoubleSide});   // both sides: thin sleeves and lips simplified for phones would otherwise show holes
const SKIN_OUTLINE=new THREE.MeshBasicMaterial({color:0xffd23a,side:THREE.BackSide,transparent:true,opacity:0.9,depthWrite:false,skinning:true});
SKIN_OUTLINE.onBeforeCompile=OUTLINE_MAT.onBeforeCompile;
const HAIR_MAT=new THREE.MeshLambertMaterial({vertexColors:true,skinning:true,side:THREE.DoubleSide});   // hair (region 7): matte, so dark hair stays dark under the sun instead of shining grey
const RUNNER_MATS=[RUNNER_MAT,RUNNER_MAT_DS,SKIN_MAT,HAIR_MAT];
/** Vertex colours for an outfit: clothing regions are repainted but keep the texture's folds and shading. */
function rajuColours(m,L){
  const src=m.geo.attributes.color.array, reg=m.geo.userData.region, n=reg.length, out=new Float32Array(src.length), c=new THREE.Color();
  const P=m.geo.attributes.position, tint=[null,L.top,L.vest||L.top,L.legs,L.shoes,L.legs,L.top,null], sum=[0,0,0,0,0,0,0,0], cnt=[0,0,0,0,0,0,0,0];   // 5, 6: bare shins and forearms, painted as trousers and long sleeves
  const lum=i=>0.3*src[i*3]+0.59*src[i*3+1]+0.11*src[i*3+2];
  for(let i=0;i<n;i++){sum[reg[i]]+=lum(i);cnt[reg[i]]++;}
  for(let i=0;i<n;i++){
    let r=reg[i];
    // the istakot is open at the front: a strip of daura shows down the chest, and its hem shows below
    if(r===2&&L.daura&&((Math.abs(P.getX(i))<0.035&&P.getZ(i)<-0.05)||P.getY(i)<0.97)) r=1;
    const t=L.orig?null:tint[r];
    if(t==null){out[i*3]=src[i*3];out[i*3+1]=src[i*3+1];out[i*3+2]=src[i*3+2];continue;}
    const k=clamp(0.45+0.55*lum(i)/(sum[reg[i]]/cnt[reg[i]]),0.45,1.2); c.set(t);
    out[i*3]=c.r*k; out[i*3+1]=c.g*k; out[i*3+2]=c.b*k;
  }
  return out;
}
/** A skinned model from MODELS[id] with its own skeleton. colours = vertex colours (shared geometry otherwise).
    holder(bone) gives a group on that bone whose children are placed in the model's own space (as at rest);
    drive(chains) returns a sync() that turns pose-control groups into bone rotations: each chain is
    [boneName, [groups…], extraQuat|null], meaning bone rotation (in model space) = groups' rotations × extra. */
function hairSplit(M){   // the model's triangles reordered so the hair (region 7) comes last; null if it has none
  if(M.hairSplit!==undefined) return M.hairSplit;
  const reg=M.geo.userData.region, I=M.geo.index.array, a=[], b=[];
  for(let t=0;t<I.length;t+=3){const h=reg&&reg[I[t]]===7&&reg[I[t+1]]===7&&reg[I[t+2]]===7; (h?b:a).push(I[t],I[t+1],I[t+2]);}
  if(!b.length) return M.hairSplit=null;
  const arr=new I.constructor(a.length+b.length); arr.set(a); arr.set(b,a.length);
  return M.hairSplit={index:new THREE.BufferAttribute(arr,1),at:a.length};
}
function skinnedRig(id,colours,mat,outlineMat){
  const M=MODELS[id], src=M.geo, body=new THREE.Group(), geo=new THREE.BufferGeometry();
  for(const k of ['position','normal','skinIndex','skinWeight']) geo.setAttribute(k,src.attributes[k]);
  geo.setIndex(src.index); geo.setAttribute('color',colours?new THREE.BufferAttribute(colours,3):src.attributes.color);
  const hair=mat===SKIN_MAT&&hairSplit(M);   // a model with hair triangles draws them with the matte hair material (one more draw call)
  if(hair){geo.setIndex(hair.index); geo.addGroup(0,hair.at,0); geo.addGroup(hair.at,hair.index.count-hair.at,1); mat=[mat,HAIR_MAT];}
  const bones=M.bones.map(b=>{const o=new THREE.Bone();o.name=b.n;o.position.fromArray(b.t);o.quaternion.fromArray(b.q);return o;});
  M.bones.forEach((b,i)=>{if(b.p>=0)bones[b.p].add(bones[i]);}); body.add(bones[0]);
  body.updateMatrixWorld(true);
  const skel=new THREE.Skeleton(bones), mesh=new THREE.SkinnedMesh(geo,mat); mesh.frustumCulled=false; body.add(mesh); mesh.bind(skel);
  let hull=null; if(outlineMat){hull=new THREE.SkinnedMesh(geo,outlineMat); hull.frustumCulled=false; hull.visible=false; body.add(hull); hull.bind(skel,mesh.matrixWorld);}
  const ix=n=>bones.findIndex(b=>b.name===n), par=M.bones.map(b=>b.p);
  const restW=bones.map(b=>b.getWorldQuaternion(new THREE.Quaternion())), restP=bones.map(b=>b.getWorldPosition(new THREE.Vector3()));
  const holder=name=>{const b=bones[ix(name)],h=new THREE.Group();h.matrix.copy(b.matrixWorld).invert();h.matrix.decompose(h.position,h.quaternion,h.scale);b.add(h);return h;};
  /** rotation that lowers a T/A-posed arm to hang down (slightly out) */
  const armDown=side=>{const a=ix(side+'Arm'),f=ix(side+'ForeArm'),d=new THREE.Vector3().subVectors(restP[f],restP[a]).normalize();
    return new THREE.Quaternion().setFromUnitVectors(d,new THREE.Vector3(Math.sign(restP[a].x)*0.12,-1,0).normalize());};
  function drive(chains){
    const C=chains.map(([n,groups,extra])=>({b:ix(n),groups,extra})).filter(c=>c.b>=0), on=bones.map(()=>false); for(const c of C) on[c.b]=true;
    const D=bones.map(()=>new THREE.Quaternion()), W=bones.map(()=>new THREE.Quaternion()), q1=new THREE.Quaternion(), q2=new THREE.Quaternion();
    return function sync(){
      for(const c of C){const q=D[c.b].identity(); for(const g of c.groups) q.multiply(q1.setFromEuler(g.rotation)); if(c.extra) q.multiply(c.extra);}
      for(let i=0;i<bones.length;i++){
        const p=par[i]; if(!on[i]){if(p>=0)D[i].copy(D[p]);else D[i].identity();}
        W[i].copy(D[i]).multiply(restW[i]);
        if(p<0) bones[i].quaternion.copy(W[i]); else bones[i].quaternion.copy(q2.copy(W[p]).invert().multiply(W[i]));
      }
    };
  }
  return {body,mesh,hull,bones,ix,restW,restP,holder,armDown,drive};
}
const RAJU_AT={Hips:[0,0.924,0],Head:[0,1.508,0],Spine2:[0,1.272,0.023]};   // where Raju's bones are: hats, masks and capes are placed for him
/** Where the Dal Bhat hero suit sits (Raju's numbers, shifted onto each body by its Spine2): the cape's top bar on the back,
 *  the thali badge on the chest, and the cape's width. Baloon is deeper in the chest and back than Raju, so his own. */
const SUIT_FIT={raju:{w:0.3,cape:[0,1.42,0.11],emblem:[0,1.27,-0.135]}, baloon:{w:0.36,cape:[0,1.574,0.193],emblem:[0,1.424,-0.123]}};
/** Where things sit on a face and neck, measured on each body (model space, the face looks down −z): glasses and
 *  bandana (model origins), moustache, tika, the ring-road mask, and the scarf round the neck with its tail. */
const FACE_FIT={
  raju:{shades:[0,1.556,-0.1],bandana:[0,1.41,-0.05],mous:[0,1.538,-0.131],mousSide:-0.122,tika:[0,1.63,-0.142],mask:[0,1.535,-0.135],scarf:[0,1.43,-0.01],tail:[0.04,1.3,-0.11]},
  shila:{shades:[0,1.35,-0.1],bandana:[0,1.2,-0.05],mous:[0,1.31,-0.13],mousSide:-0.12,tika:[0,1.4,-0.125],mask:[0,1.3,-0.125],scarf:[0,1.2,0.0],tail:[0.04,1.1,-0.09]},
  // Lama Dai: eyes and brows (his file's own eyeballs are left out: the export puts them above his head; the iris is the amber of its eye texture)
  lama:{shades:[0,1.645,-0.1],bandana:[0,1.5,-0.05],mous:[0,1.585,-0.125],mousSide:-0.115,tika:[0,1.69,-0.105],mask:[0,1.58,-0.13],scarf:[0,1.5,0.0],tail:[0.04,1.38,-0.1],
    eyes:{y:1.643,x:0.036,z:-0.0915,r:0.0135,brow:[1.665,-0.1055]}},
  baloon:{shades:[0,1.608,-0.085],bandana:[0,1.47,-0.05],mous:[0,1.57,-0.095],mousSide:-0.088,tika:[0,1.66,-0.09],mask:[0,1.55,-0.1],scarf:[0,1.42,0.03],tail:[0.04,1.3,-0.08]},   // the mask sits between his face and his namaste hands
  majid:{shades:[0,1.41,-0.11],bandana:[0,1.25,-0.05],mous:[0,1.36,-0.14],mousSide:-0.13,tika:[0,1.46,-0.13],mask:[0,1.34,-0.137],scarf:[0,1.25,0.0],tail:[0.04,1.13,-0.1]},
};
for(const id in LOCAL_RUNNERS){const l=LOCAL_RUNNERS[id]; RUN_STYLE[id]=l.style; FACE_FIT[id]=l.face; SUIT_FIT[id]=l.suit;}
function buildRaju(outfit,id){
  const mid=RIG_OF(id), L=LOOKS[id][outfit]||LOOKS[id].classic, M=MODELS[mid];
  const root=new THREE.Group(), rig=skinnedRig(mid,rajuColours(M,L),SKIN_MAT,SKIN_OUTLINE), body=rig.body; root.add(body);
  const {ix,restW}=rig, bones=rig.bones, hulls=[rig.hull];
  if(L.jacket&&MODELS[L.jacket]){   // a garment skinned to this runner's skeleton: bound to the same bones, so it moves with her
    const J=MODELS[L.jacket].geo, jg=new THREE.BufferGeometry();
    for(const k of ['position','normal','color','skinIndex','skinWeight']) jg.setAttribute(k,J.attributes[k]); jg.setIndex(J.index);
    for(const [mat,show] of [[SKIN_MAT,true],[SKIN_OUTLINE,false]]){const m=new THREE.SkinnedMesh(jg,mat); m.frustumCulled=false; m.visible=show; body.add(m); m.bind(rig.mesh.skeleton,rig.mesh.bindMatrix); if(!show) hulls.push(m);}}
  // another body: shift whatever is placed for Raju by how far this model's bone sits from his
  const holder=n=>{const h=rig.holder(n); if(!RAJU_AT[n]) return h; const o=new THREE.Group(); o.position.copy(rig.restP[ix(n)]).sub(_v.fromArray(RAJU_AT[n])); h.add(o); return o;};
  const addKit=(h,k,mat)=>{if(!k.parts.length)return;const m=new THREE.Mesh(mergeParts(k.parts),mat);h.add(m);const o=new THREE.Mesh(m.geometry,OUTLINE_MAT);o.visible=false;h.add(o);hulls.push(o);};
  const hips=holder('Hips'), headH=holder('Head'), chestH=holder('Spine2');
  const FF=FACE_FIT[mid]||FACE_FIT.raju, faceH=rig.holder('Head'), neckH=rig.holder('Spine2');   // face and neck things: placed on this body's own measurements
  const kh=new Kit(), khd=new Kit(), kc=new Kit(), khead=new Kit(), kface=new Kit(), kneck=new Kit();
  if(L.daura) khd.add(LG([[0.232,-0.36],[0.2,-0.18],[0.176,0]]),L.top,0,0.95,0.012,1,1,0.88);
  if(L.sash){kh.add(gTor(1,0.17),L.sash,0,0.93,0.012,0.185,0.155,0.2,Math.PI/2,0,0);
    kh.sph(0.035,L.sash,0.13,0.92,-0.1,8); kh.box(0.045,0.17,0.014,L.sash,0.14,0.82,-0.115,0,0,0.12);}
  if(L.tika) kface.box(0.02,0.032,0.006,0xd81b1b,...FF.tika);
  // Sketchfab accessories: sunglasses, bandana, rucksack (drawn stand-ins if a model failed to load)
  const acc=(id,fit,h,x,y,z,ry=Math.PI,sc)=>{const g=modelGeo(id,fit); if(!g) return false; const m=new THREE.Mesh(g,RUNNER_MAT_DS); m.position.set(x,y,z); m.rotation.y=ry; if(sc) m.scale.set(...sc); m.userData.keep=true; h.add(m); return true;};
  if(L.shades&&!acc('shades',{w:0.16},faceH,...FF.shades)){for(const s of [-1,1]) khead.box(0.058,0.034,0.012,0x0c0c0e,s*0.036,1.588,-0.146); khead.box(0.02,0.01,0.01,0x0c0c0e,0,1.594,-0.148);
    for(const s of [-1,1]) khead.box(0.006,0.01,0.1,0x0c0c0e,s*0.068,1.592,-0.1);}
  // the bandana is fitted to Raju's face: narrower, flatter against it
  if(L.bandana&&!acc('bandana',{w:0.16},faceH,...FF.bandana,Math.PI,[1,0.9,0.72])) kface.box(0.18,0.1,0.03,0xb71c1c,0,FF.bandana[1]+0.09,FF.bandana[2]-0.09);
  if(L.mous){const [mx,my,mz]=FF.mous; kface.box(0.026,0.012,0.008,0x1a1310,mx,my,mz);   // a moustache curved along the lip
    for(const s of [-1,1]) kface.box(0.03,0.011,0.008,0x1a1310,s*0.024,my-0.003,FF.mousSide,0,s*-0.55,s*-0.18);}
  if(L.scarf){kneck.add(gTor(1,0.25),L.scarf,...FF.scarf,0.085,0.09,0.06,Math.PI/2,0,0); kneck.box(0.05,0.2,0.016,L.scarf,...FF.tail,0,0,0.1);}
  if(L.hat==='beanie'){khead.add(gHemi,L.beanie,0,1.6,-0.045,0.112,0.15,0.14,0.15,0,0); khead.add(gTor(1,0.2),L.beanie,0,1.6,-0.045,0.11,0.13,0.135,Math.PI/2+0.15,0,0); khead.sph(0.04,0xffffff,0,1.76,-0.02);}
  if(L.hat==='cap'){khead.cyl(0.113,0.08,L.cap,0,1.655,-0.045,16); khead.cyl(0.128,0.03,L.cap,0,1.705,-0.055,16,-0.1,0,0);   // peaked cap with a black visor and band
    khead.cyl(0.115,0.018,0x111111,0,1.625,-0.045,16); khead.box(0.17,0.012,0.09,0x111111,0,1.622,-0.15,0.22,0,0);}
  if(L.pack&&!acc('rucksack',{h:0.46},chestH,0,0.98,0.2)){kc.box(0.3,0.38,0.14,L.pack,0,1.2,0.2); kc.box(0.24,0.12,0.06,L.pack,0,1.08,0.29);}
  if(L.pack){const sp=[[1.1,-0.112],[1.26,-0.106],[1.34,-0.097],[1.395,-0.074],[1.44,-0.036],[1.462,0.01],[1.44,0.06],[1.39,0.11]];   // straps laid along the chest and over the shoulders (1 cm off the body)
    for(const s of [-1,1]) for(let i=0;i<sp.length-1;i++){const [y1,z1]=sp[i],[y2,z2]=sp[i+1],L_=Math.hypot(y2-y1,z2-z1);
      kc.box(0.034,L_+0.006,0.01,0x222222,s*0.1,(y1+y2)/2,(z1+z2)/2,Math.atan2(z2-z1,y2-y1),0,0);}}
  addKit(hips,kh,RUNNER_MAT); addKit(hips,khd,RUNNER_MAT_DS); addKit(chestH,kc,RUNNER_MAT); addKit(headH,khead,RUNNER_MAT); addKit(faceH,kface,RUNNER_MAT); addKit(neckH,kneck,RUNNER_MAT);
  let hat=null;
  if(L.hat==='topi'){hat=modelMesh('topi',{len:0.255}); if(hat){hat.userData.keep=true; hat.position.set(0,1.585,-0.045); hat.rotation.x=0.12; headH.add(hat);}}
  const mask=new THREE.Mesh(G_BOX,std(0xf4f4f4,0.9)); mask.scale.set(0.12,0.065,0.03); mask.position.set(...FF.mask); mask.visible=false; faceH.add(mask);
  const face=FF.eyes?buildFace(faceH,FF.eyes):null;
  const SF=SUIT_FIT[mid]||SUIT_FIT.raju, cape=addHeroSuit(holder('Spine2'),chestH,SF.w,0.74); cape.position.set(...SF.cape); cape.userData.emblem.position.set(...SF.emblem);
  let selfie=null;
  if(SAVE.selfie&&L.selfie){const hb=bones[ix('RightHand')];   // only the tourist look carries the stick
    selfie=new THREE.Group();hb.add(selfie);
    const k=new Kit(); k.cyl(0.012,0.62,0x222222,0,-0.33,0,8); k.box(0.09,0.16,0.012,0x111111,0,-0.68,0); k.box(0.075,0.13,0.004,0x6ec6ff,0,-0.68,-0.008);
    selfie.add(k.build(RUNNER_MAT)); selfie.userData.hand=ix('RightHand');}
  // pose controls (not in the scene): the same shape as the hand-built rig
  const G=()=>new THREE.Group(), legs=[0,1].map(()=>({hip:G(),knee:G(),ankle:G()})), arms=[0,1].map(()=>({sh:G(),el:G()})), head=G();
  const LR=['Left','Right'], align=LR.map(rig.armDown);
  if(selfie){const h=selfie.userData.hand;selfie.quaternion.copy(align[1]).multiply(restW[h]).invert();}  // the stick hangs along the lowered arm
  const chains=[['Head',[head]]];
  LR.forEach((p,s)=>{const l=legs[s],a=arms[s];chains.push([p+'UpLeg',[l.hip]],[p+'Leg',[l.hip,l.knee]],[p+'Foot',[l.hip,l.knee,l.ankle]],[p+'Arm',[a.sh],align[s]],[p+'ForeArm',[a.sh,a.el],align[s]]);});
  const sync=rig.drive(chains);
  return {root,body,legs,arms,head,braid:null,shawlTail:null,hat,mask,plate:null,selfie,girl:false,hulls,cape,sync,skinned:rig.mesh,rig,rigId:mid,face};
}
/** Guddu (owner's pick, 15 Dec 2026): a momo-delivery boy who rides his scooter instead of running. Allen.Michael drew him
 *  in Quill as a frame-by-frame cartoon with no skeleton; one frame (the exhaust puffs cut off) is his single mesh, so
 *  rideScooter moves the whole scooter. The legs, arms and head here are pose controls nobody reads, so poseRunner's run
 *  cycle can run over him unchanged. Fitted 1.6 m tall to the top of his helmet camera, turned to face up the road. */
const RIDE_FIT={ry:Math.PI,h:1.6};
// the drawing's own flat colours, exactly as painted (no shading, no filmic tone); rideScooter dims them at night. Both sides: Quill strokes have no inside
const RIDER_MAT=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
function buildRider(id){
  const root=new THREE.Group(), body=new THREE.Group(), ride=new THREE.Group(), g=modelGeo(RIG_OF(id),RIDE_FIT); root.add(body); body.add(ride);
  const m=new THREE.Mesh(g,RIDER_MAT), hull=new THREE.Mesh(g,OUTLINE_MAT); hull.visible=false; m.userData.keep=hull.userData.keep=true; ride.add(m,hull);
  const mask=new THREE.Mesh(G_BOX,std(0xf4f4f4,0.9)); mask.scale.set(0.24,0.17,0.04); mask.position.set(-0.02,1.035,-0.43); mask.visible=false; ride.add(mask);   // over his nose and smile
  const G=()=>new THREE.Group(), legs=[0,1].map(()=>({hip:G(),knee:G(),ankle:G()})), arms=[0,1].map(()=>({sh:G(),el:G()}));
  return {root,body,legs,arms,head:G(),braid:null,shawlTail:null,hat:null,mask,plate:null,selfie:null,girl:false,hulls:[hull],cape:null,sync:null,skinned:null,rig:null,rigId:RIG_OF(id),face:null,
    ride,duck:0,tip:0,pitch:0,lean:0,exT:0};
}
/** The scooter's own moves (poseRunner calls this for a rider, after the run cycle): it leans hard into lane changes,
 *  noses up as it jumps and down as it falls, squashes flat to duck under things (a cartoon duck, like the drawing),
 *  tips onto its side when he's caught, hums while it goes and puffs exhaust out behind. */
function rideScooter(r,dt,t,going,air,slide,down){
  r.duck+=((slide?1:0)-r.duck)*damp(18,dt); r.tip+=((down?1:0)-r.tip)*damp(5,dt);
  r.pitch+=((air?clamp(P.vy*0.022,-0.25,0.32):0)-r.pitch)*damp(12,dt);
  r.body.rotation.x=r.pitch;
  const lit=1-0.5*darkness, gold=RUNNER_MAT.emissive; RIDER_MAT.color.setRGB(lit*(1+gold.r*2.4),lit*(1+gold.g*2),lit);   // darker at night; a warm glow with Dal Bhat Power
  r.lean+=(-(LANES[P.lane]-P.x)*0.7-r.lean)*damp(10,dt);   // a lane change is over in a sixth of a second: the lean lingers a little longer
  r.body.rotation.z=r.lean*(1-r.tip)+r.tip*1.3+(P.stumbleT>0?Math.sin(t*35)*0.25*P.stumbleT:0);
  r.ride.scale.set(1+r.duck*0.18,1-r.duck*0.48,1+r.duck*0.18);
  r.ride.position.y=going&&!air?Math.sin(t*47)*0.006:0;   // the engine's hum
  if(going&&!air&&!down&&state==='play'&&(r.exT-=dt)<0){r.exT=rand(0.06,0.1); const s=r.root.scale.y;
    puffRaw(P.x+0.17*s,0.3*s,dist-0.72*s,0xcfcfcf,rand(0.45,0.7),rand(-0.2,0.2),rand(0.2,0.5),rand(-0.6,0.2),0.1,rand(0.35,0.5),0.3);}
}
/** Eyes and brows on a face (FACE_FIT.<model>.eyes): white eyes with an amber iris, a dark pupil and a glint, under brows
 *  drawn down in a fierce frown. Two meshes, so the eyes can blink and the brows can jump up in surprise (see faceExpr). */
function buildFace(h,E){
  const ke=new Kit(), kb=new Kit();
  for(const s of [-1,1]){const x=s*E.x, f=E.z-E.r*0.55;   // f: the front of the eye (set deep in its socket)
    ke.sph(E.r,0xf2ede4,x,0,E.z,12,1.25,0.66,0.55);                        // the white, narrowed
    ke.sph(E.r*0.55,0xbe9148,x+s*0.002,-0.0008,f+0.0012,12,1,1,0.3);       // amber iris, looking a touch inward: focused
    ke.sph(E.r*0.27,0x120c08,x+s*0.002,-0.0008,f-0.0004,10,1,1,0.3);       // pupil
    ke.sph(E.r*0.12,0xffffff,x+s*0.002-0.0022,0.0018,f-0.0011,6,1,1,0.4);  // glint
    ke.box(0.036,0.0065,0.01,0x6e3420,x,E.r*0.5,f+0.002,0,0,s*0.2);}       // a heavy upper lid, low at the inner corner
  for(const s of [-1,1]){const x=s*E.x;
    kb.box(0.036,0.0085,0.011,0x24160e,x,0,0,0,0,s*0.34);}                  // a brow, inner end low: a warrior's frown
  const eyes=ke.build(RUNNER_MAT), brows=kb.build(RUNNER_MAT);
  eyes.position.y=E.y; brows.position.set(0,E.brow[0],E.brow[1]); eyes.userData.keep=brows.userData.keep=true; h.add(eyes); h.add(brows);
  return {eyes,brows,by:E.brow[0],blinkT:rand(2,4),shut:0,wow:0};
}
/** Blinks now and then; the eyes go wide and the brows shoot up when he is hit or caught. */
function faceExpr(F,dt,shock){
  F.blinkT-=dt; if(F.blinkT<=0){F.shut=0.13; F.blinkT=rand(2.2,5);} F.shut=Math.max(0,F.shut-dt);
  F.wow+=((shock?1:0)-F.wow)*Math.min(1,dt*12);
  F.eyes.scale.set(1+F.wow*0.12,F.shut>0&&!shock?0.12:1+F.wow*0.45,1); F.brows.position.y=F.by+F.wow*0.012; F.brows.scale.y=1-F.wow*0.2;
}
/** On the runner screen you can try on an outfit you don't own yet: {runner, outfit}. Cleared when you leave the screen. */
let tryOn=null;
const dropRoot=root=>{root.parent.remove(root);root.traverse(o=>{if(o.isMesh&&o.geometry&&!o.geometry.parameters&&!o.userData.keep)o.geometry.dispose();});};
// switching on the runner screen: the old runner slides out as the new one slides in. t: 1 → 0, dir: +1 in from the right, w: how far, out: the one leaving
const swap={t:0,dir:1,w:3,out:null};
function endSwap(){swap.t=0;if(swap.out){dropRoot(swap.out);swap.out=null;}}
/** slide: −1 or +1 to slide the new runner in (see swap); left out, the change is instant. */
function rebuildRunner(slide){
  endSwap(); const ry=R?R.root.rotation.y:0;
  if(R&&slide&&!reducedMotion()){swap.t=1;swap.dir=slide;swap.w=camera.position.z*Math.tan(camera.fov*Math.PI/360)*camera.aspect+0.8;   // from just outside the picture
    swap.out=R.root;scene.add(R.root);R.root.position.copy(player.position);}
  else if(R) dropRoot(R.root);
  // the chosen runner's model; while it is still loading, whoever is ready stands in (the hand-built figure only if no model loaded at all)
  fetchRig(SAVE.runner);
  const id=rigReady(SAVE.runner)?SAVE.runner:Object.keys(RUNNERS).find(rigReady)||null;
  const fit=id&&tryOn&&tryOn.runner===id?tryOn.outfit:id&&KDCore.outfitOf(SAVE,id);
  R=id?(RUNNERS[id].ride?buildRider(id):buildRaju(fit,id)):buildRunner('aarav','classic'); R.who=id; R.root.rotation.y=ry; player.add(R.root);   // facing the way the last one did, so nobody spins round
}
// power-up effects carried by the player
const shieldFx=new THREE.Group(); shieldFx.position.y=0.9; player.add(shieldFx);
for(let i=0;i<3;i++){const w=new THREE.Mesh(gCyl(1,1,12),omMat);w.scale.set(0.13,0.22,0.13);const a=i/3*Math.PI*2;w.position.set(Math.cos(a)*0.85,0,Math.sin(a)*0.85);shieldFx.add(w);}
const shieldRing=new THREE.Mesh(gTor(0.95,0.02),new THREE.MeshBasicMaterial({color:0xffd400,transparent:true,opacity:.55})); shieldRing.rotation.x=Math.PI/2; shieldFx.add(shieldRing);
const magFx=mkModel(k=>{k.tor(0.3,0.09,0xb8651e,0,0,0,Math.PI/2,0,0);k.tor(0.3,0.05,0xd9893a,0,0.04,0,Math.PI/2,0,0);}); magFx.position.y=2.2; player.add(magFx);
const hulkAura=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:0xffd86a,transparent:true,opacity:0.42,depthWrite:false,blending:THREE.AdditiveBlending}));
hulkAura.position.set(0,1.1,-0.3); hulkAura.visible=false; player.add(hulkAura);
const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));
shadow.rotation.x=-Math.PI/2; shadow.position.y=0.02; scene.add(shadow);
// pet puppy (and the chasing street dog share this rig)
function buildDog(col,scale){
  const g=new THREE.Group(),c=lam(col),d=lam(0x2a1d15);
  const add=(geom,mat,sx,sy,sz,x,y,z,par)=>{const m=new THREE.Mesh(geom,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);(par||g).add(m);return m;};
  add(gSph(8),c,0.17,0.15,0.3,0,0.32,0); add(gSph(8),c,0.13,0.12,0.13,0,0.45,-0.3); add(G_BOX,c,0.08,0.07,0.12,0,0.41,-0.43);
  add(gSph(6),d,0.025,0.025,0.025,0,0.43,-0.49); for(const s of [-1,1]) add(G_BOX,d,0.05,0.09,0.03,s*0.08,0.56,-0.28);
  const legs=[]; for(const [x,z] of [[-0.09,-0.18],[0.09,-0.18],[-0.09,0.18],[0.09,0.18]]){const p=new THREE.Group();p.position.set(x,0.3,z);g.add(p);add(G_BOX,c,0.06,0.3,0.06,0,-0.15,0,p);legs.push(p);}
  const tail=new THREE.Group(); tail.position.set(0,0.4,0.28); g.add(tail); add(G_BOX,c,0.04,0.04,0.22,0,0.05,0.1,tail).rotation.x=-0.6;
  g.scale.setScalar(scale); scene.add(g); return {g,legs,tail,ph:rand(0,6)};
}
const pup=buildDog(0xd9b077,1.15); pup.g.visible=false;
const chaseDogs=[[0x5a4636,1.5,0.45,0],[0x8d6e63,1.3,-0.6,0.7],[0xc9a46a,1.2,1.2,1.25]].map(([c,sc,ox,oz])=>{const d=buildDog(c,sc);d.g.visible=false;d.ox=ox;d.oz=oz;return d;});
let chaseDogZ=9;
// kite for flight
function kiteGeometry(){
  const pts=[[0,0.7],[0.5,0.05],[0,-0.75],[-0.5,0.05]],cols=[0xff2d8a,0xffd400,0x19c37d,0x1e4fd8],pos=[],col=[],c=new THREE.Color();
  for(let i=0;i<4;i++){const a=pts[i],b=pts[(i+1)%4];c.set(cols[i]);pos.push(0,0,0,a[0],a[1],0,b[0],b[1],0);for(let j=0;j<3;j++)col.push(c.r,c.g,c.b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;
}
const KITE_GEO=kiteGeometry(), kiteMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
function buildKite(s){const g=new THREE.Group(),m=new THREE.Mesh(KITE_GEO,kiteMat);m.scale.setScalar(s);g.add(m);
  const tail=mkModel(k=>{for(let i=0;i<6;i++)k.box(0.14,0.14,0.02,BRIGHT[i%BRIGHT.length],Math.sin(i*1.3)*0.1,-0.85-i*0.24,0,0,0,i*0.6);k.box(0.02,1.5,0.01,0xffffff,0,-1.4,0);});
  tail.scale.setScalar(s);g.add(tail);return g;}
const flyKite=buildKite(1.5); flyKite.visible=false; scene.add(flyKite);
const kiteLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,1,0)]),new THREE.LineBasicMaterial({color:0xffffff}));
kiteLine.visible=false; kiteLine.frustumCulled=false; scene.add(kiteLine);
const P={lane:1,fromLane:1,x:0,y:0,vy:0,grounded:true,sliding:0,jumpBuf:0,coyoteT:0,held:false,runPhase:0,stumbleT:0,landT:0,rotX:0,rotY:0,
  laneT:1,laneFromX:0,sq:0,sqV:0,growT:0,tumbleT:0,bigLand:false};
