import type { IslandSlug } from "@/lib/game/islands";

// One section ends at a three-way fork. All distances are in metres.
export const length = 24;
export const rounds = 6;
export const rail = 17;
export const gem = 11;
export const laneWidth = 3;
type Phase = "ready" | "run" | "pause" | "won";
type Signal = "go" | "miss" | "pass" | "bounce" | "pick";
export function createRace(island: IslandSlug, fast = false) {
  return {
    island,
    fast,
    phase: "ready" as Phase,
    step: 0,
    score: 0,
    combo: 0,
    bestChain: 0,
    misses: 0,
    lane: 1,
    x: 0,
    vx: 0,
    height: 0,
    vy: 0,
    buffer: 0,
    distance: 0,
    time: 0,
    slow: 0,
    flash: 0,
    signal: "go" as Signal,
    grabbed: false,
    gems: 0,
    hit: false,
  };
}
export type Race = ReturnType<typeof createRace>;

// Order of the concepts encountered on each island, then lane rotation at each fork.
const topics = {
  web: [0, 1, 2, 1, 0, 2],
  ai: [2, 0, 1, 2, 1, 0],
  backend: [1, 2, 0, 1, 0, 2],
  "game-dev": [0, 2, 1, 0, 1, 2],
};
const tracks = {
  web: [1, 0, 2, 1, 2, 0],
  ai: [1, 2, 0, 2, 1, 0],
  backend: [1, 0, 1, 2, 0, 2],
  "game-dev": [1, 2, 1, 0, 2, 1],
};
export function fork(r: Race) {
  const i = Math.min(r.step, rounds - 1);
  const target = topics[r.island][i];
  const lane = tracks[r.island][i];
  return {
    target,
    lane,
    order: [0, 1, 2].map((n) => (n + target - lane + 3) % 3),
    hurdle: r.fast || i >= 2 || (r.island === "game-dev" && i === 1),
    // A gem can tempt the player off the route. There is time to switch back.
    gemLane: i < 2 ? lane : (lane + 1) % 3,
  };
}
// Three clean gates unlock wings that attract the next crystals in mid-air.
export function hasMagnet(r: Race) {
  return r.combo >= 3 && !r.hit;
}
export function steer(r: Race, lane: number) {
  if (r.phase === "run" || r.phase === "ready") r.lane = Math.min(2, Math.max(0, lane));
}
export function jump(r: Race) {
  if (r.phase === "run") r.buffer = 0.15;
}
function signal(r: Race, name: Signal) {
  r.flash = 1;
  r.signal = name;
}
export function cross(r: Race) {
  if (r.phase !== "run") return;
  const correct = Math.abs(r.x - (fork(r).lane - 1) * laneWidth) < laneWidth / 2;
  if (correct) {
    if (r.island === "game-dev" && r.step < rounds - 1) {
      const action = fork(r).target;
      if (action === 0) r.buffer = 0.15;
      if (action === 2) r.slow = 1.6;
    }
    r.step++;
    r.combo = r.hit ? 0 : r.combo + 1;
    r.bestChain = Math.max(r.bestChain, r.combo);
    r.score += 100 + r.combo * 20;
    signal(r, "pass");
    if (r.step === rounds) r.phase = "won";
  } else {
    r.misses++;
    r.combo = 0;
    r.slow = 2;
    signal(r, "miss");
  }
  r.distance = 0;
  r.hit = false;
  // A missed gate replays the same checkpoint. Don't farm gems on retries.
  if (correct) r.grabbed = false;
}
export function stars(r: Race) {
  return r.phase !== "won" ? 0 : 1 + Number(r.bestChain >= 3) + Number(r.bestChain === rounds);
}
// Integrate at a fixed rate, independent of display refresh and rendering load.
export const tick = 1 / 120;
export function advance(r: Race) {
  if (r.phase !== "run") return;
  const goal = (r.lane - 1) * laneWidth;
  r.vx += ((goal - r.x) * 130 - 21 * r.vx) * tick;
  r.x += r.vx * tick;
  const gravity = r.island === "game-dev" ? 15 : 22;
  if (r.height === 0 && r.buffer > 0) {
    r.vy = Math.sqrt(2 * gravity * 2.35);
    r.buffer = 0;
  }
  r.vy -= gravity * tick;
  r.height = Math.max(0, r.height + r.vy * tick);
  if (!r.height) r.vy = 0;
  r.time += tick;
  r.buffer = Math.max(0, r.buffer - tick);
  r.slow = Math.max(0, r.slow - tick);
  r.flash = Math.max(0, r.flash - tick);
  const before = r.distance;
  const boost =
    r.island === "game-dev" && r.step > 0 && topics["game-dev"][r.step - 1] === 1 && r.distance < 8;
  const speed = (r.fast ? 9.4 : 5.4) + r.step * 0.52 + (boost ? 2 : 0);
  r.distance += speed * (r.slow > 0 ? 0.6 : 1) * tick;
  const f = fork(r);
  if (
    !r.grabbed &&
    Math.abs(r.distance - gem) < 0.8 &&
    (hasMagnet(r) || Math.abs(r.x - (f.gemLane - 1) * laneWidth) < 1) &&
    r.height > 0.8
  ) {
    r.score += 50;
    r.gems++;
    r.grabbed = true;
    signal(r, "pick");
  }
  if (f.hurdle && before < rail && r.distance >= rail && r.height < 0.74) {
    r.hit = true;
    r.vy = 5;
    r.slow = 1;
    signal(r, "bounce");
  }
  if (r.distance >= length) cross(r);
}
