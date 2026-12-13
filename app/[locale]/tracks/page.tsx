import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader, PageLead, PageShell, PageTitle, SectionRule } from "@/components/page";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { SyncCard } from "@/components/progress/sync-card";
import { TrackList } from "@/components/tracks/track-list";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import { pageAlternates } from "@/lib/alternates";
import { GAME_LEVELS, gameLevelId } from "@/lib/game/ids";
import { gameIslands, isHosted } from "@/lib/games/islands";
import { trackLessons } from "@/lib/tracks";

// The stages of the islands' games that are kept as progress: Coder City's missions stay in the
// browser that played them, so they are not among them.
const stageIds = gameIslands
  .filter(isHosted)
  .flatMap((island) =>
    Array.from({ length: GAME_LEVELS }, (_, index) => gameLevelId(island, index + 1)),
  );

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Tracks");

  return {
    title: t("title"),
    description: t("description"),
    alternates: pageAlternates(await getLocale(), "/tracks"),
  };
}

export default async function TracksPage() {
  const t = await getTranslations("Tracks");
  const locale = await getLocale();
  const tracks = tracksIn(locale);
  const totals = {
    lessons: tracks.flatMap(trackLessons).length,
    levels: worldsIn(locale).reduce((sum, world) => sum + world.levels.length, 0),
  };

  return (
    <PageShell className="gap-10">
      <PageHeader folio={t("folio")}>
        <PageTitle>{t("title")}</PageTitle>
        <PageLead>{t("lead")}</PageLead>
      </PageHeader>
      {/* Each section opens with the section rule and its folio: the directions, then the path. */}
      <div className="flex flex-col gap-6">
        <SectionRule index={1} label={t("sections.tracks")} />
        <TrackList tracks={tracks} />
      </div>
      {/* What the learner has done, and the account that keeps it: seven columns and five. */}
      <div className="flex flex-col gap-6">
        <SectionRule index={2} label={t("sections.progress")} />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 *:h-full lg:col-span-7">
            <ProgressSummary totals={totals} stageIds={stageIds} />
          </div>
          <div className="min-w-0 *:h-full lg:col-span-5">
            <SyncCard />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
