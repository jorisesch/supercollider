// SIROCCO: the tense one of the two endless soundscapes in the AETHER set, music for a film that has
// not been shot. A low drone, wind over sand, a lone reed, walls of low brass, and drums that come
// nearer. It is written afresh from a seed every five minutes or so, like REVERIE (songs-reverie.js).
//
// Where the tension comes from:
//   - the harmony hardly moves: everything stands on one note, and what moves goes by semitones
//     (the second degree of these scales is a semitone up, and leans on the root)
//   - an ostinato in threes and twos that never quite sits on the beat
//   - builds that climb for eight bars, and a hollow that can come where the storm was expected
// Episodes start and end on the bare root and fifth, so two keys a fifth apart can overlap.

import { buildSong, hold } from './song-build.js';
import { chainBars } from './forms.js';
import { SCALES, seeded } from './gen.js';
import { noteName } from './notation.js';
import { PRESETS } from './presets.js';

export const SIROCCO_NAME = 'SIROCCO';

// `turns`: the horn's four bars, in semitones from the root. `lean`: what the strings hold over the
// root, two bars each.
const MOODS = {
  desert: { label: 'DESERT', mode: 'HIJAZ', scale: [0, 1, 4, 5, 7, 8, 10], reed: 'DUNES', drone: 'THROAT',
    turns: [[0, 0, 1, 0], [0, 0, 1, -2], [0, -4, -2, 1]], lean: [[[7, 12], [8, 13]], [[7, 12], [5, 13]]] },
  temple: { label: 'TEMPLE', mode: 'DOUBLE HARMONIC', scale: [0, 1, 4, 5, 7, 8, 11], reed: 'CALL', drone: 'THROAT',
    turns: [[0, 1, 0, 1], [0, 0, -4, 1], [0, 0, 1, 5]], lean: [[[7, 12], [8, 11]], [[7, 16], [8, 13]]] },
  night: { label: 'NIGHT RIDE', mode: 'PHRYGIAN', scale: [0, 1, 3, 5, 7, 8, 10], reed: 'WHISPER', drone: 'SEABED',
    turns: [[0, 0, 1, 1], [0, -4, 0, 1], [0, 3, 1, 0]], lean: [[[7, 15], [8, 13]], [[7, 12], [8, 15]]] },
};

// The ostinato, one bar: r the root, 5 the fifth, b the semitone that leans on the root, o the octave.
const OSTINATI = ['r..r..r.r..r..b.', 'r.rr..r.r.rr..b.', 'r..r..5.r..r..b.', 'r.r.rr.r.r.rr.b.', 'r..o..r.r..o..b.'];
// The drums: low skins and high ones.
const LOWS = [['X.....x.....x...', 'X.....x...x.xx..'], ['X..x......X.....', 'X..x......X..xx.'], ['X.......x.x.....', 'X.......x.xx.xx.']];
const HIGHS = ['..o.x..o..o.x.o.', '...ox..o...ox.oo', '..ox..ox..ox.ox.'];
const RUMBLE = ['X...............', '................', 'x.....o.........', '................'];

const ARCS = [
  [['SAND', 2], ['REED', 3], ['OMEN', 3], ['MARCH', 4], ['RISE', 2], ['ONSLAUGHT', 4], ['HOLLOW', 3], ['DUST', 1]],
  [['SAND', 2], ['OMEN', 3], ['REED', 3], ['RISE', 2], ['HOLLOW', 2], ['MARCH', 4], ['RISE', 1], ['ONSLAUGHT', 4], ['DUST', 1]],
  [['SAND', 1], ['REED', 2], ['MARCH', 4], ['HOLLOW', 3], ['OMEN', 3], ['RISE', 2], ['ONSLAUGHT', 5], ['REED', 1], ['DUST', 1]],
];

const pick = (rng, list) => list[Math.floor(rng() * list.length)];
const preset = (machine, name, over = {}) => ({ ...PRESETS[machine].find((x) => x[0] === name)[1], ...over });
const line = (slug, body) => `${slug}: ${body}`;
const text = (...lines) => lines.filter(Boolean).join('\n');
const names = (notes) => notes.map(noteName).join('+');

/**
 * The reed: two phrases in four bars. Each climbs from the fifth or the root, circles its highest
 * note with a quick turn, and sinks back by step. Notes touch, so they slide into each other.
 */
function reedLine(rng, scale, base) {
  const at = (d) => base + scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  const steps = Array(64).fill('.');
  const put = (i, len, d, soft) => {
    steps[i] = noteName(at(d)) + (soft ? "'" : '');
    for (let k = 1; k < len; k++) steps[i + k] = '_';
  };
  const top = pick(rng, [4, 5, 5]);
  const phrases = [
    { start: pick(rng, [0, 2, 4]), from: pick(rng, [0, 2]), peak: top, home: pick(rng, [1, 4]) },
    { start: 32 + pick(rng, [0, 2, 6]), from: pick(rng, [1, 3]), peak: top + pick(rng, [0, 1, 2]), home: 0 },
  ];
  for (const { start, from, peak, home } of phrases) {
    let i = start;
    put(i, 4, from); i += 4;
    if (peak - from > 2) { put(i, 2, Math.floor((from + peak) / 2)); i += 2; }
    put(i, 1, peak + 1, true); put(i + 1, 1, peak, true); put(i + 2, 7, peak); i += 9; // the turn, and the long note
    for (let d = peak - 1; d > home; d -= rng() < 0.35 ? 2 : 1) {
      const len = i % 2 ? 1 : pick(rng, [1, 2, 2]);
      if (i + len > (start < 32 ? 24 : 56)) break;
      put(i, len, d, len === 1); i += len;
    }
    put(i, Math.min(8, 64 - i), home);
  }
  return steps.join(' ');
}

/** One episode. `prev` is the `infinity` field of the one before it; `near` the root to start on after another song. */
export function buildSirocco(seed = Math.floor(Math.random() * 2 ** 31), prev = null, near = null) {
  const rng = seeded(seed);
  const episode = prev ? prev.episode + 1 : 0;
  const seconds = prev ? prev.seconds + prev.length : 0;
  const move = rng();
  const root = prev ? (prev.root + (move < 0.3 ? 0 : move < 0.65 ? 7 : 5)) % 12 : near ?? Math.floor(rng() * 12);
  const flavor = pick(rng, Object.keys(MOODS).filter((m) => m !== prev?.flavor));
  const mood = MOODS[flavor];
  const bpm = Math.round(72 + 6 * Math.sin((2 * Math.PI * seconds) / (1.5 * 3600)));

  const low = 33 + ((root + 12 - 9) % 12); // a1 to g#2
  const mid = low + 12;
  const drone = line('drone', hold(noteName(low), 64));
  const wind = line('wind', hold(noteName(low + 36), 64));
  const turns = pick(rng, mood.turns);
  const lean = pick(rng, mood.lean);
  const horn = (list, len = 11) => line('horns', list.map((n) => (n == null ? '.... .... .... ....' : `${hold(names([low + n, low + n + 7]), len)} ${Array(16 - len).fill('.').join(' ')}`)).join('   '));
  const strings = (list, up = 12) => line('strings', list.map((c) => hold(names(c.map((n) => mid + up + n)), 64 / list.length)).join('   '));
  const bare = strings([[0, 7]]);
  const cell = pick(rng, OSTINATI);
  const pitch = { r: 0, 5: 7, b: 1, o: 12 };
  const ostinato = (up = 0) => line('pulse', [...cell.repeat(4)].map((ch, i) => {
    if (ch === '.') return '.';
    // the last bar leans harder
    const n = i >= 48 && ch === 'r' && i % 16 >= 8 ? 1 : pitch[ch];
    return noteName(mid + up + n) + (i % 16 === 0 ? '!' : i % 4 ? "'" : '');
  }).join(' '));
  const lows = pick(rng, LOWS);
  const highs = pick(rng, HIGHS);
  const war = line('drums', `${lows[0]} ${lows[0]} ${lows[0]} ${lows[1]}`);
  const skins = line('skins', highs);
  const reed = reedLine(rng, mood.scale, 57 + ((root + 12 - 9) % 12) - (root === 7 || root === 8 ? 12 : 0));
  const answer = reedLine(rng, mood.scale, 57 + ((root + 12 - 9) % 12) - (root === 7 || root === 8 ? 12 : 0));

  const project = buildSong({
    name: SIROCCO_NAME,
    bpm,
    tracks: [
      ['DRONE', 'aedrone', { amp: 0.3, revSend: 0.12 }, preset('aedrone', mood.drone, { attack: 2, release: 4 }),
        [{ dest: 'over', wave: 0, rate: 128, depth: 0.7 }]],
      ['HORNS', 'aehorn', { amp: 0.62, revSend: 0.4 }, preset('aehorn', pick(rng, ['WALL', 'WALL', 'WARNING']))],
      ['STRINGS', 'bow', { amp: 0.3, revSend: 0.5 }, preset('bow', 'TREMOLO', { attack: 1.6, release: 2.2, bright: 0.45 }),
        [{ dest: 'trem', wave: 0, rate: 96, depth: 0.5 }]],
      ['REED', 'aereed', { amp: 0.36, pan: 0.12, revSend: 0.6, dlySend: 0.3 }, preset('aereed', mood.reed)],
      ['PULSE', 'bow', { amp: 0.42, pan: -0.12, revSend: 0.25, dlySend: 0.1 }, preset('bow', 'SPICCATO', { bright: 0.35 }),
        [{ dest: 'bright', wave: 0, rate: 128, depth: 0.5 }]],
      ['WIND', 'aeair', { amp: 0.95, revSend: 0.35 }, preset('aeair', 'SANDSTORM'),
        [{ dest: 'pan', wave: 0, rate: 96, depth: 0.6 }]],
      ['DRUMS', 'tm8', { amp: 0.75, revSend: 0.4 }, { tune: 54, decay: 0.95, drop: 0.3, noise: 0.4 }],
      ['SKINS', 'tom', { amp: 0.32, pan: 0.2, revSend: 0.35, dlySend: 0.12 }, { tune: 165, decay: 0.16, bend: 1.4, skin: 0.6, drive: 0.25 }],
    ],
    master: { duck: 0, revSize: 0.9, revDamp: 0.4, dlyFb: 0.45, volume: 0.72 },
    parts: {
      SAND: { len: 64, text: text(drone, wind, bare, line('drums', RUMBLE.join(' '))), locks: { strings: { amp: 0.13 }, drums: { amp: 0.45 } } },
      REED: { len: 64, text: text(drone, wind, line('reed', reed), line('drums', RUMBLE.join(' '))), locks: { drums: { amp: 0.5 } } },
      OMEN: { len: 64, text: text(drone, wind, strings(lean), horn([turns[0], null, turns[2], null], 14), ostinato(), line('drums', RUMBLE.join(' '))), locks: { pulse: { amp: 0.2 }, horns: { amp: 0.5, swell: 0.9, attack: 0.9 } } },
      MARCH: { len: 64, text: text(drone, wind, horn([turns[0], null, turns[2], null]), strings(lean), ostinato(), line('reed', answer), war), locks: { strings: { amp: 0.2 }, horns: { amp: 0.52 } } },
      HOLLOW: { len: 64, text: text(wind, strings([[24, 25], [24, 31]], 0), line('reed', reed), line('skins', '.... .... .... ..o.')), locks: { strings: { amp: 0.16 }, reed: { amp: 0.27, hum: 0.7 }, wind: { amp: 1.15 } } },
      RISE: { len: 64, text: text(drone, wind, strings([[0, 7], [1, 8], [3, 10], [4, 11]]), ostinato(), horn([null, null, 0, 1], 15), line('drums', `${'x...'.repeat(4)} ${'x...'.repeat(4)} ${'x.x.'.repeat(4)} xxxxxxxxxxxxXXXX`), line('skins', `${highs} ${highs} ${'xoxo'.repeat(4)} ${'xxxx'.repeat(4)}`)) },
      ONSLAUGHT: { len: 64, text: text(drone, wind, horn(turns, 13), strings(lean), ostinato(), line('reed', answer), war, skins), locks: { horns: { amp: 0.72 }, wind: { amp: 1.2, cutoff: 2200 }, pulse: { amp: 0.5, bright: 0.65 }, reed: { reed: 1, cutoff: 3200 } } },
      DUST: { len: 64, text: text(drone, wind, bare, line('drums', RUMBLE.join(' '))), locks: { strings: { amp: 0.13 }, drums: { amp: 0.4 } } },
      'FILL 1': { text: text(line('drums', 'X..x..x.x.xxXXXX'), line('skins', '....x.x.xxxxxxxx')) },
      'FILL 2': { text: text(horn([1], 14), line('drums', 'X.......X.......')) },
    },
    fill: 'FILL 1',
    song: pick(rng, ARCS),
  });
  const part = (name) => project.parts.find((p) => p.name === name);
  project.fills.push(part('FILL 2').id);

  // the rise comes from far away: everything in it but the drone grows louder over the four bars
  for (const [ti, from, to] of [[2, 0.12, 0.42], [4, 0.15, 0.55], [5, 0.7, 1.2], [6, 0.25, 0.7], [7, 0.1, 0.36]]) {
    part('RISE').tracks[ti].forEach((step, i) => { if (step) step.locks = { ...step.locks, amp: +(from + (to - from) * (i / 63)).toFixed(3) }; });
  }

  // G on the skins and the ostinato, which may only use the root and the fifth, so it never turns into a tune
  const gen = (amount, extra = {}) => ({ on: true, hits: 4, rot: 0, seed: 0, range: 14, scale: SCALES.findIndex(([n]) => n === 'ROOT+5'), root: root + 1, amount, ...extra });
  project.tracks[4].gen = gen(0.12, { low: mid });
  project.tracks[7].gen = gen(0.4);

  const length = (chainBars(project, project.song) * 4 * 60) / bpm;
  project.infinity = { episode, seconds, length, seed, root, mode: mood.mode, bpm, flavor, channel: SIROCCO_NAME };
  return project;
}

/** "SIROCCO 2 · DESERT · D HIJAZ · 74" */
export function siroccoLabel(info) {
  return `${SIROCCO_NAME} ${info.episode + 1} · ${MOODS[info.flavor].label} · ${noteName(info.root + 12).replace(/\d+$/, '').toUpperCase()} ${info.mode} · ${info.bpm}`;
}
