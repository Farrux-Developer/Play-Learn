import { expect, test, type Page } from "@playwright/test";
import { brightnessOf, meanColorAt } from "@/tests/e2e/helpers/color";
import { startIn } from "@/tests/e2e/helpers/theme";

test.describe.configure({ mode: "default", timeout: 180_000 });

async function emit(page: Page, name: string) {
  const data = (await page.screenshot({ type: "jpeg", quality: 75 })).toString("base64");
  console.log(`${name}-BEGIN`);
  for (let index = 0; index < data.length; index += 180) console.log(data.slice(index, index + 180));
  console.log(`${name}-END`);
}

for (const theme of ["dark", "light"] as const) {
  test(`game ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await startIn(page, theme);
    await page.goto("/ru/game");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Играть" }).click();
    await expect(page.getByText("Загружаю игру…")).toHaveCount(0, { timeout: 60_000 });
    await page.waitForTimeout(1500);
    const canvas = page.locator("section[aria-labelledby='quest-stage-title'] canvas");
    const box = await canvas.boundingBox();
    console.log(`BOX ${theme} ${JSON.stringify(box)}`);
    if (box) {
      const probe = async (label: string) => {
        const c = await meanColorAt(page, { x: box.x + box.width * 0.45, y: box.y + box.height * 0.9, width: box.width * 0.1, height: box.height * 0.07 });
        console.log(`MEAN ${theme} ${label} ${JSON.stringify(c)} ${brightnessOf(c)}`);
      };
      await probe("start");
      await emit(page, `GAME${theme.toUpperCase()}`);
      await page.keyboard.down("KeyW");
      await page.waitForTimeout(500);
      await page.keyboard.up("KeyW");
      await page.waitForTimeout(400);
      await probe("walked");
    }
  });
}
