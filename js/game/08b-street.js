// Kathmandu Dash: Momo Run — street life. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   8b. STREET LIFE — the people and animals of the road, built from the CC-BY models (see MODEL_CREDITS):
   street dogs (trotting, and asleep in the road), chickens, protesters and riot police for a bandh.
   People reuse Raju's model: posed once, then baked into a plain mesh, so a whole crowd is one draw call.
   Every builder falls back to the hand-built version when a model did not load.
   ===================================================================== */
const STREET_MAT=new THREE.MeshLambertMaterial({vertexColors:true});

/* ---------- animals ---------- */
const DOG_RY=Math.PI;   // the dog model faces -z; turn it to face +z (towards the runner)
const DOG_FIT={h:0.6}, HEN_FIT={h:0.58};
const DOG_TINTS=[0xffffff,0xb09078,0x5a4c44,0x2e2a28];   // tan as modelled, brown, dark brown, black
const _tintMats={};
/** The model's material, multiplied by a tint (vertex colour x material colour): a brown dog from the tan one. */
function tintMat(id,tint){
  const m=MODELS[id]; if(!m) return null; if(tint===0xffffff) return m.mat;
  const k=id+tint; return _tintMats[k]||(_tintMats[k]=(()=>{const c=m.mat.clone(); c.color.set(tint); return c;})());
}
/** A walking dog (legs on pivots) or null. Faces +z. */
function streetDog(tint){const g=walkingModel('dog',DOG_FIT,0.34,tintMat('dog',tint)); if(g) g.userData.kind='dog'; return g;}
/** A walking animal as a few baked gait frames, so a whole herd is one mesh (one draw call) instead of five meshes
 *  per animal. at = [[x,z,ry,scale,phaseOffset],...]; returns N merged geometries or null. */
const _compact={};
function compactSplit(id){
  if(_compact[id]) return _compact[id]; const sp=_walkSplit[id]; if(!sp) return null;
  const out=sp.geos.map(g=>{const I=g.index.array, map=new Map(), A=g.attributes, keys=['position','normal','color'].filter(k=>A[k]);
    for(const i of I) if(!map.has(i)) map.set(i,map.size);
    const n=map.size, c=new THREE.BufferGeometry();
    for(const k of keys){const src=A[k], dst=new Float32Array(n*3); map.forEach((j,i)=>{dst[j*3]=src.getX(i);dst[j*3+1]=src.getY(i);dst[j*3+2]=src.getZ(i);}); c.setAttribute(k,new THREE.BufferAttribute(dst,3));}
    c.setIndex(Array.from(I,i=>map.get(i))); return c;});
  return _compact[id]={geos:out,top:sp.top,piv:sp.piv};
}
/** The street dogs' run (the owner's pick, 16 Dec 2026): "Leopard Animation Run" by GremorySaiyan (CC BY 4.0), read as a gait for a
 *  body on four stiff legs (node tools/anipet.mjs leopard.glb legs): per frame, each leg's angle from straight down (+ forward;
 *  front left, front right, hind left, hind right) and its length against its longest, the back's tip (+ front up) and the hips' bob
 *  (a fraction of their height). Motion only. */
const LEOPARD={"n":12,"T":0.567,"legs":[[[0.484,0.904],[1.264,0.878],[-0.848,0.875],[-0.665,0.989]],[[-0.039,0.88],[0.889,0.933],[-0.583,0.905],[-0.319,0.827]],[[-0.375,0.961],[0.449,0.881],[-0.239,0.868],[0.161,0.701]],[[-0.584,0.996],[-0.061,0.908],[0.161,0.772],[0.634,0.69]],[[-0.799,1],[-0.401,1],[0.528,0.688],[0.977,0.705]],[[-0.781,0.965],[-0.542,0.978],[0.739,0.671],[0.97,0.736]],[[-0.448,0.787],[-0.6,0.891],[0.817,0.707],[0.658,0.755]],[[0.14,0.515],[-0.543,0.759],[0.767,0.746],[0.123,0.746]],[[0.981,0.389],[-0.234,0.621],[0.444,0.738],[-0.463,0.866]],[[1.569,0.479],[0.398,0.535],[-0.114,0.799],[-0.747,0.977]],[[1.543,0.74],[1.26,0.544],[-0.521,0.946],[-0.86,0.994]],[[1.246,0.884],[1.764,0.602],[-0.67,1],[-0.859,1]]],"tip":[-0.197,-0.236,-0.228,-0.113,0.056,0.182,0.219,0.201,0.15,0.072,-0.017,-0.09],"bob":[0.185,0.234,0.241,0.15,0.02,-0.065,-0.12,-0.176,-0.202,-0.166,-0.093,-0.008]};
const _run={a:[0,0,0,0],l:[0,0,0,0],tip:0,y:0};
/** The leopard's run at phase p (0..1 loops) on a dog whose legs are `top` long: k scales the swing (a dog reaches less than a big cat,
 *  a basset less again). y lifts the body so that no paw goes into the road (the leopard's own bob, kept when it lifts them all off). */
function leopardRun(p,k,top){
  const R=LEOPARD, F=R.n, f=(p-Math.floor(p))*F, i=Math.floor(f)%F, j=(i+1)%F, u=f-Math.floor(f), A=R.legs[i], B=R.legs[j], o=_run;
  o.tip=k*lerp(R.tip[i],R.tip[j],u); let y=0.6*k*lerp(R.bob[i],R.bob[j],u)*top, low=9; const c=Math.cos(o.tip), s=Math.sin(o.tip);
  for(let q=0;q<4;q++){const a=k*lerp(A[q][0],B[q][0],u), l=1-(1-lerp(A[q][1],B[q][1],u))*Math.min(1,k*1.1), z=(q<2?-1:1)*0.3*top;   // (front paws ahead of the middle)
    o.a[q]=a; o.l[q]=l; const py=top-top*l*Math.cos(a), pz=z-top*l*Math.sin(a); low=Math.min(low,py*c-pz*s);}
  o.y=y+Math.max(0,-(low+y)); return o;
}
/** A walkingModel group (or the chase pack's dog) set to the leopard's run at phase p; k as above. */
function runLike(w,p,k){const top=w.legs[0].position.y, o=leopardRun(p,k,top); for(let q=0;q<4;q++){w.legs[q].rotation.x=o.a[q]; w.legs[q].scale.y=o.l[q];} w.body.rotation.x=o.tip; w.body.position.y=o.y;}
function gaitFrames(id,fit,legFrac,at,N,stride){
  if(!walkingModel(id,fit,legFrac)) return null; const sp=compactSplit(id); if(!sp) return null;
  const M=new THREE.Matrix4(), B=new THREE.Matrix4(), L=new THREE.Matrix4(), T=new THREE.Matrix4(), R=new THREE.Matrix4(), S=new THREE.Matrix4();
  return Array.from({length:N},(_,f)=>{const parts=[];
    for(const [x,z,ry,sc,off] of at){
      const o=leopardRun(f/N+(off||0)/(Math.PI*2),stride/0.6*0.7,sp.top);
      _e.set(0,ry,0); _q.setFromEuler(_e); M.compose(_v.set(x,0,z),_q,_s.set(sc,sc,sc)); B.copy(M).multiply(T.makeTranslation(0,o.y,0)).multiply(R.makeRotationX(o.tip));
      parts.push({g:sp.geos[4],c:null,m:B.clone()});
      for(let q=0;q<4;q++){const [px,pz]=sp.piv[q]; L.copy(B).multiply(T.makeTranslation(px,sp.top,pz)).multiply(R.makeRotationX(o.a[q])).multiply(S.makeScale(1,o.l[q],1)).multiply(T.makeTranslation(-px,-sp.top,-pz)); parts.push({g:sp.geos[q],c:null,m:L.clone()});}
    }
    return mergeParts(parts);});
}
/** Swing the legs of a walkingModel group: p = gait phase, a = stride. */
function gait(w,p,a){const s=Math.sin(p);w.legs[0].rotation.x=w.legs[3].rotation.x=s*a;w.legs[1].rotation.x=w.legs[2].rotation.x=-s*a;w.body.position.y=Math.abs(Math.cos(p))*a*0.08;}

/* ---------- people: Raju's model posed and baked ---------- */
const _baked={};
/** Street people use Raju's model cut down to a fifth of its triangles (tools/slim.mjs); the runner keeps the full one. */
const crowdId=()=>MODELS.rajulo&&MODELS.rajulo.bones?'rajulo':'raju';
/** Bakes the Raju model in a pose into a plain geometry (vertex colours from look). pose(c) sets rotations on
 *  c.arms[s].sh / .el, c.legs[s].hip / .knee, c.head (s: 0 = left, 1 = right). Faces -z like the runner. */
function bakePerson(key,look,pose){
  if(_baked[key]) return _baked[key];
  const M=MODELS[crowdId()]; if(!M||!M.bones) return null;
  const rig=skinnedRig(crowdId(),look.cols||rajuColours(M,look),SKIN_MAT,null);
  const G=()=>new THREE.Group(), legs=[0,1].map(()=>({hip:G(),knee:G(),ankle:G()})), arms=[0,1].map(()=>({sh:G(),el:G()})), head=G();
  const LR=['Left','Right'], align=LR.map(rig.armDown), chains=[['Head',[head]]];
  LR.forEach((p,s)=>{const l=legs[s],a=arms[s];chains.push([p+'UpLeg',[l.hip]],[p+'Leg',[l.hip,l.knee]],[p+'Foot',[l.hip,l.knee,l.ankle]],[p+'Arm',[a.sh],align[s]],[p+'ForeArm',[a.sh,a.el],align[s]]);});
  const sync=rig.drive(chains); pose({legs,arms,head}); sync(); rig.body.updateMatrixWorld(true);
  const src=rig.mesh.geometry, n=src.attributes.position.count, pos=new Float32Array(n*3), v=new THREE.Vector3();
  // r128's boneTransform reads the raw bytes of a normalised weight attribute, so give it float weights
  if(!_baked.w){const w=src.attributes.skinWeight, f=new Float32Array(w.count*4); for(let i=0;i<f.length;i++) f[i]=w.array[i]/255; _baked.w=new THREE.BufferAttribute(f,4);}
  src.setAttribute('skinWeight',_baked.w);
  for(let i=0;i<n;i++){rig.mesh.boneTransform(i,v); pos[i*3]=v.x; pos[i*3+1]=v.y; pos[i*3+2]=v.z;}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('color',src.attributes.color);
  g.setIndex(src.index); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  return _baked[key]=g;
}
Kit.prototype.geo=function(g,x,y,z,ry=0,sc=1){const m=new THREE.Matrix4();_e.set(0,ry,0);_q.setFromEuler(_e);m.compose(_v.set(x,y,z),_q,_s.set(sc,sc,sc));this.parts.push({g,c:null,m});};

const PROTEST_LOOKS=[   // T-shirts, shirts and jackets over jeans or trousers; a few in a Dhaka topi
  {top:0xe8e4da,vest:0xe8e4da,legs:0x2f3a52,shoes:0x2a2420},{top:0x8a2c2c,vest:0x8a2c2c,legs:0x2b2b2e,shoes:0x2a2420},
  {top:0x2e4a6e,vest:0x2e4a6e,legs:0x45403a,shoes:0x2a2420},{top:0xd9c9a3,vest:0x3d3d3d,legs:0x2f3a52,shoes:0x2a2420},
  {top:0x40613f,vest:0x40613f,legs:0x2b2b2e,shoes:0x2a2420},{top:0xefe6cf,vest:0x2b2d42,legs:0xe8dfc6,shoes:0x2a2420,daura:true}];
/** Nepal Police riot gear: blue camouflage (a blotchy mix of three blues), black boots. */
function policeColours(){
  const M=MODELS[crowdId()], base=rajuColours(M,{top:0x3d5a8a,vest:0x3d5a8a,legs:0x3d5a8a,shoes:0x161616}), reg=M.geo.userData.region, P=M.geo.attributes.position;
  const blues=[new THREE.Color(0x2c4672),new THREE.Color(0x5b7fb5),new THREE.Color(0x1c2c48)], h=(a,b,c)=>{const s=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return s-Math.floor(s);};
  for(let i=0;i<reg.length;i++){const r=reg[i]; if(r<1||r>3) continue;
    const q=h(Math.floor(P.getX(i)*9),Math.floor(P.getY(i)*7),Math.floor(P.getZ(i)*9)), c=blues[q<0.45?0:q<0.8?1:2], k=base[i*3]/0.24+0.2;
    base[i*3]=c.r*k; base[i*3+1]=c.g*k; base[i*3+2]=c.b*k;}
  return base;
}
// poses. Arm rotation.x < 0 swings the arm forward and up; z spreads it out to the side.
const POSE={
  fist:(up)=>c=>{c.arms[1].sh.rotation.set(up?-2.9:-2.2,0,0.15); c.arms[1].el.rotation.x=up?-0.15:-1.2; c.arms[0].sh.rotation.set(-0.15,0,0); c.head.rotation.x=-0.15;},
  placard:(up)=>c=>{for(const s of [0,1]){c.arms[s].sh.rotation.set(up?-2.75:-2.55,0,(s?1:-1)*0.18); c.arms[s].el.rotation.x=-0.25;} c.head.rotation.x=-0.1;},
  flag:(up)=>c=>{c.arms[0].sh.rotation.set(up?-2.0:-1.7,0,-0.1); c.arms[0].el.rotation.x=-0.5; c.arms[1].sh.rotation.set(up?-2.9:-0.2,0,0.15); c.arms[1].el.rotation.x=up?-0.15:-0.3;},
  shield:(st)=>c=>{for(const s of [0,1]){c.arms[s].sh.rotation.set(-1.25,0,(s?-1:1)*0.35); c.arms[s].el.rotation.x=-0.9;}
    c.legs[0].hip.rotation.x=st?-0.25:0.1; c.legs[1].hip.rotation.x=st?0.1:-0.25; c.legs[st?0:1].knee.rotation.x=0.3;},
};
const NEPAL_FLAG_GEO=(()=>{const s=new THREE.Shape(); s.moveTo(0,0); s.lineTo(0.62,0); s.lineTo(0.2,0.34); s.lineTo(0.55,0.34); s.lineTo(0,0.82); s.lineTo(0,0);
  const g=new THREE.ShapeGeometry(s); return g;})();
const NEPAL_FLAG_MAT=new THREE.MeshLambertMaterial({color:0xc8102e,side:THREE.DoubleSide,emissive:0x3a0008}), NEPAL_EDGE_MAT=new THREE.MeshLambertMaterial({color:0x1a3a8a,side:THREE.DoubleSide});
const PLACARDS=[['भ्रष्टाचार मुर्दाबाद!','#ffffff','#c8102e'],['हाम्रो माग पूरा गर!','#f2ead8','#1a1a1a'],['नेपाल बन्द','#c8102e','#ffffff'],
  ['सडक बनाऊ!','#ffd400','#111111'],['पेट्रोलको भाउ घटाऊ!','#ffffff','#1e3a8a']].map(q=>signMat(q[0],q[1],q[2],256,112));
const PLACARD_GEO2=new THREE.PlaneGeometry(0.95,0.42);

/** Three protesters shoulder to shoulder, chanting with fists, a placard and a Nepal flag. Two baked frames
 *  (fists up / down) swap on the beat of the chant. Faces +z (towards the runner). */
function buildProtest(){
  if(!MODELS[crowdId()]||!MODELS[crowdId()].bones) return null;
  const looks=[0,1,2].map(()=>randi(0,PROTEST_LOOKS.length-1)), roles=['fist','placard','flag'].sort(()=>Math.random()-0.5);
  const xs=[-0.62,0,0.62], frames=[0,1].map(up=>{const k=new Kit();
    roles.forEach((r,i)=>{const g=bakePerson(r+up+looks[i],PROTEST_LOOKS[looks[i]],POSE[r](up)); if(g) k.geo(g,xs[i]+rand(-.04,.04),0,(i===1?-0.18:0),Math.PI+rand(-.15,.15));});
    return k.parts.length?mergeParts(k.parts):null;});
  if(!frames[0]) return null;
  const g=new THREE.Group(), body=new THREE.Mesh(frames[0],STREET_MAT); g.add(body);
  const extras=new THREE.Group(); g.add(extras);
  roles.forEach((r,i)=>{
    if(r==='placard'){const p=new THREE.Mesh(PLACARD_GEO2,pick(PLACARDS)); p.position.set(xs[i],2.08,0.02); extras.add(p); p.userData.bob=true;}
    if(r==='flag'){const pole=new THREE.Mesh(G_BOX,lam(0x6b4a2b)); pole.scale.set(0.03,2.3,0.03); pole.position.set(xs[i]+0.26,1.6,0.25); extras.add(pole);
      const f=new THREE.Group(), e=new THREE.Mesh(NEPAL_FLAG_GEO,NEPAL_EDGE_MAT), c=new THREE.Mesh(NEPAL_FLAG_GEO,NEPAL_FLAG_MAT); c.scale.setScalar(0.86); c.position.set(0.025,0.04,0.004); f.add(e,c);
      f.position.set(xs[i]+0.27,1.95,0.25); f.scale.setScalar(0.85); extras.add(f); g.userData.flag=f;}
  });
  g.userData.frames=frames; g.userData.body=body; g.userData.extras=extras; g.userData.anim=animProtest; return g;
}
function animProtest(o,t){
  const u=o.mesh.userData, beat=Math.floor((t+o.ph*3)*1.6)%2;
  if(u.body.geometry!==u.frames[beat]) u.body.geometry=u.frames[beat];
  u.extras.position.y=beat?0.07:0; if(u.flag) u.flag.rotation.y=Math.sin(t*5+o.ph*7)*0.35;
}
/** A riot-police line: three officers in blue camouflage, helmets down, shields up, stamping in step. Faces +z. */
function buildRiot(){
  if(!MODELS[crowdId()]||!MODELS[crowdId()].bones) return null;
  const look={cols:null}; if(!_baked.riot0) look.cols=policeColours();
  const xs=[-0.66,0,0.66], frames=[0,1].map(st=>{const k=new Kit(), body=bakePerson('riot'+st,look,POSE.shield(st));
    if(!body) return null;
    xs.forEach(x=>{k.geo(body,x,0,0,Math.PI);
      k.add(gHemi,0x1b2638,x,1.6,0.03,0.135,0.15,0.15,0,0,0);              // helmet
      k.box(0.22,0.035,0.02,0x0e1218,x,1.665,0.14);                          // visor rim
      if(!k.model('shield',{h:0.92},x,0.42,0.42,Math.PI/2)) k.box(0.55,0.9,0.05,0x30343a,x,0.88,0.42);});
    return mergeParts(k.parts);});
  if(!frames[0]) return null;
  const g=new THREE.Group(), body=new THREE.Mesh(frames[0],STREET_MAT); g.add(body);
  g.userData.frames=frames; g.userData.body=body; g.userData.anim=animRiot; return g;
}
function animRiot(o,t){const u=o.mesh.userData, st=Math.floor(t*2.2)%2; if(u.body.geometry!==u.frames[st]){u.body.geometry=u.frames[st]; if(state==='play'&&o.d-dist<40&&o.d-dist>4&&st) Snd.stamp&&Snd.stamp();}}

/** Tear gas: a hissing canister in the road and a cloud you can run through (it slows you and makes you cough). */
function buildTeargas(){const g=mkModel((k,gk)=>{k.cyl(0.07,0.22,0x4a5a4a,0.2,0.08,0.3,8,0,0,Math.PI/2.4); k.cyl(0.075,0.04,0x222222,0.29,0.12,0.3,8,0,0,Math.PI/2.4);}); g.userData.anim=animTeargas; return g;}
function animTeargas(o,t){
  if(o.d-dist>70||o.d-dist<-6) return;
  for(let i=0;i<2;i++) puffRaw(o.x+rand(-1,1),rand(0.2,1.6),o.d+rand(-1.8,1.8),pick([0xe8ece8,0xd6dcd6,0xf4f4ef]),rand(1.2,2),rand(-.4,.4),rand(.2,.7),rand(-.3,.3),.7,rand(2.4,3.4),.6);
}
/** 'नेपाल बन्द' banner strung across the road on bamboo poles before a protest. */
function buildBandh(){
  const g=mkModel(k=>{for(const x of [-4.2,4.2]) k.cyl(0.06,4.2,0x8b6a3a,x,2.1,0,6); k.box(8.4,0.03,0.03,0x222222,0,3.98,0);});
  const b=new THREE.Mesh(new THREE.PlaneGeometry(4.4,0.85),signMat('आज नेपाल बन्द','#f4efe2','#c8102e',512,100)); b.position.set(0,3.5,0.02); g.add(b);
  const b2=b.clone(); b2.rotation.y=Math.PI; b2.position.z=-0.02; g.add(b2); return g;
}

/** Nepali New Year: a red cloth banner across the street, "Happy New Year 2084" in Devanagari. */
let _nyMat=null; const nyMat=()=>_nyMat||(_nyMat=signMat('नयाँ वर्ष '+devaDigits(bsYear())+' को शुभकामना','#c8102e','#ffd400',512,100));
function buildNewYear(){
  const g=mkModel(k=>{for(const x of [-4.2,4.2]) k.cyl(0.06,4.6,0x8b6a3a,x,2.3,0,6); k.box(8.4,0.03,0.03,0x222222,0,4.38,0);
    for(let i=0;i<14;i++) k.cone(0.08,0.2,i%2?0xff9800:0xffd400,-3.9+i*0.6,4.28,0,4,Math.PI,0,0);});   // a fringe of paper bunting
  const b=new THREE.Mesh(new THREE.PlaneGeometry(5.2,1.0),nyMat()); b.position.set(0,3.75,0.02); g.add(b);
  const b2=b.clone(); b2.rotation.y=Math.PI; b2.position.z=-0.02; g.add(b2); return g;
}
/** Two street dogs trotting down the road towards you, side by side. One mesh: baked gait frames. */
let _dogFrames=null;
/* More dogs (owner's pick, 15 Dec 2026): besides the street dog, four breeds from compost the second's low poly dog pack
   (CC BY-SA 4.0): a Jack Russell, a basset hound, a bull terrier and a malamute, each in its own colours. (The pack's
   bullmastiff is left out: its hind legs stand together, so they can't be split and swung.) [model id, fitted height (m),
   leg fraction, stride]. Sized near the street dog's 0.6 m so a pair reads as the same thing to jump. They face -z, like it. */
const BREEDS=[['dogjr',{h:0.5},0.3,0.6],['dogbh',{h:0.5},0.12,0.3],['dogbt',{h:0.55},0.3,0.6],['dogmal',{h:0.62},0.35,0.6]];   // + stride (rad): the basset shuffles
const _breedPairs={}, _breedOnes={};
const PAIR_AT=[[-0.38,0.25,DOG_RY+0.08,1,0],[0.32,-0.3,DOG_RY-0.06,0.92,2.2]];
/** A breed that has loaded, or null (about half the time, or before the pack arrives: then it's the street dog). */
function pickBreed(){const ok=BREEDS.filter(b=>MODELS[b[0]]); return ok.length&&Math.random()<0.45?pick(ok):null;}
function buildDogPair(){
  const br=pickBreed();
  if(br){const [id,fit,lf,st]=br, fr=_breedPairs[id]||(_breedPairs[id]=gaitFrames(id,fit,lf,PAIR_AT,12,st));
    if(fr){const g=new THREE.Group(), a=new THREE.Mesh(fr[0],MODELS[id].mat); g.add(a); g.userData.dog=a; g.userData.frames=fr; g.userData.anim=animDogPair; return g;}}
  _dogFrames=_dogFrames||gaitFrames('dog',DOG_FIT,0.34,PAIR_AT,12,0.6); if(!_dogFrames) return null;
  const g=new THREE.Group(), a=new THREE.Mesh(_dogFrames[0],tintMat('dog',pick(DOG_TINTS))); g.add(a);
  const e=new THREE.Mesh(dogEyesGeo(),DOG_EYE_MAT); e.visible=false; a.add(e);
  g.userData.dog=a; g.userData.frames=_dogFrames; g.userData.eyes=e; g.userData.anim=animDogPair; return g;
}
/* Eye-shine: at night a street dog's eyes catch your headlamp and glow green-gold, as they really do. Four small soft
   quads (two dogs, two eyes each) facing the runner, one shared additive material; drawn only after dark. */
const DOG_EYE_MAT=new THREE.MeshBasicMaterial({map:puffTex,color:0xc4f25a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
let _dogEyes=null;
function dogEyesGeo(){   // built by hand: mergeParts keeps no UVs, and the glow needs its soft round texture
  if(_dogEyes) return _dogEyes; const pos=[], uv=[], idx=[], v=new THREE.Vector3(), up=new THREE.Vector3(0,1,0), r=0.046;
  for(const [x,z,ry,sc] of [[-0.38,0.25,DOG_RY+0.08,1],[0.32,-0.3,DOG_RY-0.06,0.92]]) for(const ex of [-0.036,0.036]){
    v.set(ex,0.54,-0.31).applyAxisAngle(up,ry).multiplyScalar(sc); v.x+=x; v.z+=z;   // just in front of the eyes (the model faces -z before turning)
    const n=pos.length/3; for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(v.x+dx*r,v.y+dy*r,v.z); uv.push((dx+1)/2,(dy+1)/2);}
    idx.push(n,n+1,n+2,n,n+2,n+3);}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeBoundingSphere();
  return _dogEyes=g;
}
function animDogPair(o,t){const u=o.mesh.userData, a=u.dog, F=u.frames, f=Math.floor(((o.d*0.9+o.ph*3)%1+1)%1*F.length); if(a.geometry!==F[f]) a.geometry=F[f]; a.position.x=Math.sin(t*0.8+o.ph*6)*0.12;
  if(u.eyes) u.eyes.visible=DOG_EYE_MAT.opacity>0.02;}
/** Street dogs asleep in the road, as they are all over the valley: two or three stretched out on their sides in the
 *  sun, taking no notice of the traffic. Jump them. One mesh (one draw call); n = 1 for a single dog on the pavement. */
const _napGeos={};
function napGeo(n){
  const V=_napGeos[n]||(_napGeos[n]=[]); if(V.length>=3) return pick(V);   // a few layouts per size, shared
  const src=modelGeo('dog',DOG_FIT); if(!src||!walkingModel('dog',DOG_FIT,0.34)) return null; const sp=compactSplit('dog'); if(!sp) return null;
  if(!src.boundingBox) src.computeBoundingBox(); const b=src.boundingBox, w=b.max.x-b.min.x, h=b.max.y-b.min.y;
  const spots=n===1?[[0,0]]:[[-0.42,-0.6],[0.42,0.1],[-0.12,0.82]], parts=[], M=new THREE.Matrix4(), T=new THREE.Matrix4(), L=new THREE.Matrix4();
  for(let i=0;i<n;i++){const [x,z]=spots[i], side=Math.random()<0.5?1:-1, sc=rand(1.0,1.15), tuck=rand(0.45,0.8);
    // roll onto its side about the long axis, rest it on the road, turn it any which way
    M.makeTranslation(x,0,z).multiply(T.makeRotationY(rand(0,Math.PI*2))).multiply(T.makeScale(sc,sc,sc))
     .multiply(T.makeTranslation(side*h*0.5,w*0.5-0.03,0)).multiply(T.makeRotationZ(side*Math.PI/2));
    parts.push({g:sp.geos[4],c:null,m:M.clone()});
    // legs drawn in towards the belly, as a dog sleeps (the model faces -z: legs 0 and 1 are the front pair)
    for(let q=0;q<4;q++){const [px,pz]=sp.piv[q], a=(q<2?-1:1)*tuck*rand(0.8,1.2);
      L.copy(M).multiply(T.makeTranslation(px,sp.top,pz)).multiply(T.makeRotationX(a)).multiply(T.makeTranslation(-px,-sp.top,-pz)); parts.push({g:sp.geos[q],c:null,m:L.clone()});}}
  const g=mergeParts(parts); V.push(g); return g;
}
function buildDogNap(n){
  const geo=napGeo(n||(Math.random()<0.5?2:3)); if(!geo) return null;
  const g=new THREE.Group(), m=new THREE.Mesh(geo,tintMat('dog',pick(DOG_TINTS))); g.add(m);
  g.userData.nap=m; g.userData.anim=(o,t)=>{m.scale.y=1+Math.sin(t*1.9+o.ph*7)*0.04;}; return g;   // slow breathing
}
/** Pavement life: chickens strutting and pecking, a dog trotting along or one asleep on the step, or a row of
 *  parked scooters. Decoration only. */
function buildHens(){const g=new THREE.Group(); for(let i=0;i<randi(1,2);i++){const m=modelMesh('hen',HEN_FIT); if(!m) return buildScooters(); m.position.set(rand(-.4,.4),0,rand(-.7,.7)); m.rotation.y=rand(-.5,.5); g.add(m);}
  g.userData.anim=(o,t)=>o.mesh.children.forEach((m,i)=>{const p=t*2.6+i*2+o.ph*9; m.rotation.x=Math.max(0,Math.sin(p))*0.45; m.position.y=Math.abs(Math.sin(p*3.2))*0.03;}); return g;}
let _paveDog=null;
function walker(frames,tint,id){const g=new THREE.Group(), m=new THREE.Mesh(frames[0],tintMat(id,tint)); g.add(m);
  g.userData.anim=(o)=>{const f=Math.floor(((o.d*0.9+o.ph*3)%1+1)%1*frames.length); if(m.geometry!==frames[f]) m.geometry=frames[f];}; return g;}
function buildPaveDog(){const br=pickBreed();
  if(br){const [id,fit,lf,st]=br, fr=_breedOnes[id]||(_breedOnes[id]=gaitFrames(id,fit,lf,[[0,0,DOG_RY,1.15,0]],12,st)); if(fr) return walker(fr,0xffffff,id);}
  _paveDog=_paveDog||gaitFrames('dog',DOG_FIT,0.34,[[0,0,DOG_RY,1.15,0]],12,0.6); return _paveDog?walker(_paveDog,pick(DOG_TINTS),'dog'):buildScooters();}

/* ---- People moving to real motion capture (MOVES, 08a-moves.js) on the Raju rig: one skinned mesh each, keyframes blended live ---- */
const _moveQ={}, _lookCols={};
function moveTrack(key){
  if(_moveQ[key]) return _moveQ[key]; const m=MOVES[key];
  return _moveQ[key]={n:m.n, names:Object.keys(m.q), q:Object.values(m.q).map(fs=>fs.map(a=>new THREE.Quaternion().fromArray(a))), hips:m.hips.map(a=>new THREE.Vector3().fromArray(a))};
}
/** A person (Raju's model in the given colours) playing a captured motion. Faces +z, towards the runner. */
function movingPerson(look,key){
  const M=MODELS[crowdId()]; if(!M||!M.bones||typeof MOVES==='undefined') return null;
  const ck=JSON.stringify(look), cols=_lookCols[ck]||(_lookCols[ck]=rajuColours(M,look));
  const rig=skinnedRig(crowdId(),cols,SKIN_MAT,null), g=new THREE.Group(); g.add(rig.body);   // the captured motions already face +z
  g.userData.play=rigPlayer(rig,key,false); g.userData.play(0); return g;
}
/** Returns play(p) that poses a Raju-model rig at phase p (in cycles) of a captured motion, blending between keyframes.
 *  turn: spin the motion round to face -z, the way the runner faces. */
function rigPlayer(rig,key,turn){
  const T=moveTrack(key), bi=T.names.map(n=>rig.ix(n)), hip=rig.bones[rig.ix('Hips')], hy=hip.position.y, yaw=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI);
  return p=>{const f=((p%1)+1)%1*T.n, a=Math.floor(f), b=(a+1)%T.n, u=f-a;
    for(let k=0;k<bi.length;k++){if(bi[k]<0) continue; const Q=T.q[k]; rig.bones[bi[k]].quaternion.copy(Q[a]).slerp(Q[b],u);}
    hip.position.copy(T.hips[a]).lerp(T.hips[b],u).multiplyScalar(hy);
    if(turn){hip.quaternion.premultiply(yaw); hip.position.x*=-1; hip.position.z*=-1;}};
}
const PARTY_LOOKS=[   // wedding-party best: a red sari-like kurta, a daura-suruwal, a shiny shirt, a blue kurta
  {top:0xc8102e,vest:0xc8102e,legs:0xc8102e,shoes:0x6b1a1a},{top:0xefe6cf,vest:0x2b2d42,legs:0xe8dfc6,shoes:0x2a2420,daura:true,hat:'topi'},
  {top:0xe0b400,vest:0xe0b400,legs:0x2b2b2e,shoes:0x2a2420},{top:0x1e6fd0,vest:0x1e6fd0,legs:0xf2e6d0,shoes:0x7a1f1f}];
const NIGHT_LOOKS=[{top:0x7a8a96,vest:0x7a8a96,legs:0x2a2f3a,shoes:0x2a2420},{top:0x5a3b2a,vest:0xd9c9a3,legs:0x2b2b2e,shoes:0x2a2420}];
/** "Maateko dai": an uncle weaving his way home down the middle of the road after a night out in Thamel. */
function buildMatwala(){
  const p=movingPerson(pick(NIGHT_LOOKS),'drunk'); if(!p) return buildCrowdKit();
  const g=new THREE.Group(); g.add(p); g.userData.person=p;
  g.userData.anim=(o,t)=>{p.userData.play(t/3+o.ph); p.position.x=Math.sin(t*0.9+o.ph*6)*0.22; p.rotation.y=Math.sin(t*0.9+o.ph*6+1.2)*0.25;};
  return g;
}
/** A wedding party dancing on the pavement while the baja band plays: two guests in their best. Decoration only. */
function buildDancers(){
  const g=new THREE.Group(), ls=PARTY_LOOKS.slice().sort(()=>Math.random()-0.5);
  for(let i=0;i<2;i++){const p=movingPerson(ls[i],'rumba'); if(!p) return buildScooters(); p.position.set(i?0.4:-0.4,0,i?0.5:-0.4); p.rotation.y=i?-0.5:0.4; g.add(p);}
  g.userData.anim=(o,t)=>o.mesh.children.forEach((p,i)=>p.userData.play(t/2.37+o.ph+i*0.37));
  return g;
}
function buildBonfire(){return mkModel((k,gk)=>{ // Shivaratri night: a bonfire of the firewood the kids collected, people warming their hands
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;k.sph(0.11,i%2?0x6d665c:0x7d766a,Math.cos(a)*0.55,0.06,Math.sin(a)*0.55,6,1,0.6,1);}   // a ring of stones
  for(let i=0;i<5;i++){const a=i/5*Math.PI;k.cyl(0.07,0.95,i%2?0x4a2e1a:0x5e3c22,0,0.14,0,5,Math.PI/2,a,0.3);}   // crossed logs
  gk.sph(0.3,0xff4a00,0,0.12,0,8,1,0.35,1);   // embers
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2,r=rand(0.05,0.25),h=rand(0.3,0.75);   // ragged flames: red outside, yellow in the heart, each leaning
    gk.cone(rand(0.07,0.12),h,r>0.17?0xff3d00:i%2?0xff8a00:0xffd24a,Math.cos(a)*r,0.18+h/2,Math.sin(a)*r,4,rand(-0.25,0.25),rand(0,3),rand(-0.25,0.25));}
  gk.cone(0.14,0.95,0xffc23a,0,0.55,0,5,0.08,0,-0.06);
  for(let j=randi(1,3);j>0;j--){const a=rand(0,Math.PI*2);person(k,Math.cos(a)*0.85,0,Math.sin(a)*0.85,pick(CLOTH),{ry:-a-Math.PI/2,mask:false});}});}
function buildScooters(){return mkModel(k=>{const n=randi(2,4); for(let i=0;i<n;i++){
  if(!k.model('scooter',{len:1.8},0,0,(i-(n-1)/2)*0.85,Math.PI/2+0.45)){k.box(0.3,0.6,1.5,pick(CLOTH),0,0.45,(i-(n-1)/2)*0.85);}}});}
