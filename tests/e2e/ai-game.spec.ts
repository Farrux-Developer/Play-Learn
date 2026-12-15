// Neuro-Pet Trainer, the AI island's game: every stage is won in every language by doing what it
// asks, no starter is accepted, the pet trains for real in a worker, and the page downloads neither
// Three.js nor another island's game.

import { expect, type Page, test } from "@playwright/test";
import type { Locale } from "next-intl";
import { EPOCHS, RATES, aiStages } from "@/content/games/ai";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import { languages } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const words = { uz, ru, en };
const [neuronStage, rateStage, hiddenStage, bossStage] = aiStages;

// A message with its one placeholder filled, in either way of writing it (Uzbek has no ICU).
const fill = (message: string, value: number) =>
  message.replace(/\{\w+(, number)?\}/, String(value));

const verdict = (page: Page) => page.getByTestId("game-verdict");
const stageRoot = (page: Page) => page.getByTestId("game-stage");

async function open(page: Page, locale: Locale, stage: number) {
  await page.goto(`/${locale}/game/ai?stage=${String(stage)}`);
  await expect(stageRoot(page)).toHaveAttribute("data-stage", String(stage));
  await expect(stageRoot(page).getByTestId("pet-world")).toBeVisible({ timeout: 20_000 });
}

async function check(page: Page, locale: Locale) {
  await page.getByRole("button", { name: words[locale].Game.host.check, exact: true }).click();
}

async function expectRefused(page: Page, locale: Locale) {
  await check(page, locale);
  await expect(verdict(page)).toContainText(words[locale].Game.host.notYet);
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

// A slider of the stage, moved to a value: the neuron's weights by value, the rate and the steps
// by their notch.
async function slide(page: Page, label: string, value: number) {
  await stageRoot(page).getByLabel(label, { exact: true }).fill(String(value));
}

async function setHidden(page: Page, locale: Locale, from: number, to: number) {
  const t = words[locale].Game.ai;
  const button = stageRoot(page).getByRole("button", { name: to > from ? t.more : t.fewer });
  for (let step = 0; step < Math.abs(to - from); step++) await button.click();
}

for (const locale of languages) {
  test(`every stage is won by doing what it asks, and no starter is (${locale})`, async ({
    page,
  }) => {
    const t = words[locale].Game.ai;
    await open(page, locale, 1);
    await expectRefused(page, locale);
    await slide(page, t.colour, neuronStage.solution.colour);
    await slide(page, t.bias, neuronStage.solution.bias);
    await expectWon(page, locale, 1);

    await page.getByRole("button", { name: words[locale].Game.host.nextStage }).click();
    await expect(stageRoot(page)).toHaveAttribute("data-stage", "2");
    await expectRefused(page, locale);
    await slide(page, t.rate, RATES.indexOf(rateStage.solution.rate as (typeof RATES)[number]));
    await expectWon(page, locale, 2);

    await page.getByRole("button", { name: words[locale].Game.host.nextStage }).click();
    await expect(stageRoot(page)).toHaveAttribute("data-stage", "3");
    await expectRefused(page, locale);
    await setHidden(page, locale, hiddenStage.starter.hidden, hiddenStage.solution.hidden);
    await expectWon(page, locale, 3);

    await page.getByRole("button", { name: words[locale].Game.host.toBoss }).click();
    await expect(stageRoot(page)).toHaveAttribute("data-stage", "4");
    await expect(page.getByTestId("game-clock")).toHaveCount(0);
    await expectRefused(page, locale);
    await slide(
      page,
      t.epochs,
      EPOCHS.indexOf(bossStage.solution.epochs as (typeof EPOCHS)[number]),
    );
    await expectWon(page, locale, 4);

    await expectIslandDone(page, locale);
  });
}

test("the neuron answers as the sliders move, and says how many fruit it gets wrong", async ({
  page,
}) => {
  await open(page, "ru", 1);
  const stats = stageRoot(page).getByTestId("pet-stats");
  await expect(stats).toHaveText("Примеров оценено верно: 7 из 12");
  await expect(stageRoot(page).locator("[data-wrong]")).toHaveCount(5);
  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText("5 фруктов всё ещё оценены неверно");

  await slide(page, "Вес цвета", neuronStage.solution.colour);
  await slide(page, "Смещение", neuronStage.solution.bias);
  await expect(stats).toHaveText("Примеров оценено верно: 12 из 12");
  await expect(stageRoot(page).locator("[data-wrong]")).toHaveCount(0);
  // The verdict of the old weights no longer holds.
  await expect(verdict(page)).not.toContainText("неверно");
});

test("the pet trains in a worker, draws its loss, and the check says why the loss is too high", async ({
  page,
}) => {
  await open(page, "ru", 2);
  const stats = stageRoot(page).getByTestId("pet-stats");
  await expect(stats).toContainText("Питомец ещё не учился");

  await stageRoot(page).getByRole("button", { name: "Обучить питомца" }).click();
  await expect(stats).toContainText("Ошибка на примерах: 0,75");
  await expect(
    stageRoot(page).getByRole("heading", { name: "Ошибка во время обучения" }),
  ).toBeVisible();

  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText("ошибка ещё падала");

  // The highest rate overshoots: the check says the loss bounced.
  await slide(page, "Скорость обучения", RATES.length - 1);
  await expect(stats).toContainText("Питомец ещё не учился");
  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText("прыгала вверх и вниз");
});

test("the boss: the pet that learned by heart is told so, and fewer neurons beat it too", async ({
  page,
}) => {
  await open(page, "ru", 4);
  await page.getByRole("checkbox", { name: "Без ограничения времени" }).check();
  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText("выучил их наизусть");

  await setHidden(page, "ru", bossStage.starter.hidden, 3);
  await expectWon(page, "ru", 4);
});

test("the game's page downloads no Three.js and no other island's game", async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.push(response.text().catch(() => ""));
    }
  });
  await open(page, "ru", 3);
  await page.mouse.move(20, 20);
  await page.waitForLoadState("networkidle");
  await stageRoot(page).getByRole("button", { name: "Обучить питомца" }).click();
  await expect(stageRoot(page).getByTestId("pet-stats")).toContainText("Ошибка на примерах");

  const sources = await Promise.all(scripts);
  expect(sources.some((source) => source.includes("WebGLRenderer"))).toBe(false);
  // Coder City, the Web island's game.
  expect(sources.some((source) => source.includes("city-hud"))).toBe(false);
});

for (const theme of ["dark", "light"] as const) {
  test(`a trained boss, its chart and its verdict pass the accessibility scan (${theme})`, async ({
    page,
  }) => {
    await startIn(page, theme);
    await open(page, "ru", 4);
    await stageRoot(page).getByRole("button", { name: "Обучить питомца" }).click();
    await expect(stageRoot(page).getByTestId("pet-stats")).toContainText("Новых фруктов");
    await expectRefused(page, "ru");
    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page reads as the game's syllabus, with the pet's picture", async ({ page }) => {
    await page.goto("/ru/game/ai");
    await expect(
      page.getByRole("heading", { level: 1, name: "Тренер нейро-питомца" }),
    ).toBeVisible();
    await expect(page.getByText("Нейрон вручную").first()).toBeVisible();
    await expect(page.getByText("Переобучение").first()).toBeVisible();
  });
});
