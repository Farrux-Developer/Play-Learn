"use client";

import { BellIcon, ClockIcon, CogIcon, KeyRoundIcon, LampDeskIcon, LockIcon } from "lucide-react";
import { type Locale, useTranslations } from "next-intl";
import { type ComponentType, type SVGProps, useEffect, useMemo, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { Chip } from "@/components/chip";
import { IslandPicture } from "@/components/game/island-picture";
import { StatusShape } from "@/components/games/status-shape";
import { SectionRule } from "@/components/page";
import { PreviewScene, SharedIslandScene } from "@/components/play/hall-scene";
import { SettingsButton, SettingsPanel } from "@/components/play/settings-panel";
import { directionLook } from "@/components/tracks/direction-look";
import { buttonVariants } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { type IslandSlug, islandOrder } from "@/lib/game/islands";
import { missionStores } from "@/lib/game/stages";
import {
  emptyParts,
  type HallParts,
  hallParts,
  type PartState,
  PLAY_MINUTES,
} from "@/lib/play/hall";
import { cn } from "@/lib/utils";
import { completionsOf, useMissionRecords } from "@/store/mission-store";
import { usePlayProgress } from "@/store/play-progress-store";
import { useProgressStore } from "@/store/progress-store";

export type HallGame = { slug: IslandSlug; name: string; href: string };

const keepsakes: Record<IslandSlug, ComponentType<SVGProps<SVGSVGElement>>> = {
  web: KeyRoundIcon,
  ai: BellIcon,
  backend: LampDeskIcon,
  "game-dev": CogIcon,
};

const shapes = { empty: "pending", begun: "pending", raised: "ok" } as const satisfies Record<
  PartState,
  string
>;

// How each game stands, from what this browser saved; every one untouched until it is read.
function useHallParts(): HallParts {
  const isRead = useHydrated(useProgressStore);
  const isPlayRead = useHydrated(usePlayProgress);
  const missions = useMissionRecords(missionStores);
  const facts = useProgressStore((state) => state.completedGameLevels);
  const { levels, finished } = usePlayProgress();

  useEffect(() => {
    if (!usePlayProgress.persist.hasHydrated()) void usePlayProgress.persist.rehydrate();
    for (const store of missionStores) {
      if (!store.persist.hasHydrated()) void store.persist.rehydrate();
    }
  }, []);

  return useMemo(
    () =>
      isRead && isPlayRead && missions
        ? hallParts({ ...facts, ...completionsOf(missions) }, finished, levels)
        : emptyParts,
    [isRead, isPlayRead, missions, facts, finished, levels],
  );
}

function GameCard({ game, state }: { game: HallGame; state: PartState }) {
  const t = useTranslations("Play.hall");
  const hoveredRef = useRef<IslandSlug | null>(null);
  const { slug, name, href } = game;

  return (
    <li
      data-testid={`game-${slug}`}
      data-state={state}
      className={cn(
        cardVariants({ surface: "band", padding: "none", interactive: true }),
        directionLook(slug).dir,
        "flex flex-col",
      )}
      onPointerEnter={() => {
        hoveredRef.current = slug;
      }}
      onPointerLeave={() => {
        hoveredRef.current = null;
      }}
    >
      <PreviewScene
        island={slug}
        hoveredRef={hoveredRef}
        picture={<IslandPicture island={slug} />}
      />
      <div className="flex flex-1 flex-col gap-3 p-5 pt-0 sm:p-7 sm:pt-0">
        <h2 className="text-heading">{name}</h2>
        <p className="flex-1 leading-7 text-muted-foreground">{t(`games.${slug}`)}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Chip mark={<ClockIcon aria-hidden="true" className="size-3.5" />}>
            {t("time", { minutes: PLAY_MINUTES[slug] })}
          </Chip>
          <Chip mark={<StatusShape status={shapes[state]} className="size-2.5" />}>
            {t(`state.${state}`)}
          </Chip>
        </div>
        <Link
          href={href}
          aria-label={t("playGame", { game: name })}
          className={cn(buttonVariants({ size: "touch" }), "mt-2 w-full")}
        >
          {t("play")}
        </Link>
      </div>
    </li>
  );
}

// The shared island before its scene: the four islands side by side, pale until their game begins.
function IslandStill({ parts }: { parts: HallParts }) {
  return (
    <div className="grid size-full grid-cols-2 gap-2 p-6">
      {islandOrder.map((slug) => (
        <div key={slug} className={cn("min-h-0", parts[slug] === "empty" && "opacity-30")}>
          <IslandPicture island={slug} />
        </div>
      ))}
    </div>
  );
}

// The hall of the games: four cards, each with its island alive in it, the island they build
// together, and the keepsakes. What was played is read from this browser only.
export function PlayHall({ games }: { games: readonly HallGame[] }) {
  const t = useTranslations("Play.hall");
  const parts = useHallParts();

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        {games.map((game) => (
          <GameCard key={game.slug} game={game} state={parts[game.slug]} />
        ))}
      </ul>
      <section aria-labelledby="shared-island" className="flex flex-col gap-6">
        <SectionRule index={2} label={t("islandFolio")} />
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SharedIslandScene parts={parts} picture={<IslandStill parts={parts} />} />
          </div>
          <div className="flex flex-col gap-5 lg:col-span-5">
            <h2 id="shared-island" className="text-heading">
              {t("islandTitle")}
            </h2>
            <p className="leading-7 text-muted-foreground">{t("islandText")}</p>
            <ul className="flex flex-col gap-2">
              {games.map(({ slug, name }) => (
                <li key={slug} className="flex items-center gap-3 leading-7">
                  <StatusShape status={shapes[parts[slug]]} className="size-3 shrink-0" />
                  {t(`islandParts.${parts[slug]}`, { game: name })}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section aria-labelledby="keepsakes" className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 id="keepsakes" className="text-heading">
            {t("itemsTitle")}
          </h2>
          <p className="leading-7 text-muted-foreground">{t("itemsText")}</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {games.map(({ slug, name }) => {
            const Keepsake = keepsakes[slug];
            const isFound = parts[slug] === "raised";

            return (
              <li
                key={slug}
                data-testid={`item-${slug}`}
                data-found={isFound}
                className={cn(
                  cardVariants({ padding: "compact" }),
                  directionLook(slug).dir,
                  "flex flex-col items-start gap-3",
                )}
              >
                <span
                  className={cn(
                    "grid size-14 place-items-center rounded-tile border",
                    isFound ? "bg-background text-dir-ink" : "border-dashed text-muted-foreground",
                  )}
                >
                  {isFound ? (
                    <Keepsake aria-hidden="true" className="size-7" />
                  ) : (
                    <LockIcon aria-hidden="true" className="size-5" />
                  )}
                </span>
                <div>
                  <h3 className="text-base">{t(`items.${slug}`)}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {isFound ? t("itemFound") : t("itemLocked", { game: name })}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

// The gear of the hall: the same settings as inside the games. A new language is a new address.
export function HallSettings() {
  const [isOpen, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  return (
    <>
      <SettingsButton
        onClick={() => {
          setOpen(true);
        }}
      />
      {isOpen && (
        <SettingsPanel
          onClose={() => {
            setOpen(false);
          }}
          onLanguage={(locale: Locale) => {
            router.replace(pathname, { locale, scroll: false });
          }}
        />
      )}
    </>
  );
}
