import { type Page, expect, test } from "@playwright/test";
import { emptyProgress } from "@/lib/progress/data";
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

// The ids of one kind of fact, as a browser saved them.
const savedIds = (page: Page, kind: "completedLessons" | "completedWorldLevels") =>
  page.evaluate((name) => {
    const text = window.localStorage.getItem("play-learn:progress") ?? "{}";
    const { state } = JSON.parse(text) as { state?: Record<string, Record<string, string>> };

    return Object.keys(state?.[name] ?? {});
  }, kind);

const web = tracks.find((track) => track.slug === "web");
const firstPage = web && trackLessons(web).find((lesson) => lesson.slug === "first-page");

test("a new learner registers, picks a track, completes a lesson and keeps it", async ({
  page,
  browser,
}) => {
  test.setTimeout(180_000);
  if (!firstPage) throw new Error("The Web track should start with first-page.");
  const email = newAddress();

  await page.goto("/ru/tracks");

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
  // The account holds the same lesson, by the database's own count of its rows.
  await expect(syncCard(page).getByText("В аккаунте: 1 урок, 0 уровней миров.")).toBeVisible();

  // Another browser: the same account brings the same lesson.
  const context = await browser.newContext();
  const other = await context.newPage();
  await other.goto(new URL("/ru/tracks", page.url()).href);
  await signIn(other, email);
  await expect(syncCard(other).getByText("В аккаунте: 1 урок, 0 уровней миров.")).toBeVisible();
  await expect.poll(() => savedIds(other, "completedLessons")).toEqual([firstPage.id]);
  await context.close();
});

test("a level of a world won before signing in reaches the account, and is counted there", async ({
  page,
  browser,
}) => {
  const email = newAddress();
  // What winning the first level of the Web world leaves in this browser.
  const level = "world-web-skeleton";
  const saved = {
    state: {
      ...emptyProgress(),
      completedWorldLevels: { [level]: "2026-12-05T10:00:00.000Z" },
      ownerId: null,
    },
    version: 1,
  };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, JSON.stringify(saved));
  await page.goto("/ru/tracks");

  await signIn(page, email);
  await expect(syncCard(page).getByText("В аккаунте: 0 уроков, 1 уровень мира.")).toBeVisible();

  // Another browser: the account brings the level with it.
  const context = await browser.newContext();
  const other = await context.newPage();
  await other.goto(new URL("/ru/tracks", page.url()).href);
  await signIn(other, email);
  await expect.poll(() => savedIds(other, "completedWorldLevels")).toEqual([level]);
  await context.close();
});
