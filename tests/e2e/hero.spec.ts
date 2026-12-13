import { expect, test } from "@playwright/test";
import { tabTo } from "@/tests/e2e/helpers/focus";

// The four names beneath the islands, in Russian (messages/ru.json, Hero.directions).
const names = ["Веб-разработка", "AI-инженерия", "Бэкенд", "Разработка игр"];

test.describe("hero section", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/ru");
  });

  test("shows the title, the four islands with their names, and one button", async ({ page }) => {
    const hero = page.getByTestId("hero");

    // The site's name is the page's heading, visually hidden where the header shows it.
    await expect(hero.getByRole("heading", { level: 1, name: "Play-Learn" })).toBeAttached();
    await expect(hero.getByRole("link", { name: "Начать обучение" })).toBeVisible();
    // One button, and nothing else to press: the names are labels.
    await expect(hero.getByRole("link")).toHaveCount(1);
    await expect(hero.getByRole("button")).toHaveCount(0);

    const islands = hero.getByRole("img", { name: new RegExp(names.join(", ")) });
    await expect(islands.locator("svg path").first()).toBeVisible();
    // Each arrangement has its names; the one the stage's shape calls for shows.
    for (const name of names) {
      await expect(
        islands.getByText(name, { exact: true }).filter({ visible: true }),
      ).toBeVisible();
    }
  });

  test("sets the four names in one row beneath the islands", async ({ page }) => {
    const hero = page.getByTestId("hero");

    for (const id of ["web", "ai", "backend", "game-dev"]) {
      const name = hero.locator(`[data-hero-name="${id}"]`).filter({ visible: true });
      await expect(name).toHaveCount(1);
    }
    // The four stand in one row in the arc, on a stage wider than 4:3 (Desktop Chrome, 1280×720).
    const tops = await hero
      .locator("[data-hero-name]")
      .filter({ visible: true })
      .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top));
    expect(new Set(tops.map(Math.round)).size).toBe(1);
  });

  test("leads to the choice of a game from the button", async ({ page }) => {
    await page.getByRole("link", { name: "Начать обучение" }).click();

    await expect(page).toHaveURL(/\/ru\/play$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("can be used from the keyboard", async ({ page }) => {
    // The header's links come first in the Tab order, then the button: the names are not stops.
    await tabTo(page, page.getByRole("link", { name: "Начать обучение" }));

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ru\/play$/);
  });

  for (const viewport of [
    { width: 360, height: 640 },
    { width: 1366, height: 650 },
  ]) {
    test(`fits the first screen at ${String(viewport.width)}×${String(viewport.height)}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);

      const button = page.getByRole("link", { name: "Начать обучение" });
      await expect(button).toBeInViewport({ ratio: 1 });
      for (const name of names) {
        await expect(
          page.getByText(name, { exact: true }).filter({ visible: true }),
        ).toBeInViewport({ ratio: 1 });
      }
      const sideways = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(sideways).toBeLessThanOrEqual(0);
    });
  }

  test("shows the site's name above the stage on a phone, whose header has no room for it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    const title = page.getByTestId("hero").getByRole("heading", { level: 1 });

    await expect(title).toBeVisible();
    expect((await title.boundingBox())?.height).toBeGreaterThan(10);
  });
});
