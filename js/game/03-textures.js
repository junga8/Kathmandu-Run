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
// Weathering: rain streaks run down from ledges and sills, grime collects under them, hairline cracks wander.
function streaks(g,x0,x1,y,len,a=0.14){for(let i=0;i<9;i++){const x=rand(x0,x1),l=len*rand(.4,1),gr=g.createLinearGradient(0,y,0,y+l);
  gr.addColorStop(0,`rgba(60,50,40,${a})`); gr.addColorStop(1,'rgba(60,50,40,0)'); g.fillStyle=gr; g.fillRect(x,y,rand(2,6),l);}}
function crack(g,x,y,n,col='rgba(40,34,28,.45)'){g.strokeStyle=col;g.lineWidth=1;g.beginPath();g.moveTo(x,y);for(let j=0;j<n;j++){x+=rand(-6,6);y+=rand(3,9);g.lineTo(x,y);}g.stroke();}
function blotch(g,w,h,n,col,rmin,rmax){for(let i=0;i<n;i++){const x=rand(0,w),y=rand(0,h),r=rand(rmin,rmax),gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,col); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,2*r,2*r);}}
function brickWall(g,w,h){
  g.fillStyle='#6a2a1b'; g.fillRect(0,0,w,h);
  for(let y=0,r=0;y<h;y+=8,r++){const off=r%2?11:0;for(let x=-22;x<w+22;x+=22){const v=rand(-16,16);g.fillStyle=`rgb(${170+v|0},${74+v*.6|0},${48+v*.4|0})`;g.fillRect(x+off+1,y+1,20,6);}}
}
function lattice(g,x,y,w,h,bg,line){
  g.fillStyle=bg; g.fillRect(x,y,w,h); g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.strokeStyle=line; g.lineWidth=3;
  for(let i=-h;i<w+h;i+=12){g.beginPath();g.moveTo(x+i,y);g.lineTo(x+i+h,y+h);g.stroke();g.beginPath();g.moveTo(x+i+h,y);g.lineTo(x+i,y+h);g.stroke();}
  g.restore();
}
function texNewari(glow){return canvasTex(256,256,(g,w,h)=>{
  if(glow){g.fillStyle='#000';g.fillRect(0,0,w,h);lattice(g,92,78,72,110,'#ffad3a','#000');return;}
  brickWall(g,w,h); blotch(g,w,h,5,'rgba(30,20,15,.28)',20,46); blotch(g,w,h,3,'rgba(220,200,170,.16)',14,30); streaks(g,0,w,0,70,0.18);
  g.fillStyle='#3b2314'; g.fillRect(0,240,w,16); g.fillStyle='#5b3a22'; for(let x=0;x<w;x+=16) g.fillRect(x+4,244,8,8);
  g.fillStyle='#5b3a22'; g.beginPath(); g.arc(128,48,34,Math.PI,0); g.fill(); g.fillStyle='#8a5c34'; g.beginPath(); g.arc(128,48,20,Math.PI,0); g.fill();
  g.fillStyle='#2e1b0f'; g.fillRect(70,56,116,154); g.fillStyle='#4a2e1a'; g.fillRect(56,46,144,14); g.fillRect(62,206,132,10);
  g.fillStyle='#7a5434'; for(let y=62;y<204;y+=10){g.fillRect(76,y,6,6);g.fillRect(174,y,6,6);}
  lattice(g,92,78,72,110,'#1a0e07','#6e4a2c');
});}
function texPlaster(glow){return canvasTex(256,256,(g,w,h)=>{
  if(glow){g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#ffd27a';g.fillRect(60,70,136,110);g.fillStyle='#000';g.fillRect(126,70,4,110);g.fillRect(60,122,136,4);return;}
  g.fillStyle='#f4efe6'; g.fillRect(0,0,w,h); speckle(g,w,h,900,['rgba(0,0,0,.05)','rgba(0,0,0,.08)','rgba(255,255,255,.3)'],1,3);
  blotch(g,w,h,6,'rgba(120,100,70,.10)',24,60); g.fillStyle='rgba(90,70,50,.12)'; g.fillRect(0,0,w,10); streaks(g,0,w,10,70,0.18);
  g.fillStyle='#fff'; g.fillRect(52,62,152,126); g.fillStyle='#3d5368'; g.fillRect(60,70,136,110);
  g.fillStyle='rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(70,170); g.lineTo(120,80); g.lineTo(140,80); g.lineTo(90,170); g.fill();
  g.fillStyle='#fff'; g.fillRect(126,70,4,110); g.fillRect(60,122,136,4);
  streaks(g,64,192,188,48,0.24); crack(g,rand(10,40),rand(20,120),8); crack(g,rand(214,246),rand(60,150),6);
  g.fillStyle='#d8d0c4'; g.fillRect(40,196,176,8); for(let x=44;x<216;x+=12) g.fillRect(x,204,4,28); g.fillRect(40,230,176,6);
  streaks(g,0,w,236,10,0.1); g.fillStyle='#c9c0b2'; g.fillRect(0,246,w,10); g.fillStyle='rgba(70,60,50,.25)'; g.fillRect(0,244,w,2);
});}
function texBoudha(glow){return canvasTex(256,256,(g,w,h)=>{
  if(glow){g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#ffc060';g.fillRect(100,92,56,80);return;}
  g.fillStyle='#f7f3ea'; g.fillRect(0,0,w,h); speckle(g,w,h,600,['rgba(0,0,0,.04)','rgba(120,100,60,.06)'],1,4);
  g.fillStyle='#7a1f1f'; g.fillRect(0,0,w,28); g.fillStyle='#e0a020'; g.fillRect(0,28,w,5);
  g.fillStyle='#1d1d1d'; g.beginPath(); g.moveTo(84,76); g.lineTo(172,76); g.lineTo(186,192); g.lineTo(70,192); g.fill();
  g.fillStyle='#6b2a1a'; g.fillRect(98,90,60,84); g.fillStyle='#2e4a5a'; g.fillRect(102,94,24,36); g.fillRect(130,94,24,36); g.fillRect(102,134,24,36); g.fillRect(130,134,24,36);
  g.fillStyle='#e0a020'; g.fillRect(80,70,96,6); g.fillStyle='#bfb8a8'; g.fillRect(0,246,w,10);
});}
const T={newari:texNewari(false),newariG:texNewari(true),plaster:texPlaster(false),plasterG:texPlaster(true),boudha:texBoudha(false),boudhaG:texBoudha(true)};
function laneLines(g,a=0.22){g.fillStyle=`rgba(255,255,240,${a})`;for(let y=0;y<256;y+=32){g.fillRect(87,y,3,18);g.fillRect(166,y,3,18);}}
const roadTex=[
  canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#5e5a54'; g.fillRect(0,0,w,h); speckle(g,w,h,1800,['#4f4b46','#6c6862','#57534d','#77726a'],1,3);
    g.strokeStyle='rgba(30,28,25,.5)'; g.lineWidth=1.5; for(let i=0;i<5;i++){g.beginPath();let x=rand(0,w),y=rand(0,h);g.moveTo(x,y);for(let j=0;j<5;j++){x+=rand(-18,18);y+=rand(-18,18);g.lineTo(x,y);}g.stroke();}
    for(let i=0;i<3;i++){g.fillStyle='rgba(90,78,60,.35)';g.beginPath();g.ellipse(rand(20,236),rand(20,236),rand(10,26),rand(6,14),rand(0,3),0,7);g.fill();} laneLines(g);},1,3),
  canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#5a2a1c'; g.fillRect(0,0,w,h);
    for(let y=0,r=0;y<h;y+=16,r++){const off=r%2?16:0;for(let x=-32;x<w+32;x+=32){const v=rand(-18,18);g.fillStyle=`rgb(${150+v|0},${72+v*.6|0},${50+v*.4|0})`;g.fillRect(x+off+1.5,y+1.5,29,13);}}
    speckle(g,w,h,500,['rgba(230,200,150,.15)','rgba(0,0,0,.12)'],1,3); laneLines(g);},1,3),
  canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#5f574c'; g.fillRect(0,0,w,h);
    for(let y=0;y<h;){const sh=Math.min(h-y,randi(28,48));for(let x=0;x<w;){const sw=Math.min(w-x,randi(36,80));const v=rand(-14,14);g.fillStyle=`rgb(${160+v|0},${150+v|0},${132+v|0})`;g.fillRect(x+2,y+2,sw-4,sh-4);x+=sw;}y+=sh;}
    speckle(g,w,h,600,['rgba(0,0,0,.08)','rgba(255,255,255,.08)'],1,3); laneLines(g);},1,3),
  canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#8f887a'; g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){const v=rand(-10,10);g.fillStyle=`rgb(${205+v|0},${198+v|0},${184+v|0})`;g.fillRect(x+2,y+2,28,28);} speckle(g,w,h,400,['rgba(0,0,0,.06)'],1,3); laneLines(g);},1,3),
  canvasTex(256,256,(g,w,h)=>{ for(let i=0;i<8;i++){const y=i*32;g.fillStyle='#b5ab98';g.fillRect(0,y,w,22);g.fillStyle='#776e60';g.fillRect(0,y+22,w,10);g.fillStyle='#5b5448';g.fillRect(0,y+30,w,2);}
    speckle(g,w,h,800,['rgba(60,100,40,.35)','rgba(0,0,0,.1)','rgba(255,255,255,.1)'],1,4); laneLines(g);},1,3),
  canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#5a2a1c'; g.fillRect(0,0,w,h);   // Patan: herringbone brick
    for(let y=-32;y<h+32;y+=32)for(let x=-32;x<w+32;x+=32)for(let k=0;k<2;k++){g.save();g.translate(x+(k?16:0),y+(k?16:0));g.rotate(k?Math.PI/4:-Math.PI/4);
      const v=rand(-16,16);g.fillStyle=`rgb(${158+v|0},${76+v*.6|0},${52+v*.4|0})`;g.fillRect(-15,-4,30,8);g.restore();}
    laneLines(g);},1,3),
  canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#7a6e5e'; g.fillRect(0,0,w,h);   // Ring Road: dusty asphalt
    speckle(g,w,h,2200,['#8a7c68','#6b604f','#9b8b72','#706452'],1,3);
    g.fillStyle='rgba(50,44,36,.22)'; for(const x of [40,70,120,150,200,226]) g.fillRect(x,0,10,h);
    for(let i=0;i<4;i++){g.fillStyle='rgba(60,50,40,.4)';g.beginPath();g.ellipse(rand(20,236),rand(20,236),rand(8,18),rand(5,10),0,0,7);g.fill();}
    laneLines(g,0.12);},1,3),
  // Raniban: real asphalt grain from a road scan (Nick Russill's "Pothole, Vale of Glamorgan", CC BY, made seamless in
  // assets/textures/raniban-road.jpg), darkened to Kathmandu's dusty grey, with patch repairs, cracks, oil stains and
  // faded lane marks over it. The plain asphalt stands in until the photo arrives.
  (()=>{let img=null;
    const draw=(g,w,h)=>{g.setTransform(1,0,0,1,0,0);
      if(img){g.drawImage(img,0,0,w,h); g.fillStyle='rgba(22,18,12,.4)'; g.fillRect(0,0,w,h);} else {g.fillStyle='#5e5a54'; g.fillRect(0,0,w,h); speckle(g,w,h,5000,['#4f4b46','#6c6862','#57534d','#77726a'],1,3);}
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
    g.fillStyle=bg; g.fillRect(0,0,W,H); g.strokeStyle=fg; g.lineWidth=4; g.strokeRect(5,5,W-10,H-10);
    g.fillStyle=fg; for(let x=14;x<W-10;x+=18){g.beginPath();g.arc(x,10,2.5,0,7);g.fill();g.beginPath();g.arc(x,H-10,2.5,0,7);g.fill();}
    let fs=Math.round(H*0.47); const font=s=>`800 ${s}px "Baloo 2","Kohinoor Devanagari",sans-serif`; g.font=font(fs);
    while(g.measureText(txt).width>W-30&&fs>12){fs-=2;g.font=font(fs);}
    g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='rgba(0,0,0,.3)'; g.fillText(txt,W/2+2,H/2+4); g.fillStyle=fg; g.fillText(txt,W/2,H/2+2);}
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
  busstop:[['बस बिसौनी · BUS STOP','#1e4fd8','#ffffff']],
  // Raniban's two landmarks (owner's guide): the microbus stand and Nursery Chowk, on boards that face the runner
  micro:[['माइक्रोबस बिसौनी · MICRO STATION','#1e4fd8','#ffffff']],
  nchowk:[['नर्सरी चोक · NURSERY CHOWK','#2e7d32','#ffffff']],
  // Thamel after dark: what stays open (bars, dohori, sekuwa and momo), lettered like neon on a dark board
  thamelNight:[['LIVE MUSIC','#12061c','#ff3df0'],['HAPPY HOUR','#04121c','#3de8ff'],['ROOFTOP BAR','#140a02','#ffb020'],['दोहोरी साँझ','#1c0404','#ff4848'],
    ['सेकुवा कर्नर','#1c0a02','#ff7a1a'],['MOMO & THUKPA','#1c0606','#ffd400'],['DJ NIGHT','#0a0618','#7cff4a']],
};
const NEON_SIGN_MATS=[], NEON_COL=new Map(), SIGN_OFF=new Map();   // night signs glow brighter than day ones, and go dark in a power cut
/* Shop signs are all painted into one texture (an atlas) and drawn as instances, three draw calls for every sign on
   the street (see SIGN_INST in 06-track.js). SIGN_MATS[set][i] is a key that stands for one sign: SIGN_RECT says where
   it is in the atlas, SIGN_CLASS how it is lit ('day', 'neon' at night in Thamel, 'off' for a shut shop). */
const signMats=[]; const SIGN_MATS={}, SIGN_RECT=new Map(), SIGN_CLASS=new Map();
const SIGN_ATLAS=(()=>{
  const W=1024, PAD=6, cells=[]; let x=0,y=0,rowH=0;
  for(const k in SIGN_SETS) for(const s of SIGN_SETS[k]){const [w,h]=k==='ring'?[384,128]:k==='micro'||k==='nchowk'?[480,160]:[256,72];   // the two landmark boards are 5 m wide (3:1)
    if(x+w+PAD*2>W){x=0;y+=rowH;rowH=0;} cells.push({k,s,x:x+PAD,y:y+PAD,w,h}); x+=w+PAD*2; rowH=Math.max(rowH,h+PAD*2);}
  const H=THREE.MathUtils.ceilPowerOfTwo(y+rowH);
  const tex=canvasTex(W,H,(g)=>{for(const c of cells){g.fillStyle=c.s[1]; g.fillRect(c.x-PAD,c.y-PAD,c.w+PAD*2,c.h+PAD*2);   // padding in the board colour, so far-off mipmaps don't bleed
    g.save(); g.translate(c.x,c.y); g.beginPath(); g.rect(0,0,c.w,c.h); g.clip(); drawSign(g,c.s[0],c.s[1],c.s[2],c.w,c.h); g.restore();}});
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
  for(const c of cells){const m=new THREE.MeshLambertMaterial(); (SIGN_MATS[c.k]||(SIGN_MATS[c.k]=[])).push(m);
    SIGN_RECT.set(m,[c.x/W,1-(c.y+c.h)/H,c.w/W,c.h/H]); SIGN_CLASS.set(m,c.k==='thamelNight'?'neon':'day');
    if(c.k==='thamelNight') NEON_COL.set(m,new THREE.Color(c.s[2]).getHex());}
  return tex;})();
// unlit copies of the day signs, for shops shut for the night (Thamel) or for a bandh (New Road)
for(const m of SIGN_MATS.thamel.concat(SIGN_MATS.newroad)){const off=new THREE.MeshLambertMaterial(); SIGN_RECT.set(off,SIGN_RECT.get(m)); SIGN_CLASS.set(off,'off'); SIGN_OFF.set(m,off);}
function texMountains(layer){return canvasTex(1024,256,(g,w,h)=>{
  const peaks=layer===0?[[70,176,1.3],[150,168,1.5],[300,184,1.1],[455,160,1.8],[480,170,1.6],[640,178,1.3],[760,164,1.7],[905,180,1.2],[1000,172,1.4]]   // Langtang, Ganesh and Jugal Himal: small and far
    :[[60,128,.75],[250,108,.8],[430,136,.6],[640,100,.75],[850,118,.7],[1010,130,.7]];
  const H=new Float32Array(w);
  for(let x=0;x<w;x++){let y=h;for(const p of peaks)y=Math.min(y,p[1]+Math.abs(x-p[0])*p[2]);y+=Math.sin(x*0.09)*2+Math.sin(x*0.27+layer)*1.3+Math.sin(x*0.6)*0.7;H[x]=Math.min(h,y);}
  g.fillStyle=layer===0?'#a9b8d2':'#56688a'; g.beginPath(); g.moveTo(0,h); for(let x=0;x<w;x++) g.lineTo(x,H[x]); g.lineTo(w,h); g.fill();
  const snowLine=layer===0?214:0;   // the valley rim (near layer) never has snow
  for(let x=0;x<w;x++){const depth=Math.max(0,(snowLine-H[x]))*(layer===0?0.7:0.35)+Math.sin(x*0.5)*2;if(depth<=0||!snowLine)continue;
    g.fillStyle=(H[Math.min(w-1,x+3)]-H[Math.max(0,x-3)])>0?'#ffffff':'#dfe8f5'; g.fillRect(x,H[x],1,depth);}
  if(layer===1){g.fillStyle='rgba(40,60,50,.5)';g.beginPath();g.moveTo(0,h);for(let x=0;x<w;x+=8)g.lineTo(x,h-30-Math.sin(x*0.02)*12-Math.sin(x*0.07)*6);g.lineTo(w,h);g.fill();}
});}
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
function texCity(layer){return canvasTex(1024,128,(g,w,h)=>{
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
},1,1);}
