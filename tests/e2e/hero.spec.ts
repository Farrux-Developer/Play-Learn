import { type Page, expect, test } from "@playwright/test";
import { tabTo } from "@/tests/e2e/helpers/focus";

test.describe("the opening of the four worlds", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/ru");
  });

  test("shows the headline and both ways to start", async ({ page }) => {
    const hero = page.getByTestId("hero");

    await expect(
      hero.getByRole("heading", { level: 1, name: "Четыре мира. Одна профессия." }),
    ).toBeVisible();
    await expect(hero.locator(".hero-accent")).toHaveText("Одна профессия.");
    await expect(hero.getByRole("link", { name: "Начать путь" })).toBeVisible();
    await expect(hero.getByRole("link", { name: "Попробовать HTML-миссию" })).toBeVisible();
  });

  test("shows the four worlds as 3D islands, described for people who cannot see them", async ({
    page,
  }) => {
    const stage = page.getByRole("img", { name: /купол Фируза/ });
    await expect(stage).toBeVisible();
    await page.mouse.move(300, 300);
    await expect(stage).toHaveAttribute("data-scene", "ready", { timeout: 30_000 });
    await expect(stage.locator("canvas")).toHaveCount(1);
  });

  test("leads to the choice of a game from the button", async ({ page }) => {
    await page.getByRole("link", { name: "Начать путь" }).click();

    await expect(page).toHaveURL(/\/ru\/play$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("opens the first HTML mission from the homepage", async ({ page }) => {
    await page.getByRole("link", { name: "Попробовать HTML-миссию" }).click();
    await expect(page).toHaveURL(/\/ru\/game\/web\?stage=1$/);
    await expect(page.getByRole("heading", { level: 1, name: "Сити Кодеров" })).toBeVisible();
    await expect(page.locator("#mission-title")).toHaveText("Фундамент");
  });

  test("can be used from the keyboard", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await tabTo(page, page.getByRole("link", { name: "Начать путь" }));

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ru\/play$/, { timeout: 15_000 });
  });

  test("opens a chosen world's panel with Play, and its lessons in the world's colours", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Нейронная роща" }).click();
    await expect(page.getByTestId("hero")).toHaveAttribute("data-chosen", "ai");
    await expect(page.getByRole("heading", { level: 2, name: "Нейро-Лес" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Поиграть" })).toHaveAttribute(
      "href",
      "/ru/game/ai",
    );
    await page.getByRole("link", { name: "Уроки" }).click();

    await expect(page).toHaveURL(/\/ru\/tracks\/ai$/);
    await expect(page.locator("html")).toHaveAttribute("data-realm", "ai");
    const accent = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--realm-1").trim(),
    );
    expect(accent).toBe("#a98bff");
  });

  test("never scrolls sideways on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });

    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sideways).toBeLessThanOrEqual(0);
    await expect(page.getByRole("link", { name: "Начать путь" })).toBeInViewport();
  });

  test("shows the panorama at once, and the world's picture behind every page", async ({
    page,
  }) => {
    const panorama = page.locator(".hero-bg");
    const preload = page.locator('link[rel="preload"][as="image"][href*="hero-panorama"]');
    await expect(preload).toHaveAttribute(
      "href",
      await panorama.evaluate((image: HTMLImageElement) => image.getAttribute("src") ?? ""),
    );
    await expect
      .poll(() =>
        panorama.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
      )
      .toBe(true);

    // The map of the four worlds stands behind a page that belongs to none; a world's page shows
    // its own picture, and only that one is displayed.
    const shown = (page: Page) =>
      page
        .locator(".realm-backdrop > [data-realm-background]")
        .filter({ visible: true })
        .evaluateAll((elements) =>
          elements.map((element) => element.getAttribute("data-realm-background")),
        );
    expect(await shown(page)).toEqual(["hub"]);
    await page.goto("/ru/tracks/backend");
    expect(await shown(page)).toEqual(["backend"]);
  });
});
