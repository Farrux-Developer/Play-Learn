import { describe, expect, it } from "vitest";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";

describe("getSupabaseEnv", () => {
  it("returns the configured URL and publishable key", () => {
    expect(getSupabaseEnv("https://example.supabase.co", "test-key")).toEqual({
      url: "https://example.supabase.co",
      publishableKey: "test-key",
    });
  });

  it.each([
    { missing: "URL", url: "", key: "test-key" },
    { missing: "publishable key", url: "https://example.supabase.co", key: "" },
  ])("names the variables to set when the $missing is empty", ({ url, key }) => {
    expect(() => getSupabaseEnv(url, key)).toThrow(
      /NEXT_PUBLIC_SUPABASE_URL.*NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/,
    );
  });
});

describe("isSupabaseConfigured", () => {
  it("needs both the URL and the publishable key", () => {
    expect(isSupabaseConfigured("https://example.supabase.co", "test-key")).toBe(true);
    expect(isSupabaseConfigured("https://example.supabase.co", "")).toBe(false);
    expect(isSupabaseConfigured("", "test-key")).toBe(false);
  });
});
