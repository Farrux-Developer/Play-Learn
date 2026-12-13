import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number;
  max: number;
  label: string;
  // What the fill is painted in: `done`, pistachio, where the bar is a status of its own; or
  // `direction`, the colour of the direction around it (a `dir-*` element), where the direction's
  // band is beside it and a status colour would read as a verdict.
  tone?: "done" | "direction";
  className?: string;
};

export function ProgressBar({ value, max, label, tone = "done", className }: ProgressBarProps) {
  const share = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-1.5 overflow-hidden bg-muted", className)}
    >
      {/* The fill is as wide as the track and scaled to its share: it grows by transform. */}
      <div
        className={cn(
          "h-full origin-left motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-astrolabe",
          tone === "done" ? "bg-success" : "bg-dir",
        )}
        style={{ transform: `scaleX(${String(share)})` }}
      />
    </div>
  );
}
