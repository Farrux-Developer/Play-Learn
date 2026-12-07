import { cn } from "@/lib/utils";

// A soft wave between two sections: two strokes in the accent's gradient, drawn to the width of the
// page. Decoration only.
export function WaveDivider({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 48"
      preserveAspectRatio="none"
      className={cn("h-8 w-full sm:h-12", flip && "-scale-x-100", className)}
    >
      <defs>
        <linearGradient id="wave-stroke" x1="0" x2="1">
          <stop offset="0" stopColor="var(--accent-from)" stopOpacity="0" />
          <stop offset="0.3" stopColor="var(--accent-from)" stopOpacity="0.55" />
          <stop offset="0.7" stopColor="var(--accent-via)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--accent-to)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 30 C 150 6, 300 6, 450 26 S 750 46, 900 24 S 1100 4, 1200 20"
        fill="none"
        stroke="url(#wave-stroke)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M0 36 C 180 18, 330 20, 480 34 S 780 44, 930 30 S 1110 16, 1200 28"
        fill="none"
        stroke="url(#wave-stroke)"
        strokeWidth="1"
        strokeOpacity="0.6"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
