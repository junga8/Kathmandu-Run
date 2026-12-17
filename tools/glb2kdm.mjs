// Turns a downloaded .glb into one of the game's .kdm models: node tools/glb2kdm.mjs [--from dir] [--sheet out.jpg] <id> [id ...]
//
// What to keep, how to turn and paint it and how many triangles to leave is in tools/models.mjs, one recipe per id.
// The picture work (textures to corner colours, soft shade, dropping what no runner can see) happens in headless Chrome
// (tools/glb-page.js); the shrinking happens here; tools/kdm2.py packs the result into assets/models.
import { readFileSync, writeFileSync, mkdirSync, rmSync, statSync } from 'node:fs';
import http from 'node:http'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
import { launch, ROOT, sleep } from '../tests/lib/browser.mjs';
import RECIPES from './models.mjs';

/** Shrinks a coloured mesh to about `target` triangles. Edge collapse with quadrics in six dimensions, place and colour
 *  (Garland & Heckbert 1998): a painted line costs as much to lose as a corner. A point may have several colours (one per
 *  painted side); each keeps its own quadric. Points only ever move onto a neighbour. */
export function shrink(P, C, I, target, { lambda = 0.07, small = 0.012 } = {}) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const q of I) for (let k = 0; k < 3; k++) { const x = P[q * 3 + k]; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; }
  const S = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), places = new Map(), wp = [], X = [], W = [], of = new Int32Array(P.length / 3).fill(-1), ws = [];   // X: place positions; W: wedge colours; wp: wedge -> place
  for (const q of I) { if (of[q] >= 0) continue; const x = [0, 1, 2].map((k) => (P[q * 3 + k] - lo[k]) / S), key = x.map((v) => Math.round(v * 60000)).join(); let p = places.get(key); if (p === undefined) { places.set(key, p = X.length / 3); X.push(...x); ws.push([]); }
    let w = ws[p].find((u) => Math.abs(W[u * 3] - C[q * 3]) + Math.abs(W[u * 3 + 1] - C[q * 3 + 1]) + Math.abs(W[u * 3 + 2] - C[q * 3 + 2]) < 0.07); if (w === undefined) { w = wp.length; wp.push(p); W.push(C[q * 3], C[q * 3 + 1], C[q * 3 + 2]); ws[p].push(w); } of[q] = w; }
  const np = ws.length, nw = wp.length; let T = [], seen = new Set(); for (let i = 0; i < I.length; i += 3) { const t = [of[I[i]], of[I[i + 1]], of[I[i + 2]]], [a, b, c] = t.map((w) => wp[w]); if (a === b || b === c || a === c) continue; const m = Math.min(a, b, c), r = a === m ? [a, b, c] : b === m ? [b, c, a] : [c, a, b], key = r.join(); if (seen.has(key)) continue; seen.add(key); T.push(t); } seen = null;
  { // loose crumbs (screws, leaves of the scan) smaller than `small` of the whole are not worth their triangles
    const up = new Int32Array(np).map((_, i) => i), root = (x) => { while (up[x] !== x) x = up[x] = up[up[x]]; return x; }; for (const t of T) { const a = root(wp[t[0]]); up[root(wp[t[1]])] = a; up[root(wp[t[2]])] = a; }
    const bb = new Map(); for (const t of T) for (const w of t) { const p = wp[w], r = root(p); let b = bb.get(r); if (!b) bb.set(r, b = [9, 9, 9, -9, -9, -9]); for (let k = 0; k < 3; k++) { const x = X[p * 3 + k]; if (x < b[k]) b[k] = x; if (x > b[k + 3]) b[k + 3] = x; } }
    T = T.filter((t) => { const b = bb.get(root(wp[t[0]])); return Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) >= small; }); }
  const on = new Uint8Array(T.length).fill(1), tri = Array.from({ length: np }, () => []); T.forEach((t, i) => t.forEach((w) => tri[wp[w]].push(i)));
  const Q = new Float64Array(nw * 28), V = new Float64Array(nw * 6); for (let w = 0; w < nw; w++) for (let k = 0; k < 3; k++) { V[w * 6 + k] = X[wp[w] * 3 + k]; V[w * 6 + 3 + k] = W[w * 3 + k] * lambda; }
  const addQ = (w, A, b, c, s) => { let o = w * 28; for (let i = 0; i < 6; i++) for (let j = i; j < 6; j++) Q[o++] += A[i * 6 + j] * s; for (let i = 0; i < 6; i++) Q[o++] += b[i] * s; Q[o] += c * s; };
  const E = (w, x, y, z, r, g, b) => { const v = [x, y, z, r, g, b]; let o = w * 28, s = 0; for (let i = 0; i < 6; i++) { s += Q[o++] * v[i] * v[i]; for (let j = i + 1; j < 6; j++) s += 2 * Q[o++] * v[i] * v[j]; } for (let i = 0; i < 6; i++) s += 2 * Q[o++] * v[i]; return s + Q[o]; };
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }, sub = (a, b) => a.map((x, i) => x - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pt = (p) => [X[p * 3], X[p * 3 + 1], X[p * 3 + 2]];
  const edges = new Map(), ek = (a, b) => (a < b ? a * np + b : b * np + a);
  for (let i = 0; i < T.length; i++) { const t = T[i], v = t.map((w) => Array.from(V.subarray(w * 6, w * 6 + 6))), n = cross(sub(v[1], v[0]).slice(0, 3), sub(v[2], v[0]).slice(0, 3)), L = Math.hypot(...n); if (L > 1e-15) {
      let e1 = sub(v[1], v[0]); const l1 = Math.sqrt(dot(e1, e1)); e1 = e1.map((x) => x / l1); let e2 = sub(v[2], v[0]); const d = dot(e1, e2); e2 = e2.map((x, k) => x - d * e1[k]); const l2 = Math.sqrt(dot(e2, e2)); if (l2 > 1e-12) { e2 = e2.map((x) => x / l2);
        const A = new Float64Array(36), p = v[0], pe1 = dot(p, e1), pe2 = dot(p, e2), b = new Float64Array(6); for (let a = 0; a < 6; a++) { for (let c = 0; c < 6; c++) A[a * 6 + c] = (a === c ? 1 : 0) - e1[a] * e1[c] - e2[a] * e2[c]; b[a] = pe1 * e1[a] + pe2 * e2[a] - p[a]; } const c = dot(p, p) - pe1 * pe1 - pe2 * pe2; for (const w of t) addQ(w, A, b, c, L / 2); } }
    for (let k = 0; k < 3; k++) { const u = t[k], w = t[(k + 1) % 3], first = wp[u] < wp[w], key = ek(wp[u], wp[w]), side = [first ? u : w, first ? w : u, L > 1e-15 ? n.map((x) => x / L) : null], e = edges.get(key); if (e) e.push(side); else edges.set(key, [side]); } }
  const gap = (u, w) => Math.hypot(W[u * 3] - W[w * 3], W[u * 3 + 1] - W[w * 3 + 1], W[u * 3 + 2] - W[w * 3 + 2]);
  for (const [key, sides] of edges) {   // an open edge holds its line, and so does one between two colours (a window in a wall): the flat paint on either side says nothing about where it runs
    let hold = 1.5; if (sides.length > 1) { const g = Math.max(...sides.map((s) => Math.max(gap(s[0], sides[0][0]), gap(s[1], sides[0][1])))); if (g < 0.09) continue; hold = Math.min(1.5, g * 4); }
    const a = pt(Math.floor(key / np)), e = sub(pt(key % np), a); for (const [wa, wb, n] of sides) { if (!n) continue; const m = cross(e, n), L = Math.hypot(...m); if (L < 1e-14) continue; const u = m.map((x) => x / L), d = -dot(u, a), A = new Float64Array(36), bb = new Float64Array(6); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) A[i * 6 + j] = u[i] * u[j]; bb[i] = d * u[i]; } const s = dot(e, e) * hold; addQ(wa, A, bb, d * d, s); addQ(wb, A, bb, d * d, s); } }
  const stamp = new Uint32Array(np), heap = [], push = (x) => { let i = heap.push(x) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].c <= heap[i].c) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let s = i; const a = 2 * i + 1, b = a + 1; if (a < heap.length && heap[a].c < heap[s].c) s = a; if (b < heap.length && heap[b].c < heap[s].c) s = b; if (s === i) break; [heap[s], heap[i]] = [heap[i], heap[s]]; i = s; } } return r; };
  const wedgeMap = (a, b) => { const m = new Map(); for (const i of tri[a]) { if (!on[i]) continue; const t = T[i]; let wa = -1, wb = -1; for (const w of t) { if (wp[w] === a) wa = w; else if (wp[w] === b) wb = w; } if (wb >= 0 && !m.has(wa)) m.set(wa, wb); }
    for (const i of tri[a]) { if (!on[i]) continue; for (const w of T[i]) if (wp[w] === a && !m.has(w)) { let best = -1, bd = Infinity; for (const u of ws[b]) { const d = (V[u * 6 + 3] - V[w * 6 + 3]) ** 2 + (V[u * 6 + 4] - V[w * 6 + 4]) ** 2 + (V[u * 6 + 5] - V[w * 6 + 5]) ** 2; if (d < bd) { bd = d; best = u; } } m.set(w, best); } } return m; };
  const cost = (a, b) => { let s = 0; const x = X[b * 3], y = X[b * 3 + 1], z = X[b * 3 + 2]; for (const [wa, wb] of wedgeMap(a, b)) { if (wb < 0) return Infinity; const o = wb * 6; s += Math.max(0, E(wa, x, y, z, V[o + 3], V[o + 4], V[o + 5])); } for (const w of ws[b]) { const o = w * 6; s += Math.max(0, E(w, x, y, z, V[o + 3], V[o + 4], V[o + 5])); } const l2 = (X[a * 3] - x) ** 2 + (X[a * 3 + 1] - y) ** 2 + (X[a * 3 + 2] - z) ** 2; return s + l2 * l2 * 1e-4; };
  const offer = (a, b) => { const ab = cost(a, b), ba = cost(b, a); if (ab <= ba) { if (ab < Infinity) push({ c: ab, a, b, sa: stamp[a], sb: stamp[b] }); } else push({ c: ba, a: b, b: a, sa: stamp[b], sb: stamp[a] }); };
  for (const key of edges.keys()) offer(Math.floor(key / np), key % np);
  let left = T.length, worst = 0; const nrm = (t, a, b) => { const p = t.map((w) => pt(wp[w] === a ? b : wp[w])); return cross(sub(p[1], p[0]), sub(p[2], p[0])); };
  while (left > target && heap.length) {
    const { c, a, b, sa, sb } = pop(); if (stamp[a] !== sa || stamp[b] !== sb) continue; tri[a] = tri[a].filter((i) => on[i]); if (!tri[a].length) continue;
    let ok = true, shared = 0; for (const i of tri[a]) { const t = T[i]; if (t.some((w) => wp[w] === b)) { shared++; continue; } const n0 = nrm(t, -1), n1 = nrm(t, a, b), l0 = Math.hypot(...n0), l1 = Math.hypot(...n1); if (l1 < 1e-13 || dot(n0, n1) < 0.2 * l0 * l1) { ok = false; break; } const p = t.map((w) => pt(wp[w] === a ? b : wp[w])), e = Math.max(...[0, 1, 2].map((k) => Math.hypot(...sub(p[k], p[(k + 1) % 3])))); if (l1 / (e * e) < 0.02 && l1 / (e * e) < 0.5 * l0 / Math.max(1e-12, ...[0, 1, 2].map((k) => { const q = t.map((w) => pt(wp[w])); return dot(sub(q[k], q[(k + 1) % 3]), sub(q[k], q[(k + 1) % 3])); }))) { ok = false; break; } }
    if (!ok || !shared) continue; worst = Math.max(worst, c);
    const m = wedgeMap(a, b); for (const i of tri[a]) { const t = T[i]; if (t.some((w) => wp[w] === b)) { on[i] = 0; left--; } else { T[i] = t.map((w) => (wp[w] === a ? m.get(w) : w)); tri[b].push(i); } }
    for (const [wa, wb] of m) for (let k = 0; k < 28; k++) Q[wb * 28 + k] += Q[wa * 28 + k]; tri[a] = []; ws[a] = []; tri[b] = tri[b].filter((i) => on[i]);
    { const s = new Map(); for (const i of tri[b]) { const p = T[i].map((w) => wp[w]), k = [...p].sort((x, y) => x - y).join(), o = s.get(k); if (o === undefined) s.set(k, i); else if (on[o]) { const q = T[o].map((w) => wp[w]), same = p[(p.indexOf(q[0]) + 1) % 3] === q[1]; on[i] = 0; left--; if (!same) { on[o] = 0; left--; s.delete(k); } } } tri[b] = tri[b].filter((i) => on[i]); }   // two faces folded onto each other are nothing
    stamp[a]++; stamp[b]++; const ring = new Set(); for (const i of tri[b]) for (const w of T[i]) if (wp[w] !== b) ring.add(wp[w]); for (const p of ring) offer(p, b);
  }
  const out = { P: [], C: [], I: [] }; T.forEach((t, i) => { if (on[i]) for (const w of t) { const p = wp[w]; out.I.push(out.P.length / 3); out.P.push(X[p * 3] * S + lo[0], X[p * 3 + 1] * S + lo[1], X[p * 3 + 2] * S + lo[2]); out.C.push(W[w * 3], W[w * 3 + 1], W[w * 3 + 2]); } }); return out;
}

/** One smooth closed skin over a scan that is all crumbs (a shoe with its laces): rays from a line through its middle, and where
 *  each leaves the scan for good. wrap: {n: along, m: round, y: how high the line runs (0-1), q: which of the points a ray meets counts,
 *  coat(c, x, y, z, up): paint on the new skin, 0-1 in the box; up: 0 straight above the line, 1 straight below it} */
export function wrap(P, C, I, { n = 34, m = 30, y = 0.3, q = 0.93, end = 0.2, coat } = {}) {
  const used = [...new Set(I)], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of used) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i * 3 + k]); hi[k] = Math.max(hi[k], P[i * 3 + k]); }
  const L = hi[2] - lo[2], Y = lo[1] + (hi[1] - lo[1]) * y, za = lo[2] + L * end, zb = hi[2] - L * end, S = 40, mid = Array.from({ length: S + 1 }, () => [1e9, -1e9]); for (const i of used) { const s = Math.round((P[i * 3 + 2] - lo[2]) / L * S), x = P[i * 3]; mid[s][0] = Math.min(mid[s][0], x); mid[s][1] = Math.max(mid[s][1], x); }
  const raw = mid.map((a) => (a[0] + a[1]) / 2), cx = (z) => { const s = Math.max(0, Math.min(S, (z - lo[2]) / L * S)); let a = 0, w = 0; for (let k = -5; k <= 5; k++) { const j = Math.round(s) + k; if (raw[j] !== undefined && mid[j][1] > mid[j][0]) { a += raw[j]; w++; } } return a / w; }, A = cx(za), B = cx(zb);
  const turns = (zb - za) / L, cap = (1 - turns) / 2 * 1.5, tot = turns + cap * 2, bins = Array.from({ length: (n + 1) * m }, () => []);   // along: the heel's fan, the straight part, the toe's fan
  const at = (u, t) => { const s = u * tot; if (s < cap) { const f = s / cap * Math.PI / 2; return { o: [A, Y, za], d: [Math.sin(f) * Math.sin(t), -Math.sin(f) * Math.cos(t), -Math.cos(f)] }; } if (s > tot - cap) { const f = (tot - s) / cap * Math.PI / 2; return { o: [B, Y, zb], d: [Math.sin(f) * Math.sin(t), -Math.sin(f) * Math.cos(t), Math.cos(f)] }; } const z = za + (s - cap) / turns * (zb - za); return { o: [cx(z), Y, z], d: [Math.sin(t), -Math.cos(t), 0] }; };
  for (const i of used) { const z = P[i * 3 + 2], y1 = P[i * 3 + 1] - Y; let u, x, r; if (z < za || z > zb) { const h = z < za; x = P[i * 3] - (h ? A : B); r = Math.hypot(x, y1, z - (h ? za : zb)); const f = Math.atan2(Math.hypot(x, y1), Math.abs(z - (h ? za : zb))) / (Math.PI / 2) * cap / tot; u = h ? f : 1 - f; } else { x = P[i * 3] - cx(z); r = Math.hypot(x, y1); u = (cap + (z - za) / (zb - za) * turns) / tot; }
    const t = (Math.atan2(x, -y1) / (Math.PI * 2) + 1) % 1, a = Math.round(u * n), b = Math.round(t * m) % m; bins[a * m + b].push([r, i]); }
  for (const e of [0, n]) { const all = []; for (let b = 0; b < m; b++) all.push(...bins[e * m + b]); for (let b = 0; b < m; b++) bins[e * m + b] = all; }
  let R = bins.map((b) => { if (b.length < 3) return null; b.sort((p, s) => p[0] - s[0]); return b[Math.floor((b.length - 1) * q)][0]; }); const K = bins.map((b, j) => { if (R[j] === null) return null; const c = [0, 0, 0], top = b.filter((p) => p[0] >= R[j] * 0.93); for (const p of top) for (let k = 0; k < 3; k++) c[k] += C[p[1] * 3 + k]; return c.map((x) => x / top.length); });
  const nb = (j) => { const a = Math.floor(j / m), b = j % m, o = []; for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) if ((x || z) && a + x >= 0 && a + x <= n) o.push((a + x) * m + (b + z + m) % m); return o; };
  for (let it = 0; it < 60 && R.some((x) => x === null); it++) { const R2 = [...R]; R.forEach((x, j) => { if (x !== null) return; const g = nb(j).filter((i) => R[i] !== null); if (g.length < 2) return; R2[j] = g.reduce((s, i) => s + R[i], 0) / g.length; K[j] = [0, 1, 2].map((k) => g.reduce((s, i) => s + K[i][k], 0) / g.length); }); R = R2; }
  R = R.map((x, j) => { const g = [x, ...nb(j).map((i) => R[i])].sort((a, b) => a - b), md = g[g.length >> 1]; return Math.abs(x - md) > md * 0.14 ? md : x; }); R = R.map((x, j) => { const g = nb(j); return x * 0.7 + 0.3 * g.reduce((s, i) => s + R[i], 0) / g.length; });
  const oP = [], oC = [], oI = []; for (let a = 0; a <= n; a++) for (let b = 0; b < m; b++) { const j = a * m + b, { o, d } = at(a / n, b / m * Math.PI * 2); let p = o.map((x, k) => x + d[k] * R[j]); p[1] = Math.max(p[1], lo[1] + (hi[1] - lo[1]) * 0.004); oP.push(...p); oC.push(...(coat ? coat(K[j], ...p.map((x, k) => (x - lo[k]) / (hi[k] - lo[k])), 1 - Math.abs(b / m * 2 - 1)).map((x) => Math.max(0, Math.min(1, x))) : K[j])); }
  for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) { const p = a * m + b, s = a * m + (b + 1) % m, r = p + m, v = s + m; oI.push(p, r, s, s, r, v); } return { P: Float32Array.from(oP), C: Float32Array.from(oC), I: Uint32Array.from(oI) };
}

/** Corner normals: faces that meet at less than `crease` degrees share a smooth one; then equal corners become one vertex. */
export function finish({ P, C, I }, crease = 42) {
  const n = I.length / 3, F = [], at = new Map(), cs = Math.cos(crease * Math.PI / 180), key = (i) => P[i * 3].toPrecision(7) + ',' + P[i * 3 + 1].toPrecision(7) + ',' + P[i * 3 + 2].toPrecision(7);
  for (let i = 0; i < n; i++) { const [a, b, c] = [I[i * 3], I[i * 3 + 1], I[i * 3 + 2]].map((q) => [P[q * 3], P[q * 3 + 1], P[q * 3 + 2]]), e = b.map((x, k) => x - a[k]), g = c.map((x, k) => x - a[k]), m = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], L = Math.hypot(...m) || 1; F.push({ m, u: m.map((x) => x / L) }); for (let k = 0; k < 3; k++) { const q = key(I[i * 3 + k]); if (!at.has(q)) at.set(q, []); at.get(q).push(i); } }
  const V = new Map(), oP = [], oN = [], oC = [], oI = []; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const q = I[i * 3 + k], s = [0, 0, 0]; for (const j of at.get(key(q))) if (F[j].u[0] * F[i].u[0] + F[j].u[1] * F[i].u[1] + F[j].u[2] * F[i].u[2] >= cs) for (let a = 0; a < 3; a++) s[a] += F[j].m[a];
    const L = Math.hypot(...s) || 1, N = s.map((x) => Math.round(x / L * 127)), c = [0, 1, 2].map((a) => Math.max(0, Math.min(255, Math.round(C[q * 3 + a] * 255)))), vk = key(q) + '|' + N.join() + '|' + c.map((x) => x >> 2).join(); let v = V.get(vk); if (v === undefined) { V.set(vk, v = oP.length / 3); oP.push(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]); oN.push(...N); oC.push(...c); } oI.push(v); }
  return { P: Float32Array.from(oP), N: Int8Array.from(oN), C: Uint8Array.from(oC), I: oI };
}

function writeKDM1(file, m) {
  const n = m.P.length / 3, t = m.I.length / 3, min = [0, 1, 2].map((k) => { let x = Infinity; for (let i = k; i < m.P.length; i += 3) x = Math.min(x, m.P[i]); return +x.toFixed(5); }), max = [0, 1, 2].map((k) => { let x = -Infinity; for (let i = k; i < m.P.length; i += 3) x = Math.max(x, m.P[i]); return +x.toFixed(5); });
  const q = new Int16Array(n * 3); for (let i = 0; i < n * 3; i++) { const k = i % 3; q[i] = Math.max(-32768, Math.min(32767, Math.round((m.P[i] - min[k]) / ((max[k] - min[k]) || 1) * 65535) - 32768)); }
  let hj = JSON.stringify({ n, t, min, max }); while (hj.length % 4) hj += ' '; const out = [Buffer.from('KDM1'), Buffer.alloc(4), Buffer.from(hj)]; out[1].writeUInt32LE(hj.length); const put = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); out.push(b, Buffer.alloc((4 - b.length % 4) % 4)); };
  put(n > 65535 ? Uint32Array.from(m.I) : Uint16Array.from(m.I)); put(q); put(m.N); put(m.C); writeFileSync(file, Buffer.concat(out));
}

const text = (v) => (typeof v === 'function' ? '(' + v.toString() + ')' : Array.isArray(v) ? '[' + v.map(text).join() + ']' : v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ':' + text(x)).join() + '}' : JSON.stringify(v));
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'), back = (s, T) => { const b = Buffer.from(s, 'base64'); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname.replace(/%20/g, ' ')) {
  const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
  const from = opt('--from', path.join(os.homedir(), 'Downloads')), sheet = opt('--sheet', ''), to = opt('--to', path.join(ROOT, 'assets/models')), ids = args.length ? args : Object.keys(RECIPES), tmp = path.join(os.tmpdir(), 'glb2kdm-' + process.pid); mkdirSync(tmp, { recursive: true });
  const srv = http.createServer((q, r) => { const u = q.url; try { if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><body><script src="/three.js"></script><script src="/page.js"></script>'); } else if (u === '/three.js' || u === '/page.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(readFileSync(path.join(ROOT, u === '/three.js' ? 'vendor/three.min.js' : 'tools/glb-page.js'))); } else if (u.startsWith('/glb/')) { r.writeHead(200); r.end(readFileSync(path.join(from, RECIPES[u.slice(5)].file))); } else { r.writeHead(404); r.end(); } } catch (e) { r.writeHead(500); r.end(String(e)); } });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const b = await launch({ debugPort: 9900 + Math.floor(Math.random() * 90), size: '900,600' }), shots = [];
  try {
    await b.send('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/` }); await sleep(900);
    for (const id of ids) {
      const R = RECIPES[id]; if (!R) { console.log(id, 'has no recipe in tools/models.mjs'); continue; } const t0 = Date.now();
      const m = await b.ev(`(async()=>{const r=await fetch('/glb/${id}'); if(!r.ok) throw new Error('no ${R.file}'); const m=await bake(await r.arrayBuffer(),${text(R)}); return {P:b64(m.P),C:b64(m.C),I:b64(m.I),full:m.full,info:m.info}})()`);
      const P = back(m.P, Float32Array), C = back(m.C, Float32Array), I = back(m.I, Uint32Array), w = R.wrap ? wrap(P, C, I, R.wrap) : { P, C, I }, s = shrink(w.P, w.C, w.I, R.tris || 3000, R), f = finish(s, R.crease); writeKDM1(path.join(tmp, id + '.kdm'), f);
      console.log(`${id.padEnd(12)} ${String(m.full).padStart(7)} with detail, ${String(I.length / 3).padStart(7)} in sight, ${String(f.I.length / 3).padStart(6)} kept, ${String(f.P.length / 3).padStart(6)} corners, ${((Date.now() - t0) / 1000).toFixed(1)} s`); if (process.env.PARTS) console.log(JSON.stringify(m.info));
      if (sheet) { const u = await b.ev(`(()=>portrait({P:unb64('${b64(f.P)}',Float32Array),N:unb64('${b64(Float32Array.from(f.N, (x) => x / 127))}',Float32Array),C:unb64('${b64(Float32Array.from(f.C, (x) => x / 255))}',Float32Array),I:unb64('${b64(Uint32Array.from(f.I))}',Uint32Array)},{yaws:${process.env.YAWS || text(R.yaws || [-35, 35])},H:${process.env.H || 420},pitch:${process.env.PITCH || 10},label:'${id}  ${f.I.length / 3} triangles'}))()`); const o = path.join(tmp, id + '.jpg'); writeFileSync(o, Buffer.from(u.split(',')[1], 'base64')); shots.push(o); }
    }
  } finally { b.close(); srv.close(); }
  if (shots.length) console.log(execFileSync('python3', ['-c', `
import sys; from PIL import Image
o,c,*f=sys.argv[1:]; c=int(c); a=[Image.open(x) for x in f]; w=max(i.width for i in a); h=max(i.height for i in a); r=(len(a)+c-1)//c; s=Image.new('RGB',(w*c+4*(c-1),h*r+4*(r-1)),(20,20,20))
for n,i in enumerate(a): s.paste(i,((n%c)*(w+4),(n//c)*(h+4)))
s.save(o,quality=88); print(o,s.size)`, sheet, String(Math.min(+(process.env.COLS || 2), shots.length)), ...shots]).toString().trim());
  console.log(execFileSync('python3', [path.join(ROOT, 'tools/kdm2.py'), tmp, to]).toString().trim()); rmSync(tmp, { recursive: true, force: true }); process.exit(0);
}
