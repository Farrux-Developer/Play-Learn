import { useTranslations } from "next-intl";
import type { BoardState } from "@/components/leaders/use-board";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Entry } from "@/lib/leaders/board";
import { cn } from "@/lib/utils";

const isSame = (a: Entry, b: Entry | undefined) => a.name === b?.name && a.done === b.done;

// A board as a table: place, nickname, missions done and time played. Without a shared board it
// shows this browser's own result and says why.
export function BoardTable({
  state,
  mine,
  total,
  caption,
  onRetry,
}: {
  state: BoardState;
  mine: Entry | undefined;
  total: number;
  caption: string;
  onRetry: () => void;
}) {
  const t = useTranslations("Leaders");

  if (state.status === "waiting") {
    return (
      <div aria-busy="true" className="flex flex-col gap-2">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} aria-hidden="true" className="h-11 rounded-sm" />
        ))}
      </div>
    );
  }
  if (state.status === "failed") {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p role="status" className="leading-7">
          {t("failed")}
        </p>
        <Button type="button" variant="outline" size="touch" onClick={onRetry}>
          {t("retry")}
        </Button>
      </div>
    );
  }

  const { board } = state;
  const entries = board.isShared ? board.entries : mine ? [mine] : [];
  const minutesOf = ({ seconds }: Entry) =>
    seconds < 60 ? t("moment") : t("minutes", { minutes: Math.round(seconds / 60) });

  return (
    <div className="flex flex-col gap-3">
      {!board.isShared && <p className="leading-7 text-muted-foreground">{t("local")}</p>}
      {entries.length === 0 ? (
        board.isShared && <p className="leading-7 text-muted-foreground">{t("empty")}</p>
      ) : (
        <table data-testid="board" className="w-full text-left tabular-nums">
          <caption className="sr-only">{caption}</caption>
          <thead className="text-sm text-muted-foreground">
            <tr>
              <th scope="col" className="w-10 py-2 font-normal">
                <span className="sr-only">{t("place")}</span>
              </th>
              <th scope="col" className="w-full py-2 font-normal">
                {t("name")}
              </th>
              <th scope="col" className="py-2 pl-3 text-right font-normal">
                {t("missions")}
              </th>
              <th scope="col" className="py-2 pl-3 text-right font-normal">
                {t("time")}
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, index) => {
              const isMine = isSame(entry, mine);

              return (
                <tr
                  key={`${String(index)}-${entry.name}`}
                  data-mine={isMine}
                  className={cn("border-t", isMine && "bg-muted font-medium")}
                >
                  <td className="py-2.5 pl-2 text-muted-foreground">{index + 1}</td>
                  <td className="max-w-0 truncate py-2.5">
                    {entry.name}
                    {isMine && (
                      <span className="ml-2 hidden text-sm font-normal text-muted-foreground sm:inline">
                        {t("you")}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                    {t("of", { done: entry.done, total })}
                  </td>
                  <td className="py-2.5 pr-2 pl-3 text-right whitespace-nowrap">
                    {minutesOf(entry)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
