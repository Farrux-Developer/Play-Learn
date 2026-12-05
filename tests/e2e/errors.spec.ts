import { type Page, expect, test } from "@playwright/test";

const header = (page: Page) => page.getByRole("navigation", { name: "Основная навигация" });
const errorTitle = (page: Page) =>
  page.getByRole("heading", { level: 1, name: "Что-то пошло не так" });

test("an address that no route matches answers 404, under the site's header", async ({ page }) => {
  const response = await page.goto("/ru/no-such-page");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Такой страницы нет" })).toBeVisible();
  await expect(page).toHaveTitle("Страница не найдена — Play-Learn");
  await expect(header(page)).toBeVisible();

  await page.getByRole("link", { name: "К учебным трекам" }).click();
  await expect(page).toHaveURL(/\/ru\/tracks$/);
});

// Cache Components sends the page's shell before the page can say that it does not exist, so the
// first request for such an address answers 200. Next.js marks the page `noindex` either way.
for (const path of ["/ru/tracks/no-such-track", "/ru/tracks/web/no-such-lesson"]) {
  test(`${path} shows the 404 page and keeps search engines away`, async ({ page }) => {
    await page.goto(path);

    await expect(page.getByRole("heading", { level: 1, name: "Такой страницы нет" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    await expect(header(page)).toBeVisible();
  });
}

test("a page that fails while rendering gives way to the error page, and can be tried again", async ({
  page,
}) => {
  // The hero asks the browser whether the visitor prefers less motion. Here that question fails,
  // as a bug in the page would, until the test repairs it.
  await page.addInitScript(() => {
    const ask = window.matchMedia.bind(window);
    let isBroken = true;
    Object.assign(window, {
      matchMedia: (query: string) => {
        if (isBroken && query === "(prefers-reduced-motion: reduce)") {
          throw new Error("A failure made by the test.");
        }

        return ask(query);
      },
      repair: () => {
        isBroken = false;
      },
    });
  });
  await page.goto("/ru");

  await expect(errorTitle(page)).toBeVisible();
  // Next.js keeps an alert of its own outside <main>, to announce navigations.
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Ваш прогресс сохранён");
  // Only the page gave way: the layout around it, with the header, is still there.
  await expect(header(page)).toBeVisible();

  await page.evaluate("window.repair()");
  await page.getByRole("button", { name: "Попробовать снова" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Play-Learn" })).toBeVisible();
  await expect(errorTitle(page)).toHaveCount(0);
});

test("a failure in the layout itself gives way to a page with its own document", async ({
  page,
}) => {
  // The header's badge words its streak with Intl.PluralRules, on every page.
  await page.addInitScript(() => {
    const select: unknown = Reflect.get(Intl.PluralRules.prototype, "select");
    if (typeof select !== "function") return;
    let isBroken = true;
    Reflect.set(
      Intl.PluralRules.prototype,
      "select",
      function (this: Intl.PluralRules, ...args: unknown[]) {
        if (isBroken) throw new Error("A failure made by the test.");

        return Reflect.apply(select, this, args) as unknown;
      },
    );
    Object.assign(window, {
      repair: () => {
        isBroken = false;
      },
    });
  });
  await page.goto("/ru/tracks");

  await expect(errorTitle(page)).toBeVisible();
  await expect(page).toHaveTitle("Ошибка — Play-Learn");
  // The layout was replaced, header and all, by a document that brings its own styles and fonts.
  await expect(header(page)).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(11, 17, 32)");
  await expect(errorTitle(page)).toHaveCSS("font-family", /Inter/);

  await page.evaluate("window.repair()");
  await page.getByRole("button", { name: "Попробовать снова" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Учебные треки" })).toBeVisible();
  await expect(header(page)).toBeVisible();
});
