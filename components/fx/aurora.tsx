import { cn } from "@/lib/utils";

// Soft clouds of the directions' colours drifting behind a section: radial gradients, already soft,
// so no blur filter is needed, moved only by transform (`drift`, none under reduced motion). The
// night's are faint enough that the text over them keeps its contrast (see tests/e2e/helpers/axe.ts).
export function Aurora({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      data-decoration
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden mask-b-from-60% mask-b-to-100%",
        className,
      )}
    >
      <div className="drift aurora-blob top-[-20%] left-[-10%] size-[60%] dir-web" />
      <div className="drift aurora-blob top-[-10%] right-[-15%] size-[55%] dir-ai [animation-delay:-8s]" />
      <div className="drift aurora-blob bottom-[-25%] left-[25%] size-[50%] dir-backend [animation-delay:-16s]" />
    </div>
  );
}
