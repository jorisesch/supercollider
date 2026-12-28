import test from 'node:test';
import assert from 'node:assert/strict';

// What a device holds from when VIVALDI was called VAIVAILDI.
const { SONGS } = await import('../src/model/songs.js');
const version = { ...SONGS.find((s) => s.id === 'vivaldi').build(), name: 'VAIVAILDI', bpm: 99 };
const slot = (song) => ({ k: `k-${song}`, song });

test('a renamed song keeps its saved version and its place in sets', async () => {
  const saved = new Map([
    ['supercollider.versions.v1', JSON.stringify({ vaivaildi: version, mozairt: { ...version, name: 'MOZAIRT' } })],
    ['supercollider.sets.v1', JSON.stringify({ own: [{ id: 'set-a', name: 'MINE', slots: ['vivaldi', 'vaivaildi'].map(slot) }], edited: { REMAKES: ['baich', 'fun-elise'].map(slot) }, draft: {} })],
    ['supercollider.project.v1', JSON.stringify(version)],
    ['supercollider.deleted.v1', JSON.stringify({ ids: ['waigner'] })],
    ['supercollider.unsaved.v1', 'file'],
  ]);
  globalThis.localStorage = { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v), removeItem: (k) => saved.delete(k) };
  await import('../src/model/renamed.js?device');
  const sets = await import('../src/model/sets.js?renamed');

  assert.equal(sets.findSong('vivaldi').build().bpm, 99, 'the saved version is still there');
  assert.equal(sets.findSong('vivaldi').build().name, 'VIVALDI');
  assert.deepEqual(sets.findSet('set-a').slots.map((s) => s.song.id), ['vivaldi', 'vivaldi']);
  assert.deepEqual(sets.findSet('REMAKES').slots.map((s) => s.song.id), ['bach', 'fur-elise']);
  assert.equal(JSON.parse(saved.get('supercollider.project.v1')).name, 'VIVALDI', 'and so is the song that was open');
  assert.equal(saved.get('supercollider.unsaved.v1'), 'file');
  assert.deepEqual(sets.ownSongs().map((x) => x.name), ['MOZART'], 'a version of a song that was taken out becomes their own');
  assert.deepEqual(sets.deletedSongs().map((x) => x.id), ['wagner'], 'a song deleted under its old name stays deleted');
});
