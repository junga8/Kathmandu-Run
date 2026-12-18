// Kathmandu Dash: Momo Run — powerups. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   11. POWER-UPS & FESTIVAL PICKUPS
   ===================================================================== */
const PU_INFO={
  shield:{icon:'☸',label:'Prayer Wheel Shield',dur:Infinity,w:3.2},   // lasts until you are hit, and takes that hit before an extra life does
  chiya:{icon:'☕',label:'Chiya Rush',dur:6,w:2},   // half as fast again and double points, but one touch ends the run
  magnet:{icon:'🍩',label:'Sel Roti Magnet',dur:10,w:3},
  kite:{icon:'🪁',label:'Kite Flight',dur:12,w:0},   // back (owner, 18 Dec 2026): up over the traffic along a trail of momos. Only from a stone spout, never a box
  dalbhat:{icon:'🍛',label:'Dal Bhat Power',dur:9,w:0},     // placed where it rewards skill, see placeDalbhat()
};
const PW={shield:0,chiya:0,magnet:0,kite:0,dalbhat:0};
const haloMat=new THREE.MeshBasicMaterial({color:0xffe066,transparent:true,opacity:.7});
const glowMat=new THREE.SpriteMaterial({map:puffTex,color:0xffe9a0,transparent:true,opacity:.55,depthWrite:false});
// The Mystery Box: a marigold-yellow crate with a big '?' in sign painter's lettering, brass corners and flowers along the top.
// You run into it, it bursts, and the power inside pops out over your head (popBox). Drawn here: the box from Sketchfab we
// tried first carried another game's artwork.
const BOX=0.84;
function drawBox(g,s){
  const d=g.createLinearGradient(0,0,0,s); d.addColorStop(0,'#ffd24a'); d.addColorStop(1,'#f0921a'); g.fillStyle=d; g.fillRect(0,0,s,s);
  g.save(); g.globalAlpha=0.2; g.fillStyle='#c01630'; const n=8, q=s/n; for(let i=0;i<=n;i++) for(let j=0;j<=n;j++) if((i+j)%2===0){g.beginPath();g.moveTo(i*q,j*q-q*0.42);g.lineTo(i*q+q*0.42,j*q);g.lineTo(i*q,j*q+q*0.42);g.lineTo(i*q-q*0.42,j*q);g.fill();} g.restore();   // dhaka cloth diamonds
  const r=g.createRadialGradient(s/2,s/2,s*0.08,s/2,s/2,s*0.5); r.addColorStop(0,'rgba(255,240,170,.95)'); r.addColorStop(1,'rgba(255,220,110,0)'); g.fillStyle=r; g.fillRect(0,0,s,s);
  g.font=`800 ${s*0.86}px "Baloo 2",sans-serif`; g.textAlign='center'; g.textBaseline='alphabetic'; g.lineJoin='round'; const x=s/2, y=s*0.79;
  g.lineWidth=s*0.13; g.strokeStyle='#152b66'; g.strokeText('?',x+s*0.025,y+s*0.045); g.strokeStyle='#c01630'; g.strokeText('?',x,y); g.fillStyle='#fffaf0'; g.fillText('?',x,y);
}
let boxMat=null;
const boxGeo=new THREE.BoxGeometry(BOX*0.95,BOX*0.95,BOX*0.95), boxPlank=new THREE.PlaneGeometry(BOX,BOX);
function boxMaterial(){
  if(boxMat) return boxMat; const t=canvasTex(256,256,(g,w)=>drawBox(g,w));
  boxMat=new THREE.MeshLambertMaterial({map:t,emissive:0x6a6a6a,emissiveMap:t,side:THREE.DoubleSide});   // a little light of its own, so it reads in a power cut
  if(document.fonts) document.fonts.load('800 220px "Baloo 2"','?').then(()=>{drawBox(t.image.getContext('2d'),256);t.needsUpdate=true;}).catch(()=>{});
  return boxMat;
}
function buildBox(){
  const g=new THREE.Group(), h=BOX/2; g.add(new THREE.Mesh(boxGeo,boxMaterial()));
  g.add(mkModel(k=>{const w=0.075, L=BOX-0.02;
    for(const a of [-h,h]) for(const b of [-h,h]){k.box(L,w,w,0xc01630,0,a,b);k.box(w,L,w,0xc01630,a,0,b);k.box(w,w,L,0xc01630,a,b,0);}
    for(const a of [-h,h]) for(const b of [-h,h]) for(const c of [-h,h]) k.box(0.13,0.13,0.13,0xe0b040,a,b,c);
    for(let i=0;i<12;i++){const s=Math.floor(i/3), u=(i%3-1)*0.24, x=s<2?u:(s===2?-h:h), z=s<2?(s===0?-h:h):u; k.sph(0.075,i%2?0xffb300:0xff6f00,x,h+0.05,z,6);}}));   // marigolds round the top
  return g;
}
/** The box bursts: its six sides fly off, what was inside rises over the runner's head, spins there for a moment and drops into them, and only then does it work. */
const boxFx={g:null,t:9,prize:null,paid:true,x:0,y:0,d:0,sides:[],models:{}};
function popBox(p,prize){
  payBox(); const F=boxFx;
  if(!F.g){F.g=new THREE.Group(); scene.add(F.g); const glow=new THREE.Sprite(glowMat); glow.scale.set(2.3,2.3,1); F.glow=glow; F.hold=new THREE.Group(); F.hold.add(glow); F.g.add(F.hold);
    for(const [x,y,z] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const m=new THREE.Mesh(boxPlank,boxMaterial()); m.userData.n=new THREE.Vector3(x,y,z); F.sides.push(m); F.g.add(m);}}
  if(!F.models[prize]){const q=buildPickup(prize); world.remove(q.g); F.models[prize]=q.inner; q.inner.scale.setScalar(1.35); F.hold.add(q.inner);}
  for(const k in F.models) F.models[k].visible=k===prize;
  Object.assign(F,{t:0,prize,paid:false,x:p?p.x:P.x,y:p?p.y:1.4,d:p?p.d:dist}); F.g.visible=true;
  F.sides.forEach(m=>{m.userData.v=m.userData.n.clone().multiplyScalar(rand(2.2,3.6)).add(new THREE.Vector3(rand(-1,1),rand(2.4,4),rand(-2.5,-0.5))); m.userData.w=[rand(-9,9),rand(-9,9),rand(-9,9)];});
  for(const c of [0xff8f00,0xffd54f,0xc8102e]) burst(F.x,F.y,F.d,c,9);
  tell(prize);
  Snd.box(prize==='dalbhat'); buzz(prize==='dalbhat'?[30,40,60]:30); if(reducedMotion()) payBox();
}
function payBox(){const F=boxFx; if(F.paid) return; F.paid=true; if(F.prize==='dalbhat'){hitStop(0.08);shake(0.25);} activatePower(F.prize,true);}
function updateBoxFx(dt){
  const F=boxFx; if(F.t>1.2){if(F.g&&F.g.visible) F.g.visible=false; return;} F.t+=dt; const t=F.t;
  F.g.position.set(0,0,0); const z0=-(F.d-dist), up=smooth(clamp(t/0.34,0,1)), over=1+0.18*Math.sin(clamp(t/0.5,0,1)*Math.PI), drop=smooth(clamp((t-0.68)/0.2,0,1));
  for(const m of F.sides){const n=m.userData.n, v=m.userData.v, w=m.userData.w; m.visible=t<0.75; if(!m.visible) continue;
    m.position.set(F.x+n.x*BOX/2+v.x*t,F.y+n.y*BOX/2+v.y*t-7*t*t,z0+n.z*BOX/2+v.z*t); m.lookAt(m.position.x+n.x,m.position.y+n.y,m.position.z+n.z+1e-4); m.rotateX(w[0]*t); m.rotateY(w[1]*t); m.rotateZ(w[2]*t); m.scale.setScalar(Math.max(0.02,1-t/0.75));}
  const top=P.y+2.65; F.hold.visible=t<0.9; F.hold.position.set(lerp(F.x,P.x,up),lerp(lerp(F.y,top,up)*(up<1?over:1),P.y+1,drop),lerp(z0,-0.35,up)); F.hold.scale.setScalar((0.35+0.65*up)*(1-drop*0.75)); F.hold.rotation.y=t*9;
  if(t>0.86&&!F.paid){burst(P.x,P.y+1.1,dist,0xffe066,10); payBox();}
}
function closeBox(){boxFx.t=9; boxFx.paid=true; if(boxFx.g) boxFx.g.visible=false;}
/** What each prize is called and what it does, for the sign that comes up with it. */
function buildPickup(type){
  const g=new THREE.Group(),inner=new THREE.Group(); g.add(inner);
  if(type==='shield'){const c=new THREE.Mesh(gCyl(1,1,16),omMat);c.scale.set(0.3,0.42,0.3);inner.add(c);inner.add(mkModel(k=>{k.cone(0.33,0.18,0xd4a72c,0,0.3,0,16);k.cyl(0.04,0.75,0x6b4220,0,-0.25,0,6);k.sph(0.06,0xd4a72c,0,0.45,0,6);}));}
  else if(type==='chiya') inner.add(mkModel(k=>{k.cyl(0.17,0.32,0xf7f3ea,0,0,0,14,0,0,0,0.78);k.cyl(0.155,0.02,0xa8703f,0,0.155,0,14);k.tor(0.08,0.025,0xf7f3ea,0.19,0.02,0);k.cyl(0.3,0.03,0xf7f3ea,0,-0.17,0,16);}));
  else if(type==='magnet') inner.add(mkModel(k=>{k.tor(0.3,0.09,0xb8651e,0,0,0);k.tor(0.3,0.05,0xd9893a,0,0,0.05);}));
  else if(type==='kite'){const kk=buildKite(0.62); kk.position.y=0.2; inner.add(kk);}
  else if(type==='box') inner.add(buildBox());
  else if(type==='life') inner.add(mkModel(k=>{ // an extra life: a red heart, the same ♥ as the HUD
    k.sph(0.16,0xe8344e,-0.15,0.1,0,12,1,1,0.8); k.sph(0.16,0xe8344e,0.15,0.1,0,12,1,1,0.8); k.cone(0.3,0.4,0xe8344e,0,-0.12,0,16,Math.PI,0,0);}));
  else if(type==='marigold') inner.add(mkModel(k=>{k.tor(0.3,0.08,0xff8c00,0,0,0);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;k.sph(0.08,i%2?0xffc107:0xff6f00,Math.cos(a)*0.3,Math.sin(a)*0.3,0,6);}}));
  else if(type==='dalbhat'){const m=mkModel(k=>{ // steel thali: rice, dal, tarkari, saag, achar, papad
    k.cyl(0.42,0.04,0xc9ced6,0,0,0,24); k.tor(0.42,0.025,0xb8bec8,0,0.02,0,Math.PI/2,0,0);
    k.add(gHemi,0xfaf8f2,-0.08,0.02,0.05,0.2,0.16,0.2);
    for(const [x,z,c] of [[0.2,-0.12,0xe0a030],[0.22,0.14,0x6b8e23],[-0.05,-0.27,0xd2691e]]){k.cyl(0.09,0.06,0xc9ced6,x,0.05,z,14);k.cyl(0.078,0.02,c,x,0.08,z,14);}
    k.sph(0.05,0xc62828,-0.28,0.04,-0.1,6); k.cyl(0.12,0.01,0xe6c27a,-0.25,0.05,0.22,14,0.4,0,0); k.sph(0.035,0x2e7d32,-0.02,0.04,0.28,6);});
    m.rotation.x=0.6; inner.add(m);}
  const halo=new THREE.Mesh(gTor(0.6,0.035),haloMat); g.add(halo); if(type==='box') halo.scale.setScalar(1.22);
  const gl=new THREE.Sprite(glowMat); gl.scale.set(1.9,1.9,1); g.add(gl);
  world.add(g); return {type,g,inner,halo,active:false,d:0,x:0};
}
const pickups=[]; let nextPowerD=0;
function spawnPickup(type,lane,d,y){let p=pickups.find(q=>!q.active&&q.type===type);if(!p){p=buildPickup(type);pickups.push(p);}p.active=true;p.d=d;p.x=LANES[lane];p.y=y||1.25;p.g.visible=true;}
function clearPickups(){for(const p of pickups){p.active=false;p.g.visible=false;}}
/** What's in a Mystery Box: a shield, chiya or the magnet or, now and then, Dal Bhat Power. The kite and extra lives come
 *  only from the stone spouts (dharaGift). See KDCore.boxWeights. */
function pickPowerType(){const b={};for(const k in PU_INFO) if(PU_INFO[k].w>0) b[k]=PU_INFO[k].w;
  return weighted(KDCore.boxWeights(b,{chase:chaseClose,shielded:PW.shield>0,overdue:dalbhatOverdue(),dalbhatOk:dalbhatReady()}));}
