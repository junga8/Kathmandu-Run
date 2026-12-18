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
  shila: {   // the owner's runner (14 Dec 2026): a girl in a kurta who replaced the first Shila, a saree model
    classic: { name: 'Yellow Kurta', price: 0, look: { orig: true } },
  },
  guddu: {   // the momo-delivery boy on his scooter (owner, 15 Dec 2026): his maker's own look, nothing changed
    classic: { name: 'Delivery Rider', price: 0, look: { orig: true } },
  },
  mota: {   // Mota (owner's download, 16 Dec 2026; public since 18 Dec): his own blue bomber jacket
    classic: { name: 'Blue Bomber', price: 0, look: { orig: true } },
  },
  bablue: {   // Bablue (owner's download, 16 Dec 2026; public since 18 Dec): the model's own blazer
    classic: { name: 'Blazer', price: 0, look: { orig: true } },
  },
  baloon: {   // Baloon (owner, 15 Dec 2026): the scan's own clothes, a pink dhaka vest over a white T-shirt and denim shorts
    classic: { name: 'Dhaka Vest', price: 0, look: { orig: true } },
  },
};

// ---- the shared wardrobe (the owner's idea, 15 Dec 2026): clothes and things anyone can put on over their own outfit.
// Bought once, worn by everybody they suit. One thing per place: a top, legwear, a hat, something at the belt.
// top and legs are garments tailored to each body (tools/garments.mjs writes one small file per garment and body);
// hats and the khukuri are plain models, placed by each body's own measurements (07-runner.js).
// A move is a dance or a taunt they do on the runner screen, before a run and at a finish (js/game/08a-moves.js).
export const SLOTS = { top: 'Jackets', legs: 'Jeans', head: 'Hats', feet: 'Shoes', belt: 'Belt', hand: 'In hand', move: 'Moves' };
export const CLOTHES = {
  field: { slot: 'top', name: 'Field Jacket', price: 250 },
  denim: { slot: 'top', name: 'Denim Jacket', price: 300 },
  // the owner's second lot (16 Dec 2026). whole: a dress, which goes on without jeans under it
  plaid: { slot: 'top', name: 'Checked Jacket', price: 300 },
  hoodie: { slot: 'top', name: 'Short-Sleeve Hoodie', price: 250 },
  leopard: { slot: 'top', name: 'Leopard Dress & Fur', price: 500, whole: true },
  dragon: { slot: 'top', name: 'Red Dragon Dress', price: 400, whole: true },
  winter: { slot: 'top', name: 'Brown Winter Coat', price: 400 },
  baggy: { slot: 'legs', name: 'Baggy Jeans', price: 250 },
  jeans: { slot: 'legs', name: 'Belted Jeans', price: 200 },
  beanie: { slot: 'head', name: 'Grey Beanie', price: 120 },
  ribbed: { slot: 'head', name: 'Orange Beanie', price: 120 },
  topi: { slot: 'head', name: 'Dhaka Topi', price: 150 },
  balaclava: { slot: 'head', name: 'Balaclava', price: 150 },   // only for the runners the owner picked (16 Dec 2026): see FITS
  snapback: { slot: 'head', name: 'Snapback Cap', price: 150 },   // everyone but Biralo Didi (owner's pick, 16 Dec 2026)
  vans: { slot: 'feet', name: 'Blue Skate Shoes', price: 200 },   // for everyone (owner's pick, 16 Dec 2026)
  paddy: { slot: 'head', name: 'Suede Flat Cap', price: 180 },
  trail: { slot: 'feet', name: 'Trail Runners', price: 250 },   // for everyone
  airlow: { slot: 'feet', name: 'Grey Low-Tops', price: 400, local: true },   // for everyone, but its maker allows no commercial use: it stays on this computer
  whites: { slot: 'feet', name: 'White Sneakers', price: 250 },
  jewel: { slot: 'feet', name: 'Gold Strap Heels', price: 350 },
  redheel: { slot: 'feet', name: 'Red Platform Heels', price: 350 },
  khukuri: { slot: 'belt', name: 'Khukuri', price: 200 },
  selfie: { slot: 'hand', name: 'Selfie Stick', price: 250 },
  hiphop: { slot: 'move', name: 'Hip Hop Dance', price: 400 },
  taunt: { slot: 'move', name: 'Bring It On', price: 150 },
  gesture: { slot: 'move', name: 'Come and Get Me', price: 150 },
  neener: { slot: 'move', name: 'Neener Neener', price: 150 },   // these five: Kinetix's pack, CC BY-NC 4.0: free to share in a game that earns nothing (on this computer only until 18 Dec 2026)
  shoulder: { slot: 'move', name: 'Shoulder Brush', price: 150 },
  boxer: { slot: 'move', name: "Boxer's Pride", price: 150 },
  cutit: { slot: 'move', name: 'Cut It Out', price: 150 },
  cantsee: { slot: 'move', name: "You Can't See Me", price: 150 },
};
export const MOVES = Object.keys(CLOTHES).filter((c) => CLOTHES[c].slot === 'move');
/** Which clothes suit which runner (checked by eye, one by one). `not`: ones an outfit of theirs doesn't go with. Moves are for everyone, unless `moves` lists the only ones they can do. */
export const FOR_MEN = ['plaid', 'hoodie', 'paddy', 'whites'], FOR_WOMEN = ['leopard', 'dragon', 'winter', 'jewel', 'redheel'];   // (the owner's lists, 16 Dec 2026)
const PICKED = ['balaclava', ...FOR_MEN, ...FOR_WOMEN];   // things only some runners get, named one by one below
const ALL = Object.keys(CLOTHES).filter((c) => !PICKED.includes(c));
const NOT_FOR_WOMEN = ['topi'];   // no Dhaka Topi for the girls (owner's call, 18 Dec 2026)
const WOMEN = ALL.filter((c) => !NOT_FOR_WOMEN.includes(c));
export const FITS = {
  majid: { wear: [...ALL, ...FOR_MEN] }, shila: { wear: [...WOMEN, ...FOR_WOMEN] }, biralo: { wear: [...WOMEN.filter((c) => c !== 'snapback'), ...FOR_WOMEN] },
  hero: { wear: [...ALL, ...FOR_MEN], not: { classic: ['field', 'denim', 'plaid', 'hoodie', 'baggy', 'jeans', 'topi', 'khukuri'] } },   // his daura suruwal has its own skirt, sash and topi
  baloon: { wear: ['beanie', 'ribbed', 'topi', 'snapback', 'paddy', 'vans', 'trail', 'airlow', 'whites'], moves: ['hiphop'] },   // (the scan's hands are joined, so only his feet can dance)
  guddu: { wear: ['balaclava'], moves: [] },
  mota: { wear: ['field', 'denim', 'baggy', 'jeans', 'beanie', 'ribbed', 'topi', 'khukuri', 'selfie', 'snapback', 'vans', 'plaid', 'hoodie', 'paddy', 'whites', 'trail', 'airlow'] },   // (checked by eye on 16 Dec 2026, when he was on this computer only)
  bablue: { wear: ['field', 'baggy', 'beanie', 'ribbed', 'topi', 'selfie', 'snapback', 'vans', 'plaid', 'hoodie', 'paddy', 'whites', 'trail', 'airlow'] },   // he never gets off the scooter; the balaclava goes over his head as he rides
};
export const clothesKey = (c) => 'wear:' + c;
export const suits = (runner, outfit, c) => { const f = FITS[runner]; return !!(f && CLOTHES[c] && (CLOTHES[c].slot === 'move' ? f.moves || MOVES : f.wear).includes(c) && !((f.not || {})[outfit] || []).includes(c)); };
/** What a runner has on over their outfit: { top, legs, head, belt }, only things that are owned and suit them. */
export function wearing(s, runner, outfit = outfitOf(s, runner)) {
  const on = {}, w = (s.wear && s.wear[runner]) || {};
  for (const slot of Object.keys(SLOTS)) { const c = w[slot]; if (c && CLOTHES[c] && CLOTHES[c].slot === slot && s.owned.includes(clothesKey(c)) && suits(runner, outfit, c)) on[slot] = c; }
  if (on.top && CLOTHES[on.top].whole) delete on.legs;
  return on;
}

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
  const stick = s.owned.indexOf('selfie'); if (stick >= 0) s.owned[stick] = clothesKey('selfie');   // the Selfie Stick used to be an extra only Pablo carried
  s.wear = {}; if (raw && raw.wear && typeof raw.wear === 'object') for (const r of Object.keys(raw.wear)) if (raw.wear[r] && typeof raw.wear[r] === 'object') { const w = {}; for (const k of Object.keys(SLOTS)) if (typeof raw.wear[r][k] === 'string') w[k] = raw.wear[r][k]; s.wear[r] = w; }
  if (stick >= 0 && raw && raw.selfie) (s.wear.majid = s.wear.majid || {}).hand = 'selfie';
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
