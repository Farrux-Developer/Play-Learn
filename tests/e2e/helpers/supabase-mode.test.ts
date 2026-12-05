import { describe, expect, it } from "vitest";
import { supabaseMode } from "@/tests/e2e/helpers/supabase-mode";

describe("supabaseMode", () => {
  it("runs the sign-in tests where a local Supabase is set up", () => {
    expect(supabaseMode({ E2E_SUPABASE: "1", GITHUB_JOB: "critical-path" })).toBe("run");
  });

  it("skips them on a machine without one", () => {
    expect(supabaseMode({})).toBe("skip");
  });

  it("skips them in the e2e job, which has no Supabase", () => {
    expect(supabaseMode({ GITHUB_JOB: "e2e" })).toBe("skip");
  });

  it("fails the critical-path job that has no Supabase, instead of skipping all its tests", () => {
    expect(supabaseMode({ GITHUB_JOB: "critical-path" })).toBe("missing");
  });
});
