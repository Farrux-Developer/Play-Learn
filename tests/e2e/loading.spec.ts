import { type Page, expect, test } from "@playwright/test";
import { lessonPath, trackLessons, trackPath } from "@/lib/tracks";
import { ru, sitePages, tracks } from "@/tests/e2e/helpers/site";

const skeletons = (page: Page) => page.locator('main [data-slot="skeleton"]');
const lastTrack = tracks.at(-1);
const firstTrack = tracks.at(0);
const lessons = firstTrack ? trackLessons(firstTrack) : [];

// No page waits for the server: each is prerendered, and arrives complete. A `loading.tsx` or a
// <Suspense> boundary around a page would change that: React sends the fallback in the page's
// place, and the page itself in a hidden block that a script moves in.
test("every page is served whole: no part of it waits for a script to be shown", async ({
  request,
}) => {
  const waiting: string[] = [];
  for (const path of sitePages) {
    const html = await (await request.get(path)).text();
    if (/<template id="B:|<div hidden[^>]*id="S:/.test(html)) waiting.push(path);
  }

  expect(waiting).toEqual([]);
});

// Nor does a click wait: a link that is on screen has fetched its page already
// (components/tracks/course-link.tsx). Here the link to `to` is followed from the page `from`
// once it has done so, with the network refusing anything more for `to`.
async function followWithoutNetwork(page: Page, from: string, to: string) {
  const link = page.locator(`main a[href="${to}"]`);
  // Next.js fetches a page ahead in parts, and names the part with the page itself "__PAGE__".
  // If no such fetch comes the wait gives up, and the click below needs the network.
  const fetchedAhead = page
    .waitForResponse(
      (response) =>
        new URL(response.url()).pathname === to &&
        (response.request().headers()["next-router-segment-prefetch"] ?? "").endsWith("__PAGE__"),
      { timeout: 5000 },
    )
    .then((response) => response.finished())
    .catch(() => undefined);
  await page.goto(from);
  await link.scrollIntoViewIfNeeded();
  await fetchedAhead;
  await page.route(
    (url) => url.pathname === to,
    (route) => route.abort(),
  );

  await link.click();
}

test("a track opens at once from the catalog, whichever it is", async ({ page }) => {
  if (!lastTrack) throw new Error("The course should have tracks.");

  await followWithoutNetwork(page, "/ru/tracks", ru(trackPath(lastTrack)));

  await expect(page.getByRole("heading", { level: 1, name: lastTrack.title })).toBeVisible();
});

test("a lesson opens at once from its track, whichever it is", async ({ page }) => {
  const lesson = lessons.at(-1);
  if (!firstTrack || !lesson) throw new Error("A track should have lessons.");

  await followWithoutNetwork(page, ru(trackPath(firstTrack)), ru(lessonPath(firstTrack, lesson)));

  await expect(page.getByRole("heading", { level: 1, name: lesson.title })).toBeVisible();
});

test("the next lesson opens at once from the end of a lesson", async ({ page }) => {
  // A lesson with one before it: an ordinary link would fetch ahead for the first of the two.
  const lesson = lessons.at(1);
  const next = lessons.at(2);
  if (!firstTrack || !lesson || !next) throw new Error("A track should have three lessons.");

  await followWithoutNetwork(
    page,
    ru(lessonPath(firstTrack, lesson)),
    ru(lessonPath(firstTrack, next)),
  );

  await expect(page.getByRole("heading", { level: 1, name: next.title })).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a lesson can be read: its theory, tasks and quiz are in the page", async ({ page }) => {
    await page.goto("/ru/tracks/web/first-page");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("article", { name: "Теория" }).getByRole("heading").first(),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Практика" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Тест" })).toBeVisible();
  });

  // What is not known until the browser reads saved progress keeps its place as a skeleton, so
  // that nothing shows a zero first and nothing jumps when the figures come.
  test("the game's lobby keeps the places of its choices, and offers no game yet", async ({
    page,
  }) => {
    await page.goto("/ru/game");

    // Four islands, three stages, six badges and six paints: which island is the learner's, which
    // stages are open and which rewards are earned is not known yet.
    await expect(skeletons(page)).toHaveCount(19);
    await expect(page.getByRole("radio")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Играть" })).toBeDisabled();
  });

  test("the progress summary and the header keep the places of their figures", async ({ page }) => {
    await page.goto("/ru/tracks");

    await expect(
      page.locator('section[aria-labelledby="progress-title"] [data-slot="skeleton"]'),
    ).toHaveCount(4);
    await expect(page.getByRole("banner").locator('[data-slot="skeleton"]')).toHaveCount(1);
  });
});
