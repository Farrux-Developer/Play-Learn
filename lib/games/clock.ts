// The boss's clock as the HUD writes it: minutes and seconds, in digits only, so it reads the
// same in every language (Intl has no Uzbek data in Chrome).
export function clockText(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));

  return `${String(Math.floor(whole / 60))}:${String(whole % 60).padStart(2, "0")}`;
}

// The moments a screen reader hears how much time is left.
export const ANNOUNCED_SECONDS = [60, 30, 10] as const;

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
