// Start with immediate help, then allow an independent retry on later levels.
export function automaticHints(index: number, attempts: number, available: number) {
  return Math.min(available, Math.max(0, attempts - (index === 0 ? 0 : 1)));
}
