/**
 * Aplica as migrações do **banco de auditoria**. `npm run db:auditoria:migrate`
 *
 * Usa `AUDIT_MIGRATION_URL` (o papel dono). Sem ela, cai em `AUDIT_DATABASE_URL`,
 * o que só funciona no desenvolvimento, onde um papel só faz tudo.
 *
 * Com `AUDIT_APP_ROLE`, concede ao papel da aplicação só INSERT e SELECT. No
 * servidor isso já vem dos privilégios padrão criados junto com o banco; repetir
 * aqui não faz mal e cobre o banco criado de outro jeito.
 */
import { existsSync } from "node:fs";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

export const PASTA_MIGRACOES_AUDITORIA = "./src/db/auditoria/migrations";

/** Nome de papel do Postgres: só o que pode ir entre aspas sem escapar nada. */
const PAPEL_VALIDO = /^[a-z_][a-z0-9_]{0,62}$/;

export async function concederAoPapelDaAplicacao(sql: postgres.Sql, papel: string, esquema = "public") {
  if (!PAPEL_VALIDO.test(papel) || !PAPEL_VALIDO.test(esquema)) {
    throw new Error(`Nome inválido de papel ou esquema: ${papel} / ${esquema}`);
  }
  await sql.unsafe(`GRANT USAGE ON SCHEMA "${esquema}" TO "${papel}"`);
  await sql.unsafe(`GRANT SELECT, INSERT ON ALL TABLES IN SCHEMA "${esquema}" TO "${papel}"`);
}

async function main() {
  if (existsSync(".env")) process.loadEnvFile(".env");
  const url = process.env.AUDIT_MIGRATION_URL ?? process.env.AUDIT_DATABASE_URL;
  if (!url) throw new Error("Defina AUDIT_MIGRATION_URL (ou AUDIT_DATABASE_URL no desenvolvimento).");

  const sql = postgres(url, { max: 1, onnotice: () => {} });
  try {
    await migrate(drizzle(sql), { migrationsFolder: PASTA_MIGRACOES_AUDITORIA });
    const papel = process.env.AUDIT_APP_ROLE;
    if (papel) await concederAoPapelDaAplicacao(sql, papel);
  } finally {
    await sql.end();
  }
  console.log("✔ migrações do banco de auditoria aplicadas.");
}

// Só roda chamado direto; importado pelos testes, não.
if (process.argv[1]?.replaceAll("\\", "/").endsWith("src/db/auditoria/migrate.ts")) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
