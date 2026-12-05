import { expect, test } from "@playwright/test";
import { tracks } from "@/content";
import { trackLessons } from "@/lib/tracks";
import { focusedStop, tabWalk } from "@/tests/e2e/helpers/focus";

const lessons = tracks.flatMap((track) => trackLessons(track).map((lesson) => ({ track, lesson })));
const answerKinds = new Set(["choice", "input", "number", "order"]);
const answerLesson = lessons.find(({ lesson }) =>
  lesson.tasks.some((task) => answerKinds.has(task.type)),
);
const firstPage = lessons.find(
  ({ track, lesson }) => track.slug === "web" && lesson.slug === "first-page",
)?.lesson;

// One page of each kind: home, catalog, track, a lesson with HTML tasks, a lesson with answers.
const pages = [
  "/",
  "/tracks",
  "/tracks/web",
  "/tracks/web/first-page",
  ...(answerLesson ? [`/tracks/${answerLesson.track.slug}/${answerLesson.lesson.slug}`] : []),
];

test("there is a lesson with answer tasks to walk", () => {
  expect(answerLesson).toBeDefined();
});

for (const path of pages) {
  test(`${path}: every stop of the Tab order shows a focus indicator with 3:1 contrast`, async ({
    page,
  }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    const stops = await tabWalk(page);

    expect(stops.length).toBeGreaterThan(0);
    for (const stop of stops) {
      expect(stop.contrast, stop.element).toBeGreaterThanOrEqual(3);
    }
  });
}

test("a preview shows a focus indicator while focus is inside it", async ({ page }) => {
  const task = firstPage?.tasks.find((entry) => entry.type === "web");
  if (task?.type !== "web") throw new Error("first-page should have an HTML task.");
  const usesCss = task.starter.css !== "" || task.solution.css !== "";

  await page.goto("/tracks/web/first-page");
  await page.waitForLoadState("networkidle");
  // The task's last editor comes just before its preview in the Tab order.
  await page.locator(`[id="${task.id}-${usesCss ? "css" : "html"}"]`).focus();
  await expect(page.getByTitle(`Предпросмотр: ${task.title}`)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");

  const stop = await focusedStop(page);
  expect(stop?.element).toMatch(/^iframe "Предпросмотр/);
  expect(stop?.contrast).toBeGreaterThanOrEqual(3);
});
