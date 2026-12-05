import { expect, test } from "@playwright/test";

// DIAGNOSTIC, not to be committed: where does the request for the Cyrillic face come from?
test("diag preload", async ({ page, request }) => {
  const raw = await request.get("/uz/tracks");
  const html = await raw.text();
  console.log(`DIAG link-header ${String(raw.headers().link).slice(0, 300)}`);
  for (const match of html.matchAll(/.{0,120}woff2.{0,80}/g)) {
    console.log(`DIAG html ${match[0].replaceAll("\n", " ").slice(0, 300)}`);
  }

  let rewrote = 0;
  await page.route("**/uz/tracks", async (route) => {
    const response = await route.fetch();
    const headers = Object.fromEntries(
      Object.entries(response.headers()).filter(([name]) => name.toLowerCase() !== "link"),
    );
    const before = await response.text();
    const body = before.replaceAll(/<link\b[^>]*\bas="font"[^>]*>/g, "");
    rewrote += 1;
    console.log(`DIAG rewrite ${String(before.length)} -> ${String(body.length)}`);

    await route.fulfill({ response, headers, body });
  });
  page.on("request", (req) => {
    if (req.resourceType() === "font") console.log(`DIAG font-request ${req.url().split("/").pop() ?? ""}`);
  });
  await page.goto("/uz/tracks");
  await page.waitForLoadState("networkidle");

  const report = await page.evaluate(async () => {
    await document.fonts.ready;

    return {
      faces: [...document.fonts]
        .filter((face) => face.status !== "unloaded")
        .map((face) => `${face.family} ${face.status} ${face.unicodeRange.slice(0, 24)}`),
      links: [...document.querySelectorAll("link")]
        .filter((link) => link.as === "font" || link.href.includes("woff2"))
        .map((link) => `${link.rel} ${link.href.split("/").pop() ?? ""}`),
      cyrillicCss: [...document.styleSheets].flatMap((sheet) =>
        [...sheet.cssRules]
          .filter((rule) => rule.cssText.includes("U+400") || rule.cssText.includes("U+0400"))
          .map((rule) => rule.cssText.slice(0, 200)),
      ),
    };
  });
  console.log(`DIAG rewrote ${String(rewrote)}`);
  for (const face of report.faces) console.log(`DIAG face ${face}`);
  for (const link of report.links) console.log(`DIAG link ${link}`);
  for (const rule of report.cyrillicCss) console.log(`DIAG css ${rule}`);
  expect(true).toBe(true);
});
