import { Gamepad2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ProgressBadge } from "@/components/progress/progress-badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link } from "@/i18n/navigation";
import { siteName } from "@/lib/site";

// The header of every page: the root layout mounts it once.
export function SiteHeader() {
  const t = useTranslations("Header");

  return (
    <header className="border-b bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-x-3 px-4 md:gap-x-6">
        <nav aria-label={t("navigation")} className="order-1 flex items-center gap-4 md:gap-5">
          <Link href="/" className="flex min-h-12 items-center gap-2 font-heading font-bold">
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-web-from to-ai-to text-white"
            >
              <Gamepad2 className="size-5" />
            </span>
            {siteName}
          </Link>
          <Link
            href="/tracks"
            className="flex min-h-12 items-center text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            {t("tracks")}
          </Link>
          <Link
            href="/game"
            className="flex min-h-12 items-center text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            {t("game")}
          </Link>
        </nav>
        {/* Below a desktop's width the badge and the languages have a row of their own. Beside the
            links the badge would fit or not by the width of its numbers, and the page under it
            would jump when they arrive. */}
        <div className="order-3 flex w-full items-center justify-between gap-x-6 md:order-2 md:ml-auto md:w-auto">
          <ProgressBadge />
          <LocaleSwitcher />
        </div>
        {/* On a phone the button shares the first row with the links (it comes second in the
            row, after them); beside the languages on a desktop it comes last. Its box has room
            around the icon, so it hangs out a little to line the icon up with the page's edge. */}
        <ThemeToggle className="order-2 -mr-2 md:order-3 md:mr-0" />
      </div>
    </header>
  );
}
