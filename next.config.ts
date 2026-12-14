import bundleAnalyzer from "@next/bundle-analyzer";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { readFileSync, readdirSync } from "node:fs";

// `npm run analyze` sets ANALYZE and builds with webpack, the only bundler the plugin supports.
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  // CI has no browser to open the reports in. They are still written to .next/analyze.
  openAnalyzer: !process.env.CI,
});

// Lesson theory is written in MDX. Plugins are named as strings, which Turbopack requires.
const withMDX = createMDX({
  options: {
    // Tables.
    remarkPlugins: ["remark-gfm"],
  },
});

// The interface's texts are in messages/<language>.json, and i18n/request.ts gives a page its
// language's file.
const withNextIntl = createNextIntlPlugin({
  experimental: {
    // Writes messages/en.d.json.ts, from which TypeScript knows every message and its arguments.
    createMessagesDeclaration: "./messages/en.json",
    // Messages are parsed while the site is built, so the browser gets no parser for them.
    // `locales` matters only to next-intl's extraction of messages, which is not in use.
    messages: { path: "./messages", format: "json", locales: "infer", precompile: true },
  },
});

// The messages of app/global-error.tsx in every language, as one string: { uz: {…}, ru: {…}, … }.
// That page stands in for the layout, which is what gives a page its messages, and it is part of
// what every page downloads, so it gets only these few.
function globalErrorMessages(): string {
  const files = readdirSync("messages").filter((file) => file.endsWith(".json"));

  return JSON.stringify(
    Object.fromEntries(
      files.map((file) => {
        const messages = JSON.parse(readFileSync(`messages/${file}`, "utf8")) as {
          GlobalError: unknown;
        };

        return [file.replace(".json", ""), messages.GlobalError];
      }),
    ),
  );
}

const nextConfig: NextConfig = {
  // The corner of the page belongs to the guide (components/guide/).
  devIndicators: { position: "top-right" },
  cacheComponents: true,
  partialPrefetching: true,
  env: { GLOBAL_ERROR_MESSAGES: globalErrorMessages() },
  // The games' old lobby: its place is the hall now. The games' own addresses stay (/game/web).
  redirects: () =>
    Promise.resolve([
      { source: "/:locale(uz|ru|en)/game", destination: "/:locale/play", permanent: true },
    ]),
};

export default withBundleAnalyzer(withNextIntl(withMDX(nextConfig)));
