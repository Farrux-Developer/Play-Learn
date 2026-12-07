// The blocks panel of the first level: the bridge of tags is built by mouse and by keyboard, every
// move is announced, and the level counts once its second challenge is solved too.

import { expect, type Page, test } from "@playwright/test";
import { worldsIn } from "@/content/worlds";
import type { Challenge } from "@/content/world-schema";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import { ru } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const [skeleton] = worldsIn("ru")[0].levels;
function ofKind<Kind extends Challenge["kind"]>(
  challenge: Challenge,
  kind: Kind,
): Extract<Challenge, { kind: Kind }> {
  if (challenge.kind !== kind) throw new Error("Level 1 changed.");

  return challenge as Extract<Challenge, { kind: Kind }>;
}

const blocks = ofKind(skeleton.challenges[0], "blocks");
const page2 = ofKind(skeleton.challenges[1], "web");
const [accepted] = blocks.accepted;
// How far a block moves right for each level of nesting, as the panel draws it.
const INDENT = 24;

const panel = (page: Page) => page.getByRole("region", { name: "Ход уровня" });
const tray = (page: Page) => panel(page).getByRole("list", { name: "Лоток" });
const bridge = (page: Page) => panel(page).getByRole("list", { name: "Мост" });
const htmlOf = (id: string) => blocks.blocks.find((block) => block.id === id)?.html ?? id;
const announced = (page: Page) => panel(page).locator('[data-blocks-status="true"]');

async function open(page: Page) {
  await page.goto(ru(`/play/web/${skeleton.slug}`));
  await panel(page).getByRole("button", { name: "Сразу к задаче" }).click();
  await expect(tray(page)).toBeVisible();
}

async function finishLevel(page: Page) {
  await expect(panel(page).getByText("Задача решена.")).toBeVisible();
  await panel(page).getByRole("button", { name: "Следующая задача" }).click();
  await panel(page).locator(`[id="${page2.id}-html"]`).fill(page2.solution.html);
  await panel(page).getByRole("button", { name: "Проверить", exact: true }).click();
  await expect(panel(page).getByText("Уровень пройден!")).toBeVisible();
  await expect(page.getByRole("banner").getByText("60 XP")).toBeVisible();
}

test.describe("with the mouse", () => {
  // Both lists stay on screen while the bridge grows: the mouse cannot drop below the window.
  test.use({ viewport: { width: 1280, height: 1400 } });

  test("the bridge is built by dragging blocks", async ({ page }) => {
    await open(page);

    for (const { block, depth } of accepted) {
      const source = tray(page).getByRole("button", { name: htmlOf(block), exact: true });
      const from = await source.boundingBox();
      const zone = await panel(page).locator('[data-blocks-zone="bridge"]').boundingBox();
      const list = await bridge(page).boundingBox();
      if (!from || !zone || !list) throw new Error("The panel is not on screen.");

      // Grab the block 10 px from its left edge, and drop it below the last block, as far right
      // as its nesting.
      await page.mouse.move(from.x + 10, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(from.x + 40, from.y + 20, { steps: 4 });
      await page.mouse.move(list.x + depth * INDENT + 10, zone.y + zone.height - 12, { steps: 6 });
      await page.mouse.up();
    }

    await expect(bridge(page).getByRole("button", { name: /^<h1>/ })).toBeVisible();
    await finishLevel(page);
  });
});

test("the bridge is built with the keyboard alone, and every move is announced", async ({
  page,
}) => {
  await open(page);

  for (const { block, depth } of accepted) {
    await tray(page)
      .getByRole("button", { name: htmlOf(block), exact: true })
      .focus();
    await page.keyboard.press("Space");
    await expect(announced(page)).toContainText(`${htmlOf(block)} поднят`);
    for (let step = 0; step < depth; step++) await page.keyboard.press("ArrowRight");
    if (depth > 0) await expect(announced(page)).toContainText(`вложенность ${String(depth)}`);
    await page.keyboard.press("Space");
    await expect(announced(page)).toContainText(`${htmlOf(block)} положен`);
  }

  await finishLevel(page);
});

test("Escape puts a block back, and a focused block's buttons are a finger's size", async ({
  page,
}) => {
  await open(page);
  for (const id of ["doctype", "html"]) {
    await tray(page)
      .getByRole("button", { name: htmlOf(id), exact: true })
      .click();
  }
  const html = bridge(page).getByRole("button", { name: /^<html>/ });
  await expect(bridge(page).getByRole("button")).toHaveCount(7);

  await html.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowUp");
  await expect(announced(page)).toContainText("место 1 из 2");
  await page.keyboard.press("Escape");
  await expect(announced(page)).toContainText("Отменено: <html> вернулся на место.");
  await expect(bridge(page).getByRole("button").first()).toHaveAccessibleName(/<!DOCTYPE html>/);

  await html.focus();
  for (const name of [
    "Выше",
    "Ниже",
    "Вложить глубже",
    "Вынуть на уровень выше",
    "Убрать в лоток",
  ]) {
    const button = bridge(page).getByRole("button", { name: `${name}: <html>`, exact: true });
    const box = await button.boundingBox();
    expect(box?.height, name).toBeGreaterThanOrEqual(44);
    expect(box?.width, name).toBeGreaterThanOrEqual(44);
  }

  await bridge(page).getByRole("button", { name: "Убрать в лоток: <html>" }).click();
  await expect(announced(page)).toContainText("<html> убран в лоток.");
  await expect(tray(page).getByRole("button", { name: "<html>", exact: true })).toBeVisible();
});

test("focus stays with a block that moves, after Escape and after its own buttons", async ({
  page,
}) => {
  await open(page);
  for (const id of ["doctype", "html", "head"]) {
    await tray(page)
      .getByRole("button", { name: htmlOf(id), exact: true })
      .click();
  }
  const head = bridge(page).getByRole("button", { name: /^<head>/ });

  // Picked up, moved twice, then put back where it was: React re-inserts its element.
  await head.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Escape");
  await expect(announced(page)).toContainText("Отменено: <head>");
  await expect(head).toBeFocused();

  // "Down" moves the block's whole row, the pressed button with it.
  const html = bridge(page).getByRole("button", { name: /^<html>/ });
  await html.focus();
  const down = bridge(page).getByRole("button", { name: "Ниже: <html>", exact: true });
  await down.click();
  await expect(announced(page)).toContainText("<html>: место 3 из 3");
  await expect(down).toBeFocused();
});

for (const theme of ["dark", "light"] as const) {
  test(`the open blocks panel passes the accessibility scan in the ${theme} theme`, async ({
    page,
  }) => {
    await startIn(page, theme);
    await open(page);
    await tray(page)
      .getByRole("button", { name: htmlOf("doctype"), exact: true })
      .click();
    await bridge(page)
      .getByRole("button", { name: /^<!DOCTYPE html>/ })
      .focus();

    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}
