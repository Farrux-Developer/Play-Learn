import { expect, test } from "@playwright/test";
import { brightnessOf, colorOf, expectColor, rgbOfHex } from "@/tests/e2e/helpers/color";

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/ru");
  });

  test("holds the name, a line, the button and the footer, and no other section", async ({
    page,
  }) => {
    await expect(page.getByRole("heading", { level: 1, name: "Play-Learn" })).toBeVisible();
    await expect(page.getByText("Осваивайте IT-профессию в игре.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Начать обучение" })).toBeVisible();
    await expect(page.getByRole("contentinfo")).toContainText("PlayLearn");
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(0);
  });

  test("leads home and to learning from the header, and nowhere else", async ({ page }) => {
    const navigation = page.getByRole("banner").getByRole("navigation");

    await expect(navigation.getByRole("link")).toHaveText(["Главная", "Учиться"]);
  });

  test("is light by default", async ({ page }) => {
    const body = page.locator("body");
    const [background, text] = [
      await colorOf(body, "background-color"),
      await colorOf(body, "color"),
    ];

    expect(brightnessOf(background)).toBeGreaterThan(brightnessOf(text));
  });

  test("sets body text in Onest", async ({ page }) => {
    await expect(page.locator("body")).toHaveCSS("font-family", /Onest/);
  });

  test("sets headings in Comfortaa, which has the Cyrillic of the Russian ones", async ({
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
        (face) => face.family.includes("Comfortaa") && /U\+0?4[0-4]/i.test(face.unicodeRange),
      );
    });

    // The first family is Comfortaa itself, and it has a face for Cyrillic: a Russian heading is
    // not handed to another font.
    expect(families.at(0)).toContain("Comfortaa");
    expect(cyrillic).toBe(true);
  });

  test("paints the call to action as the clay key", async ({ page }) => {
    await expectColor(
      page.getByRole("link", { name: "Начать обучение" }),
      "background-color",
      rgbOfHex("#362f29"),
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

  await page.getByRole("link", { name: "Начать обучение" }).click();
  await expect(page).toHaveURL(/\/ru\/play$/);
  expect(errors).toEqual([]);
});

test("welcomes a first visit with a preloader that leaves on its own", async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.goto("/ru", { waitUntil: "commit" });

  await expect(page.locator("html")).toHaveAttribute("data-preload", /shown|leaving/);
  await expect(page.locator("html")).not.toHaveAttribute("data-preload", /.*/);
  await context.close();
});
