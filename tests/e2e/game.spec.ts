import { expect, type Page, test } from "@playwright/test";
import { carousel, info } from "@/tests/e2e/helpers/islands";
import { saveGameProgress } from "@/tests/e2e/helpers/progress";

// The lobby of the islands' games: the carousel, "Play", and the islands still being built.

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

// A string only the Web game's chunk holds: the sketch's outline.
const WEB_GAME = "outline:2px dashed";

test("the lobby waits to download Three.js, and no game comes with it", async ({ page }) => {
  const downloaded = scriptsOf(page);
  await page.goto("/ru/game");
  await page.waitForLoadState("networkidle");

  expect(await downloaded("WebGLRenderer")).toBe(false);
  expect(await downloaded(WEB_GAME)).toBe(false);

  await page.mouse.move(20, 20);
  await expect(carousel(page)).toHaveAttribute("data-scene", "ready", { timeout: 20_000 });
  expect(await downloaded("WebGLRenderer")).toBe(true);
  expect(await downloaded(WEB_GAME)).toBe(false);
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
  expect(await downloaded(WEB_GAME)).toBe(false);

  await play.hover();
  await expect.poll(() => downloaded(WEB_GAME), { timeout: 15_000 }).toBe(true);
});

test("play flies into the web island and opens its game on the first stage", async ({ page }) => {
  await page.goto("/ru/game");
  await page.getByRole("button", { name: "Играть" }).click();
  await expect(page).toHaveURL(/\/ru\/game\/web\?stage=1$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Конструктор миров" })).toBeVisible();
  await expect(page.getByTestId("game-stage")).toHaveAttribute("data-stage", "1");
});

test("a stage won earlier shows in the header's XP, and play starts the next stage", async ({
  page,
}) => {
  await saveGameProgress(page, ["quest-web-1"]);
  await page.goto("/ru/game");

  await expect(page.getByRole("banner").getByText("40 XP")).toBeVisible();
  await expect(info(page).getByText("1 из 4 этапов")).toBeVisible();
  await expect(info(page).getByText("40 из 160 XP")).toBeVisible();
  await expect(page.getByText("Начнётся этап 2")).toBeVisible();
  await expect(page.getByText(/Первый шаг: пройден любой этап \(получен\)/)).toBeVisible();

  await page.getByRole("button", { name: "Играть" }).click();
  await expect(page).toHaveURL(/\/ru\/game\/web\?stage=2$/, { timeout: 15_000 });
  await expect(page.getByTestId("game-stage")).toHaveAttribute("data-stage", "2");
});

test("an island whose boss is beaten wears a crown, and play asks which stage", async ({
  page,
}) => {
  await saveGameProgress(page, ["quest-web-1", "quest-web-2", "quest-web-3", "quest-web-4"]);
  await page.goto("/ru/game");

  // The next island is recommended now; the beaten one is a step back.
  await expect(carousel(page)).toHaveAttribute("data-centre", "ai");
  await page.getByRole("button", { name: "Предыдущий остров" }).click();
  await expect(carousel(page)).toHaveAttribute("data-centre", "web");
  await expect(info(page).getByText("Босс побеждён")).toBeVisible();
  await expect(page.getByText(/Мастер Веба: .* \(получен\)/)).toBeVisible();
  await expect(page.getByText(/Все этапы пройдены/)).toBeVisible();

  await page.getByRole("button", { name: "Играть" }).click();
  const picker = page.getByRole("dialog", { name: "Какой этап сыграть?" });
  await expect(picker.getByRole("button", { name: /Босс.*Сломанная вёрстка/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(picker).toHaveCount(0);

  await page.getByRole("button", { name: "Играть" }).click();
  await picker.getByRole("button", { name: /Этап 2/ }).click();
  await expect(page).toHaveURL(/\/ru\/game\/web\?stage=2$/, { timeout: 15_000 });
});

test("an island whose game is being built says so and leads to its lessons", async ({ page }) => {
  await page.goto("/ru/game");
  await page.getByRole("button", { name: "Следующий остров" }).click();
  await page.getByRole("button", { name: "Следующий остров" }).click();
  await expect(carousel(page)).toHaveAttribute("data-centre", "backend");
  await expect(page.getByTestId("island-soon")).toBeVisible();
  await expect(page.getByRole("button", { name: "Играть" })).toHaveCount(0);
  await page.getByRole("link", { name: /Пока — уроки направления/ }).click();
  await expect(page).toHaveURL(/\/ru\/tracks\/backend$/);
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
