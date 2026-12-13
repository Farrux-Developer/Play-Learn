import { useTranslations } from "next-intl";
import { ProblemPage } from "@/components/problem-page";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

// Every address that leads nowhere ends here: one no route matches (app/[locale]/[...rest]), and
// a track or a lesson that does not exist. Its picture is the unfinished suzani medallion with its
// loose thread. Next.js sends this file with every page, so it stays a Server Component.
export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <ProblemPage
      kind="lost"
      code="404"
      title={t("title")}
      actions={
        <>
          <Link href="/tracks" className={buttonVariants({ size: "touch" })}>
            {t("toTracks")}
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline", size: "touch" })}>
            {t("toHome")}
          </Link>
        </>
      }
    >
      {t("text")}
    </ProblemPage>
  );
}
