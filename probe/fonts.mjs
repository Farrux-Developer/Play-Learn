// Temporary: which fonts actually draw the text. usage: node probe/fonts.mjs <label> <base>
import { chromium } from "@playwright/test";

const [label, base] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const client = await page.context().newCDPSession(page);
for (const [path, selectors] of [
  ["/tracks", ["main h1", "main h2", "main h3", "main p", "header a"]],
  ["/game", ["main h1"]],
  ["/tracks/web/first-page", ["main h1", "article h2", "article p"]],
]) {
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await client.send("DOM.enable");
  await client.send("CSS.enable");
  const { root } = await client.send("DOM.getDocument", { depth: 0 });
  for (const selector of selectors) {
    const { nodeId } = await client.send("DOM.querySelector", { nodeId: root.nodeId, selector });
    if (!nodeId) continue;
    const { fonts } = await client.send("CSS.getPlatformFontsForNode", { nodeId });
    const text = await page.locator(selector).first().textContent();
    const stack = await page.locator(selector).first().evaluate((element) => getComputedStyle(element).fontFamily);
    console.log(
      `-- ${label} ${path} ${selector} "${(text ?? "").slice(0, 28)}": ${fonts
        .map((font) => `${font.familyName} x${String(font.glyphCount)}${font.isCustomFont ? " (web)" : " (local)"}`)
        .join(", ")} | stack: ${stack.slice(0, 110)}`,
    );
  }
}
await browser.close();
