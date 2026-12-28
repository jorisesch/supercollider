// Built-in songs that changed their name. What a device holds about them (saved versions, kits,
// sets, the open song) moves along to the new name.

import { storage } from '../storage.js';

const KEYS = ['supercollider.versions.v1', 'supercollider.songkits.v1', 'supercollider.sets.v1', 'supercollider.deleted.v1', 'supercollider.project.v1', 'supercollider.unsaved.v1', 'supercollider.place.v1'];
// ids and names, old to new
const words = new Map([
  ['vaivaildi', 'vivaldi'], ['VAIVAILDI', 'VIVALDI'],
  ['baich', 'bach'], ['BAICH', 'BACH'],
  ['mozairt', 'mozart'], ['MOZAIRT', 'MOZART'],  // taken out since: a saved version becomes an own song
  ['waigner', 'wagner'], ['WAIGNER', 'WAGNER'],
  ['fun-elise', 'fur-elise'], ['FUN ELISE', 'FÜR ELISE'],
]);
const word = (x) => words.get(x) ?? x;

const moved = (x) => {
  if (Array.isArray(x)) return x.map(moved);
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [word(k), moved(v)]));
  return typeof x === 'string' ? word(x) : x;
};

for (const key of KEYS) {
  const text = storage.get(key);
  if (!text || ![...words.keys()].some((w) => text.includes(`"${w}"`))) continue;
  try { storage.set(key, JSON.stringify(moved(JSON.parse(text)))); } catch { /* not JSON: leave it as it is */ }
}
