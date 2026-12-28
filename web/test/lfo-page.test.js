import test from 'node:test';
import assert from 'node:assert/strict';
import { LFO_RATES, LFO_SHAPES, LFO_WAVES, ROUNDS, lfoRounds, lfoValue, lfoWords, makeLfo, rateLabel } from '../src/model/lfo.js';

test('the length of a round of an LFO reads as words', () => {
  assert.deepEqual([1, 8, 16, 24, 48].map(rateLabel), ['1 STEP', '8 STEPS', '1 BAR', '24 STEPS', '3 BARS']);
  for (const r of LFO_RATES) assert.ok(rateLabel(r).length <= 9);
  assert.equal(LFO_SHAPES.length, LFO_WAVES.length);
});

test('words say what an LFO does', () => {
  const lfo = { ...makeLfo(), dest: 'cutoff' };
  assert.deepEqual(lfoWords(lfo, 'CUTOFF', '200 HZ', '2.00k HZ'), ['MOVES CUTOFF FROM 200 HZ TO 2.00k HZ', 'ONCE EVERY BAR']);
  assert.deepEqual(lfoWords({ ...lfo, wave: 4, rate: 8 }, 'PAN', 'L20', 'R20'), ['JUMPS PAN AROUND FROM L20 TO R20', 'A NEW PLACE EVERY 8 STEPS']);
  assert.deepEqual(lfoWords({ ...lfo, depth: 0 }, 'PAN', 'C', 'C'), ['PAN STAYS AT C', 'DEPTH IS 0: TURN IT UP TO HEAR IT']);
});

test('the random shape stays in range, does not repeat itself soon and is new for every round', () => {
  const at = (round, seed = 0) => lfoValue({ wave: 4, rate: 16 }, round * 16, seed);
  const all = Array.from({ length: 64 }, (_, i) => at(i));
  assert.ok(all.every((v) => v >= -1 && v <= 1));
  assert.ok(new Set(all).size > 55);
  assert.ok(Math.abs(all.reduce((a, b) => a + b) / 64) < 0.25);
  assert.equal(at(3), lfoValue({ wave: 4, rate: 16 }, 3 * 16 + 15.9));
  assert.notEqual(at(3), at(3, 1));
});

/** A sequencer on an engine whose clock is moved by hand; `clocks` is what the LFOs were told. */
async function player() {
  globalThis.Worker = class { postMessage() {} };
  URL.createObjectURL = () => '';
  const { Sequencer } = await import('../src/seq/sequencer.js');
  const { emptyProject } = await import('../src/model/project.js');
  const clocks = [];
  let now = 0;
  const engine = { ready: true, latency: 0.1, lfoDue: false, now: () => now, bundle() {}, panic() {},
    clockLfos(...a) { this.lfoDue = false; clocks.push(a); } };
  const seq = new Sequencer({ project: emptyProject(), engine });
  const run = (to) => { while (now < to) { now += 0.02; seq.tick(); } };
  return { seq, engine, clocks, run };
}

test('the LFOs of the engine keep to the bar, also after the tempo or a rate changed', async () => {
  const { seq, engine, clocks, run } = await player();
  seq.play();
  run(4.1); // two bars at 120 BPM
  const start = clocks[0][0];
  assert.deepEqual(clocks.map(([, pos]) => pos), [0, 16, 32]);
  assert.ok(Math.abs(clocks[1][0] - start - 2) < 1e-9);
  seq.project.bpm = 100;
  engine.lfoDue = false;
  run(4.6);
  const [at, pos, dur] = clocks.at(-1);
  assert.equal(dur, 0.15);
  assert.ok(pos > 32 && pos < 48);
  assert.ok(Math.abs(at - (start + pos * 0.125)) < 1e-9); // from the step on which the new tempo starts
  engine.lfoDue = true; // EVERY was turned
  const before = clocks.length;
  run(4.8);
  assert.ok(clocks.length > before && clocks.at(-1)[1] === clocks.at(-2)[1] + Math.round((clocks.at(-1)[0] - clocks.at(-2)[0]) / 0.15));
  seq.stop();
});

test('rounds are counted from the place in the song', () => {
  assert.equal(lfoRounds(48, 24), 0.5);
  assert.equal(lfoRounds(16, 16 * ROUNDS + 8), 0.5);
});
