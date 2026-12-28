import test from 'node:test';
import assert from 'node:assert/strict';
import { Store } from '../src/store.js';
import { findSong } from '../src/model/sets.js';
import { addTrack, clonePart, copyTrack, makePart, moveTrack, removeTrack, trackLen, validateProject } from '../src/model/project.js';
import { dicePart } from '../src/model/roll.js';

/** The steps of every part under the name of their track, so that a part with an order of its own shows. */
const byName = (p) => Object.fromEntries(p.parts.map((part) => [part.id,
  Object.fromEntries(p.tracks.map((t, i) => [t.name, JSON.stringify([trackLen(part, i), part.tracks[i]])]))]));
const names = (p) => p.tracks.map((t) => t.name);

test('the tracks stand in the same order in every part, whatever is done to them', () => {
  const store = new Store(findSong('vivaldi'));
  store.save = () => {};
  const { project: p } = store;
  const whole = () => {
    const now = store.project;
    validateProject(now);
    for (const part of now.parts) {
      assert.equal(part.tracks.length, now.tracks.length, part.name);
      if (part.lens) assert.equal(part.lens.length, now.tracks.length, part.name);
    }
  };
  const start = names(p);
  const steps = byName(p);

  // drag the first track to the third place: every part keeps its own steps with the right track
  store.edit('tracks', (x) => moveTrack(x, 0, 3));
  whole();
  assert.deepEqual(names(p), [start[1], start[2], start[0], ...start.slice(3)]);
  assert.deepEqual(byName(p), steps);

  // + TRACK, EMPTY and COPY: at the end of every part
  store.edit('tracks', (x) => { addTrack(x, x.tracks[0].machine); });
  whole();
  store.edit('tracks', (x) => { copyTrack(x, 2); });
  whole();
  const added = names(p).slice(-2);
  for (const part of p.parts) {
    assert.ok(part.tracks.at(-2).every((s) => !s), `${added[0]} is empty in ${part.name}`);
    assert.deepEqual(part.tracks.at(-1), part.tracks[2]);
  }

  // COPY and DICE of a part, then move again: old and new parts move alike
  const copy = clonePart(p.parts[0], 'COPY');
  const rolled = makePart('ROLLED', p.tracks, '', 32);
  dicePart({ ...p, parts: [...p.parts, rolled] }, rolled);
  store.edit('parts', (x) => { x.parts.push(copy, rolled); });
  whole();
  const all = byName(p);
  assert.deepEqual(all[copy.id], all[p.parts[0].id]);
  assert.ok(rolled.tracks.some((t) => t.some(Boolean)));
  store.edit('tracks', (x) => moveTrack(x, x.tracks.length - 1, 0));
  whole();
  assert.equal(names(p)[0], added[1]);
  assert.deepEqual(byName(p), all);
  store.edit('steps', (x) => { dicePart(x, x.parts[1]); });
  whole();

  // DELETE, then UNDO all the way back
  store.edit('tracks', (x) => { removeTrack(x, 4); });
  whole();
  while (store.undoStack.length) { store.undo(); whole(); }
  assert.deepEqual(names(store.project), start);
  assert.deepEqual(byName(store.project), steps);
  clearTimeout(store.saveTimer);
});
