// The wardrobe: each runner's own outfits, what they cost, and what each one looks like. One table for every
// runner, so the runner screen, the save and the model builder all read the same thing.
//
// A look is plain data read by buildRaju (js/game/07-runner.js):
//   orig: true            the model's own clothes
//   top, vest, legs, shoes recolour the clothes regions of the model (sleeves, chest, trousers, shoes)
//   hat: 'topi'|'beanie'|'cap' (+ beanie / cap colour), sash, scarf, pack (the rucksack), selfie (the tourist look that carries the Selfie Stick, if bought), bandana, shades, mous, tika, daura
//   Rucksack, bandana and sunglasses are Sketchfab models (credits in js/game/04b-models.js).
//   jacket: a skinned garment model (.kdm with the runner's own skeleton) worn over the body
// Biralo Didi can add a leather jacket over her own clothes (the owner's call, 14 Dec 2026).

export const WARDROBE = {
  majid: {   // the owner's runner (14 Dec 2026), who replaced Raju: a boy in glasses and a chequered scarf
    classic: { name: 'Green T-Shirt', price: 0, look: { orig: true, selfie: true } },   // he carries the Selfie Stick, if bought
  },
  hero: {   // Rajesh Dai (called Hero Dai until 14 Dec 2026; the id stays 'hero'). Two looks only, the owner's call (14 Dec 2026): the daura suruwal and the suit. Raju's model as an old-school film hero
    classic: { name: 'Daura Suruwal', price: 0, look: { top: 0xefe6cf, vest: 0x2b2d42, legs: 0xe8dfc6, shoes: 0x2a2420, sash: 0xe8202a, hat: 'topi', daura: true, shades: true, mous: true } },   // the daura suruwal Raju wore, with Rajesh Dai's moustache and dark glasses
    fedora: { name: 'Don Suit', price: 400, look: { top: 0x3e2a20, vest: 0x1f1f1f, legs: 0x2b211b, shoes: 0x111111, shades: true, mous: true } },   // no hat: the fedora was dropped (owner, 14 Dec 2026); the id stays 'fedora' so saves keep it
  },
  biralo: {
    classic: { name: 'Catsuit', price: 0, look: { orig: true } },
    jacket: { name: 'Leather Jacket', price: 300, look: { orig: true, jacket: 'biralo_jacket' } },   // a Sketchfab jacket fitted to her body and skeleton (credits in js/game/04b-models.js)
  },
  lama: {   // Lama Dai, the warrior monk (owner, 14 Dec 2026): his maker's own look, nothing changed
    classic: { name: 'Warrior Monk', price: 0, look: { orig: true } },
  },
  shila: {   // the owner's runner (14 Dec 2026): a girl in a kurta who replaced the first Shila, a saree model
    classic: { name: 'Yellow Kurta', price: 0, look: { orig: true } },
  },
  guddu: {   // the momo-delivery boy on his scooter (owner, 15 Dec 2026): his maker's own look, nothing changed
    classic: { name: 'Delivery Rider', price: 0, look: { orig: true } },
  },
  baloon: {   // Baloon (owner, 15 Dec 2026): the scan's own clothes, a pink dhaka vest over a white T-shirt and denim shorts
    classic: { name: 'Dhaka Vest', price: 0, look: { orig: true } },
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

// Before every runner had a wardrobe, the outfits were shared. Hero Dai gets his outfit at the same price; the ones only
// Raju could still wear are paid back (he was removed on 14 Dec 2026).
const SHARED = ['dashain', 'school', 'trekker'];
const HERO_FROM_SHARED = {}, SHARED_BACK = { dashain: 150, school: 300, trekker: 500 };   // the Dashain outfit became the White Disco Suit, now withdrawn too

/** Fills s.outfits from `raw` (a save as read), or converts the shared outfits of an older save. */
// Add-ons sold for a few hours on 13 Dec 2026, then withdrawn: whoever bought one gets the momos back.
// Hero Dai's Denim Jacket and Film Inspector were withdrawn on 14 Dec 2026 (he keeps the leather jacket, the Don suit and the
// white disco suit): whoever had one gets its price back. So does anyone who bought outfits for Raju, removed the same day.
// Later that day the leather jacket (free) and the White Disco Suit went too: he wears the daura suruwal or the Don suit.
const RETIRED = { 'biralo:scarf': 150, 'biralo:chain': 250, 'boksi:hasuli': 150, 'boksi:garland': 250, 'hero:denim': 300, 'hero:inspector': 500, 'hero:disco': 150,
  'raju:dashain': 150, 'raju:school': 300, 'raju:trekker': 500, 'raju:dusty': 400 };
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
    const key = HERO_FROM_SHARED[k] && outfitKey('hero', HERO_FROM_SHARED[k]);
    if (key) { if (!s.owned.includes(key)) s.owned.push(key); } else s.bank = (s.bank || 0) + SHARED_BACK[k];
  }
  if (HERO_FROM_SHARED[s.outfit]) s.outfits.hero = HERO_FROM_SHARED[s.outfit];
  return s;
}
