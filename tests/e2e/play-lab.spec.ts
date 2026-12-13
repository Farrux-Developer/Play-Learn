import { expect, type Page, test } from "@playwright/test";
import en from "@/messages/en.json" with { type: "json" };
import ru from "@/messages/ru.json" with { type: "json" };

// The 3D games' engine on its test scene (/play/lab): starting, the tutorial, the pause, the
// settings, a restart and the way out. The levels themselves are walked through in a real physics
// world by tests/lib/play/lab.test.ts.

// The test browsers draw the scene without a graphics card, a few frames a second.
test.describe.configure({ timeout: 150_000 });

const shell = ru.Play.shell;
const stage = (page: Page) => page.getByTestId("play-stage");
const playing = { timeout: 60_000 };

async function start(page: Page, level = "Платформы") {
  // The least work for the software renderer of the test browsers.
  await page.addInitScript(() => {
    localStorage.setItem(
      "play-learn:play-settings",
      JSON.stringify({ state: { settings: { quality: "low" } }, version: 1 }),
    );
  });
  await page.goto("/ru/play/lab");
  await page.getByRole("button", { name: `Играть: ${level}` }).click();
  await expect(stage(page)).toHaveAttribute("data-phase", "playing", playing);
}

test("the engine comes with the first reach for a level, not before", async ({ page }) => {
  let hasPhysics = false;
  page.on("response", (response) => {
    if (response.request().resourceType() !== "script") return;
    void response
      .text()
      .then((source) => {
        if (source.includes("createCharacterController")) hasPhysics = true;
      })
      .catch(() => undefined);
  });
  await page.goto("/ru/play/lab", { waitUntil: "networkidle" });
  expect(hasPhysics).toBe(false);

  await page.getByRole("button", { name: "Играть: Платформы" }).hover();
  await expect.poll(() => hasPhysics, { timeout: 30_000 }).toBe(true);
});

test("walking takes the tutorial on, and the pause stops and restarts the level", async ({
  page,
}) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await start(page);
  const hint = page.getByTestId("tutorial");
  await expect(hint).toContainText("Идите");

  await page.keyboard.down("KeyW");
  await expect(hint).toContainText("Осмотритесь", { timeout: 30_000 });
  await page.keyboard.up("KeyW");

  await page.keyboard.press("KeyP");
  const menu = page.getByRole("dialog", { name: shell.paused });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(stage(page)).toHaveAttribute("data-phase", "playing");

  await page.keyboard.press("Escape");
  await menu.getByRole("button", { name: shell.restart }).click();
  await expect(stage(page)).toHaveAttribute("data-phase", "playing", playing);
  await expect(hint).toContainText("Идите");
  // The world of the first run is freed without a word.
  expect(problems).toEqual([]);
});

test("the settings change the running game, the language included, and the hall is one step away", async ({
  page,
}) => {
  await start(page);
  await page.getByRole("button", { name: shell.settings }).click();
  const settings = page.getByRole("dialog", { name: ru.Play.settings.title });
  for (const name of [shell.pause, shell.restart, shell.exit]) {
    await expect(settings.getByRole("button", { name })).toBeVisible();
  }
  await settings.getByRole("radio", { name: "English" }).click();

  // The same run, in English, without a new page.
  await expect(page).toHaveURL(/\/ru\/play\/lab$/);
  const english = page.getByRole("dialog", { name: en.Play.settings.title });
  await english.getByRole("radio", { name: en.Play.settings.layouts.arrows }).check();
  await english.getByRole("button", { name: en.Play.settings.close }).click();
  await expect(page.getByTestId("tutorial")).toContainText("Walk: the arrow keys");

  await page.keyboard.press("KeyP");
  await page.getByRole("button", { name: en.Play.shell.exit }).click();
  await expect(page).toHaveURL(/\/en\/play$/);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  for (const [name, size] of [
    ["upright", { width: 390, height: 844 }],
    ["on its side", { width: 844, height: 390 }],
  ] as const) {
    test(`${name}: the joystick, the jump and the buttons are within reach`, async ({ page }) => {
      await page.setViewportSize(size);
      await start(page);

      await expect(page.getByTestId("joystick")).toBeVisible();
      for (const label of [shell.jump, shell.pause, shell.settings]) {
        const box = await page.getByRole("button", { name: label }).boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(44);
        expect(box?.height).toBeGreaterThanOrEqual(44);
        expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(size.width);
        expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(size.height);
      }
      await expect(page.getByTestId("tutorial")).toContainText("пальцем");
    });
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page says what the levels are", async ({ page }) => {
    await page.goto("/ru/play/lab");

    await expect(page.getByRole("heading", { name: "Платформы" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Ящики" })).toBeVisible();
    // Playwright looks for no text inside a <noscript>, so it is named by its element.
    await expect(page.locator("noscript p")).toHaveText(shell.needsScript);
  });
});
