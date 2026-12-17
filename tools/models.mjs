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
  hiti: { file: 'stone_tap_fountain_dhunge_dhara_with_algae.glb', see: [-80, 80], up: [6, 60], tris: 5600, res: 0.006, ao: 0.3, small: 0.02, cull: (m) => m[1] > 0.5 && m[2] > 0.93 && (m[0] < 0.36 || m[0] > 0.66) && m[1] > 0.66, paint: (c) => c.map((x) => Math.min(1, x * 1.12 + 0.03)) },   // a real one, scanned: its low wall towards the road is left out, so that you can look in
  // ----- in the street
  cycle: { file: 'rickshaw.glb', turn: [0, -90, 0], drop: 'rickshaw_paint|wheel_spork|tire', tris: 2000, ao: 0.4,
    extra: (b, T, find) => find('tire').flatMap((t) => { const r = t.s[1] / 2, c = t.lo.map((q, k) => q + t.s[k] / 2), at = (g) => g.rotateY(Math.PI / 2).translate(...c); return [{ c: '#1b1b1d', g: at(new T.TorusGeometry(r * 0.95, r * 0.06, 4, 18)) }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ c: '#c9ccd0', g: at(new T.BoxGeometry(r * 1.82, r * 0.022, r * 0.022).rotateZ(i * Math.PI / 6)) })), { c: '#8d9196', g: at(new T.CylinderGeometry(r * 0.1, r * 0.1, r * 0.3, 6).rotateX(Math.PI / 2)) }]; }) },
  gai: { file: 'low_poly_realistic_cow_3d_modle_free.glb', turn: [0, 90, 0], tris: 1500, ao: 0.35 },
  bike: { file: 'pulsar_135_ls_2.glb', tris: 1300, ao: 0.4, cull: (m) => m[1] > 0.9, paint: (c, p) => (p.mat === 'plastico_verde' ? [0.85, 0.1, 0.1] : c.map((x) => x * 0.8 + 0.06)) },   // the red is swapped for another colour per bike in the game
  fruit: { file: 'low_poly_african_market_cartfruit_vendor_stall.glb', drop: 'Affiche', tris: 2600, ao: 0.45 },
  pigeon: { file: 'low-poly_pigeon.glb', turn: [0, 180, 0], tris: 190, ao: 0.3, nosplit: 1, paint: (c, p, x, y, z) => (y > 0.72 ? [0.27, 0.33, 0.4] : z > 0.8 ? [0.3, 0.32, 0.37] : c.map((q, k) => q * 0.35 + [0.34, 0.36, 0.41][k])) },
  crow: { file: 'low_poly_crow.glb', turn: [0, 180, 0], tris: 170, ao: 0.3 },
  atr: { file: 'atr_72_-_600_domestic_airlines.glb', tris: 1500, ao: 0.3 },
  // ----- things to wear and carry, for everyone (15 Dec 2026), and the pickup
  beanie: { file: 'beanie.glb', turn: [0, 180, 0], tris: 900, ao: 0.25, paint: (c) => c.map((x, k) => x * 0.5 + [0.02, 0.03, 0.05][k]) },
  beanie2: { file: 'beanie_hat_blend.glb', tris: 1500, ao: 0.25, res: 0.02, paint: (c) => [c[0], c[1] * 0.72, c[2]] },   // a marigold seller's orange
  balaclava: { file: 'balaclava_ski_mask.glb', tris: 1600, ao: 0.25 },   // the winter-morning scooter riders' mask (16 Dec 2026)
  vans: { file: 'unused_blue_vans_shoe.glb', tris: 1400, ao: 0.25 },   // one shoe: worn on the right foot, mirrored on the left
  // the owner's second lot (16 Dec 2026). The makers' names and marks are painted over
  trail: { file: 'salomon_xt6_sneaker_photo_scan.glb', tris: 3000, ao: 0.2, res: 0.03, crease: 60,
    wrap: { n: 96, m: 72, coat: (c, x, y, z, up) => { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, top = 1 - up, lace = top < 0.17 && z > 0.42 && z < 0.72; if (y < 0.1) return [0.16, 0.18, 0.17]; if (y < 0.27 + 0.05 * Math.sin(z * 9)) return [0.36 + l * 0.2, 0.42 + l * 0.2, 0.38 + l * 0.2]; if (y < 0.31 + 0.05 * Math.sin(z * 9)) return [0.3, 0.34, 0.32]; if (lace && top < 0.05) return z < 0.52 ? [0.8, 0.6, 0.16] : z < 0.6 ? [0.68, 0.18, 0.18] : [0.1, 0.45, 0.5]; if (lace) return Math.sin(z * 100) > 0.35 ? [0.28, 0.31, 0.3] : [0.66, 0.69, 0.65]; if (z > 0.89) return [0.44, 0.48, 0.45]; if (z < 0.16 && y > 0.45) return [0.45, 0.5, 0.47]; if (Math.abs(Math.sin(z * 17 + y * 7)) < 0.16 && y < 0.62) return [0.5, 0.55, 0.51]; return c.map((v) => 0.64 + (v - l) * 0.6 + (l - 0.5) * 0.6); } } },
  whites: { file: 'slipper.glb', tris: 3000, ao: 0.4, nosplit: 1, crease: 60, paint: () => [0.95, 0.95, 0.94],
    wrap: { n: 96, m: 72, coat: (c, x, y, z, up) => { const top = 1 - up, l = c[0], W = (k) => [k, k, k * 1.01]; if (y < 0.05) return W(0.42); if (y < 0.25) return W(0.84 - 0.1 * (Math.sin(z * 120) > 0.6)); if (y < 0.3) return W(0.5); if (top < 0.17 && z > 0.42 && z < 0.74) return W(Math.sin(z * 100) > 0 ? 0.97 : 0.48); if (Math.abs(z - 0.77 - top * 0.12) < 0.013) return W(0.55); if (z < 0.17 && y > 0.45) return W(0.66); if (Math.abs(z - 0.2) < 0.014 || Math.abs(y - 0.44 - z * 0.12) < 0.018 && z > 0.2 && z < 0.5) return W(0.6); return W(0.5 + l * 0.38); } } },
  jewel: { file: 'jeweled_sandal_high_heels.glb', drop: 'zipper', tris: 2600, ao: 0.2, small: 0.03, paint: (c, p) => (p.mat === 'insole' ? [0.93, 0.86, 0.72] : /diamond/.test(p.mat) ? [0.96, 0.93, 0.8] : /Gold/.test(p.mat) ? [0.83, 0.66, 0.3] : c) },
  redheel: { file: 'zapato_fosco_para__ana_loc_king_hunyuan_ia.glb', turn: [0, -90, 0], tris: 2200, ao: 0.2, paint: (c) => c.map((x) => Math.min(1, x * 1.5 + 0.03)) },
  paddy: { file: 'leather_paddy_cap.glb', tris: 1300, ao: 0.25 },
  airlow: { file: 'air_jordan_1_low_dior.glb', turn: [0, -76.6, 0], drop: 'Object_4', tris: 5000, ao: 0.2, small: 0.05 },   // kept on this computer only (a non-commercial licence, and a trademark all over it)
  snapback: { file: 'iranam_snapback_cap.glb', tris: 1400, ao: 0.25 },
  khukuri: { file: 'rajudaikoko.glb', tris: 420, ao: 0.2, paint: (c, p, x, y) => (y > 0.965 ? [0.8, 0.62, 0.25] : y > 0.36 ? [0.2, 0.1, 0.07] : c) },   // the blade wears its leather sheath, with a brass tip
  // ----- rivers, ponds, the village and the barracks (16 Dec 2026); the ones that keep their own picture are in tools/props.mjs
  redbridge: { file: 'japanese_wood_bridge.glb', tris: 2300, res: 0.006, ao: 0.4 },
  pier: { file: 'old_pier_game_ready.glb', tris: 2400, res: 0.006, ao: 0.45, paint: (c) => c.map((x) => Math.min(1, x * 1.15 + 0.03)) },
  villa: { file: 'low_poly_vietnamese_classic_house_game_ready.glb', keepCut: 1, see: [-110, 110], tris: 4600, res: 0.005, ao: 0.5 },
  column: { file: 'ornate_column.glb', tris: 520, ao: 0.35, see: BOTH },
  armydoor: { file: 'big_door__gate.glb', see: BOTH, tris: 2600, res: 0.006, ao: 0.35, paint: (c) => c.map((x, k) => Math.min(1, x * 1.3 + [0.03, 0.04, 0.02][k])) },
  selfie: { file: 'selfie_stick.glb', cull: (m) => m[1] < 0.13 && Math.hypot(m[0] - 0.5, m[2] - 0.37) > 0.16, tris: 420, ao: 0.2 },
};
