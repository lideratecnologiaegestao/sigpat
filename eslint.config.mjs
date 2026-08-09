import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

const config = [
  {
    ignores: [
      ".next/**", "node_modules/**", "storage/**",
      "next-env.d.ts",          // gerado pelo Next a cada build
      "src/db/migrations/**",   // gerado pelo drizzle-kit
      "docs/**", "mcp/**", "mobile/**", "planejamento/**",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // `any` aparece nos inserts do Drizzle, onde o tipo gerado não acomoda
      // o spread de colunas opcionais. Onde está, está com comentário.
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": ["error", {
        argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrors: "none",
      }],
    },
  },
];

export default config;
