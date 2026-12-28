// REVERIE: the dreamy one of the two endless soundscapes in the AETHER set (SIROCCO is the tense one). No kick and no drop: long chords, a theme on glassy keys
// and weather around them, written afresh from a seed every five minutes or so (an episode). Each
// episode has a mood (its mode, chords and colours) and a slow arc from first light to the ebb.
//
// What keeps hours of it in one piece:
//   - an episode starts and ends on the same open chord (root, second, fifth) over its own drone, so
//     two keys a fifth apart lie on top of each other while DJ mode fades from one into the next
//   - the theme can be handed on: the next episode sings it again in its own mode
//   - the tempo breathes between 58 and 72 over two hours
// What keeps it moving: the keys and bells evolve (G), some of their notes only play now and then,
// and every layer of the AETHER synths drifts on its own.
//
// Like INFINITY's, every episode is an ordinary project. songs-infinity.js strings them together.

import { buildSong, hold } from './song-build.js';
import { chainBars } from './forms.js';
import { SCALES, seeded } from './gen.js';
import { noteName } from './notation.js';
import { PRESETS } from './presets.js';

export const REVERIE_NAME = 'REVERIE';

// The chords are scale degrees: `home` carries the theme (one a bar, or the first and third for two
// bars each), `away` is where the clearing goes.
const MOODS = {
  tide: {
    label: 'TIDE', mode: 'MAJOR', scale: [0, 2, 4, 5, 7, 9, 11], major: true, pad: 'FIRST LIGHT', high: 'CATHEDRAL', keys: 'FELT KEYS', bells: 'TINE',
    home: [[0, 5, 3, 4], [0, 4, 5, 3], [3, 0, 5, 4], [0, 1, 5, 3]], away: [[5, 3], [1, 5], [3, 1]],
  },
  aurora: {
    label: 'AURORA', mode: 'LYDIAN', scale: [0, 2, 4, 6, 7, 9, 11], major: true, pad: 'WIDE OPEN', high: 'ICE FIELD', keys: 'BOWLS', bells: 'TINE',
    home: [[0, 1, 5, 4], [0, 4, 1, 5], [0, 1, 0, 2]], away: [[5, 1], [2, 4], [4, 1]],
  },
  ember: {
    label: 'EMBER', mode: 'DORIAN', scale: [0, 2, 3, 5, 7, 9, 10], major: false, pad: 'VELVET', high: 'CATHEDRAL', keys: 'FELT KEYS', bells: 'RAIN',
    home: [[0, 3, 0, 6], [0, 2, 3, 6], [0, 6, 3, 4]], away: [[2, 3], [6, 2], [3, 6]],
  },
  night: {
    label: 'NIGHT', mode: 'MINOR', scale: [0, 2, 3, 5, 7, 8, 10], major: false, pad: 'FIRST LIGHT', high: 'CATHEDRAL', keys: 'FELT KEYS', bells: 'TINE',
    home: [[0, 5, 2, 6], [0, 3, 5, 6], [5, 6, 0, 2], [0, 2, 5, 3]], away: [[5, 2], [3, 5], [2, 6]],
  },
};

// The theme: two bars of rhythm, called and then answered. Few notes, and room after them.
const THEMES = [
  'x-----x---x----- x---------------', 'x---x---x------- ----x---x-------', '----x-----x---x- x---------------',
  'x-------x--x---- x-------x-------', 'x-----x--------- x---x-----------', '--x---x---x----- x-----x---------',
];
// The bells: steps through the notes of the chord (0 is the lowest). `.` rests.
const BELLS = ['0.2.1.3.4.3.1.2.', '0..2..4..3..1.2.', '4.3.2.1.0.1.2.3.', '0.1.2...3.2.1...', '0..1..2...4..3..'];
const RUNS = ['0123421302431421', '0214213243120231', '4321032104321321'];
// The heartbeat under the brighter parts.
const PULSES = ['x..o............', 'x.......o.......', 'x..o......o.....', 'x...............'];

const ARCS = [
  [['DAWN', 2], ['DRIFT', 4], ['BLOOM', 4], ['CLEARING', 3], ['RISE', 2], ['GLOW', 4], ['DRIFT', 2], ['EBB', 1]],
  [['DAWN', 2], ['CLEARING', 2], ['DRIFT', 3], ['BLOOM', 4], ['RISE', 2], ['GLOW', 4], ['CLEARING', 3], ['EBB', 1]],
  [['DAWN', 1], ['DRIFT', 3], ['BLOOM', 3], ['DRIFT', 2], ['CLEARING', 4], ['BLOOM', 2], ['RISE', 2], ['GLOW', 4], ['EBB', 1]],
];

const pick = (rng, list) => list[Math.floor(rng() * list.length)];
const preset = (machine, name, over = {}) => ({ ...PRESETS[machine].find((x) => x[0] === name)[1], ...over });
const names = (notes) => notes.map(noteName).join('+');
const line = (slug, body) => `${slug}: ${body}`;
const across = (items, fn) => items.map(fn).join('   ');

/** The note `d` scale steps above `root`; d can be any integer. */
const degree = (scale, root, d) => root + scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);

/** What a chord on degree `c` is made of above its root: third, fifth, seventh and ninth, as pitch classes. */
export function colours(scale, root, c) {
  const at = (k) => degree(scale, root, c + k);
  // a ninth a semitone above the root grinds, and so does a diminished fifth: the fourth and the sixth stand in
  const ninth = at(8) - at(0) === 13 ? at(3) : at(8);
  const fifth = at(4) - at(0) === 7 ? at(4) : at(5);
  return [at(2), fifth, at(6), ninth].map((n) => ((n % 12) + 12) % 12);
}

/** Pitch classes as notes between lo and lo + 11, turned so that they lie closest to the chord before: voices move, chords don't jump. */
function voice(pcs, lo, prev) {
  let best = null;
  for (let floor = lo; floor < lo + 8; floor++) {
    const notes = [...new Set(pcs.map((p) => floor + ((p - floor) % 12 + 12) % 12))].sort((a, b) => a - b);
    // a semitone at the very bottom of a chord is mud
    const mud = notes[1] - notes[0] === 1 ? 12 : 0;
    const moved = prev ? notes.reduce((sum, n) => sum + Math.min(...prev.map((q) => Math.abs(q - n))), 0) : Math.abs(floor - lo - 3);
    if (!best || moved + mud < best.cost) best = { notes, cost: moved + mud };
  }
  return best.notes;
}

/** A theme: for every note where it falls and how far it lies from the chord's own notes, so it can be sung over any chord. */
function writeTheme(rng) {
  const rhythm = pick(rng, THEMES).replace(/\s/g, '');
  let at = Math.floor(rng() * 3);
  return [...rhythm].map((ch, step) => ({ ch, step })).filter((x) => x.ch === 'x').map(({ step }) => {
    const note = { step, at };
    const r = rng();
    at = Math.max(0, Math.min(5, at + (r < 0.4 ? 1 : r < 0.75 ? -1 : r < 0.9 ? 2 : -2)));
    return note;
  });
}

/** The theme as a line: call (bars 1 and 2), answer (bars 3 and 4), which comes to rest on the lowest note. */
function sing(theme, pools, chordAt, { late = 0 } = {}) {
  const steps = Array(64).fill('.');
  for (const half of [0, 1]) {
    theme.forEach(({ step, at }, n) => {
      const last = half === 1 && n === theme.length - 1;
      const where = half * 32 + step;
      const pool = pools[chordAt(where)];
      const note = pool[last ? 0 : Math.min(pool.length - 1, half && n % 2 ? at + 1 : at)];
      steps[Math.min(63, where + late)] = noteName(note) + (n === 0 ? '!' : n % 3 === 2 ? "'" : '');
    });
  }
  return steps.join(' ');
}

/**
 * One episode. `prev` is the `infinity` field of the one before it, or null at the start. `near` is the
 * root of what plays now, when that is another song: a start in the same key makes a soft landing.
 */
export function buildReverie(seed = Math.floor(Math.random() * 2 ** 31), prev = null, near = null) {
  const rng = seeded(seed);
  const episode = prev ? prev.episode + 1 : 0;
  const seconds = prev ? prev.seconds + prev.length : 0;
  const move = rng();
  const root = prev ? (prev.root + (move < 0.2 ? 0 : move < 0.6 ? 7 : 5)) % 12 : near ?? Math.floor(rng() * 12);
  const flavor = pick(rng, Object.keys(MOODS).filter((m) => m !== prev?.flavor));
  const mood = MOODS[flavor];
  const { scale } = mood;
  const bpm = Math.round(65 + 7 * Math.sin((2 * Math.PI * seconds) / (2 * 3600)));
  const kept = rng() < 0.5 ? prev?.theme : null;
  const theme = kept ?? writeTheme(rng);

  // ---- the harmony
  const low = 33 + ((root + 12 - 9) % 12); // the drone: a1 to g#2
  const home = pick(rng, mood.home);
  const slow = [home[0], home[2]];
  const away = pick(rng, mood.away);
  const drone = (c) => { const n = degree(scale, low, c); return n > 44 ? n - 12 : n; };
  let last = null;
  const padOf = (c) => (last = voice(colours(scale, root, c), 52, last));
  let lastHigh = null;
  const highOf = (c) => { const [, fifth, , ninth] = colours(scale, root, c); return (lastHigh = voice([fifth, ninth], 67, lastHigh)); };
  const chords = (list, of) => across(list, (c) => hold(names([].concat(of(c))), 64 / list.length));
  const open = [root, root + scale[1], root + 7].map((n) => n % 12);
  const still = hold(names(voice(open, 52, null)), 64);
  const floor = (list) => chords(list, drone);
  const pedal = hold(noteName(low), 64);

  // ---- keys and bells: the notes of the chord from a register up, lowest first
  const pool = (c, lo, n) => {
    const pcs = c == null ? open : colours(scale, root, c);
    return Array.from({ length: 40 }, (_, i) => lo + i).filter((x) => pcs.includes(x % 12)).slice(0, n);
  };
  const keys = (list, more) => sing(theme, list.map((c) => pool(c, 64, 7)), (i) => Math.floor(i / (64 / list.length)), more);
  const figure = (pattern, list, lo, soft) => Array.from({ length: 64 }, (_, i) => {
    const ch = pattern[i % 16];
    if (ch === '.') return '.';
    const note = pool(list[Math.floor(i / (64 / list.length))], lo, 5)[Number(ch)];
    return noteName(note) + (i % 16 === 0 ? '' : "'") + (soft && i % 4 ? '?' : '');
  }).join(' ');
  const scatter = (list, hits) => {
    const steps = Array(64).fill('.');
    for (let k = 0; k < hits; k++) {
      const i = Math.floor(((k + rng() * 0.8) * 64) / hits);
      steps[i] = noteName(pick(rng, pool(list[Math.floor(i / (64 / list.length))], 79, 5))) + (rng() < 0.6 ? "'?" : "'");
    }
    return steps.join(' ');
  };
  const bells = pick(rng, BELLS);
  const run = pick(rng, RUNS);
  const pulse = pick(rng, PULSES);
  const breath = (c) => hold(noteName(degree(scale, 60 + (root > 6 ? root - 12 : root), c) + 12), 64);
  const fall = pool(null, 64, 8);
  const gliss = (notes) => Array.from({ length: 16 }, (_, i) => noteName(notes[i % notes.length]) + (i % 4 ? "'" : '')).join(' ');

  const text = (...lines) => lines.filter(Boolean).join('\n');
  const project = buildSong({
    name: REVERIE_NAME,
    bpm,
    tracks: [
      ['DRONE', 'aedrone', { amp: 0.27, revSend: 0.12 }, preset('aedrone', flavor === 'ember' ? 'THROAT' : 'SEABED'),
        [{ dest: 'cutoff', wave: 0, rate: 256, depth: 0.2 }]],
      ['PAD', 'aepad', { amp: 0.8, revSend: 0.45, dlySend: 0.05 }, preset('aepad', mood.pad, { attack: 1.3, release: 2.6 }),
        [{ dest: 'cutoff', wave: 0, rate: 256, depth: 0.28 }, { dest: 'choir', wave: 1, rate: 128, depth: 0.4 }]],
      ['CHOIR', 'aepad', { amp: 0.52, revSend: 0.65, dlySend: 0.12 }, preset('aepad', mood.high, { attack: 1.8, release: 3 }),
        [{ dest: 'shimmer', wave: 0, rate: 128, depth: 0.5 }]],
      ['KEYS', 'aeglass', { amp: 0.62, pan: -0.08, revSend: 0.5, dlySend: 0.35 }, preset('aeglass', mood.keys)],
      ['BELLS', 'aeglass', { amp: 0.4, revSend: 0.5, dlySend: 0.45 }, preset('aeglass', mood.bells),
        [{ dest: 'pan', wave: 0, rate: 48, depth: 0.7 }, { dest: 'cutoff', wave: 0, rate: 256, depth: 0.3 }]],
      ['STARS', 'aeglass', { amp: 0.5, revSend: 0.75, dlySend: 0.6 }, preset('aeglass', 'BOWLS'),
        [{ dest: 'pan', wave: 4, rate: 4, depth: 0.9 }]],
      ['AIR', 'aeair', { amp: 0.62, revSend: 0.4, dlySend: 0.2 }, preset('aeair', pick(rng, ['SHORE', 'BREATH', 'FIREFLIES'])),
        [{ dest: 'pan', wave: 0, rate: 128, depth: 0.4 }]],
      ['PULSE', 'tm8', { amp: 0.5, revSend: 0.35 }, { tune: 58, decay: 0.55, drop: 0.12, noise: 0.05 }],
    ],
    master: { duck: 0, revSize: 0.92, revDamp: 0.25, dlyFb: 0.58, volume: 0.9 },
    parts: {
      DAWN: { len: 64, text: text(line('drone', pedal), line('pad', still), line('stars', scatter([null], 5)), line('air', breath(0))), locks: { drone: { amp: 0.16 }, pad: { amp: 0.6 } } },
      DRIFT: { len: 64, text: text(line('drone', floor(slow)), line('pad', chords(slow, padOf)), line('bells', figure(bells, slow, 64, true)), line('stars', scatter(slow, 5)), line('air', breath(0))) },
      BLOOM: {
        len: 64,
        text: text(line('drone', floor(home)), line('pad', chords(home, padOf)), line('choir', chords(home, highOf)), line('keys', keys(home)),
          line('bells', figure(bells, home, 64, true)), line('air', breath(0)), line('pulse', pulse)),
      },
      CLEARING: {
        len: 64,
        text: text(line('drone', floor(away)), line('choir', chords(away, highOf)), line('keys', keys(away, { late: 2 })), line('stars', scatter(away, 8)), line('air', breath(4))),
        locks: { drone: { amp: 0.17 }, choir: { amp: 0.7 } },
      },
      RISE: {
        len: 64,
        text: text(line('drone', pedal), line('pad', chords([away[0], away[1], home[3], home[3]], padOf)), line('choir', chords([away[0], away[1], home[3], home[3]], highOf)),
          line('bells', figure(run, [away[0], away[1], home[3], home[3]], 64, true)), line('air', breath(4)), line('pulse', 'x..o....x..o....')),
        locks: { air: { amp: 0.9, cutoff: 3600 } },
      },
      GLOW: {
        len: 64,
        text: text(line('drone', floor(home)), line('pad', chords(home, padOf)), line('choir', chords(home, highOf)), line('keys', keys(home)),
          line('bells', figure(run, home, 64, false)), line('stars', scatter(home, 6)), line('air', breath(0)), line('pulse', pulse)),
        locks: { pad: { saws: 0.95, shimmer: 0.75, amp: 0.95 } },
      },
      EBB: { len: 64, text: text(line('drone', pedal), line('pad', still), line('stars', scatter([null], 6)), line('air', breath(0))), locks: { drone: { amp: 0.18 }, pad: { amp: 0.65 } } },
      'FILL 1': { text: line('bells', gliss([...fall].reverse())) },
      'FILL 2': { text: text(line('bells', gliss([...fall, ...[...fall].reverse()])), line('pulse', 'x..o..x.........')) },
    },
    fill: 'FILL 1',
    song: pick(rng, ARCS),
  });
  project.fills.push(project.parts.find((p) => p.name === 'FILL 2').id);

  // the chords grow brighter towards the end of the rise
  const rise = project.parts.find((p) => p.name === 'RISE');
  rise.tracks[1].filter(Boolean).forEach((step, i) => { step.locks = { cutoff: Math.round(1100 * 1.6 ** i) }; });

  // G: keys, bells and stars wander in the five-note scale, which fits every chord of the mood
  const five = SCALES.findIndex(([name]) => name === (mood.major ? 'PENT MAJ' : 'PENT MIN'));
  for (const [ti, amount] of [[3, 0.12], [4, 0.25], [5, 0.45]]) {
    const notes = project.parts.flatMap((p) => p.tracks[ti].flatMap((s) => s?.notes ?? []));
    project.tracks[ti].gen = { on: true, hits: 4, rot: 0, seed: 0, range: 19, scale: five, root: root + 1, amount, low: Math.min(...notes) };
  }

  const length = (chainBars(project, project.song) * 4 * 60) / bpm;
  project.infinity = { episode, seconds, length, seed, root, mode: mood.mode, bpm, flavor, channel: REVERIE_NAME, theme };
  return project;
}

/** "REVERIE 3 · TIDE · F MAJOR · 64" */
export function reverieLabel(info) {
  return `${REVERIE_NAME} ${info.episode + 1} · ${MOODS[info.flavor].label} · ${noteName(info.root + 12).replace(/\d+$/, '').toUpperCase()} ${info.mode} · ${info.bpm}`;
}
