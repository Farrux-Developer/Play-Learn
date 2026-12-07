import { type Page, expect, test } from "@playwright/test";
import { emptyProgress } from "@/lib/progress/data";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import { brightnessOf, meanColorAt } from "@/tests/e2e/helpers/color";
import {
  answer,
  carousel,
  challengeOn,
  hud,
  info,
  play,
  stage,
  startGame,
  webChallenge,
} from "@/tests/e2e/helpers/islands";
import { startIn } from "@/tests/e2e/helpers/theme";

// Saved progress with these stages of the game won.
async function saveWins(page: Page, won: string[]) {
  const saved = {
    state: {
      ...emptyProgress(),
      completedGameLevels: Object.fromEntries(won.map((id) => [id, "2026-12-05T10:00:00.000Z"])),
      activeDays: ["2026-12-05"],
      ownerId: null,
    },
    version: 1,
  };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, JSON.stringify(saved));
}

// Walks forward to the first module of stage 1, which is straight ahead of the start.
async function reachFirstModule(page: Page) {
  const first = challengeOn(page, webChallenge(1, 0));
  await page.keyboard.down("KeyW");
  await expect(first).toBeVisible({ timeout: 45_000 });
  await page.keyboard.up("KeyW");

  return first;
}

test("the lobby waits to download Three.js, and only pressing play brings the physics engine", async ({
  page,
}) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.push(response.text().catch(() => ""));
    }
  });
  const downloaded = async (marker: string) =>
    (await Promise.all(scripts)).some((source) => source.includes(marker));

  await page.goto("/ru/game");
  await page.waitForLoadState("networkidle");

  // The carousel's scene follows the site's rule: not while the page loads.
  expect(await downloaded("WebGLRenderer")).toBe(false);
  expect(await downloaded("rapier")).toBe(false);

  // Once the visitor shows interest, the carousel's islands come alive, without the physics.
  await page.mouse.move(20, 20);
  await expect(carousel(page)).toHaveAttribute("data-scene", "ready", { timeout: 20_000 });
  expect(await downloaded("WebGLRenderer")).toBe(true);
  expect(await downloaded("rapier")).toBe(false);

  await play(page);
  expect(await downloaded("rapier")).toBe(true);
});

test("the game's scene starts loading when the pointer reaches the play button", async ({
  page,
}) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.push(response.text().catch(() => ""));
    }
  });
  const hasGame = async () =>
    (await Promise.all(scripts)).some((source) => source.includes("rapier"));
  await page.goto("/ru/game");
  const play = page.getByRole("button", { name: "Играть" });
  // The button waits for the saved progress and settings, and a disabled button gets no hover.
  await expect(play).toBeEnabled();
  expect(await hasGame()).toBe(false);

  await play.hover();
  await expect.poll(hasGame, { timeout: 15_000 }).toBe(true);
});

test("the game starts on the web island with its HUD, and Escape pauses and resumes it", async ({
  page,
}) => {
  await page.goto("/ru/game");
  await expect(carousel(page)).toHaveAttribute("data-centre", "web");
  await expect(info(page).getByRole("heading", { name: "Остров Веба" })).toBeVisible();
  await expect(info(page).getByText("Рекомендуем")).toBeVisible();
  await expect(info(page).getByText("0 из 3 этапов")).toBeVisible();

  await play(page);
  await expect(hud(page, "Этап")).toHaveText("1 из 3");
  await expect(hud(page, "Модули")).toHaveText("0 из 2");
  await expect(hud(page, "Очки")).toHaveText("0");
  await expect(stage(page).locator("canvas")).toHaveAttribute("data-island", "web");

  await page.keyboard.press("Escape");
  const pause = page.getByRole("dialog", { name: "Пауза" });
  await expect(pause).toBeVisible();
  // Focus is inside the dialog, so the keyboard can leave the pause.
  await expect(pause.getByRole("button", { name: "Продолжить" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(pause).toHaveCount(0);

  await stage(page).getByRole("button", { name: "Пауза" }).click();
  await pause.getByRole("button", { name: "Выйти в меню" }).click();
  await expect(page.getByRole("button", { name: "Играть" })).toBeFocused();
});

test("a module opens its challenge over the game; a wrong answer keeps it open to retry", async ({
  page,
}) => {
  await startGame(page);
  const dialog = await reachFirstModule(page);
  const challenge = webChallenge(1, 0);
  await expect(dialog.getByText("Модуль знаний")).toBeVisible();
  expect(await findAccessibilityProblems(page)).toEqual([]);

  // As shuffled, the lines are never in order: checking them at once is wrong.
  await answer(dialog, challenge, false);
  await expect(dialog.getByText(/Пока не так\. На своих местах \d+ из 9 строк\./)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Попробовать ещё" })).toBeFocused();
  await page.keyboard.press("Enter");

  await answer(dialog, challenge);
  await expect(dialog.getByText("Верно! +50 очков.")).toBeVisible();
  await dialog.getByRole("button", { name: "Дальше" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(hud(page, "Модули")).toHaveText("1 из 2");
  await expect(hud(page, "Очки")).toHaveText("50");
});

test("leaving a challenge puts the module back", async ({ page }) => {
  await startGame(page);
  const dialog = await reachFirstModule(page);
  await dialog.getByRole("button", { name: "Вернуться к игре" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(hud(page, "Модули")).toHaveText("0 из 2");
});

test("stage 1 plays from start to finish, and its win counts 40 XP once", async ({ page }) => {
  test.slow();
  await startGame(page);

  // Forward to the first module: an order challenge.
  const first = await reachFirstModule(page);
  await answer(first, webChallenge(1, 0));
  await first.getByRole("button", { name: "Дальше" }).click();

  // Forward over the gap to the second platform, jumping at its edge.
  await page.keyboard.down("KeyW");
  await page.waitForTimeout(250);
  await page.keyboard.press("Space");
  await page.waitForTimeout(1250);
  await page.keyboard.up("KeyW");

  // Right, up onto the third platform: its module asks a scheme challenge.
  const second = challengeOn(page, webChallenge(1, 1));
  await page.keyboard.down("KeyD");
  await page.waitForTimeout(400);
  await page.keyboard.press("Space");
  await expect(second).toBeVisible({ timeout: 10_000 });
  await page.keyboard.up("KeyD");
  await answer(second, webChallenge(1, 1));
  await second.getByRole("button", { name: "Дальше" }).click();
  await expect(hud(page, "Модули")).toHaveText("2 из 2");
  await expect(stage(page).getByText("Путь свободен. Портал открыт — идите в него!")).toBeVisible();

  // Forward, up onto the last platform and into the portal.
  await page.keyboard.down("KeyW");
  await page.waitForTimeout(300);
  await page.keyboard.press("Space");
  const won = page.getByRole("dialog", { name: "Этап 1 пройден!" });
  await expect(won).toBeVisible({ timeout: 10_000 });
  await page.keyboard.up("KeyW");

  await expect(won.getByText(/Вы получили \+40 XP/)).toBeVisible();
  await expect(won.getByText(/Новый значок — Первый шаг/)).toBeVisible();
  await expect(page.getByRole("banner").getByText("40 XP")).toBeVisible();
  await expect(won.getByRole("button", { name: "Следующий этап" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(hud(page, "Этап")).toHaveText("2 из 3");
});

test("a stage won earlier shows in the header's XP, and play starts the next stage", async ({
  page,
}) => {
  await saveWins(page, ["quest-web-1"]);
  await page.goto("/ru/game");

  await expect(page.getByRole("banner").getByText("40 XP")).toBeVisible();
  await expect(info(page).getByText("1 из 3 этапов")).toBeVisible();
  await expect(info(page).getByText("40 из 120 XP")).toBeVisible();
  await expect(page.getByText("Начнётся этап 2")).toBeVisible();
  await expect(page.getByText(/Первый шаг: пройден любой этап \(получен\)/)).toBeVisible();

  await play(page);
  await expect(hud(page, "Этап")).toHaveText("2 из 3");
});

test("an island whose stages are all won wears a crown, and play asks which stage", async ({
  page,
}) => {
  await saveWins(page, ["quest-web-1", "quest-web-2", "quest-web-3"]);
  await page.goto("/ru/game");

  // The next island is recommended now; the beaten one is a step back.
  await expect(carousel(page)).toHaveAttribute("data-centre", "ai");
  await expect(info(page).getByText("Рекомендуем")).toBeVisible();
  await page.getByRole("button", { name: "Предыдущий остров" }).click();
  await expect(carousel(page)).toHaveAttribute("data-centre", "web");
  await expect(info(page).getByText("Босс побеждён")).toBeVisible();
  await expect(info(page).getByText("Рекомендуем")).toHaveCount(0);
  await expect(page.getByText(/Все этапы пройдены/)).toBeVisible();

  await page.getByRole("button", { name: "Играть" }).click();
  const picker = page.getByRole("dialog", { name: "Какой этап сыграть?" });
  await expect(picker).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(picker).toHaveCount(0);

  await page.getByRole("button", { name: "Играть" }).click();
  await picker.getByRole("button", { name: /Этап 2/ }).click();
  await expect(stage(page).locator("canvas")).toBeVisible({ timeout: 30_000 });
  await expect(hud(page, "Этап")).toHaveText("2 из 3");
  await expect(stage(page).locator("canvas")).toHaveAttribute("data-island", "web");
});

test("beating an island's boss earns its badge and unlocks its paint, which the robot keeps", async ({
  page,
}) => {
  await saveWins(page, ["quest-web-1", "quest-web-2", "quest-web-3"]);
  await page.goto("/ru/game");

  await expect(page.getByText(/Мастер Веба: .* \(получен\)/)).toBeVisible();
  const sky = page.getByRole("radio", { name: /Небесная/ });
  await expect(sky).toBeEnabled();
  await expect(page.getByRole("radio", { name: /Кристальная/ })).toBeDisabled();
  await sky.check();

  await page.reload();
  await expect(page.getByRole("radio", { name: /Небесная/ })).toBeChecked();
});

test("effects are off for a visitor who prefers less motion, and the choice is kept", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ru/game");
  const effects = page.getByRole("checkbox", { name: /Эффекты/ });
  await expect(effects).not.toBeChecked();

  await effects.check();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: /Эффекты/ })).toBeChecked();
});

test("the game changes its sky when the theme changes, and the run goes on", async ({ page }) => {
  await startGame(page);
  const canvas = stage(page).locator("canvas");
  const handle = await canvas.elementHandle();
  await expect(canvas).toHaveAttribute("data-day", "0.00");
  const figures = async () => [
    await hud(page, "Этап").textContent(),
    await hud(page, "Модули").textContent(),
    await hud(page, "Очки").textContent(),
  ];
  const before = await figures();

  // The progress from the night (0) to the day (1), once a frame, for a second and a half.
  const watch = () =>
    page.evaluate(
      () =>
        new Promise<number[]>((resolve) => {
          const element = document.querySelector(
            'section[aria-labelledby="quest-stage-title"] canvas',
          );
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

  // Nothing was rebuilt: the canvas is the one that was there, and the run has not restarted.
  expect(await handle.evaluate((element) => element.isConnected)).toBe(true);
  await expect(stage(page).locator("canvas")).toHaveCount(1);
  expect(await figures()).toEqual(before);

  await page.getByRole("button", { name: "Ночной режим" }).click();
  expect((await watch()).at(-1)).toBe(0);
  await expect(canvas).toHaveAttribute("data-day", "0.00");
});

// The brightness of a part of the stage, from its fractions of the canvas, as drawn.
async function stageBrightness(
  page: Page,
  part: { x: number; y: number; width: number; height: number },
) {
  const box = await stage(page).locator("canvas").boundingBox();
  if (!box) throw new Error("The game's canvas has no box.");

  return brightnessOf(
    await meanColorAt(page, {
      x: box.x + box.width * part.x,
      y: box.y + box.height * part.y,
      width: box.width * part.width,
      height: box.height * part.height,
    }),
  );
}

// Where the start island's grass lies beside the robot, well inside its edges, and a corner of
// the sky.
const besideRobot = { x: 0.56, y: 0.84, width: 0.08, height: 0.06 };
const skyCorner = { x: 0.03, y: 0.05, width: 0.12, height: 0.12 };

for (const theme of ["dark", "light"] as const) {
  test(`the islands can be told from the sky in the ${theme} theme`, async ({ page }) => {
    await startIn(page, theme);
    await startGame(page);
    await expect(stage(page).locator("canvas")).toHaveAttribute(
      "data-day",
      theme === "light" ? "1.00" : "0.00",
    );
    // A few frames of the sky and the light are on screen.
    await page.waitForTimeout(500);

    const grass = await stageBrightness(page, besideRobot);
    const sky = await stageBrightness(page, skyCorner);

    // By night the sky is dark and the grass well lighter; by day the sky is bright and the grass
    // must not vanish into black against it.
    if (theme === "light") {
      expect(sky).toBeGreaterThan(150);
      expect(grass).toBeGreaterThan(70);
    } else {
      expect(sky).toBeLessThan(40);
      expect(grass).toBeGreaterThan(sky + 40);
    }
  });
}

test.describe("on a phone", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 412, height: 839 } });

  test("the game shows a joystick and a jump button", async ({ page }) => {
    await startGame(page);

    await expect(stage(page).getByRole("img", { name: /Джойстик/ })).toBeVisible();
    await expect(stage(page).getByRole("button", { name: "Прыжок" })).toBeVisible();
  });
});
