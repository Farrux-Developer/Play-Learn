import { expect, test } from "@playwright/test";
import { gameLevelId } from "@/lib/game/ids";
import { emptyProgress } from "@/lib/progress/data";
import { trackLessons } from "@/lib/tracks";
import { passQuiz, solveTasks } from "@/tests/e2e/helpers/lesson";
import { progressFigure } from "@/tests/e2e/helpers/progress";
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
// What the catalog's progress card counts out of: every lesson, and the three stages and the boss
// of each island but Web, whose missions stay in the browser.
const lessons = String(tracks.flatMap(trackLessons).length);
const stages = String(3 * 4);

test("a new learner registers, picks a track, completes a lesson and keeps it", async ({
  page,
  browser,
}) => {
  test.setTimeout(180_000);
  if (!firstPage) throw new Error("The Web track should start with first-page.");
  const email = newAddress();

  // From the home page to the catalog ("Start learning" leads to the worlds, at /play).
  await page.goto("/ru");
  await page.getByRole("link", { name: "Открыть справочник" }).click();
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
  await expect(page.getByText("Урок пройден!", { exact: true })).toBeVisible();

  // A returning learner: a fresh load of the catalog syncs without a new sign-in.
  await page.goto("/ru/tracks");
  await page.reload();
  await expectSaved(page, email);
  await expect(progressFigure(page, "Уроков пройдено")).toContainText(`1 из ${lessons}`);
  // The account holds the same lesson, by the database's own count of its rows.
  await expect(
    syncCard(page).getByText("В аккаунте: 1 урок, 0 этапов игр, 0 уровней миров."),
  ).toBeVisible();

  // Another browser: the same account brings the same lesson.
  const context = await browser.newContext();
  const other = await context.newPage();
  await other.goto(new URL("/ru/tracks", page.url()).href);
  await signIn(other, email);
  await expect(progressFigure(other, "Уроков пройдено")).toContainText(`1 из ${lessons}`);
  await context.close();
});

test("a stage of the game won before signing in reaches the account, and is counted there", async ({
  page,
  browser,
}) => {
  const email = newAddress();
  // What winning the first stage of the AI island leaves in this browser.
  const saved = {
    state: {
      ...emptyProgress(),
      completedGameLevels: { [gameLevelId("ai", 1)]: "2026-12-05T10:00:00.000Z" },
      activeDays: ["2026-12-05"],
      ownerId: null,
    },
    version: 1,
  };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, JSON.stringify(saved));
  await page.goto("/ru/tracks");
  await expect(progressFigure(page, "Пройдено этапов игр")).toContainText(`1 из ${stages}`);

  await signIn(page, email);
  await expect(
    syncCard(page).getByText("В аккаунте: 0 уроков, 1 этап игры, 0 уровней миров."),
  ).toBeVisible();

  // Another browser: the account brings the stage with it, and the next one is open.
  const context = await browser.newContext();
  const other = await context.newPage();
  await other.goto(new URL("/ru/tracks", page.url()).href);
  await signIn(other, email);
  await expect(progressFigure(other, "Пройдено этапов игр")).toContainText(`1 из ${stages}`);
  await other.goto(new URL("/ru/game", page.url()).href);
  await expect(other.getByTestId("island-info").getByText("1 из 4 этапов")).toBeVisible();
  await expect(other.getByText("Начнётся этап 2")).toBeVisible();
  await context.close();
});
