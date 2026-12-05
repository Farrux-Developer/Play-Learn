// Temporary: walks the pages on the development server and prints what Next.js reports.
import { chromium } from "@playwright/test";

const base = "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("console", (message) => {
  if (["warning", "error"].includes(message.type())) {
    console.log(`[console.${message.type()}] ${message.text().slice(0, 600)}`);
  }
});
page.on("pageerror", (error) => console.log(`[pageerror] ${error.message.slice(0, 400)}`));

const overlay = async (label) => {
  await page.waitForTimeout(2500);
  const text = await page.evaluate(() => {
    const portals = [...document.querySelectorAll("nextjs-portal")];
    return portals
      .map((portal) => (portal.shadowRoot?.textContent ?? "").replace(/\s+/g, " ").trim())
      .join(" | ")
      .slice(0, 1500);
  });
  console.log(`== ${label}: ${page.url()}\n   overlay: ${text || "(empty)"}`);
};
const openIssues = async (label) => {
  // The indicator's issue button, if any issue is counted.
  const opened = await page.evaluate(() => {
    for (const portal of document.querySelectorAll("nextjs-portal")) {
      const button = portal.shadowRoot?.querySelector("[data-issues-open], [data-nextjs-toast] button, button[aria-label*='ssue']");
      if (button) {
        button.click();
        return true;
      }
    }
    return false;
  });
  if (opened) await overlay(`${label} (issues opened)`);
};

for (const path of ["/", "/tracks", "/game", "/tracks/web", "/tracks/web/first-page"]) {
  await page.goto(base + path, { waitUntil: "networkidle" });
  await overlay(`load ${path}`);
  await openIssues(`load ${path}`);
}
// Client navigations: catalog -> track -> lesson -> next lesson.
await page.goto(`${base}/tracks`, { waitUntil: "networkidle" });
await page.locator('main a[href="/tracks/web"]').click();
await page.waitForURL(/\/tracks\/web$/);
await overlay("nav catalog -> track");
await openIssues("nav catalog -> track");
await page.locator('main a[href="/tracks/web/first-page"]').click();
await page.waitForURL(/first-page$/);
await overlay("nav track -> lesson");
await openIssues("nav track -> lesson");
await page.getByRole("link", { name: /Следующий урок/ }).click();
await page.waitForURL(/text-links-images$/);
await overlay("nav lesson -> lesson");
await openIssues("nav lesson -> lesson");
await browser.close();
