// Random helpers. Every helper takes its random source from `r`, so tests can use a seeded generator
// and the game can use Math.random.

/** Small, fast seeded PRNG (mulberry32). Returns a function giving floats in [0, 1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bundle of helpers bound to one random source. */
export function makeRand(r = Math.random) {
  const R = {
    r,
    rand: (a, b) => a + r() * (b - a),
    randi: (a, b) => Math.floor(a + r() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(r() * arr.length)],
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    },
    /** Picks a key of `obj` with probability proportional to its (non-negative) value. */
    weighted(obj) {
      let s = 0;
      for (const k in obj) s += Math.max(0, obj[k]);
      let x = r() * s;
      for (const k in obj) { x -= Math.max(0, obj[k]); if (x <= 0 && obj[k] > 0) return k; }
      for (const k in obj) if (obj[k] > 0) return k;
      return Object.keys(obj)[0];
    },
  };
  return R;
}
