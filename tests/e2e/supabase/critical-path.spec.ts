import { expect, type Page, test } from "@playwright/test";
import { tracks } from "@/content";
import { LESSON_XP, PERFECT_QUIZ_BONUS, TASK_XP } from "@/lib/progress/xp";
import { trackLessons } from "@/lib/tracks";
import { passQuiz, solveTasks } from "@/tests/e2e/helpers/lesson";
import { magicLink } from "@/tests/e2e/helpers/mailbox";

test.skip(
  !process.env.E2E_SUPABASE,
  "Needs a local Supabase: start Docker, run `npx supabase start`, set the variables from " +
    "`npx supabase status -o env`, then run `npm run test:e2e:supabase` (see CLAUDE.md).",
);

const web = tracks.find((track) => track.slug === "web");
const firstPage = web && trackLessons(web).find((lesson) => lesson.slug === "first-page");

// The sign-in card of the catalog.
const syncCard = (page: Page) => page.locator('section[aria-labelledby="sync-title"]');

// Signs in from the catalog with a magic link, and waits until progress is in the account.
async function signIn(page: Page, email: string) {
  await syncCard(page).getByRole("textbox", { name: "Электронная почта" }).fill(email);
  await syncCard(page).getByRole("button", { name: "Получить ссылку" }).click();
  await expect(syncCard(page).getByRole("status")).toContainText(`Письмо отправлено на ${email}.`);
  await page.goto(await magicLink(email));
  await expectSaved(page, email);
}

async function expectSaved(page: Page, email: string) {
  await expect(syncCard(page).getByRole("status")).toHaveText(
    `Прогресс сохранён в аккаунте ${email}.`,
    { timeout: 20_000 },
  );
}

test("a new learner registers, picks a track, completes a lesson and keeps the XP", async ({
  page,
  browser,
}) => {
  test.setTimeout(180_000);
  if (!firstPage) throw new Error("The Web track should start with first-page.");
  const email = `learner-${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}@example.com`;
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
