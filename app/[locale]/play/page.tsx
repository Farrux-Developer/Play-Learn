import { RadioTower, ArrowUpRight } from "lucide-react";
import { auroraEnabled, auroraPath } from "@/lib/aurora/feature";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import { cardVariants } from "@/components/card";
import { LandmarkPicture } from "@/components/game/landmark-picture";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { PageMessages } from "@/components/page-messages";
import { HallSettings, PlayHall } from "@/components/play/play-hall";
import { hallNamespaces } from "@/i18n/messages";
import { Link } from "@/i18n/navigation";
import { pageAlternates } from "@/lib/alternates";
import { islandOrder } from "@/lib/game/islands";
import { buildLandmarkStills } from "@/lib/hero/illustration";
import { gamePath } from "@/lib/games/islands";
import { cn } from "@/lib/utils";
import { PLAY_PATH } from "@/lib/worlds";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Play.hall");

  return {
    title: t("title"),
    description: t("description"),
    alternates: pageAlternates(await getLocale(), PLAY_PATH),
  };
}

// The four landmarks drawn flat, as the hero draws them: projecting them takes a moment, so the
// drawing is computed once, at build time.
async function drawLandmarks() {
  "use cache";
  // It only changes with a new build.
  cacheLife("max");

  // A cached function has to be async, and there is nothing to await here.
  return Promise.resolve(buildLandmarkStills());
}

export default async function PlayPage() {
  const t = await getTranslations("Play.hall");
  const studio = await getTranslations("Aurora");
  const tGame = await getTranslations("Game");

  const stills = await drawLandmarks();
  const games = islandOrder.map((slug) => ({
    slug,
    name: tGame(`islands.${slug}.name`),
    href: gamePath(slug),
    // The same margin round the island as its 3D preview leaves.
    picture: <LandmarkPicture still={stills[slug]} className="p-10" />,
  }));

  return (
    <PageShell className="gap-10">
      {/* The hall's words reach the browser with this page only. */}
      <PageMessages namespaces={hallNamespaces}>
        <PageHeader folio={t("folio")} index={1}>
          <div className="flex items-start justify-between gap-4">
            <PageTitle>{t("title")}</PageTitle>
            <HallSettings />
          </div>
          <PageLead>{t("lead")}</PageLead>
        </PageHeader>
        {auroraEnabled && (
          <Link
            href={auroraPath}
            prefetch={false}
            className={cn(
              cardVariants({ surface: "hud", interactive: true }),
              "group flex items-center gap-4 dir-web",
            )}
          >
            <RadioTower aria-hidden className="size-10 shrink-0 text-dir-ink" />
            <span className="flex flex-1 flex-col gap-1">
              <strong className="font-heading">{studio("title")}</strong>
              <span className="text-sm text-muted-foreground">{studio("lead")}</span>
            </span>
            <ArrowUpRight
              aria-hidden
              className="shrink-0 group-hover:translate-x-1 motion-safe:transition-transform"
            />
          </Link>
        )}
        <PlayHall games={games} />
      </PageMessages>
    </PageShell>
  );
}
