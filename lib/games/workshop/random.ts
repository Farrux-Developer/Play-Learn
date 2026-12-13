// A seeded random number generator (mulberry32) for World Workshop's bots, frame-time traces and
// the Lag: the same seed gives the same numbers on every device, because it uses only integer
// arithmetic. It is the copy each game keeps until the shared kit (step G0 of the redesign)
// replaces them with one lib/random.ts.

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// A number from `from` to `to`, from a generator.
export const between = (next: () => number, from: number, to: number) =>
  from + (to - from) * next();
