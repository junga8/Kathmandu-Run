// Power-up timers, the smash combo used by Dal Bhat Power, and extra lives.

/**
 * Counts every running timer down by dt. Keys that just ran out are written into `out`
 * (cleared first, reused to avoid allocations) and returned.
 */
export function tickTimers(timers, dt, out = []) {
  out.length = 0;
  for (const k in timers) {
    if (timers[k] <= 0) continue;
    timers[k] -= dt;
    if (timers[k] <= 0) { timers[k] = 0; out.push(k); }
  }
  return out;
}

/** Smash combo: each hit raises the multiplier by one, x2 on the first hit, capped at `max`. */
export function createCombo(max = 8) { return { n: 0, mult: 1, max }; }
export function comboHit(c) { c.n++; c.mult = Math.min(c.max, 1 + c.n); return c.mult; }
export function comboReset(c) { c.n = 0; c.mult = 1; }

/** Adds extra lives, never above the cap. */
export const grantLives = (lives, add, cap = 5) => Math.min(lives + add, cap);
