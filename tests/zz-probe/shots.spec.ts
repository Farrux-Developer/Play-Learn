import { expect, test, type Page } from "@playwright/test";
import { startIn } from "@/tests/e2e/helpers/theme";

test.describe.configure({ mode: "default", timeout: 180_000 });

async function emit(page: Page, name: string) {
  const data = (await page.screenshot({ type: "jpeg", quality: 72 })).toString("base64");
  console.log(`${name}-BEGIN`);
  for (let index = 0; index < data.length; index += 180) console.log(data.slice(index, index + 180));
  console.log(`${name}-END`);
}

async function startScene(page: Page) {
  let step = 0;
  await expect(async () => {
    step += 1;
    await page.mouse.move(200 + (step % 2) * 10, 200);
    await expect(page.getByTestId("hero")).toHaveAttribute("data-scene", "ready", { timeout: 1000 });
  }).toPass({ timeout: 90_000 });
}

for (const theme of ["dark", "light"] as const) {
  for (const [width, height] of [
    [1440, 900],
    [375, 812],
  ] as const) {
    test(`hero ${theme} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await startIn(page, theme);
      await page.goto("/ru");
      await startScene(page);
      await page.waitForTimeout(2500);
      await emit(page, `SHOT${theme.toUpperCase()}${width}`);
    });
  }
}

test("tracks light", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await startIn(page, "light");
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");
  await emit(page, "SHOTTRACKSLIGHT");
});

test("lesson light", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await startIn(page, "light");
  await page.goto("/ru/tracks/web/first-page");
  await page.waitForLoadState("networkidle");
  await emit(page, "SHOTLESSONLIGHT");
});
