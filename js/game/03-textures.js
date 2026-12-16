// Kathmandu Dash: Momo Run — textures. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   3. PROCEDURAL CANVAS TEXTURES
   ===================================================================== */
function canvasTex(w,h,draw,rx=1,ry=1){
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const g=c.getContext('2d'); draw(g,w,h);
  const t=new THREE.CanvasTexture(c); if(LINEAR) t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); t.anisotropy=MAX_ANISO; return t;
}
function speckle(g,w,h,n,cols,smin=1,smax=3){for(let i=0;i<n;i++){g.fillStyle=pick(cols);const s=rand(smin,smax);g.fillRect(Math.random()*w,Math.random()*h,s,s);}}
// Weathering: hairline cracks wander, grime and spills gather in blotches.
function crack(g,x,y,n,col='rgba(40,34,28,.45)'){g.strokeStyle=col;g.lineWidth=1;g.beginPath();g.moveTo(x,y);for(let j=0;j<n;j++){x+=rand(-6,6);y+=rand(3,9);g.lineTo(x,y);}g.stroke();}
function blotch(g,w,h,n,col,rmin,rmax){for(let i=0;i<n;i++){const x=rand(0,w),y=rand(0,h),r=rand(rmin,rmax),gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,col); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,2*r,2*r);}}
function laneLines(g,a=0.22){g.fillStyle=`rgba(255,255,240,${a})`;for(let y=0;y<256;y+=32){g.fillRect(87,y,3,18);g.fillRect(166,y,3,18);}}
/* Road surfaces, 512 x 512 for 7.2 m across and 10.8 m along (71 and 47 pixels a metre). The lanes meet at 1.1 m either
   side of the middle: tarmac marks that with faded paint, the old city with a strip of stone set in the brick. */
const ROAD_PX=512, LANE_X=[178,334];   // where two lanes meet, in pixels
/** Fine grain laid over a whole surface: one small square of noise, tiled. */
const grain=(()=>{const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), im=g.createImageData(128,128);
  for(let i=0;i<im.data.length;i+=4){const v=Math.random(), d=v<0.5; im.data[i]=im.data[i+1]=im.data[i+2]=d?0:255; im.data[i+3]=Math.pow(Math.abs(v-0.5)*2,2.2)*70;} g.putImageData(im,0,0); return c;})();
function grit(g,w,h,a=1){g.save(); g.globalAlpha=a; g.fillStyle=g.createPattern(grain,'repeat'); g.fillRect(0,0,w,h); g.restore();}
/** Dust and litter gather along the kerbs; feet and tyres polish the lanes. */
function wornRoad(g,w,h,dust,a=0.5){
  for(const [x0,x1] of [[0,46],[w,w-46]]){const gr=g.createLinearGradient(x0,0,x1,0); gr.addColorStop(0,`rgba(${dust},${a})`); gr.addColorStop(1,`rgba(${dust},0)`); g.fillStyle=gr; g.fillRect(Math.min(x0,x1),0,46,h);}
  for(const c of [100,256,412]){const gr=g.createLinearGradient(c-52,0,c+52,0); gr.addColorStop(0,'rgba(255,245,225,0)'); gr.addColorStop(.5,'rgba(255,245,225,.10)'); gr.addColorStop(1,'rgba(255,245,225,0)'); g.fillStyle=gr; g.fillRect(c-52,0,104,h);}
}
/** A long crack that forks, drawn in tarmac that has let go. It wraps at the edges, so tiles meet cleanly. */
function roadCrack(g,w,h,x,y,n,a=0.5){
  g.lineCap='round'; for(let j=0;j<n;j++){const nx=x+rand(-13,13), ny=y+rand(5,17); g.strokeStyle=`rgba(24,21,18,${a*rand(.6,1)})`; g.lineWidth=rand(.8,2);
    for(const oy of [0,-h]){g.beginPath(); g.moveTo(x,y+oy); g.lineTo(nx,ny+oy); g.stroke();} if(Math.random()<0.16){g.lineWidth=.8; g.beginPath(); g.moveTo(nx,ny); g.lineTo(nx+rand(-26,26),ny+rand(-4,18)); g.stroke();} x=nx; y=ny;}}
function tarmac(base,lines,dusty){return (g,w,h)=>{
  g.fillStyle=base; g.fillRect(0,0,w,h); speckle(g,w,h,2600,['rgba(0,0,0,.16)','rgba(255,248,235,.13)','rgba(0,0,0,.10)','rgba(255,248,235,.08)'],1,2.4); grit(g,w,h,.8);
  blotch(g,w,h,9,'rgba(20,18,16,.20)',30,90); blotch(g,w,h,6,'rgba(190,170,140,.14)',30,80);
  for(let i=0;i<3;i++){const pw=rand(60,150), ph=rand(40,120), px=rand(8,w-pw-8), py=rand(4,h-ph-4); g.fillStyle=`rgba(28,26,24,${rand(.07,.14)})`; g.fillRect(px,py,pw,ph); g.strokeStyle='rgba(14,13,12,.16)'; g.lineWidth=2; g.strokeRect(px,py,pw,ph);}   // tarred-over trenches
  for(let i=0;i<4;i++) roadCrack(g,w,h,rand(20,w-20),rand(0,h),randi(7,16),.42);
  for(let i=0;i<5;i++){g.fillStyle='rgba(16,15,14,.20)'; g.beginPath(); g.ellipse(rand(40,w-40),rand(30,h-30),rand(10,30),rand(6,15),rand(0,3),0,7); g.fill();}   // oil
  if(lines) for(const x of LANE_X) for(let y=0;y<h;y+=128){g.fillStyle=`rgba(244,240,224,${lines})`; g.fillRect(x-3,y+20,6,66); g.save(); g.beginPath(); g.rect(x-3,y+20,6,66); g.clip(); speckle(g,w,h,0,[],1,1); for(let i=0;i<26;i++){g.fillStyle='rgba(70,66,60,.75)'; g.fillRect(x-3+rand(0,5),y+20+rand(0,64),rand(1,3),rand(1,5));} g.restore();}   // paint the traffic has worn
  wornRoad(g,w,h,dusty?'176,152,114':'150,134,108',dusty?.75:.5);};}
/** Bricks on edge, w x h pixels each, in a running bond: no two fired alike, the joints packed with dust. */
function brickCourse(g,x0,x1,H,bw,bh,tone,joint){
  g.fillStyle=joint; g.fillRect(x0,0,x1-x0,H); g.save(); g.beginPath(); g.rect(x0,0,x1-x0,H); g.clip();
  for(let y=0,r=0;y<H;y+=bh,r++) for(let x=x0-bw;x<x1+bw;x+=bw){const v=rand(-20,20), k=Math.random(), c=k<0.08?[96,78,68]:k<0.16?[158,126,104]:tone; g.fillStyle=`rgb(${c[0]+v|0},${c[1]+v*.8|0},${c[2]+v*.7|0})`; g.fillRect(x+(r%2?bw/2:0)+.8,y+.7,bw-1.4,bh-1.3);}
  g.restore();}
function herringbone(g,x0,x1,H,L,tone,joint){   // L: a brick's length; it is half as wide (a repeat of L*2 both ways, so the tile closes)
  g.fillStyle=joint; g.fillRect(x0,0,x1-x0,H); g.save(); g.beginPath(); g.rect(x0,0,x1-x0,H); g.clip(); const W=L/2;
  for(let j=-2;j*W<H+L;j++) for(let i=-2;i*W<x1-x0+L*2;i++){const m=((i-j)%4+4)%4; if(m!==0&&m!==3) continue; const v=rand(-20,20), k=Math.random(), c=k<0.08?[92,74,64]:k<0.15?[156,124,102]:tone; g.fillStyle=`rgb(${c[0]+v|0},${c[1]+v*.8|0},${c[2]+v*.7|0})`;
    if(m===0) g.fillRect(x0+i*W+.7,j*W+.7,L-1.4,W-1.4); else g.fillRect(x0+i*W+.7,j*W+.7,W-1.4,L-1.4);}
  g.restore();}
/** Flagstones between x0 and x1: courses of slabs of uneven length. */
function flags(g,x0,x1,H,course,lo,hi,tone,joint,wob=14){
  g.fillStyle=joint; g.fillRect(x0,0,x1-x0,H);
  for(let y=0;y<H;y+=course){let x=x0-rand(0,lo); while(x<x1){const sw=rand(lo,hi), a=Math.max(x,x0)+1.2, b=Math.min(x+sw,x1)-1.2, v=rand(-wob,wob); if(b>a){g.fillStyle=`rgb(${tone[0]+v|0},${tone[1]+v|0},${tone[2]+v*.9|0})`; g.fillRect(a,y+1.2,b-a,course-2.4);
      g.fillStyle='rgba(255,255,255,.09)'; g.fillRect(a,y+1.2,b-a,1.6); g.fillStyle='rgba(0,0,0,.10)'; g.fillRect(a,y+course-3,b-a,1.8);} x+=sw;}}}
const stoneStrip=(g,x,H,c='#8d877b')=>{const n=16, d=H/n; g.fillStyle='#4c443b'; g.fillRect(x-9,0,18,H); for(let i=0;i<n;i++){const v=rand(-12,12); g.fillStyle=c; g.fillRect(x-7.5,i*d+1,15,d-2); g.fillStyle=v>0?`rgba(255,255,255,${v/90})`:`rgba(0,0,0,${-v/70})`; g.fillRect(x-7.5,i*d+1,15,d-2);}};
const roadTex=[
  canvasTex(ROAD_PX,ROAD_PX,tarmac('#5c5852',.5,false),1,2),
  // Asan: brick on edge, blackened and polished by a few hundred years of feet, flagstones down the middle
  canvasTex(ROAD_PX,ROAD_PX,(g,w,h)=>{const T=[126,82,66], J='#4a3a31'; brickCourse(g,0,LANE_X[0],h,17,8,T,J); brickCourse(g,LANE_X[1],w,h,17,8,T,J); flags(g,LANE_X[0],LANE_X[1],h,32,34,72,[128,120,108],'#4b443b'); for(const x of LANE_X) stoneStrip(g,x,h,'#9a9285');
    grit(g,w,h,.75); blotch(g,w,h,12,'rgba(34,26,20,.26)',24,80); blotch(g,w,h,8,'rgba(196,170,136,.18)',24,70); speckle(g,w,h,160,['rgba(70,110,40,.5)','rgba(210,170,60,.4)','rgba(190,60,40,.35)'],2,4); wornRoad(g,w,h,'150,122,94',.55);},1,2),   // cauliflower leaves, turmeric and chilli off the stalls
  // Basantapur (and, tinted, the ghats): grey-brown stone slabs with brick between
  canvasTex(ROAD_PX,ROAD_PX,(g,w,h)=>{flags(g,0,w,h,32,44,104,[142,132,117],'#564c41',16); for(const x of LANE_X){brickCourse(g,x-14,x+14,h,14,8,[134,86,68],'#4a3a31');}
    grit(g,w,h,.7); blotch(g,w,h,10,'rgba(40,32,24,.20)',30,90); blotch(g,w,h,6,'rgba(230,214,188,.14)',30,80); speckle(g,w,h,90,['rgba(245,245,240,.6)'],1.5,3); wornRoad(g,w,h,'168,148,120',.45);},1,2),   // pigeons
  // Boudha: pale granite setts round the kora, swept clean
  canvasTex(ROAD_PX,ROAD_PX,(g,w,h)=>{flags(g,0,w,h,32,30,58,[178,171,158],'#7d766a',13); for(const x of LANE_X) stoneStrip(g,x,h,'#8e8778'); grit(g,w,h,.5); blotch(g,w,h,8,'rgba(70,58,44,.14)',30,90); wornRoad(g,w,h,'190,176,150',.35);},1,2),
  // Swayambhu: worn stone steps, moss at the sides, one tread every 45 cm
  canvasTex(ROAD_PX,ROAD_PX,(g,w,h)=>{const n=24, d=h/n; for(let i=0;i<n;i++){const y=i*d; let x=-rand(0,60); g.fillStyle='#6d665a'; g.fillRect(0,y,w,d);
      while(x<w){const sw=rand(56,120), v=rand(-13,13); g.fillStyle=`rgb(${170+v|0},${162+v|0},${146+v|0})`; g.fillRect(x+1,y,sw-2,d*.66); x+=sw;}
      g.fillStyle='rgba(255,250,235,.28)'; g.fillRect(0,y+d*.60,w,1.6); g.fillStyle='#6a6256'; g.fillRect(0,y+d*.66,w,d*.34); g.fillStyle='rgba(20,16,12,.45)'; g.fillRect(0,y+d*.9,w,d*.1);}
    grit(g,w,h,.6); for(const x of LANE_X){g.fillStyle='rgba(70,60,48,.34)'; g.fillRect(x-2,0,4,h);}
    for(const [a,b] of [[0,70],[w,w-70]]){const gr=g.createLinearGradient(a,0,b,0); gr.addColorStop(0,'rgba(74,96,44,.55)'); gr.addColorStop(1,'rgba(74,96,44,0)'); g.fillStyle=gr; g.fillRect(Math.min(a,b),0,70,h);} speckle(g,w,h,240,['rgba(80,110,50,.4)','rgba(176,60,40,.28)'],1.5,3.5);},1,2),
  // Patan: herringbone brick in three runs between borders of stone
  canvasTex(ROAD_PX,ROAD_PX,(g,w,h)=>{const T=[138,82,64], J='#4b362c'; herringbone(g,0,LANE_X[0],h,16,T,J); herringbone(g,LANE_X[0],LANE_X[1],h,16,T,J); herringbone(g,LANE_X[1],w,h,16,T,J); for(const x of LANE_X) stoneStrip(g,x,h,'#9c9588');
    grit(g,w,h,.7); blotch(g,w,h,10,'rgba(38,26,20,.22)',30,90); blotch(g,w,h,8,'rgba(214,190,160,.16)',30,80); speckle(g,w,h,60,['rgba(245,245,240,.6)'],1.5,3); wornRoad(g,w,h,'166,140,114',.5);},1,2),
  canvasTex(ROAD_PX,ROAD_PX,(g,w,h)=>{tarmac('#756a5c',.34,true)(g,w,h); g.fillStyle='rgba(46,40,33,.12)'; for(const x of [62,124,220,282,376,440]) g.fillRect(x,0,18,h);},1,2),   // Ring Road: dusty, with the wheel tracks of ten thousand buses
  // Raniban: real asphalt grain from a road scan (Nick Russill's "Pothole, Vale of Glamorgan", CC BY, made seamless in
  // assets/textures/raniban-road.jpg), darkened to Kathmandu's dusty grey, with patch repairs, cracks, oil stains and
  // faded lane marks over it. The plain asphalt stands in until the photo arrives.
  (()=>{let img=null;
    const draw=(g,w,h)=>{g.setTransform(1,0,0,1,0,0);
      if(img){g.drawImage(img,0,0,w,h); g.globalCompositeOperation='saturation'; g.fillStyle='rgba(128,128,128,.8)'; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over'; g.fillStyle='rgba(30,32,34,.34)'; g.fillRect(0,0,w,h);} else {g.fillStyle='#5e5a54'; g.fillRect(0,0,w,h); speckle(g,w,h,5000,['#4f4b46','#6c6862','#57534d','#77726a'],1,3);}
      for(let i=0;i<3;i++){const pw=rand(40,110), ph=rand(30,80), px=rand(0,w-pw), py=rand(0,h-ph); g.fillStyle=`rgba(30,27,22,${rand(.1,.18)})`; g.fillRect(px,py,pw,ph); g.strokeStyle='rgba(20,18,15,.18)'; g.lineWidth=1.5; g.strokeRect(px,py,pw,ph);}   // squares of newer tar where it was patched
      g.strokeStyle='rgba(25,22,18,.32)'; g.lineWidth=1.4; for(let i=0;i<6;i++){g.beginPath();let x=rand(0,w),y=rand(0,h);g.moveTo(x,y);for(let j=0;j<8;j++){x+=rand(-16,16);y+=rand(-16,16);g.lineTo(x,y);}g.stroke();}
      for(let i=0;i<4;i++){g.fillStyle='rgba(30,26,22,.16)';g.beginPath();g.ellipse(rand(30,w-30),rand(30,h-30),rand(14,40),rand(8,20),rand(0,3),0,7);g.fill();}   // oil
      g.scale(w/256,h/256); laneLines(g,0.18); g.setTransform(1,0,0,1,0,0);};
    const t=canvasTex(512,512,draw,1,3), im=new Image();
    im.onload=()=>{img=im; draw(t.image.getContext('2d'),512,512); t.needsUpdate=true;}; im.src='assets/textures/raniban-road.jpg'; return t;})(),
];
// Prayer flags (lungta): one woodblock print, tinted per flag by vertex colour. A border, the wind horse carrying the
// jewel in the middle, a guardian roundel in each corner, and the mantra Om Mani Padme Hum (ༀ་མ་ཎི་པདྨེ་ཧཱུྃ) printed in
// Tibetan above and below the horse. The mantra is a picture (assets/textures/lungta-mantra.png, set in Noto Serif
// Tibetan, SIL OFL) so the game needs no Tibetan font; until it loads, plain lines of print stand in. The bottom edge is
// frayed (transparent notches, cut with alphaTest). The top strip of pixels stays plain white for the cord.
let mantraImg=null;
function drawLungta(g,w,h){
  g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,w,h); g.scale(w/128,h/128);
  g.fillStyle='#fff'; g.fillRect(0,0,128,118);
  for(let x=0;x<128;x+=4){const d=rand(0,10); g.fillRect(x,118,4,d);}   // frayed threads
  speckle(g,128,118,260,['rgba(0,0,0,.05)','rgba(255,255,255,.6)'],1,3);   // weathered cotton
  g.globalAlpha=0.8; g.strokeStyle='#202020'; g.fillStyle='#202020'; g.lineWidth=2.5; g.strokeRect(10,12,108,98);
  for(const [cx,cy] of [[22,24],[106,24],[22,98],[106,98]]){g.beginPath();g.arc(cx,cy,6,0,7);g.fill();}
  if(mantraImg) for(const y of [18,87]){const th=15, tw=th*mantraImg.width/mantraImg.height; g.drawImage(mantraImg,64-tw/2,y,tw,th);}
  else for(let y=20;y<104;y+=7) if(y<40||y>84) for(let x=32;x<96;x+=rand(5,9)) g.fillRect(x,y,rand(2,5),3);   // lines of print
  g.save(); g.translate(64,63); g.lineCap='round';   // the wind horse galloping, with the jewel on its back
  g.beginPath(); g.ellipse(2,0,17,8,0,0,7); g.fill();   // body
  g.beginPath(); g.moveTo(-10,-4); g.lineTo(-20,-17); g.lineTo(-13,-20); g.lineTo(-6,-6); g.closePath(); g.fill();   // neck
  g.beginPath(); g.ellipse(-20,-18,7,3.5,-0.5,0,7); g.fill();   // head
  g.lineWidth=4; g.beginPath(); g.moveTo(-10,4); g.lineTo(-20,12); g.moveTo(-6,5); g.lineTo(-8,17); g.moveTo(12,4); g.lineTo(22,14); g.moveTo(15,3); g.lineTo(14,17);   // legs mid-gallop
  g.moveTo(18,-3); g.quadraticCurveTo(28,-8,30,2); g.stroke();   // tail
  g.beginPath(); g.moveTo(2,-9); g.lineTo(6,-20); g.lineTo(10,-9); g.closePath(); g.fill(); g.beginPath(); g.arc(6,-21,3.5,0,7); g.fill();   // the jewel
  g.restore();
  g.globalAlpha=1;
}
const flagTex=canvasTex(256,256,drawLungta,1,1);
flagTex.anisotropy=1;
{const im=new Image(); im.onload=()=>{mantraImg=im; const c=flagTex.image; drawLungta(c.getContext('2d'),c.width,c.height); flagTex.needsUpdate=true;}; im.src='assets/textures/lungta-mantra.png';}
const swTex=canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#6e675d'; g.fillRect(0,0,w,h);   // Kathmandu pavement: 60 cm concrete slabs, none quite the same
  for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){const v=rand(-16,14), old=Math.random()<0.15, c=old?[128,120,108]:[156,151,142];
    g.fillStyle=`rgb(${c[0]+v|0},${c[1]+v|0},${c[2]+v|0})`; g.fillRect(x+2+rand(-1,1),y+2+rand(-1,1),60,60);
    if(Math.random()<0.2) crack(g,x+rand(8,56),y+3,6,'rgba(50,45,40,.5)');}
  speckle(g,w,h,1400,['rgba(0,0,0,.07)','rgba(255,255,255,.08)','rgba(90,80,60,.1)'],1,3);
  blotch(g,w,h,7,'rgba(50,40,30,.22)',6,18); blotch(g,w,h,2,'rgba(140,40,30,.18)',4,9);   // spills and paan stains
  g.fillStyle='rgba(110,95,70,.35)'; g.fillRect(0,0,6,h); g.fillRect(w-6,0,6,h);},1,9);   // dust against the curb and the wall
const topiTex=canvasTex(128,64,(g,w,h)=>{
  g.fillStyle='#1d1a2a'; g.fillRect(0,0,w,h); const cols=['#e8202a','#ff8c00','#ffd400','#19c37d','#ffffff','#1e4fd8','#ff2d8a'];
  for(let y=0;y<h-6;y+=8)for(let x=0;x<w;x+=8){g.fillStyle=pick(cols);g.beginPath();g.moveTo(x+4,y);g.lineTo(x+8,y+4);g.lineTo(x+4,y+8);g.lineTo(x,y+4);g.fill();}
  g.fillStyle='#e8202a'; g.fillRect(0,h-6,w,6);},3,1);
const omTex=canvasTex(256,64,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#f6cf55'); gr.addColorStop(.5,'#d9a21b'); gr.addColorStop(1,'#a8770c'); g.fillStyle=gr; g.fillRect(0,0,w,h);
  g.fillStyle='#7a4a00'; g.fillRect(0,0,w,6); g.fillRect(0,h-6,w,6);
  g.fillStyle='#7a1010'; g.font='bold 30px "Baloo 2","Kohinoor Devanagari","Noto Sans Devanagari",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('ॐ मणि पद्मे हूँ',w/2,h/2+2);},2,1);
const eyesTex=canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#f4ead3'; g.fillRect(0,0,w,h); g.fillStyle='#c99a2e'; g.fillRect(0,0,w,26); g.fillRect(0,h-22,w,22);
  g.lineCap='round'; g.strokeStyle='#1a1a1a';
  for(const s of [-1,1]){const cx=128+s*58;
    g.lineWidth=7; g.beginPath(); g.moveTo(cx-40,98); g.quadraticCurveTo(cx,68,cx+40,98); g.stroke();
    g.fillStyle='#fff'; g.beginPath(); g.moveTo(cx-38,128); g.quadraticCurveTo(cx,104,cx+38,128); g.quadraticCurveTo(cx,146,cx-38,128); g.fill(); g.lineWidth=4; g.stroke();
    g.fillStyle='#1d3f8a'; g.beginPath(); g.arc(cx-s*5,126,11,0,7); g.fill(); g.fillStyle='#000'; g.beginPath(); g.arc(cx-s*5,126,5,0,7); g.fill();}
  g.fillStyle='#d32f2f'; g.beginPath(); g.arc(128,84,7,0,7); g.fill();
  g.fillStyle='#1a1a1a'; g.font='bold 84px serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('१',128,188);});
/** Lettering painted straight onto a vehicle or wall: no frame, transparent where there is no paint. */
function signMatPlain(txt,bg,fg,w=256,h=64){
  const tx=canvasTex(w,h,(g,W,H)=>{g.clearRect(0,0,W,H);let fs=Math.round(H*0.72);const font=s=>`700 ${s}px "Kohinoor Devanagari","Noto Sans Devanagari","Baloo 2",sans-serif`;g.font=font(fs);
    while(g.measureText(txt).width>W-12&&fs>12){fs-=2;g.font=font(fs);} g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;g.fillText(txt,W/2,H/2+2);});
  return new THREE.MeshLambertMaterial({map:tx,transparent:true,alphaTest:0.3});
}
/** A painted board: background, a frame of studs, and the name in bold. Drawn at (0,0) size W×H. */
function drawSign(g,txt,bg,fg,W,H){
    const L=txt.split('\n'), tall=L.length>1||H>W; g.fillStyle=bg; g.fillRect(0,0,W,H); g.strokeStyle=fg; g.lineWidth=tall?3:4; g.strokeRect(5,5,W-10,H-10);
    g.fillStyle=fg; if(!tall) for(let x=14;x<W-10;x+=18){g.beginPath();g.arc(x,10,2.5,0,7);g.fill();g.beginPath();g.arc(x,H-10,2.5,0,7);g.fill();}
    let fs=Math.round(tall?H*0.8/(L.length+.4):H*0.47); const font=s=>`800 ${s}px "Baloo 2","Kohinoor Devanagari",sans-serif`, wide=()=>Math.max(...L.map(t=>g.measureText(t).width)); g.font=font(fs);
    while(wide()>W-(tall?20:30)&&fs>12){fs-=2;g.font=font(fs);}
    g.textAlign='center'; g.textBaseline='middle'; L.forEach((t,i)=>{const y=H/2+(i-(L.length-1)/2)*fs*1.02; g.fillStyle='rgba(0,0,0,.3)'; g.fillText(t,W/2+2,y+4); g.fillStyle=fg; g.fillText(t,W/2,y+2);});}
function signMat(txt,bg,fg,w=256,h=72){
  const tx=canvasTex(w,h,(g,W,H)=>drawSign(g,txt,bg,fg,W,H));
  tx.wrapS=tx.wrapT=THREE.ClampToEdgeWrapping;
  return new THREE.MeshLambertMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0});
}
/* Shop signs in the way Kathmandu actually letters them: English and Devanagari mixed, the shop's trade rather than a
   brand (never a real business name). */
const SIGN_SETS={
  thamel:[['MOMO & CHOWMEIN','#e8202a','#ffd400'],['TREKKING GEAR','#1e4fd8','#fff'],['PASHMINA HOUSE','#19c37d','#fff'],['चिया नास्ता','#ffd400','#e8202a'],['SINGING BOWL & HANDICRAFT','#7a1fa2','#ffd400'],
    ['BOOKS & MAPS','#ff2d8a','#fff'],['खाजा घर','#ff7a00','#fff'],['GUEST HOUSE','#00a0b0','#fff'],['थकाली भान्छा','#c2185b','#fff'],['ROOFTOP RESTAURANT','#2e7d32','#ffd400'],['सेकुवा','#e8202a','#fff']],
  newroad:[['मोबाइल सेन्टर','#1e4fd8','#fff'],['ELECTRONICS & REPAIRING','#111111','#ffd400'],['रेडिमेड पसल','#e8202a','#fff'],['CYBER & PHOTOCOPY','#00a0b0','#fff'],['PHOTO STUDIO','#7a1fa2','#fff'],
    ['TAILORING & CUTTING','#ffd400','#e8202a'],['SAREE CENTRE','#c2185b','#ffd400'],['मिठाई पसल','#ff7a00','#fff'],['GOLD & SILVER JEWELLERS','#3b2314','#ffd400']],
  ring:[['CEMENT & ROD SUPPLIERS','#9e9e9e','#111'],['किराना पसल','#e8202a','#ffd400'],['रिचार्ज कार्ड','#1e4fd8','#fff'],['DRIVING SCHOOL','#ffd400','#111'],
    ['होटल तथा लज','#2e7d32','#fff'],['टायर पंक्चर','#111','#ff7a00']],
  // Raniban's hill road (owner's guide): the everyday shops of a residential road, by trade only
  raniban:[['ग्यास पसल · LP GAS','#c62828','#fff'],['किराना पसल','#e8202a','#ffd400'],['साइकल मर्मत','#1e4fd8','#fff'],['NURSERY · नर्सरी','#2e7d32','#fff'],
    ['मोमो पसल','#ff7a00','#fff'],['थकाली भान्छा','#c2185b','#fff'],['दूध दही पसल','#f4f4f4','#1e4fd8'],['CYBER CAFE','#00a0b0','#fff'],
    ['औषधि पसल · PHARMACY','#ffffff','#2e7d32'],['चिया नास्ता','#ffd400','#e8202a']],
  school:[['विद्यालय · SCHOOL','#1e4fd8','#ffffff']],
  // Raniban's two landmarks (owner's guide): the microbus stand and Nursery Chowk, on boards that face the runner
  micro:[['माइक्रोबस बिसौनी · MICRO STATION','#1e4fd8','#ffffff']],
  nchowk:[['नर्सरी चोक · NURSERY CHOWK','#2e7d32','#ffffff']],
  // Thamel after dark: what stays open (bars, dohori, sekuwa and momo), lettered like neon on a dark board
  thamelNight:[['LIVE MUSIC','#12061c','#ff3df0'],['HAPPY HOUR','#04121c','#3de8ff'],['ROOFTOP BAR','#140a02','#ffb020'],['दोहोरी साँझ','#1c0404','#ff4848'],
    ['सेकुवा कर्नर','#1c0a02','#ff7a1a'],['MOMO & THUKPA','#1c0606','#ffd400'],['DJ NIGHT','#0a0618','#7cff4a']],
  // Boards that hang out over the pavement, facing you as you come: Thamel by day, and lit at night
  blade:[['HOTEL','#1f4f8f','#ffffff'],['MONEY\nEXCHANGE','#f2c200','#9c1c1c'],['SPA &\nMASSAGE','#3f7a5c','#ffffff'],['TATTOO','#161616','#ff5a4a'],['CAFE','#5a3420','#ffe2a0'],['TREK\n& TOUR','#1e6b3a','#ffd400'],['होटल','#a81c1c','#ffffff'],['BAKERY','#c8642a','#fff8e0']],
  bladeCity:[['COLLEGE','#1a3f8a','#ffffff'],['IELTS\nPTE','#c8202a','#ffffff'],['DENTAL','#f4f7f7','#0a6a7a'],['BEAUTY\nPARLOUR','#b8326a','#ffffff'],['बैंक\nBANK','#1e6b3a','#ffffff']],   // everywhere else in the city
  bladeNight:[['BAR','#14061e','#ff3df0'],['HOTEL','#04121c','#3de8ff'],['दोहोरी','#1c0404','#ff5a4a']],
  // Putalisadak: classes and consultancies, one board to a floor
  study:[['IELTS · PTE · TOEFL','#c8202a','#ffffff'],['STUDY IN AUSTRALIA','#1a3f8a','#ffd400'],['STUDY IN JAPAN','#ffffff','#c8202a'],['लोकसेवा तयारी कक्षा','#1e6b3a','#ffffff'],['COMPUTER TRAINING','#1c1c24','#3de8ff'],['+2 · BBS · MBS TUITION','#f2c200','#1c1c1c'],['KOREAN LANGUAGE','#0a5a9a','#ffffff'],['VISA CONSULTANCY','#f4f4f0','#1a3f8a'],['PHOTOCOPY · PRINT','#00707a','#ffffff'],['BOOKS & STATIONERY','#8a2a5a','#ffffff'],['ENGLISH CLASS','#d8601a','#ffffff'],['CA COACHING','#2a2a6a','#ffd400']],
  // Asan's few painted boards, by trade
  asan:[['मसला पसल','#7a2a1a','#ffd98a'],['तामा · पित्तल भाँडा','#3b2314','#ffd400'],['पूजा सामग्री','#9a1c1c','#ffe9a0'],['चामल · दाल','#e8dcc0','#7a1f1f'],['धागो · पोते','#8a1a4a','#ffd9a0'],['जडीबुटी','#2e5a2e','#f4e8b0'],['टोपी पसल','#23305e','#ffffff']],
  // an ordinary neighbourhood's shops
  suburb:[['किराना पसल','#c8202a','#ffd400'],['FRESH HOUSE · मासु','#b01c24','#ffffff'],['BEAUTY PARLOUR','#b8326a','#ffffff'],['कोठा भाडामा · TO-LET','#f7f5ee','#b01c24'],['HARDWARE','#e8ac00','#1c1c1c'],['टेलर्स','#23305e','#ffffff'],['दाल भात तरकारी','#2e7d32','#ffffff'],['DENTAL CLINIC','#f4f7f7','#0a6a7a'],['STATIONERY','#5a3a8a','#ffffff']],
  // painted straight on a bare side wall
  wall:[['चाउचाउ\nNOODLES','#c8202a','#ffd400'],['सिमेन्ट\nCEMENT','#2f6b4a','#ffffff'],['रङ्ग\nPAINTS','#1a3f8a','#ffd400'],['STUDY\nABROAD','#f2c200','#1a3f8a']],
  // round the Boudha stupa
  kora:[['THANGKA GALLERY','#6e1f1c','#ffd98a'],['CAFE · STUPA VIEW','#3b2314','#ffd98a'],['TIBETAN HANDICRAFT','#23305e','#ffd400'],['धूप · INCENSE','#8a5a1a','#ffffff'],['SINGING BOWLS','#7a1f1f','#ffe9a0'],['THUKPA · MOMO','#a81c1c','#ffd400']],
  // smaller shops beside the big ones, in Thamel and on New Road
  lane:[['सुन चाँदी पसल','#3b0f14','#ffd400'],['WATCH CENTRE','#161616','#e8c87a'],['SHOE CENTRE','#b01c24','#ffffff'],['OPTICALS','#0a6a7a','#ffffff'],['CAMERA REPAIR','#222222','#ffd400'],['TEA & SPICES','#2e5a2e','#f4e8b0'],['SOUVENIRS','#8a4a1a','#fff2c8']],
};
/** Each kind of board's size in the sheet, in pixels: shop fronts 244 x 72, upper-floor boards 196 x 52, hanging boards 112 x 141. */
const SIGN_PX={ring:[328,110],micro:[330,110],nchowk:[330,110],wall:[232,141],blade:[112,141],bladeNight:[112,141],bladeCity:[112,141],study:[196,52],asan:[196,52],suburb:[196,52],kora:[196,52],lane:[196,52]};
const NEON_SIGN_MATS=[], NEON_COL=new Map(), SIGN_OFF=new Map();   // night signs glow brighter than day ones, and go dark in a power cut
/* Shop signs are all painted into one texture (an atlas) and drawn as instances, three draw calls for every sign on
   the street (see SIGN_INST in 06-track.js). SIGN_MATS[set][i] is a key that stands for one sign: SIGN_RECT says where
   it is in the atlas, SIGN_CLASS how it is lit ('day', 'neon' at night in Thamel, 'off' for a shut shop). */
const signMats=[]; const SIGN_MATS={}, SIGN_RECT=new Map(), SIGN_CLASS=new Map();
const SIGN_ATLAS=(()=>{
  const W=1024, PAD=4, cells=[], all=[]; let x=0,y=0,rowH=0;
  for(const k in SIGN_SETS) for(const s of SIGN_SETS[k]){const [w,h]=SIGN_PX[k]||[248,66]; all.push({k,s,w,h});}
  for(const c of all.slice().sort((a,b)=>b.h-a.h||b.w-a.w)){   // tallest first, row by row
    if(x+c.w+PAD*2>W){x=0;y+=rowH;rowH=0;} c.x=x+PAD; c.y=y+PAD; x+=c.w+PAD*2; rowH=Math.max(rowH,c.h+PAD*2);}
  cells.push(...all);   // in the order of SIGN_SETS, which is how SIGN_MATS is numbered
  const H=THREE.MathUtils.ceilPowerOfTwo(y+rowH);
  const tex=canvasTex(W,H,(g)=>{for(const c of cells){g.fillStyle=c.s[1]; g.fillRect(c.x-PAD,c.y-PAD,c.w+PAD*2,c.h+PAD*2);   // padding in the board colour, so far-off mipmaps don't bleed
    g.save(); g.translate(c.x,c.y); g.beginPath(); g.rect(0,0,c.w,c.h); g.clip(); drawSign(g,c.s[0],c.s[1],c.s[2],c.w,c.h); g.restore();}});
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
  for(const c of cells){const m=new THREE.MeshLambertMaterial(); (SIGN_MATS[c.k]||(SIGN_MATS[c.k]=[])).push(m);
    SIGN_RECT.set(m,[c.x/W,1-(c.y+c.h)/H,c.w/W,c.h/H]); SIGN_CLASS.set(m,c.k==='thamelNight'||c.k==='bladeNight'?'neon':'day');
    if(c.k==='thamelNight') NEON_COL.set(m,new THREE.Color(c.s[2]).getHex());}
  return tex;})();
// unlit copies of the day signs, for shops shut for the night (Thamel) or for a bandh (New Road)
for(const m of SIGN_MATS.thamel.concat(SIGN_MATS.newroad)){const off=new THREE.MeshLambertMaterial(); SIGN_RECT.set(off,SIGN_RECT.get(m)); SIGN_CLASS.set(off,'off'); SIGN_OFF.set(m,off);}
/** Sky pictures run on sideways but must not repeat upwards: their solid bottom row would show as a thin line across the sky. */
const skyStrip=t=>{t.wrapT=THREE.ClampToEdgeWrapping; return t;};
/** Long thin winter clouds, white on black (the sky dome reads the brightness; 02-scene.js). It runs on sideways. */
SKY.map.value=(()=>{const t=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#000'; g.fillRect(0,0,w,h); g.globalCompositeOperation='lighter';
  for(let i=0;i<15;i++){const cx=(i*197)%w, cy=h*.2+((i*89)%100)/100*h*.62, L=36+(i*53)%70, n=12; for(let j=0;j<n;j++){const t=j/(n-1)*2-1, r=(1-t*t*.75)*(9+(i*31+j*17)%11), x=cx+t*L, y=cy+Math.sin(j*1.7+i)*4; for(const o of [-w,0,w]){const q=g.createRadialGradient(0,0,0,0,0,r); q.addColorStop(0,'rgba(255,255,255,.26)'); q.addColorStop(1,'rgba(255,255,255,0)'); g.save(); g.translate(x+o,y); g.scale(2.6,.8); g.fillStyle=q; g.fillRect(-r,-r,r*2,r*2); g.restore();}}}});
  t.encoding=THREE.LinearEncoding; t.wrapS=THREE.RepeatWrapping; return skyStrip(t);})();
function texMountains(layer){return skyStrip(canvasTex(1024,256,(g,w,h)=>{
  const peaks=layer===0?[[70,176,1.3],[150,168,1.5],[300,184,1.1],[455,160,1.8],[480,170,1.6],[640,178,1.3],[760,164,1.7],[905,180,1.2],[1000,172,1.4]]   // Langtang, Ganesh and Jugal Himal: small and far
    :[[60,128,.75],[250,108,.8],[430,136,.6],[640,100,.75],[850,118,.7],[1010,130,.7]];
  const H=new Float32Array(w);
  for(let x=0;x<w;x++){let y=h;for(const p of peaks)y=Math.min(y,p[1]+Math.abs(x-p[0])*p[2]);y+=Math.sin(x*0.09)*2+Math.sin(x*0.27+layer)*1.3+Math.sin(x*0.6)*0.7;H[x]=Math.min(h,y);}
  g.fillStyle=layer===0?'#a9b8d2':'#56688a'; g.beginPath(); g.moveTo(0,h); for(let x=0;x<w;x++) g.lineTo(x,H[x]); g.lineTo(w,h); g.fill();
  const snowLine=layer===0?214:0;   // the valley rim (near layer) never has snow
  for(let x=0;x<w;x++){const depth=Math.max(0,(snowLine-H[x]))*(layer===0?0.7:0.35)+Math.sin(x*0.5)*2;if(depth<=0||!snowLine)continue;
    g.fillStyle=(H[Math.min(w-1,x+3)]-H[Math.max(0,x-3)])>0?'#ffffff':'#dfe8f5'; g.fillRect(x,H[x],1,depth);}
  if(layer===1){g.fillStyle='rgba(40,60,50,.5)';g.beginPath();g.moveTo(0,h);for(let x=0;x<w;x+=8)g.lineTo(x,h-30-Math.sin(x*0.02)*12-Math.sin(x*0.07)*6);g.lineTo(w,h);g.fill();}
}));}
const puffTex=canvasTex(64,64,(g)=>{const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);});
const shadowTex=canvasTex(64,64,(g)=>{const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);});
// Tihar rangoli floor art
const rangoliTex=canvasTex(256,256,(g,w,h)=>{
  const cols=['#ff2d8a','#ffc928','#19c37d','#1e4fd8','#ff7a00','#ffffff','#e8202a'];
  g.translate(128,128);
  for(let ring=5;ring>=1;ring--){const n=ring*4+4,r=ring*22;g.fillStyle=cols[ring%cols.length];
    for(let i=0;i<n;i++){g.save();g.rotate(i/n*Math.PI*2);g.beginPath();g.ellipse(0,-r,9+ring,20+ring*2,0,0,7);g.fill();g.restore();}}
  g.fillStyle='#ffc928';g.beginPath();g.arc(0,0,16,0,7);g.fill();g.fillStyle='#e8202a';g.beginPath();g.arc(0,0,7,0,7);g.fill();
});
[puffTex,shadowTex,rangoliTex].forEach(t=>{t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;});
// rolling shop shutter: corrugated steel with a painted shop name band
const shutterTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#8c9197';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=6){g.fillStyle='#a7adb3';g.fillRect(0,y,w,3);g.fillStyle='#6e7378';g.fillRect(0,y+4,w,1);}
  g.fillStyle='rgba(120,60,20,.25)';for(let i=0;i<14;i++)g.fillRect(rand(0,w),rand(0,h),rand(4,18),rand(2,8));
  g.fillStyle='#2a2a2a';g.fillRect(w/2-8,h-10,16,6);});
// distant city skyline between the street and the hills: houses, water tanks, pagoda roofs, a stupa, phone towers
function texCity(layer){return skyStrip(canvasTex(1024,128,(g,w,h)=>{
  g.fillStyle=layer?'#4d5566':'#6a7184';
  let x=0;
  while(x<w){const bw=rand(14,38),bh=rand(22,layer?60:46);g.fillRect(x,h-bh,bw,bh);
    if(Math.random()<0.35){g.fillRect(x+bw*0.3,h-bh-7,8,7);}                                  // water tank on the roof
    if(Math.random()<0.06){const px=x+bw/2,py=h-bh;g.beginPath();g.moveTo(px-18,py);g.lineTo(px,py-12);g.lineTo(px+18,py);g.fill();g.beginPath();g.moveTo(px-12,py-10);g.lineTo(px,py-20);g.lineTo(px+12,py-10);g.fill();}
    if(Math.random()<0.03){g.fillRect(x+bw/2-1,h-bh-34,2,34);g.fillRect(x+bw/2-5,h-bh-34,10,3);}  // phone tower
    x+=bw+rand(-4,2);}
  if(!layer){const sx=w*0.62;g.beginPath();g.arc(sx,h-40,18,Math.PI,0);g.fill();g.fillRect(sx-4,h-70,8,14);g.beginPath();g.moveTo(sx-6,h-70);g.lineTo(sx,h-86);g.lineTo(sx+6,h-70);g.fill();}
  g.fillStyle='rgba(255,214,130,.9)';
  for(let i=0;i<220;i++){const wx=rand(0,w),wy=rand(h-40,h-4);g.fillRect(wx,wy,2,2);}
},1,1));}
