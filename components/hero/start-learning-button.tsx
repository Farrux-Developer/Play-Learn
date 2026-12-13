import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// The hero's one button: the glazed key, 56 px tall, which presses 3 px into its base
// (components/ui/button.tsx). It leads to the choice of the four games, `/game`; the link fetches
// that page while it is on screen, so a press opens it at once. `children` is its text, which the
// server has in the page's language.
export function StartLearningButton({ children }: { children: ReactNode }) {
  return (
    <Link
      href="/game"
      className={cn(buttonVariants({ size: "touch" }), "h-14 shrink-0 gap-2.5 px-8 text-base")}
    >
      {children}
      <ArrowRight aria-hidden="true" className="size-5" />
    </Link>
  );
}
