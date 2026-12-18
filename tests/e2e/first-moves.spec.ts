import { expect, test, type Page } from "@playwright/test";
import uz from "@/messages/uz.json";

test.use({ hasTouch: true, reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

async function start(page: Page, game: string) {
  await page.goto(`/uz/game/${game}?stage=1`);
  if (game === "web") await page.getByRole("checkbox", { name: uz.Game.city.guided }).check();
  await expect(page.getByTestId("first-moves")).toBeVisible({ timeout: 20000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
}
const move = (page: Page, index: number) => page.locator(`[data-move="${String(index)}"]`);
const tasks = [
  { game: "web", choices: [0, 0] },
  { game: "ai", choices: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1] },
  { game: "backend", choices: [0, 1] },
  { game: "game-dev", choices: [1, 1] },
];

for (const { game, choices } of tasks) {
  test(`${game} can be learned by touch without typing`, async ({ page }) => {
    await start(page, game);
    if (game === "ai") {
      await move(page, 1).click();
      await expect(page.getByTestId("first-moves")).toContainText(uz.GameKit.mistake);
    }
    for (const choice of choices) await move(page, choice).tap();
    await expect(page.getByTestId("first-moves")).toContainText(uz.GameKit.ready);
    await expect(page.getByTestId("mission-verdict")).not.toHaveAttribute("data-state", "won");
    await page.locator("[data-check]").click();
    await expect(page.getByTestId("mission-verdict")).toHaveAttribute("data-state", "won", {
      timeout: 20000,
    });
  });
}

test("a failed check offers one real move, leaves checking to the learner and respects solo mode", async ({
  page,
}) => {
  await start(page, "web");
  await page.locator("[data-check]").click();
  const guide = page.getByTestId("guide");
  await guide.getByRole("button", { name: uz.Guide.showStep }).click();
  await expect(move(page, 0)).toBeFocused();
  await page.getByTestId("guide-robot").click();
  await guide.getByRole("button", { name: uz.Guide.takeStep }).click();
  await expect(page.locator("#city-editor-html")).toHaveValue("<header></header>\n<main></main>\n");
  await expect(page.getByTestId("first-moves")).toContainText("1 / 2");
  await page.getByRole("checkbox", { name: uz.Game.city.guided }).uncheck();
  await expect(page.getByTestId("first-moves")).toHaveCount(0);
  await page.getByTestId("guide-robot").click();
  await expect(guide.getByRole("button", { name: uz.Guide.takeStep })).toHaveCount(0);
});

test("the next mission lets the robot uncover a hint without taking over the editor", async ({
  page,
}) => {
  await page.goto("/uz/game/web?stage=2");
  await expect(page.getByTestId("city-game")).toHaveAttribute("data-mission", "city-streets", {
    timeout: 20000,
  });
  await page.getByRole("checkbox", { name: uz.Game.city.guided }).check();
  const editor = page.locator("#city-editor-html");
  const before = await editor.inputValue();
  await page.mouse.move(35, 30);
  await page.getByTestId("guide-robot").click();
  const guide = page.getByTestId("guide");
  await expect(guide.getByRole("button", { name: uz.Guide.takeStep })).toHaveCount(0);
  await guide.getByRole("button", { name: uz.Guide.openHint }).click();
  await expect(page.locator("li[tabindex='-1']:focus")).toBeVisible();
  await expect(editor).toHaveValue(before);
});
