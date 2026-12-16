// Neuro-Forest, the AI island's game: every mission refuses its starter and is won with its
// solution in every language, the networks train for real in a worker, the missions can be done by
// hand with the keyboard, a win is kept, and the 3D forest waits for the visitor.

import { expect, test } from "@playwright/test";
import type { Locale } from "next-intl";
import type { ForestMission } from "@/content/forest-schema";
import { forestWordsIn } from "@/content/games";
import { forestMissions } from "@/content/games/forest";
import { serialise, solutionOf } from "@/lib/games/forest/source";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import {
  checkMission,
  gameMessages,
  missionVerdict,
  openMission,
} from "@/tests/e2e/helpers/missions";
import { languages } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const at = (index: number) => ({ number: index + 1, id: forestMissions[index].id });

function solved(locale: Locale, mission: ForestMission): Record<string, string> {
  const cards = forestWordsIn(locale)[mission.id].oracle?.phrases;

  return { [`forest:${mission.id}`]: serialise(solutionOf(mission, cards)) };
}

for (const locale of languages) {
  test.describe(`every mission (${locale})`, () => {
    // The checks are under test here, not the scene, which has a test of its own.
    test.use({ reducedMotion: "reduce" });

    forestMissions.forEach((mission, index) => {
      test(`${String(index + 1)}. ${mission.id}`, async ({ page }) => {
        await openMission(page, "forest", locale, at(index));
        await checkMission(page, "forest", locale);
        await expect(missionVerdict(page)).toHaveAttribute("data-state", /^(wrong|stopped)$/, {
          timeout: 20_000,
        });

        await openMission(page, "forest", locale, at(index), solved(locale, mission));
        await checkMission(page, "forest", locale);
        await expect(missionVerdict(page)).toHaveAttribute("data-state", "won", {
          timeout: 20_000,
        });
      });
    });
  });
}

test.describe("by hand", () => {
  test.use({ reducedMotion: "reduce" });
  const t = gameMessages.ru.forest;

  test("the berries are sorted with the keyboard alone, and the win is kept", async ({ page }) => {
    const [first] = forestMissions;
    if (first.kind !== "label") throw new Error("The first mission sorts berries.");
    await openMission(page, "forest", "ru", at(0));
    await page.getByRole("group", { name: t.berries }).getByRole("button").first().focus();
    for (const basket of first.solution) await page.keyboard.press(basket === 1 ? "e" : "p");
    await checkMission(page, "forest", "ru");
    await expect(missionVerdict(page)).toHaveAttribute("data-state", "won");
    await expect(page.getByTestId("mission-hud")).toContainText("Пройдено 1 из 15 миссий");

    await page.getByRole("button", { name: t.next }).click();
    await expect(page).toHaveURL(/\/ru\/game\/ai\?stage=2$/);
    await expect(page.locator("#mission-title")).toBeFocused();

    // Opened again without a mission in the address: the first one not done.
    await page.goto("/ru/game/ai");
    await expect(page.getByTestId("forest-game")).toHaveAttribute(
      "data-mission",
      forestMissions[1].id,
    );
  });

  test("the code under the hood follows the sliders", async ({ page }) => {
    const index = forestMissions.findIndex(({ kind }) => kind === "line");
    await openMission(page, "forest", "ru", at(index));
    const hood = page.getByTestId("code-hood");
    await hood.locator("summary").click();
    const before = await hood.locator("code").innerText();
    await page.getByRole("slider", { name: t.slope }).press("ArrowRight");
    await expect(hood.locator("code")).not.toHaveText(before);
  });
});

test("the forest waits for the visitor, then takes over from the picture", async ({ page }) => {
  test.slow();
  await openMission(page, "forest", "ru", at(0));
  const world = page.getByTestId("world");
  await expect(world).toHaveAttribute("data-scene", "static");
  await page.mouse.move(20, 20);
  await expect(world).toHaveAttribute("data-scene", "ready", { timeout: 60_000 });
});

for (const theme of ["dark", "light"] as const) {
  test(`a mission with its verdict passes the accessibility scan (${theme})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await startIn(page, theme);
    await openMission(page, "forest", "ru", at(0));
    await checkMission(page, "forest", "ru");
    await expect(missionVerdict(page)).toHaveAttribute("data-state", "wrong");
    expect(await findAccessibilityProblems(page)).toEqual([]);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page reads as the game's syllabus", async ({ page }) => {
    await page.goto("/ru/game/ai");
    await expect(page.getByRole("heading", { level: 1, name: "Нейро-Лес" })).toBeVisible();
    // The list of the missions unfolds without a script.
    await page.getByText("Все миссии", { exact: true }).click();
    const words = forestWordsIn("ru");
    for (const { id } of forestMissions) {
      await expect(
        page.getByRole("heading", { level: 3, name: words[id].title, exact: true }),
      ).toBeVisible();
    }
  });
});
