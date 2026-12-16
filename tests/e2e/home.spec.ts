import { expect, test } from "@playwright/test";
import { brightnessOf, colorOf, expectColor, rgbOfHex } from "@/tests/e2e/helpers/color";

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/ru");
  });

  test("holds the opening alone: the headline, the button and the wheel of the worlds", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: "Четыре мира. Одна профессия." }),
    ).toBeVisible();
    await expect(page.getByText(/^Учись IT, играя/)).toBeVisible();
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Пиксельный рубеж" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Начать путь" })).toBeVisible();
    await expect(page.getByRole("contentinfo")).toContainText("PlayLearn");
  });

  test("leads home and to learning from the header, and nowhere else", async ({ page }) => {
    const navigation = page.getByRole("banner").getByRole("navigation");

    await expect(navigation.getByRole("link")).toHaveText(["Главная", "Учиться"]);
  });

  test("is the night by default", async ({ page }) => {
    const body = page.locator("body");
    const [background, text] = [
      await colorOf(body, "background-color"),
      await colorOf(body, "color"),
    ];

    expect(brightnessOf(background)).toBeLessThan(brightnessOf(text));
    await expectColor(body, "background-color", rgbOfHex("#0a0d1c"));
  });

  test("sets body text in Onest", async ({ page }) => {
    await expect(page.locator("body")).toHaveCSS("font-family", /Onest/);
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

  test("paints the call to action as a pill in the site's coral-to-amber gradient", async ({
    page,
  }) => {
    const key = page.getByRole("link", { name: "Начать путь" });

    await expectColor(key, "background-color", rgbOfHex("#ff7a59"));
    await expect(key).toHaveCSS("background-image", /linear-gradient/);
    await expect(key).toHaveCSS("color", "rgb(10, 13, 28)");
    const box = await key.boundingBox();
    const radius = Number.parseFloat(
      await key.evaluate((el) => getComputedStyle(el).borderTopLeftRadius),
    );
    expect(radius).toBeGreaterThanOrEqual((box?.height ?? 0) / 2);
  });

  test("writes the Uzbek signs ʻ and ʼ in the heading's own font", async ({ page }) => {
    await page.goto("/uz");
    const covered = await page.evaluate(async () => {
      await document.fonts.ready;

      return [...document.fonts].some(
        (face) =>
          face.family.includes("Unbounded") &&
          face.status === "loaded" &&
          /U\+0?2BB-0?2BC/i.test(face.unicodeRange),
      );
    });
    expect(covered).toBe(true);
  });
});

test("welcomes a first visit with a preloader that leaves on its own", async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.goto("/ru", { waitUntil: "commit" });

  await expect(page.locator("html")).toHaveAttribute("data-preload", /shown|leaving/);
  await expect(page.locator("html")).not.toHaveAttribute("data-preload", /.*/);
  await context.close();
});
