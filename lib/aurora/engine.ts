// Only these custom properties reach the scene. Never evaluate a submitted stylesheet.
export const initial = { power: 0.25, light: "#ffba65", range: 220, ship: 0, fog: 0 };
export type Scene = typeof initial;
type Field = keyof Scene;
export const jobs = ["spark", "color", "route", "wiring", "mist", "storm", "rescue"] as const;
export type Job = (typeof jobs)[number];
type Contract = { needs: Job[]; starter: string; fields: Field[]; target: Partial<Scene> };
export const contracts: Record<Job, Contract> = {
  spark: { needs: [], starter: "--power: 0.25;", fields: ["power"], target: { power: 1 } },
  color: {
    needs: ["spark"],
    starter: "--light: #ffba65;",
    fields: ["light"],
    target: { light: "#64f5d2" },
  },
  route: { needs: ["spark"], starter: "--ship: 0px;", fields: ["ship"], target: { ship: 120 } },
  wiring: {
    needs: ["color"],
    starter: "--ligth: #ff9470;\n--power: 0.5;",
    fields: ["light", "power"],
    target: { light: "#ff9470", power: 1 },
  },
  mist: {
    needs: ["route"],
    starter: "--fog: 0.8;\n--range: 360%;",
    fields: ["fog", "range"],
    target: { fog: 0.2, range: 360 },
  },
  storm: {
    needs: ["wiring", "mist"],
    starter: "--power: 0;\n--fog: 1;\n--range: 80px;",
    fields: ["power", "fog", "range"],
    target: { power: 1, fog: 0.1, range: 480 },
  },
  rescue: {
    needs: ["storm"],
    starter: "--light: #ff9470;\n--ship: 120px;\n--range: 480px;",
    fields: ["light", "ship", "range"],
    target: { light: "#64f5d2", ship: 310, range: 200 },
  },
};
export const keyFor = (field: Field) => "--" + field;
export function formatValue(field: Field, value: string | number) {
  return String(value) + (field === "range" || field === "ship" ? "px" : "");
}

function read(field: Field, raw: string) {
  if (field === "light") return /^#[0-9a-f]{6}$/i.test(raw) ? raw.toLowerCase() : null;
  const length = field === "range" || field === "ship";
  const unit = length ? /^(?:[0-9]*\.)?[0-9]+px$/i : /^(?:[0-9]*\.)?[0-9]+$/;
  if (!unit.test(raw)) return null;
  const n = parseFloat(raw);
  return n <= (field === "range" ? 520 : field === "ship" ? 340 : 1) ? n : null;
}

export function evaluate(job: Job, code: string) {
  const { fields, target } = contracts[job];
  const scene = {
    ...initial,
    power: job === "spark" ? initial.power : 1,
    ...(job === "rescue" ? { fog: 0.1 } : {}),
  };
  const seen = new Set<Field>();
  const errors: number[] = [];
  code.split("\n").forEach((line, index) => {
    if (!line.trim()) return;
    const match = /^\s*--([a-z]+)\s*:\s*([^;\s]+)\s*;?\s*$/.exec(line);
    const field = fields.find((f) => f === match?.[1]);
    const value = match && field ? read(field, match[2]) : null;
    if (!field || value === null || seen.has(field)) {
      errors.push(index + 1);
      return;
    }
    seen.add(field);
    Object.assign(scene, { [field]: value });
  });
  const checks = fields.map((field) => ({
    field,
    expected: formatValue(field, target[field] ?? ""),
    met: seen.has(field) && scene[field] === target[field],
  }));
  return { scene, errors, checks, passed: errors.length === 0 && checks.every((c) => c.met) };
}

export type Book = Partial<Record<Job, string>>;
export function unlocked(job: Job, done: Book) {
  return contracts[job].needs.every((id) => Boolean(done[id]));
}
export type Profile = { name: string; drafts: Book; done: Book; job: Job };
export const fresh: Profile = { name: "Pixel", drafts: {}, done: {}, job: "spark" };
export const storageKey = "play-learn:aurora-v1";
export function restore(raw: unknown): Profile {
  if (!raw || typeof raw !== "object") return fresh;
  const done: Book = {},
    drafts: Book = {};
  for (const job of jobs) {
    const get = (book: unknown): unknown =>
      book && typeof book === "object"
        ? Object.getOwnPropertyDescriptor(book, job)?.value
        : undefined;
    const submission = get("done" in raw ? raw.done : null);
    const draft = get("drafts" in raw ? raw.drafts : null);
    if (
      typeof submission === "string" &&
      submission.length <= 500 &&
      unlocked(job, done) &&
      evaluate(job, submission).passed
    )
      done[job] = submission;
    if (typeof draft === "string" && draft.length <= 500) drafts[job] = draft;
  }
  const job = jobs.find((id) => "job" in raw && id === raw.job && unlocked(id, done)) ?? "spark";
  return {
    name: "name" in raw && typeof raw.name === "string" ? raw.name.slice(0, 18) : fresh.name,
    job,
    done,
    drafts,
  };
}
