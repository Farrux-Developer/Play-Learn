import type { routing } from "@/i18n/routing";
import type messages from "@/messages/en.json";

// Tells next-intl the site's languages and messages, so that a wrong language, a missing key or a
// missing argument of a message is a type error.
declare module "next-intl" {
  // Declaration merging needs an interface.
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
