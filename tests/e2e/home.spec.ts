import { expect, test } from "@playwright/test";
import { brightnessOf, colorOf, expectColor } from "@/tests/e2e/helpers/color";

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
    const body = page.locator("body");
    const [background, text] = [
      await colorOf(body, "background-color"),
      await colorOf(body, "color"),
    ];

    expect(brightnessOf(background)).toBeLessThan(brightnessOf(text));
  });

  test("sets body text in Inter", async ({ page }) => {
    await expect(page.locator("body")).toHaveCSS("font-family", /Inter/);
  });

  test("sets headings in Unbounded, which has the Cyrillic of the Russian ones", async ({
    page,
  }) => {
    const families = await page.getByRole("heading", { level: 1 }).evaluate((heading) =>
      getComputedStyle(heading)
        .fontFamily.split(",")
        .map((name) => name.trim()),
    );
    const cyrillic = await page.evaluate(async () => {
      await document.fonts.ready;

      return [...document.fonts].some(
        (face) => face.family.includes("Unbounded") && /U\+0?4[0-4]/i.test(face.unicodeRange),
      );
    });

    // The first family is Unbounded itself, and it has a face for Cyrillic: a Russian heading is
    // not handed to another font.
    expect(families.at(0)).toContain("Unbounded");
    expect(cyrillic).toBe(true);
  });

  test("paints the primary action in the electric-blue accent", async ({ page }) => {
    await expectColor(
      page.getByRole("link", { name: "Начать обучение" }),
      "background-color",
      [37, 99, 235],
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
