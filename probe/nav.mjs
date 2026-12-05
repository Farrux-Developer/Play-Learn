// Temporary: what a production build fetches ahead for links, and what a click shows while the
// network is held back. usage: node probe/nav.mjs <label> <base>
import { chromium } from "@playwright/test";

const [label, base] = process.argv.slice(2);
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const seen = [];
let bytes = 0;
page.on("requestfinished", (request) => {
  void (async () => {
    const url = new URL(request.url());
    if (!url.pathname.startsWith("/tracks")) return;
    const response = await request.response();
    const sizes = await request.sizes().catch(() => undefined);
    const headers = request.headers();
    const marks = Object.keys(headers)
      .filter((name) => name.startsWith("next-") || name === "rsc")
      .map((name) => `${name}=${headers[name].slice(0, 70)}`)
      .join(" ");
    bytes += sizes?.responseBodySize ?? 0;
    seen.push(
      `${request.method()} ${url.pathname}${url.search.slice(0, 20)} [${marks}] -> ${String(response?.status())} wire=${String(sizes?.responseBodySize)}`,
    );
  })();
});
const flush = (title) => {
  console.log(`-- ${label}: ${title}: ${String(seen.length)} requests, ${String(bytes)} bytes`);
  for (const line of seen.splice(0)) console.log(`     ${line}`);
  bytes = 0;
};
const state = async (title) => {
  const found = await page.evaluate(() => ({
    path: location.pathname,
    h1: document.querySelector("h1")?.textContent ?? null,
    loading: document.body.textContent.includes("Загружаю"),
    skeletons: document.querySelectorAll('main [data-slot="skeleton"]').length,
  }));
  console.log(`-- ${label}: ${title}: ${JSON.stringify(found)}`);
};
// Holds back every request under `prefix` from now on; returns the release.
const hold = async (prefix) => {
  let release = () => undefined;
  const held = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(
    (url) => url.pathname.startsWith(prefix),
    async (route) => {
      const request = route.request();
      console.log(
        `     held: ${new URL(request.url()).pathname} [${Object.keys(request.headers())
          .filter((name) => name.startsWith("next-") || name === "rsc")
          .map((name) => `${name}=${request.headers()[name].slice(0, 70)}`)
          .join(" ")}]`,
      );
      await held;
      await route.continue();
    },
  );

  return release;
};

await page.goto(`${base}/tracks`, { waitUntil: "networkidle" });
await page.waitForTimeout(2000);
flush("fetched ahead on /tracks");

let release = await hold("/tracks/web");
await page.locator('main a[href="/tracks/web"]').hover();
await page.waitForTimeout(1000);
await state("hovering the link, network held");
await page.locator('main a[href="/tracks/web"]').click();
await page.waitForTimeout(300);
await state("0.3 s after the click, network held");
await page.waitForTimeout(1700);
await state("2 s after the click, network held");
release();
await page.waitForURL(/\/tracks\/web$/);
await page.getByRole("heading", { level: 1, name: /Web/ }).waitFor();
await state("released");
await page.unrouteAll({ behavior: "wait" });

await page.waitForLoadState("networkidle");
await page.waitForTimeout(2500);
flush("fetched for and ahead on /tracks/web");
await page.mouse.wheel(0, 3000);
await page.waitForTimeout(2500);
flush("fetched ahead after scrolling /tracks/web");

release = await hold("/tracks/web/");
await page.locator('main a[href="/tracks/web/first-page"]').scrollIntoViewIfNeeded();
await page.locator('main a[href="/tracks/web/first-page"]').click();
await page.waitForTimeout(300);
await state("lesson: 0.3 s after the click, network held");
await page.waitForTimeout(1700);
await state("lesson: 2 s after the click, network held");
release();
await page.waitForURL(/first-page$/);
await page.waitForTimeout(1500);
await state("lesson: released");
await page.unrouteAll({ behavior: "wait" });
flush("fetched for the lesson");
await context.close();

// The same lesson, straight from the server, in a browser without JavaScript.
const plain = await browser.newContext({ javaScriptEnabled: false });
const lesson = await plain.newPage();
await lesson.goto(`${base}/tracks/web/first-page`);
console.log(
  `-- ${label}: without JavaScript: h1 visible ${String(await lesson.locator("h1").first().isVisible())}; "Практика" visible ${String(await lesson.getByRole("heading", { name: "Практика" }).isVisible())}; skeletons visible ${String(await lesson.locator('main [data-slot="skeleton"]:visible').count())}`,
);
await browser.close();
