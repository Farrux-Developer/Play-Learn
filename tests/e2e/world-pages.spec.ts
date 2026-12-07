// The game is the way in: the header, the hero, the hub, the world map and the level pages, with
// and without JavaScript. The flows of playing a level are in world-levels.spec.ts.

import { expect, test } from "@playwright/test";
import { worldsIn } from "@/content/worlds";
import { ru } from "@/tests/e2e/helpers/site";

const web = worldsIn("ru")[0];

test("the header leads to the game and to the reference, and no longer to the tracks or the game", async ({
  page,
}) => {
  await page.goto(ru("/"));
  const header = page.getByRole("navigation", { name: "Основная навигация" });

  await expect(header.getByRole("link", { name: "Учиться" })).toHaveAttribute("href", "/ru/play");
  await expect(header.getByRole("link", { name: "Справочник" })).toHaveAttribute(
    "href",
    "/ru/tracks",
  );
  await expect(header.getByRole("link", { name: "Игра" })).toHaveCount(0);
  await expect(header.getByRole("link", { name: "Треки" })).toHaveCount(0);
});

test("the hero's button starts the game", async ({ page }) => {
  await page.goto(ru("/"));

  await expect(page.getByRole("link", { name: "Начать обучение" })).toHaveAttribute(
    "href",
    "/ru/play",
  );
});

test("the hub opens the Web world, and the others lead to their reference", async ({ page }) => {
  await page.goto(ru("/play"));

  await page.getByRole("link", { name: web.title }).click();
  await expect(page).toHaveURL(/\/ru\/play\/web$/);
  await expect(page.getByRole("heading", { level: 1, name: web.title })).toBeVisible();
  for (const level of web.levels) {
    await expect(page.getByRole("link", { name: new RegExp(level.title) })).toBeVisible();
  }

  await page.goto(ru("/play"));
  await expect(page.getByRole("link", { name: /Code Islands/ })).toHaveAttribute(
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
