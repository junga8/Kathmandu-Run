// Kathmandu Dash: Momo Run — lighting. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   13. LIGHTING: time of day, zones, load-shedding, weather
   ===================================================================== */
const TODK=[[0.00,0xffc890,0xffc070,0.8,0.62,0.1],[0.10,0xf9d9a8,0xffe0a8,0.95,0.75,0],[0.30,0x9dd3f5,0xfff6e6,1.0,0.85,0],
  [0.47,0xffc07a,0xffb070,0.9,0.72,0],[0.57,0xf47a4c,0xff7a40,0.68,0.56,0.2],[0.66,0x3d2d5e,0x9080c0,0.32,0.4,0.72],
  [0.73,0x101839,0x7f8fd0,0.22,0.32,1],[0.92,0x18204a,0x7f8fd0,0.22,0.32,1],[1.00,0xffc890,0xffc070,0.8,0.62,0.1]]
  .map(k=>({t:k[0],sky:new THREE.Color(k[1]),sun:new THREE.Color(k[2]),si:k[3],hi:k[4],n:k[5]}));
/** Filmic cools daylight a little: a warmer sun and fill bring back the golden Kathmandu light (linear values). */
const WARM_SUN=new THREE.Color().setRGB(1,0.88,0.72), WARM_FILL=new THREE.Color().setRGB(1,0.94,0.84);
let todT=0.03, lsTimer=0, lsNext=40, lsF=0, darkness=0, nightF=0, upF=0, rainF=0, fogF=0, duskF=0, dustF=0, smogF=0, fogDay=Math.random()<0.6;
const zoneTint=new THREE.Color(0xffffff),_c1=new THREE.Color(),_c2=new THREE.Color(),WHITE=new THREE.Color(0xffffff),DUSK=new THREE.Color(0xff8a60),RAINSKY=new THREE.Color(0x7d8794),FOGSKY=new THREE.Color(0xe6e2da),SMOGSKY=new THREE.Color(0xc9b48e),DUSTSKY=new THREE.Color(0xc8a878);
const vignette=document.getElementById('vignette'), dustEl=document.getElementById('dust');
function updateLighting(dt,t){
  if(state==='title'){const prev=todT;todT=(todT+dt/DAY_LEN)%1;if(todT<prev)fogDay=Math.random()<0.6;}
  let a=TODK[0],b=TODK[1];
  for(let i=0;i<TODK.length-1;i++) if(todT>=TODK[i].t&&todT<=TODK[i+1].t){a=TODK[i];b=TODK[i+1];break;}
  const f=(todT-a.t)/Math.max(1e-6,b.t-a.t), zi=zoneAt(dist), zone=ZONES[zi];
  zoneTint.lerp(_c2.set(zone.tint),damp(0.6,dt));
  lsF+=((lsTimer>0?1:0)-lsF)*damp(lsTimer>0?5:2,dt);
  rainF+=((ev&&ev.type==='rain'?1:0)-rainF)*damp(0.6,dt);
  fogF+=((fogDay&&todT<0.16&&state!=='title'?1:0)-fogF)*damp(0.5,dt);
  duskF+=((zone.dusk?1:0)-duskF)*damp(0.5,dt);
  dustF+=((zone.bonus&&!curLevel&&PW.mask<=0&&state==='play'?1:0)-dustF)*damp(1.2,dt);
  // exhaust and road dust on the main roads, thicker in a jam or rush hour; clean air on a bandh day and at the shrines
  const smogT=state==='play'&&trafficAt(dist+20)==='main'?(ev&&(ev.type==='jam'||ev.type==='rush')?1:0.55):state==='play'&&trafficAt(dist+20)==='lanes'?0.25:0;
  smogF+=(smogT-smogF)*damp(0.35,dt);
  nightF=lerp(a.n,b.n,f); const dayLight=1-nightF;
  darkness=Math.max(nightF,lsF,duskF*0.35);
  const bright=(1-0.82*lsF)*(1-0.3*rainF);
  _c1.copy(a.sky).lerp(b.sky,f).multiply(_c2.copy(WHITE).lerp(zoneTint,0.35));
  _c1.lerp(DUSK,duskF*0.55*dayLight).lerp(RAINSKY,rainF*0.6*dayLight).lerp(FOGSKY,fogF*0.7*dayLight).lerp(SMOGSKY,smogF*0.45*(1-nightF*0.6)).lerp(DUSTSKY,dustF*0.75).multiplyScalar(bright);
  if(LINEAR) _c1.multiplyScalar(0.8);   // filmic lifts pale skies towards white: keep the sky's colour
  skyCol.copy(_c1); scene.fog.color.copy(_c1); if(skyDome) skyDome.position.copy(camera.position);
  scene.fog.near=Math.max(4,45-20*darkness-32*fogF-15*rainF-38*dustF-22*smogF); scene.fog.far=Math.max(scene.fog.near+12,140-35*darkness-55*fogF-30*rainF-70*dustF-38*smogF);
  sunLight.color.copy(a.sun).lerp(b.sun,f).lerp(DUSK,duskF*0.4); if(LINEAR) sunLight.color.multiply(WARM_SUN); sunLight.intensity=lerp(a.si,b.si,f)*(1-0.9*lsF)*(1-0.4*rainF);
  hemi.intensity=lerp(a.hi,b.hi,f)*(1-0.75*lsF)*(LINEAR?1.3:1);   // real colour darkens the shade side: more fill light hemi.color.copy(WHITE).lerp(_c1,0.3); if(LINEAR) hemi.color.multiply(WARM_FILL);
  headlamp.intensity=darkness*1.9; DOG_EYE_MAT.opacity=clamp((darkness-0.3)/0.4,0,1)*0.95;   // dogs' eye-shine (08b-street.js)
  const glow=Math.max(nightF,duskF*0.6)*(1-lsF);
  for(const m of BMATS) m.emissiveIntensity=glow*(LINEAR?0.5:0.9);   // lit windows: filmic needs less to glow
  for(const m of signMats) m.emissiveIntensity=glow*0.55;
  for(const m of NEON_SIGN_MATS) m.emissiveIntensity=0.15+glow*0.95; NEON.color.setScalar(0.3+0.85*glow); DISCO.color.setScalar(0.45+0.75*glow*(0.8+0.2*Math.sin(t*9)));   // neon dies in a power cut
  momoMat.emissive.setRGB(0.16+darkness*0.25,0.12+darkness*0.2,0.06+darkness*0.08);
  VC_GLOW.color.setScalar(0.85+0.15*Math.sin(t*13));
  const mt=(0.45+0.55*(1-darkness))*(1-0.5*Math.max(rainF,fogF,dustF));
  mtnFar.material.color.setRGB(mt*(0.9+0.1*dayLight),mt,mt*(1+0.1*nightF)); mtnNear.material.color.copy(mtnFar.material.color).multiplyScalar(0.92);
  mtnFar.material.opacity=0.8*(1-darkness*0.85)*(1-Math.max(rainF,fogF,dustF,smogF));   // the snow peaks show only on a clear day
  stars.material.opacity=nightF*0.9*(1-rainF);
  const dayP=clamp(todT/0.62,0,1),nightP=clamp((todT-0.62)/0.38,0,1);
  if(todT<0.62){sunMesh.position.set(lerp(-160,160,dayP),15+Math.sin(dayP*Math.PI)*95,-470);sunMesh.material.color.copy(sunLight.color).lerp(WHITE,0.4);sunGlow.material.opacity=0.6*(1-rainF);}
  else{sunMesh.position.set(lerp(-160,160,nightP),15+Math.sin(nightP*Math.PI)*90,-470);sunMesh.material.color.set(0xe8ecff);sunGlow.material.opacity=0.25;}
  const candlesOn=darkness>0.35; for(const s of slots) s.candle.on=candlesOn&&(!s.nk||s.nk==='food'||s.nk==='grill');   // only where there is a counter to stand them on
  vignette.style.opacity=(lsF*0.75).toFixed(3); dustEl.style.opacity=(dustF*0.6).toFixed(3);
  upF+=(Math.max(+ZONES[zoneAt(dist+40)].uphill||0,climbF*1.7)-upF)*damp(0.5,dt); world.rotation.x=upF*0.065;
}
/* Boudha: the great stupa rises at the end of the road as you approach, then, once you are on the kora, it comes to
   stand ahead on your right, close and huge, and its eyes and flags turn as you run: one full circle (clockwise, as pilgrims walk it,
   so it is always on your right) over the 700 m of Boudha. When Boudha ends it stays where it stands and you run
   on past it. It never sinks out of sight while you can see it. */
const KORA={x:27,z:-80,scale:0.42,len:700};
function koraStupa(L,dt){
  if((state==='paused'||state==='dying')&&L.kora) return true;   // hold it exactly where it stands
  const inB=state==='play'&&zoneAt(dist)===Z.boudha;
  if(inB){L.kora=true; L.passZ=0; L.rot=(L.rot||0)+speed*dt/KORA.len*Math.PI*2;}
  else if(L.kora){L.passZ+=speed*dt; if(L.passZ>140||state!=='play'){L.kora=false; L.pres=0; L.group.visible=false;}}
  const turn=L.group.children.slice(1);   // the harmika (the eyes) and the prayer-flag lines turn; the square platform stays square to the road
  if(!L.kora){if(L.k){L.k=0; L.group.scale.setScalar(1); for(const c of turn) c.rotation.y=0;} return false;}
  L.k=(L.k||0)+(1-(L.k||0))*damp(0.9,dt); L.pres=1;   // glides from the end of the road to your right as you enter the kora
  const k=L.k, s=lerp(1,KORA.scale,k);
  L.group.scale.setScalar(s); for(const c of turn) c.rotation.y=L.rot||0; L.group.visible=true;
  L.group.position.set(lerp(L.baseX+camera.position.x*0.5,KORA.x,k), lerp(-90*(1-L.pres),-2*s+0.25,k), lerp(L.baseZ,KORA.z,k)+(L.passZ||0));
  return true;
}
function updateLandmarks(dt){
  const z=zoneAt(dist+170);
  for(const L of landmarks){
    if(L.zone===Z.boudha&&koraStupa(L,dt)) continue;
    L.pres+=(((L.zones?L.zones.includes(z):z===L.zone)&&state!=='select'?1:0)-L.pres)*damp(0.8,dt); L.group.visible=L.pres>0.01;
    L.group.position.set(L.baseX+camera.position.x*0.5,-90*(1-L.pres)+(L.zone===Z.swayambhu?upF*10:0),L.baseZ);
    if(L.zone===Z.newroad){L.group.position.x-=climbF*38; L.group.position.z+=climbF*70; L.group.position.y-=climbF*18; L.group.rotation.y+=dt*0.25*climbF;}   // circling up the tower
  }
  mtnFar.position.x=camera.position.x*0.92; mtnNear.position.x=camera.position.x*0.72;
  updateCity(dt,ZONES[zoneAt(dist+170)].key,mtnNear.material.color);
}
