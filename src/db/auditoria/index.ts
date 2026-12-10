import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Conexão com o **banco de auditoria** (`docs/20`), pelo papel da aplicação,
 * que só tem INSERT e SELECT.
 *
 * Abre só quando for usada, e não na importação como `src/db/index.ts`: até a
 * AUD-03 nenhuma tela depende dela, e uma instalação sem `AUDIT_DATABASE_URL`
 * precisa continuar subindo. A partir da AUD-03 a variável passa a ser exigida
 * na partida.
 */
const g = globalThis as unknown as { __sigpat_pg_auditoria?: ReturnType<typeof postgres> };

export function urlAuditoria(): string {
  const url = process.env.AUDIT_DATABASE_URL;
  if (!url) throw new Error("AUDIT_DATABASE_URL não definido: o SIGPAT precisa do banco de auditoria (docs/20).");
  return url;
}

export function clienteAuditoria() {
  g.__sigpat_pg_auditoria ??= postgres(urlAuditoria(), { max: 5 });
  return g.__sigpat_pg_auditoria;
}

export function dbAuditoria() {
  return drizzle(clienteAuditoria(), { schema });
}

/** Fecha a conexão (scripts e testes). */
export async function fecharAuditoria() {
  const c = g.__sigpat_pg_auditoria;
  g.__sigpat_pg_auditoria = undefined;
  if (c) await c.end();
}

export { schema as schemaAuditoria };
