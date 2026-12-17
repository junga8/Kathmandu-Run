// Kathmandu Dash: Momo Run — quarters. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   6f. QUARTERS — the named corners inside each place (Jyatha, Indra Chowk, Swotha...). Every visit goes through two or three
   of them, picked afresh (KDCore.planQuarters), and each is dressed in its own way over the road: umbrellas, paper lamps,
   market awnings, shawls, marigolds, an old covered passage, an underpass. Some have their own paving and houses too.
   Everything hangs above head height: the lanes are the same everywhere. Also here: how each street bends.
   ===================================================================== */
const BAY=12;   // metres of road one piece of dressing covers
// id: n name, np in Devanagari, dress (DRESS below), len m; road: paved like another zone; st: houses like another street (05b-houses.js); up: hung higher (over rooftop runs)
const Qr=(n,np,dress,len,o)=>Object.assign({n,np,dress,len},o);
const QUARTERS={
  start:[Qr('Mandala Street','मण्डला स्ट्रिट','umbrellas',120,{road:'boudha'}),Qr('Jyatha','ज्याठा','lamps',110),Qr('Chaksibari','चाक्सीबारी','bunting',120),Qr('Saatghumti','सातघुम्ती','flags',110,{st:'asan',road:'asan'}),Qr('Paknajol','पकनाजोल','trees',110,{st:'samakhusi'}),Qr('Bhagwan Bahal','भगवान बहाल','passage',48,{st:'asan',road:'asan',cover:true})],
  asan:[Qr('Indra Chowk','इन्द्रचोक','shawls',110),Qr('Kamalachhi','कमलाछी','awnings',130),Qr('Bangemudha','बाँगेमुढा','marigolds',100),Qr('Kel Tole','केलटोल','awnings',110),Qr('Kilagal','किलागल','washing',110),Qr('Makhan Tole','मखन टोल','passage',48,{cover:true}),Qr('Bhotahiti','भोटाहिटी','bunting',110,{st:'foot',road:'thamel'})],
  putali:[Qr('Bagbazar','बागबजार','bunting',120),Qr('Dillibazar','डिल्लीबजार','bulbs',120,{st:'start'}),Qr('Kamaladi','कमलादी','trees',120),Qr('Hattisar','हात्तीसार','jacaranda',130,{st:'dharahara'})],
  bandh:[Qr('Babar Mahal','बबरमहल','jacaranda',140,{st:'dharahara'}),Qr('Bijuli Bazar','बिजुलीबजार','bulbs',110),Qr('New Baneshwor','नयाँ बानेश्वर','trees',130),Qr('Anamnagar','अनामनगर','bunting',110,{st:'start'})],
  basantapur:[Qr('Jhochhen','झोछेँ','bulbs',110),Qr('Maru Tole','मरुटोल','marigolds',100),Qr('Layaku','लायकु','umbrellas',100),Qr('Pyaphal','प्याफल','lamps',100)],
  patan:[Qr('Swotha','स्वथ','bulbs',110,{up:1.7}),Qr('Mangal Bazar','मङ्गलबजार','marigolds',100,{up:1.7}),Qr('Saugal','सौगल','bunting',120,{up:1.7}),Qr('Konti','कोन्ती','flags',100,{up:1.7})],
  kalanki:[Qr('Kalanki Underpass','कलंकी अन्डरपास','underpass',84,{cover:true}),Qr('Balkhu','बल्खु','awnings',120),Qr('Ravi Bhawan','रविभवन','trees',120,{st:'samakhusi'}),Qr('Syuchatar','स्युचाटार','bunting',110),Qr('Kirtipur','कीर्तिपुर','washing',150,{st:'gaun',road:'asan',sure:true})],
  swayambhu:[Qr('Bhagwanpau','भगवानपाउ','flags',140,{up:1.2}),Qr('Kimdol','किम्डोल','trees',120),Qr('Buddha Dwar','बुद्ध द्वार','marigolds',90)],
  pashupati:[Qr('Gaushala','गौशाला','marigolds',110),Qr('Bankali','वनकाली','trees',130),Qr('Guheshwari','गुह्येश्वरी','lamps',100)],
  dharahara:[Qr('Khichapokhari','खिचापोखरी','awnings',110),Qr('Bhote Bahal','भोटेबहाल','bunting',110,{st:'start'}),Qr('Ratna Park','रत्नपार्क','jacaranda',130),Qr('Pako','पाको','bulbs',110)],
  samakhusi:[Qr('Gongabu','गोंगबु','awnings',110,{st:'kalanki'}),Qr('Lainchaur','लैनचौर','jacaranda',120),Qr('Dhapasi','धापासी','bunting',110),Qr('Town Planning','टाउन प्लानिङ','trees',110,{st:'putali'}),Qr('Tokha','टोखा','washing',150,{st:'gaun',road:'asan',sure:true})],
  boudha:[Qr('Tusal','टुसाल','flags',130),Qr('Phulbari','फूलबारी','lamps',110),Qr('Mahankal','महाँकाल','umbrellas',100),Qr('Tinchuli','तिनचुली','flags',100,{road:'thamel'})],
  thamel:[Qr('Mandala Street','मण्डला स्ट्रिट','lamps',120,{road:'boudha'}),Qr('Jyatha','ज्याठा','bulbs',120),Qr('Narsingh Chowk','नरसिंह चोक','bulbs',110),Qr('Chaksibari','चाक्सीबारी','umbrellas',110),Qr('Bhagwan Bahal','भगवान बहाल','passage',48,{road:'asan',cover:true})],
};
/** The quarters this leg of the run goes through: [{q, a, b}], a and b in metres from its start. Picked the first time they are asked for. */
function quartersOf(leg){
  if(leg.qs) return leg.qs; const S=TOUR[leg.i], pool=QUARTERS[S.id], side=[], over=[]; if(!pool) return leg.qs=[];
  for(const L of LANDMARKS) if(L.stageI===leg.i&&L.at!==undefined) (L.side?side:over).push([L.at-(L.w||4)/2,L.at+(L.w||4)/2]);
  if(S.lv==='dharahara') over.push([S.len*0.56,S.len]);   // the tower climb is in the open
  return leg.qs=KDCore.planQuarters(pool,{from:(S.foot?S.foot.len:0)+26,to:S.len-(S.top?S.top.len:0)-40,n:S.len>=750?3:2,side,over});
}
/** The quarter the road is in at distance d, or null. */
function quarterAt(d){
  if(!ROUTE.live||levelZone>=0) return null; const leg=legAt(d), r=d-zoneOrigin-leg.start;
  for(const q of quartersOf(leg)) if(r>=q.a&&r<q.b) return q; return null;
}
/** Where the next roof over the road ends, if one starts (or goes on) within len metres of d; else 0. */
function coverAhead(d,len){
  if(!ROUTE.live) return 0; for(let leg=legAt(d),n=0;n<2;leg=legAfter(leg),n++) for(const q of quartersOf(leg)){const a=zoneOrigin+leg.start+q.a, b=zoneOrigin+leg.start+q.b; if(q.q.cover&&b>d&&a<d+len) return b;} return 0;
}
const coverNow=()=>{const q=quarterAt(dist+2); return !!(q&&q.q.cover);}, coverNear=()=>state==='play'&&coverAhead(dist-8,14)>0;

/* ----- the dressing: one mesh of cloth (lit through from behind, as bright as the day), one solid, one glowing ----- */
const CLOTH_MAT=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
function clothLight(day,bright){CLOTH_MAT.color.setScalar((0.2+0.72*day)*lerp(0.35,1,bright));}
const _cc=new THREE.Color();
/** Triangles and quads with a colour each, for cloth, paper and petals. Points are [x,y,z]; br makes one a little darker. */
class Cloth{
  constructor(){this.P=[];this.C=[];}
  tri(a,b,c,col,br=1){this.P.push(...a,...b,...c); _cc.set(col).multiplyScalar(br); for(let i=0;i<3;i++) this.C.push(_cc.r,_cc.g,_cc.b); return this;}
  quad(a,b,c,d,col,br=1,br2=br){this.tri(a,b,c,col,br); return this.tri(a,c,d,col,br2);}
  cord(a,b,sag,col=0x2c2622,n=10){let p=a; for(let i=1;i<=n;i++){const q=hang(a,b,sag,i/n); this.quad(p,q,[q[0],q[1]-.035,q[2]],[p[0],p[1]-.035,p[2]],col); p=q;} return this;}
  build(){const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(this.C,3)); g.computeBoundingSphere(); return g;}
}
/** The point u (0-1) along a cord from a to b that sags by `sag`. */
function hang(a,b,sag,u){return [lerp(a[0],b[0],u),lerp(a[1],b[1],u)-sag*4*u*(1-u),lerp(a[2],b[2],u)];}
const VIVID=[0xe23b3b,0xf2a81d,0x2f9a5c,0x2f6fd0,0xd8448a,0x8a4fc0,0xf07a1c,0x19a3a8];
const WL=-6.05, WR=6.05;   // from house front to house front
/** A round thing in 20 facets, darker underneath: a marigold, a light bulb. */
function ballOf(c,x,y,z,r,col,ry=r){const t=[x,y+ry,z], u=[x,y-ry,z], P=(i,s)=>{const a=(i+(s<0?.5:0))*1.2566; return [x+Math.cos(a)*r*.87,y+s*ry*.45,z+Math.sin(a)*r*.87];};
  for(let i=0;i<5;i++){const a=P(i,1), b=P(i+1,1), d=P(i,-1), e=P(i+1,-1); c.tri(t,a,b,col,i%2?1:.94); c.tri(a,d,b,col,.88); c.tri(b,d,e,col,.8); c.tri(u,e,d,col,.64);}}
const DRESS={
  umbrellas(v){const c=new Cloth(), k=new Kit(); let n=v*3;
    for(let j=0;j<3;j++){const z=-4+j*4, A=[WL,7.0,z], B=[WR,7.0,z+rand(-.5,.5)]; c.cord(A,B,.45);
      for(let i=0;i<5;i++){const u=(i+.5+(j%2?.25:-.2))/5.2, [x,y0,zz]=hang(A,B,.45,u), y=y0-.12, r=.98, col=VIVID[(n++*3+j)%8], lean=rand(-.14,.14);
        for(let s=0;s<8;s++){const a=s/8*6.283, b=(s+1)/8*6.283, P=q=>[x+Math.cos(q)*r,y-.42+Math.cos(q)*lean,zz+Math.sin(q)*r]; c.tri([x,y,zz],P(a),P(b),s%2?col:0xfff4dc,s%2?1:.94);} k.box(.03,.85,.03,0x3a2c22,x,y-.45,zz); k.box(.03,.2,.03,0x3a2c22,x,y+.06,zz);}}
    return {cloth:c.build(),solid:mergeParts(k.parts)};},
  lamps(v){const c=new Cloth(), g=new Cloth(), COL=[0xffe2a0,0xff9a3c,0xfff0cc,0xff5a44,0xffc54a]; let n=v;   // lamps of handmade lokta paper
    for(let j=0;j<3;j++){const z=-4+j*4, A=[WL,7.3,z], B=[WR,7.3,z+rand(-1,1)]; c.cord(A,B,.5);
      for(let i=0;i<6;i++){const [x,y,zz]=hang(A,B,.5,(i+.5)/6), drop=rand(.25,.95), r=rand(.28,.4), col=COL[(n++)%5]; c.quad([x-.012,y,zz],[x+.012,y,zz],[x+.012,y-drop,zz],[x-.012,y-drop,zz],0x2c2622); 
        const yy=y-drop-r, seg=8, R=[[.35,.92],[.9,.5],[1,0],[.9,-.5],[.35,-.92]]; for(let s=0;s<seg;s++){const a=s/seg*6.283, b=(s+1)/seg*6.283; for(let q=0;q<4;q++){const P=(t,m)=>[x+Math.cos(t)*r*m[0],yy+r*m[1],zz+Math.sin(t)*r*m[0]]; g.quad(P(a,R[q]),P(b,R[q]),P(b,R[q+1]),P(a,R[q+1]),col,(s%2?1:.9)-.07*Math.max(0,q-1));}}}}
    return {cloth:c.build(),glow:g.build()};},
  awnings(v){const c=new Cloth(), W=[[0x2f6fc0,0x2f6fc0],[0xe8892b,0xf6e7c8],[0x2f8f57,0x2f8f57],[0xd23c3c,0xf6e7c8],[0xf0b93a,0xf0b93a],[0x3c8fc8,0xf4f0e4]]; let n=v*2;   // tarpaulins and striped cloth strung over a market lane
    for(let j=0;j<3;j++){const z=-4.2+j*4.2, [a,b]=W[(n++*5+j)%6], l=j%2?WL:rand(-3.5,-2.4), r=j%2?rand(2.4,3.5):WR, yl=rand(6.3,7.1), yr=rand(6.3,7.1), d=rand(3.0,3.7), NX=8, NZ=3, P=(i,m)=>{const u=i/NX, w=m/NZ; return [lerp(l,r,u),lerp(yl,yr,u)-.62*4*u*(1-u)*(.55+.45*4*w*(1-w))-.12*Math.abs(2*w-1),z+(w-.5)*d];};
      for(let i=0;i<NX;i++) for(let m=0;m<NZ;m++) c.quad(P(i,m),P(i+1,m),P(i+1,m+1),P(i,m+1),i%2?b:a,.95-.07*m,.9-.07*m);
      for(const [x,y,m] of [[l,yl,0],[l,yl,3],[r,yr,0],[r,yr,3]]){const p=P(x===l?0:NX,m), w=x<0?WL:WR; if(Math.abs(p[0]-w)>.3) c.cord(p,[w,p[1]+.5,p[2]],.05,0x2c2622,3);}}
    return {cloth:c.build()};},
  shawls(v){const c=new Cloth(); let n=v*4;   // pashmina shawls hung out over Indra Chowk
    for(let j=0;j<3;j++){const z=-4+j*4, A=[WL,7.5,z], B=[WR,7.5,z+rand(-.6,.6)]; c.cord(A,B,.4);
      for(let i=0;i<9;i++){const u=(i+.5)/9, [x,y,zz]=hang(A,B,.4,u), w=.5, L=rand(1.25,1.85), col=VIVID[(n++*5+j*3)%8], s=rand(-.08,.08), h=t=>[[x-w+s*t,y-L*t,zz+.05*t],[x+w+s*t,y-L*t,zz-.05*t]]; const T=[0,.68,.76,.84,.92,1];
        for(let q=0;q<5;q++){const [a,b]=h(T[q]), [d,e]=h(T[q+1]); c.quad(a,b,e,d,q===1||q===3?0xffe6a8:col,q%2?.95:1,q%2?.95:.86);}}}
    return {cloth:c.build()};},
  washing(v){const c=new Cloth(); let n=v*5;   // the whole lane's washing, strung from house to house
    for(let j=0;j<3;j++){const z=-4+j*4, A=[WL,7.1+rand(-.2,.3),z+rand(-.5,.5)], B=[WR,7.1+rand(-.2,.3),z+rand(-.5,.5)]; c.cord(A,B,.45); let x=rand(.3,1.2);
      while(x<11){const u=x/12.1, [px,y,zz]=hang(A,B,.45,u), r=(n++*7+j)%10, s=rand(-.1,.1), q=(x0,x1,y0,y1,col,br=1)=>c.quad([px+x0,y-y0,zz],[px+x1,y-y0,zz],[px+x1+s*y1,y-y1,zz+s*.5],[px+x0+s*y1,y-y1,zz+s*.5],col,br,br*.94), col=VIVID[(n*3+j)%8];
        if(r<3){const [m,e]=SARI[n%SARI.length]; q(0,1.15,0,1.4,m); q(0,1.15,1.4,1.58,e); q(0,.12,0,1.4,e,.95); x+=1.35;}
        else if(r<7){const k2=r%2?0xf4efe4:col; q(.2,.68,.02,.74,k2); q(0,.2,.04,.34,k2,.92); q(.68,.88,.04,.34,k2,.92); x+=1.05;}
        else if(r<9){const k2=[0x2c3a56,0x5a4a3a,0x7a6a52][n%3]; q(0,.48,0,.24,k2); q(0,.22,.24,1.0,k2,.95); q(.26,.48,.24,1.0,k2,.9); x+=.66;}
        else{q(0,1.35,0,1.0,0xf2ede2); q(0,1.35,.78,.88,col); x+=1.55;} if(n%4===0) x+=rand(.3,1.1);}}
    return {cloth:c.build()};},
  marigolds(v){const c=new Cloth(), M=[0xff8c00,0xffb61c,0xff6f00];
    for(let j=0;j<3;j++){const z=-4+j*4, A=[WL,7.1,z], B=[WR,7.1,z+rand(-.6,.6)]; c.cord(A,B,.4,0x3c6a2a); for(let i=0;i<34;i++){const [x,y,zz]=hang(A,B,.4,(i+.5)/34); ballOf(c,x,y,zz,.13,M[(i+v)%3],.11);}
      for(let i=0;i<9;i++){const [x,y,zz]=hang(A,B,.4,(i+.5)/9), m=3+((i+j)%3)*2; for(let q=1;q<=m;q++) ballOf(c,x,y-q*.17,zz,.1,M[(q+i)%3],.09); ballOf(c,x,y-m*.17-.2,zz,.13,0xc8102e,.13);}}
    return {cloth:c.build()};},
  bunting(v){const c=new Cloth(); let n=v*3;   // paper pennants zigzagging over the street
    for(let j=0;j<4;j++){const f=j%2?1:-1, A=[WL,7.2,-4.5+j*3-f*1.6], B=[WR,7.2,-4.5+j*3+f*1.6]; c.cord(A,B,.55,0xd8d0c0); for(let i=0;i<20;i++){const p=hang(A,B,.55,(i+.12)/20), q=hang(A,B,.55,(i+.88)/20); c.tri(p,q,[(p[0]+q[0])/2,Math.min(p[1],q[1])-.52,(p[2]+q[2])/2+rand(-.08,.08)],i%3?VIVID[(n++)%8]:0xfff4dc);}}
    return {cloth:c.build()};},
  bulbs(v){const c=new Cloth(), g=new Cloth(), COL=[0xfff0b8,0xffe08a,0xfff6dc];
    for(let j=0;j<4;j++){const f=(j+v)%2?1:-1, A=[WL,7.4,-4.5+j*3-f*1.8], B=[WR,7.4,-4.5+j*3+f*1.8]; c.cord(A,B,.7); for(let i=0;i<15;i++){const [x,y,z]=hang(A,B,.7,(i+.5)/15); c.quad([x-.035,y,z],[x+.035,y,z],[x+.035,y-.1,z],[x-.035,y-.1,z],0x1c1a18); ballOf(g,x,y-.2,z,.115,COL[i%3],.13);}}
    return {cloth:c.build(),glow:g.build()};},
  flags(v){const gs=[]; for(let j=0;j<5;j++){const f=j%2?1:-1; gs.push(prayerFlagGeo(new THREE.Vector3(WL,7.6+rand(-.3,.3),-4.8+j*2.4-f*1.5),new THREE.Vector3(WR,7.6+rand(-.3,.3),-4.8+j*2.4+f*1.5),19,rand(.8,1.2),.46));} return {flags:joinUv(gs)};},
  trees(v){return canopy(v,[0x4f8a3c,0x3f7a34,0x6a9e48,0x356b2e],0);},
  jacaranda(v){return canopy(v,[0x9a7fe0,0x8668d0,0xb39aee,0x7a5cc6],1);},
  /** An old covered passage: you run through under the upstairs of a Newar house, carved posts and beams on both sides. */
  passage(v,first){const k=new Kit(), g=new Kit(), WOOD=0x5a3a24, DK=0x3a2516; HB.n=HB.i=0; const H=5.95;
    for(const o of [1,-1]){HB.o=o; tFront(-7.6,-BAY/2,BAY/2,.25,H,'bricks',hcol(0xb9a08e),2); hUp(-9,-7.6,-BAY/2,BAY/2,.26,'concrete',STONE);}
    HB.o=1; for(let i=0;i<4;i++) hDown(-9,3,-BAY/2+i*3,-BAY/2+i*3+3,H,'white',hcol(i%2?0x4a3020:0x54372a));
    for(let i=0;i<5;i++){const z=-BAY/2+.2+i*2.9; k.box(12,.34,.3,DK,0,H-.16,z); for(const s of [-1,1]){const x=s*4.3; k.box(.34,.5,.34,0x8a8377,x,.5,z); k.box(.26,4.4,.26,WOOD,x,2.9,z); k.box(.4,.16,.4,0x8a2a1c,x,1.9,z); k.box(.4,.1,.4,0xc9922e,x,3.6,z); k.box(.46,.22,.4,DK,x,5.1,z); k.box(1.5,.2,.28,WOOD,x-s*.25,5.45,z,0,0,s*.5); if(i<4) k.box(.1,.1,2.9,WOOD,x,4.75,z+1.45);}}
    for(const z of [-3,3]){k.box(.03,.7,.03,0x1c1a18,0,H-.5,z); g.box(.24,.34,.24,0xffc46a,0,H-.98,z); for(const a of [-.14,.14]) for(const b of [-.14,.14]) k.box(.04,.42,.04,0xc9922e,a,H-.98,z+b); k.box(.4,.05,.4,0xc9922e,0,H-.78,z); k.cone(.24,.2,0xc9922e,0,H-.66,z,4); k.box(.34,.05,.34,0xc9922e,0,H-1.19,z);}
    for(const [s,z,c] of [[-1,-1.6,0xa83a5a],[1,2.9,0x2f5f9a]]) person(k,s*4.45,.25,z+(v?1.4:0),0,c,{ry:-s*1.2}); for(const s of [-1,1]) for(let i=0;i<3;i++) k.cyl(.16-.03*i,.2+.06*i,i%2?0xc98a2c:0xb06a2c,s*4.45,.36,(v?-4.6:4.3)+i*.42,8);   // a few people out of the sun, brass pots by the wall
    if(first) frontage(k,H);
    const geo=slotGeometry([],k.parts); HB.n=HB.i=0; return {house:geo,glow:mergeParts(g.parts)};},
  /** The Ring Road dips under the junction: concrete walls with a painted band, strip lights along the roof. */
  underpass(v,first){const k=new Kit(), g=new Kit(), H=6.3; HB.n=HB.i=0; const C=hcol(0xa8a49c);
    for(const o of [1,-1]){HB.o=o; tFront(-7.7,-BAY/2,BAY/2,.25,1.15,'white',hcol(0x2f6f9a),3); tFront(-7.7,-BAY/2,BAY/2,1.15,1.5,'white',hcol(0xf0ece0),3); tFront(-7.7,-BAY/2,BAY/2,1.5,H,'concrete',C,3); hUp(-9,-7.7,-BAY/2,BAY/2,.26,'concrete',STONE); for(let i=0;i<6;i++) hFront(-7.68,o*(BAY/2-i*2),o*(BAY/2-i*2-1),.25,.6,'white',hcol(i%2?0x1c1c1c:0xf2c21a));}
    HB.o=1; for(let i=0;i<4;i++) hDown(-9,3,-BAY/2+i*3,-BAY/2+i*3+3,H,'concrete',hcol(0x8c8880)); for(let i=0;i<3;i++) k.box(12,.42,.5,0x7c7870,0,H-.2,-4+i*4);
    for(const x of [-2.9,2.9]) for(const z of [-3,3]){g.box(.16,.08,3.4,0xf4faff,x,H-.36,z); k.box(.3,.06,3.6,0x55585c,x,H-.3,z);}
    for(const s of [-1,1]) k.cyl(.07,BAY,0x5a6a74,s*4.5,H-.75,0,6,Math.PI/2);
    if(first){const z=BAY/2; HB.o=1; tSide(-9,3,z,H,8.2,'concrete',hcol(0xb8b4aa),3); for(const s of [-1,1]) k.box(1.5,H,.3,0xb8b4aa,s*5.3,H/2,z-.1); k.box(12.3,.3,.7,0x8c8880,0,8.3,z-.2); k.box(12.2,.5,.1,0xf2c21a,0,H+.28,z+.05); for(let i=0;i<12;i++) k.box(.5,.5,.06,0x1c1c1c,-5.5+i,H+.28,z+.09,0,0,.4); for(let x=-6;x<=6;x+=1.5) k.box(.07,1.0,.07,0x3f6a8a,x,8.9,z-.2); k.box(12.2,.08,.08,0x3f6a8a,0,9.4,z-.2);}
    const geo=slotGeometry([],k.parts); HB.n=HB.i=0; return {house:geo,glow:mergeParts(g.parts)};},
};
/** The house that stands over the passage, as you see it running up: brick, carved windows, struts under a tiled roof. */
function frontage(k,H){
  const z=BAY/2, WOOD=0x4a2e1c; HB.o=1; tSide(-9,3,z,H,H+2.6,'nPair',BRICK_T,3); tSide(-9,3,z,H+2.6,H+5,'nTiki',BRICK_T,3); for(const s of [-1,1]) k.box(1.6,H-.25,.3,0x9a4e38,s*5.2,H/2+.12,z-.16);
  k.box(12.2,.34,.4,WOOD,0,H+.02,z+.06); k.box(12.2,.1,.5,0xc9922e,0,H+.24,z+.08); for(let i=0;i<12;i++) k.box(.16,.2,.3,i%2?0x8a2a1c:0x2f6a4a,-5.5+i,H+.02,z+.24);
  for(let i=0;i<7;i++) k.box(.14,1.5,.14,WOOD,-5.4+i*1.8,H+4.5,z+.45,-.6);
  hq(-6.8,H+4.9,z+1.35,6.8,H+4.9,z+1.35,6.2,H+6.5,z-1.8,-6.2,H+6.5,z-1.8,0,.88,.45,'tiles',hcol(0xffffff),null,0,1,0,1,.9,1); k.box(13.6,.16,.14,WOOD,0,H+4.86,z+1.33); k.box(12.6,.2,.4,0x7a3a28,0,H+6.5,z-1.8);
}
/** Street trees whose crowns meet over the road; a jacaranda drops its flowers on it. */
function canopy(v,cols,petals){
  const k=new Kit(), c=new Cloth(), BARK=0x5b4636;
  for(const [s,z] of [[v%2?1:-1,-3],[v%2?-1:1,3]]){const x=s*4.35; k.cyl(.17,5.0,BARK,x,2.6,z,6,0,0,s*.05,1.35); k.cyl(.09,3.2,BARK,x-s*1.1,5.7,z,5,0,0,s*.85); k.cyl(.08,2.6,BARK,x+s*.1,5.9,z-.9,5,-.6,0,0); k.cyl(.07,2.4,BARK,x+s*.2,5.9,z+.8,5,.6,0,0); k.box(.9,.14,.9,0x8a8377,x,.3,z);
    for(const [dx,y,dz,r] of [[0,7.4,0,1.5],[-1.6,7.2,-.4,1.35],[-3.1,7.3,.5,1.15],[-1.2,7.9,1.5,1.2],[-.8,7.7,-1.8,1.25],[1.1,7.1,.8,1.1],[-2.5,7.9,-1.6,1.0],[-4.3,7.6,-.2,.85]]) k.leaf(r*rand(.9,1.1),pick(cols),x+s*dx,y+rand(-.1,.2),z+dz,7,1.15,.72,1.1);}
  if(petals) for(let i=0;i<46;i++){const x=rand(-3.4,3.4), z=rand(-6,6), r=rand(.05,.1), a=rand(0,6.28), C=Math.cos(a)*r, S=Math.sin(a)*r; c.quad([x-C,.02,z-S],[x+S,.02,z-C],[x+C,.02,z+S],[x-S,.02,z+C],pick(cols));}
  HB.n=HB.i=0; const g=slotGeometry([],k.parts); return petals?{house:g,cloth:c.build()}:{house:g};
}
/** Joins geometries that have uv, normal and colour (the strings of prayer flags). */
function joinUv(gs){
  const g=new THREE.BufferGeometry(), idx=[]; let base=0; for(const n of ['position','normal','uv','color']){const a=[]; for(const q of gs) for(const v of q.attributes[n].array) a.push(v); g.setAttribute(n,new THREE.Float32BufferAttribute(a,gs[0].attributes[n].itemSize));}
  for(const q of gs){for(const i of q.index.array) idx.push(i+base); base+=q.attributes.position.count;} g.setIndex(idx); g.computeBoundingSphere(); return g;
}
const DRESS_GEO={}, DRESS_MAT={cloth:CLOTH_MAT,solid:VC,glow:VC_GLOW,flags:LUNGTA_MAT,house:HOUSE_MAT};
/** A dressing's geometry: two versions of each, and for roofed ones the first bay with its front. Built when first needed. */
function dressGeo(kind,v,first){const key=kind+(first?'F':v); return DRESS_GEO[key]||(DRESS_GEO[key]=DRESS[kind](v,first));}
const bays=[], boards=[], BOARD_GEO=new THREE.PlaneGeometry(5.4,.84), boardMats={};
for(let i=0;i<15;i++){const g=new THREE.Group(), m=[0,1].map(()=>{const q=new THREE.Mesh(BOARD_GEO,VC); q.visible=false; g.add(q); return q;}); g.visible=false; world.add(g); bays.push({g,m,geo:null});}
for(let i=0;i<2;i++){const g=new THREE.Group(), c=new Cloth(), face=new THREE.Mesh(BOARD_GEO,VC); for(const s of [-1,1]){c.cord([s*2.6,.4,0],[s*6.05,1.1,0],.08); c.cord([s*2.6,-.38,0],[s*6.05,-.1,0],.05);} g.add(face,new THREE.Mesh(c.build(),CLOTH_MAT)); g.visible=false; world.add(g); boards.push({g,face});}
/** The cloth banner at the mouth of a quarter, its name as the street signs write it. */
function boardMat(q){return boardMats[q.n]||(boardMats[q.n]=signMat(q.np+' · '+q.n.toUpperCase(),{umbrellas:'#14509c',lamps:'#7a1f1f',awnings:'#1d6b3f',shawls:'#7b2460',marigolds:'#b8400a',passage:'#4a2414',washing:'#2f5a3a',underpass:'#1a3f8a'}[q.dress]||'#8a1c24','#fff3d4',512,80));}
/** Each frame: puts the dressing of the quarters near you over the road. Nothing is built unless a new kind comes into view (one a frame). */
function updateQuarters(){
  let n=0, b=0, built=false;
  if(ROUTE.live&&levelZone<0&&state!=='title'){const cur=legAt(dist), legs=[cur,legAfter(cur)]; if(cur.n) legs.unshift(ROUTE[cur.n-1]);
    for(const leg of legs) for(const w of quartersOf(leg)){const q=w.q, base=zoneOrigin+leg.start+w.a-dist; if(base>190||base+q.len<-20) continue;
      if(b<boards.length&&base>-12&&base<170&&(leg.n||w.a>110)){const B=boards[b++]; B.face.material=boardMat(q); B.g.position.set(0,q.dress==='passage'?6.75:q.dress==='underpass'?7.35:6.5+(q.up||0),q.cover?-base+.75:-base+1.5); B.g.children[1].visible=!q.cover; B.g.visible=true;}
      const N=Math.floor((w.b-w.a)/BAY+.01); for(let i=0;i<N&&n<bays.length;i++){const z=base+(i+.5)*BAY; if(z<-14||z>165) continue; const key=q.dress+(q.cover&&!i?'F':i%2); if(!DRESS_GEO[key]){if(built) continue; built=true;}
        const G=dressGeo(q.dress,i%2,!!q.cover&&!i), Y=bays[n++]; if(Y.geo!==G){Y.geo=G; const ks=Object.keys(G); Y.m.forEach((m,j)=>{m.visible=j<ks.length; if(m.visible){m.geometry=G[ks[j]]; m.material=DRESS_MAT[ks[j]];}});}
        Y.g.position.set(0,q.up||0,-z); Y.g.visible=true;}}}
  for(;n<bays.length;n++) bays[n].g.visible=false; for(;b<boards.length;b++) boards[b].g.visible=false;
}

/* ----- how the street bends ----- turn: how far it swings, over: metres from one bend to the next; hill: how much it rises and dips; kora: always to the right, round the stupa */
const BENDS={start:{turn:1,over:210,hill:.5},asan:{turn:1.15,over:170,hill:.4},putali:{turn:.6,over:340,hill:.7},bandh:{turn:.55,over:380,hill:.9},basantapur:{turn:.3,over:300,hill:.2},patan:{turn:.35,over:300,hill:.2},kalanki:{turn:.95,over:420,hill:.8},
  swayambhu:{turn:.4,over:260,hill:.3},raniban:{turn:1.5,over:190,hill:.5},pashupati:{turn:.7,over:260,hill:.4},dharahara:{turn:.6,over:320,hill:.4},samakhusi:{turn:1.15,over:180,hill:.7},boudha:{kora:.85,turn:.15,over:300,hill:.1},thamel:{turn:1.05,over:200,hill:.5}};
const BEND_MAX=0.0036, HILL_MAX=0.0013; let bendPh=[0,0,0];
function updateBend(dt){
  const calm=reducedMotion()||state==='title'||levelZone>=0||ui.hud.classList.contains('hidden'), B=BENDS[TOUR[stageAt(dist+40)].id], r=dist-runStart, w=(o,p)=>Math.sin(r/o*6.283+bendPh[p]);
  const straight=1-clamp(climbF*1.5,0,1), tx=calm?0:((w(B.over,0)*.75+w(B.over*1.73,1)*.45)*B.turn+(B.kora||0))*BEND_MAX*straight, ty=calm?0:(w(B.over*1.31,2)*.9-.25)*B.hill*HILL_MAX*straight, k=damp(calm?4:.9,dt);
  bend.x+=(tx-bend.x)*k; bend.y+=(ty-bend.y)*k;
}
const newBends=()=>{bendPh=[rand(0,.5),rand(0,6.28),rand(0,6.28)]; bend.x=bend.y=0;};
