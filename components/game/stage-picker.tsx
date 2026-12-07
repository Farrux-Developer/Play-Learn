import { useTranslations } from "next-intl";
import { GameDialog } from "@/components/game/game-dialog";
import { Button } from "@/components/ui/button";
import { BOSS_LEVEL } from "@/lib/game/ids";

// "Play" on an island whose stages are all won: which one to play again.
export function StagePicker({
  titles,
  onPick,
  onClose,
}: {
  // The stages' titles, in order; the last is the boss.
  titles: readonly string[];
  onPick: (stage: number) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Game.carousel.picker");
  const tl = useTranslations("Game.lobby");

  return (
    <GameDialog labelledBy="quest-picker-title" onCancel={onClose}>
      <h2 id="quest-picker-title" className="text-xl">
        {t("title")}
      </h2>
      <p className="text-sm text-muted-foreground">{t("text")}</p>
      <div className="flex flex-col gap-2">
        {titles.map((title, index) => {
          const stage = index + 1;

          return (
            <Button
              key={stage}
              type="button"
              variant="outline"
              size="touch"
              className="h-auto justify-start rounded-2xl py-2.5 text-left whitespace-normal"
              onClick={() => {
                onPick(stage);
              }}
            >
              <span className="flex flex-col">
                <span className="font-medium">
                  {stage === BOSS_LEVEL ? tl("bossStage") : tl("stageNumber", { number: stage })}
                </span>
                <span className="text-muted-foreground">{title}</span>
              </span>
            </Button>
          );
        })}
      </div>
      <Button type="button" variant="ghost" size="touch" className="self-end" onClick={onClose}>
        {t("cancel")}
      </Button>
    </GameDialog>
  );
}
