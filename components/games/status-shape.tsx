import { cn } from "@/lib/utils";

// The shape of a status, the same in every game: pistachio ● for what holds, citron ▲ for what to
// check, pomegranate ■ for an error, and a hollow ○ for what is not known yet
// (docs/superpowers/specs/2026-12-11-redesign-design.md, "Status, everywhere"). Never colour alone:
// the shapes differ, and the word beside them says it. Decorative: the word is the text.
export type Status = "ok" | "check" | "error" | "pending";

const tone: Record<Status, string> = {
  ok: "text-success",
  check: "text-warning",
  error: "text-destructive",
  pending: "text-muted-foreground",
};

export function StatusShape({ status, className }: { status: Status; className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      focusable="false"
      data-status={status}
      className={cn("size-3 shrink-0", tone[status], className)}
    >
      {status === "ok" && <circle cx={6} cy={6} r={4.5} fill="currentColor" />}
      {status === "check" && <path d="M6 1.5 10.5 10H1.5Z" fill="currentColor" />}
      {status === "error" && <rect x={2} y={2} width={8} height={8} fill="currentColor" />}
      {status === "pending" && (
        <circle cx={6} cy={6} r={4} fill="none" stroke="currentColor" strokeWidth={1.5} />
      )}
    </svg>
  );
}

const statusOf = new Map<string, Status>([
  ["●", "ok"],
  ["▲", "check"],
  ["■", "error"],
]);

// A text with ●, ▲ and ■ in it, each drawn as its shape. The site's fonts have none of the three,
// and a browser downloads a whole file of symbols to find that out.
export function ShapedText({ text }: { text: string }) {
  return text.split(/([●▲■])/).map((part, index) => {
    const status = statusOf.get(part);

    return status === undefined ? (
      part
    ) : (
      <StatusShape key={index} status={status} className="inline size-[0.75em] align-baseline" />
    );
  });
}
