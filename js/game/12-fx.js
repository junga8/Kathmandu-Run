// Kathmandu Dash: Momo Run — fx. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   12. PARTICLES, RAIN, PIGEONS, SKY KITES, TIHAR LAMPS
   ===================================================================== */
/* Particles: dust, smoke, steam and bursts. All of them are one instanced mesh of camera-facing quads (one draw call,
   was one sprite each); each live puff writes its position, size, colour and fade into the instance buffers. */
const NP=110, PUFFS=[]; let puffIdx=0;
for(let i=0;i<NP;i++) PUFFS.push({alive:false,life:0,max:1,x:0,y:0,d:0,vx:0,vy:0,vd:0,s0:0.4,s1:1.6,a:0.45,r:1,g:1,b:1});
const puffGeo=new THREE.InstancedBufferGeometry();
puffGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0, .5,-.5,0, .5,.5,0, -.5,.5,0],3));
puffGeo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0, 1,0, 1,1, 0,1],2)); puffGeo.setIndex([0,1,2, 0,2,3]);
const puffPos=new THREE.InstancedBufferAttribute(new Float32Array(NP*3),3), puffCol=new THREE.InstancedBufferAttribute(new Float32Array(NP*3),3), puffSA=new THREE.InstancedBufferAttribute(new Float32Array(NP*2),2);
for(const a of [puffPos,puffCol,puffSA]) a.setUsage(THREE.DynamicDrawUsage);
puffGeo.setAttribute('iPos',puffPos); puffGeo.setAttribute('iCol',puffCol); puffGeo.setAttribute('iSA',puffSA); puffGeo.instanceCount=0;
const puffMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
  uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null}}]),
  vertexShader:`attribute vec3 iPos; attribute vec3 iCol; attribute vec2 iSA; varying vec2 vUv; varying vec4 vCol;
    #include <fog_pars_vertex>
    void main(){ vUv=uv; vCol=vec4(iCol,iSA.y); vec4 mvPosition=modelViewMatrix*vec4(iPos,1.0); ${BEND_GLSL} mvPosition.xy+=position.xy*iSA.x;
      gl_Position=projectionMatrix*mvPosition; ${UNBEND_GLSL}
      #include <fog_vertex>
    }`,
  fragmentShader:`uniform sampler2D map; varying vec2 vUv; varying vec4 vCol;
    #include <fog_pars_fragment>
    void main(){ gl_FragColor=vec4(vCol.rgb,vCol.a*texture2D(map,vUv).a);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      #include <fog_fragment>
    }`});
puffMat.uniforms.map.value=puffTex;
const puffMesh=new THREE.Mesh(puffGeo,puffMat); puffMesh.frustumCulled=false; puffMesh.renderOrder=2; world.add(puffMesh);
const _puffC=new THREE.Color();
/** Spawns one particle. Positional arguments, so hot paths allocate nothing. */
function puffRaw(x,y,d,color,life,vx,vy,vd,s0,s1,a){
  const p=PUFFS[puffIdx]; puffIdx=(puffIdx+1)%NP;
  p.alive=true;p.life=0;p.max=life;p.x=x;p.y=y;p.d=d;p.vx=vx;p.vy=vy;p.vd=vd;p.s0=s0;p.s1=s1;p.a=a;
  _puffC.setHex(color); p.r=_puffC.r; p.g=_puffC.g; p.b=_puffC.b;
}
const NO_OPTS={};
/** Convenience form with an options object, for rare one-off effects. */
function puff(x,y,d,o){o=o||NO_OPTS;puffRaw(x,y,d,o.color||0xf4f0e8,o.life||1.6,o.vx!==undefined?o.vx:rand(-0.2,0.2),o.vy!==undefined?o.vy:rand(0.6,1.1),o.vd||0,o.s0||0.4,o.s1||1.6,o.a||0.45);}
/** Dust kicked up at the runner's feet (landing, lane changes). */
function dustPuff(x,n,spread=0.3){for(let i=0;i<n;i++)puffRaw(x+rand(-spread,spread),0.12,dist+rand(-0.2,0.3),0xcdbfa8,rand(.35,.6),rand(-1.2,1.2),rand(.25,.7),-rand(1,3),.25,rand(.7,1.1),.5);}
const flashEl=document.getElementById('flash');
/** Red damage flash around the screen edge (softer with reduced motion). */
function flash(strength=0.8){if(!flashEl)return;flashEl.style.transition='none';flashEl.style.opacity=String(reducedMotion()?strength*0.4:strength);void flashEl.offsetWidth;flashEl.style.transition='opacity .45s ease-out';flashEl.style.opacity='0';}
function burst(x,y,d,color,n=8){for(let i=0;i<n;i++)puffRaw(x+rand(-.4,.4),y+rand(-.3,.3),d+rand(-.4,.4),color,rand(.4,.7),rand(-2,2),rand(.5,2.5),rand(-1,1),.25,.9,.8);}
function updateParticles(dt){
  const P3=puffPos.array, C3=puffCol.array, SA=puffSA.array; let n=0;
  for(const p of PUFFS){if(!p.alive)continue;p.life+=dt;const k=p.life/p.max;if(k>=1||p.d<dist-12){p.alive=false;continue;}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.d+=p.vd*dt;
    P3[n*3]=p.x;P3[n*3+1]=p.y;P3[n*3+2]=-(p.d-dist); C3[n*3]=p.r;C3[n*3+1]=p.g;C3[n*3+2]=p.b;
    SA[n*2]=lerp(p.s0,p.s1,k); SA[n*2+1]=p.a*(1-k)*(k<0.15?k/0.15:1); n++;}
  puffGeo.instanceCount=n; puffMesh.visible=n>0;
  if(n){puffPos.needsUpdate=puffCol.needsUpdate=puffSA.needsUpdate=true;}
}
// smoke & steam sources near the runner, refreshed 4× a second into a reused buffer
const EMIT_MAX=64, emitBuf=[]; for(let i=0;i<EMIT_MAX;i++) emitBuf.push({x:0,y:0,d:0,k:0});
let emitAcc=0,emitN=0,emitRefresh=0;
function addEmit(x,y,d,k){if(emitN>=EMIT_MAX)return;const e=emitBuf[emitN++];e.x=x;e.y=y;e.d=d;e.k=k;}
function updateEmitters(dt){
  emitRefresh-=dt;
  if(emitRefresh<=0){emitRefresh=0.25;emitN=0;
    for(const o of activeObs){if(o.d-dist<2||o.d-dist>70)continue;if(o.def.steam)addEmit(o.x-0.3,1.35,o.d,0);else if(o.def.fire)addEmit(o.x,0.9,o.d,2);}
    for(const s of slots){const dc=s.d+s.c;if(dc-dist<2||dc-dist>60)continue;
      if(s.emit) addEmit(s.side*9+s.emit.x,s.emit.y,dc-s.emit.z,0);
      if(s.dust) addEmit(s.side*rand(3.8,5.5),0.4,dc,1);}}
  if(!emitN) return;
  emitAcc+=dt;
  while(emitAcc>0.07){emitAcc-=0.07;const e=emitBuf[Math.floor(Math.random()*emitN)];
    if(e.k===2) puffRaw(e.x+rand(-.15,.15),e.y,e.d,0x2b2b2b,rand(1.6,2.4),rand(-0.2,0.2),rand(.9,1.4),0,.5,rand(2.2,3.2),.5);
    else if(e.k===1) puffRaw(e.x,e.y,e.d,0xc4a070,rand(1.4,2.4),rand(-1,1),rand(.2,.5),0,.6,rand(2.5,3.6),.3);
    else puffRaw(e.x+rand(-.1,.1),e.y,e.d+rand(-.1,.1),0xf4f0e8,rand(1.4,2.2),rand(-0.2,0.2),rand(.5,.9),0,.3,rand(1.4,2.2),.35);}
}
// rain streaks (camera space)
const RAIN_N=500, rainPos=new Float32Array(RAIN_N*6);
for(let i=0;i<RAIN_N;i++){const x=rand(-14,14),y=rand(0,14),z=rand(-30,6);rainPos.set([x,y,z,x+0.05,y+0.7,z+0.2],i*6);}
const rainGeo=new THREE.BufferGeometry(); rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0xbfd4ff,transparent:true,opacity:0,depthWrite:false}));
rain.frustumCulled=false; rain.visible=false; scene.add(rain);
function updateRain(dt){
  rain.visible=rainF>0.02; if(!rain.visible) return;
  rain.material.opacity=rainF*0.55; const a=rainPos;
  for(let i=0;i<RAIN_N;i++){const o=i*6;let dy=-24*dt;a[o+1]+=dy;a[o+4]+=dy;if(a[o+1]<0){const x=camera.position.x+rand(-14,14),z=rand(-30,6),y=14;a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=x+0.05;a[o+4]=y+0.7;a[o+5]=z+0.2;}}
  rainGeo.attributes.position.needsUpdate=true;
}
// pigeons that scatter in the Durbar Squares
const PIGEON_GEO=(()=>{const k=new Kit();k.sph(0.12,0x9098a8,0,0.12,0,6,1,0.85,1.5);k.sph(0.07,0x7d8696,0,0.24,-0.15,6);k.box(0.04,0.02,0.05,0xd08a40,0,0.23,-0.22);
  k.box(0.36,0.02,0.12,0x8a92a2,0,0.16,0.02);k.box(0.1,0.03,0.12,0x6d7686,0,0.12,0.2);return mergeParts(k.parts);})();
const flocks=[]; let nextFlockD=0;
for(let f=0;f<3;f++){const m=new THREE.InstancedMesh(PIGEON_GEO,VC,16);m.frustumCulled=false;m.visible=false;world.add(m);
  const birds=[];for(let i=0;i<16;i++){birds.push({x:0,y:0,dz:0,vx:0,vy:0,vd:0,fly:false,ph:rand(0,6)});m.setMatrixAt(i,ZERO_M);}flocks.push({m,birds,active:false,d:0,t:0});}
function placeFlock(d){const f=flocks.find(x=>!x.active);if(!f)return;f.active=true;f.d=d;f.t=0;f.m.visible=true;
  for(const b of f.birds){b.x=rand(-5.2,5.2);b.y=Math.abs(b.x)>3.6?0.25:0;b.dz=rand(-5,5);b.fly=false;b.vx=0;b.vy=0;b.vd=0;}}
function updateFlocks(dt,t){
  for(const f of flocks){if(!f.active)continue;const rel=f.d-dist;
    if(rel<-12){f.active=false;f.m.visible=false;continue;}
    f.birds.forEach((b,i)=>{
      if(!b.fly&&rel+b.dz<17){b.fly=true;b.vy=rand(3,5.5);b.vx=rand(-3,3)+(b.x>0?1.5:-1.5);b.vd=rand(1,5);if(i===0)Snd.flutter();}
      let flap=1;
      if(b.fly){b.vy+=0.8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.dz+=b.vd*dt;flap=0.5+Math.abs(Math.sin(t*28+i))*1.1;}
      dummy.position.set(b.x,b.y+(b.fly?0:Math.abs(Math.sin(t*5+b.ph))*0.02),-(rel+b.dz));
      dummy.rotation.set(b.fly?-0.4:Math.sin(t*3+b.ph)*0.3,b.fly?Math.atan2(-b.vx,-b.vd):b.ph,0);
      dummy.scale.set(flap,1,1); dummy.updateMatrix();
      f.m.setMatrixAt(i,b.y>16?ZERO_M:dummy.matrix);});
    f.m.instanceMatrix.needsUpdate=true;}
}
// An ATR coming in to land at Tribhuvan, now and then: it crosses far ahead, above the roofs, its wing lights blinking after dark.
const PLANE={m:null,t:0,next:rand(14,30),dir:1,y:60};
function updatePlane(dt){
  if(!PLANE.m){if(!MODELS.atr) return; const g=new THREE.Group(), k=new Kit(), gk=new Kit(); k.model('atr',{len:27},0,0,0,Math.PI/2); for(const z of [-13,13]) gk.sph(.4,z<0?0x30ff60:0xff3030,0,4.4,z,5); g.add(k.build(new THREE.MeshLambertMaterial({vertexColors:true,fog:false}))); const l=gk.build(new THREE.MeshBasicMaterial({vertexColors:true,fog:false})); g.add(l); g.visible=false; scene.add(g); PLANE.m=g; PLANE.l=l;}
  PLANE.next-=dt; if(PLANE.next<=0&&PLANE.t<=0){PLANE.t=1; PLANE.dir=Math.random()<.5?1:-1; PLANE.y=rand(50,62); PLANE.next=rand(55,110);}
  if(PLANE.t<=0){PLANE.m.visible=false; return;} PLANE.t-=dt/17; const u=1-PLANE.t, o=PLANE.dir; PLANE.m.visible=rainF<.5; PLANE.m.position.set(o*(u*2-1)*165,PLANE.y-u*9,-245); PLANE.m.rotation.set(0,o>0?0:Math.PI,-.05); PLANE.l.visible=(u*17%1.1)<.16;
}
// Dashain sky kites
const skyKites=[];
for(let i=0;i<10;i++){const k=buildKite(rand(1.6,2.6));k.visible=false;world.add(k);skyKites.push({g:k,d:0,x:0,y:0,ph:rand(0,6),on:false});}
function updateSkyKites(t){
  const dashain=fest&&fest.type==='dashain';
  for(let i=0;i<skyKites.length;i++){const k=skyKites[i],active=dashain;   // kites fill the sky only at Dashain, the kite season (owner's realism decision, 14 Dec 2026)
    if(!k.on){if(active){k.on=true;k.d=dist+rand(30,130);k.x=rand(-9,9);k.y=rand(9,17);k.g.visible=true;}else continue;}
    if(k.d<dist-8){if(active){k.d=dist+rand(90,130);k.x=rand(-9,9);k.y=rand(9,17);}else{k.on=false;k.g.visible=false;continue;}}
    k.g.position.set(k.x+Math.sin(t*0.7+k.ph)*2,k.y+Math.sin(t*1.3+k.ph)*1.2,-(k.d-dist)); k.g.rotation.z=Math.sin(t*1.1+k.ph)*0.35;}
}
// Tihar: diyo lamps lining the curbs + rangoli on the road
const DIYO_N=60;
const diyoBase=new THREE.InstancedMesh(gCyl(1,0.7,8),lam(0xa0522d),DIYO_N*2), diyoFlame=new THREE.InstancedMesh(gSph(6),new THREE.MeshBasicMaterial({color:0xffb020}),DIYO_N*2);
[diyoBase,diyoFlame].forEach(m=>{m.frustumCulled=false;m.visible=false;world.add(m);});
const rangolis=[]; const RANG_GEO=new THREE.PlaneGeometry(2.0,2.0), rangMat=new THREE.MeshLambertMaterial({map:rangoliTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
for(let i=0;i<6;i++){const m=new THREE.Mesh(RANG_GEO,rangMat);m.rotation.x=-Math.PI/2;m.position.y=0.02;m.visible=false;world.add(m);rangolis.push({m,d:0,on:false});}
function updateTihar(t){
  const on=!!(fest&&fest.type==='tihar'); diyoBase.visible=diyoFlame.visible=on;   // must be a real boolean: Three.js only hides visible===false
  if(on){const base=Math.floor(dist/2.5)*2.5;
    for(let i=0;i<DIYO_N;i++){const d=base-5+i*2.5,z=-(d-dist);
      for(let s=0;s<2;s++){const idx=i*2+s,x=s?3.72:-3.72;
        dummy.position.set(x,0.33,z);dummy.rotation.set(0,0,0);dummy.scale.set(0.09,0.06,0.09);dummy.updateMatrix();diyoBase.setMatrixAt(idx,dummy.matrix);
        const fl=1+Math.sin(t*14+i*1.7+s)*0.15;dummy.position.set(x,0.42,z);dummy.scale.set(0.035,0.07*fl,0.035);dummy.updateMatrix();diyoFlame.setMatrixAt(idx,dummy.matrix);}}
    diyoBase.instanceMatrix.needsUpdate=true; diyoFlame.instanceMatrix.needsUpdate=true;}
  for(const r of rangolis){
    if(!r.on){if(on){r.on=true;r.d=dist+rand(30,150);r.lane=randi(0,2);r.m.visible=true;}else continue;}
    if(r.d<dist-6){if(on){r.d=dist+rand(120,150);r.lane=randi(0,2);}else{r.on=false;r.m.visible=false;continue;}}
    r.m.position.set(LANES[r.lane],0.02,-(r.d-dist)); r.m.rotation.z=r.d*0.1;}
}

/* ----- Ambient life: a distant city skyline, birds, everyday kites and people walking on the pavements ----- */
const cityBands=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(i?900:1050,i?70:60),new THREE.MeshBasicMaterial({map:texCity(i),transparent:true,opacity:i?0.42:0.34,fog:false,depthWrite:false}));
  m.position.set(0,i?14:20,i?-250:-300); m.renderOrder=i?-0.4:-0.6; scene.add(m); return m;});
let cityPan=0;
function updateCity(dt,zoneKey,tint){
  const show=zoneKey!=='swayambhu'&&zoneKey!=='pashupati'&&zoneKey!=='nagarjun';   // no city skyline from the forest edge
  cityPan+=dt*0.012*climbF;   // circling the tower pans the city past
  cityBands.forEach((m,i)=>{m.visible=show;m.position.x=camera.position.x*(i?0.6:0.8);m.material.map.offset.x=cityPan*(i?1.6:1);m.material.color.copy(tint).multiplyScalar(i?0.85:1);});
}
// birds: two loose V flocks crossing the sky, wings flapping (each flock is one merged mesh, re-scaled to flap)
const birdFlocks=[0,1].map(()=>{const k=new Kit();for(let i=0;i<7;i++){const x=(i-3)*1.6,z=Math.abs(i-3)*1.3;k.box(0.9,0.06,0.12,0x2a2a2a,x-0.4,0,z,0,0,0.35);k.box(0.9,0.06,0.12,0x2a2a2a,x+0.4,0,z,0,0,-0.35);}
  const m=k.build(new THREE.MeshBasicMaterial({color:0x2a2a2a,fog:false}));m.visible=false;scene.add(m);return {m,t:rand(0,30),dir:1,y:40,z:-180};});
function updateBirds(dt,t){
  for(const f of birdFlocks){f.t-=dt;
    if(f.t<0&&!f.m.visible){f.m.visible=true;f.dir=Math.random()<0.5?1:-1;f.y=rand(30,55);f.z=rand(-220,-140);f.m.position.set(-f.dir*170,f.y,f.z);f.m.rotation.y=f.dir>0?-Math.PI/2:Math.PI/2;}
    if(!f.m.visible) continue;
    f.m.position.x+=f.dir*dt*9; f.m.position.y=f.y+Math.sin(t*0.6)*2; f.m.scale.y=1+Math.sin(t*9)*0.9;
    if(Math.abs(f.m.position.x)>175){f.m.visible=false;f.t=rand(10,25);}
  }
}
// people strolling along both pavements (a small pool, re-used as you pass them)
const walkers=[];
for(let i=0;i<6;i++){const k=new Kit(),c=pick(CLOTH);person(k,0,0,0,c,{topi:Math.random()<0.35,hair:Math.random()<0.5?0x1a1a1a:0x2b1d14});
  if(Math.random()<0.4){k.cone(0.5,0.22,pick([0xe8202a,0x1e4fd8,0x222222]),0.12,1.98,0,8); k.cyl(0.012,0.75,0x222222,0.12,1.55,0,4);}   // an umbrella
  else if(Math.random()<0.5)k.box(0.28,0.34,0.12,pick(CLOTH),0,1.0,0.12);                             // a backpack
  const g=new THREE.Group();g.add(k.build());g.visible=false;world.add(g);walkers.push({g,on:false,d:0,x:0,v:0,ph:rand(0,6)});}
function updateWalkers(dt,t){
  const live=state==='play'||state==='title'||state==='intro';
  for(const w of walkers){
    if(!w.on){if(!live||Math.random()>dt*0.6)continue;w.on=true;w.d=dist+rand(60,130);w.x=pick([-1,1])*rand(4.4,5.4);w.v=pick([-1,1])*rand(0.9,1.4);w.g.visible=true;w.g.rotation.y=w.v>0?Math.PI:0;}
    w.d+=w.v*dt; if(w.d<dist-8||!live){w.on=false;w.g.visible=false;continue;}
    w.g.position.set(w.x,0.25+Math.abs(Math.sin(t*5+w.ph))*0.05,-(w.d-dist)); w.g.rotation.z=Math.sin(t*5+w.ph)*0.04;
  }
}

/* ---------- contact shadows: a soft dark patch on the ground under every obstacle, vehicle, animal, the dogs and dancers on the
   pavement, the chasing monkeys, and everybody and everything on the pavement (Kit.shade), so nothing floats. One instanced mesh: one draw call for all of them. ---------- */
const SHADOW_MAX=460, NO_SHADOW=new Set(['wires','laundry','flyers','puddle','teargas','pothole','manhole','wheels','arrow','gate','bandh','nybanner','spring','dhara']);
const shadowIM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),
  new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:0.95,polygonOffset:true,polygonOffsetFactor:-2}),SHADOW_MAX);
shadowIM.frustumCulled=false; shadowIM.renderOrder=1; scene.add(shadowIM);
const SHADE_FAR=COARSE?48:75, _sm=new THREE.Matrix4(), _sp=new THREE.Vector3(), _sq=new THREE.Quaternion(), _ss=new THREE.Vector3(), _sl=new THREE.Matrix4();
function updateShadows(){
  let n=0; world.updateMatrixWorld();
  for(const o of activeObs){
    if(n>=SHADOW_MAX) break;
    const d=o.def, m=o.mesh; if(!m.visible||d.full||NO_SHADOW.has(o.type)) continue;
    const ahead=o.d-dist; if(ahead<-8||ahead>90) continue;
    const x=m.position.x, onPave=Math.abs(x)>3.62;   // the pavement is 0.3 m up beyond the kerb
    const w=d.hw>0?d.hw*2+0.25:1.3, l=(d.len||1)+0.5;
    _sl.compose(_sp.set(x,onPave?0.31:0.03,m.position.z),_sq.identity(),_ss.set(w,1,l)); _sm.multiplyMatrices(world.matrixWorld,_sl);
    shadowIM.setMatrixAt(n++,_sm);
  }
  for(const k of monkeys){ if(n>=SHADOW_MAX||!k.g.visible) continue; _sm.compose(_sp.set(k.g.position.x,0.03,k.g.position.z),_sq.identity(),_ss.set(0.9,1,1.1)); shadowIM.setMatrixAt(n++,_sm); }
  const put=(g,list)=>{const x0=g.position.x, z0=g.position.z; for(const q of list){const z=z0+q[2]; if(z>6||z<-SHADE_FAR) continue; if(n>=SHADOW_MAX) return;
    _sl.compose(_sp.set(x0+q[0],g.position.y+q[1],z),_sq.identity(),_ss.set(q[3],1,q[4])); _sm.multiplyMatrices(world.matrixWorld,_sl); shadowIM.setMatrixAt(n++,_sm);}};
  for(const s of slots) if(s.shades&&s.g.position.z>-SHADE_FAR-6) put(s.g,s.shades);
  for(const L of LANDMARKS) if(L.g&&L.g.visible&&L.shades) put(L.g,L.shades);
  shadowIM.count=n; shadowIM.instanceMatrix.needsUpdate=true;
}
