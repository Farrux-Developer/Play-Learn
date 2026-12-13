import { expect, type Page, test } from "@playwright/test";
import { startIn } from "@/tests/e2e/helpers/theme";

const hero = (page: Page) => page.getByTestId("hero");
const heroCanvas = (page: Page) => hero(page).locator("canvas");
const illustration = (page: Page) => page.getByTestId("hero-illustration");
// The names of the arrangement that shows, in the order of the islands.
const visibleNames = (page: Page) =>
  hero(page).locator("[data-hero-name]").filter({ visible: true });

// Pushes the automatic start (4 seconds after loading) far away, so that only interaction counts.
async function startOnlyOnInteraction(page: Page) {
  await page.addInitScript(() => {
    const schedule = window.setTimeout.bind(window);
    Object.assign(window, {
      setTimeout: (handler: TimerHandler, delay?: number, ...rest: unknown[]) =>
        schedule(handler, delay === 4000 ? 600_000 : delay, ...rest),
    });
  });
}

// Moves the pointer, as a visitor would, until the scene has taken over from the illustration.
async function startScene(page: Page) {
  let step = 0;
  await expect(async () => {
    step += 1;
    await page.mouse.move(200 + (step % 2) * 10, 200);
    await expect(hero(page)).toHaveAttribute("data-scene", "ready", { timeout: 1000 });
  }).toPass({ timeout: 60_000 });
}

// Counts the WebGL draw calls on the hero's canvas, to tell whether it is still rendering.
async function countDrawCalls(page: Page) {
  await page.addInitScript(() => {
    const counts = new WeakMap<object, number>();
    const names = [
      "drawArrays",
      "drawElements",
      "drawArraysInstanced",
      "drawElementsInstanced",
    ] as const;
    const prototype = WebGL2RenderingContext.prototype;
    for (const name of names) {
      const draw: unknown = Reflect.get(prototype, name);
      if (typeof draw !== "function") continue;

      Reflect.set(prototype, name, function (this: WebGL2RenderingContext, ...args: unknown[]) {
        counts.set(this.canvas, (counts.get(this.canvas) ?? 0) + 1);
        Reflect.apply(draw, this, args);
      });
    }
    Object.assign(window, {
      heroDrawCalls: () => {
        const canvas = document.querySelector('[data-testid="hero"] canvas');

        return canvas ? (counts.get(canvas) ?? 0) : 0;
      },
    });
  });
}

async function drawCallsDuring(page: Page, milliseconds: number) {
  const read = () =>
    page.evaluate(
      () => (window as Window & { heroDrawCalls?: () => number }).heroDrawCalls?.() ?? 0,
    );
  const before = await read();
  await page.waitForTimeout(milliseconds);

  return (await read()) - before;
}

async function setTabVisibility(page: Page, state: "visible" | "hidden") {
  await page.evaluate((value) => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, state);
}

async function expectStaticHero(page: Page) {
  await expect(heroCanvas(page)).toHaveCount(0);
  await expect(hero(page)).toHaveAttribute("data-scene", "static");
  await expect(illustration(page)).toHaveCSS("opacity", "1");
}

// The rest of the app still works: the games can be opened. Next.js keeps the page a visitor leaves
// mounted but hidden, so a test that still needs the hero afterwards must do this step last.
async function expectGamesCanBeOpened(page: Page) {
  await page.getByRole("link", { name: "Начать обучение" }).click();
  await expect(page).toHaveURL(/\/ru\/play$/);
}

// A new scene moves from noon to the visitor's hour for 2.6 seconds, and draws until it is there.
const untilItsLightSettles = (page: Page) => page.waitForTimeout(6000);

async function expectStaticHeroAndWorkingGames(page: Page) {
  await expectStaticHero(page);
  await expectGamesCanBeOpened(page);
}

// The test browser draws WebGL on the processor, which is slow. These tests therefore run one at a
// time, in a small window, and get more time.
test.describe.configure({ mode: "default", timeout: 120_000 });
test.use({ viewport: { width: 1024, height: 640 } });

test.describe("hero 3D scene", () => {
  test("waits for a sign of interest, then takes over from the illustration", async ({ page }) => {
    await startOnlyOnInteraction(page);
    await page.goto("/ru");
    await page.waitForTimeout(1500);

    await expect(heroCanvas(page)).toHaveCount(0);
    await expect(illustration(page)).toHaveCSS("opacity", "1");

    await startScene(page);

    await expect(heroCanvas(page)).toHaveCount(1);
    await expect(illustration(page)).toHaveCSS("opacity", "0");
  });

  test("starts by itself once the page has settled", async ({ page }) => {
    await page.goto("/ru");

    await expect(hero(page)).toHaveAttribute("data-scene", "ready", { timeout: 30_000 });
  });

  test("pulses a skeleton while the scene is on its way", async ({ page }) => {
    await startOnlyOnInteraction(page);
    await page.goto("/ru", { waitUntil: "networkidle" });
    await page.route("**/*.js", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });

    await page.mouse.move(200, 200);

    await expect(page.getByTestId("scene-skeleton")).toBeVisible();
    await startScene(page);
    await expect(page.getByTestId("scene-skeleton")).toHaveCount(0);
  });

  test("stays still for visitors who prefer less motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/ru", { waitUntil: "networkidle" });
    await page.mouse.move(200, 200);
    await page.waitForTimeout(1500);

    await expectStaticHero(page);

    // The preference is followed live: lifting it lets the scene start.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await startScene(page);

    await expectGamesCanBeOpened(page);
  });

  test("brings the illustration back when the WebGL context is lost", async ({ page }) => {
    await page.goto("/ru");
    await startScene(page);

    await heroCanvas(page).evaluate((canvas: HTMLCanvasElement) => {
      canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    });

    await expectStaticHeroAndWorkingGames(page);
  });

  test("keeps the illustration when the scene's scripts cannot load", async ({ page }) => {
    await startOnlyOnInteraction(page);
    await page.goto("/ru", { waitUntil: "networkidle" });
    let blocked = 0;
    await page.route("**/*.js", (route) => {
      blocked += 1;

      return route.abort();
    });

    await page.mouse.move(200, 200);
    await page.waitForTimeout(2000);

    expect(blocked).toBeGreaterThan(0);
    await expect(page.getByTestId("scene-skeleton")).toHaveCount(0);
    await expectStaticHeroAndWorkingGames(page);
  });

  test("stops rendering while it is scrolled out of view", async ({ page }) => {
    await countDrawCalls(page);
    await page.goto("/ru");
    await startScene(page);
    expect(await drawCallsDuring(page, 700)).toBeGreaterThan(0);
    await untilItsLightSettles(page);

    await page.evaluate(() => {
      document.body.style.paddingBottom = "3000px";
      window.scrollTo({ top: 2500, behavior: "instant" });
    });
    await page.waitForTimeout(700);
    expect(await drawCallsDuring(page, 700)).toBe(0);

    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    await page.waitForTimeout(300);
    expect(await drawCallsDuring(page, 700)).toBeGreaterThan(0);
  });

  test("stops rendering while the tab is hidden", async ({ page }) => {
    await countDrawCalls(page);
    await page.goto("/ru");
    await startScene(page);
    await untilItsLightSettles(page);

    await setTabVisibility(page, "hidden");
    await page.waitForTimeout(700);
    expect(await drawCallsDuring(page, 700)).toBe(0);

    await setTabVisibility(page, "visible");
    await page.waitForTimeout(300);
    expect(await drawCallsDuring(page, 700)).toBeGreaterThan(0);
  });

  test("turns the islands in place, with the stage and the page standing still", async ({
    page,
  }) => {
    await page.goto("/ru");
    await startScene(page);
    const stage = hero(page).getByRole("img");
    const before = await stage.boundingBox();
    const first = await heroCanvas(page).screenshot();

    // Each island turns 7.5° a second and the parts move on: the picture changes, nothing else.
    await expect
      .poll(async () => (await heroCanvas(page).screenshot()).equals(first), { timeout: 10_000 })
      .toBe(false);
    expect(await stage.boundingBox()).toEqual(before);
  });

  test("follows the layout when the window is resized", async ({ page }) => {
    await page.goto("/ru");
    await startScene(page);
    const scene = hero(page).locator("[data-arrangement]");
    // A stage that is wide shows a wide ring, seen from a little above; a tall one a round ring.
    await expect(scene).toHaveAttribute("data-arrangement", "wide");

    await page.setViewportSize({ width: 600, height: 800 });

    await expect(scene).toHaveAttribute("data-arrangement", "tall");
    // The canvas is the stage, whose box the still and the names are framed in.
    await expect(async () => {
      const box = await hero(page).getByRole("img").boundingBox();
      const canvas = await heroCanvas(page).boundingBox();
      if (!box || !canvas) throw new Error("the hero is not laid out");

      expect(Math.abs(canvas.width - box.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(canvas.height - box.height)).toBeLessThanOrEqual(1);
    }).toPass({ timeout: 15_000 });
    // The same canvas: the arrangement changed in place, and the names of the other one show.
    await expect(heroCanvas(page)).toHaveCount(1);
    await expect(visibleNames(page)).toHaveCount(4);

    await page.setViewportSize({ width: 1024, height: 640 });
    await expect(scene).toHaveAttribute("data-arrangement", "wide");
  });

  test("turns the ring with its names, and stops under a mouse", async ({ page }) => {
    await page.goto("/ru");
    await startScene(page);
    const names = visibleNames(page);
    await expect(names).toContainText([
      "Веб-разработка",
      "AI-инженерия",
      "Бэкенд",
      "Разработка игр",
    ]);
    const places = () =>
      names.evaluateAll((elements) =>
        elements.map((element) => Math.round(element.getBoundingClientRect().left)),
      );

    // Each name travels with its island.
    const before = await places();
    await expect.poll(places, { timeout: 10_000 }).not.toEqual(before);

    // The names move, so the mouse goes where one of them is now and does not wait for it to stand.
    await expect(async () => {
      await names.nth(0).locator("a").hover({ force: true });
      await expect(hero(page)).toHaveAttribute("data-hovered", "web", { timeout: 1000 });
    }).toPass({ timeout: 20_000 });
    await page.waitForTimeout(1500);
    const still = await places();
    await page.waitForTimeout(700);
    // The islands still bob, which can move a name by a pixel; a turning ring moves it by dozens.
    for (const [index, left] of (await places()).entries()) {
      expect(Math.abs(left - still[index])).toBeLessThanOrEqual(2);
    }

    await page.mouse.move(5, 5);
    await expect(hero(page)).not.toHaveAttribute("data-hovered");
    await expect.poll(places, { timeout: 10_000 }).not.toEqual(still);
  });

  test("goes into the game of the island that is chosen", async ({ page }) => {
    await page.goto("/ru");
    await startScene(page);
    await visibleNames(page).nth(3).locator("a").click({ force: true });
    await expect(hero(page)).toHaveAttribute("data-chosen", "game-dev");

    await page.getByTestId("hero-chosen").getByRole("link").click();
    await expect(page.getByTestId("fly-in")).toBeVisible();
    await expect(page).toHaveURL(/\/ru\/game\/game-dev$/, { timeout: 20_000 });
    await expect(page.getByTestId("fly-in")).toHaveCount(0);
  });

  test("can be paused", async ({ page }) => {
    await page.goto("/ru");
    await startScene(page);
    await page.mouse.move(5, 5);
    await page.getByRole("button", { name: "Остановить карусель" }).click();
    await expect(page.getByRole("button", { name: "Запустить карусель" })).toBeVisible();
  });

  test("does not take a touch for a rest of the pointer", async ({ browser }) => {
    const context = await browser.newContext({
      hasTouch: true,
      viewport: { width: 1024, height: 640 },
    });
    const page = await context.newPage();
    await page.goto("/ru");

    await visibleNames(page).nth(0).locator("span").first().tap();
    await expect(hero(page)).not.toHaveAttribute("data-hovered");
    await context.close();
  });

  test("downloads less than 1.5 MB of scripts for the scene", async ({ page }) => {
    await startOnlyOnInteraction(page);
    await page.goto("/ru", { waitUntil: "networkidle" });
    const sizes: Promise<number>[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script") {
        sizes.push(response.body().then((body) => body.length));
      }
    });

    await startScene(page);
    await page.waitForLoadState("networkidle");
    const total = (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0);

    // The lower bound shows that Three.js really was held back until now; the upper one holds the
    // scene, the landmarks' geometry (lib/landmarks/) included.
    expect(total).toBeGreaterThan(500_000);
    expect(total).toBeLessThan(1_500_000);
  });

  test("changes its look when the theme changes, and stays the same canvas", async ({ page }) => {
    await startIn(page, "dark");
    await page.goto("/ru");
    await startScene(page);
    const canvas = heroCanvas(page);
    const handle = await canvas.elementHandle();
    await expect(canvas).toHaveAttribute("data-day", "0.00");

    // The progress from the night (0) to the day (1), once a frame, for a second and a half.
    const watch = () =>
      page.evaluate(
        () =>
          new Promise<number[]>((resolve) => {
            const element = document.querySelector('[data-testid="hero"] canvas');
            const seen: number[] = [];
            const start = performance.now();
            const sample = () => {
              seen.push(parseFloat(element?.getAttribute("data-day") ?? "NaN"));
              if (performance.now() - start < 1500) requestAnimationFrame(sample);
              else resolve(seen);
            };
            sample();
          }),
      );

    await page.getByRole("button", { name: "Ночной режим" }).click();
    const toDay = await watch();
    expect(toDay.some((day) => day > 0.05 && day < 0.95)).toBe(true);
    expect(toDay.at(-1)).toBe(1);
    // Nothing was rebuilt: the canvas is the one that was there.
    expect(await handle.evaluate((element) => element.isConnected)).toBe(true);
    await expect(page.locator('[data-testid="hero"] canvas')).toHaveCount(1);

    await page.getByRole("button", { name: "Ночной режим" }).click();
    expect((await watch()).at(-1)).toBe(0);
    await expect(canvas).toHaveAttribute("data-day", "0.00");
  });

  test("starts in the day when the day is the saved theme, never passing through the night", async ({
    page,
  }) => {
    await startIn(page, "light");
    await page.addInitScript(() => {
      const seen: string[] = [];
      Object.assign(window, { daysSeen: seen });
      new MutationObserver((records) => {
        for (const record of records) {
          const value = (record.target as Element).getAttribute("data-day");
          if (value !== null) seen.push(value);
        }
      }).observe(document, { attributes: true, attributeFilter: ["data-day"], subtree: true });
    });
    await page.goto("/ru");
    await startScene(page);
    await page.waitForTimeout(800);

    await expect(heroCanvas(page)).toHaveAttribute("data-day", "1.00");
    expect(
      await page.evaluate(() => (window as Window & { daysSeen?: string[] }).daysSeen ?? []),
    ).toEqual(expect.arrayContaining(["1.00"]));
    expect(
      (
        await page.evaluate(() => (window as Window & { daysSeen?: string[] }).daysSeen ?? [])
      ).filter((value) => value !== "1.00"),
    ).toEqual([]);
  });

  test("runs without console errors or warnings", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      // React Three Fiber itself still creates the deprecated THREE.Clock, and the graphics driver
      // of the test browser comments on its own speed.
      const known = ["THREE.Clock", "GL Driver Message"].some((part) =>
        message.text().includes(part),
      );
      if (!known && ["error", "warning"].includes(message.type())) problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));

    await page.goto("/ru");
    await startScene(page);
    await page.waitForTimeout(1500);

    expect(problems).toEqual([]);
  });
});
