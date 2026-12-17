import { expect, test } from "@playwright/test";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import ru from "@/messages/ru.json";

const words = ru.Aurora;
test.use({ reducedMotion: "reduce" });
test("branches, storm, saved projects and robot survive a reload", async ({ page }) => {
  test.slow();
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const editor = page.getByRole("textbox", { name: words.code });
  await page.goto("/ru/play");
  await page.locator('a[href="/ru/play/aurora"]').click();
  await button(words.send).click();
  await expect(page.getByText(words.retry)).toBeVisible();
  await button(words.rename).click();
  await page.getByRole("textbox", { name: words.petName }).fill("Nova");
  await button(words.done).click();
  await button(words.map).click();
  await expect(page.getByRole("button", { name: /^Глаз бури/ })).toBeDisabled();
  await button(words.work).click();
  const answers = [
    "--power: 1;",
    "--light: #64f5d2;",
    "--ship: 120px;",
    "--light: #ff9470;\n--power: 1;",
    "--range: 360px;\n--fog: 0.2;",
    "--power: 1;\n--fog: 0.1;\n--range: 480px;",
    "--light: #64f5d2;\n--ship: 310px;\n--range: 200px;",
  ];
  for (const [index, code] of answers.entries()) {
    if (index > 0) await button(words.next).click();
    if (index === 2) await expect(button(words.example)).toBeVisible();
    if (index === 5) await expect(button(words.scan)).toBeVisible();
    await editor.fill(code);
    if (index === 0)
      await expect(page.locator('svg[viewBox="0 0 760 480"]')).toHaveCSS("--power", "1");
    await button(index >= 5 ? words.fight : words.send).click();
  }
  await expect(page.getByText(words.victory)).toBeVisible();
  await page.reload();
  await expect(page.getByText("Nova", { exact: true })).toBeVisible();
  await expect(editor).toHaveValue(answers[6]);
  await button(words.reset).click();
  await page
    .getByRole("button", { name: /Портфолио/ })
    .first()
    .click();
  await expect(page.getByRole("article")).toHaveCount(7);
  await expect(page.getByRole("article").last().locator("pre")).toHaveText(answers[6]);
  const transfer = page.waitForEvent("download");
  await button(words.download).click();
  expect((await transfer).suggestedFilename()).toBe("aurora.md");
});
for (const locale of ["ru", "uz", "en"]) {
  test("narrow screens, keyboard and accessibility " + locale, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 790 });
    await page.goto("/" + locale + "/play/aurora");
    const editor = page.locator("main textarea");
    await editor.fill("--power: 1;");
    await editor.press("Control+Enter");
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
    await page.evaluate(() => {
      window.scrollTo(0, 0);
    });
    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}
