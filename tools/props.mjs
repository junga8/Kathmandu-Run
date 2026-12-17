// Props that keep their own picture: small things whose look is all in their surface (rust, moss, carved iron) and would turn to mud
// as plain vertex colours. Each is photographed straight on from a few sides into one cell of the house sheet
// (tools/house-atlas.mjs paints the cells in), and gets a light shape whose faces look those pictures up. They are drawn with the
// street's own material, so they cost no extra draw call.
//
// Run:  node tools/props.mjs [--from dir] [--pics dir] [--to dir] [--sheet out.jpg] [id ...]
//   pics   where the cells' pictures go (tools/house-atlas.mjs calls this itself with a folder of its own)
//   to     where the .kdm shapes go (assets/models)
//
// recipe: file; cell: the cell's name; px: its size in the sheet; turn, crop, cull, drop: as in tools/models.mjs
//   views  side -> [x, y, w, h] in the cell, from the top left, 0-1. front (+z), back, right (+x), left, top; side = both ends
//   shape  'outline': a plate with the front view's outline; 'parts': a box round every loose piece; boxes: [x0,x1,y0,y1,z0,z1] 0-1 each;
//          or thinned to `tris` triangles; size: metres to make the box, where the crop's own will not do
//   lift   lightens the picture; relief: how much the light from the top left shows
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { launch, ROOT, sleep } from '../tests/lib/browser.mjs';
import { shrink } from './glb2kdm.mjs';

export const PROPS = {
  irondoor: { file: 'gate_of__verdant_iron_3d_model_free.glb', cell: 'pdoor', px: [256, 416], views: { front: [0, 0, 1, 1] }, shape: 'outline', rows: 22, lift: 1.25, relief: 0.35 },
  steps: { file: 'mediterranean_stone_staircase.glb', cell: 'psteps', px: [256, 256], views: { side: [0, 0, 0.66, 0.5], front: [0.66, 0, 0.34, 0.5], top: [0, 0.5, 0.66, 0.5] }, turn: [0, -90, 0], tris: 420, lift: 1.5, relief: 0.25 },
  paverpile: { file: 'stacked_interlocking_concrete_pavers.glb', cell: 'ppaver', px: [256, 128], views: { front: [0, 0, 1, 0.62], top: [0, 0.62, 0.74, 0.38], side: [0.74, 0.62, 0.26, 0.38] }, tris: 300, lift: 1.0, relief: 0.3 },
  tcan: { file: 'metal_trash_can_01.glb', cell: 'pcan', px: [256, 256], views: { front: [0, 0, 0.5, 0.5], back: [0.5, 0, 0.5, 0.5], left: [0, 0.5, 0.5, 0.5], right: [0.5, 0.5, 0.5, 0.5] }, tris: 360, lift: 1.15, relief: 0.2 },
  pallet: { file: 'wooden_pallet_free.glb', cell: 'ppallet', px: [128, 128], views: { top: [0, 0, 1, 0.76], front: [0, 0.76, 1, 0.12], side: [0, 0.88, 1, 0.12] }, shape: 'parts', lift: 1.1, relief: 0.2 },
  archbridge: { file: 'bridge.glb', own: 640, lift: 1.3 },   // big enough for a picture of its own: archbridge.jpg
  plankbridge: { file: 'bridge_over_a_river.glb', cell: 'pplank', px: [64, 256], turn: [37, -13.2, 0], drop: 'Plane', crop: [[0.405, 0.525, 0, 1, 0.255, 0.755], [0.268, 0.585, 0.56, 0.78, 0.018, 0.985]], views: { top: [0, 0, 1, 1] }, lift: 1.12, relief: 0.1, size: [0.95, 1, 9.5],   // its own deck, on a tidy copy of its posts and rails
    boxes: [[0, 1, -0.07, 0, 0, 1], ...[0, 1, 2, 3, 4, 5].map((i) => 0.012 + i * 0.1952).flatMap((z) => [[-0.5, 1.5, -0.17, -0.07, z - 0.006, z + 0.006], [-0.14, -0.06, -0.3, 1.02, z - 0.0045, z + 0.0045], [1.06, 1.14, -0.3, 1.02, z - 0.0045, z + 0.0045]]), ...[0.36, 0.68, 0.96].flatMap((y) => [[-0.17, -0.1, y, y + 0.1, 0, 1], [1.1, 1.17, y, y + 0.1, 0, 1]])] },
};

/* ------------------------------------------------------------------ in the page (with three.js and tools/glb-page.js) ---- */
async function photograph(buf, R, SS) {
  const all = await parseGLB(buf, R.tex || 2048), turn = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(R.turn || [0, 0, 0]).map((a) => a * Math.PI / 180), 'XYZ')), nt = new THREE.Matrix3().getNormalMatrix(turn), v = new THREE.Vector3();
  for (const p of all) for (let k = 0; k < p.n; k++) { v.set(p.P[k * 3], p.P[k * 3 + 1], p.P[k * 3 + 2]).applyMatrix4(turn); p.P.set([v.x, v.y, v.z], k * 3); if (p.N) { v.set(p.N[k * 3], p.N[k * 3 + 1], p.N[k * 3 + 2]).applyMatrix3(nt).normalize(); p.N.set([v.x, v.y, v.z], k * 3); } }
  let parts = all.filter((p) => !R.drop || !new RegExp(R.drop).test(p.name + '|' + p.mat));
  const sift = (test) => { const b = boundsOf(parts); for (const p of parts) { const keep = []; for (let k = 0; k < p.I.length; k += 3) { const t = [p.I[k], p.I[k + 1], p.I[k + 2]], m = [0, 1, 2].map((a) => ((p.P[t[0] * 3 + a] + p.P[t[1] * 3 + a] + p.P[t[2] * 3 + a]) / 3 - b.lo[a]) / b.s[a]); if (test(m)) keep.push(...t); } p.I = Uint32Array.from(keep); } parts = parts.filter((p) => p.I.length); };
  for (const c of R.crop ? (Array.isArray(R.crop[0]) ? R.crop : [R.crop]) : []) sift((m) => [0, 1, 2].every((a) => m[a] >= c[a * 2] && m[a] <= c[a * 2 + 1])); if (R.cull) sift((m) => !R.cull(m));
  const B = boundsOf(parts), size = B.s, hi = B.hi, lo = B.lo, n = parts.reduce((s, p) => s + p.n, 0), P = new Float32Array(n * 3), I = new Uint32Array(parts.reduce((s, p) => s + p.I.length, 0)); let vo = 0, io = 0; for (const p of parts) { P.set(p.P, vo * 3); for (const q of p.I) I[io++] = q + vo; p.o = vo; vo += p.n; }
  if (R.own) {   // keeps its own map: only the picture is made smaller and lighter
    const p = parts[0], m = p.map.mip[0], a = document.createElement('canvas'), t = document.createElement('canvas'); a.width = m.w; a.height = m.h; t.width = t.height = R.own; const d = new ImageData(m.w, m.h); for (let k = 0; k < m.w * m.h; k++) { for (let q = 0; q < 3; q++) d.data[k * 4 + q] = Math.min(255, toS(m.d[k * 3 + q]) * 255 * (R.lift || 1)); d.data[k * 4 + 3] = 255; } a.getContext('2d').putImageData(d, 0, 0); const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, R.own, R.own);
    const K = new Float32Array(p.n * 3).fill(1); shade(P, K, I, 0.55, 0.4); return { own: { P: b64(p.P), N: b64(p.N), U: b64(p.uv), C: b64(K), I: b64(I) }, pic: t.toDataURL('image/jpeg', 0.84), size }; }
  const C = new Float32Array(n * 3).fill(1); shade(P, C, I, R.ao ?? 0.5, 0.4);
  const sc = new THREE.Scene(), L = new THREE.Vector3(-0.55, 0.75, 0.6).normalize(), r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputEncoding = THREE.sRGBEncoding; r.setClearColor(0, 0); const aniso = r.capabilities.getMaxAnisotropy();
  for (const p of parts) { const g = new THREE.BufferGeometry(), K = new Float32Array(p.n * 3), rel = R.relief || 0; for (let k = 0; k < p.n; k++) { const l = p.N ? p.N[k * 3] * L.x + p.N[k * 3 + 1] * L.y + p.N[k * 3 + 2] * L.z : 0.6, m = C[(p.o + k) * 3] * (1 - rel * 0.6 + rel * Math.max(0, l)) * (R.lift || 1); for (let q = 0; q < 3; q++) K[k * 3 + q] = m ** 2.2 * p.f[q] * (p.col ? p.col[k * 3 + q] : 1); }
    g.setAttribute('position', new THREE.BufferAttribute(p.P, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); if (p.uv) g.setAttribute('uv', new THREE.BufferAttribute(p.uv, 2)); g.setIndex(new THREE.BufferAttribute(p.I, 1)); let map = null;
    if (p.map) { const m = p.map.mip[0], d = new Uint8Array(m.w * m.h * 4); for (let k = 0; k < m.w * m.h; k++) { for (let q = 0; q < 3; q++) d[k * 4 + q] = Math.round(toS(m.d[k * 3 + q]) * 255); d[k * 4 + 3] = 255; } map = new THREE.DataTexture(d, m.w, m.h, THREE.RGBAFormat); map.encoding = THREE.sRGBEncoding; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; map.magFilter = THREE.LinearFilter; map.anisotropy = aniso; map.needsUpdate = true; }
    sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, vertexColors: true, side: THREE.DoubleSide }))); }
  const c = lo.map((x, k) => x + size[k] / 2), far = Math.hypot(...size), [cw, ch] = R.px, out = document.createElement('canvas'); out.width = cw * SS; out.height = ch * SS; const X = out.getContext('2d'); X.fillStyle = '#777068'; X.fillRect(0, 0, out.width, out.height); let mask = null;
  for (const [side, [x, y, w, h]] of Object.entries(R.views)) {
    const ax = side === 'top' ? [0, 2] : side === 'front' || side === 'back' ? [0, 1] : [2, 1], cam = new THREE.OrthographicCamera(-size[ax[0]] / 2, size[ax[0]] / 2, size[ax[1]] / 2, -size[ax[1]] / 2, 0, far * 4), d = { top: [0, 1, 0], front: [0, 0, 1], back: [0, 0, -1], left: [-1, 0, 0], right: [1, 0, 0], side: [1, 0, 0] }[side];
    cam.position.set(...c.map((q, k) => q + d[k] * far)); cam.up.set(0, side === 'top' ? 0 : 1, side === 'top' ? -1 : 0); cam.lookAt(...c); const W = Math.round(w * cw * SS), H = Math.round(h * ch * SS), z = 3; r.setPixelRatio(1); r.setSize(Math.min(4096, W * z), Math.min(4096, H * z)); r.render(sc, cam);
    const t = document.createElement('canvas'); t.width = W; t.height = H; const q = t.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(r.domElement, 0, 0, W, H);
    if (R.shape === 'outline' && side === 'front') { const a = q.getImageData(0, 0, W, H).data; mask = []; for (let i = 0; i <= R.rows; i++) { const row = Math.min(H - 1, Math.max(0, Math.round((1 - i / R.rows) * (H - 1)))); let m = W, M = -1; for (let k = 0; k < W; k++) if (a[(row * W + k) * 4 + 3] > 128) { m = Math.min(m, k); M = Math.max(M, k); } mask.push([i / R.rows, m / W, (M + 1) / W]); } }
    for (let k = 0; k < 7; k++) { const u = document.createElement('canvas'); u.width = W; u.height = H; u.getContext('2d').drawImage(t, 0, 0); q.globalCompositeOperation = 'destination-over'; const e = 2 ** k * 0.75; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) q.drawImage(u, dx * e, dy * e); q.globalCompositeOperation = 'source-over'; }   // the colours run on past the outline, so that no edge shows from far away
    X.drawImage(t, Math.round(x * cw * SS), Math.round(y * ch * SS)); }
  let pieces = null; if (R.shape === 'parts') { const key = new Map(), at = new Uint32Array(n), up = []; for (let i = 0; i < n; i++) { const q = P[i * 3].toFixed(4) + P[i * 3 + 1].toFixed(4) + P[i * 3 + 2].toFixed(4); if (!key.has(q)) { key.set(q, up.length); up.push(up.length); } at[i] = key.get(q); } const root = (x) => { while (up[x] !== x) x = up[x] = up[up[x]]; return x; }; for (let i = 0; i < I.length; i += 3) { const a = root(at[I[i]]); up[root(at[I[i + 1]])] = a; up[root(at[I[i + 2]])] = a; }
    const G = new Map(); for (const i of I) { const q = root(at[i]); let b = G.get(q); if (!b) G.set(q, b = [9e9, -9e9, 9e9, -9e9, 9e9, -9e9]); for (let k = 0; k < 3; k++) { b[k * 2] = Math.min(b[k * 2], P[i * 3 + k]); b[k * 2 + 1] = Math.max(b[k * 2 + 1], P[i * 3 + k]); } } pieces = [...G.values()].map((b) => b.map((x, k) => (x - lo[k >> 1]) / size[k >> 1])); }
  r.dispose(); return { pic: out.toDataURL('image/png'), lo, size, mask, pieces, P: R.shape || R.boxes ? null : b64(P), I: R.shape || R.boxes ? null : b64(I) };
}

/* ------------------------------------------------------------------ the light shape ---- */
const back = (s, T) => { const b = Buffer.from(s, 'base64'); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
/** Triangles as flat lists of corners in 0-1 of the model's box, each with the way it faces. */
function shape(R, r) {
  const T = [], quad = (a, b, c, d, n) => { T.push([a, b, c, n], [a, c, d, n]); }, box = ([x0, x1, y0, y1, z0, z1], under) => { quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]); quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]); quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]); quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]); if (under) quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]); };
  if (R.boxes) R.boxes.forEach((b) => box(b)); else if (R.shape === 'parts') r.pieces.forEach((b) => box(b));
  else if (R.shape === 'outline') { const m = r.mask; for (let i = 0; i + 1 < m.length; i++) { const [y0, a0, b0] = m[i], [y1, a1, b1] = m[i + 1]; if (b1 < a1) continue; quad([a0, y0, 1], [b0, y0, 1], [b1, y1, 1], [a1, y1, 1], [0, 0, 1]); quad([b0, y0, 0], [a0, y0, 0], [a1, y1, 0], [b1, y1, 0], [0, 0, -1]); quad([b0, y0, 1], [b0, y0, 0], [b1, y1, 0], [b1, y1, 1], [1, 0.2, 0]); quad([a0, y0, 0], [a0, y0, 1], [a1, y1, 1], [a1, y1, 0], [-1, 0.2, 0]); } }
  else { const P = back(r.P, Float32Array), I = back(r.I, Uint32Array), S = shrink(P, new Float32Array(P.length).fill(1), I, R.tris, { small: 0.02 }), at = (i) => [0, 1, 2].map((k) => (S.P[i * 3 + k] - r.lo[k]) / r.size[k]);
    const F = [], near = new Map(), key = (p) => p.map((x) => Math.round(x * 4000)).join(); for (let i = 0; i < S.I.length; i += 3) { const t = [at(S.I[i]), at(S.I[i + 1]), at(S.I[i + 2])], w = t.map((p) => p.map((x, k) => x * r.size[k])), e = w[1].map((x, k) => x - w[0][k]), g = w[2].map((x, k) => x - w[0][k]), m = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], L = Math.hypot(...m); if (L < 1e-9) continue; F.push({ t, m, u: m.map((x) => x / L) }); for (const p of t) { const k = key(p); if (!near.has(k)) near.set(k, []); near.get(k).push(F.length - 1); } }
    for (const f of F) T.push([...f.t, f.u, f.t.map((p) => { const s = [0, 0, 0]; for (const j of near.get(key(p))) if (F[j].u[0] * f.u[0] + F[j].u[1] * f.u[1] + F[j].u[2] * f.u[2] > 0.7) for (let k = 0; k < 3; k++) s[k] += F[j].m[k]; const L = Math.hypot(...s) || 1; return s.map((x) => x / L); })]); }
  return T;
}
/** Looks every triangle up in the picture of the side it faces; returns a mesh in the model's own measures. */
function dress(R, r) {
  const V = new Map(), P = [], U = [], N = [], I = [], has = R.views, side = (n) => { const a = n.map((x) => Math.abs(x)), w = [[Math.max(0, n[1]) * 1.02 + (n[1] < -0.8 ? 0.5 : 0), 'top'], [n[2] > 0 ? a[2] : has.back ? 0 : a[2], 'front'], [n[2] < 0 && has.back ? a[2] : 0, 'back'], [n[0] > 0 ? a[0] : 0, has.right ? 'right' : 'side'], [n[0] < 0 ? a[0] : 0, has.left ? 'left' : 'side']].filter(([, s]) => has[s]); return w.sort((p, q) => q[0] - p[0])[0][1]; };
  if (R.size) { r.size = R.size; r.lo = [-R.size[0] / 2, 0, -R.size[2] / 2]; }
  for (const [a, b, c, n, ns] of shape(R, r)) { const s = side(n), [x, y, w, h] = has[s], e = 0.012; [a, b, c].forEach((p, i) => { let [u, v] = s === 'top' ? [p[0], 1 - p[2]] : s === 'front' ? [p[0], p[1]] : s === 'back' ? [1 - p[0], p[1]] : s === 'left' ? [p[2], p[1]] : [1 - p[2], p[1]]; u = Math.min(1 - e, Math.max(e, u)); v = Math.min(1 - e, Math.max(e, v)); const q = ns ? ns[i] : n, L = Math.hypot(...q) || 1, uv = [x + u * w, 1 - (y + (1 - v) * h)], k = [...p.map((z) => Math.round(z * 2000)), ...uv.map((z) => Math.round(z * 4000)), ...q.map((z) => Math.round(z / L * 60))].join(); let id = V.get(k); if (id === undefined) { V.set(k, id = P.length / 3); P.push(...p.map((z, j) => r.lo[j] + z * r.size[j])); U.push(...uv); N.push(...q.map((z) => z / L)); } I.push(id); }); }
  return { P, U, N, I };
}
export function writeKDM1(file, m, white = 255) {
  const n = m.P.length / 3, lim = (f) => [0, 1, 2].map((k) => { let x = m.P[k]; for (let i = k; i < m.P.length; i += 3) x = f(x, m.P[i]); return +x.toFixed(5); }), min = lim(Math.min), max = lim(Math.max); let h = JSON.stringify({ n, t: m.I.length / 3, min, max, uv: true }); h += ' '.repeat((4 - h.length % 4) % 4); const out = [Buffer.from('KDM1'), Buffer.alloc(4), Buffer.from(h)]; out[1].writeUInt32LE(h.length);
  const add = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); out.push(b, Buffer.alloc((4 - b.length % 4) % 4)); }; add(n > 65535 ? Uint32Array.from(m.I) : Uint16Array.from(m.I)); add(Int16Array.from(m.P, (x, i) => Math.max(-32768, Math.min(32767, Math.round((x - min[i % 3]) / ((max[i % 3] - min[i % 3]) || 1) * 65535) - 32768)))); add(Uint16Array.from(m.U, (x) => Math.round(Math.min(1, Math.max(0, x)) * 65535))); add(Int8Array.from(m.N, (x) => Math.round(x * 127))); add(m.C ? Uint8Array.from(m.C) : new Uint8Array(n * 3).fill(white)); writeFileSync(file, Buffer.concat(out));
}

const text = (v) => (typeof v === 'function' ? '(' + v.toString() + ')' : Array.isArray(v) ? '[' + v.map(text).join() + ']' : v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ':' + text(x)).join() + '}' : JSON.stringify(v));
/** Photographs the props; returns {cell: {px, file}}. */
export async function makeProps({ from = path.join(os.homedir(), 'Downloads/new models'), pics, to, ids = Object.keys(PROPS), SS = 2 } = {}) {
  const srv = http.createServer((q, r) => { const u = q.url; try { if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><body><script src="/three.js"></script><script src="/page.js"></script>'); } else if (u === '/three.js' || u === '/page.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(readFileSync(path.join(ROOT, u === '/three.js' ? 'vendor/three.min.js' : 'tools/glb-page.js'))); } else if (u.startsWith('/glb/')) { r.writeHead(200); r.end(readFileSync(path.join(from, PROPS[u.slice(5)].file))); } else { r.writeHead(404); r.end(); } } catch (e) { r.writeHead(500); r.end(String(e)); } });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const b = await launch({ debugPort: 9800 + Math.floor(Math.random() * 90), size: '900,600' }), tmp = mkdtempSync(path.join(os.tmpdir(), 'kd-props-')), done = {}; mkdirSync(pics, { recursive: true });
  try { await b.send('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/` }); await sleep(900);
    for (const id of ids) { const R = PROPS[id], r = await b.ev(`(async()=>{const r=await fetch('/glb/${id}'); if(!r.ok) throw new Error('no ${R.file}'); return (${photograph.toString()})(await r.arrayBuffer(),${text(R)},${SS})})()`), f = path.join(pics, R.own ? id + '.jpg' : R.cell + '.png'); writeFileSync(f, Buffer.from(r.pic.split(',')[1], 'base64')); if (!R.own) done[R.cell] = { px: R.px, file: f };
      if (to) { const m = R.own ? { P: back(r.own.P, Float32Array), N: back(r.own.N, Float32Array), U: back(r.own.U, Float32Array), C: back(r.own.C, Float32Array).map((x) => x * 255), I: back(r.own.I, Uint32Array) } : dress(R, r); if (R.own) copyFileSync(f, path.join(to, id + '.jpg')); writeKDM1(path.join(tmp, id + '.kdm'), m); console.log(id.padEnd(12), m.I.length / 3, 'triangles', m.P.length / 3, 'corners  ', r.size.map((x) => +x.toFixed(2)).join(' x ')); } }
  } finally { b.close(); srv.close(); }
  if (to) console.log(execFileSync('python3', [path.join(ROOT, 'tools/kdm2.py'), tmp, to]).toString().trim()); rmSync(tmp, { recursive: true, force: true }); return done;
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname.replace(/%20/g, ' ')) {
  const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
  const from = opt('--from'), pics = opt('--pics', mkdtempSync(path.join(os.tmpdir(), 'kd-props-'))), to = opt('--to', path.join(ROOT, 'assets/models')); await makeProps({ from, pics, to, ids: args.length ? args : undefined }); process.exit(0);
}
