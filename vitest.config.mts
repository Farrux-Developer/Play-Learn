import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    environment: "node",
    // next-intl imports "next/navigation" and "next/server" without their ".js". Next.js and
    // Vite find those files; Node on its own does not, so Vite has to load next-intl itself.
    server: { deps: { inline: ["next-intl"] } },
  },
});
