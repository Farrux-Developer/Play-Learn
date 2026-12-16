// The four worlds of the site, one per direction of learning (docs/superpowers/specs/
// 2026-12-15-four-realms-design.md). A realm is what `data-realm` on <html> names: app/globals.css
// gives each one its colours (--realm-1, --realm-2, --realm-bg), and the whole interface takes
// them. A page outside every direction (the home page, the catalog, the hall) has none, and the
// site's own accent, coral to amber, stands in.

export const realms = ["web", "ai", "backend", "game"] as const;
export type Realm = (typeof realms)[number];

// The tracks and the islands call Game Development `game-dev`; its realm is `game`.
const realmOfSlug: Record<string, Realm> = {
  web: "web",
  ai: "ai",
  backend: "backend",
  "game-dev": "game",
};

// The realm of a track or an island, by its slug; undefined for anything else.
export function realmOf(slug: string): Realm | undefined {
  return realmOfSlug[slug];
}
