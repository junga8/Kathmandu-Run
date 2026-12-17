// Bakes the game's two water maps from the owner's animated water models (both CC BY 4.0, see docs/LICENSES.md):
//   assets/textures/water-river.jpg   red, green: which way the ripples lean; blue: foam         (Artise1, "Water animation")
//   assets/textures/water-pond.jpg    red, green: which way the waves lean; blue: their height   (Zinaida.Kovrova, "Water wave for AR")
// Each model is a sheet of points that rises and falls from frame to frame: some frames' heights, made to repeat without a seam, are the map.
// Run:  node tools/water-maps.mjs "<folder with water_animation.glb and water_wave_for_ar.glb>" [out-dir]     (Pillow reads and writes the pictures)
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ROOT } from '../tests/lib/browser.mjs';
const SRC = process.argv[2], OUT = process.argv[3] || path.join(ROOT, 'assets/textures'), TMP = mkdtempSync(path.join(tmpdir(), 'kd-water-')), N = 256;

function load(name) {
  const b = readFileSync(path.join(SRC, name)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), o = 20 + n + 8;
  const acc = i => { const a = j.accessors[i], w = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], d = new Float32Array(a.count * w);
    if (a.bufferView !== undefined) { const v = j.bufferViews[a.bufferView], s = o + (v.byteOffset || 0) + (a.byteOffset || 0), st = v.byteStride || 4 * w; for (let k = 0; k < a.count; k++) for (let q = 0; q < w; q++) d[k * w + q] = b.readFloatLE(s + k * st + q * 4); }
    if (a.sparse) { const sp = a.sparse, iv = j.bufferViews[sp.indices.bufferView], vv = j.bufferViews[sp.values.bufferView], z = { 5121: 1, 5123: 2, 5125: 4 }[sp.indices.componentType], io = o + (iv.byteOffset || 0) + (sp.indices.byteOffset || 0), vo = o + (vv.byteOffset || 0) + (sp.values.byteOffset || 0); for (let k = 0; k < sp.count; k++) { const ix = b.readUIntLE(io + k * z, z); for (let q = 0; q < w; q++) d[ix * w + q] = b.readFloatLE(vo + (k * w + q) * 4); } }
    return d; };
  const p = j.meshes[0].primitives[0], pics = (j.images || []).map((im, k) => { const v = j.bufferViews[im.bufferView], f = path.join(TMP, name + k); writeFileSync(f, b.subarray(o + (v.byteOffset || 0), o + (v.byteOffset || 0) + v.byteLength)); return f; });
  return { base: acc(p.attributes.POSITION), T: p.targets.map(t => acc(t.POSITION)), pics };
}
/* ----- N x N pictures of one number, that repeat ----- */
const pic = f => { const a = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) a[y * N + x] = f(x, y); return a; }, at = (a, x, y) => a[((y % N + N) % N) * N + ((x % N + N) % N)];
const norm = a => { const m = a.reduce((s, v) => s + v, 0) / a.length; let k = 1e-9; for (const v of a) k = Math.max(k, Math.abs(v - m)); return a.map(v => (v - m) / k); };
const add = (...l) => pic((x, y) => l.reduce((s, [a, k]) => s + at(a, x, y) * k, 0)), roll = (a, dx, dy) => pic((x, y) => at(a, x - dx, y - dy));
const blur = (a, r) => { const R = Math.ceil(r * 3), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-((i - R) ** 2) / (2 * r * r))), s = w.reduce((p, q) => p + q, 0), h = pic((x, y) => { let t = 0; for (let i = -R; i <= R; i++) t += at(a, x + i, y) * w[i + R]; return t / s; }); return pic((x, y) => { let t = 0; for (let i = -R; i <= R; i++) t += at(h, x, y + i) * w[i + R]; return t / s; }); };
/** Cross-fades a picture with itself moved half over, first across, then down, so that its edges meet. */
const seamless = a => { const r = x => { const k = Math.min(1, (.5 - Math.abs(x / N - .5)) / .25); return k * k * (3 - 2 * k); }, mix = (p, q, k) => (p * k + q * (1 - k)) / Math.sqrt(k * k + (1 - k) ** 2), b = pic((x, y) => mix(at(a, x, y), at(a, x + N / 2, y), r(x))); return pic((x, y) => mix(at(b, x, y), at(b, x, y + N / 2), r(y))); };
/** One frame's heights: every point at its place in the sheet, smoothly in between. */
function heights(M, i) {
  const { base: B, T } = M, d = T[i], n = B.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < n; k++) for (let q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], B[k * 3 + q]); hi[q] = Math.max(hi[q], B[k * 3 + q]); }
  const size = [0, 1, 2].map(q => hi[q] - lo[q]), up = size.indexOf(Math.min(...size)), [a, c] = [0, 1, 2].filter(q => q !== up), key = v => Math.round(v * 1e3), xs = [...new Set(Array.from({ length: n }, (_, k) => key((B[k * 3 + a] - lo[a]) / size[a])))].sort((p, q) => p - q), ys = [...new Set(Array.from({ length: n }, (_, k) => key((B[k * 3 + c] - lo[c]) / size[c])))].sort((p, q) => p - q);
  const thin = l => l.filter((v, i) => !i || v - l[i - 1] > 2), X = thin(xs), Y = thin(ys), near = (l, v) => { let b = 0; for (let i = 1; i < l.length; i++) if (Math.abs(l[i] - v) < Math.abs(l[b] - v)) b = i; return b; }, G = new Float32Array(X.length * Y.length), C = new Float32Array(G.length);
  for (let k = 0; k < n; k++) { const q = near(Y, key((B[k * 3 + c] - lo[c]) / size[c])) * X.length + near(X, key((B[k * 3 + a] - lo[a]) / size[a])); G[q] += B[k * 3 + up] + d[k * 3 + up]; C[q]++; } for (let q = 0; q < G.length; q++) G[q] /= C[q] || 1;
  const cub = (p0, p1, p2, p3, t) => p1 + .5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))), g = (x, y) => G[Math.max(0, Math.min(Y.length - 1, y)) * X.length + Math.max(0, Math.min(X.length - 1, x))];
  console.log('  frame', i, X.length + 'x' + Y.length); return pic((x, y) => { const u = x / N * (X.length - 1), v = y / N * (Y.length - 1), x0 = Math.floor(u), y0 = Math.floor(v), r = [-1, 0, 1, 2].map(q => cub(g(x0 - 1, y0 + q), g(x0, y0 + q), g(x0 + 1, y0 + q), g(x0 + 2, y0 + q), u - x0)); return cub(...r, v - y0); });
}
/** Which way a height map leans, as two pictures round .5; k: how far most of it leans. */
function lean(H, k) { const dx = pic((x, y) => at(H, x + 1, y) - at(H, x - 1, y)), dy = pic((x, y) => at(H, x, y + 1) - at(H, x, y - 1)); let s = 0; for (let i = 0; i < dx.length; i++) s += dx[i] ** 2 + dy[i] ** 2; s = k / Math.sqrt(s / dx.length) / 2; const q = a => a.map(v => Math.max(0, Math.min(1, v * s * .5 + .5))); return [q(dx), q(dy)]; }
function save(name, r, g, b) { const f = path.join(TMP, name + '.raw'), d = Buffer.alloc(N * N * 3); for (let i = 0; i < N * N; i++) [r, g, b].forEach((c, q) => { d[i * 3 + q] = Math.round(Math.max(0, Math.min(1, c[i])) * 255); }); writeFileSync(f, d); execFileSync('python3', ['-c', 'import sys,os;from PIL import Image;Image.frombytes("RGB",(int(sys.argv[3]),)*2,open(sys.argv[1],"rb").read()).save(sys.argv[2],quality=88,optimize=True);print(sys.argv[2].split("/")[-1],os.path.getsize(sys.argv[2])//1024,"KB")', f, path.join(OUT, name), String(N)], { cwd: '/', stdio: 'inherit' }); }

{ const M = load('water_animation.glb'), raw = path.join(TMP, 'foam.raw'); execFileSync('python3', ['-c', 'import sys;from PIL import Image\nim=Image.open(sys.argv[1]).convert("RGBA");n=int(sys.argv[3]);w,h=im.size;im=im.crop((w//5,h//5,w*4//5,h*4//5)).resize((n,n),Image.LANCZOS);r,g,b,a=im.split()\nfrom PIL import ImageChops as C\nopen(sys.argv[2],"wb").write(C.multiply(Image.merge("RGB",(r,g,b)).convert("L"),a).tobytes())', M.pics[0], raw, String(N)], { cwd: '/' });
  const p = readFileSync(raw), foam = norm(seamless(norm(Float32Array.from(p)))), wide = blur(foam, 9), fine = norm(add([foam, 1], [wide, -1])), H = norm(add([norm(blur(norm(seamless(norm(heights(M, 12)))), 2)), 1], [norm(blur(roll(norm(seamless(norm(heights(M, 47)))), 90, 30), 2)), .6], [blur(fine, 1.2), .5])), [r, g] = lean(H, .62), s = Float32Array.from(fine).sort(), lo = s[Math.floor(s.length * .4)], hi = s[Math.floor(s.length * .995)];
  save('water-river.jpg', r, g, fine.map(v => Math.max(0, (v - lo) / (hi - lo)) ** 1.1)); }
{ const M = load('water_wave_for_ar.glb'), A = norm(seamless(norm(heights(M, 3)))), B = norm(seamless(norm(heights(M, 14)))), T = pic((x, y) => at(B, y, x)), S = pic((x, y) => at(A, x * 2, N - y * 2)), H = norm(add([blur(A, 2), 1], [blur(roll(T, 40, 0), 2), .6], [blur(S, 1.5), .35])), [r, g] = lean(H, .6); save('water-pond.jpg', r, g, H.map(v => v * .5 + .5)); }
