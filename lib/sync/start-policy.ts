// Whether a page loads supabase-js and starts synchronising. A learner who has never signed in on
// this browser downloads none of it: the sign-in form loads it when it is used.
export type SyncStartInput = {
  // The account that this browser's progress last synced with, or null.
  ownerId: string | null;
  // The page's address. A magic link brings the learner back with a `code` (or, in the implicit
  // flow, an `access_token`) that supabase-js exchanges for a session.
  url: string;
  // Whether supabase-js keeps a session in a cookie: signed in, though the first sync, which
  // records the account in the progress, may not have succeeded yet.
  hasSession: boolean;
};

export function shouldStartSync({ ownerId, url, hasSession }: SyncStartInput): boolean {
  if (ownerId !== null || hasSession) return true;
  const { searchParams, hash } = new URL(url);

  return searchParams.has("code") || new URLSearchParams(hash.slice(1)).has("access_token");
}

// Whether `cookie` (document.cookie) holds the session of supabase-js: `sb-<project>-auth-token`,
// split into `.0`, `.1`… when long. The code verifier of a link on its way does not count.
export function hasSessionCookie(cookie: string): boolean {
  return /(?:^|;\s*)sb-[^=;]+-auth-token(?:\.\d+)?=/.test(cookie);
}
