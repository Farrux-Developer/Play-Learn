import { type Page, expect, test } from "@playwright/test";
import { sky } from "@/lib/design-tokens";
import { expectColor, rgbOfHex } from "@/tests/e2e/helpers/color";

const header = (page: Page) => page.getByRole("navigation", { name: "Основная навигация" });
const errorTitle = (page: Page) =>
  page.getByRole("heading", { level: 1, name: "Что-то пошло не так" });

test("an address that no route matches answers 404, under the site's header", async ({ page }) => {
  const response = await page.goto("/ru/no-such-page");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Такой страницы нет" })).toBeVisible();
  await expect(page).toHaveTitle("Страница не найдена — Play-Learn");
  await expect(header(page)).toBeVisible();

  await page.getByRole("link", { name: "К играм" }).click();
  await expect(page).toHaveURL(/\/ru\/play$/);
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

  await expect(
    page.getByRole("heading", { level: 1, name: "Четыре мира. Одна профессия." }),
  ).toBeVisible();
  await expect(errorTitle(page)).toHaveCount(0);
});

test("a failure in the layout itself gives way to a page with its own document", async ({
  page,
}) => {
  // The header's theme button asks the page whether <html> has the class `dark`, on every page
  // (lib/theme/mode.ts). Here that question fails. It renders first with the server's answer, so
  // the page hydrates, and then React reads the class, throws while rendering the header again,
  // and the layout gives way. next-themes' own script only adds and removes the class, and no
  // other part of the catalog asks, so nothing else fails before it.
  await page.addInitScript(() => {
    const contains: unknown = Reflect.get(DOMTokenList.prototype, "contains");
    if (typeof contains !== "function") return;
    let isBroken = true;
    Reflect.set(
      DOMTokenList.prototype,
      "contains",
      function (this: DOMTokenList, ...args: unknown[]) {
        if (isBroken && args[0] === "dark" && this === document.documentElement.classList) {
          throw new Error("A failure made by the test.");
        }

        return Reflect.apply(contains, this, args) as unknown;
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
  // The day's page, the theme of a first visit.
  await expectColor(page.locator("body"), "background-color", rgbOfHex(sky.day.horizon));
  await expect(errorTitle(page)).toHaveCSS("font-family", /Unbounded/);

  await page.evaluate("window.repair()");
  await page.getByRole("button", { name: "Попробовать снова" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Справочник" })).toBeVisible();
  await expect(header(page)).toBeVisible();
});
