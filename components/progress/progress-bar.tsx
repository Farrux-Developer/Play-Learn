import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number;
  max: number;
  label: string;
  className?: string;
};

export function ProgressBar({ value, max, label, className }: ProgressBarProps) {
  const share = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-2 overflow-hidden rounded-full bg-muted", className)}
    >
      {/* The fill is as wide as the track and scaled to its share: it grows by transform. */}
      <div
        className="h-full origin-left rounded-full bg-linear-to-r from-success to-primary motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out"
        style={{ transform: `scaleX(${String(share)})` }}
      />
    </div>
  );
}
