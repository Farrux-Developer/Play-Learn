import { type Page, expect, test } from "@playwright/test";
import { carousel, info } from "@/tests/e2e/helpers/islands";

// The lobby's "Choose your island": a carousel of the four islands, and the panel under it.

async function open(page: Page, path = "/ru/game") {
  await page.goto(path);
  // The panel shows its progress once saved progress is read; the carousel answers from then on.
  await expect(info(page).getByRole("progressbar")).toBeVisible();
}

test("the arrow keys move the carousel round, and the panel and the live region follow", async ({
  page,
}) => {
  await open(page);
  await carousel(page).focus();

  await page.keyboard.press("ArrowRight");
  await expect(carousel(page)).toHaveAttribute("data-centre", "ai");
  await expect(info(page).getByRole("heading", { name: "Остров ИИ" })).toBeVisible();
  await expect(info(page).getByText("Сложность: средняя")).toBeVisible();
  await expect(page.getByText("Остров ИИ: остров 2 из 4")).toBeAttached();

  // From the first island, a step back is the last one.
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(carousel(page)).toHaveAttribute("data-centre", "game-dev");
  await expect(info(page).getByRole("heading", { name: "Остров Геймдева" })).toBeVisible();
});

test("the buttons at the sides are a finger's size and move one island at a time", async ({
  page,
}) => {
  await open(page);
  const next = page.getByRole("button", { name: "Следующий остров" });
  const previous = page.getByRole("button", { name: "Предыдущий остров" });
  for (const button of [next, previous]) {
    const box = await button.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.width).toBeGreaterThanOrEqual(44);
  }

  await next.click();
  await next.click();
  await expect(carousel(page)).toHaveAttribute("data-centre", "backend");
  await previous.click();
  await expect(carousel(page)).toHaveAttribute("data-centre", "ai");
});

test("a drag snaps to the next island, and a click on a neighbour brings it to the centre", async ({
  page,
}) => {
  await open(page);
  const box = await carousel(page).boundingBox();
  if (!box) throw new Error("The carousel is not on screen.");
  const y = box.y + box.height / 2;

  // A short, quick drag to the left: the inertia carries it on to the next island.
  await page.mouse.move(box.x + box.width * 0.6, y);
  await page.mouse.down();
  for (let step = 1; step <= 5; step += 1) {
    await page.mouse.move(box.x + box.width * (0.6 - step * 0.025), y);
  }
  await page.mouse.up();
  await expect(carousel(page)).toHaveAttribute("data-centre", "ai");

  // A drag that does not get far enough, slowly, comes back. It starts once the spring has come to
  // rest: a carousel caught in motion snaps to wherever it is let go.
  await page.waitForTimeout(1500);
  await page.mouse.move(box.x + box.width * 0.5, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.45, y, { steps: 5 });
  await page.waitForTimeout(200);
  await page.mouse.up();
  await expect(carousel(page)).toHaveAttribute("data-centre", "ai");

  await page.mouse.click(box.x + box.width * 0.15, y);
  await expect(carousel(page)).toHaveAttribute("data-centre", "web");
});

test("the islands come alive on one canvas, without the game's physics", async ({ page }) => {
  await open(page);
  await page.mouse.move(20, 20);
  await expect(carousel(page)).toHaveAttribute("data-scene", "ready", { timeout: 20_000 });
  await expect(page.locator("canvas")).toHaveCount(1);
  // The pictures stay underneath, for the moment the scene gives way.
  await expect(carousel(page).locator("[data-slide]")).toHaveCount(4);
});

test("under reduced motion the pictures stay and the carousel jumps", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await page.mouse.move(20, 20);
  await page.waitForTimeout(4500);
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(carousel(page)).toHaveAttribute("data-scene", "static");

  await page.getByRole("button", { name: "Следующий остров" }).click();
  await expect(carousel(page)).toHaveAttribute("data-centre", "ai");
  // No spring: the island is in its place at once, and stays there.
  const slide = carousel(page).locator('[data-slide="ai"]');
  const placed = await slide.evaluate((element) => element.style.transform);
  await page.waitForTimeout(300);
  expect(await slide.evaluate((element) => element.style.transform)).toBe(placed);
});

test("the Uzbek panel and its action fit a phone, for every island", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await open(page, "/uz/game");
  for (const island of ["web", "ai", "backend", "game-dev"]) {
    // "Play" where the island has a game, the link to its track where it has none yet.
    const play =
      island === "web" || island === "ai"
        ? page.getByRole("button", { name: "Oʻynash" })
        : page.getByTestId("island-soon").locator("xpath=following-sibling::a");
    await expect(carousel(page)).toHaveAttribute("data-centre", island);
    const panel = info(page);
    // Nothing inside the panel is wider than the panel.
    const overflows = await panel.evaluate(
      (element) =>
        [element, ...element.querySelectorAll("*")].filter(
          (child) => child.scrollWidth > child.clientWidth + 1,
        ).length,
    );
    expect(overflows, island).toBe(0);
    const button = await play.evaluate((element) => ({
      fits: element.scrollWidth <= element.clientWidth,
      height: element.getBoundingClientRect().height,
    }));
    expect(button.fits, island).toBe(true);
    expect(button.height, island).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      375,
    );
    await page.getByRole("button", { name: "Keyingi orol" }).click();
  }
});
