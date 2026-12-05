import { CircleCheck, CircleX } from "lucide-react";
import { useTranslations } from "next-intl";
import type { CheckOutcome, ResultTable } from "@/lib/sandbox/outcome";
import { cn } from "@/lib/utils";

// What SQL prints for a missing value, in any language.
const SQL_NULL = "NULL";

function Output({ lines, label }: { lines: string[]; label: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <pre
        tabIndex={0}
        className="mt-1 max-h-48 overflow-auto rounded-lg border bg-background p-3 text-xs leading-5"
      >
        {lines.join("\n")}
      </pre>
    </div>
  );
}

function DataTable({ table, caption }: { table: ResultTable; caption: string }) {
  const t = useTranslations("Lesson.check");

  return (
    <div className="min-w-0 overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full border-collapse text-xs">
        <caption className="pb-1 text-left font-medium text-muted-foreground">
          {t("rows", { caption, total: table.total })}
        </caption>
        <thead>
          <tr>
            {table.columns.map((column, index) => (
              <th key={index} scope="col" className="border bg-muted px-2 py-1 text-left">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, position) => (
                <td key={position} className="border px-2 py-1">
                  {cell ?? <span className="text-muted-foreground italic">{SQL_NULL}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// What a check found. The summary line is announced to screen readers.
export function CheckResults({ outcome }: { outcome: CheckOutcome | undefined }) {
  const t = useTranslations("Lesson.check");
  const failed = outcome?.results.filter((result) => !result.passed).length ?? 0;
  let summary = "";
  if (outcome?.error !== undefined) summary = t("notChecked");
  else if (outcome?.passed) summary = t("allPassed");
  else if (outcome) summary = t("someFailed", { failed, total: outcome.results.length });

  return (
    <div className="flex flex-col gap-3">
      <p
        role="status"
        className={cn(
          "font-medium empty:hidden",
          outcome?.passed ? "text-success" : "text-warning",
        )}
      >
        {summary}
      </p>
      {outcome?.error !== undefined && (
        <pre
          tabIndex={0}
          className="overflow-x-auto rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm leading-6 whitespace-pre-wrap"
        >
          {outcome.error}
        </pre>
      )}
      {outcome && outcome.results.length > 0 && (
        <ul className="flex flex-col gap-2">
          {outcome.results.map((result, index) => (
            <li key={index} className="flex items-start gap-2 text-sm">
              {result.passed ? (
                <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
              ) : (
                <CircleX aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p>
                  <span className="sr-only">{result.passed ? t("passed") : t("failed")}: </span>
                  {result.name}
                </p>
                {result.message !== undefined && (
                  <p className="font-mono text-xs leading-5 whitespace-pre-wrap text-muted-foreground">
                    {result.message}
                  </p>
                )}
                {!result.passed && result.logs && result.logs.length > 0 && (
                  <Output lines={result.logs} label={t("testOutput")} />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {outcome && outcome.logs.length > 0 && (
        <Output lines={outcome.logs} label={t("output")} />
      )}
      {outcome?.expected && (
        <div className="grid gap-3 sm:grid-cols-2">
          {outcome.actual && <DataTable table={outcome.actual} caption={t("yourResult")} />}
          {!outcome.passed && <DataTable table={outcome.expected} caption={t("expected")} />}
        </div>
      )}
    </div>
  );
}
