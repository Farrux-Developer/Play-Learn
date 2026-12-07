import { cn } from "cn";

// A placeholder that keeps the place of what is still coming, with a soft light that sweeps
// across it (a translated pseudo-element; still under prefers-reduced-motion).
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "relative shimmer overflow-hidden rounded-lg bg-muted after:absolute after:inset-0 after:-translate-x-full after:bg-linear-to-r after:from-transparent after:via-foreground/6 after:to-transparent",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
