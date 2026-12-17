// Kathmandu Dash: Momo Run — rivers, ponds and villages. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   6i. RIVERS, PONDS AND VILLAGES
   The Valley's water where it really runs: the Bishnumati below Swayambhu, the Bhacha Khusi out of Raniban, the Samakhusi
   in its stone channel, the Dhobi Khola, the Bagmati into Patan and past Pashupati; Balaju's twenty-two spouts, Kamal Pokhari,
   Taudaha. A river crosses the road as two landmarks, one on each side, so each keeps its own houses clear; only one has the name.
   What they are built with is in 06h-water.js.
   ===================================================================== */
/** A model with a picture of its own beside the road (its own draw call). */
function texModel(g,id,fit,x,y,z,ry=0){const m=modelMesh(id,fit); if(!m) return false; m.position.set(x,y,z); m.rotation.y=ry; g.add(m); return true;}
/** Stone steps going down away from the road (dir -1) or towards it (1): n of them side by side along the road. */
function stoneSteps(k,v,y,z,h,n=1,dir=-1){const w=h*.53/.72*.98, l=h/.72; for(let i=0;i<n;i++) if(!k.model('steps',{h},hX(v),y,z+(i-(n-1)/2)*w,HB.o*dir*Math.PI/2)){for(let j=0;j<5;j++) k.box(l/5,h*(j+1)/5,w,0x9a9488,hX(v)+HB.o*dir*-(l*.5-(j+.5)*l/5),y+h*(j+1)/10,z+(i-(n-1)/2)*w).as('emb');}}
/** A row of houses whose fronts face you as you come, along a river bank (v0 the far end, v1 the near one). */
function sideRow(k,v0,v1,z,{P=PAINT.brick,newar=false,lo=3,hi=4,y=.2}={}){
  let v=v1; while(v>v0+2){const w=Math.min(rand(4.4,6.4),v-v0), n=randi(lo,hi), zz=z-rand(0,.9), c=hcol(pick(P)), bare=!newar&&Math.random()<.22, fh=newar?2.45:3.0, a=v-w+.08, m=Math.max(1,Math.round(w/2.6)), top=y+n*fh;
    for(let f=0;f<n;f++){const y0=y+f*fh, cells=newar?(f?['nSan','nTiki','nPair']:['nBrick','nBlue']):bare?['brickWin','brick']:f?['mWin2','mWin3','mBalc','mTall']:['mWin2','shutter','mGlass'], q=pick(cells), wide=q==='mBalc'||q==='nSan'; if(wide) hSide(a,v,zz,y0,y0+fh,q,c,Math.random()<.5?pick(LAMP):null); else for(let i=0;i<m;i++) hSide(lerp(a,v,i/m),lerp(a,v,(i+1)/m),zz,y0,y0+fh,q,c,Math.random()<.45?pick(LAMP):null);
      if(!newar){k.box(w-.05,.12,.5,0xe4ddd0,hX((a+v)/2),y0+fh-.06,zz+.2); if(f&&Math.random()<.45){k.box(w*.6,.08,.9,0xd8d2c6,hX((a+v)/2),y0+.04,zz+.45); for(let i=0;i<=8;i++) k.box(.03,.85,.03,0x5a6064,hX(lerp((a+v)/2-w*.29,(a+v)/2+w*.29,i/8)),y0+.48,zz+.86); k.box(w*.6,.05,.05,0x5a6064,hX((a+v)/2),y0+.92,zz+.86); if(Math.random()<.5) washing(v-.6,v-w*.7,y0+1.9,zz+.8,k);}}}
    tFront(v,zz-5,zz,y,top,newar?'nBrick':bare?'brick':'plain',c,2.6); if(newar) hipRoof((a+v)/2,zz-2.6,w/2+.7,.3,top-.15,top+1.7,'tiles',hcol(0xe8ddd4),WOOD_T,3.3,.4); else{hBox(a,v,top,top+.7,zz-5,zz,bare?'brick':'plain',c); if(Math.random()<.7) roofTank(k,a+rand(1,w-1),top+.5,zz-1.6,true); if(Math.random()<.4) clothesline(k,a+.4,zz-.6,v-.4,zz-.6,{y:top+1.9,g:top,poles:true});}
    v-=w;}
}
/** The road's own bridge over a river: a low wall with a rail on it, where the water goes under. */
function parapet(k,z0,z1,c=0xd8d2c4,rail=0x3f6f5a){block(-.34,-.04,.25,.78,z0,z1,'concrete',hcol(c),2.4,'concrete',hcol(0xe8e2d4)); for(let z=z0;z<=z1+.01;z+=(z1-z0)/Math.max(2,Math.round((z1-z0)/2.2))) k.box(.3,1.15,.3,c,hX(-.19),.82,z); for(const y of [.98,1.2]) kerb(k,.06,.06,z0,z1,rail,hX(-.19),y);}
/** Railings along a riverside pavement. */
const riverRail=(k,z0,z1,c=0x3f6f5a,v=-.15)=>railing(k,v,z0,z1,c,1.0,1.25);

/* ----- the village ----- */
/** A farmhouse of mud and timber: red clay below, cream above, a porch to sit on, and a roof of thatch, tiles or old tin. Its front looks at the road. */
function gaunHouse(k,v,z,{w=6.4,d=4.4,y=.2,roof='thatch',floors=2,life=true}={}){
  const o=HB.o, a=z-w/2, b=z+w/2, y0=y+.42, L=o>0?b:a, R=o>0?a:b, n=Math.max(3,Math.round(w/2.15)), mid=Math.floor(n/2), x=hX(v), RED=hcol(0xa8502e), edge=roof==='thatch'?hcol(0x8a6c3c):WOOD_T, rc=roof==='thatch'?hcol(0xf2e8d0):roof==='tiles'?hcol(0xeadfd6):hcol(0xf4eee6);
  block(v-d,v+1.25,y-.3,y0,a-.15,b+.15,'white',RED,3,'concrete',hcol(0xb8623c));   // the clay porch
  for(let i=0;i<n;i++) hFront(v,lerp(L,R,i/n),lerp(L,R,(i+1)/n),y0,y0+2.3,i===mid?'muddoor':i===0||n>3?'mudwin':'mudwall',WHITE_T,i===mid?null:pick(LAMP)); tSide(v-d,v,b,y0,y0+2.3,'mudwall',WHITE_T,2.5);
  let t=y0+2.3; if(floors>1){for(let i=0;i<n;i++) hFront(v,lerp(L,R,i/n),lerp(L,R,(i+1)/n),t,t+1.7,'mudwin',WHITE_T,pick(LAMP),0,1,.36,1); const m=Math.max(1,Math.round(d/2.5)); for(let i=0;i<m;i++) hSide(lerp(v-d,v,i/m),lerp(v-d,v,(i+1)/m),b,t,t+1.7,'mudwall',WHITE_T,null,0,1,.42,1);
    k.box(1.0,.12,w+.2,0xc8b090,x+o*.45,t+.02,z).as('logs'); for(let i=0;i<=9;i++) k.box(.05,.72,.05,0x6a4428,x+o*.9,t+.42,lerp(a+.1,b-.1,i/9)); k.box(.07,.07,w,0x5a3820,x+o*.9,t+.8,z); t+=1.7;}
  hipRoof(v-d/2+.2,z,d/2+1.15,.1,t-.42,t+1.45,roof,rc,edge,w/2+.75,w/2-.3); if(roof==='thatch') k.box(.5,.24,w-.4,0xc8a868,hX(v-d/2+.2),t+1.45,z).as('thatch');
  for(let i=0;i<4;i++) k.cyl(.075,t-y0-.1,0x5a3a24,x+o*1.1,(t+y0)/2-.1,lerp(a+.25,b-.25,i/3),6);
  if(!life) return; for(let i=0;i<7;i++) k.cyl(.07,.5,i%3?0xe8b23a:0xf0c456,x+o*1.02,t-.75+(i%2)*.05,lerp(a+.5,b-.5,i/6),5,0,0,0,.55);   // maize under the eaves
  k.cyl(.45,.05,0xc8a060,x+o*.75,y0+.04,z-w*.3,10); k.cyl(.38,.04,pick([0xb8301f,0xe3bd3a,0xd8cfb8]),x+o*.75,y0+.08,z-w*.3,10); if(Math.random()<.7) sitter(k,v+1.0,y0,z+w*.28,{topi:Math.random()<.6}); if(Math.random()<.6) k.cyl(.17,.3,0xb8783a,x+o*.5,y0+.15,z+w*.42,8,0,0,0,.7);
}
function haystack(k,x,y,z,s=1){k.cyl(1.0*s,1.3*s,0xf2e2b8,x,y+.65*s,z,9,0,0,0,.92).as('thatch'); k.cone(1.3*s,1.5*s,0xf6e8c2,x,y+2.0*s,z,9).as('thatch'); k.cyl(.05,.7*s,0x8a6a42,x,y+2.9*s,z,4);}
function dryWall(v,z0,z1,h=.7,y=.15){tFront(v,z0,z1,y,y+h,'cobble',hcol(0xe0d8c8),2.2); tSide(v-.45,v,Math.max(z0,z1),y,y+h,'cobble',hcol(0xd0c8b8),2); flat(v-.45,v,z0,z1,y+h,'concrete',STONE);}
/** A field of young mustard or wheat in rows; gold: in flower. */
function field(k,v0,v1,z0,z1,y,gold=false){const a=Math.max(1,Math.round((v1-v0)/3)), b=Math.max(1,Math.round((z1-z0)/3)); for(let i=0;i<a;i++) for(let j=0;j<b;j++) flat(lerp(v0,v1,i/a),lerp(v0,v1,(i+1)/a),lerp(z0,z1,j/b),lerp(z0,z1,(j+1)/b),y,'crop',gold?hcol(0xfff0a0):WHITE_T); if(gold) for(let i=0;i<(v1-v0)*(z1-z0)*.5;i++) k.leaf(rand(.14,.26),pick([0xf2d23a,0xe8c42a,0xb8c84a]),hX(rand(v0,v1)),y+.2,rand(z0,z1),0,1.2,.8,1.2);}
function bamboo(k,x,y,z,s=1){for(let i=0;i<8;i++){const a=i*2.4, r=rand(.1,.6)*s, h=rand(4,6)*s, t=rand(.06,.2), X=x+Math.cos(a)*r, Z=z+Math.sin(a)*r; k.cyl(.045*s,h,pick([0x8fa84e,0x9fb45a,0x7f9a44]),X+Math.cos(a)*t*h/2,y+h/2,Z+Math.sin(a)*t*h/2,5,Math.sin(a)*t,0,-Math.cos(a)*t); k.leaf(rand(.5,.8)*s,pick([0x8fae4a,0x7f9e42,0xa2ba58]),X+Math.cos(a)*t*h*.95,y+h*.93,Z+Math.sin(a)*t*h*.95,0,1,1.3,1);}}
/** Hens, a goat or two, a cow on a rope. */
function farmyard(k,v,z,y=.2){for(let i=0;i<4;i++) k.model('hen',{h:.48},hX(v+rand(-1.2,1.2)),y,z+rand(-1.4,1.4),rand(0,6));}

/* ----- rivers ----- */
/** The Bishnumati, coming down past the foot of Swayambhu (left of the road) under its old mossy bridge. */
function bishnumatiUp(k,L,gk,g){
  const r=river([[-9.5,27],[-9.6,16],[-9.2,6],[-7.4,-3],[-2,-9.4],[6,-11.5]],{w:7,y:-1.2,foam:t=>.15+.5*t,flow:1.5}); groundRound(r,-26,0,-25,25,.17,'grass',GRASS,6.2);
  if(!texModel(g,'archbridge',{w:5.2},hX(-9.6),-4.15,12.5,Math.PI/2)) for(const s of [-1,1]) k.box(13,.5,.4,0x8a6a5a,hX(-9),.9,12.5+s*1.6).as('mossbrick');
  block(-17.6,-16.2,-.2,1.3,9.9,15.1,'mossbrick',WHITE_T,2); block(-2.9,-1.5,-.2,1.3,9.9,15.1,'mossbrick',WHITE_T,2); for(const z of [11.3,13.4]) person(k,hX(z>12?-6.5:-11.5),1.52,z,pick(CLOTH),{ry:z>12?HB.o*1.57:-HB.o*1.57,woman:z>12});
  stoneSteps(k,-3.6,-1.15,3.2,1.35,3); for(const [v,z,ry] of [[-4.9,4.6,HB.o*1.57],[-5.1,1.4,HB.o*1.9]]) washerwoman(k,hX(v),-1.02,z,ry); person(k,hX(-1.3),.2,5.6,pick(CLOTH),{woman:true,ry:-.4});
  clothesline(k,-1.5,-13,-9.5,-14.5); clothesline(k,-2.2,-16.5,-10.5,-18); clothesline(k,-1.4,20.5,-4.4,19.5); riverEdge(k,r,26); parapet(k,-16,-5); riverRail(k,-4.4,25); riverRail(k,-25,-16.6);
  sideRow(k,-26,-13.5,-17.5,{P:PAINT.brick,newar:true,lo:3,hi:3}); backRow(k,21,-8,25,{kind:'cement'}); trees(k,-15.5,-8,8,4,1.8,2.6); for(const [v,z,s] of [[-1.6,-20.5,1.7],[-13.6,17.5,2.0],[-1.5,21.6,1.2]]) tree(k,hX(v),.2,z,s);
  ducks(k,hX(-9.4),-1.2,4,4,1.4); for(const [v,z] of [[-5.8,-14.2],[-7.4,-19.6]]) visitor(k,hX(v),.2,z,rand(-1,1),pick(['child','local'])); farmyard(k,-5,-21);
}
/** ... and going on to the right of it, under the hanging footbridge of Kankeshwori. */
function bishnumatiDown(k,L,gk,g){
  const r=river([[6,-8.5],[-2,-10],[-7.6,-14],[-9.4,-20],[-9.4,-28]],{w:7,y:-1.2,foam:t=>.45-.3*t,flow:1.5}); groundRound(r,-26,0,-25,25,.17,'grass',GRASS,6.2);
  const at=suspensionBridge(k,-2.4,-16.4,-21.5,.95); for(const [t,d] of [[.3,-.2],[.62,.25]]){const [x,y,z]=at(t,d); person(k,x,y,z,pick(CLOTH),{ry:HB.o*(t<.5?1.57:-1.57)});}
  flat(-12,0,-2.5,25,.2,'cobble',hcol(0xd8ccb8)); newarTemple(k,-6.4,9.4,1.5,{steps:2,sh:.3,roofs:2,h:2.4,gold:1,reach:1.1}); for(const s of [-1,1]) stoneLion(k,hX(-3.5),.2,9.4+s*1.1,.6,FACE(),0xa39c90); garland(k,[hX(-4.85),2.5,8.2],[hX(-4.85),2.5,10.6]);
  backRow(k,12,-1.5,25,{}); clothesline(k,-1.6,2.6,-8.6,1.6); clothesline(k,-1.8,17.4,-9.6,17); clothesline(k,-2.2,20.6,-9.6,20.2); ghat(-1.2,-4.6,-7.6,-2.5,.2,-1.1);
  washerwoman(k,hX(-4.4),-1.0,-4.4,HB.o*1.57); parapet(k,-15,-4.6); riverRail(k,-25,-15.6); riverEdge(k,r,16); tree(k,hX(-1.5),.2,14.2,1.7); tree(k,hX(-13.5),.2,-9,2.4); trees(k,-16,-25,-8,4,2,2.8); backRow(k,22,-25,-2,{kind:'cement'});
  for(const [v,z,q] of [[-3,5.4,'devotee'],[-2.4,12.4,'local'],[-4.6,19,'child'],[-3.4,18.9,'child']]) visitor(k,hX(v),.2,z,rand(-1.6,1.6),q); farmyard(k,-5,15); ducks(k,hX(-9.3),-1.2,-25,3,1);
}
/** The Dhobi Khola between its embankments at Bijuli Bazar, a street of houses looking down on it from each side. */
function khola(k,up,{newar=false,w=10,y=-1.5,bend=0,c=0x5a7468,foam=.2}={}){
  const s=up?1:-1, r=river(up?[[-40,3+bend],[-22,2+bend*.5],[-8,0],[6,0]]:[[6,0],[-8,0],[-22,-2-bend*.5],[-40,-3-bend]],{w,y,near:'wall',far:'wall',top:.2,flow:1.2,foam,c,step:2.6}), z1=-w/2-.7;
  for(const [a,b] of [[w/2+.5+(up?3+bend:0),20],[-20,-w/2-.5-(up?0:3+bend)]]) flat(-30,0,a,b,.18,'concrete',hcol(0xa39a8c)); return Object.assign(r,{s,z1});
}
function dhobiKhola(k,L,gk,g){
  const up=L.side<0, r=khola(k,up); sideRow(k,-30,-1.2,-10.6,{P:PAINT.hotel}); parapet(k,-5.4,5.4); railing(k,-1.2,-20,-6,0x8a9498,1,1.3); backRow(k,up?19:24,9.5,20,{kind:'cement'});
  for(const v of [-5,-11,-18]){k.box(.05,.95,.05,0x8a9498,hX(v),.7,-6.4);} for(const y of [.65,1.1]) k.box(26,.05,.05,0x8a9498,hX(-14),y,-6.4); tree(k,hX(-3),.2,9,1.7); tree(k,hX(-8.5),.2,10,2); tree(k,hX(-6.5),.2,-8,1.5); tree(k,hX(-15),.2,-8.2,1.6);
  clothesline(k,-2,12.5,-9,12.5); riverEdge(k,r,14,.6); for(const [v,z] of [[-2.4,7.6],[-4,-8.4],[-8,-8.6],[-6,13.4]]) visitor(k,hX(v),.2,z,rand(-1.6,1.6),pick(['local','child'])); k.model('tcan',{h:.95},hX(-1.2),.2,7.4,.6); motorbike(k,hX(-2.6),-9.2,HB.o*1.4);
}
/** The Bagmati at Thapathali: wide and shallow over its gravel, Kathmandu on this bank, Patan on the other. */
function bagmatiBridge(k,L,gk,g){
  const up=L.side<0, pts=[[-46,up?4:-6],[-26,up?3:-3],[-9,0],[6,0]], r=river(up?pts:pts.slice().reverse(),{w:19,y:-1.7,near:'beach',far:'beach',flow:1.0,foam:.12,c:0x5f7f74,step:2.8}); groundRound(r,-36,0,-30,30,.17,'grass',GRASS,16.3,3);
  for(let i=0;i<5;i++){const v=-6-i*7; k.box(1.2,2.8,3,0xcfc8ba,hX(v),-.9,-1).as('concrete');} k.box(36,.5,3.6,0xd8d2c4,hX(-17),.55,-1).as('concrete'); for(let i=0;i<26;i++) k.box(.05,.8,.05,0x3f6f5a,hX(-1-i*1.35),1.2,.7); k.box(36,.06,.06,0x3f6f5a,hX(-17),1.6,.7);   // the old bridge, beside the new
  parapet(k,-14,14,0xe4ded0,0x2f6db5); newarTemple(k,-7.5,22,1.9,{steps:3,roofs:2,h:2.6,gold:1}); shikhara(k,-13.5,22.5,.75,0xf1ece2); for(let i=0;i<5;i++) shikhara(k,-4-i*3.1,-22.5,.5,i%2?0xe8e2d4:0xf1ece2); flat(-22,0,-27,-19,.2,'cobble',hcol(0xd8ccb8)); ghat(-1.6,-6,16,19,.2,-1.0);
  sideRow(k,-34,-1.2,-28,{P:up?PAINT.hotel:PAINT.brick,lo:3,hi:5}); trees(k,-20,14,28,4,2.2,3); trees(k,-2.4,-20,-17,2,1.6,2); clothesline(k,-12,18.4,-19,18.4); riverEdge(k,r,30,.3); for(const [v,z,q] of [[-3,20,'devotee'],[-5,19.6,'local'],[-9,-20.6,'devotee'],[-4,-20,'child']]) visitor(k,hX(v),.2,z,rand(-1.5,1.5),q);
  riverRail(k,15,30); riverRail(k,-30,-15); ducks(k,hX(-13),-1.7,5,5,2.5);
}
/** The Balkhu Khola under the Ring Road: a village stream that the city has reached. */
function balkhu(k,L,gk,g){
  const up=L.side<0, pts=[[-34,up?9:-9],[-18,up?6:-6],[-7,0],[6,0]], r=river(up?pts:pts.slice().reverse(),{w:7,y:-1.3,foam:.3,flow:1.4}); groundRound(r,-30,0,-20,20,.17,'grass',GRASS,6.4); parapet(k,-5,5); riverRail(k,5.6,20,0x8a9498); riverRail(k,-20,-5.6,0x8a9498);
  plankBridge(k,up?-15.2:-15.2,up?4.6:-4.6,10,.35,false); field(k,-16,-6,-17,-11,.19,!up); gaunHouse(k,-18.5,-13,{roof:up?'tiles':'cgirust'}); if(up) gaunHouse(k,-17,16,{w:6}); else haystack(k,hX(-8),.2,13); clothesline(k,-2.4,12,-8.6,12.6); trees(k,-25,-18,18,7,2,3); bamboo(k,hX(-4.4),.2,-9.6,.8); riverEdge(k,r,20);
  sideRow(k,-30,-21,-18.5,{lo:3,hi:4}); farmyard(k,-5,10); for(const z of [9.6,-8.4]) visitor(k,hX(-3.4),.2,z,rand(-1.5,1.5),pick(['local','child']));
}
/** The Bhacha Khusi out of the Nagarjun forest, through what is left of Raniban's old village. Two halves, one after the other. */
function gaunStream(k,first){
  const X=hX, r=river(first?[[-6.2,26],[-6.4,16],[-7.4,6],[-6.6,-6],[-6.2,-16],[-6.4,-26]]:[[-6.4,26],[-6.6,16],[-5.6,5],[-6.8,-6],[-7.2,-14],[-6.4,-26]],{w:4.2,y:-.85,flow:1.7,foam:t=>.35+.35*Math.sin(t*9)**2,c:0x5f8074,step:2.3});
  groundRound(r,-30,0,-23,23,.17,'grass',GRASS,4.9,2.4); for(let z=-22;z<22.5;z+=2.7){k.box(.09,.95,.09,0x7a5a3a,X(-.28),.7,z); if(z<19.8) for(const y of [.6,1.0]) k.box(.05,.07,2.7,0x8a6a48,X(-.28),y,z+1.35);}   // a fence of split bamboo
  if(first){gaunHouse(k,-14.6,15.4,{w:7}); gaunHouse(k,-15.2,-1.2,{w:6.6,roof:'tiles'}); gaunHouse(k,-14.4,-16,{w:6.2,roof:'cgirust',floors:1}); haystack(k,X(-12.4),.2,7.4); haystack(k,X(-14),.2,8.8,.8);
    plankBridge(k,-7.2,3.4,8.2,.32); stoneSteps(k,-3.5,-.85,10.4,1.05,2); washerwoman(k,X(-4.2),-.72,9.2,HB.o*1.57); washerwoman(k,X(-4.3),-.72,11.8,HB.o*1.4); clothesline(k,-11.4,10.6,-12,19.6); clothesline(k,-1.4,20.4,-4,14.4); clothesline(k,-11.6,-7,-12.2,-12.6);
    field(k,-13,-9.8,-23,-8.4,.19,true); person(k,X(-7.4),.42,3.4,0xa83a5a,{woman:true,ry:HB.o*1.57}); bamboo(k,X(-12),.2,-21); tree(k,X(-1.6),.2,-4,1.5); trees(k,-21,-22,22,8,2.2,3.2); farmyard(k,-11.6,4.8); farmyard(k,-11.6,-12);
    if(k.model('gai',{len:1.9},X(-11.4),.2,-4.6,HB.o*1.2)) k.cyl(.05,.8,0x7a5a3a,X(-10.6),.5,-5.6,5); pipal(k,-2.6,-13.4,.72);}
  else{k.model('villa',{h:9.6},X(-16.8),.18,12.6,FACE())||gaunHouse(k,-14,12.6,{roof:'tiles'}); gaunHouse(k,-14.8,-6.4,{w:7,roof:'tiles'}); gaunHouse(k,-14.4,-18.4,{w:6}); plankBridge(k,-6.4,1.2,8.2,.32); person(k,X(-5),.42,1.2,pick(CLOTH),{topi:true,ry:-HB.o*1.57});
    dryWall(-10.6,-12,-1,.6); clothesline(k,-11.6,-2,-12,-10); clothesline(k,-1.5,12.6,-3.8,18.4); stoneSteps(k,-2.9,-.85,-5.4,1.05,2); washerwoman(k,X(-3.9),-.72,-5,HB.o*1.57); field(k,-13.2,-10.2,17,23,.19); haystack(k,X(-12.2),.2,-13,.9); farmyard(k,-11.8,-16); farmyard(k,-11.4,-4);
    bamboo(k,X(-11.2),.2,-21.6,.9); tree(k,X(-1.7),.2,8,1.6); trees(k,-22,-22,22,8,2.2,3.2); for(const [v,z] of [[-11.4,-.4],[-12,-6]]) visitor(k,X(v),.2,z,rand(-2,2),'child');}
  hillBank(k,-24,-23,23,.3); riverEdge(k,r,24,.45); ducks(k,X(-6.6),-.85,first?-9:16,3,.7);
}
/** The Samakhusi Khola in its channel: a flat stone bridge to every door. */
function samaKhola(k,L,gk){
  const h=L.w/2, r=river([[-5.2,h+2],[-5.6,h*.4],[-4.8,0],[-5.4,-h*.5],[-5.2,-h-2]],{w:3.4,y:-.95,near:'canal',far:'canal',top:.2,flow:1.1,foam:.15,c:0x54705f,step:2.6}); flat(-3.1,0,-h,h,.21,'paver',hcol(0xe0d8cc)); for(let z=-h+2;z<h;z+=2.6) flat(-3.1,0,z-1.3,z+1.3,.215,'paver',hcol(0xe4ddd0)); flat(-9.4,-7.1,-h,h,.2,'concrete',hcol(0xa89e90)); backRow(k,9.2,-h,h,{kind:'cement'});
  for(let z=-h+4,i=0;z<h-2;z+=8.4,i++){k.box(5,.2,1.5,0xbcb2a2,hX(-5.2),.78,z).as('concrete'); for(const s of [-.72,.72]){k.box(4.4,.05,.05,[0x2f6db5,0x3f8a55,0xc8502a][i%3],hX(-5.2),1.6,z+s); for(const d of [-2,0,2]) k.box(.05,.8,.05,[0x2f6db5,0x3f8a55,0xc8502a][i%3],hX(-5.2)+d,1.22,z+s);} if(i%2) clothesline(k,-7.6,z+1.6,-7.8,z+6.6,{y:2.3}); else plants(k,-7.4,.22,z+1.4,z+6.8,6); if(i%3===0) tree(k,hX(-1.9),.2,z+4,1.2);
    if(i%3===1) for(let j=0;j<3;j++) k.cyl(.12,.7,0x8f9a9e,hX(-3.75),-.1,z+2+j*.8,7,0,0,Math.PI/2); if(i%2===0) visitor(k,hX(-2.4),.22,z+2.6,rand(-1.6,1.6),pick(['local','child'])); if(i%4===2) person(k,hX(-5.4),.9,z,pick(CLOTH),{ry:-HB.o*1.57});}
  riverEdge(k,r,18,.75); k.model('tcan',{h:.95},hX(-.9),.21,8,1); k.model('tcan',{h:.95},hX(-1),.21,-17,2.4);
}

/* ----- ponds ----- */
/** Balaju: the twenty-two dragon-headed spouts in their long stone wall, and the fish pond with its red bridge. */
function baisdhara(k,L,gk){
  const X=hX, S=hcol(0xc4bcac), Y=-1.15; flat(-20,0,21.2,22,.2,'paver',STONE); flat(-4.4,0,-22,21.2,.2,'paver',hcol(0xdcd4c6)); flat(-20,-13.4,0,21.2,.2,'grass',GRASS); flat(-13.4,-4.4,0,3.4,.2,'paver',hcol(0xd4ccbe)); flat(-20,-9.4,-22,0,.75,'grass',GRASS);
  mirrored(k,-.42,()=>{k.model('redbridge',{w:11},X(-8.9),-.75,11.6,0);}); pool(-13.4,-4.4,3.4,21.2,-.42,0x3f6f5c,{still:true}); flat(-13.6,-4.2,3.2,21.4,-2.6,'white',hcol(0x2c4a40)); tSide(-13.4,-4.4,3.4,-1,.2,'emb',S,2.4); tFront(-13.4,3.4,21.2,-1,.2,'emb',S,2.4); for(const v of [-4.5,-13.4]) kerb(k,.35,.22,3.3,21.3,0xc4bcac,X(v),.28); for(const z of [3.4,21.2]) k.box(9,.22,.35,0xc4bcac,X(-8.9),.28,z);
  lotus(k,-12.8,-9.6,4.4,9,-.42,16); lotus(k,-12.8,-5.2,16.4,20.6,-.42,22); for(let i=0;i<16;i++){const a=rand(0,6.28); k.sph(.13,pick([0xf07a2a,0xf4f0e8,0xe8502a]),X(rand(-12,-5.4)),-.46,rand(5,20),6,Math.abs(Math.cos(a))*1.6+.5,.3,Math.abs(Math.sin(a))*1.6+.5);}   // carp just under the surface
  for(let i=0;i<4;i++) flat(-4.4-.5*(i+1),-4.4-.5*i,-20.4,-1,.2-.34*(i),'concrete',hcol(i%2?0xb0a595:0xa3988a)); flat(-9.4,-6.4,-20.4,-1,Y,'concrete',hcol(0x8f8678)); tFront(-9.4,-20.4,-1,Y,.75,'emb',hcol(0xd8d0c0),2.4); for(let i=0;i<8;i++) hBox(-9.5,-9.1,.75,1.0,-20.6+i*2.475,-18.125+i*2.475,'tFrieze',hcol(0xc8beae),true,true); pool(-9.4,-8.1,-20.2,-1.2,Y+.16,0x5f8a84,{soft:.4}); kerb(k,.22,.34,-20.2,-1.2,0xa9a195,X(-8.0),Y+.17,'emb');
  for(let i=0;i<22;i++){const z=-19.6+i*.845, c=0xb09a6a; k.box(.62,.17,.16,c,X(-9.1),-.1,z); k.sph(.13,c,X(-8.82),-.04,z,6,1.2,1,1); k.cyl(.035,1.0,0xe8f2f4,X(-8.62),-.56,z,5,0,0,HB.o*-.12); k.sph(.13,0xf2f8f8,X(-8.55),Y+.18,z,5,1,.35,1);}
  for(const [v,z,ry] of [[-7.8,-4.4,HB.o*1.57],[-7.7,-9.6,HB.o*1.57],[-7.8,-14.2,HB.o*1.4]]) person(k,X(v),Y,z,pick(CLOTH),{woman:true,ry:ry,mask:false}); for(let i=0;i<5;i++) k.cyl(.14,.28,pick([0xc8862f,0x2f6fb0,0xd8dce0]),X(-7.2),Y+.14,-5.6-i*2.6,8,0,0,0,.8); for(const z of [-6.6,-12,-17]) sitter(k,-5.1,-.14,z,{ry:HB.o>0?Math.PI/2:-Math.PI/2});
  newarTemple(k,-13.6,-10.8,1.5,{steps:2,sh:.3,roofs:2,h:2.2,gold:1,reach:1.1}); trees(k,-16,-21,21,9,2.4,3.4); for(const [v,z] of [[-2.6,-19],[-2.8,1.6],[-14.6,3]]) tree(k,X(v),.2,z,1.6); hillBank(k,-19,-22,22,.6); railing(k,-.2,-22,-4,0x3f6f5a,1,1.3); railing(k,-.2,-.6,22,0x3f6f5a,1,1.3); for(const z of [-4,-.6]) k.box(.4,2.2,.4,0xc4bcac,X(-.2),1.3,z).as('emb');
  for(const [x0,q] of [[-2.6,'tourist'],[-3.4,'child'],[-1.8,'local']]) visitor(k,X(x0),.2,rand(5,17),toShop(),q); visitor(k,X(-9.6),1.72,11.6,HB.o*-1.57,'local');
}
/** Kamal Pokhari, the lotus pond: brick paths, benches, and pink flowers over half the water. */
function kamalPokhari(k,L,gk){
  const X=hX, B=hcol(0xd8b8a4), h=23; flat(-34,0,-h-1,h+1,-2.2,'white',hcol(0x35533f)); flat(-3.4,0,-h-1,h+1,.2,'paver',hcol(0xe0c8b8)); for(const z of [-h+1,h-1]) flat(-30,-3.4,z-2,z+2,.2,'paver',hcol(0xd8c8ba)); block(-3.9,-3.4,-.9,.5,-h+3,h-3,'bricks',B,2.2,'concrete',STONE); tSide(-28,-3.6,-h+3,-.9,.2,'emb',hcol(0xd0c8b8),2.4); tFront(-28,-h+3,h-3,-.9,.5,'emb',hcol(0xd0c8b8),2.4); flat(-34,-28,-h-1,h+1,.4,'grass',GRASS);
  mirrored(k,-.5,()=>{const x=X(-16); k.cyl(2.2,.5,0xe8e2d4,x,-.25,0,14); for(let i=0;i<9;i++){const a=i/9*6.283; k.cone(.62,2.1,i%2?0xf2b8cc:0xf8dce6,x+Math.cos(a)*1.05,1.1,Math.sin(a)*1.05,5,Math.sin(a)*.55,0,-Math.cos(a)*.55);} for(let i=0;i<6;i++){const a=i/6*6.283+.4; k.cone(.46,1.9,0xf6c8d8,x+Math.cos(a)*.45,1.5,Math.sin(a)*.45,5,Math.sin(a)*.2,0,-Math.cos(a)*.2);} k.sph(.4,0xf2c84a,x,1.7,0,8);}); pool(-28,-3.9,-h+3,h-3,-.5,0x3f6b58,{still:true});
  lotus(k,-13.4,-6.2,-h+4,h-4,-.5,120); lotus(k,-26,-20,-h+4,h-4,-.5,34); ducks(k,X(-12),-.5,6,5,2); ducks(k,X(-11),-.5,-9,4,2); trees(k,-29,-h,h,9,2.2,3.2); backRow(k,36,-h,h,{kind:'cement'});
  for(let i=0;i<6;i++){const z=-17+i*6.8; k.cyl(.05,3.2,0x2f3a36,X(-3.1),1.8,z,5); gk.sph(.2,0xfff0c8,X(-3.1),3.5,z,7); k.box(.5,.08,1.6,0x8a5a3a,X(-2.3),.68,z+2.6).as('logs'); for(const d of [-.6,.6]) k.box(.4,.45,.08,0x2f3a36,X(-2.3),.44,z+2.6+d); if(i%2) sitter(k,-2.1,.72,z+2.3,{ry:pick([toRoad(),toShop()])});} for(const z of [-19.6,19.6]) tree(k,X(-1.4),.2,z,1.5);
  for(let i=0;i<6;i++) visitor(k,X(rand(-1.8,-.4)),.2,-18+i*7,pick([0,Math.PI]),pick(['local','child','local'])); railing(k,-3.65,-h+3,h-3,0x2f5a4a,.8,1.6,.5);
}
/** Taudaha, the Valley's one natural lake: snakes' home in the story, ducks from Siberia in winter. */
function taudaha(k,L,gk){
  const X=hX, h=L.w/2; flat(-44,0,-h-1,h+1,-2.3,'white',hcol(0x2f4c48)); for(let z=-h;z<h-.1;z+=3){flat(-2.2,0,z,Math.min(h,z+3),.2,'grass',GRASS); const a=(z*3.7%1)*.5; face4([X(-4.4-a),-.75,z],[X(-4.4-a),-.75,z+3],[X(-2.2),.2,z+3],[X(-2.2),.2,z],-HB.o,0,'grass',GRASS2,1,.7,1);}
  flat(-40,-2.2,h-2,h+1,.2,'grass',GRASS); tSide(-40,-3,-h+2,-1,.2,'gravel',PEBBLE,2.6); flat(-40,-2.2,-h-1,-h+2,.2,'grass',GRASS); pool(-38,-3.6,-h+1.6,h-1.6,-.55,0x4a7a78,{still:true,soft:2.2}); hillBank(k,-36,-h,h,.1); trees(k,-38,-h,h,12,2.4,3.6,1.4);
  mirrored(k,-.55,()=>{k.model('pier',{len:11},X(-9),-1.5,4,HB.o*Math.PI/2);}); for(const [v,z,q] of [[-6.5,4.4,'local'],[-11.8,3.7,'child'],[-10.6,4.5,'tourist']]) visitor(k,X(v),.42,z,toShop(),q);
  mirrored(k,-.55,()=>{const x=X(-17), z=-7; k.box(1.3,.34,5.2,0x3f6f9a,x,-.42,z,0,.5,0); k.box(1.06,.1,4.8,0xc8b48a,x,-.24,z,0,.5,0); for(const d of [-1.2,.8]) k.box(1.1,.08,.35,0x8a6a42,x+Math.sin(.5)*d,-.08,z+Math.cos(.5)*d,0,.5,0);}); person(k,X(-17),-.5,-7,0xd9a43a,{topi:true,ry:.5,mask:false});
  ducks(k,X(-9),-.55,-9,8,3.5); ducks(k,X(-20),-.55,8,9,5); ducks(k,X(-7),-.55,14,4,1.6); lotus(k,-8,-4.6,-h+3,-h+9,-.55,20); for(let i=0;i<26;i++) tuft(k,X(-3.9-rand(0,.9)),-.5,rand(-h+2,h-2),rand(.7,1.3)); bamboo(k,X(-2.6),.2,-h+3.6,.9); bamboo(k,X(-30),.2,-h+1,1.2); tree(k,X(-1.5),.2,h-5,1.7); tree(k,X(-1.3),.2,-5,1.4); for(const z of [9,-1.6,-13]){k.box(.5,.08,1.7,0x9a6a42,X(-1.2),.68,z).as('logs'); for(const d of [-.6,.6]) k.box(.42,.45,.1,0x9a9488,X(-1.2),.44,z+d);} sitter(k,-1.4,.72,8.7,{ry:toShop()}); sitter(k,-1.4,.72,9.4,{ry:toShop(),cloth:0xa83a5a}); passers(k,3,-16,16,['local','child'],-1.0,-.3);
}

/* ----- Pashupati ----- the Bagmati all the way along the ghats (the steps are the street's own: ghatSlot), and its two stone footbridges */
function bagmatiGhats(k,L){const h=L.w/2, C=hcol(0x4f7068), n=Math.round(L.w/3.2), D=[0,.6,3.6,8.2,11.4,12], E=[0,.4,1,1,.4,0]; wGrid(Array.from({length:n+1},(_,i)=>D.map((d,j)=>wPoint(hX(-3.15-d),-1.12,h-L.w*i/n,E[j],0,-.8,.08+.1*Math.sin(i*1.7),C))));}
function ghatBridge(k,L,gk){
  const X=hX, c=0xe4dccb; for(const z of [2.6,-2.6]){for(let i=0;i<10;i++){const t=(i+.5)/10, a=t*2-1, y=.35+.95*(1-a*a), v=-2.3-13*t; const q=HB.o*Math.atan(a*.292); k.box(1.4,.42,1.9,c,X(v),y-.2,z,0,0,q).as('concrete'); for(const s of [-.9,.9]) k.box(1.4,.62,.16,0xf1ebdc,X(v),y+.3,z+s,0,0,q).as('concrete');} for(const v of [-5.2,-8.8,-12.4]) k.box(.8,2.6,1.7,0xcfc6b4,X(v),-.6,z).as('emb');}
  for(const [t,z,q] of [[.25,2.6,'devotee'],[.5,2.4,'local'],[.4,-2.6,'devotee'],[.75,-2.5,'monk']]) visitor(k,X(-2.3-13*t),.38+.95*(1-(t*2-1)**2),z,HB.o*(t<.5?1.57:-1.57),q);
  for(let i=0;i<34;i++){const x=X(rand(-13.5,-4.4)), z=rand(-22,16); k.cyl(.13,.03,0x4f7a3a,x,-1.08,z,6); k.sph(.06,pick([0xf08c1a,0xe8b020,0xd8402a]),x+.04,-1.05,z,4); gk.sph(.045,0xffc860,x,-1.0,z,4);}   // leaf boats with a lamp and a flower in each
}
/* ----- the army ----- */
/** Army headquarters at Bhadrakali: the long white front behind its wall, lawns, and the gate nobody stops at. */
function armyHQ(k,L,gk){
  armyPost(k,18,'army',false,true); const X=hX, W=0xf6f2e8, v=-13.5, H=7.6; flat(-30,-9,-18,18,.265,'grass',hcol(0xa8c070)); block(v-6,v,.26,1.1,-15.5,15.5,'concrete',STONE,3); block(v-6,v-1.6,1.1,4.35,-15.2,15.2,'rArch',WHITE_T,5.2,0); block(v-6,v-1.6,4.35,H,-15.2,15.2,'rPed',WHITE_T,3); hBox(v-6.2,v+.1,H,H+.5,-15.5,15.5,'cornice',WHITE_T,true); tFront(v+.1,-15.5,15.5,H,H+.5,'cornice',WHITE_T,3); block(v-6,v-.2,H+.5,H+1.3,-15.3,15.3,'plain',WHITE_T,3);
  for(let i=0;i<9;i++){const z=-14.2+i*3.55; k.model('column',{h:H-1.1,len:1.05,w:1.05,stretch:true},X(v-.6),1.1,z,0)||k.cyl(.34,H-1.1,W,X(v-.6),(H+1.1)/2,z,10); } k.box(5,.5,8.6,W,X(v-2),H+1.55,0); for(const s of [-1,1]) k.box(.7,.4,5,W,X(v-.1),H+2.5,s*2.1,s*.42,0,0); nepalFlag(k,X(v-1.5),5.4,0,1.5,H+1.6); for(let i=0;i<6;i++) k.leaf(.55,LEAFY[i%4],X(-10.6),.7,-14+i*5.6,0,1.1,.9,1.1); for(const z of [-9,9]){k.cyl(.9,.3,0xd8d0bc,X(-9.9),.4,z,12); k.cyl(.35,1.1,0x4f6238,X(-9.9),1.0,z,8); k.cyl(.14,2.6,0x4f6238,X(-9.9)+HB.o*.8,1.65,z,8,0,0,HB.o*-1.25);}
}
/** The way into Nagarjun: the army looks after the forest, so there is a sentry at its old iron gate. */
function forestGate(k,L,gk){
  const X=hX; flat(-12,0,-9,9,.2,'grass',GRASS); flat(-12,0,-1.6,1.6,.215,'gravel',PEBBLE,2.6); for(const [a,b] of [[-9,-2.7],[2.7,9]]){dryWall(-.35,a,b,1.5,.2);} for(const s of [-1,1]){const z=s*2.05; k.box(1.0,4.0,1.0,0xd8d0c0,X(-.6),2.2,z).as('emb'); k.box(1.25,.22,1.25,0xc4bcac,X(-.6),4.3,z); k.cone(.6,.6,0xb8b0a0,X(-.6),4.7,z,4);}
  k.box(.7,.75,3.2,0xd8d0c0,X(-.6),3.85,0).as('emb'); k.model('irondoor',{h:3.15},X(-.5),.22,0,FACE())||k.box(.12,3.0,2.2,0x3a5a44,X(-.5),1.7,0); sandbags(k,.7,4.4,2.0); soldier(k,.55,.25,2.9,HB.o*-1.3); soldier(k,-1.3,.2,-3.6,HB.o*1.57); watchTower(k,-3.4,6.2); hillBank(k,-6,-9,9,.3); trees(k,-5,-8.5,8.5,6,2.6,3.6); trees(k,-9,-8.5,8.5,5,3,4,1.8); for(const z of [-5.4,-7.4]){k.cyl(.26,1.2,0xf4f0e4,X(-1.7),.8,z,7); tree(k,X(-1.7),.2,z,1.9);}
}

addLandmarks([
  {id:'armyhq',stage:'bandh',at:228,side:1,w:36,ownSign:true,needs:'column',name:'Jangi Adda',np:'जंगी अड्डा',say:'Army headquarters at Bhadrakali: a long white front behind a long white wall. Keep moving.',make:armyHQ},
  {id:'forestgate',stage:'raniban',at:862,side:1,w:18,needs:'irondoor',name:'Nagarjun Forest Gate',np:'नागार्जुन वन',say:'Leopards, birds and the road to Jamacho. The army keeps the gate.',make:forestGate},
  {id:'bishnumati',stage:'swayambhu',at:28,side:-1,w:50,name:'Bishnumati River',np:'विष्णुमती',say:'Down from Shivapuri, past the foot of Swayambhu and the old city, to meet the Bagmati at Teku. Wash day is any day with sun.',make:bishnumatiUp},
  {id:'bishnumati2',stage:'swayambhu',at:28,side:1,w:50,make:bishnumatiDown},
  {id:'bhachakhusi',stage:'raniban',at:51,side:1,w:46,needs:'plankbridge',name:'Bhacha Khusi',np:'भचा खुसी',say:'The little river out of the Nagarjun forest. Red clay, thatch and mustard in flower: Raniban before the concrete.',make(k,L,gk,g){gaunStream(k,true);}},
  {id:'ranibangaun',stage:'raniban',at:97,side:1,w:46,needs:'villa',make(k,L,gk,g){gaunStream(k,false);}},
  {id:'baisdhara',stage:'raniban',at:228,side:-1,w:44,needs:'redbridge',name:'Balaju Baisdhara',np:'बाइसधारा',say:'Twenty-two stone spouts in one long wall, cold all year, and carp under the red bridge.',make:baisdhara},
  {id:'samakhola',stage:'samakhusi',at:140,side:-1,w:80,name:'Samakhusi Khola',np:'सामाखुसी खोला',say:'The stream that gave the place its name, in a channel now, with a bridge to every front door.',make:samaKhola},
  {id:'dhobikhola',stage:'bandh',at:690,side:-1,w:40,name:'Dhobi Khola',np:'धोबी खोला',say:'The washermen’s river, between its walls at Bijuli Bazar, on its way to the Bagmati.',make:dhobiKhola},
  {id:'dhobikhola2',stage:'bandh',at:690,side:1,w:40,make:dhobiKhola},
  {id:'bagmatipul',stage:'patan',at:33,side:-1,w:60,name:'Bagmati Bridge',np:'बागमती पुल',say:'Kathmandu on one bank, Patan on the other. Ask which is better and you will be here all day.',make:bagmatiBridge},
  {id:'bagmatipul2',stage:'patan',at:33,side:1,w:60,make:bagmatiBridge},
  {id:'balkhu',stage:'kalanki',at:440,side:-1,w:40,needs:'plankbridge',make:balkhu},
  {id:'balkhu2',stage:'kalanki',at:440,side:1,w:40,needs:'plankbridge',name:'Balkhu Khola',np:'बल्खु खोला',say:'Village on one side of the Ring Road, city on the other, and the same stream for both.',make:balkhu},
  {id:'taudaha',stage:'kalanki',at:690,side:1,w:48,needs:'pier',name:'Taudaha Lake',np:'टौदह',say:'When Manjushri cut the hill and drained the Valley, the story goes, this much was left for the king of the serpents. Ducks come from far north every winter.',make:taudaha},
  {id:'kamalpokhari',stage:'putali',at:620,side:-1,w:48,name:'Kamal Pokhari',np:'कमल पोखरी',say:'The lotus pond: kamal is a lotus. Early walkers go round it, late ones sit down.',make:kamalPokhari},
  {id:'bagmatighats',stage:'pashupati',at:300,side:-1,w:600,keep:true,plain:true,make:bagmatiGhats},
  {id:'ghatbridge',stage:'pashupati',at:268,side:-1,w:44,keep:true,name:'Bagmati Ghats',np:'बागमती घाट',say:'Two old footbridges, steps worn round by feet, and leaf boats carrying one small lamp each.',make:ghatBridge},
]);
