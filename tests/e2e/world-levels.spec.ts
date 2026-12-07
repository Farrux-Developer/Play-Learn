// Playing a level: the mentor, the challenges solved in the editor, the hints and their price,
// the HUD, the drafts, and progress that arrives from another tab. In Russian, by mouse; the
// blocks panel and its keyboard are in world-blocks.spec.ts.

import { expect, type Page } from "@playwright/test";
import { test } from "@playwright/test";
import { worldsIn } from "@/content/worlds";
import type { Challenge, Level } from "@/content/world-schema";
import { emptyProgress } from "@/lib/progress/data";
import { ru } from "@/tests/e2e/helpers/site";

const web = worldsIn("ru")[0];
const [, styles, layout, variables, loops] = web.levels;
// A hint as the page shows it: its `code` is set in code, without the backticks.
const plain = (text: string) => text.replaceAll("`", "");
const levelUrl = (level: Level) => ru(`/play/web/${level.slug}`);
const badge = (page: Page) => page.getByRole("banner");
const panel = (page: Page) => page.getByRole("region", { name: "Ход уровня" });

function savedProgress(state: Partial<ReturnType<typeof emptyProgress>>): string {
  return JSON.stringify({
    state: { ...emptyProgress(), ...state, ownerId: null },
    version: 1,
  });
}

async function startWith(page: Page, progress: string) {
  await page.addInitScript((value) => {
    if (window.sessionStorage.getItem("seeded") !== null) return;
    window.sessionStorage.setItem("seeded", "1");
    window.localStorage.setItem("play-learn:progress", value);
  }, progress);
}

async function toChallenges(page: Page, level: Level) {
  await page.goto(levelUrl(level));
  await panel(page).getByRole("button", { name: "Сразу к задаче" }).click();
  await expect(
    panel(page).getByRole("heading", { name: `Задача 1. ${level.challenges[0].title}` }),
  ).toBeVisible();
}

function editorOf(page: Page, challenge: Challenge) {
  const part = challenge.kind === "web" ? challenge.editable : "editor";

  return panel(page).locator(`[id="${challenge.id}-${part}"]`);
}

async function solve(page: Page, challenge: Challenge) {
  if (challenge.kind === "blocks") throw new Error("Blocks are solved in world-blocks.spec.ts.");
  const solution =
    challenge.kind === "web" ? challenge.solution[challenge.editable] : challenge.solution;
  await editorOf(page, challenge).fill(solution);
  await panel(page).getByRole("button", { name: "Проверить", exact: true }).click();
  // A code check starts its compiler on the first press, which takes a while.
  await expect(panel(page).getByText("Все проверки пройдены!")).toBeVisible({ timeout: 30_000 });
}

async function winLevel(page: Page, level: Level) {
  await toChallenges(page, level);
  for (const [index, challenge] of level.challenges.entries()) {
    await solve(page, challenge);
    if (index < level.challenges.length - 1) {
      await panel(page).getByRole("button", { name: "Следующая задача" }).click();
    }
  }
  await expect(panel(page).getByText("Уровень пройден!")).toBeVisible();
}

test("the mentor speaks one beat at a time, and its try button changes the scene", async ({
  page,
}) => {
  await page.goto(levelUrl(variables));
  const [first, second] = variables.mentor;

  await expect(panel(page).getByText(first.text.slice(0, 30))).toBeVisible();
  await expect(panel(page).getByText(second.text.slice(0, 30))).toBeHidden();
  await expect(page.getByRole("status").filter({ hasText: /Шаг 1 из 6/ })).toBeVisible();

  await panel(page).getByRole("button", { name: "Далее" }).click();
  await expect(panel(page).getByText(second.text.slice(0, 30))).toBeVisible();
  await panel(page).getByRole("button", { name: "Далее" }).click();
  await panel(page).getByRole("button", { name: "Далее" }).click();

  await panel(page).getByRole("button", { name: 'buildBridge(2, "teal")' }).click();
  await expect(page.getByText("Мост: на месте 2 из 6 досок.")).toBeAttached();
});

test("each step takes focus to the start of the new panel", async ({ page }) => {
  await page.goto(levelUrl(variables));
  const [, second] = variables.mentor;

  await panel(page).getByRole("button", { name: "Далее" }).click();
  await expect(panel(page).getByText(second.text.slice(0, 30))).toBeVisible();
  await expect(page.locator(":focus")).toContainText(second.text.slice(0, 30));

  await panel(page).getByRole("button", { name: "Сразу к задаче" }).click();
  await expect(
    panel(page).getByRole("heading", { name: `Задача 1. ${variables.challenges[0].title}` }),
  ).toBeFocused();
});

test("levels 2 to 5 are won by typing their solutions, each for 60 XP", async ({ page }) => {
  test.setTimeout(120_000);
  let xp = 0;
  for (const [index, level] of [styles, layout, variables, loops].entries()) {
    await winLevel(page, level);
    xp += 60;
    await expect(badge(page).getByText(`${String(xp)} XP`)).toBeVisible();
    const onward = index < 3 ? "Следующий уровень" : "Вернуться к карте";
    await expect(panel(page).getByRole("link", { name: new RegExp(onward) })).toBeVisible();
  }

  await panel(page)
    .getByRole("link", { name: /Вернуться к карте/ })
    .click();
  await expect(page).toHaveURL(/\/ru\/play\/web$/);
});

test("the third hint asks first, and then the level gives 40 XP", async ({ page }) => {
  await toChallenges(page, styles);
  const [challenge] = styles.challenges;

  await panel(page).getByRole("button", { name: "Подсказка 1 из 3" }).click();
  await expect(panel(page).getByText(plain(challenge.hints[0]))).toBeVisible();
  await panel(page).getByRole("button", { name: "Подсказка 2 из 3" }).click();
  await expect(panel(page).getByText(plain(challenge.hints[1]))).toBeVisible();
  await expect(page.getByText(/Последняя подсказка: −20 XP/).first()).toBeVisible();

  await panel(page)
    .getByRole("button", { name: /Последняя подсказка/ })
    .click();
  const dialog = page.getByRole("dialog", { name: "Открыть последнюю подсказку?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Ещё подумаю" }).click();
  await expect(dialog).toBeHidden();
  await expect(panel(page).getByText(plain(challenge.hints[2]))).toBeHidden();

  await panel(page)
    .getByRole("button", { name: /Последняя подсказка/ })
    .click();
  await dialog.getByRole("button", { name: /Открыть за 20 XP/ }).click();
  await expect(panel(page).getByText(plain(challenge.hints[2]))).toBeVisible();

  await solve(page, challenge);
  await panel(page).getByRole("button", { name: "Следующая задача" }).click();
  await solve(page, styles.challenges[1]);
  await expect(badge(page).getByText("40 XP")).toBeVisible();
});

test("on a level already won, the third hint opens at once and costs nothing", async ({ page }) => {
  await startWith(
    page,
    savedProgress({ completedWorldLevels: { [styles.id]: "2026-12-06T10:00:00.000Z" } }),
  );
  await toChallenges(page, styles);
  await expect(badge(page).getByText("60 XP")).toBeVisible();
  const [challenge] = styles.challenges;

  for (const name of ["Подсказка 1 из 3", "Подсказка 2 из 3"]) {
    await panel(page).getByRole("button", { name }).click();
  }
  await panel(page)
    .getByRole("button", { name: /Последняя подсказка/ })
    .click();

  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(panel(page).getByText(plain(challenge.hints[2]))).toBeVisible();
  await expect(badge(page).getByText("60 XP")).toBeVisible();
});

test("drafts outlive a reload, and a change of language keeps the place too", async ({ page }) => {
  const [challenge] = variables.challenges;
  const draft = "let length = 6;\n";
  await toChallenges(page, variables);
  await editorOf(page, challenge).fill(draft);

  await page.reload();
  await panel(page).getByRole("button", { name: "Сразу к задаче" }).click();
  await expect(editorOf(page, challenge)).toHaveValue(draft);

  await page.getByRole("link", { name: "EN — English" }).click();
  await expect(page).toHaveURL(/\/en\/play\/web\/variables$/);
  // The level keeps its place: the learner is still at the task, now in English.
  await expect(
    page.getByRole("heading", { name: /^Task 1\./ }).filter({ visible: true }),
  ).toBeVisible();
  // The page left behind is kept, hidden, for the way back.
  await expect(page.locator(`[id="${challenge.id}-editor"]`).filter({ visible: true })).toHaveValue(
    draft,
  );
});

test("CSS that breaks the page keeps the scene sane and the panel usable", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await toChallenges(page, layout);
  const [challenge] = layout.challenges;
  const css = editorOf(page, challenge);

  for (const broken of [
    ".path { display: flex; gap: 48px;",
    ".path { width: -50px; display: flex; }",
    ".path { display: none; }",
  ]) {
    await css.fill(broken);
    await expect(page.getByRole("status").filter({ hasText: /Камни/ })).toBeAttached();
  }

  await solve(page, challenge);
  expect(errors).toEqual([]);
});

test("a level won in another tab shows in the HUD and frees the third hint", async ({
  page,
  context,
}) => {
  await toChallenges(page, styles);
  await expect(page.getByRole("status").filter({ hasText: "0 XP" })).toBeVisible();

  const other = await context.newPage();
  await other.goto(ru("/play"));
  await other.evaluate(
    (value) => {
      window.localStorage.setItem("play-learn:progress", value);
    },
    savedProgress({ completedWorldLevels: { [styles.id]: "2026-12-06T10:00:00.000Z" } }),
  );

  await expect(page.getByRole("status").filter({ hasText: "60 XP" })).toBeVisible();
  for (const name of ["Подсказка 1 из 3", "Подсказка 2 из 3"]) {
    await panel(page).getByRole("button", { name }).click();
  }
  await panel(page)
    .getByRole("button", { name: /Последняя подсказка/ })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(panel(page).getByText(plain(styles.challenges[0].hints[2]))).toBeVisible();
});

test("XP that falls after another tab's progress arrives shows without an error", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  const won = { [styles.id]: "2026-12-06T10:00:00.000Z" };
  await startWith(page, savedProgress({ completedWorldLevels: won }));
  await page.goto(levelUrl(styles));
  await expect(badge(page).getByText("60 XP")).toBeVisible();

  const other = await context.newPage();
  await other.goto(ru("/play"));
  await other.evaluate(
    (value) => {
      window.localStorage.setItem("play-learn:progress", value);
    },
    savedProgress({
      completedWorldLevels: won,
      openedHints: { [styles.challenges[0].id]: "2026-12-06T11:00:00.000Z" },
    }),
  );

  await expect(badge(page).getByText("40 XP")).toBeVisible();
  expect(errors).toEqual([]);
});
