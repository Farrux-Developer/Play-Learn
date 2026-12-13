// The Chaos Troll, Coder City's boss: every ATTACK_SECONDS it breaks the street a little more.
// Attack level n is the first n attacks at once; CSS that holds keeps every house on the plot,
// inside its street and apart from the others under all of them. Pure strings.

import { type CitySource, NARROW_WIDTH, PLOT_WIDTH } from "@/lib/games/city/plot";

export const ATTACKS = ["squeeze", "crowd", "walls", "giant"] as const;
export const ATTACK_SECONDS = 20;

const extraHouses = '<div class="house"></div>'.repeat(3);

// The troll's rules go before the learner's CSS, but #city makes them weigh more than any class:
// they cannot be undone by a plain `.house` rule, only withstood.
const wallsCss = "#city .house{border:8px solid #52525b;padding:12px}";
const giantCss = "#city .giant{flex-basis:360px;width:360px}";

// The nth element whose class list holds `name` also gets `extra`.
function addClass(html: string, name: string, nth: number, extra: string): string {
  let seen = 0;

  return html.replace(/class="([^"]*)"/g, (whole, list: string) => {
    if (!list.split(/\s+/).includes(name)) return whole;
    seen += 1;
    return seen === nth ? `class="${list} ${extra}"` : whole;
  });
}

// The first street gets three more houses, at its start.
function crowd(html: string): string {
  return html.replace(
    /<[a-z]+\b[^>]*class="[^"]*\bstreet\b[^"]*"[^>]*>/,
    (open) => open + extraHouses,
  );
}

export type Besieged = { source: CitySource; width: number; before: string };

// The plot under the first `level` attacks (0 to 4).
export function besiege(source: CitySource, level: number): Besieged {
  const hits = new Set(ATTACKS.slice(0, Math.max(0, level)));
  let { html } = source;
  const before: string[] = [];
  if (hits.has("crowd")) html = crowd(html);
  if (hits.has("walls")) before.push(wallsCss);
  if (hits.has("giant")) {
    html = addClass(html, "house", 3, "giant");
    before.push(giantCss);
  }

  return {
    source: { html, css: source.css },
    width: hits.has("squeeze") ? NARROW_WIDTH : PLOT_WIDTH,
    before: before.join("\n"),
  };
}

// The attack level a moment of the fight shows: calm for the first ATTACK_SECONDS, then one more
// attack every ATTACK_SECONDS, and over again once all have hit.
export function levelAt(seconds: number): number {
  const step = Math.floor(Math.max(0, seconds) / ATTACK_SECONDS);

  return step === 0 ? 0 : ((step - 1) % ATTACKS.length) + 1;
}

// Seconds until the next attack.
export function secondsToNext(seconds: number): number {
  return ATTACK_SECONDS - (Math.max(0, seconds) % ATTACK_SECONDS);
}
