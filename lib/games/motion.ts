// Heights in scene units. A constant downward acceleration gives each return flight
// the same duration as its recorded timeline, including when scrubbing backwards.
export function returnHeight(t: number) {
  return 0.9 + 6 * t * (1 - t);
}

// Drop to the paving, then lose most of the vertical speed at the first impact.
export function droppedHeight(t: number, start: number) {
  const floor = 0.14;
  const hit = 0.57;
  const bounce = 0.32;
  if (t < hit) return start - (start - floor) * (t / hit) ** 2;
  const phase = Math.min(1, (t - hit) / bounce);
  return floor + (start - floor) * (bounce / hit) ** 2 * phase * (1 - phase);
}

// A short tap between two simulation ticks must still register once. Holding the
// button is handled separately by the engine, which detects the leading edge.
export function jumpLatch() {
  let pending = false;
  return {
    press() {
      pending = true;
    },
    clear() {
      pending = false;
    },
    sample(held: boolean) {
      const active = pending || held;
      pending = false;
      return active;
    },
  };
}
