import { expect, test } from "@playwright/test";
import { tourSlides } from "@/lib/tour";
import ru from "@/messages/ru.json";
import { saveMissions } from "@/tests/e2e/helpers/progress";

// What the site has of its own beside the games: the tour in a minute, the guide, the hidden
// things, the boards.

test.describe("the tour", () => {
  test("shows every slide, pauses, and gives the page back", async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/ru");
    await page.getByTestId("tour-open").filter({ visible: true }).click();
    const tour = page.getByTestId("tour");

    for (const { id } of tourSlides) {
      await expect(tour).toHaveAttribute("data-slide", id, { timeout: 15_000 });
      await expect(tour).toHaveAttribute("data-phase", "shown", { timeout: 30_000 });
      await page.keyboard.press("ArrowRight");
    }
    await expect(tour).toHaveAttribute("data-phase", "done", { timeout: 15_000 });
    await page.keyboard.press("Escape");
    await expect(tour).toHaveCount(0);
  });
});

test.describe("the guide", () => {
  test("helps when it is asked, and can be sent away for good", async ({ page }) => {
    await page.goto("/ru/play");
    await page.mouse.move(40, 40);
    const robot = page.getByTestId("guide-robot");
    await robot.click({ timeout: 20_000 });
    await expect(page.getByTestId("guide")).toContainText(ru.Guide.tips.hall.one);
    await page.getByRole("button", { name: ru.Guide.hide }).click();
    await expect(robot).toHaveCount(0);

    await page.reload();
    await page.mouse.move(60, 60);
    await expect(page.getByRole("button", { name: ru.Guide.call })).toBeVisible({
      timeout: 20_000,
    });
  });
});

test("the old code makes the guide dance", async ({ page }) => {
  await page.goto("/ru/play");
  await page.mouse.move(40, 40);
  await expect(page.getByTestId("guide-robot")).toBeVisible({ timeout: 20_000 });
  for (const key of [
    ...["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown"],
    ...["ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "KeyB", "KeyA"],
  ]) {
    await page.keyboard.press(key);
  }
  await expect(page.getByTestId("guide")).toContainText(ru.Guide.news.konami);
});

test("a hidden seed is found once and kept", async ({ page }) => {
  await page.goto("/ru/play");
  await page.mouse.move(40, 40);
  await expect(page.getByTestId("guide-robot")).toBeVisible({ timeout: 20_000 });
  await page.getByTestId("seed-hall").click();
  await expect(page.getByTestId("guide")).toContainText(ru.Guide.news.seed);
  const saved = () => page.evaluate(() => localStorage.getItem("play-learn:secrets") ?? "");
  await expect.poll(saved).toContain("hall");
});

test.describe("the board of a game", () => {
  test("takes a nickname, shows the result, and forgets it when asked", async ({ page }) => {
    await saveMissions(page, "forest", ["forest-sort"]);
    // The board's own storage is the server's; here only the page is judged.
    let entries: { name: string; done: number; seconds: number }[] = [];
    await page.route("**/api/leaders/ai*", async (route) => {
      const request = route.request();
      if (request.method() === "POST") {
        const claim = request.postDataJSON() as { name: string; done: number; seconds: number };
        entries = [{ name: claim.name, done: claim.done, seconds: claim.seconds }];
      }
      if (request.method() === "DELETE") entries = [];
      await route.fulfill({ json: { isShared: true, entries } });
    });
    await page.goto("/ru/game/ai");
    const board = page.getByTestId("leaders");
    await board.scrollIntoViewIfNeeded();
    await board.getByRole("textbox").fill("<b>");
    await board.getByRole("button", { name: ru.Leaders.join }).click();
    await expect(board).toContainText(ru.Leaders.badName);

    await board.getByRole("textbox").fill("Малика");
    await board.getByRole("button", { name: ru.Leaders.join }).click();
    await expect(board.getByTestId("board")).toContainText("Малика");
    await board.getByRole("button", { name: ru.Leaders.leave }).click();
    await expect(board.getByTestId("board")).toHaveCount(0);
  });

  test("works without the shared board", async ({ page, request }) => {
    const answer = await request.get("/api/leaders/web");
    expect(answer.status()).toBe(200);
    expect(await answer.json()).toEqual({ isShared: false });
    expect((await request.get("/api/leaders/unknown")).status()).toBe(404);

    await page.goto("/ru/game/web");
    await page.getByTestId("leaders").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("leaders")).toContainText(ru.Leaders.local);
  });
});
