import { expect, type Page, test } from "@playwright/test";
import { cityMissionIds } from "@/content/games/city";
import { forestMissionIds } from "@/content/games/forest";
import { warehouseMissionIds } from "@/content/games/warehouse";
import ru from "@/messages/ru.json" with { type: "json" };
import { saveMissions } from "@/tests/e2e/helpers/progress";

// The hall of the games (/play): its cards, the island they build, the keepsakes and the gear.

const hall = ru.Play.hall;
const card = (page: Page, slug: string) => page.getByTestId(`game-${slug}`);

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

test("four games, each with its time and a way in", async ({ page }) => {
  await page.goto("/ru/play");

  await expect(page.getByRole("heading", { level: 1, name: hall.title })).toBeVisible();
  for (const slug of ["web", "ai", "backend", "game-dev"]) {
    await expect(card(page, slug)).toContainText(/≈ \d+ мин/);
    await expect(card(page, slug).getByRole("link")).toHaveAttribute("href", `/ru/game/${slug}`);
    await expect(card(page, slug)).toHaveAttribute("data-state", "empty");
  }
});

test("a card flies into its game", async ({ page }) => {
  // Before the page's scripts run, the link simply opens the game.
  await page.goto("/ru/play", { waitUntil: "networkidle" });
  await card(page, "ai").getByRole("link").click();

  await expect(page.getByTestId("fly-in")).toBeVisible();
  await expect(page).toHaveURL(/\/ru\/game\/ai$/, { timeout: 20_000 });
  await expect(page.getByTestId("fly-in")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("the old address of the lobby leads to the hall", async ({ page }) => {
  await page.goto("/ru/game");

  await expect(page).toHaveURL(/\/ru\/play$/);
});

test("the 3D waits for the visitor, and comes without the physics", async ({ page }) => {
  const downloaded = scriptsOf(page);
  await page.goto("/ru/play");
  await page.waitForLoadState("networkidle");
  expect(await downloaded("WebGLRenderer")).toBe(false);

  await page.mouse.move(20, 20);
  await expect(page.getByTestId("preview-web")).toHaveAttribute("data-scene", "static");
  await page.getByTestId("preview-web").hover();
  await expect(page.getByTestId("preview-web")).toHaveAttribute("data-scene", "ready", {
    timeout: 30_000,
  });
  await expect(page.getByTestId("preview-ai").locator("canvas")).toHaveCount(0);
  expect(await downloaded("WebGLRenderer")).toBe(true);
  expect(await downloaded("rapier")).toBe(false);
});

test("a game begun and a game finished show in the island and the collection", async ({ page }) => {
  await saveMissions(page, "city", cityMissionIds.slice(0, 1));
  await saveMissions(page, "forest", forestMissionIds.slice(0, 1));
  await saveMissions(page, "warehouse", warehouseMissionIds);
  await page.goto("/ru/play");

  await expect(card(page, "web")).toHaveAttribute("data-state", "begun");
  await expect(card(page, "ai")).toHaveAttribute("data-state", "begun");
  await expect(card(page, "backend")).toHaveAttribute("data-state", "raised");
  await expect(card(page, "web").getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
  await expect(card(page, "backend").getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    String(warehouseMissionIds.length),
  );
  await expect(page.getByTestId("item-backend")).toHaveAttribute("data-found", "true");
  await expect(page.getByTestId("item-ai")).toHaveAttribute("data-found", "false");
  await expect(page.getByText(/здание построено/)).toHaveCount(1);
  await expect(page.getByText(/заложен фундамент/)).toHaveCount(2);
});

test("the gear keeps what was chosen, and changes the language in place", async ({ page }) => {
  await page.goto("/ru/play");
  await page.getByRole("button", { name: ru.Play.shell.settings }).click();
  const settings = page.getByRole("dialog");
  await settings.getByRole("radio", { name: "Низкое" }).check();
  await settings.getByRole("radio", { name: "English" }).click();

  await expect(page).toHaveURL(/\/en\/play$/);
  await page.reload();
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(
    page.getByRole("dialog").getByRole("radio", { name: "Low", exact: true }),
  ).toBeChecked();
});

test("the hall leads to the worlds and to the engine's yard", async ({ page }) => {
  await page.goto("/ru/play");

  await expect(page.locator('a[href="/ru/play/web"]')).toBeVisible();
  await page.getByRole("link", { name: hall.labLink }).click();
  await expect(page).toHaveURL(/\/ru\/play\/lab$/);
});
