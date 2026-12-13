// Phone performance check: Chrome's phone profile (390×844 at 3×, 4× slower CPU) on the real GPU. Loads the game,
// records the longest start-up task, then runs 12 s in each of three busy places and reports frame rate, 1% low,
// the worst frame, draw calls and triangles. Fails (exit 1) when the budget in docs/briefs/graphics-refactor.md breaks.
// Usage: node tests/perf.mjs            (PLACES=start,boudha to choose places)
import { serve, launch, boot, sleep } from './lib/browser.mjs';

const BUDGET = { fps: 50, low1: 30, calls: 300, tris: 450000, longTask: 300 };
const PLACES = (process.env.PLACES || 'swayambhu,boudha,thamel').split(',');
const watchdog = setTimeout(() => { console.log('✗ timed out'); process.exit(2); }, 600000);
const { server, port } = await serve();
const b = await launch({ debugPort: 9353, size: '390,844' });
let fail = false;
try {
  await b.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await b.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__lt=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt=Math.max(window.__lt,e.duration);}).observe({type:'longtask',buffered:true});}catch{}
    window.__ft=[];(function f(t){if(window.__rec&&window.__lastT)window.__ft.push(t-window.__lastT);window.__lastT=t;requestAnimationFrame(f);})(0);` });
  await boot(b, port);
  const longTask = Math.round(await b.ev('window.__lt'));
  await b.ev('__kd.skipTut(); __kd.start(); new Promise(r=>setTimeout(r,5000))'); await b.ev('__kd.god()');
  const rows = [];
  for (const id of PLACES) {
    await b.ev(`__kd.stage(TOUR.findIndex(s=>s.id==='${id}')); __kd.god(); new Promise(r=>setTimeout(r,3000))`);
    await b.ev('window.__ft=[];window.__rec=1;window.__mc=0;window.__mt=0;window.__iv=setInterval(()=>{__kd.god();const s=__kdStats;if(s){__mc=Math.max(__mc,s.calls);__mt=Math.max(__mt,s.tris);}},500);1');
    await sleep(12000);
    const r = await b.ev('window.__rec=0;clearInterval(__iv);({ft:__ft.slice(),calls:__mc,tris:__mt,state:__kd.state})');
    const ft = r.ft.filter((x) => x > 0).sort((a, b) => a - b), avg = ft.reduce((a, b) => a + b, 0) / ft.length;
    const row = { place: id, fps: Math.round(1000 / avg), low1: Math.round(1000 / ft[Math.floor(ft.length * 0.99)]), worstMs: Math.round(ft[ft.length - 1]), calls: r.calls, tris: r.tris, state: r.state };
    rows.push(row);
    const bad = [row.fps < BUDGET.fps && 'fps', row.low1 < BUDGET.low1 && '1% low', row.calls > BUDGET.calls && 'draw calls', row.tris > BUDGET.tris && 'triangles'].filter(Boolean);
    if (bad.length) fail = true;
    console.log(`${bad.length ? '✗' : '✓'} ${id.padEnd(10)} ${row.fps} fps · 1% low ${row.low1} · worst ${row.worstMs} ms · ${row.calls} draw calls · ${Math.round(row.tris / 1000)}k tris${bad.length ? '  over budget: ' + bad.join(', ') : ''}`);
  }
  const ltBad = longTask > BUDGET.longTask; if (ltBad) fail = true;
  console.log(`${ltBad ? '✗' : '✓'} longest start-up task ${longTask} ms (budget ${BUDGET.longTask})`);
  if (b.errors.length) { fail = true; console.log('✗ console errors:', b.errors.slice(0, 3).join(' | ')); }
  console.log(JSON.stringify({ longTask, rows }));
} finally { b.close(); server.close(); clearTimeout(watchdog); process.exit(fail ? 1 : 0); }
