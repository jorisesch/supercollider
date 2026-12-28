import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOPS, SIXTEENTH, loopAt } from '../src/model/stutter.js';

const [quarter, eighth, sixteenth, thirtySecond] = LOOPS;

test('STUTTER goes from a quarter to a thirty-second in four equal stretches', () => {
  assert.deepEqual(LOOPS.map(([name]) => name), ['1/4', '1/8', '1/16', '1/32']);
  assert.equal(loopAt(0), null);
  assert.deepEqual([0.1, 0.3, 0.6, 0.8, 1].map((u) => loopAt(u)), [quarter, eighth, sixteenth, thirtySecond, thirtySecond]);
  assert.equal(loopAt(SIXTEENTH), sixteenth);
});

test('STUTTER keeps its loop when the finger wobbles on a border', () => {
  assert.equal(loopAt(0.27, quarter), quarter);
  assert.equal(loopAt(0.31, quarter), eighth);
  assert.equal(loopAt(0.23, eighth), eighth);
  assert.equal(loopAt(0.19, eighth), quarter);
  assert.equal(loopAt(0.9, quarter), thirtySecond);
  assert.equal(loopAt(0.01, quarter), null);
});
