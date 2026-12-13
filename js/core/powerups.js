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

/**
 * What a Lucky Chit can hold, weighted. Like a kart racer's item box, the draw helps whoever is
 * struggling: on your last life or with the monkeys close, lives and shields come up far more;
 * when you are cruising, kites, magnets and achar do. Lives never come up at the cap.
 * base: the timed powers' own weights. lives: extra lives (0 = the next hit ends the run).
 * chase: 0..1, how close the monkeys are. dalbhatOk: a Dal Bhat jackpot is allowed (spacing).
 */
export function chitWeights(base, { lives = 0, chase = 0, dalbhatOk = false, overdue = false, cap = 5 } = {}) {
  const w = { ...base };
  w.juju = lives < cap ? 0.7 : 0; w.topi = lives < cap ? 1.0 : 0; w.achar = 1.0;
  const struggling = lives === 0 || chase > 0.3, cruising = lives >= 3 && chase < 0.05;
  if (struggling) { w.juju *= 3; w.topi *= 3; if (w.shield) w.shield *= 2; w.achar *= 0.5; }
  else if (cruising) { if (w.kite) w.kite *= 1.6; if (w.magnet) w.magnet *= 1.3; w.achar *= 1.8; }
  w.dalbhat = overdue ? 3 : dalbhatOk ? (struggling ? 0.5 : 0.15) : 0;
  return w;
}
