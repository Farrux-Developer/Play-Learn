import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/brand-mark";

// The footer's name, one word, the same in every language.
const footerName = "PlayLearn";

// The small block that closes every page: the mark, the name and one line, on a bar of glass over
// the page's world.
export function SiteFooter() {
  const t = useTranslations("Footer");

  return (
    <footer className="relative mt-auto border-t bg-background/72 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-page flex-col items-center gap-2 px-4 py-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="flex items-center gap-2.5 font-heading text-base">
          <BrandMark />
          {footerName}
        </p>
        <p className="text-sm text-muted-foreground">{t("tagline")}</p>
      </div>
    </footer>
  );
}
