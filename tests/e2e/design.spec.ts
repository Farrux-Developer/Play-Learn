import { type Page, expect, test } from "@playwright/test";
import { passQuiz, solveTasks } from "@/tests/e2e/helpers/lesson";
import { ru, tracks } from "@/tests/e2e/helpers/site";

// The first lesson of the course: its three tasks bring 60 XP, and its flawless quiz the lesson's
// 50 and 30 more, which crosses the 100 XP of level 1.
const track = tracks[0];
const lesson = track.modules[0].lessons[0];
const lessonPage = ru(`/tracks/${track.slug}/${lesson.slug}`);

const levelUp = (page: Page) => page.getByTestId("level-up");
const confetti = (page: Page) => page.getByTestId("confetti");

test.describe("a new level", () => {
  test("is celebrated with a note and confetti, once", async ({ page }) => {
    await page.goto(lessonPage);
    await solveTasks(page, lesson);
    await expect(levelUp(page)).toHaveCount(0);

    await passQuiz(page, lesson);

    await expect(levelUp(page)).toContainText("Новый уровень!");
    await expect(levelUp(page)).toContainText("Уровень 1");
    await expect(confetti(page)).toBeAttached();
    // Both go away on their own.
    await expect(confetti(page)).toHaveCount(0, { timeout: 5000 });
    await expect(levelUp(page)).toHaveCount(0, { timeout: 8000 });
  });

  test("gets its note but no confetti for visitors who prefer less motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(lessonPage);
    await solveTasks(page, lesson);
    await passQuiz(page, lesson);

    await expect(levelUp(page)).toContainText("Новый уровень!");
    await page.waitForTimeout(500);
    await expect(confetti(page)).toHaveCount(0);
  });

  test("is not celebrated when saved progress is merely read", async ({ page }) => {
    await page.goto(lessonPage);
    await solveTasks(page, lesson);
    await passQuiz(page, lesson);
    await expect(levelUp(page)).toBeVisible();

    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    await expect(levelUp(page)).toHaveCount(0);
  });
});

test("keeps sounds off until the learner turns them on, and remembers the choice", async ({
  page,
}) => {
  await page.goto(ru("/"));
  const sound = page.getByRole("switch", { name: "Звуки" });

  await expect(sound).toHaveAttribute("aria-checked", "false");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-checked", "true");

  await page.reload();
  await expect(page.getByRole("switch", { name: "Звуки" })).toHaveAttribute("aria-checked", "true");
});

test("shows the learner's profile in place of an empty card", async ({ page }) => {
  await page.goto(ru("/"));
  const profile = page.getByRole("region", { name: "Ваш профиль" });

  await expect(profile.getByText("Новичок")).toBeVisible();
  for (const title of ["Web-разработка с нуля", "Backend-инженерия"]) {
    await expect(profile.getByRole("progressbar", { name: new RegExp(title) })).toBeVisible();
  }
  // The crystal of experience is the avatar.
  await profile.scrollIntoViewIfNeeded();
  await expect(profile.getByRole("img", { name: /кристалл/i }).locator("canvas")).toBeVisible({
    timeout: 30_000,
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the sections that would rise into view at once", async ({ page }) => {
    await page.goto(ru("/"));

    for (const name of ["Как это работает", "Путь от нуля до профессионала"]) {
      const heading = page.getByRole("heading", { level: 2, name });
      await heading.scrollIntoViewIfNeeded();
      await expect(heading).toBeVisible();
    }
    const revealed = page.locator("[data-reveal]");
    expect(await revealed.count()).toBeGreaterThan(0);
    for (const opacity of await revealed.evaluateAll((all) =>
      all.map((element) => getComputedStyle(element).opacity),
    )) {
      expect(opacity).toBe("1");
    }
  });
});
