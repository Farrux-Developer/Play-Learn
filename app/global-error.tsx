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

const button =
  "inline-flex min-h-11 items-center justify-center rounded-lg border px-4 text-sm font-medium outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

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
        <main className="mx-auto flex min-h-[60vh] w-full max-w-page flex-col items-center justify-center gap-6 px-4 py-8 text-center">
          <div className="flex flex-col items-center gap-3">
            <h1 className="text-3xl font-bold sm:text-4xl">{t?.title}</h1>
            <p role="alert" className="max-w-2xl leading-7 text-muted-foreground">
              {t?.text}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className={`${button} border-transparent bg-primary text-primary-foreground hover:bg-primary/80`}
              onClick={() => {
                retry();
              }}
            >
              {t?.retry}
            </button>
            {/* A fresh copy of the page and its scripts, in case the ones here are what failed. */}
            <button
              type="button"
              className={`${button} border-input bg-input/30 hover:bg-input/50`}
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
