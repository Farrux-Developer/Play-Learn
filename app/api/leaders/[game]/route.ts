import { createHash } from "node:crypto";
import { connection } from "next/server";
import { cityMissionIds } from "@/content/games/city";
import { forestMissionIds } from "@/content/games/forest";
import { warehouseMissionIds } from "@/content/games/warehouse";
import { workshopMissionIds } from "@/content/games/workshop";
import { type IslandSlug, islandOrder } from "@/lib/game/islands";
import { type Board, isPlayer, readClaim } from "@/lib/leaders/board";
import { type LeaderStorage, leaderStorage } from "@/lib/leaders/storage";

// The leaderboard of one game: GET reads its first ten, POST puts a result in, DELETE takes a
// player out. No account: a player is a random id that only their browser knows.

const totals: Readonly<Record<IslandSlug, number>> = {
  web: cityMissionIds.length,
  ai: forestMissionIds.length,
  backend: warehouseMissionIds.length,
  "game-dev": workshopMissionIds.length,
};

const WRITES_A_MINUTE = 20;
// A claim is a name and three short values.
const MOST_BYTES = 500;

type Context = { params: Promise<{ game: string }> };

const isGame = (game: string): game is IslandSlug =>
  (islandOrder as readonly string[]).includes(game);

const answer = (board: Board) => Response.json(board, { headers: { "cache-control": "no-store" } });
const refuse = (status: number) => new Response(null, { status });

// Who writes, for the limit alone: a digest, so that no address is ever stored.
function visitorOf(request: Request): string {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  return createHash("sha256").update(`play-learn:${address}`).digest("hex").slice(0, 24);
}

// Runs `work` on the game's storage, or says why it cannot.
async function withBoard(
  { params }: Context,
  work: (storage: LeaderStorage, game: IslandSlug) => Promise<Response>,
): Promise<Response> {
  await connection();
  const { game } = await params;
  if (!isGame(game)) return refuse(404);
  const storage = leaderStorage();
  if (!storage) return answer({ isShared: false });
  try {
    return await work(storage, game);
  } catch (error) {
    console.error(error);

    return refuse(503);
  }
}

async function bodyOf(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > MOST_BYTES) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

export function GET(_request: Request, context: Context) {
  return withBoard(context, async (storage, game) =>
    answer({ isShared: true, entries: await storage.top(game) }),
  );
}

export function POST(request: Request, context: Context) {
  return withBoard(context, async (storage, game) => {
    const claim = readClaim(await bodyOf(request), totals[game]);
    if (!claim) return refuse(400);
    if ((await storage.count(visitorOf(request))) > WRITES_A_MINUTE) return refuse(429);
    await storage.put(game, claim);

    return answer({ isShared: true, entries: await storage.top(game) });
  });
}

export function DELETE(request: Request, context: Context) {
  return withBoard(context, async (storage, game) => {
    const body = await bodyOf(request);
    const player =
      typeof body === "object" && body !== null && "player" in body ? body.player : undefined;
    if (!isPlayer(player)) return refuse(400);
    if ((await storage.count(visitorOf(request))) > WRITES_A_MINUTE) return refuse(429);
    await storage.drop(game, player);

    return answer({ isShared: true, entries: await storage.top(game) });
  });
}
