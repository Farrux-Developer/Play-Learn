import { cn } from "@/lib/utils";

// The site's mark: four round game pieces on a little board, one in each direction's colour (Web,
// AI, Backend, Game Dev). Always decorative: the words beside it say what it stands for.
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn("size-6 shrink-0", className)}
    >
      <rect x="1" y="1" width="10" height="10" rx="3.5" fill="var(--island-web)" />
      <rect x="13" y="1" width="10" height="10" rx="5" fill="var(--island-ai)" />
      <rect x="1" y="13" width="10" height="10" rx="5" fill="var(--island-backend)" />
      <rect x="13" y="13" width="10" height="10" rx="3.5" fill="var(--island-game-dev)" />
    </svg>
  );
}
