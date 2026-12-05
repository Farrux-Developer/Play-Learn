// What the browser's own Intl knows about the site's languages.
import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
const facts = await page.evaluate(() => {
  const out = {};
  for (const locale of ["uz", "uz-Latn", "uz-Latn-UZ", "uz-UZ", "ru", "en", "kk", "tr"]) {
    const number = new Intl.NumberFormat(locale);
    const text = number.format(1250.5);
    out[locale] = {
      text,
      codes: [...text].map((char) => char.codePointAt(0).toString(16)).join(" "),
      number: Intl.NumberFormat.supportedLocalesOf(locale),
      resolved: number.resolvedOptions().locale,
      plural: Intl.PluralRules.supportedLocalesOf(locale),
      categories: [0, 1, 2, 5, 21].map((n) => new Intl.PluralRules(locale).select(n)).join(","),
      date: new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(2026, 11, 5)),
      dates: Intl.DateTimeFormat.supportedLocalesOf(locale),
    };
  }
  out.default = new Intl.NumberFormat().resolvedOptions().locale;
  out.agent = navigator.userAgent;
  return out;
});
console.log(JSON.stringify(facts, null, 1));
await browser.close();
