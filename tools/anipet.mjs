// Turns an animated, skinned .glb (an animal with its own moves) into one of the game's models plus its motion:
//   assets/models/<id>.kdm  (fewer triangles, the picture's colours at the corners, every bone of the file)
//   assets/moves/<id>.json  (each named stretch of its animation, fps frames a second, every bone's own turn: see below)
// Usage: node tools/anipet.mjs in.glb id [tris=3000] [height=0.6] [fps=30] name=from:to[@animation] ...   (seconds: run=0:1.33 stand=2:5 graze=0:3.6@idle2)
//        node tools/anipet.mjs in.glb look [from=s] [to=s] [step=s]   (how high the hips and each paw are over time: to find a stride in a long take)
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'; import { load, mul, sample } from './glb.mjs'; import { shrink, finish } from './glb2kdm.mjs';
const [, , file, id, ...opt] = process.argv, num = (k, d) => { const o = opt.find((x) => x.startsWith(k + '=')); return o ? +o.slice(k.length + 1) : d; };
const g = load(file, 1024, true), j = g.j, parts = g.parts.filter((p) => p.J), skin = j.skins[0], JN = skin.joints, names = JN.map((i) => j.nodes[i].name || 'j' + i);
// ---- the motion: every node's place at a moment, from the file's own tracks
const bin = readFileSync(file), bo = 28 + bin.readUInt32LE(12); let tracks = new Map(), T = 0;
const acc = (i) => { const a = j.accessors[i], c = { SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type], r = []; const v = j.bufferViews[a.bufferView], b = bin, st = v.byteStride || c * 4, off = bo + (v.byteOffset || 0) + (a.byteOffset || 0); for (let k = 0; k < a.count; k++) { const e = []; for (let q = 0; q < c; q++) e.push(b.readFloatLE(off + k * st + q * 4)); r.push(e); } return r; };
const useAnim = (k) => { const A = j.animations.find((a, i) => String(i) === String(k) || a.name === k || (a.name || '').endsWith('|' + k)); if (!A) throw new Error('no animation ' + k + ': ' + j.animations.map((a) => a.name).join(', '));   // by number or name
  tracks = new Map(); T = 0; for (const c of A.channels) { const s = A.samplers[c.sampler], t = acc(s.input).map((x) => x[0]); T = Math.max(T, t[t.length - 1]); tracks.set(c.target.node + c.target.path, { t, v: acc(s.output) }); } };
useAnim(0);
const at = (tr, t, quat) => { let i = 0; while (i < tr.t.length - 2 && tr.t[i + 1] < t) i++; const k = Math.min(1, Math.max(0, (t - tr.t[i]) / ((tr.t[i + 1] - tr.t[i]) || 1))), a = tr.v[i]; let c = tr.v[i + 1] || a; if (quat && a.reduce((s, x, q) => s + x * c[q], 0) < 0) c = c.map((x) => -x); const r = a.map((x, q) => x + (c[q] - x) * k); if (!quat) return r; const l = Math.hypot(...r); return r.map((x) => x / l); };
const trs = (X, Y, Z, w, p, s) => [(1 - 2 * (Y * Y + Z * Z)) * s[0], 2 * (X * Y + Z * w) * s[0], 2 * (X * Z - Y * w) * s[0], 0, 2 * (X * Y - Z * w) * s[1], (1 - 2 * (X * X + Z * Z)) * s[1], 2 * (Y * Z + X * w) * s[1], 0, 2 * (X * Z + Y * w) * s[2], 2 * (Y * Z - X * w) * s[2], (1 - 2 * (X * X + Y * Y)) * s[2], 0, p[0], p[1], p[2], 1];
const scene = (t) => { const W = []; const walk = (i, m) => { const x = j.nodes[i], q = t == null ? null : tracks.get(i + 'rotation'), p = t == null ? null : tracks.get(i + 'translation'), sc = t == null ? null : tracks.get(i + 'scale'); let l; if (x.matrix && !q && !p && !sc) l = x.matrix; else { const [X, Y, Z, w] = q ? at(q, t, true) : x.rotation || [0, 0, 0, 1]; l = trs(X, Y, Z, w, p ? at(p, t) : x.translation || [0, 0, 0], sc ? at(sc, t) : x.scale || [1, 1, 1]); } W[i] = mul(m, l); for (const c of x.children || []) walk(c, W[i]); }; for (const r of j.scenes[0].nodes) walk(r, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); return W; };
// the skin's points are in its own space ("bind space"), which may differ from the scene's by a turn and a scale: X takes bind space to
// the scene, found from a joint at rest (its place in the scene times its inverse bind matrix); every moment is brought back by X undone
const invM = (m) => { const [a, b, c, , d, e, f, , g2, h, i, , x, y, z] = m, A = e * i - f * h, B = -(d * i - f * g2), C = d * h - e * g2, det = a * A + b * B + c * C, r = [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, 0, B / det, (a * i - c * g2) / det, -(a * f - c * d) / det, 0, C / det, -(a * h - b * g2) / det, (a * e - b * d) / det, 0, 0, 0, 0, 1]; r[12] = -(r[0] * x + r[4] * y + r[8] * z); r[13] = -(r[1] * x + r[5] * y + r[9] * z); r[14] = -(r[2] * x + r[6] * y + r[10] * z); return r; };
const IB = acc(skin.inverseBindMatrices), W0 = scene(null), X = mul(W0[skin.joints[1]], IB[1]), Xi = invM(X), worlds = (t) => scene(t).map((m) => m && mul(Xi, m));
const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], inv = (q) => [-q[0], -q[1], -q[2], q[3]];
const rotOf = (m) => { const c = [0, 4, 8].map((k) => { const v = [m[k], m[k + 1], m[k + 2]], l = Math.hypot(...v); return v.map((x) => x / l); }), [[a, d, e], [f, h, i], [k, l, p]] = c, s0 = a + h + p; let q;
  if (s0 > 0) { const s = Math.sqrt(s0 + 1) * 2; q = [(i - l) / s, (k - e) / s, (d - f) / s, s / 4]; } else if (a > h && a > p) { const s = Math.sqrt(1 + a - h - p) * 2; q = [s / 4, (f + d) / s, (k + e) / s, (i - l) / s]; }
  else if (h > p) { const s = Math.sqrt(1 + h - a - p) * 2; q = [(f + d) / s, s / 4, (l + i) / s, (k - e) / s]; } else { const s = Math.sqrt(1 + p - a - h) * 2; q = [(k + e) / s, (l + i) / s, s / 4, (d - f) / s]; } const n = Math.hypot(...q); return q.map((x) => x / n); };
// ---- game space: facing -z, standing on y=0, `height` tall; rest from the skin (the file's first frame may already be moving)
const R = g.W, ys = parts.flatMap((o) => [...o.P].filter((_, i) => i % 3 === 1)), lo = Math.min(...ys), hi = Math.max(...ys), K = num('height', 0.6) / (hi - lo), put = (p) => [-p[0] * K, (p[1] - lo) * K, -p[2] * K];
const flip = (q) => [-q[0], q[1], -q[2], q[3]], posOf = (W, k) => put(W[JN[k]].slice(12, 15)), restQ = JN.map((n) => rotOf(R[n])), D = (W, k) => flip(qm(rotOf(W[JN[k]]), inv(restQ[k])));
if (id === 'look') {   // where the hips are and how high each paw is, every quarter second
  const P = names.findIndex((n) => /Pelvis/i.test(n)), paws = ['L-Hand', 'R-Hand', 'L-Foot', 'R-Foot'].map((s) => names.findIndex((n) => n.includes(s)));
  for (let t = num("from", 0); t <= num("to", T) + 1e-6; t += num("step", 0.25)) { const W = worlds(t), h = posOf(W, P); console.log(t.toFixed(2), 'hips', h.map((x) => x.toFixed(2)).join(' '), ' paws', paws.map((k) => posOf(W, k)[1].toFixed(3)).join(' ')); }
  process.exit(0);
}
if (id === 'legs') {   // the run as a gait for a body on four stiff legs (the street dogs, 08b-street.js): per frame, each leg's angle from
  // straight down (hip or shoulder to paw, + forward) and its length against its longest, the back's tip (+ front up) and the hips' bob
  // (a fraction of their height). Legs in the game's order: front left, front right, hind left, hind right.
  const F = num('frames', 10), find = (re) => { const k = names.findIndex((n) => re.test(n)); if (k < 0) throw new Error('no joint ' + re); return k; }, deg = (x) => +x.toFixed(3);
  const LEGS = [[/L_UpperArm/, /L_Finger0/], [/R_UpperArm/, /R_Finger0/], [/L_Thigh/, /L_Foot/], [/R_Thigh/, /R_Foot/]].map(([a, b]) => [find(a), find(b)]), hip = find(/Pelvis/), chest = find(/Spine2/);
  // (in the scene's own space: down is where the paws are on the whole, forward is from the hips to the head; the file's other spaces may lie on their side)
  const Fs = Array.from({ length: F }, (_, i) => scene((i / F) * T)), P = (W, k) => W[JN[k]].slice(12, 15), sub = (a, b) => a.map((x, q) => x - b[q]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (v) => v.map((x) => x / Math.hypot(...v));
  const head = find(/Head/), up = unit(Fs.reduce((s, W) => LEGS.reduce((t, [a, b]) => sub(t, sub(P(W, b), P(W, a))), s), [0, 0, 0])), f0 = Fs.reduce((s, W) => s.map((x, q) => x + sub(P(W, head), P(W, hip))[q]), [0, 0, 0]), fwd = unit(sub(f0, up.map((x) => x * dot(f0, up))));
  const d = (W, a, b) => { const v = sub(P(W, b), P(W, a)); return [dot(v, fwd), dot(v, up)]; };   // [forward, up]
  const len = LEGS.map(([a, b]) => Math.max(...Fs.map((W) => Math.hypot(...d(W, a, b))))), tip = Fs.map((W) => { const v = d(W, hip, chest); return Math.atan2(v[1], v[0]); }), t0 = tip.reduce((x, y) => x + y) / F;
  const low = Math.min(...Fs.flatMap((W) => LEGS.map(([, b]) => dot(P(W, b), up)))), hy = Fs.map((W) => dot(P(W, hip), up) - low), h0 = hy.reduce((x, y) => x + y) / F;
  console.log(JSON.stringify({ n: F, T: +T.toFixed(3), legs: Fs.map((W) => LEGS.map(([a, b], q) => { const v = d(W, a, b); return [deg(Math.atan2(v[0], -v[1])), deg(Math.hypot(...v) / len[q])]; })), tip: tip.map((x) => deg(x - t0)), bob: hy.map((y) => deg((y - h0) / h0)) }));
  process.exit(0);
}
// ---- the bones: every joint of the skin, its parent the nearest joint above it, placed where it is at rest
const parent = JN.map((n) => { let p = g.par[n]; while (p >= 0 && !JN.includes(p)) p = g.par[p]; return p >= 0 ? JN.indexOf(p) : -1; });
const short = names.map((n) => n.replace(/^Bip\d+-/, '').replace(/_\d+$/, ''));
const piv = JN.map((_, k) => posOf(R, k)), sk = JN.map((_, k) => ({ n: short[k], p: parent[k], t: piv[k].map((x, q) => +(x - (parent[k] >= 0 ? piv[parent[k]][q] : 0)).toFixed(5)), q: [0, 0, 0, 1] }));
// ---- the skin: thinned, coloured from the picture, each new corner weighted like the nearest old one
// (every skinned part of the file, one after another: a body and its eyes, say)
const NP = parts.reduce((t, o) => t + o.n, 0), P = new Float32Array(NP * 3), C = new Float32Array(NP * 3), I = [], OJ = new Uint16Array(NP * 4), OW = new Float32Array(NP * 4); let base = 0;
for (const o of parts) { for (let i = 0; i < o.n; i++) { P.set(put(o.P.slice(i * 3, i * 3 + 3)), (base + i) * 3); C.set(sample(o, o.uv ? o.uv[i * 2] : null, o.uv ? o.uv[i * 2 + 1] : null).slice(0, 3).map((x) => Math.min(1, x / 255)), (base + i) * 3); for (let q = 0; q < 4; q++) { OJ[(base + i) * 4 + q] = o.J[i * 4 + q]; OW[(base + i) * 4 + q] = o.Wt[i * 4 + q]; } }
  for (const x of o.I) I.push(x + base); base += o.n; }
const M = finish(shrink(P, C, Uint32Array.from(I), num('tris', 3000)), 60), n = M.P.length / 3, SI = new Uint8Array(n * 4), SW = new Uint8Array(n * 4);
for (let i = 0; i < n; i++) { let best = 0, bd = 9; for (let k = 0; k < NP; k++) { const d = (P[k * 3] - M.P[i * 3]) ** 2 + (P[k * 3 + 1] - M.P[i * 3 + 1]) ** 2 + (P[k * 3 + 2] - M.P[i * 3 + 2]) ** 2; if (d < bd) { bd = d; best = k; } }
  const w = new Float64Array(JN.length); for (let q = 0; q < 4; q++) w[OJ[best * 4 + q]] += OW[best * 4 + q]; const top = [...w].map((x, b) => [x, b]).sort((a, b) => b[0] - a[0]).slice(0, 4), sum = top.reduce((a, x) => a + x[0], 0) || 1, q = top.map((x) => Math.round(x[0] / sum * 255)); q[0] += 255 - q.reduce((a, b) => a + b); SI.set(top.map((x) => x[1]), i * 4); SW.set(q, i * 4); }
const min = [0, 1, 2].map((k) => Math.min(...M.P.filter((_, i) => i % 3 === k))), max = [0, 1, 2].map((k) => Math.max(...M.P.filter((_, i) => i % 3 === k))), Q = Int16Array.from(M.P, (x, i) => Math.round((x - min[i % 3]) / (max[i % 3] - min[i % 3]) * 65535) - 32768);
let h = JSON.stringify({ n, t: M.I.length / 3, min, max, uv: false, sk }); h += ' '.repeat((4 - h.length % 4) % 4); const out = [Buffer.from('KDM1'), Buffer.alloc(4), Buffer.from(h)]; out[1].writeUInt32LE(h.length);
const add = (a, pad = true) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); out.push(b); if (pad) out.push(Buffer.alloc((4 - b.length % 4) % 4)); }; add(Uint16Array.from(M.I)); add(Q); add(M.N); add(M.C); add(SI); add(SW); add(new Uint8Array(n), false);
const kdm = new URL(`../assets/models/${id}.kdm`, import.meta.url); writeFileSync(kdm, Buffer.concat(out));
// ---- the motions: each named stretch (run=0:1.33 stand=2:5, in seconds) as every bone's own turn per frame (its parent's turn undone,
// since at rest no bone is turned), packed like tools/runclip.mjs packs a dance (q16, unpacked by unpackClip in 08a-moves.js); a bone
// that also moves (the hips bobbing) gets its place per frame too (p, metres from its parent, in the parent's turned frame)
const fps = num('fps', 30), rot = (q, v) => { const [x, y, z, w] = q, t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]]; };
const used = JN.map(() => false); for (let i = 0; i < SI.length; i++) if (SW[i]) for (let k = SI[i]; k >= 0 && !used[k]; k = parent[k]) used[k] = true;   // bones that carry skin, and those above them: the rest (tips, IK helpers) are left out of the motion
const keep = JN.map((_, k) => k).filter((k) => used[k]);
const clips = {}, spans = opt.filter((x) => /^[a-z0-9]+=[\d.]+:[\d.]+(@.+)?$/i.test(x) && !/^(tris|height|fps)=/.test(x));
for (const sp of spans) {
  const [name, r0] = sp.split('='), [r, anim = 0] = r0.split('@'); useAnim(anim); const [a, b] = r.split(':').map(Number), F = Math.max(2, Math.round((b - a) * fps)), Fs = Array.from({ length: F }, (_, i) => worlds(a + (i / F) * (b - a)));
  const Dw = Fs.map((W) => JN.map((_, k) => D(W, k))), loc = Dw.map((d) => d.map((q, k) => (parent[k] >= 0 ? qm(inv(d[parent[k]]), q) : q)));
  const buf = Buffer.alloc(F * keep.length * 8); let last = []; loc.forEach((fr, f) => keep.forEach((k, i) => { let q = fr[k]; if (last[k] && q.reduce((s, x, c) => s + x * last[k][c], 0) < 0) q = q.map((x) => -x); last[k] = q; q.forEach((x, c) => buf.writeInt16LE(Math.round(x * 32767), ((f * keep.length + i) * 4 + c) * 2)); }));
  const p = {}; keep.forEach((k) => { const tr = Fs.map((W, f) => (parent[k] < 0 ? posOf(W, k) : rot(inv(Dw[f][parent[k]]), posOf(W, k).map((x, q) => x - posOf(W, parent[k])[q]))));   // (a top joint may rest at the floor yet move with the hips)
    if (Math.max(...tr.map((v) => Math.hypot(...v.map((x, q) => x - sk[k].t[q])))) > 0.003) p[short[k]] = tr.map((v) => v.map((x) => +x.toFixed(4))); });
  const still = JN.map((_, k) => Math.max(...loc.map((fr) => 2 * Math.acos(Math.min(1, Math.abs(fr[k].reduce((s, x, c) => s + x * loc[0][k][c], 0))))))).map((x, k) => [short[k], +(x * 57.3).toFixed(0)]).filter((x) => x[1] > 2);
  clips[name] = { n: F, T: +(b - a).toFixed(4), b: keep.map((k) => short[k]), q16: buf.toString('base64'), p }; console.error(name, F, 'frames; bones that move (degrees):', still.map((x) => x.join(' ')).join(', '), '; moving places:', Object.keys(p).join(' ') || 'none');
}
mkdirSync(new URL('../assets/moves/', import.meta.url), { recursive: true }); const clip = JSON.stringify(clips); writeFileSync(new URL(`../assets/moves/${id}.json`, import.meta.url), clip);
console.log(`${id}.kdm`, n, 'points', M.I.length / 3, 'triangles', Math.round(Buffer.concat(out).length / 1024) + ' KB;', `${id}.json`, Object.keys(clips).join(' + '), Math.round(clip.length / 1024) + ' KB');
