// Temporary: screenshots of every kind of page and state at three widths, for review.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = "http://localhost:3100";
const sizes = [
  { width: 375, height: 812, isMobile: true, hasTouch: true },
  { width: 768, height: 1024, isMobile: false, hasTouch: true },
  { width: 1440, height: 900, isMobile: false, hasTouch: false },
];
const pages = [
  ["home", "/"],
  ["tracks", "/tracks"],
  ["track", "/tracks/web"],
  ["lesson", "/tracks/web/first-page"],
  ["game", "/game"],
  ["404", "/nope"],
];
mkdirSync("shots", { recursive: true });
const browser = await chromium.launch();
const shot = async (page, name, { fullPage = true, quality = 55 } = {}) => {
  try {
    await page.screenshot({ path: `shots/${name}.jpg`, type: "jpeg", quality, fullPage });
  } catch (error) {
    console.log(`shot ${name} failed: ${error.message.split("\n")[0]}`);
  }
};
const walk = (page) =>
  page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    window.scrollTo(0, 0);
  });
const startGame = async (page) => {
  await page.goto(`${base}/game`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Играть" }).click();
  await page
    .getByText("Загружаю игру…")
    .waitFor({ state: "detached", timeout: 60_000 })
    .catch(() => {});
  await page.waitForTimeout(2500);
};
const reachQuestion = async (page) => {
  await page.keyboard.down("KeyW");
  const question = page.getByRole("dialog", { name: /Вопрос из урока/ });
  await question.waitFor({ timeout: 60_000 }).catch(() => console.log("no question"));
  await page.keyboard.up("KeyW");
  await page.waitForTimeout(400);

  return question;
};

for (const size of sizes) {
  const { width, height, isMobile, hasTouch } = size;
  const options = { viewport: { width, height }, deviceScaleFactor: 1, isMobile, hasTouch };
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on("pageerror", (error) => console.log(`pageerror ${width}: ${error.message}`));
  for (const [name, path] of pages) {
    const response = await page.goto(base + path, { waitUntil: "networkidle" });
    await walk(page);
    await page.waitForTimeout(500);
    await shot(page, `${name}-${width}`);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    console.log(`${width} ${path} -> ${response?.status()} overflow ${overflow}`);
  }
  // The two cards of the home page that stand side by side from 768 px.
  await page.goto(base, { waitUntil: "networkidle" });
  console.log(
    `${width} home cards: ${JSON.stringify(
      await page.evaluate(() =>
        [
          document.querySelector('[role="img"][aria-label^="Кристалл"]'),
          document.querySelector('section[aria-labelledby="progress-title"]'),
        ].map((element) => {
          const box = element?.getBoundingClientRect();

          return box ? [Math.round(box.top + window.scrollY), Math.round(box.height)] : null;
        }),
      ),
    )}`,
  );
  // A lesson in use: a failed check and a hint.
  await page.goto(`${base}/tracks/web/first-page`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Проверить", exact: true }).first().click();
  await page.getByRole("button", { name: "Подсказка" }).first().click();
  await page.waitForTimeout(1500);
  await page.locator('section[aria-labelledby$="-1-title"]').first().scrollIntoViewIfNeeded();
  await shot(page, `lesson-checked-${width}`, { fullPage: false });
  // The game: the stage, a question, an answer.
  await startGame(page);
  await shot(page, `game-stage-${width}`, { fullPage: false });
  const question = await reachQuestion(page);
  await shot(page, `game-question-${width}`, { fullPage: false });
  await question
    .getByRole("button")
    .first()
    .click()
    .catch(() => {});
  await page.waitForTimeout(400);
  await shot(page, `game-answer-${width}`, { fullPage: false });
  await context.close();

  // The error pages: a page that fails, and a layout that fails.
  for (const [name, path, script] of [
    [
      "error",
      "/",
      `const ask = window.matchMedia.bind(window);
       window.matchMedia = (query) => { if (query === "(prefers-reduced-motion: reduce)") throw new Error("test"); return ask(query); };`,
    ],
    [
      "global-error",
      "/tracks",
      `Intl.PluralRules.prototype.select = function () { throw new Error("test"); };`,
    ],
  ]) {
    const broken = await browser.newContext(options);
    await broken.addInitScript(script);
    const brokenPage = await broken.newPage();
    await brokenPage.goto(base + path, { waitUntil: "networkidle" }).catch(() => {});
    await brokenPage.waitForTimeout(1500);
    await shot(brokenPage, `${name}-${width}`, { fullPage: false });
    await broken.close();
  }
  // What the server sends, without scripts.
  const still = await browser.newContext({ ...options, javaScriptEnabled: false });
  const stillPage = await still.newPage();
  await stillPage.goto(`${base}/game`);
  await shot(stillPage, `nojs-game-${width}`, { fullPage: false });
  await stillPage.goto(`${base}/tracks/web/first-page`);
  await shot(stillPage, `nojs-lesson-${width}`, { fullPage: false });
  await still.close();
}

await browser.close();
