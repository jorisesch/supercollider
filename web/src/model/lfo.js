// LFOs: two per track, in time with the tempo. In the engine each one is a
// small synth writing to a control bus that the track's notes read, so a note
// keeps moving while it sounds (see gb_lfo and lfoSlots below). Level and
// transpose can't be read from a bus (they are worked out per note), so for
// those, and without an engine, each note takes the LFO's value at its start
// (applyLfos). A step's own lock still wins over the LFO.

import { paramToUnit, trackParamSpecs, unitToParam } from './machines.js';

export const LFO_WAVES = ['SIN', 'TRI', 'SAW', 'SQR', 'RND'];
/** The same as the screen names them. */
export const LFO_SHAPES = ['SINE', 'TRIANGLE', 'RAMP', 'SQUARE', 'RANDOM'];
/** Cycle lengths in steps (16 steps = one bar). */
export const LFO_RATES = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 256];

export function makeLfo() { return { dest: null, wave: 0, rate: 16, depth: 0.5 }; }

export function rateLabel(steps) {
  const [n, what] = steps % 16 === 0 ? [steps / 16, 'BAR'] : [steps, 'STEP'];
  return `${n} ${what}${n === 1 ? '' : 'S'}`;
}

/** What an LFO does, in words: [between which values, how often]. `lo` and `hi` are the ends of its swing, as text. */
export function lfoWords(lfo, name, lo, hi) {
  if (!lfo.depth) return [`${name} STAYS AT ${lo}`, 'DEPTH IS 0: TURN IT UP TO HEAR IT'];
  const every = rateLabel(lfo.rate).replace(/^1 /, '');
  return LFO_WAVES[lfo.wave ?? 0] === 'RND' ? [`JUMPS ${name} AROUND FROM ${lo} TO ${hi}`, `A NEW PLACE EVERY ${every}`]
    : [`MOVES ${name} FROM ${lo} TO ${hi}`, `ONCE EVERY ${every}`];
}

/** After this many rounds the random shape starts again; the engine counts no further. */
export const ROUNDS = 1024;

/** A place in -1..1 for a round, the same in the engine (gb_lfo has this sum too). */
function randomPlace(round, seed) {
  const n = (round + seed * 131) % 1021;
  const h1 = (n * n + n * 7 + 409) % 1021;
  const h2 = (h1 * n + 263) % 1021;
  return ((h2 * h2 + h1 * 5 + n) % 1021) / 510 - 1;
}

/** How many rounds an LFO has made `pos` steps after it started, up to ROUNDS. */
export const lfoRounds = (rate, pos) => (((pos / rate) % ROUNDS) + ROUNDS) % ROUNDS;

/** The LFO's value in -1..1 at a position counted in steps. */
export function lfoValue(lfo, pos, seed = 0) {
  const rate = Math.max(1, lfo.rate ?? 16);
  const rounds = lfoRounds(rate, pos);
  const ph = rounds % 1;
  switch (LFO_WAVES[lfo.wave ?? 0]) {
    case 'TRI': return ph < 0.5 ? ph * 4 - 1 : 3 - ph * 4;
    case 'SAW': return ph * 2 - 1;
    case 'SQR': return ph < 0.5 ? 1 : -1;
    case 'RND': return randomPlace(Math.floor(rounds), seed);
    default: return Math.sin(ph * 2 * Math.PI);
  }
}

/**
 * Applies a track's LFOs at a step position. Returns { params, mix } with the
 * moved values; the track itself is not changed. Depth 1 covers half the
 * control's range each way.
 */
export function applyLfos(track, pos, seed = 0, skip = null) {
  const params = { ...track.params };
  const mix = { ...track.mix };
  const specs = trackParamSpecs(track.machine);
  (track.lfos ?? []).forEach((lfo, n) => {
    if (!lfo?.dest || !lfo.depth || skip?.[lfo.dest] != null) return;
    const spec = specs.find((s) => s.key === lfo.dest);
    if (!spec) return;
    const target = lfo.dest in params ? params : mix;
    const base = target[lfo.dest] ?? spec.def;
    const u = paramToUnit(spec, base) + lfoValue(lfo, pos, seed + n) * lfo.depth * 0.5;
    target[lfo.dest] = unitToParam(spec, u);
  });
  return { params, mix };
}

/** Controls that are worked out per note in the page, so an LFO on them is sampled at the note's start. */
const PER_NOTE = new Set(['amp', 'transpose']);

/**
 * What the engine's LFO synths need for one track: one entry per active LFO
 * that can run in the engine, [{ n, dest, base, depth, lo, hi, curve, wave, rate }].
 * base is the control's own setting in 0..1, rate the length of a round in steps.
 */
export function lfoSlots(track) {
  const specs = trackParamSpecs(track.machine);
  const out = [];
  (track.lfos ?? []).forEach((lfo, n) => {
    if (!lfo?.dest || !lfo.depth || PER_NOTE.has(lfo.dest)) return;
    const spec = specs.find((s) => s.key === lfo.dest);
    if (!spec) return;
    const value = (lfo.dest in track.params ? track.params : track.mix)[lfo.dest] ?? spec.def;
    out.push({
      n, dest: lfo.dest, base: paramToUnit(spec, value), depth: lfo.depth, lo: spec.min, hi: spec.max,
      curve: spec.curve === 'exp' ? 1 : 0, wave: lfo.wave ?? 0, rate: Math.max(1, lfo.rate ?? 16),
    });
  });
  return out;
}

/** The value an LFO is giving its control right now, in the control's own units. */
export function lfoNow(track, n, pos, seed = 0) {
  const lfo = track.lfos?.[n];
  const spec = trackParamSpecs(track.machine).find((s) => s.key === lfo?.dest);
  if (!spec) return null;
  const value = (lfo.dest in track.params ? track.params : track.mix)[lfo.dest] ?? spec.def;
  return unitToParam(spec, paramToUnit(spec, value) + lfoValue(lfo, pos, seed + n) * (lfo.depth ?? 0) * 0.5);
}
