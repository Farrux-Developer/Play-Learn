import type { Page } from "@playwright/test";
import { emptyProgress } from "@/lib/progress/data";

// Saved progress with these stages of the game won.
export async function saveGameProgress(page: Page, won: string[]) {
  const at = "2026-12-05T10:00:00.000Z";
  const saved = {
    state: {
      ...emptyProgress(),
      completedGameLevels: Object.fromEntries(won.map((id) => [id, at])),
      activeDays: ["2026-12-05"],
      ownerId: null,
    },
    version: 1,
  };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, JSON.stringify(saved));
}

// Saved progress with these lessons finished, and nothing else.
export async function saveLessonProgress(page: Page, finished: string[]) {
  const at = "2026-12-05T10:00:00.000Z";
  const saved = {
    state: {
      ...emptyProgress(),
      completedLessons: Object.fromEntries(finished.map((id) => [id, at])),
      activeDays: ["2026-12-05"],
      ownerId: null,
    },
    version: 1,
  };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, JSON.stringify(saved));
}

// Coder City's missions done, as its own store keeps them in this browser.
export async function saveCityProgress(page: Page, done: readonly string[]) {
  const at = "2026-12-05T10:00:00.000Z";
  const saved = { state: { done: Object.fromEntries(done.map((id) => [id, at])) }, version: 1 };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:city", value);
  }, JSON.stringify(saved));
}

// A figure of the catalog's card "Your progress", found by its label: its label and its value.
export const progressFigure = (page: Page, label: string) =>
  page
    .getByRole("region", { name: "Ваш прогресс" })
    .getByText(label, { exact: true })
    .locator("xpath=..");
