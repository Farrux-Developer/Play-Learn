import { getLocale, getTranslations } from "next-intl/server";
import { type CarouselItem, IntroCarousel } from "@/components/hero/intro-carousel";
import { StartLearningButton } from "@/components/hero/start-learning-button";
import { tracksIn } from "@/content";
import { directions } from "@/lib/content";
import { TASK_XP } from "@/lib/progress/xp";
import { siteName } from "@/lib/site";
import { firstTaskPath, trackPath } from "@/lib/tracks";

export async function HeroSection() {
  const t = await getTranslations("Hero");
  const tracks = tracksIn(await getLocale());
  const items: CarouselItem[] = directions.flatMap(({ id, title: name }) => {
    const track = tracks.find((candidate) => candidate.id === id);
    if (!track) return [];

    return [
      {
        id,
        name,
        title: track.title,
        description: track.description,
        href: trackPath(track),
        announcement: t("front", { title: track.title }),
      },
    ];
  });
  // The quickest first reward: the first task of the first track.
  const firstTrack = tracks.at(0);

  return (
    <section aria-labelledby="hero-title" className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="flex items-center gap-2 rounded-full border bg-card/60 px-4 py-1.5 text-sm font-semibold tracking-widest uppercase">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-linear-to-r from-web to-game"
          />
          {siteName}
        </p>
        <h1 id="hero-title" className="text-display font-bold text-balance">
          {t("title")}
        </h1>
        <p className="max-w-2xl text-lead text-balance text-muted-foreground">{t("lead")}</p>
        <div className="flex flex-col items-center gap-2">
          <StartLearningButton href={firstTrack ? firstTaskPath(firstTrack) : "/tracks"}>
            {t("start")}
          </StartLearningButton>
          <p className="font-medium text-muted-foreground">{t("startNote", { xp: TASK_XP })}</p>
        </div>
      </div>
      <IntroCarousel
        items={items}
        labels={{
          region: t("carousel"),
          roleDescription: t("carouselRole"),
          hint: t("hint"),
          links: t("links"),
        }}
      />
    </section>
  );
}
