import { expect, test } from "@playwright/test";
import { tracks } from "@/content";
import { findLesson } from "@/lib/tracks";
import { taskCard } from "@/tests/e2e/helpers/lesson";

// The first Web lesson starts with HTML tasks below several screens of theory.
const web = tracks.find((track) => track.slug === "web");
const lesson = web ? findLesson(web, "first-page")?.lesson : undefined;
const task = lesson?.tasks[0];

test("an HTML task draws its preview only when it comes near the screen", async ({ page }) => {
  if (!lesson || task?.type !== "web") {
    throw new Error("The first Web lesson should start with an HTML task.");
  }

  await page.goto(`/tracks/web/${lesson.slug}`);
  await page.waitForLoadState("networkidle");
  const card = taskCard(page, task);
  const preview = card.getByTitle(`Предпросмотр: ${task.title}`);

  await expect(preview).toHaveCount(0);

  await card.scrollIntoViewIfNeeded();

  await expect(preview).toBeVisible();
});
