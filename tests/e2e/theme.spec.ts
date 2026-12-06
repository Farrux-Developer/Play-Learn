import { expect, test } from "@playwright/test";
import { sitePages } from "@/tests/e2e/helpers/site";

// The theme is on <html> before the first paint: next-themes' script is inline, the first thing in
// <body>, so the browser runs it before it draws a single element of the page.
test("every page sets its theme in a script that comes before its first element", async ({
  request,
}) => {
  const late: string[] = [];
  for (const path of sitePages) {
    const html = await (await request.get(path)).text();
    const body = html.slice(html.indexOf("<body"));
    const script = body.search(/<script[^>]*>[^<]*(?:classList|setAttribute)/);
    const header = body.indexOf("<header");

    if (script === -1 || header === -1 || script > header) late.push(path);
  }

  expect(late).toEqual([]);
});

test("a page without a saved theme starts dark, as its HTML says", async ({ request }) => {
  const html = await (await request.get("/uz")).text();

  expect(/<html[^>]*class="[^"]*\bdark\b/.exec(html)).not.toBeNull();
});
