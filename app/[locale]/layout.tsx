import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { fontVariables } from "@/app/fonts";
import { PointerEffects } from "@/components/fx/pointer-effects";
import { Preloader } from "@/components/preloader";
import { LazyGuide } from "@/components/guide/lazy-guide";
import { Providers } from "@/components/providers";
import { RealmBackdrop } from "@/components/realm/realm-backdrop";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { layoutNamespaces, pickMessages } from "@/i18n/messages";
import { routing } from "@/i18n/routing";
import { siteName } from "@/lib/site";
import { siteOrigin } from "@/lib/site-url";
import "../globals.css";

// The site is built once for each language.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");

  return {
    // Where a page's relative addresses, its other languages among them, are counted from.
    metadataBase: new URL(siteOrigin()),
    // A page gives its own name; the site's name follows it.
    title: { default: siteName, template: `%s — ${siteName}` },
    description: t("description"),
  };
}

// The root layout: the language is the first part of every address.
export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();

  return (
    // The night is the theme of a visitor without scripts, and of one who has not chosen.
    // next-themes' script, the first thing in <body>, adds the saved theme's class before the page
    // paints, which is why React is told that the class may differ from what it rendered.
    <html lang={locale} className={`${fontVariables} dark`} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col antialiased">
        <ThemeProvider>
          <Preloader />
          <PointerEffects />
          {/* The world behind every page: its picture, blurred and veiled, fixed under the page. */}
          <RealmBackdrop />
          {/* The messages that Client Components may use on any page. */}
          <NextIntlClientProvider messages={pickMessages(await getMessages(), layoutNamespaces)}>
            <Providers>
              {/* One header for every page, the 404 and error pages included. */}
              <SiteHeader />
              {/* The page cross-fades on navigation (app/[locale]/template.tsx); the header
                  stays still. */}
              {children}
              <SiteFooter />
              <LazyGuide />
            </Providers>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
