import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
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

  it("have a rollback for the change of the game's hints, which restores the view before it", () => {
    const rollback = readFileSync(
      new URL("../../../supabase/rollbacks/20261208000000_game_hints.down.sql", import.meta.url),
      "utf8",
    );
    const before = readFileSync(new URL("20261207000000_world_levels.sql", folder), "utf8");
    const viewOf = (text: string) =>
      /create or replace view public\.progress_stats[^;]*;/.exec(text)?.[0] ?? "missing";

    expect(viewOf(rollback)).toBe(viewOf(before));
    expect(viewOf(rollback)).toContain("when 'game_level' then 40\n");
  });

  it("accept every kind of fact the app sends", () => {
    const accepted = latest(/check \(kind in \([^)]*\)\)/g);

    for (const kind of completionKinds) expect(accepted).toContain(`'${kind}'`);
  });

  it("end without the view that counted points and streaks", () => {
    expect(sql.lastIndexOf("drop view if exists public.progress_stats;")).toBeGreaterThan(
      sql.lastIndexOf("view public.progress_stats\n"),
    );
  });
});
