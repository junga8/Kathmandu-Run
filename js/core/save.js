// Save data: defaults, loading with migration from older versions, and writing.
// Storage is any object with get(key, fallback) and set(key, value), so tests can use a plain map.
import { migrateWardrobe } from './wardrobe.js';

export const SAVE_KEY = 'kd_save_v3';
export const BACKUP_KEY = 'kd_save_v3_backup';   // the last save that was written and read back intact
export const CORRUPT_KEY = 'kd_save_v3_corrupt'; // a damaged save is kept here, never thrown away
const OLD_KEYS = ['kd_save_v2'];
const LEGACY_BEST = 'kd_best';

export const DEFAULT_KEYS = {
  left: ['ArrowLeft', 'a', 'A'],
  right: ['ArrowRight', 'd', 'D'],
  jump: ['ArrowUp', 'w', 'W', ' '],
  slide: ['ArrowDown', 's', 'S'],
  pause: ['p', 'P', 'Escape'],
};

const DEFAULTS = {
  v: 3,
  best: 0, bank: 0, bill: 1,
  runner: 'majid', outfit: 'classic', owned: ['classic'],   // outfit: the shared outfit of older saves (read only by the migration)
  outfits: {},                                 // each runner's outfit: { hero: 'disco', biralo: 'jacket' } (see wardrobe.js)
  wear: {},                                    // shared clothes each runner has on: { majid: { top: 'denim', head: 'beanie' } } (see wardrobe.js)
  pet: false, lab: false, tut: false,   // pet: Puffy runs along; lab: the Labrador puppy does (the third dog, the street dog, was taken out on 18 Dec 2026)
  missions: { prog: {}, done: [] },
  mixed: false,                                // places unlocked the old way have been carried over (the route is now shuffled)
  met: {},                                     // how often each tip has been given during a run: { police: 3 } (see TELL in js/game/15-ui.js)
  levels: {},                                  // per-level best: { stars, score, time }
  sights: [],                                  // the city's landmarks you have run past (ids, js/game/06c-landmarks.js)
  set: {
    music: true, sfx: true, dev: false, saver: false, haptics: true,
    volMaster: 0.9, volMusic: 0.7, volSfx: 0.9,
    shake: true, reducedMotion: false, textSize: 1, tapZones: false,
    keys: DEFAULT_KEYS,
  },
};

const clone = (o) => JSON.parse(JSON.stringify(o));
export const defaults = () => clone(DEFAULTS);

/** Copies values from `src` into `dst` only where the key exists in `dst` with the same type. */
function mergeTyped(dst, src) {
  if (!src || typeof src !== 'object') return dst;
  for (const k of Object.keys(dst)) {
    const v = src[k];
    if (v === undefined || v === null) continue;
    if (Array.isArray(dst[k])) { if (Array.isArray(v)) dst[k] = v.slice(); continue; }
    if (typeof dst[k] === 'object') { mergeTyped(dst[k], v); continue; }
    if (typeof v === typeof dst[k]) dst[k] = v;
  }
  return dst;
}

/** Turns anything read from storage (any version, possibly corrupt) into a complete v3 save. Never throws. */
export function migrate(raw, legacyBest = 0) {
  const s = defaults();
  if (raw && typeof raw === 'object') {
    mergeTyped(s, raw);
    // free-form maps keep their own keys
    if (raw.missions && typeof raw.missions === 'object') {
      if (raw.missions.prog && typeof raw.missions.prog === 'object') s.missions.prog = { ...raw.missions.prog };
      if (Array.isArray(raw.missions.done)) s.missions.done = raw.missions.done.filter((x) => typeof x === 'string');
    }
    if (raw.levels && typeof raw.levels === 'object') s.levels = { ...raw.levels };
    if (raw.met && typeof raw.met === 'object') for (const k of Object.keys(raw.met)) if (raw.met[k] > 0) s.met[k] = raw.met[k] | 0;
    if (raw.set && raw.set.keys && typeof raw.set.keys === 'object') {
      for (const a of Object.keys(DEFAULT_KEYS)) {
        const k = raw.set.keys[a];
        s.set.keys[a] = Array.isArray(k) && k.length ? k.filter((x) => typeof x === 'string') : DEFAULT_KEYS[a].slice();
      }
    }
  }
  if (!s.owned.includes('classic')) s.owned.unshift('classic');
  migrateWardrobe(s, raw);
  s.best = Math.max(s.best | 0, legacyBest | 0);
  s.v = 3;
  return s;
}

function readJSON(storage, key) {
  try { const t = storage.get(key, null); return t ? JSON.parse(t) : null; } catch (e) { return null; }
}

/** Loads the newest save found (v3, else its backup, else v2), plus the very first version's best score.
 *  If the main save is damaged it is copied to CORRUPT_KEY and the backup is used; `info.recovered` says so. */
export function loadSave(storage, info = {}) {
  let raw = readJSON(storage, SAVE_KEY);
  if (!raw) {
    const text = storage.get(SAVE_KEY, null);
    if (text) { storage.set(CORRUPT_KEY, text); info.recovered = 'damaged'; }
    raw = readJSON(storage, BACKUP_KEY);
    if (raw && text) info.recovered = 'backup';
  }
  if (!raw) for (const k of OLD_KEYS) { raw = readJSON(storage, k); if (raw) break; }
  const legacy = parseInt(storage.get(LEGACY_BEST, '0'), 10) || 0;
  return migrate(raw, legacy);
}

/** Writes the save, reads it back, and only then refreshes the backup. Returns false if storage refused it (full or blocked). */
export function writeSave(storage, s) {
  const text = JSON.stringify(s);
  if (storage.set(SAVE_KEY, text) === false || storage.get(SAVE_KEY, null) !== text) return false;
  storage.set(BACKUP_KEY, text);
  return true;
}
