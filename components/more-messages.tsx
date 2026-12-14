"use client";

import { type Messages, NextIntlClientProvider, useLocale, useMessages } from "next-intl";
import { type ReactNode, useMemo } from "react";

// Adds messages to the ones the provider above already holds. A provider on its own would
// replace them.
export function MoreMessages({
  messages,
  children,
}: {
  // A namespace may come in part: a game's page brings its own words of Game.
  messages: { [Key in keyof Messages]?: Partial<Messages[Key]> };
  children: ReactNode;
}) {
  const locale = useLocale();
  const inherited = useMessages();
  const all = useMemo(() => ({ ...inherited, ...messages }), [inherited, messages]);

  return (
    <NextIntlClientProvider locale={locale} messages={all}>
      {children}
    </NextIntlClientProvider>
  );
}
