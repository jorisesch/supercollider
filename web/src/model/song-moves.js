// Which drum moves each built-in song adds to what it wrote itself (the moves are in drum-moves.js).
// A song's own BUILD and FILL always stay as written.
//   build: move  the drums of BUILD 2, which the chain plays the second time the song builds
//   fills: [[move, garnish], [move, garnish]]  FILL 2 and FILL 3: a kick-led fill and which
//          bit of hats or percussion goes around it (GARNISH, 0 to 7)
//   breaks: true  the song has a broken beat: its fills come from BREAK_FILL_MOVES
// To change a song, swap a name here. A song that is not listed keeps its parts as written.

export const SONG_MOVES = {
  'FIRST LIGHT': { build: 'kickRamp', fills: [['kickRamp', 0], ['doubles', 1]] },
  'GROUND BASS': { build: 'gallop', fills: [['offbeat', 2], ['climb', 1]] },
  'FÜR ELISE': { fills: [['late', 5], ['skip', 0]] },
  'ACID KING': { build: 'snareRush', fills: [['kickRoll', 0], ['stutter', 5]] },
  'WELL TEMPERED': { build: 'tomClimb', fills: [['tresillo', 7], ['pairs', 4]] },
  VIVALDI: { fills: [['gallop', 0], ['bursts', 1]] },
  BACH: { fills: [['kickRoll', 4], ['threes', 5]] },
  WAGNER: { fills: [['gallop', 2], ['kickRamp', 6]] },
  TCHAIKOVSKY: { fills: [['doubles', 6], ['trip', 7]] },
};
