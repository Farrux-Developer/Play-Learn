import { expect, test } from "@playwright/test";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import { trackLessons } from "@/lib/tracks";
import { palette } from "@/lib/design-tokens";
import { brightnessOf, colorOf, expectColor, rgbOfHex } from "@/tests/e2e/helpers/color";
import { progressFigure as figure, saveGameProgress } from "@/tests/e2e/helpers/progress";

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/ru");
  });

  test("shows the four tracks", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1, name: "Play-Learn" })).toBeVisible();
    for (const title of [
      "Web-разработка с нуля",
      "AI и машинное обучение",
      "Backend-инженерия",
      "Game Development",
    ]) {
      await expect(page.getByRole("link", { name: title })).toBeVisible();
    }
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

  test("paints the call to action as the glazed key", async ({ page }) => {
    await expectColor(
      page.getByRole("link", { name: "Начать обучение" }),
      "background-color",
      rgbOfHex(palette.primary),
    );
  });
});

test("keeps working without WebGL 2, with the picture in place of the scene", async ({ page }) => {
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
  // The visitor's interest would start the scene, if the browser could draw it.
  await page.mouse.move(100, 100);
  await page.waitForTimeout(1500);

  await expect(page.getByTestId("hero")).toHaveAttribute("data-scene", "static");
  await expect(page.getByTestId("hero-illustration")).toHaveCSS("opacity", "1");
  await expect(page.locator("canvas")).toHaveCount(0);

  await page.getByRole("link", { name: /Web-разработка с нуля/ }).click();
  await expect(page).toHaveURL(/\/ru\/tracks\/web$/);
  expect(errors).toEqual([]);
});

test.describe("the catalog's progress card", () => {
  const lessons = tracksIn("ru").flatMap(trackLessons).length;
  const levels = worldsIn("ru").reduce((sum, world) => sum + world.levels.length, 0);
  // Three stages and a boss on each island but Web, whose missions stay in the browser.
  const stages = 3 * 4;

  test("counts what is done out of all there is, and starts at nothing", async ({ page }) => {
    await page.goto("/ru/tracks");
    const progress = page.getByRole("region", { name: "Ваш прогресс" });

    await expect(figure(page, "Уроков пройдено")).toContainText(`0 из ${String(lessons)}`);
    await expect(figure(page, "Пройдено уровней миров")).toContainText(`0 из ${String(levels)}`);
    await expect(figure(page, "Пройдено этапов игр")).toContainText(`0 из ${String(stages)}`);
    await expect(
      progress.getByText("Пока пусто: начните с любого урока, мира или острова."),
    ).toBeVisible();
    // Points, levels of the learner and streaks are gone.
    await expect(progress).not.toContainText("XP");
  });

  test("counts a stage won in a game", async ({ page }) => {
    await saveGameProgress(page, ["quest-ai-1"]);
    await page.goto("/ru/tracks");

    await expect(figure(page, "Пройдено этапов игр")).toContainText(`1 из ${String(stages)}`);
    await expect(page.getByText("Пока пусто", { exact: false })).toHaveCount(0);
  });
});
