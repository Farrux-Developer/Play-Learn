// The words of the engine's games, by language. A game's module brings all three to the browser, so
// that the language changes inside a running game.
import type { Locale } from "next-intl";
import en from "@/content/en/play/lab";
import ru from "@/content/ru/play/lab";
import uz from "@/content/uz/play/lab";
import type { PlayWords } from "@/lib/play/module";

const lab: Record<Locale, PlayWords> = { uz, ru, en };

export function labWordsIn(locale: Locale): PlayWords {
  return lab[locale];
}
