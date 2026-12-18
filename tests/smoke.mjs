// End-to-end smoke test: serves the game, opens it in headless Chrome (software WebGL), plays through
// every zone, set piece, festival and power-up, and fails on any console error or uncaught exception.
// Usage: npm run smoke            (set CHROME=/path/to/chrome to override the browser)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = process.env.SHOTS || '';   // set SHOTS=dir to save a screenshot after each step
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LOG = (m) => process.stdout.write(m + '\n');
// watchdog: never hang, whatever happens to the browser
const watchdog = setTimeout(() => { LOG('✗ smoke test timed out after 900 s'); try { chrome.kill('SIGKILL'); } catch {} process.exit(2); }, 900000);

// --- tiny static server
const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT)) throw new Error('outside root');
    const body = await readFile(file).catch((e) => { if (p === '/local/runners.json') return '{}'; throw e; });   // the git-ignored local runners are optional
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

// --- headless Chrome over the DevTools protocol
const profile = mkdtempSync(path.join(tmpdir(), 'kd-smoke-'));
const chrome = spawn(CHROME, ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio',
  '--remote-debugging-port=9334', `--user-data-dir=${profile}`, '--window-size=1000,760', 'about:blank'], { stdio: 'ignore' });
const errors = [];
let ws, ok = false;
try {
  let targets;
  for (let i = 0; i < 60 && !targets; i++) { try { targets = await (await fetch('http://127.0.0.1:9334/json')).json(); } catch { await sleep(250); } }
  ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = {};
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending[d.id]) { pending[d.id](d); delete pending[d.id]; }
    if (d.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('console.error: ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push('log: ' + d.params.entry.text);
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error((r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description || r.result.exceptionDetails.text || 'error').split('\n')[0]);
    return r.result.result?.value;
  };
  LOG('· browser connected'); await send('Runtime.enable'); await send('Log.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/?debug` });
  for (let i = 0; i < 80 && !(await ev('!!(window.__kd && !document.getElementById("loading"))')); i++) await sleep(250);
  if (!(await ev('!!window.__kd'))) throw new Error('game did not boot');
  LOG('· game booted');
  const wait = (s) => `await new Promise(r=>setTimeout(r,${s * 1000}))`;
  const untilPlay = '{const t0=performance.now();while(__kd.state!=="play"&&performance.now()-t0<15000) await new Promise(r=>setTimeout(r,100));}';
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const shot = async (name) => {
    if (!SHOTS) return;
    const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
    writeFileSync(path.join(SHOTS, name + '.jpg'), Buffer.from(r.result.data, 'base64'));
  };
  // 1. the first-run tutorial, played with real key presses: each lesson must wait for its move
  const tut = await ev(`(async()=>{
    __kd.SAVE.tut=false; __kd.start(); await new Promise(r=>setTimeout(r,3200));
    const keys=[null,'ArrowUp','ArrowDown']; let acted=-1, t0=performance.now();
    while(__kd.tut.on && performance.now()-t0<240000){   // up to 4 min: frames are capped at 0.05 s, so at a few fps the lessons run in slow motion
      const t=__kd.tut;
      const at=[16,5.5,8][t.step]||16;   // when to act: change lanes early, jump and slide close to the obstacle
      if(t.rel<at && t.rel>1 && acted!==t.step*100+t.tries){
        acted=t.step*100+t.tries;
        const k = t.step===0 ? (t.lane===0?'ArrowRight':'ArrowLeft') : keys[t.step];
        if(k){ __kd.key(k); await new Promise(r=>setTimeout(r,120)); __kd.key(k,true); }
      }
      await new Promise(r=>setTimeout(r,40));
    }
    return {done:!__kd.tut.on, step:__kd.tut.step, state:__kd.state, saved:__kd.SAVE.tut};
  })()`);
  LOG(`✓ ${'tutorial (real key presses)'.padEnd(26)} ${JSON.stringify(tut)}`);
  if (!tut || !tut.done || !tut.saved || tut.state !== 'play') errors.push('tutorial did not complete: ' + JSON.stringify(tut));
  const steps = [
    ['Sketchfab models', `for(let i=0;i<300&&!lateModelsDone;i++) await new Promise(r=>setTimeout(r,100)); const n=Object.keys(MODELS).length; const miss=MODEL_CREDITS.filter(c=>!c.id.startsWith('move-')&&!c.id.startsWith('tex-')&&!c.id.startsWith('wear-')&&!(c.ids||[c.id]).every(i=>MODELS[i])).map(c=>c.id).concat(MODELS.topip?[]:['topip']); if(miss.length) throw new Error(n+' models loaded, missing: '+miss.join(','));
      const rs=Math.random; try{ for(const r of [0.1,0.5,0.9]){ Math.random=()=>r; buildTempo(); buildSajha(); buildStall(); buildWheels(); buildGate(); buildChaitya(); for(const z of Object.values(Z)) for(let i=0;i<8;i++) buildDecor(z,new THREE.Group(),i%2?1:-1,i); } } finally { Math.random=rs; }
      if(!monkeys.every(m=>m.sync)) throw new Error('monkeys are not the skinned model');
      const keep=[SAVE.runner,SAVE.owned.slice(),{...SAVE.outfits}]; try{ for(const r of Object.keys(RUNNERS)) for(const o of Object.keys(WARDROBE[r])){ SAVE.runner=r; SAVE.owned.push(KDCore.outfitKey(r,o)); SAVE.outfits[r]=o; rebuildRunner(); poseRunner(0.1,1); } } finally { [SAVE.runner,SAVE.owned,SAVE.outfits]=keep; rebuildRunner(); }
      if(!RUNNERS.majid||!R) throw new Error('Pablo (majid) missing');
      show('select'); for(const id of RUN_KEYS){ cycleRunner(1); const n=document.getElementById('rName').textContent; if(n!==RUNNERS[SAVE.runner].name||R.who!==SAVE.runner) throw new Error('runner screen: '+SAVE.runner+' shows '+n+' / '+R.who); } show('title');
      show('credits'); if(document.querySelectorAll('#credList .cred').length!==MODEL_CREDITS.length) throw new Error('credits list incomplete'); show('title'); n+' models'`, null],
    ['names after playing', `const wait=(ms)=>new Promise(r=>setTimeout(r,ms)); const keep=SAVE.runner;
      for(let visit=1;visit<=3;visit++){ show('select'); await wait(700); for(let i=0;i<RUN_KEYS.length;i++){ cycleRunner(1); const e=document.getElementById('rName');
        await Promise.race([Promise.all(e.getAnimations({subtree:true}).map(a=>a.finished)),wait(3000)]); await wait(50);   // let the slide-in finish (slow machines draw few frames); a name stuck hidden still fails
        const t=e.firstElementChild||e, c=getComputedStyle(t); if(e.textContent!==RUNNERS[SAVE.runner].name||c.visibility!=='visible'||+c.opacity<0.9) throw new Error('visit '+visit+': the name '+e.textContent+' is '+c.visibility+', opacity '+c.opacity); }
        show('title'); await wait(500); __kd.skipTut(); document.getElementById('btnPlay').click(); for(let i=0;i<200&&state!=='play';i++) await wait(100); await wait(1500); togglePause(); await wait(500); document.getElementById('btnMenu1').click(); await wait(1500); } SAVE.runner=keep; rebuildRunner(); __kd.state`, null],
    ['start a run as Pablo', `SAVE.runner='majid'; rebuildRunner(); __kd.skipTut(); __kd.start(); ${untilPlay}; __kd.god(); __kd.state`, 'run'],
    ['Dal Bhat Power', `__kd.activatePower('dalbhat'); ${wait(1.6)}; __kd.state`, 'dalbhat'],
    ['Mystery Box', `for(const k of Object.keys(PW)) PW[k]=0; __kd.box('magnet'); if(PW.magnet>0) throw new Error('paid out before it opened'); for(let i=0;i<100&&!(PW.magnet>0);i++) await new Promise(r=>setTimeout(r,100)); if(!(PW.magnet>0)) throw new Error('the box did not pay out');
      spawnPickup('box',1,dist+14); for(const k of [null,'shield','dalbhat']){ __kd.box(k); ${wait(0.5)}; } ${wait(1.4)}; __kd.state`, 'box'],
    ['every power-up', `for(const t of ['shield','chiya','magnet','marigold']) __kd.activatePower(t); ${wait(2)}; __kd.state`, 'powerups'],
    ['an extra life', `for(const k of Object.keys(PW)) PW[k]=0; __kd.lives=1; __kd.die('crash'); if(__kd.state!=='play'||__kd.lives!==0) throw new Error('a life did not save the run'); __kd.activatePower('life'); if(__kd.lives!==1) throw new Error('a spout life was not added'); ${wait(1.2)}; __kd.lives=0; __kd.state`, 'lives'],
    ['every set piece', `for(const t of ['rush','police','dog','rain','andolan','jam']){ __kd.startEvent(t); ${wait(2.5)}; } __kd.state`, 'setpieces'],
    ['a bandh: protest, riot police, tear gas', `clearObstacles(); ev=null; __kd.startEvent('andolan'); const want=['bandh','crowd','riot','teargas'];
      for(let i=0;i<200&&!want.every(t=>activeObs.some(o=>o.active&&o.type===t));i++){ ${wait(0.05)}; }
      const miss=want.filter(t=>!activeObs.some(o=>o.active&&o.type===t)); if(miss.length) throw new Error('missing '+miss);
      if(!activeObs.some(o=>o.type==='crowd'&&o.mesh.userData.frames)) throw new Error('protesters are not the Raju model');
      if(!activeObs.some(o=>o.type==='riot'&&o.mesh.userData.frames)) throw new Error('riot police are not the Raju model');
      for(let i=0;i<300&&ev;i++){ ${wait(0.05)}; } __kd.state`, 'bandh'],
    ['street life: dogs (trotting, asleep), chickens, scooters, microbus, tanker', `clearObstacles(); nextRowD=Infinity; const rs=Math.random;
      try{ for(const r of [0.1,0.6,0.9]){ Math.random=()=>r; for(const t of ['dog','dognap','hens','pavedog','pavenap','scooters','microbus','bike','sajha']) spawnObs(t,1,dist+30+r*20,t.startsWith('pave')||t==='hens'||t==='scooters'?3.9:undefined); } } finally { Math.random=rs; }
      if(!activeObs.some(o=>o.type==='dog'&&o.mesh.userData.dog)) throw new Error('dogs are not the model');
      if(!activeObs.some(o=>o.type==='dognap'&&o.mesh.userData.nap)) throw new Error('sleeping dogs are not the model');
      if(!chaseDogs.every(d=>d.legs.length===4)) throw new Error('chasing dogs broken');
      ${wait(1.5)}; __kd.state`, 'street'],
    ['people moving to motion capture: a drunk uncle, wedding dancers', `clearObstacles(); const m=spawnObs('matwala',1,dist+40), d=spawnObs('dancers',1,dist+40,3.9);
      if(!m.mesh.userData.person) throw new Error('no matwala'); await new Promise(r=>setTimeout(r,600));
      const h=m.mesh.userData.person.children[0].getObjectByProperty('isBone',true); if(!h) throw new Error('no bones'); __kd.state`, null],
    ['run through tear gas (no god)', `clearObstacles(); nextRowD=Infinity; __kd.ungod(); P.lane=1; P.laneT=1; P.laneFromX=0; monkeyGap=20; chaseClose=0;
      spawnObs('teargas',1,dist+20); const end=dist+26; for(let i=0;i<200&&__kd.state==='play'&&dist<end;i++){ ${wait(0.05)}; } __kd.god();
      if(__kd.state!=='play') throw new Error('tear gas killed the runner: '+__kd.state); __kd.state`, null],
    ['every festival', `for(const t of ['dashain','tihar','holi','indra','shivaratri','losar','newyear']){ __kd.fest(t); ${wait(2)}; } __kd.state`, 'festivals'],
    ['every place on the tour', `for(let i=0;i<TOUR.length;i++){ __kd.stage(i); ${wait(1.2)}; if(__kd.stageNow!==i) throw new Error('stage '+i+' is '+__kd.stageNow); } __kd.state`, 'places'],
    // up to 40 s: frames are capped at 0.05 s, so at ~2 fps in software rendering 15 m of running takes a while
    ['carries on to the next place', `__kd.stage(2); ${wait(1)}; const s0=__kd.stageNow, nx=legAfter(legAt(dist)).i, sc=score; __kd.next(); for(let i=0;i<400&&__kd.stageNow===s0;i++){ ${wait(0.1)}; } if(__kd.stageNow!==nx||nx===s0) throw new Error('did not move on: '+__kd.stageNow); if(score<sc) throw new Error('score was reset'); __kd.state`, 'next-place'],
    ['Thamel at night: blackouts', `__kd.stage(TOUR.findIndex(s=>s.id==='thamel')); ${wait(7)}; __kd.state`, 'tour-thamel'],
    ['Kalanki jam', `__kd.stage(6); ${wait(1)}; __kd.piece(); ${wait(3)}; __kd.state`, 'tour-kalanki'],
    ['Swayambhu thieves', `__kd.stage(7); ${wait(1)}; __kd.thief(); __kd.piece(); ${wait(3)}; __kd.state`, 'tour-swayambhu'],
    ['Raniban: jam at Dhungedhara, pieces on the climb, Tin Dhara and forest monkeys', `__kd.stage(TOUR.findIndex(s=>s.id==='raniban')); ${wait(1)}; __kd.piece(); ${wait(2.2)};
      __kd.at(0.45); ${wait(1)}; __kd.piece(); ${wait(2.2)}; __kd.at(0.8); ${wait(1)}; __kd.thief(); __kd.piece(); ${wait(2.2)}; if(__kd.stageName!=='Raniban') throw new Error('not in Raniban: '+__kd.stageName); __kd.state`, 'tour-raniban'],
    ['Asan porters', `__kd.stage(1); ${wait(1)}; __kd.piece(); ${wait(2.2)}; __kd.state`, 'tour-asan'],
    ['Putalisadak shutters', `__kd.stage(2); ${wait(1)}; __kd.piece(); ${wait(2.2)}; __kd.state`, 'tour-putali'],
    ['Patan rooftops', `__kd.stage(5); ${wait(1)}; __kd.piece(); ${wait(2.2)}; __kd.state`, 'tour-patan'],
    ['Samakhusi lanes', `__kd.stage(TOUR.findIndex(s=>s.id==='samakhusi')); ${wait(1)}; __kd.piece(); ${wait(2.2)}; __kd.piece(); ${wait(2.2)}; __kd.state`, 'tour-samakhusi'],
    ['Maitighar bandh: shutters down, cricket, tyres, protest', `__kd.stage(3); ${wait(1)}; __kd.piece(); ${wait(2.2)}; __kd.piece(); ${wait(2.2)};
      if(!slots.some(s=>s.nk==='shut')) throw new Error('shops are open on a bandh day'); clearObstacles(); __kd.state`, 'tour-bandh'],
    ['Dharahara climb', `__kd.stage(TOUR.findIndex(s=>s.id==='dharahara')); ${wait(1)}; __kd.at(0.66); for(let i=0;i<120&&__kd.climb<0.5;i++){ ${wait(0.1)}; } if(__kd.climb<0.5) throw new Error('no climb'); __kd.state`, 'tour-climb'],
    ['up a ramp onto a bus (no god)', `clearObstacles(); nextRowD=Infinity; __kd.ungod(); for(const k in PW) PW[k]=0; P.lane=1; P.laneT=1; P.laneFromX=0; monkeyGap=20; chaseClose=0;
      const end=dist+25+4+5.4; spawnAt('ramp',1,dist+25); spawnAt('microbus',1,dist+29); let top=0; for(let i=0;i<400&&__kd.state==='play'&&dist<end;i++){ ${wait(0.05)}; top=Math.max(top,P.y); }
      if(__kd.state!=='play') throw new Error('died on the ramp'); if(top<2.2) throw new Error('never reached the roof: '+top); __kd.god(); nextRowD=dist+40; __kd.state`, 'ramp'],
    ['start from a place', `__kd.level('patan'); ${untilPlay}; __kd.god(); if(__kd.stageNow!==TOUR.findIndex(S=>S.id==='patan')) throw new Error('started at '+__kd.stageNow); ${wait(1)}; __kd.state`, 'start-patan'],
    ['settings with volume sliders', `__kd.show('settings'); ${wait(0.8)}; __kd.state`, 'settings'],
    ['the title', `__kd.show('title'); ${wait(1)}; __kd.state`, 'title'],
    ['the Places map', `__kd.show('map'); ${wait(1)}; __kd.state`, 'map'],
    ['every quarter of every place', `__kd.start(); ${untilPlay}; __kd.god(); for(let i=0;i<TOUR.length;i++){ const id=TOUR[i].id, all=QUARTERS[id]; if(!all) continue; for(const q of all){ const leg=legOf(i); leg.qs=null; QUARTERS[id]=[q]; const got=quartersOf(leg); QUARTERS[id]=all; if(!got.length) throw new Error('no room for '+q.n); zoneOrigin=dist-leg.start-got[0].a-4; resetTrack(); clearObstacles(); nextRowD=Infinity; ${wait(0.25)}; if(quarterAt(dist).q!==q) throw new Error('not in '+q.n); if(!bays.some(b=>b.g.visible)) throw new Error('nothing hung up in '+q.n); } } __kd.state`, 'quarters'],
    ['a new way through the city each run', `const way=()=>ROUTE.slice(0,5).map(q=>TOUR[q.i].id).join(); const ways=new Set(); SAVE.tut=true; for(let i=0;i<6;i++){ __kd.start(); ways.add(way()); } if(ways.size<4) throw new Error('the same way again: '+[...ways]); if(ROUTE[0].i!==startStage) throw new Error('did not start where asked'); ${untilPlay}; __kd.state`, null],
    ['the shield takes one hit', `clearObstacles(); clearPickups(); nextRowD=Infinity; nextPowerD=Infinity; __kd.ungod(); for(const k in PW) PW[k]=0; grace=0; monkeyGap=20; chaseClose=0; P.lane=1; P.laneT=1; P.laneFromX=0; __kd.activatePower('shield'); ${wait(1)};
      spawnObs('tempo',1,dist+16); for(let i=0;i<200&&PW.shield>0;i++){ ${wait(0.05)}; } if(PW.shield>0) throw new Error('nothing hit'); if(__kd.state!=='play') throw new Error('the shield did not hold: '+__kd.state); __kd.state`, null],
    ['Chiya Rush: one touch ends the run', `clearObstacles(); ${wait(3)}; nextRowD=Infinity; grace=0; monkeyGap=20; chaseClose=0; P.lane=1; P.laneT=1; P.laneFromX=0; P.x=0; __kd.activatePower('chiya'); const before=PW.chiya; if(!(before>5.5&&before<=6.01)) throw new Error('lasts '+before);
      spawnObs('pothole',1,dist+16); for(let i=0;i<120&&__kd.state==='play';i++){ ${wait(0.05)}; } for(let i=0;i<40&&__kd.state!=='over';i++){ ${wait(0.25)}; } if(__kd.state!=='over') throw new Error('still running: '+__kd.state); __kd.state`, 'results'],
  ];
  for (const [name, code, shotName] of steps) {
    const state = await ev(`(async()=>{ ${code.replace(/([;}])\s*__kd\.state$/, "$1 return __kd.state")} })()`);
    const stats = await ev('window.__kdStats');
    if (shotName) await shot(shotName);
    LOG(`✓ ${name.padEnd(26)} state=${state}  ${stats ? `${stats.fps.toFixed(0)} fps, ${stats.calls} draw calls` : ''}`);
  }
  const final = await ev('__kd.state');
  if (final !== 'over') errors.push(`expected the results screen, got state "${final}"`);
  ok = errors.length === 0;
} catch (e) {
  errors.push('smoke test failed: ' + e.message);
} finally {
  try { ws && ws.close(); } catch {}
  chrome.kill(); server.close();
  await sleep(300); try { rmSync(profile, { recursive: true, force: true }); } catch {}
}
clearTimeout(watchdog);
if (!ok) { console.error('\n✗ ' + errors.length + ' problem(s):\n  ' + errors.join('\n  ')); process.exit(1); }
console.log('\n✓ smoke test passed: no console errors');
