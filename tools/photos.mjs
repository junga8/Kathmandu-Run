// Takes the pictures the screens use, in the game itself: one of every place (Places screen) and one of every runner
// (the faces on the Runner screen). Run it again after a place or a runner changes its looks.
// Usage: node tools/photos.mjs [places|faces] [id ...]   → assets/places/<stage>.webp, assets/faces/<runner>.webp
// Runners that live only on this computer (local/runners.json) get theirs in local/, which is never published.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { serve, launch, boot, sleep, ROOT, HIDE_UI } from '../tests/lib/browser.mjs';

const [what = 'all', ...only] = process.argv.slice(2);
// metres into the stage, then the camera (x, y, z; z is negative going forward) and what it looks at
const VIEWS = {
  start: [194, [2.4, 2.8, 4], [-6.4, 3.4, -16]], asan: [166, [-3, 3.0, 4], [6.5, 4.6, -22]], putali: [104, [2.4, 2.6, 4], [-7.2, 7.4, -23]], bandh: [304, [-3.5, 3.4, 4], [6, 3.4, -26]],
  basantapur: [92, [-4, 2.8, 4], [7, 5.4, -24]], patan: [232, [-4, 2.8, 4], [6.5, 5.2, -24]], kalanki: [664, [-3.6, 2.6, 4], [7.4, 6.4, -24]], swayambhu: [560, [0, 2.8, 4], [0, 6.6, -30]],
  raniban: [584, [3.4, 2.6, 4], [-5.2, 6.2, -24]], pashupati: [190, [-3.6, 3.2, 4], [4.6, 3.6, -26]], dharahara: [300, [-1.5, 2.4, 4], [1.6, 8.2, -34]], samakhusi: [456, [-3.4, 2.4, 4], [6.4, 3.0, -14]],
  boudha: [250, [-2.6, 3.0, 4], [6, 5.4, -30]], thamel: [462, [-3.2, 2.6, 4], [5.0, 3.4, -20]],
};
setTimeout(() => { console.log('timed out'); process.exit(2); }, 500000);
const { server, port } = await serve(); const b = await launch({ debugPort: 9300 + Math.floor(Math.random() * 600), size: '960,600' });
const shot = async (file, quality) => { mkdirSync(path.dirname(file), { recursive: true }); const r = await b.send('Page.captureScreenshot', { format: 'webp', quality }); const d = Buffer.from(r.result.data, 'base64'); writeFileSync(file, d); console.log(path.relative(ROOT, file), Math.round(d.length / 1024) + ' KB'); };
const size = (width, height, deviceScaleFactor) => b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false });
try {
  await size(640, 400, 1); await boot(b, port); await b.ev('(async()=>{for(let i=0;i<300&&!lateModelsDone;i++) await new Promise(r=>setTimeout(r,100))})()');
  await b.ev('SAVE.set.sfx=false; SAVE.set.music=false; SAVE.pet=false; __kd.skipTut(); __kd.start(); new Promise(r=>setTimeout(r,3500))'); await b.ev(HIDE_UI);
  await b.ev(`window.CAM=null; { const own=updateCamera; updateCamera=(dt,t)=>{ if(!CAM) return own(dt,t); camera.position.set(...CAM.at); camera.lookAt(...CAM.to); camera.fov=CAM.fov; camera.updateProjectionMatrix(); if(CAM.empty){ const z=zoneAt(dist+170); for(const L of landmarks) if(L.zones?L.zones.includes(z):L.zone===z) L.pres=1; for(const o of [R.g,R.root,shadow,...monkeys.map(m=>m.g)]) if(o) o.visible=false; scene.traverse(o=>{if(o.isSkinnedMesh) o.visible=false;}); } }; } 1`);
  if (what !== 'faces') for (const [id, [m, at, to]] of Object.entries(VIEWS)) {
    if (only.length && !only.includes(id)) continue;
    await b.ev(`(()=>{const i=TOUR.findIndex(s=>s.id==='${id}'); freezeT=0; CAM=null; landmarks.forEach(q=>{q.kora=false;q.pres=0}); __kd.god(); lives=3; __kd.stage(i); __kd.at(${m - 26}/TOUR[i].len); nextRowD=Infinity; clearObstacles(); clearMomos(); todT=TOUR[i].tod; ev=null; fest=null; PLANE.next=99; return new Promise(r=>setTimeout(r,1500));})()`);
    await b.ev(`(async()=>{CAM={at:${JSON.stringify(at)},to:${JSON.stringify(to)},fov:46,empty:true}; for(let n=0;n<600&&dist-stageStartD(dist)<${m}-.3;n++) await new Promise(r=>setTimeout(r,10)); clearObstacles(); clearMomos(); hitStop(1e6); await new Promise(r=>setTimeout(r,400));})()`);
    await shot(path.join(ROOT, 'assets', 'places', id + '.webp'), 70);
  }
  if (what !== 'places') {
    await size(112, 112, 1);
    const ids = await b.ev(`RUN_KEYS.map(id=>[id,!!LOCAL_RUNNERS[id]])`);
    for (const [id, local] of ids) {
      if (only.length && !only.includes(id)) continue;
      await b.ev(`(async()=>{freezeT=0; CAM=null; toTitle(); SAVE.runner='${id}'; SAVE.outfits={}; show('select'); rebuildRunner(); for(let n=0;n<100&&R.who!=='${id}';n++){await new Promise(r=>setTimeout(r,100)); if(R.who!=='${id}') rebuildRunner();} todT=.3; await new Promise(r=>setTimeout(r,900));
        const box=new THREE.Box3(); const bone=[]; (R.g||R.root||scene).traverse(o=>{if(o.isBone&&/head$/i.test(o.name)) bone.push(o);}); window.HEAD=bone[0]?bone[0].getWorldPosition(new THREE.Vector3()).toArray():null; return [R.who,HEAD,Object.keys(R).join()];})()`).then((x) => console.log(JSON.stringify(x)));
      await b.ev(`(async()=>{const h=HEAD||[0,1.22,0]; CAM={at:[h[0]+.18,h[1]+.1,h[2]+1.5],to:[h[0],h[1]+.06,h[2]],fov:26}; await new Promise(r=>setTimeout(r,250));})()`);
      await shot(local ? path.join(ROOT, 'local', id + '.webp') : path.join(ROOT, 'assets', 'faces', id + '.webp'), 80);
    }
  }
} finally { console.log(b.errors.slice(0, 4)); b.close(); server.close(); process.exit(0); }
