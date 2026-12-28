/** Random numbers from 0 to 1 that repeat for the same seed, so each reader sees the same data. */
export const createRandom = (seed: number) => {
  let state = seed;

  return () => {
    state = (state * 16_807) % 2_147_483_647;

    return state / 2_147_483_647;
  };
};
