// The way through the city. Every round visits every place once, but in a new order each time, so no two runs are the
// same loop: the place you start from comes first, Thamel at night always closes the round, and Thamel at dawn opens the
// next one. Plain data in, plain data out (the tests use a seeded random source).
import { makeRand } from './rng.js';

/** True when two places look or play alike, so they should not follow one another. */
export function alike(a, b) {
  return a.zone === b.zone || (a.like || []).some((k) => (b.like || []).includes(k));
}

/**
 * One round of the city.
 * @param stages  the places: { id, zone, like, hard, tod } (the last one is the night that closes a round)
 * @param o.first id of the place this round starts from (default: the first in the list)
 * @param o.classic keep the order the places are listed in (a player's first run)
 * @param o.avoid id of a place that should not come second (it did last time)
 * @returns [{ i, tod }]: i is the place's index, tod the time of day (0-1) it is seen at
 */
export function planRound(stages, o = {}, r = Math.random) {
  const R = makeRand(r), last = stages.length - 1, open = 0;
  const first = Math.max(0, stages.findIndex((s) => s.id === (o.first || stages[open].id)));
  if (first === last) return [{ i: last, tod: stages[last].tod }];
  const rest = stages.map((_, i) => i).filter((i) => i !== first && i !== last && i !== open);
  let order = rest;
  if (!o.classic) {
    let low = Infinity;
    for (let n = 0; n < 60 && low > 0; n++) {
      const t = [first, ...R.shuffle(rest.slice()), last];
      let bad = 0;
      for (let k = 1; k < t.length; k++) if (alike(stages[t[k - 1]], stages[t[k]])) bad += k < 4 ? 3 : 2;
      if (stages[t[1]].hard) bad += 1;                       // ease into a run
      if (o.avoid && stages[t[1]].id === o.avoid) bad += 2;
      if (bad < low) { low = bad; order = t.slice(1, -1); }
    }
  }
  const all = [first, ...order, last], day = stages.map((s) => s.tod).sort((a, b) => a - b);
  // the day runs from morning to night over the round, whatever the order: each place gets the hour of its turn
  return all.map((i, k) => ({ i, tod: i === last ? stages[last].tod : day[Math.round((k * (day.length - 1)) / (all.length - 1))] }));
}

/**
 * Picks which quarters of a place this visit goes through, and where along it.
 * @param pool  the place's quarters: { id, len, cover } (cover: a roof over the road, kept clear of every landmark)
 * @param o.from, o.to the stretch they may use (m from the start of the place); o.n how many; o.side, o.over: landmarks
 *              beside the road and across it, as [from, to] pairs. A roofed quarter keeps clear of both, the rest only of `over`.
 * @returns [{ q, a, b }] in running order, never overlapping
 */
export function planQuarters(pool, o, r = Math.random) {
  const R = makeRand(r), out = [], left = R.shuffle(pool.slice()), n = Math.min(o.n, pool.length), room = (o.to - o.from) / n;
  const clear = (a, b, list, m) => list.every(([x, y]) => b < x - m || a > y + m);
  let roofed = false; const sureAt = pool.some((q) => q.sure) ? R.randi(0, n - 1) : -1;   // sure: this one is always among them
  for (let k = 0; k < n; k++) {
    const lo = o.from + k * room, hi = lo + room; if (sureAt >= 0) left.sort((p, q) => (k >= sureAt ? 1 : -1) * ((q.sure ? 1 : 0) - (p.sure ? 1 : 0)));
    for (let j = 0; j < left.length; j++) {
      const q = left[j], len = Math.min(q.len, hi - lo - 12);
      if (q.cover && (roofed || len < q.len)) continue;
      let at = -1;
      for (let t = 0; t < 14 && at < 0; t++) {
        const a = k === 0 && t === 0 ? lo : R.rand(lo, hi - len - 6);   // the first one greets you as you arrive
        if (clear(a, a + len, o.over || [], 6) && (!q.cover || clear(a, a + len, o.side || [], 8))) at = a;
      }
      if (at < 0) continue;
      out.push({ q, a: at, b: at + len }); left.splice(j, 1); roofed = roofed || !!q.cover; break;
    }
  }
  return out;
}
