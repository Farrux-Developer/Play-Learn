import { type Locator, type Page, expect } from "@playwright/test";
import type { Challenge } from "@/content/island-schema";
import { islandsIn } from "@/content/islands";

const webIsland = islandsIn("ru").find((island) => island.track === "web");

export const stage = (page: Page) => page.locator('section[aria-labelledby="quest-stage-title"]');

// The lobby's carousel of islands, and the panel about the island in its centre.
export const carousel = (page: Page) => page.getByTestId("island-carousel");
export const info = (page: Page) => page.getByTestId("island-info");

// The HUD's figures by their names: "Этап", "Модули", "Босс", "Очки".
export const hud = (page: Page, name: string) =>
  stage(page)
    .locator("dl > div")
    .filter({ hasText: `${name}:` })
    .locator("dd");

// The dialog of the challenge on screen, found by its title in the course data.
export function challengeOn(page: Page, challenge: Challenge): Locator {
  return page.getByRole("dialog", { name: challenge.title });
}

// The web island's challenge of a stage (from 1), as the course has it.
export function webChallenge(stageNumber: number, index: number): Challenge {
  const challenge = webIsland?.stages[stageNumber - 1]?.[index];
  if (!challenge)
    throw new Error(
      `The web island has no challenge ${String(index)} on stage ${String(stageNumber)}.`,
    );

  return challenge;
}

// Starts the game on the island and stage chosen in the lobby, and waits for the stage to stand.
export async function startGame(page: Page, path = "/ru/game") {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await play(page);
}

// Presses "Play" in the lobby on screen and waits for the stage to stand.
export async function play(page: Page) {
  await page.getByRole("button", { name: "Играть" }).click();
  await expect(stage(page).locator("canvas")).toBeVisible({ timeout: 30_000 });
  // The physics engine has loaded and the stage is in place.
  await expect(page.getByText("Загружаю игру…")).toHaveCount(0, { timeout: 30_000 });
}

// Puts the lines of an order challenge in the right order with the buttons that move them up.
async function solveOrder(dialog: Locator, lines: readonly string[]) {
  const shown = () => dialog.locator("ol li code").allTextContents();
  for (const [target, line] of lines.entries()) {
    let at = (await shown()).indexOf(line);
    while (at > target) {
      await dialog.getByRole("button", { name: `Поднять строку ${String(at + 1)}` }).click();
      at -= 1;
    }
  }
  expect(await shown()).toEqual(lines);
}

// Solves the challenge in the dialog, or answers it wrong on purpose.
export async function answer(dialog: Locator, challenge: Challenge, isRight = true) {
  switch (challenge.kind) {
    case "order":
      if (isRight) await solveOrder(dialog, challenge.lines);
      break;
    case "scheme": {
      const parts = challenge.slots.map((slot) => slot.part);
      // Wrong: the extra part takes the first place.
      for (const part of isRight ? parts : [challenge.extras[0] ?? "", ...parts.slice(1)]) {
        await dialog.getByRole("button", { name: part, exact: true }).click();
      }
      break;
    }
    case "debug": {
      const line = isRight ? challenge.bug : (challenge.bug + 1) % challenge.code.length;
      await dialog
        .getByRole("group", { name: "Какая строка с ошибкой?" })
        .getByRole("radio")
        .nth(line)
        .check();
      // The fixes are shuffled on screen: the right one is found by its code.
      await dialog
        .getByRole("group", { name: "Как её исправить?" })
        .getByRole("radio", { name: (challenge.fixes[challenge.fix] ?? "").trim(), exact: true })
        .check();
      break;
    }
  }
  await dialog.getByRole("button", { name: "Проверить" }).click();
}
