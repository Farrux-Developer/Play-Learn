import { test, expect } from "@playwright/test";
import { islandOrder } from "@/lib/game/islands";
import { createRace, fork, rounds } from "@/lib/games/race";
import uz from "@/messages/uz.json";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";

test("the intro requests the selected island's map, then returns to the panorama", async ({
  page,
}) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/uz");
  const hero = page.getByTestId("hero");
  const map = hero.locator(".hero-world-bg");
  await expect(map).toHaveCount(0);
  for (const [i, id] of islandOrder.entries()) {
    await hero.locator("ul button").nth(i).click();
    await expect(map).toHaveAttribute("data-world", id);
    await expect(map).toHaveAttribute("data-loaded", "true", { timeout: 18000 });
    await expect(map).toHaveCSS("opacity", "1");
    const image = await map.evaluate((node: HTMLImageElement) => ({
      src: decodeURIComponent(node.currentSrc),
      width: new URL(node.currentSrc).searchParams.get("w"),
      size: node.sizes,
    }));
    expect(image.src).toContain("realm-" + (id === "game-dev" ? "game" : id));
    expect(image.size).toBe("100vw");
    expect(Number(image.width)).toBeGreaterThanOrEqual(1280);
  }
  await page.keyboard.press("Escape");
  await expect(map).toHaveCount(0);
});

test.describe("at the player's pace", () => {
  test.use({ reducedMotion: "reduce", viewport: { width: 375, height: 812 }, hasTouch: true });
  for (const id of islandOrder) {
    test(`${id} works without WebGL and keeps the original missions`, async ({ page }) => {
      await page.goto("/uz/game/" + id);
      const panel = page.getByTestId("race");
      await expect(panel).toBeVisible({ timeout: 15000 });
      await expect(panel.locator("canvas")).toHaveCount(0);
      await page.locator("[data-run]").tap();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      const r = createRace(id);
      for (let n = 0; n < rounds; n++) {
        r.step = n;
        await panel.locator("[data-lane]").nth(fork(r).lane).tap();
        await panel.getByRole("button", { name: uz.GameKit.forward }).tap();
        await expect(panel).toHaveAttribute("data-gate", String(n + 1));
      }
      await expect(panel).toHaveAttribute("data-phase", "won");
      await expect
        .poll(() =>
          page.evaluate(
            (key) => Number(localStorage.getItem(key)),
            "play-learn:race:" + id + ":steps",
          ),
        )
        .toBeGreaterThan(0);
      await panel.getByRole("button", { name: uz.GameKit.lessonsTab }).tap();
      await expect(page).toHaveURL(/stage=1/);
      await expect(page.getByTestId("first-moves")).toBeVisible();
      await page.getByRole("button", { name: uz.GameKit.raceTab, exact: true }).tap();
      await expect(panel).toHaveAttribute("data-phase", "ready");
    });
  }
  test("the static course and controls pass accessibility checks", async ({ page }) => {
    await page.goto("/uz/game/web");
    await expect(page.getByTestId("race")).toBeVisible({ timeout: 15000 });
    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
});

test("live 3D responds to steering, pause and a full checkpoint", async ({ page }) => {
  test.slow();
  await page.goto("/ru/game/web");
  const panel = page.getByTestId("race");
  await expect(panel.locator("canvas")).toBeVisible({ timeout: 30000 });
  await panel.locator("[data-run]").click();
  await page.keyboard.press("ArrowRight");
  await expect(panel.locator('[data-lane="2"]')).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Space");
  await page.keyboard.press("KeyP");
  await expect(panel).toHaveAttribute("data-phase", "pause");
  await panel.locator("[data-run]").click();
  await expect(panel).toHaveAttribute("data-gate", "1", { timeout: 25000 });
});
