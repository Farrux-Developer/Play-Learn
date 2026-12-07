// HTML and CSS tasks are judged by a real browser, so they are checked in one: for every such task
// in every language, the solution passes and the starting page does not, and so for every web
// challenge of the learning worlds. (Code and SQL tasks, and the worlds' code and blocks
// challenges, are checked in Node: tests/content/solutions.test.ts and world-solutions.test.ts.)

import { expect, test } from "@playwright/test";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import { lessonPath, trackLessons } from "@/lib/tracks";
import { levelPath } from "@/lib/worlds";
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

// The levels that hold a web challenge, in every language.
const webLevels = languages.flatMap((locale) =>
  worldsIn(locale).flatMap((world) =>
    world.levels
      .filter((level) => level.challenges.some((challenge) => challenge.kind === "web"))
      .map((level) => ({ locale, world, level })),
  ),
);

test("there are web challenges to check, as many in each language", () => {
  const counts = languages.map(
    (locale) => webLevels.filter((found) => found.locale === locale).length,
  );

  expect(counts[0]).toBeGreaterThanOrEqual(3);
  expect(new Set(counts).size).toBe(1);
});

for (const { locale, world, level } of webLevels) {
  test(`${locale}: ${level.id}: each web challenge fails as it starts and passes solved`, async ({
    page,
  }) => {
    const words = messages[locale];
    await page.goto(inLanguage(locale, levelPath(world, level)));
    const panel = page.getByRole("region", { name: words.World.player.region });
    await panel.getByRole("button", { name: words.World.player.skip }).click();

    for (const [index, challenge] of level.challenges.entries()) {
      if (challenge.kind === "blocks") {
        // Built with the keyboard: each block goes to the end of the bridge, then in as deep as
        // the first accepted arrangement has it.
        const tray = panel.getByRole("list", { name: words.World.blocks.tray });
        for (const { block, depth } of challenge.accepted[0]) {
          const html = challenge.blocks.find((candidate) => candidate.id === block)?.html ?? block;
          await tray.getByRole("button", { name: html, exact: true }).focus();
          await page.keyboard.press("Space");
          for (let step = 0; step < depth; step++) await page.keyboard.press("ArrowRight");
          await page.keyboard.press("Space");
        }
      } else {
        const check = panel.getByRole("button", { name: words.Lesson.check.run, exact: true });
        const part = challenge.kind === "web" ? challenge.editable : "editor";
        if (challenge.kind === "web") {
          await check.click();
          await expect(
            panel.getByRole("status").filter({ hasText: words.Lesson.check.failed }),
          ).toBeVisible();
        }
        await panel
          .locator(`[id="${challenge.id}-${part}"]`)
          .fill(
            challenge.kind === "web" ? challenge.solution[challenge.editable] : challenge.solution,
          );
        await check.click();
        await expect(panel.getByText(words.Lesson.check.allPassed)).toBeVisible({
          timeout: 30_000,
        });
      }
      if (index < level.challenges.length - 1) {
        await panel.getByRole("button", { name: words.World.player.nextChallenge }).click();
      }
    }

    await expect(panel.getByText(words.World.player.won)).toBeVisible();
  });
}
