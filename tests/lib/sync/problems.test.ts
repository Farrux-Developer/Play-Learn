import { describe, expect, it } from "vitest";
import { linkProblem, signInProblem, withoutLinkResult } from "@/lib/sync/problems";

// Shaped like the errors of supabase-js: an Error with a status and, from the API, a code.
function authError(status: number | undefined, code?: string) {
  return Object.assign(new Error("English text from the library"), { status, code });
}

describe("signInProblem", () => {
  it("knows an address that cannot receive mail", () => {
    expect(signInProblem(authError(400, "email_address_invalid"))).toBe("invalid-email");
    expect(signInProblem(authError(400, "validation_failed"))).toBe("invalid-email");
  });

  it("knows a rate limit, by its code or by its status alone", () => {
    expect(signInProblem(authError(429, "over_email_send_rate_limit"))).toBe("too-many");
    expect(signInProblem(authError(429, "over_request_rate_limit"))).toBe("too-many");
    expect(signInProblem(authError(429))).toBe("too-many");
  });

  it("tells a refusal from Supabase apart from no answer at all", () => {
    expect(signInProblem(authError(422, "signup_disabled"))).toBe("refused");
    expect(signInProblem(authError(403))).toBe("refused");
  });

  it("calls everything else unavailable: no response, a server error, code that did not load", () => {
    expect(signInProblem(authError(undefined))).toBe("unavailable");
    expect(signInProblem(authError(0))).toBe("unavailable");
    expect(signInProblem(authError(503))).toBe("unavailable");
    expect(signInProblem(new TypeError("Failed to fetch"))).toBe("unavailable");
    expect(signInProblem("ChunkLoadError")).toBe("unavailable");
    expect(signInProblem(undefined)).toBe("unavailable");
  });
});

describe("linkProblem", () => {
  const expired =
    "error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid";

  it("finds nothing in an ordinary address, or in one a good link came back to", () => {
    expect(linkProblem("https://play-learn.test/tracks")).toBeNull();
    expect(linkProblem("https://play-learn.test/tracks?code=abc")).toBeNull();
    expect(linkProblem("https://play-learn.test/tracks#access_token=abc")).toBeNull();
  });

  it("knows an expired link, in the query or after the hash", () => {
    expect(linkProblem(`https://play-learn.test/tracks?${expired}`)).toBe("expired");
    expect(linkProblem(`https://play-learn.test/tracks#${expired}`)).toBe("expired");
  });

  it("calls any other error a failed link", () => {
    expect(linkProblem("https://play-learn.test/tracks?error=server_error")).toBe("failed");
    expect(linkProblem("https://play-learn.test/tracks#error=access_denied&error_code=x")).toBe(
      "failed",
    );
  });
});

describe("withoutLinkResult", () => {
  it("removes what a failed link left, and keeps the rest of the address", () => {
    expect(
      withoutLinkResult(
        "https://play-learn.test/tracks?from=mail&error=access_denied&error_code=otp_expired&error_description=x#error=access_denied&error_code=otp_expired",
      ),
    ).toBe("https://play-learn.test/tracks?from=mail");
  });

  it("removes the code of a link that was used", () => {
    expect(withoutLinkResult("https://play-learn.test/tracks?code=abc")).toBe(
      "https://play-learn.test/tracks",
    );
  });

  it("leaves an ordinary address, and its own anchor, alone", () => {
    expect(withoutLinkResult("https://play-learn.test/tracks/web#module-2")).toBe(
      "https://play-learn.test/tracks/web#module-2",
    );
  });
});
