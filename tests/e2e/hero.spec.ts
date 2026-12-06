import { expect, type Page, test } from "@playwright/test";
import { tabTo } from "@/tests/e2e/helpers/focus";

const directions = ["Web", "AI", "Backend", "Game Dev"];

// The track each direction's title in the caption leads to.
const tracks: Partial<Record<string, string>> = {
  "Web-разработка с нуля": "web",
  "AI и машинное обучение": "ai",
  "Backend-инженерия": "backend",
  "Game Development": "game-dev",
};

const hero = (page: Page) => page.getByTestId("hero");
const caption = (page: Page) => page.getByTestId("hero-caption").locator("p").first();

test.describe("hero section", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/ru");
  });

  test("shows the title, the first step and the four directions", async ({ page }) => {
    const section = page.getByRole("region", { name: "Учись IT, играя" });

    await expect(section.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(section.getByRole("link", { name: "Первая задача" })).toBeVisible();
    await expect(section.getByText(/без регистрации/)).toBeVisible();

    // The cards of the carousel are drawn at once, before any script.
    const cards = hero(page).getByTestId("hero-cards");
    for (const direction of directions) {
      await expect(cards.getByText(direction, { exact: true })).toBeVisible();
    }
    const links = hero(page).getByRole("list", { name: "Направления" });
    for (const direction of directions) {
      await expect(links.getByRole("link", { name: direction, exact: true })).toBeVisible();
    }
    // The caption names the direction in front, never nothing.
    await expect(caption(page)).not.toBeEmpty();
  });

  test("leads straight to the first task from the call to action", async ({ page }) => {
    await page.getByRole("link", { name: "Первая задача" }).click();

    await expect(page).toHaveURL(/\/ru\/tracks\/web\/[\w-]+#web-[\w-]+-1-title$/);
    const anchor = new URL(page.url()).hash.slice(1);
    await expect(page.locator(`[id="${anchor}"]`)).toBeInViewport();
  });

  test("turns with the arrow keys and opens the direction in front with Enter", async ({
    page,
  }) => {
    await tabTo(page, hero(page).getByTestId("hero-stage"));
    const first = await caption(page).textContent();

    await page.keyboard.press("ArrowRight");
    await expect(caption(page)).not.toHaveText(first ?? "");
    await page.keyboard.press("ArrowLeft");
    await expect(caption(page)).toHaveText(first ?? "");
    await page.keyboard.press("ArrowLeft");
    await expect(caption(page)).not.toHaveText(first ?? "");

    const title = (await caption(page).textContent()) ?? "";
    const slug = tracks[title];
    expect(slug, `the caption "${title}" names a track`).toBeDefined();

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/ru/tracks/${slug ?? ""}$`));
  });

  test("names the direction under the pointer", async ({ page }) => {
    const links = hero(page).getByRole("list", { name: "Направления" });

    await links.getByRole("link", { name: "Backend", exact: true }).hover();
    await expect(caption(page)).toHaveText("Backend-инженерия");
    await links.getByRole("link", { name: "AI", exact: true }).hover();
    await expect(caption(page)).toHaveText("AI и машинное обучение");
  });

  for (const viewport of [
    { width: 360, height: 640 },
    { width: 1366, height: 650 },
  ]) {
    test(`fits the first screen at ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);

      const button = page.getByRole("link", { name: "Первая задача" });
      await expect(button).toBeInViewport({ ratio: 1 });
      const sideways = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(sideways).toBeLessThanOrEqual(0);
    });
  }
});
