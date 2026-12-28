// The song library of this public edition: the classical remakes and the songs that play forever
// (two endless club channels and two endless soundscapes). Each song sets up its own 8 tracks
// (machines and sound settings), its parts in live-code notation, and a chain.

import { KITS, applyKit } from './presets.js';
import { REMAKE_SONGS } from './songs-remakes.js';
import { REMAKE_SONGS_2 } from './songs-remakes-2.js';
import { REVERIE_NAME, buildReverie } from './songs-reverie.js';
import { SIROCCO_NAME, buildSirocco } from './songs-sirocco.js';
import { INFINITY_NAME, UMBRA_NAME, buildInfinity, buildUmbra } from './songs-infinity.js';

export const SONGS = [
  ...REMAKE_SONGS,
  ...REMAKE_SONGS_2,
  // written afresh every time it plays; DJ mode keeps the selected channel playing (songs-infinity.js)
  { id: 'umbra', name: UMBRA_NAME, channel: true, style: 'DARK MELODIC TECHNO · ENDLESS', build: () => buildUmbra() },
  // the two soundscapes start in the key of what plays, when that is an endless song too
  { id: 'reverie', name: REVERIE_NAME, channel: true, style: 'ENDLESS SOUNDSCAPE · DREAMY', build: (from) => buildReverie(undefined, null, from?.infinity?.root) },
  { id: 'sirocco', name: SIROCCO_NAME, channel: true, style: 'ENDLESS SOUNDSCAPE · TENSE, FOR FILM', build: (from) => buildSirocco(undefined, null, from?.infinity?.root) },
  { id: 'infinity', name: INFINITY_NAME, channel: true, style: 'ENDLESS · MIXED STYLES', build: () => buildInfinity() },
];

/** A song link accepts a library title or its stable id, e.g. high%20pulpit or high-pulpit. */
export function songFromSearch(search) {
  const query = new URLSearchParams(search);
  const title = query.get('song')?.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!title) return null;
  const song = SONGS.find((song) => song.name.toLowerCase() === title || song.id === title);
  if (!song) return null;
  const kitId = query.get('kit')?.trim().toLowerCase();
  const kit = KITS.find((k) => k.id === kitId);
  if (!kit) return song;
  return { ...song, build() {
    const project = song.build();
    applyKit(project, kit);
    return project;
  } };
}

/**
 * The built-in sets (your own live in sets.js): a set is a list of songs that DJ mode plays in order. To regroup, edit this table
 * only: a set is a name, a line about it and the ids of its songs. A song left out of every set
 * shows up under OTHER, so nothing can get lost. UMBRA and INFINITY hold one song each, which
 * plays forever, and AETHER two: the one that plays goes on until you pick the other.
 */
export const SETS = [
  { name: 'REMAKES', about: 'CLASSICAL PIECES AS CLUB TRACKS', songs: ['ground-bass', 'fur-elise', 'acid-king', 'well-tempered', 'vivaldi', 'bach', 'wagner', 'tchaikovsky'] },
  { name: 'UMBRA', about: 'PLAYS FOREVER · DARK MELODIC TECHNO', songs: ['umbra'] },
  { name: 'AETHER', about: 'PLAYS FOREVER · SOUNDSCAPES', songs: ['reverie', 'sirocco'] },
  { name: 'INFINITY', about: 'PLAYS FOREVER · MIXED STYLES', songs: ['infinity'] },
];

/** The sets with their songs looked up: [{ name, about, songs: [song] }]. */
export function songSets() {
  const byId = new Map(SONGS.map((x) => [x.id, x]));
  const used = new Set();
  const out = SETS.map((a) => ({ name: a.name, about: a.about, songs: a.songs.map((id) => byId.get(id)).filter((x) => x && !used.has(x.id) && used.add(x.id)) }));
  const rest = SONGS.filter((x) => !used.has(x.id));
  if (rest.length) out.push({ name: 'OTHER', about: '', songs: rest });
  return out.filter((a) => a.songs.length);
}
