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
   desc:'The old market: namlo porters sway across the lanes to the beat of the madal.',tip:'Porters sway on the beat. Wait for the drum, then slip past.',x:240,y:142},
  {id:'putali',n:3,name:'Putalisadak',np:'पुतलीसडक',zone:'newroad',len:1500,tod:0.4,speed:16,playable:true,mech:'putali',
   desc:'Coaching centres, bookshops and shop shutters rolling up and down.',tip:'Shutters roll up and down: run through when open, slide when half way.',x:276,y:112},
  {id:'kalanki',n:4,name:'Kalanki Jam',np:'कलंकी',zone:'ring',len:1600,tod:0.32,speed:16,playable:true,mech:'kalanki',
   desc:'Microbuses lurch without warning and open manholes are everywhere.',tip:'Black exhaust smoke means that bus is about to lurch at you.',x:104,y:166},
  {id:'patan',n:5,name:'Patan Durbar Square',np:'पाटन',zone:'patan',len:1600,tod:0.46,speed:16,playable:true,mech:'patan',
   desc:'Up the temple steps and across the Newari rooftops, with the street below full of stalls.',tip:'Take the stone steps up and run along the rooftops. Jump the gaps!',x:214,y:222},
  {id:'dharahara',n:6,name:'Sundhara & Dharahara',np:'धरहरा',zone:'newroad',len:1600,tod:0.6,speed:16,playable:true,mech:'dharahara',
   desc:'Stone water spouts to refresh you, then the long climb up the white tower.',tip:'Run through a stone spout: fresh water is worth 100 points.',x:200,y:178},
  {id:'samakhusi',n:7,name:'Samakhusi Lanes',np:'सामाखुसी',zone:'thamel',len:1600,tod:0.12,speed:17,playable:true,mech:'samakhusi',
   desc:'Washing lines across the lanes, water tanks on stands, and street dogs that chase.',tip:'Slide under the washing lines. Ramps lead up onto the water tanks.',x:184,y:64},
  {id:'swayambhu',n:8,name:'Swayambhu Stairs',np:'स्वयम्भू',zone:'swayambhu',len:1500,tod:0.54,speed:15,playable:true,mech:'swayambhu',
   desc:'Food stalls, snooker and the three golden Buddhas of Buddha Park along the road under the hill, then the long stairs with their thieving monkeys.',tip:'Bop a thief monkey to get your momos back. Springs bounce you over walls.',x:128,y:102},
  {id:'raniban',n:10,name:'Raniban',np:'रानीबन',zone:'raniban',len:1000,tod:0.57,speed:16,playable:true,mech:'raniban',
   desc:'Up the hill road from the stone taps of Dhungedhara: the gumba, Nursery Chowk, the army gate with GC Gas across the road, Ichangu Narayan on its hill, and the forest at the top.',tip:'Uphill all the way. Prayer wheels speed you up; stone spouts are worth 100 points.',x:104,y:72},
  {id:'bandh',n:9,name:'Maitighar to Baneshwor',np:'माइतीघर–बानेश्वर',zone:'newroad',len:1600,tod:0.31,speed:16,playable:true,mech:'bandh',
   desc:'A bandh day: every shutter down, no traffic, kids playing cricket in the road, burning tyres and a protest.',tip:'Bandh! Find the gap in the crowd. Tear gas slows you, so keep running.',x:262,y:160},
];
const LV={}; LEVELS.forEach(l=>{LV[l.id]=l;});
// Stages of the tour that are just the place itself (normal traffic, events and festivals instead of a mechanic).
const PLACES={
  start:{name:'Thamel',np:'ठमेल',desc:'Morning in the backpacker lanes. Find your feet before the monkeys catch up.',x:170,y:124},
  basantapur:{name:'Basantapur Durbar Square',np:'बसन्तपुर',desc:'Pagodas, pigeons and Kala Bhairav, with Kasthamandap at the end of the square.',x:222,y:160},
  pashupati:{name:'Pashupatinath',np:'पशुपतिनाथ',desc:'The ghats of the Bagmati, where lamps are lit every evening.',x:282,y:132},
  boudha:{name:'Boudhanath',np:'बौद्धनाथ',desc:'Butter lamps and prayer wheels around the great stupa.',x:308,y:102},
};
// Where each place sits on the Places map (roughly where it is in the valley), its short label, and which side the label goes.
const MAPPOS={start:[180,104,'Thamel','a'],asan:[214,128,'Asan','r'],putali:[258,110,'Putalisadak','a'],basantapur:[196,156,'Basantapur','l'],
  patan:[226,236,'Patan','b'],kalanki:[92,180,'Kalanki','b'],swayambhu:[118,112,'Swayambhu','b'],raniban:[104,72,'Raniban','l'],pashupati:[294,148,'Pashupati','b'],
  dharahara:[238,182,'Dharahara','r'],bandh:[268,210,'Maitighar','r'],samakhusi:[184,62,'Samakhusi','a'],boudha:[328,104,'Boudha','a'],thamel:[180,104,'Thamel at night','a']};
/** Display info for tour stage i: name, Nepali name, description, map position, and its level (or null). */
function stageInfo(i){const S=TOUR[i],L=S.lv?LV[S.lv]:null,P_=PLACES[S.id]||{};
  const M=MAPPOS[S.id]||[200,150,'','b'];
  return {i,id:S.id,lv:L,name:L?L.name:P_.name,np:L?L.np:P_.np,desc:L?L.desc:P_.desc,x:M[0],y:M[1],short:M[2],lp:M[3]};}
let mode='endless', curLevel=null, finishD=Infinity, lvlMomoTotal=0, lvlMomoGot=0, lvlHits=0, startStage=0, runSights=[];   // runSights: seen for the first time in this run
let nextPieceD=0, blackoutAtD=0, thiefT=0, boostT=0, levelWon=false, mapSel=-1, climbF=0, climbing=false, pieceN=0;
let curStage=-1, genStage=-1;
/** The level mechanic of the stage at distance d, or null. */
function levelAt(d){const S=TOUR[stageAt(d)];return S.lv?LV[S.lv]:null;}
/** You can start a run from any place you have reached before (or the very start). */
const stageOpen=i=>i===0||!!(SAVE.levels[TOUR[i].id]&&(SAVE.levels[TOUR[i].id].reached||SAVE.levels[TOUR[i].id].stars>=1));
// before December 2026 the places always came in the same order, so having reached one meant you had passed those before it
if(!SAVE.mixed){let far=-1; TOUR.forEach((S,i)=>{const r=SAVE.levels[S.id]; if(r&&(r.reached||r.stars>=1)) far=i;}); for(let i=0;i<far;i++){const r=SAVE.levels[TOUR[i].id]||(SAVE.levels[TOUR[i].id]={stars:0,score:0}); r.reached=true;} SAVE.mixed=true;}

function startEndless(i){mode='endless'; startStage=i||0; curLevel=null; levelZone=-1; startGame();}
/** The Run button: off from one of the places you have already reached, never the same one twice in a row. Pick one under Places to choose. */
let pinned=false;
function startAnywhere(){pinned=false; let from=TOUR.map((_,i)=>i).filter(stageOpen); if(from.length>1) from=from.filter(i=>i!==startStage); startEndless(SAVE.tut?pick(from):0);}
function runAgain(){if(pinned) startGame(); else startAnywhere();}
function startLevel(id){pinned=true; const i=TOUR.findIndex(S=>S.id===id||S.lv===id); if(i>=0) startEndless(i);}

/** Called from resetRun(): sets up the tour state for a new run. */
function setupLevelRun(){
  lvlMomoTotal=0; lvlMomoGot=0; lvlHits=0; boostT=0; thiefT=7; levelWon=false; climbF=0; climbing=false; pieceN=0;
  curStage=-1; genStage=stageAt(dist); curLevel=null; finishD=Infinity; nextPieceD=dist+200;
  Snd.base='main'; Snd.setTrack('main');
  for(const th of thieves){th.on=false;th.m.g.visible=false;}
  $('lvlbar').classList.remove('hidden');
  todT=ROUTE[0].tod; lvlLabel(startStage);   // the bar names this run's place from the first frame, not the last run's
}
/** The bar at the top: where you are (the quarter, while you are in one), and the weave fills as you near the next place. */
let lvlIs=0, lvlIn='';
function lvlLabel(i,q){const t=q||stageInfo(i).short; lvlIs=i; lvlIn=q||''; $('lvlNext').textContent=t;}
const gateSigns={};
/** A torana arch welcomes you to each new place, its name painted on the banner. */
function welcomeArch(i,d){
  const o=spawnObs('gate',1,d), info=stageInfo(i), ban=o.mesh.userData.banner; if(!ban) return;
  ban.material=gateSigns[info.id]||(gateSigns[info.id]=signMat(info.np+' · '+info.name.toUpperCase(),'#f4ead8','#7a1f1f',512,72));
}
/** Level set pieces in place of a normal row. Returns true if it handled this row. */
function levelGenRow(d){
  const si=stageAt(d), S=TOUR[si], s0=stageStartD(d), L=S.lv?LV[S.lv]:null;
  if(si!==genStage){genStage=si; pieceN=0; nextPieceD=Math.max(d+80,s0+120); if(d-runStart>40) welcomeArch(si,s0+4);}
  const roof=coverAhead(d-20,170); if(roof){nextPieceD=Math.max(nextPieceD,roof+25); if(L&&d<nextPieceD) return false;}   // no bus roofs or ramps where there is a roof over the road
  if(!L||d<nextPieceD||d>s0+S.len-90) return false;    // pieces never run across into the next place
  let plan=null;
  if(L.mech==='kalanki'){plan=KDCore.planSetPiece('jam',{d0:d,runSpeed,bikeBlock},RNG);tell('jam');Snd.conductor();nextPieceD=d+rand(260,330);}
  else if(L.mech==='bandh'&&pieceN%2===1&&d<s0+S.len-210){pieceN++;plan=KDCore.planSetPiece('andolan',{d0:d,runSpeed,bikeBlock},RNG);tell('andolan');chantT=0.4;Snd.shutter();nextPieceD=d+rand(190,240);}   // every other piece is the protest itself
  else if(L.mech==='swayambhu'&&atFoot(d)){   // the foot of the hill: buses and microbuses jammed at the stop, conductors shouting
    if(pieceN++>0||d>s0+S.foot.len-70) return false;
    plan=KDCore.planSetPiece('jam',{d0:d,runSpeed,bikeBlock},RNG);tell('jam');Snd.conductor();nextPieceD=s0+S.foot.len+40;}
  else if(L.mech==='raniban'&&atFoot(d)){   // Dhungedhara Chowk: buses and microbuses jammed at the Ring Road stop
    if(pieceN++>0||d>s0+S.foot.len-70) return false;
    plan=KDCore.planSetPiece('jam',{d0:d,runSpeed,bikeBlock},RNG);tell('jam');Snd.conductor();nextPieceD=s0+S.foot.len+40;}
  else if(L.mech==='raniban'){   // up the hill: prayer wheels and flag springs by the gumba, stone spouts; then Tin Dhara, the last spout, at the forest edge
    const topD=s0+S.len-S.top.len;
    if(d>=topD){if(pieceN<0) return false; pieceN=-1; plan=KDCore.planLevelPiece('dhara',{d0:d,runSpeed},RNG); nextPieceD=Infinity;}
    else{plan=KDCore.planLevelPiece(['springwall','wheels'][pieceN++%2],{d0:d,runSpeed},RNG); nextPieceD=Math.min(d+rand(140,190),topD+30);}}   // the spout is Tin Dhara's alone now (rarer: owner, 18 Dec 2026)
  else if(L.mech==='swayambhu'){plan=KDCore.planLevelPiece(Math.random()<0.55?'springwall':'wheels',{d0:d,runSpeed},RNG);nextPieceD=d+rand(140,200);}
  else if(LEVEL_PIECES[L.mech]){
    const LP=LEVEL_PIECES[L.mech]; let kind=LP.kinds[pieceN++%LP.kinds.length];
    if(L.mech==='dharahara'&&d>s0+S.len*0.6) return false;      // the tower climb is plain running
    if(L.mech==='dharahara'&&(pieceN>1||Math.random()<0.3)){kind='sitin'; Snd.chant();}   // small sit-ins at Ratna Park, by Sundhara; one stone spout a visit at most
    plan=KDCore.planLevelPiece(kind,{d0:d,runSpeed},RNG); nextPieceD=d+rand(LP.gap[0],LP.gap[1]);
  }
  if(!plan) return false;
  buildPlan(plan.items); nextRowD=plan.next; return true;
}
/** Which set pieces each Phase 4 level cycles through, and how far apart (m). */
const LEVEL_PIECES={
  asan:{kinds:['porters'],gap:[110,160]},
  putali:{kinds:['shutters'],gap:[110,160]},   // the flyers to slide under are gone (owner, 18 Dec 2026: "confetti that blocks the road")
  patan:{kinds:['rooftops'],gap:[150,210]},
  dharahara:{kinds:['dhara'],gap:[200,260]},
  bandh:{kinds:['cricket','cricket','tyres','tyres'],gap:[110,150]},   // between protests (levelGenRow), kids' cricket and burning tyres
  samakhusi:{kinds:['laundry','tanks','laundry'],gap:[110,170]},
};
/** Arriving in a new place: its name, once (not where the run starts: the bar at the top says that), music, a note that you have been here (so you can start here next time). */
function enterStage(i){
  const info=stageInfo(i), S=TOUR[i], L=info.lv, on=curStage>=0; curStage=i;
  if(state==='play'&&on){say(info.name,{kind:'place',keep:true});Snd.bell();}
  Snd.base=L&&TRACKS[L.id]?L.id:'main'; if(PW.dalbhat<=0&&maniT<=0) Snd.setTrack(Snd.base);
  const rec=SAVE.levels[S.id]||{stars:0,score:0}; if(!rec.reached){rec.reached=true;SAVE.levels[S.id]=rec;save();}
  if(L){thiefT=6;blackoutAtD=dist+120;climbing=false;}
  if(S.zone==='boudha')mission('boudha'); if(S.id==='kalanki')mission('ring'); mission('far',legAt(dist).n+1,true);
  lvlLabel(i);
}
/** You have just run past one of the city's sights (06c-landmarks.js): it is ticked off on the Places screen, and a new one is named on the bill after the run. */
function seeSight(L){
  if(!SAVE.sights.includes(L.id)){SAVE.sights.push(L.id); runSights.push(L); save();}
  mission('sights',SAVE.sights.length,true);
}
/** Per-frame tour logic: time of day, which place you are in, blackouts, thieves, speed pads, the climb. */
function updateLevel(dt,t){
  if(state!=='play'&&state!=='intro') return;
  const si=stageAt(dist), S=TOUR[si], L=S.lv?LV[S.lv]:null; curLevel=L;
  if(si!==curStage) enterStage(si);
  let dd=((legAt(dist).tod-todT)%1+1)%1; if(dd>0.6) dd=0; todT=(todT+dd*Math.min(1,dt*0.35))%1;   // the day moves on, never back
  if(state!=='play') return;
  boostT=Math.max(0,boostT-dt);
  {const pq=quarterAt(dist), n=pq?pq.q.n:''; if(n!==lvlIn) lvlLabel(si,n);}
  const s0=stageStartD(dist), prog=clamp((dist-s0)/S.len,0,1);
  const pc=Math.round(prog*200)/2; if(hudCache.lvl!==pc){hudCache.lvl=pc;$('lvlFill').style.width=pc+'%';}
  if(L&&L.mech==='blackout'&&dist>blackoutAtD&&lsTimer<=0&&dist<s0+S.len-120){
    lsTimer=4.5; blackoutAtD=dist+rand(170,230); Snd.powerDown();
    tell('ls');
  }
  if(L&&L.mech==='bandh'){chantT-=dt;if(chantT<=0){chantT=rand(2.6,4);if(dist<s0+S.len-60)Snd.chant();}}   // slogans echo down the empty road
  if(L&&L.mech==='swayambhu'&&!atFoot(dist+30)){thiefT-=dt;if(thiefT<=0){thiefT=rand(5.5,9);if(dist<s0+S.len-120)spawnThief();}}
  if(L&&L.mech==='raniban'&&atTop(dist+30)){thiefT-=dt;if(thiefT<=0){thiefT=rand(4,6);if(dist<s0+S.len-70)spawnThief();}}   // monkeys come down from the Nagarjun forest
  updateThieves(dt,t);
  const wantClimb=!!(L&&L.mech==='dharahara'&&prog>0.6&&prog<0.97);
  if(wantClimb&&!climbing)Snd.bell();
  climbing=wantClimb; climbF+=((climbing?1:0)-climbF)*damp(0.6,dt);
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
  th.x=th.side*4.6; th.m.g.visible=true; Snd.screech(); tell('thief');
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
  earn('thief',25*mult()); mission('thief'); Snd.pop(3); Snd.screech(); burst(th.x,1,th.d,0xd9a07a,12);
  for(let k=0;k<th.stolen;k++) addMomo(dist+5+k*1.4,LANES[P.lane],0.6+Math.sin(k*0.8)*0.5,0,true);
  if(th.stolen) gain(`+${th.stolen} momos back`,1.4);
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
/** A stone spout by the road (buildDhara) gives one gift, shown floating over the lane beside it: a Kite Flight or an extra
 *  life (owner, 18 Dec 2026: these two come only from spouts, never a Mystery Box). At Raniban's Tin Dhara it is usually a
 *  kite; never a life you have no room for. */
const livesFull=()=>lives>=KDCore.MAX_LIVES;
function dharaGift(){return livesFull()||Math.random()<(TOUR[stageAt(dist+60)].id==='raniban'?0.7:0.5)?'kite':'life';}
function showDharaGift(o){const u=o.mesh.userData, k=o.gift;
  if(!u.gifts[k]){const q=buildPickup(k); world.remove(q.g); u.hold.add(q.g); u.gifts[k]=q;}
  for(const n in u.gifts) u.gifts[n].g.visible=n===k&&!o.used;}
function setupDhara(o){o.mesh.userData.side.scale.x=o.lane===2?-1:1; o.gift=dharaGift(); showDharaGift(o);}   // the spouts stand on the kerb beside their lane
function updateDhara(o,t){
  if(o.used||!o.gift) return; if(o.gift==='life'&&livesFull()){o.gift='kite'; showDharaGift(o);}   // (no gift: built for the loading screen's warm-up, not placed in a run)
  const q=o.mesh.userData.gifts[o.gift]; q.g.position.y=Math.sin(t*3+o.d)*0.12; q.inner.rotation.y=t*2.2; q.halo.rotation.z=t;
  if(Math.random()<0.25) puffRaw(o.x+(o.lane===2?1.66:-1.66),0.3,o.d+rand(-1.1,1.1),0xd8f2fa,rand(.12,.22),rand(-.2,.2),rand(.1,.4),rand(-.3,.3),.2,rand(.3,.5),.4);}   // spray off the trough
function drinkDhara(o){
  const u=o.mesh.userData; let k=o.gift||'kite'; if(k==='kite'&&PW.kite>0) k=livesFull()?null:'life';
  for(const n in u.gifts) u.gifts[n].g.visible=false;
  Snd.splash(); burst(o.x,1.2,o.d,0x9fd8ff,16); burst(o.x,1.3,o.d,0xffe066,10); mission('dhara');
  if(!k){const pts=100*mult(); earn('extra',pts); gain('+'+pts+' Fresh water',1.2); return;}
  activatePower(k,true); tell(k); gain(k==='kite'?'Fresh water: Kite Flight!':'Fresh water: +1 life',1.6);
}

// ----- springs, speed pads, pits (called from checkCollisions) -----
function bounceSpring(o){
  P.vy=13.5; P.grounded=false; P.held=false; P.sliding=0; P.coyoteT=0; P.jumpBuf=0; P.sqV+=9;
  Snd.boing(); burst(o.x,0.6,o.d,pick([0x2a6fdb,0xe8202a,0x1fa34a,0xffd400]),12);
}
function speedPad(o){boostT=2.2; Snd.bell(); Snd.whoosh(); burst(o.x,0.5,o.d,0xffd23a,10);}
function fallInPit(o){
  if(invincible()) return;
  if(PW.shield>0){consumeShield();return;}   // (the shield carries you over)
  Snd.splash(); burst(o.x,0.2,o.d,0x222222,10); die('pit',o);
}

// ----- the Places screen: the route as a strip of photos (tools/photos.mjs takes them), and the place you picked -----
const FLAG_COL=['#2a62c4','#ffffff','#d02338','#2c8a4b','#f2b824'];   // prayer flags in their own order: sky, air, fire, water, earth
function refreshMap(){
  if(mapSel<0){mapSel=0; for(let i=0;i<TOUR.length;i++) if(stageOpen(i)) mapSel=i;}   // opens at the furthest place you have reached
  const order=TOUR.map((_,i)=>stageInfo(i)), box=$('route');
  if(!box.children.length) box.innerHTML=order.map(h=>`<button class="stop" data-st="${h.i}"><i style="background-image:url(assets/places/${h.id}.webp)"></i><em></em>${escHtml(h.short)}</button>`).join('');
  for(const b of box.children){const i=+b.dataset.st, ok=stageOpen(i); b.className=`stop ${ok?'ok':'no'}${i===mapSel?' sel':''}`; b.setAttribute('aria-pressed',i===mapSel); b.setAttribute('aria-label',order[i].name+(ok?'':', not reached yet')); b.onclick=()=>pickPlace(i);}
  const sel=box.children[mapSel]; box.scrollLeft=sel.offsetLeft-(box.clientWidth-sel.offsetWidth)/2;
  // the locator map, where there is room for it
  const nodesOf=order.filter(l=>l.id!=='thamel'), path=nodesOf.map(l=>`${l.x},${l.y}`).join(' ');   // Thamel at night shares Thamel's spot
  const LBL={a:'x="0" y="-14" text-anchor="middle"',b:'x="0" y="21" text-anchor="middle"',l:'x="-13" y="4" text-anchor="end"',r:'x="13" y="4" text-anchor="start"'};
  const nodes=nodesOf.map(h=>`<g class="node ${stageOpen(h.i)?'open':'locked'}${mapSel===h.i||h.i===0&&mapSel===TOUR.length-1?' sel':''}" data-st="${h.i}" transform="translate(${h.x},${h.y})"><circle r="16" style="fill:transparent;stroke:none"/><circle r="7"/><text ${LBL[h.lp]} class="lbl">${escHtml(h.short)}</text></g>`).join('');
  $('mapBox').innerHTML=`<svg viewBox="0 0 400 300" class="vmap" role="img" aria-label="Map of the Kathmandu Valley">
    <rect x="0" y="0" width="400" height="300" fill="#dfe6df"/>
    <path d="M0 40 L40 18 L70 34 L100 10 L130 30 L160 14 L200 36 L230 8 L262 30 L292 12 L330 36 L362 16 L400 38 L400 0 L0 0Z" fill="#b9c8d8"/>
    <path d="M30 70 Q60 40 140 52 Q220 30 300 54 Q370 62 378 130 Q392 220 320 262 Q240 292 150 276 Q60 262 34 200 Q12 130 30 70Z" fill="#f4efe3" stroke="#c9d3c6"/>
    <ellipse cx="190" cy="150" rx="118" ry="88" fill="none" stroke="#c9bda2" stroke-width="5"/>
    <path d="M240 40 Q250 110 226 160 Q210 200 236 240 Q250 270 240 300" fill="none" stroke="#86b1d1" stroke-width="4"/>
    <path d="M150 52 Q160 110 186 150 Q205 190 226 196" fill="none" stroke="#86b1d1" stroke-width="2.5"/>
    <text x="296" y="246" class="cap">Ring Road</text><text x="244" y="262" class="cap">Bagmati</text>
    <polyline points="${path}" fill="none" stroke="#c01630" stroke-width="1.5" stroke-dasharray="2 4" opacity=".6"/>
    ${nodes}</svg>`;
  $('mapBox').querySelectorAll('[data-st]').forEach(n=>n.addEventListener('click',()=>pickPlace(+n.dataset.st)));
  refreshMapCard();
}
function pickPlace(i){mapSel=i; Snd.whoosh(); refreshMap();}
function refreshMapCard(){
  const h=stageInfo(mapSel), open=stageOpen(mapSel), here=SIGHTS.filter(L=>L.stageI===mapSel), seen=here.filter(L=>SAVE.sights.includes(L.id)), left=here.filter(L=>!SAVE.sights.includes(L.id));
  $('mapCard').innerHTML=`<div class="pic${open?'':' no'}" style="background-image:url(assets/places/${h.id}.webp)"><div class="figcap">${escHtml(h.name)}</div></div><div class="txt"><div class="md">${escHtml(h.desc)}</div>${h.lv&&h.lv.tip?`<div class="sub tip">${escHtml(h.lv.tip)}</div>`:''}`
    +(here.length?`<div class="h3">${seen.length===here.length?`You have seen all ${fmt(here.length)} sights here`:`${fmt(seen.length)} of ${fmt(here.length)} sights seen`}</div>
      <div class="flags" aria-hidden="true">${here.map((L,i)=>`<i class="${seen.includes(L)?'':'no'}" style="--c:${FLAG_COL[i%5]}"></i>`).join('')}</div>
      ${seen.map(L=>`<div class="sight"><b>${escHtml(L.name)}</b><div class="sub">${escHtml(L.say||'')}</div></div>`).join('')}
      ${left.length?`<div class="sight"><div class="sub">Still to find: ${left.map(L=>escHtml(L.name)).join(', ')}.</div></div>`:''}`:'')+'</div>';
  $('mapFoot').innerHTML=open?`<button class="btn" id="btnLevelGo">Start in ${escHtml(h.short)}</button>`:'<button class="btn" disabled>Reach it in a run to start here</button>';
  if(open) $('btnLevelGo').onclick=()=>{pinned=true; startEndless(mapSel);};
}
$('mMap').onclick=()=>{Snd.init();show('map');};
