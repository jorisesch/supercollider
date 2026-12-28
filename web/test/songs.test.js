import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SONGS, songFromSearch } from '../src/model/songs.js';
import { Store } from '../src/store.js';
import { validateProject } from '../src/model/project.js';
import { parsePart, printPart } from '../src/model/notation.js';

test('missing, invalid and partial song names leave normal startup alone', () => {
  for (const search of ['', '?song=', '?song=++', '?song=unknown', '?song=%E0%AA', '?song=high', '?other=high-pulpit']) {
    assert.equal(songFromSearch(search), null);
  }
});

for (const song of SONGS) {
  test(`${song.name} builds a valid project with whole-bar lines`, () => {
    const p = validateProject(song.build());
    assert.equal(p.tracks.length, 8);
    assert.ok(p.song.length > 0);
    for (const entry of p.song) assert.ok(p.parts.some((x) => x.id === entry.part), 'chain names a real part');
    for (const part of p.parts) {
      assert.ok([16, 32, 64].includes(part.length), `${part.name} is ${part.length} steps`);
      assert.ok(part.tracks.some((t) => t.some(Boolean)), `${part.name} has steps`);
      // every printed line must parse back to the same length (no line longer than its part)
      for (const line of printPart(part, p.tracks).split('\n').slice(1)) {
        const n = parsePart(line, p.tracks, null, 1).length;
        assert.equal(part.length % n, 0, `${part.name}: "${line}" has ${n} steps`);
      }
    }
  });
}

test('every song is in exactly one set', async () => {
  const { SETS, SONGS, songSets } = await import('../src/model/songs.js');
  const listed = SETS.flatMap((a) => a.songs);
  assert.equal(new Set(listed).size, listed.length, 'no song is in two sets');
  assert.deepEqual([...listed].sort(), SONGS.map((x) => x.id).sort());
  const sets = songSets();
  assert.equal(sets.length, SETS.length);
  assert.equal(sets.reduce((n, a) => n + a.songs.length, 0), SONGS.length);
});

test('UMBRA and INFINITY are sets of one song that plays forever', async () => {
  const { songSets } = await import('../src/model/songs.js');
  const { nextDjSong } = await import('../src/model/dj.js');
  for (const name of ['UMBRA', 'INFINITY']) {
    const set = songSets().find((s) => s.name === name);
    assert.deepEqual(set.songs.map((s) => s.name), [name]);
    let p = set.songs[0].build();
    for (let i = 1; i <= 3; i++) {
      p = nextDjSong(p).build();
      assert.equal(p.infinity.episode, i);
    }
  }
});
