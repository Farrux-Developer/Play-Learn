import { type Page, expect, test } from "@playwright/test";
import { brightnessOf, colorOf } from "@/tests/e2e/helpers/color";
import { inLanguage, ru, sitePages } from "@/tests/e2e/helpers/site";

const toggle = (page: Page) => page.getByRole("button", { name: "Ночной режим" });
const html = (page: Page) => page.locator("html");
const savedTheme = (page: Page) => page.evaluate(() => localStorage.getItem("theme"));

// The theme is on <html> before the first paint: next-themes' script is inline, the first thing in
// <body>, so the browser runs it before it draws a single element of the page.
test("every page sets its theme in a script that comes before its first element", async ({
  request,
}) => {
  const late: string[] = [];
  const isLate = async (path: string) => {
    const html = await (await request.get(path)).text();
    const body = html.slice(html.indexOf("<body"));
    const script = body.search(/<script[^>]*>[^<]*(?:classList|setAttribute)/);
    const header = body.indexOf("<header");

    return script === -1 || header === -1 || script > header;
  };
  // A few pages at a time: there are hundreds of them.
  for (let first = 0; first < sitePages.length; first += 8) {
    const paths = sitePages.slice(first, first + 8);
    const answers = await Promise.all(paths.map(isLate));
    late.push(...paths.filter((_, index) => answers[index]));
  }

  expect(late).toEqual([]);
});

test("a page without a saved theme starts at night, as its HTML says", async ({ request }) => {
  const source = await (await request.get("/uz")).text();

  expect(/<html[^>]*class="[^"]*\bdark\b/.exec(source)).not.toBeNull();
});

test("starts in the night theme, with nothing saved", async ({ page }) => {
  await page.goto(ru("/"));

  await expect(html(page)).toHaveClass(/\bdark\b/);
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "true");
  expect(await savedTheme(page)).toBeNull();
});

test("the button switches to the dawn and back, and the choice survives a reload", async ({
  page,
}) => {
  await page.goto(ru("/"));
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "true");

  await toggle(page).click();
  await expect(html(page)).toHaveClass(/\blight\b/);
  await expect(html(page)).not.toHaveClass(/\bdark\b/);
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");
  expect(await savedTheme(page)).toBe("light");

  await page.reload();
  await expect(html(page)).toHaveClass(/\blight\b/);
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");

  await toggle(page).click();
  await expect(html(page)).toHaveClass(/\bdark\b/);
});

test("the saved theme is on the page before any script has run", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("theme", "dark");
  });
  // Nothing of the application's own runs: only the inline script that the page begins with.
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/uz");

  await expect(html(page)).toHaveClass(/\bdark\b/);
  expect(brightnessOf(await colorOf(page.locator("body"), "background-color"))).toBeLessThan(
    0.2 * 255,
  );
  await expect(page.getByRole("button", { name: "Tungi rejim" })).toHaveCount(1);
});

for (const [scheme, expected] of [
  ["light", /\blight\b/],
  ["dark", /\bdark\b/],
] as const) {
  test(`a saved system choice follows a ${scheme} system`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.addInitScript(() => {
      localStorage.setItem("theme", "system");
    });
    await page.goto(ru("/"));

    await expect(html(page)).toHaveClass(expected);
  });
}

test("the button is named in each language", async ({ page }) => {
  for (const [locale, name] of [
    ["en", "Night mode"],
    ["ru", "Ночной режим"],
    ["uz", "Tungi rejim"],
  ] as const) {
    await page.goto(inLanguage(locale, "/"));
    await expect(page.getByRole("button", { name })).toBeVisible();
  }
});

test("the keyboard switches it", async ({ page }) => {
  await page.goto(ru("/"));
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "true");

  await toggle(page).focus();
  await page.keyboard.press("Space");
  await expect(html(page)).toHaveClass(/\blight\b/);

  await page.keyboard.press("Enter");
  await expect(html(page)).toHaveClass(/\bdark\b/);
});

// The tests of the icon's turn go from the sun to the moon, so they start in the day, saved.
const startInTheDay = (page: Page) =>
  page.addInitScript(() => {
    if (!sessionStorage.getItem("started")) localStorage.setItem("theme", "light");
    sessionStorage.setItem("started", "1");
  });

// One sample per frame of the icon's variable, with the theme the page was in at that frame.
const sampleIcon = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ p: number; dark: boolean }[]>((resolve) => {
        const icon = document.querySelector('[data-testid="theme-icon"]');
        const button = icon?.closest("button");
        if (!icon || !button) throw new Error("No theme icon.");
        const samples: { p: number; dark: boolean }[] = [];
        const start = performance.now();
        const sample = () => {
          samples.push({
            p: parseFloat(getComputedStyle(icon).getPropertyValue("--theme-p")),
            dark: document.documentElement.classList.contains("dark"),
          });
          if (performance.now() - start < 1000) requestAnimationFrame(sample);
          else resolve(samples);
        };
        sample();
        button.click();
        requestAnimationFrame(sample);
      }),
  );

// Motion arrives once the visitor has shown interest: the icon holds the variable inline from then.
async function waitForAnimatedIcon(page: Page) {
  await page.mouse.move(100, 100);
  // The icon holds the variable before the animation's features arrive, in a chunk of their own.
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(
    () =>
      document
        .querySelector<HTMLElement>('[data-testid="theme-icon"]')
        ?.style.getPropertyValue("--theme-p") !== "" &&
      document.querySelector('[data-testid="theme-icon"]')?.tagName === "SPAN" &&
      document.querySelector<HTMLElement>('[data-testid="theme-icon"]')?.hasAttribute("style"),
  );
}

test("the icon turns into the moon: its variable moves through the values between", async ({
  page,
}) => {
  await startInTheDay(page);
  await page.goto(ru("/"));
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");
  await waitForAnimatedIcon(page);

  // From the day to the night: the variable goes from 0 to 1.
  const samples = await sampleIcon(page);
  const values = samples.map((sample) => sample.p);

  expect(values.some((value) => value > 0.05 && value < 0.95)).toBe(true);
  expect(values.at(-1)).toBe(1);
  const swapped = samples.find((sample) => sample.dark);
  expect(swapped?.p).toBeLessThan(0.2);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the icon is at its end state at once", async ({ page }) => {
    await startInTheDay(page);
    await page.goto(ru("/"));
    await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");
    await waitForAnimatedIcon(page);

    const values = (await sampleIcon(page)).map((sample) => sample.p);

    expect(values.every((value) => value === 0 || value === 1)).toBe(true);
    expect(values.at(-1)).toBe(1);
  });
});

test("the button is 44 px and inside the header", async ({ page }) => {
  await page.goto(ru("/"));

  const box = await toggle(page).boundingBox();
  expect(box?.width).toBe(44);
  expect(box?.height).toBe(44);
  await expect(page.locator("header").getByRole("button", { name: "Ночной режим" })).toHaveCount(1);
});

// Motion arrives as a script of its own. If it never does, the button stays as CSS draws it, and
// the page around it carries on: a failed chunk must not take the page to its error screen.
test("the button still works when the animation's scripts cannot load", async ({ page }) => {
  await page.goto(ru("/tracks"));
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "true");
  let blocked = 0;
  await page.route("**/*.js", (route) => {
    blocked += 1;

    return route.abort();
  });

  await page.mouse.move(200, 200);
  await page.waitForTimeout(2000);

  expect(blocked).toBeGreaterThan(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(toggle(page)).toBeVisible();
  await expect(page.getByTestId("theme-icon")).toHaveCount(1);
});
