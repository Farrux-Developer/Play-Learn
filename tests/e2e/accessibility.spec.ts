import { expect, test } from "@playwright/test";
import { tracks } from "@/content";
import { sitePaths } from "@/lib/tracks";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";

// A scan that found nothing proves nothing until it is seen to find something.
test("the scan reports problems, large text under 4.5:1 included", async ({ page }) => {
  // An image without a text alternative, and 32px text at 4.48:1: WCAG AA lets large text off at
  // 3:1, but every text here must reach 4.5:1.
  await page.setContent(`<!doctype html>
    <html lang="ru"><head><title>Проверка сканера</title></head><body><main>
      <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="10" height="10">
      <p style="color: #777777; background: #ffffff; font-size: 32px">Крупный текст</p>
    </main></body></html>`);

  const problems = await findAccessibilityProblems(page);

  expect(problems.map((line) => line.split(":")[0])).toEqual([
    "image-alt",
    "color-contrast-enhanced",
  ]);
});

// Every page of the site, as a visitor first sees it.
for (const path of sitePaths(tracks)) {
  test(`${path} has no accessibility problems`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}
