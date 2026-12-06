import type { Messages } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";
import { MoreMessages } from "@/components/more-messages";
import { pickMessages } from "@/i18n/messages";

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
