import { Lamp } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusShape } from "@/components/games/status-shape";
import { RichText } from "@/components/lesson/rich-text";
import type { Level } from "@/content/world-schema";

const place = (value: number) => String(value).padStart(2, "0");

// A level as plain text: what the mentor says, each beat on a muted inset as the player shows it,
// then each task with its goal and what success looks like (○, not yet). It is the whole level for
// a reader without JavaScript, and what the page shows before the level's player takes over, in
// the player's own look, so that the change is quiet.
export function LevelText({ level }: { level: Level }) {
  const t = useTranslations("World");
  const beats = level.mentor.length;

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="mentor-title" className="flex flex-col gap-4">
        <h2 id="mentor-title" className="flex items-center gap-3 text-heading">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-tile border bg-background text-wood">
            <Lamp aria-hidden="true" className="size-5" />
          </span>
          {t("mentor")}
        </h2>
        <ol className="flex flex-col gap-3">
          {level.mentor.map((beat, index) => (
            <li key={index} className="flex flex-col gap-3 rounded-tile border bg-muted p-4 sm:p-5">
              <p aria-hidden="true" className="text-label text-muted-foreground tabular-nums">
                {place(index + 1)} / {place(beats)}
              </p>
              <RichText text={beat.text} />
              {beat.type === "try" && (
                <p>
                  <code className="rounded-xs bg-background px-1.5 py-0.5 font-mono text-[0.875em]">
                    {beat.button}
                  </code>
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="challenges-title" className="flex flex-col gap-4">
        <h2 id="challenges-title" className="text-heading">
          {t("challenges")}
        </h2>
        {level.challenges.map((challenge, index) => (
          <div key={challenge.id} className="flex flex-col gap-2 border-t pt-4">
            <h3 className="text-base font-semibold">
              {t("challenge", { number: index + 1, title: challenge.title })}
            </h3>
            <RichText text={challenge.goal} />
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <StatusShape status="pending" className="mt-1" />
              <span>{t("success", { success: challenge.success })}</span>
            </p>
          </div>
        ))}
      </section>
      <noscript>
        <p className="text-sm text-muted-foreground">{t("noScript")}</p>
      </noscript>
    </div>
  );
}
