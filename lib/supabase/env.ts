export type SupabaseEnv = {
  url: string;
  publishableKey: string;
};

// Whether this build knows a Supabase project. Without one, progress stays in the browser.
export function isSupabaseConfigured(
  url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
): boolean {
  return Boolean(url && publishableKey);
}

// Keep the defaults as literal `process.env.NEXT_PUBLIC_*` reads:
// Next.js can only inline those into the browser bundle.
export function getSupabaseEnv(
  url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
): SupabaseEnv {
  if (!url || !publishableKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local (see .env.example).",
    );
  }
  return { url, publishableKey };
}
