import { expect, test } from "@playwright/test";
import { tracks } from "@/content";
import { sitePaths } from "@/lib/tracks";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";

// Every page of the site, as a visitor first sees it.
for (const path of sitePaths(tracks)) {
  test(`${path} has no accessibility problems`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}
