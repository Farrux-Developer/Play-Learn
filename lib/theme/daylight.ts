// The light of the visitor's own hour, as plain data: a rosy dawn, a neutral noon, a golden late
// afternoon, a coral sunset and a cool night. It only tints and turns the light of the theme the
// page has (lib/theme/atmosphere.ts): a visitor who reads by day at midnight keeps the day, in a
// cooler light. The words of a page never depend on it.
export type HourLight = {
  // What the key light's and the sky light's channels are multiplied by.
  readonly key: readonly [number, number, number];
  readonly sky: readonly [number, number, number];
  // How far the key light is turned about the upright axis, in radians: the sun rises on the left
  // and sets on the right.
  readonly turn: number;
};

// The light of noon changes nothing, and it is the one the server's drawings are shaded with.
export const NOON: HourLight = { key: [1, 1, 1], sky: [1, 1, 1], turn: 0 };

type Moment = HourLight & { readonly hour: number };

const MOMENTS: readonly Moment[] = [
  { hour: 0, key: [0.8, 0.9, 1.1], sky: [0.84, 0.92, 1.12], turn: 0.35 },
  { hour: 5, key: [0.86, 0.9, 1.05], sky: [0.88, 0.92, 1.08], turn: -0.7 },
  { hour: 7, key: [1.1, 0.92, 0.84], sky: [1.04, 0.95, 0.95], turn: -0.65 },
  { hour: 10, key: [1.03, 1, 0.95], sky: [1, 1, 1], turn: -0.3 },
  { hour: 13, ...NOON },
  { hour: 16, key: [1.05, 0.98, 0.88], sky: [1.01, 0.99, 0.96], turn: 0.3 },
  { hour: 19, key: [1.14, 0.87, 0.74], sky: [1.04, 0.93, 0.95], turn: 0.65 },
  { hour: 21, key: [0.94, 0.88, 0.98], sky: [0.92, 0.92, 1.06], turn: 0.6 },
  { hour: 24, key: [0.8, 0.9, 1.1], sky: [0.84, 0.92, 1.12], turn: 0.35 },
];

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

function mix(from: HourLight, to: HourLight, t: number): HourLight {
  const channels = (a: HourLight["key"], b: HourLight["key"]): HourLight["key"] => [
    lerp(a[0], b[0], t),
    lerp(a[1], b[1], t),
    lerp(a[2], b[2], t),
  ];

  return {
    key: channels(from.key, to.key),
    sky: channels(from.sky, to.sky),
    turn: lerp(from.turn, to.turn, t),
  };
}

// The light at `hour` (0 to 24, with its minutes as a fraction). `amount` is how much of it shows:
// a scene starts at noon, as its still picture was drawn, and eases to the hour.
export function hourLight(hour: number, amount = 1): HourLight {
  const at = ((hour % 24) + 24) % 24;
  const next = MOMENTS.findIndex((moment) => moment.hour > at);
  const to = MOMENTS[next];
  const from = MOMENTS[next - 1];
  const light = mix(from, to, smooth((at - from.hour) / (to.hour - from.hour)));

  return mix(NOON, light, Math.min(1, Math.max(0, amount)));
}

// A direction turned about the upright axis.
export function turned(
  [x, y, z]: readonly [number, number, number],
  angle: number,
): [number, number, number] {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return [x * cos + z * sin, y, z * cos - x * sin];
}

export type DayPart = "morning" | "day" | "evening" | "night";

// What the guide says good morning or good evening by.
export function dayPart(hour: number): DayPart {
  if (hour < 5) return "night";
  if (hour < 11) return "morning";
  if (hour < 17) return "day";

  return hour < 22 ? "evening" : "night";
}

// The hour a show has set for everyone, such as the tour that runs a whole day in a few seconds.
let shown: number | null = null;

export function showHour(hour: number | null) {
  shown = hour;
}

export function readHour(): number {
  if (shown !== null) return shown;
  const now = new Date();

  return now.getHours() + now.getMinutes() / 60;
}
