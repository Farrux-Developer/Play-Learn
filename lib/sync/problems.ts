// What went wrong between this browser and Supabase, in terms the sign-in card can explain.
// Pure: errors and addresses come in as arguments.

import { isRecord } from "@/lib/progress/data";

export type SignInProblem =
  // The address cannot receive mail.
  | "invalid-email"
  // Too many requests, or too many emails to one address.
  | "too-many"
  // Supabase answered and said no, for a reason the learner cannot change.
  | "refused"
  // No answer: no connection, Supabase is down, or its code did not load.
  | "unavailable";

// Why a request for a magic link failed. `error` is what supabase-js returned or threw: its
// errors carry the HTTP `status` and, when Supabase answered, a `code`.
export function signInProblem(error: unknown): SignInProblem {
  const { code, status } = isRecord(error) ? error : {};
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
    return "too-many";
  }
  if (code === "email_address_invalid" || code === "validation_failed") return "invalid-email";
  if (typeof status !== "number") return "unavailable";
  if (status === 429) return "too-many";

  return status >= 400 && status < 500 ? "refused" : "unavailable";
}

// "expired": the link was used already, or is too old.
export type LinkProblem = "expired" | "failed";

// What a magic link that could not sign the learner in left in the page's address. Supabase puts
// `error`, `error_code` and `error_description` in the query or after the `#`.
export function linkProblem(url: string): LinkProblem | null {
  const { searchParams, hash } = new URL(url);
  const fragment = new URLSearchParams(hash.slice(1));
  const code = searchParams.get("error_code") ?? fragment.get("error_code");
  const error = searchParams.get("error") ?? fragment.get("error");
  if (code === null && error === null) return null;

  return code === "otp_expired" ? "expired" : "failed";
}

// The same address without what a magic link left in it, successful or not.
export function withoutLinkResult(url: string): string {
  const next = new URL(url);
  for (const name of ["error", "error_code", "error_description", "code"]) {
    next.searchParams.delete(name);
  }
  if (linkProblem(`${next.origin}/${next.hash}`) !== null) next.hash = "";

  return next.href;
}
