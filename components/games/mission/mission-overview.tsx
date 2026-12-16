import { ListOrdered } from "lucide-react";
import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { RichLine, RichText } from "@/components/lesson/rich-text";

// Every mission of a game as plain text, folded under the game: what a reader without JavaScript gets,
// what search engines read, and an overview for everyone else.
export function MissionOverview({
  title,
  noScript,
  missions,
}: {
  title: string;
  noScript: string;
  missions: readonly { id: string; label: string; title: string; goal: string; success: string }[];
}) {
  const t = useTranslations("GameKit");

  return (
    <section aria-labelledby="missions-title" className="flex flex-col gap-4">
      <details className={cardVariants({ padding: "none" })}>
        <summary className="flex min-h-14 cursor-pointer items-center gap-3 rounded-tile px-5 py-3">
          <ListOrdered aria-hidden="true" className="size-5 shrink-0" />
          <h2 id="missions-title" className="text-base">
            {title}
          </h2>
        </summary>
        <ol className="grid gap-4 px-5 pb-5 sm:grid-cols-2">
          {missions.map((mission) => (
            <li key={mission.id} className="flex flex-col gap-1">
              <p className="text-sm text-muted-foreground">{mission.label}</p>
              <h3 className="text-base">{mission.title}</h3>
              <RichText text={mission.goal} />
              <p className="text-sm leading-6 text-muted-foreground">
                <RichLine text={t("success", { success: mission.success })} />
              </p>
            </li>
          ))}
        </ol>
      </details>
      <noscript>
        <p className="text-sm text-muted-foreground">{noScript}</p>
      </noscript>
    </section>
  );
}
