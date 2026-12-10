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
    // Backend Django (y compris le venv Python) : hors périmètre ESLint.
    "backend/**",
  ]),
  {
    rules: {
      // Interface 100 % française : les apostrophes `'` du texte JSX sont
      // attendues telles quelles (interpolation de guillemets complexes).
      "react/no-unescaped-entities": "off",
    },
  },
]);

export default eslintConfig;
