// Server Dispatcher, the Backend island's game: every stage is won in every language by writing
// the code it asks for, no starter is accepted, the traffic runs in a worker that stops a code that
// never ends, and the page downloads neither Three.js nor another island's game.

import { expect, type Page, test } from "@playwright/test";
import type { Locale } from "next-intl";
import { backendStages } from "@/content/games/backend";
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
const stats = (page: Page) => stageRoot(page).getByTestId("room-stats");
const editor = (page: Page) => page.locator("#backend-code");

async function open(page: Page, locale: Locale, stage: number) {
  await page.goto(`/${locale}/game/backend?stage=${String(stage)}`);
  await expect(stageRoot(page)).toHaveAttribute("data-stage", String(stage));
  await expect(stageRoot(page).getByTestId("server-room")).toBeVisible({ timeout: 20_000 });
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

async function runTraffic(page: Page, locale: Locale) {
  await stageRoot(page).getByRole("button", { name: words[locale].Game.backend.run }).click();
}

for (const locale of languages) {
  test(`every stage is won by writing its code, and no starter is (${locale})`, async ({
    page,
  }) => {
    const host = words[locale].Game.host;
    await open(page, locale, 1);
    for (const [index, stage] of backendStages.entries()) {
      const number = index + 1;
      await expect(stageRoot(page)).toHaveAttribute("data-stage", String(number));
      if (stage.timeLimit) {
        await expect(page.getByTestId("game-clock")).toHaveCount(0);
      }
      await expect(editor(page)).toHaveValue(stage.starter);
      await expectRefused(page, locale);
      await editor(page).fill(stage.solution);
      await expectWon(page, locale, number);
      if (number < 3) await page.getByRole("button", { name: host.nextStage }).click();
      else if (number === 3) await page.getByRole("button", { name: host.toBoss }).click();
    }

    await expectIslandDone(page, locale);
  });
}

test("the traffic runs through the code, and the room and its numbers show how it went", async ({
  page,
}) => {
  await open(page, "ru", 1);
  await expect(stats(page)).toHaveText(ru.Game.backend.notRun);
  await runTraffic(page, "ru");
  await expect(stats(page)).toHaveText("Направлено верно: 4 из 12");
  await expect(stageRoot(page).locator('[data-outcome="wrong"]')).toHaveCount(8, {
    timeout: 10_000,
  });

  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText("GET /menu/tea");
  await expect(verdict(page)).toContainText("…и ещё 5 таких запросов");

  // A run of other code no longer describes the room.
  await editor(page).fill(backendStages[0].solution);
  await expect(stats(page)).toHaveText(ru.Game.backend.notRun);
  await runTraffic(page, "ru");
  await expect(stats(page)).toHaveText("Направлено верно: 12 из 12");
});

test("the cache stage measures the time, and the balancer names the server that overflowed", async ({
  page,
}) => {
  await open(page, "ru", 2);
  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText("К базе данных обратились 30 раз на 30 запросов");
  await expect(stats(page)).toContainText("Запросов к базе данных: 30");

  await open(page, "ru", 3);
  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText("Сервер 0 был переполнен");
});

test("an error in the code is explained, and a code that never ends is stopped", async ({
  page,
}) => {
  await open(page, "ru", 1);
  await editor(page).fill("function rout(request) {\n  return 'menu';\n}");
  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText("Объяви функцию route");

  await editor(page).fill("function route(request) {\n  return request.nope.length;\n}");
  await runTraffic(page, "ru");
  await expect(stats(page)).toContainText("Код остановился");

  await editor(page).fill("function route(request) {\n  while (true) {}\n}");
  await runTraffic(page, "ru");
  await expect(stats(page)).toHaveText(ru.Game.backend.tooLong, { timeout: 15_000 });
  await expectRefused(page, "ru");
  await expect(verdict(page)).toContainText(ru.Game.backend.tooLong);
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
  await runTraffic(page, "ru");
  await expect(stats(page)).toContainText("Обслужено");

  const sources = await Promise.all(scripts);
  expect(sources.some((source) => source.includes("WebGLRenderer"))).toBe(false);
  // Coder City, and the AI game's network.
  expect(sources.some((source) => source.includes("city-hud"))).toBe(false);
  expect(sources.some((source) => source.includes("pet-world"))).toBe(false);
});

for (const theme of ["dark", "light"] as const) {
  test(`the boss after a run, with its verdict, passes the accessibility scan (${theme})`, async ({
    page,
  }) => {
    await startIn(page, theme);
    await open(page, "ru", 4);
    await page.getByRole("checkbox", { name: "Без ограничения времени" }).check();
    await runTraffic(page, "ru");
    await expect(stats(page)).toContainText("Не пропущено ограничителем");
    await expectRefused(page, "ru");
    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page reads as the game's syllabus, with the server room's picture", async ({
    page,
  }) => {
    await page.goto("/ru/game/backend");
    await expect(page.getByRole("heading", { level: 1, name: "Диспетчер серверов" })).toBeVisible();
    await expect(page.getByText("Маршрутизация").first()).toBeVisible();
    await expect(page.getByText("DDoS-волна").first()).toBeVisible();
  });
});
