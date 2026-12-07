// World Builder, the Web island's game: every stage is won in every language by doing what it
// asks, a starter is never accepted, the last hint costs its stage 20 XP and nothing else, and the
// comparison with the sketch gives the same answer at every pixel density and in both themes.

import { expect, type Page, test } from "@playwright/test";
import type { Locale } from "next-intl";
import { webStages } from "@/content/games/web";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";
import { saveGameProgress } from "@/tests/e2e/helpers/progress";
import { languages } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const words = { uz, ru, en };
const [blocksStage, flexStage, placeStage, bossStage] = webStages;

// A message with its one placeholder filled, in either way of writing it (Uzbek has no ICU).
const fill = (message: string, value: number) =>
  message.replace(/\{\w+(, number)?\}/, String(value));

const verdict = (page: Page) => page.getByTestId("game-verdict");
const stageRoot = (page: Page) => page.getByTestId("game-stage");

async function open(page: Page, locale: Locale, stage: number) {
  await page.goto(`/${locale}/game/web?stage=${String(stage)}`);
  await expect(stageRoot(page)).toHaveAttribute("data-stage", String(stage));
  await expect(page.getByTestId("web-world")).toBeVisible({ timeout: 20_000 });
}

async function check(page: Page, locale: Locale) {
  await page.getByRole("button", { name: words[locale].Game.host.check, exact: true }).click();
}

async function expectRefused(page: Page, locale: Locale) {
  await check(page, locale);
  await expect(verdict(page)).toContainText(words[locale].Game.host.notYet);
}

async function expectWon(page: Page, locale: Locale, xp = 40) {
  await check(page, locale);
  await expect(verdict(page)).toContainText(fill(words[locale].Game.host.xpWon, xp));
}

// Stage 1: the bridge and the lever are built from the tray with the keyboard alone.
async function buildBridge(page: Page, locale: Locale) {
  const blocks = words[locale].Blocks;
  const tray = stageRoot(page).getByRole("list", { name: blocks.tray });
  for (const { block, depth } of blocksStage.solution) {
    const html = blocksStage.blocks.find((item) => item.id === block)?.html ?? block;
    await tray.getByRole("button", { name: html, exact: true }).first().focus();
    await page.keyboard.press("Space");
    for (let step = 0; step < depth; step++) await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");
  }
  await expect(stageRoot(page).getByRole("list", { name: blocks.zone.page })).toBeVisible();
}

async function writeCss(page: Page, css: string) {
  await page.locator("#web-css").fill(css);
}

async function writePage(page: Page, source: { html: string; css: string }) {
  await page.locator("#web-html").fill(source.html);
  await page.locator("#web-css").fill(source.css);
}

for (const locale of languages) {
  test(`every stage is won by doing what it asks, and no starter is (${locale})`, async ({
    page,
  }) => {
    await open(page, locale, 1);
    await expectRefused(page, locale);
    await buildBridge(page, locale);
    await expectWon(page, locale);

    await page.getByRole("button", { name: words[locale].Game.host.nextStage }).click();
    await expect(stageRoot(page)).toHaveAttribute("data-stage", "2");
    await expectRefused(page, locale);
    await writeCss(page, flexStage.solution);
    await expectWon(page, locale);

    await page.getByRole("button", { name: words[locale].Game.host.nextStage }).click();
    await expect(stageRoot(page)).toHaveAttribute("data-stage", "3");
    await expectRefused(page, locale);
    await writeCss(page, placeStage.solution);
    await expectWon(page, locale);

    await page.getByRole("button", { name: words[locale].Game.host.toBoss }).click();
    await expect(stageRoot(page)).toHaveAttribute("data-stage", "4");
    await expect(page.getByTestId("game-clock")).toBeVisible();
    await expectRefused(page, locale);
    await writePage(page, bossStage.solution);
    await expectWon(page, locale);

    await expect(page.getByRole("banner").getByText("160 XP")).toBeVisible();
  });
}

test("each move on the bridge is announced, in the game as in the worlds", async ({ page }) => {
  await open(page, "ru", 1);
  const tray = stageRoot(page).getByRole("list", { name: "Лоток" });
  await tray.getByRole("button", { name: '<div class="bridge">', exact: true }).focus();
  await page.keyboard.press("Space");
  await expect(stageRoot(page).locator('[data-blocks-status="true"]')).toContainText(
    '<div class="bridge"> поднят',
  );
  await page.keyboard.press("Space");
  await expect(stageRoot(page).locator('[data-blocks-status="true"]')).toContainText(
    '<div class="bridge"> положен',
  );
});

test("the last hint asks first, then costs this stage 20 XP and no XP earned elsewhere", async ({
  page,
}) => {
  // Stage 1 was won before, without hints: its 40 XP must stay whole.
  await saveGameProgress(page, ["quest-web-1"]);
  await open(page, "ru", 2);
  await expect(page.getByRole("banner").getByText("40 XP")).toBeVisible();
  await expect(page.getByTestId("game-reward")).toHaveText("Награда: 40 XP");

  await page.getByRole("button", { name: "Подсказка 1 из 3" }).click();
  await page.getByRole("button", { name: "Подсказка 2 из 3" }).click();
  await page.getByRole("button", { name: "Последняя подсказка: −20 XP" }).click();
  const dialog = page.getByRole("dialog", { name: "Открыть последнюю подсказку?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Ещё подумаю" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId("game-reward")).toHaveText("Награда: 40 XP");

  await page.getByRole("button", { name: "Последняя подсказка: −20 XP" }).click();
  await dialog.getByRole("button", { name: "Открыть за 20 XP" }).click();
  await expect(page.getByTestId("game-reward")).toHaveText("Награда: 20 XP");
  // The hint is paid for, and the header's XP is still the 40 of stage 1.
  await expect(page.getByRole("banner").getByText("40 XP")).toBeVisible();

  await writeCss(page, flexStage.solution);
  await expectWon(page, "ru", 20);
  await expect(page.getByRole("banner").getByText("60 XP")).toBeVisible();
});

test("a learner who needs no clock can switch it off on the boss", async ({ page }) => {
  await open(page, "ru", 4);
  await expect(page.getByTestId("game-clock")).toBeVisible();
  await page.getByRole("checkbox", { name: "Без ограничения времени" }).check();
  await expect(page.getByTestId("game-clock")).toBeHidden();
  await writePage(page, bossStage.solution);
  await expectWon(page, "ru");
});

// The world holds no text, and the comparison allows 3 px and 8 steps of colour: the same answer
// must come at every density a screen has, at every width, and in both themes.
const screens = [
  { width: 375, height: 800, deviceScaleFactor: 3 },
  { width: 768, height: 1000, deviceScaleFactor: 1.5 },
  { width: 1440, height: 1000, deviceScaleFactor: 1 },
  { width: 1280, height: 900, deviceScaleFactor: 2 },
];

for (const theme of ["dark", "light"] as const) {
  for (const screen of screens) {
    test.describe(`at ${String(screen.width)} px, ×${String(screen.deviceScaleFactor)}, ${theme}`, () => {
      test.use({
        viewport: { width: screen.width, height: screen.height },
        deviceScaleFactor: screen.deviceScaleFactor,
      });

      test("the solutions match the sketch and the starters do not", async ({ page }) => {
        await startIn(page, theme);
        await open(page, "ru", 3);
        await expectRefused(page, "ru");
        await writeCss(page, placeStage.solution);
        await expectWon(page, "ru");

        await open(page, "ru", 4);
        await expectRefused(page, "ru");
        await writePage(page, bossStage.solution);
        await expectWon(page, "ru");
      });
    });
  }
}
