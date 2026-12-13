import type { Berry } from "@/lib/games/forest/berries";
import { berryColour, spotCount } from "@/lib/games/forest/scene";
import type { Basket } from "@/lib/games/forest/source";

// A berry as a small drawing, on the dish of the basket it lies in: round for the edible ones,
// square for the poisonous ones, none while it is not sorted.
export function BerryIcon({ berry, basket }: { berry: Berry; basket: Basket }) {
  const r = 8.5 + berry.size * 1.5;

  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className="size-9">
      {basket === 1 && <circle cx="18" cy="18" r="16" className="fill-success/40" />}
      {basket === 0 && <rect x="3" y="3" width="30" height="30" className="fill-destructive/40" />}
      <circle cx="18" cy="18" r={r} fill={berryColour(berry.hue)} />
      {Array.from({ length: spotCount(berry.spots) }, (_, spot) => (
        <circle
          key={spot}
          cx={18 + Math.cos(spot * 2.4) * r * 0.58}
          cy={18 + Math.sin(spot * 2.4) * r * 0.58}
          r={r * 0.17}
          fill="#fff8ea"
        />
      ))}
    </svg>
  );
}
