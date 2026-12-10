import { defineConfig } from "drizzle-kit";

/**
 * drizzle-kit do **banco de auditoria** (`docs/20`). Separado do
 * `drizzle.config.ts` de propósito: cada banco tem o seu esquema, a sua pasta
 * de migrações e o seu histórico.
 *
 *   npm run db:auditoria:generate
 */
export default defineConfig({
  schema: "./src/db/auditoria/schema.ts",
  out: "./src/db/auditoria/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.AUDIT_MIGRATION_URL ?? process.env.AUDIT_DATABASE_URL
      ?? "postgres://sigpat:sigpat@127.0.0.1:5432/sigpat_auditoria",
  },
  verbose: true,
  strict: true,
});
