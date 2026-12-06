import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import proxy, { config } from "@/proxy";

const origin = "http://localhost:3000";

function visit(path: string, headers: Record<string, string> = {}) {
  return proxy(new NextRequest(new URL(path, origin), { headers }));
}

// Where a visit is sent, as a path with its query.
function sentTo(path: string, headers?: Record<string, string>): string | null {
  const response = visit(path, headers);
  const location = response.headers.get("location");
  if (location === null) return null;
  const { pathname, search } = new URL(location, origin);

  return `${String(response.status)} ${pathname}${search}`;
}

describe("the proxy", () => {
  it("opens the site in Uzbek", () => {
    expect(sentTo("/")).toBe("307 /uz");
  });

  it("opens a page that names no language in Uzbek, and keeps the rest of its address", () => {
    expect(sentTo("/tracks/web?x=1")).toBe("307 /uz/tracks/web?x=1");
  });

  it("does not take the browser's language for the visitor's choice", () => {
    expect(sentTo("/", { "accept-language": "ru-RU,ru;q=0.9,en;q=0.8" })).toBe("307 /uz");
    expect(sentTo("/game", { "accept-language": "en-US,en;q=0.9" })).toBe("307 /uz/game");
  });

  it("opens the language that the visitor read last", () => {
    expect(sentTo("/", { cookie: "NEXT_LOCALE=ru" })).toBe("307 /ru");
    expect(sentTo("/tracks", { cookie: "NEXT_LOCALE=en" })).toBe("307 /en/tracks");
  });

  it("does not open a remembered language that the site lacks", () => {
    expect(sentTo("/", { cookie: "NEXT_LOCALE=de" })).toBe("307 /uz");
  });

  it("lets a page with a language through", () => {
    for (const path of ["/uz", "/ru/tracks", "/en/tracks/web/first-page"]) {
      expect(sentTo(path), path).toBeNull();
      expect(visit(path).status, path).toBe(200);
    }
  });

  it("remembers the language of a page for a year", () => {
    const cookie = visit("/ru/tracks").headers.get("set-cookie") ?? "";

    expect(cookie).toContain("NEXT_LOCALE=ru");
    expect(cookie).toContain(`Max-Age=${String(60 * 60 * 24 * 365)}`);
  });

  it("replaces the remembered language when a page in another one is opened", () => {
    const cookie = visit("/en/game", { cookie: "NEXT_LOCALE=ru" }).headers.get("set-cookie") ?? "";

    expect(cookie).toContain("NEXT_LOCALE=en");
  });

  it("leaves files and Next.js's own addresses alone", () => {
    const handles = (path: string) => new RegExp(`^${config.matcher}$`).test(path);

    expect(handles("/")).toBe(true);
    expect(handles("/ru/tracks/web")).toBe(true);
    expect(handles("/icon.svg")).toBe(false);
    expect(handles("/sitemap.xml")).toBe(false);
    expect(handles("/_next/static/chunks/main.js")).toBe(false);
    expect(handles("/_vercel/insights/script.js")).toBe(false);
  });
});
