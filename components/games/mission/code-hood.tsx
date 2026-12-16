import { Braces } from "lucide-react";
import { useTranslations } from "next-intl";

// "Code under the hood", the same in every game: the code that does what the learner has just set
// with their hands, kept up to date while they work. Where the learner writes the code themselves
// (`isAround`), it is the code of a real project around theirs.
export function CodeHood({ code, isAround = false }: { code: string; isAround?: boolean }) {
  const t = useTranslations("GameKit");

  return (
    <details data-testid="code-hood" className="rounded-tile border">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm font-medium">
        <Braces aria-hidden="true" className="size-4 text-wood" />
        {t("hood")}
      </summary>
      <div className="flex flex-col gap-2 border-t p-3">
        <p className="text-sm text-muted-foreground">
          {isAround ? t("hoodAround") : t("hoodHint")}
        </p>
        <pre
          tabIndex={0}
          aria-label={t("hood")}
          className="max-h-64 overflow-auto rounded-sm bg-muted p-3 font-mono text-xs leading-5"
        >
          <code>{code}</code>
        </pre>
      </div>
    </details>
  );
}
