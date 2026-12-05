import { type Page, expect, test } from "@playwright/test";
import { tracks } from "@/content";
import { sitePaths } from "@/lib/tracks";

const skeletons = (page: Page) => page.locator('main [data-slot="skeleton"]');

// No page waits for the server: each is prerendered, and arrives complete. A `loading.tsx` or a
// <Suspense> boundary around a page would change that: React sends the fallback in the page's
// place, and the page itself in a hidden block that a script moves in.
test("every page is served whole: no part of it waits for a script to be shown", async ({
  request,
}) => {
  const waiting: string[] = [];
  for (const path of sitePaths(tracks)) {
    const html = await (await request.get(path)).text();
    if (/<template id="B:|<div hidden[^>]*id="S:/.test(html)) waiting.push(path);
  }

  expect(waiting).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a lesson can be read: its theory, tasks and quiz are in the page", async ({ page }) => {
    await page.goto("/tracks/web/first-page");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("article", { name: "Теория" }).getByRole("heading").first(),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Практика" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Тест" })).toBeVisible();
  });

  // What is not known until the browser reads saved progress keeps its place as a skeleton, so
  // that nothing shows a zero first and nothing jumps when the figures come.
  test("the game's lobby keeps the places of its choices, and offers no game yet", async ({
    page,
  }) => {
    await page.goto("/game");

    // Four tracks and three levels: which is the learner's, and which are open, is not known yet.
    await expect(skeletons(page)).toHaveCount(7);
    await expect(page.getByRole("radio")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Играть" })).toBeDisabled();
  });

  test("the progress summary and the header keep the places of their figures", async ({ page }) => {
    await page.goto("/tracks");

    await expect(
      page.locator('section[aria-labelledby="progress-title"] [data-slot="skeleton"]'),
    ).toHaveCount(4);
    await expect(page.getByRole("banner").locator('[data-slot="skeleton"]')).toHaveCount(1);
  });
});
