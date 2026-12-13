import { RichText } from "@/components/lesson/rich-text";

// Every mission of a game as plain text, under the game: what a reader without JavaScript gets,
// what search engines read, and an overview for everyone else.
export function MissionOverview({
  title,
  noScript,
  missions,
}: {
  title: string;
  noScript: string;
  missions: readonly { id: string; label: string; title: string; goal: string }[];
}) {
  return (
    <section aria-labelledby="missions-title" className="flex flex-col gap-4">
      <h2 id="missions-title" className="text-xl">
        {title}
      </h2>
      <ol className="grid gap-4 sm:grid-cols-2">
        {missions.map((mission) => (
          <li key={mission.id} className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">{mission.label}</p>
            <h3 className="text-base">{mission.title}</h3>
            <RichText text={mission.goal} />
          </li>
        ))}
      </ol>
      <noscript>
        <p className="text-sm text-muted-foreground">{noScript}</p>
      </noscript>
    </section>
  );
}
