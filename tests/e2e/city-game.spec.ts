// Coder City, the Web island's game: every mission is done in every language by writing its
// solution, no starter is accepted, a mission done is kept and counted, the city's
// scene waits for the visitor, and the page reads as the game's syllabus without JavaScript.

import { expect, type Page, test } from "@playwright/test";
import type { Locale } from "next-intl";
import type { CityMission } from "@/content/city-schema";
import { cityMissions } from "@/content/games/city";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import { languages } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const words = { uz, ru, en };

const verdict = (page: Page) => page.getByTestId("mission-verdict");

async function open(page: Page, locale: Locale, number: number) {
  await page.goto(`/${locale}/game/web?stage=${String(number)}`);
  const mission = cityMissions[number - 1];
  await expect(page.getByTestId("city-game")).toHaveAttribute("data-mission", mission.id, {
    timeout: 20_000,
  });
}

async function check(page: Page, locale: Locale) {
  await page.getByRole("button", { name: words[locale].Game.city.check, exact: true }).click();
}

// What the learner writes to solve a mission, by the id of its editor.
function solutionOf(mission: CityMission): Record<string, string> {
  if (mission.kind === "code") return { [mission.language]: mission.solution };

  return Object.fromEntries(mission.edits.map((part) => [part, mission.solution[part]]));
}

for (const locale of languages) {
  test.describe(`every mission (${locale})`, () => {
    // The checks are under test here, not the scene (it has a test of its own): without it, a
    // software-rendered canvas does not compete with the sandbox's worker for the processor.
    test.use({ reducedMotion: "reduce" });

    cityMissions.forEach((mission, index) => {
      test(`${String(index + 1)}. ${mission.id}: the starter is refused, the solution wins`, async ({
        page,
      }) => {
        // A code mission's first check starts the compiler, which takes a while.
        test.slow(mission.kind === "code");
        await open(page, locale, index + 1);

        await check(page, locale);
        // The first code check of a visit waits for the compiler, which the sandbox allows 60 s.
        await expect(verdict(page)).toHaveAttribute("data-state", /^(wrong|stopped)$/, {
          timeout: 60_000,
        });

        for (const [part, text] of Object.entries(solutionOf(mission))) {
          await page.locator(`[id="city-editor-${part}"]`).fill(text);
        }
        await check(page, locale);
        await expect(verdict(page)).toHaveAttribute("data-state", "won", { timeout: 30_000 });
        await expect(page.getByTestId("checklist").locator("li[data-met=false]")).toHaveCount(0);
      });
    });
  });
}

test("the original city map and optional guidance keep handwritten drafts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "ru", 1);
  const hud = page.getByTestId("city-hud");
  const help = hud.getByRole("checkbox", { name: ru.Game.city.guided });
  await expect(help).not.toBeChecked();
  const editor = page.locator("#city-editor-html");
  const draft = "<header>Мой город</header>\n<main></main>";
  await editor.fill(draft);
  await expect(page.getByTestId("city")).toHaveAttribute("data-buildings", "2");
  await help.check();
  await expect(page.getByTestId("first-moves")).toBeVisible();
  await expect(editor).toHaveValue(draft);
  await help.uncheck();
  await expect(page.getByTestId("first-moves")).toHaveCount(0);
  const missions = hud.getByRole("button");
  await missions.last().click();
  await expect(page.getByTestId("troll-state")).toBeVisible();
  await missions.first().click();
  await expect(editor).toHaveValue(draft);
  await page.reload();
  await expect(editor).toHaveValue(draft);
  await expect(help).not.toBeChecked();
});

test("a mission done is kept, counted, and leads to the next", async ({ page }) => {
  await open(page, "ru", 1);
  await expect(page.getByTestId("mission-hud")).toContainText("Пройдено 0 из 16 миссий");
  const [first] = cityMissions;
  for (const [part, text] of Object.entries(solutionOf(first))) {
    await page.locator(`[id="city-editor-${part}"]`).fill(text);
  }
  // The checklist ticks while the learner types, before any check.
  await expect(page.getByTestId("checklist").locator("li[data-met=true]")).toHaveCount(3);
  await check(page, "ru");
  await expect(verdict(page)).toHaveAttribute("data-state", "won");
  await expect(page.getByTestId("mission-hud")).toContainText("Пройдено 1 из 16 миссий");

  await page.getByRole("button", { name: "Следующая миссия" }).click();
  await expect(page).toHaveURL(/\/ru\/game\/web\?stage=2$/);
  await expect(page.getByRole("heading", { level: 2, name: "Улицы и кварталы" })).toBeFocused();

  // Opened again without a mission in the address: the first one not done.
  await page.goto("/ru/game/web");
  await expect(page.getByTestId("city-game")).toHaveAttribute("data-mission", "city-streets");
});

test("a mission can be won by pressing pieces of code, and says what was learnt", async ({
  page,
}) => {
  await open(page, "ru", 1);
  await page.getByRole("checkbox", { name: ru.Game.city.guided }).check();
  await expect(page.getByTestId("steps").getByRole("listitem")).toHaveCount(3);
  const pieces = page.getByTestId("pieces");
  await pieces.getByRole("button", { name: "<footer></footer>" }).click();
  await check(page, "ru");
  // The verdict names what is missing, and hints at nothing else.
  await expect(verdict(page)).toContainText("Есть один <main> на верхнем уровне.");

  await page.locator('[id="city-editor-html"]').press("Control+Home");
  await pieces.getByRole("button", { name: "<main></main>" }).click();
  await expect(page.locator('[id="city-editor-html"]')).toHaveValue(
    /<header><\/header>\s*<main><\/main>\s*<footer><\/footer>/,
  );
  await check(page, "ru");
  await expect(verdict(page)).toHaveAttribute("data-state", "won");
  await expect(page.getByTestId("learned")).toContainText("Чему вы научились");
});

test("a click in the city is the learner's own: the traffic light turns green", async ({
  page,
}) => {
  test.slow();
  const number = cityMissions.findIndex((mission) => mission.id === "city-traffic-light") + 1;
  await open(page, "ru", number);
  const mission = cityMissions[number - 1];
  if (mission.kind !== "code") throw new Error("The traffic light is a code mission.");
  await page.locator(`[id="city-editor-${mission.language}"]`).fill(mission.solution);
  await page.getByRole("button", { name: "Запустить" }).click();
  await expect(page.getByText(ru.Game.city.notRun)).toHaveCount(0, { timeout: 60_000 });
  await page.getByRole("button", { name: "Щёлкнуть по светофору" }).click();
  await expect(verdict(page)).not.toHaveAttribute("data-state", "stopped");
});

test("the city's scene waits for the visitor, then takes over from the picture", async ({
  page,
}) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.push(response.text().catch(() => ""));
    }
  });
  await open(page, "ru", 1);
  await page.waitForLoadState("networkidle");
  const city = page.getByTestId("city");
  await expect(city).toHaveAttribute("data-scene", "static");
  expect((await Promise.all(scripts)).some((source) => source.includes("WebGLRenderer"))).toBe(
    false,
  );

  await page.mouse.move(20, 20);
  await expect(city).toHaveAttribute("data-scene", "ready", { timeout: 20_000 });
});

// In real time: under Playwright's fake clock this line read empty after the first attack, though
// the page shows it in real time.
test("the Chaos Troll strikes every twenty seconds, and can be paused", async ({ page }) => {
  test.setTimeout(120_000);
  await open(page, "ru", cityMissions.length);
  const state = page.getByTestId("troll-state");
  await expect(state).toContainText("набирается сил");
  await expect(state).toContainText("участок сужается", { timeout: 30_000 });

  await page.getByRole("checkbox", { name: "Остановить атаки" }).check();
  // Past the moment the second attack would come: the troll stays still.
  await page.waitForTimeout(22_000);
  await expect(state).toContainText("участок сужается");
});

for (const theme of ["dark", "light"] as const) {
  test(`a mission with its checklist and verdict passes the accessibility scan (${theme})`, async ({
    page,
  }) => {
    await startIn(page, theme);
    await open(page, "ru", 4);
    await check(page, "ru");
    await expect(verdict(page)).toHaveAttribute("data-state", "wrong");
    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page reads as the game's syllabus, with the city's picture", async ({ page }) => {
    await page.goto("/ru/game/web");
    await expect(page.getByRole("heading", { level: 1, name: "Сити Кодеров" })).toBeVisible();
    // The list of the missions unfolds without a script.
    await page.getByText("Все миссии", { exact: true }).click();
    await expect(page.getByRole("heading", { level: 3, name: "Фундамент" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "Хаос-Тролль" })).toBeVisible();
  });
});

test("practice offers help, solo hides it and skipping keeps solo without awarding progress", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "ru", 1);
  const help = page.getByRole("checkbox", { name: ru.Game.city.guided });
  await help.check();
  await expect(page.getByText(ru.GameKit.practice)).toBeVisible();
  await check(page, "ru");
  await expect(page.getByTestId("coach")).toBeVisible({ timeout: 20000 });
  await help.uncheck();
  await expect(page.getByTestId("coach")).toHaveCount(0);
  await page.getByRole("button", { name: ru.GameKit.skipStage, exact: true }).click();
  await expect(page.getByTestId("city-game")).toHaveAttribute("data-mission", cityMissions[1].id);
  await expect(help).not.toBeChecked();
  await expect(page.getByTestId("mission-hud")).toContainText("Пройдено 0 из");
});

test("presenting the 3D city in full screen keeps the learner's page", async ({ page }) => {
  await open(page, "uz", 1);
  await page.locator("#city-editor-html").fill("<header></header>\n<main></main>");
  await expect(page.getByTestId("city")).toHaveAttribute("data-buildings", "2");
  await page.getByRole("button", { name: uz.GameKit.expandScene }).click({ timeout: 20000 });
  await expect(page.locator('[data-testid="city"]:fullscreen')).toBeVisible();
  await page.getByRole("button", { name: uz.GameKit.shrinkScene }).click();
  await expect(page.locator(":fullscreen")).toHaveCount(0);
  await expect(page.getByTestId("city")).toHaveAttribute("data-buildings", "2");
});
