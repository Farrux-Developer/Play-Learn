"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";
import { fontVariables } from "@/app/fonts";
import { ProblemPage } from "@/components/problem-page";
import { Button } from "@/components/ui/button";
import "./globals.css";

type GlobalErrorProps = {
  error: unknown;
  // Fetches and renders the failed part again.
  retry: () => void;
};

// Shown when the root layout itself fails, the header for one. It replaces the layout, so it
// brings its own document, styles and fonts, and it leans on as little of the app as it can.
export default function GlobalError({ error, retry }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="ru" className={`${fontVariables} dark`}>
      <body className="antialiased">
        {/* An error boundary cannot export `metadata`; React lifts <title> into <head>. */}
        <title>Ошибка — Play-Learn</title>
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
              {/* A fresh copy of the page and its scripts, in case the ones here are what failed. */}
              <Button
                variant="outline"
                size="touch"
                onClick={() => {
                  window.location.reload();
                }}
              >
                Обновить страницу
              </Button>
            </>
          }
        >
          <span role="alert">
            Сайт не смог открыться. Ваш прогресс сохранён в этом браузере и не пострадал.
          </span>
        </ProblemPage>
      </body>
    </html>
  );
}
