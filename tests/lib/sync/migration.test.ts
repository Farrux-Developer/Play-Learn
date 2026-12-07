import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  GAME_LEVEL_XP,
  HINT_PENALTY,
  LESSON_XP,
  PERFECT_QUIZ_BONUS,
  TASK_XP,
  WORLD_LEVEL_XP,
} from "@/lib/progress/xp";
import { completionKinds } from "@/lib/sync/rows";

const folder = new URL("../../../supabase/migrations/", import.meta.url);
const sql = readdirSync(folder)
  .filter((name) => name.endsWith(".sql"))
  .sort()
  .map((name) => readFileSync(new URL(name, folder), "utf8"))
  .join("\n");
// What the latest migration that defines something says: later files replace earlier ones.
const latest = (pattern: RegExp) => [...sql.matchAll(pattern)].at(-1)?.[0] ?? "";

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
    const views = [...sql.matchAll(/create (?:or replace )?view public\.\w+([^;]*?)\bas\b/g)];

    expect(views.length).toBeGreaterThan(0);
    for (const [, options] of views) expect(options).toContain("security_invoker = true");
  });

  it("use the same XP numbers as the app", () => {
    const view = latest(/create (?:or replace )?view public\.progress_stats[^;]*;/g);

    expect(view).toContain(`when 'task' then ${TASK_XP}`);
    expect(view).toContain(`when 'lesson' then ${LESSON_XP}`);
    expect(view).toContain(`when 'quiz_perfect' then ${PERFECT_QUIZ_BONUS}`);
    expect(view).toContain(
      `when 'game_level' then greatest(0, ${GAME_LEVEL_XP} - ${HINT_PENALTY} * (`,
    );
    expect(view).toContain(
      `when 'world_level' then greatest(0, ${WORLD_LEVEL_XP} - ${HINT_PENALTY} * (`,
    );
    expect(view).toContain("hint.kind = 'hint_opened'");
    expect(view).toContain("starts_with(hint.item_id, completion.item_id || '-')");
    expect(view).toContain("substr(hint.item_id, length(completion.item_id) + 2) ~ '^[0-9]+$'");
    expect(view).toContain("floor(sqrt(coalesce(xp.xp, 0) / 100.0))");
  });

  it("have a rollback for the change of the game's hints, which restores the view before it", () => {
    const rollback = readFileSync(
      new URL("../../../supabase/rollbacks/20261208000000_game_hints.down.sql", import.meta.url),
      "utf8",
    );
    const before = readFileSync(new URL("20261207000000_world_levels.sql", folder), "utf8");
    const viewOf = (text: string) =>
      /create or replace view public\.progress_stats[^;]*;/.exec(text)?.[0] ?? "missing";

    expect(viewOf(rollback)).toBe(viewOf(before));
    expect(viewOf(rollback)).toContain(`when 'game_level' then ${GAME_LEVEL_XP}\n`);
  });

  it("accept exactly the kinds of facts the app sends", () => {
    const list = completionKinds.map((kind) => `'${kind}'`).join(", ");

    expect(latest(/check \(kind in \([^)]*\)\)/g)).toBe(`check (kind in (${list}))`);
  });
});
