import { useTranslations } from "next-intl";
import { GameDialog } from "@/components/game/game-dialog";
import { Button } from "@/components/ui/button";
import { GAME_LEVELS } from "@/lib/game/ids";

const stageTexts = ["stage1", "stage2", "stage3"] as const;
const stageNumbers = Array.from({ length: GAME_LEVELS }, (_, index) => index + 1);

// "Play" on an island whose stages are all won: which one to play again.
export function StagePicker({
  onPick,
  onClose,
}: {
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
        {stageNumbers.map((stage) => (
          <Button
            key={stage}
            type="button"
            variant="outline"
            size="touch"
            className="h-auto justify-start py-2 text-left whitespace-normal"
            onClick={() => {
              onPick(stage);
            }}
          >
            <span className="flex flex-col">
              <span className="font-medium">{tl("stageNumber", { number: stage })}</span>
              <span className="text-muted-foreground">{tl(stageTexts[stage - 1])}</span>
            </span>
          </Button>
        ))}
      </div>
      <Button type="button" variant="ghost" size="touch" className="self-end" onClick={onClose}>
        {t("cancel")}
      </Button>
    </GameDialog>
  );
}
