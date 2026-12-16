// Warehouse-Server, the Backend island's game: every mission refuses its starter and is won with
// its solution in every language, the shifts run for real in a worker, a mission can be done by
// hand, a win is kept, and the 3D warehouse waits for the visitor.

import { expect, test } from "@playwright/test";
import { warehouseWordsIn } from "@/content/games";
import { warehouseMissions } from "@/content/games/warehouse";
import type { WarehouseMission } from "@/content/warehouse-schema";
import { serialiseDraft, warehouseDraftKey } from "@/lib/games/warehouse/draft";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import {
  checkMission,
  gameMessages,
  missionVerdict,
  openMission,
} from "@/tests/e2e/helpers/missions";
import { languages } from "@/tests/e2e/helpers/site";
import { startIn } from "@/tests/e2e/helpers/theme";

const at = (index: number) => ({ number: index + 1, id: warehouseMissions[index].id });

const solved = (mission: WarehouseMission): Record<string, string> => ({
  [warehouseDraftKey(mission.id)]:
    mission.kind === "sql" || mission.kind === "race"
      ? mission.solution
      : serialiseDraft(mission.solution),
});

for (const locale of languages) {
  test.describe(`every mission (${locale})`, () => {
    // The checks are under test here, not the scene, which has a test of its own.
    test.use({ reducedMotion: "reduce" });

    warehouseMissions.forEach((mission, index) => {
      test(`${String(index + 1)}. ${mission.id}`, async ({ page }) => {
        await openMission(page, "warehouse", locale, at(index));
        await checkMission(page, "warehouse", locale);
        await expect(missionVerdict(page)).toHaveAttribute("data-state", "wrong", {
          timeout: 20_000,
        });

        await openMission(page, "warehouse", locale, at(index), solved(mission));
        await checkMission(page, "warehouse", locale);
        await expect(missionVerdict(page)).toHaveAttribute("data-state", "won", {
          timeout: 20_000,
        });
      });
    });
  });
}

test.describe("by hand", () => {
  test.use({ reducedMotion: "reduce" });
  const t = gameMessages.ru.warehouse;

  test("the first gate is placed and given its route, and the win is kept", async ({ page }) => {
    await openMission(page, "warehouse", "ru", at(0));
    await page.getByTestId("place-gate").click();
    await expect(page.getByTestId("inspector")).toHaveAttribute("data-node", "gate");
    await page.getByRole("button", { name: t.inspector.addRoute }).click();
    await page.getByRole("textbox", { name: t.inspector.routePath }).fill("/users");

    await page.getByTestId("run-shift").click();
    const player = page.getByTestId("shift-player");
    await expect(player.getByText("2xx: 3", { exact: true })).toBeVisible();
    await expect(player.getByText("4xx: 4", { exact: true })).toBeVisible();

    await checkMission(page, "warehouse", "ru");
    await expect(missionVerdict(page)).toHaveAttribute("data-state", "won");
    await expect(page.getByTestId("mission-hud")).toContainText("Пройдено 1 из 16 миссий");

    await page.getByRole("button", { name: t.next }).click();
    await expect(page).toHaveURL(/\/ru\/game\/backend\?stage=2$/);
    await expect(page.locator("#mission-title")).toBeFocused();
  });

  test("Delete takes a machine off its pad", async ({ page }) => {
    const index = warehouseMissions.findIndex(({ id }) => id === "warehouse-queue");
    await openMission(page, "warehouse", "ru", at(index));
    const place = page.getByTestId("place-w2");
    await expect(place).toContainText(t.machines.worker);
    await place.press("Delete");
    await expect(place).toContainText("пусто");
  });

  test("a shelf opens as a table", async ({ page }) => {
    const index = warehouseMissions.findIndex(({ id }) => id === "warehouse-select");
    await openMission(page, "warehouse", "ru", at(index));
    const shelf = page.getByTestId("shelf-customers");
    await shelf.locator("summary").click();
    await expect(shelf.getByRole("cell", { name: "Gulnora" })).toBeVisible({ timeout: 20_000 });
  });
});

test("the warehouse waits for the visitor, then takes over from the picture", async ({ page }) => {
  test.slow();
  await openMission(page, "warehouse", "ru", at(0));
  const world = page.getByTestId("world");
  await expect(world).toHaveAttribute("data-scene", "static");
  await page.mouse.move(20, 20);
  await expect(world).toHaveAttribute("data-scene", "ready", { timeout: 60_000 });
});

for (const theme of ["dark", "light"] as const) {
  for (const id of ["warehouse-routes", "warehouse-select", "warehouse-transaction"]) {
    test(`${id} with its verdict passes the accessibility scan (${theme})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await startIn(page, theme);
      const index = warehouseMissions.findIndex((mission) => mission.id === id);
      await openMission(page, "warehouse", "ru", at(index));
      await checkMission(page, "warehouse", "ru");
      await expect(missionVerdict(page)).toHaveAttribute("data-state", "wrong");
      expect(await findAccessibilityProblems(page)).toEqual([]);
    });
  }
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page reads as the game's syllabus", async ({ page }) => {
    await page.goto("/ru/game/backend");
    await expect(page.getByRole("heading", { level: 1, name: "Склад-Сервер" })).toBeVisible();
    // The list of the missions unfolds without a script.
    await page.getByText("Все миссии", { exact: true }).click();
    const words = warehouseWordsIn("ru");
    for (const { id } of warehouseMissions) {
      await expect(
        page.getByRole("heading", { level: 3, name: words[id].title, exact: true }),
      ).toBeVisible();
    }
  });
});
