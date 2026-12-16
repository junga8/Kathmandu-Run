// Slims a .kdm model to about the given number of triangles, keeping its shape, colours, texture and skeleton.
// Usage: node tools/slim.mjs <in.kdm> <out-dir> <triangles> [more: in triangles in triangles ...]   then pack: python3 tools/kdm2.py <out-dir> assets/models
//
// Edge collapse with quadric error metrics (Garland & Heckbert): the edge whose loss changes the surface least goes first.
// A vertex is only ever moved onto a neighbour, never to a new place, so every vertex that stays keeps its own stored
// position, normal, colour, texture point and bone weights: nothing is re-quantised. Writes KDM1; kdm2.py packs it.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

/** Reads KDM1 or KDM2 into the raw stored integers. */
function read(file) {
  const b = readFileSync(file), magic = b.readUInt32LE(0), hl = b.readUInt32LE(4), h = JSON.parse(b.subarray(8, 8 + hl).toString());
  const n = h.n, t = h.t; let o = 8 + hl; const al = () => { o = (o + 3) & ~3; };
  const idx = new Uint32Array(t * 3); let q, uv = null, nq, cq, sk = null;
  if (magic === 0x324d444b) {
    for (let k = 0, hw = 0; k < t * 3; k++) { let c = 0, sh = 0, x; do { x = b[o++]; c += (x & 127) * 2 ** sh; sh += 7; } while (x & 128); idx[k] = hw - c; if (c === 0) hw++; }
    al();
    const u16 = (comp) => { const out = new Uint16Array(n * comp); for (let k = 0; k < comp; k++) { let a = 0; for (let i = 0; i < n; i++) { a = (a + b.readUInt16LE(o)) & 65535; o += 2; out[i * comp + k] = a; } } al(); return out; };
    const u8 = (comp) => { const out = new Uint8Array(n * comp); for (let k = 0; k < comp; k++) { let a = 0; for (let i = 0; i < n; i++) { a = (a + b[o++]) & 255; out[i * comp + k] = a; } } al(); return out; };
    q = new Int16Array(u16(3).buffer); if (h.uv) uv = u16(2); nq = new Int8Array(u8(3).buffer); cq = u8(3);
  } else if (magic === 0x314d444b) {
    const big = n > 65535; for (let i = 0; i < t * 3; i++) { idx[i] = big ? b.readUInt32LE(o) : b.readUInt16LE(o); o += big ? 4 : 2; } al();
    q = new Int16Array(n * 3); for (let i = 0; i < n * 3; i++) { q[i] = b.readInt16LE(o); o += 2; } al();
    if (h.uv) { uv = new Uint16Array(n * 2); for (let i = 0; i < n * 2; i++) { uv[i] = b.readUInt16LE(o); o += 2; } al(); }
    nq = new Int8Array(n * 3); for (let i = 0; i < n * 3; i++) nq[i] = b.readInt8(o++); al();
    cq = new Uint8Array(b.subarray(o, o + n * 3)); o += n * 3; al();
  } else throw new Error(file + ' is not a .kdm model');
  if (h.sk) { sk = [b.subarray(o, o + n * 4), b.subarray(o + n * 4, o + n * 8), b.subarray(o + n * 8, o + n * 9)].map((x) => new Uint8Array(x)); }
  return { h, n, t, idx, q, uv, nq, cq, sk };
}

function write(file, m, tris) {   // tris: flat list of kept vertex numbers
  const map = new Map(), order = []; const idx = tris.map((v) => { if (!map.has(v)) { map.set(v, order.length); order.push(v); } return map.get(v); });
  const n = order.length, t = idx.length / 3, h = { ...m.h, n, t }; delete h.ib;
  let hj = Buffer.from(JSON.stringify(h)); while (hj.length % 4) hj = Buffer.concat([hj, Buffer.from(' ')]);
  const parts = [Buffer.from('KDM1'), Buffer.alloc(4), hj]; parts[1].writeUInt32LE(hj.length);
  let len = 8 + hj.length; const push = (buf) => { parts.push(buf); len += buf.length; const pad = (4 - len % 4) % 4; if (pad) { parts.push(Buffer.alloc(pad)); len += pad; } };
  const take = (src, comp, T) => { const out = new T(n * comp); order.forEach((v, i) => { for (let k = 0; k < comp; k++) out[i * comp + k] = src[v * comp + k]; }); return Buffer.from(out.buffer); };
  push(Buffer.from((n > 65535 ? Uint32Array : Uint16Array).from(idx).buffer)); push(take(m.q, 3, Int16Array)); if (m.uv) push(take(m.uv, 2, Uint16Array));
  push(take(m.nq, 3, Int8Array)); push(take(m.cq, 3, Uint8Array)); if (m.sk) { for (const [i, c] of [[0, 4], [1, 4], [2, 1]]) { const b = take(m.sk[i], c, Uint8Array); parts.push(b); len += b.length; } }
  writeFileSync(file, Buffer.concat(parts)); return { n, t };
}

function slim(m, target) {
  const { h, n, idx, q, uv, nq, cq } = m, ext = h.max.map((x, i) => x - h.min[i]), size = Math.hypot(...ext);
  const P = new Float64Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = (q[i] + 32768) / 65535 * ext[i % 3] / size;   // sized so the whole model is 1 across
  // corners that share a place are one point of the surface, whatever their texture or normal
  const byPlace = new Map(), W = new Uint32Array(n); let nw = 0;
  for (let i = 0; i < n; i++) { const k = q[i * 3] + '|' + q[i * 3 + 1] + '|' + q[i * 3 + 2]; if (!byPlace.has(k)) byPlace.set(k, nw++); W[i] = byPlace.get(k); }
  const wp = new Float64Array(nw * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) wp[W[i] * 3 + k] = P[i * 3 + k];
  let T = []; for (let i = 0; i < idx.length; i += 3) { const a = W[idx[i]], b = W[idx[i + 1]], c = W[idx[i + 2]]; if (a !== b && b !== c && a !== c) T.push({ w: [a, b, c], v: [idx[i], idx[i + 1], idx[i + 2]], on: true }); }
  const of = Array.from({ length: nw }, () => new Set()); T.forEach((t, i) => t.w.forEach((w) => of[w].add(i)));
  const sub = (a, b) => [wp[a * 3] - wp[b * 3], wp[a * 3 + 1] - wp[b * 3 + 1], wp[a * 3 + 2] - wp[b * 3 + 2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.sqrt(dot(a, a));
  const normal = (w) => cross(sub(w[1], w[0]), sub(w[2], w[0]));
  const Q = Array.from({ length: nw }, () => new Float64Array(10));
  const plane = (w, nrm, at, weight) => { const d = -(nrm[0] * wp[at * 3] + nrm[1] * wp[at * 3 + 1] + nrm[2] * wp[at * 3 + 2]), [a, b, c] = nrm, x = Q[w], s = weight;
    x[0] += s * a * a; x[1] += s * a * b; x[2] += s * a * c; x[3] += s * a * d; x[4] += s * b * b; x[5] += s * b * c; x[6] += s * b * d; x[7] += s * c * c; x[8] += s * c * d; x[9] += s * d * d; };
  const edges = new Map(), ek = (a, b) => (a < b ? a * nw + b : b * nw + a);
  for (const t of T) { const N = normal(t.w), L = len(N); if (L < 1e-14) continue; const u = N.map((x) => x / L); for (const w of t.w) plane(w, u, w, L / 2);
    for (let k = 0; k < 3; k++) { const a = t.w[k], b = t.w[(k + 1) % 3], key = ek(a, b); if (!edges.has(key)) edges.set(key, []); edges.get(key).push([t, k, u]); } }
  for (const [, list] of edges) {   // an open edge, or a seam in the texture, holds its line
    const [t, k, u] = list[0], a = t.w[k], b = t.w[(k + 1) % 3]; let hold = list.length === 1;
    if (!hold && m.h.tex && uv) { const t2 = list[1][0], v1 = t.v[k], v2 = t2.v[t2.w.indexOf(a)]; hold = Math.abs(uv[v1 * 2] - uv[v2 * 2]) + Math.abs(uv[v1 * 2 + 1] - uv[v2 * 2 + 1]) > 400; }
    if (!hold) continue; const e = sub(b, a), nn = cross(e, u), L = len(nn); if (L < 1e-14) continue; const p = nn.map((x) => x / L), s = dot(e, e) * 4; plane(a, p, a, s); plane(b, p, a, s);
  }
  const err = (A, B, w) => { const x = wp[w * 3], y = wp[w * 3 + 1], z = wp[w * 3 + 2], s = (i) => A[i] + B[i];
    return s(0) * x * x + 2 * s(1) * x * y + 2 * s(2) * x * z + 2 * s(3) * x + s(4) * y * y + 2 * s(5) * y * z + 2 * s(6) * y + s(7) * z * z + 2 * s(8) * z + s(9); };
  const colour = new Float64Array(nw * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) colour[W[i] * 3 + k] = cq[i * 3 + k] / 255;
  const region = m.sk ? new Uint8Array(nw) : null; if (region) for (let i = 0; i < n; i++) region[W[i]] = m.sk[2][i];
  const stamp = new Uint32Array(nw), heap = [];
  const up = (x) => { let i = heap.push(x) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].c <= heap[i].c) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let s = i; const a = 2 * i + 1, b = a + 1; if (a < heap.length && heap[a].c < heap[s].c) s = a; if (b < heap.length && heap[b].c < heap[s].c) s = b; if (s === i) break; [heap[s], heap[i]] = [heap[i], heap[s]]; i = s; } } return r; };
  const offer = (a, b) => { const e = sub(a, b), L2 = dot(e, e), dc = Math.abs(colour[a * 3] - colour[b * 3]) + Math.abs(colour[a * 3 + 1] - colour[b * 3 + 1]) + Math.abs(colour[a * 3 + 2] - colour[b * 3 + 2]);
    const side = L2 * L2 * 0.002 + L2 * (dc * dc * 0.02 + (region && region[a] !== region[b] ? 0.05 : 0));   // short edges first on flat ground; painted lines and clothing borders stay sharp
    const ab = err(Q[a], Q[b], b), ba = err(Q[a], Q[b], a); up(ab <= ba ? { c: Math.max(0, ab) + side, a, b, sa: stamp[a], sb: stamp[b] } : { c: Math.max(0, ba) + side, a: b, b: a, sa: stamp[b], sb: stamp[a] }); };
  for (const key of edges.keys()) offer(Math.floor(key / nw), key % nw);
  let left = T.length;
  while (left > target && heap.length) {
    const { a, b, sa, sb } = pop(); if (stamp[a] !== sa || stamp[b] !== sb || !of[a].size) continue;   // a goes, b stays
    let ok = true; const near = new Map();
    for (const i of of[a]) { const t = T[i]; if (t.w.includes(b)) { near.set(t.v[t.w.indexOf(a)], t.v[t.w.indexOf(b)]); continue; }
      const before = normal(t.w), after = normal(t.w.map((w) => (w === a ? b : w))), la = len(after), lb = len(before); if (la < 1e-13 || dot(before, after) < 0.25 * la * lb) { ok = false; break; } }
    if (!ok || !near.size) continue;
    const choices = new Set(); for (const i of of[b]) choices.add(T[i].v[T[i].w.indexOf(b)]);
    const match = (v) => { if (near.has(v)) return near.get(v); let best = null, bd = Infinity;   // the corner of b that looks most like this one
      for (const c of choices) { let d = 0; for (let k = 0; k < 3; k++) d += ((nq[v * 3 + k] - nq[c * 3 + k]) / 127) ** 2 + 2 * ((cq[v * 3 + k] - cq[c * 3 + k]) / 255) ** 2; if (uv && m.h.tex) for (let k = 0; k < 2; k++) d += 60 * ((uv[v * 2 + k] - uv[c * 2 + k]) / 65535) ** 2; if (d < bd) { bd = d; best = c; } } return best; };
    for (const i of [...of[a]]) { const t = T[i];
      if (t.w.includes(b)) { t.on = false; left--; for (const w of t.w) of[w].delete(i); }
      else { const k = t.w.indexOf(a); t.v[k] = match(t.v[k]); t.w[k] = b; of[b].add(i); } }
    of[a].clear(); for (let k = 0; k < 10; k++) Q[b][k] += Q[a][k]; stamp[a]++; stamp[b]++;
    const ring = new Set(); for (const i of of[b]) for (const w of T[i].w) if (w !== b) ring.add(w); for (const w of ring) offer(w, b);
  }
  return T.filter((t) => t.on).flatMap((t) => t.v);
}

const [, , ...args] = process.argv;
if (args.length < 3) { console.log('usage: node tools/slim.mjs <in.kdm> <out-dir> <triangles> [<in.kdm> <triangles> ...]'); process.exit(1); }
const out = args[1]; mkdirSync(out, { recursive: true });
const jobs = [[args[0], +args[2]]]; for (let i = 3; i + 1 < args.length; i += 2) jobs.push([args[i], +args[i + 1]]);
for (const [file, target] of jobs) {
  const m = read(file), tris = slim(m, target), r = write(path.join(out, path.basename(file)), m, tris);
  console.log(`${path.basename(file).padEnd(18)} ${String(m.t).padStart(6)} -> ${String(r.t).padStart(6)} triangles, ${String(m.n).padStart(6)} -> ${String(r.n).padStart(6)} vertices`);
}
