// The one seeded random generator of the site (mulberry32): the same seed gives the same numbers on
// every device, in the server's still pictures and in the browser's scenes alike, because it uses
// only 32-bit integer arithmetic. Each call of the function it returns gives the next number, from
// 0 (included) to 1 (excluded). A seed is read as an unsigned 32-bit integer.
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
