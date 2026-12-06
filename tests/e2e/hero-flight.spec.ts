import { expect, type Page, test } from "@playwright/test";
import { brightnessOf, meanColorAt } from "@/tests/e2e/helpers/color";

const hero = (page: Page) => page.getByTestId("hero");
const heroCanvas = (page: Page) => hero(page).locator("canvas");
const veil = (page: Page) => page.getByTestId("direction-veil");
const chip = (page: Page, name: string) =>
  hero(page).getByRole("list", { name: "Направления" }).getByRole("link", { name, exact: true });

// Moves the pointer, as a visitor would, until the scene has taken over from the cards.
async function startScene(page: Page) {
  let step = 0;
  await expect(async () => {
    step += 1;
    await page.mouse.move(200 + (step % 2) * 10, 200);
    await expect(hero(page)).toHaveAttribute("data-scene", "ready", { timeout: 1000 });
  }).toPass({ timeout: 60_000 });
}

// The brightest the whole window was, picture by picture, while `action` ran and for a moment
// after: a page that flashes white between two dark ones shows up as a bright picture.
async function brightestDuring(page: Page, action: () => Promise<void>, after = 800) {
  const viewport = page.viewportSize() ?? { width: 1024, height: 640 };
  const clip = { x: 0, y: 0, ...viewport };
  const seen: number[] = [];
  const state = { isDone: false };
  const watching = (async () => {
    while (!state.isDone) seen.push(brightnessOf(await meanColorAt(page, clip)));
  })();

  await action();
  await page.waitForTimeout(after);
  state.isDone = true;
  await watching;

  return { brightest: Math.max(...seen), pictures: seen.length };
}

// The test browser draws WebGL on the processor, which is slow: one at a time, with more time.
test.describe.configure({ mode: "default", timeout: 120_000 });
test.use({ viewport: { width: 1024, height: 640 } });

test.describe("flight from the hero to a direction", () => {
  test("flies to the island, tints the page and opens the track under its band", async ({
    page,
  }) => {
    await page.goto("/ru");
    await startScene(page);

    await chip(page, "Backend").click();

    await expect(veil(page)).toHaveAttribute("data-state", "rising");
    await expect(veil(page)).toHaveAttribute("data-direction", "backend");
    await expect
      .poll(async () => Number(await heroCanvas(page).getAttribute("data-flight")))
      .toBe(1);
    await expect(page).toHaveURL(/\/ru\/tracks\/backend$/);
    await expect(page.locator('[data-testid="track-band"]:visible')).toBeVisible();
    await expect(page.locator('[data-testid="first-step"]:visible')).toHaveAttribute(
      "data-step",
      "first",
    );
  });

  test("never flashes white on the way there or back, in the night", async ({ page }) => {
    await page.goto("/ru");
    await startScene(page);
    const resting = brightnessOf(await meanColorAt(page, { x: 0, y: 0, width: 1024, height: 640 }));

    const there = await brightestDuring(page, async () => {
      await chip(page, "Web").click();
      await page.waitForURL(/\/ru\/tracks\/web$/);
    });
    const back = await brightestDuring(
      page,
      async () => {
        await page.goBack();
        await page.waitForURL(/\/ru$/);
      },
      1500,
    );

    // The night's pages are dark, about 20 of 255, and a direction's tint adds a little. White
    // is 255; anything near half of that would be a flash.
    expect(there.pictures).toBeGreaterThan(2);
    expect(back.pictures).toBeGreaterThan(2);
    expect(there.brightest).toBeLessThan(Math.max(resting, 30) + 60);
    expect(back.brightest).toBeLessThan(Math.max(resting, 30) + 60);
  });

  test("mirrors the flight when the browser goes back", async ({ page }) => {
    await page.goto("/ru");
    await startScene(page);
    await chip(page, "AI").click();
    await page.waitForURL(/\/ru\/tracks\/ai$/);
    await page.waitForTimeout(500);

    await page.goBack();
    await page.waitForURL(/\/ru$/);

    // It comes back at the island, in the direction's colour, then flies out to rest.
    await expect(veil(page)).toHaveAttribute("data-direction", "ai");
    await expect(veil(page)).toHaveAttribute("data-state", "clearing", { timeout: 5000 });
    await expect
      .poll(async () => Number(await heroCanvas(page).getAttribute("data-flight")), {
        timeout: 10_000,
      })
      .toBe(0);
    await expect(veil(page)).toHaveCount(0, { timeout: 5000 });
  });

  test("opens at once for visitors who prefer less motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/ru");

    const started = Date.now();
    await chip(page, "Game Dev").click();
    await expect(page).toHaveURL(/\/ru\/tracks\/game-dev$/);

    expect(Date.now() - started).toBeLessThan(3000);
  });
});
