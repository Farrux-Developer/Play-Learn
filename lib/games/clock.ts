// Which stage a game opens on: the one the address names, if it is one, else the first not won.
export function openingStage(
  requested: string | null,
  firstUnfinished: number | undefined,
  stages: number,
): number {
  const number = Number(requested);
  if (Number.isInteger(number) && number >= 1 && number <= stages) return number;

  return firstUnfinished ?? 1;
}
