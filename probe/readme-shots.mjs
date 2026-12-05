// Temporary: the README's screenshots, taken as a learner three lessons into the Web track.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = "http://localhost:3100";
mkdirSync("shots", { recursive: true });
// Headless Chromium hints glyphs fully by default, which no desktop or phone does.
const browser = await chromium.launch({ args: [`--font-render-hinting=${process.argv[2] ?? "none"}`] });
const shot = async (page, name) => {
  try {
    await page.screenshot({ path: `shots/${name}.jpg`, type: "jpeg", quality: 88 });
  } catch (error) {
    console.log(`shot ${name} failed: ${error.message.split("\n")[0]}`);
  }
};
const startGame = async (page, level) => {
  await page.goto(`${base}/game`, { waitUntil: "networkidle" });
  if (level) await page.getByRole("radio", { name: new RegExp(`Уровень ${level}`) }).check();
  await page.getByRole("button", { name: "Играть" }).click();
  await page
    .getByText("Загружаю игру…")
    .waitFor({ state: "detached", timeout: 60_000 })
    .catch(() => {});
  await page.waitForTimeout(2500);
};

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
// A task's preview is a sandboxed frame without storage: the script runs there too.
const seed = (value) => {
  try {
    window.localStorage.setItem("play-learn:progress", value);
  } catch {
    // No storage in this frame.
  }
};

const desk = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
});
await desk.addInitScript(seed, saved);
const wide = await desk.newPage();
wide.on("pageerror", (error) => console.log(`pageerror: ${error.message}`));
await wide.goto(base, { waitUntil: "networkidle" });
await wide.mouse.move(700, 300);
await wide
  .locator("canvas")
  .first()
  .waitFor({ timeout: 30_000 })
  .catch(() => console.log("the hero scene did not start"));
await wide.waitForTimeout(4000);
await shot(wide, "home");
await wide.goto(`${base}/tracks/web`, { waitUntil: "networkidle" });
await wide.waitForTimeout(500);
await shot(wide, "track");

await wide.setViewportSize({ width: 1440, height: 1100 });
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
  .catch(() => console.log("the task was not solved"));
await wide.waitForTimeout(800);
await task.evaluate((element) => {
  element.scrollIntoView({ block: "start" });
  window.scrollBy(0, -24);
});
await wide.waitForTimeout(600);
await shot(wide, "lesson");
const box = await task.boundingBox();
console.log(`task card: ${JSON.stringify(box)}`);

await wide.setViewportSize({ width: 1440, height: 900 });
await startGame(wide);
await shot(wide, "game");
await startGame(wide, 1);
await wide.keyboard.down("KeyW");
await wide
  .getByRole("dialog", { name: /Вопрос из урока/ })
  .waitFor({ timeout: 60_000 })
  .catch(() => console.log("no question"));
await wide.keyboard.up("KeyW");
await wide.waitForTimeout(400);
await shot(wide, "game-question");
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
await shot(small, "phone-tracks");
await small.goto(`${base}/tracks/web/css-basics`, { waitUntil: "networkidle" });
await small.locator('section[aria-labelledby="quiz-title"]').evaluate((element) => {
  element.scrollIntoView({ block: "start" });
  window.scrollBy(0, -24);
});
await small.getByRole("radio").nth(1).check();
await small.waitForTimeout(500);
await shot(small, "phone-quiz");
await startGame(small);
await small.locator("canvas").first().scrollIntoViewIfNeeded();
await small.waitForTimeout(500);
await shot(small, "phone-game");
await phone.close();
await browser.close();
