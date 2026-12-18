// Kathmandu Dash: Momo Run — sky. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   5. SKY, HIMALAYAS & LANDMARKS
   ===================================================================== */
const mtnFar=new THREE.Mesh(new THREE.PlaneGeometry(1150,130),new THREE.MeshBasicMaterial({map:texMountains(0),transparent:true,fog:false,depthWrite:false}));
mtnFar.position.set(0,50,-420); mtnFar.renderOrder=-2; scene.add(mtnFar);
const mtnNear=new THREE.Mesh(new THREE.PlaneGeometry(1000,90),new THREE.MeshBasicMaterial({map:texMountains(1),transparent:true,fog:false,depthWrite:false}));
mtnNear.position.set(0,30,-360); mtnNear.renderOrder=-1; scene.add(mtnNear);
/* The far range is the Himalaya as Kathmandu sees it: small, pale snow peaks low on the northern horizon, there only on a
   clear day and gone in rain, fog, dust or smog (13-lighting.js). Not Everest, which the valley can't see (owner's realism
   decision, 14 Dec 2026). The near layer is the valley's own green rim, with no snow. */
const sunMesh=new THREE.Mesh(new THREE.CircleGeometry(13,24),new THREE.MeshBasicMaterial({color:0xfff0c0,fog:false}));
sunMesh.position.set(-80,60,-470); scene.add(sunMesh);
const sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:0xffd090,transparent:true,opacity:.6,fog:false,depthWrite:false}));
sunGlow.scale.set(90,90,1); sunGlow.position.z=-1; sunMesh.add(sunGlow);
const stars=(()=>{const n=260,a=new Float32Array(n*3);for(let i=0;i<n;i++){const th=rand(-1.4,1.4),ph=rand(0.12,1.2),r=520;a[i*3]=Math.sin(th)*Math.cos(ph)*r;a[i*3+1]=Math.sin(ph)*r;a[i*3+2]=-Math.cos(th)*Math.cos(ph)*r;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));
  const p=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));scene.add(p);return p;})();

function pagodaParts(k,s,x0,z0,y0=0,pal){
  pal=pal||{}; const stone=0x8d8476,brick=pal.brick||0x9c3b25,wood=0x3b2314,roofC=pal.roof||0x4a2c20,gold=0xd4a72c,tiers=pal.tiers||3;
  let y=y0;
  for(let i=0;i<3;i++){const w=(5.2-i*0.65)*s;k.box(w,0.42*s,w,i%2?0x9a9283:stone,x0,y+0.21*s,z0);y+=0.42*s;}
  const cores=[[2.9,2.4],[2.2,1.4],[1.55,1.1]],roofs=[[3.6,1.3],[2.9,1.05],[2.2,1.0]];
  for(let i=0;i<tiers;i++){
    const cw=cores[i][0]*s,ch=cores[i][1]*s;
    k.box(cw,ch,cw,brick,x0,y+ch/2,z0); k.box(cw+0.08*s,0.24*s,cw+0.08*s,wood,x0,y+ch-0.14*s,z0);
    if(i===0){k.box(cw+0.04*s,1.4*s,0.9*s,pal.door||wood,x0,y+0.7*s,z0);k.box(0.9*s,1.4*s,cw+0.04*s,pal.door||wood,x0,y+0.7*s,z0);}
    y+=ch; const rr=roofs[i][0]*s,rh=roofs[i][1]*s;
    k.cone(rr,rh,roofC,x0,y+rh/2-0.2*s,z0,4,0,Math.PI/4,0); k.box(rr*1.42,0.1*s,rr*1.42,gold,x0,y-0.22*s,z0); y+=rh*0.55;
  }
  k.cone(0.35*s,1.0*s,gold,x0,y+0.3*s,z0,8); k.sph(0.18*s,gold,x0,y+0.85*s,z0,8);
  return y+s;
}
function shikharaParts(k,s,x0,z0){ // Patan-style stone temple (Krishna Mandir inspired)
  const st=0xa49a86,st2=0x8f8571,dark=0x3a332a,gold=0xd4a72c; let y=0;
  for(let i=0;i<3;i++){const w=(4.6-i*0.6)*s;k.box(w,0.4*s,w,i%2?st2:st,x0,y+0.2*s,z0);y+=0.4*s;}
  for(let lv=0;lv<2;lv++){const cw=(2.8-lv*0.7)*s,ch=1.3*s;
    k.box(cw,ch,cw,st,x0,y+ch/2,z0); k.box(cw+0.02,ch*0.55,cw*0.5,dark,x0,y+ch*0.45,z0); k.box(cw*0.5,ch*0.55,cw+0.02,dark,x0,y+ch*0.45,z0);
    for(const cx of [-1,1])for(const cz of [-1,1]){k.box(0.5*s,ch*1.1,0.5*s,st2,x0+cx*cw/2,y+ch*0.55,z0+cz*cw/2);k.cone(0.4*s,0.7*s,st,x0+cx*cw/2,y+ch*1.1+0.35*s,z0+cz*cw/2,4,0,Math.PI/4,0);}
    y+=ch; k.box(cw*1.08,0.18*s,cw*1.08,st2,x0,y,z0); y+=0.1*s;}
  k.cone(1.0*s,3.2*s,st,x0,y+1.6*s,z0,6); k.sph(0.25*s,gold,x0,y+3.25*s,z0,6); k.cone(0.1*s,0.6*s,gold,x0,y+3.7*s,z0,5);
}
function stupaParts(k,s,y0){
  k.box(64*s,2.5*s,64*s,0xe9e4d6,0,y0+1.25*s,0); k.box(54*s,2.5*s,54*s,0xefebe0,0,y0+3.75*s,0); k.box(46*s,2*s,46*s,0xf4f1e8,0,y0+6*s,0);
  k.add(gHemi,0xfbfaf6,0,y0+7*s,0,19*s,14*s,19*s);
  const hy=y0+7*s+14*s+3.2*s;
  for(let i=0;i<13;i++) k.cyl((3.4-i*0.17)*s,0.75*s,i%2?0xe0b032:0xc99a20,0,hy+3.6*s+i*0.75*s,0,10,0,0,0,1.06);
  const top=hy+3.6*s+13*0.75*s;
  k.cone(2.8*s,1.6*s,0xd8a62a,0,top+0.5*s,0,10); k.sph(0.8*s,0xf2c94c,0,top+1.8*s,0,8); k.cone(0.4*s,1.8*s,0xf2c94c,0,top+3.1*s,0,6);
  return {hy,top:top+3*s};
}
function harmika(s,y){const em=new THREE.MeshLambertMaterial({map:eyesTex,fog:false}),gm=new THREE.MeshLambertMaterial({color:0xd4a72c,fog:false});
  const m=new THREE.Mesh(new THREE.BoxGeometry(6.4*s,6.4*s,6.4*s),[em,em,gm,gm,em,em]);m.position.y=y;return m;}
const landmarks=[];
/** zone: the zone index it rises in, or a list of them. */
function addLandmark(zone,group,x,z){group.position.set(x,-90,z);group.visible=false;scene.add(group);const zs=Array.isArray(zone)?zone:null;landmarks.push({zone:zs?zs[0]:zone,zones:zs,group,pres:0,baseX:x,baseZ:z});}
addLandmark(Z.newroad,(()=>{const g=new THREE.Group(),k=new Kit(),t=new Kit(); // Dharahara tower & Ratna Park trees
  t.box(16,3,16,0xd8d2c4,0,1.5,0); t.cyl(4.2,46,0xf4f2ec,0,26,0,12,0,0,0,1.25); t.cyl(5.2,1.2,0xdedbd2,0,36,0,12); t.cyl(3.4,8,0xf4f2ec,0,53,0,12,0,0,0,1.2);
  t.cyl(4.2,1,0xdedbd2,0,57.5,0,12); t.cone(3.2,7,0xe9e6dd,0,61.5,0,12); t.cone(0.4,4,0xd4a72c,0,66,0,6);
  for(let i=0;i<14;i++) k.sph(rand(3,5),pick([0x2f6b2a,0x3c7f33]),rand(-40,-12),rand(1,4),rand(-10,10),6);
  const tw=t.build(VC_FAR); g.add(k.build(VC_FAR),tw); g.userData.tower=tw; return g;})(),11,-230);   // close to the line of the road: further out, the street's tall houses hide it
/** The rebuilt Dharahara (owner's pick, 15 Dec 2026): riteshregmi06's model, cut down to the tower on a corner of its
 *  plaza and baked to vertex colours like the other skyline landmarks, takes the hand-built tower's place once the late
 *  models are in. It shows wherever the New Road skyline does: Putalisadak, Maitighar, the road below Swayambhu and
 *  Sundhara (the Dharahara stage, where the climb circles it). */
function upgradeDharahara(){
  const L=landmarks.find(l=>l.zone===Z.newroad), u=L&&L.group.userData; if(!u||!u.tower||u.model||!MODELS.dhara) return;
  const m=new THREE.Mesh(modelGeo('dhara',{h:70}),VC_FAR); L.group.add(m); u.tower.visible=false; u.model=m;
}
addLandmark(Z.basantapur,(()=>{const g=new THREE.Group(),k=new Kit();
  for(let i=0;i<6;i++){const w=34-i*3;k.box(w,2,w,i%2?0x9a9283:0x8d8476,0,i*2+1,0);}
  pagodaParts(k,4,0,0,12); pagodaParts(k,2.2,-34,8,0); pagodaParts(k,2.4,36,4,0); g.add(k.build(VC_FAR));return g;})(),0,-200);
addLandmark(Z.patan,(()=>{const g=new THREE.Group(),k=new Kit();
  k.box(40,2,30,0x8d8476,0,1,0); shikharaParts(k,5.2,0,0); pagodaParts(k,2.6,-30,6,0); pagodaParts(k,2.2,30,4,0);
  g.add(k.build(VC_FAR));return g;})(),0,-210);
addLandmark(Z.pashupati,(()=>{const g=new THREE.Group(),k=new Kit(),gk=new Kit();
  k.box(46,2,30,0xc8c0b0,0,1,0); pagodaParts(k,4.2,0,0,2,{roof:0xd9a520,brick:0xefe7d6,door:0xc0c0c8,tiers:2});
  for(let i=0;i<24;i++) k.sph(rand(3,6),pick([0x2f6b2a,0x3c7f33,0x285c24]),rand(-60,60)*(Math.random()<.5?1:-1),rand(2,8),rand(-25,-5),6);
  for(let i=0;i<20;i++) gk.sph(0.5,0xffb030,rand(-20,20),3,rand(14,16),5);
  g.add(k.build(VC_FAR)); g.add(gk.build(new THREE.MeshBasicMaterial({vertexColors:true,fog:false}))); return g;})(),0,-215);
addLandmark(Z.boudha,(()=>{const g=new THREE.Group(),k=new Kit(),S=1.55,r=stupaParts(k,S,2);g.add(k.build(VC_FAR));g.add(harmika(S,r.hy));
  const fk=new Kit();for(let i=0;i<14;i++){const a=(i/14)*Math.PI*2;flagStringParts(fk,new THREE.Vector3(0,r.top-6,0),new THREE.Vector3(Math.sin(a)*48,2+9*S,Math.cos(a)*48),26,4.5,1.9);}
  g.add(fk.build(VC_FAR_DS));return g;})(),0,-235);
// Nagarjun hill, ahead all the way up Raniban road: a long forested ridge with Jamacho's white stupa and its flags on the summit
addLandmark([Z.raniban,Z.nagarjun],(()=>{const g=new THREE.Group(),k=new Kit();
  k.sph(60,0x3d6633,0,0,0,12,1.7,0.78,0.6); k.sph(48,0x456f38,-92,0,14,10,1.3,0.58,0.6); k.sph(40,0x426b35,96,0,10,10,1.2,0.5,0.6);
  const humps=[[0,0,102,46.8,36],[-92,14,62,27.8,28.8],[96,10,48,20,24]];   // centre x, centre z, radii x, y, z (matching the three hills above)
  for(let i=0;i<110;i++){const [cx,cz,rx,ry,rz]=humps[i%5<3?0:i%5-2], x=cx+rx*rand(-0.92,0.92), a=1-((x-cx)/rx)**2, y=ry*Math.sqrt(a)*rand(0.08,0.95);
    k.sph(rand(2.2,4.2),pick([0x2f5a2a,0x37622f,0x4e7a3a,0x2a5226]),x,y,cz+rz*Math.sqrt(Math.max(0,a-(y/ry)**2))+0.5,5);}   // tree crowns on the slope facing the road
  const r=stupaParts(k,0.2,45); g.add(k.build(VC_FAR)); g.add(harmika(0.2,r.hy));
  const fk=new Kit(); for(let i=0;i<8;i++){const a=(i/8)*Math.PI*2; flagStringParts(fk,new THREE.Vector3(0,r.top-0.6,0),new THREE.Vector3(Math.sin(a)*12,45,Math.cos(a)*12+4),14,0.9,0.55);}
  g.add(fk.build(VC_FAR_DS)); return g;})(),-20,-250);
/** Haze that thickens towards a far hill's foot, so it sinks into the valley's haze instead of ending in a hard edge.
 *  y0, y1: heights (the model's own) where the haze is `foot` and where it has gone to `top`. */
function hazeHillMat(y0,y1,foot,top){const m=new THREE.MeshLambertMaterial({vertexColors:true,fog:false});
  m.onBeforeCompile=sh=>{sh.uniforms.haze={value:scene.fog.color};
    sh.vertexShader='varying float vHy;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  vHy=position.y;');
    sh.fragmentShader='uniform vec3 haze;\nvarying float vHy;\n'+sh.fragmentShader.replace('#include <fog_fragment>',`  gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,mix(${foot.toFixed(2)},${top.toFixed(2)},smoothstep(${y0.toFixed(1)},${y1.toFixed(1)},vHy)));`);};
  return m;}
// Swayambhu's hill, as the owner likes it (18 Dec 2026: "I like Swayambhu how it was looking before"): the wooded cone, the stupa
// and its flags unchanged. Two things made it look stuck on, and are fixed: the stairs were a pale slab standing 24 m out in
// front of the hill (now real steps on its face), and its foot ended in a hard edge that floated over the haze
// when the road climbs (now the hill goes on down and fades into the haze).
const SWAY_R=y=>80*(1-(y+4)/46);   // the hill's radius at height y
addLandmark(Z.swayambhu,(()=>{const g=new THREE.Group(),k=new Kit(),foot=new Kit();
  k.cone(80,46,0x4f7a3a,0,19,0,14);
  for(let i=0;i<60;i++){const a=rand(-Math.PI,Math.PI),rr=rand(10,74),hh=46*(1-rr/80)-4;k.sph(rand(2.5,5),pick([0x2f6b2a,0x3c7f33,0x285c24]),Math.sin(a)*rr,hh,Math.cos(a)*rr,6);}
  for(let y=-3;y<35;y+=2){k.box(5,2,3.6,(y+3)%4?0xa59d8d:0xb8b0a0,0,y,SWAY_R(y)-1.2);}   // the east stairs: a step every 2 m of height, set into the slope
  foot.cyl(80,30,0x4f7a3a,0,-19,0,14,0,0,0,1.2); g.add(foot.build(hazeHillMat(-34,-4,0.85,0)));   // the hill going on down into the haze
  const r=stupaParts(k,0.42,42);g.add(k.build(VC_FAR));g.add(harmika(0.42,r.hy));
  const fk=new Kit();for(let i=0;i<10;i++){const a=(i/10)*Math.PI*2;flagStringParts(fk,new THREE.Vector3(0,r.top-1.5,0),new THREE.Vector3(Math.sin(a)*16,40,Math.cos(a)*16),18,1.2,0.6);}
  g.add(fk.build(VC_FAR_DS));return g;})(),0,-240);
