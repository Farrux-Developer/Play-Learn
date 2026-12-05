import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { ProblemPage } from "@/components/problem-page";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Страница не найдена — Play-Learn",
};

// Every address that leads nowhere ends here: one no route matches, and a track or a lesson that
// does not exist. Next.js sends this file with every page, so it stays a Server Component.
export default function NotFound() {
  return (
    <ProblemPage
      title="Такой страницы нет"
      actions={
        <>
          <Link href="/tracks" className={buttonVariants({ size: "touch" })}>
            К учебным трекам
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline", size: "touch" })}>
            На главную
          </Link>
        </>
      }
    >
      Возможно, в адресе опечатка или урок переехал.
    </ProblemPage>
  );
}
