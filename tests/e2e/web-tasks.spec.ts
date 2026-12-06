// HTML and CSS tasks are judged by a real browser, so they are checked in one: for every such task
// in every language, the solution passes and the starting page does not. (Code and SQL tasks are
// checked in Node: tests/content/solutions.test.ts.)

import { expect, test } from "@playwright/test";
import { tracksIn } from "@/content";
import { lessonPath, trackLessons } from "@/lib/tracks";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";
import { taskCard } from "@/tests/e2e/helpers/lesson";
import { inLanguage, languages } from "@/tests/e2e/helpers/site";

const messages = { uz, ru, en };

const webTasks = languages.flatMap((locale) =>
  tracksIn(locale).flatMap((track) =>
    trackLessons(track).flatMap((lesson) =>
      lesson.tasks.flatMap((task) =>
        task.type === "web" ? [{ locale, track, lesson, task }] : [],
      ),
    ),
  ),
);

test("there are HTML and CSS tasks to check, as many in each language", () => {
  const counts = languages.map(
    (locale) => webTasks.filter((found) => found.locale === locale).length,
  );

  expect(counts[0]).toBeGreaterThanOrEqual(15);
  expect(new Set(counts).size).toBe(1);
});

for (const { locale, track, lesson, task } of webTasks) {
  test(`${locale}: ${task.id}: the solution passes and the starting page does not`, async ({
    page,
  }) => {
    const words = messages[locale].Lesson;
    await page.goto(inLanguage(locale, lessonPath(track, lesson)));
    const card = taskCard(page, task);
    const check = card.getByRole("button", { name: words.check.run });

    await check.click();
    await expect(card.getByRole("status").filter({ hasText: words.check.failed })).toBeVisible();

    await card.getByLabel("HTML", { exact: true }).fill(task.solution.html);
    if (task.starter.css !== "" || task.solution.css !== "") {
      await card.getByLabel("CSS", { exact: true }).fill(task.solution.css);
    }
    await check.click();

    await expect(card.getByText(words.check.allPassed)).toBeVisible();
    // "Solved · +20 XP": its first word.
    await expect(card.getByText(new RegExp(`^${words.task.solved.split(" ")[0]}`))).toBeVisible();
  });
}
