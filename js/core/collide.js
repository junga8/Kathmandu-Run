// Collision tests between the runner and lane obstacles. Distances are metres along the track (d),
// across the road (x) and up (y). The runner occupies 0.8 m of track and 0.6 m of width.

export const PLAYER_HALF_D = 0.4;
export const PLAYER_HALF_X = 0.3;

export const overlapX = (ox, px, hw) => Math.abs(ox - px) < hw + PLAYER_HALF_X;
export const overlapD = (od, len, pd) => pd + PLAYER_HALF_D > od - len / 2 && pd - PLAYER_HALF_D < od + len / 2;
export const overlapY = (py, ph, y0, y1) => py < y1 && py + ph > y0;

/** Height of a ramp of length `len` rising to `top`, `pd - d0` metres along it. */
export const rampHeight = (pd, d0, len, top) => ((pd - d0) / len) * top;

/**
 * How the runner ran into an obstacle, judged from last frame's overlap.
 * - 'side': already alongside it (track overlap) and moved across into it → a stumble
 * - 'land': came down on top of it → a stumble
 * - 'head': ran into its front → a crash
 * `lateralOffset` is how far the runner still is from the centre of its target lane.
 */
export function classifyHit(prevX, prevD, lateralOffset) {
  if (prevD && !prevX) return 'side';
  if (prevX && prevD) return 'land';
  if (!prevX && !prevD) return Math.abs(lateralOffset) > 0.25 ? 'side' : 'head';
  return 'head';
}
