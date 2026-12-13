import { useTranslations } from "next-intl";
import { HeaderLink } from "@/components/header-link";
import { Khatam } from "@/components/khatam";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link } from "@/i18n/navigation";
import { siteName } from "@/lib/site";

// The header of every page: the root layout mounts it once. An opaque bar in the page's own colour
// with a hairline under it, and over it the thread, the four directions' colours, across the very
// top of the page. It holds one row at every width, 64 px tall, and nothing in it depends on what
// the browser loads later: the fonts arrive inside boxes of fixed height, and the scripts change
// only attributes (the current link, the theme button's state), so the page under it never jumps.
//
// Every part of the row is a target of 44 by 44 px or more. At 360 px the mark, the two links, the
// language key and the theme button leave about 48 px in Russian, whose reference link is the
// widest (Inter at 14 px: 83 px). The wordmark beside the mark shows from 640 px: Unbounded sets
// "Play-Learn" 102 px wide at 16 px, and below that it is the link's name alone.
export function SiteHeader() {
  const t = useTranslations("Header");

  return (
    <header className="border-b bg-background">
      <div aria-hidden="true" className="thread" />
      <div className="mx-auto flex h-16 w-full max-w-page items-center gap-2 px-3 sm:gap-6 sm:px-4">
        <nav aria-label={t("navigation")} className="flex min-w-0 items-center gap-3 sm:gap-6">
          <Link
            href="/"
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2.5 font-heading text-base whitespace-nowrap"
          >
            <Khatam className="size-6 shrink-0 text-gilt" />
            <span className="sr-only sm:not-sr-only">{siteName}</span>
          </Link>
          <HeaderLink href="/game">{t("games")}</HeaderLink>
          <HeaderLink href="/tracks">{t("reference")}</HeaderLink>
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
          <LocaleSwitcher />
          {/* The button's box has room around the icon, so it hangs out a little to line the icon
              up with the page's edge. */}
          <ThemeToggle className="-mr-2" />
        </div>
      </div>
    </header>
  );
}
