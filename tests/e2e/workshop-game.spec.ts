// World Workshop, the Game Dev island's game: every mission refuses its starter and is won with its
// solution in every language, the learner can set, place, order and play by hand, a game they build
// is published into a link that opens it, and the 3D workshop waits for the visitor.

import { type Page, expect, test } from "@playwright/test";
import { workshopWordsIn } from "@/content/games";
import { workshopMissions } from "@/content/games/workshop";
import type { WorkshopMission } from "@/content/workshop-schema";
import { rulesOf } from "@/lib/games/workshop/check";
import { deckLevel } from "@/lib/games/workshop/deck";
import { packScript, settingsOfStations, workshopDraftKey } from "@/lib/games/workshop/draft";
import { pilot, simulate } from "@/lib/games/workshop/engine";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import {
  checkMission,
  gameMessages,
  missionVerdict,
  openMission,
} from "@/tests/e2e/helpers/missions";
import { languages } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const at = (index: number) => ({ number: index + 1, id: workshopMissions[index].id });
const indexOf = (id: WorkshopMission["id"]) =>
  workshopMissions.findIndex((mission) => mission.id === id);

// What the learner would have saved after solving the mission.
function solved(mission: WorkshopMission): Record<string, string> {
  const key = workshopDraftKey(mission.id);
  if (mission.kind === "code") return { [key]: mission.solution };
  if (mission.kind === "boss") {
    const { pieces, start, flag, pilot: plan } = mission.sample;
    const level = deckLevel(mission.sample);
    const rules = rulesOf(
      mission.rules,
      settingsOfStations(() => false, {}, false),
    );
    const script = level && packScript(simulate(level, rules, pilot(plan)).script);

    return {
      [key]: JSON.stringify({ ...mission.solution, pieces, start, flag, script, isOwn: false }),
    };
  }

  return { [key]: JSON.stringify(mission.solution) };
}

for (const locale of languages) {
  test.describe(`every mission (${locale})`, () => {
    // The checks are under test here, not the scene, which has a test of its own.
    test.use({ reducedMotion: "reduce" });

    workshopMissions.forEach((mission, index) => {
      test(`${String(index + 1)}. ${mission.id}`, async ({ page }) => {
        await openMission(page, "workshop", locale, at(index));
        await checkMission(page, "workshop", locale);
        await expect(missionVerdict(page)).toHaveAttribute("data-state", "wrong", {
          timeout: 40_000,
        });

        await openMission(page, "workshop", locale, at(index), solved(mission));
        await checkMission(page, "workshop", locale);
        await expect(missionVerdict(page)).toHaveAttribute("data-state", "won", {
          timeout: 40_000,
        });
      });
    });
  });
}

test.describe("by hand", () => {
  test.use({ reducedMotion: "reduce" });
  const t = gameMessages.ru.workshop;
  const slide = async (page: Page, name: string, value: number) => {
    await page.getByRole("slider", { name: new RegExp(`^${name}`) }).fill(String(value));
  };

  test("gravity is set with the sliders, and the win is kept", async ({ page }) => {
    await openMission(page, "workshop", "ru", at(0));
    // The Earth is the third planet of the slider's, seven metres a second the ninth jump.
    await slide(page, t.knobs.gravity, 2);
    const jump = page.getByRole("slider", { name: new RegExp(`^${t.knobs.jump}`) });
    const most = Number(await jump.getAttribute("max"));
    for (let value = 0; value <= most; value += 1) {
      await jump.fill(String(value));
      if ((await jump.getAttribute("aria-valuetext"))?.startsWith("7 ")) break;
    }
    await checkMission(page, "workshop", "ru");
    await expect(missionVerdict(page)).toHaveAttribute("data-state", "won");
    await expect(page.getByTestId("mission-hud")).toContainText("Пройдено 1 из 15 миссий");
    await page.getByRole("button", { name: t.next }).click();
    await expect(page).toHaveURL(/\/ru\/game\/game-dev\?stage=2$/);
    await expect(page.locator("#mission-title")).toBeFocused();
  });

  test("the learner plays the level themselves, and leaves it with Escape", async ({ page }) => {
    const index = indexOf("workshop-friction");
    await openMission(page, "workshop", "ru", at(index), solved(workshopMissions[index]));
    await page.getByRole("button", { name: t.views.game }).click();
    const stage = page.getByTestId("stage");
    await expect(stage).toHaveAttribute("data-view", "game");
    await expect(stage).toBeFocused();
    // Off the far end of the platform is a fall, and the run begins again by itself.
    await page.keyboard.down("ArrowRight");
    await expect(stage).toHaveAttribute("data-ending", "lost", { timeout: 15_000 });
    await page.keyboard.up("ArrowRight");
    await expect(stage).not.toHaveAttribute("data-ending", /./, { timeout: 15_000 });
    await page.keyboard.press("Escape");
    await expect(stage).toHaveAttribute("data-view", "scene");
  });

  test("the tick's blocks move by keyboard", async ({ page }) => {
    await openMission(page, "workshop", "ru", at(indexOf("workshop-loop-order")));
    const blocks = page.getByTestId("tick-blocks").locator("li");
    const second = await blocks.nth(1).getAttribute("data-block");
    const handle = page.locator(`[data-handle="${second ?? ""}"]`);
    await handle.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
    await expect(blocks.first()).toHaveAttribute("data-block", second ?? "");
    await expect(handle).toBeFocused();
  });

  test("pieces are placed, picked up and removed by keyboard", async ({ page }) => {
    await openMission(page, "workshop", "ru", at(indexOf("workshop-rewards")));
    const grid = page.getByTestId("grid");
    const note = page.getByTestId("grid-note");
    await grid.focus();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
    await expect(note).toContainText(t.pieces.coin);
    await page.keyboard.press("Delete");
    await expect(note).toContainText(t.pieces.coin);
  });

  test("a game is built, published into a link, and the link opens it", async ({ page }) => {
    await openMission(page, "workshop", "ru", at(indexOf("workshop-time-boss")));
    await page.getByRole("button", { name: t.deck.example }).click();
    await page.getByRole("textbox", { name: t.publish.name }).fill("Прыг-скок <b>");
    await page.getByRole("button", { name: t.publish.publish }).click();
    const link = page.getByRole("textbox", { name: t.publish.link });
    await expect(link).toHaveValue(/\/ru\/game\/game-dev#play=/, { timeout: 20_000 });
    const address = await link.inputValue();

    await page.getByRole("button", { name: t.lag.start }).click();
    await expect(page.getByTestId("lag")).toContainText("1");

    await page.goto("about:blank");
    await page.goto(address);
    await expect(page.getByRole("heading", { name: /Прыг-скок <b>/ })).toBeVisible();
    await page.getByRole("button", { name: t.views.game }).first().click();
    await expect(page.getByTestId("stage").first()).toHaveAttribute("data-view", "game");
  });

  test("a broken link says so", async ({ page }) => {
    await page.goto("/ru/game/game-dev#play=nothing");
    await expect(page.getByText(t.publish.sharedBroken)).toBeVisible();
  });
});

test("the workshop waits for the visitor, then takes over from the picture", async ({ page }) => {
  test.slow();
  await openMission(page, "workshop", "ru", at(0));
  const world = page.getByTestId("world");
  await expect(world).toHaveAttribute("data-scene", "static");
  await page.mouse.move(20, 20);
  await expect(world).toHaveAttribute("data-scene", "ready", { timeout: 60_000 });
});

for (const theme of ["dark", "light"] as const) {
  for (const id of [
    "workshop-gravity",
    "workshop-loop-order",
    "workshop-rewards",
    "workshop-shader",
    "workshop-colliders",
    "workshop-time-boss",
  ] as const) {
    test(`${id} with its verdict passes the accessibility scan (${theme})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await startIn(page, theme);
      await openMission(page, "workshop", "ru", at(indexOf(id)));
      await checkMission(page, "workshop", "ru");
      await expect(missionVerdict(page)).toHaveAttribute("data-state", "wrong", {
        timeout: 20_000,
      });
      expect(await findAccessibilityProblems(page)).toEqual([]);
    });
  }
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page reads as the game's syllabus", async ({ page }) => {
    await page.goto("/ru/game/game-dev");
    await expect(page.getByRole("heading", { level: 1, name: "Мастерская Миров" })).toBeVisible();
    // The list of the missions unfolds without a script.
    await page.getByText("Все миссии", { exact: true }).click();
    const words = workshopWordsIn("ru");
    for (const { id } of workshopMissions) {
      await expect(
        page.getByRole("heading", { level: 3, name: words.missions[id].title, exact: true }),
      ).toBeVisible();
    }
  });
});
