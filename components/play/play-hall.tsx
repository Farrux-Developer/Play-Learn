"use client";

import { BellIcon, ClockIcon, CogIcon, KeyRoundIcon, LampDeskIcon, LockIcon } from "lucide-react";
import { type Locale, useTranslations } from "next-intl";
import {
  type ComponentType,
  type MouseEvent,
  type ReactNode,
  type SVGProps,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cardVariants } from "@/components/card";
import { Chip } from "@/components/chip";
import { HiddenSeed } from "@/components/guide/hidden-seed";
import { StatusShape } from "@/components/games/status-shape";
import { HallLeaders } from "@/components/leaders/hall-leaders";
import { SectionRule } from "@/components/page";
import { PreviewScene, SharedIslandScene } from "@/components/play/hall-scene";
import { SettingsButton, SettingsPanel } from "@/components/play/settings-panel";
import { ProgressBar } from "@/components/progress/progress-bar";
import { directionLook } from "@/components/tracks/direction-look";
import { buttonVariants } from "@/components/ui/button";
import { isPlainPress, useFlyIn } from "@/hooks/use-fly-in";
import { useHydrated } from "@/hooks/use-hydrated";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { IslandSlug } from "@/lib/game/islands";
import { missionStores } from "@/lib/game/stages";
import {
  hallCounts,
  type HallParts,
  hallParts,
  type PartState,
  PLAY_MINUTES,
  type PlayLevels,
} from "@/lib/play/hall";
import type { Completions } from "@/lib/progress/data";
import { seedIds } from "@/lib/secrets";
import { cn } from "@/lib/utils";
import { completionsOf, useMissionRecords } from "@/store/mission-store";
import { usePlayProgress } from "@/store/play-progress-store";
import { useSecrets } from "@/store/secrets-store";

export type HallGame = {
  slug: IslandSlug;
  name: string;
  href: string;
  // The island as the hero draws it on the server (components/game/landmark-picture.tsx).
  picture: ReactNode;
};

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

// Where everything in the hall stands: each game's part of the island, and its missions done.
function hallOf(won: Completions, finished: Completions, levels: PlayLevels) {
  const counts = hallCounts(won);
  const share = (slug: IslandSlug) => counts[slug].done / counts[slug].total;

  return {
    parts: hallParts(won, finished, levels),
    counts,
    shares: {
      web: share("web"),
      ai: share("ai"),
      backend: share("backend"),
      "game-dev": share("game-dev"),
    },
  };
}

// How each game stands, from what this browser saved; every one untouched until it is read.
function useHall() {
  const isPlayRead = useHydrated(usePlayProgress);
  const missions = useMissionRecords(missionStores);
  const { levels, finished } = usePlayProgress();

  useEffect(() => {
    if (!usePlayProgress.persist.hasHydrated()) void usePlayProgress.persist.rehydrate();
    for (const store of missionStores) {
      if (!store.persist.hasHydrated()) void store.persist.rehydrate();
    }
  }, []);

  return useMemo(
    () =>
      isPlayRead && missions
        ? hallOf(completionsOf(missions), finished, levels)
        : hallOf({}, {}, {}),
    [isPlayRead, missions, finished, levels],
  );
}

function GameCard({
  game,
  state,
  count,
}: {
  game: HallGame;
  state: PartState;
  count: { done: number; total: number };
}) {
  const t = useTranslations("Play.hall");
  const hoveredRef = useRef<IslandSlug | null>(null);
  const cardRef = useRef<HTMLLIElement>(null);
  const [isHovered, setHovered] = useState(false);
  const [isFocused, setFocused] = useState(false);
  const flyIn = useFlyIn();
  const { slug, name, href, picture } = game;

  // The camera "flies into" the island of the card: the disc opens from its picture.
  const enter = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainPress(event)) return;
    event.preventDefault();
    const card = cardRef.current?.getBoundingClientRect();
    flyIn({
      href,
      island: slug,
      title: name,
      from: card && { x: card.left + card.width / 2, y: card.top + card.height * 0.3 },
    });
  };

  return (
    <li
      ref={cardRef}
      data-testid={`game-${slug}`}
      data-state={state}
      className={cn(
        cardVariants({ surface: "band", padding: "none", interactive: true }),
        directionLook(slug).dir,
        "flex flex-col",
      )}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        hoveredRef.current = slug;
        setHovered(true);
      }}
      onPointerLeave={() => {
        hoveredRef.current = null;
        setHovered(false);
      }}
    >
      <PreviewScene
        island={slug}
        isEngaged={isHovered || isFocused}
        hoveredRef={hoveredRef}
        picture={picture}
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
        <div className="grid gap-2">
          <div className="flex flex-wrap justify-between gap-x-3 text-sm text-muted-foreground">
            <span>{t("missionProgress")}</span>
            <span className="tabular-nums">{t("islandShare", count)}</span>
          </div>
          <ProgressBar
            label={t("missionProgressFor", { game: name })}
            value={count.done}
            max={count.total}
            tone="direction"
            className="rounded-full"
          />
        </div>
        <Link
          href={href}
          prefetch={false}
          onClick={enter}
          onFocus={(event) => {
            setFocused(event.currentTarget.matches(":focus-visible"));
          }}
          onBlur={() => {
            setFocused(false);
          }}
          aria-label={t("playGame", { game: name })}
          className={cn(buttonVariants({ size: "touch" }), "mt-2 w-full")}
        >
          {t("play")}
        </Link>
      </div>
    </li>
  );
}

// The shared island before its scene: the four landmarks side by side, pale until their game begins.
function IslandStill({ parts, games }: { parts: HallParts; games: readonly HallGame[] }) {
  return (
    <div className="grid size-full grid-cols-2 gap-4 p-6">
      {games.map(({ slug, picture }) => (
        <div key={slug} className={cn("min-h-0", parts[slug] === "empty" && "opacity-40")}>
          {picture}
        </div>
      ))}
    </div>
  );
}

// The hall of the games: four cards, each with its island alive in it, the island they build
// together, and the keepsakes. What was played is read from this browser only.
export function PlayHall({ games }: { games: readonly HallGame[] }) {
  const t = useTranslations("Play.hall");
  const { parts, counts, shares } = useHall();
  const seeds = useSecrets((state) => state.seeds.length);
  const hasTree = seeds === seedIds.length;

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        {games.map((game) => (
          <GameCard
            key={game.slug}
            game={game}
            state={parts[game.slug]}
            count={counts[game.slug]}
          />
        ))}
      </ul>
      <section aria-labelledby="shared-island" className="flex flex-col gap-6">
        <SectionRule index={2} label={t("islandFolio")} />
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SharedIslandScene
              parts={parts}
              shares={shares}
              hasTree={hasTree}
              picture={<IslandStill parts={parts} games={games} />}
            />
            <p className="mt-2 text-center text-sm text-muted-foreground">{t("turnHint")}</p>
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
                  <span className="min-w-0 flex-1">
                    {t(`islandParts.${parts[slug]}`, { game: name })}
                  </span>
                  <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                    {t("islandShare", counts[slug])}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <HiddenSeed id="hall" className="-ml-3" />
              {seeds > 0 && (
                <p data-testid="seeds">
                  {hasTree ? t("seedsDone") : t("seeds", { found: seeds, total: seedIds.length })}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
      <HallLeaders games={games} />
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
