"use client"; // Error boundaries must be Client Components.

import { Link } from "@/i18n/navigation";
import { useEffect } from "react";
import { ProblemPage } from "@/components/problem-page";
import { Button, buttonVariants } from "@/components/ui/button";

type RouteErrorProps = {
  error: unknown;
  // Fetches and renders the failed part again.
  retry: () => void;
};

// Shown in place of any page that fails while rendering. The root layout stays, so the header
// and the learner's progress are still there. An error in the layout itself goes to
// app/global-error.tsx.
export default function RouteError({ error, retry }: RouteErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ProblemPage
      title="Что-то пошло не так"
      actions={
        <>
          <Button
            size="touch"
            onClick={() => {
              retry();
            }}
          >
            Попробовать снова
          </Button>
          <Link href="/tracks" className={buttonVariants({ variant: "outline", size: "touch" })}>
            К учебным трекам
          </Link>
        </>
      }
    >
      <span role="alert">
        Страница не смогла показаться. Ваш прогресс сохранён в этом браузере и не пострадал.
      </span>
    </ProblemPage>
  );
}
