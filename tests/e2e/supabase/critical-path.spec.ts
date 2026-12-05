import { expect, test } from "@playwright/test";
import { tracks } from "@/content";
import { LESSON_XP, PERFECT_QUIZ_BONUS, TASK_XP } from "@/lib/progress/xp";
import { trackLessons } from "@/lib/tracks";
import { passQuiz, solveTasks } from "@/tests/e2e/helpers/lesson";
import { expectSaved, needSupabase, newAddress, signIn } from "@/tests/e2e/helpers/supabase";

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

  // From the home page to the catalog.
  await page.goto("/");
  await page.getByRole("link", { name: "Начать обучение" }).click();
  await expect(page).toHaveURL(/\/tracks$/);

  // Registration: the first magic link creates the account.
  await signIn(page, email);

  // The Web track, then its first lesson.
  await page.locator('main a[href="/tracks/web"]').click();
  await expect(page).toHaveURL(/\/tracks\/web$/);
  await page.locator('main a[href="/tracks/web/first-page"]').click();
  await expect(page).toHaveURL(/\/tracks\/web\/first-page$/);

  // Every task, then the quiz without a mistake.
  await solveTasks(page, firstPage);
  await passQuiz(page, firstPage);
  await expect(page.getByText(`Урок пройден! +${LESSON_XP} XP`)).toBeVisible();
  await expect(page.getByRole("banner")).toContainText(`${xp} XP`);

  // A returning learner: a fresh load of the catalog syncs without a new sign-in.
  await page.goto("/tracks");
  await page.reload();
  await expectSaved(page, email);
  await expect(page.getByRole("banner")).toContainText(`${xp} XP`);

  // Another browser: the same account brings the same XP.
  const context = await browser.newContext();
  const other = await context.newPage();
  await other.goto(new URL("/tracks", page.url()).href);
  await signIn(other, email);
  await expect(other.getByRole("banner")).toContainText(`${xp} XP`);
  await context.close();
});
