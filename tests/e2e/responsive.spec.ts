import { type Locator, type Page, expect, test } from "@playwright/test";
import { trackLessons } from "@/lib/tracks";
import { tracks } from "@/tests/e2e/helpers/site";
import { type Theme, startIn } from "@/tests/e2e/helpers/theme";

// A phone, a tablet and a desktop.
const screens = [
  { width: 375, height: 812, isMobile: true, hasTouch: true },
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
  "/ru/game",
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

    test("the game fits the screen: its stage, a pause and a challenge", async ({ page }) => {
      await page.goto("/ru/game");
      await page.waitForLoadState("networkidle");
      await page.getByRole("button", { name: "Играть" }).click();
      const stage = page.locator('section[aria-labelledby="quest-stage-title"]');
      await expect(page.getByText("Загружаю игру…")).toHaveCount(0, { timeout: 30_000 });
      await expect(stage.locator("canvas")).toBeVisible();

      expect(await sidewaysScroll(page)).toBeLessThanOrEqual(0);
      // The HUD and the pause button share the top of the stage without covering each other.
      const hud = await stage.locator("dl").boundingBox();
      const pauseButton = await stage.getByRole("button", { name: "Пауза" }).boundingBox();
      if (!hud || !pauseButton) throw new Error("The HUD should be on screen.");
      const overlap =
        hud.x < pauseButton.x + pauseButton.width &&
        pauseButton.x < hud.x + hud.width &&
        hud.y < pauseButton.y + pauseButton.height &&
        pauseButton.y < hud.y + hud.height;
      expect(overlap).toBe(false);
      // A screen that is touched gets a joystick and a jump button; a keyboard needs neither.
      await expect(stage.getByRole("button", { name: "Прыжок" })).toHaveCount(hasTouch ? 1 : 0);

      await page.keyboard.press("Escape");
      await expectInsideScreen(page.getByRole("dialog", { name: "Пауза" }), page);
      await page.keyboard.press("Escape");

      await page.keyboard.down("KeyW");
      const challenge = page.getByRole("dialog", { name: "Скелет страницы" });
      await expect(challenge).toBeVisible({ timeout: 45_000 });
      await page.keyboard.up("KeyW");
      await expectInsideScreen(challenge, page);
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

// Everything under the header jumps when the header changes its height, and it has reasons to:
// its links are wider or narrower in the font that stands in until the real one arrives, and its
// badge is as wide as the learner's numbers. On a narrow screen the badge once fitted beside the
// links at one of these moments and took a row of its own at the next. So the page is drawn
// three times here: as the server sent it, then with its scripts, then with its fonts.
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
      await expect(header.getByText(/XP/)).toBeVisible();
      const withNumbers = await height();
      releaseFonts();
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);

      expect([asSent, withNumbers, await height()]).toEqual([asSent, asSent, asSent]);
    });
  }
}

// Uzbek has the longest word of the header ("Yoʻnalishlar"), and on a phone the theme button has
// to share the links' row with it: the button and the links are in the first row, the badge and
// the languages in the second, and the header is as tall as it is in Russian.
test("the theme button is in the first row at 375 px in Uzbek", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const headerHeight = async (path: string) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    return (await page.getByRole("banner").boundingBox())?.height;
  };

  const uzbek = await headerHeight("/uz/tracks");
  const button = await page.getByRole("button", { name: "Tungi rejim" }).boundingBox();
  const links = await page.getByRole("navigation", { name: "Asosiy menyu" }).boundingBox();
  const languages = await page.getByRole("group", { name: "Til" }).boundingBox();

  expect(button && links && languages).toBeTruthy();
  // The button is beside the links, and the languages are under both.
  expect(button?.y).toBeLessThan((links?.y ?? 0) + (links?.height ?? 0));
  expect((languages?.y ?? 0) - (button?.y ?? 0)).toBeGreaterThanOrEqual(44);
  expect((button?.x ?? 0) + (button?.width ?? 0)).toBeLessThanOrEqual(375);
  expect((links?.x ?? 0) + (links?.width ?? 0)).toBeLessThanOrEqual(button?.x ?? 0);
  expect(uzbek).toBe(await headerHeight("/ru/tracks"));
});
