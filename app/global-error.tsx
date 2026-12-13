"use client"; // Error boundaries must be Client Components.

import type { Locale, Messages } from "next-intl";
import { useEffect, useSyncExternalStore } from "react";
import { fontVariables } from "@/app/fonts";
import { routing } from "@/i18n/routing";
import { siteName } from "@/lib/site";
import "./globals.css";

type GlobalErrorProps = {
  error: unknown;
  // Fetches and renders the failed part again.
  retry: () => void;
};

// This page's own messages in every language. The layout it replaces is what hands a page its
// messages, so next.config.ts writes these few into this file's script while the site is built.
const messages = JSON.parse(process.env.GLOBAL_ERROR_MESSAGES ?? "{}") as Partial<
  Record<Locale, Messages["GlobalError"]>
>;

const subscribeToNothing = () => () => undefined;

// The language that the address names: /ru/tracks is in Russian.
function addressLocale(): Locale {
  const [, first] = window.location.pathname.split("/");

  return routing.locales.find((locale) => locale === first) ?? routing.defaultLocale;
}

// The site's two buttons, written out: the glazed key and the plain tile (components/ui/button.tsx).
// Focus is the gilt outline of app/globals.css, as everywhere. The key's face travels onto its
// base in the `glazed-key` utility itself.
const button =
  "inline-flex min-h-11 items-center justify-center rounded-tile border px-4 text-sm font-medium";

// The khatam's solid star, its middle open (components/khatam.tsx, variant "solid"), written out
// as one path so that the section rule needs no import.
const KHATAM =
  "M12 2L14.929 4.929L19.071 4.929L19.071 9.071L22 12L19.071 14.929L19.071 19.071L14.929 19.071L12 22L9.071 19.071L4.929 19.071L4.929 14.929L2 12L4.929 9.071L4.929 4.929L9.071 4.929ZM13.611 8.111L15.889 10.389L15.889 13.611L13.611 15.889L10.389 15.889L8.111 13.611L8.111 10.389L10.389 8.111Z";

// Shown when the root layout itself fails, the header for one. It replaces the layout, so it
// brings its own document, styles and fonts. It is built from plain elements, with no component
// of the app: this file is downloaded with every page, apart from the layout, and whatever it
// imported would be downloaded a second time.
export default function GlobalError({ error, retry }: GlobalErrorProps) {
  const locale = useSyncExternalStore(
    subscribeToNothing,
    addressLocale,
    () => routing.defaultLocale,
  );
  const t = messages[locale];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang={locale} className={`${fontVariables} dark`}>
      <body className="antialiased">
        {/* An error boundary cannot export `metadata`; React lifts <title> into <head>. */}
        <title>{`${t?.metaTitle ?? ""} — ${siteName}`}</title>
        {/* The thread of the four directions, as the header draws it across the top of every page. */}
        <div aria-hidden="true" className="thread" />
        <main className="mx-auto flex min-h-[60vh] w-full max-w-page flex-col justify-center gap-6 px-4 py-8">
          <div className="flex flex-col gap-3">
            {/* The section rule, as components/page.tsx lays it out: a small gilt khatam, then the
                hairline. */}
            <div aria-hidden="true" className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="size-2 shrink-0 text-gilt" focusable="false">
                <path d={KHATAM} fill="currentColor" fillRule="evenodd" />
              </svg>
              <span className="h-px flex-1 bg-border" />
            </div>
            <h1 className="text-display">{t?.title}</h1>
            <p
              role="alert"
              className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg"
            >
              {t?.text}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className={`${button} glazed-key border-transparent bg-primary font-heading text-primary-foreground`}
              onClick={() => {
                retry();
              }}
            >
              {t?.retry}
            </button>
            {/* A fresh copy of the page and its scripts, in case the ones here are what failed. */}
            <button
              type="button"
              className={`${button} border-border bg-secondary text-secondary-foreground hover:bg-accent`}
              onClick={() => {
                window.location.reload();
              }}
            >
              {t?.reload}
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
