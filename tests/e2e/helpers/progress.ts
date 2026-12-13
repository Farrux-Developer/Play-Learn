import type { Page } from "@playwright/test";
import { emptyProgress } from "@/lib/progress/data";

// Saved progress with these lessons finished, and nothing else.
export async function saveLessonProgress(page: Page, finished: string[]) {
  const at = "2026-12-05T10:00:00.000Z";
  const saved = {
    state: {
      ...emptyProgress(),
      completedLessons: Object.fromEntries(finished.map((id) => [id, at])),
      ownerId: null,
    },
    version: 1,
  };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, JSON.stringify(saved));
}

// Missions of a game done, as its own store keeps them in this browser.
export async function saveMissions(
  page: Page,
  game: "city" | "forest" | "warehouse" | "workshop",
  done: readonly string[],
) {
  const at = "2026-12-05T10:00:00.000Z";
  const saved = {
    state: { done: Object.fromEntries(done.map((id) => [id, { at }])) },
    version: 1,
  };
  await page.addInitScript(
    ([key, value]) => {
      window.localStorage.setItem(key, value);
    },
    [`play-learn:${game}`, JSON.stringify(saved)] as const,
  );
}
