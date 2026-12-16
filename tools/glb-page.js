/* The browser half of tools/glb2kdm.mjs (it needs a canvas to read pictures and a GPU to see what hides what).
 * bake(glb, recipe) returns one mesh: positions, a colour per vertex, triangles.
 *   1. the parts the recipe keeps, in world space, turned the way the recipe says
 *   2. every triangle whose picture says more than its three corners can is split until they do
 *   3. soft shade: how much of the sky each point can see
 *   4. triangles no runner can ever see are dropped, and ones that face the wrong way are turned round
 */
'use strict';
const toLin = (c) => (c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), toS = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.max(0, c) ** (1 / 2.4) - 0.055);
const LIN8 = new Float32Array(256).map((_, i) => toLin(i / 255));

/** Reads a GLB: every primitive in world space with its colour source. */
async function parseGLB(buf, max = 1024) {
  const dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a glb');
  const jl = dv.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bo = 28 + jl;
  const CT = { 5120: ['getInt8', 1, 127], 5121: ['getUint8', 1, 255], 5122: ['getInt16', 2, 32767], 5123: ['getUint16', 2, 65535], 5125: ['getUint32', 4, 1], 5126: ['getFloat32', 4, 1] }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const acc = (i) => {
    const a = j.accessors[i], c = NC[a.type], [get, bs, nz] = CT[a.componentType], out = new (a.componentType === 5125 ? Uint32Array : Float32Array)(a.count * c); if (a.bufferView == null) return out;
    const v = j.bufferViews[a.bufferView], st = v.byteStride || c * bs, o = bo + (v.byteOffset || 0) + (a.byteOffset || 0), d = a.normalized ? nz : 1;
    for (let k = 0; k < a.count; k++) for (let q = 0; q < c; q++) out[k * c + q] = dv[get](o + k * st + q * bs, true) / d; return out;
  };
  const M = [], walk = (i, m) => { const n = j.nodes[i], l = new THREE.Matrix4(); if (n.matrix) l.fromArray(n.matrix); else l.compose(new THREE.Vector3(...(n.translation || [0, 0, 0])), new THREE.Quaternion(...(n.rotation || [0, 0, 0, 1])), new THREE.Vector3(...(n.scale || [1, 1, 1])));
    M[i] = m.clone().multiply(l); for (const c of n.children || []) walk(c, M[i]); };
  for (const r of j.scenes[j.scene || 0].nodes) walk(r, new THREE.Matrix4());
  const imgs = {}, image = async (ti) => {   // a picture as linear light, with smaller and smaller averages of itself
    const si = j.textures[ti].source; if (imgs[si]) return imgs[si]; const im = j.images[si], v = j.bufferViews[im.bufferView];
    const bm = await createImageBitmap(new Blob([new Uint8Array(buf, bo + (v.byteOffset || 0), v.byteLength)], { type: im.mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const s = Math.min(1, max / Math.max(bm.width, bm.height)), w = Math.max(1, Math.round(bm.width * s)), h = Math.max(1, Math.round(bm.height * s)), c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(bm, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, L0 = new Float32Array(w * h * 3); for (let i = 0; i < w * h; i++) for (let k = 0; k < 3; k++) L0[i * 3 + k] = LIN8[d[i * 4 + k]];
    const mip = [{ w, h, d: L0 }]; for (;;) { const a = mip[mip.length - 1]; if (a.w < 2 && a.h < 2) break; const W = Math.max(1, a.w >> 1), H = Math.max(1, a.h >> 1), o = new Float32Array(W * H * 3);
      for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) for (let k = 0; k < 3; k++) { const x0 = Math.min(a.w - 1, X * 2), x1 = Math.min(a.w - 1, x0 + 1), y0 = Math.min(a.h - 1, y * 2), y1 = Math.min(a.h - 1, y0 + 1); o[(y * W + X) * 3 + k] = (a.d[(y0 * a.w + x0) * 3 + k] + a.d[(y0 * a.w + x1) * 3 + k] + a.d[(y1 * a.w + x0) * 3 + k] + a.d[(y1 * a.w + x1) * 3 + k]) / 4; }
      mip.push({ w: W, h: H, d: o }); }
    return (imgs[si] = { w, h, mip });
  };
  const parts = [];
  for (let i = 0; i < j.nodes.length; i++) { const nd = j.nodes[i]; if (nd.mesh == null || !M[i]) continue; const me = j.meshes[nd.mesh];
    for (const pr of me.primitives) { if ((pr.mode == null ? 4 : pr.mode) !== 4) continue;
      const A = pr.attributes, mt = j.materials && pr.material != null ? j.materials[pr.material] : {}, pb = mt.pbrMetallicRoughness || {}, sg = (mt.extensions || {}).KHR_materials_pbrSpecularGlossiness, t = sg ? sg.diffuseTexture : pb.baseColorTexture, f = (sg ? sg.diffuseFactor : pb.baseColorFactor) || [1, 1, 1, 1];
      const P0 = acc(A.POSITION), n = P0.length / 3, N0 = A.NORMAL != null ? acc(A.NORMAL) : null, uk = t && 'TEXCOORD_' + (t.texCoord || 0), uv = t && A[uk] != null ? acc(A[uk]) : null, tt = t && t.extensions && t.extensions.KHR_texture_transform;
      if (uv && tt) { const s = tt.scale || [1, 1], o = tt.offset || [0, 0]; for (let k = 0; k < n; k++) { uv[k * 2] = uv[k * 2] * s[0] + o[0]; uv[k * 2 + 1] = uv[k * 2 + 1] * s[1] + o[1]; } }
      let col = null; if (A.COLOR_0 != null) { const c = acc(A.COLOR_0), k = NC[j.accessors[A.COLOR_0].type]; col = new Float32Array(n * 3); for (let q = 0; q < n; q++) for (let z = 0; z < 3; z++) col[q * 3 + z] = c[q * k + z]; }
      const I = pr.indices != null ? Uint32Array.from(acc(pr.indices)) : Uint32Array.from({ length: n }, (_, k) => k), P = new Float32Array(n * 3), N = new Float32Array(n * 3), v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(M[i]);
      for (let k = 0; k < n; k++) { v.set(P0[k * 3], P0[k * 3 + 1], P0[k * 3 + 2]).applyMatrix4(M[i]); P.set([v.x, v.y, v.z], k * 3); if (N0) { v.set(N0[k * 3], N0[k * 3 + 1], N0[k * 3 + 2]).applyMatrix3(nm).normalize(); N.set([v.x, v.y, v.z], k * 3); } }
      if (M[i].determinant() < 0) for (let k = 0; k < I.length; k += 3) { const q = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = q; }
      parts.push({ name: nd.name || me.name || '', mat: mt.name || '', n, P, N: N0 ? N : null, uv, col, I, map: t && uv ? await image(t.index) : null, f, cut: mt.alphaMode === 'MASK' || mt.alphaMode === 'BLEND' }); } }
  return parts;
}

/** The picture's colour at u, v, averaged over about 2^lod pixels (linear light). */
function tap(map, u, v, lod, out) {
  const m = map.mip[Math.max(0, Math.min(map.mip.length - 1, Math.round(lod)))]; let x = (u - Math.floor(u)) * m.w - 0.5, y = (v - Math.floor(v)) * m.h - 0.5; const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, X0 = (x0 + m.w) % m.w, X1 = (x0 + 1) % m.w, Y0 = (y0 + m.h) % m.h, Y1 = (y0 + 1) % m.h;
  for (let k = 0; k < 3; k++) out[k] = (m.d[(Y0 * m.w + X0) * 3 + k] * (1 - fx) + m.d[(Y0 * m.w + X1) * 3 + k] * fx) * (1 - fy) + (m.d[(Y1 * m.w + X0) * 3 + k] * (1 - fx) + m.d[(Y1 * m.w + X1) * 3 + k] * fx) * fy; return out;
}

const boundsOf = (parts) => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const p of parts) for (const q of p.I) for (let k = 0; k < 3; k++) { const x = p.P[q * 3 + k]; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; } return { lo, hi, s: hi.map((x, k) => x - lo[k]) }; };

async function bake(buf, R) {
  const all = await parseGLB(buf, R.tex || 1024);
  const turn = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(R.turn || [0, 0, 0]).map((a) => a * Math.PI / 180), 'XYZ')), v = new THREE.Vector3();
  for (const p of all) { for (let k = 0; k < p.n; k++) { v.set(p.P[k * 3], p.P[k * 3 + 1], p.P[k * 3 + 2]).applyMatrix4(turn); p.P.set([v.x, v.y, v.z], k * 3); } }
  let parts = all.filter((p) => (!p.cut || R.keepCut) && (!R.only || new RegExp(R.only).test(p.name + '|' + p.mat)) && (!R.drop || !new RegExp(R.drop).test(p.name + '|' + p.mat)));
  if (R.extra) { const b = boundsOf(parts); for (const e of R.extra(b, THREE, (re) => all.filter((p) => new RegExp(re).test(p.name + '|' + p.mat)).map((p) => boundsOf([p])))) { const g = e.g.index ? e.g : e.g, P = Float32Array.from(g.attributes.position.array), I = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: P.length / 3 }, (_, k) => k), c = new THREE.Color(e.c); parts.push({ name: 'extra', mat: e.mat || 'extra', n: P.length / 3, P, I, uv: null, map: null, col: null, f: [toLin(c.r), toLin(c.g), toLin(c.b), 1] }); } }
  if (R.crop) { for (const c of Array.isArray(R.crop[0]) ? R.crop : [R.crop]) { const b = boundsOf(parts); for (const p of parts) { const keep = []; for (let k = 0; k < p.I.length; k += 3) { const t = [p.I[k], p.I[k + 1], p.I[k + 2]]; if ([0, 1, 2].every((a) => { const m = ((p.P[t[0] * 3 + a] + p.P[t[1] * 3 + a] + p.P[t[2] * 3 + a]) / 3 - b.lo[a]) / b.s[a]; return m >= c[a * 2] && m <= c[a * 2 + 1]; })) keep.push(...t); } p.I = Uint32Array.from(keep); } parts = parts.filter((p) => p.I.length); } }
  if (R.cull) { const b = boundsOf(parts); for (const p of parts) { const keep = []; for (let k = 0; k < p.I.length; k += 3) { const t = [p.I[k], p.I[k + 1], p.I[k + 2]], m = [0, 1, 2].map((a) => ((p.P[t[0] * 3 + a] + p.P[t[1] * 3 + a] + p.P[t[2] * 3 + a]) / 3 - b.lo[a]) / b.s[a]); if (!R.cull(m, p)) keep.push(...t); } p.I = Uint32Array.from(keep); } parts = parts.filter((p) => p.I.length); }
  const B = boundsOf(parts), size = Math.hypot(...B.s), res = size * (R.res || 0.008), tol = R.tol || 0.05, cap = R.cap || 260000;
  // ---- 2. split until the corners can carry the picture
  const oP = [], oC = [], oI = [], info = [];
  for (const p of parts) {
    const X = Array.from(p.P), U = p.uv ? Array.from(p.uv) : null, L = p.col ? Array.from(p.col) : null, f = p.f, T = []; for (let k = 0; k < p.I.length; k += 3) T.push([p.I[k], p.I[k + 1], p.I[k + 2]]);
    const C = new Map(), tmp = [0, 0, 0]; let lod = 0;
    if (p.map) { let ta = 0, wa = 0; for (const [a, b, c] of T) { ta += Math.abs((U[b * 2] - U[a * 2]) * (U[c * 2 + 1] - U[a * 2 + 1]) - (U[c * 2] - U[a * 2]) * (U[b * 2 + 1] - U[a * 2 + 1])) * p.map.w * p.map.h / 2; const e = [0, 1, 2].map((k) => X[b * 3 + k] - X[a * 3 + k]), g = [0, 1, 2].map((k) => X[c * 3 + k] - X[a * 3 + k]); wa += Math.hypot(e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]) / 2; } lod = Math.log2(Math.max(1, Math.sqrt(ta / Math.max(1e-12, wa)) * res * 0.8)); }
    const at = (u, w, l) => { if (p.map) tap(p.map, u, w, lod, tmp); else tmp.fill(1); return [0, 1, 2].map((k) => toS(Math.min(1, tmp[k] * f[k] * (l ? l[k] : 1)))); };
    const colour = (i) => { let c = C.get(i); if (!c) C.set(i, c = at(U ? U[i * 2] : 0, U ? U[i * 2 + 1] : 0, L ? [L[i * 3], L[i * 3 + 1], L[i * 3 + 2]] : null)); return c; };
    const coarse = size * (R.grid || 0.07); if (!R.nosplit) {   // also cut big flat walls up a little, so shade has somewhere to live (what isn't needed is merged again later)
      const place = new Map(), W = []; const pid = (i) => { if (W[i] === undefined) { const k = X[i * 3].toFixed(6) + ',' + X[i * 3 + 1].toFixed(6) + ',' + X[i * 3 + 2].toFixed(6); if (!place.has(k)) place.set(k, place.size); W[i] = place.get(k); } return W[i]; };
      const ek = (a, b) => { const x = pid(a), y = pid(b); return x < y ? x * 2 ** 24 + y : y * 2 ** 24 + x; }, len = (a, b) => Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]);
      let fresh = T.map((_, i) => i);
      for (let round = 0; round < 16 && T.length < cap / parts.length + 60000 && fresh.length; round++) {
        const marks = new Set();
        for (const i of fresh) { const t = T[i], l = [len(t[1], t[2]), len(t[2], t[0]), len(t[0], t[1])], m = l.indexOf(Math.max(...l)); if (l[m] > coarse) { marks.add(ek(t[(m + 1) % 3], t[(m + 2) % 3])); continue; } if (!p.map || l[m] < res * 1.15) continue;
          const c = t.map(colour), n = Math.max(2, Math.min(14, Math.ceil(l[m] / res))); let sum = 0, cnt = 0, top = 0;
          for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) { const q = [a / n, b / n, (n - a - b) / n]; if (q[0] === 1 || q[1] === 1 || q[2] === 1) continue; const s = at(q[0] * U[t[0] * 2] + q[1] * U[t[1] * 2] + q[2] * U[t[2] * 2], q[0] * U[t[0] * 2 + 1] + q[1] * U[t[1] * 2 + 1] + q[2] * U[t[2] * 2 + 1]); let d = 0; for (let k = 0; k < 3; k++) d = Math.max(d, Math.abs(s[k] - (q[0] * c[0][k] + q[1] * c[1][k] + q[2] * c[2][k]))); sum += d * d; cnt++; if (d > top) top = d; }
          if (Math.sqrt(sum / cnt) > tol || top > tol * 3.2) marks.add(ek(t[(m + 1) % 3], t[(m + 2) % 3])); }
        if (!marks.size) break;
        const mid = new Map(), half = (a, b) => { const k = a < b ? a * 2 ** 24 + b : b * 2 ** 24 + a; let m = mid.get(k); if (m === undefined) { m = X.length / 3; for (let q = 0; q < 3; q++) X.push((X[a * 3 + q] + X[b * 3 + q]) / 2); if (U) U.push((U[a * 2] + U[b * 2]) / 2, (U[a * 2 + 1] + U[b * 2 + 1]) / 2); if (L) for (let q = 0; q < 3; q++) L.push((L[a * 3 + q] + L[b * 3 + q]) / 2); mid.set(k, m); } return m; };
        fresh = []; const count = T.length;
        for (let i = 0; i < count; i++) { let [a, b, c] = T[i]; const s = [marks.has(ek(b, c)), marks.has(ek(c, a)), marks.has(ek(a, b))], k = s[0] + s[1] + s[2]; if (!k) continue; const put = (...q) => { fresh.push(T.length); T.push(q); }, first = (...q) => { T[i] = q; fresh.push(i); };
          if (k === 1) { while (!s[2]) { [a, b, c] = [b, c, a]; s.push(s.shift()); } const m = half(a, b); first(a, m, c); put(m, b, c); }
          else if (k === 2) { while (s[0]) { [a, b, c] = [b, c, a]; s.push(s.shift()); } const m = half(a, b), o = half(c, a); first(a, m, o); if (len(m, c) < len(b, o)) { put(m, b, c); put(m, c, o); } else { put(m, b, o); put(b, c, o); } }
          else { const m = half(a, b), o = half(b, c), q = half(c, a); first(a, m, q); put(m, b, o); put(q, o, c); put(m, o, q); } }
      }
    }
    const base = oP.length / 3, used = new Map(); for (const t of T) for (const i of t) if (!used.has(i)) { used.set(i, base + used.size); const x = [X[i * 3], X[i * 3 + 1], X[i * 3 + 2]]; let c = colour(i).slice(); if (R.paint) c = R.paint(c, p, ...x.map((q, k) => (q - B.lo[k]) / B.s[k])) || c; oP.push(...x); oC.push(...c); }
    for (const t of T) oI.push(used.get(t[0]), used.get(t[1]), used.get(t[2])); info.push([p.name.slice(0, 24), p.mat.slice(0, 18), p.I.length / 3, T.length]);
  }
  const P = Float32Array.from(oP), C = Float32Array.from(oC); let I = Uint32Array.from(oI);
  if (R.ao !== 0) shade(P, C, I, R.ao || 0.6, R.reach || 0.5);
  const full = I.length / 3; I = look(P, I, R.see || [-180, 180], R.up || [-4, 62]);
  return { P, C, I, info, full };
}

const RT = (w) => { const r = window.__r || (window.__r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: false })), t = new THREE.WebGLRenderTarget(w, w, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); r.outputEncoding = THREE.LinearEncoding; return [r, t]; };
const frame = (P, I) => { const b = new THREE.Box3(), v = new THREE.Vector3(); for (const q of I) b.expandByPoint(v.set(P[q * 3], P[q * 3 + 1], P[q * 3 + 2])); return { b, c: b.getCenter(new THREE.Vector3()), R: b.getSize(new THREE.Vector3()).length() / 2 }; };

/** Soft shade: darkens each vertex by how little of the sky it sees. Light comes from 150 places in the sky; reach: how far away a thing still casts shade, in model sizes. */
function shade(P, C, I, k, reach) {
  const W = 1024, [r, t] = RT(W), { b, c, R } = frame(P, I), n = P.length / 3, N = new Float32Array(n * 3), key = new Map(), at = new Uint32Array(n), v = new THREE.Vector3(), px = new Uint8Array(W * W * 4), sum = [new Float32Array(n), new Float32Array(n)], all = [new Float32Array(n), new Float32Array(n)];   // [1]: the other side, for faces that were drawn inside out
  for (let i = 0; i < n; i++) { const q = P[i * 3].toFixed(5) + ',' + P[i * 3 + 1].toFixed(5) + ',' + P[i * 3 + 2].toFixed(5); if (!key.has(q)) key.set(q, key.size); at[i] = key.get(q); }
  const FN = new Float32Array(key.size * 3); for (let q = 0; q < I.length; q += 3) { const [A, B, D] = [I[q] * 3, I[q + 1] * 3, I[q + 2] * 3], e = [P[B] - P[A], P[B + 1] - P[A + 1], P[B + 2] - P[A + 2]], g = [P[D] - P[A], P[D + 1] - P[A + 1], P[D + 2] - P[A + 2]], m = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]; for (const i of [I[q], I[q + 1], I[q + 2]]) for (let a = 0; a < 3; a++) FN[at[i] * 3 + a] += m[a]; }
  for (let i = 0; i < n; i++) { v.set(FN[at[i] * 3], FN[at[i] * 3 + 1], FN[at[i] * 3 + 2]).normalize(); N.set([v.x, v.y, v.z], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); const sc = new THREE.Scene(), mat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); mat.blending = THREE.NoBlending; sc.add(new THREE.Mesh(g, mat));
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(R * 8, R * 8), mat); fl.rotation.x = -Math.PI / 2; fl.position.set(c.x, b.min.y - R * 0.002, c.z); sc.add(fl);
  const cam = new THREE.OrthographicCamera(-R * 1.02, R * 1.02, R * 1.02, -R * 1.02, 0, R * 4), dirs = 150, d = new THREE.Vector3(), bias = R * 0.006, VP = new THREE.Matrix4();
  for (let s = 0; s < dirs; s++) {
    const y = 0.04 + 0.96 * (s + 0.5) / dirs, a = s * 2.39996, q = Math.sqrt(1 - y * y); d.set(Math.cos(a) * q, y, Math.sin(a) * q); cam.position.copy(c).addScaledVector(d, R * 2); cam.up.set(0, Math.abs(y) > 0.98 ? 0 : 1, Math.abs(y) > 0.98 ? 1 : 0); cam.lookAt(c); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    r.setRenderTarget(t); r.setClearColor(0xffffff, 1); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(t, 0, 0, W, W, px);
    for (let i = 0; i < n; i++) { let w = N[i * 3] * d.x + N[i * 3 + 1] * d.y + N[i * 3 + 2] * d.z; if (Math.abs(w) <= 0.02) continue; const f = w > 0 ? 0 : 1, sg = f ? -1 : 1; w *= sg; all[f][i] += w; v.set(P[i * 3] + (sg * N[i * 3] + d.x) * bias, P[i * 3 + 1] + (sg * N[i * 3 + 1] + d.y) * bias, P[i * 3 + 2] + (sg * N[i * 3 + 2] + d.z) * bias).applyMatrix4(VP);
      const X = Math.max(0, Math.min(W - 1, Math.floor((v.x + 1) / 2 * W))), Y = Math.max(0, Math.min(W - 1, Math.floor((v.y + 1) / 2 * W))), o = (Y * W + X) * 4, z = px[o] / 255 * (255 / 256) / 16777216 + px[o + 1] / 255 * (255 / 256) / 65536 + px[o + 2] / 255 * (255 / 256) / 256 + px[o + 3] / 255 * (255 / 256), mine = (v.z + 1) / 2, gap = (mine - z) * 4 * R;
      sum[f][i] += gap <= 0 ? w : w * Math.min(1, gap / (R * 2 * reach)) ** 2; }   // a thing far away takes less of the light
  }
  r.setRenderTarget(null); for (let i = 0; i < n; i++) { const a = Math.max(0.2, ...[0, 1].map((f) => (all[f][i] > 0 ? sum[f][i] / all[f][i] : 0))), m = 1 - k * (1 - a); for (let q = 0; q < 3; q++) C[i * 3 + q] *= m; }
  g.dispose(); t.dispose();
}

/** Keeps only what somebody running past can see: paints every triangle in a colour of its own and looks from all the places they could be. */
function look(P, I, [a0, a1], [u0, u1]) {
  const W = 2048, [r, t] = RT(W), { c, R } = frame(P, I), n = I.length / 3, Q = new Float32Array(n * 9), D = new Float32Array(n * 9), px = new Uint8Array(W * W * 4), front = new Uint32Array(n), back = new Uint32Array(n);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const q = I[i * 3 + k]; Q.set([P[q * 3], P[q * 3 + 1], P[q * 3 + 2]], i * 9 + k * 3); const id = i + 1; D.set([(id & 255) / 255, (id >> 8 & 255) / 255, (id >> 16 & 255) / 255], i * 9 + k * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Q, 3)); g.setAttribute('id3', new THREE.BufferAttribute(D, 3));
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'attribute vec3 id3; varying vec3 v; void main(){v=id3; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}', fragmentShader: 'varying vec3 v; void main(){gl_FragColor=vec4(v,gl_FrontFacing?1.0:0.5);}' }); m.blending = THREE.NoBlending;
  const sc = new THREE.Scene(); sc.add(new THREE.Mesh(g, m)); const cam = new THREE.OrthographicCamera(-R * 1.01, R * 1.01, R * 1.01, -R * 1.01, 0, R * 4), span = a1 - a0, na = Math.max(5, Math.round(span / 18));
  for (const e of [0, 0.22, 0.5, 1].map((x) => u0 + (u1 - u0) * x)) for (let s = 0; s < na; s++) { const a = (a0 + span * (span >= 360 ? s / na : s / (na - 1))) * Math.PI / 180, q = e * Math.PI / 180; cam.position.set(c.x + Math.sin(a) * Math.cos(q) * R * 2, c.y + Math.sin(q) * R * 2, c.z + Math.cos(a) * Math.cos(q) * R * 2); cam.up.set(0, 1, 0); cam.lookAt(c);
    r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(t, 0, 0, W, W, px);
    for (let o = 0; o < px.length; o += 4) { const id = px[o] + px[o + 1] * 256 + px[o + 2] * 65536; if (id && id <= n) (px[o + 3] > 200 ? front : back)[id - 1]++; } }
  r.setRenderTarget(null); g.dispose(); t.dispose();
  const key = new Map(), at = new Uint32Array(P.length / 3); for (let i = 0; i < at.length; i++) { const q = P[i * 3].toFixed(5) + ',' + P[i * 3 + 1].toFixed(5) + ',' + P[i * 3 + 2].toFixed(5); if (!key.has(q)) key.set(q, key.size); at[i] = key.get(q); }
  const near = new Uint8Array(key.size); for (let i = 0; i < n; i++) if (front[i] + back[i] > 2) for (let k = 0; k < 3; k++) near[at[I[i * 3 + k]]] = 1;   // a sliver next to something seen stays too
  const out = []; for (let i = 0; i < n; i++) { const a = I[i * 3], b = I[i * 3 + 1], d = I[i * 3 + 2], f = front[i], k = back[i]; if (f + k <= 2) { if (near[at[a]] && near[at[b]] && near[at[d]]) out.push(a, b, d); continue; }
    if (f > 2 || f >= k) out.push(a, b, d); if (k > 12 && k > f * 0.08) out.push(a, d, b); }   // seen from behind: a sheet with two sides, or a face the wrong way round
  return Uint32Array.from(out);
}

/** A picture of a finished mesh (positions, normals, colours 0-1, triangles) from a few sides. */
function portrait(M, { yaws = [-35, 35], H = 420, pitch = 10, label = '' } = {}) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(M.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M.N, 3)); g.setAttribute('color', new THREE.BufferAttribute(M.C.map(toLin), 3)); g.setIndex(new THREE.BufferAttribute(M.I, 1));
  const { c, R } = frame(M.P, M.I), r = window.__v || (window.__v = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })), W = H * yaws.length; r.setSize(W, H); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.22; r.setScissorTest(true); r.setClearColor(0x9fb4c4);
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xdfe9f4, 0x9a8a70, 0.8)); const sun = new THREE.DirectionalLight(0xffe6c0, 0.9); sun.position.set(2, 3, 2.5); sc.add(sun, new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })));
  const cam = new THREE.PerspectiveCamera(30, 1, R / 50, R * 20), p = pitch * Math.PI / 180; yaws.forEach((y, i) => { const a = y * Math.PI / 180, d = R / Math.sin(15 * Math.PI / 180) * 1.02; cam.position.set(c.x + Math.sin(a) * Math.cos(p) * d, c.y + Math.sin(p) * d, c.z + Math.cos(a) * Math.cos(p) * d); cam.lookAt(c); r.setViewport(i * H, 0, H, H); r.setScissor(i * H, 0, H, H); r.render(sc, cam); });
  const o = document.createElement('canvas'); o.width = W; o.height = H + 22; const x = o.getContext('2d'); x.fillStyle = '#181818'; x.fillRect(0, 0, W, H + 22); x.drawImage(r.domElement, 0, 0); x.fillStyle = '#fff'; x.font = '14px Arial'; x.fillText(label, 6, H + 16); g.dispose(); return o.toDataURL('image/jpeg', 0.88);
}
const b64 = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
const unb64 = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
