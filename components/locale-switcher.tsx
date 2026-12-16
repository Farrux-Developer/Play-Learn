"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

// One page in each of the site's languages, as links: UZ, RU, EN. A link is reached with Tab and
// followed with Enter like any other, and following one is what changes the language: the address
// names it, the cookie remembers it (i18n/routing.ts), and the layout puts it on <html>.
function LocaleLink({
  locale,
  pathname,
  className,
}: {
  locale: (typeof routing.locales)[number];
  pathname: string;
  className?: string;
}) {
  const t = useTranslations("LocaleSwitcher");
  const current = useLocale();

  return (
    <Link
      href={pathname}
      locale={locale}
      // The whole name is spoken, in the language it names: "EN — English". It is a label and not
      // hidden text, so a page in Uzbek needs no Cyrillic font for it.
      lang={locale}
      aria-label={t(`names.${locale}`)}
      aria-current={locale === current ? "true" : undefined}
      className={cn(
        "flex min-h-11 min-w-11 items-center rounded-tile text-sm font-semibold",
        // The language in use is a raised piece of the tray, so it is told by more than colour.
        locale === current
          ? "bg-background text-foreground shadow-glass"
          : "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      {locale.toUpperCase()}
    </Link>
  );
}

// From 640 px: a segmented tray, UZ RU EN, each code a 44 px square.
function LocaleRow({ pathname }: { pathname: string }) {
  const t = useTranslations("LocaleSwitcher");

  return (
    <div
      role="group"
      aria-label={t("label")}
      className="hidden items-center gap-1 rounded-tile bg-muted p-1 sm:flex"
    >
      {routing.locales.map((locale) => (
        <LocaleLink key={locale} locale={locale} pathname={pathname} className="justify-center" />
      ))}
    </div>
  );
}

// Below 640 px the header's one row has no room for three keys of 44 px, so the language is one
// key with the current code, which opens the three. It is a <details>: it opens without scripts,
// and once they run it also closes on Escape, on a tap elsewhere, and when the page changes.
function LocaleMenu({ pathname }: { pathname: string }) {
  const t = useTranslations("LocaleSwitcher");
  const current = useLocale();
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname, current]);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      const details = menu.current;
      if (details?.open && event.target instanceof Node && !details.contains(event.target)) {
        details.open = false;
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      const details = menu.current;
      if (event.key !== "Escape" || !details?.open) return;
      details.open = false;
      details.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <details ref={menu} aria-label={t("label")} className="relative sm:hidden">
      <summary className="flex size-11 cursor-pointer list-none items-center justify-center text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <span className="flex size-9 items-center justify-center rounded-tile bg-muted">
          {current.toUpperCase()}
        </span>
      </summary>
      <div className="absolute top-full right-0 z-50 mt-1 flex flex-col rounded-tile border bg-background p-1 shadow-lifted">
        {routing.locales.map((locale) => (
          <LocaleLink key={locale} locale={locale} pathname={pathname} className="px-4" />
        ))}
      </div>
    </details>
  );
}

function LocaleLinks({ pathname }: { pathname: string }) {
  return (
    <>
      <LocaleMenu pathname={pathname} />
      <LocaleRow pathname={pathname} />
    </>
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
