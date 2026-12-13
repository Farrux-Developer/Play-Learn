import { expect, type Page, test } from "@playwright/test";
import { carousel, info } from "@/tests/e2e/helpers/islands";
import { cityMissionIds } from "@/content/games/city";
import { saveCityProgress, saveGameProgress } from "@/tests/e2e/helpers/progress";

// The lobby of the islands' games: the carousel and "Play".

// Collects the scripts the page downloads, to ask whether one holds a marker.
function scriptsOf(page: Page) {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.push(response.text().catch(() => ""));
    }
  });

  return async (marker: string) =>
    (await Promise.all(scripts)).some((source) => source.includes(marker));
}

// Strings only one game holds: Neuro-Pet Trainer's chunk, and Coder City's, which is its page's own.
const AI_GAME = "pet-stats";
const CITY_GAME = "city-hud";

test("the lobby waits to download Three.js, and no game comes with it", async ({ page }) => {
  const downloaded = scriptsOf(page);
  await page.goto("/ru/game");
  await page.waitForLoadState("networkidle");

  expect(await downloaded("WebGLRenderer")).toBe(false);
  expect(await downloaded(AI_GAME)).toBe(false);
  expect(await downloaded(CITY_GAME)).toBe(false);

  await page.mouse.move(20, 20);
  await expect(carousel(page)).toHaveAttribute("data-scene", "ready", { timeout: 20_000 });
  expect(await downloaded("WebGLRenderer")).toBe(true);
  expect(await downloaded(AI_GAME)).toBe(false);
  expect(await downloaded(CITY_GAME)).toBe(false);
  expect(await downloaded("rapier")).toBe(false);
});

test("the island's game starts loading when the pointer reaches the play button", async ({
  page,
}) => {
  const downloaded = scriptsOf(page);
  await page.goto("/ru/game");
  const play = page.getByRole("button", { name: "Играть" });
  // The button waits for the saved progress and settings, and a disabled button gets no hover.
  await expect(play).toBeEnabled();
  await page.getByRole("button", { name: "Следующий остров" }).click();
  await expect(carousel(page)).toHaveAttribute("data-centre", "ai");
  expect(await downloaded(AI_GAME)).toBe(false);

  await play.hover();
  await expect.poll(() => downloaded(AI_GAME), { timeout: 15_000 }).toBe(true);
});

test("play flies into the web island and opens Coder City on its first mission", async ({
  page,
}) => {
  await page.goto("/ru/game");
  await expect(info(page).getByText("16 миссий")).toBeVisible();
  await page.getByRole("button", { name: "Играть" }).click();
  await expect(page).toHaveURL(/\/ru\/game\/web\?stage=1$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Сити Кодеров" })).toBeVisible();
  await expect(page.getByTestId("city-game")).toHaveAttribute("data-mission", "city-foundations");
});

test("a stage won earlier shows in the island's progress, and play starts the next stage", async ({
  page,
}) => {
  await saveGameProgress(page, ["quest-ai-1"]);
  await page.goto("/ru/game");

  // The island played last is in the centre.
  await expect(carousel(page)).toHaveAttribute("data-centre", "ai");
  await expect(info(page).getByText("1 из 4 этапов")).toBeVisible();
  await expect(page.getByText("Начнётся этап 2")).toBeVisible();
  // No points and no badges: the lobby counts stages, and that is all.
  await expect(page.getByRole("main")).not.toContainText("XP");

  await page.getByRole("button", { name: "Играть" }).click();
  await expect(page).toHaveURL(/\/ru\/game\/ai\?stage=2$/, { timeout: 15_000 });
  await expect(page.getByTestId("game-stage")).toHaveAttribute("data-stage", "2");
});

test("a mission of Coder City counts missions, and play starts the next one", async ({ page }) => {
  await saveCityProgress(page, ["city-foundations"]);
  await page.goto("/ru/game");

  await expect(carousel(page)).toHaveAttribute("data-centre", "web");
  await expect(info(page).getByText("1 из 16 миссий")).toBeVisible();
  await expect(page.getByText("Начнётся с миссии 2")).toBeVisible();

  await page.getByRole("button", { name: "Играть" }).click();
  await expect(page).toHaveURL(/\/ru\/game\/web\?stage=2$/, { timeout: 15_000 });
  await expect(page.getByTestId("city-game")).toHaveAttribute("data-mission", "city-streets");
});

test("an island whose boss is beaten wears a crown, and play asks which stage", async ({
  page,
}) => {
  await saveCityProgress(page, cityMissionIds);
  await page.goto("/ru/game");

  // The next island is recommended now; the beaten one is a step back.
  await expect(carousel(page)).toHaveAttribute("data-centre", "ai");
  await page.getByRole("button", { name: "Предыдущий остров" }).click();
  await expect(carousel(page)).toHaveAttribute("data-centre", "web");
  await expect(info(page).getByText("Босс побеждён")).toBeVisible();
  await expect(page.getByText(/Все этапы пройдены/)).toBeVisible();

  await page.getByRole("button", { name: "Играть" }).click();
  const picker = page.getByRole("dialog", { name: "Какой этап сыграть?" });
  await expect(picker.getByRole("button", { name: /Босс.*Хаос-Тролль/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(picker).toHaveCount(0);

  await page.getByRole("button", { name: "Играть" }).click();
  await picker.getByRole("button", { name: /Миссия 2\b/ }).click();
  await expect(page).toHaveURL(/\/ru\/game\/web\?stage=2$/, { timeout: 15_000 });
});

test("the last island plays Physics Lab", async ({ page }) => {
  await page.goto("/ru/game");
  await page.getByRole("button", { name: "Предыдущий остров" }).click();
  await expect(carousel(page)).toHaveAttribute("data-centre", "game-dev");
  await expect(page.getByTestId("island-soon")).toHaveCount(0);
  await page.getByRole("button", { name: "Играть" }).click();
  await expect(page).toHaveURL(/\/ru\/game\/game-dev\?stage=1$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Лаборатория физики" })).toBeVisible();
});

test("effects are off for a visitor who prefers less motion, and the choice is kept", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ru/game");
  const effects = page.getByRole("checkbox", { name: /Эффекты/ });
  await expect(effects).not.toBeChecked();

  await effects.check();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: /Эффекты/ })).toBeChecked();
});
