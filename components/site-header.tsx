import { Gamepad2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ProgressBadge } from "@/components/progress/progress-badge";
import { Link } from "@/i18n/navigation";
import { siteName } from "@/lib/site";

// The header of every page: the root layout mounts it once.
export function SiteHeader() {
  const t = useTranslations("Header");

  return (
    <header className="border-b bg-background/80">
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-x-6 px-4">
        <nav aria-label={t("navigation")} className="flex items-center gap-5">
          <Link href="/" className="flex min-h-12 items-center gap-2 font-heading font-bold">
            <Gamepad2 aria-hidden="true" className="size-5 text-ring" />
            {siteName}
          </Link>
          <Link
            href="/tracks"
            className="flex min-h-12 items-center text-sm text-muted-foreground hover:text-foreground"
          >
            {t("tracks")}
          </Link>
          <Link
            href="/game"
            className="flex min-h-12 items-center text-sm text-muted-foreground hover:text-foreground"
          >
            {t("game")}
          </Link>
        </nav>
        {/* Below a desktop's width the badge and the languages have a row of their own. Beside the
            links the badge would fit or not by the width of its numbers, and the page under it
            would jump when they arrive. */}
        <div className="flex w-full items-center justify-between gap-x-6 md:w-auto">
          <ProgressBadge />
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}
