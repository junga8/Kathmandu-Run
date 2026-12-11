// Kathmandu Dash: Momo Run — levels. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   17b. VALLEY MAP & LEVELS — finite runs with a finish arch, one mechanic each, and a 3-star rank
   ===================================================================== */
// Map positions are on a 400×300 drawing of the valley. Levels without `playable` show as "coming soon".
const LEVELS=[
  {id:'thamel',n:1,name:'Thamel Nights',np:'ठमेल',zone:'thamel',len:1400,tod:0.8,speed:15,playable:true,mech:'blackout',
   desc:'Neon signs, backpacker alleys, and the power keeps cutting out.',tip:'Blackout! Listen: obstacles click on the side they are on.',x:186,y:110},
  {id:'asan',n:2,name:'Asan Bazaar',np:'असन',zone:'asan',len:1400,tod:0.2,speed:15,playable:true,mech:'asan',
   desc:'A morning market: namlo porters sway across the lanes to the beat of the madal.',tip:'Porters sway on the beat. Wait for the drum, then slip past.',x:240,y:142},
  {id:'putali',n:3,name:'Putalisadak',np:'पुतलीसडक',zone:'newroad',len:1500,tod:0.4,speed:16,playable:true,mech:'putali',
   desc:'Coaching-centre flyers everywhere and shop shutters rolling up and down.',tip:'Shutters roll up and down: run through when open, slide when half way.',x:276,y:112},
  {id:'kalanki',n:4,name:'Kalanki Jam',np:'कलंकी',zone:'ring',len:1600,tod:0.32,speed:16,playable:true,mech:'kalanki',
   desc:'Microbuses lurch without warning and open manholes are everywhere.',tip:'Black exhaust smoke means that bus is about to lurch at you.',x:104,y:166},
  {id:'patan',n:5,name:'Patan Durbar Square',np:'पाटन',zone:'patan',len:1600,tod:0.46,speed:16,playable:true,mech:'patan',
   desc:'Up the temple steps and across the Newari rooftops, with the street below full of stalls.',tip:'Take the stone steps up and run along the rooftops. Jump the gaps!',x:214,y:222},
  {id:'dharahara',n:6,name:'Sundhara & Dharahara',np:'धरहरा',zone:'newroad',len:1600,tod:0.6,speed:16,playable:true,mech:'dharahara',
   desc:'Stone water spouts to refresh you, then the long climb up the white tower.',tip:'Run through a stone spout\'s spray to get a life back.',x:200,y:178},
  {id:'samakhusi',n:7,name:'Samakhusi Lanes',np:'सामाखुसी',zone:'thamel',len:1600,tod:0.12,speed:17,playable:true,mech:'samakhusi',
   desc:'Washing lines across the lanes, water tanks on stands, and street dogs that chase.',tip:'Slide under the washing lines. Ramps lead up onto the water tanks.',x:184,y:64},
  {id:'swayambhu',n:8,name:'Swayambhu Stairs',np:'स्वयम्भू',zone:'swayambhu',len:1500,tod:0.54,speed:15,playable:true,mech:'swayambhu',
   desc:'A sunset climb past thieving monkeys, prayer-flag springs and prayer wheels.',tip:'Bop a thief monkey to get your momos back. Springs bounce you over walls.',x:128,y:102},
];
const PLAYABLE=LEVELS.filter(l=>l.playable).map(l=>l.id);
let mode='endless', curLevel=null, finishD=Infinity, lvlMomoTotal=0, lvlMomoGot=0, lvlHits=0;
let nextPieceD=0, blackoutAtD=0, blackouts=0, thiefT=0, boostT=0, tipT=0, levelWon=false, mapSel='thamel', climbF=0, climbing=false, pieceN=0;
const levelOpen=id=>KDCore.levelUnlocked(SAVE.levels,PLAYABLE,id);

function startLevel(id){
  const L=LEVELS.find(l=>l.id===id); if(!L||!L.playable||!levelOpen(id)) return;
  mode='level'; curLevel=L; levelZone=Z[L.zone]; startGame();
}
function startEndless(){mode='endless'; curLevel=null; levelZone=-1; startGame();}

/** Called from resetRun(): sets up (or clears) everything a level run needs. */
function setupLevelRun(){
  lvlMomoTotal=0; lvlMomoGot=0; lvlHits=0; boostT=0; thiefT=7; blackouts=0; levelWon=false; climbF=0; climbing=false; pieceN=0;
  Snd.base=mode==='level'?curLevel.id:'main'; Snd.setTrack(Snd.base);
  for(const th of thieves){th.on=false;th.m.g.visible=false;}
  $('lvlbar').classList.toggle('hidden',mode!=='level');
  if(mode!=='level'){finishD=Infinity;return;}
  finishD=runStart+curLevel.len; nextPieceD=runStart+200; blackoutAtD=runStart+150;
  spawnObs('gate',1,finishD);
  todT=curLevel.tod; nextEvT=1e9; nextFestT=1e9; lsNext=1e9;   // no random events: each level has its own
}
/** Level set pieces in place of a normal row. Returns true if it handled this row. */
function levelGenRow(d){
  if(mode!=='level') return false;
  if(d>finishD-40){nextRowD=Infinity;return true;}               // a clear run-in to the finish arch
  if(d<nextPieceD) return false;
  let plan=null;
  if(curLevel.mech==='kalanki'){plan=KDCore.planSetPiece('jam',{d0:d,runSpeed,bikeBlock},RNG);quip('kalanki',1.8);Snd.conductor();nextPieceD=d+rand(260,330);}
  else if(curLevel.mech==='swayambhu'){plan=KDCore.planLevelPiece(Math.random()<0.55?'springwall':'wheels',{d0:d,runSpeed},RNG);nextPieceD=d+rand(140,200);}
  else if(LEVEL_PIECES[curLevel.mech]){
    const LP=LEVEL_PIECES[curLevel.mech],kind=LP.kinds[pieceN++%LP.kinds.length];
    if(curLevel.mech==='dharahara'&&d>runStart+curLevel.len*0.6) return false;      // the tower climb is plain running
    plan=KDCore.planLevelPiece(kind,{d0:d,runSpeed},RNG); nextPieceD=d+rand(LP.gap[0],LP.gap[1]);
    if(kind==='rooftops') quip('rooftops',1.6);
  }
  if(!plan) return false;
  buildPlan(plan.items); nextRowD=plan.next; return true;
}
/** Which set pieces each Phase 4 level cycles through, and how far apart (m). */
const LEVEL_PIECES={
  asan:{kinds:['porters'],gap:[110,160]},
  putali:{kinds:['shutters','flyers','shutters'],gap:[110,160]},
  patan:{kinds:['rooftops'],gap:[150,210]},
  dharahara:{kinds:['dhara'],gap:[200,260]},
  samakhusi:{kinds:['laundry','tanks','laundry'],gap:[110,170]},
};
/** Per-frame level logic: fixed time of day, blackouts, thieves, speed pads, the climb, the finish. */
function updateLevel(dt,t){
  if(mode!=='level'||state!=='play') return;
  todT=curLevel.tod; boostT=Math.max(0,boostT-dt);
  if(tipT>0){tipT-=dt;if(tipT<=0)hint(null);}
  const prog=clamp((dist-runStart)/curLevel.len,0,1); $('lvlFill').style.width=(prog*100).toFixed(1)+'%';
  if(curLevel.mech==='blackout'&&dist>blackoutAtD&&lsTimer<=0&&dist<finishD-120){
    lsTimer=4.5; blackoutAtD=dist+rand(170,230); Snd.powerDown();
    if(blackouts++===0){quip('ls',2.2);hint(curLevel.tip);tipT=4;}
  }
  if(curLevel.mech==='swayambhu'){thiefT-=dt;if(thiefT<=0){thiefT=rand(9,14);if(dist<finishD-120)spawnThief();}}
  updateThieves(dt,t);
  if(curLevel.mech==='dharahara'){
    if(!climbing&&prog>0.6){climbing=true;banner('DHARAHARA','धरहरा · Climb to the top!',2.4);Snd.bell();}
    climbF+=((climbing?1:0)-climbF)*damp(0.6,dt);
  }
  if(dist>=finishD) levelComplete();
}
/** Kalanki: a bus or tempo revs (black smoke) for 0.6 s, then lurches 4 m towards you. */
function updateLurch(o,dt){
  const rel=o.d-dist;
  if(o.lurchS===0){if(rel<o.lurchAt){o.lurchS=1;o.lurchT=0.6;Snd.rev();}}
  else if(o.lurchS===1){o.lurchT-=dt;if(Math.random()<dt*25)puffRaw(o.x+rand(-.4,.4),0.5,o.d+o.len/2,0x222222,rand(.6,1),rand(-.3,.3),rand(.4,.9),rand(0,2),.4,rand(1.4,2),.55);
    o.mesh.rotation.x=Math.sin(o.lurchT*60)*0.012;if(o.lurchT<=0){o.lurchS=2;o.lurchT=0.35;}}
  else if(o.lurchS===2){o.d-=dt*4/0.35;o.lurchT-=dt;o.mesh.rotation.x=-0.04;if(o.lurchT<=0){o.lurchS=3;o.mesh.rotation.x=0;}}
}

// ----- thief monkeys (Swayambhu): they cross into a momo lane, steal what they pass, and run off -----
const thieves=[0,1,2].map(()=>{const m=buildMonkey();m.g.visible=false;return {m,on:false,d:0,x:0,lane:1,phase:'',t:0,stolen:0,side:1};});
function spawnThief(){
  const th=thieves.find(x=>!x.on); if(!th) return;
  let best=-1,bestN=0;
  for(let l=0;l<3;l++){let n=0;for(let i=0;i<MAX_MOMOS;i++)if(MM.act[i]&&Math.abs(MM.x[i]-LANES[l])<0.3&&MM.d[i]>dist+15&&MM.d[i]<dist+60)n++;if(n>bestN){bestN=n;best=l;}}
  if(best<0) return;                                             // nothing worth stealing
  Object.assign(th,{on:true,side:Math.random()<0.5?-1:1,d:dist+rand(32,42),lane:best,phase:'cross',t:0,stolen:0});
  th.x=th.side*4.6; th.m.g.visible=true; Snd.screech(); quip('thief',1.6);
}
function updateThieves(dt,t){
  for(const th of thieves){
    if(!th.on) continue;
    const m=th.m;
    if(th.phase==='cross'){th.x+=(LANES[th.lane]-th.x)*damp(5,dt);m.g.rotation.y=th.side>0?-Math.PI/2:Math.PI/2;if(Math.abs(th.x-LANES[th.lane])<0.15){th.phase='run';th.t=4;}}
    else if(th.phase==='run'){
      th.d+=speed*0.8*dt; th.t-=dt; m.g.rotation.y=0;
      for(let i=0;i<MAX_MOMOS;i++)if(MM.act[i]&&Math.abs(MM.d[i]-th.d)<1.2&&Math.abs(MM.x[i]-th.x)<0.8&&MM.y[i]<1.6){MM.act[i]=0;momoMesh.setMatrixAt(i,ZERO_M);th.stolen++;}
      if(th.t<=0) th.phase='flee';
    }
    else if(th.phase==='flee'){th.x+=th.side*6*dt;th.d+=speed*0.9*dt;m.g.rotation.y=th.side>0?-Math.PI/2:Math.PI/2;if(Math.abs(th.x)>7){th.on=false;m.g.visible=false;continue;}}
    else if(th.phase==='bopped'){th.t-=dt;th.x+=th.side*7*dt;m.g.rotation.z+=dt*14;if(th.t<=0){th.on=false;m.g.visible=false;m.g.rotation.z=0;continue;}}
    if(th.phase!=='bopped'&&state==='play'&&Math.abs(th.d-dist)<1.1&&Math.abs(th.x-P.x)<0.9&&P.y<1.6) bopThief(th);
    m.ph+=dt*15; const s=Math.sin(m.ph);
    m.limbs[0].rotation.x=s*0.9; m.limbs[1].rotation.x=Math.sin(m.ph+0.5)*0.9; m.limbs[2].rotation.x=-s*0.9; m.limbs[3].rotation.x=-Math.sin(m.ph+0.5)*0.9;
    const y=th.phase==='bopped'?1.2*Math.sin(Math.PI*(1-th.t/0.8)):Math.abs(s)*0.28;
    m.g.position.set(th.x,y,-(th.d-dist)); if(m.sync) m.sync();
  }
}
/** Running into a thief bops it: it drops everything it stole just ahead of you and scampers off. */
function bopThief(th){
  th.phase='bopped'; th.t=0.8; th.side=th.x<P.x?-1:1;
  score+=25*mult(); Snd.pop(3); Snd.screech(); burst(th.x,1,th.d,0xd9a07a,12);
  for(let k=0;k<th.stolen;k++) addMomo(dist+5+k*1.4,LANES[P.lane],0.6+Math.sin(k*0.8)*0.5,0,true);
  if(th.stolen) toast(`Got ${th.stolen} momos back!`);
  th.stolen=0;
}

// ----- Phase 4 moving obstacles (called from updateObstacles) -----
/** A porter sways between two lanes in time with the music: 4 beats each way, pausing at each end. */
function updatePorter(o,t){
  const beat=60/TRACKS[Snd.track].bpm, u=clamp(0.5+0.7*Math.sin((t/(beat*8)+o.ph)*Math.PI*2),0,1);
  const nx=LANES[o.lane]+(LANES[o.to]-LANES[o.lane])*u; o.mesh.rotation.y=nx>o.x+0.001?-0.5:nx<o.x-0.001?0.5:0; o.x=nx; o.mesh.position.x=nx;
  o.mesh.position.y=Math.abs(Math.sin(t*6+o.ph*9))*0.05;
}
/** A shop shutter cycles open → half (slide under) → closed → open. y0 is the height of the gap under it. */
function updateShutter(o,t,moving){
  const p=((t/3.2+o.ph)%1+1)%1;
  const h=p<0.38?1:p<0.46?lerp(1,0.42,(p-0.38)/0.08):p<0.7?0.42:p<0.76?lerp(0.42,0,(p-0.7)/0.06):p<0.9?0:lerp(0,1,(p-0.9)/0.1);
  o.y0=h>=0.99?9:2.6*h; const pan=o.mesh.userData.panel,hh=Math.max(0.02,2.6*(1-h)); pan.scale.y=hh; pan.position.y=2.6-hh/2;
  if(moving&&o.d-dist<30&&o.d-dist>4&&(p>0.38&&p<0.4||p>0.9&&p<0.92)) Snd.shutter();
}
function updateFlyers(o,t){for(const s of o.mesh.userData.sheets){s.m.rotation.x+=0.05*Math.sin(t*3+s.ph);s.m.rotation.y+=0.04;s.m.position.y=s.y+Math.sin(t*4+s.ph)*0.12;s.m.position.x=s.x+Math.sin(t*2.2+s.ph)*0.15;}}
/** Dhunge dhara: running through the spray refreshes you, giving back a life (or points if you have one). */
function drinkDhara(o){
  Snd.splash(); burst(o.x,1.0,o.d,0x9fd8ff,16);
  if(lives<1){lives=KDCore.grantLives(lives,1);Snd.oneUp();toast('Dhunge dhara! +1 life ❤');}
  else{score+=100*mult();Snd.bell();toast('Fresh water! +100');}
}

// ----- springs, speed pads, pits (called from checkCollisions) -----
function bounceSpring(o){
  P.vy=13.5; P.grounded=false; P.held=false; P.sliding=0; P.coyoteT=0; P.jumpBuf=0; P.sqV+=9;
  Snd.boing(); burst(o.x,0.6,o.d,pick([0x2a6fdb,0xe8202a,0x1fa34a,0xffd400]),12);
}
function speedPad(o){boostT=2.2; Snd.bell(); Snd.whoosh(); burst(o.x,0.5,o.d,0xffd23a,10);}
function fallInPit(o){
  if(invincible()) return;
  if(PW.shield>0){consumeShield();return;}
  Snd.splash(); burst(o.x,0.2,o.d,0x222222,10); die('pit',o);
}

// ----- finish & level-complete screen -----
function levelComplete(){
  if(state!=='play') return;
  state='over'; overT=0; levelWon=true; P.rotY=Math.PI; endStarPower(true); hint(null);
  for(let i=0;i<5;i++) burst(P.x+rand(-2,2),rand(1.5,4),dist-rand(2,6),pick(BRIGHT),10);
  const stars=KDCore.levelStars({finished:true,momoGot:lvlMomoGot,momoTotal:lvlMomoTotal,hits:lvlHits});
  const prev=SAVE.levels[curLevel.id]||{stars:0,score:0}, fs=Math.floor(score);
  SAVE.levels[curLevel.id]={stars:Math.max(prev.stars||0,stars),score:Math.max(prev.score||0,fs)};
  SAVE.bank+=momos; save();
  $('lvName').textContent=curLevel.name; $('lvNp').textContent=curLevel.np+' · Level '+curLevel.n;
  const share=lvlMomoTotal?Math.round(100*lvlMomoGot/lvlMomoTotal):0;
  $('lvCrit').innerHTML=[['Reached the finish',true],[`Collected 60% of the momos (${share}%)`,stars>=2&&(share>=60)],['No hits',lvlHits===0]]
    .map(([txt,ok])=>`<div class="crit ${ok?'ok':''}"><span>${ok?'★':'☆'}</span>${txt}</div>`).join('');
  $('lvScore').textContent=fmt(fs); $('lvMomo').textContent=fmt(momos);
  $('lvStars').querySelectorAll('i').forEach((el,i)=>{el.className='';setTimeout(()=>{if(i<stars){el.className='on';Snd.pop(i===2?3:1);}},500+i*350);});
  const next=nextPlayable(curLevel.id); $('btnNext').classList.toggle('hidden',!next);
  ui.hud.classList.add('hidden'); ui.hudBtns.classList.add('hidden'); ui.danger.classList.remove('on'); ui.streak.classList.remove('on'); ui.evt.innerHTML='';
  for(const k in pwEls) pwEls[k].el.classList.add('hidden');
  $('lvlbar').classList.add('hidden'); quipT=0; ui.quip.className=''; bannerT=0; ui.banner.className='';
  Snd.cheer(); Snd.musicLevel(0.2);
  if(curLevel.mech==='dharahara'){slowT=Math.max(slowT,1.2);for(const o of activeObs)if(o.type==='gate')o.mesh.visible=false;   // the arch would block the view
    banner('THE WHOLE VALLEY','You made it to the top of Dharahara',1.8);bannerT=1.8;setTimeout(()=>{if(levelWon)show('level');},1900);}   // take in the view first
  else show('level');
}
const nextPlayable=id=>{const i=PLAYABLE.indexOf(id);return i>=0&&i<PLAYABLE.length-1&&levelOpen(PLAYABLE[i+1])?PLAYABLE[i+1]:null;};

// ----- the Valley Map -----
function refreshMap(){
  const order=LEVELS, path=order.map(l=>`${l.x},${l.y}`).join(' ');
  let nodes='';
  for(const L of order){
    const done=(SAVE.levels[L.id]||{}).stars||0, open=L.playable&&levelOpen(L.id), cls=!L.playable?'soon':!open?'locked':done?'done':'open';
    nodes+=`<g class="node ${cls}${mapSel===L.id?' sel':''}" data-lv="${L.id}" transform="translate(${L.x},${L.y})">
      <circle r="15"/><text y="5" class="num">${L.n}</text>
      <text y="30" class="lbl">${L.name.split(' ')[0]}</text>${done?`<text y="-19" class="st">${'★'.repeat(done)}</text>`:''}</g>`;
  }
  $('mapBox').innerHTML=`<svg viewBox="0 0 400 300" class="vmap" role="img" aria-label="Map of the Kathmandu Valley">
    <rect x="0" y="0" width="400" height="300" rx="14" fill="#2f5d3a"/>
    <path d="M0 48 L40 20 L70 40 L100 10 L130 36 L160 14 L200 40 L230 8 L262 34 L292 12 L330 40 L362 16 L400 44 L400 0 L0 0Z" fill="#eef3fb"/>
    <path d="M30 70 Q60 40 140 52 Q220 30 300 54 Q370 62 378 130 Q392 220 320 262 Q240 292 150 276 Q60 262 34 200 Q12 130 30 70Z" fill="#e8dcb8"/>
    <ellipse cx="190" cy="150" rx="118" ry="88" fill="none" stroke="#b08a52" stroke-width="5" stroke-dasharray="10 7" opacity=".8"/>
    <path d="M240 40 Q250 110 226 160 Q210 200 236 240 Q250 270 240 300" fill="none" stroke="#4aa3df" stroke-width="5"/>
    <path d="M150 52 Q160 110 186 150 Q205 190 226 196" fill="none" stroke="#4aa3df" stroke-width="3"/>
    <circle cx="128" cy="102" r="20" fill="#5f8f4a" opacity=".85"/>
    <text x="300" y="296" class="cap">Ring Road</text><text x="252" y="80" class="cap">Bagmati</text>
    <polyline points="${path}" fill="none" stroke="#fff6dc" stroke-width="2" stroke-dasharray="3 5" opacity=".7"/>
    ${nodes}</svg>`;
  $('mapBox').querySelectorAll('[data-lv]').forEach(n=>n.addEventListener('click',()=>{mapSel=n.dataset.lv;Snd.whoosh();refreshMap();}));
  refreshMapCard();
}
function refreshMapCard(){
  const L=LEVELS.find(l=>l.id===mapSel)||LEVELS[0], rec=SAVE.levels[L.id]||{}, open=L.playable&&levelOpen(L.id);
  const prev=PLAYABLE[PLAYABLE.indexOf(L.id)-1], prevName=prev&&LEVELS.find(l=>l.id===prev).name;
  const status=!L.playable?'<span class="soon">Coming in a future update</span>':!open?`<span class="soon">🔒 Finish ${prevName} to unlock</span>`:
    `<span class="stars small">${[0,1,2].map(i=>`<i class="${i<(rec.stars||0)?'on':''}">★</i>`).join('')}</span>${rec.score?` Best ${fmt(rec.score)}`:''}`;
  $('mapCard').innerHTML=`<div class="mt"><b>${L.n}. ${L.name}</b> <span class="np">${L.np}</span></div><div class="md">${L.desc}</div><div class="ms">${status}</div>
    ${open?'<button class="btn" id="btnLevelGo">RUN THIS LEVEL</button>':''}`;
  if(open) $('btnLevelGo').onclick=()=>startLevel(L.id);
}
$('mMap').onclick=()=>{Snd.init();show('map');};
$('btnNext').onclick=()=>{const n=nextPlayable(curLevel.id);if(n){mapSel=n;startLevel(n);}};
$('btnReplay').onclick=()=>startLevel(curLevel.id);
$('btnMap2').onclick=()=>{toTitle();show('map');};
