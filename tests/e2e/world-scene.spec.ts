// The diorama of a level: it takes over from the still picture without moving anything, follows
// the theme on the same canvas, stays light, shows what the learner's CSS does, and is never
// needed to win.

import { expect, type Page, test } from "@playwright/test";
import { worldsIn } from "@/content/worlds";
import type { WebChallenge } from "@/content/world-schema";
import { meanColorAt } from "@/tests/e2e/helpers/color";
import { ru } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const [, styles] = worldsIn("ru")[0].levels;
const box = (page: Page) => page.getByTestId("level-scene");
const canvas = (page: Page) => box(page).locator("canvas");
const panel = (page: Page) => page.getByRole("region", { name: "Ход уровня" });

// Moves the pointer, as a visitor would, until the scene has taken over from the picture.
async function startScene(page: Page) {
  let step = 0;
  await expect(async () => {
    step += 1;
    await page.mouse.move(200 + (step % 2) * 10, 200);
    await expect(box(page)).toHaveAttribute("data-scene", "ready", { timeout: 1000 });
  }).toPass({ timeout: 60_000 });
}

// The test browser draws WebGL on the processor, which is slow: one test at a time, more time.
test.describe.configure({ mode: "default", timeout: 120_000 });
test.use({ viewport: { width: 1024, height: 640 } });

test("the scene takes over from the picture, and the box keeps its size", async ({ page }) => {
  await page.goto(ru(`/play/web/${styles.slug}`), { waitUntil: "networkidle" });
  await expect(canvas(page)).toHaveCount(0);
  await expect(box(page).getByTestId("level-picture")).toBeVisible();
  const before = await box(page).boundingBox();

  await startScene(page);

  await expect(canvas(page)).toHaveCount(1);
  expect(await box(page).boundingBox()).toEqual(before);
});

test("the theme changes the sky on the same canvas", async ({ page }) => {
  await startIn(page, "dark");
  await page.goto(ru(`/play/web/${styles.slug}`));
  await startScene(page);
  const handle = await canvas(page).elementHandle();
  await expect(canvas(page)).toHaveAttribute("data-day", "0.00");

  await page.getByRole("button", { name: "Ночной режим" }).click();
  await expect(canvas(page)).toHaveAttribute("data-day", "1.00", { timeout: 10_000 });
  expect(await handle.evaluate((element) => element.isConnected)).toBe(true);
  await expect(canvas(page)).toHaveCount(1);
});

test("the scene downloads less than 1.5 MB of scripts", async ({ page }) => {
  await page.goto(ru(`/play/web/${styles.slug}`), { waitUntil: "networkidle" });
  const sizes: Promise<number>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      sizes.push(response.body().then((body) => body.length));
    }
  });

  await startScene(page);
  await page.waitForLoadState("networkidle");
  const total = (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0);

  // The lower bound shows that Three.js really was held back until now.
  expect(total).toBeGreaterThan(500_000);
  expect(total).toBeLessThan(1_500_000);
});

test("the scene shows what the learner's CSS does", async ({ page }) => {
  const [challenge] = styles.challenges as WebChallenge[];
  await page.goto(ru(`/play/web/${styles.slug}`));
  await panel(page).getByRole("button", { name: "Сразу к задаче" }).click();
  await startScene(page);
  const area = await box(page).boundingBox();
  if (!area) throw new Error("The scene is not on screen.");
  // The middle of the scene, where the platform lies, below the HUD.
  const clip = {
    x: area.x + area.width * 0.25,
    y: area.y + area.height * 0.35,
    width: area.width * 0.5,
    height: area.height * 0.5,
  };
  await page.waitForTimeout(1000);
  const before = await meanColorAt(page, clip);

  await panel(page)
    .locator(`[id="${challenge.id}-css"]`)
    .fill(challenge.solution.css.replace(/width: \d+px/, "width: 192px"));
  await expect(page.getByRole("status").filter({ hasText: /Платформа: 6 на/ })).toBeAttached();
  await page.waitForTimeout(1000);
  const after = await meanColorAt(page, clip);

  const difference = before.reduce(
    (sum, channel, index) => sum + Math.abs(channel - after[index]),
    0,
  );
  expect(difference).toBeGreaterThan(3);
});

test.describe("without WebGL", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const getContext: unknown = Reflect.get(HTMLCanvasElement.prototype, "getContext");
      Reflect.set(
        HTMLCanvasElement.prototype,
        "getContext",
        function (this: HTMLCanvasElement, type: string, ...rest: unknown[]): unknown {
          if (type === "webgl2" || typeof getContext !== "function") return null;

          return Reflect.apply(getContext, this, [type, ...rest]) as unknown;
        },
      );
    });
  });

  test("the picture stays, and the level is still won", async ({ page }) => {
    await page.goto(ru(`/play/web/${styles.slug}`));
    await page.mouse.move(200, 200);
    await panel(page).getByRole("button", { name: "Сразу к задаче" }).click();

    for (const [index, challenge] of (styles.challenges as WebChallenge[]).entries()) {
      await panel(page).locator(`[id="${challenge.id}-css"]`).fill(challenge.solution.css);
      await panel(page).getByRole("button", { name: "Проверить", exact: true }).click();
      if (index === 0) await panel(page).getByRole("button", { name: "Следующая задача" }).click();
    }

    await expect(panel(page).getByText("Уровень пройден!")).toBeVisible();
    await expect(canvas(page)).toHaveCount(0);
    await expect(box(page)).toHaveAttribute("data-scene", "static");
    await expect(box(page).getByTestId("level-picture")).toBeVisible();
  });
});
