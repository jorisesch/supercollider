// Four more classical pieces as club tracks, the second half of the REMAKES set. The tunes are
// Vivaldi's, Bach's, Wagner's and Tchaikovsky's (all long out of copyright),
// checked against transcriptions of the scores and moved from three beats to four where they had three. The grooves,
// sounds and forms are ours, and nobody else's remake was a model.

import { bars, buildSong, hold } from './song-build.js';
import { n, octaves, score, shift } from './classical-tunes.js';

const FOUR = 'x... x... x... x...';
const BACKBEAT = '.... x... .... x...';
const OFF = '..x. ..x. ..x. ..x.';
// the classic clap ramp: quarters, eighths, sixteenths, and the kick lets go on the last beat
const RAMP_KICK = `${FOUR} x... x... x.x. ....`;
const RAMP_CLAP = 'x... x... x... x... x.x. x.x. xxxx xxXX';
/** The same ramp a beat earlier, with nothing at all on the last beat. */
const HALT_CLAP = 'x... x... x... x... x.x. xxxx xXXX ....';
const rep = (s, k) => Array(k).fill(s).join(' ');
/** A filter that opens (or closes) hit by hit through a part. */
const opening = (from, to, k) => ({ cutoff: Array.from({ length: k }, (_, i) => Math.round(from * (to / from) ** (i / (k - 1)))) });
/** The last beat before a drop is empty: everything stops. */
const stop = (line, beats = 1) => [...line.split(/\s+/).slice(0, -4 * beats), ...Array(4 * beats).fill('.')].join(' ');
/** The kick of a build has no bottom, so that the drop brings it back. */
const THIN = { fxHpf: 260 };
/** One chord a bar, held. */
const held = (chords) => chords.map((c) => hold(c)).join(' ');

// ---------------------------------------------------------------- VIVALDI
// The storm that ends Summer, as hard techno, 140 BPM, G minor. The strings hammer sixteenths as he
// wrote them. On top the first note of each bar steps down, G F E flat D; the drop
// sets those four notes as bare fifths on low strings with the hammering, with kettledrums for thunder.

/** A bar of hammering: the falling note in octaves on the one, the pedal under it. */
const hammer = (top, pedal) => `${top}! ${pedal} ${pedal} ${pedal} ${rep(`${pedal}! ${pedal} ${pedal} ${pedal}`, 3)}`;
/** Threes against the beat, then two short ones and the lift into the next bar. */
const wall = (big, low) => `${big}! _ . ${low} _ . ${big}! _ . ${low} ${low} . ${big}! _ ${low} _`;
const VV = {
  drums: { kick: 'X... x... X... x...', clap: BACKBEAT, hat: 'xoxo xoxo xoxo xoxX', ride: OFF },
  fall: bars(hammer, [['g4+g5', 'g4'], ['f4+f5', 'g4'], ['d#4+d#5', 'g4'], ['d4+d5', 'g4']]),
  fall2: bars(hammer, [['d4+d5', 'd4'], ['c4+c5', 'd4'], ['a#3+a#4', 'd4'], ['a3+a4', 'd4']]),
  // lightning: down two octaves and back up into the next one
  runs: n('. d5! c5 a#4 a4! g4 f#4 e4 d4! c4 a#3 a3 g3! a3 a#3 c4 | . g5! f5 d#5 d5! c5 a#4 a4 g4! f4 d#4 d4 c4! d4 d#4 f4 | . a#5! a5 g5 f5! d#5 d5 c5 a#4! a4 g4 f4 d#4! f4 g4 a4 | . d6! c6 a#5 a5! g5 f#5 e5 d5! c5 a#4 a4 g4! a4 a#4 c5'),
  roll: (roots) => bars((r) => { const up = shift(r, 1); return `. ${r} ${r} ${r} . ${r} ${up} ${r} . ${r} ${r} ${r} . ${r} ${up} ${up}`; }, roots),
  climb: n('d4!/4 f#4!/4 a4!/4 a#4!/4 | c5!/2 d5!/2 d#5!/2 f#5!/2 g5! a5! a#5! c6! ./4'),
  // the wall: the four falling notes as bare fifths, down where the guitars would be, never a major chord
  wall: bars(wall, [['g2+d3+g3', 'g2+d3'], ['f2+c3+f3', 'f2+c3'], ['d#2+a#2+d#3', 'd#2+a#2'], ['d2+a2+d3', 'd2+a2']]),
  // the bottom rolls under it on the same four roots
  roots: ['g1', 'f1', 'd#1', 'd1'],
  // thunder: kettledrums on the root, a roll into every second bar
  thunder: rep(`g2! . . . . . g2 . . . . . g2 . . . d2! . . . . . d2 . d2 . d2 d2 d2 d2 d2! d2!`, 2),
  // the storm far off: the four notes alone, low and long
  far: n('g3+g4/16 f3+f4/16 d#3+d#4/16 d3+d4/16'),
};
/** The sound of the drops: the weight is in the bass and the low strings, and nothing is driven. */
const VV_HEAVY = {
  bass: { wave: 0.15, sub: 0.95, cutoff: 420, res: 0.1, drive: 0.35, fxDist: 0, amp: 1.15 },
  strings: { fxLpf: 5200, bright: 0.5, amp: 0.46 },
};
const vivaldi = () => buildSong({
  name: 'VIVALDI',
  bpm: 140,
  tracks: [
    ['KICK', 'kick', { amp: 1 }, { tune: 49, decay: 0.36, drive: 0.72, click: 0.7, sweep: 5.5, pdecay: 0.045 }],
    ['CLAP', 'clap', { amp: 0.5, revSend: 0.22 }, { tone: 1400, decay: 0.22, spread: 0.01, snap: 0.75 }],
    ['HAT', 'hat', { amp: 0.24, pan: 0.18 }, { decay: 0.03, tone: 10000, metal: 0.55 }],
    ['RIDE', 'hat', { amp: 0.28, pan: -0.15 }, { decay: 0.17, tone: 9000, metal: 0.75 }],
    ['BASS', 'bass', { amp: 0.62, fxDist: 0.2 }, { wave: 0.8, sub: 0.7, cutoff: 480, res: 0.3, envAmt: 0.45, fdecay: 0.07, drive: 0.6, release: 0.03 }],
    ['TIMPANI', 'timp', { amp: 0.7, pan: 0.1, revSend: 0.35 }, { decay: 0.7, hard: 0.6, tone: 0.45 }],
    ['STRINGS', 'bow', { amp: 0.52, pan: -0.08, revSend: 0.28, dlySend: 0.1 }, { attack: 0.006, release: 0.07, ens: 0.55, bright: 0.75, vib: 0.1 }],
    ['CELLOS', 'bow', { amp: 0.8, pan: 0.08, revSend: 0.26, dlySend: 0.06, fxLpf: 6000 }, { attack: 0.012, release: 0.1, ens: 0.7, bright: 0.5, vib: 0.05 }],
  ],
  master: { volume: 0.62, duck: 0.6, duckRelease: 0.14, revSize: 0.7, revDamp: 0.45, dlyFb: 0.38 },
  parts: {
    STORM: { len: 64, text: score({ strings: VV.fall }), hits: { strings: { fxLpf: Array.from({ length: 64 }, (_, i) => Math.round(350 * 40 ** (i / 63))) } } },
    GROOVE: { len: 64, text: score({ ...VV.drums, bass: VV.roll(['g1', 'g1', 'g1', 'g1']) }) },
    LIGHTNING: { len: 64, text: score({ ...VV.drums, bass: VV.roll(['g1', 'c2', 'd#1', 'g1']), strings: VV.runs }) },
    STILL: { len: 64, text: score({ timpani: VV.thunder, strings: VV.far }), locks: { timpani: { amp: 0.4, revSend: 0.6 }, strings: { attack: 0.5, release: 1.2, vib: 0.2, revSend: 0.5, fxLpf: 1800, amp: 0.5 } } },
    SWELL: { len: 64, text: score({ strings: VV.fall2, cellos: held(['d3+a3', 'd3+a3', 'd3+a3', 'd3+a3']) }), locks: { cellos: { attack: 1.2, release: 1, amp: 0.3 }, strings: { amp: 0.42 } }, hits: { strings: { fxLpf: Array.from({ length: 64 }, (_, i) => Math.round(300 * 30 ** (i / 63))) } } },
    BUILD: {
      len: 32,
      text: score({ kick: RAMP_KICK, clap: HALT_CLAP, hat: `${rep('xxxx', 7)} ....`, strings: octaves(VV.climb), cellos: stop(rep('d3+a3', 32)) }),
      locks: { kick: THIN, clap: { amp: 0.8 }, strings: { release: 0.12 }, cellos: { amp: 0.4, release: 0.05 } },
      hits: { cellos: { fxLpf: opening(250, 3000, 28).cutoff } },
    },
    DROP: { len: 64, text: score({ kick: VV.drums.kick, clap: BACKBEAT, ride: OFF, bass: VV.roll(VV.roots), cellos: VV.wall }), locks: VV_HEAVY },
    'DROP 2': { len: 64, text: score({ ...VV.drums, bass: VV.roll(VV.roots), cellos: VV.wall, strings: VV.fall, timpani: VV.thunder }), locks: VV_HEAVY },
    'DROP 3': { len: 64, text: score({ ...VV.drums, bass: VV.roll(['g1', 'c2', 'd#1', 'g1']), strings: shift(VV.runs, -1), cellos: held(['g2+d3', 'c3+g3', 'd#2+a#2', 'g2+d3']) }), locks: { ...VV_HEAVY, strings: { fxLpf: 5200, bright: 0.5, amp: 0.72 }, cellos: { amp: 0.8, release: 0.3 } } },
    THUNDER: { len: 64, text: score({ kick: `${rep('x... .... .... ....', 3)} x... x... .... ....`, bass: held(VV.roots), timpani: VV.thunder, strings: shift(VV.fall, -1) }), locks: { bass: { cutoff: 220, release: 0.2 }, timpani: { amp: 0.9 }, strings: { fxLpf: 4200, amp: 0.6 } } },
    FILL: { text: score({ kick: 'X... x... x.x. ....', clap: RAMP_CLAP.slice(-19), hat: rep('xxxx', 4) }), locks: { clap: { amp: 0.72 } } },
    OUTRO: { len: 64, text: score({ kick: FOUR, ride: OFF, bass: VV.roll(['g1', 'g1', 'g1', 'g1']) }), locks: { bass: { cutoff: 300 } } },
  },
  fill: 'FILL',
  song: [['STORM', 1], ['GROOVE', 1], ['LIGHTNING', 1], ['BUILD', 1], ['DROP', 1], ['DROP 2', 1], ['THUNDER', 1], ['DROP 3', 1], ['DROP 2', 1], ['STILL', 1], ['SWELL', 1], ['BUILD', 1],
    ['DROP', 1], ['DROP 2', 1], ['DROP 3', 1], ['DROP 2', 1], ['OUTRO', 1]],
});

// ---------------------------------------------------------------- BACH
// The Toccata in D minor as hoover rave, 144 BPM. The three notes everybody knows are the hook, the
// bass answers in the holes they leave, and the fugue runs over a broken beat.

const threes = (cell, last) => `${rep(cell, 5)} ${last}`;
const BC = {
  drums: { kick: FOUR, clap: BACKBEAT, hat: 'xoxo xoxo xoxo xoxo', ride: OFF },
  call: n('a4! g4 a4/4 ./2 a4! g4 a4!/2 ./4 | g4 f4 e4 d4 c#4/2 d4!/4 ./2 a3/2 d4/2 | a#4! a4 a#4/4 ./2 a#4! a4 a#4!/2 ./4 | a4 g4 f4 e4 c#4/2 e4!/4 ./2 c#4/2 e4/2'),
  // the opening as he wrote it: high, then an octave down, then the chord that stacks up
  open: n('a5! g5 a5/10 ./4 | g5 f5 e5 d5 c#5!/3 d5/5 ./4 | a4! g4 a4/6 ./4 e4 f4 c#4 d4 | d3/4 d3+c#4/4 d3+c#4+e4/4 d3+c#4+e4+g4/4'),
  spin: `${threes('d5! e5 c#5', 'd5')} ${threes('f5! g5 e5', 'f5')} ${threes('a5! a#5 g5', 'a5')} ${n('g5! a#5 e5 f5! a5 d5 e5! g5 c#5 d5! f5 a4 c#5! e5 a4 c#5')}`,
  fugue: n('. a4 g4 a4 f4! a4 e4 a4 d4! a4 c#4 a4 d4! a4 e4 a4 | f4! a4 a3 a4 b3! a4 c#4 a4 d4! a4 c#4 a4 d4! a4 e4 a4 | f4! a4 e4 a4 d4! a4 c4 a4 a#3! a4 c4 a4 d4! g4 a#3 g4 | e4! g4 d4 g4 c#4! g4 d4 g4 e4! g4 c#4 g4 a3! g4 c#4 e4'),
  bass: (roots) => bars((r) => { const up = shift(r, 1); return `. . ${r}! ${r} . . ${up} ${r} . . ${r}! ${r} . ${r} ${up} ${r}`; }, roots),
  // the bass answers in the holes the hook leaves
  answer: (roots) => bars((r, i) => (i ? `. . ${r}! . . . ${r} . . . ${r}! ${r} . . ${r} .` : `. . . . . . ${r}! ${r} . . . . ${shift(r, 1)}! . ${r} ${r}`), roots.map((r, i) => [r, i % 2])),
  // a broken beat under the fugue
  breaks: { kick: 'X... ..x. ..x. ....', clap: '.... x... .... x..o', hat: 'xoxx xoxx xoxx xoxX' },
  rave: (chords) => bars((c) => `${c}! . . ${c} . . ${c} . . ${c}! . . ${c} . ${c} .`, chords),
  stab: (chords) => bars((c) => `${c}! . . ${c} . . ${c} . . . ${c}! . . ${c} . .`, chords),
};
const DM = ['d1', 'd1', 'g1', 'a1'];
const DM_CHORDS = ['a3+d4+f4', 'a3+d4+f4', 'a#3+d4+g4', 'a3+c#4+e4'];
const bach = () => buildSong({
  name: 'BACH',
  bpm: 144,
  tracks: [
    ['KICK', 'kick', { amp: 1 }, { tune: 51, decay: 0.33, drive: 0.6, click: 0.7, sweep: 5.5, pdecay: 0.045 }],
    ['CLAP', 'clap', { amp: 0.5, revSend: 0.25 }, { tone: 1500, decay: 0.24, spread: 0.011, snap: 0.7 }],
    ['HAT', 'hat', { amp: 0.22, pan: 0.2 }, { decay: 0.03, tone: 9800, metal: 0.5 }],
    ['RIDE', 'hat', { amp: 0.3, pan: -0.12 }, { decay: 0.16, tone: 9200, metal: 0.65 }],
    ['BASS', 'bass', { amp: 0.78 }, { wave: 0.6, sub: 0.75, cutoff: 560, res: 0.28, envAmt: 0.5, fdecay: 0.08, drive: 0.5, release: 0.04 }],
    ['HOOVER', 'stab', { amp: 0.77, revSend: 0.26, dlySend: 0.18, fxDist: 0.05 }, { detune: 0.72, cutoff: 1500, res: 0.04, envAmt: 0.36, fdecay: 0.4, attack: 0.012, release: 0.14 }],
    ['ORGAN', 'wave', { amp: 0.46, pan: -0.1, revSend: 0.42, dlySend: 0.1 }, { pos: 0.14, scan: 0, rate: 0.5, detune: 0.18, cutoff: 6000, res: 0, attack: 0.006, release: 0.12 }],
    ['PIANO', 'piano', { amp: 0.6, pan: 0.12, revSend: 0.25, dlySend: 0.2 }, { hard: 0.8, decay: 1.6, release: 0.12, detune: 0.4 }],
  ],
  master: { volume: 0.68, duck: 0.65, duckRelease: 0.15, revSize: 0.78, revDamp: 0.35, dlyFb: 0.4 },
  parts: {
    TOCCATA: { len: 64, text: score({ organ: octaves(BC.open) }), locks: { organ: { release: 0.9, revSend: 0.65, amp: 0.6 } } },
    GROOVE: { len: 64, text: score({ ...BC.drums, bass: BC.bass(DM) }) },
    FUGUE: { len: 64, text: score({ ...BC.breaks, bass: held(['d1', 'd1', 'g1', 'a1']), organ: octaves(BC.fugue) }), locks: { bass: { cutoff: 260, amp: 0.6 } } },
    BREAK: { len: 64, text: score({ organ: octaves(BC.call) }), locks: { organ: { release: 0.7, revSend: 0.65, amp: 0.4 } } },
    BUILD: {
      len: 32,
      text: score({ kick: RAMP_KICK, clap: HALT_CLAP, hat: `${rep('xxxx', 7)} ....`, hoover: stop(rep('a3 .', 16)), organ: stop(`${threes('a4! a#4 g4', 'a4')} ${threes('c#5! d5 a4', 'c#5')}`) }),
      locks: { kick: THIN, clap: { amp: 0.8 }, hoover: { amp: 0.4, release: 0.06 } },
      hits: { hoover: opening(300, 4200, 14) },
    },
    DROP: { len: 64, text: score({ kick: FOUR, clap: BACKBEAT, ride: OFF, bass: BC.answer(DM), hoover: octaves(BC.call) }) },
    'DROP 2': { len: 64, text: score({ ...BC.drums, bass: BC.answer(DM), hoover: octaves(BC.call), piano: shift(BC.rave(DM_CHORDS), 1) }), locks: { piano: { amp: 0.44 } } },
    RAVE: { len: 64, text: score({ ...BC.drums, bass: BC.bass(['d1', 'a#1', 'f1', 'a1']), piano: BC.rave(['a3+d4+f4+a4', 'a#3+d4+f4+a#4', 'a3+c4+f4+c5', 'a3+c#4+e4+a4']) }), locks: { piano: { amp: 0.8 } } },
    SPIN: { len: 64, text: score({ kick: `${rep(FOUR, 3)} x... x... .... ....`, hat: BC.drums.hat, organ: octaves(BC.spin) }) },
    FILL: { text: score({ kick: 'x... x... x.x. ....', clap: RAMP_CLAP.slice(-19), ride: rep('..x.', 4) }), locks: { clap: { amp: 0.72 } } },
    OUTRO: { len: 64, text: score({ ...BC.breaks, bass: held(['d1', 'd1', 'd1', 'd1']) }), locks: { bass: { cutoff: 220, amp: 0.6 } } },
  },
  fill: 'FILL',
  song: [['TOCCATA', 1], ['GROOVE', 1], ['FUGUE', 1], ['BUILD', 1], ['DROP', 2], ['RAVE', 1], ['SPIN', 1], ['DROP 2', 1], ['BREAK', 1], ['FUGUE', 1], ['BUILD', 1],
    ['DROP', 1], ['DROP 2', 1], ['RAVE', 1], ['SPIN', 1], ['DROP 2', 1], ['OUTRO', 1]],
});

// ---------------------------------------------------------------- WAGNER
// The Ride of the Valkyries as a festival anthem, 130 BPM, B minor. The horses' gallop is the
// groove, the strings fall and rush back up as in the score, and the horns get the drop.

const ride = (a, b, c, d, e = c) => `${a}!/3 ${b} ${c}/4 ${d}!/4 ${e}/4`;
const WG = {
  drums: { kick: FOUR, clap: BACKBEAT, hat: OFF },
  // B up to D, then F sharp, then A: every bar the call starts a step higher
  callA: n(`${ride('b4', 'f#4', 'b4', 'd5')} ${ride('d5', 'b4', 'd5', 'f#5')} ${ride('f#5', 'd5', 'f#5', 'a5', 'a4')} d5!/3 a4 d5/4 f#5!/8`),
  callB: n(`${ride('d5', 'a4', 'd5', 'f#5')} ${ride('f#5', 'd5', 'f#5', 'a5')} ${ride('a5', 'f#5', 'a5', 'c#6', 'c#5')} f#5!/3 c#5 f#5/4 a#5!/8`),
  callC: n('g5!/3 e5 g5/4 b5!/8 | b5/12 ./2 f#5/2 | g5!/3 e5 g5/4 c6!/4 f#5/4 | d5!/3 f#5 b5/4 d6!/8'),
  // the strings: down the chord in one breath, then a dash back to the top
  fly: (chords) => bars((a, b, c, d) => `${a}! ${b} ${c} ${shift(a, -1)} ${shift(b, -1)} ${shift(c, -1)} . . . . . ${d} ${a}! _ _ .`, chords),
  chordsA: ['b3+d4+f#4', 'b3+d4+f#4', 'a3+d4+f#4', 'a3+d4+f#4'],
  chordsB: ['a3+d4+f#4', 'a3+d4+f#4', 'a3+c#4+f#4', 'a#3+c#4+f#4'],
  chordsC: ['b3+e4+g4', 'b3+e4', 'c4+e4', 'b3+d4+f#4'],
  gallop: (chords) => bars((c) => `${c}! . ${c} ${c} . . ${c} ${c} ${c}! . ${c} ${c} . . ${c} ${c}`, chords),
  bass: (roots) => bars((r) => `. . ${r}! ${r} . . ${r}! ${r} . . ${r}! ${r} . . ${r}! ${shift(r, 1)}`, roots),
};
const FLY_A = WG.fly([['f#6', 'd6', 'b5', 'e6'], ['f#6', 'd6', 'b5', 'e6'], ['a6', 'f#6', 'd6', 'g6'], ['a6', 'f#6', 'd6', 'g6']]);
const FLY_B = WG.fly([['a6', 'f#6', 'd6', 'g6'], ['a6', 'f#6', 'd6', 'g6'], ['f#6', 'c#6', 'a5', 'e6'], ['f#6', 'c#6', 'a#5', 'e6']]);
const wagner = () => buildSong({
  name: 'WAGNER',
  bpm: 130,
  tracks: [
    ['KICK', 'kick', { amp: 1 }, { tune: 50, decay: 0.38, drive: 0.5, click: 0.65, sweep: 5.5, pdecay: 0.045 }],
    ['CLAP', 'clap', { amp: 0.5, revSend: 0.3 }, { tone: 1400, decay: 0.26, spread: 0.011, snap: 0.65 }],
    ['HAT', 'hat', { amp: 0.3, pan: 0.1 }, { decay: 0.13, tone: 9200, metal: 0.55 }],
    ['BASS', 'bass', { amp: 0.74 }, { wave: 0.5, sub: 0.75, cutoff: 560, res: 0.22, envAmt: 0.45, fdecay: 0.1, drive: 0.45, release: 0.04 }],
    ['LEAD', 'ssaw', { amp: 0.95, revSend: 0.32, dlySend: 0.22 }, { detune: 0.65, layer: 0, cutoff: 8500, res: 0.06, envAmt: 0, fdecay: 0.9, attack: 0.004, release: 0.18 }],
    ['CHORDS', 'ssaw', { amp: 0.5, revSend: 0.3, dlySend: 0.16 }, { detune: 0.6, layer: 0.42, cutoff: 6000, res: 0.08, envAmt: 0.08, fdecay: 0.5, attack: 0.003, release: 0.12 }],
    ['HORNS', 'brass', { amp: 0.32, pan: 0.1, revSend: 0.36 }, { attack: 0.012, release: 0.18, bright: 0.62, swell: 0, vib: 0 }],
    ['STRINGS', 'bow', { amp: 0.5, pan: -0.15, revSend: 0.4, dlySend: 0.15 }, { attack: 0.008, release: 0.14, ens: 0.6, bright: 0.6, vib: 0.2 }],
  ],
  master: { volume: 0.68, duck: 0.72, duckRelease: 0.18, revSize: 0.8, revDamp: 0.4, dlyFb: 0.4 },
  parts: {
    HORSES: { len: 64, text: score({ strings: FLY_A, horns: WG.gallop(['f#3+b3', 'f#3+b3', 'a3+d4', 'a3+d4']) }), locks: { horns: { amp: 0.2, release: 0.08 } } },
    GROOVE: { len: 64, text: score({ ...WG.drums, bass: WG.bass(['b1', 'b1', 'b1', 'b1']) }) },
    'GROOVE 2': { len: 64, text: score({ ...WG.drums, bass: WG.bass(['b1', 'b1', 'd2', 'd2']), chords: WG.gallop(WG.chordsA) }), hits: { chords: opening(300, 3000, 40) } },
    CALL: { len: 64, text: score({ horns: WG.callA, chords: held(WG.chordsA) }), locks: { horns: { amp: 0.26, revSend: 0.6, release: 0.4, bright: 0.45 }, chords: { layer: -0.4, cutoff: 900, amp: 0.3, attack: 0.3, release: 1 } } },
    'CALL 2': { len: 64, text: score({ horns: octaves(WG.callB), strings: FLY_B, chords: held(WG.chordsB) }), locks: { chords: { layer: -0.4, cutoff: 2400, amp: 0.44, attack: 0.2, release: 0.8 } } },
    BUILD: {
      len: 32,
      // the last beat is empty but for the one note that starts the ride
      text: score({ kick: RAMP_KICK, clap: HALT_CLAP, chords: stop(`${rep('f#3+b3 .', 8)} ${rep('f#3+a#3 .', 8)}`), lead: `${rep('.', 30)} f#4+f#5! _` }),
      locks: { kick: THIN, clap: { amp: 0.8 }, chords: { amp: 0.6 } },
      hits: { chords: opening(400, 9000, 14) },
    },
    DROP: { len: 64, text: score({ kick: FOUR, clap: BACKBEAT, bass: WG.bass(['b1', 'b1', 'd2', 'd2']), lead: octaves(WG.callA) }) },
    'DROP 2': { len: 64, text: score({ ...WG.drums, bass: WG.bass(['d2', 'd2', 'f#1', 'f#1']), lead: octaves(WG.callB), chords: WG.gallop(WG.chordsB) }), locks: { chords: { amp: 0.72 } } },
    PEAK: { len: 64, text: score({ ...WG.drums, bass: WG.bass(['e1', 'g1', 'c2', 'b1']), lead: octaves(WG.callC), horns: shift(WG.callC, -1), chords: WG.gallop(WG.chordsC) }), locks: { horns: { amp: 0.22 }, chords: { amp: 0.72 } } },
    FLIGHT: { len: 64, text: score({ kick: `${rep(FOUR, 3)} x... x... .... ....`, hat: OFF, strings: octaves(FLY_A) }), locks: { strings: { amp: 0.6 } } },
    FILL: { text: score({ kick: 'x... x... x.x. ....', clap: RAMP_CLAP.slice(-19), hat: rep('x.x.', 4) }), locks: { clap: { amp: 0.72 } } },
    OUTRO: { len: 64, text: score({ kick: FOUR, hat: OFF, bass: WG.bass(['b1', 'b1', 'b1', 'b1']) }), locks: { bass: { cutoff: 320 } } },
  },
  fill: 'FILL',
  song: [['HORSES', 1], ['GROOVE', 1], ['GROOVE 2', 1], ['CALL', 1], ['BUILD', 1], ['DROP', 1], ['DROP 2', 1], ['PEAK', 1], ['FLIGHT', 1],
    ['CALL', 1], ['CALL 2', 1], ['BUILD', 1], ['DROP', 1], ['DROP 2', 1], ['PEAK', 1], ['OUTRO', 1]],
});

// ---------------------------------------------------------------- TCHAIKOVSKY
// The swan theme as uplifting trance, 138 BPM, B minor. One bar of his takes two of ours. The
// breaks sing the tune in long notes, the drops strike it again in threes.

/** Long notes struck again in threes: 3 3 2, twice a bar. */
const pushed = (line) => {
  let note = null;
  return line.split(/\s+/).map((tok, i) => {
    if (tok !== '_') { note = tok === '.' ? null : tok.replace('!', ''); return tok; }
    return note && [3, 6, 8, 11, 14].includes(i % 16) ? note : tok;
  }).join(' ');
};
const TK = {
  drums: { kick: FOUR, clap: BACKBEAT, hat: 'ooXo ooXo ooXo ooXo' },
  swan: n('f#5!/16 b4!/4 c#5/4 d5/4 e5/4 | f#5!/12 d5/4 f#5!/12 d5/4'),
  swan2: n('f#5!/12 b4/4 d5/4 b4/4 g4/4 d5/4 | b4!/16 b4/4 e5/4 d5/4 c#5/4'),
  swanEnd: n('f#5!/12 b4/4 d5/4 b4/4 g4/4 d5/4 | b4!/32'),
  rise: n('c#5!/8 d5/8 e5!/8 f#5/4 g5/4 | a5!/12 g5/4 f#5!/8 g5/4 a5/4'),
  // the second time it climbs further, to C natural, and stays up there
  rise3: n('b5!/12 a5/4 g5!/8 a5/4 b5/4 | c6!/12 g5/4 e5/8 g5/4 c6/4'),
  chords: ['b3+d4+f#4', 'b3+d4+g4', 'a3+d4+f#4', 'b3+d4+f#4'], roots: ['b1', 'g1', 'd2', 'b1'],
  chords2: ['b3+d4+f#4', 'b3+d4+g4', 'b3+e4+g4', 'f#3+c#4+e4'], roots2: ['b1', 'g1', 'e1', 'f#1'],
  chordsEnd: ['b3+d4+f#4', 'b3+d4+g4', 'b3+d4+f#4', 'b3+d4+f#4'], rootsEnd: ['b1', 'g1', 'b1', 'b1'],
  riseChords: ['a3+e4+a4', 'a3+e4+g4', 'a3+c#4+e4', 'a3+c#4+e4'], riseRoots: ['a1', 'a1', 'f#1', 'f#1'],
  riseChords3: ['g3+b3+e4', 'g3+b3+e4', 'g3+c4+e4', 'g3+c4+e4'], riseRoots3: ['e1', 'e1', 'c2', 'c2'],
  bass: (roots) => bars((r) => rep(`. ${r}' ${r} ${r}'`, 4), roots),
  gate: (chords) => bars((c) => `. . ${c}! . . ${c} . . . . ${c}! . . ${c} ${c} .`, chords),
  arp: (chords) => chords.map((c) => { const [a, b, d] = c.split('+'); return rep(`${a}! ${b} ${d} ${shift(a, 1)}`, 2) + ' ' + rep(`${shift(b, 1)}! ${shift(a, 1)} ${d} ${b}`, 2); }).join(' '),
};
const TK_PAD = { layer: -0.4, cutoff: 2800, attack: 0.25, release: 1.2, amp: 0.46 };
const TK_HATS = { hat: { decay: [0.03, 0.03, 0.15, 0.03] } };
const swanDrop = (tune, chords, roots, extra = {}) => ({
  len: 64,
  text: score({ kick: FOUR, clap: BACKBEAT, hat: OFF, bass: TK.bass(roots), lead: octaves(tune), ...extra }),
});
const swanBreak = (tune, chords, extra = {}) => ({
  len: 64,
  text: score({ violins: shift(tune, -1), harp: TK.arp(chords), ...extra }),
  locks: { chords: TK_PAD },
});
const tchaikovsky = () => buildSong({
  name: 'TCHAIKOVSKY',
  bpm: 138,
  tracks: [
    ['KICK', 'kick', { amp: 1 }, { tune: 49, decay: 0.36, drive: 0.48, click: 0.62, sweep: 5.2, pdecay: 0.04 }],
    ['CLAP', 'clap', { amp: 0.48, revSend: 0.3 }, { tone: 1500, decay: 0.26, spread: 0.01, snap: 0.65 }],
    ['HAT', 'hat', { amp: 0.28, pan: 0.08 }, { decay: 0.15, tone: 9200, metal: 0.55 }],
    ['BASS', 'bass', { amp: 0.78 }, { wave: 0.3, sub: 0.7, cutoff: 520, res: 0.22, envAmt: 0.45, fdecay: 0.12, drive: 0.35, release: 0.05 }],
    ['LEAD', 'ssaw', { amp: 1, revSend: 0.36, dlySend: 0.3, fxLpf: 2200 }, { detune: 0.5, layer: -0.3, cutoff: 2600, res: 0, envAmt: 0.1, fdecay: 0.5, attack: 0.008, release: 0.28 }],
    ['CHORDS', 'ssaw', { amp: 0.76, revSend: 0.32, dlySend: 0.2 }, { detune: 0.6, layer: 0.42, cutoff: 6500, res: 0.08, envAmt: 0.08, fdecay: 0.9, attack: 0.004, release: 0.22 }],
    ['HARP', 'pizz', { amp: 0.17, pan: 0.2, revSend: 0.42, dlySend: 0.35 }, { decay: 1.1, bright: 0.28, body: 0.5 }],
    ['VIOLINS', 'bow', { amp: 0.64, pan: -0.1, revSend: 0.55, dlySend: 0.2, fxLpf: 2400 }, { attack: 0.12, release: 0.6, ens: 0.75, bright: 0.18, vib: 0.25 }],
  ],
  master: { volume: 0.7, duck: 0.78, duckRelease: 0.2, revSize: 0.86, revDamp: 0.4, dlyFb: 0.44 },
  parts: {
    LAKE: { len: 64, text: score({ harp: TK.arp(TK.chords) }), locks: { harp: { amp: 0.26 } } },
    GROOVE: { len: 64, text: score({ ...TK.drums, bass: TK.bass(TK.roots) }), hits: TK_HATS },
    'GROOVE 2': { len: 64, text: score({ ...TK.drums, bass: TK.bass(TK.roots2), chords: TK.gate(TK.chords2) }), hits: { ...TK_HATS, chords: opening(400, 5000, 24) } },
    SWAN: swanBreak(TK.swan, TK.chords),
    'SWAN 2': swanBreak(TK.swan2, TK.chords2, { chords: held(TK.chords2) }),
    RISE: swanBreak(octaves(TK.rise), TK.riseChords, { chords: held(TK.riseChords) }),
    'RISE 2': swanBreak(octaves(TK.rise3), TK.riseChords3, { chords: held(TK.riseChords3) }),
    BUILD: {
      len: 32,
      text: score({ kick: RAMP_KICK, clap: HALT_CLAP, chords: stop(`${rep('f#3+b3+c#4 .', 8)} ${rep('f#3+a#3+c#4 .', 8)}`), violins: n('f#3+f#4/16 f#4+f#5/12 ./4') }),
      locks: { kick: THIN, clap: { amp: 0.8 }, violins: { amp: 0.36 } },
      hits: { chords: opening(400, 9000, 14) },
    },
    DROP: swanDrop(pushed(TK.swan), TK.chords, TK.roots),
    'DROP 2': swanDrop(pushed(TK.swan2), TK.chords2, TK.roots2, { chords: TK.gate(TK.chords2) }),
    'DROP END': swanDrop(pushed(TK.swanEnd), TK.chordsEnd, TK.rootsEnd, { chords: TK.gate(TK.chordsEnd) }),
    // the tune in long notes, with the drums in halves
    GLIDE: { len: 64, text: score({ kick: 'x... .... .... ....', clap: '.... .... x... ....', chords: held(TK.riseChords), lead: octaves(TK.rise), harp: TK.arp(TK.riseChords) }), locks: { chords: TK_PAD } },
    'GLIDE 2': { len: 64, text: score({ kick: FOUR, clap: 'x... x... x... x...', chords: held(TK.riseChords3), lead: octaves(TK.rise3), harp: TK.arp(TK.riseChords3) }), locks: { chords: TK_PAD, kick: THIN } },
    FILL: { text: score({ kick: 'x... x... x.x. ....', clap: RAMP_CLAP.slice(-19) }), locks: { clap: { amp: 0.72 } } },
    OUTRO: { len: 64, text: score({ kick: FOUR, hat: TK.drums.hat, bass: TK.bass(TK.roots) }), hits: TK_HATS, locks: { bass: { cutoff: 300 } } },
  },
  fill: 'FILL',
  song: [['LAKE', 1], ['GROOVE', 1], ['GROOVE 2', 1], ['SWAN', 1], ['SWAN 2', 1], ['RISE', 1], ['BUILD', 1], ['DROP', 1], ['DROP 2', 1], ['DROP', 1], ['DROP END', 1],
    ['GLIDE', 1], ['GLIDE 2', 1], ['BUILD', 1], ['DROP', 1], ['DROP 2', 1], ['DROP', 1], ['DROP END', 1], ['OUTRO', 1]],
});

export const REMAKE_SONGS_2 = [
  { id: 'vivaldi', name: 'VIVALDI', style: 'SUMMER STORM · HARD TECHNO · 140', build: vivaldi },
  { id: 'bach', name: 'BACH', style: 'TOCCATA IN D MINOR · HOOVER RAVE · 144', build: bach },
  { id: 'wagner', name: 'WAGNER', style: 'THE VALKYRIES · FESTIVAL · 130', build: wagner },
  { id: 'tchaikovsky', name: 'TCHAIKOVSKY', style: 'SWAN LAKE · TRANCE · 138', build: tchaikovsky },
];
