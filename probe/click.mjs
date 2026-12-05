// Temporary: every request that a click on a link makes, once what the links fetch ahead is in.
import { chromium } from "@playwright/test";

const base = "http://localhost:3100";
const browser = await chromium.launch();
for (const [from, to, title] of [
  ["/tracks", "/tracks/game-dev", "Game Development"],
  ["/tracks/web", "/tracks/web/css-basics", "CSS"],
  ["/tracks/web/first-page", "/tracks/web/text-links-images", "Текст"],
]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const before = [];
  page.on("request", (request) => before.push(request));
  await page.goto(base + from, { waitUntil: "networkidle" });
  const link = page.locator(`main a[href="${to}"]`);
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(3000);
  const ahead = before.filter((request) => new URL(request.url()).pathname === to).length;
  const scripts = before.filter((request) => request.resourceType() === "script").length;
  const after = [];
  page.on("request", (request) => {
    after.push(`${request.resourceType()} ${new URL(request.url()).pathname.slice(0, 70)}`);
  });
  const start = Date.now();
  await link.click();
  await page.getByRole("heading", { level: 1, name: new RegExp(title) }).waitFor();
  const shown = Date.now() - start;
  await page.waitForTimeout(2000);
  const kinds = {};
  for (const line of after) kinds[line.split(" ")[0]] = (kinds[line.split(" ")[0]] ?? 0) + 1;
  console.log(
    `-- ${from} -> ${to}: ${String(ahead)} requests for it ahead, ${String(scripts)} scripts before the click; shown ${String(shown)} ms after the click; requests after the click: ${JSON.stringify(kinds)}`,
  );
  for (const line of after.filter((entry) => !entry.includes(to + "/") ).slice(0, 14)) console.log(`     ${line}`);
  await page.close();
}
await browser.close();
