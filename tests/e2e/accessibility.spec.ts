import { expect, test } from "@playwright/test";
import { shuffledIndexes } from "@/lib/checks/answers";
import { trackLessons } from "@/lib/tracks";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import { taskCard } from "@/tests/e2e/helpers/lesson";
import { inLanguage, languages, sitePages, tracks } from "@/tests/e2e/helpers/site";
import { type Theme, startIn } from "@/tests/e2e/helpers/theme";

const firstPage = tracks
  .flatMap((track) => trackLessons(track))
  .find((lesson) => lesson.id === "web-first-page");
const firstWebTask = firstPage?.tasks.find((task) => task.type === "web");

// A scan that found nothing proves nothing until it is seen to find something.
test("the scan reports problems, large text under 4.5:1 and unjudged contrast included", async ({
  page,
}) => {
  // An image without a text alternative; 32px text at 4.48:1, which WCAG AA lets off at 3:1 but
  // every text here must reach 4.5:1; and text on a gradient, whose contrast axe cannot judge.
  await page.setContent(`<!doctype html>
    <html lang="ru"><head><title>Проверка сканера</title></head><body><main>
      <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="10" height="10">
      <p style="color: #777777; background: #ffffff; font-size: 32px">Крупный текст</p>
      <p style="color: #999999; background-image: linear-gradient(#ffffff, #eeeeee)">Градиент</p>
    </main></body></html>`);

  const problems = await findAccessibilityProblems(page);

  expect(problems.map((line) => line.split(":")[0])).toEqual([
    "image-alt",
    "color-contrast-enhanced",
    "color-contrast (unjudged)",
  ]);
});

// Colours in the middle of a transition are not what a person ends up reading.
test("the scan judges colours once their transitions have finished", async ({ page }) => {
  await page.setContent(`<!doctype html>
    <html lang="ru"><head><title>Проверка сканера</title><style>
      button { color: #aaaaaa; background: #ffffff; transition: color 1.5s linear; }
      button.settled { color: #000000; }
    </style></head><body><main><button type="button">Кнопка</button></main></body></html>`);
  // From 2.3:1 to 21:1 over a second and a half.
  await page.locator("button").evaluate((button) => {
    button.classList.add("settled");
  });

  expect(await findAccessibilityProblems(page)).toEqual([]);
});

// Every page of the site in every language, at night.
for (const path of sitePages) {
  test(`${path} has no accessibility problems`, async ({ page }) => {
    await startIn(page, "dark");
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}

// The same by day: every page in Uzbek, the default language, and one page of each kind (home,
// catalog, game, track, lesson, and one that is not there) in the other two.
const dayPages = [
  ...sitePages.filter((path) => path === "/uz" || path.startsWith("/uz/")),
  ...languages
    .filter((locale) => locale !== "uz")
    .flatMap((locale) =>
      [
        "/",
        "/tracks",
        "/play",
        "/play/lab",
        "/tracks/web",
        "/tracks/web/first-page",
        "/no-such-page",
      ].map((path) => inLanguage(locale, path)),
    ),
];

for (const path of dayPages) {
  test(`${path} has no accessibility problems in the day theme`, async ({ page }) => {
    await startIn(page, "light");
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}

// The states that only an action brings out, at night and by day.
const themes = [
  { theme: "dark", name: "after an action" },
  { theme: "light", name: "after an action, in the day theme" },
] as const satisfies readonly { theme: Theme; name: string }[];

for (const { theme, name } of themes) {
  test.describe(name, () => {
    test.beforeEach(async ({ page }) => {
      await startIn(page, theme);
    });

    test("an answered quiz has no accessibility problems", async ({ page }) => {
      if (!firstPage) throw new Error("The course should have first-page.");
      await page.goto("/ru/tracks/web/first-page");
      await page.waitForLoadState("networkidle");

      for (const [index, question] of firstPage.quiz.entries()) {
        const shown = shuffledIndexes(question.options.length, `${firstPage.id}-${index}`);
        await page
          .locator(`input[name="${firstPage.id}-question-${index}"]`)
          .nth(shown.indexOf(question.correct))
          .check();
      }
      await page.getByRole("button", { name: /Проверить ответы/ }).click();
      await expect(page.getByText("Без единой ошибки — отлично!")).toBeVisible();

      expect(await findAccessibilityProblems(page)).toEqual([]);
    });

    test("a task checked wrong, then right, has no accessibility problems", async ({ page }) => {
      const task = firstWebTask;
      if (task?.type !== "web") throw new Error("first-page should have an HTML task.");
      const card = taskCard(page, task);
      await page.goto("/ru/tracks/web/first-page");
      await page.waitForLoadState("networkidle");

      await card.getByRole("button", { name: "Проверить" }).click();
      await expect(card.getByRole("status")).toContainText("Не пройдено проверок");
      expect(await findAccessibilityProblems(page)).toEqual([]);

      await page.locator(`[id="${task.id}-html"]`).fill(task.solution.html);
      await card.getByRole("button", { name: "Проверить" }).click();
      await expect(card.getByRole("status")).toContainText("Все проверки пройдены");
      expect(await findAccessibilityProblems(page)).toEqual([]);
    });

    test("a task's help, opened, has no accessibility problems", async ({ page }) => {
      const task = firstWebTask;
      if (task?.type !== "web") throw new Error("first-page should have an HTML task.");
      const card = taskCard(page, task);
      await page.goto("/ru/tracks/web/first-page");
      await page.waitForLoadState("networkidle");

      await card.getByRole("button", { name: "Проверить" }).click();
      for (const [index] of (task.hints ?? []).entries()) {
        await card.getByRole("button", { name: /подсказка/i }).click();
        await expect(card.getByText(`Подсказка ${index + 1}`, { exact: true })).toBeVisible();
      }
      await card.getByRole("button", { name: "Показать решение" }).click();
      await expect(card.getByRole("button", { name: "Скрыть решение" })).toBeVisible();

      expect(await findAccessibilityProblems(page)).toEqual([]);
    });

    test("the hero, once its 3D scene has taken over, has no accessibility problems", async ({
      page,
    }) => {
      test.setTimeout(120_000);
      const hero = page.getByTestId("hero");
      await page.goto("/ru");

      // The scene starts on a sign of interest, such as the pointer moving over the hero.
      let step = 0;
      await expect(async () => {
        step += 1;
        await page.mouse.move(200 + (step % 2) * 10, 200);
        await expect(hero).toHaveAttribute("data-scene", "ready", { timeout: 1000 });
      }).toPass({ timeout: 60_000 });
      await expect(hero.locator("canvas")).toHaveCount(1);
      // With the mouse on a name: the ring stops under it.
      await expect(async () => {
        await hero
          .locator('[data-hero-name="ai"] a')
          .filter({ visible: true })
          .hover({ force: true });
        await expect(hero).toHaveAttribute("data-hovered", "ai", { timeout: 1000 });
      }).toPass({ timeout: 20_000 });

      expect(await findAccessibilityProblems(page)).toEqual([]);

      await page.mouse.down();
      await page.mouse.up();
      await expect(hero).toHaveAttribute("data-chosen", "ai");
      expect(await findAccessibilityProblems(page)).toEqual([]);
    });
  });
}
