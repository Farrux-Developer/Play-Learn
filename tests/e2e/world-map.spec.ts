// The map of a world: its list is the real way through and marks what is won and what comes
// next; its scene is decoration that stays out of the page's first scripts. A level won shows on
// its reference lesson as well.

import { expect, type Page, test } from "@playwright/test";
import { worldsIn } from "@/content/worlds";
import { tracksIn } from "@/content";
import { emptyProgress } from "@/lib/progress/data";
import { findLessonById } from "@/lib/tracks";
import { ru } from "@/tests/e2e/helpers/site";

const web = worldsIn("ru")[0];
const [first, second] = web.levels;
const map = (page: Page) => page.getByRole("list", { name: "Уровни мира" });
const item = (page: Page, title: string) =>
  map(page).getByRole("listitem").filter({ hasText: title });
const box = (page: Page) => page.getByTestId("world-map");

async function startWith(page: Page, won: Record<string, string>) {
  const progress = JSON.stringify({
    state: { ...emptyProgress(), completedWorldLevels: won, ownerId: null },
    version: 1,
  });
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, progress);
}

test("a newcomer's map suggests the first level and locks nothing", async ({ page }) => {
  await page.goto(ru("/play/web"));

  await expect(item(page, first.title)).toContainText("Дальше");
  await expect(map(page).getByText("Пройден")).toHaveCount(0);
  for (const level of web.levels) {
    await expect(map(page).getByRole("link", { name: level.title })).toHaveAttribute(
      "href",
      `/ru/play/web/${level.slug}`,
    );
  }
});

test("a won level is marked on the map, and the next one is suggested", async ({ page }) => {
  await startWith(page, { [first.id]: "2026-12-06T10:00:00.000Z" });
  await page.goto(ru("/play/web"));

  await expect(item(page, first.title)).toContainText("Пройден");
  // A state is a shape and a word, never colour alone: ● for the level won.
  await expect(item(page, first.title).locator('[data-status="ok"]')).toHaveCount(1);
  await expect(item(page, second.title)).toContainText("Дальше");
  await expect(item(page, first.title)).not.toContainText("Дальше");
});

test("every level opens from the map", async ({ page }) => {
  for (const level of web.levels) {
    await page.goto(ru("/play/web"));
    await map(page).getByRole("link", { name: level.title }).click();
    await expect(page).toHaveURL(new RegExp(`/ru/play/web/${level.slug}$`));
    await expect(page.getByRole("heading", { level: 1, name: level.title })).toBeVisible();
  }
});

test("the reference lesson of a won level says so", async ({ page }) => {
  await startWith(page, { [first.id]: "2026-12-06T10:00:00.000Z" });
  const found = findLessonById(tracksIn("ru"), first.lessonId);
  if (!found) throw new Error("The first level's lesson is missing.");
  await page.goto(ru(`/tracks/${found.track.slug}/${found.lesson.slug}`));

  await expect(page.getByText("Уровень пройден")).toBeVisible();
  await page.goto(
    ru(
      `/tracks/${found.track.slug}/${findLessonById(tracksIn("ru"), second.lessonId)?.lesson.slug ?? ""}`,
    ),
  );
  await expect(page.getByRole("link", { name: /Пройти как уровень/ })).toBeVisible();
  await expect(page.getByText("Уровень пройден")).toHaveCount(0);
});

test.describe("the scene", () => {
  test.describe.configure({ timeout: 120_000 });

  test("the hub and the map download no Three.js until the scene starts", async ({ page }) => {
    const scripts: Promise<string>[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script") {
        scripts.push(response.text().catch(() => ""));
      }
    });
    const downloaded = async () =>
      (await Promise.all(scripts)).some((source) => source.includes("WebGLRenderer"));

    await page.goto(ru("/play"), { waitUntil: "networkidle" });
    expect(await downloaded()).toBe(false);
    await page.goto(ru("/play/web"), { waitUntil: "networkidle" });
    expect(await downloaded()).toBe(false);
    await expect(box(page).locator("canvas")).toHaveCount(0);
    await expect(box(page).getByTestId("world-map-picture")).toBeVisible();
  });

  test("the scene takes over in the same box, and downloads less than 1.5 MB", async ({ page }) => {
    await page.goto(ru("/play/web"), { waitUntil: "networkidle" });
    const before = await box(page).boundingBox();
    const sizes: Promise<number>[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script") {
        sizes.push(response.body().then((body) => body.length));
      }
    });

    let step = 0;
    await expect(async () => {
      step += 1;
      await page.mouse.move(200 + (step % 2) * 10, 200);
      await expect(box(page)).toHaveAttribute("data-scene", "ready", { timeout: 1000 });
    }).toPass({ timeout: 60_000 });
    await page.waitForLoadState("networkidle");
    const total = (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0);

    await expect(box(page).locator("canvas")).toHaveCount(1);
    expect(await box(page).boundingBox()).toEqual(before);
    expect(total).toBeGreaterThan(500_000);
    expect(total).toBeLessThan(1_500_000);
  });
});
