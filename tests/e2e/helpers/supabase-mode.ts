// What the browser tests in tests/e2e/supabase/ do with the environment they are given: run against a
// local Supabase, skip without one, or fail in the CI job that exists to run them, so that the job
// cannot pass with every test skipped.
export type SupabaseMode = "run" | "skip" | "missing";

export function supabaseMode(env: Readonly<Record<string, string | undefined>>): SupabaseMode {
  if (env.E2E_SUPABASE) return "run";

  return env.GITHUB_JOB === "critical-path" ? "missing" : "skip";
}
