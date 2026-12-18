// Unit tests for the pure game logic in js/core. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {
  boxWeights, grantLives, MAX_LIVES, mulberry32, makeRand,
  JUMP, apexHeight, createBody, requestJump, releaseJump, stepVertical,
  classifyHit, overlapX, overlapD, overlapY, rampHeight,
  tickTimers, createCombo, comboHit, comboReset, flowMult, planRound, planQuarters, alike,
  MOMO_TYPES, rollMomoType, momoPoints, nextStreak, crossedMultiple,
  SAVE_KEY, BACKUP_KEY, CORRUPT_KEY, defaults, migrate, loadSave, writeSave,
  planRow, planSetPiece, checkPassable, LEN, PASS, DRIVES, TRAFFIC, PLACE_TRAFFIC, driveStart, planLevelPiece, levelStars, levelUnlocked,
  WARDROBE, outfitKey, outfitOf, FEST_SEASONS, festivalOn, CLOTHES, FOR_MEN, FOR_WOMEN, suits, wearing,
} from '../js/core/index.js';

const DT = 1 / 120;
const simulate = (b, cfg, seconds, ground = 0, onStep) => {
  let peak = b.y;
  for (let t = 0; t < seconds; t += DT) { stepVertical(b, ground, DT, cfg); peak = Math.max(peak, b.y); if (onStep) onStep(t); }
  return peak;
};

// ---------------------------------------------------------------- physics
test('jump reaches the designed apex and lands', () => {
  const b = createBody();
  assert.equal(requestJump(b, JUMP), true);
  const peak = simulate(b, JUMP, 1.2);
  assert.ok(Math.abs(peak - apexHeight(JUMP.jumpV, JUMP.gravity)) < 0.02, `peak ${peak}`);
  assert.equal(b.grounded, true);
  assert.equal(b.y, 0);
});

test('a jump pressed in the air is buffered and fires on landing', () => {
  const b = createBody();
  requestJump(b, JUMP);
  simulate(b, JUMP, 0.6);                      // nearly down again
  assert.equal(b.grounded, false);
  assert.equal(requestJump(b, JUMP), false);   // too early: buffered
  let fired = false;
  for (let t = 0; t < 0.15; t += DT) if (stepVertical(b, 0, DT, JUMP) === 2) fired = true;
  assert.ok(fired, 'buffered jump fired on landing');
  assert.ok(b.vy > 0);
});

test('a buffered jump expires after the buffer window', () => {
  const b = createBody(); b.grounded = false; b.y = 3; b.vy = 0;
  requestJump(b, JUMP);
  for (let t = 0; t < JUMP.buffer + 0.05; t += DT) { b.vy = 0; b.y = 3; stepVertical(b, 0, DT, JUMP); }
  assert.equal(b.jumpBuf, 0);
});

test('coyote time lets you jump just after running off a ledge', () => {
  const cfg = { ...JUMP, coyote: 0.1 };
  const b = createBody(); b.y = 2.3;            // on a bus roof
  stepVertical(b, 0, DT, cfg);                  // the roof ends
  assert.equal(b.grounded, false);
  stepVertical(b, 0, 0.05, cfg);
  assert.equal(requestJump(b, cfg), true, 'still inside the coyote window');
  const late = createBody(); late.y = 2.3;
  stepVertical(late, 0, DT, cfg); stepVertical(late, 0, 0.15, cfg);
  assert.equal(requestJump(late, cfg), false, 'coyote window has closed');
});

test('holding jump goes higher; a tap keeps the standard height (variable jump)', () => {
  const cfg = { ...JUMP, holdGravity: 0.79 };
  const held = createBody(); requestJump(held, cfg);
  const heldPeak = simulate(held, cfg, 1.4);
  const tap = createBody(); requestJump(tap, cfg); releaseJump(tap, cfg);
  const tapPeak = simulate(tap, cfg, 1.4);
  assert.ok(Math.abs(tapPeak - apexHeight(JUMP.jumpV, JUMP.gravity)) < 0.02, `tap ${tapPeak}`);
  assert.ok(Math.abs(heldPeak - apexHeight(JUMP.jumpV, JUMP.gravity * 0.79)) < 0.03, `held ${heldPeak}`);
  assert.ok(heldPeak > 1.95, `held ${heldPeak}`);
});

test('a jump multiplier raises the jump (Dal Bhat Power: +25% height)', () => {
  const b = createBody(); requestJump(b, JUMP, Math.sqrt(1.25)); releaseJump(b, JUMP);
  const peak = simulate(b, JUMP, 1.4);
  assert.ok(Math.abs(peak - 1.25 * apexHeight(JUMP.jumpV, JUMP.gravity)) < 0.02, `peak ${peak}`);
});

test('releasing early with a cut gives a short hop', () => {
  const cfg = { ...JUMP, cut: 0.55 };
  const tap = createBody(); requestJump(tap, cfg); stepVertical(tap, 0, 0.05, cfg); releaseJump(tap, cfg);
  assert.ok(simulate(tap, cfg, 1.2) < apexHeight(JUMP.jumpV, JUMP.gravity) * 0.7);
});

test('standing on a ramp snaps up; dropping more than stepUp makes you fall', () => {
  const b = createBody();
  stepVertical(b, 0.2, DT, JUMP); assert.equal(b.y, 0.2); assert.equal(b.grounded, true);
  b.y = 2.3; stepVertical(b, 0, DT, JUMP); assert.equal(b.grounded, false);
});

// ---------------------------------------------------------------- collisions
test('hit classification', () => {
  assert.equal(classifyHit(true, false, 0), 'head');   // same lane, reached its front
  assert.equal(classifyHit(false, true, 0.5), 'side'); // already alongside, moved across
  assert.equal(classifyHit(true, true, 0), 'land');    // came down on top
  assert.equal(classifyHit(false, false, 0.6), 'side');
  assert.equal(classifyHit(false, false, 0.1), 'head');
});

test('overlap helpers and ramp height', () => {
  assert.ok(overlapX(2.2, 2.2, 0.85)); assert.ok(!overlapX(2.2, 0, 0.85));
  assert.ok(overlapD(100, 3.3, 98.6)); assert.ok(!overlapD(100, 3.3, 97));
  assert.ok(overlapY(0, 1.6, 0, 2)); assert.ok(!overlapY(1.2, 0.7, 0, 1.0)); // sliding under / jumping over
  assert.equal(rampHeight(102, 100, 4, 2.3), 1.15);
});

// ---------------------------------------------------------------- power-ups
test('timers count down and report what expired', () => {
  const t = { chiya: 0.05, magnet: 3, shield: 0 };
  const out = tickTimers(t, 0.1, []);
  assert.deepEqual(out, ['chiya']);
  assert.equal(t.chiya, 0); assert.ok(Math.abs(t.magnet - 2.9) < 1e-9); assert.equal(t.shield, 0);
  const reused = [];
  assert.equal(tickTimers(t, 3, reused), reused);
  assert.deepEqual(reused, ['magnet']);
});

test('smash combo climbs x2..x8 and resets', () => {
  const c = createCombo(8);
  assert.equal(comboHit(c), 2); assert.equal(comboHit(c), 3);
  for (let i = 0; i < 10; i++) comboHit(c);
  assert.equal(c.mult, 8);
  comboReset(c); assert.equal(c.mult, 1); assert.equal(c.n, 0);
});

test('the shield never runs out by itself, and clean running multiplies the score', () => {
  const t = { shield: Infinity, chiya: 6 };
  for (let i = 0; i < 1000; i++) tickTimers(t, 1);
  assert.equal(t.shield, Infinity); assert.equal(t.chiya, 0);
  assert.equal(flowMult(0), 1); assert.equal(flowMult(400), 2); assert.equal(flowMult(99999), 5);
});

// ---------------------------------------------------------------- the way through the city
const CITY = [['start', 'thamel', 0.13], ['asan', 'asan', 0.2, ['old']], ['putali', 'newroad', 0.28], ['bandh', 'newroad', 0.31], ['basantapur', 'basantapur', 0.34, ['square']], ['patan', 'patan', 0.4, ['square', 'old']],
  ['kalanki', 'ring', 0.46, ['ring']], ['swayambhu', 'swayambhu', 0.54, ['hill']], ['raniban', 'raniban', 0.57, ['hill', 'ring']], ['pashupati', 'pashupati', 0.625], ['dharahara', 'newroad', 0.665], ['samakhusi', 'thamel', 0.7], ['boudha', 'boudha', 0.76], ['thamel', 'thamel', 0.82]]
  .map(([id, zone, tod, like]) => ({ id, zone, tod, like, hard: id === 'kalanki' || id === 'samakhusi' }));
test('every round of the city visits each place once, in a new order, from morning to night', () => {
  const r = mulberry32(77), seen = new Set(); let twins = 0, hard = 0;
  for (let i = 0; i < 400; i++) {
    const w = planRound(CITY, {}, r), ids = w.map((q) => CITY[q.i].id);
    assert.equal(ids.length, 14); assert.equal(new Set(ids).size, 14); assert.equal(ids[0], 'start'); assert.equal(ids[13], 'thamel');
    for (let k = 1; k < w.length; k++) { assert.ok(w[k].tod > w[k - 1].tod, 'the day never goes back'); if (alike(CITY[w[k - 1].i], CITY[w[k].i])) twins++; }
    if (CITY[w[1].i].hard) hard++; seen.add(ids.join());
  }
  assert.ok(seen.size > 390, `only ${seen.size} different ways`); assert.equal(twins, 0, 'two places alike in a row'); assert.equal(hard, 0);
  assert.deepEqual(planRound(CITY, { classic: true }, r).map((q) => q.i), CITY.map((_, i) => i));
});
test('a round can start from any place; one that starts from Thamel at night goes straight on to the dawn', () => {
  const r = mulberry32(78);
  for (const c of CITY.slice(1, -1)) { const w = planRound(CITY, { first: c.id }, r), ids = w.map((q) => CITY[q.i].id); assert.equal(ids[0], c.id); assert.equal(ids.at(-1), 'thamel'); assert.equal(ids.length, 13); assert.equal(new Set(ids).size, 13); assert.equal(w[0].tod, 0.13); }
  assert.deepEqual(planRound(CITY, { first: 'thamel' }, r), [{ i: 13, tod: 0.82 }]);
  let same = 0; for (let i = 0; i < 300; i++) if (CITY[planRound(CITY, { avoid: 'asan' }, r)[1].i].id === 'asan') same++; assert.equal(same, 0);
});
test('quarters stay inside their place, never overlap, and a roof keeps clear of every landmark', () => {
  const r = mulberry32(79), pool = [{ id: 'a', len: 120 }, { id: 'b', len: 110 }, { id: 'c', len: 130 }, { id: 'p', len: 48, cover: true }, { id: 'u', len: 84, cover: true }];
  const side = [[190, 211], [363, 381], [447, 477]], over = [[168, 172]], used = new Set(); let roofs = 0;
  for (let i = 0; i < 500; i++) {
    const qs = planQuarters(pool, { from: 26, to: 710, n: 3, side, over }, r); let end = 0;
    for (const { q, a, b } of qs) {
      assert.ok(a >= Math.max(26, end) && b <= 710); end = b; used.add(q.id);
      const hits = (list) => list.some(([x, y]) => b > x && a < y); assert.ok(!hits(over)); if (q.cover) { roofs++; assert.ok(!hits(side)); assert.equal(b - a, q.len); }
    }
    assert.ok(qs.filter((x) => x.q.cover).length <= 1); assert.ok(qs.length >= 2, 'too few'); assert.equal(new Set(qs.map((x) => x.q.id)).size, qs.length);
  }
  assert.equal(used.size, 5); assert.ok(roofs > 100);
});

// ---------------------------------------------------------------- scoring
test('momo varieties and streaks', () => {
  assert.equal(rollMomoType(0.005), 3); assert.equal(rollMomoType(0.05), 2); assert.equal(rollMomoType(0.1), 1); assert.equal(rollMomoType(0.5), 0);
  assert.equal(momoPoints(3, 2), MOMO_TYPES[3].pts * 2);
  assert.equal(nextStreak(10, 0.5, 0), 11);
  assert.equal(nextStreak(10, 3, 0), 1);
  assert.equal(nextStreak(10, 0.5, 2), 14);   // C-momo adds +3
  assert.ok(crossedMultiple(24, 25)); assert.ok(!crossedMultiple(25, 26)); assert.ok(crossedMultiple(23, 27));
});

// ---------------------------------------------------------------- saves
const memStore = (init = {}) => { const m = { ...init }; return { get: (k, d) => (k in m ? m[k] : d), set: (k, v) => { m[k] = String(v); }, m }; };

test('a v2 save migrates to v3 without losing progress', () => {
  const v2 = {
    best: 4210, bank: 380, runner: 'boksi', outfit: 'dashain', owned: ['classic', 'dashain', 'pet'], pet: true, tut: true, bill: 7,
    missions: { prog: { dogs10: 4, gold3: 1 }, done: ['run500', 'cut'] },
    set: { music: false, sfx: true, dev: true, saver: false, haptics: true },
  };
  const s = loadSave(memStore({ kd_save_v2: JSON.stringify(v2) }));
  assert.equal(s.v, 3);
  assert.equal(s.best, 4210); assert.equal(s.bank, 380 + 150); assert.equal(s.runner, 'boksi'); assert.equal(s.outfit, 'dashain');
  assert.deepEqual(s.owned, ['classic', 'dashain', 'pet']); assert.equal(s.pet, true); assert.equal(s.tut, true);
  assert.deepEqual(s.outfits, {});   // the shared Dashain outfit is withdrawn: paid back (bank checked in the wardrobe test)
  assert.deepEqual(s.missions.done, ['run500', 'cut']); assert.equal(s.missions.prog.dogs10, 4);
  assert.equal(s.set.music, false); assert.equal(s.set.dev, true);
  assert.equal(s.set.shake, true); assert.equal(s.set.reducedMotion, false);  // new settings get defaults
  assert.deepEqual(s.set.keys.jump, ['ArrowUp', 'w', 'W', ' ']);
  assert.deepEqual(s.levels, {});
});

test('every runner has a wardrobe: a free classic and priced outfits', () => {
  for (const r of ['majid', 'hero', 'biralo', 'shila', 'guddu', 'baloon', 'mota', 'bablue']) {
    const W = WARDROBE[r]; assert.ok(W && W.classic, r); assert.equal(W.classic.price, 0);
    for (const id of Object.keys(W)) { assert.equal(typeof W[id].name, 'string'); assert.ok(W[id].price >= 0); assert.equal(typeof W[id].look, 'object'); }
  }
});

test('the men\'s and women\'s clothes go to the runners they were picked for, and a dress leaves no jeans under it', () => {
  const men = ['majid', 'hero'], women = ['shila', 'biralo'], on = (r, o, c) => suits(r, o, c);
  for (const c of [...FOR_MEN, ...FOR_WOMEN]) { assert.ok(CLOTHES[c], c); for (const r of men) assert.equal(on(r, r === 'hero' ? 'fedora' : 'classic', c), FOR_MEN.includes(c), `${r} ${c}`); for (const r of women) assert.equal(on(r, 'classic', c), FOR_WOMEN.includes(c), `${r} ${c}`); }
  for (const r of [...men, ...women, 'baloon', 'mota', 'bablue']) assert.ok(on(r, 'classic', 'trail'), r);
  const s = { owned: ['classic', 'wear:dragon', 'wear:winter', 'wear:jeans'], wear: { shila: { top: 'dragon', legs: 'jeans' } }, outfits: {} };
  assert.deepEqual(wearing(s, 'shila'), { top: 'dragon' }); s.wear.shila.top = 'winter'; assert.deepEqual(wearing(s, 'shila'), { top: 'winter', legs: 'jeans' });
});

test('no Dhaka Topi for the girls; the men keep it, and a girl who had it on goes bareheaded', () => {
  for (const r of ['shila', 'biralo']) assert.equal(suits(r, 'classic', 'topi'), false, r);
  assert.ok(suits('majid', 'classic', 'topi')); assert.ok(suits('baloon', 'classic', 'topi'));
  const s = { owned: ['classic', 'wear:topi'], wear: { shila: { head: 'topi' }, majid: { head: 'topi' } }, outfits: {} };
  assert.deepEqual(wearing(s, 'shila'), {}); assert.deepEqual(wearing(s, 'majid'), { head: 'topi' });
});

test('outfits bought before wardrobes are paid back: the shared ones are all withdrawn', () => {
  const s = migrate({ runner: 'hero', outfit: 'dashain', owned: ['classic', 'dashain', 'school', 'pet'] });
  assert.ok(!s.owned.some(k => k.startsWith('hero:') || k.startsWith('raju:'))); assert.equal(s.bank, 150 + 300);
  assert.equal(outfitOf(s, 'hero'), 'classic');
  assert.equal(outfitOf(s, 'biralo'), 'classic');
  const again = migrate(JSON.parse(JSON.stringify(s)));   // a new save keeps its own choices
  assert.deepEqual(again.outfits, s.outfits); assert.deepEqual(again.owned, s.owned); assert.equal(again.bank, 450, 'paid back once only');
});

test('an outfit that is not owned or does not exist is never worn', () => {
  const s = migrate({ owned: ['classic'], outfits: { biralo: 'jacket', boksi: 'crown', hero: 7 } });
  assert.equal(outfitOf(s, 'biralo'), 'classic'); assert.equal(outfitOf(s, 'boksi'), 'classic'); assert.equal(s.outfits.hero, undefined);
  s.owned.push(outfitKey('biralo', 'jacket')); assert.equal(outfitOf(s, 'biralo'), 'jacket');
});

test('the first version\'s best score is kept', () => {
  const s = loadSave(memStore({ kd_best: '999' }));
  assert.equal(s.best, 999);
});

test('corrupt or hostile saves fall back to defaults', () => {
  assert.deepEqual(loadSave(memStore({ [SAVE_KEY]: '{not json' })), migrate(null));
  const s = migrate({ best: 'lots', owned: 'everything', set: { music: 'yes', keys: { jump: 'Space' } }, missions: { done: [1, 'cut'] } });
  assert.equal(s.best, 0); assert.deepEqual(s.owned, ['classic']); assert.equal(s.set.music, true);
  assert.deepEqual(s.set.keys.jump, defaults().set.keys.jump); assert.deepEqual(s.missions.done, ['cut']);
});

test('saves round-trip and v3 wins over v2', () => {
  const store = memStore({ kd_save_v2: JSON.stringify({ best: 10 }) });
  const s = loadSave(store); s.best = 77; s.levels.thamel = { stars: 2 }; s.set.keys.jump = ['k'];
  writeSave(store, s);
  const again = loadSave(store);
  assert.equal(again.best, 77); assert.deepEqual(again.levels.thamel, { stars: 2 }); assert.deepEqual(again.set.keys.jump, ['k']);
});

test('a damaged save is restored from the backup and kept for inspection', () => {
  const store = memStore();
  const s = loadSave(store); s.best = 4321; s.bank = 900; assert.equal(writeSave(store, s), true);
  store.m[SAVE_KEY] = '{"best":43';                       // e.g. the browser died mid-write
  const info = {}, again = loadSave(store, info);
  assert.equal(again.best, 4321); assert.equal(again.bank, 900); assert.equal(info.recovered, 'backup');
  assert.equal(store.m[CORRUPT_KEY], '{"best":43');
});

test('a refused write is reported and never replaces the backup', () => {
  const store = memStore(); const s = loadSave(store); s.best = 10; writeSave(store, s);
  const full = { get: store.get, set: (k) => (k === SAVE_KEY ? false : store.set(k)) };
  s.best = 20; assert.equal(writeSave(full, s), false);
  assert.equal(JSON.parse(store.m[BACKUP_KEY]).best, 10);
});

// ---------------------------------------------------------------- fair spawning
function ctx(R, d, overrides = {}) {
  const runSpeed = R.rand(14, 34);
  return {
    d, run: R.rand(0, 6000), diff: (runSpeed - 14) / 20, runSpeed, dist: d - R.rand(120, 150), bonus: R.r() < 0.1,
    rush: R.r() < 0.15, indra: R.r() < 0.1, rainy: R.r() < 0.15, tihar: R.r() < 0.1,
    bikeBlock: [-1e9, -1e9, -1e9], powerDue: R.r() < 0.2, ...overrides,
  };
}

test('10,000 generated rows each leave a way through', () => {
  const R = makeRand(mulberry32(1234));
  let d = 100;
  const bikeBlock = [-1e9, -1e9, -1e9];
  for (let i = 0; i < 10000; i++) {
    const c = ctx(R, d, { bikeBlock });
    const plan = planRow(c, R);
    const res = checkPassable(plan.items);
    assert.ok(res.ok, `row ${i} at d=${d.toFixed(1)} blocked at ${res.at}: ${JSON.stringify(plan.items)}`);
    assert.ok(plan.next > d + plan.rowLen + 16, 'rows keep a reaction gap');
    d = plan.next;
  }
});

test('a cow charges only late in a run (or once you beat your best), never two close together, always with a way through', () => {
  const R = makeRand(mulberry32(4242));
  let d = 100, cows = 0, early = 0, lastCow = -1e9;
  const bikeBlock = [-1e9, -1e9, -1e9], paths = [];
  for (let i = 0; i < 20000; i++) {
    const record = R.r() < 0.3, c = ctx(R, d, { bikeBlock, cowOK: true, record, lastCow: lastCow });
    const plan = planRow(c, R);
    for (const it of plan.items) {
      if (it.k !== 'obs' && it.k !== 'obsC') continue;
      const at = it.k === 'obs' ? it.front : it.center;
      for (const p of paths) assert.ok(!(it.lane === p.lane && at > p.a && at < p.b), `row ${i}: a ${it.type} in the path of a charging cow`);
      if (it.type !== 'cow') continue;
      cows++; assert.equal(it.k, 'obsC'); assert.ok(it.center > it.meet, 'she starts up the road and comes towards you');
      assert.ok(c.diff >= 0.5 || (record && c.diff >= 0.25), `row ${i}: a cow at diff ${c.diff.toFixed(2)}`); if (c.diff < 0.5) early++;
      assert.ok(c.run > 300 && !c.bonus && !c.rush && !c.bandh, `row ${i}: a cow where none belongs`);
      assert.ok(it.meet - lastCow > 420, `row ${i}: two cows ${(it.meet - lastCow).toFixed(0)} m apart`); lastCow = it.meet;
      paths.push({ lane: it.lane, a: it.meet + LEN.cow, b: it.center + LEN.cow });
    }
    const res = checkPassable(plan.items);
    assert.ok(res.ok, `row ${i} at d=${d.toFixed(1)} blocked at ${res.at}: ${JSON.stringify(plan.items)}`);
    d = plan.next;
  }
  assert.ok(cows > 100 && early > 5, `${cows} cows, ${early} early ones`);
  for (const mix of Object.keys(TRAFFIC)) assert.ok(TRAFFIC[mix].cow >= 0, mix);
});

test('a bandh road has no traffic or stalls, and every row still leaves a way through', () => {
  const R = makeRand(mulberry32(5150));
  let d = 100;
  const bikeBlock = [-1e9, -1e9, -1e9], ok = new Set(['dog', 'crowd', 'bricks', 'tyre', 'dognap', 'barrier', 'pothole', 'puddle']);
  for (let i = 0; i < 5000; i++) {
    const plan = planRow(ctx(R, d, { bikeBlock, bandh: true, bonus: false, rush: false, indra: false }), R);
    for (const it of plan.items) if (it.k === 'obs' || it.k === 'obsC') assert.ok(ok.has(it.type), `row ${i}: a ${it.type} on a bandh day`);
    const res = checkPassable(plan.items);
    assert.ok(res.ok, `row ${i} blocked at ${res.at}`);
    d = plan.next;
  }
});

test('each place keeps its own traffic, and every row still leaves a way through', () => {
  const never = { lanes: ['microbus', 'sajha', 'ramp'], old: ['microbus', 'sajha', 'ramp', 'taxi'], quiet: ['microbus', 'sajha', 'ramp', 'taxi', 'tempo', 'bike', 'matwala'] };
  for (const [mix, bad] of Object.entries(never)) {
    const R = makeRand(mulberry32(31 + bad.length));
    let d = 100; const bikeBlock = [-1e9, -1e9, -1e9];
    for (let i = 0; i < 3000; i++) {
      const plan = planRow(ctx(R, d, { bikeBlock, traffic: mix, bandh: false }), R);
      for (const it of plan.items) if (it.k === 'obs' || it.k === 'obsC') assert.ok(!bad.includes(it.type), `${mix} row ${i}: a ${it.type}`);
      const res = checkPassable(plan.items);
      assert.ok(res.ok, `${mix} row ${i} blocked at ${res.at}`);
      d = plan.next;
    }
  }
  for (const id of Object.keys(PLACE_TRAFFIC)) assert.ok(TRAFFIC[PLACE_TRAFFIC[id]], id);
});

test('traffic drives in along a clear lane: no later row puts anything in its path', () => {
  const R = makeRand(mulberry32(777));
  let d = 100;
  const bikeBlock = [-1e9, -1e9, -1e9], sweeps = [];
  let drivers = 0, parked = 0;
  for (let i = 0; i < 10000; i++) {
    const c = ctx(R, d, { bikeBlock });
    const plan = planRow(c, R);
    for (const it of plan.items) {
      if (it.k !== 'obs' && it.k !== 'obsC') continue;
      const at = it.k === 'obs' ? it.front : it.center;
      for (const s of sweeps) assert.ok(!(it.lane === s.lane && at > s.a && at < s.b), `row ${i}: ${it.type} at ${at.toFixed(1)} sits in the path of a ${s.type} driving in from ${s.b.toFixed(1)}`);
    }
    for (const it of plan.items) if (it.k === 'obs' && DRIVES[it.type]) {
      if (it.parked) { parked++; continue; }
      drivers++; sweeps.push({ type: it.type, lane: it.lane, a: it.front + LEN[it.type], b: driveStart(it.type, it.front, it.front - c.dist, c.runSpeed) + LEN[it.type] });
    }
    d = plan.next;
  }
  assert.ok(drivers > 1000 && parked > 50, `drivers ${drivers}, parked ${parked}`);
});

test('set pieces (police, andolan, traffic jam) always leave a way through', () => {
  const R = makeRand(mulberry32(99));
  for (let i = 0; i < 1000; i++) {
    for (const type of ['police', 'andolan', 'jam']) {
      const bikeBlock = R.r() < 0.3 ? [R.rand(0, 300), -1e9, -1e9] : [-1e9, -1e9, -1e9];
      const plan = planSetPiece(type, { d0: 200, runSpeed: R.rand(14, 34), bikeBlock }, R);
      const res = checkPassable(plan.items);
      assert.ok(res.ok, `${type} #${i} blocked at ${res.at}`);
      assert.ok(plan.endD > 200 && plan.next >= plan.endD - 10);
    }
  }
});

test('the fairness checker does catch a wall', () => {
  const wall = [0, 1, 2].map((lane) => ({ k: 'obs', type: 'tempo', lane, front: 50 }));
  assert.equal(checkPassable(wall).ok, false);
  const rampWay = [{ k: 'obs', type: 'tempo', lane: 0, front: 50 }, { k: 'obs', type: 'tempo', lane: 1, front: 50 },
    { k: 'obs', type: 'ramp', lane: 2, front: 48 }, { k: 'obs', type: 'microbus', lane: 2, front: 52 }];
  assert.equal(checkPassable(rampWay).ok, true);
  const noRampBus = rampWay.slice(0, 2).concat({ k: 'obs', type: 'microbus', lane: 2, front: 50 });
  assert.equal(checkPassable(noRampBus).ok, false);
  assert.equal(LEN.microbus, 5.4);
});

// ---------------------------------------------------------------- levels
test('level stars: finish, momo share, no hits', () => {
  assert.equal(levelStars({ finished: false, momoGot: 100, momoTotal: 100, hits: 0 }), 0);
  assert.equal(levelStars({ finished: true, momoGot: 10, momoTotal: 100, hits: 3 }), 1);
  assert.equal(levelStars({ finished: true, momoGot: 60, momoTotal: 100, hits: 1 }), 2);
  assert.equal(levelStars({ finished: true, momoGot: 59, momoTotal: 100, hits: 0 }), 2);
  assert.equal(levelStars({ finished: true, momoGot: 80, momoTotal: 100, hits: 0 }), 3);
  assert.equal(levelStars({ finished: true, momoGot: 0, momoTotal: 0, hits: 0 }), 2);
});

test('levels unlock in order', () => {
  const order = ['thamel', 'kalanki', 'swayambhu'];
  assert.ok(levelUnlocked({}, order, 'thamel'));
  assert.ok(!levelUnlocked({}, order, 'kalanki'));
  assert.ok(levelUnlocked({ thamel: { stars: 1 } }, order, 'kalanki'));
  assert.ok(!levelUnlocked({ thamel: { stars: 1 } }, order, 'swayambhu'));
  assert.ok(!levelUnlocked({}, order, 'patan'));
});

test('Swayambhu set pieces always leave a way through (springs over chaitya walls, wheel pads)', () => {
  const R = makeRand(mulberry32(7));
  for (let i = 0; i < 2000; i++) {
    const plan = planLevelPiece(R.r() < 0.5 ? 'springwall' : 'wheels', { d0: 300, runSpeed: R.rand(14, 30) }, R);
    assert.ok(checkPassable(plan.items).ok, JSON.stringify(plan.items));
    assert.ok(plan.next > 300);
  }
  const wallOnly = [0, 1, 2].map((lane) => ({ k: 'obs', type: 'chaitya', lane, front: 50 }));
  assert.equal(checkPassable(wallOnly).ok, false, 'a chaitya wall without a spring is a dead end');
});

// ---------------------------------------------------------------- Phase 4 levels
test('unlocks survive new levels being added in between', () => {
  const order = ['thamel', 'asan', 'putali', 'kalanki', 'patan'];
  assert.ok(levelUnlocked({ thamel: { stars: 1 } }, order, 'asan'));
  assert.ok(!levelUnlocked({ thamel: { stars: 1 } }, order, 'putali'));
  assert.ok(levelUnlocked({ kalanki: { stars: 2 } }, order, 'kalanki'));          // finished it before asan existed
  assert.ok(levelUnlocked({ kalanki: { stars: 2 } }, order, 'putali'));           // a later level is done
  assert.ok(levelUnlocked({ kalanki: { stars: 2 } }, order, 'patan'));             // patan follows kalanki
});

test('every Phase 4 set piece leaves a way through', () => {
  const R = makeRand(mulberry32(4242));
  for (const kind of ['porters', 'shutters', 'rooftops', 'dhara', 'laundry', 'tanks', 'springwall', 'wheels', 'cricket', 'tyres', 'sitin']) {
    for (let i = 0; i < 2000; i++) {
      const p = planLevelPiece(kind, { d0: 100, runSpeed: R.rand(14, 30) }, R);
      for (const it of p.items) if (it.k === 'obs' || it.k === 'obsC') assert.ok(it.type in LEN && it.type in PASS, `${kind}: unknown ${it.type}`);
      const r = checkPassable(p.items);
      assert.ok(r.ok, `${kind} #${i} blocked at ${r.at}`);
      assert.ok(p.next > 100, `${kind} has no spacing`);
    }
  }
});

test('a porter blocks both lanes it sways across', () => {
  const items = [{ k: 'obs', type: 'porter', lane: 0, to: 1, front: 10 }, { k: 'obs', type: 'tempo', lane: 2, front: 9 }];
  assert.equal(checkPassable(items).ok, false);
});

test('pagoda roofs chain across jumpable gaps, but not long ones', () => {
  const wall = (x) => [{ k: 'obs', type: 'tempo', lane: 1, front: 0 }, { k: 'obs', type: 'tempo', lane: 2, front: 0 },
    { k: 'obs', type: 'tempo', lane: 1, front: 4 }, { k: 'obs', type: 'tempo', lane: 2, front: 4 },
    { k: 'obs', type: 'tempo', lane: 1, front: 8 }, { k: 'obs', type: 'tempo', lane: 2, front: 8 },
    { k: 'obs', type: 'steps', lane: 0, front: -4 }, { k: 'obs', type: 'pagoda', lane: 0, front: 0 }, { k: 'obs', type: 'pagoda', lane: 0, front: 5 + x }];
  assert.ok(checkPassable(wall(2.5)).ok);
  assert.ok(!checkPassable(wall(6)).ok);
});

test('a Mystery Box never wastes itself on a shield you have, and brings one when the monkeys are close', () => {
  const base = { shield: 3, chiya: 2, magnet: 3 }, share = (w, k) => w[k] / Object.values(w).reduce((a, b) => a + b, 0);
  const calm = boxWeights(base), chased = boxWeights(base, { chase: 0.8 }), safe = boxWeights(base, { shielded: true, chase: 0.8 });
  assert.equal(safe.shield, 0); assert.ok(share(chased, 'shield') > share(calm, 'shield') + 0.1);
  assert.equal(calm.dalbhat, 0, 'no Dal Bhat while one is too recent'); assert.ok(boxWeights(base, { dalbhatOk: true }).dalbhat > 0);
  assert.ok(share(boxWeights(base, { overdue: true }), 'dalbhat') > 0.2, 'overdue: much likelier');
  assert.deepEqual(Object.keys(calm).sort(), ['chiya', 'dalbhat', 'magnet', 'shield'], 'no achar, lives or kites in the box'); assert.equal(base.shield, 3);
  assert.ok(share(boxWeights(base, { dalbhatOk: true }), 'dalbhat') < 0.05, 'Dal Bhat stays rare in a box');
});

test('extra lives never go past the cap or below none', () => {
  assert.equal(grantLives(0, 3), 3); assert.equal(grantLives(4, 1), 5); assert.equal(grantLives(MAX_LIVES, 1), MAX_LIVES);
  assert.equal(grantLives(0, 9), MAX_LIVES); assert.equal(grantLives(1, -1), 0); assert.equal(grantLives(0, -1), 0);
});

test('Raju is gone: every outfit bought for him is paid back, once', () => {
  const s = migrate({ bank: 10, runner: 'raju', owned: ['classic', 'raju:dashain', 'raju:school', 'raju:trekker', 'raju:dusty', 'hero:disco'], outfits: { raju: 'trekker', hero: 'disco' } });
  assert.equal(s.bank, 10 + 150 + 300 + 500 + 400 + 150); assert.deepEqual(s.owned, ['classic']); assert.equal(outfitOf(s, 'hero'), 'classic');
  assert.equal(migrate(JSON.parse(JSON.stringify(s))).bank, s.bank);
  assert.equal(defaults().runner, 'majid');
});

test('the withdrawn Biralo Didi and Zombie add-ons are refunded', () => {
  const s = migrate({ bank: 10, owned: ['classic', 'biralo:scarf', 'boksi:garland', 'biralo:jacket'], outfits: { biralo: 'scarf', boksi: 'garland' } });
  assert.equal(s.bank, 10 + 150 + 250);
  assert.deepEqual(s.owned.filter(k => k.includes(':')), ['biralo:jacket']);
  assert.equal(outfitOf(s, 'biralo'), 'classic'); assert.equal(outfitOf(s, 'boksi'), 'classic');
  assert.equal(migrate(JSON.parse(JSON.stringify(s))).bank, s.bank, 'refunded once only');
});

test('Rajesh Dai has two outfits, the daura suruwal and the suit; the withdrawn ones are refunded', () => {
  assert.deepEqual(Object.keys(WARDROBE.hero).sort(), ['classic', 'fedora']); assert.equal(WARDROBE.hero.classic.name, 'Daura Suruwal');
  const d = migrate({ bank: 0, owned: ['classic', 'hero:disco', 'hero:fedora'], outfits: { hero: 'disco' } });
  assert.equal(d.bank, 150); assert.deepEqual(d.owned, ['classic', 'hero:fedora']); assert.equal(outfitOf(d, 'hero'), 'classic');
  const s = migrate({ bank: 0, owned: ['classic', 'hero:denim', 'hero:inspector', 'hero:fedora'], outfits: { hero: 'inspector' } });
  assert.equal(s.bank, 800); assert.deepEqual(s.owned, ['classic', 'hero:fedora']);
  assert.equal(outfitOf(s, 'hero'), 'classic');
  assert.equal(migrate(JSON.parse(JSON.stringify(s))).bank, 800, 'refunded once only');
});

test('the festival calendar names the festival in season, and windows never overlap', () => {
  assert.equal(festivalOn(new Date(2027, 2, 6)), 'shivaratri');     // Maha Shivaratri, 6 Mar 2027
  assert.equal(festivalOn(new Date(2027, 3, 14)), 'newyear');       // 1 Baisakh 2084
  assert.equal(festivalOn(new Date(2027, 1, 7)), 'losar');
  assert.equal(festivalOn(new Date(2027, 9, 29)), 'tihar');
  assert.equal(festivalOn(new Date(2026, 11, 13)), null);
  const days = FEST_SEASONS.map(([, a, b]) => [a, b]).sort();
  for (let i = 1; i < days.length; i++) assert.ok(days[i][0] > days[i - 1][1], `${days[i][0]} overlaps`);
  for (const [, a, b] of FEST_SEASONS) for (const x of [a, b]) assert.match(x, /^\d{4}-\d\d-\d\d$/);
});

test('Shivaratri: the kids\' rope appears in single rows and every row still leaves a way through', () => {
  const R = makeRand(mulberry32(206));
  let d = 100, ropes = 0; const bikeBlock = [-1e9, -1e9, -1e9];
  for (let i = 0; i < 3000; i++) {
    const plan = planRow(ctx(R, d, { bikeBlock, rope: true, bandh: false }), R);
    ropes += plan.items.filter((it) => it.type === 'rope').length;
    const res = checkPassable(plan.items);
    assert.ok(res.ok, `row ${i} blocked at ${res.at}`);
    d = plan.next;
  }
  assert.ok(ropes > 200, `only ${ropes} ropes`);
  assert.equal(PASS.rope, 'slide');
});

test('the offline cache, the page and the files on disk belong to the same release', () => {
  const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const sw = read('sw.js'), list = [...sw.slice(0, sw.indexOf('];')).matchAll(/'([^']+\.[a-z0-9]+)'/g)].map((m) => m[1]);
  assert.equal(/boot\.js\?v=(\w+)/.exec(read('index.html'))[1], /momo-run-v(\w+)/.exec(sw)[1]);
  assert.deepEqual(list.filter((f) => !existsSync(new URL('../' + f, import.meta.url))), []);
  const names = /var GAME = \[([\s\S]*?)\]/.exec(read('js/boot.js'))[1].match(/'([^']+)'/g).map((q) => `js/game/${q.slice(1, -1)}.js`);
  assert.deepEqual(names.filter((f) => !list.includes(f)), []);
});
