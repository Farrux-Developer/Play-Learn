import { cn } from "@/lib/utils";

// A placeholder that keeps the place of what is still coming: a static ikat stripe in `muted`
// (app/globals.css), with a faint light that sweeps across it, a translated pseudo-element. Under
// prefers-reduced-motion the light is not there at all and the stripe stays still.
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "light-sweep relative overflow-hidden rounded-sm ikat after:absolute after:inset-0 after:bg-linear-to-r after:from-transparent after:via-foreground/5 after:to-transparent motion-reduce:after:hidden",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
