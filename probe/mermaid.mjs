// Temporary: draws the README's diagram with Mermaid, as GitHub does, and takes a picture of it.
import { readFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const readme = readFileSync("README.md", "utf8");
const source = /```mermaid\n([\s\S]*?)```/.exec(readme)?.[1];
if (!source) throw new Error("No mermaid block in README.md");
mkdirSync("shots", { recursive: true });
const browser = await chromium.launch({ args: ["--font-render-hinting=none"] });
for (const [name, width, theme] of [
  ["diagram-light", 900, "default"],
  ["diagram-dark", 900, "dark"],
]) {
  const page = await browser.newPage({ viewport: { width, height: 1400 }, deviceScaleFactor: 1 });
  page.on("console", (message) => console.log(`[${name}] ${message.text().slice(0, 300)}`));
  page.on("pageerror", (error) => console.log(`[${name}] pageerror ${error.message.slice(0, 300)}`));
  await page.setContent(
    `<body style="margin:16px;background:${theme === "dark" ? "#0d1117" : "#fff"}"><pre class="mermaid"></pre>
     <script type="module">
       import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
       mermaid.initialize({ startOnLoad: false, theme: ${JSON.stringify(theme)} });
       try {
         const { svg } = await mermaid.render("diagram", ${JSON.stringify(source)});
         document.querySelector(".mermaid").innerHTML = svg;
         document.title = "drawn";
       } catch (error) {
         console.log("mermaid error: " + error.message);
         document.title = "failed";
       }
     </script></body>`,
  );
  await page.waitForFunction(() => document.title !== "", undefined, { timeout: 60_000 });
  const box = await page.locator("svg").first().boundingBox().catch(() => null);
  console.log(`${name}: ${await page.title()}; svg ${JSON.stringify(box)}`);
  await page.screenshot({ path: `shots/${name}.jpg`, type: "jpeg", quality: 80, fullPage: true });
  await page.close();
}
await browser.close();
