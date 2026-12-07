import { useTranslations } from "next-intl";
import { RichText } from "@/components/lesson/rich-text";
import type { Level } from "@/content/world-schema";

// A level as plain text: what the mentor says, then each task with its goal and what success
// looks like. It is the whole level for a reader without JavaScript, and what the page shows
// before the level's player takes over.
export function LevelText({ level }: { level: Level }) {
  const t = useTranslations("World");

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="mentor-title" className="flex flex-col gap-3">
        <h2 id="mentor-title" className="text-xl">
          {t("mentor")}: {t("mentorName")}
        </h2>
        <ol className="flex flex-col gap-3">
          {level.mentor.map((beat, index) => (
            <li key={index} className="flex flex-col gap-2">
              <RichText text={beat.text} />
              {beat.type === "try" && (
                <p>
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em]">
                    {beat.button}
                  </code>
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="challenges-title" className="flex flex-col gap-4">
        <h2 id="challenges-title" className="text-xl">
          {t("challenges")}
        </h2>
        {level.challenges.map((challenge, index) => (
          <div key={challenge.id} className="flex flex-col gap-2">
            <h3 className="text-base">
              {t("challenge", { number: index + 1, title: challenge.title })}
            </h3>
            <RichText text={challenge.goal} />
            <p className="text-sm text-muted-foreground">
              {t("success", { success: challenge.success })}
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
