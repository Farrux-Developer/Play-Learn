import { expect, test } from "@playwright/test";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import uz from "@/messages/uz.json";
import ru from "@/messages/ru.json";

test.describe("touch and reduced motion", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, reducedMotion: "reduce" });
  for (const id of ["backend", "game-dev"]) {
    test(id + " opens the original game directly", async ({ page }) => {
      await page.goto("/uz/game/" + id);
      await expect(page.getByTestId("first-moves")).toBeVisible({ timeout: 15000 });
      await expect(page.locator("[data-studio]")).toHaveCount(0);
      await expect(page.getByTestId("mission-hud")).toBeVisible();
    });
  }
  for (const id of ["ai", "web"]) {
    test(id + " is playable without WebGL or the editor on first load", async ({ page }) => {
      const scripts: Promise<string>[] = [];
      page.on("response", (r) => {
        if (r.request().resourceType() === "script") scripts.push(r.text().catch(() => ""));
      });
      await page.goto("/uz/game/" + id);
      await expect(page.locator("[data-studio] canvas")).toBeVisible();
      await page.waitForLoadState("networkidle");
      expect(
        (await Promise.all(scripts)).some(
          (s) => s.includes("WebGLRenderer") || s.includes("city-editor-"),
        ),
      ).toBe(false);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      expect(await findAccessibilityProblems(page)).toEqual([]);
    });
  }
  test("the page the player makes launches the rocket and leads back to the original missions", async ({
    page,
  }) => {
    await page.goto("/uz/game/web");
    const panel = page.locator("[data-studio]");
    const block = (n: number) => panel.locator('[data-block="' + String(n) + '"]');
    await block(0).tap();
    await expect(panel).toContainText(uz.GameKit.tip0);
    for (const n of [1, 0, 2, 2, 1]) await block(n).tap();
    const launch = panel.locator("[data-launch]");
    await expect(launch).toBeDisabled();
    await expect(launch).toHaveCSS("background-color", "rgb(211, 172, 255)");
    await expect(launch).toHaveCSS("border-radius", "12px");
    await block(1).tap();
    await launch.tap();
    for (let i = 0; i < 5; i++) await panel.locator('[data-star="' + String(i) + '"]').tap();
    await expect(panel).toContainText(uz.GameKit.buildDone);
    await panel.getByRole("button", { name: uz.GameKit.practiceLab }).tap();
    await expect(page.getByTestId("first-moves")).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: uz.GameKit.cityLab, exact: true }).tap();
    await expect(panel).toHaveAttribute("data-step", "0");
  });
});

test("check the AI, correct it and change its prompt", async ({ page }) => {
  await page.goto("/ru/game/ai");
  const panel = page.locator("[data-studio]");
  const sun = panel.locator("[data-home=sun]"),
    moon = panel.locator("[data-home=moon]");
  await sun.click();
  const box = await panel.locator("canvas").boundingBox();
  if (!box) throw Error("Missing canvas");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 100, box.y + box.height / 2);
  await page.mouse.up();
  await expect(moon).toBeDisabled();
  await panel.locator("[data-prompt=both]").click();
  await expect(panel.getByRole("status")).toContainText(ru.GameKit.sun);
  await sun.click();
  await expect(panel).toContainText(ru.GameKit.tryLab);
  await moon.click();
  await expect(panel).toContainText(ru.GameKit.corrected);
  for (const home of [sun, moon, sun, moon, sun]) {
    await panel.locator("[data-prompt=ears]").click();
    await home.click();
  }
  await expect(panel).toHaveAttribute("data-won", "true");
  await expect(panel).toContainText("5 из 6");
  await panel.getByRole("button", { name: ru.GameKit.againLab }).click();
  await expect(panel).toHaveAttribute("data-step", "0");
});

test("drag blocks onto the page and preview CSS before choosing it", async ({ page }) => {
  await page.goto("/en/game/web");
  const drop = page.locator("[data-drop]");
  for (const i of [1, 0]) await page.locator('[data-block="' + String(i) + '"]').dragTo(drop);
  await page.locator('[data-block="1"]').hover();
  await expect(page.locator("[data-launch]")).toHaveCSS("background-color", "rgb(255, 173, 104)");
  await expect(page.locator("[data-studio]")).toHaveAttribute("data-step", "2");
});
