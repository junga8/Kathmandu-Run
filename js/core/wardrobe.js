// The wardrobe: each runner's own outfits, what they cost, and what each one looks like. One table for every
// runner, so the runner screen, the save and the model builder all read the same thing.
//
// A look is plain data read by buildRaju (js/game/07-runner.js):
//   orig: true            the model's own clothes
//   top, vest, legs, shoes recolour the clothes regions of Raju's model (sleeves, chest, trousers, shoes)
//   hat: 'topi'|'beanie'|'cap' (+ beanie / cap colour), sash, scarf, pack (the rucksack), selfie (the tourist look that carries the Selfie Stick, if bought), bandana, shades, mous, tika, daura
//   Rucksack, bandana and sunglasses are Sketchfab models (credits in js/game/04b-models.js).
//   jacket: a skinned garment model (.kdm with the runner's own skeleton) worn over the body
// Zombie wears only her own clothes; Biralo Didi can add a leather jacket (the owner's call, 14 Dec 2026).

export const WARDROBE = {
  raju: {
    classic: { name: 'Daura-Suruwal', price: 0, look: { top: 0xefe6cf, vest: 0x2b2d42, legs: 0xe8dfc6, sash: 0xe8202a, hat: 'topi', daura: true } },
    dashain: { name: 'Dashain New Clothes', price: 150, look: { top: 0x1e88e5, vest: 0xd4a72c, legs: 0x23305e, sash: 0xffd400, hat: 'topi', daura: true, tika: true } },
    school: { name: 'Running Uniform', price: 300, look: { orig: true, hat: 'topi' } },   // the new body's own T-shirt and shorts (renamed from School Uniform, owner 14 Dec 2026; the id stays 'school' so saves keep it)
    trekker: { name: 'Everest Trekker', price: 500, look: { top: 0xff7a00, vest: 0x37474f, legs: 0x2b2d42, shoes: 0x6b4220, pack: 0x37474f, selfie: true } },   // no hat: the red beanie was dropped (owner, 14 Dec 2026)
    dusty: { name: 'Dusty Road Bandana', price: 400, look: { top: 0x8d6e63, vest: 0xf2e6c9, legs: 0x3e4a5c, shoes: 0x2b2b2b, hat: 'topi', bandana: true } },
  },
  hero: {   // Rajesh Dai (called Hero Dai until 14 Dec 2026; the id stays 'hero'). three looks only, the owner's call (14 Dec 2026). Raju's model as an old-school film hero: jacket sleeves (top), the shirt under it (vest), trousers
    classic: { name: 'Leather Jacket', price: 0, look: { top: 0x2a1d16, vest: 0xf2efe8, legs: 0x1c2230, shoes: 0x111111, shades: true, mous: true, scarf: 0xc8102e } },
    disco: { name: 'White Disco Suit', price: 150, look: { top: 0xf4f1ea, vest: 0xf4f1ea, legs: 0xf4f1ea, shoes: 0xf4f1ea, shades: true, mous: true, scarf: 0xd4a72c } },
    fedora: { name: 'Don Suit', price: 400, look: { top: 0x3e2a20, vest: 0x1f1f1f, legs: 0x2b211b, shoes: 0x111111, shades: true, mous: true } },   // no hat: the fedora was dropped (owner, 14 Dec 2026); the id stays 'fedora' so saves keep it
  },
  biralo: {
    classic: { name: 'Catsuit', price: 0, look: { orig: true } },
    jacket: { name: 'Leather Jacket', price: 300, look: { orig: true, jacket: 'biralo_jacket' } },   // a Sketchfab jacket fitted to her body and skeleton (credits in js/game/04b-models.js)
  },
  shila: {   // the owner's runner (14 Dec 2026): a girl in a kurta who replaced the first Shila, a saree model
    classic: { name: 'Yellow Kurta', price: 0, look: { orig: true } },
  },
  boksi: {
    classic: { name: 'Pale Gown', price: 0, look: { orig: true } },
  },
};

/** What an outfit is called in `save.owned`. Classic is everyone's and needs no key of its own. */
export const outfitKey = (runner, id) => (id === 'classic' ? 'classic' : `${runner}:${id}`);
export const ownsOutfit = (s, runner, id) => s.owned.includes(outfitKey(runner, id));

/** The outfit a runner wears: the one picked for them, if it exists and is owned, else their classic. */
export function outfitOf(s, runner) {
  const W = WARDROBE[runner], id = s.outfits && s.outfits[runner];
  return W && id && W[id] && ownsOutfit(s, runner, id) ? id : 'classic';
}

// Before every runner had a wardrobe, the four outfits were shared. A player who bought one keeps it for Raju and
// gets Hero Dai's outfit at the same price.
const SHARED = ['dashain', 'school', 'trekker'];
const HERO_FROM_SHARED = { dashain: 'disco' };   // school and trekker also gave Hero Dai's Denim Jacket and Film Inspector, now withdrawn

/** Fills s.outfits from `raw` (a save as read), or converts the shared outfits of an older save. */
// Add-ons sold for a few hours on 13 Dec 2026, then withdrawn: whoever bought one gets the momos back.
// Hero Dai's Denim Jacket and Film Inspector were withdrawn on 14 Dec 2026 (he keeps the leather jacket, the Don suit and the
// white disco suit): whoever had one gets its price back.
const RETIRED = { 'biralo:scarf': 150, 'biralo:chain': 250, 'boksi:hasuli': 150, 'boksi:garland': 250, 'hero:denim': 300, 'hero:inspector': 500 };
function refundRetired(s) {
  for (const k of Object.keys(RETIRED)) { const i = s.owned.indexOf(k); if (i >= 0) { s.owned.splice(i, 1); s.bank = (s.bank || 0) + RETIRED[k]; } }
  return s;
}
export function migrateWardrobe(s, raw) {
  refundRetired(s);
  s.outfits = {};
  if (raw && raw.outfits && typeof raw.outfits === 'object') {
    for (const r of Object.keys(raw.outfits)) if (typeof raw.outfits[r] === 'string') s.outfits[r] = raw.outfits[r];
    return s;
  }
  for (const k of SHARED) {
    if (!s.owned.includes(k)) continue;
    for (const key of [outfitKey('raju', k), HERO_FROM_SHARED[k] && outfitKey('hero', HERO_FROM_SHARED[k])]) if (key && !s.owned.includes(key)) s.owned.push(key);
  }
  if (SHARED.includes(s.outfit)) { s.outfits.raju = s.outfit; if (HERO_FROM_SHARED[s.outfit]) s.outfits.hero = HERO_FROM_SHARED[s.outfit]; }
  return s;
}
