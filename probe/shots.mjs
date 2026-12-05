// Temporary: screenshots of every kind of page at three widths, for review.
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
  ["404-track", "/tracks/nope"],
  ["404-lesson", "/tracks/web/nope"],
];
mkdirSync("shots", { recursive: true });
const browser = await chromium.launch();
const shot = async (page, name, fullPage = true) => {
  try {
    await page.screenshot({ path: `shots/${name}.jpg`, type: "jpeg", quality: 55, fullPage });
  } catch (error) {
    console.log(`shot ${name} failed: ${error.message.split("\n")[0]}`);
    await page.screenshot({ path: `shots/${name}.jpg`, type: "jpeg", quality: 55 }).catch(() => {});
  }
};
for (const size of sizes) {
  const { width, height, isMobile, hasTouch } = size;
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    isMobile,
    hasTouch,
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => console.log(`pageerror ${width}: ${error.message}`));
  for (const [name, path] of pages) {
    const response = await page.goto(base + path, { waitUntil: "networkidle" });
    console.log(`${width} ${path} -> ${response?.status()}`);
    // Lazy parts draw as they come near the screen: walk down the page once.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(600);
    await shot(page, `${name}-${width}`);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    console.log(`${width} ${path} sideways overflow: ${overflow}`);
  }
  // The game: the stage, a pause, a question.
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
  await page
    .getByRole("dialog", { name: /Вопрос из урока/ })
    .waitFor({ timeout: 60_000 })
    .catch(() => console.log(`${width}: no question`));
  await page.keyboard.up("KeyW");
  await page.waitForTimeout(400);
  await shot(page, `game-question-${width}`, false);
  await context.close();
}
await browser.close();
