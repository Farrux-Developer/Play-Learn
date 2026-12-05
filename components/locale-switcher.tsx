"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

// One page in each of the site's languages, as links: UZ, RU, EN. A link is reached with Tab and
// followed with Enter like any other, and following one is what changes the language: the address
// names it, the cookie remembers it (i18n/routing.ts), and the layout puts it on <html>.
function LocaleLinks({ pathname }: { pathname: string }) {
  const t = useTranslations("LocaleSwitcher");
  const current = useLocale();

  return (
    <div role="group" aria-label={t("label")} className="flex items-center">
      {routing.locales.map((locale) => (
        <Link
          key={locale}
          href={pathname}
          locale={locale}
          // The whole name is spoken, in the language it names: "EN — English". It is a label and
          // not hidden text, so a page in Uzbek needs no Cyrillic font for it.
          lang={locale}
          aria-label={t(`names.${locale}`)}
          aria-current={locale === current ? "true" : undefined}
          className={cn(
            "flex min-h-11 min-w-11 items-center justify-center text-sm font-medium",
            locale === current
              ? "text-foreground underline decoration-ring decoration-2 underline-offset-8"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {locale.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}

// The page that is open, in each language.
function CurrentPageLocaleLinks() {
  return <LocaleLinks pathname={usePathname()} />;
}

const subscribeToNothing = () => () => undefined;

// The language switcher of the header.
export function LocaleSwitcher() {
  // The header is built once for all the pages under it, so the address of the page is not known
  // while it is built: reading it there would leave a gap in every page for a script to fill. The
  // built header links to each language's home page, and the browser points the links at the page
  // that is open as soon as it takes the page over.
  const isInBrowser = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  return isInBrowser ? <CurrentPageLocaleLinks /> : <LocaleLinks pathname="/" />;
}
