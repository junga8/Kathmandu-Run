// Kathmandu Dash: Momo Run — more landmarks. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   6e. MORE LANDMARKS (15 Dec 2026): Ghantaghar, Rani Pokhari, Singha Durbar, the fun park and the rest
   The same rules, measures and helpers as 06c-landmarks.js. Some are built round a downloaded model (needs:), chosen
   because it has the right air about it rather than because it is the very building; the well-known ones that no model
   comes close to (Ghantaghar, Rani Pokhari, Narayanhiti, the martyrs' gate) are put together here by hand.
   ===================================================================== */
const LAWN=hcol(0x5f7d42), PAVED=hcol(0xb8ae9c), BRONZE=0x4f5a4c, FACE=()=>HB.o*Math.PI/2;   // FACE: the turn that makes a model look at the road
/** A railing along the road: posts and two rails, with gaps left for gates. */
function railing(k,v,z0,z1,c=0x2f3a36,h=1.1,step=.9,y=.25){const x=hX(v); for(let z=z0;z<=z1+.01;z+=step) k.box(.05,h,.05,c,x,y+h/2,z); const m=Math.max(1,Math.round((z1-z0)/4)), l=(z1-z0)/m; for(const a of [.3,1]) for(let i=0;i<m;i++) k.box(.06,.05,l,c,x,y+h*a,z0+(i+.5)*l);}
function trees(k,v,z0,z1,n,s0=1.6,s1=2.4,y=.2){for(let i=0;i<n;i++) tree(k,hX(v-rand(0,2.4)),y,lerp(z0,z1,(i+.5)/n)+rand(-.5,.5),rand(s0,s1));}
function passers(k,n,z0,z1,kinds=['local','tourist','child'],v0=.4,v1=1.6){for(let i=0;i<n;i++) visitor(k,hX(rand(v0,v1)),.25,lerp(z0,z1,(i+.5)/n),pick([0,Math.PI,HB.o*-1.57]),pick(kinds));}
/** Strings of small flags from a high point down to the corners. */
const flagLines=(k,v,y,z,to)=>{for(const [vv,yy,zz] of to) flagStringParts(k,new THREE.Vector3(hX(v),y,z),new THREE.Vector3(hX(vv),yy,zz),10,.7,.42);};
/** A round arch in one plane facing you (side 0, along the road's width): n wedges from angle a0 to a1. */
function archRing(k,cx,cy,r,t,d,c,n=12,a0=0,a1=Math.PI,z=0,sy=1){for(let i=0;i<n;i++){const a=lerp(a0,a1,(i+.5)/n), x=Math.cos(a)*r, y=Math.sin(a)*r*sy, ta=Math.atan2(Math.cos(a)*sy,-Math.sin(a)), L=r*(a1-a0)/n*Math.hypot(Math.sin(a),Math.cos(a)*sy)*1.08; k.box(L,t,d,c,cx+x,cy+y,z,0,0,ta);}}

/** Something built square-on at the origin, then set down at v, z and turned: for buildings that face you rather than the road. */
function turned(k,v,z,ry,s,fn){const q=new Kit(), M=new THREE.Matrix4().makeRotationY(ry).scale(new THREE.Vector3(s,s,s)); M.setPosition(hX(v),.26,z); fn(q); for(const p of q.parts){p.m.premultiply(M); k.parts.push(p);}}

/* ----- Ghantaghar ----- its clocks show the time it is in Kathmandu (5 h 45 min ahead of London) */
function clockFace(k,x,y,z,r,road){
  const d=new Date(Date.now()+345*60000), m=d.getUTCMinutes(), h=d.getUTCHours()%12+m/60, o=HB.o, disc=(R,c,q)=>road?k.cyl(R,.06,c,x+o*q,y,z,20,0,0,Math.PI/2):k.cyl(R,.06,c,x,y,z+q,20,Math.PI/2,0,0);
  disc(r,0xd9a236,0); disc(r*.86,0xfaf7ee,.03); disc(r*.1,0x23262a,.07);
  const bar=(turn,from,to,w,c,q)=>{const s=Math.sin(turn), cs=Math.cos(turn), mid=(from+to)/2, l=to-from; if(road) k.box(.03,l,w,c,x+o*q,y+cs*mid,z-o*s*mid,-o*turn,0,0); else k.box(w,l,.03,c,x+s*mid,y+cs*mid,z+q,0,0,-turn);};   // clockwise from twelve, as you look at it
  for(let i=0;i<12;i++) bar(i*Math.PI/6,r*(i%3?.7:.62),r*.8,r*.06,0x23262a,.065);
  bar(h*Math.PI/6,-r*.1,r*.48,r*.1,0x16181b,.075); bar(m*Math.PI/30,-r*.14,r*.72,r*.06,0x16181b,.085);
}
function ghantaghar(k){
  const v=-3, W=0xf6f3ea, t=hcol(W), G=0xd9a236, x=hX(v), w=2.2; hUp(-9,0,-9,9,.26,'concrete',PAVED); block(v-3.1,v+3.1,.25,.8,-3.1,3.1,'concrete',STONE,3); block(v-2.6,v+2.6,.8,2.0,-2.6,2.6,'white',t,9,'white',t);
  k.add(gCyl(1,1.12,4),W,x,7.0,0,w*1.414,10,w*1.414,0,Math.PI/4,0);   // the white shaft, a little narrower at the top
  for(const i of [-1,0,1]){const s=i*.95; k.box(.12,2.6,.46,G,hX(v+w+.13),6.5,s); k.box(.46,2.6,.12,G,x+s,6.5,w+.13); k.box(.06,2.2,.26,0x2c333a,hX(v+w+.2),6.45,s); k.box(.26,2.2,.06,0x2c333a,x+s,6.45,w+.2);}   // gilded slits
  k.box(.1,3.0,1.2,W,hX(v+w+.3),2.6,0); hFront(v+2.66,HB.o>0?.7:-.7,HB.o>0?-.7:.7,.8,3.4,'white',hcol(0x5a3a22),null); k.box(.08,.34,2.6,G,hX(v+w+.1),8.4,0); k.box(2.6,.34,.08,G,x,8.4,w+.1);
  clockFace(k,hX(v+w+.06),10.1,0,1.25,true); clockFace(k,x,10.1,w+.06,1.25,false);
  let y=12; for(const [e,h] of [[w+.15,.3],[w+.35,.25],[w+.55,.2]]){k.box(2*e,h,2*e,W,x,y+h/2,0); y+=h;} for(const s of [-1,1]){tFront(v+w+.5,-w-.5,w+.5,y,y+.75,'baluster',t,1.7);} tSide(v-w-.5,v+w+.5,w+.5,y,y+.75,'baluster',t,1.7);
  k.box(2.5,2.3,2.5,0x3a4148,x,y+1.15,0); for(let i=0;i<8;i++){const a=i/8*6.283+.39; k.cyl(.2,2.5,W,x+Math.cos(a)*2.15,y+1.25,Math.sin(a)*2.15,7);} y+=2.5; k.box(6.4,.16,6.4,0xb9ae9c,x,y+.08,0); k.box(5.0,.25,5.0,W,x,y+.28,0); y+=.4;
  k.cyl(2.0,.9,W,x,y+.45,0,14); for(let i=0;i<8;i++){const a=i/8*6.283; k.box(.34,.45,.34,0x2c333a,x+Math.cos(a)*1.88,y+.5,Math.sin(a)*1.88,0,-a,0);} y+=.9; k.add(gHemi,W,x,y,0,2.0,2.1,2.0); k.cyl(.3,.4,W,x,y+2.2,0,8); k.cone(.14,1.3,G,x,y+3.0,0,6);
  trees(k,-5.5,-8.5,-4,3,1.6,2.1); trees(k,-5.5,4.2,8.5,2,1.3,1.7); railing(k,.2,-8.6,-3.6); railing(k,.2,3.6,8.6); passers(k,4,-7,7,['local','child','local']);
}
/* ----- Rani Pokhari ----- a pond the size of a city block, the white temple in the middle, an arched causeway out to it */
function raniPokhari(k,L,gk){
  const v=-5.6, Z=-9, x=hX(v), B=hcol(0xc08a70), W=0xf8f6ef, w=hcol(W), E=19.5; flat(-31,-.9,-E,E,-.5,'white',hcol(0x2c4a44)); pool(-31,-1,-E,E,.1,0x48706c); lotus(k,-30,-22,-E+2,E-3,.1,16); ducks(k,hX(-9),.1,10,5,2.5); ducks(k,hX(-18),.1,-15,4,2);   // water with the sky lying on it
  block(-1,-.35,.1,.7,-E,E,'bricks',BRICK_T,2,'concrete',STONE); railing(k,-.65,-E,E,0x2f3a36,.7,1.3,.7); tFront(-31,-E,E,.1,1.3,'bricks',BRICK_T,2); hUp(-38,-31,-E,E,1.3,'concrete',LAWN); trees(k,-32,-E,E,11,1.9,2.8,1.3);
  block(v-15,v-3,.1,1.45,Z-1.2,Z+1.2,'bricks',B,2,'concrete',hcol(0xb0876f)); for(let i=0;i<6;i++){const a=v-14.4+i*1.9; hSide(a,a+1.2,Z+1.22,.1,1.05,'white',hcol(0x1c2c2c),null); gk.box(.5,.1,.04,0xffb050,hX(a+.6),.95,Z+1.24);} k.box(12,.35,.12,0xb5725a,hX(v-9),1.6,Z+1.1);
  block(v-4,v+4,.1,1.5,Z-4,Z+4,'bricks',B,2,'concrete',hcol(0xb89a84)); block(v-3,v+3,1.5,1.95,Z-3,Z+3,'concrete',w,3,'concrete',w);
  block(v-2.1,v+2.1,1.95,4.6,Z-2.1,Z+2.1,'nDalan',hcol(0xf0c8b0),4.2,'white',w); hBox(v-2.3,v+2.35,4.5,4.8,Z-2.3,Z+2.3,'cornice',WHITE_T,true); for(const a of [-1,1]) for(const b of [-1,1]){const px=hX(v+a*3.3), z=Z+b*3.3; k.cyl(.42,1.0,W,px,2.0,z,8); k.add(gHemi,W,px,2.5,z,.46,.8,.46); k.cone(.08,.4,0xd9a236,px,3.4,z,5);}
  let y=4.8; for(let i=0;i<7;i++){const r=[2.05,2.15,2.1,1.92,1.62,1.2,.72][i], b=[2.0,2.05,2.15,2.1,1.92,1.62,1.2][i], h=i<5?.86:.6; k.add(gCyl(1,b/r,16),W,x,y+h/2,Z,r,h,r); y+=h;}   // the beehive of a shikhara
  for(let i=0;i<16;i++){const a=(i+.5)/16*6.283; k.box(.1,3.4,.16,0xe4dfd2,x+Math.cos(a)*2.1,6.5,Z+Math.sin(a)*2.1,0,-a,0);} k.cyl(.8,.2,W,x,y+.05,Z,12); k.sph(.4,0xd9a236,x,y+.4,Z,8); k.cone(.2,1.3,0xe0ac40,x,y+1.2,Z,6);
  passers(k,6,-15,15,['local','local','child','devotee']); pigeons(k,.9,9,10);
}
/** The Jame Masjid behind its pale green wall with the white pointed arches. */
function jameMasjid(k){
  const G=hcol(0xa9d6b4), W=0xf6f6ef, v=-6.2; hUp(-16,0,-9.5,9.5,.26,'concrete',PAVED); k.model('masjid',{h:11},hX(v),.26,0,FACE()*.8);
  for(const s of [-1,1]){const a=s>0?2.1:-9.5, b=s>0?9.5:-2.1; block(-.3,0,.25,1.0,a,b,'bricks',BRICK_T,2,null); block(-.28,-.02,1.0,2.8,a,b,'white',G,9,'white',G); for(let i=0;i<4;i++){const z=a+.95+i*1.83; k.box(.06,1.0,.9,W,hX(0),1.6,z); k.box(.06,.64,.64,W,hX(0),2.1,z,Math.PI/4,0,0);} for(const z of [a+.1,b-.1]){k.box(.6,2.9,.6,0xa9d6b4,hX(-.15),1.7,z); k.box(.72,.16,.72,W,hX(-.15),3.2,z); k.sph(.26,W,hX(-.15),3.48,z,7);}}
  k.box(.4,.7,4.4,W,hX(-.15),4.1,0); k.cone(.5,.9,0x2f8f55,hX(-.15),5.0,0,8); passers(k,4,-8,8,['local','local']); trees(k,-2.4,-9,-5,2,1.3,1.8);
}
/** The fun park at Bhrikuti Mandap: the big wheel, striped stalls, strings of bunting. */
function funPark(k,L,gk){
  const C=[0xe8202a,0xffc928,0x1e7fd8,0x19a35d,0xff6aa8]; hUp(-20,0,-13.5,13.5,.26,'concrete',hcol(0xa8a08c)); k.model('pinge',{h:14},hX(-6.6),.26,-5,HB.o*.4); for(let i=0;i<16;i++){const a=i/16*6.283, y=HB.o*.4; gk.sph(.12,C[i%5],hX(-6.6)+Math.cos(a)*4.75*Math.cos(y),8.4+Math.sin(a)*4.75,-5-Math.cos(a)*4.75*Math.sin(y),5);}
  for(const [vv,z,c] of [[-2.6,9,0],[-2.6,5.6,1],[-3,-9.4,2],[-6,-11.4,3]]){const x=hX(vv); k.cyl(1.15,1.3,0xf4efe4,x,.9,z,8); k.box(.06,.5,1.5,C[c],hX(vv+1.16),1.1,z); for(let i=0;i<8;i++){const a=i/8*6.283; k.add(gCone(4),i%2?0xf8f4ea:C[c],x+Math.cos(a)*.7,2.9,z+Math.sin(a)*.7,.62,1.2,.62,0,-a,0);} k.cone(1.0,1.2,C[c],x,3.3,z,8); k.cyl(.03,.9,0xd8dce0,x,4.2,z,4); k.box(.02,.26,.4,C[(c+2)%5],x,4.5,z+.2);}
  for(const z of [-13,13]) k.box(.3,5.2,.3,0x2f5f9a,hX(-.1),2.8,z); for(const [a,b] of [[-13,0],[0,13]]) flagStringParts(k,new THREE.Vector3(hX(-.1),5.3,a),new THREE.Vector3(hX(-.1),5.3,b),20,.7,.34,true,C); railing(k,-.3,-13,-3,0xe8c030); railing(k,-.3,3,13,0xe8c030); k.box(.3,4.4,.3,0xe8202a,hX(-.1),2.4,-3); k.box(.3,4.4,.3,0xe8202a,hX(-.1),2.4,3); archRingV(k,-.1,4.5,3,.5,C);
  balloons(k,1.2,4.2); chatpate(k,1.2,-5.6); passers(k,6,-11,11,['child','local','child']);
}
/** Coloured blocks in an arch over an entrance in the fence line. */
function archRingV(k,v,y,r,t,C,n=11){for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI; k.box(t*.7,t,r*Math.PI/n*1.1,C[i%C.length],hX(v),y+Math.sin(a)*r*.55,Math.cos(a)*r,-Math.atan2(Math.cos(a)*.55,-Math.sin(a)),0,0);}}
/** Bhadrakali, next to Tundikhel: the gilded gate, the black lion, saris and bells. */
function bhadrakali(k,L,gk){
  const G=0xd9a236, x=hX(-1.4); hUp(-10,0,-7,7,.26,'concrete',hcol(0xc0b49e)); newarTemple(k,-5.4,-1,1.6,{steps:1,sh:.35,roofs:2,h:2.3,gold:1,reach:1.05}); for(const s of [-1,1]){k.box(.22,3.2,.22,G,x,1.85,s*1.5-1); k.cyl(.05,5.4,G,x,2.95,s*2.2-1,6); k.cone(.12,.5,G,x,5.9,s*2.2-1,6); for(const y of [5.2,4.4]) k.box(.05,.6,.8,0xe0ac40,x,y,s*(2.2+.42)-1);}
  for(let i=0;i<11;i++){const a=i/10*Math.PI; k.box(.16,.3,.5,G,x,3.4+Math.sin(a)*1.3,Math.cos(a)*1.5-1,0,0,0); gk.sph(.05,0xffb020,x+HB.o*.1,3.4+Math.sin(a)*1.3,Math.cos(a)*1.5-1,4);} k.model('lion',{h:2.1},hX(-.4),.75,3.4,FACE()+HB.o*-.4)||stoneLion(k,hX(-.4),.75,3.4,1.3,FACE(),0x2c2a28); k.box(1.1,.6,1.4,0x5a544c,hX(-.4),.5,3.4);
  garland(k,[x,3.1,-2.4],[x,3.1,.4],12,.3); trees(k,-7.5,-7,7,4,2.0,2.8); flowerSeller(k,1.2,-5.4); for(let i=0;i<4;i++) person(k,hX(rand(-.6,.9)),.25,-2+i*.9,pick([0xb8202a,0xd0341f,0xc84a1c,0xa8283a]),{woman:true,ry:HB.o*1.57}); passers(k,2,4,6,['devotee']);
}
/** Singha Durbar: white wings round a garden, giant columns under a pediment, the long blue basin. */
function singhaDurbar(k){
  const W=0xf7f4ec, D=0xe0dacb, t=hcol(W), E=22; hUp(-44,-1.2,-E,E,.26,'concrete',LAWN);
  turned(k,-12,-11,HB.o*.5,1,q=>{q.model('singha',{w:26},0,0,0,0); q.box(9.4,.8,2.4,D,0,.4,-1.2); for(let i=0;i<6;i++){const x=(i-2.5)*1.6; for(const d of [-.22,.22]) q.cyl(.17,6.6,W,x+d,4.1,-.5,7); q.box(.95,.3,.7,W,x,7.5,-.5); q.box(.95,.3,.7,W,x,.95,-.5);} q.box(10.4,.8,1.5,W,0,8.0,-.7); q.box(11,.22,1.7,D,0,8.5,-.7);
    q.add(gCone(4),W,0,9.6,-.7,7.2,2,.62,0,Math.PI/4*0,0); q.cyl(.05,5,0xd8dce0,0,12,-1,5); q.parts.push({g:NEPAL_FLAG,c:null,m:new THREE.Matrix4().makeScale(1.7,1.7,1.7).setPosition(.05,12.2,-1)});
    q.box(3.4,.5,11,0xe9e5da,0,.25,8.5); q.box(2.8,.1,10.4,0x3f8fc0,0,.5,8.5); q.cyl(.2,1.5,W,0,1.2,5.5,8); q.cyl(1.0,.2,W,0,1.5,5.5,12,0,0,0,.5); q.cyl(.5,.16,W,0,2.2,5.5,10,0,0,0,.5); q.sph(.2,W,0,2.7,5.5,6,.8,2,.8); for(let i=0;i<8;i++){const a=i/8*6.283; q.sph(.06,0xe8f6fa,Math.cos(a)*.6,2.0,5.5+Math.sin(a)*.6,4,1,3.2,1);}
    for(const s of [-1,1]) for(let i=0;i<8;i++){q.sph(.5,LEAFY[i%4],s*2.9,.35,3.4+i*1.5,6,1,.8,1.4); q.sph(.16,[0xd8303a,0xf0b020][i%2],s*2.6,.62,3.4+i*1.5,4);}});
  trees(k,-26,-E,E-8,7,2.2,3.0); trees(k,-3.5,-E,-17,2,1.6,2.0); for(const s of [-1,1]){const a=s>0?2.8:-E, b=s>0?E:-2.8; block(-1.5,-1.1,.25,.8,a,b,'white',t,9,'white',t); railing(k,-1.3,a,b,0x22272a,1.2,.95,.8);}
  for(const s of [-1,1]){k.box(.9,2.6,.9,W,hX(-1.3),1.55,s*2.6); k.box(1.1,.22,1.1,D,hX(-1.3),2.9,s*2.6); k.model('lion',{h:1.4},hX(-1.3),3.0,s*2.6,FACE()); person(k,hX(-.4),.25,s*3.7,0x2f4a6a,{ry:HB.o*-1.57,woman:false,mask:false});} passers(k,4,-18,18,['local','tourist']);
}
/** Ashok Binayak: one gilded roof, no pinnacle, and a queue every Tuesday. */
function ashokBinayak(k,L,gk){
  const v=-2.6, x=hX(v), y=.85; hUp(-8,0,-7,7,.26,'concrete',hcol(0xa8927e)); block(v-1.9,v+1.9,.25,y,-1.9,1.9,'concrete',STONE,2,'concrete',STONE); for(const a of [-1,1]) for(const b of [-1,1]) k.box(.24,2.5,.24,0xb8861f,hX(v+a*1.15),y+1.25,b*1.15); block(v-1.2,v-.9,y,y+2.5,-1.2,1.2,'bricks',BRICK_T,2,null); k.box(2.6,.3,2.6,0xd9a236,x,y+2.5,0);
  k.model('ganesh',{h:1.5},hX(v-.2),y+.2,0,FACE())||k.sph(.5,0xd0321f,x,y+.7,0,7); k.box(1.2,.2,1.2,0x8a8377,x,y+.1,0); hipRoof(v,0,2.5,.7,y+2.6,y+4.1,'cgi',GOLD,GOLD2); hUp(v-.7,v+.7,-.7,.7,y+4.1,'cgi',GOLD); struts(v,0,1.2,2.4,y+1.8,y+2.6,3);   // it ends flat: people say the temple never had a pinnacle
  for(let i=0;i<13;i++) gk.sph(.05,0xffb020,hX(v+1.6),y+.1,-1.5+i*.25,4); garland(k,[hX(v+1.25),y+2.3,-1.1],[hX(v+1.25),y+2.3,1.1],10,.3); for(const s of [-1,1]){k.cyl(.14,.22,0xc8952f,hX(v+1.3),y+1.9,s*1.0,7,0,0,0,1.7);} k.cone(.12,.2,0x6a6a6e,hX(v+2.4),.4,1.6,5);
  for(let i=0;i<5;i++) person(k,hX(v+2.5+i*.1),.25,-.2-i*.72,pick([0xb8202a,0xd9a43a,0x8a2f4f,0xe8e2d4,0x2f5f9a]),{woman:i%2===0,ry:i?Math.PI:HB.o*1.57}); flowerSeller(k,.9,4.6); pigeons(k,-.5,-5.4,8);
}
/** Manga Hiti: three carved crocodile spouts in an old stone court, and the open pavilions (Mani Mandap) beside it. */
function mangaHiti(k){
  const S=hcol(0xa89a86), D=hcol(0x7d7264), v=-3.6; hUp(-12,0,-8,8,.26,'bricks',hcol(0xc9a894)); palaceWing(k,-10.5,-8,8,3); block(v-3.4,v-2.4,.26,2.5,-4.2,4.2,'bricks',BRICK_T,2,'concrete',S); block(v-2.4,v-2.0,.26,1.2,-4.2,4.2,'concrete',S,2,'concrete',S); hUp(v-2.0,v+2.4,-4.2,4.2,.28,'concrete',hcol(0x66766a)); hUp(v-1.6,v-.2,-3.6,3.6,.27,'white',hcol(0x5a6a64)); pool(v-1.6,v-.2,-3.6,3.6,.3,0x7fa8a8,{soft:.3});
  for(const z of [-2.5,0,2.5]){const x=hX(v-1.75); k.box(1.0,.3,.34,0x8a7d6c,x,1.9,z); k.box(.4,.42,.42,0x8a7d6c,hX(v-1.3),1.98,z); k.sph(.17,0x8a7d6c,hX(v-1.12),2.2,z,6); k.box(.06,1.55,.08,0xcfe6ea,hX(v-1.05),1.1,z); k.cyl(.3,.05,0xdcecec,hX(v-1.05),.32,z,9); k.box(.5,.9,.5,0x9a8d7a,hX(v-2.6),2.95,z); k.cone(.4,.5,0xa89a86,hX(v-2.6),3.6,z,4,0,Math.PI/4,0);}
  for(const z of [-4.3,4.3]) block(v-2.4,v+2.6,.26,.95,z-.2,z+.2,'bricks',BRICK_T,2,'concrete',S); block(v+2.4,v+2.7,.26,.75,-4.4,-1.2,'bricks',BRICK_T,2,'concrete',S); block(v+2.4,v+2.7,.26,.75,1.2,4.4,'bricks',BRICK_T,2,'concrete',S);
  for(const z of [-6.3,6.3]){block(v-1.5,v+1.7,.26,.75,z-1.5,z+1.5,'bricks',BRICK_T,2,'concrete',S); for(const a of [-1.2,1.4]) for(const b of [-1.2,0,1.2]) k.box(.18,2.1,.18,0x5a3a24,hX(v+a),1.8,z+b); k.box(3.0,.2,2.9,0x5a3a24,hX(v+.1),2.85,z); hipRoof(v+.1,z,2.3,.3,2.9,4.4,'tiles',hcol(0xe8ddd4),WOOD_T); k.cone(.1,.5,0xd9a236,hX(v+.1),4.7,z,6); sitter(k,v+1.6,.75,z+rand(-.5,.5));}
  for(const [z,c] of [[-2.2,0xb8202a],[.5,0x2f7a5a],[2.4,0xd9a43a]]){person(k,hX(v-.2),.28,z,c,{woman:true,ry:HB.o*1.57}); k.sph(.17,0xc8862f,hX(v+.35),.5,z+.3,7); k.cyl(.07,.12,0xc8862f,hX(v+.35),.68,z+.3,6);}
}
/** The Narasimha temple in Patan: the square's brick-and-plaster shikhara, among the tiled roofs. */
function narsimha(k){hUp(-9,0,-8,8,.26,'bricks',hcol(0xc9a894)); block(-8.4,-1.4,.26,.8,-3.5,3.5,'concrete',STONE,2.4,'concrete',STONE); k.model('shikhar',{h:12.5},hX(-4.9),.8,0,FACE())||shikhara(k,-4.9,0,1.6,0xd8cdb8); for(const s of [-1,1]) k.model('lion',{h:1.3},hX(-.9),.26,s*1.6,FACE())||stoneLion(k,hX(-.9),.25,s*1.6,.9,FACE()); chaitya(k,hX(-2.2),.26,6.2,1.1,0xb0a898); for(let i=0;i<3;i++) sitter(k,-1.5,.8,-2.6+i*2.4); pigeons(k,-.4,-6,12);}
/** Kumbheshwar: five tiled roofs over Patan, and the pond people say is fed from Gosaikunda. */
function kumbheshwar(k){
  const v=-6.2; hUp(-13,0,-10,10,.26,'bricks',hcol(0xc9a894)); newarTemple(k,v,-3.4,2.3,{steps:3,sh:.42,roofs:5,h:2.7,gold:1,reach:1.45}); hUp(-5.2,-1.0,3.4,9.4,.27,'white',hcol(0x33504a)); pool(-5.2,-1.0,3.4,9.4,.31,0x4f7a74,{soft:.5}); for(const z of [3.2,9.5]) block(-5.6,-.7,.26,.85,z-.2,z+.2,'concrete',STONE,2,'concrete',STONE); for(const a of [-5.4,-.8]) block(a-.2,a+.2,.26,.85,3.4,9.4,'concrete',STONE,2,'concrete',STONE);
  nandiStone(k,-.4,-3.4); for(const z of [-5.2,-1.6]) k.model('lion',{h:1.4},hX(-.7),.26,z,FACE())||stoneLion(k,hX(-.7),.25,z,1,FACE()); flagLines(k,v,11.5,-3.4,[[-.3,4.4,-9.4],[-.3,4.4,9.6]]); passers(k,5,-9,9,['devotee','local','devotee'],-1.2,1.2); for(let i=0;i<3;i++) sitter(k,-.7,.85,4+i*1.8);
}
/** Buddha Park, where the Ring Road passes under Swayambhu: three golden giants in a row, the Buddha in the middle, taller than the
 *  houses so you see them from far down the road (owner, 18 Dec 2026: "show 3 Buddhas"). The road bends round the hill here, so
 *  the row is set at an angle to it, the nearest figure furthest back, and each is turned half towards the oncoming runner: all
 *  three show side by side as you come up the road, instead of the first hiding the other two. */
function buddhaPark(k){
  const C=[0x2f6db5,0xc23a30,0x3f8a5a], G=0xd9a236, W=24, TURN=HB.o*Math.PI*.3; hUp(-24,0,-W,W,.26,'concrete',hcol(0xd8ccb4)); tFront(-23.5,-W,W,.26,3.2,'tRed',WHITE_T,2.6); trees(k,-24,-W+1,W-1,13,2.0,3.0);
  [[-16,14,-5],[0,17,-11.5],[16,14,-18]].forEach(([z,h,v],i)=>{const x=hX(v), e=h*.31, c=Math.cos(TURN), s=Math.sin(TURN), R=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];   // R: a point on the statue, turned with it
    block(v-e,v+e,.26,1.9,z-e,z+e,'tFrieze',WHITE_T,2.4,'white',hcol(0xf1ece0)); k.cyl(e*.94,.5,0xd98aa0,x,2.1,z,16,0,0,0,.82);
    const [hx,hz]=R(0,-h*.25), [ix,iz]=R(0,-h*.24); k.cyl(h*.37,.18,i===1?0xf1ece0:C[i],hx,2.2+h*.5,hz,20,0,TURN+Math.PI/2,Math.PI/2); k.cyl(h*.31,.24,0xe9c46a,ix,2.2+h*.5,iz,20,0,TURN+Math.PI/2,Math.PI/2);   // the halo behind each
    k.model('gbuddha',{h},x,2.3,z,TURN)||buddha(k,v,z,h/4,G,C[i]); const Q=R(h*.02,-h*.14);
    if(i===0) for(let j=0;j<9;j++){const a=j/9*6.283; k.cone(h*.022,h*.12,0xe0ac40,Q[0]+Math.cos(a)*h*.1,2.3+h*.86,Q[1]+Math.sin(a)*h*.1,5);}});   // Chenrezig's crown (Guru Rinpoche's red hat is gone: it read as a party hat, owner 18 Dec 2026)
  railing(k,-.2,-W+.2,-3,0xb8322a); railing(k,-.2,3,W-.2,0xb8322a); for(const z of [-3,3]) k.box(.5,3.4,.5,0xb8322a,hX(-.2),1.9,z); k.box(.7,.7,7.2,0xd9a236,hX(-.2),3.8,0); k.box(.9,.2,7.8,0x2f6db5,hX(-.2),4.25,0);
  for(let i=0;i<7;i++) flagStringParts(k,new THREE.Vector3(hX(-20),11,-W+1+i*7.6),new THREE.Vector3(hX(-.2),4.6,-W+.6+i*7.8),12,.9,.46); passers(k,7,-W+3,W-3,['devotee','monk','tourist','child']);
}
/** Beside Swayambhu's stupa: one of King Pratap Malla's two white towers. */
function anantapur(k){const v=-2.4; hUp(-6,0,-5,5,.26,'concrete',STONE); hillBank(k,-5,-5,5); shikhara(k,v,0,1.5,0xf4f1e8); for(const z of [-3.9,3.9]) k.model('chaitya2',{h:2.0},hX(-.6),.26,z,0)||chaitya(k,hX(-.6),.26,z,1.0); visitor(k,hX(1.2),.25,-1.6,HB.o*-1.57,'monk'); visitor(k,hX(1.3),.25,1.8,HB.o*-1.57,'devotee');}
/** Seto Gumba: the white monastery on the hill over Raniban, strings of flags down the slope. */
function setoGumba(k){const v=-5.6; hUp(-.4,0,-9.5,9.5,.26,'concrete',STONE); tFront(-.3,-9.5,9.5,.25,1.5,'bricks',hcol(0xc4beb0),2); hillBank(k,-.3,-9.5,9.5,1.5); block(v-5,v+4,1.5,4.2,-6,6,'concrete',hcol(0xd8d4c8),3,'concrete',STONE); k.model('dzong',{h:9.5},hX(v),4.2,-1,FACE()*.7); for(const z of [-7.8,7.8]) k.model('chaitya2',{h:2.8},hX(-3.6),3.0,z,0)||chaitya(k,hX(-3.6),3.0,z,1.4);
  flagLines(k,v,13,0,[[-.4,2.2,-9],[-.4,2.2,9],[-.6,3.2,-4.6],[-.6,3.2,4.6]]); trees(k,-12,-9,9,5,2,2.8,4); visitor(k,hX(1.2),.25,-3,0,'monk'); visitor(k,hX(1.3),.25,4,Math.PI,'local');}
/** An old farmhouse of red mud under thatch: what Raniban looked like before the concrete. */
function mudHouse(k){const v=-4.2, x=hX(v); hUp(-10,0,-7,7,.26,'concrete',hcol(0xa98a62)); k.model('kothi',{h:6.4},x,.26,-2,FACE()*.75); hillBank(k,-8.6,-7,7,.9); for(let i=0;i<5;i++) k.cyl(.04,2.3,0x8a6a42,hX(-1),1.4,3.4+i*.55,4); for(let i=0;i<22;i++) k.sph(.12,i%3?0xe3a32d:0xd9881a,hX(-1.0),1.2+(i%4)*.38,3.3+Math.floor(i/4)*.42,4,.8,1.7,.8);   // maize drying on its rack
  for(let i=0;i<4;i++) k.cyl(.36,.1,0xb08a52,hX(-.3),.31,-5.4+i*.85,9); for(let i=0;i<4;i++) k.cyl(.3,.05,[0xb8301f,0xe3bd3a,0xb8301f,0xd8cfb8][i],hX(-.3),.37,-5.4+i*.85,9); sitter(k,-1.9,.65,1.2,{topi:true}); person(k,hX(-.6),.25,-1.6,0xa83a5a,{woman:true}); for(let i=0;i<3;i++) k.model('hen',{h:.5},hX(rand(-.8,.8)),.26,rand(-3,3),rand(0,6)); tree(k,hX(-6),.2,5.4,2.2);}
/** Gorakhnath's white tower in the quiet woods above Pashupati. */
function gorakhnath(k){const v=-4.2; hUp(-9,0,-8,8,.26,'concrete',STONE); block(-9,-1.6,.25,1.1,-8,8,'concrete',STONE,3,'concrete',STONE); shikhara(k,v,0,1.35,0xf1ece2); const x=hX(-1.2); k.cyl(.05,3.6,0xb0a078,x,2.05,3.4,6); for(const d of [-.28,0,.28]) k.cone(.06,.7,0xd9a236,x,4.1-(d?.1:0),3.4+d,5); k.box(.07,.07,.62,0xd9a236,x,3.72,3.4); hillBank(k,-8.6,-8,8,1.8); trees(k,-7,-8,8,6,2.0,2.9,1.1); for(const z of [-5.6,5.8]) k.model('chaitya2',{h:1.9},hX(-3.2),1.1,z,0)||chaitya(k,hX(-3.2),1.1,z,1); for(let i=0;i<2;i++) sitter(k,-1.7,1.1,-3+i*1.1,{}); visitor(k,hX(1.1),.25,2,HB.o*-1.57,'devotee');}
/** Tundikhel: the open field in the middle of the city and the bronze riders round it. */
function tundikhel(k){
  hUp(-34,-1,-14,14,.25,'concrete',LAWN); for(let i=0;i<6;i++) hUp(-34,-5,-14+i*4.6,-12+i*4.6,.262,'concrete',hcol(0x6d8c4c)); const x=hX(-3.4); k.box(3.2,.5,4.4,0xa9a195,x,.5,0); k.box(2.6,.4,3.8,0x9a9286,x,.9,0); k.model('horse',{h:7.6},x,1.0,0,0); railing(k,-.4,-13.6,-2,0x3a4a3e,1.1,1); railing(k,-.4,2,13.6,0x3a4a3e,1.1,1);
  trees(k,-2,-13.5,-5,3,1.9,2.5); trees(k,-30,-14,14,7,2.2,3); for(const [v,z,c] of [[-12,3,0xc23a30],[-14,-2,0x2f5f9a],[-18,5,0xe8e2d4],[-10,-5,0x2f5f9a],[-20,-4,0xc23a30]]) person(k,hX(v),.26,z,c,{ry:rand(0,6),mask:false}); k.sph(.14,0xf4f4f4,hX(-13),.4,1,6); for(const s of [-1,1]){k.box(.1,2.2,.1,0xf4f4f4,hX(-24),1.35,s*1.8);} k.box(.1,.1,3.7,0xf4f4f4,hX(-24),2.4,0);
  passers(k,4,-12,12,['local','local','child']); balloons(k,1.2,-4.2); shoeShine(k,1.1,5.6);}
/** Shahid Gate: a stone arch across the road with busts in its openings. */
function shahidGate(k){HB.o=1; const S=0xa8a08a, D=0x8f8874; for(const s of [-1,1]){for(let i=0;i<6;i++) k.box(1.5,1.1,2.2,i%2?S:D,s*(6.5-i*.16),.8+i*1.05,0,0,0,s*i*.03);} archRing(k,0,5.6,5.4,1.0,2.2,S,13,.18,Math.PI-.18,0,.62);
  k.box(3.6,.7,2.0,D,0,9.1,0); for(const s of [-1,1]) k.box(.6,2.6,1.9,S,s*1.35,10.6,0,0,0,s*.08); k.box(4.6,.5,2.2,D,0,12.1,0); for(const s of [-1,1]) k.box(2.3,.3,2.3,S,s*1.25,12.65,0,0,0,-s*.36); k.cone(.16,1.6,S,0,13.8,0,6); k.box(.6,.5,.6,D,0,9.7,0); k.cyl(.26,.4,BRONZE,0,10.1,0,7,0,0,0,1.4); k.sph(.24,BRONZE,0,10.5,0,7); k.cone(.16,.36,BRONZE,0,10.8,0,6);
  for(const s of [-1,1]){const x=s*9.6; for(const d of [-1.9,1.9]) k.box(.8,3.4,1.6,S,x+d,1.95,0); k.box(5.6,.4,2.0,D,x,3.8,0); for(const e of [-1,1]) k.box(2.9,.26,2.1,S,x+e*1.4,4.35,0,0,0,-e*.3); for(const d of [-.7,.7]){k.box(.55,1.3,.55,D,x+d,.9,.2); k.cyl(.24,.36,BRONZE,x+d,1.7,.2,7,0,0,0,1.4); k.sph(.2,BRONZE,x+d,2.05,.2,7);}}}
/** Ranibari: a gate, a path, and the last forest inside the Ring Road. */
function ranibari(k){hUp(-20,0,-9,9,.25,'concrete',hcol(0x6a7d45)); hUp(-12,0,-1.4,1.4,.27,'concrete',hcol(0xb09a72)); for(const s of [-1,1]){block(-.3,0,.25,1.0,s>0?1.9:-9,s>0?9:-1.9,'bricks',BRICK_T,2,'concrete',STONE); railing(k,-.15,s>0?2.2:-9,s>0?9:-2.2,0x2f6a3f,1.0,.9,1.0); k.box(.7,3.6,.7,0x6a4a2c,hX(-.2),2.05,s*1.75);} hipRoof(-.2,0,1.2,.1,3.7,4.7,'tiles',hcol(0xe8ddd4),WOOD_T,2.7,1.6); k.box(.1,.8,3.0,0x2f6a3f,hX(.2),3.3,0);
  for(let r=0;r<3;r++) trees(k,-2.2-r*3.4,-9,9,r?6:5,2.1+r*.3,3.0+r*.4); trees(k,-5,-1,1,1,2.6,2.8); for(const [v,y,z] of [[-2,3.8,4.2],[-.2,5.0,.6],[-.2,5.0,-.5]]) k.model('crow',{len:.6},hX(v),y,z,rand(0,6)); passers(k,4,-7,7,['local','child']); k.box(.5,.08,1.8,0x7a5a3a,hX(-1.4),.75,4.4); sitter(k,-1.3,.78,4.1); sitter(k,-1.3,.78,4.9);}
/** The second monastery on Boudha's ring. */
function koraGumba(k){hUp(-9,0,-8,8,.26,'concrete',hcol(0xd8ccb4)); backRow(k,9.5,-8,8,{kind:'cement',P:PAINT.hotel}); k.model('dzong',{h:10.5},hX(-4.8),.26,0,FACE()*.75); flagLines(k,-4.6,9.8,0,[[.1,4.4,-7.8],[.1,4.4,7.8]]); for(const z of [-6.4,6.4]) k.model('chaitya2',{h:2.4},hX(-.9),.26,z,0)||chaitya(k,hX(-.9),.26,z,1.2); for(let i=0;i<6;i++){k.cyl(.2,.7,0xc8952f,hX(.1),1.2,-2.5+i,9); k.cyl(.22,.06,0xb8322a,hX(.1),1.6,-2.5+i,9);} k.box(.4,.1,6.2,0x7a1f1f,hX(.1),.8,0); passers(k,5,-6,6,['monk','devotee','tourist']);}
/** Three little temples in a row, for three sisters. */
function trideviTemples(k,L,gk){hUp(-9,0,-9,9,.26,'concrete',hcol(0xa8927e)); backRow(k,8.6,-9,9,{kind:'cement',P:PAINT.hotel}); for(let i=0;i<3;i++){const z=-5.6+i*5.6, w=i===1?1.35:1.1; newarTemple(k,-3.2,z,w,{steps:1+(i===1),sh:.3,roofs:i===1?3:2,h:2.0,gold:1,reach:.85}); for(let j=0;j<7;j++) gk.sph(.05,0xffb020,hX(-1.3),.45,z-.6+j*.2,4); k.cyl(.15,.24,0xc8952f,hX(-1.4),2.0,z+.9,7,0,0,0,1.7);} tree(k,hX(-6.4),.2,-2.8,2.4); railing(k,.1,-8.8,-1.4,0xb8322a); railing(k,.1,1.4,8.8,0xb8322a); passers(k,3,-5,5,['devotee','local']);}
/** Narayanhiti: the pink palace of the last kings, its tower and its slim spire, behind hedge and gate. */
function narayanhiti(k,L,gk){
  const P=hcol(0xd99a80), P2=hcol(0xe8c4b0), C=0xe6bda8, v=-10.5, Z=-9, D=hcol(0x2e3238); hUp(-30,-1,-20,20,.25,'concrete',LAWN); hUp(-8,-1,Z-3,Z+3,.27,'concrete',PAVED); for(const [a,b,h] of [[-20,Z-3.6,6.0],[Z+3.6,12,6.0]]){tFront(v,a,b,.25,3.4,'white',P,9); tFront(v,a,b,3.4,h,'white',P2,9); tSide(v-8,v,b,.25,h,'white',P,9); hBox(v-8,v+.5,h,h+.35,a,b,'white',hcol(0x7a5a50),true,true); for(let i=0;i<Math.floor((b-a-1.4)/2.1);i++){const z=a+1.2+i*2.1; hFront(v+.03,HB.o>0?z+.9:z-.9+.0,HB.o>0?z-.9:z+.9,3.9,5.7,'white',D,[255,190,110]); hFront(v+.03,HB.o>0?z+.6:z-.6,HB.o>0?z-.6:z+.6,1.0,2.6,'white',D,null); k.box(.2,2.6,.2,C,hX(v+.12),4.9,z+1.05);}}
  block(v-5,v+2.4,.25,11.2,Z-3.6,Z+3.6,'white',P2,9,null); k.box(.2,6.6,3.0,0x3a4650,hX(v+2.4),6.6,Z); for(let i=0;i<5;i++) k.box(.12,6.6,.1,C,hX(v+2.55),6.6,Z-1.4+i*.7); for(let i=0;i<5;i++) k.box(.12,.1,3.0,C,hX(v+2.55),4+i*1.3,Z); k.box(1.6,2.2,4.2,0x2e3238,hX(v+2.4),1.4,Z); k.box(2.6,.3,5.4,C,hX(v+3),2.8,Z); k.box(3.0,6.6,.2,0x3a4650,hX(v-1.3),6.6,Z+3.55); for(let i=0;i<5;i++) k.box(.1,6.6,.12,C,hX(v-1.3)-1.4+i*.7,6.6,Z+3.68); for(let i=0;i<5;i++) k.box(3.0,.1,.12,C,hX(v-1.3),4+i*1.3,Z+3.68);
  tFront(v+2.4,Z-3.6,Z+3.6,11.2,12.4,'nTiki',hcol(0xcabfb2),2.4,[255,180,90]); tSide(v-5,v+2.4,Z+3.6,11.2,12.4,'nTiki',hcol(0xcabfb2),2.4); hipRoof(v-1.3,Z,5.4,1.6,12.2,14.0,'tiles',hcol(0xa8b0b4),WOOD_T); hipRoof(v-1.3,Z,2.2,.2,14.0,15.6,'tiles',hcol(0xa8b0b4),WOOD_T); k.cone(.16,1.1,0xd9a236,hX(v-1.3),16.1,Z,6); for(let i=0;i<4;i++) k.box(2.2-i*.4,5.4,2.2-i*.4,C,hX(v-1),4+i*4.6,Z-9); k.cone(.5,1.6,0x7a5a50,hX(v-1),21,Z-9,4,0,Math.PI/4,0);
  for(let i=0;i<2;i++){const a=i?Z+3.4:-20, b=i?20:Z-3.4; block(-2.2,-1.4,.25,1.2,a,b,'concrete',hcol(0x46663a),3,'concrete',hcol(0x587a48)); railing(k,-1.0,a,b,0xd8d4c8,1.4,1.05);} for(const s of [-1,1]){k.box(.9,3.2,.9,0xd99a80,hX(-1.2),1.85,Z+s*3.2); k.box(1.1,.2,1.1,C,hX(-1.2),3.5,Z+s*3.2);} for(let i=0;i<14;i++) k.cyl(.04,7.5,0xd8dce0,hX(-3.4),4,-18+i*2.8,4); gk.box(.06,6.2,2.7,0xe8a850,hX(v+2.48),6.6,Z); gk.box(2.7,6.2,.06,0xe8a850,hX(v-1.3),6.6,Z+3.6); for(const z of [-6,-2,2,6,10]) if(z>Z+4) gk.box(.05,1.5,1.4,0xd9983c,hX(v+.06),4.8,z+.4); for(let i=0;i<8;i++) gk.sph(.12,0xffe2a0,hX(-1.8),1.5,-18+i*5,5);   // lit up at night
  trees(k,-13,13,20,3,2.2,2.9); passers(k,4,-12,12,['tourist','local']);
}
/** Jana Bahal: the courtyard of Seto Machindranath, gilded roofs, small stupas, brass lamps on pillars. */
function janaBahal(k,L,gk){
  const v=-5; hUp(-11,0,-10,10,.26,'bricks',hcol(0xc4a592)); backRow(k,10.4,-10,10); newarTemple(k,v,0,2.0,{steps:2,sh:.32,step:.5,roofs:2,h:2.6,gold:2,reach:1.4}); for(const s of [-1,1]){k.model('lion',{h:1.15},hX(v+3.4),.26,s*1.1,FACE())||stoneLion(k,hX(v+3.4),.25,s*1.1,.8,FACE(),0xb8862b); k.cyl(.07,2.6,0xc8952f,hX(v+3.2),1.55,s*2.4,7); k.cyl(.3,.1,0xd9a236,hX(v+3.2),2.9,s*2.4,9); gk.sph(.07,0xffb020,hX(v+3.2),3.02,s*2.4,5,1,1.6,1);}
  for(const [a,z,s] of [[-1.2,5.6,1],[-3.4,7.6,1.2],[-1.6,-5.8,1.1],[-4.2,-7.8,1]]) k.model('chaitya2',{h:2.1*s},hX(a),.26,z,0)||chaitya(k,hX(a),.26,z,s,0xb0a898); for(let i=0;i<9;i++) gk.sph(.05,0xffb020,hX(v+2.9),.95,-1+i*.25,4); garland(k,[hX(v+2.1),3.1,-1.8],[hX(v+2.1),3.1,1.8]); flagLines(k,v,7.4,0,[[-.1,4.6,-9.6],[-.1,4.6,9.6]]); pigeons(k,-.2,3.4,16); passers(k,5,-7,7,['devotee','devotee','local','tourist'],-1.6,1.2);
}
/** Chhetrapati's round platform (dabali) with its iron columns and bell-shaped roof. */
function chhetrapati(k){const v=-2.9, x=hX(v), G=0x3f7a5a; hUp(-8,0,-7.5,7.5,.26,'concrete',hcol(0xa89a88)); backRow(k,8,-7.5,7.5,{kind:'cement',P:PAINT.hotel}); for(const [r,h,y] of [[3.0,.35,.43],[2.6,.35,.78]]) k.cyl(r,h,0xc9b8a2,x,y,0,8,0,Math.PI/8,0); for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8, b=a+Math.PI/4, px=Math.cos(a)*2.2, pz=Math.sin(a)*2.2; k.cyl(.09,3.0,G,x+px,2.45,pz,7); k.sph(.14,0xd9a236,x+px,3.95,pz,5); const mx=(px+Math.cos(b)*2.2)/2, mz=(pz+Math.sin(b)*2.2)/2, l=2.2*2*Math.sin(Math.PI/8); k.box(l,.28,.06,G,x+mx,3.75,mz,0,-(a+b)/2+Math.PI/2,0); if(i%4!==(HB.o>0?3:1)) k.box(l,.06,.06,G,x+mx,1.75,mz,0,-(a+b)/2+Math.PI/2,0);}
  k.cyl(2.5,.16,0xb8ae9a,x,4.0,0,8,0,Math.PI/8,0); for(const [r,b,h,y] of [[1.7,2.5,.7,4.4],[1.05,1.7,.7,5.1],[.35,1.05,.7,5.8]]) k.add(gCyl(1,b/r,8),0xa83a2c,x,y,0,r,h,r,0,Math.PI/8,0); k.sph(.2,0xd9a236,x,6.3,0,6); k.cone(.09,.7,0xd9a236,x,6.7,0,5); for(let i=0;i<4;i++) sitter(k,v+2.7,.6,-1.6+i*1.05); rickshaw(k,hX(1.5),5.4,.2); rickshaw(k,hX(1.5),-5.6,-.15); flagLines(k,v,6.4,0,[[.2,4.6,7.3],[.2,4.6,-7.3]]); passers(k,3,-4,4,['local','tourist']);}

addLandmarks([
  {id:'chhetrapati',stage:'start',at:440,side:1,w:25,yard:10,name:'Chhetrapati Chowk',np:'क्षेत्रपाटी चोक',say:'Six streets meet round this platform, and the Indra Jatra crowds pour through every September.',make:chhetrapati},
  {id:'janabahal',stage:'asan',at:462,side:1,w:30,yard:10,name:'Jana Bahal',np:'जनबहाल',say:'Home of Seto Machindranath, the white god both Hindus and Buddhists pray to. Each spring he rides through the old city in a tall chariot.',make:janaBahal},
  {id:'ghantaghar',stage:'putali',at:130,side:-1,w:32,yard:14,lawn:true,clock:true,name:'Ghantaghar',np:'घण्टाघर',say:'Nepal’s first public clock, put up by Bir Shumsher and rebuilt after the 1934 earthquake. Look up: it is showing Kathmandu time.',make:ghantaghar},
  {id:'ranipokhari',stage:'putali',at:215,side:1,w:39,name:'Rani Pokhari',np:'रानीपोखरी',say:'King Pratap Malla dug this “queen’s pond” in 1670 to comfort his wife after their son died. The temple in the middle opens for one day a year, at Bhai Tika.',make:raniPokhari},
  {id:'masjid',stage:'putali',at:400,side:-1,w:35,yard:16,deep:-12,needs:'masjid',name:'Jame Masjid',np:'जामे मस्जिद',say:'Kashmiri traders brought their prayers here centuries ago. On Fridays at noon thousands still gather, right beside Ghantaghar.',make:jameMasjid},
  {id:'funpark',stage:'putali',at:545,side:1,w:37,yard:10,deep:-14,needs:'pinge',name:'Bhrikuti Mandap Fun Park',np:'भृकुटीमण्डप',say:'The big wheel every Kathmandu child has begged to ride. It turns when there are enough of you.',make:funPark},
  {id:'bhadrakali',stage:'bandh',at:170,side:-1,w:24,yard:10,name:'Bhadrakali Temple',np:'भद्रकाली मन्दिर',say:'The gentle form of Kali, in the middle of the traffic by Tundikhel. Red saris, brass bells and a gilded gate.',make:bhadrakali},
  {id:'singhadurbar',stage:'bandh',at:560,side:-1,w:44,needs:'singha',name:'Singha Durbar',np:'सिंहदरबार',say:'The Lion Palace of 1908, for decades the seat of government. Shown as it stood before the fire of September 2025.',make:singhaDurbar},
  {id:'ashokbinayak',stage:'basantapur',at:508,side:1,w:14,name:'Ashok Binayak',np:'अशोक विनायक',say:'Maru Ganesh: tiny, gilded and never without a queue. Count the pinnacles on its roof. There are none.',make:ashokBinayak},
  {id:'mangahiti',stage:'patan',at:100,side:-1,w:16,name:'Manga Hiti',np:'मंग हिटी',say:'Three stone crocodiles have poured water here since the year 570. It is the oldest working spout anyone knows of.',make:mangaHiti},
  {id:'narsimha',stage:'patan',at:388,side:1,w:16,name:'Narasimha Temple',np:'नृसिंह मन्दिर',say:'The tower among the pagodas: a brick shikhara from 1589 for Vishnu as half man, half lion.',make:narsimha},
  {id:'patanend',stage:'patan',at:690,side:1,w:20,name:'Kumbheshwar',np:'कुम्भेश्वर',say:'Five roofs, from 1392: one of the very few temples in the valley that tall. People say its pond is fed from Gosaikunda.',make:kumbheshwar},
  {id:'anantapur',stage:'swayambhu',at:938,side:1,w:10,name:'Anantapur',np:'अनन्तपुर',say:'King Pratap Malla put up two white towers, one on each side of the stupa. Both were rebuilt after the 2015 earthquake.',make:anantapur},
  {id:'setogumba',stage:'raniban',at:625,side:-1,w:31,yard:12,lawn:true,needs:'dzong',name:'Seto Gumba',np:'सेतो गुम्बा',say:'The White Monastery on the hill. Hundreds of nuns live here, up at three in the morning, and they are known for their kung fu.',make:setoGumba},
  {id:'gorakhnath',stage:'pashupati',at:455,side:1,w:16,name:'Gorakhnath',np:'गोरखनाथ',say:'Climb past the fifteen shrines and the noise stops: a white tower in the Mrigasthali woods, deer and monkeys for neighbours.',make:gorakhnath},
  {id:'tundikhel',stage:'dharahara',at:620,side:1,w:28,needs:'horse',name:'Tundikhel',np:'टुँडिखेल',say:'The big green field in the middle of the city: parades, football, Ghode Jatra. Bronze generals on horseback keep watch.',make:tundikhel},
  {id:'shahidgate',stage:'dharahara',at:710,side:0,w:4,plain:true,name:'Shahid Gate',np:'शहीद गेट',say:'The arch for the four martyrs who stood up to the Rana rulers in 1941. It has stood here since 1961.',make:shahidGate},
  {id:'ranibari',stage:'samakhusi',at:620,side:-1,w:30,yard:12,lawn:true,name:'Ranibari Forest',np:'रानीबारी वन',say:'The only community forest left inside the Ring Road, with more kinds of birds than anyone expects.',make:ranibari},
  {id:'koragumba',stage:'boudha',at:480,side:-1,w:26,yard:10,needs:'dzong',make:koraGumba},
  {id:'tridevi',stage:'thamel',at:480,side:1,w:27,yard:9,name:'Tridevi Temples',np:'त्रिदेवी मन्दिर',say:'Three small temples for three goddesses, Dakshinkali, Manakamana and Jwalamai. They gave Tridevi Marg its name.',make:trideviTemples},
  {id:'narayanhiti',stage:'thamel',at:610,side:-1,w:40,name:'Narayanhiti Palace',np:'नारायणहिटी',say:'Home of Nepal’s last kings, round the corner from Thamel. Since the country became a republic in 2008, anyone can buy a ticket.',make:narayanhiti},
]);
