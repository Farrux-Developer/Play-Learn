import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { tracksIn } from "@/content";
import { DirectionGlyph } from "@/components/direction-glyph";
import { SectionRule } from "@/components/page";
import { RealmBackground } from "@/components/realm/realm-background";
import { Link } from "@/i18n/navigation";
import { type Realm, realms } from "@/lib/realms";
import { findTrack, trackPath, trackSummary } from "@/lib/tracks";
import { cn } from "@/lib/utils";

const trackOf = { web: "web", ai: "ai", backend: "backend", game: "game-dev" } as const;
const dirOf: Record<Realm, string> = {
  web: "dir-web",
  ai: "dir-ai",
  backend: "dir-backend",
  game: "dir-game-dev",
};
const gameKey = { web: "web", ai: "ai", backend: "backend", game: "game-dev" } as const;

// The four worlds side by side, each a tall panel of its painting. On a pointer resting on it (or
// focus inside it) the painting comes alive: it slowly draws nearer and brightens, and the
// panel's story rises into view. The whole panel is the link to the world's track. On a phone
// the panels stand one under another, their story always shown.
export async function WorldPanels() {
  const t = await getTranslations("Hero");
  const tr = await getTranslations("Realms");
  const tg = await getTranslations("Game");
  const tracks = tracksIn(await getLocale());

  return (
    <section
      id="worlds"
      aria-labelledby="worlds-title"
      className="mx-auto flex w-full max-w-page scroll-mt-8 flex-col gap-8 px-4 py-20 sm:py-28"
    >
      <SectionRule label={t("worlds.folio")} index={2} />
      <div>
        <h2 id="worlds-title" className="text-title">
          {t("worlds.title")}
        </h2>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {realms.map((realm) => {
          const track = findTrack(tracks, trackOf[realm]);
          const lessons = track ? trackSummary(track).lessons : 0;

          return (
            <li
              key={realm}
              data-realm={realm}
              className={cn(
                dirOf[realm],
                "world-panel group dark relative isolate flex min-h-[30rem] flex-col justify-end overflow-hidden rounded-tile border text-foreground lg:min-h-[36rem]",
              )}
            >
              <RealmBackground
                realm={realm}
                variant="scene"
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="world-panel-art -z-10"
              />
              <div aria-hidden="true" className="world-panel-shade absolute inset-0 -z-10" />
              <span
                aria-hidden="true"
                className="absolute top-5 right-5 grid size-12 place-items-center rounded-full border scrim text-dir"
              >
                <DirectionGlyph direction={trackOf[realm]} className="size-6" />
              </span>
              <div className="flex flex-col gap-3 p-5">
                <h3 className="text-heading leading-tight">
                  <Link
                    href={trackPath({ slug: trackOf[realm] })}
                    className="after:absolute after:inset-0 after:rounded-tile focus-visible:outline-none"
                  >
                    {tr(`${realm}.place`)}
                  </Link>
                </h3>
                <p className="world-panel-story text-sm leading-6 text-foreground/85">
                  {tr(`${realm}.mood`)}
                </p>
                <ul className="flex flex-wrap gap-2 text-xs">
                  <li className="rounded-sm border scrim px-2.5 py-1 tabular-nums">
                    {t("worlds.lessons", { count: lessons })}
                  </li>
                  <li className="rounded-sm border scrim px-2.5 py-1">
                    {t("worlds.game", { name: tg(`islands.${gameKey[realm]}.game`) })}
                  </li>
                </ul>
                <span
                  aria-hidden="true"
                  className="flex items-center gap-2 pt-1 text-sm font-semibold text-dir"
                >
                  {t("worlds.enter")}
                  <ArrowRight className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
