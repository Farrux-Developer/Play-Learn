import { defineRouting } from "next-intl/routing";

// The languages of the site, and how an address names one: /uz, /ru and /en start every address.
// An address without a language is sent to one by proxy.ts.
export const routing = defineRouting({
  locales: ["uz", "ru", "en"],
  defaultLocale: "uz",
  // The default, written out because the other choice was weighed: with "as-needed" the Uzbek
  // pages would have no prefix and reach the browser through a rewrite, and a prerendered page
  // that is served through a rewrite knows another address on the server than in the browser.
  localePrefix: "always",
  // The language a visitor opened last. Kept for a year, not for one sitting of the browser.
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
  // Every page names its other languages in its own <head> (lib/alternates.ts), so the proxy has
  // no `Link` header to add.
  alternateLinks: false,
});
