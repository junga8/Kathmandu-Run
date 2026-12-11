// End-to-end smoke test: serves the game, opens it in headless Chrome (software WebGL), plays through
// every zone, set piece, festival and power-up, and fails on any console error or uncaught exception.
// Usage: npm run smoke            (set CHROME=/path/to/chrome to override the browser)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LOG = (m) => process.stdout.write(m + '\n');
// watchdog: never hang, whatever happens to the browser
const watchdog = setTimeout(() => { LOG('✗ smoke test timed out after 150 s'); try { chrome.kill('SIGKILL'); } catch {} process.exit(2); }, 150000);

// --- tiny static server
const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT)) throw new Error('outside root');
    const body = await readFile(file);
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
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result.result?.value; };
  LOG('· browser connected'); await send('Runtime.enable'); await send('Log.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/?debug` });
  for (let i = 0; i < 80 && !(await ev('!!(window.__kd && !document.getElementById("loading"))')); i++) await sleep(250);
  if (!(await ev('!!window.__kd'))) throw new Error('game did not boot');
  LOG('· game booted');
  const wait = (s) => `await new Promise(r=>setTimeout(r,${s * 1000}))`;
  const steps = [
    ['start a run', `__kd.skipTut(); __kd.start(); ${wait(3.5)}; __kd.god(); __kd.state`],
    ['every power-up', `for(const t of ['shield','chiya','magnet','multi','kite','mask','dalbhat','marigold']) __kd.activatePower(t); ${wait(2)}; __kd.state`],
    ['every set piece', `for(const t of ['rush','police','dog','rain','andolan','jam']){ __kd.startEvent(t); ${wait(2.5)}; } __kd.state`],
    ['every festival', `for(const t of ['dashain','tihar','holi','indra']){ __kd.fest(t); ${wait(2)}; } __kd.state`],
    ['every zone', `for(let z=0;z<9;z++){ __kd.zone(z); ${wait(1.5)}; } __kd.state`],
    ['lose a life, then the run', `__kd.ungod(); __kd.activatePower('dalbhat'); __kd.die('crash'); ${wait(0.5)}; __kd.PW.dalbhat=0; while(__kd.lives>0) __kd.die('crash'); __kd.die('crash'); ${wait(2.5)}; __kd.state`],
  ];
  for (const [name, code] of steps) {
    const state = await ev(`(async()=>{ ${code.replace(/;\s*__kd\.state$/, "; return __kd.state")} })()`);
    const stats = await ev('window.__kdStats');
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
