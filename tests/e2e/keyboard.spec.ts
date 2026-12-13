import { expect, test } from "@playwright/test";
import { shuffledIndexes } from "@/lib/checks/answers";
import { trackLessons } from "@/lib/tracks";
import { focusedStop, tabTo, tabWalk } from "@/tests/e2e/helpers/focus";
import { taskCard } from "@/tests/e2e/helpers/lesson";
import { tracks } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const lessons = tracks.flatMap((track) => trackLessons(track).map((lesson) => ({ track, lesson })));
const answerKinds = new Set(["choice", "input", "number", "order"]);
const answerLesson = lessons.find(({ lesson }) =>
  lesson.tasks.some((task) => answerKinds.has(task.type)),
);
const firstPage = lessons.find(
  ({ track, lesson }) => track.slug === "web" && lesson.slug === "first-page",
)?.lesson;
const firstWebTask = firstPage?.tasks.find((task) => task.type === "web");

// One page of each kind: home, catalog, the game's lobby and an island's game, track, a lesson with
// HTML tasks, a lesson with answers.
const pages = [
  "/ru",
  "/ru/tracks",
  "/ru/game",
  "/ru/game/web",
  "/ru/tracks/web",
  "/ru/tracks/web/first-page",
  ...(answerLesson ? [`/ru/tracks/${answerLesson.track.slug}/${answerLesson.lesson.slug}`] : []),
];

test("there is a lesson with answer tasks to walk", () => {
  expect(answerLesson).toBeDefined();
});

for (const path of pages) {
  test(`${path}: every stop of the Tab order shows a focus indicator with 3:1 contrast`, async ({
    page,
  }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    const stops = await tabWalk(page);

    expect(stops.length).toBeGreaterThan(0);
    for (const stop of stops) {
      expect(stop.contrast, stop.element).toBeGreaterThanOrEqual(3);
    }
  });
}

// By day the page and the ring are other colours: the home page, and a lesson with its editors.
for (const path of ["/ru", "/ru/tracks/web/first-page"]) {
  test(`${path}: every stop of the Tab order shows a focus indicator with 3:1 contrast in the day theme`, async ({
    page,
  }) => {
    await startIn(page, "light");
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    const stops = await tabWalk(page);

    expect(stops.length).toBeGreaterThan(0);
    for (const stop of stops) {
      expect(stop.contrast, stop.element).toBeGreaterThanOrEqual(3);
    }
  });
}

test("a preview shows a focus indicator while focus is inside it", async ({ page }) => {
  const task = firstWebTask;
  if (task?.type !== "web") throw new Error("first-page should have an HTML task.");
  const usesCss = task.starter.css !== "" || task.solution.css !== "";

  await page.goto("/ru/tracks/web/first-page");
  await page.waitForLoadState("networkidle");
  // The task's last editor comes just before its preview in the Tab order.
  await page.locator(`[id="${task.id}-${usesCss ? "css" : "html"}"]`).focus();
  await expect(page.getByTitle(`Предпросмотр: ${task.title}`)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");

  const stop = await focusedStop(page);
  expect(stop?.element).toMatch(/^iframe "Предпросмотр/);
  expect(stop?.contrast).toBeGreaterThanOrEqual(3);
});

test("the home page's button leads to the choice of a game", async ({ page }) => {
  await page.goto("/ru");
  await page.waitForLoadState("networkidle");

  await tabTo(page, page.getByRole("link", { name: "Начать обучение" }));
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/ru\/game$/);
});

// The header is on every page: the home page, a lesson, the page of an address that leads nowhere.
for (const path of ["/ru", "/ru/tracks/web/first-page", "/ru/no-such-page"]) {
  test(`${path}: the header leads to the games and to the reference`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    const header = page.getByRole("navigation", { name: "Основная навигация" });
    const games = header.getByRole("link", { name: "Игры" });
    const reference = header.getByRole("link", { name: "Справочник" });
    await tabTo(page, games);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ru\/game$/);
    // The link to the part of the site that is open says so, by more than its colour.
    await expect(games).toHaveAttribute("aria-current", "page");

    await tabTo(page, reference);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ru\/tracks$/);
    await expect(reference).toHaveAttribute("aria-current", "page");
    await expect(games).not.toHaveAttribute("aria-current", "page");

    // The mark leads home.
    await tabTo(page, header.getByRole("link", { name: "Play-Learn" }));
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ru$/);
  });
}

test("a track and its first lesson open with Enter", async ({ page }) => {
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");

  await tabTo(page, page.locator('main a[href="/ru/tracks/web"]'));
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/ru\/tracks\/web$/);

  await tabTo(page, page.locator('main a[href="/ru/tracks/web/first-page"]'));
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/ru\/tracks\/web\/first-page$/);
});

test("the editor indents with Tab, leaves with Escape then Tab, and checks with Ctrl+Enter", async ({
  page,
}) => {
  const task = firstWebTask;
  if (task?.type !== "web") throw new Error("first-page should have an HTML task.");
  const editor = page.locator(`[id="${task.id}-html"]`);

  await page.goto("/ru/tracks/web/first-page");
  await page.waitForLoadState("networkidle");
  await tabTo(page, editor);
  // The preview is drawn once the task comes near the screen, between the editor and the check
  // button in the Tab order: wait for it, so that the order stays the same while the test runs.
  await expect(page.getByTitle(`Предпросмотр: ${task.title}`)).toBeVisible();

  // Tab indents at the cursor, which a keyboard focus puts at the start.
  await page.keyboard.press("Tab");
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue(`  ${task.starter.html}`);

  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  await expect(editor).not.toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(editor).toBeFocused();
  await page.keyboard.press("Control+Enter");
  await expect(taskCard(page, task).getByRole("status")).toContainText("Не пройдено проверок");
});

// The first task of each kind in the course. It has no input task yet, which would use the same
// field as a number task.
const answerTasks = ["choice", "input", "number", "order"].flatMap((kind) => {
  const found = lessons.find(({ lesson }) => lesson.tasks.some((task) => task.type === kind));
  const task = found?.lesson.tasks.find((entry) => entry.type === kind);
  return found && task
    ? [{ path: `/ru/tracks/${found.track.slug}/${found.lesson.slug}`, task }]
    : [];
});

test("the course has choice, number and order tasks to answer", () => {
  expect(answerTasks.map(({ task }) => task.type)).toEqual(
    expect.arrayContaining(["choice", "number", "order"]),
  );
});

for (const { path, task } of answerTasks) {
  test(`the ${task.type} task is answered from the keyboard`, async ({ page }) => {
    const card = taskCard(page, task);
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    if (task.type === "choice") {
      await tabTo(page, card.locator("input").first());
      await page.keyboard.press("Space");
    } else if (task.type === "input" || task.type === "number") {
      await tabTo(page, card.getByRole("textbox"));
      await page.keyboard.type(
        task.type === "number" ? String(task.answer) : (task.accept[0] ?? ""),
      );
    } else if (task.type === "order") {
      // The first item goes down to the end, one place per Enter, and focus stays on it: on its
      // "down" button, and on its "up" button once it is last.
      const [first = 0] = shuffledIndexes(task.items.length, task.id);
      const item = task.items[first] ?? "";
      await tabTo(page, card.getByRole("button", { name: `Ниже: ${item}`, exact: true }));
      for (let place = 1; place < task.items.length; place += 1) {
        await page.keyboard.press("Enter");
        const label = place < task.items.length - 1 ? `Ниже: ${item}` : `Выше: ${item}`;
        expect(await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))).toBe(
          label,
        );
      }
      await tabTo(page, card.getByRole("button", { name: "Проверить" }));
    }
    await page.keyboard.press("Enter");

    await expect(card.getByRole("status")).toContainText(/Верно!|Пока неверно/);
  });
}

test("the quiz is answered from the keyboard", async ({ page }) => {
  if (!firstPage) throw new Error("The course should have first-page.");
  const quiz = page.locator("form").filter({ has: page.getByRole("radiogroup") });

  await page.goto("/ru/tracks/web/first-page");
  await page.waitForLoadState("networkidle");

  for (const [index, question] of firstPage.quiz.entries()) {
    const shown = shuffledIndexes(question.options.length, `${firstPage.id}-${index}`);
    const position = shown.indexOf(question.correct);
    await tabTo(page, quiz.getByRole("radiogroup").nth(index).getByRole("radio").first());
    // Inside a group the arrow keys move and choose; Space chooses the radio that has focus.
    if (position === 0) await page.keyboard.press("Space");
    for (let step = 0; step < position; step += 1) await page.keyboard.press("ArrowDown");
  }
  await tabTo(page, quiz.getByRole("button", { name: /Проверить ответы/ }));
  await page.keyboard.press("Enter");

  await expect(quiz.getByRole("status")).toContainText("Без единой ошибки — отлично!");
});

test("help opens from the keyboard, and focus stays in the task", async ({ page }) => {
  const task = firstWebTask;
  if (task?.type !== "web") throw new Error("first-page should have an HTML task.");
  const card = taskCard(page, task);

  await page.goto("/ru/tracks/web/first-page");
  await page.waitForLoadState("networkidle");

  // Every hint, one at a time: the button that shows them goes away after the last one.
  for (const [index] of (task.hints ?? []).entries()) {
    await tabTo(page, card.getByRole("button", { name: /подсказка/i }));
    await page.keyboard.press("Enter");
    await expect(card.getByText(`Подсказка ${index + 1}`, { exact: true })).toBeVisible();
    expect(await card.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  }

  // A failed check offers the solution, behind a toggle.
  await tabTo(page, page.locator(`[id="${task.id}-html"]`));
  await page.keyboard.press("Control+Enter");
  const toggle = card.getByRole("button", { name: "Показать решение" });
  await tabTo(page, toggle);
  await page.keyboard.press("Enter");

  await expect(card.getByRole("button", { name: "Скрыть решение" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});
