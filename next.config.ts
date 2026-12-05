import bundleAnalyzer from "@next/bundle-analyzer";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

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

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default withBundleAnalyzer(withMDX(nextConfig));
