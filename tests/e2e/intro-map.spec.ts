import { test, expect } from "@playwright/test";
import { islandOrder } from "@/lib/game/islands";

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
