// Readability at running distance: every obstacle 30 m ahead in the middle lane, in a phone-sized window, measured as
// how much of the picture it changes. The same frozen frame is drawn with the obstacle (and its contact shadow) and
// without; "px" is how many pixels change visibly (luma step > 24 of 255), "strong" how many change a lot (> 64), and
// "contrast" the mean luma step over the changed pixels, each averaged over 4 builds. Small px and low contrast = hard to read at speed.
// Usage: node tests/readability.mjs [type,type…]   (prints a table; Q env adds query params, e.g. Q='&tone=old'; TOD=0.8 for night)
import { serve, launch, boot, sleep } from './lib/browser.mjs';

const only = process.argv[2] ? process.argv[2].split(',') : null;
const watchdog = setTimeout(() => { console.log('✗ timed out'); process.exit(2); }, 600000);
const { server, port } = await serve();
const b = await launch({ debugPort: 9353, size: '390,844' });
const GRAB = `window.__grab=()=>{renderer.render(scene,camera);const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,a=new Uint8Array(w*h*4);
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);const L=new Uint8Array(w*h);for(let i=0;i<w*h;i++)L[i]=(a[i*4]*77+a[i*4+1]*150+a[i*4+2]*29)>>8;return L;};
  window.__measure=(t,n)=>{let px=0,strong=0,sum=0;for(let k=0;k<n;k++){clearObstacles();spawnObs(t,1,dist+30+OBS[t].len/2);updateShadows();const A=__grab();clearObstacles();updateShadows();const B=__grab();
    for(let i=0;i<A.length;i++){const d=Math.abs(A[i]-B[i]);if(d>24){px++;sum+=d;if(d>64)strong++;}}}
    return {t,px:Math.round(px/n),strong:Math.round(strong/n),contrast:px?Math.round(sum/px):0};}; 1`;
try {
  await boot(b, port, process.env.Q || '');
  await b.ev('__kd.skipTut(); __kd.start(); new Promise(r=>setTimeout(r,4000))'); await b.ev('__kd.god()');
  const tod = process.env.TOD ? `setInterval(()=>{todT=${+process.env.TOD}},30);` : '';   // TOD=0.8: measure at night
  await b.ev(`__kd.stage(0); clearObstacles(); ${tod} new Promise(r=>setTimeout(r,4000))`);
  await b.ev('hitStop(1e6); 1'); await sleep(300); await b.ev(GRAB);
  const types = only || await b.ev(`Object.keys(OBS).filter(t=>!OBS[t].decor)`);
  const rows = [];
  for (const t of types) rows.push(await b.ev(`__measure('${t}',${+(process.env.N||4)})`));   // 4 builds each (N=…): colours and layouts are random
  rows.sort((x, y) => x.px - y.px);
  console.log('type'.padEnd(10), 'px'.padStart(6), 'strong'.padStart(7), 'contrast'.padStart(9));
  for (const r of rows) console.log(r.t.padEnd(10), String(r.px).padStart(6), String(r.strong).padStart(7), String(r.contrast).padStart(9));
  console.log(JSON.stringify(rows));
} finally {
  if (b.errors.length) console.log('✗ console errors:', b.errors.length, b.errors[0]);
  b.close(); server.close(); clearTimeout(watchdog); process.exit(b.errors.length ? 1 : 0);
}
