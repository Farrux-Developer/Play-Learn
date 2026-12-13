import { expect, test } from "@playwright/test";
import { tracksIn } from "@/content";
import { findTrack, trackLessons } from "@/lib/tracks";
import { saveLessonProgress } from "@/tests/e2e/helpers/progress";

// The reference in Koshin (docs/superpowers/specs/2026-12-11-redesign-design.md, step 4): the
// catalog's sections open with their folios, a track's progress is tilework, and a lesson's state
// is a shape and a word, never colour alone.
const track = findTrack(tracksIn("ru"), "web");
if (!track) throw new Error("No web track.");
const [first, second] = trackLessons(track);

test("the catalog opens each of its sections with the section rule's folio", async ({ page }) => {
  await page.goto("/ru/tracks");

  const main = page.getByRole("main");
  await expect(main.getByText("Направления", { exact: true })).toBeVisible();
  await expect(main.getByText("Между устройствами", { exact: true })).toBeVisible();
  // The four tracks, each a tile with its direction's glyph.
  await expect(main.locator("[data-direction-glyph]")).toHaveCount(4);
});

test("a finished lesson lays its tile on its track, and reads as done by shape and word", async ({
  page,
}) => {
  await saveLessonProgress(page, [first.id]);
  await page.goto("/ru/tracks/web");

  const tiles = page.getByRole("progressbar", { name: `Пройдено уроков в треке «${track.title}»` });
  await expect(tiles).toHaveAttribute("aria-valuenow", "1");
  await expect(tiles.locator('[data-done="true"]')).toHaveCount(1);
  await expect(tiles.locator("[data-done]")).toHaveCount(trackLessons(track).length);

  const card = (title: string) =>
    page
      .getByRole("listitem")
      .filter({ has: page.getByRole("link", { name: title, exact: true }) });
  await expect(card(first.title).locator('[data-status="ok"]')).toBeVisible();
  await expect(card(first.title).getByText("Пройден", { exact: true })).toBeVisible();
  await expect(card(second.title).locator('[data-status="pending"]')).toBeVisible();
  await expect(card(second.title).getByText("Не начат", { exact: true })).toBeVisible();
});

test("a lesson's editor is a dark panel in the day theme too, its focus ring drawn inside", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("theme", "light");
  });
  await page.goto("/ru/tracks/web/first-page");

  const panel = page.locator("[data-editor-panel]").first();
  await expect(panel).toHaveClass(/\bdark\b/);
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  const editor = panel.locator("textarea");
  await editor.focus();
  expect(await editor.evaluate((element) => getComputedStyle(element).outlineOffset)).toBe("-4px");
});
