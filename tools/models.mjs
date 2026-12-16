// How each downloaded model becomes one of the game's: read by tools/glb2kdm.mjs. Sources and licences: docs/LICENSES.md.
//
// file   the .glb as Sketchfab names it (looked for in ~/Downloads, or --from)
// turn   degrees about x, y, z, so that the front ends up facing +z (buildings, statues) or -z (people, animals, vehicles)
// only, drop   parts to keep or leave out, matched against "name|material"; crop: the part of the box to keep, 0-1 in x, y, z
// cull(m)      leaves out triangles by their middle (0-1 in x, y, z)
// paint(c, p, x, y, z)   changes a colour (0-1 sRGB): c now, p the part, x y z where in the box (0-1)
// see    directions it is ever seen from, in degrees from the front; up: and how high. The rest is dropped.
// tris   triangles to leave; ao: strength of the soft shade; res, tol: how finely the picture is followed
// extra(b, THREE, find)   adds simple shapes {g, c}: b is the box so far, find('name') the boxes of matching parts, dropped ones too

const BOTH = [-95, 95];   // beside the road, on either side: the front and both ends, never the back
export default {
  // ----- landmarks
  singha: { file: 'low_poly_portuguese_palace.glb', turn: [0, -90, 0], see: BOTH, tris: 4200, res: 0.006,
    extra: (b, T) => { const [x, y, z] = b.lo, [w, h, d] = b.s, box = (x0, x1, z0, z1) => ({ c: '#2b3336', g: new T.BoxGeometry((x1 - x0) * w, h * 0.6, (z1 - z0) * d).translate(x + (x0 + x1) / 2 * w, y + h * 0.32, z + (z0 + z1) / 2 * d) }); return [box(0.03, 0.97, 0.05, 0.3), box(0.03, 0.18, 0.05, 0.94), box(0.82, 0.97, 0.05, 0.94)]; },   // dark rooms behind the windows
    paint: (c, p) => { if (p.mat === 'extra') return c; const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; if (p.mat === 'Telha' || (c[0] > 0.45 && c[1] < c[0] * 0.5)) return [0.5 + l * 0.3, 0.26 + l * 0.2, 0.22 + l * 0.2]; if (p.mat === 'Pedra') return [0.4 + l * 0.75, 0.39 + l * 0.74, 0.35 + l * 0.7]; return [0.1 + l, 0.1 + l * 0.99, 0.09 + l * 0.95].map((x) => Math.min(1, x)); } },
  dzong: { file: 'bhutan_building_3.glb', see: [-100, 100], tris: 4600, res: 0.006, small: 0.003, paint: (c) => { const g = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, s = Math.max(...c) - Math.min(...c); return s < 0.12 ? [0.34 + g * 0.95, 0.33 + g * 0.94, 0.3 + g * 0.88] : c.map((x) => Math.min(1, x * 1.35 + 0.02)); } },
  shikhar: { file: 'hindu_temple.glb', drop: 'material_0|linga|metal_chain|rope|Stairs|temple_ground', cull: (m) => m[2] > 0.8, tex: 512, see: BOTH, tris: 5200 },
  horse: { file: 'equestrian_monument_ernst_ii._coburg.glb', turn: [0, -90, 0], see: BOTH, tris: 2800, cull: (m) => m[1] < 0.125, paint: (c, p, x, y) => (y > 0.585 ? c.map((q, k) => q * 0.55 + [0.2, 0.2, 0.15][k]) : c) },
  masjid: { file: 'mosque_low_poly.glb', turn: [0, -144.3, 0], see: [-95, 20], tris: 3000, ao: 0.6,
    extra: (b, T, find) => { const w = find('Mesh14_M_0093')[0]; return [{ c: '#1c2a26', g: new T.BoxGeometry(w.s[0] * 0.8, b.s[1] * 0.36, w.s[2] * 0.86).translate(w.lo[0] + w.s[0] * 0.56, b.lo[1] + b.s[1] * 0.2, w.lo[2] + w.s[2] / 2) }]; },
    paint: (c, p, x, y) => (p.mat === 'Metal_Seamed' ? [0.94, 0.95, 0.9] : p.mat === 'Translucent_Glass_' && y > 0.4 ? [0.2, 0.55, 0.36] : p.mat === 'Color_000' ? [0.2, 0.5, 0.34] : /Glass/.test(p.mat) ? [0.25, 0.36, 0.34] : c[1] > c[2] * 1.5 ? [0.16, 0.46, 0.3] : c) },
  pinge: { file: 'ferris_wheel.glb', turn: [0, -90, 0], see: [-180, 180], tris: 2344, ao: 0.35 },
  gbuddha: { file: 'buddha_pbr.glb', turn: [0, -90, 0], see: BOTH, tris: 3000, ao: 0.4, paint: (c) => { const l = Math.sqrt(c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11); return [0.34 + l * 0.72, 0.2 + l * 0.66, 0.03 + l * 0.3]; } },
  pavilion: { file: 'french_neoclassical_pavilion.glb', see: [-30, 95], tris: 3600, res: 0.005 },
  lion: { file: 'guardian_lion.glb', turn: [0, -90, 0], see: [-150, 150], tris: 1400, ao: 0.45, paint: (c) => { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return c.map((x, k) => Math.min(1, (x * 0.6 + l * 0.4) * 1.15 + [0.09, 0.075, 0.05][k])); } },
  chaitya2: { file: 'buddha_chaitya_shrine_photogrammetry.glb', tris: 800, ao: 0.4, cull: (m) => m[1] < 0.06, paint: (c) => c.map((x, k) => Math.min(1, x * 0.45 + [0.46, 0.45, 0.42][k])) },
  ganesh: { file: 'ganesha_statue.glb', turn: [0, 90, 0], see: BOTH, tris: 1800, ao: 0.4, paint: (c) => { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, r = c[0] - c[1]; return r > 0.14 ? [0.5 + r * 0.6, 0.12 + l * 0.5, 0.08 + l * 0.3] : [0.36 + l * 1.1, 0.24 + l * 0.9, 0.12 + l * 0.6]; } },
  kothi: { file: 'old_style_nepali_house__rpsmabt.glb', turn: [0, 90, 0], drop: 'roof', see: BOTH, tris: 2600, small: 0.02,
    extra: (b, T) => { const [w, h, d] = b.s, x = b.lo[0] + w / 2, z = b.lo[2] + d / 2, y = b.lo[1] + h, side = (s) => { const g = new T.BoxGeometry(w * 0.64, h * 0.045, d * 1.16, 1, 1, 1); g.rotateZ(-s * 0.56).translate(x + s * w * 0.27, y - h * 0.075, z); return { c: s > 0 ? '#8a7350' : '#947c57', g }; }; return [side(1), side(-1), { c: '#2a1c12', g: new T.BoxGeometry(w * 0.6, h * 0.58, d * 0.55).translate(x, b.lo[1] + h * 0.37, z - d * 0.03) }]; } },
  // ----- in the street
  cycle: { file: 'rickshaw.glb', turn: [0, -90, 0], drop: 'rickshaw_paint|wheel_spork|tire', tris: 2000, ao: 0.4,
    extra: (b, T, find) => find('tire').flatMap((t) => { const r = t.s[1] / 2, c = t.lo.map((q, k) => q + t.s[k] / 2), at = (g) => g.rotateY(Math.PI / 2).translate(...c); return [{ c: '#1b1b1d', g: at(new T.TorusGeometry(r * 0.95, r * 0.06, 4, 18)) }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ c: '#c9ccd0', g: at(new T.BoxGeometry(r * 1.82, r * 0.022, r * 0.022).rotateZ(i * Math.PI / 6)) })), { c: '#8d9196', g: at(new T.CylinderGeometry(r * 0.1, r * 0.1, r * 0.3, 6).rotateX(Math.PI / 2)) }]; }) },
  gai: { file: 'low_poly_realistic_cow_3d_modle_free.glb', turn: [0, 90, 0], tris: 1500, ao: 0.35 },
  bike: { file: 'pulsar_135_ls_2.glb', tris: 1300, ao: 0.4, cull: (m) => m[1] > 0.9, paint: (c, p) => (p.mat === 'plastico_verde' ? [0.85, 0.1, 0.1] : c.map((x) => x * 0.8 + 0.06)) },   // the red is swapped for another colour per bike in the game
  fruit: { file: 'low_poly_african_market_cartfruit_vendor_stall.glb', drop: 'Affiche', tris: 2600, ao: 0.45 },
  pigeon: { file: 'low-poly_pigeon.glb', turn: [0, 180, 0], tris: 190, ao: 0.3, nosplit: 1, paint: (c, p, x, y, z) => (y > 0.72 ? [0.27, 0.33, 0.4] : z > 0.8 ? [0.3, 0.32, 0.37] : c.map((q, k) => q * 0.35 + [0.34, 0.36, 0.41][k])) },
  crow: { file: 'low_poly_crow.glb', turn: [0, 180, 0], tris: 170, ao: 0.3 },
  atr: { file: 'atr_72_-_600_domestic_airlines.glb', tris: 1500, ao: 0.3 },
};
