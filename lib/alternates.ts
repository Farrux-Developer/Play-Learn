import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

// One page's address in each language, by `hreflang` value. `x-default` is where a visitor whose
// language the site does not have should land: the page in the default language.
export function languageAddresses(href: string): Record<string, string> {
  return {
    ...Object.fromEntries(routing.locales.map((locale) => [locale, getPathname({ locale, href })])),
    "x-default": getPathname({ locale: routing.defaultLocale, href }),
  };
}

// What a page tells search engines about its address: which one is its own, and where the same
// page is in the other languages. `href` is the address without a language, like "/tracks/web".
export function pageAlternates(locale: Locale, href: string): NonNullable<Metadata["alternates"]> {
  return { canonical: getPathname({ locale, href }), languages: languageAddresses(href) };
}
