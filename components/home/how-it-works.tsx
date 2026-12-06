import { Compass, SquareTerminal, Trophy } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cardVariants } from "@/components/card";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

// The idea of the site in three steps, for a visitor's first minute: pick a direction, solve a
// task, earn XP. The steps stand on one line of light, each with a tile in a direction's
// gradient, and climb a little from left to right on a wide screen: a path, not three boxes.
export async function HowItWorks() {
  const t = await getTranslations("Home");
  const steps = [
    {
      Icon: Compass,
      tile: "from-web-from to-web-to",
      ring: "border-web text-web-ink",
      climb: "md:mt-12",
      title: t("step1Title"),
      text: t("step1Text"),
    },
    {
      Icon: SquareTerminal,
      tile: "from-ai-from to-ai-to",
      ring: "border-ai text-ai-ink",
      climb: "md:mt-6",
      title: t("step2Title"),
      text: t("step2Text"),
    },
    {
      Icon: Trophy,
      tile: "from-game-from to-game-to",
      ring: "border-game text-game-ink",
      climb: "",
      title: t("step3Title"),
      text: t("step3Text"),
    },
  ];

  return (
    <section aria-labelledby="how-title" className="flex flex-col gap-6">
      <h2 id="how-title" className="text-section">
        {t("howTitle")}
      </h2>
      <ol className="relative grid gap-5 md:grid-cols-3">
        {/* The line the steps stand on, from the first direction's colour to the last's. */}
        <span
          aria-hidden="true"
          className="absolute top-16 right-8 left-8 hidden h-px bg-linear-to-r from-web via-ai to-game opacity-60 md:block"
        />
        {steps.map(({ Icon, tile, ring, climb, title, text }, index) => (
          <Reveal key={title} as="li" delay={index * 0.12} className={cn("relative", climb)}>
            <div
              data-tilt
              className={cn(cardVariants({ surface: "glass" }), "flex h-full flex-col gap-4")}
            >
              <div className="flex items-center justify-between">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-14 items-center justify-center rounded-lg bg-linear-to-br text-white",
                    tile,
                  )}
                >
                  <Icon className="size-7" strokeWidth={1.75} />
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full border-2 bg-card font-heading text-sm font-bold",
                    ring,
                  )}
                >
                  {index + 1}
                </span>
              </div>
              <h3 className="text-subhead">{title}</h3>
              <p className="leading-7 text-muted-foreground">{text}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
