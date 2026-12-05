// Temporary: walks the pages on the development server and prints what Next.js reports.
import { chromium } from "@playwright/test";

const base = "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("console", (message) => {
  if (["warning", "error"].includes(message.type())) {
    console.log(`[console.${message.type()}] ${message.text().slice(0, 500)}`);
  }
});
page.on("pageerror", (error) => console.log(`[pageerror] ${error.message.slice(0, 400)}`));
const settle = async (label) => {
  await page.waitForTimeout(2500);
  console.log(`== ${label}: ${page.url()}`);
};
for (const path of ["/", "/tracks", "/game", "/tracks/web", "/tracks/web/first-page", "/nope"]) {
  await page.goto(base + path, { waitUntil: "networkidle" });
  await settle(`load ${path}`);
}
await page.goto(`${base}/tracks`, { waitUntil: "networkidle" });
await page.locator('main a[href="/tracks/web"]').click();
await page.waitForURL(/\/tracks\/web$/);
await settle("nav catalog -> track");
await page.locator('main a[href="/tracks/web/first-page"]').click();
await page.waitForURL(/first-page$/);
await settle("nav track -> lesson");
await page.getByRole("link", { name: /Следующий урок/ }).click();
await page.waitForURL(/text-links-images$/);
await settle("nav lesson -> lesson");
await page.getByRole("link", { name: "Игра" }).click();
await page.waitForURL(/\/game$/);
await settle("nav lesson -> game");
await page.getByRole("button", { name: "Играть" }).click();
await page.waitForTimeout(8000);
await settle("game started");
await browser.close();
