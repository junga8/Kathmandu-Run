// Kathmandu Dash: Momo Run — obstacles. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   9. OBSTACLES
   ===================================================================== */
// Sketchfab models (04b-models.js) mixed in with the hand-built ones; each falls back to the hand-built version
const SCOOTER_RY=0;   // the scooter model faces +z as converted
function modelGroup(id,fit){const m=modelMesh(id,fit); if(!m) return null; const g=new THREE.Group(); g.add(m); return g;}
function buildTempo(){return buildTempoKit();}
/** A Kathmandu taxi: a white Maruti 800 with a lit TAXI sign on the roof and a black public-vehicle plate. Faces +z. */
let TAXI_SIGN=null, TAXI_PLATE=null;
function buildTaxi(){
  if(!MODELS.maruti) return buildTempoKit();
  const g=mkModel((k,gk)=>{k.model('maruti',{len:3.3,ry:Math.PI/2},0,0,0); k.box(0.62,0.05,0.2,0x222222,0,1.44,-0.1);
    for(const x of [-0.5,0.5]) gk.box(0.24,0.12,0.04,0xfff3b0,x,0.66,1.64);});
  TAXI_SIGN=TAXI_SIGN||signMat('TAXI','#ffd400','#111111',128,48); TAXI_PLATE=TAXI_PLATE||signMat('बा १ ज ४२७१','#111111','#ffffff',192,48);
  const s=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.2,0.16),TAXI_SIGN); s.position.set(0,1.56,-0.1); g.add(s);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(0.42,0.11),TAXI_PLATE); pl.position.set(0,0.42,1.67); g.add(pl);
  return g;
}
const TEMPO_STRIPES=[0x1f8a4c,0x1f6fb2,0x0f7d7a];
const TEMPO_ROUTES=['रत्नपार्क - बानेश्वर','लगनखेल - कलंकी','बालाजु - गौशाला','न्युरोड - कोटेश्वर','चाबहिल - बौद्ध'];
const tempoSigns={};
/** Safa tempo: Kathmandu's electric three-wheeler. A tall white box cabin with a coloured band, a narrow driver's cab
 *  with one front wheel, a roof rail, and the name painted down each side. Faces the player (+z). */
function buildTempoKit(){
  const band=pick(TEMPO_STRIPES), W=0xf1efe8, D=0x23282e, G=0x3a4a56;
  const g=mkModel((k,gk)=>{
    k.box(1.42,0.16,3.0,0x2b2b2b,0,0.42,-0.15);                                  // chassis
    k.box(1.5,1.38,2.15,W,0,1.19,-0.55);                                         // passenger box
    k.box(1.52,0.2,2.17,band,0,0.66,-0.55); k.box(1.52,0.07,2.17,band,0,0.84,-0.55);   // painted band
    for(const s of [-1,1]){ for(let i=0;i<3;i++) k.box(0.02,0.42,0.5,G,s*0.76,1.5,-1.3+i*0.62); }  // side windows
    k.box(1.3,1.12,0.92,W,0,1.05,0.98); k.box(1.32,0.2,0.94,band,0,0.66,0.98);   // driver's cab
    k.box(1.16,0.5,0.04,G,0,1.33,1.45,-0.18,0,0);                                 // windscreen, raked back
    k.box(1.3,0.08,0.12,D,0,1.6,1.36); k.box(1.2,0.14,0.08,D,0,0.52,1.47);        // visor, bumper
    k.box(0.5,0.13,0.02,0xf4f4f4,0,0.78,1.46); k.box(0.46,0.09,0.025,band,0,0.78,1.47);   // number plate
    for(const s of [-1,1]){k.box(0.04,0.2,0.04,D,s*0.72,1.42,1.2);k.box(0.12,0.16,0.03,G,s*0.79,1.55,1.2);}   // mirrors
    k.box(1.56,0.06,3.1,0xe4e1d8,0,1.91,-0.2);                                    // roof
    for(const s of [-1,1]){k.box(0.04,0.04,2.4,0x6b6b6b,s*0.66,2.0,-0.45);for(let i=0;i<4;i++)k.box(0.04,0.08,0.04,0x6b6b6b,s*0.66,1.96,-1.5+i*0.7);}   // roof rail
    k.cyl(0.29,0.2,0x1a1a1a,0,0.3,1.12,12,0,0,Math.PI/2); k.cyl(0.13,0.21,0x9a9a9a,0,0.3,1.12,8,0,0,Math.PI/2);       // one front wheel
    for(const s of [-1,1]){k.cyl(0.31,0.22,0x1a1a1a,s*0.66,0.31,-1.05,12,0,0,Math.PI/2);k.cyl(0.14,0.23,0x9a9a9a,s*0.66,0.31,-1.05,8,0,0,Math.PI/2);
      k.box(0.3,0.05,0.7,0x2b2b2b,s*0.66,0.64,-1.05);}                            // rear wheels and arches
    gk.sph(0.09,0xfff3c0,0,1.12,1.46,8); for(const s of [-1,1]) gk.sph(0.04,0xffb040,s*0.6,0.95,1.45,6);   // headlamp, indicators
  });
  // Kathmandu touches: route board over the windscreen, a black public plate, a marigold garland and a little flag
  const route=pick(TEMPO_ROUTES), rb=new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.2),tempoSigns[route]||(tempoSigns[route]=signMat(route,'#ffffff','#b01020',256,48)));
  rb.position.set(0,1.76,1.43); g.add(rb);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(0.46,0.12),tempoSigns.plate||(tempoSigns.plate=signMat('बा २ प ८८०३','#111111','#ffffff',192,48))); pl.position.set(0,0.78,1.485); g.add(pl);
  g.add(mkModel(k=>{for(let i=0;i<9;i++){const a=i/8; k.sph(0.05,i%2?0xff9a1a:0xffc21a,-0.5+a,1.28-Math.sin(a*Math.PI)*0.16,1.47,6);}
    k.box(0.015,0.42,0.015,0x666666,0.6,1.85,1.3); k.add(NEPAL_FLAG_GEO,0xc8102e,0.6,1.86,1.3,0.22,0.22,0.22,0,Math.PI/2,0);
    k.box(1.0,0.06,0.3,0x2b2b2b,0,0.34,-1.75); k.box(0.04,0.9,0.04,0x9a9a9a,0.55,1.1,-1.62);}));   // rear step and grab rail
  const key=band, mat=tempoSigns[key]||(tempoSigns[key]=signMatPlain('सफा टेम्पो','#f1efe8','#'+band.toString(16).padStart(6,'0'),384,64));
  for(const s of [-1,1]){const m=new THREE.Mesh(G_PLANE,mat);m.scale.set(1.5,0.25,1);m.position.set(s*0.765,1.05,-0.55);m.rotation.y=s*Math.PI/2;g.add(m);}
  return g;
}
/** Kathmandu microbus: a Toyota Hiace in white with a coloured stripe, a luggage rail and its route board. Faces +z. */
const ROUTES=['कलंकी - रत्नपार्क','चाबहिल - बालाजु','कोटेश्वर - लगनखेल','गोंगबु - कलंकी','भक्तपुर - रत्नपार्क','सामाखुसी - न्युरोड'];
const routeMats={};
function buildBus(){
  if(!MODELS.hiace) return buildBusKit();
  const stripe=pick([0x1f6fb2,0x1f8a4c,0xc8102e,0x1f6fb2]);
  const g=mkModel((k,gk)=>{k.model('hiace',{len:5.3,w:1.9,h:2.2,stretch:true},0,0,0,0);   // bonnet to you, like all the traffic you meet
    for(const x of [-0.965,0.965]) k.box(0.02,0.13,4.2,stripe,x,0.98,-0.2);
    for(const x of [-0.7,0.7]) k.box(0.05,0.06,3.6,0x2a2a2a,x,2.26,-0.5);
    k.box(1.45,0.05,0.05,0x2a2a2a,0,2.26,1.3); k.box(1.45,0.05,0.05,0x2a2a2a,0,2.26,-2.3);
    if(Math.random()<0.6){k.box(0.7,0.3,0.6,pick([0x3a5a8a,0x8a3a2a,0x5a5a3a]),-0.3,2.35,-1.2); k.box(0.5,0.22,0.45,0x2a2a2a,0.35,2.33,-0.4);}
    for(const x of [-0.62,0.62]) gk.sph(0.09,0xfff3b0,x,0.72,2.66,8);});
  const r=pick(ROUTES), sign=new THREE.Mesh(new THREE.PlaneGeometry(1.05,0.2),routeMats[r]||(routeMats[r]=signMat(r,'#f4efe2','#b01020',256,48)));
  sign.position.set(0,1.98,2.7); sign.rotation.x=-0.35; g.add(sign); return g;
}
function buildBusKit(){return mkModel((k,gk)=>{const sc=pick([[0xf5f5f5,0x1e4fd8],[0xf5f5f5,0xe8202a],[0x1e88e5,0xffffff],[0xffd400,0x1d1d1d]]);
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
const _walkSplit={};
function walkingModel(id,fit,legFrac,matOverride){
  const src=modelGeo(id,fit); if(!src) return null;
  let sp=_walkSplit[id];
  if(!sp){
    const P_=src.attributes.position, I=src.index.array, bb=src.boundingBox, top=bb.min.y+(bb.max.y-bb.min.y)*legFrac, cz=(bb.min.z+bb.max.z)/2;
    const lists=[[],[],[],[],[]], sx=[0,0,0,0], sz=[0,0,0,0], n=[0,0,0,0];
    for(let t=0;t<I.length;t+=3){
      let x=0,y=0,z=0; for(let j=0;j<3;j++){x+=P_.getX(I[t+j]);y+=P_.getY(I[t+j]);z+=P_.getZ(I[t+j]);} x/=3;y/=3;z/=3;
      const q=y>top?4:(x<0?0:1)+(z<cz?0:2);
      lists[q].push(I[t],I[t+1],I[t+2]); if(q<4){sx[q]+=x;sz[q]+=z;n[q]++;}
    }
    const geos=lists.map(l=>{const g=new THREE.BufferGeometry();for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);
      g.setIndex(new THREE.BufferAttribute(P_.count>65535?new Uint32Array(l):new Uint16Array(l),1));g.computeBoundingSphere();return g;});
    sp=_walkSplit[id]={geos,top,piv:[0,1,2,3].map(q=>n[q]?[sx[q]/n[q],sz[q]/n[q]]:[0,0]),bad:n.some(c=>c===0)};
  }
  if(sp.bad) return null;   // a leg quarter came out empty: no walking version (it used to return one with a leg missing on later calls)
  const mat=matOverride||MODELS[id].mat, g=new THREE.Group(), body=new THREE.Group(); g.add(body); body.add(new THREE.Mesh(sp.geos[4],mat));
  const legs=[0,1,2,3].map(q=>{const p=new THREE.Group(),m=new THREE.Mesh(sp.geos[q],mat),[x,z]=sp.piv[q];
    p.position.set(x,sp.top,z); m.position.set(-x,-sp.top,-z); p.add(m); body.add(p); return p;});
  g.userData.walk={body,legs}; return g;
}
function buildDogs(){return buildDogPair()||buildDogsKit();}
function buildDogsKit(){return mkModel(k=>{for(const [x0,z0,dir] of [[-0.3,0.2,1],[0.35,-0.25,-1]]){const c=pick([0x8d6e63,0x3e2f25,0xc9a46a,0xe0d0b0]);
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
  if(!k.model('momo',{w:0.78},-0.26,0.84,0)){k.cyl(0.32,0.16,0xc0c0c0,-0.3,0.92,0,12); k.cyl(0.32,0.16,0xb0b0b0,-0.3,1.07,0,12); k.cone(0.32,0.14,0xc8c8c8,-0.3,1.22,0,12);}
  k.cyl(0.25,0.03,0xffffff,0.4,0.86,0,12); for(let i=0;i<5;i++) k.sph(0.07,0xf6ecd4,0.4+rand(-.13,.13),0.92,rand(-.13,.13),6);});}
function buildBricks(){return mkModel(k=>{
  [[3,2],[3,1],[2,1]].forEach(([nx,nz],ly)=>{for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)k.box(0.42,0.26,0.62,pick([0xa0452c,0x8f3b25,0xb5523a]),(i-(nx-1)/2)*0.45,0.13+ly*0.27,(j-(nz-1)/2)*0.65,0,rand(-.1,.1),0);});
  for(let i=0;i<4;i++) k.box(0.4,0.12,0.2,0x9c4a30,rand(-0.8,0.8),0.06,rand(0.4,0.7),0,rand(0,3),0);});}
function buildPothole(){return mkModel(k=>{   // a dark hole with a pale broken edge, and the bricks people stand round it as a warning
  k.add(gCyl(1,1,14),0x1e1812,0,0.015,0,0.85,0.03,0.75); k.add(gCyl(1,1,14),0x3a2e22,0,0.03,0,0.55,0.02,0.45);
  for(let i=0;i<11;i++){const a=i/11*Math.PI*2;k.box(rand(0.22,0.34),rand(0.05,0.1),0.16,0x9a9180,Math.cos(a)*0.86,0.04,Math.sin(a)*0.77,0,-a,rand(-0.2,0.2));}
  for(let i=0;i<5;i++){const a=(i/5+rand(-0.04,0.04))*Math.PI*2;k.box(0.22,0.1,0.1,pick([0xa4512f,0x9a4a2c,0xb05a36]),Math.cos(a)*1.02,0.11,Math.sin(a)*0.92,rand(-0.3,0.3),-a+Math.PI/2,Math.PI/2*0.9);}});}
function buildPuddle(){return mkModel(k=>{k.add(gCyl(1,1,16),0x4f6a78,0,0.02,0,1.0,0.02,1.1);k.add(gCyl(1,1,16),0x7d9aa8,0.2,0.035,-0.2,0.4,0.01,0.35);});}
function buildWires(){   // sagging cables to slide under; a string of prayer flags tangled in them only where flags belong (flagPlace)
  const g=mkModel(k=>{
  for(const x of [-4.4,4.4]){k.cyl(0.12,5,0x7a7a7a,x,2.5,0,8);k.box(0.9,0.1,0.1,0x6a6a6a,x,4.6,0);}
  cableParts(k,new THREE.Vector3(-4.4,2.05,0),new THREE.Vector3(4.4,2.05,0),0.7,0.035,0x111111);
  cableParts(k,new THREE.Vector3(-4.4,2.4,0.05),new THREE.Vector3(4.4,2.2,-0.05),0.55,0.03,0x222222);
  cableParts(k,new THREE.Vector3(-4.4,3.0,0),new THREE.Vector3(4.4,2.7,0),0.8,0.03,0x1a1a1a);
  cableParts(k,new THREE.Vector3(-4.4,4.4,0),new THREE.Vector3(4.4,4.3,0),0.9,0.03,0x1a1a1a);
  cableParts(k,new THREE.Vector3(-4.4,1.9,0),new THREE.Vector3(4.4,3.2,0),0.9,0.028,0x2a2a2a);
  k.box(0.5,0.5,0.06,0xffd400,0,2.25,0.02,0,0,Math.PI/4); k.box(0.12,0.26,0.07,0x111111,0,2.28,0.03); k.box(0.12,0.08,0.07,0x111111,0,2.08,0.03);});
  const flags=mkModel(k=>flagStringParts(k,new THREE.Vector3(-4.3,2.05,0),new THREE.Vector3(4.3,2.05,0),18,0.72,0.42,false));
  const coil=mkModel(k=>{for(const dz of [-0.06,0,0.06]) cableParts(k,new THREE.Vector3(-4.4,2.1,dz),new THREE.Vector3(4.4,2.1,-dz),0.72,0.045,0x101010);   // a thick bundle of cables
    for(const x of [-2.6,-1.1,1.6,3.0]){const y=2.1-0.72*4*((x+4.4)/8.8)*(1-(x+4.4)/8.8); k.tor(0.16,0.022,0x141414,x,y-0.16,0,0,Math.PI/2,0);}});   // and coils of spare cable hanging off it
  g.add(flags,coil); g.userData.flags=flags; g.userData.coil=coil; return g;}
/** A cow charging down a lane at you, late in a run (KDCore.planRow): one of the street's cows (06d-street.js) at a gallop, head
 *  down, tail up, horns coming up as she reaches you. Her legs follow the leopard's run (LEOPARD, 08b-street.js), as the street
 *  dogs' do; the model has no run of its own. She is never smashed or hurt: under Dal Bhat Power or a shield she swerves past
 *  (SPARE, 17-flow.js). If she is what stops you, she tosses her head once (the model's own Attack2) and stands there chewing. */
const COW_LEGS=[['lfl1','lfl2'],['lfr1','lfr2'],['lbl1','lbl2'],['lbr1','lbr2']];
function buildCow(){
  const c=makeCow(1), g=new THREE.Group(), n=cowParts().names, at=x=>n.indexOf(x);   // always the brown-and-white coat (owner's pick)
  c.g.rotation.y=Math.PI; g.add(c.g); c.shade=dogShadow(g,0.8,2.0); c.ph=0; c.still=false;   // she faces you
  c.ix={legs:COW_LEGS.map(([a,b])=>[at(a),at(b)]),root:at('_rootJoint'),neck:at('neck2'),head:at('head'),tail:at('tail0')};
  g.userData.anim=(o,t,dt)=>chargeCow(c,o,dt); return g;
}
const _xq=new THREE.Quaternion(), _X=new THREE.Vector3(1,0,0);
const turnX=(b,a)=>b.quaternion.multiply(_xq.setFromAxisAngle(_X,a));
function chargeCow(c,o,dt){
  const B=c.b, ix=c.ix, still=o.butt||state==='dying'||state==='over';
  if(still!==c.still){c.still=still; c.ph=0;}
  if(still){const T=herdClip.toss, I=herdClip.idle, t=c.ph+=dt;   // she stops: the one that caught you tosses her head, then they just stand
    if(o.butt&&t<T.T) B.forEach((b,k)=>clipPose(T,t/T.T*0.999,k,b.quaternion,b.position,c.rest[k]));
    else B.forEach((b,k)=>clipPose(I,t/I.T,k,b.quaternion,b.position,c.rest[k]));
    return;}
  c.ph+=dt/0.6; const r=leopardRun(c.ph,0.75,0.72), w=Math.PI*2*c.ph, near=clamp(1-(o.d-dist-1.5)/6,0,1);
  B.forEach((b,k)=>{b.quaternion.set(0,0,0,1); b.position.copy(c.rest[k]);});
  for(let q=0;q<4;q++){const bend=Math.min(2*Math.acos(clamp(r.l[q],0.35,1)),q<2?1.5:0.9), s=q<2?1:-1, [u,v]=ix.legs[q];   // knees: the forelegs fold back, the hind legs at the hock (less: a cow's hock doesn't fold flat)
    turnX(B[u],r.a[q]+s*bend/2); turnX(B[v],-s*bend);}
  turnX(B[ix.root],r.tip); B[ix.root].position.y+=r.y;
  turnX(B[ix.neck],-0.32+0.07*Math.sin(w)+0.75*near*near); turnX(B[ix.head],0.12);   // head low, then up at you
  turnX(B[ix.tail],-0.95+0.18*Math.sin(w*2));
  c.shade(0);
}
function buildBike(){return mkModel((k,gk)=>{const bc=pick([0xe8202a,0x1e4fd8,0x1d1d1d,0x2e7d32]);
  if(!k.model('scooter',{len:1.95},0,0,0,SCOOTER_RY)){
  for(const z of [-0.65,0.65]) k.cyl(0.33,0.12,0x111111,0,0.33,z,12,0,0,Math.PI/2);
  k.box(0.3,0.3,1.0,bc,0,0.6,0); k.box(0.34,0.22,0.42,bc,0,0.8,0.3); k.box(0.3,0.1,0.85,0x222222,0,0.84,-0.25);
  k.box(0.06,0.6,0.06,0x999999,0,0.62,0.62,-0.3,0,0); k.box(0.75,0.05,0.05,0x222222,0,1.02,0.55);}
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
function buildCrowd(){return buildProtest()||buildCrowdKit();}
/** A bandh day: kids play cricket in the empty road. A batter facing you, bat at the crease, three stumps, a small keeper crouched behind. */
function buildCricket(){return mkModel(k=>{
  const KID=[0xe8202a,0x2f5f9a,0xffffff,0x3f7a42,0xd0a032,0x1c1c1c];
  person(k,0.12,0,0.15,pick(KID),{woman:false,h:1.22,ry:Math.PI});
  k.box(0.09,0.48,0.03,0xd8b47a,0.36,0.3,0.32,0.2,0,0.15); k.cyl(0.016,0.18,0x2a2a2a,0.33,0.62,0.27,6,0.2,0,0.15);   // the bat, grounded at the crease
  for(const x of [-0.11,0,0.11]) k.cyl(0.018,0.7,0xe8dcc0,x,0.35,-0.4,6);
  k.box(0.28,0.02,0.02,0xe8dcc0,0,0.71,-0.4);
  person(k,-0.15,0,-0.85,pick(KID),{woman:Math.random()<0.4,h:0.95,ry:Math.PI});   // the keeper, the youngest
  k.sph(0.035,0xc8e04a,0.7,0.05,0.5,8);   // the tennis ball
});}
function buildRope(){return mkModel(k=>{ // Shivaratri: two kids hold a rope across the lane and ask for firewood money (slide under or jump)
  const KID=[0xe8202a,0x2f5f9a,0xf6c90e,0x3f7a42,0xd84315,0xe8e8f0];
  for(const s of [-1,1]) person(k,s*1.18,0,0,pick(KID),{woman:Math.random()<0.4,h:rand(1.0,1.22),ry:s*Math.PI/2,mask:false});
  for(let i=0;i<8;i++){const x0=-1.05+i*0.2625,x1=x0+0.2625,sag=y=>1.12-0.06*(1-y*y/1.1);   // a slack rope: lowest in the middle
    const ya=sag(x0),yb=sag(x1); k.box(0.28,0.09,0.09,i%2?0xf2e6c8:0xe8202a,(x0+x1)/2,(ya+yb)/2,0,0,0,Math.atan2(yb-ya,0.2625));}   // a striped rope, readable from far
  for(let i=0;i<9;i++){const x=-0.95+i*0.24; k.box(0.14,0.32,0.015,[0xff7a00,0xf6c90e,0x2f9a4a,0x2f5f9a,0xe8202a][i%5],x,0.97+0.06*(x*x/1.1)-0.06,0);}   // cloth strips tied on
});}
function buildCrowdKit(){ // a sit-in of protesters with placards and flags (andolan)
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
  k.add(gCyl(1,1,18),0x0b0b0b,0,0.012,0,0.62,0.02,0.62); k.tor(0.64,0.07,0xa8a8a2,0,0.03,0,Math.PI/2,0,0);
  k.add(gCyl(1,1,18),0x5a5a5a,0.95,0.06,0.2,0.6,0.04,0.6,0.35,0,0.2);           // the lifted cover
  // road-works cones either side and a low striped tape between them: a low thing across the lane says "jump"
  for(const x of [-0.72,0.72]){k.cone(0.15,0.6,0xff6d00,x,0.3,0.45,10); k.cyl(0.085,0.09,0xffffff,x,0.36,0.45,10); k.box(0.34,0.04,0.34,0x222222,x,0.02,0.45);}
  for(let i=0;i<10;i++) k.box(0.144,0.06,0.015,i%2?0xffffff:0xd32f2f,-0.65+i*0.144+0.072,0.42,0.45);});}
function buildSajha(){ // the big-vehicle slot: a Sajha bus, a long-route bus or a painted truck
  const r=Math.random();
  return (r<0.28&&modelGroup('bus',{ry:Math.PI/2,len:7.0,w:1.95,h:2.8,stretch:true}))
    ||(r>=0.28&&r<0.52&&modelGroup('truck',{ry:-Math.PI/2,len:7.0,w:1.95,h:2.85,stretch:true}))||(r>=0.52&&r<0.76&&buildTanker())||buildSajhaKit();
}
/** A drinking-water tanker: the city runs on them. 'पिउने पानी' (drinking water) painted on the tank. */
const _waterSign=()=>signMatPlain('पिउने पानी','rgba(0,0,0,0)','#1a3a8a',256,64);
let WATER_MAT=null;
function buildTanker(){
  if(!MODELS.tanker) return null;
  const g=modelGroup('tanker',{ry:Math.PI/2,len:7.0,w:1.95,h:2.8,stretch:true}); WATER_MAT=WATER_MAT||_waterSign();
  for(const s of [-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(2.6,0.65),WATER_MAT); p.position.set(s*0.99,1.9,-0.8); p.rotation.y=s*Math.PI/2; g.add(p);}
  return g;
}
function buildSajhaKit(){ // a blue-and-cream city bus. Generic on purpose: no real operator's name or livery
  const g=mkModel((k,gk)=>{
    k.box(2.0,2.3,7.0,0x2f5d8a,0,1.45,0); k.box(2.02,0.5,6.0,0x14202c,0,1.85,-0.2); k.box(1.8,0.75,0.03,0x14202c,0,1.8,3.51);
    k.box(2.03,0.3,7.02,0xf3e6c4,0,1.05,0); k.box(1.9,0.12,6.8,0x3a3a3a,0,2.66,0); k.box(2.0,0.25,0.1,0x2a2a2a,0,0.55,3.52);
    for(const x of [-0.95,0.95])for(const z of [-2.6,2.4]) k.cyl(0.42,0.28,0x151515,x,0.42,z,10,0,0,Math.PI/2);
    for(const x of [-0.7,0.7]) gk.sph(0.12,0xfff3b0,x,0.85,3.52,8);});
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.7,0.42),signMat('सार्वजनिक यातायात','#2f5d8a','#ffffff'));
  sign.position.set(0,2.4,3.52); g.add(sign); return g;
}
function buildSpring(){return mkModel(k=>{ // prayer-flag spring: a springy woven bed under a bunch of flags
  for(const x of [-0.75,0.75]){k.cyl(0.05,0.9,0x6b4220,x,0.45,0,6);}
  k.box(1.5,0.14,1.0,0x7a1f1f,0,0.28,0); k.box(1.4,0.05,0.9,0xffc928,0,0.37,0);
  for(let i=0;i<4;i++) k.add(gCyl(1,1,8),0x333333,-0.6+i*0.4,0.15,0,0.07,0.28,0.07);
  flagStringParts(k,new THREE.Vector3(-0.75,0.9,0),new THREE.Vector3(0.75,0.9,0),6,0.15,0.24,true);});}
function buildChaitya(){const r=Math.random(); // a stone shikhara shrine, a whitewashed stupa, or the hand-built chaitya
  return (r<0.35&&modelGroup('shrine',{h:2.1,w:1.5}))||(r>=0.35&&r<0.65&&modelGroup('stupa',{h:2.0,w:1.6}))||buildChaityaKit();}
function buildChaityaKit(){return mkModel(k=>{ // small stone chaitya
  k.box(1.4,0.5,1.4,0x9a9283,0,0.25,0); k.box(1.1,0.35,1.1,0xb0a898,0,0.67,0);
  k.add(gHemi,0xece6d8,0,0.85,0,0.55,0.5,0.55); k.box(0.42,0.32,0.42,0xd4a72c,0,1.48,0);
  k.cone(0.26,0.6,0xd4a72c,0,1.92,0,8); k.sph(0.06,0xffe066,0,2.25,0,6);
  k.box(0.08,0.18,0.02,0x1a1a1a,-0.1,1.5,0.22); k.box(0.08,0.18,0.02,0x1a1a1a,0.1,1.5,0.22);});}
function buildWheels(){ // prayer-wheel speed pad
  const at=[]; for(const x of [-0.72,0.72])for(let i=0;i<5;i++) at.push([x,0.05,-1.2+i*0.6,i*1.3]);
  const wheels=modelCopies('wheel',{h:0.5},at), g=buildWheelsKit(!wheels); if(wheels) g.add(wheels); return g;
}
function buildWheelsKit(drawWheels){return mkModel((k,gk)=>{
  k.box(1.6,0.05,3.0,0x7a1f1f,0,0.03,0);
  if(drawWheels)for(const x of [-0.72,0.72])for(let i=0;i<5;i++){const z=-1.2+i*0.6;k.cyl(0.11,0.3,0xd4a72c,x,0.22,z,10);k.cyl(0.02,0.42,0x3b2314,x,0.22,z,4);}
  for(let i=0;i<3;i++){const z=0.9-i*0.9;gk.box(0.5,0.02,0.1,0x3dff8a,-0.18,0.07,z,0,0.7,0);gk.box(0.5,0.02,0.1,0x3dff8a,0.18,0.07,z,0,-0.7,0);}});}
function buildGate(){ // finish torana arch across the road
  const g=mkModel((k,gk)=>{
    for(const x of [-4.3,4.3]){k.box(0.55,5.2,0.55,0xb3122e,x,2.6,0);k.box(0.8,0.3,0.8,0xd4a72c,x,0.15,0);k.box(0.7,0.25,0.7,0xd4a72c,x,5.25,0);}
    k.box(9.4,0.35,0.6,0xd4a72c,0,5.6,0); k.cone(6.0,1.2,0x4a2c20,0,6.35,0,4,0,Math.PI/4,0); k.sph(0.25,0xffe066,0,7.1,0,8);
    for(let i=0;i<9;i++) gk.sph(0.09,0xffd060,-4+i,5.35,0.32,6);
    for(const x of [-2.9,2.9]) k.model('bell',{h:0.7},x,4.72,0.05);
    flagStringParts(k,new THREE.Vector3(-4.3,4.8,0.1),new THREE.Vector3(4.3,4.8,0.1),30,0.6,0.2,true,[0xff8c00,0xffc107,0xff6f00],true);});   // a marigold garland: welcome, in every place
  const banner=new THREE.Mesh(new THREE.PlaneGeometry(5.2,1.0),signMat('समाप्त · FINISH','#ffc928','#b3122e',384,72));
  banner.position.set(0,4.15,0.32); g.add(banner); g.userData.banner=banner; return g;
}
// ---- Phase 4 level obstacles ----
function buildPorter(){ // a namlo porter with a doko basket stacked with goods, swaying between lanes
  return mkModel(k=>{
    const sk=pick(SKIN),cl=pick([0x5d4037,0x455a64,0x6d4c41,0x37474f]);
    k.box(0.12,0.75,0.12,0x2d2d3a,-0.1,0.38,0); k.box(0.12,0.75,0.12,0x2d2d3a,0.1,0.38,0);
    k.cyl(0.21,0.7,cl,0,1.08,0.05,8,0.35,0,0,1.15); k.sph(0.14,sk,0,1.52,-0.12,8); k.cyl(0.14,0.13,0x5a3a7a,0,1.64,-0.1,8,0,0,0,1.1);
    k.box(0.09,0.5,0.09,cl,-0.24,1.05,-0.08,0.5,0,0); k.box(0.09,0.5,0.09,cl,0.24,1.05,-0.08,0.5,0,0);
    k.cyl(0.38,0.9,0xb08a52,0,1.35,0.42,10,0.3,0,0,0.75);                        // the doko
    for(let i=0;i<4;i++) k.cyl(0.39-i*0.02,0.03,0x8a6a3a,0,1.0+i*0.25,0.33+i*0.07,10,0.3,0,0);
    k.box(0.6,0.4,0.5,pick([0xd84315,0xfbc02d,0x8d6e63]),0,2.0,0.58,0.3,0,0); k.box(0.45,0.3,0.4,pick([0x1976d2,0x388e3c,0xc2185b]),0.05,2.32,0.62,0.3,0.3,0);
    k.box(0.04,0.04,0.5,0x6b4220,0,1.62,0.12,-0.9,0,0);});                         // the namlo strap over the forehead
}
function buildShutter(){ // a shop front frame across a lane; its rolling shutter goes up and down on a rhythm
  const g=mkModel((k,gk)=>{
    for(const x of [-1.0,1.0]) k.box(0.16,2.9,0.3,0x6d6d6d,x,1.45,0);
    k.box(2.2,0.4,0.4,0x8a8a8a,0,2.95,0); k.box(2.1,0.36,0.05,pick([0xe8202a,0x1e4fd8,0x1b8a3a,0xff7a00]),0,2.95,0.22);
    gk.box(0.08,0.08,0.04,0xffd400,-0.85,2.6,0.2); gk.box(0.08,0.08,0.04,0x3dff8a,0.85,2.6,0.2);});
  const mat=new THREE.MeshLambertMaterial({map:shutterTex});
  const panel=new THREE.Mesh(G_BOX,mat); panel.scale.set(1.85,2.6,0.06); panel.position.set(0,1.3,0); g.add(panel); g.userData.panel=panel;
  return g;
}
function buildLaundry(){return mkModel(k=>{ // washing line across the street: slide under the clothes
  for(const x of [-4.4,4.4]) k.cyl(0.06,3.0,0x8b5a2b,x,1.5,0,6);
  cableParts(k,new THREE.Vector3(-4.4,2.7,0),new THREE.Vector3(4.4,2.6,0),0.35,0.02,0xeeeeee);
  for(let x=-4.0;x<4.0;x+=rand(0.55,0.8)){const sag=0.35*(1-Math.pow(x/4.4,2)),y=2.65-sag,c=pick(CLOTH.concat([0xffffff,0x90caf9])),kind=Math.random();
    if(kind<0.35){k.box(0.5,0.6,0.03,c,x,y-0.3,0);k.box(0.7,0.2,0.03,c,x,y-0.1,0);}            // shirt
    else if(kind<0.6) k.box(0.42,1.05,0.03,c,x,y-0.52,0);                                           // kurta / sari length
    else if(kind<0.8){k.box(0.17,0.7,0.03,c,x-0.11,y-0.35,0);k.box(0.17,0.7,0.03,c,x+0.11,y-0.35,0);} // trousers
    else k.box(0.3,0.3,0.03,c,x,y-0.15,0);}});}
/** A dhunge dhara at the side of the road, as they really stand (owner, 18 Dec 2026: no more fountains in the middle of the road):
 *  three carved stone spouts in an old wall, mossy at the foot, pouring into a stone trough behind the kerb, a little shrine on
 *  top, a copper gagri and a jerry can waiting. Built on the kerb to the left of its lane (an outer lane; mirrored for the right,
 *  see setupDhara); over the lane beside it floats its gift, a Kite Flight or a Prayer Wheel Shield, the extra life. */
function buildDhara(){
  const g=new THREE.Group(), side=mkModel((k,gk)=>{
    k.box(0.22,0.3,3.0,0x7d776c,-1.5,0.15,0); k.box(0.62,0.05,2.8,0x3a5f62,-1.88,0.24,0); k.box(0.7,0.2,2.9,0x5f5a50,-1.9,0.1,0);   // the kerb, the trough's dark water, its floor
    k.box(0.45,1.6,3.2,0x8e4a34,-2.42,0.8,0); k.box(0.47,0.34,3.2,0x4d6b3a,-2.41,0.37,0); k.box(0.1,0.72,2.7,0x4f4a43,-2.16,0.98,0); k.box(0.56,0.14,3.3,0x6a3a2a,-2.42,1.67,0);   // old brick, moss at its foot, the dark stone the spouts are set in, a cap
    for(const z of [-0.95,0,0.95]){
      k.box(0.34,0.16,0.19,0x6a645a,-2.0,0.93,z); k.cone(0.085,0.24,0x5a544a,-1.74,0.93,z,6,0,0,-Math.PI/2);   // a carved makara head and its snout
      gk.cyl(0.032,0.68,0xd2f0fa,-1.64,0.58,z,6); k.cyl(0.16,0.02,0xeaf6f8,-1.66,0.27,z,9);}   // its water, and the splash in the trough
    k.box(0.32,0.38,0.32,0xb8322a,-2.42,1.93,0); k.cone(0.22,0.18,0xd4a72c,-2.42,2.21,0,4); k.sph(0.07,0xc0392b,-2.26,1.92,0,6);   // the little shrine, its stone smeared red
    k.sph(0.17,0xc8862f,-1.86,0.44,-1.35,8); k.cyl(0.07,0.12,0xc8862f,-1.86,0.64,-1.35,7);   // a copper gagri
    k.box(0.24,0.4,0.32,0xe9c23a,-1.92,0.44,1.38); k.cyl(0.045,0.07,0x1c1c1c,-1.92,0.68,1.3,6);});   // and a jerry can
  const hold=new THREE.Group(); hold.position.y=1.3; g.add(side,hold); g.userData={side,hold,gifts:{}}; return g;
}
function buildTank(){return mkModel(k=>{ // black Sintex water tanks on a steel stand: run along the lids
  for(const x of [-0.8,0.8])for(const z of [-1.1,1.1]) k.box(0.08,1.0,0.08,0x7a7a7a,x,0.5,z);
  k.box(1.8,0.1,2.4,0x6a6a6a,0,1.0,0);
  for(const z of [-0.6,0.6]){k.cyl(0.85,1.25,0x1a1a1a,0,1.68,z,14);k.cyl(0.5,0.06,0x2a2a2a,0,2.31,z,12);k.box(0.06,1.1,0.02,0x333333,0,1.65,z+0.86);}
  k.box(1.75,0.04,2.3,0x222222,0,2.28,0);});}
function buildPagoda(){ // a Newari house with a tiled roof: a platform at 2.3 m you run along in Patan
  return mkModel(k=>{
    k.box(1.9,2.1,5.0,0x9c3b25,0,1.05,0); for(let z=-2;z<=2;z+=1.3){k.box(1.92,0.6,0.7,0x3b2314,0,1.3,z);k.box(1.95,0.08,0.82,0x5d4030,0,1.62,z);}
    k.box(2.3,0.12,5.4,0x5d4030,0,2.14,0); k.box(2.1,0.1,5.2,0x7a3326,0,2.25,0);
    for(let z=-2.4;z<=2.4;z+=0.6) k.box(2.3,0.04,0.08,0x5c2a20,0,2.31,z);
    k.box(0.1,0.5,0.1,0xd4a72c,0.9,2.5,2.4); k.box(0.1,0.5,0.1,0xd4a72c,-0.9,2.5,-2.4);});}
function buildSteps(){return mkModel(k=>{ // stone temple steps up onto the roofs (a ramp)
  for(let i=0;i<8;i++){const h=(i+1)*2.3/8;k.box(1.7,h,0.5,i%2?0x9a9283:0x8d8476,0,h/2,1.75-i*0.5);}
  for(const x of [-0.95,0.95]){k.box(0.25,0.8,0.6,0x8d8476,x,0.4,1.8);k.sph(0.22,0xd4a72c,x,0.95,1.8,6);}});}   // little lion guardians
// ---- the market in the road: crates, marigolds, jerry cans, a rickshaw, a fruit cart ----
/** Wooden crates of vegetables just off the truck, a doko leaning on them. */
function buildCrates(){return mkModel(k=>{
  const V=[[0xe8ead8,0x7da04a],[0xc8382a,0xd8492c],[0xe8842a,0xf0962f],[0x6a9a3a,0x84b04a],[0x6b3a6e,0x7d477f]];
  const crate=(x,y,z,c,ry=0)=>{const W=0.62,D=0.48,H=0.3; k.box(W,0.04,D,0x8a6238,x,y+0.02,z,0,ry,0); const C=Math.cos(ry),S=Math.sin(ry), at=(a,b)=>[x+a*C+b*S,z-a*S+b*C];
    for(const h of [0.1,0.23]){for(const s of [-1,1]){let [a,b]=at(0,s*D/2); k.box(W,0.09,0.03,0xb98a52,a,y+h,b,0,ry,0); [a,b]=at(s*W/2,0); k.box(0.03,0.09,D,0xa87a44,a,y+h,b,0,ry,0);}}
    for(let i=0;i<3;i++) for(let j=0;j<2;j++){const [a,b]=at(-0.2+i*0.2,-0.11+j*0.22); k.sph(0.125,c[(i+j)%2],a,y+H-0.02,b,6);}};
  crate(-0.5,0,0.08,V[0],0.06); crate(0.2,0,-0.04,V[1],-0.08); crate(-0.2,0.31,0.04,pick(V),0.1);
  k.cyl(0.27,0.5,0xb08a52,0.68,0.25,0.12,9,0,0,-0.1,1.35); for(let i=0;i<5;i++) k.sph(0.12,V[3][i%2],0.68+Math.cos(i*1.26)*0.14,0.53,0.12+Math.sin(i*1.26)*0.14,6);});}
/** A flower seller's mat: round baskets heaped with marigolds, garlands laid out in rows. */
function buildFlowers(){return mkModel(k=>{
  const M=[0xff8c00,0xffb61c,0xff6f00,0xc8102e,0xfff0d0];
  k.box(1.6,0.03,1.4,0x2f5f9a,0,0.015,0); k.box(1.4,0.034,1.2,0x3a6fae,0,0.018,0);
  [[-0.5,-0.28,0],[0.02,-0.3,1],[0.52,-0.26,3],[-0.28,0.22,2]].forEach(([x,z,c],i)=>{k.cyl(0.25,0.2,0xa97c44,x,0.13,z,10,0,0,0,1.15); for(let j=0;j<9;j++){const a=j*2.4, r=j?0.07+0.1*((j*7)%3)/2:0; k.sph(0.095,j%4===3?M[(c+1)%5]:M[c],x+Math.cos(a)*r,0.3+(j?0:0.09)-r*0.2,z+Math.sin(a)*r,6);}});
  for(let r=0;r<3;r++) for(let i=0;i<7;i++) k.sph(0.05,i%2?M[r]:M[(r+1)%3],0.1+i*0.085,0.07,0.14+r*0.18,5);
  k.cyl(0.11,0.22,0xb87333,-0.62,0.13,0.5,8,0,0,0,1.2);});}
/** The morning queue for water: jerry cans and a brass gagro standing in line while their owners chat. */
function buildCans(){return mkModel(k=>{
  const C=[0xe9c23a,0x2f6fb0,0xe8e6da,0x3f8a55,0xd86a2a];
  for(let i=0;i<5;i++){const x=-0.72+i*0.36, z=(i%2?0.1:-0.08), c=C[i%5]; if(i===3){k.sph(0.19,0xc98a2c,x,0.2,z,9,1,0.95,1); k.cyl(0.08,0.14,0xb87a24,x,0.4,z,9,0,0,0,0.8); k.cyl(0.13,0.04,0xd9a040,x,0.48,z,9); continue;}
    k.box(0.25,0.46,0.34,c,x,0.23,z); k.box(0.2,0.05,0.28,c,x,0.48,z); k.cyl(0.045,0.07,0x1c1c1c,x,0.55,z-0.1,7); k.box(0.05,0.05,0.16,c,x,0.55,z+0.05);}
  for(let i=0;i<3;i++){const x=-0.5+i*0.5; k.box(0.22,0.4,0.3,C[(i+2)%5],x,0.2,-0.42,0,0.15*(i-1),0); k.cyl(0.045,0.06,0x1c1c1c,x,0.43,-0.5,7);}
  k.add(gCyl(1,1,14),0x5b7a88,0.1,0.012,0.35,0.7,0.02,0.36);});}
/** A cycle rickshaw waiting for a fare, its hood up. */
function buildRickshaw(){return modelGroup('cycle',{len:2.5,h:1.95,w:1.5,stretch:true,ry:Math.PI})||buildTempoKit();}
/** A fruit seller's wooden handcart, piled high. */
function buildThela(){return modelGroup('fruit',{w:1.75})||buildCart();}
const OBS={
  tempo:{len:3.3,hw:0.85,y1:2.0,top:2.0,platform:true,vel:4,drives:true,build:buildTempo,sound:'tempo'},
  taxi:{len:3.3,hw:0.85,y1:1.5,top:1.5,platform:true,vel:4,drives:true,build:buildTaxi,sound:'tempo'},
  microbus:{len:5.4,hw:0.95,y1:2.3,top:2.3,platform:true,vel:4,drives:true,build:buildBus,sound:'bus'},
  ramp:{len:4,hw:0.8,ramp:true,top:2.3,build:buildRamp},
  dog:{len:1.2,hw:0.85,y1:0.55,vel:2.2,build:buildDogs},
  cart:{len:1.6,hw:0.85,y1:1.0,build:buildCart},
  stall:{len:1.3,hw:0.9,y1:1.2,build:buildStall,steam:true},
  bricks:{len:1.4,hw:0.85,y1:0.85,build:buildBricks},
  crates:{len:1.4,hw:0.9,y1:0.8,build:buildCrates},
  flowers:{len:1.6,hw:0.85,y1:0.5,build:buildFlowers},
  cans:{len:1.2,hw:0.9,y1:0.6,build:buildCans},
  rickshaw:{len:2.6,hw:0.8,y1:1.9,build:buildRickshaw},
  thela:{len:1.9,hw:0.9,y1:1.5,build:buildThela},
  pothole:{len:1.6,hw:0.8,y1:0.15,stumble:true,build:buildPothole},
  puddle:{len:2.0,hw:0.9,y1:0.2,slow:true,build:buildPuddle},
  wires:{len:0.8,hw:3.8,y0:1.05,y1:3.6,full:true,build:buildWires},
  bike:{len:2.0,hw:0.6,y1:1.75,vel:7,build:buildBike,sound:'bike'},
  cow:{len:2.2,hw:0.6,y1:1.75,vel:7,build:buildCow,sound:'cow'},   // only once her model is here (rowCtx.cowOK)
  barrier:{len:0.5,hw:0.95,y1:1.75,build:buildBarrier},
  officer:{len:1.2,hw:0,decor:true,build:buildOfficer},
  chariot:{len:4.4,hw:1.05,y1:7,vel:3.2,build:buildChariot,sound:'drum'},
  crowd:{len:1.6,hw:0.95,y1:2.2,build:buildCrowd,sound:'chant'},
  riot:{len:1.2,hw:0.95,y1:2.0,build:()=>buildRiot()||buildBarrier(),sound:'whistle'},
  teargas:{len:4.0,hw:0.9,y1:0.2,slow:true,gas:true,build:buildTeargas},
  bandh:{len:1.0,hw:0,decor:true,full:true,build:buildBandh},
  cricket:{len:1.6,hw:0.95,y1:1.9,build:buildCricket},
  dognap:{len:2.2,hw:0.8,y1:0.5,build:()=>buildDogNap()||buildDogsKit()},
  rope:{len:0.5,hw:0.95,y0:1.0,y1:1.25,build:buildRope,sound:'kids'},
  bonfire:{len:1,hw:0,decor:true,fire:true,build:buildBonfire},
  nybanner:{len:1.0,hw:0,decor:true,full:true,build:buildNewYear},
  hens:{len:1,hw:0,decor:true,vel:0.5,build:buildHens},
  dancers:{len:1.4,hw:0,decor:true,build:buildDancers},
  matwala:{len:0.8,hw:0.6,y1:1.85,vel:1.0,build:buildMatwala,sound:'hiccup'},
  pavedog:{len:1,hw:0,decor:true,vel:1.8,build:buildPaveDog},
  pavenap:{len:1,hw:0,decor:true,build:()=>buildDogNap(1)||buildScooters()},
  scooters:{len:1,hw:0,decor:true,build:buildScooters},
  tyre:{len:1.0,hw:0.8,y1:0.95,build:buildTyre,fire:true},
  arrow:{len:1.0,hw:0,decor:true,build:buildArrow},
  manhole:{len:1.4,hw:0.75,y1:0.1,pit:true,build:buildManhole},
  sajha:{len:7.0,hw:0.95,y1:2.8,top:2.8,platform:true,vel:4,drives:true,build:buildSajha,sound:'bus'},
  spring:{len:1.2,hw:0.85,spring:true,build:buildSpring},
  chaitya:{len:1.6,hw:0.9,y1:1.95,build:buildChaitya},
  wheels:{len:3.0,hw:0.85,boost:true,build:buildWheels},
  gate:{len:1.0,hw:0,decor:true,full:true,build:buildGate},
  porter:{len:1.4,hw:0.75,y1:2.5,build:buildPorter,porter:true},
  shutter:{len:0.6,hw:0.95,y1:2.6,build:buildShutter,shutter:true},
  laundry:{len:0.6,hw:3.8,y0:1.05,y1:2.7,full:true,build:buildLaundry},
  dhara:{len:2.0,hw:0.9,dhara:true,build:buildDhara},
  tank:{len:2.4,hw:0.9,y1:2.3,top:2.3,platform:true,build:buildTank},
  pagoda:{len:5.0,hw:0.95,y1:2.3,top:2.3,platform:true,build:buildPagoda},
  steps:{len:4,hw:0.8,ramp:true,top:2.3,build:buildSteps},
};
const pools={}, activeObs=[];
function spawnObs(type,lane,dCenter,xOverride){
  const def=OBS[type],pool=pools[type]||(pools[type]=[]);
  let o=pool.find(p=>!p.active);
  if(!o){o={type,def,mesh:def.build(),active:false};pool.push(o);world.add(o.mesh);}
  Object.assign(o,{active:true,lane,x:xOverride!==undefined?xOverride:(def.full?0:LANES[lane]),d:dCenter,len:def.len,prevX:false,prevD:false,ignore:false,aside:0,asideT:0,vel:def.vel||0,vault:false,alerted:false,passed:false,roof:false,used:false,cued:false,lurch:false,lurchS:0,lurchT:0,lurchAt:0,y0:def.y0||0,to:lane,ph:0,nearT:0,nearDone:false,touched:false,butt:false});
  o.mesh.visible=true; if(o.mesh.userData.flags){const f=flagPlace(dCenter); o.mesh.userData.flags.visible=f; o.mesh.userData.coil.visible=!f;}
  o.mesh.position.set(o.x,0,-(o.d-dist)); o.mesh.rotation.set(0,(type==='pothole'||type==='bricks'||type==='puddle')?rand(-.3,.3):0,0);
  activeObs.push(o); return o;
}
/** Vehicle detail LOD: past 32 m a vehicle's small printed parts (plates, route boards, painted names) can't be read, and
 *  in daylight its lamps can't be seen, so they're hidden there: each is a draw call of its own, and a jam has dozens. */
const DETAIL_FAR=32;
function vehicleDetails(o){const m=o.mesh, u=m.userData; if(u.details) return u.details;
  const prints=[], lamps=[]; m.traverse(c=>{if(!c.isMesh||c===m) return; const mt=c.material, n=c.geometry.attributes.position.count;
    if(mt.map&&n<=24) prints.push(c); else if(mt.type==='MeshBasicMaterial'&&mt.vertexColors) lamps.push(c);});
  return u.details={prints,lamps,far:null,dark:null};}
function updateVehicleDetail(o){if(!o.def.drives) return; const D=vehicleDetails(o), far=o.d-dist>DETAIL_FAR, dark=darkness>0.3;
  if(D.far===far&&D.dark===dark) return; D.far=far; D.dark=dark;
  for(const c of D.prints) c.visible=!far; for(const c of D.lamps) c.visible=!far||dark;}
function releaseObs(o){o.active=false;o.mesh.visible=false;
  if(o.stale){world.remove(o.mesh);const p=pools[o.type],i=p.indexOf(o);if(i>=0)p.splice(i,1);}}   // built before its model arrived: rebuild next time
function clearObstacles(){for(const o of activeObs)releaseObs(o);activeObs.length=0;}

// The pet puppy and the chasing street dogs (built in 07-runner.js before the models' helpers existed) switch to the
// dog model here, keeping the same controls (g, legs, tail).
(function(){
  if(!MODELS.dog) return;
  const swap=(d,tint,sc)=>{const w=streetDog(tint); if(!w) return; scene.remove(d.g);   // the model faces -z: running ahead with the runner
    const g=new THREE.Group(); g.add(w); g.scale.setScalar(sc); g.visible=false; scene.add(g); d.g=g; d.legs=w.userData.walk.legs; d.body=w.userData.walk.body; d.tail=new THREE.Group();};
  const D=labDog(); if(D){scene.remove(pup.g); scene.add(D.g); Object.assign(pup,D);}   // the Labrador who runs with you (07-runner.js)
  else swap(pup,0xffffff,1.0); chaseDogs.forEach((d,i)=>swap(d,DOG_TINTS[1+i%3],[1.2,1.1,1.0][i]));
})();
