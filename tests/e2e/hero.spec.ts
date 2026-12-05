import { expect, test } from "@playwright/test";
import { tabTo } from "@/tests/e2e/helpers/focus";

const directions = ["Web", "AI", "Backend", "Game Dev"];

test.describe("hero section", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/ru");
  });

  test("shows the title, the call to action and the four islands", async ({ page }) => {
    const hero = page.getByTestId("hero");

    await expect(hero.getByRole("heading", { level: 1, name: "Play-Learn" })).toBeVisible();
    await expect(hero.getByRole("link", { name: "Начать обучение" })).toBeVisible();

    const islands = hero.getByRole("img", { name: /Web, AI, Backend, Game Dev/ });
    await expect(islands.locator("svg path").first()).toBeVisible();
    for (const direction of directions) {
      await expect(islands.getByText(direction, { exact: true })).toBeVisible();
    }
  });

  test("leads to the tracks from the call to action", async ({ page }) => {
    await page.getByRole("link", { name: "Начать обучение" }).click();

    await expect(page).toHaveURL(/\/ru\/tracks$/);
    await expect(page.getByRole("heading", { level: 1, name: "Учебные треки" })).toBeVisible();
  });

  test("can be used from the keyboard", async ({ page }) => {
    // The header's links come first in the Tab order, then the call to action.
    await tabTo(page, page.getByRole("link", { name: "Начать обучение" }));

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ru\/tracks$/);
  });

  for (const viewport of [
    { width: 360, height: 640 },
    { width: 1366, height: 650 },
  ]) {
    test(`fits the first screen at ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);

      const button = page.getByRole("link", { name: "Начать обучение" });
      await expect(button).toBeInViewport({ ratio: 1 });
      const sideways = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(sideways).toBeLessThanOrEqual(0);
    });
  }
});
