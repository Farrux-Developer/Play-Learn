import type { Page } from "@playwright/test";

export type Theme = "dark" | "light";

// Makes every load of the page start in `theme`, as for a visitor who chose it before: the choice
// is saved before any of the page's own code runs, which is when next-themes' script reads it.
// Call it before `goto`. Without it a page starts light.
export async function startIn(page: Page, theme: Theme): Promise<void> {
  await page.addInitScript((value) => {
    localStorage.setItem("theme", value);
  }, theme);
}
