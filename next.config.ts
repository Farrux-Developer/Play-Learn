import bundleAnalyzer from "@next/bundle-analyzer";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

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

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default withBundleAnalyzer(withNextIntl(withMDX(nextConfig)));
