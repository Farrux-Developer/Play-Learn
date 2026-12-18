import { test, expect, type Locator } from "@playwright/test";
import { islandOrder } from "@/lib/game/islands";

async function loaded(image: Locator, name: string) {
  await expect(image).toHaveAttribute("data-loaded", "true", { timeout: 12000 });
  await expect(image).toHaveCSS("opacity", "1");
  const info = await image.evaluate((node: HTMLImageElement) => ({
    src: node.currentSrc,
    width: node.naturalWidth,
    full: node.offsetWidth === node.parentElement?.offsetWidth,
  }));
  expect(info.src).toContain(name);
  expect(info.src).not.toContain("/_next/image?");
  expect(info.width).toBeGreaterThanOrEqual(1280);
  expect(info.full).toBe(true);
}

test("intro shows a panorama and every map without the image service", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/_next/image**", (route) => route.fulfill({ status: 503 }));
  const requested: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".webp") && r.url().includes("realm-")) requested.push(r.url());
  });
  await page.goto("/uz");
  const hero = page.getByTestId("hero");
  const panorama = hero.locator(".hero-bg");
  await loaded(panorama, "hero-panorama");
  expect(requested).toHaveLength(0);
  for (const [i, id] of islandOrder.entries()) {
    await hero.locator("ul button").nth(i).click();
    await loaded(
      hero.locator('.hero-world-bg[data-world="' + id + '"]'),
      "realm-" + (id === "game-dev" ? "game" : id),
    );
    await expect(hero.locator(".hero-world-bg")).toHaveCount(1);
  }
  await page.keyboard.press("Escape");
  await expect(hero.locator(".hero-world-bg")).toHaveCount(0);
  await loaded(panorama, "hero-panorama");
});

test("tapping an island on mobile can use the original JPEGs", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    await page.route("**/*.webp", (r) => r.abort());
    await page.goto("/uz");
    await loaded(page.locator(".hero-bg"), ".jpeg");
    await page.locator("[data-orb=ai]").tap();
    await loaded(page.locator('[data-world="ai"].hero-world-bg'), ".jpeg");
    await page.locator(".hero-panel button").tap();
    await expect(page.locator(".hero-world-bg")).toHaveCount(0);
  } finally {
    await page.close();
  }
});

test("a slow map keeps the last picture and never overrides a newer choice", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { promise: wait, resolve: release } = Promise.withResolvers<undefined>();
  await page.route("**/realm-ai*.webp", async (route) => {
    await wait;
    await route.continue();
  });
  await page.goto("/ru");
  const hero = page.getByTestId("hero");
  const buttons = hero.locator("ul button");
  await buttons.nth(0).click();
  await loaded(hero.locator(".hero-world-bg"), "realm-web");
  try {
    await buttons.nth(1).click();
    await expect(hero.locator(".hero-world-bg")).toHaveCount(2);
    await loaded(hero.locator('.hero-world-bg[data-world="web"]'), "realm-web");
    await buttons.nth(2).click();
    await loaded(hero.locator('.hero-world-bg[data-world="backend"]'), "realm-backend");
  } finally {
    release(undefined);
  }
  await expect(hero.locator(".hero-world-bg")).toHaveCount(1);
  await loaded(hero.locator(".hero-world-bg"), "realm-backend");
});

for (const [island, game] of [
  ["web", "city"],
  ["ai", "forest"],
]) {
  test(island + " opens the original missions directly", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/uz/game/" + island);
    const original = page.getByTestId(game + "-game");
    await expect(original.getByTestId("mission-hud")).toBeVisible();
    if (game === "city") {
      await expect(original.locator("#city-editor-html")).toHaveValue("<header></header>\n", {
        timeout: 15000,
      });
      await expect(original.getByTestId("city-hud").getByRole("button")).toHaveCount(16);
      await expect(original.getByTestId("first-moves")).toHaveCount(0);
      await expect(original.getByTestId("pieces")).toHaveCount(0);
    } else {
      await expect(original.getByTestId("first-moves")).toBeVisible({ timeout: 15000 });
    }
    await expect(page.locator("[data-studio],[data-testid=race]")).toHaveCount(0);
  });
}
