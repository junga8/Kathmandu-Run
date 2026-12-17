// The fair pattern generator. It plans what to place on the road (obstacles, momo lines, pickups)
// as plain data, and the game turns the plan into objects. Keeping it pure means the fairness rule
// (every row leaves the player a way through) can be tested on thousands of seeded rows.
//
// Plan items:
//   {k:'obs',  type, lane, front, parked?}   obstacle whose front edge is at d = front (parked: a vehicle that stays put)
//   {k:'obsC', type, lane, center, meet?, x?} obstacle placed by its centre (meet = where a moving one meets you)
//   {k:'line', lane, d0, n, y, gap}          a line of momos
//   {k:'arc',  lane, dc}                     momos arcing over a jumpable obstacle
//   {k:'momo', lane, d, y, type}             a single momo
//   {k:'pick', what, lane, d}                pickup: 'power' | 'marigold'
//   {k:'officer', lane, center, sideX}       traffic police on his podium (decoration)

export const BLOCKERS = ['tempo', 'tempo', 'taxi'];   // no cows standing in the road: Kathmandu's roads are traffic (a cow only comes charging: planRow)
/** A bandh: no traffic and no stalls open, only police barricades, street dogs, a knot of protesters, bricks and burning tyres in the road
 *  (the protesters themselves come in the set pieces: each group of them is three motion-capture people). */
export const BANDH_SINGLE = ['dog', 'bricks', 'tyre', 'dognap', 'barrier', 'pothole'], BANDH_BLOCK = ['barrier', 'barrier', 'crowd'], BANDH_JUMP = ['dog', 'bricks', 'tyre', 'pothole', 'dognap'];
export const JUMPERS = ['dog', 'cart', 'stall', 'bricks', 'pothole', 'dognap', 'crates', 'flowers', 'cans'];
/** Small things that leave a road looking empty by themselves: they always come with something bigger in the next lane. */
export const SMALL = ['dog', 'dognap', 'pothole'];
const DOGS = ['dog', 'dognap'];
/** Each place has its own street (docs/STREET-LIFE.md). block: what stands in a lane you must leave; easy / hard: the
 *  single obstacles early and late in a run; pair: the first of a timed pair; bus / train / bike / cow: weight multipliers (cows: most in the old city).
 *  - main: the big roads (Putalisadak, New Road, Kalanki): tempos, taxis, microbuses, Sajha buses, motorbikes.
 *  - lanes: Thamel and Samakhusi are too narrow for buses: taxis, tempos and many motorbikes.
 *  - old: Asan and the durbar squares: tempos and motorbikes squeezing between chaityas, no taxis or buses.
 *  - quiet: Swayambhu, Pashupati, Boudha: nothing with an engine, only shrines, walkers and dogs. */
export const TRAFFIC = {
  main: { block: BLOCKERS, easy: ['tempo', 'taxi', 'cart', 'bricks', 'crates', 'stall', 'cans', 'thela', 'pothole', 'dog'],
    hard: ['tempo', 'taxi', 'microbus', 'cart', 'stall', 'crates', 'bricks', 'cans', 'thela', 'pothole', 'dog', 'matwala'], pair: ['tempo', 'taxi', 'microbus'], bus: 1, train: 1, bike: 1, cow: 1 },
  lanes: { block: ['taxi', 'tempo', 'taxi'], easy: ['tempo', 'taxi', 'rickshaw', 'cart', 'bricks', 'crates', 'stall', 'cans', 'pothole', 'dognap'],
    hard: ['tempo', 'taxi', 'rickshaw', 'thela', 'cart', 'stall', 'crates', 'cans', 'bricks', 'pothole', 'dog', 'matwala'], pair: ['taxi', 'tempo'], bus: 0, train: 0.8, bike: 1.5, cow: 0.7 },
  old: { block: ['tempo', 'chaitya', 'rickshaw'], easy: ['tempo', 'chaitya', 'rickshaw', 'cart', 'flowers', 'crates', 'stall', 'dognap'],
    hard: ['tempo', 'chaitya', 'rickshaw', 'thela', 'cart', 'flowers', 'crates', 'stall', 'cans', 'bricks', 'dog', 'matwala'], pair: ['tempo', 'chaitya'], bus: 0, train: 0.7, bike: 1.2, cow: 1.3 },
  quiet: { block: ['chaitya', 'thela', 'chaitya'], easy: ['chaitya', 'thela', 'cart', 'flowers', 'flowers', 'stall', 'crates', 'dognap'],
    hard: ['chaitya', 'thela', 'cart', 'flowers', 'stall', 'crates', 'cans', 'pothole', 'dog'], pair: ['chaitya'], bus: 0, train: 0.6, bike: 0, cow: 1 },
};
/** Which traffic each stop on the tour has (TOUR ids in 01-base.js); any other stop is 'main'. */
export const PLACE_TRAFFIC = { start: 'lanes', thamel: 'lanes', samakhusi: 'lanes', asan: 'old', basantapur: 'old', patan: 'old', swayambhu: 'quiet', raniban: 'lanes', pashupati: 'quiet', boudha: 'quiet' };

/** Obstacle lengths (m) and speeds (m/s, towards the player). Mirrors OBS in 09-obstacles.js. */
export const LEN = {
  tempo: 3.3, microbus: 5.4, ramp: 4, dog: 1.2, cart: 1.6, stall: 1.3, bricks: 1.4,
  pothole: 1.6, puddle: 2.0, wires: 0.8, bike: 2.0, barrier: 0.5, officer: 1.2, chariot: 4.4, crowd: 1.6, tyre: 1.0, arrow: 1.0,
  manhole: 1.4, sajha: 7.0, spring: 1.2, chaitya: 1.6, wheels: 3.0, gate: 1.0,
  porter: 1.4, shutter: 0.6, flyers: 1.0, laundry: 0.6, dhara: 2.0, tank: 2.4, pagoda: 5.0, steps: 4,
  crates: 1.4, flowers: 1.6, cans: 1.2, rickshaw: 2.6, thela: 1.9,
  taxi: 3.3, matwala: 0.8, dognap: 2.2, riot: 1.2, teargas: 4.0, bandh: 1.0, cricket: 1.6, rope: 0.5, cow: 2.2,
};
export const VEL = { bike: 7, chariot: 3.2, dog: 2.2, matwala: 1.0, tempo: 4, taxi: 4, microbus: 4, sajha: 4, cow: 7 };   // animals walk and traffic drives towards you (placed so they meet you where planned)
/** Traffic: drives towards you unless parked (a bus behind a ramp, a jam). Its lane is kept clear of later rows while it
 *  drives in, so it never passes through something that is waiting further up the road. */
export const DRIVES = { tempo: 1, taxi: 1, microbus: 1, sajha: 1 };
/** Where a vehicle that meets you at `front` starts, given the player is `lead` m away and running at runSpeed. */
export const driveStart = (type, front, lead, runSpeed) => front + (VEL[type] * Math.max(0, lead)) / Math.max(runSpeed, 8);

/** How each obstacle can be passed: 'block' = change lanes, 'jump', 'slide', 'ramp', or 'free' (no wall). */
export const PASS = {
  tempo: 'block', microbus: 'block', bike: 'block', chariot: 'block', barrier: 'block', crowd: 'block',
  dog: 'jump', cart: 'jump', stall: 'jump', bricks: 'jump', pothole: 'jump', tyre: 'jump',
  puddle: 'free', officer: 'free', arrow: 'free', wires: 'slide', ramp: 'ramp',
  manhole: 'jump', sajha: 'block', chaitya: 'block', spring: 'spring', wheels: 'free', gate: 'free',
  // Phase 4. A porter sways between two lanes (both count as blocked); a shutter is planned as a wall even though
  // it opens on a rhythm; tanks and pagoda roofs are platforms you reach by a ramp or the steps.
  porter: 'block', shutter: 'block', flyers: 'slide', laundry: 'slide', dhara: 'free', tank: 'block', pagoda: 'block', steps: 'ramp',
  // street life and the bandh: street dogs asleep in the road to jump, a riot-police line (a wall), a tear-gas cloud (slows you), the banner
  taxi: 'block', matwala: 'block', dognap: 'jump', riot: 'block', teargas: 'free', bandh: 'free',
  crates: 'jump', flowers: 'jump', cans: 'jump', rickshaw: 'block', thela: 'block',   // the market in the road: vegetable crates, marigold baskets, a row of jerry cans; a cycle rickshaw, a fruit cart
  cricket: 'block',   // kids playing cricket in the empty road on a bandh day
  rope: 'slide',      // Shivaratri: kids hold a rope across a lane for firewood money (slide under, or jump it)
  cow: 'block',       // a cow charging down a lane at you, late in a run
};
/** Platforms you can run along on top of, and the biggest gap (m) you can be expected to jump between two of them. */
export const PLATFORMS = { microbus: 1.0, tank: 1.0, pagoda: 3.5 };

const LANES3 = [0, 1, 2];

/**
 * Plans one row starting at track distance c.d.
 * c: { d, run, diff, runSpeed, dist, bonus, bandh, rush, indra, rainy, tihar, rope, bikeBlock:[3], powerDue, traffic?, cowOK?, record?, lastCow? }
 * A cow charges (c.cowOK: its model is here) only late in a run, when the speed is past halfway to the top (diff 0.5), or a little
 * earlier and more often once the run is beating your best (c.record); never two within 420 m (c.lastCow, updated in place).
 * c.rope (Shivaratri): some single obstacles become the kids' rope.
 * c.traffic names a TRAFFIC mix (default 'main').
 * c.bikeBlock is updated in place when a bike or chariot reserves a lane; c.prev (what the last row was made of) too, so that no two rows
 * in a row look the same.
 * Returns { items, rowLen, next, usedPower }.
 */
export function planRow(c, R) {
  const d = c.d, diff = c.diff, items = [];
  const reserved = (l, at) => at < c.bikeBlock[l];
  const open = LANES3.filter((l) => !reserved(l, d)), anyRes = open.length < 3;
  let W = {
    single: 3 - diff * 1.6, double: 0.7 + diff * 2.3, jump: 1.2 + diff * 0.6, slide: anyRes ? 0 : 0.8 + diff * 0.6,
    bus: c.run > 150 ? 0.8 + diff : 0, train: diff > 0.2 ? diff * 2.2 : 0, bike: c.run > 250 && !anyRes ? 0.45 + diff * 1.4 : 0, chariot: 0,
    cow: c.cowOK && !anyRes && c.run > 300 && (diff >= 0.5 || (c.record && diff >= 0.25)) && d - (c.lastCow ?? -1e9) > 420 ? (0.25 + diff * 0.6) * (c.record ? 1.5 : 1) : 0,
  };
  if (c.rush) Object.assign(W, { double: 3.5, train: 2.5, bus: 2.5, jump: 0.3, slide: 0.2, single: 1, cow: 0 });
  if (c.indra && !anyRes) W.chariot = 2.6;
  const T = TRAFFIC[c.traffic] || TRAFFIC.main;
  W.bus *= T.bus; W.train *= T.train; W.bike *= T.bike; W.cow *= T.cow ?? 1;
  if (c.bonus) W = { single: 3, jump: 2, double: 0.5, slide: 0.4, bus: 0, train: 0, bike: 0, chariot: 0, cow: 0 };
  if (c.bandh) W = { single: 3, jump: 1.2, double: 1 + diff, slide: 0, bus: 0, train: 0, bike: 0, chariot: 0, cow: 0 };
  const jumpers = c.bandh ? BANDH_JUMP : JUMPERS;
  if (anyRes) W.slide = 0;   // the wires span all three lanes, so never while something is driving in
  let type = R.weighted(W);
  if (open.length < 2 && type !== 'single') type = 'single';
  const blocked = [false, false, false];
  let rowLen = 2;
  const others = (l) => open.filter((x) => x !== l);
  const used = [], last = c.prev || [], isDog = (t) => DOGS.includes(t);
  /** Something from the list that this row and the one before do not have yet (dogs: one to a row, never two rows running). */
  const fresh = (list) => {
    let t = R.pick(list);
    for (let i = 0; i < 5 && (used.includes(t) || last.includes(t) || (isDog(t) && [...used, ...last].some(isDog))); i++) t = R.pick(list);
    if (isDog(t) && used.some(isDog)) t = list.find((x) => !isDog(x)) || t;
    used.push(t); return t;
  };
  const block = c.bandh ? BANDH_BLOCK : c.rush && T.bus ? ['tempo', 'microbus', 'tempo'] : T.block;
  const obs = (t, lane, front, parked) => {
    items.push(parked ? { k: 'obs', type: t, lane, front, parked: true } : { k: 'obs', type: t, lane, front });
    if (DRIVES[t] && !parked) c.bikeBlock[lane] = Math.max(c.bikeBlock[lane], driveStart(t, front, front - c.dist, c.runSpeed) + LEN[t] + 3);
  };

  if (type === 'single') {
    const l = R.pick(open);
    const t = c.rope && !c.bandh && R.r() < 0.45 ? 'rope' : fresh(c.bandh ? BANDH_SINGLE : diff < 0.35 ? T.easy : T.hard);
    obs(t, l, d); blocked[l] = true; rowLen = LEN[t];
    if (!c.bonus && t !== 'rope' && others(l).length > 1 && (SMALL.includes(t) || R.r() < 0.3 + diff * 0.3)) {   // company in the next lane; the third stays open
      const x = R.pick(others(l)), big = (c.bandh ? ['bricks', 'tyre', 'barrier'] : [...T.easy, ...T.block]).filter((q) => !SMALL.includes(q) && q !== 'rope'), u = fresh(big);
      obs(u, x, d + R.rand(0, 1.5)); blocked[x] = true; rowLen = Math.max(rowLen, LEN[u] + 1.5);
    }
    if (t === 'rope') items.push({ k: 'line', lane: l, d0: d - 3, n: 4, y: 0.45, gap: 1.5 });   // momos low, under the rope
    else if (jumpers.includes(t) && R.r() < 0.6) items.push({ k: 'arc', lane: l, dc: d + LEN[t] / 2 });
    else { const fl = others(l).filter((x) => !blocked[x]); if (fl.length) items.push({ k: 'line', lane: R.pick(fl), d0: d - 4, n: 6, y: 0.6, gap: 2 }); }
  } else if (type === 'double') {
    const free = R.pick(open);
    for (const l of open) if (l !== free) {
      const t = !c.rush && diff < 0.4 && R.r() < 0.5 ? fresh(jumpers) : R.pick(block);
      obs(t, l, d); blocked[l] = true; rowLen = Math.max(rowLen, LEN[t]);
    }
    items.push({ k: 'line', lane: free, d0: d - 6, n: 7, y: 0.6, gap: 2 });
  } else if (type === 'jump') {
    for (const l of open) { const t = fresh(jumpers); obs(t, l, d); blocked[l] = true; rowLen = Math.max(rowLen, LEN[t]); }
    items.push({ k: 'arc', lane: R.pick(open), dc: d + 0.8 });
  } else if (type === 'slide') {
    items.push({ k: 'obsC', type: 'wires', lane: 1, center: d + 0.4 });
    rowLen = 1;
    items.push({ k: 'line', lane: R.pick(open), d0: d - 5, n: 6, y: 0.45, gap: 2 });
  } else if (type === 'bus') {
    const l = R.pick(open), ramp = R.r() < 0.65;
    if (ramp) {
      obs('ramp', l, d); obs('microbus', l, d + 4, true);   // parked: the ramp leads onto its roof
      for (let i = 0; i < 8; i++) {
        const dd = d + 0.8 + i * 1.2;
        items.push({ k: 'momo', lane: l, d: dd, y: dd < d + 4 ? ((dd - d) / 4) * 2.3 + 0.6 : 2.9, type: i === 7 && R.r() < 0.2 ? 3 : 0 });
      }
      rowLen = 9.4;
    } else { obs('microbus', l, d); rowLen = 5.4; }
    blocked[l] = !ramp;
    const ot = R.shuffle(others(l));
    if (ramp && diff > 0.4) { for (const x of ot) { obs(R.pick(block), x, d + 3); blocked[x] = true; } }
    else if (ot.length) {
      const x = ot[0];
      obs(R.r() < 0.5 ? R.pick(block) : R.pick(JUMPERS), x, d + 1); blocked[x] = true;
      if (ot[1] !== undefined) items.push({ k: 'line', lane: ot[1], d0: d - 2, n: 6, y: 0.6, gap: 2 });
    }
  } else if (type === 'train') {
    const [a, b] = R.shuffle(open.slice()).slice(0, 2), ta = R.pick(T.pair), tb = R.pick(block);
    const gapT = Math.max(12, c.runSpeed * 0.8) + (ta === 'microbus' ? 3 : 0) + (tb === 'microbus' ? 2 : 0);
    obs(ta, a, d); obs(tb, b, d + gapT); blocked[a] = blocked[b] = true;
    items.push({ k: 'line', lane: b, d0: d - 5, n: 4, y: 0.6, gap: 2 });
    items.push({ k: 'line', lane: a, d0: d + LEN[ta] + 1.5, n: Math.max(2, Math.floor((gapT - LEN[ta]) / 2)), y: 0.6, gap: 2 });
    rowLen = gapT + LEN[tb];
  } else if (type === 'bike' || type === 'chariot' || type === 'cow') {   // something coming at you down one lane, placed so it meets you at d
    const l = type === 'chariot' && open.includes(1) ? R.pick([1, 1, R.pick(open)]) : R.pick(open);
    if (type === 'cow') c.lastCow = d;
    const lead = Math.max(1, d - c.dist), dSpawn = d + (VEL[type] * lead) / Math.max(c.runSpeed, 1);
    items.push({ k: 'obsC', type, lane: l, center: dSpawn, meet: d });
    c.bikeBlock[l] = dSpawn + LEN[type] + 3; blocked[l] = true;
    const ot = others(l);
    if ((type === 'bike' || type === 'cow') && diff > 0.3 && ot.length > 1) { const x = R.pick(ot); obs(R.pick(JUMPERS), x, d); blocked[x] = true; }
    const fl = LANES3.filter((x) => !blocked[x] && !reserved(x, d));
    if (fl.length) items.push({ k: 'line', lane: R.pick(fl), d0: d - 6, n: 6, y: 0.6, gap: 2 });
  }

  c.prev = items.filter((it) => it.k === 'obs').map((it) => it.type);
  const freeL = LANES3.filter((l) => !blocked[l] && !reserved(l, d - 8));
  if (c.bonus) for (const l of freeL) items.push({ k: 'line', lane: l, d0: d - 10, n: 5, y: 0.6, gap: 1.8 });
  if (c.rainy && freeL.length && R.r() < 0.55) obs('puddle', R.pick(freeL), d - 11);
  if (c.tihar && freeL.length) items.push({ k: 'pick', what: 'marigold', lane: R.pick(freeL), d: d - 5 });
  let usedPower = false;
  if (c.powerDue && freeL.length) { items.push({ k: 'pick', what: 'power', lane: R.pick(freeL), d: d - 8 }); usedPower = true; }
  const next = d + rowLen + Math.max(16, c.runSpeed * 0.9) + R.rand(1.5, 5 + 13 * (1 - diff));
  return { items, rowLen, next, usedPower };
}

/**
 * Plans a set piece (traffic police, andolan, traffic jam) starting no earlier than c.d0.
 * c: { d0, runSpeed, bikeBlock:[3] }. Returns { items, endD, next }.
 */
export function planSetPiece(type, c, R) {
  const items = [];
  const reserved = (l, at) => at < c.bikeBlock[l];
  const clear = (d) => Math.max(d, ...c.bikeBlock.map((b) => b + 6));   // keep clear of oncoming bikes/chariots
  if (type === 'police') {
    const gap = Math.max(26, c.runSpeed * 1.25), d0 = c.d0;
    let open = 1;
    for (let r = 0; r < 3; r++) {
      const d = d0 + r * gap;
      open = r === 0 ? R.randi(0, 2) : Math.min(2, Math.max(0, open + R.pick([-1, 1])));
      for (const l of LANES3) if (l !== open && !reserved(l, d)) items.push({ k: 'obsC', type: 'barrier', lane: l, center: d });
      items.push({ k: 'officer', lane: open, center: d - 16, sideX: open === 0 ? 4.4 : -4.4 });
      items.push({ k: 'line', lane: open, d0: d - 10, n: 5, y: 0.6, gap: 2 });
    }
    return { items, endD: d0 + 2 * gap + 6, next: d0 + 3 * gap };
  }
  if (type === 'andolan') {
    // a bandh: the banner, three rows of chanting protesters with one gap (burning tyres in it later on),
    // then a riot-police line across two lanes with tear gas drifting through the third
    const gap = Math.max(28, c.runSpeed * 1.3), d0 = clear(c.d0);
    items.push({ k: 'obsC', type: 'bandh', lane: 1, center: d0 - 22 });
    let open = R.randi(0, 2);
    for (let r = 0; r < 4; r++) {
      const d = d0 + r * gap;
      if (r > 0) open = Math.min(2, Math.max(0, open + R.pick([-1, 1])));
      if (r === 3) {
        for (const l of LANES3) if (l !== open) items.push({ k: 'obsC', type: 'riot', lane: l, center: d });
        items.push({ k: 'obsC', type: 'teargas', lane: open, center: d - 2 });
        items.push({ k: 'line', lane: open, d0: d - 12, n: 6, y: 0.6, gap: 2 });
        continue;
      }
      for (const l of LANES3) if (l !== open) items.push({ k: 'obsC', type: 'crowd', lane: l, center: d });
      if (r > 0 && R.r() < 0.6) items.push({ k: 'obsC', type: 'tyre', lane: open, center: d });
      else items.push({ k: 'line', lane: open, d0: d - 8, n: 5, y: 0.6, gap: 2 });
    }
    return { items, endD: d0 + 3 * gap + 6, next: d0 + 4 * gap };
  }
  if (type === 'jam') {
    const d0 = clear(c.d0), roof = R.randi(0, 2), n = 4;
    // 'take the ramp' signs over the roof lane, well before the jam starts
    items.push({ k: 'obsC', type: 'arrow', lane: roof, center: d0 - 30 }, { k: 'obsC', type: 'arrow', lane: roof, center: d0 - 12 });
    items.push({ k: 'obs', type: 'ramp', lane: roof, front: d0 });
    let end = d0 + 4;
    for (let i = 0; i < n; i++) {
      items.push({ k: 'obs', type: 'microbus', lane: roof, front: end, parked: true });
      for (let j = 0; j < 4; j++) items.push({ k: 'momo', lane: roof, d: end + 0.8 + j * 1.3, y: 2.9, type: i === n - 1 && j === 3 ? 3 : 0 });
      end += 5.9;
    }
    for (const l of LANES3) if (l !== roof) {
      let d = d0 + 2;
      while (d < end - 2) { const t = R.r() < 0.5 ? 'tempo' : 'microbus'; items.push({ k: 'obs', type: t, lane: l, front: d, parked: true }); d += LEN[t] + 0.7; }   // a jam: nobody moves
    }
    return { items, endD: end + 4, next: end + Math.max(18, c.runSpeed) };
  }
  return { items, endD: c.d0, next: c.d0 };
}

/**
 * Level set pieces. c: { d0, runSpeed }. Returns { items, next }.
 * Swayambhu: 'springwall', 'wheels'. Asan: 'porters'. Putalisadak: 'shutters', 'flyers'. Patan: 'rooftops'.
 * Sundhara: 'dhara', 'sitin'. Samakhusi: 'laundry', 'tanks'. The Maitighar–Baneshwor bandh: 'cricket', 'tyres'.
 * - 'springwall': prayer-flag springs in one or two lanes, then a wall of chaityas you can only clear by bouncing
 * - 'wheels': a prayer-wheel speed pad with a line of momos after it
 */
export function planLevelPiece(kind, c, R) {
  const items = [], d = c.d0;
  if (kind === 'springwall') {
    const lanes = R.shuffle([0, 1, 2]).slice(0, R.r() < 0.5 ? 1 : 2);
    for (const l of lanes) {
      items.push({ k: 'obs', type: 'spring', lane: l, front: d });
      items.push({ k: 'line', lane: l, d0: d + 2, n: 5, y: 3.0, gap: 1.6 });
    }
    for (const l of LANES3) items.push({ k: 'obs', type: 'chaitya', lane: l, front: d + 7 });
    return { items, next: d + 7 + LEN.chaitya + Math.max(18, c.runSpeed) };
  }
  if (kind === 'porters') {   // Asan: a porter sways between two lanes on the beat; the third lane has a spice cart to hop
    const a = R.randi(0, 1), to = a + 1, free = a === 0 ? 2 : 0;
    items.push({ k: 'obs', type: 'porter', lane: a, to, front: d });
    items.push({ k: 'obs', type: 'cart', lane: free, front: d + 0.5 }, { k: 'arc', lane: free, dc: d + 0.5 + LEN.cart / 2 });
    if (R.r() < 0.5) {   // a second porter further on, swaying across the other pair of lanes
      const b = a === 0 ? 1 : 0, d2 = d + Math.max(16, c.runSpeed * 1.1);
      items.push({ k: 'obs', type: 'porter', lane: b, to: b + 1, front: d2 });
      items.push({ k: 'line', lane: b === 0 ? 2 : 0, d0: d2 - 6, n: 5, y: 0.6, gap: 2 });
      return { items, next: d2 + LEN.porter + Math.max(18, c.runSpeed) };
    }
    return { items, next: d + LEN.porter + Math.max(18, c.runSpeed) };
  }
  if (kind === 'shutters') {   // Putalisadak: shop shutters roll up and down; the open lane is crowded with flyers to slide under
    const open = R.randi(0, 2);
    for (const l of LANES3) if (l !== open) items.push({ k: 'obs', type: 'shutter', lane: l, front: d });
    items.push({ k: 'obs', type: 'flyers', lane: open, front: d - 0.2 });
    items.push({ k: 'line', lane: open, d0: d - 6, n: 6, y: 0.45, gap: 2 });
    return { items, next: d + LEN.shutter + Math.max(18, c.runSpeed) };
  }
  if (kind === 'flyers') {   // flyers fluttering at head height in two lanes, a coaching-centre crowd in the third
    const crowd = R.randi(0, 2);
    for (const l of LANES3) if (l !== crowd) items.push({ k: 'obs', type: 'flyers', lane: l, front: d });
    items.push({ k: 'obsC', type: 'crowd', lane: crowd, center: d + 0.5 });
    items.push({ k: 'line', lane: R.pick(LANES3.filter((l) => l !== crowd)), d0: d - 5, n: 5, y: 0.45, gap: 2 });
    return { items, next: d + LEN.flyers + Math.max(18, c.runSpeed) };
  }
  if (kind === 'rooftops') {   // Patan: stone steps up onto a chain of pagoda roofs with gaps to jump; the street below has stalls
    const l = R.randi(0, 2), n = R.randi(3, 4);
    items.push({ k: 'obs', type: 'steps', lane: l, front: d });
    let end = d + LEN.steps;
    for (let i = 0; i < n; i++) {
      items.push({ k: 'obs', type: 'pagoda', lane: l, front: end });
      for (let j = 0; j < 3; j++) items.push({ k: 'momo', lane: l, d: end + 0.9 + j * 1.6, y: 2.9, type: i === n - 1 && j === 2 ? 3 : 0 });
      const gapM = i < n - 1 ? R.rand(1.8, 3.0) : 0;
      if (gapM) items.push({ k: 'momo', lane: l, d: end + LEN.pagoda + gapM / 2, y: 3.6, type: 0 });
      end += LEN.pagoda + gapM;
    }
    for (const x of LANES3) if (x !== l) {
      let dd = d + 3;
      while (dd < end - 2) { const t = R.pick(['stall', 'cart', 'bricks']); items.push({ k: 'obs', type: t, lane: x, front: dd }); dd += LEN[t] + R.rand(7, 10); }
    }
    return { items, next: end + Math.max(18, c.runSpeed) };
  }
  if (kind === 'cricket') {   // a bandh: kids play cricket in the empty road, a brick pile for the far wicket
    const bat = R.randi(0, 2), far = R.pick(LANES3.filter((l) => l !== bat)), free = LANES3.find((l) => l !== bat && l !== far);
    const d2 = d + Math.max(9, c.runSpeed * 0.6);   // you reach the bowler's end first; the batter faces you
    items.push({ k: 'obs', type: 'bricks', lane: far, front: d }, { k: 'arc', lane: far, dc: d + LEN.bricks / 2 });
    items.push({ k: 'obs', type: 'cricket', lane: bat, front: d2 });
    items.push({ k: 'line', lane: free, d0: d - 4, n: 7, y: 0.6, gap: 2 });
    return { items, next: d2 + LEN.cricket + Math.max(18, c.runSpeed) };
  }
  if (kind === 'tyres') {   // a bandh: tyres burning across the road, protesters guarding one lane
    const guard = R.randi(0, 2);
    items.push({ k: 'obsC', type: 'crowd', lane: guard, center: d + 0.5 });
    for (const l of LANES3) if (l !== guard) items.push({ k: 'obsC', type: 'tyre', lane: l, center: d + 0.5 });
    items.push({ k: 'arc', lane: R.pick(LANES3.filter((l) => l !== guard)), dc: d + 0.5 });
    return { items, next: d + 1 + Math.max(18, c.runSpeed) };
  }
  if (kind === 'sitin') {   // Ratna Park: a small sit-in under a banner, one gap through it
    const open = R.randi(0, 2);
    items.push({ k: 'obsC', type: 'bandh', lane: 1, center: d - 10 });
    for (const l of LANES3) if (l !== open) items.push({ k: 'obsC', type: 'crowd', lane: l, center: d });
    items.push({ k: 'line', lane: open, d0: d - 6, n: 5, y: 0.6, gap: 2 });
    return { items, next: d + LEN.crowd + Math.max(18, c.runSpeed) };
  }
  if (kind === 'dhara') {   // Sundhara: a stone water spout; run through the spray for a life
    const l = R.randi(0, 2);
    items.push({ k: 'obs', type: 'dhara', lane: l, front: d });
    items.push({ k: 'line', lane: l, d0: d + 3, n: 5, y: 0.6, gap: 2 });
    return { items, next: d + LEN.dhara + Math.max(17, c.runSpeed * 0.9) };
  }
  if (kind === 'laundry') {   // Samakhusi: a washing line across the street (slide), sometimes with a pack of dogs in one lane
    items.push({ k: 'obsC', type: 'laundry', lane: 1, center: d + 0.3 });
    items.push({ k: 'line', lane: R.randi(0, 2), d0: d - 5, n: 6, y: 0.45, gap: 2 });
    if (R.r() < 0.6) { const l = R.randi(0, 2), dd = d + Math.max(12, c.runSpeed * 0.8); items.push({ k: 'obs', type: 'dog', lane: l, front: dd }, { k: 'arc', lane: l, dc: dd + LEN.dog / 2 }); return { items, next: dd + Math.max(18, c.runSpeed) }; }
    return { items, next: d + 1 + Math.max(17, c.runSpeed * 0.9) };
  }
  if (kind === 'tanks') {   // Samakhusi: a ramp onto a row of black water tanks
    const l = R.randi(0, 2);
    items.push({ k: 'obs', type: 'ramp', lane: l, front: d });
    let end = d + LEN.ramp;
    for (let i = 0; i < 3; i++) { items.push({ k: 'obs', type: 'tank', lane: l, front: end }); items.push({ k: 'momo', lane: l, d: end + 1.2, y: 2.9, type: i === 2 ? 3 : 0 }); end += LEN.tank + 0.4; }
    for (const x of LANES3) if (x !== l && R.r() < 0.6) items.push({ k: 'obs', type: R.pick(JUMPERS), lane: x, front: d + 5 });
    return { items, next: end + Math.max(18, c.runSpeed) };
  }
  const l = R.randi(0, 2);
  items.push({ k: 'obs', type: 'wheels', lane: l, front: d });
  items.push({ k: 'line', lane: l, d0: d + 4, n: 8, y: 0.6, gap: 2.2 });
  return { items, next: d + LEN.wheels + Math.max(17, c.runSpeed * 0.9) };
}

/** Track interval [a, b] and lane(s) an obstacle item occupies where the player meets it. */
function footprint(it) {
  const len = LEN[it.type];
  const center = it.k === 'obs' ? it.front + len / 2 : (it.meet !== undefined ? it.meet : it.center);
  return { type: it.type, a: center - len / 2, b: center + len / 2, lanes: it.type === 'wires' || it.type === 'laundry' ? LANES3 : it.to !== undefined ? [it.lane, it.to] : [it.lane], pass: PASS[it.type] };
}

/**
 * Fairness check: at every point along the planned obstacles, at least one lane must be passable
 * (no wall, or a jumpable / slide-under obstacle, or a ramp or a bus that a ramp leads onto).
 * Returns { ok: true } or { ok: false, at, lanesBlocked }.
 */
export function checkPassable(items) {
  const fps = items.filter((it) => (it.k === 'obs' || it.k === 'obsC') && PASS[it.type]).map(footprint);
  // a bus is passable if a ramp (or an already passable bus) ends right at its front in the same lane
  const buses = fps.filter((f) => PLATFORMS[f.type] !== undefined);
  const ramps = fps.filter((f) => f.pass === 'ramp');
  let changed = true;
  while (changed) {
    changed = false;
    for (const bus of buses) {
      if (bus.pass !== 'block') continue;
      const gap = PLATFORMS[bus.type];
      const feeder = ramps.concat(buses.filter((x) => x.pass === 'roof'))
        .find((f) => f.lanes[0] === bus.lanes[0] && bus.a - f.b > -1.0 && bus.a - f.b < gap);
      if (feeder) { bus.pass = 'roof'; changed = true; }
    }
  }
  // a wall in a lane is passable if a prayer-flag spring 3-12 m before it bounces you over
  for (const f of fps) if (f.pass === 'block' && fps.some((s) => s.pass === 'spring' && s.lanes[0] === f.lanes[0] && f.a - s.a >= 3 && f.a - s.a <= 12)) f.pass = 'sprung';
  const samples = [];
  for (const f of fps) samples.push(f.a + 0.01, (f.a + f.b) / 2, f.b - 0.01);
  for (const at of samples) {
    const wall = [false, false, false];
    for (const f of fps) if (f.pass === 'block' && at >= f.a && at <= f.b) for (const l of f.lanes) wall[l] = true;
    if (wall[0] && wall[1] && wall[2]) return { ok: false, at, lanesBlocked: wall };
  }
  return { ok: true };
}
