import { expect, test } from "@playwright/test";
import { trackLessons } from "@/lib/tracks";
import { taskCard } from "@/tests/e2e/helpers/lesson";
import { tracks } from "@/tests/e2e/helpers/site";

// Practices that already hold, pinned so that they keep holding.

test("loads its fonts with font-display swap", async ({ page }) => {
  await page.goto("/ru");

  // The faces that download a file. next/font also writes a fallback face per font, which only
  // adjusts a local font's metrics (`src: local(...)`): it downloads nothing, so it has no display.
  const faces = await page.evaluate(() =>
    [...document.styleSheets]
      .flatMap((sheet) => {
        try {
          return [...sheet.cssRules];
        } catch {
          return [];
        }
      })
      .filter((rule) => rule instanceof CSSFontFaceRule)
      .filter((rule) => rule.style.getPropertyValue("src").includes("url("))
      .map((rule) => ({
        family: rule.style.getPropertyValue("font-family"),
        display: rule.style.getPropertyValue("font-display"),
      })),
  );

  expect(faces.length).toBeGreaterThan(0);
  expect(faces.filter((face) => face.display !== "swap")).toEqual([]);
});

const codeLesson = tracks
  .flatMap((track) => trackLessons(track).map((lesson) => ({ track, lesson })))
  .find(({ lesson }) => lesson.tasks.some((task) => task.type === "code"));

test("a lesson starts its checkers only when a learner first checks", async ({ page }) => {
  const task = codeLesson?.lesson.tasks.find((entry) => entry.type === "code");
  if (!codeLesson || !task) throw new Error("Some lesson should have a code task.");

  await page.goto(`/ru/tracks/${codeLesson.track.slug}/${codeLesson.lesson.slug}`);
  await page.waitForLoadState("networkidle");

  // esbuild-wasm, sql.js and linkedom live in Web Workers, which start on the first check.
  expect(page.workers()).toHaveLength(0);

  await taskCard(page, task).getByRole("button", { name: "Проверить" }).click();

  await expect.poll(() => page.workers().length, { timeout: 30_000 }).toBeGreaterThan(0);
});
