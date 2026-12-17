// Kathmandu Dash: Momo Run — houses. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   5b. HOUSES: the streets' own buildings
   Kathmandu is a city of narrow "pencil" houses, each with its own floors, colour and roof, so a street slot holds one
   house with a shop and often a second, thinner one beside it. Every wall, window, balcony, ledge and roof is a flat
   piece cut from one picture sheet (assets/textures/houses.jpg, painted by tools/house-atlas.mjs) and tinted, and the
   whole slot (houses, shop, goods, people, tank) is ONE mesh with one material: one draw call per slot.
   ===================================================================== */
const HOUSE_CELLS={mBalc:[0,0,512,256],mWin2:[512,0,256,256],mWin3:[768,0,256,256],mRibbon:[0,256,512,256],mTall:[512,256,256,256],mGlass:[768,256,256,256],brick:[0,512,256,256],brickWin:[256,512,256,256],
  plain:[512,512,256,256],patched:[768,512,256,256],nSan:[0,768,512,256],nTiki:[512,768,256,256],nPair:[768,768,256,256],nDalan:[0,1024,512,256],nBlue:[512,1024,256,256],nBrick:[768,1024,256,256],
  rArch:[0,1280,512,256],rPed:[512,1280,256,256],rArcade:[768,1280,256,256],tWin2:[0,1536,512,256],tCafe:[512,1536,256,256],tFrieze:[768,1536,256,128],tRed:[768,1664,256,128],tiles:[0,1792,256,128],
  cgi:[256,1792,256,128],cornice:[512,1792,256,128],baluster:[768,1792,256,128],rail:[0,1920,256,128],jaali:[256,1920,256,128],shutter:[512,1920,256,128],concrete:[768,1920,128,128],white:[896,1920,128,128],
  // the right half: river walls, lanes, gravel, grass, the village's mud and thatch, planks and rust, old brick, crops, the barracks, leaves
  emb:[1024,0,256,256],cobble:[1280,0,256,256],gravel:[1536,0,256,256],grass:[1792,0,256,256],mudwall:[1024,256,256,256],mudwin:[1280,256,256,256],muddoor:[1536,256,256,256],thatch:[1792,256,256,256],
  planks:[1024,1024,256,256],planksB:[1280,1024,256,256],cgirust:[1536,1024,256,256],logs:[1792,1024,256,256],mossbrick:[1024,1280,256,256],crop:[1280,1280,256,256],armywall:[1536,1280,256,256],sandbag:[1792,1280,256,256],leaf:[1024,1536,256,256],tarp:[1792,1920,128,128],glass:[1920,1920,128,128],paver:[1280,1536,256,256],
  // photographed from the owner's models (tools/props.mjs), and a tree's bark
  pdoor:[1536,1536,256,416],psteps:[1792,1536,256,256],ppaver:[1792,1792,256,128],pcan:[1024,1792,256,256],ppallet:[1280,1792,128,128],pplank:[1408,1792,64,256],bark:[1280,1920,128,128]};
for(let i=0;i<10;i++){const x=i%5*102, y=i>4?768:512; HOUSE_CELLS['rw'+i]=[1024+x,y,102,256]; HOUSE_CELLS['rd'+i]=[1536+x,y,102,256];}   // ten old windows with curtains and pots, ten old doors (1 m x 2.5 m)
const HC={};   // cell name → [u0, v0, du, dv]
for(const n in HOUSE_CELLS){const [x,y,w,h]=HOUSE_CELLS[n], p=n==='white'?48:2.5; HC[n]=[(x+p)/2048,1-(y+h-p)/2048,(w-2*p)/2048,(h-2*p)/2048];}
const WIDE={mBalc:1,mRibbon:1,nSan:1,nDalan:1,rArch:1,tWin2:1};   // cells two bays wide

const pixelTex=c=>{const e=document.createElement('canvas'); e.width=e.height=1; const g=e.getContext('2d'); g.fillStyle=c; g.fillRect(0,0,1,1); const t=new THREE.Texture(e); t.needsUpdate=true; return t;};
const HOUSE_TEX=pixelTex('#fff'), HOUSE_LIT=pixelTex('#000');   // plain paint until the sheet arrives
if(LINEAR) HOUSE_TEX.encoding=THREE.sRGBEncoding; HOUSE_TEX.anisotropy=MAX_ANISO;
for(const [tex,src] of [[HOUSE_TEX,'houses.jpg'],[HOUSE_LIT,'houses-lit.jpg']]){const im=new Image(); im.onload=()=>{tex.image=im; tex.needsUpdate=true;}; im.src='assets/textures/'+src;}
/** Computers get the same sheet at twice the size (houses-hd.webp), once everything else is in and nobody is running; phones keep the small one. */
let houseHD=false;
function sharperHouses(){
  if(houseHD||COARSE||SAVE.set.saver||renderer.capabilities.maxTextureSize<4096||!window.createImageBitmap||!window.fetch) return; houseHD=true;
  fetch('assets/textures/houses-hd.webp').then(r=>r.ok?r.blob():Promise.reject()).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(im=>{
    const put=()=>{if(state==='play'||state==='dying') return setTimeout(put,1500); HOUSE_TEX.image=im; HOUSE_TEX.flipY=false; HOUSE_TEX.needsUpdate=true;}; put();}).catch(()=>{});
}
/** One material for the whole street. `lit` (per corner) says how brightly, and in what colour, a window glows at night. */
const HOUSE_MAT=new THREE.MeshLambertMaterial({map:HOUSE_TEX,emissiveMap:HOUSE_LIT,emissive:0xffffff,emissiveIntensity:0,vertexColors:true});
HOUSE_MAT.onBeforeCompile=sh=>{sh.vertexShader='attribute vec3 lit;\nvarying vec3 vLit;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n  vLit=lit;');
  sh.fragmentShader='varying vec3 vLit;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n  totalEmissiveRadiance*=vLit;');};
const BMATS=[HOUSE_MAT];   // materials whose windows light up at night (13-lighting.js)

/* ----- flat pieces, written into shared buffers while one slot is built ----- */
const HMAX=9000, HB={n:0,i:0,o:1,P:new Float32Array(HMAX*3),N:new Float32Array(HMAX*3),U:new Float32Array(HMAX*2),C:new Float32Array(HMAX*3),L:new Uint8Array(HMAX*3),I:new Uint16Array(HMAX*2)};
const _hc=new Map(), _hcC=new THREE.Color();
const hcol=c=>{let r=_hc.get(c); if(!r){_hcC.set(c); r=[_hcC.r,_hcC.g,_hcC.b]; _hc.set(c,r);} return r;};
const LAMP=[[255,142,44],[255,160,66],[255,124,34],[206,226,255],[255,172,84]];   // bulbs, and the cold white of a tube light
const hX=v=>HB.o*(3+v);   // v: metres out from the building line towards the road
function hq(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,nx,ny,nz,cell,col,lit,u0=0,u1=1,v0=0,v1=1,sb=1,st=1){   // corners: bottom left, bottom right, top right, top left, as you look at it
  const n=HB.n, i=HB.i; if(n+4>HMAX) return; const r=HC[cell], P=HB.P, N=HB.N, U=HB.U, C=HB.C, L=HB.L, p=n*3, u=n*2;
  P[p]=ax;P[p+1]=ay;P[p+2]=az;P[p+3]=bx;P[p+4]=by;P[p+5]=bz;P[p+6]=cx;P[p+7]=cy;P[p+8]=cz;P[p+9]=dx;P[p+10]=dy;P[p+11]=dz;
  const a=r[0]+r[2]*u0, b=r[0]+r[2]*u1, c=r[1]+r[3]*v0, d=r[1]+r[3]*v1; U[u]=a;U[u+1]=c;U[u+2]=b;U[u+3]=c;U[u+4]=b;U[u+5]=d;U[u+6]=a;U[u+7]=d;
  for(let k=0;k<4;k++){const q=p+k*3, s=k<2?sb:st; N[q]=nx;N[q+1]=ny;N[q+2]=nz; C[q]=col[0]*s;C[q+1]=col[1]*s;C[q+2]=col[2]*s; L[q]=lit?lit[0]:0;L[q+1]=lit?lit[1]:0;L[q+2]=lit?lit[2]:0;}
  const I=HB.I; I[i]=n;I[i+1]=n+1;I[i+2]=n+2;I[i+3]=n;I[i+4]=n+2;I[i+5]=n+3; HB.n+=4; HB.i+=6;}
/** A wall facing the road, from zL (your left) to zR. */
const hFront=(v,zL,zR,y0,y1,cell,col,lit,u0,u1,v0,v1,sb,st)=>{const x=hX(v); hq(x,y0,zL,x,y0,zR,x,y1,zR,x,y1,zL,HB.o,0,0,cell,col,lit,u0,u1,v0,v1,sb,st);};
/** A wall facing you as you run up to it. */
const hSide=(vb,vf,z,y0,y1,cell,col,lit,u0,u1,v0,v1,sb,st)=>{const a=hX(vb), b=hX(vf), l=Math.min(a,b), r=Math.max(a,b); hq(l,y0,z,r,y0,z,r,y1,z,l,y1,z,0,0,1,cell,col,lit,u0,u1,v0,v1,sb,st);};
const hUp=(v0,v1,za,zb,y,cell,col)=>{const a=hX(v0), b=hX(v1), l=Math.min(a,b), r=Math.max(a,b), n=Math.max(za,zb), f=Math.min(za,zb); hq(l,y,n,r,y,n,r,y,f,l,y,f,0,1,0,cell,col,null);};
const hDown=(v0,v1,za,zb,y,cell,col)=>{const a=hX(v0), b=hX(v1), l=Math.min(a,b), r=Math.max(a,b), n=Math.max(za,zb), f=Math.min(za,zb); hq(l,y,f,r,y,f,r,y,n,l,y,n,0,-1,0,cell,col,null);};
/** The faces of a box a runner can see: front, the side towards you, and (asked for) under or on top. */
const hBox=(v0,v1,y0,y1,za,zb,cell,col,under,top,lit)=>{const n=Math.max(za,zb), f=Math.min(za,zb); hFront(v1,HB.o>0?n:f,HB.o>0?f:n,y0,y1,cell,col,lit); hSide(v0,v1,n,y0,y1,cell,col,null,0,.3);
  if(under) hDown(v0,v1,n,f,y0,'white',[col[0]*.42,col[1]*.42,col[2]*.42]); if(top) hUp(v0,v1,n,f,y1,cell,col);};

/* ----- the parts of a house ----- h: {zn, zf (near and far ends), W, back, gh, fh, fl, tint, accent, z(s): z at s metres from your left} */
const LEDGE={mWin2:[[.127,.873,.755]],mWin3:[[.07,.93,.775]],mTall:[[.073,.464,.785],[.536,.927,.785]],mBalc:[[.416,.914,.755]],mRibbon:[[.02,.98,.85]]};   // where the painted windows want a real sun shade: from, to, height
const WOOD_T=hcol(0x4a3426), GREY_T=hcol(0xa8a296), DARK_T=hcol(0x2a2420), WHITE_T=hcol(0xf2ede2);
const SHUT_T=[0xb9bec2,0x7fa3b5,0x6f9a86,0xb5b0a4,0x9aa6ae];
const litOr=p=>Math.random()<p?pick(LAMP):null;
/** One floor of a front: the cells of `pat` side by side, wide ones taking two shares. */
function hRow(h,y0,y1,v,pat,col,litP,ledge){
  let tot=0,s=0; for(const c of pat) tot+=WIDE[c]?2:1;
  for(const c of pat){const w=h.W*(WIDE[c]?2:1)/tot; hFront(v,h.z(s),h.z(s+w),y0,y1,c,col,litOr(litP));
    if(ledge&&LEDGE[c]) for(const [a,b,t] of LEDGE[c]) hBox(v,v+.45,y0+(y1-y0)*t-.07,y0+(y1-y0)*t,h.z(s+w*a),h.z(s+w*b),'white',ledge,true,y0<3.6);
    s+=w;}
}
/** A strip of one cell repeated every `m` metres along the front. */
function hStrip(h,v,y0,y1,cell,col,m=2.2){const n=Math.max(1,Math.round(h.W/m)); for(let i=0;i<n;i++) hFront(v,h.z(h.W*i/n),h.z(h.W*(i+1)/n),y0,y1,cell,col,null);}
const OPEN_WALL={brick:'brickWin',plain:'mWin2',patched:'mWin2',nBrick:'nPair',tRed:'tRed',nPair:'nPair'};   // beside a landmark the side of a house can be seen: it has windows
function hSideWall(h,v,y0,y1,cell,col,sb){if(h.openSide&&y0>2){const c=h.kind==='rana'?'rPed':OPEN_WALL[cell]||cell; hSide(v-3.1,v,h.zn,y0,y1,c,col,litOr(h.litP)); hSide(v-6.2,v-3.1,h.zn,y0,y1,c,col,litOr(h.litP)); return;}
  hSide(v-3,v,h.zn,y0,y1,cell,col,null,0,1,0,1,sb); hSide(v-6.2,v-3,h.zn,y0,y1,cell,col,null,0,1,0,1,sb);}
/** The ground floor of a house without a stall in front: a rolled-down shutter, or a plain wall with its meters and pipes. */
function hGround(h,v,col,cell='plain'){
  const g=h.gh, w=h.W; if(h.shop){hFront(v,h.z(0),h.z(w),0,g,cell,col,null,0,1,0,1,.72); return;}
  if(w<1.6||Math.random()<.25){hFront(v,h.z(0),h.z(w),0,g,'patched',col,null,0,1,0,1,.78); return;}
  hFront(v,h.z(0),h.z(w),0,g,cell,col,null,0,1,0,1,.75); const m=.22, open=Math.random()<.4;
  if(open){const n=clamp(Math.round((w-2*m)/1.05),1,4); hFront(v+.03,h.z(m),h.z(w-m),.25,2.55,'nDalan',hcol(0xb8a48c),[255,196,120],.05,.05+.2375*n,0,.8);}   // a little shop, dim inside
  else hFront(v+.03,h.z(m),h.z(w-m),.25,2.55,'shutter',hcol(pick(SHUT_T)),null);
  hBox(v,v+.18,2.5,2.72,h.z(m*.5),h.z(w-m*.5),'white',hcol(h.accent),true);
}
const TANKS=[0x1a1a1c,0x1a1a1c,0x1a1a1c,0x2f6b4a,0xb9bfc4];   // black plastic mostly, some green, some steel
/** What is kept on a flat roof: a tank on its stand, a solar heater, the stair cabin, a dish, washing, or rebar waiting for the next floor. */
function roofThings(h,k,H,col){
  const v=-h.back, zc=(h.zn+h.zf)/2, w=h.W, r=Math.random();
  if(h.cabin!==false&&w>2.6&&Math.random()<.55){const cz=zc+rand(-.2,.2)*w, cw=Math.min(1.15,w*.3); hBox(v-3.6,v-1.3,H,H+2.2,cz-cw,cz+cw,'plain',col); hBox(v-3.8,v-1.0,H+2.2,H+2.32,cz-cw-.2,cz+cw+.2,'cgi',GREY_T,true);
    if(Math.random()<.6) roofTank(k,v-2.1,H+2.32,cz);}
  else if(r<.8) roofTank(k,v-rand(.9,1.8),H+.35,zc+rand(-.25,.25)*w,true);
  if(w>2.4&&Math.random()<.3){const z=zc+rand(-.3,.3)*w, x=hX(v-.9); k.box(.06,1.15,1.1,0x16243c,x,H+.72,z,0,0,HB.o*-.9); k.cyl(.17,1.2,0xc4c9cc,hX(v-1.35),H+1.12,z,7,Math.PI/2,0,0); for(const d of [-.5,.5]) k.box(.04,1.0,.04,0x8a8f94,hX(v-1.35),H+.5,z+d);}
  if(Math.random()<.28){const z=zc+rand(-.35,.35)*w; k.cyl(.02,.9,0x6a6e72,hX(v-.4),H+.9,z,4); k.cone(.34,.14,0xd5d9dc,hX(v-.35),H+1.35,z,9,-1.1,0,0);}
  if(h.wash!==false&&Math.random()<.3) washing(v-.15,v-1.7,H+1.75,h.zn-.35,k);
  if(h.bare||Math.random()<.1) for(const z of [h.zn-.18,h.zf+.18]) for(const b of [-.18,-2.6]){hBox(v+b-.14,v+b+.12,H,H+.95,z-.13,z+.13,'concrete',GREY_T); for(const [dx,dz] of [[-.07,-.07],[.07,.07]]) k.box(.022,rand(.5,.9),.022,0x6a3f2a,hX(v+b+dx),H+1.25,z+dz);}
}
function roofTank(k,v,y,z,stand){const c=pick(TANKS), x=hX(v); if(stand) for(const [a,b] of [[-.32,-.32],[.32,-.32],[-.32,.32],[.32,.32]]) k.box(.07,.4,.07,0x8a5a46,x+a,y-.15,z+b);
  k.cyl(.5,1.0,c,x,y+.55,z,9); k.cyl(.28,.16,c,x,y+1.12,z,7); if(c===0x1a1a1c) k.cyl(.512,.1,0x33343a,x,y+.75,z,9);}
/** Washing on a line strung back from the road, so it hangs facing you. */
const WASH=[0xc23a3a,0xf0ece2,0x2f5f9a,0xd9a43a,0x3f7a52,0xe6b8c4,0x23305e,0x8a5a9a,0xe9e2d2];
function washing(v0,v1,y,z,k){let v=v0-.06; hSide(v1,v0,z-.02,y-.015,y+.015,'white',DARK_T,null); while(v>v1+.2){const w=rand(.2,.42), h=rand(.4,.85); hSide(v-w,v,z,y-h,y,'white',hcol(pick(WASH)),null,0,1,0,1,.86); v-=w+.05;}}
function plants(k,v,y,za,zb,n){for(let i=0;i<n;i++){const z=lerp(za,zb,(i+.5)/n)+rand(-.08,.08), x=hX(v); k.cyl(.09,.16,pick([0xa4583a,0x8d4a32,0xd6d0c2]),x,y+.08,z,6); k.leaf(rand(.13,.2),pick([0x3f6a35,0x4f7d3c,0x2f5430]),x,y+.28,z,5); if(Math.random()<.5) k.sph(.06,pick([0xd84a3a,0xe9a53a,0xd66a9a,0xf4efe2]),x+HB.o*.1,y+.36,z,4);}}

/** A cement house: painted, or still bare, with ledges, balconies, railings and a flat roof. */
function houseCement(h,k,signs){
  const v=-h.back, c=hcol(h.tint), a=hcol(h.accent), office=h.kind==='office', bare=h.bare, w=h.W;
  const one=office?['mGlass','mWin2','mWin2']:bare?['brickWin']:['mWin2','mWin3','mTall'];
  const pat=w<3.1?[pick(one.filter(x=>!WIDE[x]))]:office?pick([['mRibbon'],['mRibbon'],['mGlass','mGlass'],['mRibbon'],['mWin2','mGlass'],['mWin2','mWin2']]):bare?(Math.random()<.5?['brickWin','brickWin']:['brick','brickWin']):pick([['mBalc'],['mBalc'],['mWin3','mWin2'],['mWin2','mWin2'],['mTall','mWin3'],['mWin3','mWin3']]);
  if(w>5.4) pat.push(office?'mGlass':bare?'brickWin':'mWin2');
  const balc=pat.includes('mBalc')||(!office&&!bare&&Math.random()<.45), depth=rand(.75,1.05), rail=pick(['rail','rail','jaali','plain']), rc=rail==='rail'?hcol(pick([0xffffff,0xffffff,0x9fb8c4,0xc9a58c])):a;
  const sideCell=bare||Math.random()<.35?'brick':'plain', sc=sideCell==='brick'?hcol(pick([0xe0d6cc,0xf0e4da,0xd2c6bc])):Math.random()<.4?GREY_T:c, wash=Math.random();
  const fc=bare?hcol(0xe8ddd2):c; hGround(h,v,bare?GREY_T:c); hSideWall(h,v,0,h.gh,Math.random()<.3?'patched':sideCell,sc,.72);
  for(let i=1;i<h.fl;i++){const y0=h.gh+(i-1)*h.fh, y1=y0+h.fh, here=balc&&(i<h.fl-1||h.fl<4||wash<.5);
    hRow(h,y0,y1,v,pat,fc,h.litP,here||bare?null:a); hSideWall(h,v,y0,y1,sideCell,sc);
    hBox(v,v+.13,y0-.16,y0+.04,h.zn,h.zf,'white',a,true);
    if(here){const full=pat[0]!=='mBalc'||w<4||wash<.6, sL=0, sR=full?w:w*.56, zl=h.z(sL), zr=h.z(sR), zn=Math.max(zl,zr);
      hBox(v,v+depth,y0-.13,y0,zl,zr,'concrete',WHITE_T,true); const n=Math.max(1,Math.round((sR-sL)/2.2)); for(let j=0;j<n;j++) hFront(v+depth,h.z(lerp(sL,sR,j/n)),h.z(lerp(sL,sR,(j+1)/n)),y0,y0+.98,rail,rc,null);
      hSide(v,v+depth,zn,y0,y0+.98,rail,rc,null,0,.42); if(Math.random()<h.green) plants(k,v+depth-.12,y0+.95,zl,zr,randi(3,5)); if(Math.random()<h.washP) washing(v+depth-.05,v+.02,y0+2.25,zn-.12,k);}
    else if(Math.random()<(office?.5:.18)){const z=h.zn-.5; k.box(.32,.55,.78,0xd9d6cd,hX(v+.2),y0+.75,z); k.cyl(.2,.03,0x3a3d3e,hX(v+.37),y0+.77,z+.1,8,0,0,Math.PI/2);}   // an air conditioner
  }
  const H=h.gh+(h.fl-1)*h.fh, par=bare?null:pick(office?['plain','plain']:['jaali','rail','plain','jaali']);
  hBox(v,v+.3,H-.16,H+.05,h.zn,h.zf,'white',a,true); hUp(v-6.2,v,h.zn,h.zf,H,'concrete',GREY_T);
  if(par){hStrip(h,v+.04,H,H+.85,par,par==='rail'?rc:c); hSide(v-6.2,v+.04,h.zn,H,H+.85,'plain',sc,null);}
  roofThings(h,k,H,c); return H;
}
/** An old Newar house: fine brick, carved windows, low floors, and a tiled roof on struts reaching out over the street. */
function houseNewar(h,k){
  const v=-h.back, t=hcol(h.tint), w=h.W, wide=w>=3.1, reach=h.reach||1.05;
  if(h.shop) hGround(h,v,t,'nBrick'); else hFront(v,h.z(0),h.z(w),0,h.gh,wide?'nDalan':'nBrick',t,[255,190,110],0,1,0,1,.8); hSideWall(h,v,0,h.gh,'nBrick',t,.7);
  const low=wide?pick([['nTiki','nTiki'],['nPair','nTiki'],['nBlue','nBlue'],['nPair','nPair']]):[pick(['nTiki','nPair','nBlue'])];
  for(let i=1;i<h.fl;i++){const y0=h.gh+(i-1)*h.fh, y1=y0+h.fh, top=i===h.fl-1; hRow(h,y0,y1,v,top&&wide&&low[0]!=='nBlue'?['nSan']:low,t,h.litP,null); hSideWall(h,v,y0,y1,i%2?'nBrick':'nPair',t);
    hBox(v,v+.1,y0-.12,y0+.08,h.zn,h.zf,'cornice',WHITE_T,true);}
  const H=h.gh+(h.fl-1)*h.fh, e=v+reach, ye=H-.28, yr=H+1.55, vr=v-3.1, tc=hcol(h.roof||0xe6dcd2), n=Math.max(1,Math.round(w/2.4)), L=Math.hypot(vr-e,yr-ye), nx=HB.o*(yr-ye)/L, ny=(e-vr)/L, zo=h.zn+.12, zp=h.zf-.05;
  for(let i=0;i<n;i++) for(let j=0;j<2;j++){const zl=lerp(HB.o>0?zo:zp,HB.o>0?zp:zo,i/n), zr=lerp(HB.o>0?zo:zp,HB.o>0?zp:zo,(i+1)/n), a=j/2, b=(j+1)/2, xa=hX(lerp(e,vr,a)), xb=hX(lerp(e,vr,b)), ya=lerp(ye,yr,a), yb=lerp(ye,yr,b); hq(xa,ya,zl,xa,ya,zr,xb,yb,zr,xb,yb,zl,nx,ny,0,'tiles',tc,null);}
  hDown(v,e,zo,zp,ye-.02,'white',DARK_T); hStrip(h,e,ye-.1,ye+.06,'cornice',WHITE_T);                                        // under the eaves, and their carved edge
  {const a=hX(e), b=hX(vr), c2=hX(v-6.2), s=HB.o>0; hq(Math.min(a,b),s?yr-.16:ye-.16,zo,Math.max(a,b),s?ye-.16:yr-.16,zo,Math.max(a,b),s?ye+.06:yr+.06,zo,Math.min(a,b),s?yr+.06:ye+.06,zo,0,0,1,'white',hcol(0x6b4232),null);   // the roof's edge, seen end on
    const l=Math.min(hX(v),c2), r=Math.max(hX(v),c2); hq(l,H-.3,h.zn,r,H-.3,h.zn,hX(vr),yr-.1,h.zn,hX(vr),yr-.1,h.zn,0,0,1,'nBrick',t,null,0,1,.3,1);}                        // the gable
  const m=w>3.4?4:3; for(let i=0;i<m;i++){const z=lerp(h.zn-.15,h.zf+.15,i/(m-1)), x0=hX(v+.02), x1=hX(e-.2), y0=H-1.15, y1=ye-.03, d=.09, s=HB.o>0?1:-1;   // tunala: the carved struts that hold the eaves up
    hq(s>0?x0:x1,s>0?y0-d:y1-d,z+.05,s>0?x1:x0,s>0?y1-d:y0-d,z+.05,s>0?x1:x0,s>0?y1+d:y0+d,z+.05,s>0?x0:x1,s>0?y0+d:y1+d,z+.05,0,0,1,'white',WOOD_T,null); }
  if(Math.random()<.35) roofTank(k,v-2.0,yr-1.0,(h.zn+h.zf)/2);
  return H;
}
/** New Road: white stucco in the Rana manner, an arcade below, louvred arches above, a balustrade along the roof. */
function houseRana(h,k){
  const v=-h.back, t=hcol(h.tint), w=h.W, pat=w>=3.1?(Math.random()<.65?['rArch']:['rPed','rPed']):['rPed']; if(w>5.4) pat.push('rPed');
  if(h.shop) hGround(h,v,t); else hFront(v,h.z(0),h.z(w),0,h.gh,'rArcade',t,[255,200,130],0,1,0,1,.82); hSideWall(h,v,0,h.gh,'plain',t,.75);
  for(let i=1;i<h.fl;i++){const y0=h.gh+(i-1)*h.fh; hRow(h,y0,y0+h.fh,v,pat,t,h.litP,null); hSideWall(h,v,y0,y0+h.fh,'plain',t); hBox(v,v+.2,y0-.18,y0+.04,h.zn,h.zf,'white',WHITE_T,true);}
  const H=h.gh+(h.fl-1)*h.fh; hBox(v,v+.45,H-.2,H+.08,h.zn,h.zf,'white',WHITE_T,true); hBox(v,v+.28,H-.42,H-.2,h.zn,h.zf,'white',t,true); hStrip(h,v+.12,H+.08,H+.98,'baluster',WHITE_T); hSide(v-6.2,v+.12,h.zn,H,H+.98,'plain',t,null); hUp(v-6.2,v,h.zn,h.zf,H,'concrete',GREY_T);
  if(Math.random()<.4) roofTank(k,v-1.8,H+.35,(h.zn+h.zf)/2,true); return H;
}
/** Round the Boudha stupa: whitewash, black-framed windows under painted lintels, a maroon frieze, cafes on the roofs. */
function houseTibetan(h,k){
  const v=-h.back, t=hcol(h.tint), w=h.W, red=h.red, cell=red?'tRed':'plain', rt=red?WHITE_T:t, half=w<3.1, row=(y0,y1,lit)=>{hFront(v,h.z(0),h.z(w),y0,y1,'tWin2',t,lit,0,half?.5:1);};
  hGround(h,v,t); hSideWall(h,v,0,h.gh,'plain',t,.75); const cafe=!red&&Math.random()<.5;
  for(let i=1;i<h.fl;i++){const y0=h.gh+(i-1)*h.fh, y1=y0+h.fh, top=i===h.fl-1; if(top&&cafe) hRow(h,y0,y1,v,half?['tCafe']:['tCafe','tCafe'],t,.95,null); else row(y0,y1,litOr(h.litP)); hSideWall(h,v,y0,y1,cell,rt); hBox(v,v+.12,y0-.1,y0+.05,h.zn,h.zf,'white',hcol(0xc9922e),true);
    if(top&&cafe){hBox(v,v+.8,y0-.1,y0,h.zn,h.zf,'white',WOOD_T,true); hStrip(h,v+.8,y0,y0+.9,'rail',hcol(0xb08060)); hSide(v,v+.8,h.zn,y0,y0+.9,'rail',hcol(0xb08060),null,0,.36); plants(k,v+.72,y0+.88,h.zn,h.zf,randi(3,5));}}
  const H=h.gh+(h.fl-1)*h.fh; hBox(v,v+.16,H-.05,H+.95,h.zn,h.zf,'tFrieze',WHITE_T,false); hBox(v,v+.34,H+.95,H+1.08,h.zn,h.zf,'white',hcol(0x7a1f1f),true); hSide(v-6.2,v,h.zn,H,H+1.0,'plain',t,null); hUp(v-6.2,v,h.zn,h.zf,H+.9,'concrete',GREY_T);
  if(cafe&&w>2.6){const zc=(h.zn+h.zf)/2; for(const d of [-.9,.9]){k.cyl(.025,1.5,0x8a8f94,hX(v-.8),H+1.8,zc+d,4); k.cone(.95,.42,pick([0xa02c22,0xe6dfcf,0xd9a43a,0x2f5f8f]),hX(v-.8),H+2.65,zc+d,8);}}   // parasols on the roof terrace
  else{for(const z of [h.zn-.3,h.zf+.3]){k.cyl(.025,2.6,0x8a6a4a,hX(v-.3),H+2.2,z,4); const c=pick([0x3f6db5,0xf0ece2,0xc23a30,0x2f8f55,0xe3bd3a]); k.box(.02,1.9,.3,c,hX(v-.3),H+2.4,z-.17); } if(Math.random()<.5) roofTank(k,v-1.9,H+1.2,(h.zn+h.zf)/2,true);}   // upright prayer flags
  return H;
}
/** A single-storey workshop under a corrugated roof, as along the Ring Road. */
function houseShed(h,k){
  const v=-h.back, w=h.W, H=3.0; hFront(v,h.z(0),h.z(w),0,H,'brick',hcol(0xe8ddd2),null,0,1,0,1,.8); hSideWall(h,v,0,H,'brick',hcol(0xe0d6cc),.8); const n=Math.max(1,Math.round(w/2.6)); for(let i=0;i<n;i++) hFront(v+.04,h.z(w*i/n+.16),h.z(w*(i+1)/n-.16),.2,2.5,'shutter',hcol(pick(SHUT_T)),null);
  const c=hcol(pick([0x7fa0b8,0x8fb09a,0xd0d4d4,0xb86a4a])), a=hX(v+1.0), b=hX(v-6), zl=HB.o>0?h.zn+.15:h.zf-.1, zr=HB.o>0?h.zf-.1:h.zn+.15, m=Math.max(1,Math.round(w/2.4)); for(let i=0;i<m;i++){const p=lerp(zl,zr,i/m), q=lerp(zl,zr,(i+1)/m); hq(a,H-.15,p,a,H-.15,q,b,H+1.0,q,b,H+1.0,p,HB.o*.16,.98,0,'cgi',c,null);}
  hDown(v,v+1.0,h.zn+.15,h.zf-.1,H-.17,'white',DARK_T); hBox(v+.9,v+1.0,H-.24,H-.12,h.zn+.15,h.zf-.1,'white',GREY_T); return H;
}
/** A pitched roof over the street for a house H high, its ridge along the road, and the gable towards you. cell: what it is covered with; wall: the gable's own. */
function eaveRoof(h,v,H,reach,rise,cell,tc,wall,wc,edge=WOOD_T){
  const w=h.W, e=v+reach, ye=H-.28, yr=H+rise, vr=v-3.1, n=Math.max(1,Math.round(w/2.6)), L=Math.hypot(vr-e,yr-ye), nx=HB.o*(yr-ye)/L, ny=(e-vr)/L, zo=h.zn+.2, zp=h.zf-.1, s=HB.o>0;
  for(let i=0;i<n;i++) for(let j=0;j<2;j++){const zl=lerp(s?zo:zp,s?zp:zo,i/n), zr=lerp(s?zo:zp,s?zp:zo,(i+1)/n), a=j/2, b=(j+1)/2, xa=hX(lerp(e,vr,a)), xb=hX(lerp(e,vr,b)), ya=lerp(ye,yr,a), yb=lerp(ye,yr,b); hq(xa,ya,zl,xa,ya,zr,xb,yb,zr,xb,yb,zl,nx,ny,0,cell,tc,null);}
  hDown(v,e,zo,zp,ye-.02,'white',DARK_T); const t=cell==='thatch'?.3:.1; hFront(e,s?zo:zp,s?zp:zo,ye-t,ye+.04,cell==='thatch'?'thatch':'white',edge,null,0,1,0,.3);
  const a=hX(e), b=hX(vr), c2=hX(v-6.2), l=Math.min(hX(v),c2), r=Math.max(hX(v),c2); hq(Math.min(a,b),(s?yr:ye)-t,zo,Math.max(a,b),(s?ye:yr)-t,zo,Math.max(a,b),(s?ye:yr)+.05,zo,Math.min(a,b),(s?yr:ye)+.05,zo,0,0,1,cell==='thatch'?'thatch':'white',edge,null,0,1,0,.3);   // the roof's edge, seen end on
  hq(l,H-.3,h.zn,r,H-.3,h.zn,hX(vr),yr-.1,h.zn,hX(vr),yr-.1,h.zn,0,0,1,wall,wc,null,0,1,.45,1);
}
/** A village house on the lane: stone and red clay, lime wash above, a clay step to sit on, maize under deep eaves. Two low floors under thatch, tiles or old tin. */
function houseMud(h,k){
  const v=-h.back, w=h.W, o=HB.o, gh=h.shop?2.9:2.45, n=Math.max(1,Math.round(w/2.2)), door=randi(0,n-1), c=hcol(pick([0xffffff,0xfff2dc,0xf2e6d6,0xffe9c8])), roof=pick(['thatch','thatch','tiles','cgirust']), reach=rand(1.15,1.4), RED=hcol(0xa8502e);
  if(h.shop) hFront(v,h.z(0),h.z(w),0,gh,'mudwall',c,null,0,1,0,1,.72); else{for(let i=0;i<n;i++) hFront(v,h.z(w*i/n),h.z(w*(i+1)/n),.2,gh,i===door?'muddoor':'mudwin',c,i===door?null:litOr(h.litP)); hBox(v,v+.75,.1,.5,h.zn,h.zf,'white',RED,false,hcol(0xb8623c)); if(Math.random()<.6) sitter(k,v+.6,.5,h.z(w*rand(.2,.8)),{topi:Math.random()<.5}); else k.cyl(.17,.34,0xb8783a,hX(v+.45),.67,h.z(w*.8),8,0,0,0,.7);}
  hSideWall(h,v,0,gh,'mudwall',c,.75); const H=gh+1.95; for(let i=0;i<n;i++) hFront(v,h.z(w*i/n),h.z(w*(i+1)/n),gh,H,'mudwin',c,litOr(h.litP),0,1,.3,1); for(const a of [0,-3.1]) hSide(v+a-3.1,v+a,h.zn,gh,H,h.openSide?'mudwin':'mudwall',c,null,0,1,.4,1); hBox(v,v+.16,gh-.07,gh+.07,h.zn,h.zf,'logs',hcol(0x9a7a5a),true);
  eaveRoof(h,v,H,reach,roof==='thatch'?2.0:1.6,roof,roof==='thatch'?hcol(pick([0xf2e8d0,0xe0d2b0,0xd8c8a8])):hcol(pick([0xeadfd6,0xf6ece4])),'mudwall',c,roof==='thatch'?hcol(0xb89a64):WOOD_T);
  for(let i=0;i<6;i++) if(i%3!==2||Math.random()<.5) k.cyl(.07,.55,i%2?0xe8b23a:0xf0c456,hX(v+reach-.28),H-.72,h.z(w*(i+.7)/6.6),5,0,0,0,.55); if(Math.random()<h.washP) washing(v+reach-.1,v+.05,H-.5,h.zn-.2,k); return H;
}
/** An old plastered house from grandfather's time: tall wooden windows with curtains and pots in them, a good front door, tiles or tin above. The windows and doors are photographs (OldTURK34's "Big retro vibe"). */
function houseOld(h,k){
  const v=-h.back, w=h.W, t=hcol(h.tint), T=hcol(h.accent), st=randi(0,9), st2=Math.random()<.3?randi(0,9):st, n=Math.max(1,Math.floor((w-.3)/1.3)), m=Math.max(1,Math.round(w/2.5)), fh=h.fh, pane=(z,y,hh,cell,lit,q=.92)=>{const a=h.z(z-q/2), b=h.z(z+q/2); hFront(v+.05,a,b,y,y+hh,cell,WHITE_T,lit);};
  const wall=(y0,y1,sb=1)=>{for(let i=0;i<m;i++) hFront(v,h.z(w*i/m),h.z(w*(i+1)/m),y0,y1,'plain',t,null,0,1,0,1,sb);};
  wall(0,h.gh,.78); hSideWall(h,v,0,h.gh,'plain',t,.75); if(!h.shop){const d=randi(0,n-1); for(let i=0;i<n;i++){const z=w*(i+.5)/n; if(i===d){pane(z,.22,2.4,'rd'+randi(0,9),null,1.0); hBox(v,v+.5,.05,.22,h.z(z-.75),h.z(z+.75),'concrete',GREY_T);} else pane(z,.75,1.95,'rw'+st,litOr(h.litP),.86);} hBox(v,v+.12,h.gh-.5,h.gh-.36,h.zn,h.zf,'white',T,true);}
  for(let i=1;i<h.fl;i++){const y0=h.gh+(i-1)*fh, y1=y0+fh, deep=i===1&&Math.random()<.6; wall(y0,y1); hSideWall(h,v,y0,y1,'plain',t); hBox(v,v+.14,y0-.1,y0+.05,h.zn,h.zf,'white',T,true);
    for(let j=0;j<n;j++){const z=w*(j+.5)/n; pane(z,y0+(deep?.06:.42),2.1,'rw'+(i%2?st:st2),litOr(h.litP),.84); if(!deep){hBox(v,v+.22,y0+.32,y0+.42,h.z(z-.55),h.z(z+.55),'white',T,true); if(Math.random()<.35) plants(k,v+.16,y0+.4,h.z(z-.35),h.z(z+.35),2);}}
    if(deep){hBox(v,v+.8,y0-.12,y0,h.zn,h.zf,'planks',WHITE_T,true); hStrip(h,v+.8,y0,y0+.9,'rail',T); hSide(v,v+.8,h.zn,y0,y0+.9,'rail',T,null,0,.4); if(Math.random()<h.washP) washing(v+.75,v+.06,y0+2.2,h.zn-.14,k);}}
  const H=h.gh+(h.fl-1)*fh; if(Math.random()<.65) eaveRoof(h,v,H,.75,1.5,pick(['tiles','cgirust']),hcol(pick([0xeadfd6,0xf6ece4])),'plain',t); else{hBox(v,v+.3,H-.14,H+.06,h.zn,h.zf,'white',T,true); hStrip(h,v+.04,H+.06,H+.95,'baluster',WHITE_T); hSide(v-6.2,v+.04,h.zn,H,H+.95,'plain',t,null); hUp(v-6.2,v,h.zn,h.zf,H,'concrete',GREY_T); roofThings(h,k,H,t);} return H;
}
const HOUSES={mud:houseMud,old:houseOld,cement:houseCement,bare:houseCement,office:houseCement,newar:houseNewar,rana:houseRana,tibetan:houseTibetan,shed:houseShed};

/* ----- what each street is made of ----- mix: kinds and how common; fl: floors; P: paint; two: chance of a second, thin house in the slot */
const PAINT={old:[0xf3e2bd,0xe9c9a8,0xcfe0d4,0xf1efe4,0xdcb9a0,0xbfd2dc,0xe6cf92,0xe8c4c0],city:[0xe3c592,0xd8987a,0xcf9c4c,0x9fc2a4,0x8fb4cf,0xb9a6cc,0xe8e0cc,0xc27f68,0xbcc47e,0xe6c466,0x7fb3aa,0xd9b48c,0xe6a9a0],
  hotel:[0xe6cc98,0xd88a66,0xb9d0b0,0xe8dcc0,0xc8a0a8,0x8fb0c4,0xd8a850,0xe9e2d0],office:[0xe2ddd2,0xc9d2d6,0xe3d2b2,0xcfcabd,0xb9c6c4,0xd8c0b0],rana:[0xffffff,0xfdf4e0,0xf6e8c8,0xf3ddd0,0xf7f3ea],
  kora:[0xffffff,0xfff4de,0xf2d8b4,0xe9c2a0,0xf6ead0,0xffffff,0xe6cf9a],brick:[0xffffff,0xf0e0d4,0xe2cfc4,0xfff0e2,0xd8c4ba],dusty:[0xc8b48e,0xb9a488,0xa8b09c,0xc09a7c,0xb4b0a4,0x9fb0b4]};
const TRIM=[0xf4efe4,0xf4efe4,0xf4efe4,0x8a3a2c,0xb5aea2,0x4a7a8a,0xd9c9a0];
const STREET={
  gaun:{mix:{mud:6.4,newar:1.9,old:1.3},P:PAINT.old,fl:[2,3],two:.5,green:.5,washP:.4,gap:.07},   // a village street: Tokha, Kirtipur (06f-quarters.js)
  start:{mix:{cement:5,newar:1.6,office:1.2,old:1.6},P:PAINT.hotel,fl:[3,5],two:.75,green:.4,washP:.12,blade:.62,alley:.14},
  samakhusi:{mix:{cement:5.4,bare:3,old:1},P:PAINT.city,fl:[3,5],two:.8,green:.3,washP:.42,blade:.12,alley:.1},
  thamel:{mix:{cement:4.8,newar:1.3,office:1.8,old:1.4},P:PAINT.hotel,fl:[3,5],two:.7,green:.2,washP:.05,blade:.7,alley:.12},
  asan:{mix:{newar:7.4,cement:.8,old:1.8},P:PAINT.city,fl:[3,4],two:.6,green:.25,washP:.2,alley:.1,reach:[1.0,1.35]},
  putali:{mix:{office:6,cement:3.6,bare:.4},P:PAINT.office,fl:[4,6],two:.55,green:.1,washP:.04,blade:.2,boards:.85},
  bandh:{mix:{office:5,cement:4,bare:.6},P:PAINT.office,fl:[3,5],two:.5,green:.2,washP:.05,blade:.1,boards:.4},
  dharahara:{mix:{rana:7,office:1.4,cement:.9,old:1},P:PAINT.rana,fl:[3,4],two:.45,green:.1,washP:.02,blade:.16},
  foot:{mix:{cement:4.4,bare:2.5,office:1.3,old:1.6},P:PAINT.city,fl:[2,4],two:.7,green:.3,washP:.25,blade:.12},
  kalanki:{mix:{cement:3.4,bare:3,shed:2.6,office:1},P:PAINT.dusty,fl:[2,4],two:.6,green:.1,washP:.15,gap:.18},
  raniban:{mix:{cement:8,bare:2},P:PAINT.city,fl:[2,4],two:0,green:.7,washP:.35},
  boudha:{mix:{tibetan:1},P:PAINT.kora,fl:[3,4],two:.6,green:.4,washP:0},
};
/** The street a slot belongs to: a tour stage where the zone is shared (Thamel by day, by night, Samakhusi), else the zone. */
function streetOf(d){const pq=quarterAt(d); if(pq&&pq.q.st) return pq.q.st;   // a quarter with houses of its own (06f-quarters.js)
  const key=ZONES[zoneAt(d)].key, id=TOUR[stageAt(d)].id; return key==='thamel'?id:key==='newroad'?(atFoot(d)?'foot':id):key==='ring'?'kalanki':key;}
/** Splits a slot into houses before it is placed: its length, where the shop stands (s.c, from the near end), and the plots.
 *  A landmark (06c-landmarks.js) takes one empty slot of its own, and the slots before it are cut to end where it begins. */
function planSlot(s,d){
  const g=landmarkGap(s.side,d); s.plots=null; s.lm=g.L||null; s.tight=false; s.openSide=!g.L&&!!landmarkGap(s.side,d-.4).L;   // the first house after a landmark
  if(g.L){s.len=g.left; s.c=s.len/2; return;}
  if(g.R<4.2){s.tight=true; s.len=g.R; s.c=g.R/2; s.plots=[{a:-g.R/2,b:g.R/2}]; return;}   // no room for a shop (only after a jump along the tour)
  const st=STREET[streetOf(d+3)], fit=g.R<8.7?g.R:g.R<13.2?g.R/2:0; s.len=fit||rand(5.6,8); s.c=s.len/2; if(!st||!st.two) return;
  let w1=rand(4.15,4.9), w2=0; const r=Math.random(), near=Math.random()<.5;
  if(fit){w2=fit-w1; if(w2<1.3||w2>1.75&&w2<2.2){w1=fit; w2=0;}}
  else w2=r<st.alley?rand(1.3,1.7):r<st.alley+st.two||!st.alley&&r<st.two?rand(2.3,3.5):0;
  s.len=w1+w2; s.c=near?w2+w1/2:w1/2; s.plots=[{a:-w1/2,b:w1/2,main:true}]; if(w2) s.plots.push({a:near?w1/2:-w1/2-w2,b:near?w1/2+w2:-w1/2,alley:w2<1.8});
}
/** Builds every house in a slot. Returns the signs they carry (drawn by SIGN_INST). */
function buildHouses(s,k,sid,hasShop){
  const st=STREET[sid], signs=[]; HB.n=HB.i=0; HB.o=-s.side; if(SQUARES[sid]) SQUARES[sid](s,k,sid); if(!st) return signs;
  hUp(-3,.6,s.c-s.len,s.c,.235,'concrete',hcol(0x8a8276));   // the ground between the pavement and the front steps
  const plots=s.plots||[{a:s.c-s.len,b:s.c,main:true}];
  for(const p of plots){
    if(p.alley){galli(p,k,st); continue;}
    if(st.gap&&Math.random()<st.gap&&!hasShop) continue;
    const kind=weighted(st.mix), W=p.b-p.a, o=HB.o, shop=p.main&&hasShop, pal=kind==='newar'?PAINT.brick:kind==='old'?PAINT.old:kind==='rana'?PAINT.rana:st.P;
    const h={kind,W,zn:p.b,zf:p.a,shop,bare:kind==='bare',tint:kind==='bare'?0xb4ada0:pick(pal),accent:pick(TRIM),green:st.green,washP:st.washP,litP:sid==='bandh'?.25:kind==='office'?.35:.5,
      back:shop?0:p.main?rand(0,.25):rand(.05,.6),fl:randi(st.fl[0],st.fl[1]),gh:kind==='newar'?2.75:kind==='rana'?3.7:3.35,fh:kind==='newar'?2.3:kind==='rana'?3.45:rand(2.85,3.1),z:m=>o>0?p.b-m:p.a+m,openSide:s.openSide&&p.b>=s.c-.01};
    if(shop&&kind==='newar') h.gh=3.0; if(kind==='old'&&sid!=='gaun') h.fl=Math.max(3,Math.min(4,h.fl)); if(sid==='kalanki') h.back=rand(.3,1.3); if(sid==='raniban') h.back=shop?0:.9; if(st.reach) h.reach=rand(st.reach[0],st.reach[1]); if(sid==='boudha') h.red=Math.random()<.1;
    if(!p.main&&kind!=='newar'&&Math.random()<.3) h.fl=Math.max(2,h.fl-1);
    const H=HOUSES[kind](h,k);
    houseSigns(h,st,sid,signs,H);
  }
  return signs;
}
/** A galli: the narrow gap between two houses, its walls lined with pipes and posters, going back into the dark. */
function galli(p,k,st){
  const w=p.b-p.a, zl=HB.o>0?p.b:p.a, zr=HB.o>0?p.a:p.b; hFront(-5.6,zl,zr,0,9,'plain',hcol(0x4a443c),null); hUp(-6,0,p.a,p.b,.26,'concrete',hcol(0x8a8276));
  const z=(p.a+p.b)/2; for(let i=0;i<2;i++){const y=3.4+i*1.3; hBox(-5,-.4-i,y,y+.05,p.b,p.a,'white',DARK_T,true);}
  if(Math.random()<.6){const c=pick([0x8a1c1c,0x1c2a4a,0x1c1c1e,0x5a5e62]); motorbike(k,hX(-.5),.25,z,c,HB.o>0?Math.PI/2:-Math.PI/2);}
}
/** A parked motorbike (two wheels in every three on these roads), about 250 triangles. ry 0: along the street. */
function motorbike(k,x,y,z,c,ry=0){
  if(k.copy(modelPaint('bike',{len:1.95},'p'+c,reds(c)),x,y,z,ry)) return;
  const C=Math.cos(ry), S=Math.sin(ry), at=(dx,dz)=>[x+dx*C+dz*S,z-dx*S+dz*C], bx=(w,h,d,col,dx,dy,dz,rx=0)=>{const [a,b]=at(dx,dz); k.box(w,h,d,col,a,y+dy,b,rx,ry,0);};
  for(const dz of [-.6,.6]){const [a,b]=at(0,dz); k.cyl(.29,.1,0x1a1a1a,a,y+.29,b,9,0,ry,Math.PI/2); k.cyl(.15,.12,0x9a9ea2,a,y+.29,b,6,0,ry,Math.PI/2);}
  bx(.22,.24,.46,c,0,.76,-.12); bx(.26,.1,.72,0x18181a,0,.84,.36); bx(.2,.3,.4,0x4a4e52,0,.46,-.02); bx(.2,.18,.42,c,0,.64,.5); bx(.07,.62,.07,0x7a7e82,0,.62,-.56,.28); bx(.66,.04,.05,0x2a2a2c,0,1.0,-.44); bx(.2,.2,.12,0xd8dce0,0,.86,-.62); bx(.1,.1,.6,0xa8acb0,.14,.3,.42);
}
/** Boards on the houses: Thamel's hang out over the pavement facing you; Putalisadak's are stacked up the front, floor on floor. */
function houseSigns(h,st,sid,out,H){
  const v=-h.back, put=(set,w,ht,x,y,z,ry)=>{const ms=SIGN_MATS[set]; if(ms) out.push({m:pick(ms),w,h:ht,x,y,z,ry});}, face=HB.o*Math.PI/2, zc=(h.zn+h.zf)/2;
  if(st.blade&&Math.random()<st.blade){const n=H>9&&Math.random()<.4?2:1; for(let i=0;i<n;i++){const y=3.9+i*1.75+rand(0,.3), z=h.zn-.25, w=.92, ht=1.16; if(y+ht/2>H-.3) break; hBox(v+.1,v+.18+w,y-ht/2-.05,y+ht/2+.05,z-.12,z-.02,'white',DARK_T,true); put(sid==='thamel'&&Math.random()<.6?'bladeNight':sid==='start'||sid==='thamel'?'blade':'bladeCity',w,ht,hX(v+.14+w/2),y,z+.0,0);}}
  if(h.openSide&&st.mix.cement&&h.kind!=='newar'&&h.kind!=='rana') put('wall',3.6,2.2,hX(v-1.95),2.1,h.zn+.03,0);   // an advertisement painted on the bare side wall
  if(st.boards&&h.W>2.2) for(let i=1;i<Math.min(h.fl,5);i++) if(Math.random()<st.boards){const y=h.gh+(i-1)*h.fh+.16, w=Math.min(h.W-.3,3.2), ht=w*.262; hBox(v,v+.2,y-ht/2-.04,y+ht/2+.04,zc-w/2-.04,zc+w/2+.04,'white',DARK_T,true); put('study',w,ht,hX(v+.22),y,zc,face);}
  if(h.kind==='mud') return; const own={asan:'asan',gaun:'suburb',samakhusi:'suburb',boudha:'kora',foot:'suburb',kalanki:'suburb',start:'lane',thamel:'lane',dharahara:'lane',bandh:'lane',putali:'study'}[sid];
  if(!h.shop&&own&&h.W>1.9&&h.kind!=='shed'&&Math.random()<(sid==='asan'?.55:.8)){const w=Math.min(h.W-.3,2.6), ht=w*.262, y=sid==='asan'?2.62:2.98; put(own,w,ht,hX(v+.2),y,zc,face); hBox(v,v+.18,y-ht/2-.03,y+ht/2+.03,zc-w/2-.03,zc+w/2+.03,'white',DARK_T,true);}
}

/* ----- one mesh for the whole slot ----- */
const _sc=new THREE.Color(), _sn=new THREE.Matrix3(), _sv=new THREE.Vector3(), WHITE_UV=[HC.white[0]+HC.white[2]/2,HC.white[1]+HC.white[3]/2];
/** Joins kit parts and keeps the pictures of those that have one (mergeParts would drop them). */
function partsGeometry(parts){const n=HB.n, i=HB.i; HB.n=HB.i=0; const g=slotGeometry([],parts); HB.n=n; HB.i=i; return g;}
/** Joins the houses just built (HB), ready-merged geometries (`done`, copied as they are) and loose kit parts into one geometry. */
function slotGeometry(done,parts){
  let nv=HB.n, ni=HB.i; for(const g of done){nv+=g.attributes.position.count; ni+=g.index.count;} for(const p of parts){const c=p.g.attributes.position.count; nv+=c; ni+=p.g.index?p.g.index.count:c;}   // flip: a mirrored copy, for a pond (06h-water.js)
  const P=new Float32Array(nv*3), N=new Float32Array(nv*3), C=new Float32Array(nv*3), U=new Float32Array(nv*2), L=new Uint8Array(nv*3), I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
  P.set(HB.P.subarray(0,HB.n*3)); N.set(HB.N.subarray(0,HB.n*3)); C.set(HB.C.subarray(0,HB.n*3)); U.set(HB.U.subarray(0,HB.n*2)); L.set(HB.L.subarray(0,HB.n*3)); I.set(HB.I.subarray(0,HB.i));
  let vo=HB.n, io=HB.i; for(let i=vo*2;i<nv*2;i+=2){U[i]=WHITE_UV[0]; U[i+1]=WHITE_UV[1];}
  for(const g of done){const a=g.attributes; P.set(a.position.array,vo*3); N.set(a.normal.array,vo*3); C.set(a.color.array,vo*3); if(a.uv) U.set(a.uv.array,vo*2); const J=g.index.array; for(let i=0;i<J.length;i++) I[io+i]=J[i]+vo; io+=J.length; vo+=a.position.count;}
  for(const p of parts){const A=p.g.attributes.position, B=p.g.attributes.normal, K=p.c===null?p.g.attributes.color:null; _sn.getNormalMatrix(p.m); if(!K) _sc.set(p.c);
    const T=p.cell&&HC[p.cell], V=T&&p.g.attributes.uv, leafy=p.cell==='leaf'; for(let i=0;i<A.count;i++){const q=(vo+i)*3; _sv.fromBufferAttribute(A,i).applyMatrix4(p.m); P[q]=_sv.x;P[q+1]=_sv.y;P[q+2]=_sv.z; _sv.fromBufferAttribute(B,i).applyMatrix3(_sn).normalize(); N[q]=_sv.x;N[q+1]=_sv.y;N[q+2]=_sv.z;
      if(V){U[(vo+i)*2]=T[0]+V.getX(i)*T[2]; U[(vo+i)*2+1]=T[1]+V.getY(i)*T[3];}   // a part with a picture of its own (Kit.as)
      if(leafy){const s=1.48+.38*_sv.y; C[q]=_sc.r*s;C[q+1]=_sc.g*s;C[q+2]=_sc.b*s;} else if(K){C[q]=K.getX(i);C[q+1]=K.getY(i);C[q+2]=K.getZ(i);}else{C[q]=_sc.r;C[q+1]=_sc.g;C[q+2]=_sc.b;} if(p.turn){N[q]*=-1;N[q+1]*=-1;N[q+2]*=-1;} if(p.flip){N[q+1]*=-1; C[q]*=.72;C[q+1]*=.72;C[q+2]*=.72;}}
    if(p.g.index){const J=p.g.index; for(let i=0;i<J.count;i++) I[io+i]=J.getX(i)+vo; io+=J.count;}else{for(let i=0;i<A.count;i++) I[io+i]=vo+i; io+=A.count;} if(p.flip) for(let i=io-(p.g.index?p.g.index.count:A.count);i<io;i+=3){const t=I[i+1]; I[i+1]=I[i+2]; I[i+2]=t;} vo+=A.count;}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setAttribute('uv',new THREE.BufferAttribute(U,2)); g.setAttribute('lit',new THREE.BufferAttribute(L,3,true));
  g.setIndex(new THREE.BufferAttribute(I,1)); if(nv) g.computeBoundingSphere(); return g;
}
