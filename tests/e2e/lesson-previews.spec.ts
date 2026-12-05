import { expect, test } from "@playwright/test";
import { findLesson } from "@/lib/tracks";
import { taskCard } from "@/tests/e2e/helpers/lesson";
import { tracks } from "@/tests/e2e/helpers/site";

// The first Web lesson starts with HTML tasks below several screens of theory.
const web = tracks.find((track) => track.slug === "web");
const lesson = web ? findLesson(web, "first-page")?.lesson : undefined;
const task = lesson?.tasks[0];
const waiting = "Предпросмотр появится, когда задание окажется на экране.";

test("an HTML task draws its preview only when it comes near the screen", async ({ page }) => {
  if (!lesson || task?.type !== "web") {
    throw new Error("The first Web lesson should start with an HTML task.");
  }

  await page.goto(`/ru/tracks/web/${lesson.slug}`);
  await page.waitForLoadState("networkidle");
  const card = taskCard(page, task);
  const preview = card.getByTitle(`Предпросмотр: ${task.title}`);

  await expect(preview).toHaveCount(0);
  // A screen reader that reads on before the preview is drawn hears where it will be.
  await expect(card.getByText(waiting)).toHaveCount(1);

  await card.scrollIntoViewIfNeeded();

  await expect(preview).toBeVisible();
  await expect(card.getByText(waiting)).toHaveCount(0);
});
