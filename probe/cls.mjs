// Temporary: what moves while a page loads, at phone widths. usage: node probe/cls.mjs <label> <base>
import { chromium } from "@playwright/test";

const [label, base] = process.argv.slice(2);
const browser = await chromium.launch();
for (const width of [360, 375, 390, 412, 430]) {
  const context = await browser.newContext({ viewport: { width, height: 823 } });
  const page = await context.newPage();
  // The fonts arrive after the page is first drawn, as they do on a slow connection.
  await page.route("**/*.woff2", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await route.continue();
  });
  await page.addInitScript(() => {
    window.moved = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.moved.push({
          value: Number(entry.value.toFixed(4)),
          at: Math.round(entry.startTime),
          nodes: entry.sources.slice(0, 3).map((source) => {
            const node = source.node;
            const name = node
              ? `${node.nodeName.toLowerCase()}${node.className && typeof node.className === "string" ? "." + node.className.split(" ").slice(0, 3).join(".") : ""}`
              : "(gone)";

            return `${name} y ${Math.round(source.previousRect.y)}->${Math.round(source.currentRect.y)} h ${Math.round(source.previousRect.height)}->${Math.round(source.currentRect.height)}`;
          }),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  for (const path of ["/tracks", "/", "/tracks/web", "/tracks/web/first-page", "/game", "/nope"]) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    const header = await page.evaluate(() => {
      const nav = document.querySelector("header nav").getBoundingClientRect();
      const banner = document.querySelector("header").getBoundingClientRect();

      return `nav ${Math.round(nav.width)} px wide, header ${Math.round(banner.height)} px tall`;
    });
    console.log(`-- ${label} ${width} ${path}: ${header}; moved ${JSON.stringify(await page.evaluate(() => window.moved))}`);
  }
  await context.close();
}
await browser.close();
