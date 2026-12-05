import { expect, test } from "@playwright/test";

// Perceived brightness (0-255) of a computed `rgb(r, g, b)` color.
function brightness(rgb: string): number {
  const [red = 0, green = 0, blue = 0] = (rgb.match(/\d+/g) ?? []).map(Number);

  return (red * 299 + green * 587 + blue * 114) / 1000;
}

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/ru");
  });

  test("shows the four tracks and the 3D crystal", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1, name: "Play-Learn" })).toBeVisible();
    for (const title of [
      "Web-разработка с нуля",
      "AI и машинное обучение",
      "Backend-инженерия",
      "Game Development",
    ]) {
      await expect(page.getByRole("link", { name: title })).toBeVisible();
    }

    const crystal = page.getByRole("img", { name: /кристалл/i });
    await crystal.scrollIntoViewIfNeeded();
    await expect(crystal.locator("canvas")).toBeVisible({ timeout: 30_000 });
  });

  test("starts the crystal only when it comes into view", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 480 });
    const crystal = page.getByRole("img", { name: /кристалл/i });
    await page.mouse.move(100, 100);
    await page.waitForTimeout(1500);
    await expect(crystal.locator("canvas")).toHaveCount(0);
    // Until then a picture of the crystal stands in, so that nothing looks unfinished.
    await expect(crystal.getByTestId("crystal-illustration")).toBeAttached();

    await crystal.scrollIntoViewIfNeeded();

    await expect(crystal.locator("canvas")).toBeVisible({ timeout: 30_000 });
    await expect(crystal.getByTestId("crystal-illustration")).toHaveCount(0);
  });

  test("starts with no experience", async ({ page }) => {
    // The header's badge counts the same level and XP: these are the figures of the summary.
    const progress = page.getByRole("region", { name: "Ваш прогресс" });

    await expect(progress.getByText("Уровень", { exact: true }).locator("xpath=..")).toContainText(
      "0",
    );
    await expect(progress.getByText("0 XP", { exact: true })).toBeVisible();
  });

  test("is dark by default", async ({ page }) => {
    const [background, text] = await page.evaluate(() => {
      const style = getComputedStyle(document.body);

      return [style.backgroundColor, style.color];
    });

    expect(brightness(background)).toBeLessThan(brightness(text));
  });

  test("sets body text in Inter", async ({ page }) => {
    await expect(page.locator("body")).toHaveCSS("font-family", /Inter/);
  });

  test("sets headings in Space Grotesk, and their Cyrillic in Inter", async ({ page }) => {
    const families = await page.getByRole("heading", { level: 1 }).evaluate((heading) =>
      getComputedStyle(heading)
        .fontFamily.split(",")
        .map((name) => name.trim()),
    );

    // Space Grotesk has no Cyrillic, so a letter it lacks goes to the next font in the list, and
    // that has to be Inter. A stand-in for Space Grotesk made of a local font, which next/font
    // adds by default, would come first and keep those letters: in Arial, wherever Arial is.
    expect(families.at(0)).toContain("Space Grotesk");
    expect(families.at(1)).toContain("Inter");
    expect(families.at(1)).not.toContain("Fallback");
  });

  test("paints the primary action in the electric-blue accent", async ({ page }) => {
    await expect(page.getByRole("link", { name: "Начать обучение" })).toHaveCSS(
      "background-color",
      "rgb(37, 99, 235)",
    );
  });
});

test("keeps working without WebGL 2, with pictures in place of both scenes", async ({ page }) => {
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
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/ru");
  const crystal = page.getByRole("img", { name: /кристалл/i });
  await page.mouse.move(100, 100);
  await crystal.scrollIntoViewIfNeeded();

  await expect(crystal.getByTestId("crystal-illustration")).toBeVisible();
  await expect(page.getByTestId("hero")).toHaveAttribute("data-scene", "static");
  await expect(page.getByTestId("hero-illustration")).toHaveCSS("opacity", "1");
  await expect(page.locator("canvas")).toHaveCount(0);

  await page.getByRole("link", { name: /Web-разработка с нуля/ }).click();
  await expect(page).toHaveURL(/\/ru\/tracks\/web$/);
  expect(errors).toEqual([]);
});
