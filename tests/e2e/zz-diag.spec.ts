import { expect, test } from "@playwright/test";

// DIAGNOSTIC, not to be committed: what on a page in Uzbek asks for the Cyrillic face?
for (const address of ["/uz/tracks", "/en/tracks", "/uz"]) {
  test(`diag ${address}`, async ({ page }) => {
    const fontRequests: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "font") fontRequests.push(request.url().split("/").pop() ?? "");
    });
    await page.goto(address);
    await page.waitForLoadState("networkidle");

    const report = await page.evaluate(async () => {
      await document.fonts.ready;
      const cyrillic = /[́Ѐ-џҐґҰұ№]/;
      const hits: string[] = [];
      const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? "";
        const parent = node.parentElement;
        if (cyrillic.test(text) && parent && !["SCRIPT", "STYLE", "TITLE"].includes(parent.tagName)) {
          hits.push(`${parent.tagName}.${parent.className.slice(0, 40)}: ${text.slice(0, 80)}`);
        }
      }
      for (const element of document.querySelectorAll<HTMLElement>("*")) {
        for (const pseudo of ["::before", "::after", "::placeholder", "::marker"]) {
          const content = getComputedStyle(element, pseudo).content;
          if (cyrillic.test(content)) hits.push(`${element.tagName}${pseudo}: ${content}`);
        }
        const placeholder = element.getAttribute("placeholder") ?? "";
        if (cyrillic.test(placeholder)) hits.push(`${element.tagName}[placeholder]: ${placeholder}`);
      }
      const faces = [...document.fonts].map(
        (face) => `${face.family} ${face.status} ${face.unicodeRange.slice(0, 30)}`,
      );
      const preloads = [...document.querySelectorAll('link[rel="preload"][as="font"]')].map(
        (link) => (link.getAttribute("href") ?? "").split("/").pop() ?? "",
      );

      return { hits, faces, preloads };
    });

    console.log(`DIAG ${address} ${JSON.stringify({ ...report, fontRequests })}`);
    expect(true).toBe(true);
  });
}
