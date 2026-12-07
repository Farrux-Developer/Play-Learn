import { type Locator, type Page, expect, test } from "@playwright/test";
import { routing } from "@/i18n/routing";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";
import { tabTo } from "@/tests/e2e/helpers/focus";
import { inLanguage, languages, sitePages } from "@/tests/e2e/helpers/site";

const messages = { uz, ru, en };
const switcher = (page: Page, locale: keyof typeof messages) =>
  page.getByRole("group", { name: messages[locale].LocaleSwitcher.label });
const languageLink = (page: Page, from: keyof typeof messages, to: keyof typeof messages) =>
  switcher(page, from).getByRole("link", { name: messages[from].LocaleSwitcher.names[to] });

test("the tests know the languages that the site has", () => {
  expect([...languages]).toEqual([...routing.locales]);
  expect(languages[0]).toBe(routing.defaultLocale);
});

test.describe("an address without a language", () => {
  test("opens the site in Uzbek", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveURL(/\/uz$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "uz");
    await expect(page.getByRole("link", { name: uz.Hero.start })).toBeVisible();
  });

  test("opens that page in Uzbek", async ({ page }) => {
    await page.goto("/tracks/web");

    await expect(page).toHaveURL(/\/uz\/tracks\/web$/);
  });

  test.describe("in a browser set to Russian", () => {
    test.use({ locale: "ru-RU" });

    // The site's first language is Uzbek for everyone: a browser's own language is no choice.
    test("still opens the site in Uzbek", async ({ page }) => {
      await page.goto("/");

      await expect(page).toHaveURL(/\/uz$/);
    });
  });
});

test.describe("the language switcher", () => {
  test("names the three languages by their codes, and marks the page's own", async ({ page }) => {
    await page.goto("/uz/tracks");

    await expect(switcher(page, "uz").getByRole("link")).toHaveText(["UZ", "RU", "EN"]);
    await expect(languageLink(page, "uz", "uz")).toHaveAttribute("aria-current", "true");
    await expect(languageLink(page, "uz", "ru")).not.toHaveAttribute("aria-current");
    // Each link says which language its page is in, and its own name is read in that language.
    await expect(languageLink(page, "uz", "ru")).toHaveAttribute("hreflang", "ru");
    await expect(languageLink(page, "uz", "ru")).toHaveAttribute("lang", "ru");
  });

  test("opens the same page in the chosen language, and the site remembers the choice", async ({
    page,
    context,
  }) => {
    await page.goto("/uz/tracks/web");
    await expect(languageLink(page, "uz", "ru")).toHaveAttribute("href", "/ru/tracks/web");

    await languageLink(page, "uz", "ru").click();

    await expect(page).toHaveURL(/\/ru\/tracks\/web$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.getByRole("navigation", { name: ru.Header.navigation })).toBeVisible();
    await expect(languageLink(page, "ru", "ru")).toHaveAttribute("aria-current", "true");
    const cookies = await context.cookies();
    expect(cookies.find((cookie) => cookie.name === "NEXT_LOCALE")?.value).toBe("ru");

    // The next visit that names no language opens in the remembered one.
    await page.goto("/");
    await expect(page).toHaveURL(/\/ru$/);
    await page.goto("/game");
    await expect(page).toHaveURL(/\/ru\/game$/);
  });

  test("works from the keyboard: Tab reaches a language, Enter opens it", async ({ page }) => {
    await page.goto("/uz");

    await tabTo(page, languageLink(page, "uz", "en"));
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("link", { name: en.Hero.start })).toBeVisible();
  });

  test("keeps a lesson open across languages", async ({ page }) => {
    await page.goto("/en/tracks/web/first-page");

    await languageLink(page, "en", "uz").click();

    await expect(page).toHaveURL(/\/uz\/tracks\/web\/first-page$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "uz");
  });

  test("is there before the scripts run, as links to each language", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/uz/tracks/web");

    await expect(languageLink(page, "uz", "ru")).toHaveAttribute("href", "/ru");
    await context.close();
  });
});

// Every message by its full name: "Header.learn". next-intl prints that name where a message is
// missing, so none of them may be read on a page.
function messageNames(tree: object, prefix = ""): string[] {
  return Object.entries(tree).flatMap(([key, value]: [string, unknown]) =>
    typeof value === "object" && value !== null
      ? messageNames(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

const names = messageNames(uz);
const nameInText = new RegExp(
  `(?<![\\w.])(${names.map((name) => name.replaceAll(".", "\\.")).join("|")})(?!\\w)`,
);

// What a page says, tags and attributes included, without its scripts and styles and without
// what it marks as being in another language: the switcher's links.
function wordsOf(html: string): string {
  return html
    .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<a\b[^>]*\slang="[a-z]+"[^>]*>[\s\S]*?<\/a>/g, " ");
}

test("the test of the pages' words notices a key and a Russian letter", () => {
  expect(nameInText.test('<h1 title="Header.learn">x</h1>')).toBe(true);
  expect(nameInText.test("<p>Tracks.progress</p>")).toBe(true);
  expect(nameInText.test("<p>Math.random and Header.learning</p>")).toBe(false);
  expect(wordsOf('<a href="/ru" lang="ru" aria-label="RU — Русский">RU</a><p>Привет</p>')).toBe(
    " <p>Привет</p>",
  );
  expect(wordsOf("<script>self.x = 'Header.learn'</script><p>ok</p>")).toBe(" <p>ok</p>");
});

for (const locale of languages) {
  const pages = sitePages.filter((path) => path === `/${locale}` || path.startsWith(`/${locale}/`));

  test(`no page in ${locale} shows a key in place of its text`, async ({ request }) => {
    expect(pages.length).toBeGreaterThan(60);
    const found: string[] = [];
    for (const path of [...pages, inLanguage(locale, "/no-such-page")]) {
      const words = wordsOf(await (await request.get(path)).text());
      const key = nameInText.exec(words);
      if (key) found.push(`${path}: ${key[0]}`);
    }

    expect(found).toEqual([]);
  });
}

for (const locale of languages.filter((language) => language !== "ru")) {
  const pages = sitePages.filter((path) => path === `/${locale}` || path.startsWith(`/${locale}/`));

  test(`no page in ${locale} has a word left in Russian`, async ({ request }) => {
    const found: string[] = [];
    for (const path of [...pages, inLanguage(locale, "/no-such-page")]) {
      const words = wordsOf(await (await request.get(path)).text());
      const russian = /[^<>"]*[\u0400-\u04ff][^<>"]*/.exec(words);
      if (russian) found.push(`${path}: ${russian[0].trim().slice(0, 80)}`);
    }

    expect(found).toEqual([]);
  });
}

// What only the browser shows: the texts of Client Components, after the page has come alive.
for (const locale of languages) {
  for (const path of ["/", "/tracks", "/tracks/web", "/tracks/web/first-page", "/game"]) {
    const address = inLanguage(locale, path);

    test(`${address} comes alive without a missing message`, async ({ page }) => {
      const problems: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      page.on("pageerror", (error) => problems.push(error.message));
      await page.goto(address);
      await page.waitForLoadState("networkidle");

      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      const words = wordsOf(await page.content());
      expect(nameInText.exec(words)?.[0]).toBeUndefined();
      expect(problems).toEqual([]);
    });
  }
}

test.describe("what a page tells search engines", () => {
  const origin = (href: string | null) => new URL(href ?? "").pathname;

  for (const locale of languages) {
    test(`${locale}: its own address, and the same page in every language`, async ({ page }) => {
      await page.goto(inLanguage(locale, "/tracks/web"));
      const alternate = (language: string) =>
        page.locator(`link[rel="alternate"][hreflang="${language}"]`).getAttribute("href");

      expect(origin(await page.locator('link[rel="canonical"]').getAttribute("href"))).toBe(
        `/${locale}/tracks/web`,
      );
      for (const language of languages) {
        expect(origin(await alternate(language))).toBe(`/${language}/tracks/web`);
      }
      expect(origin(await alternate("x-default"))).toBe("/uz/tracks/web");
      // Addresses for search engines are whole: with the site's own origin.
      expect(await alternate("ru")).toMatch(/^https?:\/\//);
    });

    test(`${locale}: a title and a description in its language`, async ({ page }) => {
      await page.goto(inLanguage(locale, "/"));

      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        messages[locale].Metadata.description,
      );
      await page.goto(inLanguage(locale, "/tracks"));
      await expect(page).toHaveTitle(`${messages[locale].Tracks.title} — Play-Learn`);
    });
  }

  test("the sitemap lists every page in every language, each with its translations", async ({
    request,
  }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      ([, url]) => new URL(url).pathname,
    );

    expect(listed.sort()).toEqual([...sitePages].sort());
    expect(xml).toContain('hreflang="uz"');
    expect(xml).toContain('hreflang="ru"');
    expect(xml).toContain('hreflang="en"');
    expect(xml).toContain('hreflang="x-default"');
  });
});

test.describe("the fonts", () => {
  // The faces of a family that the page has, with the letters each one covers.
  const faces = (page: Page, family: string) =>
    page.evaluate(async (name) => {
      await document.fonts.ready;

      return [...document.fonts]
        .filter((face) => face.family.replaceAll(/["']/g, "") === name)
        .map((face) => ({ range: face.unicodeRange, status: face.status }));
    }, family);
  // The font that an element asks for first.
  const firstFamily = (element: Locator) =>
    element.evaluate((node) =>
      getComputedStyle(node).fontFamily.split(",")[0].trim().replaceAll(/["']/g, ""),
    );
  const covers = (range: string, letter: string) => {
    const code = letter.codePointAt(0) ?? 0;

    return range.split(",").some((part) => {
      const [from, to = from] = part.trim().replace(/^U\+/i, "").split("-");

      return parseInt(from, 16) <= code && code <= parseInt(to, 16);
    });
  };

  test("have the Uzbek letters oʻ and gʻ and the sign ʼ, in body text and in headings", async ({
    page,
  }) => {
    await page.goto("/uz/tracks");
    const body = await firstFamily(page.locator("body"));
    const heading = await firstFamily(page.getByRole("heading", { level: 1 }));

    for (const family of [body, heading]) {
      const found = await faces(page, family);
      expect(found.length, family).toBeGreaterThan(0);
      // ʻ is U+02BB and ʼ is U+02BC; o and g are plain Latin letters.
      for (const letter of ["o", "g", "\u02bb", "\u02bc"]) {
        expect(
          found.some((face) => covers(face.range, letter)),
          `${family} has ${letter}`,
        ).toBe(true);
      }
    }
  });

  test("have Cyrillic for the body text of the Russian pages", async ({ page }) => {
    await page.goto("/ru/tracks");
    const body = await firstFamily(page.locator("body"));

    const found = await faces(page, body);
    const cyrillic = found.filter((face) => covers(face.range, "\u0436"));
    expect(cyrillic.length).toBeGreaterThan(0);
    // The page has Russian words, so the browser has fetched that face.
    expect(cyrillic.some((face) => face.status === "loaded")).toBe(true);
  });

  // Inter's Cyrillic file is preloaded on every page (app/fonts.ts), and a preloaded face counts
  // as loaded whether or not anything is drawn with it. So the page is served here without its
  // font preloads, which Next.js sends twice: in the `Link` header, and as hints (`:HL[…]`) in the
  // data that React reads when it takes the page over. What the browser fetches then is what the
  // page's own text asks for.
  test("draw nothing in Cyrillic on a page in Uzbek: without the preload that face is never fetched", async ({
    page,
  }) => {
    await page.route("**/uz/tracks", async (route) => {
      const response = await route.fetch();
      const headers = Object.fromEntries(
        Object.entries(response.headers()).filter(([name]) => name.toLowerCase() !== "link"),
      );
      const body = (await response.text()).replaceAll(
        /:HL\[\\"[^"\\]*\.woff2\\",\\"font\\",\{[^}]*\}\]\\n/g,
        "",
      );

      await route.fulfill({ response, headers, body });
    });
    await page.goto("/uz/tracks");
    await page.waitForLoadState("networkidle");
    const body = await firstFamily(page.locator("body"));

    const found = await faces(page, body);
    const drawn = found.filter((face) => face.status === "loaded");
    expect(drawn.some((face) => covers(face.range, "\u02bb"))).toBe(true);
    expect(drawn.filter((face) => covers(face.range, "\u0436"))).toEqual([]);
  });
});

test.describe("numbers", () => {
  const saved = (lessons: number) => ({
    state: {
      completedTasks: {},
      completedLessons: Object.fromEntries(
        Array.from({ length: lessons }, (_, index) => [
          `lesson-${String(index)}`,
          "2026-12-05T10:00:00.000Z",
        ]),
      ),
      passedQuizzes: {},
      perfectQuizzes: {},
      completedGameLevels: {},
      activeDays: ["2026-12-05"],
      ownerId: null,
    },
    version: 1,
  });

  // 25 lessons are 1250 XP. English and Russian group the digits, each in its own way. Uzbek
  // gets the digits alone: Chrome has no Uzbek data for Intl (tests/app/i18n.test.ts).
  for (const [locale, text] of [
    ["en", "1,250 XP"],
    ["ru", "1\u00a0250 XP"],
    ["uz", "1250 XP"],
  ] as const) {
    test(`are written the way ${locale} writes them`, async ({ page }) => {
      await page.addInitScript(
        (value) => {
          window.localStorage.setItem("play-learn:progress", value);
        },
        JSON.stringify(saved(25)),
      );
      await page.goto(inLanguage(locale, "/tracks"));

      await expect(page.getByRole("banner").getByText(text, { exact: true })).toBeVisible();
    });
  }
});
