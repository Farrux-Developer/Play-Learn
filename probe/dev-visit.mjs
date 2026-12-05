// Opens pages on `next dev` and prints what the browser's console says.
import { chromium } from "@playwright/test";

const origin = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage();
page.on("console", (message) => {
  if (message.type() === "error" || message.type() === "warning") {
    console.log(`[${message.type()}] ${message.text().slice(0, 600)}`);
  }
});
page.on("pageerror", (error) => console.log(`[pageerror] ${String(error).slice(0, 600)}`));
for (const path of process.argv.slice(3)) {
  console.log(`--- ${path}`);
  await page.goto(origin + path, { waitUntil: "networkidle" }).catch((error) => console.log(String(error)));
  console.log(`    at ${page.url()} lang=${await page.locator("html").getAttribute("lang")}`);
  const overlay = await page.locator("nextjs-portal").count();
  console.log(`    overlay elements: ${overlay}`);
}
console.log("--- click RU in the switcher");
await page.goto(origin + "/uz/tracks", { waitUntil: "networkidle" });
await page.getByRole("link", { name: /RU/ }).first().click();
await page.waitForURL("**/ru/tracks");
console.log(`    at ${page.url()} lang=${await page.locator("html").getAttribute("lang")} cookie=${JSON.stringify((await page.context().cookies()).map((c) => [c.name, c.value, c.expires > 0]))}`);
await browser.close();
