import { type Page, expect, test } from "@playwright/test";
import { tracks } from "@/content";
import { trackLessons } from "@/lib/tracks";

const web = tracks.find((track) => track.slug === "web");
const firstLesson = web ? trackLessons(web).at(0) : undefined;
const skeletons = (page: Page) => page.locator('main [data-slot="skeleton"]');

// Holds back every request for `path` until the returned function is called. What the page
// fetched ahead of the click is already there: only what the click itself asks for waits.
async function holdBack(page: Page, path: string): Promise<() => void> {
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(`**${path}**`, async (route) => {
    await held;
    await route.continue();
  });

  return release;
}

test("a track opened from the catalog shows its skeleton at once, then its lessons", async ({
  page,
}) => {
  if (!web) throw new Error("The course should have a Web track.");
  await page.goto("/tracks");
  await page.waitForLoadState("networkidle");
  const release = await holdBack(page, "/tracks/web");

  await page.locator('main a[href="/tracks/web"]').click();

  await expect(page.getByText("Загружаю трек…")).toBeAttached();
  await expect(skeletons(page).first()).toBeVisible();
  // The layout stays as it was: only the page is waited for.
  await expect(page.getByRole("navigation", { name: "Основная навигация" })).toBeVisible();

  release();
  await expect(page.getByRole("heading", { level: 1, name: web.title })).toBeVisible();
  await expect(page.getByText("Загружаю трек…")).toHaveCount(0);
});

test("a lesson opened from its track shows its skeleton at once, then the lesson", async ({
  page,
}) => {
  if (!web || !firstLesson) throw new Error("The Web track should have a first lesson.");
  const path = `/tracks/web/${firstLesson.slug}`;
  await page.goto("/tracks/web");
  await page.waitForLoadState("networkidle");
  const release = await holdBack(page, path);

  await page.locator(`main a[href="${path}"]`).click();

  await expect(page.getByText("Загружаю урок…")).toBeAttached();
  await expect(skeletons(page).first()).toBeVisible();

  release();
  await expect(page.getByRole("heading", { level: 1, name: firstLesson.title })).toBeVisible();
  await expect(page.getByText("Загружаю урок…")).toHaveCount(0);
});

// The skeletons belong to navigation. A direct visit gets the page prerendered whole: the
// skeleton is not in its HTML, and the content is not waiting in a hidden block for a script.
for (const [path, text, loading] of [
  ["/tracks/web", "Модуль 1", "Загружаю трек"],
  ["/tracks/web/first-page", "Практика", "Загружаю урок"],
] as const) {
  test(`${path} is served whole, without its skeleton`, async ({ request }) => {
    const html = await (await request.get(path)).text();

    expect(html).toContain(text);
    expect(html).not.toContain(loading);
    expect(html).not.toMatch(/<div hidden[^>]*id="S:/);
  });
}

test.describe("before saved progress is read", () => {
  test.use({ javaScriptEnabled: false });

  test("the game's lobby keeps the places of its choices, and offers no game yet", async ({
    page,
  }) => {
    await page.goto("/game");

    // Four tracks and three levels: which is the learner's, and which are open, is not known yet.
    await expect(skeletons(page)).toHaveCount(7);
    await expect(page.getByRole("radio")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Играть" })).toBeDisabled();
  });

  test("the progress summary and the header keep the places of their figures", async ({
    page,
  }) => {
    await page.goto("/tracks");

    await expect(page.locator('section[aria-labelledby="progress-title"] [data-slot="skeleton"]')).toHaveCount(4);
    await expect(page.getByRole("banner").locator('[data-slot="skeleton"]')).toHaveCount(1);
  });
});
