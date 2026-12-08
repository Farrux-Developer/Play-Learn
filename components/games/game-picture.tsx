import { PetPicture } from "@/components/games/ai/pet-world";
import { ServerRoomPicture } from "@/components/games/backend/server-room";
import { LabPicture } from "@/components/games/game-dev/lab";
import { WorldBackdrop } from "@/components/games/web/world-backdrop";
import type { GameIsland } from "@/lib/games/islands";

const pictures: Record<GameIsland, () => React.JSX.Element> = {
  web: WorldBackdrop,
  ai: PetPicture,
  backend: ServerRoomPicture,
  "game-dev": LabPicture,
};

// The still picture of an island's game, drawn by the server in the box the game's stage then
// takes: nothing below it moves when the game arrives.
export function GamePicture({ island }: { island: GameIsland }) {
  const Picture = pictures[island];

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border">
      <Picture />
    </div>
  );
}
