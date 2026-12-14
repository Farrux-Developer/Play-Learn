import { expect, test } from "@playwright/test";
import { tabTo } from "@/tests/e2e/helpers/focus";

// The four names beneath the islands, in Russian (messages/ru.json, Hero.directions).
const names = ["Веб-разработка", "AI-инженерия", "Бэкенд", "Разработка игр"];

test.describe("hero section", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/ru");
  });

  test("shows the title, the four islands with their names, and one main button", async ({
    page,
  }) => {
    const hero = page.getByTestId("hero");

    // The site's name is the page's heading, visually hidden where the header shows it.
    await expect(hero.getByRole("heading", { level: 1, name: "Play-Learn" })).toBeAttached();
    await expect(hero.getByRole("link", { name: "Начать обучение" })).toBeVisible();
    // The names lead to their games, so that the page works without scripts too.
    await expect(hero.getByRole("link")).toHaveCount(5);

    const islands = hero.getByRole("img", { name: new RegExp(names.join(", ")) });
    await expect(islands.locator("svg path").first()).toBeVisible();
    // Each arrangement has its names; the one the stage's shape calls for shows.
    for (const name of names) await expect(hero.getByRole("link", { name })).toBeVisible();
  });

  test("sets each name beneath its island, the nearest the lowest", async ({ page }) => {
    const hero = page.getByTestId("hero");

    for (const id of ["web", "ai", "backend", "game-dev"]) {
      const name = hero.locator(`[data-hero-name="${id}"]`).filter({ visible: true });
      await expect(name).toHaveCount(1);
    }
    // The ring at rest: one island in front, one at each side, one behind.
    const tops = await hero
      .locator("[data-hero-name]")
      .filter({ visible: true })
      .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top));
    expect(tops[0]).toBe(Math.max(...tops));
    expect(new Set(tops.map(Math.round)).size).toBeGreaterThan(1);
  });

  test("brings the island a visitor presses to the front, and back", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // Until the page's scripts run, a name simply opens its game.
    await page.waitForLoadState("networkidle");
    const hero = page.getByTestId("hero");
    await hero.getByRole("link", { name: "AI-инженерия" }).click();

    await expect(hero).toHaveAttribute("data-chosen", "ai");
    const learn = hero.getByRole("link", { name: /^Учиться: AI-инженерия/ });
    await expect(learn).toBeFocused();
    await expect(learn).toHaveAttribute("href", "/ru/game/ai");
    await page.keyboard.press("Escape");
    await expect(hero).not.toHaveAttribute("data-chosen");

    await hero.getByRole("link", { name: "Бэкенд" }).click();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ru\/game\/backend$/);
  });

  test("leads to the choice of a game from the button", async ({ page }) => {
    await page.getByRole("link", { name: "Начать обучение" }).click();

    await expect(page).toHaveURL(/\/ru\/play$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("can be used from the keyboard", async ({ page }) => {
    // The header's links come first in the Tab order, then the four names, then the button.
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
        const shown = page.getByTestId("hero").getByRole("link", { name });
        await expect(shown).toBeInViewport({ ratio: 1 });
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
