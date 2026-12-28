// The dialogs behind SET and SONG: the flat song list, and the list to fill a set from (model in model/sets.js).

import { h } from './dom.js';
import { askText, open, pick } from './dialog.js';
import { binKey } from './drag.js';
import { NAME_MAX, allSongs, bringBack, createSet, deletedSongs, isBuiltInName, keepName, keepSong } from '../model/sets.js';

export const NO_ROOM = 'NO ROOM LEFT ON THIS DEVICE TO SAVE THAT';

const text = (label, detail) => [h('span.dialog-item-label', label), h('span.dialog-item-detail', detail ?? '')];

/** Keeps the open song among your songs, under a name you choose. Resolves to the song or null. */
export async function copyOpenSong(app) {
  const name = (await askText('NAME OF THE COPY', keepName(app.project)))?.trim().toUpperCase().slice(0, NAME_MAX);
  if (!name) return null;
  if (isBuiltInName(name)) { app.say(`${name} IS A BUILT-IN SONG: PICK ANOTHER NAME`, true, 4000); return null; }
  const song = keepSong(app.project, name);
  if (!song) { app.say(NO_ROOM, true, 4000); return null; }
  // the open song goes by the name it was kept under, so keeping it again updates it
  if (app.project.name !== name) app.store.edit('all', (p) => { p.name = name; });
  app.say(`${name} IS SAVED IN SONGS, AND OPEN NOW`, false, 3000);
  return song;
}

/** The bin behind a song in a list. `after` runs when the song is gone. */
const deleteKey = (app, song, after) => binKey(`Delete ${song.name}`, async () => { if (await app.deleteSong(song)) after(); });

/** The built-in songs deleted here: one or all of them back. */
async function pickBack(app) {
  const gone = deletedSongs();
  const ids = await pick('BRING BACK', [
    ...(gone.length > 1 ? [{ label: 'ALL OF THEM', detail: `${gone.length} songs`, value: gone.map((s) => s.id) }] : []),
    ...gone.map((s) => ({ label: s.name, detail: s.style, value: [s.id] })),
  ]);
  if (!ids) return;
  if (!bringBack(ids)) { app.say(NO_ROOM, true, 4000); return; }
  app.modes.render();
}

/**
 * The SONGS list. Resolves to the id of the picked song, 'new' or 'dice' for one that
 * is not in it yet, or null.
 */
export function pickFromSongs(app) {
  return new Promise((resolve) => {
    let d;
    const done = (v) => { d.close(); resolve(v); };
    const list = h('div.dialog-list');
    const title = h('div.dialog-title');
    const render = () => {
      const songs = allSongs();
      const now = app.project.name;
      const gone = deletedSongs().length;
      title.textContent = `SONGS  ·  ${songs.length}`;
      list.replaceChildren(...songs.map((s) => h('div.song-row',
        h('button.dialog-item', { class: s.name === now ? 'now' : '', on: { click: () => done(s.id) } }, ...text(s.name, s.style)),
        app.phone ? null : deleteKey(app, s, render))),
      gone && !app.phone ? h('button.dialog-item', { on: { click: async () => { await pickBack(app); render(); } } }, ...text('BRING BACK DELETED SONGS', String(gone))) : '');
    };
    render();
    d = open([
      title,
      // over the list, where they stay when it scrolls
      app.phone ? null : h('div.dialog-keys', ...[['+ EMPTY', 'new', 'Write a new song'], ['+ DICE', 'dice', 'A whole song at random. While a song plays, it mixes in when this part ends']]
        .map(([label, value, title]) => h('button.add', { title, on: { click: () => done(value) } }, label))),
      list,
      h('div.dialog-actions', h('button.small', { on: { click: () => done(null) } }, 'CANCEL')),
    ], () => resolve(null));
    list.querySelector('.now')?.scrollIntoView({ block: 'center' });
  });
}

/** Asks for a name and makes an empty set. Resolves to its id or null. */
export async function newSet(app) {
  const name = await askText('NAME OF THE SET', 'MY SET');
  if (!name?.trim()) return null;
  const set = createSet(name);
  if (!set) app.say(NO_ROOM, true, 4000);
  return set?.id ?? null;
}

/** Songs to add to a set, in the order of SONGS and with the open one in sight. The list stays open, so several can go in one after another. */
export function addSongs(app, current, add) {
  return new Promise((resolve) => {
    let d;
    const done = () => { d.close(); resolve(); };
    const count = (id) => current().slots.filter((s) => s.song.id === id).length;
    const row = (s) => {
      const detail = h('span.dialog-item-detail');
      const show = () => { const n = count(s.id); detail.textContent = n ? `IN THE SET${n > 1 ? ` ×${n}` : ''}` : s.style; btn.classList.toggle('added', n > 0); };
      const btn = h('button.dialog-item', { class: s.name === app.project.name ? 'now' : '', on: { click: () => { add(s); show(); } } }, h('span.dialog-item-label', s.name), detail);
      show();
      const el = h('div.song-row', btn, deleteKey(app, s, () => el.remove()));
      return el;
    };
    const list = h('div.dialog-list', ...allSongs().map(row));
    d = open([
      h('div.dialog-title', `ADD SONGS TO ${current().name}`),
      list,
      h('div.dialog-actions', h('button.small.primary', { on: { click: done } }, 'DONE')),
    ], resolve);
    list.querySelector('.now')?.scrollIntoView({ block: 'center' });
  });
}
