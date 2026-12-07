import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { fontVariables } from "@/app/fonts";
import { CursorFollower } from "@/components/fx/cursor-follower";
import { PageTransition } from "@/components/fx/page-transition";
import { Providers } from "@/components/providers";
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
    // `dark` is the theme of a visitor without scripts, and of one who has not chosen: next-themes'
    // script, the first thing in <body>, keeps it or swaps it for the saved theme before the page
    // paints, which is why React is told that the class may differ from what it rendered.
    <html lang={locale} className={`${fontVariables} dark`} suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          {/* The messages that Client Components may use on any page. */}
          <NextIntlClientProvider messages={pickMessages(await getMessages(), layoutNamespaces)}>
            <Providers>
              {/* One header for every page, the 404 and error pages included. */}
              <SiteHeader />
              {/* The page cross-fades on navigation; the header stays still. */}
              <PageTransition>{children}</PageTransition>
              <CursorFollower />
            </Providers>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
