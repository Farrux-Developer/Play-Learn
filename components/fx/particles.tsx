import { cn } from "@/lib/utils";

// Where the dots float, in percent of the box, with their size and their place in the cycle: along
// the edges, never over the text. Fixed, so the server and the browser draw the same.
const dots = [
  { x: 2, y: 18, size: 6, delay: 0, dir: "dir-web" },
  { x: 5, y: 62, size: 4, delay: -3, dir: "dir-ai" },
  { x: 3, y: 88, size: 5, delay: -6, dir: "dir-game-dev" },
  { x: 30, y: 3, size: 3, delay: -1.5, dir: "dir-backend" },
  { x: 68, y: 4, size: 4, delay: -4.5, dir: "dir-web" },
  { x: 96, y: 34, size: 6, delay: -7, dir: "dir-ai" },
  { x: 97, y: 70, size: 3, delay: -2, dir: "dir-backend" },
  { x: 94, y: 92, size: 5, delay: -5.5, dir: "dir-game-dev" },
] as const;

// A few soft dots of the directions' colours that float up and down behind a section.
export function Particles({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      data-decoration
      className={cn("pointer-events-none absolute inset-0 -z-10", className)}
    >
      {dots.map(({ x, y, size, delay, dir }) => (
        <span
          key={`${String(x)}-${String(y)}`}
          className={cn("float-slow absolute rounded-full particle", dir)}
          style={{
            left: `${String(x)}%`,
            top: `${String(y)}%`,
            width: size,
            height: size,
            animationDelay: `${String(delay)}s`,
          }}
        />
      ))}
    </div>
  );
}
