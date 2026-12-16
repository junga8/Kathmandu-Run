// Shared by the look-book and perf scripts: a tiny static server for the repo and a headless Chrome on the real GPU,
// driven over the DevTools protocol. No dependencies.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

export async function serve() {
  const server = http.createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT)) throw new Error('outside root');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(body);
    } catch {
      const none = req.url.startsWith('/local/runners.json');   // git-ignored, so absent from a fresh clone: no local runners
      res.writeHead(none ? 200 : 404, none ? { 'content-type': 'application/json' } : {}); res.end(none ? '{}' : '');
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { server, port: server.address().port };
}

/** Opens headless Chrome on the real GPU (Metal on a Mac) and returns { send, ev, on, errors, close }. */
export async function launch({ debugPort = 9351, size = '430,932', software = false } = {}) {
  const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const gl = software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'];
  const chrome = spawn(CHROME, ['--headless=new', ...gl, '--mute-audio', `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${mkdtempSync(path.join(tmpdir(), 'kd-tool-'))}`, `--window-size=${size}`, 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 80 && !targets; i++) { try { targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json(); } catch { await sleep(250); } }
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = {}, errors = [], listeners = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending[d.id]) { pending[d.id](d); delete pending[d.id]; }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value ?? a.description).join(' '));
    for (const f of listeners) f(d);
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error((r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text || 'error').split('\n')[0]);
    return r.result.result?.value;
  };
  await send('Runtime.enable'); await send('Page.enable');
  return { send, ev, errors, on: (f) => listeners.push(f), close: () => { try { chrome.kill('SIGKILL'); } catch {} } };
}

/** Loads the game with ?debug (plus any extra query) and waits until the title is up. */
export async function boot(b, port, query = '') {
  await b.send('Page.navigate', { url: `http://127.0.0.1:${port}/?debug${query}` });
  for (let i = 0; i < 160 && !(await b.ev('!!(window.__kd && !document.getElementById("loading"))').catch(() => false)); i++) await sleep(250);
  if (!(await b.ev('!!window.__kd'))) throw new Error('game did not boot');
  await sleep(1200);
}

/** Hides every piece of screen text and UI, so a screenshot shows only the world. */
export const HIDE_UI = `(()=>{let s=document.getElementById('kd-hide');if(!s){s=document.createElement('style');s.id='kd-hide';document.head.appendChild(s);}
  s.textContent='body>*:not(#game):not(.fx){display:none!important}';return 1;})()`;
export const SHOW_UI = `(()=>{const s=document.getElementById('kd-hide');if(s)s.textContent='';return 1;})()`;
