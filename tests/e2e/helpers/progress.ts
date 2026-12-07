import type { Page } from "@playwright/test";
import { emptyProgress } from "@/lib/progress/data";

// Saved progress with these stages of the game won and these last hints paid for.
export async function saveGameProgress(page: Page, won: string[], hints: string[] = []) {
  const at = "2026-12-05T10:00:00.000Z";
  const saved = {
    state: {
      ...emptyProgress(),
      completedGameLevels: Object.fromEntries(won.map((id) => [id, at])),
      openedHints: Object.fromEntries(hints.map((id) => [id, at])),
      activeDays: ["2026-12-05"],
      ownerId: null,
    },
    version: 1,
  };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, JSON.stringify(saved));
}
