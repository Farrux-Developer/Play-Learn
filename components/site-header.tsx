import { Gamepad2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ProgressBadge } from "@/components/progress/progress-badge";
import { SoundToggle } from "@/components/sound-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link } from "@/i18n/navigation";
import { siteName } from "@/lib/site";

// The header of every page: the root layout mounts it once. It floats as a glass bar with rounded
// ends over the top of the page; it does not stick, so nothing but the page's backdrop ever lies
// behind its glass.
export function SiteHeader() {
  const t = useTranslations("Header");

  return (
    <header className="px-1 pt-1.5 sm:px-4 sm:pt-3">
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-x-3 rounded-3xl border glass px-2 shadow-soft sm:px-4 lg:gap-x-4">
        {/* At 360 px the links and the theme button just share one row, in every language: Unbounded
            is a wide face, and Russian's links leave about ten pixels. A wider gap there would push
            the button onto a row of its own. */}
        <nav aria-label={t("navigation")} className="order-1 flex items-center gap-2 sm:gap-4">
          <Link
            href="/"
            className="group flex min-h-12 items-center gap-1.5 font-heading text-sm font-bold sm:text-base"
          >
            <span className="flex size-6 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft sm:size-7">
              <Gamepad2 aria-hidden="true" className="icon-wiggle size-3.5 sm:size-4" />
            </span>
            {siteName}
          </Link>
          <Link
            href="/play"
            className="link-underline flex min-h-12 items-center text-sm text-muted-foreground hover:text-foreground"
          >
            {t("learn")}
          </Link>
          <Link
            href="/tracks"
            className="link-underline flex min-h-12 items-center text-sm text-muted-foreground hover:text-foreground"
          >
            {t("reference")}
          </Link>
        </nav>
        {/* Below a desktop's width the badge and the languages have a row of their own. Beside the
            links the badge would fit or not by the width of its numbers, and the page under it
            would jump when they arrive. */}
        <div className="order-3 flex w-full items-center justify-between gap-x-6 lg:order-2 lg:ml-auto lg:w-auto lg:gap-x-3">
          <ProgressBadge />
          <div className="flex items-center">
            <SoundToggle />
            <LocaleSwitcher />
          </div>
        </div>
        {/* On a phone the button shares the first row with the links (it comes second in the
            row, after them); beside the languages on a desktop it comes last. Its box has room
            around the icon, so it hangs out a little to line the icon up with the page's edge. */}
        <ThemeToggle className="order-2 -mr-2 lg:order-3 lg:mr-0" />
      </div>
    </header>
  );
}
