import { expect, test } from "@playwright/test";
import { gameLevelId } from "@/lib/game/ids";
import { emptyProgress } from "@/lib/progress/data";
import { GAME_LEVEL_XP, LESSON_XP, PERFECT_QUIZ_BONUS, TASK_XP } from "@/lib/progress/xp";
import { trackLessons } from "@/lib/tracks";
import { passQuiz, solveTasks } from "@/tests/e2e/helpers/lesson";
import {
  expectSaved,
  needSupabase,
  newAddress,
  signIn,
  syncCard,
} from "@/tests/e2e/helpers/supabase";
import { tracks } from "@/tests/e2e/helpers/site";

needSupabase();

const web = tracks.find((track) => track.slug === "web");
const firstPage = web && trackLessons(web).find((lesson) => lesson.slug === "first-page");

test("a new learner registers, picks a track, completes a lesson and keeps the XP", async ({
  page,
  browser,
}) => {
  test.setTimeout(180_000);
  if (!firstPage) throw new Error("The Web track should start with first-page.");
  const email = newAddress();
  const xp = LESSON_XP + firstPage.tasks.length * TASK_XP + PERFECT_QUIZ_BONUS;
  expect(xp).toBe(140);

  // From the home page to the catalog, through the header.
  await page.goto("/ru");
  await page
    .getByRole("navigation", { name: "Основная навигация" })
    .getByRole("link", { name: "Треки" })
    .click();
  await expect(page).toHaveURL(/\/ru\/tracks$/);

  // Registration: the first magic link creates the account.
  await signIn(page, email);

  // The Web track, then its first lesson.
  await page.locator('main a[href="/ru/tracks/web"]').click();
  await expect(page).toHaveURL(/\/ru\/tracks\/web$/);
  await page.locator('main a[href="/ru/tracks/web/first-page"]').click();
  await expect(page).toHaveURL(/\/ru\/tracks\/web\/first-page$/);

  // Every task, then the quiz without a mistake.
  await solveTasks(page, firstPage);
  await passQuiz(page, firstPage);
  await expect(page.getByText(`Урок пройден! +${LESSON_XP} XP`)).toBeVisible();
  await expect(page.getByRole("banner")).toContainText(`${xp} XP`);

  // A returning learner: a fresh load of the catalog syncs without a new sign-in.
  await page.goto("/ru/tracks");
  await page.reload();
  await expectSaved(page, email);
  await expect(page.getByRole("banner")).toContainText(`${xp} XP`);
  // The account holds the same XP, by the database's own count: its view repeats the XP rules.
  await expect(syncCard(page).getByText(`В аккаунте: ${xp} XP, уровень 1`)).toBeVisible();

  // Another browser: the same account brings the same XP.
  const context = await browser.newContext();
  const other = await context.newPage();
  await other.goto(new URL("/ru/tracks", page.url()).href);
  await signIn(other, email);
  await expect(other.getByRole("banner")).toContainText(`${xp} XP`);
  await context.close();
});

test("a level of the game won before signing in reaches the account, and counts 40 XP there", async ({
  page,
  browser,
}) => {
  const email = newAddress();
  // What winning the first level of the Web track leaves in this browser.
  const saved = {
    state: {
      ...emptyProgress(),
      completedGameLevels: { [gameLevelId("web", 1)]: "2026-12-05T10:00:00.000Z" },
      activeDays: ["2026-12-05"],
      ownerId: null,
    },
    version: 1,
  };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, JSON.stringify(saved));
  await page.goto("/ru/tracks");
  await expect(page.getByRole("banner")).toContainText(`${GAME_LEVEL_XP} XP`);

  await signIn(page, email);
  await expect(
    syncCard(page).getByText(`В аккаунте: ${GAME_LEVEL_XP} XP, уровень 0`),
  ).toBeVisible();

  // Another browser: the account brings the level with it, and the next one is open.
  const context = await browser.newContext();
  const other = await context.newPage();
  await other.goto(new URL("/ru/tracks", page.url()).href);
  await signIn(other, email);
  await expect(other.getByRole("banner")).toContainText(`${GAME_LEVEL_XP} XP`);
  await other.goto(new URL("/ru/game", page.url()).href);
  await expect(other.getByRole("radio", { name: /Уровень 2/ })).toBeChecked();
  await context.close();
});
