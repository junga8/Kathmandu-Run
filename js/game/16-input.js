// Kathmandu Dash: Momo Run — input. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   16. INPUT — keyboard + swipe
   ===================================================================== */
/** Starts an eased lane change (see updatePlayer). */
function setLane(l){P.fromLane=P.lane;P.lane=l;P.laneFromX=P.x;P.laneT=0;}
function moveLane(dir){const nl=P.lane+dir;if(nl<0||nl>2)return;setLane(nl);Snd.whoosh();tutFlag('lane');if(P.grounded&&P.y<0.1)dustPuff(P.x,3,0.15);}
const jumpMult=()=>PW.dalbhat>0?DALBHAT_JUMP:1;
function doJump(){if(PW.kite>0)return;tutFlag('jump');if(KDCore.requestJump(P,JUMPCFG,jumpMult())){P.sliding=0;P.sqV+=5;Snd.jump();}}
function releaseJump(){KDCore.releaseJump(P,JUMPCFG);}
function doSlide(){if(PW.kite>0)return;tutFlag('slide');if(!P.grounded)P.vy=Math.min(P.vy,-20);if(P.sliding<=0)Snd.slide();P.sliding=0.75;}
function handleAction(a){
  if(state==='intro'){skipIntro();return;}
  if(state!=='play')return;
  if(a==='left')moveLane(-1);else if(a==='right')moveLane(1);else if(a==='up')doJump();else if(a==='down')doSlide();
}
/** The action a key is bound to. Bindings are saved in SAVE.set.keys so they can be remapped. */
function keyAction(k){const b=SAVE.set.keys;for(const a in b) if(b[a].indexOf(k)>=0) return a;return null;}
const ACTION_DIR={left:'left',right:'right',jump:'up',slide:'down'};
addEventListener('keydown',e=>{
  Snd.init(); const k=e.key, act=keyAction(k), dir=ACTION_DIR[act];
  if(dir||k===' ') e.preventDefault();
  if(state==='title'&&k.length===1){typed=(typed+k.toLowerCase()).slice(-6);if(typed==='resham')folkEgg();}
  if(act==='pause'&&(state==='play'||state==='paused')){togglePause();return;}
  if(state==='intro'){skipIntro();return;}
  if(state==='title'){if(k==='Enter'&&(screen==='title'||screen==='select'))startEndless();if(screen==='select'&&(dir==='left'||dir==='right'))cycleRunner(dir==='left'?-1:1);return;}
  if(state==='over'){if(k==='Enter'&&overT>0.8)startGame();return;}
  if(state==='paused'){if(k==='Enter')togglePause();return;}
  if(e.repeat) return;
  if(dir) handleAction(dir);
});
addEventListener('keyup',e=>{if(keyAction(e.key)==='jump') releaseJump();});
let tStart=null; const canvasEl=renderer.domElement;
canvasEl.addEventListener('touchstart',e=>{Snd.init();const t=e.changedTouches[0];tStart={x:t.clientX,y:t.clientY,done:false};if(state==='intro')skipIntro();},{passive:true});
canvasEl.addEventListener('touchmove',e=>{e.preventDefault();if(!tStart||tStart.done)return;const t=e.changedTouches[0],dx=t.clientX-tStart.x,dy=t.clientY-tStart.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))>28){tStart.done=true;handleAction(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));}},{passive:false});
canvasEl.addEventListener('touchend',()=>{tStart=null;releaseJump();},{passive:true});   // lift the finger to stop rising
canvasEl.addEventListener('mousedown',()=>{if(state==='intro')skipIntro();});
addEventListener('pointerdown',()=>Snd.init());
addEventListener('touchend',()=>Snd.init(),{passive:true});
addEventListener('click',()=>Snd.init());
canvasEl.addEventListener('contextmenu',e=>e.preventDefault());
if(window.visualViewport) visualViewport.addEventListener('resize',onResize);
// pause whenever the game stops being in front: tab hidden, app switched, window unfocused
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')togglePause();});
addEventListener('blur',()=>{if(state==='play'&&!DEBUG)togglePause();});   // ?debug skips this so tools can inspect a live run
document.addEventListener('gesturestart',e=>e.preventDefault());
