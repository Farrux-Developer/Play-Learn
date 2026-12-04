// Whether a page loads supabase-js and starts synchronising. A learner who has never signed in on
// this browser downloads none of it: the sign-in form loads it when it is used.
export type SyncStartInput = {
  // The account that this browser's progress last synced with, or null.
  ownerId: string | null;
  // The page's address. A magic link brings the learner back with a `code` (or, in the implicit
  // flow, an `access_token`) that supabase-js exchanges for a session.
  url: string;
};

export function shouldStartSync({ ownerId, url }: SyncStartInput): boolean {
  if (ownerId !== null) return true;
  const { searchParams, hash } = new URL(url);

  return searchParams.has("code") || new URLSearchParams(hash.slice(1)).has("access_token");
}
