import { type Locator, type Page, expect, test } from "@playwright/test";
import { siteName } from "@/lib/site";
import { trackLessons } from "@/lib/tracks";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";
import { languages, tracks } from "@/tests/e2e/helpers/site";
import { type Theme, startIn } from "@/tests/e2e/helpers/theme";

const messages = { uz, ru, en };

// A phone, held upright and on its side, a tablet and a desktop.
const screens = [
  { width: 375, height: 812, isMobile: true, hasTouch: true },
  { width: 812, height: 375, isMobile: true, hasTouch: true },
  { width: 768, height: 1024, isMobile: false, hasTouch: true },
  { width: 1440, height: 900, isMobile: false, hasTouch: false },
];

// A lesson whose tasks show tables of data, the widest thing a lesson holds.
const sqlLesson = tracks
  .flatMap((track) => trackLessons(track).map((lesson) => ({ track, lesson })))
  .find(({ lesson }) => lesson.tasks.some((task) => task.type === "sql"));

// One page of each kind.
const pages = [
  "/ru",
  "/ru/tracks",
  "/ru/tracks/web",
  "/ru/tracks/web/first-page",
  ...(sqlLesson ? [`/ru/tracks/${sqlLesson.track.slug}/${sqlLesson.lesson.slug}`] : []),
  "/ru/play",
  "/ru/play/lab",
  "/ru/game/web",
  "/ru/game/ai",
  "/ru/game/backend",
  "/ru/game/game-dev",
  "/ru/no-such-page",
];

// How far the page can be scrolled sideways.
const sidewaysScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// Scrolls to the bottom and back, so that what is drawn only near the screen is drawn.
async function walkDown(page: Page): Promise<void> {
  await page.evaluate(async () => {
    for (let top = 0; top < document.documentElement.scrollHeight; top += 600) {
      window.scrollTo(0, top);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    window.scrollTo(0, 0);
  });
}

async function expectInsideScreen(target: Locator, page: Page): Promise<void> {
  const box = await target.boundingBox();
  const screen = page.viewportSize();
  if (!box || !screen) throw new Error("The element or the viewport has no size.");

  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(screen.width);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(screen.height);
}

test("there is a lesson with tables to measure", () => {
  expect(sqlLesson).toBeDefined();
});

for (const { width, height, isMobile, hasTouch } of screens) {
  test.describe(`at ${width} px`, () => {
    test.use({ viewport: { width, height }, isMobile, hasTouch });

    for (const path of pages) {
      test(`${path} does not scroll sideways`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        await walkDown(page);

        expect(await sidewaysScroll(page)).toBeLessThanOrEqual(0);
      });
    }

    test("every button is tall enough for a finger, and no text field makes a phone zoom", async ({
      page,
    }) => {
      await page.goto("/ru/tracks/web/first-page");
      await page.waitForLoadState("networkidle");
      await walkDown(page);

      const buttons = await page
        .locator("main button:visible")
        .evaluateAll((all) => all.map((button) => button.getBoundingClientRect().height));
      expect(buttons.length).toBeGreaterThan(0);
      expect(Math.min(...buttons)).toBeGreaterThanOrEqual(44);

      // iOS zooms the page when a field with text smaller than 16px takes focus.
      const fields = await page
        .locator("main textarea, main input:not([type=radio]):not([type=checkbox])")
        .evaluateAll((all) => all.map((field) => parseFloat(getComputedStyle(field).fontSize)));
      expect(fields.length).toBeGreaterThan(0);
      if (isMobile) expect(Math.min(...fields)).toBeGreaterThanOrEqual(16);
    });

    test("Coder City fits the screen: its city, its editors and the Chaos Troll's panel", async ({
      page,
    }) => {
      await page.goto("/ru/game/web?stage=16");
      const city = page.getByTestId("city");
      await expect(city).toBeVisible({ timeout: 15_000 });
      expect(await sidewaysScroll(page)).toBeLessThanOrEqual(0);
      // The briefing comes first on a phone; scrolled to, the whole city fits the screen.
      await city.evaluate((element) => {
        element.scrollIntoView({ block: "center" });
      });
      await expectInsideScreen(city, page);
      for (const editor of await page.locator("main textarea").all()) {
        const box = await editor.boundingBox();
        expect(box?.width).toBeGreaterThan(200);
      }

      // The troll's panel, under the city, fits too.
      const troll = page.getByTestId("troll-state");
      await troll.evaluate((element) => {
        element.scrollIntoView({ block: "center" });
      });
      await expectInsideScreen(troll, page);
    });
  });
}

// Holds back every request for `url` until the returned function is called.
async function holdBack(page: Page, url: RegExp): Promise<() => void> {
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(url, async (route) => {
    await held;
    await route.continue();
  });

  return release;
}

// The header is one row at every width: a bar of 64 px, and the bar's hairline under it.
const HEADER_HEIGHT = 65;

// Everything under the header jumps when the header changes its height, and it has reasons to:
// its links are wider or narrower in the font that stands in until the real one arrives, and its
// scripts may change what it holds. So the page is drawn three times here: as the server sent it,
// then with its scripts, then with its fonts, and the header is one row each time.
for (const theme of ["dark", "light"] as const satisfies readonly Theme[]) {
  for (const width of [360, 375, 390, 412, 430, 600, 768]) {
    const suffix = theme === "light" ? " in the day theme" : "";

    test(`the header keeps its height while the page loads at ${width} px${suffix}`, async ({
      page,
    }) => {
      await startIn(page, theme);
      await page.setViewportSize({ width, height: 823 });
      const releaseScripts = await holdBack(page, /\.js(\?|$)/);
      const releaseFonts = await holdBack(page, /\.woff2(\?|$)/);
      const header = page.getByRole("banner");
      const height = async () => (await header.boundingBox())?.height;

      await page.goto("/ru/tracks", { waitUntil: "domcontentloaded" });
      const asSent = await height();
      releaseScripts();
      // The theme button says whether the night is on only once the page has hydrated: the
      // server cannot know the theme.
      await expect(header.getByRole("button", { name: "Ночной режим" })).toHaveAttribute(
        "aria-pressed",
        theme === "dark" ? "true" : "false",
      );
      const withScripts = await height();
      releaseFonts();
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);

      expect([asSent, withScripts, await height()]).toEqual([
        HEADER_HEIGHT,
        HEADER_HEIGHT,
        HEADER_HEIGHT,
      ]);
    });
  }
}

// The narrowest screen the site is made for, in every language: the mark, the two links, the
// language key and the theme button share one row, inside the screen and clear of each other, each
// a target of 44 by 44 px or more, and the header is as tall as it is anywhere else. The language
// key opens the three languages, each a target of the same size.
for (const locale of languages) {
  test(`the header is one row at 360 px in ${locale}`, async ({ page }) => {
    const words = messages[locale];
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`/${locale}/tracks`);
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);

    const header = page.getByRole("banner");
    const navigation = header.getByRole("navigation", { name: words.Header.navigation });
    const parts = [
      header.getByRole("link", { name: siteName }),
      navigation.getByRole("link", { name: words.Header.home }),
      navigation.getByRole("link", { name: words.Header.learn }),
      header.getByRole("group", { name: words.LocaleSwitcher.label }),
      header.getByRole("button", { name: words.Theme.toggle }),
    ];
    const boxes = await Promise.all(parts.map((part) => part.boundingBox()));

    expect((await header.boundingBox())?.height).toBe(HEADER_HEIGHT);
    expect(await sidewaysScroll(page)).toBeLessThanOrEqual(0);
    const centre = (boxes[0]?.y ?? 0) + (boxes[0]?.height ?? 0) / 2;
    let right = 0;
    for (const box of boxes) {
      if (!box) throw new Error("A part of the header has no size.");
      // One row: every part is centred on the same line, 44 px tall and wide or more.
      expect(Math.abs(box.y + box.height / 2 - centre)).toBeLessThanOrEqual(1);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
      // Left to right, none over the one before it, all on the screen.
      expect(box.x).toBeGreaterThanOrEqual(right - 0.5);
      right = box.x + box.width;
    }
    expect(right).toBeLessThanOrEqual(360);

    // The key opens the three languages, the page's own marked, each 44 px each way.
    const menu = header.getByRole("group", { name: words.LocaleSwitcher.label });
    await menu.locator("summary").click();
    const links = menu.getByRole("link");
    await expect(links).toHaveCount(3);
    await expect(
      menu.getByRole("link", { name: words.LocaleSwitcher.names[locale] }),
    ).toHaveAttribute("aria-current", "true");
    for (const link of await links.all()) {
      const box = await link.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(360);
    }
    await page.keyboard.press("Escape");
    await expect(links).toHaveCount(0);
  });
}
