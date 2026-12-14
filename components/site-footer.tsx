import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/brand-mark";
import { credits } from "@/lib/credits";

// The footer's name, one word, the same in every language.
const footerName = "PlayLearn";

// The small block that closes every page: the mark, the name, one line, and what the site is made
// of, folded. It is opaque: the hero's drawing reaches under it, clipped by its stage, which a
// contrast check cannot tell.
export function SiteFooter() {
  const t = useTranslations("Footer");

  return (
    <footer className="relative mt-auto border-t bg-background">
      <div className="mx-auto flex w-full max-w-page flex-col gap-2 px-4 py-6">
        <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="flex items-center gap-2.5 font-heading text-base">
            <BrandMark />
            {footerName}
          </p>
          <p className="text-sm text-muted-foreground">{t("tagline")}</p>
        </div>
        <details className="text-sm text-muted-foreground" data-testid="credits">
          <summary className="flex min-h-11 cursor-pointer items-center justify-center font-medium sm:justify-start">
            {t("credits.summary")}
          </summary>
          <div className="flex flex-col gap-3 pt-1 pb-2 leading-6">
            <p className="max-w-reading">{t("credits.models")}</p>
            <p className="max-w-reading">{t("credits.libraries")}</p>
            <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {credits.map(({ name, licence, href }) => (
                <li key={name}>
                  <a
                    href={href}
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"
                  >
                    <span className="font-medium text-foreground">{name}</span>
                    {licence}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </details>
      </div>
    </footer>
  );
}
