// Kathmandu Dash: Momo Run — loop. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   18. CAMERA & MAIN LOOP
   ===================================================================== */
const camLook=new THREE.Vector3(0,5,-30);
function updateCamera(dt,t){
  const lead=(LANES[P.lane]-P.x)*0.5;   // look ahead into the lane you're moving to
  let tx=P.x*0.6+lead*0.5,ty=4.0+P.y*0.55,tz=7.8,lx=P.x*0.45+lead,ly=1.0+P.y*0.6,lz=-6,kk=6;
  const sel=state==='title'&&screen==='select';
  if(state==='title'&&!sel){tx=Math.sin(t*0.2)*0.8;ty=3.0;tz=8.2;lx=0;ly=innerHeight<560?4:-1.5;lz=-30;kk=1.5;}   // look down a little, so the runner stands clear of the buttons
  if(sel){   // frame the runner in the part of the street the sheet leaves free: above it on a phone held upright, beside it anywhere wide
    kk=3; const b=SCREENS.select.querySelector('.card').getBoundingClientRect(), side=b.left>innerWidth*0.3, th=Math.tan(camera.fov*Math.PI/360);
    if(side){const D=1.12/(0.8*th); tx=lx=-((b.left/innerWidth)-1)*D*th*camera.aspect; ty=1.15; tz=D; ly=0.9; lz=0;}
    else{const f=clamp(b.top/innerHeight,0.2,0.9), D=1.1*1.2/(f*th), a=Math.atan((1-f)*th);   // 1.1 m: half the runner with an arm raised; a: look down so they sit in the top band
      tx=0;ty=1.0;tz=D;lx=0;ly=1.0-D*Math.tan(a);lz=0;}}
  if(state==='intro'){if(introT<introHold){tx=0.3;ty=1.7;tz=3.4;lx=0;ly=1.0;lz=0;kk=4;}else kk=3;}
  if(state==='dying'||state==='over'){ty=3.4;tz=6.2;ly=0.8;lz=-2;}
  if(levelWon){tx=0.2;ty=1.6;tz=4.2;lx=0;ly=1.0;lz=0;kk=3;}   // celebrate at the finish arch
  if(levelWon&&curLevel&&curLevel.mech==='dharahara'){tx=0;ty=3.3;tz=5;lx=0;ly=8;lz=-60;kk=1.2;}   // ...or take in the valley from the tower
  if(underBridge&&state==='play') ty=Math.min(ty,4.7);   // duck under Kalanki's footbridge and the New Road gate
  if(PW.dalbhat>0&&state==='play'){ty+=0.3;tz+=0.4;}
  if(PW.kite>0&&state==='play') ty+=1.0;   // up with the kite
  ly+=upF*1.2;
  const k=damp(kk,dt);
  camera.position.x+=(tx-camera.position.x)*k; camera.position.y+=(ty-camera.position.y)*k; camera.position.z+=(tz-camera.position.z)*k;
  camLook.x+=(lx-camLook.x)*k; camLook.y+=(ly-camLook.y)*k; camLook.z+=(lz-camLook.z)*k;
  if(shakeT>0){shakeT-=dt;const s=shakeT*0.6;camera.position.x+=rand(-s,s);camera.position.y+=rand(-s,s);}
  camera.lookAt(camLook);
  frontLight.position.set(0.5,1.6,2.4); frontLight.intensity=(sel||(state==='intro'&&introT<introHold))?0.8:0;
  const fovT=baseFov+(PW.chiya>0?9:0)-(sel?14:0)+(state==='play'?clamp((speed-BASE_SPEED)/(MAX_SPEED-BASE_SPEED),0,1.3)*6:0);   // wider at speed
  if(Math.abs(camera.fov-fovT)>0.05){camera.fov+=(fovT-camera.fov)*damp(4,dt);camera.updateProjectionMatrix();}
}
let tSec=0,last=performance.now(),saverAcc=0,hudAcc=0;
/** Adaptive resolution: on a phone that cannot keep up, render fewer pixels rather than drop frames; raise it again
 *  once there is headroom. Checked every 2 s of play, so it never flickers. */
// Each cut is a trial: if the next 2 s are not at least 10% faster, the frame time doesn't depend on pixels (a busy CPU,
// Low Power Mode's 30 fps cap) and blurring buys nothing, so the sharpness comes back and no more cuts are tried this run.
// High-density screens (phones) never go below 1×. Measured on an iPhone 15 in Low Power Mode: 0.75×, 294×521 px, at 22 fps.
let arT=0,arN=0,arGood=0,arTry=null,arStuck=false;
function adaptResolution(rawDt){
  if(state!=='play'||SAVE.set.saver||document.hidden){arT=arN=0;arTry=null;if(state!=='play')arStuck=false;return;}
  arT+=rawDt; arN++; if(arT<2) return;
  const fps=arN/arT, cur=renderer.getPixelRatio(), floor=DPR>=2?1:0.75; arT=arN=0;
  if(arTry){if(fps<arTry.fps*1.1){renderer.setPixelRatio(arTry.res);arStuck=true;} arTry=null;arGood=0;return;}
  if(fps<48&&cur>floor&&!arStuck){arTry={fps,res:cur};renderer.setPixelRatio(Math.max(floor,cur-0.25));arGood=0;}
  else if(fps>58&&cur<DPR){if(++arGood>=3){renderer.setPixelRatio(Math.min(DPR,cur+0.25));arGood=0;}}
  else arGood=0;
}
const MOVING={play:1,intro:1,dying:1};
function frameGap(){   // the shortest time between two drawn frames, with 2 ms of slack for rAF jitter
  const fps=state==='paused'&&!resumeT?5:SAVE.set.saver||!MOVING[state]?30:60;
  return 1/fps-0.002;
}
function frame(now){
  requestAnimationFrame(frame);
  let dt=(now-last)/1000; last=now; if(!(dt>0)) dt=0.001;
  updateResume(Math.min(dt,0.1));
  if(decorZ<ZONES.length) buildDecorStep(state==='play'?1.5:5);   // remaining zones build in the background
  // Draw no more often than the player can use: 60 fps while running (120 Hz phones would otherwise draw twice as often),
  // 30 in menus, 5 while paused (nothing moves); battery saver keeps everything at 30
  saverAcc+=dt; if(saverAcc<frameGap()) return; dt=saverAcc; saverAcc=0;
  if(dbg) updateDebug(dt);
  adaptResolution(dt);
  if(dt>0.05) dt=0.05;
  if(freezeT>0&&state!=='paused'){freezeT-=dt;updateOverlays(dt);updateShadows();renderer.render(scene,camera);return;}   // hit-stop
  if(slowT>0&&state==='play'){const ts=0.35+0.65*(1-slowT/0.7);slowT=Math.max(0,slowT-dt);dt*=ts;}       // slow motion after losing a life
  try{
  if(state!=='paused'){
    tSec+=dt;
    if(state==='play') updatePlay(dt,tSec);
    else if(state==='intro') updateIntro(dt);
    else if(state==='title'){speed=screen==='select'?0:6;dist+=speed*dt;zoneOrigin=dist;P.rotY=screen==='select'?Math.PI:0;}
    else if(state==='dying'){dieT+=dt;speed*=Math.max(0,1-dt*4);dist+=speed*dt;P.vy-=GRAVITY*dt;P.y=Math.max(0,P.y+P.vy*dt);if(dieT>1.5)showGameOver();}
    else if(state==='over') overT+=dt;
    updateTrack(tSec); updateObstacles(dt); updateMomos(dt,tSec); updatePickups(dt,tSec);
    updateEmitters(dt); updateParticles(dt); updateFlocks(dt,tSec); updateSkyKites(tSec); updatePlane(dt); updateTihar(tSec); updateBirds(dt,tSec); updateWalkers(dt,tSec); updateRain(dt);
    poseRunner(dt,tSec); updateMonkeys(dt,tSec); updateShadows(); updateLighting(dt,tSec); updateLandmarks(dt); updateCamera(dt,tSec);
    if(state==='play'){hudAcc+=dt;if(hudAcc>=0.1){updateHUD(hudAcc);hudAcc=0;}}   // DOM updates 10× a second
    updateOverlays(dt);
  }
  if(state==='dying'&&dieT>SELFIE_AT&&!selfiePic&&R&&R.selfie) snapSelfie();
  updateBend(dt); bendCamera(); renderer.render(scene,camera);
  }catch(e){recoverFromError(e);}
}
/** A bug must never freeze the game or lose progress: bank the run so far, save, and go back to the title.
 *  If errors keep coming (more than 3 within 5 s), stop and offer a reload instead of looping on a broken frame. */
let errN=0, errLast=-99, errFatal=false;
function recoverFromError(e){
  if(errFatal) return;
  console.error('Recovered from an error:',e);
  const now=performance.now()/1000; errN=now-errLast<5?errN+1:1; errLast=now;
  try{ if(state!=='title'&&state!=='over'){ if(momos>0){SAVE.bank+=momos;momos=0;} const fs=Math.floor(score); if(mode==='endless'&&fs>SAVE.best)SAVE.best=fs; } save(); }catch(_){}
  if(errN<=3){ try{ resumeT=0; $('count').className=''; toTitle(); toast('Oops, the road got jammed. Your momos are safe.'); return; }catch(_){} }
  errFatal=true; const er=$('err'); er.style.display='block'; er.style.cursor='pointer'; er.textContent='Something went wrong. Your progress is saved. Tap here to reload.'; er.onclick=()=>location.reload();
}

// ----- debug overlay (?debug): frame rate, worst frame, draw calls -----
const dbg=DEBUG?document.createElement('div'):null; let dbgT=0,dbgFrames=0,dbgWorst=0,dbgResMin=99;
if(dbg){dbg.style.cssText='position:fixed;left:6px;bottom:6px;z-index:9;font:12px/1.35 ui-monospace,monospace;background:rgba(0,0,0,.65);color:#7CFC00;padding:4px 7px;border-radius:6px;pointer-events:none;white-space:pre';document.body.appendChild(dbg);}
function updateDebug(rawDt){
  dbgFrames++;dbgT+=rawDt;dbgWorst=Math.max(dbgWorst,rawDt);
  if(dbgT>=0.5){const i=renderer.info.render;
    // sharpness: the resolution drawn (and the lowest it has fallen to) against the screen's own, and whether edges are smoothed
    const pr=renderer.getPixelRatio(), cv=renderer.domElement, aa=!!renderer.getContext().getContextAttributes().antialias; dbgResMin=Math.min(dbgResMin,pr);
    dbg.textContent=`${(dbgFrames/dbgT).toFixed(0)} fps · worst ${(dbgWorst*1000).toFixed(0)} ms\n${i.calls} draw calls · ${(i.triangles/1000).toFixed(0)}k tris\nres ${+pr.toFixed(2)}× · low ${+dbgResMin.toFixed(2)}× · screen ${+(window.devicePixelRatio||1).toFixed(2)}×\n${cv.width}×${cv.height} px · smoothing ${aa?'on':'off'}${SAVE.set.saver?' · battery saver':''}`;
    window.__kdStats={fps:dbgFrames/dbgT,worstMs:dbgWorst*1000,calls:i.calls,tris:i.triangles,res:pr,resMin:dbgResMin,dpr:window.devicePixelRatio||1,aa};dbgT=0;dbgFrames=0;dbgWorst=0;}
}
if(DEBUG) window.__kd={get state(){return state;},get dist(){return dist-runStart;},get flow(){return flowD;},get uiScreen(){return screen;},get lives(){return lives;},set lives(n){lives=n;},
  P,PW,SAVE,activeObs,start:startGame,activatePower,box:k=>popBox(null,k||pickPowerType()),startEvent,die,god:()=>{grace=1e9;},ungod:()=>{grace=0;},skipTut:()=>{SAVE.tut=true;},
  fest:t=>{fest={type:t,t:0,dur:26};tell(t);},zone:z=>{zoneOrigin=dist-legOf(TOUR.findIndex(S=>Z[S.zone]===z)).start-1;resetTrack();nextRowD=dist+40;},
  stage:i=>{zoneOrigin=dist-legOf(i).start-1;resetTrack();clearObstacles();clearMomos();nextRowD=dist+40;}, get stageNow(){return stageAt(dist);}, get stageName(){return stageInfo(stageAt(dist)).name;},
  level:id=>startLevel(id),
  piece:()=>{nextPieceD=0;nextRowD=dist+42;}, at:f=>{const q=legAt(dist);zoneOrigin=dist-q.start-(q.end-q.start)*f;resetTrack();nextRowD=dist+40;}, get climb(){return climbF;},
  thief:()=>spawnThief(), show:n=>show(n),
  get mode(){return mode;}, get won(){return levelWon;}, next:()=>{zoneOrigin=dist-legAfter(legAt(dist)).start+15;resetTrack();nextRowD=dist+40;},
  get tut(){return {on:tutorial,step:tutStep,rel:tutAt-dist,lane:P.lane,tries:tutTries};},
  key:(k,up)=>dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{key:k}))};

// ----- boot: build Thamel's street first (progress bar), then show the title; other zones build in the background -----
const loadBar=$('loadBar');
/** Builds one of every obstacle and pickup and compiles every shader while the loader is up,
 *  so nothing stalls the first time it appears in a run. */
function prewarmSteps(){
  return [...Object.keys(OBS).filter(t=>t!=='cow'||herdReady()).map(t=>()=>spawnObs(t,1,dist+30)),
    ...Object.keys(PU_INFO).concat('marigold','life','box').map(t=>()=>spawnPickup(t,1,dist+32)),
    ()=>{const hidden=[]; scene.traverse(o=>{if(!o.visible){hidden.push(o);o.visible=true;}}); renderer.compile(scene,camera); for(const o of hidden) o.visible=false;},
    ()=>{clearObstacles(); clearPickups();}];
}
/* Start-up runs in slices of at most ~12 ms a frame behind the loading bar (first Thamel's street, then the runner,
   the title and the prewarm, one step at a time), so the page never blocks for long, even on a slow phone. */
let bootQ=null, bootN=0;
function bootStep(){
  if(!bootQ){
    buildDecorStep(14);
    if(loadBar) loadBar.style.width=Math.round(35+45*Math.min(1,(decorZ+decorI/slots.length)))+'%';
    if(decorZ<1){requestAnimationFrame(bootStep);return;}
    bootQ=[rebuildRunner,resetTrack,refreshTitle,refreshMuteBtn,...prewarmSteps()]; bootN=bootQ.length;
  }
  const t0=performance.now(); while(bootQ.length&&performance.now()-t0<12) bootQ.shift()();
  if(loadBar) loadBar.style.width=Math.round(80+20*(1-bootQ.length/bootN))+'%';
  if(bootQ.length){requestAnimationFrame(bootStep);return;}
  if(LOAD_INFO.recovered==='backup') toast('Your save was damaged, so we restored your last good one.');
  else if(LOAD_INFO.recovered==='damaged') toast('Your save was damaged. A copy is kept; starting fresh.');
  last=performance.now(); requestAnimationFrame(frame); window.KD_RUNNING=true;
  loadLateModels(); if(window.KD_REGISTER_SW) window.KD_REGISTER_SW();
  const l=$('loading'); l.style.opacity='0'; setTimeout(()=>l.remove(),550);
}
requestAnimationFrame(bootStep);

/* ----- installable web app: offline cache + "add to home screen" tips ----- */
(function installTips(){
  const tip=$('installTip'); if(!tip) return;
  const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  if(standalone) return;
  const ua=navigator.userAgent, iOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(iOS){tip.innerHTML='Play full screen: tap <b>Share</b>, then <b>Add to Home Screen</b>.';tip.classList.remove('hidden');return;}
  let deferred=null;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;
    tip.innerHTML='Install Momo Run on this device<button id="btnInstall">Install</button>';tip.classList.remove('hidden');
    $('btnInstall').onclick=()=>{deferred.prompt();deferred.userChoice.finally(()=>{tip.classList.add('hidden');deferred=null;});};});
})();
