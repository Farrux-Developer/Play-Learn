// What the guide speaks about, by the page it stands on: an address without its language.
const guidePlaces = [
  "home",
  "hall",
  "lab",
  "web",
  "ai",
  "backend",
  "game-dev",
  "worlds",
  "lessons",
] as const;

export type GuidePlace = (typeof guidePlaces)[number];

export function guidePlaceOf(pathname: string): GuidePlace {
  const [first, second = ""] = pathname.split("/").filter((part) => part !== "");
  if (first === "game") {
    return guidePlaces.find((place) => place === second) ?? "hall";
  }
  if (first === "play") {
    if (second === "") return "hall";

    return second === "lab" ? "lab" : "worlds";
  }

  return first === "tracks" ? "lessons" : "home";
}

// How many things it has to say in each place.
export const TIPS = 3;

// Where the pupils look: from the middle of the face toward the pointer, at most `reach` away, and
// less the nearer the pointer is.
export function gaze(dx: number, dy: number, reach: number): { x: number; y: number } {
  const distance = Math.hypot(dx, dy);
  if (distance === 0) return { x: 0, y: 0 };
  const pull = (reach * Math.min(1, distance / 160)) / distance;

  return { x: dx * pull, y: dy * pull };
}
