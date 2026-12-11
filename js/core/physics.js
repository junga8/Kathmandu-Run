// Vertical movement for the runner: gravity, landing, jump buffering, coyote time and variable jump height.
// Pure functions on a plain state object, so they can be unit-tested without Three.js.

/** Default tuning. The game sets coyote time and hold-to-jump-higher in js/game/01-base.js. */
export const JUMP = {
  gravity: 28,     // m/s²
  jumpV: 9.4,      // m/s → apex ≈ 1.58 m
  buffer: 0.15,    // s: a jump pressed this long before landing still fires
  coyote: 0,       // s: a jump pressed this long after leaving a ledge still fires
  holdGravity: 1,  // gravity multiplier while the jump key is held and you are rising (<1 = hold to jump higher)
  cut: 0,          // 0..1: share of upward speed removed when the jump key is released early
  stepUp: 0.3,     // m: ground drops larger than this make you fall instead of snapping down
};

/** Highest point of a jump with launch speed v and gravity g. */
export const apexHeight = (v, g) => (v * v) / (2 * g);

/** Creates the vertical state used by the step functions. */
export function createBody() {
  return { y: 0, vy: 0, grounded: true, jumpBuf: 0, coyoteT: 0, held: false };
}

function launch(b, cfg, mult) {
  b.vy = cfg.jumpV * mult; b.grounded = false; b.coyoteT = 0; b.jumpBuf = 0; b.held = true;
}

/**
 * Asks for a jump. Jumps now if standing or inside the coyote window; otherwise buffers it.
 * Returns true if the jump happened immediately.
 */
export function requestJump(b, cfg = JUMP, mult = 1) {
  if (b.grounded || b.coyoteT > 0) { launch(b, cfg, mult); return true; }
  b.jumpBuf = cfg.buffer;
  return false;
}

/** Jump key released: cut the rise short for a lower hop (variable jump height). */
export function releaseJump(b, cfg = JUMP) {
  b.held = false;
  if (!b.grounded && b.vy > 0 && cfg.cut > 0) b.vy *= 1 - cfg.cut;
}

/**
 * Advances the body by dt over ground height `ground`.
 * Returns 0 = nothing, 1 = landed, 2 = landed and a buffered jump fired.
 */
export function stepVertical(b, ground, dt, cfg = JUMP, mult = 1) {
  let result = 0;
  if (!b.grounded) {
    // exact projectile step, so the jump height is the same at any frame rate
    const g = b.held && b.vy > 0 && cfg.holdGravity ? cfg.gravity * cfg.holdGravity : cfg.gravity;
    b.y += b.vy * dt - 0.5 * g * dt * dt;
    b.vy -= g * dt;
    if (b.y <= ground) {
      b.y = ground; b.vy = 0; b.grounded = true; result = 1;
      if (b.jumpBuf > 0) { launch(b, cfg, mult); result = 2; }
    }
  } else if (b.y > ground + cfg.stepUp) {
    b.grounded = false; b.coyoteT = cfg.coyote;       // ran off a ledge: start the coyote window
  } else {
    b.y = ground;
  }
  b.jumpBuf = Math.max(0, b.jumpBuf - dt);
  b.coyoteT = Math.max(0, b.coyoteT - dt);
  return result;
}
