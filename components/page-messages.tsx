import type { Messages } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";
import { MoreMessages } from "@/components/more-messages";
import { gameMessages, pickMessages } from "@/i18n/messages";
import type { GameIsland } from "@/lib/games/islands";

type PageMessagesProps = {
  namespaces: readonly (keyof Messages)[];
  children: ReactNode;
};

// Hands the Client Components inside it the messages of `namespaces`, on top of those that the
// layout gives every page (i18n/messages.ts).
export async function PageMessages({ namespaces, children }: PageMessagesProps) {
  return (
    <MoreMessages messages={pickMessages(await getMessages(), namespaces)}>{children}</MoreMessages>
  );
}

// The same for an island's game, which gets its own words and not the other games'.
export async function GameMessages({
  island,
  children,
}: {
  island: GameIsland;
  children: ReactNode;
}) {
  return (
    <MoreMessages messages={gameMessages(await getMessages(), island)}>{children}</MoreMessages>
  );
}
