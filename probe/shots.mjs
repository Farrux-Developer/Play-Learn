// Temporary: screenshots of every kind of page and state at three widths, for review, and a set
// for the README taken as a learner with some progress.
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

// For the README: a learner three lessons and one game level into the Web track.
const day = (back) => new Date(Date.now() - back * 86_400_000).toISOString();
const done = ["web-first-page", "web-text-links-images", "web-forms-semantics"];
const at = (ids, back) => Object.fromEntries(ids.map((id) => [id, day(back)]));
const saved = JSON.stringify({
  state: {
    completedTasks: Object.assign(
      {},
      ...done.map((id, index) => at([`${id}-1`, `${id}-2`, `${id}-3`], 2 - index)),
    ),
    completedLessons: Object.assign({}, ...done.map((id, index) => at([id], 2 - index))),
    passedQuizzes: Object.assign({}, ...done.map((id, index) => at([id], 2 - index))),
    perfectQuizzes: at(done.slice(0, 2), 2),
    completedGameLevels: { "quest-web-1": day(0) },
    activeDays: [2, 1, 0].map((back) => day(back).slice(0, 10)),
    ownerId: null,
  },
  version: 1,
});
const seed = (value) => {
  window.localStorage.setItem("play-learn:progress", value);
};
const best = { fullPage: false, quality: 92 };

const desk = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await desk.addInitScript(seed, saved);
const wide = await desk.newPage();
wide.on("pageerror", (error) => console.log(`pageerror readme: ${error.message}`));
await wide.goto(base, { waitUntil: "networkidle" });
await wide.mouse.move(700, 300);
await wide
  .locator("canvas")
  .first()
  .waitFor({ timeout: 30_000 })
  .catch(() => console.log("readme: the hero scene did not start"));
await wide.waitForTimeout(4000);
await shot(wide, "readme-home", best);
await wide.goto(`${base}/tracks/web`, { waitUntil: "networkidle" });
await wide.waitForTimeout(500);
await shot(wide, "readme-track", best);
await wide.goto(`${base}/tracks/web/css-basics`, { waitUntil: "networkidle" });
const task = wide.locator('section[aria-labelledby="web-css-basics-1-title"]');
await task.scrollIntoViewIfNeeded();
await wide
  .locator("#web-css-basics-1-html")
  .fill("<h1>Кофейня «Зерно»</h1>\n<p>Свежая обжарка каждый день.</p>\n");
await wide
  .locator("#web-css-basics-1-css")
  .fill("h1 {\n  color: tomato;\n  text-align: center;\n}\n\np {\n  font-size: 20px;\n}\n");
await task.getByRole("button", { name: "Проверить", exact: true }).click();
await task
  .getByText(/Решено/)
  .waitFor({ timeout: 20_000 })
  .catch(() => console.log("readme: the task was not solved"));
await wide.waitForTimeout(800);
await task.evaluate((element) => {
  element.scrollIntoView({ block: "start" });
  window.scrollBy(0, -88);
});
await wide.waitForTimeout(600);
await shot(wide, "readme-lesson", best);
await startGame(wide);
await shot(wide, "readme-game", best);
await reachQuestion(wide);
await shot(wide, "readme-game-question", best);
await desk.close();

const phone = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
await phone.addInitScript(seed, saved);
const small = await phone.newPage();
await small.goto(`${base}/tracks`, { waitUntil: "networkidle" });
await small.waitForTimeout(500);
await shot(small, "readme-phone-tracks", best);
await small.goto(`${base}/tracks/web/css-basics`, { waitUntil: "networkidle" });
await small.locator('section[aria-labelledby="quiz-title"]').evaluate((element) => {
  element.scrollIntoView({ block: "start" });
  window.scrollBy(0, -96);
});
await small.getByRole("radio").nth(1).check();
await small.waitForTimeout(500);
await shot(small, "readme-phone-quiz", best);
await startGame(small);
await small.locator("canvas").first().scrollIntoViewIfNeeded();
await small.waitForTimeout(500);
await shot(small, "readme-phone-game", best);
await phone.close();
await browser.close();
