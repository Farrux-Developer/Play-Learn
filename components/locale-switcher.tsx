import { Suspense } from "react";
import { CurrentPageLocaleLinks, LocaleLinks } from "@/components/locale-links";

// The language switcher of the header.
export function LocaleSwitcher() {
  return (
    // A page that was not built ahead, one that does not exist for instance, learns its address
    // only in the browser. Until then the links lead to each language's home page, and they take
    // the same room.
    <Suspense fallback={<LocaleLinks pathname="/" />}>
      <CurrentPageLocaleLinks />
    </Suspense>
  );
}
