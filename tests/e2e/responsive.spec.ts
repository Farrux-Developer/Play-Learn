import { type Locator, type Page, expect, test } from "@playwright/test";
import { tracks } from "@/content";
import { trackLessons } from "@/lib/tracks";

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
  "/",
  "/tracks",
  "/tracks/web",
  "/tracks/web/first-page",
  ...(sqlLesson ? [`/tracks/${sqlLesson.track.slug}/${sqlLesson.lesson.slug}`] : []),
  "/game",
  "/no-such-page",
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
      await page.goto("/tracks/web/first-page");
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

    test("the game fits the screen: its stage, a pause and a question", async ({ page }) => {
      await page.goto("/game");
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
      // A screen that is touched gets buttons to walk and jump; a keyboard needs none.
      await expect(stage.getByRole("button", { name: "Прыжок" })).toHaveCount(hasTouch ? 1 : 0);

      await page.keyboard.press("Escape");
      await expectInsideScreen(page.getByRole("dialog", { name: "Пауза" }), page);
      await page.keyboard.press("Escape");

      await page.keyboard.down("KeyW");
      const question = page.getByRole("dialog", { name: /Вопрос из урока/ });
      await expect(question).toBeVisible({ timeout: 45_000 });
      await page.keyboard.up("KeyW");
      await expectInsideScreen(question, page);
    });
  });
}

// How much of the page moved after it was first drawn, as the browser scores it (the cumulative
// layout shift), once the page has settled: its fonts are in, and the header shows the
// learner's figures.
async function layoutShift(page: Page, path: string): Promise<number> {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("banner").getByText(/XP/)).toBeVisible();

  return page.evaluate<number>("window.layoutShift()");
}

// Phones come in more widths than one, and a part that finds its place only after the page is
// drawn pushes everything under it. Whether it does can turn on a few pixels: at 412 px the
// header's badge once fitted beside the links while it was empty, and took a row when filled.
for (const width of [360, 375, 390, 412, 430, 768, 1440]) {
  test.describe(`on a screen ${width} px wide`, () => {
    test.use({ viewport: { width, height: 823 } });

    test("no page jumps while it loads", async ({ page }) => {
      await page.addInitScript(() => {
        let total = 0;
        const add = (entries: PerformanceEntryList) => {
          for (const entry of entries) total += Number(Reflect.get(entry, "value"));
        };
        const observer = new PerformanceObserver((list) => {
          add(list.getEntries());
        });
        observer.observe({ type: "layout-shift", buffered: true });
        Object.assign(window, {
          layoutShift: () => {
            add(observer.takeRecords());

            return total;
          },
        });
      });

      const jumps: Record<string, number> = {};
      for (const path of pages) {
        const shift = await layoutShift(page, path);
        // A hundredth is a tenth of what counts as good, and half of what the badge cost.
        if (shift >= 0.01) jumps[path] = shift;
      }

      expect(jumps).toEqual({});
    });
  });
}
