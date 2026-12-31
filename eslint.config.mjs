import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Files copied verbatim into new agency sites; they import site-only modules (@/lib/site, @/lib/pseo)
    // and are linted in each generated repo.
    "templates/**",
    // Its own package, linted with Biome (.github/workflows/mobile.yml).
    "mobile/**",
  ]),
]);

export default eslintConfig;
