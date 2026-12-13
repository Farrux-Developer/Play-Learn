// The game is the way in: the header, the hero, the hub, the world map and the level pages, with
// and without JavaScript. The flows of playing a level are in world-levels.spec.ts.

import { expect, test } from "@playwright/test";
import { worldsIn } from "@/content/worlds";
import { ru } from "@/tests/e2e/helpers/site";

const web = worldsIn("ru")[0];

test("the header leads to the games and to the reference", async ({ page }) => {
  await page.goto(ru("/"));
  const header = page.getByRole("navigation", { name: "Основная навигация" });

  await expect(header.getByRole("link", { name: "Игры", exact: true })).toHaveAttribute(
    "href",
    "/ru/game",
  );
  await expect(header.getByRole("link", { name: "Справочник", exact: true })).toHaveAttribute(
    "href",
    "/ru/tracks",
  );
  // The worlds are reached from the reference and from each lesson, not from the header.
  await expect(header.getByRole("link", { name: "Учиться", exact: true })).toHaveCount(0);
  await expect(header.getByRole("link", { name: "Игра", exact: true })).toHaveCount(0);
  await expect(header.getByRole("link", { name: "Треки", exact: true })).toHaveCount(0);
});

test("the hero's button starts the games", async ({ page }) => {
  await page.goto(ru("/"));

  // The choice of an island (docs/superpowers/specs/2026-12-11-redesign-design.md, section 3).
  await expect(page.getByRole("link", { name: "Начать обучение" })).toHaveAttribute(
    "href",
    "/ru/game",
  );
});

test("the hub opens the Web world, and the others lead to their reference", async ({ page }) => {
  await page.goto(ru("/play"));

  // Its sections open with the section rule and their folios.
  await expect(page.getByText("Миры", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Игры", { exact: true }).last()).toBeVisible();
  // A world still being built says so with a shape and a word.
  await expect(
    page.getByRole("listitem").filter({ has: page.locator('a[href="/ru/tracks/ai"]') }),
  ).toContainText("Скоро");

  await page.getByRole("link", { name: web.title }).click();
  await expect(page).toHaveURL(/\/ru\/play\/web$/);
  await expect(page.getByRole("heading", { level: 1, name: web.title })).toBeVisible();
  for (const level of web.levels) {
    await expect(page.getByRole("link", { name: new RegExp(level.title) })).toBeVisible();
  }

  await page.goto(ru("/play"));
  await expect(page.getByRole("link", { name: "Выбрать остров" })).toHaveAttribute(
    "href",
    "/ru/game",
  );
  await expect(page.locator('a[href="/ru/tracks/ai"]')).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a level reads as a short lesson, with its way to the reference", async ({ page }) => {
    const level = web.levels[0];
    await page.goto(ru(`/play/web/${level.slug}`));

    await expect(page.getByRole("heading", { level: 1, name: level.title })).toBeVisible();
    await expect(page.getByText(level.goal)).toBeVisible();
    for (const challenge of level.challenges) {
      await expect(page.getByText(challenge.success)).toBeVisible();
    }
    await expect(page.getByRole("heading", { name: /Фонарик/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /справочник/i }).last()).toHaveAttribute(
      "href",
      "/ru/tracks/web/first-page",
    );
  });
});

test("addresses that lead nowhere are the site's 404", async ({ page }) => {
  for (const path of ["/play/nope", "/play/web/nope"]) {
    await page.goto(ru(path));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Такой страницы нет");
  }
});

test("a reference lesson that a level covers leads to the level", async ({ page }) => {
  await page.goto(ru("/tracks/web/first-page"));

  await expect(page.getByRole("link", { name: /Пройти как уровень/ })).toHaveAttribute(
    "href",
    "/ru/play/web/skeleton",
  );
});
