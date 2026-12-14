// The tour of the site in a minute, as plain data: what is shown, for how long and in which colour.
// Each game shows itself at work, with a line of the very code that makes it move.
import type { IslandSlug } from "@/lib/game/islands";

export type TourSlideId = "carousel" | "web" | "ai" | "backend" | "game-dev" | "island";

export type TourSlide = {
  id: TourSlideId;
  // Seconds on the screen, once its scene stands.
  seconds: number;
  // The colour that opens it.
  colour: IslandSlug;
  // Lines of code and when each comes, in seconds; the same in every language.
  code: readonly { at: number; line: string }[];
};

export const tourSlides: readonly TourSlide[] = [
  { id: "carousel", seconds: 7, colour: "web", code: [] },
  {
    id: "web",
    seconds: 10,
    colour: "web",
    code: [
      { at: 0, line: '<main class="street">' },
      { at: 2.4, line: ".house { background: tomato; }" },
      { at: 4.8, line: ".street { display: flex; gap: 12px; }" },
      { at: 7.2, line: 'lamp.classList.add("on");' },
    ],
  },
  {
    id: "ai",
    seconds: 10,
    colour: "ai",
    code: [
      { at: 0, line: "const guess = network.predict(berry);" },
      { at: 3.2, line: "loss = crossEntropy(guess, answer);" },
      { at: 6.4, line: "weights -= rate * gradient;" },
    ],
  },
  {
    id: "backend",
    seconds: 10,
    colour: "backend",
    code: [
      { at: 0, line: 'app.get("/orders/:id", handler);' },
      { at: 3.2, line: "if (cache.has(key)) return cache.get(key);" },
      { at: 6.4, line: "return servers[next++ % servers.length];" },
    ],
  },
  {
    id: "game-dev",
    seconds: 10,
    colour: "game-dev",
    code: [
      { at: 0, line: "body.vy -= gravity * dt;" },
      { at: 3.2, line: "body.y += body.vy * dt;" },
      { at: 6.4, line: "if (body.onGround && input.jump) jump(body);" },
    ],
  },
  { id: "island", seconds: 8, colour: "game-dev", code: [] },
];

// How much of slide `index` has passed when slide `current` is `elapsed` seconds in: 0 to 1.
export function slideShare(index: number, current: number, elapsed: number): number {
  if (index !== current) return index < current ? 1 : 0;

  return Math.min(1, elapsed / (tourSlides[index]?.seconds ?? 1));
}

export function codeAt({ code }: TourSlide, elapsed: number): string | undefined {
  return code.findLast(({ at }) => at <= elapsed)?.line;
}
