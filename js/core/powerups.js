// Power-up timers, the smash combo used by Dal Bhat Power, what a Mystery Box holds, and the clean-run multiplier.

/**
 * Counts every running timer down by dt. Keys that just ran out are written into `out`
 * (cleared first, reused to avoid allocations) and returned.
 */
export function tickTimers(timers, dt, out = []) {
  out.length = 0;
  for (const k in timers) {
    if (timers[k] <= 0) continue;   // (a timer of Infinity never runs out: the shield lasts until you are hit)
    timers[k] -= dt;
    if (timers[k] <= 0) { timers[k] = 0; out.push(k); }
  }
  return out;
}

/** Smash combo: each hit raises the multiplier by one, x2 on the first hit, capped at `max`. */
export function createCombo(max = 8) { return { n: 0, mult: 1, max }; }
export function comboHit(c) { c.n++; c.mult = Math.min(c.max, 1 + c.n); return c.mult; }
export function comboReset(c) { c.n = 0; c.mult = 1; }

/**
 * What a Mystery Box can hold, weighted. There are no extra lives (owner's call, 15 Dec 2026): the Prayer Wheel Shield is
 * the one second chance, so the draw never wastes a box on a shield you already have, and brings one sooner when the
 * monkeys are close.
 * base: the timed powers' own weights. chase: 0..1, how close the monkeys are. shielded: the shield is up.
 * dalbhatOk: a Dal Bhat jackpot is allowed (spacing).
 */
export function boxWeights(base, { chase = 0, shielded = false, dalbhatOk = false, overdue = false } = {}) {
  const w = { ...base };
  w.achar = 1.6;
  if (shielded) w.shield = 0; else if (chase > 0.3) w.shield *= 2;
  w.dalbhat = overdue ? 3 : dalbhatOk ? 0.3 : 0;
  return w;
}

/** The score multiplier for running clean: metres since you last touched anything (a close call counts as 60 m more). */
export const FLOW_STEPS = [400, 1000, 2000, 3500];
export const flowMult = (clean) => 1 + FLOW_STEPS.filter((m) => clean >= m).length;
