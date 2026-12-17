// Kathmandu Dash: Momo Run — landmarks. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   6c. LANDMARKS: the real things you pass in each place
   Each stands once per lap, at its own distance into its stage, beside the road (never in it): temples, squares,
   statues, gates. They are scenery only: nothing sacred is ever an obstacle, climbed or smashed. A landmark is one mesh
   in the street's own material (one draw call), built the first time you come near it.
   Positions: v = metres out from the building line (x = ±6) towards the road, so -6 is 12 m from the middle of the
   street; z = metres along the road from the landmark's middle (plus is nearer to you); y = height.
   ===================================================================== */
HC.bricks=[(768+2.5)/2048,1-(1280-2.5)/2048,251/2048,54/2048];   // the plain courses at the foot of the old brick wall: 2 m x 0.5 m
const GOLD=hcol(0xd9a236), GOLD2=hcol(0xb9821f), STONE=hcol(0xa9a195), STONE2=hcol(0x8a8377), BRICK_T=hcol(0xffffff), PLASTER_T=hcol(0xf6f1e6), LEAFY=[0x3d5c2c,0x4a6b34,0x55773b,0x36522a];
const tFront=(v,z0,z1,y0,y1,cell,col,m=2.2,lit=null)=>{const n=Math.max(1,Math.round(Math.abs(z1-z0)/m)), hi=Math.max(z0,z1), lo=Math.min(z0,z1), a=HB.o>0?hi:lo, b=HB.o>0?lo:hi; for(let i=0;i<n;i++) hFront(v,lerp(a,b,i/n),lerp(a,b,(i+1)/n),y0,y1,cell,col,lit);};
const tSide=(v0,v1,z,y0,y1,cell,col,m=2.2,lit=null)=>{const n=Math.max(1,Math.round(Math.abs(v1-v0)/m)); for(let i=0;i<n;i++) hSide(lerp(v0,v1,i/n),lerp(v0,v1,(i+1)/n),z,y0,y1,cell,col,lit);};
/** A block standing on the ground or on another: its front, the side towards you, and its top. */
const block=(v0,v1,y0,y1,z0,z1,cell,col,m,top='concrete',tc=STONE)=>{tFront(v1,z0,z1,y0,y1,cell,col,m); tSide(v0,v1,Math.max(z0,z1),y0,y1,cell,col,m); if(top){const n=Math.max(1,Math.round(Math.abs(z1-z0)/5)); for(let i=0;i<n;i++) hUp(v0,v1,lerp(z0,z1,i/n),lerp(z0,z1,(i+1)/n),y1,top,tc);}};
/** A four-sided roof: half size e at the eaves, t at the top (the two slopes you can see, the underside, the edge). ez, tz: along the road, if not square. */
function hipRoof(v,z,e,t,y0,y1,cell,col,edge=WOOD_T,ez=e,tz=t){
  const o=HB.o, r=y1-y0, L=Math.hypot(e-t,r), Lz=Math.hypot(ez-tz,r), n=Math.max(2,Math.round(2*ez/2.4)), s=HB.o>0?1:-1;
  for(let i=0;i<n;i++){const a=i/n*2-1, b=(i+1)/n*2-1, f=q=>-s*q; hq(hX(v+e),y0,z+f(a)*ez,hX(v+e),y0,z+f(b)*ez,hX(v+t),y1,z+f(b)*tz,hX(v+t),y1,z+f(a)*tz,o*r/L,(e-t)/L,0,cell,col,null,0,1,0,1,.82,1.05);}
  const m=Math.max(2,Math.round(2*e/2.4)); for(let i=0;i<m;i++){const a=i/m*2-1, b=(i+1)/m*2-1, X=(d,q)=>3*o+o*v+q*d; hq(X(e,a),y0,z+ez,X(e,b),y0,z+ez,X(t,b),y1,z+tz,X(t,a),y1,z+tz,0,(ez-tz)/Lz,r/Lz,cell,col,null,0,1,0,1,.82,1.05);}
  hDown(v-e,v+e,z-ez,z+ez,y0-.02,'white',DARK_T); tFront(v+e,z-ez,z+ez,y0-.12,y0+.05,'white',edge,9); tSide(v-e,v+e,z+ez,y0-.12,y0+.05,'white',edge,9);
}
/** The carved struts under a temple's eaves, on the road side and the side you see first. */
function struts(v,z,w,e,y0,y1,n,wz=w,ez=e){
  for(let i=0;i<n;i++){const t=n>1?i/(n-1)*2-1:0, zz=z+t*wz*.92, a=hX(v+w+.02), b=hX(v+e-.14), d=.08, l=a<b; hq(l?a:b,(l?y0:y1)-d,zz+.05,l?b:a,(l?y1:y0)-d,zz+.05,l?b:a,(l?y1:y0)+d,zz+.05,l?a:b,(l?y0:y1)+d,zz+.05,0,0,1,'white',WOOD_T,null);
    const x=3*HB.o+HB.o*v+t*w*.92; hq(x-.08,y0,z+wz+.02,x+.08,y0,z+wz+.02,x+.08,y1,z+ez-.14,x-.08,y1,z+ez-.14,0,-.5,.86,'white',WOOD_T,null);}
}
/** A Newar temple in tiers. q: steps of the plinth, roofs, h (height of the first wall), gold (how many roofs, from the top, are gilded), col (wall tint), open (a colonnade below), wz (half length along the road if oblong). */
function newarTemple(k,v,z,w,q={}){
  const steps=q.steps??3, sh=q.sh||.42, st=q.step||.55, n=q.roofs??3, col=q.col||BRICK_T, wz0=q.wz||w; let y=.25;
  for(let i=0;i<steps;i++){const b=w+1.0+(steps-1-i)*st, bz=wz0+1.0+(steps-1-i)*st; block(v-b,v+b,y,y+sh,z-bz,z+bz,'bricks',q.stone?STONE:BRICK_T,2,'concrete',hcol(0x9c8678)); y+=sh;}
  const top=y; let W=w, Wz=wz0, H=q.h||2.7, reach=q.reach||1.25;
  for(let i=0;i<n;i++){
    const cell=i===0?(q.open===false?'nTiki':'nDalan'):'nTiki', y1=y+H, e=W+reach, ez=Wz+reach, last=i===n-1, nw=last?.16:W*.7, nz=last?(q.wz?Wz-W+.16:.16):Wz-W*.3, rise=last?1.5+W*.35:1.15+W*.12, gilt=i>=n-(q.gold||0);
    tFront(v+W,z-Wz,z+Wz,y,y1,cell,col,i?2:4,[255,170,80]); tSide(v-W,v+W,z+Wz,y,y1,cell,col,i?2:4,[255,170,80]); hBox(v-W-.05,v+W+.06,y1-.5,y1-.24,z-Wz-.05,z+Wz+.06,'cornice',WHITE_T);
    struts(v,z,W,e,y1-1.0,y1-.2,i?3:4,Wz,ez); hipRoof(v,z,e,nw,y1-.2,y1-.2+rise,gilt?'cgi':'tiles',gilt?GOLD:hcol(0xe8ddd4),gilt?GOLD2:WOOD_T,ez,nz);
    y=y1-.2+rise*(last?1:.82); W=nw; Wz=nz; H*=.62; reach*=.86;
  }
  const x=hX(v); k.cyl(.2,.3,0xd9a236,x,y+.05,z,8); k.sph(.22,0xe0ac40,x,y+.35,z,7); k.cone(.14,.8,0xd9a236,x,y+.85,z,6);
  return {top,y};
}
/** A stone temple in the Indian manner: the tower of Patan's Krishna Mandir, or a small white shikhara. */
function shikhara(k,v,z,s,c=0xa8a196,g=1){
  const x=hX(v), C=hcol(c), D=hcol(0x2c2620); let y=.25; for(let i=0;i<2;i++){const b=(1.9-i*.3)*s; block(v-b,v+b,y,y+.35*s,z-b,z+b,'concrete',C,3,'concrete',C); y+=.35*s;}
  const w=1.15*s; block(v-w,v+w,y,y+2.0*s,z-w,z+w,'white',C,9,'white',C); hFront(v+w+.02,HB.o>0?z+.42*s:z-.42*s,HB.o>0?z-.42*s:z+.42*s,y,y+1.5*s,'white',D,null); hSide(v-.42*s,v+.42*s,z+w+.02,y,y+1.5*s,'white',D,null); y+=2.0*s;
  block(v-w*1.12,v+w*1.12,y,y+.14*s,z-w*1.12,z+w*1.12,'white',C,9,'white',C); y+=.14*s;
  for(let i=0;i<5;i++){const a=w*(1-.0*i)*Math.cos(i*.27), h=.72*s; k.cyl(a*1.12,h,i%2?0x00ffffff&c:c,x,y+h/2,z,8,0,Math.PI/8,0,1.12); y+=h;}
  if(g){k.cyl(.34*s,.16*s,0xd9a236,x,y+.05,z,8); k.sph(.2*s,0xe0ac40,x,y+.28*s,z,7); k.cone(.1*s,.6*s,0xd9a236,x,y+.65*s,z,6);}
  return y;
}
/** Guardian lions (or elephants) in stone, sitting and looking down the road or out at it. ry 0 faces you. */
const _lionC=new THREE.Color();
function stoneLion(k,x,y,z,s=1,ry=0,c=0x8f887c){const S=Math.sin(ry), C=Math.cos(ry), p=(dx,dy,dz)=>[x+(dx*C+dz*S)*s,y+dy*s,z+(dz*C-dx*S)*s], b=(g,a,...m)=>k[g](...m);
  k.box(.7*s,.5*s,1.0*s,0x7a7368,x,y+.25*s,z,0,ry,0); if(k.copy(modelPaint('lion',{h:1.35},'c'+c,([r,g,b])=>{const l=(r+g+b)*1.15, q=_lionC.set(c); return [q.r*l,q.g*l,q.b*l].map(v=>Math.min(1,v));}),x,y+.5*s,z,ry,s)) return;
  let q=p(0,.95,-.18); k.sph(.3*s,c,q[0],q[1],q[2],7,1,1.35,1.15); q=p(0,1.45,.16); k.sph(.27*s,c,q[0],q[1],q[2],7,1.15,1.05,1); q=p(0,1.38,.4); k.box(.26*s,.2*s,.2*s,c,q[0],q[1],q[2],0,ry,0);
  for(const d of [-.15,.15]){q=p(d,.75,.28); k.box(.13*s,.62*s,.15*s,c,q[0],q[1],q[2],0,ry,0);} }
function stoneElephant(k,x,y,z,s=1,ry=0,c=0x968f84){const S=Math.sin(ry), C=Math.cos(ry), p=(dx,dy,dz)=>[x+(dx*C+dz*S)*s,y+dy*s,z+(dz*C-dx*S)*s]; k.box(.95*s,.35*s,1.7*s,0x7a7368,x,y+.17*s,z,0,ry,0); let q=p(0,1.35,-.15); k.sph(.5*s,c,q[0],q[1],q[2],8,1,.95,1.35); q=p(0,1.6,.6); k.sph(.34*s,c,q[0],q[1],q[2],7); q=p(0,1.1,.88); k.cyl(.1*s,.9*s,c,q[0],q[1],q[2],6,-.18,0,0);
  for(const d of [-.26,.26]) for(const e of [-.5,.4]){q=p(d,.7,e); k.cyl(.15*s,.75*s,c,q[0],q[1],q[2],6);} for(const d of [-.36,.36]){q=p(d,1.62,.5); k.sph(.22*s,c,q[0],q[1],q[2],6,.3,1.1,.9);} q=p(0,1.9,-.1); k.box(.6*s,.14*s,.8*s,0x9a3a2c,q[0],q[1],q[2],0,ry,0);}
/** A pipal: the big old tree of every chowk, on its round stone seat (chautari). */
function pipal(k,v,z,s=1,seat=true){const x=hX(v); if(seat){k.cyl(2.1*s,.55,0x8a8377,x,.5,z,12); k.cyl(2.2*s,.1,0xa9a195,x,.8,z,12);}
  k.cyl(.34*s,3.2*s,0x75614e,x,.8+1.5*s,z,7,0,0,0,1.6); for(let i=0;i<5;i++){const a=i*1.256+.3; k.cyl(.12*s,2.2*s,0x75614e,x+Math.cos(a)*.7*s,.8+3.6*s,z+Math.sin(a)*.7*s,5,Math.sin(a)*.7,0,-Math.cos(a)*.7);}
  for(let i=0;i<15;i++){const a=i*2.4, r=i?rand(.9,2.3)*s:0, h=(4.2+rand(0,2.4)*(1-r/(3.4*s)))*s; k.leaf(rand(.95,1.35)*s,LEAFY[h>5.4*s?2:i%4],x+Math.cos(a)*r,.8+h,z+Math.sin(a)*r,6,1.1,.72,1.1);}}
/** Nepal's flag on a pole, facing you as you run up. */
const NEPAL_FLAG=(()=>{const P=[],C=[],I=[],tri=(pts,c,z)=>{const col=hcol(c), n=P.length/3; for(const [a,b] of pts){P.push(a,b,z);C.push(...col);} for(let i=1;i<pts.length-1;i++) I.push(n,n+i,n+i+1);};
  tri([[0,0],[1.0,0],[.0,.72]],0x1a3f8a,0); tri([[0,.5],[1.0,.5],[0,1.28]],0x1a3f8a,.004); tri([[.05,.05],[.86,.05],[.05,.64]],0xc8102e,.012); tri([[.05,.55],[.86,.55],[.05,1.19]],0xc8102e,.016);
  for(const [cx,cy,r] of [[.26,.24,.1],[.26,.76,.085]]) tri(Array.from({length:9},(_,i)=>[cx+Math.cos(i*Math.PI*2/9)*r,cy+Math.sin(i*Math.PI*2/9)*r]),0xffffff,.024);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===2?1:0),3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); return g;})();
function nepalFlag(k,x,y,z,s=1,base=0){const m=new THREE.Matrix4().makeScale(s,s,s); m.setPosition(x+.04,y-1.35*s,z); k.parts.push({g:NEPAL_FLAG,c:null,m}); k.cyl(.035,y-base,0xd8dce0,x,(y+base)/2,z,5); k.sph(.07,0xd9a236,x,y+.06,z,5);}
/** Marigold garlands along an edge, from a to b (points [x,y,z]). */
function garland(k,a,b,n=14,sag=.25){for(let i=0;i<=n;i++){const t=i/n; k.sph(.065,i%3?0xf08c1a:0xd8401f,lerp(a[0],b[0],t),lerp(a[1],b[1],t)-Math.sin(t*Math.PI)*sag,lerp(a[2],b[2],t),4);}}
/** Someone sitting on a step or a wall, looking at the road unless turned (ry): hips on the edge, knees in front, shins hanging. */
function sitter(k,v,y,z,opt={}){
  const ry=opt.ry!==undefined?opt.ry:HB.o>0?-Math.PI/2:Math.PI/2, x=hX(v), dx=-Math.sin(ry), dz=-Math.cos(ry), leg=opt.bottom||pick(TROUSERS), h=opt.h||rand(1.5,1.62);
  person(k,x,y-h*.49,z,opt.cloth||pick(CLOTH),Object.assign({mask:false},opt,{ry,h,bottom:leg}));
  k.box(.3,.13,.42,leg,x+dx*.2,y+.06,z+dz*.2,0,ry,0); k.box(.28,.42,.12,leg,x+dx*.4,y-.17,z+dz*.4,0,ry,0);
}
/** A row of old Newar houses (or a street's own) closing off an open square, b metres back. */
function backRow(k,b,z0,z1,o={}){
  const signs=[]; let z=z0; while(z<z1-1.4){let w=rand(3.6,5.4); if(z1-z-w<2.4) w=z1-z; const a=z, e=z+w, side=HB.o; z=e; const kind=o.kind||'newar';
    const h={kind,W:w,zn:e,zf:a,shop:false,bare:false,tint:pick(o.P||PAINT.brick),accent:pick(TRIM),green:.2,washP:.08,litP:.5,back:b+rand(0,.5),fl:randi(3,4),gh:kind==='newar'?2.75:3.3,fh:kind==='newar'?2.3:3,z:m=>side>0?e-m:a+m,wash:false}; HOUSES[kind](h,k);}
  return signs;
}

/* ----- the list ----- at: metres into the stage; side: -1 left, 1 right, 0 across the road; w: its length along the road
   (the street's own slots are cut to fit round it, see planSlot); keep: the street goes on behind it.
   name, np, say: what the blue board beside it and the Places screen say. Entries with no make() are drawn elsewhere. */
const LANDMARKS=[
  // ----- Thamel: Thahiti Chowk, its white stupa in a fenced garden under strings of flags
  {id:'thahiti',stage:'start',at:210,side:-1,w:19,name:'Thahiti Stupa',np:'ठहिटी',say:'A white stupa from the 15th century. Under it, the story goes, is a water spout that once ran with gold.',make(k){ backRow(k,9.5,-9.5,9.5,{kind:'cement',P:PAINT.hotel}); hUp(-10,0,-9.5,9.5,.26,'concrete',hcol(0xb8a898)); const x=hX(-3.5);
    k.cyl(4.1,.5,0xcfc6b4,x,.5,0,20); k.cyl(3.7,.5,0xe9e3d6,x,1.0,0,20); k.cyl(3.4,.45,0xe9e3d6,x,1.45,0,20); k.add(gHemi,0xefeae0,x,1.65,0,3.1,2.9,3.1); k.box(1.1,.85,1.1,0xd9a236,x,4.9,0); for(let i=0;i<7;i++) k.cyl(.56-i*.07,.2,0xd9a236,x,5.45+i*.2,0,8); k.cone(.3,.7,0xe0ac40,x,7.05,0,7);
    buddhaEyes(k,x,5.0,.56,1); for(let z=-8.6;z<8.7;z+=.72) k.box(.05,1.0,.05,0x3a5a4a,hX(.85),.75,z); k.box(.06,.06,17.4,0x3a5a4a,hX(.85),1.22,0); for(const z of [-8,-6.2,6,8]) k.leaf(rand(.4,.6),LEAFY[randi(0,3)],hX(-.2),.6,z,6,1,.8,1);
    for(const [z,vv] of [[8.6,.4],[-8.6,.4],[7,-8.5]]) flagStringParts(k,new THREE.Vector3(x,7.0,0),new THREE.Vector3(hX(vv),4.6,z),12,.8,.42); visitor(k,hX(1.5),.25,4.6,0,'local'); visitor(k,hX(1.6),.25,-1,Math.PI,'tourist'); rickshaw(k,hX(1.6),-7.2,.1); rickshaw(k,hX(1.6),-4.6,-.1);}},
  // ----- Asan: the square where six streets meet; Annapurna's temple, Ganesh's brass shrine and the stone fish that fell from the sky
  {id:'annapurna',stage:'asan',at:190,side:1,w:21,name:'Annapurna Temple',np:'अन्नपूर्ण अजिमा',say:'Three gilded roofs for the goddess of plenty. Look for a silver pot, not a statue. The little stone fish in front marks where one is said to have fallen from the sky.',make(k,L,gk){ backRow(k,8.4,-10.5,10.5); hUp(-9,0,-10.5,10.5,.26,'concrete',hcol(0x9a8474));
    newarTemple(k,-3.0,-3.4,1.75,{steps:2,sh:.3,step:.4,roofs:3,h:2.5,gold:3,reach:1.1}); for(const s of [-1,1]) stoneLion(k,hX(.45),.25,-3.4+s*1.1,.62,HB.o*Math.PI/2,0xb8862b); garland(k,[hX(-1.2),2.9,-5.2],[hX(-1.2),2.9,-1.6]);
    newarTemple(k,-2.0,5.8,1.0,{steps:1,sh:.3,roofs:2,h:1.9,gold:2,reach:.75}); for(let i=0;i<9;i++) gk.sph(.05,0xffb020,hX(-.25),.62,5.1+i*.18,4);
    k.cyl(.62,.5,0x8a8377,hX(1.2),.5,1.6,10); k.cyl(.7,.1,0xa9a195,hX(1.2),.8,1.6,10); k.sph(.2,0x6f6a61,hX(1.2),.95,1.6,7,2.1,.55,.8); k.cone(.16,.3,0x6f6a61,hX(1.2)-.5,.95,1.6,5,0,0,Math.PI/2); for(let i=0;i<6;i++) k.sph(.05,i%2?0xd8401f:0xf08c1a,hX(1.2)+Math.cos(i)*.45,.88,1.6+Math.sin(i)*.45,4);   // Nyalon, the fish stone
    vegTrays(k,1.5,-8.2); vegTrays(k,1.3,8.8); porter(k,1.7,-.8); for(const z of [-5.9,.2,3.4]) visitor(k,hX(rand(.6,1.4)),.25,z,pick([0,Math.PI,HB.o*-1.57]),pick(['devotee','local','local']));}},
  {id:'yetkha',stage:'asan',at:372,side:-1,w:18,needs:'yetkha',name:'Yetkha Bahal',np:'यट्खा बहाल',say:'Step off the bazaar into a quiet courtyard with a white stupa, like a small Swayambhu. Old Kathmandu is full of these.',make(k){ const v=-2.5, x=hX(v); backRow(k,9,-9,9); hUp(-9.5,0,-9,9,.26,'bricks',hcol(0xc9a894));
    block(v-2.5,v+2.5,.25,.55,-2.5,2.5,'bricks',BRICK_T,2,'concrete',hcol(0xa8917e)); k.model('yetkha',{h:5.4},x,.5,0,HB.o*Math.PI/2); buddhaEyes(k,x,3.62,.62,.9);
    for(const [z,vv] of [[8.6,.2],[-8.6,.2],[7.6,-8.4],[-7.6,-8.4]]) flagStringParts(k,new THREE.Vector3(x,5.8,0),new THREE.Vector3(hX(vv),4.6,z),11,.6,.42); chaitya(k,hX(-1.6),.26,-6.4,1.05,0xb0a898); chaitya(k,hX(-6.4),.26,5.2,.9);
    pigeons(k,.6,4.9,12); for(const z of [-4.4,3.9,6.4]) visitor(k,hX(rand(-.6,1.2)),.26,z,pick([0,Math.PI,HB.o*-1.57]),pick(['devotee','local','tourist'])); for(let i=0;i<3;i++) sitter(k,v+2.3,.55,-1.5+i*1.5);}},
  {id:'akash',stage:'asan',at:560,side:-1,w:12,name:'Akash Bhairav',np:'आकाश भैरव',say:'Indra Chowk, where the bead sellers are. Upstairs lives the great blue mask that is brought out for Indra Jatra.',make(k,L,gk){ akashBhairav(k,gk);}},
  // ----- Maitighar: the mandala garden in the middle of the junction, flags round it
  {id:'maitighar',stage:'bandh',at:330,side:1,w:30,name:'Maitighar Mandala',np:'माइतीघर मण्डला',say:'A garden laid out as a mandala at the busiest junction in town. This is where the city comes to be heard.',make(k){ const x=hX(-10.5), o=HB.o; hUp(-26,0,-15,15,.26,'concrete',hcol(0x8f8a82)); const R=[[9.2,0xe8e2d4],[8.8,0x5c7f3c],[7.4,0xc9402f],[6.9,0x6b8f45],[5.6,0xe6b32e],[5.1,0x4f7436],[3.9,0x3a67a8],[3.4,0x7a9c50],[2.2,0xf1ece0],[1.5,0xb8322a]]; R.forEach(([r,c],i)=>k.cyl(r,.3,c,x,.4+i*.24,0,26));
    for(let i=0;i<8;i++){const a=i/8*6.283, r=6.2; k.cone(1.0,.7,i%2?0xe6b32e:0xc9402f,x+Math.cos(a)*r,1.6,Math.sin(a)*r,3,0,-a+Math.PI/2,0);} k.cyl(.5,1.6,0xf1ece0,x,3.4,0,8); k.sph(.6,0xd9a236,x,4.5,0,8);
    for(let i=0;i<9;i++) nepalFlag(k,hX(.5),5.6,-13+i*3.2,1.35,.2); for(let i=0;i<10;i++) tree(k,hX(-21-rand(0,3)),.2,-14+i*3.1,rand(1.5,2.2));
    for(const z of [-6,-2,3,7]) person(k,hX(rand(.2,1.4)),.25,z,pick(CLOTH),{ry:o>0?-1.57:1.57}); }},
  // ----- Basantapur: Gaddi Baithak and the nine-storey tower on the palace side; Maju Dega's nine steps opposite; then Kumari's house
  {id:'gaddi',stage:'basantapur',at:70,side:-1,w:27,name:'Gaddi Baithak',np:'गद्दी बैठक',say:'A white hall in the European style, added to the old palace by a Rana prime minister in 1908.',make(k){ const v=-3.2, t=PLASTER_T; for(let f=0;f<3;f++){tFront(v,-13,13,.25+f*3.5,.25+(f+1)*3.5,f?'rArch':'rArcade',t,f?4.4:2.2,[255,190,110]); tSide(v-8,v,13,.25+f*3.5,.25+(f+1)*3.5,'rPed',t,2.4); hBox(v,v+.25,.1+f*3.5,.4+f*3.5,-13,13,'white',t,true);}
    const H=10.75; hBox(v,v+.6,H-.2,H+.2,-13,13,'white',t,true); tFront(v+.2,-13,13,H+.2,H+1.2,'baluster',t,2.2); hUp(v-8,v,-13,13,H,'concrete',STONE); block(v,v+1.6,.25,.8,-5,5,'concrete',t,2.4); for(let i=0;i<6;i++){const z=-4.5+i*1.8; k.cyl(.27,6.6,0xf7f3ea,hX(v+1.2),4.1,z,9); k.box(.7,.25,.7,0xf7f3ea,hX(v+1.2),7.5,z); k.box(.7,.25,.7,0xf7f3ea,hX(v+1.2),.95,z);} hBox(v,v+1.7,7.6,8.4,-5.2,5.2,'white',t,true);
    const a=hX(v+1.7); hq(a,8.4,HB.o>0?5.2:-5.2,a,8.4,HB.o>0?-5.2:5.2,a,10.0,0,a,10.0,0,HB.o,0,0,'white',t,null); for(let i=0;i<5;i++) visitor(k,hX(rand(-.8,1.2)),.25,-9+i*4.4,pick([0,Math.PI,HB.o*1.57]),pick(['tourist','local','child']));}},
  {id:'tower',stage:'basantapur',at:165,side:-1,w:20,name:'Basantapur Tower',np:'नौतले दरबार',say:'The nine-storey palace that looks down on the square. The 2015 earthquake broke its top floors; carpenters and carvers put them back.',make(k){ const v=-8.5; let y=.25, W=3.7; for(let i=0;i<4;i++){tFront(v+W,-W,W,y,y+2.6,i===3?'nSan':i%2?'nTiki':'nPair',BRICK_T,i===3?4:2.4,[255,170,80]); tSide(v-W,v+W,W,y,y+2.6,i%2?'nTiki':'nPair',BRICK_T,2.4); y+=2.6; hBox(v+W,v+W+.12,y-.12,y+.08,-W,W,'cornice',WHITE_T);}
    for(let r=0;r<4;r++){const last=r===3, e=W+1.35-r*.1, nw=last?.2:W-.75, rise=last?2.2:1.25; struts(v,0,W,e,y-1.15,y-.12,4); hipRoof(v,0,e,nw,y-.15,y-.15+rise,last?'cgi':'tiles',last?GOLD:hcol(0xe8ddd4)); y+=rise*.8-.15; W=nw; if(!last){const h=r===2?2.6:3.4; tFront(v+W,-W,W,y,y+h,r===2?'nSan':'nTiki',BRICK_T,r===2?9:2,[255,170,80]); tSide(v-W,v+W,W,y,y+h,r===2?'nSan':'nTiki',BRICK_T,r===2?9:2); y+=h;}}
    const x=hX(v); k.cyl(.22,.3,0xd9a236,x,y+.3,0,8); k.cone(.16,1.1,0xe0ac40,x,y+1.0,0,6); palaceWing(k,-5,-10,-4.8,3); palaceWing(k,-5,4.8,10,3); for(const s of [-1,1]) stoneLion(k,hX(-.9),.25,s*2.2,.9,HB.o*Math.PI/2);}},
  {id:'maju',stage:'basantapur',at:118,side:1,w:24,far:22,name:'Maju Dega',np:'माजु देग',say:'A Shiva temple on nine brick steps. The whole city comes to sit on them and watch the square go by.',make(k){ newarTemple(k,-11.2,0,3.0,{steps:9,sh:.46,step:.62,roofs:3,h:3.0,reach:1.5}); for(let i=0;i<9;i++){const st=randi(0,6); sitter(k,-11.2+4.0+(8-st)*.62-.1,.25+(st+1)*.46,rand(-6,6));}
    shikhara(k,-1.4,9.4,.62,0xf2ede2); for(let i=0;i<3;i++) visitor(k,hX(rand(-1.2,.8)),.25,-9+i*3,pick([0,Math.PI]),pick(['tourist','local','child']));}},
  {id:'kumari',stage:'basantapur',at:262,side:-1,w:17,name:'Kumari Ghar',np:'कुमारी घर',say:'The carved brick house of Kathmandu\u2019s living goddess, built in 1757.',make(k){ palaceWing(k,-3.4,-8.5,8.5,3,true); for(const s of [-1,1]) stoneLion(k,hX(-1.6),.25,s*1.7,1.15,HB.o*Math.PI/2,0xb0a894); hFront(-3.34,HB.o>0?1:-1,HB.o>0?-1:1,.3,2.9,'white',hcol(0x241812),null); hBox(-3.4,-2.9,2.9,3.25,-1.6,1.6,'cornice',hcol(0xffe0a0),true);   // only ever the building
    garland(k,[hX(-2.85),3.0,-1.5],[hX(-2.85),3.0,1.5]); for(let i=0;i<4;i++) visitor(k,hX(rand(-.6,1.2)),.25,-5+i*3.2,HB.o*-1.57,pick(['devotee','tourist','child']));}},
  {id:'shivaparvati',stage:'basantapur',at:232,side:1,w:19,name:'Shiva Parvati Temple',np:'शिव पार्वती मन्दिर',say:'Look up: Shiva and Parvati lean out of the top window to watch the square.',make(k){ const v=-8; let y=.25; for(let i=0;i<3;i++){const b=.6*(2-i); block(v-3.4-b,v+3.4+b,y,y+.5,-5.6-b,5.6+b,'bricks',BRICK_T,2); y+=.5;} tFront(v+2.6,-4.8,4.8,y,y+2.5,'nDalan',BRICK_T,4,[255,170,80]); tSide(v-2.6,v+2.6,4.8,y,y+2.5,'nTiki',BRICK_T,2.4); y+=2.5; hBox(v+2.6,v+2.75,y-.1,y+.1,-4.8,4.8,'cornice',WHITE_T); tFront(v+2.6,-4.8,4.8,y,y+2.3,'nSan',BRICK_T,3.2,[255,170,80]); tSide(v-2.6,v+2.6,4.8,y,y+2.3,'nTiki',BRICK_T,2.4);
    for(const s of [-1,1]){k.sph(.2,0xd9a77a,hX(v+2.75),y+1.45,s*.3,7); k.box(.3,.5,.36,s<0?0xc23a30:0xe8e2d4,hX(v+2.7),y+1.05,s*.3); k.sph(.22,0x1a1a1a,hX(v+2.66),y+1.56,s*.3,6,1,.7,1);}
    y+=2.3; struts(v,0,2.6,3.9,y-1.1,y-.1,5,4.8,6.1); hipRoof(v,0,3.9,.4,y-.1,y+1.7,'tiles',hcol(0xe8ddd4),WOOD_T,6.1,2.6); for(const z of [-1.8,0,1.8]) k.cone(.16,.8,0xd9a236,hX(v),y+2.1,z,6); for(const s of [-1,1]) stoneLion(k,hX(v+4.6),1.2,s*1.4,.8,HB.o*Math.PI/2); for(let i=0;i<4;i++) sitter(k,v+4.5,.75,-4.4+i*2.6);}},
  {id:'trailokya',stage:'basantapur',at:335,side:1,w:20,name:'Trailokya Mohan Temple',np:'त्रैलोक्य मोहन',say:'A Vishnu temple from 1680. His carrier, the bird-man Garuda, kneels before the door.',make(k){ newarTemple(k,-8.6,0,2.7,{steps:5,sh:.45,roofs:3,h:2.8,reach:1.4}); garudaStone(k,-1.2,0); for(let i=0;i<4;i++) sitter(k,-8.6+3.7+(4-2)*.55-.1,.25+.45*3,-3+i*2);}},
  {id:'hanuman',stage:'basantapur',at:372,side:-1,w:18,name:'Hanuman Dhoka',np:'हनुमान ढोका',say:'The old palace gate, named after the red-pasted Hanuman who has sat beside it under an umbrella since 1672.',make(k){ palaceWing(k,-4,-9,9,3); hFront(-3.95,HB.o>0?1.3:-1.3,HB.o>0?-1.3:1.3,.25,3.1,'white',GOLD,null); hFront(-3.9,HB.o>0?.8:-.8,HB.o>0?-.8:.8,.25,2.4,'white',hcol(0x3a1c10),null); const x=hX(-1.2); k.box(1.1,.9,1.1,0x8a8377,x,.7,-4.2); k.cyl(.36,1.2,0xd0321f,x,1.75,-4.2,8,0,0,0,1.2); k.sph(.28,0xd0321f,x,2.55,-4.2,7); k.cyl(.03,2.6,0xd9a236,x-.4,2.4,-4.2,4); k.cone(1.1,.5,0xc23a30,x,3.9,-4.2,9); k.sph(.1,0xd9a236,x,4.2,-4.2,5);
    for(const s of [-1,1]) stoneLion(k,hX(-2.2),.25,s*2.1,.95,HB.o*Math.PI/2,0xb8aa92); visitor(k,hX(.2),.25,-2.6,Math.PI,'devotee');}},
  {id:'palaceb',stage:'basantapur',at:480,side:-1,w:26,make(k){ palaceWing(k,-4.4,-13,13,3); palaceTower(k,-7.5,3.5,2.0,3);}},
  {id:'kastha',stage:'basantapur',at:450,side:1,w:20,needs:'kastha',name:'Kasthamandap',np:'काष्ठमण्डप',say:'A wooden hall said to be made from a single tree. Kathmandu takes its name from it. It fell in 2015 and was rebuilt by 2022.',make(k){ hUp(-13,-1,-7,7,.5,'bricks',BRICK_T); if(!k.model('kastha',{w:9.6,h:10.5,ry:HB.o*Math.PI/2},hX(-7.4),.3,0)) newarTemple(k,-7.4,0,3.4,{steps:2,roofs:3}); for(const s of [-1,1]) stoneLion(k,hX(-1.5),.25,s*2.4,.8,HB.o*Math.PI/2); for(let i=0;i<3;i++) visitor(k,hX(rand(-1,1)),.25,-6+i*5,pick([0,Math.PI]),pick(['local','devotee','tourist']));}},
  {id:'mahendreshwar',stage:'basantapur',at:555,side:1,w:20,make(k){ newarTemple(k,-9,0,2.4,{steps:4,sh:.42,roofs:2,h:2.7,gold:1,reach:1.35}); shikhara(k,-3.4,-7.6,.75,0xd8cfbf); for(const s of [-1,1]) stoneLion(k,hX(-3.0),.25,s*1.3,.8,HB.o*Math.PI/2);}},
  // ----- Patan: the palace all down one side (patanPalace, slot by slot, with its three showpieces here); the temples stand as islands down the other
  {id:'sundari',stage:'patan',at:150,side:-1,w:16,name:'Sundari Chowk',np:'सुन्दरी चोक',say:'A palace courtyard with a sunken royal bath of carved stone. Ganesh, Hanuman and Narasimha guard its door.',make(k){ palaceWing(k,-1.8,-8,8,3); palaceDoor(k,-1.8,GOLD2); for(const [z,c] of [[-2.4,0xc23a30],[2.4,0x8f887c]]){const x=hX(-.2); k.box(1.0,.8,1.0,0x8a8377,x,.65,z); k.sph(.36,c,x,1.4,z,8,1,1.25,1); k.sph(.25,c,x,2.05,z,7);}}},
  {id:'goldengate',stage:'patan',at:330,side:-1,w:18,name:'Patan Golden Gate',np:'लुँ ध्वाखा',say:'The gilded door of the Malla palace, under a golden window. Behind it is the Patan Museum.',make(k){ palaceWing(k,-1.8,-9,9,3); palaceDoor(k,-1.8,GOLD); palaceTower(k,-6.5,4.2,2.2,3); for(const s of [-1,1]) stoneLion(k,hX(.2),.25,s*1.9,.95,HB.o*Math.PI/2,0xb8aa92); hFront(-1.66,HB.o>0?.9:-.9,HB.o>0?-.9:.9,3.9,5.2,'nTiki',GOLD,[255,190,90]);}},
  {id:'degutale',stage:'patan',at:560,side:-1,w:18,name:'Degutale Temple',np:'देगुतले',say:'The tower of the kings\u2019 own goddess, rising above the palace roofs.',make(k){ palaceWing(k,-1.8,-9,9,3); palaceTower(k,-6,0,2.9,3);}},
  {id:'bhimsen',stage:'patan',at:80,side:1,w:22,name:'Bhimsen Temple',np:'भीमसेन मन्दिर',say:'The god of traders has his hall upstairs, behind a gilded front. His lion sits on the pillar outside.',make(k){ newarTemple(k,-8.6,0,2.5,{steps:3,sh:.45,roofs:3,h:3.2,gold:1,reach:1.5,wz:4.2}); k.cyl(.2,5.2,0x8f887c,hX(-1.0),2.9,0,9); k.cyl(.4,.2,0xa9a195,hX(-1.0),5.5,0,9); stoneLion(k,hX(-1.0),5.3,0,.75,HB.o*Math.PI/2,0xd9a236); for(let i=0;i<3;i++) visitor(k,hX(rand(-2,.6)),.25,-6+i*5,pick([0,Math.PI]),'local');}},
  {id:'vishwanath',stage:'patan',at:168,side:1,w:20,name:'Vishwanath Temple',np:'विश्वनाथ मन्दिर',say:'Shiva\u2019s temple from 1627, with two stone elephants at the door.',make(k){ newarTemple(k,-8.4,0,2.5,{steps:3,sh:.45,roofs:2,h:3.1,reach:1.45}); for(const s of [-1,1]) stoneElephant(k,hX(-2.9),.25,s*1.9,1.05,HB.o*Math.PI/2); bicycle(k,hX(1.1),.25,-6.5,0x1e4fd8);}},
  {id:'krishna',stage:'patan',at:258,side:1,w:23,name:'Krishna Mandir',np:'कृष्ण मन्दिर',say:'Finished in 1637, all in carved stone, with 21 gilded pinnacles and the Mahabharata running round its walls.',make(k){ krishnaMandir(k,-8.6,0); garudaPillar(k,-1.0,3.6,5.6); for(let i=0;i<5;i++) sitter(k,-8.6+4.9,.67,-3.6+i*1.7);}},
  {id:'kingpillar',stage:'patan',at:345,side:1,w:20,name:'King Yoganarendra\u2019s Pillar',np:'राजा योगनरेन्द्र मल्ल',say:'The king kneels under a cobra with a little bird on its head. As long as the bird stays, they say, he may still come home.',make(k){ newarTemple(k,-8.2,-1,2.2,{steps:3,sh:.42,roofs:2,h:2.7,reach:1.35}); garudaPillar(k,-.8,4.4,7.0,true); shikhara(k,-4.4,7.6,.8,0xb8af9f);}},
  {id:'harishankar',stage:'patan',at:430,side:1,w:20,name:'Hari Shankar Temple',np:'हरिशङ्कर मन्दिर',say:'Half Vishnu, half Shiva, under three roofs. Children ride the stone elephants when nobody is looking.',make(k){ newarTemple(k,-8.6,0,2.7,{steps:3,sh:.45,roofs:3,h:3.0,reach:1.5}); for(const s of [-1,1]) stoneElephant(k,hX(-3.0),.25,s*1.9,.95,HB.o*Math.PI/2); balloons(k,.6,6.6);}},
  {id:'talejubell',stage:'patan',at:505,side:1,w:14,name:'Taleju Bell',np:'तलेजु घण्टी',say:'Anyone who had been wronged could ring it, and the king had to listen.',make(k){ const v=-4.5, x=hX(v); let y=.25; for(let i=0;i<3;i++){const b=2.3-i*.35; block(v-b,v+b,y,y+.42,-b,b,'concrete',STONE,2.4); y+=.42;} for(const s of [-1,1]) k.box(.4,3.6,.4,0xa9a195,x,y+1.8,s*1.35); hBox(v-.35,v+.35,y+3.4,y+3.8,-1.7,1.7,'concrete',STONE,true); hipRoof(v,0,1.6,.2,y+3.8,y+4.9,'tiles',hcol(0xe8ddd4),WOOD_T,2.3,.9);
    if(!k.model('bell',{h:1.9},x,y+1.5,0)) k.cyl(.6,1.4,0xa8761e,x,y+2.4,0,10,0,0,0,1.4); visitor(k,hX(.4),.25,-3,0,'tourist'); sitter(k,v+2.2,.67,1.2);}},
  {id:'chyasin',stage:'patan',at:590,side:1,w:20,name:'Chyasin Dewal',np:'च्यासीं देवल',say:'Eight sides, all stone: another house for Krishna, built in 1723.',make(k){ chyasinDewal(k,-8.2,0); for(let i=0;i<5;i++) sitter(k,-8.2+4.0,.61,-2.6+i*1.2); balloons(k,1.0,-7.5);}},
  {id:'patanend',stage:'patan',at:690,side:1,w:20,make(k){ newarTemple(k,-9,0,2.3,{steps:4,sh:.42,roofs:2,h:2.6,gold:2,reach:1.3}); shikhara(k,-4,-7.4,.85,0xe8e2d4);}},
  // ----- Kalanki: the footbridge over the Ring Road, and the little shrine the crossroads is named after
  {id:'kalankibridge',stage:'kalanki',at:170,side:0,w:5,name:'Ring Road Footbridge',np:'आकाशे पुल',say:'An \u201caakashe pul\u201d, up and over the Ring Road. Everyone coming to Kathmandu from the west passes through Kalanki.',make(k){footbridge(k);}},
  {id:'kalankimai',stage:'kalanki',at:330,side:-1,w:15,name:'Kalanki Mai',np:'कलंकी माई',say:'A small shrine under a pipal tree, with the goddess some eight feet below the road. People pray to her before they leave to work abroad.',make(k){ pipal(k,-2.7,-1.5,1.15); backRow(k,8.5,-7.5,7.5,{kind:'cement',P:PAINT.dusty}); hUp(-9,0,-7.5,7.5,.26,'concrete',hcol(0xa89878)); newarTemple(k,-1.5,4.4,.8,{steps:1,sh:.25,roofs:1,h:1.7,gold:1,reach:.7}); for(let z=-6.8;z<7;z+=.8) if(z<3||z>5.4) k.box(.05,.9,.05,0xb8322a,hX(.5),.7,z); garland(k,[hX(-.5),1.9,3.6],[hX(-.5),1.9,5.2],8,.15); for(const z of [-2.8,-1.5,-.2]) sitter(k,-.5+(z+1.5)**2*-.22,.85,z); chiyaBench(k,1.2,-6.4);}},
  {id:'kalankibridge2',stage:'kalanki',at:560,side:0,w:5,make(k){footbridge(k);}},
  // ----- Swayambhu (most of it is in 06g-home.js): stone beasts in pairs on the way; the great gilded vajra at the top
  ...[530,620,710,800].flatMap((at,i)=>[-1,1].map(side=>Object.assign({id:'beast'+i+side,stage:'swayambhu',at,side,w:3,keep:true,make(k){const x=hX(1.35); if(i%2) stoneElephant(k,x,.25,0,.85); else stoneLion(k,x,.25,0,1.15); garland(k,[x-.3,1.5,.5],[x+.3,1.5,.5],6,.12);}},i===1&&side>0?{name:'The Stone Animals',np:'ढुङ्गाका वाहन',say:'Lions, elephants, horses, peacocks and Garudas in pairs: the mounts the five Buddhas ride.',keep:true}:null))),
  {id:'vajra',stage:'swayambhu',at:938,side:-1,w:9,name:'The Great Vajra',np:'वज्र',say:'A gilded thunderbolt as long as a person, set at the top of the steps by King Pratap Malla.',make(k){ const v=-1.5, x=hX(v); k.cyl(2.2,.5,0xa9a195,x,.5,0,14); k.cyl(1.7,1.1,0x8a8377,x,1.3,0,12); k.cyl(1.85,.16,0xd9a236,x,1.9,0,12); for(const s of [-1,1]) stoneLion(k,hX(v+1.9),.25,s*2.3,.8,HB.o*Math.PI/2); k.sph(.34,0xe0ac40,x,2.75,0,8); for(const s of [-1,1]){k.sph(.3,0xd9a236,x,2.75,s*.52,7,1,1,.8); for(let i=0;i<4;i++){const a=i*1.57+.78; k.sph(.16,0xd9a236,x+Math.cos(a)*.34,2.75+Math.sin(a)*.34,s*1.15,5,.8,.8,3.4);} k.cone(.16,.7,0xe0ac40,x,2.75,s*1.95,6,s*Math.PI/2,0,0);}
    hillBank(k,-4.2,-4.5,4.5); visitor(k,hX(1.2),.25,2.6,HB.o*-1.57,'devotee'); visitor(k,hX(1.3),.25,-2.4,HB.o*-1.57,'monk');}},
  {id:'swayambhustupa',stage:'swayambhu',at:962,side:0,w:1,name:'Swayambhu Stupa',np:'स्वयम्भू महाचैत्य',say:'The all-seeing eyes over the valley. The old story says the valley was a lake and this hill a lotus on it.'},
  // ----- Raniban: drawn slot by slot (06-track.js)
  {id:'tindhara',stage:'raniban',at:920,side:0,w:1,name:'Tin Dhara',np:'तीन धारा',say:'Three stone spouts at the edge of the Nagarjun forest. People still queue here with jerry cans.'},
  // ----- Pashupati: the row of small Shiva shrines above the river on the east bank
  {id:'shivalaya',stage:'pashupati',at:215,side:1,w:31,name:'Pandra Shivalaya',np:'पन्ध्र शिवालय',say:'Fifteen small shrines in a row on the east bank, each holding a Shiva lingam.',make(k,L,gk){ shivalaya(k,gk);}},
  {id:'pashupatinath',stage:'pashupati',at:330,side:0,w:1,name:'Pashupatinath Temple',np:'पशुपतिनाथ मन्दिर',say:'Two gilded roofs and silver doors on the far bank: the most sacred Shiva temple in Nepal. The evening aarti is sung from this side.'},
  // ----- New Road and Sundhara: the gate, the Juddha statue, the newspaper readers' pipal, the sunken golden spouts, and the stump of the old tower
  {id:'newroadgate',stage:'dharahara',at:70,side:0,w:5,name:'New Road Gate',np:'नयाँ सडक गेट',say:'New Road was cut straight through the old town after the 1934 earthquake. This is its front door.',make(k){newRoadGate(k);}},
  {id:'juddha',stage:'dharahara',at:150,side:-1,w:15,name:'Juddha Statue',np:'जुद्ध सालिक',say:'\u201cMeet me at the Salik.\u201d The Rana prime minister who rebuilt the street still directs its traffic.',make(k){ backRow(k,7.5,-7.5,7.5,{kind:'rana',P:PAINT.rana}); hUp(-8,0,-7.5,7.5,.26,'concrete',hcol(0xc0b6a4)); const x=hX(-2.4); k.cyl(2.9,.4,0xa9a195,x,.45,0,16); k.cyl(2.7,.2,0x5c7f3c,x,.7,0,16); block(-3.5,-1.3,.5,3.4,-1.1,1.1,'white',PLASTER_T,9,'white',PLASTER_T); hBox(-3.7,-1.1,3.2,3.5,-1.3,1.3,'white',PLASTER_T,true,true);
    const B=0x4a4234; k.box(.34,1.1,.5,B,x,4.95,0); k.sph(.2,B,x,5.7,0,7); k.box(.26,1.0,.2,B,x,4.0,-.14); k.box(.26,1.0,.2,B,x,4.0,.14); k.cyl(.06,.9,B,x+HB.o*.2,4.85,.36,5,.3,0,0); k.cone(.16,.4,0xe8e2d4,x,6.0,0,6); for(let i=0;i<18;i++){const a=i/18*6.28; k.box(.05,.9,.05,0x2a3a34,x+Math.cos(a)*2.95,.7,Math.sin(a)*2.95);}}},
  {id:'pipalbot',stage:'dharahara',at:250,side:1,w:15,name:'Pipal Bot',np:'पीपलबोट',say:'The tree where New Road reads its morning papers, argues about politics and gets its shoes shined.',make(k){ backRow(k,8,-7.5,7.5,{kind:'rana',P:PAINT.rana}); hUp(-8.5,0,-7.5,7.5,.26,'concrete',hcol(0xc0b6a4)); pipal(k,-2.6,0,1.1); for(let i=0;i<5;i++){const a=-1.2+i*.6; sitter(k,-2.6+2.2*Math.cos(a),.85,Math.sin(a)*2.2,{topi:i%2===0}); if(i%2) k.box(.02,.34,.5,0xe8e4d8,hX(-2.6+2.2*Math.cos(a)+.55),1.35,Math.sin(a)*2.2);} for(let i=0;i<3;i++) k.box(.5,.02,.36,0xe8e4d8,hX(1.1),.62,-5+i*.5); k.box(.7,.35,1.7,0x6b4220,hX(1.1),.42,-4.5); person(k,hX(.4),.25,-4.4,pick(CLOTH),{topi:true,ry:HB.o*-1.57}); shoeShine(k,.6,4.6);}},
  {id:'sundhara',stage:'dharahara',at:350,side:1,w:17,name:'Sundhara',np:'सुनधारा',say:'\u201cThe golden spout\u201d: gilded taps in a sunken court at the foot of Dharahara, from the 1820s.',make(k){ const v=-4.1, D=hcol(0x8a7a68); backRow(k,11,-8.5,8.5,{kind:'cement',P:PAINT.city}); hUp(-12,0,-8.5,8.5,.26,'concrete',hcol(0xb0a692)); for(let i=0;i<3;i++){const b=4.2-i*.8; hUp(v-b,v+b,-b,b,.27+i*.004,'concrete',hcol([0x9a8f7e,0x7a7063,0x544c42][i]));} tFront(v-2.3,-2.4,2.4,-.2,1.5,'bricks',D,2); hBox(v-2.4,v-2.2,1.4,1.7,-2.6,2.6,'concrete',STONE); for(const z of [-1.4,0,1.4]){k.cone(.2,.9,0xd9a236,hX(v-1.85),.95,z,7,0,0,HB.o*-1.35); k.sph(.17,0xe0ac40,hX(v-2.2),1.0,z,6);}
    for(let z=-4.6;z<4.7;z+=.75) k.box(.06,.8,.06,0x5a5a5a,hX(v+4.4),.65,z); k.box(.07,.07,9.4,0x5a5a5a,hX(v+4.4),1.05,0); person(k,hX(v-.6),.25,.9,pick(CLOTH),{woman:true}); for(const z of [-6.5,6.5]) tree(k,hX(-2.4),.2,z,rand(1.6,2.0));}},
  {id:'oldtower',stage:'dharahara',at:440,side:-1,w:18,name:'The Old Dharahara',np:'पुरानो धरहरा',say:'What the 2015 earthquake left of the old white tower, kept as a memorial beside the new one.',make(k){ hUp(-16,0,-9,9,.26,'concrete',hcol(0xb0a692)); const x=hX(-3.8); k.cyl(3.6,.6,0xa9a195,x,.55,0,14); k.cyl(2.5,7.2,0xe6dfd0,x,4.4,0,14,0,0,0,1.14); for(let i=0;i<11;i++){const a=i/11*6.28, h=rand(.5,2.6); k.box(.95,h,.5,i%3?0xb07860:0xe6dfd0,x+Math.cos(a)*2.2,8+h/2,Math.sin(a)*2.2,0,-a+1.57,0);} k.box(.1,2.2,1.1,0x3a3028,x+HB.o*2.75,1.9,0);
    for(let i=0;i<14;i++){const a=i/14*6.28; k.box(.06,1.0,.06,0x3a3a3a,x+Math.cos(a)*4.3,.75,Math.sin(a)*4.3);} for(let i=0;i<5;i++) tree(k,hX(-9.5-rand(0,3)),.2,-8+i*4,rand(1.8,2.6)); for(let i=0;i<3;i++) visitor(k,hX(rand(.8,1.8)),.25,-4+i*3.6,HB.o*-1.57,pick(['local','child','tourist']));}},
  {id:'dharahara',stage:'dharahara',at:520,side:0,w:1,name:'Dharahara',np:'धरहरा',say:'The white tower of Kathmandu fell in the 2015 earthquake. Since 2024 you can climb the new one and see the whole valley.'},
  // ----- Samakhusi: the neighbourhood futsal court under its lights, and a shrine beneath a tree
  {id:'futsal',stage:'samakhusi',at:250,side:-1,w:24,name:'Samakhusi Futsal',np:'फुटसल',say:'Every neighbourhood has one: book the 7 p.m. slot, lose 9\u20138, go for momos.',make(k,L,gk){ backRow(k,15.5,-12,12,{kind:'cement',P:PAINT.city}); hUp(-15,-.6,-12,12,.27,'white',hcol(0x3d8046)); for(const z of [0,10.6,-10.6]) hUp(-14.6,-1.0,z-.05,z+.05,.285,'white',WHITE_T); for(const v of [-14.6,-1.0]) hUp(v-.05,v+.05,-10.6,10.6,.285,'white',WHITE_T); for(let i=0;i<9;i++) k.cyl(.05,5.6,0x2f5a3a,hX(-.6),3,-12+i*3,5); for(let y=.6;y<5.6;y+=.6) k.box(.015,.02,24,0x4f8a62,hX(-.6),y,0); for(let z=-11.5;z<12;z+=.6) k.box(.012,5.4,.02,0x4f8a62,hX(-.6),3,z);
    for(const z of [-10,10]){k.cyl(.09,8.5,0x9aa0a4,hX(-1.0),4.3,z,6); gk.box(.3,.5,1.3,0xfff8e0,hX(-1.2),8.5,z);} for(const [v,z,c] of [[-4,2,0xc23a30],[-6,-3,0x2f5f9a],[-9,4,0xc23a30],[-11,-1,0x2f5f9a],[-5,-7,0xc23a30]]) person(k,hX(v),.27,z,c,{bottom:0x1c1c1c,ry:rand(0,6),mask:false}); k.sph(.13,0xf4f4f4,hX(-5.2),.4,-1,7); bikes(k,-12,-7.5,4);}},
  {id:'chautari',stage:'samakhusi',at:470,side:1,w:13,name:'Tole Chautari',np:'टोल चौतारी',say:'A pipal tree, a small shrine and somewhere to sit. Every tole needs one.',make(k,L,gk){ backRow(k,7.6,-6.5,6.5,{kind:'cement',P:PAINT.city}); hUp(-8,0,-6.5,6.5,.26,'concrete',hcol(0x9a9286)); pipal(k,-2.4,-1,.95); newarTemple(k,-1.1,4.2,.7,{steps:1,sh:.22,roofs:1,h:1.5,gold:1,reach:.6}); for(let i=0;i<7;i++) gk.sph(.045,0xffb020,hX(.1),.6,3.7+i*.17,4); for(const z of [-1.8,-.2]) sitter(k,-.4,.85,z); motorbike(k,hX(1.3),.25,-4.8,0x8a1c1c,1.1);}},
  // ----- Boudha: the painted gate of a gumba among the houses round the kora
  {id:'boudhastupa',stage:'boudha',at:110,side:0,w:1,name:'Boudhanath Stupa',np:'बौद्धनाथ स्तूप',say:'One of the largest stupas in the world. Walk round it clockwise, as everyone here does, and turn the wheels as you go.'},
  {id:'gumba',stage:'boudha',at:300,side:-1,w:13,name:'Boudha Gumba',np:'गुम्बा',say:'One of the monasteries round the stupa: two deer and the wheel of dharma on the roof.',make(k){ gumba(k);}},
  // ----- Thamel by night: the long white wall and pavilion of the garden a Rana prince dreamed up
  {id:'garden',stage:'thamel',at:330,side:1,w:28,name:'Garden of Dreams',np:'स्वप्न बगैंचा',say:'A Rana prince\u2019s garden from 1920, hidden behind a long white wall at the edge of Thamel.',make(k,L,gk){ hUp(-18,0,-14,14,.25,'white',hcol(0x46663a)); const W=PLASTER_T; for(const [a,b] of [[-14,-3.4],[3.4,14]]){tFront(0,a,b,.25,3.4,'rArcade',W,2.4,null); tSide(-.2,.2,b,.25,3.4,'white',W,3); hBox(-.2,.22,3.3,3.62,a,b,'white',W,true,true);} for(const z of [-3.4,3.4]) for(let i=0;i<5;i++) k.box(.05,2.2,.05,0x23282a,hX(-.3-i*.28),1.4,z*.96); for(let z=-13.8;z<14;z+=3.45){if(Math.abs(z)<3) continue; k.box(.5,3.9,.5,0xf6f1e6,hX(.05),2.1,z); gk.sph(.2,0xffd890,hX(.05),4.3,z,7);} for(let i=0;i<11;i++) tree(k,hX(-3-rand(0,9)),.2,-13+i*2.6,rand(1.4,2.1));
    const v=-8.5; if(MODELS.pavilion){const y=.95; block(v-3,v+3.4,.25,y,-6.6,6.6,'concrete',W,2.4,'concrete',W); k.model('pavilion',{w:12.4},hX(v),y,0,HB.o*Math.PI/2); for(const z of [-4.4,4.4]) gk.sph(.16,0xffd890,hX(v+3.2),1.5,z,6); hUp(-5.2,-3.4,-4,4,.265,'white',hcol(0x4a6a68)); pool(-5.2,-3.4,-4,4,.285,0x5f9aa8,{soft:.35}); for(const z of [-4.2,4.2]) k.box(1.9,.3,.22,0xf3eee2,hX(-4.3),.36,z);}
    else{block(v-2.4,v+2.4,.25,1.0,-3.2,3.2,'concrete',W,2.4); for(const z of [-2.6,-1,1,2.6]) k.cyl(.2,4.0,0xf7f3ea,hX(v+2),3.0,z,8); tFront(v+1.2,-2.8,2.8,1.0,5.0,'rArch',W,5,[255,176,90]); hBox(v-2.4,v+2.5,5.0,5.6,-3.1,3.1,'white',W,true); k.add(gHemi,0xeae4d4,hX(v),5.6,0,1.9,1.5,1.9); k.cone(.16,.7,0xd9a236,hX(v),7.4,0,6);}}},
];

/* ----- the bigger pieces, used above ----- */
/** A chaitya: the little votive stupa of every old courtyard, in stone or whitewash, with powder and marigolds from the morning. */
function chaitya(k,x,y,z,s=1,c=0xe6e0d2){k.shade(x,y,z,2.5*s); const g=0xd9a236; k.box(1.5*s,.22*s,1.5*s,0x8a8377,x,y+.11*s,z); k.box(1.24*s,.3*s,1.24*s,c,x,y+.37*s,z); k.box(1.0*s,.3*s,1.0*s,c,x,y+.67*s,z); for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) k.box((dx?.1:.3)*s,.24*s,(dz?.1:.3)*s,0x4a4138,x+dx*.49*s,y+.66*s,z+dz*.49*s);
  k.add(gHemi,c,x,y+.82*s,z,.5*s,.5*s,.5*s); k.box(.26*s,.2*s,.26*s,g,x,y+1.4*s,z); for(let i=0;i<4;i++) k.cyl((.14-i*.025)*s,.08*s,g,x,y+(1.54+i*.085)*s,z,7); k.cone(.07*s,.2*s,g,x,y+1.95*s,z,6); for(let i=0;i<6;i++) k.sph(.05*s,i%2?0xd8401f:0xf08c1a,x-.45*s+i*.18*s,y+.55*s,z+.6*s,4);}
/** Grass climbing away from a wall: a slope in two bends, from v metres out, with bushes. */
const hSlope=(v0,y0,v1,y1,za,zb,cell,col)=>{const L=Math.hypot(v0-v1,y1-y0), n=Math.max(za,zb), f=Math.min(za,zb), zl=HB.o>0?n:f, zr=HB.o>0?f:n; hq(hX(v0),y0,zl,hX(v0),y0,zr,hX(v1),y1,zr,hX(v1),y1,zl,HB.o*(y1-y0)/L,(v0-v1)/L,0,cell,col,null);};
function hillBank(k,v,z0,z1,y=1.5){const m=Math.max(1,Math.round((z1-z0)/4)); for(let i=0;i<m;i++){const a=lerp(z0,z1,i/m), b=lerp(z0,z1,(i+1)/m); hSlope(v,y,v-3.2,y+1.9,a,b,'concrete',hcol(i%2?0x7f9a52:0x748f4a)); hSlope(v-3.2,y+1.9,v-9,y+3.4,a,b,'concrete',hcol(0x6a8544));}
  tFront(v-.03,z0,z1,.2,y+.02,'bricks',hcol(0xb4ada0),2); const o=HB.o, E=hcol(0x6f6a48);   // the wall that holds it, and the cut earth on the side you run towards
  for(const [a,b,ya,yb] of [[v,v-3.2,y,y+1.9],[v-3.2,v-9,y+1.9,y+3.4]]){const xa=hX(a), xb=hX(b); if(xb<xa) hq(xb,.2,z1,xa,.2,z1,xa,ya,z1,xb,yb,z1,0,0,1,'concrete',E,null,0,1,0,1); else hq(xa,.2,z1,xb,.2,z1,xb,yb,z1,xa,ya,z1,0,0,1,'concrete',E,null,0,1,0,1);}
  for(let i=0;i<m*2;i++) k.leaf(rand(.35,.7),LEAFY[randi(0,3)],hX(v-rand(.5,3)),y+rand(.5,1.5),rand(z0+.5,z1-.5),5,1.2,.7,1.1);}
/** A length of Malla palace: brick, carved windows, three low floors and a great tiled eave. */
function palaceWing(k,v,z0,z1,fl=3,white=false){
  const W=z1-z0, o=HB.o, n=Math.max(1,Math.round(W/4)), gh=3.0, fh=2.6, t=BRICK_T; block(v,v+.7,.25,.75,z0,z1,'bricks',BRICK_T,2);
  for(let f=0;f<fl;f++){const y0=f?gh+(f-1)*fh:.25, y1=gh+f*fh; for(let i=0;i<n;i++){const a=z0+W*i/n, b=z0+W*(i+1)/n, c=f===0?'nDalan':f===fl-1?(i%2===(n>2?1:0)?'nSan':'nTiki'):'nPair'; if(WIDE[c]) tFront(v,a,b,y0,y1,c,t,9,litOr(.5)); else tFront(v,a,b,y0,y1,c,t,2.2,litOr(.5));} tSide(v-6,v,z1,y0,y1,f?'nPair':'nBrick',t,2.2); hBox(v,v+.14,y1-.12,y1+.1,z0,z1,'cornice',WHITE_T,true); if(white&&f) hBox(v,v+.06,y0+.1,y0+.34,z0,z1,'white',PLASTER_T);}
  const H=gh+(fl-1)*fh, e=v+1.7, m=Math.max(2,Math.round(W/2.4)); for(let i=0;i<m;i++){const a=o>0?lerp(z1,z0,i/m):lerp(z0,z1,i/m), b=o>0?lerp(z1,z0,(i+1)/m):lerp(z0,z1,(i+1)/m); hq(hX(e),H-.3,a,hX(e),H-.3,b,hX(v-3),H+2.0,b,hX(v-3),H+2.0,a,o*.44,.9,0,'tiles',hcol(0xe8ddd4),null);}
  hDown(v,e,z0,z1,H-.32,'white',DARK_T); tFront(e,z0,z1,H-.42,H-.22,'cornice',WHITE_T,2.4); {const a=hX(v), b=hX(v-6), l=Math.min(a,b), r=Math.max(a,b); hq(l,H-.3,z1,r,H-.3,z1,hX(v-3),H+1.9,z1,hX(v-3),H+1.9,z1,0,0,1,'nBrick',t,null,0,1,.3,1);}
  const s=Math.max(2,Math.round(W/1.9)); for(let i=0;i<=s;i++){const z=lerp(z1-.1,z0+.1,i/s), x0=hX(v+.02), x1=hX(e-.25), l=x0<x1; hq(l?x0:x1,(l?H-1.5:H-.42)-.09,z+.05,l?x1:x0,(l?H-.42:H-1.5)-.09,z+.05,l?x1:x0,(l?H-.42:H-1.5)+.09,z+.05,l?x0:x1,(l?H-1.5:H-.42)+.09,z+.05,0,0,1,'white',WOOD_T,null);}
}
/** A palace door: a gilded frame, lions left to the caller, under a carved half-round torana. */
function palaceDoor(k,v,g){const o=HB.o, s=o>0?1:-1; hFront(v+.06,s*1.35,-s*1.35,.75,3.5,'white',g,null); hFront(v+.1,s*.75,-s*.75,.75,2.8,'white',hcol(0x2a1610),null); hBox(v,v+.35,3.4,3.65,-1.7,1.7,'cornice',hcol(0xffe0a0),true); k.cyl(1.0,.12,0xd9a236,hX(v+.14),2.9,0,12,0,0,Math.PI/2); block(v+.7,v+1.3,.25,.5,-1.6,1.6,'concrete',STONE,3);}
/** A temple tower rising over the palace roofs: a brick shaft with two or three shrinking roofs. */
function palaceTower(k,v,z,w,n){let W=w, y=6.5; const up=y+5.2; tFront(v+W,z-W,z+W,y,up,'nPair',BRICK_T,2.4,[255,170,80]); tSide(v-W,v+W,z+W,y,up,'nPair',BRICK_T,2.4); y=up;
  for(let i=0;i<n;i++){const last=i===n-1, e=W+1.15, nw=last?.15:W*.66, rise=last?1.5+W*.4:1.15; struts(v,z,W,e,y-.95,y-.12,3); hipRoof(v,z,e,nw,y-.12,y-.12+rise,'tiles',hcol(0xe8ddd4)); y+=rise*.8; if(!last){tFront(v+nw,z-nw,z+nw,y,y+1.5,'nTiki',BRICK_T,9,[255,170,80]); tSide(v-nw,v+nw,z+nw,y,y+1.5,'nTiki',BRICK_T,9); y+=1.5;} W=nw;}
  k.cyl(.18,.3,0xd9a236,hX(v),y+.25,z,8); k.cone(.14,.9,0xe0ac40,hX(v),y+.8,z,6);}
/** Akash Bhairav's house at Indra Chowk: painted tiles, a gilded balcony, and four metal lions rearing over the street. */
function akashBhairav(k,gk){const v=-.15, W=5.6, t=hcol(0x7fa6c0); hUp(-2,0,-6,6,.26,'concrete',hcol(0x9a8474)); tFront(v,-W,W,.25,3.2,'nDalan',BRICK_T,5.6,[255,180,90]); tFront(v,-W,W,3.2,6.0,'nTiki',t,2.3,[255,190,100]); tFront(v,-W,W,6.0,8.5,'nSan',BRICK_T,5.6,[255,180,90]); for(let f=0;f<3;f++) tSide(v-6,v,W,f?.4+f*2.8:.25,f===2?8.5:3.2+f*2.8,'nPair',BRICK_T,2.2);
  for(const y of [3.15,5.95]) hBox(v,v+.35,y-.12,y+.14,-W,W,'cornice',hcol(0xffdf9a),true); hBox(v,v+.95,3.2,3.36,-W,W,'white',GOLD2,true); tFront(v+.95,-W,W,3.36,4.1,'baluster',GOLD,2.2);
  for(const z of [-4.2,-1.5,1.5,4.2]){const x=hX(v+.95); k.sph(.3,0xb8862b,x,3.9,z,7,1.5,1,.85); k.sph(.26,0xc8962f,x+HB.o*.34,4.45,z,7); k.cone(.14,.3,0xd9a236,x+HB.o*.36,4.8,z,5); for(const d of [-.14,.14]) k.box(.5,.12,.1,0xb8862b,x+HB.o*.5,4.0,z+d,0,0,HB.o*.5);}
  const e=v+1.5; struts(v-3,0,3,4.5,7.2,8.35,6,W,W+.4); hipRoof(v-3,0,4.5,.3,8.35,10.4,'tiles',hcol(0xe8ddd4),WOOD_T,W+.5,2.6); for(const z of [-2,0,2]) k.cone(.14,.8,0xd9a236,hX(v-3),10.7,z,6); for(let i=0;i<9;i++) gk.sph(.05,0xffb020,hX(v+.9),3.5,-2+i*.5,4);
  const cols=[0xc8202a,0x1e6b3a,0xe3bd3a,0x2f5f9a,0xe8e2d4,0x8a1a4a,0xd9742a]; for(let j=0;j<2;j++){const z=j?3.4:-3.4; k.box(.06,1.5,2.2,0x5a3a1a,hX(v+.16),1.6,z); for(let i=0;i<13;i++) k.box(.05,rand(.8,1.25),.09,cols[i%7],hX(v+.24),1.65,z-1+i*.165); sitter(k,v+.9,.62,z,{woman:true});}}   // pote: strings of glass beads by the armful
/** Pashupati's fifteen Shivalaya: a row of small white domed shrines, each with its door open on a black stone lingam. */
function shivalaya(k,gk){const o=HB.o, w=hcol(0xf1ede4); hUp(-5.2,0,-15.5,15.5,.26,'concrete',STONE); block(-8,-5.0,.25,1.5,-15.5,15.5,'concrete',STONE,3); block(-12,-8,.25,2.9,-15.5,15.5,'concrete',STONE2,3); for(let i=0;i<11;i++) tree(k,hX(-9-rand(0,3)),2.9,-15+i*3,rand(1.4,2.1));
  for(let i=0;i<9;i++){const z=-14+i*3.5, v=-2.2, x=hX(v); block(v-1.15,v+1.15,.25,.6,z-1.15,z+1.15,'concrete',STONE,3); block(v-.9,v+.9,.6,2.5,z-.9,z+.9,'white',w,3,'white',w); hBox(v-1,v+1,2.4,2.58,z-1,z+1,'white',w,true,true); hFront(v+.92,z+(o>0?.45:-.45),z-(o>0?.45:-.45),.62,2.05,'white',hcol(0x2a241e),null); hSide(v-.45,v+.45,z+.92,.62,2.05,'white',hcol(0x3a332c),null);
    k.add(gHemi,0xf4f0e7,x,2.55,z,.86,.75,.86); k.cyl(.2,.3,0xf4f0e7,x,3.35,z,7); k.cone(.14,.5,0xd9a236,x,3.75,z,6); k.cyl(.14,.4,0x1c1c1e,hX(v+.8),.85,z,7); k.sph(.14,0x1c1c1e,hX(v+.8),1.05,z,7); if(i%2) gk.sph(.05,0xffb020,hX(v+1.05),.68,z+.4,5,1,1.7,1);}
  nandiStone(k,.9,-1.5); for(const z of [-9,4.5,10]) visitor(k,hX(rand(.2,1.4)),.25,z,o*-1.57,pick(['devotee','local']));}
/** Nandi, Shiva's bull, in black stone, kneeling towards the shrine. */
function nandiStone(k,v,z){const x=hX(v), o=HB.o, c=0x3a3836; k.box(1.5,.35,.9,0x8a8377,x,.42,z); k.sph(.36,c,x,.95,z,8,1.5,.95,.95); k.sph(.22,c,x-o*.62,1.25,z,7,1,1.1,.9); k.sph(.2,c,x-o*.1,1.3,z,6); for(const s of [-1,1]) k.cone(.05,.2,0xd9a236,x-o*.66,1.5,z+s*.13,5); k.sph(.06,0xd0321f,x-o*.8,1.35,z,4);}
/** The painted eyes of a stupa, on the side that faces you, with the curl between them that is the figure one. */
function buddhaEyes(k,x,y,z,s=1){for(const d of [-1,1]){k.box(.36*s,.15*s,.02,0xf4f0e6,x+d*.25*s,y,z); k.box(.14*s,.13*s,.03,0x1d3f8a,x+d*.25*s,y,z); k.box(.4*s,.04*s,.03,0x1a1a1a,x+d*.25*s,y+.1*s,z,0,0,d*-.12);} k.box(.07*s,.2*s,.03,0xb8322a,x,y-.2*s,z);}
function krishnaMandir(k,v,z){   // three stepped floors of open arcades and little domed pavilions round a tower
  const x=hX(v), c=0xa7a092, C=hcol(c), D=hcol(0x3a342c); let y=.25; for(let i=0;i<3;i++){const b=5.0-i*.5; block(v-b,v+b,y,y+.42,z-b,z+b,'concrete',STONE,2.4); y+=.42;}
  const gold=(px,py,pz,s)=>{k.cone(.1*s,.5*s,0xe0ac40,px,py+.25*s,pz,5);}, kiosk=(px,py,pz,s)=>{k.box(.62*s,.7*s,.62*s,c,px,py+.35*s,pz); k.cone(.5*s,.75*s,c,px,py+1.05*s,pz,6); gold(px,py+1.35*s,pz,s);};
  for(const [w,h,n] of [[3.2,2.6,7],[2.2,2.0,5]]){block(v-w+.5,v+w-.5,y,y+h,z-w+.5,z+w-.5,'white',D,9,'white',C); for(let i=0;i<n;i++){const t=-w+.2+(2*w-.4)*i/(n-1); k.cyl(.13,h-.3,c,hX(v+w-.2),y+h/2-.15,z+t,6); k.cyl(.13,h-.3,c,x+t,y+h/2-.15,z+w-.2,6);} hBox(v-w,v+w,y+h-.4,y+h,z-w,z+w,'concrete',C,true,true); y+=h;
    for(const t of [-1,0,1]){kiosk(hX(v+w-.5),y,z+t*(w-.5),.95); if(t<1) kiosk(x+t*(w-.5),y,z+w-.5,.95);}}
  block(v-1.2,v+1.2,y,y+1.3,z-1.2,z+1.2,'white',C,9,'white',C); hFront(v+1.22,HB.o>0?z+.4:z-.4,HB.o>0?z-.4:z+.4,y,y+.95,'white',D,null); hSide(v-.4,v+.4,z+1.22,y,y+.95,'white',D,null); y+=1.3;
  for(let i=0;i<5;i++){const a=1.25*Math.cos(i*.28), h=.78; k.cyl(a*1.1,h,c,x,y+h/2,z,8,0,Math.PI/8,0,1.14); y+=h;} k.cyl(.3,.16,0xd9a236,x,y,z,8); k.sph(.2,0xe0ac40,x,y+.26,z,7); k.cone(.1,.7,0xe0ac40,x,y+.7,z,6);
}
/** Chyasin Dewal: the octagonal stone Krishna temple. */
function chyasinDewal(k,v,z){const x=hX(v), c=0xa39b8d; let y=.25; for(let i=0;i<3;i++){k.cyl(4.3-i*.5,.36,i%2?0x8a8377:0xa9a195,x,y+.18,z,8,0,Math.PI/8,0); y+=.36;} k.cyl(1.9,2.3,0x3a342c,x,y+1.15,z,8,0,Math.PI/8,0); for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8; k.cyl(.17,2.2,c,x+Math.cos(a)*2.6,y+1.1,z+Math.sin(a)*2.6,6);} k.cyl(3.0,.35,c,x,y+2.4,z,8,0,Math.PI/8,0); y+=2.6;
  for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8; k.box(.5,.6,.5,c,x+Math.cos(a)*2.5,y+.3,z+Math.sin(a)*2.5); k.cone(.42,.6,c,x+Math.cos(a)*2.5,y+.9,z+Math.sin(a)*2.5,6);} for(let i=0;i<5;i++){const a=1.9*Math.cos(i*.29); k.cyl(a,.82,c,x,y+.41,z,8,0,Math.PI/8,0,1.14); y+=.8;} k.sph(.24,0xe0ac40,x,y+.2,z,7); k.cone(.12,.7,0xe0ac40,x,y+.7,z,6);}
/** A stone pillar with a gilded figure kneeling on a lotus; king: the cobra's hood behind him, a little bird on its head. */
function garudaPillar(k,v,z,h,king){const x=hX(v), g=0xd9a236; k.box(1.5,.4,1.5,0xa9a195,x,.45,z); k.box(1.1,.4,1.1,0x8a8377,x,.85,z); k.cyl(.24,h-1.2,0xb0a898,x,h/2+.4,z,9,0,0,0,1.15); k.cyl(.62,.36,g,x,h,z,9,0,0,0,.5); k.sph(.34,g,x,h+.5,z,7,1,1.1,1); k.sph(.2,g,x,h+1.0,z,7); k.cone(.14,.34,g,x,h+1.3,z,6); if(king){k.sph(.5,0xc8951c,x-HB.o*.28,h+1.05,z,8,.25,1.25,.95); k.sph(.09,g,x-HB.o*.28,h+1.78,z,5);}}
function garudaStone(k,v,z){const x=hX(v), c=0x8f887c; k.box(1.3,.6,1.3,0x7a7368,x,.55,z); k.sph(.42,c,x,1.4,z,8,1,1.3,1); k.sph(.27,c,x,2.1,z,7); k.cone(.24,.4,c,x,2.45,z,6); for(const s of [-1,1]) k.sph(.5,c,x-HB.o*.12,1.6,z+s*.45,6,.25,1.1,.75);}
/** A seated Buddha, painted and gilded, on a lotus before a coloured halo. */
function buddha(k,v,z,s,g,halo){const x=hX(v), o=HB.o; k.box(3.4*s,1.5,3.6*s,0xe9e2d2,x,1.0,z); k.box(3.5*s,.2,3.7*s,0xc23a30,x,1.8,z); k.cyl(1.35*s,.4*s,0xd98aa0,x,1.9+.2*s,z,12,0,0,0,.8); const y=1.9+.4*s; k.sph(1.15*s,g,x+o*.1,y+.3*s,z,9,.85,.34,1.12); k.sph(.68*s,0xb03a2c,x,y+1.05*s,z,9,.72,1.15,.95); k.sph(.4*s,g,x+o*.34*s,y+1.2*s,z-.28*s,7,.5,1.1,.7); k.sph(.4*s,g,x+o*.05,y+2.1*s,z,9,.95,1.1,.95); k.sph(.42*s,0x23305e,x-o*.06,y+2.25*s,z,8,.95,.95,.98); k.sph(.17*s,0x23305e,x-o*.04,y+2.68*s,z,6); k.cone(.06*s,.2*s,0xd9a236,x-o*.04,y+2.9*s,z,5);
  for(const q of [-1,1]){k.cyl(.17*s,1.0*s,g,x+o*.25*s,y+.85*s,z+q*.72*s,6,q*.28,0,o*-.35); k.box(.02,.05*s,.13*s,0x1a1a1a,x+o*.42*s,y+2.14*s,z+q*.14*s);} k.sph(.16*s,0x2a3a6a,x+o*.7*s,y+.5*s,z,6,1,.6,1);
  k.cyl(1.45*s,.1,halo,x-o*.75*s,y+1.5*s,z,16,0,0,Math.PI/2); k.cyl(1.2*s,.14,0xe9c46a,x-o*.72*s,y+1.5*s,z,16,0,0,Math.PI/2);}
/** Kalanki's footbridge: steel deck, railings, a roof, a place board facing you, stairs down both sides. */
function footbridge(k){const S=0x3f6a8a, y=6.5; HB.o=1; k.box(17,.28,2.6,0x8a8f94,0,y,0); for(const z of [-1.25,1.25]){k.box(17,.08,.08,S,0,y+1.2,z); for(let x=-8.4;x<8.5;x+=.7) k.box(.04,1.1,.04,S,x,y+.7,z);} for(let x=-8;x<=8;x+=4) for(const z of [-1.2,1.2]) k.box(.1,2.6,.1,S,x,y+1.4,z); k.box(17.4,.09,3.0,0x86a2ae,0,y+2.75,0); k.box(17.4,.12,.06,0x3f6a8a,0,y+2.7,1.5);
  for(const s of [-1,1]){for(const z of [-1,1]) k.cyl(.22,y,0x9a9ea2,s*5.4,y/2,z,8); for(let i=0;i<13;i++) k.box(1.5,.08,.42,0x8a8f94,s*8.1,.5+i*.5,-1.6-(12-i)*.42); k.box(.06,.06,7.6,S,s*7.4,4.5,-4.2,-.87,0,0);} for(const [x,c] of [[-2.2,0x2f5f9a],[.6,0xc23a30],[3.2,0x3f7a52]]) person(k,x,y+.14,0,c,{ry:pick([1.57,-1.57])}); k.box(7.4,1.16,.08,0x1a3f8a,0,y-.1,1.42);}
/** New Road Gate: a white triple arch over the road, a clear 6.2 m under it. */
function newRoadGate(k){HB.o=1; const c=0xf3eee0, d=0xd9cfb8; for(const s of [-1,1]){k.box(1.5,6.4,2.0,c,s*4.85,3.2,0); k.box(1.8,.5,2.3,d,s*4.85,.45,0); k.box(1.8,.4,2.3,d,s*4.85,6.3,0); for(const z of [-1.02,1.02]){k.cyl(.2,5.2,0xfaf6ec,s*4.3,3.3,z,8); k.cyl(.2,5.2,0xfaf6ec,s*5.4,3.3,z,8);} k.box(.5,3.4,1.2,0x6b5a44,s*4.85,2.2,.48); k.sph(.5,d,s*4.85,7.0,0,8); }
  k.box(11.4,1.5,1.9,c,0,7.25,0); k.box(11.9,.3,2.3,d,0,8.1,0); for(const s of [-1,1]) k.box(1.6,.5,1.9,c,s*3.4,6.35,0,0,0,s*.3); k.box(4.6,1.2,1.7,c,0,8.8,0); k.cone(2.9,1.1,d,0,9.9,0,4,0,Math.PI/4,0); nepalFlag(k,0,12.4,0,1.1,10); k.box(6.4,1.06,.06,0x7a1f1f,0,7.25,1.0);}
/** A gumba's front: maroon and white walls, black-framed windows, a painted porch, the wheel and deer on the roof. */
function gumba(k){const v=-.7, o=HB.o, W=6.5, R=hcol(0xffffff); hUp(-3,0,-W,W,.26,'concrete',hcol(0xd8ccb4)); for(let f=0;f<3;f++){const y0=.25+f*3.2; tFront(v,-W,W,y0,y0+3.2,f===2?'tRed':'tWin2',R,f===2?2.6:4.4,[255,176,84]); tSide(v-7,v,W,y0,y0+3.2,f===2?'tRed':'plain',R,2.6); hBox(v,v+.2,y0+3.0,y0+3.2,-W,W,'white',hcol(0xc9922e),true);}
  const H=9.85; tFront(v+.1,-W,W,H,H+1.0,'tFrieze',R,2.2); tSide(v-7,v+.1,W,H,H+1.0,'tFrieze',R,2.2); hBox(v-.1,v+.4,H+1.0,H+1.2,-W,W,'white',hcol(0x7a1f1f),true); block(v,v+1.9,.25,.6,-2.6,2.6,'concrete',STONE,2.4); for(const z of [-2.1,-.8,.8,2.1]){k.box(.34,3.1,.34,0xb8322a,hX(v+1.6),2.1,z); k.box(.5,.3,.5,0x2f6db5,hX(v+1.6),3.6,z); k.box(.6,.16,.6,0xd9a236,hX(v+1.6),3.85,z);} hBox(v,v+2.0,3.9,4.5,-2.7,2.7,'tFrieze',R,true); hBox(v,v+2.2,4.5,4.66,-2.9,2.9,'white',hcol(0xd9a236),true); hFront(v+.04,o>0?1.1:-1.1,o>0?-1.1:1.1,.6,3.2,'white',hcol(0x5a1a14),[120,60,20]);
  const x=hX(v), y=H+1.2; k.cyl(.62,.1,0xe0ac40,x,y+.75,0,14,0,0,Math.PI/2); k.cyl(.2,.16,0xb8821f,x,y+.75,0,8,0,0,Math.PI/2); for(const s of [-1,1]){k.sph(.26,0xd9a236,x,y+.3,s*1.1,6,.7,.8,1.5); k.sph(.14,0xd9a236,x,y+.72,s*.85,5); k.cyl(.2,1.0,0xd9a236,x,y+.5,s*(W-.5),8); k.cone(.2,.4,0xe0ac40,x,y+1.2,s*(W-.5),8);}   // the wheel of dharma between two deer
  for(const z of [-3.4,3.4]) visitor(k,hX(.6),.25,z,pick([0,Math.PI]),'monk');}
/* ----- placing them ----- */
const LM_TEXT={kalanki:['कलंकी · KALANKI','#1a3f8a','#ffffff',7.0,1.02,0,6.4,1.48],dharahara:['नयाँ सडक · NEW ROAD','#7a1f1f','#ffd98a',6.0,.95,0,7.25,1.05]};
const SIGHTS=[];
/** Puts landmarks on the route (more come from 06e-landmarks.js); one with an id already there takes its place. */
function addLandmarks(list){
  for(const L of list){L.stageI=TOUR.findIndex(S=>S.id===L.stage); L.g=null; const i=LANDMARKS.findIndex(q=>q.id===L.id); if(i<0) LANDMARKS.push(L); else LANDMARKS[i]=L;}
  SIGHTS.length=0; SIGHTS.push(...LANDMARKS.filter(L=>L.name).sort((a,b)=>a.stageI-b.stageI||a.at-b.at));
}
addLandmarks(LANDMARKS.slice());
// SIGHTS:   // the ones with a name: what the boards, the Places screen and SAVE.sights know about
/** The blue board the city puts up beside its sights: the name in Devanagari, then in English, on two posts, facing you. */
function sightBoard(L,k,g){
  const v=1.12, x=hX(v), y=3.05, z=L.keep?1.6:L.w/2-.5; for(const d of [-.95,.95]) k.box(.07,y+.35,.07,0x9aa0a4,x+d,(y+.35)/2,z-.06); k.box(2.2,.88,.05,0xe9edf2,x,y,z-.04);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2.12,.8),signMat(L.np+'\n'+L.name.toUpperCase(),'#14509c','#ffffff',318,120)); m.position.set(x,y,z); g.add(m);
}
/** A tole's own Ganesh under a little gilded roof, smeared with vermilion, a lamp or two at his feet. */
function toleGanesh(k,x,y,z,o){k.box(1.0,.5,1.0,0x8a8377,x,y+.25,z); k.box(.9,1.35,.08,0x9a4a32,x-o*.0,y+1.1,z-.42); k.box(.08,1.35,.9,0x9a4a32,x-o*.42,y+1.1,z); for(const d of [-.4,.4]) k.box(.08,1.35,.08,0x5a3a24,x+o*.42,y+1.1,z+d); k.add(gCone(4),0xd9a236,x,y+2.1,z,.95,.7,.95,0,Math.PI/4,0); k.cone(.06,.3,0xe0ac40,x,y+2.58,z,5); k.model('ganesh',{h:.95},x,y+.5,z,o*Math.PI/2)||k.sph(.3,0xd0321f,x,y+.85,z,7); for(let i=0;i<5;i++) k.sph(.06,i%2?0xf08c1a:0xf2c01e,x+o*.45,y+.54,z-.3+i*.15,4);}
/** yard: metres of open ground in front of a landmark (w counts them in), so that a tall street does not hide it until you are beside it. */
function forecourt(k,L){const b=L.w/2, a=b-L.yard; hUp(L.deep||-9,0,a,b,.26,'concrete',L.lawn?hcol(0x5f7d42):hcol(0xb3a894)); if(L.lawn){for(let z=a+.5;z<b;z+=1) k.box(.05,.9,.05,0x2f3a36,hX(-.25),.7,z); k.box(.06,.05,L.yard,0x2f3a36,hX(-.25),1.12,(a+b)/2); for(let i=0;i<L.yard/1.6;i++) k.leaf(rand(.35,.5),LEAFY[i%4],hX(-.8-rand(0,.4)),.5,a+.6+i*1.6,6,1,.8,1.2);}
  tFront(L.deep||-9,a,b,.25,2.6,'bricks',BRICK_T,2); for(let i=0;i<L.yard/5;i++) visitor(k,hX(rand(.5,1.5)),.25,a+1+i*5,pick([0,Math.PI]),pick(['local','local','child']));}
function buildLandmark(L){
  const k=new Kit(), gk=new Kit(), g=new THREE.Group(); HB.n=HB.i=0; HB.o=L.side?-L.side:1; personMaskP=.05;
  if((L.stage==='patan'||L.stage==='basantapur')&&L.side>0) backRow(k,L.far||17,-L.w/2,L.w/2);   // the old houses that close the square
  L.make(k,L,gk,g); if(L.yard){for(let i=0;i<HB.n;i++) HB.P[i*3+2]-=L.yard/2; for(const q of [...k.parts,...gk.parts]) q.m.elements[14]-=L.yard/2; for(const q of k.parts.shades) q[2]-=L.yard/2; forecourt(k,L);} personMaskP=.12; if(L.name&&L.side&&!L.ownSign) sightBoard(L,k,g);
  if(LM_BOARDS.length) g.add(boardMesh(L.yard?-L.yard/2:0));   // painted boards (06g-home.js)
  g.add(new THREE.Mesh(slotGeometry([],k.parts),HOUSE_MAT)); if(gk.parts.length) g.add(gk.build(VC_GLOW)); HB.n=HB.i=0; if(LM_WATER.P.length) g.add(waterMesh(L.yard?-L.yard/2:0));
  const T=!L.side&&!L.plain&&LM_TEXT[L.stage]; if(T){const [t,bg,fg,w,h,x,y,z]=T, m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),signMat(t,bg,fg,512,72)); m.position.set(x,y,z); g.add(m);}
  g.visible=false; world.add(g); L.g=g; L.shades=k.parts.shades; L.built=Date.now();
}
const ROOFED={id:'roof'};
/** What stands on one side of the street at d: a landmark (L, and how many metres of it are left), or R metres of street before the next one. */
function landmarkGap(side,d){
  if(levelZone>=0) return {R:Infinity}; const i=stageAt(d+.05), s0=stageStartD(d+.05); let R=Infinity;
  for(const L of LANDMARKS){if(L.side!==side||L.stageI!==i||L.keep||!L.make) continue; const a=s0+L.at-L.w/2; if(d>=a-.05&&d<a+L.w-.05) return {L,left:a+L.w-d}; if(a>d) R=Math.min(R,a-d);}
  if(ROUTE.live) for(const q of quartersOf(legAt(d+.05))) if(q.q.cover){const a=s0+q.a, b=s0+q.b; if(d>=a-.05&&d<b-.05) return {L:ROOFED,left:b-d}; if(a>d) R=Math.min(R,a-d);}   // a covered passage has walls of its own
  return {R};
}
/** Each frame: shows the landmarks near you, building a new one (one a frame, far off) the first time it is needed. */
let underBridge=false;   // the camera ducks while it passes under a bridge or a gate (18-loop.js)
function updateSights(){
  let built=false, low=coverNear(); const cur=legAt(dist), here=dist-zoneOrigin, from={}; legAfter(cur);
  for(let n=cur.n+1;n>=Math.max(0,cur.n-1);n--) from[ROUTE[n].i]=ROUTE[n].start-here;   // how far off the places before, around and ahead of you begin
  for(const L of LANDMARKS){const at0=from[L.stageI], r=at0===undefined?1e9:at0+L.at;
    if(L.name&&state==='play'&&r<9&&r>-9){const at=Math.round(dist+r); if(Math.abs((L.met||-99)-at)>3){L.met=at; seeSight(L);}}   // once each time you pass it
    if(!L.make) continue; const near=r>-34-L.w/2&&r<190&&levelZone<0;
    if(near&&!L.g&&!built&&(!L.needs||MODELS[L.needs]||lateModelsDone)){buildLandmark(L); built=true;}
    if(L.clock&&L.g&&!near&&Date.now()-L.built>240000){L.g.traverse(o=>{if(o.geometry) o.geometry.dispose();}); world.remove(L.g); L.g=null;}   // a clock is set again when you come back to it
    if(!L.g) continue; L.g.visible=near; if(near) L.g.position.set(L.side*9,0,-r);
    if(!L.side&&r<15&&r>-11) low=true;}
  underBridge=low;
}

/* ----- the far skylines of the three temple places, rebuilt from the same parts ----- the temple that waits at the end
   of the road, four times life size because it is 200 m off, a little of the sky's colour mixed in for distance. */
const HOUSE_FAR=new THREE.MeshLambertMaterial({map:HOUSE_TEX,emissiveMap:HOUSE_LIT,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,fog:false}); BMATS.push(HOUSE_FAR);
HOUSE_FAR.onBeforeCompile=sh=>{HOUSE_MAT.onBeforeCompile(sh); sh.uniforms.haze={value:scene.fog.color}; sh.fragmentShader='uniform vec3 haze;\n'+sh.fragmentShader.replace('#include <fog_fragment>','  gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,0.26);');};
function farTemple(zone,scale,make){const L=landmarks.find(l=>l.zone===zone), k=new Kit(), keep=L.group.children.slice(1); HB.n=HB.i=0; HB.o=1; make(k); const m=new THREE.Mesh(slotGeometry([],k.parts),HOUSE_FAR); HB.n=HB.i=0; m.scale.setScalar(scale); for(const c of L.group.children.slice()) L.group.remove(c); L.group.add(m,...keep); return L.group;}
farTemple(Z.basantapur,3.6,k=>{newarTemple(k,-3,0,3.0,{steps:9,sh:.46,step:.62,roofs:3,h:3.0,reach:1.5}); newarTemple(k,-12.5,3,1.9,{steps:3,roofs:2,h:2.4}); newarTemple(k,6.5,2,2.0,{steps:3,roofs:3,h:2.4,gold:1});});
farTemple(Z.patan,3.6,k=>{krishnaMandir(k,-3,0); newarTemple(k,-12.5,2,2.2,{steps:3,roofs:3,h:2.6}); newarTemple(k,6.2,2,2.0,{steps:3,roofs:2,h:2.6,gold:1});});
farTemple(Z.pashupati,3.4,k=>{const W=hcol(0xf0ead8); block(-11,5,.0,.9,-6,6,'concrete',STONE,3); HB.o=1; newarTemple(k,-3,0,3.6,{steps:2,sh:.4,roofs:2,h:3.4,gold:2,reach:2.0,col:hcol(0xe9dcc4)}); for(const v of [-13,7.5]) newarTemple(k,v,2.5,1.5,{steps:2,roofs:2,h:2.2,gold:1}); for(let i=0;i<9;i++) shikhara(k,-12.5+i*2.4,6.2,.42,0xf0ece2); for(let i=0;i<26;i++){const a=rand(-26,26); k.leaf(rand(1.4,2.6),LEAFY[i%4],a,rand(1.2,4),rand(-11,-6),6,1.2,.9,1);}});
