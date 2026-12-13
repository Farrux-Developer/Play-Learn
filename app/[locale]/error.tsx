"use client"; // Error boundaries must be Client Components.

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { ProblemPage } from "@/components/problem-page";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type RouteErrorProps = {
  error: unknown;
  // Fetches and renders the failed part again.
  retry: () => void;
};

// Shown in place of any page that fails while rendering. The root layout stays, so the header
// and the learner's progress are still there. An error in the layout itself goes to
// app/global-error.tsx.
export default function RouteError({ error, retry }: RouteErrorProps) {
  const t = useTranslations("RouteError");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ProblemPage
      kind="broken"
      code={t("folio")}
      title={t("title")}
      actions={
        <>
          <Button
            size="touch"
            onClick={() => {
              retry();
            }}
          >
            {t("retry")}
          </Button>
          <Link href="/tracks" className={buttonVariants({ variant: "outline", size: "touch" })}>
            {t("toTracks")}
          </Link>
        </>
      }
    >
      <span role="alert">{t("text")}</span>
    </ProblemPage>
  );
}
