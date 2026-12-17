// Kathmandu Dash: Momo Run — the last selfie. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* A runner carrying the Selfie Stick takes one more as they go down, with the monkeys already on their shoulders. It is the
   game's own scene drawn once more from the phone at the end of the stick, and it goes on the bill (showGameOver, 17-flow.js).
   Nothing is stored or sent: the next run throws it away. */
const SELFIE_AT=0.8, SELFIE_RATIO=3/2, SELFIE_FOV=44;   // seconds after the fall; the photo's shape; how much the phone sees, top to bottom
const SELFIE_PACK=[[-0.4,0.72,1.75],[0.34,0.92,1.5],[0.86,0.2,1.25]];   // where the three monkeys pose, from the runner's feet
const selfieCam=new THREE.PerspectiveCamera(60,1,0.05,600);
let selfiePic=null;
/** Called just before a frame is drawn. Everyone strikes the pose, the picture is taken on the game's own canvas (so it needs no
 *  second renderer and never reaches the screen), and they all go back to where they were. */
function snapSelfie(){
  const r=R, arms=[r.arms[0].sh,r.arms[1].sh,r.arms[0].el,r.arms[1].el], keep=[r.body.rotation.x,...arms.map(o=>o.rotation.x)], was=monkeys.map(m=>[m.g.position.clone(),m.limbs.map(l=>l.rotation.x),m.g.rotation.z]);
  r.body.rotation.x=0.34; [2.75,1.72,0.35,0.05].forEach((v,i)=>{arms[i].rotation.x=v;}); r.sync(layers); r.root.visible=true;
  monkeys.forEach((m,i)=>{const [x,y,z]=SELFIE_PACK[i%3]; m.g.position.set(P.x+x,P.y+y,z); m.g.rotation.z=-x*0.3; m.limbs[0].rotation.x=-2.5; m.limbs[1].rotation.x=-2.1; if(m.sync) m.sync();});
  player.updateMatrixWorld(true);
  const bones=r.rig.mesh.skeleton.bones, face=bones.find(b=>/Head$/.test(b.name)).getWorldPosition(new THREE.Vector3()), eye=r.selfie.localToWorld(new THREE.Vector3(0,-0.77,0)).lerp(face,0.2);
  const cv=renderer.domElement, W=cv.width, H=cv.height, w=Math.min(W,Math.round(H*SELFIE_RATIO)), h=Math.round(w/SELFIE_RATIO);
  selfieCam.aspect=W/H; selfieCam.fov=2*Math.atan(Math.tan(SELFIE_FOV*Math.PI/360)*H/h)*180/Math.PI; selfieCam.updateProjectionMatrix();
  selfieCam.position.copy(eye); selfieCam.lookAt(face.x-0.08,face.y+0.02,face.z); selfieCam.rotateZ(0.09);   // held a little crooked, as they are
  const lp=frontLight.position.clone(), li=frontLight.intensity; frontLight.position.copy(eye); frontLight.intensity=0.7;   // the phone's flash
  renderer.render(scene,selfieCam);
  const c=document.createElement('canvas'), k=Math.min(1,900/w); c.width=Math.round(w*k); c.height=Math.round(h*k); c.getContext('2d').drawImage(cv,(W-w)/2,(H-h)/2,w,h,0,0,c.width,c.height); selfiePic=c;
  frontLight.position.copy(lp); frontLight.intensity=li; [r.body,...arms].forEach((o,i)=>{o.rotation.x=keep[i];}); r.sync(layers);
  monkeys.forEach((m,i)=>{const [p,l,z]=was[i]; m.g.position.copy(p); m.g.rotation.z=z; m.limbs.forEach((b,j)=>{b.rotation.x=l[j];}); if(m.sync) m.sync();});
  flash(0.7); Snd.camera();
}
/** The photo on the bill, or nothing for anyone without a stick. */
function showSelfie(){
  const f=$('resPhoto'); f.hidden=!selfiePic; const b=f.querySelector('.ph'); b.textContent=''; if(!selfiePic) return;
  selfiePic.setAttribute('role','img'); selfiePic.setAttribute('aria-label','Your last selfie'); b.appendChild(selfiePic);
  const q=quarterAt(dist); f.querySelector('figcaption').textContent='Last selfie, '+(q?q.q.n:stageInfo(stageAt(dist)).name);
}
