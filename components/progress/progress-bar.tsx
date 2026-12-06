import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number;
  max: number;
  label: string;
  className?: string;
  // The fill: a token's colour, or a gradient (`bg-linear-to-r` and its stops).
  fill?: string;
};

// A bar that fills from where it was to where it is now, so a gain is seen growing.
export function ProgressBar({
  value,
  max,
  label,
  className,
  fill = "bg-success",
}: ProgressBarProps) {
  const share = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-2.5 overflow-hidden rounded-full bg-muted", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none",
          fill,
        )}
        style={{ width: `${String(share * 100)}%` }}
      />
    </div>
  );
}
