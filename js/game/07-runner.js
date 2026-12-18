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
  guddu:{name:'Guddu',model:'guddu',ride:true},
  baloon:{name:'Baloon',model:'baloon'},   // riteshregmi06's scan "Balen", in as Baloon on the owner's explicit call (15 Dec 2026): he runs with his hands held in namaste   // the momo-delivery boy on his scooter (owner's pick, 15 Dec 2026): he rides, he doesn't run (see buildRider)
  mota:{name:'Mota',model:'mota'},   // Rida.Sidi.Ben.Ali's scan of himself (CC BY 4.0); on this computer only until 18 Dec 2026, then public (owner's call)
  bablue:{name:'Bablue',model:'bablue'},   // Semantic Creation's actor model (CC BY 4.0), a real actor's likeness like Baloon; public since 18 Dec 2026 (owner's call)
};
const LOCAL_RUNNERS=window.KD_LOCAL||{};   // runners that exist only on this computer (see js/boot.js); empty on the public site
for(const id in LOCAL_RUNNERS) RUNNERS[id]={name:LOCAL_RUNNERS[id].name,model:id,lives:LOCAL_RUNNERS[id].lives||0};   // lives: extra lives at the start of every run
const FIRST_RUNNER='majid';   // new players, and saves whose runner was removed
/** The skinned model a runner is built from. (Aarav, Maya, Kanchha, Zombie and Raju were removed at the owner's request; old saves become Majid. Dorje Lama, removed on 13 Dec, came back as Lama Dai on 14 Dec and was removed again on 15 Dec 2026.) */
const RIG_OF=id=>(RUNNERS[id]&&RUNNERS[id].model)||null;
const EXTRAS={pet:{name:'Puffy'},lab:{name:'Labrador Puppy'}};   // the two dogs, never more (owner's call, 18 Dec 2026: the street dog was taken out); free, one switch each. Everything else to wear or carry is in the wardrobe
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
  majid: {cad:1.2, hip:0.7, knee:1.25,arm:0.95,fwd:0.15,elbow:1.0, out:0.12,lean:-0.12,bob:0.11,twist:0.26,float:0,clip:['jog','run'],jump:'hop'},   // a boy late for school: quick short steps, leaning in, bouncing, elbows flapping
  hero:  {cad:1.06,hip:1.0, knee:1.75,arm:1.15,fwd:0.1, elbow:1.5, out:0.04,lean:0.07, bob:0.08,twist:0.17,float:0,clip:['jog','run']},   // film hero: chest up, high knees, fists pumping
  biralo:{cad:0.82,hip:1.2, knee:1.15,arm:0.5, fwd:-0.1,elbow:0.55,out:0.16,lean:-0.16,bob:0.035,twist:0.22,float:0},  // a cat's prowl: long low strides, loose arms
  shila: {cad:1.12,hip:0.95,knee:1.5, arm:0.95,fwd:0.2, elbow:1.35,out:0.08,lean:-0.06,bob:0.1, twist:0.2, float:0},   // light and springy: free legs, high heels behind, elbows tucked
  guddu: {cad:1.5, hip:0,   knee:0,   arm:0,   fwd:0,   elbow:0,   out:0,   lean:0,    bob:0.014,twist:0,  float:0},   // on his scooter: no legs to swing, the bob is the road's bumps
  mota:  {cad:0.96,hip:0.92,knee:1.4,arm:0.9,fwd:0.15,elbow:1.25,out:0.2,lean:-0.05,bob:0.09,twist:0.2,float:0,clip:'run'},
  bablue:{cad:1.0,hip:1.0,knee:1.45,arm:0.95,fwd:0.15,elbow:1.2,out:0.12,lean:-0.06,bob:0.07,twist:0.2,float:0,clip:['jog','run']},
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
  let plate=null;
  if(!girl){plate=new THREE.Group();plate.position.set(-0.27,0.98,-0.06);body.add(plate);
    P_(gCyl(1,1,16),std(0xdfe3e8,0.3,{metalness:0.5}),0.15,0.018,0.15,0,0,0,plate,0,0,0.25);
    for(let i=0;i<4;i++)P_(SP8,std(0xf6ecd4,0.7),0.04,0.035,0.04,Math.cos(i*1.6)*0.065,0.04,Math.sin(i*1.6)*0.065,plate);}
  const hulls=[];
  const addMerged=(parts,mat,parent)=>{const m=new THREE.Mesh(mergeParts(parts),mat);parent.add(m);const h=new THREE.Mesh(m.geometry,OUTLINE_MAT);h.visible=false;parent.add(h);hulls.push(h);};
  for(const [parent,b] of bones){if(b.s.length)addMerged(b.s,RUNNER_MAT,parent);if(b.d.length)addMerged(b.d,RUNNER_MAT_DS,parent);}
  const cape=addHeroSuit(body,body,girl?0.27:0.29,0.58); cape.position.set(0,1.3,0.15); cape.userData.emblem.position.set(0,1.12,-0.155);
  return {root,body,legs,arms,head,braid,shawlTail,hat,plate,selfie:null,girl,hulls,cape};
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
/** The body's triangles without the ones whose three corners are all covered by what is worn over them (hid: one byte a point). */
function uncovered(index,from,to,hid){const I=index.array, out=[]; for(let t=from;t<to;t+=3) if(!(hid[I[t]]&&hid[I[t+1]]&&hid[I[t+2]])) out.push(I[t],I[t+1],I[t+2]); return out;}
function skinnedRig(id,colours,mat,outlineMat,hid){
  const M=MODELS[id], src=M.geo, body=new THREE.Group(), geo=new THREE.BufferGeometry();
  for(const k of ['position','normal','uv','skinIndex','skinWeight']) if(src.attributes[k]) geo.setAttribute(k,src.attributes[k]);
  geo.setIndex(src.index); geo.setAttribute('color',colours?new THREE.BufferAttribute(colours,3):src.attributes.color);
  const hair=mat===SKIN_MAT&&hairSplit(M);   // a model with hair triangles draws them with the matte hair material (one more draw call)
  let skinN=hair?hair.at:src.index.count; const I=hair?hair.index:src.index;
  if(hid){const a=uncovered(I,0,skinN,hid), b=uncovered(I,skinN,I.count,hid); skinN=a.length; geo.setIndex(new THREE.BufferAttribute(new I.array.constructor(a.concat(b)),1));} else if(hair) geo.setIndex(I);
  if(hair){geo.addGroup(0,skinN,0); geo.addGroup(skinN,geo.index.count-skinN,1); mat=[mat,HAIR_MAT];}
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
  /** Lines a captured motion (RUN_CLIPS, 08a-moves.js: turns in model space) up with this body's own rest pose, limb by limb. skip: bones that
   *  keep their own pose (Baloon's namaste, the arm with the Selfie Stick). */
  function wear(clip,skip){
    if(clip.q16) unpackClip(clip);
    const up=new THREE.Vector3(), q=bones.map((b,i)=>{const k=b.name; if(!clip.q[k]||skip.includes(k)) return null; const kid=bones.findIndex((c,j)=>par[j]===i&&clip.dir[k]);
      const al=new THREE.Quaternion(); if(kid>=0) al.setFromUnitVectors(up.subVectors(restP[kid],restP[i]).normalize().clone(),new THREE.Vector3(...clip.dir[k])); else if(/Hand$/.test(k)){const f=ix(k.replace('Hand','ForeArm')); al.setFromUnitVectors(up.subVectors(restP[i],restP[f]).normalize().clone(),new THREE.Vector3(...clip.dir[k.replace('Hand','ForeArm')]));}
      return clip.q[k].map(v=>new THREE.Quaternion(...v).multiply(al));});
    return {n:clip.n,once:!!clip.once,T:clip.T,q,hip:clip.hip.map(v=>new THREE.Vector3(...v).multiplyScalar(restP[0].y)),at:bones[0].position.clone()};
  }
  function drive(chains){
    const C=chains.map(([n,groups,extra])=>({b:ix(n),groups,extra})).filter(c=>c.b>=0), on=bones.map(()=>false); for(const c of C) on[c.b]=true;
    let E=bones.map(()=>new THREE.Quaternion()), F=bones.map(()=>new THREE.Quaternion()); const D=bones.map(()=>new THREE.Quaternion()), W=bones.map(()=>new THREE.Quaternion()), q1=new THREE.Quaternion(), q2=new THREE.Quaternion(), v1=new THREE.Vector3(), v2=new THREE.Vector3(), at=bones[0].position.clone();
    /** layers: motions laid one over the other, each {w: from wear(), p: how far along (strides; 0..1 for a one-off), mix: 0..1 (0: what is under it, 1: the motion alone)}. */
    return function sync(layers){
      for(const c of C){const q=D[c.b].identity(); for(const g of c.groups) q.multiply(q1.setFromEuler(g.rotation)); if(c.extra) q.multiply(c.extra);}
      for(let i=0;i<bones.length;i++){
        const p=par[i]; if(!on[i]){if(p>=0)D[i].copy(D[p]);else D[i].identity();}
        E[i].copy(D[i]);
      }
      v2.set(0,0,0);
      if(layers) for(const {w,p:ph,mix} of layers){ if(!w||!(mix>0.001)) continue;
        let a,b,u; if(w.once){const f=clamp(ph,0,1)*(w.n-1); a=Math.min(w.n-1,Math.floor(f)); b=Math.min(w.n-1,a+1); u=f-a;} else {const f=((ph%1)+1)%1*w.n; a=Math.floor(f)%w.n; b=(a+1)%w.n; u=f-Math.floor(f);}
        v2.lerp(v1.copy(w.hip[a]).lerp(w.hip[b],u),mix);
        for(let i=0;i<bones.length;i++){const p=par[i];   // F: E with the motion mixed in; a bone the motion skips keeps its own pose on top of the moving body
          if(w.q[i]) F[i].copy(E[i]).slerp(q1.copy(w.q[i][a]).slerp(w.q[i][b],u),mix); else if(p<0) F[i].copy(E[i]); else F[i].copy(F[p]).multiply(q2.copy(E[p]).invert()).multiply(E[i]);}
        const x=E; E=F; F=x;}
      bones[0].position.copy(at).add(v2);
      for(let i=0;i<bones.length;i++){
        const p=par[i]; W[i].copy(E[i]).multiply(restW[i]);
        if(p<0) bones[i].quaternion.copy(W[i]); else bones[i].quaternion.copy(q2.copy(W[p]).invert().multiply(W[i]));
      }
    };
  }
  return {body,mesh,hull,bones,ix,restW,restP,holder,armDown,drive,wear};
}
const RAJU_AT={Hips:[0,0.924,0],Head:[0,1.508,0],Spine2:[0,1.272,0.023]};   // where Raju's bones are: hats and capes are placed for him
/** Where the Dal Bhat hero suit sits (Raju's numbers, shifted onto each body by its Spine2): the cape's top bar on the back,
 *  the thali badge on the chest, and the cape's width. Baloon is deeper in the chest and back than Raju, so his own. */
const SUIT_FIT={raju:{w:0.3,cape:[0,1.42,0.11],emblem:[0,1.27,-0.135]}, mota:{w:0.36,cape:[0,1.42,0.16],emblem:[0,1.28,-0.14]}, bablue:{w:0.32,cape:[0,1.42,0.14],emblem:[0,1.28,-0.12]}, baloon:{w:0.36,cape:[0,1.574,0.193],emblem:[0,1.424,-0.123]}};
/** Where things sit on a face and neck, measured on each body (model space, the face looks down −z): glasses and
 *  bandana (model origins), moustache, tika, and the scarf round the neck with its tail. */
const FACE_FIT={
  raju:{shades:[0,1.556,-0.1],bandana:[0,1.41,-0.05],mous:[0,1.538,-0.131],mousSide:-0.122,tika:[0,1.63,-0.142],scarf:[0,1.43,-0.01],tail:[0.04,1.3,-0.11]},
  shila:{shades:[0,1.35,-0.1],bandana:[0,1.2,-0.05],mous:[0,1.31,-0.13],mousSide:-0.12,tika:[0,1.4,-0.125],scarf:[0,1.2,0.0],tail:[0.04,1.1,-0.09]},
  baloon:{shades:[0,1.608,-0.085],bandana:[0,1.47,-0.05],mous:[0,1.57,-0.095],mousSide:-0.088,tika:[0,1.66,-0.09],scarf:[0,1.42,0.03],tail:[0.04,1.3,-0.08]},
  mota:{shades:[0,1.62,-0.13],bandana:[0,1.48,-0.07],mous:[0,1.56,-0.14],mousSide:-0.13,tika:[0,1.67,-0.12],scarf:[0,1.45,0],tail:[0.04,1.32,-0.12]},
  bablue:{shades:[0,1.62,-0.13],bandana:[0,1.48,-0.07],mous:[0,1.56,-0.14],mousSide:-0.13,tika:[0,1.67,-0.12],scarf:[0,1.45,0],tail:[0.04,1.32,-0.12]},
  majid:{shades:[0,1.41,-0.11],bandana:[0,1.25,-0.05],mous:[0,1.36,-0.14],mousSide:-0.13,tika:[0,1.46,-0.13],scarf:[0,1.25,0.0],tail:[0.04,1.13,-0.1]},
};
/** The line a hat is worn along on each body: how high it is at the forehead and at the back of the head, then how far the model's head is
 *  turned and leant at rest, how far from the middle anything still counts as the head (not a ponytail), and how far below the line a tuft that sticks out
 *  over the ears is tucked in. */
const BRIM={raju:[1.652,1.612],biralo:[1.632,1.604],shila:[1.44,1.382],majid:[1.488,1.42,0,0,0.45,0.03],baloon:[1.652,1.6,-0.24],mota:[1.662,1.624],bablue:[1.672,1.632]};
for(const id in LOCAL_RUNNERS){const l=LOCAL_RUNNERS[id]; RUN_STYLE[id]=l.style; FACE_FIT[id]=l.face; SUIT_FIT[id]=l.suit; if(l.brim) BRIM[id]=l.brim;}
/** The file a garment tailored to a body lives in (see tools/garments.mjs). */
const wearFile=(c,mid)=>(KDCore.CLOTHES[c].local||LOCAL_RUNNERS[mid]?'local/wear/':'assets/models/wear/')+c+'-'+mid;
/** What a garment is drawn with: the body's own material, or one with the garment's picture on it. They all share the body's glow (Dal Bhat Power). */
const CLOTH_MATS={};
function clothMat(M){
  if(!M.mat.map) return SKIN_MAT; const k=M.mat.map.image.src; if(CLOTH_MATS[k]) return CLOTH_MATS[k];
  const m=SKIN_MAT.clone(); m.map=M.mat.map; m.map.anisotropy=4; m.emissive=SKIN_MAT.emissive; return CLOTH_MATS[k]=m;
}
const wearFetching={};
/** Clothes are fetched the first time somebody puts them on; the runner is dressed again when they arrive. */
function fetchWear(f){
  if(MODELS[f]||wearFetching[f]||!window.KD_LOAD_MODEL) return; wearFetching[f]=true;
  window.KD_LOAD_MODEL(f).then(()=>{const d=window.KD_MODEL_DATA[f]; if(!d){setTimeout(()=>{wearFetching[f]=false;},8000);return;} delete window.KD_MODEL_DATA[f]; registerModels({[f]:d}); if(MODELS[f]&&R&&R.wants&&R.wants.includes(f)) rebuildRunner();});
}
/** How a hat sits on a body's head, measured once. A hat is worn along a tilted line, the forehead in front and the top of the ears
 *  behind (BRIM). The head and its hair are cut along
 *  that line: the hat is as wide and as deep as the cut (a, b: half of each; k: how boxy it is), and the hair above it is hidden. */
function headFit(mid){
  const M=MODELS[mid]; if(M.head) return M.head;
  const [yf,yb,yaw=0,roll=0,far=0.45,tuft=0]=BRIM[mid]||BRIM.raju, A=M.geo.attributes, P=A.position, I=M.geo.index.array, n=P.count, hb=M.bones.findIndex(b=>b.n==='Head'), on=new Uint8Array(n), L=new Float32Array(n*3);
  for(let i=0;i<n;i++){let w=0; for(const k of ['X','Y','Z','W']) if(A.skinIndex['get'+k](i)===hb) w+=A.skinWeight['get'+k](i); on[i]=w>0.55||(P.getY(i)>Math.min(yf,yb)-0.02&&P.getZ(i)>-0.12&&Math.abs(P.getX(i))<0.16)?1:0;}   // (a scan's hair may hang on other bones; nothing else is up there at rest)
  const H={at:new THREE.Vector3(0,(yf+yb)/2,0),q:new THREE.Quaternion(),a:0.1,b:0.1,k:1,top:0,hid:new Uint8Array(n)}, inv=new THREE.Quaternion(), v=new THREE.Vector3(), at=(a,t)=>a.sort((x,y)=>x-y)[Math.floor((a.length-1)*t)];
  for(let pass=0,tilt=0.16;pass<4;pass++){
    H.q.setFromEuler(new THREE.Euler(tilt,yaw,roll,'YXZ')); inv.copy(H.q).invert();
    for(let i=0;i<n;i++) if(on[i]) v.fromBufferAttribute(P,i).sub(H.at).applyQuaternion(inv).toArray(L,i*3);
    if(pass===3) break; const U=[],V=[];
    for(let t=0;t<I.length;t+=3) for(let e=0;e<3;e++){const i=I[t+e], j=I[t+(e+1)%3], y0=L[i*3+1], y1=L[j*3+1]; if(!on[i]||!on[j]||(y0<0)===(y1<0)) continue; const f=y0/(y0-y1), u=L[i*3]+(L[j*3]-L[i*3])*f, w=L[i*3+2]+(L[j*3+2]-L[i*3+2])*f; if(Math.hypot(u,w)<far){U.push(u);V.push(w);}}
    const u0=at(U.slice(),0.01), u1=at(U.slice(),0.99), v0=at(V.slice(),0.01), v1=at(V.slice(),0.99), cu=(u0+u1)/2, cv=(v0+v1)/2;
    H.a=(u1-u0)/2; H.b=(v1-v0)/2; H.k=clamp(at(U.map((u,i)=>Math.hypot((u-cu)/H.a,(V[i]-cv)/H.b)),0.985),1,1.13);
    H.at.add(v.set(cu,0,cv).applyQuaternion(H.q)); H.at.y=(yf+yb)/2; tilt=Math.atan2(yf-yb,H.b*2);
  }
  for(let i=0;i<n;i++) if(on[i]){const y=L[i*3+1]; const r=Math.hypot(L[i*3],L[i*3+2]); if((y>-0.006||(y>-tuft&&Math.abs(L[i*3])>H.a*0.93))&&r<far*1.05) H.hid[i]=1; if(Math.abs(L[i*3])<H.a*0.45&&Math.abs(L[i*3+2])<H.b*0.45) H.top=Math.max(H.top,y);}
  return M.head=H;
}
/** The small of a body's back, measured once: how far out it is at belt height. */
function waistBack(mid){
  const M=MODELS[mid]; if(M.waist) return M.waist; const P=M.geo.attributes.position, y0=(()=>{const i=M.bones.findIndex(b=>b.n==='LeftUpLeg'); const g=new THREE.Group(), o=M.bones.map(b=>{const x=new THREE.Object3D(); x.position.fromArray(b.t); x.quaternion.fromArray(b.q); return x;}); M.bones.forEach((b,k)=>(b.p>=0?o[b.p]:g).add(o[k])); g.updateMatrixWorld(true); return o[i].getWorldPosition(new THREE.Vector3()).y;})()+0.09;
  let z=0; for(let i=0;i<P.count;i++) if(Math.abs(P.getY(i)-y0)<0.04&&Math.abs(P.getX(i))<0.1) z=Math.max(z,P.getZ(i));
  return M.waist={y:y0,z};
}
/** The hats. fold: how much cloth there is round the head (metres); drop: how far the rim comes below the line; h: how tall, from the head it is on. */
const HATS={topi:{model:'topi',fold:0.005,drop:0.011,h:H=>clamp(H.top+0.024,H.b*0.98,H.b*1.3)},
  beanie:{model:'beanie',fold:0.016,drop:0.032,h:H=>Math.max((H.top+0.05)*1.1,H.a*1.42)}, ribbed:{model:'beanie2',fold:0.018,drop:0.022,h:H=>Math.max((H.top+0.04)*1.12,H.a*1.42)},
  // the balaclava comes down over the face: sized so its eye slit sits where this body's sunglasses go (eyes: how high up the mask the slit is), a little deeper for the nose
  balaclava:{model:'balaclava',fit:{w:1,ry:Math.PI},fold:0.014,eyes:0.52,deep:1.12},
  // a cap: crown is how much of its depth is the crown (the rest is the peak, out in front), so only the crown is sized to the head
  snapback:{model:'snapback',fit:{w:1,ry:Math.PI},fold:0.012,drop:0.018,crown:0.62,h:H=>Math.max((H.top+0.03)*1.05,H.a*1.2)},
  paddy:{model:'paddy',fit:{w:1,ry:Math.PI},fold:0.014,drop:0.03,crown:0.84,h:H=>Math.max((H.top+0.03)*1.12,H.a*1.05)}};
/** A hat as a thing to hang on a body's head (rig.holder('Head')). */
function hatOn(id,mid){
  const T=HATS[id], H=headFit(mid), g=modelGeo(T.model,T.fit||{w:1}), b=g.boundingBox, mt=MODELS[T.model].mat, m=new THREE.Mesh(g,mt===VC?RUNNER_MAT_DS:mt), o=new THREE.Group();
  if(T.eyes){const FF=FACE_FIT[mid]||FACE_FIT.raju, top=H.top+T.fold, eye=FF.shades[1]-H.at.y, tall=(top-eye)/(1-T.eyes), sy=tall/(b.max.y-b.min.y);
    m.scale.set(2*(H.a*H.k+T.fold)/(b.max.x-b.min.x),sy,2*(H.b*H.k+T.fold)*T.deep/(b.max.z-b.min.z)); m.position.y=top-tall-b.min.y*sy;}
  else{m.scale.set(2*(H.a*H.k+T.fold)/(b.max.x-b.min.x),T.h(H)/(b.max.y-b.min.y),2*(H.b*H.k+T.fold)/(b.max.z-b.min.z)); m.position.y=-T.drop;
    if(T.crown){const dz=(b.max.z-b.min.z)*T.crown, sz=2*(H.b*H.k+T.fold)/dz; m.scale.z=sz; m.position.z=-(b.max.z-dz/2)*sz;}}   // the crown on the head, the peak sticking out in front
  o.add(m); o.position.copy(H.at); o.quaternion.copy(H.q); m.userData.keep=o.userData.keep=true; return o;
}
/** Shoes: one model worn on the right foot and mirrored for the left. long, wide, tall: how much bigger than the bare foot; high: but never taller than this many times its own shape (a foot that goes far up the ankle doesn't make it a boot). */
const BACK={w:1,ry:Math.PI};   // a shoe's toes to -z
const SHOES={vans:{model:'vans',fit:BACK,long:1.12,wide:1.2,tall:1.0}, trail:{model:'trail',fit:BACK,long:1.14,wide:1.2,tall:1.08,high:1.12}, whites:{model:'whites',fit:BACK,long:1.12,wide:1.18,tall:1.04,high:1.12},
  airlow:{model:'local/wear/airlow',fit:BACK,long:1.12,wide:1.2,tall:1.06,high:1.15},
  // heels: the foot stands on its toes in them. ankle: where the ankle joint sits in the shoe's box (up, and from the heel forwards), foot: the bare foot
  // drawn inside, as slices from the shin to the toes [up, forwards, half width, half thickness] in the shoe's own size (its length is 1)
  jewel:{model:'jewel',fit:BACK,long:0.9,wide:1.25,heel:{ankle:[0.83,0.2],foot:[[1.12,0.2,0.135,0.16],[0.9,0.2,0.13,0.16],[0.74,0.21,0.14,0.185],[0.55,0.33,0.135,0.15],[0.35,0.5,0.145,0.11],[0.2,0.66,0.17,0.08],[0.135,0.8,0.175,0.055],[0.12,0.93,0.12,0.035]]}},
  redheel:{model:'redheel',fit:BACK,long:0.95,wide:1.15,heel:{ankle:[0.97,0.19],foot:[[1.22,0.2,0.135,0.16],[1.02,0.2,0.13,0.16],[0.86,0.22,0.135,0.17],[0.66,0.34,0.13,0.13],[0.48,0.5,0.14,0.1],[0.32,0.66,0.14,0.06]]}}};
/** Each foot, measured once: the box round the parts its foot and toe bones carry (model metres), and those points, to hide under a shoe. */
function feetFit(mid){
  const M=MODELS[mid]; if(M.feet) return M.feet; const A=M.geo.attributes, P=A.position, n=P.count, F={hid:new Uint8Array(n)};
  for(const s of ['Left','Right']){
    const bs=M.bones.map((b,i)=>new RegExp('^'+s+'(Foot|Toe)').test(b.n)?i:-1).filter(i=>i>=0), lo=[9,9,9], hi=[-9,-9,-9];
    for(let i=0;i<n;i++){let w=0; for(const k of ['X','Y','Z','W']) if(bs.includes(A.skinIndex['get'+k](i))) w+=A.skinWeight['get'+k](i);
      if(w>0.5){F.hid[i]=1; const v=[P.getX(i),P.getY(i),P.getZ(i)]; for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]); hi[k]=Math.max(hi[k],v[k]);}}}
    const at=new THREE.Vector3(), up=[]; for(let i=M.bones.findIndex(b=>b.n===s+'Foot');i>=0;i=M.bones[i].p) up.unshift(i); const q=new THREE.Quaternion(); for(const i of up){at.add(_v.fromArray(M.bones[i].t).applyQuaternion(q)); q.multiply(_q.fromArray(M.bones[i].q));}
    F[s]={lo,hi,joint:at.toArray()};   // joint: the ankle
  }
  return M.feet=F;
}
/** A shoe for one foot, in the body's own metres, to hang on rig.holder(side+'Foot'). */
function shoeOn(id,mid,side){
  const T=SHOES[id], F=feetFit(mid)[side]; if(T.heel) return heelOn(T,mid,side,F);
  const g=modelGeo(T.model,T.fit), b=g.boundingBox, mt=MODELS[T.model].mat, m=new THREE.Mesh(g,mt===VC?RUNNER_MAT_DS:mt);
  const sz=(F.hi[2]-F.lo[2])*T.long/(b.max.z-b.min.z), sx=Math.min((F.hi[0]-F.lo[0])*T.wide/(b.max.x-b.min.x),sz*(T.high||9)*1.15), sy=Math.min((F.hi[1]-F.lo[1])*T.tall/(b.max.y-b.min.y),sz*(T.high||9));
  m.scale.set(side==='Left'?-sx:sx,sy,sz);
  m.position.set((F.lo[0]+F.hi[0])/2-(b.min.x+b.max.x)/2*m.scale.x, F.lo[1]-0.004-b.min.y*sy, (F.lo[2]+F.hi[2])/2-(b.min.z+b.max.z)/2*sz);
  m.userData.keep=true; m.userData.top=F.lo[1]+(b.max.y-b.min.y)*sy; return m;
}
/** The colour of a body's ankles (skin, or what it wears there), for a foot that shows in an open shoe. */
function ankleTone(mid){
  const M=MODELS[mid]; if(M.tone) return M.tone; if(LOCAL_RUNNERS[mid]&&LOCAL_RUNNERS[mid].tone) return M.tone=new THREE.Color(LOCAL_RUNNERS[mid].tone).toArray(); const A=M.geo.attributes, c=[0,0,0], J=feetFit(mid).Left.joint; let n=0;
  for(let i=0;i<A.position.count;i++) if(Math.abs(A.position.getY(i)-J[1]-0.01)<0.025&&Math.hypot(A.position.getX(i)-J[0],A.position.getZ(i)-J[2])<0.075){c[0]+=A.color.getX(i);c[1]+=A.color.getY(i);c[2]+=A.color.getZ(i);n++;}
  const u=A.color.normalized&&A.color.array instanceof Uint8Array?1/255:1; return M.tone=c.map(x=>x/(n||1)*u);
}
/** A heel, with the pointed foot inside it. userData.lift: how much higher it makes its wearer stand. */
function heelOn(T,mid,side,F){
  const M=MODELS[mid], K=T.heel, g=modelGeo(T.model,T.fit), b=g.boundingBox, L=b.max.z-b.min.z, H=b.max.y-b.min.y, s=(F.hi[2]-F.lo[2])*T.long/L, J=F.joint, o=new THREE.Group(), mir=side==='Left'?-1:1;
  const put=m=>{m.userData.keep=true; m.scale.set(mir*s*T.wide,s,s); m.position.set(J[0]-(b.min.x+b.max.x)/2*mir*s*T.wide,J[1]-(b.min.y+K.ankle[0]*H)*s,J[2]-(b.max.z-K.ankle[1]*L)*s); o.add(m);};
  put(new THREE.Mesh(g,MODELS[T.model].mat===VC?RUNNER_MAT_DS:MODELS[T.model].mat));
  const key='foot:'+T.model; let f=M[key]; if(!f){   // a tube through the slices, each square to the way the foot runs
    const N=12, S=K.foot, c=(b.min.x+b.max.x)/2, pos=[], ix=[], at=S.map(([y,z])=>[b.min.y+y*H,b.max.z-z*L]);
    S.forEach(([,,rx,rt],i)=>{const a=at[Math.max(0,i-1)], d=at[Math.min(S.length-1,i+1)], ty=d[0]-a[0], tz=d[1]-a[1], l=Math.hypot(ty,tz); for(let j=0;j<N;j++){const u=j/N*Math.PI*2, w=Math.sin(u)*rt*L; pos.push(c+Math.cos(u)*rx*L/T.wide,at[i][0]-tz/l*w,at[i][1]+ty/l*w);}});
    for(let i=0;i<S.length-1;i++) for(let j=0;j<N;j++){const p=i*N+j, q=i*N+(j+1)%N; ix.push(p,q,p+N,q,q+N,p+N);}
    const e=(S.length-1)*N, z=S.length-1; pos.push(c,at[z][0],at[z][1]-S[z][3]*L); for(let j=0;j<N;j++) ix.push(e+j,e+(j+1)%N,S.length*N);
    f=M[key]=new THREE.BufferGeometry(); f.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); f.setIndex(ix); f.computeVertexNormals(); const t=ankleTone(mid), C=[]; for(let i=0;i<pos.length/3;i++) C.push(...t); f.setAttribute('color',new THREE.Float32BufferAttribute(C,3));}
  put(new THREE.Mesh(f,RUNNER_MAT_DS)); o.userData.keep=true; o.userData.lift=F.lo[1]-(J[1]-K.ankle[0]*H*s); return o;
}
function buildRaju(outfit,id,wear={}){
  const mid=RIG_OF(id), L=LOOKS[id][outfit]||LOOKS[id].classic, M=MODELS[mid], FF=FACE_FIT[mid]||FACE_FIT.raju;
  // what is worn over the outfit: garments hide the parts of the body they cover, and so does a hat
  const wants=['top','legs'].filter(s=>wear[s]).map(s=>wearFile(wear[s],mid)), have=wants.filter(f=>MODELS[f]); if(wear.feet&&SHOES[wear.feet]&&SHOES[wear.feet].model.includes('/')) wants.push(SHOES[wear.feet].model); wants.forEach(fetchWear);
  const hatName=wear.head||(L.hat==='topi'?'topi':null), hatId=hatName&&HATS[hatName]&&MODELS[HATS[hatName].model]?hatName:null, HD=hatId?headFit(mid):null;   // (Rajesh Dai's daura suruwal comes with its own topi)
  const shoeId=wear.feet&&SHOES[wear.feet]&&MODELS[SHOES[wear.feet].model]?wear.feet:null, FT=shoeId?feetFit(mid):null;   // shoes hide the feet they go on
  let hid=null; if(have.length||HD||FT){hid=new Uint8Array(M.geo.attributes.position.count); for(const f of have){const b=MODELS[f].hide; if(b) for(let i=0;i<hid.length;i++) if(b[i>>3]>>(i&7)&1) hid[i]=1;}
    if(HD) for(let i=0;i<hid.length;i++) if(HD.hid[i]) hid[i]=1;
    if(FT){const T=SHOES[shoeId], y=T.heel?FT.Left.joint[1]+0.035:Math.max(...['Left','Right'].map(s=>shoeOn(shoeId,mid,s).userData.top))-0.03, P=M.geo.attributes.position; for(let i=0;i<hid.length;i++) if(FT.hid[i]&&P.getY(i)<y) hid[i]=1;}}   // (what reaches above a low shoe is left: a sock, a trouser's end)
  const root=new THREE.Group(), rig=skinnedRig(mid,rajuColours(M,L),SKIN_MAT,SKIN_OUTLINE,hid), body=rig.body; root.add(body);
  const {ix,restW}=rig, bones=rig.bones, hulls=[rig.hull];
  for(const f of have){const J=MODELS[f].geo; for(const [mat,show] of [[clothMat(MODELS[f]),true],[SKIN_OUTLINE,false]]){const m=new THREE.SkinnedMesh(J,mat); m.userData.keep=true; m.frustumCulled=false; m.visible=show; body.add(m); m.bind(rig.mesh.skeleton,rig.mesh.bindMatrix); if(!show) hulls.push(m);}}
  if(L.jacket&&MODELS[L.jacket]&&!wear.top){   // a garment skinned to this runner's skeleton: bound to the same bones, so it moves with her
    const J=MODELS[L.jacket].geo, jg=new THREE.BufferGeometry();
    for(const k of ['position','normal','color','skinIndex','skinWeight']) jg.setAttribute(k,J.attributes[k]); jg.setIndex(J.index);
    for(const [mat,show] of [[SKIN_MAT,true],[SKIN_OUTLINE,false]]){const m=new THREE.SkinnedMesh(jg,mat); m.frustumCulled=false; m.visible=show; body.add(m); m.bind(rig.mesh.skeleton,rig.mesh.bindMatrix); if(!show) hulls.push(m);}}
  // another body: shift whatever is placed for Raju by how far this model's bone sits from his
  const holder=n=>{const h=rig.holder(n); if(!RAJU_AT[n]) return h; const o=new THREE.Group(); o.position.copy(rig.restP[ix(n)]).sub(_v.fromArray(RAJU_AT[n])); h.add(o); return o;};
  const addKit=(h,k,mat)=>{if(!k.parts.length)return;const m=new THREE.Mesh(mergeParts(k.parts),mat);h.add(m);const o=new THREE.Mesh(m.geometry,OUTLINE_MAT);o.visible=false;h.add(o);hulls.push(o);};
  const hips=holder('Hips'), headH=holder('Head'), chestH=holder('Spine2');
  const faceH=rig.holder('Head'), neckH=rig.holder('Spine2');   // face and neck things: placed on this body's own measurements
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
  let hat=null; if(HD){hat=hatOn(hatId,mid); faceH.add(hat);}   // sized to this head
  let lift=0; if(FT) for(const s of ['Left','Right']){const o=shoeOn(shoeId,mid,s); lift=Math.max(lift,o.userData.lift||0); rig.holder(s+'Foot').add(o);}   // sized to these feet
  if(wear.belt==='khukuri'&&MODELS.khukuri){   // a khukuri in its sheath, tucked into the back of the belt the way it is worn
    const k=new THREE.Mesh(modelGeo('khukuri',{h:0.42}),RUNNER_MAT_DS), w=waistBack(mid); k.userData.keep=true; const h=rig.holder('Hips'), g=new THREE.Group(); k.position.y=-0.17; g.add(k); g.rotation.set(-0.12,0,1.12); g.position.set(0.0,w.y+0.02,w.z+(wear.top?0.045:wear.legs?0.03:0.018)); h.add(g);}
  const face=FF.eyes?buildFace(faceH,FF.eyes):null;
  const SF=SUIT_FIT[mid]||SUIT_FIT.raju, cape=addHeroSuit(holder('Spine2'),chestH,SF.w,0.74); cape.position.set(...SF.cape); cape.userData.emblem.position.set(...SF.emblem);
  let selfie=null;
  if(wear.hand==='selfie'){const hb=bones[ix('RightHand')];
    selfie=new THREE.Group();hb.add(selfie);
    const real=modelGeo('selfie',{h:0.84});   // the stick hangs down along the arm, so raised it points up and out, the phone looking back at the runner
    if(real){const m=new THREE.Mesh(real,RUNNER_MAT_DS); m.userData.keep=true; m.rotation.x=Math.PI; m.position.y=0.02; selfie.add(m); const s=new Kit(); s.box(0.15,0.075,0.003,0x8fd0ff,0,-0.777,-0.03); selfie.add(s.build(RUNNER_MAT));}
    else{const k=new Kit(); k.cyl(0.012,0.62,0x222222,0,-0.33,0,8); k.box(0.09,0.16,0.012,0x111111,0,-0.68,0); k.box(0.075,0.13,0.004,0x6ec6ff,0,-0.68,-0.008); selfie.add(k.build(RUNNER_MAT));}
    selfie.userData.hand=ix('RightHand');}
  // pose controls (not in the scene): the same shape as the hand-built rig
  const G=()=>new THREE.Group(), legs=[0,1].map(()=>({hip:G(),knee:G(),ankle:G()})), arms=[0,1].map(()=>({sh:G(),el:G()})), head=G();
  const LR=['Left','Right'], align=LR.map(rig.armDown);
  if(selfie){const h=selfie.userData.hand;selfie.quaternion.copy(align[1]).multiply(restW[h]).invert();}  // the stick hangs along the lowered arm
  const chains=[['Head',[head]]];
  LR.forEach((p,s)=>{const l=legs[s],a=arms[s];chains.push([p+'UpLeg',[l.hip]],[p+'Leg',[l.hip,l.knee]],[p+'Foot',[l.hip,l.knee,l.ankle]],[p+'Arm',[a.sh],align[s]],[p+'ForeArm',[a.sh,a.el],align[s]]);});
  if(lift) bones[0].position.y+=lift;   // up on their heels
  const sync=rig.drive(chains);
  return {root,body,legs,arms,head,braid:null,shawlTail:null,hat,plate:null,selfie,girl:false,hulls,cape,sync,skinned:rig.mesh,rig,rigId:mid,face,wants,move:wear.move||null};
}
/** Guddu (owner's pick, 15 Dec 2026): a momo-delivery boy who rides his scooter instead of running. Allen.Michael drew him
 *  in Quill as a frame-by-frame cartoon with no skeleton; one frame (the exhaust puffs cut off) is his single mesh, so
 *  rideScooter moves the whole scooter. The legs, arms and head here are pose controls nobody reads, so poseRunner's run
 *  cycle can run over him unchanged. Fitted 1.6 m tall to the top of his helmet camera, turned to face up the road. */
const RIDE_FIT={ry:Math.PI,h:1.6};
// the drawing's own flat colours, exactly as painted (no shading, no filmic tone); rideScooter dims them at night. Both sides: Quill strokes have no inside
const RIDER_MAT=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
/** Where a balaclava goes on him, worn under the helmet as riders do against the dust. His helmet is narrower than his drawn face, so only
 *  the mask's lower part is worn (band: 0-1 of its height, from the hem to its temples). at: heights up the mask (0-1) and where on him they
 *  go, in the fitted model's metres: the hem in his collar, the mouth hole over his mouth, the eye slit's lower edge just under his goggles'
 *  rim (brow) so the lenses show whole, the temples up to his helmet. His face is a cartoon's, wider at the jowls than at the brow, so no one
 *  size fits it: wrapFace hugs the mask round it, gap out from the skin, round the head's upright middle line (ax, az). */
const RIDE_MASK={band:[0.03,0.58],at:[[0.03,0.82],[0.32,1.07],[0.48,1.185],[0.58,1.245]],brow:1.18,gap:0.012,ax:-0.025,az:-0.18};
/** Hugs a band of mask round his drawn face, as knit stretches: each point keeps its height up the mask (moved to where F.at puts it) and
 *  its bearing round the head, and goes F.gap out from the farthest skin at that height and bearing (skin: the drawing's beige and pink
 *  strokes, so the helmet strap and the shirt don't count). */
function wrapFace(band,g,F){
  const at=F.at, y0=at[0][1], y1=at[at.length-1][1], NY=16, NA=32, TAU=Math.PI*2, reach=new Float32Array(NY*NA), p=g.attributes.position, c=g.attributes.color, k=c.normalized?1/255:1;
  for(let i=0;i<p.count;i++){
    const row=Math.round((p.getY(i)-y0)/(y1-y0)*(NY-1)), dx=p.getX(i)-F.ax, dz=p.getZ(i)-F.az, r=Math.hypot(dx,dz);
    if(row<0||row>=NY||r>0.3) continue;
    const R=c.getX(i)*k, G=c.getY(i)*k, B=c.getZ(i)*k; if(!(R>0.55&&G>0.4&&B>0.3&&R-G<0.35&&R-B>0.08)) continue;
    const j=row*NA+((Math.round(Math.atan2(dz,dx)/TAU*NA)%NA)+NA)%NA; if(r>reach[j]) reach[j]=r;
  }
  for(let y=0;y<NY;y++){   // bearings no skin was drawn at (under the helmet, behind the collar) take the nearest either side
    const R=reach.subarray(y*NA,y*NA+NA); if(!R.some(r=>r)) continue;
    for(let a=0;a<NA;a++) if(!R[a]){let b=a,f=a; while(!R[(b+NA)%NA]) b--; while(!R[f%NA]) f++; R[a]=R[(b+NA)%NA]+(R[f%NA]-R[(b+NA)%NA])*(a-b)/(f-b);}
  }
  for(let y=NY-2;y>=0;y--) if(!reach[y*NA]) reach.copyWithin(y*NA,(y+1)*NA,(y+2)*NA);   // a row with no skin at all takes its neighbour's
  for(let y=1;y<NY;y++) if(!reach[y*NA]) reach.copyWithin(y*NA,(y-1)*NA,y*NA);
  const top=Math.floor((F.brow-y0)/(y1-y0)*(NY-1));   // above his goggles' rim his head only narrows, and the glints painted on the lenses are skin-coloured
  for(let y=top+1;y<NY;y++) for(let a=0;a<NA;a++) reach[y*NA+a]=Math.min(reach[y*NA+a],reach[top*NA+a]);
  const near=reach.map((_,j)=>{const y=j/NA|0, a=j%NA; let m=0;   // the farthest of each spot's neighbours, so no skin pokes through between two
    for(let dy=-1;dy<=1;dy++) for(let da=-1;da<=1;da++) if(y+dy>=0&&y+dy<NY) m=Math.max(m,reach[(y+dy)*NA+(a+da+NA)%NA]); return m;});
  const o=band.clone(), q=o.attributes.position, bb=band.boundingBox, cx=(bb.min.x+bb.max.x)/2, cz=(bb.min.z+bb.max.z)/2, n=(y,a)=>near[y*NA+a];
  for(let i=0;i<q.count;i++){
    const t=F.band[0]+(q.getY(i)-bb.min.y)/(bb.max.y-bb.min.y)*(F.band[1]-F.band[0]), j=Math.min(at.length-1,Math.max(1,at.findIndex(e=>e[0]>=t))), [ta,ya]=at[j-1], [tb,yb]=at[j];
    const Y=ya+(yb-ya)*Math.min(1,Math.max(0,(t-ta)/(tb-ta))), th=Math.atan2(q.getZ(i)-cz,q.getX(i)-cx), fy=(Y-y0)/(y1-y0)*(NY-1), fa=(th/TAU*NA+NA)%NA;
    const r0=Math.min(NY-2,fy|0), a0=fa|0, a1=(a0+1)%NA, u=fy-r0, v=fa-a0, r=(n(r0,a0)*(1-v)+n(r0,a1)*v)*(1-u)+(n(r0+1,a0)*(1-v)+n(r0+1,a1)*v)*u+F.gap;
    q.setXYZ(i,F.ax+Math.cos(th)*r,Y,F.az+Math.sin(th)*r);
  }
  o.computeBoundingBox(); return o;
}
/** The band of a model between two heights (0-1 of its own height), cut cleanly: triangles across a line are clipped to it. */
function bandPart(g,[lo,hi]){
  const bb=g.boundingBox, H=bb.max.y-bb.min.y, y0=bb.min.y+H*lo, y1=bb.min.y+H*hi, I=g.index?g.index.array:null, names=Object.keys(g.attributes), A=names.map(n=>g.attributes[n]), out=names.map(()=>[]), pi=names.indexOf('position');
  const unit=a=>!a.normalized?1:a.array instanceof Uint8Array?1/255:a.array instanceof Uint16Array?1/65535:a.array instanceof Int8Array?1/127:a.array instanceof Int16Array?1/32767:1;
  const vtx=i=>A.map(a=>{const r=[],u=unit(a); for(let k=0;k<a.itemSize;k++) r.push(a.array[i*a.itemSize+k]*u); return r;});
  const mix=(p,q,f)=>p.map((a,j)=>a.map((x,k)=>x+(q[j][k]-x)*f)), put=v=>v.forEach((a,j)=>out[j].push(...a)), n=I?I.length:A[pi].count;
  const clip=(poly,y,below)=>{const o=[]; for(let e=0;e<poly.length;e++){const a=poly[e], b=poly[(e+1)%poly.length], ia=(a[pi][1]<y)===below, ib=(b[pi][1]<y)===below;
    if(ia) o.push(a); if(ia!==ib) o.push(mix(a,b,(y-a[pi][1])/(b[pi][1]-a[pi][1])));} return o;};
  for(let t=0;t<n;t+=3){
    const poly=clip(clip([0,1,2].map(e=>vtx(I?I[t+e]:t+e)),y1,true),y0,false);
    for(let k=1;k+1<poly.length;k++){put(poly[0]); put(poly[k]); put(poly[k+1]);}
  }
  const o=new THREE.BufferGeometry(); names.forEach((nm,j)=>o.setAttribute(nm,new THREE.Float32BufferAttribute(out[j],A[j].itemSize))); o.computeBoundingBox(); return o;
}
const MASK_FIT={w:1,ry:Math.PI};   // the balaclava's eye slit to the front
function buildRider(id,wear={}){
  const root=new THREE.Group(), body=new THREE.Group(), ride=new THREE.Group(), g=modelGeo(RIG_OF(id),RIDE_FIT); root.add(body); body.add(ride);
  const m=new THREE.Mesh(g,RIDER_MAT), hull=new THREE.Mesh(g,OUTLINE_MAT); hull.visible=false; m.userData.keep=hull.userData.keep=true; ride.add(m,hull);
  if(wear.head==='balaclava'&&MODELS.balaclava){   // painted flat like the rest of him; fitted once, then kept
    const M=MODELS.balaclava, k=new THREE.Mesh(M.worn||(M.worn=wrapFace(bandPart(modelGeo('balaclava',MASK_FIT),RIDE_MASK.band),g,RIDE_MASK)),RIDER_MAT);
    k.userData.keep=true; ride.add(k);}
  const G=()=>new THREE.Group(), legs=[0,1].map(()=>({hip:G(),knee:G(),ankle:G()})), arms=[0,1].map(()=>({sh:G(),el:G()}));
  return {root,body,legs,arms,head:G(),braid:null,shawlTail:null,hat:null,plate:null,selfie:null,girl:false,hulls:[hull],cape:null,sync:null,skinned:null,rig:null,rigId:RIG_OF(id),face:null,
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
/** On the runner screen you can try on an outfit or a piece of clothing you don't own yet: {runner, outfit} or {runner, wear}. Cleared when you leave the screen. */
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
  const trying=id&&tryOn&&tryOn.runner===id?tryOn:{}, fit=trying.outfit||(id&&KDCore.outfitOf(SAVE,id)), wear=id?KDCore.wearing(SAVE,id,fit):{}; if(trying.wear&&KDCore.suits(id,fit,trying.wear)) wear[KDCore.CLOTHES[trying.wear].slot]=trying.wear;
  R=id?(RUNNERS[id].ride?buildRider(id,wear):buildRaju(fit,id,wear)):buildRunner('aarav','classic'); R.who=id; R.root.rotation.y=ry; player.add(R.root);   // facing the way the last one did, so nobody spins round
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
const pup=buildDog(0xd9b077,1.15); pup.g.visible=false;   // a hand-built stand-in, swapped for the real one when its model is there (09-obstacles.js)
/** The dog who runs with you (the owner's pick, 16 Dec 2026, in the place of the cartoon pup): a grown Labrador on bones of our own (tools/dog.mjs).
 *  A gallop is drawn from the paws up: each paw follows its path over the ground (forward and up, metres from where it stands; the first
 *  30% of a stride it is down), the last joint's angle is given too, and the two joints above it are worked out from that. */
const GAIT={hind:{t:[0,0.3,0.42,0.6,0.8,0.92],f:[0.27,-0.29,-0.36,-0.14,0.2,0.32],y:[0,0,0.09,0.17,0.12,0.05],a:[0.5,-0.5,-1.15,-0.8,0.3,0.6]},
  fore:{t:[0,0.3,0.42,0.6,0.8,0.92],f:[0.26,-0.25,-0.31,-0.12,0.2,0.32],y:[0,0,0.1,0.2,0.19,0.08],a:[0.6,0.0,-1.15,-1.5,-0.2,0.6]}};
function gaitAt(T,v,p){   // a smooth closed curve through the keys; straight while the paw is down
  const n=T.length; p-=Math.floor(p); let i=n-1; while(i>0&&p<T[i]) i--; const k=q=>v[(q+n)%n], at=q=>T[(q+n)%n]+Math.floor(q/n), u=(p-at(i))/(at(i+1)-at(i)); if(!i) return k(0)+(k(1)-k(0))*u;
  const h=at(i+1)-at(i), s0=(k(i+1)-k(i-1))/(at(i+1)-at(i-1))*h, s1=(k(i+2)-k(i))/(at(i+2)-at(i))*h, u2=u*u, u3=u2*u; return (2*u3-3*u2+1)*k(i)+(u3-2*u2+u)*s0+(3*u2-2*u3)*k(i+1)+(u3-u2)*s1;
}
/** The dog on its bones: D.g (the group to place), D.b (bones by name), D.leg (each leg's joints at rest: where, how long, which way). Null until the model is there. */
function labDog(){
  const M=MODELS.labdog; if(!M||!M.bones) return null; const fur=M.mat.map?new THREE.MeshStandardMaterial({map:M.mat.map,vertexColors:true,roughness:0.8,metalness:0,skinning:true}):SKIN_MAT;
  const rig=skinnedRig('labdog',null,fur,null), D={g:new THREE.Group(),b:{},legs:[],tail:new THREE.Group(),ph:0,mix:0,leg:{}}; D.g.add(rig.body); D.g.visible=false; for(const b of rig.bones) D.b[b.name]=b;
  const P=n=>rig.restP[rig.ix(n)], seg=(a,b)=>{const f=a.z-b.z, y=b.y-a.y; return {l:Math.hypot(f,y),a:Math.atan2(f,-y)};};
  D.shade=dogShadow(D.g,0.62,1.35); D.rear=P('Rear').clone(); D.chest=P('Chest').clone();
  for(const k of ['Hl','Hr','Fl','Fr']){const toe=P(k+'3').clone().add(new THREE.Vector3(0,-P(k+'3').y+0.012,k[0]==='H'?-0.066:-0.082)), J=[P(k),P(k+'2'),P(k+'3'),toe]; D.leg[k]={at:J[0].clone(),toe,s:[seg(J[0],J[1]),seg(J[1],J[2]),seg(J[2],J[3])]};}
  return D;
}
/** A soft shadow under a dog, kept on the ground while the dog leaps. */
function dogShadow(g,w,l){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),shadow.material.clone()); m.rotation.x=-Math.PI/2; m.position.y=0.015; g.add(m); return (hop)=>{m.position.y=0.015-hop; m.material.opacity=clamp(1-hop*1.4,0.25,0.9);};}
const DOG_LAG={Hl:0,Hr:0.1,Fl:0.43,Fr:0.55};   // when in the stride each paw comes down
function poseDog(D,dt,t,run,air){
  const B=D.b, s=Math.sin, c=Math.cos, TAU=Math.PI*2; D.mix+=(run-D.mix)*damp(7,dt); const m=D.mix, n=1-m, u=D.ph-Math.floor(D.ph);
  D.ph+=dt*(1.65+clamp(speed,0,32)*0.045)*(air&&u>0.36&&u<0.5?0.12:1)*(0.3+0.7*m);   // in the air it holds the stretched-out moment
  const p=D.ph, g=c(TAU*(p-0.95)), pitch=0.1*c(TAU*(p-0.38)), rear=m*(pitch+0.2*g), chest=m*-0.34*g, breath=n*s(t*2.4), drop=m*(-0.035+0.028*c(TAU*2*(p-0.93)));
  B.Rear.position.set(D.rear.x,D.rear.y+drop,D.rear.z); B.Rear.rotation.x=rear; B.Chest.rotation.x=chest+0.008*breath;
  // where the hips and shoulders are now (f: forward, y: up)
  const turnBy=(f,y,a)=>[f*c(a)-y*s(a),y*c(a)+f*s(a)], rf=-D.rear.z, ry=D.rear.y+drop, [cf,cy]=turnBy(-D.chest.z-rf,D.chest.y-D.rear.y,rear);
  for(const k in D.leg){const L=D.leg[k], hind=k[0]==='H', G=hind?GAIT.hind:GAIT.fore, q=p-DOG_LAG[k], body=hind?rear:rear+chest, [jf,jy]=hind?turnBy(-L.at.z-rf,L.at.y-D.rear.y,rear):turnBy(-L.at.z+D.chest.z,L.at.y-D.chest.y,rear+chest);
    const f0=rf+(hind?0:cf)+jf, y0=ry+(hind?0:cy)+jy, a3=gaitAt(G.t,G.a,q), tf=-L.toe.z+gaitAt(G.t,G.f,q)-L.s[2].l*s(a3), ty=L.toe.y+Math.max(0,gaitAt(G.t,G.y,q))+L.s[2].l*c(a3), l1=L.s[0].l, l2=L.s[1].l;
    const df=tf-f0, dy=ty-y0, d=clamp(Math.hypot(df,dy),Math.abs(l1-l2)+0.03,(l1+l2)*0.992), A=Math.atan2(df,-dy), al=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)), a1=hind?A+al:A-al, a2=Math.atan2(s(A)*d-s(a1)*l1,c(A)*d-c(a1)*l1);
    const w1=a1-L.s[0].a, w2=a2-L.s[1].a, w3=a3-L.s[2].a; B[k].rotation.x=m*(w1-body); B[k+'2'].rotation.x=m*(w2-w1); B[k+'3'].rotation.x=m*(w3-w2);}
  const look=n*(s(t*0.6)*0.4+s(t*1.7)*0.1), held=rear+chest, pant=0.012*s(t*17); B.Neck.rotation.set(m*-0.22-held*0.55+n*0.03*s(t*0.9),look*0.55,0); B.Head.rotation.set(m*0.2-held*0.4+pant+n*0.05*s(t*0.8+2),look*0.6,n*0.14*s(t*0.75+1));
  for(const [k,o] of [['l',1],['r',-1]]){const flap=s(TAU*(p-0.05)+(o>0?0:0.4)); B['Ear'+k].rotation.set(m*(-0.28-0.3*flap),0,o*(m*(0.3+0.26*flap)+n*0.03*s(t*2.3+o)));}
  const wag=s(t*(m>0.5?10:12))*(n*0.5+m*0.16); B.Tail.rotation.set(-0.1-m*(0.42+0.12*s(TAU*p+0.6)),wag,0); B.Tail2.rotation.set(-0.12-m*(0.1+0.2*s(TAU*p-0.5)),wag*0.8,0);
}
/** The second puppy, a Labrador (the owner's pick, 16 Dec 2026): a skinned model with its own bones (tools/pup.mjs), so it really
 *  gallops. Fetched the first time it is switched on (Extras, on the runner screen). */
const lab={g:null,ph:0,x:null,mix:0,b:null};
function labPup(){
  if(lab.g) return lab; if(!MODELS.labrador){fetchWear('labrador'); return null;}
  const rig=skinnedRig('labrador',null,SKIN_MAT,null); lab.g=new THREE.Group(); lab.g.add(rig.body); lab.shade=dogShadow(lab.g,0.5,0.95); lab.g.visible=false; scene.add(lab.g);
  lab.b={}; for(const b of rig.bones) lab.b[b.name]=b; lab.at=rig.bones[0].position.clone(); return lab;
}
/** run 0..1: from standing (tail going, looking about) to a gallop: the hind pair pushes while the front pair reaches, the back bends between them. */
function poseLab(dt,t,run){
  const B=lab.b, c=Math.cos, s=Math.sin, up=Math.max; lab.mix+=(run-lab.mix)*damp(8,dt); const m=lab.mix, n=1-m; lab.ph+=dt*(5+clamp(speed,0,30)*0.42)*(0.25+m)*1.35; const p=lab.ph;
  for(const [k,side,f,h] of [['l',1,0,0.45],['r',-1,0.5,0]]){const a=p+f, z=p+Math.PI*0.92+h;
    B['F'+k].rotation.set(m*(0.12+0.82*s(a)),0,0); B['F'+k+'2'].rotation.x=m*(-up(0,c(a))*1.25); B['F'+k+'3'].rotation.x=m*(-up(0,c(a-0.3))*0.7);
    B['H'+k].rotation.set(m*(0.02+0.78*s(z)),0,0); B['H'+k+'2'].rotation.x=m*(-0.1-up(0,c(z))*0.85); B['H'+k+'3'].rotation.x=m*(0.05+up(0,c(z))*0.95);
    B['Ear'+k].rotation.set(m*(0.25+0.3*s(p*2+side)),0,side*(m*(0.35+0.25*s(p*2))+n*0.05*s(t*2.1+side)));}
  B.Rear.position.y=lab.at.y+m*(0.02+0.035*s(p+2.4)); B.Rear.rotation.x=m*(0.05+0.17*s(p+Math.PI*0.92)); B.Chest.rotation.x=m*(-0.06-0.3*s(p+Math.PI*0.92+0.35));
  const look=n*(s(t*0.7)*0.45+s(t*1.9)*0.12); B.Neck.rotation.set(m*(-0.2+0.12*s(p)),look*0.5,0); B.Head.rotation.set(m*(0.22+0.1*s(p+0.8)),look*0.7,n*0.16*s(t*0.9+1));
  const wag=s(t*(m>0.5?9:13))*(0.45+0.25*n); B.Tail.rotation.set(-0.75+m*0.3,wag,0); B.Tail2.rotation.set(-0.35,wag*0.7,0);
}
const _tq2=new THREE.Quaternion(), _tv2=new THREE.Vector3();
/** An animal's own motion (tools/anipet.mjs) lined up with its bones (their names): per bone its turns and places per frame, or null
 *  (that bone stays at rest). Done once per motion; every animal built from the same model shares it. */
function animalClip(c,names){if(!c.Q){unpackClip(c); c.Q=names.map(n=>c.q[n]||null); c.P=names.map(n=>c.p[n]||null);} return c;}
/** bone k of a motion at phase ph (0..1 loops): its turn into q, its place into v (rest: where it is when nothing moves it) */
function clipPose(c,ph,k,q,v,rest){
  const f=(ph-Math.floor(ph))*c.n, i=Math.floor(f)%c.n, j=(i+1)%c.n, u=f-Math.floor(f), Q=c.Q[k], p=c.P[k];
  if(Q) q.fromArray(Q[i]).slerp(_tq2.fromArray(Q[j]),u); else q.set(0,0,0,1); if(p) v.fromArray(p[i]).lerp(_tv2.fromArray(p[j]),u); else v.copy(rest);
}
const chaseDogs=[[0x5a4636,1.5,0.45,0],[0x8d6e63,1.3,-0.6,0.7]].map(   // two dogs at most, here too (owner's call, 18 Dec 2026)
  ([c,sc,ox,oz])=>{const d=buildDog(c,sc);d.g.visible=false;d.ox=ox;d.oz=oz;return d;});
let chaseDogZ=9;
// kites, for the Dashain sky (12-fx.js)
function kiteGeometry(){
  const pts=[[0,0.7],[0.5,0.05],[0,-0.75],[-0.5,0.05]],cols=[0xff2d8a,0xffd400,0x19c37d,0x1e4fd8],pos=[],col=[],c=new THREE.Color();
  for(let i=0;i<4;i++){const a=pts[i],b=pts[(i+1)%4];c.set(cols[i]);pos.push(0,0,0,a[0],a[1],0,b[0],b[1],0);for(let j=0;j<3;j++)col.push(c.r,c.g,c.b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;
}
const KITE_GEO=kiteGeometry(), kiteMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
function buildKite(s){const g=new THREE.Group(),m=new THREE.Mesh(KITE_GEO,kiteMat);m.scale.setScalar(s);g.add(m);
  const tail=mkModel(k=>{for(let i=0;i<6;i++)k.box(0.14,0.14,0.02,BRIGHT[i%BRIGHT.length],Math.sin(i*1.3)*0.1,-0.85-i*0.24,0,0,0,i*0.6);k.box(0.02,1.5,0.01,0xffffff,0,-1.4,0);});
  tail.scale.setScalar(s);g.add(tail);return g;}
// Kite Flight: the kite you hang from, and its string to your hands (posed in poseRunner)
const flyKite=buildKite(1.5); flyKite.visible=false; scene.add(flyKite);
const kiteLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,1,0)]),new THREE.LineBasicMaterial({color:0xffffff}));
kiteLine.visible=false; kiteLine.frustumCulled=false; scene.add(kiteLine);
const P={lane:1,fromLane:1,x:0,y:0,vy:0,grounded:true,sliding:0,jumpBuf:0,coyoteT:0,held:false,runPhase:0,stumbleT:0,landT:0,rotX:0,rotY:0,
  laneT:1,laneFromX:0,sq:0,sqV:0,tumbleT:0,bigLand:false};
