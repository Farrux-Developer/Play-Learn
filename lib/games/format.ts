// Numbers as the stage writes them: digits and a decimal comma in Russian and Uzbek, a point in
// English. Written by hand, because Chrome has no Uzbek data for Intl.

import type { Locale } from "next-intl";

export function decimal(value: number, locale: Locale, digits?: number): string {
  const text = digits === undefined ? String(value) : value.toFixed(digits);

  return locale === "en" ? text : text.replace(".", ",");
}
