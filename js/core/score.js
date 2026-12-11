// Momo varieties and scoring rules.

export const MOMO_TYPES = [
  { name: 'Steamed momo', col: 0xf6ecd4, pts: 10, cnt: 1, scale: 1 },
  { name: 'Jhol momo', col: 0xf2a25a, pts: 20, cnt: 1, scale: 1.05 },
  { name: 'C-momo', col: 0xd8432b, pts: 15, cnt: 1, scale: 1.0, streak: 3 },
  { name: 'Golden momo', col: 0xffd23a, pts: 100, cnt: 5, scale: 1.45 },
];

/** Picks a momo variety from a random number in [0, 1): golden 1.2%, C-momo ~6%, jhol ~11%. */
export const rollMomoType = (r) => (r < 0.012 ? 3 : r < 0.07 ? 2 : r < 0.18 ? 1 : 0);

/** Points for one momo of `type` at score multiplier `mult`. */
export const momoPoints = (type, mult) => MOMO_TYPES[type].pts * mult;

/** Streak after collecting a momo: continues if within `window` seconds of the last one. */
export function nextStreak(streak, sinceLast, type, window = 1.6) {
  return (sinceLast < window ? streak : 0) + 1 + (MOMO_TYPES[type].streak || 0);
}

/** True when going from `prev` to `now` passes a multiple of `m` (the "Sasto ra mitho" bonus). */
export const crossedMultiple = (prev, now, m = 25) => Math.floor(now / m) > Math.floor(prev / m);
