import { expect, test } from "@playwright/test";
import { tracks } from "@/content";
import { trackLessons } from "@/lib/tracks";

// Practices that already hold, pinned so that they keep holding.

test("loads its fonts with font-display swap", async ({ page }) => {
  await page.goto("/");

  const displays = await page.evaluate(() =>
    [...document.styleSheets]
      .flatMap((sheet) => {
        try {
          return [...sheet.cssRules];
        } catch {
          return [];
        }
      })
      .filter((rule) => rule instanceof CSSFontFaceRule)
      .map((rule) => rule.style.getPropertyValue("font-display")),
  );

  expect(displays.length).toBeGreaterThan(0);
  expect(new Set(displays)).toEqual(new Set(["swap"]));
});

const codeLesson = tracks
  .flatMap((track) => trackLessons(track).map((lesson) => ({ track, lesson })))
  .find(({ lesson }) => lesson.tasks.some((task) => task.type === "code"));

test("a lesson starts its checkers only when a learner first checks", async ({ page }) => {
  const task = codeLesson?.lesson.tasks.find((entry) => entry.type === "code");
  if (!codeLesson || !task) throw new Error("Some lesson should have a code task.");

  await page.goto(`/tracks/${codeLesson.track.slug}/${codeLesson.lesson.slug}`);
  await page.waitForLoadState("networkidle");

  // esbuild-wasm, sql.js and linkedom live in Web Workers, which start on the first check.
  expect(page.workers()).toHaveLength(0);

  await page
    .locator(`section[aria-labelledby="${task.id}-title"]`)
    .getByRole("button", { name: "Проверить" })
    .click();

  await expect.poll(() => page.workers().length, { timeout: 30_000 }).toBeGreaterThan(0);
});
