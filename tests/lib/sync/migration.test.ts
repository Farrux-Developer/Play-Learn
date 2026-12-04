import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LESSON_XP, PERFECT_QUIZ_BONUS, TASK_XP } from "@/lib/progress/xp";
import { completionKinds } from "@/lib/sync/rows";

const folder = new URL("../../../supabase/migrations/", import.meta.url);
const sql = readdirSync(folder)
  .filter((name) => name.endsWith(".sql"))
  .map((name) => readFileSync(new URL(name, folder), "utf8"))
  .join("\n");

describe("database migrations", () => {
  const tables = [...sql.matchAll(/create table public\.(\w+)/g)].map((match) => match[1]);

  it("create the progress tables", () => {
    expect(tables).toEqual(["progress_completions", "progress_activity_days"]);
  });

  it("turn on Row Level Security for every table", () => {
    for (const table of tables) {
      expect(sql, table).toContain(`alter table public.${table} enable row level security;`);
    }
  });

  it("run views with the reader's own rights, so RLS applies to them too", () => {
    const views = [...sql.matchAll(/create view public\.\w+([^;]*?)\bas\b/g)];

    expect(views.length).toBeGreaterThan(0);
    for (const [, options] of views) expect(options).toContain("security_invoker = true");
  });

  it("use the same XP numbers as the app", () => {
    expect(sql).toContain(`when 'task' then ${TASK_XP}`);
    expect(sql).toContain(`when 'lesson' then ${LESSON_XP}`);
    expect(sql).toContain(`when 'quiz_perfect' then ${PERFECT_QUIZ_BONUS}`);
    expect(sql).toContain("floor(sqrt(coalesce(xp.xp, 0) / 100.0))");
  });

  it("accept exactly the kinds of facts the app sends", () => {
    const list = completionKinds.map((kind) => `'${kind}'`).join(", ");

    expect(sql).toContain(`check (kind in (${list}))`);
  });
});
