import { type Page, expect, test } from "@playwright/test";
import { emptyProgress } from "@/lib/progress/data";
import { trackLessons } from "@/lib/tracks";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import { brightnessOf, meanColorAt } from "@/tests/e2e/helpers/color";
import { tracks } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const web = tracks.find((track) => track.slug === "web");
// A newcomer's game asks the questions of the track's first lesson.
const warmUp = web ? trackLessons(web).at(0) : undefined;

const plain = (text: string) => text.replaceAll("`", "").replace(/\s+/g, " ").trim();
const stage = (page: Page) => page.locator('section[aria-labelledby="quest-stage-title"]');
const questionDialog = (page: Page) => page.getByRole("dialog", { name: /Вопрос из урока/ });
// The HUD's figures, in order: the level, the fragments kept, the score.
const hud = (page: Page, figure: "level" | "fragments" | "score") =>
  stage(page)
    .locator("dl > div")
    .nth(["level", "fragments", "score"].indexOf(figure))
    .locator("dd");

async function startGame(page: Page) {
  await page.goto("/ru/game");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Играть" }).click();
  await expect(stage(page).locator("canvas")).toBeVisible({ timeout: 30_000 });
  // The physics engine has loaded and the level is in place.
  await expect(page.getByText("Загружаю игру…")).toHaveCount(0, { timeout: 30_000 });
}

// Walks forward until the first fragment of level 1, which is straight ahead, asks its question.
async function reachFirstFragment(page: Page) {
  await page.keyboard.down("KeyW");
  await expect(questionDialog(page)).toBeVisible({ timeout: 45_000 });
  await page.keyboard.up("KeyW");
}

// The right answer to the question on screen, as the text of its button.
async function rightAnswer(page: Page): Promise<string> {
  if (!warmUp) throw new Error("The web track should have a first lesson.");
  const shown = (await questionDialog(page).getByRole("button").allTextContents()).map(plain);
  const question = warmUp.quiz.find((candidate) =>
    candidate.options.every((option) => shown.includes(plain(option))),
  );
  if (!question) throw new Error(`No quiz question of ${warmUp.id} has the options on screen.`);

  return plain(question.options[question.correct] ?? "");
}

test("the lobby downloads neither Three.js nor the physics engine; pressing play does", async ({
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

  expect(await downloaded("WebGLRenderer")).toBe(false);
  expect(await downloaded("rapier")).toBe(false);

  await page.getByRole("button", { name: "Играть" }).click();
  await expect(page.getByText("Загружаю игру…")).toHaveCount(0, { timeout: 30_000 });
  await expect(stage(page).locator("canvas")).toBeVisible();

  expect(await downloaded("WebGLRenderer")).toBe(true);
  expect(await downloaded("rapier")).toBe(true);
});

test("a newcomer is told whose questions the game asks, and starts on level 1", async ({
  page,
}) => {
  if (!warmUp) throw new Error("The web track should have a first lesson.");
  await page.goto("/ru/game");

  await expect(page.getByText("игра задаст вопросы первого урока")).toBeVisible();
  await expect(page.getByRole("link", { name: `Открыть урок «${warmUp.title}»` })).toBeVisible();
  await expect(page.getByRole("radio", { name: /Уровень 1/ })).toBeChecked();
  await expect(page.getByRole("radio", { name: /Уровень 2/ })).toBeDisabled();
  await expect(page.getByRole("radio", { name: /Уровень 3/ })).toBeDisabled();
});

test("the game starts with its HUD, and Escape pauses and resumes it", async ({ page }) => {
  await startGame(page);

  await expect(hud(page, "level")).toHaveText("1 из 3");
  await expect(hud(page, "fragments")).toHaveText("0 из 3");
  await expect(hud(page, "score")).toHaveText("0");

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

test("a fragment asks a question over the game, and a right answer keeps it", async ({ page }) => {
  await startGame(page);
  await reachFirstFragment(page);

  const dialog = questionDialog(page);
  await expect(dialog.getByRole("timer")).toContainText("Осталось");
  expect(await findAccessibilityProblems(page)).toEqual([]);

  await dialog.getByRole("button", { name: await rightAnswer(page), exact: true }).click();
  await expect(dialog.getByText(/Верно! \+\d+ очков/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Продолжить игру" })).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(hud(page, "fragments")).toHaveText("1 из 3");
  expect(Number(await hud(page, "score").textContent())).toBeGreaterThan(100);
});

test("a wrong answer shows the explanation and puts the fragment back", async ({ page }) => {
  await startGame(page);
  await reachFirstFragment(page);

  const dialog = questionDialog(page);
  const right = await rightAnswer(page);
  const wrong = (await dialog.getByRole("button").allTextContents())
    .map(plain)
    .find((text) => text !== right);
  await dialog.getByRole("button", { name: wrong, exact: true }).click();

  await expect(dialog.getByText(/Неверно\./)).toBeVisible();
  await expect(dialog.getByText("Верный ответ:")).toBeVisible();
  await dialog.getByRole("button", { name: "Продолжить игру" }).click();
  await expect(hud(page, "fragments")).toHaveText("0 из 3");
});

test("a level won earlier shows in the header's XP and opens the next level", async ({ page }) => {
  const saved = {
    state: {
      ...emptyProgress(),
      completedGameLevels: { "quest-web-1": "2026-12-05T10:00:00.000Z" },
      activeDays: ["2026-12-05"],
      ownerId: null,
    },
    version: 1,
  };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, JSON.stringify(saved));
  await page.goto("/ru/game");

  await expect(page.getByRole("banner").getByText("40 XP")).toBeVisible();
  await expect(page.getByRole("radio", { name: /Уровень 2/ })).toBeChecked();
  await expect(page.getByRole("radio", { name: /Уровень 3/ })).toBeDisabled();
});

test("the game changes its sky when the theme changes, and the run goes on", async ({ page }) => {
  await startGame(page);
  const canvas = stage(page).locator("canvas");
  const handle = await canvas.elementHandle();
  await expect(canvas).toHaveAttribute("data-day", "0.00");
  const figures = async () => [
    await hud(page, "level").textContent(),
    await hud(page, "fragments").textContent(),
    await hud(page, "score").textContent(),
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

// Where the start platform lies in front of the character, well inside its edges, and a corner
// of the sky.
const underFoot = { x: 0.46, y: 0.82, width: 0.08, height: 0.07 };
const skyCorner = { x: 0.03, y: 0.05, width: 0.12, height: 0.12 };

for (const theme of ["dark", "light"] as const) {
  test(`the course can be told from the sky in the ${theme} theme`, async ({ page }) => {
    await startIn(page, theme);
    await startGame(page);
    await expect(stage(page).locator("canvas")).toHaveAttribute(
      "data-day",
      theme === "light" ? "1.00" : "0.00",
    );
    // A few frames of the sky and the light are on screen.
    await page.waitForTimeout(500);

    const platform = await stageBrightness(page, underFoot);
    const sky = await stageBrightness(page, skyCorner);

    // By day the sky is bright and the platform must not vanish into black against it; by night the
    // sky is dark and the platform is still a shade lighter than it.
    if (theme === "light") {
      expect(sky).toBeGreaterThan(150);
      expect(platform).toBeGreaterThan(70);
    } else {
      expect(sky).toBeLessThan(40);
      expect(platform).toBeGreaterThan(sky);
    }
  });
}

test.describe("on a phone", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 412, height: 839 } });

  test("the game shows buttons to walk and jump", async ({ page }) => {
    await startGame(page);

    for (const name of ["Вперёд", "Назад", "Влево", "Вправо", "Прыжок"]) {
      await expect(stage(page).getByRole("button", { name })).toBeVisible();
    }
  });
});
