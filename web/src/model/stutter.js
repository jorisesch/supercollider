// What the STUTTER effect repeats. The strip has four equal stretches, from a quarter note at the left
// to a thirty-second at the right.

/** [what the screen says, the length in steps] */
export const LOOPS = [['1/4', 4], ['1/8', 2], ['1/16', 1], ['1/32', 1 / 2]];
/** Where the strip stands for a sixteenth, the one of the G key and the Launchkey. */
export const SIXTEENTH = 0.625;
const START = 0.04; // below it the effect is off
const HOLD = 0.05; // how far past the end of its stretch a loop stays, so a finger on the border does not flip it

/** The loop at `unit` (0 to 1) of the strip, or null when it is off. `was` is the loop that sounds now. */
export function loopAt(unit, was = null) {
  if (unit < START) return null;
  const i = LOOPS.indexOf(was);
  if (i >= 0 && unit >= i / LOOPS.length - HOLD && unit < (i + 1) / LOOPS.length + HOLD) return was;
  return LOOPS[Math.min(LOOPS.length - 1, Math.floor(unit * LOOPS.length))];
}
