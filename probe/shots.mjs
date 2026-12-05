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
  ["lesson-sql", "/tracks/backend/tables-select"],
  ["game", "/game"],
  ["404", "/nope"],
];
mkdirSync("shots", { recursive: true });
const browser = await chromium.launch();
const shot = async (page, name, fullPage = true) => {
  try {
    await page.screenshot({ path: `shots/${name}.jpg`, type: "jpeg", quality: 55, fullPage });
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
  // A lesson in use: a failed check, hints, an answered quiz question.
  await page.goto(`${base}/tracks/web/first-page`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Проверить", exact: true }).first().click();
  await page.getByRole("button", { name: "Подсказка" }).first().click();
  await page.waitForTimeout(1500);
  await page.locator('section[aria-labelledby$="-1-title"]').first().scrollIntoViewIfNeeded();
  await shot(page, `lesson-checked-${width}`, false);
  // The game: the stage, a pause, a question, an answer.
  await page.goto(`${base}/game`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Играть" }).click();
  await page.getByText("Загружаю игру…").waitFor({ state: "detached", timeout: 60_000 }).catch(() => {});
  await page.waitForTimeout(2500);
  await shot(page, `game-stage-${width}`, false);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  await shot(page, `game-pause-${width}`, false);
  await page.keyboard.press("Escape");
  await page.keyboard.down("KeyW");
  const question = page.getByRole("dialog", { name: /Вопрос из урока/ });
  await question.waitFor({ timeout: 60_000 }).catch(() => console.log(`${width}: no question`));
  await page.keyboard.up("KeyW");
  await page.waitForTimeout(400);
  await shot(page, `game-question-${width}`, false);
  await question.getByRole("button").first().click().catch(() => {});
  await page.waitForTimeout(400);
  await shot(page, `game-answer-${width}`, false);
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
    await shot(brokenPage, `${name}-${width}`, false);
    await broken.close();
  }
  // A skeleton: a lesson opened from its track, with its content held back.
  const slow = await browser.newContext(options);
  const slowPage = await slow.newPage();
  await slowPage.goto(`${base}/tracks/web`, { waitUntil: "networkidle" });
  await slowPage.route("**/tracks/web/first-page**", () => {});
  await slowPage.locator('main a[href="/tracks/web/first-page"]').click();
  await slowPage.waitForTimeout(1500);
  await shot(slowPage, `skeleton-lesson-${width}`, false);
  await slow.close();
  // Before saved progress is read: what the server sends, without scripts.
  const still = await browser.newContext({ ...options, javaScriptEnabled: false });
  const stillPage = await still.newPage();
  await stillPage.goto(`${base}/game`);
  await shot(stillPage, `nojs-game-${width}`, false);
  await still.close();
}
await browser.close();
