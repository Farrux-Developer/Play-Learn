// How the ring turns: by itself, slowly; under a finger or a mouse, with the pace it is let go at
// fading away; and to a chosen island, from the keyboard or a click.

export const SPIN = {
  // Radians per second when nothing else moves it: a quarter turn in about 11 seconds.
  auto: -0.14,
  // Seconds after the last touch before it turns by itself again.
  resumeAfter: 3.5,
  // Radians for a drag across the whole stage.
  drag: Math.PI,
  // The fastest it may be flung, in radians per second.
  maxVelocity: 5,
  // How quickly a fling fades: per second, by a factor of e^settle.
  settle: 1.8,
  // How quickly it reaches a chosen rotation: the gap closes by e^approach per second.
  approach: 7,
} as const;

export type Spin = {
  rotation: number;
  // Radians per second.
  velocity: number;
  // The rotation it is turning to, when one was chosen.
  target: number | null;
  // Seconds since the visitor last moved it.
  idle: number;
  dragging: boolean;
};

export function createSpin(rotation = 0): Spin {
  // It turns by itself from the start.
  return { rotation, velocity: SPIN.auto, target: null, idle: SPIN.resumeAfter, dragging: false };
}

type Conditions = {
  // The visitor prefers less motion: nothing turns by itself, and a chosen rotation is reached
  // at once.
  still: boolean;
  // Something holds it still for now, such as the pointer resting on an island.
  held: boolean;
};

// The spin `seconds` later.
export function advanceSpin(spin: Spin, seconds: number, { still, held }: Conditions): Spin {
  const idle = spin.dragging ? 0 : spin.idle + seconds;
  if (spin.dragging) return { ...spin, idle };

  if (spin.target !== null) {
    const gap = spin.target - spin.rotation;
    const closed = still ? gap : gap * (1 - Math.exp(-SPIN.approach * seconds));
    const isThere = Math.abs(gap - closed) < 0.0005;

    return {
      ...spin,
      rotation: isThere ? spin.target : spin.rotation + closed,
      velocity: 0,
      target: isThere ? null : spin.target,
      idle,
    };
  }

  const goal = still || held || idle < SPIN.resumeAfter ? 0 : SPIN.auto;
  const velocity = still ? 0 : goal + (spin.velocity - goal) * Math.exp(-SPIN.settle * seconds);

  return { ...spin, rotation: spin.rotation + velocity * seconds, velocity, idle };
}

export function grabSpin(spin: Spin): Spin {
  return { ...spin, dragging: true, target: null, velocity: 0, idle: 0 };
}

// Turns it by a drag of `fraction` of the stage's width, which took `seconds`.
export function dragSpin(spin: Spin, fraction: number, seconds: number): Spin {
  const turn = fraction * SPIN.drag;
  const pace = seconds > 0 ? turn / seconds : spin.velocity;

  return {
    ...spin,
    rotation: spin.rotation + turn,
    // Smoothed, so that one jerky event does not decide the fling.
    velocity: spin.velocity * 0.4 + pace * 0.6,
  };
}

// Lets it go at the pace it was dragged at, within reason.
export function releaseSpin(spin: Spin): Spin {
  const velocity = Math.max(-SPIN.maxVelocity, Math.min(SPIN.maxVelocity, spin.velocity));

  return { ...spin, dragging: false, velocity, idle: 0 };
}

export function aimSpin(spin: Spin, target: number): Spin {
  return { ...spin, dragging: false, target, velocity: 0, idle: 0 };
}
