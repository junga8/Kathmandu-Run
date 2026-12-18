// Kathmandu Dash: Momo Run — flow. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   17. GAME FLOW — states, events, festivals, tutorial, spawning
   ===================================================================== */
let state='title', runStart=0, speed=6, runSpeed=BASE_SPEED, penalty=1, momos=0, score=0, timeAlive=0;
let lastStumble=-99, grace=0, dieT=0, overT=0, introT=0, deathReason='crash', shakeT=0, curZone=0, screechT=8, ambT=12;
let streak=0, bestStreak=0, lastMomoT=-9, goldens=0, marigolds=0;
let blinkT=0, streakMsgT=0, chantT=0, lives=0;
/** Extra lives at the start of a run: the runner's own (`lives` in its entry; none of the public runners has any). */
const startLives=()=>KDCore.grantLives(0,(RUNNERS[SAVE.runner]&&RUNNERS[SAVE.runner].lives)||0);
let freezeT=0, slowT=0, lastDalbhatD=-1e9, sparkAcc=0;
const combo=KDCore.createCombo(8);
/** Screen shake, if the player has it switched on. */
function shake(a){if(SAVE.set.shake&&!SAVE.set.reducedMotion)shakeT=Math.max(shakeT,a);}
/** Hit-stop: freezes the action for a moment to sell an impact. */
function hitStop(s){freezeT=Math.max(freezeT,s);}
let ev=null, nextEvT=30, fest=null, nextFestT=55, lsClean=true, policeClean=true, condT=0, barkT=0;
let tutorial=false, tutSteps=[], tutDid={};
let nextRowD=0; const bikeBlock=[-1e9,-1e9,-1e9];
const expired=[];   // reused list of power-ups that ran out this frame
// The clean-run multiplier (owner's plan, 15 Dec 2026): the further you go without touching anything, the more everything is
// worth, x2 at 400 m up to x5 (KDCore.flowMult). Any touch puts it back to x1. The Chiya Rush doubles it while it lasts.
let flowD=0, flowSeen=1;
const mult=()=>KDCore.flowMult(flowD)*(PW.chiya>0?2:1);
/** You touched something: the multiplier starts again. */
function breakFlow(){flowD=0; flowSeen=1;}
const invincible=()=>PW.dalbhat>0||PW.kite>0||grace>0;
let kiteAcc=0, kiteLane=1;   // Kite Flight: the momo trail laid out ahead of you, drifting from lane to lane

/** Every point goes through here, so the bill can say where the score came from. */
let tally={};
function earn(src,pts){score+=pts; const e=tally[src]||(tally[src]={n:0,pts:0}); e.n++; e.pts+=pts;}

function resetRun(){
  clearObstacles(); clearMomos(); clearPickups();
  for(const f of flocks){f.active=false;f.m.visible=false;}
  for(const r of rangolis){r.on=false;r.m.visible=false;} for(const k of skyKites){k.on=false;k.g.visible=false;}   // festival leftovers
  for(const k in PW) PW[k]=0;
  Object.assign(P,{lane:1,fromLane:1,x:0,y:0,vy:0,grounded:true,sliding:0,jumpBuf:0,coyoteT:0,held:false,stumbleT:0,rotX:0,laneT:1,laneFromX:0,sq:0,sqV:0,tumbleT:0,bigLand:false}); breakFlow();
  ev=null; fest=null; maxZone=0;
  planRun(startStage,!SAVE.tut); ROUTE.live=true; newBends(); runStart=dist; zoneOrigin=dist-1; curZone=zoneAt(dist); resetTrack();   // a new way through the city every run (your first is the classic one)
  nextRowD=dist+55; nextPowerD=dist+rand(220,320); nextFlockD=dist+60; bikeBlock.fill(-1e9); rowCtx.lastCow=-1e9;
  runSpeed=BASE_SPEED; speed=0; penalty=1; momos=0; score=0; timeAlive=0; lastStumble=-99; grace=0; chaseClose=0;
  streak=0; bestStreak=0; lastMomoT=-9; goldens=0; marigolds=0; runMis={}; runMisDone=[]; runSights=[]; tally={}; selfiePic=null;
  closeBox(); shieldLostT=-99; panicOn=false; panicMix=0; panicQuipT=0; blinkT=0; streakMsgT=0; chantT=0; freezeT=0; slowT=0; lastDalbhatD=dist-300; KDCore.comboReset(combo); endStarPower(true);
  lsTimer=0; lsNext=rand(28,45); todT=0.03; screechT=rand(6,10); ambT=rand(10,20); kiteAcc=0; kiteLane=1; lives=startLives();
  ev=null; nextEvT=misWants('police')?rand(14,20):rand(28,40); fest=null; nextFestT=seasonFest()?rand(3,6):misWants('marigold20')?rand(30,45):rand(120,160); chaseDogZ=9;
  for(const k in hudCache) delete hudCache[k];
  tutorial=!SAVE.tut&&startStage===0; tutDid={};
  if(tutorial) setupTutorial();
  setupLevelRun();
}
let introHold=1.3;   // how long the runner faces you before they turn and go: longer, when they have a dance or a taunt to do first
function startGame(){
  Snd.init(); Snd.musicLevel(0.3); const again=state==='over'||state==='paused', mv=!again&&R&&R.move&&EMOTES[R.move];   // (running again goes straight off)
  introHold=mv?Math.min(mv.T,3.4):1.3;
  resetRun(); state='intro'; introT=0; P.rotY=Math.PI; monkeyGap=14;
  hideScreens(); hudRecords(); ui.hud.classList.remove('hidden'); ui.hudBtns.classList.remove('hidden'); if(introHold>1.3) ui.skip.classList.remove('hidden');
}
function skipIntro(){if(state!=='intro')return;introT=99;}
function beginRun(){
  state='play'; P.rotY=0; speed=BASE_SPEED; ui.skip.classList.add('hidden');
  curStage=-1;   // the next tour update announces where you are
}
function toTitle(){
  state='title'; mode='endless'; curLevel=null; runMis={}; levelZone=-1; Snd.base='main'; climbF=0; levelWon=false; finishD=Infinity; $('lvlbar').classList.add('hidden');
  for(const th of thieves){th.on=false;th.m.g.visible=false;}
  clearObstacles(); clearMomos(); clearPickups(); closeBox(); ev=null; fest=null; lsTimer=0; for(const k in PW)PW[k]=0;
  Object.assign(P,{lane:1,x:0,y:0,vy:0,grounded:true,sliding:0,rotX:0,rotY:0,laneT:1,laneFromX:0,sq:0,sqV:0,tumbleT:0}); endStarPower(true); planRun(0,true); ROUTE.live=false; zoneOrigin=dist; resetTrack();
  ui.hud.classList.add('hidden'); ui.hudBtns.classList.add('hidden'); ui.skip.classList.add('hidden'); hint(null);
  hush(); for(const k in pwEls) pwEls[k].el.classList.add('hidden'); ui.danger.classList.remove('on'); ui.streak.classList.remove('on');
  Snd.musicLevel(0.22); Snd.setRain(0); show('title');
}
/** Resuming counts 3-2-1 before the run moves again, so coming back from a call or another app is never an instant crash.
 *  Pausing (or leaving the app) during the count goes back to the pause screen. */
let resumeT=0, resumeN=0; const COUNT_STEP=0.7;
function togglePause(){
  const c=$('count');
  if(state==='play'){state='paused';resumeT=0;c.className='';show('pause');Snd.musicLevel(0.08);}
  else if(state==='paused'){
    if(resumeT>0){resumeT=0;c.className='';show('pause');return;}
    hideScreens(); resumeT=3*COUNT_STEP; resumeN=0;
  }
}
/** Ticks the resume countdown on real time (called every frame by the loop). */
function updateResume(rawDt){
  if(state!=='paused'||resumeT<=0) return;
  resumeT-=rawDt; const n=Math.ceil(resumeT/COUNT_STEP), c=$('count');
  if(resumeT<=0){resumeT=0;c.className='';state='play';Snd.musicLevel(0.3);Snd.whoosh();return;}
  if(n!==resumeN){resumeN=n; c.textContent=fmt(n); c.className=''; void c.offsetWidth; c.className=SAVE.set.reducedMotion?'still':'pop'; Snd.pop(2); buzz(15);}
}
/** The game stopped being in front (tab hidden, app switched, window unfocused): pause, or stop a running countdown. */
function interrupted(){if(state==='play'||(state==='paused'&&resumeT>0))togglePause();}
function die(reason,o){
  if(state!=='play') return;
  if(tutorial){if(o)o.ignore=true;grace=1.2;blinkT=1.2;flash(0.5);Snd.thud();return;}   // the first run is forgiving
  if(lives>0){   // an extra life: tumble, get back up, blink and keep running (a held shield has already taken its hit)
    lives--; lvlHits++; if(o) o.ignore=true; PW.chiya=0; breakFlow(); grace=Math.max(grace,2.4); blinkT=2.4; chaseClose=0; lastStumble=-99; monkeyGap=Math.max(monkeyGap,6);
    shake(0.4); flash(); hitStop(0.08); slowT=0.7; P.stumbleT=0.5; P.tumbleT=0.55; P.vy=5; P.grounded=false; if(reason==='crash'||reason==='cow') penalty=0.6;
    Snd.thud(); Snd.bell(); buzz([60,40,60]); burst(P.x,1.1,dist,0xff5c7a,14);
    return;
  }
  state='dying'; dieT=0; deathReason=reason; shake(0.5); flash(); hitStop(0.1); buzz([100,50,160]); endStarPower(true);
  Snd.crash(); chaserCry(); Snd.musicLevel(0.1); hush();
  if(reason==='crash'||reason==='cow'){P.vy=4;P.grounded=false;}
  hint(null);
}
function showGameOver(){
  state='over'; overT=0; closeBox();
  const fs=Math.floor(score), isBest=mode==='endless'&&fs>SAVE.best;   // levels keep their own bests
  if(isBest) SAVE.best=fs;
  SAVE.bank+=momos; SAVE.bill=(SAVE.bill||1)+1; save();
  const dogs=panicMix>0.5, why={caught:'Two stumbles in five seconds: the '+chaserWord()+' grabbed the plate.',dog:dogs?'A street dog tripped you up and the pack pounced.':'The street dog tripped you up and the monkeys pounced.',crash:'You ran head-first into the traffic.',cow:'A charging cow knocked you flat. The cow is fine.',chiya:'The chiya had you going too fast to stop. One touch is all it takes.',shutter:'A shop shutter came down on you.',pit:'You fell into an open manhole. Kalanki!'}[deathReason]||'';
  $('resTitle').textContent=isBest?'Dherai ramro! New best run!':'Caught by the '+chaserWord()+'!'; $('resWhy').textContent=why;
  $('billNo').textContent=String(SAVE.bill).padStart(4,'0');
  // the bill: what you did, how much of it, and what it was worth (distance takes the rounding, so the column adds up)
  const T=k=>tally[k]||{n:0,pts:0}, rows=[['Momos',fmt(momos),'momo'],['Momo streaks',fmt(T('streak').n),'streak'],['Close calls',fmt(T('near').n),'near'],['Things smashed',fmt(T('smash').n),'smash'],['Thieves caught',fmt(T('thief').n),'thief'],['Tihar marigolds',fmt(marigolds),'marigold'],['Stone spouts',fmt(T('extra').n),'extra']]
    .filter(r=>T(r[2]).n||r[2]==='momo').map(r=>[r[0],r[1],Math.round(T(r[2]).pts)]);
  rows.unshift(['Distance',fmt(dist-runStart)+' m',fs-rows.reduce((a,r)=>a+r[2],0)]);
  $('billLines').innerHTML=rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${fmt(r[2])}</td></tr>`).join('');
  $('billTotal').textContent=fmt(fs); $('billBest').textContent=fmt(SAVE.best); $('billBank').textContent=fmt(SAVE.bank);
  $('stamp').classList.toggle('hidden',!isBest);
  // what is worth another run: the next place, new sights, missions
  const si=stageAt(dist), nx=stageInfo(legAfter(legAt(dist)).i), left=Math.max(10,Math.round((stageStartD(dist)+TOUR[si].len-dist)/10)*10);
  $('resNext').innerHTML=`<div class="md">You got to ${escHtml(stageInfo(si).name)}. ${escHtml(nx.name)} was ${left<=200?'only ':''}${fmt(left)} m further.</div>`
    +(runSights.length?`<div class="h3">New sights</div><div class="sub">${runSights.map(L=>escHtml(L.name)).join(', ')}. Read about them under Places.</div>`:'')
    +`<div class="h3">Missions</div>${runMisDone.map(m=>misRow(m,true)).join('')}${activeMissions().map(m=>misRow(m)).join('')}`;
  ui.hud.classList.add('hidden'); ui.hudBtns.classList.add('hidden'); ui.danger.classList.remove('on'); ui.streak.classList.remove('on');
  for(const k in pwEls) pwEls[k].el.classList.add('hidden');
  $('lvlbar').classList.add('hidden');
  showSelfie(); show('results'); Snd.musicLevel(0.2); Snd.setRain(0);
  if(isBest) Snd.cheer();
}
let maxZone=0;

// ----- tutorial (first run only): each lesson repeats until the move is done -----
let tutStep=0, tutAt=0, tutTries=0;
function tutDefs(){return [
  {flag:'lane', hint:'Swipe ← → or press A / D to change lanes', retry:'Change lanes to get round the tempo', make:d=>{spawnAt('tempo',P.lane,d);momoLine(d-12,P.lane===1?0:1,5);}},
  {flag:'jump', hint:'Swipe ↑ or press W / Space to jump (hold to jump higher)', retry:'Jump over the street dogs', make:d=>{for(const l of [0,1,2])spawnAt('dog',l,d);}},
  {flag:'slide',hint:'Swipe ↓ or press S to slide under', retry:'Slide under the wires', make:d=>{spawnObs('wires',1,d+0.4);}},
  {flag:null,   hint:'Grab momos! Golden ones are worth 100', make:d=>{momoLine(d-16,0,4);addMomo(d-6,LANES[1],0.6,3);momoLine(d,2,4);}},
  {flag:null,   hint:'Power-ups help: the prayer wheel saves you from one crash', make:d=>{spawnPickup('shield',P.lane,d);}},
];}
let TUT=[];
function setupTutorial(){TUT=tutDefs();tutStep=0;tutTries=0;tutStart(runStart+60);nextRowD=1e12;}
function tutStart(d){tutDid={};tutAt=d;TUT[tutStep].make(d);}
function tutFlag(f){tutDid[f]=true;}
function updateTutorial(){
  const s=TUT[tutStep], rel=tutAt-dist;
  const done=!s.flag||tutDid[s.flag];
  const msg=rel<45&&rel>-3&&!(done&&s.flag)?(tutTries&&s.retry?s.retry:s.hint):null;
  if(ui.hint.textContent!==msg||!!msg!==ui.hint.classList.contains('show')) hint(msg);
  if(rel<-4){
    if(done){tutStep++;tutTries=0;}else tutTries++;
    if(tutStep>=TUT.length){tutorial=false;SAVE.tut=true;save();hint(null);nextRowD=dist+40;say('Off you go! The '+chaserWord()+' are getting closer');return;}
    tutStart(dist+55);
  }
}

// ----- events: rush hour, traffic police, dog chase, monsoon -----
function startEvent(type){
  ev={type,t:0,dur:{rush:18,police:99,dog:8,rain:28,andolan:99,jam:99}[type]};
  if(type==='rush'){Snd.honk();condT=2;}
  else if(type==='dog'){tell('dog');Snd.bark();chaseDogZ=8;}
  else if(type==='police'||type==='andolan'||type==='jam'){   // set pieces: layout planned in js/core/spawn.js
    tell(type);
    if(type==='police') policeClean=true;
    if(type==='andolan'){chantT=0.4;Snd.shutter();}
    if(type==='jam') Snd.honk();
    const d0=Math.max(nextRowD,dist+(type==='police'?80:type==='andolan'?85:90));
    const plan=KDCore.planSetPiece(type,{d0,runSpeed,bikeBlock},RNG);
    buildPlan(plan.items); ev.endD=plan.endD; nextRowD=plan.next;
    if(dalbhatReady()){
      if(type==='police') placeDalbhat(randi(0,2),plan.endD+4,1.25);
      if(type==='jam'){const roofBuses=plan.items.filter(it=>it.k==='obs'&&it.type==='microbus'&&plan.items.some(r=>r.k==='obs'&&r.type==='ramp'&&r.lane===it.lane));
        const last=roofBuses[roofBuses.length-1]; if(last) placeDalbhat(last.lane,last.front+3.5,2.3+1.25);}
    }
  }
}
function endEvent(){
  if(!ev) return;
  if(ev.type==='police'&&policeClean) mission('police');
  ev=null; nextEvT=timeAlive+rand(26,40);
}
function updateEvents(dt){
  if(tutorial) return;
  if(!ev&&timeAlive>nextEvT&&!ZONES[zoneAt(dist)].bonus&&!levelAt(dist)&&!levelAt(dist+110)){
    const w={rush:1.4,police:1.1,dog:1.6,rain:1.0,jam:1.4}; const want=misWants('police'); if(timeAlive<45){w.jam=0; if(!want) w.police=0;} if(want) w.police=12;
    const tr=trafficAt(dist+60); if(tr!=='main') w.jam=0; if(tr==='old'||tr==='quiet') w.rush=0; if(tr==='quiet') w.police=0; if(coverAhead(dist+60,240)) w.jam=0;   // no microbus jams in the lanes, no rush hour at the shrines
    startEvent(weighted(w));   // protests have their own place (the Maitighar bandh) and small sit-ins at Ratna Park
  }
  if(ev){
    ev.t+=dt;
    if(ev.type==='rush'){condT-=dt;if(condT<=0){condT=rand(3.5,5);Snd.conductor();}}
    if(ev.type==='andolan'){chantT-=dt;if(chantT<=0){chantT=rand(1.6,2.4);Snd.chant();}}
    if(ev.type==='jam'&&Math.random()<dt*1.2) Snd.honk();
    if(ev.type==='dog'){barkT-=dt;if(barkT<=0){barkT=rand(0.6,1.1);Snd.bark();}}
    if(ev.endD?dist>ev.endD:ev.t>ev.dur) endEvent();
  }
  // festivals: the one in season by the real Nepali calendar fills the whole run; otherwise one now and then
  const season=seasonFest();
  if(!fest&&timeAlive>nextFestT&&(season||!ZONES[zoneAt(dist)].bonus&&!levelAt(dist))){
    const type=season||(misWants('marigold20')?'tihar':pick(FEST_KINDS)); fest={type,t:0,dur:season?Infinity:26,season:!!season}; tell(type); Snd.bell();
    if(type==='tihar') for(const o of overheads) if(o.d>dist+60) placeOverhead(o,o.d);
  }
  if(fest){
    fest.t+=dt;
    if(fest.t>fest.dur){fest=null;nextFestT=timeAlive+rand(150,240);}   // out of season, festivals are rare
  }
}

// ----- fair pattern generator: the plan comes from js/core/spawn.js (tested for fairness), the game builds it -----
const RNG=KDCore.makeRand(Math.random);
const ZONE_AMB={asan:'market',newroad:'street',thamel:'street',basantapur:'temple',patan:'temple',pashupati:'temple',boudha:'temple',swayambhu:'temple',ring:'ring',raniban:'street',nagarjun:'forest'};
const difficulty=()=>clamp((runSpeed-BASE_SPEED)/(MAX_SPEED-BASE_SPEED),0,1);
/** How many whole tours of the city this run has made: each one packs the street tighter. */
const lapsRun=()=>Math.floor((dist-runStart)/LAP);
const reserved=(l,d)=>d<bikeBlock[l];
/** The second wave of models has arrived: drop pooled obstacles and decor that were built from the hand-made
 *  fallbacks so they are rebuilt with the real models. What is on screen now stays until it is recycled. */
function refreshAfterModels(){
  if(R.who!==SAVE.runner) rebuildRunner();   // picked while the model was still on its way (someone else stood in), or try once more if it never came
  upgradeDharahara();   // the skyline's hand-built tower gives way to the model
  for(const t in pools){const p=pools[t]; for(let i=p.length-1;i>=0;i--){const o=p[i]; if(o.active){o.stale=true;continue;} world.remove(o.mesh); p.splice(i,1);}}
  for(const s of slots) for(let zi=0;zi<s.zg.length;zi++) if(s.zg[zi]){if(zi!==s.zone){s.g.remove(s.zg[zi]);s.zg[zi]=null;} else s.zg[zi].userData.stale=true;}   // the place on screen is rebuilt as each slot comes round again
  decorZ=0; decorI=0;   // the background builder makes the other places' decor again
}
/** Places an obstacle by its front edge. Animals walk towards you, so they start further on and meet you where planned. */
function spawnAt(type,lane,dFront,parked){if(type==='tempo'&&MODELS.maruti&&rowCtx.traffic!=='old'&&Math.random()<0.3) type='taxi';   // a Kathmandu taxi now and then (none in the old city)
  const v=parked?0:OBS[type].vel; if(v&&type!=='bike'&&type!=='chariot') dFront+=v*Math.max(0,dFront-dist)/Math.max(runSpeed,8);
  const o=spawnObs(type,lane,dFront+OBS[type].len/2); o.vel=v; return o;}
let rowLevel=null;
const rowCtx={d:0,run:0,diff:0,runSpeed:0,dist:0,bonus:false,bandh:false,rush:false,indra:false,rainy:false,tihar:false,bikeBlock,powerDue:false,traffic:'main',cowOK:false,record:false,lastCow:-1e9};
/** Distant horns per second by traffic mix (a bandh day has none: no engines on the road). */
const HORNS={main:0.55,lanes:0.35,old:0.15,quiet:0};
/** The traffic mix of the stop at d (KDCore.TRAFFIC): main roads, narrow lanes, the old city or quiet holy places. */
function trafficAt(d){const id=TOUR[stageAt(d)].id; return id==='bandh'?'quiet':atFoot(d)?'main':KDCore.PLACE_TRAFFIC[id]||'main';}
function genRow(d){
  if(levelGenRow(d)) return;
  const zone=ZONES[zoneAt(d)], c=rowCtx;
  c.d=d; c.run=d-runStart; c.diff=Math.min(1,difficulty()+lapsRun()*0.25); c.runSpeed=runSpeed; c.dist=dist; c.bonus=!!zone.bonus&&!levelAt(d); rowLevel=levelAt(d); c.bandh=!!rowLevel&&rowLevel.mech==='bandh';
  c.rush=!!(ev&&ev.type==='rush'); c.indra=!!(fest&&fest.type==='indra'&&(!fest.season||Math.random()<0.35));   // a whole Indra Jatra run: the chariot comes now and then
  c.rainy=!!(ev&&ev.type==='rain'); c.tihar=!!(fest&&fest.type==='tihar'); c.rope=!!(fest&&fest.type==='shivaratri');
  c.powerDue=d>nextPowerD; c.traffic=trafficAt(d);
  c.cowOK=mode==='endless'&&!tutorial&&herdReady(); c.record=c.cowOK&&SAVE.best>0&&score>SAVE.best;   // a charging cow: endless runs only, late on or once you are past your best
  const plan=KDCore.planRow(c,RNG);
  buildPlan(plan.items,true);
  if(dalbhatReady()&&Math.random()<0.6){   // reward for taking the ramp: dal bhat waits at the end of the bus roof
    const ramp=plan.items.find(it=>it.k==='obs'&&it.type==='ramp'), bus=ramp&&plan.items.find(it=>it.k==='obs'&&it.type==='microbus'&&it.lane===ramp.lane);
    if(bus) placeDalbhat(bus.lane,bus.front+4.2,2.3+1.25);
  }
  pavement(d,plan.rowLen||4);
  if(plan.usedPower) nextPowerD=d+rand(360,540);
  nextRowD=plan.next;
}
/** Life on the pavement beside a row: chickens, a dog walking along or asleep, parked scooters. Decoration only. */
const PAVE=[['scooters',3],['hens',2],['pavedog',1.4],['pavenap',1.2],['dancers',0.9]];
function pavement(d,len){
  const ft=fest&&fest.type;
  if(ft==='newyear'&&Math.random()<0.3) spawnObs('nybanner',1,d+rand(0,len),0);   // New Year banners across the street
  if(Math.random()>(ft==='newyear'?0.6:0.42)) return;   // and more people out
  const t=rowCtx.bandh?pick(['scooters','hens','pavedog','pavenap','pavenap']):ft==='shivaratri'&&Math.random()<0.6?'bonfire':ft==='newyear'&&Math.random()<0.5?'dancers':weighted(Object.fromEntries(PAVE)), side=Math.random()<0.5?-1:1, o=spawnObs(t,1,d+rand(-2,len+4),side*rand(3.75,4.15));
  o.mesh.rotation.y=t==='scooters'?(side>0?0:Math.PI):0; o.ph=Math.random();
}
/** Tear gas: the screen hazes over and the runner coughs. */
function tearGas(){const h=document.getElementById('haze'); if(!h) return; h.style.transition='none'; h.style.opacity=reducedMotion()?'0.45':'0.85'; void h.offsetWidth; h.style.transition='opacity 1.8s ease-in 0.5s'; h.style.opacity='0'; toast('Tear gas! Keep running');}
/** Turns plan items from KDCore into obstacles, momos and pickups. */
function buildPlan(items,row){
  const kalanki=row&&!!rowLevel&&rowLevel.mech==='kalanki';
  for(const it of items){
    switch(it.k){
      case 'obs': {let type=it.type;
        if(kalanki){if(type==='pothole')type='manhole';else if(type==='tempo'&&Math.random()<0.4)type='sajha';}   // Kalanki: potholes are open manholes, city buses join the jam
        const lurch=kalanki&&(type==='tempo'||type==='sajha')&&Math.random()<0.6;   // Kalanki: stuck in traffic, then lurches at you
        const o=spawnAt(type,it.lane,it.front,it.parked||lurch);
        if(it.to!==undefined){o.to=it.to;o.ph=Math.floor(Math.random()*4)/8;}   // porters: start on a beat
        if(type==='shutter') o.ph=Math.random();
        if(type==='dhara') setupDhara(o);
        if(lurch){o.lurch=true;o.lurchAt=rand(22,34);}
        break;}
      case 'obsC': spawnObs(it.type,it.lane,it.center,it.x); break;
      case 'line': momoLine(it.d0,it.lane,it.n,it.y,it.gap); break;
      case 'arc': momoArc(it.dc,it.lane); break;
      case 'momo': addMomo(it.d,LANES[it.lane],it.y,it.type); break;
      case 'pick': spawnPickup(it.what==='power'?'box':it.what,it.lane,it.d); break;   // a power-up is a Mystery Box: you find out what's in it when you grab it
      case 'officer': {const off=spawnObs('officer',it.lane,it.center,it.sideX),arm=off.mesh.userData.arm;
        off.mesh.rotation.y=it.sideX>0?-0.4:0.4; arm.rotation.set(0,0,Math.sign(LANES[it.lane]-it.sideX)*1.45); break;}
    }
  }
}

// ----- Dal Bhat Power: "Dal Bhat Power, 24 Hour!" -----
// Rare and earned: at most one per ~1,300 m, waiting on a bus roof, after the police gauntlet or on top of the jam. If none
// of those come up for 3 km it can come out of a Mystery Box. It works like the star in Mario (owner's call, 15 Dec 2026):
// nothing can stop you, whatever you touch is knocked out of the way, and that is all: no lives, no growing.
const dalbhatReady=()=>state==='play'&&!tutorial&&PW.dalbhat<=0&&dist-lastDalbhatD>1300;
const dalbhatOverdue=()=>state==='play'&&!tutorial&&dist-lastDalbhatD>3000;
function placeDalbhat(lane,d,y){spawnPickup('dalbhat',lane,d,y);lastDalbhatD=d;}
function startStarPower(told){
  PW.dalbhat=PU_INFO.dalbhat.dur; chaseClose=0; KDCore.comboReset(combo);
  hitStop(0.12); P.sqV+=10; lastDalbhatD=dist;
  if(!told) tell('dalbhat'); Snd.oneUp(); Snd.setTrack('dalbhat'); shake(0.3); buzz([40,30,80]);
  burst(P.x,1.2,dist,0xffd23a,18); mission('dalbhat2');
}
/** The prayer wheel's music: monks chanting Om Mani Padme Hum for the first few seconds (the shield itself lasts until you
 *  are hit, which can be a long way), then the place's own tune comes back. Dal Bhat Power's track wins. */
let maniT=0;
function shieldMusic(on){if(on){maniT=8;if(PW.dalbhat<=0)Snd.setTrack('mani');}else{maniT=0;if(Snd.track==='mani')Snd.setTrack(Snd.base);}}
/** Ends the power: palette, outline, combo and music back to normal. quiet = no sound (run reset). */
function endStarPower(quiet){
  for(const m of RUNNER_MATS) m.emissive.setRGB(0,0,0);
  if(R&&R.hulls) for(const h of R.hulls) h.visible=false;
  Snd.setTrack(maniT>0&&!quiet?'mani':Snd.base); Snd.bpmMul=1; KDCore.comboReset(combo);
  if(!quiet&&state==='play'){Snd.powerDown();grace=Math.max(grace,1.0);}
}
/** Star-power visuals each frame: the runner flashes through the prayer-flag colours, a glittering trail, steam, a last-2-seconds warning. */
const STAR_HUE=[0.6,0.99,0.36,0.13];   // blue, red, green, marigold
function updateStarPower(dt,t){
  if(PW.dalbhat<=0||state!=='play') return;
  const warn=PW.dalbhat<2, blinkOff=warn&&Math.floor(PW.dalbhat*8)%2===0;
  if(reducedMotion()) RUNNER_MAT.emissive.setHSL(0.1,0.85,blinkOff?0.04:0.12);   // a steady gold instead of the flashing
  else RUNNER_MAT.emissive.setHSL(STAR_HUE[Math.floor(t*9)%4],0.9,blinkOff?0.03:0.17);
  for(const m of RUNNER_MATS) m.emissive.copy(RUNNER_MAT.emissive);
  if(R&&R.hulls) for(const h of R.hulls) h.visible=false;
  sparkAcc+=dt;
  while(sparkAcc>0.07){sparkAcc-=0.07;
    puffRaw(P.x+rand(-.35,.35),P.y+rand(.2,1.6),dist-0.3,reducedMotion()?0xffd23a:pick(SPARK_COLS),rand(.3,.5),rand(-.4,.4),rand(-.2,.6),-rand(4,7),.12,.45,.9);
    if(Math.random()<0.35) puffRaw(P.x+rand(-.15,.15),P.y+1.9,dist,0xffffff,rand(.7,1),rand(-.3,.3),rand(1.1,1.6),0,.2,rand(.8,1.2),.35);   // steam rising off the dal bhat
  }
  if(warn){Snd.bpmMul=1+(2-PW.dalbhat)*0.1; if(Math.floor(PW.dalbhat*2)!==Math.floor((PW.dalbhat+dt)*2)) Snd.warn();}
}
const SPARK_COLS=[0x5a8dff,0xffffff,0xff4a5e,0x3fd08a,0xffd23a];

// ----- collisions & hazards -----
/** Dal Bhat smash: pop, particles, a short hit-stop and a climbing combo multiplier. */
function hulkSmash(o){const m=KDCore.comboHit(combo); if(m>1) gain('Smash x'+m,2);
  burst(o.x,1.2,o.d,0xffd23a,10);burst(o.x,0.8,o.d,0xc8b898,14);Snd.smash(m);hitStop(0.06);shake(0.25);buzz(40);
  earn('smash',50*m*mult());mission('smash');releaseObs(o);}
function smash(o){burst(o.x,1,o.d,0xc8b898,12);Snd.thud();shake(0.15);releaseObs(o);}
/** The Prayer Wheel Shield takes the hit and is gone. The street dogs smell a chance and join the monkeys for a while. */
let shieldLostT=-99;
function consumeShield(){
  lvlHits++; PW.shield=0; PW.chiya=0; shieldMusic(false); breakFlow(); shieldLostT=timeAlive; blinkT=1.3; grace=Math.max(grace,1.3);
  hitStop(0.08); shake(0.3); Snd.bell(); Snd.thud(); burst(P.x,1.1,dist,0xffd400,22); buzz([40,30,60]); 
}
function stumble(o,bounce){
  o.ignore=true;
  if(invincible()) return;
  if(PW.shield>0){consumeShield();return;}
  if(PW.chiya>0){die('chiya',o);return;}   // full of chiya, the smallest bump is the end (owner's call, 15 Dec 2026)
  if(ev&&ev.type==='dog'){die('dog');return;}
  if(timeAlive-lastStumble<5){die('caught');return;}
  breakFlow(); lvlHits++; lastStumble=timeAlive; chaseClose=1; penalty=0.8; shake(0.35); flash(0.45); P.stumbleT=0.6; grace=0.6; lsClean=false; policeClean=false;
  streak=0; Snd.thud(); chaserCry(); buzz(80);
  if(bounce&&P.fromLane!==P.lane) setLane(P.fromLane);
}
/** People, animals and sacred things are never smashed, whatever power you have: they step aside (or, for a
 *  chaitya or the chariot, you slip past) and the run carries on. Only traffic and street clutter break. */
const SPARE=new Set(['dog','dognap','crowd','riot','porter','matwala','chaitya','chariot','rope','cow']);
function spare(o){
  o.ignore=true; if(o.type==='dognap')Snd.bark();
  if(o.type!=='chaitya'&&o.type!=='chariot'){o.aside=o.x>P.x?1:o.x<P.x?-1:(Math.random()<0.5?-1:1); o.asideT=0;}
}
function hitObstacle(o){
  const def=o.def; o.touched=true;
  if(PW.dalbhat>0){if(SPARE.has(o.type)){spare(o);return;}if(def.stumble){o.ignore=true;return;}hulkSmash(o);return;}
  if(def.stumble){if(!invincible()){burst(o.x,0.3,o.d,0x6b5a40,10);Snd.splash();}stumble(o,false);return;}
  const kind=KDCore.classifyHit(o.prevX,o.prevD,P.x-LANES[P.lane]);
  if(invincible()){o.ignore=true;return;}
  if(kind==='head'){
    if(PW.shield>0){consumeShield();if(SPARE.has(o.type))spare(o);else smash(o);return;}
    if(o.type==='cow') o.butt=true;
    die(PW.chiya>0?'chiya':o.type==='cow'?'cow':'crash',o);
  } else stumble(o,kind==='side');
}
/* Close calls: a wall or a vehicle that was in your lane under ~0.35 s before it reached you, and that you slipped past
   without touching, gives a whoosh and a small bonus. Not in the tutorial, under Dal Bhat Power or while blinking after a hit. */
const NEAR_WINDOW=0.35, NEAR_PTS=50; let nearCool=0;
function nearCheck(o,half){
  if(KDCore.PASS[o.type]!=='block') return;
  const ahead=o.d-half-dist;
  if(ahead>0&&ahead<9&&P.y<0.5&&KDCore.overlapX(o.x,P.x,o.def.hw)) o.nearT=tSec;
  if(o.nearDone||dist<=o.d+half+0.5) return;
  o.nearDone=true;
  if(!o.nearT||tSec-o.nearT>NEAR_WINDOW||o.touched||o.ignore||tutorial||PW.dalbhat>0||invincible()||tSec<nearCool) return;
  nearCool=tSec+0.6; nearMiss(o);
}
function nearMiss(o){
  flowD+=60; earn('near',NEAR_PTS*mult()); mission('near'); Snd.whoosh(); buzz(12); shake(0.06);
  gain('+'+NEAR_PTS*mult()+' Close one',0.9);
}
function checkCollisions(){
  const ph=P.sliding>0?SLIDE_H:STAND_H; let ground=0;
  for(const o of activeObs){
    if(!o.active) continue;
    const def=o.def,half=o.len/2;
    if(!o.passed&&dist>o.d){o.passed=true;if(o.type==='dog'&&!o.ignore&&Math.abs(o.x-P.x)<1.2&&P.y>0.3)mission('dogs10');}
    if(!def.decor&&state==='play') nearCheck(o,half);
    if(def.decor||Math.abs(o.d-dist)>half+3){o.prevX=o.prevD=false;continue;}
    const d0=o.d-half,d1=o.d+half,xo=KDCore.overlapX(o.x,P.x,def.hw),dov=KDCore.overlapD(o.d,o.len,dist);
    if(def.ramp){if(xo&&dist>=d0&&dist<=d1)ground=Math.max(ground,KDCore.rampHeight(dist,d0,o.len,def.top));}
    else if(def.platform){
      // a roof: stand on it from a ramp or another roof (starting a little before its front, so the end of a ramp hands
      // straight over), or jump at it and vault up; only running into its front at street level is a crash
      if(xo&&dist>=d0-0.6&&dist<=d1+0.2&&P.y>=def.top-0.45){ground=Math.max(ground,def.top);o.vault=false;if(!o.roof&&P.y>=def.top-0.05){o.roof=true;if(o.type==='microbus')mission('bus5');}}
      else if(o.vault){if(!xo||dist>d1)o.vault=false;}
      else if(!o.ignore&&xo&&dov&&state==='play'){
        if(!P.grounded&&P.y>=def.top-1.1&&dist<d0+1.6){o.vault=true;P.vy=Math.max(P.vy,Math.sqrt(2*JUMPCFG.gravity*(def.top-P.y+0.35)));P.held=false;P.sqV+=4;Snd.whoosh();}
        else if(KDCore.overlapY(P.y,ph,o.y0,def.y1)) hitObstacle(o);
      }
    }
    else if(def.spring){if(!o.used&&xo&&dov&&P.y<0.6&&state==='play'){o.used=true;bounceSpring(o);}}
    else if(def.boost){if(!o.used&&xo&&dov&&P.y<0.5&&state==='play'){o.used=true;speedPad(o);}}
    else if(def.pit){if(!o.ignore&&xo&&Math.abs(o.d-dist)<o.len/2&&P.y<0.05&&state==='play'){o.ignore=true;fallInPit(o);}}
    else if(def.dhara){if(!o.used&&xo&&dov&&state==='play'){o.used=true;drinkDhara(o);}}
    else if(def.gas){if(!o.ignore&&xo&&dov&&P.y<2&&state==='play'){o.ignore=true;penalty=Math.min(penalty,0.78);Snd.cough();tearGas();}}
    else if(def.slow){if(!o.ignore&&xo&&dov&&P.y<0.25&&state==='play'){o.ignore=true;penalty=Math.min(penalty,0.72);Snd.splash();burst(o.x,0.3,o.d,0x9ab8d0,10);}}
    else if(!o.ignore&&xo&&dov&&KDCore.overlapY(P.y,ph,o.y0,def.y1)&&state==='play') hitObstacle(o);
    o.prevX=xo; o.prevD=dov;
  }
  return ground;
}

// ----- player physics & animation -----
function updatePlayer(dt){
  P.laneT=Math.min(1,P.laneT+dt/LANE_TIME); const e=1-Math.pow(1-P.laneT,3);    // ease-out lane change
  P.x=P.laneFromX+(LANES[P.lane]-P.laneFromX)*e;
  const g=P.gy=checkCollisions();
  if(state!=='play') return;
  if(PW.kite>0){P.y+=(KITE_Y-P.y)*damp(3,dt);P.vy=0;P.grounded=false;}   // Kite Flight: carried up and held there
  else{const r=KDCore.stepVertical(P,g,dt,JUMPCFG,1);   // js/core/physics.js
    if(r>=1){P.landT=0.15;P.sqV-=P.bigLand?13:7;dustPuff(P.x,P.bigLand?14:5,P.bigLand?0.7:0.3);if(P.bigLand){shake(0.25);P.bigLand=false;}}
    if(r===2){P.sliding=0;P.sqV+=5;Snd.jump();}}
  P.sliding=Math.max(0,P.sliding-dt); P.stumbleT=Math.max(0,P.stumbleT-dt); P.landT=Math.max(0,P.landT-dt); P.tumbleT=Math.max(0,P.tumbleT-dt);
}
const ARMS=['LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand'], layers=[{w:null,p:0,mix:0},{w:null,p:0,mix:0},{w:null,p:0,mix:0}];
/** The dance or taunt a runner has on (the wardrobe's 'move'): again and again on the runner screen with a breather between, once before a run (introHold) and at a finish. */
function poseMove(r,dt,sel){
  const L=layers[2], c=r.rig&&r.move&&emoteClip(r.move), on=c&&(sel||(levelWon&&state==='over')||(state==='intro'&&introT<introHold)); L.mix=0; if(!on){r.moveT=0; return 0;}
  if(!r.moveW||r.moveW.id!==r.move){r.moveW=r.rig.wear(c,(RUN_STYLE[r.who]||{}).arm?[]:ARMS); r.moveW.id=r.move; r.moveT=0;}
  const T=c.T, t=r.moveT=(r.moveT||0)+dt, u=t%(T+1.1), end=state==='intro'?introHold:T, at=state==='intro'?introT:u; L.w=r.moveW; L.p=at/T;
  return L.mix=smooth(clamp(at/0.28,0,1))*smooth(clamp((Math.min(T,end)-at)/0.35,0,1));
}
function poseRunner(dt,t){
  const r=R; if(!r) return;
  const sel=state==='title'&&screen==='select';
  const running=state==='play'||(state==='intro'&&introT>introHold)||(state==='title'&&!sel);
  const moving=poseMove(r,dt,sel), cheer=r.who==='hero'&&!r.move&&(sel||(state==='intro'&&introT<introHold)||levelWon);   // only Hero Dai shows off; the others just stand, like people
  const St=RUN_STYLE[r.who]||RUN_STYLE.majid;   // each runner's own way of running
  P.runPhase+=dt*(running&&!cheer?Math.max(7,speed*0.8)*St.cad:2.5);
  const p=P.runPhase,s=Math.sin(p);
  const kite=PW.kite>0&&state==='play', air=!P.grounded&&state==='play'&&!kite,slide=P.sliding>0&&state==='play',down=(state==='dying'||state==='over')&&!levelWon;
  // run cycle: hip swing, knee kicks up behind, elbows bent, arms opposite to legs
  const knee=ph=>-(0.22+Math.max(0,-Math.sin(ph-0.4))*St.knee);
  let hL=s*St.hip,hR=-s*St.hip,kL=knee(p),kR=knee(p+Math.PI),fL=0.2,fR=0.2;
  let sL=St.fwd-s*St.arm,sR=St.fwd+s*St.arm,eL=St.elbow+Math.max(0,s)*0.3,eR=St.elbow+Math.max(0,-s)*0.3;
  if(!running&&!cheer){hL=hR=0;kL=kR=-0.05;sL=sR=0.05;eL=eR=0.2;}
  if(cheer){const w=Math.sin(t*6);hL=hR=0;kL=kR=-0.05;sL=2.7+w*0.15;sR=2.7-w*0.15;eL=eR=0.25;}
  if(air){hL=1.0;kL=-1.4;hR=-0.35;kR=-0.9;sL=sR=2.2;eL=eR=0.5;fL=fR=-0.3;}
  if(slide){hL=hR=-0.25;kL=kR=-0.35;sL=sR=-0.5;eL=eR=0.4;}
  if(kite){hL=0.3+Math.sin(t*3)*0.3;hR=0.3-Math.sin(t*3)*0.3;kL=kR=-0.7;sL=sR=2.9;eL=eR=0.1;}   // both hands up on the string, legs kicking
  if(down){hL=hR=0.15;kL=kR=-0.2;sL=sR=2.8;eL=eR=0.1;}
  if(r.plate&&!cheer&&!air&&!down&&!kite){sL=0.25+s*0.1;eL=1.7;}
  if(r.selfie){sR=down?1.45:2.2;eR=down?0.1:0.3;}   // the stick stays up, even flat on your back (17c-selfie.js)
  const k=damp(20,dt),L=r.legs,A=r.arms,ap=(o,v)=>{o.x+=(v-o.x)*k;};
  ap(L[0].hip.rotation,hL);ap(L[1].hip.rotation,hR);ap(L[0].knee.rotation,kL);ap(L[1].knee.rotation,kR);
  ap(L[0].ankle.rotation,fL);ap(L[1].ankle.rotation,fR);
  ap(A[0].sh.rotation,sL);ap(A[1].sh.rotation,sR);ap(A[0].el.rotation,eL);ap(A[1].el.rotation,eR);
  const out=running&&!cheer&&!air&&!slide&&!down&&!kite?St.out:0; A[0].sh.rotation.z=-0.08-out; A[1].sh.rotation.z=0.08+out;
  // a runner with a captured run (RUN_STYLE.clip) wears it while plainly running; jumps, slides and falls stay the game's own poses
  const clip=r.rig&&runClip(St)?(r.worn||(r.worn=r.rig.wear(runClip(St),St.arm?(r.selfie?['RightShoulder','RightArm','RightForeArm','RightHand']:[]):ARMS))):null;
  if(clip) r.clipMix=(r.clipMix||0)+((running&&!cheer&&!air&&!slide&&!down&&!kite&&P.tumbleT<=0?1:0)-(r.clipMix||0))*damp(16,dt);
  // in the air everyone wears a captured jump, stretched over the time this one will take: so far, against what is left to fall
  if(r.rig&&!r.jumpW) r.jumpW=r.rig.wear(JUMP_CLIPS[St.jump]||JUMP_CLIPS.leap,St.arm?(r.selfie?ARMS.slice(4):[]):ARMS);
  if(r.jumpW){ if(!air) r.airT=0; else{const g=JUMPCFG.gravity, left=(P.vy+Math.sqrt(Math.max(0,P.vy*P.vy+2*g*Math.max(0,P.y-(P.gy||0)))))/g, at=r.airT/Math.max(0.05,r.airT+left); r.jumpP=r.airT?Math.max(r.jumpP,at):at; r.airT+=dt;}
    r.jumpMix=(r.jumpMix||0)+((air&&!slide&&!down&&P.tumbleT<=0?1:0)-(r.jumpMix||0))*damp(air?22:15,dt); }
  const own=(clip?1-r.clipMix:1)*(1-(r.jumpMix||0))*(1-moving);
  r.body.rotation.y=running&&!slide&&!cheer&&!kite?s*St.twist*own:0;
  r.head.rotation.y=cheer?Math.sin(t*1.5)*0.25:(running?-s*0.08:0);
  r.head.rotation.x=running&&!slide?0.1:0;
  if(r.braid){r.braid.rotation.x=0.25+(running?0.35+Math.abs(s)*0.25:Math.sin(t*2)*0.06)+(air?0.5:0);r.braid.rotation.z=running?Math.cos(p)*0.22:0;}
  if(r.shawlTail) r.shawlTail.rotation.x=0.25+(running?0.45+Math.sin(t*14)*0.12:0.05);
  if(r.cape){const hero=PW.dalbhat>0&&state==='play'; r.cape.visible=r.cape.userData.emblem.visible=hero;   // Dal Bhat hero suit
    if(hero) r.cape.rotation.x=-(0.12+(running&&!slide?0.32+Math.sin(t*16)*0.1:0.02)+(air?0.35:0));}
  let rx=0; if(slide)rx=1.15; if(down)rx=1.45;
  P.rotX+=(rx-P.rotX)*damp(14,dt);
  r.body.rotation.x=P.rotX+(running&&!slide&&!down&&!cheer?(-0.12+St.lean)*(0.3+0.7*own):0);
  if(P.tumbleT>0) r.body.rotation.y+=Math.PI*4*(1-P.tumbleT/0.55);   // a dizzy double spin, then back to running
  r.body.rotation.z=-(LANES[P.lane]-P.x)*0.12+(P.stumbleT>0?Math.sin(t*35)*0.25*P.stumbleT:0);
  if(r.ride) rideScooter(r,dt,t,running&&!cheer,air,slide,down);   // Guddu rides: the whole scooter moves instead (07-runner.js)
  r.root.rotation.y+=(P.rotY-r.root.rotation.y)*damp(state==='intro'?6:10,dt);
  if(r.face) faceExpr(r.face,dt,P.stumbleT>0||P.tumbleT>0||down);   // eyes blink; hit or caught, they go wide
  if(r.sync){const [A0,A1]=layers; A0.w=clip; A0.p=p/(Math.PI*2); A0.mix=clip?r.clipMix:0; A1.w=r.jumpW; A1.p=r.jumpP||0; A1.mix=r.jumpMix||0; r.sync(layers);}   // skinned runner: copy the pose onto the bones
  if(r.selfie) r.selfie.visible=moving<0.5;   // both hands free to dance
  if(r.rig&&cheer&&(sel||levelWon)&&typeof MOVES!=='undefined'){r.dance=r.dance||rigPlayer(r.rig,'rumba',true); r.dance(t/2.37);}   // Hero Dai does his filmy disco dance on the runner screen and at a finish (the dance fits his skeleton only)
  const hulk=PW.dalbhat>0&&state==='play', cs=1;
  // squash & stretch: a damped spring kicked by jumps (+) and landings (−)
  P.sqV+=(-260*P.sq-16*P.sqV)*dt; P.sq=clamp(P.sq+P.sqV*dt,-0.28,0.28);
  r.root.scale.set(1-P.sq*0.5,1+P.sq,1-P.sq*0.5);
  hulkAura.visible=hulk;
  if(hulk){const pl=1+Math.sin(t*8)*0.08;hulkAura.scale.set(2.4*cs*pl,3.0*cs*pl,1);hulkAura.material.opacity=PW.dalbhat<2?(Math.sin(t*20)>0?0.5:0.12):0.42;}
  r.root.visible=!(blinkT>0&&Math.floor(blinkT*14)%2===0);
  const glide=P.grounded&&running&&!slide&&!cheer, bob=glide?Math.abs(Math.sin(p))*St.bob*own+(St.float?St.float+Math.sin(t*2.2)*0.04:0):0;
  player.position.set(P.x,P.y+bob-(P.landT>0?P.landT*0.3:0)+(slide?0.05:0),0);
  if(swap.t>0){ if(!sel) endSwap(); else{swap.t=Math.max(0,swap.t-dt/0.42); const e=swap.t**3;   // quick at first, then settling
    player.position.x+=swap.dir*swap.w*e; swap.out.position.x=P.x-swap.dir*swap.w*(1-e); if(!swap.t) endSwap();}}
  shieldFx.visible=PW.shield>0; shieldFx.rotation.y=t*4; magFx.visible=PW.magnet>0; magFx.rotation.y=t*5;
  shadow.position.x=player.position.x; const sh=clamp(1-P.y/6,0.25,1); shadow.scale.setScalar(sh*cs); shadow.material.opacity=sh;
  headlamp.position.set(P.x,P.y+2.2,-4);
  flyKite.visible=kiteLine.visible=kite;
  if(kite){
    flyKite.position.set(P.x+0.6+Math.sin(t*1.3)*0.3,P.y+3.6+Math.sin(t*2)*0.2,-2.6); flyKite.rotation.z=Math.sin(t*1.7)*0.25;
    const pa=kiteLine.geometry.attributes.position; pa.setXYZ(0,P.x+0.3,P.y+1.9,-0.1); pa.setXYZ(1,flyKite.position.x,flyKite.position.y-0.4,flyKite.position.z); pa.needsUpdate=true;}
  // pet puppy trots beside the runner
  pup.g.visible=SAVE.pet&&state!=='over';
  if(pup.g.visible){const side=P.lane===2?-1:1;const tx=P.x+side*0.8;pup.g.position.x+=(tx-pup.g.position.x)*damp(6,dt);
    const run=running&&!cheer; if(pup.b){const hop=state==='play'?Math.max(0,P.y-(P.gy||0))*0.55:0; pup.g.position.y=hop; pup.g.position.z=sel?0.15:0.62; pup.g.rotation.set(run&&hop>0.02?clamp(P.vy*0.022,-0.25,0.3):0,sel?Math.PI*0.8:clamp((pup.g.position.x-tx)*0.3,-0.35,0.35),0); poseDog(pup,dt,t,run?1:0,hop>0.05); pup.shade(hop);}
    else{pup.ph+=dt*(run?16:4);pup.g.position.y=run?Math.abs(Math.sin(pup.ph))*0.08:0;pup.g.position.z=sel?0.4:0.5;
    pup.g.rotation.y=sel?Math.PI*0.75:0;} if(!pup.b) pup.legs.forEach((l,i)=>l.rotation.x=run?Math.sin(pup.ph+(i%2?Math.PI:0)+(i>1?1:0))*0.8:0);if(!pup.b) pup.tail.rotation.y=Math.sin(t*14)*0.5;}
  // the Labrador runs on the other side, leaps when the runner does, and goes one further out when both puppies share a side
  const L2=SAVE.lab&&state!=='over'&&labPup(); if(lab.g) lab.g.visible=!!L2;
  if(L2){const side=P.lane===0?1:P.lane===2?-1:pup.g.visible?-1:1, same=pup.g.visible&&P.lane!==1, tx=P.x+side*(same?1.5:0.82), run=running&&!cheer?1:0;
    lab.x=lab.x===null||sel!==lab.sel?tx:lab.x+(tx-lab.x)*damp(5,dt); lab.sel=sel; const hop=state==='play'?Math.max(0,P.y-(P.gy||0))*0.5:0;
    lab.g.position.set(sel?P.x+side*0.8:lab.x,hop,sel?0.25:same?0.95:0.6); lab.g.rotation.set(run?clamp(P.vy*0.02,-0.25,0.3)*(hop>0.02?1:0):0,sel?-side*Math.PI*0.78:clamp((lab.x-tx)*0.35,-0.4,0.4),0); poseLab(dt,t,run); lab.shade(hop);}
  // street-dog pack: joins the monkeys once your shield is broken (see updateMonkeys), and is the dog-chase event's pack
  const dogOn=state==='play'&&ev&&ev.type==='dog', caught=(state==='over'||state==='dying')&&!levelWon;
  chaseDogZ+=((dogOn?1.9:10)-chaseDogZ)*damp(dogOn?2:1.5,dt);
  chaseDogs.forEach((d,i)=>{   // the event's pack rests out of sight at 10 m; as chasers, dogs (low) run a metre closer than the monkeys to stay in view
    const z=Math.min(chaseDogZ<9.4?chaseDogZ:99,Math.max(1.1,monkeyGap-1.3)+(1-panicMix)*16)+d.oz*(caught?0.3:0.7);d.g.visible=z<15;if(!d.g.visible)return;
    const moving=state!=='over'&&state!=='paused'; d.ph+=dt*(moving?18:9);
    if(state==='over'&&!levelWon){d.g.position.set(P.x+(i-0.5)*0.9,Math.abs(Math.sin(t*7+i*2))*0.07,0.75+d.oz*0.3);d.legs.forEach(l=>{l.rotation.x=0;l.scale.y=1;});if(d.body)d.body.rotation.x=d.body.position.y=0;d.tail.rotation.y=Math.sin(t*14+i)*0.6;return;}   // the pack has you: they stand round you barking
    if(d.body){d.g.position.set(P.x*0.9+d.ox+(DOG_GAPS[i]-d.ox)*panicMix,0,z); if(moving) runLike(d,d.ph/(Math.PI*2)+i*0.31,0.75);}   // the leopard's gallop (08b-street.js)
    else{d.g.position.set(P.x*0.9+d.ox+(DOG_GAPS[i]-d.ox)*panicMix,moving?Math.abs(Math.sin(d.ph))*0.1:0,z);d.legs.forEach((l,j)=>l.rotation.x=moving?Math.sin(d.ph+(j%2?Math.PI:0))*0.9:0);}d.tail.rotation.y=Math.sin(t*10+i)*0.4;});
}
/* The monkeys chase you everywhere. Panic (owner's call, 14 Dec 2026; about the shield since 15 Dec): for PANIC_FOR seconds
   after your shield is broken, the street dogs join the monkeys, unless you find another. */
const PANIC_FOR=16, DOG_GAPS=[-0.4,0.65];   // in a panic the dogs run in the gaps between the monkeys, so both packs show
let panicMix=0, panicOn=false, panicQuipT=0;   // panicMix 0: monkeys only, 1: monkeys and dogs
function chaserWord(){return panicMix>0.5?'monkeys and the street dogs':'monkeys';}
function chaserCry(){Snd.screech();if(panicMix>0.5)Snd.bark();}
function updateMonkeys(dt,t){
  let target=PW.dalbhat>0&&state==='play'?5.5:lerp(3.3,1.5,chaseClose);
  if(state==='dying'||state==='over') target=levelWon?20:0.55;   // beaten monkeys sulk off at the finish
  if(state==='intro') target=introT<introHold-0.4?14:3.3;
  if(state==='title'&&screen==='select') target=20;
  monkeyGap+=(target-monkeyGap)*damp(state==='dying'?5:state==='intro'?3:2.5,dt);
  if(state==='play'){const on=!tutorial&&PW.shield<=0&&timeAlive-shieldLostT<PANIC_FOR;
    if(on&&!panicOn) panicQuipT=1.7;   // let the broken shield play first
    panicOn=on;}
  if(panicQuipT>0&&(panicQuipT-=dt)<=0&&panicOn&&state==='play'){tell('panic');Snd.bark();buzz([40,30,40]);}
  if(state!=='over'&&state!=='dying') panicMix+=((panicOn?1:0)-panicMix)*damp(1.6,dt);   // the pack runs up in about a second
  const mGap=monkeyGap;
  monkeys.forEach((m,i)=>{
    const moving=state!=='over'&&state!=='paused';
    m.g.visible=mGap<15;
    m.ph+=dt*(moving?13:4); const s=Math.sin(m.ph);
    m.limbs[0].rotation.x=s*0.9; m.limbs[1].rotation.x=Math.sin(m.ph+0.5)*0.9; m.limbs[2].rotation.x=-s*0.9; m.limbs[3].rotation.x=-Math.sin(m.ph+0.5)*0.9;
    m.body.rotation.x=Math.sin(m.ph)*0.12; m.tail.rotation.x=Math.sin(m.ph*0.5)*0.3;
    let y=moving?Math.abs(Math.sin(m.ph))*0.28:0;
    if(state==='over'&&!levelWon){y=0.9+Math.abs(Math.sin(t*6+i))*0.25;m.limbs[0].rotation.x=-2.4;m.limbs[1].rotation.x=-2.4;}
    const gx=state==='over'&&!levelWon?P.x+(i-1)*0.45:P.x*0.75+m.ox;
    m.g.position.x+=(gx-m.g.position.x)*damp(4,dt);
    m.g.position.y=y; m.g.position.z=mGap+m.oz*(state==='over'?0.3:1);
    if(m.sync&&m.g.visible) m.sync();
  });
}
function updateObstacles(dt){
  const moving=state==='play';
  for(let i=activeObs.length-1;i>=0;i--){
    const o=activeObs[i];
    if(!o.active){activeObs.splice(i,1);continue;}
    if(moving&&o.vel) o.d-=o.vel*dt;
    if(o.d+o.len/2<dist-12){releaseObs(o);activeObs.splice(i,1);continue;}
    updateVehicleDetail(o);
    o.mesh.position.z=-(o.d-dist);
    if(o.type==='bike') o.mesh.position.y=Math.abs(Math.sin(o.d*2))*0.03;
    else if(o.def.drives&&o.vel) o.mesh.position.y=Math.abs(Math.sin(o.d*9))*0.012;   // engine running, road bumps
    if(o.mesh.userData.anim&&o.d-dist<95) o.mesh.userData.anim(o,tSec,dt);
    if(o.aside){o.asideT=Math.min(1,o.asideT+dt*3.5); const e=1-(1-o.asideT)**3; o.mesh.position.x=o.x+o.aside*1.1*e;}   // stepping out of your way
    if(o.lurch&&moving) updateLurch(o,dt);
    if(o.def.porter) updatePorter(o,tSec); else if(o.def.shutter) updateShutter(o,tSec,moving);
    else if(o.def.dhara) updateDhara(o,tSec);
    if(lsF>0.5&&moving&&!o.cued&&!o.def.decor&&o.d-dist<26&&o.d-dist>3){o.cued=true;Snd.cue(o.def.full?1:o.lane,KDCore.PASS[o.type]);}   // blackout: hear where things are
    if(o.type==='officer'){const arm=o.mesh.userData.arm;arm.rotation.x=Math.sin(tSec*6)*0.15;if(moving&&!o.alerted&&o.d-dist<45){o.alerted=true;Snd.whistle();}}
    if(moving&&!o.alerted&&o.def.sound&&o.d-dist<(o.type==='cow'?70:38)&&o.d-dist>6){   // a cow bellows as soon as you can see her coming
      o.alerted=true; const s=o.def.sound;
      if(s==='tempo'){if(Math.random()<0.5)Snd.putter();else if(Math.random()<0.5)Snd.honk();}
      else if(s==='bus'){if(Math.random()<0.35)Snd.busTune();else if(Math.random()<0.5)Snd.honk();}
      if(s==='hiccup')Snd.hiccup(); else if(s==='whistle')Snd.whistle(); else if(s==='bike')Snd.bikeHorn(); else if(s==='cow'){Snd.moo();tell('cow');} else if(s==='drum')Snd.drum(); else if(s==='chant')Snd.chant(); else if(s==='kids'&&Math.random()<0.35) quip('rope',1.8);
    }
  }
}
function collectMomo(i){
  const ty=MM.type[i],info=MOMO_TYPES[ty];
  MM.act[i]=0; momoMesh.setMatrixAt(i,ZERO_M);
  momos+=info.cnt; earn('momo',info.pts*mult()); mission('momo',info.cnt); if(mode==='level') lvlMomoGot++;
  const prevStreak=timeAlive-lastMomoT<1.6?streak:0;
  streak=KDCore.nextStreak(streak,timeAlive-lastMomoT,ty); lastMomoT=timeAlive; bestStreak=Math.max(bestStreak,streak);
  if(streak>=25&&KDCore.crossedMultiple(prevStreak,streak)){earn('streak',100*mult());streakMsgT=1.8;Snd.cheer();}
  Snd.pop(ty);
  puffRaw(MM.x[i],MM.y[i],MM.d[i],ty===3?0xffe066:0xfff2a0,.35,0,1.5,0,.3,ty===3?1.8:1.1,.8);
  if(ty===3){goldens++;burst(MM.x[i],MM.y[i],MM.d[i],0xffd23a,10);mission('gold3');}
  if(ty===2) mission('cmomo15');
  if(ZONES[curZone].key==='asan') mission('asan50');
  mission('streak40',streak,true);
}
function updateMomos(dt,t){
  const mag=PW.magnet>0,py=P.y+0.8; let n=0,recol=false,nf=0,recolF=false;
  for(let i=0;i<MAX_MOMOS;i++){
    if(!MM.act[i]) continue;
    let dd=MM.d[i]-dist;
    if(dd<-6){MM.act[i]=0;momoMesh.setMatrixAt(i,ZERO_M);continue;}
    if(state==='play'){
      if(mag&&dd<14&&dd>-1.5&&Math.abs(MM.x[i]-P.x)<7){const k=damp(9,dt);MM.d[i]+=(dist-MM.d[i])*k;MM.x[i]+=(P.x-MM.x[i])*k;MM.y[i]+=(py-MM.y[i])*k;dd=MM.d[i]-dist;}
      if(Math.abs(dd)<1.0&&Math.abs(MM.x[i]-P.x)<0.9&&Math.abs(MM.y[i]-py)<1.15){collectMomo(i);continue;}
    }
    const ty=MM.type[i],sc=MOMO_TYPES[ty].scale;
    dummy.position.set(MM.x[i],MM.y[i]+Math.sin(t*4+i)*0.08,-dd); dummy.rotation.set(0,t*(ty===3?4:2.2)+i,0); dummy.scale.setScalar(sc); dummy.updateMatrix();
    if(dd>MOMO_NEAR){momoFar.setMatrixAt(nf,dummy.matrix); if(farType[nf]!==ty){farType[nf]=ty; momoFar.setColorAt(nf,_col.set(MOMO_TYPES[ty].col)); recolF=true;} nf++; continue;}
    momoMesh.setMatrixAt(n,dummy.matrix);
    if(slotType[n]!==ty){slotType[n]=ty; momoMesh.setColorAt(n,_col.set(MOMO_TYPES[ty].col)); recol=true;}
    n++;
  }
  momoMesh.count=n; momoMesh.instanceMatrix.needsUpdate=true; if(recol) momoMesh.instanceColor.needsUpdate=true;   // only live momos are drawn
  momoFar.count=nf; momoFar.instanceMatrix.needsUpdate=true; if(recolF) momoFar.instanceColor.needsUpdate=true;
}
/** told: it came out of a Mystery Box, which has already said what it is. */
function activatePower(type,told){
  if(type==='marigold'){marigolds++;earn('marigold',25*mult());Snd.pop(1);mission('marigold20');return;}
  if(type==='dalbhat'){startStarPower(told);return;}
  if(type==='life'){lives=KDCore.grantLives(lives,1);Snd.oneUp();buzz([30,30,50]);burst(P.x,1.3,dist,0xff5c7a,12);return;}   // from a stone spout
  PW[type]=PU_INFO[type].dur; Snd.bell(); buzz(30);
  if(type==='kite'){P.grounded=false;P.sliding=0;kiteLane=P.lane;kiteAcc=0;}
  if(type==='shield') shieldMusic(true);
  if(type==='chiya'&&!told) tell('chiya');
}
function updatePickups(dt,t){
  for(const p of pickups){
    if(!p.active) continue;
    const dd=p.d-dist;
    if(dd<-6){p.active=false;p.g.visible=false;continue;}
    p.g.position.set(p.x,p.y+Math.sin(t*3+p.d)*0.12,-dd); p.inner.rotation.y=t*(p.type==='box'?1.5:2.2); if(p.type==='box') p.inner.rotation.z=Math.sin(t*2.4+p.d)*0.09; p.halo.rotation.z=t;
    if(state==='play'&&Math.abs(dd)<1.2&&Math.abs(p.x-P.x)<1.0&&Math.abs(p.y-(P.y+0.8))<1.6){p.active=false;p.g.visible=false;burst(p.x,1.2,p.d,p.type==='marigold'?0xff9800:0xffe066,14);if(p.type==='box') popBox(p,pickPowerType()); else activatePower(p.type);}
  }
}
function updateIntro(dt){
  introT+=dt;
  if(introT>introHold-0.4&&introT-dt<=introHold-0.4)chaserCry();
  if(introT>introHold){P.rotY=0;speed=Math.min(BASE_SPEED,speed+dt*14);dist+=speed*dt;}
  if(introT>introHold+1.3) beginRun();
}
function updatePlay(dt,t){
  timeAlive+=dt; updateBoxFx(dt);
  const zone=ZONES[zoneAt(dist)];
  runSpeed=(mode==='level'?curLevel.speed:BASE_SPEED)+(MAX_SPEED-BASE_SPEED)*(1-Math.exp(-(dist-runStart)/3000));   // builds a little sooner than it used to (was 4000)
  penalty+=(1-penalty)*damp(0.8,dt);
  const chiyaV=PW.chiya>0?clamp(42/runSpeed,1.15,1.55):1;   // half as fast again, but never faster than anyone could steer
  speed=runSpeed*chiyaV*(PW.dalbhat>0?1.15:1)*(boostT>0?1.3:1)*penalty*(1-0.15*dustF);
  const step=speed*dt; score+=step*mult(); if(!tutorial) flowD+=step;
  {const f=KDCore.flowMult(flowD); if(f>flowSeen){flowSeen=f; Snd.bell(); buzz(20);}}
  if(maniT>0&&(maniT-=dt)<=0) shieldMusic(false);
  // physics in fixed substeps of at most 1/120 s, so nothing is skipped at high speed or low frame rates
  const nSub=Math.max(1,Math.ceil(dt*120)), h=dt/nSub;
  for(let i=0;i<nSub&&state==='play';i++){dist+=speed*h;updatePlayer(h);}
  if(Math.floor((dist-runStart)/50)!==Math.floor((dist-runStart-step)/50)){mission('run500',dist-runStart,true);}
  for(const k of KDCore.tickTimers(PW,dt,expired)){if(k==='chiya')mission('chiya3');if(k==='dalbhat')endStarPower();if(k==='kite'){grace=Math.max(grace,1.6);P.vy=0;P.grounded=false;}}   // the kite lets go: a safe drop
  updateStarPower(dt,t);
  grace=Math.max(0,grace-dt); blinkT=Math.max(0,blinkT-dt); chaseClose=Math.max(0,chaseClose-dt/5);
  if(tutorial) updateTutorial();
  else while(nextRowD<dist+SPAWN_AHEAD) genRow(nextRowD);
  if(PW.kite>2.8){kiteAcc+=dt;while(kiteAcc>0.16){kiteAcc-=0.16;if(Math.random()<0.12)kiteLane=clamp(kiteLane+pick([-1,1]),0,2);   // momos up in the air ahead, until the kite is nearly spent
    if(dalbhatReady()&&PW.kite>3.5&&Math.random()<0.03) placeDalbhat(kiteLane,dist+50,KITE_Y);   // now and then a Dal Bhat in the trail
    else addMomo(dist+50,LANES[kiteLane],KITE_Y,Math.random()<0.04?3:0);}}
  if(PW.chiya>0&&Math.random()<dt*20) puffRaw(P.x+rand(-.3,.3),1.2,dist-1,0xf4f0e8,.6,rand(-.2,.2),.6,-4,.3,1.2,.4);
  if(nextFlockD<dist+90){if(ZONES[zoneAt(nextFlockD)].pigeons)placeFlock(nextFlockD);nextFlockD+=rand(55,95);}
  // zone change
  curZone=zoneAt(dist);
  // load-shedding
  lsNext-=dt;
  if(lsNext<=0&&lsTimer<=0&&!tutorial&&!curLevel){lsTimer=5;lsNext=rand(40,70);lsClean=true;tell('ls');Snd.powerDown();}
  if(lsTimer>0){lsTimer-=dt;if(lsTimer<=0){lsTimer=0;if(lsClean)mission('cut');}}
  updateEvents(dt);
  // ambience
  screechT-=dt; if(screechT<=0){screechT=rand(7,12);if(chaseClose>0||Math.random()<0.5)chaserCry();}
  ambT-=dt; if(ambT<=0){ambT=rand(14,26);if(nightF>0.6)Snd.shutter();else if(['thamel','asan','newroad','patan'].includes(zone.key))Snd.cooker();}
  if(dustF>0.6&&Math.random()<dt*0.4) Snd.cough();
  if(state==='play'&&nightF<0.7&&Math.random()<dt*HORNS[trafficAt(dist)]*(ev&&(ev.type==='jam'||ev.type==='rush')?2.5:1)) Snd.farHonk();   // the valley's horns: constant on the main roads, none at the shrines
  Snd.setRain(rainF);
  Snd.setAmb(nightF>0.6?'night':ZONE_AMB[zone.key]||'street'); Snd.ambTick(dt);
  updateLevel(dt,t);
}
