import { expect, test, type Page } from "@playwright/test";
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
    await page.keyboard.down("KeyW");
    await page.waitForTimeout(500);
    await page.keyboard.up("KeyW");
    await page.waitForTimeout(400);
    await page.locator("section[aria-labelledby='quest-stage-title']").scrollIntoViewIfNeeded();
    await emit(page, `GAME${theme.toUpperCase()}`);
  });
}
