// Physics Lab, the Game Dev island's game: every stage is won in every language, the sliders by
// moving them and the code by writing it; no starter is accepted; code runs in a worker that stops
// a code that never ends; Three.js waits for the scene's start rule, and the game is won the same
// without the scene.

import { expect, type Page, test } from "@playwright/test";
import type { Locale } from "next-intl";
import { KNOB_VALUES, type Knob, physicsStages } from "@/content/games/game-dev";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import { languages } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const words = { uz, ru, en };

// A message with its one placeholder filled, in either way of writing it (Uzbek has no ICU).
const fill = (message: string, value: number) =>
  message.replace(/\{\w+(, number)?\}/, String(value));

const verdict = (page: Page) => page.getByTestId("game-verdict");
const stageRoot = (page: Page) => page.getByTestId("game-stage");
const lab = (page: Page) => stageRoot(page).getByTestId("lab");
const stats = (page: Page) => stageRoot(page).getByTestId("lab-stats");
const editor = (page: Page) => page.locator("#physics-code");

async function open(page: Page, locale: Locale, stage: number) {
  await page.goto(`/${locale}/game/game-dev?stage=${String(stage)}`);
  await expect(stageRoot(page)).toHaveAttribute("data-stage", String(stage));
  await expect(lab(page)).toBeVisible({ timeout: 20_000 });
}

async function check(page: Page, locale: Locale) {
  await page.getByRole("button", { name: words[locale].Game.host.check, exact: true }).click();
}

async function expectRefused(page: Page, locale: Locale) {
  await check(page, locale);
  await expect(verdict(page)).toContainText(words[locale].Game.host.notYet, { timeout: 10_000 });
}

// What the verdict says on a win: the stage's number, or the boss beaten and the island done.
function wonParts(locale: Locale, stage: number): string[] {
  const host = words[locale].Game.host;

  return stage === 4 ? host.bossBeaten.split("{boss}") : [fill(host.stageWon, stage)];
}

async function expectWon(page: Page, locale: Locale, stage: number) {
  await check(page, locale);
  for (const part of wonParts(locale, stage)) {
    await expect(verdict(page)).toContainText(part, { timeout: 10_000 });
  }
}

// Every stage of the island, the boss too, is marked won in the HUD.
async function expectIslandDone(page: Page, locale: Locale) {
  await expect(
    page.getByTestId("game-hud").getByText(words[locale].Game.host.wonMark, { exact: true }),
  ).toHaveCount(4);
}

// A slider moves by position over the values its knob offers.
async function setKnob(page: Page, knob: Knob, value: number) {
  await page.locator(`#physics-${knob}`).fill(String(KNOB_VALUES[knob].indexOf(value)));
}

async function runRobot(page: Page, locale: Locale) {
  await stageRoot(page).getByRole("button", { name: words[locale].Game.physics.run }).click();
}

for (const locale of languages) {
  test(`every stage is won by tuning or by code, and no starter is (${locale})`, async ({
    page,
  }) => {
    const host = words[locale].Game.host;
    await open(page, locale, 1);
    for (const [index, stage] of physicsStages.entries()) {
      const number = index + 1;
      await expect(stageRoot(page)).toHaveAttribute("data-stage", String(number));
      // The boss's clock is off until asked for.
      await expect(page.getByTestId("game-clock")).toHaveCount(0);
      await expectRefused(page, locale);
      if (stage.kind === "tune") {
        for (const knob of stage.knobs) {
          const value = stage.solution[knob];
          if (value !== undefined) await setKnob(page, knob, value);
        }
      } else {
        await expect(editor(page)).toHaveValue(stage.starter);
        await editor(page).fill(stage.solution);
      }
      await expectWon(page, locale, number);
      if (number < 3) await page.getByRole("button", { name: host.nextStage }).click();
      else if (number === 3) await page.getByRole("button", { name: host.toBoss }).click();
    }

    await expectIslandDone(page, locale);
  });
}

test("the robot runs with the sliders' numbers, and says how the run ended", async ({ page }) => {
  await open(page, "ru", 1);
  await expect(stats(page)).toHaveText(ru.Game.physics.notRun);
  await expect(page.locator("#physics-gravity")).toHaveAttribute(
    "aria-valuetext",
    "Луна, 1,6 м/с²",
  );
  await runRobot(page, "ru");
  await expect(stats(page)).toContainText(ru.Game.physics.outcomes.bonked);
  await expect(lab(page)).toHaveAttribute("data-ending", "fell");

  // A run of other settings no longer describes the lab.
  await setKnob(page, "gravity", 9.8);
  await expect(stats(page)).toHaveText(ru.Game.physics.notRun);
  await runRobot(page, "ru");
  await expect(stats(page)).toContainText("Робот упал за");

  await setKnob(page, "jump", 7);
  await runRobot(page, "ru");
  await expect(stats(page)).toHaveText(ru.Game.physics.outcomes.goal);
  await expect(lab(page)).toHaveAttribute("data-ending", "stopped");
});

test("the frame-rate stage names the rates whose robot lands at another moment", async ({
  page,
}) => {
  await open(page, "ru", 3);
  await runRobot(page, "ru");
  await expect(stats(page)).toContainText("При 30 кадрах в секунду: Робот приземлился на 4,1 с");
  await expect(stats(page)).toContainText(
    `При 60 кадрах в секунду: ${ru.Game.physics.outcomes.goal}`,
  );
  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText("При 120 кадрах в секунду");
  await expect(verdict(page)).not.toContainText("При 60 кадрах в секунду");
});

test("an error in the code is explained, and a code that never ends is stopped", async ({
  page,
}) => {
  await open(page, "ru", 3);
  await editor(page).fill("function mov(body, dt) {}");
  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText("Объяви функцию move");

  await editor(page).fill("function move(body, dt) {\n  body.speed.x += 1;\n}");
  await runRobot(page, "ru");
  await expect(stats(page)).toContainText("Код остановился");

  await editor(page).fill("function move(body, dt) {\n  while (true) {}\n}");
  await runRobot(page, "ru");
  await expect(stats(page)).toHaveText(ru.Game.physics.tooLong, { timeout: 15_000 });
  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText(ru.Game.physics.tooLong);
});

test("Three.js waits for the start rule, and no other island's game comes along", async ({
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

  await page.goto("/ru/game/game-dev");
  await expect(lab(page)).toBeVisible({ timeout: 20_000 });
  await page.waitForLoadState("networkidle");
  expect(await downloaded("WebGLRenderer")).toBe(false);
  await expect(lab(page)).toHaveAttribute("data-scene", "static");

  await page.mouse.move(20, 20);
  await expect(lab(page)).toHaveAttribute("data-scene", "ready", { timeout: 15_000 });
  expect(await downloaded("WebGLRenderer")).toBe(true);
  // Coder City, the AI game's network and the Backend game's room.
  expect(await downloaded("city-hud")).toBe(false);
  expect(await downloaded("pet-world")).toBe(false);
  expect(await downloaded("server-room")).toBe(false);
});

test("under reduced motion the lab stays a picture, and the stage is won the same", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "ru", 2);
  await page.mouse.move(20, 20);
  await setKnob(page, "grip", 0.3);
  await expectWon(page, "ru", 2);
  await expect(lab(page)).toHaveAttribute("data-scene", "static");
  await expect(lab(page)).toHaveAttribute("data-ending", "stopped");
});

for (const theme of ["dark", "light"] as const) {
  test(`the boss after a run, with its verdict, passes the accessibility scan (${theme})`, async ({
    page,
  }) => {
    await startIn(page, theme);
    await open(page, "ru", 4);
    await page.getByRole("checkbox", { name: "Без ограничения времени" }).check();
    await runRobot(page, "ru");
    await expect(stats(page)).not.toHaveText(ru.Game.physics.notRun);
    await expectRefused(page, "ru");
    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page reads as the game's syllabus, with the lab's picture", async ({ page }) => {
    await page.goto("/ru/game/game-dev");
    await expect(page.getByRole("heading", { level: 1, name: "Лаборатория физики" })).toBeVisible();
    await expect(page.getByText("Гравитация").first()).toBeVisible();
    await expect(page.getByText("Сломанный движок").first()).toBeVisible();
  });
});
