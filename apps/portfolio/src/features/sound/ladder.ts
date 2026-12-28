/**
 * Semitones from the `note` cue, a D6. They spell G A C D E G A, the C major pentatonic scale of
 * the glass theme, so no two notes clash, however fast they come.
 */
const SCALE = [-7, -5, -2, 0, 2, 5, 7];

const TOP = SCALE.length - 1;

/** A pause longer than this in ms ends the run, so the next note starts at the bottom. */
const RUN_GAP = 1200;

/** Each note of a run is this much quieter than the one before, down to the floor. */
const FADE = 0.04;

const MIN_VOLUME = 0.5;

export interface LadderNote {
  pitch: number;
  volume: number;
  isTop: boolean;
}

/** Quick notes climb the scale, then walk back down and up again. A long run gets quieter. */
export const createLadder = () => {
  let count = 0;
  let last = -Infinity;

  /** Takes the time of the note in ms. */
  return (now: number): LadderNote => {
    count = now - last > RUN_GAP ? 0 : count + 1;
    last = now;

    const step = TOP - Math.abs(TOP - (count % (TOP * 2)));

    return {
      pitch: SCALE[step],
      volume: Math.max(MIN_VOLUME, 1 - count * FADE),
      isTop: step === TOP,
    };
  };
};
