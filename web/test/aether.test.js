import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReverie, colours } from '../src/model/songs-reverie.js';
import { buildSirocco } from '../src/model/songs-sirocco.js';
import { SONGS } from '../src/model/songs.js';
import { findSet, placeOf } from '../src/model/sets.js';
import { parsePart, printPart } from '../src/model/notation.js';
import { infinityContinues, infinityLabel, infinityNext } from '../src/model/songs-infinity.js';
import { MACHINES } from '../src/model/machines.js';
import { KITS, applyKit, roleOfTrack } from '../src/model/presets.js';
import { validateProject } from '../src/model/project.js';
import { MIX_BARS, mixBpm, mixGain, nextDjSong, planMix, shapeTrack } from '../src/model/dj.js';
import { SCALES } from '../src/model/gen.js';

const HOURS = 6 * 3600;

for (const [name, build] of [['REVERIE', buildReverie], ['SIROCCO', buildSirocco]]) {
  test(`${name} goes on for hours: every episode valid, in a near key and a slow tempo, never the same mood twice running`, () => {
    let p = build(5);
    let handedOn = 0;
    for (let seed = 1; p.infinity.seconds < HOURS; seed++) {
      assert.ok(seed < 200);
      validateProject(structuredClone(p));
      const next = infinityNext(p, seed);
      const [a, b] = [p.infinity, next.infinity];
      assert.equal(next.name, name);
      assert.equal(b.episode, a.episode + 1);
      assert.equal(b.seconds, a.seconds + a.length);
      assert.ok([0, 5, 7].includes((b.root - a.root + 12) % 12));
      assert.notEqual(b.flavor, a.flavor);
      assert.ok(b.bpm >= 58 && b.bpm <= 78 && b.length > 180 && b.length < 480);
      assert.ok(infinityLabel(b).startsWith(`${name} ${b.episode + 1} · `));
      if (b.theme && b.theme === a.theme) handedOn++;
      const plan = planMix(p, next);
      assert.ok(plan.fade && plan.bars === MIX_BARS);
      assert.equal(p.parts.find((x) => x.id === plan.aPart).name, name === 'REVERIE' ? 'EBB' : 'DUST');
      assert.equal(next.parts.find((x) => x.id === plan.bPart).name, name === 'REVERIE' ? 'DAWN' : 'SAND');
      p = next;
    }
    if (name === 'REVERIE') assert.ok(handedOn > 5, 'the theme is handed on now and then');
    assert.ok(infinityContinues(p));
  });
}

test('in the AETHER set the soundscape that plays goes on; the other one starts in its key when it is picked', () => {
  const set = findSet('AETHER');
  assert.deepEqual(set.slots.map((s) => s.song.name), ['REVERIE', 'SIROCCO']);
  set.slots.forEach(({ song }, i) => {
    const p = song.build();
    const next = nextDjSong(p, placeOf(set, i));
    assert.equal(next.place.k, set.slots[i].k);
    assert.equal(next.build().infinity.episode, 1);
    const other = set.slots[1 - i].song.build(p);
    assert.equal(other.infinity.root, p.infinity.root);
    assert.ok(planMix(p, other).fade, 'they fade into each other');
  });
  assert.ok(SONGS.find((s) => s.id === 'sirocco').build().infinity.root >= 0);
});

test('SIROCCO: every line reads back whole, the reed keeps its register and the rise only grows', () => {
  for (let seed = 1; seed <= 150; seed++) {
    const p = buildSirocco(seed);
    for (const part of p.parts) {
      for (const line of printPart(part, p.tracks).split('\n').slice(1)) assert.equal(part.length % parsePart(line, p.tracks, null, 1).length, 0, `${seed} ${part.name}: ${line}`);
      for (const n of part.tracks[3].flatMap((s) => s?.notes ?? [])) assert.ok(n >= 50 && n <= 84, `${seed}: reed at ${n}`);
    }
    const drums = p.parts.find((x) => x.name === 'RISE').tracks[6].filter(Boolean).map((s) => s.locks.amp);
    assert.deepEqual(drums, [...drums].sort((a, b) => a - b));
  }
});

test('the same seed writes the same episode', () => {
  const notes = (p) => JSON.stringify(p.parts.map((x) => x.tracks));
  assert.equal(notes(buildReverie(42)), notes(buildReverie(42)));
});

test('the chords stay soft: nothing sounds a minor ninth above the drone, and G stays in the scale', () => {
  for (let seed = 1; seed <= 150; seed++) {
    const p = buildReverie(seed);
    for (const part of p.parts.filter((x) => x.length === 64)) {
      let root = null;
      for (let i = 0; i < 64; i++) {
        root = part.tracks[0][i]?.notes[0] ?? root;
        for (const ti of [1, 2, 3, 4]) for (const n of part.tracks[ti][i]?.notes ?? []) assert.notEqual((n - root) % 12, 1, `${seed} ${part.name} ${i}`);
      }
    }
    const { root } = p.infinity;
    const used = new Set(p.parts.flatMap((x) => x.tracks[1].flatMap((s) => s?.notes ?? [])).map((n) => (n - root + 120) % 12));
    for (const ti of [3, 4, 5]) {
      const { gen } = p.tracks[ti];
      assert.equal(gen.root, root + 1);
      // the third of the five-note scale is the third the chords have
      assert.ok(used.has(SCALES[gen.scale][1].includes(4) ? 4 : 3) && !used.has(SCALES[gen.scale][1].includes(4) ? 3 : 4));
    }
  }
  assert.equal(new Set(colours([0, 2, 4, 5, 7, 9, 11], 0, 0)).size, 4);
});

test('songs without a kick lie on top of each other instead of swapping, with no hole between them', () => {
  const a = buildReverie(1);
  const b = infinityNext(a, 2);
  const plan = planMix(a, b);
  for (let bar = 0; bar < MIX_BARS; bar++) {
    const power = mixGain(plan, 'a', 'bass', bar) ** 2 + mixGain(plan, 'b', 'music', bar) ** 2;
    assert.ok(power > 0.9 && power < 2, `bar ${bar}: ${power}`);
  }
  assert.ok(shapeTrack(plan, 'b', 1, b.tracks[1], 0), 'the next one is there from the first bar');
  assert.equal(mixBpm(plan, 0), a.bpm);
  assert.equal(mixBpm(plan, MIX_BARS), b.bpm);
});

test('the AETHER kit dresses any song, and other kits dress AETHER but leave its air alone', () => {
  const p = buildReverie(3);
  assert.deepEqual(p.tracks.map(roleOfTrack), ['bass', 'pad', 'pad', 'lead', 'lead', 'lead', 'fx', 'tom']);
  assert.equal(applyKit(p, KITS.find((k) => k.id === 'trance')), 7);
  assert.equal(p.tracks[6].machine, 'aeair');
  const { sounds } = KITS.find((k) => k.id === 'aether');
  for (const sound of Object.values(sounds)) for (const key of Object.keys(sound.params)) assert.ok(MACHINES[sound.machine].params.some((s) => s.key === key));
  assert.deepEqual([sounds.bass, sounds.lead, sounds.pad].map((s) => s.machine), ['aedrone', 'aeglass', 'aepad']);
});
