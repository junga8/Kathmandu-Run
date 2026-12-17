// Kathmandu Dash: Momo Run — street life. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   6d. STREET LIFE: what stands on the pavement between the shops
   The small second house of a slot has no stall, so the pavement before it is free: parked motorbikes, a fruit cycle, a
   momo steamer, a carrom board, a cow. Each street has its own mix (LIFE). Poles and their tangles of cable run along the
   kerb of the streets that have them. Everything is merged into the slot's one mesh (no extra draw calls).
   Same measures as 06c-landmarks.js: v metres out from the building line towards the road, z along it. 2.4 m of pavement.
   ===================================================================== */
/** Parked motorbikes, leaning in a row, nose to the wall. */
function bikes(k,z0,z1,n){const c=[0x1a1a1c,0x1a1a1c,0x8a1c1c,0x1c2f5a,0x4a4e52,0xb84a1c]; for(let i=0;i<n;i++) motorbike(k,hX(1.25),.25,lerp(z0,z1,(i+.5)/n),pick(c),(HB.o>0?1:-1)*(Math.PI/2-rand(.25,.45)));}
/* ----- people selling ----- */
const VEG=[[0x5f8a3a,0x6f9a48],[0xc8402a,0xb8341f],[0xe08a2a,0xd97a1a],[0xe8e6da,0xdcd8c8],[0x6a3a6a,0x5a2f5a],[0x7fa04a,0x93b35a],[0xe3b53a,0xd9a42a]];
/** Vegetables heaped in round bamboo trays (kharpan), and the farmer who carried them in, sitting behind. */
function vegTrays(k,v,z){const x=hX(v); for(let i=0;i<3;i++){const a=x+rand(-.15,.15), b=z-.75+i*.75, c=VEG[randi(0,6)]; k.cyl(.36,.12,0xb08a52,a,.32,b,9,0,0,0,.8); for(let j=0;j<6;j++) k.sph(.11,c[j%2],a+Math.cos(j*1.1)*.18,.43+(j%3)*.05,b+Math.sin(j*1.1)*.18,4);} sitter(k,v-.75,.5,z+rand(-.2,.2),{woman:Math.random()<.7});}
/** The fruit cycle: two baskets slung on the back wheel, a weighing scale on the bars. */
function fruitCycle(k,v,z){const x=hX(v), c=pick([[0xe8842a,0xf0962f],[0xb8301f,0xc8452a],[0x8fae3a,0xa0bc4a],[0xe3bd3a,0xecc94a]]); for(const d of [-.5,.5]){k.cyl(.32,.04,0x1c1c1c,x,.57,z+d,11,0,0,Math.PI/2); k.cyl(.26,.05,0x9a9ea2,x,.57,z+d,9,0,0,Math.PI/2);} k.box(.05,.05,.9,0x1e4f8a,x,.95,z); k.box(.05,.5,.05,0x1e4f8a,x,.9,z-.42); k.box(.5,.04,.04,0x2a2a2c,x,1.16,z-.46); k.box(.14,.06,.24,0x1a1a1a,x,1.08,z+.12);
  for(const s of [-1,1]){const a=x+s*.36; k.cyl(.3,.34,0xa8824a,a,.86,z+.5,9,0,0,0,.7); for(let j=0;j<7;j++) k.sph(.09,c[j%2],a+Math.cos(j*.9)*(j?.17:0),1.07+(j?0:.07),z+.5+Math.sin(j*.9)*(j?.17:0),4);} person(k,x-HB.o*.55,.25,z+rand(-.2,.4),pick(CLOTH),{ry:HB.o*-1.57,topi:Math.random()<.3});}
/** A thela: the four-wheeled hand cart, heaped with one thing, under a patched umbrella. */
function thela(k,v,z){if(Math.random()<.5&&k.model('fruit',{w:1.5},hX(v),.25,z,HB.o*Math.PI/2)){person(k,hX(v-1.0),.25,z+.1,pick(CLOTH),{ry:HB.o*-1.57}); return;} const x=hX(v), c=pick([[0xe8842a,0xf29a3a],[0xb8301f,0xd0452f],[0xe3c43a,0xecd04a],[0x6f9a3a,0x86ac4a],[0xb08050,0xc09060]]); k.box(.95,.08,1.7,0x2f6b8a,x,.95,z); k.box(1.0,.16,.05,0x2f6b8a,x,1.05,z-.85); k.box(1.0,.16,.05,0x2f6b8a,x,1.05,z+.85); for(const s of [-1,1]) for(const d of [-.6,.6]) k.cyl(.26,.05,0x1a1a1a,x+s*.46,.51,z+d,9,0,0,Math.PI/2);
  for(let i=0;i<15;i++) k.sph(.1,c[i%2],x-.3+(i%4)*.2,1.07+(i>9?.1:0),z-.62+Math.floor(i/4)*.36+rand(-.05,.05),4); k.cyl(.025,1.5,0x8a6a4a,x-HB.o*.4,1.75,z+.5,5); k.cone(1.0,.42,pick([0xc23a30,0x2f5f9a,0xe3bd3a,0x3f7a52]),x-HB.o*.25,2.6,z+.3,8); person(k,x-HB.o*.75,.25,z,pick(CLOTH),{ry:HB.o*-1.57});}
/** Chatpate and pani puri from a basket on a cane stand: the snack of every Kathmandu evening. */
function chatpate(k,v,z){const x=hX(v); k.cone(.3,.5,0xb98f55,x,.75,z,8); k.cyl(.12,.5,0xb98f55,x,1.0,z,8,0,0,0,.6); k.cyl(.46,.16,0xa8824a,x,1.26,z,11,0,0,0,.85); k.cyl(.43,.06,0xb82a24,x,1.35,z,11); for(let i=0;i<9;i++) k.sph(.07,i%3?0xe0b868:0xd2a24e,x+Math.cos(i*.8)*.22,1.43+(i%2)*.06,z+Math.sin(i*.8)*.22,4); for(let i=0;i<3;i++) k.cyl(.045,.2,[0x5f8a3a,0x8a3a1c,0xe8d8a0][i],x+HB.o*.3,1.46,z-.16+i*.15,5);
  person(k,x-HB.o*.6,.25,z,pick(CLOTH),{ry:HB.o*-1.57}); person(k,x+HB.o*.55,.25,z-.45,pick(CLOTH),{ry:HB.o*1.57,woman:true,pack:Math.random()<.5?pick(PACKS):undefined}); if(Math.random()<.6) person(k,x+HB.o*.6,.25,z+.4,pick(CLOTH),{ry:HB.o*1.57,h:rand(1.3,1.5)});}
/** A momo stall: aluminium steamers stacked over a gas flame, a red bucket of achar, two people eating off steel plates. */
function momoStall(k,v,z){const x=hX(v); k.box(.75,.78,1.5,0xc23a30,x,.64,z); k.box(.8,.05,1.56,0xd8dce0,x,1.05,z); for(let i=0;i<3;i++){k.cyl(.27-i*.01,.17,i%2?0xc4c9cd:0xd8dde0,x,1.17+i*.18,z-.4,11);} k.cone(.27,.16,0xd8dde0,x,1.79,z-.4,11); k.sph(.04,0x1a1a1a,x,1.89,z-.4,4); k.cyl(.13,.24,0xb8301f,x,1.2,z+.12,8); for(let i=0;i<3;i++) k.cyl(.12,.03,0xd0d5d8,x,1.1+i*.035,z+.52,9);
  k.box(.06,.5,1.5,0xe9c46a,x+HB.o*.41,.6,z); person(k,x-HB.o*.65,.25,z-.2,pick(CLOTH),{ry:HB.o*-1.57}); for(const d of [-.5,.45]) if(Math.random()<.8){person(k,x+HB.o*.8,.25,z+d,pick(CLOTH),{ry:HB.o*1.57}); k.cyl(.11,.03,0xd0d5d8,x+HB.o*.52,1.22,z+d,8);}}
/** A tea stall's bench: a kettle on its stove, glasses, two people over a cup. */
function chiyaBench(k,v,z){const x=hX(v); k.box(.5,.5,.9,0x8a6a42,x,.5,z); k.cyl(.12,.2,0xb0b4b8,x,.86,z-.2,8); k.cone(.12,.1,0xb0b4b8,x,1.0,z-.2,8); for(let i=0;i<4;i++) k.cyl(.03,.08,0xb87333,x+.1,.79,z+.05+i*.09,5); k.box(.36,.08,1.6,0x6b4a30,x,.66,z+1.5); k.box(.3,.4,.08,0x5a3e28,x,.44,z+.85); k.box(.3,.4,.08,0x5a3e28,x,.44,z+2.15); for(const d of [1.1,1.9]) sitter(k,v,.7,z+d); person(k,x-HB.o*.5,.25,z-.1,pick(CLOTH),{ry:HB.o*-1.57,topi:Math.random()<.5});}
/** The shoe-shiner: a low box of brushes and tins, a customer's foot up. */
function shoeShine(k,v,z){const x=hX(v); k.box(.34,.26,.5,0x7a4a24,x,.38,z); for(let i=0;i<3;i++) k.cyl(.045,.05,[0x1a1a1a,0x8a3a1c,0xb8301f][i],x,.54,z-.14+i*.14,6); sitter(k,v-.6,.46,z); person(k,x+HB.o*.5,.25,z,pick(CLOTH),{ry:HB.o*1.57,topi:Math.random()<.5}); k.cyl(.02,1.7,0x6a5a4a,x-HB.o*.5,1.1,z+.4,4); k.cone(.75,.32,0x1c1c20,x-HB.o*.4,2.05,z+.2,8);}
/** Marigold garlands for the morning's puja, hung in loops on a frame, and heaps of loose petals. */
function flowerSeller(k,v,z){const x=hX(v), C=[0xf08c1a,0xf2b01e,0xd8401f]; for(const d of [-.6,.6]) k.box(.05,1.5,.05,0x7a5a3a,x,1.0,z+d); k.box(.05,.05,1.3,0x7a5a3a,x,1.75,z); for(let i=0;i<7;i++) for(let j=0;j<5;j++) k.sph(.06,C[i%3],x+HB.o*.05,1.68-j*.12,z-.5+i*.165,4); for(let i=0;i<3;i++){k.cyl(.25,.1,0xb08a52,x+HB.o*.45,.31,z-.5+i*.5,8,0,0,0,.8); k.sph(.2,C[i],x+HB.o*.45,.38,z-.5+i*.5,6,1,.45,1);} sitter(k,v-.45,.5,z,{woman:true});}
/** A lottery-ticket table (Asan): sheets of tickets pegged up under a glass top. */
function lottery(k,v,z){const x=hX(v); k.box(.6,.05,1.0,0x6b4a2a,x,.95,z); for(const a of [-.24,.24]) for(const d of [-.42,.42]) k.box(.05,.7,.05,0x5a3e28,x+a,.6,z+d); for(let i=0;i<8;i++) k.box(.2,.012,.2,pick([0xf2a0b0,0xa8d8b0,0xf4e08a,0xa0c8e8]),x-.12+(i%2)*.24,.985,z-.36+Math.floor(i/2)*.24); person(k,x-HB.o*.55,.25,z,pick(CLOTH),{ry:HB.o*-1.57,topi:true});}
/** A man with balloons for the children. */
function balloons(k,v,z){const x=hX(v); person(k,x,.25,z,pick(CLOTH),{mask:false}); k.cyl(.012,2.0,0x6a5a4a,x+.25,1.7,z,4); for(let i=0;i<9;i++){const a=i*2.4, r=.18+(i%3)*.13; k.sph(.17,pick([0xe8202a,0xffc928,0x1e7fd8,0x19a35d,0xff6aa8,0xf4f4f4,0x8a3ab8]),x+.25+Math.cos(a)*r,2.75+(i%4)*.17,z+Math.sin(a)*r,6,1,1.2,1);}}
/** Souvenirs spread on a blanket: brass bowls, little Buddhas, masks, prayer wheels. */
function blanket(k,v,z){const x=hX(v); k.box(1.5,.02,1.9,pick([0x7a1f2a,0x23305e,0x2e5a3a]),x,.27,z); for(let i=0;i<16;i++){const a=x-.55+(i%4)*.37, b=z-.72+Math.floor(i/4)*.48, t=i*7%5; if(t===0) k.cyl(.11,.1,0xc8952f,a,.33,b,8,0,0,0,.6); else if(t===1){k.sph(.1,0xa8761e,a,.36,b,5,1,.7,1); k.sph(.06,0xa8761e,a,.46,b,5);} else if(t===2) k.box(.16,.04,.2,pick([0xb8322a,0x2f5f9a,0x3f7a52]),a,.3,b); else if(t===3){k.cyl(.03,.24,0x5a3a1a,a,.38,b,5); k.cyl(.06,.12,0xd0a030,a,.5,b,7);} else k.cone(.07,.2,0x8f887c,a,.37,b,5);} sitter(k,v-1.1,.5,z,{topi:Math.random()<.3});}
/* ----- people passing the time ----- */
/** A carrom board on an oil drum and four round it. Kathmandu's lanes run on this. */
function carrom(k,v,z){const x=hX(v); k.cyl(.26,.75,0x2f5f8a,x,.62,z,9); k.box(.92,.07,.92,0x6b3f22,x,1.04,z); k.box(.8,.02,.8,0xd9b27a,x,1.08,z); for(let i=0;i<9;i++) k.cyl(.03,.02,i%3?0xefe6d0:0x1c1c1c,x+rand(-.25,.25),1.1,z+rand(-.25,.25),6); for(const [dx,dz,ry] of [[.72,0,Math.PI/2],[-.72,0,-Math.PI/2],[0,.74,0],[0,-.74,Math.PI]]) if(Math.random()<.85) person(k,x+dx,.25,z+dz,pick(CLOTH),{ry,woman:false,mask:false});}
/** Two or three people on a step, a hand of cards or a phone between them. */
function idlers(k,v,z){k.box(.45,.36,2.0,0x9a9286,hX(v-.3),.43,z); for(let i=0;i<randi(2,3);i++) sitter(k,v-.15,.62,z-.65+i*.65);}
/** A trekker or two with packs, and the duffel bags of a whole expedition waiting for the bus. */
function trekkers(k,v,z){for(let i=0;i<randi(1,2);i++) visitor(k,hX(v+rand(-.3,.5)),.25,z-.6+i*.8,pick([0,Math.PI,HB.o*1.57]),'tourist'); for(let i=0;i<4;i++) k.cyl(.17,.7,pick([0xd9a43a,0xb8322a,0x2f5f8f,0x3a3a3e]),hX(v-.55+(i%2)*.36),.43+(i>1?.3:0),z+.7+(i>1?.1:0),7,Math.PI/2,0,0);}
/** People waiting with everything they own: sacks, a tin trunk, a box tied with string. */
function luggage(k,v,z){for(let i=0;i<5;i++){const c=pick([0xd8cfb8,0xb89a6a,0xc9a26a,0x2f5f8f,0x9a3a2c]), w=rand(.35,.6); k.box(w,rand(.35,.5),rand(.4,.65),c,hX(v-.3+(i%2)*.5),.48+(i>3?.45:0),z-.8+i*.4,0,rand(-.3,.3),0);} for(let i=0;i<randi(2,3);i++) person(k,hX(v+rand(.2,.8)),.25,z-.8+i*.75,pick(CLOTH),{ry:pick([HB.o*-1.57,0,Math.PI]),pack:Math.random()<.4?pick(PACKS):undefined});}
/** Students between classes, bags on their backs. */
function students(k,v,z){for(let i=0;i<randi(2,4);i++) person(k,hX(v+rand(-.5,.6)),.25,z-.8+i*.6,pick([0x2f5f9a,0xe8e2d4,0x3a3a42,0xb8322a,0x5f7a4a]),{ry:rand(0,6.28),pack:pick(PACKS),h:rand(1.45,1.62)});}
/** A porter (bhariya) bent under a load held by a strap round the forehead. */
function porter(k,v,z,ry=pick([0,Math.PI])){const x=hX(v), s=Math.cos(ry), b=pick([0xb89a6a,0xd8cfb8,0x8a6a42]); person(k,x,.25,z,pick([0x8a7a62,0x5d6b52,0x7a5a4a]),{ry,mask:false,topi:Math.random()<.4,woman:false}); k.cyl(.36,.66,0xa8824a,x,1.35,z+s*.34,8,s*.18,0,0,.6); k.box(.62,.5,.5,b,x,1.86,z+s*.38,s*.18,0,0); k.box(.5,.34,.42,pick([0xb8b2a2,0xc9a26a,0x9a3a2c]),x,2.26,z+s*.42,s*.18,0,0); for(const d of [-.1,.1]) k.box(.03,.03,.5,0x6a4a2a,x+d,1.66,z+s*.14,-.3*s,0,0);}
/** Porters resting between loads: the empty doko baskets stacked, ropes coiled, waiting for work. */
function porters(k,v,z){for(let i=0;i<3;i++) k.cyl(.34,.6,0xa8824a,hX(v-.4),.55+i*.22,z-.6,9,0,0,0,.55); k.tor(.2,.04,0xc8b48a,hX(v),.3,z-.5,Math.PI/2,0,0); sitter(k,v-.3,.55,z+.2,{topi:true}); porter(k,v+.6,z+.7);}
/* ----- animals ----- */
/** A cow standing where she pleases; the traffic goes round (no mala: the owner likes the model as it comes, 16 Dec 2026). The cows are "Farm Cow Animated
 *  Dairy cattle" by Rukh3D (the owner's pick, 16 Dec 2026) moving with its own two idles (tools/anipet.mjs), never its fall: a herd
 *  of a few, lent to the slots that want one as they are placed (like the wavers, 06-track.js). Late in a run one comes charging
 *  down a lane at you instead (OBS.cow, 09-obstacles.js). */
function cow(k,x,z,ry=0){(k.cows||(k.cows=[])).push([x,z,ry]);}
const herd=[]; let herdClip=null, herdAsked=false;
let cowKit=null;
/** what every cow is made from: her bone names, her motions (once they are here) and three coats; null until then */
function cowParts(){
  if(cowKit) return cowKit; if(!MODELS.gaiya) return null;
  if(!herdClip){if(!herdAsked){herdAsked=true; fetch('assets/moves/gaiya.json').then(r=>{if(!r.ok) throw new Error(r.status); return r.json();}).then(c=>{herdClip=c;}).catch(()=>{setTimeout(()=>{herdAsked=false;},8000);});} return null;}
  const names=MODELS.gaiya.bones.map(b=>b.n); for(const k in herdClip) animalClip(herdClip[k],names);
  // three coats, like Kathmandu's street cows: black and white as she comes, brown and white, and cream all over (the file's own sRGB colours, repainted)
  const G=MODELS.gaiya.geo, src=G.userData.srgb||G.attributes.color.array, lin=LINEAR?(x=>x<.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)):(x=>x);
  const coat=f=>{const o=new Float32Array(src.length); for(let i=0;i<src.length;i+=3){const c=f((src[i]+src[i+1]+src[i+2])/3,src[i],src[i+1],src[i+2]); for(let j=0;j<3;j++) o[i+j]=lin(c[j]);} return o;};
  return cowKit={names,coats:[null,coat((l,r,g,b)=>l<.45?[.36+.3*l,.2+.25*l,.1+.2*l]:[r,g*.97,b*.92]),coat(l=>{const m=.7+.3*l; return [m,m*.94,m*.84];})]};
}
/** one cow in coat i (of 3): {g, b: bones, rest: their resting places} */
function makeCow(i){
  const K=cowParts(), rig=skinnedRig('gaiya',K.coats[i%3],SKIN_MAT,null), g=new THREE.Group(); rig.body.position.z=0.48; g.add(rig.body);   // (the model's middle on the spot)
  return {g,b:rig.bones,rest:rig.bones.map(b=>b.position.clone())};
}
function herdReady(){
  if(herd.length) return true; if(!cowParts()) return false;
  for(let i=0;i<6;i++){const c=makeCow(i); c.g.visible=false; herd.push(Object.assign(c,{clip:herdClip[i%2?'chew':'idle'],ph:Math.random(),slot:null,lt:null}));}
  return true;
}
/** the cows lent to slot s go back to the herd */
function herdFree(s){if(!s.cows) return; for(const c of s.cows){s.g.remove(c.g); c.g.visible=false; c.slot=null;} s.cows=null;}
/** the cows a slot's street life asked for (k.cows), from those free; none if the herd isn't here yet */
function herdPlace(s,k){if(!k.cows||!herdReady()) return; for(const [x,z,ry] of k.cows){const free=herd.filter(h=>!h.slot); if(!free.length) return; const c=pick(free); c.slot=s; (s.cows||(s.cows=[])).push(c); c.g.position.set(x,.25,z); c.g.rotation.y=ry; c.g.visible=true; s.g.add(c.g);}}
/** each frame: a cow near enough to see plays her idle; the rest are hidden (a skinned model is drawn even off screen) */
function herdMove(s,t){
  const z=s.d+s.c-dist, near=z>-14&&z<95; for(const c of s.cows){c.g.visible=near; const dt=c.lt===null?0:Math.min(0.1,Math.max(0,t-c.lt)); c.lt=t; if(!near) continue;
    c.ph+=dt/c.clip.T; c.b.forEach((b,k)=>clipPose(c.clip,c.ph,k,b.quaternion,b.position,c.rest[k]));}
}
/** A street dog asleep in a curl. */
function napDog(k,x,z){const c=pick([0xb98a5a,0x8a6240,0x2e2a28,0xd8ccb8,0xa87a4a]); k.sph(.2,c,x,.36,z,7,1.25,.62,1); k.sph(.11,c,x+.2,.37,z+.14,6,1,.85,1.1); k.sph(.05,0x1a1a1a,x+.22,.36,z+.26,4); for(const s of [-1,1]) k.cone(.045,.09,c,x+.16+s*.06,.48,z+.1,4); k.cyl(.03,.34,c,x-.1,.32,z+.2,5,0,0,1.3);}
function pigeons(k,v,z,n=12){for(let i=0;i<n;i++){const x=hX(v+rand(-1.3,1.3)), b=z+rand(-1.4,1.4); if(i%3&&k.model('pigeon',{len:.36},x,.26,b,rand(0,6.28),rand(.85,1.1))) continue; const c=pick([0x6f7680,0x5a616c,0x868d96,0xd8d8d6]); k.sph(.075,c,x,.34,b,4,.9,.85,1.5); k.sph(.04,c,x,.43,b-.09,4);}}
/** The cycle rickshaws that wait at the mouth of Asan and Thamel: painted hood, two big wheels, a bell on the bars. */
function rickshaw(k,x,z,ry=0){const c=pick([0xb8322a,0x2f5f8f,0x3e7d4f,0xd9a43a]); if(k.copy(modelPaint('cycle',{len:2.5},'p'+c,reds(c)),x,.25,z,ry)) return; const C=Math.cos(ry), S=Math.sin(ry), at=(dx,dz)=>[x+dx*C+dz*S,z-dx*S+dz*C], bx=(w,h,d,col,dx,dy,dz,rx=0)=>{const [a,b]=at(dx,dz); k.box(w,h,d,col,a,.25+dy,b,rx,ry,0);};
  for(const [dx,dz] of [[-.42,.5],[.42,.5],[0,-1.15]]){const [a,b]=at(dx,dz); k.cyl(.36,.05,0x1a1a1a,a,.61,b,11,0,ry,Math.PI/2); k.cyl(.3,.06,0xa8acb0,a,.61,b,11,0,ry,Math.PI/2);} bx(.8,.1,.62,c,0,.72,.5); bx(.78,.5,.1,0x8a1c1c,0,1.0,.82); bx(.78,.1,.5,0x8a1c1c,0,.82,.52); for(let i=0;i<4;i++){const a=-.1+i*.42; bx(.86,.05,.42,i%2?c:0xe9c46a,0,1.42+Math.sin(a+.5)*.34,.86-i*.3,.9-i*.5);}
  bx(.06,.06,1.5,0x2a2a2c,0,.66,-.35); bx(.05,.6,.05,0x2a2a2c,0,.9,-1.0,.25); bx(.56,.04,.04,0xb0b4b8,0,1.2,-.92); bx(.18,.07,.26,0x1a1a1a,0,1.0,-.3);}
/* ----- things ----- */
function gasRow(k,v,z){for(let i=0;i<6;i++){const x=hX(v-.3+(i%2)*.36), b=z-.7+Math.floor(i/2)*.42; k.cyl(.16,.5,pick(LPG),x,.5,b,8); k.cyl(.09,.12,0x8a8f94,x,.8,b,7);}}
function waterCans(k,v,z){for(let i=0;i<5;i++) k.box(.2,.42,.3,pick([0xe3bd3a,0x2f5f9a,0xe8e6da,0x3f7a52]),hX(v+rand(-.1,.1)),.46,z-.8+i*.38); k.cyl(.34,.85,0x2f5f9a,hX(v-.6),.67,z,10); person(k,hX(v+.5),.25,z+.5,pick(CLOTH),{woman:true,ry:HB.o*1.57});}

/** A dented metal bin; a few pallets with sacks on them; paving blocks stacked for a job somebody will finish. */
function bin(k,v,z){const x=hX(v); k.model('tcan',{h:.92},x,.25,z,rand(0,6.28))||k.cyl(.3,.9,0x8a8f90,x,.7,z,10);}
function pallets(k,v,z){const x=hX(v), n=randi(2,4); for(let i=0;i<n;i++) k.model('pallet',{w:1.15,len:1.3,h:.14,stretch:true},x+rand(-.04,.04),.25+i*.145,z+rand(-.04,.04),rand(-.08,.08)); const y=.25+n*.145; if(Math.random()<.65) for(let i=0;i<5;i++) k.sph(.3,pick([0xe6dcc4,0xd8cfb8,0xc9b48a]),x-.26+(i%2)*.5,y+.14+(i>3?.24:0),z-.42+Math.floor(i/2)*.42,6,1,.5,.8); else k.model('pallet',{w:1.15,len:1.3,h:.14,stretch:true},hX(.16),.95,z+.2,0);}
function pavers(k,v,z){const x=hX(v); k.model('paverpile',{len:1.7},x,.25,z,Math.PI/2); if(Math.random()<.6){k.cone(.62,.5,0xb8a888,x,.5,z+1.5,9); k.cyl(.02,1.3,0x8a6a42,x+.25,.95,z+1.45,4,.25,0,.2);}}
/** What each street's free pavement holds, and how likely each is. dens: the chance that it holds anything. */
const LIFE_AT={bikes:(k,z,w)=>bikes(k,z-w/2+.2,z+w/2-.2,Math.max(1,Math.floor((w-.3)/.82))),veg:(k,z)=>vegTrays(k,1.35,z),fruit:(k,z)=>fruitCycle(k,1.5,z),thela:(k,z)=>thela(k,1.45,z),chat:(k,z)=>chatpate(k,1.2,z),momo:(k,z)=>momoStall(k,1.1,z),tea:(k,z)=>chiyaBench(k,1.1,z-.9),shoes:(k,z)=>shoeShine(k,1.2,z),
  flowers:(k,z)=>flowerSeller(k,1.0,z),lottery:(k,z)=>lottery(k,1.2,z),carrom:(k,z)=>carrom(k,1.25,z),idlers:(k,z)=>idlers(k,.75,z),trek:(k,z)=>trekkers(k,1.2,z),luggage:(k,z)=>luggage(k,1.0,z),students:(k,z)=>students(k,1.3,z),porters:(k,z)=>porters(k,1.1,z),cow:(k,z)=>cow(k,hX(1.5),z,rand(-.4,.4)+pick([0,Math.PI])),
  dog:(k,z)=>{napDog(k,hX(1.5),z-.4); if(Math.random()<.4) napDog(k,hX(.8),z+.5);},rickshaw:(k,z)=>rickshaw(k,hX(1.55),z,rand(-.15,.15)+pick([0,Math.PI])),balloon:(k,z)=>balloons(k,1.5,z),gas:(k,z)=>gasRow(k,1.0,z),water:(k,z)=>waterCans(k,1.2,z),blanket:(k,z)=>blanket(k,1.3,z),
  bins:(k,z)=>{bin(k,1.15,z-.5); if(Math.random()<.6) bin(k,1.3,z+.45); if(Math.random()<.5) napDog(k,hX(1.7),z+.1);},pallets:(k,z)=>pallets(k,.9,z),pavers:(k,z)=>pavers(k,1.2,z),hens:(k,z)=>{for(let i=0;i<5;i++) k.model('hen',{h:.46},hX(rand(.5,1.9)),.25,z+rand(-1.2,1.2),rand(0,6)); k.cyl(.5,.5,0xc8a060,hX(.6),.5,z,9,0,0,0,1.5);},
  maize:(k,z)=>{for(let i=0;i<3;i++){k.cyl(.5,.06,0xc8a060,hX(1.2),.29,z-1+i,11); k.cyl(.43,.05,[0xb8301f,0xe9b53a,0xd8cfb8][i],hX(1.2),.33,z-1+i,11);} sitter(k,.45,.5,z,{woman:true});},stack:(k,z)=>{const x=hX(1.0); k.cyl(.85,1.1,0xf2e2b8,x,.8,z,9,0,0,0,.92).as('thatch'); k.cone(1.1,1.2,0xf6e8c8,x,1.9,z,9).as('thatch');},
  wood:(k,z)=>{for(let r=0;r<3;r++) for(let i=0;i<5-r;i++) k.cyl(.13,1.1,i%2?0xb08a62:0x9a744e,hX(.7),.39+r*.23,z-.5+i*.26+r*.13,6,0,0,Math.PI/2).as('bark'); k.cyl(.2,.5,0x9a744e,hX(1.7),.5,z-.9,8).as('bark');}};
const LIFE={
  gaun:{dens:.95,mix:{veg:2,hens:3,maize:2,stack:1.6,porters:.8,cow:1,tea:.8,wood:1.4,idlers:1}},
  start:{dens:.85,mix:{bins:.7,pallets:.5,bikes:2.2,fruit:1.4,tea:1,rickshaw:1.3,trek:2,chat:.8,dog:1,shoes:.5,flowers:.6}},
  asan:{dens:.95,mix:{bins:.6,pallets:.9,veg:3.6,porters:1.8,flowers:1.8,lottery:.9,cow:.9,chat:.7,rickshaw:.7,blanket:.4}},
  putali:{dens:.9,mix:{bins:.8,pavers:.7,bikes:4,chat:1.6,momo:1.2,students:2.4,tea:.8,fruit:.7}},
  bandh:{dens:.7,mix:{bins:1,pavers:.9,idlers:2.4,carrom:2,dog:2.2}},
  dharahara:{dens:.75,mix:{bikes:1.4,thela:1.2,shoes:1.2,balloon:.9,chat:1.4,fruit:1}},
  foot:{dens:.85,mix:{bins:.7,pavers:.6,bikes:2,fruit:1.6,tea:1.4,gas:.7,cow:.8,chat:1,thela:1}},
  kalanki:{dens:.9,mix:{pallets:1.2,pavers:1.4,bins:.8,thela:2.4,luggage:2.6,tea:1.6,bikes:1.8,momo:.9,cow:.7}},
  samakhusi:{dens:.85,mix:{bins:.9,pavers:1,pallets:.5,bikes:2,carrom:1.3,dog:1.8,momo:1.5,water:1.2,gas:.8,tea:.8}},
  thamel:{dens:.85,mix:{bins:.9,momo:2,bikes:2,dog:1,rickshaw:1.2,trek:1,chat:.9}},
  boudha:{dens:.7,mix:{flowers:1.2,tea:1.2,trek:1.2,dog:1.4,blanket:1.4}},
};
/** Fills the free pavement of a slot just built (its houses are still in HB). */
function streetLife(s,k,sid){
  const L=LIFE[sid]; if(!L||!s.plots) return;
  for(const p of s.plots) if(!p.main&&!p.alley&&p.b-p.a>2.2&&Math.random()<L.dens) LIFE_AT[weighted(L.mix)](k,(p.a+p.b)/2,p.b-p.a);
}
/* ----- poles and cables ----- pole: on every n-th slot; n cables strung along the kerb between them, sagging */
const CABLES={start:{every:3,n:8,v:2.1},thamel:{every:3,n:8,v:2.1},samakhusi:{every:3,n:6,v:2.15},asan:{every:3,n:6,v:2.2},foot:{every:4,n:7,v:2.1},kalanki:{every:4,n:7,v:2.2},putali:{every:0,n:5,v:.2},bandh:{every:0,n:4,v:.2}};
const CABLE_T=hcol(0x1b1b1d);
/** Electric, phone and internet lines along the street, and the knot of them on each pole (the thing every visitor photographs). */
function streetCables(s,k,sid,empty){
  const c=CABLES[sid]; if(!c) return; const z1=s.c, z0=s.c-s.len, e=c.every||3, q=s.index%e, lines=empty?Math.ceil(c.n/2):c.n;
  for(let i=0;i<lines;i++){const y0=(c.every?4.55:3.62)+i*.17+(i%3)*.05, sag=c.every?.35+((i*37)%5)*.11:.12, v=c.v-(i%3)*.09, f=t=>y0-sag*4*t*(1-t), n=empty?4:2;
    for(let j=0;j<n;j++){const a=j/n, b=(j+1)/n, za=lerp(z1,z0,a), zb=lerp(z1,z0,b), ya=f(empty?a:(q+a)/e), yb=f(empty?b:(q+b)/e), x=hX(v), o=HB.o>0, zl=o?za:zb, zr=o?zb:za, yl=o?ya:yb, yr=o?yb:ya; hq(x,yl-.022,zl,x,yr-.022,zr,x,yr+.022,zr,x,yl+.022,zl,HB.o,0,0,'white',CABLE_T,null);}}
  if(c.every&&(q===0||empty)){const x=hX(c.v+.06), z=z1-.12; k.cyl(.1,6.6,0x9a9c98,x,3.3,z,7,0,0,0,1.35); k.box(1.1,.07,.07,0x7a7c78,x,6.1,z); k.box(.8,.07,.07,0x7a7c78,x,5.6,z); for(const d of [-.45,-.15,.15,.45]) k.cyl(.035,.14,0xe8e4da,x+d,6.2,z,5);
    for(let i=0;i<5;i++) k.cyl(.17+(i*7%4)*.05,.07,i%2?0x161618:0x232326,x+HB.o*(.06-(i%2)*.1),4.35+i*.24,z+.1+(i%2)*.05,9,Math.PI/2+(i%3-1)*.16,0,(i%2?1:-1)*.2); k.box(.3,.42,.2,0x8f9492,x,3.5,z+.15); k.box(.2,.26,.16,0x1f1f22,x,4.05,z+.14);
    if(Math.random()<.22){k.cyl(.3,.8,0x6f7672,x-HB.o*.38,5.2,z,9); for(const d of [-.14,.14]) k.cyl(.04,.2,0xb8bcb8,x-HB.o*.38+d,5.7,z,5);}   // a transformer
    for(let i=0;i<3;i++){const y=4.6+i*.35, a=hX(c.v), b=hX(.05), l=Math.min(a,b), r=Math.max(a,b), up=HB.o>0; hq(l,(up?y-.5:y)-.02,z-.3,r,(up?y:y-.5)-.02,z-.3,r,(up?y:y-.5)+.02,z-.3,l,(up?y-.5:y)+.02,z-.3,0,0,1,'white',CABLE_T,null);}}   // and lines off to the houses
}

/* ----- the durbar squares ----- no street fronts: the palace on one side of Patan, old houses far back everywhere else, open paving between */
const SQUARES={basantapur:squareSlot,patan:squareSlot,swayambhu:stairSlot,pashupati:ghatSlot};
/** Beside Swayambhu's stairs: the old stone parapet, then the forested hill the monkeys own. */
function stairSlot(s,k){
  const z1=s.c, z0=s.c-s.len; tFront(-.08,z0,z1,.25,1.45,'bricks',hcol(0xb4ada0),2); hUp(-.5,-.06,z0,z1,1.45,'concrete',STONE); hillBank(k,-.5,z0,z1,1.42);
  for(let i=0;i<3;i++) tree(k,hX(-1.6-i*1.9+rand(-.3,.3)),1.9+i*.85,rand(z0+.8,z1-.8),rand(1.5,2.3)); if(s.index%6===3&&!(s.index%12===3&&k.model('chorten',{h:2.3},hX(.35),.25,0,HB.o*Math.PI/2))) chaitya(k,hX(.55),.25,0,.95,pick([0xe6e0d2,0xb0a898]));   // the little votive stupas that line the stairs
}
/** Pashupati. Left: the ghat steps down to the Bagmati, and the pilgrims' houses on the far bank. Right: terraces climbing to the Mrigasthali woods. */
function ghatSlot(s,k){
  const z1=s.c, z0=s.c-s.len, T=[0xb0a590,0xa3987f,0x978c74,0x8a8069]; if(s.side>0){tFront(-.7,z0,z1,.25,1.35,'bricks',hcol(0xb8ab94),2); hUp(-3.4,-.65,z0,z1,1.35,'concrete',STONE); tFront(-3.4,z0,z1,1.35,2.8,'bricks',hcol(0xa89c86),2); hillBank(k,-3.4,z0,z1,2.8); for(let i=0;i<3;i++) tree(k,hX(-4.5-i*1.8),3.2+i*.5,rand(z0+.7,z1-.7),rand(1.6,2.4));
    if(s.index%3===1) shikhara(k,-2.1,s.c-s.len/2,.42,0xe8e2d4); else if(s.index%3===2) chaitya(k,hX(-1.9),1.35,s.c-s.len/2,1.0); return;}
  for(let i=0;i<4;i++) hUp(-.85*(i+1),-.85*i,z0,z1,.25-.36*i,'concrete',hcol(T[i])); hUp(-15,-3.4,z0,z1,-1.5,'gravel',hcol(0x6c7468));   // the river itself: bagmatiGhats (06i-rivers.js)
  for(let i=0;i<5;i++){const v=-14.6-.8*i, y=-1.25+.42*i; hFront(v,HB.o>0?z1:z0,HB.o>0?z0:z1,y,y+.42,'concrete',hcol(T[i%4]),null); hUp(v-.8,v,z0,z1,y+.42,'concrete',hcol(T[(i+1)%4]));} hUp(-26,-18.6,z0,z1,.85,'concrete',STONE2);
  const r=s.index%4, zc=(z0+z1)/2, H={kind:'newar',W:s.len-.2,zn:z1-.1,zf:z0+.1,shop:false,bare:false,tint:pick(PAINT.brick),accent:0xf4efe4,green:0,washP:0,litP:.6,back:21,fl:3,gh:2.75,fh:2.3,z:m=>HB.o>0?z1-.1-m:z0+.1+m,wash:false};
  if(r===0){tFront(-20.5,z0,z1,.85,4.4,'rArcade',hcol(0xe9e2d2),2.4,[255,180,90]); hBox(-20.5,-20.2,4.3,4.7,z0,z1,'white',hcol(0xe9e2d2),true); for(const z of [z0+1.6,z1-1.6]) k.add(gHemi,0xe9e2d2,hX(-22),4.6,z,1.1,1,1.1);} else if(r===2){newarTemple(k,-22,zc,1.5,{steps:2,sh:.3,roofs:2,h:2.2,gold:1,reach:1.1}); for(let i=0;i<3;i++) k.leaf(rand(1,1.7),LEAFY[i],hX(-25),2.6,z0+1+i*2,6);} else houseNewar(H,k);
}
function squareSlot(s,k,sid){
  const z1=s.c, z0=s.c-s.len, palace=sid==='patan'&&s.side<0, i=s.index;
  if(palace){palaceWing(k,-1.8,z0,z1,3); block(-1.1,-.35,.25,.68,z0,z1,'bricks',BRICK_T,2.2); if(Math.random()<.75) for(let j=randi(1,3);j>0;j--) sitter(k,-.42,.68,rand(z0+.6,z1-.6)); if(i%5===2) palaceTower(k,-6.5,s.c-s.len/2,1.7,2); if(Math.random()<.35) visitor(k,hX(1.1),.25,rand(z0+1,z1-1),pick([0,Math.PI]),pick(['local','tourist','child'])); return;}
  backRow(k,sid==='patan'?17:s.side<0?12.5:15.5,z0,z1);
  const zc=(z0+z1)/2, r=i%7;   // the square's small things, scattered so the paving still reads as open
  if(r===0){newarTemple(k,-6.2,zc,1.15,{steps:2,sh:.32,roofs:2,h:2.1,gold:i%2,reach:.9}); if(Math.random()<.6) sitter(k,-3.6,.57,zc+rand(-1,1));}
  else if(r===1){blanket(k,-.6,zc-1.1); if(Math.random()<.7) blanket(k,-.8,zc+1.6);}
  else if(r===2){if(i%14===2) shikhara(k,-5.4,zc,.95,0xb0a898); else{chaitya(k,hX(-3.2),.25,zc-1.1,1.15); chaitya(k,hX(-3.6),.25,zc+1.2,.85,0xb0a898); visitor(k,hX(-1.8),.25,zc,HB.o*-1.57,'devotee');}}
  else if(r===3){pigeons(k,-3.2,zc,16); visitor(k,hX(-1.6),.25,zc+.6,HB.o*1.57,'child'); visitor(k,hX(-1.3),.25,zc-.4,HB.o*1.57,'local');}
  else if(r===4){k.cyl(1.5,.5,0x8a8377,hX(-5.5),.5,zc,10); k.cyl(1.6,.1,0xa9a195,hX(-5.5),.8,zc,10); for(const a of [.2,1.1]) sitter(k,-5.5+1.5*Math.cos(a),.85,zc+1.5*Math.sin(a)); tree(k,hX(-5.5),.8,zc,1.9);}
  else if(r===5){if(sid==='patan') balloons(k,-1.4,zc); else rickshaw(k,hX(-1.2),zc,rand(-.5,.5)); napDog(k,hX(-3.6),zc+1.5);}
  else {stoneLion(k,hX(-4.2),.25,zc-1.0,1.0,HB.o*Math.PI/2); stoneLion(k,hX(-4.2),.25,zc+1.0,1.0,HB.o*Math.PI/2); block(-9,-5,.25,1.2,zc-2,zc+2,'bricks',BRICK_T,2); block(-8.4,-5.6,1.2,3.9,zc-1.4,zc+1.4,'nDalan',BRICK_T,3); hipRoof(-7,zc,2.3,.2,3.9,5.4,'tiles',hcol(0xe8ddd4)); k.cone(.14,.7,0xd9a236,hX(-7),5.8,zc,6);}
  for(let j=randi(1,2);j>0;j--) visitor(k,hX(rand(-2.6,1.4)),.25,rand(z0+.6,z1-.6),pick([0,Math.PI,HB.o*1.57,HB.o*-1.57]),pick(['local','local','tourist','child','devotee']));
}
