import { Gamepad2 } from "lucide-react";
import Link from "next/link";
import { ProgressBadge } from "@/components/progress/progress-badge";

export function SiteHeader() {
  return (
    <header className="border-b bg-background/80">
      <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-6 px-4">
        <nav aria-label="Основная навигация" className="flex items-center gap-5">
          <Link href="/" className="flex min-h-12 items-center gap-2 font-heading font-bold">
            <Gamepad2 aria-hidden="true" className="size-5 text-ring" />
            Play-Learn
          </Link>
          <Link
            href="/tracks"
            className="flex min-h-12 items-center text-sm text-muted-foreground hover:text-foreground"
          >
            Треки
          </Link>
          <Link
            href="/game"
            className="flex min-h-12 items-center text-sm text-muted-foreground hover:text-foreground"
          >
            Игра
          </Link>
        </nav>
        <ProgressBadge />
      </div>
    </header>
  );
}
