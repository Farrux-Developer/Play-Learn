// HTML and CSS tasks are judged by a real browser, so they are checked in one: for every such task,
// the solution passes and the starting page does not. (Code and SQL tasks are checked in Node:
// tests/content/solutions.test.ts.)

import { expect, test } from "@playwright/test";
import { trackLessons } from "@/lib/tracks";
import { taskCard } from "@/tests/e2e/helpers/lesson";
import { tracks } from "@/tests/e2e/helpers/site";

const webTasks = tracks.flatMap((track) =>
  trackLessons(track).flatMap((lesson) =>
    lesson.tasks.flatMap((task) => (task.type === "web" ? [{ track, lesson, task }] : [])),
  ),
);

test("there are HTML and CSS tasks to check", () => {
  expect(webTasks.length).toBeGreaterThanOrEqual(15);
});

for (const { track, lesson, task } of webTasks) {
  test(`${task.id}: the solution passes and the starting page does not`, async ({ page }) => {
    await page.goto(`/ru/tracks/${track.slug}/${lesson.slug}`);
    const card = taskCard(page, task);
    const check = card.getByRole("button", { name: "Проверить" });

    await check.click();
    await expect(card.getByRole("status").filter({ hasText: "Не пройдено" })).toBeVisible();

    await card.getByLabel("HTML", { exact: true }).fill(task.solution.html);
    if (task.starter.css !== "" || task.solution.css !== "") {
      await card.getByLabel("CSS", { exact: true }).fill(task.solution.css);
    }
    await check.click();

    await expect(card.getByText("Все проверки пройдены!")).toBeVisible();
    await expect(card.getByText(/^Решено/)).toBeVisible();
  });
}
