import { hasLocale, type Messages } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as addressLocale } from "next/root-params";
import { routing } from "@/i18n/routing";

// What next-intl works with while a page renders: its language and that language's messages.
export default getRequestConfig(async ({ locale }) => {
  // The language comes from the address (/uz/…). A caller passes `locale` only where there is no
  // such address to read, as app/sitemap.ts does.
  const requested = locale ?? (await addressLocale());
  // app/[locale] also matches an address like /favicon.ico, which names no language.
  if (!hasLocale(routing.locales, requested)) notFound();

  // TypeScript knows en.json message by message, which is how a call's arguments are checked.
  // The other two files have the same keys and placeholders (`npm run i18n:check` proves it), so
  // they take its type.
  const { default: messages } = (await import(`../messages/${requested}.json`)) as {
    default: Messages;
  };

  return { locale: requested, messages };
});
