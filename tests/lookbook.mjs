// The look-book: a screenshot of every place on the tour (with no screen text, so you have to recognise it) and of
// every obstacle 30 m ahead in the middle lane (can you read it at running distance?), plus frame rate, draw calls
// and triangles for each. Run it before and after every look change and compare.
// Usage: node tests/lookbook.mjs [label]      → docs/lookbook/<label>/   (images stay local; README.md is the record)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { serve, launch, boot, sleep, ROOT, HIDE_UI, SHOW_UI } from './lib/browser.mjs';

const label = process.argv[2] || new Date().toISOString().slice(0, 10);
const OUT = path.join(ROOT, 'docs', 'lookbook', label); mkdirSync(OUT, { recursive: true });
const watchdog = setTimeout(() => { console.log('✗ timed out'); process.exit(2); }, 900000);
const { server, port } = await serve();
const b = await launch({ debugPort: 9352, size: '430,932' });
const shot = async (name) => { const r = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 72 }); writeFileSync(path.join(OUT, name + '.jpg'), Buffer.from(r.result.data, 'base64')); };
const stats = () => b.ev('window.__kdStats?{fps:Math.round(__kdStats.fps),calls:__kdStats.calls,tris:Math.round(__kdStats.tris/1000)}:null');
const rows = [];
try {
  await boot(b, port, process.env.Q || '');
  await b.ev('__kd.skipTut(); __kd.start(); new Promise(r=>setTimeout(r,4000))'); await b.ev('__kd.god()');
  const stages = await b.ev('TOUR.map(s=>s.id)');
  for (let i = 0; i < stages.length; i++) {
    await b.ev(`__kd.stage(${i}); clearObstacles(); __kd.god(); new Promise(r=>setTimeout(r,5000))`);
    await b.ev(HIDE_UI); await sleep(250); const s = await stats(); await shot(`place-${String(i).padStart(2, '0')}-${stages[i]}`); await b.ev(SHOW_UI);
    rows.push(['place', stages[i], s]); console.log('·', stages[i], JSON.stringify(s));
  }
  // every obstacle 30 m ahead in the middle lane, the world frozen (a long hit-stop: it keeps drawing but nothing moves)
  await b.ev(`__kd.stage(0); clearObstacles(); new Promise(r=>setTimeout(r,4000))`);
  await b.ev('hitStop(1e6); 1'); await sleep(300);
  const types = await b.ev(`Object.keys(OBS).filter(t=>!OBS[t].decor)`);
  for (const t of types) {
    await b.ev(`clearObstacles(); spawnObs('${t}',1,dist+30+OBS['${t}'].len/2); 1`); await b.ev(HIDE_UI); await sleep(450);
    await shot(`obstacle-${t}`); await b.ev(SHOW_UI); rows.push(['obstacle', t, null]);
  }
  console.log('· obstacles:', types.length);
} finally {
  const md = ['# Look-book: ' + label, '', 'Made by `node tests/lookbook.mjs`. 430×932 window, real GPU, `?debug`, all screen text hidden.', '',
    '| Shot | fps | draw calls | triangles |', '| --- | --- | --- | --- |',
    ...rows.filter((r) => r[0] === 'place').map(([, id, s]) => `| ${id} | ${s?.fps ?? ''} | ${s?.calls ?? ''} | ${s ? s.tris + 'k' : ''} |`), '',
    `Obstacles photographed at 30 m: ${rows.filter((r) => r[0] === 'obstacle').map((r) => r[1]).join(', ')}.`, '',
    b.errors.length ? 'Console errors:\n\n' + b.errors.map((e) => '- ' + e.split('\n')[0]).join('\n') : 'No console errors.', ''];
  writeFileSync(path.join(OUT, 'README.md'), md.join('\n'));
  console.log(b.errors.length ? '✗ errors: ' + b.errors.length : '✓ look-book written to ' + path.relative(ROOT, OUT));
  b.close(); server.close(); clearTimeout(watchdog); process.exit(b.errors.length ? 1 : 0);
}
