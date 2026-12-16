import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/brand-mark";
import { HeaderLink } from "@/components/header-link";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { TourButton } from "@/components/tour/tour-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link } from "@/i18n/navigation";
import { siteName } from "@/lib/site";

// The header of every page: the root layout mounts it once. A bar of glass over the page's world,
// blurred behind it, with a hairline under it. It scrolls away with the page: kept at the top, its
// glass would pass over the home page's night panorama, where the dawn's ink no longer reads: the mark, "Home", "Learn", the language and the day and night switch.
// It holds one row at every width, 64 px tall, and nothing in it depends on what the browser loads
// later: the fonts arrive inside boxes of fixed height, and the scripts change only attributes (the
// current link, the theme button's state), so the page under it never jumps.
//
// Every part of the row is a target of 44 by 44 px or more. The wordmark beside the mark shows from
// 640 px; below that it is the link's name alone.
export function SiteHeader() {
  const t = useTranslations("Header");

  return (
    <header className="relative z-10 border-b bg-background/72 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 w-full max-w-page items-center gap-2 px-3 sm:gap-6 sm:px-4">
        <Link
          href="/"
          data-logo
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2.5 font-heading text-lg whitespace-nowrap"
        >
          <BrandMark />
          <span className="sr-only sm:not-sr-only">{siteName}</span>
        </Link>
        <nav aria-label={t("navigation")} className="flex min-w-0 items-center gap-3 sm:gap-6">
          <HeaderLink href="/">{t("home")}</HeaderLink>
          <HeaderLink href="/play">{t("learn")}</HeaderLink>
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
          {/* A phone's bar has no room for it: there the hero has the button. */}
          <TourButton className="hidden md:inline-flex" />
          <LocaleSwitcher />
          {/* The button's box has room around the icon, so it hangs out a little to line the icon
              up with the page's edge. */}
          <ThemeToggle className="-mr-2" />
        </div>
      </div>
    </header>
  );
}
