import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import tseslint from "typescript-eslint";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The strictest typescript-eslint presets, with rules that read type information.
    files: ["**/*.{ts,tsx,mts,cts}"],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Part of the strict preset already. Restated because CLAUDE.md promises it.
      "@typescript-eslint/no-explicit-any": "error",
      // Keeps type-only imports, such as Three.js types, out of the bundles.
      "@typescript-eslint/consistent-type-imports": "error",
      // The codebase declares object shapes with `type`.
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      // Numbers are safe to interpolate: `${lesson.xp} XP`.
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
    },
  },
  // Keep last: turns off the formatting rules that Prettier owns.
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Playwright output:
    "playwright-report/**",
    "test-results/**",
    // Lighthouse CI output:
    ".lighthouseci/**",
    "lighthouse-results/**",
    // Replaced wholesale by the Supabase CLI once tables exist:
    "lib/supabase/database.types.ts",
    // Scratch scripts and logs of the superpowers plan executor (git skips them on its own):
    ".superpowers/**",
  ]),
]);

export default eslintConfig;
